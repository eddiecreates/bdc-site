# Bad Darts Club website (baddarts.club)

This repository is the whole website: its source and the live site.
- **The live site** is `docs/`. GitHub Pages serves it at baddarts.club. Pushing to `main` deploys it in a minute or two. Never edit `docs/` by hand: it is build output.
- **The source** is `src/app/`: plain, readable files, exactly what ships (only joined and compressed).
- **The owner** can't code. Keep explanations plain, and say whether a change is live yet.

## Where everything else lives
- **Data:** the master Google Sheet "Bad Darts Club", ID `1fhWWX016CjgRKcLO-qekAEg-VQvSdADKI9Tb_yDpvqE`. The site reads it live, so data changes never need a deploy.
- **Images:** player and season images live in the separate public repo `eddiecreates/bdc-assets`, served at `https://eddiecreates.github.io/bdc-assets/`. The site loads `players.json` from there at boot.
- The `bad-darts-club` skill covers routine jobs: weekly results, players and photos, seasons, reviews.

## Building (one command)
From `src/`: `bash build/build.sh`, then commit `src/` and `docs/` together and push (`git -c push.negotiate=true push`).
It does: `assemble.py` (joins `app/` into `out/`) → `mktest.py` (the hidden test page) → `minify.mjs` (esbuild, installed into `src/node_modules` on first run) → `version_bust.py` (`version.json` + the checker that reloads open pages after a release; it waits while someone is mid-edit) → syntax check → copies `out/` to `../docs/` (keeping `CNAME`). `release.sh` is an old name for the same thing.

## How the source is laid out (`src/app/`)
- `index.html`: the page markup (head, header, menu, tab bar, the edit pop-ups). Each `<!-- include: … -->` line is replaced by those files, in that order.
- `css/main/*.css`: the base styles, in cascade order. `css/last/*.css`: the final layer (the flat "mixed" look, then the 7 Dec features); it comes last so it wins. **Change the look in `css/last/`**, in the file for that feature; add a new numbered file for a new feature and add it to the include line.
- `js/app/*.js`: one script, split by feature, in order. `01b-boot-and-app-start.js` boots and opens `function app(L) { … }`, which closes at the end of `30-ticker-and-boot.js`; files 02–30 run inside it, so they share its variables (`L`, `N`, `S`, `standings`, `ST`, `last`, `PWR`…). `js/modal-*.js`: the photo, nickname and card-style pop-ups.
- `week.html`: the week sheet (its own small page). `assets/`: icons and the social preview image. `manifest.webmanifest`.
- **Page hook:** `BDC_HOOK` (in `00-setup.js`) is the one watcher for the whole site: anything that must react after a page renders calls `BDC_HOOK.on(fn)` (runs once per frame after DOM changes; `fn` must be safe to run repeatedly). Don't add new page-wide MutationObservers.
- Rules for changes: edit the real code in place (no find-and-replace patch layers); keep one feature per file; remove code that stops being used; run `bash build/build.sh` and check the test page before pushing.

## Feature map (where to look)
- **Sheet loader** `01-sheet-loader.js`: every season from the master sheet. A just-finished season stays current until the 1st of the month the next one starts (or its first results); a week entered twice counts once; `next` = the next season. `window.BDC_TEST_NOW` fakes the date (test page).
- **Maths** `02-league-maths.js`: tables (`tableAt`), stats (`ST`). Ties: points, wins, fewer weeks played, then higher power rating at that week (settled once `PWR_WEEKS` exists). Power rating: Elo across all seasons, each week's order as pairwise matches, K = 48.
- **Cards** `03-card-markup.js`, `04-card-styles.js` (customisation: backgrounds, finishes, easy styles for part-timers: Chalk/Debut, Season colour/Regular, Beer mat/Ten points, Bronze tint/First podium; `CZ_TROPHY` maps styles to trophies). Stickers are never cropped and card text is never cut off.
- **Pages** `05-pages.js`: Home (`home0`), Results (`nights`), Deck (top 3 on a podium above the binder once the season is over; your card tagged "You"; never-played players left out), Compare, Hall of fame (`archive`, `histHTML`, the champion's case with the season logo on its label), Rules, the finished-season Home, the countdown (`preseason`, live clock).
- **Week stickers** `06-week-stickers.js` (20 kinds; fixed first: 180, Bullseye finish, Flair point, Top visit, Highest average, Best moment, Shared points). **Rivalries** `07-rivalries.js`. **Player pages** `08-player-pages.js` (`#player/NAME`, back link returns where you came from; Week by week has a season drop-down top right (every season you played, each with its colour dot); the career tiles stay all-time).
- **The Hand** `09-hand.js`: every card on Home (desktop arc, podium in the middle; phone: one straight snap row in table order, CSS scroll timeline, transform + opacity only). **Phone hero** `10-phone-hero.js` (≤760px "Poster", sticker strip moved by transform). **Share the week** `11-share-week.js` (1080×1350 canvas image; after each week also update the link preview: `python3 src/build/og_week.py ../bdc-assets week.json`, push bdc-assets).
- `13`–`17`: Results week drop-down and Rules points graphic, Ever-present laurel and streak flame, sortable Season stats, folder tabs, the table fan. `18-site-bits.js`: page fade, Compare inside the Deck, `BDC_TEST_UNLOCKS` (empty it after testing).
- **Card edits** `19-card-edits.js`: nickname, style and photo changes use the sign-in pass, else ask for the PIN (never stored). **Wrapped** `20-wrapped.js` (works between seasons). `21-big-title.js` (phone Home title), `22-card-grab.js` (drag to tilt an opened card).
- **Signing in** `23-sign-in.js`: name + PIN once → a signed 6-month pass (`bdc_pass`, never the PIN); profile icon top right on desktop, **You** tab on phones; one-time banner; "Forgot it? Ask Eddie"; `youWon()` turns "X won …" headlines into "YOU won …!" for the signed-in winner. To sign everyone out: run `signOutEveryone` in Apps Script, or POST `{signOutAll:true, pin:<admin PIN>}` (the admin PIN lives only in bdc-inbox).
- **Profile menu** (`meMenu` in 23-sign-in.js; the You tab opens it on phones): My page, Customise my card, My trophies, My … wrapped (between seasons), Share my card, Sign out. **Share my card** `23b-share-my-card.js` + `css/last/12-share-my-card.css`: opens a preview of a 1080×1920 story (your real card with its style, foil and stickers, six stats, the season colour; nothing in Instagram's top 250px / bottom 340px but colour and the small mark). Share / Save image photographs that preview with `assets/vendor/modern-screenshot.js` (loaded only then); the card's back face is hidden and the paper texture's multiply blend is softened for the photo. The Google Fonts CSS is fetched and passed in (`fontCss`) so the photo uses the site's fonts. If the photo fails it falls back to a plain drawn version (`drawMyCard`). Season 1 has no visit/average stats, so it shows Best week and Points per week instead.
- **Your summary** `24-home-summary.js` (under the hero; between seasons: your last season + Wrapped). **My page between seasons** `25-my-page-between-seasons.js` (`plpBetween`: what carries over, what resets, history links).
- **Week links and season switch** `26-week-links-and-season-switch.js`: `#season-N/week-W` (old `#week-W` = Season 1 once Season 2 is on; earlier seasons get `pastWeek`), `lastSeasonF()`, countdown clock (`cdTick`, first Friday 1pm).
- **Club** `27-club.js`: `#club` opens the Trophy room; tabs Trophy room | Hall of fame | Rules; trophy list rarest first; player Trophies panel; "Every week" drop-down (every week, the winner, tap for the write-up); "Look back at" opens that season (`psOpen`).
- **Friday reveal** `29c-friday-pack.js` + `css/main/06-friday-pack.css` (owner, 11 Dec 2026): on a results Friday (`packDue`) the week winner's card appears face down, flips round by itself after ~1.4 s (or on tap) with a flash and confetti, then a solid caption panel. The packet and tearing were removed by the owner the same day: don't bring them back unasked. Exempt from the flat rules in `css/last/00-mixed-look.css` (`:not(.fp *)`). `window.__fp()` opens it; the test page's Reveal button does too.
- **Weekly trophy** `09b-week-trophy.js` + `css/last/17-week-trophy.css` (owner, 11 Dec 2026): the gold trophy passed round each week, live three.js (`assets/vendor/three.module.min.js`, model `assets/trophy.bin`, gzip, made from the owner's Trophy.stl). Home only: left of the big winner card on desktop (`home0`), bottom right of the card on the phone poster (`heroPhone`). Plate = winner's nickname + "WEEK X". Loads only when on screen, stops off screen, frees WebGL when Home goes. Tap/click (not a drag) opens the **showcase** (`wtShow`, `.wts`): page blurred (no player image, owner), big trophy + nickname; × / Escape / tap outside closes. `.wts` and `.wtro-glow` are exempt from the flat-look rules (00-mixed-look, 26-blending). The trophy's data attributes are `data-wtp/wtn/wk` — never `data-nick` (that opens Edit profile). On Home it leans 5° with the top to the right (`lean` group; the card leans the other way); upright in the showcase. Sways from facing left to facing right (45° either side, ~8.8 s each way), drag to turn and it eases back; still under reduced motion.
- **Results tab** opens on the latest week every time it's opened from the menu or tab bar (plain `#nights` resets `S.night`, `30`); a link to a week still opens that week.
- **Router** `28-router.js`: `render()`; between seasons only Home, Club, player pages and old weeks are open. **Trophies** `29-trophies.js` (`ACH`, `lifetimeMedals`). `30-ticker-and-boot.js`: the bottom ticker and start-up.
- **Speed** (boot code in `00-setup.js`/`30`): skeleton screen, cache-first boot (last results drawn instantly, refreshed in the background), the sheet gets 15 s before the last saved results show with "Last updated …" and Try again; fonts load without blocking the first paint.
- **Removed (owner, 6 Dec 2026): Baddy Power betting and TV mode.** Both are in git history; don't rebuild them unasked.

## Review batch (7 Dec 2026) — where things are
- Home: "Read the full week" is the main button, Share beside it; `nextFriday()` (26) prints the Next Friday line (date, 1pm, what's at stake). The ticker shows only on Home, with a pause button (`bdc_tkr_paused`).
- Results: "All weeks" drop-down in `weekPicker` (13); `ptsWhy()` (05) explains bonus points; Share this week on the report; old weeks' winner card back says "Current season stats" (`backNote`).
- Deck/player pages: "Tap to flip" cue; Week by week shows weeks played, with Show all weeks (`S.plwAll`); Best week, trophy chips and Trophy room holders link to their week (`whenHref`, 27).
- Compare: "Weekly finishes" head-to-head first; odds have a "?" explainer. Trophies that need board stats say so while `!L.full` (`TR_STATS`, 27).
- Hall of fame: the live season links to the table; a season's **Signature moment** comes from a "Signature moment" column on the Seasons tab (add the column to use it).
- Rules: `rulesSettled()` (13): ties, the Power rule (5 of the last 10), GGPWDC points only.
- `BDC_MANUAL_TROPHIES` now lives in 02 (a 180 there also gives Ton up, Ton-forty and counts in 180s). Power: the table and the standings use the same weekly change; card backs rank all-time.

- Later on 7 Dec: card backs show the bare power rating; the power "?" toggles open/closed (× to close); player-page trophies are an even grid; Results has the week drop-down only (no prev/next); Compare puts Weekly finishes under the win odds and Rivalries in their own box; the race graph has no Top 4 button; phone table has faint W/Pts bands.
- Scroll memory (`30`): going back (browser back or a page's back link) restores where you were; menu/tab taps open at the top; tapping the tab you're on scrolls up (`18`).

- 9 Dec: table names sit above one row of badges (`.n-nm` / `.n-tg`: rank move, power change, flame, laurel); player-page edit buttons on one line; Nemesis/Owns need 5+ weeks against each other; Molten iron redrawn as rounded crust plates with glowing curved seams; every pop-up gets a × (`.ux-x`, added by `18`, closes via the pop-up's own Cancel/Escape); a bare "X wins" headline rotates its verb per week (`heroTitle`, 05; `youWon` knows the verbs).

- 10 Dec: "Tap to flip" is a button that flips its card (`04`); opened cards show the small photo as a placeholder behind the sharp one, and the sharp photos, masks and outlines are fetched in the background after boot (table order, skipped on save-data; `30`); Trophy room: your trophies get a green tick + green border (`.tr-tick`), the ones you're working towards a progress bar with words (`trBar`, `TR_NOUN`, 27).

- 10 Dec (later): card backs are 7 story stats + Darts + Weight (`cardOf`, 02; Season 1 uses Podiums / Points per week / Best week instead of board stats). **Edit profile** (`js/modal-nkm.js`, `#nkm`): photo (opens the photo pop-up), nickname, darts, dart weight, favourite double; saves `{player, nickname, kit}` to the sheet script, which writes Players columns **Darts / Dart weight / Favourite double** (loader → `L.kit`). The player page shows a kit line under the name (`.cp-kit`). Player page buttons: Edit profile + Card style. Desktop Results card centred beside the report. On phones/tablets (≤1000px) the week winner's cut-out sits faint and grey behind the Results title, top right (`.rs-ghost`, `css/last/15-results-ghost.css`).

## Card materials (owner, 11 Dec 2026)
- `css/last/16-materials.css` + `js/app/04b-finishes.js`. Player photos sit 10% bigger in the window (`--pz` on `.pc-depth`). Emboss on the name, nickname, place line, power chip and rosette; the player stands proud of the background: `.emb` is a copy of the photo cut by `players/KEY-player-mask.png` (made by `make_player.py`) with a soft drop shadow and light edge, faded out towards the bottom. Varnish glare drifts over the photo; faint paper grain over the card.
- **Reactive materials (11 Dec 2026):** `applyCard` (04) sets `fx-live` plus `--lx/--ly` (light %), `--tx/--ty` (-1..1), `--tilt` and `--lit` on the card while it is hovered, dragged or tilted with the phone. `16-materials.css` uses them: rainbow finishes (`.fx.rb`) hue-shift, a refraction band (`.fx::after`, strength `--rb`) shows only when tilted, each glitter fleck flashes at its own angle (`--k/--kx/--ky`, CSS `sin()`), a varnish hot spot follows the light, the window rim catches light, emboss shadows fall away from the light. Idle cards keep the timer shimmer. Phone tilt (smoothed, full effect at 15° of phone tilt, the card turns up to 30°/22°) drives the opened card or the player-page card (end of `22-card-grab.js`; iPhones ask once on the first tap). A 3D (three.js) version was tried and dropped by the owner as too slow: don't rebuild it unasked.
- **Masks below the name (owner, 11 Dec 2026):** `make_player.py` fills the player in on the card masks (foil, player, outline) below 58% of the photo height (any column with the player at or below that line is player down to the bottom), and fades the outline out between 50% and 66%, so nothing looks cut off behind the name (Jai's bath). The cut-outs (`cut`, `cut-hd`, `cutouts/`) stay true. `apply_cutout.py` rebuilds through it.
- Tapping "Tap to flip" (`.pull-h`) on an opened card no longer closes it (`28-router.js`).
- Finishes are card styles drawn by `fxHTML` (pattern texture made once in a canvas, sheen and glitter in CSS), masked to the photo background like the other styles. Keys stay the same so players keep their picks: Rainbow holo → **Superfractor** (season title), Diamond → **Prizm**, Neon → **Refractor**, Frozen → **Cracked ice**, Chrome shards → **Chrome**, Molten iron → **Molten**, Glitter → **Shimmer**, Disco → **Atomic**, Forged iron → **Black**. New styles: **Mojo** (Bull nerves trophy), **Wave** (Back to back), **Holo** (`holofx`, new trophy **Triple crown**: win the week, the top visit point and the flair point in one week). Hypnotic bull, Lightning storm and the illustrated styles are unchanged.

## 2027 World Rankings and World Championship (owner, 10 Dec 2026)
- `#world` (the **2027** tab: desktop nav after Club; on phones a "2027" folder tab inside Club). Code: `29b-world.js` + `css/last/14-world.css`. Settings in `WC` (year, seasons 2, 3, 4, dates, format).
- Seeds: hidden ranking points per season finish (`RPTS` 25/18/15/12/10/8/6/4/2, anyone else who played 1); only the seed number shows. Ties: best single finish, then power rating. Season 1 doesn't count. Everyone who plays is in.
- Groups of 3 (snake seeding, `floor(n/3)` groups), top two go through; knockout pads to a power of 2 so the best group winners get byes; winners meet a runner-up from another group. 501 best of 3; semis and final best of 5. Played Mon 13 – Fri 24 Dec 2027, any day (arranged between players).
- The page is centred, with no Club tabs on it (phones reach it through Club's 2027 tab). The rankings show **Prize money** instead of points: just for fun, `wcPrize` curves the hidden points (~62 pts ≈ £5m, one appearance a few thousand) with a fixed per-player wobble and always falls with the seed.
- Results: master sheet **Matches** tab (gid 2027001): Stage (Group / Quarter-final / Semi-final / Final), Group (A, B…), Player 1, Player 2, Legs 1, Legs 2, Date. One row per match as results come in.
- Calendar: S2 8 Jan – 30 Apr (17), S3 14 May – 20 Aug (15), S4 3 Sep – 10 Dec (15), one week off between. Seasons 3 and 4 rows are in the Seasons tab as "Name TBC" (no colour yet). Trophy name TBC.

## 26s (owner, 7 Dec 2026; counted from Season 2)
- Every 26 (bed and breakfast) from every game that week, main, side and play-offs, goes in the Results tab's **26s** column (one number per player per week; blank = none). The owner sends the counts with the week's results.
- Shows as: the **Bed & Breakfast** week sticker (priority, most 26s that week; `06`), a 26s column in Season stats (`15`), a 26s career tile beside 180s (`careerPanel`, `29`), a ticker line (`30`). Not on card backs (owner).
- The week sheet (`week.html`) has a 26s counter per player under Scores; its message adds a `26s:` line. It also reads the site's last saved results (`darts_cache`) for the roster (new players), the season's name, week number, colour and side games.
- Trophy **Full English** (`fulleng`): three 26s in one week. It unlocks the **Fry-up** card style (`eggs` in `04`: fried eggs on greasy-spoon blue).

## Test page
baddarts.club/test.html (hidden, noindex): the real site on dummy data. Moments: Live now, Season 1 ended, Season 2 countdown, Mid Season 2, Season 2 ended. Signed in as Eddie / Darren / signed out / new player (Tom). Calls to the sheet script are stubbed there. Refresh its data with `node sim/testscen.js` (from `src/`; uses `sim/sheet/*.csv`, `sim/real.json` and the loader in `app/js/app/`). Eddie's write-ups there are personal on purpose.

## Other tools (`src/build/`)
Card photos: `make_player.py` (with `card_webp.py`), `inbox.py`, `auto_photo.py`, `apply_cutout.py`, `lift_player.py` (see the bdc-inbox notes). Season end: `freeze_champion.py`, `freeze_season.py`. Link preview: `og_week.py`. Icons: `src/og/make.py` (one-off).

## Season end: freeze the champion's card
The Hall of champions case is a time capsule. When a season's champion is decided, run
`python3 src/build/freeze_champion.py ../bdc-assets SEASON_NO KEY "Nickname" "bg:style-or-blank"` (current nickname and Players-tab Background),
push bdc-assets, and paste the printed text into that season's **Champion card** cell (Seasons tab).
Then freeze the season's data once the review and verdicts are in and the nightly backup has run:
`python3 src/build/freeze_season.py ../bdc-inbox/backups/master.json ../bdc-assets SEASON_NO`, push bdc-assets. The loader then reads that season from `bdc-assets/seasons/frozen.json` instead of the sheet (sheet edits to it no longer show).

## Rules from the owner
- **Wording:** say "weeks", never "nights".
- **Colours:** each season has its own colour (a finished season keeps its colour until the countdown). Gold is only for champions and trophies.
- **Season 1:** it is GGPWDC (points only, no stats). Will and Ange appear as Willy and Anj.
- **Cards:** stickers are never cropped, and card text is never cut off.
- **Decisions:** ask the owner when something is ambiguous, and give blunt feedback. When the owner is making a list, don't change anything until they say "run it".
