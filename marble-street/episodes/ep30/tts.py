import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo reached for his front door. Zap! Right on the finger.','Marlo *reached for his *front *door. *Zap! Right on the *finger.'),
 ('A2','That tiny zap made him a millionaire.','That *tiny *zap made him a *millionaire.'),
 ('B','Every winter, everything zapped him. Zap, zap, zap.','Every *winter, *everything *zapped him. *Zap, *zap, *zap.'),
 ('C',"He tried rubber gloves. Couldn't open a thing.","He tried *rubber *gloves. *Couldn't *open a *thing."),
 ('D','Anti static spray, eight dollars. Zap anyway.','*Anti *static *spray, *$8|8. *Zap *anyway.'),
 ('E','Then he looked around. The whole street was getting zapped.','Then he *looked *around. The *whole *street was getting *zapped.'),
 ('E2','People opened doors with their elbows.','People opened *doors with their *elbows.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G',"The zap isn't in the door. It builds up in you, then jumps out your finger.","The zap *isn't in the *door. It *builds *up in *you, then *jumps out your *finger."),
 ('H','So he made the Zap Tap. Touch the metal with it first. Three dollars.','So he made the *Zap *Tap. *Touch the *metal with it *first. *$3|8.'),
 ('I','In one month, he sold eighty thousand taps.','In *one *month, he sold *80,000|12 *taps.'),
 ('J','Then came the Marble Street winter dance.','Then came the *Marble *Street *winter *dance.'),
 ('J2','Ten minutes before the doors opened, the taps slid down the drain. Four hundred guests, no taps.','*10|6 *minutes before the *doors opened, the *taps slid down the *drain. *400|8 *guests, *no *taps.'),
 ('K','So Marlo grabbed his coin jar. One coin for every guest.','So Marlo grabbed his *coin *jar. *One *coin for *every *guest.'),
 ('K2','Tap the coin on the handle. Click, not zap. Not one ouch.','*Tap the *coin on the *handle. *Click, not *zap. *Not *one *ouch.'),
 ('L','Everyone danced all night. The marble dropped again.','Everyone *danced all *night. The *marble dropped *again.'),
 ('M','Then he made the Marble Tap. Touch anything, and the gold marble eats the zap.','Then he made the *Marble *Tap. *Touch *anything, and the *gold *marble *eats the *zap.'),
 ('M2','Twelve dollars. Sold out in a day.','*$12|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot door openers.','Then *MegaSock launched *robot *door *openers.'),
 ('N2','Day one, the robots filled up with zap and zapped everyone. Zap, zap, zap.','Day one, the *robots *filled *up with zap and *zapped *everyone. *Zap, *zap, *zap.'),
 ('O',"By night, MegaSock's own workers lined up for Marlo's taps.","By night, MegaSock's *own *workers *lined *up for *Marlo's taps."),
 ('Q','Today, Zap Tap has a waiting list of forty thousand taps.','Today, Zap Tap has a *waiting *list of *40,000|12 *taps.'),
 ('R','This morning, Marlo reached for his front door again.','This *morning, Marlo *reached for his *front *door *again.'),
 ('S','Tap.','*Tap.'),
 ('S2','No zap.','*No *zap.'),
 ('Z', "One tiny zap. A million dollars. Because Marlo gave the zap somewhere else to go.", "One tiny zap. A *million *dollars. Because Marlo gave the *zap *somewhere *else to *go."),
]
SID = int(sys.argv[1]) if len(sys.argv) > 1 else 9
SPEED = float(sys.argv[2]) if len(sys.argv) > 2 else 1.08
cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
    kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=f'{M}/model.onnx', voices=f'{M}/voices.bin',
        tokens=f'{M}/tokens.txt', data_dir=f'{M}/espeak-ng-data'), num_threads=2))
tts = sherpa_onnx.OfflineTts(cfg)
SR = 24000
out, t, tl = [], 0.06, []
out.append(np.zeros(int(.06*SR)))
def squeeze(x, keep=.06, mx=.1):
    # shorten any silence inside a line to keep the delivery tight
    q = np.abs(x) > .008; w = int(.012*SR); q = np.convolve(q, np.ones(w), 'same') > 0
    o, i, n = [], 0, len(x)
    while i < n:
        j = i
        while j < n and q[j] == q[i]: j += 1
        seg = x[i:j]
        if not q[i] and (j - i) > mx*SR: seg = np.concatenate([seg[:int(keep/2*SR)], seg[-int(keep/2*SR):]])
        o.append(seg); i = j
    return np.concatenate(o)
for i,(sc,sp,cap) in enumerate(P):
    a = tts.generate(sp, sid=SID, speed=SPEED)
    x = np.array(a.samples, dtype=np.float32)
    e = np.abs(x) > .01
    idx = np.where(e)[0]
    x = squeeze(x[max(idx[0]-120,0):min(idx[-1]+480,len(x))])
    dur = len(x)/SR
    toks = []
    for raw in cap.split():
        hl = raw.startswith('*'); raw = raw.lstrip('*')
        w = None
        if '|' in raw: raw, w = raw.split('|'); w = float(w)
        if w is None: w = len(re.sub(r'\W','',raw)) + 2
        toks.append((raw, hl, w))
    tot = sum(w for *_,w in toks); c = t; words = []
    for tx, hl, w in toks:
        d = dur*w/tot; words.append({'t':round(c,3),'d':round(d,3),'w':tx,'hl':hl}); c += d
    tl.append({'scene':sc,'start':round(t,3),'end':round(t+dur,3),'words':words,'text':sp})
    out.append(x); t += dur
    p = {'Z':.0}.get(sc,.03)
    out.append(np.zeros(int(p*SR))); t += p
v = np.concatenate(out)
sf.write(os.path.join(ROOT,'vo.wav'), v, SR)
scs = {}
for r in tl:
    s = scs.setdefault(r['scene'],{'id':r['scene'],'start':r['start'],'end':r['end']}); s['end'] = r['end']
order = list(scs.values())
for a,b in zip(order, order[1:]): a['end'] = b['start']
order[-1]['end'] = round(t+.55,3)
order[0]['start'] = 0
json.dump({'phrases':tl,'scenes':order,'dur':order[-1]['end']}, open(os.path.join(ROOT,'timeline.json'),'w'), indent=0)
print('total', order[-1]['end'], 'words', sum(len(r['text'].split()) for r in tl))
for s in order: print(s['id'], round(s['end']-s['start'],2))
