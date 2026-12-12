(() => {
  'use strict';

  const pair = (en, zh) => ({en, zh});
  const byId = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const setText = (node, value) => {
    const plain = Lab.L(value);
    if (node.textContent !== plain) node.textContent = plain;
  };
  const setPressed = (buttons, key, value) => {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === String(value))));
  };

  const plots = [pair('Forest', '森林'), pair('3-year cocoa', '3 年可可林'),
    pair('15-year cocoa', '15 年可可林'), pair('30-year cocoa', '30 年可可林')];
  const depths = [[0, 10], [10, 20], [20, 60], [0, 60]];
  const depthLabels = depths.map(([top, bottom]) => pair(`${top}–${bottom} cm`, `${top}–${bottom} 厘米`));
  const depthText = depth => Lab.L(depthLabels[depth]);
  const leafNotes = [
    pair('The green leaf contains carbon that the tree took up as carbon dioxide from the air.', '这片绿叶里的碳，来自树吸收的空气中的二氧化碳。'),
    pair('The leaf drops and joins the litter, the layer of fallen leaves and twigs.', '叶片落到地面，成为凋落物的一部分。凋落物是堆积在地上的枯枝落叶。'),
    pair('Fungi and bacteria start breaking the leaf down. They release some of its carbon as carbon dioxide.', '真菌和细菌开始分解叶片。其中一部分碳以二氧化碳的形式释放。'),
    pair('Some carbon reaches the air. Some remains in organic matter in the soil.', '一部分碳回到空气，一部分留在土壤有机物中。')
  ];
  const termPinyin = [
    ['canopy-definition', '林冠开度', 'lín guān kāi dù'],
    ['core-definition', '土芯', 'tǔ xīn'],
    ['litter-definition', '凋落物', 'diāo luò wù'],
    ['sequence-definition', '时序样地法', 'shí xù yàng dì fǎ']
  ];
  const mapStops = {
    belt: pair('Find the triangles north of the Gulf of Guinea. They sit within Ghana’s humid cocoa-growing belt.', '顺着几内亚湾往北看。三角形标出的社区就在加纳湿润的可可种植带内。'),
    kumasi: pair('Kumasi is in the Ashanti Region. The soil plots were near this city. The triangles come from a separate, wider shade-tree survey.', '库马西位于阿散蒂地区。土壤研究的样地在这座城市附近。三角形标出的地点来自另一项范围更广的遮荫树调查。')
  };
  const copy = {
    same: pair('Same group selected on both sides.', '两侧选中了同一组样地。'),
    detected: pair('Study detected a difference for this pair.', '研究检出了这两组的明确差异。'),
    unclear: pair('Study found no clear difference for this pair.', '研究未检出这两组的明确差异。'),
    pinned: pair('Comparison saved to the field notebook.', '对比已保存到调查笔记。'),
    repinned: pair('The notebook now shows the latest comparison for this indicator.', '笔记已更新为这项指标的最新对比。'),
    empty: pair('Pin a comparison to bring its readings here.', '保存一条对比后，就能在这里查看读数。'),
    voiceError: pair('Audio is unavailable on this device.', '当前设备无法播放朗读。'),
    voiceSettings: pair('Read-aloud voice', '朗读声音设置'),
    plotCount: pair('3 plots', '3 块样地'),
    carbon: pair('Soil organic carbon stock', '土壤有机碳储量'),
    canopy: pair('Canopy openness', '林冠开度'),
    phosphorus: pair('Available phosphorus stock', '有效磷储量'),
    canopyUnit: pair('Percent of sky visible through the canopy', '透过林冠可见的天空比例（百分比）'),
    phosphorusUnit: pair('Kilograms per hectare at the selected depth', '所选土层每公顷的千克数'),
    comparison: pair('{a} versus {b}. {layer}. {av} versus {bv} {unit}.', '{a}与{b}。{layer}。{av} 对比 {bv} {unit}。'),
    above: pair('Above ground', '地面上方'),
    carbonSpoken: pair('metric tons of carbon per hectare', '吨碳／公顷'),
    canopySpoken: pair('percent', '百分比'),
    phosphorusSpoken: pair('kilograms of available phosphorus per hectare', '千克有效磷／公顷'),
    observe: pair('{plot}. {layer}. {indicator}, {mean}, plus or minus {error}, {unit}.', '{plot}。{layer}。{indicator}，{mean}，正负 {error}，单位为{unit}。'),
    photoAlt: pair('Green cocoa pods grow directly from a tree trunk above a leafy forest floor.', '绿色可可果实直接长在树干上，地面铺着枯叶。'),
    plots: pair('These four groups were sampled during the same study. The cocoa ages describe how long different farms had grown cocoa.', '同一项研究调查了这四组样地。三种林龄表示不同地块已种植可可的年数。'),
    visits: pair('The follow-up compared two visits to the same farms, fifteen years apart. This example follows the youngest group.', '后续研究对比了同一批可可林相隔十五年的两次取样。这里展示的是最年轻的一组。')
  };

  // Dawoe, tables 4.6, 4.7 and 5.2. Each entry is mean, standard error and Tukey group.
  // A shared letter means the paper did not find a clear difference for that pair.
  const readings = {
    carbon: {
      unit: copy.carbonSpoken,
      max: 70,
      rows: [
        [['29.8', '0.40', 'a'], ['21.6', '0.51', 'b'], ['25.5', '1.77', 'ab'], ['26.0', '2.56', 'ab']],
        [['15.8', '5.10', 'a'], ['10.4', '4.53', 'a'], ['9.29', '0.73', 'a'], ['12.8', '2.97', 'a']],
        [['21.8', '4.99', 'a'], ['17.0', '1.35', 'a'], ['22.5', '1.08', 'a'], ['24.8', '5.00', 'a']],
        [['67.4', '1.1', 'a'], ['49.0', '2.33', 'a'], ['57.3', '0.23', 'a'], ['63.6', '1.1', 'a']]
      ]
    },
    canopy: {
      unit: copy.canopySpoken,
      max: 100,
      rows: [[['12.7', '2.34', 'a'], ['14.8', '1.88', 'b'], ['9.7', '1.58', 'c'], ['12.3', '1.95', 'a']]]
    },
    phosphorus: {
      unit: copy.phosphorusSpoken,
      max: 12,
      rows: [
        [['2.09', '1.00', 'a'], ['2.46', '1.08', 'a'], ['2.23', '0.26', 'a'], ['2.31', '0.24', 'a']],
        [['3.02', '1.24', 'a'], ['1.86', '0.72', 'a'], ['1.46', '0.78', 'a'], ['0.75', '0.16', 'a']],
        [['6.38', '3.42', 'a'], ['5.30', '1.80', 'a'], ['2.62', '2.02', 'a'], ['0.44', '0.55', 'b']],
        [['11.5', '1.44', 'a'], ['9.6', '1.61', 'a'], ['6.3', '0.96', 'ab'], ['3.5', '0.45', 'b']]
      ]
    }
  };

  const question = (q, options, explain) => ({q, options, answer: 0, explain});
  const questions = [
    question(
      pair('Where are the cocoa-growing communities on the map?', '地图上的可可种植社区位于哪里？'),
      [pair('In southern Ghana, near the Gulf of Guinea', '加纳南部，靠近几内亚湾'), pair('In the Sahara', '撒哈拉沙漠'), pair('On the Mediterranean coast', '地中海沿岸'), pair('At Africa’s southern tip', '非洲大陆的最南端')],
      pair('The sites lie in Ghana’s warm, humid south in West Africa.', '这些地点位于西非加纳温暖湿润的南部。')
    ),
    question(
      pair('Which two layers make a matched-depth comparison?', '哪一组可以用来比较同一深度的土层？'),
      [pair('Forest 0–10 cm and cocoa 0–10 cm', '森林和可可林的 0–10 厘米土层'), pair('Forest 0–10 cm and cocoa 10–20 cm', '森林 0–10 厘米与可可林 10–20 厘米'), pair('Forest 0–60 cm and cocoa 20–60 cm', '森林 0–60 厘米与可可林 20–60 厘米'), pair('Forest canopy and cocoa soil at 10–20 cm', '森林林冠与可可林 10–20 厘米土层')],
      pair('Matching the top and bottom depths gives both plots the same sampling interval.', '上下界深度都相同，两块地取样的深度范围才一致。')
    ),
    question(
      pair('How can clearing a forest make soil poorer?', '砍伐森林为什么可能让土壤变得贫瘠？'),
      [pair('Less litter and fewer roots can leave topsoil exposed to erosion.', '落叶和根系减少，表土更容易流失。'), pair('Clearing makes more leaves fall every year.', '砍伐会让每年的落叶变多。'), pair('Rain can no longer fall on cleared land.', '雨下不到砍过树的地上。'), pair('Clearing immediately removes all carbon from the soil.', '砍伐会立刻带走土壤里所有的碳。')],
      pair('Roots and litter can hold soil in place. Heavy rain can more easily wash exposed topsoil away.', '根系和凋落物能保护土壤。大雨更容易冲走裸露的表土。')
    ),
    question(
      pair('What does a smaller canopy openness value mean?', '林冠开度较小，表示什么？'),
      [pair('Less sky is visible through the leaves and branches.', '透过枝叶能看到的天空较少。'), pair('The soil sample was taken deeper.', '土样取自更深的地方。'), pair('The trees store less carbon in their roots.', '树根储存的碳较少。'), pair('There are fewer kinds of nutrients in the soil.', '土壤里的养分种类较少。')],
      pair('Canopy openness measures the visible sky. Soil properties need measurements underground.', '林冠开度衡量能看到多少天空。土壤的性质需要在地下取样测量。')
    ),
    question(
      pair('What do the ages 3, 15 and 30 mean in this study?', '在这项研究中，3 年、15 年、30 年是什么意思？'),
      [pair('Years since different sites were converted to cocoa', '不同地块改种可可后的年数'), pair('Three return visits to the same field', '对同一块地的三次回访'), pair('Three depths of one soil core', '同一根土芯的三个深度'), pair('The ages of the soil itself', '土壤本身的年龄')],
      pair('A chronosequence compares different plots of known ages. Repeat visits would follow the same marked plots.', '时序样地法比较林龄已知的不同样地。回访则是追踪同一批标记样地。')
    ),
    question(
      pair('How can a fallen leaf contribute carbon to soil?', '落叶怎样给土壤补充碳？'),
      [pair('Decomposers break it down. Some carbon stays in soil organic matter.', '分解者把它分解，其中一部分碳留在土壤有机物中。'), pair('All its carbon stays locked in the whole leaf.', '所有碳都一直留在完整的叶片里。'), pair('The leaf turns directly into phosphorus.', '叶片直接变成磷。'), pair('The leaf takes all its carbon back into the tree.', '叶片把所有的碳都带回树里。')],
      pair('Some carbon returns to the air. Some enters soil organic matter as litter and roots decay.', '凋落物和枯根分解时，有些碳回到空气，有些进入土壤有机物。')
    ),
    question(
      pair('At 0–60 cm, 3-year cocoa averaged 49.0 tons of carbon per hectare. The 30-year group averaged 63.6. What does the study support?', '0–60 厘米土层中，3 年可可林平均每公顷储碳 49.0 吨，30 年组是 63.6 吨。哪种说法有研究证据？'),
      [pair('The older group had a higher mean. The study found no clear difference for this pair.', '较老一组的均值更高，但研究未检出这两组的明确差异。'), pair('One farm gained exactly 14.6 tons per hectare.', '同一块可可林每公顷恰好增加了 14.6 吨。'), pair('The older plots were identical to the forest.', '较老的一组样地与森林完全一样。'), pair('The study proved that canopy openness caused the higher value.', '研究证明均值较高是林冠开度造成的。')],
      pair('Different averages describe the samples. Here, the study’s statistical comparison did not establish a clear difference.', '均值可以描述样地的读数。这里的统计比较没有确认这两组存在明确差异。')
    ),
    question(
      pair('A cocoa plot’s soil carbon is close to the forest’s. What would strengthen a claim of recovery?', '一组可可林的土壤碳储量接近森林。什么能让恢复的判断更扎实？'),
      [pair('Track the same plots and measure more soil indicators.', '回访同一批样地，并多测几项土壤指标。'), pair('Use one photo of the canopy as the only evidence.', '只用一张林冠照片作证据。'), pair('Compare a shallow layer with a much deeper layer.', '把浅土层和深得多的土层放在一起比较。'), pair('Assume similar carbon means all nutrients have returned.', '只要碳储量接近，就认定各种养分都已恢复。')],
      pair('Repeat measurements show changes at the same sites. Other readings can reveal what a carbon measurement misses.', '回访能显示同一地点的变化，其他指标能补充单看碳储量时遗漏的信息。')
    )
  ];

  function seeded(seed) {
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function drawMap(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f1ead2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Trace the coastline and western edge from Fig. 1. Marker positions use the same source coordinates.
    ctx.translate(-57, -23);
    const coast = 'L133 384 L207 390 L227 411 L264 426 L298 415 L326 400 L370 380 L406 366 L440 348 L489 339 L516 324 L546 308 L606 303 L665 283 L695 260 L750 253';
    const sea = new Path2D(`M57 381 ${coast} L750 442 L57 442 Z`);
    const land = new Path2D(`M189 23 L170 51 L166 83 L150 111 L140 133 L116 160 L112 193 L122 210 L122 239 L137 264 L136 285 L151 303 L147 329 L161 342 L177 361 L166 382 ${coast} L750 23 Z`);
    ctx.fillStyle = '#b9d7d8';
    ctx.fill(sea);
    ctx.fillStyle = '#e9edd3';
    ctx.fill(land);
    ctx.strokeStyle = '#708c7d';
    ctx.lineWidth = 2.5;
    ctx.stroke(land);
    ctx.strokeStyle = '#476f6630';
    ctx.beginPath();
    for (const x of [146, 277, 408, 539, 670]) {
      ctx.moveTo(x, 23);
      ctx.lineTo(x, 441);
    }
    for (const y of [149, 272, 394]) {
      ctx.moveTo(57, y);
      ctx.lineTo(749, y);
    }
    ctx.stroke();
    const sites = [[138,169], [168,194], [165,217], [228,188], [216,216], [158,265], [195,254], [320,146], [300,186], [339,256]];
    ctx.fillStyle = '#17523d';
    ctx.strokeStyle = '#f3f7dc';
    ctx.lineWidth = 2.2;
    for (const [x, y] of sites) {
      ctx.beginPath();
      ctx.moveTo(x, y - 8);
      ctx.lineTo(x + 8, y + 6);
      ctx.lineTo(x - 8, y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#793e27';
    ctx.beginPath();
    ctx.arc(325, 186, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const foliage = ['#163e32', '#326547', '#557b49', '#789755', '#a2ad60', '#233f2d'];
  function drawLeaf(ctx, x, y, length, width, angle, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, length, width, angle, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawFoliage(seed) {
    const tile = document.createElement('canvas');
    tile.width = 160;
    tile.height = 94;
    const ctx = tile.getContext('2d');
    const random = seeded(seed);
    for (let i = 0; i < 105; i++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random());
      drawLeaf(ctx, 80 + Math.cos(angle) * distance * 62, 47 + Math.sin(angle) * distance * 32,
        4 + random() * 14, 2 + random() * 6, angle, foliage[i % foliage.length]);
    }
    return tile;
  }

  function drawSoilTexture() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 100;
    const ctx = tile.getContext('2d');
    const random = seeded(667);
    const grains = ['#d29b6355', '#251d1a7a', '#e3b17c58', '#26170d42'];
    for (let i = 0; i < 85; i++) {
      drawLeaf(ctx, 3 + random() * 94, 3 + random() * 94, .5 + random() * 2.8,
        .45 + random() * 1.2, random() * 6, grains[i % grains.length]);
    }
    return tile;
  }

  // Each scene is a cached bitmap. Soil and foliage textures are reused across scenes.
  function drawPlot(index, crowns, soilTexture) {
    const image = document.createElement('canvas');
    image.width = 470;
    image.height = 460;
    const ctx = image.getContext('2d');
    const random = seeded(667 + index * 331);
    const ground = 217;
    const sky = ctx.createLinearGradient(0, 0, 410, ground);
    sky.addColorStop(0, '#183d37');
    sky.addColorStop(.49, ['#a8bf77', '#d8d797', '#8ca66c', '#b0c177'][index]);
    sky.addColorStop(1, '#284d36');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 470, ground);

    const path = (coords, stroke, width) => {
      ctx.beginPath();
      ctx.moveTo(coords[0], coords[1]);
      ctx.bezierCurveTo(...coords.slice(2));
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.stroke();
    };
    const leaf = (...args) => drawLeaf(ctx, ...args);
    function crown(x, y, width, height) {
      const tile = crowns[Math.floor(random() * crowns.length)];
      ctx.drawImage(tile, x - width, y - height, width * 2, height * 2);
    }
    ctx.globalAlpha = .3;
    for (let i = 0; i < 15; i++) {
      const x = 15 + i * 32 + random() * 10;
      path([x, ground, x + 10, 161, x - 9, 92, x + 7, 35], '#375943', 3 + random() * 7);
      crown(x, 95 + random() * 50, 38, 27);
    }
    ctx.globalAlpha = .2;
    const ray = ctx.createLinearGradient(235, 15, 166, ground);
    ray.addColorStop(0, '#ffef99');
    ray.addColorStop(1, '#ffef9900');
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(255, 0);
    ctx.lineTo(301, 0);
    ctx.lineTo(199, ground);
    ctx.lineTo(91, ground);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    const trunks = [[65, 157, 387, 457], [37, 420], [51, 117, 366, 449], [46, 391, 462]][index];
    trunks.forEach((x, i) => {
      const lean = i % 2 ? 17 : -15;
      const end = 3 + random() * 57;
      path([x, ground + 2, x + lean, 149, x - lean, 65, x + lean, end], '#423b29', 14 + random() * 10);
      path([x - 4, ground, x + lean - 4, 142, x - lean - 4, 68, x + lean - 3, end], '#75674a', 3);
      path([x, 139, x + 19, 106, x + 46, 82, x + 79, 44], '#484a31', 8);
      path([x, 125, x - 14, 89, x - 30, 92, x - 55, 66], '#4b5034', 8);
      crown(x - 26, end + 22, 72, 43);
      crown(x + 51, end + 20, 76, 38);
    });
    crown(237, 7, index === 1 ? 45 : 110, 39);

    const understory = [[85, 422], [99, 224, 365], [101, 222, 353], [99, 240, 366]][index];
    understory.forEach((x, i) => {
      const h = 64 + 25 * random() + index * 7;
      const y = ground - h;
      path([x, ground, x - 2, ground - 28, x + 7, y + 22, x - 7, y], '#52402a', 8);
      path([x, y + 41, x - 11, y + 23, x - 28, y + 12, x - 44, y + 8], '#705534', 4);
      path([x, y + 40, x + 10, y + 28, x + 29, y + 18, x + 41, y + 9], '#5d4b31', 5);
      crown(x, y, 53 + i * 2, 30);
      if (!index) return;
      for (let pod = 0; pod < 3; pod++) {
        const px = x + (pod % 2 ? 8 : -5);
        const py = ground - 20 - pod * 12 - index * 2;
        leaf(px, py, 5, 11, pod % 2 ? -.32 : .44, pod % 2 ? '#e7ae4b' : '#b97939');
        path([px, py - 8, px - 2, py - 5, px - 2, py + 4, px, py + 8], '#f3ca73', 1.2);
      }
    });
    for (let i = 0; i < 72; i++) {
      const x = random() * 470;
      const y = ground - random() * 15;
      leaf(x, y, 3 + random() * 10, 1.5 + random() * 3, random() * 6, foliage[i % foliage.length]);
    }

    const earth = ctx.createLinearGradient(0, ground, 0, 460);
    earth.addColorStop(0, '#473025');
    earth.addColorStop(.26, '#65422e');
    earth.addColorStop(.62, '#926343');
    earth.addColorStop(1, '#644431');
    ctx.fillStyle = earth;
    ctx.fillRect(0, ground, 470, 243);
    for (let layer = 0; layer < 9; layer++) {
      const y = ground + 8 + layer * 25;
      path([-5, y, 125, y - 15, 298, y + 17, 475, y - 5], layer % 2 ? '#ba8c5a35' : '#d9a67042', 1.3);
    }
    const texture = ctx.createPattern(soilTexture, 'repeat');
    ctx.fillStyle = texture;
    ctx.fillRect(0, ground, 470, 243);
    for (let i = 0; i < 95; i++) {
      leaf(random() * 470, ground - 2 + random() * 10, 3 + 8 * random(), 1.4, random() * 1.2 - .6,
        ['#5b472a', '#ba8546', '#e2a564', '#30402b'][i % 4]);
    }
    [...trunks, ...understory].forEach((x, i) => {
      for (let j = 0; j < 4; j++) {
        const direction = j % 2 ? 1 : -1;
        const spread = direction * (18 + random() * 62);
        const length = 38 + 59 * random();
        path([x, ground + 3, x + spread * .22, ground + 27, x + spread * .73, ground + length * .6,
          x + spread, ground + length], i % 2 ? '#c89460aa' : '#946f4fc9', 1.2 + random() * 2.2);
        path([x + spread * .41, ground + length * .53, x + spread * .95, ground + length * .59,
          x + spread * 1.04, ground + length * .8, x + spread * 1.26, ground + length * .83], '#deb08177', 1.2);
      }
    });

    const coreX = 203;
    const coreWidth = 64;
    const coreLength = 219;
    ctx.fillStyle = '#241c1b80';
    ctx.fillRect(coreX + 9, ground + 6, coreWidth, coreLength);
    const core = ctx.createLinearGradient(coreX, ground, coreX + coreWidth, ground);
    core.addColorStop(0, '#301f1c');
    core.addColorStop(.25, '#784d34');
    core.addColorStop(.64, '#a87850');
    core.addColorStop(1, '#483627');
    ctx.fillStyle = core;
    ctx.fillRect(coreX, ground, coreWidth, coreLength);
    ctx.fillStyle = texture;
    ctx.fillRect(coreX, ground, coreWidth, coreLength);
    ctx.strokeStyle = '#eddab68c';
    ctx.lineWidth = 2;
    ctx.strokeRect(coreX, ground, coreWidth, coreLength);
    leaf(coreX + coreWidth / 2, ground + 1, coreWidth / 2, 7, 0, '#966e45');
    ctx.strokeStyle = '#f8daae';
    ctx.stroke();
    ctx.strokeStyle = '#ffe9bdae';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 12; i++) {
      const y = ground + i * coreLength / 12;
      const tick = i === 0 || i === 2 || i === 4 || i === 12 ? 19 : 8;
      ctx.beginPath();
      ctx.moveTo(coreX + coreWidth + 4, y);
      ctx.lineTo(coreX + coreWidth + 4 + tick, y);
      ctx.stroke();
    }
    return image;
  }

  Lab.ready(() => {
    const heading = document.querySelector('.cocoa-intro h1');
    const crumb = document.querySelector('.lab-nav .crumb');
    const navigationLabels = [
      ['.lab-nav .home', Lab.UI.home], ['.lab-nav .crumb a', Lab.subject],
      ['.lab-nav .lab-voice', copy.voiceSettings], ['.lab-nav .lab-theme', Lab.UI.theme]
    ];
    // The catalog can keep an unpublished lesson out of the shared breadcrumb.
    if (crumb && !crumb.querySelector('.t')) {
      const trail = document.createElement('span');
      const name = document.createElement('span');
      trail.className = 't';
      name.dataset.zh = heading.dataset.zh;
      name.dataset.en = heading.dataset.en;
      name.textContent = Lab.L(heading.dataset);
      trail.append('/ ', name);
      crumb.append(trail);
    }
    const selectors = [byId('plot-a'), byId('plot-b')];
    const scenes = [byId('scene-a'), byId('scene-b')];
    const sceneNames = [byId('scene-name-a'), byId('scene-name-b')];
    const depthInput = byId('depth');
    const leafInput = byId('leaf-step');
    const second = byId('second-reading');
    const deskStatus = byId('desk-status');
    const cards = [byId('carbon-card'), byId('second-card')];
    const pinned = new Map();
    const images = [];
    const crowns = [211, 439, 667].map(drawFoliage);
    const soilTexture = drawSoilTexture();
    const fieldScene = document.querySelector('.scene-pair');
    const leafStage = byId('leaf-stage');
    const leafCaption = byId('leaf-caption');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let mapStop = 'belt';
    let design = 'plots';
    let voiceRequest = 0;
    let status = null;
    let leafPreviewDone = false;
    let leafTimers = [];

    for (const [side, select] of selectors.entries()) {
      plots.forEach((plot, index) => select.add(new Option(Lab.L(plot), index)));
      select.value = side === 0 ? '0' : '2';
    }
    const shortcuts = byId('depth-shortcuts');
    depths.forEach((_, depth) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.depth = depth;
      shortcuts.append(button);
    });
    const depthButtons = all('[data-depth]');
    const leafButtons = all('[data-leaf]');
    const mapButtons = all('[data-map]');
    const designButtons = all('[data-design]');
    drawMap(byId('map-image'));
    const measureRows = cards.map(card => {
      const host = card.querySelector('.measure-bars');
      return ['A', 'B'].map(letter => {
        const row = document.createElement('div');
        row.className = 'measure-row';
        row.innerHTML = '<b></b><span class="track" aria-hidden="true"><i></i></span><strong></strong>';
        row.firstElementChild.textContent = letter;
        host.append(row);
        return {bar: row.querySelector('.track'), number: row.querySelector('strong')};
      });
    });

    function comparison(key) {
      const selected = selectors.map(node => Number(node.value));
      const soilDepth = Number(depthInput.value);
      const row = readings[key].rows[key === 'canopy' ? 0 : soilDepth];
      const values = selected.map(index => row[index]);
      const shared = [...values[0][2]].some(letter => values[1][2].includes(letter));
      const finding = selected[0] === selected[1] ? copy.same : shared ? copy.unclear : copy.detected;
      return {key, selected, soilDepth, values, finding};
    }
    const layerName = current => current.key === 'canopy' ? Lab.L(copy.above) : depthText(current.soilDepth);
    const numberWithError = value => value[0] + ' ± ' + value[1];

    function renderField() {
      const soilDepth = Number(depthInput.value);
      const [top, bottom] = depths[soilDepth];
      const caption = depthText(soilDepth);
      depthInput.setAttribute('aria-valuetext', caption);
      byId('depth-value').textContent = caption;
      setPressed(depthButtons, 'depth', soilDepth);
      depthButtons.forEach((button, index) => { button.textContent = depthText(index); });
      scenes.forEach((canvas, side) => {
        const index = Number(selectors[side].value);
        const scene = canvas.parentElement;
        scene.style.setProperty('--sample-top', (217 + top / 60 * 219) / 460 * 100 + '%');
        scene.style.setProperty('--sample-height', (bottom - top) / 60 * 219 / 460 * 100 + '%');
        if (canvas.dataset.plot !== String(index)) {
          images[index] ||= drawPlot(index, crowns, soilTexture);
          canvas.getContext('2d').drawImage(images[index], 0, 0);
          canvas.dataset.plot = index;
        }
        setText(sceneNames[side], plots[index]);
      });
      const secondKey = second.value;
      setText(cards[1].querySelector('.read-unit'), secondKey === 'canopy' ? copy.canopyUnit : copy.phosphorusUnit);
      ['carbon', secondKey].forEach((key, index) => {
        const current = comparison(key);
        const maximum = readings[key].max;
        measureRows[index].forEach(({number, bar}, side) => {
          const value = current.values[side];
          number.textContent = numberWithError(value);
          bar.style.setProperty('--measure', Number(value[0]) / maximum * 100 + '%');
        });
        setText(cards[index].querySelector('.study-finding'), current.finding);
      });
    }

    function renderPins() {
      const list = byId('pin-list');
      list.replaceChildren();
      if (!pinned.size) {
        const hint = document.createElement('li');
        hint.textContent = Lab.L(copy.empty);
        list.append(hint);
      }
      for (const current of pinned.values()) {
        const [a, b] = current.selected.map(index => Lab.L(plots[index]));
        const item = document.createElement('li');
        const name = document.createElement('strong');
        const observation = document.createElement('p');
        const finding = document.createElement('p');
        name.textContent = Lab.L(copy[current.key]);
        observation.dataset.noread = '';
        observation.textContent = Lab.fmt(copy.comparison, {
          a, b, layer: layerName(current), av: numberWithError(current.values[0]),
          bv: numberWithError(current.values[1]), unit: Lab.L(readings[current.key].unit)
        });
        finding.textContent = Lab.L(current.finding);
        item.append(name, observation, finding);
        list.append(item);
      }
    }

    function renderLeaf() {
      const stage = Number(leafInput.value);
      leafStage.dataset.stage = stage;
      const label = Lab.L(leafButtons[stage].dataset);
      leafInput.setAttribute('aria-valuetext', label);
      byId('leaf-value').textContent = label;
      setPressed(leafButtons, 'leaf', stage);
      setText(leafCaption, leafNotes[stage]);
    }

    function stopLeafPreview() {
      leafPreviewDone = true;
      leafTimers.forEach(timer => clearTimeout(timer));
      leafTimers = [];
    }

    function playLeafPreview() {
      if (leafPreviewDone || motion.matches) return;
      leafPreviewDone = true;
      leafTimers = [700, 1900, 3300].map((delay, i) => setTimeout(() => {
        leafInput.value = i + 1;
        renderLeaf();
      }, delay));
    }

    function renderMap() {
      const hint = byId('map-description');
      const stage = byId('map-stage');
      setText(hint, mapStops[mapStop]);
      setPressed(mapButtons, 'map', mapStop);
      stage.dataset.stop = mapStop;
    }

    function renderDesign() {
      setPressed(designButtons, 'design', design);
      const board = byId('design-cards');
      board.hidden = design === 'visits';
      byId('visit-example').hidden = design === 'plots';
      board.replaceChildren(...plots.map(plot => {
        const card = document.createElement('div');
        const title = document.createElement('strong');
        const note = document.createElement('span');
        title.textContent = Lab.L(plot);
        note.textContent = Lab.L(copy.plotCount);
        card.append(title, note);
        return card;
      }));
      const description = byId('design-description');
      setText(description, copy[design]);
    }

    function setStatus(next) {
      status = next;
      setText(deskStatus, next || '');
    }
    function listen(side) {
      const request = ++voiceRequest;
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        setStatus(copy.voiceError);
        return;
      }
      setStatus(null);
      const sentence = key => {
        const current = comparison(key);
        const [mean, error] = current.values[side];
        return Lab.fmt(copy.observe, {plot: Lab.L(plots[current.selected[side]]), layer: layerName(current),
          indicator: Lab.L(copy[key]), mean, error, unit: Lab.L(readings[key].unit)});
      };
      Lab.speak([sentence('carbon'), sentence(second.value)].join(' '), {
        onend: ok => {
          if (request === voiceRequest && ok === false) setStatus(copy.voiceError);
        }
      });
    }

    function changeField() {
      fieldScene.classList.add('exploring');
      voiceRequest++;
      Lab.stopSpeech();
      setStatus(null);
      renderField();
    }
    selectors.forEach(node => node.addEventListener('change', changeField));
    second.addEventListener('change', changeField);
    depthInput.addEventListener('input', changeField);
    depthButtons.forEach(button => button.addEventListener('click', () => {
      depthInput.value = button.dataset.depth;
      changeField();
    }));
    all('[data-pin]').forEach(button => button.addEventListener('click', () => {
      const key = button.dataset.pin === 'carbon' ? 'carbon' : second.value;
      const replacing = pinned.has(key);
      pinned.set(key, comparison(key));
      renderPins();
      setStatus(replacing ? copy.repinned : copy.pinned);
    }));
    all('[data-listen]').forEach(button => button.addEventListener('click', () => listen(Number(button.dataset.listen))));
    const exploreLeaf = () => {
      stopLeafPreview();
      leafCaption.setAttribute('aria-live', 'polite');
      renderLeaf();
    };
    leafInput.addEventListener('input', exploreLeaf);
    leafInput.addEventListener('pointerdown', stopLeafPreview);
    leafInput.addEventListener('focus', stopLeafPreview);
    motion.addEventListener('change', event => { if (event.matches) stopLeafPreview(); });
    leafButtons.forEach(button => button.addEventListener('click', () => {
      leafInput.value = button.dataset.leaf;
      exploreLeaf();
    }));
    mapButtons.forEach(button => button.addEventListener('click', () => {
      mapStop = button.dataset.map;
      renderMap();
    }));
    designButtons.forEach(button => button.addEventListener('click', () => {
      design = button.dataset.design;
      renderDesign();
    }));

    const animatedViews = [fieldScene, leafStage];
    if (window.IntersectionObserver) {
      const observer = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
          if (isIntersecting) {
            target.classList.add('in-view');
            if (target === leafStage) playLeafPreview();
            observer.unobserve(target);
          }
        }
      }, {threshold: .1});
      animatedViews.forEach(view => observer.observe(view));
    } else {
      animatedViews.forEach(view => view.classList.add('in-view'));
    }
    Lab.onLang(() => {
      voiceRequest++;
      document.title = Lab.L(heading.dataset) + ' · ' + Lab.L(Lab.UI.home);
      for (const [selector, label] of navigationLabels) {
        const control = document.querySelector(selector);
        if (control && label) {
          control.setAttribute('aria-label', Lab.L(label));
          if (control.matches('button')) control.title = Lab.L(label);
        }
      }
      selectors.forEach(select => plots.forEach((plot, index) => {
        select.options[index].textContent = Lab.L(plot);
      }));
      byId('cocoa-image').alt = Lab.L(copy.photoAlt);
      if (Lab.lang === 'zh') {
        for (const [id, term, pinyin] of termPinyin) {
          const node = byId(id);
          const index = node.dataset.zh.indexOf(term);
          const ruby = document.createElement('ruby');
          const pronunciation = document.createElement('rt');
          ruby.className = 'term-pinyin';
          pronunciation.textContent = pinyin;
          ruby.append(term, pronunciation);
          node.replaceChildren(node.dataset.zh.slice(0, index), ruby, node.dataset.zh.slice(index + term.length));
        }
      }
      renderField();
      renderMap();
      renderLeaf();
      renderDesign();
      renderPins();
      if (status) setStatus(status);
    });

    const both = values => values.flatMap(value => [[value.en, 'en'], [value.zh, 'zh']]);
    Lab.readAll(() => {
      const page = all('.cocoa [data-zh], .cocoa-intro [data-zh], .cocoa section[data-nav]')
        .filter(node => !node.closest('[data-noread]'))
        .map(node => node.dataset.nav ? pair(node.dataset.nav, node.dataset.navZh) : pair(node.dataset.en, node.dataset.zh));
      const draft = byId('field-note');
      const fixedCopy = Object.values(copy).filter(value => !value.en.includes('{'));
      const fixed = both([...page, pair(draft.dataset.enPh, draft.dataset.zhPlaceholder), ...depthLabels,
        ...fixedCopy, ...plots,
        ...leafNotes, ...Object.values(mapStops)]);
      // Match the shared reader's combined text for content such as linked credits in a single caption.
      return [...fixed, ...Lab.blockTexts(document.querySelector('.cocoa'))];
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      const {right, wrong, nextQ, again} = Lab.UI;
      Lab.registerPool(both([right, nextQ, again, ...questions.flatMap(item => [
        item.q, ...item.options, item.explain,
        pair(wrong.en + item.options[item.answer].en, wrong.zh + item.options[item.answer].zh)
      ])]));
    }
    const quiz = byId('quiz');
    Lab.quiz(quiz, questions, {count: questions.length});
    const questionBlock = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback');
    quiz.querySelector('.explain').id = 'answer-explanation';
    feedback.setAttribute('aria-describedby', 'answer-explanation');
    questionBlock.tabIndex = feedback.tabIndex = -1;
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) questionBlock.focus();
    });
  });
})();
