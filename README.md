# LKNZMZD ScamShield

An experimental, privacy-first consumer fraud warning assistant.

## v0.1.0 — local text analysis prototype

Paste an SMS, email, marketplace message, or URL as text. ScamShield identifies selected warning signals and suggests independent verification. It never certifies content as safe, visits submitted URLs, sends input to a server, or stores input. The static host may still log ordinary page requests.

Run: open `index.html` in a modern browser, or serve the folder with `python -m http.server 8000` and open http://localhost:8000. Use the classic scripts as supplied. No API keys, build step, or packages are required.

Tests: `node tests/analyzer.test.cjs` (Node.js 18+).

## Limits

English keyword heuristics, not a validated classifier. False positives and false negatives are expected; no sender authentication, domain reputation, attachment inspection, live website checks, OCR, or QR decoding. Never enter actual passwords, payment details, or verification codes. No risk score is a probability. A lack of indicators is not evidence of legitimacy.

## References

- FTC: https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams
- FTC: https://consumer.ftc.gov/articles/how-avoid-scam
- Verbraucherzentrale: https://www.verbraucherzentrale.de/wissen/digitale-welt/phishingradar/phishingmails-woran-sie-sie-erkennen-und-worauf-sie-achten-muessen-6073

## Roadmap

1. Local text analysis and actionable verification (prototype).
2. Multilingual and adversarial evaluation using synthetic and properly licensed examples.
3. Local screenshot OCR and QR extraction without opening links.
4. Opt-in domain reputation with privacy disclosure and strict network boundaries.
5. Accessibility, security review, deployment and usability testing.

No deployment or production security claim is made.
