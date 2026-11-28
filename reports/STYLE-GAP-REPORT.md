# Why our films look cheap: reference study

Five analysis agents studied your 5 reference videos frame by frame and sample by sample, and measured our latest film ROPE the same way. This is the summary. The full reports, with every number and a code recipe, are in `reports/reference-study/` (characters, composition, motion, sound, voice, plus transcripts).

Loudness is **not** the problem: all 5 references and ours sit at about -14 LUFS. Everything else differs.

---

## 1. Format and layout: the biggest single difference
| | References | Ours |
|---|---|---|
| Frame | **Vertical 1080x1920**, the same layout the whole video | Horizontal 1920x1080 |
| Picture | An exact **16:9 panel** (1080x608) in the middle, on pure black, with no border. The bottom edge fades to black. | Full frame plus thin letterbox bars |
| Above the picture | A **static 2-3 line header in a bold monospace font** (DejaVu Sans Mono Bold, all caps). It holds the setup and the punchline, in grey, cream and coral. **This is the hook.** | Nothing |
| Below the picture | **Live counters in mono caps** ("TIMES YOU CAME OUT: 1") or "PART 2" | Day counter and labels in rounded pills, inside the picture |

## 2. Characters and drawing
| | References | Ours |
|---|---|---|
| Body | Solid **round-capped tubes**: limbs about 8% of body height, head about 1/5 of the height, a torso that bends with the pose | 7 px stick limbs (3x thinner), a big head (30% of the height), a stiff box torso |
| Colour | **One pale material for everyone**: front `#F2F3F7`, back limbs `#CFCFD8`, no outlines | Beige head, coloured jacket, slate legs, black boots, cream hand dots. The dark legs vanish on the dark background. |
| Glow | A soft **white halo around every figure** (15-20 px) | None, with hard edges |
| Faces | **Oval eyes with a white highlight**, curved brows | Small black dots, straight bars |
| Poses | **Expressive acting**: S-curve spine, weight on one leg, pointing, hands to face, kneeling, slumping | Stiff, arms hanging |
| Telling characters apart | Silhouette: hair, accessories (red headphones), size for kids | Jacket colour |
| Props | Flat, clean shapes with **light edge lines**, low contrast against the wall, 6-10 objects per frame, 1-2 bright "hero" props | Dark, wobbly grey outlines and high-contrast ice everywhere |

## 3. Light and colour
- **Their picture is about twice as bright** (median brightness 0.40 vs our 0.20). Their darkest tone is about `#1A2238` (mid indigo); **48% of our pixels are near-black**.
- **The brightness order is the reverse of ours.** Theirs: mid-navy background, quiet props, and **the characters are the brightest thing on screen**. Ours: black sky, bright saturated ice and snow, characters in the middle.
- They use a strong **radial vignette** (edges about 55% as bright as the centre); ours is almost flat.
- Their palette is restricted: desaturated indigo sets, white figures, **one warm practical light**, and accents only in coral `#FB5D4A` and amber `#F5CE7F`.

## 4. Motion and editing
| | References | Ours |
|---|---|---|
| Cuts | **A hard cut every 1.4-2.0 s** (27-37 per video), and about **85% land on a sentence end**. Mostly they reframe the same set: wide, medium, close. | About 3.4 s per shot, some 6-7 s, and cuts not tied to sentences |
| Camera | **Every shot "lands"**: it starts about 4% zoomed in and settles out in 0.4 s, **then is locked**. 14-24% of frames are completely still. | The camera never rests: long glides, a constant creep, falling snow. 94% of frames move. |
| Frame rate | **60 fps**: gestures snap in about 0.15 s, then hold 0.5-1 s | 30 fps, with slow, floaty moves |
| Text | **Captions build word by word**, each word about 2 frames before it's spoken, plus a **big coral or amber keyword** that blurs in about every 5 s, timed with a gesture | No captions (as your rules said) |
| Transitions | Hard cuts, plus 1-3 motivated moves (a blurred slide into the next room) | Dips to black, white flashes |
| Opening | A **lit scene and a word on screen by 0.3 s** | 3.3 s of near-black |
| Ending | **Ends on the last word, and loops** back to the first frame | A 12 s silent title card |

## 5. Sound and music
- **Our background is 10-12 dB too loud.** Their music sits 15-19 LU under the voice; ours is 7 LU under. When their narrator pauses, the mix drops 13-18 dB; ours barely drops, because of the wind, drones, reverbs and effects.
- **Different kind of music.** Theirs is **one steady, upbeat track for the whole video**: about 110 BPM, major key, plucked or mallet notes with a soft bass, no ducking, never stopping. Ours is slow pads, drones, timpani and dramatic silences.
- **Far fewer effects.** They use **2-9 effects per minute**: bright "air" whooshes on camera moves and cuts, and tiny ticks on counters; most text pops are silent. Ours has 51 per minute, mostly in the same frequency range as the voice. They also have **no ambience bed** (we have constant wind).
- The voice is **dry, close and clean, with no reverb**. Theirs is nearly **mono**; ours is wide and roomy.

## 6. Narrator and script
- **Voice:** a young, wry, conversational American man (median pitch about 167 Hz, a 14-semitone range). He also "performs" other characters' lines by jumping up in pitch. **Most likely expressive ElevenLabs-class AI**, not a human.
- **Ours sounds robotic because:**
  - It's monotone: 117 Hz with a 9-semitone range.
  - **Every sentence ends with a full stop in the voice**, because we generate one sentence at a time.
  - It's **too slow**: 2.9 vs 3.6 syllables per second.
  - It has **dead air**: pauses up to 2 s, and a 15 s silent ending.
  - It's boomy and roomy: about +12 dB at 100 Hz, plus reverb.
- **Their scripts are built differently:**
  - Very short fragments, with a median sentence of **4 words**, at 160-185 words per minute.
  - **Questions and quoted dialogue** ("Oh good. Dishes.").
  - A **clock or counter beat every 5-15 s** ("Six forty." "Seven.") that runs the whole video.
  - **Second person** ("You're 16…"), like ours.
  - They end on a **cliffhanger, or a loop into "Part 2"**.

---

## Top 15 changes, ranked by impact
1. **Switch to the vertical layout**: a 16:9 story panel in the middle, a mono setup/punchline header above it, and mono counters below it.
2. **Rebuild the stickman**: a thick tube body, one pale material, a soft white glow, better eyes, an expressive pose library. Characters are told apart by silhouette and accessories.
3. **Lift the light**: mid-indigo backgrounds instead of black, characters brightest, a vignette, one warm practical light, and quieter props with light edges.
4. **Cut on every sentence** (shots of about 1.6-2 s), with a 4% settle on each cut, then a locked camera. No constant creep or glides.
5. **Word-by-word captions plus big keyword pops** (Inter-style heavy font, coral or amber glow) synced to the voice.
6. **Turn the background down 10-12 dB**, delete the wind bed, and make the voice dry and EQ'd.
7. **Replace the score** with one steady, upbeat 110 BPM pluck/marimba groove from start to finish.
8. **Cut the effects to under 10 per minute**: air whooshes on moves, ticks on counters.
9. **Fix the narrator**: switch to am_fenrir (or a fenrir/eric blend), generate whole lines at once (not sentence by sentence), speed 1.1-1.15, pauses capped at 0.6 s, no dead air.
10. **Rewrite scripts as fragments**: 4-word sentences, questions, quoted dialogue, a clock or counter spine, 160-185 words per minute.
11. **Render at 60 fps**: gestures snap, then hold.
12. **Open hot**: a lit scene and a word on screen by 0.3 s. No dark cold open.
13. **End on the last word and loop**: drop the 12 s title card; end on a cliffhanger or "Part 2".
14. **No dips to black or white flashes**: hard cuts plus 1-3 motivated camera moves per film.
15. **Prop restraint**: clean shapes, light edge lines, no per-frame wobble, 1-2 hero props per shot.

## These contradict your current rules, so they're your call
- **Vertical vs horizontal**: your rules say 1920x1080.
- **No subtitles**: the references rely heavily on header text, captions and keyword pops.
- **Very dark backgrounds and the snow floor line**: the references are mid-key indigo.
- **Telling characters apart by jacket colour, and 7 px limbs**: the references use one pale body plus silhouette.
- **The 12 s title card**: the references end on the last word.
- **Comic Neue font and pill labels**: the references use a mono header and a heavy sans for keywords.
- **Wobbly grey outlines on props**: the references use clean shapes with light edges.

One option is to adopt the references' **format, pacing, light, sound and voice rules**, but keep **our own identity**: our own characters (pale stickmen with our own accessories), our own subjects (true survival stories), our own colours and our own header wording. That avoids copying the creator while reaching their level.
