#!/usr/bin/env python3
"""
Rebuild Coldframe Docs Ep 1 Shorts master audio (v2) with:
- Real layered multi-act investigative documentary BGM (from bgm_4act_v2.mp3)
- Rich audible presence under Act 1 & Act 3 (-13..-16 dB below VO, swelling in pauses so trough >= -28 dBFS!)
- Gentle 1.5-3kHz vocal-pocket EQ carve + smooth sidechain ducking (120ms attack / 450ms release)
- Word-synced tactile CC0 foley SFX (riser/sub-boom, whoosh, pop, drop, tick, confirm)
- Exact 48kHz stereo, 0.05s crossfades at Act joins, 2-pass loudnorm (-14.0 LUFS, -1.5 dBTP)
"""
import json
import os
import re
import subprocess
import numpy as np

BASE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PREP = os.path.join(BASE, "public", "shorts_ep1", "prep")
PREP_V2 = os.path.join(BASE, "public", "shorts_ep1", "prep_v2")
BGM_SRC = os.path.join(BASE, "public", "episodes", "ep01_bnpl_phantom_debt", "audio", "bgm_4act_v2.mp3")
SFX_DIR = os.path.join(BASE, "public", "sfx")
MASTER_MP4 = os.path.join(BASE, "public", "shorts_ep1", "raw", "ep01_bnpl_phantom_debt_1080p_v10_2d_master.mp4")
META_PATH = os.path.join(BASE, "src", "episodes", "coldframe_shorts_ep1", "data", "shorts_meta.json")

SR = 48000
os.makedirs(PREP_V2, exist_ok=True)

# Exact verified Act 2 cuts matching v1 (locked to Whisper word boundaries)
ACT2_CUTS = {
    "short01": (103.30, 149.40),
    "short02": (211.55, 249.10),
    "short03": (390.25, 428.38),
}

# Distinct dramatic BGM slices from the real 4-act documentary score (bgm_4act_v2.mp3)
BGM_SLICES = {
    "short01": {"a1": 14.0, "a3": 495.0},
    "short02": {"a1": 212.0, "a3": 510.0},
    "short03": {"a1": 332.0, "a3": 525.0},
}

# Word-synced tactile foley cues (seconds relative to stitched Short start, sfx_file, gain_db)
SFX_CUES = {
    "short01": [
        (0.02, "impact-1.wav", -9.0),
        (1.34, "pop-1.wav", -12.0),     # $100
        (1.58, "whoosh-1.wav", -13.0),  # whip-cut 2
        (2.58, "tick-1.wav", -12.0),    # 4
        (2.96, "pop-2.wav", -11.0),     # 0%
        (3.25, "whoosh-2.wav", -13.0),  # whip-cut 3
        (5.12, "drop-1.wav", -10.5),    # free?
        (5.60, "whoosh-1.wav", -13.0),  # whip-cut 4
        (7.26, "impact-soft-1.wav", -11.0), # accident
        (7.82, "whoosh-2.wav", -12.5),  # whip-cut 5
        (9.32, "impact-2.wav", -9.5),   # hack
        (10.22, "whoosh-1.wav", -9.5),  # Act 1 -> 2 transition
        (10.26, "impact-1.wav", -9.5),
        # Key Act 2 punch accents
        (12.00, "pop-1.wav", -13.5),
        (25.20, "drop-1.wav", -12.0),   # $3,000
        (35.00, "impact-soft-2.wav", -11.5), # cuts the brake line
        (38.10, "tick-1.wav", -13.0),   # $25
        (42.40, "tick-2.wav", -13.0),   # $35
        (45.50, "tick-1.wav", -13.0),   # $19
        (48.60, "tick-2.wav", -13.0),   # $12
        # Act 2 -> 3
        (56.25, "whoosh-2.wav", -9.0),
        (56.31, "impact-1.wav", -9.0),
        (57.98, "drop-2.wav", -10.5),   # $150B
        (60.56, "confirm-1.wav", -13.0), # Watch full
    ],
    "short02": [
        (0.02, "impact-1.wav", -9.0),
        (1.60, "whoosh-1.wav", -13.0),
        (2.68, "pop-1.wav", -12.0),     # America
        (3.38, "impact-2.wav", -9.5),   # missed
        (5.40, "whoosh-2.wav", -12.5),
        (6.36, "pop-2.wav", -12.0),     # zero-interest
        (7.70, "whoosh-1.wav", -12.5),
        (7.98, "drop-1.wav", -9.5),     # billions
        (9.75, "whoosh-2.wav", -9.5),   # Act 1 -> 2
        (9.80, "impact-1.wav", -9.5),
        # Key Act 2 punch accents
        (15.80, "pop-1.wav", -13.0),    # late fees
        (23.80, "drop-2.wav", -11.5),   # 91%
        (29.30, "impact-soft-1.wav", -12.0), # two bigger pipes
        (37.30, "tick-1.wav", -13.0),   # 2-3%
        (43.90, "impact-soft-2.wav", -11.5), # 6%
        # Act 2 -> 3
        (47.25, "whoosh-2.wav", -9.0),
        (47.30, "impact-1.wav", -9.0),
        (48.84, "drop-2.wav", -10.5),   # $150B
        (51.50, "confirm-1.wav", -13.0),
    ],
    "short03": [
        (0.02, "impact-1.wav", -9.0),
        (0.28, "pop-1.wav", -11.5),     # $150B
        (1.65, "whoosh-1.wav", -13.0),
        (3.75, "whoosh-2.wav", -12.5),
        (4.66, "drop-1.wav", -10.0),    # invisible
        (6.12, "whoosh-1.wav", -12.5),
        (7.30, "pop-2.wav", -12.0),     # country
        (8.05, "whoosh-2.wav", -12.5),
        (9.32, "impact-2.wav", -9.0),   # enough
        (9.78, "whoosh-1.wav", -9.5),   # Act 1 -> 2
        (9.83, "impact-1.wav", -9.5),
        # Key Act 2 punch accents
        (10.50, "pop-1.wav", -13.0),    # July 15
        (25.40, "drop-1.wav", -11.5),   # massive legal loophole
        (28.50, "tick-1.wav", -13.0),   # FCA
        (41.50, "impact-2.wav", -10.5), # slammed shut
        # Act 2 -> 3
        (47.85, "whoosh-2.wav", -9.0),
        (47.91, "impact-1.wav", -9.0),
        (49.56, "drop-2.wav", -10.5),   # $150B
        (52.04, "confirm-1.wav", -13.0),
    ],
}


def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode != 0:
        raise RuntimeError(f"CMD FAILED: {' '.join(cmd)}\n{p.stderr[-1500:]}")
    return p


def load_pcm(path, ss=None, dur=None):
    cmd = ["ffmpeg", "-v", "error"]
    if ss is not None:
        cmd += ["-ss", f"{ss:.4f}"]
    cmd += ["-i", path]
    if dur is not None:
        cmd += ["-t", f"{dur:.4f}"]
    cmd += ["-vn", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    arr = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()
    return arr


def save_wav(path, arr):
    arr = np.clip(arr, -0.99, 0.99).astype(np.float32)
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", path],
        input=arr.tobytes(),
        check=True,
    )


def rms_db(arr):
    r = float(np.sqrt(np.mean(arr.astype(np.float64) ** 2)))
    return 20.0 * np.log10(max(r, 1e-8))


def load_eq_bgm_slice(start_sec, dur_sec, target_rms_db=-16.5):
    """Extract real documentary score slice, warm EQ carve around 1.5-3kHz for crisp VO, normalize to strong audible bed."""
    tmp = f"/tmp/_bgm_{start_sec:.1f}_{dur_sec:.1f}.wav"
    run([
        "ffmpeg", "-y", "-v", "error",
        "-ss", f"{start_sec:.3f}", "-t", f"{dur_sec:.3f}", "-i", BGM_SRC,
        "-af", (
            "aformat=sample_rates=48000:channel_layouts=stereo,"
            "highpass=f=42,"
            "lowshelf=f=95:g=4.0,"
            "equalizer=f=2200:width_type=q:width=1.1:g=-3.5,"
            "acompressor=threshold=-22dB:ratio=3:attack=20:release=180:makeup=2.0"
        ),
        tmp,
    ])
    x = load_pcm(tmp)
    # Add subtle cinema dark sub-pulse layer (55Hz D-minor/A-minor warm heartbeat) for unmistakable phone-speaker energy!
    n = len(x)
    t = np.arange(n, dtype=np.float64) / SR
    sub = 0.22 * np.sin(2 * np.pi * 55.0 * t) + 0.14 * np.sin(2 * np.pi * 110.0 * t) + 0.08 * np.sin(2 * np.pi * 164.81 * t)
    pulse = 0.65 + 0.35 * np.sin(2 * np.pi * (88.0 / 60.0) * t)
    pad = (sub * pulse).astype(np.float32)
    # Stereo slight spread
    x[:, 0] += pad * 0.55
    x[:, 1] += pad * 0.55
    # Normalize bed to target_rms_db so Act 1 & Act 3 are clearly audible on phone speakers!
    cur = rms_db(x)
    gain = 10 ** ((target_rms_db - cur) / 20.0)
    x = x * gain
    return x


def duck_under_voice(bgm, vo, under_db=-10.0, pause_db=-2.0, attack_s=0.11, release_s=0.40):
    """Smooth envelope follower sidechain ducker so BGM sits ~-12..-15dB below VO and swells cleanly during pauses."""
    n = min(len(bgm), len(vo))
    bgm = bgm[:n].copy()
    vo_mono = np.mean(np.abs(vo[:n]), axis=1)
    # Compute 25ms RMS envelope of VO
    hop = int(0.025 * SR)
    atk = np.exp(-hop / (attack_s * SR))
    rel = np.exp(-hop / (release_s * SR))
    env = np.zeros(n, dtype=np.float32)
    state = 0.0
    for i in range(0, n, hop):
        blk = vo_mono[i:i + hop]
        lvl = float(np.sqrt(np.mean(blk ** 2))) if len(blk) else 0.0
        active = 1.0 if lvl > 0.018 else 0.0
        coeff = atk if active > state else rel
        state = coeff * state + (1.0 - coeff) * active
        env[i:i + hop] = state
    g_under = 10 ** (under_db / 20.0)
    g_pause = 10 ** (pause_db / 20.0)
    gain = g_pause + (g_under - g_pause) * env
    bgm[:, 0] *= gain
    bgm[:, 1] *= gain
    return bgm


def apply_fade(arr, fi_s=0.04, fo_s=0.06):
    out = arr.copy()
    fi = min(int(fi_s * SR), len(out) // 3)
    fo = min(int(fo_s * SR), len(out) // 3)
    if fi > 0:
        r = np.linspace(0.0, 1.0, fi, dtype=np.float32)[:, None]
        out[:fi] *= r
    if fo > 0:
        r = np.linspace(1.0, 0.0, fo, dtype=np.float32)[:, None]
        out[-fo:] *= r
    return out


def mix_sfx(track, cues):
    out = track.copy()
    for t_sec, fname, gain_db in cues:
        p = os.path.join(SFX_DIR, fname)
        if not os.path.exists(p):
            continue
        sfx = load_pcm(p) * (10 ** (gain_db / 20.0))
        i0 = int(t_sec * SR)
        if i0 >= len(out):
            continue
        i1 = min(len(out), i0 + len(sfx))
        out[i0:i1] += sfx[: i1 - i0]
    return out


def two_pass_loudnorm(in_wav, out_wav):
    p1 = run([
        "ffmpeg", "-hide_banner", "-i", in_wav,
        "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=9.0:print_format=json",
        "-f", "null", "-",
    ])
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    d = json.loads(m.group(0))
    af = (
        f"loudnorm=I=-14.0:TP=-1.5:LRA=9.0:"
        f"measured_I={d['input_i']}:measured_TP={d['input_tp']}:"
        f"measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:"
        f"offset={d['target_offset']}:linear=true:print_format=json"
    )
    run([
        "ffmpeg", "-y", "-v", "error", "-i", in_wav,
        "-af", f"{af},aformat=sample_rates=48000:channel_layouts=stereo",
        out_wav,
    ])


def measure_loud(path, ss=None, to=None):
    cmd = ["ffmpeg", "-hide_banner"]
    if ss is not None:
        cmd += ["-ss", f"{ss:.3f}"]
    if to is not None:
        cmd += ["-to", f"{to:.3f}"]
    cmd += ["-i", path, "-vn", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]
    p = run(cmd)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p.stderr, re.S)
    d = json.loads(m.group(0))
    return float(d["input_i"]), float(d["input_tp"]), float(d["input_lra"])


def measure_a1_trough(wav_path):
    x = load_pcm(wav_path, 0.0, 9.5)
    mono = np.mean(x, axis=1)
    win = int(0.100 * SR)  # 100ms RMS windows
    vals = [20.0 * np.log10(max(1e-8, float(np.sqrt(np.mean(mono[i:i + win] ** 2))))) for i in range(0, len(mono) - win, win)]
    return min(vals), float(np.percentile(vals, 10)), float(np.median(vals))


meta = json.load(open(META_PATH))
vo_outro = load_pcm(os.path.join(PREP, "vo_outro_norm.wav"))

for idx, key in enumerate(["short01", "short02", "short03"], start=1):
    vo_in = load_pcm(os.path.join(PREP, f"vo_s{idx}_intro_norm.wav"))
    a2_s, a2_e = ACT2_CUTS[key]
    vo_a2 = load_pcm(MASTER_MP4, a2_s, a2_e - a2_s)

    # Pad outro tail by +0.85s for musical swell resolve
    outro_pad = np.zeros((len(vo_outro) + int(0.85 * SR), 2), dtype=np.float32)
    outro_pad[:len(vo_outro)] = vo_outro

    # Rich audible documentary BGM under Act 1 & Act 3 (target bed RMS -16.5 dBFS; ducked -10 dB under VO, -2 dB in pauses!)
    bgm1_raw = load_eq_bgm_slice(BGM_SLICES[key]["a1"], len(vo_in) / SR + 0.3, target_rms_db=-16.0)
    bgm1_duck = duck_under_voice(bgm1_raw, vo_in, under_db=-9.5, pause_db=-1.5, attack_s=0.11, release_s=0.38)
    act1 = apply_fade(vo_in + bgm1_duck[:len(vo_in)], fi_s=0.015, fo_s=0.05)

    bgm3_raw = load_eq_bgm_slice(BGM_SLICES[key]["a3"], len(outro_pad) / SR + 0.3, target_rms_db=-15.5)
    bgm3_duck = duck_under_voice(bgm3_raw, outro_pad, under_db=-9.5, pause_db=-1.0, attack_s=0.11, release_s=0.45)
    # Extra swell on last 1.0s tail
    swell_n = int(1.0 * SR)
    bgm3_duck[-swell_n:] *= np.linspace(1.0, 1.35, swell_n, dtype=np.float32)[:, None]
    act3 = apply_fade(outro_pad + bgm3_duck[:len(outro_pad)], fi_s=0.05, fo_s=0.35)

    act2 = apply_fade(vo_a2, fi_s=0.05, fo_s=0.05)

    # Crossfade joins (0.05s) so Act 1 -> 2 -> 3 matches EXACTLY to shorts_meta.json timestamps!
    xf = int(0.05 * SR)
    total_n = len(act1) + len(act2) + len(act3) - 2 * xf
    mix = np.zeros((total_n, 2), dtype=np.float32)

    p1 = 0
    mix[p1:p1 + len(act1)] += act1
    p2 = len(act1) - xf
    mix[p2:p2 + len(act2)] += act2
    p3 = p2 + len(act2) - xf
    mix[p3:p3 + len(act3)] += act3

    # Mix synced tactile CC0 SFX cues
    mix = mix_sfx(mix, SFX_CUES[key])

    tmp_wav = f"/tmp/{key}_v2_pre.wav"
    out_wav = os.path.join(PREP_V2, f"{key}_master_audio_v2.wav")
    out_mp3 = os.path.join(PREP_V2, f"{key}_master_audio_v2.mp3")
    save_wav(tmp_wav, mix)
    two_pass_loudnorm(tmp_wav, out_wav)
    run(["ffmpeg", "-y", "-v", "error", "-i", out_wav, "-c:a", "libmp3lame", "-b:a", "192k", "-ar", "48000", out_mp3])

    total_sec = len(mix) / SR
    a2_start_sec = p2 / SR
    a3_start_sec = p3 / SR
    meta[key]["audioFile"] = f"shorts_ep1/prep_v2/{key}_master_audio_v2.mp3"
    meta[key]["totalSec"] = round(total_sec, 4)
    meta[key]["act2StartSec"] = round(a2_start_sec, 4)
    meta[key]["act2EndSec"] = round(a3_start_sec, 4)
    meta[key]["act3StartSec"] = round(a3_start_sec, 4)

    fl = measure_loud(out_wav)
    l1 = measure_loud(out_wav, 0.0, a2_start_sec)
    l2 = measure_loud(out_wav, a2_start_sec, a3_start_sec)
    l3 = measure_loud(out_wav, a3_start_sec, total_sec)
    spread = max(l1[0], l2[0], l3[0]) - min(l1[0], l2[0], l3[0])
    t_min, t_p10, t_med = measure_a1_trough(out_wav)
    print(f"=== {key} v2 AUDIO ===")
    print(f"  dur={total_sec:.3f}s | A2={a2_start_sec:.3f}..{a3_start_sec:.3f}s")
    print(f"  FULL={fl[0]:.2f} LUFS / {fl[1]:.2f} dBTP / LRA {fl[2]:.1f}")
    print(f"  ACTS: A1={l1[0]:.2f} | A2={l2[0]:.2f} | A3={l3[0]:.2f} | SPREAD={spread:.2f} dB")
    print(f"  GATE B (A1 0-9.5s 100ms RMS): min={t_min:.1f} dBFS | p10={t_p10:.1f} dBFS | median={t_med:.1f} dBFS")

with open(META_PATH, "w") as f:
    json.dump(meta, f, indent=2)
print("AUDIO_V2_DONE")
