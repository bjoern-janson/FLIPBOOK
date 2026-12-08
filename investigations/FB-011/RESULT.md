# FB-011 — First combined solver: matched engineering ablation

## Frozen evaluation

221 fixtures, 189 with independently enumerated or constructed reference verdicts (139 literal exhaustive); 32 medium random cases without an independent reference. All positive witnesses checked against the original input and pins. Each of A (ordinary NAE DPLL), B (signed contraction, binary parity closure, articulation decomposition, same DPLL), C (B plus bounded matching/signed-cycle attempts) received the same 120,000 event-unit budget from validation through witness checking. First mismatch: null.

| Arm | YES | NO | UNKNOWN | Total event units | Known wrong | Invalid YES |
|---|---:|---:|---:|---:|---:|---:|
| A | 191 | 20 | 10 | 1712435 | 0 | 0 |
| B | 193 | 23 | 5 | 1535564 | 0 | 0 |
| C | 194 | 23 | 4 | 1444260 | 0 | 0 |

| Paired comparison | Both resolved | First only | Second only | Second cheaper | First cheaper | Ties | Pooled second/first work | Median second/first work |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A-B | 211 | 0 | 5 | 5 | 206 | 0 | 1.5172 | 1.9259 |
| B-C | 216 | 0 | 1 | 35 | 172 | 9 | 1.0239 | 1.0005 |
| A-C | 211 | 0 | 6 | 10 | 201 | 0 | 1.4877 | 1.9289 |

### Cohorts

| Cohort | Cases | A resolved | B resolved | C resolved | A work | B work | C work |
|---|---:|---:|---:|---:|---:|---:|---:|
| random-small | 128 | 128 | 128 | 128 | 91762 | 186173 | 187266 |
| random-medium | 64 | 64 | 64 | 64 | 314189 | 510394 | 485365 |
| glued | 9 | 4 | 9 | 9 | 662660 | 189129 | 233541 |
| ring | 6 | 5 | 5 | 5 | 160670 | 163237 | 164064 |
| portal | 10 | 10 | 10 | 10 | 3154 | 6631 | 7667 |
| compiler | 4 | 0 | 0 | 1 | 480000 | 480000 | 366357 |

C attempted 741 local certificates, matched 619, returned 609 positive and 9 negative block answers, failed matching in 122, and hit 1 local cutoffs. The consumed local work is included even when falling back. B used 78 binary parity contractions across its fixtures. Counts are block events, not fixture verdicts.

## Interpretation

The work proxy counts deterministic charged operations by phase, not time or machine instructions. Pooling totals over all inputs includes capped UNKNOWN runs; paired ratios use only both-resolved cases. The controls are simple deterministic NAE DPLL variants, not a modern CDCL solver. The dataset includes deliberately separable positive/negative glues and compiler-generated adversaries; it is not representative of a natural distribution. A wrong verdict, disagreement or invalid witness would defeat the run. Unknowns are not NO answers. No general polynomial-time or performance claim follows. C's cycle enumerator is bounded exhaustive search, not an implementation of the known polynomial even directed circuit algorithm. The source supports reproducible future implementation and stronger benchmarking.

The recommended default remains ordinary A unless a demonstrably useful structural route is selected; do not install C as an unconditional mechanism merely because its representation is elegant. Retain the component-ablation numbers and use them to choose the next experiment.

## Reproduce

[Protocol](PROTOCOL.md) · [Fixture inputs](FIXTURES.jsonl) · [Raw per-arm results and witnesses](RAW.jsonl) · [Summary](SUMMARY.json) · [Solver](../../solver/README.md).
`node investigations/FB-011/replay.cjs --check` regenerates the data. The committed solver source was fetched at fd28fe57c06d51d5d1bc0de53acf6bae835c38c1 and executed against the frozen cohort in JavaScript Code Mode; Node wrapper not separately executed. The benchmark includes independent literal truth tables for small cases and explicit positive/negative constructions; agreement on unreferenced medium cases is not independent proof.
