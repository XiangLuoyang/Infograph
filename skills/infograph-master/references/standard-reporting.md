# Standard Dashboard & Report Playbook (Standardized Floor, Varied Style)

Use this route for everyday business dashboards, executive reports, analytical briefs, and standalone HTML visualizations. **Standardize the quality floor, data discipline, and verification loop — never lock every report into the same visual template.**

## 1. Invariant Floor (Always Enforce)

- **Data & Metric Hygiene**: State time period, units, grain, comparison baseline (Actual vs. Target / YoY / MoM), and missingness. Explicitly separate **Observed Facts**, **Derived Metrics**, and **Scenario Assumptions**. Never invent numbers or assert unproven causality.
- **Task-to-Encoding Fit**: Match visual encoding to the reader's question (aligned position/length for precise ranking, diverging/bullet for variance vs. target, continuous axis for time trends, verified conservation for flows). Avoid decorative 3D, un-sorted pies (>5 slices), and truncated/misleading scales.
- **Static-First Essential Evidence**: Primary conclusion, key numbers, and caveats must be readable **without hovering or clicking**. Keep exact lookup values accessible alongside visual summaries.
- **Engineering & Legibility Baseline**:
  - Offline-first standalone HTML (zero unauthorized external CDN requests; inline SVG or `data:image/svg+xml` allowed).
  - `font-variant-numeric: tabular-nums` on KPI callouts and numeric tables.
  - Readable foreground/background contrast (`>= 4.5:1` body, `>= 3:1` large display), keyboard focus visibility, `prefers-reduced-motion` support, and clean desktop (`1440px`) + mobile (`390px`) reflow with zero horizontal overflow.

## 2. Controlled Creative Variance (Never Cookie-Cutter / Anti-AI-Slop)

Do **not** default to generic `Inter` + purple-blue gradients + uniform equal-sized rounded cards. Before writing HTML, consciously select and briefly state this report's combination along three axes (see `repo:docs/foundations/five-dimension-design-grammar.md`):

1. **Layout Spine** (choose by primary information relationship):
   - **Editorial** — conclusion headline → primary evidence → side commentary → decision/actions (executive reports).
   - **Matrix** — uniform-scale grid for rapid cross-entity scanning (regional/channel monitoring).
   - **Hierarchical** — summary → category breakdown → drilldown table (portfolio/org reviews).
   - **Flow / Mechanism** — sequential pipeline, bridge, waterfall, or conditional scenario (diagnosis & ops reviews).
   - **Spatial** — geographic/topological focal map paired with exact comparison bars.
2. **Visual Atmosphere & Design DNA** (match domain tone, vary across projects):
   - e.g. *Restrained Print Editorial* (warm paper + crisp serif display + muted ink + single semantic accent), *Consulting Brief* (structured IBCS-style variance semantics + tight tabular hierarchy), *Precision Instrument* (matte slate/metal + hairline technical rules), *Dark Spatial Narrative* (deep slate canvas + focused luminous highlights), or *Archival Dossier*.
3. **Chart & Optional Metaphor Selection**:
   - Use conventional precision charts wherever exact magnitude comparison matters. Consult `repo:catalog/index.html` for domain-specific representations.
   - Only introduce a Visual Metaphor (`visual-metaphor-intelligence/GUIDE.md`) when explaining a non-obvious system mechanism adds genuine comprehension — and always label qualitative analogies separately from measured data.

## 3. Four-Step Standard Reporting Loop

1. **Brief &口径 Lock**: Confirm audience, core decision/question, metric definitions, units, and period. Ask only for blocking missing inputs.
2. **Direction & Structure Plan**: State the chosen Layout Spine, Visual Atmosphere (palette/typography/surface), and per-section chart choices in 5–10 concise lines (no heavy JSON forms needed).
3. **Implement Standalone HTML**: Build the complete self-contained HTML artifact following DP01–DP05 (`references/design-principles.md`) and the chosen direction.
4. **Automated Browser Check & Visual Self-Repair**:
   Run the standalone Playwright QA script from the repository root:
   ```sh
   node scripts/check-report.mjs <report.html> --out <tmp-qa-dir>
   ```
   (Add `--strict-contrast` for high-stakes executive presentations.)
   - Fix **every blocking defect** (`document-overflow-x`, `svg-viewbox-overflow`, `page-errors`, `console-errors`, `blocked-external-resources`).
   - Review warnings (`low-contrast`, `tiny-text`, `non-tabular-numerals`, `heading-below-fold`) and **open the saved `desktop-fold.png`, `desktop-full.png`, `mobile-fold.png` screenshots** to inspect hierarchy, spacing, and visual coherence. Repair and re-run before handoff.
   - If Playwright/Chromium is unavailable in the host, explicitly report browser QA as untested rather than claiming visual pass.

## 4. When to Escalate to Full P1–P4 Enterprise Workflow

Stay on this 4-step route for everyday reports and standalone dashboards. Escalate to `node scripts/infograph.mjs start-workflow ...` (`repo:docs/EXECUTION-ARCHITECTURE.md`) only when:
- Redesigning an existing complex multi-page / multi-tab dashboard where regression protection across slices is critical;
- Coordinating full `QD01–QD05` specialist compilers (narrative director + choreography + concept art + motion + spatial tiers);
- Formal SHA-256 replayable receipts and `verify-handoff` delivery gating are required.
