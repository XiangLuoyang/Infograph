(function (global) {
  'use strict';

  // Pure deterministic business model for Sample 1 (Synthetic Channel Operating World)
  // Zero DOM, zero renderer code. Preserves R0 (exact math), R1 (conditional rules), R2 (hypothetical).

  const WORLD = { width: 1000, height: 560 };

  const ENTITIES = [
    { id: 'mfg', name: '合成制造厂', role: '上游供给', x: 120, y: 240, w: 128, h: 74, kind: 'source', rule: 'R0' },
    { id: 'warehouse', name: '中心货盘仓', role: '双SKU库存池', x: 340, y: 240, w: 138, h: 84, kind: 'buffer', rule: 'R0' },
    { id: 'distributor', name: '区域分销商', role: '调拨与履约', x: 565, y: 240, w: 136, h: 76, kind: 'hub', rule: 'R1' },
    { id: 'retail', name: '线下零售终端', role: '占比 60% 需求', x: 790, y: 155, w: 138, h: 68, kind: 'channel', rule: 'R1' },
    { id: 'ecom', name: '线上电商渠道', role: '占比 40% 需求', x: 790, y: 325, w: 138, h: 68, kind: 'channel', rule: 'R1' },
    { id: 'customer', name: '终端消费者', role: '真实需求侧', x: 940, y: 240, w: 104, h: 74, kind: 'sink', rule: 'R1' },
    { id: 'capital', name: '共享资金与利润池', role: '固定成本与分配', x: 455, y: 448, w: 230, h: 72, kind: 'ledger', rule: 'R2' }
  ];

  const LINKS = [
    { id: 'mfg-wh', from: 'mfg', to: 'warehouse', label: '生产入库', kind: 'supply' },
    { id: 'wh-dist', from: 'warehouse', to: 'distributor', label: '分货出库', kind: 'supply' },
    { id: 'dist-ret', from: 'distributor', to: 'retail', label: '线下铺货', kind: 'channel' },
    { id: 'dist-ecom', from: 'distributor', to: 'ecom', label: '线上直发', kind: 'channel' },
    { id: 'ret-cust', from: 'retail', to: 'customer', label: '线下动销', kind: 'demand' },
    { id: 'ecom-cust', from: 'ecom', to: 'customer', label: '电商成交', kind: 'demand' },
    { id: 'cust-cap', from: 'customer', to: 'capital', label: '现金回流', kind: 'cash' },
    { id: 'cap-wh', from: 'capital', to: 'warehouse', label: '库存资金占用', kind: 'cash' }
  ];

  const PLANS = {
    mismatch: {
      id: 'mismatch',
      label: '错配供给 (A=200, B=30)',
      supplyA: 200,
      supplyB: 30,
      note: '总供给 230 件；未提供单价/预算约束，与精准方案不构成等预算对比。'
    },
    balanced: {
      id: 'balanced',
      label: '协同精准 (A=100, B=50)',
      supplyA: 100,
      supplyB: 50,
      note: '总供给 150 件；按需求结构配货，验证库存守恒与缺货消除。'
    }
  };

  const BEATS = [
    {
      id: 0,
      tag: 'R0 基线全景',
      title: '1. 持久经营世界：稳定对象与链路',
      summary: '制造厂→中心仓→分销商→线下/电商→终端消费者，所有章节共用同一实体身份与共享资金池。',
      focus: ['mfg', 'warehouse', 'distributor', 'retail', 'ecom', 'customer', 'capital'],
      camera: { x: 500, y: 285, zoom: 1.0 },
      preset: { plan: 'balanced', demandShock: false, day: 30, gainShare: 50 }
    },
    {
      id: 1,
      tag: 'R1 需求冲击',
      title: '2. 外部需求冲击：假设需求下调 30%',
      summary: '外生需求冲击使终端有效需求从 150 降至 105（A=70, B=35），仅通过显式规则传导，不虚构因果。',
      focus: ['customer', 'retail', 'ecom'],
      camera: { x: 760, y: 245, zoom: 1.38 },
      preset: { plan: 'balanced', demandShock: true, day: 30, gainShare: 50 }
    },
    {
      id: 2,
      tag: 'R1 成本覆盖',
      title: '3. 固定成本与资金池承压',
      summary: '需求下滑时，渠道固定费用（假设 110 单位/期）刚性不变，经营毛利与资金池覆盖率同步收紧。',
      focus: ['capital', 'distributor', 'warehouse'],
      camera: { x: 470, y: 370, zoom: 1.42 },
      preset: { plan: 'balanced', demandShock: true, day: 30, gainShare: 50 }
    },
    {
      id: 3,
      tag: 'R0 双SKU错配',
      title: '4. 结构错配：A 过剩 100、B 缺货 20',
      summary: '供给 A=200/B=30 对阵需求 A=100/B=50：成交 min=130，残余库存 max(0,S-D)=100，未满足需求=20。',
      focus: ['warehouse', 'distributor'],
      camera: { x: 445, y: 245, zoom: 1.48 },
      preset: { plan: 'mismatch', demandShock: false, day: 30, gainShare: 50 }
    },
    {
      id: 4,
      tag: 'R1 退货与积压',
      title: '5. 残余库存滞压与资金占用',
      summary: 'A 类 100 件滞压占用仓库与营运资金（假设单件占用 1.2 单位），同时 B 类缺货造成高意向流失。',
      focus: ['warehouse', 'capital'],
      camera: { x: 395, y: 345, zoom: 1.46 },
      preset: { plan: 'mismatch', demandShock: false, day: 30, gainShare: 50 }
    },
    {
      id: 5,
      tag: 'R0 协同重配',
      title: '6. 协同配货：A=100 / B=50 精准匹配',
      summary: '供给切换为 A=100/B=50 后，成交升至 150，残余=0，缺货=0（注：未设预算等式，仅比较匹配效率）。',
      focus: ['mfg', 'warehouse', 'distributor', 'retail', 'ecom'],
      camera: { x: 520, y: 245, zoom: 1.15 },
      preset: { plan: 'balanced', demandShock: false, day: 30, gainShare: 50 }
    },
    {
      id: 6,
      tag: 'R0 30天守恒复盘',
      title: '7. 30 天双 SKU 离散步进与库存守恒',
      summary: '按确定性日需求与分批到货表逐日步进，任意时刻严格满足：期末库存 = 期初 + 累计到货 - 累计成交。',
      focus: ['warehouse', 'distributor', 'customer'],
      camera: { x: 560, y: 255, zoom: 1.22 },
      preset: { plan: 'mismatch', demandShock: false, day: 18, gainShare: 50 }
    },
    {
      id: 7,
      tag: 'R2 收益分配假设',
      title: '8. 协同增量利润分配试算（假设练习）',
      summary: '以合成资金基数与增量利润 42 单位为假设，调节分销分成比例（20%–80%）；不构成现实收益承诺。',
      focus: ['capital', 'mfg', 'distributor'],
      camera: { x: 455, y: 355, zoom: 1.32 },
      preset: { plan: 'balanced', demandShock: false, day: 30, gainShare: 55 }
    }
  ];

  // Deterministic 30-day receipts & demand schedule (synthetic, strictly conservative)
  function computeDailySchedule(planId, demandShock) {
    const plan = PLANS[planId] || PLANS.balanced;
    const scale = demandShock ? 0.7 : 1.0;
    const totalDemA = Math.round(100 * scale);
    const totalDemB = Math.round(50 * scale);
    // Distribute receipts on Day 1 (50%), Day 11 (30%), Day 21 (20%) with exact integer remainder on Day 1
    const splitReceipts = (total) => {
      const d11 = Math.floor(total * 0.3);
      const d21 = Math.floor(total * 0.2);
      const d1 = total - d11 - d21;
      const arr = new Array(30).fill(0);
      arr[0] = d1;
      arr[10] = d11;
      arr[20] = d21;
      return arr;
    };
    const splitDaily = (total) => {
      const base = Math.floor(total / 30);
      const rem = total % 30;
      const arr = new Array(30).fill(base);
      for (let i = 0; i < rem; i++) arr[i] += 1;
      return arr;
    };

    const recA = splitReceipts(plan.supplyA);
    const recB = splitReceipts(plan.supplyB);
    const demA = splitDaily(totalDemA);
    const demB = splitDaily(totalDemB);

    let invA = 0, invB = 0;
    let cumRecA = 0, cumRecB = 0;
    let cumDemA = 0, cumDemB = 0;
    let cumServedA = 0, cumServedB = 0;
    let cumUnmetA = 0, cumUnmetB = 0;

    const days = [];
    for (let d = 0; d < 30; d++) {
      invA += recA[d];
      invB += recB[d];
      cumRecA += recA[d];
      cumRecB += recB[d];
      cumDemA += demA[d];
      cumDemB += demB[d];

      const sA = Math.min(invA, demA[d]);
      const sB = Math.min(invB, demB[d]);
      const uA = demA[d] - sA;
      const uB = demB[d] - sB;

      invA -= sA;
      invB -= sB;
      cumServedA += sA;
      cumServedB += sB;
      cumUnmetA += uA;
      cumUnmetB += uB;

      days.push({
        day: d + 1,
        invA, invB,
        cumRecA, cumRecB,
        cumDemA, cumDemB,
        cumServedA, cumServedB,
        cumUnmetA, cumUnmetB,
        // Conservation invariant check: inv === cumRec - cumServed
        conserved: invA === (cumRecA - cumServedA) && invB === (cumRecB - cumServedB)
      });
    }
    return days;
  }

  function evaluateState(params) {
    const planId = params.plan === 'mismatch' ? 'mismatch' : 'balanced';
    const demandShock = Boolean(params.demandShock);
    const day = Math.max(1, Math.min(30, Math.round(params.day || 30)));
    const gainShare = Math.max(20, Math.min(80, Math.round(params.gainShare || 50)));

    const plan = PLANS[planId];
    const scale = demandShock ? 0.7 : 1.0;
    const demandA = Math.round(100 * scale);
    const demandB = Math.round(50 * scale);

    // Exact static period R0 formulas from reproduction brief
    const servedA = Math.min(plan.supplyA, demandA);
    const servedB = Math.min(plan.supplyB, demandB);
    const residualA = Math.max(0, plan.supplyA - demandA);
    const residualB = Math.max(0, plan.supplyB - demandB);
    const unmetA = Math.max(0, demandA - plan.supplyA);
    const unmetB = Math.max(0, demandB - plan.supplyB);

    const totalServed = servedA + servedB;
    const totalResidual = residualA + residualB;
    const totalUnmet = unmetA + unmetB;
    const totalDemand = demandA + demandB;
    const totalSupply = plan.supplyA + plan.supplyB;

    // Explicit R1 financial proxies (synthetic unit economics, disclosed in UI)
    const unitGrossProfit = 1.0;
    const fixedCost = 110;
    const holdingCostPerUnit = 0.25;
    const grossProfit = +(totalServed * unitGrossProfit).toFixed(1);
    const holdingCost = +(totalResidual * holdingCostPerUnit).toFixed(1);
    const operatingProfit = +(grossProfit - fixedCost - holdingCost).toFixed(1);
    const fillRatePct = totalDemand > 0 ? +((totalServed / totalDemand) * 100).toFixed(1) : 0;

    // Daily conservation trajectory
    const schedule = computeDailySchedule(planId, demandShock);
    const daySnap = schedule[day - 1];

    // Independent R2 gain-sharing exercise (hypothetical capital base = 200, incremental profit = 42)
    const hypotheticalCapitalBase = 200;
    const hypotheticalGain = 42;
    const distributorGain = +(hypotheticalGain * (gainShare / 100)).toFixed(1);
    const manufacturerGain = +(hypotheticalGain - distributorGain).toFixed(1);

    return {
      planId,
      planLabel: plan.label,
      planNote: plan.note,
      demandShock,
      day,
      gainShare,
      sku: {
        A: { supply: plan.supplyA, demand: demandA, served: servedA, residual: residualA, unmet: unmetA },
        B: { supply: plan.supplyB, demand: demandB, served: servedB, residual: residualB, unmet: unmetB }
      },
      totals: {
        supply: totalSupply,
        demand: totalDemand,
        served: totalServed,
        residual: totalResidual,
        unmet: totalUnmet,
        fillRatePct,
        grossProfit,
        fixedCost,
        holdingCost,
        operatingProfit
      },
      daySnap,
      schedule,
      gainExercise: {
        capitalBase: hypotheticalCapitalBase,
        incrementalProfit: hypotheticalGain,
        distributorSharePct: gainShare,
        distributorGain,
        manufacturerGain
      },
      conservedAll30Days: schedule.every((x) => x.conserved) && (totalServed + totalResidual === totalSupply) && (totalServed + totalUnmet === totalDemand)
    };
  }

  function getEntityInspector(entityId, state) {
    const ent = ENTITIES.find((e) => e.id === entityId) || ENTITIES[0];
    const t = state.totals;
    const d = state.daySnap;
    const map = {
      mfg: {
        metric: `供给总量 ${t.supply} 件`,
        detail: `SKU-A=${state.sku.A.supply} / SKU-B=${state.sku.B.supply}。按 Day1(50%)、Day11(30%)、Day21(20%) 分批排产入库。`,
        formula: 'R0 供给输入（合成参数，不含单价与等预算假设）'
      },
      warehouse: {
        metric: `Day ${d.day} 现存 ${d.invA + d.invB} 件 | 期末残余 ${t.residual}`,
        detail: `Day ${d.day} 实时库存：A=${d.invA}，B=${d.invB}。期末 A 残余 ${state.sku.A.residual}，B 残余 ${state.sku.B.residual}。`,
        formula: 'R0 守恒：期末库存 = 期初 + 累计入库 - 累计成交（30天全校验=' + (state.conservedAll30Days ? 'PASS' : 'FAIL') + '）'
      },
      distributor: {
        metric: `履约率 ${t.fillRatePct}% | 缺货 ${t.unmet} 件`,
        detail: `共履约 ${t.served} 件；其中 SKU-B 缺口 ${state.sku.B.unmet} 件直接影响动销覆盖。`,
        formula: 'R0 served = min(supply, demand), unmet = max(0, demand - supply)'
      },
      retail: {
        metric: `线下成交 ≈ ${Math.round(t.served * 0.6)} 件`,
        detail: `按 60% 合成渠道权重分配，受 SKU-B 缺货与需求冲击同步影响。`,
        formula: 'R1 条件渠道分摊（合成权重 60%）'
      },
      ecom: {
        metric: `线上成交 ≈ ${t.served - Math.round(t.served * 0.6)} 件`,
        detail: `按 40% 合成渠道权重分配，反应速度快但同样受中心仓结构错配约束。`,
        formula: 'R1 条件渠道分摊（合成权重 40%）'
      },
      customer: {
        metric: `有效需求 ${t.demand} 件`,
        detail: `SKU-A 需求=${state.sku.A.demand}，SKU-B 需求=${state.sku.B.demand}${state.demandShock ? '（已叠加 -30% 外生需求冲击）' : '（无冲击基线）'}。`,
        formula: 'R1 外生需求假设（非真实市场预测）'
      },
      capital: {
        metric: `经营利润 ${t.operatingProfit >= 0 ? '+' : ''}${t.operatingProfit} | 分配 ${state.gainExercise.distributorGain}/${state.gainExercise.manufacturerGain}`,
        detail: `毛利 ${t.grossProfit} - 固定费 ${t.fixedCost} - 滞压成本 ${t.holdingCost}。独立假设练习：增量利润 42 按 ${state.gainShare}% 分给分销商。`,
        formula: 'R1 代理利润 + R2 收益分配练习（不保证现实收益必然发生）'
      }
    };
    return Object.assign({}, ent, map[ent.id]);
  }

  function createController(initialBeat) {
    let beatIndex = Math.max(0, Math.min(BEATS.length - 1, initialBeat || 0));
    let params = Object.assign({}, BEATS[beatIndex].preset);
    let selectedEntity = 'warehouse';
    let particleCount = 50;

    return {
      WORLD,
      ENTITIES,
      LINKS,
      BEATS,
      PLANS,
      getBeatIndex: () => beatIndex,
      getBeat: () => BEATS[beatIndex],
      getParams: () => Object.assign({}, params),
      getSelectedEntity: () => selectedEntity,
      getParticleCount: () => particleCount,
      setParticleCount: (n) => { particleCount = Number(n) || 50; },
      selectEntity: (id) => { selectedEntity = id; },
      setBeat: (idx) => {
        beatIndex = Math.max(0, Math.min(BEATS.length - 1, idx));
        params = Object.assign({}, BEATS[beatIndex].preset);
        return evaluateState(params);
      },
      updateParams: (patch) => {
        params = Object.assign({}, params, patch);
        return evaluateState(params);
      },
      snapshot: () => ({
        beatIndex,
        params: Object.assign({}, params),
        selectedEntity,
        particleCount
      }),
      restore: (snap) => {
        beatIndex = snap.beatIndex;
        params = Object.assign({}, snap.params);
        selectedEntity = snap.selectedEntity || 'warehouse';
        particleCount = snap.particleCount || 50;
        return evaluateState(params);
      },
      evaluate: () => evaluateState(params),
      inspectEntity: (id) => getEntityInspector(id || selectedEntity, evaluateState(params))
    };
  }

  global.ChannelModel = {
    WORLD,
    ENTITIES,
    LINKS,
    BEATS,
    PLANS,
    evaluateState,
    getEntityInspector,
    createController
  };
})(typeof window !== 'undefined' ? window : globalThis);
