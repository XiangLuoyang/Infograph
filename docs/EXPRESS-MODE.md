# Express vs. Enterprise Production Workflow

This guide clarifies **when to use the lightweight Express path** versus **the full P1–P4 CLI execution architecture** in [`docs/EXECUTION-ARCHITECTURE.md`](EXECUTION-ARCHITECTURE.md).

## 1. Two product modes at a glance

| Dimension | Express Mode (轻创作模式) | Enterprise Mode (完整重构与治理模式) |
|---|---|---|
| **Best for** | Single-page charts, focused explainers, exploratory prototypes, quick visual studies | Multi-page/multi-tab dashboards, existing HTML redesigns, high-stakes decision reports |
| **Mandatory Core** | `references/acceptance.md` + `references/design-principles.md` (always loaded, cannot be waived) | Same mandatory core + `reconstruction-entry.md`, `quality-depth.md`, `execution-gates.md` |
| **Design Grammar** | Pick relationship & encoding via [Catalog Hub](../catalog/index.html) → verify DP01–DP05 | Full `production-plan` + `specialist-plan` compilers + VMI (when mechanism applies) |
| **Artifact QA** | Self-contained HTML check (no unexpected external CDN, desktop + mobile layout check) | `bind-artifact` → `browser-review --trusted` → human/agent review in [Run Review Workbench](../examples/run-review/index.html) → `critique-submit` → `verify-handoff` |
| **Output Claim** | Clearly labeled prototype / draft unless browser-reviewed | `reviewed-candidate` (requires observed browser pass + critique) or explicitly labeled `unverified-draft` |

## 2. Express Mode 5-step checklist

1. **Clarify task & evidence**: Confirm audience, decision question, units, period, and missingness. Never invent numbers or causal claims.
2. **Choose form by relation**: Use [the Visual Representation Hub](../catalog/index.html) or [`docs/foundations/five-dimension-design-grammar.md`](foundations/five-dimension-design-grammar.md) — avoid decorative 3D, un-sorted pies, or AI-slop defaults.
3. **Select render & style tokens**: Use [Design Studios](../index.html#color-studio) (or `engine/master-engine.mjs` for structured SVG reports) with consistent typography, contrast (`>= 4.5:1`), and `prefers-reduced-motion` support.
4. **Build self-contained HTML**: Keep essential evidence visible without hover, preserve exact tables/access alongside visual summaries, and avoid unverified external CDN dependencies.
5. **Verify & disclose**: Check desktop (`1440px`) and mobile (`390px`) overflow, test interactive states, and explicitly disclose synthetic fixtures or untested checks.

## 3. When to escalate to Enterprise CLI (`start-workflow`)

Escalate to `node scripts/infograph.mjs start-workflow ...` whenever **any** of the following holds:
- You are **redesigning an existing multi-slice or multi-route dashboard** (to prevent silent metric/control regressions).
- The artifact mixes **narrative acts + coordinated transitions + custom scene art + responsive tiers** (`QD01`–`QD05`).
- You need **replayable SHA-256 receipts, screenshot-bound critique, and `verify-handoff` delivery gating**.
