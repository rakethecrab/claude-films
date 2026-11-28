#!/usr/bin/env python3
"""One-command final step: soundtrack -> render -> checks on the finished video -> a few sample frames -> backup zip.

Usage (from the project folder):
  python3 scripts/finish.py airpocket            # renders out/<out>.mp4 (name from films.json)
  python3 scripts/finish.py airpocket --name v2  # renders out/<out>-v2.mp4
  python3 scripts/finish.py airpocket --no-zip   # skip the project backup

Prints a short pass/fail summary. Sample frames: out/review/<film>/final.jpg.
"""
import argparse
import json
import os
import subprocess
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"


def run(cmd, **kw):
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        print(r.stdout[-2000:], r.stderr[-2000:])
        sys.exit(f"failed: {' '.join(cmd[:4])}")
    return r.stdout


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("film")
    ap.add_argument("--name", default="")
    ap.add_argument("--no-zip", action="store_true")
    args = ap.parse_args()
    cfg = json.load(open(os.path.join(ROOT, "films.json")))[args.film]
    ok = lambda c: "PASS" if c else "FAIL"

    # title rule check (2 short lines) straight from the composition file
    import re as _re, glob as _glob
    comp_file = next(iter(_glob.glob(os.path.join(ROOT, "src", "films", args.film, cfg["comp"] + ".tsx"))), None)
    title_checks = []
    if comp_file:
        src = open(comp_file).read()
        consts = dict(_re.findall(r'const (LINE\d) = "(.*?)";', src))
        blocks = " ".join(src[m.end():m.end() + 260].split("endNote")[0] for m in _re.finditer(r"header(?:After)?=", src))
        texts = _re.findall(r'text: (?:"(.*?)"|(LINE\d))', blocks)
        for a, b in texts:
            txt = a or consts.get(b, "")
            if txt and txt.isupper():
                title_checks.append(f"{ok(len(txt) <= 18)}  title line {txt!r} ({len(txt)} chars, <= 18 keeps it big)")
    print("1/4 soundtrack ...")
    out = run(["npm", "run", "sound", "--", args.film])
    checks = title_checks + [l.strip("- ").strip() for l in out.splitlines() if l.strip("- ").startswith(("PASS", "FAIL"))]

    name = cfg["out"] + (f"-{args.name}" if args.name else "")
    mp4 = os.path.join(ROOT, "out", f"{name}.mp4")
    print(f"2/4 render -> out/{name}.mp4 (a few minutes) ...")
    run(["npx", "remotion", "render", cfg["comp"], mp4, "--crf=18", "--concurrency=4", f"--browser-executable={CHROME}", "--log=error"])

    print("3/4 checking the video ...")
    probe = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_type,width,height,r_frame_rate", "-of", "json", mp4]))
    v = next(s for s in probe["streams"] if s["codec_type"] == "video")
    has_audio = any(s["codec_type"] == "audio" for s in probe["streams"])
    dur = float(probe["format"]["duration"])
    size_mb = int(probe["format"]["size"]) / 1e6
    checks += [
        f"{ok(v['width'] == 1080 and v['height'] == 1920 and v['r_frame_rate'] == '60/1')}  video {v['width']}x{v['height']} @ {v['r_frame_rate']} fps",
        f"{ok(has_audio)}  has a soundtrack",
    ]
    if cfg.get("short", True):
        checks.append(f"{ok(dur <= 59.5)}  length {dur:.2f} s (Shorts: under 60 s)")
    else:
        checks.append(f"INFO  length {dur:.2f} s")
    # sample frames: 6 evenly spaced
    rev = os.path.join(ROOT, "out", "review", args.film)
    os.makedirs(rev, exist_ok=True)
    ims = []
    for k in range(6):
        t = dur * (k + 0.5) / 6
        p = os.path.join(rev, f"final_{k}.png")
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", mp4, "-frames:v", "1", "-vf", "scale=270:-1", p])
        ims.append(Image.open(p))
    w, h = ims[0].size
    sheet = Image.new("RGB", (w * 6, h))
    for k, im in enumerate(ims):
        sheet.paste(im, (k * w, 0))
    sheet.save(os.path.join(rev, "final.jpg"), quality=85)
    for k in range(6):
        os.remove(os.path.join(rev, f"final_{k}.png"))

    if not args.no_zip:
        print("4/4 backup zip ...")
        parent = os.path.dirname(ROOT)
        zp = os.path.join(parent, "my-film.zip")
        if os.path.exists(zp):
            os.remove(zp)
        subprocess.run(["zip", "-qr", zp, os.path.basename(ROOT), "-x", "my-film/node_modules/*", "my-film/voice/models/*",
                        "my-film/out/*", "my-film/voice/*/eleven_cache/*"], cwd=parent, check=True)
        checks.append(f"INFO  backup {zp} ({os.path.getsize(zp) / 1e6:.0f} MB)")

    print(f"\nout/{name}.mp4  ({dur:.2f} s, {size_mb:.1f} MB)   sample frames: out/review/{args.film}/final.jpg")
    for c in checks:
        print("  " + c)
    if any(c.startswith("FAIL") for c in checks):
        sys.exit(1)


if __name__ == "__main__":
    main()
