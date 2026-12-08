# FLIPBOOK solver (research prototype)

Input JSON: `{"n":4,"clauses":[[0,1,2],[0,1,3]],"pins":[[0,0]]}`. A clause is a positive not-all-equal triple of three distinct zero-based variable IDs. Pins are optional, unique absolute variable-color pairs.

```sh
echo '{"n":4,"clauses":[[0,1,2],[0,1,3]],"pins":[[0,0]]}' | node solver/cli.cjs A
```

Arms A: ordinary DPLL (default); B: signed pin/binary reduction and articulation decomposition, then DPLL; C: B plus bounded matching/parity-cycle attempts. Optional second argument is a deterministic work budget (default 120000). Output YES/NO/UNKNOWN, witness for YES, original-input verification, phase work counters and diagnostic counts. UNKNOWN is a cap exit, not a negative answer. No external dependencies.

The work metric is an explicit event proxy, not time or machine instructions. The cycle search is a bounded enumeration, not an implementation of the known polynomial even-directed-cycle algorithm. Recursion depth and very large inputs are not production hardened. See [frozen protocol](../investigations/FB-011/PROTOCOL.md). Initial smoke tests exercised a pinned K4 instance, empty formula and cap-one behavior for all arms; see the completed [FB-011 benchmark](../investigations/FB-011/RESULT.md). All three arms are retained. The ordinary A arm stays the default: the full hybrid resolves additional designed cases, but usually costs more on common easy cases. The committed replay has been rerun with in-memory import shims and exactly matched all three files; the standalone Node CLI has not separately been executed.

## Experimental demand-driven policy

`require("./policy.cjs").staged(input, "PB")` runs a charged A prefix and B fallback, with the frozen default 120,000-unit cap. R (A restart), PC (C fallback) and G (count gate) are experimental controls. The [FB-012 benchmark](../investigations/FB-012/RESULT.md) found equal staged and permanent structural coverage, but only marginal aggregate improvement over permanent B and additional common-case overhead vs A. Default CLI remains A/B/C. Use PB only experimentally. The committed policy was checked against all 884 staged records in Code Mode; Node command not separately executed.

## Experimental residual frontier

`require("./frontier.cjs").live(input, "TB")` exports the exact remaining search under a charged budget and solves cubes with B. U resumes ordinary search, RB restarts B, TA exports to A. [FB-013](../investigations/FB-013/RESULT.md) validated correctness but found transfer inferior to restart in coverage and total work. Retained as experimental/reproducible evidence, not the default. Actual Node not independently tested.
