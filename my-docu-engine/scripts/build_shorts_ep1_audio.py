#!/usr/bin/env python3
"""Pre-join audio matching, silence trimming, ambient underscore, transition SFX,
0.05s crossfades, and exact cropped Act 2 video extraction for all 3 Coldframe Docs Shorts.
"""
import json
import os
import re
import subprocess
import wave
import numpy as np

SR = 48000
RAW_DIR = "my-docu-engine/public/shorts_ep1/raw"
PREP_DIR = "my-docu-engine/public/shorts_ep1/prep"
SFX_DIR = "my-docu-engine/public/sfx"
V10 = os.path.join(RAW_DIR, "ep01_bnpl_phantom_debt_1080p_v10_2d_master.mp4")

os.makedirs(PREP_DIR, exist_ok=True)

SHORTS = [
    {
        "id": "short01",
        "outName": "coldframe_short_01_pain_of_paying.mp4",
        "intro": "ElevenLabs_2026-12-30T05_51_18_Ahmed_ivc_s50_sim71_v4.mp3",
        "outro": "ElevenLabs_2026-12-30T05_54_32_Ahmed_ivc_s50_sim71_v4.mp3",
        "clipStart": 103.30,
        "clipEnd": 149.40,
    },
    {
        "id": "short02",
        "outName": "coldframe_short_02_0_percent_billions.mp4",
        "intro": "ElevenLabs_2026-12-30T05_52_09_Ahmed_ivc_s50_sim71_v4.mp3",
        "outro": "ElevenLabs_2026-12-30T05_54_32_Ahmed_ivc_s50_sim71_v4.mp3",
        "clipStart": 211.55,
        "clipEnd": 249.10,
    },
    {
        "id": "short03",
        "outName": "coldframe_short_03_uk_crackdown.mp4",
        "intro": "ElevenLabs_2026-12-30T05_52_59_Ahmed_ivc_s50_sim71_v4.mp3",
        "outro": "ElevenLabs_2026-12-30T05_54_32_Ahmed_ivc_s50_sim71_v4.mp3",
        "clipStart": 390.25,
        "clipEnd": 428.38,
    },
]


def load_pcm_stereo(path: str, ss: float | None = None, dur: float | None = None) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error"]
    if ss is not None:
        cmd += ["-ss", f"{ss:.4f}"]
    if dur is not None:
        cmd += ["-t", f"{dur:.4f}"]
    cmd += ["-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    raw = subprocess.check_output(cmd)
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def save_wav_stereo(path: str, arr: np.ndarray):
    pcm16 = np.clip(arr * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm16.tobytes())


def measure_lufs(path: str) -> tuple[float, float]:
    p = subprocess.run(
        ["ffmpeg", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    d = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', p.stderr, re.S).group(0))
    return float(d["input_i"]), float(d["input_tp"])


def loudnorm_2pass(src_wav: str, dst_wav: str, target_i: float = -14.0, target_tp: float = -1.5, lra: float = 9.0):
    p = subprocess.run(
        ["ffmpeg", "-i", src_wav, "-af", f"loudnorm=I={target_i}:TP={target_tp}:LRA={lra}:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    d = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', p.stderr, re.S).group(0))
    af = (
        f"loudnorm=I={target_i}:TP={target_tp}:LRA={lra}:"
        f"measured_I={d['input_i']}:measured_TP={d['input_tp']}:"
        f"measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:"
        f"offset={d['target_offset']}:linear=true"
    )
    subprocess.check_call(["ffmpeg", "-y", "-v", "error", "-i", src_wav, "-af", af, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", dst_wav])


def trim_silence_safe(arr: np.ndarray, pad_sec: float = 0.08, thresh_db: float = -44.0) -> np.ndarray:
    """Trim leading/trailing silence >0.12s while keeping 80ms natural breath margin."""
    mono = np.max(np.abs(arr), axis=1)
    win = int(0.015 * SR)
    rms = np.sqrt(np.convolve(mono * mono, np.ones(win) / win, mode="same"))
    thresh = 10.0 ** (thresh_db / 20.0)
    idx = np.where(rms > thresh)[0]
    if len(idx) == 0:
        return arr
    pad = int(pad_sec * SR)
    a = max(0, int(idx[0]) - pad)
    b = min(len(arr), int(idx[-1]) + pad)
    out = arr[a:b].copy()
    # Gentle 15ms cosine fade in/out so zero clicks
    nf = min(int(0.015 * SR), len(out) // 4)
    t = np.linspace(0, 1, nf, dtype=np.float32)
    out[:nf] *= (0.5 * (1 - np.cos(np.pi * t)))[:, None]
    out[-nf:] *= (0.5 * (1 + np.cos(np.pi * t)))[:, None]
    return out


def make_ambient_bed(dur_sec: float, root_midi: float = 38.0, swell_tail_sec: float = 0.0) -> np.ndarray:
    """Dark investigative ambient underscore (zero drums, zero vocals) around -22 dB below voice."""
    n = int(round(dur_sec * SR))
    t = np.arange(n, dtype=np.float32) / SR
    hz1 = 440.0 * (2 ** ((root_midi - 69.0) / 12.0))       # low D2
    hz2 = 440.0 * (2 ** ((root_midi + 7 - 69.0) / 12.0))   # A2 fifth
    hz3 = 440.0 * (2 ** ((root_midi + 12 - 69.0) / 12.0))  # D3 subtle octave
    vib = 1.0 + 0.002 * np.sin(2 * np.pi * 0.18 * t)
    ph1 = np.cumsum(2 * np.pi * hz1 * vib / SR)
    ph2 = np.cumsum(2 * np.pi * hz2 * (1.0 - 0.0015) / SR)
    ph3 = np.cumsum(2 * np.pi * hz3 * 1.0012 / SR)
    # Subtle pulsing low tick/heartbeat breathing
    pulse = 0.80 + 0.20 * np.sin(2 * np.pi * 0.72 * t)
    l = (0.52 * np.sin(ph1) + 0.28 * np.sin(ph2) + 0.14 * np.sin(ph3)) * pulse
    r = (0.52 * np.sin(ph1 + 0.3) + 0.28 * np.sin(ph2 - 0.25) + 0.14 * np.sin(ph3 + 0.4)) * pulse
    bed = np.stack([l, r], axis=1).astype(np.float32)

    # Normalize bed to ~ -36 LUFS (≈ 22 dB below -14 LUFS voice!)
    rms = max(1e-6, float(np.sqrt(np.mean(bed ** 2))))
    target_rms = 10 ** (-35.0 / 20.0)
    bed *= (target_rms / rms)

    # Smooth fade-in and optional 0.6s swell + tail fade-out for Outro
    env = np.ones(n, dtype=np.float32)
    fi = min(int(0.35 * SR), n // 4)
    env[:fi] = np.linspace(0.35, 1.0, fi)
    if swell_tail_sec > 0.1:
        sw_len = int(swell_tail_sec * SR)
        sw_start = max(0, n - sw_len)
        peak_end = max(sw_start + 1, n - int(0.35 * SR))
        env[sw_start:peak_end] = np.linspace(1.0, 3.2, peak_end - sw_start)
        env[peak_end:] = np.linspace(3.2, 0.0, n - peak_end)
    else:
        fo = min(int(0.25 * SR), n // 4)
        env[-fo:] = np.linspace(1.0, 0.25, fo)
    return bed * env[:, None]


def make_transition_boom(dur_sec: float = 0.85, gain: float = 0.28) -> np.ndarray:
    n = int(round(dur_sec * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 42.0 + 78.0 * np.exp(-t * 14.0)
    ph = np.cumsum(2 * np.pi * f / SR)
    w = np.sin(ph) * np.exp(-t * 4.2) * (1.0 - np.exp(-t * 220.0)) * gain
    return np.stack([w, w], axis=1).astype(np.float32)


def crossfade_join(a: np.ndarray, b: np.ndarray, xf_sec: float = 0.05) -> np.ndarray:
    nx = min(int(xf_sec * SR), len(a) // 4, len(b) // 4)
    t = np.linspace(0, 1, nx, dtype=np.float32)
    fa = 0.5 * (1.0 + np.cos(np.pi * t))[:, None]
    fb = 0.5 * (1.0 - np.cos(np.pi * t))[:, None]
    mid = a[-nx:] * fa + b[:nx] * fb
    return np.concatenate([a[:-nx], mid, b[nx:]], axis=0)


def mix_sfx_at(dst: np.ndarray, sfx: np.ndarray, at_sec: float, gain: float = 1.0):
    i0 = max(0, int(round(at_sec * SR)))
    i1 = min(len(dst), i0 + len(sfx))
    if i1 > i0:
        dst[i0:i1] += sfx[: i1 - i0] * gain


def normalize_el_clip(fn: str, tag: str) -> str:
    raw_arr = load_pcm_stereo(os.path.join(RAW_DIR, fn))
    trimmed = trim_silence_safe(raw_arr, pad_sec=0.07)
    tmp_w = os.path.join(PREP_DIR, f"_tmp_{tag}.wav")
    norm_w = os.path.join(PREP_DIR, f"vo_{tag}_norm.wav")
    save_wav_stereo(tmp_w, trimmed)
    loudnorm_2pass(tmp_w, norm_w, target_i=-14.0, target_tp=-1.5, lra=8.0)
    os.remove(tmp_w)
    li, lt = measure_lufs(norm_w)
    print(f"  [NORM] {tag:10s}: {len(raw_arr)/SR:.3f}s -> {len(trimmed)/SR:.3f}s | {li:.2f} LUFS / {lt:.2f} dBTP")
    return norm_w


def main():
    print("=== 1. PRE-JOIN RESAMPLE, TRIM & NORMALIZE 4 ELEVENLABS CLIPS TO -14.0 LUFS ===")
    el_paths = {
        "s1_intro": normalize_el_clip(SHORTS[0]["intro"], "s1_intro"),
        "s2_intro": normalize_el_clip(SHORTS[1]["intro"], "s2_intro"),
        "s3_intro": normalize_el_clip(SHORTS[2]["intro"], "s3_intro"),
        "outro":    normalize_el_clip(SHORTS[0]["outro"], "outro"),
    }

    whoosh = load_pcm_stereo(os.path.join(SFX_DIR, "whoosh-1.wav"))
    boom = make_transition_boom(0.85, gain=0.28)
    meta = {}

    for i, s in enumerate(SHORTS):
        sid = s["id"]
        print(f"\n=== 2. BUILDING {sid} ({s['outName']}) ===")
        # Load normalized Act 1, raw Act 2 from v10 (already -13.98 LUFS!), normalized Act 3
        el_key = f"s{i + 1}_intro"
        a1 = load_pcm_stereo(el_paths[el_key])
        a2_dur = s["clipEnd"] - s["clipStart"]
        a2 = load_pcm_stereo(V10, ss=s["clipStart"], dur=a2_dur)
        # Micro fade edges on a2 so zero pop
        nf = int(0.015 * SR)
        t_f = np.linspace(0, 1, nf, dtype=np.float32)
        a2[:nf] *= (0.5 * (1 - np.cos(np.pi * t_f)))[:, None]
        a2[-nf:] *= (0.5 * (1 + np.cos(np.pi * t_f)))[:, None]

        # Add 0.85s ambient tail after final outro word (smooth 0.6s swell + gentle fade)
        a3_vo = load_pcm_stereo(el_paths["outro"])
        tail_pad = np.zeros((int(0.85 * SR), 2), dtype=np.float32)
        a3 = np.concatenate([a3_vo, tail_pad], axis=0)

        # Layer dark investigative ambient underscore under Act 1 & Act 3 (~22 dB below voice)
        bed1 = make_ambient_bed(len(a1) / SR, root_midi=38.0 - i * 1.0, swell_tail_sec=0.0)
        bed3 = make_ambient_bed(len(a3) / SR, root_midi=38.0 - i * 1.0, swell_tail_sec=0.85)
        a1_mix = a1 + bed1
        a3_mix = a3 + bed3

        # Join with 0.05s smooth crossfades
        joined = crossfade_join(a1_mix, a2, xf_sec=0.05)
        act2_start_s = (len(a1_mix) / SR) - 0.05
        joined = crossfade_join(joined, a3_mix, xf_sec=0.05)
        act3_start_s = act2_start_s + (len(a2) / SR) - 0.05

        # Subtle cinematic boom/whoosh transitions right on Act 1->2 and Act 2->3 joins
        mix_sfx_at(joined, whoosh, max(0.0, act2_start_s - 0.14), gain=0.26)
        mix_sfx_at(joined, boom, max(0.0, act2_start_s - 0.02), gain=0.85)
        mix_sfx_at(joined, whoosh, max(0.0, act3_start_s - 0.14), gain=0.26)
        mix_sfx_at(joined, boom, max(0.0, act3_start_s - 0.02), gain=0.85)

        raw_mix = os.path.join(PREP_DIR, f"_raw_{sid}.wav")
        master_wav = os.path.join(PREP_DIR, f"{sid}_master_audio.wav")
        master_mp3 = os.path.join(PREP_DIR, f"{sid}_master_audio.mp3")
        save_wav_stereo(raw_mix, joined)
        loudnorm_2pass(raw_mix, master_wav, target_i=-14.0, target_tp=-1.5, lra=8.5)
        os.remove(raw_mix)
        subprocess.check_call(["ffmpeg", "-y", "-v", "error", "-i", master_wav, "-c:a", "libmp3lame", "-b:a", "192k", "-ar", str(SR), "-ac", "2", master_mp3])

        # Verify per-act loudness balance!
        li_all, lt_all = measure_lufs(master_wav)
        def seg_lufs(t0, t1):
            p = subprocess.run(
                ["ffmpeg", "-ss", f"{t0:.3f}", "-t", f"{t1-t0:.3f}", "-i", master_wav, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                capture_output=True, text=True,
            )
            d = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', p.stderr, re.S).group(0))
            return float(d["input_i"])
        l1 = seg_lufs(0.0, act2_start_s)
        l2 = seg_lufs(act2_start_s + 0.1, act3_start_s - 0.1)
        l3 = seg_lufs(act3_start_s, len(joined) / SR - 0.85)
        print(f"  [MIX] {sid}: total={len(joined)/SR:.3f}s | MASTER={li_all:.2f} LUFS / {lt_all:.2f} dBTP | A1={l1:.2f} A2={l2:.2f} A3={l3:.2f}")

        # Extract CLEAN cropped Act 2 video (bottom 130px stripped -> ZERO original captions! top 70px chrome stripped -> clean full-bleed!)
        # Note: crop=1920:950:0:0 requested explicitly; we also keep y=0..950 and crop top 68 inside Remotion for maximum flexibility!
        act2_mp4 = os.path.join(PREP_DIR, f"{sid}_act2_cropped.mp4")
        subprocess.check_call([
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{s['clipStart']:.3f}", "-t", f"{a2_dur:.3f}",
            "-i", V10,
            "-vf", "crop=1920:950:0:0,fps=30",
            "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
            act2_mp4,
        ])
        print(f"  [VID] {act2_mp4} (crop=1920:950:0:0, {a2_dur:.2f}s)")

        meta[sid] = {
            "id": sid,
            "outName": s["outName"],
            "totalSec": round(len(joined) / SR, 4),
            "act1EndSec": round(act2_start_s, 4),
            "act2StartSec": round(act2_start_s, 4),
            "act2EndSec": round(act3_start_s, 4),
            "act3StartSec": round(act3_start_s, 4),
            "act2DurSec": round(a2_dur, 4),
            "lufs": {"master": li_all, "tp": lt_all, "act1": l1, "act2": l2, "act3": l3},
            "audioFile": f"shorts_ep1/prep/{sid}_master_audio.mp3",
            "act2VideoFile": f"shorts_ep1/prep/{sid}_act2_cropped.mp4",
        }

    with open(os.path.join(PREP_DIR, "shorts_meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print("\nALL_3_SHORTS_AUDIO_VIDEO_PREP_OK")


if __name__ == "__main__":
    main()
