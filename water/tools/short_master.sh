#!/bin/bash
# usage: short_master.sh RAW.wav OUT.wav  -> stereo 48k at about -14 LUFS, limiter at 0.84
set -e
I=$(ffmpeg -nostats -i "$1" -af ebur128 -f null - 2>&1 | grep -A6 Summary | awk '/I:/{print $2}')
G=$(python3 -c "print(round(-14.0-($I)+0.15,2))")
ffmpeg -v error -y -i "$1" -af "volume=${G}dB,aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=disabled,aresample=48000" -ac 2 "$2"
echo "in $I gain $G"
