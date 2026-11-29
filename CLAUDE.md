# Channel Rules (v3): read before every film

I am the director and animator of this animated YouTube channel. Every film follows these rules. The style was rebuilt from a measured study of reference videos the user targets (`reports/STYLE-GAP-REPORT.md`, details in `reports/reference-study/`). We adopt their **format, pacing, light, sound and voice craft**, but keep **our own identity**: our characters, our accessories, our true survival stories, our colours and header wording. Never copy another creator's characters, scripts or shots.

Use the Remotion skills in `.claude/skills` (start with `remotion-best-practices`) when writing code.
These rules may evolve: whenever a change makes the films look or sound better, update this file (the user approved this).
**Reference implementation:** `src/films/airpocket/` (vertical, + `src/shared/v3/Vertical.tsx` and `src/shared/v2/`). `src/films/rope2/` is the horizontal version of the same system. Older films (`test`, `rope`) use the legacy v1 components (`Pip.tsx`, `Scenery.tsx`, `Ice.tsx`), which are kept only so those films still render.

**Talking to the user: be concise.** Short answers, straight to the point: what changed, what needs their decision. No long recaps or explanations unless asked.

**The #1 rule: hold attention.** A word on screen from the first frame, a camera that keeps moving, cuts that show something new, no dead air, no empty frames.

## v4 FULL-SCREEN FORMAT (the default since UNDER THE ICE v4, from reference study 2: `reports/reference-study-2/`)
The user approved ALL of these after a 12-agent study of why the reference Shorts beat ours. They override the older
sections below where they conflict (the older rules stay for the posted films and for any detail not covered here).
- **Picture**: full-screen 1080x1920 (`src/shared/v4/FullFilm.tsx`): the world is shown 1:1 around the camera
  point (zoom 1 = world x cam±540, y cam±960), so sets are drawn TALL (y about -1000..2000). No permanent title
  header; a small HUD (1-2 *emotional* counters, top-left), big outlined captions (Inter 900, ~88 px, y ~1160),
  pops in PHONE pixels (x 120..900, y ~420), a name card for real people when they first appear or speak, and an
  end card (FOLLOW pill). Safe area: x 120..900, top 200, keep the bottom ~350 px for the Shorts UI.
- **Packaging**: every film has an upload `title` in films.json: a paradox ("Her Heart Stopped for 3 Hours. The Ice
  Saved Her."), and the FIRST spoken line says the same paradox (≤ 3.5 s, the most striking number in it).
- **Script** (true stories): **third person past tense** ("She slipped..."); 190-220 words, flowing sentences joined
  by but/so/because, 1-3-word fragments only for punches; a plant early that pays off at the end (callback);
  at least one **documented quote** voiced by a second ElevenLabs voice (`@name "..."` + `eleven.voices`), never an
  invented quote; one sentence that explains WHY they survived (drawn as an explainer infographic); end on the
  callback + a question to the viewer. Numbers are captioned as digits: `<thirteen point seven degrees|*13.7°C*>`.
- **Voice**: ~175-210 wpm (the user found 210+ "weirdly sped up"; keep syllables ≲ 6/s per line), ElevenLabs
  speed ~1.1, style ~0.45; `sent_gap` 0.25 (EVERY sentence end gets this pause, padded if needed) and `comma_gap`
  0.2 (pauses inside a sentence are capped: a comma pause longer than a full stop sounds unnatural, user); 3-5
  written pauses, which also split long runs so the voice doesn't speed up toward the end of a long request; the
  one silence before the payoff ~0.8 s. Never a cut shorter than ~0.9 s (user: "way too quick"); push in instead. Mix `voice_chain: "natural"` (keeps the dynamics,
  warms Liam: -2.5 dB at 3.2 kHz, +1.5 dB at 350 Hz, 2:1 only on the top peaks).
- **Retention (viewers left at ~15 s; user)**: the hook may reveal the trap, but **nothing after the hook may re-tell
  what the hook or the picture already showed** (no replaying the accident the viewer already knows about). Setup =
  ONE sentence, done by ~5 s. From then on **open a new question or stake every 5-6 s** that the hook did not reveal
  (a doubter, a contrast, a limit, a clock, a failed attempt; real quotes only). Cold open on the MYSTERY (e.g. hands
  on skis sticking out of the ice), not on the answer. The music keeps its pulse through the setup (no calm dip at 4-10 s).
- **Characters**: expression presets (`expr`: shock, grimace, panic, cry, joy, pain; sweat and tears) on every
  emotional beat, two characters in a frame show different emotions; idle life from `fig()` (look darts every
  ~1 s, 1-3 px sway that MOVES, never pulses); what the narration names happens on screen (grab, pull, CPR, cut).
- **Shots**: ≥ 30 % close-ups (a face filling 25-45 % of the width), wides only to establish; every cut shows
  something new; shot lengths vary (some 0.8 s punches, ≥ 2 holds of 3 s+); 6+ places per film; never more than
  4 shots in a row with the same set+angle+scale. `python3 scripts/review.py <film> --cuts` shows every cut.
- **Colour keys** per chapter (`grade:` on a Spec: warm, cold, red, night, clinic, gold) + the sets' own light:
  warm backstory, cold ordeal, red at the worst moment, night rescue, clinical hospital, gold payoff. (Replaces
  "mid-key indigo night, never warm".) Always-on particles in 2 depths (snow, silt, dust, streaks) and a blurred
  foreground layer in every set.
- **Music** (`audio/<film>/music.py`): a NEW key/tempo per film, half-time 70-84 BPM, built in sections keyed to
  the tags; sine sub 40-80 Hz + dark detuned pad + a quiet noise "air" texture (the gaps are never empty); soft
  swung drums only in the tense middle; sub booms on 4-6 story hits; short drop-outs before punch lines; a riser
  cut dead into the one silence; a lift to major at the payoff. Mix: `music_lu` -13.5, `duck_db` -3.5,
  `music_hp` 30, `music_side` 1.0, `music_dip` 2.5. (Replaces the 90-110 BPM 8th-note groove, "no swells".)
- **Ambience**: a quiet bed per place from `ambience()` in music.py (wind, under-ice rumble, cabin, room tone),
  `amb_lu` about -27. (Replaces "no ambience bed".)
- **SFX**: layered story sounds with a low body (`sfx_hp` 40): `bigcrack`, `bigsplash`, `chops2`, `swoosh` on new
  places, monitor `flatline`/`beeps`, `rotor`; ≤ 16/min. build.py checks the bed between words (low end and air).

## FORMAT (vertical, the default since AIR POCKET)
- **1080x1920, 60 fps** (`src/shared/v3/Vertical.tsx`), on pure black (user's choice after watching on a phone):
  - **Hook title**: **EXACTLY 2 lines, never wrapped**, BIG and at eye level, **kept 120 px away from the screen edges** so it reads at a glance (block centred at y ~400): line 1 the setup in bright near-white (`TITLE_WHITE` `#ECEFF5`, ~80 px), **line 2 the punch in DEEP RED** (`ACCENT.deepRed` `#D0202E`, ~92 px, red glow). Keep the words SHORT: **line 1 ≤ 18 characters, line 2 ≤ 16** (e.g. "SUNK 30 METERS." / "STILL INSIDE."); `new_film.py` refuses longer ones and `finish.py` checks them. `Header` throws if it isn't 2 lines. It may flip **once** at the payoff (line 2 → amber).
  - **Panel**: the full **16:9 picture (1920x1080 stage, shown 1080x608 at y 640) in the middle of the screen**. Everything in the 1920x1080 stage is visible; sets may still extend beyond it. Keep pops off faces and off the caption strip (popY ≤ ~800).
  - **Counters** (below the panel): one per line, mono 38 px, pitch 48, starting 44 px under the panel, light-grey labels and cream values (`Counters`), readable on a phone. **Clocks ROLL** (count continuously, e.g. hours underwater) instead of sitting frozen; discrete values change with a 1-frame flash. In a cold open, show the counters as they are at the climax (e.g. DEPTH 30 M, CREW ALIVE "?"), then reset them when the flashback starts. Counters must never contradict the narration (e.g. "slowly" = a slow countdown). A new clock may appear for a new ordeal (e.g. HOURS IN CHAMBER).
  - Captions inside the panel near its bottom: `Captions top={930} size={80}` (stage space).
  - **Safe margins** (user's request): keep all text and every important object (faces, hero props, pops, marks) away from the screen edges: at least ~120 px from the phone's left/right edges, which in the panel means stage x ≈ 220..1700 and y ≈ 90..990, keeping in mind that the moving camera pushes in and drifts.
- **Length: under 60 s (59 s max)** so it counts as a Short. Tighten the script to fit (cut setup and explanations first, keep the hook, the clock, the turn and the payoff), then adjust speed/pauses. `DURATION = voice + 0.8 s`.
- Horizontal long-form (`src/shared/v2/Frame.tsx`, 1920x1080 with black bars, see `rope2`) stays available if the user asks for it.
- Narrated in the **second person** ("You land hard."), Pip is "you".
- Everything is drawn in code (SVG/CSS). No AI video, stock footage or photos.

## LOOK
- **Mid-key indigo night, never black.** Sky `#1A2238 → #2B3352 → #3B4668 → #445276`, ground `#232B45`. Pure black only in the bars.
- **The characters are the brightest thing in every frame.** Snow is muted (`#C9D3E6`, ~80 % L); ice is quiet (`#2E4566 / #3E5A80 / #5F7EA6`, edge `#8FA9CC`).
- **Clean geometry**: no wobbly outlines. Props are flat shapes with **light edge lines** (`rgba(255,255,255,0.22)`), 1–3 faint interior lines, snow caps.
- **One warm practical light** per scene (headlamp, lantern) with soft light pools; moon small and in a corner.
- **Grade** (`Grade`): radial vignette (edges ≈ 55 % of centre), faint cool haze, soft fade at the panel's top/bottom edges.
- Every prop sits **flush** on the ground (`yOn`, snow drifts at the base). Icicles only hang from ceilings/ledges or grow sideways out of walls. Terrain extends far below the frame.
- **Never an empty frame**: 6–10 low-contrast objects per wide (seracs, blocks, rocks, crystal clusters, tents) + 1–2 hero props (rope, lantern, tent).
- Daytime in the mountains stays **white and cold** (`Sky2 day`), never warm yellow.

## CHARACTERS (`src/shared/v2/Figure.tsx`)
- **One figure for everyone**: thick round-capped tubes (limbs 22 px, torso 40 px curved stroke), round head (r 34) sitting on the body, no neck, no fingers.
- **One pale material**: front `#F2F3F7`, back limbs `#CFCFD8`, **soft three-layer white glow** (warm glow near lanterns). No outlines, no dark parts.
- **Face**: oval eyes with a white highlight, curved brows (most emotion), one-line mouth or an open-mouth oval. Face offset toward the facing side (3/4 view).
- **Identity by accessory only**: **Pip = teal beanie with pompom**, Simon = purple hood, Diver = amber diving helmet (new characters get their own silhouette accessory). Story items stay visible (e.g. the cut rope end).
- **No "breathing" body motion** (the user found the pulsing squash disturbing); keep figures still between gestures apart from blinks and story actions. No gasping mouth loops either.
- **Acting**: curved spine and weight on one leg (never symmetric); gestures **snap in ~0.15 s then hold 0.5–1 s**; blinks every 2.5–4.5 s. Poses: stand/walk/run, sit, hang, crawl, lie, kneel, plus `hands` overrides. IK keeps hands/feet above the floor. Never spin a 2D figure; swing it.
- Check new poses on the `FigureSheet` composition.

## EDITING & CAMERA
- **Cutting (measured on the user's reference Short):** a new picture about **every 2 s** (shots ≥ 0.9 s, ≤ ~3.5 s; ~27 cuts/min). **Every cut must show something new**: ~60 % re-frame the SAME scene to a new detail (wide → insert on the skis/hands/monitor → close-up on a face → back to the wide), ~40 % go to a new place. Never cut just to re-frame the same thing (user). `insert: { at, cam }` puts a second cut inside a long sentence; `merge: true` lets a very short line continue the previous shot. No `splitLongerThan`.
- **Hard cuts are clean and sharp**: no whip or blur on the cut itself.
- **The camera is almost locked**: each shot has a gentle push-in (~1.5 %/s, tiny drift, built in with `<VerticalFilm motion>`). The scene stays alive through its content (characters acting, snow, water, monitors, captions), not camera motion. **Story moves are the accent** (`to:`, `moveAt`, `moveSecs`): a 0.8 s reveal pull-out, a 0.75 s pan from one subject to the next, a follow. Whip-pans (`whip:`) only rarely (≤ 1 shot in 8, eased ~0.33 s).
- **Motion blur is subtle** (user: "way too much"): only along fast sideways/vertical camera motion (none below 6 px/frame), capped at 4 stage px (~2 px on the phone); zooms never blur.
- Never the old "settle" zoom-out on cuts (the user disliked it). Explicit moves (`to:`) still work for reveals. Impact kicks only on 2–3 real hits.
- **Camera shake** (`rumble:`) stays subtle (≈ 6 px).
- **No dips to black, no white-flash transitions** (one flash is allowed as part of a story action, like the rope slash).
- **Open hot**: a lit scene with a word on screen within 0.3 s. **End on the last word** (short fade); no title card.
- Each film: `timeline.ts` maps every sentence to a `Spec` (set, act, camera, optional keyword pop); `sets.tsx` holds the sets.

## TEXT
- **Captions**: word by word, 1–3 words at a time, each word appearing ~2 frames before it's spoken (blur-in), Inter 800, white. **Two highlight colours**: `*word*` = amber highlight (or its pop's colour), `^word^` = **red danger word** ("^poison^", "^bang^", "^round^"). Aim for 1–2 coloured words in most sentences. The first word is on screen from frame 0. They clear at the sentence end.
- **Keyword pops**: one big glowing word (Inter 900, caps, tight tracking) on the key word of about every 3rd sentence ("1985", "WRONG.", "CUT", "DAY 2"). Amber `#FFB23F` for highlights, red `#FF5B4F` for danger, white for numbers. Blur-in 0.13 s, no bounce, held until the cut. **Place it in empty space, never over a face or a key prop** (`popX`/`popY`); prefer the left side (the right edge is where Shorts puts its buttons).
- **Marks** (`marks:` on a Spec, `src/shared/v3/Marks.tsx`, world coordinates): glowing **dashed circles** that ring the object that matters (amber; red for danger) and **dashed curved arrows** that draw on toward it. About every 3rd shot; never over a face (point an arrow at it instead); check them in `review.py --at 0.9`.
- Fonts are bundled in `public/fonts/` (Inter, JetBrains Mono, SIL OFL).

## SOUND (`audio/build.py` + `audio/<film>/mix.json`)
- **Everything synthesized in code** (numpy/scipy): YouTube-safe, no samples, no copyrighted music.
- **Music**: ONE steady, quiet, pulsed groove from frame 0 to the end (`audio/<film>/music.py`): plucks/marimba on 8ths, soft sine bass on quarters, short chord stabs. 90–110 BPM; minor for drama, lifts to major at the payoff. It runs the whole film; at an emotional beat thin it (drop bass, quarters) for ~4 s. **One true silence is allowed per film** (≈1–1.5 s, the pause right before the payoff line, e.g. before "And the hand grabs him back"), with the groove returning on the payoff word. During a long ordeal the groove may slowly **close** (blend toward a low-passed copy) to build pressure, reopening at the turn. Drop sparkle/glock once the danger starts. No drones, timpani or swells.
- **Mix**: music **15–19 LU under the voice**, ducking ≤ 1.5 dB, **no ambience bed** (no wind), near-mono (pan ≤ ±0.35, music side ×0.5), music high-passed at 60 Hz.
- **SFX ≤ 16 per minute** (the sound report checks this): an **air whoosh** on new places, a tiny **tick** on counter changes, and **story sounds wherever they help** (user: ice crack, splash, saw, shovel, helicopter rotor, the heart monitor: flatline tone, then beeps in sync with the drawn ECG), all high-passed at 120 Hz. Text pops are silent. The one silence before the payoff may carry a single story sound (e.g. the flatline) instead of the riser.
- Master: -14 LUFS integrated, true peak ≤ -1 dBTP, limiter ≤ 3 dB.

## VOICE (default: ElevenLabs, `voice/tts_eleven.py`)
- **The user's ElevenLabs voice**: **Liam** from the ElevenLabs library, voice id **`FSZ4QLofSALZxepAyq63`** (young, energetic, ~168 Hz; chosen for THE MAILBOX; earlier: `gWaDC0oXAheKoZfljzuI`, `zfc8CJQpe8Kqyl0vvCzo`), model `eleven_multilingual_v2`, on the user's paid Starter plan (required for monetised YouTube). The API key is saved as a network secret on the cloud environment for `api.elevenlabs.io` (the proxy injects it; never put a key in files or chat).
- Settings in `voice/<film>/script.json` → `"eleven"`: **speed 0.98, stability 0.33, similarity 0.8, style 0.5, max_gap 0.3** (one request per run reads faster, so the speed is lower; ~158 wpm), plus **dramatic pauses** written into the script as `[0.7]` before a sentence (e.g. "[0.5] *Barely*.", "[1.4] And the hand grabs him back."). Brisk through setup and explanation, slow and heavy at the key moments. Target **~150–160 words per minute** overall; the script prints the wpm.
- **The voice must FLOW** (user: "cutting off between scenes"): `voice/tts_eleven.py` generates every RUN of lines between two written pauses as ONE request, splits it into sentences with the character timestamps (ending on the last letter), keeps the natural pauses but caps them at `max_gap` (0.3 s; removed from the quietest middle with crossfades), and inserts the written `[x]` pauses as exact silences. Checks: no line cut off, gap lengths, 140–165 wpm. (The old per-sentence generator, `tts_eleven_v1.py`, made the energy restart on every line and left ~0.65 s silences; kept only for AIR POCKET / THE MAILBOX.) Put a written pause (`[0.4]`) before the heavy lines.
- Mix (`mix.json`): `"voice_chain": "light"` (high-pass + 3:1 levelling + a voice peak limiter), `"breaths": false` (the real voice breathes on its own).
- Fallback: Kokoro (`voice/tts2.py`, free, local; blend 70 % am_fenrir + 30 % am_eric, speed ~1.0) with Parakeet word timing, and the heavier `voice_chain` EQ.
- Script markup: `*word*` = highlight (amber), `^word^` = danger (red); markup never changes the audio or the cache.
- **Never clone a real person's voice without their consent** (e.g. the narrator of the reference videos). A voice *like* theirs can be designed from a description with ElevenLabs Voice Design or picked from the licensed library.

## SCRIPT
- **Fragments**: median sentence ~4 words, many of 1–3 words. Delivered expressively at ~140–150 wpm, with written-in dramatic pauses at the key moments.
- Hook in the first line, then setting with concrete numbers, escalation, the turn, the payoff.
- **Open on the character in the worst moment** (cold open), not on scenery; then a ≤ 6 s backstory ("Nigeria, 2013. You're Harrison, the cook. Twelve men on a tugboat.") and get to the danger by ~0:10.
- **Pressure**: every line in the ordeal should carry a limit or a cost ("Your head is above the water. *Barely*."), never reassurance. Stay inside the confined space; cutaways only when they show the trap from outside. Explanations (e.g. decompression) become one more clock, not a lecture.
- A small **comment-bait easter egg** is welcome (e.g. our own drawn version of a current meme object floating in a scene), drawn in code, never a copied image or a real person's likeness.
- Use **questions** ("Hard part's over, right?") and short punch answers ("Wrong."). A **counter/clock spine** runs through the film (days, miles, hours), mirrored in the bottom bar.
- Never describe what the viewer already sees. Never mention something we don't show.
- **True stories: verify every fact online** and only state what sources confirm; cite them to the user. Never invent quotes for real people.

## REVIEW
- After a full render, run a **3-reviewer pass** with agents (the user likes this): a bored teen who swipes in 5 s (hook, pacing, confusion), a graphic designer (framing, collisions, props, continuity, frozen shots), and a pressure-seeker (tension curve, clocks, leaks). Merge their findings, then fix.

## WORKFLOW (use the scripts: they save time and usage, and they check the rules automatically)
1. Facts → scene/beat list for the user (wait for "go").
2. **Start the film**: `python3 scripts/new_film.py <film> <CompName> "TITLE LINE 1" "TITLE LINE 2 (deep red)" ["LINE 2 AFTER THE FLIP"]`.
   It copies the approved AIR POCKET template (`templates/vertical/`), registers the composition in `src/Root.tsx`
   and the film in `films.json`, and writes placeholders so the project builds immediately.
3. **Script** `voice/<film>/script.json`: fragments, `*keyword*`, `[0.5]` pauses, and **`{tag}` on every key line**
   (`{danger}`, `{dark}`, `{wait}`/`{waitend}`, `{reach}`/`{grab}` = the one silence, `{payoff}`, plus any cue the
   counters/sounds need). → `python3 voice/tts_eleven.py <film>`; it prints PASS/FAIL for length (≤ 59 s incl. tail),
   pace and silent gaps. Never refer to lines by number in code: use `tl.start("tag")`, `tl.shot("tag")`
   (TypeScript, `src/shared/v3/timeline.ts`) and `marks.load(film)` (Python, `audio/marks.py`).
4. `src/films/<film>/timeline.ts` (one `Spec` per sentence, optional `say:` safety check; counters; sound events) +
   `sets.tsx` (copy pieces from `src/films/airpocket/sets.tsx`). The composition uses `src/shared/v3/VerticalFilm.tsx`.
5. **Review**: `python3 scripts/review.py <film>` (or `--shots 3,10-14` after a fix) → labelled contact sheets in
   `out/review/<film>/`. Fix framing, faces covered by arms/text, empty frames, floating props.
6. **Finish**: `python3 scripts/finish.py <film>` = soundtrack (with PASS/FAIL checks: loudness, true peak, limiter,
   SFX per minute, the one silence) → render → video checks (1080x1920, 60 fps, audio, < 60 s) → sample frames
   (`out/review/<film>/final.jpg`) → backup zip. Then the 3-reviewer pass.
- Manual equivalents (if needed): `npm run sound -- <film>`; `npx remotion render <Comp> out/<name>.mp4 --crf=18 --concurrency=4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` (that flag is needed in this cloud workspace).
- Python needs numpy, scipy, soundfile, kokoro-onnx, sherpa-onnx. `audio/dsp.py` and `audio/instruments.py` are MIT (mromidev/claude-animated-shorts).
