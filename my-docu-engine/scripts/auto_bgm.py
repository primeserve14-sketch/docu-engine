import json, math, os, struct, subprocess, sys

bgm = sys.argv[1] if len(sys.argv) > 1 else "public/audio/bgm.mp3"
vid_sec = float(sys.argv[2]) if len(sys.argv) > 2 else 42.33
out_ts = sys.argv[3] if len(sys.argv) > 3 else "src/bgmConfig.ts"
sr = 8000
if not os.path.exists(bgm):
  print("MISSING_BGM", bgm); sys.exit(1)

raw = subprocess.check_output([
  "ffmpeg", "-v", "error", "-i", bgm,
  "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"
])
n_sec = len(raw) // (sr * 2)
rms = []
for s in range(n_sec):
  ch = raw[s * sr * 2:(s + 1) * sr * 2]
  vs = struct.unpack("<" + str(len(ch) // 2) + "h", ch)
  rms.append(math.sqrt(sum(v * v for v in vs) / max(1, len(vs))) / 32768.0)

win = max(1, int(round(vid_sec)))
best_sc, best_st = -1.0, 0
if n_sec > win + 2:
  lo = min(5, max(0, n_sec - win - 1))
  hi = n_sec - win - 1
  for st in range(lo, hi + 1):
    seg = rms[st:st + win]
    avg = sum(seg) / win
    pk = max(seg)
    c0, c1 = int(win * 0.55), max(int(win * 0.55) + 1, int(win * 0.88))
    clx = sum(seg[c0:c1]) / len(seg[c0:c1])
    itr = sum(seg[:min(4, win)]) / min(4, win)
    sc = avg * 0.45 + clx * 0.35 + pk * 0.12 + itr * 0.08
    if sc > best_sc:
      best_sc, best_st = sc, st

sb = rms[best_st:min(n_sec, best_st + win)]
pk_rel = sb.index(max(sb)) if sb else 0
with open(out_ts, "w") as f:
  f.write("export const BGM_START_SEC = " + str(best_st) + ";\n")
  f.write("export const BGM_TOTAL_SEC = " + str(n_sec) + ";\n")
  f.write("export const BGM_PEAK_REL_SEC = " + str(pk_rel) + ";\n")
print("BGM_OK", json.dumps({
  "total": n_sec, "start": best_st, "peakRel": pk_rel, "score": round(best_sc, 4)
}))
