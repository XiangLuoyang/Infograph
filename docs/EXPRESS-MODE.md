# Standard Reporting vs. Enterprise Production Workflow

This guide clarifies **when to use the fast Standard Reporting / Express path** (`skills/infograph-master/references/standard-reporting.md`) versus **the full P1–P4 CLI execution architecture** in [`docs/EXECUTION-ARCHITECTURE.md`](EXECUTION-ARCHITECTURE.md).

> **Core design principle:** Standardize the **quality floor, data hygiene, encoding discipline, and automated browser QA** — while letting **layout spine, visual atmosphere, typography, and chart mix vary by topic** (no cookie-cutter templates, no AI slop).

## 1. Two product modes at a glance

| Dimension | Standard Reporting / Express Mode (日常标准化汇报) | Enterprise Mode (复杂重构与强审计模式) |
|---|---|---|
| **Best for** | Executive reports, business dashboards, analytical briefs, custom HTML visuals | Multi-page/multi-tab existing dashboard redesigns, full `QD01–QD05` workspaces, SHA-bound audits |
| **Mandatory Core** | `references/standard-reporting.md` + `references/acceptance.md` + `references/design-principles.md` | Same mandatory core + `reconstruction-entry.md`, `quality-depth.md`, `execution-gates.md` |
| **Design Freedom** | Explicit Layout Spine + Visual Atmosphere + task-fit charts (varied style, never cookie-cutter) | Full `production-plan` + `specialist-plan` compilers + VMI (when mechanism applies) |
| **Artifact QA** | One-command Playwright check: `node scripts/check-report.mjs <report.html>` (desktop/mobile screenshots, overflow, SVG bounds, console errors, offline isolation, contrast) | `bind-artifact` → `browser-review --trusted` → [Run Review Workbench](../examples/run-review/index.html) → `critique-submit` → `verify-handoff` |
| **Output Claim** | Verified against automated checks + actual screenshot inspection (disclose if browser unavailable) | `reviewed-candidate` (requires observed browser pass + critique) or explicitly labeled `unverified-draft` |

## 2. Standard Reporting 4-step loop

1. **Brief & Metric Hygiene**: Confirm audience, decision question, units, period, baseline, and missingness. Separate facts from assumptions; never invent numbers or causal claims.
2. **Explicit Art Direction & Chart Selection**: Choose Layout Spine (`Editorial`/`Matrix`/`Hierarchical`/`Flow`/`Spatial`), Visual Atmosphere (palette/typography/surface fitting the topic — avoid default AI-slop cards), and task-fit charts via [the Visual Representation Hub](../catalog/index.html) or [`docs/foundations/five-dimension-design-grammar.md`](foundations/five-dimension-design-grammar.md).
3. **Build Self-Contained HTML**: Keep essential conclusions visible without hover, use `tabular-nums` on numbers, preserve exact data access, respect `prefers-reduced-motion`, and avoid unauthorized external CDN dependencies.
4. **One-Command Browser Check & Self-Repair**:
   ```sh
   node scripts/check-report.mjs <report.html> --out <qa-dir>
   ```
   Fix every blocking issue (`document-overflow-x`, `svg-viewbox-overflow`, `page-errors`, `console-errors`, `blocked-external-resources`), inspect `desktop-fold.png` / `desktop-full.png` / `mobile-fold.png`, and polish contrast or hierarchy before handoff.

## 3. When to escalate to Enterprise CLI (`start-workflow`)

Escalate to `node scripts/infograph.mjs start-workflow ...` whenever **any** of the following holds:
- You are **redesigning an existing multi-slice or multi-route dashboard** (to prevent silent metric/control regressions).
- The artifact mixes **narrative acts + coordinated transitions + custom scene art + responsive tiers** (`QD01`–`QD05`).
- You need **replayable SHA-256 receipts, screenshot-bound critique, and `verify-handoff` delivery gating**.
