# Bad Darts Club

## Running the league

On Friday open [the week sheet](https://baddarts.club/week.html). Check the season, week and players. Add game winners, then use the play-off prompts for tied places. Check the points and tap Send. The existing Apps Script sends these details to Week inbox for review. Sending does **not** publish scores automatically.

In [Bad Darts Club](https://docs.google.com/spreadsheets/d/1fhWWX016CjgRKcLO-qekAEg-VQvSdADKI9Tb_yDpvqE/edit), add the report to Weeks, games to Game log, and one Results row per player with Finish and Total pts. Leave unavailable stats blank. Enter the podium and bonuses before publishing the winner. A week needs a first place to appear. Corrections to finished seasons use the same tabs. Reload Home after the public CSV refreshes. The browser can temporarily show older results while the sheet catches up.

Players controls nicknames, card looks and the image keys in [bdc-assets](https://github.com/eddiecreates/bdc-assets). Add the next row in Seasons ahead of the first Friday. Keep the column headings. Rules supplies the club rules. The existing Matches tab holds Worlds scores. Keep PINs and signing keys out of this public repo and out of all public tabs. Sign-in and edits keep using the deployed Apps Script. Photo changes go through approval.

## Build and review

From the repo root run `bash src/build/build.sh` with Python 3, Node and npm available. Run `node checks/scoring.cjs` for the maths checks. Commit source and docs together. GitHub Pages serves docs from main with the existing CNAME. Review before merging.

For a private dummy version, clone bdc-assets alongside this checkout. From the root run `python3 src/test/preview.py ../bdc-assets ../Bad-Darts-Test.html`. Open the resulting file in a browser. The dropdown switches between five scenarios. Choose any four digits in the simulated login. Practice changes disappear on reload. Never put the generated file under docs.
