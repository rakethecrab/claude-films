# Original score for the test film "SNOW", composed for the picture (D minor -> F major).
#   walk (lonely): warm pad + sparse music-box melody
#   headlight: glock shimmer, harmony lifts to Bb
#   run: plucked ostinato + brushes + timpani, building, snare roll into the hit
#   hit: dead stop (silence lets the impact land), then a slow "dizzy" vibes fall
#   stand up: music-box resolves to F major; title: warm F pad, final glock on the accent line
import numpy as np
from dsp import SR, ns, rng, place, pan
import instruments as I

M = I.m2f


def build(marks, dur):
    fps = marks["FPS"]
    s = lambda f: f / fps  # frames -> seconds
    r = rng(2024)
    out = np.zeros((2, ns(dur)))

    def note(x, t, p=0.0, g=1.0):
        place(out, pan(x, p) if np.ndim(x) == 1 else x, t, g)

    walk_end = s(marks["CLOSEUP_START"])
    light = s(marks["LIGHT_ON"])
    run0, hit = s(marks["RUN_START"]), s(marks["HIT"])
    up, title = s(marks["STAND_UP"]), s(marks["TITLE_START"])

    # --- walk: D minor pad + music box
    note(I.pad([M(50), M(53), M(57)], light - 0.0 + 0.3, vel=0.5, r=r, att=1.0, rel=0.8), 0.0, g=0.8)
    for t, m in [(0.35, 69), (0.85, 65), (1.35, 62), (1.85, 64), (2.35, 65)]:
        note(I.musicbox(M(m + 12), vel=0.5, r=r, dur=1.4), t, p=0.15)

    # --- the light: harmony lifts, glock shimmer up
    note(I.pad([M(46), M(50), M(53), M(58)], run0 - light + 0.2, vel=0.55, r=r, att=0.15, rel=0.4), light, g=0.9)
    for i, m in enumerate([74, 77, 81, 86, 89]):
        note(I.glock(M(m), vel=0.45, r=r, dur=1.6), light + 0.05 + i * 0.07, p=-0.3 + i * 0.15)
    note(I.triangle(vel=0.5, r=r, dur=1.5), s(100))

    # --- the run: ostinato speeds up with Pip, timpani swells, snare roll into the hit
    t = run0 - 0.1
    pattern = [50, 57, 53, 57]
    i = 0
    while t < hit - 0.02:
        u = (t - run0) / (hit - run0)
        step = 0.24 - 0.11 * max(0, u)
        note(I.pluck(M(pattern[i % 4]), vel=0.55 + 0.3 * u, r=r, dur=0.4), t, p=-0.2)
        if i % 2 == 0:
            note(I.brush(vel=0.3 + 0.4 * u, r=r), t, p=0.3)
        t += step
        i += 1
    note(I.pad([M(48), M(52), M(55), M(60)], hit - run0, vel=0.45, r=r, att=1.2, rel=0.02), run0, g=0.8)
    for k, tm in enumerate(np.linspace(run0 + 0.4, hit - 0.15, 4)):
        note(I.timpani(M(38), vel=0.4 + 0.15 * k, r=r, dur=0.9), tm)
    for tm, v in I.snare_roll(hit - 0.55, hit - 0.02, 0.15, 0.6, r, rate=26):
        note(I.snare(vel=v, r=r, dur=0.15, buzz=True), tm, p=0.1, g=0.7)
    # (dead stop on the hit: nothing plays from `hit` for a beat)

    # --- dizzy: slow descending vibes "wah-wah"
    for k, m in enumerate([74, 73, 72, 71]):
        note(I.vibes(M(m), vel=0.4, r=r, dur=1.0, trem=6.5, trem_depth=0.4), hit + 0.45 + k * 0.28, p=-0.2)

    # --- stand up: music box resolves to F major
    for k, m in enumerate([65, 69, 72, 77]):
        note(I.musicbox(M(m + 12), vel=0.55, r=r, dur=1.3), up + 0.05 + k * 0.08, p=0.2)

    # --- title: warm F major pad, final glock with the accent line's chime
    note(I.pad([M(41), M(53), M(57), M(60), M(65)], dur - title - 0.4, vel=0.55, r=r, att=0.6, rel=0.4), title, g=0.9)
    return out
