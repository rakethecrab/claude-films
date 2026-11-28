# Voiceover v2 (documentary-explainer style). Usage: python3 voice/tts2.py <film>
# - voice = a Kokoro style BLEND (e.g. 70% am_fenrir + 30% am_eric): younger, wider pitch range than one voice
# - each BEAT (2-6 sentences) is synthesized in ONE call, so sentences flow instead of each ending in a full stop
# - long silences are squeezed (sentence pause ~0.38 s, never > 0.45 s); beats are joined with `beat_gap`
# - every word is timed by a local speech recognizer (Parakeet via sherpa-onnx), then aligned to the script, so
#   captions, keyword pops and cuts land exactly on the words
# Script markup: *word* = keyword pop. Writes voice/<film>/vo.wav (24 kHz) and voice/<film>/words.json.
import difflib, json, os, re, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
film = sys.argv[1]
cfg = json.load(open(os.path.join(HERE, film, "script.json")))
k = Kokoro(os.path.join(HERE, "models", "kokoro-v1.0.int8.onnx"), os.path.join(HERE, "models", "voices-v1.0.bin"))
voice = cfg["voice"] if isinstance(cfg["voice"], str) else sum(w * k.get_voice_style(n) for n, w in cfg["voice"])
SR = 24000
LEAD = 0.12


def squeeze_silence(a, max_gap=0.40, target=0.36):
    """shorten any internal silence longer than max_gap to `target` seconds"""
    hop = int(0.01 * SR)
    rms = np.sqrt(np.convolve(a ** 2, np.ones(hop) / hop, mode="same"))
    quiet = rms < 10 ** (-42 / 20) * max(1e-6, np.abs(a).max())
    out, i, n = [], 0, len(a)
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            seg = j - i
            keep = seg if seg <= max_gap * SR or i == 0 or j == n else int(target * SR)
            out.append(a[i:i + keep // 2])
            out.append(a[j - (keep - keep // 2):j])
            i = j
        else:
            j = i
            while j < n and not quiet[j]:
                j += 1
            out.append(a[i:j])
            i = j
    return np.concatenate(out)


def trim(a):
    nz = np.flatnonzero(np.abs(a) > 0.01 * np.abs(a).max())
    return a[max(0, nz[0] - int(0.02 * SR)): nz[-1] + int(0.05 * SR)]


# ---- synthesize beats
parts, beat_spans, script_words = [np.zeros(int(LEAD * SR))], [], []
t = LEAD
for bi, beat in enumerate(cfg["beats"]):
    clean = beat.replace("*", "")
    audio, sr = k.create(clean, voice=voice, speed=cfg.get("speed", 1.1), lang="en-us")
    a = squeeze_silence(trim(np.asarray(audio, float)), cfg.get("max_gap", 0.40), cfg.get("gap_target", 0.36))
    parts.append(a)
    beat_spans.append((t, t + len(a) / SR))
    t += len(a) / SR
    if bi < len(cfg["beats"]) - 1:
        parts.append(np.zeros(int(cfg.get("beat_gap", 0.38) * SR)))
        t += cfg.get("beat_gap", 0.38)
    # script words with sentence index and keyword flag
    for si, sent in enumerate(re.split(r"(?<=[.!?])\s+", beat.strip())):
        for w in sent.split():
            script_words.append({"w": w.replace("*", ""), "key": w.startswith("*"), "beat": bi, "sent": f"{bi}.{si}"})
vo = np.concatenate(parts)
vo = vo / (np.abs(vo).max() + 1e-9) * 0.9
sf.write(os.path.join(HERE, film, "vo.wav"), vo, SR)
print(f"voice: {len(vo) / SR:.2f}s, {len(script_words)} words, {len(cfg['beats'])} beats")

# ---- word timing via speech recognition, aligned to the script
import sherpa_onnx
d = os.path.join(HERE, "models", "parakeet") + "/"
rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d + "encoder.int8.onnx", decoder=d + "decoder.int8.onnx", joiner=d + "joiner.int8.onnx", tokens=d + "tokens.txt", model_type="nemo_transducer", num_threads=8)
x16 = signal.resample_poly(vo, 2, 3).astype(np.float32)
asr = []
CH = 30.0  # decode in 30 s chunks
for c0 in np.arange(0, len(x16) / 16000, CH):
    seg = x16[int(c0 * 16000): int((c0 + CH + 1.0) * 16000)]
    s = rec.create_stream()
    s.accept_waveform(16000, seg)
    rec.decode_stream(s)
    r = s.result
    durs = list(getattr(r, "durations", []) or [])
    for i, (tok, st) in enumerate(zip(r.tokens, r.timestamps)):
        st = float(st) + c0
        if st >= c0 + CH and c0 + CH < len(x16) / 16000:
            continue  # belongs to the next chunk
        if tok.startswith(" ") or tok.startswith("▁") or not asr:
            asr.append({"w": tok.strip().replace("▁", ""), "s": st, "e": st + (durs[i] if durs else 0.1)})
        else:
            asr[-1]["w"] += tok
            asr[-1]["e"] = st + (durs[i] if durs else 0.1)
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
A = [norm(w["w"]) for w in asr]
B = [norm(w["w"]) for w in script_words]
sm = difflib.SequenceMatcher(a=B, b=A, autojunk=False)
times = [None] * len(B)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal":
        for k_ in range(i2 - i1):
            times[i1 + k_] = (asr[j1 + k_]["s"], asr[j1 + k_]["e"])
    elif j2 > j1:  # replaced: spread the ASR span over the script words
        s0, e0 = asr[j1]["s"], asr[j2 - 1]["e"]
        for k_ in range(i2 - i1):
            u0, u1 = k_ / (i2 - i1), (k_ + 1) / (i2 - i1)
            times[i1 + k_] = (s0 + (e0 - s0) * u0, s0 + (e0 - s0) * u1)
# fill anything unmatched by interpolation
for i in range(len(times)):
    if times[i] is None:
        prev = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), LEAD)
        nxt = next((times[j][0] for j in range(i + 1, len(times)) if times[j]), prev + 0.3)
        times[i] = (prev, max(prev + 0.05, min(nxt, prev + 0.3)))
for w, (s, e) in zip(script_words, times):
    w["s"], w["e"] = round(s, 3), round(e, 3)
sentences = []
for w in script_words:
    if not sentences or sentences[-1]["id"] != w["sent"]:
        sentences.append({"id": w["sent"], "beat": w["beat"], "s": w["s"], "e": w["e"], "text": ""})
    sentences[-1]["e"] = w["e"]
    sentences[-1]["text"] += (" " if sentences[-1]["text"] else "") + w["w"]
json.dump({"duration": round(len(vo) / SR, 3), "beats": [{"s": round(a, 3), "e": round(b, 3)} for a, b in beat_spans], "sentences": sentences, "words": script_words},
          open(os.path.join(HERE, film, "words.json"), "w"), indent=1)
matched = sum(1 for tag, i1, i2, *_ in sm.get_opcodes() if tag == "equal" for _ in range(i2 - i1))
print(f"aligned {matched}/{len(B)} words exactly; {len(sentences)} sentences")
for s_ in sentences:
    print(f'{s_["s"]:6.2f}-{s_["e"]:6.2f}  {s_["text"]}')
