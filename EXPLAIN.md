# Explain it yourself: study guide

Read this, then open each file and trace it once. Reviewers will ask you to explain your code.

## The 30-second pitch
"Homes forget what medicines they have, so they buy duplicates and keep expired ones. My app stores each medicine with its active ingredient, expiry and stock. It colours items by expiry, finds medicines by symptom, and before you buy something it compares active ingredients, so a different brand of the same drug is caught."

## One request, end to end (add a medicine)
1. `AddForm.jsx` sends `POST /api/medicines` through `api.js`.
2. `app.js` parses the JSON, `routes/medicines.js` sends it to `controller.create`.
3. `middleware/validate.js` checks name, date, numbers; lists are cleaned by `toList`. Errors return 400 with details.
4. If no ingredient was typed, `lookupIngredients` fills it from `data/ingredients.json`.
5. `Medicine.create` saves it. `describe()` adds computed fields and the result returns as 201.
6. React reloads the list and alerts.

## The three bits of logic (all in `server/utils/`)
**1. Days to expiry** (`expiry.js`). Compare calendar dates, not timestamps: `Date.UTC(year, month, day)` for both dates, subtract, divide by 86,400,000 ms. Comparing raw timestamps gives off-by-one errors around midnight and time zones. Status: below 0 expired, 0-30 expiring, 31-90 soon, above 90 safe.

**2. Stock vs expiry** (`expiry.js`). `stockDaysLeft = floor(quantity / dosesPerDay)`. If that is larger than days to expiry, the person can't finish the pack: `wasteWarning`. If it is 3 or fewer: `runningLow`. When `dosesPerDay` is 0 (only when needed) the value is `null`, so neither warning fires.

**3. Ingredient matching** (`duplicate.js`). Each medicine stores an array of ingredients. For a new name we look up its ingredients, then keep cabinet items whose arrays overlap (`shared()`). That's why Crocin matches Dolo 650, and Combiflam (ibuprofen + paracetamol) overlaps with both a paracetamol and an ibuprofen product. Expired matches are reported separately. Unknown brands fall back to an exact-name match.

## The newer features
**Dose-gap guard** (`utils/dosing.js`, `logDose` in the controller). "Used one" calls `POST /api/medicines/:id/dose`. The controller loads doses from the last 48 hours and `checkDoseGap` looks, for each of the medicine's ingredients, at the latest dose of *any* medicine containing that ingredient. If `now - takenAt` is shorter than the gap in `doseGaps.json`, it returns the one with the longest wait left. The API answers 409 with a message; the client shows `window.confirm` and, if the person agrees, repeats the call with `{ force: true }`. Each `Dose` row copies the ingredients, so history survives edits and deletes. Weakness: only doses logged in the app are known.

**Interaction check** (`utils/interactions.js`). `interactions.json` has `classes` (nsaid, antihistamine) and ordered `rules`. A rule side can be an ingredient or a class, checked both ways round (`matchesSide`). The first matching rule wins, so specific rules come before broad ones. Identical ingredients are skipped because that case belongs to the duplicate check. `findCabinetInteractions` compares every pair of in-date medicines and skips pairs that belong to two different family members. It runs inside `/api/alerts` (cabinet) and `/api/medicines/check` (buying).

**Emergency card** (`client/src/components/Emergency.jsx`). It fetches medicines and members, keeps the in-date ones, and saves a snapshot in `localStorage`. If the fetch fails it shows the snapshot with the save time. Contacts are stored only in `localStorage`, never sent to the server. Weakness: it works only on the device that saved it.

## Why these design choices
- **Pure functions in `utils/`:** they need no database, so tests run instantly.
- **Validation in middleware/controller, plus Mongoose rules:** two layers. The first gives friendly messages, the second protects the database.
- **Central `errorHandler`:** every error leaves the API in one JSON shape; bad ids (CastError) become 400, not 500.
- **Static ingredient JSON, not a collection:** it's small, read-only reference data. A collection would be the next step if users could edit it.
- **Route order:** `/search` and `/check` are declared before `/:id`, otherwise Express would treat "search" as an id.

## Questions you may be asked (practice answers)
- *Why compare ingredients and not names?* Brands differ, the drug is the same; double-dosing is the risk.
- *How would you scale the ingredient list?* Move it to a collection with an admin screen, index on brand name, optionally import from a drug database.
- *What happens with a bad id?* Mongoose throws CastError; the error handler returns 400.
- *What would you add with another day?* Login (JWT) so each family has its own cabinet, and email reminders with node-cron.
- *What are the weaknesses?* Starter ingredient list, tags typed by users, no auth, single time zone.
- *Why is the dose check by ingredient?* Taking Dolo 650 and then Crocin is the same drug twice. A brand-only check would miss it.
- *Why 409 and not 400?* The request is valid but conflicts with the current state (a recent dose). The client can retry with `force`.
- *Why can the person override the warning?* The gaps are general guidance, and the person may have a doctor's different instructions. The app warns, it does not decide.
- *How did you test it?* Unit tests for the logic, validation tests for bad input, integration tests against an in-memory MongoDB.

## Try these small changes to prove you understand it
1. Change "expiring" from 30 to 45 days. Which files and tests change?
2. Add `batchNumber` (string) to the model and form.
3. Add `GET /api/medicines?member=<id>` filtering.
4. Add `diclofenac` to a new rule in `interactions.json` and write a test for it.
5. Change the paracetamol gap to 6 hours. Which tests fail and why?
