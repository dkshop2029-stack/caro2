"""Trim dead silence, apply gentle clarity high-pass, and loudness-normalize all voice MP3s."""
import subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

VOICES_DIR = Path(__file__).resolve().parent.parent / "assets" / "voices"
AF_CHAIN = (
    "highpass=f=85,"
    "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB:"
    "stop_periods=-1:stop_silence=0.06:stop_threshold=-45dB,"
    "loudnorm=I=-16:TP=-1.5:LRA=9"
)


def process_one(src: Path):
    tmp = src.with_suffix(".opt.mp3")
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(src),
        "-af", AF_CHAIN,
        "-ar", "24000", "-ac", "1", "-b:a", "64k",
        str(tmp),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 or not tmp.exists() or tmp.stat().st_size < 400:
        tmp.unlink(missing_ok=True)
        return False, src.name
    old_sz = src.stat().st_size
    new_sz = tmp.stat().st_size
    tmp.replace(src)
    return True, (old_sz, new_sz)


def main():
    files = sorted(VOICES_DIR.rglob("*.mp3"))
    print(f"Optimizing {len(files)} MP3 files with ffmpeg...")
    ok = 0
    failed = []
    before_bytes = 0
    after_bytes = 0
    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = [pool.submit(process_one, f) for f in files]
        for fut in as_completed(futs):
            success, info = fut.result()
            if success:
                ok += 1
                before_bytes += info[0]
                after_bytes += info[1]
            else:
                failed.append(info)
    print(
        f"Done! Optimized {ok}/{len(files)} files "
        f"({before_bytes/1024/1024:.2f} MB -> {after_bytes/1024/1024:.2f} MB), failed={len(failed)}"
    )
    if failed:
        print("Failed:", failed[:10])


if __name__ == "__main__":
    main()
