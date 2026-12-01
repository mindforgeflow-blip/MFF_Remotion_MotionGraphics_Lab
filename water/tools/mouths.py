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
    for f in range(int(l['a']*30), min(N, int(l['b']*30)+1)):
        v = db[f]; lv = 0 if v < -38 else 1 if v < -28 else 2 if v < -21 else 3
        m[f] = str(lv)
tl['mouth'] = {k: ''.join(v) for k, v in mouth.items()}
json.dump(tl, open('voice/timeline.json','w'))
print({k: v.count('3') for k, v in tl['mouth'].items()})
