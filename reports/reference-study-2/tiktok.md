# TikTok channel deep dive (tt1..tt6, @tavieenfilm) vs UNDER THE ICE

Method: cut detection on the panel crop (30 fps, frame-diff), ElevenLabs Scribe word timings, 1 fps contact
sheets (tt2, tt5), 2.5 s skims (tt1, tt3, tt4, tt6, ours), colour/figure-size/loudness measurements with numpy.
Work files: /tmp/claude-0/study/tt/ (sheets `tt2_sheet*.png`, `tt5_sheet*.png`, `skim_*.png`, `cmp.png`, scripts).

**Headline:** visually this channel is almost the same template as ours (black phone frame, 2-line mono header with a red
line, 16:9 panel in the middle, white glowing tube figures, blur-in keyword pops, dashed amber circles, word-by-word
captions). We already copied the *format*. What we did not copy is the *storytelling engine*: relatable conflict between
people, spoken dialogue, a recurring clock of times-of-day, an A/B "next door" control house, a cited study that
validates the viewer, big close-ups of faces, warm/cool colour contrast, and a serial cliffhanger with a FOLLOW button.
Our cut rate is already *faster* than theirs; speed is not the problem.

## Hard numbers

| metric | tt1 | tt2 | tt3 | tt4 | tt5 | tt6 | **ours (undertheice)** |
|---|---|---|---|---|---|---|---|
| length s | 60.1 | 85.8 | 61.7 | 61.1 | 72.3 | 61.7 | 53.3 |
| cuts | 35 | 38 | 27 | 26 | 32 | 29 | 36 |
| mean shot s | 1.67 | 2.20 | 2.20 | 2.26 | 2.19 | 2.06 | **1.44** |
| words / wpm | 170/171 | 238/168 | 189/184 | 163/164 | 186/157 | 186/184 | 134/155 |
| median sentence words | 5 | 6 | 5 | 8 | 5 | 6 | 5 |
| voice-vs-music RMS gap (dB, speech vs pauses) | 11.1 | 11.1 | – | – | 9.7 | 11.5 | **14.9** |
| warm-lit shots (R>B, panel) | – | 19 % | – | – | 19 % | – | **0 %** |
| shots where figures fill >70 % of panel height | – | 15 % | – | – | 28 % | – | **7 %** |

(figure-size metric is crude: bright-pixel extent; ours is inflated by white snow/ice, so the real gap is larger.)

- Their videos run past 60 s (TikTok) and the last word lands on the last frame (tt2 last word 85.28 s of 85.77 s).
- Music sits ~10-11 dB under the voice in pauses (Scribe tags tt5/tt6 "[continuous background music]"); ours ~15 dB,
  i.e. our bed is noticeably quieter/thinner, the pauses feel emptier.
- Pace 157-184 wpm (mean ~171); ours 155. Their voice is faster *and* conversational (dialogue lines read in-character).

## tt2 "SANTA IS WATCHING." / "AND SO AM I." — shot by shot

Header (whole film): mono caps, line 1 cream `"SANTA IS WATCHING."`, line 2 red `"AND SO AM I."` — a *quoted line of
dialogue* from the film, not a summary. Below panel: `PART 1` (amber mono). Watermark top-right of panel. Study strip
under panel 18-27 s: `Study: Richins & Chaplin (2015)`.

| time | narration | picture | camera | acting | text / HUD | 
|---|---|---|---|---|---|
| 0.00-2.27 | You're 16, and in your house, | Teen (beanie) sits on stairs, lit tree right, gifts | medium, slow push | hunched, still | caption "You're **sixteen.**" from frame 0 |
| 2.27-3.97 | Christmas presents aren't gifts. | insert: guitar-shaped present under tree | close insert | – | "aren't **gifts.**" |
| 3.97-5.03 | They're a deal. | same present, now a **padlock** on it | push | – | pop red **THEY'RE A DEAL.** (blur-in) |
| 5.03-6.43 | Be good, you get them. | teen on stairs, present slides to him | medium | looks down | "Be **good**…" |
| 6.43-8.90 | Mess up, they go back to the North Pole. | present slides away; little sign | wide | – | "Mess" red; pop **NORTH POLE.** (red) |
| 8.90-12.07 | Next door at Ava's, presents are just presents. | exterior: two houses side by side, cold blue vs warm lit, Santa figures | pan across houses | – | pop **JUST PRESENTS.** (amber) |
| 12.07-14.67 | Nobody earns them, nobody loses them. | warm interior, mom hands gifts to kids | medium | gift handing loop | "Nobody **loses** them." |
| 14.67-18.03 | Same street, / same lights, / same Santa. | 3 quick cuts: roofs, lights, Santa statues | triplet cuts 0.9-1.4 s | – | rhythm cut on each "same" |
| 18.03-21.80 | Scientists asked hundreds of grown-ups… | **infographic register**: plain blue stage, rows of adult figures holding childhood toys | slow truck | figures hold gifts | `Study:` strip on |
| 21.80-27.07 | The deal didn't stay under the tree. It grew up with them, maybe with you too. | single adult holding gift by tree, push in to face | push-in | looks at gift | pop **MAYBE WITH YOU TOO.** |
| 27.07-30.43 | 24 days, / two houses, / one chart. | chart / two houses / tree+chart | triplet again | – | pop **ONE CHART.** red |
| 30.43-32.37 | December 1st, the tree goes up. | Dad carries tree, box of ornaments, wall calendar "1" | follow | carrying | calendar page HUD in set |
| 32.37-35.50 | Mom kneels down to your little sister, Rosie. She's seven. | Mom kneels to Rosie, teen on stairs behind | medium 3-shot | kneel | "**Rosie.**" |
| 35.50-36.67 | "Santa is watching." | **close-up** Mom, sly smile, finger raised | CU | eyebrow, finger | "Santa is **watching.**" red |
| 36.67-38.93 | Then she looks at you, "And so am I." | reverse to teen on stairs, Mom turns | medium | head turn, teen shrinks | pop red **AND SO AM I.** = the header |
| 38.93-41.60 | Dad tapes a chart to the wall… | Dad tapes huge December chart | medium | arm reach | – |
| 41.60-45.03 | 24 boxes, one gold sticker for every good day. | chart insert, rows YOU / ROSIE | insert | – | "**gold sticker**" |
| 45.03-47.73 | 20 stickers and your big present stays… | present under tree | insert | – | "big **present**" |
| 47.73-48.90 | It's shaped like a guitar. | close insert of guitar present | – | – | "**guitar.**" (comment-bait joke) |
| 48.90-50.40 | Nobody's fooling anybody. | teen on stairs, deadpan face | CU | flat mouth | – |
| 50.40-55.20 | Rosie counts the boxes out loud, all 24. | Rosie at chart pointing box by box | locked | pointing loop | "All **twenty-four.**" then 1 s pause on house exterior |
| 55.20-58.93 | At Ava's, the tree goes up too. No chart, nothing on the wall. | warm house interior | medium | – | "**Nothing** on the wall." |
| 58.93-62.13 | Her little brother, Milo, asks, "What if I'm bad?" | Milo + mom by tree | medium 2-shot | Milo tugs | "I'm **bad**?" red |
| 62.13-67.70 | His mom laughs. "Then we'll talk about it. Presents aren't for being good. They're for Christmas." | mom crouches, hugs Milo, hands gift | medium | laugh, hug | pop amber **THEY'RE FOR CHRISTMAS.** |
| 67.70-71.00 | Back at your house, Rosie is asking something else. | cold house: Rosie tugs Mom by chart | medium | – | – |
| 71.00-74.80 | "Mom, if I'm bad, does Santa love me less?" | Rosie looks up | 2-shot | worried brows | "love me **less?**" red |
| 74.80-78.00 | Mom smiles. "Just be good, okay?" | **CU Mom**, tight smile | CU | smile, no eye contact | pop red **JUST BE GOOD.** |
| 78.00-79.13 | That's not an answer. | teen on stairs, sad brows | CU | – | "an **answer.**" |
| 79.13-83.13 | Rosie knows it. So do you. December 6th, 10:40 p.m. | Rosie / wide / **wall clock + calendar DEC 6** | insert | – | in-set clock reads 10:40 |
| 83.13-84.67 | Your curfew is 10:30. | teen sneaking in the front door | medium | tiptoe | "Your **curfew**" red; **FOLLOW** pill appears top of panel |
| 84.67-85.77 | 10 minutes. | teen by chart, sticker missing | medium | frozen | pop red **TEN MINUTES.** — hard end, no resolution |

Sound (measured, not auditioned): continuous soft music bed ~11 dB under voice in pauses; no long silences (max gap
1.08 s at 54.2 s, the house-exterior beat). No title card, ends mid-story.

## tt5 "YOU'RE THE OLDEST." / "HE STARTED IT." — shot by shot

Header: line 1 **red quote** `"YOU'RE THE OLDEST."` (the accusation), line 2 cream `HE STARTED IT.` (the truth).
Note the colour logic is reversed vs tt2: red = the unfair line. `PART 1` under panel.

| time | narration | picture | camera | acting | text / HUD |
|---|---|---|---|---|---|
| 0.00-0.57 | (music, no voice) | little brother (cap) snapping headphones in half | medium | snap action | – |
| 0.57-1.77 | You're 16. | **CU teen**, shocked face | CU | open mouth | pop **You're 16** (white number, big) |
| 1.77-4.53 | Your little brother just snapped / your headphones in half, | wide bedroom, then insert on broken headphones | 2 cuts | – | "your **headphones**" |
| 4.53-6.67 | and you're the one who's grounded. | Mom drags in, points at teen on bed | medium | finger point | "who's **grounded**" red |
| 6.67-7.63 | You're the oldest, | **low-angle CU Mom** pointing, brother hiding behind her | CU | angry brows | pop red **YOU'RE THE OLDEST.** = header line |
| 7.63-11.63 | you should know better. Next door, Maya's little brother snaps hers too. | Mom/brother → **warm orange** house, same action | cut to new place | brother snaps | "know **better.**" |
| 11.63-13.53 | Her mom doesn't pick a side. | warm hallway, mom with laundry basket walks past | medium | ignores | "pick a **side.**" |
| 13.53-19.57 | Same street, same little brothers, opposite parents. And no, you're not the bad guy. | split exterior blue/orange houses → windows → teen CU on bed | pan + cuts | teen sad → small smile | pop amber **NOT THE BAD GUY.** |
| 19.57-21.07 | A sociologist studied this. | **infographic**: paper "SIBLING FIGHTS?" questionnaire | insert | – | source line on the paper (Felson & Russo 1988) |
| 21.07-23.30 | Kids, their siblings, their fights. | grids of figure pairs filling the frame | pull-out | tiny fights | – |
| 23.30-25.73 | Parents punished the oldest more often. | giant hands point down at older kids, red chevrons | push | – | "the **oldest**" |
| 25.73-28.63 | In those houses, more fights, not fewer. | row of house outlines, red sparks inside | – | – | pop red **MORE FIGHTS.** + small "Not fewer." |
| 28.63-32.10 | Your parents think they're protecting him. They're arming him. | parent kneels, gives little brother a **shield → it becomes a red sword** | locked | morph gag | pop red **ARMING HIM.** |
| 32.10-35.30 | He knows they'll step in, so he's more willing to fight. | brother swings sword at older kid | – | swing | "more **willing**" red |
| 35.30-39.63 | A link, not proof. But where parents stayed out of it, fewer fights. | small header "A LINK, NOT PROOF." then pairs calm, warm glow | – | – | pop amber **FEWER FIGHTS.** |
| 39.63-44.70 | Tonight, we follow both houses minute by minute. 6:40, he grabs your charger. | **dollhouse cross-section** of both houses (blue left, warm right) → teen CU | push into house | – | "**both** houses" |
| 44.70-46.67 | You grab it back. / He screams. | 2 quick cuts, 2-shot tug of war | 1 s shots | tug, scream | "He **screams.**" red |
| 46.67-49.80 | Grounded again. Next door, same charger. | Mom points, teen on bed; → warm room | – | – | pop red **GROUNDED.** + "Again." |
| 49.80-51.90 | Nobody steps in. They sort it out. | warm house cross-section; kids shrug | – | hand-off | "They **sort** it out." |
| 51.90-55.33 | 7:15, he barges in. / You shut the door. / He cries. | 3 cuts ~1 s each, blue bedroom | fast | barge, door, cry | "He **barges** in." |
| 55.33-59.70 | Your fault again. Next door, Maya shuts hers. Nobody cries. | Mom CU → warm room: Maya shuts door calmly | – | – | pop red **YOUR FAULT.** "Again." |
| 59.70-65.07 | 8:30, you, three, him, zero. The one starting every fight in your house | **recap strip**: thumbnails of the three earlier scenes slide in as a comic strip, active one framed amber | lateral move | – | scoreboard spoken |
| 65.07-67.20 | was never you. 9:58, | teen CU, eyes closed, alarm clock 8:31 | CU | relief | pop amber **NEVER YOU.** |
| 67.20-68.80 | a crash downstairs. | teen on bed, alarm clock, glow under the door | locked | startled | "A **crash** downstairs." red |
| 68.80-72.25 | He's already crying and pointing at you. | teen at top of stairs, light below | push | – | **FOLLOW** pill appears; ends mid-sentence beat, cliffhanger |

## Skim of tt1, tt3, tt4, tt6 — what is constant

- **Header = a quoted line from inside the story + a rebuttal or a tally.** `MOM: "COME OUT OF YOUR ROOM!"` /
  `YOU COME OUT: "OH GOOD. DISHES."`; `"HE SLAMMED THE DOOR ON HIM."` / `YOU DIDN'T SLAM IT.`; `"THEN THIS IS ON YOU."` /
  `YOU TOLD THE TRUTH.`; `"I'M PROUD OF YOU."` / `TIMES HE SAID IT: 0` (a live counter in the header). The header is
  smaller than ours (mono ~40-45 px, 3 lines allowed) and reads as a *quote you recognise from your own life*.
- **Times-of-day spine**: 6:40, 7:15, 7:30, 8:00, 8:30, 9:30, 9:58, 10:15, 10:30, 10:36, 10:40, 10:47, midnight. The same
  times recur across episodes (6:40 charger in tt4 & tt5). Shown *in the set* (alarm clock "9:57", wall clock, DEC 6
  calendar), spoken as the first word of a line.
- **Serial chaining**: tt5 ends "9:58, a crash downstairs" → tt4 opens "9:58, a crash downstairs" and ends "10:30, front
  door, dad's home" → tt3 opens "The front door. Dad's home" and ends "10:47. A knock." Every video is a cliffhanger
  (`PART 1`, FOLLOW pill appears in the last ~3 s). Endings never resolve; they cut on the next problem.
- **Next-door control group**: "Next door, Maya's…" / "Across the street, Noah…" / "At Ava's…". Same action, opposite
  parent. Your house is cold blue, theirs warm orange (19 % of shots warm in tt2/tt5). Visual A/B the viewer reads
  instantly; it's also the channel's moral argument.
- **"Study:" block** (~15-25 s in, lasting 8-20 s): "Scientists asked…", "A sociologist studied this.", "Researchers
  beeped 483 kids…". Citation strip under the panel (`Study: Larson (1997), Child Development`, `Evans, Bender & Lee
  (2016)`). Visual register switches to flat infographics: crowd grids, line charts ("ALONE / RIGHT AFTER"), a coin flip,
  a balance scale, questionnaires, shield→sword metaphor. Always hedged ("A link, not proof.") and always turned into
  **validation of the viewer**: "And no, you're not antisocial." / "you're not the bad guy." / "you weren't asking for
  too much."
- **Scoreboards / tallies**: "Times you came out, four. Times she said hi, zero."; "You, four, him, still zero.";
  in-panel HUD `KEPT 40 / SAID 0 → SAID 1` (tt6). A scoreboard that is *unfair* drives comments.
- **Dialogue**: every film has 3-8 short quoted lines from parents/siblings ("Must be nice. No homework?", "Just be
  good, okay?"). The narrator voices them; captions show them; the best one becomes the header and a red pop.
- **Emotional payoff + comment bait**: tt6 "I'm proud of you… 16 years late. Some dads never say it at all. Has yours?"
  (direct question to the viewer); tt1 last line is mom: "Why don't you ever come out?" (rage bait); tt2 "It's shaped
  like a guitar. Nobody's fooling anybody." (joke).
- **Acting & framing**: many big close-ups (low angle on the accusing parent, teen's face filling half the panel),
  overlapping figures with depth, hair/cap/bow silhouettes, strong brows (sly, angry, guilty, relieved). Figures fill
  >70 % of panel height in 15-28 % of shots (ours 7 %).
- Same tool kit as ours otherwise: red/amber blur-in pops, dashed amber circles (crumbs, cookie jar), dashed red arrows
  (tt4), recap thumbnail strip, word-by-word captions with red/amber words.

## Format formula (distilled)

1. **0-2 s**: an injustice in action + "You're 16." (age = identity hook). Header is the unfair quote.
2. **2-8 s**: the line that hurts, as dialogue, on a close-up of the person who says it; red pop of that line.
3. **8-18 s**: "Next door…" — same event, opposite reaction, warm house. "Same street, same X, opposite Y." triplet.
4. **18-40 s**: "Scientists…" study block in infographic style, hedged, ending in "And no, you're not the bad guy."
5. **40-65 s**: "Tonight, we follow both houses minute by minute." Time stamps alternate your house / next door, 1-s
   action triplets, a running unfair tally.
6. **last 5 s**: a time stamp + a new incident, FOLLOW, cut. (Or, in a finale, the emotional reversal + a question to
   the viewer.)

## Why it's addictive

- **Identification over spectacle**: every viewer has been the oldest/blamed/ignored kid. "You" is literally them, not
  a role they're asked to play (ours: "You're Anna, a doctor" in Norway 1999 — the viewer is told to be someone else).
- **Moral outrage + vindication** — the two strongest share/comment drivers — on a loop: injustice → study says you're
  right → more injustice → scoreboard.
- **Open loops at three scales**: the line ("10:40… curfew 10:30… Ten minutes."), the episode (cliffhanger), the
  series (same night, same clocks, PART n).
- **Two worlds to compare** gives every cut a purpose (where are we, which house?) and gives colour contrast for free.
- **Human voices inside the story**: quoted dialogue changes rhythm and register every few seconds; our narration is a
  single uninterrupted report.
- **Register switches** (story → infographic → story) are a novelty reset about every 20 s.

## Compared with UNDER THE ICE

| | TikTok channel | UNDER THE ICE |
|---|---|---|
| Header | a quote from the story + rebuttal/tally (recognition) | a factual summary "80 MIN UNDER ICE. / HEART STOPPED." (spoils the stakes, no voice) |
| Who's "you" | the viewer as themselves (16, oldest, blamed) | a named stranger (Anna, a doctor, 1999) |
| Conflict | between people; antagonist with lines | vs nature; nobody speaks, friends/rescuers are props |
| Dialogue | 3-8 quoted lines | 0 |
| Clock | times of day, in the set (clocks, calendars) and spoken | HUD counters below the panel (MIN UNDER ICE, BODY TEMP) |
| Comparison device | "next door", warm vs cold house | none |
| Expert/validation beat | "Study:" + cited, flips into "you're not the bad guy" | none (medical facts narrated as chronology) |
| Colour | blue house + warm orange house, 19 % warm shots | 100 % cool blue (0 % warm shots) |
| Framing | many CUs, low angles, figures overlap, faces large | mostly wides, figures ~1/3 of panel height, faces tiny |
| Cut rate | ~2.2 s per shot | 1.44 s per shot (faster, but each cut shows the same small figures in the same blue) |
| Music | continuous bed ~11 dB under voice | ~15 dB under voice, pauses feel empty |
| Ending | cliffhanger + FOLLOW, or a question to the viewer | resolution ("back at the hospital as a doctor"), nothing to comment on |
| Script mode | scenes with time stamps, action triplets ("You grab it back. He screams. Grounded again.") | chronicle/summary ("You find a tiny pocket of air. The water is freezing.") |

## Fixes for our pipeline (ranked)

1. **Write scenes, not summaries; add dialogue.** Survival stories have real quotes (from interviews) and people
   (friends, rescuers, doctors). Require 3+ short spoken lines per film, voiced by the narrator, verified from sources,
   one of which becomes the header line 1 in quotes. Add a `{quote}` tag in script.json that renders captions in quote
   marks and a CU shot automatically.
2. **Header as a quote + answer**, not a stat spoiler: e.g. `"SHE'S GONE."` / `HER HEART WASN'T DONE.` Relax
   `new_film.py`/`finish.py` length checks to allow a quoted line; allow an in-header live counter (`TIMES … : 0`).
3. **Close-ups**: target ≥25 % of shots with a face filling ≥50 % of the panel height (rescuer, friend, doctor, Anna);
   add a `review.py` metric for figure height per shot. Use low angles on the "antagonist" (the ice, the doctor saying
   "no pulse").
4. **A control/comparison device**: "Anyone else… / A normal drowning: 10 minutes. Anna: 80." or a second person on
   the surface. Colour-code: cold world vs one warm world (hospital, the surface, the helicopter cabin); at least 15 %
   warm shots. Our rule "one warm practical per scene" isn't enough — add a whole warm *location*.
5. **Time-of-day stamps inside the set** (wall clock, watch, monitor clock) spoken as the line's first word ("6:20 p.m.
   — you go under."), replacing some of the bottom HUD.
6. **A "Study:"/expert beat** around 15-25 s with an infographic register switch (crowd grids, charts, scale) and a
   citation strip under the panel, ending in a line aimed at the viewer ("So no, cold didn't kill her. It saved her.").
7. **End on an open loop or a question**: series parts with FOLLOW pill, or "Would you have kept doing CPR?" The
   current resolved ending kills comments.
8. **Music up ~4 dB** (to ~11 dB under voice in pauses) and keep it continuous; voice to ~170 wpm.
9. **Slow the cuts to ~2 s** but make each cut a different *size* (CU ↔ wide ↔ insert) — our 1.44 s cuts between
   similar wides read as busy-but-same.
