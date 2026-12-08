# Taste, geometry and opportunity

**Recorded December 9, 2026.** Conceptual notebook from the December 8–9 research dialogue. The aim is to preserve the sequence of questions, including reversals, rather than retrofit a successful theory. This is a speculative cross-project junction, not a numbered investigation, proof, novelty claim, or change to FLIPBOOK's complexity-research objective.

## 1. The original thread: geometry and time

The early [interface-induced computational geometry framework (July 17)](https://github.com/bjoern-janson/interface-induced-computational-geometry/tree/806e24ad04a2d75e041b53d324a990282a92ffa5) separates a task from the interfaces and schedules that make it executable under bounded resources. The [December 8 continuation](https://github.com/bjoern-janson/interface-induced-computational-geometry/blob/32f89d19ebd879a8318786117398812bf85e9e0e/2026-12-08-accumulated-computational-geometry.md) adds developmental time and distinguishes world, representation, attention and execution geometries.

The dialogue moved from unification as a motivating analogy to representation, structural transformations, the flipbook as a sequence of questions, and recursion. No analogy to physical unification establishes a computational theorem.

Writing is a useful motivating example: a temporal activity can leave a persistent spatial structure that subsequent activity can inspect and use. A wheel likewise changes the execution cost of movement through its construction, not through a description of a better path.

Two working sentences emerged:

> The geometry of computation determines what can happen within a unit of time.
>
> The geometry produced by computation determines what future units of time can accomplish.

These are qualitative hypotheses about executable structures and future resource costs, not established laws. Accumulation can also make the future more expensive. Distinguish the geometry that exists, the cost of making it, and its future useful reach under the same task contract.

The architectural ambition was a minimal medium in which activity, persistent structure, memory, adaptation and subsequent computation are aspects of a shared process rather than separate optimizers layered on top of one another. That ambition remains open.

## 2. Architectural pressure: abundance behind a bottleneck

The Transformer discussion used the transition from recurrent sequence execution to parallel attention as an example of a pervasive constraint becoming unnecessary. Later alternatives, including selective state-space models, efficient recurrent approaches and diffusion language models, motivate examining attention cost, bounded state, recoverability and sequential generation. The conversation's ranking of architectural near-misses is an informal assessment, not an updated literature or market audit.

Three candidate present-day constraints were considered: repeatedly rediscovering relevance, serial token generation, and experience that is supplied as additional input rather than changing the machinery that executes it. These are questions, not a conclusion that attention should be removed.

The dialogue then shifted from scarce computation to abundance of generic output. A correct output may still be low-value because it ignores consequential distinctions. Useful abstraction preserves what matters to an objective; generic slop can erase it. A system that generates and rejects the same kind of low-value candidate indefinitely may be wasting an opportunity to change the structure of its search.

The question is not whether low-value possibilities can be suppressed indiscriminately. It is whether a cheaply discoverable, task-conditioned distinction can prevent repeated waste without removing options that become valuable elsewhere.

## 3. Music: value is relational

The existing [Music Taxonomy specification](https://github.com/bjoern-janson/musictaxonomy/blob/0d285cc288f98f36da7b4a0a2953b7375a3997f3/README.md) classifies a track by its primary reward mechanism, not merely genre. Its six working categories express different listening functions. It is an evidence-based personal classification specification, not a validated audio-to-taste model.

The user proposed that songs, like people and technologies, have a time and place to shine. This moved the conversation from the object alone to the interaction that realizes its value: the listener's state, environment, timing and alternatives. A possible future taxonomy could describe experiential transformations and transitions rather than only fixed categories.

Taste, as used in this thread, is a candidate capacity to recognize relevant differences and unrealized value in context. More discriminating taste need not mean narrower tastes, extremity or dislike of common things. The useful distinction is whether it recognizes meaningful variation rather than defaulting to generic categories.

## 4. General medium, particular specialization

The question became: how does specialized development emerge from a general medium?

An initial proposal was shared rules, local histories, limited resources and persistent differentiation. Unequal exposure and local feedback could generate specialization without a prescribed taxonomy of roles. This is related to established developmental plasticity, competitive learning, adaptive networks and resource allocation; the thread does not establish a novel mechanism. Lock-in, abandoned niches and the loss of corrective capacity are important possible defeats.

This initial proposal assumed that useful differentiation would be acquired through experience. Section 8 records the later correction: experience need not be necessary for recognizing a useful fit.

## 5. Talent scouting: the same shape of question

Conceptual problem finding was connected to taste: recognizing which underdeveloped possibilities are worth pursuing, before their value is fully demonstrated. A useful working distinction was:

- Taste: recognize potentially valuable possibilities.
- Vision: imagine what those possibilities could become.
- Judgment: establish whether that anticipated value is grounded.
- Agency: help bring about the conditions that realize it.

These are operational distinctions proposed in conversation, not validated or independent cognitive constructs.

The user connected this idea to talent scouting. The resulting product identity, **"a talent scout for the individual,"** reverses the ordinary organization-first direction of search: start with an individual rather than a vacancy, and discover, test or construct environments in which capabilities and interests can flourish. The individual determines their ends; there is no universal score or fixed assigned role. The identity has been recorded in USER's own README. USER's personal records and assessments remain private and are deliberately not imported or quoted here.

The analogy then returned to computation: instead of looking for a suitable routine for a predefined architecture, recognize a capability in an available structure and look for the computational circumstances in which it can be used.

## 6. A talent scout for computation

A computation may provide more than its immediate result. It may expose a structural relation or operation that can reduce the cost of another computation.

A hypothetical scout could:

1. Expose a capability of some available structure under an explicit interface.
2. Encounter a present opportunity compatible with that capability.
3. Establish that the proposed interaction preserves the task contract.
4. Use, combine, relocate, revise, or decline the structure after accounting for the whole cost.

The important alternative to improving the operation itself is improving its placement.

> Specialization through placement, rather than specialization through design.

In FLIPBOOK's NAE experiments, a large subproblem can sometimes expose a much smaller exact boundary relation. If a valid boundary relation is already available, another task can exploit that relation instead of recomputing the internal witness search on every use. The cost of discovering, validating and preserving the relation must still be paid; the boundary may require many bits or expensive queries. See [FB-008](../investigations/FB-008/RESULT.md), [FB-009](../investigations/FB-009/RESULT.md) and [FB-010](../investigations/FB-010/RESULT.md).

Program specialization, partial evaluation, memoization, common-subexpression elimination, circuit factoring, dependence tracking, indexed joins and rewrite systems are obvious conventional comparators. Merely renaming these as talent scouting is not progress.

A separate central evaluator that repeatedly scans every structure and opportunity could cost more than it saves. The interesting target is selection arising from the executable interface itself, with no free omniscient scout.

## 7. Taste as a possible scaling dimension

The user proposed that taste is a scaling law within that system.

At fixed primitive capabilities and total budget, two media might allocate resources differently and thereby generate different amounts of verified useful computation. The first formulation suggested that accumulated experience would improve taste, better taste would improve allocation, and improved allocation would yield more consequential discoveries.

The proposal should not be called a scaling law yet. No functional dependence, exponent, range, asymptotic result or reproducible trend has been established. A possible measurement is useful verified work accomplished per unit of total cost, across matched tasks, budgets and problem sizes, relative to strong ordinary methods. Where verified outputs are all exact and fixed, compare total costs for the same outputs rather than assigning arbitrary utility scores.

The essential question is how much useful executable leverage the medium produces and exploits. Any scoring, matching, filtering and geometry-construction work belongs in the cost, as do false rejections, correction and retained options.

## 8. The correction: experience is not necessary

The user explicitly rejected the assumption that accumulated experience should be necessary.

The revised candidate is:

    Present structure + present opportunity → selective interaction

rather than:

    Accumulated experience → learned taste → specialization

An existing capability may be structurally compatible with an unseen task from the first encounter. A wheel does not have to learn about every surface to exhibit its mechanical properties. In exact computation, an operation's known algebraic/interface conditions can enable a compatible use without having trained a relevance predictor on earlier tasks.

Call this *constitutive selection* as a working description, not a new scientific term or validated mechanism. Geometry supplies the conditions of interaction; the objective determines whether the interaction is useful. Compatibility does not by itself establish global value. A designed signature can hide a hand-engineered specialization, an expensive recognition problem, or a costly representation conversion. A prior proof or precomputed table is not free just because the current episode has no history.

Separate three hypotheses:

- H-A: present structure alone can expose a useful candidate without cross-episode learning.
- H-B: the resulting selector delivers net advantage over strong ordinary structure-aware methods, including all matching and construction costs.
- H-C: a general medium can discover and revise the interfaces that enable H-A and H-B, without requiring an engineer to enumerate the desired specializations in advance.

H-A is routine in restricted examples. H-B is empirical and scope-dependent. H-C is the larger open architectural question. No claim follows that learning, persistent state or accumulated geometry should be discarded. Selection without required experience is different from development without history.

## 9. Existing evidence that constrains the story

Use the pinned [Hexcore corpus](https://github.com/bjoern-janson/hexcore/tree/d41c487a34292313ca15a71100c0d4a99352a137/research/autonomous/) and FLIPBOOK's reviewed pages. These are empirical constraints, not proof of the scout concept.

- [Study 001](../pages/0001.md): the retention-value predictor increased lifecycle work by 18.61% relative to the same GDSF comparator without the predictor at 8,192 logical bytes, and by 63.24% against the strongest conventional envelope. Even a useful turnover signal is not automatically a useful retention decision. Do not revive a separate relevance predictor without justification.
- Study 2122 (pinned source README blob `b52dc6d8aa819ca06f289c0f73f6c5c23ac0688d`): increasing from 1 to 128 dormant modules adds no idle local rule execution in that interface, but increases physical state and links; ordinary local/event-driven/lazy methods match 1,944 scopes. Retire a distinct-mechanism claim, retain the separation of idle work, storage, travel, recovery and deadlines.
- [Study 3300](../pages/3300.md): one genuine later task-conditioned read replaces a precise late-mode label in 32 settings under a changed observation contract. Pairwise distinguishability alone fails to ensure useful cell-wide answers. No information for free.
- [FB-013](../investigations/FB-013/RESULT.md): exact residual-frontier information is not necessarily good computational placement. Transferring cubes to B resolves 213 of 221 cases versus 217 by restarting B, spends 1.143 times the all-cap work and gains no additional resolutions over restart. Correct information can damage execution geometry or duplicate work. The proposed FB-014 is still unexecuted; this notebook does not change it.

The earlier Geometry Lab prototype is a useful warning about building the familiar mechanism instead of the ambitious idea. Its accessible local RESULT.md and PROTOCOL.md describe a 96-stream augmented splay-tree benchmark: fixed 2,391,723 charged work units, cached 2,111,291, adaptive 14,433,687. No query mismatches were reported, but adaptive loses on all 96 paired streams. The prototype was also judged unhelpful in the conversation. These statements summarize the available earlier archive; no new replay or upload of that archive was performed for this notebook. It is not the later structural-selection experiment.

## 10. Unverified experiment report — quarantine

After the request to try present-structure selection, the assistant reported a comparison involving structural signatures and compatible computations, without training or historical statistics. The reported counts were 48 instances, four methods and 43,008 exact symbolic checks. For a 512-computation related family the reported average execution operation counts were:

| Method | Reported operations |
|---|---:|
| Independent | 7,680 |
| Conventional reuse heuristic | 1,824 |
| Geometry-driven selection | 1,453 |
| Exhaustive structural search | 1,451 |

The assistant also reported 8.9x faster construction than exhaustive search, unfavorable other structures, and longer sequential dependencies. No units for the construction ratio, exact fixtures, generator, frozen protocol, executable source, raw per-instance results or verification transcript were available for the latest experiment during preparation of this notebook. The accessible local Geometry Lab archive belongs to a different experiment.

**Status: unverified conversational report, not accepted evidence.** The values above preserve the record of what was claimed; they are not independently reproduced results, do not establish H-B, and must not enter the numbered-study ledger, scientific summaries, scaling-law claims or novelty assessments. No reconstructed code should be presented as the original. Recover the actual evidence if available; otherwise label a subsequent test as a new, prospectively specified experiment. The missing provenance is a blocker, not evidence that the claimed result is false.

## 11. Where a real next test would begin

Keep this as a proposed question, not a protocol frozen or executed after seeing the results.

Choose an exact task and fixed semantics for compositional reuse, with related, unrelated, adversarially similar and changed-input fixtures. Hold information, cost and permitted operations constant. Freeze new instances before outcome collection. Compare independent computation, exact memoization/common-subexpression factoring and indexing, a strong ordinary structural matcher, the candidate, and where tractable an exhaustive oracle. Include an ordinary non-reuse control to identify when matching should be declined.

For an experience-free arm, reset all cross-instance history and learned parameters. Distinguish a preexisting rule from information acquired during the present problem. A structural matching rule supplied by the experimenter is an allowed baseline, not evidence of endogenous discovery. Compare with a separately labeled experience-accumulating arm only if that distinction is useful.

Measure exact output correctness, total discovery and matching work, construction, execution, memory, dependency depth, invalidation and verification; assess physical runtime separately if relevant. Retain all failures and budget exits. Vary problem size independently from shared structure. Report scaling only if supported by reproducible measurements across sizes, not by a single illustrative family.

Defeat the candidate mechanism if a conventional matcher obtains the same result and net cost, if savings depend on engineered fixture families or uncharged construction, if correct reuse creates excessive depth or memory, or if failed recognition loses essential options. Defeat a claimed experience-free mechanism if its advantage requires inaccessible history or unpriced precomputation.

Do not insert an expensive learned scout merely to make selection seem intelligent. The sharper question is whether locally available structure makes useful interactions accessible, and whether such an interface can itself arise without prescribing the specialization.

## 12. Repository routing

| Project | Role |
|---|---|
| interface-induced-computational-geometry | Geometry, interfaces, resource feasibility, accumulated leverage and lifecycle cost. |
| Hexcore | Minimal mutable medium, recoverability, endogenous specialization, structural selection, no required relevance predictor. |
| Music Taxonomy | Personal function-first taste and context-conditioned value; preserve its own empirical boundaries. |
| USER | Talent scout for the individual; personal goals, opportunity fit and governance remain in its private repository. |
| FLIPBOOK | This chronological conceptual junction; distinct from the formal complexity investigations and the WHEEL's evidence-bearing turns. |

This notebook changes no other repository, source study, research checkpoint, solver, proposed FB-014 or scheduled process. It authorizes no personal intervention or new experiment. The public notebook deliberately omits private user profile data. Cross-project correspondences are hypotheses until the actual interfaces and costs agree.

**Open question:** can a general medium make useful placements and specializations a consequence of its structure rather than a separate learned selection mechanism, while retaining the ability to discover better structures and correct bad placements?
