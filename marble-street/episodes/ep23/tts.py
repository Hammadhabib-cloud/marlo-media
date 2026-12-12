import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo made toast. Two minutes later, smoke.','Marlo made *toast. *Two *minutes later, *smoke.'),
 ('A2','That toast made him a millionaire.','That *toast made him a *millionaire.'),
 ('B','The smoke alarm screamed. The whole street woke up.','The *smoke *alarm *screamed. The *whole *street woke *up.'),
 ('C','He scraped off the black. Crumbs everywhere. Still bitter.','He *scraped off the *black. *Crumbs *everywhere. Still *bitter.'),
 ('D','A new toaster, forty dollars. Burnt again.','A *new *toaster, *$40|8. *Burnt *again.'),
 ('E','Then he noticed. Smoke from the house next door.','Then he *noticed. *Smoke from the *house next *door.'),
 ('E2','Moms. Grandpas. The mail lady. Burnt toast everywhere.','*Moms. *Grandpas. The *mail *lady. *Burnt *toast *everywhere.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Nobody needs a new toaster. They need someone watching the toast.','*Nobody needs a *new *toaster. They need someone *watching the *toast.'),
 ('H','So he opened Golden Toast. Perfect toast at his window. One dollar.','So he opened *Golden *Toast. *Perfect toast at his *window. *$1|8.'),
 ('I','By spring, he had toasted fifty thousand slices.','By *spring, he had *toasted *50,000|12 *slices.'),
 ('J','Then came the Marble Street breakfast festival.','Then came the *Marble *Street *breakfast *festival.'),
 ('J2','An hour before the start, the power went out. Five hundred slices, cold.','An *hour before the start, the *power went *out. *500|9 *slices, *cold.'),
 ('K','So Marlo rolled out every barbecue on the street.','So Marlo *rolled out *every *barbecue on the *street.'),
 ('K2','Bread on the grill. Golden and crispy, just in time.','*Bread on the *grill. *Golden and *crispy, *just in *time.'),
 ('L','The crowd cheered. The marble dropped again.','The *crowd *cheered. The *marble dropped *again.'),
 ('M','Then he made the Marble Toaster. When the toast is golden, a marble drops. Pop.','Then he made the *Marble *Toaster. When the toast is *golden, a *marble *drops. *Pop.'),
 ('M2','Twenty dollars. Sold out in a day.','*$20|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot toasters with lasers.','Then *MegaSock launched *robot *toasters with *lasers.'),
 ('N2','Day one, they burnt every slice to charcoal. Beep, beep, beep.','Day one, they *burnt *every *slice to *charcoal. *Beep, *beep, *beep.'),
 ('O',"By night, MegaSock's own workers lined up at Marlo's window.","By night, MegaSock's *own *workers *lined *up at *Marlo's window."),
 ('Q','Today, Golden Toast has a waiting list of ten thousand toasters.','Today, Golden Toast has a *waiting *list of *10,000|12 *toasters.'),
 ('R','This morning, Marlo made toast.','This *morning, Marlo made *toast.'),
 ('S',"He didn't even watch it.","He *didn't *even *watch it."),
 ('S2','Golden.','*Golden.'),
 ('Z', "One burnt toast. A million dollars. Because Marlo just wanted breakfast.", "One burnt toast. A *million *dollars. Because Marlo just wanted *breakfast."),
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
