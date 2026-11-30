# LOST IN THE SAHARA score (v4 rules): F# minor, 76 BPM half-time, a LOOP (no fade at the end: the last bar runs
# a pulse through the sinking, the one silence before "Nobody else made it", hope on the hook and the rain,
# a lift (A major) from the nomads. Ambience: desert wind, the storm, the shrine.
#
import json
import os
import numpy as np
from dsp import SR, ns, place, pan, lp, hp, bp, fades, tt, curve, colored, phase
import instruments as I
import marks as tagmarks

M = I.m2f
BPM = 76
BEAT = 60 / BPM
TAU = 2 * np.pi


def word_at(sent_tag, word, which="s"):
    """time of a word inside a tagged sentence (so the hits land ON the words, not near them)"""
    d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "voice", "sahara", "words.json")))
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
    S, T = tagmarks.load("sahara")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(111)
    N = ns(dur) + SR * 3
    out = np.zeros((2, N))
    t_storm, t_stops, t_gone = s("storm"), s("stops"), word_at("stops", "gone")
    t_shrine, t_blood, t_plane, t_see = s("shrine"), word_at("blood", "blood"), s("plane"), word_at("nosee", "see")
    t_walk, t_puddle, t_goats, t_pay, t_alg, t_name, t_loop = s("walk"), s("puddle"), s("goats"), s("payoff"), word_at("algeria", "algeria"), s("name"), s("loop")
    t_milk_e = T["milk"]["e"]
    Fm, D, A, E_, Bm, Cs = [42, 49, 54, 57], [38, 45, 50, 54], [33, 45, 49, 52], [40, 47, 52, 56], [35, 47, 50, 54], [37, 49, 53, 56]

    def chord_at(t):
        k = int(t // (8 * BEAT))
        if t_goats <= t < t_loop:
            return [A, E_, D, E_][k % 4]
        return [Fm, D, Bm, Cs][k % 4]

    def silent(t):
        return t_milk_e + 0.05 <= t < t_pay

    t = 0.0
    while t < dur:
        ch = chord_at(t)
        warm = 1500 if t_goats <= t < t_loop else 900
        if not silent(t):
            place(out, I.pad([M(n + 12) for n in ch[1:]], 8 * BEAT, vel=0.42, r=r, att=0.6, rel=1.0, warm=warm, detune=9), t)
        t += 8 * BEAT
    t = 0.0
    while t < dur:
        if not silent(t):
            place(out, np.stack([sub(M(chord_at(t)[0]), 2 * BEAT + 0.05, 0.5, r)] * 2), t)
        t += 2 * BEAT
    for a, b, vel in ((t_goats, t_milk_e, 0.42), (t_name, t_loop, 0.45)):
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

    drums(0.0, t_storm - 0.05, 0.6, 0.0, 0.0, every=2)
    drums(t_storm, t_stops, 0.65, 0.16, 0.2, every=1)
    drums(t_stops, t_shrine, 0.5, 0.08, 0.0, every=2)
    drums(t_shrine, t_plane, 0.5, 0.0, 0.0, every=2)
    drums(t_plane, t_puddle, 0.55, 0.12, 0.14)
    drums(t_puddle, t_milk_e, 0.45, 0.08, 0.0)
    drums(t_pay, dur, 0.5, 0.1, 0.12)
    drums(t_loop, dur, 0.6, 0.0, 0.0, every=2)        # back to the opening heartbeat for the loop
    for th, v in ((0.05, 0.7), (t_gone, 0.6), (t_blood, 0.55), (t_see, 0.55), (t_pay, 0.6), (t_alg, 0.75)):
        place(out, np.stack([boom(v, r)] * 2), th)
    out += np.stack([bp(colored(N, r, 0.4), 3000, 11000, 2), bp(colored(N, r, 0.4), 3000, 11000, 2)]) * 0.05
    out = out[:, : ns(dur)]
    Nn = out.shape[1]
    g = curve(Nn, [(0, 1.0), (t_milk_e + 0.03, 1.0), (t_milk_e + 0.06, 0.0), (t_pay - 0.01, 0.0), (t_pay, 1.0), (dur, 1.0)])
    out = out * g[None, :]
    return out


def ambience(marks, dur):
    """desert wind (always: it also bridges the loop), the storm, the still shrine"""
    S, T = tagmarks.load("sahara")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(112)
    n = ns(dur)
    tt_ = np.arange(n) / SR
    wind = np.stack([bp(colored(n, r, 0.8), 200, 2500, 2) * (0.6 + 0.4 * np.sin(TAU * 0.15 * tt_)), bp(colored(n, r, 0.8), 200, 2500, 2) * (0.6 + 0.4 * np.cos(TAU * 0.13 * tt_))])
    storm = np.stack([bp(colored(n, r, 0.5), 300, 6000, 2) * 2.2, bp(colored(n, r, 0.5), 300, 6000, 2) * 2.2])

    def gate(spans):
        pts = [(0, 0.0)]
        for a, b in spans:
            pts += [(max(0, a - 0.2), 0.0), (a + 0.05, 1.0), (b - 0.05, 1.0), (b + 0.2, 0.0)]
        pts.append((dur, 0.0))
        return curve(n, sorted(pts))[None, :]

    g = np.ones(n)[None, :]
    return wind * g * (1 - 0.7 * gate([(s("bats"), s("plane"))])) + storm * gate([(s("storm") + 0.6, s("stops"))])
