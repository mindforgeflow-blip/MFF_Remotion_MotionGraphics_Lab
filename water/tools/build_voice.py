"""Cut the voice takes into lines, lay them on one timeline, write
voice/dialogue.wav (48 kHz mono), voice/timeline.json (lines + words, seconds)."""
import json, wave, numpy as np, os
R = 'voice/raw/'; W = 'voice/words/'
TAKE = {  # take id -> speaker
 '3ba0f077': 'mc', 'af24380c': 'mc', 'e6967954': 'mc', 'bbaa5fb0': 'mc', '8273d8c2': 'mc',
 'f6e1b7be': 'brain', '22b7d433': 'pancreas', 'b86d47db': 'tooth', '07f8ef62': 'stomach',
 '96148d88': 'kidneys', 'b2bd1b62': 'bladder', 'eb44089d': 'friend'}
# (line id, take, first word, last word, gap before in s, on camera?)
LINES = [
 ('cold',     '3ba0f077', 0, 18, 0.35, 1),
 ('rewind',   '3ba0f077', 19, 21, 0.35, 1),
 ('d1deal',   '3ba0f077', 22, 42, 1.25, 0),
 ('d1eat',    '3ba0f077', 43, 48, 0.25, 1),
 ('d1cola',   '3ba0f077', 49, 68, 0.3, 1),
 ('brain1',   'f6e1b7be', 0, 2, 0.45, 1),
 ('d3rough',  'af24380c', 0, 23, 1.2, 1),
 ('d3head',   'af24380c', 24, 45, 0.3, 0),
 ('brain2',   'f6e1b7be', 3, 9, 0.4, 1),
 ('d3bottle', 'af24380c', 46, 66, 0.45, 1),
 ('d3study',  'af24380c', 67, 95, 0.3, 0),
 ('d7skip',   'e6967954', 0, 9, 1.25, 1),
 ('d7blood',  'e6967954', 10, 46, 0.3, 0),
 ('panc',     '22b7d433', 0, 18, 0.4, 1),
 ('d7teeth',  'e6967954', 47, 88, 0.4, 0),
 ('tooth',    'b86d47db', 0, 6, 0.4, 1),
 ('friend',   'eb44089d', 0, 8, 1.25, 1),
 ('myth',     'bbaa5fb0', 0, 40, 0.4, 1),
 ('d14liq',   'bbaa5fb0', 41, 85, 1.25, 0),
 ('stomach',  '07f8ef62', 0, 5, 0.4, 1),
 ('d14swap',  'bbaa5fb0', 86, 128, 0.4, 1),
 ('blad1',    'b2bd1b62', 0, 5, 1.25, 1),
 ('d21pee',   '8273d8c2', 0, 10, 0.3, 1),
 ('d21stone', '8273d8c2', 11, 47, 0.3, 0),
 ('kidneys',  '96148d88', 0, 6, 0.35, 1),
 ('d21sips',  '8273d8c2', 48, 71, 0.5, 1),
 ('d30',      '8273d8c2', 72, 126, 1.25, 1),
 ('blad2',    'b2bd1b62', 6, 13, 0.4, 1),
]
FIX = {('bbaa5fb0', 91): 'cola for water'}  # recogniser dropped words
SR = 48000
def load(t):
    import subprocess
    raw = subprocess.run(['ffmpeg','-v','error','-i',[f for f in os.listdir(R) if f.startswith(t)][0] and R+[f for f in os.listdir(R) if f.startswith(t)][0],
        '-ac','1','-ar',str(SR),'-f','s16le','-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32)/32768
cache = {}; out = []; t = 0.0; lines = []; words = []
for lid, tk, a, b, gap, cam in LINES:
    if tk not in cache: cache[tk] = (load(tk), json.load(open(W+tk+'.json')))
    au, ws = cache[tk]
    s0 = ws[a]['a'] - 0.12; s1 = ws[b]['b'] + 0.18
    if a > 0: s0 = max(s0, (ws[a-1]['b'] + ws[a]['a'])/2)
    if b+1 < len(ws): s1 = min(s1, (ws[b]['b'] + ws[b+1]['a'])/2)
    s0 = max(0, s0); s1 = min(len(au)/SR, s1)
    t += gap
    seg = au[int(s0*SR):int(s1*SR)].copy()
    f = min(len(seg)//4, int(0.01*SR)); seg[:f] *= np.linspace(0,1,f); seg[-f:] *= np.linspace(1,0,f)
    start = t
    pad = int(round(t*SR)) - sum(len(x) for x in out)
    out.append(np.zeros(max(0,pad), np.float32)); out.append(seg)
    lw = []
    for i in range(a, b+1):
        w = dict(ws[i]); w['w'] = FIX.get((tk, i), w['w'])
        lw.append({'w': w['w'], 'a': round(start + w['a'] - s0, 3), 'b': round(start + w['b'] - s0, 3), 'who': TAKE[tk], 'line': lid})
    words += lw
    t = start + (s1 - s0)
    lines.append({'id': lid, 'who': TAKE[tk], 'cam': cam, 'a': round(start,3), 'b': round(t,3),
                  'text': ' '.join(x['w'] for x in lw).replace(' ,000', ',000').replace(' %', '%')})
t += 1.6
au = np.concatenate(out); au = np.concatenate([au, np.zeros(int(t*SR)-len(au), np.float32)])
pk = np.abs(au).max(); au = au / pk * 0.89
wv = wave.open('voice/dialogue.wav','wb'); wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR)
wv.writeframes((au*32767).astype(np.int16).tobytes()); wv.close()
json.dump({'dur': round(t,3), 'frames': int(round(t*30)), 'lines': lines, 'words': words}, open('voice/timeline.json','w'), indent=0)
print('total', round(t,2), 's', int(round(t*30)), 'frames')
for l in lines: print(f"{l['a']:7.2f} {l['b']:7.2f} {l['who']:9s} {l['text'][:70]}")
