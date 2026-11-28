# Sound report: undertheice
- Length 54.100 s (2596800 samples @ 48000 Hz), picture 54.100 s
- Integrated -14.0 LUFS (target -14.0), true peak -1.4 dBTP (ceiling -1.0), LRA 2.6 LU, max momentary -10.4 LUFS
- Limiter: max gain reduction -0.0 dB
- Stems (pre-master): voice -16.1, sfx -29.7, wind -inf, music -34.4 LUFS
- 12 sound events: air, crack, riser, scrape, splash, thump, tick, vo_full

## Checks
- PASS  loudness -14.0 LUFS (target -14.0)
- PASS  true peak -1.4 dBTP (<= -1.0)
- PASS  limiter -0.0 dB (<= 3)
- PASS  sound effects 11 = 12.2/min (<= 12)
- FAIL  silence between {reach} and {grab}: -31 dBFS over 1.01 s
