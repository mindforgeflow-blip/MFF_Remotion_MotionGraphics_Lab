#!/bin/bash
# Chunked render of WaterLong; each finished chunk is committed and pushed so a restart loses nothing.
cd "$(dirname "$0")/.."
BE=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
TOTAL=$(node -e "console.log(require('./src/water/timeline.json').frames)")
LOG=water/render/log_v2.txt
[ -d build ] || npx remotion bundle src/index.ts --out-dir build
for ((a=0; a<TOTAL; a+=500)); do
  b=$((a+499)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  out=water/render/v2_$(printf %05d $a).mp4
  [ -f "$out" ] && continue
  echo "chunk $a-$b start $(date +%T)" >> $LOG
  if npx remotion render build WaterLong /tmp/claude-0/chunk.mp4 --frames=$a-$b --gl=swangle --concurrency=2 --timeout=240000 --browser-executable=$BE --crf=14 > water/render/r.log 2>&1; then
    mv /tmp/claude-0/chunk.mp4 "$out"; echo "chunk $a done $(date +%T)" >> $LOG
    git add "$out" $LOG && git commit -qm "Water render: frames $a-$b" && for i in 1 2 3 4; do git push -q && break; sleep $((i*4)); done
  else echo "FAILED $a" >> $LOG; tail -5 water/render/r.log >> $LOG; exit 1; fi
done
echo DONE >> $LOG
