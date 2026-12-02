# Sound report: cell
- Length 28.467 s (1366400 samples @ 48000 Hz), picture 28.467 s
- Integrated -14.0 LUFS (target -14.0), true peak -1.0 dBTP (ceiling -1.0), LRA 2.6 LU, max momentary -9.8 LUFS
- Limiter: max gain reduction 0.7 dB
- Stems (pre-master): voice -16.1, sfx -22.6, wind -inf, music -30.6, ambience -41.0 LUFS
- 12 sound events: blast, chops, clang, creak, fallwhoosh, heartbeat, pant, scrape, steps, thump, vo_full

## Checks
- PASS  loudness -14.0 LUFS (target -14.0)
- PASS  true peak -1.0 dBTP (<= -1.0)
- PASS  limiter 0.7 dB (<= 3)
- FAIL  sound effects 11 = 23.2/min (<= 16)
- PASS  low end between words: -12 dB re voice (> -24)
- PASS  air between words: -36 dB re voice (> -36)
