#!/usr/bin/env python3
"""Finance Unfiltered news Short: spec.json -> Gemini voice (checked by whisper, re-voiced if garbled) -> Remotion "News" -> mix.
usage: GEMINI_KEY=... news_build.py spec.json Name [--snap t1,t2,...]
output: /mnt/user-data/outputs/FinanceUnfiltered_News_<Name>.mp4"""
import json, os, re, sys, subprocess, time, base64, urllib.request
import numpy as np, soundfile as sf
R = os.path.dirname(os.path.abspath(__file__)); SR = 24000
spec = json.load(open(sys.argv[1])); name = sys.argv[2]
snap = sys.argv[sys.argv.index("--snap") + 1] if "--snap" in sys.argv else None
W = f"{R}/work/{name}"; os.makedirs(W, exist_ok=True)
CHROME = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"
from faster_whisper import WhisperModel
M = WhisperModel("small.en", compute_type="int8")
LEAD, GAP = 0.12, (0.28 if spec.get("story") else 0.10)

def gemini_tts(text, out, voice):
    style = spec.get("tts_style", "Say fast and urgently, like a confident breaking news anchor: ")
    body = {"contents": [{"parts": [{"text": style + text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    r = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent", data=json.dumps(body).encode(),
                               headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_KEY"]})
    d = json.load(urllib.request.urlopen(r, timeout=120)); pi = d["candidates"][0]["content"]["parts"][0]["inlineData"]
    pcm = np.frombuffer(base64.b64decode(pi["data"]), dtype=np.int16).astype(np.float32) / 32768
    nz = np.where(np.abs(pcm) > 0.01)[0]; pcm = pcm[max(0, nz[0] - 600): nz[-1] + 2400] if len(nz) else pcm
    if spec.get("story"):
        sil = np.abs(pcm) < 0.012; keep = np.ones(len(pcm), bool); run = 0; MAXS = int(0.38 * 24000)
        for k in range(len(pcm)):
            run = run + 1 if sil[k] else 0
            if run > MAXS: keep[k] = False
        pcm = pcm[keep]
    sf.write(out, pcm, 24000)
    tp = spec.get("tempo")
    if tp:
        os.system(f'ffmpeg -y -loglevel error -i "{out}" -filter:a "atempo={tp}" "{out}.t.wav" && mv "{out}.t.wav" "{out}"')

def to16(a, sr): return np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype("float32")
class Wd:
    def __init__(s, word, start, end): s.word, s.start, s.end = word, start, end
def words_of(a, sr):
    segs, _ = M.transcribe(to16(a, sr), word_timestamps=True); ww = []
    for w in [w for s in segs for w in s.words]:
        if ww and re.match(r"^\s*[,.%]\d*", w.word) and not re.match(r"^\s*[A-Za-z]", w.word): ww[-1] = Wd(ww[-1].word + w.word.strip(), ww[-1].start, w.end)
        else: ww.append(Wd(w.word, w.start, w.end))
    return ww
NUM = {"0":"zero","1":"one","2":"two","3":"three","4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine"}
def toks(s): return [x for x in re.sub(r"[^a-z0-9 ]", " ", s.lower()).split() if x not in ("the", "a", "and")]
def similar(heard, said):
    h, s = toks(heard), toks(said.replace("%", " percent"))
    h = h + [x for x in toks(heard.replace("%", " percent"))]
    if not s: return True
    miss = [x for x in s if len(x) >= 4 and not x.isdigit() and x not in h]; hit = sum(1 for x in s if x in h or x.isdigit()); return not miss and hit / len(s) >= 0.85

t = 0.0; scenes = []
for i, sc in enumerate(spec["scenes"]):
    p = f"{W}/s{i:02d}.wav"; say = sc.get("say", sc["text"])
    if not os.path.exists(p + ".json") or json.load(open(p + ".json"))["say"] != say:
        best = None
        for tr in range(3):
            try: gemini_tts(say, p, spec.get("gvoice", "Charon"))
            except Exception as ex: print("tts retry", tr, ex, flush=True); time.sleep(45 if "429" in str(ex) else 10); continue
            a, sr = sf.read(p, dtype="float32"); heard = " ".join(w.word for w in words_of(a, sr))
            if similar(heard, say) or similar(heard, sc['text']): best = heard; break
            print(f"  re-voice {i} (heard: {heard})", flush=True); time.sleep(2)
        json.dump({"say": say}, open(p + ".json", "w"))
    a, sr = sf.read(p, dtype="float32"); ad = len(a) / sr
    ww = words_of(a, sr); words = sc["text"].split()
    if len(ww) == len(words): ts = [(w.start, w.end) for w in ww]
    else:
        s0 = ww[0].start if ww else 0.0; e0 = ww[-1].end if ww else ad
        L = [len(re.sub(r"\W", "", w)) + 1 for w in words]; tot = sum(L); acc = 0; ts = []
        for l in L: ts.append((s0 + (e0 - s0) * acc / tot, s0 + (e0 - s0) * (acc + l) / tot)); acc += l
    wl = [{"w": w, "s": round(LEAD + s, 3), "e": round(LEAD + e, 3)} for w, (s, e) in zip(words, ts)]
    def at(word):
        for x in wl:
            if x["w"].strip(".,?!:").lower() == word.strip(".,?!:").lower(): return x["s"]
        return None
    hits = list(sc.get("hits", [])) + [at(w) for w in sc.get("hitOn", []) if at(w) is not None]
    sc = {**sc, "hits": hits}
    if "atOn" in sc and at(sc["atOn"]) is not None: sc["args"] = {**sc.get("args", {}), "at": at(sc["atOn"])}
    length = LEAD + ad + GAP + sc.get("hold", 0)
    scenes.append({**{k: v for k, v in sc.items() if k != "say"}, "start": round(t, 3), "len": round(length, 3), "words": wl, "_audio": p})
    print(f"{i} {sc['visual']:9s} {ad:5.2f}s whisper={len(ww)} words={len(words)} |", " ".join(w.word.strip() for w in ww), flush=True)
    t += length
total = round(t + 0.4, 3)
data = {"fps": 30, "total": total, "accent": spec.get("accent", "#ff2d3d"), "kicker": spec.get("kicker", "BREAKING"), "date": spec.get("date", ""),
        "ticker": spec.get("ticker", []), "source": spec.get("source", ""), "story": bool(spec.get("story")), "scenes": [{k: v for k, v in s.items() if not k.startswith("_")} for s in scenes]}
json.dump(data, open(f"{R}/src/news.json", "w"), indent=1); print("total", total, flush=True)

if snap:
    frames = ",".join(str(int(float(x) * 30)) for x in snap.split(","))
    os.makedirs(f"{W}/snap", exist_ok=True)
    for fr in frames.split(","):
        subprocess.run(["npx", "remotion", "still", "src/index.ts", "News", f"{W}/snap/{fr}.png", f"--frame={fr}", f"--browser-executable={CHROME}", "--log=error"], cwd=R, check=True)
    from PIL import Image
    ims = [Image.open(f"{W}/snap/{fr}.png").resize((360, 640)) for fr in frames.split(",")]
    sheet = Image.new("RGB", (360 * min(6, len(ims)), 640 * ((len(ims) + 5) // 6)), "black")
    for k, im in enumerate(ims): sheet.paste(im, ((k % 6) * 360, (k // 6) * 640))
    sheet.save(f"{W}/sheet.png"); print("sheet", f"{W}/sheet.png"); sys.exit(0)

subprocess.run(["npx", "remotion", "render", "src/index.ts", "News", f"{W}/silent.mp4", f"--browser-executable={CHROME}", "--concurrency=1", "--codec=h264", "--crf=18", "--log=error", "--offthreadvideo-cache-size-in-bytes=268435456"], cwd=R, check=True)

# ---- audio ----
N = int((total + 0.2) * SR); out = np.zeros(N, np.float32); rng = np.random.default_rng(3)
def put(x, at_, g=1.0):
    i = int(at_ * SR); j = min(N, i + len(x));
    if j > i: out[i:j] += g * x[: j - i]
def env(n, a=0.005, r=None):
    e = np.ones(n, np.float32); ai = max(1, int(a * SR)); e[:ai] = np.linspace(0, 1, ai)
    if r: e *= np.exp(-np.arange(n) / (r * SR))
    return e
def whoosh(d=0.45):
    n = int(d * SR); x = rng.standard_normal(n).astype(np.float32); x = np.convolve(x, np.ones(12) / 12, "same")
    return x * np.sin(np.linspace(0, np.pi, n)) ** 2 * 0.5
def hit():
    n = int(0.7 * SR); tt = np.arange(n) / SR; f = 90 * np.exp(-tt * 9) + 38
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.22) + rng.standard_normal(n) * env(n, 0.001, 0.02) * 0.4).astype(np.float32)
def tick():
    n = int(0.05 * SR); return (np.sin(2 * np.pi * 2400 * np.arange(n) / SR) * env(n, 0.001, 0.008)).astype(np.float32)
voice = np.zeros(N, np.float32)
for s in scenes:
    a, sr = sf.read(s["_audio"], dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    i = int((s["start"] + LEAD) * SR); voice[i:i + len(a)] += a[: max(0, N - i)]
    SG = 0.4 if spec.get("story") else 1.0; put(whoosh(), max(0, s["start"] - 0.18), 0.25 * SG); put(hit(), s["start"] + 0.02, 0.35 * SG)
    for h in s.get("hits", []): put(hit(), s["start"] + h, 0.75 * SG)
    for w in s["words"]:
        if w["w"].strip(".,?!:").lower() in [x.strip(".,?!:").lower() for x in s.get("hl", [])]: put(tick(), s["start"] + w["s"], 0.25 * SG * (0 if spec.get("story") else 1))
mus = spec.get("music", f"{R}/music/bed1.mp3")
if os.path.exists(mus):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-stream_loop", "-1", "-i", mus, "-t", str(total + 0.3), "-ac", "1", "-ar", str(SR), f"{W}/bed.wav"], check=True)
    m, _ = sf.read(f"{W}/bed.wav", dtype="float32"); m = np.pad(m, (0, max(0, N - len(m))))[:N]
    ve = np.convolve(np.abs(voice), np.ones(int(0.25 * SR)) / (0.25 * SR), "same"); duck = np.clip(1 - ve * 6, 0.45, 1.0)
    out += m * 0.16 * duck
else:
    tt = np.arange(N) / SR; out += ((np.sin(2 * np.pi * 55 * tt) * 0.5 + np.sin(2 * np.pi * 82.4 * tt) * 0.3) * 0.06).astype(np.float32)
fade = np.ones(N, np.float32); fo = int(0.6 * SR); fade[-fo:] = np.linspace(1, 0, fo)
mix = np.tanh((voice + out * 0.9) * fade * 1.2) / np.tanh(1.2)
sf.write(f"{W}/mix.wav", np.stack([mix, mix], 1), SR)
final = f"/mnt/user-data/outputs/FinanceUnfiltered_News_{name}.mp4"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{W}/silent.mp4", "-i", f"{W}/mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-shortest", final], check=True)
# final check: transcript of the finished file
a, sr = sf.read(f"{W}/mix.wav", dtype="float32"); segs, _ = M.transcribe(to16(a.mean(1), sr))
print("transcript |", " ".join(x.text.strip() for x in segs)); print("final", final)
