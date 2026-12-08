# FB-006 — One defect can encompass the entire problem

## Result

198/198 matching and alternating-closure trials on 22 constructed families have exactly one unmatched clause and every vertex in the reached core. Largest core: 519. 7/7 small literal exhaustive decisions agreed, 223858 proper nonempty clause subsets checked, 0 Hall violations among them. 11 direct alternating ring witnesses checked. The negative family contains the full Fano plane, which has no valid assignment among 128. No large literal brute-force verdict credited. First discrepancy: null. [Protocol](PROTOCOL.md) · [Raw](RAW.csv) · [summary](SUMMARY.json).

The computation ran in JavaScript Code Mode; the Node replay wrapper `node investigations/FB-006/replay.cjs --check` has not independently run.

## Exact proof

The cyclic n-triple family on even n>=6 is connected, simple, 3-uniform, 3-regular, and the alternating coloring satisfies each triple. For any nonempty proper original clause subset S, three incidences per clause and at most three per variable imply |N(S)|>=|S|. Equality would exhaust all incidences of its neighboring variables, creating an isolated incidence component, impossible in this connected base. Thus strict Hall slack holds. Adding the distinct triple {0,2,3} preserves satisfiability; any proper subset of the new clauses either omits the extra clause or has strict slack from its proper base subset (extra alone is trivial). Only the whole family is Hall-deficient, by one.

For the negative family, take disjoint balanced Fano and ring components, add {Fano vertex 0, ring vertices 0 and 1}. For a subset including the extra clause, a proper nonempty subset of either original component supplies at least one unit of slack. If all original components included are whole, and at least one is absent, the extra clause introduces a neighbor in an absent component. Extra alone has three neighbors. Therefore no proper subset is Hall-deficient. The full set has deficiency one; Fano gives an explicit unsatisfiable subformula.

In both families the base has a perfect clause-variable matching by Hall (each balanced regular component separately). Adding one clause leaves maximum matching cardinality exactly n_total. The alternating closure from any unmatched clause has deficiency one by FB-005; because the full formula is the only deficient clause subset, this closure is the entire formula. No matching order can shrink it. Both families grow without bound.

## Consequence

This defeats the implication "few unmatched clauses => few core variables." It does not show that NAE at deficiency one is NP-hard. The constructed examples themselves are easy to decide by their explicit witness or obstruction. Core volume measures the cost of the FB-005 enumeration strategy, not intrinsic problem hardness.

Instead of enumerating all core variables, preserve the matched directed clauses and treat unmatched clauses as a small set of explicit boundary conditions. A valid coloring selects an opposite-colored outgoing witness for each matched owner, while each unmatched triple imposes a condition on only three vertices. The challenge is to make those witness trajectories agree where they meet. Even directed cycle existence is polynomial, but prescribing an edge for an even directed simple cycle is NP-complete (Thomassen, *Even cycles in directed graphs*, https://www.sciencedirect.com/science/article/pii/S0195669885800251); simple even directed path between given endpoints is NP-complete (LaPaugh–Papadimitriou, https://doi.org/10.1002/net.3230140403). These facts are warnings, not reductions from the present NAE parameter.

Next examine exact shared-path traversal after a supplied directed feedback vertex cut. A useful intermediate result must retain every original clause and explicitly charge the cut and terminal compatibility; no solution of unrestricted deficiency-one NAE is claimed.
