# SCRIPT WRITING & STORY STRUCTURE — references vs. ours

Data: ElevenLabs Scribe word timestamps (/tmp/claude-0/study/transcripts), segmented into sentences
(tool: /tmp/claude-0/study/script_work/seg.py, stats.py). "Gap" = silence before a sentence.

## 1. The numbers

| video | words | speech s | wpm | sentences | median words/sent | silences >0.5 s (total) | max gap | quoted lines | person |
|---|---|---|---|---|---|---|---|---|---|
| leapy_oven  | 232 | 56.5 | **247** | 18 | **13** | 0 (0.0 s) | 0.4 | 3 | 3rd |
| leapy_beers | 200 | 51.0 | **235** | 17 | **13** | 1 (0.5 s) | 0.5 | 5 | 3rd |
| tt1 | 170 | 59.8 | 171 | 34 | 4 | 21 (12.7 s) | 0.8 | 9 | 2nd |
| tt2 | 238 | 85.3 | 167 | 39 | 6 | 10 (6.9 s) | 1.1 | 6 | 2nd |
| tt3 | 189 | 61.6 | 184 | 32 | 5.5 | 7 (7.0 s) | 3.3 (final beat) | 4 | 2nd |
| tt4 | 163 | 60.4 | 162 | 20 | 6.5 | 15 (8.8 s) | 0.7 | 3 | 2nd |
| tt5 | 186 | 71.8 | 155 | 34 | 5 | 7 (4.1 s) | 0.7 | 0 | 2nd |
| tt6 | 186 | 61.2 | 182 | 28 | 6 | 10 (5.5 s) | 0.6 | 3 | 2nd |
| **undertheice** | 134 | 52.1 | 154 | 21 | 5 | 7 (5.0 s) | 1.5 | **0** | 2nd |
| **air-pocket** | 144 | 56.7 | 152 | 19 | 8 | **30 (24.5 s)** | 1.7 | **0** | 2nd |
| **the-mailbox** | 135 | 56.8 | 143 | 16 | 7.5 | **23 (19.5 s)** | 1.8 | 1 | 2nd |

Causal connectives (but + so + because): leapy_oven 7, leapy_beers 4; ours 2 / 2 / 1.

Headline: the genre-twin (leapy) tells **~60 % more story in the same time** (200-232 words vs 134-144),
with **zero dead air**, in **long chained sentences**, with **other characters who talk**, and ends on a **joke that
pays off a set-up**. Our rule "fragments, median ~4 words, ~150 wpm, dramatic pauses" was copied from the tt
relatable-family format and applied to an action story, where it reads as a slow list of facts.

## 2. Beat maps

### leapy_oven (56 s) — classic set-up / pay-off comedy-thriller
- 0.1 HOOK = paradox: "The wildfire trapped him, so he crawled inside an oven." (answer first, question = *how/why?*)
- 3.1 Back-up ONE day, named hero + job + the key object planted: "Dale the potter built a new brick oven … just big enough to lie in."
- 7.6 **PLANT (joke + foreshadow)**: neighbour: "Building your own coffin, mate?"
- 10.8 Inciting: "sky turned blood red … whole street fled." 15.2 **choice** (agency): Dale stays, hose on the roof; neighbour: "You'll cook!" (2nd plant)
- 20.9-27.3 **Escalation ladder, each exit closed**: wind turns → fire jumps fence → runs for car → burning tree blocks driveway → road catches fire → "and then his hose died."
- 29.7 Decision: "ran straight past his house, dove into the oven, pulled the iron door shut."
- 33.5-38.3 Ordeal in sensory specifics: shed exploded, *car wheels melted into puddles*, "he could hear the bricks cracking."
- 40.3 **The aha (one sentence of science)**: "an oven's walls are built to keep heat in, so they keep it out just as well."
- 44.2 Release: roar stops, "little iron door creaked open." 48.3 "black with soot, but alive."
- 51.0 **PAYOFF = callback to the plant**: neighbour returns, Dale on top of the oven: "Mate, can you build me one?" (role reversal, laugh, end on the last word)

### leapy_beers (51 s) — same skeleton
- 0.1 HOOK paradox: "doctors poured 15 beers into a dying man … every time he started to sober up, they opened another."
- 5.2 Back-up 2 hours, named (Boris), cause (neighbour's homemade vodka), stake (going blind).
- 9.8-15.9 **Conflict through dialogue**: doctor "Bring me beer!" / nurse refuses "He's dying, and you want to get him drunk?" / "Drunk … and keep him that way all night."
- 21.9 Humour beat: "Boris sang, and nobody slept."
- 23.8 **Clock + twist**: "at 3:00 a.m. the hospital ran out of beer" → "That was the danger."
- 28.6-32.5 **The aha** in 2 sentences (methanol → worse poison; liver handles beer first).
- 34.7 Hero action by a side character: young nurse sprints through the snow to a kiosk, drags back a crate.
- 43.2 Resolution image: "15 empty bottles stood around his bed, and Boris could see again."
- 47.2 **Punchline callback**: presses the call button: "Nurse, one more."

### tt1-tt6 (relatable family "You're 16") — the structure our rules actually came from
- 0-3 s: identity + injustice in one line ("You're 16. Your little brother just snapped your headphones in half, and you're the one who's grounded.").
- A **parallel world** ("Next door, Maya's…", "Across the street, Noah…") = built-in contrast.
- **Clock-stamped vignettes**: "6:40, water." "Dishes, 7:30." "8:00, dinner." "December 6th, 10:40 p.m."
- **Dialogue does the work**: 3-9 quoted lines per video, parents' exact words ("Must be nice. No homework?").
- **Scoreboard**: "Times you came out, four. Times she said hi, zero." / "You, four, him, still zero."
- **Validation turn** at ~40-60 %: "And no, you're not antisocial." + a study in 3-4 short lines (with "A link, not proof.").
- **Ending** never an epilogue: a loop back to the opening (tt1 ends on "Why don't you ever come out?"), a
  cliffhanger that IS the opening of the next episode (tt5 ends "9:58, a crash downstairs" = tt4's start; tt4 ends
  "10:30, front door, dad's home, and mom's already telling him her version" = tt3's first line), a ticking
  unresolved stamp ("10:47. A knock."), or a question to comments ("Some dads never say it at all. Has yours?").

### Ours
**undertheice** (52 s): 0.2 hook "You're under the ice, and your heart has stopped." → 3.1 "Norway, 1999." → 5.1 "You're Anna, a doctor"
→ 8.6 fall → 12.1 stuck, friends grab skis → 17-18.5 air pocket, freezing → 20.0 "40 minutes, you stop moving" → 22.5 heart stops
→ 23.7-29.5 rescuers/saw/hole/80 min → 30.9-34.6 CPR, helicopter, no heartbeat → 36.7 13.7 degrees → 39.5 machine → 44.5 (1.5 s pause) "Your heart beats."
→ 45.6 paralysed → 48.8 "back at the hospital as a doctor." End.
**air-pocket** (57 s): hook paradox "30 meters down, and you're breathing. How?" (good) → backstory → flip → toilet → bubble → hour ladder
→ 42.9 "the hand grabs him back" (the real twist, strong) → 48-53 decompression + "12 went down, one came back, you."
**the-mailbox** (57 s): hook "your air is turning to poison, and the fix is made of tape" (good paradox) → 1970 → bang → quote → square vs round
→ fix → "looks like a mailbox" → air clears → "Three parachutes, all three of you made it home."

## 3. Line-by-line: Under the Ice vs. the leapy skeleton

| leapy device | leapy line | our equivalent | verdict |
|---|---|---|---|
| Paradox hook (answer + absurd) | "crawled inside an oven" / "poured 15 beers into a dying man" | "You're under the ice, and your heart has stopped." | Stakes, but no paradox / no *how?* The real paradox ("Her heart stopped for over 2 hours. The ice saved her.") is never said. |
| Named hero by role, 3rd person | "Dale the potter" | "You're Anna, a doctor." | Asking the viewer to *be* a named adult stranger is friction; tt's "you" is the viewer themselves (16, generic). |
| Plant (object/line that returns) | coffin joke, "You'll cook!" | none ("a doctor" returns at the end, but as a fact, not a reveal) | Missing. Our end has nothing to click into place. |
| Other characters with voices | neighbour, doctor, nurse — 3-5 quotes | "your friends", "rescuers", "everyone" — 0 quotes | Faceless. 30 s of the film is carried by people who have no name, no line, no choice. |
| Hero agency / choice | Dale stays, Dale dives in | "You find a pocket of air"; after 20 s you are unconscious and things are done *to* you (pull you out, warms your blood) | 60 % of our runtime the protagonist is passive. |
| Escalation ladder, exits closed one by one | car → tree → road → hose | skis → can't pull → saw can't free you (good!) | Our best stretch; keep it, but link with "but/so/then". |
| Sensory specifics | "wheels melted into puddles", "bricks cracking", "iron door creaked" | "a saw", "a machine", "the screen" | Generic nouns. (Real: water pouring in over her face, her friends holding her ski boots for 40 min…) — verify before use. |
| One-line science aha | "walls keep heat in, so they keep it out" | **missing** — the cold that killed her also saved her brain (it cooled before her heart stopped) | The single most share-worthy fact of the story is not in the script. |
| Clock with a twist | "3 a.m., ran out of beer" | "40 minutes", "80 minutes", "an hour", "13.7 degrees" | Numbers stated, but none *changes the plan* (no "and then …"). |
| Humour | "Boris sang, and nobody slept." | none in all 3 films | Zero relief → zero contrast → flat tension. |
| Punchline ending (callback, dialogue, role reversal) | "Mate, can you build me one?" / "Nurse, one more." | "Five months later, you're back at the hospital. As a doctor." | Epilogue fact, read slowly. Ok-ish irony but no line spoken, no laugh, no loop, no question. |
| No dead air | max gap 0.4-0.5 s | 1.5 s silence + 0.4-0.7 s between almost every line | Pauses signal "drama" but on a phone they read as "nothing happening". |

Same check on the other two: AIR POCKET has the best twist ("the hand grabs him back") but buries it among 24.5 s of
silences (43 % of the film is pauses > 0.5 s) and then spends 10 s on decompression after the climax. THE MAILBOX
has a good paradox hook and a planted object (the "mailbox"), but the name lands at 45 s with no voice behind it,
and "Houston, we've had a problem." is the only line of dialogue in our whole catalogue.

## 4. Description vs. feeling, and the 2nd person
- leapy: ~0 lines of feeling; emotion is carried by **action + dialogue** ("You'll cook!", "He's dying, and you want to get him drunk?").
- tt: feeling carried by **other people's words** and the **scoreboard**, plus one validation line ("So no, you weren't asking for too much.").
- ours: almost pure **event reporting** in the present tense ("Rescuers come with a saw.", "A machine warms your blood. Slowly."),
  with a few state lines ("The water is freezing."). No inner voice, no quote, no choice → neither tt's empathy nor leapy's plot.
- 2nd person: tt works because "you" = the viewer's own life (relatable injustice). In our true stories "you" = Anna / Harrison /
  Jim Lovell, so we pay the cost of 2nd person (awkward "You're Jim Lovell") without the benefit (it isn't the viewer's life),
  and it forbids the 3rd-person lines that make leapy fun ("he found Dale sitting on top of the oven").

## 5. Ranked: what explains "stale and boring" (script side)
1. **Too few words, too much air.** 134-144 words vs 200-232; 5-24.5 s of >0.5 s silences vs 0-0.5 s. Fix: target 210-240 wpm
   for survival stories (ElevenLabs speed ~1.1, `max_gap` 0.15, written pauses only ≤ 0.4 s and max 1 per film; drop the
   "one true silence" rule for this format), 190-220 words per 55 s; change the `tts_eleven.py` PASS range from 140-165 wpm to ~200-245.
2. **No set-up/pay-off and no punchline ending.** Fix: every script needs a PLANT in the first 10 s (a line or object) that returns
   in the LAST line, ideally as dialogue/role reversal or a dry joke. Add a check in `new_film.py`/script.json: tags `{plant}` and `{callback}` required.
3. **No side characters, no dialogue.** Fix: ≥ 3 quoted lines per film from named/role characters ("the doctor", "her friend"),
   only real recorded quotes or clearly paraphrased non-quote speech (rule: never invent quotes for real people → use reported speech
   "Her friend screams for help" or pick stories with documented quotes, e.g. Apollo 13 loops).
4. **Missing the "aha".** Fix: one sentence explaining *why* they survived (the counter-intuitive science) between climax and resolution.
5. **Hook has stakes but no paradox.** Fix: hook = the absurd/contradictory end-state ("Her heart stopped for two hours, and the ice saved her life.").
6. **Fragments without causality.** Fix: chain beats with "but / so / then" (leapy 4-7 per film, ours 1-2); median 10-14 words per sentence
   for action; keep 1-3-word fragments only for the 2-3 punches.
7. **Passive 2nd-person hero.** Fix: switch survival stories to 3rd person past ("Anna was skiing…"), or keep "you" only while the hero acts;
   give the hero (or a side character) a CHOICE at the turn.
8. **No humour/relief.** Fix: one light beat in the middle third (leapy: "Boris sang, and nobody slept.").
9. **Endings never invite a reply.** Fix: end on the callback line; optionally a 3-word question to comments, or (series) end on the next film's hook.

## 6. Example rewrite (Under the Ice, leapy skeleton) — DRAFT, facts to verify before use
(~200 words; items marked † must be checked against sources before production.)
> Her heart stopped for over two hours†, and the ice saved her life.
> Anna was a young doctor in Norway, skiing with two friends after work†. "Last run," she said†. [reported, not a real quote → rephrase]
> By a waterfall, she fell headfirst through the ice, and the current pinned her under it.
> Her friends grabbed her skis, but they couldn't pull her out. So they held on.
> Under the ice, Anna found a tiny pocket of air and kept breathing … for 40 minutes.
> Then she stopped moving, and her heart stopped.
> Rescuers came with a saw, but it couldn't free her, so they cut a hole downstream and pulled her out.
> No pulse. An hour by helicopter. Her body was 13.7 degrees.
> But that cold was the trick: her brain had cooled down before her heart stopped, so it needed almost no oxygen.
> The doctors warmed her blood through a machine, one degree at a time, and everyone watched the screen.
> Then … a beat.
> Ten days later, she woke up, paralysed. Five months later, she walked back into that hospital†,
> and this time, she was the doctor.
(Better still: find a documented line from Anna or her colleagues for the last beat, so the film ends on dialogue.)
