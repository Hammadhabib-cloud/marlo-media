import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A',"Marlo's bike tire went flat. Two miles from home.","Marlo's *bike *tire went *flat. *Two *miles from *home."),
 ('A2','That flat tire made him a millionaire.','That *flat *tire made him a *millionaire.'),
 ('B','He pushed that bike all the way back. Forty minutes.','He *pushed that bike *all the way back. *Forty *minutes.'),
 ('C','Then his tiny pump snapped in half.','Then his *tiny *pump *snapped in *half.'),
 ('D','And the bike shop charged him twenty dollars.','And the bike shop *charged him *$20|9.'),
 ('E','Next day, his neighbour. Flat tire. Late for work.','Next day, his *neighbour. *Flat *tire. *Late for *work.'),
 ('E2','Then the whole street. Bikes. Scooters. Strollers.','Then the *whole *street. *Bikes. *Scooters. *Strollers.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Every street has flat tires, and nobody has a pump.','*Every *street has *flat *tires, and *nobody has a *pump.'),
 ('H','So he started Flat Fix. He comes to you and pumps it up. Two dollars.','So he started *Flat *Fix. He *comes to *you and *pumps it up. *$2|8.'),
 ('I','By spring, he had fixed ten thousand tires.','By *spring, he had fixed *10,000|12 *tires.'),
 ('J','Then came the Marble Street bike race.','Then came the Marble Street *bike *race.'),
 ('J2','That morning, a truck spilled a box of nails. Two hundred flat tires.','That *morning, a truck *spilled a box of *nails. *200|9 *flat *tires.'),
 ('K','So Marlo handed out patch kits. The whole street fixed tires together.','So Marlo handed out *patch *kits. The *whole *street fixed tires *together.'),
 ('K2','By noon, every bike was rolling.','By *noon, every bike was *rolling.'),
 ('L','Not one flat. The marble dropped again.','*Not *one flat. The *marble dropped *again.'),
 ('M','Then he made Marble Caps. Gold valve caps that glow when a tire gets low.','Then he made *Marble *Caps. *Gold valve caps that *glow when a tire gets *low.'),
 ('M2','Five dollars each. Sold out in a day.','*$5|8 each. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot pumps.','Then *MegaSock launched *robot *pumps.'),
 ('N2','On day one, the robots pumped every tire until it popped.','On day one, the robots *pumped every tire until it *popped.'),
 ('O',"By night, MegaSock's own workers were pushing flat bikes to Marlo's door.","By night, MegaSock's *own *workers were pushing *flat *bikes to *Marlo's door."),
 ('Q','Today, Flat Fix has a waiting list of ten thousand bikes.','Today, Flat Fix has a *waiting *list of *10,000|12 *bikes.'),
 ('R','Last week, Marlo took that same old bike out.','Last week, Marlo took that *same *old *bike out.'),
 ('S','Same road. Same flat.','*Same *road. *Same *flat.'),
 ('S2','Ten seconds. Fixed.','*Ten *seconds. *Fixed.'),
 ('Z', "One flat tire. A million dollars. Because Marlo just wanted to get home.", "One flat tire. A *million *dollars. Because Marlo just wanted to get *home."),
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
