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
KEY = {'A2': .15, 'H': .8, 'I': .5, 'L': .5, 'M2': .5, 'O': .5, 'Q': .25}
for k, o in KEY.items():
    for q in range(4): add(S, clink(1900 + q * 180), sc[k]['start'] + o + q * .11, .12)
def at(sid, f): s = sc[sid]; return s['start'] + (s['end'] - s['start']) * f
def dur(sid): return sc[sid]['end'] - sc[sid]['start']
def rattle(l=.18):  # screws and wood rubbing
    n = int(l * SR); x = rng.normal(0, 1, n); k = np.convolve(x, np.ones(6) / 6, 'same'); t = np.arange(n) / SR
    return (x - k) * np.sin(np.pi * t / l) * (1 + .5 * np.sin(2 * np.pi * 38 * t)) * .8
def knock(f=180):  # wooden knock
    n = int(.12 * SR); t = np.arange(n) / SR; return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2.7*t)) * env(n, .001, .03)
def crash():
    n = int(.7 * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(8)/8, 'same'); return x * env(n, .002, .18) * 2.2
def snap():
    n = int(.12 * SR); x = rng.normal(0, 1, n); return x * env(n, .0005, .02) * 1.5
def buzz(l, f=180):
    n = int(l * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * .25 * np.minimum(t / .1, 1) * np.minimum((l - t) / .1, 1)
def ding(f): return clink(f) * .8
for k in range(6): add(S, knock(160 + k * 15), at('A', .08) + k * dur('A') * .14, .18)
for k in range(5): add(S, clink(2000 + k * 150), at('A', .08) + k * dur('A') * .09, .06)
add(S, thump(), at('A', .5), .35)
for k in range(5): add(S, rattle(.15), at('B', .02) + k * dur('B') * .05, .14)
for k in range(4): add(S, knock(150 + k * 20), at('B', .3) + k * dur('B') * .06, .18)
add(S, slide(500, 220, .4), at('B', .66), .07)
add(S, clink(3200), at('C', .35), .25); add(S, slide(420, 160, .5), at('C', .5), .07)
add(S, knock(220), at('D', .32), .25); add(S, crash(), at('D', .34), .35); add(S, thump(), at('D', .35), .5)
for k in range(5): add(S, knock(120 + k * 30), at('D', .38) + k * .07, .2)
for q in range(3): add(S, clink(2300 + q * 200), at('D', .68) + q * .07, .12)
for k in range(6): add(S, knock(170 + (k % 3) * 25), at('E', .05) + k * dur('E') * .14, .14)
for k in range(5): add(S, thump(), at('E2', .05) + k * dur('E2') * .13, .18)
for k in range(8): add(S, rattle(.12), at('E2', 0) + k * dur('E2') * .11, .06)
add(S, thump(), at('G', .06), .3); add(S, thump(), at('G', .55), .35)
add(S, thump(), at('H', .05), .3); add(S, clink(2600), at('H', .8), .2)
for k in range(8): add(S, knock(180 + (k % 3) * 30), at('H', .32) + k * dur('H') * .05, .12)
for k in range(14): add(S, knock(200 + (k % 4) * 30), at('I', 0) + .05 + k * dur('I') * .75 / 14, .1)
add(S, rumble(dur('J') * .5), at('J', 0), .18); add(S, thump(), at('J', .5), .4)
for k in range(10): add(S, thump(), at('J2', .05) + k * dur('J2') * .055, .22)
add(S, rumble(dur('J2') * .6), at('J2', 0), .12)
for k in range(4): add(S, whoosh(.3), at('K', .3) + k * dur('K') * .1, .12)
for k in range(3): add(S, ding(2200 + k * 250), at('K', .7) + k * .08, .08)
for k in range(8): add(S, knock(170 + (k % 3) * 25), at('K2', 0) + k * dur('K2') * .07, .1)
add(S, clink(2800), at('K2', .6), .18)
for k in range(6): add(S, knock(150 + (k % 2) * 40), at('M', .05) + k * dur('M') * .06, .1)
for k in range(5): add(S, rattle(.1), at('M', .5) + k * .1, .08)
add(S, clink(2800), at('M', .75), .18)
add(S, thump(), at('M2', .28), .3); add(S, thump(), at('M2', .5), .45)
add(S, buzz(dur('N') * .6), at('N', .05), .05)
for k in range(6): add(S, knock(220), at('N', .3) + k * dur('N') * .06, .1)
add(S, buzz(dur('N2') * .3), at('N2', 0), .05); add(S, snap(), at('N2', .35), .4)
for k in range(3): add(S, thump(), at('N2', .35) + .3 + k * .12, .3)
add(S, slide(600, 90, .7), at('N2', .4), .1)
for k in range(6): add(S, tok(280, .8), at('O', .7) + k * .09, .12)
add(S, thump(), at('R', .3), .3); add(S, tok(700, .6), at('R', .7), .1)
for k in range(6): add(S, knock(190 + (k % 3) * 25), at('S', .05) + k * dur('S') * .12, .12)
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
