import json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, 'voice/kokoro-en-v0_19')
# scene id, spoken text, caption text ("token|weight" overrides timing weight; *token = yellow)
P = [
 ('A','Marlo spent two hours wrapping one present.','Marlo spent *2|6 *hours wrapping *one *present.'),
 ('A2','That present made him a millionaire.','That *present made him a *millionaire.'),
 ('B','Half a roll of tape. Three torn sheets of paper.','*Half a roll of *tape. *Three *torn sheets of paper.'),
 ('C','And it still looked like a crumpled potato.','And it still looked like a *crumpled *potato.'),
 ('D','His sister laughed so hard she cried. Twenty dollars of paper, gone.','His *sister *laughed so hard she cried. *$20|9 of paper, *gone.'),
 ('E','Next door, his neighbour had taped himself to a box.','Next door, his *neighbour had *taped *himself to a *box.'),
 ('E2','Then the whole street. Paper everywhere.','Then the *whole *street. *Paper *everywhere.'),
 ('F',"And that's when the marble dropped.","And that's when the *marble *dropped."),
 ('G','Everyone loves giving gifts. Nobody can wrap them.','*Everyone loves *giving gifts. *Nobody can *wrap them.'),
 ('H','So he opened Wrap Seven. Bring any gift, Marlo wraps it in two minutes. Five dollars a gift.','So he opened *Wrap *Seven. Bring any gift, Marlo wraps it in *two *minutes. *$5|8 a gift.'),
 ('I','By December, he had wrapped two thousand gifts.','By *December, he had wrapped *2,000|12 *gifts.'),
 ('J','Then came Christmas Eve.','Then came *Christmas *Eve.'),
 ('J2','Five hundred gifts. And the paper ran out.','*500|11 *gifts. And the *paper *ran *out.'),
 ('K',"So Marlo asked the street's kids for their drawings, and wrapped every gift in art.","So Marlo asked the street's *kids for their *drawings, and wrapped every gift in *art."),
 ('K2','By midnight, every gift was wrapped.','By *midnight, *every gift was *wrapped.'),
 ('L','No two looked the same. The marble dropped again.','*No *two looked the same. The *marble dropped *again.'),
 ('M','Then he added Gift Art. Your present, wrapped in a drawing made just for you.','Then he added *Gift *Art. Your present, wrapped in a *drawing made *just *for *you.'),
 ('M2','Ten dollars a gift. Sold out in a day.','*$10|8 a gift. *Sold *out in a *day.'),
 ('N','Then MegaSock launched robot wrappers. Any gift in ten seconds.','Then *MegaSock launched *robot *wrappers. Any gift in *ten seconds.'),
 ('N2','On day one, the robots wrapped a mailbox, a bench, and each other.','On day one, the robots wrapped a *mailbox, a *bench, and *each *other.'),
 ('O',"By night, MegaSock's own workers were lining up at Marlo's door.","By night, MegaSock's *own *workers were lining up at *Marlo's door."),
 ('Q','Today, Wrap Seven has a line around the block.','Today, Wrap Seven has a *line around the *block.'),
 ('R','Last week, his sister gave Marlo a present.','Last week, his *sister gave Marlo a *present.'),
 ('S','She wrapped it herself.','She wrapped it *herself.'),
 ('S2','It looked like a crumpled potato.','It looked like a *crumpled *potato.'),
 ('Z', "One present. A million dollars. Because Marlo couldn't wrap.", "One present. A *million *dollars. Because Marlo *couldn't *wrap."),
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
