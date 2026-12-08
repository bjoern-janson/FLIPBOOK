# FLIPBOOK

**Constructive complexity research through systematic reinterpretation of Hexcore's experimental corpus.**

Research objective: search for a uniform deterministic polynomial-time algorithm for an NP-complete problem. P = NP is the target of investigation, not an assumption, prediction, or claimed result. A failed approach is evidence about its stated scope, not a proof of P ≠ NP.

Each numbered Hexcore study is a page. Flip its original question: what structural property makes an operation affordable, what would generalize that property, and what cost or assumption defeats the generalization? Recombine pages only when their resource models and semantics actually match.

Source: [Hexcore at the frozen Study 3383 checkpoint](https://github.com/bjoern-janson/hexcore/tree/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/). FLIPBOOK is a separate public research program. No changes to Hexcore or personal H-RSI work.

## Current standing

- **[3,383 indexed pages](corpus/README.md)** — every ID joined to its pinned experiment directory.
- **[22 selectively reviewed and flipped pages](pages/README.md)** — original study README read, not complete independent replay.
- **[FB-001](investigations/FB-001/RESULT.md)** — exact residual-conflict graph criterion; 53,248 graph/bank comparisons, all agree.
- **[FB-002](investigations/FB-002/RESULT.md)** — overlapping triples restore NP-complete global compatibility despite a complete address bank and pairwise tractability; 1,032 exact comparisons agree. This defeats the proposed naive extension of FB-001, not P=NP.
- **[Resume](RESUME.md)** · [structured state](state.json) — proposed next question, exact reviewed IDs and limitations.

The two new investigations use deliberately simplified finite coding models. Each is mathematically related to established graph/hypergraph coloring and coding theory. No novelty or P versus NP breakthrough claimed. Native JavaScript computations ran and are archived; independently rerun the Node.js wrappers with `--check`.

## The wheel

[The wheel](WHEEL.md) is a short two-sided research loop that turns a result or defeat into an explicit construction and then into a sharper next question.

- **[FB-003](investigations/FB-003/RESULT.md)** — the Fano obstruction becomes a three-terminal equality gadget; sparse local degree-four linear instances still encode the unrestricted bicoloring problem. 1,032 structural checks and 1,030 positive witness lifts passed; full generic solver batch timed out and the amended run left 14 of 20 unresolved. Known hardness boundary, not a new priority claim.

- **[FB-004](investigations/FB-004/RESULT.md)** — clause-covering matching yields a directed even-cycle and reverse-traversal interface beyond degree-three restrictions; 459/459 eligible small cases checked. The known polynomial even-cycle backend is not implemented.

- **[FB-005](investigations/FB-005/RESULT.md)** — maximum-matching alternating closure isolates an exact overconstrained core. Outside constraints are decided by terminal-cycle geometry, and every valid core coloring extends if that exterior criterion passes. 1,039 small exact comparisons, 1,049 closure checks and 3,271 verified lifts; 10 larger constructed tail checks. The core stays five vertices at 133 total in the designed families. Exponential cost can remain in the core.

- **[FB-006](investigations/FB-006/RESULT.md)** — deficiency one can encompass the entire alternating core, arbitrarily large, whether satisfiable or not. 198/198 matching trials on 22 constructed inputs (maximum 519 variables) and 223,858 proper Hall subsets checked; only seven small full exhaustive decisions. This refutes a core-size implication, not parameterized tractability.
- **[FB-007](investigations/FB-007/RESULT.md)** — bounded frontier DP on a directed acyclic owner graph, with unmatched and feedback-cut clauses retained as explicit boundary conditions. Exact XP algorithm in deficiency + directed feedback cut size. 13,608/13,608 pinned-DAG comparisons, 1,032/1,032 small full inputs, and 14/14 designed ring/Fano-ring family inputs (three independently exhaustive). The 512-variable positive fixture required four pin trials and 513 frontier calls with its supplied two-vertex cut; no general speedup or small-cut promise.

## Scientific contract

- Distinguish an indexed page, a read page, a proposed flip, a proved statement, a finite test, and a novel result. They are not interchangeable.
- Start from established tractable families and reproduce their enabling structure. Compare strongest ordinary methods before claiming novelty.
- Count input size in bits, uniform representation construction, preprocessing, auxiliary data, observations, computation, branching, decoding, and verification. Charge total worst-case cost, not just the successful path or physical latency.
- A promise, an oracle, an offline exponential table, an engineered instance, or changing the requested answer cannot establish P = NP.
- Freeze assumptions and defeat criteria; preserve failures, source and verification commands. No parameter-sweep study inflation.
- Prioritize definitions and reusable structural insights, but require proofs. Preserve separate decision, search, counting, optimization, and advice/query models.

## Method

The book is the archived experience; a flip is an evidence-grounded transformation of a question. Read the source, formulate an explicit mathematical correspondence, test the strongest conventional comparator, and record what the proposed flip retains, changes, or fails to transfer. Keep the original Hexcore evidence immutable and cite the pinned revision. Progress is an actual new theorem, reduction, obstruction, executable improvement, or justified elimination—not page count.
