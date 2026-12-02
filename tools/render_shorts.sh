#!/bin/bash
# Renders the three vertical Shorts, muxes their audio, commits and pushes each.
cd "$(dirname "$0")/.."
BE=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
LOG=water/shorts/log.txt
rm -rf build; npx remotion bundle src/index.ts --out-dir build > /dev/null 2>&1
mkdir -p deliver_water/shorts
while read name segs; do
  out=water/shorts/${name}_v.mp4; [ -f "$out" ] && [ -f deliver_water/shorts/$name.mp4 ] && continue
  echo "$name start $(date +%T)" >> $LOG
  echo "{\"segs\":$segs}" > /tmp/claude-0/segs.json
  if npx remotion render build WaterShort /tmp/claude-0/short.mp4 --props=/tmp/claude-0/segs.json --gl=swangle --concurrency=2 --timeout=240000 --browser-executable=$BE --crf=14 < /dev/null > water/shorts/r.log 2>&1; then
    mv /tmp/claude-0/short.mp4 "$out"
    ffmpeg -nostdin -v error -y -i "$out" -i water/shorts/$name.wav -map 0:v:0 -map 1:a:0 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest deliver_water/shorts/$name.mp4
    echo "$name done $(date +%T)" >> $LOG
    git add "$out" water/shorts/*.wav $LOG && git commit -qm "Water short: $name" && for i in 1 2 3 4; do git push -q && break; sleep $((i*4)); done
  else echo "FAILED $name" >> $LOG; tail -5 water/shorts/r.log >> $LOG; exit 1; fi
done <<'LIST'
caffeine [[0,186],[794,1296]]
myth [[2876,3337],[5016,5280]]
jelly [[3356,4096]]
LIST
echo DONE >> $LOG
