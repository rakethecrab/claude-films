# Sound report: martunis
- Length 25.850 s (1240800 samples @ 48000 Hz), picture 25.850 s
- Integrated -14.0 LUFS (target -14.0), true peak -1.0 dBTP (ceiling -1.0), LRA 2.0 LU, max momentary -10.0 LUFS
- Limiter: max gain reduction 1.1 dB
- Stems (pre-master): voice -16.1, sfx -20.1, wind -inf, music -30.5, ambience -41.0 LUFS
- 9 sound events: bigsplash, blast, heartbeat, steps, thump, vo_full, wade

## Checks
- PASS  loudness -14.0 LUFS (target -14.0)
- PASS  true peak -1.0 dBTP (<= -1.0)
- PASS  limiter 1.1 dB (<= 3)
- FAIL  sound effects 8 = 18.6/min (<= 16)
- PASS  low end between words: -14 dB re voice (> -24)
- PASS  air between words: -32 dB re voice (> -36)
