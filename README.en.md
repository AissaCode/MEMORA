# MEMORA — Learn Smarter. Remember Longer.

MEMORA is an installable, local-first study PWA for active recall, spaced reviews, quizzes, short focus sessions, memory exercises, and study statistics. It uses vanilla HTML, CSS, and JavaScript with IndexedDB and LocalStorage; no account, backend, or connected AI API is required.

![MEMORA Arabic dashboard](assets/images/memora-dashboard-ar.png)

## Features
- Create and review flashcards; practice before revealing answers; use a simple, transparent interval scheduler.
- Take quizzes and memory challenges, use a focus timer, and inspect descriptive study history.
- Use a rules-based local study helper to draft cards and concepts from pasted text. It is not generative AI.
- Switch between English LTR and Arabic RTL, themes, and export/import local data backups.
- Install on Android and use the cached app shell offline after an initial online load.

## Run locally
Serve over localhost or HTTPS (required for service workers and IndexedDB):

```sh
python3 -m http.server 3000 --bind 0.0.0.0
```
Open `http://localhost:3000/`. Run logic tests with `npm test` (Node.js).

## Android installation
Open the HTTPS deployment in Chrome, then select **Install app** or **Add to Home screen**. Load it once while online to cache the app shell. Device/browser behavior can vary.

## Privacy and evidence
Study records live in browser storage; there is no sign-in, cloud sync, or automatic backup. Export a backup before changing devices or clearing browser data. Educational methods are evidence-informed, but MEMORA itself has not been clinically tested. The scheduler is a basic heuristic, not FSRS; memory exercises do not claim to improve general intelligence. See [research/evidence-summary.md](research/evidence-summary.md) for references, DOI links, and evidence limitations.

## Tests
`npm test` currently runs eight Node.js unit tests for scheduling, card validation, focus helpers, challenge bounds, and descriptive statistics. See [requirements.md](requirements.md) for scope and acceptance criteria.

## License
No license has been assigned. All rights reserved unless a license is added.
