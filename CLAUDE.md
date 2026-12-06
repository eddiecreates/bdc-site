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
bash build/release.sh   # work/ -> workb/ (Version B layer, week sheet) -> workclean/ (live data, no snapshot) -> ../docs/
```
Then commit `src/` and `docs/` together and push.

### Build chain
- **build.sh:** copies `site/` to `work/`, then runs `patch.py`, `compress.py` and the icons from `og/`.
- **build_b.sh:** copies `work/` to `workb/`, then runs `polish.py`, `remote.py`, `speed.py` (skeleton screen, cache-first boot, WebP photos, phone bottom tabs), `mixed.py` and `week_skin.py`.
- **release.sh:** copies `workb/` to `workclean/`, then runs `clean.py` (SNAPSHOT = null, empty built-in HISTORY), strips player images, stamps a version (`version_bust.py`: `docs/version.json` + a checker that reloads open pages when a new release is out) and replaces `../docs` (keeping `docs/CNAME`).

### Key source files
- **`polish.py`:** the main design layer. Changes go in as `rep(old, new)` string replacements appended before the final write. `rep` asserts that the old text exists.
- **`master_loader.js`:** the multi-season sheet loader (`loadSheet`), injected into the page.
- **`remote.py`:** points image paths at the bdc-assets GitHub Pages site.
- **Card photos:** the site loads `KEY-card.webp` (cards) and `KEY-card-sm.webp` (avatars), made from the master `KEY-card.jpg` by `card_webp.py` (make_player does it automatically).
- **Rivalries:** `rivals.js` + `rivals.css` (injected by polish.py): the Compare tab's Rivalries section (Rivalry of the season, Most one-sided, the Who owns who grid), all-time head-to-heads. Class prefix `rvl-`.
- **Removed (owner, 6 Dec 2026): Baddy Power betting and TV mode.** No BP page, bets, Baddy Bucks, Baddy trophy/card style, bookie lines, Bets tab or tv.html. Both are in git history if they ever come back; don't rebuild them unasked.
- **Power rating:** Elo across all seasons (`PWR` in polish.py), each week's finishing order as pairwise matches, K = 48.
- **Player pages and links:** `player_page.js` + `player_page.css` (injected by polish.py). `#player/NAME` is a full player page (card, career panel, week by week with verdicts); `#week-N` opens that week on Results; `#compare/A-v-B` opens Compare with two players. The card pop-ups show only the card plus a Full career button.
- **Share the week + link preview:** `share_week.js` + `share_week.css`. The Home hero has Share the week (a 1080x1350 image drawn on a canvas, shared or downloaded, with the link `?w=N#week-N`) and Read the full week. The site's link preview is `bdc-assets/og/latest.jpg`: **after each week's results** write a small JSON (see the top of `og_week.py`) and run `python3 src/build/og_week.py ../bdc-assets week.json`, then push bdc-assets. Home shows the Season graph / Season stats panels and the Power table (with Peak power underneath, no tab: the record holder's card sits in the big panel, and an On the rise column (`pkRise()` in polish.py: top 3 power gains over the last 4 weeks, current-season players who played) sits between it and the list) (`seasonPanels()` in share_week.js) where Everyone's week used to be; the verdicts live on Results (Read the full week). Season records stay on Results.
- **Results and Rules extras:** `site_extras.js` + `site_extras.css`: the week picker (1 to total), the points graphic on Rules, focus outlines and contrast lifts. The Games box is now "How the week went" (numbered); it shows when the Game log has rows.
- **Season Wrapped:** `wrapped.js` + `wrapped.css`. `#wrapped/NAME` opens a story for that player (finish, attendance, best week, nemesis, power (skipped with no rating), verdict, share card 1080x1920). The verdict slide uses the Seasons tab Player verdicts when written, otherwise the player's latest weekly verdict. Once the last week is in, the finished-season Home shows a name picker and player pages show a Season wrapped button.
- **Turning up and stats** (also in `site_extras.js`): the Ever-present laurel (most weeks played in the last 12, at least 6, ties share) and the streak flame (3+ weeks in a row) on the table, player pages and Rules; the sortable Season stats table (columns with no data are hidden; on phones a compact layout at the end of mixed.css: one surface with zebra rows, position + movement inline, sticky name, Pts moved next to the name, fade on the right edge to hint scrolling).
- **Results layout:** one week picker, the 1–32 number grid (hover shows the headline; on phone it scrolls to the selected week). The old Every week list and the Table after week are removed in a block at the end of polish.py; Season stats has Pos plus movement since last week instead. The week winner's card sits beside the write-up from 1001px wide (`.rs-card`); the number grid is centred on desktop and its rows are balanced (`.wkp-bal`, --wkc = weeks ÷ rows needed, so 32 → 16 + 16, a short season that fits → one row). Prev/next buttons and everything below run full width. Below it, Season records (the two folder-tab panels moved to Home).
- **`lessai.css`:** the "less AI" layer (solid surfaces, no gradient text, calmer tracking, bug fixes), injected by the last block of polish.py into the page's single `<style>`.

- **`mixed.css` + `mixed.py`:** the "mixed" look (flat panels, season-colour strip, motion and shiny stickers/medals kept). `mixed.py` runs in build_b.sh after speed.py and adds it as the last `<style id="mixed">` before `</body>`, so it wins over everything above. Change the look here.
- **`bigtitle.js`:** on phones, Home shows a big BAD DARTS CLUB title with extra top space (clears Safari's top bar), folding to the BDC sticker on scroll (`body.at-home`). On phones the header (big and small) is centred, and Home's hero, section titles and subtitles are centred too.
- **`cardgrab.js` + `cardgrab.css`:** any opened card (Deck pull-out `.pull`, pop-up `#mb`) is wrapped in `.cg-t`: press and drag tilts it (springs back; a drag never flips or closes) and drives the card's own foil, border shine, light and depth through `applyCard` (the same as a mouse hover on desktop), the page behind is blurred and locked. The blur selector uses `:is(...,#cg-x)` to beat mixed.css's blanket no-blur rule.
- **`fanscroll.js`:** the table fan is a tight stack near the top and bottom of the screen and fully open while its centre is in the middle 20% (eases between). Fully open it spreads evenly inside the panel (0.82 card widths, 0.62 on phones), then 2nd and 3rd step out another 20% of a card each, capped at 0.86 card widths so they always overlap the middle card a little (they may leave the panel, never the screen; 3rd stops just short of the table's position badges, `.ltr .p`), with podium steps: 1st highest, 2nd lower, 3rd lowest. Reduced-motion users get it open.
- **Compare:** lives as a tab inside the Deck (the `.dk-sw` switch, deck_extras.js; not in the header or tab bar, which are Home, Results, The Deck, Rules; the Deck stays lit in the menus). Cards are 220px (761–1099) / 252px (1100+); the middle is a big Stats won scoreboard (`.sc-big`, deliberately not `.sc`, which older CSS restyles).
- **Trimmed (owner, 5 Dec):** a "Trim" block at the end of polish.py removes the +5 pts pill under the Home card, the Week/players chips and the verdicts subtitle on Results, the graph/stats help lines, the win-odds explainer, the Who owns who instructions, the rivalry sentence, the flip hint, and the second points list on Rules.
- **Easy card styles (for part-timers, plain on purpose):** Chalk (`slate`, Debut trophy: first week; a faint chalk 26 top left), Season colour (`washN`, Regular trophy: 3 weeks in a season, per season incl. the current one; the season name repeated along the diagonal stripes), Beer mat (`mat`, Ten points trophy: 10 career points; cork, ring stains top left and centre right, ashtray and three darts top right), Bronze tint (`tint`, First podium trophy; brushed copper). Trophies in polish.py's "Easy trophies" block; styles in customise_card.js/.css.
- **Test unlocks:** `BDC_TEST_UNLOCKS` in deck_extras.js (empty now) can unlock a style for one player while the owner tests; empty it afterwards and put his Background back.
- **Hand-awarded trophies:** `BDC_MANUAL_TROPHIES` in deck_extras.js (e.g. Willy's unlogged GGPWDC 180 → Maximum trophy → 180! card style). Add a line there when the owner says something happened that never made the sheet.
- **`records9.js`:** tops Season records up to 10 plaques (2 featured + two even rows of 4 on desktop) (wraps `seasonRecs0`) and puts Best points per week and Most weeks won first: those two are the featured plaques with player cut-outs (`.pq-f`, double width); the rest are small tiles with no photos (`.pq-sm`, styles at the end of mixed.css). A 56px gap sits under the Previous/Next week buttons.
- **The Hand (`hand.js` + `hand.css`, owner 6 Dec):** Home's Season stats tab (now the front tab, Season graph second) opens with every current-season card. Desktop: an arc with the podium in the middle (2 1 3, 1st dead centre), the rest dealt outwards (4th right, 5th left…; the bigger wing always on the right), outer cards at the back; the wings reach the same distance, so the shorter one spreads wider. Hover lifts a card (it may overlap the tabs above); podium cards keep their animation, others are still until hovered; no sparkles. Phone: a snap rail of 150px cards with small gaps (no overlap), the middle card full size and the rest at 0.86 and 70% opacity, scaling with the finger as you swipe (a CSS scroll timeline, `animation-timeline: view(inline)`, transform + opacity only: no z-index or filters, which made it janky; a per-frame script for browsers without it), with a "← Swipe to find your card →" hint underneath, starting on the player who last changed their card on this device ("You" tag; `bdc_me` in localStorage, the name only, set by edits.js after a successful PIN edit) or 1st. It loops forever: seven copies of the hand side by side (`data-set` 0–6, middle 3), and when a swipe settles outside the middle copy it jumps whole copies back to the same card in it. Only the settled middle card animates; no idle bobbing in the rail. Tapping a hand card opens the player page.
- **Card edits and PINs (`edits.js`):** changing a nickname, card style or photo asks for that player's 4-digit PIN (or the admin PIN) every time; the PIN is never stored (the old `bdc_punter` login, which kept the raw PIN, is cleared on load). PINs live in the private PIN sheet (see the bdc-inbox notes).
- **Player links (owner 6 Dec):** names in Season stats, the Power table / Peak power, the Results mini cards and the hand go straight to `#player/NAME` (no pop-up). The player page's back link returns to the page you came from (`plpBack()` in player_page.js; the Deck if opened directly).
- **Results rows:** each row's photo is a mini card (`.wr-res`: frame gold/silver/bronze for the season's top 3, cream otherwise, name along the bottom; hover grows it). From 761px the name, place and verdict sit to the right of the card (grid at the end of mixed.css).
- **Home stickers (`week_stickers.js`):** 20 kinds. Always first, in order, when they happen: 180, Bullseye finish, Flair point, Top visit, Highest average, Best moment, Shared points (two or more level on the week's top points). The rest are a seeded shuffle. No Shared win or Split week. Podium sticker names shrink to fit their bar (CSS container units, `--len`).
- **Phone Home hero "Poster" (`hero_phone.js`, CSS at the end of mixed.css; owner 6 Dec):** at 760px and below, `home()` swaps the hero for `heroPhone()` (the original is `home0()`): the winner's card big and tilted over a giant outline week number, the kicker, the headline (`heroTitle`), a Title race bar (top 3 spread evenly, names in gold/silver/bronze, weeks left, taps to the table), every sticker the week earned (`weekStickers(last, 12)`) in a strip moved by a transform (not scrolling: smooth at slow speed), copies follow so it loops both ways, a sideways drag moves it with a little momentum while up/down still scrolls the page, and it drifts left at 15px/s 2.5s after a touch (off for reduced motion; entrance animations off in the strip), and a compact Share button with Read the full week as a link. Peak power's On the rise column moves below the list on phones.
- **761–1150px Home hero:** same as desktop, scaled down: text left, the big card beside it, stickers under the text; below 980px the four stickers run full width under the text and the card (grid on `.hero`). The old card-in-the-sticker-row layout is overridden at the end of mixed.css. Desktop (1151px+): the winner's card is `min(440, max(264, 29% of the window))` wide and vertically centred beside the text.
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
