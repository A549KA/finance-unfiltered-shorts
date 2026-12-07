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

## Research
WebSearch (extended), last 24-48h: bitcoin/crypto, stocks, Fed/rates, inflation/CPI, jobs, big money news. Up to 3 fresh stories with clear numbers, each confirmed in 2+ sources.

## Upload
git push the mp4 into folder n/ of A549KA/finance-unfiltered-shorts with the owner's fine-grained GitHub token (from chat, never written to disk). vidiq_video_upload(url=https://raw.githubusercontent.com/A549KA/finance-unfiltered-shorts/main/n/<file>) -> vidiq_social_post_draft_create (YouTube UC-AUqxKMWeLO_LaWZCwokRg, categoryId 25, tags, description with sources + "not financial advice", privacy private + publishAt) -> vidiq_social_post_publish. Max 3 YouTube uploads/day (resets 08:00 UTC). Scheduled YouTube times cannot be changed through vidIQ afterwards.

## Report + next run
Turkish SendUserMessage with links/titles/times. Then send_later for tomorrow 11:30 Europe/Istanbul.
