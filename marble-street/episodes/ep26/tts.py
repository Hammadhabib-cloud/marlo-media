import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo made a hot coffee. Then his phone rang.','Marlo made a *hot *coffee. Then his *phone *rang.'),
 ('A2','That coffee made him a millionaire.','That *coffee made him a *millionaire.'),
 ('B','One call later. First sip. Ice cold.','*One *call later. *First *sip. *Ice *cold.'),
 ('C','He heated it up. Then the doorbell rang. Cold again.','He *heated it *up. Then the *doorbell rang. *Cold *again.'),
 ('D','New coffee, four dollars. Cold before he sat down.','*New *coffee, *$4|8. *Cold before he *sat *down.'),
 ('E','Then he looked around. Half full cups, everywhere.','Then he *looked *around. *Half *full *cups, *everywhere.'),
 ('E2','Teachers, nurses, office workers. Nobody drinks it hot.','*Teachers, *nurses, *office *workers. *Nobody drinks it *hot.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Nobody needs more coffee. They need coffee that stays hot.','*Nobody needs *more *coffee. They need coffee that *stays *hot.'),
 ('H','So he opened Warm Hug. A knitted cozy with a lid. Two dollars.','So he opened *Warm *Hug. A *knitted *cozy with a *lid. *$2|8.'),
 ('I','By winter, he had hugged fifty thousand mugs.','By *winter, he had *hugged *50,000|12 *mugs.'),
 ('J','Then came the Marble Street cocoa festival.','Then came the *Marble *Street *cocoa *festival.'),
 ('J2','An hour before the start, the boiler broke. Five hundred cups, going cold.','An *hour before the start, the *boiler *broke. *500|9 *cups, *going *cold.'),
 ('K','So Marlo knocked on every door on the street for blankets.','So Marlo *knocked on *every *door on the *street for *blankets.'),
 ('K2','Wrapped every pot. A hug on every cup. Just in time.','*Wrapped *every *pot. A *hug on *every *cup. *Just in *time.'),
 ('L','The cocoa stayed hot. The marble dropped again.','The *cocoa stayed *hot. The *marble dropped *again.'),
 ('M','Then he made the Marble Mug. A gold mug that stays hot all day. Click.','Then he made the *Marble *Mug. A *gold *mug that stays *hot *all *day. *Click.'),
 ('M2','Ten dollars. Sold out in a day.','*$10|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot coffee heaters.','Then *MegaSock launched *robot *coffee *heaters.'),
 ('N2','Day one, they boiled every cup. Pop, pop, pop.','Day one, they *boiled *every *cup. *Pop, *pop, *pop.'),
 ('O',"By night, MegaSock's own workers lined up for Marlo's mugs.","By night, MegaSock's *own *workers *lined *up for *Marlo's mugs."),
 ('Q','Today, Warm Hug has a waiting list of ten thousand offices.','Today, Warm Hug has a *waiting *list of *10,000|12 *offices.'),
 ('R','This morning, Marlo made a hot coffee.','This *morning, Marlo made a *hot *coffee.'),
 ('S','Then his phone rang.','Then his *phone *rang.'),
 ('S2','Still hot.','*Still *hot.'),
 ('Z', "One cold coffee. A million dollars. Because Marlo just wanted it hot.", "One cold coffee. A *million *dollars. Because Marlo just wanted it *hot."),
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
