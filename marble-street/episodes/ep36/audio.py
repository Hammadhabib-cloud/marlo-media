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
KEY = {'A2': .15, 'H': 2.9, 'I': .5, 'L': .5, 'M2': .5, 'O': .5, 'Q': .25}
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
def slip(t0, g=1):  # whoosh + body thump
    add(S, slide(900, 300, .35), t0, .05 * g); add(S, whoosh(.3), t0, .2 * g); add(S, thump(), t0 + .38, .45 * g); add(S, puff(.2), t0 + .4, .12 * g)
def steps(t0, l, rate=3.2, g=.05):  # crunchy snow footsteps
    for q in range(int(l * rate)): add(S, scrub(.09), t0 + q / rate, g)
def sprinkle(t0, l, g=.05):
    for q in range(int(l * 16)): add(S, tok(1800 + (q * 97) % 900, .4), t0 + q / 16, g)
def pop2(g=1):  # balloon pop
    n = int(.18 * SR); t = np.arange(n) / SR; x = rng.normal(0, 1, n) * np.exp(-t / .025); return (x + np.sin(2 * np.pi * 180 * t) * np.exp(-t / .02)) * g
def gust(t0, l, g=.12):  # wind
    n = int(l * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(40) / 40, 'same'); tt = np.arange(n) / SR
    add(S, x * 5 * (1 + .5 * np.sin(2 * np.pi * 1.3 * tt)) * np.minimum(tt / .15, 1) * np.minimum((l - tt) / .25, 1), t0, g)
def steps2(t0, l, rate=3.2, g=.05):
    for q in range(int(l * rate)): add(S, knock(160 + (q % 2) * 30), t0 + q / rate, g)
def rise(t0, l=.6, g=.05): add(S, slide(500, 1300, l), t0, g)
def ring(t0, l, g=.06):  # phone ringing
    for q in range(int(l * 8)):
        if (q // 4) % 2 == 0: add(S, beep(.07, 1400 + (q % 2) * 300), t0 + q / 8, g)
def sipS(t0, g=.12): add(S, puff(.25), t0, g); add(S, slide(300, 180, .2), t0 + .05, .02)
def bubbles(t0, l, g=.05):
    for q in range(int(l * 14)): add(S, tok(400 + (q * 53) % 500, .4), t0 + q / 14, g)
def rustle(t0, l, g=.05):  # needles falling
    for q in range(int(l * 18)): add(S, scrub(.05), t0 + q / 18 + (q * 7 % 5) * .006, g * (.5 + (q * 13 % 7) / 12))
def vac(t0, l, g=.06): add(S, buzz(l, 95), t0, g); add(S, hiss(l), t0, g * .6)
def glug(t0, l, g=.12):
    for q in range(int(l * 6)): add(S, slide(220, 140, .12), t0 + q / 6, g * .5); add(S, splash(.15), t0 + q / 6, g * .4)
def zapS(t0, g=.25, l=.22):  # electric zap crackle
    n = int(l * SR); tt = np.arange(n) / SR; x = rng.normal(0, 1, n) * (rng.random(n) > .55)
    x = x * np.exp(-tt / .07) + np.sign(np.sin(2 * np.pi * 120 * tt)) * .3 * np.exp(-tt / .05)
    add(S, x, t0, g); add(S, slide(2400, 600, .12), t0, g * .25)
def yelp(t0, g=.06): add(S, slide(500, 1100, .18), t0, g)
def click(t0, g=.2): add(S, knock(2200), t0, g); add(S, clink(3200), t0 + .01, g * .4)
def tapeS(t0, l=.3, g=.1):  # tape pulled off the roll: a sticky screech
    n = int(l * SR); tt = np.arange(n) / SR; x = rng.normal(0, 1, n); k = np.convolve(x, np.ones(3) / 3, 'same')
    add(S, (x - k) * (1 + np.sign(np.sin(2 * np.pi * 90 * tt))) * .6 * np.minimum(tt / .02, 1) * np.minimum((l - tt) / .05, 1), t0, g); add(S, slide(1600, 2300, l), t0, g * .08)
def rip(t0, g=.2): tapeS(t0, .12, g * .8); add(S, puff(.08), t0 + .1, g); add(S, knock(900), t0 + .12, g * .5)
def spinR(t0, l, g=.05):  # roll spinning in fingers: soft ticks
    for q in range(int(l * 12)): add(S, knock(600 + (q % 3) * 90), t0 + q / 12, g)
def hicS(t0, g=.12):  # a hiccup: short throaty blip
    n = int(.11 * SR); tt = np.arange(n) / SR; add(S, np.sin(2 * np.pi * (260 * tt + 900 * tt * tt)) * env(n, .003, .03), t0, g); add(S, puff(.05), t0, g * .3)
def hics(t0, l, per, g=.1, off=0):
    k = 0
    while True:
        tt = k * per - off
        if tt >= l: break
        if tt >= 0: hicS(t0 + tt, g)
        k += 1
def booS(t0, g=.22):  # a scare: whoosh + bright hit
    add(S, whoosh(.25), t0 - .12, g * .6); add(S, bang(1), t0, g * .8); add(S, slide(900, 400, .25), t0, g * .25)
def boing(t0, g=.15): add(S, slide(220, 880, .18), t0, g); add(S, slide(880, 600, .3), t0 + .18, g * .6)
def ringS(t0, l, g=.06):  # alarm clock bell: fast metallic trill
    for q in range(int(l * 24)): add(S, clink(2600 + (q % 2) * 300), t0 + q / 24, g)
def snooze(t0, g=.2): add(S, knock(300), t0, g); add(S, slide(600, 300, .12), t0, g * .2)
def knocks(t0, n=3, gap=.14, g=.3):
    for k in range(n): add(S, knock(150), t0 + k * gap, g)
def engine(t0, l, g=.05): add(S, rumble(l), t0, g); add(S, buzz(l, 70), t0, g * .5)
def roll(t0, l, g=.05):  # bin wheels rolling on the sidewalk
    add(S, rollr(l), t0, g)
def lidS(t0, g=.2): add(S, knock(120), t0, g); add(S, thump(), t0, g * .6)
def horn(t0, l=.35, g=.05): add(S, buzz(l, 220), t0, g); add(S, buzz(l, 277), t0, g * .7)
def ripS(t0, g=.25): add(S, puff(.12), t0, g); tapeS(t0, .2, g * .6)
def chitter(t0, l, g=.04):
    for q in range(int(l * 12)): add(S, beep(.03, 2200 + (q * 37) % 700), t0 + q / 12, g)
def mosqS(t0, l, g=.04):  # mosquito whine: thin wavering tone
    n = int(l * SR); tt = np.arange(n) / SR; f = 620 + 60 * np.sin(2 * np.pi * 5 * tt) + 30 * np.sin(2 * np.pi * 13 * tt)
    ph = 2 * np.pi * np.cumsum(f) / SR; add(S, (np.sin(ph) + .3 * np.sin(2 * ph)) * np.minimum(tt / .08, 1) * np.minimum((l - tt) / .08, 1), t0, g)
def slapS(t0, g=.3): add(S, puff(.06), t0, g); add(S, knock(220), t0, g * .8)
def hailS(t0, l, g=.06):
    r2 = np.random.default_rng(3)
    for q in range(int(l * 22)): add(S, knock(500 + r2.integers(0, 600)), t0 + q / 22 + r2.random() * .03, g * (.5 + r2.random() * .5))
def whirr(t0, l, g=.04): add(S, buzz(l, 95), t0, g); add(S, buzz(l, 190), t0, g * .4)
def phoneB(t0, l, g=.07):  # phone vibrating
    k = 0
    while k * .5 < l:
        add(S, buzz(.3, 150), t0 + k * .5, g); k += 1
mosqS(at('A', .35), dur('A') * .65, .05)
add(S, ding(2600), at('A2', 0), .04)
mosqS(at('B', 0), dur('B'), .04); slapS(at('B', .3), .28); slapS(at('B', .68), .35)
for k in range(12): add(S, pop(.4), at('C', 0) + .05 + k * dur('C') * .06, .06)
mosqS(at('D', .25), dur('D') * .5, .035); add(S, ding(2200), at('D', .55), .08)
add(S, crowd(dur('E') * .9), at('E', .05), .03); mosqS(at('E', 0), dur('E'), .02); rise(at('E', .5), .5, .04)
add(S, ding(1800), at('E2', 0), .06); ripS(at('E2', .35), .2); tapeS(at('E2', .68), .3, .08)
add(S, puff(.2), at('G', .1), .08); add(S, ding(2600), at('G', .5), .1); rise(at('G', .55), .5, .05)
bells(at('H', .05), 5, .06); add(S, thump(), at('H', .55), .2); add(S, ding(2600), at('H', .78), .12)
for k in range(14): add(S, knock(260 + (k % 3) * 40), at('I', 0) + .05 + k * dur('I') * .75 / 14, .1)
hailS(at('J', 0), dur('J'), .07); gust(at('J', 0), dur('J'), .08)
gust(at('J2', 0), dur('J2'), .06); mosqS(at('J2', .2), dur('J2') * .8, .06); mosqS(at('J2', .4), dur('J2') * .6, .04)
add(S, ding(2200), at('K', .1), .08)
for k in range(3): add(S, thump(), at('K', .3) + k * .4 + .3, .15); add(S, ding(2400 + k * 200), at('K', .3) + k * .4 + .35, .06)
add(S, whoosh(.3), at('K2', .28), .1); add(S, thump(), at('K2', .58), .25); bells(at('K2', .8), 3, .06)
add(S, pop(1), at('M', .25), .1); sprinkle(at('M', .3), .6, .05); mosqS(at('M', .55), dur('M') * .35, .04); boing(at('M', .62), .08)
add(S, thump(), at('M2', .28), .3); add(S, thump(), at('M2', .5), .45)
whirr(at('N', 0), dur('N'), .05)
whirr(at('N2', 0), dur('N2'), .05)
for k in range(int(dur('N2') * .55 / .32)): add(S, zap(.12), at('N2', 0) + k * .32, .12)
add(S, zap(.45), at('N2', .55), .35); add(S, crowd(dur('N2') * .4), at('N2', .6), .05)
steps2(at('O', 0), dur('O') * .7, 4.5, .04)
add(S, crowd(dur('Q') * .8), at('Q', .1), .04)
phoneB(at('R', .2), dur('R') * .8, .05)
phoneB(at('S', 0), dur('S') + dur('S2') * .3, .07); sw = sc['S2']['start']
for k in range(5): add(S, ding(2400 + k * 150), sw + k * dur('S2') / 5, .08)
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
