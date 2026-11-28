# Sound design, music and mix: references vs ours (ROPE)

Scope: music, SFX, silence, ambience and mix. This report does not judge the narrator's performance or script.
It does measure how the voice sits in the mix, including the voice EQ and the pauses.
All numbers come from python analysis of `v1..v5/audio.wav` and `ours/audio.wav` (scripts and PNGs are in `ref/work_sound/`).
The speech mask for the references comes from an energy and hysteresis VAD on the 200-5000 Hz mid band.
For ours it comes from the real voice stem (the `voice/rope/*.wav` files placed at the `vo` event frames).

Caveat: the references are YouTube AAC decodes. Anything above about 14 kHz, and the "bright noise" sections in v3 (21-38 s) and v4 (30-39 s), is codec bandwidth switching, not sound design.

---

## 1. Headline numbers

| metric | v1 | v2 | v3 | v4 | v5 | **refs typical** | **ours** |
|---|---|---|---|---|---|---|---|
| Integrated loudness (LUFS) | -14.4 | -14.4 | -14.2 | -15.1 | -14.9 | -14.6 | -14.1 |
| Speech loudness, speech frames only (LUFS) | -16.1 | -16.2 | -15.8 | -17.0 | -16.3 | -16.3 | -15.8 |
| **Bed loudness in pauses (LUFS, quiet median)** | -35.3 | -32.7 | -33.4 | -33.7 | -31.5 | **-33.3** | **-23.1** |
| **Voice minus bed (LU)** | 19.2 | 16.5 | 17.6 | 16.8 | 15.2 | **15-19** | **7.3** |
| **Level drop when narrator pauses (dB, last 300 ms of speech to 100-300 ms after it)** | 17.8 | 12.7 | 16.5 | 13.6 | 15.2 | **13-18** | **3.7** |
| Pause level, mid, median dBFS | -35.8 | -33.1 | -33.0 | -32.3 | -32.8 | -33 | -21.2 |
| Mid/Side ratio, whole mix (dB) | 24.0 | 22.1 | 21.9 | 20.5 | 20.9 | 20-24 (near mono) | **12.5** |
| Side-channel level (dBFS) | -42 | -40 | -40 | -39 | -40 | -40 | **-29** |
| Speech fraction of runtime | 0.57 | 0.63 | 0.59 | 0.65 | 0.56 | ~0.6 | 0.60 |
| Pauses per minute | 67 | 70 | 66 | 57 | 80 | 57-80 | **24** |
| Pause length, median / p90 (s) | 0.43/0.62 | 0.30/0.59 | 0.34/0.58 | 0.40/0.54 | 0.35/0.52 | 0.35/0.57 | 0.39/**1.53** |
| Pauses > 0.8 s | 0 | 3 | 1 (3.3 s) | 0 | 0 | about 0 | **13 pauses > 0.6 s, up to 2.0 s** |
| Pauses of 250 ms or more that hold an audible breath (2.5-10 kHz above -45 dBFS) | 19/46 | 30/53 | 25/46 | 16/40 | 35/60 | **40-60 %** | **0/35** |
| Music tempo (onset-autocorrelation comb) | ~110 (55) | ~130 (65) | 110 | 110 | 110 (55) | **110 BPM, one at 130** | no pulse (flat) |
| Key (chroma of the pause collage) | G maj | A/D | A/E | D maj | G maj | major keys | D maj/min |
| Music ducking under speech (bass band 30-65 Hz, speech vs pause) | +4.1 | +2.8 | +1.3 | +1.3 | +3.5 | **none** (bed is just low) | -6 dB duck, but the wind and SFX do not duck |
| Short-term (400 ms) loudness spread on speech, std (dB) | 2.5 | 2.3 | 2.3 | 2.3 | 2.1 | 2.1-2.5 | 2.6 |
| Speech crest factor (p99.95 / RMS, dB) | 13.4 | 13.5 | 12.9 | 13.2 | 12.8 | ~13 | 13.5 |
| LRA (LU) | 2.6 | 2.9 | 3.2 | 3.0 | 2.3 | 2.3-3.2 | 3.0 |
| SFX events per minute (counted) | ~9 (counter ticks) | ~4 | ~1-2 | ~1-2 | ~6 | **about 2-9** | **51** (83 events in 96.8 s) |

Loudness, LRA, crest and voice compression are already in the reference range, so they are not the gap.
The gap is the bed level, the bed sound, SFX clutter, voice EQ, and the pauses with nothing (or rumble) in them.

---

## 2. References, in detail

### 2.1 Music bed
- **One music bed is always present.** It starts at frame 0 together with the voice and never stops.
  - The median bed level of every pause of 250 ms or more sits between -32 and -36 dBFS (p10 -38..-41, p90 -25..-30).
  - Not one pause in any of the five videos drops below -45 dBFS.
  - There are no stops for punchlines: the "silence" after a joke is the bed alone, about 17 dB under the voice.
- **Level.** The bed is 15-19 LU under the speech (bed -31.5 to -35.3 LUFS, K-weighted, against speech at -16 LUFS).
- **No ducking is needed or used.**
  - Bass-band (30-65 Hz) level during speech is the same as in the pauses, or 1-4 dB higher.
  - The side channel moves only 1-2 dB.
  - The bed is mixed low and left alone, so it never "pumps".
- **Style, inferred from spectra:**
  - Tonal, harmonic notes from about A2 to A5, with bright overtones up to about 6 kHz (`bed_v*.png`).
  - The notes are short, 0.3-1 s segments that change with the beat. This reads as a plucked or mallet-like instrument (pluck, marimba, piano or pizzicato type) playing arpeggios and chords, not pads.
  - A soft bass sits under it, at -35 to -45 dBFS in 35-150 Hz.
  - There is no audible drum kit and almost no hi-hat energy (the bed above 5 kHz is at the codec floor).
  - Spectral flatness in 200-4000 Hz is 0.02-0.08, so it is clearly tonal.
- **Tempo** is about 110 BPM in v1, v3, v4 and v5 (strong comb peaks at 110 and 55), and about 130 BPM in v2.
- **Key:** major keys (G major in v1/v5, D or A in v2/v3/v4). The chroma of v1 and v5 correlates at 0.86, and v2/v3/v4 at 0.81-0.94, so the channel reuses two or three bed tracks.
- **Bed spectrum** (pause frames, 1/3 octave, mid): roughly flat at -42 to -53 dB per band from 60 Hz to 5 kHz. Nothing in it booms.
- **Section changes are small and arrangement-based, never level-based.**
  - In v5 the bass is absent for the first ~19 s (35-150 Hz at -51..-65 dBFS) and comes in at the 19.6 s scene cut (-34 dBFS).
  - In v3 the bass drops out for about 5 s (40-45 s, -70 dBFS).
  - The mid band (150-2500 Hz) stays within ±3 dB for the whole video.
- **The end.** The music runs until the last frame and is cut with a ~0.3 s fade (last 0.3 s at -60 to -120 dBFS).

### 2.2 Sound effects
They are few, short, and either bright or quiet. The counts above (2-9 per minute) are mostly whooshes and ticks.
- **"Air" whooshes on camera moves and scene cuts:**
  - Occurrences: v5 at 8.7 s (camera pan to the next room), 19.5 s (hard cut, detected cut at 19.6) and 39.5 s; v2 at 46.0 s and 54.6 s (detected cut at 54.3/55.2).
  - Shape: high-passed noise with 81-94 % of its energy above 8 kHz, lasting 0.45-0.9 s. The envelope is a bell or rising cone; in the spectrogram it looks like a "cone" from about 6 to 20 kHz.
  - Level: 9-20 kHz band RMS peaks at -19 to -23 dBFS in v5 (about the same RMS as the speech, but in a band the voice does not use, so it never masks words). In v2 they are quieter (-28 dBFS).
- **UI ticks on counters and text increments** (v1 "TIMES YOU CAME OUT: n" increments at 7.4, 11.7, 15.5 and 19.7 s, plus the clock changes):
  - Each tick is a ~30-40 ms click with a short tonal ping at about 2.4 kHz.
  - The broadband level is about -30 to -32 dBFS RMS, roughly 15 dB under the voice.
  - A fast tick or ratchet burst (8-10 clicks in 0.25 s) appears at v5 52.3 s.
- **An opening transient** (v5 at 0.10 s): a short broadband hit of about 60 ms that starts the video together with the first word.
- Text pops do **not** get a sound each time. Most caption and word-emphasis animations are silent.
- There are no footsteps, foley, thuds or impacts with sub-bass content in any reference.

### 2.3 Silence, space and ambience
- **There is no ambience bed** (no wind, room tone or hum). The pauses hold only the music bed plus breath noise.
- **The voice is dry.**
  - The level falls 13-18 dB within 100 ms of a phrase ending and then sits flat on the bed.
  - There is no audible reverb tail on the voice or on the SFX.
- **The breaths are kept.** 40-60 % of pauses of 250 ms or more hold a breath (broadband 2.5-13 kHz noise, 0.2-0.3 s).
- **The pacing is tight.**
  - 57-80 pauses per minute, median 0.3-0.43 s, p90 0.52-0.62 s.
  - There are essentially no pauses over 0.7 s (one exception of 3.3 s in v3).
- **Near mono.** M/S is 20-24 dB, and the bed is also near-centre.

### 2.4 Voice in the mix (EQ, dynamics)
- **Speech LTAS (1/3 octave, normalised to 1 kHz)**, very consistent across the 5 videos (spread under 1 dB from 160 Hz to 4 kHz):
  - Below 125 Hz rolled off: 100 Hz at about -8 dB, 80 Hz at about -10 dB.
  - Warm body at 200-400 Hz (+2..+6 dB).
  - Gentle tilt of about -3 dB/octave from 200 Hz to 8 kHz.
  - 2-5 kHz about 7-9 dB under 500 Hz-1 kHz.
  - A sibilance and "air" region at 6.3-8 kHz (-2..-7 dB).
  - Steep cut above about 13.5 kHz (codec).
- **Light, even compression:** speech crest about 13 dB, 400 ms short-term loudness std 2.1-2.5 dB, LRA 2.3-3.2.

---

## 3. Ours (ROPE)

The pipeline is `audio/build.py`, `sfx_lib.py` and `rope/music.py`. The rendered stems were voice -16.0, SFX -24.9, wind -29.0 and music -26.4 LUFS before mastering; the limiter took up to 7.2 dB of gain reduction.

- **The bed is a wall of sound.**
  - Pauses sit at -21 dBFS mid (bed -23.1 LUFS), only **7.3 LU under the voice** where the references have 15-19 LU.
  - When the narrator stops, the level drops only **3.7 dB** (references: 13-18 dB).
  - In the 20-s window plots the envelope runs flat between -12 and -22 dBFS, while the references swing from -12 to -40.
- **The bed is dark and rumbly.**
  - In pause frames, 30-1200 Hz sits at -31 to -39 dB per third-octave (about 10-14 dB above the references), then falls quickly above 1.5 kHz (-49 at 5 kHz, -56 at 10 kHz).
  - Sources:
    - `wind_bed` (low rumble below 400 Hz plus 350-1400 Hz gusts, decorrelated L/R).
    - Drones on D2/A2 and even D1 (MIDI 26, 37 Hz), with `warm` low-pass filters at 400-900 Hz.
    - Timpani heartbeats on D2.
    - A 2.2 s hall reverb at 0.35 send.
- **The music has no pulse.**
  - The tempo comb is flat (best 0.30, against 0.36-0.53 in the references).
  - Each scene gets its own pad chord with 0.8-3 s attacks, drones, sparse musicbox or glock notes, and a "DEAD SILENCE" drop. This is film-score writing; the references are a constant, rhythmic, major-key 110 BPM bed.
  - The pads are what make the low-mid haze in the spectrogram (`bed_ours.png`: long flat lines over a noise floor).
- **The ducking adds movement where the references have none.** The -6 dB music duck with 80 ms/350 ms smoothing (`DUCK_DB`) pumps the music between words, while the wind and SFX stay up. Because the bed is so loud, the pumping is audible.
- **SFX clutter: 51 events per minute.**
  - Event counts: drag 19, pop 14, ropezip 8, step and step_run 13, crumble 5, type 4, flop 3 and others.
  - Most of the energy is in 200-4000 Hz (thumps, drags, crumbles, a mid-band 250-3500 Hz whoosh, 380-1280 Hz bubble pops), which is the same band as the voice. SFX peaks are set at -5 to -17 dBFS before mastering, so many sit only 5-12 dB under the voice.
  - The references use 2-9 SFX per minute, mostly above 6 kHz or as tiny ticks.
- **Wide stereo:** M/S is 12.5 dB against 20-24 dB in the references. The side channel sits at -29 dBFS against -40 (decorrelated wind, a wide hall reverb on the music, panned SFX up to ±0.8).
- **Voice EQ: ours (dry Kokoro stem) minus the reference average**, normalised over 250-4000 Hz:

  | Hz | 80 | 100 | 125 | 200 | 250 | 315 | 630 | 1250 | 1600 | 2000 | 3150 | 4000 | 5000 | 6300 | 8-12.5k |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
  | dB | +7.6 | **+12.1** | +6.2 | -5.7 | -3.1 | -2.4 | **+5.3** | -2.5 | -3.7 | -3.6 | +2.5 | **+5.7** | +5.0 | +3.9 | -2 |

  Ours is boomy (chesty 80-125 Hz), thin in the body (200-315 Hz), boxy at 630 Hz, short of clarity at 1.2-2 kHz, and harsh or fizzy at 3-6 kHz, which is typical of TTS. The references' spread at these bands is only 0.2-2.9 dB, so these differences are real.
- **The voice has a room reverb** (0.5 s IR at 0.08). The references are dry.
- **No breaths** (0 of 35 pauses), and **13 pauses over 0.6 s (up to 2.0 s)**. Those long holes are filled with the loud wind and pad rumble, so they feel empty rather than tight.
- Compression, crest factor and LRA already match the references, so do not change them.

### What makes ours sound cheaper, in short
1. The bed is 10-12 dB too loud, so the mix never breathes between phrases. Every word sits on a noise wall, and intelligibility and "polish" drop.
2. The bed is low-frequency mud and wind noise, not a clean, bright, rhythmic music track.
3. There is no tempo or groove: pad chords and drones read as "synth demo" or "student film", where the references have a steady upbeat pluck bed.
4. There are too many SFX (51 per minute) in the voice band. The references use few, bright, functional SFX, so the voice and music stay clear.
5. TTS voice colouration is uncorrected: +12 dB boom at 100 Hz, +5 dB box at 630 Hz, +5 dB fizz at 4-5 kHz. On top of that come a room reverb and no breaths.
6. The stereo is wide and noisy while the references are near mono, and the music pumps under the ducking.

---

## 4. Recipe for our synthesized pipeline

### 4.1 `audio/build.py` (mix bus)
```python
VOICE_LUFS = -16.0        # keep
MUSIC_LU   = -19.0        # was -9.0  -> bed about -33 LUFS integrated, 17 LU under the voice (refs 15-19)
DUCK_DB    = -1.5         # was -6.0  -> refs show no ducking; keep at most 1-2 dB with slow 0.25 s / 0.6 s smoothing
WIND_LU    = None         # was -15.0 -> delete the wind bed (refs have no ambience)
```
- **Wind.** Delete the `wind_bed` call. If a scene really needs weather, use a 1-3 s gust as an *event*, high-passed at 300 Hz, at -30 LU or lower.
- **Music reverb.** Change the hall from `make_ir(2.2, ..)*0.35` to `make_ir(1.2, seed=11, hf=1.5)*0.12`. Then high-pass the whole music stem at 60 Hz (`hp(x, 60, 2)`) and put a gentle dip at 250 Hz (`peq(x, 250, -2, 0.8)`).
- **Narrow stereo.**
  - Clip SFX pan to ±0.35 (`np.clip(..., -0.35, 0.35)`, was ±0.8).
  - Give the music stem M/S processing that scales S by 0.5, so the music's own M/S is about +8 dB or more.
  - Target for the final mix: M/S of 18 dB or more, side at about -38 dBFS.
- **Voice chain.** Replace the room reverb. Run this before the loudness normalisation, using `dsp.hp/peq/shelf`:
  ```python
  v = hp(v, 85, 4)                 # kill sub boom
  v = peq(v, 100, -8.0, 1.2)       # +12 dB excess at 100 Hz
  v = peq(v, 230, +3.5, 0.9)       # body (we are -3..-6 at 200-315)
  v = peq(v, 630, -5.0, 2.5)       # boxiness
  v = peq(v, 1700, +3.0, 1.0)      # clarity (we are -2.5..-3.7 at 1.25-2 kHz)
  v = peq(v, 4500, -5.0, 1.3)      # TTS fizz (+5..+6 at 4-5 kHz)
  v = shelf(v, 8000, +2.0, "high") # a little air
  ```
  - Then add a de-esser (6-9 kHz band, threshold so that it takes 3-4 dB off on "s").
  - Keep the voice **dry**: delete `convolve_st(voice[0], make_ir(0.5,...))*0.08`.
  - Check: re-measure the speech LTAS. Every 1/3-octave band from 80 Hz to 8 kHz should be within ±2 dB of the reference curve (`work_sound/a3.py` prints the difference).
- **Breaths.** Before about 50 % of sentence starts that follow a pause of 250 ms or more, place a synthetic breath:
  - pink noise band-passed 400-7000 Hz, plus resonances at about 1.2 kHz and 2.8 kHz (Q 3);
  - 0.2-0.28 s long, attack 0.12 s, release 0.08 s;
  - ending 30-60 ms before the first word;
  - level about 26 dB under the voice RMS (2.5-10 kHz band peak around -42 dBFS in the final mix).
- **Pauses (coordinate with the voice agent).**
  - Cap pauses between sentences at 0.6 s (target median 0.35-0.45 s). `voice/tts.py` `PAUSE` and the `vo` placement in the timeline should leave no hole over 0.7 s.
  - When a dramatic beat needs longer, fill it with the music bed only, never wind or rumble.
- **Expected master.** After these changes the limiter should take 2-3 dB at most (it took 7.2 dB), and the pause-drop metric should reach 13-17 dB.

### 4.2 Music: rewrite `audio/<film>/music.py` as a constant groove bed
The target is "light, rhythmic, major-key animation bed", synthesized with what is already in `instruments.py`.
- **Tempo** 108-112 BPM (one beat about 0.545 s), straight 8ths. Key G or D major, or the film's key.
- **Loop** a 4-chord, 2-bars-per-chord progression for the whole film, I-V-vi-IV (G-D-Em-C) or I-vi-IV-V. One chord change every 2.18 s at 110 BPM.
- **Layers** (levels relative to the pluck = 0 dB):
  1. **Lead pluck or marimba arpeggio** on 8ths over 2 octaves (MIDI 55-79): `I.pluck(f, vel=0.45-0.55, bright=0.7, dur=0.35)` alternating with `modal`-based marimba notes (modes 1 : 3.9 : 9.2, decay 0.25 s). Accent beats 1 and 3 with vel +0.1. Pan ±0.15.
  2. **Bass:** root on quarter notes (MIDI 31-43), sine plus 0.3x 2nd harmonic, 10 ms attack, 0.3 s decay, low-passed at 250 Hz. Level -4 dB. This is the layer to drop or add at section boundaries.
  3. **Chord bed:** a short, soft `pad` (att 0.05, rel 0.3, warm 2500) re-struck every half bar at -10 dB, so there are no long-attack swells.
  4. Optional **glock or musicbox counter-melody** on bar 1 of every 4 at -8 dB, for sparkle.
  5. Optional **soft shaker** on 16ths (band-passed noise 5-10 kHz, 25 ms) at -22 dB. The references have very little HF in the bed, so keep it subtle or leave it out.
- **No drones below 70 Hz, no timpani heartbeat, no cymbal swells.** Remove MIDI 26 and 38 drones.
- **Arrangement.**
  - The music starts at frame 0 and plays the whole film.
  - Intro of 15-20 s without the bass; bass in at the first big scene cut, with a whoosh (as in v5).
  - At one or two emotional beats, drop the bass and arpeggio density (8ths to quarters) for 4-5 s. **Never go fully silent.** The "DEAD SILENCE" drop is the opposite of the reference format; if it stays, keep only the pluck at -6 dB.
  - The mid band (150-2500 Hz) of the bed should stay within ±3 dB all film. End with a 0.3 s fade on the last frame.
- **Target bed spectrum** in the final mix (pause frames, 1/3 octave, mid): -42 to -50 dBFS flat from 60 Hz to 5 kHz.
- **For a dramatic film like ROPE**, keep the same principle (a constant, quiet, pulsed bed) but use a minor-key progression (i-VI-III-VII), 90-100 BPM, pluck plus soft bass. Do not use pad drones.

### 4.3 SFX (`sfx_lib.py` plus the timeline events)
- **Budget:** 4-10 SFX per minute, not 51. Only these kinds:
  1. **`air_whoosh`** on every camera move between rooms or scenes and on every hard cut:
     - `colored(n, r, 0.3)` → `bp(x, 6000, 16000, 2)`, 0.5-0.8 s;
     - envelope `sin(pi*u)**1.5`, or a rising cone that peaks at 70 % of its length;
     - a pitch/band sweep upward (center 7 kHz to 12 kHz), stereo sweep ±0.3;
     - level: 6-16 kHz RMS about 3-6 dB under the voice RMS.
     - Replace the current 250-3500 Hz `whoosh`, which masks the voice.
  2. **`tick`** for counters, clocks, list items and number changes:
     - a 2-4 ms high-passed click plus a 2.4 kHz sine ping, decay 25 ms, total under 40 ms;
     - level about 15 dB under the voice RMS (peak about -20 dBFS);
     - for rapid count-ups, a burst of 8-10 ticks in 0.25 s.
  3. **`open_hit`** on frame 0 to 3: a 60 ms broadband transient, low-passed at 6 kHz, -10 dB under the voice.
  4. At most 1-3 **story accents** per film (snap, impact):
     - high-passed at 120 Hz, no sub booms (`big_hit` boom 40 Hz, `far_thud` 30-70 Hz, timpani);
     - peak 6 dB or more under the voice peak;
     - reverb send 0.1 or less.
- **Remove** steps, drag, crumble, ropezip, slip, scrape, creak and flop from narration-covered sections. If kept for a visible action with no voice over it, play them at -12 dB from their current `REGISTRY` levels, high-passed at 150 Hz.
- **Text pops stay mostly silent.** Give a sound only to a hero word card (the big red emphasis text), never to every caption word. The current 14 bubble `pop`s per film should drop to 0-3, and those should use the `tick` sound.
- **Reverb sends** drop to 0.05-0.1 for all SFX (outdoor IR at 0.8 is gone). The references are dry.

### 4.4 Acceptance checks (re-run `work_sound/vad2.py`, `a4.py`, `a5.py`, `a3.py`, `tempo2.py` on the new render)
- Voice minus bed: 15-19 LU. Pause drop: 13 dB or more. Pause mid median: -32 dBFS or lower.
- M/S: 18 dB or more. Side: -36 dBFS or lower.
- Tempo comb peak: 0.45 or more at 110 (or the chosen tempo).
- Pause p90: 0.65 s or less; no pause over 0.8 s.
- Breaths: in 40-60 % of pauses of 250 ms or more.
- SFX: 10 per minute or fewer.
- Speech LTAS within ±2 dB of the references from 80 Hz to 8 kHz.
- Integrated -14 LUFS, true peak -1 dBTP or lower, limiter gain reduction 3 dB or less.

---

## 5. Top 10 changes, ranked by impact on "expensive vs cheap"
1. **Turn the bed down by 10-12 dB.** `MUSIC_LU` -9 → -19, so voice minus bed goes from 7 LU to about 17 LU and the mix drops 13-18 dB when the narrator pauses.
2. **Delete the wind ambience bed** (`WIND_LU`). The references have no ambience; ours is a constant low rumble and the main source of "noise wall".
3. **Replace the pad and drone score with a constant 110 BPM major-key pluck/marimba and soft bass groove** that plays from frame 0 to the end. Vary it only by adding or removing the bass; never stop it.
4. **Cut SFX from 51 to under 10 per minute.** Keep air whooshes (6-16 kHz) on camera moves and cuts, tiny 2.4 kHz ticks on counters and number changes, and 1-3 story accents. Remove foley and mid-band clutter.
5. **EQ the Kokoro voice:** HPF 85 Hz, -8 dB at 100 Hz, +3.5 at 230 Hz, -5 at 630 Hz, +3 at 1.7 kHz, -5 at 4.5 kHz, +2 dB shelf at 8 kHz, plus a de-esser.
6. **Make the voice dry** (remove the 0.08 room reverb) and cut SFX and music reverb (music hall 0.35 → 0.12, SFX send 0.05-0.1). The references show no tails at all.
7. **Remove the sub-bass content:** D1/D2 drones, timpani heartbeats, the 40 Hz `big_hit` boom and `far_thud`. High-pass the music at 60 Hz and the SFX at 120 Hz.
8. **Tighten the pauses** to median 0.35-0.45 s and at most 0.6-0.7 s (13 of ours are over 0.6 s, up to 2 s). Add synthetic breaths in about 50 % of pauses.
9. **Narrow the stereo image** to near mono: M/S 12.5 → 18 dB or more (S×0.5 on music, SFX pan ±0.35, no decorrelated beds).
10. **Drop the -6 dB ducking** to at most -1.5 dB with slow smoothing, since a low, steady bed needs no pumping. Once the bed is down, the limiter gain reduction should fall from 7.2 dB to 3 dB or less.
