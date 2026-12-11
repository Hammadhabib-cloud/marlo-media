import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo bought an ice cream. Two licks in, it started dripping.','Marlo bought an *ice *cream. *Two *licks in, it started *dripping.'),
 ('A2','That drip made him a millionaire.','That *drip made him a *millionaire.'),
 ('B','Down his hand. Down his sleeve. All over his sneakers.','Down his *hand. Down his *sleeve. All over his *sneakers.'),
 ('C','He licked faster. The scoop fell off. Splat.','He licked *faster. The *scoop fell *off. *Splat.'),
 ('D','A new cone, four dollars. Same thing.','A *new *cone, *$4|8. *Same *thing.'),
 ('E','Then he noticed. The kid next door was dripping too.','Then he *noticed. The *kid next door was *dripping *too.'),
 ('E2','Moms. Grandpas. The mail lady. Sticky hands everywhere.','*Moms. *Grandpas. The *mail *lady. *Sticky *hands *everywhere.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Nobody needs less ice cream. They need a drip catcher.','*Nobody needs *less ice cream. They need a *drip *catcher.'),
 ('H','So he opened Drip Stop. A cup under every cone. One dollar.','So he opened *Drip *Stop. A *cup under *every *cone. *$1|8.'),
 ('I','By summer, he had saved fifty thousand cones.','By *summer, he had *saved *50,000|12 *cones.'),
 ('J','Then came the Marble Street ice cream parade.','Then came the *Marble *Street *ice *cream *parade.'),
 ('J2','An hour before the start, the freezer broke. Five hundred cones, melting.','An *hour before the start, the *freezer *broke. *500|9 *cones, *melting.'),
 ('K','So Marlo ran to the fish shop for every bucket of ice.','So Marlo *ran to the *fish *shop for *every *bucket of *ice.'),
 ('K2','Cones on ice. Cold and perfect, just in time.','*Cones on *ice. *Cold and *perfect, *just in *time.'),
 ('L','The crowd cheered. The marble dropped again.','The *crowd *cheered. The *marble dropped *again.'),
 ('M','Then he made Marble Cones. Gold, cup built in. Zero drips.','Then he made *Marble *Cones. *Gold, *cup *built *in. *Zero *drips.'),
 ('M2','Three dollars each. Sold out in a day.','*$3|8 *each. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robots that freeze ice cream solid.','Then *MegaSock launched *robots that *freeze ice cream *solid.'),
 ('N2','Day one, the cones froze so hard, nobody could bite them. Crack.','Day one, the cones *froze so *hard, *nobody could *bite them. *Crack.'),
 ('O',"By night, MegaSock's own workers lined up at Marlo's door.","By night, MegaSock's *own *workers *lined *up at *Marlo's door."),
 ('Q','Today, Drip Stop has a waiting list of ten thousand cones.','Today, Drip Stop has a *waiting *list of *10,000|12 *cones.'),
 ('R','This morning, the hottest day of the year, Marlo got a cone.','This *morning, the *hottest *day of the *year, Marlo got a *cone.'),
 ('S','He ate it slowly. Very slowly.','He ate it *slowly. *Very *slowly.'),
 ('S2','Not one drop.','*Not *one *drop.'),
 ('Z', "One drip. A million dollars. Because Marlo just wanted to finish his ice cream.", "One drip. A *million *dollars. Because Marlo just wanted to *finish his *ice *cream."),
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
