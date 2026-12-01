"""Original score + synthesized SFX for the water long form, and the mix stems.
Writes audio/music.wav, audio/sfx.wav (48 kHz mono)."""
import json, wave, numpy as np, os
SR = 48000
ev = json.load(open('audio_events.json'))
N = int(ev['total'] / 30 * SR) + SR
fs = lambda f: int(f / 30 * SR)
rng = np.random.default_rng(7)

def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(r, 1e-4)); return e
def tone(freq, dur, kind='sine', a=0.005, r=0.3, vib=0):
    n = int(dur * SR); t = np.arange(n) / SR; ph = 2 * np.pi * freq * t + vib * np.sin(2 * np.pi * 5 * t)
    if kind == 'sine': w = np.sin(ph)
    elif kind == 'tri': w = 2 / np.pi * np.arcsin(np.sin(ph))
    elif kind == 'pluck': w = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    else: w = np.sin(ph)
    return w * env(n, a, r)
def lowpass(x, cut):
    a = np.exp(-2 * np.pi * cut / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def lp_fast(x, cut):  # one pole via cumulative trick in blocks (vectorised approx)
    from scipy.signal import lfilter
    a = np.exp(-2 * np.pi * cut / SR); return lfilter([1 - a], [1, -a], x)
def hp_fast(x, cut): return x - lp_fast(x, cut)
def add(buf, x, at, g=1.0):
    if at < 0: x = x[-at:]; at = 0
    e = min(len(buf), at + len(x)); buf[at:e] += x[:e - at] * g
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- music ----------
BPM = 100; beat = 60 / BPM; bar = 4 * beat
music = np.zeros(N)
major = [[53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55]]   # F Dm Bb C
minor = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]   # Dm Bb Gm A
end_s = ev['peeing'] / 30
mn = [(0, ev['rips'][0][0] / 30 - 0.4), (ev['minor'][0] / 30, ev['minor'][1] / 30)]
is_minor = lambda t: any(a <= t < b for a, b in mn)
kick = lambda: np.sin(2 * np.pi * np.cumsum(np.linspace(140, 45, int(0.25 * SR))) / SR) * env(int(0.25 * SR), 0.002, 0.08)
snare = lambda: hp_fast(rng.standard_normal(int(0.2 * SR)), 1500) * env(int(0.2 * SR), 0.001, 0.05) * 0.5 + tone(190, 0.2, r=0.04) * 0.3
hat = lambda: hp_fast(rng.standard_normal(int(0.06 * SR)), 7000) * env(int(0.06 * SR), 0.001, 0.015) * 0.35
nb = int(end_s / bar) + 1
for b in range(nb):
    t0 = b * bar
    if t0 >= end_s: break
    mnr = is_minor(t0 + 0.01); ch = (minor if mnr else major)[b % 4]
    # pad
    for m in ch: add(music, tone(midi(m), bar * 1.05, 'tri', a=0.25, r=bar * 0.9) * (0.10 if mnr else 0.06), int(t0 * SR))
    # bass
    for k in range(4 if not mnr else 2):
        bt = t0 + k * (beat if not mnr else 2 * beat)
        add(music, tone(midi(ch[0] - 12), beat * 0.9, 'sine', a=0.01, r=0.25) * 0.32, int(bt * SR))
    if not mnr:
        # plucky marimba arpeggio, 8ths
        pat = [0, 1, 2, 1, 0, 2, 1, 2]
        for k in range(8):
            m = ch[pat[k]] + 12 + (12 if k in (3, 7) else 0)
            add(music, tone(midi(m), 0.35, 'pluck', a=0.003, r=0.12) * 0.12, int((t0 + k * beat / 2) * SR))
        for k in range(4):
            add(music, kick() * 0.55, int((t0 + k * beat) * SR)) if k in (0, 2) else add(music, snare() * 0.45, int((t0 + k * beat) * SR))
            add(music, hat(), int((t0 + k * beat + beat / 2) * SR))
    else:
        # slow heartbeat thump
        for k in (0, 2): add(music, kick() * 0.35, int((t0 + k * beat) * SR)); add(music, kick() * 0.22, int((t0 + k * beat + 0.22) * SR))
# fade around the rewind and the end
music[fs(ev['rew'][0]):fs(ev['rew'][1])] *= np.linspace(1, 0.15, fs(ev['rew'][1]) - fs(ev['rew'][0]))
cut = int(end_s * SR); music[cut:] = 0; music[cut - 2400:cut] *= np.linspace(1, 0, 2400)

# ---------- sfx ----------
sfx = np.zeros(N)
def whoosh(d=0.45, up=True):
    n = int(d * SR); x = rng.standard_normal(n); t = np.linspace(0, 1, n)
    from scipy.signal import lfilter
    out = np.zeros(n); seg = 480
    for i in range(0, n, seg):
        c = 300 + 5000 * (t[i] if up else 1 - t[i]); a = np.exp(-2 * np.pi * c / SR); out[i:i + seg] = lfilter([1 - a], [1, -a], x[i:i + seg])
    return out * np.sin(np.pi * t) ** 1.5 * 1.6
def pop(p=900): n = int(0.12 * SR); f = np.linspace(p, p * 0.5, n); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.04) * 0.8
def clink(p=2400): return sum(tone(p * k, 0.5, a=0.001, r=0.12 / k) / k for k in (1, 2.76, 5.4)) * 0.5
def thump(): return kick() * 1.2 + hp_fast(rng.standard_normal(int(0.25 * SR)), 300) * env(int(0.25 * SR), 0.001, 0.05) * 0.6
def rewind(d):
    n = int(d * SR); t = np.arange(n) / SR; f = 300 + 900 * (t / d) + 120 * np.sin(2 * np.pi * 7 * t)
    w = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25 + 0.2 * hp_fast(rng.standard_normal(n), 2000)
    return lp_fast(w, 3500) * np.minimum(1, np.minimum(t / 0.05, (d - t) / 0.1)) * 0.9
def sparkle(): return sum(tone(midi(m), 0.5, a=0.002, r=0.18) * 0.25 for m in (84, 88, 91, 96))
def ding(): return tone(midi(88), 0.7, 'pluck', a=0.002, r=0.25) * 0.5 + tone(midi(95), 0.7, a=0.002, r=0.2) * 0.25
def hit():
    n = int(1.6 * SR); b = np.sin(2 * np.pi * np.cumsum(np.linspace(90, 38, n)) / SR) * env(n, 0.003, 0.5)
    st = sum(tone(midi(m), 1.6, 'pluck', a=0.003, r=0.45) for m in (53, 60, 65, 69)) * 0.25
    return b * 0.9 + st
add(sfx, rewind((ev['rew'][1] - ev['rew'][0]) / 30 + 0.2), fs(ev['rew'][0]), 0.5)
for r, _ in ev['rips']: add(sfx, whoosh(0.5), fs(r - 10), 0.55); add(sfx, hp_fast(rng.standard_normal(int(0.18 * SR)), 2500) * env(int(0.18 * SR), 0.002, 0.06), fs(r + 2), 0.35)
for c in ev['cards']: add(sfx, pop(820), fs(c), 0.5)
for p in ev['pops']: add(sfx, pop(1100), fs(p), 0.45)
add(sfx, pop(700), fs(ev['question']), 0.45)
add(sfx, thump(), fs(ev['myth']), 0.8)
for i, s in enumerate(ev['stones']): add(sfx, clink(2000 + i * 300), fs(s), 0.45)
add(sfx, sparkle(), fs(ev['five']), 0.6)
for t in ev['ticks']: add(sfx, ding(), fs(t), 0.45)
for k in ev['kicks']: add(sfx, thump(), fs(k), 0.5)
add(sfx, hit(), fs(ev['peeing']), 0.9)

def save(p, x):
    x = np.clip(x, -1, 1); w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
os.makedirs('audio', exist_ok=True)
pk = max(np.abs(music).max(), 1e-6); save('audio/music.wav', music / pk * 0.8)
pk = max(np.abs(sfx).max(), 1e-6); save('audio/sfx.wav', sfx / pk * 0.8)
print('ok', N / SR)
