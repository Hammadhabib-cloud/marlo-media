import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo bought a Christmas tree. Two days later, needles everywhere.','Marlo bought a *Christmas *tree. Two days later, *needles *everywhere.'),
 ('A2','That tree made him a millionaire.','That *tree made him a *millionaire.'),
 ('B','He vacuumed. The vacuum clogged.','He *vacuumed. The vacuum *clogged.'),
 ('C','Needles in his socks. His bed. His cereal.','*Needles in his *socks. His *bed. His *cereal.'),
 ('D','New tree, sixty dollars. Bald by Friday.','*New *tree, *$60|8. *Bald by *Friday.'),
 ('E','Then he looked around. Bald trees, on every porch.','Then he *looked *around. *Bald *trees, on *every *porch.'),
 ('E2','Every house on the street was sweeping needles.','*Every *house on the street was *sweeping *needles.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G',"Trees don't drop needles because they're old. They drop them because they're thirsty.","Trees don't drop needles because they're *old. They drop them because they're *thirsty."),
 ('H','So he opened Tree Drink. Fresh water for your tree, every morning. Two dollars.','So he opened *Tree *Drink. *Fresh *water for your tree, *every *morning. *$2|8.'),
 ('I','By Christmas week, he had watered fifty thousand trees.','By *Christmas *week, he had *watered *50,000|12 *trees.'),
 ('J','Then came the Marble Street tree lighting.','Then came the *Marble *Street *tree *lighting.'),
 ('J2','The night before, the water pipes froze. A hundred trees, drying out.','The *night *before, the *water *pipes *froze. A *hundred *trees, *drying *out.'),
 ('K','So Marlo melted snow in every kettle on the street.','So Marlo *melted *snow in *every *kettle on the *street.'),
 ('K2','Kettle by kettle, tree by tree. Green, just in time.','*Kettle by *kettle, *tree by *tree. *Green, *just in *time.'),
 ('L','The trees stayed green. The marble dropped again.','The *trees stayed *green. The *marble dropped *again.'),
 ('M','Then he made the Marble Stand. When the gold marble sinks, your tree is thirsty.','Then he made the *Marble *Stand. When the *gold *marble *sinks, your tree is *thirsty.'),
 ('M2','Ten dollars. Sold out in a day.','*$10|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot tree waterers.','Then *MegaSock launched *robot *tree *waterers.'),
 ('N2','Day one, they flooded every living room. Splash, splash, splash.','Day one, they *flooded *every *living *room. *Splash, *splash, *splash.'),
 ('O',"By night, MegaSock's own workers lined up for Marlo's stands.","By night, MegaSock's *own *workers *lined *up for *Marlo's stands."),
 ('Q','Today, Tree Drink has a waiting list of ten thousand homes.','Today, Tree Drink has a *waiting *list of *10,000|12 *homes.'),
 ('R','This morning, Marlo looked at his tree.','This *morning, Marlo *looked at his *tree.'),
 ('S','Not one needle on the floor.','*Not *one *needle on the *floor.'),
 ('S2','Still green.','*Still *green.'),
 ('Z', "One bald tree. A million dollars. Because Marlo just gave it a drink.", "One bald tree. A *million *dollars. Because Marlo just gave it a *drink."),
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
