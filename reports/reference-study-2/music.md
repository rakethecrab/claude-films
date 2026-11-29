# THE MUSIC: reference vs ours

## Method
- I extracted the audio of all 11 videos and **separated each into music+SFX and voice stems** with an MDX-Net instrumental model (UVR-MDX-NET-Inst_HQ_3, ONNX, run locally with onnxruntime; scripts in `/tmp/claude-0/study/music/scripts/`, stems in `/tmp/claude-0/study/music/stems/`). Leapy's voice almost never pauses (0.8 s of gaps in 57 s), so measuring in the gaps alone would not have worked.
- On the music stem I measured gated loudness (BS.1770) against the voice stem, band energy, stereo side/mid, chroma key (Krumhansl), tempo (autocorrelation of spectral flux), sudden hits (+9 dB in 50 ms), section changes (spectral novelty) and how often cuts land on music onsets (cuts found by frame difference).
- I also read spectrograms (`/tmp/claude-0/study/music/spec_*_inst_0.png`, the first 30 s of each music stem).
- Caveat: the "music" stem also holds the SFX. That matters most for ours, where the beeps, rotor and flatline show up as hits and section changes.

## Numbers

| video | music under voice (LU) | sub 20-60 Hz share | 400-1000 Hz share | centroid | side/mid | L/R corr | tempo (AC peak, strength) | key | hits |
|---|---|---|---|---|---|---|---|---|---|
| tt1 | 16.2 | **-4.1 dB** | -13.9 | 154 Hz | -12.7 dB | 0.90 | none clear (61/128, 0.03) | C/F maj | 22 |
| tt2 | 15.9 | -8.3 | -10.0 | 393 | -8.2 | 0.74 | 64.5 (0.13) | F maj / D min | 19 |
| tt3 | 16.6 | -7.3 | -11.3 | 232 | -7.5 | 0.70 | 72 (0.39) | F maj / D min | 9 |
| tt4 | 12.7 | -4.6 | -11.4 | 191 | -11.5 | 0.87 | 55-72 (0.19) | F maj / D min | 9 |
| tt5 | 13.6 | -5.7 | -11.7 | 1144 | -9.6 | 0.80 | weak (55, 0.09) | D min | 11 |
| tt6 | 15.2 | -3.6 | -13.4 | 509 | -7.5 | 0.70 | 60/80/120 (0.2) | D min | 3 |
| leapy_oven | 13.6 | -8.7 | -10.3 | 862 | -5.9 | 0.59 | 80 (0.10) | D min | 16 |
| leapy_beers | 12.2 | -8.4 | -5.5 | 1779 | mono | 1.00 | weak (56, 0.08) | D min | 22 |
| **undertheice** | 16.4 | **-34.1** | **-2.5** | 839 | **-21.1** | 0.98 | **92.3 (0.13)** | A min | 8 (mostly SFX beeps) |
| **air-pocket** | 16.7 | -33.4 | -3.9 | 748 | -20.9 | 0.98 | **92.3 (0.20)** | A min | 11 |
| **the-mailbox** | 17.0 | -34.3 | -4.5 | 669 | -20.8 | 0.98 | **92.3 (0.29)** | A min | 9 |

(Band shares are dB of the music stem's total energy. Hits are sudden jumps of +9 dB or more inside 50 ms.)

Mix context: the whole-mix gaps between words in ours are **digital silence**. In the gaps the sub band's 10th-percentile level is -87 to -96 dBFS in ours, against -51 to -77 dBFS in the references. The reference gaps are never empty: some sub, noise or tail is always there.

## What the reference music is

**TikTok channel (tt1-6): lo-fi, warm and bass-heavy.**
- Most of the energy sits below 150 Hz (centroid 150-500 Hz): a moving bass line plus sub.
- Sustained keys/pad chords in the 100-500 Hz range ring for 1-2 s, with long decays.
- Soft broadband "shh" transients (brushes or vinyl) and an occasional sub boom.
- In tt3 a plucked bass walks about 2 notes per second for 21 s. Then, on the story's turn at 21.2 s, the arrangement changes: soft drums come in on a steady pulse with chords on top.
- tt6 holds long bass notes (~45 Hz and ~110 Hz) for several seconds, and the chord changes come every ~2-5 s.
- Slow or half-time feel (55-80 BPM). The pulse is weak or swung (autocorrelation strength 0.03-0.2): it is **felt, not ticked**.
- Mostly D minor / F major.
- Clearly stereo: side/mid -7.5 to -12.7 dB, L/R correlation 0.70-0.90.

**leapy (closest genre): a cinematic tension underscore plus sound design, not a groove.**
- A noisy textural bed, with a band of filtered noise at 3-6 kHz in oven 3-11 s.
- Sporadic low bass notes, pitched hits, **risers into reveals** (beers 0-6 s noise swell into a big **sub boom at ~2-4 s**), then a light arpeggio layer.
- Pulse ~80 BPM or barely there. D minor.
- Music sits **12-14 LU under the voice**, louder than ours.
- Sections change every 4-15 s: oven at 3.2, 11.4, 25.4, 38.4, 45.8 and 50.0 s; beers at 6.5, 15.9, 22.0, 25.8, 34.0, 40.0, 43.6 and 49.6 s.
- 16-22 hits per film: booms and stabs on story beats.

**Cuts on beats:** I found no strict beat-sync in the references. Cuts land on a music onset only about 1-2x as often as chance (tt1 11/32 vs 6.8 by chance, tt6 13/26 vs 5.4, the others near chance), and ours sits at the same rate (undertheice 12/33 vs 6.6). The references sync **hits and section changes to story beats**, not cuts to a metronome.

## Why ours feels stale (ranked)

1. **It is the same piece every time.** All three films measure **92.3 BPM, A minor**, with the same i-VI-iv-V loop (Am-F-Dm-E, 2 bars each = a 20.9 s loop played ~2.5 times) and the same pluck + marimba 8th-note arpeggio. The spectrogram of undertheice is a **rigid grid** of identical note blips from 0 to 53 s. Its only arrangement events are the bass entering at 9.5 s, one 4 s thinning, a low-pass and the payoff lift. A regular viewer hears the same jingle on every Short.
2. **A metronomic 8th-note tick at 92 BPM, against slow, felt pulses (55-80) in the references.** Even, unaccented, unswung 8ths sound like a music box or a phone-game loop. They fight the speech rhythm instead of breathing under it.
3. **Thin, toy-like timbre in the wrong band.** Our music puts its energy at **400-1000 Hz (-2.5 dB, the loudest band)**: the voice's own band. Below 60 Hz there is **nothing** (-34 dB, because the rules high-pass the music at 60 Hz). The references are the reverse: -4 to -9 dB of sub, dark and warm, out of the voice's way. Ours is pure sine partials with no noise, no texture and no room, so between notes it falls to digital silence, and "gaps" in the film feel dead.
4. **Mono and dry.** Side/mid is -21 dB (correlation 0.98, because the rules cap pan at ±0.35 and music side ×0.5), against -7 to -13 dB in the references. On phone speakers that hardly matters, but on headphones (much of Shorts viewing) ours sounds small and flat.
5. **No sound-design musicality.** The references (especially leapy) use **risers into reveals, sub booms on the hook and the twist, reverse swells and drop-outs**. Our rules forbid "drones, timpani or swells" and allow one silence. That removes exactly the tools that make tension feel cinematic.
6. **Slightly too quiet.** We sit 16.4-17 LU under the voice. leapy sits 12.2-13.6 and TikTok 12.7-16.6 (median ~15). Because ours lives in the voice band, it can't be turned up without masking speech. Fix item 3 first, then raise it.

## Recipe: what to synthesize in numpy (`audio/<film>/music.py`)

Target: **dark, warm, wide underscore with a felt half-time pulse, re-arranged at every story beat.**

**Tempo and key.**
- 70-84 BPM, half-time feel.
- Vary per film: key (D, E, F#, C minor...), tempo ±10 and progression (i-VI-III-VII, i-iv-VI-V, i-VII-VI-VII) so no two films share a loop.
- Chord changes every 1 bar (~3 s), not every 2.

**Layers.**
- **A. Sub/bass (always on, from frame 0).**
  - Sine plus a little 2nd harmonic, at the chord root in octave 1-2 (37-65 Hz fundamental).
  - Long notes (1-2 beats) with an 80 ms attack and slow release, plus a moving line in the middle sections (2 notes/s, steps and approaches).
  - Light sidechain-style pump (gain dips 3 dB on each kick/beat).
  - High-pass the music at **28-30 Hz instead of 60** (change the rule).
- **B. Warm pad.**
  - 3-5 detuned saws per note (±7-12 cents), summed, low-passed at 900-1400 Hz with a slow LFO on the cutoff (0.1 Hz).
  - Different detune and delay on L/R (Haas 8-15 ms), giving side/mid ≈ -9 dB.
  - Long attack (0.3-0.8 s), so chords bloom rather than blip.
- **C. Texture bed (the missing "air").**
  - Pink noise band-passed at 2-6 kHz at about -30 dB (relative to the music peak), slow amplitude drift, plus sparse vinyl-crackle impulses (random clicks, 5-15/s, low-passed) and tape hiss.
  - This keeps the gaps alive and sits *around* the voice, not on it.
- **D. Lead/keys, sparse.**
  - Felt-piano or Rhodes-like tones: modal synthesis with inharmonic partials, soft hammer noise, 1-2 s decay, a little chorus.
  - 1-3 notes per bar, a motif of 3-4 notes that returns at the payoff in major.
  - No constant 8th arpeggio. If you want one, use 16th-note arps only in the "danger" section, low-passed and panned wide, at -6 dB.
- **E. Soft drums (only in the middle sections).**
  - Kick: sine 110→45 Hz pitch drop over 60 ms, plus a click.
  - Snare/rim: noise band-passed at 1.5-4 kHz with a 120 ms decay, on beat 3 (half-time).
  - Shaker/hat: 16th noise ticks at 7-12 kHz with swing (the 2nd and 4th 16ths delayed 15-25 %) and velocity variation of ±30 %.
- **F. Story hits (the reference "hits", 6-10 per film; these count as music, not SFX).**
  - **Sub boom** (sine 60→30 Hz, 1.5 s decay, plus low-passed noise burst) on the hook frame, on the twist and on the payoff.
  - **Riser** (white noise through a band-pass sweeping 300 Hz→6 kHz over 2-4 s, with a rising gain curve and a pitched saw glide underneath) that **cuts off hard** one frame before a reveal line.
  - **Reverse swell** (a pad note reversed over 1 s) into section changes.
  - **Drop-outs**: mute everything except the sub for 0.5-1 s on a punch line ("Wrong."), then slam back.

**Arrangement** (keyed to the script `{tags}`, like now, but with real sections):

| section | time | what plays |
|---|---|---|
| Cold open | 0-~6 s | boom on frame 0 + sub + pad + texture, no drums |
| Backstory | ~6-10 s | moving bass line + keys motif |
| Danger | `{danger}` | riser lands → drums + pad open (cutoff up) |
| Ordeal | — | drums drop to kick only, sub pulses like a heartbeat, pad closes (keep the existing low-pass idea) |
| Silence | `{reach}` | the one silence (keep it) |
| Payoff | `{payoff}` | boom + full band in relative major, motif in major |

That gives ~6-8 section changes per minute, like the references. Right now the only changes in ours are the bass entry, one thinning, the low-pass and the lift.

**Mix.**
- Music **13-14 LU under the voice** (`music_lu` ≈ -16/-17 instead of -19).
- Sidechain the pad and keys (not the sub) to the voice by 3-4 dB, plus a static -3 dB dip at 1.5-3 kHz on the music bus, so the louder music doesn't mask words.
- Pan up to ±0.7 for pad, texture and hats. Keep bass, kick and voice centred.
- Add a short stereo room (~0.6 s) to keys and snare.
- Keep the music high-pass at 30 Hz, and keep the -14 LUFS master.

**Rule changes this needs (CLAUDE.md SOUND):**
- Music high-pass 60 Hz → 30 Hz.
- Allow risers, booms and reverse swells as *music* hits on 4-8 story beats.
- Raise music to 13-15 LU under the voice.
- Allow pan ±0.7 for music (drop the ×0.5 side).
- Replace the "plucks/marimba on 8ths, 90-110 BPM" spec with "half-time 70-84 BPM, sub + pad + texture, re-arranged per story section".
- New key, tempo and progression per film.

## Legal non-synth options
- **YouTube Audio Library** (free, cleared for monetised YouTube; the best match is the "Cinematic / Dark" and "Hip Hop & Rap / Calm" lo-fi categories). Check each track's attribution flag.
- **Epidemic Sound or Artlist** (paid subscription; they clear Content ID for the subscriber's channel and have stems, so you can drop the drums during the ordeal).
- **Uppbeat** (free tier needs a credit line and has a monthly cap; Premium removes both).
- Avoid "free" Pixabay or random CC tracks for monetised Shorts: Content ID false claims are common.
- Hybrid: keep the synthesized story hits (booms, risers, ECG) and lay a licensed lo-fi/cinematic bed under them.

The current channel rule is "everything synthesized", so a library is the user's call. The numpy recipe above gets most of the way there without one.
