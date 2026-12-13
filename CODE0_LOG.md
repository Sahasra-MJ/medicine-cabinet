# Code0 usage log

Code0 (CodeZero by Frigga Cloud) is a VS Code extension that indexes a codebase and helps you understand it: code graph, feature mapping, impact analysis and planning before changes. Use it for real, then fill this in honestly. Delete these instructions once done.

For each activity write: what you asked, what Code0 gave you, what YOU checked or changed, and the outcome. Short and specific beats long and vague.

## Activity 1: understand the expiry logic
- **Task:** [suggestion: open the repo with Code0 and ask it to map how a medicine's status (expired/expiring/soon/safe) is computed, from `utils/expiry.js` to the card colour in `styles.css`]
- **What Code0 did:** [FILL IN]
- **What I verified myself:** [e.g. ran the unit tests, changed the 30-day limit and confirmed which files needed to change]
- **Outcome:** [FILL IN]

## Activity 2: impact analysis before a change
- **Task:** [suggestion: before adding a `batchNumber` field, ask Code0 which files would be affected (model, validate.js, AddForm, MedicineCard, tests)]
- **What Code0 did:** [FILL IN]
- **What I verified myself:** [FILL IN]
- **Outcome:** [FILL IN]

## Activity 3: add a feature with a plan
- **Task:** [suggestion: plan and add a "sort by stock left" option, or a `?member=` filter on `GET /api/medicines`]
- **What Code0 did:** [FILL IN]
- **What I verified myself:** [FILL IN]
- **Outcome:** [FILL IN]

## Activity 4: debugging or testing
- **Task:** [suggestion: write a test for a rule in `interactions.json`, or trace why the dose guard returns 409 for a different brand]
- **What Code0 did:** [FILL IN]
- **What I verified myself:** [FILL IN]
- **Outcome:** [FILL IN]

## Other AI assistance
The initial project structure and first draft, the UI redesign, and the dose-gap guard, interaction check and emergency card were written with Claude (Anthropic). TODO before submitting: read every file, run the tests, and only keep the next sentence if it is true: "I read through every file, ran the tests, and can explain each part (see EXPLAIN.md)."
