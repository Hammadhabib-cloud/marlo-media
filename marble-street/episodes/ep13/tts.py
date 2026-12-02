import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo spilled coffee on his hoodie. Five minutes before a job interview.','Marlo spilled *coffee on his *hoodie. *Five *minutes before a job *interview.'),
 ('A2','That stain made him a millionaire.','That *stain made him a *millionaire.'),
 ('B','He scrubbed it with a napkin. It got bigger.','He *scrubbed it with a *napkin. It got *bigger.'),
 ('C','The interviewer stared at the stain the whole time.','The *interviewer *stared at the *stain the whole time.'),
 ('D','No job. And the dry cleaner wanted forty dollars.','*No *job. And the dry cleaner wanted *$40|9.'),
 ('E','Next day, a man at the bus stop got ketchup on his tie.','Next day, a man at the bus stop got *ketchup on his *tie.'),
 ('E2','Then the whole street. Coffee. Ice cream. Ketchup.','Then the *whole *street. *Coffee. *Ice *cream. *Ketchup.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Everyone spills. Nobody has time to go home and change.','*Everyone *spills. *Nobody has *time to go home and change.'),
 ('H','So he opened Spot Stop. Any stain gone in three minutes, right on the sidewalk. Five dollars a spot.','So he opened *Spot *Stop. Any stain gone in *three *minutes, right on the sidewalk. *$5|8 a spot.'),
 ('I','By summer, he had saved two thousand shirts.','By *summer, he had saved *2,000|12 *shirts.'),
 ('J','Then came the Marble Street food festival.','Then came the Marble Street *food *festival.'),
 ('J2','A tomato truck tipped over. Three hundred shirts, splattered.','A *tomato *truck tipped over. *300|11 *shirts, *splattered.'),
 ('K','So Marlo borrowed every washing machine on the street, and the neighbours scrubbed side by side.','So Marlo borrowed *every *washing *machine on the street, and the *neighbours scrubbed side by side.'),
 ('K2','By sunset, every shirt was clean.','By *sunset, *every shirt was *clean.'),
 ('L','Not one stain left. The marble dropped again.','*Not *one stain left. The *marble dropped *again.'),
 ('M','Then he added Spill Proof. One spray, and coffee rolls right off.','Then he added *Spill *Proof. One *spray, and coffee *rolls *right *off.'),
 ('M2','Ten dollars a shirt. Sold out in a day.','*$10|8 a shirt. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot stain zappers. Any stain in five seconds.','Then *MegaSock launched *robot *stain *zappers. Any stain in *five seconds.'),
 ('N2','On day one, the robots zapped every stain, right through the shirt.','On day one, the robots zapped every stain, *right *through the *shirt.'),
 ('O',"By night, MegaSock's own workers were lining up at Marlo's door.","By night, MegaSock's *own *workers were lining up at *Marlo's door."),
 ('Q','Today, Spot Stop has a line around the block.','Today, Spot Stop has a *line around the *block.'),
 ('R','Last week, a man walked in with coffee on his shirt.','Last week, a man walked in with *coffee on his *shirt.'),
 ('S',"It was the man who wouldn't hire him.","It was the man who *wouldn't *hire *him."),
 ('S2','Marlo hired him.','Marlo *hired *him.'),
 ('Z', "One coffee stain. A million dollars. Because Marlo couldn't stay clean.", "One coffee stain. A *million *dollars. Because Marlo *couldn't *stay *clean."),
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
