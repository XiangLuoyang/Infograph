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
2. **Art direction and chart selection.** Choose visual order and layout from the reader's task. Apply the theme separately with `--layout custom` or choose one of the reusable layouts in the [standard reporting playbook](../skills/infograph-master/references/standard-reporting.md). Use the [Visual Representation Hub](../catalog/index.html) for chart selection.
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

## 4. Layout backtests for maintainers

When tuning the skill, generate reports from a fixed set of test briefs that call for different reading tasks. Use the fingerprints to find cases where different tasks produce similar page structures, then inspect the matched screenshots to decide whether the shared structure makes sense.

Run each test report with `--layout-history`, saving its QA output in a separate subdirectory of the shared local backtest directory.

```sh
node scripts/check-report.mjs report.html --out qa-output/layout-backtests/report-a --layout-history qa-output/layout-backtests
```

With this flag, `report.json` includes the roles, visual order, and relative boxes of up to 100 blocks for each viewport's first screen and full page. The check compares up to ten recent passing QA records with matching viewport dimensions (`--layout-history-limit <n>`). A scope with at least four blocks on each side and a similarity score of 0.85 or higher emits `layout-similarity`. For custom markup, `data-ig-layout-role` can mark a `kicker`, `title`, `heading`, `kpi-strip`, `kpi`, `verdict`, `navigation`, `controls`, `table`, `visual`, or `text` block explicitly. Reports become eligible for comparison after a run with the flag.

To enable history on one machine, put the path to a private local history directory on one line in `~/.config/infograph/layout-history`. The CLI saves compact records from passing runs there, even when `--out` points elsewhere. Each record includes the source file path, SHA-256, viewport dimensions, and layout fingerprints. `--no-layout-history` disables it for one run. An explicit `--layout-history <dir>` uses that directory for comparison and writes QA output to the usual `--out` location.
