# FB-012 — Demand-driven solver portfolio

Frozen 221-input cohort; 189 reference verdicts including 138 independent small literal enumerations; 32 unreferenced medium cases. 1659 solver invocations including paid restarts; 1547 complete budgeted arms. First mismatch: null.

| Arm | YES | NO | UNKNOWN | All-cap work | Prefix resolved | Prefix unknown |
|---|---:|---:|---:|---:|---:|---:|
| A | 194 | 16 | 11 | 2291407 | 0 | 0 |
| B | 196 | 21 | 4 | 1924236 | 0 | 0 |
| C | 196 | 21 | 4 | 1942410 | 0 | 0 |
| R | 194 | 16 | 11 | 2495844 | 193 | 28 |
| PB | 196 | 21 | 4 | 1908918 | 193 | 28 |
| PC | 196 | 21 | 4 | 1924436 | 193 | 28 |
| G | 196 | 21 | 4 | 1896766 | 193 | 28 |

| Pair | Common resolved | First only | Second only | First cheaper | Second cheaper | Ties | Pooled second/first | Median second/first |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A-B | 210 | 0 | 7 | 202 | 8 | 0 | 1.3230 | 1.9807 |
| A-C | 210 | 0 | 7 | 204 | 6 | 0 | 1.3194 | 1.9902 |
| A-R | 210 | 0 | 0 | 210 | 0 | 0 | 1.2105 | 1.0024 |
| A-PB | 210 | 0 | 7 | 207 | 3 | 0 | 1.2208 | 1.0023 |
| A-PC | 210 | 0 | 7 | 207 | 3 | 0 | 1.2144 | 1.0023 |
| A-G | 210 | 0 | 7 | 207 | 3 | 0 | 1.2082 | 1.0023 |
| PB-PC | 217 | 0 | 0 | 23 | 1 | 193 | 1.0109 | 1.0000 |
| PB-G | 217 | 0 | 0 | 23 | 1 | 193 | 0.9915 | 1.0000 |
| PC-G | 217 | 0 | 0 | 15 | 9 | 193 | 0.9808 | 1.0000 |

## Cohorts

| Cohort | Cases | A resolved | B resolved | C resolved | R resolved | PB resolved | PC resolved | G resolved |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| random-small | 128 | 128 | 128 | 128 | 128 | 128 | 128 | 128 |
| random-medium | 64 | 64 | 64 | 64 | 64 | 64 | 64 | 64 |
| glued | 9 | 4 | 9 | 9 | 4 | 9 | 9 | 9 |
| ring | 6 | 3 | 5 | 5 | 3 | 5 | 5 | 5 |
| portal | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| compiler | 4 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |

All arms charge the same deterministic total cap, including failed prefix work, restarts, verification and route selection. No learned selector or retained A state. Full A provides uninterrupted control; R isolates the effect of wasting the prefix on a deterministic restart. PB and PC are fixed schedules; G has only the crude original m<=n gate. Compare both coverage and cost; all-cap work can be dominated by a few capped cases. The full phase and per-case evidence, including positive witnesses and unsuccessful stages, is in RAW.jsonl.

Established pre-solvers and portfolios already use this kind of scheduling; see [SATzilla](https://arxiv.org/abs/1111.2249), [preprocessing](https://research.jku.at/en/publications/preprocessing-in-sat-solving/) and [inprocessing](https://research.jku.at/en/publications/inprocessing-rules/). These are research-prototype event units, not machine instructions, measured speed, or CDCL comparison. The cohort has deliberately structured calibration cases and does not estimate natural prevalence. This is not a controlled experiment on Wheel versus conventional research selection. No general complexity or novelty claim.

[Frozen protocol](PROTOCOL.md) · [Full fixtures](FIXTURES.jsonl) · [Raw arms](RAW.jsonl) · [Summary](SUMMARY.json). Executed from the unchanged committed FB-011 solver in JavaScript Code Mode; replay with `node investigations/FB-012/replay.cjs --check`. Standalone Node not independently run. The new optional `solver/policy.cjs` is experimental; default solver unchanged.
