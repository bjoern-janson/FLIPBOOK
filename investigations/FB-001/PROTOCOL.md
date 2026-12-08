# FB-001 — Which graph-coloring obstruction survives a real late read?

Frozen 2026-12-08 before the executable run. Source: Hexcore Studies [3299](https://github.com/bjoern-janson/hexcore/tree/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/experiments/3299-native-future-mode-information-does-not-follow-largest-support/) and [3300](https://github.com/bjoern-janson/hexcore/tree/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/experiments/3300-native-selectable-physical-read-can-replace-mode-metadata/). This is a new deliberately simplified graph assay, not a replay of the Hexcore hardware contract.

## Model (explicit input)

Given a finite simple graph G=(V,E), a special base state b, and modes {b,u,v} for each edge uv plus {b,u} for every vertex, an encoder assigns labels before the mode is known. The decoder sees the true mode and the label, and must identify the state exactly. Reserve a unique base label as part of the model. For the static case there are no reads; for the adaptive case the decoder may choose at most one authentic Boolean read from a fixed, explicit bank after seeing mode and label. No future information beyond these modes/reads. Read values are the declared functions of the unknown state; no arbitrary computed predicate supplied for free.

Define invisible graph H on V with edges uv of G whose endpoints have identical values on every permitted read. The bank may be empty (then H=G). With a reserved base label, conjectured exact alphabet size is 1+chi(H), where chi is the vertex chromatic number. Static alphabet size is 1+chi(G). The feasibility of at most four labels (two bits) in the static model is equivalent to graph 3-colorability. With a fixed full binary vertex-address read bank, H is edgeless and two labels (one bit) suffice; a three-state mode defeats zero archived bits even if the decoder has one binary read. No claim that finding the full read bank solves the original NP-complete task: it changes the permitted observations.

## Frozen comparisons and finite check

- Enumerate every labeled simple graph on five vertices (2^10 = 1024).
- Enumerate every partition of five vertices (Bell(5)=52) as the equivalence classes induced by a read bank. Encode each block index in ordinary binary with up to 3 bits. Include one block (no distinguishing observation) and singleton blocks (full address).
- For each graph/partition, compare exact minimum vertex-color count from a graph-only backtracking coloring of H against a separate exhaustive enumeration of all restricted-growth encoders and a literal test on every mode/label cell and allowed read. Base label always separate. Enumerate all vertex encoders up to five labels. Check all 53,248 pairs.
- Log total graph count, static 3-colorability count, static two-bit archive count, singleton-partition one-bit feasibility count, pair agreement, and counterexamples. Retain the smallest lexicographic failed fixture if any.
- Defeat: any mismatch defeats the proposed equivalence in the tested model. Any claim of original-problem tractability is rejected if the ability to read an authentic distinguishing coordinate or the mode is not granted by the original input/access model; count bank construction/storage, mode disclosure, selector and decoder work.
- Reproducible bounded enumeration only; exponential exact oracle is a verification control, not a candidate polynomial algorithm.

## Prior art

H. S. Witsenhausen, *The zero-error side information problem and chromatic numbers* (1976), https://doi.org/10.1109/TIT.1976.1055607. M. R. Garey, D. S. Johnson, L. Stockmeyer, *Some simplified NP-complete graph problems* (1976), https://doi.org/10.1016/0304-3975(76)90059-1. The source studies already cite ordinary coding and exact contingent observation. No novelty priority claim.
