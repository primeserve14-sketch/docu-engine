#!/usr/bin/env python3
"""Generate Coldframe Docs Episode 2 Procedural Tactile Documentary SFX (48kHz stereo WAV).

All 6 cues are subtle, cinematic, non-cheesy broadcast SFX calibrated cleanly
so they mix naturally at -18 to -22 dB under narration:
  - ep02_sub_boom.wav        : Deep sub-bass boom (2.0s coldframe_intro.gif sting)
  - ep02_film_shutter.wav    : Crisp mechanical camera film-shutter click (intro sting)
  - ep02_chapter_whoosh.wav  : Soft filtered air whoosh (PART 01-06 Chapter Cards)
  - ep02_paper_slide.wav     : Subtle archival paper slide (ProofCutout3D sheets)
  - ep02_marker_sweep.wav    : Soft felt-tip highlighter sweep (ProofCutout3D highlight)
  - ep02_waterfall_thud.wav  : Low tactile thud/slash (monthly waterfall deductions)
"""
import os
import wave
import numpy as np

SR = 48000
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
OUT_DIR = os.path.join(REPO_ROOT, "public/episodes/ep02_500k_paycheck/sfx")


def write_wav(name: str, sig: np.ndarray, peak_db: float = -3.0) -> None:
    sig = np.nan_to_num(sig, nan=0.0, posinf=0.0, neginf=0.0)
    if sig.ndim == 1:
        sig = np.stack([sig, sig], axis=1)
    peak = float(np.max(np.abs(sig))) + 1e-8
    target = 10.0 ** (peak_db / 20.0)
    sig = sig / peak * target
    pcm = np.clip(sig * 32767.0, -32767, 32767).astype(np.int16)
    path = os.path.join(OUT_DIR, name)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"  SFX_OK {name:26s} dur={len(sig)/SR:.2f}s peak={peak_db:.1f}dBFS")


def smooth_lp(x: np.ndarray, k: int) -> np.ndarray:
    k = max(3, k | 1)
    ker = np.ones(k, dtype=np.float32) / k
    return np.convolve(np.convolve(x, ker, mode="same"), ker, mode="same").astype(np.float32)


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    rng = np.random.default_rng(198702)

    # 1. Deep sub-bass boom (58 Hz -> 26 Hz) + gentle punch transient
    dur = 1.35
    t = np.arange(int(dur * SR), dtype=np.float32) / SR
    f = 26.0 + 32.0 * np.exp(-t * 5.2)
    ph = np.cumsum(2 * np.pi * f / SR)
    sub = np.tanh((np.sin(ph) + 0.25 * np.sin(2 * ph)) * 1.4)
    env = np.minimum(1.0, t / 0.012) * np.exp(-t * 2.55)
    boom = sub * env
    write_wav("ep02_sub_boom.wav", boom, peak_db=-2.0)

    # 2. Crisp mechanical film-shutter click (double-blade DSLR/35mm snap)
    dur = 0.26
    t = np.arange(int(dur * SR), dtype=np.float32) / SR
    n1 = rng.standard_normal(len(t)).astype(np.float32)
    blade1 = np.diff(n1, prepend=0.0) * np.exp(-t * 165.0)
    t2 = np.maximum(0.0, t - 0.048)
    blade2 = np.where(t >= 0.048, np.diff(rng.standard_normal(len(t)).astype(np.float32), prepend=0.0) * np.exp(-t2 * 130.0) * 0.72, 0.0)
    body = np.sin(2 * np.pi * 620.0 * t) * np.exp(-t * 95.0) * 0.16
    shutter = smooth_lp(blade1 + blade2 + body, 5)
    write_wav("ep02_film_shutter.wav", shutter, peak_db=-3.0)

    # 3. Soft filtered air whoosh (stereo sweep left -> right)
    dur = 0.72
    t = np.arange(int(dur * SR), dtype=np.float32) / SR
    raw = rng.standard_normal(len(t)).astype(np.float32)
    # Time-varying warmth via blended wide/tight LP noise
    soft_lo = smooth_lp(raw, 45)
    soft_mid = smooth_lp(raw, 13) - smooth_lp(raw, 55)
    env = np.sin(np.pi * np.clip(t / dur, 0.0, 1.0)) ** 1.65
    mono = (0.65 * soft_lo + 0.55 * soft_mid) * env
    pan = np.linspace(0.25, 0.75, len(t), dtype=np.float32)
    whoosh = np.stack([mono * (1.0 - pan * 0.55), mono * (0.45 + pan * 0.55)], axis=1)
    write_wav("ep02_chapter_whoosh.wav", whoosh, peak_db=-4.0)

    # 4. Subtle archival paper slide
    dur = 0.44
    t = np.arange(int(dur * SR), dtype=np.float32) / SR
    n = rng.standard_normal(len(t)).astype(np.float32)
    tex = smooth_lp(n, 7) - smooth_lp(n, 29)
    flutter = 0.85 + 0.15 * np.sin(2 * np.pi * 24.0 * t)
    env = np.sin(np.pi * np.clip(t / dur, 0.0, 1.0)) ** 1.2 * np.exp(-t * 2.2)
    slide = tex * flutter * env
    write_wav("ep02_paper_slide.wav", slide, peak_db=-5.0)

    # 5. Soft felt-tip marker/highlighter sweep
    dur = 0.38
    t = np.arange(int(dur * SR), dtype=np.float32) / SR
    n = rng.standard_normal(len(t)).astype(np.float32)
    felt = smooth_lp(n, 5) - smooth_lp(n, 19)
    env = np.minimum(1.0, t / 0.04) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.07))
    marker = felt * env
    write_wav("ep02_marker_sweep.wav", marker, peak_db=-6.0)

    # 6. Low tactile thud/slash for monthly waterfall deductions
    dur = 0.32
    t = np.arange(int(dur * SR), dtype=np.float32) / SR
    f = 48.0 + 78.0 * np.exp(-t * 28.0)
    ph = np.cumsum(2 * np.pi * f / SR)
    thud = np.sin(ph) * np.exp(-t * 14.0)
    slash = (smooth_lp(rng.standard_normal(len(t)).astype(np.float32), 9) - smooth_lp(rng.standard_normal(len(t)).astype(np.float32), 31)) * np.exp(-t * 36.0) * 0.25
    write_wav("ep02_waterfall_thud.wav", np.tanh((thud + slash) * 1.2), peak_db=-3.0)

    # 7. Low ambient atmospheric hum under GlobalMigrationMap flight arcs (4.2s)
    dur = 4.20
    t = np.arange(int(dur * SR), dtype=np.float32) / SR
    fade = np.sin(np.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.85
    hum_l = (
        0.55 * np.sin(2 * np.pi * 69.3 * t)     # C#2 low drone
        + 0.30 * np.sin(2 * np.pi * 103.8 * t)  # G#2 fifth
        + 0.16 * np.sin(2 * np.pi * 138.6 * t + 0.4)
    ) * (0.86 + 0.14 * np.sin(2 * np.pi * 0.55 * t)) * fade
    hum_r = (
        0.55 * np.sin(2 * np.pi * 69.5 * t + 0.15)
        + 0.30 * np.sin(2 * np.pi * 104.1 * t + 0.3)
        + 0.16 * np.sin(2 * np.pi * 138.2 * t)
    ) * (0.86 + 0.14 * np.sin(2 * np.pi * 0.52 * t + 0.5)) * fade
    write_wav("ep02_map_hum.wav", np.stack([hum_l, hum_r], axis=1), peak_db=-6.0)

    # 8. Single dark felt-piano / low impact hit for shock stats (36.6%, 46%, 62%, $0)
    dur = 1.65
    t = np.arange(int(dur * SR), dtype=np.float32) / SR
    f0 = 69.3  # C#2 dark moody root
    env = np.minimum(1.0, t / 0.008) * np.exp(-t * 2.1)
    # Warm felt-piano harmonic stack + subtle hammer click + sub reinforcement
    piano = (
        0.65 * np.sin(2 * np.pi * f0 * t)
        + 0.28 * np.sin(2 * np.pi * (f0 * 2.001) * t) * np.exp(-t * 1.4)
        + 0.14 * np.sin(2 * np.pi * (f0 * 3.003) * t) * np.exp(-t * 2.6)
        + 0.06 * np.sin(2 * np.pi * (f0 * 4.006) * t) * np.exp(-t * 4.2)
        + 0.42 * np.sin(2 * np.pi * (f0 * 0.5) * t) * np.exp(-t * 2.8)
    ) * env
    hammer = smooth_lp(rng.standard_normal(len(t)).astype(np.float32), 7) * np.exp(-t * 95.0) * 0.16
    write_wav("ep02_piano_hit.wav", np.tanh((piano + hammer) * 1.25), peak_db=-2.5)


if __name__ == "__main__":
    main()
