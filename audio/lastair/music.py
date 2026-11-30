# LAST BREATH score (v4 rules): D minor, 76 BPM half-time, sections keyed to the story tags. The pulse never
# stops through the setup; after the snap the music goes UNDERWATER (low-passed) until he wakes; a riser cut dead into
# the one silence before "Then Duncan Allcock"; booms on the snap, the darkness, empty, "moving", "up", "Morag"; D MAJOR
# for the payoff. Ambience: ship (wind, waves), the deep (rumble), the bridge, the kitchen (rain), the bell (hum).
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
    d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "voice", "lastair", "words.json")))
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
    S, T = tagmarks.load("lastair")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(81)
    N = ns(dur) + SR * 3
    out = np.zeros((2, N))
    t_back, t_failed = s("backstory"), word_at("drift", "failed")
    t_snap = word_at("snap", "snapped")
    t_dark = word_at("black", "darkness")
    t_morag, t_quote = s("morag"), s("quote")
    t_empty = word_at("empty", "empty")
    t_wait, t_robot, t_moving = s("wait"), s("robot"), word_at("robot", "moving")
    t_dave, t_reach, t_reach_e = s("dave"), s("reach"), T["reach"]["e"]
    t_grab, t_up = s("grab"), word_at("wake", "up")
    t_why, t_pay = s("why"), s("payoff")
    t_morag2 = word_at("married", "morag")
    Dm, Bb, Gm, A = [38, 45, 50, 53], [34, 46, 50, 53], [31, 43, 46, 50], [33, 45, 49, 52]
    F, C = [29, 41, 45, 48], [36, 43, 48, 52]
    D, G, Bm = [38, 45, 50, 54], [31, 43, 47, 50], [35, 47, 50, 54]

    def chord_at(t):
        k = int(t // (8 * BEAT))
        if t >= t_pay:
            return [D, G, Bm, A][k % 4]
        if t_up <= t < t_pay:
            return [Bb, F, C, F][k % 4]
        if t_morag <= t < t_quote + 1.0:
            return [F, C][k % 2]
        if t_failed <= t < t_up:
            return [Dm, Bb, Gm, A][k % 4]
        return [Dm, Bb, F, C][k % 4]

    def silent(t):
        return t_reach_e + 0.05 <= t < t_grab

    t = 0.0
    while t < dur:
        ch = chord_at(t)
        warm = 1500 if (t_back <= t < t_failed or t >= t_up or t_morag <= t < t_quote) else 900
        if not silent(t):
            place(out, I.pad([M(n + 12) for n in ch[1:]], 8 * BEAT, vel=0.42, r=r, att=0.6, rel=1.0, warm=warm, detune=9), t)
        t += 8 * BEAT
    t = 0.0
    while t < dur:
        if not silent(t):
            place(out, np.stack([sub(M(chord_at(t)[0]), 2 * BEAT + 0.05, 0.5, r)] * 2), t)
        t += 2 * BEAT
    # plucks: the setup on the ship, Morag at home, the payoff
    for a, b, vel in ((t_back, t_failed, 0.42), (t_morag, t_quote + 0.9, 0.38), (t_pay, dur, 0.5)):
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

    drums(0.0, t_back - 0.05, 0.6, 0.0, 0.0, every=2)             # the cold open: a heartbeat kick
    drums(t_back, t_failed, 0.45, 0.08, 0.0)                      # the job keeps a pulse
    drums(t_failed, t_snap, 0.55, 0.12, 0.15, every=2)            # the drift: tension
    drums(t_snap, t_morag, 0.6, 0.1, 0.0, every=1)                # his heart on the tank
    drums(t_quote + 0.9, t_empty, 0.5, 0.0, 0.0, every=1)
    drums(t_wait, t_dave, 0.45, 0.08, 0.0, every=2)               # waiting, the clock
    drums(t_dave, t_reach_e, 0.8, 0.16, 0.2, every=1)             # Dave goes back down
    drums(t_why, t_pay, 0.35, 0.07, 0.0)                          # the explainer ticks
    drums(t_pay + 0.3, dur - 0.6, 0.45, 0.08, 0.12)               # diving again, the wedding
    for th, v in ((0.05, 0.7), (t_snap, 0.75), (t_dark, 0.55), (t_empty, 0.7), (t_moving, 0.55), (t_up, 0.6), (t_morag2, 0.7)):
        place(out, np.stack([boom(v, r)] * 2), th)
    rs = riser(2.4, r)
    place(out, np.stack([rs, rs]), 0.15)
    rs2 = riser(max(0.6, t_reach_e - t_reach + 0.05), r)
    place(out, np.stack([rs2 * 1.5, rs2 * 1.5]), t_reach)
    out += np.stack([bp(colored(N, r, 0.4), 3000, 11000, 2), bp(colored(N, r, 0.4), 3000, 11000, 2)]) * 0.05
    out = out[:, : ns(dur)]
    Nn = out.shape[1]
    # underwater: from the snap to his waking up the music is muffled (deeper after "empty"), Morag's home is clear
    muff = lp(out, 550, 2)
    w = curve(Nn, [(0, 0.0), (t_snap, 0.0), (t_snap + 0.05, 0.6), (t_morag - 0.1, 0.6), (t_morag, 0.0), (t_quote - 0.1, 0.0), (t_quote, 0.7),
                   (t_empty, 0.7), (t_empty + 0.1, 0.9), (t_wait - 0.1, 0.9), (t_wait, 0.3), (t_robot - 0.1, 0.3), (t_robot, 0.8), (t_dave, 0.6),
                   (t_reach, 0.2), (t_up, 0.2), (t_up + 0.05, 0.0), (dur, 0.0)])[None, :]
    out = out * (1 - w) + muff * w * 1.25
    g = curve(Nn, [(0, 1.0), (t_back - 0.06, 1.0), (t_back - 0.04, 0.15), (t_back + 0.25, 1.0), (dur, 1.0)])
    g *= curve(Nn, [(0, 1.0), (t_snap - 0.33, 1.0), (t_snap - 0.3, 0.1), (t_snap - 0.01, 0.1), (t_snap, 1.0), (dur, 1.0)])
    g *= curve(Nn, [(0, 1.0), (t_reach_e + 0.03, 1.0), (t_reach_e + 0.06, 0.0), (t_grab - 0.01, 0.0), (t_grab, 1.0), (dur, 1.0)])
    out = out * g[None, :]
    out[:, -ns(0.5):] *= np.linspace(1, 0, ns(0.5))[None, :]
    return out


def ambience(marks, dur):
    """the ship (wind, waves), the deep (a low rumble with distant creaks), the bridge (room tone), the kitchen
    (rain on the window), the bell (an electric hum), the deck and the wedding (open air)"""
    S, T = tagmarks.load("lastair")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(82)
    n = ns(dur)
    tt_ = np.arange(n) / SR
    deep = np.stack([lp(colored(n, r, 1.4), 220, 2) * 1.6, lp(colored(n, r, 1.4), 220, 2) * 1.6])
    waves = np.stack([bp(colored(n, r, 0.8), 200, 2500, 2) * (0.6 + 0.4 * np.sin(TAU * 0.25 * tt_))] * 2)
    room = np.stack([bp(colored(n, r, 0.6), 200, 3000, 2) * 0.5] * 2)
    rain = np.stack([bp(colored(n, r, 0.1), 2500, 9000, 2) * 0.6, bp(colored(n, r, 0.1), 2500, 9000, 2) * 0.6])
    hum = np.stack([(np.sin(TAU * 100 * tt_) * 0.3 + np.sin(TAU * 200 * tt_) * 0.15) * 0.4 + bp(colored(n, r, 0.6), 300, 2000, 2) * 0.3] * 2)
    air = np.stack([bp(colored(n, r, 0.5), 400, 6000, 2) * 0.5] * 2)

    def gate(spans):
        pts = [(0, 0.0)]
        for a, b in spans:
            pts += [(max(0, a - 0.2), 0.0), (a + 0.05, 1.0), (b - 0.05, 1.0), (b + 0.2, 0.0)]
        pts.append((dur, 0.0))
        return curve(n, sorted(pts))[None, :]

    return (deep * gate([(0, s("drift") + 2.0), (s("drift") + 2.0, s("morag")), (s("quote"), s("wait")), (s("robot"), s("reach"))])
            + waves * gate([(s("backstory"), s("backstory") + 1.6), (s("drift"), s("drift") + 2.0)])
            + room * gate([(s("wait"), s("robot"))])
            + rain * gate([(s("morag"), s("quote"))])
            + hum * gate([(s("reach"), s("why"))])
            + air * gate([(s("payoff"), dur)]))
