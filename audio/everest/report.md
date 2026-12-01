# Sound report: everest
- Length 46.667 s (2240000 samples @ 48000 Hz), picture 46.667 s
- Integrated -14.0 LUFS (target -14.0), true peak -1.0 dBTP (ceiling -1.0), LRA 2.5 LU, max momentary -9.8 LUFS
- Limiter: max gain reduction 1.9 dB
- Stems (pre-master): voice -16.1, sfx -21.1, wind -inf, music -30.4, ambience -41.0 LUFS
- 16 sound events: creak, heartbeat, hitlow, murmur, pant, phone, ring, static, steps, vo_full

## Checks
- PASS  loudness -14.0 LUFS (target -14.0)
- PASS  true peak -1.0 dBTP (<= -1.0)
- PASS  limiter 1.9 dB (<= 3)
- FAIL  sound effects 15 = 19.3/min (<= 16)
- PASS  low end between words: -17 dB re voice (> -24)
- PASS  air between words: -22 dB re voice (> -36)
