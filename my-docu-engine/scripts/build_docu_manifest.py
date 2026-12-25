import json, os, re, subprocess, sys

mode = sys.argv[1] if len(sys.argv) > 1 else "16:9"
fps = 30

def get_duration(path):
    if not os.path.exists(path):
        return 0.0
    p = subprocess.run(["ffmpeg", "-i", path], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", p.stderr)
    if not m:
        return 0.0
    return int(m.group(1))*3600 + int(m.group(2))*60 + float(m.group(3))

def parse_ts(s):
    parts = [float(x.replace(",", ".")) for x in s.strip().split(":")]
    if len(parts) == 3:
        return parts[0]*3600 + parts[1]*60 + parts[2]
    if len(parts) == 2:
        return parts[0]*60 + parts[1]
    return parts[0]

vo_path = "public/audio/voiceover.mp3"
bgm_path = "public/audio/bgm.mp3"
has_vo = os.path.exists(vo_path)
has_bgm = os.path.exists(bgm_path)
vo_dur = get_duration(vo_path)

raw_ts = ""
for cand in ["job_in/timestamps.txt", "public/audio/captions.srt", "job_in/script.txt"]:
    if os.path.exists(cand) and os.path.getsize(cand) > 0:
        raw_ts = open(cand, encoding="utf-8").read().strip()
        break

cues = []
srt_blocks = re.findall(
    r"(\d{1,2}:\d{2}:\d{2}[,\.]\d{3})\s*-->\s*(\d{1,2}:\d{2}:\d{2}[,\.]\d{3})\s*\n(.+?)(?=\n\s*\n|\Z)",
    raw_ts, flags=re.S
)
if srt_blocks:
    for st, en, txt in srt_blocks:
        clean = " ".join(txt.strip().splitlines())
        cues.append({"start": parse_ts(st), "end": parse_ts(en), "text": clean})
else:
    lines = [l.strip() for l in raw_ts.splitlines() if l.strip()]
    timed = []
    for l in lines:
        m = re.match(r"^(\d{1,2}:\d{2}(?::\d{2})?(?:[\.,]\d+)?)\s*(?:[-–—>|:]\s*(\d{1,2}:\d{2}(?::\d{2})?(?:[\.,]\d+)?))?\s*[\|:\-]?\s*(.+)$", l)
        if m:
            st = parse_ts(m.group(1))
            en = parse_ts(m.group(2)) if m.group(2) else None
            timed.append([st, en, m.group(3).strip()])
    if timed:
        for i, item in enumerate(timed):
            st, en, txt = item
            if en is None:
                en = timed[i+1][0] if i+1 < len(timed) else (vo_dur if vo_dur > st else st + 5.0)
            cues.append({"start": st, "end": max(en, st + 1.0), "text": txt})
    else:
        sents = [s.strip() for s in re.split(r"(?<=[।\.!\?])\s+", raw_ts) if s.strip()] or ["Documentary Scene"]
        tot = vo_dur if vo_dur > 0 else max(15.0, len(sents) * 4.5)
        step = tot / len(sents)
        for i, s in enumerate(sents):
            cues.append({"start": round(i*step, 2), "end": round((i+1)*step, 2), "text": s})

total_sec = max(vo_dur, cues[-1]["end"] if cues else 15.0, 5.0)
if cues and cues[-1]["end"] < total_sec:
    cues[-1]["end"] = round(total_sec, 2)

media_files = sorted([
    f"media/{f}" for f in os.listdir("public/media")
    if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))
]) if os.path.exists("public/media") else []

scenes = []
for idx, c in enumerate(cues):
    txt = c["text"]
    num_m = re.search(r"(\d[\d,\.]*\s*(?:%|crore|lakh|million|billion|hrs?|days?|years?|₹|\$|£)?)", txt, re.I)
    if idx < len(media_files):
        kind = "media_frame"
    elif re.search(r"\b(india|uk|london|delhi|mumbai|china|usa|russia|border|map|city|country|state|world)\b", txt, re.I):
        kind = "map_pin"
    elif num_m:
        kind = "stat_chart"
    elif idx % 2 == 0:
        kind = "headline_cutout"
    else:
        kind = "evidence_card"

    scenes.append({
        "index": idx + 1,
        "startFrame": int(round(c["start"] * fps)),
        "endFrame": max(int(round(c["start"] * fps)) + 15, int(round(c["end"] * fps))),
        "kind": kind,
        "chapter": f"PART {str(idx+1).zfill(2)}",
        "headline": txt[:90],
        "highlight": " ".join(txt.split()[:5]),
        "caption": txt,
        "statValue": num_m.group(1).strip() if num_m else f"0{idx+1}",
        "statLabel": "VERIFIED DATA POINT",
        "location": "INDIA / UK CORRIDOR",
        "media": media_files[idx] if idx < len(media_files) else ""
    })

os.makedirs("src/data", exist_ok=True)
manifest = {
    "mode": mode,
    "fps": fps,
    "durationInFrames": int(round(total_sec * fps)),
    "hasVoiceover": has_vo,
    "hasBgm": has_bgm,
    "scenes": scenes
}
with open("src/data/docu_manifest.json", "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
print("MANIFEST_OK mode:", mode, "sec:", round(total_sec, 2), "frames:", manifest["durationInFrames"], "scenes:", len(scenes))
