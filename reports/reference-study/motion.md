# MOTION, CAMERA, EDITING & PACING: references vs ROPE

Scratch work, scripts and evidence images are in `ref/work_motion/`: `cuts.py`, `flow.py` (ORB + RANSAC similarity per frame pair), `an.py`, the `*_cuts_N.png` grids, `tr1.png`, `start.png`, `end.png`, `settle.png`, `dish.png` and `v5b/v5c.png` (whip slides).
All reference numbers come from the 60 fps `video.mp4`. I measured only inside the picture panel, which is the 16:9 area at y 656-1264 px of the 1080x1920 frame (1080x608). Ours was measured from `/home/user/my-film/out/rope.mp4` (1920x1080, 30 fps).

## 0. Correction to the brief: the references cut constantly
`cuts.txt` reports almost no cuts because it thresholds the diff over the whole 9:16 frame. The black bars and the static header/counter text make up about 68% of that frame, so they dilute every cut below the threshold.
Inside the panel, the cuts are single-frame hard cuts: the diff is about 0.3 before the cut, 17-48 on the cut frame and about 0.7 after it (for example v1 4.45 s: `0.3 0.3 25.8 0.7`).

| | v1 | v2 | v3 | v4 | v5 | **ours** |
|---|---|---|---|---|---|---|
| duration (s) | 60.1 | 85.8 | 61.7 | 61.1 | 72.3 | 96.8 (85 of story + 12 title) |
| shot changes | 35 | 37 | 27 | 27 | 36 | ~25 real in 85 s (31 detected, minus shake/flash false hits) |
| mean / median shot (s) | 1.67 / 1.41 | 2.26 / 1.96 | 2.20 / 1.65 | 2.18 / 1.97 | 1.95 / 1.58 | ~3.4 / 2.1, several 6.6-6.8 s shots |
| shortest / longest shot (s) | 0.72 / 4.9 | 0.90 / 5.7 | 0.75 / 7.3 | 0.92 / 4.0 | 0.55 / 7.5 | 0.3 / 6.8 (+12 s title) |
| narration words per shot | 4.9 | 6.4 | 7.0 | 6.1 | 5.2 | ~7.9 |
| speech rate (wpm) | 170 | 168 | 184 | 163 | 156 | 144 |
| pauses > 0.4 s in the VO | 0 | 1 | 1 | 0 | 0 | 5 (5.7 s of silence) |
| first word at (s) | 0.00 | 0.24 | 0.00 | 0.32 | 0.40 | 0.24 |
| last word ends before the video ends by | 0.05 s | 0.4 s | 0.05 s | 0.26 s | 0.33 s | **14 s** |
| dips to black / crossfades | 0 / 0 | 0 | 0 | 0 | 0 | 2 dips (3.2 s, after the drop) + 12 s on black |
| panel luminance minimum (0-255) | 62 | 49 | 49 | 55 | 44 | 0 |

## 1. How the references change scene
I classified all 162 reference transitions from the frame grids (`work_motion/*_cuts_*.png`) and the motion before and after each cut.

- **Hard cuts: about 150 of 162 (~93%).** About 85% of them land on a sentence end (34/35, 29/37, 23/27, 22/27, 28/36 within ±0.35 s). The first word of the next sentence starts a median **0.02-0.13 s after the cut**, so the picture changes 1-8 frames before the new line begins. Cuts are tied to the script's sentences, not to scene boundaries.
- **Most cuts stay on the same set.** They reframe instead of changing location: wide to medium to close-up and back (v1 17.1 dinner wide → big close-up → 18.4 back to wide; v5 32.2 close → wide).
  - Characters keep their screen side across the cut (180° rule kept).
  - Cuts on action are common: v1 4.45 s, the character walks out of the bedroom door and is mid-stride in the kitchen on the next frame.
- **Recurring insert shots act as time and structure markers.** v1 cuts back to the same alarm-clock close-up 5 times (6:40, 7:30, 8:00, 9:30, ...); v2 uses the clock/calendar. Each insert is a 0.7-1.0 s shot showing one word ("Six forty.").
- **Motivated camera transitions: about 12 in total, 0-4 per video.** No crossfades, wipes or dips to black anywhere.
  - *Lateral slide "next door"* (v5 8.9, 48.1, 56.9; v3 40.3; v4 32.9). The camera pans horizontally from one room into the next, through the wall.
    - Measured at v5 48.13 s, at 60 fps on a 1080 px panel: speed per frame ramps 0,4,8,12,16,20,24,28,32,36,36,40,44,44, then a heavily blurred peak of about 240 px/frame for 3-4 frames (the hidden join), then decelerates 48,44,44,40,36,...,8,4,0.
    - Total about 36 frames (0.6 s), symmetric ease-in-out (cubic-like), with strong horizontal motion blur in the middle.
    - It is always tied to the words "Next door".
  - *Zoom-out reveal* (v3 21.5-22.3, about 0.9 s): one TV screen pulls back into a 3x3 grid of screens. v5 39.6: cut to a doll-house cross-section of many rooms. v4 0.67: one framed picture splits into two side-by-side panels.
  - *Zoom-in through a window* (v4 29.15): from a grid of 4 windows to the inside of one of them.
  - *Whip exit:* the character leaves frame with heavy motion blur, then a hard cut (v4 39.17, v5 39.57).
  - *Prop drop-in:* a paper checklist slides in over 0.15 s and its checkmarks tick (v5 19.55). A picture-in-picture frame pops in (v3 12.3).
  - *Prop morph on the keyword:* a shield turns into a sword exactly when "ARMING HIM." pops (v5 31.0).

**Ours:** 25 shot changes, of which about 15 are scene changes. They include 2 dips to black (the open ends with `<Black/>` at 3.2 s; the drop fades to black) and 4 white `Flash` transitions. There is no motivated move between locations and no re-framing on the same set inside a scene. Our crawl montage (67.8-75.8 s) cuts exactly every 2.00 s, mechanically, with no regard to the words. Only 11 of 29 cuts fall near a sentence end.

## 2. Camera
**Reference signature: the shot "lands" with a zoom-out settle, then holds.** I accumulated per-frame similarity transforms within each shot (ORB + RANSAC, captions masked).

| | v1 | v2 | v3 | v4 | v5 | ours |
|---|---|---|---|---|---|---|
| shots that open with a zoom-out settle | 64% | 66% | 71% | 82% | 80% | 17% |
| settle amplitude reached at 0.4 s (median) | 3.3% | 2.4% | 3.0% | 3.5% | 4.3% | 3.2% (glide) |
| time to 50% of the settle | 0.07 s | 0.10 s | 0.08 s | 0.07 s | 0.07 s | 0.30 s |
| median net zoom per shot ≥ 1 s | -0.9% | -2.3% | -2.1% | -1.6% | -4.1% | +2.0% |
| 10th / 90th percentile net zoom per shot | -12 / +6% | -7 / 0% | -9 / +3% | -10 / +6% | -9 / +13% | **-26 / +14%** |
| fully static frames (no pixel moved) | 24% | 24% | 17% | 14% | 20% | **1%** |
| frames with visible motion | 55% | 54% | 55% | 58% | 61% | **94%** |

- **The settle curve** (median cumulative zoom of v5 shots at t = 0, .1, .2, .3, .4, .5, .67, 1 s): -0.5, -1.7, -2.9, -3.3, -3.5, -3.8, -4.0, -3.9%.
  - Every new shot appears about 4% too big and eases out to rest in about 0.4 s (~25 frames at 60 fps), with ease-out cubic or exponential timing.
  - Hand-checked on v1 13.62: the window width goes 232 → 229 → 227 → 225 → 223 → 221 px at frames 0/4/8/12/20/28, then stays flat.
  - This makes every hard cut feel kinetic and deliberate. The cuts are frequent but never jarring.
- **After the settle the camera is essentially locked off.** Median drift is 0.05-0.9%/s and pan is about 0.1-0.4% of panel width per second.
  - Larger moves happen only when motivated: following a walking character (v1 3.0-4.4, a slow left pan), the "next door" slides, the reveals, and a slow push-in on a held wide shot to stress a line (v5 32.2-35.0, about +20% over 3 s).
- No roll, no shake, and almost no parallax: the sets are flat stages. Depth comes from lighting and glow, not from camera tricks.

**Ours (`src/shared/Camera.tsx` and the shot keys in `scenesA/B.tsx`):**
- Nearly every shot is a long glide with `Easing.bezier(0.45,0,0.25,1)` over 3-4 s. For example summit z 2.2 → 1.12 over 130 frames (4.3 s), drop z 2.0 → 0.82, crevasse 0.95 → 1.55 → 1.8.
- Every hold adds `creep = 0.0006` per frame, which is +1.8%/s of zoom-in.
- Add parallax layers, roll (r -3°), impact kicks and full-screen snowfall in most scenes, and the picture is moving 94% of the time and never rests.
- Big, slow, constant camera motion reads as "screensaver / motion graphics" rather than "edited film". The references get their energy from cuts plus a short settle, not from drifting.

## 3. Character animation
- **True 60 fps, animated on ones.** Isolated still frames inside motion: 0-2 per video, so nothing is held on twos. Motion is smooth enough that ours at 30 fps looks visibly steppy next to it.
- **Gesture timing** (v1 10.72 "DISHES.", `work_motion/dish.png`):
  - The arm swings into place in about 9 frames (0.15 s), with motion-smear blur on the limb for frames 0-6.
  - The pose is then held about 0.75 s, with only small secondary motion (head tilt, eye change, a 1-2 px bob) until the cut.
  - Pattern: a fast action of 0.1-0.2 s, then a hold of 0.5-1.0 s, then the cut. Gestures land on the stressed word. The keyword pop starts on the same frame as the gesture.
- **Walks** are slow and simple (a soft bob, limbs swinging, no hard foot plants). The camera follows the walker. Characters enter and exit frame through doors or the frame edge, and extras walk through the background (v5 37.2-38.0) to keep a static shot alive.
- **Squash and stretch is subtle.** Limbs bend like rubber hoses; no cartoon squash on the body. Expressions change by swapping the face (brows/eyes) in about 2-3 frames.
- **Ours:**
  - Pip poses are interpolated continuously with `toward()` (back easing, 14 frames at 30 fps = 0.47 s), so emotions ooze in slowly instead of snapping.
  - Walks are sine-phase: ridge `phase = scroll/44` with `RIDGE_V = 5` gives a 1.84 s stride cycle, a step every 0.92 s. That is slow and floaty.
  - Breathing and ambient snow mean no frame is ever still.
  - There is no motion blur or smear on fast actions. The knife and the boot use whole-screen `Flash`/`SpeedLines` instead.

## 4. Text timing (captions, keyword pops, counters)
- **Captions are word by word**, bottom of the panel, white, with the keyword coloured red or yellow.
  - Caption change events per video: 186, 273, 226, 215, 252, which is about 3 per second.
  - The median offset from word onset (Whisper) to the caption event is **-0.03 s**: each word appears about 2 frames before it is spoken. 69-80% are within ±0.1 s.
  - The line builds 1 → 4 words. A new word fades in with a slight blur over about 4 frames, and the whole caption fades out in the 2-3 frames before the cut. Captions never cross a cut.
- **Big keyword pop** ("OUT OF YOUR ROOM...", "DISHES.", "ARMING HIM.", "FEWER FIGHTS."):
  - Placement: top of the panel, about 60-75 px cap height at 1080 width, red or yellow with a glow.
  - Entry: defocus blur → sharp, together with a small scale-down, over about 6 frames (0.1 s).
  - It is held until the cut. Roughly one every 4-6 s, always on the last stressed word of the sentence, and the cut follows 0.5-1.0 s later.
  - It is often paired with a small "it's / you're / Mom wants you" lead-in in white above it, which appears word by word first.
- **Counters** (v1 "TIMES YOU CAME OUT: 0 → 1"): the digit changes on the frame where the action completes (the character steps out at 8.3 s). They live outside the panel and are persistent.
- **Ours:** no captions at all (`Rope.tsx`: "No subtitles"). There are 9 pop labels in 85 s. `DayHud` uses `spring` with damping 8, which overshoots and wobbles: a "game UI" feel rather than an editorial one.

## 5. Pacing and structure
- **Event density in the references:** a caption change every about 0.33 s, a cut every 1.4-2.0 s (median), a keyword pop every about 5 s, and a motivated transition every about 20 s. Something new appears on screen at least every 0.5 s, but the image itself rests between events.
- **Beat = one sentence = one shot (sometimes two).** 5-7 words, 1.5-2.5 s.
- **Shape:**
  - Hook in sentence 1 ("You're 16 / Mom wants you OUT OF YOUR ROOM").
  - About 8-10 repetitions of a pattern with escalation (the clock inserts mark the rounds).
  - A turn or explanation around 60-70% of the runtime (sociologist / "A LINK, NOT PROOF").
  - Payoff line with a keyword pop in the last 3 s.
- **First 2 s:**
  - Frame 0 is a fully lit scene with the protagonist already in frame; no fade-in.
  - The first caption word appears by 0.13-0.4 s, a big number or keyword pops by 0.4 s ("16").
  - The first cut comes at 0.55-2.3 s.
- **Ending:** the narration runs to within 0.05-0.4 s of the last frame.
  - The final shot returns to the opening set: v1 bedroom → bedroom, v2 tree → tree. In v4/v5 the last shot is an empty wide (the character exits up the stairs) for about 1 s.
  - No title card, no black frame, so the Short loops back into frame 0 seamlessly. A small "FOLLOW" pill sits at the top for the last about 3 s.
- **Ours:**
  - Opens on 3.3 s of an almost black extreme close-up (rope on a dark sky), then a dip to black.
  - The story starts at 3.4 s, and the VO has 5 pauses.
  - Ends with 14 s of no voice: 12 s of the "ROPE" title card typed letter by letter on black. For a Short this is retention death and kills the loop.

## 6. Why ours looks cheaper (motion and editing only)
1. **30 fps vs 60 fps.** Our limbs and camera step visibly. The references are smooth, animated on ones.
2. **The camera never stops.** Long 3-4 s smootherstep glides, creep on every hold, parallax, roll and snowfall: 94% of our frames move versus 55-61%, and 1% are static versus 14-24%. Constant drift reads as a template slideshow. The references are locked off, and energy comes from cuts.
3. **No cut "landing".** The references settle about 4% on 64-82% of cuts in 0.07 s; ours 17%, and slowly.
4. **Too few cuts, and not on the words.** About 3.4 s mean shot with 6.6-6.8 s shots, versus 1.7-2.3 s. Our cuts aren't tied to sentence ends and the montage cuts on a metronome.
5. **Cheap transitions.** Dips to black and white flashes. The references use only hard cuts plus a few motivated camera moves (slides, reveals).
6. **No word-synced text layer.** No captions, no keyword pops, so nothing on screen changes with the words.
7. **Mushy acting timing.** 14-frame (0.47 s) back-eased emotion blends and 1.8 s walk cycles, versus snap gestures of about 0.15 s with motion smear, then clean 0.5-1 s holds.
8. **Bookends.** A slow, dark 3.3 s cold open and a 12 s title tail, versus "lit scene + word at 0.1 s" and a seamless loop.

## 7. Recipe for our Remotion stack

### 7.1 Frame rate and time base
- `src/Root.tsx`: `fps={60}` for the film compositions. `timeline.ts`: `export const FPS = 60`. The `f()` helper already converts seconds.
- Convert every hard-coded frame count to seconds via `f()`, or multiply by 2:
  - shot constants (`OPEN_KNIFE`, `SUMMIT_CUT`, ...), `RIDGE_V` (halve it to px/frame), `blinkList` (15 + 54 → 30 + 108), the blink `SHAPE` (4 → 8 frames);
  - `kickAt` (7 → 14), `Flash`/`SpeedLines` durations, the `toward()` `len`, and `creep` (halve it, or delete it, see below).
- Render with `--fps` from the composition. Check that `audio/build.py` reads frame numbers via `FPS`.

### 7.2 Camera.tsx: settle on every cut, then lock off
```ts
const settleEase = Easing.out(Easing.cubic);          // 50% at u≈0.21 -> ~0.09 s
export const SETTLE = { amp: 0.04, secs: 0.42 };       // measured: 2.4-4.3% amplitude, t50 0.07-0.10 s
// inside camAt(keys, frame, fps): shotStart = first key's f, or the last key with cut:true <= frame
const u = Math.min(1, (frame - shotStart) / (SETTLE.secs * fps));
s.z *= 1 + SETTLE.amp * (1 - settleEase(u));
```
- Default `creep` = 0. Allow an opt-in `push` per shot of at most 1.5%/s, only for emphasis holds of 3 s or more (like v5 32-35 s).
- Replace multi-second glides with one framing per shot. Allowed moves:
  - **follow:** track a walking character, ease `Easing.inOut(Easing.sine)`, speed at most 0.4% of the frame width per frame;
  - **reveal:** a pull-out of 0.8-1.0 s, ease `bezier(0.33,0,0.2,1)`, once or twice per film;
  - **slide:** see the transition below.
- Drop `r` (roll) and the impact kicks except on one or two real impacts per film. Kick at most 8 px, 10 frames at 60 fps.

### 7.3 New `src/shared/Transitions.tsx`
- **`HardCut`** is the default. In `timeline.ts`, a beat is one VO sentence. Shot `from` = sentence start - 4 frames (60 fps); range 0-8 frames before the first word.
- **`SlidePan`:** both scenes laid side by side on a 2W-wide strip; translate the strip by -W over **36 frames** with `Easing.inOut(Easing.cubic)`.
  - Add a horizontal blur proportional to speed, `filter: blur(${k*|v|}px)` with k ≈ 0.06 (peak about 15 px at 1920 wide). For a true smear, use `@remotion/motion-blur` `<CameraMotionBlur shutterAngle={180} samples={6}>` on the 36 frames only.
  - Alternatively `@remotion/transitions` `slide({direction:'from-right'})` with `springTiming` replaced by `linearTiming` + a custom easing; the native slide has no blur, so wrap it.
  - Use it only when the script moves sideways in space ("next door", "meanwhile across the street").
- **`RevealZoom`:** scale from the single panel (z = 3) to a grid or cross-section (z = 1) over 54 frames, `bezier(0.33,0,0.2,1)`.
- **`WhipExit`:** the subject's x accelerates out over 10 frames with motion blur, then a hard cut.
- **Delete:**
  - the `<Black/>` dips: `scenesA.tsx:69`, `scenesB.tsx:90`;
  - the white `Flash` as a transition device: keep at most one, `strength` ≤ 0.3, 3 frames.

### 7.4 Shot plan and pacing (`timeline.ts`)
- Target a median shot of 1.6-2.0 s, a maximum of 4.5 s (one held shot of up to 7 s per film), and 5-7 VO words per shot.
- Re-frame on the same set between consecutive sentences: wide → medium → close-up, with characters on the same screen side.
- Give each scene component a `shots: {from, frame: {x,y,z}}[]` list instead of glides. The `Camera` keys become `{cut:true}` keys.
- Add 1-2 recurring insert shots as round markers, for example a DAY/miles insert of 0.8 s each time, instead of the HUD label.
- Montage: cut on the words, not every 2.00 s.
- VO: remove pauses over 0.3 s (`voice/rope/script.json` / `tts.py`, AIR 0.35 → 0.1). Target 160-175 wpm (Kokoro `speed` about 1.1-1.15).

### 7.5 Acting timing (`Pip.tsx`, `common.tsx`)
- `toward()` default: `len = 0.15 s` (9 frames at 60 fps), `Easing.out(Easing.cubic)`; drop the back(1.6) overshoot, or use back(1.2) only for big takes.
- Gesture template: anticipation of 4 frames (move 10% opposite), action in 8-10 frames, then a hold of 30-60 frames with only a blink or a 1-2 px bob.
- Start the gesture on the frame of the stressed word (word timings from `voice/rope/timings.json`).
- Motion smear: during frames where a hand moves more than 25 px/frame, draw 2-3 trailing copies of the limb at 30%/15% opacity, or wrap in `<Trail layers={4} lagInFrames={0.5} trailOpacity={0.5}>`.
- Walk cycle: about 1.0-1.1 s per full cycle (a step every 0.5 s), not 1.84 s.
- Ambient motion: snowfall only in shots where it means something, slower (wind/2) and sparse. Breathing amplitude so small that it reads as a hold. Aim for 15-25% of frames being still.

### 7.6 Word-synced text layer (new `src/shared/Captions.tsx`, fed by `timings.json` word stamps)
- **Caption:** each word visible from `wordStart - 2 frames`. Fade-in 4 frames: opacity 0→1, blur 6→0 px, translateY 6→0. 1-4 words per line, keyword in an accent colour. The whole line fades out over 3 frames ending on the cut frame.
- **`KeywordPop`:** on the last stressed word of 1 in 3 sentences. Text about 6% of the frame height, accent colour + glow. Entry over 6 frames: `filter: blur(14px→0)`, scale 1.12 → 1, opacity 0 → 1, `Easing.out(Easing.cubic)`. Hold until the cut. Trigger the character gesture on the same frame.
- **Counters:** the digit changes on the action's contact frame, with a 6-frame scale 1.25 → 1 (no wobbly spring). For `DayHud`, use `spring` with damping ≥ 20 or a plain ease-out.

### 7.7 Bookends (`Rope.tsx`, `scenesA.tsx` OpenScene)
- Frame 0: a lit, readable scene with the protagonist in frame. The first VO word at 0.0-0.3 s, the first keyword pop by 0.5 s, the first cut by about 1.5 s.
- Remove the 12 s `TitleCard` tail. End within 0.3 s after the last word, on a shot that matches or returns to the opening framing so the loop is seamless. Put the title in the opening hook text if it is needed at all.

## 8. Top 10 changes, ranked by impact on "expensive vs cheap"
1. **Cut on every VO sentence** (median shot 1.6-2.0 s, maximum about 4.5 s), re-framing wide/medium/close on the same set. Cut 0-8 frames before the first word.
2. **Kill the constant camera drift:** creep = 0, no multi-second glides, no roll; the camera is locked after each cut. Aim for 15-25% fully still frames.
3. **Zoom-out settle on every cut:** z × (1 + 0.04 × (1 - easeOutCubic(t/0.42 s))).
4. **Render at 60 fps** and convert all frame constants to seconds.
5. **Word-by-word captions,** each word 2 frames before its onset, plus a keyword pop (blur 14 → 0, scale 1.12 → 1 over 6 frames) about every 5 s, synced with a gesture.
6. **No dips to black or white-flash transitions.** Hard cuts plus 1-3 motivated moves per film (36-frame blurred slide pan, 0.9 s reveal zoom, whip exit).
7. **Snap acting:** 0.15 s gestures with motion smear, then 0.5-1 s holds; a faster walk cycle (about 1 s); emotion blends in 9 frames, not 14 at 30 fps.
8. **Delete the 12 s title tail;** end on the last word and loop back to the opening frame.
9. **Hook in the first 0.5 s:** a lit scene at frame 0, the first word by 0.3 s, a keyword or number pop by 0.5 s, the first cut by about 1.5 s (no 3.3 s dark cold open).
10. **Tighten the VO** to 160-175 wpm with no pause over 0.3 s, so the text and the cuts have a continuous rhythm to sync to.
