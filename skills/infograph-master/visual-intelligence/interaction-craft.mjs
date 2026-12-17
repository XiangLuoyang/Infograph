// Route A1 Interaction Craft Kit — operationalizes interaction-grammar.json (link, focus,
// drill-down, compare, simulate, restore), disclosure-patterns.json, and contextual-focus.md
// into zero-dependency browser CSS + runtime primitives inheriting all 10 Iconic Visual Worlds.
// V2.1: Adds IgStateBus cross-modal state synchronization across M1 charts, M2 flowcharts,
// M3 metaphor parts, M4 dynamic scenes, and M5 evidence tables.

export const INTERACTION_PATTERNS = {
  'synced-crosshair': {
    verb: 'link',
    disclosure: 'contrast-reveal',
    summary: 'Hovering any time index renders synchronized vertical hairlines and a rich floating readout across all sibling charts sharing data-ig-sync-group.'
  },
  'linked-brushing': {
    verb: 'focus',
    disclosure: 'contextual-reveal',
    summary: 'Hovering or clicking any data-ig-entity highlights matching marks across all charts/tables and dims non-focal peers (opacity: 0.22) without altering factual scope.'
  },
  'entity-inspector': {
    verb: 'drill-down',
    disclosure: 'contextual-reveal',
    summary: 'Clicking any entity opens an inline or side diagnostic drawer (micro-trend, benchmark gap, action) reversible via Escape or clear button.'
  },
  'scenario-presets': {
    verb: 'compare',
    disclosure: 'contrast-reveal',
    summary: 'One-click scenario preset pills (Baseline / Steady / Aggressive) paired with live +Delta badges vs baseline so readers explore levers without blind slider dragging.'
  },
  'segmented-view': {
    verb: 'manipulate',
    disclosure: 'question-answer',
    summary: 'In-place segmented toggles (Amount / Share / Deviation or Sort by Scale / Growth) answering adjacent follow-up questions in one visual footprint.'
  },
  'world-controls': {
    verb: 'simulate',
    disclosure: 'persistent-scene',
    summary: 'Custom Visual-World-styled hairline range sliders, machined thumbs, and editorial chips replacing ugly native browser blue sliders and form boxes.'
  },
  'cross-modal-bus': {
    verb: 'link',
    disclosure: 'persistent-scene',
    summary: 'Unified IgStateBus ({ entityId, timeIndex, scenarioId }) synchronizing M1 charts, M2 ProcessIR flowchart nodes, M3 cutaway parts, M4 __SCENE_API__ beats/scenarios, and M5 ledger tables.'
  }
};

export function renderInteractionCSS({ wrapStyleTag = false } = {}) {
  const css = `/* Infograph Interaction Craft Kit — World-Aware Controls, Linked Brushing, Cross-Modal Bus, Synced Crosshair & Inspector */
.ig-entity-item, .fc-node[data-node-id], [data-ig-part] { transition: opacity 150ms ease, filter 150ms ease; }
[data-ig-dim="true"] { opacity: 0.22 !important; }
[data-ig-active="true"] { opacity: 1 !important; }
.fc-node[data-node-id], [data-ig-part] { cursor: pointer; }
.fc-node[data-ig-active="true"], [data-ig-part][data-ig-active="true"] { filter: drop-shadow(0 0 0.5px var(--ig-accent)) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.14)); }
tr[data-ig-entity] { cursor: pointer; transition: background-color 140ms ease, opacity 150ms ease; }
tr[data-ig-entity][data-ig-active="true"] { background: var(--ig-subtle) !important; }
.ig-hit { cursor: crosshair; }

/* Dual-Width Responsive Chart Slots (re-laid out for mobile instead of tiny downscaled SVG) */
.ig-slot-responsive .ig-slot-mobile { display: none; }
.ig-slot-responsive .ig-slot-desktop { display: block; }
@media (max-width: 640px) {
  .ig-slot-responsive .ig-slot-desktop { display: none; }
  .ig-slot-responsive .ig-slot-mobile { display: block; }
}

/* Single-Source Raw Data Drawer & Offline CSV Export */
.ig-data-drawer {
  margin: 18px 0 8px;
  border: 1px solid var(--ig-border);
  background: var(--ig-surface);
  border-radius: var(--ig-radius, 0px);
}
.ig-data-drawer > summary {
  cursor: pointer;
  padding: 10px 14px;
  font: 600 12.5px/1.3 var(--ig-font-body);
  color: var(--ig-ink);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  list-style: none;
}
.ig-data-drawer > summary::-webkit-details-marker { display: none; }
.ig-data-drawer-body { padding: 0 14px 14px; border-top: 1px solid var(--ig-border); }
.ig-data-table-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 12px 0 6px; flex-wrap: wrap; }
.ig-data-table-title { font: 700 12px/1.3 var(--ig-font-body); color: var(--ig-ink); }
.ig-csv-btn {
  appearance: none;
  border: 1px solid var(--ig-border);
  background: var(--ig-canvas);
  color: var(--ig-ink);
  font: 600 11px/1 var(--ig-font-mono);
  padding: 5px 9px;
  cursor: pointer;
}
.ig-csv-btn:hover { border-color: var(--ig-accent); color: var(--ig-accent); }
.ig-csv-btn:focus-visible { outline: 2px solid var(--ig-accent); outline-offset: 2px; }
.ig-data-table-wrap { overflow-x: auto; }
.ig-data-table { width: 100%; border-collapse: collapse; font-size: 12px; font-variant-numeric: tabular-nums; }
.ig-data-table th, .ig-data-table td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--ig-border); }
.ig-data-table th { color: var(--ig-muted); font-weight: 600; font-size: 11px; }

/* Custom Visual-World Range Slider (bans ugly browser-default blue range inputs) */
.ig-slider-row { display: flex; flex-direction: column; gap: 6px; }
.ig-slider-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.ig-slider-label { font-size: 11.5px; color: var(--ig-muted); font-weight: 600; }
.ig-slider-val { font-family: var(--ig-font-mono); font-size: 13px; font-weight: 700; color: var(--ig-ink); font-variant-numeric: tabular-nums; }
.ig-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 22px;
  background: transparent;
  cursor: pointer;
  margin: 0;
}
.ig-range::-webkit-slider-runnable-track {
  height: 3px;
  background: var(--ig-border);
  border-radius: 0;
}
.ig-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  margin-top: -5.5px;
  background: var(--ig-ink);
  border: 2px solid var(--ig-canvas);
  box-shadow: 0 0 0 1px var(--ig-ink);
  border-radius: var(--ig-radius, 0px);
  transition: transform 120ms ease, background-color 120ms ease;
}
.ig-range:hover::-webkit-slider-thumb { background: var(--ig-accent); box-shadow: 0 0 0 1px var(--ig-accent); transform: scale(1.1); }
.ig-range:focus-visible { outline: 2px solid var(--ig-accent); outline-offset: 2px; }
.ig-range::-moz-range-track { height: 3px; background: var(--ig-border); border: none; }
.ig-range::-moz-range-thumb { width: 14px; height: 14px; background: var(--ig-ink); border: 2px solid var(--ig-canvas); border-radius: var(--ig-radius, 0px); }

/* Segmented Switch & Scenario Preset Bar */
.ig-seg { display: inline-flex; border: 1px solid var(--ig-border); background: var(--ig-surface); }
.ig-seg button {
  appearance: none;
  border: 0;
  border-right: 1px solid var(--ig-border);
  background: transparent;
  color: var(--ig-muted);
  font: 600 11.5px/1 var(--ig-font-body);
  padding: 7px 11px;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.ig-seg button:last-child { border-right: 0; }
.ig-seg button[aria-pressed="true"], .ig-seg button.is-active {
  background: var(--ig-ink);
  color: var(--ig-canvas);
}
.ig-seg button:focus-visible, .ig-preset:focus-visible { outline: 2px solid var(--ig-accent); outline-offset: 2px; }

.ig-preset-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.ig-preset {
  appearance: none;
  border: 1px solid var(--ig-border);
  background: var(--ig-surface);
  color: var(--ig-ink);
  font: 600 11.5px/1 var(--ig-font-body);
  padding: 6px 10px;
  cursor: pointer;
}
.ig-preset[aria-pressed="true"], .ig-preset.is-active {
  background: var(--ig-accent);
  color: var(--ig-on-accent);
  border-color: var(--ig-accent);
}
.ig-delta-pill {
  display: inline-block;
  font-family: var(--ig-font-mono);
  font-size: 11px;
  font-weight: 700;
  padding: 1px 6px;
  background: var(--ig-surface);
  border: 1px solid var(--ig-border);
  color: var(--ig-ink);
  margin-left: 6px;
  vertical-align: middle;
  font-variant-numeric: tabular-nums;
}
.ig-delta-pill.is-up { color: var(--ig-up); }
.ig-delta-pill.is-down { color: var(--ig-down); }

/* Floating High-Contrast Tooltip */
.ig-tooltip {
  position: fixed;
  z-index: 999;
  pointer-events: none;
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 110ms ease, transform 110ms ease;
  background: var(--ig-ink);
  color: var(--ig-canvas);
  padding: 8px 11px;
  max-width: 280px;
  font-size: 11.5px;
  line-height: 1.45;
  border-left: 3px solid var(--ig-accent);
}
.ig-tooltip.is-open { opacity: 0.96; transform: translateY(0); }
.ig-tooltip-label { font-family: var(--ig-font-mono); font-size: 10px; letter-spacing: 0.06em; opacity: 0.78; text-transform: uppercase; }
.ig-tooltip-val { font-weight: 700; font-size: 12.5px; margin: 2px 0; font-variant-numeric: tabular-nums; }
.ig-tooltip-detail { font-size: 11px; opacity: 0.86; }

/* Inline Contextual Entity Inspector Drawer */
.ig-inspector {
  border-top: 2px solid var(--ig-ink);
  border-bottom: 1px solid var(--ig-border);
  background: var(--ig-surface);
  padding: 12px 16px;
  margin: 12px 0 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.ig-inspector[hidden] { display: none; }
.ig-inspector-title { font-family: var(--ig-font-display); font-size: 15px; font-weight: 700; color: var(--ig-ink); }
.ig-inspector-meta { font-size: 12px; color: var(--ig-muted); margin-top: 2px; }
@media (prefers-reduced-motion: reduce) {
  .ig-entity-item, .fc-node[data-node-id], [data-ig-part], .ig-tooltip, .ig-range::-webkit-slider-thumb { transition: none !important; }
}`;
  return wrapStyleTag ? `<style data-ig-interact="craft">\n${css}\n</style>` : css;
}

export function renderInteractionRuntimeScript({ wrapScriptTag = false } = {}) {
  const js = `(function(){
  if (window.IgInteract && window.IgStateBus) return;

  // Unified Cross-Modal State Bus (M1 charts <-> M2 flowcharts <-> M3 cutaway parts <-> M4 __SCENE_API__ <-> M5 tables)
  function createStateBus() {
    var state = { entityId: null, timeIndex: null, scenarioId: null, source: null };
    var listeners = [];
    function getState() {
      return {
        entityId: state.entityId,
        timeIndex: state.timeIndex,
        scenarioId: state.scenarioId,
        source: state.source
      };
    }
    function subscribe(fn) {
      if (typeof fn !== 'function') return function(){};
      listeners.push(fn);
      return function() {
        var idx = listeners.indexOf(fn);
        if (idx >= 0) listeners.splice(idx, 1);
      };
    }
    function emit(patch, source) {
      patch = patch || {};
      var next = {
        entityId: Object.prototype.hasOwnProperty.call(patch, 'entityId') ? patch.entityId : state.entityId,
        timeIndex: Object.prototype.hasOwnProperty.call(patch, 'timeIndex') ? patch.timeIndex : state.timeIndex,
        scenarioId: Object.prototype.hasOwnProperty.call(patch, 'scenarioId') ? patch.scenarioId : state.scenarioId,
        source: source || patch.source || null
      };
      state = next;
      var snap = getState();
      listeners.slice().forEach(function(fn){
        try { fn(snap); } catch (e) {}
      });
      try {
        window.dispatchEvent(new CustomEvent('ig:state', { detail: snap }));
      } catch (e) {}
      return snap;
    }
    function reset(source) {
      return emit({ entityId: null, timeIndex: null, scenarioId: null }, source || 'reset');
    }
    return { getState: getState, subscribe: subscribe, emit: emit, reset: reset };
  }

  var bus = window.IgStateBus || createStateBus();
  window.IgStateBus = bus;

  function entityKeyOf(el) {
    if (!el || !el.getAttribute) return null;
    return el.getAttribute('data-ig-entity') || el.getAttribute('data-node-id') || el.getAttribute('data-ig-part') || null;
  }

  function init(root, opts) {
    root = root || document;
    opts = opts || {};
    var tip = document.querySelector('.ig-tooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'ig-tooltip';
      tip.setAttribute('role', 'status');
      tip.innerHTML = '<div class="ig-tooltip-label"></div><div class="ig-tooltip-val"></div><div class="ig-tooltip-detail"></div>';
      document.body.appendChild(tip);
    }
    var tipLabel = tip.querySelector('.ig-tooltip-label');
    var tipVal = tip.querySelector('.ig-tooltip-val');
    var tipDetail = tip.querySelector('.ig-tooltip-detail');
    var pinnedEntity = null;

    function showTip(ev, label, val, detail) {
      tipLabel.textContent = label || '';
      tipVal.textContent = val || '';
      tipDetail.textContent = detail || '';
      tipDetail.style.display = detail ? 'block' : 'none';
      tip.classList.add('is-open');
      var pad = 14;
      var tw = tip.offsetWidth || 220;
      var th = tip.offsetHeight || 64;
      var x = ev.clientX + pad;
      var y = ev.clientY + pad;
      if (x + tw > window.innerWidth - 10) x = Math.max(10, ev.clientX - tw - pad);
      if (y + th > window.innerHeight - 10) y = Math.max(10, ev.clientY - th - pad);
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    }
    function hideTip() { tip.classList.remove('is-open'); }

    // 1. Synced Crosshair across sibling charts sharing data-ig-sync-group
    function setSyncIndex(group, idx) {
      var selector = group ? 'svg[data-ig-sync-group="' + group + '"]' : 'svg[data-ig-sync-group]';
      root.querySelectorAll(selector).forEach(function(svg){
        var line = svg.querySelector('.ig-crosshair');
        if (!line) return;
        if (idx === null || idx === undefined) {
          line.setAttribute('opacity', '0');
          return;
        }
        var hit = svg.querySelector('.ig-hit[data-ig-index="' + idx + '"]');
        if (hit) {
          var cx = hit.getAttribute('data-ig-cx');
          line.setAttribute('x1', cx);
          line.setAttribute('x2', cx);
          line.setAttribute('opacity', '0.72');
        }
      });
    }

    // 2. Cross-Modal Linked Brushing & Contextual Spotlight across M1 ([data-ig-entity]), M2 (.fc-node[data-node-id]), M3 ([data-ig-part]), and M5 (tr[data-ig-entity])
    function applyEntitySpotlight(entityId) {
      var nodes = root.querySelectorAll('[data-ig-entity], .fc-node[data-node-id], [data-ig-part]');
      nodes.forEach(function(el){
        if (!entityId) {
          el.removeAttribute('data-ig-dim');
          el.removeAttribute('data-ig-active');
        } else {
          var key = entityKeyOf(el);
          var match = key === entityId;
          el.setAttribute('data-ig-dim', match ? 'false' : 'true');
          el.setAttribute('data-ig-active', match ? 'true' : 'false');
        }
      });
    }

    function updateInspectorDrawer(entityId, meta) {
      var drawer = root.querySelector('[data-ig-inspector]');
      if (!drawer) return;
      if (!entityId) {
        drawer.setAttribute('hidden', '');
        return;
      }
      var titleEl = drawer.querySelector('[data-ig-inspector-title]');
      var metaEl = drawer.querySelector('[data-ig-inspector-meta]');
      if (titleEl) titleEl.textContent = (meta && meta.label) || entityId;
      if (metaEl) metaEl.textContent = [meta && meta.value, meta && meta.detail].filter(Boolean).join(' · ');
      drawer.removeAttribute('hidden');
    }

    function applyScenarioButtons(scenarioId) {
      if (scenarioId === null || scenarioId === undefined) return;
      root.querySelectorAll('[data-ig-scenario]').forEach(function(btn){
        var active = btn.getAttribute('data-ig-scenario') === String(scenarioId);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.classList.toggle('is-active', active);
      });
    }

    function bridgeM4Scene(st) {
      var api = window.__SCENE_API__;
      if (!api) return;
      if (st.timeIndex !== null && st.timeIndex !== undefined && typeof api.setBeat === 'function') {
        var n = Number(st.timeIndex);
        if (isFinite(n)) api.setBeat(n);
      }
      if (st.scenarioId !== null && st.scenarioId !== undefined && typeof api.setScenario === 'function') {
        api.setScenario(st.scenarioId);
      }
    }

    // Subscribe DOM & M4 bridge to IgStateBus so external callers (IgStateBus.emit) drive all modalities too
    bus.subscribe(function(st){
      applyEntitySpotlight(st.entityId);
      if (st.timeIndex !== null && st.timeIndex !== undefined) setSyncIndex(null, st.timeIndex);
      applyScenarioButtons(st.scenarioId);
      bridgeM4Scene(st);
    });

    function clearPin() {
      pinnedEntity = null;
      bus.emit({ entityId: null }, 'clear');
      updateInspectorDrawer(null, null);
      if (typeof opts.onInspect === 'function') opts.onInspect(null, null);
    }

    root.addEventListener('pointermove', function(ev){
      var hit = ev.target && ev.target.closest ? ev.target.closest('.ig-hit[data-ig-index]') : null;
      if (hit) {
        var svg = hit.closest('svg');
        var grp = svg ? svg.getAttribute('data-ig-sync-group') : '';
        var idx = hit.getAttribute('data-ig-index');
        setSyncIndex(grp, idx);
        showTip(ev, hit.getAttribute('data-ig-label'), hit.getAttribute('data-ig-value'), hit.getAttribute('data-ig-detail'));
        return;
      }
      var ent = ev.target && ev.target.closest ? ev.target.closest('[data-ig-entity], .fc-node[data-node-id], [data-ig-part]') : null;
      if (ent) {
        var eid = entityKeyOf(ent);
        if (!pinnedEntity) applyEntitySpotlight(eid);
        if (ent.getAttribute('data-ig-value')) {
          showTip(ev, ent.getAttribute('data-ig-label') || eid, ent.getAttribute('data-ig-value'), ent.getAttribute('data-ig-detail'));
        }
        return;
      }
      hideTip();
    });

    root.addEventListener('pointerleave', function(){
      hideTip();
      root.querySelectorAll('svg[data-ig-sync-group]').forEach(function(svg){
        var line = svg.querySelector('.ig-crosshair');
        if (line) line.setAttribute('opacity', '0');
      });
      if (!pinnedEntity) applyEntitySpotlight(bus.getState().entityId);
    }, true);

    root.addEventListener('click', function(ev){
      var csvBtn = ev.target && ev.target.closest ? ev.target.closest('[data-ig-csv-table]') : null;
      if (csvBtn) {
        var tableId = csvBtn.getAttribute('data-ig-csv-table');
        var tbl = root.querySelector('table[data-ig-table-id="' + tableId + '"]');
        if (tbl) {
          var rows = Array.prototype.slice.call(tbl.querySelectorAll('tr')).map(function(tr){
            return Array.prototype.slice.call(tr.children).map(function(cell){
              var v = (cell.textContent || '').trim().replace(/"/g, '""');
              return /[",\\n]/.test(v) ? '"' + v + '"' : v;
            }).join(',');
          }).join('\\n');
          var blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = tableId + '.csv';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
        }
        return;
      }

      var clearBtn = ev.target && ev.target.closest ? ev.target.closest('[data-ig-clear-inspect]') : null;
      if (clearBtn) { clearPin(); return; }

      var scenBtn = ev.target && ev.target.closest ? ev.target.closest('[data-ig-scenario]') : null;
      if (scenBtn) {
        var sid = scenBtn.getAttribute('data-ig-scenario');
        bus.emit({ scenarioId: sid }, 'scenario-click');
        return;
      }

      var beatEl = ev.target && ev.target.closest ? ev.target.closest('[data-ig-beat]') : null;
      var ent = ev.target && ev.target.closest ? ev.target.closest('[data-ig-entity], .fc-node[data-node-id], [data-ig-part]') : null;
      if (ent || beatEl) {
        var target = ent || beatEl;
        var eid = ent ? entityKeyOf(ent) : bus.getState().entityId;
        var beatAttr = target.getAttribute('data-ig-beat');
        var patch = {};
        if (beatAttr !== null && beatAttr !== '') patch.timeIndex = Number(beatAttr);
        if (ent && pinnedEntity === eid && beatAttr === null) {
          clearPin();
          return;
        }
        if (ent) {
          pinnedEntity = eid;
          patch.entityId = eid;
        }
        bus.emit(patch, 'click');
        var meta = {
          label: target.getAttribute('data-ig-label') || eid || '',
          value: target.getAttribute('data-ig-value') || '',
          detail: target.getAttribute('data-ig-detail') || ''
        };
        if (ent) updateInspectorDrawer(eid, meta);
        if (ent && typeof opts.onInspect === 'function') opts.onInspect(eid, meta);
      }
    });

    document.addEventListener('keydown', function(ev){
      if (ev.key === 'Escape' && (pinnedEntity || bus.getState().entityId)) clearPin();
    });

    return {
      bus: bus,
      highlight: applyEntitySpotlight,
      pin: function(id){ pinnedEntity = id; bus.emit({ entityId: id }, 'pin'); },
      clear: clearPin,
      sync: setSyncIndex
    };
  }
  window.IgInteract = { init: init, bus: bus };
})();`;
  return wrapScriptTag ? `<script data-ig-interact="runtime">\n${js}\n</script>` : js;
}
