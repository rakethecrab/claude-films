# Characters: design and acting (reference vs ours)

Evidence files: /tmp/claude-0/study/characters/ (contact sheets `sheet_*.jpg` at 0.5 fps, 10-s windows `win_*.jpg` at 3 fps,
full-res panel crops `grid_tt.jpg` / `grid_uti.jpg`, frame sequences `seq_*.jpg` at 6 fps, mouth checks `lip_*.jpg` at 10 fps).

## 0. The honest headline
- The **TikTok channel (tt1..tt6) uses almost exactly our character system**: pale glowing white tube figures, round head,
  dot eyes, line brows, line mouth, indigo night interiors. So our figure *design* is not the core problem vs tt.
  What tt does differently is **how big the faces are, how often they change, and how clearly each person differs**.
- **leapy** (closest genre) is a different school: Cyanide-and-Happiness-style big-head cartoon people pasted into
  3D-rendered sets, with **huge, exaggerated faces in close-up**, cartoon effect marks (sweat drops, tears, blush, teeth),
  and an expression swap roughly every second.
- Ours: tiny faces, one expression ("worried"), poses held for whole shots, the narrated action often not animated.

## 1. Measurements

| | tt (tt1/tt3) | leapy (oven/beers) | ours (undertheice, mailbox) |
|---|---|---|---|
| Expression/pose changes per 10 s (manual count, 3 fps windows) | ~7 (tt1 16-26 s) | ~9 (oven 10-20 s), ~12+ (beers 14-24 s) | ~4-5 (uti 24-34 s), ~1-2 (mailbox 20-30 s) |
| Head size on the phone, typical wide | ~6 % of screen width (~65 px) | wides tiny, but **~half the shots are face close-ups** with the head 40-95 % of screen width | ~4-5 % (~45-55 px); eyes ~5-8 px tall |
| Head size, closest shot | ~10-15 % (~110-160 px, e.g. "I just" kid, "that chair" mom) | 50-95 % ("he could" eyes fill the frame) | ~9 % (skis insert); Pip's face never larger |
| Shots where a face is readable (sheet tiles, 2 s apart) | ~40 % | ~65 % (beers ~95 %) | ~25 %; Pip's own face readable in only a few |
| Distinct expressions in the film | ~8 (angry V-brows, frown, smirk, side-eye, sad, neutral, eyes-closed, surprised) | 12+ (laugh with tongue, smug, determined, grimace with teeth, wide-eyed shock, angry shout, sweat-drop panic, tears, drunk bliss, eyes-closed smile, pursed lips) | ~3: worried (brow 5-9, mouth -0.3..-0.5 in 25 of 28 face settings in `sets.tsx`), eyes-closed, small smile at the end |
| Silhouette identity | hair shapes with a thin white outline (long hair, bun, short crop), beard, glasses, tie/shirt stripe, red headphones, kids visibly smaller | different head shapes, hair, moustaches, hats, coloured clothes, body sizes | **same body, same height for all**; only a hat colour differs (red/green goggles, amber caps) — at wide size the friends and rescuers read as clones |
| Characters per scene | 1-3, staged as a relationship (mom points at dad, kid between) | 2-5, all reacting at once (beers: 4 staff each with a different face) | 2-4, but tiny and mostly side by side doing the same thing |
| Mouth while talking | small open/close on dialogue only ("Put that thing away", mom opens on "away") | **no lip-sync**: the mouth is a held *pose* (teeth grimace held ~1 s, then swap to open shout) | none; mouths are set once per shot |
| Secondary motion | little (blinks, eye looks) | props/FX carry it (hose spray, fire, smoke, beer pouring, smear-blur on a fast arm swing) | waterfall/snow only; hats, pompom, goggles never move |
| Squash/stretch | none | small smears on fast gestures | none (breathing removed on request) |

## 2. What I saw, concretely
- **leapy oven 10-20 s**: laugh (tongue out) → Dale stands → head tilts up to the red sky → close-up, stern
  determined brows → profile, arm thrust out with the hose → wide spray → neighbour grimace with teeth →
  wide-eyed "yelled" → angry shout + arm wave. Every 0.7-1.5 s the face or body says something new, and it is the
  *emotion of the line*, not illustration of the noun.
- **leapy beers 14-24 s**: the nurse alone has 5 faces in 4 s (furious, pointing, gritted teeth, talking, "drunk?" O-mouth);
  the doctor answers with a grin while the nurse grits — **two different emotions in one frame** = conflict = interest.
  Background characters react too (sweat drop on the blonde nurse, eyes-closed bliss on Boris).
- **tt1/tt3**: poses are held (mom points for ~2 s, seq_tt3) but the face reads clearly (angry V brows vs a smirking kid in
  "that chair"), and the shot is a **two-shot with a power relation** (adult towering over kid). The listening kid on
  the stairs (tt3, 6 fps) holds still but the camera is close enough that the sad brows carry the beat.
- **Ours, undertheice 14-18 s** (seq_uti): "Your friends grab your skis… pull you out" — the two friends hold the
  *identical* kneeling pose for 4 s, same worried faces; nothing is pulled; then Pip lies rigid as a straight tube with
  his face turned to the ceiling behind the beanie. The cold open's hero has **no readable face**. CPR (34 s) is one frozen
  pose with a pop word "CPR" instead of compressions. Mailbox 20-30 s: three figures stand with the same worried face for 10 s.

## 3. Why ours feel lifeless (ranked)
1. **The faces are too small to act.** Eyes ~5-8 px and a 12-px mouth on a phone cannot carry emotion; the viewer sees
   glowing shapes, not people. tt keeps heads 2-3x larger; leapy puts half its shots on faces.
2. **One emotion for the whole film.** "Worried" brows on everyone in every shot = no emotional curve; nothing to read
   on a cut. References swap expression on the stressed word, and pair contrasting emotions in one frame.
3. **The narrated verb is not animated.** Grab, pull, saw, CPR, carry are shown as held end-poses. A still figure under a
   verb reads as a slideshow.
4. **Clones.** Same height, same body, only a cap colour: we can't tell who is who, so there is no relationship to watch.
5. **The hero's face is hidden** in the key shots (lying, under ice, helmet/beanie toward camera).
6. **Zero secondary motion and no settle.** After removing breathing, nothing moves between gestures; the pompom, hood,
   goggles strap never lag; gestures snap with no anticipation/overshoot, so even the changes feel mechanical.

## 4. Concrete changes

### Figure.tsx
- **Expression presets** (`face: "worry" | "panic" | "grit" | "shock" | "determined" | "sob" | "relief" | "laugh" | "smirk" | "angry" | "dazed" | "eyesShut"`)
  that set brows/eyes/mouth together, plus new parts the current face can't draw:
  - **teeth grimace** (rounded rect mouth, white, 3-4 tooth lines) — leapy's main stress face;
  - **shock eyes**: bigger white sclera ellipse with small pupils (pin-prick) instead of the solid ink oval;
  - **squint/closed arcs** (`^ ^` for laugh/relief, `- -` for pain);
  - **V-brows** with a stronger angle range (currently `brow*0.9` degrees caps out too soft) and asymmetric brows (one up = doubt);
  - **effect glyphs**: sweat drop, tear streak, shiver lines, breath puff (cold), small blush — pale tones so the figure stays the brightest thing.
- **`faceScale`** (1 → 1.35) and a larger eye (`rx 0.062D → 0.08D`) for close-ups; keep the 3/4 offset.
- **Face timeline per Spec**: `faces: [[0, "worry"], [0.6, "shock"]]` (seconds into the shot, or `"@word"`), swapping in
  2 frames (pose-to-pose, no tween) like leapy.
- **Silhouette variety**: `height` (0.8 kid … 1.1 big), optional **hair/beard shapes** with the thin light outline tt uses,
  and an optional **garment layer** in the accessory colour (vest/jacket over the torso, rescue-orange jacket, doctor's coat
  outline, a scarf) so identity reads at wide size. Keep the body pale; the garment is the "accessory" grown bigger.
- **Secondary motion as springs, not loops**: pompom, hood string, scarf end, cap brim, goggles strap follow the head with a
  damped spring (lag ~4 frames, overshoot ~10 %, settle in ~0.4 s). Only moves when the body moves, so it never "breathes".
- **Gesture easing**: anticipation 3-4 frames opposite → snap ~0.15 s → 10 % overshoot → settle; optional 1-frame
  torso squash 0.94/stretch 1.05 on hits (grab, impact, gasp). Smear (directional blur on a fast arm) for swings.
- **Action cycles** built in: `cycle: "cpr" | "saw" | "pull" | "dig" | "shiver"` (CPR at 100-120/min = 0.5 s period, arms
  locked, torso pumping; sawing back-and-forth; pulling with a lean-back step).

### Acting rules (CLAUDE.md)
- **≥ 1 expression or pose change per shot ≥ 1.2 s; target 7-10 changes per 10 s** across the frame (tt ~7, leapy ~9-12).
  Change on the stressed/coloured word.
- **Face close-ups ≥ 30 % of shots**, head ≥ 160 px on the phone (≥ ~15 % of screen width); the hero's face readable at
  least every ~5 s, and **always readable in the cold open**. Never stage the hero's key moment with the face away or behind
  an accessory (rotate the head toward camera, use a 3/4 view even lying down).
- **Contrast in the frame**: when 2+ characters share a shot, give them different emotions (panic vs determined, rescuer
  grit vs victim dazed). No two identical poses side by side.
- **If the narration says a verb, the verb happens on screen** (grab → the hand closes, pull → the body slides out,
  CPR → compressions). Pop words never replace the action.
- **Emotional curve**: script each film's faces like the music — calm/cocky in setup, shock at the hit, grit/panic in the
  ordeal, dazed at the low point, relief/laugh at the payoff. Worry is one beat, not the default.
- Allow reaction glyphs (sweat, tears, breath puffs in the cold) and a small **comic beat** per film (leapy's laughing
  neighbour, Boris's drunk grin): one smile or absurd reaction mid-film adds appeal and comment bait.
- Keep the "no breathing pulse" rule; replace it with event-driven life (blinks, eye darts toward the threat on cuts,
  spring-lagged accessories, cold shiver of 1-2 px at ~10 Hz only during hypothermia beats — check with the user).
