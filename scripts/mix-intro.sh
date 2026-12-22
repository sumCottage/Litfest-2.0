#!/bin/sh
# Run from the repository root. Keep the latch, wood impact and chime
# synchronized with the cut, independent of the continuing background score.
set -eu
ffmpeg -loglevel error -y -i public/dragon-studio-heavy-door-unlocking-515258.mp3 \
  -i public/mixkit-wood-hard-hit-2182.wav -i public/magic.wav \
  -filter_complex '
    [0:a]volume=0.32[door];
    [1:a]adelay=240:all=1,volume=0.42[wood];
    [2:a]adelay=3080:all=1,volume=0.75[chime];
    [door][wood][chime]amix=inputs=3:normalize=0,alimiter=limit=0.93:level=false,afade=out:st=6.4:d=0.5' \
  -t 6.9 -b:a 192k public/intro-open.mp3
