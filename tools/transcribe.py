import sys, json, os, wave, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
out = sys.argv[1]
for p in sys.argv[2:]:
    wv=wave.open(p,'rb'); a=np.frombuffer(wv.readframes(wv.getnframes()),np.int16).astype(np.float32)/32768
    segs, _ = m.transcribe(a, word_timestamps=True, beam_size=5)
    words = []
    text = []
    for s in segs:
        text.append(s.text.strip())
        for w in s.words:
            words.append({"w": w.word.strip(), "a": round(w.start, 3), "b": round(w.end, 3)})
    k = os.path.basename(p)[:8]
    json.dump(words, open(f"{out}/{k}.json", "w"), indent=0)
    print("==", k, " ".join(text))
