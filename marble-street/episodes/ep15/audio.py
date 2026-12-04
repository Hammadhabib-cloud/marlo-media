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
KEY = {'A2': .15, 'H': .78, 'I': .5, 'L': .5, 'M2': .5, 'O': .5, 'Q': .25}
for k, o in KEY.items():
    for q in range(4): add(S, clink(1900 + q * 180), sc[k]['start'] + o + q * .11, .12)
def at(sid, f): s = sc[sid]; return s['start'] + (s['end'] - s['start']) * f
def dur(sid): return sc[sid]['end'] - sc[sid]['start']
def splash(l=.35):  # liquid splash
    n = int(l * SR); x = rng.normal(0, 1, n); k = np.convolve(x, np.ones(6) / 6, 'same'); t = np.arange(n) / SR
    return k * np.exp(-t / .09) * (1 + .5 * np.sin(2 * np.pi * 140 * t)) * 1.4
def hiss(l=.3):  # spray bottle
    n = int(l * SR); x = rng.normal(0, 1, n); k = np.convolve(x, np.ones(3) / 3, 'same'); t = np.arange(n) / SR
    return (x - k) * np.minimum(t / .02, 1) * np.minimum((l - t) / .05, 1) * .8
def scrub(l=.12):
    n = int(l * SR); x = rng.normal(0, 1, n); k = np.convolve(x, np.ones(20) / 20, 'same'); return k * np.sin(np.pi * np.arange(n) / n) * 2.2
def zap(l=.25):
    n = int(l * SR); t = np.arange(n) / SR; ph = np.cumsum(np.interp(t, [0, l], [1800, 300])) / SR * 2 * np.pi
    return np.sign(np.sin(ph)) * .35 * np.exp(-t / .12)
def knock(f=180):
    n = int(.12 * SR); t = np.arange(n) / SR; return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2.7*t)) * env(n, .001, .03)
def buzz(l, f=180):
    n = int(l * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * .25 * np.minimum(t / .1, 1) * np.minimum((l - t) / .1, 1)
def bells(t0, k=4, g=.08):
    for q in range(k): add(S, clink(2400 + (q % 3) * 400), t0 + q * .13, g)
def ding(f): return clink(f) * .8
def rattle(t0, l, g=.08, f=200, rate=17):  # wobbling table legs clacking
    k = int(l * rate / 3.1416)
    for q in range(max(1, k)): add(S, knock(f + (q % 2) * 40), t0 + q * 3.1416 / rate, g)
def rain(l):
    n = int(l * SR); x = rng.normal(0, 1, n); k = np.convolve(x, np.ones(4) / 4, 'same'); t = np.arange(n) / SR
    return (x - k) * .5 * np.minimum(t / .3, 1) * np.minimum((l - t) / .3, 1)
def rip(l=.28):  # paper tearing
    n = int(l * SR); x = rng.normal(0, 1, n); t = np.arange(n) / SR; k = np.convolve(x, np.ones(4) / 4, 'same')
    return (x - k) * (1 + np.sign(np.sin(2 * np.pi * 38 * t))) * .5 * np.minimum(t / .01, 1) * np.exp(-t / .12)
def crack(g=1):  # egg hitting the street
    x = tok(900, .5) * .6; x[:int(.12 * SR)] += splash(.12); return x * g
def rollr(l):  # oranges rolling
    n = int(l * SR); t = np.arange(n) / SR; x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(60) / 60, 'same')
    return x * (1 + .6 * np.sin(2 * np.pi * 9 * t)) * 3 * np.minimum(t / .1, 1) * np.minimum((l - t) / .2, 1)
def machine(l, f=24):  # sewing machine rattle
    for q in range(int(l * f)): add(S, knock(420 + (q % 2) * 60), at('J2', 0) + q / f, .05)
for k in range(4): add(S, knock(150), at('A', .03) + k * .2, .04)
add(S, rip(), at('A', .38), .35)
for i in range(7): add(S, crack(), at('A', .38) + .42 + i * .03, .12)
add(S, puff(.2), at('B', .05), .08); add(S, rip(), at('B', .55), .3); add(S, rip(.22), at('B', .55) + .15, .25)
for i in range(6): add(S, thump(), at('B', .55) + .35 + i * .04, .08)
add(S, rollr(dur('C')), at('C', 0), .12); add(S, slide(700, 900, .25), at('C', .3), .05)
add(S, knock(220), at('D', .2), .1); add(S, thump(), at('D', .45), .4); add(S, ding(2000), at('D', .3), .08)
add(S, rip(), at('E', .4), .3); add(S, thump(), at('E', .4) + .3, .3); add(S, splash(.4), at('E', .4) + .32, .35)
for k in range(5): a0 = .05 + [2, 1, 0, 3, 4][k] * dur('E2') * .12; add(S, rip(.18), at('E2', 0) + a0, .18); add(S, thump(), at('E2', 0) + a0 + .3, .15)
add(S, rip(.2), at('G', .1), .1); add(S, thump(), at('G', .06), .3); add(S, thump(), at('G', .5), .35)
add(S, thump(), at('H', .05), .3); add(S, clink(2600), at('H', .78), .2)
for k in range(5): add(S, tok(700 + k * 60, .6), at('H', .3) + k * dur('H') * .07, .1)
for k in range(14): add(S, knock(260 + (k % 4) * 30), at('I', 0) + .05 + k * dur('I') * .75 / 14, .08)
bells(at('J', .05), 6, .07); add(S, slide(500, 700, .3), at('J', .6), .06)
for q in range(int(dur('J2') * .12 * 24)): add(S, knock(420 + (q % 2) * 60), at('J2', 0) + q / 24, .05)
add(S, zap(.4), at('J2', .12), .2); add(S, thump(), at('J2', .12), .45); add(S, puff(.5), at('J2', .15), .2); add(S, slide(400, 120, .5), at('J2', .6), .08)
for k in range(6): add(S, knock(200), at('K', .02) + k * .11, .12)
for k in range(12): add(S, tok(380 + (k % 3) * 40, .4), at('K', .55) + k * dur('K') * .035, .05)
add(S, clink(2800), at('K2', .6), .18); bells(at('K2', .62), 3, .05)
add(S, whoosh(.4), at('M', .4) - .3, .2); add(S, thump(), at('M', .4), .5); add(S, clink(2800), at('M', .72), .18)
add(S, thump(), at('M2', .28), .3); add(S, thump(), at('M2', .5), .45)
add(S, buzz(dur('N') * .9, 140), at('N', .05), .05); add(S, buzz(dur('N') * .8, 300), at('N', .1), .03)
add(S, buzz(dur('N2') * .9, 320), at('N2', .05), .05); add(S, zap(.3), at('N2', .2), .1)
for i in range(12): add(S, crack(), at('N2', .2) + .5 + (i // 3) * .12 + (i % 3) * .02, .1)
for k in range(6): add(S, tok(280, .8), at('O', .7) + k * .09, .12)
for k in range(6): add(S, knock(250), at('R', .05) + k * dur('R') * .11, .06)
add(S, tok(700, .6), at('S', .2), .1); add(S, tok(820, .6), at('S', .6), .1)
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
