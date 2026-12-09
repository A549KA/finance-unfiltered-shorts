# Finance Unfiltered — daily news Shorts (automated)
Owner (Dec 6, 2026): very professional, viral-style news Shorts from the latest finance/crypto/money news, real images/video, Remotion; publish on the channel without asking; automated daily.
- DO NOT use the Eclipse skill for news Shorts.
- Avoid TV/news-outlet footage and photos (Content ID). Use Pexels, US-government public-domain media, Wikimedia free-licensed photos, charts from real data. Cite sources on screen + description.
- Don't publish stale stories (owner: the "Bitcoin cut in half" story is old, never post it again).

## Restore (the cloud workspace can be reset)
git clone https://github.com/A549KA/finance-unfiltered-shorts.git /home/claude/fu ; cp -r /home/claude/fu/pipeline /home/claude/remo ; cd /home/claude/remo ;
mkdir -p src public/broll music work ; mv News.tsx Root.tsx index.ts src/ 2>/dev/null ; (pipeline already has src/, public/) ; cp bed1.mp3 music/ ;
echo '{"fps":30,"total":1,"accent":"#f00","kicker":"","date":"","ticker":[],"source":"","scenes":[]}' > src/news.json ;
npm install ; pip install --break-system-packages faster-whisper soundfile
Chrome for Remotion: /opt/pw-browsers/chromium-1243/chrome-linux64/chrome

## Make a Short
- Spec JSON (see specs/): accent, kicker, date, source, ticker[], scenes[{visual, text (captions), say (spoken, numbers in words), hl[], hitOn[], atOn, bg, bgFrom, bgDim, args, hold}].
- Visuals: coin, chart (pts = real data), counter, bars, alert, lock, shield, crowd, calendar, gauge, cards, question, media, outro.
- B-roll: PEXELS_KEY=<owner's key from chat> ./pexels.py <name> "<query>"  (key only to api.pexels.com)
- Real data: query1.finance.yahoo.com/v8/finance/chart/<SYM>?range=..&interval=.. (User-Agent header), api.coingecko.com
- Music: GEMINI_KEY=... ./lyria.py music/bed1.mp3
- Build: GEMINI_KEY=<owner's Gemini key from chat> nohup ./news_build.py spec.json <Name> & (~7 min). It re-voices garbled lines and prints a transcript of the final file: read it.
- Optional preview: --snap 1,4,8,... -> work/<Name>/sheet.png
- 18-27 s, 7-9 scenes, number in scene 1, outro last.

## Style rules (owner approved Dec 9, after analysis: most Shorts stall at 10-90 views, only curiosity/people hooks broke 1,000)
- Scene 1 = curiosity or "you" hook in 3-6 words (e.g. "Your loans just got more expensive."), not a dry headline. Chrome (header/ticker/source) is hidden for the first 1.3 s automatically; scene 1 appears with no fade.
- NO outro/subscribe scene. End on a line that loops into the first line (e.g. last: "Tomorrow's inflation number decides if..." -> first: "Your loans...").
- Broad money + people + drama angles beat jargon (Fed/SEC filings): always say what it means for the viewer's money.
- 15-22 s total.

## Speed (owner: give news very, very early)
- Checks: 08:30, 14:45 and 21:15 UTC every day (each run schedules the same slot for the next day with send_later).
- Known events: pre-build the spec + b-roll before the release, run right after (Fed, CPI, jobs report, big earnings). Publish public immediately (no publishAt).

## Research
WebSearch (extended), last 24-48h: bitcoin/crypto, stocks, Fed/rates, inflation/CPI, jobs, big money news. Up to 3 fresh stories with clear numbers, each confirmed in 2+ sources.

## Upload (direct YouTube Data API, since Dec 7)
Use yt.py with env YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH (OAuth client "FU Uploader" in Google Cloud project "unfiltered finance"; values are in the chat, never on disk; refresh token is for Finance Unfiltered UC-AUqxKMWeLO_LaWZCwokRg, from the "bo mail" account).
- yt.py upload <mp4> <meta.json>  (meta: title, description with sources + "not financial advice", tags, categoryId 25, publishAt ISO UTC)
- yt.py set <id> privacy private|public   or   yt.py set <id> publishAt <ISO>  (schedules CAN be changed now)
- yt.py list 40
Quota: 10,000 units/day, an upload costs ~1,600, so about 6 uploads/day. No GitHub/vidIQ step needed for uploads anymore (GitHub repo still holds code + mp4 backups).
News timing: most urgent story within ~1-2 h; others spread over the next day at 09:00-10:00 or 15:30 UTC. Evergreen Shorts already at 17:00 UTC Dec 7-17.

## Report + next run
Turkish SendUserMessage with links/titles/times. Then send_later for tomorrow 11:30 Europe/Istanbul.
