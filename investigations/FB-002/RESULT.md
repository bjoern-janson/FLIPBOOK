# FB-002 — hardness survives at the next arity

## Result

1032/1032 exact checks agreed. Of the 1,024 five-vertex hypergraphs, 1023 admitted a one-bit archive with one adaptive read. All 1024 admitted two reads. Every pair of vertices was distinguishable by one authentic coordinate, in every case. The Fano plane itself fails with one read and succeeds with two. Each of its seven single-edge deletions succeeds with one. First mismatch: null.

See [SUMMARY.json](SUMMARY.json), [RAW.csv](RAW.csv). Reproduce with `node investigations/FB-002/replay.cjs --check`. The mathematical run was executed in JavaScript Code Mode; the Node wrapper has not separately been executed here.

## Exact theorem

For an explicitly listed 3-uniform hypergraph, use the model of [PROTOCOL.md](PROTOCOL.md). A one-bit encoder partitions the vertices into two classes. If an edge has three vertices with the same archive bit, the decoder sees the same true edge and same bit for three possible states. At most one binary observation has at most two outcomes. Some two states must remain indistinguishable, regardless of which coordinate is selected. Therefore a valid archive induces a bicoloring without monochromatic triples.

Conversely, any proper bicoloring ensures the true edge intersected with the archive class has at most two states. A singleton requires no read. For two distinct IDs a coordinate differs; choose it by scanning their known identifiers, then read the actual state's coordinate. This decodes exactly. Hence the archive feasibility decision problem is exactly monotone NAE-3-SAT / 3-uniform hypergraph bicolorability, which is NP-complete. The translation explicitly lists the modes, uses a fixed binary ID bank of polynomial size, and a coloring certificate can be verified by checking each triple. This is a straightforward correspondence to established mathematics, not a priority claim.

If two real reads are allowed, for any cell of size three select a coordinate which is not constant on it. Both branches contain at most two vertices, hence the second read can identify the state. With at most two initial candidates one or zero reads suffice. This does not produce a bicoloring of the original instance: the second read lets a monochromatic triple become legal. The task is changed, not solved under the original one-read cap.

## Cross-page interpretation

FB-001 removed the graph-coloring conflict when each ambiguous cell had at most two candidates. FB-002 demonstrates exactly where the success stops composing. Even a bank that splits **every pair** does not prevent higher-order conflicts across all modes. The Fano plane provides a seven-state obstruction; all pairs and all isolated triple modes are easy, but the shared one-bit encoder cannot satisfy their overlapping global obligations. This directly instantiates the pairwise/joint distinction in Hexcore 535, 1014, 1565, 1983 and 3300.

Defeat the broad claim that access to an efficient representation for every local pair implies an efficiently constructible exact global representation. Retain the narrower question: can a polynomial-time construction find a decomposition in which all residual interactions are tractable, without relaxing the original input, read budget or answer? Standard CSP polymorphisms and width/tree decomposition are mandatory baselines. Do not equate solving an enlarged-interface problem with P=NP.
