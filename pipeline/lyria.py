#!/usr/bin/env python3
"""lyria.py <out.mp3> ["prompt"] : music bed with Gemini Lyria (env GEMINI_KEY)."""
import os, sys, json, base64, urllib.request
p = sys.argv[2] if len(sys.argv) > 2 else "Instrumental only, no vocals. Tense, modern breaking-news underscore for a finance channel: pulsing synth bass, ticking hi-hats, low string swells, 100 BPM, dark and urgent, loopable, steady energy, no big drops."
r = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/lyria-3-clip-preview:generateContent", data=json.dumps({"contents": [{"parts": [{"text": p}]}]}).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_KEY"]})
d = json.load(urllib.request.urlopen(r, timeout=300)); print(str(d)[:300]) if "content" not in d["candidates"][0] else None
for part in d["candidates"][0]["content"]["parts"]:
    if "inlineData" in part: open(sys.argv[1], "wb").write(base64.b64decode(part["inlineData"]["data"])); print("saved", sys.argv[1])
