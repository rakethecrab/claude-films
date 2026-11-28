# Composition, layout, typography, colour and lighting

Material: all 5 references (every `full/` frame, 30 to 43 per video, plus 10 fps full-res sequences pulled from `video.mp4`), compared with our ROPE film (all 48 `ours/full` frames).
Scripts and crops are in `ref/work_composition/` (`panel.py`, `text.py`, `cols.py`, `stats.py`, `bloom.py`, `km.py`, `chars.py`, `fontcmp.png`, `seq/`).
Pixel numbers below are in 1080x1920 reference pixels unless marked otherwise. "Panel" means the animated 16:9 picture.

---

## 1. Frame layout (identical in all 5 references, for the whole video)

| Element | Measured position (y px of 1920) | % of height | Notes |
|---|---|---|---|
| Empty black | 0 to about 385 | 0 to 20% | Pure `#000000`. This leaves room for the platform UI. |
| **Header** (setup / punchline, 2 or 3 lines) | Block centred at **y = 491**. 2 lines: 428 to 555. 3 lines: 387 to 596 | 22 to 31% | Static from frame 0 to the end of the video. It never animates. |
| Gap | about 100 px from the header bottom to the panel | | |
| **Panel** | **y = 656 to 1263**, x = 0 to 1079 (**1080 x 608 = exactly 16:9**) | 34.2 to 65.8% | Full bleed left and right. No border, no corner radius, no drop shadow. The edges are hard against pure black. |
| Citation line (some videos) | 1278 to 1314 | 66.6 to 68.4% | For example "Study: Larson (1997), Child Development". It shows for about 8 to 14 s in the middle of v1 to v4 and is absent in v5. |
| **Counter / "PART n"** | First line 1337 to 1368 (v1). "PART n" is at 1350 to 1384 | 70 to 75% | v1 has 2 live counters that tick. v2 to v5 show a static "PART 1/2/3". |
| Empty black | about 1440 to 1920 | 75 to 100% | Room for the caption, like and comment UI. |

- All content sits between y = 387 and y = 1432, centred near y = 910, which is the middle of the screen. The top 20% and bottom 25% stay empty.
- Watermark: "@handle" plus a thin 4-point sparkle star. It sits inside the panel at the top right (text x 913 to 1025, y about 35 px below the panel top), Inter-like bold at about 17 px. The colour is `#838A9C`, which is white at about 45% opacity. At the end of the video it moves to the bottom left of the panel. In the last second a glowing amber pill button reading "FOLLOW" pops into the panel.
- The panel itself has a built-in fade at its edges. Row means from top to bottom are `67, 80, 82, 84, 93, 99, 99, 91, 72, 48`. The bottom 4% of the panel is almost black (`#000716` at y 1255 to 1263), so the floor dissolves into the black bar below. The top edge starts at `#1E2539`.
- Hard cuts are very rare (0 to 5 per video). The panel is one continuous picture. The layout never changes.

**Ours:** a 1920x1080 horizontal frame with 60 px black letterbox bars. There is no header, no counters zone and no watermark. HUD pills sit inside the picture. Nothing about our format matches.

## 2. Typography

### 2a. Header and counters (outside the panel)
- **Font: DejaVu Sans Mono Bold.** It is an exact match: the curly quotes, the dotted zero and the `l` tail are identical. An overlay is in `work_composition/fontcmp.png`. The font is free (Bitstream Vera licence) and is installed here at `/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf`. The closest Google Fonts option is JetBrains Mono 700.
- Text is ALL CAPS with typographic curly quotes “ ”. Tracking is the font's own, with no extra letter-spacing.
- Size: about **58 px** (5.4% of width) in v2 to v5. In v1 it is about 50 px, shrunk so the longer line fits within **90% of the width**. Cap height is 40 to 46 px. **Line pitch is 82 px (1.4 em).** Lines are centre-aligned.
- Colours:
  - Speaker labels and the setup line: grey `#9DA2AC`.
  - Quoted setup: cream `#F0EAD5`, or amber `#F5CE7F` in v2 to v5.
  - Quoted punchline: **coral red `#FB5D4A`**.
  - Each header uses exactly 2 of these colours.
- There is no glow, no shadow and no animation. The text is flat and crisp on pure black.
- Counters use the same font at about **44 px** (cap height 32 px), with a line pitch of 64 px. The label is grey `#9CA1AC`. The value is cream `#DAE3F5` or coral `#F55E4D`; the red value is the "zero" joke number. "PART n" is the same size in amber `#F4CE81`.
- Citation: same font at about **36 px**, sentence case, grey `#B0B4BE`.

### 2b. Text inside the panel (two systems, both a heavy grotesk)
- **Font:** it reads like SF Pro Display Heavy or Black. The best open match is **Inter Display Black (900)** or **Inter Tight 900** (Google Fonts) at **letter-spacing −0.05 em**. In the reference the letters of the big lines almost touch.
- **A. Word-by-word captions** (bottom centre):
  - White `#FFFFFF`, Inter about 800, lowercase or sentence case, for example "you", "until", "Two houses.", "Six forty.".
  - The x-height is 20 px, so the font is about **37 px** (3.4% of panel width). The **baseline is at about 91% of panel height**, centred horizontally.
  - They carry a soft dark drop shadow (about `0 2px 8px rgba(0,0,0,.5)`).
  - **1 to 3 words** are on screen. Each word fades in on its spoken onset over about 100 ms, with a slight blur-in. The line clears when the phrase ends. A key word is sometimes 10 to 15% larger ("Two houses.").
- **B. Kinetic "setup + punch" stack** (top left or top centre, placed in negative space beside the subject):
  - **Setup line:** small white Inter Bold or ExtraBold at about **32 to 34 px** (cap height 24 px, 3% of width). It builds **word by word** in sync with the voice: "Mom" → "Mom wants" → "Mom wants you" at about 0.2 to 0.3 s per word, and each word fades in over about 3 frames at 60 fps.
  - **Punch line:** directly below the setup, left-aligned to it. It uses **Inter Black at about 62 to 66 px (cap height 48 px, about 6% of width)**, ALL CAPS, tracking −0.05 em. Its colour is **coral `#FF6A5C`** (the core reads `#FE8077` after bloom) or **amber `#F5CE7F`** (core `#FDEBA1`). It carries a **glow**: a tight halo of about 6 to 8 px that falls to the background within 10 px, plus a faint wide bloom. Examples: "OUT OF YOUR ROOM...", "A CHORE... OR A COMMENT.", "DISHES.", "DENIED.", "FEWER FIGHTS.".
  - **Number punch:** for example "16" in white with a blue-white glow, about **185 px** (digit height 135 px, 17% of width), with a "You're" setup above it.
  - **Entrance:** the punch line arrives as a **blur-in (defocus to sharp plus fade) in 0.1 to 0.15 s**. There is no bounce or overshoot. It holds until the shot changes and then cuts out with the scene.
  - Text lives **in the scene layer**. It drifts and scales with the slow camera push-in (the "Mom wants you" block moves from x 72 to x 66 in the tile as the camera zooms).
  - The block's x position (19% of width in v1) is chosen to sit in empty wall space, never over a face.
  - At most about 3 words plus 3 words are on screen at once.
- Coral and amber are the **same 2 accent colours as the header**, so the whole frame shares one palette.

**Ours:**
- Comic Neue 700 everywhere (a childish handwritten-comic face).
- HUD is tiny: the DAY box is 34 px and the step pills are 26 px on a 1920 frame, which is **1.4 to 1.8% of width** against 3 to 6% in the references. The pills are orange `#FFB23F` with dark ink. The DAY box has a 50% white outline and a 35% black fill.
- No captions and no kinetic words (CLAUDE.md forbids subtitles).
- Labels pop with a springy overshoot, which reads as "game UI" rather than editorial typography.
- There is no typographic hierarchy: every piece of text has the same weight, size class and corner position.

## 3. Colour and lighting (panel only; PIL/numpy over every frame)

| Metric | v1 | v2 | v3 | v4 | v5 | **Ours** |
|---|---|---|---|---|---|---|
| Median value (HSV V) | 0.40 | 0.37 | 0.35 | 0.42 | 0.40 | **0.20** |
| Black point (2nd percentile V) | 0.165 | 0.152 | 0.134 | 0.161 | 0.165 | **0.062** |
| White point (99.5th percentile V) | 0.99 | 0.97 | 0.98 | 0.97 | 0.99 | 0.95 |
| Median saturation | 0.48 | 0.36 | 0.41 | 0.41 | 0.48 | **0.58** |
| Dominant hue | 224° | 232° | 225° | 226° | 224° | 224° |
| Mean colour | `#404B69` | `#4D4C5D` | `#46485B` | `#545363` | `#484C64` | **`#262E3C`** |
| Horizontal vignette (edge band / centre band) | 0.45 to 0.51 | 0.58 to 0.63 | 0.52 to 0.56 | 0.60 to 0.64 | 0.52 to 0.57 | **0.81 to 0.86 (flat)** |
| Vertical profile (top → bottom, 10 bands) | 67…99…48 | 67…100…52 | 66…94…38 | 77…106…48 | 69…101…44 | 33…62…34 |
| Bright pixels (V > 0.88) | 3.1% | 3.4% | 3.8% | 3.4% | 4.0% | 1.9% |
| Halo around bright pixels (ring 1 to 4 / 8 to 14 / 30 to 40 px) | 141/100/83 | 144/101/80 | 149/105/81 | 156/119/96 | 153/108/87 | **131/68/55** |

K-means palettes (8 clusters, all frames, share of pixels):
- v1: `#445276` 25%, `#344163` 20%, `#252F4F` 18%, `#1A223C` 12%, `#657093` 12%, `#081123` 5%, `#E9EBEC` 4% (characters)
- v4: `#2B3352` 28%, `#161B31` 20%, `#464E6B` 15%, **`#855842` 11% (warm wood or brick)**, `#6A7084` 8%, `#E9E9E9` 4%
- v2, v3 and v5 are similar: indigo slate plus one warm brown accent (`#543D39`, `#784F42`, `#7A5245`) plus white figures.
- **Ours:** **`#070B15` 48%**, `#171D2D` 24%, `#354355` 10%, `#4E6C88` 9%, `#8196AE` 4%, `#B8C2CE` 3%, `#E8ECEF` 2%.

**How the references are lit (visual and measured):**
1. **The picture is mid-key, not night-black.** Half the panel is between `#2B3352` and `#445276`. Blacks are lifted to about `#1A2238` and nothing inside the picture is darker than that, except the deliberate bottom fade. The look is a "cosy dim room", where ours is "dark void".
2. **Strong radial vignette plus a floor fade.** The centre is twice as bright as the side edges (ratio about 0.55). The bottom 15% of the panel drops to near black, and the top 10% is also darkened. The light pools in the centre, where the characters stand.
3. **The characters are the light source.** The figures are near-white `#E9EBEC` with a wide soft **bloom**: the 1 to 4 px ring is still +58 over the background, the 8 to 14 px ring +17, and the falloff is about 15 to 20 px at 1080 width. They glow like paper lanterns against blue. In v5 a warm floor glow (`#FFD9A0`, elliptical, under the feet) and practical lights (pendant lamp cone, window light, fairy lights, door spill) add warm pools.
4. **Haze / diffusion over the whole frame.** Edges are slightly soft, and the background is lower-contrast than the figures (atmospheric perspective even indoors). There is no visible film grain; any texture is codec noise.
5. **Saturation is low except for accents.** The sets are desaturated blue-violet. Red and amber appear only in small props (headphones, alarm clock, Santa) and in text. The screen is restricted to **white + indigo + one warm accent + coral/amber text**.

**Ours:** the panel is half-black (`#070B15`), twice as dark on median and half as bright at the black point. It has no radial vignette (only a top/bottom fall from the letterbox and sky). The figures have hard edges and no bloom, and the jacket colours are saturated, so they compete with the accents. The sky gradient goes from `#05070E` to `#1D2A47`, and the ground is `#0C111C`.

## 4. Composition inside the panel
- **Framing:** mostly **medium-wide**. The median figure height is **33 to 47% of panel height** (interquartile range 20 to 54%). Feet sit at **82 to 86% of panel height**, right where the bottom fade starts, and heads at about 37 to 46%.
- **Placement:** figures cluster in the central 60% of the width (x histogram over 5 bins, v1: `1, 4, 16, 8, 3`). They are usually a pair facing each other, with a gap that frames the "relationship".
- **Negative space:** the upper-left or upper-centre third is kept as clean wall or sky. That is exactly where the kinetic setup and punch text goes. The bottom-centre band (y 85 to 95%) is kept free for the word captions.
- **Depth:** there are 2 to 3 planes: blurred dark furniture or doorframes at the edges, figures in the lit centre, and a soft back wall or window. Close-ups (v3 at about 10 s, with a figure at 70% height) are short and are used for reactions.
- **Constancy:** the same room or set holds for a long time with a slow push-in. Cutaways (an alarm clock showing "6:40") use the same palette and vignette.
- **Ours:** frames are composed for a 1920 horizontal screen. Content sits at the left and right edges (for example, ice towers at 70 to 95% of x), so it would be lost or tiny in a 1080-wide panel. Our close-ups crop heads at 50 to 60% of frame height, and the moon is in the top-right corner, which collides with where the watermark and text go.

## 5. Why ours looks cheaper (plainly)
1. **Wrong format and no "packaging".** The references are a vertical frame with a typographic **setup/punchline header**, a **live counter** and a 16:9 panel. That header is the hook a viewer reads before anything moves. Ours is a bare horizontal cartoon.
2. **The typeface signals amateur.** Comic Neue against DejaVu Sans Mono Bold (editorial, "receipt/terminal") plus Inter Black (premium, Apple-like).
3. **Text is tiny and game-UI-like.** Small pills in a corner (1.4% of width) with springy overshoot, against big glowing kinetic words (6 to 17% of width) that blur in on the voice beat.
4. **Lighting is flat and too dark.** We have 48% near-black pixels, no vignette and no bloom. The references have a lifted mid-key indigo, a strong radial vignette, a floor fade and glowing white figures.
5. **The palette is too saturated and has too many hues.** Purple and teal jackets plus orange plus blue ice, against a strict white + indigo + 1 warm + coral/amber.
6. **Hard vector edges and no haze.** It reads as raw SVG, where the references read as "rendered".
7. **No watermark or end CTA, and the colour roles are not shared** between the text outside the panel and the text inside it.

## 6. Implementation recipe (our stack)

### 6.1 New vertical master composition (`src/Root.tsx`, new `src/shared/ShortFrame.tsx`)
- Register `<Composition id="RopeShort" width={1080} height={1920} fps={60 or 30} />`. Its background is `#000`.
- Render the existing 1920x1080 scene tree inside an absolutely positioned div: `top: 656px; left: 0; width: 1920px; height: 1080px; transform: scale(0.5625); transform-origin: 0 0`. That gives exactly 1080x607.5. Set `overflow: hidden` on a wrapper `{top: 656, height: 608, width: 1080}`.
- **Remove `<Letterbox/>`** in the short (and set `BAR_H = 0` for the vertical build). The pure-black surround now does that job.
- Panel edge fade, drawn as the topmost layer inside the panel: `linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 12%, rgba(0,0,0,0) 78%, rgba(0,0,0,.65) 93%, rgba(0,3,10,.95) 100%)`.
- **Header:**
  - Font `DejaVu Sans Mono` 700. Bundle `DejaVuSansMono-Bold.ttf` into `public/fonts/` and `loadFont` it in `theme.ts`.
  - `fontSize: 58` (auto-shrink until the widest line is ≤ 972 px, which is 90% of width), `lineHeight: '82px'`, `textAlign: center`, ALL CAPS, curly quotes.
  - Centre the block vertically at **y = 491**. Static, no animation, visible from frame 0.
  - Colours: grey `#9DA2AC` for labels, `#F0EAD5` or `#F5CE7F` for the setup, `#FB5D4A` for the punch.
- **Counter:** same font, `fontSize: 44`, line pitch 64, first line top at **y = 1337**. Label `#9CA1AC`, value `#E8EEF8` or `#FB5D4A`. When a value ticks: a hard swap plus a 1-frame brightness flash, no bounce. Our "MILES LEFT" and "DAY" become this.
- **Citation (optional):** same font, 36 px, `#B0B4BE`, top at y = 1278, shown for about 10 s mid-video. For ROPE: "Source: Joe Simpson, *Touching the Void* (1988)".
- **Watermark:** inside the panel at the top right, `right: 55px; top: 22px` (1080 space). Inter 700, 17 px, `rgba(255,255,255,.45)`, followed by a 4-point star SVG at 16 px.

### 6.2 Text inside the panel (new `src/shared/Kinetic.tsx`; replaces `StepLabel` / `DayCounter`)
- Fonts: **Inter Display** (or Inter Tight) at 800 and 900 from Google Fonts / rsms, bundled as woff2.
- **These sizes are in 1920-scene pixels**, because the text lives inside the scaled scene so it moves with `Camera`:
  - **Setup line:** 58 px, weight 800, `#FFFFFF`, `letterSpacing: '-0.02em'`, `textShadow: '0 2px 10px rgba(0,0,0,.45)'`. Words appear one by one at their TTS word timestamps. Each word animates opacity 0→1 and `filter: blur(6px)`→0 over 5 frames (at 30 fps).
  - **Punch line:** 112 px, weight 900, ALL CAPS, `letterSpacing: '-0.05em'`, `lineHeight: 1`, placed directly under the setup with a 6 px gap.
    - Colour `#FF6A5C` (coral) or `#F5CE7F` (amber).
    - Glow: `textShadow: '0 0 6px rgba(255,106,92,.9), 0 0 18px rgba(255,106,92,.55), 0 0 48px rgba(255,106,92,.25)'`; for amber use the same values with `245,206,127`.
    - Entrance: `filter: blur(14px)`→0 and opacity 0→1 over 4 frames (0.13 s), **no scale spring**. It exits by cutting with the shot.
  - **Number punch:** 330 px, weight 900, `#FFFFFF`, with glow `0 0 12px rgba(220,230,255,.8), 0 0 40px rgba(180,200,255,.35)`.
  - **Bottom word caption:** 66 px, weight 800, `#FFFFFF`, sentence case, centred at x = 960. The baseline is at **y = 985** (91% of 1080). Keep 1 to 3 words per chunk from the Kokoro word timings, with the same per-word blur-in. Shadow: `0 3px 12px rgba(0,0,0,.55)`.
  - **Placement rule:** put the stack in the emptiest upper third, left-aligned at x ≈ 19% or centred. It must never overlap a head. Allow at most about 3 + 3 words on screen.
- CLAUDE.md "No subtitles / Comic Neue / pills" rules must be rewritten for the short format, because the references rely on these word captions.

### 6.3 Grade and lighting (`Scenery.tsx`, `theme.ts`, new `src/shared/Grade.tsx` wrapped around the scene)
- **Lift the sky and ground into the mid-key indigo.**
  - Sky gradient: `#1A2238 0%` → `#2B3352 45%` → `#3B4668 75%` → `#445276 100%`.
  - `COLORS.ground`: `#232B45`. `skyTop`: `#1A2238`.
  - Target: median V about 0.38 and black point at least 0.14. Check with `work_composition/stats.py`.
- **Radial vignette:** an overlay across the whole scene, `radial-gradient(ellipse 75% 70% at 50% 52%, rgba(0,0,0,0) 45%, rgba(4,6,16,.55) 100%)`. Target an edge/centre luminance ratio of about 0.55.
- **Bloom on the figures:**
  - Wrap `Pip` in an SVG filter: `feGaussianBlur stdDeviation=14` on a copy of the figure, then `feColorMatrix` to keep only the brights, then screen it back at 0.55 opacity.
  - A cheaper CSS option is `filter: drop-shadow(0 0 10px rgba(235,240,255,.55)) drop-shadow(0 0 28px rgba(200,215,255,.25))`.
  - Target ring values of about 140/100/83 in `bloom.py`.
- **Desaturate the set:** keep scenery saturation at about 0.35 to 0.45. Reserve saturated colour for small props and for the 2 text accents.
  - Fold the jacket colours toward pale tints, or make the figures near-white `#E9EBEC` with a coloured accessory. That is a character-design decision for the character topic, but the colour budget demands it.
  - Change the accent from `#FFB23F` to amber `#F5CE7F` plus coral `#FB5D4A`.
- **Haze:** add a full-frame `rgba(120,135,180,.06)` screen layer, and soft-blur the back-plane scenery (we already blur the far mountains; push the blur to 3 to 4 px and lower the contrast).
- **Warm practical pools:** add an elliptical floor glow under the characters, `radial-gradient(ellipse, rgba(255,217,160,.35), transparent 70%)` at 600x80 px (1920 space). Use the headlamp beams as warm pools on the snow.

### 6.4 Composition rules for scenes that will become shorts
- Keep the action in the centre 60% of the 1920 frame. Figures should be 35 to 50% of frame height, with feet at about 84%.
- Leave the upper-left or upper-centre third empty for text, and the bottom band between 85% and 95% clear for captions.
- Move the moon out of the top-right corner; the watermark sits there.
- Hold long shots with a slow push-in (+3 to 6% scale over a shot) and use few hard cuts.

## 7. Top 10 changes ranked by impact on "expensive vs cheap"
1. **Switch to the 1080x1920 frame:** a 16:9 panel at y 656 to 1263 on pure black, with no letterbox and an edge fade at the panel's bottom.
2. **Add the static mono setup/punchline header:** DejaVu Sans Mono Bold at 58 px, centred at y 491, grey/cream/coral. This is the hook.
3. **Lift the grade to mid-key indigo:** median V 0.20 → 0.38, blacks `#070B15` → about `#1A2238`.
4. **Add bloom to the characters and brights:** halos of about 15 to 20 px (1080 scale), plus warm floor glows.
5. **Add kinetic word typography:** Inter Black at −0.05 em, coral or amber with glow, blurring in on the voice beat, with a small white setup line building word by word.
6. **Add the radial vignette:** edge/centre ratio of about 0.55, with the bottom fading to black.
7. **Replace Comic Neue and the springy pills** with mono counters below the panel ("DAYS WITHOUT FOOD: 3") that tick without bounce.
8. **Restrict the palette:** desaturated indigo sets, white figures, and one warm practical light. Accents are only coral `#FB5D4A` and amber `#F5CE7F`, shared by the header and the in-panel text.
9. **Add word-by-word bottom captions:** Inter 800 at 66 px (1920 space), baseline at 91% of the panel, 1 to 3 words, driven by Kokoro timestamps.
10. **Re-compose for the panel:** centre-60% staging, reserved text space, watermark at the top right, end "FOLLOW" pill, and a haze layer with a softer background.
