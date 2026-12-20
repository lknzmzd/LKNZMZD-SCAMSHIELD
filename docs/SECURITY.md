# Threat model and release gates

- User-provided messages are untrusted data. Render as text only; never inject HTML.
- Do not navigate to, resolve, fetch, preview, or automatically hyperlink submitted URLs.
- No analytics, localStorage, third-party scripts or remote model calls in this prototype.
- Browser extensions, device malware, compromised hosting and shared-device access are outside the local privacy boundary.
- The Pages build includes `_headers` for response CSP, frame restrictions, no-referrer, MIME type enforcement and cache revalidation. Verify headers on the deployed HTTPS origin after changes. Local file use retains the HTML meta policy.
- Before a public launch: evaluate false negatives and false positives on a held-out labeled corpus, review multilingual limitations, test browser/CSP and accessibility, audit deployment, and provide localized incident guidance.
- If future URL reputation is added, avoid fetching user-controlled destinations server-side; establish SSRF defenses and explicit data-sharing consent.
- No severity label implies certainty; never display a green 'safe' verdict.
