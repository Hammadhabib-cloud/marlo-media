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
for sid, hf in (('F', .5), ('L', .6)):
    s = sc[sid]; d = s['end'] - s['start']; hit = min(d - .9, d * hf)
    add(S, tok(), s['start'] + hit, .5); add(S, clink(), s['start'] + hit + .6, .34)
KEY = {'A2': .15, 'H': .82, 'I': .5, 'L': .5, 'M2': .5, 'O': .5, 'Q': .25}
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
def creak(l=.5, f=90):  # lid straining, will not turn
    n = int(l * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + .25 * np.sin(2 * np.pi * 7 * t))) / SR
    return np.sign(np.sin(ph)) * .25 * (1 + np.sign(np.sin(2 * np.pi * 23 * t))) * .5 * np.minimum(t / .03, 1) * np.minimum((l - t) / .05, 1)
def pop(g=1):  # lid popping off
    n = int(.12 * SR); t = np.arange(n) / SR; ph = np.cumsum(np.interp(t, [0, .12], [900, 300])) / SR * 2 * np.pi
    return (np.sin(ph) * np.exp(-t / .03) + puff(.06)[:n].sum() * 0) * g
def smash(g=1):  # glass breaking
    x = np.zeros(int(.6 * SR))
    for q in range(9):
        c = clink(2600 + q * 330) * .5; i = int(q * .025 * SR); x[i:i + len(c)] += c[:len(x) - i]
    x[:int(.35 * SR)] += splash(.35) * .8; return x * g
def rollr(l):  # pickles rolling
    n = int(l * SR); t = np.arange(n) / SR; x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(60) / 60, 'same')
    return x * (1 + .6 * np.sin(2 * np.pi * 9 * t)) * 3 * np.minimum(t / .1, 1) * np.minimum((l - t) / .2, 1)
def bubble(l):  # hot water bubbling
    for q in range(int(l * 14)): add(S, tok(500 + (q * 37) % 400, .3), st0 + q / 14, .05)
def air(l, g=1):  # tire losing air
    return hiss(l) * g
def stroke(t0, n, gap, g=.12):  # pump strokes
    for q in range(n): add(S, puff(.16), t0 + q * gap, g); add(S, knock(140), t0 + q * gap + .1, g * .5)
def bang(g=1):
    x = np.zeros(int(.5 * SR)); th = thump(); x[:len(th)] += th * 1.2; p = puff(.3); x[:len(p)] += p * .8; return x * g
def squeak(l=.45, f0=700, f1=1350):  # rusty hinge
    n = int(l * SR); t = np.arange(n) / SR; f = np.interp(t, [0, l * .6, l], [f0, f1, f0 * 1.2]) + 70 * np.sin(2 * np.pi * 28 * t)
    ph = np.cumsum(f) / SR * 2 * np.pi; x = np.sin(ph) + .45 * np.sin(2 * ph + .3) + .2 * np.sign(np.sin(3 * ph))
    return x * (1 + .5 * np.sign(np.sin(2 * np.pi * 37 * t))) * .5 * np.minimum(t / .02, 1) * np.minimum((l - t) / .06, 1)
def howl(l):  # dog howl
    n = int(l * SR); t = np.arange(n) / SR; f = np.interp(t, [0, l * .3, l * .8, l], [380, 720, 640, 420]) + 12 * np.sin(2 * np.pi * 6 * t)
    ph = np.cumsum(f) / SR * 2 * np.pi; return (np.sin(ph) + .3 * np.sin(2 * ph)) * np.minimum(t / .15, 1) * np.minimum((l - t) / .3, 1)
def drip():
    n = int(.15 * SR); t = np.arange(n) / SR; ph = np.cumsum(np.interp(t, [0, .15], [600, 1400])) / SR * 2 * np.pi; return np.sin(ph) * np.exp(-t / .04)
def beep(l=.09, f=2600):
    n = int(l * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * np.minimum(t / .005, 1) * np.minimum((l - t) / .01, 1) * .7
def clapS():
    x = puff(.05) * 2.2; k = knock(900); y = np.zeros(max(len(x), len(k))); y[:len(x)] += x; y[:len(k)] += k * .6; return y
def crunch(g=1):
    x = np.zeros(int(.35 * SR))
    for q in range(6): k = knock(300 + q * 130); i = int(q * .03 * SR); x[i:i + len(k)] += k[:len(x) - i]
    s2 = scrub(.25); x[:len(s2)] += s2 * .7; return x * g
def crowd(l):
    n = int(l * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(40) / 40, 'same'); t = np.arange(n) / SR
    return x * 6 * (1 + .3 * np.sin(2 * np.pi * 3 * t)) * np.minimum(t / .2, 1) * np.minimum((l - t) / .3, 1)
def zipS(l=.3, up=True):  # a zipper running
    n = int(l * SR); t = np.arange(n) / SR; rate = np.interp(t, [0, l], [60, 140] if up else [140, 60])
    ph = np.cumsum(rate) / SR; x = rng.normal(0, 1, n) * (np.sin(2 * np.pi * ph) > .3)
    k = np.convolve(x, np.ones(4) / 4, 'same'); return (x - k) * 1.2 * np.minimum(t / .02, 1) * np.minimum((l - t) / .04, 1)
def rub(t0, l, g=.06):  # pencil rubbing
    for q in range(int(l * 11)): add(S, scrub(.07), t0 + q / 11, g)
def squish(g=1):  # wet sock squish
    n = int(.16 * SR); x = rng.normal(0, 1, n); k = np.convolve(x, np.ones(25) / 25, 'same'); t = np.arange(n) / SR
    return k * 3 * np.sin(np.pi * t / .16) * (1 + .6 * np.sin(2 * np.pi * 90 * t)) * g
def pitter(t0, l, g=.04):  # rain
    for q in range(int(l * 22)): add(S, drip(), t0 + q / 22 + (q * 7 % 5) * .01, g * (.6 + (q * 13 % 7) / 10))
for k in range(3): add(S, scrub(.1), at('A', .1) + k * .3, .05)
for k in range(4): add(S, drip(), at('A', .55) + k * dur('A') * .1, .14)
for k in range(9): add(S, drip(), at('B', .05) + k * dur('B') * .1, .12)
for k in range(3): add(S, tok(600 + k * 150, .7), at('B', (.03, .3, .6)[k]) + .1, .12)
for k in range(5): add(S, scrub(.08), at('C', .05) + k * .18, .06)
add(S, whoosh(.3), at('C', .5), .15); add(S, splash(.4), at('C', .5) + .45, .55); add(S, thump(), at('C', .5) + .45, .25)
add(S, ding(2400), at('D', .15), .15); add(S, clink(2900), at('D', .15) + .1, .12)
for k in range(4): add(S, drip(), at('D', .62) + k * .14, .14)
for k in range(5): add(S, drip(), at('E', .1) + k * dur('E') * .17, .12)
for k in range(3): add(S, tok(600 + k * 150, .7), at('E2', (.05, .22, .4)[k]) + .1, .15)
for k in range(8): add(S, drip(), at('E2', .1) + k * dur('E2') * .1, .1)
add(S, thump(), at('E2', .7), .3)
add(S, thump(), at('G', .06), .25); add(S, thump(), at('G', .5), .3)
add(S, thump(), at('H', .04), .3); add(S, whoosh(.4), at('H', .25), .2); add(S, pop(1), at('H', .55), .3)
for k in range(4): add(S, ding(2600 + k * 200), at('H', .58) + k * .08, .06)
add(S, clink(2600), at('H', .78), .15)
for k in range(14): add(S, knock(500 + (k % 3) * 120), at('I', 0) + .05 + k * dur('I') * .75 / 14, .06)
bells(at('J', .05), 6, .07); add(S, crowd(dur('J') * .9), at('J', .05), .05)
add(S, rumble(dur('J2') * .18), at('J2', 0), .2); add(S, bang(), at('J2', .18), .5); add(S, hiss(.6), at('J2', .2), .15)
for k in range(int(dur('J2') * 4)): add(S, knock(1500), at('J2', 0) + k * .25, .04)
for k in range(10): add(S, knock(160), at('K', 0) + k * dur('K') * .09, .12)
for k in range(4): add(S, clink(1700 + k * 300), at('K', .55) + k * .06, .1)
for k in range(6): add(S, clink(2200 + (k % 3) * 500), at('K2', .05) + k * .1, .06)
add(S, hiss(dur('K2') * .6), at('K2', .1), .04); add(S, crowd(dur('K2') * .4), at('K2', .6), .1)
for k, f in enumerate((523.25, 659.25, 783.99, 1046.5)): add(S, felt(f, 1.0), at('K2', .7) + k * .1, .2)
for k in range(5): add(S, ding(2400 + k * 150), at('M', .62) + k * .14, .06)
add(S, thump(), at('M2', .28), .3); add(S, thump(), at('M2', .5), .45)
add(S, buzz(dur('N') * .9, 140), at('N', .05), .05); add(S, hiss(dur('N') * .8), at('N', .1), .05)
for k in range(4): add(S, knock(700), at('N2', .3) + k * .08, .1)
add(S, smash(), at('N2', .42), .4); add(S, crunch(), at('N2', .42), .3)
for k in range(3): add(S, zap(), at('N2', .45) + k * dur('N2') * .14, .2)
for k in range(12): add(S, knock(200 + (k % 2) * 40), at('O', 0) + k * dur('O') * .06, .06)
for k in range(6): add(S, knock(220), at('R', .05) + k * dur('R') * .08, .05)
add(S, ding(1900), at('R', .6), .1)
for k in range(2): add(S, scrub(.12), at('S', .2) + k * .45, .05)
for k in range(3): add(S, ding(2800 + k * 200), sc['S2']['start'] + .05 + k * .08, .06)
ps = sc['S2']; bells(ps['start'] + .1, 4, .06)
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
