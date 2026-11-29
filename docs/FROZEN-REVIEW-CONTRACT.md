# Frozen browser review contract and failure attribution (engineering candidate)

## Pre-build contract
Supply the complete raw browser plan as `browserContract` in the production-plan input, BEFORE constructing the artifact. This opt-in field requires `targetProtocol: "semantic-v1"` and `interactionProtocol: "transition-v1"`. The production controller validates the plan against the production inventory and records its canonical JSON and SHA-256 in the verified stage output. Copy that exact plan into the browser plan file for bind-artifact.

Object key order and formatting do not affect the canonical digest. Array order, case count, steps, target identities, expectations, viewports and all other plan contents are locked. Binding and later verification reject any different plan. The artifact receipt also binds the frozen contract hash. Existing stage records without this field retain legacy replay behavior.

Do not change a frozen plan to make a failed artifact pass. If requirements legitimately change, revise the design in a new reviewed run, preserving the earlier evidence. The frozen contract is an authored pre-build baseline, not an automatically generated independent oracle. It cannot guarantee that the author covered every meaningful interaction or selected correct business expectations. VMI lifecycle validation still runs at artifact binding. Automatic QD02/QD05-to-DOM mapping, independently derived expectation values and a mandatory new-protocol gate remain separate work.

## Failure attribution
An ART stylesheet, root visibility and actual canvas/text colors are checked separately from the target coverage. A missing/ambiguous target blocks scope verification if style checks otherwise pass and no resolved target is outside the ART root. A genuine style failure or resolved out-of-scope target remains an engine failure. Both fail browser acceptance. Unresolved targets remain explicit DOM-binding failures; they are not suppressed.

Action target identity and scope failures are reported specifically rather than also adding a generic browser-operation failure. The browser case still fails. Artifact status additionally reports failure occurrences grouped by layer, with dependent blocks separate from direct issues. These counts are not counts of independent root causes. Unclassified issue kinds remain explicit.

Run the repository regression with:
`node --test skills/infograph-master/engine/review-contract.test.mjs`

Full production-chain, browser and delivery tests are required before promotion. No release authorization.
