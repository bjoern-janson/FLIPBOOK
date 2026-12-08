# FB-012 — Pay for structural work only after ordinary search stalls

Frozen 2026-12-08, before the held-out run. Parent FB-011: A ordinary NAE DPLL, B signed contraction/binary closure/articulation gluing then DPLL, C adds bounded matching/parity-cycle attempts. On the prior cohort C rescued six cases versus A but cost 1.49x on common resolutions. This is a solver-policy experiment, not yet a controlled test of the Wheel as a research methodology.

## Fixed policy and controls

Use the unchanged FB-011 solver/core.cjs at bae5b26f55af0ee94bc4741042cc5bf6624bcd69. Total budget 120,000 event units per arm and fixture. A/B/C full-cap controls. Four staged arms:
- R: 12,000 units A prefix, then restart A on remaining budget.
- PB: same prefix, then B.
- PC: same prefix, then C.
- G: same prefix; select C if original clause count <= original declared vertex count, otherwise B. No graph inspection, oracle, learned threshold or outcome-dependent tuning. The gate is deliberately crude, motivated by FB-004's necessary count condition for global matching; it need not reflect local blocks. Compare directly to PB and PC, not just A.

For staged arms charge one scheduler event before starting the prefix (so prefix gets 11,999 units) and one event after it. If resolved, return its verified verdict/witness and stop. If UNKNOWN, charge two additional scheduler events for the next stage; G pays three additional events for two count reads and a comparison. The second stage restarts from the same original instance and has only remaining budget. All validation, repeated search, transformations, and witness verification are charged by the old solver. No prefix work refunded, no state transfer. Full A is the stronger uninterrupted continuation control. Preserve prefix and final results/phase counters. Unknown is not no. No optimization of thresholds or gate after seeing held-out outcomes.

## Held-out cohort

Use FB-011's committed generator and known verdict construction as the exact reference, with these predeclared modifications:
- seed 20261209 instead of 20261208; n in [9,11,13,14,30,60], 32 draws each. Same pin/plant cycling and density schedule for small cases; for medium use density [1,1.5,2,2.5]. Independent literal truth table for <=14 variables. For medium planted cases retain independently checked witness, unplanted cases have unknown reference.
- glued families k=[12,48,96] instead of [8,32,128]; star, chain, Fano-contaminated star. Ring lengths [18,96,384] instead of [12,64,256]. Same proved family verdicts.
- retain the 10 small Fano and portal calibration cases, but randomly permute variable identities, clause order and literal order in each. These are calibration, not novel problem shapes. Similarly for all four compiler calibration cases, append a chain of 3 fresh triples, each sharing one variable and adding two fresh vertices; this does not change satisfiability. Randomly relabel/shuffle all non-random constructed cases using the continuing seeded stream, transform pins and planted witnesses accordingly. Recheck all known small answers and positive planted witnesses. Label prior shapes as calibration.
- Total 221 fixtures. Preserve full generated input and expected basis; no tuning on this set.

## Evaluation and defeat

Compare resolved counts, known-answer errors, independent full-witness validity, pairwise disagreement, all-cap aggregate work, and paired common-resolved work (pooled and median), by cohort and for each staged control against A/PB/PC as appropriate. Record second-stage routing and cost; retain unknowns, losses, wins, and evidence. A meaningful on-demand result requires useful additional resolutions or lower charged work without paying the ordinary-easy-case overhead; the count gate must beat fixed staged alternatives to earn a role. Do not select only favorable cohorts. An all-cap total can be driven by few cap exits, not a general speed claim. Compare with established portfolios/pre-solvers: Xu et al., SATzilla, https://arxiv.org/abs/1111.2249 ; preprocessing goals/costs, Biere/Kiesl/Jarvisalo, https://research.jku.at/en/publications/preprocessing-in-sat-solving/ ; conventional inprocessing https://research.jku.at/en/publications/inprocessing-rules/ . This is explicitly a familiar algorithm scheduling strategy; no novelty claim or CDCL comparison. A deterministic event proxy is not wall time. The RST polynomial backend remains unimplemented. No automatic task and no edits to other repositories.
