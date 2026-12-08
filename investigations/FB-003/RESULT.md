# FB-003 — The obstacle becomes an equality component

## Result and limitations

The full Fano plane has 0 valid two-colorings among 128 assignments. Deleting edge 012 admits exactly the terminal patterns 111 and 000 with extension multiplicities {"111":5,"000":5}. The deleted-edge gadget therefore enforces equality of three variables using only ordinary monotone NAE triples.

Compiled 1032 input hypergraphs. All 1032 passed structural/reverse checks, 1030/1030 positive input witnesses lifted. The literal generic solver agreed on 6/20 preselected inputs, with 14 unresolved at the amended cap; it was not run on the other 1012. 6/6 returned witnesses projected correctly. Maximum observed vertex degree 4; maximum compiled size 125 vertices, 130 edges. First discrepancy: null. [Raw](RAW.csv) · [summary](SUMMARY.json) · [protocol](PROTOCOL.md) · [resource amendment](AMENDMENT.md).

The original full generic-solver batch timed out without returning results. The smaller replacement computation actually ran in JavaScript Code Mode; reproduce using `node investigations/FB-003/replay.cjs --check`. The Node wrapper has not separately been executed. The finite run is a cross-check of the proof, not a practical scaling result or a full independent solver agreement claim.

## Exact constructive proof

Each pair of distinct Fano vertices occurs in precisely one of the seven triples. A nonmonochromatic triple on two colors contains exactly one same-colored pair. If all seven triples were nonmonochromatic, the number of same-colored pairs would be exactly seven. But for r of seven vertices colored 0 the number is binom(r,2)+binom(7-r,2), at least nine. Contradiction.

With edge 012 deleted, a valid coloring must make 012 monochromatic, or it would color the entire Fano plane. Conversely each monochromatic terminal assignment extends: color the four private vertices the opposite color. Every remaining edge meets the deleted edge exactly once. Hence the projected relation is precisely 000 or 111.

Now copy every occurrence of every input vertex. The original triples become disjoint. A chain of the equality gadgets makes all copies of each original variable equal. Each gadget has three terminals of degree two within the gadget, four private vertices of degree three. End occurrence copies touch one original triple and at most one gadget, so degree <=3. Each fresh inter-gadget connector belongs to at most two gadgets, so degree <=4. Each pair of gadgets meets in at most one shared terminal; original triples are disjoint and meet each gadget in at most one occurrence, since input triples have distinct original vertices. Each gadget is linear internally. Thus the compiled hypergraph is linear, 3-uniform, maximum degree four.

Every input coloring extends along the equality chains, choosing opposite private colors; every compiled coloring agrees on original-variable copies and projects to an input coloring. With m input triples there are 3m occurrence vertices and at most 3m gadgets, at most five additional vertices per gadget on average (four private plus at most one connector or unused terminal), and six new triples per gadget. Hence at most 18m vertices and 19m edges; construction, witness translation, and explicit encoding are polynomial in the original input size. A certificate is checked in polynomial time. This reconstructs the known NP-completeness of positive linear 3-uniform hypergraph bicolorability at maximum degree four. It uses no additional observation or changed answer.

The result is weaker than known restrictions: Darmann, Döcker, Dorn (2024), https://arxiv.org/abs/2412.03395 , prove hardness even for four perfect matchings with linear 3-uniform regular degree-four instances and discuss the polynomial maximum-degree-three boundary. Porschen et al., https://kups.ub.uni-koeln.de/55020/ , established linear monotone NAE-SAT hardness earlier. No novelty or P=NP claim.

## What moved

We flipped a failure into a usable constraint. The forward move makes a formula look structurally simple (no pair of clauses overlaps on two variables, no vertex participates in more than four clauses) while retaining arbitrary original global logical coupling. The backward move, using the supplied gadget map, contracts equality chains and recovers the original constraints. Thus **sparse local incidence is not itself a tractability criterion**. The transform does not find a satisfying coloring, and the reverse mapping does not recognize arbitrary hidden structure. We did not prove a general runtime lower bound.

Next direction: rather than seek fewer visible constraints, seek a representation that removes global semantic dependencies and prove it can be found uniformly and cheaply. The known degree-three/degree-four boundary is a concrete calibration target: reconstruct the constructive algorithm for the former and determine exactly what operation becomes unavailable in the latter. No more apparatus for its own sake.
