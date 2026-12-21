import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo spent twenty minutes looking for the end of the tape.','Marlo spent *twenty *minutes looking for the *end of the *tape.'),
 ('A2','That tape made him a millionaire.','That *tape made him a *millionaire.'),
 ('B','He spun the roll. He scratched it. Nothing.','He *spun the *roll. He *scratched it. *Nothing.'),
 ('C','When he finally found it, it tore off in a tiny, crooked strip.','When he *finally found it, it *tore off in a *tiny, *crooked *strip.'),
 ('D','A new roll, five dollars. Same problem.','A *new *roll, *$5|8. *Same *problem.'),
 ('E','Then he looked around. The whole street was stuck on the same roll.','Then he *looked *around. The *whole *street was *stuck on the same *roll.'),
 ('E2','Half wrapped presents everywhere.','Half *wrapped *presents *everywhere.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G',"The end isn't lost. It's just flat. Fold it, and you always find it.","The end *isn't *lost. It's just *flat. *Fold it, and you *always *find it."),
 ('H','So he started Tab Tape. A gold tab on the end of every roll. Three dollars.','So he started *Tab *Tape. A *gold *tab on the *end of every roll. *$3|8.'),
 ('I','In one month, he sold ninety thousand rolls.','In *one *month, he sold *90,000|12 *rolls.'),
 ('J','Then came Christmas Eve, the busiest night of the year.','Then came *Christmas *Eve, the *busiest *night of the *year.'),
 ('J2','At midnight, the tab machine jammed. Fifty thousand rolls, no tabs.','At *midnight, the tab *machine *jammed. *50,000|12 *rolls, *no *tabs.'),
 ('K','So Marlo knocked on every door on the street. Tape up.','So Marlo *knocked on *every *door on the street. *Tape *up.'),
 ('K2','They folded tabs at his kitchen table, all night.','They *folded *tabs at his *kitchen *table, *all *night.'),
 ('L','By sunrise, every roll had a tab. The marble dropped again.','By *sunrise, *every roll had a *tab. The *marble dropped *again.'),
 ('M','Then he made the Marble Roll. Press the gold marble, and the tape pops out.','Then he made the *Marble *Roll. *Press the *gold *marble, and the tape *pops *out.'),
 ('M2','Ten dollars. Sold out in a day.','*$10|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot gift wrappers.','Then *MegaSock launched *robot *gift *wrappers.'),
 ('N2','Day one, the robots taped the customers to the presents. Stuck, stuck.','Day one, the *robots *taped the *customers to the *presents. *Stuck, *stuck.'),
 ('O',"By night, MegaSock's own workers lined up for Marlo's rolls.","By night, MegaSock's *own *workers *lined *up for *Marlo's rolls."),
 ('Q','Today, Tab Tape has a waiting list of sixty thousand stores.','Today, Tab Tape has a *waiting *list of *60,000|12 *stores.'),
 ('R','This morning, a present arrived from the MegaSock boss.','This *morning, a *present *arrived from the *MegaSock *boss.'),
 ('S','Marlo looked for the end of the tape.','Marlo *looked for the *end of the *tape.'),
 ('S2','It had a gold tab.','It had a *gold *tab.'),
 ('Z', "One roll of tape. A million dollars. Because Marlo folded the end.", "One roll of tape. A *million *dollars. Because Marlo *folded the *end."),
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
