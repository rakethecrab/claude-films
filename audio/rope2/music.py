# ROPE v2 score: ONE constant, quiet, pulsed bed from frame 0 to the end (reference style), minor key, 96 BPM.
# Layers: plucked 8th-note arpeggio + marimba accents, soft sine bass on quarters, short chord stabs each half bar.
# Arrangement: no bass until "Wrong." (bass enters); at the cut the arpeggio thins to quarters and the bass drops
# for ~4 s (never silent); the final line lifts to the relative major for "home". No drones, no timpani, no swells.
import json
import os
import numpy as np
from dsp import SR, ns, rng, place, pan, lp, modal, fades, tt
import instruments as I

M = I.m2f
HERE = os.path.dirname(os.path.abspath(__file__))
BPM = 96
BEAT = 60 / BPM


def marimba(f, vel, r):
    y = modal(0.5, [(f, 1.0, 0.25), (f * 3.9, 0.25 * vel, 0.06), (f * 9.2, 0.08 * vel, 0.02)], r)
    return fades(y * vel, 0.001, 0.05)


def bass(f, vel, r):
    t = tt(0.45)
    y = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t / 0.3) * np.minimum(1, t / 0.01)
    return lp(y, 250, 2) * vel


def build(marks, dur):
    words = json.load(open(os.path.join(HERE, "..", "..", "voice", "rope2", "words.json")))
    S = words["sentences"]
    t_bass_in = S[10]["s"] - 0.1          # "Wrong."
    t_cut = S[32]["s"]                     # "He cuts the rope."
    t_thin_end = S[35]["s"]                # "You land on a ledge."
    t_home = S[-1]["s"]                    # "Both of you made it home."
    r = rng(96)
    out = np.zeros((2, ns(dur) + SR * 2))
    # i - VI - III - VII in D minor: Dm - Bb - F - C (two bars each)
    prog = [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]]
    roots = [38, 34, 41, 36]
    home = [[50, 54, 57], [43, 47, 50]]  # D major / G major lift at the end
    bar = 4 * BEAT
    t = 0.0
    k = 0
    while t < dur - 0.05:
        chord_i = (k // 2) % 4
        chord = prog[chord_i]
        root = roots[chord_i]
        if t >= t_home:
            chord, root = home[(k // 2) % 2], [38, 31][(k // 2) % 2]
        thin = t_cut <= t < t_thin_end
        # arpeggio on 8ths (quarters when thin)
        arp = [chord[0] + 12, chord[1] + 12, chord[2] + 12, chord[1] + 12, chord[0] + 24, chord[2] + 12, chord[1] + 12, chord[2]]
        for i in range(8):
            tn = t + i * BEAT / 2
            if tn >= dur:
                break
            if thin and i % 2:
                continue
            vel = 0.5 + (0.1 if i % 4 == 0 else 0)
            put = I.pluck(M(arp[i]), vel=vel, r=r, dur=0.35, bright=0.7) if i % 2 == 0 else marimba(M(arp[i]), vel * 0.8, r)
            place(out, pan(put, 0.15 if i % 2 else -0.15), tn)
        # bass on quarters (after "Wrong.", not during the thin section)
        for i in range(4):
            tn = t + i * BEAT
            if tn >= t_bass_in and not thin and tn < dur:
                place(out, pan(bass(M(root), 0.6 if i % 2 == 0 else 0.45, r), 0), tn, 0.63)
        # short chord stab every half bar
        for h in range(2):
            tn = t + h * bar / 2
            if tn < dur:
                place(out, I.pad([M(n) for n in chord], 0.18, vel=0.25, r=r, att=0.05, rel=0.3, warm=2500), tn, 0.32)
        # sparkle: glock on bar 1 of every 4
        if k % 4 == 0 and not thin:
            place(out, pan(I.glock(M(chord[2] + 24), vel=0.3, r=r), 0.2), t + BEAT, 0.4)
        t += bar
        k += 1
    end = ns(dur)
    out = out[:, :end]
    out[:, -ns(0.3):] *= np.linspace(1, 0, ns(0.3))[None, :]
    return out
