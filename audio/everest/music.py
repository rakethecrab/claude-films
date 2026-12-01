# ON THE RIDGE score (trial rules: sound design first): NO music for the first 38 s (static, wind, heartbeat carry it),
# a pulse through the sinking, the one silence before "Nobody else made it", hope on the hook and the rain,
# it cuts out and the static returns (the loop). D-flat major pad, 64 BPM.
#
import json
import os
import numpy as np
from dsp import SR, ns, place, pan, lp, hp, bp, fades, tt, curve, colored, phase
import instruments as I
import marks as tagmarks

M = I.m2f
BPM = 64
BEAT = 60 / BPM
TAU = 2 * np.pi


def word_at(sent_tag, word, which="s"):
    """time of a word inside a tagged sentence (so the hits land ON the words, not near them)"""
    d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "voice", "everest", "words.json")))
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
    S, T = tagmarks.load("everest")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(131)
    N = ns(dur) + SR * 3
    out = np.zeros((2, N))
    t_still = word_at("still", "everest")
    t_pay, t_name = s("payoff"), s("name")
    Db, Gb, Bbm, Ab = [37, 44, 49, 53], [42, 49, 54, 58], [34, 46, 49, 53], [44, 51, 56, 60]
    t = t_pay
    k = 0
    while t < t_name:
        ch = [Db, Gb, Bbm, Ab][k % 4]
        place(out, I.pad([M(n + 12) for n in ch[1:]], 4 * BEAT, vel=0.5, r=r, att=0.8, rel=0.8, warm=1300, detune=8), t)
        place(out, np.stack([sub(M(ch[0]), 4 * BEAT, 0.45, r)] * 2), t)
        t += 4 * BEAT
        k += 1
    for th, v in ((t_still, 0.85),):
        place(out, np.stack([boom(v, r, dur=3.0)] * 2), th)
    out = out[:, : ns(dur)]
    Nn = out.shape[1]
    g = curve(Nn, [(0, 1.0), (t_pay, 1.0), (t_pay + 1.2, 1.0), (t_name - 0.06, 1.0), (t_name, 0.0), (dur, 0.0)])
    fadein = curve(Nn, [(0, 1.0), (t_pay - 0.01, 0.0), (t_pay + 1.5, 1.0), (dur, 1.0)])
    pre = (np.arange(Nn) / SR) < t_pay
    fadein = np.where(pre, 1.0, fadein)
    return out * (g * fadein)[None, :]


def ambience(marks, dur):
    """the wind on the ridge (rising at night, dropping at sunrise), total silence before the quote, the kitchen hum"""
    S, T = tagmarks.load("everest")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(132)
    n = ns(dur)
    tt_ = np.arange(n) / SR
    wind = np.stack([bp(colored(n, r, 0.9), 150, 3000, 2) * (0.6 + 0.4 * np.sin(TAU * 0.21 * tt_)), bp(colored(n, r, 0.9), 150, 3000, 2) * (0.6 + 0.4 * np.cos(TAU * 0.17 * tt_))])
    howl = np.stack([bp(colored(n, r, 0.5), 500, 1400, 4) * (0.5 + 0.5 * np.sin(TAU * 0.4 * tt_)) * 1.6] * 2)
    room = np.stack([bp(colored(n, r, 0.6), 200, 2500, 2) * 0.4] * 2)
    lvl = curve(n, [(0, 0.5), (s("radio"), 1.0), (s("stop") - 0.1, 1.0), (s("stop") + 0.3, 0.0), (s("fade") - 0.1, 0.0), (s("fade") + 0.3, 0.8), (s("night"), 1.0),
                    (s("family") - 0.2, 1.6), (s("family"), 0.0), (s("sunrise") - 0.1, 0.0), (s("sunrise") + 0.2, 0.5), (s("four") + 1.5, 0.25), (s("look") - 0.1, 0.25),
                    (s("look") + 0.2, 0.0), (s("payoff") - 0.1, 0.0), (s("payoff") + 0.8, 0.3), (s("name"), 0.3), (s("before"), 0.8), (dur, 0.8)])[None, :]
    hl = curve(n, [(0, 0.0), (s("night"), 0.0), (s("night") + 0.5, 1.0), (s("family") - 0.1, 1.0), (s("family"), 0.0), (dur, 0.0)])[None, :]
    rm = curve(n, [(0, 0.0), (s("family"), 0.0), (s("family") + 0.05, 1.0), (s("sunrise") - 0.1, 1.0), (s("sunrise"), 0.0), (dur, 0.0)])[None, :]
    return wind * lvl + howl * hl + room * rm
