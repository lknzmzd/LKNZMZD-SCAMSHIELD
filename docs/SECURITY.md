# Threat model and release gates

- User-provided messages are untrusted data. Render as text only; never inject HTML.
- Do not navigate to, resolve, fetch, preview, or automatically hyperlink submitted URLs.
- No analytics, localStorage, third-party scripts or remote model calls in this prototype.
- Browser extensions, device malware, compromised hosting and shared-device access are outside the local privacy boundary.
- Host deployment should use HTTPS and response-header CSP, frame-ancestors 'none', Referrer-Policy: no-referrer, and appropriate cache/security headers. The current meta CSP is not a substitute for these.
- Before a public launch: evaluate false negatives and false positives on a held-out labeled corpus, review multilingual limitations, test browser/CSP and accessibility, audit deployment, and provide localized incident guidance.
- If future URL reputation is added, avoid fetching user-controlled destinations server-side; establish SSRF defenses and explicit data-sharing consent.
- No severity label implies certainty; never display a green 'safe' verdict.
