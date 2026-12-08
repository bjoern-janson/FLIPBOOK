# FB-009 — Matchability after contracting boundary colors

## Result

56,931 exact original-formula/pin fixtures. 23,997 have the sufficient slack certificate; 0 certificate failures. 28,717 resolved by singleton contradiction or the matchable reduced owner graph, 28,214 unresolved by that interface. Of the resolved cases, 4,720 were beyond the original slack certificate, including 4,498 matchable reduced instances. 270 singleton contradictions, 28,447 reduced matchable cases. Resolved yes/no 28370/347; 0 incorrect resolved verdicts and 0 invalid lifted assignments. First discrepancy: null. An unresolved label is not a negative result about satisfiability.

The K4 module permits every assignment on every pair but excludes 000 and 111 on a triple. Fano-minus-edge forces equality on its selected pair; adding the extra triple gives the opposite-only pair relation, as in FB-008. The summary retains exact rows and explicitly distinguishes certified, rematched, and unresolved interface queries. These are exhaustive small fixtures, not a population survey or performance comparison.

[Protocol](PROTOCOL.md) · [Raw](RAW.csv) · [Summary](SUMMARY.json). Executed in JavaScript Code Mode; `node investigations/FB-009/replay.cjs --check` is the standalone replay entry point and was not separately executed. The finite even-simple-cycle enumerator does not implement the known polynomial RST backend. RAW.csv uses one row per formula with compact per-pattern strings in increasing ternary pattern order; digits 0/1/2 mean free/zero/one, with the cap declared in the pattern-order column. Truth and slack strings are binary; decision Y/N/U, reason S/C/M for singleton, cycle or unmatched; witness validity 1/0/-.

## Exact reduction

Let the specified zero and one sets be Z and O. Identify all variables in Z into a representative z, and all in O into a distinct representative o (omit empty groups). Every unpinned variable keeps its identity. Replace each positive NAE clause with its set of resulting variables. A singleton is unsatisfiable, and identical clauses may be deduplicated because the formula is a conjunction. When both groups exist, add NAE(z,o), meaning inequality.

A full extension of the pins induces a solution of this reduced positive NAE formula. Conversely every reduced solution lifts via the identification map. If necessary complement all colors to match the first specified absolute color; all pins within its group agree, and the added inequality ensures that the opposite group agrees too. Complementation preserves all positive NAE clauses. This proves equisatisfiability, including the no-pin and single-color cases. It does not assume the reduced formula remains matchable.

For any reduced instance with a clause-covering incidence matching and clauses of size at least two, assign every clause its distinct owner; its outgoing neighbors are the other distinct variables. Each owner must have some opposite-color successor. Exactly as in FB-004, every terminal SCC with outgoing obligations must contain a simple even directed cycle, and reverse traversal from the cycles and sinks constructs a full coloring. This remains true for size-two clauses (one outgoing neighbor). With the established RST even-cycle theorem, the reduction and matching decision give a polynomial algorithm on this recognizable reduced-matchability class.

## A sufficient matching-slack certificate

Suppose an original covering matching can avoid all but at most one pin. Contraction then does not identify any two distinct owners. Retain the induced matching on transformed clauses before deduplication (unless a singleton already certifies infeasibility). If both pin groups exist, at most one contains an owned variable; the representative of the other is unowned and can own the additional inequality clause. Retaining one copy of each repeated clause preserves a covering matching. This proves the sufficient condition. Try every possible single anchor among the pins and compute ordinary maximum incidence matching excluding the other pins, or use ordinary matching for no pins. Thus the certificate and each particular pinned extension query are decidable in polynomial time under the imported even-cycle theorem, even if the boundary size is unbounded. Enumerating all boundary assignments is still exponential in boundary size.

Direct matching after contraction and deduplication can succeed even without this original slack certificate. The recorded beyond-slack results distinguish matching success from the trivial singleton contradiction. Neither lack of slack nor failure of reduced matchability establishes NP-hardness for the query.

## Boundary information

A satisfiable two-port positive NAE module has exactly one of three complement-invariant relations: all four pairs, equality only, or inequality only; unsatisfiability gives the empty relation. Two feasibility queries (00 and 01) determine it whenever both queries are certified. For a network of such modules with disjoint interiors, known exact pair relations reduce to ordinary parity constraints: reject an empty relation or a parity contradiction, otherwise propagate the parity graph and lift local witnesses. This is a conditional composition theorem, not a claim that arbitrary two-port relations can be extracted in polynomial time. In particular saturated modules can lack original matching slack, and even direct rematching can leave queries unresolved.

Three-port K4 is a literal defeat of pairwise sufficiency: every pair projection is full but the triple projection is NAE. A whole network cannot generally be represented by its independently permissible pairs.

The proof uses ordinary substitution, matching, complement symmetry and the known directed-partition/even-cycle criterion (https://arxiv.org/abs/1707.09349 and https://arxiv.org/abs/math/9911268). No novelty claim, no general P=NP claim. Related matching/autarky literature uses other clausal satisfiability models; a complete prior-art review and practical RST implementation remain missing.

Next: investigate whether saturated two-portal queries that survive simple contraction can be reduced via a separator, signed owner representation, or a more precise rooted-cycle criterion; use both the unresolved rows and exact positive/negative port relations as calibration, and stop if a proposed rule only hides the hard part.
