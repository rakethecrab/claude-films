# MAILBOX score (from the AIR POCKET template): ONE constant, quiet, pulsed groove from frame 0 to the end, A minor, 92 BPM.
# Plucked 8th-note arpeggio + marimba, soft sine bass on quarters (enters on "It flips over."), short chord stabs.
# Pressure edits (from the review): thinned for ~4 s at "Pitch black."; across the 60-hour wait the groove slowly
# closes (a low-pass sweeps down, as if the air itself gets thick); under "He reaches..." it thins and then falls
# fully SILENT for the 1.4 s pause before "And the hand grabs him back", returning on "back"; the glock sparkle stops
# once the boat flips; lifts to A major / D major on "One came back."
import json
import os
import numpy as np
from dsp import SR, ns, rng, place, pan, lp, modal, fades, tt, curve
import instruments as I
import marks as tagmarks

M = I.m2f
HERE = os.path.dirname(os.path.abspath(__file__))
BPM = 92
BEAT = 60 / BPM


def marimba(f, vel, r):
    y = modal(0.5, [(f, 1.0, 0.25), (f * 3.9, 0.25 * vel, 0.06), (f * 9.2, 0.08 * vel, 0.02)], r)
    return fades(y * vel, 0.001, 0.05)


def bass(f, vel, r):
    t = tt(0.45)
    y = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t / 0.3) * np.minimum(1, t / 0.01)
    return lp(y, 250, 2) * vel


def build(marks, dur):
    S, T = tagmarks.load("mailbox")
    # cues by {tag} in voice/mailbox/script.json (all optional):
    #   {danger}  bass enters, glock stops     {dark}   thin for 4 s     {reach}+{grab}  thin, then ONE true silence
    #   {wait}+{waitend}  the groove slowly closes (low-pass) across a long ordeal      {payoff}  lift to major
    g = lambda k, key="s", d=None: T[k][key] if k in T else d
    t_bass_in = g("danger", d=8.0) - 0.05
    t_flip = g("danger", d=8.0)
    thin = []
    if "dark" in T:
        thin.append((g("dark"), g("dark") + 4.0))
    if "reach" in T and "grab" in T:
        thin.append((g("reach"), g("grab") + 0.05))
    mute = (g("reach", "e") + 0.15, g("grab") - 0.02) if ("reach" in T and "grab" in T) else (dur + 1, dur + 2)
    close0, close1 = g("co2"), g("grab")  # the groove stays muffled while the air goes bad, until "...starts to clear"
    t_home = g("payoff", d=dur + 1)
    r = rng(92)
    out = np.zeros((2, ns(dur) + SR * 2))
    # i - VI - iv - V in A minor: Am - F - Dm - E (two bars each)
    prog = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]
    roots = [45, 41, 38, 40]
    home = [[57, 61, 64], [50, 54, 57]]
    bar = 4 * BEAT
    t, k = 0.0, 0
    while t < dur - 0.05:
        ci = (k // 2) % 4
        chord, root = prog[ci], roots[ci]
        if t >= t_home:
            chord, root = home[(k // 2) % 2], [45, 38][(k // 2) % 2]
        arp = [chord[0] + 12, chord[1] + 12, chord[2] + 12, chord[1] + 12, chord[0] + 24, chord[2] + 12, chord[1] + 12, chord[2]]
        for i in range(8):
            tn = t + i * BEAT / 2
            if tn >= dur:
                break
            is_thin = any(a <= tn < b for a, b in thin)
            if is_thin and i % 2:
                continue
            vel = 0.5 + (0.1 if i % 4 == 0 else 0)
            put = I.pluck(M(arp[i]), vel=vel, r=r, dur=0.35, bright=0.65) if i % 2 == 0 else marimba(M(arp[i]), vel * 0.8, r)
            place(out, pan(put, 0.15 if i % 2 else -0.15), tn)
        for i in range(4):
            tn = t + i * BEAT
            if tn >= t_bass_in and tn < dur and not any(a <= tn < b for a, b in thin):
                place(out, pan(bass(M(root), 0.6 if i % 2 == 0 else 0.45, r), 0), tn, 0.63)
        for h in range(2):
            tn = t + h * bar / 2
            if tn < dur:
                place(out, I.pad([M(n) for n in chord], 0.18, vel=0.25, r=r, att=0.05, rel=0.3, warm=2500), tn, 0.32)
        if k % 4 == 0 and t + BEAT < t_flip and not any(a <= t + BEAT < b for a, b in thin):
            place(out, pan(I.glock(M(chord[2] + 24), vel=0.3, r=r), 0.2), t + BEAT, 0.4)
        t += bar
        k += 1
    out = out[:, : ns(dur)]
    # the wait: blend toward a heavily low-passed copy (the room closes in), reopen on the diver's light
    muff = lp(out, 900, 2)
    N = out.shape[1]
    w = curve(N, [(0, 0.0), (close0, 0.0), (close1 - 0.01, 0.9), (close1 + 0.6, 0.0), (dur, 0.0)])[None, :]
    out = out * (1 - w) + muff * w * 1.25
    # one true silence
    g = curve(N, [(0, 1.0), (mute[0] - 0.08, 1.0), (mute[0], 0.0), (mute[1], 0.0), (mute[1] + 0.03, 1.0), (dur, 1.0)])
    out = out * g[None, :]
    out[:, -ns(0.4):] *= np.linspace(1, 0, ns(0.4))[None, :]
    return out
