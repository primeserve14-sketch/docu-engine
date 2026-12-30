#!/usr/bin/env python3
"""Run faster-whisper on the final stitched audio of each Short (Act 1 + Act 2 + Act 3)
for millisecond-exact word sync, merge split currency/percent tokens, and fix ASR typos.
Outputs: my-docu-engine/src/episodes/coldframe_shorts_ep1/data/short0X_words.json
"""
import json
import os
import re
import subprocess
import numpy as np
from faster_whisper import WhisperModel

PREP_DIR = "my-docu-engine/public/shorts_ep1/prep"
DATA_DIR = "my-docu-engine/src/episodes/coldframe_shorts_ep1/data"
os.makedirs(DATA_DIR, exist_ok=True)


def load_16k(path: str) -> np.ndarray:
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype=np.float32)


def merge_and_fix(raw_words: list[dict]) -> list[dict]:
    # First merge split tokens like ["$", "100"], ["0", "%"], ["47", "%"], ["2", "-", "3", "%"]
    merged: list[dict] = []
    i = 0
    while i < len(raw_words):
        w = raw_words[i]["word"].strip()
        st = raw_words[i]["start"]
        en = raw_words[i]["end"]
        nxt = raw_words[i + 1]["word"].strip() if i + 1 < len(raw_words) else ""

        # Merge "0" + "%" -> "0%", "$100" + "," + "000" -> "$100,000"
        if nxt in ("%", "%,", "%.", "%?", "K", "B", "T") and re.search(r"\d$", w):
            w = w + nxt
            en = raw_words[i + 1]["end"]
            i += 2
        elif w in ("$", "£") and nxt and re.match(r"^\d", nxt):
            w = w + nxt
            en = raw_words[i + 1]["end"]
            i += 2
        elif w.lower() == "after" and nxt.lower().startswith("pay"):
            w = "Afterpay" + nxt[3:]
            en = raw_words[i + 1]["end"]
            i += 2
        elif w.lower() == "a" and nxt.lower().startswith("firm"):
            w = "Affirm" + nxt[4:]
            en = raw_words[i + 1]["end"]
            i += 2
        elif w.lower() == "cold" and nxt.lower().startswith("frame"):
            w = "Coldframe" + nxt[5:]
            en = raw_words[i + 1]["end"]
            i += 2
        else:
            i += 1
        merged.append({"word": w, "start": round(st, 3), "end": round(en, 3)})

    # Phrase-level typo repairs (strictly preserving timing!)
    out: list[dict] = []
    j = 0
    while j < len(merged):
        cur = merged[j]
        low = re.sub(r"[^a-z]", "", cur["word"].lower())

        # Fix "Binaubelita" / "Binowbelater" -> "Buy Now, Pay Later" split evenly across its span
        if low in ("binaubelita", "binowbelater", "bynowpaylater", "binowpaylater", "binaupaylater"):
            span = max(0.24, cur["end"] - cur["start"])
            parts = ["Buy", "Now,", "Pay", "Later"]
            step = span / len(parts)
            for k, p in enumerate(parts):
                out.append({"word": p, "start": round(cur["start"] + k * step, 3), "end": round(cur["start"] + (k + 1) * step, 3)})
            j += 1
            continue

        # Fix "4" "0%" -> "4" "0%-INTEREST" clean readable
        repl = {
            "afirm": "Affirm",
            "affirm": "Affirm",
            "afterpay": "Afterpay",
            "fasinating": "fascinating",
            "fascinating": "fascinating",
            "painofpaying": "pain of paying",
            "coldframe": "Coldframe",
            "colframe": "Coldframe",
            "klarna": "Klarna",
            "clarna": "Klarna",
            "paypal": "PayPal",
            "flinches": "flinches",
            "fca": "FCA",
        }
        punct_tail = re.search(r"[.,!?;:]+$", cur["word"])
        tail = punct_tail.group(0) if punct_tail else ""
        if low in repl:
            cur = {"word": repl[low] + tail, "start": cur["start"], "end": cur["end"]}

        # Fix "pain of" + "paying" / "pane of" -> "pain of"
        if low == "pane" and j + 1 < len(merged) and merged[j + 1]["word"].lower().startswith("of"):
            cur["word"] = "pain" + tail
        # Fix "buy now pay later" casing
        if low == "buy" and j + 3 < len(merged):
            seq = [re.sub(r"[^a-z]", "", merged[j + k]["word"].lower()) for k in range(4)]
            if seq == ["buy", "now", "pay", "later"]:
                t_last = re.search(r"[.,!?;:]+$", merged[j + 3]["word"])
                tl = t_last.group(0) if t_last else ""
                out += [
                    {"word": "Buy", "start": merged[j]["start"], "end": merged[j]["end"]},
                    {"word": "Now,", "start": merged[j + 1]["start"], "end": merged[j + 1]["end"]},
                    {"word": "Pay", "start": merged[j + 2]["start"], "end": merged[j + 2]["end"]},
                    {"word": "Later" + tl, "start": merged[j + 3]["start"], "end": merged[j + 3]["end"]},
                ]
                j += 4
                continue

        # Fix "billion" + "dollar" -> keep crisp, "$150" + "billion" stays clean
        if cur["word"] == "$150" and j + 1 < len(merged) and merged[j + 1]["word"].lower().startswith("billion"):
            out.append({"word": "$150B", "start": cur["start"], "end": merged[j + 1]["end"]})
            # Skip redundant "dollar" if immediately following
            if j + 2 < len(merged) and merged[j + 2]["word"].lower().startswith("dollar"):
                j += 3
            else:
                j += 2
            continue
        if cur["word"] == "150" and j + 2 < len(merged) and merged[j + 1]["word"].lower().startswith("billion") and merged[j + 2]["word"].lower().startswith("dollar"):
            out.append({"word": "$150B", "start": cur["start"], "end": merged[j + 2]["end"]})
            j += 3
            continue

        out.append(cur)
        j += 1

    # Remove exact duplicate words caused by stutter/crossfade (if start within 40ms)
    clean: list[dict] = []
    for w in out:
        if clean and w["word"].lower() == clean[-1]["word"].lower() and abs(w["start"] - clean[-1]["start"]) < 0.08:
            continue
        clean.append(w)
    return clean


def main():
    meta = json.load(open(os.path.join(PREP_DIR, "shorts_meta.json"), encoding="utf-8"))
    model = WhisperModel("small.en", device="cpu", compute_type="int8")

    # Save meta copy for TypeScript import
    json.dump(meta, open(os.path.join(DATA_DIR, "shorts_meta.json"), "w", encoding="utf-8"), indent=2)

    for sid in ("short01", "short02", "short03"):
        wav = os.path.join(PREP_DIR, f"{sid}_master_audio.wav")
        arr = load_16k(wav)
        segs, _ = model.transcribe(arr, word_timestamps=True)
        raw = [
            {"word": w.word.strip(), "start": float(w.start), "end": float(w.end)}
            for s in segs for w in s.words if w.word.strip()
        ]
        fixed = merge_and_fix(raw)
        out_p = os.path.join(DATA_DIR, f"{sid}_words.json")
        json.dump({"words": fixed}, open(out_p, "w", encoding="utf-8"), indent=2)
        print(f"=== {sid}: {len(raw)} raw -> {len(fixed)} clean words ===")
        print(" ", " ".join(w["word"] for w in fixed))


if __name__ == "__main__":
    main()
