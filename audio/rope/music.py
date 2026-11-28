# Original score for ROPE (D minor / D major), composed to the scene list in src/films/rope/timeline.ts.
#   open: dark drone + heartbeat     summit: warm D major swell + glock     ridge: walking pluck in step
#   fall: stinger on the impact      faces: sad pad, lifts on Simon's decision
#   lower: pulsing ostinato, storm builds     cliff: high tense cluster     choice: heartbeat + roll into the cut
#   drop: DEAD SILENCE                crevasse: sparse music box in the ice, low pad when you choose to go down
#   out: hopeful lift                 camp: grief          crawl: determined build, day ticks
#   arrive: swell + warm resolution   title: warm D major, final glock
import numpy as np
from dsp import SR, ns, rng, place, pan
import instruments as I

M = I.m2f


def build(marks, dur):
    fps = marks["FPS"]
    sc = {s["id"]: (s["from"] / fps, s["dur"] / fps) for s in marks["SCENES"]}
    r = rng(1985)
    out = np.zeros((2, ns(dur) + SR * 4))

    def put(x, t, p=0.0, g=1.0):
        place(out, pan(x, p) if np.ndim(x) == 1 else x, t, g)

    def pad(notes, t, d, vel=0.45, att=0.8, rel=0.8, warm=900):
        put(I.pad([M(n) for n in notes], d, vel=vel, r=r, att=att, rel=rel, warm=warm), t)

    # 1 open: low drone + soft heartbeat
    t0, d = sc["open"]
    pad([38, 45], t0, d + 0.5, vel=0.4, att=2.0, warm=500)
    for k in range(3):
        put(I.timpani(M(38), vel=0.35, r=r, dur=1.2), t0 + 1.6 + k * 2.0)
        put(I.timpani(M(38), vel=0.22, r=r, dur=1.0), t0 + 1.95 + k * 2.0)

    # 2 summit: D major swell, glock motif on arrival and on the label
    t0, d = sc["summit"]
    pad([50, 54, 57, 62], t0, d, vel=0.5, att=1.5)
    for base in (t0 + 0.8, t0 + marks["SUMMIT_LABEL"] / fps):
        for i, m in enumerate([74, 78, 81, 86]):
            put(I.glock(M(m), vel=0.45, r=r), base + i * 0.12, p=-0.2 + i * 0.15)
    put(I.triangle(vel=0.4, r=r), t0 + marks["SUMMIT_LABEL"] / fps)

    # 3 ridge: walking pluck locked to the footsteps (a foot lands every PI/(4/44) frames)
    t0, d = sc["ridge"]
    w = marks["RIDGE_V"] / 44
    step = (np.pi / w) / fps
    pad([50, 57, 62], t0, d, vel=0.3, att=1.0)
    t = t0 + (np.pi / 2) / w / fps
    for i in range(int(d / step) + 1):
        put(I.pluck(M([50, 57, 54, 57][i % 4]), vel=0.45, r=r, dur=0.6), t + i * step, p=-0.15)
        if i % 2 == 1:
            put(I.brush(vel=0.25, r=r), t + i * step, p=0.3)

    # 4 fall: stinger on the impact, then a cold low pad
    t0, d = sc["fall"]
    hit = t0 + marks["FALL_IMPACT"] / fps
    put(I.timpani(M(38), vel=0.9, r=r, dur=2.5), hit)
    put(I.cymbal(vel=0.35, r=r, dur=2.5), hit, p=0.2)
    pad([38, 41, 45], hit + 0.2, t0 + d - hit, vel=0.35, att=1.2, warm=600)

    # 5 faces: sad Bb, lifts to G minor resolve on the decision
    t0, d = sc["faces"]
    dec = marks["FACES_DECIDE"] / fps
    pad([46, 50, 53], t0, dec, vel=0.4, att=0.6, rel=0.5)
    pad([43, 50, 55, 58], t0 + dec, d - dec, vel=0.45, att=0.3)
    for i, m in enumerate([74, 72, 70, 74]):
        put(I.musicbox(M(m), vel=0.4, r=r), t0 + 0.6 + i * 0.9, p=0.2)

    # 6 lower: pulsing ostinato, storm builds (crescendo)
    t0, d = sc["lower"]
    pad([38, 45, 50], t0, d, vel=0.35, att=3.0, warm=700)
    n = int(d / 0.3)
    for i in range(n):
        u = i / n
        put(I.pluck(M([38, 45, 41, 45][i % 4]), vel=0.35 + 0.35 * u, r=r, dur=0.4), t0 + i * 0.3, p=-0.2)
        if i % 4 == 0:
            put(I.timpani(M(38), vel=0.3 + 0.3 * u, r=r, dur=1.0), t0 + i * 0.3)
        if i % 2 == 1:
            put(I.brush(vel=0.2 + 0.3 * u, r=r), t0 + i * 0.3, p=0.3)

    # 7 cliff: high tense cluster over a low drone
    t0, d = sc["cliff"]
    trem = lambda tt: 0.75 + 0.25 * np.sin(2 * np.pi * 6 * tt)
    put(I.pad([M(69), M(70), M(74)], d, vel=0.3, r=r, att=1.5, rel=0.5, warm=2500, trem=trem), t0)
    pad([26, 38], t0, d, vel=0.4, att=1.0, warm=400)

    # 8 choice: slow heartbeat speeding up, pad rising, snare roll into the snap
    t0, d = sc["choice"]
    d = marks["CHOICE_SLASH"] / fps  # everything stops dead on the slash
    t, gap = t0 + 0.4, 1.1
    while t < t0 + d - 0.3:
        put(I.timpani(M(38), vel=0.45, r=r, dur=0.9), t)
        put(I.timpani(M(38), vel=0.3, r=r, dur=0.8), t + 0.28)
        t += gap
        gap = max(0.55, gap * 0.93)
    pad([38, 45, 50, 53], t0, d, vel=0.4, att=d * 0.7, rel=0.02, warm=1200)
    for tm, v in I.snare_roll(t0 + d - 2.0, t0 + d - 0.03, 0.08, 0.55, r, rate=24):
        put(I.snare(vel=v, r=r, dur=0.15, buzz=True), tm, p=0.1, g=0.6)

    # 9 drop: nothing. Silence lets the snap and the fall land.

    # 10 crevasse: sparse music box in the ice; low pad when you choose to go down
    t0, d = sc["crevasse"]
    for i, m in enumerate([81, 77, 74, 76, 77, 74]):
        put(I.musicbox(M(m), vel=0.35, r=r, dur=2.0), t0 + 1.0 + i * 1.3, p=-0.3 + 0.12 * i)
    pad([38, 45, 50, 53], t0 + marks["CREV_DOWN"] / fps, d - marks["CREV_DOWN"] / fps, vel=0.45, att=1.0)

    # 11 out: hopeful lift to F major, glock as you reach the open air
    t0, d = sc["out"]
    pad([41, 48, 53, 57], t0, d, vel=0.45, att=1.2)
    for i, m in enumerate([77, 81, 84, 89]):
        put(I.glock(M(m), vel=0.4, r=r), t0 + marks["OUT_CUT"] / fps + i * 0.1, p=-0.2 + 0.15 * i)

    # 12 camp: grief
    t0, d = sc["camp"]
    pad([43, 46, 50], t0, d, vel=0.4, att=1.0, warm=700)
    for i, m in enumerate([70, 69, 67, 62]):
        put(I.musicbox(M(m), vel=0.35, r=r), t0 + 1.0 + i * 1.4, p=0.2)

    # 13 crawl: determined build: Dm - Bb - F - C, steady pluck, glock joins later
    t0, d = sc["crawl"]
    prog = [[38, 50, 53, 57], [34, 50, 53, 58], [41, 48, 53, 57], [36, 48, 52, 55]]
    k = 0
    t = t0
    while t < t0 + d - 0.1:
        pad(prog[k % 4], t, 2.5, vel=0.35 + 0.15 * (t - t0) / d, att=0.4, rel=0.5)
        t += 2.5
        k += 1
    n = int(d / 0.5)
    for i in range(n):
        u = i / n
        put(I.pluck(M([50, 57, 53, 57][i % 4]), vel=0.35 + 0.3 * u, r=r, dur=0.5), t0 + i * 0.5, p=-0.2)
        if u > 0.45 and i % 4 == 0:
            put(I.glock(M([74, 77, 81, 79][(i // 4) % 4]), vel=0.3, r=r), t0 + i * 0.5, p=0.25)
    for at in (120 / fps, 240 / fps):  # day ticks (CRAWL_DAYS)
        put(I.timpani(M(38), vel=0.5, r=r, dur=1.2), t0 + at)

    # 14 arrive: thin pad as you collapse, then swell to warm D major when the lights come on
    t0, d = sc["arrive"]
    lt = marks["ARRIVE_LIGHTS"] / fps
    pad([38, 45], t0, lt, vel=0.3, att=0.8, rel=0.3, warm=500)
    pad([50, 54, 57, 62, 66], t0 + lt, d - lt, vel=0.55, att=0.8)
    put(I.cymbal(vel=0.25, r=r, dur=3.0, bright=0.6), t0 + lt, p=0.2)
    for i, m in enumerate([74, 78, 81, 78, 86]):
        put(I.musicbox(M(m), vel=0.45, r=r), t0 + marks["ARRIVE_CLOSE"] / fps + 0.2 + i * 0.35, p=0.15)

    # 15 title: warm D major, final glock with the chime
    t0, d = sc["title"]
    pad([38, 50, 54, 57, 62], t0, d - 1.0, vel=0.5, att=0.8, rel=0.8)
    return out[:, : ns(dur)]
