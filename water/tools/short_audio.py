# Short audio: voice + sfx cut to the same frame segments as the picture (8 ms fades at each cut),
# music kept continuous from the first segment so it never jumps. Mixed like the long form.
# usage: python3 short_audio.py OUT.wav a0 b0 [a1 b1 ...]   (frames at 30 fps)
import sys, wave, numpy as np
def rd(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
out = sys.argv[1]; fr = list(map(int, sys.argv[2:])); segs = list(zip(fr[::2], fr[1::2]))
v, m, s = rd('voice/dialogue.wav'), rd('audio/music.wav'), rd('audio/sfx.wav')
SR = 48000; k = SR // 30; fade = int(0.008 * SR)
def cut(x):
    parts = []
    for a, b in segs:
        y = np.zeros((b - a) * k, np.float32); z = x[a * k:b * k]; y[:len(z)] = z
        y[:fade] *= np.linspace(0, 1, fade); y[-fade:] *= np.linspace(1, 0, fade); parts.append(y)
    return np.concatenate(parts)
V, X = cut(v), cut(s); n = len(V)
M = np.zeros(n, np.float32); z = m[segs[0][0] * k: segs[0][0] * k + n]; M[:len(z)] = z
M[:int(0.25 * SR)] *= np.linspace(0, 1, int(0.25 * SR)); M[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))
mix = V + M * 10 ** (-7.2 / 20) + X * 10 ** (-5 / 20)
with wave.open(out, 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
