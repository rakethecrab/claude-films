# Builds a film's finished soundtrack: SFX (timed by the picture's own timeline) + ambience bed + original score,
# with reverb, stereo placement, a mastering limiter and YouTube loudness (-14 LUFS integrated, <= -1 dBTP).
# Usage (from the project folder):  npm run sound -- test
#   1. node scripts/export-timeline.mjs <film>  ->  audio/<film>/events.json
#   2. python3 audio/build.py <film>            ->  public/audio/<film>-film.wav  (+ audio/<film>/report.md)
import hashlib
import importlib.util
import json
import os
import sys

import numpy as np
from scipy import ndimage, signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import (SR, ns, dbg, pan, place, st, write_wav, make_ir, convolve_st, integrated, true_peak, lra,  # noqa: E402
                 momentary_max, curve)
import sfx_lib  # noqa: E402
from dsp import hp, peq, shelf, bp, colored  # noqa: E402

TARGET_LUFS = -14.0   # YouTube's playback loudness
VOICE_LUFS = -16.0    # narrator level before mastering (everything else is placed around it)
DUCK_DB = -6.0        # music dips this much while the narrator speaks
CEIL_DBTP = -1.0
MUSIC_LU = -9.0       # music bed sits this far under the final loudness
WIND_LU = -15.0       # ambience bed


def limiter(x, ceil_db=CEIL_DBTP, look=0.003, rel=0.08):
    """4x-oversampled peak detection, look-ahead min filter, release one-pole (from the bridge short's mix.py)"""
    c = dbg(ceil_db)
    n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    La = max(1, ns(look))
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    kr = 1 - np.exp(-1 / (rel * SR))
    g2 = np.empty(n)
    g = 1.0
    for k in range(n):
        g = min(g1[k], g + (1 - g) * kr)
        g2[k] = g
    g3 = np.minimum(ndimage.uniform_filter1d(g2, 2 * La + 1, mode="nearest"), 1.0)
    return x * g3[None, :], g3


def seed_of(*parts):
    return int(hashlib.md5("|".join(map(str, parts)).encode()).hexdigest()[:8], 16)


def voice_chain(v):
    """reference-style voice: de-boomed, clearer, de-fizzed, dry, gently compressed (per-channel)"""
    v = hp(v, 85, 4)
    v = peq(v, 100, -8.0, 1.2)
    v = peq(v, 230, +3.5, 0.9)
    v = peq(v, 630, -5.0, 2.5)
    v = peq(v, 1700, +3.0, 1.0)
    v = peq(v, 4500, -5.0, 1.3)
    v = shelf(v, 8000, +2.0, "high")
    # de-esser: duck 6-9 kHz band when it spikes
    s_band = bp(v, 6000, 9000, 2)
    env = ndimage.uniform_filter1d(np.abs(s_band), ns(0.005), axis=-1)
    thr = np.percentile(env, 97)
    g = np.minimum(1.0, (thr / np.maximum(env, 1e-9)) ** 0.5)
    v = v - s_band * (1 - g)
    # 3:1 compression on a 30 ms RMS envelope
    rms = np.sqrt(ndimage.uniform_filter1d(v ** 2, ns(0.03), axis=-1)) + 1e-9
    thr = np.percentile(rms[rms > 1e-4], 60)
    gain = np.where(rms > thr, (thr / rms) ** (1 - 1 / 3), 1.0)
    return v * ndimage.uniform_filter1d(gain, ns(0.01), axis=-1)


def breath(r, dur=0.24):
    """soft synthetic in-breath: band-passed pink noise with two formants"""
    n = ns(dur)
    t = np.arange(n) / SR
    x = bp(colored(n, r, 1.0), 400, 7000, 2)
    from dsp import reson
    x = x + reson(x, 1200, 3) * 0.5 + reson(x, 2800, 3) * 0.4
    env = np.minimum(1, t / 0.12) * np.minimum(1, (dur - t) / 0.08)
    return x * np.clip(env, 0, 1)


def main(film):
    data = json.load(open(os.path.join(HERE, film, "events.json")))
    mixcfg_path = os.path.join(HERE, film, "mix.json")
    mixcfg = json.load(open(mixcfg_path)) if os.path.exists(mixcfg_path) else {}
    music_lu = mixcfg.get("music_lu", MUSIC_LU)
    duck_db = mixcfg.get("duck_db", DUCK_DB)
    wind_on = mixcfg.get("wind", True)
    v2 = mixcfg.get("v2_voice", False)
    pan_max = mixcfg.get("pan_max", 0.8)
    sfx_ir = mixcfg.get("sfx_reverb", 0.8)
    music_hall = mixcfg.get("music_hall", 0.35)
    fps, frames, marks = data["fps"], data["duration"], dict(data["marks"], SCENES=data.get("scenes"))
    dur = frames / fps
    N = ns(dur)

    # ---- SFX: dry + reverb send
    dry = np.zeros((2, N))
    send = np.zeros((2, N))
    voice = np.zeros((2, N))
    speaking = np.zeros(N)
    for e in data["events"]:
        if e["name"] in ("vo", "vo_full"):
            import soundfile as sf
            fn = "vo.wav" if e["name"] == "vo_full" else e["id"] + ".wav"
            v, vsr = sf.read(os.path.join(HERE, "..", "voice", film, fn), always_2d=False)
            v = np.asarray(v, float)
            if v.ndim > 1:
                v = v.mean(axis=1)
            if vsr != SR:
                g_ = np.gcd(SR, vsr)
                v = signal.resample_poly(v, SR // g_, vsr // g_)
            t0 = e["frame"] / fps
            place(voice, st(v), t0)
            if e["name"] == "vo_full":
                wpath = os.path.join(HERE, "..", "voice", film, "words.json")
                for w_ in json.load(open(wpath))["words"]:
                    a, b = ns(t0 + w_["s"]), min(N, ns(t0 + w_["e"]))
                    speaking[a:b] = 1.0
            else:
                a, b = ns(t0), min(N, ns(t0) + len(v))
                speaking[a:b] = 1.0
            continue
        gen, level_db, wet = sfx_lib.REGISTRY[e["name"]]
        r = np.random.default_rng(seed_of(film, e["name"], e["frame"]))
        x = np.asarray(gen(r, e), float)
        x = x / (np.abs(x).max() + 1e-12) * dbg(level_db)
        p = float(np.clip((e.get("x", 960) - 960) / 960 * 0.7, -pan_max, pan_max))
        xs = pan(x, p) if x.ndim == 1 else x
        place(dry, xs, e["frame"] / fps)
        place(send, xs, e["frame"] / fps, wet)
    outdoor = make_ir(1.1, seed=7, hf=1.6, pre=0.02)
    sfx = dry + convolve_st(send, outdoor) * sfx_ir
    if v2:
        sfx = hp(sfx, 120, 2)

    # ---- ambience: night wind, softer under the title card
    wind = sfx_lib.wind_bed(dur, np.random.default_rng(seed_of(film, "wind"))) * (1.0 if wind_on else 0.0)
    if wind_on:
        wind *= dbg(TARGET_LUFS + WIND_LU - integrated(wind))
    t_title = marks.get("TITLE_START", frames) / fps
    wind *= curve(N, [(0, 0.0), (0.6, 1.0), (t_title - 0.3, 1.0), (t_title + 0.4, 0.45), (dur - 0.6, 0.3), (dur, 0.0)])[None, :]

    # ---- music: film-specific score + hall reverb
    spec = importlib.util.spec_from_file_location("music", os.path.join(HERE, film, "music.py"))
    music_mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(music_mod)
    music = music_mod.build(marks, dur)[:, :N]
    hall = make_ir(2.2, seed=11, hf=1.2, pre=0.03)
    if v2:
        hall = make_ir(1.2, seed=11, hf=1.5, pre=0.02)
    music = music + convolve_st(music, hall) * music_hall
    if v2:
        music = hp(music, 60, 2)
        music = peq(music, 250, -2.0, 0.8)
        mid, side = (music[0] + music[1]) / 2, (music[0] - music[1]) / 2 * 0.5
        music = np.stack([mid + side, mid - side])
    music *= dbg(TARGET_LUFS + music_lu - integrated(music))

    # ---- voice: narrator on top, a touch of room, music ducks under it
    has_voice = speaking.any() and np.abs(voice).max() > 1e-6  # a silent placeholder voice (new film) is skipped
    if has_voice:
        if v2 and mixcfg.get("voice_chain", "kokoro") == "light":
            # ElevenLabs is already clean: just a high-pass and 3:1 levelling
            voice = hp(voice, 80, 4)
            rms = np.sqrt(np.maximum(ndimage.uniform_filter1d(voice ** 2, ns(0.03), axis=-1), 0)) + 1e-9
            thr = np.percentile(rms[rms > 1e-4], 60)
            voice = voice * ndimage.uniform_filter1d(np.where(rms > thr, (thr / rms) ** (2 / 3), 1.0), ns(0.01), axis=-1)
        elif v2:
            voice = voice_chain(voice)
            # breaths before about half of the sentence starts that follow a pause
            wpath = os.path.join(HERE, "..", "voice", film, "words.json")
            if os.path.exists(wpath) and mixcfg.get("breaths", True):
                sents = json.load(open(wpath))["sentences"]
                rb = np.random.default_rng(seed_of(film, "breath"))
                vo_t0 = next(e["frame"] for e in data["events"] if e["name"] == "vo_full") / fps
                for i in range(1, len(sents)):
                    gap = sents[i]["s"] - sents[i - 1]["e"]
                    if gap >= 0.25 and rb.uniform() < 0.5:
                        b = breath(rb, min(0.26, gap - 0.05))
                        place(voice, st(b * 0.02), vo_t0 + sents[i]["s"] - len(b) / SR - 0.04)
        else:
            voice = voice + convolve_st(voice[0], make_ir(0.5, seed=5, hf=2.0, pre=0.01)) * 0.08
        voice *= dbg(VOICE_LUFS - integrated(voice))
        if mixcfg.get("voice_chain") == "light":
            voice, _ = limiter(voice, ceil_db=-4.0)  # catch the fast consonant peaks so the master limiter stays gentle
        # smooth duck envelope: 80 ms attack before words, 350 ms release after
        env = ndimage.maximum_filter1d(speaking, ns(0.16))
        env = ndimage.uniform_filter1d(env, ns(0.35))
        music *= dbg(duck_db * env)[None, :]

    # ---- master: loudness then true-peak limiter, iterate so the result lands on target
    mix = sfx + wind + music + voice
    gain = TARGET_LUFS - integrated(mix)
    for _ in range(4):
        out, g = limiter(mix * dbg(gain))
        err = TARGET_LUFS - integrated(out)
        if abs(err) < 0.1:
            break
        gain += err
    end = curve(N, [(0, 1.0), (dur - 0.25, 1.0), (dur, 0.0)])
    out = out * end[None, :]

    dst = os.path.join(HERE, "..", "public", "audio", f"{film}-film.wav")
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    write_wav(dst, out, bits=24)

    rep = [
        f"# Sound report: {film}",
        f"- Length {out.shape[1] / SR:.3f} s ({out.shape[1]} samples @ {SR} Hz), picture {dur:.3f} s",
        f"- Integrated {integrated(out):.1f} LUFS (target {TARGET_LUFS}), true peak {true_peak(out):.1f} dBTP "
        f"(ceiling {CEIL_DBTP}), LRA {lra(out):.1f} LU, max momentary {momentary_max(out):.1f} LUFS",
        f"- Limiter: max gain reduction {-20 * np.log10(g.min()):.1f} dB",
        f"- Stems (pre-master): voice {integrated(voice) if has_voice else float('nan'):.1f}, sfx {integrated(sfx):.1f}, wind {integrated(wind):.1f}, music {integrated(music):.1f} LUFS",
        f"- {len(data['events'])} sound events: " + ", ".join(sorted({e['name'] for e in data['events']})),
    ]
    # ---- automatic checks (pass/fail)
    ok = lambda c: "PASS" if c else "FAIL"
    n_sfx = sum(1 for e in data["events"] if e["name"] not in ("vo", "vo_full"))
    per_min = n_sfx / (dur / 60)
    chk = [
        f"{ok(abs(integrated(out) - TARGET_LUFS) <= 0.5)}  loudness {integrated(out):.1f} LUFS (target {TARGET_LUFS})",
        f"{ok(true_peak(out) <= CEIL_DBTP + 0.05)}  true peak {true_peak(out):.1f} dBTP (<= {CEIL_DBTP})",
        f"{ok(-20 * np.log10(g.min()) <= 3.0)}  limiter {-20 * np.log10(g.min()):.1f} dB (<= 3)",
        f"{ok(per_min <= 16.5)}  sound effects {n_sfx} = {per_min:.1f}/min (<= 16)",
    ]
    sil = mixcfg.get("silence")
    T = {}
    if sil:
        import marks as tagmarks
        _, T = tagmarks.load(film)
    if sil and all(k in T for k in sil):
        a, b = T[sil[0]]["e"] + 0.25, T[sil[1]]["s"] - 0.05
        mono = out.mean(0)
        db = 20 * np.log10(np.sqrt(np.mean(mono[ns(a):ns(b)] ** 2)) + 1e-9)
        placeholder = json.load(open(os.path.join(HERE, "..", "voice", film, "words.json"))).get("placeholder")
        chk.append(f"{'INFO' if placeholder else ok(db < -55)}  silence between {{{sil[0]}}} and {{{sil[1]}}}: {db:.0f} dBFS over {b - a:.2f} s")
    rep += ["", "## Checks"] + ["- " + c for c in chk]
    open(os.path.join(HERE, film, "report.md"), "w").write("\n".join(rep) + "\n")
    print("\n".join(rep))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "test")
