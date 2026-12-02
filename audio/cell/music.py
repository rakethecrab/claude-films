# THE CELL score (trial rules: sound design first): a low rumble that builds from frame 0, the blast, silence; warm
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
    d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "voice", "cell", "words.json")))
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
    S, T = tagmarks.load("cell")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(151)
    N = ns(dur) + SR * 3
    out = np.zeros((2, N))
    t_expl, t_silence, t_name, t_loop = s("explodes"), s("silence"), s("name"), s("loop")
    # the rumble: a low sub drone that builds from frame 0 to the blast, and again at the loop
    n = ns(dur)
    tt_ = np.arange(n) / SR
    rumble = lp(colored(n, r, 1.6), 90, 2) * 2.5 + np.sin(TAU * 34 * tt_) * 0.25
    env = curve(n, [(0, 0.35), (t_expl, 1.0), (t_expl + 0.05, 0.0), (t_loop - 0.05, 0.0), (t_loop + 0.3, 0.6), (dur, 0.6)])
    out[:, :n] += np.stack([rumble * env, rumble * env])
    for th, v in ((word_at("hook", "volcano"), 0.6), (t_expl + 0.15, 0.9)):
        place(out, np.stack([boom(v, r, dur=3.0)] * 2), th)
    # warm music for the door opening (his name)
    Eb, Ab, Cm, Bb = [39, 46, 51, 55], [44, 51, 56, 60], [36, 43, 48, 51], [34, 46, 50, 53]
    t, k = t_name - 0.1, 0
    while t < t_loop:
        ch = [Eb, Ab, Cm, Bb][k % 4]
        place(out, I.pad([M(n_ + 12) for n_ in ch[1:]], 3 * BEAT, vel=0.5, r=r, att=0.2, rel=0.3, warm=1400, detune=8), t)
        t += 3 * BEAT
        k += 1
    out = out[:, : ns(dur)]
    Nn = out.shape[1]
    tsec = np.arange(Nn) / SR
    gate = np.where((tsec >= t_expl + 1.6) & (tsec < t_name - 0.1), 0.0, 1.0)  # silence after the blast (the roar is SFX)
    gate = np.where((tsec >= t_loop) & (tsec < t_loop + 0.05), 0.0, gate)
    return out * gate[None, :]


def ambience(marks, dur):
    """the cell's stone room tone; nothing during the silence; ash wind in the ruins"""
    S, T = tagmarks.load("cell")
    s = lambda k: T[k]["s"]
    r = np.random.default_rng(152)
    n = ns(dur)
    room = np.stack([bp(colored(n, r, 0.6), 150, 1800, 2) * 0.5] * 2)
    wind = np.stack([bp(colored(n, r, 0.8), 200, 2500, 2), bp(colored(n, r, 0.8), 200, 2500, 2)])
    lvl = curve(n, [(0, 0.8), (s("silence"), 0.8), (s("silence") + 0.1, 0.0), (s("rescue"), 0.0), (s("rescue") + 0.2, 0.0), (dur, 0.0)])[None, :]
    wl = curve(n, [(0, 0.0), (s("rescue"), 0.0), (s("rescue") + 0.2, 0.7), (s("name"), 0.7), (s("name") + 0.2, 0.0), (dur, 0.0)])[None, :]
    return room * lvl + wind * wl
