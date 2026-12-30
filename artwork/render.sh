#!/usr/bin/env bash
# Optional offline artwork build. The web build only needs the finished files.
set -euo pipefail
cd "$(dirname "$0")/.."
out=output/artwork
mkdir -p "$out/frames" "$out/art"
export OMP_NUM_THREADS=4

if [[ ${1:-} != --encode-only ]]; then
  flags=(-std=c++17 -fopenmp -O3 -march=native -ffast-math)
  g++ "${flags[@]}" artwork/sculpture.cpp -lembree4 -o "$out/render"
  g++ "${flags[@]}" artwork/sky.cpp -o "$out/sky"
  "$out/sky" > "$out/air.ppm"
  "$out/render" 1024 4 4 301 "$out/frames" {0..300}
fi

render_still() {
  ffmpeg -nostdin -v error -y -i "$out/$1.ppm" -vf "scale=$2:flags=lanczos" \
    -c:v libwebp -quality "$3" -compression_level 6 "$out/art/$4.webp"
}
render_still frames/0000 1024:1024 92 question
render_still frames/0000 544:544 86 question-sm
render_still frames/0300 192:192 86 emblem-sm
render_still air 1920:1320 88 air
render_still air 960:660 84 air-sm

# No B frames. A keyframe at least every six frames bounds the decoding
# work when the visitor scrolls in reverse or jumps directly to a chapter.
encode_film() {
  ffmpeg -nostdin -v error -y -framerate 30 -i "$out/frames/%04d.ppm" \
    -vf "scale=$1:$1:flags=lanczos:out_color_matrix=bt709,format=yuv420p" \
    -an -c:v libx264 -threads 3 -preset medium -crf "$2" \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -bf 0 -g 6 -keyint_min 6 -sc_threshold 0 -movflags +faststart \
    -metadata title="World Cyberchondria Day" "$out/art/$3.mp4"
}
encode_film 864 26 sequence
encode_film 480 26 sequence-sm

# Include the first and last poses in the 101-frame, 11-column WebP sheet.
# Browsers can draw a tile directly even if video decoding is unavailable.
encode_frames() {
  ffmpeg -nostdin -v error -y -framerate 30 -i "$out/frames/%04d.ppm" \
    -filter_threads 2 -vf "select='not(mod(n,3))',scale=$1:$1:flags=lanczos,tile=11x10:nb_frames=101" \
    -frames:v 1 -c:v libwebp -quality "$2" -compression_level 5 "$out/art/$3.webp"
}
encode_frames 352 81 frames
encode_frames 192 72 frames-sm
