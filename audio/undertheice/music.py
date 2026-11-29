# UNDER THE ICE v4 score (reference study 2). Not the old 92 BPM A-minor music box: E minor, 76 BPM HALF-TIME, built
# in SECTIONS keyed to the story tags, with a real low end (sine sub 41-82 Hz, detuned dark pad), a quiet noise "air"
# texture so the gaps between words are never empty, swung soft drums only in the tense middle, sub BOOMS on the
# hook / the fall / "stopped" / "dead" / the heartbeat, short DROP-OUTS before punch lines, a riser into the one silence
# (cut dead; only the flatline is heard), and a lift to E MAJOR after the heartbeat. Wide stereo (pad, texture, hats),
# bass and kick centred. Also `ambience()`: a quiet bed per place (wind, under-ice rumble, cabin, hospital room tone).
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
    d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "voice", "undertheice", "words.json")))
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
    S, T = tagmarks.load("undertheice")
    s = lambda k: T[k]["s"]
    e = lambda k: T[k]["e"]
    r = np.random.default_rng(76)
    N = ns(dur) + SR * 3
    out = np.zeros((2, N))
    # ---- sections (seconds)
    t_back, t_fall = s("backstory"), s("danger")
    t_crack, t_drop = s("danger") - 0.067 + 0.8, s("danger") - 0.067 + 1.75
    t_flat, t_rescue, t_gil = s("flat"), s("rescue"), s("gilbert")
    t_dead = word_at("gilbert", "dead")
    t_why, t_reach = s("why"), s("reach")
    t_reach_e = next(x for x in S if x["text"].startswith("Still no pulse"))["e"]  # the silence starts after "pulse."
    t_beat = word_at("grab", "beat")
    t_wake, t_end = s("wake"), dur
    # chords: E minor world; lifts to E major after the heartbeat
    Em, C, Am, B = [40, 47, 52, 55], [36, 43, 52, 55], [33, 45, 48, 52], [35, 47, 51, 54]
    E, A, Cs = [40, 47, 52, 56], [33, 45, 49, 52], [37, 44, 49, 52]
    def chord_at(t):
        bar = 4 * BEAT
        k = int(t // (bar * 2))
        if t >= t_beat:
            return [E, A, Cs, A][k % 4]
        if t_back <= t < t_fall:
            return [C, Em, Am, Em][k % 4]  # warm-ish (relative major colours)
        return [Em, C, Am, B][k % 4]
    # ---- pad (dark, wide), low-passed more under the ice
    t = 0.0
    while t < dur:
        ch = chord_at(t)
        warm = 700 if t_fall <= t < t_rescue else 1400 if t >= t_beat or t_back <= t < t_fall else 1000
        vel = 0.0 if t_reach_e - 0.05 <= t < t_beat else 0.42
        if vel:
            p = I.pad([M(n + 12) for n in ch[1:]], 2 * 4 * BEAT, vel=vel, r=r, att=0.8, rel=1.2, warm=warm, detune=9)
            place(out, p, t)
        t += 2 * 4 * BEAT
    # ---- sub bass: long notes on the chord root (never decays to nothing between notes)
    t = 0.0
    while t < dur:
        ch = chord_at(t)
        if not (t_reach_e - 0.05 <= t < t_beat):
            place(out, np.stack([sub(M(ch[0]), 2 * BEAT + 0.05, 0.5, r)] * 2), t)
        t += 2 * BEAT
    # ---- sparse plucks (half notes, not a ticking 8th-note box): backstory and after the heartbeat
    for a, b, vel in ((t_back, t_fall, 0.45), (t_beat + 0.2, t_end, 0.5)):
        t = a
        i = 0
        while t < b:
            ch = chord_at(t)
            n = [ch[2] + 12, ch[3] + 12, ch[1] + 24, ch[3] + 12][i % 4]
            place(out, pan(I.pluck(M(n), vel=vel, r=r, dur=1.4, bright=0.35), -0.4 if i % 2 else 0.4), t)
            t += BEAT * (1.5 if i % 2 else 0.5)
            i += 1
    # ---- drums: swung, soft, only in the tense middle (fall -> hospital), and half-time after the heartbeat
    def drums(a, b, kick_v, hat_v, clap_v):
        t = a
        k = 0
        while t < b:
            if k % 4 == 0:
                place(out, np.stack([kick(kick_v, r)] * 2), t)
            if k % 4 == 2 and clap_v:
                place(out, pan(clap(clap_v, r), 0.1), t)
            for h in (0, 0.58):  # swung 8ths
                th = t + h * BEAT
                if th < b:
                    place(out, pan(hat(hat_v * (1 if h == 0 else 0.7), r), 0.5 if h else -0.5), th)
            t += BEAT
            k += 1
    drums(t_drop + 0.4, t_flat - 0.35, 0.55, 0.10, 0.0)     # under the ice: kick + hats
    drums(t_rescue, t_gil - 0.2, 0.7, 0.14, 0.18)          # the rescue drives
    drums(t_beat + 0.8, t_end - 0.6, 0.5, 0.08, 0.12)      # alive again
    # ---- story hits (sub booms) and the riser into the silence
    for th, v in ((0.05, 0.7), (t_crack, 0.65), (t_flat + 0.35, 0.8), (t_dead, 0.65), (t_beat, 0.8)):
        place(out, np.stack([boom(v, r)] * 2), th)
    rs = riser(max(0.5, t_reach_e - t_reach + 0.1), r)
    place(out, np.stack([rs * 1.6, rs * 1.6]), t_reach)   # loud enough that its cut into silence is felt
    # ---- the air texture (quiet, wide, never fully gone)
    n = N
    air = np.stack([bp(colored(n, r, 0.4), 3000, 11000, 2), bp(colored(n, r, 0.4), 3000, 11000, 2)]) * 0.05
    air *= (0.7 + 0.3 * np.sin(TAU * 0.13 * np.arange(n) / SR))[None, :]
    out += air
    out = out[:, : ns(dur)]
    Nn = out.shape[1]
    # ---- under the ice the music closes (low-pass), reopening at the rescue
    muff = lp(out, 700, 2)
    w = curve(Nn, [(0, 0.0), (t_drop, 0.0), (t_drop + 0.5, 0.6), (t_flat, 0.8), (t_rescue, 0.0), (dur, 0.0)])[None, :]
    out = out * (1 - w) + muff * w * 1.15
    # ---- drop-outs before punch lines (0.25-0.4 s), and the ONE true silence (riser cut dead -> only the flatline)
    g = np.ones(Nn)
    t_ref = word_at("payoff", "refused")
    for a, b in ((t_flat - 0.35, t_flat + 0.3), (t_dead - 0.35, t_dead - 0.02), (t_ref - 0.3, t_ref - 0.02)):
        g *= curve(Nn, [(0, 1.0), (a - 0.03, 1.0), (a, 0.08), (b, 0.08), (b + 0.03, 1.0), (dur, 1.0)])
    g *= curve(Nn, [(0, 1.0), (t_reach_e + 0.05, 1.0), (t_reach_e + 0.07, 0.0), (t_beat - 0.01, 0.0), (t_beat, 1.0), (dur, 1.0)])
    out = out * g[None, :]
    # the tension curve: the middle sits lower, then builds (+4 dB) from "Hours passed" into the silence
    arc = curve(Nn, [(0, 1.0), (t_drop, 1.0), (t_drop + 0.5, 0.8), (t_reach - 0.2, 0.8), (t_reach_e, 1.6), (t_reach_e + 0.07, 1.0), (dur, 1.0)])
    out = out * arc[None, :]
    out[:, -ns(0.5):] *= np.linspace(1, 0, ns(0.5))[None, :]
    return out


def ambience(marks, dur):
    """a quiet bed per place, crossfaded: evening wind (backstory, rescue), under-ice rumble, helicopter cabin,
    hospital room tone. Returns stereo; build.py sets its level."""
    S, T = tagmarks.load("undertheice")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(77)
    n = ns(dur)
    tt_ = np.arange(n) / SR
    wind = np.stack([bp(colored(n, r, 0.8), 150, 1800, 2), bp(colored(n, r, 0.8), 150, 1800, 2)])
    wind *= (0.6 + 0.4 * np.sin(TAU * 0.17 * tt_ + 1) * np.sin(TAU * 0.05 * tt_))[None, :]
    rumble = np.stack([lp(colored(n, r, 1.0), 220, 2)] * 2) * 1.6
    water = np.stack([bp(colored(n, r, 0.5), 300, 1200, 2) * (0.5 + 0.5 * np.abs(np.sin(TAU * 0.7 * tt_)))[None, :][0]] * 2) * 0.5
    cabin = np.stack([lp(colored(n, r, 0.6), 400, 2) + 0.3 * np.sin(TAU * 98 * tt_)] * 2)
    room = np.stack([bp(colored(n, r, 0.6), 200, 3000, 2) * 0.5 + 0.08 * np.sin(TAU * 120 * tt_)] * 2)
    def gate(spans):
        pts = [(0, 0.0)]
        for a, b in spans:
            pts += [(max(0, a - 0.25), 0.0), (a + 0.05, 1.0), (b - 0.05, 1.0), (b + 0.25, 0.0)]
        pts.append((dur, 0.0))
        pts = sorted(pts)
        return curve(n, pts)[None, :]
    heli0 = s("cpr") + 1.5
    out = (wind * gate([(s("backstory"), s("danger") + 1.4), (s("rescue"), heli0)])
           + (rumble + water) * gate([(0, s("backstory")), (s("danger") + 1.4, s("rescue"))])
           + cabin * gate([(heli0, s("gilbert"))])
           + room * gate([(s("gilbert"), dur)]))
    return out
