#!/usr/bin/env python3
"""Generate Ep01 v2 Dynamic 4-Act Broadcast Documentary Score (zero vocals, zero loud drums):
  - Cold Open + Part 01 (~85 BPM): Curious muted plucked pulse + subtle ticking bed
  - Part 02 (~90 BPM): Tighter investigative rhythmic bass pulse
  - Part 03 (~75 BPM): Dark low cello + deep sub-drone
  - Part 04 (~80 BPM): Warm minimalist felt-piano + ambient pad

Features:
  - Soft sub-riser -> tight deep bass hit synced across all 4 chapter title-card breaks
  - 0.5s pre-reveal music drops right before '47%', 'PHANTOM DEBT', and 'borrows calm from today'
  - Clean analog EQ & sidechain ducking (-14 to -16 dB under VO, -3.5 dB @ 1.5-3 kHz, 150ms/550ms)
"""
import json
import os
import re
import subprocess
import wave
import numpy as np

SR = 48000
DATA_DIR = "my-docu-engine/src/episodes/ep01_bnpl_phantom_debt/data"
AUDIO_DIR = "my-docu-engine/public/episodes/ep01_bnpl_phantom_debt/audio"
VO_WAV = os.path.join(AUDIO_DIR, "ep01_vo_with_chapters.wav")
BREAKS_JSON = os.path.join(DATA_DIR, "chapter_breaks.json")
WORDS_V2 = os.path.join(DATA_DIR, "words_v2.json")
BGM_WAV = os.path.join(AUDIO_DIR, "bgm_4act_v2.wav")
BGM_MP3 = os.path.join(AUDIO_DIR, "bgm_4act_v2.mp3")
MASTER_MP3 = os.path.join(AUDIO_DIR, "master_vo_bgm_v2.mp3")


def midi_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def smooth_lp(sig: np.ndarray, k: int = 9) -> np.ndarray:
    if k % 2 == 0:
        k += 1
    ker = np.ones(k, dtype=np.float32) / k
    out = np.convolve(sig, ker, mode="same")
    return np.convolve(out, ker, mode="same").astype(np.float32)


def find_word_sec(words: list[dict], phrase: str) -> float:
    def norm(s):
        return re.sub(r"[^a-z0-9$£€%]+", "", s.lower())
    toks = [norm(x) for x in phrase.split() if norm(x)]
    for i in range(len(words) - len(toks) + 1):
        if all(norm(words[i + j]["word"]) == toks[j] for j in range(len(toks))):
            return float(words[i]["start"])
    raise ValueError(f"Phrase not found in words_v2: {phrase}")


def cello_pad(t: np.ndarray, freq: float, detune: float = 0.0024) -> tuple[np.ndarray, np.ndarray]:
    vib = 1.0 + 0.003 * np.sin(2 * np.pi * 4.5 * t)
    ph1 = np.cumsum(2 * np.pi * freq * (1.0 - detune) * vib / SR)
    ph2 = np.cumsum(2 * np.pi * freq * (1.0 + detune) * vib / SR)
    l = 0.56 * np.sin(ph1) + 0.24 * np.sin(2 * ph1) + 0.11 * np.sin(3 * ph1) + 0.04 * np.sin(4 * ph1)
    r = 0.56 * np.sin(ph2) + 0.24 * np.sin(2 * ph2) + 0.11 * np.sin(3 * ph2) + 0.04 * np.sin(4 * ph2)
    return l.astype(np.float32), r.astype(np.float32)


def render_pads(total: int, s0: float, s1: float, chords: list[list[int]], bar_sec: float, gain: float, lp_k: int) -> tuple[np.ndarray, np.ndarray]:
    L = np.zeros(total, dtype=np.float32)
    R = np.zeros(total, dtype=np.float32)
    cur = s0
    idx = 0
    xf = 2.0
    while cur < s1:
        seg_end = min(s1, cur + bar_sec)
        a = max(s0, cur - xf)
        b = min(s1, seg_end + xf)
        i0, i1 = int(a * SR), min(total, int(b * SR))
        n = i1 - i0
        if n <= 0:
            break
        t = np.arange(n, dtype=np.float32) / SR
        env = np.sin(0.5 * np.pi * np.minimum(1.0, t / xf)) * np.sin(0.5 * np.pi * np.minimum(1.0, (t[-1] - t) / xf))
        cl = np.zeros(n, dtype=np.float32)
        cr = np.zeros(n, dtype=np.float32)
        for ni, m in enumerate(chords[idx % len(chords)]):
            vl, vr = cello_pad(t, midi_hz(m), 0.002 + ni * 0.0006)
            w = 0.44 if ni == 0 else 0.24
            cl += vl * w
            cr += vr * w
        L[i0:i1] += cl * env * gain
        R[i0:i1] += cr * env * gain
        cur = seg_end
        idx += 1
    ia, ib = int(s0 * SR), min(total, int(s1 * SR))
    if ib > ia:
        L[ia:ib] = smooth_lp(L[ia:ib], lp_k)
        R[ia:ib] = smooth_lp(R[ia:ib], lp_k)
    return L, R


def render_pluck_and_tick(total: int, s0: float, s1: float, chord_notes: list[list[int]], bpm: float, pluck_gain: float, tick_gain: float, warm_piano: bool = False) -> tuple[np.ndarray, np.ndarray]:
    L = np.zeros(total, dtype=np.float32)
    R = np.zeros(total, dtype=np.float32)
    beat_s = 60.0 / bpm
    step = int(beat_s * SR)
    n_note = int(min(1.6, beat_s * (2.6 if warm_piano else 1.75)) * SR)
    tn = np.arange(n_note, dtype=np.float32) / SR
    decay = 2.6 if warm_piano else 5.0
    env = np.exp(-tn * decay) * (1.0 - np.exp(-tn * (95.0 if warm_piano else 160.0)))

    # Soft muted wood/clock tick (subtle, NOT a loud drum)
    n_tick = int(0.032 * SR)
    tt = np.arange(n_tick, dtype=np.float32) / SR
    tick_wave = np.sin(2 * np.pi * 1180.0 * tt) * np.exp(-tt * 145.0) * tick_gain

    pos = int(s0 * SR)
    end = min(total, int(s1 * SR))
    k = 0
    while pos + n_note < end:
        notes = chord_notes[(k // 8) % len(chord_notes)]
        hz = midi_hz(notes[k % len(notes)])
        if warm_piano:
            w = (0.82 * np.sin(2 * np.pi * hz * tn) + 0.14 * np.sin(2 * np.pi * 2 * hz * tn) + 0.04 * np.sin(2 * np.pi * 3 * hz * tn)) * env
        else:
            w = (0.72 * np.sin(2 * np.pi * hz * tn) + 0.22 * np.sin(2 * np.pi * 2 * hz * tn) + 0.06 * np.sin(2 * np.pi * 3 * hz * tn)) * env
        vel = pluck_gain * (0.78 + 0.22 * (1.0 if k % 4 == 0 else 0.72)) * (0.9 + 0.1 * np.sin(k * 0.31))
        pan = 0.34 + 0.32 * ((k % 3) / 2.0)
        L[pos:pos + n_note] += w * vel * (1.0 - pan * 0.45)
        R[pos:pos + n_note] += w * vel * (0.55 + pan * 0.45)
        if tick_gain > 0 and k % 2 == 0 and pos + n_tick < end:
            L[pos:pos + n_tick] += tick_wave * (0.9 if k % 4 == 0 else 0.55)
            R[pos:pos + n_tick] += tick_wave * (0.55 if k % 4 == 0 else 0.9)
        pos += step
        k += 1
    return L, R


def render_bass_ostinato(total: int, s0: float, s1: float, roots: list[int], bpm: float, gain: float) -> tuple[np.ndarray, np.ndarray]:
    """Tight investigative rhythmic bass pulse for Part 02 (~90 BPM)."""
    L = np.zeros(total, dtype=np.float32)
    R = np.zeros(total, dtype=np.float32)
    eighth_s = 30.0 / bpm
    step = int(eighth_s * SR)
    n_note = int(eighth_s * 1.4 * SR)
    tn = np.arange(n_note, dtype=np.float32) / SR
    env = np.exp(-tn * 6.5) * (1.0 - np.exp(-tn * 190.0))
    pos = int(s0 * SR)
    end = min(total, int(s1 * SR))
    k = 0
    while pos + n_note < end:
        if k % 8 in (0, 2, 3, 5, 6):
            hz = midi_hz(roots[(k // 16) % len(roots)])
            w = (0.85 * np.sin(2 * np.pi * hz * tn) + 0.15 * np.sin(2 * np.pi * 2 * hz * tn)) * env
            accent = 1.0 if k % 8 == 0 else (0.72 if k % 8 in (3, 6) else 0.52)
            L[pos:pos + n_note] += w * gain * accent
            R[pos:pos + n_note] += w * gain * accent
        pos += step
        k += 1
    return L, R


def add_riser_and_hit(L: np.ndarray, R: np.ndarray, hit_sec: float, riser_sec: float = 1.35, hit_gain: float = 0.52):
    """Soft sub-riser -> tight warm low bass hit synced to chapter cards & twists."""
    total = len(L)
    # Riser leading into hit_sec
    r0 = max(0, int((hit_sec - riser_sec) * SR))
    r1 = min(total, int(hit_sec * SR))
    if r1 > r0:
        t = np.linspace(0.0, 1.0, r1 - r0, dtype=np.float32)
        freq = 44.0 + 72.0 * (t ** 2)
        ph = np.cumsum(2 * np.pi * freq / SR)
        env = (t ** 2.2) * np.minimum(1.0, (1.0 - t) * 18.0)
        riser = (0.78 * np.sin(ph) + 0.22 * np.sin(2 * ph)) * env * (hit_gain * 0.42)
        L[r0:r1] += riser
        R[r0:r1] += riser
    # Tight deep bass hit starting at hit_sec
    h0 = max(0, int(hit_sec * SR))
    hn = int(1.6 * SR)
    h1 = min(total, h0 + hn)
    if h1 > h0:
        th = np.arange(h1 - h0, dtype=np.float32) / SR
        f = 46.0 + 68.0 * np.exp(-th * 18.0)
        ph = np.cumsum(2 * np.pi * f / SR)
        env = np.exp(-th * 3.1) * (1.0 - np.exp(-th * 260.0))
        hit = (0.88 * np.sin(ph) + 0.12 * np.sin(2 * ph)) * env * hit_gain
        L[h0:h1] += hit
        R[h0:h1] += hit


def apply_drop(L: np.ndarray, R: np.ndarray, reveal_sec: float, drop_dur: float = 0.50):
    """Clean 0.5s pre-reveal music drop right before a major twist."""
    fade = int(0.025 * SR)
    d0 = max(0, int((reveal_sec - drop_dur) * SR))
    d1 = min(len(L), int(reveal_sec * SR))
    if d1 <= d0 + 2 * fade:
        return
    env = np.ones(d1 - d0, dtype=np.float32) * 0.08
    t = np.linspace(0.0, 1.0, fade, dtype=np.float32)
    env[:fade] = 0.08 + 0.92 * (0.5 * (1.0 + np.cos(np.pi * t)))
    env[-fade:] = 0.08 + 0.92 * (0.5 * (1.0 - np.cos(np.pi * t)))
    L[d0:d1] *= env
    R[d0:d1] *= env


def main():
    br_data = json.load(open(BREAKS_JSON, encoding="utf-8"))
    words = json.load(open(WORDS_V2, encoding="utf-8"))["words"]
    dur = float(br_data["newDurationSec"])
    breaks = {b["id"]: b for b in br_data["breaks"]}

    p1 = breaks["part01"]
    p2 = breaks["part02"]
    p3 = breaks["part03"]
    p4 = breaks["part04"]

    total = int(np.ceil(dur * SR))
    L = np.zeros(total, dtype=np.float32)
    R = np.zeros(total, dtype=np.float32)

    # ACT 1 (Cold Open + Part 01): Curious muted plucked pulse / tick bed (~85 BPM, D minor)
    a1_end = p2["startSec"] + 0.8
    l1, r1 = render_pads(total, 0.0, a1_end + 1.5, [[38, 45, 53, 57], [34, 46, 53, 58], [31, 43, 50, 55], [33, 45, 52, 55]], 8.5, 0.22, 11)
    p1l, p1r = render_pluck_and_tick(total, 0.4, a1_end, [[50, 53, 57, 62], [46, 50, 53, 58], [43, 50, 55, 58], [45, 49, 52, 57]], bpm=85.0, pluck_gain=0.17, tick_gain=0.065)
    L += l1 + p1l
    R += r1 + p1r

    # ACT 2 (Part 02): Tighter investigative rhythmic bass pulse (~90 BPM, C minor)
    a2_st, a2_en = p2["endSec"] - 0.6, p3["startSec"] + 0.8
    l2, r2 = render_pads(total, a2_st, a2_en + 1.5, [[36, 43, 51, 55], [32, 44, 51, 56], [29, 41, 48, 53], [31, 43, 50, 55]], 8.0, 0.24, 13)
    b2l, b2r = render_bass_ostinato(total, a2_st + 0.4, a2_en, [36, 32, 29, 31], bpm=90.0, gain=0.22)
    p2l, p2r = render_pluck_and_tick(total, a2_st + 0.4, a2_en, [[48, 51, 55, 60], [44, 48, 51, 56], [41, 48, 53, 56], [43, 47, 50, 55]], bpm=90.0, pluck_gain=0.12, tick_gain=0.04)
    L += l2 + b2l + p2l
    R += r2 + b2r + p2r

    # ACT 3 (Part 03): Dark low cello + deep sub-drone (~75 BPM, deep Bb/C/G minor)
    a3_st, a3_en = p3["endSec"] - 0.6, p4["startSec"] + 0.8
    l3, r3 = render_pads(total, a3_st, a3_en + 1.5, [[34, 41, 46, 53], [32, 39, 44, 51], [31, 38, 43, 50], [29, 36, 41, 48]], 10.0, 0.31, 17)
    p3l, p3r = render_pluck_and_tick(total, a3_st + 0.8, a3_en, [[46, 50, 53], [44, 48, 51], [43, 46, 50], [41, 44, 48]], bpm=75.0, pluck_gain=0.09, tick_gain=0.025)
    # Slow deep sub-drone underneath Part 03
    s3a, s3b = int(a3_st * SR), min(total, int(a3_en * SR))
    ts = np.arange(max(0, s3b - s3a), dtype=np.float32) / SR
    sub_env = np.minimum(1.0, ts / 3.0) * np.minimum(1.0, (ts[-1] - ts) / 3.0) if len(ts) else 0
    sub_drone = (0.72 * np.sin(2 * np.pi * 46.25 * ts) + 0.28 * np.sin(2 * np.pi * 55.0 * ts)) * sub_env * 0.14
    L[s3a:s3b] += sub_drone
    R[s3a:s3b] += sub_drone
    L += l3 + p3l
    R += r3 + p3r

    # ACT 4 (Part 04 Conclusion & Epilogue): Warm minimalist felt-piano + ambient pad (~80 BPM)
    a4_st = p4["endSec"] - 0.6
    l4, r4 = render_pads(total, a4_st, dur, [[38, 45, 53, 57], [34, 41, 50, 57], [41, 48, 53, 60], [36, 43, 52, 55]], 10.0, 0.25, 11)
    p4l, p4r = render_pluck_and_tick(total, a4_st + 0.6, dur - 2.0, [[57, 62, 65, 69], [53, 57, 62, 65], [53, 57, 60, 64], [52, 55, 60, 64]], bpm=80.0, pluck_gain=0.19, tick_gain=0.0, warm_piano=True)
    L += l4 + p4l
    R += r4 + p4r

    # 0.5s Pre-Reveal Music Drops right before major twists!
    t_47 = find_word_sec(words, "47%")
    t_phantom = find_word_sec(words, "Phantom Debt")
    t_borrows = find_word_sec(words, "borrows calm")
    print(f"Pre-reveal 0.5s drops: 47%={t_47:.2f}s, PHANTOM_DEBT={t_phantom:.2f}s, BORROWS={t_borrows:.2f}s")
    for rt in (t_47, t_phantom, t_borrows):
        apply_drop(L, R, rt, drop_dur=0.50)
        add_riser_and_hit(L, R, rt, riser_sec=0.48, hit_gain=0.46)

    # Soft sub-riser -> tight deep bass hit at every Chapter Title Card break
    for b in br_data["breaks"]:
        add_riser_and_hit(L, R, b["startSec"] + 0.14, riser_sec=1.20, hit_gain=0.54)

    # Smooth fade-in and gentle outro fade-out
    env = np.ones(total, dtype=np.float32)
    fin = int(0.8 * SR)
    env[:fin] = np.linspace(0.0, 1.0, fin)
    sw0 = int(max(0.0, dur - 16.0) * SR)
    sw1 = int(max(0.0, dur - 4.0) * SR)
    if sw1 > sw0:
        env[sw0:sw1] = np.linspace(1.0, 1.28, sw1 - sw0)
    fout = int(4.0 * SR)
    env[-fout:] = np.linspace(1.28, 0.0, fout)
    L *= env
    R *= env

    # Soft tanh analog glue + normalize
    peak = max(1e-6, float(max(np.max(np.abs(L)), np.max(np.abs(R)))))
    g = 0.72 / peak
    L = np.tanh(L * g * 1.12) * 0.86
    R = np.tanh(R * g * 1.12) * 0.86

    inter = np.empty(total * 2, dtype=np.int16)
    inter[0::2] = np.clip(L * 32767.0, -32768, 32767).astype(np.int16)
    inter[1::2] = np.clip(R * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(BGM_WAV, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(inter.tobytes())

    # Analog EQ carve (vocal pocket -3.5 dB @ 2.2 kHz, highpass 40Hz, lowpass 5.6kHz) -> MP3
    subprocess.check_call([
        "ffmpeg", "-y", "-v", "error", "-i", BGM_WAV,
        "-af", "highpass=f=40,lowpass=f=5600,equalizer=f=2200:t=q:w=1.2:g=-3.5",
        "-c:a", "libmp3lame", "-b:a", "192k", "-ar", str(SR),
        BGM_MP3,
    ])
    os.remove(BGM_WAV)
    print(f"BGM_V2_OK: {BGM_MP3} ({dur:.2f}s)")

    # Broadcast sidechain mix: BGM at -14 to -16 dB under VO, 150ms attack / 550ms release, -14.0 LUFS / -1.2 dBTP
    raw_mix = os.path.join(AUDIO_DIR, "_mix_v2_tmp.wav")
    fc = (
        "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=2.4:attack=12:release=140,volume=1.0,asplit=2[vo_sc][vo_mix];"
        "[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.29[bgm];"
        "[bgm][vo_sc]sidechaincompress=threshold=0.025:ratio=4.5:attack=150:release=550:makeup=1.0[bgmd];"
        "[vo_mix][bgmd]amix=inputs=2:duration=first:dropout_transition=2:normalize=0[mix]"
    )
    subprocess.check_call([
        "ffmpeg", "-y", "-v", "error",
        "-i", VO_WAV, "-i", BGM_MP3,
        "-filter_complex", fc, "-map", "[mix]",
        "-c:a", "pcm_s16le", "-ar", str(SR),
        raw_mix,
    ])
    # Two-pass loudnorm targeting -14.0 LUFS / -1.5 dBTP (headroom so final AAC stays <= -1.2 dBTP)
    p = subprocess.run(
        ["ffmpeg", "-i", raw_mix, "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=9.0:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True
    )
    m = re.search(r'\{[^{}]*"input_i"[^{}]*\}', p.stderr, re.S)
    d = json.loads(m.group(0))
    ln = (
        f"loudnorm=I=-14.0:TP=-1.5:LRA=9.0:"
        f"measured_I={d['input_i']}:measured_TP={d['input_tp']}:"
        f"measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:"
        f"offset={d['target_offset']}:linear=true"
    )
    subprocess.check_call([
        "ffmpeg", "-y", "-v", "error", "-i", raw_mix,
        "-af", ln, "-c:a", "libmp3lame", "-b:a", "192k", "-ar", str(SR), "-ac", "2",
        MASTER_MP3,
    ])
    os.remove(raw_mix)
    print(f"MASTER_V2_OK: {MASTER_MP3} (input_I={d['input_i']}, input_TP={d['input_tp']})")


if __name__ == "__main__":
    main()
