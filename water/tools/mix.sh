#!/bin/bash
# usage: mix.sh MUSIC_DB SFX_DB GAIN_DB
set -e
lufs() { ffmpeg -nostats -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary | awk '/I:/{print $2} /Peak:/{print "TP",$2}'; }
ffmpeg -v error -y -i voice/dialogue.wav -i audio/music.wav -i audio/sfx.wav -filter_complex \
 "[0]aresample=48000,volume=0dB[v];[1]volume=$1dB[m];[2]volume=$2dB[s];[v][m][s]amix=inputs=3:normalize=0:duration=longest,volume=$3dB,aresample=192000,alimiter=limit=0.72:attack=2:release=60:level=disabled,aresample=48000" \
 -ac 2 audio/mix_final.wav
ffmpeg -v error -y -i audio/mix_final.wav -c:a aac -b:a 256k audio/check.m4a
echo "mix:"; lufs audio/mix_final.wav; echo "aac:"; lufs audio/check.m4a
