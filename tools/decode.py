import sys, json, wave
from pocketsphinx import Decoder
d = Decoder(samprate=16000)
for p in sys.argv[1:]:
    w = wave.open(p, 'rb'); data = w.readframes(w.getnframes())
    d.start_utt(); d.process_raw(data, full_utt=True); d.end_utt()
    print('==', p.split('/')[-1][:8], d.hyp().hypstr if d.hyp() else '')
