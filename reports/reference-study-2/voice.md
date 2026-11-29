# THE VOICE: narration performance, refs vs ours

Method (all code in `/tmp/claude-0/study/voice/`): audio extracted to 16 kHz mono; word/sentence segmentation from the
Scribe transcripts; numpy YIN pitch tracker (70-420 Hz, octave-error guard of +-9 st around the video median) evaluated
only inside spoken words; word loudness = peak 40 ms RMS per word; LTAS bands and LPC formants on voiced words only.
Music is under every video at -15..-20 dB relative to the voice, so the voiced-segment measurements are reliable.
Ours was measured both in the final mix and on the dry `voice/<film>/vo.wav` (aligned at 0 s), to separate the
ElevenLabs performance from what our mix chain does to it. Raw numbers: `voice/results.json`, `results_dry.json`, `table.md`.

## Summary table (key columns)

| video | wpm | syll/s (artic.) | words/sentence (med) | f0 med Hz | f0 range st (5-95%) | f0 SD st | sentence-end move st (med) | % sentences ending in a fall | word-loudness SD dB | longest pause s | pauses > 0.8 s | spectral centroid Hz |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| tt1-tt6 (range) | 157-184 | 6.0-6.8 | 4-6.5 | 131-177 | 13-16 | 3.7-4.4 | -2.1..0 | 48-64 % | **2.7-3.6** | 0.6-1.1 (one 3.3) | 0-2 | 506-590 |
| leapy_oven | **247** | **8.3** | **13** | 125 | 11 | 3.5 | **-2.1** | **82 %** | 2.3 | **0.42** | 0 | 527 |
| leapy_beers | **236** | 7.8 | **13** | 126 | 12 | 3.6 | **-2.9** | **71 %** | 2.3 | **0.42** | 0 | 532 |
| undertheice (mix) | 155 | 5.8 | 5 | 132 | 12 | 3.6 | **+0.2** | **38 %** | **1.2** | 1.5 | 1 | **770** |
| air-pocket (mix) | 153 | 7.1 | 8 | 133 | 12 | 4.1 | -0.3 | 39 % | **1.0** | 1.06 | **11** | 690 |
| the-mailbox (mix) | 143 | 6.0 | 7.5 | 138 | 15 | 4.4 | -1.1 | 50 % | **1.0** | 1.3 | **10** | 690 |
| ours dry vo.wav | same | same | same | 132-145 | 12 | 3.5-4.2 | 0..-1.1 | 33-50 % | **2.2-2.5** | same | same | 690-760 |

## Findings, ranked by how much they explain "stale and boring"

### 1. We talk ~35 % slower than the genre reference and chop it into fragments (biggest factor)
- leapy (closest genre: true survival/medical) runs at **236-247 wpm**, 7.8-8.3 syllables/s, with **13-word sentences**
  chained by connectors ("and", "but", "so", "then", "which"): "Then the wind turned, and the fire jumped the fence
  into his garden." Pace is metronomically steady (sentence-rate CV 0.11-0.17 vs ours 0.30) and **no pause is longer
  than 0.42 s** in either video (sentence gaps median 0.30-0.33 s). The story never stops moving.
- tt (family-life) is 157-184 wpm with fragment sentences, but 8-32 % of its words are **dialogue** (see 4), which
  supplies the variety.
- Ours: **143-155 wpm**, 5.8 syll/s (undertheice), median 5-word fragments, each ending in a full stop. AIR POCKET and
  THE MAILBOX have **10-11 pauses > 0.8 s** (sentence gaps median 0.74-0.78 s); UNDER THE ICE is better (median 0.40)
  but still has a 1.5 s and several 0.5-0.6 s holes. Our CLAUDE.md target (150-160 wpm, "fragments", written `[0.4]`
  pauses before heavy lines) is actually the slowest delivery in the whole set. Fragments + full stops = every 1.5 s
  the voice "lands" and restarts: that is what reads as a reading, not a telling.

### 2. Sentence ends don't land: ours hang or rise, refs fall
- Pitch of the last word vs the sentence median (statements only): leapy **-2.1 / -2.9 st**, 71-82 % of sentences end
  in a clear fall; tt -0.9..-2.1 st, ~55 %. UNDER THE ICE: **+0.2 st, only 38 % fall** (dry voice: 33 %).
- Examples (undertheice): "You're Anna, a doctor, skiing with two friends." **+5.5 st**; "The water is freezing."
  +3.1; "By a waterfall, you fall headfirst through the ice." +2.0; "Your body is 13.7 degrees." +1.8. That is
  list/continuation intonation ("...and then?") from TTS reading many short sentences in one request: it sounds like
  an announcer reading items, never a storyteller stating facts. leapy's only rises are deliberate, on quoted questions
  and exclamations ("Building your own coffin, mate?" +8.2, "Bring me beer!" +8.8).

### 3. Our mix flattens the performance: word loudness is half as dynamic as the refs
- Word-to-word loudness SD: refs **2.3-3.6 dB** (tt up to 18 dB swing inside one sentence, e.g. "You listen from the
  top of the stairs." 18 dB range). Ours in the final mix **1.0-1.2 dB**, but the **dry ElevenLabs file is 2.2-2.5 dB**
  (= leapy). So the `voice_chain: "light"` 3:1 compressor (30 ms RMS, threshold at the 60th percentile = nearly every
  syllable is compressed) + the -4 dB voice limiter + master limiter **remove half of the voice's emphasis**.
  Stressed-word count (word >= 2 st and >= 1.5 dB over its sentence) drops from 5-10 % dry to 0-2 % in the mix
  (refs 6-13 %). Every word comes out at the same level: the ear hears "monotone" even though the pitch range is fine.
- Key lines are flat even before the mix: hook "You're under the ice, and your heart has stopped." = **3.4 st pitch
  range, 1.8 dB loudness range** (leapy hooks: 13.3 st / 6 dB and 9.9 st / 5 dB). Payoff "Your heart beats." = **0.5 st**.
  "Your heart stops." 1.8 st; "80 minutes under." 2.6 st; "Everyone watches the screen." 2.5 st.

### 4. One voice, zero characters; the refs act out dialogue
- Quoted dialogue share: tt1 32 %, tt2-tt6 0-20 %, leapy 6-11 % (punchlines are quotes: "Mate, can you build me one?",
  "Nurse, one more."). The quotes jump pitch register: tt1 Mom "Why are you doing that here?" 231 Hz vs narration
  ~145 (+8 st); leapy's narrator lifts +2..+4 st for the nurse/doctor lines and ends the film on a character's line.
- Ours: 0 % (THE MAILBOX 4 %: "Houston, we've had a problem"). Second-person narration with no other voice in the
  room removes the biggest source of vocal contrast. (Rule: never invent quotes for real people; but documented lines,
  rescuer radio calls, or clearly generic lines "Pull!" can be voiced.)

### 5. Timbre: ours is bright and thin ("ad read"), refs are warm and full
- Spectral centroid on voiced words: refs **506-590 Hz**, ours **690-770 Hz** (dry too, so it is the Liam voice
  itself). Long-term spectrum (re total): 2-4 kHz presence refs -14.5..-16 dB vs ours **-11.6 dB (+3 dB)**; 300-800 Hz
  body refs -3.3..-5.1 vs ours -5.1..-5.5 (thinner). Formants (F1/F2/F3 ~ 480/1520/2450 Hz) put all narrators in the
  same young adult male range, and f0 is similar (ours 132 Hz vs leapy 125), so the difference is voice quality:
  Liam is a bright, forward, "energetic YouTube" voice; leapy is a relaxed, darker, chesty storyteller; tt is a young,
  very animated voice that ranges 100-250 Hz.

### 6. What is NOT the problem
- Global pitch variability: ours f0 SD 3.6-4.4 st and range 12-15 st equal the refs (3.5-4.4 / 11-16). The voice is
  not monotone overall; the variation is in the wrong places (rising ends, flat key lines) and the loudness is flattened.
- Music level under voice: ours -19/-20 dB, refs -15..-19 dB (refs sit the music ~2-4 dB louder; minor).
- Human vs TTS: breathiness/aperiodicity is the same (0.28-0.33 everywhere) and leapy's pause lengths are machine-tight
  (0.30-0.42 s, no outliers), so leapy is very likely AI-voiced or tightly edited too, and tt likely uses separate
  voices for characters. The gap is delivery and script, not "human vs AI".

## Recommendations (concrete, for our pipeline)

1. **Rewrite for flow, not fragments** (script.json): target **200-230 wpm**, median sentence 9-14 words, chained with
   "and / but / so / then / which / until". Keep fragments only for 2-3 punches per film ("Wrong.", "No heartbeat.").
   Example: "By a waterfall you fall headfirst through the ice, and you jam between the ice and the rock, so your
   friends grab your skis, but they can't pull you out." Change the CLAUDE.md voice target (140-165 wpm) and the
   `tts_eleven.py` wpm check to 195-235.
2. **Pauses**: at most ONE written pause per film (the payoff silence); set `max_gap` 0.3 -> **0.22**, delete the other
   `[0.4]/[0.5]`. Natural sentence gaps should be ~0.3 s.
3. **Fix the sentence-end intonation**: end statements on a hard full stop with a short following beat, avoid ending
   on a comma list ("You're Anna, a doctor, skiing with two friends." -> "You're Anna. You're a doctor, and you're
   skiing with two friends."); in v2, put the key word last and use `.` not `,`; generate the hook and payoff as
   separate requests (no `next_text`) so the model treats them as final; script a QA check: flag any statement whose
   last word is > +1 st over the sentence median (we have the pitch tracker now: `analyze.py`).
4. **Stop squashing the voice in the mix** (`audio/build.py` light chain): compressor threshold at the **85-90th**
   percentile and ratio **2:1** (or remove it; ElevenLabs is already levelled), voice limiter ceiling to -1 dB; target
   word-loudness SD >= 2.2 dB in `finish.py` checks. Keep the dynamics the TTS already gives.
5. **Voice choice / timbre**: audition a warmer, lower-presence storyteller (centroid < 600 Hz on our analyzer) from the
   library or Voice Design: "relaxed, warm, slightly gravelly male storyteller, late 20s, conversational, low-key, tells
   wild true stories fast and matter-of-fact, dark chesty tone, not an announcer". Or keep Liam and apply a gentle
   EQ: -2.5 dB shelf/bell at 2.5-4 kHz, +1.5 dB at 250-500 Hz. Run `analyze.py` on each candidate.
6. **Try `eleven_v3`** for the hook, the turn and the payoff (or the whole run): it follows audio tags such as
   `[whispers]`, `[tense]`, `[urgent]`, `[sighs]`, `[excited]`, `[pause]` and CAPS/ellipsis for stress, with
   stability "Creative/Natural" (0.0/0.5). Caveats to verify on the API: v3 ignores `style`/`speed` partly and does not
   support `previous_text` stitching the same way; check timestamps output. If v2 stays: speed **1.08-1.15**,
   stability **0.30**, style **0.35-0.45** (style > 0.5 tends to the "performing announcer" sound).
7. **Add voices**: 1-3 short character lines per film (documented quotes only, or generic rescuer/radio lines), voiced
   with a second ElevenLabs voice or the same voice +3 st in v3 with a tag, and consider ending on a line of dialogue
   like leapy does.
8. **Recording style**: dry close-mic, no extra presence; music 2-3 dB louder under the voice (-16/-17 LU) once the
   voice is more dynamic.
