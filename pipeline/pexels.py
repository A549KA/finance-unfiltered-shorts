#!/usr/bin/env python3
"""pexels.py <name> "<query>" [pick] -> public/broll/<name>.mp4 (portrait 1080x1920, 12 s) + .txt credit. Key: env PEXELS_KEY (sent only to api.pexels.com)."""
import sys, os, json, urllib.request, urllib.parse
name, q = sys.argv[1], sys.argv[2]; pick = int(sys.argv[3]) if len(sys.argv) > 3 else 0
R = os.path.dirname(os.path.abspath(__file__))
req = urllib.request.Request("https://api.pexels.com/videos/search?" + urllib.parse.urlencode({"query": q, "per_page": 8, "orientation": "portrait", "size": "medium"}), headers={"Authorization": os.environ["PEXELS_KEY"], "User-Agent": "Mozilla/5.0"})
d = json.load(urllib.request.urlopen(req, timeout=20))
vids = [v for v in d["videos"] if 5 <= v["duration"] <= 40]
for i, v in enumerate(vids): print(i, v["id"], v["duration"], v["url"])
v = vids[pick]
fs = sorted([f for f in v["video_files"] if f.get("height") and f["height"] >= 1280 and f["file_type"] == "video/mp4"], key=lambda f: f["height"])
f = fs[0] if fs else max(v["video_files"], key=lambda f: f.get("height") or 0)
out = f"{R}/public/broll/{name}.mp4"
open(out + ".tmp", "wb").write(urllib.request.urlopen(urllib.request.Request(f["link"], headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read())
os.system(f'ffmpeg -y -loglevel error -i "{out}.tmp" -an -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30" -t 12 -c:v libx264 -crf 22 -preset veryfast "{out}" && rm "{out}.tmp"')
open(out[:-4] + ".txt", "w").write(f'{v["user"]["name"]} / Pexels  {v["url"]}')
print("saved", out, v["user"]["name"])
