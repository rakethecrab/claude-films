# Generates a film's voiceover with Kokoro (Apache-2.0, runs locally): one WAV per line + timings.json.
# Each line is spoken sentence by sentence with natural pauses in between (a documentary narrator breathes;
# one long synthesized string sounds robotic). Usage: python3 voice/tts.py <film>
import json, os, re, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
film = sys.argv[1]
cfg = json.load(open(os.path.join(HERE, film, "script.json")))
k = Kokoro(os.path.join(HERE, "models", "kokoro-v1.0.int8.onnx"), os.path.join(HERE, "models", "voices-v1.0.bin"))
lang = "en-gb" if cfg["voice"].startswith("b") else "en-us"
PAUSE = cfg.get("sentence_pause", 0.32)  # seconds between sentences


def say(text, speed):
    audio, sr = k.create(text, voice=cfg["voice"], speed=speed, lang=lang)
    a = np.asarray(audio, float)
    nz = np.flatnonzero(np.abs(a) > 0.01 * np.abs(a).max())
    return a[max(0, nz[0] - int(0.02 * sr)): nz[-1] + int(0.06 * sr)], sr


out = {}
for line in cfg["lines"]:
    sentences = [s for s in re.split(r"(?<=[.!?])\s+", line["text"].strip()) if s]
    parts, sr = [], 24000
    for i, s in enumerate(sentences):
        # short punchy sentences a touch slower, long explanatory ones at the base pace
        speed = cfg.get("speed", 1.0) * (0.94 if len(s.split()) <= 4 else 1.0)
        a, sr = say(s, speed)
        parts.append(a)
        if i < len(sentences) - 1:
            parts.append(np.zeros(int(PAUSE * sr)))
    a = np.concatenate(parts)
    sf.write(os.path.join(HERE, film, line["id"] + ".wav"), a, sr)
    out[line["id"]] = {"text": line["text"], "seconds": round(len(a) / sr, 3)}
    print(f'{line["id"]}: {len(a)/sr:5.2f}s  {line["text"]}')
json.dump({"sr": sr, "lines": out}, open(os.path.join(HERE, film, "timings.json"), "w"), indent=1)
