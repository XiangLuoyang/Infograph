(function (global) {
  'use strict';

  // Refined WGS84 lon/lat cartographic model for Four Crossings of the Chishui River (Jan–May 1935)
  // Bounds: lon 101.5E..108.5E, lat 24.3N..29.85N -> 1000x600 equirectangular projection

  const WORLD = { width: 1000, height: 600 };
  const BOUNDS = { minLon: 101.5, maxLon: 108.5, minLat: 24.3, maxLat: 29.85 };

  function project(lon, lat) {
    const x = ((lon - BOUNDS.minLon) / (BOUNDS.maxLon - BOUNDS.minLon)) * WORLD.width;
    const y = ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * WORLD.height;
    return [+x.toFixed(1), +y.toFixed(1)];
  }
  function projectLine(coords) { return coords.map(([lon, lat]) => project(lon, lat)); }

  // Provincial borders (Sichuan / Guizhou / Yunnan)
  const BORDERS = [
    {
      id: 'sc-gz',
      points: projectLine([
        [104.88, 28.35], [105.28, 28.28], [105.62, 28.52], [105.95, 28.42],
        [106.32, 28.58], [106.75, 28.78], [107.18, 28.68], [107.62, 28.94], [108.25, 28.82]
      ])
    },
    {
      id: 'yn-sc',
      points: projectLine([
        [101.60, 27.62], [101.98, 26.88], [102.42, 26.30], [102.92, 26.55],
        [103.08, 27.18], [103.62, 28.08], [104.22, 28.52], [104.88, 28.35]
      ])
    },
    {
      id: 'yn-gz',
      points: projectLine([
        [104.88, 28.35], [104.76, 27.88], [104.64, 27.48], [104.38, 27.05],
        [104.55, 26.48], [104.45, 25.82], [104.58, 25.02], [104.70, 24.38]
      ])
    }
  ];

  const PROVINCE_LABELS = [
    { name: '四 川 盆 地 南 缘', pos: project(104.65, 29.28) },
    { name: '贵 州 · 大 娄 山 区', pos: project(107.55, 27.96) },
    { name: '云 南 高 原', pos: project(103.18, 25.38) }
  ];

  // Authentic sinuous river courses (natural headwaters -> confluences, no floating stubs)
  const RIVERS = [
    {
      id: 'jinsha',
      name: '金沙江',
      width: 3.6,
      labelPos: project(102.08, 26.86),
      points: projectLine([
        [101.55, 26.32], [101.78, 26.10], [102.02, 25.98], [102.24, 26.12],
        [102.42, 26.30], [102.66, 26.26], [102.92, 26.38], [103.04, 26.72],
        [103.06, 27.18], [103.32, 27.62], [103.68, 28.05], [104.12, 28.45], [104.64, 28.75]
      ])
    },
    {
      id: 'yangtze',
      name: '长江',
      width: 4.4,
      labelPos: project(105.78, 29.26),
      points: projectLine([
        [104.64, 28.75], [104.95, 28.80], [105.24, 28.82], [105.44, 28.87],
        [105.68, 28.84], [105.84, 28.82], [106.10, 29.02], [106.35, 29.32],
        [106.55, 29.56], [107.05, 29.66], [107.65, 29.74], [108.45, 29.80]
      ])
    },
    {
      // Real Chishui River: flows from Zhenxiong/Qixingguan NE to Maotai, then NW via Erlangtan, Taipingdu, Tucheng, Chishui into Yangtze at Hejiang
      id: 'chishui',
      name: '赤水河',
      width: 2.5,
      labelPos: project(106.28, 28.44),
      points: projectLine([
        [105.68, 27.46], [105.94, 27.58], [106.22, 27.68], [106.38, 27.85],
        [106.30, 27.96], [106.15, 28.08], [106.03, 28.18], [105.92, 28.31],
        [105.81, 28.46], [105.70, 28.59], [105.78, 28.72], [105.84, 28.82]
      ])
    },
    {
      // Real Wujiang River curving across central Guizhou
      id: 'wujiang',
      name: '乌江',
      width: 3.0,
      labelPos: project(107.72, 27.40),
      points: projectLine([
        [104.88, 26.82], [105.32, 26.90], [105.78, 27.02], [106.24, 27.14],
        [106.56, 27.24], [106.77, 27.32], [107.12, 27.35], [107.48, 27.48],
        [107.82, 27.78], [108.15, 28.18], [108.44, 28.56]
      ])
    }
  ];

  // Cities, mountain passes, and numbered ferry crossings
  const LANDMARKS = [
    { id: 'chongqing', name: '重庆', lon: 106.55, lat: 29.56, kind: 'city', dx: 8, dy: 4 },
    { id: 'luzhou', name: '泸州', lon: 105.44, lat: 28.87, kind: 'city', dx: -30, dy: -8 },
    { id: 'yibin', name: '宜宾', lon: 104.64, lat: 28.75, kind: 'city', dx: -30, dy: -8 },
    { id: 'tucheng', name: '土城', lon: 105.92, lat: 28.31, kind: 'crossing', badge: '①', dx: 11, dy: -5 },
    { id: 'taiping', name: '太平渡', lon: 106.03, lat: 28.18, kind: 'crossing', badge: '②', dx: -44, dy: -2 },
    { id: 'erlang', name: '二郎滩', lon: 106.15, lat: 28.08, kind: 'crossing', badge: '④', dx: 11, dy: 4 },
    { id: 'gulin', name: '古蔺', lon: 105.81, lat: 28.04, kind: 'town', dx: -30, dy: 4 },
    { id: 'zhaxi', name: '扎西(威信)', lon: 105.05, lat: 27.85, kind: 'town', dx: -64, dy: 4 },
    { id: 'maotai', name: '茅台镇', lon: 106.38, lat: 27.85, kind: 'crossing', badge: '③', dx: -48, dy: 14 },
    { id: 'tongzi', name: '桐梓', lon: 106.82, lat: 28.14, kind: 'town', dx: 8, dy: -3 },
    { id: 'loushan', name: '娄山关', lon: 106.82, lat: 27.98, kind: 'pass', dx: 9, dy: 4 },
    { id: 'zunyi', name: '遵义', lon: 106.93, lat: 27.73, kind: 'major', dx: 10, dy: 5 },
    { id: 'wujiang_ferry', name: '乌江渡口', lon: 106.77, lat: 27.32, kind: 'crossing', dx: 10, dy: 5 },
    { id: 'guiyang', name: '贵阳', lon: 106.63, lat: 26.65, kind: 'major', dx: 10, dy: 5 },
    { id: 'kunming', name: '昆明', lon: 102.71, lat: 25.04, kind: 'major', dx: 10, dy: 5 },
    { id: 'jiaoping', name: '皎平渡', lon: 102.42, lat: 26.30, kind: 'crossing', badge: '渡', dx: -48, dy: -6 }
  ].map((lm) => {
    const [x, y] = project(lm.lon, lm.lat);
    return Object.assign({}, lm, { x, y });
  });

  const ELEVATION_CENTERS = [
    { pos: project(106.9, 28.1), r: 135, amp: 0.92 },
    { pos: project(103.5, 26.8), r: 175, amp: 1.05 },
    { pos: project(104.3, 25.6), r: 155, amp: 0.78 },
    { pos: project(106.2, 26.3), r: 145, amp: 0.62 },
    { pos: project(102.1, 25.4), r: 130, amp: 0.72 },
    { pos: project(105.0, 29.4), r: 190, amp: -0.65 },
    { pos: project(107.6, 29.4), r: 160, amp: -0.45 }
  ];

  const ACTORS = [
    { id: 'red_main', name: '中央红军主力', code: '红军主力', side: 'red', strength: '约3万人', color: '#ff5238', role: '高度机动主力纵队' },
    { id: 'red_9', name: '红九军团(佯动)', code: '红九军团', side: 'red', strength: '独立支队', color: '#f2b144', role: '乌江北岸牵制与黔西北迂回' },
    { id: 'kmt_sichuan', name: '川军(潘文华/郭勋祺)', code: '川军', side: 'kmt', strength: '十余旅', color: '#6ba4d6', role: '封锁长江南岸与川南' },
    { id: 'kmt_guizhou', name: '黔军(王家烈)', code: '黔军', side: 'kmt', strength: '数师', color: '#8ab0cf', role: '守备遵义与娄山关' },
    { id: 'kmt_central', name: '中央军(薛岳/吴奇伟/周浑元)', code: '中央军', side: 'kmt', strength: '十余师', color: '#538ec4', role: '主力追剿与合围纵队' },
    { id: 'kmt_yunnan', name: '滇军(龙云/孙渡)', code: '滇军', side: 'kmt', strength: '三旅主力', color: '#78b0d8', role: '守备滇北与金沙江防线' }
  ];

  // Richer, historically faithful mountain-valley maneuver waypoints (no stiff straight segments!)
  const STAGE_LEGS = [
    {
      beat: 0, label: '北出遵义', color: '#e8a855',
      coords: [[106.93, 27.73], [106.86, 27.86], [106.82, 27.98], [106.82, 28.14], [106.56, 28.28], [106.25, 28.34], [105.98, 28.32]]
    },
    {
      beat: 1, label: '① 一渡赤水', color: '#f2b144',
      coords: [[105.98, 28.32], [105.92, 28.31], [105.75, 28.34], [105.52, 28.26], [105.36, 28.12]]
    },
    {
      beat: 2, label: '集结扎西', color: '#f2b144',
      coords: [[105.36, 28.12], [105.20, 27.98], [105.05, 27.85]]
    },
    {
      beat: 3, label: '② 二渡赤水·遵义大捷', color: '#ff6d45',
      coords: [[105.05, 27.85], [105.38, 27.92], [105.68, 28.08], [106.03, 28.18], [106.35, 28.22], [106.62, 28.22], [106.82, 28.14], [106.82, 27.98], [106.93, 27.73]]
    },
    {
      beat: 4, label: '③ 三渡赤水·诱敌西进', color: '#ff5238',
      coords: [[106.93, 27.73], [106.74, 27.68], [106.55, 27.74], [106.38, 27.85], [106.16, 27.88], [105.96, 27.94], [105.81, 28.04]]
    },
    {
      beat: 5, label: '④ 四渡赤水·南渡乌江', color: '#ff3b30',
      coords: [[105.81, 28.04], [105.98, 28.06], [106.15, 28.08], [106.42, 27.96], [106.58, 27.72], [106.68, 27.48], [106.77, 27.32], [106.75, 27.06]]
    },
    {
      beat: 6, label: '佯攻贵阳·调出滇军', color: '#ff7a45',
      coords: [[106.75, 27.06], [106.84, 26.86], [106.78, 26.64], [106.52, 26.44], [106.12, 26.34]]
    },
    {
      beat: 7, label: '威逼昆明·巧渡金沙江', color: '#34d399',
      coords: [[106.12, 26.34], [105.55, 26.05], [104.88, 25.82], [104.18, 25.60], [103.52, 25.38], [103.05, 25.24], [102.82, 25.56], [102.62, 25.92], [102.42, 26.30], [102.28, 26.62]]
    }
  ].map((leg) => Object.assign({}, leg, { points: projectLine(leg.coords) }));

  // Authentic Red 9th Corps NW Guizhou -> Xuanwei -> Huize -> Jinsha flank route
  const DECOY_LEG = projectLine([
    [106.15, 28.08], [106.10, 27.62], [105.75, 27.38], [105.28, 27.28],
    [104.65, 26.95], [104.10, 26.55], [103.52, 26.42], [102.92, 26.48]
  ]);

  const HISTORICAL_BEATS = [
    {
      id: 0, date: '1935.01.19', tag: '北出遵义',
      title: '遵义出发：原拟经土城北渡长江',
      summary: '遵义会议后中央红军北出娄山关、桐梓，原定自土城、赤水北渡长江入川；川军急调重兵封锁长江南岸。',
      crossingCount: 0,
      camera: { x: 675, y: 245, zoom: 1.58 },
      positions: {
        red_main: project(106.25, 28.34),
        red_9: project(106.72, 28.18),
        kmt_sichuan: project(105.68, 28.76),
        kmt_guizhou: project(107.18, 27.60),
        kmt_central: project(106.95, 26.92),
        kmt_yunnan: project(103.40, 25.70)
      },
      enemyVectors: [{ from: project(105.48, 28.86), to: project(105.84, 28.45) }],
      factNote: '史实：1935年1月19日红军分三路北进；川军在土城青杠坡一线设伏堵截。'
    },
    {
      id: 1, date: '1935.01.28–29', tag: '一渡赤水',
      title: '土城青杠坡受阻 · 一渡赤水西进',
      summary: '土城激战遇川军强援，红军果断放弃背水强渡长江，于土城、元厚一渡赤水河西入川南。',
      crossingCount: 1,
      camera: { x: 615, y: 230, zoom: 1.68 },
      positions: {
        red_main: project(105.36, 28.12),
        red_9: project(105.66, 28.28),
        kmt_sichuan: project(105.98, 28.56),
        kmt_guizhou: project(106.88, 27.80),
        kmt_central: project(106.86, 27.18),
        kmt_yunnan: project(104.05, 26.50)
      },
      enemyVectors: [
        { from: project(105.98, 28.56), to: project(105.60, 28.25) },
        { from: project(106.86, 27.18), to: project(106.48, 27.68) }
      ],
      factNote: '史实：1月29日主力西渡赤水河，变被动硬拼为主动转移。'
    },
    {
      id: 2, date: '1935.02.05–10', tag: '扎西整编',
      title: '扎西集结整编 · 敌重兵压向川南',
      summary: '红军在滇东北扎西缩编轻装；川、滇、中央军误判红军仍图北渡，重兵压向扎西，黔北遵义空虚。',
      crossingCount: 1,
      camera: { x: 585, y: 255, zoom: 1.55 },
      positions: {
        red_main: project(105.05, 27.85),
        red_9: project(105.32, 27.72),
        kmt_sichuan: project(105.38, 28.48),
        kmt_guizhou: project(107.02, 27.72),
        kmt_central: project(106.22, 27.58),
        kmt_yunnan: project(104.38, 27.28)
      },
      enemyVectors: [
        { from: project(105.38, 28.48), to: project(105.12, 28.00) },
        { from: project(104.38, 27.28), to: project(104.90, 27.72) },
        { from: project(106.22, 27.58), to: project(105.35, 27.78) }
      ],
      factNote: '史实：扎西会议决定回师东进，避实击虚直取黔北遵义。'
    },
    {
      id: 3, date: '1935.02.18–28', tag: '二渡赤水 · 遵义大捷',
      title: '二渡赤水东返 · 再克娄山关与遵义',
      summary: '红军突然回师东进，自太平渡二渡赤水，五日连克桐梓、娄山关、遵义，歼溃敌王家烈/吴奇伟部20个团！',
      crossingCount: 2,
      camera: { x: 665, y: 252, zoom: 1.62 },
      positions: {
        red_main: project(106.93, 27.73),
        red_9: project(106.66, 28.16),
        kmt_sichuan: project(105.55, 28.45),
        kmt_guizhou: project(107.35, 27.60),
        kmt_central: project(106.96, 27.26),
        kmt_yunnan: project(104.80, 27.20)
      },
      enemyVectors: [{ from: project(106.96, 27.26), to: project(106.94, 27.58) }],
      factNote: '史实：遵义战役是长征以来红军取得的最大胜利，彻底扭转被动局面。'
    },
    {
      id: 4, date: '1935.03.16–17', tag: '三渡赤水',
      title: '茅台三渡赤水 · 诱敌主力再度西调',
      summary: '蒋介石急调重兵向遵义收缩合围；红军于茅台镇三渡赤水西进古蔺，成功把敌主力再度诱向赤水西岸。',
      crossingCount: 3,
      camera: { x: 635, y: 262, zoom: 1.62 },
      positions: {
        red_main: project(105.81, 28.04),
        red_9: project(106.22, 27.84),
        kmt_sichuan: project(105.62, 28.52),
        kmt_guizhou: project(107.02, 27.65),
        kmt_central: project(106.56, 27.68),
        kmt_yunnan: project(105.05, 27.32)
      },
      enemyVectors: [
        { from: project(106.56, 27.68), to: project(106.02, 27.95) },
        { from: project(105.62, 28.52), to: project(105.75, 28.18) },
        { from: project(105.05, 27.32), to: project(105.62, 27.88) }
      ],
      factNote: '史实：三渡赤水制造“仍图北渡长江”假象，为南渡乌江腾出南线空档。'
    },
    {
      id: 5, date: '1935.03.21–31', tag: '四渡赤水 · 南渡乌江',
      title: '秘密四渡赤水 · 佯动牵制 · 主力南渡乌江',
      summary: '趁敌重兵西进合围，红军秘密东返二郎滩四渡赤水，留红九军团在乌江北岸佯动，主力直插乌江南岸！',
      crossingCount: 4,
      camera: { x: 660, y: 292, zoom: 1.48 },
      positions: {
        red_main: project(106.75, 27.06),
        red_9: project(105.75, 27.38),
        kmt_sichuan: project(105.70, 28.48),
        kmt_guizhou: project(107.18, 27.52),
        kmt_central: project(106.32, 27.82),
        kmt_yunnan: project(105.28, 27.00)
      },
      enemyVectors: [{ from: project(106.32, 27.82), to: project(105.95, 27.52) }],
      factNote: '史实：3月21–22日四渡赤水，3月31日南渡乌江，将数十万追兵甩在江北。'
    },
    {
      id: 6, date: '1935.04.02–09', tag: '佯攻贵阳',
      title: '兵临贵阳城下 · 调出滇军东援',
      summary: '红军前锋逼近贵阳，在贵阳督战的蒋介石急调云南滇军主力东援贵阳——“只要把滇军调出来，就是胜利！”',
      crossingCount: 4,
      camera: { x: 560, y: 375, zoom: 1.22 },
      positions: {
        red_main: project(106.12, 26.34),
        red_9: project(104.65, 26.95),
        kmt_sichuan: project(105.82, 28.35),
        kmt_guizhou: project(106.84, 26.68),
        kmt_central: project(106.64, 27.20),
        kmt_yunnan: project(105.25, 26.25)
      },
      enemyVectors: [{ from: project(103.85, 25.68), to: project(105.68, 26.42) }],
      factNote: '史实：滇军东调驰援贵阳，云南腹地与金沙江渡口防务瞬间空虚。'
    },
    {
      id: 7, date: '1935.04.29–05.09', tag: '巧渡金沙江 · 破围',
      title: '威逼昆明 · 北折皎平渡巧渡金沙江',
      summary: '红军从贵阳南翼大踏步西进威逼空虚的昆明，随后急折北上皎平渡，凭7只木船9天9夜全部渡过金沙江，彻底跳出合围！',
      crossingCount: 4,
      camera: { x: 500, y: 315, zoom: 1.0 },
      positions: {
        red_main: project(102.28, 26.62),
        red_9: project(102.92, 26.48),
        kmt_sichuan: project(105.62, 28.68),
        kmt_guizhou: project(106.82, 26.65),
        kmt_central: project(104.88, 26.02),
        kmt_yunnan: project(104.12, 25.55)
      },
      enemyVectors: [{ from: project(104.88, 26.02), to: project(103.55, 25.45) }],
      factNote: '史实：1935年5月9日红军主力全部渡过金沙江，取得战略转移决定性胜利。'
    }
  ];

  const CF_DIRECT_YANGTZE_LEG = projectLine([
    [106.93, 27.73], [106.82, 28.14], [106.35, 28.32], [105.92, 28.31], [105.78, 28.56], [105.82, 28.74]
  ]);
  const CF_NO_FEINT_LEG = projectLine([
    [106.75, 27.06], [105.82, 26.86], [104.85, 26.68], [103.85, 26.54], [102.95, 26.42]
  ]);

  const SCENARIOS = {
    historical: { id: 'historical', label: '历史真实路线', ruleClass: 'R0 史实复现 · R1 空间包围度' },
    direct_yangtze: { id: 'direct_yangtze', label: '反事实 A · 土城强渡长江', ruleClass: 'R2 反事实教学推演（非史实）' },
    no_guiyang_feint: { id: 'no_guiyang_feint', label: '反事实 B · 不佯攻贵阳直进', ruleClass: 'R2 反事实教学推演（非史实）' }
  };

  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  function evaluateCampaign(beatIdx, scenarioId) {
    const idx = Math.max(0, Math.min(HISTORICAL_BEATS.length - 1, beatIdx || 0));
    const scId = SCENARIOS[scenarioId] ? scenarioId : 'historical';
    const base = HISTORICAL_BEATS[idx];

    const positions = {};
    Object.keys(base.positions).forEach((k) => { positions[k] = base.positions[k].slice(); });
    let enemyVectors = base.enemyVectors.map((v) => ({ from: v.from.slice(), to: v.to.slice() }));
    let completedLegs = STAGE_LEGS.slice(0, idx);
    let activeLeg = STAGE_LEGS[idx];
    let decoyPoints = idx >= 5 ? DECOY_LEG.slice(0, Math.min(DECOY_LEG.length, (idx - 4) * 3)) : [];
    let title = base.title;
    let summary = base.summary;
    let crossingCount = base.crossingCount;
    let outcomeLabel = idx === 7 ? '成功破围 · 巧渡金沙江' : '机动穿插中';

    if (scId === 'direct_yangtze' && idx >= 1) {
      positions.red_main = project(105.82, 28.72);
      positions.red_9 = project(105.92, 28.52);
      positions.kmt_sichuan = project(105.78, 28.94);
      positions.kmt_central = project(106.22, 28.54);
      positions.kmt_guizhou = project(106.18, 28.24);
      positions.kmt_yunnan = project(105.35, 28.42);
      completedLegs = [STAGE_LEGS[0]];
      activeLeg = { beat: idx, label: '反事实A·强渡长江受阻', color: '#ff3b30', points: CF_DIRECT_YANGTZE_LEG };
      decoyPoints = [];
      enemyVectors = [
        { from: positions.kmt_sichuan, to: project(105.82, 28.79) },
        { from: positions.kmt_central, to: project(105.92, 28.68) },
        { from: positions.kmt_yunnan, to: project(105.68, 28.62) }
      ];
      crossingCount = 0;
      title = '[反事实A] 强渡长江受阻于川南河谷';
      summary = '教学假设：放弃西渡赤水而硬闯长江，面临川军北岸封锁与中央军/黔军南翼合拢，陷入背水合围。';
      outcomeLabel = 'R2 假设高危 · 背水合围收紧';
    } else if (scId === 'no_guiyang_feint' && idx >= 6) {
      positions.kmt_yunnan = project(102.62, 26.36);
      positions.red_main = idx === 6 ? project(104.60, 26.66) : project(102.95, 26.42);
      positions.kmt_central = idx === 6 ? project(105.42, 26.78) : project(103.58, 26.48);
      completedLegs = STAGE_LEGS.slice(0, 6);
      activeLeg = {
        beat: idx, label: '反事实B·直扑金沙江遭堵截', color: '#a78bfa',
        points: idx === 6 ? CF_NO_FEINT_LEG.slice(0, 3) : CF_NO_FEINT_LEG
      };
      enemyVectors = [
        { from: positions.kmt_yunnan, to: project(102.84, 26.40) },
        { from: positions.kmt_central, to: [positions.red_main[0] + 16, positions.red_main[1] + 2] }
      ];
      title = '[反事实B] 未佯攻贵阳 · 滇军扼守金沙江';
      summary = '教学假设：跳过贵阳佯攻导致滇军主力未东调，仍重兵封锁皎平渡；东路追兵紧咬，渡江窗口大幅压缩。';
      outcomeLabel = 'R2 假设受阻 · 滇军锁死渡口';
    }

    const redPos = positions.red_main;
    const jiaopingPos = project(102.42, 26.30);
    const kmtIds = ['kmt_sichuan', 'kmt_guizhou', 'kmt_central', 'kmt_yunnan'];
    const dists = kmtIds.map((id) => Math.round(dist(redPos, positions[id])));
    const minEnemyDist = Math.min(...dists);
    const avgEnemyDist = Math.round(dists.reduce((a, b) => a + b, 0) / dists.length);
    const yunnanToJiaoping = Math.round(dist(positions.kmt_yunnan, jiaopingPos));

    const rawRisk = Math.round(Math.max(8, Math.min(96, 118 - minEnemyDist * 0.56 - avgEnemyDist * 0.10)));
    const encirclementRisk = (scId === 'historical' && idx === 7) ? 8 : (scId === 'historical' && idx === 3 ? 34 : rawRisk);
    const maneuverInitiative = 100 - encirclementRisk;

    return {
      beatIndex: idx, date: base.date,
      tag: scId === 'historical' ? base.tag : SCENARIOS[scId].label.split(' · ')[0],
      title, summary, factNote: base.factNote,
      scenarioId: scId, scenario: SCENARIOS[scId], camera: base.camera,
      crossingCount, positions, completedLegs, activeLeg, decoyPoints, enemyVectors,
      metrics: { crossingCount, minEnemyDist, avgEnemyDist, encirclementRisk, maneuverInitiative, yunnanToJiaoping, outcomeLabel }
    };
  }

  function getActorInspector(actorId, state) {
    const actor = ACTORS.find((a) => a.id === actorId) || ACTORS[0];
    const pos = state.positions[actor.id];
    const dRed = actor.id === 'red_main' ? 0 : Math.round(dist(pos, state.positions.red_main));
    const metric = actor.id === 'red_main'
      ? `渡赤水 ${state.metrics.crossingCount} 次 · 机动主动权 ${state.metrics.maneuverInitiative}/100`
      : `距红军主力 ${dRed} 空间单位 · ${actor.strength}`;
    const detail = actor.id === 'kmt_yunnan'
      ? `距金沙江皎平渡 ${state.metrics.yunnanToJiaoping} 单位。${state.scenarioId === 'no_guiyang_feint' ? '反事实B下未东援贵阳，重兵封锁渡口。' : '历史上被佯攻贵阳调离滇北防线。'}`
      : `${actor.role}。当前处于 ${state.date}（${state.tag}）。`;
    const formula = state.scenarioId === 'historical'
      ? 'R0 史实地理坐标与阶段 + R1 空间距离包围代理'
      : 'R2 反事实教学推演（简化空间规则，非排他性历史定论）';
    return Object.assign({}, actor, { metric, detail, formula });
  }

  function createController(initialBeat) {
    let beatIndex = Math.max(0, Math.min(HISTORICAL_BEATS.length - 1, initialBeat ?? 3));
    let scenarioId = 'historical';
    let selectedActor = 'red_main';

    return {
      WORLD, BORDERS, PROVINCE_LABELS, RIVERS, LANDMARKS, ELEVATION_CENTERS,
      ACTORS, STAGE_LEGS, DECOY_LEG, CF_DIRECT_YANGTZE_LEG, CF_NO_FEINT_LEG,
      BEATS: HISTORICAL_BEATS, SCENARIOS, project,
      getBeatIndex: () => beatIndex,
      getScenarioId: () => scenarioId,
      getSelectedActor: () => selectedActor,
      selectActor: (id) => { selectedActor = id; },
      setBeat: (idx) => { beatIndex = Math.max(0, Math.min(HISTORICAL_BEATS.length - 1, idx)); return evaluateCampaign(beatIndex, scenarioId); },
      setScenario: (scId) => { scenarioId = SCENARIOS[scId] ? scId : 'historical'; return evaluateCampaign(beatIndex, scenarioId); },
      evaluate: () => evaluateCampaign(beatIndex, scenarioId),
      inspectActor: (id) => getActorInspector(id || selectedActor, evaluateCampaign(beatIndex, scenarioId))
    };
  }

  global.ChishuiGeoModel = {
    WORLD, BORDERS, RIVERS, LANDMARKS, ACTORS, STAGE_LEGS, BEATS: HISTORICAL_BEATS, SCENARIOS, evaluateCampaign, createController
  };
})(typeof window !== 'undefined' ? window : globalThis);
