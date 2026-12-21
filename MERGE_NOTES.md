# Trinity merge notes (branch `trinity-merge`)

Source repos merged unchanged except for the items below. The three original repos were not modified.

## Cleanup
- Shared governance constants: 4 separate copies (Veritas `App.tsx`, Scriptures `governanceCheck.ts` + `diagnostics.ts`, Live With God `governance.ts`) now re-export from `src/core/governance.ts`. Values were identical; nothing changed numerically.
- Removed `scriptures/services/geminiTranslation.ts` — unused, and it created a Gemini client in the browser at import time.
- Removed `scriptures/data/priesthoodSermonsData.ts` — unused (the Scriptures app uses `priesthoodSermons.ts`).
- Renamed Live With God's `priesthoodSermonsData.ts` → `wellnessSermonsData.ts`. It holds different (wellness) sermons, not a duplicate of the Scriptures set.
- Not carried over: `dev-dist/` build output, Veritas `data/saved_ledgers/*.json` test ledgers (now git-ignored runtime data), Scriptures' hand-written `sw.js` (one generated service worker now covers all three), the `react-example` package names.
- Book 116 offline answer now uses its real title, "The Testament of the Bridegroom".

## Transparency
- Scriptures study assistant and translation now call Gemini through `POST /api/scriptures-ai` on the server, so the API key never reaches the browser.
- Each Scriptures assistant reply shows a provenance line, e.g. `Unverified · generative model (gemini-2.5-flash) · confidence 0.60` or `Verified · rule routing · confidence 1.00`.
- Veritas `/api/ai-assist` responses now include a `provenance` field next to its existing deterministic `mathEvaluation`.

## Shell
- One top menu bar (Veritas 7 / Scriptures / Live With God). Each app loads only when opened. Links: `#/veritas`, `#/scriptures`, `#/wellness`.
- Dark mode is set per module: on for Veritas 7 and Live With God, off for The Scriptures.

## Open items
- Book 116 decided: optional addition outside the 115-book canon, OFF by default for adults, and excluded from Kids Mode entirely (adult/guardian choice). Kids queue stub removed from `public/`; guarded by `book116Policy.test.ts`. Drive queues updated to match.
- Choose the production host for `server.ts` before going live.
