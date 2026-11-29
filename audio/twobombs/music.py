# THE SECOND BOMB score (v4 rules): C minor, 72 BPM half-time, sections keyed to the story tags. The pulse never
# stops through the setup (retention rule); drop-outs before both flashes; a riser cut dead into the one silence after
# "mad"; the flash itself is the blast SFX; a warm lift when his family is alive; C MAJOR for 2009. Ambience: cicadas
# (August morning), fire/wind after, night shelter, office room tone.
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
    d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "voice", "twobombs", "words.json")))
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
    S, T = tagmarks.load("twobombs")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(72)
    N = ns(dur) + SR * 3
    out = np.zeros((2, N))
    t_back, t_flash_w = s("backstory"), word_at("flash", "white")
    t_train, t_work = s("train"), s("work")
    t_mad_e = T["reach"]["e"]
    t_white2 = word_at("grab", "white")
    t_why, t_run, t_alive, t_sick, t_pay = s("why"), s("run"), s("alive"), s("sick"), s("payoff")
    t_notmad = word_at("notmad", "mad")
    t_naga = word_at("train", "nagasaki")
    Cm, Ab, Fm, G = [36, 43, 48, 51], [32, 44, 48, 51], [29, 41, 44, 48], [31, 43, 47, 50]
    Eb, Bb = [39, 46, 51, 55], [34, 46, 50, 53]
    C, F, Am = [36, 43, 48, 52], [29, 41, 45, 48], [33, 45, 48, 52]

    def chord_at(t):
        k = int(t // (8 * BEAT))
        if t >= t_pay:
            return [C, F, Am, G][k % 4]
        if t_alive <= t < t_sick:
            return [Ab, Eb][k % 2]
        if t_back <= t < t_flash_w:
            return [Ab, Eb, Bb, Cm][k % 4]
        return [Cm, Ab, Fm, G][k % 4]

    def silent(t):
        return (t_flash_w - 0.4 <= t < t_flash_w) or (t_mad_e + 0.05 <= t < t_white2)

    # pad (dark, wide), brighter in the warm sections
    t = 0.0
    while t < dur:
        ch = chord_at(t)
        warm = 1500 if (t_back <= t < t_flash_w or t >= t_pay or t_alive <= t < t_sick) else 900
        if not silent(t):
            place(out, I.pad([M(n + 12) for n in ch[1:]], 8 * BEAT, vel=0.42, r=r, att=0.6, rel=1.0, warm=warm, detune=9), t)
        t += 8 * BEAT
    # sub bass, long notes on the root
    t = 0.0
    while t < dur:
        if not silent(t):
            place(out, np.stack([sub(M(chord_at(t)[0]), 2 * BEAT + 0.05, 0.5, r)] * 2), t)
        t += 2 * BEAT
    # plucks: the morning in Hiroshima, the family, 2009 (half-note figures, never a ticking box)
    for a, b, vel in ((t_back, t_flash_w - 0.4, 0.45), (t_alive, t_sick, 0.4), (t_pay, dur, 0.5)):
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
                    if th < b and not silent(th):
                        place(out, pan(hat(hat_v * (1 if h == 0 else 0.7), r), 0.5 if h else -0.5), th)
            t += BEAT
            k += 1

    drums(0.0, t_back - 0.05, 0.6, 0.0, 0.0, every=2)            # the cold open: a heartbeat kick
    drums(t_back, t_flash_w - 0.4, 0.45, 0.08, 0.0)              # the morning keeps a pulse (retention rule)
    drums(t_train, t_work, 0.5, 0.12, 0.0, every=2)              # the train
    drums(t_work, t_mad_e, 0.55, 0.12, 0.15)                     # August 9: tension
    drums(t_why, t_run, 0.4, 0.08, 0.0)                          # the explainer ticks
    drums(t_run, t_alive, 0.8, 0.16, 0.2, every=1)               # he runs home
    drums(t_pay + 0.4, dur - 0.6, 0.45, 0.08, 0.12)              # 2009
    # hits and risers
    for th, v in ((0.05, 0.7), (t_naga, 0.5), (t_notmad, 1.0)):
        place(out, np.stack([boom(v, r)] * 2), th)
    rs = riser(2.8, r)
    place(out, np.stack([rs, rs]), 0.2)                          # the window glows in the cold open
    rs2 = riser(max(0.6, t_mad_e - s("reach") + 0.05), r)
    place(out, np.stack([rs2 * 1.5, rs2 * 1.5]), s("reach"))
    # air texture (the gaps are never empty)
    out += np.stack([bp(colored(N, r, 0.4), 3000, 11000, 2), bp(colored(N, r, 0.4), 3000, 11000, 2)]) * 0.05
    out = out[:, : ns(dur)]
    Nn = out.shape[1]
    # after each flash the music is muffled (the ears), opening up again on the train / the run
    muff = lp(out, 600, 2)
    w = curve(Nn, [(0, 0.0), (t_flash_w, 0.0), (t_flash_w + 0.05, 0.85), (t_train - 0.5, 0.5), (t_train, 0.0), (t_white2, 0.0),
                   (t_white2 + 0.05, 0.85), (t_run - 0.3, 0.4), (t_run, 0.0), (dur, 0.0)])[None, :]
    out = out * (1 - w) + muff * w * 1.2
    # the cut at the end of the cold open, the drop-out before the first flash, the ONE silence before "white"
    g = curve(Nn, [(0, 1.0), (t_back - 0.06, 1.0), (t_back - 0.04, 0.15), (t_back + 0.25, 1.0), (dur, 1.0)])
    g *= curve(Nn, [(0, 1.0), (t_flash_w - 0.43, 1.0), (t_flash_w - 0.4, 0.05), (t_flash_w, 0.05), (t_flash_w + 0.02, 1.0), (dur, 1.0)])
    t_pay_e, t_not = T["payoff"]["e"], word_at("notmad", "not")
    g *= curve(Nn, [(0, 1.0), (t_pay_e + 0.05, 1.0), (t_pay_e + 0.1, 0.08), (t_not - 0.02, 0.08), (t_not, 1.0), (dur, 1.0)])  # the drop before "Not mad"
    g *= curve(Nn, [(0, 1.0), (t_mad_e + 0.03, 1.0), (t_mad_e + 0.06, 0.0), (t_white2 - 0.01, 0.0), (t_white2, 1.0), (dur, 1.0)])
    out = out * g[None, :]
    out[:, -ns(0.5):] *= np.linspace(1, 0, ns(0.5))[None, :]
    return out


def ambience(marks, dur):
    """cicadas on the August morning, fire and wind after the flash, the night shelter, the office, the ruins"""
    S, T = tagmarks.load("twobombs")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(73)
    n = ns(dur)
    tt_ = np.arange(n) / SR
    cic = bp(colored(n, r, 0.2), 4200, 7600, 2) * (0.55 + 0.45 * np.abs(np.sin(TAU * 11 * tt_)) * (0.6 + 0.4 * np.sin(TAU * 0.3 * tt_)))
    cic = np.stack([cic, np.roll(cic, 900)]) * 0.5
    fire = np.stack([lp(colored(n, r, 1.0), 500, 2) + bp(colored(n, r, 0.2), 1500, 6000, 2) * (r.random(n) > 0.997) * 4] * 2)
    wind = np.stack([bp(colored(n, r, 0.8), 150, 1500, 2), bp(colored(n, r, 0.8), 150, 1500, 2)])
    night = np.stack([bp(colored(n, r, 0.3), 3000, 5000, 2) * (np.sin(TAU * 2.2 * tt_) > 0.6)] * 2) * 0.4
    room = np.stack([bp(colored(n, r, 0.6), 200, 3000, 2) * 0.5] * 2)

    def gate(spans):
        pts = [(0, 0.0)]
        for a, b in spans:
            pts += [(max(0, a - 0.2), 0.0), (a + 0.05, 1.0), (b - 0.05, 1.0), (b + 0.2, 0.0)]
        pts.append((dur, 0.0))
        return curve(n, sorted(pts))[None, :]

    flash_w = word_at("flash", "white")
    white2 = word_at("grab", "white")
    return (cic * gate([(s("backstory"), flash_w)])
            + fire * gate([(flash_w, s("train")), (white2, s("why")), (s("run"), s("sick"))])
            + night * gate([(s("sick"), s("payoff"))])
            + room * gate([(0, s("backstory")), (s("work"), white2), (s("payoff"), dur)])
            + wind * gate([(s("train"), s("work"))]) * 0.6)
