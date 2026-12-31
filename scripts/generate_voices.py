"""Generate JA / EN / VI voice clips for all 5 Nakano sisters and the player character.

Reads dialogue text directly from js/data.js (single source of truth), writes
MP3 files to assets/voices/<lang>/<speaker>/<line_id>.mp3, and saves
assets/voices/manifest.json so any clip can be replaced with RVC / GPT-SoVITS clones.

Examples:
  python scripts/generate_voices.py
  python scripts/generate_voices.py --langs ja en vi --only nino ichika player
"""
import argparse
import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "voices"

EXPR_OFFSETS = {
    "laugh": (3, 4),
    "happy": (2, 2),
    "surprised": (4, 3),
    "tease": (-1, -1),
    "smug": (0, -1),
    "blush": (2, -3),
    "pout": (1, 3),
    "sad": (-3, -5),
    "thinking": (-1, -3),
    "neutral": (0, 0),
}


def parse_hz(val: str) -> int:
    return int(val.replace("Hz", "").replace("+", "").strip())


def parse_pct(val: str) -> int:
    return int(val.replace("%", "").replace("+", "").strip())


def load_data():
    raw = subprocess.check_output(
        [
            "node",
            "-e",
            "const d = require('./js/data.js'); console.log(JSON.stringify({ sisters: d.SISTERS, playerProfiles: d.PLAYER_VOICE_PROFILES }));",
        ],
        cwd=ROOT,
        text=True,
        encoding="utf-8",
    )
    return json.loads(raw)


def text_for(obj, lang: str) -> str:
    if lang == "ja":
        return obj["jp"]
    if lang == "en":
        return obj["en"]
    return obj.get("vi") or obj.get("label") or obj["en"]


def collect_jobs(data, langs, only_speakers):
    sisters = data["sisters"]
    player_profiles = data["playerProfiles"]
    jobs = []
    manifest = {}

    for lang in langs:
        manifest[lang] = {}
        player_prof = player_profiles[lang]
        manifest[lang]["player"] = {
            "name": "Player (Auto-reply)",
            "voiceProfile": player_prof,
            "lines": {},
        }

        for s in sisters:
            sid = s["id"]
            prof = s["voiceProfiles"][lang]
            base_pitch = parse_hz(prof["pitch"])
            base_rate = parse_pct(prof["rate"])
            manifest[lang][sid] = {
                "name": s["name"],
                "difficulty": s["difficulty"],
                "voiceProfile": prof,
                "lines": {},
            }

            items = []
            for line_id, obj in s["lines"].items():
                items.append((line_id, text_for(obj, lang), obj["expr"]))
            for b in s["banters"]:
                items.append((b["id"], text_for(b, lang), b["expr"]))
                for idx, c in enumerate(b["choices"], start=1):
                    r = c["reply"]
                    items.append((r["id"], text_for(r, lang), r["expr"]))
                    # Player reply clip
                    p_id = f"{sid}_{b['id']}_c{idx}"
                    p_txt = c["jp"] if lang == "ja" else c["en"] if lang == "en" else c["label"]
                    p_dest = OUT_DIR / lang / "player" / f"{p_id}.mp3"
                    manifest[lang]["player"]["lines"][p_id] = {
                        "file": f"assets/voices/{lang}/player/{p_id}.mp3",
                        "text": p_txt,
                    }
                    if not only_speakers or "player" in only_speakers:
                        jobs.append((player_prof["voice"], p_txt, player_prof["pitch"], player_prof["rate"], p_dest))

            for line_id, txt, expr in items:
                dp, dr = EXPR_OFFSETS.get(expr, (0, 0))
                pitch = f"{base_pitch + dp:+d}Hz"
                rate = f"{base_rate + dr:+d}%"
                dest = OUT_DIR / lang / sid / f"{line_id}.mp3"
                manifest[lang][sid]["lines"][line_id] = {
                    "file": f"assets/voices/{lang}/{sid}/{line_id}.mp3",
                    "text": txt,
                    "expr": expr,
                    "pitch": pitch,
                    "rate": rate,
                }
                if not only_speakers or sid in only_speakers:
                    jobs.append((prof["voice"], txt, pitch, rate, dest))

    return jobs, manifest


def clean_tts_text(text: str) -> str:
    return text.replace("~", "").replace("…", "...").strip()


VI_FALLBACK_FEMALE = "en-US-AvaMultilingualNeural"
VI_FALLBACK_MALE = "en-US-AndrewMultilingualNeural"


async def synth(sem, voice, text, pitch, rate, dest: Path, skip_existing: bool):
    if skip_existing and dest.exists() and dest.stat().st_size >= 500:
        return
    async with sem:
        dest.parent.mkdir(parents=True, exist_ok=True)
        safe_text = clean_tts_text(text)
        # Prefer native vi-VN voices once, then multilingual neural fallback (more reliable under throttling).
        if voice == "vi-VN-HoaiMyNeural":
            candidates = [(voice, 1), (VI_FALLBACK_FEMALE, 3)]
        elif voice == "vi-VN-NamMinhNeural":
            candidates = [(voice, 1), (VI_FALLBACK_MALE, 3)]
        else:
            candidates = [(voice, 3)]
        last_err = None
        for cand_voice, tries in candidates:
            for attempt in range(tries):
                try:
                    communicate = edge_tts.Communicate(text=safe_text, voice=cand_voice, pitch=pitch, rate=rate)
                    await communicate.save(str(dest))
                    if dest.exists() and dest.stat().st_size >= 500:
                        await asyncio.sleep(0.1)
                        return True
                    raise RuntimeError("Empty audio output")
                except Exception as exc:
                    last_err = exc
                    if dest.exists() and dest.stat().st_size < 500:
                        dest.unlink(missing_ok=True)
                    await asyncio.sleep(1.2 * (attempt + 1))
        print(f"WARN failed {dest.name}: {type(last_err).__name__}")
        return False


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--langs", nargs="+", default=["ja", "en", "vi"], choices=["ja", "en", "vi"])
    parser.add_argument("--only", nargs="+", default=None)
    parser.add_argument("--skip-existing", action="store_true")
    args = parser.parse_args()

    data = load_data()
    # Always build full manifest across all 3 languages.
    _, full_manifest = collect_jobs(data, ["ja", "en", "vi"], None)
    jobs, _ = collect_jobs(data, args.langs, set(args.only) if args.only else None)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "manifest.json").write_text(
        json.dumps(full_manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Generating {len(jobs)} voice clips (langs={args.langs}, only={args.only}, skip_existing={args.skip_existing})...")
    sem = asyncio.Semaphore(3)
    for round_idx in range(1, 4):
        results = await asyncio.gather(*(synth(sem, *j, args.skip_existing if round_idx == 1 else True) for j in jobs))
        failed = sum(1 for ok in results if ok is False)
        print(f"Round {round_idx} complete (failed={failed})")
        if failed == 0:
            break
        await asyncio.sleep(3.0)
    print(f"Done! Output in {OUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
