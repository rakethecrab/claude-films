# Sound report: undertheice
- Length 57.150 s (2743200 samples @ 48000 Hz), picture 57.150 s
- Integrated -14.0 LUFS (target -14.0), true peak -1.4 dBTP (ceiling -1.0), LRA 2.9 LU, max momentary -10.8 LUFS
- Limiter: max gain reduction -0.0 dB
- Stems (pre-master): voice -16.1, sfx -29.5, wind -inf, music -34.4 LUFS
- 11 sound events: air, crack, riser, scrape, splash, thump, tick, vo_full

## Checks
- PASS  loudness -14.0 LUFS (target -14.0)
- PASS  true peak -1.4 dBTP (<= -1.0)
- PASS  limiter -0.0 dB (<= 3)
- PASS  sound effects 10 = 10.5/min (<= 12)
- FAIL  silence between {reach} and {grab}: -31 dBFS over 1.01 s
