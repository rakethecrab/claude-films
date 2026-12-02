# The channel's sound-effect library: every sound is synthesized here from maths (numpy/scipy), so it is 100% original
# and safe for YouTube. Built on dsp.py / instruments.py (MIT, from mromidev/claude-animated-shorts).
# Every function returns a mono numpy array at dsp.SR (48 kHz) unless it says stereo. `r` is a seeded RNG, so each call
# with a different seed gives a natural variation (no two footsteps identical).
import numpy as np
from dsp import SR, TAU, tt, ns, lp, hp, bp, peq, reson, colored, smooth_noise, fades, modal, phase, widen
import instruments as I


def _grains(dur, r, rate, lo, hi, decay):
    """crunchy granular noise: many tiny clicks (snow crystals breaking)"""
    n = ns(dur)
    t = np.arange(n) / SR
    x = np.zeros(n)
    k = int(rate * dur)
    for _ in range(k):
        i = int(r.uniform(0, 1) ** 1.6 * n)
        x[i] += r.uniform(0.3, 1.0) * (1 if r.uniform() > 0.5 else -1)
    x = bp(x, lo, hi, 2)
    return x * np.exp(-t / decay)


def snow_step(r, run=False):
    """footstep in snow: heel thump + crunch grains + soft squeak of packed snow"""
    dur = 0.22 if run else 0.26
    t = tt(dur)
    thump = lp(r.standard_normal(len(t)), 220, 2) * np.exp(-t / 0.025) * (1.4 if run else 1.0)
    crunch = _grains(dur, r, 2600 if run else 1800, 700, 6000, 0.06 if run else 0.075)
    squeak = np.sin(phase(np.full(len(t), r.uniform(900, 1300)))) * np.exp(-((t - 0.03) / 0.02) ** 2) * 0.06
    return fades(0.8 * thump + crunch * 1.3 + squeak, 0.001, 0.03)


def wind_bed(dur, r):
    """stereo night wind: low rumble + breathy mid gusts + a faint high whistle, all drifting slowly"""
    n = ns(dur)
    t = np.arange(n) / SR
    gust = 0.55 + 0.45 * smooth_noise(n, r, 0.25)
    low = lp(colored(n, r, 2.0), 400, 2) * 0.9
    mid = bp(colored(n, r, 1.0), 350, 1400, 2) * (0.3 + 0.7 * gust)
    wf = 700 + 260 * smooth_noise(n, r, 0.3)
    whistle = np.sin(phase(wf)) * 0.012 * np.clip(smooth_noise(n, r, 0.2), 0, 1)
    mono = (low * 0.6 + mid + whistle) * gust
    L = mono + 0.35 * bp(colored(n, r, 1.0), 300, 1200, 1) * gust
    R = mono + 0.35 * bp(colored(n, r, 1.0), 300, 1200, 1) * gust
    return fades(np.stack([L, R]), 0.5, 0.5)


def switch_click(r):
    """mechanical toggle: two clicks + a tiny metal ring"""
    t = tt(0.25)
    a = hp(r.standard_normal(len(t)), 2000) * np.exp(-t / 0.002)
    b = np.zeros(len(t))
    k = ns(0.028)
    b[k:] = hp(r.standard_normal(len(t) - k), 1500) * np.exp(-t[: len(t) - k] / 0.003) * 0.7
    ring = modal(0.25, [(2840, 0.15, 0.05), (4710, 0.08, 0.03)], r)
    return fades(a + b + ring, 0.0003, 0.02)


def lamp_hum(dur, r):
    """warm electric hum with a crackly turn-on and a slow flicker"""
    n = ns(dur)
    t = np.arange(n) / SR
    h = sum(a * np.sin(TAU * f * t) for f, a in [(60, 0.5), (120, 0.35), (180, 0.15), (240, 0.08)])
    buzz = bp(r.standard_normal(n), 800, 3000, 2) * 0.04 * (0.6 + 0.4 * np.sin(TAU * 120 * t))
    crackle = bp(r.standard_normal(n), 1500, 7000) * (r.uniform(0, 1, n) > 0.997) * 2.0 * np.exp(-t / 0.15)
    flick = 0.9 + 0.1 * smooth_noise(n, r, 3)
    return fades((h + buzz) * flick + crackle, 0.03, 0.3)


def pop(r, pitch=1.0):
    """bubbly label pop: fast upward sweep through a little resonant body"""
    t = tt(0.18)
    f = (380 + 900 * (1 - np.exp(-t * 40))) * pitch
    y = np.sin(phase(f)) * np.minimum(1, t * 400) * np.exp(-t * 26)
    y += reson(hp(r.standard_normal(len(t)), 1000) * np.exp(-t / 0.003), 1800 * pitch, 8) * 0.3
    return fades(y, 0.0005, 0.02)


def whoosh(r, dur=0.7):
    """stereo whoosh that sweeps up in pitch and across the stereo field (left -> right)"""
    n = ns(dur)
    t = np.arange(n) / SR
    u = t / dur
    env = np.sin(np.pi * np.clip(u, 0, 1)) ** 2
    x = colored(n, r, 0.8)
    lo = bp(x, 250, 900, 2)
    hi = bp(x, 900, 3500, 2)
    mono = (lo * (1 - u) + hi * u) * env
    th = (u * 1.4 - 0.7 + 1) * np.pi / 4
    return np.stack([mono * np.cos(th), mono * np.sin(th)]) * 1.4


def big_hit(r):
    """cartoon collision with the snowmobile: sub boom + body thud + metal clank + snow burst"""
    dur = 1.4
    t = tt(dur)
    f = 40 + 120 * np.exp(-t * 16)
    boom = np.sin(phase(f)) * np.exp(-t / 0.22)
    thud = lp(r.standard_normal(len(t)), 900, 2) * np.exp(-t / 0.04)
    clank = modal(dur, [(412, 0.6, 0.35), (1063, 0.45, 0.22), (1789, 0.3, 0.16), (2711, 0.2, 0.1), (3990, 0.1, 0.06)], r)
    snow = _grains(0.6, r, 9000, 500, 7000, 0.12)
    snow = np.pad(snow, (ns(0.01), len(t) - len(snow) - ns(0.01)))
    y = np.tanh((boom * 1.2 + thud * 0.9) * 1.8) + clank * 0.55 + snow * 0.9
    return fades(y, 0.0005, 0.2)


def flop(r):
    """body landing flat in soft snow"""
    t = tt(0.4)
    y = lp(r.standard_normal(len(t)), 500, 2) * np.exp(-t / 0.05) + _grains(0.4, r, 3000, 600, 5000, 0.08) * 0.7
    return fades(y, 0.001, 0.05)


def twinkle_stars(r, dur=0.8):
    """little dizzy-star sparkles: quick high glock notes"""
    out = np.zeros(ns(dur + 0.8))
    for i, m in enumerate([96, 100, 103, 100, 108]):
        x = I.glock(I.m2f(m), vel=0.35, r=r, dur=0.6)
        k = ns(i * dur / 5)
        out[k:k + len(x)] += x
    return out


def boing(r):
    """springy bounce for squash-and-stretch moments"""
    t = tt(0.5)
    f = 170 + 150 * np.sin(t * 38) * np.exp(-t * 6) + 140 * t
    y = np.sin(phase(f)) * np.exp(-t * 6) * np.minimum(1, t * 300)
    y += np.sin(phase(2 * f)) * np.exp(-t * 9) * 0.2
    return fades(y, 0.0005, 0.04)


def hop(r):
    """little surprised jump: quick rising 'bwip'"""
    t = tt(0.16)
    y = np.sin(phase(300 + 900 * t / 0.16)) * np.exp(-t * 14) * np.minimum(1, t * 500)
    return fades(y * 0.8, 0.0005, 0.02)


def type_key(r):
    """typewriter key: sharp click + small body"""
    t = tt(0.12)
    y = bp(r.standard_normal(len(t)), 1200, 6000) * np.exp(-t / 0.004)
    y += modal(0.12, [(r.uniform(190, 240), 0.4, 0.03), (1450, 0.12, 0.01)], r)
    return fades(y, 0.0003, 0.02)


def chime(r):
    """soft bell for the title card"""
    y = I.glock(I.m2f(84), vel=0.6, r=r, dur=2.5) + I.triangle(vel=0.5, r=r, dur=2.5, f=1568) * 0.6
    return fades(y, 0.0005, 0.3)


# name used in the film's timeline -> (generator(r, event), base level dB, reverb send)
REGISTRY = {
    "step": (lambda r, e: snow_step(r, False), -15.0, 0.10),
    "step_run": (lambda r, e: snow_step(r, True), -11.0, 0.10),
    "pop": (lambda r, e: pop(r), -14.0, 0.15),
    "click": (lambda r, e: switch_click(r), -10.0, 0.25),
    "hum": (lambda r, e: lamp_hum(e.get("dur", 90) / 30.0, r), -26.0, 0.2),
    "hop": (lambda r, e: hop(r), -16.0, 0.15),
    "whoosh": (lambda r, e: whoosh(r), -10.0, 0.2),
    "hit": (lambda r, e: big_hit(r), -5.0, 0.3),
    "flop": (lambda r, e: flop(r), -10.0, 0.2),
    "stars": (lambda r, e: twinkle_stars(r), -18.0, 0.35),
    "boing": (lambda r, e: boing(r), -12.0, 0.2),
    "type": (lambda r, e: type_key(r), -13.0, 0.2),
    "chime": (lambda r, e: chime(r), -12.0, 0.45),
}


# ---------------------------------------------------------------- ROPE film additions
def rope_creak(r):
    """taut nylon rope creaking under load: slow stick-slip friction pulses through a woody resonance"""
    dur = 1.2
    n = ns(dur)
    t = np.arange(n) / SR
    pulses = np.zeros(n)
    tm = 0.05
    while tm < dur - 0.1:
        pulses[ns(tm)] = r.uniform(0.5, 1.0)
        tm += r.uniform(0.012, 0.03) * (1 + 2 * (tm / dur))
    y = reson(pulses, r.uniform(380, 460), 14) + reson(pulses, r.uniform(900, 1100), 10) * 0.5
    return fades(y * np.sin(np.pi * t / dur) ** 0.6, 0.01, 0.1)


def knife_draw(r):
    """metal blade sliding: bright filtered noise sweep + a ringing tail"""
    dur = 0.9
    t = tt(dur)
    sweep = bp(colored(len(t), r, 0.5), 2500, 9000, 2) * np.exp(-((t - 0.18) / 0.12) ** 2)
    ring = modal(dur, [(3150, 0.5, 0.35), (4870, 0.3, 0.25), (6620, 0.15, 0.15)], r) * (t > 0.2)
    return fades(sweep + ring * 0.6, 0.002, 0.1)


def snow_crumble(r):
    """chunks of snow breaking off and sliding away"""
    dur = 0.9
    y = _grains(dur, r, 5000, 300, 4000, 0.3)
    t = tt(dur)
    y += lp(r.standard_normal(len(t)), 300, 2) * np.exp(-t / 0.08) * 0.8
    return fades(y, 0.002, 0.1)


def bone_crack(r):
    """a sharp dry crack with a low body hit (kept short, cartoon-safe)"""
    t = tt(0.35)
    crack = hp(r.standard_normal(len(t)), 1800) * np.exp(-t / 0.006)
    crack += hp(r.standard_normal(len(t)), 2500) * np.exp(-np.maximum(t - 0.012, 0) / 0.004) * (t > 0.012) * 0.7
    body = np.sin(phase(90 + 80 * np.exp(-t * 30))) * np.exp(-t / 0.06)
    return fades(crack + body * 0.6, 0.0003, 0.05)


def rope_zip(r):
    """rope running fast through hands / over snow"""
    dur = 0.6
    t = tt(dur)
    y = bp(colored(len(t), r, 0.6), 600, 3000, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * t))
    return fades(y * np.sin(np.pi * t / dur), 0.01, 0.05)


def rope_fray(r):
    """single fibres snapping one by one"""
    dur = 2.4
    n = ns(dur)
    out = np.zeros(n)
    tm = 0.05
    while tm < dur - 0.1:
        x = hp(r.standard_normal(ns(0.02)), 3000) * np.exp(-np.arange(ns(0.02)) / SR / 0.002)
        k = ns(tm)
        out[k:k + len(x)] += x * r.uniform(0.4, 1.0)
        tm += r.uniform(0.04, 0.16) * (1.3 - tm / dur)
    return out


def rope_snap(r):
    """rope parting under load: a crack + a twangy whip"""
    t = tt(0.8)
    crack = hp(r.standard_normal(len(t)), 1200) * np.exp(-t / 0.01)
    twang = np.sin(phase(220 * np.exp(-t * 3) + 60)) * np.exp(-t / 0.18)
    whip = bp(r.standard_normal(len(t)), 800, 4000) * np.exp(-((t - 0.08) / 0.05) ** 2)
    return fades(crack * 1.2 + twang * 0.5 + whip * 0.6, 0.0003, 0.1)


def fall_whoosh(r):
    """long falling rush of air, rising in pitch"""
    dur = 1.4
    n = ns(dur)
    t = np.arange(n) / SR
    x = colored(n, r, 0.7)
    lo, hi = bp(x, 200, 800, 2), bp(x, 800, 3000, 2)
    u = t / dur
    return fades((lo * (1 - u) + hi * u) * np.minimum(1, t / 0.2), 0.01, 0.05)


def drip(r):
    """water drop in an ice cave"""
    t = tt(0.4)
    y = np.sin(phase(1400 * np.exp(-t * 25) + 700)) * np.exp(-t / 0.04)
    return fades(y, 0.0005, 0.05)


def crawl_drag(r):
    """body dragged a short way through snow"""
    dur = 0.5
    t = tt(dur)
    y = _grains(dur, r, 2500, 400, 3000, 0.25) + bp(colored(len(t), r, 1.0), 200, 900) * np.sin(np.pi * t / dur) * 0.5
    return fades(y, 0.01, 0.05)


REGISTRY.update({
    "creak": (lambda r, e: rope_creak(r), -16.0, 0.15),
    "knife": (lambda r, e: knife_draw(r), -12.0, 0.2),
    "crumble": (lambda r, e: snow_crumble(r), -13.0, 0.2),
    "bone": (lambda r, e: bone_crack(r), -9.0, 0.15),
    "ropezip": (lambda r, e: rope_zip(r), -15.0, 0.15),
    "slip": (lambda r, e: rope_zip(r) * 0.8, -15.0, 0.2),
    "fray": (lambda r, e: rope_fray(r), -15.0, 0.1),
    "snap": (lambda r, e: rope_snap(r), -7.0, 0.3),
    "fallwhoosh": (lambda r, e: fall_whoosh(r), -9.0, 0.2),
    "drip": (lambda r, e: drip(r), -19.0, 0.8),
    "drag": (lambda r, e: crawl_drag(r), -17.0, 0.1),
})


def slash(r):
    """one fast blade swipe: a bright noise sweep upward"""
    dur = 0.28
    n = ns(dur)
    t = np.arange(n) / SR
    x = colored(n, r, 0.3)
    lo, hi = bp(x, 1500, 5000, 2), bp(x, 4000, 12000, 2)
    u = t / dur
    return fades((lo * (1 - u) + hi * u) * np.sin(np.pi * u) ** 1.5, 0.002, 0.02)


def far_thud(r):
    """a body landing far below: muffled low thump with a cave tail"""
    t = tt(1.2)
    y = lp(r.standard_normal(len(t)), 250, 2) * np.exp(-t / 0.06) + np.sin(phase(70 * np.exp(-t * 4) + 30)) * np.exp(-t / 0.2) * 0.6
    return fades(y, 0.002, 0.2)


def ice_scrape(r):
    """jacket scraping along an ice wall"""
    dur = 0.8
    t = tt(dur)
    y = bp(colored(len(t), r, 0.4), 1200, 6000, 2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t)))
    return fades(y * np.sin(np.pi * t / dur), 0.01, 0.05)


REGISTRY.update({
    "slash": (lambda r, e: slash(r), -8.0, 0.2),
    "farthud": (lambda r, e: far_thud(r), -12.0, 0.7),
    "scrape": (lambda r, e: ice_scrape(r), -17.0, 0.4),
})


# ---------------------------------------------------------------- v2 sparse set (reference-style): air, ticks, 3 accents
def air_whoosh(r, dur=0.6):
    """bright 'air' whoosh for scene changes: 6-16 kHz band sweeping up, stereo sweep +-0.3"""
    n = ns(dur)
    t = np.arange(n) / SR
    u = t / dur
    x = colored(n, r, 0.3)
    lo = bp(x, 5000, 10000, 2)
    hi = bp(x, 8000, 15000, 2)
    env = np.clip(np.where(u < 0.7, u / 0.7, (1 - u) / 0.3), 0, 1) ** 1.6
    mono = (lo * (1 - u) + hi * u) * env
    th = (u * 0.6 - 0.3 + 1) * np.pi / 4
    return np.stack([mono * np.cos(th), mono * np.sin(th)]) * 1.4


def tick(r):
    """tiny UI tick for counters: 3 ms click + 2.4 kHz ping, ~30 ms"""
    t = tt(0.04)
    y = hp(r.standard_normal(len(t)), 3000) * np.exp(-t / 0.0015) * 0.6 + np.sin(TAU * 2400 * t) * np.exp(-t / 0.012)
    return fades(y, 0.0002, 0.005)


def ice_crack(r):
    """ice snapping: sharp high crack, no sub"""
    t = tt(0.45)
    y = hp(r.standard_normal(len(t)), 1500) * np.exp(-t / 0.012)
    y += modal(0.45, [(1830, 0.4, 0.08), (2950, 0.25, 0.05)], r)
    y += hp(r.standard_normal(len(t)), 2500) * np.exp(-np.maximum(t - 0.04, 0) / 0.02) * (t > 0.04) * 0.5
    return fades(hp(y, 150), 0.0003, 0.05)


def rope_snap2(r):
    """rope parting: crack + short twang, high-passed (no boom)"""
    t = tt(0.5)
    y = hp(r.standard_normal(len(t)), 1200) * np.exp(-t / 0.008) * 1.2 + np.sin(phase(330 * np.exp(-t * 3) + 120)) * np.exp(-t / 0.12) * 0.4
    return fades(hp(y, 150), 0.0003, 0.05)


def soft_thump(r):
    """landing on snow: soft body thump, high-passed at 120 Hz"""
    t = tt(0.3)
    y = lp(r.standard_normal(len(t)), 900, 2) * np.exp(-t / 0.04) + _grains(0.3, r, 2500, 600, 5000, 0.06) * 0.6
    return fades(hp(y, 120), 0.001, 0.05)


REGISTRY.update({
    "air": (lambda r, e: air_whoosh(r), -20.0, 0.05),
    "tick": (lambda r, e: tick(r), -24.0, 0.0),
    "crack": (lambda r, e: ice_crack(r), -14.0, 0.08),
    "snap2": (lambda r, e: rope_snap2(r), -12.0, 0.08),
    "thump": (lambda r, e: soft_thump(r), -16.0, 0.05),
})


# ---------------------------------------------------------------- AIR POCKET accents
def water_splash(r):
    """a boat crashing over into the sea: broadband wash with a body, plus scattered droplets (high-passed)"""
    t = tt(1.4)
    wash = bp(colored(len(t), r, 0.8), 250, 6000, 2) * (np.minimum(1, t / 0.03) * np.exp(-t / 0.35))
    drops = np.zeros(len(t))
    for _ in range(40):
        at = r.uniform(0.05, 1.1)
        f0 = r.uniform(900, 3000)
        d = tt(0.05)
        blip = np.sin(phase(f0 * (1 + 2.5 * d / 0.05))) * np.exp(-d / 0.012)
        i = int(at * SR)
        drops[i:i + len(blip)] += blip[: len(drops) - i] * r.uniform(0.05, 0.2) * np.exp(-at / 0.6)
    return fades(hp(wash + drops, 120), 0.002, 0.2)


def hull_clang(r):
    """a steel hull settling on the seabed: dull inharmonic metal ring + muffled thud, filtered as if underwater"""
    t = tt(2.0)
    ring = modal(2.0, [(147, 1.0, 0.9), (231, 0.7, 0.7), (389, 0.5, 0.5), (612, 0.3, 0.35), (877, 0.15, 0.25)], r)
    thud = lp(r.standard_normal(len(t)), 500, 2) * np.exp(-t / 0.08)
    return fades(hp(lp(ring * 0.8 + thud, 1800, 2), 120), 0.002, 0.3)


REGISTRY.update({
    "splash": (lambda r, e: water_splash(r), -12.0, 0.08),
    "clang": (lambda r, e: hull_clang(r), -13.0, 0.1),
})


def hour_tick(r):
    """the clock in the dark: a heavy, low metallic tick (like knocking on the hull), high-passed"""
    t = tt(0.7)
    y = modal(0.7, [(520, 1.0, 0.22), (1310, 0.45, 0.12), (2210, 0.2, 0.06)], r)
    y += hp(r.standard_normal(len(t)), 2000) * np.exp(-t / 0.003) * 0.8
    return fades(hp(y, 150), 0.0005, 0.1)


REGISTRY.update({"hourtick": (lambda r, e: hour_tick(r), -17.0, 0.12)})


def pressure_riser(r, dur=1.3):
    """a soft pressure swell for the one silent beat: a low, warm chord (no hiss, no tremolo) that slowly rises a
    few semitones and grows, then is cut dead where the payoff line begins. Gentle on purpose (the first, harsher
    version annoyed the user). High-passed."""
    dur = max(0.4, float(dur))
    t = tt(dur)
    u = t / dur
    glide = 2 ** (3 * u / 12)                     # up 3 semitones
    y = np.zeros(len(t))
    for f, a in ((146.8, 1.0), (220.0, 0.6), (293.7, 0.35)):
        y += a * np.sin(phase(f * glide))
    y = lp(y, 1800, 2) * (u ** 2.2)
    y[-int(0.012 * SR):] *= np.linspace(1, 0, int(0.012 * SR))
    return hp(y, 130)


REGISTRY.update({"riser": (lambda r, e: pressure_riser(r, e.get("dur", 1.3)), -19.0, 0.05)})


# ---------------------------------------------------------------- UNDER THE ICE: story sounds the user asked for
def monitor_beeps(r, dur=3.0, period=0.95):
    """patient-monitor beeps: short soft 960 Hz sine pings, one per heartbeat (period s), for `dur` s"""
    n = ns(dur)
    y = np.zeros(n)
    t = tt(0.11)
    ping = np.sin(TAU * 960 * t) * np.minimum(1, t / 0.004) * np.exp(-np.maximum(t - 0.07, 0) / 0.012)
    k = 0.0
    while k < dur - 0.1:
        a = ns(k)
        y[a:a + len(ping)] += ping[: n - a]
        k += period
    return fades(y, 0.001, 0.02)


def flatline(r, dur=1.5):
    """the flatline: one steady, quiet 960 Hz tone with soft edges"""
    t = tt(max(0.3, dur))
    y = np.sin(TAU * 960 * t) + 0.08 * np.sin(TAU * 1920 * t)
    return fades(y, 0.03, 0.08)


def rotor(r, dur=2.0):
    """helicopter rotor chop heard from inside: ~5.5 blade passes per second of filtered noise + a low thump"""
    n = ns(dur)
    t = np.arange(n) / SR
    ph = (t * 5.5) % 1
    env = np.exp(-ph / 0.06)
    y = bp(colored(n, r, 0.5), 200, 1200, 2) * env + np.sin(TAU * 70 * t) * env * 0.6
    y += lp(colored(n, r, 0.8), 400, 2) * 0.15
    return fades(hp(y, 120), 0.25, 0.25)


def sawing(r, dur=1.0):
    """a hand saw on ice: rasping strokes, back and forth ~3.5 per second"""
    n = ns(dur)
    t = np.arange(n) / SR
    env = np.abs(np.sin(np.pi * 3.5 * t)) ** 1.5
    y = bp(colored(n, r, 0.2), 1500, 5500, 2) * env + bp(_grains(dur, r, 900, 2000, 6000, 0.002)[:n], 2000, 7000, 2) * env * 0.6
    return fades(y, 0.02, 0.05)


def chops(r, dur=1.0, n_hits=3):
    """a shovel chopping through ice: a few hard hits (crack + thud) spread across `dur`"""
    y = np.zeros(ns(dur) + SR)
    for i in range(n_hits):
        h = ice_crack(r) * 0.8
        t = tt(0.3)
        h2 = lp(r.standard_normal(len(t)), 300, 2) * np.exp(-t / 0.04) * 0.9
        a = ns(i * dur / n_hits)
        y[a:a + len(h)] += h
        y[a:a + len(h2)] += h2
    return hp(y, 120)


REGISTRY.update({
    "beeps": (lambda r, e: monitor_beeps(r, e.get("dur", 3.0), e.get("period", 0.95)), -21.0, 0.05),
    "flatline": (lambda r, e: flatline(r, e.get("dur", 1.5)), -29.0, 0.05),
    "rotor": (lambda r, e: rotor(r, e.get("dur", 2.0)), -19.0, 0.05),
    "sawing": (lambda r, e: sawing(r, e.get("dur", 1.0)), -19.0, 0.1),
    "chops": (lambda r, e: chops(r, e.get("dur", 1.0)), -15.0, 0.1),
})


# ---------------------------------------------------------------- v4 (reference study 2): LAYERED story sounds
# Every story sound has a low BODY (no high-pass), a mid layer and a high texture, and reaches voice level.
def _body(r, f0=60, dur=0.5, tau=0.18):
    t = tt(dur)
    return np.sin(phase(f0 + 50 * np.exp(-t / 0.03))) * np.exp(-t / tau)


def swoosh(r):
    """transition swoosh for new places: a 15 kHz -> 6 kHz falling noise sweep + a low thud at the end"""
    dur = 0.55
    n = ns(dur)
    t = np.arange(n) / SR
    u = t / dur
    x = colored(n, r, 0.2)
    hi = bp(x, 7000, 15000, 2) * (1 - u) + bp(x, 3000, 7000, 2) * u
    env = np.sin(np.pi * np.clip(u, 0, 1)) ** 1.4
    y = hi * env * 0.8
    th = _body(r, 55, 0.4, 0.12)
    a = ns(dur * 0.62)
    y[a:a + len(th)] += th[: n - a] * 0.9
    return fades(y, 0.002, 0.03)


def big_crack(r):
    """ice giving way: a sharp crack + a deep body + a spreading crackle"""
    y = np.zeros(ns(1.0))
    c = ice_crack(r)
    y[: len(c)] += c
    b = _body(r, 48, 0.8, 0.25)
    y[: len(b)] += b * 0.9
    g = _grains(0.6, r, 300, 2500, 9000, 0.004)
    y[ns(0.05): ns(0.05) + len(g)] += g[: len(y) - ns(0.05)] * 0.4
    return fades(y, 0.0003, 0.1)


def big_splash(r):
    """a body breaking through into water: splash + low plunge + bubbles"""
    s_ = water_splash(r)
    y = np.zeros(max(len(s_), ns(1.2)) if s_.ndim == 1 else ns(1.2))
    s_ = s_ if s_.ndim == 1 else s_.mean(axis=0)
    y[: len(s_)] += s_
    b = _body(r, 70, 0.7, 0.2)
    y[: len(b)] += b * 0.8
    t = tt(0.9)
    bub = np.zeros(len(t))
    for i in range(10):
        a = ns(0.15 + r.uniform(0, 0.7))
        f = r.uniform(400, 1100)
        tt2 = np.arange(ns(0.05)) / SR
        blip = np.sin(TAU * f * (1 + 2 * tt2) * tt2) * np.exp(-tt2 / 0.015)
        bub[a:a + len(blip)] += blip[: len(bub) - a] * 0.25
    y[ns(0.2): ns(0.2) + len(bub)] += bub[: len(y) - ns(0.2)]
    return fades(y, 0.0005, 0.1)


def heavy_chops(r, dur=1.0, n_hits=3):
    """shovel blows on ice, each with a crack, a thud body and chips"""
    y = np.zeros(ns(dur) + SR)
    for i in range(n_hits):
        a = ns(i * dur / n_hits)
        for part, k in ((ice_crack(r), 0.7), (_body(r, 75, 0.35, 0.08), 1.0), (_grains(0.25, r, 500, 2000, 8000, 0.003), 0.35)):
            y[a:a + len(part)] += part[: len(y) - a] * k
    return y


REGISTRY.update({
    "swoosh": (lambda r, e: swoosh(r), -9.0, 0.05),
    "bigcrack": (lambda r, e: big_crack(r), -4.0, 0.1),
    "bigsplash": (lambda r, e: big_splash(r), -5.0, 0.1),
    "chops2": (lambda r, e: heavy_chops(r, e.get("dur", 1.0)), -6.0, 0.1),
})


# ---------------------------------------------------------------- THE SECOND BOMB
def blast(r):
    """a distant, enormous blast (shown as light, heard as a long low roar): sub drop + rolling rumble + wind rush"""
    t = tt(2.5)
    sub_ = np.sin(phase(28 + 50 * np.exp(-t / 0.4))) * np.exp(-t / 0.75)
    roll = lp(colored(len(t), r, 1.6), 300, 2) * np.minimum(1, t / 0.15) * np.exp(-t / 0.65)
    rush = bp(colored(len(t), r, 0.6), 400, 4000, 2) * np.minimum(1, t / 0.3) * np.exp(-t / 0.8) * 0.4
    return fades(np.tanh(1.4 * (sub_ + roll * 1.2 + rush)), 0.002, 0.5)


def ear_ring(r, dur=2.5):
    """burst eardrums: a thin high ring that fades (quiet)"""
    t = tt(dur)
    y = np.sin(TAU * 3900 * t) * 0.7 + np.sin(TAU * 4130 * t) * 0.3
    return fades(y * np.exp(-t / (dur * 0.6)), 0.05, 0.3)


def train_clack(r, dur=3.0):
    """a steam-era train: wheel clacks in pairs over a low rumble"""
    n = ns(dur)
    t = np.arange(n) / SR
    y = lp(colored(n, r, 1.2), 250, 2) * 0.5
    k = 0.0
    while k < dur - 0.2:
        for off in (0.0, 0.12):
            a = ns(k + off)
            c = _body(r, 90, 0.12, 0.03) * 0.8
            y[a:a + len(c)] += c[: n - a]
        k += 0.62
    return fades(y, 0.2, 0.3)


REGISTRY.update({
    "blast": (lambda r, e: blast(r), -9.0, 0.1),
    "ring": (lambda r, e: ear_ring(r, e.get("dur", 2.5)), -24.0, 0.0),
    "trainclack": (lambda r, e: train_clack(r, e.get("dur", 3.0)), -20.0, 0.1),
})


# ---------------------------------------------------------------- LAST BREATH (diver, North Sea)
def bridge_alarm(r, dur=2.0):
    """a ship's bridge alarm: two-tone square-ish beeps, soft edges"""
    t = tt(dur)
    f = np.where((t * 2.5) % 1 < 0.5, 880, 660)
    y = np.tanh(2.0 * np.sin(phase(f))) * (((t * 5) % 1) < 0.7)
    return fades(lp(y, 3000, 2) * 0.6, 0.01, 0.1)


def cable_snap(r):
    """a steel-armoured line parting underwater: a crack + a low twang + a muffled thud"""
    y = np.zeros(ns(1.4))
    c = ice_crack(r)
    y[: len(c)] += c * 0.8
    t = tt(1.2)
    tw = np.sin(phase(180 * np.exp(-t / 0.3) + 60)) * np.exp(-t / 0.35)
    y[: len(tw)] += lp(tw, 900, 2) * 0.8
    b = _body(r, 50, 0.9, 0.3)
    y[: len(b)] += b
    return fades(lp(y, 5000, 2), 0.0003, 0.2)


def diver_breaths(r, dur=6.0, rate0=0.38, rate1=0.75, fade_out=False):
    """breathing through a helmet demand valve: an inhale hiss, then an exhale of bubbles; the rate rises (panic)"""
    n = ns(dur) + 3 * SR
    y = np.zeros(n)
    k = 0.0
    while k < dur:
        u = k / dur
        rate = rate0 + (rate1 - rate0) * u
        per = 1 / rate
        g = (1 - u * 0.7) if fade_out else 1.0
        inh = bp(colored(ns(per * 0.4), r, 0.3), 1500, 6000, 2)
        inh *= np.sin(np.linspace(0, np.pi, len(inh))) * 0.5 * g
        a = ns(k)
        if a + len(inh) < n:
            y[a:a + len(inh)] += inh
        e = ns(k + per * 0.45)
        for j in range(int(10 * g) + 2):
            f = r.uniform(250, 900)
            t2 = np.arange(ns(0.06)) / SR
            blip = np.sin(TAU * f * (1 + 3 * t2) * t2) * np.exp(-t2 / 0.02) * 0.35 * g
            aa = e + ns(r.uniform(0, per * 0.4))
            if aa + len(blip) < n:
                y[aa:aa + len(blip)] += blip
        k += per
    return fades(y[: ns(dur) + ns(0.3)], 0.05, 0.3)


def sonar_ping(r):
    """the ROV's sonar: a soft high ping with an underwater tail"""
    t = tt(1.6)
    y = np.sin(TAU * 1450 * t) * np.exp(-t / 0.35) + np.sin(TAU * 2900 * t) * np.exp(-t / 0.12) * 0.2
    return fades(y * 0.7, 0.003, 0.3)


def gasp(r):
    """a sharp intake of air (waking up): a short rising breathy hiss"""
    t = tt(0.45)
    y = bp(colored(len(t), r, 0.2), 900, 5000, 2) * np.sin(np.pi * np.clip(t / 0.45, 0, 1)) ** 0.6
    return fades(y, 0.01, 0.08)


REGISTRY.update({
    "alarm": (lambda r, e: bridge_alarm(r, e.get("dur", 2.0)), -24.0, 0.1),
    "cablesnap": (lambda r, e: cable_snap(r), -6.0, 0.15),
    "breaths": (lambda r, e: diver_breaths(r, e.get("dur", 6.0), fade_out=e.get("fade", False)), -20.0, 0.1),
    "sonar": (lambda r, e: sonar_ping(r), -22.0, 0.4),
    "gasp": (lambda r, e: gasp(r), -18.0, 0.1),
})


# ---------------------------------------------------------------- THE FALL (Peru, 1971)
def prop_plane(r, dur=2.6):
    """a search plane passing high over the canopy: a propeller drone that rises and falls (doppler), muffled"""
    t = tt(dur)
    u = t / dur
    f = 95 * (1.06 - 0.12 * u)
    y = np.tanh(1.5 * np.sin(phase(f))) * 0.6 + np.sin(phase(2 * f)) * 0.3 + bp(colored(len(t), r, 0.8), 150, 1200, 2) * 0.5
    y *= 0.5 + 0.5 * np.sin(phase(f / 4))
    return fades(lp(y, 1500, 2) * np.sin(np.pi * u) ** 1.5, 0.05, 0.3)


def wading(r, dur=1.5):
    """slow steps through knee-deep water: a slosh every ~0.6 s"""
    n = ns(dur) + SR
    y = np.zeros(n)
    k = 0.0
    while k < dur:
        a = ns(k)
        sl = bp(colored(ns(0.35), r, 0.4), 300, 3000, 2) * np.exp(-np.arange(ns(0.35)) / SR / 0.1)
        y[a:a + len(sl)] += sl
        k += 0.62
    return fades(y[: ns(dur) + ns(0.3)], 0.02, 0.2)


def pouring(r, dur=1.2):
    """liquid glugging out of a can: a trickle with glug bubbles"""
    t = tt(dur)
    y = bp(colored(len(t), r, 0.3), 800, 5000, 2) * 0.4
    k = 0.0
    while k < dur:
        a = ns(k)
        t2 = np.arange(ns(0.08)) / SR
        g = np.sin(TAU * r.uniform(200, 400) * (1 + 2 * t2) * t2) * np.exp(-t2 / 0.03) * 0.6
        if a + len(g) < len(y):
            y[a:a + len(g)] += g
        k += r.uniform(0.12, 0.2)
    return fades(y, 0.03, 0.2)


def door_knock(r):
    """a wooden door / boards: two dull knocks"""
    y = np.zeros(ns(0.6))
    for a in (0.0, 0.2):
        b = _body(r, 140, 0.15, 0.04)
        y[ns(a):ns(a) + len(b)] += b
    return fades(y, 0.001, 0.1)


REGISTRY.update({
    "plane": (lambda r, e: prop_plane(r, e.get("dur", 2.6)), -20.0, 0.2),
    "wade": (lambda r, e: wading(r, e.get("dur", 1.5)), -21.0, 0.1),
    "pour": (lambda r, e: pouring(r, e.get("dur", 1.2)), -20.0, 0.1),
    "knock": (lambda r, e: door_knock(r), -16.0, 0.15),
})


# ---------------------------------------------------------------- ON THE RIDGE (Everest, first person)
def radio_static(r, dur=1.0):
    """a walkie-talkie burst: band-limited crackle with squelch clicks, gated"""
    n = ns(dur)
    t = np.arange(n) / SR
    x = bp(colored(n, r, 0.1), 600, 3500, 2) * (0.6 + 0.4 * (r.random(n) > 0.6))
    x *= 0.7 + 0.3 * np.sin(TAU * 7 * t + r.uniform(0, 6))
    x[: ns(0.02)] += np.sign(r.standard_normal(ns(0.02))) * 0.8
    return fades(np.tanh(2 * x), 0.003, 0.08)


def heartbeat(r, dur=4.0, p0=1.0, p1=0.55):
    """lub-dub, the period shrinking from p0 to p1 (it speeds up)"""
    y = np.zeros(ns(dur) + SR)
    k = 0.0
    while k < dur:
        per = p0 + (p1 - p0) * (k / dur)
        for off, v in ((0, 1.0), (0.16, 0.7)):
            b = _body(r, 52, 0.18, 0.06) * v
            a = ns(k + off)
            if a + len(b) < len(y):
                y[a:a + len(b)] += b
        k += per
    return y[: ns(dur) + ns(0.3)]


def murmur(r, dur=2.0):
    """muffled, warped voices (hallucination): formant-ish noise bands that wobble, low-passed"""
    t = tt(dur)
    y = np.zeros(len(t))
    for f0 in (300, 700, 1200):
        y += bp(colored(len(t), r, 0.3), f0 * 0.8, f0 * 1.2, 2) * (0.5 + 0.5 * np.sin(TAU * (3 + f0 / 400) * t + r.uniform(0, 6)))
    return fades(lp(y, 1400, 2) * np.sin(np.pi * t / dur), 0.1, 0.3)


def footsteps_fading(r, dur=1.8):
    """crunching footsteps in snow walking away (each quieter)"""
    y = np.zeros(ns(dur) + SR)
    k, i = 0.0, 0
    while k < dur:
        s = snow_step(r) * (1 - k / dur) ** 1.5
        a = ns(k)
        y[a:a + len(s)] += s[: len(y) - a]
        k += 0.42
        i += 1
    return y[: ns(dur) + ns(0.3)]


def phone_ring(r, dur=1.6):
    """an old landline ring (two bells trilling), cut off abruptly"""
    t = tt(dur)
    y = (np.sin(TAU * 440 * t) + np.sin(TAU * 480 * t)) * (np.sin(TAU * 20 * t) > 0) * ((t % 0.9) < 0.6)
    return fades(y * 0.5, 0.005, 0.005)


def panting(r, dur=2.0):
    """heavy breathing at altitude: fast breathy in/out"""
    y = np.zeros(ns(dur) + SR)
    k = 0.0
    while k < dur:
        for off, f0 in ((0, 1800), (0.3, 1100)):
            b = bp(colored(ns(0.28), r, 0.2), f0 * 0.5, f0 * 2, 2) * np.sin(np.linspace(0, np.pi, ns(0.28))) * 0.6
            a = ns(k + off)
            if a + len(b) < len(y):
                y[a:a + len(b)] += b
        k += 0.62
    return y[: ns(dur) + ns(0.3)]


def hit_low(r):
    """a hard, short cinematic hit for the close-ups"""
    b = _body(r, 60, 0.5, 0.12)
    c = bp(colored(ns(0.08), r, 0.2), 1500, 6000, 2) * np.exp(-np.arange(ns(0.08)) / SR / 0.015)
    y = np.zeros(len(b)); y[: len(b)] += b; y[: len(c)] += c * 0.5
    return fades(y, 0.0005, 0.1)


REGISTRY.update({
    "static": (lambda r, e: radio_static(r, e.get("dur", 1.0)), -12.0, 0.05),
    "heartbeat": (lambda r, e: heartbeat(r, e.get("dur", 4.0)), -10.0, 0.05),
    "murmur": (lambda r, e: murmur(r, e.get("dur", 2.0)), -22.0, 0.4),
    "steps": (lambda r, e: footsteps_fading(r, e.get("dur", 1.8)), -14.0, 0.15),
    "phone": (lambda r, e: phone_ring(r, e.get("dur", 1.6)), -20.0, 0.15),
    "pant": (lambda r, e: panting(r, e.get("dur", 2.0)), -18.0, 0.1),
    "hitlow": (lambda r, e: hit_low(r), -7.0, 0.1),
})


# ---------------------------------------------------------------- 40 DAYS (the Amazon)
def leaves_rustle(r, dur=2.0):
    """big leaves thrashing and snapping back as someone pushes through"""
    n = ns(dur) + SR
    y = bp(colored(n, r, 0.3), 1500, 8000, 2) * 0.3
    k = 0.0
    while k < dur:
        a = ns(k)
        sw = bp(colored(ns(0.3), r, 0.2), 800, 7000, 2) * np.exp(-np.arange(ns(0.3)) / SR / 0.08)
        y[a:a + len(sw)] += sw * r.uniform(0.6, 1.2)
        k += r.uniform(0.2, 0.45)
    return fades(y[: ns(dur) + ns(0.2)], 0.02, 0.2)


REGISTRY.update({
    "rustle": (lambda r, e: leaves_rustle(r, e.get("dur", 2.0)), -14.0, 0.1),
})
