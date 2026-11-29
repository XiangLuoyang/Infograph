# Semantic browser target protocol (engineering candidate)

## Intent
Separate stable business identity from incidental CSS structure. Reuse the spatial engine's existing `data-ig-slice` root. This protocol is opt-in during migration: legacy version-1 plans remain replayable, but legacy passes are not semantic-v1 validation.

## Authoring contract
- Each inventory slice has one non-nested root `data-ig-slice="<inventory id>"` in the live DOM, including non-generated spatial layouts.
- Use `data-ig-target="<stable id>"` for controls, metric values, table wrappers, and outcomes. IDs are unique within a slice; the same ID may be reused in another slice. Global navigation and controls are outside slice roots and have globally unique target identities.
- Keep `data-ig-region` for existing QD05 region layout; it is not a substitute for target identity.
- Assign identity when authoring the integration template, not by inferring order from CSS classes after rendering. No automatic rewrite of arbitrary HTML.
- A case must check at least one target in its own inventory slice. Navigate via global controls, then inspect the visible slice. Global probes are not supported. Nested slice roots are rejected.

Example:
```html
<nav><button data-ig-target="show-sales">Sales</button></nav>
<section data-ig-slice="sales">
  <div data-ig-target="revenue">100</div>
  <div data-ig-target="table-wrap" style="overflow-x:auto">
    <table data-ig-target="channel-table">...</table>
  </div>
</section>
```

Plan excerpt (existing version, viewport, case and VMI lifecycle requirements still apply):
```json
{
  "targetProtocol": "semantic-v1",
  "cases": [{
    "id": "sales-baseline",
    "sliceId": "sales",
    "kind": "baseline",
    "steps": [{"action": "click", "target": {"scope": "global", "id": "show-sales"}}],
    "checks": [
      {"target": {"scope": "slice", "id": "revenue"}, "textIncludes": "100"},
      {"target": {"scope": "slice", "id": "channel-table"},
       "spatial": {"mode": "scroll-x", "containerTarget": {"scope": "slice", "id": "table-wrap"}}}
    ]
  }]
}
```

The case slice itself may be referenced by `{"scope":"slice"}`. Do not supply both a semantic target and a selector. The compiler generates restricted CSS selectors; checks and probes are bound to the case slice. The browser verifies root uniqueness and visibility and target uniqueness; missing-value semantic probes retain their existing observation semantics. The original plan bytes remain the receipt's hash input. The replay compiles the same plan and requires semantic target evidence for passing essential checks.

## Validation and limits
Run `node --test skills/infograph-master/engine/semantic-targets.test.mjs` with Playwright Chromium installed. The existing P2 spatial tests remain applicable. This does not establish interaction correctness, semantic parity, whole-template identity coverage before runtime, or release eligibility. A legacy plan is not automatically upgraded. QD05-to-target inventory generation, static assembly identity verification, protocol mandatory gating, action-state assertions and failure attribution still require separate work. A new test artifact and full official regression are required before promotion.

Do not publish original business HTML or execution records in public regression fixtures. Use synthetic data and locally held immutable evidence instead.
