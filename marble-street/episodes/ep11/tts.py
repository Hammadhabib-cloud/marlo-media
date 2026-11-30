import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo spent six hours building one bookshelf.','Marlo spent *6|6 *hours building *one *bookshelf.'),
 ('A2','That shelf made him a millionaire.','That *shelf made him a *millionaire.'),
 ('B','Forty screws. Twelve boards. And instructions with no words.','*40|7 *screws. *12|7 *boards. And instructions with *no *words.'),
 ('C','When he finished, one screw was left over.','When he finished, *one *screw was *left *over.'),
 ('D','He put one book on it. Crash. Eighty dollars, gone.','He put *one *book on it. *Crash. *$80|9 gone.'),
 ('E','Next door, his neighbour was stuck on a wardrobe.','Next door, his *neighbour was *stuck on a *wardrobe.'),
 ('E2','Then the whole street. Boxes on every porch.','Then the *whole *street. *Boxes on every *porch.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Everyone loves new furniture. Nobody wants to build it.','*Everyone loves *new furniture. *Nobody wants to *build it.'),
 ('H','So he opened Built Right. Marlo builds your furniture in one hour. Twenty dollars a piece.','So he opened *Built *Right. Marlo *builds your furniture in *one *hour. *$20|9 a piece.'),
 ('I','By spring, he had built three hundred pieces.','By *spring, he had built *300|11 *pieces.'),
 ('J','Then the furniture store had its biggest sale of the year.','Then the furniture store had its *biggest *sale of the year.'),
 ('J2','Two hundred boxes. All on one Saturday.','*200|11 *boxes. All on *one *Saturday.'),
 ('K','So Marlo drew picture guides, and turned ten neighbours into builders.','So Marlo drew *picture *guides, and turned *ten *neighbours into *builders.'),
 ('K2','By Sunday night, every box was built.','By *Sunday night, *every box was *built.'),
 ('L','Not one screw left over. The marble dropped again.','*Not *one screw left over. The *marble dropped *again.'),
 ('M','Then he added Wobble Patrol. If anything wobbles, he comes back and fixes it.','Then he added *Wobble *Patrol. If anything *wobbles, he *comes *back and fixes it.'),
 ('M2','Five dollars a month. Sold out in a day.','*$5|8 a month. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot builders. Any furniture in ten minutes.','Then *MegaSock launched *robot *builders. Any furniture in *ten minutes.'),
 ('N2','On day one, the robots built tables upside down, and shelves with no backs.','On day one, the robots built tables *upside *down, and shelves with *no *backs.'),
 ('O',"By night, MegaSock's own workers were lining up at Marlo's door.","By night, MegaSock's *own *workers were lining up at *Marlo's door."),
 ('Q','Today, Built Right has a waiting list around the block.','Today, Built Right has a *waiting *list around the *block.'),
 ('R','Last week, Marlo bought a new bookshelf.','Last week, Marlo bought a *new *bookshelf.'),
 ('S','His team built it in ten minutes.','His team built it in *ten *minutes.'),
 ('S2','Not one screw left over.','*Not *one screw *left *over.'),
 ('Z', 'One screw. A million dollars. Because Marlo hated leftovers.', 'One screw. A *million *dollars. Because Marlo *hated *leftovers.'),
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
