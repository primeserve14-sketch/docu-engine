#!/usr/bin/env python3
"""Auto-export copy-pasteable YouTube Chapter Timestamps from Whisper-aligned JSON.

Reads `public/episodes/ep02_500k_paycheck/data/ep02_long_words.json` using the
exact same phrase anchors and normalizer as `src/episodes/ep02_500k_paycheck/theme.ts`,
and writes `out/episodes/ep02_500k_paycheck/YOUTUBE_CHAPTERS.txt`.
"""
import json
import os
import re
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
WORDS_JSON = os.path.join(REPO_ROOT, "public/episodes/ep02_500k_paycheck/data/ep02_long_words.json")
OUT_TXT = os.path.join(REPO_ROOT, "out/episodes/ep02_500k_paycheck/YOUTUBE_CHAPTERS.txt")

CHAPTERS = [
    ("PART 01", "The U-Shaped Money Mystery", "If you thought money stress simply fades", 28),
    ("PART 02", "Where Half a Million Dollars Actually Dies", "To see why, do not look at a textbook", 82),
    ("PART 03", "The 90-Day Raise Trap", "Psychologists call the first piece", 178),
    ("PART 04", "Britain's 62% Squeeze & The Global Spread", "And this squeeze is spreading far beyond", 250),
    ("PART 05", "Cash-Poor vs. Actually Broke", "Now, before anyone feels too sorry", 360),
    ("PART 06", "The Only Rule That Buys Freedom", "That is the real lesson here", 445),
]


def norm(s: str) -> str:
    s = s.lower()
    s = re.sub(r"^[^a-z0-9$£€]+|[^a-z0-9%]+$", "", s)
    s = re.sub(r"[^a-z0-9$£€%.]+", "", s)
    return s.strip()


def find_sec(words: list[dict], phrase: str, fallback: float, offset_sec: float = -0.06) -> float:
    toks = [norm(x) for x in phrase.split() if norm(x)]
    wtoks = [norm(w["word"]) for w in words]
    for i in range(len(wtoks) - len(toks) + 1):
        if wtoks[i : i + len(toks)] == toks:
            return max(0.0, float(words[i]["start"]) + offset_sec)
    return fallback


def fmt_mmss(sec: float) -> str:
    total = max(0, int(round(sec)))
    h = total // 3600
    m = (total % 3600) // 60
    s = total % 60
    return f"{h}:{m:02d}:{s:02d}" if h > 0 else f"{m}:{s:02d}"


def main() -> None:
    if not os.path.isfile(WORDS_JSON):
        print(f"ERROR: Missing {WORDS_JSON}", file=sys.stderr)
        sys.exit(1)
    with open(WORDS_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)
    words = data.get("words", [])
    status = data.get("status", "UNKNOWN")

    os.makedirs(os.path.dirname(OUT_TXT), exist_ok=True)
    lines = ["0:00 Cold Open: The $500,000 Paradox"]
    last_sec = 0.0
    for part_id, title, anchor, fb in CHAPTERS:
        sec = find_sec(words, anchor, fb, offset_sec=-0.06)
        if sec < last_sec + 10.0:
            raise ValueError(f"YouTube chapter spacing invalid for {part_id}: {sec:.2f}s (prev {last_sec:.2f}s)")
        lines.append(f"{fmt_mmss(sec)} {part_id}: {title}")
        last_sec = sec

    with open(OUT_TXT, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")

    print(f"CHAPTERS_OK ({status}) -> {OUT_TXT}")
    for line in lines:
        print(" ", line)


if __name__ == "__main__":
    main()
