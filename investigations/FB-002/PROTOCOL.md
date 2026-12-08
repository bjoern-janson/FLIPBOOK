# FB-002 — A full address bank does not eliminate higher-order conflicts

Frozen 2026-12-08, after FB-001 and before executing this assay. Source pages: [535](https://github.com/bjoern-janson/hexcore/tree/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/experiments/535-contingent-hypergraph-cut/), [1014](https://github.com/bjoern-janson/hexcore/tree/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/experiments/1014-native-split-use-scarcity-binding-relief-live-operator-passing-hypergraph-common-action-bound/), [1565](https://github.com/bjoern-janson/hexcore/tree/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/experiments/1565-native-budgeted-policy-retention-hypergraph/), [1983](https://github.com/bjoern-janson/hexcore/tree/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/experiments/1983-native-higher-order-policy-conflict/), [3300](https://github.com/bjoern-janson/hexcore/tree/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/experiments/3300-native-selectable-physical-read-can-replace-mode-metadata/). This is a new simple one-shot coding model, not a physical replay.

## Model

Input an explicitly listed 3-uniform hypergraph (V,E). The state is a vertex; the late decoder receives a true mode e in E known to contain it. Add singleton modes for all vertices to keep the state universe explicit. No base state in this variant. The encoder has one bit before the mode is known. After observing mode and archive bit the decoder may read at most one authentic Boolean coordinate of the unknown state's fixed binary vertex ID. It must identify the state exactly in every supported mode. The bank includes all ceil(log2 |V|) ID coordinates; no computed arbitrary predicate or further read.

Hypothesis: feasibility iff the hypergraph has a proper bicoloring (no monochromatic triple). Pairwise compatibility always holds in this bank; the third candidate creates a genuine obstruction. Because 3-uniform hypergraph bicolorability is NP-complete, the finite successful FB-001 mechanism does not generally remove NP-hardness even with all ID coordinates available. With two adaptive reads and one archived bit every triple is serviceable: split at some coordinate varying in the set of three distinct IDs, then split the at most two remaining. This extra paid read changes the resource constraint.

## Frozen tests

- Every labeled 3-uniform hypergraph on five vertices (10 possible triples; 1024 inputs).
- The seven-vertex Fano plane triples 012,034,056,135,146,236,245, and all seven single-edge deletions.
- Compare (1) exact NAE bicoloring via enumeration and (2) literal decoder feasibility via independently enumerated archive bits and recursive bounded read trees. Test one and two authentic reads. Also check every pair of states in the full address bank individually distinguishable in one read.
- Report all counts and per-instance verdicts, including Fano/deletion witnesses. Any disagreement defeats the hypothesis or implementation. No prevalence or scaling claim from these small cases.
- Input and bank explicit; certificates for positive cases need only give one bit per vertex because decoder verification is polynomial over all listed modes. Ordinary NAE constraint solving is the matched conventional baseline. The additional read must be physically or computationally admitted; do not infer a complexity separation from different resource models.

Prior art: Schaefer, *The complexity of satisfiability problems* (1978), https://doi.org/10.1145/800133.804350. For the equivalence to 3-uniform hypergraph bicolorability, see https://arxiv.org/abs/2412.03395 and https://en.wikipedia.org/wiki/Not-all-equal_3-satisfiability . No novelty claim.
