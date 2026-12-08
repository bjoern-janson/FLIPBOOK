# FB-001 — result and exact reduction

## Result

53,248 of 53,248 graph/bank pairs agreed between the graph criterion and literal encoder/read-cell enumeration. 958 of 1,024 graphs were 3-colorable; 958 admitted the static two-bit archive. All 1024 graphs with full distinct address observations admit one archived bit. First mismatch: null.

The previous conversational count is superseded by this actual executed replay. See [SUMMARY.json](SUMMARY.json) and [RAW.csv](RAW.csv). Execute `node investigations/FB-001/replay.cjs --check` from repository root with Node.js. The computation was executed in JavaScript Code Mode; the committed wrapper can be independently replayed using Node, which has not separately been executed here. The exact test is not a scaling demonstration.

## Proof (all finite explicit graphs in the declared model)

Let G have at least one vertex. For each edge uv, the mode {b,u,v} is possible, and for each vertex u the mode {b,u} is possible. The base symbol is reserved, so the encoder gives all vertices labels other than that of b. Let H have exactly the edges uv of G whose endpoints agree on every available Boolean read.

Necessity: if uv is an edge of H and its endpoints have the same archived label, they induce identical mode, label and responses to every legal read. No valid decoder can separate them. Thus the restriction of the encoder to the vertices must be a proper coloring of H, and it needs at least chi(H) vertex labels. The reserved base label requires one more.

Sufficiency: use any proper coloring of H and a separate base label. After receiving a mode and label, either exactly one state remains, or the remaining states are the two endpoints of one edge of G. In the latter case the equal label implies uv is not an edge of H, hence some allowed read differs between u and v. Choose that read and map the observed bit to the matching endpoint. All supported states decode with zero error. Therefore the minimum alphabet is exactly 1+chi(H).

In the static model H=G, so at most four labels suffice iff G is 3-colorable. The reduction builds O(|V|+|E|) explicitly described modes, with O(log |V|) bits per vertex identifier; a coloring is a polynomially checkable certificate. The resulting decision problem is NP-complete. This is the characteristic-graph coding construction from established zero-error side-information theory, not a novelty claim.

With a complete binary vertex-ID bank, all distinct endpoints differ on some coordinate, so H is edgeless. One bit encodes base versus vertex; the mode contains at most two nonbase candidates. A coordinate can be chosen by scanning the O(log |V|) bits of the two identifiers; the authentic read must supply that coordinate of the **actual unknown state**. If the true mode and the read bank are available, this decoder and bank can be constructed and used with polynomial total explicit representation cost. The vertex-ID bank uses at most ceil(log2 |V|) Boolean features, which can be represented as a table with O(|V| log |V|) bits. Even without the base-reservation condition, a mode with three possible states cannot be distinguished by one binary read and no archive.

## Interpretation

The static hard problem does not become easy under the original resource model. It becomes a different, easier problem when a paid observation splits every conflict. The theorem locates the remaining combinatorial obstruction exactly: the graph of **conflicts no admissible observation can split**. A fixed bank leaving arbitrary residual edges can still encode 3-colorability (the constant bank is enough). No unconditional complexity separation or P=NP proof follows.

The higher-order obstacle in the actual Hexcore 3300 cell {000,001,010} is intentionally not covered: pairwise distinguishability does not imply a single read resolves a cell with three candidates. The graph formula works because the reserved base removes that third candidate. Next: remove the pair-mode assumption and analyze whether higher-order minimal bad cells admit an efficiently constructible tractable structure under unchanged observations. Compare known hypergraph coloring, decision trees and CSP algorithms. Do not solve a changed model and call it progress on general SAT.
