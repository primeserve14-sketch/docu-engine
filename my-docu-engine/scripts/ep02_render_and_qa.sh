#!/usr/bin/env bash
set -euo pipefail

# Coldframe Docs Ep 2 — Stage 2 End-to-End Render & QA Pipeline
# Run ONLY after dropping the 4 Colab VO files + optional coldframe_intro.gif!

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="$ROOT_DIR/out/episodes/ep02_500k_paycheck"
mkdir -p "$OUT_DIR"

cd "$ROOT_DIR"

echo "=== 1/4: Whisper Word-Level Alignment ==="
python3 scripts/ep02_align_whisper.py --model small.en

echo "=== 2/4: BGM Mix & -14.0 LUFS Mastering ==="
python3 scripts/ep02_mix_master.py --bgm-db -15.0

echo "=== 3/4: Remotion Renders (30fps H.264 yuv420p) ==="
render_comp() {
  local comp_id="$1"
  local out_file="$2"
  echo "Rendering $comp_id -> $out_file ..."
  npx remotion render src/index.ts "$comp_id" "$out_file" \
    --codec=h264 \
    --pixel-format=yuv420p \
    --fps=30 \
    --crf=19 \
    --audio-codec=aac \
    --audio-bitrate=192k \
    --concurrency=2 \
    --overwrite
}

render_comp "Ep02LongDoc" "$OUT_DIR/coldframe_ep02_master_v13.mp4"
render_comp "Ep02Short01" "$OUT_DIR/coldframe_ep02_short_01_v13.mp4"
render_comp "Ep02Short02" "$OUT_DIR/coldframe_ep02_short_02_v13.mp4"
render_comp "Ep02Short03" "$OUT_DIR/coldframe_ep02_short_03_v13.mp4"

echo "=== 4/4: ffprobe, ebur128 & 12-Frame QA Contact Sheets ==="
for mp4 in \
  "$OUT_DIR/coldframe_ep02_master_v13.mp4" \
  "$OUT_DIR/coldframe_ep02_short_01_v13.mp4" \
  "$OUT_DIR/coldframe_ep02_short_02_v13.mp4" \
  "$OUT_DIR/coldframe_ep02_short_03_v13.mp4"; do
  name="$(basename "$mp4" .mp4)"
  echo "--- QA: $name ---"
  ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels -show_entries format=duration,size -of default=noprint_wrappers=1 "$mp4"
  ffmpeg -nostats -i "$mp4" -filter_complex ebur128=peak=true -f null - 2>&1 | tail -n 12
  dur="$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$mp4")"
  fps_val="$(python3 -c "print(max(0.01, 12.0 / float('$dur')))")"
  ffmpeg -y -v error -i "$mp4" -vf "fps=${fps_val},scale=480:-1,tile=4x3" -frames:v 1 "$OUT_DIR/${name}_qa_4x3.jpg"
done

echo "=== ALL 4 EPISODE 2 DELIVERABLES COMPLETE ==="
ls -lh "$OUT_DIR"/*.mp4 "$OUT_DIR"/*_qa_4x3.jpg
