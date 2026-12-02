# 21 DAYS score (trial rules: sound design first): no music until "Your dad is alive" (warm, G major), cut at the
# a pulse through the sinking, the one silence before "Nobody else made it", hope on the hook and the rain,
#
#
import json
import os
import numpy as np
from dsp import SR, ns, place, pan, lp, hp, bp, fades, tt, curve, colored, phase
import instruments as I
import marks as tagmarks

M = I.m2f
BPM = 66
BEAT = 60 / BPM
TAU = 2 * np.pi


def word_at(sent_tag, word, which="s"):
    """time of a word inside a tagged sentence (so the hits land ON the words, not near them)"""
    d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "voice", "martunis", "words.json")))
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
    S, T = tagmarks.load("martunis")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(161)
    N = ns(dur) + SR * 3
    out = np.zeros((2, N))
    t_dad, t_loop = s("dad"), s("loop")
    place(out, np.stack([boom(0.85, r, dur=3.0)] * 2), word_at("sea", "sea"))
    G, C, Em, D = [31, 43, 47, 50], [36, 43, 48, 52], [40, 47, 52, 55], [38, 45, 50, 54]
    t, k = t_dad, 0
    while t < t_loop:
        ch = [G, C, Em, D][k % 4]
        place(out, I.pad([M(n_ + 12) for n_ in ch[1:]], 3 * BEAT, vel=0.5, r=r, att=0.3, rel=0.4, warm=1400, detune=8), t)
        place(out, np.stack([sub(M(ch[0]), 3 * BEAT, 0.4, r)] * 2), t)
        i = 0
        while i < 3:
            place(out, pan(I.pluck(M(ch[2] + 12 + (i % 2) * 7), vel=0.4, r=r, dur=1.2, bright=0.35), -0.3 if i % 2 else 0.3), t + i * BEAT)
            i += 1
        t += 3 * BEAT
        k += 1
    out = out[:, : ns(dur)]
    Nn = out.shape[1]
    tsec = np.arange(Nn) / SR
    return out * np.where(tsec >= t_loop - 0.02, 0.0, 1.0)[None, :]


def ambience(marks, dur):
    """the swamp (frogs, insects, water), the street (kids, birds), the stadium (a soft crowd)"""
    S, T = tagmarks.load("martunis")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(162)
    n = ns(dur)
    tt_ = np.arange(n) / SR
    ins = bp(colored(n, r, 0.2), 3800, 7000, 2) * (0.5 + 0.5 * np.abs(np.sin(TAU * 13 * tt_)))
    swamp = np.stack([ins, np.roll(ins, 900)]) * 0.45
    for k in range(int(dur / 0.9)):
        a = ns(k * 0.9 + r.uniform(0, 0.6))
        t2 = np.arange(ns(0.12)) / SR
        frog = np.sin(TAU * 220 * t2) * (np.sin(TAU * 30 * t2) > 0) * np.sin(np.pi * t2 / 0.12) * 0.3
        if a + len(frog) < n:
            swamp[k % 2, a:a + len(frog)] += frog
    crowd = np.stack([bp(colored(n, r, 0.6), 300, 3000, 2) * 0.6] * 2)
    sw = curve(n, [(0, 1.0), (s("shirt") - 0.1, 1.0), (s("shirt"), 0.0), (s("nocome") - 0.1, 0.0), (s("nocome"), 1.0), (s("ronaldo") - 0.1, 1.0), (s("ronaldo"), 0.0),
                   (s("loop") - 0.1, 0.0), (s("loop"), 1.0), (dur, 1.0)])[None, :]
    cw = curve(n, [(0, 0.0), (s("ronaldo"), 0.0), (s("ronaldo") + 0.2, 1.0), (s("loop") - 0.1, 1.0), (s("loop"), 0.0), (dur, 0.0)])[None, :]
    return swamp * sw + crowd * cw
