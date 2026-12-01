# Voiceover with ElevenLabs (the user's chosen voice). Usage: python3 voice/tts_eleven.py <film>
# Reads voice/<film>/script.json:  {"eleven": {"voice_id", "model", "speed", "stability", "similarity", "style",
#   "sent_gap", "beat_gap"}, "beats": [...]}  (same *keyword* markup as tts2.py).
# Each SENTENCE is generated on its own, with the neighbouring sentences passed as context (previous_text /
# next_text) so the delivery still flows; that lets us set the pauses ourselves (sent_gap inside a beat, beat_gap
# between beats). ElevenLabs returns per-character timestamps, so word timings are exact (no speech recognizer).
# The API key is injected by the session's network proxy; no key lives in this file.
# Writes voice/<film>/vo.wav (44.1 kHz mono) and voice/<film>/words.json (same format as tts2.py).
import base64, hashlib, json, os, re, subprocess, sys, time, urllib.request
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
film = sys.argv[1]
cfg = json.load(open(os.path.join(HERE, film, "script.json")))
E = cfg["eleven"]
SR = 44100
CACHE = os.path.join(HERE, film, "eleven_cache")
os.makedirs(CACHE, exist_ok=True)


def tts(text, prev, nxt, ov=None):
    # ov = per-line overrides, e.g. a second (library) voice for one quoted line: "voices": {"quote": {"voice_id": ...}}
    V = {**E, **(ov or {})}
    body = {
        "text": text, "model_id": V.get("model", "eleven_multilingual_v2"),
        "previous_text": prev, "next_text": nxt,
        "voice_settings": {"stability": V.get("stability", 0.35), "similarity_boost": V.get("similarity", 0.8),
                           "style": V.get("style", 0.35), "use_speaker_boost": True, "speed": V.get("speed", 0.9)},
    }
    if ov:  # a different speaker: no context from the narrator's lines
        body["previous_text"], body["next_text"] = "", ""
    vid = V["voice_id"]
    key = hashlib.md5((vid + json.dumps(body, sort_keys=True)).encode()).hexdigest()  # the voice is part of the key
    path = os.path.join(CACHE, key + ".json")
    if os.path.exists(path):
        return json.load(open(path))
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128"
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
            d = json.load(urllib.request.urlopen(req, timeout=120))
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


# sentences per beat. A sentence may start with "[1.2]" = a dramatic pause (seconds) before it, and may carry a
# "{name}" tag (e.g. "{flip} And *flips*.") so the shot list, counters, music and sound refer to lines by NAME,
# not by number. Tags are stripped before synthesis (they never change the audio or the cache).
PAUSE = re.compile(r"^\[(\d+(?:\.\d+)?)\]\s*")
TAG = re.compile(r"\{(\w+)\}\s*")
beats = [re.split(r"(?<=[.!?])\s+|(?<=:)\s+(?=\[|\{)", b.strip()) for b in cfg["beats"]]  # "say: [1.0] {quote} ..." splits too
flat, pauses, tags = [], {}, {}
for bi, b in enumerate(beats):
    for si, s in enumerate(b):
        m = PAUSE.match(s)
        if m:
            pauses[len(flat)] = float(m.group(1))
            s = s[m.end():]
        found = TAG.findall(s)
        if found:
            for tg in found:
                if tg in tags.values():
                    sys.exit(f"tag {{{tg}}} is used twice")
            tags[len(flat)] = found[0]
            s = TAG.sub("", s).strip()
        flat.append((bi, si, s))
clean = lambda s: s.replace("*", "").replace("^", "")  # *word* = keyword, ^word^ = danger word (red caption)
parts, words, sentences, beat_spans = [], [], [], []
t = 0.12
parts.append(np.zeros(int(0.12 * SR)))
for n, (bi, si, sent) in enumerate(flat):
    prev = " ".join(clean(x[2]) for x in flat[max(0, n - 3):n])
    nxt = " ".join(clean(x[2]) for x in flat[n + 1:n + 3])
    d = tts(clean(sent), prev, nxt, E.get("voices", {}).get(tags.get(n)))
    a = decode(d["audio_base64"])
    al = d["alignment"]
    chars, cs, ce = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    # trim tightly at the edges. Head: start 30 ms before the first letter (drops any in-breath before it).
    # Tail: follow the last word's natural decay, but stop as soon as it falls quiet OR a new sound starts
    # (with next_text as context ElevenLabs sometimes begins the next breath/word at the end of a clip; that
    # leaked onset was audible as "the start of the next line, cut off"). Never more than 0.25 s after it.
    first = next(i for i, c in enumerate(chars) if c.strip())
    last = max(i for i, c in enumerate(chars) if c.strip())
    a0 = max(0.0, cs[first] - 0.03)
    hop = int(0.005 * SR)
    env = np.sqrt(np.convolve(a ** 2, np.ones(hop * 2) / (hop * 2), mode="same"))
    peak = env.max() + 1e-9
    i_end = int(ce[last] * SR)
    i_max = min(len(a), int((ce[last] + 0.25) * SR))
    lo = env[i_end] if i_end < len(env) else 0
    i = i_end
    quiet = 0
    while i < i_max:
        lo = min(lo, env[i])
        if env[i] < 0.025 * peak:
            quiet += hop
            if quiet >= int(0.03 * SR):
                break
        else:
            quiet = 0
        if env[i] > max(3 * lo, 0.05 * peak) and i > i_end + int(0.04 * SR):  # a new sound is starting: cut before it
            i -= hop * 2
            break
        i += hop
    a1 = max(ce[last] + 0.02, i / SR)
    seg = a[int(a0 * SR): int(a1 * SR)].copy()
    seg[: int(0.015 * SR)] *= np.linspace(0, 1, int(0.015 * SR))
    ft = min(len(seg) // 3, int(0.04 * SR))
    seg[-ft:] *= np.linspace(1, 0, ft)
    # words from the character alignment (text sent == clean(sent), so indices line up)
    raw_words = sent.split()
    pos = 0
    text = clean(sent)
    sw = []
    for w in raw_words:
        cw = clean(w)
        i0 = text.index(cw, pos)
        i1 = i0 + len(cw) - 1
        pos = i1 + 1
        sw.append({"w": cw, "key": w.startswith("*") or w.startswith("^"), **({"hot": True} if w.startswith("^") else {}), "beat": bi, "sent": f"{bi}.{si}",
                   "s": round(t + cs[i0] - a0, 3), "e": round(t + ce[i1] - a0, 3)})
    words += sw
    sentences.append({"id": f"{bi}.{si}", "beat": bi, "s": sw[0]["s"], "e": sw[-1]["e"], "text": " ".join(x["w"] for x in sw), **({"tag": tags[n]} if n in tags else {})})
    if si == 0:
        beat_spans.append([t, 0])
    parts.append(seg)
    t += len(seg) / SR
    beat_spans[-1][1] = t
    if n < len(flat) - 1:
        gap = pauses.get(n + 1, E.get("beat_gap", 0.65) if flat[n + 1][0] != bi else E.get("sent_gap", 0.3))
        parts.append(np.zeros(int(gap * SR)))
        t += gap
    print(f"{sw[0]['s']:6.2f}-{sw[-1]['e']:6.2f}  {sentences[-1]['text']}")

vo = np.concatenate(parts + [np.zeros(int(0.3 * SR))])
vo = vo / (np.abs(vo).max() + 1e-9) * 0.9
sf.write(os.path.join(HERE, film, "vo.wav"), vo, SR)
json.dump({"duration": round(len(vo) / SR, 3), "beats": [{"s": round(a, 3), "e": round(b, 3)} for a, b in beat_spans], "sentences": sentences, "words": words},
          open(os.path.join(HERE, film, "words.json"), "w"), indent=1)
wc = len(words)
print(f"voice: {len(vo) / SR:.2f}s, {wc} words, {wc / (len(vo) / SR) * 60:.0f} wpm, {len(sentences)} sentences")

# ---- automatic checks (pass/fail), so nobody has to measure by hand
films = json.load(open(os.path.join(HERE, "..", "films.json"))) if os.path.exists(os.path.join(HERE, "..", "films.json")) else {}
fc = films.get(film, {})
tail = fc.get("tail", 0.8)
total = len(vo) / SR + tail
wpm = wc / (len(vo) / SR) * 60
gap_db = []
for a_, b_ in zip(sentences, sentences[1:]):
    g0, g1 = a_["e"] + 0.3, b_["s"] - 0.05
    if g1 - g0 > 0.03:
        seg_ = vo[int(g0 * SR):int(g1 * SR)]
        gap_db.append(20 * np.log10(np.sqrt(np.mean(seg_ ** 2)) + 1e-9))
loud_gap = max(gap_db) if gap_db else -200
ok = lambda c: "PASS" if c else "FAIL"
print("---- voice checks")
if fc.get("short", True):
    print(f"{ok(total <= 59.0)}  length {total:.2f} s incl. {tail} s tail (Shorts: <= 59 s)")
print(f"{ok(135 <= wpm <= 155)}  pace {wpm:.0f} wpm (target 140-150)")
print(f"{ok(loud_gap < -50)}  gaps between lines are silent (loudest {loud_gap:.0f} dBFS)")
named = [x for x in sentences if "tag" in x]
print(f"INFO  {len(named)} named lines: " + ", ".join(f"{{{x['tag']}}}" for x in named))

