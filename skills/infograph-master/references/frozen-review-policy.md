# Frozen review policy for new production runs

New `start-workflow create|redesign` runs require a `browserContract` on production-plan before any artifact construction. Use the blank contract returned by `task <run-dir> production-plan`, populate real inventory baselines and interaction transitions, then submit it with the design plan. Do not invent fixture answers or omit meaningful user interactions.

Use the existing stable `data-ig-slice`, `data-ig-target`, and `data-ig-item` identities. Declare scroll-x only for actually scrollable containers. Use number, items, text, or visibility transitions, with exact independent expected states. Visibility transitions target the existing unique slice root and can observe hidden-to-visible or visible-to-hidden state; lazy mount/unmount and asynchronous settling are not supported by this bounded probe.

Read repo:docs/SEMANTIC-BROWSER-TARGETS.md, repo:docs/INTERACTION-TRANSITIONS.md, and repo:docs/FROZEN-REVIEW-CONTRACT.md. Include applicable VMI lifecycle cases and expectations in the frozen plan; if scene selection or requirements change, fork production-plan and explicitly re-author the contract. Scoped VMI fallback with a frozen plan likewise requires browserContract in the fallback spec.

After build eligibility, run integration-task and use its browserContract.plan unchanged as the browser-plan file. Implement the HTML to match the stable identities, assemble required engine slots, bind-artifact, browser-review --trusted, artifact-status, semantic review and critique. Never rewrite the plan after seeing failures; repair the artifact or create an explicitly justified new design revision. A failed or blocked browser case is not a pass.

Historical receipts are tied to their original engine fingerprints; replay using their original package. The legacy validation functions do not establish new-policy approval. This policy is a local CLI guard, not independent business-data verification or host-level enforcement. No release authorization.
