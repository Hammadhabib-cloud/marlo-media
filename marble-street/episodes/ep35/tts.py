import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo missed the garbage truck. By three seconds.','Marlo *missed the *garbage *truck. By *three *seconds.'),
 ('A2','That garbage truck made him a millionaire.','That *garbage *truck made him a *millionaire.'),
 ('B','He chased it in his socks. Then his trash bag ripped.','He *chased it in his *socks. Then his *trash *bag *ripped.'),
 ('C','For a week, the trash piled up. And the raccoons moved in.','For a *week, the *trash *piled *up. And the *raccoons moved *in.'),
 ('D','Then he saw the grandma next door, dragging her bin one inch at a time.','Then he saw the *grandma next door, *dragging her *bin *one *inch at a time.'),
 ('E','He looked around. Every house had the same problem.','He *looked *around. *Every *house had the *same *problem.'),
 ('E2','Forgotten bins. Overflowing bins. Bins rolling away.','*Forgotten *bins. *Overflowing *bins. Bins *rolling *away.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G',"Nobody hates trash. They hate remembering trash day.","Nobody *hates *trash. They hate *remembering *trash *day."),
 ('H','So he started Bin Buddy. He rolls your bin out and back. One dollar a week.','So he started *Bin *Buddy. He *rolls your bin *out and *back. *$1|8 a *week.'),
 ('I','In one month, he moved forty thousand bins.','In *one *month, he moved *40,000|12 *bins.'),
 ('J','Then a giant windstorm hit. On trash day.','Then a *giant *windstorm *hit. On *trash *day.'),
 ('J2','Bins flying everywhere. Nobody knew whose bin was whose.','*Bins *flying *everywhere. *Nobody knew *whose bin was *whose.'),
 ('K','So Marlo gave the street kids gold paint. Every bin got a giant number.','So Marlo gave the *street *kids *gold *paint. *Every bin got a *giant *number.'),
 ('K2','Even a toddler can find bin number nine.','Even a *toddler can find bin number *nine.'),
 ('L','By sunset, every bin was home. The marble dropped again.','By *sunset, *every bin was *home. The *marble dropped *again.'),
 ('M','Then came the Lemon Rinse. Every bin smells like lemons, not old fish.','Then came the *Lemon *Rinse. Every bin smells like *lemons, not *old *fish.'),
 ('M2','Two dollars. Sold out in a day.','*$2|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched self-driving robot bins.','Then *MegaSock launched *self-driving *robot *bins.'),
 ('N2','The robot bins missed the truck, and dumped everything on the boss.','The robot bins *missed the *truck, and *dumped *everything on the *boss.'),
 ('O',"By Friday, MegaSock's own workers signed up.","By Friday, MegaSock's *own *workers *signed *up."),
 ('Q','Today, Bin Buddy has a waiting list of eighty thousand homes.','Today, Bin Buddy has a *waiting *list of *80,000|12 *homes.'),
 ('R','And Marlo? He still forgets trash day.','And Marlo? He *still *forgets *trash *day.'),
 ('S','So every Tuesday at six,','So *every *Tuesday at *six,'),
 ('S2','a kid in a gold vest rolls out his bin.','a *kid in a *gold *vest rolls out *his *bin.'),
 ('Z', "One missed truck. A million dollars. Because Marlo forgot trash day.", "One missed truck. A *million *dollars. Because Marlo *forgot *trash *day."),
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
