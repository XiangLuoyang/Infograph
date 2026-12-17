// Reusable Zero-Dependency Offline Interactive 3D Exploded Assembly Renderer (Route A4 / SCMP Cutaway)
// Pure HTML5 <canvas> 3D projection + Painter's depth-sorted Lambert shading + live explode slider + BOM click inspector.
// Accepts any custom assembly spec or ships a default precision Solid-State Battery / Sensor Module assembly.

const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

export const DEFAULT_EXPLODED_3D_SPEC = {
  title: '精密固态电池模组 · 3D 交互爆炸装配图',
  subtitle: '拖拽画布 360° 旋转 · 拖动爆炸滑块实时拉散/合拢零件 · 点击任意零件或右侧 BOM 查看工程规格',
  kicker: 'ROUTE A4 · INTERACTIVE 3D EXPLODED ASSEMBLY (ZERO-CDN)',
  defaultExplode: 0.62,
  parts: [
    {
      id: 'top-cover', code: '01', name: '阳极氧化铝上盖', shape: 'box',
      w: 156, h: 12, d: 112, y: 66, explodeY: 92, color: '#3b5978',
      material: '6061-T6 铝合金', mass: '42g', cost: '¥28', tol: '±0.05mm',
      note: 'IP67 激光焊接密封上盖，集成泄压防爆阀。'
    },
    {
      id: 'bms-pcb', code: '02', name: 'BMS 传感与均衡主板', shape: 'box',
      w: 136, h: 7, d: 94, y: 48, explodeY: 56, color: '#0d7680',
      material: 'FR-4 6层沉金板', mass: '24g', cost: '¥145', tol: '±0.08mm',
      note: '实时采样 12 路电芯电压与 4 点 NTC 温度，主动均衡电流 2A。'
    },
    {
      id: 'thermal-pad', code: '03', name: '相变导热硅胶垫', shape: 'box',
      w: 142, h: 5, d: 98, y: 36, explodeY: 26, color: '#9a5f14',
      material: '高导热硅胶 6W/m·K', mass: '18g', cost: '¥16', tol: '±0.10mm',
      note: '消除 BMS 与电芯顶面接触热阻，抑制局部热点。'
    },
    {
      id: 'cell-core', code: '04', name: '固态叠片电芯阵列 (×4)', shape: 'cells',
      w: 144, h: 36, d: 100, y: 8, explodeY: 0, color: '#28594f',
      material: '氧化物固态电解质', mass: '310g', cost: '¥620', tol: '±0.12mm',
      note: '核心储能单元，能量密度 380 Wh/kg，针刺无热失控。'
    },
    {
      id: 'cooling-plate', code: '05', name: '微通道液冷均温板', shape: 'box',
      w: 150, h: 10, d: 106, y: -22, explodeY: -44, color: '#326295',
      material: '钎焊铝微通道板', mass: '68g', cost: '¥94', tol: '±0.06mm',
      note: '双回路蛇形流道，满载快充温差控制在 ≤ 2.4°C。'
    },
    {
      id: 'base-chassis', code: '06', name: '高强压铸底壳框架', shape: 'box',
      w: 162, h: 16, d: 118, y: -42, explodeY: -86, color: '#4a5560',
      material: 'ADC12 压铸铝', mass: '112g', cost: '¥52', tol: '±0.08mm',
      note: '底部抗冲击防护与整机安装定位基准面。'
    }
  ]
};

export function renderExploded3DDocument(specInput = {}, { themeStyleTag = '', interactCss = '' } = {}) {
  const spec = { ...DEFAULT_EXPLODED_3D_SPEC, ...specInput };
  const parts = Array.isArray(spec.parts) && spec.parts.length ? spec.parts : DEFAULT_EXPLODED_3D_SPEC.parts;
  const safeSpecJson = JSON.stringify({ ...spec, parts }).replace(/<\/script/gi, '<\\/script');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(spec.title)}</title>
${themeStyleTag}
${interactCss}
<style>
  html, body { margin: 0; padding: 0; background: var(--ig-canvas, #f7f4ee); color: var(--ig-ink, #1e2421); font-family: var(--ig-font-body, -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif); }
  .ex-shell { max-width: 1120px; margin: 0 auto; padding: 14px 18px 20px; }
  .ex-shell a { color: var(--ig-accent, #0F5499); text-decoration: none; border-bottom: 1px solid color-mix(in srgb, var(--ig-accent, #0F5499) 45%, transparent); font-size: 12px; font-weight: 600; }
  .ex-shell a:hover { border-bottom-color: currentColor; }
  .ex-head { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 10px; border-bottom: 1.5px solid var(--ig-ink, #1e2421); padding-bottom: 10px; margin-bottom: 12px; }
  .ex-kicker { font-family: var(--ig-font-mono, monospace); font-size: 11px; letter-spacing: 0.08em; color: var(--ig-muted, #555e59); font-weight: 700; }
  .ex-title { margin: 2px 0 0; font-size: 20px; line-height: 1.2; font-family: var(--ig-font-display, Georgia, serif); }
  .ex-sub { margin: 3px 0 0; font-size: 12px; color: var(--ig-muted, #555e59); }
  .ex-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; background: var(--ig-surface, #fffdf8); border: 1px solid var(--ig-border, #d6cfc0); border-radius: var(--ig-radius, 4px); margin-bottom: 12px; }
  .ex-slider-box { display: flex; align-items: center; gap: 10px; min-width: 240px; flex: 1; }
  .ex-slider-box label { font-size: 12px; font-weight: 700; white-space: nowrap; }
  .ex-slider-box input[type=range] { flex: 1; accent-color: var(--ig-accent, #0F5499); }
  .ex-val { font-family: var(--ig-font-mono, monospace); font-size: 12px; font-weight: 700; min-width: 44px; text-align: right; font-variant-numeric: tabular-nums; }
  .ex-presets { display: flex; flex-wrap: wrap; gap: 6px; }
  .ex-btn { border: 1px solid var(--ig-border, #d6cfc0); background: var(--ig-canvas, #f7f4ee); color: var(--ig-ink, #1e2421); font-size: 11.5px; font-weight: 600; padding: 5px 10px; border-radius: 3px; cursor: pointer; }
  .ex-btn[aria-pressed="true"] { background: var(--ig-accent, #0F5499); color: var(--ig-on-accent, #ffffff); border-color: var(--ig-accent, #0F5499); }
  .ex-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(260px, 0.85fr); gap: 14px; align-items: start; }
  .ex-stage-wrap { position: relative; background: var(--ig-surface, #fffdf8); border: 1px solid var(--ig-border, #d6cfc0); border-radius: var(--ig-radius, 4px); overflow: hidden; }
  canvas#ex-canvas { width: 100%; height: 470px; display: block; cursor: grab; touch-action: none; }
  canvas#ex-canvas:active { cursor: grabbing; }
  .ex-hint { position: absolute; left: 12px; bottom: 10px; font-family: var(--ig-font-mono, monospace); font-size: 10.5px; color: var(--ig-muted, #555e59); background: color-mix(in srgb, var(--ig-surface, #fffdf8) 86%, transparent); padding: 3px 7px; border-radius: 3px; pointer-events: none; }
  .ex-callouts-layer { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
  .ex-callout-pin { position: absolute; transform: translate(-50%, -120%); pointer-events: auto; background: var(--ig-surface, #fffdf8); color: var(--ig-ink, #1e2421); border: 1px solid var(--ig-ink, #1e2421); padding: 2px 7px; font: 700 11px/1.3 var(--ig-font-mono, monospace); border-radius: 2px; cursor: pointer; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,0.12); }
  .ex-callout-pin[data-ig-active="true"] { background: var(--ig-accent, #0F5499); color: var(--ig-on-accent, #ffffff); border-color: var(--ig-accent, #0F5499); }
  .ex-glb-badge { position: absolute; right: 12px; top: 10px; font-family: var(--ig-font-mono, monospace); font-size: 10.5px; padding: 3px 7px; background: var(--ig-surface, #fffdf8); border: 1px solid var(--ig-border, #d6cfc0); color: var(--ig-muted, #555e59); }
  .ex-bom { background: var(--ig-surface, #fffdf8); border: 1px solid var(--ig-border, #d6cfc0); border-radius: var(--ig-radius, 4px); padding: 10px 12px; }
  .ex-bom-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--ig-border, #d6cfc0); padding-bottom: 7px; margin-bottom: 8px; font-size: 12px; font-weight: 700; }
  .ex-bom-list { display: flex; flex-direction: column; gap: 6px; }
  .ex-part-row { display: flex; align-items: center; gap: 8px; padding: 7px 8px; border: 1px solid var(--ig-border, #d6cfc0); border-radius: 3px; cursor: pointer; background: transparent; text-align: left; width: 100%; color: inherit; }
  .ex-part-row[aria-selected="true"] { border-color: var(--ig-accent, #0F5499); background: color-mix(in srgb, var(--ig-accent, #0F5499) 10%, var(--ig-surface, #fffdf8)); }
  .ex-badge { font-family: var(--ig-font-mono, monospace); font-size: 11px; font-weight: 700; color: #ffffff; padding: 2px 6px; border-radius: 3px; }
  .ex-part-name { font-size: 12px; font-weight: 600; flex: 1; }
  .ex-part-cost { font-family: var(--ig-font-mono, monospace); font-size: 11px; color: var(--ig-muted, #555e59); font-variant-numeric: tabular-nums; }
  .ex-detail { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--ig-border, #d6cfc0); font-size: 12px; line-height: 1.5; }
  .ex-kv { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin: 6px 0; font-family: var(--ig-font-mono, monospace); font-size: 11px; }
  .ex-kv div { background: var(--ig-subtle, #ebe6da); padding: 4px 6px; border-radius: 3px; }
  @media (max-width: 820px) {
    .ex-grid { grid-template-columns: 1fr; }
    canvas#ex-canvas { height: 340px; }
  }
</style>
</head>
<body>
<div class="ex-shell" id="ex-root">
  <header class="ex-head">
    <div>
      <div class="ex-kicker">${esc(spec.kicker)}</div>
      <h1 class="ex-title">${esc(spec.title)}</h1>
      <p class="ex-sub">${esc(spec.subtitle)}</p>
    </div>
  </header>

  <div class="ex-toolbar">
    <div class="ex-slider-box">
      <label for="ex-range">爆炸拆解程度</label>
      <input id="ex-range" type="range" min="0" max="100" step="1" value="${Math.round((spec.defaultExplode ?? 0.62) * 100)}" />
      <span class="ex-val" id="ex-range-val">${Math.round((spec.defaultExplode ?? 0.62) * 100)}%</span>
    </div>
    <div class="ex-presets" role="group" aria-label="视角预设">
      <button type="button" class="ex-btn" data-preset="assembled" aria-pressed="false">装配态 (0%)</button>
      <button type="button" class="ex-btn" data-preset="semi" aria-pressed="true">半爆炸 (62%)</button>
      <button type="button" class="ex-btn" data-preset="full" aria-pressed="false">全爆炸 (100%)</button>
      <button type="button" class="ex-btn" data-preset="cutaway" aria-pressed="false">剖切透视</button>
      <button type="button" class="ex-btn" data-preset="reset" aria-pressed="false">重置视角</button>
    </div>
  </div>

  <div class="ex-grid">
    <div class="ex-stage-wrap"${spec.glbModel?.src ? ` data-ig-glb-src="${esc(spec.glbModel.src)}"` : ''}>
      <canvas id="ex-canvas" aria-label="${esc(spec.title)}"></canvas>
      <div class="ex-callouts-layer" id="ex-callouts" aria-label="3D 投影标注点"></div>
      ${spec.glbModel?.src ? `<div class="ex-glb-badge" id="ex-glb-badge">GLB: ${esc(spec.glbModel.src)}</div>` : ''}
      <div class="ex-hint">左键拖拽旋转 · 点击零件聚焦 · ESC 取消聚焦</div>
    </div>
    <aside class="ex-bom">
      <div class="ex-bom-head">
        <span>装配体 BOM 清单 (${parts.length} 件)</span>
        <span style="font-family:var(--ig-font-mono,monospace);font-size:11px;color:var(--ig-muted)">点击高亮</span>
      </div>
      <div class="ex-bom-list" id="ex-bom-list"></div>
      <div class="ex-detail" id="ex-detail">
        <strong>点击左侧 3D 零件或上方 BOM 行</strong>，即可隔离高亮并查看材料、质量、公差与工程说明。
      </div>
    </aside>
  </div>
</div>

<script>
(function(){
  var SPEC = ${safeSpecJson};
  var canvas = document.getElementById('ex-canvas');
  var ctx = canvas.getContext('2d');
  var slider = document.getElementById('ex-range');
  var sliderVal = document.getElementById('ex-range-val');
  var bomList = document.getElementById('ex-bom-list');
  var detailEl = document.getElementById('ex-detail');

  var state = {
    explode: SPEC.defaultExplode != null ? SPEC.defaultExplode : 0.62,
    yaw: -0.62,
    pitch: 0.44,
    cutaway: false,
    selectedId: null
  };
  var hitRegions = [];

  function hexToRgb(hex) {
    var c = String(hex || '#3b5978').replace('#', '');
    return [parseInt(c.slice(0,2),16)||60, parseInt(c.slice(2,4),16)||90, parseInt(c.slice(4,6),16)||120];
  }
  function shade(hex, factor, alpha) {
    var rgb = hexToRgb(hex);
    var r = Math.max(0, Math.min(255, Math.round(rgb[0] * factor)));
    var g = Math.max(0, Math.min(255, Math.round(rgb[1] * factor)));
    var b = Math.max(0, Math.min(255, Math.round(rgb[2] * factor)));
    return 'rgba(' + r + ',' + g + ',' + b + ',' + (alpha == null ? 1 : alpha) + ')';
  }

  function project(x, y, z, cx, cy, scale) {
    var cyaw = Math.cos(state.yaw), syaw = Math.sin(state.yaw);
    var cpitch = Math.cos(state.pitch), spitch = Math.sin(state.pitch);
    var rx = x * cyaw - z * syaw;
    var rz = x * syaw + z * cyaw;
    var ry = y * cpitch - rz * spitch;
    var depth = y * spitch + rz * cpitch;
    var persp = 680 / (680 - depth * 0.45);
    return { x: cx + rx * scale * persp, y: cy - ry * scale * persp, z: depth };
  }

  function boxFaces(part, cx, cy, scale, offsetX, offsetZ, bw, bh, bd) {
    var py = part.y + (part.explodeY || 0) * state.explode;
    var hx = bw / 2, hy = bh / 2, hz = bd / 2;
    var x0 = offsetX - hx, x1 = offsetX + hx;
    if (state.cutaway && part.id !== 'cell-core') x1 = offsetX + hx * 0.15;
    var verts = [
      [x0, py - hy, offsetZ - hz], [x1, py - hy, offsetZ - hz],
      [x1, py + hy, offsetZ - hz], [x0, py + hy, offsetZ - hz],
      [x0, py - hy, offsetZ + hz], [x1, py - hy, offsetZ + hz],
      [x1, py + hy, offsetZ + hz], [x0, py + hy, offsetZ + hz]
    ].map(function(v){ return project(v[0], v[1], v[2], cx, cy, scale); });

    var defs = [
      { idx: [3,2,6,7], shade: 1.12 }, // top
      { idx: [0,1,5,4], shade: 0.65 }, // bottom
      { idx: [4,5,6,7], shade: 0.92 }, // front
      { idx: [0,3,2,1], shade: 0.78 }, // back
      { idx: [1,2,6,5], shade: 0.84 }, // right
      { idx: [0,4,7,3], shade: 0.72 }  // left
    ];
    return defs.map(function(d){
      var pts = d.idx.map(function(i){ return verts[i]; });
      var zAvg = pts.reduce(function(a, p){ return a + p.z; }, 0) / 4;
      return { pts: pts, z: zAvg, shade: d.shade, part: part };
    });
  }

  function render() {
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    var W = Math.max(300, Math.round(rect.width));
    var H = Math.max(280, Math.round(rect.height));
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var cx = W * 0.46;
    var cy = H * 0.52;
    var scale = Math.min(W, H) / 360;

    // Subtle engineering grid & vertical assembly centerline
    var topAxis = project(0, 175, 0, cx, cy, scale);
    var botAxis = project(0, -155, 0, cx, cy, scale);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(85,94,89,0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(topAxis.x, topAxis.y);
    ctx.lineTo(botAxis.x, botAxis.y);
    ctx.stroke();
    ctx.restore();

    var allFaces = [];
    SPEC.parts.forEach(function(part){
      if (part.shape === 'cells') {
        for (var i = -1.5; i <= 1.5; i += 1) {
          allFaces = allFaces.concat(boxFaces(part, cx, cy, scale, i * 35, 0, 29, part.h, part.d - 8));
        }
      } else {
        allFaces = allFaces.concat(boxFaces(part, cx, cy, scale, 0, 0, part.w, part.h, part.d));
      }
    });

    allFaces.sort(function(a, b){ return a.z - b.z; });
    hitRegions = [];

    allFaces.forEach(function(f){
      var dimmed = state.selectedId && state.selectedId !== f.part.id;
      var alpha = dimmed ? 0.22 : (state.cutaway && f.part.id === 'top-cover' ? 0.62 : 0.96);
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x, f.pts[0].y);
      for (var i = 1; i < f.pts.length; i++) ctx.lineTo(f.pts[i].x, f.pts[i].y);
      ctx.closePath();
      ctx.fillStyle = shade(f.part.color, f.shade, alpha);
      ctx.fill();
      ctx.strokeStyle = dimmed ? 'rgba(30,36,33,0.12)' : 'rgba(255,253,248,0.65)';
      ctx.lineWidth = state.selectedId === f.part.id ? 1.5 : 0.8;
      ctx.stroke();
      hitRegions.push({ pts: f.pts, part: f.part });
    });

    // Draw right-side callout pins for each part
    var calloutX = Math.min(W - 148, cx + 128 * scale);
    SPEC.parts.forEach(function(part){
      var py = part.y + (part.explodeY || 0) * state.explode;
      var anchor = project(part.w * 0.48, py, 0, cx, cy, scale);
      var isSel = state.selectedId === part.id;
      var dim = state.selectedId && !isSel;
      ctx.save();
      ctx.globalAlpha = dim ? 0.28 : 1;
      ctx.strokeStyle = isSel ? '#0F5499' : 'rgba(85,94,89,0.6)';
      ctx.lineWidth = isSel ? 1.5 : 0.9;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.lineTo(calloutX, anchor.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = part.color;
      ctx.beginPath();
      ctx.arc(anchor.x, anchor.y, isSel ? 4 : 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isSel ? '#0F5499' : '#1e2421';
      ctx.font = (isSel ? '700 ' : '600 ') + '11px -apple-system, BlinkMacSystemFont, PingFang SC, sans-serif';
      ctx.fillText(part.code + ' ' + part.name, calloutX + 6, anchor.y + 4);
      ctx.restore();
    });
  }

  function pointInPoly(px, py, pts) {
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i].x, yi = pts[i].y, xj = pts[j].x, yj = pts[j].y;
      var intersect = ((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / ((yj - yi) || 1e-6) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function updateBomUI() {
    bomList.innerHTML = '';
    SPEC.parts.forEach(function(p){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ex-part-row';
      btn.setAttribute('aria-selected', String(state.selectedId === p.id));
      btn.innerHTML = '<span class="ex-badge" style="background:' + p.color + '">' + p.code + '</span>' +
        '<span class="ex-part-name">' + p.name + '</span>' +
        '<span class="ex-part-cost">' + (p.cost || '') + '</span>';
      btn.addEventListener('click', function(){
        state.selectedId = (state.selectedId === p.id) ? null : p.id;
        updateBomUI();
        render();
      });
      bomList.appendChild(btn);
    });
    var sel = SPEC.parts.find(function(p){ return p.id === state.selectedId; });
    if (!sel) {
      detailEl.innerHTML = '<strong>点击左侧 3D 零件或上方 BOM 行</strong>，即可隔离高亮并查看材料、质量、公差与工程说明。';
    } else {
      detailEl.innerHTML = '<strong>' + sel.code + ' · ' + sel.name + '</strong>' +
        '<div class="ex-kv"><div>材料：' + (sel.material || '—') + '</div><div>质量：' + (sel.mass || '—') + '</div><div>单件成本：' + (sel.cost || '—') + '</div><div>公差：' + (sel.tol || '—') + '</div></div>' +
        '<div>' + (sel.note || '') + '</div>';
    }
  }

  // Pointer drag-to-orbit + click-to-inspect
  var dragging = false, moved = false, lastX = 0, lastY = 0;
  canvas.addEventListener('pointerdown', function(e){
    dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function(e){
    if (!dragging) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    state.yaw += dx * 0.009;
    state.pitch = Math.max(-1.1, Math.min(1.2, state.pitch + dy * 0.008));
    lastX = e.clientX; lastY = e.clientY;
    render();
  });
  canvas.addEventListener('pointerup', function(e){
    dragging = false;
    if (!moved) {
      var rect = canvas.getBoundingClientRect();
      var px = e.clientX - rect.left, py = e.clientY - rect.top;
      var hit = null;
      for (var i = hitRegions.length - 1; i >= 0; i--) {
        if (pointInPoly(px, py, hitRegions[i].pts)) { hit = hitRegions[i].part; break; }
      }
      state.selectedId = hit ? (state.selectedId === hit.id ? null : hit.id) : null;
      updateBomUI();
      render();
    }
  });

  slider.addEventListener('input', function(){
    state.explode = Number(slider.value) / 100;
    sliderVal.textContent = slider.value + '%';
    document.querySelectorAll('[data-preset]').forEach(function(b){ b.setAttribute('aria-pressed', 'false'); });
    render();
  });

  document.querySelectorAll('[data-preset]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var p = btn.getAttribute('data-preset');
      if (p === 'assembled') { state.explode = 0; state.cutaway = false; }
      else if (p === 'semi') { state.explode = 0.62; state.cutaway = false; }
      else if (p === 'full') { state.explode = 1.0; state.cutaway = false; }
      else if (p === 'cutaway') { state.explode = 0.35; state.cutaway = true; state.yaw = -0.78; state.pitch = 0.42; }
      else if (p === 'reset') { state.explode = 0.62; state.cutaway = false; state.yaw = -0.62; state.pitch = 0.44; state.selectedId = null; }
      slider.value = String(Math.round(state.explode * 100));
      sliderVal.textContent = slider.value + '%';
      document.querySelectorAll('[data-preset]').forEach(function(b){ b.setAttribute('aria-pressed', String(b === btn && p !== 'reset')); });
      updateBomUI();
      render();
    });
  });

  window.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && state.selectedId) { state.selectedId = null; updateBomUI(); render(); }
  });
  window.addEventListener('resize', render);

  var calloutsLayer = document.getElementById('ex-callouts');
  var callouts3d = Array.isArray(SPEC.callouts3d) ? SPEC.callouts3d : [];

  function projectAnchor(x, y, z) {
    var rect = canvas.getBoundingClientRect();
    var w = rect.width || 620, h = rect.height || 470;
    var cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    var cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    var x1 = x * cy - z * sy;
    var z1 = x * sy + z * cy;
    var y2 = y * cp - z1 * sp;
    var z2 = y * sp + z1 * cp;
    var fov = 560;
    var scale = fov / (fov + z2 + 260);
    return { x: w * 0.5 + x1 * scale, y: h * 0.52 - y2 * scale, depth: z2 };
  }

  function renderCalloutPins() {
    if (!calloutsLayer || !callouts3d.length) return;
    calloutsLayer.innerHTML = callouts3d.map(function(c){
      var pos = c.pos || [0, 0, 0];
      var dy = (c.explodeY || 0) * state.explode;
      var p = projectAnchor(pos[0], pos[1] + dy, pos[2]);
      var active = state.selectedId === c.id;
      return '<button type="button" class="ex-callout-pin" data-ig-part="' + String(c.id).replace(/"/g, '&quot;') + '" data-ig-active="' + (active ? 'true' : 'false') + '" style="left:' + p.x.toFixed(1) + 'px;top:' + p.y.toFixed(1) + 'px">' + String(c.label).replace(/</g, '&lt;') + '</button>';
    }).join('');
  }

  if (calloutsLayer) {
    calloutsLayer.addEventListener('click', function(ev){
      var pin = ev.target && ev.target.closest ? ev.target.closest('[data-ig-part]') : null;
      if (pin) {
        state.selectedId = pin.getAttribute('data-ig-part');
        updateBomUI();
        render();
        renderCalloutPins();
      }
    });
  }

  window.__exploded3D = {
    snapshot: function(){ return JSON.parse(JSON.stringify(state)); },
    restore: function(s){
      Object.assign(state, s || {});
      slider.value = String(Math.round(state.explode * 100));
      sliderVal.textContent = slider.value + '%';
      updateBomUI();
      render();
      renderCalloutPins();
    },
    setExplode: function(v){ state.explode = Math.max(0, Math.min(1, Number(v))); slider.value = String(Math.round(state.explode * 100)); sliderVal.textContent = slider.value + '%'; render(); renderCalloutPins(); },
    selectPart: function(id){ state.selectedId = id; updateBomUI(); render(); renderCalloutPins(); },
    getProjectedCallouts: function(){
      return callouts3d.map(function(c){
        var pos = c.pos || [0, 0, 0];
        var dy = (c.explodeY || 0) * state.explode;
        return { id: c.id, label: c.label, screen: projectAnchor(pos[0], pos[1] + dy, pos[2]) };
      });
    },
    glbMode: SPEC.glbModel && SPEC.glbModel.src ? { src: SPEC.glbModel.src, threeLoaded: Boolean(window.THREE) } : null
  };

  var _origRender = render;
  render = function(){ _origRender(); renderCalloutPins(); };

  updateBomUI();
  render();
})();
</script>
${Array.isArray(spec.glbModel?.vendorScripts) ? spec.glbModel.vendorScripts.map(src => `<script src="${esc(src)}"></script>`).join('\n') : ''}
</body>
</html>`;
}
