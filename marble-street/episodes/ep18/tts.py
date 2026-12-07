import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A',"Marlo's garden gate squeaked. Every single night.","Marlo's *garden *gate *squeaked. *Every *single *night."),
 ('A2','That squeaky gate made him a millionaire.','That *squeaky *gate made him a *millionaire.'),
 ('B','Midnight. Squeak. The whole street woke up.','*Midnight. *Squeak. The *whole *street *woke up.'),
 ('C','The dog next door howled until sunrise.','The *dog next door *howled until *sunrise.'),
 ('D','A handyman charged him forty dollars. Next night? Squeak.','A handyman *charged him *$40|9. Next night? *Squeak.'),
 ('E','Then he noticed. His neighbour\'s door squeaked too.','Then he *noticed. His *neighbour\'s *door *squeaked *too.'),
 ('E2','Gates. Doors. Mailboxes. The whole street squeaked.','*Gates. *Doors. *Mailboxes. The *whole *street *squeaked.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Every house has a squeak, and nobody has the oil.','*Every *house has a *squeak, and *nobody has the *oil.'),
 ('H','So he started No Squeak. One drop of oil on every hinge. One dollar.','So he started *No *Squeak. *One *drop of oil on *every *hinge. *$1|8.'),
 ('I','By spring, he had silenced ten thousand hinges.','By *spring, he had *silenced *10,000|12 *hinges.'),
 ('J','Then came the Marble Street piano concert.','Then came the Marble Street *piano *concert.'),
 ('J2','An hour before, his oil ran out. Three hundred squeaky chairs.','An *hour *before, his *oil ran *out. *300|9 *squeaky *chairs.'),
 ('K','So Marlo handed out bars of soap. The whole street rubbed every hinge together.','So Marlo handed out *bars of *soap. The *whole *street rubbed every hinge *together.'),
 ('K2','By showtime, not a single squeak.','By *showtime, *not a *single *squeak.'),
 ('L','Silence. The marble dropped again.','*Silence. The *marble dropped *again.'),
 ('M','Then he made Marble Drops. A gold oil pen. One click, quiet for a year.','Then he made *Marble *Drops. A *gold oil *pen. *One *click, *quiet for a *year.'),
 ('M2','Five dollars each. Sold out in a day.','*$5|8 each. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot oilers.','Then *MegaSock launched *robot *oilers.'),
 ('N2','On day one, the robots sprayed so much oil, the whole street slipped.','On day one, the robots *sprayed so much *oil, the *whole *street *slipped.'),
 ('O',"By night, MegaSock's own workers were sliding to Marlo's door.","By night, MegaSock's *own *workers were *sliding to *Marlo's door."),
 ('Q','Today, No Squeak has a waiting list of ten thousand doors.','Today, No Squeak has a *waiting *list of *10,000|12 *doors.'),
 ('R','Last night, Marlo opened that same old gate.','Last night, Marlo opened that *same *old *gate.'),
 ('S','Midnight. Not a sound.','*Midnight. *Not a *sound.'),
 ('S2','Even the dog slept.','*Even the *dog *slept.'),
 ('Z', "One squeaky gate. A million dollars. Because Marlo just wanted some sleep.", "One squeaky gate. A *million *dollars. Because Marlo just wanted some *sleep."),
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
