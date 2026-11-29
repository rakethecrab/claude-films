# THE HOOK AND THE FIRST 5 SECONDS: references vs ours

Method: frames 0-5 s at 6 fps (contact sheets in `/tmp/claude-0/study/hook/sheet_<name>.jpg`), frame 0 of every video side by side
(`hook/f0_all.jpg`), cut detection on the picture area (30 fps frame differences, `hook/cuts2.py`), frame-to-frame motion,
first-frame luminance/saturation, audio level at 0 s, and the Scribe transcripts (word times).

## 1. Measured table (first 5 s)

| video | first line (voice) | 1st word | words in 0-5 s | cuts/changes in 0-5 s | median motion* | frame 0 |
|---|---|---|---|---|---|---|
| leapy_oven | "The wildfire trapped him, so he crawled inside an oven." | 0.12 | **20** | continuous tracking + 1 cut (3.07) | **8.0** | full-bleed face, sweating, running through fire, orange |
| leapy_beers | "The doctors poured 15 beers into a dying man, and every time he started to sober up, they opened another." | 0.08 | **20** | 3 (1.93, 2.80, 5.20) | **6.2** | full-bleed huge sick green face in a hospital bed |
| tt1 | "You're 16. Mom wants you out of your room until you come out." | 0.10 | 16 | 4 (0.03, 1.17, 2.93, 4.47) | 0.6 | character on bed, big "16" pop at 0.3 s |
| tt2 | "You're 16, and in your house, Christmas presents aren't gifts. They're a deal." | 0.22 | 13 | 3 | 0.6 | character by a Christmas tree |
| tt3 | "The front door. Dad's home, and Mom's already telling him her version." | 0.10 | 12 | 3 | 0.3 | hallway, door, clock |
| tt4 | "Three times tonight, you took the blame for what he did." | 0.62 | 13 | 4 | 0.6 | framed "memory" panel, red dashed arrow already drawn |
| tt5 | "You're 16. Your little brother just snapped your headphones in half, and you're the one who's grounded." | 0.64 | 12 | 4 | 0.5 | character holding the snapped headphones |
| tt6 | "Your dad has never said, 'I'm proud of you.' Not once." | 0.66 | 15 | 2 (0.5, 3.27) | 0.4 | sad face, light under a door |
| **undertheice** | "You're under the ice, and your heart has stopped." | 0.24 | **11** | 2 (1.40 re-frame, 2.97 new place) | 0.4 | tiny figure lying flat, eyes closed, under a dark mound |
| **air-pocket** | "The sea floor, 30 meters down, and you're breathing. How?" | 0.22 | **11** | 4 (0.93, 2.10, 3.37, 4.43) | 0.1 | head above water, small |
| **the-mailbox** | "200,000 miles from Earth, your air is turning to poison, and the fix is made of tape." | 0.24 | **13** | 2 (2.27, 4.53) | 0.2 | spaceship, NO character for 2.3 s |

*mean abs. frame difference on the picture, 0-255 scale.

Other numbers:
- Longest silence inside the first 5 s: leapy 0.26-0.38 s; tt 0.32-0.68 s; **ours 0.48 / 0.92 ("How?") / 0.88 ("poison,") s**.
- Audio at 0 s: every video (ours too) has sound from frame 0 and a voice by 0.1-0.66 s. Not a difference.
- Frame 0 as a thumbnail: leapy is full-bleed (0 % black, mean luminance 127-137 of 255, oven saturation 185); tt and ours are
  ~65 % black letterbox (luminance 32-44). In the letterbox format the picture is only ~1/3 of the screen, so what is IN it
  has to be big and readable.

## 2. What the references do that we don't

### A. The first line is a PARADOX with an ACTION; ours is a STATE (biggest factor)
- leapy: the hook sentence contains **the danger + the absurd thing someone did about it** ("trapped... so he crawled inside an
  OVEN"; "dying man... they poured 15 BEERS into him... and kept opening another"). The brain asks "why would that work?" and
  needs the rest of the video to answer. The payoff is promised, not given.
- tt: **"You're 16." + an injustice** the viewer has lived ("you're the one who's grounded", "never said I'm proud of you. Not
  once."). The gap is emotional: "how does this end / is it fair?".
- Ours: undertheice = "You're under the ice, and your heart has stopped." A state. The obvious reading is "she died"; there is
  no strange action, no question, and the astonishing facts (80 minutes, 13.7 degrees, back at work as a doctor) are NOT in the
  voice line. air-pocket is our best hook ("and you're breathing. How?"): it has the paradox. the-mailbox has a paradox ("the fix
  is made of tape") but buries it after 4.7 s, behind a number read out as "Two hundred thousand" (1.4 s of speech for one
  number) and a 0.88 s pause.
- Then we leave the danger at 3.0 s for "Norway, 1999." Leapy also flashes back at ~3 s, but only after the paradox has been
  planted; a date and a country carry no curiosity.

### B. Every word is illustrated, in motion; our first shot is a still tableau
- leapy_oven 0-3 s: man runs through flames (embers, tracking camera) on "wildfire", stumbles on "trapped him", dives head-first
  into the oven on "crawled inside", camera pushes on the oven on "oven". Motion 8.0 vs our 0.1-0.4 (20-80x).
- leapy_beers: extreme close-up of the patient's face (0-1.9 s) -> gurney flies down the corridor with three panicked doctors
  -> through the doors -> a doctor pouring a bottle into his mouth on "sober up". 3 places in 5 s, every noun shown.
- tt (calm camera like ours) still changes the picture on almost every phrase: "16" pop on "16", Mom walks in on "Mom", the
  headline pop "OUT OF YOUR ROOM...", the character walks out on "you come out". 3-4 changes in 5 s, each tied to a word.
- Ours undertheice: 0-1.4 s wide, 1.4-3.0 s the SAME picture closer (nothing happens on "heart has stopped" except a red pop
  "STOPPED"; no flatline, no ECG, no friends reacting), 3.0-5.0 s three skiers standing in a row + "1999". The hook sentence
  gets no action at all.

### C. The hero's FACE and emotion are not readable at frame 0
- leapy: face fills 50-70 % of the frame, extreme expression (sweat drop, gritted teeth; green sick face, mouth open).
- tt: the character is mid-size, centred, with readable worried/sad eyes and brows; a story prop in hand (snapped headphones).
- Ours undertheice: Anna is ~25 % of the panel width, lying horizontal, eyes closed, calm. On a phone (picture 1080x608) she reads
  as a sleeping white bar under a translucent dome; the "ice" is not legible as ice. The rescuers are small, top-left, half cut.
  the-mailbox has no character for the first 2.3 s; air-pocket's face is ~40 px on the phone.

### D. Our three text layers say the SAME thing three or four times
- undertheice frame 0: header "80 MIN UNDER ICE. / HEART STOPPED." + counters "MIN UNDER ICE: 80 / HEART: STOPPED" + voice "under
  the ice... heart has stopped" + pop "STOPPED". air-pocket: "SUNK 30 METERS DOWN" + "DEPTH: 30 M" + voice "30 meters down" +
  pop "30M" (4x). the-mailbox: "YOUR AIR IS POISON" + "CO2: DANGER" + voice "turning to poison" + pop "POISON".
- tt header is a **quoted line of dialogue + an ironic answer** ("MOM: 'COME OUT OF YOUR ROOM!' / YOU COME OUT: 'OH GOOD.
  DISHES.'", "'I'M PROUD OF YOU.' / TIMES HE SAID IT: 0"). It is a joke/sting with a character's voice, i.e. NEW information the
  narration doesn't say; it is readable before you hear a word. Their counters are emotional and ironic ("TIMES SHE SAID HI: 0"),
  ours are clinical measurements ("BODY TEMP: ?"). Redundancy = the viewer gets everything in 1 s and has nothing left to wait for.
- Leapy has no header at all; the one caption line (yellow keyword) is the only text.

### E. Pace of the first 5 s
- Words in 0-5 s: leapy 20, tt 12-16, ours 11-13. Our hook is ~40 % slower than leapy and leaves 0.5-0.9 s pauses inside the
  first 5 s, before anything has been earned. (The written pause belongs before the payoff, not in the hook.)
- Captions spell numbers as words ("nineteen ninety-nine", "Two hundred thousand") because the script spells them for TTS; a
  digit pop then duplicates it. Leapy shows "fifteen beers" too, but ours costs 1.4 s of screen for one number.

## 3. What is NOT the problem
- Sound at 0 s (all start with sound and voice by < 0.7 s), first-word timing (ours 0.22-0.24 s, fine), letterbox format itself
  (tt uses the same and is equally dark), and camera motion vs tt (tt is as still as us; it compensates with word-synced changes
  and emotional writing).

## 4. Fixes (ranked)
1. **Rewrite every hook as "danger + the absurd/impossible thing that happened"**, with the most astonishing number in the VOICE,
   in one sentence of ≤ 3 s, before any date/place. Pattern: "[worst state], and [impossible outcome/strange action]." e.g. for
   UNDER THE ICE (facts already in our script): "Your heart stopped. For hours. And you walk back into the hospital, as its
   doctor." or "Eighty minutes under ice. Heart stopped. You'll live." Add a `hook_check` in `new_film.py`/`tts_eleven.py`: first
   sentence ≤ 3 s, must contain a number or a "but/so/and still" turn, no written pause before 5 s.
2. **Act the hook line**: the first 3 s must show an action that matches the words (fall through the ice, the friends pulling on
   the skis, an ECG going flat on "stopped"), not a tableau. Rule: one visual change per spoken phrase in 0-5 s (target 3-4),
   at least one moving character from frame 0.
3. **Frame 0 = the hero's face, big, with a strong emotion** (eyes open, brows up, mouth open; face ≥ 30 % of panel height),
   plus the one story prop. Ban horizontal/eyes-closed heroes and character-less establishing shots in the first 2 s. Check with
   `review.py --at 0` scaled to phone size.
4. **Make the header carry NEW information** instead of repeating the voice: a quote/sting or ironic contrast (e.g. "THEY CALLED
   IT. / SHE DIDN'T STAY DEAD." or a counter-joke like "HEARTBEATS: 0 / SHIFTS MISSED: 0"). Remove a counter or pop that repeats
   the header at frame 0; let counters reveal later facts (the "?" values) instead.
5. **Hook pace**: target ≥ 16 words in the first 5 s, max gap 0.35 s; keep the date/place line to ≤ 1 s ("Norway, '99.") and
   write numbers as digits in captions (separate caption text from TTS spelling in the script, e.g. `{1999|nineteen ninety-nine}`).
