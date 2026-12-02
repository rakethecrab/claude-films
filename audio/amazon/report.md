# Sound report: amazon
- Length 27.267 s (1308800 samples @ 48000 Hz), picture 27.267 s
- Integrated -14.0 LUFS (target -14.0), true peak -1.4 dBTP (ceiling -1.0), LRA 1.7 LU, max momentary -10.9 LUFS
- Limiter: max gain reduction -0.0 dB
- Stems (pre-master): voice -16.1, sfx -27.6, wind -inf, music -30.5, ambience -41.0 LUFS
- 10 sound events: creak, heartbeat, murmur, pour, rotor, rustle, steps, vo_full

## Checks
- PASS  loudness -14.0 LUFS (target -14.0)
- PASS  true peak -1.4 dBTP (<= -1.0)
- PASS  limiter -0.0 dB (<= 3)
- FAIL  sound effects 9 = 19.8/min (<= 16)
- PASS  low end between words: -14 dB re voice (> -24)
- PASS  air between words: -24 dB re voice (> -36)
