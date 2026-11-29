# Deep dive: the two Leapy videos vs our UNDER THE ICE

Sources: `/tmp/claude-0/refs/v/leapy_oven.mp4` (57.4 s), `leapy_beers.mp4` (52.8 s), both 720x1280 at 30 fps;
ours `out/undertheice.mp4` (53.3 s, 1080x1920 at 60 fps). Word timing comes from the Scribe transcripts, cuts from ffmpeg
scene detection (scores 0.25 to 0.68) checked against 2 fps contact sheets (`/tmp/claude-0/study/leapy/*_a.png`, `*_b.png`,
`uti_*.png`, `trio.png`). Audio analysis uses the mono 22 kHz exports in the same folder.

## 0. Headline numbers

| Metric | Leapy OVEN | Leapy BEERS | UNDER THE ICE |
|---|---|---|---|
| Words spoken | **232** | **200** | 134 |
| Speech rate (first to last word) | **247 wpm** | **236 wpm** | 155 wpm |
| Sentences / median words per sentence | 18 / 13 | 17 / 13 | 21 / 5 |
| Inter-word gaps > 0.35 s | **3** | 7 | **31** |
| Total silence between words (gaps ≥ 0.2 s) | 2.8 s | 5.1 s | **13.3 s (25 % of the film)** |
| Picture cuts | ~27 (2.1 s/shot) | ~22 (2.4 s/shot) | ~41 (1.3 s/shot, counting inserts) |
| Distinct locations/set-ups | 14 | 9 | 5 (stream set holds 0–32 s) |
| Shots where a face is ≥ 25 % of the screen width | ~40 % | ~50 % | **0 %** (the largest face is about 8 % of the width) |
| Picture area on the phone screen | **100 %** (full bleed) | 100 % | **32 %** (a 1080x608 panel on black) |
| Text permanently on screen | none | none | 2-line header + 3–4 counter lines, the whole film |
| Named characters with lines of dialogue | 2 (Dale and the neighbour) | 4 (Boris, the doctor, the head nurse, the young nurse) | 0 (3 interchangeable white figures + rescuers) |
| Direct quotes | 3 | 4 | 0 |
| A "how it works" sentence | yes (oven walls) | yes (the liver deals with beer first) | **no** |
| Last line | a joke callback in dialogue | a joke callback in dialogue | a flat fact |
| Integrated loudness | -17.1 LUFS | -17.0 | -17.1 |
| Voice minus level between words | 14.6 dB | 14.6 dB | 14.4 dB |
| Spectral centroid of audio between words | 554 Hz (bass-heavy bed) | 711 Hz | **1651 Hz (thin plucks)** |
| Low band (<150 Hz) 0.5 s windows below -35 dB | 3 of 114 | 4 of 105 | **24 of 106** (and two near-silent holes) |

Overall loudness and the voice/music ratio match. What differs is how much happens per second, how close we get to faces,
how much of the screen is picture, and what the script delivers (conflict, dialogue, mechanism, joke).

---

## 1. Shot-by-shot: leapy_oven.mp4 ("The wildfire trapped him, so he crawled inside an oven")

Look: realistic 3D-rendered environments (eucalyptus bush, weatherboard house, brick oven, cars), with real lighting,
depth of field, embers, smoke and volumetric fire. Flat 2D cartoon characters with thick black outlines, coloured skin and
clothes, and big expressive faces (sweat drops, gritted teeth, tears). Captions are 1–2 words in a rounded heavy font,
white with a dark outline and shadow, at about 72 % of the screen height. The key word is yellow (wildfire, trapped,
oven, coffin, blood, hose, cook, jumped, tree, road, door, exploded, melted, cracking, thick, heat, alive, build). There
is no header, no counters and no pops. Sound: a continuous bass-heavy bed with no holes (low band within -20…-32 dB the
whole film), plus fire, crash and explosion textures inside that bed. No stingers stand out on their own.

| # | Time | Narration | Picture / camera | Character action / expression | Text (yellow) |
|---|---|---|---|---|---|
| 1 | 0.00–0.9 | "The wildfire trapped him," | Medium shot, Dale running toward the camera; the house and a wall of fire behind; tracking | Terrified, sweat drop, mid-stride | wildfire, trapped |
| 2 | 0.9–3.07 | "so he crawled inside an oven." | Brick oven alone in a burning yard; slow dolly in; embers | (prop is the hero) | oven |
| 3 | 3.07–5.37 | "The day before, Dale the potter built a new brick oven" | **Grade flips to cool blue daylight.** Crane up over the oven to reveal Dale behind it | Big grin, trowel and brick | oven |
| 4 | 5.37–7.53 | "for his pots, just big enough to lie in." | Insert of the pots on a shelf, then pan to Dale lying in the oven mouth | Laughing, waving from inside | – |
| 5 | 7.53–9.30 | "His neighbour leaned over the fence and laughed," | Over the shoulder (Dale's head big in the foreground) to the neighbour at the fence | Neighbour cackling | – |
| 6 | 9.30–10.77 | "'Building your own coffin, mate?'" | Medium close-up on the neighbour, slight push | Hand to face, belly laugh | coffin |
| 7 | 10.77–12.93 | "The next morning, the sky turned blood red," | **Grade flips to orange haze.** Dale small in front of the house, red sun | Looks up, worried | blood |
| 8 | 12.93–15.23 | "and the whole street packed their cars and fled." | Low wide on the street: headlights of fleeing cars, Dale tiny by the mailbox | – | – |
| 9 | 15.23–~16.3 | "But Dale stayed behind" | Low-angle close-up, Dale fills the frame | Determined frown, then a side glance | – |
| 10 | ~16.3–18.37 | "to save his house, spraying the roof with a garden hose" | Wide: water tank, house, hose arc; camera slides past the tank | Spraying, braced | hose |
| 11 | 18.37–20.97 | "while his neighbour yelled 'You'll cook!' and sped off." | Neighbour in the cab of his ute, shouting through the window; at 20.5 the car whips out of frame | Angry, finger pointing | cook |
| 12 | 20.97–24.10 | "Then the wind turned, and the fire jumped the fence into his garden." | Dale with the hose, then a pan or cut along the fence as the flames leap it | Shocked, hand on head | jumped |
| 13 | 24.10–27.37 | "He ran for his car, but a burning tree crashed down across the driveway." | Dale runs to the ute; a burning tree falls into a wide shot | Panic | tree |
| 14 | 27.37–28.50 | "Then the road caught fire," | Over the shoulder (back of the hat huge in the foreground) onto the burning road | – | road |
| 15 | 28.50–29.70 | "and then his hose died." | Close-up: hose dribbling, Dale's face big at the frame edge | Mouth open in shock | – |
| 16 | 29.70–31.37 | "So Dale ran straight past his house," | Dale charges at the camera from a wide into an extreme close-up | Gritted teeth, sweat | – |
| 17 | 31.37–33.53 | "dove into the oven, and pulled the iron door shut." | Push in on the oven door as it slams; spark burst | – | oven, door |
| 18 | 33.53–35.07 | "The fire rolled right over him." | Extreme wide: a wall of fire swallows the tiny oven | – | – |
| 19 | 35.07–36.20 | "His shed exploded," | The shed bursts; glowing embers on the ground | – | exploded |
| 20 | 36.20–38.27 | "and the wheels on his car melted into puddles." | **Macro insert** of a car wheel melting into a silver puddle (time-lapse) | – | melted |
| 21 | 38.27–40.37 | "Inside, he could hear the bricks cracking." | **Inside the oven, extreme close-up**: half a face lit orange, giant eyes | Wide-eyed, tear, then eyes squeezed shut | cracking |
| 22 | 40.37–44.20 | "But an oven's thick walls are built to keep heat in, so they keep it out just as well." | **Cutaway cross-section**: glowing outer bricks, Dale cool inside; slow push | Terrified, peeking | thick, heat |
| 23 | 44.20–46.50 | "Half an hour later, the roar finally stopped," | **Grade flips to grey ash**: smoking stumps, desaturated wide | – | – |
| 24 | 46.50–48.30 | "and the little iron door creaked open." | Close-up of the door swinging open | – | – |
| 25 | 48.30–50.97 | "Dale crawled out, black with soot, but alive." | Wide of him crawling out, then a close-up of the sooty face | Dazed, then a goofy relieved grin | alive |
| 26 | 50.97–53.83 | "When his neighbour came back, he found Dale sitting on top of the oven." | Over the shoulder (the neighbour's back huge in the foreground) to Dale on the oven | Dale waves | oven |
| 27 | 53.83–55.33 | "He just stared at it and said," | Close-up on the neighbour | Eyes wide, scratches his head | – |
| 28 | 55.33–57.4 | "'Mate… can you build me one?'" | Two-shot, the neighbour turns to Dale | Sheepish; Dale smirks | build |

Structure in time: hook 0–3 s → rewind and setup with a skeptic 3–11 s → fire arrives 11 s → stand and fight 15–21 s →
three escalating losses (wind, tree, road, hose) 21–30 s → the commitment 30–33 s → the ordeal from outside and inside
33–40 s → the mechanism 40–44 s → aftermath 44–51 s → joke callback 51–57 s.

## 2. Shot-by-shot: leapy_beers.mp4 ("The doctors poured 15 beers into a dying man")

Look: a 3D Soviet-style hospital (tiled walls, wall clock, gurneys, oxygen tanks, a "РЕАНИМАЦИЯ" (ICU) sign, a "ПИВО"
(beer) kiosk through a frosted window) with cartoon characters as above. Each character has one silhouette accessory:
Boris's fur hat and moustache, the spiky-haired doctor, the head nurse's big red-cross cap, the blonde young nurse. Same
caption style; key words in yellow: fifteen beers, dying, sober, another, drunk, beer, three beers, methanol, poison,
beer first, drunk, fifteen. The palette is green hospital light, then a night window, then a warm orange morning.

| # | Time | Narration | Picture / camera | Action / expression | Text |
|---|---|---|---|---|---|
| 1 | 0.00–1.93 | "The doctors poured" | **Extreme close-up of Boris's face** (green, sweaty, half-closed eyes), pulling back | Dying, slack-jawed | – |
| 2 | 1.93–2.80 | "fifteen beers into a dying man," | Corridor: doctors rush the gurney toward the camera; tracking back | Doctor grinning, nurse panicked | fifteen beers, dying |
| 3 | 2.80–5.20 | "and every time he started to sober up, they opened another." | Bedside, doctor pours a bottle into Boris's mouth; nurses around | Boris's face goes red, nurse sweats | sober, another |
| 4 | 5.20–8.07 | "Two hours earlier, Boris had drunk his neighbour's home-made vodka," | Extreme close-up of Boris; a labelled moonshine bottle in the foreground; pull back | Sick, eyes rolled | drunk |
| 5 | 8.07–9.73 | "and now he was going blind." | **POV shot, blurred**: doctors seen through Boris's failing eyes | Doctors peering in | – |
| 6 | 9.73–12.73 | "The doctor took one sniff of his breath and yelled, 'Bring me beer!'" | Doctor leans over Boris, then snaps upright and shouts | Sniff, then eureka shout | beer |
| 7 | 12.73–15.90 | "The head nurse refused. 'He's dying, and you want to get him drunk?'" | Medium shot of the head nurse, arms crossed, staff behind | Furious frown | dying, drunk |
| 8 | 15.90–18.83 | "'Drunk,' said the doctor, 'and keep him that way all night.'" | Profile two-shot, doctor and nurse face to face; doctor waves a bottle | Doctor smug, nurse seething | drunk |
| 9 | 18.83–20.47 | "So they gave him three beers at once," | Bedside: three bottles into Boris's mouth at once | Boris flushes | three beers |
| 10 | 20.47–21.87 | "then one more every hour." | Insert of the wall clock; the hands spin (time-lapse) | – | – |
| 11 | 21.87–23.80 | "Boris sang, and nobody slept." | Bedside wide: Boris singing, staff wilting | Boris beaming, staff exhausted | – |
| 12 | 23.80–25.80 | "But at 3 a.m., the hospital ran out of beer," | Night window, then the head nurse holding up an empty crate | Grim | beer |
| 13 | 25.80–27.43 | "and Boris started to sober up." | Boris close-up; his colour drains back to green | Sobering, frightened | sober |
| 14 | 27.43–32.50 | "That was the danger. The vodka was full of methanol, which the liver turns into a far deadlier poison." | Doctor full figure in the operating room, gesturing (the explainer shot, held 5 s, alive through acting) | Alarmed, lecturing | methanol, poison |
| 15 | 32.50–34.67 | "But a liver always deals with beer first." | Two-shot: young nurse and doctor; the doctor shouts at her | Nurse terrified | beer first |
| 16 | 34.67–37.00 | "So the young nurse sprinted through the snow to a street kiosk" | Through the frosted window: the nurse running to the "ПИВО" kiosk in a blizzard | Running, arms up | – |
| 17 | 37.00–38.63 | "and dragged back a whole crate." | ICU doors burst open, snow blows in, she hauls a crate toward the camera | Triumphant grin | – |
| 18 | 38.63–43.23 | "As long as Boris stayed drunk, the poison just waited until the doctors had washed it out of his blood." | Bedside, more beer poured; slow push | Boris red and happy | drunk, poison |
| 19 | 43.23–46.80 | "By morning, 15 empty bottles stood around his bed, and Boris could see again." | **Grade flips to a warm morning**; wide shot with bottles all over the floor, staff asleep on their feet | Boris opens his eyes | fifteen |
| 20 | 46.80–52.8 | "He looked at the doctor, smiled, and pressed the call button. 'Nurse… one more.'" | Slow push into Boris's face; his finger on the red call button; a Subscribe button appears at 51.5 s | Sly smile | – |

Structure: an absurd hook that also states the method (0–5 s) → rewind (5–10 s) → the doctor's idea and the skeptic's
objection as dialogue (10–19 s) → the method running, with a clock (19–24 s) → a second crisis at 3 a.m. (24–27 s) → the
mechanism (27–34 s) → a side character's heroic errand (35–39 s) → resolution (39–47 s) → joke callback (47–53 s).

---

## 3. The Leapy formula (a template for every film)

**Script (about 200–230 words in under 57 s, about 240 wpm, almost no pauses)**
1. **Hook = the absurd action plus the threat, in one sentence (≤ 3 s).** "The wildfire trapped him, so he crawled inside
   an oven." It tells you WHAT happened and makes you ask HOW. The odd object (oven, beer) is the star. It is never only
   a state ("your heart has stopped").
2. **Rewind marker, then setup through the hero prop (3–10 s).** "The day before…" / "Two hours earlier…". Name the hero
   by his job ("Dale the potter"). Introduce the prop in a way that plants the payoff ("just big enough to lie in").
3. **A skeptic with a quote (by 8–15 s).** The neighbour ("Building your own coffin, mate?", "You'll cook!") or the head
   nurse ("you want to get him drunk?"). It creates conflict, gives a second face, and sets up the final joke.
4. **An escalation chain linked by "then… but… and then… so…".** 3–4 setbacks, each one a new picture (wind, tree, road,
   hose / out of beer at 3 a.m.). Sentences are long (about 13 words) but every clause is a new event: momentum through
   causality, not through fragments.
5. **The commitment beat:** the hero does the absurd thing ("dove into the oven and pulled the iron door shut").
6. **The ordeal shown from OUTSIDE (spectacle) and from INSIDE (a huge face in the dark).**
7. **ONE "aha" sentence that explains the mechanism** ("an oven's thick walls are built to keep heat in, so they keep it
   out just as well"; "a liver always deals with beer first"), with a diagram shot (cross-section, or the doctor
   explaining). This is what makes the story feel smart and worth sharing.
8. **Time-jump to the aftermath** ("Half an hour later" / "By morning"), with a full colour-grade change.
9. **Joke callback in dialogue to close (last 3–5 s):** the skeptic returns and is converted ("Mate, can you build me
   one?"), or the hero asks for more ("Nurse, one more."). It ends on a laugh, which drives rewatches, comments and
   shares. No moral, no fact about the aftermath.
- Third person, past tense, a named hero, at least 3 short quoted lines.

**Picture**
- Full-bleed 9:16; the picture IS the screen. No header, no HUD.
- A new set-up every ~2.2 s, with a scale change at almost every cut. The cycle is extreme close-up face → wide →
  over the shoulder → insert/macro → POV → cross-section. A face fills ≥ 25 % of the screen width in 40–50 % of the shots.
- Characters are stylised but INTENSELY expressive: sweat drops, tears, gritted teeth, wide eyes, colour changes in the
  skin (Boris green, then red, then green). Each character is told apart by silhouette (hat, cap, hair) AND colour.
- The world is rich and real-looking, with depth of field and atmosphere (embers, smoke, snow, light shafts).
- **Colour grade = story chapter**: blue calm → orange threat → inferno → grey ash; green ward → night → warm morning.
- The camera keeps moving slowly (dolly, crane, push), with occasional fast moves on action (the car whipping out,
  Dale charging the lens).

**Text**
- Captions only: 1–2 words at a time, big (about 1.8x our size relative to the screen), rounded heavy font, white with a
  dark outline and shadow, at about 72 % of the height, over the picture. One yellow key word per line, nearly every line.

**Sound**
- Voice at about 240 wpm, continuous; the longest gap is 0.44 s (oven) / 0.54 s (beers, for comic timing before "one
  more").
- A continuous bass-heavy bed (centroid 550–700 Hz between words; the low band never drops out), with diegetic texture
  (fire roar, blizzard) woven in. There are no audible holes between sentences.

---

## 4. UNDER THE ICE beside the formula, shot by shot: where we lose the viewer

Our screen for the whole film: black, a two-line monospace header "80 MIN UNDER ICE. / HEART STOPPED." (later "AND IT
BEATS."), a 1080x608 panel (32 % of the screen) and 3–4 small grey monospace counter lines. All figures are identical
white tubes with tiny faces; the only difference between them is a beanie or helmet colour.

| Time | Our line | Our picture | Formula slot / what Leapy would do | Loss |
|---|---|---|---|---|
| 0.0–2.7 | "You're under the ice, and your heart has stopped." | Cross-section diagram: two tiny figures on the ice, Anna horizontal under it; the header above says the same thing | **Hook.** Leapy: an absurd ACTION plus HOW ("…so they warmed her blood with a machine"?) over a huge-face extreme close-up. Ours is a state, repeated by the header (said twice), on a small diagram with no face | **HIGH. The swipe window.** No face, no question, 68 % of the screen black and static |
| 2.7–4.7 | "Norway, 1999." (0.44 s gaps either side) | Wide of three figures by the waterfall, "1999" pop | **Rewind marker.** Leapy folds it into the setup sentence ("Two hours earlier, Boris had…") | Dead air plus an information-only beat |
| 5.1–8.2 | "You're Anna, a doctor, skiing with two friends." (gaps 0.52, 0.46) | Push-in on three identical figures standing | **Setup with the hero prop and a skeptic.** We have no prop planted, no skeptic, no dialogue. "You're Anna" confuses: am I me or Anna? | **HIGH.** 5 s of setup with no conflict, and the slowest stretch of the film |
| 8.6–11.7 | "By a waterfall, you fall headfirst through the ice." | Rumble, "FALL" pop, figure dives through the hole (still in the same flat diorama) | The commitment/disaster beat; good event | Picture scale never changes: no extreme close-up of the face as she goes under, no POV |
| 12.1–16.7 | "Stuck between ice and rock, your friends grab your skis, but they can't pull you out." | Arrows; friends pulling on the skis (an insert at 3.6x is the closest we get) | The escalation chain, and our best sentence (causal "but"). Leapy would cut to a close-up of strained faces, then the skis slipping | Medium. The faces are too small to read the effort |
| 17.0–19.4 | "You find a tiny pocket of air. The water is freezing." (0.56 s gap) | The same cross-section, "AIR" pop and arrow | The INSIDE shot: Leapy's extreme close-up "Inside, he could hear the bricks cracking" with a huge face lit in the dark. We have a white tube 100 px long in a wide | **HIGH.** This is the emotional core and it is shown as a diagram |
| 20.0–23.3 | "40 minutes, you stop moving. Your heart stops." (0.68 s and 0.38 s gaps) | "40 MIN" pop, the same diagram, a red arrow | Missing the "then… and then…" chain; these are disconnected fragments with holes | Pressure leaks into silence. Low-band holes at 21–23 s (the music thins to plucks only) |
| 23.7–29.1 | "Rescuers come with a saw. It can't free you, so they cut a hole downstream and pull you out." | Rescuers walk in; saw circle; arrow; pull-out | A good escalation beat (setback plus a "so" fix) | We cut only to a re-frame of the same diorama; no insert of the saw blade or the hole opening |
| 29.5–30.5 | "80 minutes under." | Wide, "80 MIN" pop | The counter beat | OK |
| 30.9–32.3 | "Your friends start CPR." | Insert on CPR (largest figures in the film, still no readable expression) | The friends could be the skeptic or hero side characters with a line | Medium |
| 32.7–36.3 | "An hour by helicopter. No heartbeat the whole way." (0.6 s gap) | Yellow helicopter, side view, static; flat ECG monitor | Time-jump/journey | A new place (good), but a static side view |
| 36.7–41.5 | "Your body is 13.7 degrees. A machine warms your blood slowly." | Monitor "13.7 °C"; figures by the bypass machine; red tubes | **The "aha" slot, and it is EMPTY.** The Leapy-style line would be: "But cold had shut her brain down before it ran out of air, so it was still waiting to be restarted." We give the number but never say WHY it saves her | **HIGHEST content loss.** The viewer gets no payoff for "how is that possible?" |
| 41.9–43.0 then a 1.5 s silence | "Everyone watches the screen." | A wide of watchers, then the monitor | The one silence | After 31 gaps the "special" silence no longer reads as special |
| 44.5–45.2 | "Your heart beats." | Monitor blip, "BEAT" circle, header flips to amber | The turn; OK in concept | Small monitor in a small panel; no reaction faces (Leapy would cut to a close-up of the doctors' faces) |
| 45.6–48.2 | "10 days later, you wake up paralysed." | Ward, "DAY 10", "PARALYSED" pop | The time-jump aftermath; a correct grade change would help (we stay indigo throughout) | A downer beat with no visual change |
| 48.8–52.1 | "Five months later, you're back at the hospital as a doctor." | A tiny figure walking a corridor, "DOCTOR" pop, fade | **Joke/callback close.** Leapy ends on a line of dialogue that recontextualises the setup. We end on a fact. A callback could be planted in the setup (she is a doctor, so her first line at the hospital could be about the machine or the cold) | **HIGH.** No laugh, no quote, so no reason to comment or rewatch |

### Where the viewer most likely leaves (ranked)
1. **0–3 s:** a small diagram on black under a header that repeats the voice; no face. (Leapy: a huge face or fiery action, full screen.)
2. **3–8 s:** setup with no conflict, no prop, no skeptic; four pauses totalling about 1.9 s in 5 s.
3. **17–23 s:** the inside-the-trap moment is shown as a wide diagram, with fragments separated by 0.4–0.7 s holes.
4. **36–43 s:** the mechanism that makes the story amazing is never explained.
5. **48–52 s:** it ends on information, not a payoff line.

---

## 5. Concrete changes for our pipeline (ranked by how much they explain "stale and boring")

1. **Script: rewrite to the formula.** 190–220 words, a hook stated as an action, a skeptic quote by 10 s, a
   "then/but/so" chain, ONE mechanism sentence, and a dialogue callback ending. Test third-person past tense ("Anna" /
   "she") against our second person; this needs the user's approval because it changes a channel rule. Add checks in
   `new_film.py`/`tts_eleven.py`: words ≥ 180, at least 2 quotes, a `{mechanism}` tag present, a `{callback}` tag on the
   last line.
2. **Voice: pace and flow.** Target 215–240 wpm (ElevenLabs speed about 1.1–1.15 plus `max_gap` 0.12 s), and remove the
   written `[x]` pauses except the one before the payoff. Today the 13.3 s of in-between silence, about 25 % of the
   film, is the largest single cause of "stale".
3. **Format: go full-bleed 1080x1920.** Drop the permanent header (or show it for 2 s at most) and fold counters into the
   picture as a single in-world element (a dive watch, the monitor). That gains 3x the picture area.
4. **Shot grammar: change scale on every cut.** Add a `face` close-up camera preset (the head at 40–60 % of the screen
   width) and require it in ≥ 30 % of shots; also over-the-shoulder, a macro insert (the saw blade, the ECG, the ice
   hole) and a POV (the air pocket from Anna's eyes, blurred). Retire the 22-shot single cross-section.
5. **Characters: expression range and colour.** Add sweat/tear drops, gritted teeth, wide pupils, and skin tint per state
   (blue when frozen, pink when warm). Give side characters colour plus silhouette and a quoted line.
6. **Grade per chapter.** Day white-blue → under-ice teal-dark → helicopter night → OR green → morning warm, instead of
   one indigo throughout.
7. **Captions: bigger and outlined.** About 1.8x, white with a dark stroke and shadow, at about 70 % of the height over the
   picture; one key word per line.
8. **Music: a fuller, bass-heavy continuous bed** (pad or low strings plus our pulse, with diegetic texture such as
   water or rotor). Never let the low band drop out between lines; our between-words centroid of 1.65 kHz (the
   marimba/plucks alone) reads as thin and toy-like, against 0.55–0.71 kHz for Leapy.
