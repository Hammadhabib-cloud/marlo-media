import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo hit snooze nine times.','Marlo hit *snooze *nine *times.'),
 ('A2','That snooze button made him a millionaire.','That *snooze *button made him a *millionaire.'),
 ('B','He missed the bus. His boss docked him fifty dollars.','He *missed the *bus. His *boss *docked him *$50|8.'),
 ('C','So he bought three alarm clocks. He snoozed all three.','So he bought *three *alarm *clocks. He *snoozed *all *three.'),
 ('D','Then the neighbor knocked on his door. He was up in one second.','Then the *neighbor *knocked on his *door. He was *up in *one *second.'),
 ('E','Then he looked around. Half the street was late.','Then he *looked *around. *Half the *street was *late.'),
 ('E2','Running for the bus in their pajamas.','*Running for the *bus in their *pajamas.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G',"You can snooze a clock. You can't snooze a knock.","You *can *snooze a *clock. You *can't *snooze a *knock."),
 ('H','So he started Knock Knock. A real knock at your door, any time you want. One dollar.','So he started *Knock *Knock. A *real *knock at your *door, *any *time you want. *$1|8.'),
 ('I','In one month, he knocked on fifty thousand doors.','In *one *month, he knocked on *50,000|12 *doors.'),
 ('J','Then winter came. Everyone wanted seven a.m.','Then *winter *came. *Everyone wanted *7|5 *A.M.|6'),
 ('J2','One Marlo. Three thousand doors. Half the town overslept.','*One *Marlo. *3,000|12 *doors. *Half the town *overslept.'),
 ('K','So Marlo asked the early birds for help. The grandmas who wake up at five anyway.','So Marlo *asked the *early *birds for *help. The *grandmas who wake up at *five *anyway.'),
 ('K2','Nobody snoozes a grandma.','*Nobody *snoozes a *grandma.'),
 ('L','By seven, every door got its knock. The marble dropped again.','By *seven, *every door got its *knock. The *marble dropped *again.'),
 ('M','Then he added the Marble Muffin. Every knock comes with a warm muffin, but only if you open the door.','Then he added the *Marble *Muffin. Every knock comes with a *warm *muffin, but *only if you *open the *door.'),
 ('M2','Two dollars. Sold out in a day.','*$2|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot knockers.','Then *MegaSock launched *robot *knockers.'),
 ('N2','The robots knocked so hard, the doors fell off.','The robots *knocked *so *hard, the *doors *fell *off.'),
 ('O',"By noon, MegaSock's own workers signed up for Marlo's knock.","By noon, MegaSock's *own *workers *signed *up for *Marlo's knock."),
 ('Q','Today, Knock Knock has a waiting list of ninety thousand homes.','Today, Knock Knock has a *waiting *list of *90,000|12 *homes.'),
 ('R','And Marlo? He still snoozes his alarm.','And Marlo? He *still *snoozes his *alarm.'),
 ('S','So every morning at six,','So *every *morning at *six,'),
 ('S2','a grandma knocks on his door.','a *grandma *knocks on *his *door.'),
 ('Z', "One snooze. A million dollars. Because Marlo couldn't wake up.", "One snooze. A *million *dollars. Because Marlo *couldn't *wake *up."),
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
