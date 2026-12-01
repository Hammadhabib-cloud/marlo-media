"""Very soft background bed + light effects under the voice. Original synthesis."""
import json, os
import numpy as np, soundfile as sf
R = os.path.dirname(os.path.abspath(__file__)); SR = 44100
T = json.load(open(f'{R}/timeline.json')); D = T['dur']; N = int((D + .1) * SR)
vo, vsr = sf.read(f'{R}/vo.wav'); vo = np.interp(np.arange(0, len(vo) * SR / vsr) * vsr / SR, np.arange(len(vo)), vo)
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
rng = np.random.default_rng(7)
def env(n, a, r):
    t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / r)
def add(b, s, t, g=1):
    i = int(t * SR); j = min(len(b), i + len(s))
    if 0 <= i < len(b) and j > i: b[i:j] += s[:j - i] * g
def felt(f, dur=2.2):  # soft felt-piano style note: no bright harmonics
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2*np.pi*f*t) + .16*np.sin(4*np.pi*f*t)) * env(n, .03, .9)
# ---- music: only slow felt notes, no drums and no bass
M = np.zeros(N)
beat = 60 / 76
prog = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66], [164.81, 220, 261.63]]
sc = {s['id']: s for s in T['scenes']}
t, b = 0, 0
while t < D - 1.2:
    ch = prog[b % 4]
    for k, off in enumerate([0, 1.5, 2, 3.5]):
        add(M, felt(ch[(k + b) % 3]), t + off * beat, .5 if k == 0 else .34)
    t += 4 * beat; b += 1
# low-pass to take off any edge
k = int(.0016 * SR); M = np.convolve(M, np.ones(k) / k, 'same')
# ---- effects, kept light
S = np.zeros(N)
def tok(f=520, g=1):  # marble on head
    n = int(.13 * SR); t = np.arange(n) / SR; return (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*f*2.3*t)) * env(n, .001, .025) * g
def clink(f=2100):
    n = int(.42 * SR); t = np.arange(n) / SR; return (np.sin(2*np.pi*f*t) + .55*np.sin(2*np.pi*f*1.52*t)) * env(n, .001, .1)
def thump():
    n = int(.3 * SR); t = np.arange(n) / SR; return np.sin(2*np.pi*(58*t + 40*(1-np.exp(-t*30))/30*2)) * env(n, .002, .09)
def puff(l=.22):
    n = int(l * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(30)/30, 'same'); return x * np.sin(np.pi*np.arange(n)/n) * 3
def rumble(l):
    n = int(l * SR); t = np.arange(n) / SR; return np.sin(2*np.pi*52*t) * (1 + .4*np.sin(2*np.pi*11*t)) * np.minimum(t/.1, 1) * np.minimum((l-t)/.15, 1)
def slide(f0, f1, l=.5):
    n = int(l * SR); t = np.arange(n)/SR; ph = np.cumsum(np.interp(t,[0,l],[f0,f1]))/SR*2*np.pi; return (np.sin(ph)+.3*np.sin(2*ph)) * np.minimum(t/.02,1)*np.minimum((l-t)/.08,1)
def whoosh(l=.32):
    n = int(l * SR); x = rng.normal(0, 1, n); t = np.arange(n) / SR
    k = np.convolve(x, np.ones(12) / 12, 'same'); return (x - k) * np.sin(np.pi * t / l) ** 2 * .5
order = T['scenes']
for s in order[1:]: add(S, whoosh(), s['start'] - .12, .07)
for sid, hf in (('F', .5), ('L', .64)):
    s = sc[sid]; d = s['end'] - s['start']; hit = min(d - .9, d * hf)
    add(S, tok(), s['start'] + hit, .5); add(S, clink(), s['start'] + hit + .6, .34)
KEY = {'A2': .15, 'H': .82, 'I': .5, 'L': .5, 'M2': .5, 'O': .5, 'Q': .25}
for k, o in KEY.items():
    for q in range(4): add(S, clink(1900 + q * 180), sc[k]['start'] + o + q * .11, .12)
def at(sid, f): s = sc[sid]; return s['start'] + (s['end'] - s['start']) * f
def dur(sid): return sc[sid]['end'] - sc[sid]['start']
def crinkle(l=.25):  # paper rustle
    n = int(l * SR); x = rng.normal(0, 1, n); k = np.convolve(x, np.ones(4) / 4, 'same'); t = np.arange(n) / SR
    return (x - k) * np.sin(np.pi * t / l) * (1 + .8 * (rng.random(n) > .97)) * .7
def zip_(l=.22):  # tape pulled off the roll
    n = int(l * SR); t = np.arange(n) / SR; x = rng.normal(0, 1, n) * (1 + np.sign(np.sin(2 * np.pi * 90 * t))) * .5
    return x * np.minimum(t / .01, 1) * np.minimum((l - t) / .03, 1) * .6
def rip(l=.3):
    n = int(l * SR); x = rng.normal(0, 1, n); t = np.arange(n) / SR; return x * (1 + .6 * np.sin(2 * np.pi * 60 * t)) * np.exp(-t / .12) * .9
def knock(f=180):
    n = int(.12 * SR); t = np.arange(n) / SR; return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2.7*t)) * env(n, .001, .03)
def buzz(l, f=180):
    n = int(l * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * .25 * np.minimum(t / .1, 1) * np.minimum((l - t) / .1, 1)
def bells(t0, k=4, g=.08):
    for q in range(k): add(S, clink(2400 + (q % 3) * 400), t0 + q * .13, g)
def ding(f): return clink(f) * .8
for k in range(5): add(S, zip_(), at('A', .05) + k * dur('A') * .17, .2)
for k in range(4): add(S, crinkle(.2), at('A', .12) + k * dur('A') * .2, .14)
add(S, thump(), at('A', .5), .3)
for k in range(3): add(S, zip_(.18), at('B', .05) + k * .2, .2)
for k in range(3): add(S, rip(), at('B', .47) + k * .12, .2)
add(S, crinkle(.4), at('C', .1), .15); add(S, slide(420, 160, .5), at('C', .45), .08)
for k in range(5): add(S, tok(500 + (k % 2) * 120, .7), at('D', .1) + k * dur('D') * .08, .1)
for k in range(3): add(S, crinkle(.18), at('D', .6) + k * .1, .18)
add(S, thump(), at('D', .62), .4)
for k in range(4): add(S, zip_(.15), at('E', .05) + k * dur('E') * .2, .16)
add(S, slide(300, 520, .3), at('E', .45), .06)
for k in range(8): add(S, crinkle(.16), at('E2', 0) + k * dur('E2') * .11, .12)
add(S, thump(), at('G', .06), .3); add(S, thump(), at('G', .55), .35)
add(S, thump(), at('H', .05), .3); add(S, clink(2600), at('H', .82), .2)
for k in range(4): add(S, crinkle(.15), at('H', .35) + k * dur('H') * .1, .12)
for k in range(4): add(S, ding(2400 + k * 200), at('H', .37) + k * dur('H') * .1, .05)
for k in range(14): add(S, knock(260 + (k % 4) * 30), at('I', 0) + .05 + k * dur('I') * .75 / 14, .08)
bells(at('J', .05), 6, .07); add(S, thump(), at('J', .5), .35)
for k in range(10): add(S, thump(), at('J2', .05) + k * dur('J2') * .05, .2)
add(S, rumble(dur('J2') * .5), at('J2', 0), .1); add(S, slide(500, 150, .5), at('J2', .55), .08)
for k in range(6): add(S, crinkle(.15), at('K', .1) + k * dur('K') * .09, .1)
for k in range(3): add(S, ding(2200 + k * 250), at('K', .65) + k * .08, .07)
for k in range(8): add(S, crinkle(.12), at('K2', 0) + k * dur('K2') * .06, .1)
add(S, clink(2800), at('K2', .6), .18); bells(at('K2', .62), 3, .05)
for k in range(10): add(S, crinkle(.06), at('M', .05) + k * dur('M') * .05, .08)
add(S, whoosh(.4), at('M', .56), .2); add(S, clink(2800), at('M', .75), .18)
add(S, thump(), at('M2', .28), .3); add(S, thump(), at('M2', .5), .45)
add(S, buzz(dur('N') * .6), at('N', .05), .05)
for k in range(5): add(S, zip_(.1), at('N', .2) + k * dur('N') * .05, .12)
add(S, buzz(dur('N2') * .3), at('N2', 0), .05)
for k in range(3): add(S, zip_(.3), at('N2', .25) + k * .3, .2); add(S, thump(), at('N2', .25) + .2 + k * .3, .25)
add(S, slide(600, 90, .7), at('N2', .5), .1)
for k in range(6): add(S, tok(280, .8), at('O', .7) + k * .09, .12)
add(S, thump(), at('R', .3), .25); add(S, tok(700, .6), at('R', .7), .1)
add(S, crinkle(.3), at('S', .3), .2)
ps = sc['S2']; add(S, whoosh(.45), ps['start'] + .02, .25); add(S, clink(2400), ps['start'] + .3, .2)
for k in range(4): add(S, ding(2600 + k * 200), ps['start'] + .1 + k * .06, .06)
z = sc.get('Z')
if z:
    dz = z['end'] - z['start']
    for i in range(3): add(S, clink(1800 + i * 300), z['start'] + dz * (.04 + i * .2), .16)
    add(S, puff(.2), z['start'] + dz * .72, .12)
# ---- mix: music sits far below the voice
vrms = np.sqrt(np.mean(vo[np.abs(vo) > .01] ** 2))
mrms = np.sqrt(np.mean(M[M != 0] ** 2))
target = vrms * 10 ** (-22 / 20)   # after ducking, about 25 dB under the voice
M = M * target / mrms
e = np.convolve(np.abs(vo), np.ones(int(.08 * SR)) / int(.08 * SR), 'same')
duck = 1 - .35 * np.clip(e / .04, 0, 1); duck = np.convolve(duck, np.ones(int(.2 * SR)) / int(.2 * SR), 'same')
Mx = M * duck
fin = np.minimum(1, (D - np.arange(N) / SR) / 1.0).clip(0, 1); Mx *= fin
mix = vo * 1.35 + S * .75 + Mx * 1.35
mix = mix / max(1, np.abs(mix).max() / .95)
sf.write(f'{R}/mix.wav', np.stack([mix, mix], 1), SR, subtype='PCM_16')
d = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
speech = np.abs(vo) > .01
print('voice rms dB', round(d(vo[speech] * 1.35), 1), 'music rms dB', round(d((Mx * 1.35)[Mx != 0]), 1), 'music under speech dB', round(d((Mx * 1.35)[speech]), 1), 'peak', round(float(np.abs(mix).max()), 2), 'dur', round(len(mix) / SR, 2))
