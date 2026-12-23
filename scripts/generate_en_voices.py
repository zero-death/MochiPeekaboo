"""
Batch-generate all Peekaboo Mochi English voice lines using Alibaba Cloud Bailian
(DashScope) Qwen3-TTS (`qwen3-tts-flash`, default voice: `Cherry`).

Usage:
  python scripts/generate_en_voices.py                  # Generate missing files
  python scripts/generate_en_voices.py --force          # Regenerate all 135 files
  python scripts/generate_en_voices.py --only hello,ask_apple --force
  python scripts/generate_en_voices.py --voice Cherry --model qwen3-tts-flash --force
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
import time
import warnings
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

warnings.filterwarnings("ignore", category=UserWarning)

ROOT = Path(__file__).resolve().parent.parent
WORDS_JS = ROOT / "js" / "words_data.js"
OUT_DIR = ROOT / "assets" / "audio" / "en"

DEFAULT_MODEL = "qwen3-tts-flash"
DEFAULT_VOICE = "Cherry"  # 芊悦：阳光积极、亲切自然，英文磨耳朵清晰度与亲和力极佳
DEFAULT_LANGUAGE = "English"


def parse_voices_from_words_data(js_path: Path) -> list[tuple[str, str]]:
    text = js_path.read_text(encoding="utf-8")
    voices: list[tuple[str, str]] = []

    # 1. Rooms introVoice
    for m in re.finditer(r'introVoice:\s*\{\s*id:\s*"([^"]+)",\s*text:\s*"([^"]+)"\s*\}', text):
        voices.append((m.group(1), m.group(2)))

    # 2. Items (ask_, word_, react_)
    item_block_match = re.search(r"items:\s*\[(.*?)\],\s*distractors:", text, re.S)
    if item_block_match:
        block = item_block_match.group(1)
        for m in re.finditer(
            r'id:\s*"([^"]+)".*?askText:\s*"([^"]+)".*?wordText:\s*"([^"]+)".*?reactText:\s*"([^"]+)"',
            block,
            re.S,
        ):
            item_id, ask_text, word_text, react_text = m.groups()
            voices.append((f"ask_{item_id}", ask_text))
            voices.append((f"word_{item_id}", word_text))
            voices.append((f"react_{item_id}", react_text))

    # 3. Distractors
    dist_block_match = re.search(r"distractors:\s*\[(.*?)\],\s*commonVoices:", text, re.S)
    if dist_block_match:
        block = dist_block_match.group(1)
        for m in re.finditer(r'voiceId:\s*"([^"]+)".*?text:\s*"([^"]+)"', block, re.S):
            voices.append((m.group(1), m.group(2)))

    # 4. Common voices
    common_block_match = re.search(r"commonVoices:\s*\[(.*?)\]\s*\};", text, re.S)
    if common_block_match:
        block = common_block_match.group(1)
        for m in re.finditer(r'id:\s*"([^"]+)",\s*text:\s*"([^"]+)"', block):
            voices.append((m.group(1), m.group(2)))

    # Deduplicate keeping order
    seen = set()
    unique = []
    for vid, vtext in voices:
        if vid not in seen:
            seen.add(vid)
            unique.append((vid, vtext))
    return unique


def find_ffmpeg() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    raise RuntimeError("未找到 ffmpeg，请先安装 ffmpeg 并加入 PATH")


def wav_bytes_to_mp3(wav_bytes: bytes, out_mp3: Path, ffmpeg_bin: str) -> None:
    tmp_wav = out_mp3.with_name(f"{out_mp3.stem}.tmp.wav")
    tmp_mp3 = out_mp3.with_name(f"{out_mp3.stem}.tmp.mp3")
    tmp_wav.write_bytes(wav_bytes)
    try:
        cmd = [
            ffmpeg_bin,
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(tmp_wav),
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "192k",
            "-f",
            "mp3",
            str(tmp_mp3),
        ]
        subprocess.run(cmd, check=True)
        if not tmp_mp3.exists() or tmp_mp3.stat().st_size < 1000:
            raise RuntimeError("转码后的 MP3 文件为空或过小")
        tmp_mp3.replace(out_mp3)
    finally:
        if tmp_wav.exists():
            tmp_wav.unlink(missing_ok=True)
        if tmp_mp3.exists():
            tmp_mp3.unlink(missing_ok=True)


def synth_one(
    vid: str,
    text: str,
    *,
    model: str,
    voice: str,
    language: str,
    api_key: str,
    ffmpeg_bin: str,
    force: bool,
) -> str:
    import requests
    from dashscope import MultiModalConversation

    out_file = OUT_DIR / f"{vid}.mp3"
    if not force and out_file.exists() and out_file.stat().st_size > 1000:
        return f"SKIP:{vid}"

    last_err = None
    for attempt in range(1, 5):
        try:
            resp = MultiModalConversation.call(
                model=model,
                api_key=api_key,
                text=text,
                voice=voice,
                language_type=language,
                stream=False,
            )
            if resp.status_code != 200:
                raise RuntimeError(
                    f"HTTP {resp.status_code}: {getattr(resp, 'code', '')} {getattr(resp, 'message', '')}"
                )
            audio_url = resp.output.audio.url
            if not audio_url:
                raise RuntimeError("百炼响应中未返回音频 URL")
            r = requests.get(audio_url, timeout=30)
            r.raise_for_status()
            if len(r.content) < 1000:
                raise RuntimeError("下载的 WAV 音频过小")
            wav_bytes_to_mp3(r.content, out_file, ffmpeg_bin)
            return f"OK:{vid}:{out_file.stat().st_size}"
        except Exception as exc:
            last_err = exc
            time.sleep(1.0 * attempt)

    return f"FAIL:{vid}:{last_err}"


def main() -> int:
    parser = argparse.ArgumentParser(description="Peekaboo Mochi 百炼 TTS 英文配音批量生成工具")
    parser.add_argument("--force", action="store_true", help="强制覆盖重生成已有 MP3")
    parser.add_argument("--model", default=DEFAULT_MODEL, help=f"百炼 TTS 模型 (默认: {DEFAULT_MODEL})")
    parser.add_argument("--voice", default=DEFAULT_VOICE, help=f"百炼音色名 (默认: {DEFAULT_VOICE})")
    parser.add_argument("--language", default=DEFAULT_LANGUAGE, help=f"语种提示 (默认: {DEFAULT_LANGUAGE})")
    parser.add_argument("--workers", type=int, default=4, help="并发线程数 (默认: 4)")
    parser.add_argument("--only", default="", help="仅生成指定 voiceId，逗号分隔，如 hello,ask_apple")
    args = parser.parse_args()

    api_key = os.getenv("DASHSCOPE_API_KEY")
    if not api_key:
        print("[错误] 未检测到环境变量 DASHSCOPE_API_KEY，请先配置阿里云百炼 API Key")
        return 1

    try:
        import dashscope  # noqa: F401
        import requests  # noqa: F401
    except ImportError:
        print("[错误] 缺少依赖，请先运行: pip install -U dashscope requests")
        return 1

    if not WORDS_JS.exists():
        print(f"[错误] 找不到词库文件: {WORDS_JS}")
        return 1

    ffmpeg_bin = find_ffmpeg()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    voices = parse_voices_from_words_data(WORDS_JS)
    if args.only.strip():
        allow = {x.strip() for x in args.only.split(",") if x.strip()}
        voices = [(vid, txt) for vid, txt in voices if vid in allow]

    print("=== Peekaboo Mochi 阿里云百炼 TTS 英文配音批量生成 ===")
    print(f"模型: {args.model} | 音色: {args.voice} | 语种: {args.language}")
    print(f"输出目录: {OUT_DIR}")
    print(f"待处理语音: {len(voices)} 条 (force={args.force}, workers={args.workers})")

    started = time.time()
    results = []
    with ThreadPoolExecutor(max_workers=max(1, args.workers)) as pool:
        futs = {
            pool.submit(
                synth_one,
                vid,
                vtext,
                model=args.model,
                voice=args.voice,
                language=args.language,
                api_key=api_key,
                ffmpeg_bin=ffmpeg_bin,
                force=args.force,
            ): vid
            for vid, vtext in voices
        }
        done_num = 0
        for fut in as_completed(futs):
            done_num += 1
            res = fut.result()
            results.append(res)
            if res.startswith("FAIL:"):
                print(f"  [{done_num}/{len(voices)}] [失败] {res}", flush=True)
            elif done_num % 15 == 0 or done_num == len(voices):
                print(f"  进度: {done_num}/{len(voices)} ({res})", flush=True)

    ok_count = sum(1 for r in results if r.startswith("OK:"))
    skip_count = sum(1 for r in results if r.startswith("SKIP:"))
    fails = [r for r in results if r.startswith("FAIL:")]

    elapsed = time.time() - started
    print(f"\n完成! 耗时 {elapsed:.1f}s | 新生成: {ok_count} 条 | 已跳过: {skip_count} 条 | 失败: {len(fails)} 条")
    if fails:
        print("失败明细:")
        for f in fails:
            print(" ", f)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
