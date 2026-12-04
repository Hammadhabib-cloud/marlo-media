import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A',"Marlo's grocery bag ripped. Twelve eggs smashed on the street.","Marlo's grocery bag *ripped. *Twelve *eggs smashed on the *street."),
 ('A2','That rip made him a millionaire.','That *rip made him a *millionaire.'),
 ('B','So he used two bags. Both of them ripped.','So he used *two *bags. *Both of them *ripped.'),
 ('C','His oranges rolled all the way down Marble Street.','His *oranges rolled *all the way down Marble *Street.'),
 ('D','And he still paid eleven dollars for new eggs.','And he still *paid *$11|9 for new *eggs.'),
 ('E','Next day, a man outside the shop. Rip. Milk everywhere.','Next day, a man outside the *shop. *Rip. *Milk *everywhere.'),
 ('E2','Then the whole street. Apples. Cans. Birthday cakes.','Then the *whole *street. *Apples. *Cans. *Birthday cakes.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Shop bags are paper thin. Nobody makes them stronger.','Shop bags are *paper *thin. *Nobody makes them *stronger.'),
 ('H','So he started Hold Up. Bags sewn from old jeans. Three dollars a bag.','So he started *Hold *Up. Bags sewn from *old *jeans. *$3|8 a bag.'),
 ('I','By spring, he had sold five thousand bags.','By *spring, he had sold *5,000|12 *bags.'),
 ('J','Then came the Marble Street winter market.','Then came the Marble Street *winter *market.'),
 ('J2','The night before, his sewing machine broke. Five hundred bags, not finished.','The night before, his sewing machine *broke. *500|11 bags, *not *finished.'),
 ('K','So Marlo knocked on every door. Neighbours sewed by hand all night.','So Marlo knocked on *every *door. *Neighbours sewed by *hand all *night.'),
 ('K2','By morning, every bag was ready.','By *morning, every bag was *ready.'),
 ('L','Not one rip. The marble dropped again.','*Not *one rip. The *marble dropped *again.'),
 ('M','Then he made Marble Bags. Gold handles that hold a hundred pounds.','Then he made *Marble *Bags. *Gold handles that hold *100|9 *pounds.'),
 ('M2','Ten dollars a bag. Sold out in a day.','*$10|8 a bag. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot drones to carry your shopping.','Then *MegaSock launched *robot *drones to carry your *shopping.'),
 ('N2','On day one, the drones dropped eggs on the whole street.','On day one, the drones *dropped *eggs on the *whole *street.'),
 ('O',"By night, MegaSock's own workers were lining up at Marlo's door.","By night, MegaSock's *own *workers were lining up at *Marlo's door."),
 ('Q','Today, Hold Up has a waiting list of ten thousand shops.','Today, Hold Up has a *waiting *list of *10,000|12 *shops.'),
 ('R','Last week, Marlo went back to that same shop.','Last week, Marlo went *back to that *same *shop.'),
 ('S','Same street. Same eggs.','*Same *street. *Same *eggs.'),
 ('S2','Not one cracked.','*Not *one *cracked.'),
 ('Z', "One ripped bag. A million dollars. Because Marlo just wanted his eggs.", "One ripped bag. A *million *dollars. Because Marlo just wanted his *eggs."),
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
