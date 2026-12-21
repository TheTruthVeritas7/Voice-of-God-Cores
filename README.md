# Voice-of-God-Cores

The Trinity of Voice of God — **Veritas 7**, **The Scriptures According to Christ and God**, and **Live With God** combined into one app.

| Module | Role | Code |
|---|---|---|
| Veritas 7 | Analytical math core (Layer A) | `src/apps/veritas` |
| The Scriptures According to Christ and God | Text reader & word base (Layer B) | `src/apps/scriptures` |
| Live With God | Wellness & stewardship (Layer C) | `src/apps/wellness` |
| Trinity core | Shared governance + provenance | `src/core` |
| Trinity shell | One menu bar that switches between the three | `src/shell` |

## Transparent ("black-boxless") answers

`src/core/provenance.ts` tags answers with where they came from, a confidence score, and whether a deterministic rule or canon source verified them.
Gemini output is **always marked unverified** and capped at 0.6 confidence; deterministic engine, canon text, and rule routing (for example WWJD → Priesthood Sermons) are verified.

## Single source of governance

`NON_COMMERCIAL_USD`, `W_PHYS`, `INTERNAL_CLOSURE_TOL`, `LOOP_INVARIANT_MIN`, `DELTA_T` and `DELTA_T_MIN` now live only in `src/core/governance.ts`.
All three apps import them from there, and `src/core/core.test.ts` fails if any app ever drifts.

## Run it

```bash
npm install          # .npmrc sets legacy-peer-deps (avoids the ERESOLVE conflict)
cp .env.example .env # add GEMINI_API_KEY for online AI; without it every app uses its offline/deterministic fallback
npm run dev          # http://localhost:3000  (#/veritas, #/scriptures, #/wellness)
npm test             # 71 tests across core + all three apps
npm run build        # production build to dist/
npm start            # serves dist/ + the API from server.ts
```

## Deployment note

The combined app uses `server.ts` (Express) for Gemini and the Veritas ledger API, so it needs a server host (Cloud Run, Firebase App Hosting, or AI Studio), not static-only Hosting.
No `firebase.json` is included on purpose, so nothing can deploy over `voice-of-god-48544.web.app` or `live-with-god-app` by accident.
All three apps already share the Firebase project `voice-of-god-48544`.

## License

CC0 1.0 Universal — see `LICENSE`.
