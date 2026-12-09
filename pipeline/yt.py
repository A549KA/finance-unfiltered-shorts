#!/usr/bin/env python3
"""YouTube Data API helper for Finance Unfiltered. env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH (from chat, never on disk).
  yt.py upload file.mp4 meta.json      meta: {title, description, tags[], categoryId, publishAt (ISO UTC) or privacy}
  yt.py set VIDEO_ID privacy|publishAt value
  yt.py list [n]"""
import os, sys, json, urllib.request, urllib.parse
def token():
    d = urllib.parse.urlencode({"client_id": os.environ["YT_CLIENT_ID"], "client_secret": os.environ["YT_CLIENT_SECRET"], "refresh_token": os.environ["YT_REFRESH"], "grant_type": "refresh_token"}).encode()
    return json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", d, timeout=30))["access_token"]
def api(method, url, body=None, tok=None, ctype="application/json", raw=None, extra=None):
    h = {"Authorization": "Bearer " + tok}
    if body is not None or raw is not None: h["Content-Type"] = ctype
    if extra: h.update(extra)
    r = urllib.request.Request(url, data=raw if raw is not None else (json.dumps(body).encode() if body is not None else None), headers=h, method=method)
    try: resp = urllib.request.urlopen(r, timeout=600); return resp
    except urllib.error.HTTPError as e: print(e.code, e.read()[:800].decode()); raise
cmd = sys.argv[1]; tok = token()
if cmd == "upload":
    f, meta = sys.argv[2], json.load(open(sys.argv[3]))
    status = {"privacyStatus": "private", "publishAt": meta["publishAt"]} if meta.get("publishAt") else {"privacyStatus": meta.get("privacy", "public")}
    status["selfDeclaredMadeForKids"] = False
    body = {"snippet": {"title": meta["title"], "description": meta["description"], "tags": meta.get("tags", []), "categoryId": str(meta.get("categoryId", 25)), "defaultLanguage": "en", "defaultAudioLanguage": "en"}, "status": status}
    size = os.path.getsize(f)
    r = api("POST", "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", body, tok, "application/json; charset=UTF-8", extra={"X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)})
    loc = r.headers["Location"]
    r2 = api("PUT", loc, tok=tok, ctype="video/mp4", raw=open(f, "rb").read())
    v = json.load(r2); print("uploaded", v["id"], v["status"].get("privacyStatus"), v["status"].get("publishAt"), "https://youtu.be/" + v["id"])
elif cmd == "set":
    vid, key, val = sys.argv[2], sys.argv[3], sys.argv[4]
    cur = json.load(api("GET", f"https://www.googleapis.com/youtube/v3/videos?part=status&id={vid}", tok=tok))["items"][0]["status"]
    st = {"privacyStatus": cur["privacyStatus"], "selfDeclaredMadeForKids": cur.get("selfDeclaredMadeForKids", False)}
    if key == "privacy": st["privacyStatus"] = val
    else: st["privacyStatus"] = "private"; st["publishAt"] = val
    v = json.load(api("PUT", "https://www.googleapis.com/youtube/v3/videos?part=status", {"id": vid, "status": st}, tok)); print("set", vid, v["status"])
elif cmd == "list":
    ch = json.load(api("GET", "https://www.googleapis.com/youtube/v3/channels?part=contentDetails&mine=true", tok=tok))["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
    items = json.load(api("GET", f"https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults={sys.argv[2] if len(sys.argv)>2 else 25}&playlistId={ch}", tok=tok))["items"]
    ids = ",".join(i["contentDetails"]["videoId"] for i in items)
    for v in json.load(api("GET", f"https://www.googleapis.com/youtube/v3/videos?part=snippet,status,statistics&id={ids}", tok=tok))["items"]:
        print(v["id"], v["status"]["privacyStatus"], v["status"].get("publishAt", ""), v["statistics"].get("viewCount"), v["snippet"]["title"][:60])
