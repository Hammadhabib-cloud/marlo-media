import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo had the hiccups for three hours straight.','Marlo had the *hiccups for *three *hours *straight.'),
 ('A2','Those hiccups made him a millionaire.','Those *hiccups made him a *millionaire.'),
 ('B','He drank water upside down. He held his breath. Nothing.','He drank *water *upside *down. He *held his *breath. *Nothing.'),
 ('C','Then the kid next door jumped out of a bush and yelled boo!','Then the *kid next door *jumped out of a *bush and yelled *BOO!'),
 ('D','The hiccups were gone. Instantly.','The hiccups were *gone. *Instantly.'),
 ('E','Then he looked around. Half the street had the hiccups.','Then he *looked *around. *Half the *street had the *hiccups.'),
 ('E2','Hic, hic, hic. Everywhere.','*Hic, *hic, *hic. *Everywhere.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G',"You can't scare yourself. But someone else can.","You *can't *scare *yourself. But *someone *else *can."),
 ('H','So he started Boo Crew. One surprise scare, cure guaranteed. Two dollars.','So he started *Boo *Crew. One *surprise *scare, cure *guaranteed. *$2|8.'),
 ('I','In one month, he cured eighty thousand hiccups.','In *one *month, he cured *80,000|12 *hiccups.'),
 ('J','Then the whole town learned his face.','Then the *whole *town *learned his *face.'),
 ('J2','When Marlo walked up, nobody jumped. Ten thousand hiccups, no cure.','When Marlo *walked *up, *nobody *jumped. *10,000|12 *hiccups, *no *cure.'),
 ('K','So Marlo asked the neighbors for help. The grandma. The mailman.','So Marlo *asked the *neighbors for *help. The *grandma. The *mailman.'),
 ('K2','Nobody ever expects the grandma.','*Nobody *ever *expects the *grandma.'),
 ('L','By sunset, every hiccup was gone. The marble dropped again.','By *sunset, *every hiccup was *gone. The *marble dropped *again.'),
 ('M','Then he made the Marble Pop. A gold box that pops open when you least expect it.','Then he made the *Marble *Pop. A *gold *box that *pops *open when you *least *expect it.'),
 ('M2','Ten dollars. Sold out in a day.','*$10|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot scarers.','Then *MegaSock launched *robot *scarers.'),
 ('N2','Every robot yelled boo at nine sharp. Everyone knew. Nobody jumped.','Every robot yelled *boo at *nine *sharp. *Everyone *knew. *Nobody *jumped.'),
 ('O',"By noon, MegaSock's own workers lined up for Marlo's boxes.","By noon, MegaSock's *own *workers *lined *up for *Marlo's boxes."),
 ('Q','Today, Boo Crew has a waiting list of seventy thousand families.','Today, Boo Crew has a *waiting *list of *70,000|12 *families.'),
 ('R','This morning, Marlo got the hiccups again.','This *morning, Marlo got the *hiccups *again.'),
 ('S','He opened his front door.','He *opened his *front *door.'),
 ('S2','The whole street yelled boo. Gone.','The *whole *street yelled *BOO. *Gone.'),
 ('Z', "One hiccup. A million dollars. Because Marlo got scared.", "One hiccup. A *million *dollars. Because Marlo got *scared."),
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
