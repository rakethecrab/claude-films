#!/usr/bin/env python3
"""Start a new vertical film from the approved AIR POCKET template.

Usage (from the project folder):
  python3 scripts/new_film.py <film> <CompName> "TITLE LINE 1" "TITLE LINE 2" ["LINE 2 AFTER THE FLIP"]
  e.g. python3 scripts/new_film.py thenote TheNote "33 MEN TRAPPED 700 METERS UNDERGROUND." "NOBODY KNOWS THEY'RE ALIVE."

Creates src/films/<film>/{timeline.ts,sets.tsx,<CompName>.tsx}, audio/<film>/{music.py,mix.json},
voice/<film>/script.json (ElevenLabs settings + a placeholder script with {tags}), a placeholder words.json and a
silent soundtrack so the project builds and previews at once, registers the composition in src/Root.tsx and
the film in films.json. Next: write the real script (with {tags}), run voice/tts_eleven.py, build the sets.
"""
import json
import os
import re
import sys

import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TPL = os.path.join(ROOT, "templates", "vertical")


def main():
    if len(sys.argv) < 5:
        sys.exit(__doc__)
    film, comp, line1, line2 = sys.argv[1:5]
    after = sys.argv[5] if len(sys.argv) > 5 else line2
    # channel rule: the title is EXACTLY 2 short lines so it can be big at eye level
    for label, txt, lim in (("line 1", line1, 24), ("line 2", line2, 20), ("line 2 after the flip", after, 21)):
        if len(txt) > lim:
            sys.exit(f"title {label} is {len(txt)} characters ({txt!r}); keep it <= {lim} so the title stays big")
    if not re.fullmatch(r"[a-z][a-z0-9]*", film) or not re.fullmatch(r"[A-Z][A-Za-z0-9]*", comp):
        sys.exit("film = lowercase letters/digits (e.g. thenote); CompName = CamelCase (e.g. TheNote)")
    films_path = os.path.join(ROOT, "films.json")
    films = json.load(open(films_path))
    if film in films or os.path.exists(os.path.join(ROOT, "src", "films", film)):
        sys.exit(f"{film} already exists")
    title = film.upper()
    sub = {"__FILM__": film, "__COMP__": comp, "__CONST__": comp.upper(), "__TITLE__": title,
           "__LINE1__": line1.replace('"', '\\"'), "__LINE2__": line2.replace('"', '\\"'), "__LINE2_AFTER__": after.replace('"', '\\"')}
    fill = lambda txt: re.sub("|".join(map(re.escape, sub)), lambda m: sub[m.group(0)], txt)

    dests = {
        "timeline.ts": os.path.join(ROOT, "src", "films", film, "timeline.ts"),
        "sets.tsx": os.path.join(ROOT, "src", "films", film, "sets.tsx"),
        "Film.tsx": os.path.join(ROOT, "src", "films", film, f"{comp}.tsx"),
        "music.py": os.path.join(ROOT, "audio", film, "music.py"),
        "mix.json": os.path.join(ROOT, "audio", film, "mix.json"),
        "script.json": os.path.join(ROOT, "voice", film, "script.json"),
    }
    for src, dst in dests.items():
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        tpl = os.path.join(TPL, src + ".tpl") if os.path.exists(os.path.join(TPL, src + ".tpl")) else os.path.join(TPL, src)
        open(dst, "w").write(fill(open(tpl).read()))

    # placeholder narration timings (1.6 s per sentence) so everything compiles before the real voice exists
    cfg = json.load(open(dests["script.json"]))
    sents, words, t = [], [], 0.12
    for bi, beat in enumerate(cfg["beats"]):
        for si, s in enumerate(re.split(r"(?<=[.!?])\s+", beat.strip())):
            s = re.sub(r"^\[[\d.]+\]\s*", "", s)
            tags = re.findall(r"\{(\w+)\}", s)
            s = re.sub(r"\{\w+\}\s*", "", s).strip()
            ws = s.split()
            sw = [{"w": w.replace("*", "").replace("^", ""), "key": w.startswith(("*", "^")), **({"hot": True} if w.startswith("^") else {}), "beat": bi, "sent": f"{bi}.{si}",
                   "s": round(t + k * 0.3, 3), "e": round(t + k * 0.3 + 0.28, 3)} for k, w in enumerate(ws)]
            words += sw
            sents.append({"id": f"{bi}.{si}", "beat": bi, "s": sw[0]["s"], "e": sw[-1]["e"], "text": " ".join(x["w"] for x in sw), **({"tag": tags[0]} if tags else {})})
            t = sw[-1]["e"] + 0.4
    json.dump({"duration": round(t, 3), "beats": [], "sentences": sents, "words": words, "placeholder": True},
              open(os.path.join(ROOT, "voice", film, "words.json"), "w"), indent=1)
    sf.write(os.path.join(ROOT, "voice", film, "vo.wav"), np.zeros(int(44100 * t)), 44100)  # silent until the real voice
    wav = os.path.join(ROOT, "public", "audio", f"{film}-film.wav")
    sf.write(wav, np.zeros((int(48000 * (t + 1)), 2)), 48000)

    # register the composition
    root_tsx = os.path.join(ROOT, "src", "Root.tsx")
    r = open(root_tsx).read()
    imp = f'import {{ {comp}, {comp.upper()}_DURATION }} from "./films/{film}/{comp}";\n'
    r = r.replace('export const RemotionRoot', imp + "\nexport const RemotionRoot", 1) if imp not in r else r
    r = r.replace("    <>\n", f'    <>\n      <Composition id="{comp}" component={{{comp}}} durationInFrames={{{comp.upper()}_DURATION}} fps={{60}} width={{1080}} height={{1920}} />\n', 1)
    open(root_tsx, "w").write(r)
    films[film] = {"comp": comp, "out": film, "short": True, "tail": 0.8}
    json.dump(films, open(films_path, "w"), indent=1)

    print(f"created {film} ({comp}):")
    for d in dests.values():
        print("  " + os.path.relpath(d, ROOT))
    print("next: write voice/%s/script.json (keep {tags} on key lines) -> python3 voice/tts_eleven.py %s" % (film, film))


if __name__ == "__main__":
    main()
