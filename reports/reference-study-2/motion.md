# How much moves on screen (motion study)

Working files: `/tmp/claude-0/study/motion/` (scripts `decode.py`, `analyze.py`, `summarize.py`, `viz.py`, `bright.py`;
per-frame data `frames_<name>.json`, per-second data `per_second.json`, table `summary.txt`, strip chart `timeline.png`,
"what moves" overlays `viz_<name>.png`).

## Method
- Every video decoded at 30 fps, grey, 360x640. For the panel videos (tt1-6, ours) only the **picture panel** is analysed
  (tt and UNDER THE ICE: a 1080x~600 strip in mid-screen, ~31 % of the phone screen; AIR POCKET / MAILBOX: the older
  1080x1120 panel). leapy is full-screen (100 % of the phone).
- For each pair of frames a **global camera model** (pan x/y + zoom) is fitted with robust Lucas-Kanade (checked on
  synthetic zooms: error < 6 %). The previous frame is warped by the camera, and what is still different is **in-frame
  motion** (characters, particles, text, graphics). `A` = share of panel pixels that changed by > 10 grey levels after
  camera compensation. The caption band is measured separately (`Acap`) and excluded from `A`.
- Cut frames (big global change) are excluded. A **dead second** = in-frame moving area < 0.2 % of the panel for that
  second (camera may still move); **fully static** = dead and the camera moves < 1 %/s.
- Caveat: leapy is real 3D; its camera parallax cannot be removed by a 2D model, so part of its "in-frame" motion is
  parallax. That is still motion the viewer sees, which is the point.

## Numbers

| video | in-frame moving area, median (p10 / p90) | frames with any change | camera pan (% width/s) | zoom (%/s) | dead seconds | fully static seconds | longest dead run |
|---|---|---|---|---|---|---|---|
| tt1 | 0.58 % (0.08 / 1.6) | 52 % | 0.33 | 1.70 | 25 % | 12 % | 3 s |
| tt2 | 0.41 % (0.00 / 5.9) | 39 % | 0.27 | 1.29 | 39 % | 12 % | 7 s |
| tt3 | 0.48 % (0.01 / 2.7) | 49 % | 0.30 | 1.47 | 33 % | 11 % | 3 s |
| tt4 | 0.81 % (0.04 / 3.2) | 49 % | 0.29 | 1.53 | 26 % | 7 % | 5 s |
| tt5 | 0.94 % (0.11 / 3.1) | 51 % | 0.25 | 1.50 | 13 % | 4 % | 2 s |
| tt6 | 0.83 % (0.09 / 2.8) | 46 % | 0.21 | 0.89 | 21 % | 11 % | 2 s |
| **leapy_oven** | **16.4 % (3.9 / 44)** | **95 %** | 1.13 | 2.04 | **0 %** | 0 % | 0 |
| **leapy_beers** | **7.0 % (2.6 / 20)** | **96 %** | 1.78 | 4.95 | **0 %** | 0 % | 0 |
| UNDER THE ICE | 0.69 % (0.25 / 3.6) | 74 % | 0.46 | 0.93 | 6 % | 6 % | 2 s |
| AIR POCKET | 0.26 % (0.01 / 2.7) | 48 % | 0.02 | 0.02 | 45 % | 45 % | 7 s |
| THE MAILBOX | 0.35 % (0.01 / 2.5) | 54 % | 0.06 | 0.08 | 38 % | 38 % | 3 s |

Robustness: with a 0.1 % threshold the dead-second shares are tt 10-33 %, leapy 0 %, ICE 0 %, AIR POCKET 33 %, MAILBOX 26 %;
with 0.5 %: tt 28-53 %, leapy 0 %, ICE 26 %, AIR POCKET 69 %, MAILBOX 57 %. The ranking never changes.

Per second, in-frame moving area (log scale, blank = dead second):
```
tt1          ▅▅▄▆▅▅▄▅▅▃▅▃▄▁▅▃▁▃▃▄▄▆▅▃▄▄▄▃▄▄▄▄▅▅▅▅▅▄▂▄▂▄ ▅▅▂▂▂▃▂▃▄  ▅▄▅▃▄▅
tt3          ▅▅▄▄▅▁▃▄▂▃▄▄▅  ▃▃▇▆▂▄▇▇ ▄ ▃▅  ▃▃ ▅▃▅▄▁ ▄█ ▅▄▂▂▅▆▆▂▅▄▄▄▅▆▆▂▅▄▂
tt5          ▅▂ ▅▆▄▄▄▅▇▆▅▅▅▃▄▃▂▅▄▂▄▄▅▄▅▄▃▅▃▄▅▄▄▅▃▄▆▅▄▄ ▃▆▆▅▅▅▇▅▄▅ ▆▆▅▅▄▃▄▅▅ ▆▅▅▅▄▄▂▅▇
leapy_oven   ████▇▆█▆▇▇▇▇▇▆▆▇█▇▇▇█▆▇███████████████▆▆████▆▇▄▄▆██▆▆▇▆▆▅
leapy_beers  ███▇▇▆█▇▇▇▇▇▆▆▇▆▇▇▇▇▇█▇▇▇▇█▆▆▅▅▆▇▇▇█▅█▇▆▆▆▆▅▅▆▆▆▆▆▆▆
undertheice  ▄▃▃▅▄▅▅▇▄▆▆▅▃▄▅▇▆▃▄▄▃▂▃▄▅▅▅▅▇▄▃▄▄▅▄▅▅▄▄▆▆▄▃▄▆▅▄▄▃▆▄▄▄
air-pocket   ▆▆▂▃▁▄▁▂▄▃▃▄▆▆▅▅▅▆▅▁▁▂▄▃▃▄▁▃▁ ▃▃▂▃ ▁▃▃▄▆▃▄▄▂▄▄▆▄▂  ▃   ▃ ▄
the-mailbox  ▆▆▅▃▃▄▄▅▅▁▄ ▆▆▆▅▁ ▅ ▂ ▃ ▃▃▄▃▄▂▄▅▂ ▄▅▅▂▃▃▃▅ ▁▁▆▄▃▃▃▄▅▅▅▅▅▁▄
```

## What the numbers say (honestly)
1. **Against the tt channel, UNDER THE ICE is NOT short of motion.** Its median moving area (0.69 %) is inside tt's
   range (0.41-0.94 %), it changes something in 74 % of frames (tt 39-52 %) and has fewer dead seconds (6 % vs 13-39 %).
   The old films (AIR POCKET 45 %, MAILBOX 38 % dead seconds, locked camera, 7 s dead run) were genuinely static; ICE fixed
   the quantity. So "boring" vs tt is not about how much moves, but **what** moves (below) and other factors.
2. **Against leapy (our genre: true survival), we are an order of magnitude stiller**: 7-16 % of the frame moving at
   the median vs 0.7 %, and even leapy's calmest 10 % of seconds (2.6-3.9 %) move more than our busiest 10 % (3.6 %).
   leapy has zero dead seconds and changes 95-96 % of frames. Its camera is always travelling (pan 1.1-1.8 %/s, zoom
   2-5 %/s, 98 % of seconds in "beers") with real depth parallax; ours pans 0.46 %/s and pushes 0.9 %/s (measured; the
   rule says ~1.5 %/s, tt measures 1.3-1.7 %/s).
3. **On the phone, our moving area is a strip.** The panel is ~31 % of the screen; title (static) and counters (mostly
   static) fill the rest. leapy moves edge to edge. Per phone screen, ICE moves ~0.2 % of the pixels at the median,
   leapy 7-16 %: 35-75x.
4. **What moves during calm seconds** (overlays `viz_tt1.png`, `viz_tt3.png`, `viz_leapy_*.png`, `viz_undertheice.png`;
   red = pixels that changed within that second after removing the camera):
   - **tt**: almost only **eyes** - every face on screen (even 12 tiny faces in a grid) looks around/blinks - plus small
     icons (a heart on a phone), a chart line drawing on, a caption. Bodies hold. Motion sits on characters: 52-72 % of
     in-frame motion is on bright (figure/text) pixels.
   - **leapy**: **everything**: characters bob/sway as a whole, mouths lip-sync dialogue, eyes dart, a hand shakes a
     bottle, sweat drops, heads tilt; the set lives (grass, embers, ash, smoke, fire flicker, a clock); the camera
     dollies with parallax (foreground bed moves faster than the wall).
   - **ours**: the motion is mostly **graphics**: marks drawing on, the ECG line, pops blurring in, captions, monitor
     numbers; plus camera moves and the waterfall streaks. Only 42 % of in-frame motion is on bright figure/text pixels
     (tt 52-72 %). Figures hold still between gestures (no idle by rule) and blink every 2.5-4.5 s. The falling snow
     (`Snow2`, 20-30 flakes, r 1.2-3.4 stage px = 0.7-1.9 phone px, 25-70 % opacity, only in 6 acts) is invisible on a
     phone: it barely registers in the measurement.

## Recommendations: what should be animating at ALL times
Target (measured with this script, outside the caption band): **median in-frame moving area ≥ 2 %, p10 ≥ 0.5 %,
0 dead seconds** (between tt and leapy), with most of it on characters and the set, not on graphics.
1. **Eyes on every face, always** (cheapest, tt's main trick): a look change (`look`, small eye offset) every
   0.6-1.5 s, blinks every 2-4 s, brow flicks on key words; background figures too. Add an `idle` helper in
   `Figure.tsx` driven by a seed so each figure differs.
2. **Idle life without "breathing"**: positional (not scale) micro-sway of head/torso 1-3 px at 0.3-0.6 Hz, a weight
   shift every 2-3 s, head-tilt follows the look; secondary motion on accessories (Pip's pompom swings, hood flaps).
   The user banned the squash pulse, not all idle motion; check on `FigureSheet`.
3. **Talking mouths** when a character speaks or reacts (rescuers shouting, doctor): mouthOpen driven by the voice
   envelope; Pip's mouth reacts on danger words.
4. **An ambient layer in every set, visible on a phone**: 40-80 particles in 2-3 depth layers (snow, bubbles, dust,
   embers, rotor spray, monitor glow flicker), radius ≥ 4-8 stage px, opacity 0.5-0.9, always on (also inside, e.g.
   dust in the hospital light). Plus one environmental loop per set (water current, waterfall, swaying lamp, blinking
   equipment LEDs, curtain).
5. **Camera with depth**: keep the push but raise it to ~2 %/s and add **2-3 parallax layers** (foreground props
   move 1.5-2x, backdrop 0.5x) so every push/pan reads as a dolly; a slow lateral drift of 0.5-1 % width/s.
6. **Use the whole screen**: animate outside the panel too (rolling counters exist; add a subtle live element in the
   header area or enlarge the panel), since ~70 % of the phone screen is static today.
7. **Add a motion check to `review.py`/`finish.py`**: run `analyze.py`+`summarize.py` on the render and FAIL on any
   dead second or a median moving area < 2 %.
