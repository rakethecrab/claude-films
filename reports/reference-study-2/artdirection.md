# Art direction & screen composition: reference vs ours

Method: every video sampled at 2 fps (scaled to 180x320 / 270x480) and measured with numpy
(`/tmp/claude-0/study/art/scripts/metrics.py`, `m2.py`; raw numbers in `art/metrics.json`, `art/m2.json`).
Contact sheets (1 frame / 3 s): `/tmp/claude-0/study/art/sheet_*.jpg`, panel crops side by side: `art/crops.jpg`, `art/pair.jpg`.
"Figure" = largest bright (V>0.8), low-saturation blob (works for the white tt figures and ours; NOT for leapy, whose
characters are coloured, so leapy figure numbers were judged by eye). Snow (#C9D3E6) partly passes as "figure" in our
ice scenes, so our figure sizes are upper bounds.

## 1. Screen layout: NOT the main problem (vs tt), but it is vs leapy
| | black pixels | picture band (share of screen height) | panel top |
|---|---|---|---|
| tt1-tt6 (TikTok family channel) | 65-66 % | 31.7 % (1080x608) | 34 % |
| undertheice (ours, newest) | 63 % | 31.5 % | 33 % |
| air-pocket / the-mailbox (ours) | 35 % | 59 % (taller panel) | 30 % |
| leapy_oven / leapy_beers (survival genre) | 0-1 % | 100 % full-bleed 9:16 | 0 |

Our v3 layout is a near pixel copy of the tt layout (same panel size and position, mono header, mono counters,
captions inside the panel bottom). tt is successful with ~65 % black, so the black is not what makes ours stale on its
own. But it means the picture is only ~32 % of the phone: everything inside it has to work twice as hard, and in ours
it doesn't (sections 2-4). leapy, the channel closest to our genre, uses 100 % of the screen with photoreal 3D
backgrounds and big cartoon faces.

## 2. Global colour stats are the same; the colour VARIETY is not
| | mean sat (non-black) | luma mean in picture | luma std (contrast) | p95 luma | colourfulness |
|---|---|---|---|---|---|
| tt (6 videos) | 0.39-0.48 | 0.24-0.28 | 0.19-0.21 | 0.63-0.73 | 0.09-0.11 |
| undertheice | 0.42 | 0.27 | 0.23 | 0.74 | 0.12 |
| air-pocket | 0.47 | 0.24 | 0.17 | 0.55 | 0.14 |
| the-mailbox | 0.39 | 0.25 | 0.20 | 0.71 | 0.13 |
| leapy_oven | 0.52 | 0.34 | 0.17 | 0.64 | 0.18 |
| leapy_beers | 0.16 | 0.60 | 0.21 | 0.93 | 0.11 |

Brightness, contrast and saturation are on par with tt. The difference is in hue changes from shot to shot:

| | frames with >10 % warm pixels (hue <60° or >330°, sat>0.25) | std of per-frame mean colour (palette change over the film) |
|---|---|---|
| tt2 / tt3 / tt4 / tt5 / tt6 | 37 % / 14 % / 17 % / 23 % / 10 % | 0.065 / 0.067 / 0.139 / 0.089 / 0.081 |
| leapy_oven / leapy_beers | 77 % / 43 % | 0.096 / 0.054 |
| undertheice | **2 %** (one shot, 35.5-36 s) | 0.068 |
| air-pocket | **0 %** | **0.042** |
| the-mailbox | **0 %** | 0.066 |

tt cuts between a cool blue night kitchen and amber lamp-lit rooms, a sunset bedroom (tt4 44-50 s), a Christmas tree
with red presents and a brick house with yellow windows (tt2 2-12 s), a beige school corridor. That gives every few
seconds a new colour "temperature", which reads as a new place, a new mood. leapy pushes this to the extreme: the oven
film is orange fire for 77 % of frames, then cuts to grey ash for the aftermath (a colour story: fire, then death, then relief).

Ours: one indigo key for the whole film, and **the same key in all three films**. Dominant k-means colours:
undertheice #455676 / #292f45 / #8796ac; air-pocket #344563 / #222e46; mailbox #23263b / #40455d. Apart from the
Mailbox splashdown (amber sparks) there is no warm light anywhere. CLAUDE.md enforces this ("mid-key indigo night, never
black", "one warm practical light", "day stays white and cold"), so the rules themselves produce the sameness. A viewer
who has seen one of our Shorts has seen the look of all of them.

## 3. Shot sizes: we live in wides, they use close-ups
Largest figure height as a share of the picture height:

| | mean | close-up frames (>60 %) | wide frames (<30 %) |
|---|---|---|---|
| tt1-tt5 | 0.36-0.42 | 8-18 % | 26-31 % |
| tt6 | 0.28 | 15 % | 55 % |
| undertheice | 0.26 | **4 %** (14.5 s, 31.5 s) | **63 %** |
| the-mailbox | 0.24 | **0 %** | 70 % |
| air-pocket | 0.08 | **0 %** | **100 %** |
| leapy (by eye) | heads ~30-60 % of the frame WIDTH in most shots; ~70 % medium/close shots | | |

Phone-pixel check: our head (r 34 in the 1920 stage) is drawn at 1080/1920 = 0.5625, so it is **~38 px tall on a
1920 px phone screen (2 %)** in a wide. The face (the brows carry "most of the emotion") is unreadable at that size. In tt's
close-ups (tt4 30 s, tt5 1 s, see `art/crops.jpg`) the head is ~120-150 phone px and the angry brows read instantly. In
leapy the faces are the screen (sweat drops, red noses, bulging eyes), and the acting carries the joke and the fear.
Our acting system exists, but the camera never gets close enough to show it.

## 4. Sets: recognisable rooms vs abstract strata
- tt sets are full of specific, familiar objects (alarm clock showing 6:05, fridge, couch + TV, Christmas tree, desk lamp,
  framed picture, stairs, a door with a coat hook), placed in depth: a foreground cabinet or table edge, the figure in the
  midground, a window/wall in the background. The ceiling lamp hangs into the top of the frame, which closes the composition.
- leapy: photoreal 3D environments (bushfire, Soviet hospital ward) with depth of field, haze and real light.
  Background texture (mean local luma std) leapy 0.037-0.067 vs tt 0.023-0.027 vs ours 0.016-0.029; edge density
  tt 0.19-0.24 vs air-pocket 0.14 / mailbox 0.16 (emptier), undertheice 0.25 (fine).
- Ours (undertheice): almost every shot is the same composition: **horizontal bands**, dark water at the bottom,
  an ice slab, white snow band, a sky band, the figures small on the line in between (`pair.jpg`, `crops.jpg` lower
  row). Few diagonals, no foreground layer, nothing that frames the shot. Air-pocket is the same (water line + dark
  hull, tiny figure). It reads as a clean diagram, not a place. The ice/snow (#C9D3E6) is also close to the figure's white
  (#F2F3F7), so figure and ground blend (our own detector confused them), which breaks "characters are the brightest
  thing in every frame".
- Our recognisable "hero" props (ECG monitor, dial gauges) are the shots that work best: they are close-ups by nature.

## 5. Text placement
Same system as tt: header block at the top, captions inside the panel bottom, mono counters below. Differences:
our header is bigger (80-92 px bold mono vs tt ~50 px) and our counter block runs 3-4 lines (tt 2 lines,
sometimes "PART 3" only); tt also shows a small study citation under the picture (credibility, and something new to read).
leapy puts captions mid-low in the full-bleed picture (~y 75 %) with a yellow highlight word and a dark outline. Text is
not the cause of the staleness; the extra counter lines add a little clutter.

## Why ours looks stale (ranked)
1. **One colour key per film and the same key across films** (0-2 % warm frames vs 10-37 % tt, 43-77 % leapy). No colour
   story, nothing in the image tells you "new place / new mood".
2. **Wides only**: 63-100 % wide frames, 0-4 % close-ups (tt 8-18 %); faces ~38 phone px, so the acting is invisible.
3. **Same banded composition in every shot** (horizon line, figures small on it, no foreground, few diagonals); the
   re-frames show the same strata again, so the "new picture every 2 s" doesn't feel new.
4. **Abstract, low-recognition sets** (ice, water, a hull) vs familiar, cluttered rooms full of specific objects.
5. Only 32 % of the screen carries a picture; that's fine for tt's dense rooms, but ours is not dense enough to justify it.

## Concrete changes (in our pipeline)
1. **Colour script per film** (new `palette` per Spec or per set: `Sky2` presets): plan 3-4 colour keys per film, e.g.
   backstory = warm amber interior (galley, ski lodge, home: lamp light, wood, orange walls); ordeal = cold indigo/cyan;
   danger peak = red-tinted (alarm light, emergency lamp, sunset); payoff = white-gold. Target: ≥20 % of frames with
   >10 % warm pixels and a per-frame mean-colour std ≥0.08 (measurable with `art/scripts/m2.py`; add it to `review.py`).
   Rewrite the LOOK rule from "mid-key indigo night" to "one key per act; indigo is only the cold key".
   Give each film its own signature colour (fire = orange, ice = cyan, space = magenta/teal) so the films differ.
2. **Shot-size quota in `timeline.ts`**: add camera presets `cu` (head + shoulders fill ≥60 % of panel height, stage
   zoom ~3x on the face) and `ecu` (eyes/brows), and make `review.py` warn when close-ups are <20 % or wides >40 %
   of shots. Put every emotional line ("Barely.", "Nobody answers.", the payoff) on a close-up of the face. Wides only
   for geography (new place, reveal).
3. **Composition in depth**: every set gets a foreground layer (a blurred dark silhouette like a rope, an ice edge,
   a railing or a lamp hanging into the frame, moving with 1.3x parallax), a midground subject placed on a third
   (x ≈ 0.33/0.66), and a background with 3+ recognisable objects. Break the horizontal bands with diagonals
   (tilted ice slabs, a slope, a hose or rope across the frame, low/high angles).
4. **Figure-ground separation**: darken snow/ice under figures (snow ≤ 65 % L in shots with figures) or add a warm or
   coloured rim light to the figure so it always pops; keep the figure the brightest thing.
5. **Recognisable, specific props** in every location (the tt lesson): a kitchen in the ski lodge, the family car, a
   wall clock, the hospital's monitors/drips/curtains, with story-specific details that a viewer can name.
6. **Layout A/B test**: render one film full-bleed (1080x1920 stage, picture on 100 % of the screen, header overlaid in
   a dark gradient at the top, captions at ~62-68 % height, counters as a compact overlay) like leapy, the genre leader.
   If the panel layout stays, trim the counters to 2 lines and keep the header ≤ ~70 px so the picture dominates.
