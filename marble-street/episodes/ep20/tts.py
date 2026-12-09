import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A',"Marlo's backpack zipper got stuck. Every single morning.","Marlo's *backpack *zipper got *stuck. *Every *single *morning."),
 ('A2','That stuck zipper made him a millionaire.','That *stuck *zipper made him a *millionaire.'),
 ('B','He pulled. He yanked. He even used his teeth.','He *pulled. He *yanked. He even used his *teeth.'),
 ('C','Rip. The bag tore open. Lunch everywhere.','*Rip. The bag *tore *open. *Lunch *everywhere.'),
 ('D','A new backpack cost him forty dollars. Stuck by Friday.','A new backpack *cost him *$40|9. *Stuck by *Friday.'),
 ('E',"Then he noticed. His neighbour was stuck in her coat.","Then he *noticed. His *neighbour was *stuck in her *coat."),
 ('E2','Coats. Boots. Suitcases. The whole street was stuck.','*Coats. *Boots. *Suitcases. The *whole *street was *stuck.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G',"Nobody needs a new bag. They need a smooth zipper.","*Nobody needs a *new *bag. They need a *smooth *zipper."),
 ('H','So he opened Zip Fix. One rub of pencil, and it glides. Three dollars.','So he opened *Zip *Fix. One *rub of *pencil, and it *glides. *$3|8.'),
 ('I','By winter, he had fixed ten thousand zippers.','By *winter, he had *fixed *10,000|12 *zippers.'),
 ('J','Then came the Marble Street snow parade.','Then came the *Marble *Street *snow *parade.'),
 ('J2','Five minutes to go, the frost froze three hundred coats shut.','*Five *minutes to go, the *frost *froze *300|9 *coats *shut.'),
 ('K','So Marlo handed out pencils. Three hundred people rubbing at once.','So Marlo *handed out *pencils. *300|9 people *rubbing at *once.'),
 ('K2','Zip. Zip. Zip. Every coat closed, just in time.','*Zip. *Zip. *Zip. *Every *coat *closed, *just in *time.'),
 ('L','The parade began. The marble dropped again.','The *parade *began. The *marble dropped *again.'),
 ('M','Then he made the Marble Pull. A gold pull with pencil lead inside. Never sticks.','Then he made the *Marble *Pull. A *gold *pull with *pencil *lead inside. *Never *sticks.'),
 ('M2','Five dollars each. Sold out in a day.','*$5|8 each. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot arms that zip you up.','Then *MegaSock launched *robot *arms that *zip you *up.'),
 ('N2','On day one, the robots ripped every zipper right off.','On day one, the robots *ripped *every *zipper *right *off.'),
 ('O',"By night, MegaSock's own workers lined up at Marlo's door.","By night, MegaSock's *own *workers *lined *up at *Marlo's door."),
 ('Q','Today, Zip Fix has a waiting list of ten thousand coats.','Today, Zip Fix has a *waiting *list of *10,000|12 *coats.'),
 ('R','This morning, Marlo grabbed his backpack.','This *morning, Marlo *grabbed his *backpack.'),
 ('S','One pull. Zip. Smooth as butter.','*One *pull. *Zip. *Smooth as *butter.'),
 ('S2',"He hasn't been stuck since.","He *hasn't been *stuck *since."),
 ('Z', "One stuck zipper. A million dollars. Because Marlo just wanted to close his bag.", "One stuck zipper. A *million *dollars. Because Marlo just wanted to *close his *bag."),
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
