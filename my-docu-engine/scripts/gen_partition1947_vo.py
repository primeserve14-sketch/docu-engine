import asyncio, json, os, subprocess
import edge_tts

OUT_DIR = "public/partition1947/audio"
os.makedirs(OUT_DIR, exist_ok=True)

BEATS = [
    {
        "id": "hook",
        "text": "1947 में सिर्फ़ एक लाल लकीर ने… एक पूरा देश ही नहीं, करोड़ों ज़िंदगियाँ हमेशा के लिए बाँट दीं।"
    },
    {
        "id": "radcliffe",
        "text": "ये बंटवारा किया अंग्रेज़ वकील सिरिल रेडक्लिफ़ ने — जो पहले कभी भारत आया ही नहीं था।"
    },
    {
        "id": "timeline",
        "text": "उसे सिर्फ़ पाँच हफ़्ते — मात्र 36 दिन मिले थे। न ज़मीनी समझ, न पूरा सर्वे, बस पुराने नक़्शे और काग़ज़।"
    },
    {
        "id": "aug17",
        "text": "हैरानी देखिए — 15 अगस्त 1947 को आज़ादी मिली, पर सरहद कहाँ है? इसका एलान दो दिन बाद, 17 अगस्त को हुआ।"
    },
    {
        "id": "cost",
        "text": "करीब डेढ़ करोड़ लोग रातों-रात बेघर हुए — इतिहास का सबसे बड़ा पलायन। और अनुमानतः दस से बीस लाख लोगों की जान गई।"
    },
    {
        "id": "three_parts",
        "text": "और मुल्क दो नहीं, तीन हिस्सों में बँटा था — भारत, पश्चिमी पाकिस्तान, और पूर्वी पाकिस्तान, जो 1971 में बांग्लादेश बना।"
    },
    {
        "id": "outro",
        "text": "नक़्शे पर एक इंच की लकीर, ज़मीन पर हज़ारों किलोमीटर के ज़ख़्म छोड़ जाती है। यही था 1947 का सच।"
    },
]

VOICE = "hi-IN-MadhurNeural"
RATE = "+16%"
PITCH = "-2Hz"
GAP_SEC = 0.24

def get_duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ], text=True).strip()
    return float(out)

async def synth_beat(beat, idx):
    mp3_path = os.path.join(OUT_DIR, f"beat_{idx:02d}_{beat['id']}.mp3")
    last_err = None
    for attempt in range(4):
        try:
            comm = edge_tts.Communicate(beat["text"], VOICE, rate=RATE, pitch=PITCH, boundary="WordBoundary")
            words = []
            with open(mp3_path, "wb") as f:
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        words.append({
                            "text": chunk["text"],
                            "offset": chunk["offset"] / 10_000_000.0,
                            "duration": chunk["duration"] / 10_000_000.0,
                        })
            dur = get_duration(mp3_path)
            if dur > 0.5:
                return mp3_path, dur, words
        except Exception as e:
            last_err = e
            print(f"Retry {attempt+1} for beat {idx} ({beat['id']}): {e}")
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Failed beat {idx}: {last_err}")

async def main():
    beat_meta = []
    all_words = []
    concat_inputs = []
    filter_parts = []
    cur_t = 0.30

    for idx, beat in enumerate(BEATS):
        mp3_path, dur, words = await synth_beat(beat, idx)
        start_t = cur_t
        end_t = start_t + dur
        beat_meta.append({
            "id": beat["id"],
            "text": beat["text"],
            "start": round(start_t, 3),
            "end": round(end_t, 3),
            "duration": round(dur, 3),
        })
        for w in words:
            all_words.append({
                "beat": beat["id"],
                "text": w["text"],
                "start": round(start_t + w["offset"], 3),
                "end": round(start_t + w["offset"] + max(0.08, w["duration"]), 3),
            })
        concat_inputs.extend(["-i", mp3_path])
        delay_ms = int(round(start_t * 1000))
        filter_parts.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms},apad=pad_dur=0.05[a{idx}]")
        cur_t = end_t + (GAP_SEC if idx < len(BEATS) - 1 else 1.4)
        print(f"Beat {idx} ({beat['id']}): {start_t:.2f}s -> {end_t:.2f}s (dur {dur:.2f}s, {len(words)} words)")

    total_sec = round(cur_t, 3)
    mix_labels = "".join(f"[a{i}]" for i in range(len(BEATS)))
    filter_complex = ";".join(filter_parts) + f";{mix_labels}amix=inputs={len(BEATS)}:duration=longest:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,apad=whole_dur={total_sec}[out]"
    out_mp3 = os.path.join(OUT_DIR, "voiceover.mp3")
    cmd = ["ffmpeg", "-y", "-v", "error"] + concat_inputs + [
        "-filter_complex", filter_complex, "-map", "[out]",
        "-ar", "48000", "-ac", "2", "-b:a", "192k", "-t", str(total_sec), out_mp3
    ]
    subprocess.check_call(cmd)
    final_dur = get_duration(out_mp3)

    manifest = {
        "voice": VOICE,
        "rate": RATE,
        "pitch": PITCH,
        "totalDurationSec": round(final_dur, 3),
        "fps": 30,
        "durationInFrames": int(round(final_dur * 30)),
        "beats": beat_meta,
        "words": all_words,
    }
    with open(os.path.join(OUT_DIR, "timing.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"DONE: {out_mp3} duration={final_dur:.2f}s frames={manifest['durationInFrames']} words={len(all_words)}")

asyncio.run(main())
