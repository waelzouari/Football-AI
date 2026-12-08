#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source_dir="$project_dir/videos/generated"
output_dir="$project_dir/videos/web"

command -v ffmpeg >/dev/null || { echo "ffmpeg is required. Install with: brew install ffmpeg" >&2; exit 1; }
command -v ffprobe >/dev/null || { echo "ffprobe is required. Install with: brew install ffmpeg" >&2; exit 1; }

mkdir -p "$output_dir/advanced"

convert_one() {
  local input="$1"
  local output="$2"
  local temporary="${output}.partial.mp4"
  local input_frames output_frames input_duration output_duration

  if [[ -f "$output" ]]; then
    echo "SKIP ${output#$project_dir/}"
    return
  fi

  echo "CONVERT ${input#$project_dir/}"
  ffmpeg -hide_banner -loglevel error -stats -i "$input" \
    -map 0:v:0 -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
    -movflags +faststart -an "$temporary"

  input_frames="$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "$input")"
  output_frames="$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "$temporary")"
  input_duration="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$input")"
  output_duration="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$temporary")"

  [[ "$input_frames" == "$output_frames" ]] || { echo "Frame mismatch: $input_frames != $output_frames" >&2; exit 1; }
  awk -v a="$input_duration" -v b="$output_duration" 'BEGIN { d=a-b; if(d<0)d=-d; exit(d>0.002) }' || { echo "Duration mismatch: $input_duration != $output_duration" >&2; exit 1; }
  mv "$temporary" "$output"
  echo "OK ${output#$project_dir/} ($output_frames frames, ${output_duration}s)"
}

for input in "$source_dir"/*.mp4; do
  convert_one "$input" "$output_dir/$(basename "$input")"
done

for input in "$source_dir/advanced"/*.mp4; do
  convert_one "$input" "$output_dir/advanced/$(basename "$input")"
done

echo "Browser video conversion complete. Originals were not modified."
