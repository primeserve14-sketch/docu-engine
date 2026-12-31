#!/usr/bin/env python3
"""Generate Coldframe Docs Episode 2 DISTINCT Royalty-Free Dark-Finance BGM.

100% original procedural instrumental score (zero samples, zero vocals, zero loud drums),
designed to be musically distinct from Episode 1:
  - Key: C# minor / A major-7 / E / Bsus4 editorial dark-finance progression
  - Tempo: 78 BPM (tense, contemplative investigative pulse)
  - Layers: deep sub-bass heartbeat + detuned analog warm-brass/string pad +
            minimalist muted felt-rhodes arpeggio + subtle clockwork brushed pulse
  - Seamless 192.0s (3m 12s) loop encoded to 48kHz stereo 192kbps MP3.
"""
import os
import subprocess
import wave
import numpy as np

SR = 48000
BPM = 78.0
BEAT_SEC = 60.0 / BPM
BAR_SEC = BEAT_SEC * 4.0
BARS = 62  # ~190.77s; trim/loop cleanly to exact 184.615s (60 bars)
LOOP_BARS = 60
DUR = LOOP_BARS * BAR_SEC  # exact integer bar count -> 184.615s seamless loop!

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
OUT_DIR = os.path.join(REPO_ROOT, "public/episodes/ep02_500k_paycheck/audio")
OUT_WAV = os.path.join(OUT_DIR, "ep02_dark_finance_bgm.wav")
OUT_MP3 = os.path.join(OUT_DIR, "ep02_dark_finance_bgm.mp3")


def midi_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def smooth_lp(sig: np.ndarray, k: int = 17) -> np.ndarray:
    if k % 2 == 0:
        k += 1
    ker = np.ones(k, dtype=np.float32) / k
    out = np.convolve(sig, ker, mode="same")
    return np.convolve(out, ker, mode="same").astype(np.float32)


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    n_total = int(round(DUR * SR))
    t_full = np.arange(n_total, dtype=np.float32) / SR
    rng = np.random.default_rng(202602)

    L = np.zeros(n_total, dtype=np.float32)
    R = np.zeros(n_total, dtype=np.float32)

    # 4-chord dark-finance progression in C# minor (each chord held 2 bars = ~6.15s)
    # C#m9 -> Amaj7 -> F#m9 -> G#sus4 / G#7alt tension
    chords = [
        [49, 56, 60, 63, 64],  # C#m9 moody root
        [45, 52, 56, 61, 64],  # Amaj7 wistful wealth illusion
        [42, 49, 53, 56, 59],  # F#m9 systemic weight
        [44, 51, 56, 61, 63],  # G#sus4 unresolved tension
    ]

    # 1. Warm Analog String / Brass Pad (wide stereo detune, slow breathing filter feel)
    chord_bars = 2
    chord_sec = chord_bars * BAR_SEC
    xf = 1.6
    n_chords = LOOP_BARS // chord_bars
    for ci in range(n_chords):
        s0 = ci * chord_sec
        s1 = s0 + chord_sec
        i0 = int(s0 * SR)
        i1 = min(n_total, int((s1 + xf) * SR))
        n = i1 - i0
        if n <= 0:
            continue
        t = np.arange(n, dtype=np.float32) / SR
        fade_in = np.minimum(1.0, t / xf)
        fade_out = np.minimum(1.0, np.maximum(0.0, (t[-1] - t) / xf))
        env = np.sin(0.5 * np.pi * fade_in) * np.sin(0.5 * np.pi * fade_out)
        cl = np.zeros(n, dtype=np.float32)
        cr = np.zeros(n, dtype=np.float32)
        notes = chords[ci % len(chords)]
        for ni, m in enumerate(notes):
            f = midi_hz(m)
            det = 0.0028 + ni * 0.0004
            vib = 1.0 + 0.0022 * np.sin(2 * np.pi * (0.28 + ni * 0.09) * t)
            ph_l = np.cumsum(2 * np.pi * f * (1.0 - det) * vib / SR)
            ph_r = np.cumsum(2 * np.pi * f * (1.0 + det) * vib / SR)
            # Dark warm timbre (fundamental + gentle 2nd/3rd harmonics)
            wl = 0.62 * np.sin(ph_l) + 0.22 * np.sin(2 * ph_l) + 0.08 * np.sin(3 * ph_l)
            wr = 0.62 * np.sin(ph_r) + 0.22 * np.sin(2 * ph_r) + 0.08 * np.sin(3 * ph_r)
            pan = 0.35 + 0.30 * (ni / max(1, len(notes) - 1))
            cl += wl * (1.0 - pan * 0.45)
            cr += wr * (0.55 + pan * 0.45)
        gain = 0.072 * env
        L[i0:i1] += (cl * gain).astype(np.float32)
        R[i0:i1] += (cr * gain).astype(np.float32)

    # 2. Deep Sub-Bass Heartbeat Pulse (on beat 1 & subtle beat 3)
    bass_roots = [37, 33, 30, 32]  # C#1, A0, F#0, G#0
    for b in range(LOOP_BARS):
        chord_idx = (b // chord_bars) % len(bass_roots)
        f_bass = midi_hz(bass_roots[chord_idx])
        for beat_off, amp in [(0.0, 0.26), (2.5, 0.14)]:
            st = (b * 4.0 + beat_off) * BEAT_SEC
            i0 = int(st * SR)
            ln = int(1.45 * SR)
            i1 = min(n_total, i0 + ln)
            n = i1 - i0
            if n <= 0:
                continue
            t = np.arange(n, dtype=np.float32) / SR
            env = np.minimum(1.0, t / 0.025) * np.exp(-t * 2.15)
            sub = np.sin(2 * np.pi * f_bass * t) + 0.22 * np.sin(2 * np.pi * (f_bass * 2) * t)
            wave_seg = (sub * env * amp).astype(np.float32)
            L[i0:i1] += wave_seg
            R[i0:i1] += wave_seg

    # 3. Minimalist Investigative Felt-Arpeggio Pulse (8th-note motif, gentle stereo ping-pong)
    arp_patterns = [
        [61, 64, 68, 63, 61, 64, 68, 71],  # C#m9
        [57, 61, 64, 68, 57, 61, 64, 66],  # Amaj7
        [54, 57, 61, 64, 54, 57, 61, 63],  # F#m9
        [56, 59, 63, 64, 56, 59, 63, 61],  # G#sus4
    ]
    step_sec = BEAT_SEC * 0.5
    total_steps = int(round(DUR / step_sec))
    for st_i in range(total_steps):
        bar = st_i // 8
        # Slight energy arc: drop arpeggio in bars 16-20 and 44-48 for breathing room
        if (16 <= bar < 20) or (44 <= bar < 48):
            continue
        chord_idx = (bar // chord_bars) % len(arp_patterns)
        m = arp_patterns[chord_idx][st_i % 8]
        f = midi_hz(m)
        st = st_i * step_sec
        i0 = int(st * SR)
        ln = int(0.82 * SR)
        i1 = min(n_total, i0 + ln)
        n = i1 - i0
        if n <= 0:
            continue
        t = np.arange(n, dtype=np.float32) / SR
        # Muted felt-pluck envelope
        env = np.minimum(1.0, t / 0.008) * np.exp(-t * 5.2)
        pluck = (0.78 * np.sin(2 * np.pi * f * t) + 0.16 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 9.0)) * env
        vel = 0.068 if (st_i % 4 == 0) else 0.042
        pan = 0.25 if (st_i % 2 == 0) else 0.75
        L[i0:i1] += (pluck * vel * (1.0 - pan * 0.45)).astype(np.float32)
        R[i0:i1] += (pluck * vel * (0.55 + pan * 0.45)).astype(np.float32)

    # 4. Subtle Clockwork Brushed Tick (16th-quiet investigative tension, zero loud drums)
    tick_step = BEAT_SEC * 0.5
    for ti in range(int(DUR / tick_step)):
        bar = ti // 8
        if bar < 2 or (44 <= bar < 48):
            continue
        i0 = int(ti * tick_step * SR)
        ln = int(0.032 * SR)
        i1 = min(n_total, i0 + ln)
        n = i1 - i0
        if n <= 0:
            continue
        t = np.arange(n, dtype=np.float32) / SR
        noise = rng.standard_normal(n).astype(np.float32)
        # Band-limited gentle brush click via difference + decay
        tick = np.diff(noise, prepend=0.0) * np.exp(-t * 140.0)
        amp = 0.022 if (ti % 2 == 0) else 0.011
        L[i0:i1] += tick * amp * (0.9 if ti % 2 == 0 else 0.65)
        R[i0:i1] += tick * amp * (0.65 if ti % 2 == 0 else 0.9)

    # Gentle low-pass polish & seamless loop edge crossfade
    L = smooth_lp(L, 15)
    R = smooth_lp(R, 15)
    cf = int(0.8 * SR)
    ramp = np.linspace(0.0, 1.0, cf, dtype=np.float32)
    L[:cf] = L[:cf] * ramp + L[-cf:] * (1.0 - ramp)
    R[:cf] = R[:cf] * ramp + R[-cf:] * (1.0 - ramp)

    # Subtle analog saturation & normalize peak to -3 dBFS
    stereo = np.stack([np.tanh(L * 1.15), np.tanh(R * 1.15)], axis=1)
    peak = float(np.max(np.abs(stereo))) + 1e-8
    stereo = stereo / peak * 0.707  # -3 dBFS peak
    pcm = np.clip(stereo * 32767.0, -32767, 32767).astype(np.int16)

    with wave.open(OUT_WAV, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    # Encode clean MP3 with gentle warmth EQ
    subprocess.check_call(
        [
            "ffmpeg", "-y", "-v", "error", "-i", OUT_WAV,
            "-af", "highpass=f=32,lowpass=f=9500,loudnorm=I=-16:TP=-2.0:LRA=8",
            "-ar", "48000", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "192k", OUT_MP3,
        ]
    )
    os.remove(OUT_WAV)

    dur_chk = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", OUT_MP3],
        text=True,
    ).strip()
    sz_mb = os.path.getsize(OUT_MP3) / (1024 * 1024)
    print(f"EP02_BGM_OK file={OUT_MP3} dur={float(dur_chk):.2f}s size={sz_mb:.2f}MB key=C#m tempo={BPM}BPM")


if __name__ == "__main__":
    main()
