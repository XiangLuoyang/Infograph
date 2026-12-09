// Each layout styles only the regions that its shell opts into.
const layouts = {
  custom: { description: 'Theme only. The shell supplies its own composition.' },
  comparison: {
    description: 'Equal-width panels for evidence readers should compare side by side.',
    regions: ['panel', 'wide'],
    css: `
[data-ig-layout="comparison"] {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: clamp(16px, 3vw, 48px);
  max-inline-size: 84rem;
  margin-inline: auto;
  padding: clamp(16px, 3vw, 48px);
}
[data-ig-layout="comparison"] > [data-ig-region="wide"] { grid-column: 1 / -1; }
@media (max-width: 780px) {
  [data-ig-layout="comparison"] { grid-template-columns: minmax(0, 1fr); }
}`
  },
  'visual-first': {
    description: 'A full-width opening visual with narrower text and supporting evidence.',
    regions: ['stage', 'detail'],
    css: `
[data-ig-layout="visual-first"] {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  row-gap: clamp(20px, 4vw, 64px);
  padding-block-end: clamp(20px, 4vw, 64px);
}
[data-ig-layout="visual-first"] > [data-ig-region="stage"] { margin: 0; }
[data-ig-layout="visual-first"] > [data-ig-region="detail"] {
  inline-size: min(100%, 68ch);
  justify-self: center;
  padding-inline: clamp(16px, 3vw, 32px);
}`
  },
  monitor: {
    description: 'An operations view with a main area and a persistent position for status or controls.',
    regions: ['primary', 'rail', 'wide'],
    css: `
[data-ig-layout="monitor"] {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(15rem, 27%);
  align-items: start;
  gap: clamp(12px, 2vw, 28px);
  padding: clamp(16px, 2vw, 32px);
}
[data-ig-layout="monitor"] > [data-ig-region="wide"] { grid-column: 1 / -1; }
[data-ig-layout="monitor"] > [data-ig-region="primary"],
[data-ig-layout="monitor"] > [data-ig-region="rail"] { min-inline-size: 0; }
@media (max-width: 900px) {
  [data-ig-layout="monitor"] { grid-template-columns: minmax(0, 1fr); }
}`
  },
  legacy: { description: 'Original .ig-* report components for existing shells.' }
};

export function listReportLayouts() {
  return Object.entries(layouts).map(([id, { description, regions }]) => ({ id, description, regions }));
}

export function reportLayoutCSS(layout) {
  if (!Object.hasOwn(layouts, layout)) {
    throw new Error(`Unknown report layout "${layout}". Available: ${Object.keys(layouts).join(', ')}`);
  }
  return layouts[layout].css ?? '';
}

// Compatibility CSS for existing reports that use the original .ig-* components.
function legacyWorldCSS(t) {
  switch (t.id) {
    case 'nature-plate':
      return `
.ig-panel-tag { display: inline-block; font-family: var(--ig-font-display); font-size: 14px; font-weight: 800; color: var(--ig-ink); margin-right: 8px; }
.ig-fig-caption { font-size: 12.5px; line-height: 1.55; color: var(--ig-muted); border-top: 1px solid var(--ig-ink); padding-top: 10px; margin-top: 14px; }
.ig-fig-caption strong { color: var(--ig-ink); }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; border-top: 1.5px solid var(--ig-ink); border-bottom: 1px solid var(--ig-border); margin-bottom: 20px; }
.ig-kpi { padding: 12px 16px 12px 0; border: none; background: transparent; }
.ig-kpi + .ig-kpi { border-left: 1px solid var(--ig-border); padding-left: 16px; }`;
    case 'ft-editorial':
      return `
.ig-header { position: relative; padding-top: 14px; border-bottom: 1px solid var(--ig-border); }
.ig-header::before { content: ""; position: absolute; top: 0; left: 0; width: 52px; height: 4px; background: var(--ig-ink); }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; border-bottom: 1px solid var(--ig-border); padding-bottom: 16px; margin-bottom: 22px; }
.ig-kpi { padding: 4px 18px 4px 0; border: none; background: transparent; }
.ig-kpi + .ig-kpi { border-left: 1px solid var(--ig-border); padding-left: 18px; }
.ig-band { background: var(--ig-subtle); padding: 18px 20px; margin: 18px 0; }`;
    case 'tufte-unigrid':
      return `
.ig-unigrid-band { background: var(--ig-ink); color: var(--ig-canvas); padding: 16px 20px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 12px; }
.ig-unigrid-band .ig-h1 { color: var(--ig-canvas); }
.ig-unigrid-band .ig-kicker { color: rgba(250, 248, 242, 0.72); }
.ig-sidenote-grid { display: grid; grid-template-columns: minmax(0, 1fr) 220px; gap: 28px; align-items: start; }
.ig-sidenote { font-size: 12px; line-height: 1.55; color: var(--ig-muted); border-top: 1px solid var(--ig-border); padding-top: 8px; }
.ig-sidenote sup { color: var(--ig-series-focal); font-weight: 700; margin-right: 3px; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 18px; border-top: 2px solid var(--ig-ink); padding-top: 12px; margin-bottom: 22px; }
.ig-kpi { padding: 0; border: none; background: transparent; }
@media (max-width: 820px) { .ig-sidenote-grid { grid-template-columns: minmax(0, 1fr); gap: 12px; } }`;
    case 'feltron-nocturne':
      return `
.ig-kicker { letter-spacing: 0.14em; font-size: 10px; }
.ig-ruler { height: 1px; background: var(--ig-border); position: relative; margin: 16px 0; }
.ig-ruler::after { content: ""; position: absolute; inset: -3px 0 auto 0; height: 7px; background: repeating-linear-gradient(90deg, var(--ig-border) 0 1px, transparent 1px 24px); opacity: 0.6; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 18px; border-top: 1px solid var(--ig-border); border-bottom: 1px solid var(--ig-border); padding: 16px 0; margin-bottom: 20px; }
.ig-kpi { padding: 0; border: none; background: transparent; }
.ig-kpi-val { font-size: clamp(28px, 3.4vw, 40px); letter-spacing: -0.03em; }`;
    case 'imhof-atlas':
      return `
.ig-neatline { border: 1.5px solid var(--ig-ink); outline: 1px solid var(--ig-border); outline-offset: 4px; background: var(--ig-surface); padding: 18px 20px; margin-bottom: 18px; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; border-top: 1.5px solid var(--ig-ink); border-bottom: 1px solid var(--ig-border); margin-bottom: 18px; background: var(--ig-surface); }
.ig-kpi { padding: 12px 16px; border: none; }
.ig-kpi + .ig-kpi { border-left: 1px solid var(--ig-border); }`;
    case 'pandemic-ledger':
      return `
.ig-counter-hero { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 16px; border-bottom: 1px solid var(--ig-border); padding-bottom: 14px; margin-bottom: 18px; }
.ig-counter-num { font-family: var(--ig-font-display); font-size: clamp(32px, 4.2vw, 48px); font-weight: 700; line-height: 1.05; color: var(--ig-accent); font-variant-numeric: tabular-nums; }
.ig-threshold-note { border-left: 3px solid var(--ig-accent); padding: 4px 0 4px 12px; font-size: 12.5px; color: var(--ig-muted); }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; border-top: 2px solid var(--ig-ink); border-bottom: 1px solid var(--ig-border); margin-bottom: 20px; }
.ig-kpi { padding: 10px 16px 10px 0; border: none; background: transparent; }
.ig-kpi + .ig-kpi { border-left: 1px solid var(--ig-border); padding-left: 16px; }`;
    case 'scmp-cutaway':
      return `
.ig-step-rail { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; border-top: 1px solid var(--ig-ink); padding-top: 12px; margin-top: 16px; }
.ig-step-num { font-family: var(--ig-font-mono); font-size: 11px; font-weight: 700; color: var(--ig-series-focal); letter-spacing: 0.08em; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 18px; border-bottom: 1px solid var(--ig-border); padding-bottom: 14px; margin-bottom: 20px; }
.ig-kpi { padding: 0; border: none; background: transparent; }`;
    case 'data-humanism':
      return `
.ig-how-to-read { border: 1px dashed var(--ig-border); background: var(--ig-surface); padding: 12px 14px; font-size: 12px; line-height: 1.55; color: var(--ig-muted); }
.ig-how-to-read-title { font-family: var(--ig-font-display); font-size: 12px; font-weight: 700; color: var(--ig-ink); margin-bottom: 6px; letter-spacing: 0.02em; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 20px; border-top: 1px solid var(--ig-border); padding-top: 14px; margin-bottom: 22px; }
.ig-kpi { padding: 0; border: none; background: transparent; }`;
    case 'beck-transit':
      return `
.ig-line-pill { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 999px; background: var(--ig-accent); color: var(--ig-on-accent); font-family: var(--ig-font-display); font-size: 12px; font-weight: 800; margin-right: 6px; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; border-top: 3px solid var(--ig-ink); border-bottom: 1px solid var(--ig-border); margin-bottom: 20px; }
.ig-kpi { padding: 12px 16px 12px 0; border: none; background: transparent; }
.ig-kpi + .ig-kpi { border-left: 1px solid var(--ig-border); padding-left: 16px; }`;
    case 'braun-instrument':
      return `
.ig-bezel { border: 1px solid var(--ig-border); background: var(--ig-surface); padding: 14px 16px; margin-bottom: 16px; }
.ig-led { display: inline-block; width: 8px; height: 8px; border-radius: 999px; background: var(--ig-positive); margin-right: 6px; vertical-align: middle; }
.ig-led.is-alert { background: var(--ig-accent); }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; margin-bottom: 18px; }
.ig-kpi { border: 1px solid var(--ig-border); background: var(--ig-surface); padding: 12px 14px; border-radius: 2px; }`;
    default:
      return '';
  }
}

export function renderLegacyReportCSS(t) {
  return `
.ig-wrap { max-width: 1200px; margin: 0 auto; padding: clamp(18px, 3vw, 32px) clamp(14px, 3vw, 28px) 52px; }
.ig-header { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 14px; border-bottom: ${t.headerRule}; padding-bottom: 12px; margin-bottom: 20px; }
.ig-kicker { font-family: var(--ig-font-mono); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ig-muted); }
.ig-h1 { margin: 4px 0 0; font-family: var(--ig-font-display); font-size: clamp(22px, 3vw, 32px); line-height: 1.18; font-weight: 700; letter-spacing: -0.015em; }
.ig-h2 { margin: 0 0 6px; font-family: var(--ig-font-display); font-size: 17px; line-height: 1.3; font-weight: 700; }
.ig-note { font-size: 12.5px; color: var(--ig-muted); line-height: 1.55; }
.ig-card { background: var(--ig-surface); border-radius: var(--ig-radius); padding: 16px 0 18px; margin-bottom: 18px; ${t.surfaceCss} }
.ig-card.ig-assume { border-top: 1px dashed var(--ig-border); background: var(--ig-subtle); padding: 14px 16px; }
.ig-kpi-label { font-size: 11.5px; color: var(--ig-muted); }
.ig-kpi-val { font-family: var(--ig-font-display); font-size: clamp(24px, 2.6vw, 32px); font-weight: 700; line-height: 1.15; margin: 4px 0 3px; font-variant-numeric: tabular-nums lining-nums; }
.ig-kpi-delta { font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
.ig-up { color: var(--ig-up); }
.ig-down { color: var(--ig-down); }
.ig-risk { color: var(--ig-risk); }
.ig-verdict { border-left: 3px solid var(--ig-accent); padding: 6px 0 6px 14px; margin-bottom: 18px; }
.ig-verdict.is-risk { border-left-color: var(--ig-risk); }
.ig-table-wrap { overflow-x: auto; }
.ig-table { width: 100%; border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
.ig-table th, .ig-table td { padding: 7px 10px; border-bottom: 1px solid var(--ig-border); text-align: right; white-space: nowrap; }
.ig-table th:first-child, .ig-table td:first-child { text-align: left; }
.ig-table th { font-size: 11px; font-weight: 600; color: var(--ig-muted); border-bottom: 1.5px solid var(--ig-ink); position: sticky; top: 0; background: var(--ig-canvas); }
.ig-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
.ig-badge { display: inline-flex; align-items: center; gap: 5px; font-family: var(--ig-font-mono); font-size: 10.5px; padding: 2px 7px; border: 1px solid var(--ig-border); color: var(--ig-muted); }
.ig-badge.is-accent { background: var(--ig-accent); color: var(--ig-on-accent); border-color: var(--ig-accent); }
.ig-btn { appearance: none; font: inherit; font-size: 12px; font-weight: 600; padding: 6px 12px; border: 1px solid var(--ig-border); background: transparent; color: var(--ig-ink); cursor: pointer; }
.ig-btn.is-active, .ig-btn.is-primary { background: var(--ig-accent); color: var(--ig-on-accent); border-color: var(--ig-accent); }
.ig-btn:focus-visible { outline: 2px solid var(--ig-accent); outline-offset: 2px; }
svg { max-width: 100%; height: auto; display: block; }${legacyWorldCSS(t)}
@media (max-width: 780px) { .ig-grid-2 { grid-template-columns: minmax(0, 1fr); } .ig-kpi + .ig-kpi { border-left: none; padding-left: 0; border-top: 1px solid var(--ig-border); padding-top: 10px; } }`;
}
