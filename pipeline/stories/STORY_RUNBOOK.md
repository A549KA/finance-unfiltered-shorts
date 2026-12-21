# Finance Unfiltered - Money Stories (replaces news Shorts as of Dec 21, 2026)
Decision (user, Dec 21): NO more news Shorts. Reason: news Shorts got 30-160 views, 0 subs; evergreen/story Shorts did far better and small competitor channels win with 45-70s stories.
Format: 40-60s vertical story, hook = shock number/claim in first second, 8-10 scenes (counter/none/question visuals), b-roll + captions, Gemini voice, same news_build.py pipeline ("none" visual added to News.tsx).
Last scene = binary comment question ending mid-sentence ("Genius or villain? Tell me below, and") so it loops. No subscribe/outro scene. Description: tease tomorrow's story ("Tomorrow: ...") + sources + "Not financial advice". Title ~60 chars: curiosity gap ("How One Man ...", "Why ...", "How much X to earn $Y").
Templates: /home/claude/news/story_pound.json (+ meta/story_pound.json; backups in pipeline/specs/). Build: GEMINI_KEY=.. ./news_build.py spec.json Name (background, ~25 min for 9 scenes; poll log).
Facts: only well-documented history; verify with 2+ sources via WebSearch (numbers!). Never fabricate numbers/quotes. Avoid defamation of living people; frame as "reportedly".
B-roll: avoid flags, TV/news logos, readable brand text (no nyse.mp4, no newspapers, no vault with signage). Safe: trading, chartred, cash, clock, london, sing, trader, office_empty, gold_coins, gold_bars, btc_coins, card, house, grocery, servers, chip, fed. Fetch more with pexels.py (check a frame first).
Slots: 17:00 UTC and 00:30 UTC daily (US midday / US evening). Max 2/day. Mix: 1 historic story + 1 "your money" personal-finance question (e.g. "How much X stock for $500/month", "What $200/month becomes in 20 yrs" - compute numbers with python, state assumptions).
Weekly: pull analytics (views, avg view %, subs) per video; double down on the format/topic that wins; drop what gets <100 views after 3 days.
Token check each run (yt.py token()); invalid_grant -> tell user.
Backup: copy mp4 to n/, spec+meta to pipeline/specs/, secret grep, commit with attribution, push.
