# Characters, sprites, shapes, outlines: references vs ours

Scratch crops and measurements are in `ref/work_characters/` (montages `mont_v*_*.jpg` and `mont_ours_*.jpg`, plus zooms).

**Scale note.** Each reference is a 16:9 animation panel, 1080x607 px, at y 656-1263 inside a 1080x1920 vertical frame. All reference pixel values below are panel pixels. **Multiply them by 1.78 to get our 1920x1080 units.**

Frames measured:

- v1: 005, 017
- v3: 007 (close-up), 013
- v4: 023 (warm room)
- v5: 015 (flat grid stage)
- Panel montages of every 2 s frame of all five videos
- Ours: 004, 006, 012, plus montages

---

## 1. Reference character construction (measured)

### Proportions
Height H is head top to sole.

| Part | Reference measurement | Ratio |
|---|---|---|
| Standing height, wide shot | v5 adult 248 px; v1 kid 290 px; v1 mom ~330 px | 40–46 % of panel height |
| Head | Perfect circle, D = 45–55 px in wide shots (v5 parent 54, v1 kid 53, v5 adult 45–48); 106 px in the v3 close-up | **D ≈ 0.19–0.21 H** (about 1/5) |
| Neck | Short, narrow; shows clearly on kids (v5 kid with cap, v1 kid wearing headphones) | width ≈ 0.35 D, length ≈ 0.1 D; the head overlaps it |
| Torso | One soft capsule (rounded shoulders, rounded hip), 32 px wide on a 53 px head. It **bends**: S-curves, hunching, leaning | width ≈ 0.6 D ≈ 0.12–0.13 H; length (shoulder to hip) ≈ 0.29 H |
| Limbs | Thick round-capped tubes, ~18–22 px. Joints are soft curves, never sharp angles | ≈ 0.40 D ≈ **8 % of H** |
| Legs | Hip to floor ≈ 0.45 H | |
| Arms | Reach to mid-thigh when hanging; length ≈ 0.38 H | |
| Hands | No fingers, no separate circle: the tube just ends round and slightly bulbous (mitten). Thumbs appear only when holding things | |
| Feet | Soft oval blobs, about 1.3x limb width, flat-bottomed, resting on the floor line | |

### Kids vs adults
Kids are the same figure scaled to about **0.80–0.85x** adult height (v5: kid 213 px vs adult 248–260 px). The head ratio is about the same or slightly larger (≈ 0.20–0.21 H).

Adults and kids are not told apart by colour. They are told apart by:

- **Silhouette accessories**: headphones, a cap, a hair bun, side-swept hair, a ponytail, a beard with glasses, a beanie, a tie and briefcase on the dad.
- **Size.**

### Body colour and material
**Every character has the same body**: luminous white, the same for everyone.

- Front limbs, head and torso: `#F0F1F5`–`#FFFFFF`. Sampled: 240,241,245 and 252,255,255.
- Back limbs and the far side: about **`#CDCCD3`–`#D2D1D6`**. Sampled 205 vs 240 on the front leg. Depth comes from value, not lines.
- The scene light tints the whole body: cool white in blue rooms, warm white `#FFF6EA` in the amber room (v4).
- The head has a very slight bottom shade, about `#DCDCE4` at the chin side (sampled 212,211,219 vs 240,237,244 at the top).
- Where a front arm crosses the torso there is only a faint soft grey crease (~10 % darker, blurred). There is **no outline**.

### Outlines
**There are none on body or head.** The edge is a soft anti-aliased step about 3–4 px wide (≈ 6 px at 1920). Right at the edge the fill is a little *brighter* (a rim of 245–250 vs a 229 interior in the v3 close-up), so the edge reads as a light rim.

Accessories (hair, caps, headphones) are the only outlined things on a character. Their outline is **light**, not dark: about 2 px (≈ 3–4 px at 1920) of `#EEF0F6` around a flat mid-dark fill.

| Accessory | Fill |
|---|---|
| Kid's hair | `#5C596A` |
| Mom's bun | `#92837E` |
| Headphones (cups) | `#DF7382`, with a dark inner ring |
| Cap | `#5C5A6A` |
| Tie | `#B03A3A` |
| Briefcase | `#8A5A3A` |

### Glow
Every character has a soft white bloom. Measured against a flat background (v5 015, left figure; luminance added over the background):

| Distance from edge (panel px) | Added luminance |
|---|---|
| 0 | +23 / 255 (≈ +9 %) |
| 16 | +14 |
| 32 | +7 |
| 64 | +4 |
| ~96 | 0 |

So the halo reaches about **100 panel px (≈ 170 px at 1920)** and peaks around +9 % at the edge. The halo is white-blue `#DCE6FF`. Characters are always the brightest, highest-contrast thing in the frame. A tight bloom of 4–8 px also softens the silhouette.

### Face
Measured on the v3 close-up, D = 106 px, centre (349, 228):

| Feature | Measurement |
|---|---|
| Eyes | Vertical ovals, ≈ 0.12 D wide x 0.21 D tall, colour ≈ `#3A3846` (JPEG-softened to 84,81,88). **White highlight dot** r ≈ 0.025 D at the upper-right. Eye centres sit at head-centre height, spaced 0.36 D apart. The whole face block shifts ≈ 0.1–0.15 D toward the look direction (3/4 view) |
| Brows | Short **curved arcs** (not straight bars): length ≈ 0.15 D, stroke ≈ 0.04 D, round caps, at y ≈ −0.23 D. Same colour as the eyes |
| Mouth | Arc, width ≈ 0.17–0.20 D, stroke ≈ 0.035 D, at y ≈ +0.23 D |
| Expression set | Flat line (deadpan); frown arc; smile arc; dark filled open oval (shout, shock); half-lid line across the eyes (bored or suspicious dad); closed "^" arcs (content); angry V brows; worried "/\" brows |

The face is small relative to the head (features occupy about 0.5 D x 0.5 D), so the head stays a clean white disc.

### Poses and acting
Strong, readable, theatrical poses:

- Full-arm pointing with the body leaning in (mom in v3 and v1)
- Hand on hip; hands clasped to the face; hunched and slumped walking
- Kneeling to hug; crouching on stairs; slumped sitting with knees up
- Carrying objects in both arms; shoulders up; recoiling backwards
- **Contrapposto and S-curve spines in almost every standing pose.** Weight is on one leg, knees often slightly bent and touching (v1 kid knock-kneed, mom mid-stride).

Emotion is carried by the face, the **whole-body line**, and small red/amber graphic signs (stress chevrons over the head, sparks, dashed circles).

Fast moves get real **motion blur / smear** (v5 "Six": the walking figure is heavily blurred).

---

## 2. Reference props and environments

**Projection.** Strictly side-on and flat, like a theatre set: back wall, counters, doors, windows, a bed, a nightstand with an alarm clock, a pendant lamp, cabinets, a poster, a clock, a sofa, a fridge. There is very little perspective; at most a floor plane band.

**Fills.** Flat, or a very subtle vertical gradient. Props sit **close in value to the wall**:

- Cabinet `#425576` on wall `#3D5070`: ΔL ≈ 3 %.
- Lower cabinets are a bit darker (`#3B4254`).

**Edges.** Defined by **lighter lines**: 1–2 panel px (2–3 px at 1920) strokes, about 20 L-points brighter than the fill.

- Cabinet edge `#576A8B` on `#425576`.
- Sofa outline `#E59A6C` on `#A05E3C`.
- Handles are short light bars `#A9B6D6`.
- Tile grids are thin light lines on a slightly lighter wall `#5A6D8D`.
- No black or grey outlines and **no wobble**: clean geometry with small corner radii.

**Exceptions with real contrast.** Small "hero" objects such as the wall clock:

- Cream face `#FCDC9F`
- Dark brown rim ~5 panel px (`#5A4038`)
- Dark ticks, a red centre cap
- About 90 px diameter (8 % of width)

**Saturation and value budget.** About 90 % of the frame is desaturated mid-to-dark scene colour. Small saturated accents are reserved for story props: red/blue books, a yellow sponge, the red alarm-clock digits, red headphones, Christmas presents. The characters (white) are the brightest values.

**Scene backgrounds are mid-value, not black:**

| Video | Background colours |
|---|---|
| v1 | wall `#3D5070` / `#24304D` |
| v2 | night `#21264E`–`#3D4A81` |
| v5 | stage `#1B2852`–`#344478` with a dotted grid |
| v4 | warm room `#A0654A`–`#A47F53` |
| v4 | clinic `#A9AFA6` |

There are only a few pure-dark areas (window panes, floor).

**Detail density.** A typical room frame has about **6–12 objects**, each 2–6 shapes plus 1–3 light detail lines. Abstract explainer frames hold 0–2 props plus a grid.

**Lighting.**

- Practical lights (pendant lamp, floor lamp, wall sconce, under-cabinet strip, TV) each throw a soft radial pool on wall and floor (lamp glow around `#919CBA` against a `#374665` wall).
- There is a dark bottom vignette and gentle overall bloom.
- Light makes the scene readable. It is not used for drama-only black.

---

## 3. Ours (measured from `ours/full` and the code)

`src/shared/Pip.tsx`, with H ≈ 292 units at scale 1:

| Item | Ours | Reference |
|---|---|---|
| Head | R 44 (D 88) | D ≈ 0.20 H |
| | → **D = 0.30 H** (big-head chibi) | |
| Limbs | 7 px strokes (`LIMB = 7`) | ≈ 8 % of H |
| | → **2.4 % of H, 0.08 D**: 3.3x thinner relative to height and **5x thinner relative to the head** | |
| Torso | A rigid straight slab, 30–46 units wide | Bends with the pose |
| Torso colour | A coloured jacket gradient (teal `#3FC1B4`, purple `#9C82F0`; frame 012 jacket `#9D89E0`) | One shared white body |
| Legs | Dark slate `#5E6880` / `#454D62` lines | Same white as the body |
| Arms | Lines in the jacket colour, drawn *over* the jacket | Thick tubes, no overdraw |
| Hands | Separate cream dots r 6.5 | Rounded limb ends |
| Feet | Black ellipse boots `#1C2029` | Oval white blobs |

What this looks like on screen:

- The dark legs nearly vanish against our `#070B16` background, so figures read as **a floating head on a coloured box**.
- Arms drawn as thin lines over the jacket read as scratches (frame 012).

**Head.** Matte beige `#DED7C5`/`#EFE6D6` with a radial shade. No glow, no rim except a faint masked stroke. Against near-black it looks like a flat paper cut-out.

**Face.**

- Eyes are pure ink `#10141F` round dots: D 9.2 = **0.10 D**, about half the reference size, with no highlight.
- Brows are straight bars, 4.6 thick.
- The mouth is a 3.8 stroke.
- The features sit crowded at one side of the head, which reads as a profile with a big blank cheek.

**Headlamp.** A dark band arc floats above the head (it reads as a hat brim or a scar), plus a big beam polygon.

**Glow.** None on the characters. The only bloom is on the moon and lantern.

**Poses.** Mostly default stand or walk with arms hanging, plus sit, hang and crawl. There is no spine curve (the torso is a straight IK line), so there is no contrapposto and no gesture (pointing, hands to face, hips). The IK clamps keep everything safe but stiff. Faces carry nearly all the emotion, and the faces are small.

**Props** (`Ice.tsx`, `Props.tsx`, `Scenery.tsx`):

- Two-tone ice in fairly saturated mid blues: `ICE_MID #7FB0D3`, `ICE_DARK #3A6589`, `ICE_LIT #C7E6F7`.
- **Darker grey wobbly outlines** (`COLORS.outline #8A8F9C`, 2 px, noise-wobbled every frame).
- Bright snow caps `#F2F5FA`.
- They sit on a near-black `#070B16` sky.
- Result: props are **brighter, more saturated and higher-contrast than the characters**. Seracs and white floor bands compete with Pip for the eye. The jittery wobble reads as unfinished rather than hand-made.
- Detail is low: each serac is one block with 3 strata lines, repeated identically shot after shot.

**Value structure.** Ours is near-black background + mid-value characters + bright props. Theirs is mid-value background + low-contrast props + brightest glowing characters.

---

## 4. Why ours looks cheaper (plain list)

1. **Stick-thin limbs** (7 px) under a giant head: it reads as clip-art. The references use solid tube bodies, about 8 % of H thick.
2. **The body is fragmented into many colours**: beige head, coloured box, slate leg lines, black boots, cream dots, a dark harness bar. The reference body is one continuous luminous material.
3. **No glow or bloom on characters**, and a hard vector edge. The references put a soft halo on every figure, which looks "rendered" and premium.
4. **Value hierarchy is inverted**: props and snow outshine the characters, and the background is pure black so dark legs disappear.
5. **Faces are too small and generic**: 0.10 D dot eyes, no highlight, straight-bar brows.
6. **Rigid straight torso and stiff, hanging-arm poses**: no S-curve, no weight shift, few gestures.
7. **Dark wobbly grey outlines on props**, versus clean geometry with *lighter* edge lines. The constant wobble reads as jitter.
8. **Props are saturated and two-tone everywhere**, with no low-contrast "set" layer. Too few distinct, story-specific objects, and the same serac is repeated.
9. **Characters are identified by jacket colour only**, versus silhouette accessories (hair shapes, caps, headphones) that read at any size.
10. **The headlamp band floats above the head** and reads as a bug. There is no motion smear on fast moves.

---

## 5. Recipe: rebuild Pip (`src/shared/Pip.tsx`)

The general rules below come from the references. **The design is our own.** We do not have to make everyone white: keep a **single pale, high-value body colour per character**, all with identical shapes, so identity comes from accessories. Recommended: a near-white body for everyone, tinted by the scene, plus one accent accessory each. For example, Pip keeps a teal scarf/beanie and Simon a purple hood. If jacket colours must stay, use them only as a **pale pastel at L ≥ 85 %**, e.g. Pip `#D9F4F0`, Simon `#E6DEFF`, applied to the *whole body including limbs*.

### Proportions
Local units, H = 300 at scale 1; build the figure so it is about 35–45 % of frame height in wides.

```
HEAD_R    = 30        // D 60 = 0.20 H
NECK      = 8 long, 16 wide (hidden under the head on adults; visible on kids)
TORSO     = 86        // shoulder→hip; capsule; drawn as a stroke: width 40 at chest → 34 at hips
THIGH = 66, SHIN = 64 // legs 0.45 H
UPPER = 54, FORE = 52
LIMB      = 22        // strokeWidth, strokeLinecap/linejoin round (≈ 0.37 D)
FOOT      = ellipse rx 15, ry 9, flat bottom (clip at y=0), toe-forward offset +6
HAND      = none: the limb's round cap is the hand; an optional mitten ellipse rx 12 ry 10 when gripping
KID       = scale 0.82, HEAD_R ×1.05
```

### Drawing method
Everything is a thick round-capped stroke, so it reads as one soft object.

1. **Spine.** Replace the straight jacket polygon with a quadratic path `hip → ctrl → shoulder`. `ctrl` is offset sideways by `curve * 18`, where `curve` is a new pose param in −1..1 driven by lean, mood and contrapposto. Stroke it at width 40 and cap round. Add a slight hip-shift pose param (`hipShift`, ±8) so standing weight sits on one leg.
2. **Limbs.** Use the existing IK, but draw each limb as `M root Q joint end` at width 22, so the bend is curved and soft, not angular. If needed, use a quadratic whose control point is the IK joint pushed out 15 % so knees and elbows look rounded.
3. **Layer order:**
   1. back leg, back arm, using `BODY_BACK`
   2. torso
   3. front leg
   4. head
   5. front arm, using `BODY`
4. **Colours** (`tint` defaults to cool):
   - `BODY = #F2F3F7`, `BODY_BACK = #CFCFD8`, `HEAD_SHADE = #DCDCE5`
   - Head: linear gradient top `#FFFFFF` → 70 % `#F2F3F7` → bottom `#DCDCE5`
   - Body: a flat fill; no jacket gradient
   - Crease where the front arm overlaps the torso: duplicate the front-arm path, stroke `#000` at 6 % opacity, width 26, blur 3, placed under the front arm
5. **Remove:** dark trousers, black boots, cream hand dots and the dark harness bar. Draw the harness as a thin 4 px rope-red belt if the story needs it.

### Light rim and glow
Put the whole figure in a `<g filter="url(#pipGlow)">`. Values are for our 1920x1080 stage at scale 1 (multiply σ by the camera zoom if the filter sits inside a scaled layer):

```xml
<filter id="pipGlow" x="-150%" y="-150%" width="400%" height="400%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceAlpha" stdDeviation="5"  result="a1"/>
  <feGaussianBlur in="SourceAlpha" stdDeviation="18" result="a2"/>
  <feGaussianBlur in="SourceAlpha" stdDeviation="48" result="a3"/>
  <feFlood flood-color="#E6EDFF" flood-opacity="0.55"/><feComposite in2="a1" operator="in" result="g1"/>
  <feFlood flood-color="#D6E2FF" flood-opacity="0.32"/><feComposite in2="a2" operator="in" result="g2"/>
  <feFlood flood-color="#C4D4FF" flood-opacity="0.22"/><feComposite in2="a3" operator="in" result="g3"/>
  <feGaussianBlur in="SourceGraphic" stdDeviation="0.9" result="soft"/>
  <feMerge><feMergeNode in="g3"/><feMergeNode in="g2"/><feMergeNode in="g1"/><feMergeNode in="soft"/></feMerge>
</filter>
```

**Target to verify**, measured on a still against a flat background: added luminance ≈ +9 % at the silhouette edge, +5 % at 28 px, +3 % at 57 px, +1.5 % at 114 px. Tune the opacities until it matches.

**Warm scenes:** flood colours `#FFE9C8` / `#FFDDB0`.

**Inner rim:** keep a 3 px stroke of `#FFFFFF` at 35 % opacity on the light-facing side, masked as now. The edge should be *brighter* than the fill, never darker.

### Face
In head-local units, D = 2·HEAD_R. The face centre is offset `0.12 D` toward `facing` (3/4 view), not 0.35 D as now.

| Feature | Spec |
|---|---|
| Eyes | `ellipse rx=0.062D ry=0.105D` at `(±0.18D, 0)`, fill `#383646`. Blink: scale ry. Look direction: shift both eyes ±0.04 D |
| Highlight | `circle r=0.024D` at the eye centre + `(0.022D, −0.04D)`, `#FFFFFF`, opacity 0.95 |
| Brows | `path M -0.075D 0 Q 0 (−0.03D·arch) 0.075D 0`, centred at `(±0.18D, −0.24D)`, stroke `0.04D`, round caps, `#383646`. Rotate by the existing `brow` param |
| Mouth | `path` width `0.18D` at `y=+0.24D`, stroke `0.036D`, curvature from `mouth` |
| Open mouth | `ellipse rx 0.07D ry 0.06–0.10D`, fill `#383646` |

New expression flags:

- `lid`: a horizontal line across the top third of the eyes, for a bored or skeptical look
- `happyEyes`: "^" arcs in place of the ovals

### Accessories as identity
Each is an SVG group attached to the head or neck: flat fill + `#EEF0F6` stroke at 3 px. They sit **outside** the glow filter or under it; either works.

- Pip: teal beanie `#3FC1B4` with a 3 px light rim.
- Simon: purple hood or scarf `#9C82F0`.
- Redo the headlamp as a **strap that wraps the head** (an arc *on* the head at y −0.3 D, clipped to the head circle, stroke 0.06 D `#3A4256` with a 2 px light edge) and a lamp pod `circle r 0.08D`. No floating band.

### Poses
Add presets to `skeleton()` that set hands, spine curve and hipShift together:

- `point`: front arm straight, 0–20° above horizontal; torso leans 8° toward the point
- `handsToFace`, `handOnHip`, `armsCrossed`, `shrug`
- `slump`: curve −0.8, head tilt −12°
- `recoil`: lean −14°, arms up
- `kneelHug`
- `carry`: both hands at chest height, 30 px forward

Default stand: `hipShift 6`, `curve 0.25`, front knee bent 6°. Never perfectly symmetric.

### Motion smear
When |velocity| > 25 px/frame, apply the `feGaussianBlur stdDeviation="X 0"` (horizontal) variant scaled to speed, for 2–4 frames.

---

## 6. Recipe: props (`Ice.tsx`, `Props.tsx`, `Scenery.tsx`, `theme.ts`)

1. **Kill dark wobbly outlines.**
   - `theme.ts` outline becomes a *light* edge: `COLORS.edge = rgba(255,255,255,0.22)` (or the fill +20 L-points), 2.5 px at 1920, `stroke-linejoin="round"`.
   - Remove the per-frame `wobblePath` noise on outlines, or cut amplitude to ≤ 0.3 px and freeze it per shot. The references are clean geometry with corner radius 4–8 px.
2. **Lower prop contrast.**
   - Mid-ground props: ΔL of only 4–10 % from the backdrop behind them.
   - Ice: `ICE_DARK #2E4566`, `ICE_MID #3E5A80`, `ICE_LIT #5F7EA6` (lit edge line `#8FA9CC`), instead of `#3A6589`/`#7FB0D3`/`#C7E6F7`.
   - Snow caps and floor band: `#C9D3E6` (≈ 80 % L), not `#F2F5FA`. **The character must be the brightest thing in frame.**
3. **Raise the backdrop** from `#070B16` to a mid-value night: sky `#1E2A4A` → `#2E3D66` vertical gradient, far mountains `#33446C`, near `#2A385A`. Keep pure black for the letterbox only. Pale glowing characters need a mid-value surround to read as glowing.
4. **One material language per prop:**
   - flat fill
   - an optional 6 % vertical gradient
   - light edge lines
   - 1–3 interior detail lines (strata, cracks) as light 1.5 px lines at 25 % opacity
   - 0–1 saturated accent (a red rope, an orange tent, an amber lantern)
5. **Detail density:** 6–10 distinct objects per wide frame across near/mid/far, varied per shot (not the same serac). Hero props (tent, lantern, ice axe, rope anchor, a clock-like counter) get full contrast and a dark rim of about 4 px, like the reference clock. Everything else stays low contrast.
6. **Practical lights:** every light source (moon, headlamp, lantern) gets a soft radial pool on the nearby surfaces: `radialGradient` from `rgba(220,230,255,0.25)` to 0, radius 250–400 px. Props near a light get +10–15 % L on the facing side. Add a gentle global bloom pass on the props layer (feGaussianBlur σ 12, screen-blended at 12 %).
7. **Foreground silhouettes** stay sharp and dark (`#141B2E`), not blurred mush, when they frame the shot (the reference stair railing is sharp and dark).

---

## 7. Top 10 changes, ranked by impact on expensive vs cheap

1. **Thick tube body**: limbs 7 → 22 px, torso a 40 px round-capped stroke, head D 0.30 H → 0.20 H (`Pip.tsx` proportions).
2. **One continuous pale body material**: remove the dark trousers, black boots, hand dots and the harness bar; back limbs `#CFCFD8`, front `#F2F3F7`.
3. **Character glow filter** (the 3-layer `pipGlow` above) plus a light inner rim. Never a dark edge.
4. **Fix the value hierarchy**: background up to mid-value navy (`#1E2A4A`–`#344478`), props and snow down to ≤ 80 % L, characters brightest.
5. **Bigger, better face**: oval eyes 0.12 x 0.21 D with a white highlight, curved brows, face offset 0.12 D (not crammed to the edge).
6. **Curved spine plus contrapposto and a gesture pose library** (point, hip, hands-to-face, slump, recoil, carry, kneel).
7. **Props: drop the dark wobbly outlines for clean geometry with light edge lines**, and stop the per-frame wobble.
8. **Identity by accessory silhouette** (beanie, hood, scarf, hair) instead of jacket colour; kids at 0.82x scale.
9. **Richer, story-specific set dressing**: 6–10 low-contrast objects per frame, 1–2 high-contrast hero props, practical light pools.
10. **Polish details**: a headlamp strap that wraps the head, motion smear on fast moves, a soft 0.9 px edge blur so vectors are not razor-sharp.
