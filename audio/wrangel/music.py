# ALONE ON WRANGEL ISLAND score (v4 rules): G minor, 72 BPM half-time, a LOOP (no fade: the last bar runs
# a pulse through the sinking, the one silence before "Nobody else made it", hope on the hook and the rain,
# Ambience: Arctic wind, the tent.
#
import json
import os
import numpy as np
from dsp import SR, ns, place, pan, lp, hp, bp, fades, tt, curve, colored, phase
import instruments as I
import marks as tagmarks

M = I.m2f
BPM = 72
BEAT = 60 / BPM
TAU = 2 * np.pi


def word_at(sent_tag, word, which="s"):
    """time of a word inside a tagged sentence (so the hits land ON the words, not near them)"""
    d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "voice", "wrangel", "words.json")))
    sid = next(x["id"] for x in d["sentences"] if x.get("tag") == sent_tag)
    w = next(x for x in d["words"] if x["sent"] == sid and x["w"].strip('".,!?').lower() == word)
    return w[which]


def sub(f, dur, vel, r):
    t = tt(dur)
    # sine sub + 2nd/3rd harmonics so phone speakers still hear the bass line
    y = np.sin(TAU * f * t) + 0.35 * np.sin(2 * TAU * f * t) + 0.18 * np.sin(3 * TAU * f * t)
    y = np.tanh(1.4 * y) * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.15)
    return y * vel


def kick(vel, r):
    t = tt(0.5)
    f = 45 + 80 * np.exp(-t / 0.035)
    y = np.sin(phase(f)) * np.exp(-t / 0.22) + hp(r.standard_normal(len(t)), 3000) * np.exp(-t / 0.002) * 0.25
    return fades(y * vel, 0.0005, 0.05)


def hat(vel, r, open_=False):
    t = tt(0.25 if open_ else 0.07)
    y = hp(r.standard_normal(len(t)), 7000, 4) * np.exp(-t / (0.06 if open_ else 0.014))
    return y * vel


def clap(vel, r):
    t = tt(0.3)
    nz = bp(r.standard_normal(len(t)), 900, 4000, 2)
    env = sum(np.exp(-np.maximum(t - d, 0) / 0.012) * (t >= d) for d in (0, 0.011, 0.023)) + 0.6 * np.exp(-t / 0.09)
    return nz * env * vel * 0.5


def boom(vel, r, dur=2.2):
    """a sub boom for story hits: pitch-dropping sine + a dark noise thump"""
    t = tt(dur)
    f = 32 + 60 * np.exp(-t / 0.18)
    y = np.sin(phase(f)) * np.exp(-t / 0.7) + lp(r.standard_normal(len(t)), 180, 2) * np.exp(-t / 0.12) * 0.8
    # a low-mid knock (120-250 Hz) on top, so the hit is felt on a phone too
    y += bp(r.standard_normal(len(t)), 110, 260, 2) * np.exp(-t / 0.06) * 1.2 + np.sin(phase(2 * f)) * np.exp(-t / 0.25) * 0.5
    return fades(np.tanh(1.6 * y) * vel, 0.001, 0.2)


def riser(dur, r):
    t = tt(dur)
    u = t / dur
    nz = bp(colored(len(t), r, 0.3), 800, 9000, 2) * u ** 2.5
    tone = np.sin(phase(110 * 2 ** (2.5 * u))) * u ** 3 * 0.4
    return (nz * 0.6 + tone)





def build(marks, dur):
    S, T = tagmarks.load("wrangel")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(121)
    N = ns(dur) + SR * 3
    out = np.zeros((2, N))
    t_last, t_left, t_sew, t_learn, t_bear = s("last"), s("left"), s("sew"), s("learn"), s("bear")
    t_platform, t_summer, t_ship, t_name, t_loop = s("platform"), s("summer"), s("ship"), s("name"), s("loop")
    t_ice_e = T["ice"]["e"]
    t_scurvy = word_at("last", "scurvy")
    Gm, Eb, Cm, D, Bb, F = [43, 50, 55, 58], [39, 46, 51, 55], [36, 43, 48, 51], [38, 45, 50, 54], [34, 46, 50, 53], [41, 48, 53, 57]

    def chord_at(t):
        k = int(t // (8 * BEAT))
        if t_ship <= t < t_loop:
            return [Bb, F, Eb, F][k % 4]
        return [Gm, Eb, Cm, D][k % 4]

    def silent(t):
        return t_ice_e + 0.05 <= t < t_ship

    t = 0.0
    while t < dur:
        ch = chord_at(t)
        warm = 1500 if t_ship <= t < t_loop else 900
        if not silent(t):
            place(out, I.pad([M(n + 12) for n in ch[1:]], 8 * BEAT, vel=0.42, r=r, att=0.6, rel=1.0, warm=warm, detune=9), t)
        t += 8 * BEAT
    t = 0.0
    while t < dur:
        if not silent(t):
            place(out, np.stack([sub(M(chord_at(t)[0]), 2 * BEAT + 0.05, 0.5, r)] * 2), t)
        t += 2 * BEAT
    for a, b, vel in ((t_learn, t_bear - 0.3, 0.4), (t_ship, t_loop, 0.48)):
        t, i = a, 0
        while t < b:
            ch = chord_at(t)
            n = [ch[2] + 12, ch[3] + 12, ch[1] + 24, ch[3] + 12][i % 4]
            place(out, pan(I.pluck(M(n), vel=vel, r=r, dur=1.4, bright=0.35), -0.4 if i % 2 else 0.4), t)
            t += BEAT * (1.5 if i % 2 else 0.5)
            i += 1

    def drums(a, b, kick_v, hat_v, clap_v, every=4):
        t, k = a, 0
        while t < b:
            if not silent(t):
                if k % every == 0:
                    place(out, np.stack([kick(kick_v, r)] * 2), t)
                if k % 4 == 2 and clap_v:
                    place(out, pan(clap(clap_v, r), 0.1), t)
                for h in (0, 0.58):
                    th = t + h * BEAT
                    if th < b and not silent(th) and hat_v:
                        place(out, pan(hat(hat_v * (1 if h == 0 else 0.7), r), 0.5 if h else -0.5), th)
            t += BEAT
            k += 1

    drums(0.0, t_last - 0.05, 0.6, 0.0, 0.0, every=2)
    drums(t_last, t_left, 0.45, 0.0, 0.0, every=2)
    drums(t_left, t_learn, 0.45, 0.08, 0.0)
    drums(t_learn, t_bear, 0.55, 0.12, 0.14)
    drums(t_bear, t_summer, 0.65, 0.12, 0.0, every=1)
    drums(t_summer, t_ice_e, 0.5, 0.08, 0.0)
    drums(t_ship + 0.3, t_loop, 0.45, 0.08, 0.12)
    drums(t_loop, dur, 0.6, 0.0, 0.0, every=2)
    for th, v in ((0.05, 0.7), (t_scurvy, 0.6), (t_bear + 0.4, 0.7), (t_ship, 0.6), (t_loop, 0.5)):
        place(out, np.stack([boom(v, r)] * 2), th)
    rs = riser(max(0.6, t_ice_e - t_summer), r)
    place(out, np.stack([rs, rs]), t_summer)
    out += np.stack([bp(colored(N, r, 0.4), 3000, 11000, 2), bp(colored(N, r, 0.4), 3000, 11000, 2)]) * 0.05
    out = out[:, : ns(dur)]
    Nn = out.shape[1]
    g = curve(Nn, [(0, 1.0), (t_ice_e + 0.03, 1.0), (t_ice_e + 0.06, 0.0), (t_ship - 0.01, 0.0), (t_ship, 1.0), (dur, 1.0)])
    return out * g[None, :]


def ambience(marks, dur):
    """Arctic wind (always: it bridges the loop), quieter in the tent"""
    S, T = tagmarks.load("wrangel")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(122)
    n = ns(dur)
    tt_ = np.arange(n) / SR
    wind = np.stack([bp(colored(n, r, 0.9), 150, 2500, 2) * (0.6 + 0.4 * np.sin(TAU * 0.13 * tt_)), bp(colored(n, r, 0.9), 150, 2500, 2) * (0.6 + 0.4 * np.cos(TAU * 0.11 * tt_))])

    def gate(spans):
        pts = [(0, 0.0)]
        for a, b in spans:
            pts += [(max(0, a - 0.2), 0.0), (a + 0.05, 1.0), (b - 0.05, 1.0), (b + 0.2, 0.0)]
        pts.append((dur, 0.0))
        return curve(n, sorted(pts))[None, :]

    return wind * (1 - 0.7 * gate([(s("last"), s("left")), (s("name"), s("loop"))]))
