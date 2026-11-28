# Narrator voice & script: references vs ROPE

Scope: the narrator (voice, delivery, mic chain) and the script (structure, sentence craft, how on-screen text ties to it).
All numbers were measured with the scripts in `ref/work_voice/`:
- ASR: Parakeet-TDT-0.6B-v2 via sherpa-onnx. Hugging Face was blocked; the model came from the GitHub releases.
- Silences: from a 250-4000 Hz energy envelope, threshold = speech p80 - 15 dB, minimum 0.10 s. A phrase boundary is any silence of 0.15 s or more.
- F0: numpy YIN, 10 ms hop, voiced frames only, octave outliers beyond ±10 semitones (st) dropped.
- Formants: LPC-12. Spectra: STFT long-term average spectrum (LTAS) on the loudest 30% of frames.

For ours, the clean Kokoro stems were placed at their film times exactly as `timeline.ts` does (`work_voice/ours_vo.16k.wav`), so music and wind do not pollute the numbers.

Transcripts with word timestamps: `ref/reports/transcripts/v1..v5.json`, `ours_vo.json`. The `.txt` files hold phrase tables (time, syllables/s, phrase pitch, pause after, text).

---

## 1. Measured voice numbers

| metric | v1 | v2 | v3 | v4 | v5 | **refs (mean)** | **ours (am_michael)** |
|---|---|---|---|---|---|---|---|
| F0 median (Hz) | 164 | 178 | 172 | 140 | 183 | **167** | **117** |
| F0 range p5-p95 (st) | 13.7 | 15.0 | 14.3 | 14.1 | 12.9 | **14.0** | **9.0** |
| F0 SD, all voiced frames (st) | 4.0 | 4.5 | 4.6 | 4.3 | 4.0 | 4.3 | 2.9 |
| **phrase-to-phrase pitch SD** (SD of phrase medians, st) | 3.3 | 3.8 | 3.3 | 4.1 | 3.2 | **3.5** | **1.4** |
| within-phrase F0 SD (st) | 2.6 | 2.9 | 2.4 | 2.5 | 2.6 | 2.6 | 2.7 |
| phrase-end fall (last ¼ vs first ½, median st) | -2.0 | -1.4 | -0.7 | -1.5 | -0.1 | **-1.1** | **-3.5** |
| words/s, overall (first to last word) | 2.84 | 2.80 | 3.08 | 2.73 | 2.60 | **2.81** | **2.42** |
| syllables/s, overall | 3.67 | 3.70 | 3.86 | 3.43 | 3.53 | **3.64** | **2.89** |
| syllables/s, articulation (pauses ≥0.15 s removed) | 5.50 | 5.04 | 5.31 | 4.63 | 5.53 | **5.2** | **4.4** |
| phrase-rate variability (coefficient of variation) | .20 | .24 | .28 | .25 | .20 | **.23** | **.15** |
| pause after a sentence (median s) | .43 | .38 | .36 | .39 | .41 | **.39** | **.52** |
| pause after a comma or clause (median s) | .17 | .25 | .21 | .28 | .25 | **.23** | .19 |
| pause p90 / max (s) | .57/.66 | .48/.6 | .50/.6 | .51/.6 | .52/.6 | **≈.52 / never >0.66** | **1.14 / 1.97** |
| words per phrase (median) | 3 | 3 | 4 | 3 | 2 | **3** | 4 |
| loudness SD of speech frames (dB) | 5.4 | 5.5 | 5.3 | 5.0 | 5.6 | **5.3** | 7.2 (uncompressed) |
| narration covers | 0.0-59.9 of 60.1 s | 0.2-85.2 of 85.8 | 0-61.4 of 61.7 | 0.3-60.4 of 61.1 | 0.4-71.8 of 72.2 | **≈99% of runtime** | 0.3-81.8 of 96.7 s (**15 s voiceless tail, 6 gaps of 1.3-2.0 s**) |
| formants F1/F2/F3 (Hz) | 482/1575/2604 | 511/1609/2844 | 544/1633/2736 | 528/1613/2750 | 529/1587/2759 | ≈520/1600/2740 | 556/1506/2601 |

### Who the reference narrator is
- **Male, young-adult impression.** F2 and F3 are only about 5% above am_michael, and an adult woman would sit 15-20% higher. The speaking pitch is high for a man (median about 167 Hz, a light tenor) and very lively (14 st range). He sounds like an older-brother or friend, not a documentary baritone.
- **General American accent, conversational, wry.** He does the characters' voices. Mom's quoted lines jump +7 to +10 st above his median ("Why are you doing that here? You have a desk?" in v1 runs +7.0 and +9.6 st). Deadpan asides drop -4 to -5 st ("Mom through the door.", "You pack up.").
- **Energy and warmth:** brisk (5.2 syllables/s while speaking), but every sentence lands softly. Phrase-final falls average only about -1 st, and many phrases rise or hang (lists, "And no,", questions). That is what makes it sound like talking to you rather than reading.
- **Human or TTS?** Most likely high-end neural TTS (ElevenLabs-class, expressive mode), performed very well. The evidence:
  - The pauses are metronomic: sentence pauses have an interquartile range of only about 0.2 s and are never longer than 0.66 s.
  - Loudness per word is very even (SD 5.3 dB).
  - There are zero disfluencies.
  - The median pitch drifts 4.6 st between episodes of the same series (v4 140 Hz vs v5 183 Hz). A human recording a series rarely moves that much; regenerating TTS does.
  - The prosody itself is human-grade (14 st range, character voices). Whatever it is, **the target is these numbers**, and they are reachable with TTS.
- **Mic and EQ character:** close and dry, with no audible room tail between phrases. The speech LTAS relative to 500-2000 Hz is about 0 dB at 60-120 Hz, about +9 dB at 120-500 Hz, -1 to -3 dB at 1-2 kHz, -10 to -12 dB at 2-4 kHz, and -22 to -26 dB at 6-8 kHz. The whole mix rolls off above about 11 kHz (music included), so the 24 kHz limit of Kokoro is **not** a disadvantage.
- **Mix context:** the music bed sits about 22 dB under the voice in the voice band (bed p20 about -41 dB vs speech p80 about -17 dB). In our mix the wind plus music bed is only about 10 dB under (p20 -28.5 dB vs -19 dB). This belongs to the sound report, but it is a big part of why our narrator sounds less "present".

### What makes ours sound cheaper and robotic (measured causes, in order)
1. **Monotone line to line.** Every phrase sits on the same pitch level (phrase-to-phrase SD 1.4 st vs 3.5). This is the "reading a list" feel. `tts.py` makes this worse: it synthesizes **each sentence in a separate Kokoro call**, so every sentence restarts with the same sentence-initial contour. I measured the same text with am_michael:
   - per-sentence calls (the current pipeline): phrase pitch SD 1.2 st, end-fall -3.0 st
   - one call for the whole line: 1.9 st, -1.2 st
   - with am_fenrir: 3.1 st per-sentence, **4.5 st in one call**, end-fall -1.8 st
2. **Full stop on every sentence.** The median phrase-end fall is -3.5 st vs -1.1 st. Every sentence ends "final", so nothing pulls the listener into the next line.
3. **Narrow, low, older voice.** am_michael has a median of 117 Hz and a range of 9-10 st no matter the settings (measured at speed 1.0 and 1.15). The refs are 167 Hz and 14 st. Michael reads as a calm audiobook baritone, while the refs read as an energetic young storyteller.
4. **Too slow, with dead air.**
   - Overall pace is 2.9 syllables/s vs 3.6 (25% slower) and articulation is 4.4 vs 5.2. `tts.py` *slows* short sentences to 0.94×, which is the opposite of the refs: their 1-2 word punches ("Dishes.", "Zero.", "Grounded.") are fast and clipped.
   - On top of the 0.32 s inserted pauses, `timeline.ts` adds 0.35 s of AIR plus 0.2-1.3 s of lead-in per scene. The result is 6 gaps of 1.3-2.0 s and a 15 s voiceless title card. The refs never pause longer than 0.66 s, and the voice runs to the last frame.
5. **Even rhythm.** Phrase-rate CV is 0.15 vs 0.23. The refs alternate rattled-off clauses (7-9 syllables/s) with slow, weighted ones (2.5-3.5 syllables/s).
6. **No characters and no questions.** The refs have 1-8 questions and 2-6 quoted lines of dialogue per video, each a big pitch event. ROPE has 0 questions and 0 dialogue lines.
7. **Chesty, uncompressed and roomy chain.**
   - The 60-120 Hz band is +10 dB vs about 0 dB in the refs, which sounds boomy.
   - The 1-2 kHz presence is 2-3 dB lower and 6-8 kHz is 4-6 dB hotter (sibilance or hiss).
   - There is no compression (speech SD 7.2 vs 5.3 dB).
   - A 0.08 room reverb send is applied in `audio/build.py`, while the refs are dry.

---

## 2. Script analysis

### Size and shape
| | v1 | v2 | v3 | v4 | v5 | **ROPE** |
|---|---|---|---|---|---|---|
| words | 170 | 238 | 189 | 164 | 186 | 199 |
| runtime (s) | 60 | 86 | 62 | 61 | 72 | 97 |
| words per minute of *runtime* | 170 | 167 | 184 | 161 | 155 | **123** |
| sentences | 43 | 44 | 35 | 34 | 41 | 34 |
| mean / median words per sentence | 4.0/4 | 5.4/5 | 5.4/5 | 4.8/4 | 4.5/4 | 5.9/5 |
| sentences ≤3 words | 44% | 30% | 20% | 44% | 44% | 24% |
| sentences ≤5 words | 74% | 59% | 60% | 74% | 71% | 56% |
| longest sentence (words) | 11 | 12 | 11 | 18 | 15 | 14 |
| questions | 8 | 3 | 2 | 1 | 0 | 0 |
| clock or count tokens ("6:40.", "24", "You, 4. Him, 0.") | 5 | 8 | 5 | 5 | 7 | 2 ("1985", "five miles") |
| "you/your" per 100 words | 13.5 | 4.2 | 2.6 | 6.7 | 8.6 | 11.6 |

### Structure the five references share (derived rules, not their content)
1. **Sentence 1 is the hook, delivered within 0.5 s.** It is a second-person situation plus a conflict, usually starting "You're 16." or a mid-action fragment ("Three times tonight, you took the blame for what he did."). It lasts 1-4 s.
2. **Setup in fragments:** time stamp, place, object, line of dialogue. "6:40. Water. Oh good. You're up. Dishes." Each fragment is one beat of picture.
3. **A clock as the spine.** Time stamps ("6:40.", "7:30.", "9:58.", "10:15.") arrive every 4-15 s and work as chapter cuts. Counts escalate ("Times you came out? Four. Times you said hi? Zero.", "You, 4. Him, still zero.").
4. **The comparison device "Next door…".** A parallel house where the same trigger plays out differently. It appears at 9-48 s, and in v2/v5 it returns 2-3 times.
5. **A research beat in the middle third** (at 72%, 21%, 35%, 48% and 27% of runtime). The template is "Scientists/Researchers [did a concrete thing] [specific number]… [counter-intuitive finding]", followed by a one-line reframe aimed at "you": "So your room isn't where you hide from her. It's where you recover from her." Hedges stay honest ("A link, not proof.") and a citation shows on screen ("Study: Richins & Chaplin (2015)").
6. **Validation line:** "And no, you're not antisocial / not the bad guy." The narrator takes the viewer's side.
7. **The ending is a cliffhanger or a loop, never a wrap-up.** The last line lands in the final 0.5 s:
   - v1 loops back to the title complaint ("Why don't you ever come out?").
   - v5 ends on "9:58. A crash downstairs…", which is exactly v4's opening.
   - v4 ends on "Dad's home. And mom's already telling him her version.", which is exactly v3's opening.
   - The series is chained (PART 1 → 2 → 3) and every ending is the next part's hook.
8. **Humour devices:**
   - deadpan juxtaposition ("Oh good. You're up. Dishes.")
   - sarcastic parent quotes against the kid's reality
   - counters going up on one side and staying at 0 on the other
   - a tricolon with a twist ("Same street, same lights, same Santa.")
   - flat one-word reactions ("Sure.", "Again.")

### How the on-screen text relates to the script
- **The header** (2 lines, monospace caps, top black band) is a *quote vs reality* pair that sums up the whole video: line 1 is the adult's quote, line 2 is the kid's truth, in a contrasting colour. For example, "MOM: "COME OUT OF YOUR ROOM!" / YOU COME OUT: "OH GOOD. DISHES."" and ""YOU'RE THE OLDEST." / HE STARTED IT." The header text is spoken somewhere in the script, so the narration pays it off.
- **Counters** (v1: "TIMES YOU CAME OUT: n / TIMES SHE SAID HI: 0") tick on the exact narrated beat and are then *read aloud* as a punchline near the end. Other videos show "PART n" plus a study citation in the same slot.
- **Captions:** word-by-word, 1-3 words on screen. Keywords pop as large colored text ("OUT OF YOUR ROOM…", "A CHORE… OR A COMMENT.", "DISHES.", "GROUNDED.", "FEWER FIGHTS."). The **script is written so that every sentence has one poppable keyword**, usually the last word. Numbers are spoken as clock times ("six forty").

### ROPE script against these rules
- Hook: good ("This rope is the only thing keeping you alive."), but sentence 2 drops into exposition ("Peru, nineteen eighty-five. You and your friend Simon just climbed the west face of …").
- No clock or counter spine in the voice. The HUD has MILES LEFT and DAY, but the narration never *reads the counter as a punchline*.
- No dialogue, no questions, no research or reframe beat, no validation line.
- The ending is a resolution ("You reach camp just a few hours before he plans to leave.") plus a 12 s silent title card. The refs end mid-tension with the voice still running.
- The length is fine (199 words), but it is spread over 97 s instead of about 65 s.

---

## 3. Kokoro options measured (same 54-word test paragraph, kokoro-onnx 0.6.1, int8 model)

| voice | speed | F0 median | F0 range p5-95 | overall syllables/s | Kokoro grade |
|---|---|---|---|---|---|
| am_michael (current) | 1.0 / 1.12 | 116 Hz | 9.9 / 9.7 st | 3.7 / 4.0 | C+ |
| **am_fenrir** | 1.0 / 1.12 | 135 Hz | **14.1 / 13.5 st** | 4.3 / 4.6 | C+ |
| am_puck | 1.0 | 107 Hz | 10.4 st | 4.4 | C+ |
| am_liam | 1.0 | 133 Hz | 12.5 st | 4.9 | D |
| am_eric | 1.0 | 157 Hz | 10.3 st | 5.3 | D |
| **fenrir 70% + eric 30%** | 1.0 / 1.12 | **139-142 Hz** | 13.4 / 12.5 st | 4.6 / 4.9 | blend |
| **fenrir 50% + liam 50%** | 1.0 / 1.12 | 135 Hz | 13.4 / 12.8 st | 4.6 / 4.9 | blend |
| fenrir 50% + michael 50% | 1.0 | 128 Hz | 11.7 st | 4.0 | blend |
| am_onyx | 1.1 | 82 Hz | 5.1 st | n/a | avoid |
| bm_george / bm_daniel | 1.1 | 140 / 121 Hz | 8.8 / 6.6 st | n/a | flat |

The audio samples are in `ref/work_voice/kv/`. Listen to `am_fenrir_1.12.wav`, `fenrir70+eric30_1.0.wav` and `fenrir50+liam50_1.0.wav` against `am_michael_1.0.wav`.

Facts about this kokoro-onnx build:
- `sentence_pause` and `clause_pause` in `create()` **have no effect** with `kokoro-v1.0.int8.onnx`. I measured identical output, because the model does not output durations.
- For the same reason `continuous=True` raises an error, and `create_timed` returns no timings. Exporting a durations-capable model (kokoro-onnx `scripts/export.py`) would unlock both, plus phoneme timings for caption sync.
- Pause control therefore has to be done by us in post (recipe below).

---

## 4. Recipe for our stack

### 4a. `voice/tts.py` (rewrite)
1. **Voice:** `"voice": "am_fenrir"`, or a blend in `script.json` such as `"voice": {"am_fenrir": 0.7, "am_eric": 0.3}`. Build the blend with `sum(w * k.get_voice_style(n))` and pass the array as `voice=`. Targets: median F0 130-150 Hz and a range of at least 12.5 st on a test paragraph. Reject any voice under 11 st.
2. **Synthesize per beat, not per sentence.** Send a whole line (2-6 sentences) in **one** `k.create` call so Kokoro carries prosody across sentences. This alone raises phrase-pitch SD by 50% and halves the final falls.
3. **Speed 1.10-1.15, never below 1.0.** Delete the 0.94× slowdown for short sentences. If anything, run 1-2 word punches at 1.15-1.2.
4. **Pause normalizer (post-process):**
   - Detect internal silences in each line's audio: 250-4000 Hz envelope < peak-35 dB for ≥60 ms.
   - Map them in order onto the punctuation breaks in the text.
   - Retime each one to a target plus ±0.04 s random jitter:
     - after a sentence: **0.38 s** (0.30-0.48)
     - after a comma or colon: **0.20 s**
     - after a one-word or time-stamp fragment ("6:40.", "Zero."): **0.30 s**
     - before the payoff word of a reframe: **0.45 s**
   - Keep 20-30 ms ramps at each edit.
   - If the silence count does not match the punctuation count, leave that line untouched.
   - **Hard cap 0.60 s anywhere.**
5. **Take selection for prosody.** Kokoro is deterministic, so make 3-4 takes per line by varying speed (1.06 / 1.10 / 1.14) and the blend (±10% of the second voice). Measure each take with YIN and keep the one with the largest phrase-to-phrase pitch SD and the smallest median end-fall. Target per line: SD ≥3 st, end-fall ≥ -1.5 st. The functions are already in `ref/work_voice/an.py` (`yin`) and `kv3.py` (`segs`).
6. **Prosody via punctuation and text:**
   - Use "?" for real and rhetorical questions (a +4 to +8 st rise).
   - Use "…" for a held hang before a payoff.
   - Use commas to split long clauses into 3-5 word chunks.
   - Write clock times as words ("six forty.") so they are spoken as stamps.
   - For quoted dialogue, synthesize separately with a **character voice**: for a woman, a blend of narrator 40% + af_bella or af_heart 60%. Or keep the narrator and speed up to 1.15, which approximates the refs' "doing the voice" (+7 st).
   - Tag quotes in `script.json`, e.g. `{"who": "mom", "text": "…"}`.
7. **Write timings per word or phrase** into `timings.json`: the phrase boundaries from the normalizer, at minimum. Captions and keyword pops can then lock to the voice.

### 4b. `audio/build.py`, voice chain (around lines 104-108)
- Replace the reverb send (`* 0.08`) with **0** (dry), or at most 0.02.
- HPF at 90 Hz (12 dB/oct) plus a low shelf of -4 dB at 160 Hz, so 60-120 Hz sits about 0 dB relative to 0.5-2 kHz (ours is now +10).
- Peaking EQ: +2.5 dB at 3 kHz, Q 1.0. De-ess 6-8 kHz by about 3-4 dB (target LTAS 6-8 kHz ≈ -23 dB re 0.5-2 kHz).
- Compressor 3:1 with 4-6 dB of gain reduction, attack 5 ms, release 80 ms. Target speech-frame loudness SD ≈5.3 dB (now 7.2).
- Keep the bed (music **and wind**, since wind is not ducked now) about 20 dB under the voice in the 250-4000 Hz band while words are spoken. Today it is only about 10 dB under.

### 4c. `src/films/rope/timeline.ts`, how the picture accommodates the voice
- `AIR` 0.35 → **0.0-0.1**. Lead-ins (`voiceover start`) go to **≤0.15 s**. The gap between lines must equal the in-line sentence pause (0.38 s), not 1.3-2 s. Let the picture hold or cut *under* continuous narration instead of waiting for it.
- Run the voice through to the last frame. Replace the silent 12-15 s title card with a ≤2 s end card, or put the title at the start or in the header and end on a spoken cliffhanger.

### 4d. Script-writing rules (enforce with a lint in `tts.py`)
| rule | target (refs) | ROPE now |
|---|---|---|
| runtime words per minute | 160-185 | 123 |
| overall pace | 2.7-3.0 words/s, 3.5-3.9 syllables/s | 2.4 / 2.9 |
| median sentence length | 4 words. ≥40% of sentences ≤3 words, ≤10% at ≥10 words, max 15 | 5, 24% ≤3 |
| first sentence | ≤8 words, second person, conflict, spoken by 0.5 s | OK |
| clock or counter token | every 5-15 s, read aloud as a stamp ("Six forty.") | 2 in total |
| questions | ≥2 per video | 0 |
| quoted dialogue lines | 3-6 per video, short (≤6 words) | 0 |
| research or fact beat | one, in the middle third: concrete method + number + counter-intuitive finding + one-line reframe aimed at "you", honest hedge | none |
| validation line | "And no, you're not ___." | none |
| ending | last line in the final 0.5 s: cliffhanger or loop to the hook or header | resolution + 15 s silence |
| keyword per sentence | each sentence ends on one concrete, poppable word (noun or verb), shown as a big pop | n/a |
| header | 2-line quote-vs-reality pair that is also spoken in the script | none |
| counters | an on-screen counter that the voice reads aloud as a punchline near the end | HUD exists but is never voiced |

An illustration of the rules applied to our *own* story (not to the refs' content):
"This rope is the only thing keeping you alive. Peru. Nineteen eighty-five. Day one: summit. ✓ Day two: get down… Crack. Your leg. Simon looks at it. Then at you. 'I'm not leaving you.' …"
The pattern: a clock or step spine, fragments of 1-4 words, one quoted line, a question ("Would you cut it?"), and an ending that hangs ("Day four. Simon's packing up. And then he hears it.").

---

## 5. Top 10 changes, ranked by impact on "expensive vs cheap" (voice and script)
1. **Kill the dead air.** No pause over 0.6 s, lines butt together at about 0.38 s, the voice runs to the end (no 15 s silent tail). `timeline.ts` AIR → 0.05, lead-ins ≤0.15 s.
2. **Synthesize per beat, not per sentence** (one Kokoro call per 2-6 sentences). Phrase-pitch SD rises from 1.2 to 1.9 st (michael) or 4.5 st (fenrir), and end-falls drop from -3.0 to about -1.5 st.
3. **Switch voice:** am_fenrir or fenrir 70% + eric 30% (135-142 Hz, 13-14 st range) instead of am_michael (116 Hz, 9.5 st).
4. **Pace up:** speed 1.10-1.15, remove the 0.94× slowdown. Target 3.6 syllables/s overall and about 5.2 syllables/s articulation.
5. **Rewrite the script into fragments:** median sentence 4 words, ≥40% of sentences ≤3 words, a clock or counter token every 5-15 s, 160-185 words per minute of runtime.
6. **Add dialogue and questions,** with character pitch jumps (+5 to +10 st) from a blended or alternate voice for quoted lines.
7. **End on a cliffhanger or loop** in the last 0.5 s, tied to the header line and the next part.
8. **Dry, compressed, de-boomed voice chain:** no reverb, HPF 90 Hz and -4 dB at 160 Hz, +2.5 dB at 3 kHz, de-ess, 3:1 compression (SD 7.2 → 5.3 dB).
9. **Duck the beds about 20 dB under the voice** (music and wind) while words are spoken.
10. **Pause normalizer + take selection** (0.38 s sentence / 0.20 s comma, cap 0.6 s, choose the take with phrase-pitch SD ≥3 st), plus per-phrase timings exported for word-synced keyword pops.

Optional, larger step: export a durations-capable Kokoro ONNX to get phoneme timings and `continuous=True`. If a GPU is available, also trial a more expressive open model: Chatterbox (MIT, emotion-exaggeration control), Orpheus TTS (Apache-2.0, emotive tags) or Zonos (Apache-2.0, has explicit pitch-variation and speaking-rate conditioning). Check each license before use. Judge them against the same targets: 14 st range, 3.5 st phrase-pitch SD, end-fall around -1 st, 3.6 syllables/s.
