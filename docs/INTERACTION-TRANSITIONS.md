# Step-indexed interaction transitions (engineering candidate)

Opt in with `interactionProtocol: "transition-v1"` and `targetProtocol: "semantic-v1"`. Each interaction case must declare 1–12 transitions; baseline cases must not. Existing text assertions and other browser gates remain in force. Old plans remain replayable without claiming transition validation.

Each transition has a unique case-local id, zero-based step index, named slice target, kind, exact before and after expectations, and sourceRef. SourceRef should identify independently derived fixture/source data or a calculation; its presence is checked, its correctness is not yet independently authenticated.

Example (case excerpt):
```json
{
  "transitions": [
    {
      "id": "sort-desc", "step": 0,
      "target": {"scope":"slice","id":"channel-rows"},
      "kind": "items",
      "before": ["A","B","C"], "after": ["C","B","A"],
      "sourceRef": "fixture: channel revenues descending"
    },
    {
      "id": "recalc", "step": 1,
      "target": {"scope":"slice","id":"roi"},
      "kind": "number", "before": 10, "after": 12,
      "suffix": "%", "tolerance": 0.01,
      "sourceRef": "fixture: ROI = profit / capital * 100"
    }
  ]
}
```

Mark records with stable `data-ig-item` identities inside their named target. The items probe observes visible identities in DOM order (not CSS visual order); hidden duplicate identities, nested items, cross-slice items, and more than 200 records fail. Exact ordered arrays support sort and filter checks. Empty arrays are allowed for empty results. Number probes reuse strict full-token numeric parsing; expected tolerance ranges must not overlap. Text probes match entire trimmed visible text (max 200 characters). All three kinds require distinct expectations. State restoration is represented by a second transition with reversed expectations at a later step.

The browser reads before the selected action and immediately after it returns, and records both raw observations and computed result. Replay recomputes the result and rejects missing, duplicate, failed or inconsistent evidence for a passing case. No authored probe code is executed. This is bounded synchronous DOM QA, not an asynchronous-settling guarantee, independent source-data computation, full identity coverage, or proof of causality. An author can still omit business-relevant steps; independently compiled action coverage and mandatory protocol gating remain future work. VMI's separate lifecycle and runtime evidence remains unchanged.

Run with Chromium installed:
`node --test skills/infograph-master/engine/interaction-transitions.test.mjs`

The synthetic integration test checks that a no-op sort fails even when the legacy text assertion passes. Keep business artifacts outside public regression fixtures. No release authorization.
