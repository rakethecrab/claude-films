# Sound design study: SFX, foley, impacts, whooshes, ambience (refs vs ours)

Method (all scripts and images are in /tmp/claude-0/study/sfx/: an.py, blobs.py, holes.py, spec.py, spec_*.png, *_frames.jpg)
- Mono 32 kHz mixdowns; STFT, 10 ms hop. The voice is masked with the Scribe word times (+-30-60 ms).
- Cuts found from 30 fps frame differences (22-39 cuts/min found in every video, close to our own counts).
- Annotated log-frequency spectrograms (word bars, cut ticks), with frame strips for each candidate event to see what it goes with.
- Scribe's audio-event tags are almost useless here: one "[water splashing]" in AIR POCKET and "[continuous background music]" in tt5/tt6. Nothing else was tagged.
- Limitation: we only have the final mixes, so there is no stem separation (no torch/demucs). Music drums and SFX overlap in the reference mixes, so per-minute counts of "onsets" are approximate. The spectrum and level measurements below are robust.

## 1. Biggest finding: what fills the space between words (the "bed")

Level of the non-voice frames minus the voice frames, per octave band, median dB:

| video | 63 Hz | 125 | 250 | 500 | 1k | 2k | 4k | 8k | 12k |
|---|---|---|---|---|---|---|---|---|---|
| tt1..tt6 (range) | -3..0 | -10..-5 | -19..-12 | -15..-10 | -12..-8 | -14..-11 | -19..-12 | -22..-18 | -22..-18 |
| leapy_oven | -1.7 | -11.8 | -14.0 | -14.7 | -9.4 | -12.0 | **-5.6** | **-5.5** | -9.2 |
| leapy_beers | -9.6 | -18.3 | -14.4 | -10.4 | -6.7 | -12.8 | -10.8 | -8.1 | -6.1 |
| **undertheice** | **-16.1** | **-26.9** | -23.9 | -8.2 | -9.7 | -19.6 | **-33.0** | **-41.3** | -35.2 |
| air-pocket | -14.2 | -22.2 | -24.5 | -9.7 | -14.3 | -25.6 | -36.6 | -44.5 | -35.4 |
| the-mailbox | -13.5 | -20.7 | -26.6 | -7.3 | -14.7 | -24.1 | -37.0 | -44.0 | -35.2 |

- **The references' bed covers the full frequency range.**
  - The 63 Hz band in the gaps sits at about voice level (tt) or within 2-10 dB of it (leapy).
  - 4-12 kHz sits within 5-22 dB of the voice.
  - leapy adds a continuous noise-like ambience: a fire roar/crackle through the whole oven film, and a hospital/room bed in beers. It is visible as a grey wash across 2-15 kHz under every word (spec_leapy_oven_*.png).
- **Our bed is a narrow mid-band band.**
  - Almost all of its energy is at 500 Hz-1 kHz: the marimba/pluck.
  - Lows are 15-25 dB weaker than the refs'.
  - Highs (4-12 kHz) are 15-35 dB weaker than the refs'.
  - When the voice stops, the spectrum collapses to a thin pluck, and the spectrograms show black columns (spec_undertheice_*.png).
- **Overall gap level vs voice:**
  - refs: -12.6 to -16.6 dB (median of gaps ≥ 0.25 s)
  - ours: -17.5 (UNDER THE ICE), -19.2 (AIR POCKET), -18.7 (THE MAILBOX)
  - Our sound report agrees: music stem -34.3 LUFS and SFX stem -29.2 against voice -16.1.
- **Low-end drop-outs** (30-150 Hz falls by more than 15 dB for at least 0.2 s):
  - ours: 27 (UNDER THE ICE), 37 (AIR POCKET), 28 (THE MAILBOX)
  - leapy: 1 and 9; tt: 1-17
  - Cause on our side: a decaying sine bass on quarters, plus SFX high-passed at 120 Hz, plus a high-passed voice. The floor keeps vanishing.
  - In tt2/tt3 the drop-outs are deliberate "stops" at punchlines (bass cut for about 0.3 s, then back in). Ours happen at random.
- **Short-term level variation (1-second blocks):**
  - refs: 1.5-3.3 dB
  - ours: 2.8 (UNDER THE ICE), 3.9 (AIR POCKET), 4.6 (THE MAILBOX)
  - So ours "breathes" in and out more, mostly from gaps that fall back to almost nothing.

=> This is the main sonic reason our films feel thin, "stale" and amateur. A pro short sounds like a continuous, full-range wall (bass + texture + air) with the voice on top. Ours sounds like a dry voice over a quiet music box.

## 2. Literal foley under the narration (leapy, the genre closest to ours)
Each event below was checked in the spectrogram and the frames (leapy_frames.jpg):
- leapy_oven
  - 32.3 s "pulled the iron door shut": metallic clang (harmonic partials 2.5-6 kHz)
  - 36.2 s "wheels ... melted": 8-15 kHz sizzle
  - 39.5-41 s "bricks cracking": crackle band
  - 46.0 s "iron door creaked open": creak partials 3-5 kHz
  - plus a continuous fire bed for the whole film
- leapy_beers
  - 2.0 s ER doors swing open: whoosh + low body
  - 37.0 s "dragged a whole crate": a 1.5 s scrape/noise burst + sparkle
  - 41-42 s glass clinks
- Properties:
  - About 4-6 clear story sounds per film, lasting 0.5-1.5 s.
  - **Placed UNDER the voice, on the word that names them**: 0.8-1.0 of each event window overlaps speech.
  - Peaks reach the voice's level in the HF band (+5..+7 dB full-band window max vs the voice median).
  - Usually 2 layers (body/low + texture/high).
  - Most video cuts get no sound.
- Ours: comparable count and timing. UNDER THE ICE has 13 events (14.6/min): air x3, crack, splash, tick, sawing, chops, rotor, flatline x2, beeps+thump. They are also mostly under the voice (0.5-1.0 overlap). So "too few SFX" is NOT the problem.
- The differences are:
  1. Ours are single-layer, clean synthetic tones/noise.
  2. They are short.
  3. They are high-passed at 120 Hz (build.py), so impacts have no body.
     - Peak levels in REGISTRY are set low: flatline -29, tick -24, beeps -21, air -20, sawing/rotor -19 dBFS before the master.
     - e.g. the rotor (32.6-36.5 s) is barely visible over the bed.
  4. There is no continuous location ambience. CLAUDE.md bans an ambience bed ("no wind"). For leapy, the bed is half of the realism: the fire is ALWAYS there.

## 3. Transitions, cuts, captions and pops
- **Do cuts get a whoosh? Not systematically, in any video.**
  - A >12 dB rise in the 7-15 kHz band within -0.3/+0.2 s of a cut, in voice-free frames:
    - tt: 5-28 % of cuts (random times: 22-34 %)
    - leapy: 14-18 % (random: 26-30 %)
    - ours: 26-36 % (random: 31-40 %)
  - Same for a sub hit.
  - So nobody mickey-mouses every cut.
- **What the TikTok refs do instead:**
  - A few **section transitions** get one big layered swoosh (8-15 kHz falling sweep, 0.4-0.6 s) plus a low thud, louder than the voice in the HF band (+30 dB air-band rise). Examples:
    - tt5 19.3 s, into "A sociologist studied this" (the "Study:" reveal)
    - tt5 8.5 s "Next door", 42.8 s "Six forty", 66.5 s
    - tt1 7.37 s (alarm-clock "Six forty")
    - tt2 8.79 s (house exterior)
    - tt6 28.3 s (data reveal)
  - That is about 2-5 per film: one at each change of place or time, or at a "reveal".
  - Ours: 3 "air" whooshes per film, but at -20 dBFS peak, 6-16 kHz only, and with no low layer. They are not heard as a transition.
- **Music "stops"** (bass/beat drops out for 0.2-0.5 s right before a punch line, then returns):
  - tt2: 17 low-end drop-outs, clustered at punchlines (e.g. 10.1, 10.8, 11.7 s)
  - tt5: a 1.5 s dip at 17-18.8 s ("And no, you're not the bad guy"), then the swoosh into the study at 19.3 s
  - Ours does this only once (the one silence before the payoff).
- **Caption words and keyword pops**: no measurable pop/click sound in any reference. The pop-text and caption changes in tt1 (DISHES., A CHORE... OR A COMMENT) show no transient. Our rule "text pops are silent" matches.
- **No risers** were found in any reference: no long upward noise sweep before a reveal (checked spectrograms around every reveal). There are also no stingers or booms on the hook line.

## 4. Loudness and layering summary
| | refs | ours |
|---|---|---|
| non-voice bed vs voice (gaps) | -13..-16 dB, full range | -17.5..-19 dB, mid-only |
| 63 Hz in gaps | 0..-10 dB vs voice | -14..-16 |
| 4-12 kHz in gaps | -5..-22 | -33..-44 |
| story SFX per film | leapy about 4-6 clear + continuous ambience; tt about 2-5 transition swooshes | 13 (14.6/min), no ambience |
| SFX layering | 2 layers (body + texture), low end kept | 1 layer, HP 120 Hz |
| SFX peak vs voice | at voice level in their band | quiet (-19..-29 dBFS pre-master) |
| sounds on every cut | no | no (OK) |
| text-pop sounds | none | none (OK) |

## Fixes for our pipeline (audio/build.py, sfx_lib.py, mix.json, CLAUDE.md)
1. **Add a per-location ambience bed** (code-synthesized, continuous, from frame 0):
   - under-ice water rumble/bubbles; cold-air room tone; helicopter-cabin hum; hospital room tone with a faint monitor
   - level -22..-26 dB under the voice, full range: some 60-120 Hz plus a 4-10 kHz air layer
   - cross-faded at each change of place
   - This means reversing the "no ambience bed" rule. The old wind bed was disliked because it was a generic hiss; a story-specific bed is what leapy does.
2. **Fill the spectrum of the music/bed**:
   - a sustained sub/bass note that does not decay to zero between quarters
   - a soft continuous high texture (shaker/noise-hat on 16ths at -30 dB, or the ambience above)
   - raise the bed so that gaps sit about 13-15 dB under the voice, not 18-19 dB
   - target: fewer than 10 low-end drop-outs per film
   - Add a check in finish.py: gap octave levels at 63 Hz ≥ -10 dB and 8 kHz ≥ -25 dB vs voice.
3. **Make story SFX layered and audible**:
   - every SFX = low body (40-200 Hz, not high-passed) + mid character + HF texture
   - raise the REGISTRY peaks by about 8-10 dB, so they reach the voice level in their band for 0.3-1 s on the named word
   - keep the 120 Hz high-pass only for the "air"/tick UI sounds
4. **Turn the 3 "air" whooshes into 2-4 real section swooshes**:
   - a 0.4-0.6 s falling 15→6 kHz sweep plus a soft 50-80 Hz thud
   - only on a change of place or time, or a reveal (flashback start, the "80 minutes" clock, the hospital), not on every cut
5. **Use 2-4 short music "stops"** (0.3 s bass/beat drop, return on the punch word) before key punch lines, besides the one true silence.
6. Keep text pops silent and keep cuts mostly unsounded. Both match the references.
