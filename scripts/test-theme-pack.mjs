import assert from 'node:assert/strict';
import { loadReportThemePack, lookupTheme, auditThemeContrast, renderThemeCSS, resolveThemeTokens, buildThemeGalleryHTML, recommendTheme } from './theme-pack.mjs';

const pack = await loadReportThemePack();
const themes = pack.themes;
const ids = Object.keys(themes);
assert.deepEqual(ids, [
  'nature-plate',
  'ft-editorial',
  'tufte-unigrid',
  'feltron-nocturne',
  'imhof-atlas',
  'pandemic-ledger',
  'scmp-cutaway',
  'data-humanism',
  'beck-transit',
  'braun-instrument'
]);

// Legacy alias resolution preserved (including legacy flowchart theme ids)
assert.equal(lookupTheme(pack, 'editorial-print')?.id, 'ft-editorial');
assert.equal(lookupTheme(pack, 'obsidian-instrument')?.id, 'feltron-nocturne');
assert.equal(lookupTheme(pack, 'linear-obsidian')?.id, 'feltron-nocturne');
assert.equal(lookupTheme(pack, 'vignelli-transit')?.id, 'beck-transit');

for (const theme of Object.values(themes)) {
  // 1. Every visual world must pass all 10 WCAG AA / non-text contrast checks
  const audit = auditThemeContrast(theme);
  assert.equal(audit.pass, true, `Theme ${theme.id} failed contrast: ${JSON.stringify(audit.failures)}`);

  // 2. Harmonious 4-step series palette & unified 4-modality contracts present
  assert.equal(theme.series.length, 4, `Theme ${theme.id} must define 4-step series`);
  assert.ok(theme.layoutGrammar && theme.axisGrammar, `Theme ${theme.id} must declare layout & axis grammar`);
  assert.ok(theme.flowchart?.nodeStyle && theme.flowchart?.edgeRouting && theme.flowchart?.mappedFlowchartTheme, `Theme ${theme.id} must declare flowchart contract`);
  assert.ok(theme.metaphor?.studio && theme.metaphor?.lighting && theme.metaphor?.materialLanguage && theme.metaphor?.promptFlavor, `Theme ${theme.id} must declare metaphor art-direction contract`);

  // 3. CSS emission includes tabular-nums, reduced-motion, structural grammar, and all core tokens
  const css = renderThemeCSS(theme, { wrapStyleTag: true });
  assert.ok(css.includes(`data-ig-theme="${theme.id}"`));
  assert.ok(css.includes('tabular-nums'));
  assert.ok(css.includes('prefers-reduced-motion'));
  assert.ok(css.includes('--ig-series-1:'));
  assert.ok(css.includes('.ig-kpis'), 'Existing consumers still receive legacy layout CSS');
  const custom = renderThemeCSS(theme, { layout: 'custom', wrapStyleTag: true });
  assert.ok(custom.includes(`data-ig-theme="${theme.id}"`));
  assert.ok(custom.includes('--ig-font-display:'));
  assert.doesNotMatch(custom, /\.ig-(?:wrap|header|kpis|grid-2)|grid-template-columns/);

  // 4. cn-market polarity separates risk/warning from green down-bars (zero semantic collision)
  const cn = resolveThemeTokens(theme, { polarity: 'cn-market' });
  assert.equal(cn.colors.up, theme.colors.negative);
  assert.equal(cn.colors.down, theme.colors.positive);
  assert.equal(cn.colors.risk, theme.colors.warning);
  assert.notEqual(cn.colors.risk, cn.colors.down);
}

// 5. Gallery HTML renders all 10 bespoke visual worlds cleanly + award-only group
const fullHtml = buildThemeGalleryHTML(themes, { group: 'all' });
for (const id of ids) assert.ok(fullHtml.includes(id), `Full gallery missing ${id}`);

const awardHtml = buildThemeGalleryHTML(themes, { group: 'award' });
for (const id of pack.groups.award) assert.ok(awardHtml.includes(id), `Award showcase missing ${id}`);

for (const layout of ['comparison', 'visual-first', 'monitor']) {
  const style = renderThemeCSS(themes['ft-editorial'], { layout, wrapStyleTag: true });
  const anotherTheme = renderThemeCSS(themes['braun-instrument'], { layout, wrapStyleTag: true });
  const layoutStyle = `<style data-ig-layout-css="${layout}">`;
  assert.ok(style.includes(layoutStyle));
  assert.equal(style.split(layoutStyle)[1], anotherTheme.split(layoutStyle)[1]);
  assert.doesNotMatch(style, /\.ig-kpis/);
}
assert.throws(() => renderThemeCSS(themes['ft-editorial'], { layout: 'unknown' }), /Unknown report layout/);

// 6. Deterministic Visual World router breaks FT-Editorial gravity
assert.equal(recommendTheme('固态电池量产导入、SPC直通良率、公差链监控').recommended, 'braun-instrument');
assert.equal(recommendTheme('风控大模型ROC区分度、SHAP特征贡献、A/B实验置信区间').recommended, 'nature-plate');
assert.equal(recommendTheme('量化交易K线、盘口深度与水下回撤暗夜大屏').recommended, 'feltron-nocturne');
assert.equal(recommendTheme('航空发动机剖切爆炸图与装配结构拆解').recommended, 'scmp-cutaway');
assert.equal(recommendTheme('全国省市物流基地经纬度发运流向地图').recommended, 'imhof-atlas');
assert.equal(recommendTheme('微服务分布式链路追踪、时序交互与依赖矩阵').recommended, 'beck-transit');
assert.equal(recommendTheme('季度财报营收、毛利率与渠道商业评论').recommended, 'ft-editorial');
assert.equal(recommendTheme('极光超充网络 2026 Q3 经营与技术复盘，充电桩与电网负荷').recommended, 'braun-instrument');
assert.equal(recommendTheme('未知通用主题').recommended, 'tufte-unigrid');

console.log(`test-theme-pack: PASS (${ids.length} iconic visual worlds x 10 contrast pairs + 4-modality contracts + aliases + galleries + theme router)`);
