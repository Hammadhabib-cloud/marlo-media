import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo poured his cereal. Then his phone rang. One call later, mush.','Marlo *poured his *cereal. Then his *phone *rang. *One *call later, *mush.'),
 ('A2','That soggy bowl made him a millionaire.','That *soggy *bowl made him a *millionaire.'),
 ('B','Two minutes. From crunchy to swamp.','*Two *minutes. From *crunchy to *swamp.'),
 ('C','He tried less milk. Dry as sand.','He tried *less *milk. *Dry as *sand.'),
 ('D','New extra crunchy cereal, six dollars. Same mush.','*New *extra *crunchy cereal, *$6|8. *Same *mush.'),
 ('E','Then he looked around. Soggy bowls, everywhere.','Then he *looked *around. *Soggy *bowls, *everywhere.'),
 ('E2','Half of every bowl went in the bin.','*Half of *every *bowl went in the *bin.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G',"Cereal doesn't go soggy because it's bad. It sits in milk the whole time.","Cereal doesn't go soggy because it's *bad. It *sits in *milk the *whole *time."),
 ('H','So he made the Crunch Cup. A bowl with a wall in the middle. Three dollars.','So he made the *Crunch *Cup. A *bowl with a *wall in the *middle. *$3|8.'),
 ('I','In one month, he sold sixty thousand cups.','In *one *month, he sold *60,000|12 *cups.'),
 ('J','Then came the Marble Street school breakfast.','Then came the *Marble *Street *school *breakfast.'),
 ('J2','Ten minutes before the bell, the cups smashed. Three hundred kids, no cups.','*10|6 *minutes before the *bell, the *cups *smashed. *300|8 *kids, *no *cups.'),
 ('K','So Marlo grabbed paper cups. Cereal in one, milk in the other.','So Marlo grabbed *paper *cups. *Cereal in *one, *milk in the *other.'),
 ('K2','Dip, crunch. Dip, crunch. Not one soggy bite.','*Dip, *crunch. *Dip, *crunch. *Not *one *soggy *bite.'),
 ('L','Every bowl came back empty. The marble dropped again.','Every bowl came back *empty. The *marble dropped *again.'),
 ('M','Then he made the Marble Bowl. Press the gold marble, milk for one spoon only.','Then he made the *Marble *Bowl. *Press the *gold *marble, *milk for *one *spoon only.'),
 ('M2','Twelve dollars. Sold out in a day.','*$12|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot milk pourers.','Then *MegaSock launched *robot *milk *pourers.'),
 ('N2','Day one, they poured a gallon into every bowl. Splash, splash, splash.','Day one, they poured a *gallon into *every *bowl. *Splash, *splash, *splash.'),
 ('O',"By night, MegaSock's own workers lined up for Marlo's bowls.","By night, MegaSock's *own *workers *lined *up for *Marlo's bowls."),
 ('Q','Today, Crunch Cup has a waiting list of thirty thousand bowls.','Today, Crunch Cup has a *waiting *list of *30,000|12 *bowls.'),
 ('R','This morning, Marlo poured his cereal. His phone rang again.','This *morning, Marlo *poured his *cereal. His *phone rang *again.'),
 ('S','One call later.','*One *call *later.'),
 ('S2','Still crunchy.','*Still *crunchy.'),
 ('Z', "One soggy bowl. A million dollars. Because Marlo just kept the milk waiting.", "One soggy bowl. A *million *dollars. Because Marlo just kept the *milk *waiting."),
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
