# v0.2.0 synthetic evaluation

100 original fictional messages, checked into `tests/fixtures/messages.cjs`:
40 simulated scam scenarios, 40 benign scenarios, 20 ambiguous scenarios.
All addresses are reserved examples or documentation addresses. Labels describe
the assumed scenario, not independently verified real-world fraud.

The examples and rules were developed together. This is a development benchmark,
not a held-out dataset, clinical/security certification, or estimate of real-world
accuracy. Ambiguous examples are reported separately and excluded from binary metrics.

## Results

Baseline: v0.1.0 commit `d2b9e9e1cd71eb8cfc592395eef4bae68aced1d0`.
Both implementations were executed with Node.js against the same 100 examples.

| Scenario | v0.1.0 elevated / review / none | v0.2.0 elevated / review / none |
|---|---:|---:|
| Simulated scam (40) | 5 / 8 / 27 | 21 / 14 / 5 |
| Benign (40) | 3 / 1 / 36 | 0 / 1 / 39 |
| Ambiguous (20) | 3 / 11 / 6 | 4 / 16 / 0 |

At the **any-warning threshold** (review or elevated):
- Simulated-scam recall: 13/40 (32.5%) → 35/40 (87.5%).
- Benign false-warning rate: 4/40 (10%) → 1/40 (2.5%).
- Current false negatives: 5/40, all subtle or context-dependent messages.

At the **elevated-only threshold**:
- Simulated-scam recall: 5/40 (12.5%) → 21/40 (52.5%).
- Benign elevated-warning rate: 3/40 (7.5%) → 0/40 (0%).

The benign group is relatively easy; all ambiguous examples received at least a
review in v0.2.0. Expect false alarms in real use. In particular, legitimate
invoices, customer-support requests, shipping fees and internationalized domains
may trigger warnings. A zero elevated count on this small benign group does not
mean there are no false positives in practice.

## Reproduce

```sh
node tests/analyzer.test.cjs
node tests/evaluate.cjs
git show d2b9e9e1cd71eb8cfc592395eef4bae68aced1d0:analyzer.js > /tmp/scamshield-v010.cjs
node tests/evaluate.cjs /tmp/scamshield-v010.cjs
node tests/ui.test.cjs
```

The automated guardrails prevent regression on this fixed fixture set; adding
more realistic independent evaluation is required before public protection claims.
Future evaluation should use separate training/development and held-out examples,
document provenance and licensing, keep sensitive messages out of source control,
report subgroup results, and test with native speakers for every supported language.
