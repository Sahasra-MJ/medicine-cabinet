# Medicine Cabinet

A household medicine organizer built with the MERN stack.

## The problem
In many homes, medicines pile up in a drawer. Nobody remembers what each strip is for or when it expires, so the same medicine gets bought again the next time someone falls ill. Medicine Cabinet records what is at home and answers three questions:

1. What do we already have, and what is it for?
2. What is expired or about to expire?
3. If I'm about to buy this, do we already have it under a different brand name?

## Features
- **Cabinet with expiry colours**: every medicine shows days left. Red is expired or within 30 days, amber is within 90 days, green is in date.
- **Find by symptom**: tag a medicine with what it is for (fever, headache). Type "headache" to see what is at home, in-date medicines first.
- **Before-you-buy check**: compares *active ingredients*, not brand names, so searching "Crocin" finds the "Dolo 650" you already have (both paracetamol).
- **Stock prediction**: tablets left ÷ doses per day gives days of stock. It warns when stock is running low, and when you won't finish a medicine before it expires.
- **Cabinet alerts**: expired, expiring soon, running low, will-expire-before-finished, and medicines sharing an ingredient (to avoid double-dosing).
- **Family members**: assign a medicine to a person, and save each person's medicine allergies.
- **Dose-gap guard**: "Used one" logs the dose. If the same active ingredient was taken too recently, even under another brand, the app warns before logging it.
- **Interaction check**: flags risky pairs at home (for example two anti-inflammatory painkillers) and when you are about to buy one.
- **Emergency card**: 112 / 108 tap-to-call, each person's allergies, medicines at home and your own contacts. Works offline from a saved copy and can be printed.
- **Strip scan**: photograph a strip and the app reads the name and expiry date in the browser (Tesseract.js). "Show me a strip" reads the answer aloud.
- **Extras**: doctor-visit summary, trip kit checklist, WhatsApp shopping list.
- Input validation, centralised error handling and automated tests.

## Tech stack
MongoDB + Mongoose, Express.js, React (Vite), Node.js. Tests: Jest and Supertest (`mongodb-memory-server` for integration tests).

## Architecture
```
medicine-cabinet/
├── server/
│   ├── models/          Medicine, Member, Dose, Waste (Mongoose schemas)
│   ├── routes/          URL -> controller wiring
│   ├── controllers/     request handling
│   ├── middleware/      validate.js, errorHandler.js
│   ├── utils/           expiry.js, duplicate.js, dosing.js, interactions.js (core logic, no DB needed)
│   ├── data/            ingredients.json, doseGaps.json, interactions.json (reference data)
│   └── tests/
└── client/src/
    ├── components/      MedicineCard, AddForm, BuyChecker, AlertBanner, Emergency, Family, ...
    ├── api.js           one place for all fetch calls
    └── App.jsx
```
Flow: React -> `/api/*` (Vite proxy in dev) -> Express route -> controller -> Mongoose -> MongoDB. Business rules live in `utils/` as pure functions so they can be unit tested without a database.

## Setup
Requirements: Node 18+, and MongoDB running locally (or a MongoDB Atlas URI).

```bash
git clone <your-repo-url>
cd medicine-cabinet

# backend
cd server
npm install
cp .env.example .env        # edit MONGO_URI if needed
npm run dev                 # http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

## Run the tests
```bash
cd server
npm test                    # unit + validation tests, no database needed
npm run test:integration    # API + MongoDB tests (downloads a test mongod on first run)
```

## API
| Method | Route | Purpose |
|---|---|---|
| POST | `/api/medicines` | Add a medicine (validated) |
| GET | `/api/medicines?status=expired\|expiring\|soon\|safe` | List, optionally filtered |
| GET | `/api/medicines/:id` | One medicine |
| PUT | `/api/medicines/:id` | Edit |
| DELETE | `/api/medicines/:id` | Remove |
| GET | `/api/medicines/search?symptom=headache` | Find by symptom, in-date first |
| GET | `/api/medicines/check?name=Crocin` | Before-you-buy ingredient check |
| POST | `/api/medicines/:id/dose` | Log a dose. 409 with a warning if too soon; send `{ "force": true }` to log anyway |
| GET | `/api/doses` | Dose history, last 7 days |
| GET | `/api/alerts` | Expired, expiring, low stock, waste, duplicates, interactions |
| GET/POST | `/api/members` | Family members |
| DELETE | `/api/members/:id` | Remove a member (their medicines are kept) |

Errors always return JSON: `{ "error": "...", "details": ["..."] }` with 400 (bad input), 404 (not found), 409 (dose too soon) or 500.

## Screenshots
![Cabinet](docs/screenshots/cabinet.png)

| Before you buy | Emergency card | Mobile |
|---|---|---|
| ![Before you buy](docs/screenshots/before-you-buy.png) | ![Emergency card](docs/screenshots/emergency-card.png) | ![Mobile](docs/screenshots/mobile.png) |

![Dose log](docs/screenshots/dose-log.png)

## AI development experience

I used **Code0** (the CodeZero VS Code extension) with the Code-Zero agent on a free OpenRouter model to understand and change this codebase. I kept each request narrow, naming the exact files it could read, and I checked its answers against the code and by running the tests. Full details for each task are in [CODE0_LOG.md](https://github.com/Sahasra-MJ/medicine-cabinet/blob/main/CODE0_LOG.md).

**Tasks where I used Code0**
1. **Tracing the expiry status:** asked it to map how a medicine's status (expired / expiring / soon / safe) flows from `expiry.js` through the API to the card colour in the UI. Its first attempt failed on authentication, and it worked once I pointed it at the local folder. I checked the thresholds against `expiryStatus()` myself.
2. **Impact analysis for a new `batchNumber` field:** asked which files would change. It listed the model, validation, form and card, and correctly said the controller needs no change. I searched the project to confirm the list was complete.
3. **Generating boundary tests:** asked it to write Jest tests for the status boundaries (-1, 0, 30, 31, 90, 91 days). I ran the full suite myself (36 tests passing) and read the test names in verbose mode instead of relying on its "passing" message.
4. **Adding a `?member=<id>` filter:** asked it to add an optional filter to `GET /api/medicines`. It only syntax-checked the change, so I tested the endpoint myself, including an invalid id, and noted the missing validation and tests.

**What I learned about using it:** Code0 is most useful when it has the code in front of it and a narrow question. It was accurate on the main logic, but it sometimes described files loosely or claimed success after only a syntax check, so I treated its output as a draft to verify.

## Other AI assistance
The initial project structure and first draft, the UI redesign, and the dose-gap guard, interaction check and emergency card were written with Claude (Anthropic). The study guide in [EXPLAIN.md](https://github.com/Sahasra-MJ/medicine-cabinet/blob/main/EXPLAIN.md) walks through how each part works.

## Known limitations
- The brand-to-ingredient list is a small starter set (about 40 entries) and must be checked against packaging. Unknown brands only match by exact name unless the ingredient is typed in.
- No login: it is a single shared cabinet.
- Symptom tags are typed by the family; the app never suggests what a medicine is for.
- No email or push reminders yet. Alerts show in the app.
- Dates are compared as calendar days; the server's local date is used for "today".
- The dose gaps (`doseGaps.json`) and interaction rules (`interactions.json`) are a small starter list for adults, written from general knowledge. They are a prompt to check the pack or ask a pharmacist, not a drug database. Ingredients without a rule are not checked.
- The dose guard knows only doses logged in the app. A tablet taken without tapping "Used one" is invisible to it.
- The emergency card keeps its last loaded copy and your contacts in the browser (`localStorage`), so it works without signal on that device only. It is not a full offline app (no service worker yet).
- Strip scanning uses OCR in the browser and can misread blurry or curved strips. Always check the name and date it fills in.
- Integration tests need a MongoDB binary download on first run (`mongodb-memory-server`).

## Disclaimer
Medicine Cabinet is an organizer. It does not give medical advice or dosage guidance. Check with a doctor or pharmacist before taking any medicine.

## Safety features

- **Dose-gap guard.** "Used one" logs a dose (`POST /api/medicines/:id/dose`). If the same active ingredient was taken too recently, even under another brand, the API answers 409 and the app asks before logging it. Minimum gaps live in `server/data/doseGaps.json`. History is at `GET /api/doses`.
- **Interaction check.** Risky pairs are in `server/data/interactions.json` (ingredients and classes, first matching rule wins). They show in cabinet alerts and in "Before you buy".
- **Emergency card.** Allergies, medicines at home and call numbers per person. The last loaded copy and your contacts are kept in the browser, so it still opens without a connection. Print it for the fridge.

The dose gaps and interaction rules are a starter list from general knowledge, not a medical database. Check them with a pharmacist before relying on them.
