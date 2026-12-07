(function (global) {
  'use strict';

  // Pure deterministic cartographic & campaign model for Sample 2:
  // Four Crossings of the Chishui River (四渡赤水沙盘推演, Jan-May 1935)
  // Zero DOM, zero renderer code. Separates Historical Facts (R0) from Pedagogical Simulation Rules (R1/R2).

  const WORLD = { width: 1000, height: 600 };

  // Imhof-style topographic contour polygons (illustrative regional relief, not survey DEM)
  const TERRAIN = [
    {
      id: 'dalou_outer',
      label: '大娄山脉',
      elevation: 1,
      points: [[440, 145], [560, 115], [705, 130], [775, 225], [720, 315], [575, 325], [470, 275], [435, 210]]
    },
    {
      id: 'dalou_ridge',
      label: '娄山关脊线',
      elevation: 2,
      points: [[515, 165], [615, 148], [690, 185], [665, 255], [565, 265], [500, 220]]
    },
    {
      id: 'wumeng_outer',
      label: '乌蒙高原',
      elevation: 1,
      points: [[95, 250], [235, 210], [345, 275], [355, 420], [250, 515], [105, 480], [75, 360]]
    },
    {
      id: 'wumeng_ridge',
      label: '乌蒙山脊',
      elevation: 2,
      points: [[140, 300], [240, 275], [295, 345], [260, 445], [150, 430]]
    },
    {
      id: 'guizhou_plateau',
      label: '黔中丘陵',
      elevation: 1,
      points: [[535, 385], [760, 360], [870, 430], [820, 545], [615, 550], [515, 470]]
    }
  ];

  // Major rivers (stylized cartographic paths matching relative Sichuan-Guizhou-Yunnan topology)
  const RIVERS = [
    {
      id: 'yangtze',
      name: '长江',
      width: 7,
      labelPos: [625, 62],
      points: [[235, 130], [340, 102], [470, 82], [615, 76], [765, 64], [935, 56]]
    },
    {
      id: 'jinsha',
      name: '金沙江',
      width: 6.5,
      labelPos: [152, 232],
      points: [[72, 465], [108, 392], [134, 315], [155, 240], [188, 175], [235, 130]]
    },
    {
      id: 'chishui',
      name: '赤水河',
      width: 4.5,
      labelPos: [446, 200],
      points: [[445, 345], [472, 295], [442, 248], [416, 205], [398, 158], [430, 114], [470, 82]]
    },
    {
      id: 'wujiang',
      name: '乌江',
      width: 5,
      labelPos: [768, 336],
      points: [[360, 425], [475, 405], [585, 382], [695, 362], [815, 342], [940, 310]]
    }
  ];

  // 12 persistent campaign landmarks
  const LANDMARKS = [
    { id: 'luzhou', name: '泸州/宜宾防线', region: '川南长江', x: 430, y: 84, kind: 'defense' },
    { id: 'tucheng', name: '土城', region: '一渡渡口', x: 404, y: 158, kind: 'crossing' },
    { id: 'taiping', name: '太平渡·二郎滩', region: '二/四渡渡口', x: 425, y: 222, kind: 'crossing' },
    { id: 'zhaxi', name: '扎西(威信)', region: '滇东北', x: 295, y: 230, kind: 'town' },
    { id: 'maotai', name: '茅台镇', region: '三渡渡口', x: 468, y: 288, kind: 'crossing' },
    { id: 'loushan', name: '娄山关', region: '黔北天险', x: 595, y: 208, kind: 'pass' },
    { id: 'zunyi', name: '遵义', region: '黔北重镇', x: 610, y: 274, kind: 'major' },
    { id: 'wujiang_ferry', name: '乌江渡口', region: '南渡通道', x: 600, y: 378, kind: 'crossing' },
    { id: 'guiyang', name: '贵阳', region: '蒋介石行营', x: 668, y: 468, kind: 'major' },
    { id: 'kunming', name: '昆明', region: '云南省会', x: 190, y: 525, kind: 'major' },
    { id: 'jiaoping', name: '皎平渡', region: '金沙江渡口', x: 136, y: 318, kind: 'crossing' },
    { id: 'chongqing', name: '重庆方向', region: '川东', x: 855, y: 74, kind: 'town' }
  ];

  const ACTORS = [
    { id: 'red_main', name: '中央红军主力', side: 'red', strength: '约3万人', color: '#b92b27', hex: 0xb92b27, role: '高度机动主力纵队' },
    { id: 'red_9', name: '红九军团(佯动)', side: 'red', strength: '独立支队', color: '#d4652f', hex: 0xd4652f, role: '乌江北岸牵制与佯动' },
    { id: 'kmt_sichuan', name: '川军防堵部', side: 'kmt', strength: '十余旅', color: '#3a546e', hex: 0x3a546e, role: '封锁长江与川南边境' },
    { id: 'kmt_guizhou', name: '黔军(王家烈)', side: 'kmt', strength: '数师', color: '#566d80', hex: 0x566d80, role: '守备遵义与娄山关' },
    { id: 'kmt_central', name: '中央军(薛岳/吴奇伟/周浑元)', side: 'kmt', strength: '十余师', color: '#263b52', hex: 0x263b52, role: '主力追剿与合围' },
    { id: 'kmt_yunnan', name: '滇军(龙云/孙渡)', side: 'kmt', strength: '三旅主力', color: '#466177', hex: 0x466177, role: '守滇北与金沙江防线' }
  ];

  // Historical 8 campaign beats (1935.01 - 1935.05)
  const HISTORICAL_BEATS = [
    {
      id: 0,
      date: '1935.01.19',
      tag: '序幕 · 北出遵义',
      title: '1. 遵义出发：拟北渡长江入川',
      summary: '遵义会议确立新领导后，中央红军约3万人北出娄山关，原定经土城、赤水北渡长江与红四方面军会合。',
      crossingCount: 0,
      camera: { x: 520, y: 225, zoom: 1.25 },
      focus: ['red_main', 'kmt_sichuan', 'kmt_guizhou'],
      positions: {
        red_main: [606, 266],
        red_9: [592, 232],
        kmt_sichuan: [432, 108],
        kmt_guizhou: [626, 305],
        kmt_central: [690, 420],
        kmt_yunnan: [215, 450]
      },
      trailRed: [[610, 274], [595, 208], [505, 178]],
      trailDecoy: [],
      enemyArrows: [{ from: [432, 108], to: [412, 148] }],
      factNote: '史实：1935年1月19日红军分三路撤离遵义北进；川军急调重兵封锁长江南岸。'
    },
    {
      id: 1,
      date: '1935.01.28–29',
      tag: '一渡赤水',
      title: '2. 土城青杠坡受阻 · 一渡赤水西进',
      summary: '土城激战遇川军强援，红军果断放弃强渡长江，于土城、元厚西渡赤水河进入川南古蔺、叙永地区。',
      crossingCount: 1,
      camera: { x: 405, y: 185, zoom: 1.55 },
      focus: ['red_main', 'kmt_sichuan'],
      positions: {
        red_main: [365, 190],
        red_9: [392, 172],
        kmt_sichuan: [425, 140],
        kmt_guizhou: [588, 256],
        kmt_central: [652, 355],
        kmt_yunnan: [240, 390]
      },
      trailRed: [[610, 274], [595, 208], [404, 158], [365, 190]],
      trailDecoy: [],
      enemyArrows: [{ from: [430, 102], to: [412, 152] }, { from: [652, 355], to: [575, 285] }],
      factNote: '史实：1月29日主力西渡赤水河，变被动硬拼为主动转移。'
    },
    {
      id: 2,
      date: '1935.02.05–10',
      tag: '扎西整编',
      title: '3. 扎西集结整编 · 敌重兵压向川南',
      summary: '红军集结滇东北扎西整编缩编，国民党川、滇、中央军以为红军仍图北渡，重兵向川南扎西合围，黔北遵义空虚。',
      crossingCount: 1,
      camera: { x: 370, y: 230, zoom: 1.35 },
      focus: ['red_main', 'kmt_sichuan', 'kmt_yunnan', 'kmt_central'],
      positions: {
        red_main: [298, 232],
        red_9: [324, 248],
        kmt_sichuan: [358, 152],
        kmt_guizhou: [586, 260],
        kmt_central: [490, 295],
        kmt_yunnan: [245, 315]
      },
      trailRed: [[610, 274], [595, 208], [404, 158], [295, 230]],
      trailDecoy: [],
      enemyArrows: [
        { from: [358, 152], to: [315, 208] },
        { from: [245, 315], to: [282, 255] },
        { from: [490, 295], to: [365, 252] }
      ],
      factNote: '史实：扎西会议决定回师东进，打敌人防御最薄弱的黔北。'
    },
    {
      id: 3,
      date: '1935.02.18–28',
      tag: '二渡赤水 · 遵义大捷',
      title: '4. 二渡赤水东返 · 再克娄山关与遵义',
      summary: '红军突然挥师东进，经太平渡、二郎滩二渡赤水，五天内连克桐梓、娄山关、遵义，歼灭和击溃王家烈、吴奇伟部20个团。',
      crossingCount: 2,
      camera: { x: 520, y: 242, zoom: 1.45 },
      focus: ['red_main', 'kmt_guizhou', 'kmt_central'],
      positions: {
        red_main: [606, 268],
        red_9: [570, 212],
        kmt_sichuan: [375, 162],
        kmt_guizhou: [646, 286],
        kmt_central: [630, 326],
        kmt_yunnan: [295, 315]
      },
      trailRed: [[610, 274], [595, 208], [404, 158], [295, 230], [425, 222], [595, 208], [610, 274]],
      trailDecoy: [],
      enemyArrows: [{ from: [630, 326], to: [614, 286] }],
      factNote: '史实：遵义战役是长征以来红军取得的最大一次胜利，扭转战局主动权。'
    },
    {
      id: 4,
      date: '1935.03.16–17',
      tag: '三渡赤水',
      title: '5. 茅台三渡赤水 · 诱敌再向川南合围',
      summary: '蒋介石飞抵重庆/贵阳亲自督战，令大军向遵义收缩。红军于茅台镇三渡赤水再次西入川南，成功把敌主力再度吸引至赤水河西岸。',
      crossingCount: 3,
      camera: { x: 470, y: 275, zoom: 1.42 },
      focus: ['red_main', 'kmt_central', 'kmt_sichuan'],
      positions: {
        red_main: [388, 286],
        red_9: [446, 276],
        kmt_sichuan: [365, 188],
        kmt_guizhou: [580, 290],
        kmt_central: [498, 288],
        kmt_yunnan: [310, 345]
      },
      trailRed: [[610, 274], [595, 208], [404, 158], [295, 230], [425, 222], [595, 208], [610, 274], [468, 288], [388, 286]],
      trailDecoy: [],
      enemyArrows: [
        { from: [498, 288], to: [418, 286] },
        { from: [365, 188], to: [380, 255] },
        { from: [310, 345], to: [368, 304] }
      ],
      factNote: '史实：三渡赤水制造“仍欲北渡长江”假象，把敌军主力调离南线。'
    },
    {
      id: 5,
      date: '1935.03.21–31',
      tag: '四渡赤水 · 南渡乌江',
      title: '6. 秘密四渡赤水 · 红九军团佯动 · 主力南渡乌江',
      summary: '趁敌西进合围之际，红军秘密东返太平渡/二郎滩四渡赤水，以红九军团留乌江北岸佯动牵制，主力疾驰南渡乌江，把追兵甩在江北！',
      crossingCount: 4,
      camera: { x: 525, y: 318, zoom: 1.28 },
      focus: ['red_main', 'red_9', 'kmt_central'],
      positions: {
        red_main: [604, 396],
        red_9: [548, 318],
        kmt_sichuan: [390, 212],
        kmt_guizhou: [565, 312],
        kmt_central: [485, 288],
        kmt_yunnan: [358, 378]
      },
      trailRed: [[610, 274], [595, 208], [404, 158], [295, 230], [425, 222], [595, 208], [610, 274], [468, 288], [388, 286], [425, 222], [545, 298], [600, 378], [604, 396]],
      trailDecoy: [[425, 222], [520, 295], [548, 318]],
      enemyArrows: [{ from: [485, 288], to: [540, 312] }],
      factNote: '史实：3月21–22日四渡赤水，3月31日主力南渡乌江；声东击西达到高潮。'
    },
    {
      id: 6,
      date: '1935.04.02–09',
      tag: '佯攻贵阳',
      title: '7. 兵临贵阳城下 · 调出滇军东援',
      summary: '红军一部直逼贵阳，在贵阳督战的蒋介石大惊，急调守备云南的滇军主力东援贵阳——这正是毛泽东预判的“只要把滇军调出来，就是胜利”。',
      crossingCount: 4,
      camera: { x: 540, y: 445, zoom: 1.22 },
      focus: ['red_main', 'kmt_yunnan', 'kmt_central'],
      positions: {
        red_main: [635, 462],
        red_9: [528, 338],
        kmt_sichuan: [435, 245],
        kmt_guizhou: [678, 452],
        kmt_central: [608, 358],
        kmt_yunnan: [490, 470]
      },
      trailRed: [[610, 274], [595, 208], [404, 158], [295, 230], [425, 222], [595, 208], [610, 274], [468, 288], [388, 286], [425, 222], [545, 298], [600, 378], [635, 462]],
      trailDecoy: [[425, 222], [520, 295], [528, 338]],
      enemyArrows: [{ from: [265, 495], to: [520, 472] }],
      factNote: '史实：滇军东调驰援贵阳，云南腹地与金沙江北岸防线瞬间门户大开。'
    },
    {
      id: 7,
      date: '1935.04.29–05.09',
      tag: '巧渡金沙江 · 破围',
      title: '8. 威逼昆明 · 北折皎平渡巧渡金沙江',
      summary: '红军从贵阳以南大踏步西进威逼空虚的昆明，随后急转北上皎平渡，用7只木船9天9夜全部渡过金沙江，彻底跳出数十万大军合围！',
      crossingCount: 4,
      camera: { x: 470, y: 345, zoom: 1.0 },
      focus: ['red_main', 'red_9', 'kmt_yunnan'],
      positions: {
        red_main: [118, 292],
        red_9: [172, 260],
        kmt_sichuan: [468, 172],
        kmt_guizhou: [665, 455],
        kmt_central: [425, 465],
        kmt_yunnan: [320, 500]
      },
      trailRed: [[610, 274], [595, 208], [404, 158], [295, 230], [425, 222], [595, 208], [610, 274], [468, 288], [388, 286], [425, 222], [545, 298], [600, 378], [635, 462], [435, 512], [238, 505], [170, 395], [136, 318], [118, 292]],
      trailDecoy: [[425, 222], [520, 295], [380, 385], [165, 255]],
      enemyArrows: [{ from: [425, 465], to: [255, 495] }],
      factNote: '史实：5月9日红军主力全部渡过金沙江，取得战略转移决定性胜利。'
    }
  ];

  const SCENARIOS = {
    historical: {
      id: 'historical',
      label: '历史真实路线 (四渡→佯攻贵阳→渡江)',
      ruleClass: 'R0 史实复现 + R1 空间指标',
      desc: '遵循1935年1–5月真实机动路径：以高机动穿插和声东击西不断拉大与合围主力的距离。'
    },
    direct_yangtze: {
      id: 'direct_yangtze',
      label: '反事实 A：土城不撤、强渡长江',
      ruleClass: 'R2 反事实教学假设（非史实）',
      desc: '假设一渡赤水时不西撤扎西，而是背水强渡长江：川军北岸封锁 + 中央军南翼合拢，教学模型显示合围距离急剧压缩。'
    },
    no_guiyang_feint: {
      id: 'no_guiyang_feint',
      label: '反事实 B：不佯攻贵阳、直奔金沙江',
      ruleClass: 'R2 反事实教学假设（非史实）',
      desc: '假设四渡赤水南渡乌江后不逼近贵阳：滇军主力未东调、留守金沙江防线，渡江口遭拦截风险显著抬升。'
    }
  };

  function dist(a, b) {
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  }

  function evaluateCampaign(beatIdx, scenarioId) {
    const idx = Math.max(0, Math.min(HISTORICAL_BEATS.length - 1, beatIdx || 0));
    const scId = SCENARIOS[scenarioId] ? scenarioId : 'historical';
    const base = HISTORICAL_BEATS[idx];

    // Deep clone positions & trails so counterfactuals never mutate historical truth
    const positions = {};
    Object.keys(base.positions).forEach((k) => { positions[k] = base.positions[k].slice(); });
    let trailRed = base.trailRed.map((p) => p.slice());
    let trailDecoy = base.trailDecoy.map((p) => p.slice());
    let enemyArrows = base.enemyArrows.map((a) => ({ from: a.from.slice(), to: a.to.slice() }));
    let outcomeLabel = idx === 7 ? '成功破围 · 巧渡金沙江' : '机动穿插中';
    let title = base.title;
    let summary = base.summary;
    let crossingCount = base.crossingCount;

    // Apply explicit R2 pedagogical counterfactual adjustments (clearly tagged in UI)
    if (scId === 'direct_yangtze' && idx >= 1) {
      positions.red_main = [424, 118];
      positions.red_9 = [410, 138];
      positions.kmt_sichuan = [432, 92];
      positions.kmt_central = [466, 152];
      positions.kmt_guizhou = [454, 178];
      positions.kmt_yunnan = [368, 168];
      trailRed = [[610, 274], [595, 208], [404, 158], [424, 118]];
      trailDecoy = [];
      enemyArrows = [
        { from: [432, 92], to: [426, 114] },
        { from: [466, 152], to: [436, 126] },
        { from: [368, 168], to: [410, 130] }
      ];
      crossingCount = 0;
      outcomeLabel = 'R2 假设高危 · 背水合围收紧';
      title = `[反事实A] 强渡长江受阻于川南河谷（第 ${idx + 1} 阶段）`;
      summary = '教学推演假设：未西渡赤水避实击虚，川军依托长江北岸防线阻击，中央军与黔军由南合拢，红军机动空间丧失。';
    } else if (scId === 'no_guiyang_feint' && idx >= 6) {
      // Yunnan army stays guarding Jinsha River instead of rushing east to Guiyang
      positions.kmt_yunnan = [164, 336];
      positions.red_main = idx === 6 ? [420, 412] : [206, 368];
      positions.kmt_central = idx === 6 ? [510, 392] : [290, 390];
      trailRed = [[610, 274], [595, 208], [404, 158], [295, 230], [425, 222], [595, 208], [610, 274], [468, 288], [388, 286], [425, 222], [545, 298], [600, 378], positions.red_main];
      enemyArrows = [
        { from: [164, 336], to: [188, 355] },
        { from: [positions.kmt_central[0], positions.kmt_central[1]], to: [positions.red_main[0] + 15, positions.red_main[1] + 5] }
      ];
      outcomeLabel = 'R2 假设受阻 · 滇军扼守金沙江';
      title = `[反事实B] 未佯攻贵阳 · 滇军堵截渡口（第 ${idx + 1} 阶段）`;
      summary = '教学推演假设：未威逼贵阳导致滇军主力未东调，仍严守皎平渡等金沙江渡口；追兵从东面逼近，渡江窗口大幅压缩。';
    }

    // R1 transparent spatial metrics computed directly from actor coordinates
    const redPos = positions.red_main;
    const kmtIds = ['kmt_sichuan', 'kmt_guizhou', 'kmt_central', 'kmt_yunnan'];
    const distances = kmtIds.map((id) => ({ id, d: Math.round(dist(redPos, positions[id])) }));
    const minEnemyDist = Math.min(...distances.map((x) => x.d));
    const avgEnemyDist = Math.round(distances.reduce((s, x) => s + x.d, 0) / distances.length);
    const jiaopingDist = Math.round(dist(redPos, [136, 318]));
    const yunnanToJiaoping = Math.round(dist(positions.kmt_yunnan, [136, 318]));

    // Simplified R1 encirclement risk index (0–100): purely geometric function of closest & average enemy distance
    const rawRisk = Math.round(Math.max(5, Math.min(98, 125 - minEnemyDist * 0.52 - avgEnemyDist * 0.14)));
    const encirclementRisk = (scId === 'historical' && idx === 7) ? 8 : rawRisk;
    const maneuverInitiative = 100 - encirclementRisk;

    return {
      beatIndex: idx,
      date: base.date,
      tag: scId === 'historical' ? base.tag : SCENARIOS[scId].label.split('：')[0],
      title,
      summary,
      factNote: base.factNote,
      scenarioId: scId,
      scenario: SCENARIOS[scId],
      camera: base.camera,
      focus: base.focus,
      crossingCount,
      positions,
      trailRed,
      trailDecoy,
      enemyArrows,
      metrics: {
        crossingCount,
        minEnemyDist,
        avgEnemyDist,
        encirclementRisk,
        maneuverInitiative,
        yunnanToJiaoping,
        jiaopingDist,
        outcomeLabel
      }
    };
  }

  function getActorInspector(actorId, state) {
    const actor = ACTORS.find((a) => a.id === actorId) || ACTORS[0];
    const pos = state.positions[actor.id];
    const dRed = actor.id === 'red_main' ? 0 : Math.round(dist(pos, state.positions.red_main));
    const metric = actor.id === 'red_main'
      ? `渡河 ${state.metrics.crossingCount} 次 · 机动主动权 ${state.metrics.maneuverInitiative}/100`
      : `距红军主力 ${dRed} 空间单位 · ${actor.strength}`;
    const detail = actor.id === 'kmt_yunnan'
      ? `距金沙江皎平渡 ${state.metrics.yunnanToJiaoping} 单位。${state.scenarioId === 'no_guiyang_feint' ? '反事实B下未东援贵阳，严守渡口。' : '历史上被佯攻贵阳调离云南防线。'}`
      : `${actor.role}。当前坐标 (${Math.round(pos[0])}, ${Math.round(pos[1])})，阶段：${state.date}。`;
    const formula = state.scenarioId === 'historical'
      ? 'R0 史实时间线节点 + R1 欧氏空间距离包围度代理'
      : 'R2 反事实教学推演（简化空间机动规则，非真实历史定论）';
    return Object.assign({}, actor, { metric, detail, formula });
  }

  function createController(initialBeat) {
    let beatIndex = Math.max(0, Math.min(HISTORICAL_BEATS.length - 1, initialBeat || 0));
    let scenarioId = 'historical';
    let selectedActor = 'red_main';
    let particleCount = 50;

    return {
      WORLD,
      TERRAIN,
      RIVERS,
      LANDMARKS,
      ACTORS,
      BEATS: HISTORICAL_BEATS,
      SCENARIOS,
      getBeatIndex: () => beatIndex,
      getScenarioId: () => scenarioId,
      getSelectedActor: () => selectedActor,
      getParticleCount: () => particleCount,
      setParticleCount: (n) => { particleCount = Number(n) || 50; },
      selectActor: (id) => { selectedActor = id; },
      setBeat: (idx) => {
        beatIndex = Math.max(0, Math.min(HISTORICAL_BEATS.length - 1, idx));
        return evaluateCampaign(beatIndex, scenarioId);
      },
      setScenario: (scId) => {
        scenarioId = SCENARIOS[scId] ? scId : 'historical';
        return evaluateCampaign(beatIndex, scenarioId);
      },
      snapshot: () => ({ beatIndex, scenarioId, selectedActor, particleCount }),
      restore: (snap) => {
        beatIndex = snap.beatIndex;
        scenarioId = snap.scenarioId;
        selectedActor = snap.selectedActor || 'red_main';
        particleCount = snap.particleCount || 50;
        return evaluateCampaign(beatIndex, scenarioId);
      },
      evaluate: () => evaluateCampaign(beatIndex, scenarioId),
      inspectActor: (id) => getActorInspector(id || selectedActor, evaluateCampaign(beatIndex, scenarioId))
    };
  }

  global.ChishuiModel = {
    WORLD,
    TERRAIN,
    RIVERS,
    LANDMARKS,
    ACTORS,
    BEATS: HISTORICAL_BEATS,
    SCENARIOS,
    evaluateCampaign,
    getActorInspector,
    createController
  };
})(typeof window !== 'undefined' ? window : globalThis);
