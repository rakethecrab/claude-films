# Voiceover with ElevenLabs (the user's chosen voice), generated so it FLOWS. Usage: python3 voice/tts_eleven.py <film>
# Reads voice/<film>/script.json: {"eleven": {"voice_id", "model", "speed", "stability", "similarity", "style",
#   "max_gap"}, "beats": [...]}  (*keyword* = amber, ^word^ = red, {tag} = named line, [1.3] = written pause).
#
# Why this way (measured against the reference Shorts, see NOTES.md): generating every sentence on its own made the
# voice restart its energy on every line, ElevenLabs sometimes chopped the last word or leaked the next line's onset,
# and the trailing silence of every clip piled up (24 s of a 55 s film was silence). Now:
#   * every RUN of lines between two written pauses is ONE request (the voice carries through the lines),
#   * sentences are found with the per-character timestamps (ending on the last LETTER: the period's timestamp is
#     stretched to the end of the clip), and the natural pause between two lines is kept but capped at `max_gap`
#     (silence is removed from the quietest middle of the pause, with short crossfades; never inside a word),
#   * written pauses ([1.3]) become exact silences between runs,
#   * checks: FAIL if a run ends while the voice is still sounding (cut off), real gaps are measured from the audio.
# The API key is injected by the session's network proxy; no key lives in this file. Responses are cached.
import base64, hashlib, json, os, re, subprocess, sys, time, urllib.request
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
film = sys.argv[1]
cfg = json.load(open(os.path.join(HERE, film, "script.json")))
E = cfg["eleven"]
SR = 44100
MAX_GAP = E.get("max_gap", 0.22)
SENT_GAP = E.get("sent_gap", 0.28)   # every sentence end gets this pause (trimmed or padded)
COMMA_GAP = E.get("comma_gap", 0.2)  # pauses inside a sentence are capped here
CACHE = os.path.join(HERE, film, "eleven_cache")
os.makedirs(CACHE, exist_ok=True)


def tts(text, prev, nxt, voice=None):
    # voice: None = the narrator, or a name from E["voices"] (a second voice for a quoted line, e.g. "@gilbert")
    V = {**E, **(E.get("voices", {}).get(voice, {}) if voice else {})}
    if voice and voice not in E.get("voices", {}):
        sys.exit(f"unknown voice @{voice}: add it to eleven.voices in script.json")
    body = {
        "text": text, "model_id": V.get("model", "eleven_multilingual_v2"),
        "previous_text": prev, "next_text": nxt,
        "voice_settings": {"stability": V.get("stability", 0.35), "similarity_boost": V.get("similarity", 0.8),
                           "style": V.get("style", 0.4), "use_speaker_boost": True, "speed": V.get("speed", 1.05)},
    }
    E_vid = V["voice_id"]
    key = hashlib.md5((E_vid + json.dumps(body, sort_keys=True)).encode()).hexdigest()
    path = os.path.join(CACHE, key + ".json")
    if os.path.exists(path):
        return json.load(open(path))
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{E_vid}/with-timestamps?output_format=mp3_44100_128"
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
            d = json.load(urllib.request.urlopen(req, timeout=300))
            json.dump(d, open(path, "w"))
            return d
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:300]
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(2 * (attempt + 1)); continue
            sys.exit(f"ElevenLabs error {e.code}: {msg}")


def decode(b64):
    mp3 = base64.b64decode(b64)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-f", "f32le", "-ac", "1", "-ar", str(SR), "pipe:1"], input=mp3, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)


def envelope(a, win=0.01):
    n = max(1, int(win * SR))
    return np.sqrt(np.convolve(a ** 2, np.ones(n) / n, mode="same"))


# ---- parse: sentences, tags, written pauses; runs = groups of sentences between written pauses
PAUSE = re.compile(r"^\[(\d+(?:\.\d+)?)\]\s*")
TAG = re.compile(r"\{(\w+)\}\s*")
# <spoken|shown>: the voice says "spoken", the caption shows "shown" as ONE word (digits: <thirteen point seven|*13.7°C*>)
SPOKEN = re.compile(r"<([^|>]+)\|([^>]+)>")
clean = lambda s: SPOKEN.sub(lambda m: m.group(1), s).replace("*", "").replace("^", "")
TOKEN = re.compile(r"\S*<[^>]+>\S*|\S+")
VOICE = re.compile(r"^@(\w+)\s+")
flat, seen = [], set()
for bi, b in enumerate(cfg["beats"]):
    for si, s in enumerate(re.split(r"(?<=[.!?])\s+", b.strip())):
        pause = None
        m = PAUSE.match(s)
        if m:
            pause = float(m.group(1)); s = s[m.end():]
        found = TAG.findall(s)
        for tg in found:
            if tg in seen:
                sys.exit(f"tag {{{tg}}} is used twice")
            seen.add(tg)
        s = TAG.sub("", s).strip()
        voice = None
        mv = VOICE.match(s)
        if mv:
            voice = mv.group(1); s = s[mv.end():]
        flat.append({"bi": bi, "si": si, "raw": s, "text": clean(s), "pause": pause, "tag": found[0] if found else None, "voice": voice})
runs = [[]]
for n, f in enumerate(flat):
    # a new run at a written pause, and around every line in another voice (a quote is its own request)
    if runs[-1] and (f["pause"] is not None or f["voice"] != flat[runs[-1][-1]]["voice"]):
        runs.append([])
    runs[-1].append(n)

parts, words, sentences = [np.zeros(int(0.12 * SR))], [], []
t = 0.12
cutoff = []
for ri, run in enumerate(runs):
    text = " ".join(flat[n]["text"] for n in run)
    prev = " ".join(flat[n]["text"] for n in runs[ri - 1][-3:]) if ri else ""
    nxt = " ".join(flat[n]["text"] for n in runs[ri + 1][:3]) if ri + 1 < len(runs) else ""
    d = tts(text, prev, nxt, flat[run[0]]["voice"])
    a = decode(d["audio_base64"])
    al = d["alignment"]
    chars, cs, ce = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    assert "".join(chars) == text, "alignment text mismatch"
    env = envelope(a)
    peak = env.max() + 1e-9
    # character span of every sentence in the run, and of every word
    spans, pos = [], 0
    for n in run:
        i0 = text.index(flat[n]["text"], pos); i1 = i0 + len(flat[n]["text"]) - 1; pos = i1 + 1
        spans.append((i0, i1))
    letters = lambda i0, i1: [i for i in range(i0, i1 + 1) if chars[i].isalnum()]
    # run edges: start 30 ms before the first letter; end where the last word has decayed (-40 dB) after its letter
    first = letters(*spans[0])[0]
    last = letters(*spans[-1])[-1]
    r0 = max(0.0, cs[first] - 0.03)
    i = int(ce[last] * SR)
    lim = min(len(a) - 1, int((ce[last] + 0.45) * SR))
    while i < lim and env[i] > 0.01 * peak:
        i += int(0.005 * SR)
    r1 = min(len(a) / SR, i / SR + 0.04)
    if 20 * np.log10(env[min(len(env) - 1, int(r1 * SR) - 1)] / peak) > -35:
        cutoff.append(f"run {ri + 1} ('{text[-30:]}') ends while the voice still sounds")
    # pauses: every word boundary in the run is measured in the audio. Sentence ends get a steady pause (SENT_GAP:
    # trimmed if longer, padded with silence if ElevenLabs ran the sentences together); commas and other pauses
    # inside a sentence are capped at COMMA_GAP. (Capping only the sentence gaps made full stops SHORTER than
    # commas, which the user heard as unnatural pauses.) Edits are cut/padded at the quietest point of the pause.
    edits = []  # (position_s, delta_s): delta > 0 removes [pos, pos+delta]; delta < 0 inserts -delta of silence at pos
    alnum = [i for i, ch in enumerate(chars) if ch.isalnum()]
    first_i, last_i = letters(*spans[0])[0], letters(*spans[-1])[-1]
    for i_prev, i_next in zip(alnum, alnum[1:]):
        between = "".join(chars[i_prev + 1:i_next])
        if not between.strip(" \"'") and " " not in between:
            continue  # inside a word
        if i_prev < first_i or i_next > last_i:
            continue
        sentence_end = any(c in between for c in ".!?")
        e, s_ = ce[i_prev], cs[i_next]
        g0 = int(e * SR)
        while g0 < int(s_ * SR) and env[g0] > 0.02 * peak:
            g0 += int(0.005 * SR)
        g1 = int(s_ * SR)
        while g1 > g0 and env[g1 - 1] > 0.02 * peak:
            g1 -= int(0.005 * SR)
        gap = max(0.0, (g1 - g0) / SR)
        m0, m1 = g0 + int(0.03 * SR), g1 - int(0.03 * SR)
        c = (m0 + int(np.argmin(env[m0:m1]))) / SR if m1 > m0 + 10 else (g0 + g1) / 2 / SR
        target = SENT_GAP if sentence_end else COMMA_GAP
        if gap > target + 0.02:
            rm = gap - target
            x0 = max(g0 / SR + 0.02, min(c - rm / 2, g1 / SR - 0.02 - rm))
            edits.append((x0, rm))
        elif sentence_end and gap < target - 0.02:
            edits.append((c, -(target - gap)))
    edits.sort()
    # splice the run: removals get 8 ms crossfades, insertions are pure silence
    xf = int(0.008 * SR)
    seg, cur = [], int(r0 * SR)
    for pos, dl in edits:
        seg.append(a[cur:int(pos * SR)].copy())
        if dl > 0:
            cur = int((pos + dl) * SR)
            seg.append(None)  # marker: crossfade here
        else:
            cur = int(pos * SR)
            seg.append(np.zeros(int(-dl * SR)))
    seg.append(a[cur:int(r1 * SR)].copy())
    out = seg[0]
    fade_next = False
    for p in seg[1:]:
        if p is None:
            fade_next = True
            continue
        if fade_next and len(out) > xf and len(p) > xf:
            ramp = np.linspace(0, 1, xf)
            out = np.concatenate([out[:-xf], out[-xf:] * (1 - ramp) + p[:xf] * ramp, p[xf:]])
        else:
            out = np.concatenate([out, p])
        fade_next = False
    out[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
    out[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
    # time map: original run time -> output time
    def tm(x):
        y = x - r0
        for pos, dl in edits:
            if dl > 0:
                if x >= pos + dl:
                    y -= dl + xf / SR
                elif x > pos:
                    y -= (x - pos)
            elif x >= pos:
                y += -dl
        return t + y
    for k, n in enumerate(run):
        f = flat[n]
        i0, _ = spans[k]
        sw, wpos = [], 0
        for w in TOKEN.findall(f["raw"]):
            cw = clean(w)  # what the voice says (found in the alignment)
            m_ = SPOKEN.search(w)
            if m_:  # <spoken|shown>: time it by the spoken words, caption it with the shown form
                cw = clean(w[:m_.start()] + m_.group(1) + w[m_.end():])
                w = w[:m_.start()] + m_.group(2) + w[m_.end():]
            j0 = f["text"].index(cw, wpos); j1 = j0 + len(cw) - 1; wpos = j1 + 1
            lt = letters(i0 + j0, i0 + j1) or [i0 + j0]
            sw.append({"w": clean(w), "key": w.lstrip("\"'(").startswith(("*", "^")), **({"hot": True} if w.lstrip("\"'(").startswith("^") else {}), "beat": f["bi"], "sent": f"{f['bi']}.{f['si']}",
                       "s": round(tm(cs[lt[0]]), 3), "e": round(tm(ce[lt[-1]]), 3)})
        words += sw
        sentences.append({"id": f"{f['bi']}.{f['si']}", "beat": f["bi"], "s": sw[0]["s"], "e": sw[-1]["e"], "text": " ".join(x["w"] for x in sw), **({"tag": f["tag"]} if f["tag"] else {})})
        print(f"{sw[0]['s']:6.2f}-{sw[-1]['e']:6.2f}  {sentences[-1]['text']}")
    parts.append(out)
    t += len(out) / SR
    if ri + 1 < len(runs):
        p = flat[runs[ri + 1][0]]["pause"]
        if p is None:  # a voice change (quote) without a written pause: a short natural gap
            p = E.get("voice_gap", 0.18)
        parts.append(np.zeros(int(p * SR))); t += p

vo = np.concatenate(parts + [np.zeros(int(0.3 * SR))])
vo = vo / (np.abs(vo).max() + 1e-9) * 0.9
sf.write(os.path.join(HERE, film, "vo.wav"), vo, SR)
beats = {}
for s in sentences:
    beats.setdefault(s["beat"], [s["s"], s["e"]])[1] = s["e"]
json.dump({"duration": round(len(vo) / SR, 3), "beats": [{"s": a, "e": b} for a, b in beats.values()], "sentences": sentences, "words": words},
          open(os.path.join(HERE, film, "words.json"), "w"), indent=1)
wc = len(words)
dur = len(vo) / SR
print(f"voice: {dur:.2f}s, {wc} words, {wc / dur * 60:.0f} wpm, {len(sentences)} sentences in {len(runs)} runs")

# ---- automatic checks
films = json.load(open(os.path.join(HERE, "..", "films.json"))) if os.path.exists(os.path.join(HERE, "..", "films.json")) else {}
fc = films.get(film, {})
tail = fc.get("tail", 0.8)
total = dur + tail
ok = lambda c: "PASS" if c else "FAIL"
envv = envelope(vo, 0.02)
thr = envv.max() * 10 ** (-35 / 20)
quiet = envv < thr
gaps, run_len = [], 0
for q in quiet[int(0.15 * SR):int((dur - 0.35) * SR)]:
    if q:
        run_len += 1
    elif run_len:
        if run_len > 0.08 * SR:
            gaps.append(run_len / SR)
        run_len = 0
long_gaps = [g for g in gaps if g > 0.42]  # the genre leader never pauses longer than ~0.42 s (written pauses excepted)
written = len(runs) - 1  # written pauses + voice changes
print("---- voice checks")
if fc.get("short", True):
    print(f"{ok(total <= 59.0)}  length {total:.2f} s incl. {tail} s tail (Shorts: <= 59 s)")
print(f"{ok(170 <= wc / dur * 60 <= 215)}  pace {wc / dur * 60:.0f} wpm (target 175-210: flowing but never rushed; the user found 210+ too fast)")
print(f"{ok(not cutoff)}  no line is cut off" + ("" if not cutoff else ": " + "; ".join(cutoff)))
print(f"{ok(len(long_gaps) <= written)}  pauses: {len(gaps)} gaps, median {np.median(gaps) if gaps else 0:.2f} s, "
      f"{len(long_gaps)} longer than 0.42 s ({written} written pauses allowed)")
named = [x for x in sentences if "tag" in x]
print(f"INFO  {len(named)} named lines: " + ", ".join(f"{{{x['tag']}}}" for x in named))
