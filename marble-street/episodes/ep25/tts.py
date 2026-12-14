import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo bought one balloon for his niece. One gust of wind.','Marlo *bought *one *balloon for his *niece. One *gust of *wind.'),
 ('A2','That balloon made him a millionaire.','That *balloon made him a *millionaire.'),
 ('B','It slipped right out of his hand. Up, up, gone.','It *slipped right out of his *hand. *Up, *up, *gone.'),
 ('C','He bought another. Pop. A tree branch.','He bought *another. *Pop. A *tree *branch.'),
 ('D','Third balloon, five dollars. Gone in the wind.','*Third *balloon, *$5|8. *Gone in the *wind.'),
 ('E','Then he looked up. The sky was full of balloons.','Then he *looked *up. The *sky was *full of *balloons.'),
 ('E2','Kids crying. Parents chasing. Every party lost a few.','*Kids *crying. *Parents *chasing. *Every *party lost a *few.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Nobody needs more balloons. They need balloons that stay.','*Nobody needs *more *balloons. They need balloons that *stay.'),
 ('H','So he opened Balloon Leash. A gold clip for your wrist. One dollar.','So he opened *Balloon *Leash. A *gold *clip for your *wrist. *$1|8.'),
 ('I','By summer, he had clipped fifty thousand balloons.','By *summer, he had *clipped *50,000|12 *balloons.'),
 ('J','Then came the Marble Street balloon festival.','Then came the *Marble *Street *balloon *festival.'),
 ('J2','An hour before the start, a storm hit. Five hundred balloons, pulling loose.','An *hour before the start, a *storm *hit. *500|9 *balloons, *pulling *loose.'),
 ('K','So Marlo knocked on every door on the street for old socks.','So Marlo *knocked on *every *door on the *street for *old *socks.'),
 ('K2','Filled them with sand. One on every string. Just in time.','*Filled them with *sand. *One on *every *string. *Just in *time.'),
 ('L','The festival flew. The marble dropped again.','The *festival *flew. The *marble dropped *again.'),
 ('M','Then he made Marble Weights. A gold marble that holds any balloon. Click.','Then he made *Marble *Weights. A *gold *marble that *holds *any *balloon. *Click.'),
 ('M2','Ten dollars. Sold out in a day.','*$10|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot balloon drones.','Then *MegaSock launched *robot *balloon *drones.'),
 ('N2','Day one, they flew into their own balloons. Pop, pop, pop.','Day one, they *flew into their *own *balloons. *Pop, *pop, *pop.'),
 ('O',"By night, MegaSock's own workers lined up for Marlo's weights.","By night, MegaSock's *own *workers *lined *up for *Marlo's weights."),
 ('Q','Today, Balloon Leash has a waiting list of ten thousand parties.','Today, Balloon Leash has a *waiting *list of *10,000|12 *parties.'),
 ('R','This morning, Marlo bought one balloon.','This *morning, Marlo *bought *one *balloon.'),
 ('S',"One gust of wind.","One *gust of *wind."),
 ('S2','It stayed.','It *stayed.'),
 ('Z', "One lost balloon. A million dollars. Because Marlo just wanted it to stay.", "One lost balloon. A *million *dollars. Because Marlo just wanted it to *stay."),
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
