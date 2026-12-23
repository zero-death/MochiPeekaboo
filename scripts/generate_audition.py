"""
Generate A/B audition audio clips comparing Bailian (DashScope) TTS models & voices
against the current Edge-TTS baseline on 5 representative Peekaboo Mochi lines.

Outputs:
  assets/audio/audition/<candidate_id>/<line_id>.mp3
  assets/audio/audition/manifest.json
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import time
import warnings
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

warnings.filterwarnings("ignore", category=UserWarning)

import dashscope
import requests
from dashscope import MultiModalConversation
from dashscope.audio.tts_v2 import AudioFormat, SpeechSynthesizer

ROOT = Path(__file__).resolve().parent.parent
AUDITION_DIR = ROOT / "assets" / "audio" / "audition"
EDGE_DIR = ROOT / "assets" / "audio" / "en"

LINES = [
    {
        "id": "hello",
        "label": "元气打招呼",
        "mood": "欢快活泼 / 开场互动",
        "text": "Hi! I'm Mochi! Let's play peekaboo!",
        "qa31_instruction": "用极其活泼可爱、充满惊喜和笑意的卡通语气说，语调轻快上扬，英文发音清晰自然。",
        "cv3_instruction": "你说话的情感是happy。",
    },
    {
        "id": "ask_apple",
        "label": "磨耳朵提问",
        "mood": "好奇悬念 / 慢速清晰",
        "text": "Where is... Apple?",
        "qa31_instruction": "用温柔好奇、绘本故事般引导小朋友的语气说，稍微放慢语速，在停顿后清晰上扬地问出Apple。",
        "cv3_instruction": "你说话的情感是happy。",
    },
    {
        "id": "ev_rain_alert",
        "label": "突发下雨惊呼",
        "mood": "可爱小惊讶 / 情境冒险",
        "text": "Uh-oh! Rain! Find an umbrella, or hide inside!",
        "qa31_instruction": "先用可爱小惊讶的语气喊出Uh-oh! Rain!，接着用活泼俏皮、像冒险小伙伴一样的语气催促，充满画面感。",
        "cv3_instruction": "你说话的情感是surprised。",
    },
    {
        "id": "react_icecream",
        "label": "搞笑冻发抖",
        "mood": "拟声搞笑 / 惊喜发抖",
        "text": "Brrr! Cold ice cream!",
        "qa31_instruction": "像吃到冰激凌冰到打哆嗦一样，用俏皮发抖又咯咯笑的卡通演技说出Brrr!，然后开心地说出Cold ice cream!。",
        "cv3_instruction": "你说话的情感是surprised。",
    },
    {
        "id": "ev_sleepy_night",
        "label": "晚安哄睡",
        "mood": "温柔轻声 / 困倦摇篮曲",
        "text": "Yawn! Sleepy night! Go to bed!",
        "qa31_instruction": "用非常轻柔、温暖、带着困倦哈欠感的晚安绘本哄睡语气说，语速舒缓柔和。",
        "cv3_instruction": "你说话的情感是neutral。",
    },
]

CANDIDATES = [
    # --- Baseline (existing Edge-TTS) ---
    {
        "id": "edge_ana",
        "group": "baseline",
        "groupTitle": "原版对照（当前游戏配音）",
        "model": "edge-tts",
        "voice": "en-US-AnaNeural",
        "name": "AnaNeural（当前原版）",
        "tag": "原版基线",
        "desc": "当前项目使用的 Edge-TTS 美式女童，用于直接对比干涩程度与表现力。",
        "supportsInstruct": False,
    },
    # --- Group A: qwen3-tts-flash ---
    {
        "id": "qwen3_Bunny",
        "group": "qwen3",
        "groupTitle": "系列 A：qwen3-tts-flash（千问3 拟人多语种，软萌自然呼吸感）",
        "model": "qwen3-tts-flash",
        "voice": "Bunny",
        "name": "Bunny · 萌小姬",
        "tag": "超萌女童",
        "desc": "官方“萌属性爆棚”小女孩声线，奶萌俏皮，很有小猫 Mochi 的角色感。",
        "supportsInstruct": False,
    },
    {
        "id": "qwen3_Bella",
        "group": "qwen3",
        "groupTitle": "系列 A：qwen3-tts-flash（千问3 拟人多语种，软萌自然呼吸感）",
        "model": "qwen3-tts-flash",
        "voice": "Bella",
        "name": "Bella · 萌宝",
        "tag": "活泼萌娃",
        "desc": "灵动活泼小萝莉/萌娃音色，语调跳跃感强，适合儿童互动。",
        "supportsInstruct": False,
    },
    {
        "id": "qwen3_Momo",
        "group": "qwen3",
        "groupTitle": "系列 A：qwen3-tts-flash（千问3 拟人多语种，软萌自然呼吸感）",
        "model": "qwen3-tts-flash",
        "voice": "Momo",
        "name": "Momo · 茉兔",
        "tag": "俏皮搞怪",
        "desc": "撒娇搞怪、逗你开心的灵动声线，互动戏感丰富。",
        "supportsInstruct": False,
    },
    {
        "id": "qwen3_Pip",
        "group": "qwen3",
        "groupTitle": "系列 A：qwen3-tts-flash（千问3 拟人多语种，软萌自然呼吸感）",
        "model": "qwen3-tts-flash",
        "voice": "Pip",
        "name": "Pip · 顽皮小孩",
        "tag": "童真男童",
        "desc": "调皮捣蛋充满童真的小男孩声线，像动画片里机灵鬼。",
        "supportsInstruct": False,
    },
    {
        "id": "qwen3_Cherry",
        "group": "qwen3",
        "groupTitle": "系列 A：qwen3-tts-flash（千问3 拟人多语种，软萌自然呼吸感）",
        "model": "qwen3-tts-flash",
        "voice": "Cherry",
        "name": "Cherry · 芊悦",
        "tag": "绘本老师",
        "desc": "阳光积极、亲切自然的小姐姐，英语磨耳朵清晰度和亲和力极高。",
        "supportsInstruct": False,
    },
    # --- Group B: qwen-audio-3.1-tts-flash (free-form per-line acting instructions!) ---
    {
        "id": "qa31_longpaopao",
        "group": "qa31",
        "groupTitle": "系列 B：qwen-audio-3.1-tts-flash（百炼新一代旗舰，支持逐句自由演技指令！）",
        "model": "qwen-audio-3.1-tts-flash",
        "voice": "longpaopao_v3.1",
        "name": "龙泡泡 3.1（longpaopao_v3.1）",
        "tag": "5~6岁软糯女童 + 演技指令",
        "desc": "儿童故事机软糯女童音，叠加逐句自由演技指令（惊讶/发抖/打哈欠哄睡）。",
        "supportsInstruct": True,
    },
    {
        "id": "qa31_longjielidou",
        "group": "qa31",
        "groupTitle": "系列 B：qwen-audio-3.1-tts-flash（百炼新一代旗舰，支持逐句自由演技指令！）",
        "model": "qwen-audio-3.1-tts-flash",
        "voice": "longjielidou_v3.1",
        "name": "龙杰力豆 3.1（longjielidou_v3.1）",
        "tag": "活泼男童 + 演技指令",
        "desc": "清脆顽皮小男孩音色，叠加逐句自由情感与情境演技指令。",
        "supportsInstruct": True,
    },
    {
        "id": "qa31_longanhuan",
        "group": "qa31",
        "groupTitle": "系列 B：qwen-audio-3.1-tts-flash（百炼新一代旗舰，支持逐句自由演技指令！）",
        "model": "qwen-audio-3.1-tts-flash",
        "voice": "longanhuan_v3.1",
        "name": "龙安欢 3.1（longanhuan_v3.1）",
        "tag": "欢脱元气少女 + 演技指令",
        "desc": "元气满满、情绪张力极强的陪伴音色，适合夸张卡通表现力。",
        "supportsInstruct": True,
    },
    # --- Group C: cosyvoice-v3-flash ---
    {
        "id": "cv3_longhuhu",
        "group": "cv3",
        "groupTitle": "系列 C：cosyvoice-v3-flash（CosyVoice v3 标杆童声 + 情感指令）",
        "model": "cosyvoice-v3-flash",
        "voice": "longhuhu_v3",
        "name": "龙呼呼 v3（longhuhu_v3）",
        "tag": "天真女童标杆",
        "desc": "CosyVoice v3 童声标杆音色（6~10岁天真烂漫女童），支持中英文与情感指令。",
        "supportsInstruct": True,
    },
]


def find_ffmpeg() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    raise RuntimeError("未找到 ffmpeg，无法将 WAV 转为 MP3")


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
        tmp_mp3.replace(out_mp3)
    finally:
        if tmp_wav.exists():
            tmp_wav.unlink(missing_ok=True)
        if tmp_mp3.exists():
            tmp_mp3.unlink(missing_ok=True)


def synth_task(cand: dict, line: dict, ffmpeg_bin: str, force: bool) -> str:
    cid = cand["id"]
    lid = line["id"]
    out_dir = AUDITION_DIR / cid
    out_dir.mkdir(parents=True, exist_ok=True)
    out_mp3 = out_dir / f"{lid}.mp3"

    if cand["model"] == "edge-tts":
        src = EDGE_DIR / f"{lid}.mp3"
        if not src.exists():
            return f"FAIL:{cid}/{lid}:missing baseline {src}"
        shutil.copy2(src, out_mp3)
        return f"OK:{cid}/{lid}:{out_mp3.stat().st_size}"

    if not force and out_mp3.exists() and out_mp3.stat().st_size > 2000:
        return f"SKIP:{cid}/{lid}"

    api_key = os.getenv("DASHSCOPE_API_KEY")
    last_err = None

    for attempt in range(1, 4):
        try:
            model = cand["model"]
            voice = cand["voice"]
            text = line["text"]

            if model == "qwen3-tts-flash":
                resp = MultiModalConversation.call(
                    model=model,
                    api_key=api_key,
                    text=text,
                    voice=voice,
                    language_type="English",
                    stream=False,
                )
                if resp.status_code != 200:
                    raise RuntimeError(f"HTTP {resp.status_code}: {resp.code} {resp.message}")
                audio_url = resp.output.audio.url
                r = requests.get(audio_url, timeout=30)
                r.raise_for_status()
                wav_bytes_to_mp3(r.content, out_mp3, ffmpeg_bin)
                return f"OK:{cid}/{lid}:{out_mp3.stat().st_size}"

            elif model == "qwen-audio-3.1-tts-flash":
                client = dashscope.Client(api_key=api_key)
                audio_bytes = client.audio.tts.synthesize(
                    text=text,
                    model=model,
                    voice=voice,
                    format="mp3",
                    sample_rate=24000,
                    language_hints=["en"],
                    parameters={"instruction": line["qa31_instruction"]},
                )
                if not audio_bytes or len(audio_bytes) < 1000:
                    raise RuntimeError("返回音频为空或过短")
                tmp_mp3 = out_mp3.with_suffix(".mp3.tmp")
                tmp_mp3.write_bytes(audio_bytes)
                tmp_mp3.replace(out_mp3)
                return f"OK:{cid}/{lid}:{out_mp3.stat().st_size}"

            elif model == "cosyvoice-v3-flash":
                synth = SpeechSynthesizer(
                    model=model,
                    voice=voice,
                    format=AudioFormat.MP3_24000HZ_MONO_256KBPS,
                    instruction=line["cv3_instruction"],
                    language_hints=["en"],
                )
                audio_bytes = synth.call(text)
                if not audio_bytes or len(audio_bytes) < 1000:
                    raise RuntimeError("返回音频为空或过短")
                tmp_mp3 = out_mp3.with_suffix(".mp3.tmp")
                tmp_mp3.write_bytes(audio_bytes)
                tmp_mp3.replace(out_mp3)
                return f"OK:{cid}/{lid}:{out_mp3.stat().st_size}"

            else:
                raise ValueError(f"Unsupported model: {model}")

        except Exception as exc:
            last_err = exc
            time.sleep(0.8 * attempt)

    return f"FAIL:{cid}/{lid}:{last_err}"


def main() -> int:
    force = "--force" in sys.argv
    if not os.getenv("DASHSCOPE_API_KEY"):
        print("[ERROR] 未检测到环境变量 DASHSCOPE_API_KEY")
        return 1

    ffmpeg_bin = find_ffmpeg()
    AUDITION_DIR.mkdir(parents=True, exist_ok=True)

    tasks = [(cand, line) for cand in CANDIDATES for line in LINES]
    print(f"=== 百炼 TTS 试听对比包生成 ({len(CANDIDATES)} 组音色 x {len(LINES)} 句台词 = {len(tasks)} 条) ===")

    results = []
    with ThreadPoolExecutor(max_workers=4) as pool:
        futs = [pool.submit(synth_task, cand, line, ffmpeg_bin, force) for cand, line in tasks]
        for fut in as_completed(futs):
            res = fut.result()
            results.append(res)
            if res.startswith("FAIL:"):
                print("  [失败]", res)
            else:
                print(" ", res)

    ok_count = sum(1 for r in results if r.startswith("OK:"))
    skip_count = sum(1 for r in results if r.startswith("SKIP:"))
    fails = [r for r in results if r.startswith("FAIL:")]

    # Write manifest for audition.html
    manifest = {
        "generatedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
        "lines": LINES,
        "candidates": CANDIDATES,
    }
    (AUDITION_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    print(f"\n完成! 新生成: {ok_count}, 已跳过: {skip_count}, 失败: {len(fails)}")
    return 0 if not fails else 2


if __name__ == "__main__":
    raise SystemExit(main())
