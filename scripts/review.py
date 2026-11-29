#!/usr/bin/env python3
"""One-command visual review of a film: renders one still per shot and tiles them into labelled contact sheets.

Usage (from the project folder):
  python3 scripts/review.py airpocket                 # every shot
  python3 scripts/review.py airpocket --shots 3,10-14 # only some shots (after a fix)
  python3 scripts/review.py airpocket --at 0.3        # where in each shot to grab the still (0..1, default 0.75)

Writes out/review/<film>/sheet_N.jpg (12 shots per sheet, each labelled "number {tag} first words") and prints
their paths. Uses films.json for the composition id and the end tail, and voice/<film>/words.json for the shots,
so it always matches the current narration.
"""
import argparse
import glob
import json
import os
import subprocess
import sys
import textwrap

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 60


def parse_shots(spec, n):
    if not spec:
        return list(range(n))
    out = []
    for part in spec.split(","):
        if "-" in part:
            a, b = part.split("-")
            out += list(range(int(a), int(b) + 1))
        else:
            out.append(int(part))
    return [i for i in out if 0 <= i < n]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("film")
    ap.add_argument("--shots", default="")
    ap.add_argument("--at", type=float, default=0.75)
    ap.add_argument("--scale", type=float, default=0.3)
    ap.add_argument("--cuts", action="store_true", help="one still per cut (inserts included) instead of per sentence")
    args = ap.parse_args()

    films = json.load(open(os.path.join(ROOT, "films.json")))
    if args.film not in films:
        sys.exit(f"{args.film} is not in films.json")
    cfg = films[args.film]
    words = json.load(open(os.path.join(ROOT, "voice", args.film, "words.json")))
    S = words["sentences"]
    f = lambda s: round(s * FPS)
    starts = [0 if i == 0 else f(s["s"]) - 4 for i, s in enumerate(S)]
    end = f(words["duration"] + cfg.get("tail", 0.8))
    ends = starts[1:] + [end]
    shots = parse_shots(args.shots, len(S))
    frames = [int(starts[i] + (ends[i] - starts[i]) * args.at) for i in shots]
    cut_labels = {}
    if args.cuts:  # one still per CUT (inserts included), from the timeline export
        subprocess.run(["node", "scripts/export-timeline.mjs", args.film], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
        cuts = json.load(open(os.path.join(ROOT, "audio", args.film, "events.json")))["cuts"]
        cuts = [c for c in cuts if c["i"] in shots]
        frames = [int(c["from"] + (c["to"] - c["from"]) * args.at) for c in cuts]
        shots = [c["i"] for c in cuts]
        cut_labels = {fr: f"{c['set']}/{c['act']}" for fr, c in zip(frames, cuts)}

    out = os.path.join(ROOT, "out", "review", args.film)
    os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, "*.jpg")):
        os.remove(old)
    stills = os.path.join(out, "stills")
    subprocess.run(["node", "scripts/stills.mjs", cfg["comp"], stills, ",".join(map(str, frames)), str(args.scale)],
                   cwd=ROOT, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
    tiles = []
    for i, fr in zip(shots, frames):
        im = Image.open(os.path.join(stills, f"f{fr:05d}.jpg"))
        w, h = im.size
        im = im.crop((0, int(h * 0.03), w, int(h * 0.99)))  # title + picture + counters (drop the empty bands)
        lab = Image.new("RGB", (im.width, 40), (20, 20, 28))
        d = ImageDraw.Draw(lab)
        tag = f" {{{S[i]['tag']}}}" if "tag" in S[i] else ""
        text = f"{i}{tag} [{cut_labels[fr]}] {S[i]['text']}" if fr in cut_labels else f"{i}{tag} {S[i]['text']}"
        lines = textwrap.wrap(text, 34)[:2]
        for li, line in enumerate(lines):
            d.text((6, 3 + li * 18), line, font=font, fill=(235, 235, 245) if li == 0 else (200, 200, 215))
        t = Image.new("RGB", (im.width, im.height + 40))
        t.paste(im, (0, 0))
        t.paste(lab, (0, im.height))
        tiles.append(t)
    per, cols = 12, 6
    paths = []
    for k in range(0, len(tiles), per):
        g = tiles[k:k + per]
        tw, th = g[0].size
        rows = (len(g) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * tw, rows * th), (0, 0, 0))
        for j, t in enumerate(g):
            sheet.paste(t, ((j % cols) * tw, (j // cols) * th))
        p = os.path.join(out, f"sheet_{k // per + 1}.jpg")
        sheet.save(p, quality=85)
        paths.append(p)
    print(f"{len(tiles)} shots -> {len(paths)} sheet(s):")
    for p in paths:
        print("  " + p)


if __name__ == "__main__":
    main()
