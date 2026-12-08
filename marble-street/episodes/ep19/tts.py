import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A',"Marlo lost the TV remote. Every single night.","Marlo *lost the *TV *remote. *Every *single *night."),
 ('A2','That lost remote made him a millionaire.','That *lost *remote made him a *millionaire.'),
 ('B','Under the couch. Behind the lamp. Even in the fridge.','*Under the *couch. *Behind the *lamp. *Even in the *fridge.'),
 ('C','When he found it, he had missed the whole game.','When he *found it, he had *missed the *whole *game.'),
 ('D','A new remote cost him thirty dollars. Lost by Friday.','A new remote *cost him *$30|9. *Lost by *Friday.'),
 ('E',"Then he noticed. His neighbour was searching too.","Then he *noticed. His *neighbour was *searching *too."),
 ('E2','Remotes. Keys. Glasses. The whole street was looking.','*Remotes. *Keys. *Glasses. The *whole *street was *looking.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Everybody loses things, and nobody can hear them.','*Everybody *loses *things, and *nobody can *hear them.'),
 ('H','So he made Clap Tag. A gold tag. Clap twice, it beeps. Two dollars.','So he made *Clap *Tag. A *gold *tag. *Clap *twice, it *beeps. *$2|8.'),
 ('I','By spring, he had sold ten thousand tags.','By *spring, he had *sold *10,000|12 *tags.'),
 ('J','Then came the Marble Cup final, on one giant screen.','Then came the *Marble *Cup *final, on one *giant *screen.'),
 ('J2','Ten minutes before kickoff, the only remote vanished. No tag.','*Ten *minutes before *kickoff, the *only *remote *vanished. *No *tag.'),
 ('K','So Marlo gave every neighbour one cushion. Three hundred people searching at once.','So Marlo gave every neighbour *one *cushion. *300|9 people *searching at *once.'),
 ('K2','Found it. In the popcorn bucket. Just in time.','*Found it. In the *popcorn *bucket. *Just in *time.'),
 ('L','Kickoff. The marble dropped again.','*Kickoff. The *marble dropped *again.'),
 ('M','Then he made the Marble Dock. A gold couch magnet. Click, it never wanders.','Then he made the *Marble *Dock. A *gold *couch *magnet. *Click, it *never *wanders.'),
 ('M2','Ten dollars each. Sold out in a day.','*$10|8 each. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot dogs that fetch your remote.','Then *MegaSock launched *robot *dogs that *fetch your *remote.'),
 ('N2','On day one, the robot dogs chewed every remote in half.','On day one, the robot dogs *chewed *every *remote in *half.'),
 ('O',"By night, MegaSock's own workers were lining up at Marlo's door.","By night, MegaSock's *own *workers were *lining *up at *Marlo's door."),
 ('Q','Today, Clap Tag has a waiting list of ten thousand couches.','Today, Clap Tag has a *waiting *list of *10,000|12 *couches.'),
 ('R','Last night, Marlo sat down for the big game.','Last night, Marlo *sat *down for the *big *game.'),
 ('S','Reached out. Remote. Right there.','*Reached *out. *Remote. *Right *there.'),
 ('S2',"He didn't miss a single second.","He *didn't *miss a *single *second."),
 ('Z', "One lost remote. A million dollars. Because Marlo just wanted to watch the game.", "One lost remote. A *million *dollars. Because Marlo just wanted to *watch the *game."),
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
