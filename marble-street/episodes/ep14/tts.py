import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A',"Marlo's cafe table wobbled. His pizza slid onto the floor.","Marlo's cafe table *wobbled. His *pizza slid onto the *floor."),
 ('A2','That wobble made him a millionaire.','That *wobble made him a *millionaire.'),
 ('B','He folded a napkin under the leg. Now it wobbled the other way.','He folded a *napkin under the leg. Now it wobbled the *other *way.'),
 ('C','He tried three more tables. All of them wobbled.','He tried *three more tables. *All of them *wobbled.'),
 ('D','And the cafe still charged him twelve dollars.','And the cafe still *charged him *$12|9.'),
 ('E','Next day, a lady at the bakery spilled her tea. Wobble.','Next day, a lady at the bakery spilled her *tea. *Wobble.'),
 ('E2','Then the whole street. Cafes. Desks. Chess tables.','Then the *whole *street. *Cafes. *Desks. *Chess tables.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Every floor is crooked. Nobody ever fixes the table.','Every *floor is *crooked. *Nobody ever *fixes the table.'),
 ('H','So he started No Wobble. Any table fixed in one minute. Two dollars a table.','So he started *No *Wobble. Any table fixed in *one *minute. *$2|8 a table.'),
 ('I','By spring, he had fixed three thousand tables.','By *spring, he had fixed *3,000|12 *tables.'),
 ('J','Then came the Marble Street chess championship.','Then came the Marble Street *chess *championship.'),
 ('J2','The night before, a storm washed every wedge away. Two hundred tables, wobbling.','The night before, a *storm washed every *wedge away. *200|11 tables, *wobbling.'),
 ('K','So Marlo knocked on every door. Neighbours brought corks, coasters, old books.','So Marlo knocked on *every *door. *Neighbours brought *corks, *coasters, old *books.'),
 ('K2','By morning, every table stood still.','By *morning, every table stood *still.'),
 ('L','Not one wobble. The marble dropped again.','*Not *one wobble. The *marble dropped *again.'),
 ('M','Then he made Marble Feet. Gold table feet that level themselves.','Then he made *Marble *Feet. *Gold table feet that *level *themselves.'),
 ('M2','Ten dollars a set. Sold out in a day.','*$10|8 a set. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot tables with motor legs.','Then *MegaSock launched *robot *tables with *motor *legs.'),
 ('N2','On day one, the motors shook so hard, the tables danced out the door.','On day one, the motors *shook so hard, the tables *danced *out the *door.'),
 ('O',"By night, MegaSock's own workers were lining up at Marlo's door.","By night, MegaSock's *own *workers were lining up at *Marlo's door."),
 ('Q','Today, No Wobble has a waiting list of ten thousand cafes.','Today, No Wobble has a *waiting *list of *10,000|12 *cafes.'),
 ('R','Last week, Marlo went back to that first cafe.','Last week, Marlo went *back to that *first *cafe.'),
 ('S','Same table. Same pizza.','*Same *table. *Same *pizza.'),
 ('S2',"It didn't move an inch.","It didn't *move an *inch."),
 ('Z', "One wobbly table. A million dollars. Because Marlo just wanted his pizza.", "One wobbly table. A *million *dollars. Because Marlo just wanted his *pizza."),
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
