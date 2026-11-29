# Editing rhythm and visual variety: references vs ours

Method: per-frame mean absolute difference on the picture area (tt and ours: the 16:9 panel only, y 645-1250; leapy: the full frame), downscaled to 96 px wide. Local peaks went into contact sheets (before/after frame for each one) and every sheet was checked by eye. Accepted thresholds: tt d>=10, leapy d>=20, ours d>=8. Text pops, captions and counter ticks stay below those levels. Estimated error is about ±2 cuts per film. Files are in `/tmp/claude-0/study/editing/` (`sheet_<name>.jpg`, `stats.json`, `shotstats.json`, scripts in `scripts/`).

## 1. Raw numbers

| film | cuts | cuts/min | median shot | p10-p90 | longest | shots >3 s | CV of shot length | in-shot motion* |
|---|---|---|---|---|---|---|---|---|
| tt1 | 35 | 35.0 | 1.41 | 0.93-2.89 | 4.9 | 6 % | 0.53 | 0.20 |
| tt2 | 39 | 27.3 | 1.96 | 1.03-3.45 | 3.9 | 28 % | 0.45 | 0.23 |
| tt3 | 28 | 27.3 | 1.58 | 0.83-3.80 | 7.2 | 24 % | 0.70 | 0.19 |
| tt4 | 29 | 28.5 | 1.91 | 1.19-3.38 | 4.0 | 17 % | 0.42 | 0.24 |
| tt5 | 37 | 30.7 | 1.67 | 0.88-3.29 | 4.6 | 16 % | 0.53 | 0.28 |
| tt6 | 31 | 30.2 | 1.86 | 0.98-2.77 | 3.4 | 9 % | 0.39 | 0.26 |
| leapy_oven | 24 | 25.1 | 2.17 | 1.31-3.21 | 3.9 | 24 % | 0.34 | **3.16** |
| leapy_beers | 20 | 22.7 | 1.93 | 0.87-4.60 | **9.6** | 19 % | 0.78 | **2.05** |
| **undertheice** | 37 | **41.7** | 1.34 | 0.77-1.99 | 2.7 | **0 %** | **0.33** | 0.24 |
| **air-pocket** | 38 | **39.2** | 1.42 | 0.93-1.99 | 3.1 | 5 % | 0.37 | **0.05** |
| **the-mailbox** | 30 | 30.5 | 2.02 | 1.12-2.65 | 3.5 | 3 % | 0.36 | **0.06** |

*\*In-shot motion is the median frame difference inside shots, normalised to 60 fps. Caption changes are included, so it is a proxy for "how much the picture moves between cuts".*

**Reading:**
- **We do not cut too slowly. We cut more than the references.** UNDER THE ICE runs at 41.7 cuts/min, against 27-35 for tt and 23-25 for leapy. Our "27 cuts/min" rule is already exceeded.
- **Our rhythm is a metronome.** Our shots all fall between 0.8 and 2.0 s (CV 0.33-0.37, and 0 % of UNDER THE ICE's shots are longer than 3 s). The references swing between 0.5 s bursts and 3.5-9.6 s holds (CV 0.42-0.78, with 9-28 % of shots longer than 3 s). An even pulse of cuts every ~1.4 s gets tuned out like a ticking clock. Contrast in rhythm is what makes the reference cuts register.
- **Leapy's shots move inside themselves; ours (and tt's) do not.** Leapy's in-shot motion is 8-60x ours, because its camera is a real 3D dolly. leapy_oven opens with a tracking shot behind the running man that whips down into the oven and pulls back out (0-3 s, no cut). leapy_beers ends on a 9.6 s continuous push-in from a wide of the ward to a close-up of the grinning patient. Leapy therefore needs fewer cuts. tt's camera is as static as ours (0.19-0.28), so tt gets its life from what is in the frame changing (see section 3).
- AIR POCKET and THE MAILBOX have almost no in-shot motion at all (0.05-0.06): those frames are effectively stills between cuts.

## 2. Alignment of cuts with words, sentences and beats

- **Words:** every film, ours included, puts the cut a median of 0.12-0.21 s before the next spoken word onset (ours: -0.14 to -0.18 s). Same craft, no gap here.
- **Sentences:** tt cuts land on a sentence boundary 75-93 % of the time (~1.0 cut per sentence; tt4 is the exception at 52 %, with lists cut item by item). Leapy cuts on ~65 % sentence boundaries and ~35 % mid-sentence, at commas and clause breaks (1.1-1.3 cuts per sentence). Ours: 1.8-2.0 cuts per *punctuated* sentence, about 45 % mid-sentence. Scribe merges some of our fragments with commas, so part of that comes from punctuation, but the `insert:` cuts genuinely split our lines. The cut is not out of sync with the voice. What hurts is that a cut that doesn't come with a new thought gives no "new information" signal.
- **Music beats:** beats were tracked from the full mix's onset envelope (voice-dominated, so treat this as rough). The share of cuts within ±60 ms of a beat is at chance level for everyone: refs 7-32 % against 16-26 % chance, ours 16-27 % against 19-21 % chance. **Neither the references nor we cut on the beat**, so this is not a reason for the difference.

## 3. Visual variety (what each cut shows)

**Novelty per cut.** For each shot I took a 16x9 thumbnail and measured its distance to the most similar earlier shot in the same film. "Seen before" means distance < 18 (a shot that looks like one already shown):

| film | median novelty | shots that repeat an earlier picture |
|---|---|---|
| leapy_oven / beers | 29.1 / 33.1 | **8 % / 5 %** |
| tt1-tt6 | 17.9-24.4 | 19-51 % (median ~30 %) |
| undertheice | 21.9 | 35 % |
| the-mailbox | 17.9 | 50 % |
| **air-pocket** | **12.8** | **79 %** |

Leapy practically never shows the same picture twice. AIR POCKET re-shows the same corner (cabin ceiling, sink, Pip's teal head in the water) for ~15 consecutive shots between 19 s and 38 s. Each one is "a new cut", but the viewer sees the same image again and again.

**Locations per film** (counted from the contact sheets):
- tt1: ~8. Bedroom, door/hall, clock insert (recurring as a time stamp: 6:40, 7:30, 8:00, 9:30), kitchen, couch room, dining table, a crowd-statistic void, a mood-graph void.
- tt5: ~8. Blue bedroom, **orange** neighbour bedroom, house exteriors side by side, a "study" paper insert, an abstract stats stage, a dollhouse cross-section of the house, split-screen panels that build up, the staircase.
- leapy_oven: ~7, in 3 lighting worlds (green day → orange firestorm → grey ash). Yard/oven, fence/neighbour, street of fleeing cars, garden hose, burning driveway, inside the oven (POV through the door slot), ash aftermath.
- leapy_beers: 5 places (corridor, ward, clock insert, kiosk window at night, ICU door), but every ward shot has a new angle or scale.
- **undertheice: 5 sets, but the "stream" set takes 20 of 32 lines (63 %), including 20 of the first 24 shots.** It is always the same side-on cross-section with the same horizon line and the same blue.
- **air-pocket: ~4 (sea surface, boat exterior, cabin, rescue), with the cabin taking ~60 % of the runtime.**
- **the-mailbox: ~6, but the CO2 gauge is shown 4 times in near-identical framing**, and many shots are object-only (gauge, filter, tape) with no character in them.

**Shot scale and angle (counted by eye on the cut sheets).**
- leapy_oven: ~40 % close or extreme close-ups, where a face fills 40-70 % of the frame height. It also uses low angles, over-the-shoulder shots, POV from inside the oven, foreground objects for depth, and inserts (pots, truck wheel, clock). The sequence typically goes wide → ECU face → insert → new place.
- tt: mostly mediums, plus dialogue cut as shot / reverse-shot with big close-ups (a face ~40 % of the panel height: the dinner table, the sister), recurring clock inserts, abstract infographic stages and split screens. Colour codes the location (cold blue home vs warm orange neighbour). tt is flat 2D like us, but it varies **scale and world** (room vs data void vs split screen), not just zoom.
- **Ours:** ~13 % close-ups (UNDER THE ICE: the hook close-up, the skis, the saw, the CPR), ~15 % monitor/gauge inserts, and the rest side-on wides or mediums with the **same camera height, the same lateral angle and the same horizon line**. Our "re-frames" are zooms into the same orthographic diorama, so wide → close reads as "the same picture, bigger". We never use low or high angles, POV, over-the-shoulder, foreground depth, abstract or infographic stages, split screens or a change of colour world inside a location.

## 4. Transitions

- References: almost only hard cuts. tt adds a few motion-blurred "whoosh" moments *inside* shots (figures blur in, "FEWER FIGHTS" in tt5 at 39.6 s) and panels that build up into split screens. Leapy puts its whip-pans and dolly moves inside shots (oven opening, 0.8-1.0 s) rather than on the cut.
- Ours: hard cuts too, which is fine. The gap is not the transitions themselves but the lack of in-shot travel.

## 5. Pacing curve (cuts per 10 s)

- tt1: 6, 9, 8, 5, 3, 4. Fast early, then it **slows** for the reflective payoff.
- tt3: 5, 5, 2, 3, 6, 6, 1. A slow middle, then a fast end.
- leapy_oven: 4, 4, 5, 4, 4, 3, roughly flat. leapy_beers: 5, 3, 7, 4, 1, 0: a burst at 20-30 s (the drinking montage, 0.4-1.0 s shots), then **one 9.6 s held push-in for the payoff**.
- undertheice: 6, 8, 8, 8, 6, 1. air-pocket: 7, 7, 7, 8, 5, 4. the-mailbox: 5, 5, 5, 5, 7, 3.

The references don't simply "accelerate at the climax". They make **contrast**: a burst of short shots for a montage or action, then a held shot for the emotional beat or payoff. Ours is a flat high plateau. With no held shot, nothing feels important, and with no burst, nothing feels fast.

## 6. Ranked conclusions and fixes

1. **Same picture again and again** (the biggest cause). AIR POCKET re-shows a previous picture in 79 % of its shots, UNDER THE ICE puts 63 % of its lines in one set, and THE MAILBOX shows the gauge 4 times. The references sit at 5-8 % (leapy) and ~30 % (tt).
   *Fix:* a timeline lint in `src/shared/v3/timeline.ts`/`review.py` that fails when more than 4 consecutive shots use the same set *and* the same camera height and scale class, or when a camera repeats one used before within ±10 % zoom and ±100 px. Plan 7-8 "places" per film, counting sub-places (under the ice, the surface, the waterfall top, inside the heli, the monitor face, a data stage), and give each act its own colour or light world.
2. **One camera angle: a side-on orthographic diorama.** We have no low angle, POV, over-the-shoulder, foreground depth or extreme close-up. Leapy is ~40 % close-ups with constant angle changes.
   *Fix:* add 3 reusable shot types to the sets: (a) an ECU face card, where the head fills ~60 % of the panel (Figure at scale ~4 with a simple background), used on every emotional line; (b) a foreground-occluder framing (an ice edge or door frame in the foreground at 1.3x parallax); (c) a top-down or POV variant per set (looking up through the ice hole, looking down into the water). Require one ECU about every 4th shot.
3. **Metronomic shot lengths:** CV 0.33 and 0 % of shots over 3 s, against CV 0.4-0.8 and 10-28 % over 3 s in the references.
   *Fix:* stop splitting every sentence with `insert:`. Let 1 shot in 5 hold 3-5 s while something happens inside it (a story move, an action), and make 1-2 montage bursts of 0.4-0.8 s shots (falling, sawing, the minutes going by). Add a check that requires shot-length CV ≥ 0.45 and at least 2 shots of 3 s or more. The payoff should be one held shot with a slow push-in (leapy_beers: 9.6 s).
4. **Frozen frames between cuts** (AIR POCKET and THE MAILBOX in-shot motion is 0.05, against 2-3 for leapy).
   *Fix:* every shot of 2 s or more needs one visible in-shot change: a character gesture, an object entering, or a 0.5-1 s camera travel (`to:`) with parallax layers. Allow in-shot whip-follows (as in leapy_oven's opening) instead of extra cuts.
5. **Cuts that don't carry a new thought** (~45 % of our cuts fall mid-sentence, through `insert:`, while tt is about 1 cut per sentence at sentence boundaries).
   *Fix:* cut mid-sentence only when the new shot shows the noun being spoken (an insert of the skis on "skis"). Otherwise keep the shot and move inside it.
6. Not a cause: cutting on the music beat (nobody does it) and transition style (everyone uses hard cuts).
