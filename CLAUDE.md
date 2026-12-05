# Bad Darts Club website (baddarts.club)

This repository is the whole website: its source and the live site.
- **The live site** is `docs/`. GitHub Pages serves it at baddarts.club. Pushing to `main` deploys it in a minute or two. Never edit `docs/` by hand: it is build output.
- **The source** is `src/`.
- **The owner** can't code. Keep explanations plain, and say whether a change is live yet.

## Where everything else lives
- **Data:** the master Google Sheet "Bad Darts Club", ID `1fhWWX016CjgRKcLO-qekAEg-VQvSdADKI9Tb_yDpvqE`. The site reads it live, so data changes never need a deploy.
- **Images:** player and season images live in the separate public repo `eddiecreates/bdc-assets`, served at `https://eddiecreates.github.io/bdc-assets/`. The site loads `players.json` from there at boot.
- The `bad-darts-club` skill covers routine jobs: weekly results, players and photos, seasons, reviews.

## Building
Run everything from `src/`:
```
bash build/build.sh     # site/ -> work/   (base patches + image compression)
bash build/release.sh   # work/ -> workb/ (Version B layer, TV, week sheet) -> workclean/ (live data, no snapshot) -> ../docs/
```
Then commit `src/` and `docs/` together and push.

### Build chain
- **build.sh:** copies `site/` to `work/`, then runs `patch.py`, `compress.py` and the icons from `og/`.
- **build_b.sh:** copies `work/` to `workb/`, then runs `polish.py`, `remote.py`, `speed.py` (skeleton screen, cache-first boot, WebP photos, phone bottom tabs), `tv_build.py --site`, `remote.py --tv` and `week_skin.py`.
- **release.sh:** copies `workb/` to `workclean/`, then runs `clean.py` (SNAPSHOT = null, empty built-in HISTORY), rebuilds TV, strips player images, stamps a version (`version_bust.py`: `docs/version.json` + a checker that reloads open pages when a new release is out) and replaces `../docs` (keeping `docs/CNAME`).

### Key source files
- **`polish.py`:** the main design layer. Changes go in as `rep(old, new)` string replacements appended before the final write. `rep` asserts that the old text exists.
- **`master_loader.js`:** the multi-season sheet loader (`loadSheet`). It is injected into the page and must stay inside the slice that `tv_build.py` copies (from `const SNAPSHOT = ` up to `function waiting(d)`).
- **`remote.py`:** points image paths at the bdc-assets GitHub Pages site.
- **Card photos:** the site loads `KEY-card.webp` (cards) and `KEY-card-sm.webp` (avatars), made from the master `KEY-card.jpg` by `card_webp.py` (make_player does it automatically).
- **Baddy Power (bookie) and Rivalries:** `build/oracle.js` + `oracle.css` (injected by polish.py). A seeded simulation model (attendance over the last 8 weeks + power ratings, Plackett-Luce finishing order) prices next week in Baddy Power, shown on the **BP page** (`#bp`, `build/bp_page.js` + `bp_page.css`): BP in the header and phone tab bar, and the Home countdown banner, go there. Tabs: Week N (to win, top 3, win both games, win with a 40+ checkout, win via a bull-off), Specials (real markets incl. turnout over/under, first-time winner, bull-off for 1st, plus the Miracle, topical sheet bets and ~5 jokes), Leaderboard, My bets (the first two vanish once the season is finished). Tapping a price slides up a bet slip (`#bpx-slip`; desktop: bottom-right card). The prices still come from `bookieHTML()` in oracle.js, read out of its markup; the old pop-up slip and floating tab are gone. Dark skin, green (#4E9F0E) as the bookie's colour, no white panels. The Oracle section was removed at the owner's request. Specials are only real markets (title, play-off, race for 3rd, shock, forecast, drought), plus one Miracle (a player the maths has ruled out, at 5,000/1 or 10,000/1) and Novelties. **Each week, with the results, write 5–7 topical bets in the Weeks tab column P "Bookie specials" (one `bet | odds` per line, from that week's report, verdicts and best moment).** The owner never writes these: Claude adds them when updating results. On top, oracle.js generates procedural bets from the season (one-point run, longest absence, back-to-back winner, beat last week's top score, 180s), priced from the model or the season's numbers, plus named house jokes. The slip picks 3 from all of these. Tapping any bet row selects it and swaps the footer's "Your dignity" box for a calculator (your bet, stake, returns = stake × (odds + 1)) with **Place bet**: real pretend bets in Baddy Bucks (BB). Every row carries `data-mk`, a market code the Google Script can settle (win:P, top3:P, miss3:P, show:P, onept:P, exa:A>B, 180, beat:N, title:P, poff, bronze:P, both:P, co40:P, tbw:P, tb1, att:N, attu:N, fresh; both/tbw/tb1 need Game log rows and co40 a Checkout, otherwise the script leaves them Open for a human); rows without one get market `joke`: real bets the script leaves Open for a human to settle; the Miracle row carries data-warn ("Bet anyway"). **Weekly, after entering results: read the Bets tab for Open `joke` rows of that week, ask the owner what happened (AskUserQuestion, one yes/no per bet), then write Status Won/Lost and Return (stake × (odds+1) rounded UP to a whole number for Won, 0 for Lost; all Baddy Bucks are whole numbers) in those rows.** The slip says payouts take 1–72 hours ("our accountant is shit"). Topical sheet bets can add a code as a third field: `bet | odds | show:Alan`. Accounts: a 4-digit PIN per player (log in with the PIN alone: the script finds whose it is, says "Hi NAME"; PINs must be unique; 25 wrong PINs in 10 minutes locks login for 10 minutes), kept in a private Google Sheet "Bad Darts Club PINs (private)" that the script creates in the owner's Drive on first use (ID in Script property PIN_SHEET_ID; the owner edits PINs there; new Players-tab players get a random PIN automatically; never in the public master sheet, whose ID is in the site code); 100 BB at the start of each season + 10 per week played; bets close Friday 12 noon (UK); the script settles them from the Results tab (season markets once the last week is in) and writes the Bets tab. BET_START in the script decides when betting opens. Anyone with a PIN can bet, playing or not; nobody can bet against themselves (their own show, miss3, onept, or being 2nd in an exa), checked in the script and on the slip. The Leaderboard tab holds the standings (balances, badges, the bookie's record) and My bets the player's own bets; the player stays logged in on that device (localStorage bdc_punter). Rivalries (Compare page) use all-time head-to-heads. Class prefixes `orc-`, `bet-`, `rvl-` (`.bk` and `.rv` were already taken).
- **Power rating:** Elo across all seasons (`PWR` in polish.py), each week's finishing order as pairwise matches, K = 48.
- **`tv_template.html` and `tv_build.py`:** the TV mode page.
- **Player pages and links:** `player_page.js` + `player_page.css` (injected by polish.py). `#player/NAME` is a full player page (card, career panel, week by week with verdicts); `#week-N` opens that week on Results; `#compare/A-v-B` opens Compare with two players. The card pop-ups show only the card plus a Full career button.
- **Share the week + link preview:** `share_week.js` + `share_week.css`. The Home hero has Share the week (a 1080x1350 image drawn on a canvas, shared or downloaded, with the link `?w=N#week-N`) and Read the full week. The site's link preview is `bdc-assets/og/latest.jpg`: **after each week's results** write a small JSON (see the top of `og_week.py`) and run `python3 src/build/og_week.py ../bdc-assets week.json`, then push bdc-assets. Home shows the Season graph / Season stats and Power table / Peak power panels (`seasonPanels()` in share_week.js) where Everyone's week used to be; the verdicts live on Results (Read the full week). Season records stay on Results.
- **Results and Rules extras:** `site_extras.js` + `site_extras.css`: the week picker (1 to total), the Baddy Power line under each week (the favourite the model priced before that week, same seed as the slip, and how they did), the bookie's season record (Leaderboard tab of the BP page), the points graphic on Rules, focus outlines and contrast lifts. The Games box is now "How the week went" (numbered); it shows when the Game log has rows.
- **Season Wrapped:** `wrapped.js` + `wrapped.css`. `#wrapped/NAME` opens an 8-slide story for that player (finish, attendance, best week, nemesis, Baddy Power record, power, verdict, share card 1080x1920). The verdict slide uses the Seasons tab Player verdicts when written, otherwise the player's latest weekly verdict. Once the last week is in, the finished-season Home shows a name picker and player pages show a Season wrapped button.
- **Turning up and stats** (also in `site_extras.js`): the Ever-present laurel (most weeks played in the last 12, at least 6, ties share) and the streak flame (3+ weeks in a row) on the table, player pages and Rules; the sortable Season stats table on Results (columns with no data are hidden).
- **Results layout:** one week picker, the 1–32 number grid (hover shows the headline; on phone it scrolls to the selected week). The old Every week list and the Table after week are removed in a block at the end of polish.py; Season stats has Pos plus movement since last week instead. The week winner's card sits beside the write-up from 1001px wide (`.rs-card`); the number grid is centred on desktop and its rows are balanced (`.wkp-bal`, --wkc = weeks ÷ rows needed, so 32 → 16 + 16, a short season that fits → one row). Prev/next buttons and everything below run full width. Below it, Season records (the two folder-tab panels moved to Home).
- **`lessai.css`:** the "less AI" layer (solid surfaces, no gradient text, calmer tracking, bug fixes), injected by the last block of polish.py into the page's single `<style>`.

- **`mixed.css` + `mixed.py`:** the "mixed" look (flat panels, season-colour strip, motion and shiny stickers/medals kept). `mixed.py` runs in build_b.sh after speed.py and adds it as the last `<style id="mixed">` before `</body>`, so it wins over everything above. Change the look here.
- **`bigtitle.js`:** on phones, Home shows a big BAD DARTS CLUB title with extra top space (clears Safari's top bar), folding to the BDC sticker on scroll (`body.at-home`). On phones the header (big and small) is centred, and Home's hero, section titles and subtitles are centred too.
- **`cardgrab.js` + `cardgrab.css`:** any opened card (Deck pull-out `.pull`, pop-up `#mb`) is wrapped in `.cg-t`: press and drag tilts it (springs back; a drag never flips or closes), the page behind is blurred and locked. The blur selector uses `:is(...,#cg-x)` to beat mixed.css's blanket no-blur rule.
- **`fanscroll.js`:** the table fan is a tight stack near the top and bottom of the screen and fully open while its centre is in the middle 20% (eases between). Reduced-motion users get it open.
- **Compare:** lives as a tab inside the Deck (the `.dk-sw` switch, punters.js; the Deck stays lit in the menus). Cards are 220px (761–1099) / 252px (1100+); the middle is a big Stats won scoreboard (`.sc-big`, deliberately not `.sc`, which older CSS restyles).
- **Trimmed (owner, 5 Dec):** a "Trim" block at the end of polish.py removes the +5 pts pill under the Home card, the Week/players chips and the verdicts subtitle on Results, the graph/stats help lines, the win-odds explainer, the Who owns who instructions, the rivalry sentence, the flip hint, and the second points list on Rules.
- **`records9.js`:** tops Season records up to 9 plaques (wraps `seasonRecs0`).
- **The Deck:** Full career sits inline under each card (#N, Full career, pts); the pulled-out card is 50% bigger and uses the full-res `KEY-card.jpg`.

### Previews
- Artifact previews can't load outside images. `src/sim/mkprev.py` builds a preview with a scenario picker and local image copies, made from the simulated sheet (`sim/simulate.py` and `sim/scen.js`).
- Card photo submissions: `inbox.py`, `auto_photo.py` and `make_player.py`; see the bdc-inbox repo notes.
- `src/sim/*` still hard-codes `/home/claude` paths. Adjust them before use.

## Season end: freeze the champion's card
The Hall of champions case is a time capsule. When a season's champion is decided, run
`python3 src/build/freeze_champion.py ../bdc-assets SEASON_NO KEY "Nickname" "bg:style-or-blank"` (current nickname and Players-tab Background),
push bdc-assets, and paste the printed text into that season's **Champion card** cell (Seasons tab).
Then freeze the season's data once the review and verdicts are in and the nightly backup has run:
`python3 src/build/freeze_season.py ../bdc-inbox/backups/master.json ../bdc-assets SEASON_NO`, push bdc-assets. The loader then reads that season from `bdc-assets/seasons/frozen.json` instead of the sheet (sheet edits to it no longer show).

## Rules from the owner
- **Wording:** say "weeks", never "nights".
- **Colours:** each season has its own colour. Gold is only for champions and trophies.
- **Season 1:** it is GGPWDC (points only, no stats). Will and Ange appear as Willy and Anj.
- **Cards:** stickers are never cropped, and card text is never cut off.
- **Decisions:** ask the owner when something is ambiguous, and give blunt feedback.
