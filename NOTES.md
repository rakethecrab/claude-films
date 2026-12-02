# Project notes (handoff): read with CLAUDE.md at the start of a new session

## Status (end of the first long session)
- Approved films: **AIR POCKET** (`out/air-pocket-v5.mp4`, Liam voice, new rules) and **THE MAILBOX** (`out/mailbox-liam3.mp4`).
- Channel voice: **Liam** (`FSZ4QLofSALZxepAyq63`, ElevenLabs library). Key = network secret for api.elevenlabs.io.
- Every rule the user set is in `CLAUDE.md` (title = exactly 2 short lines at eye level, deep red line 2, red/amber
  caption words, circles/arrows, subtle shake + soft riser on the one silent beat, <= 59 s, concise answers).
- **New look for all further films** (after the user watched the posts on a phone): full 16:9 picture in the middle,
  bigger 2-line title with 120 px side margins (<= 18 / <= 16 chars), faster cuts (split > 1.6 s), always-moving
  camera with whip-pans and motion blur. Built into `templates/vertical/` and `src/shared/v3/`. The posted AIR POCKET
  and THE MAILBOX keep their old look (re-rendering them now would use the new layout).
- Posted 2026-11-28: YouTube https://youtube.com/shorts/ZfHLYjZHag8 (AIR POCKET), https://youtube.com/shorts/ZMkY_3AY7w4
  (THE MAILBOX); both also sent to TikTok as drafts. TikTok = own sandbox dev app via Composio (drafts only).
- Uploaded 2026-11-29: UNDER THE ICE v4.1 to YouTube as PRIVATE https://youtube.com/shorts/3zAP9FlTKP4 (make public
  after the checks) and to TikTok as an inbox draft. Staging: commit the mp4 to media/, fetch it in the Composio
  workbench from raw.githubusercontent, upload_local_file -> s3key.
- Uploaded 2026-11-29: THE SECOND BOMB (Yamaguchi) to YouTube as PRIVATE https://youtube.com/shorts/oCQuyh-9bcQ and to
  TikTok as an inbox draft.
- Next: pick a new story (ideas already pitched are listed at the bottom; list 3 is the newest, unused except Apollo 13).
- New film in 4 commands: `scripts/new_film.py` -> `voice/tts_eleven.py` -> `scripts/review.py` -> `scripts/finish.py`.
- If the workspace is fresh: `npm install`, then `pip install numpy scipy soundfile` (plus `kokoro-onnx sherpa-onnx` only
  for the Kokoro fallback); full ffmpeg via `pip install imageio-ffmpeg` and link its binary to /usr/local/bin/ffmpeg.

## Reference study 2 (UNDER THE ICE, 3 agents on the user's reference Short)
- Cuts: ~27/min, median shot 2.0 s (0.9..3.9 s); ~60 % re-frame the same scene to a NEW detail, ~40 % new places;
  hard cuts are sharp (no blur); story moves inside a shot (0.8 s reveal, 1.2 s pan); 1 zoom+dissolve for a time jump.
- Camera: nearly locked (push ~1.5 %/s, drift ~5 px/s); a strong push on ~1 shot in 8; pans ~0.75 s eased; whips rare.
- Blur: ours was ~2x wider, both axes, 10x longer (zoom term). Now: directional only, none < 6 px/frame, cap 4 stage px.
- Voice: the reference never stops (gaps ~0.1-0.27 s, music under). Ours had 24 s of digital silence + cut-off words
  (per-sentence generation). New voice/tts_eleven.py: one request per run between written pauses, capped gaps.

## The standard: AIR POCKET (approved by the user: "looks great")
Every new film copies this recipe. Final file: `out/air-pocket-59s.mp4` (58.9 s, 1080x1920, 60 fps).
- Code: `src/films/airpocket/` = `timeline.ts` (one `Spec` per sentence, counters, sound events), `sets.tsx` (all sets),
  `AirPocket.tsx` (composition `AirPocket`). Shared: `src/shared/v3/Vertical.tsx` (tall panel, header, counters),
  `src/shared/v2/Frame.tsx` (captions, keyword pops, colours), `src/shared/v2/Figure.tsx` (character + diver helmet),
  `src/shared/v2/Set.tsx` (sky, moon/sun, pools), `src/shared/Camera.tsx`.
- Voice: `voice/airpocket/script.json` -> `python3 voice/tts_eleven.py airpocket` (ElevenLabs, voice `gWaDC0oXAheKoZfljzuI`,
  key saved as a network secret for api.elevenlabs.io; cached in `voice/airpocket/eleven_cache/`).
  Older takes are kept: `script_long.json` (1:33 cut), `vo_kokoro.wav`, `vo_voice1.wav` (+ matching words files).
- Sound: `audio/airpocket/music.py` + `mix.json` -> `npm run sound -- airpocket` (report in `audio/airpocket/report.md`).

### Recipe (what the user asked for along the way, all in CLAUDE.md)
1. Vertical 1080x1920, **under 60 s**. Tall picture (1080x1370) fills ~70 % of the screen; small 2-line title above
   (**line 2 in deep red** `#D0202E` from now on), 3 counters below. No big black areas.
2. Sets are drawn in 1920x1080 stage space but must extend from about y -800 to 1800 (the tall panel shows y -316..1396).
3. **No zoom on cuts** (locked camera). Hard cut on every sentence. 1-3 deliberate moves only.
4. Cold open on the character at the worst moment, backstory in ~5 s, danger by ~0:10, then a clock.
5. Rolling counters (hours roll, depth climbs back slowly), a new clock for a new ordeal; never contradict the voice.
6. Pressure lines ("Barely."), no reassurance; one true music silence before the payoff line; the groove closes
   (low-pass) during the long wait; heavy metallic tick on each hour mark; SFX <= 12/min.
7. ElevenLabs: speed ~1.0-1.05, stability 0.35, style 0.4, short gaps, dramatic pauses written as `[0.5]` in the script;
   clips trimmed tightly (no leaked next-line sounds, no in-breaths). No breathing motion on the characters.
8. Pops on the left (Shorts buttons are on the right); caption keyword colour = its pop colour; first word at frame 0.
9. Review: render, then the 3-agent review (bored teen / graphic designer / pressure-seeker), fix, re-render.
10. Things the user rejected: the meme key (removed), the "roll" capsize (they preferred the simple tilt), the zoom-out
    settle after cuts, synthetic/visible breathing, the first ElevenLabs voice, too much empty black space.

## Tools (built after AIR POCKET to save time and usage)
- `scripts/new_film.py`: start a film from the AIR POCKET template (`templates/vertical/`).
- `voice/tts_eleven.py`: voice + `{tag}` named lines + PASS/FAIL checks (length, pace, silent gaps).
- `src/shared/v3/timeline.ts` + `src/shared/v3/VerticalFilm.tsx`: shared shot-list builder and film component.
- `audio/marks.py`: find lines by tag in Python (music cues). `audio/build.py` prints PASS/FAIL checks.
- `scripts/review.py`: labelled contact sheets of every shot. `scripts/finish.py`: sound → render → checks → zip.
- `films.json`: per-film composition id, output name, Shorts flag, end tail.
- AIR POCKET was rebuilt with these tools and matches the approved version exactly (same timings, sound events and soundtrack).

## Older films
- ROPE v2 (horizontal 1920x1080): `src/films/rope2/`, `out/rope-v2.mp4`. Kokoro voice via `voice/tts2.py`.
- Legacy v1 (kept so old films render): films `test` and `rope`, components `Pip.tsx`, `Scenery.tsx`, `Ice.tsx`, `Props.tsx`.
- Model files for the Kokoro fallback (not in the zip): `voice/models/kokoro-v1.0.int8.onnx`, `voices-v1.0.bin`
  (github.com/thewh1teagle/kokoro-onnx releases), `voice/models/parakeet/`
  (sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8 from github.com/k2-fsa/sherpa-onnx releases).

- LAST BREATH (Chris Lemons, 2012): made 2026-11-30, out/last-air.mp4 + media/last-air.mp4 (57.4 s). Posted 2026-11-30: YouTube private https://youtube.com/shorts/D00-gJGgfl8 + TikTok inbox draft.

- THE FALL (Juliane Koepcke, user's script, 2nd person): made 2026-11-30, media/the-fall.mp4 (50.8 s). Posted 2026-11-30: YouTube private https://youtube.com/shorts/eJp9JR7mCvY + TikTok inbox draft.

- THE RAFT (Poon Lim, user's script, 2nd person): made 2026-11-30, media/the-raft.mp4 (50.8 s). Posted 2026-11-30: YouTube private https://youtube.com/shorts/36De-Jq6NrA + TikTok inbox draft.

- LOST IN THE SAHARA (Mauro Prosperi, user's script, 2nd person, LOOP ending): made 2026-11-30, media/lost-in-the-sahara.mp4 (49.6 s). Posted 2026-11-30: YouTube private https://youtube.com/shorts/ynwUxVDj3ak, re-uploaded 2026-12-01 as https://youtube.com/shorts/8nc8goIcG70 (private) + TikTok inbox draft. (TikTok direct posting as SELF_ONLY is refused: the API app is unaudited and the account is public, so TikTok gets inbox drafts.)

- ALONE ON WRANGEL ISLAND (Ada Blackjack, user's script, 2nd person, LOOP ending): made 2026-12-01, media/alone-on-wrangel.mp4 (45.0 s, not posted yet).

- ON THE RIDGE (Lincoln Hall, user's script, FIRST-PERSON trial rules RULES-TRIAL.md, LOOP ending): made 2026-12-01, media/on-the-ridge.mp4 (46.7 s). Posted 2026-12-02 (the remake): YouTube private https://youtube.com/shorts/_awxxzX0uVU + TikTok inbox draft. REMADE 2026-12-01 from the user's shot list: third person on the ridge, first person only for the radio in his glove (0:01), the hallucinations, the climbers' faces and the loop cut (out/on-the-ridge-v2.mp4 = media/on-the-ridge.mp4).

- 40 DAYS (Lesly, Colombian Amazon 2023, user's script, trial rules, LOOP ending): made 2026-12-02, media/40-days.mp4 (27.3 s). Posted 2026-12-02: YouTube private https://youtube.com/shorts/py_aNTsc1dk + TikTok inbox draft. Grandmother's message paraphrased by the narrator (no invented quote, no imitation of her voice).

- THE CELL (Ludger Sylbaris, Mount Pelee 1902, user's script, trial rules, shot captions instead of word captions, LOOP ending): made 2026-12-02, media/the-cell.mp4 (28.5 s). Posted 2026-12-02: YouTube private https://youtube.com/shorts/Iu3hCxADE9w + TikTok inbox draft. Figure now supports skin/shirt per character (CAST.skin, .shirt).

- 21 DAYS (Martunis, 2004 tsunami, user's script, trial rules, shot captions, LOOP): made 2026-12-02, media/21-days.mp4 (25.9 s, not posted yet). 19 -> 21 days and the noodles line cut (sources disagree).

## Story ideas already pitched (don't repeat)
- List 1 (horizontal era): ROPE (Joe Simpson, made), Juliane Koepcke, Aron Ralston, Beck Weathers, Hugh Glass, the Andes crash, Mauro Prosperi, ...
- List 2: AIR POCKET (Harrison Okene, made), Poon Lim, José Salvador Alvarenga, Ada Blackjack, Douglas Mawson,
  Steven Callahan, Yossi Ghinsberg, Lincoln Hall, Eric LeMarque, Tami Oldham Ashcraft.
- List 3: the 33 Chilean miners, Apollo 13, the Thai cave rescue, Anna Bågenholm, William Rankin, USS Indianapolis,
  Shackleton's James Caird, Amanda Eller, Charles Joughin (Titanic baker), Rizal Shahputra.
- List 4 (2026-11-29, not made yet): Leonid Rogozov (own appendix, Antarctica), Vesna Vulovic (10 km fall), Tsutomu
  Yamaguchi (both atomic bombs), Jan Baalsrud (Norway 1944, snow, own toes), Werner Franz (Hindenburg water tank),
  Alan Magee (22,000 ft fall, station roof), Phineas Gage (iron rod), Hiroo Onoda (29 years in the jungle), Violet
  Jessop (Titanic + Britannic), Roy Sullivan (7 lightning strikes).
- List 5 (2026-11-30): Chris Lemons (diver, cut umbilical), Tim Lancaster (BA 5390 pilot out of windscreen), Ewa
  Wisnierska (paraglider into a storm, 9.9 km), Mitsutaka Uchikoshi (24 days, 22 C body), Michael Benson (Kilauea crater),
  Matt Suter (tornado, 1,307 ft), Hiromitsu Shinkawa (tsunami roof at sea), Maurice & Maralyn Bailey (117 days adrift),
  the Robertson family (orcas sank their boat), Reshma Begum (17 days in rubble).
