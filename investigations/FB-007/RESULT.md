# FB-007 — A small frontier of color obligations can cross a large core

## Result

- 13608/13608 exact comparisons of prescribed-color feasibility across all 56 five-vertex forward owner DAGs and all ternary pin patterns. Yes/no 11748/1860; invalid witnesses 0. Total frontier calls 59800, failed-state memo hits 382.
- Every one of six pinned owners in the triangle foil was individually feasible, but all jointly were not. The literal comparator and frontier solver agree.
- 1032/1032 small full positive NAE-3 inputs agreed with complete truth-table search; 0 unresolved, 0 invalid verdicts/witnesses.
- 14/14 FB-006 family fixtures resolved to their established expected answers, 0 unresolved under the frozen state cap. Only 3 of those family fixtures were small enough for independent full truth-table comparison. Larger positive witnesses were checked against every original clause; larger negatives are calibrated against the explicit Fano obstruction. Largest total core 519 vertices. The cuts are supplied on designed families, not discovered cheaply in general.
- First discrepancy: null.

[Protocol](PROTOCOL.md) · [Raw integrated cases](RAW.csv) · [Raw DAG cases](DAG-RAW.csv) · [summary](SUMMARY.json). The computation ran in JavaScript Code Mode; `node investigations/FB-007/replay.cjs --check` is the standalone replay entry point, not yet independently executed here. The finite counts do not measure runtime speedup against a strong practical solver.

## Exact decomposition

Take any clause-variable matching, with d unmatched clauses. As in FB-004, each matched clause is represented by its distinct owner's two outgoing arcs. A coloring satisfies that clause iff at least one successor has the opposite color. Choose a directed feedback vertex set T of size t: deleting it leaves an acyclic directed graph. Instead of deleting vertices or changing the answer, move all clauses owned by T into the exceptional set E, together with the unmatched clauses. This leaves T as sinks; it makes the remaining graph acyclic. There are q<=d+t exceptional clauses, on a set P of p<=3q variables. Enumerate assignments to P and test every clause of E. The remaining problem is exactly extending the prescribed colors to satisfy the owner DAG.

### Frontier theorem

For a fixed pin assignment, initialize active demands to all prescribed vertex-color pairs. Select the active vertex earliest in a topological ordering. At a sink discharge its demand. Otherwise, choose an outgoing neighbor that will be opposite-colored; discharge the current demand and issue that new demand. When demands coincide, merge equal colors and reject opposite colors. The number of active demands cannot increase.

Every transition advances the smallest topological rank in the frontier. Thus no future demand can revisit a discharged vertex, including any prescribed vertex. The frontier alone determines feasibility of future moves; discarded colors cannot conflict with a later move. This is the precise reason memory of the entire traversed path is unnecessary. Enumerate choices with memoization of failed frontiers.

Necessity: a valid extension assigns every owner some opposite successor. Follow its witness choices; all demands agree with that extension, and the DAG makes every branch terminate. Sufficiency: on an accepting traversal record the colors of the discharged demands, which are consistent and include every pin. Each demanded owner has a selected opposite successor. Fill the uncolored vertices in reverse topological order: an uncolored sink may choose any color; an uncolored owner can choose the opposite color of an already colored successor. This cannot invalidate any earlier recorded witness because those vertices were already demanded and colored. The resulting total assignment preserves all exceptional clauses and satisfies all matched clauses.

There are at most sum over i=0..p of binomial(n,i)*2^i <= (2n+1)^p possible frontier states, and at most two successor choices per state in the original problem. Including 2^p initial pin assignments, matching, state encoding, topological order, reconstruction and literal verification, this is n^{O(d+t)} time for the supplied cut. A cut of size <=t can also be found by enumerating t-vertex subsets and checking acyclicity within XP time. The algorithm is polynomial for fixed d+t, **not an FPT bound in d+t**, and not a polynomial algorithm for arbitrary positive NAE-3-SAT. The 100,000-call finite assay budget is separate from the complete theoretical algorithm.

## What was eliminated, and what was not

FB-006 defeated the idea that a small deficiency means a small alternating core. FB-007 supplies a different parameter: few unmatched clauses and few vertices needed to break the directed cycles. An entire large core can be traversed when its obligations have a small active boundary and their progress is topologically monotone. The all-pairs/individual reachability shortcut is false: the six pinned owners demand both colors on each of three sink pairs, making a triangle's 2-coloring impossible. The frontier must retain joint obligations and detect conflicts. This echoes Hexcore's shared-policy obstruction, but is a theorem in the explicit Boolean/DAG model, not a transfer of physical cost.

The method is closely related to standard fixed-number directed acyclic path-routing state-space/pebbling techniques (Fortune–Hopcroft–Wyllie; https://doi.org/10.1137/070697781). No originality claim or general parameterized hardness claim is made. In particular neither small matching deficiency nor small cut size alone has been shown sufficient, and the cost can remain prohibitive as d+t increases.

## Next discriminating question

Can the full directed graph be navigated with a bounded frontier **without cutting all its cycles**? Measure precisely which discharged obligations may be revisited with a conflicting color. The even-directed-cycle theorem handles unconstrained terminal components, but rooted relative-color requirements are a separate problem. Seek a structural decomposition that permits consistent revisits or a certified smaller boundary, and compare ordinary SCC decomposition, treewidth CSP methods, and prescribed-parity path algorithms. Preserve the stronger conventional solver, no claim of novelty absent prior-art review.
