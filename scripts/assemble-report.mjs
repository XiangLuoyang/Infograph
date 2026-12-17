#!/usr/bin/env node
// Layout-Agnostic Modular Report Assembler (Spirit-vs-Form safe, V2.1).
// Decouples: (1) free-form narrative & composition shell.html, (2) per-slot chart/diagram specs or SVGs,
// (3) single-source data.json with build-time conservation assertions & optional raw-data CSV drawer,
// (4) dual-width responsive SVG slots (desktop + 360px mobile), and
// (5) Iconic Visual World, optional layout CSS, and IgInteract/IgStateBus runtime injection.
//
// Usage:
//   node scripts/assemble-report.mjs --inspect <shell.html> [--slots <dir>]
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderChart } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';
import { renderInteractionCSS, renderInteractionRuntimeScript } from '../skills/infograph-master/visual-intelligence/interaction-craft.mjs';
import { loadReportThemePack, lookupTheme, renderThemeCSS } from './theme-pack.mjs';

const SLOT_RE = /<!--\s*@slot\s+([\s\S]*?)-->/g;
const ATTR_RE = /(\w+)\s*=\s*"([^"]*)"/g;
const TOKEN_RE = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function escHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

export function getByPath(obj, pathStr) {
  if (!obj || typeof pathStr !== 'string' || !pathStr.trim()) return { found: false, value: undefined };
  const parts = pathStr.trim().split('.');
  let cur = obj;
  for (const part of parts) {
    if (FORBIDDEN_KEYS.has(part)) return { found: false, value: undefined };
    if (cur === null || cur === undefined || !Object.prototype.hasOwnProperty.call(cur, part)) {
      return { found: false, value: undefined };
    }
    cur = cur[part];
  }
  return { found: true, value: cur };
}

function resolveNumericOperand(dataObj, refOrNum) {
  if (typeof refOrNum === 'number' && Number.isFinite(refOrNum)) return refOrNum;
  if (typeof refOrNum === 'string') {
    const res = getByPath(dataObj, refOrNum);
    if (!res.found) throw new Error(`Assertion operand path not found: "${refOrNum}"`);
    const n = Number(res.value);
    if (!Number.isFinite(n)) throw new Error(`Assertion operand "${refOrNum}" is not numeric (got ${JSON.stringify(res.value)})`);
    return n;
  }
  throw new Error(`Invalid numeric assertion operand: ${JSON.stringify(refOrNum)}`);
}

export function evaluateDataAssertions(dataObj) {
  const assertions = Array.isArray(dataObj?.assertions) ? dataObj.assertions : [];
  const results = [];

  for (let i = 0; i < assertions.length; i++) {
    const a = assertions[i];
    const name = a?.name || `assertion-${i + 1}`;
    const op = a?.op;
    const tol = Number.isFinite(a?.tolerance) ? a.tolerance : 1e-6;
    let pass = false;
    let detail = '';

    if (op === 'sumEq') {
      let values = [];
      if (Array.isArray(a.paths)) {
        values = a.paths.map((p) => resolveNumericOperand(dataObj, p));
      } else if (typeof a.arrayPath === 'string') {
        const arrRes = getByPath(dataObj, a.arrayPath);
        if (!arrRes.found || !Array.isArray(arrRes.value)) {
          throw new Error(`Assertion "${name}": arrayPath "${a.arrayPath}" is not an array`);
        }
        values = arrRes.value.map((item, idx) => {
          const raw = a.field ? item?.[a.field] : item;
          const n = Number(raw);
          if (!Number.isFinite(n)) throw new Error(`Assertion "${name}": non-numeric element at ${a.arrayPath}[${idx}]`);
          return n;
        });
      } else {
        throw new Error(`Assertion "${name}" (sumEq) requires "paths" or "arrayPath"`);
      }
      const sum = values.reduce((acc, n) => acc + n, 0);
      const target = resolveNumericOperand(dataObj, a.target);
      pass = Math.abs(sum - target) <= tol;
      detail = `sum=${sum}, target=${target}, diff=${Math.abs(sum - target)} (tol=${tol})`;
    } else if (op === 'diffEq') {
      const lhs = resolveNumericOperand(dataObj, a.a);
      const rhs = resolveNumericOperand(dataObj, a.b);
      const target = resolveNumericOperand(dataObj, a.target);
      const diff = lhs - rhs;
      pass = Math.abs(diff - target) <= tol;
      detail = `(${lhs} - ${rhs})=${diff}, target=${target} (tol=${tol})`;
    } else if (op === 'ratioEq') {
      const num = resolveNumericOperand(dataObj, a.numerator);
      const den = resolveNumericOperand(dataObj, a.denominator);
      const target = resolveNumericOperand(dataObj, a.target);
      if (den === 0) {
        pass = false;
        detail = 'division by zero';
      } else {
        const ratio = num / den;
        pass = Math.abs(ratio - target) <= tol;
        detail = `(${num}/${den})=${ratio}, target=${target} (tol=${tol})`;
      }
    } else if (op === 'eq' || op === 'gt' || op === 'gte' || op === 'lt' || op === 'lte') {
      const lhs = resolveNumericOperand(dataObj, a.path);
      const rhs = resolveNumericOperand(dataObj, a.value);
      if (op === 'eq') pass = Math.abs(lhs - rhs) <= tol;
      else if (op === 'gt') pass = lhs > rhs;
      else if (op === 'gte') pass = lhs >= rhs;
      else if (op === 'lt') pass = lhs < rhs;
      else if (op === 'lte') pass = lhs <= rhs;
      detail = `${a.path}=${lhs} ${op} ${rhs}`;
    } else if (op === 'between') {
      const lhs = resolveNumericOperand(dataObj, a.path);
      const min = resolveNumericOperand(dataObj, a.min);
      const max = resolveNumericOperand(dataObj, a.max);
      pass = lhs >= min && lhs <= max;
      detail = `${a.path}=${lhs} in [${min}, ${max}]`;
    } else {
      throw new Error(`Assertion "${name}" has unsupported op "${op}"`);
    }

    results.push({ name, op, pass, detail });
  }

  const failed = results.filter((r) => !r.pass);
  return { total: results.length, passed: results.length - failed.length, failed, results };
}

export function interpolateShellData(shellHtml, dataObj) {
  if (!dataObj) return shellHtml;
  const missing = [];
  const replaced = shellHtml.replace(TOKEN_RE, (_, pathStr) => {
    const res = getByPath(dataObj, pathStr);
    if (!res.found) {
      missing.push(pathStr);
      return `{{${pathStr}}}`;
    }
    return escHtml(res.value);
  });
  if (missing.length) {
    throw new Error(`Unresolved data token(s) in shell: ${[...new Set(missing)].map((m) => `{{${m}}}`).join(', ')}`);
  }
  return replaced;
}

export function resolveSlotDataRefs(value, dataObj) {
  if (!dataObj) return value;
  if (typeof value === 'string') {
    const exact = /^\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}$/.exec(value);
    if (exact) {
      const res = getByPath(dataObj, exact[1]);
      if (!res.found) throw new Error(`Unresolved data token in slot spec: {{${exact[1]}}}`);
      return res.value;
    }
    if (TOKEN_RE.test(value)) {
      TOKEN_RE.lastIndex = 0;
      return value.replace(TOKEN_RE, (_, pathStr) => {
        const res = getByPath(dataObj, pathStr);
        if (!res.found) throw new Error(`Unresolved data token in slot spec: {{${pathStr}}}`);
        return String(res.value ?? '');
      });
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => resolveSlotDataRefs(item, dataObj));
  }
  if (value && typeof value === 'object') {
    if (Object.keys(value).length === 1 && typeof value.$ref === 'string') {
      const res = getByPath(dataObj, value.$ref);
      if (!res.found) throw new Error(`Unresolved $ref in slot spec: "${value.$ref}"`);
      return structuredClone(res.value);
    }
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = resolveSlotDataRefs(v, dataObj);
    }
    return out;
  }
  return value;
}

export function renderDataDrawerHTML(dataObj) {
  const tables = Array.isArray(dataObj?.tables) ? dataObj.tables : [];
  if (!tables.length) return '';
  const metaParts = [];
  if (dataObj.meta?.period) metaParts.push(`口径周期：${escHtml(dataObj.meta.period)}`);
  if (dataObj.meta?.unit) metaParts.push(`单位：${escHtml(dataObj.meta.unit)}`);
  if (dataObj.meta?.source) metaParts.push(`来源：${escHtml(dataObj.meta.source)}`);

  const tableBlocks = tables.map((t, idx) => {
    const id = escHtml(t.id || `evidence-table-${idx + 1}`);
    const title = escHtml(t.title || `数据明细 ${idx + 1}`);
    const cols = Array.isArray(t.columns) ? t.columns : [];
    const rows = Array.isArray(t.rows) ? t.rows : [];
    const headHtml = cols.length ? `<thead><tr>${cols.map((c) => `<th>${escHtml(c)}</th>`).join('')}</tr></thead>` : '';
    const bodyHtml = `<tbody>${rows.map((r) => {
      const entityAttr = r && !Array.isArray(r) && r.entity ? ` data-ig-entity="${escHtml(r.entity)}"` : '';
      const cells = Array.isArray(r) ? r : (Array.isArray(r?.cells) ? r.cells : []);
      return `<tr${entityAttr}>${cells.map((c) => `<td>${escHtml(c)}</td>`).join('')}</tr>`;
    }).join('')}</tbody>`;
    return `<div class="ig-data-table-head"><span class="ig-data-table-title">${title}</span><button type="button" class="ig-csv-btn" data-ig-csv-table="${id}">导出 CSV</button></div><div class="ig-data-table-wrap"><table class="ig-data-table" data-ig-table-id="${id}">${headHtml}${bodyHtml}</table></div>`;
  }).join('\n');

  const metaLine = metaParts.length ? `<p class="ig-note" style="margin:10px 0 4px">${metaParts.join(' · ')}</p>` : '';
  return `<details class="ig-data-drawer"><summary><span>原始数据与可核查明细（${tables.length} 张表 · 单源数据校验通过）</span><span class="ig-note" style="margin:0">展开 / 导出 CSV</span></summary><div class="ig-data-drawer-body">${metaLine}${tableBlocks}</div></details>`;
}

export function parseSlots(shellHtml) {
  const slots = [];
  let m;
  SLOT_RE.lastIndex = 0;
  while ((m = SLOT_RE.exec(shellHtml)) !== null) {
    const attrs = {};
    let am;
    ATTR_RE.lastIndex = 0;
    while ((am = ATTR_RE.exec(m[1])) !== null) {
      attrs[am[1]] = am[2];
    }
    if (!attrs.id) throw new Error(`@slot directive missing required id attribute: ${m[0]}`);
    slots.push({
      raw: m[0],
      id: attrs.id,
      width: attrs.width ? Number(attrs.width) : null,
      mobileWidth: attrs.mobileWidth ? Number(attrs.mobileWidth) : null,
      intent: attrs.intent || '',
      chart: attrs.chart || '',
      attrs
    });
  }
  return slots;
}

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

export async function inspectShellSlots(shellPath, slotsDir = null) {
  const html = await readFile(resolve(shellPath), 'utf8');
  const slots = parseSlots(html);
  const resolved = [];
  for (const s of slots) {
    let source = null;
    if (slotsDir) {
      for (const ext of ['svg', 'html', 'json']) {
        const candidate = resolve(slotsDir, `${s.id}.${ext}`);
        if (await exists(candidate)) { source = { kind: ext, path: candidate }; break; }
      }
    }
    resolved.push({ id: s.id, width: s.width, mobileWidth: s.mobileWidth, intent: s.intent, chart: s.chart, source });
  }
  return { shell: resolve(shellPath), slotCount: resolved.length, slots: resolved };
}

export function renderDeckCSS() {
  return `<style data-ig-deck="css">
body.ig-deck-mode { padding-bottom: 58px; }
body.ig-deck-mode:not(.ig-deck-overview) .ig-deck-slide { display: none; }
body.ig-deck-mode:not(.ig-deck-overview) .ig-deck-slide[data-ig-slide-active="true"] {
  display: block;
  min-height: calc(100vh - 96px);
  box-sizing: border-box;
}
body.ig-deck-mode.ig-deck-overview .ig-deck-slide {
  display: block;
  margin-bottom: 24px;
  border-bottom: 1px dashed var(--ig-border);
  padding-bottom: 18px;
}
.ig-deck-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 900;
  background: var(--ig-surface);
  border-top: 1px solid var(--ig-border);
  padding: 8px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font: 600 12px/1 var(--ig-font-mono);
  color: var(--ig-ink);
}
.ig-deck-progress {
  position: absolute;
  left: 0;
  top: 0;
  height: 2px;
  background: var(--ig-accent);
  transition: width 160ms ease;
}
.ig-deck-btn-row { display: inline-flex; align-items: center; gap: 6px; }
.ig-deck-btn {
  appearance: none;
  border: 1px solid var(--ig-border);
  background: var(--ig-canvas);
  color: var(--ig-ink);
  font: 600 11.5px/1 var(--ig-font-body);
  padding: 6px 10px;
  cursor: pointer;
}
.ig-deck-btn:hover { border-color: var(--ig-accent); color: var(--ig-accent); }
.ig-deck-btn:focus-visible { outline: 2px solid var(--ig-accent); outline-offset: 2px; }
@media (max-width: 640px), print {
  body.ig-deck-mode { padding-bottom: 0; }
  body.ig-deck-mode .ig-deck-slide { display: block !important; min-height: auto !important; break-after: page; page-break-after: always; }
  .ig-deck-nav { display: none !important; }
}
@media (prefers-reduced-motion: reduce) {
  .ig-deck-progress { transition: none !important; }
}
</style>`;
}

export function renderDeckRuntimeScript() {
  return `<script data-ig-deck="runtime">
(function(){
  if (window.IgDeck) return;
  function initDeck() {
    var container = document.querySelector('main') || document.body;
    var slides = Array.prototype.slice.call(container.querySelectorAll(':scope > [data-ig-slide], :scope > section, :scope > header'));
    if (!slides.length) return;
    document.body.classList.add('ig-deck-mode');
    slides.forEach(function(el, i){
      el.classList.add('ig-deck-slide');
      el.setAttribute('data-ig-slide-index', String(i));
    });
    var idx = 0;
    var overview = false;

    var nav = document.createElement('nav');
    nav.className = 'ig-deck-nav';
    nav.setAttribute('aria-label', '演示文稿翻页控制');
    nav.innerHTML = '<div class="ig-deck-progress" style="width:0%"></div>' +
      '<span class="ig-deck-counter" data-ig-deck-counter>01 / ' + String(slides.length).padStart(2, '0') + '</span>' +
      '<div class="ig-deck-btn-row">' +
        '<button type="button" class="ig-deck-btn" data-ig-deck-prev>← 上一页</button>' +
        '<button type="button" class="ig-deck-btn" data-ig-deck-next>下一页 →</button>' +
        '<button type="button" class="ig-deck-btn" data-ig-deck-overview>总览 (G)</button>' +
      '</div>';
    document.body.appendChild(nav);

    var prog = nav.querySelector('.ig-deck-progress');
    var counter = nav.querySelector('[data-ig-deck-counter]');

    function render() {
      document.body.classList.toggle('ig-deck-overview', overview);
      slides.forEach(function(el, i){
        if (i === idx) el.setAttribute('data-ig-slide-active', 'true');
        else el.removeAttribute('data-ig-slide-active');
      });
      var pct = slides.length > 1 ? ((idx + 1) / slides.length) * 100 : 100;
      prog.style.width = pct.toFixed(1) + '%';
      counter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    }

    function go(nextIdx) {
      idx = Math.max(0, Math.min(slides.length - 1, Number(nextIdx) || 0));
      overview = false;
      render();
      return idx;
    }

    nav.addEventListener('click', function(ev){
      if (ev.target.closest('[data-ig-deck-prev]')) go(idx - 1);
      else if (ev.target.closest('[data-ig-deck-next]')) go(idx + 1);
      else if (ev.target.closest('[data-ig-deck-overview]')) { overview = !overview; render(); }
    });

    document.addEventListener('keydown', function(ev){
      if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
      if (ev.key === 'ArrowRight' || ev.key === 'PageDown' || ev.key === ' ') { ev.preventDefault(); go(idx + 1); }
      else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); go(idx - 1); }
      else if (ev.key === 'Home') { ev.preventDefault(); go(0); }
      else if (ev.key === 'End') { ev.preventDefault(); go(slides.length - 1); }
      else if (ev.key === 'g' || ev.key === 'G') { overview = !overview; render(); }
    });

    window.IgDeck = {
      go: go,
      next: function(){ return go(idx + 1); },
      prev: function(){ return go(idx - 1); },
      toggleOverview: function(){ overview = !overview; render(); return overview; },
      getState: function(){ return { index: idx, total: slides.length, overview: overview }; }
    };
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDeck);
  else initDeck();
})();
</script>`;
}

export async function assembleReport({
  shellHtml,
  slotsDir,
  themeId = 'ft-editorial',
  layout = 'legacy',
  mode = 'scroll',
  polarity = 'international',
  includeInteract = true,
  data = null,
  includeDataDrawer = false,
  responsiveSlots = false,
  defaultMobileWidth = 360
}) {
  if (!['scroll', 'deck'].includes(mode)) {
    throw new Error(`Unsupported --mode "${mode}". Expected "scroll" or "deck".`);
  }
  let assertionReport = null;
  if (data) {
    assertionReport = evaluateDataAssertions(data);
    if (assertionReport.failed.length) {
      const summary = assertionReport.failed.map((f) => `${f.name} (${f.op}: ${f.detail})`).join('; ');
      throw new Error(`Data conservation assertion(s) failed: ${summary}`);
    }
  }

  let out = data ? interpolateShellData(shellHtml, data) : shellHtml;
  const slots = parseSlots(out);
  const pack = await loadReportThemePack();
  const theme = lookupTheme(pack, themeId);
  if (!theme) {
    throw new Error(`Unknown theme "${themeId}". Available: ${Object.keys(pack.themes).join(', ')}`);
  }
  const themeStyle = renderThemeCSS(theme, { wrapStyleTag: true, polarity, layout });

  const filled = [];
  const missing = [];
  let hasResponsiveSlot = false;

  for (const slot of slots) {
    const svgPath = resolve(slotsDir, `${slot.id}.svg`);
    const htmlPath = resolve(slotsDir, `${slot.id}.html`);
    const jsonPath = resolve(slotsDir, `${slot.id}.json`);

    let fragment = null;
    let sourceKind = null;
    let chartType = slot.chart || null;
    let mobileWidthUsed = null;

    if (await exists(svgPath)) {
      fragment = await readFile(svgPath, 'utf8');
      sourceKind = 'svg';
    } else if (await exists(htmlPath)) {
      fragment = await readFile(htmlPath, 'utf8');
      sourceKind = 'html';
    } else if (await exists(jsonPath)) {
      const rawSpec = JSON.parse(await readFile(jsonPath, 'utf8'));
      const spec = data ? resolveSlotDataRefs(rawSpec, data) : rawSpec;
      const type = spec.type || slot.chart;
      if (!type) throw new Error(`Slot "${slot.id}" JSON spec is missing "type"`);
      const baseId = spec.id || `slot-${slot.id}`;
      const desktopWidth = slot.width || spec.width || null;
      const mergedDesktop = { id: baseId, ...(desktopWidth ? { width: desktopWidth } : {}), ...spec };
      const desktopSvg = renderChart(type, mergedDesktop);

      const wantMobile = Boolean(slot.mobileWidth || (responsiveSlots && (!desktopWidth || desktopWidth > 460)));
      if (wantMobile) {
        mobileWidthUsed = slot.mobileWidth || defaultMobileWidth;
        const mergedMobile = { ...spec, id: `${baseId}-mobile`, width: mobileWidthUsed };
        const mobileSvg = renderChart(type, mergedMobile);
        fragment = `<div class="ig-slot-responsive" data-ig-slot="${escHtml(slot.id)}"><div class="ig-slot-desktop">${desktopSvg}</div><div class="ig-slot-mobile">${mobileSvg}</div></div>`;
        sourceKind = 'json->svg(responsive)';
        hasResponsiveSlot = true;
      } else {
        fragment = desktopSvg;
        sourceKind = 'json->svg';
      }
      chartType = type;
    } else {
      missing.push(slot.id);
      continue;
    }

    out = out.replace(slot.raw, () => fragment);
    filled.push({ id: slot.id, sourceKind, chartType, width: slot.width, ...(mobileWidthUsed ? { mobileWidth: mobileWidthUsed } : {}) });
  }

  if (missing.length) {
    throw new Error(`Missing slot assets in ${resolve(slotsDir)} for: ${missing.join(', ')} (expected <id>.svg, <id>.html, or <id>.json)`);
  }

  // Optional Single-Source Raw Data Drawer (<!-- @data-drawer --> or --data-drawer)
  const hasDrawerMarker = /<!--\s*@data-drawer\s*-->/.test(out);
  const drawerHtml = data && (includeDataDrawer || hasDrawerMarker) ? renderDataDrawerHTML(data) : '';
  if (hasDrawerMarker) {
    out = out.replace(/<!--\s*@data-drawer\s*-->/, () => drawerHtml);
  } else if (drawerHtml) {
    if (/<\/main>/i.test(out)) out = out.replace(/<\/main>/i, () => `${drawerHtml}\n</main>`);
    else if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, () => `${drawerHtml}\n</body>`);
    else out += `\n${drawerHtml}`;
  }

  // Inject the Visual World, its selected layout CSS, and Interaction CSS as the base layer
  // (before author <style> tags unless <!-- @theme --> specifies an exact slot).
  const responsiveFallbackCss = !includeInteract && hasResponsiveSlot
    ? '<style data-ig-responsive-slots="true">.ig-slot-responsive .ig-slot-mobile{display:none}.ig-slot-responsive .ig-slot-desktop{display:block}@media (max-width:640px){.ig-slot-responsive .ig-slot-desktop{display:none}.ig-slot-responsive .ig-slot-mobile{display:block}}</style>'
    : '';
  const deckCss = mode === 'deck' ? renderDeckCSS() : '';
  const interactCss = includeInteract ? renderInteractionCSS({ wrapStyleTag: true }) : responsiveFallbackCss;
  const headInject = [themeStyle, interactCss, deckCss].filter(Boolean).join('\n');
  if (/<!--\s*@theme\s*-->/.test(out)) {
    out = out.replace(/<!--\s*@theme\s*-->/, () => headInject);
  } else if (/<head\b[^>]*>[\s\S]*?<style\b/i.test(out)) {
    out = out.replace(/(<head\b[^>]*>[\s\S]*?)(<style\b)/i, (_, headPrefix, styleOpen) => `${headPrefix}${headInject}\n${styleOpen}`);
  } else if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, () => `${headInject}\n</head>`);
  } else {
    out = `${headInject}\n${out}`;
  }

  // Inject Interaction + IgStateBus runtime script (and optional Deck runtime)
  const runtimeParts = [];
  if (includeInteract) {
    runtimeParts.push(`${renderInteractionRuntimeScript({ wrapScriptTag: true })}\n<script>if(window.IgInteract){window.IgInteract.init(document.body);}</script>`);
  }
  if (mode === 'deck') {
    runtimeParts.push(renderDeckRuntimeScript());
  }
  if (runtimeParts.length) {
    const runtime = runtimeParts.join('\n');
    if (/<!--\s*@interact\s*-->/.test(out)) {
      out = out.replace(/<!--\s*@interact\s*-->/, () => runtime);
    } else if (/<\/body>/i.test(out)) {
      out = out.replace(/<\/body>/i, () => `${runtime}\n</body>`);
    } else {
      out += `\n${runtime}`;
    }
  }

  return {
    html: out,
    theme: theme.id,
    layout,
    mode,
    polarity,
    slotCount: filled.length,
    slots: filled,
    assertions: assertionReport,
    hasDataDrawer: Boolean(drawerHtml)
  };
}

function parseArgs(argv) {
  const opts = {
    shell: null,
    slots: null,
    out: null,
    inspect: null,
    theme: null,
    mode: 'scroll',
    polarity: 'international',
    noInteract: false,
    data: null,
    dataDrawer: false,
    responsiveSlots: false,
    mobileWidth: 360,
    help: false
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--no-interact') { opts.noInteract = true; continue; }
    if (a === '--data-drawer') { opts.dataDrawer = true; continue; }
    if (a === '--responsive-slots') { opts.responsiveSlots = true; continue; }
    if (a === '--mobile-width' && argv[i + 1]) { opts.mobileWidth = Number(argv[++i]); continue; }
    if (a === '--data' && argv[i + 1]) { opts.data = resolve(argv[++i]); continue; }
    if (a === '--inspect' && argv[i + 1]) { opts.inspect = resolve(argv[++i]); continue; }
    if (a === '--shell' && argv[i + 1]) { opts.shell = resolve(argv[++i]); continue; }
    if (a === '--slots' && argv[i + 1]) { opts.slots = resolve(argv[++i]); continue; }
    if (a === '--theme' && argv[i + 1]) { opts.theme = argv[++i]; continue; }
    if (a === '--layout') {
      if (!argv[i + 1] || argv[i + 1].startsWith('-')) throw new Error('--layout requires a report layout ID');
      opts.layout = argv[++i]; continue;
    }
    if (a === '--mode' && argv[i + 1]) { opts.mode = argv[++i]; continue; }
    if (a === '--polarity' && argv[i + 1]) { opts.polarity = argv[++i]; continue; }
    if (a === '--out' && argv[i + 1]) { opts.out = resolve(argv[++i]); continue; }
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.inspect && (!opts.shell || !opts.slots || !opts.theme))) {
    console.log(`Usage:
  node scripts/assemble-report.mjs --inspect <shell.html> [--slots <dir>]
  node scripts/assemble-report.mjs --shell <shell.html> --slots <dir> --theme <world-id> [--layout <id>] [--mode scroll|deck] [--polarity international|cn-market] [--data <data.json>] [--data-drawer] [--responsive-slots] [--mobile-width 360] [--no-interact] --out <report.html>

Use --layout custom for shell-authored CSS or run \`node scripts/theme-pack.mjs --list-layouts\` for options. Omitting --layout preserves legacy layout CSS. Pass --data <data.json> for single-source {{metric}} interpolation and build-time conservation assertions; pass --responsive-slots to emit desktop + 360px mobile chart SVGs.`);
    process.exit(opts.help ? 0 : 1);
  }
  if (opts.inspect) {
    console.log(JSON.stringify(await inspectShellSlots(opts.inspect, opts.slots), null, 2));
    process.exit(0);
  }
  const shellHtml = await readFile(opts.shell, 'utf8');
  const dataObj = opts.data ? JSON.parse(await readFile(opts.data, 'utf8')) : null;
  const res = await assembleReport({
    shellHtml,
    slotsDir: opts.slots,
    themeId: opts.theme,
    layout: opts.layout,
    mode: opts.mode,
    polarity: opts.polarity,
    includeInteract: !opts.noInteract,
    data: dataObj,
    includeDataDrawer: opts.dataDrawer,
    responsiveSlots: opts.responsiveSlots,
    defaultMobileWidth: opts.mobileWidth
  });
  if (opts.out) {
    await mkdir(dirname(opts.out), { recursive: true });
    await writeFile(opts.out, res.html, 'utf8');
    console.log(JSON.stringify({
      ok: true,
      out: opts.out,
      theme: res.theme,
      layout: res.layout,
      polarity: res.polarity,
      slots: res.slots,
      assertions: res.assertions ? { total: res.assertions.total, passed: res.assertions.passed } : null,
      hasDataDrawer: res.hasDataDrawer
    }, null, 2));
  } else {
    console.log(res.html);
  }
}
