"""Per-frame mouth openness 0-3 for each speaker from the dialogue loudness."""
import json, wave, numpy as np
tl = json.load(open('voice/timeline.json'))
w = wave.open('voice/dialogue.wav'); sr = w.getframerate()
au = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
N = tl['frames']; hop = sr//30
rms = np.array([np.sqrt(np.mean(au[i*hop:(i+1)*hop]**2)+1e-12) for i in range(N)])
db = 20*np.log10(rms+1e-9)
mouth = {}
for l in tl['lines']:
    m = mouth.setdefault(l['who'], ['0']*N)
    fr = range(int(l['a']*30), min(N, int(l['b']*30)+1))
    on = [db[f] for f in fr if db[f] > -40]
    q1, q2 = (np.percentile(on, 35), np.percentile(on, 70)) if on else (0, 0)
    for f in fr:
        v = db[f]; m[f] = '0' if v < -40 else '1' if v < q1 else '2' if v < q2 else '3'
tl['mouth'] = {k: ''.join(v) for k, v in mouth.items()}
json.dump(tl, open('voice/timeline.json','w'))
print({k: v.count('3') for k, v in tl['mouth'].items()})
