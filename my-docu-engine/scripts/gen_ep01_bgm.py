#!/usr/bin/env python3
"""Generate an original, copyright-free, multi-act cinematic investigative documentary BGM
tailored to Episode 1 (BNPL / Phantom Debt) — zero drums, zero flat monotone drone.

Acts (time-scaled dynamically to exact voiceover duration):
  - Act 1 (0:00 -> 35%): Curious D-minor investigative pulse + muted felt tick arpeggio
  - Act 2-3 (35% -> 71%): Deeper C-minor cello/bass tension drive + phantom-debt swell
  - Act 4 (71% -> 91%): Authoritative F/Dm regulatory swell -> grounded analytical bed
  - Act 5 (91% -> 100%): Warm reflective cinematic resolve + gentle outro swell & fade

Usage:
  python3 scripts/gen_ep01_bgm.py --duration 596.0 --out public/episodes/ep01_bnpl_phantom_debt/audio/bgm_multiact.wav
"""
import argparse
import os
import wave
import numpy as np

SR = 48000


def midi_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def smooth_lowpass(sig: np.ndarray, alpha: float = 0.08) -> np.ndarray:
    """Blazing-fast warm lowpass via small boxcar cascade (zero giant FFT, low RAM)."""
    k = max(3, int(round(1.0 / np.clip(alpha, 0.03, 0.5))))
    if k % 2 == 0:
        k += 1
    ker = np.ones(k, dtype=np.float32) / k
    out = np.convolve(sig, ker, mode="same")
    return np.convolve(out, ker, mode="same").astype(np.float32)


def bandpass_soft(sig: np.ndarray, lo: float, hi: float) -> np.ndarray:
    """Skip expensive full-track FFT — ffmpeg applies studio analog highpass/lowpass + vocal pocket EQ."""
    return sig.astype(np.float32)


def cello_pad(t: np.ndarray, freq: float, detune: float = 0.0028) -> tuple[np.ndarray, np.ndarray]:
    """Warm bowed string-like stereo voice using gentle vibrato + filtered harmonics."""
    vib = 1.0 + 0.0032 * np.sin(2 * np.pi * 4.7 * t)
    ph1 = np.cumsum(2 * np.pi * freq * (1.0 - detune) * vib / SR)
    ph2 = np.cumsum(2 * np.pi * freq * (1.0 + detune) * vib / SR)
    l = 0.55 * np.sin(ph1) + 0.25 * np.sin(2 * ph1) + 0.12 * np.sin(3 * ph1) + 0.05 * np.sin(4 * ph1)
    r = 0.55 * np.sin(ph2) + 0.25 * np.sin(2 * ph2) + 0.12 * np.sin(3 * ph2) + 0.05 * np.sin(4 * ph2)
    return l.astype(np.float32), r.astype(np.float32)


def felt_pluck_track(total_samples: int, start_s: float, end_s: float, chord_seq: list[list[int]], beat_s: float, gain: float) -> tuple[np.ndarray, np.ndarray]:
    """Soft muted investigative pulse (felt piano / pizzicato feel — zero harsh drums)."""
    L = np.zeros(total_samples, dtype=np.float32)
    R = np.zeros(total_samples, dtype=np.float32)
    s0 = int(start_s * SR)
    s1 = min(total_samples, int(end_s * SR))
    dur_note = min(1.4, beat_s * 1.9)
    n_note = int(dur_note * SR)
    tn = np.arange(n_note, dtype=np.float32) / SR
    env = np.exp(-tn * 4.6) * (1.0 - np.exp(-tn * 140.0))

    bar_idx = 0
    step = int(beat_s * SR)
    pos = s0
    k = 0
    while pos + n_note < s1:
        chord = chord_seq[(bar_idx // 8) % len(chord_seq)]
        note = chord[k % len(chord)]
        hz = midi_hz(note)
        # Warm felt tone: fundamental + subtle 2nd harmonic
        w = (0.78 * np.sin(2 * np.pi * hz * tn) + 0.18 * np.sin(2 * np.pi * 2 * hz * tn) + 0.04 * np.sin(2 * np.pi * 3 * hz * tn)) * env
        # Slight dynamic breathing (never robotic flat)
        vel = gain * (0.76 + 0.24 * (1.0 if k % 4 == 0 else 0.72)) * (0.92 + 0.08 * np.sin(bar_idx * 0.37))
        pan = 0.35 + 0.30 * ((k % 3) / 2.0)
        L[pos:pos + n_note] += w * vel * (1.0 - pan * 0.5)
        R[pos:pos + n_note] += w * vel * (0.5 + pan * 0.5)
        # Soft echo tap 3/4 beat later on opposite side
        epos = pos + int(beat_s * 0.75 * SR)
        if epos + n_note < s1:
            L[epos:epos + n_note] += w * vel * 0.16 * pan
            R[epos:epos + n_note] += w * vel * 0.16 * (1.0 - pan)
        pos += step
        k += 1
        bar_idx += 1
    return L, R


def render_chord_beds(total_samples: int, start_s: float, end_s: float, chords: list[list[int]], bar_sec: float, gain: float, cutoff_alpha: float) -> tuple[np.ndarray, np.ndarray]:
    """Crossfaded warm cello/brass harmonic beds per act."""
    L = np.zeros(total_samples, dtype=np.float32)
    R = np.zeros(total_samples, dtype=np.float32)
    cur = start_s
    idx = 0
    xf = 1.8
    while cur < end_s:
        seg_end = min(end_s, cur + bar_sec)
        t_start = max(start_s, cur - xf)
        t_end = min(end_s, seg_end + xf)
        i0, i1 = int(t_start * SR), min(total_samples, int(t_end * SR))
        n = i1 - i0
        if n <= 0:
            break
        t = np.arange(n, dtype=np.float32) / SR
        # Smooth raised-cosine envelope across chord change
        fade_in = np.minimum(1.0, (t / max(0.01, xf)))
        fade_out = np.minimum(1.0, ((t[-1] - t) / max(0.01, xf)))
        env = np.sin(0.5 * np.pi * fade_in) * np.sin(0.5 * np.pi * fade_out)

        cl = np.zeros(n, dtype=np.float32)
        cr = np.zeros(n, dtype=np.float32)
        for ni, m in enumerate(chords[idx % len(chords)]):
            vl, vr = cello_pad(t, midi_hz(m), detune=0.0022 + ni * 0.0007)
            w = 0.45 if ni == 0 else 0.25
            cl += vl * w
            cr += vr * w
        L[i0:i1] += cl * env * gain
        R[i0:i1] += cr * env * gain
        cur = seg_end
        idx += 1

    s0, s1 = int(start_s * SR), min(total_samples, int(end_s * SR))
    if s1 > s0:
        L[s0:s1] = smooth_lowpass(L[s0:s1], cutoff_alpha)
        R[s0:s1] = smooth_lowpass(R[s0:s1], cutoff_alpha)
    return L, R


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--duration", type=float, required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    dur = float(args.duration)
    total = int(np.ceil(dur * SR))
    t_all = np.arange(total, dtype=np.float32) / SR
    mix_L = np.zeros(total, dtype=np.float32)
    mix_R = np.zeros(total, dtype=np.float32)

    # Exact act splits matching Ep 1 story arc
    a1_end = min(dur * 0.355, 212.0)
    a2_end = min(dur * 0.715, 426.0)
    a4_end = min(dur * 0.910, 544.0)

    # Act 1: Curious investigative pulse (D minor: Dm -> Bb -> Gm -> A)
    act1_chords = [[38, 45, 53, 57], [34, 46, 53, 58], [31, 43, 50, 55], [33, 45, 52, 55]]
    bl, br = render_chord_beds(total, 0.0, a1_end + 3.0, act1_chords, bar_sec=9.0, gain=0.22, cutoff_alpha=0.14)
    pl, pr = felt_pluck_track(total, 1.5, a1_end, [[50, 53, 57, 62], [46, 50, 53, 58], [43, 50, 55, 58], [45, 49, 52, 57]], beat_s=0.58, gain=0.16)
    mix_L += bl + pl
    mix_R += br + pr

    # Act 2-3: Deeper serious cello/bass tension drive (C minor -> Ab -> Fm -> G)
    act2_chords = [[36, 43, 51, 55], [32, 44, 51, 56], [29, 41, 48, 53], [31, 43, 50, 55]]
    bl2, br2 = render_chord_beds(total, max(0.0, a1_end - 2.0), a2_end + 3.0, act2_chords, bar_sec=8.5, gain=0.30, cutoff_alpha=0.19)
    pl2, pr2 = felt_pluck_track(total, a1_end + 1.0, a2_end, [[48, 51, 55, 60], [44, 48, 51, 56], [41, 48, 53, 56], [43, 47, 50, 55]], beat_s=0.50, gain=0.15)
    # Slow tension riser curve peaking near phantom debt reveal (~85% of Act 2-3)
    s2a, s2b = int(a1_end * SR), int(a2_end * SR)
    swell = np.linspace(0.75, 1.28, max(1, s2b - s2a), dtype=np.float32)
    mix_L[s2a:s2b] += (bl2[s2a:s2b] + pl2[s2a:s2b]) * swell
    mix_R[s2a:s2b] += (br2[s2a:s2b] + pr2[s2a:s2b]) * swell
    # Preserve crossfade tail outside core
    mix_L[:s2a] += bl2[:s2a]
    mix_R[:s2a] += br2[:s2a]

    # Act 4: Authoritative regulatory swell (F major / D minor -> Bb -> C)
    act4_chords = [[41, 48, 53, 57], [38, 45, 50, 57], [34, 46, 53, 57], [36, 43, 48, 55]]
    bl4, br4 = render_chord_beds(total, max(0.0, a2_end - 2.0), a4_end + 3.0, act4_chords, bar_sec=9.5, gain=0.25, cutoff_alpha=0.24)
    pl4, pr4 = felt_pluck_track(total, a2_end + 2.0, a4_end, [[53, 57, 60, 65], [50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60]], beat_s=0.68, gain=0.11)
    mix_L += bl4 + pl4
    mix_R += br4 + pr4

    # Act 5: Warm reflective cinematic resolve (Dm -> Bbmaj7 -> F -> C)
    act5_chords = [[38, 45, 53, 57], [34, 41, 50, 57], [41, 48, 53, 60], [36, 43, 52, 55]]
    bl5, br5 = render_chord_beds(total, max(0.0, a4_end - 2.5), dur, act5_chords, bar_sec=10.5, gain=0.26, cutoff_alpha=0.28)
    pl5, pr5 = felt_pluck_track(total, a4_end + 1.0, max(a4_end + 2.0, dur - 2.0), [[57, 62, 65, 69], [53, 57, 62, 65], [53, 57, 60, 64], [52, 55, 60, 64]], beat_s=0.76, gain=0.13)
    mix_L += bl5 + pl5
    mix_R += br5 + pr5

    # Subtle gentle outro swell in final 20s before clean 4s fade-out
    out_env = np.ones(total, dtype=np.float32)
    fin = int(2.2 * SR)
    out_env[:fin] = np.linspace(0.0, 1.0, fin)
    sw0 = int(max(0.0, dur - 18.0) * SR)
    sw1 = int(max(0.0, dur - 4.5) * SR)
    if sw1 > sw0:
        out_env[sw0:sw1] = np.linspace(1.0, 1.32, sw1 - sw0)
    fout = int(4.5 * SR)
    if fout < total:
        out_env[-fout:] = np.linspace(1.32, 0.0, fout)
    mix_L *= out_env
    mix_R *= out_env

    # Gentle high-pass to eliminate sub-32Hz mud + soft master limiter
    mix_L = bandpass_soft(mix_L, 38.0, 6500.0)
    mix_R = bandpass_soft(mix_R, 38.0, 6500.0)
    peak = max(1e-6, float(max(np.max(np.abs(mix_L)), np.max(np.abs(mix_R)))))
    norm_gain = 0.72 / peak
    mix_L = np.tanh(mix_L * norm_gain * 1.15) * 0.85
    mix_R = np.tanh(mix_R * norm_gain * 1.15) * 0.85

    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    inter = np.empty(total * 2, dtype=np.int16)
    inter[0::2] = np.clip(mix_L * 32767.0, -32768, 32767).astype(np.int16)
    inter[1::2] = np.clip(mix_R * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(args.out, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(inter.tobytes())
    print(f"BGM_OK {args.out} ({dur:.1f}s, 48kHz stereo, 4 acts)")


if __name__ == "__main__":
    main()
