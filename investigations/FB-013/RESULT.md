# FB-013 — Residual-frontier transfer

## Exact invariant

At a propagated DPLL node, the current cube contains all assigned trail literals; each open zero-branch ancestor contributes its parent's propagated trail plus the alternative assignment of one. In depth-first order these siblings are mutually disjoint from the current node and from each other: at their first divergent ancestor they fix opposite colors. Every discarded branch was rejected by sound unit propagation or exhausted; every surviving satisfying assignment must extend one of these cubes. The propagated literals do not remove a satisfying assignment because they are implications under the ancestor's decisions. Thus the original root-domain formula is satisfiable iff at least one residual cube extends to a satisfying assignment. For an unpinned formula the root fixes one variable to zero without changing existence, by complement symmetry. B's signed contraction and gluing preserve every cube's absolute pins; returning NO requires all cubes rejected, not a local failure or budget exit. This is a DPLL/cube-and-conquer invariant, not a new general SAT theorem.

The frozen exhaustive audit ran 6192 tests on 1032 small formulas, with 3973 pauses, 5871 exported cubes, 1898 pending siblings and 49424 root-domain assignments checked at pauses. Overlap 0, missing solutions 0, root violations 0, malformed cube pins 0, wrong outcomes 0, invalid witnesses 0, UNKNOWN 0. First mismatch: null.

## Frozen equal-budget benchmark

221 fixtures, 189 reference verdicts including 138 independently enumerated small cases, 32 unreferenced medium cases. 1326 budgeted arm runs and 1520 live/legacy solver invocations including fallback/cube calls. Same-prefix agreement across four live arms on 221/221 inputs. First mismatch: null.

| Arm | YES | NO | UNKNOWN | All-cap work | Pauses | Exported cubes | Export work | Cube calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 192 | 18 | 11 | 2506649 | 0 | 0 | 0 | 0 |
| B | 194 | 23 | 4 | 2144750 | 0 | 0 | 0 | 0 |
| U | 192 | 18 | 11 | 2516209 | 33 | 0 | 0 | 0 |
| RB | 194 | 23 | 4 | 2238977 | 33 | 0 | 0 | 0 |
| TA | 192 | 18 | 11 | 2587647 | 33 | 231 | 9697 | 70 |
| TB | 193 | 20 | 8 | 2558906 | 33 | 231 | 9697 | 91 |

| Pair | Common resolved | First only | Second only | First cheaper | Second cheaper | Ties | Pooled second/first | Median second/first |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A-B | 210 | 0 | 7 | 202 | 8 | 0 | 1.2701 | 1.9764 |
| A-U | 210 | 0 | 0 | 210 | 0 | 0 | 1.0081 | 1.0149 |
| U-RB | 210 | 0 | 7 | 19 | 3 | 188 | 1.2617 | 1.0000 |
| U-TA | 210 | 0 | 0 | 22 | 0 | 188 | 1.0597 | 1.0000 |
| U-TB | 209 | 1 | 4 | 17 | 4 | 188 | 1.1470 | 1.0000 |
| B-RB | 217 | 0 | 0 | 31 | 186 | 0 | 1.0566 | 0.5237 |
| RB-TB | 213 | 4 | 0 | 10 | 15 | 188 | 1.0285 | 1.0000 |
| TA-TB | 209 | 1 | 4 | 14 | 7 | 188 | 1.0872 | 1.0000 |

## Cohorts

| Cohort | Cases | A resolved | B resolved | U resolved | RB resolved | TA resolved | TB resolved |
|---|---:|---:|---:|---:|---:|---:|---:|
| random-small | 128 | 128 | 128 | 128 | 128 | 128 | 128 |
| random-medium | 64 | 64 | 64 | 64 | 64 | 64 | 63 |
| glued | 9 | 4 | 9 | 4 | 9 | 4 | 8 |
| ring | 6 | 3 | 5 | 3 | 5 | 3 | 3 |
| portal | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| compiler | 4 | 1 | 1 | 1 | 1 | 1 | 1 |

U resumes the identical live trail without reconstruction; RB discards it and restarts B; TA/TB export it to unchanged A/B under assumptions. All have a charged live prefix and hard total cap; no previous work is refunded. The safe-point threshold is soft, so actual prefix work and overshoot are recorded. Live stack/checkpoint work is charged explicitly. All-cap totals include cap exits and are not an execution-time benchmark. Cubes are solved separately; repeated clause scans, validation, pin copies and representation construction are not free. No learning or reuse between cube calls. Default A unchanged. Compare U and RB directly before installing transfer.

Established [cube-and-conquer](https://doi.org/10.1007/978-3-642-34188-5_8) and [incremental inprocessing](https://cca.informatik.uni-freiburg.de/papers/FazekasBiereScholl-SAT19.pdf) calibrate this approach. These are deterministic research-prototype event units, not machine instructions, measured speed, CDCL, or a novelty claim. Constructed cohorts are calibration rather than a natural prevalence sample. No general complexity result or controlled research-method comparison.

[Frozen protocol](PROTOCOL.md) · [Full fixtures](FIXTURES.jsonl) · [Raw arms](RAW.jsonl) · [Exhaustive frontier audit](AUDIT.csv) · [Summary](SUMMARY.json). Executed from committed source in JavaScript Code Mode; replay with `node investigations/FB-013/replay.cjs --check`. Actual Node not independently run.

## Decision and diagnostic readback

TB resolves 213 cases to RB's 217, losing random:64:11, chain:112, fano-ring:80, fano-ring:320 without adding a resolution. TB/RB total work ratio 1.14289 (including caps); 1.02849 pooled on common resolved. U/A common pooled 1.00806; TA/U total 1.02839. Correct state transfer does not earn its cost in this experiment. Keep A default; do not activate frontier transfer by default. Permanent B also uses less all-cap work than RB on this cohort (RB/B=1.04393).

Readback of the four losses: random:64:11 dispatched six cubes, five NO and last UNKNOWN; restart decided NO with 81,015 B work units. chain:112 restarted B with 112 local blocks and a valid YES (43,640 B work); the first transferred four-pin cube had 29 quotient blocks, spent 105,932 units including 81,190 search units, and capped. Pin contraction can join distant variables, changing articulation structure; the reduction in block count here is an observed correlate, not by itself a causal explanation (contraction can also delete or shrink clauses). fano-ring:80 restarted B with 5,974 units, two blocks, NO; transfer paid for 14 NO cubes and one UNKNOWN, repeatedly processing the formula. fano-ring:320 restarted B with 21,643 units, two blocks, NO; the first six-pin cube consumed the remaining 106,365 units. The raw phase counters and assumptions sizes are preserved. Distinguish loss of useful decomposition from repeated construction and branch order; the present run does not isolate them.

Fresh execution of the committed solver/frontier and replay source at 05f24704d30d8e1b7f081b369f55abc761970ad8, with in-memory Node import shims, returned "Replay matched all four files." Counts: 221 fixture rows, 221 raw result rows, 6,192 audit rows; both first-mismatch fields null. The actual Node executable was not independently run. Next proposal: preserve separator geometry under local absolute pins, and compare ordinary separator DP rather than inventing unnecessary transfer machinery. The event proxy and constructed calibrations do not establish wall-clock superiority or natural prevalence.
