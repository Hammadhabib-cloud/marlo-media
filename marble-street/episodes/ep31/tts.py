import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo shoveled his steps for an hour. Then the snowplow buried them again.','Marlo *shoveled his *steps for an *hour. Then the *snowplow *buried them *again.'),
 ('A2','That snowplow made him a millionaire.','That *snowplow made him a *millionaire.'),
 ('B','He shoveled again. Whoosh. Buried again.','He *shoveled *again. *Whoosh. *Buried *again.'),
 ('C','He built a snow wall. The plow knocked it flat.','He built a *snow *wall. The plow *knocked it *flat.'),
 ('D','A snow blower, three hundred dollars. Frozen in five minutes.','A *snow *blower, *$300|10. *Frozen in *five *minutes.'),
 ('E','Then he looked around. The whole street dug out twice.','Then he *looked *around. The *whole *street dug out *twice.'),
 ('E2','Everyone was late for work.','Everyone was *late for *work.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G',"The plow always comes at six. Don't shovel before it. Shovel after.","The plow *always comes at *six. *Don't shovel *before it. Shovel *after."),
 ('H','So he started Plow Pals. Kids shovel right after the plow. Five dollars a door.','So he started *Plow *Pals. *Kids shovel *right *after the *plow. *$5|8 a *door.'),
 ('I','In one month, they cleared eighty thousand doors.','In *one *month, they cleared *80,000|12 *doors.'),
 ('J','Then came the biggest blizzard in fifty years.','Then came the *biggest *blizzard in *50|6 *years.'),
 ('J2','At midnight, the plow broke down. Three feet of snow. Nobody could get out.','At *midnight, the *plow *broke *down. *Three *feet of snow. *Nobody could get *out.'),
 ('K','So Marlo woke up every kid on the street. Shovels up.','So Marlo woke up *every *kid on the street. *Shovels *up.'),
 ('K2','They dug one long path, door to door, all night.','They dug *one *long *path, *door to *door, *all *night.'),
 ('L','By sunrise, every door was open. The marble dropped again.','By *sunrise, *every *door was *open. The *marble dropped *again.'),
 ('M','Then he made the Marble Shovel. A gold blade on a wheel. Push, never lift.','Then he made the *Marble *Shovel. A *gold *blade on a *wheel. *Push, *never *lift.'),
 ('M2','Twenty dollars. Sold out in a day.','*$20|8. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot shovelers.','Then *MegaSock launched *robot *shovelers.'),
 ('N2','Day one, the robots threw the snow onto the neighbors. Buried, buried.','Day one, the *robots *threw the snow onto the *neighbors. *Buried, *buried.'),
 ('O',"By night, MegaSock's own workers lined up for Marlo's shovels.","By night, MegaSock's *own *workers *lined *up for *Marlo's shovels."),
 ('Q','Today, Plow Pals has a waiting list of forty thousand doors.','Today, Plow Pals has a *waiting *list of *40,000|12 *doors.'),
 ('R',"This morning, the snowplow stopped at Marlo's house.","This *morning, the *snowplow *stopped at *Marlo's *house."),
 ('S','The driver knocked on his door.','The *driver *knocked on his *door.'),
 ('S2','He needed his driveway shoveled.','He *needed his *driveway *shoveled.'),
 ('Z', "One snowplow. A million dollars. Because Marlo shoveled after, not before.", "One snowplow. A *million *dollars. Because Marlo shoveled *after, not *before."),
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
