import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo was carrying eggs home. His shoelace came untied. One step, he tripped.','Marlo was carrying *eggs home. His *shoelace came *untied. *One *step, he *tripped.'),
 ('A2','That shoelace made him a millionaire.','That *shoelace made him a *millionaire.'),
 ('B','Twelve eggs, all over Marble Street.','*12|8 *eggs, all over *Marble *Street.'),
 ('C','He tied it again. Ten steps later, untied.','He *tied it *again. *10|6 *steps later, *untied.'),
 ('D','New shoes, eighty dollars. Same floppy laces.','*New *shoes, *$80|8. *Same *floppy *laces.'),
 ('E','Then he looked around. Untied laces, everywhere.','Then he *looked *around. *Untied *laces, *everywhere.'),
 ('E2','The whole street was tripping over them.','The *whole *street was *tripping over *them.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G',"Laces don't come undone because you tie them wrong. Every step wiggles the knot.","Laces don't come undone because you tie them *wrong. *Every *step *wiggles the *knot."),
 ('H','So he made the Lace Lock. A tiny clip that holds your knot. Two dollars.','So he made the *Lace *Lock. A *tiny *clip that *holds your *knot. *$2|8.'),
 ('I','By New Year, he had sold fifty thousand clips.','By *New *Year, he had sold *50,000|12 *clips.'),
 ('J','Then came the Marble Street fun run.','Then came the *Marble *Street *fun *run.'),
 ('J2','An hour before the start, the clips fell down the drain. Five hundred runners, laces flapping.','An *hour *before the start, the *clips fell down the *drain. *500|8 *runners, *laces *flapping.'),
 ('K','So Marlo grabbed a megaphone and taught one trick. The double knot.','So Marlo grabbed a *megaphone and taught *one *trick. The *double *knot.'),
 ('K2','Knot by knot, shoe by shoe. Tied, just in time.','*Knot by *knot, *shoe by *shoe. *Tied, *just in *time.'),
 ('L','Nobody tripped. The marble dropped again.','*Nobody *tripped. The *marble dropped *again.'),
 ('M','Then he made Marble Laces. A gold marble on the end. Pull once, they lock.','Then he made *Marble *Laces. A *gold *marble on the end. *Pull *once, they *lock.'),
 ('M2','Ten dollars. Sold out in a day.','*$10|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot shoe tiers.','Then *MegaSock launched *robot *shoe *tiers.'),
 ('N2','Day one, they tied everyone\'s shoes together. Thud, thud, thud.','Day one, they tied *everyone\'s *shoes *together. *Thud, *thud, *thud.'),
 ('O',"By night, MegaSock's own workers lined up for Marlo's laces.","By night, MegaSock's *own *workers *lined *up for *Marlo's laces."),
 ('Q','Today, Lace Lock has a waiting list of twenty thousand feet.','Today, Lace Lock has a *waiting *list of *20,000|12 *feet.'),
 ('R','This morning, Marlo carried eggs home again.','This *morning, Marlo carried *eggs home *again.'),
 ('S','Not one trip.','*Not *one *trip.'),
 ('S2','Not one egg broken.','*Not *one *egg *broken.'),
 ('Z', "One shoelace. A million dollars. Because Marlo just locked the knot.", "One shoelace. A *million *dollars. Because Marlo just *locked the *knot."),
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
