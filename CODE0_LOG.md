# Code0 usage log

Code0 (CodeZero by Frigga Cloud) is a VS Code extension that indexes a codebase and helps you understand it: code graph, feature mapping, impact analysis and planning before changes. Use it for real, then fill this in honestly. Delete these instructions once done.

For each activity write: what you asked, what Code0 gave you, what YOU checked or changed, and the outcome. Short and specific beats long and vague.

## Activity 1: understand the expiry logic
- **Task:** Asked Code0 to map how a medicine's expiry status (expired/expiring/soon/safe) is computed, from the API to the colour on the card, and to list every file involved.
- **What Code0 did:** My first attempt failed because Code0 returned "Not authenticated" for the GitHub repo and found no local copy. I fixed it by giving it the local folder path, and it then read the files directly. It traced the flow through `server/models/Medicine.js`, `server/utils/expiry.js`, `server/controllers/medicineController.js`, `client/src/api.js`, `client/src/components/MedicineCard.jsx` and `client/src/styles.css`. It showed that `daysToExpiry()` compares calendar dates, that `expiryStatus()` maps below 0 to expired, 0 to 30 to expiring, 31 to 90 to soon and above 90 to safe, that `describe()` adds the status to each API response, and that the card's `status` class drives the colour in the CSS.
- **What I verified myself:** I opened `expiry.js` and checked that the thresholds Code0 reported (0, 30 and 90 days) match `expiryStatus()`. I also noticed that the sample JSON in its answer was made up and not from my database, so I ignored it.
- **Outcome:** I can now explain the full path from a stored expiry date to the card colour, and I know which files to change if the thresholds change.

## Activity 2: impact analysis before a change
- **Task:** Before adding a `batchNumber` field to a medicine, I asked Code0 (read-only, limited to four files) which files would be affected and what would change in each.
- **What Code0 did:** It listed the changes needed in `server/models/Medicine.js` (a new schema field), `server/middleware/validate.js` (a length check like the existing `notes` rule), `client/src/components/AddForm.jsx` (initial state and a new input) and `client/src/components/MedicineCard.jsx` (show the batch number when present). It also explained that no controller change is needed because `describe()` copies every field through to the API response.
- **What I verified myself:** I searched the whole project for `notes`, the existing field that `batchNumber` would copy, and the same four files came up, so Code0's list was complete. I also found one mistake: it said `describe()` is in `medicineController.js`, but it is actually defined in `server/utils/expiry.js` and only imported by the controller. Its conclusion (no controller change needed) was still correct.
- **Outcome:** I now know the exact files to touch for a new text field, and I know that tests and the README would also need a small update. Code0 skipped those only because I limited it to four files.

## Activity 3: generate a test
- **Task:** Asked Code0 (limited to reading `server/utils/expiry.js`) to write a Jest test, `server/tests/expiry.boundaries.test.js`, checking the status at the boundaries of -1, 0, 30, 31, 90 and 91 days.
- **What Code0 did:** It created a table-driven test using `it.each` that calls `expiryStatus()` for each boundary and checks it returns expired, expiring, expiring, soon, soon and safe respectively. It also ran the tests and reported them passing.
- **What I verified myself:** I ran `npm test` myself instead of trusting its "passing" message: all 5 suites and 36 tests passed. I also ran the new file in verbose mode to read the test names. Code0's generated title had the `%s` and `%d` placeholders in the wrong order, so I fixed it and confirmed all 6 boundary cases now read correctly.
- **Outcome:** The suite now covers every status boundary, so an off-by-one change in `expiry.js` would be caught immediately.

## Activity 4: add a small feature
- **Task:** Asked Code0 (limited to reading `server/controllers/medicineController.js`) to add an optional `?member=<id>` filter to `GET /api/medicines`, keeping all other behaviour unchanged, and to show the diff.
- **What Code0 did:** It added `member` to the destructured query and one line that filters the described results by member id, placed after the existing `status` filter. It then ran `node --check` to confirm the file still parsed.
- **What I verified myself:** `node --check` only checks syntax, so I tested the endpoint myself. I copied a member id from `/api/members`, called `/api/medicines?member=<id>`, and confirmed it returned only that member's medicines. I also called it with an invalid id and found that it returned an empty list with status 200, unlike an invalid `?status=` value, which returns 400. [IF YOU APPLIED THE FIX: I added an `isValidObjectId` check so it now returns 400 for a bad member id.]
- **Outcome:** The filter works for valid ids. Code0 did not add validation or a test for the new parameter, so [I added the validation myself / I noted this as a known limitation]. The frontend does not use the filter yet.

## Other AI assistance
The initial project structure and first draft, the UI redesign, and the dose-gap guard, interaction check and emergency card were written with Claude (Anthropic). 
