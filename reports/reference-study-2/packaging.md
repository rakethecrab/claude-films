# Packaging and on-screen text: references vs ours

Evidence frames: /tmp/claude-0/study/packaging/ (firsts.jpg = frame 0 of tt1-5, leapy_oven, ice, air, mail;
lasts.jpg = last frame of all 11; sheet_*.jpg = 1 frame / 2 s; cmp.png = header close-up tt1 vs ice).

## 1. Titles (packaging outside the video)
| Video | Title / caption | Device |
|---|---|---|
| leapy_beers | "Why Doctors Poured 15 Beers Into a Dying Man" | paradox (cure looks like harm), "Why" = open loop, concrete number |
| leapy_oven | "He Survived a Wildfire Inside an Oven" | paradox (oven = the thing that should kill him) |
| tt1..tt6 | "Were you the oldest? Who got blamed in your house? Study:", "Has your dad ever said it to you? Study:", "Did anyone ever ask for YOUR version? Study:" | a direct question TO THE VIEWER (comment bait) + "Study:" (authority + curiosity) |
| ours | nothing: the pipeline (films.json, finish.py) has no title/description step at all | - |

Leapy's spoken line 1 is the title, word for word ("The doctors poured 15 beers into a dying man..."), so
title, thumbnail and first second promise the same paradox. Our hooks state a condition, not a paradox:
"You're under the ice, and your heart has stopped." (AIR POCKET's "...and you're breathing. How?" and MAILBOX's
"the fix is made of tape" were closer.)

## 2. Persistent header (TT only; leapy has none, it is full-bleed 9:16)
Our vertical layout is almost a 1:1 copy of the TT layout (black screen, 2-line mono header, 16:9 panel,
mono counters under it). The difference is the CONTENT and the scale of the header:
- TT header = a **line of dialogue + an ironic answer**, in quotes, mono ~45 px, grey label / cream / red:
  `MOM: "COME OUT OF YOUR ROOM!"` / `YOU COME OUT: "OH GOOD. DISHES."`; `"I'M PROUD OF YOU."` / `TIMES HE SAID IT: 0`;
  `"YOU'RE THE OLDEST."` / `HE STARTED IT.` It is a joke/injustice with a person in it: setup → sting. It never changes.
- Ours = a **stat summary** at 80/92 px with red glow: `80 MIN UNDER ICE.` / `HEART STOPPED.` → flips to
  `AND IT BEATS.` It is bigger and louder but impersonal (no voice, no "who"), and the flip announces the ending.
- The TT header shares the voice of a character; ours reads like a news ticker.

## 3. Captions
| | TT | leapy | ours |
|---|---|---|---|
| Font | sans bold, small (~27 px on 1080) | rounded heavy (Nunito/Fredoka-like black) | Inter 800 (~38-45 px on screen) |
| Look | white, soft shadow, inside panel bottom | **white with thick dark stroke**, yellow keyword | white, amber/red keyword |
| Position | panel bottom | ~78 % down the full frame | panel bottom |
| Words | 1-3 | 1-2 | 1-3 |
| Role | secondary: the big neon **pops** carry the text | the ONLY text on screen | shares with pops, marks, header, counters |
Captions are not the gap: ours are already as good as TT's. The difference is what the big text says (next point).

## 4. Keyword pops
- TT pops are **quoted lines / verdicts**: "A CHORE... OR A COMMENT", "NO HOMEWORK?", "ANTISOCIAL.", "SIT WITH YOU.",
  "RECOVER FROM HER.", "I'M PROUD OF YOU.", "HAS YOURS?", "TEN MINUTES." (~1 in 3 sampled frames).
- Ours are **nouns/labels**: "FALL", "SKIS", "1999", "1 HOUR", "NO PULSE", "BEAT", "DAY 10", "DOCTOR" (~1 in 3).
  They caption what is already drawn, so they add no new information or emotion.
- Leapy uses no pops at all: faces fill 40-70 % of the frame and do the work.

## 5. Counters / HUD
- TT: 1-2 lines, a **scoreboard of an injustice** ("TIMES YOU CAME OUT: 4 / TIMES SHE SAID HI: 0", the 0 always red);
  tt6 puts a tiny badge in the panel ("SAID 0 / KEPT 40") that flips to 1 at the payoff. Change rarely, each change = a beat.
  Plus a small **source line** when the study appears: "Study: Larson (1997), Child Development".
- Ours: 3-5 lines of instrument data ("MIN UNDER ICE: 80 / BODY TEMP: 17.4°C / HEART: STOPPED / NO PULSE: 1:13 H")
  changing constantly. Reads as a medical dashboard: informative but clinical; nothing to root for.
- Leapy: none.

## 6. Dialogue (spoken text that becomes on-screen text)
Quoted lines per video (Scribe transcripts): tt1 9, tt2 6, tt3 4, tt4 3, tt6 3, leapy_beers 5, leapy_oven 3;
**ours: under the ice 0, air pocket 0, mailbox 1**. Questions: tt1 5, tt6 3, leapy_oven 2; ours 0-1.
Refs have other people talking ("Bring me beer!", "Building your own coffin, mate?"); ours is a narrator reading facts.

## 7. Frame 0 (thumbnail on the feed)
- leapy: a **huge expressive face** (Boris, cross-eyed and drunk, ~70 % of the frame width; a running man in flames),
  first caption word visible.
- TT: header with the quote + a scene with a figure + "PART n".
- ours: header + a wide shot where the hero is ~8 % of screen height (ice: a tiny figure under the ice; air:
  Pip in water; mail: a spacecraft). Readable, but no face, no emotion at thumbnail size.

## 8. Ending
| Video | Last line / last frame | Device |
|---|---|---|
| leapy_beers | "Nurse, one more." + **Subscribe** button | character punchline (joke callback) + CTA |
| leapy_oven | "Mate, can you build me one?" | callback to the neighbour's opening joke |
| tt1 | "Why don't you ever come out?" + FOLLOW pill | loops to its own header → rewatch |
| tt6 | "Has yours?" big pop + FOLLOW | question to viewer → comments |
| tt5 → tt4 → tt3 | each ends with the NEXT part's first line ("9:58, a crash downstairs.", "...mom's already telling him her version.") | serial cliffhanger, "PART 1/2/3" |
| tt2 | "10:40 p.m. Your curfew is 10:30." | cliffhanger |
| ours (ice) | "Five months later, you're back at the hospital as a doctor." | flat epilogue fact; no CTA, no loop, no question |
| ours (air) | "12 went down... one came back, you." | summary |
| ours (mail) | pop "WHAT WOULD YOU GRAB?" | the one question we have tried |
Every reference ends on a line that makes you do something (laugh, comment, rewatch, swipe to part 2).

## 9. Series branding
TT: "PART n" under the panel, @handle watermark on the panel, a FOLLOW pill in every final frame, the same
recurring cast (you, little brother, mom, neighbour Maya) across parts. Leapy: same art style and the same
title formula ("Why X did Y" / "He survived X inside Y"), Subscribe button. Ours: none (no handle, no part number,
no recurring label, no CTA). Pip is a recurring hero but is renamed (Anna, Harrison, Jim Lovell) each film.

## Fixes (ranked)
1. **Title + hook as a paradox**: add a `title` field to films.json written as "Why/How X ... Y" (e.g. "How a Woman
   Survived 80 Minutes With No Heartbeat"), and make spoken line 1 the same sentence. new_film.py should require it.
2. **Header = a voice, not a stat**: quote someone + a sting ("RESCUER: "SHE'S GONE." / DOCTORS: "NOT YET.""), mono at
   TT size (~50-56 px) instead of 80/92. Don't flip it to announce the ending.
3. **Add 3-6 quoted lines per film** (verified quotes only, or clearly narrated paraphrase) and turn them into pops;
   switch pops from nouns to verdicts/quotes.
4. **Counters: 1-2 emotional lines**, not 4-5 instrument lines (e.g. "NO HEARTBEAT: 1:53 H" alone); add a source line.
5. **Frame 0 = a face close-up** at ≥ 40 % of the panel height.
6. **End with a callback punchline, or a question to the viewer, + a FOLLOW pill**; optionally loop the last line into
   the first. Consider "PART n" series (e.g. "SURVIVED: PART 4") and a handle watermark.
