# LEFT FOR DEAD sound design (the user's shot plan; it replaces the usual steady groove for this film):
#   0:00 radio static at full volume -> wind creeps in under it -> a deep boom on the big wide -> a slow heartbeat ->
#   faster heartbeat + ear ringing at the summit -> muffled, warped voices (hallucination) -> rope creak + breathing ->
#   SILENCE when he stops answering -> a static click on "leave him" -> footsteps fading -> the night wind howls ->
#   a phone ringing in a kitchen, cut off -> dawn: breathing and crampons, the wind drops -> TOTAL silence before and
#   under the quote -> warm, low music for the first time on "They give up their summit" -> music out, static back on
#   the loop line. Every cue is found by its {tag} in voice/leftfordead/script.json. Synthesized; no samples.
import numpy as np
from dsp import SR, ns, rng, place, pan, lp, hp, bp, colored, curve, smooth_noise, fades, tt, phase, reson
import instruments as I
import sfx_lib
import marks as tagmarks

M = I.m2f


def static_noise(n, r, crackle=1.0):
    """radio hiss + crackle: band-limited noise, fast random level jumps, sparse pops"""
    x = bp(r.standard_normal(n), 500, 4200, 2)
    jumps = np.repeat(r.uniform(0.35, 1.0, n // 300 + 1), 300)[:n]
    x = x * jumps
    pops = np.zeros(n)
    k = r.integers(0, n, int(n / SR * 30 * crackle))
    pops[k] = r.uniform(-3, 3, len(k))
    pops = bp(pops, 800, 6000, 1)
    return x + pops


def heartbeat(r, vel=1.0):
    t = tt(0.5)
    lub = np.sin(2 * np.pi * 58 * t) * np.exp(-t / 0.05) * np.minimum(1, t / 0.004)
    t2 = t - 0.16
    dub = np.where(t2 > 0, np.sin(2 * np.pi * 70 * np.maximum(t2, 0)) * np.exp(-np.maximum(t2, 0) / 0.04), 0) * 0.7
    thump = lp(r.standard_normal(len(t)), 160, 2) * np.exp(-t / 0.03) * 0.4
    return fades((lub + dub + thump) * vel, 0.001, 0.05)


def boom(r):
    t = tt(2.4)
    f = 70 * np.exp(-t / 0.6) + 42
    y = np.sin(phase(f)) * np.exp(-t / 0.7) + 0.5 * np.sin(phase(f * 2.01)) * np.exp(-t / 0.35)
    y += lp(r.standard_normal(len(t)), 300, 2) * np.exp(-t / 0.08) * 0.8
    return fades(y, 0.002, 0.3)


def breath(r, dur=1.1, inhale=True):
    n = ns(dur)
    t = np.arange(n) / SR
    x = bp(colored(n, r, 1.0), 300, 5000, 2)
    x = x + reson(x, 900 if inhale else 700, 3) * 0.4
    env = np.sin(np.pi * t / dur) ** (1.5 if inhale else 0.8)
    return x * env


def murmur(r, dur):
    """muffled, warped voices: a few 'speakers' (glottal pulse trains through moving vowel formants), syllable
    rhythm, a slow pitch warp, then low-passed as if heard underwater"""
    n = ns(dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(3):
        f0 = r.uniform(85, 170) * (1 + 0.25 * np.sin(2 * np.pi * r.uniform(0.2, 0.5) * t + k))
        ph = np.cumsum(f0) / SR
        pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float)
        f1 = 500 + 250 * smooth_noise(n, r, 3.0)
        y = np.zeros(n)
        for a, b in ((0, n // 2), (n // 2, n)):
            y[a:b] = reson(pulses[a:b], float(np.mean(f1[a:b])), 6) + reson(pulses[a:b], float(np.mean(f1[a:b])) * 2.6, 8) * 0.5
        syl = np.clip(smooth_noise(n, r, 4.5) * 1.4, 0, 1)
        out += y * syl * r.uniform(0.6, 1.0)
    return lp(out, 1100, 2)


def phone_ring(dur, stop):
    """a landline ring cadence (two short tone bursts, then a gap), cut dead at `stop` seconds"""
    n = ns(dur)
    t = np.arange(n) / SR
    tone = (np.sin(2 * np.pi * 400 * t) + np.sin(2 * np.pi * 450 * t)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 20 * t)))
    cyc = t % 1.8
    gate = ((cyc < 0.4) | ((cyc > 0.6) & (cyc < 1.0))).astype(float)
    gate = np.convolve(gate, np.ones(ns(0.008)) / ns(0.008), mode="same")
    y = tone * gate
    y[ns(stop):] = 0
    return hp(lp(y, 3500, 2), 300, 2) * 0.6


def crampon(r):
    """crampon step: snow crunch + a small metallic tick"""
    s = sfx_lib.snow_step(r, False)
    t = tt(0.12)
    tick = np.sin(2 * np.pi * r.uniform(2400, 3200) * t) * np.exp(-t / 0.015) * 0.25
    out = s.copy()
    out[: len(tick)] += tick
    return out


def warm_music(dur, r):
    """the first music in the film: low, warm, slow. D major: D - G - Bm - A, pads + a soft pluck every beat"""
    out = np.zeros((2, ns(dur) + SR))
    bpm = 72
    beat = 60 / bpm
    prog = [[50, 54, 57, 62], [43, 50, 55, 59], [47, 50, 54, 59], [45, 49, 52, 57]]
    t, k = 0.0, 0
    while t < dur:
        ch = prog[k % 4]
        place(out, I.pad([M(n) for n in ch], 4 * beat + 0.4, vel=0.45, r=r, att=0.6, rel=0.8, warm=1400), t, 0.8)
        place(out, pan(np.sin(2 * np.pi * M(ch[0] - 12) * tt(4 * beat)) * np.exp(-tt(4 * beat) / 1.6) * 0.5, 0), t, 0.7)
        for i in range(4):
            tn = t + i * beat
            if tn < dur:
                place(out, pan(I.pluck(M(ch[(i + 1) % 4] + 12), vel=0.35, r=r, dur=0.6, bright=0.4), -0.15 if i % 2 else 0.15), tn, 0.5)
        t += 4 * beat
        k += 1
    return out[:, : ns(dur)]


def build(marks, dur):
    S, T = tagmarks.load("leftfordead")
    s = lambda k: T[k]["s"]
    e = lambda k: T[k]["e"]
    N = ns(dur)
    r = rng(2006)
    out = np.zeros((2, N + SR * 3))

    # ---- radio static: full volume on the cold open, under the radio call, a click on "leave him", back on the loop
    st = static_noise(N, r)
    st_env = curve(N, [(0, 1.0), (s("team") - 0.1, 1.0), (s("team") + 0.2, 0.45), (e("team") + 0.1, 0.4), (s("still"), 0.0),
                       (s("leave") - 0.05, 0.0), (s("leave"), 0.55), (s("leave") + 1.05, 0.55), (s("leave") + 1.12, 0.0),
                       (s("loop") - 0.12, 0.0), (s("loop") - 0.06, 1.0), (dur, 1.0)])
    out[:, :N] += np.stack([st * st_env, st * st_env])
    for tc in (s("leave") - 0.02, s("leave") + 1.1, s("loop") - 0.1):  # static clicks
        place(out, pan(sfx_lib.switch_click(r) * 1.2, 0), tc)

    # ---- wind: under the static, building, howling at night, gone in the kitchen, dropping at dawn, out for the quote
    wind = sfx_lib.wind_bed(dur + 1, r)[:, :N]
    w_env = curve(N, [(0, 0.0), (s("team"), 0.3), (s("still"), 0.6), (s("summit") - 0.1, 0.5), (s("summit"), 0.25), (s("brain"), 0.45),
                      (s("see"), 0.15), (s("drag"), 0.45), (s("stop") - 0.05, 0.4), (s("stop") + 0.1, 0.0), (s("leave"), 0.0), (s("fade"), 0.25),
                      (s("night") - 0.1, 0.5), (s("wind"), 1.0), (e("nobody"), 1.0), (s("family") - 0.12, 0.0), (s("sunrise") - 0.12, 0.0),
                      (s("sunrise"), 0.45), (s("four") + 1.0, 0.3), (s("nohat"), 0.15), (e("sitting") + 0.1, 0.12), (e("look") + 0.05, 0.0),
                      (e("quote") + 0.2, 0.0), (s("turn") + 0.5, 0.12), (s("loop") - 0.12, 0.12), (s("loop"), 0.35), (dur, 0.35)])
    howl = np.sin(phase(curve(N, [(0, 520), (s("wind"), 620), (e("nobody"), 760), (dur, 760)]) * (1 + 0.04 * smooth_noise(N, r, 0.7))))
    howl *= curve(N, [(0, 0), (s("night"), 0), (s("wind"), 0.05), (e("nobody") - 0.2, 0.06), (e("nobody"), 0), (dur, 0)])
    out[:, :N] += wind * w_env[None, :] * 1.6 + np.stack([howl, howl])

    # ---- deep boom on the big wide
    place(out, pan(boom(r) * 1.4, 0), s("still") - 0.1)

    # ---- heartbeat: slow on "How do you not die out here?", faster from the summit to the hallucination
    tb = s("how") - 0.2
    while tb < s("summit") - 0.1:
        place(out, pan(heartbeat(r, 0.9), 0), tb)
        tb += 1.0
    tb = s("summit") + 0.1
    while tb < e("see") + 0.2:
        place(out, pan(heartbeat(r, 1.0), 0), tb)
        tb += 0.62
    ring_n = ns(e("see") - s("brain"))
    ring = np.sin(2 * np.pi * 6200 * np.arange(ring_n) / SR) * np.sin(np.pi * np.arange(ring_n) / ring_n) ** 0.5 * 0.035
    place(out, pan(ring, 0.1), s("brain"))

    # ---- hallucination: muffled, warped voices
    mm = murmur(r, e("see") - s("see") + 0.4)
    place(out, pan(mm / (np.abs(mm).max() + 1e-9) * 0.45, -0.1), s("see") - 0.1)

    # ---- dragged down: rope creaks + laboured breathing
    for k, tc in enumerate(np.arange(s("drag"), s("stop") - 0.3, 0.75)):
        place(out, pan(sfx_lib.rope_creak(r) * 0.5, 0.2 * (-1) ** k), tc)
        place(out, pan(breath(r, 0.6, k % 2 == 0) * 0.22, -0.1), tc + 0.2)

    # ---- their footsteps fade (to the left)
    for k, tc in enumerate(np.arange(s("fade"), e("fade") + 0.6, 0.42)):
        place(out, pan(sfx_lib.snow_step(r) * 0.55 * (0.85 ** k), -0.2 - 0.03 * k), tc)

    # ---- back home: the phone rings, then cuts off on "gone"
    ring_dur = e("family") - s("family") + 0.3
    place(out, pan(phone_ring(ring_dur, e("family") - s("family") + 0.12), 0.05), s("family") - 0.1)

    # ---- dawn: breathing and crampons as the four climb (the wind drops)
    for k, tc in enumerate(np.arange(s("four") - 0.2, s("four") + 1.0, 0.36)):
        place(out, pan(crampon(r) * 0.6, -0.25 + 0.05 * k), tc)
    for k, tc in enumerate(np.arange(s("sunrise"), s("four") + 1.4, 0.9)):
        place(out, pan(breath(r, 0.7, k % 2 == 0) * 0.18, -0.2), tc)

    # ---- warm, low music enters for the first time; out on the loop line
    m0 = s("turn") - 0.15
    m1 = s("loop") - 0.1
    mus = warm_music(m1 - m0 + 0.2, r)
    mus *= curve(mus.shape[1], [(0, 0.0), (0.5, 1.0), (m1 - m0 - 0.15, 1.0), (m1 - m0, 0.0), (m1 - m0 + 0.2, 0.0)])[None, :]
    place(out, mus * 0.55, m0)

    out = out[:, :N]
    # hard silences from the user's plan: when he stops answering (until the radio click), and before/under the quote
    g = curve(N, [(0, 1.0), (s("stop") - 0.02, 1.0), (s("stop") + 0.12, 0.0), (s("leave") - 0.06, 0.0), (s("leave") - 0.03, 1.0),
                  (e("look") + 0.1, 1.0), (e("look") + 0.25, 0.0), (e("quote") + 0.15, 0.0), (e("quote") + 0.4, 1.0), (dur, 1.0)])
    out = out * g[None, :]
    return out
