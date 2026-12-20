# LKNZMZD ScamShield

An experimental, privacy-first consumer fraud warning assistant.

## v0.2.0 — Advanced Detection Intelligence

Paste a suspicious SMS, email, marketplace message, or URL as text. ScamShield
identifies selected warning signals and suggests independent verification.
The app does not visit submitted URLs, send input to a server, or intentionally
store input. Browser features or extensions may retain data; the static host
may log ordinary page requests. Remove real secrets and payment details first.

### Run locally

Open `index.html` in a modern browser, or serve the folder with
`python -m http.server 8000` and open http://localhost:8000. No API keys, build step
or runtime packages are required.

### Cloudflare Pages

Connect the repository root on branch `main` with framework preset **None** and
build command `npm run prepare`. The output directory is `dist`, configured by
`wrangler.toml`. Leave the dashboard output field blank or use `dist`.

The build copies only the app, a 404 page and the Pages response headers.
It uses Node's built-in modules and can run repeatedly. Open `index.html`
directly for local use, or run `python -m http.server 8000 --directory dist`
after preparing the site. No API credentials or server functions are required.

### What's new

- 22 message rules plus syntactic URL inspection (no DNS or remote requests).
- Patterns covering phishing, fake support, delivery fees, employment fees,
  marketplace requests, changed bank details and impersonation.
- Signal explanations and category-based aggregation: context-only links do not
  add to the elevated concern threshold; repeated matches do not inflate it.
- Narrow direct-negation handling and Unicode normalization.
- No stale assessment after input changes; explicit input-limit handling;
  severity labels without a "safe" verdict.
- A 100-message synthetic development benchmark and regression gates.

### Tests

Node.js 18+:
```sh
node tests/analyzer.test.cjs
node tests/evaluate.cjs
node tests/ui.test.cjs
```

Optional browser integration suite (separate development dependency):
```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node tests/browser.test.cjs
```
For a compatible system Chromium, set `CHROMIUM_PATH` to its executable.
GitHub Actions has separate engine and browser jobs; the app itself remains dependency-free.

See [evaluation outcomes and limitations](docs/EVALUATION.md) and
[security boundaries](docs/SECURITY.md).

### Limits

English heuristics, not a validated classifier. False positives and false negatives
are expected. No sender authentication, domain reputation, attachment inspection,
live website checks, OCR, QR decoding or AI model. Signals and concern levels are
not probabilities; no selected indicators does not establish legitimacy. If you
already disclosed credentials or paid, promptly contact the affected provider or
bank via a trusted channel.

## References

- FTC: https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams
- FTC: https://consumer.ftc.gov/articles/how-avoid-scam
- Verbraucherzentrale: https://www.verbraucherzentrale.de/wissen/digitale-welt/phishingradar/phishingmails-woran-sie-sie-erkennen-und-worauf-sie-achten-muessen-6073

## Roadmap

- v0.1.0: Local analysis prototype.
- v0.2.0: Expanded detection and repeatable synthetic evaluation.
- v0.3.0: Multilingual interface and locally evaluated language rules.
- v0.4.0: Offline website intelligence and carefully scoped opt-in reputation.
- v0.5.0: Local OCR and QR extraction without opening links.
- Future: Independent evaluation, security review, accessibility and deployment.

The hosted app remains an experimental prototype. Deployment does not establish detection accuracy.
