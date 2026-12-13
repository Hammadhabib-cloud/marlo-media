import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo stepped outside. One step. Ice.','Marlo *stepped *outside. *One *step. *Ice.'),
 ('A2','That ice made him a millionaire.','That *ice made him a *millionaire.'),
 ('B','His feet flew up. Groceries everywhere. Eggs on the sidewalk.','His *feet *flew *up. *Groceries *everywhere. *Eggs on the *sidewalk.'),
 ('C','He got up. Slipped again. Right on his back.','He got *up. *Slipped *again. Right on his *back.'),
 ('D','New winter boots, sixty dollars. Slipped again.','*New *winter *boots, *$60|8. *Slipped *again.'),
 ('E','Then he noticed. His neighbor, sliding past his door.','Then he *noticed. His *neighbor, *sliding past his *door.'),
 ('E2','Kids. Grandmas. The mailman. Everyone was slipping.','*Kids. *Grandmas. The *mailman. *Everyone was *slipping.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Nobody needs new boots. They need a sidewalk that grips.','*Nobody needs *new *boots. They need a *sidewalk that *grips.'),
 ('H','So he opened Grip Street. Gold sand on your steps. One dollar.','So he opened *Grip *Street. *Gold *sand on your *steps. *$1|8.'),
 ('I','By February, he had sanded fifty thousand steps.','By *February, he had *sanded *50,000|12 *steps.'),
 ('J','Then came the Marble Street winter parade.','Then came the *Marble *Street *winter *parade.'),
 ('J2','An hour before the start, his sand froze solid. Five hundred people, on ice.','An *hour before the start, his *sand *froze *solid. *500|9 *people, on *ice.'),
 ('K','So Marlo collected old coffee grounds from every kitchen on the street.','So Marlo *collected old *coffee *grounds from *every *kitchen on the *street.'),
 ('K2','Sprinkled on the ice. Crunchy and grippy, just in time.','*Sprinkled on the *ice. *Crunchy and *grippy, *just in *time.'),
 ('L','The parade marched. The marble dropped again.','The *parade *marched. The *marble dropped *again.'),
 ('M','Then he made Marble Grips. Gold studs that slip over any shoe. Crunch.','Then he made *Marble *Grips. *Gold *studs that slip over *any *shoe. *Crunch.'),
 ('M2','Twenty dollars. Sold out in a day.','*$20|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot salt trucks.','Then *MegaSock launched *robot *salt *trucks.'),
 ('N2','Day one, they slid on their own ice. Crash, crash, crash.','Day one, they *slid on their *own *ice. *Crash, *crash, *crash.'),
 ('O',"By night, MegaSock's own workers lined up for Marlo's grips.","By night, MegaSock's *own *workers *lined *up for *Marlo's grips."),
 ('Q','Today, Grip Street has a waiting list of ten thousand shoes.','Today, Grip Street has a *waiting *list of *10,000|12 *shoes.'),
 ('R','This morning, Marlo stepped outside.','This *morning, Marlo *stepped *outside.'),
 ('S',"Right onto the ice.","Right onto the *ice."),
 ('S2','Crunch.','*Crunch.'),
 ('Z', "One icy step. A million dollars. Because Marlo just wanted to stay on his feet.", "One icy step. A *million *dollars. Because Marlo just wanted to stay on his *feet."),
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
