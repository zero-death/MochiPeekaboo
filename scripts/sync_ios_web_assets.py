"""Sync clean runtime web assets into ios-app/PeekabooMochi/WebApp/.

Copies only what the iPad app needs at runtime (~4.8 MB total), excluding
audition/backup audio and desktop scripts so the final .ipa stays tiny and fast.
"""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "ios-app" / "PeekabooMochi" / "WebApp"

FILES_TO_COPY = [
    "index.html",
    "manifest.json",
]

DIRS_TO_COPY = [
    "css",
    "js",
    "assets/icons",
    "assets/audio/en",
]


def main() -> None:
    if DEST.exists():
        shutil.rmtree(DEST)
    DEST.mkdir(parents=True, exist_ok=True)

    file_count = 0
    total_bytes = 0

    for rel in FILES_TO_COPY:
        src = ROOT / rel
        if not src.is_file():
            raise FileNotFoundError(f"Missing required file: {src}")
        dst = DEST / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        file_count += 1
        total_bytes += dst.stat().st_size

    for rel_dir in DIRS_TO_COPY:
        src_dir = ROOT / rel_dir
        if not src_dir.is_dir():
            raise FileNotFoundError(f"Missing required directory: {src_dir}")
        for src_file in sorted(src_dir.rglob("*")):
            if not src_file.is_file():
                continue
            if src_file.name.startswith(".") or src_file.suffix.lower() in {".pyc"}:
                continue
            rel_path = src_file.relative_to(ROOT)
            dst_file = DEST / rel_path
            dst_file.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src_file, dst_file)
            file_count += 1
            total_bytes += dst_file.stat().st_size

    en_mp3_count = len(list((DEST / "assets" / "audio" / "en").glob("*.mp3")))
    print(f"[sync_ios_web_assets] Synced {file_count} files ({total_bytes / (1024 * 1024):.2f} MB) -> {DEST}")
    print(f"[sync_ios_web_assets] Bundled English voice MP3s: {en_mp3_count}")


if __name__ == "__main__":
    main()
