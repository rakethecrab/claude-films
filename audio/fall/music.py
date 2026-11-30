# THE FALL score (v4 rules): E minor, 74 BPM half-time, sections keyed to the story tags. A riser through the fall cut
# dead on the landing; warm plucks in the cabin and the flashback; the one silence before "The seat next to you is empty";
# booms on the landing, "breaks", "empty", "maggots", "One"; E MAJOR for the payoff. Ambience: wind (the fall), cabin hum,
# the jungle (insects, birds), the stream, the river.
import json
import os
import numpy as np
from dsp import SR, ns, place, pan, lp, hp, bp, fades, tt, curve, colored, phase
import instruments as I
import marks as tagmarks

M = I.m2f
BPM = 74
BEAT = 60 / BPM
TAU = 2 * np.pi


def word_at(sent_tag, word, which="s"):
    """time of a word inside a tagged sentence (so the hits land ON the words, not near them)"""
    d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "voice", "fall", "words.json")))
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
    S, T = tagmarks.load("fall")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(91)
    N = ns(dur) + SR * 3
    out = np.zeros((2, N))
    t_land, t_back, t_storm = s("tease"), s("backstory"), s("storm")
    t_breaks = word_at("storm", "breaks")
    t_wake, t_sandal_e, t_grab = s("wake"), T["sandal"]["e"], s("grab")
    t_father, t_stream, t_planes = s("father"), s("stream"), s("planes")
    t_maggots, t_mw = s("maggots"), word_at("maggots", "maggots")
    t_day9, t_owners, t_pay = s("day9"), s("owners"), s("payoff")
    t_one, t_name = s("one"), s("name")
    Em, C, Am, B = [40, 47, 52, 55], [36, 43, 48, 52], [33, 45, 48, 52], [35, 47, 51, 54]
    G, D = [31, 43, 47, 50], [38, 45, 50, 54]
    E_, A, Cs = [40, 47, 52, 56], [33, 45, 49, 52], [37, 49, 52, 56]

    def chord_at(t):
        k = int(t // (8 * BEAT))
        if t >= t_one:
            return [E_, A, Cs, B][k % 4]
        if t_father <= t < t_stream or t_back <= t < t_storm:
            return [G, D, C, D][k % 4]
        if t_owners <= t < t_one:
            return [C, G][k % 2]
        return [Em, C, Am, B][k % 4]

    def silent(t):
        return t_sandal_e + 0.05 <= t < t_grab

    t = 0.0
    while t < dur:
        ch = chord_at(t)
        warm = 1500 if (t_back <= t < t_storm or t_father <= t < t_stream or t >= t_owners) else 900
        if not silent(t):
            place(out, I.pad([M(n + 12) for n in ch[1:]], 8 * BEAT, vel=0.42, r=r, att=0.6, rel=1.0, warm=warm, detune=9), t)
        t += 8 * BEAT
    t = 0.0
    while t < dur:
        if not silent(t):
            place(out, np.stack([sub(M(chord_at(t)[0]), 2 * BEAT + 0.05, 0.5, r)] * 2), t)
        t += 2 * BEAT
    for a, b, vel in ((t_back, t_storm, 0.42), (t_father, t_stream, 0.42), (t_one, dur, 0.5)):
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

    drums(t_land, t_back - 0.05, 0.6, 0.0, 0.0, every=2)          # the silent jungle: a heartbeat
    drums(t_back, t_storm, 0.45, 0.08, 0.0)                       # the flight keeps a pulse
    drums(t_storm, t_breaks, 0.6, 0.14, 0.18, every=1)
    drums(t_wake, t_sandal_e, 0.5, 0.08, 0.0, every=2)             # waking: a heartbeat
    drums(t_grab + 1.4, t_father, 0.4, 0.0, 0.0, every=2)
    drums(t_stream, t_pay, 0.5, 0.1, 0.12)                        # the walk
    drums(t_one + 0.3, dur - 0.6, 0.45, 0.08, 0.12)               # today
    for th, v in ((t_land, 0.8), (t_breaks, 0.7), (t_grab + 0.95, 0.5), (t_mw, 0.55), (t_one, 0.75)):
        place(out, np.stack([boom(v, r)] * 2), th)
    rs = riser(max(0.8, t_land - 0.05), r)
    place(out, np.stack([rs * 1.3, rs * 1.3]), 0.0)
    out += np.stack([bp(colored(N, r, 0.4), 3000, 11000, 2), bp(colored(N, r, 0.4), 3000, 11000, 2)]) * 0.05
    out = out[:, : ns(dur)]
    Nn = out.shape[1]
    g = curve(Nn, [(0, 1.0), (t_land - 0.03, 1.0), (t_land - 0.01, 0.0), (t_land, 1.0), (dur, 1.0)])
    g *= curve(Nn, [(0, 1.0), (t_sandal_e + 0.03, 1.0), (t_sandal_e + 0.06, 0.0), (t_grab - 0.01, 0.0), (t_grab, 1.0), (dur, 1.0)])
    out = out * g[None, :]
    out[:, -ns(0.5):] *= np.linspace(1, 0, ns(0.5))[None, :]
    return out


def ambience(marks, dur):
    """wind in the fall, the cabin hum, the jungle (insects + birds), the stream, the river"""
    S, T = tagmarks.load("fall")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(92)
    n = ns(dur)
    tt_ = np.arange(n) / SR
    wind = np.stack([bp(colored(n, r, 0.8), 200, 3000, 2), bp(colored(n, r, 0.8), 200, 3000, 2)]) * 1.2
    cabin = np.stack([lp(colored(n, r, 1.2), 300, 2) + np.sin(TAU * 120 * tt_) * 0.05] * 2)
    ins = bp(colored(n, r, 0.2), 3800, 7000, 2) * (0.5 + 0.5 * np.abs(np.sin(TAU * 13 * tt_)))
    jungle = np.stack([ins, np.roll(ins, 1200)]) * 0.5
    for k in range(int(dur / 1.7)):
        a = ns(k * 1.7 + r.uniform(0, 1.2))
        t2 = np.arange(ns(0.18)) / SR
        ch = np.sin(TAU * (2400 + 900 * np.sin(TAU * 9 * t2)) * t2) * np.sin(np.pi * t2 / 0.18) * 0.25
        if a + len(ch) < n:
            jungle[k % 2, a:a + len(ch)] += ch
    water = np.stack([bp(colored(n, r, 0.3), 500, 6000, 2) * 0.6, bp(colored(n, r, 0.3), 500, 6000, 2) * 0.6])

    def gate(spans):
        pts = [(0, 0.0)]
        for a, b in spans:
            pts += [(max(0, a - 0.2), 0.0), (a + 0.05, 1.0), (b - 0.05, 1.0), (b + 0.2, 0.0)]
        pts.append((dur, 0.0))
        return curve(n, sorted(pts))[None, :]

    return (wind * gate([(0, s("tease"))])
            + cabin * gate([(s("backstory"), s("wake"))])
            + jungle * gate([(s("tease"), s("backstory")), (s("wake"), s("payoff")), (s("name"), dur)])
            + water * gate([(s("father"), s("planes")), (s("day9"), s("pour"))]))
