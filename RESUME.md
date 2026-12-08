# Resume FLIPBOOK

Read [state.json](state.json), [WHEEL.md](WHEEL.md), the reviewed pages and pinned corpus. No ongoing worker or automatic task; do not modify Hexcore or H-RSI.

- FB-001/002: pair conflict relief fails under overlapping triples.
- FB-003: failure repurposed as an equality gadget; sparse local degree four retains arbitrary bicoloring hardness. Generic solver timeout preserved.
- FB-004: match every clause to its own owner variable, then the problem is exactly terminal even-directed-cycle recognition and reverse witness traversal. Hall matching is sufficient beyond degree three.
- FB-005: maximum-matching alternating closure isolates a core of unmatched ownership competition. All remaining clauses can be decided via terminal cycle geometry independently of the actual valid core coloring, and all such core colorings extend on acceptance. 1,039/1,039 small literal comparisons, 1,049/1,049 closure identities, 3,271 verified witness lifts, 10 large constructed checks. The five-vertex cores remain five at up to 133 total vertices. Only finite cycle enumerators are implemented; the known polynomial RST backend is imported mathematically, not executed.

Next FB-006 (proposed, not frozen): investigate the maximum matching deficiency parameter, rather than core volume. First construct a connected 3-regular 3-uniform family with one extra distinct triple: proper nonempty subsets of original clauses have strict Hall slack, so any full deficiency-one closure can require the entire input's vertices. Verify this, choose a satisfiable control, and examine whether small deficiency nevertheless permits a polynomial or fixed-parameter exact algorithm using the directed interface. Search prior art on NAE (not just ordinary SAT), directed partitions, and parameterized satisfiability. Freeze a discriminating protocol before testing; stop any invalid transfer. No claim of novel result or unrestricted P=NP algorithm.

Continue chronological page review from Study 004 only when useful; do not inflate page counts. Source claims, proofs, finite runs, known algorithms and novel results must remain distinct. Retain all negatives, exact cost models, and unchanged observations.
