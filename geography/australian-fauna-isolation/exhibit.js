(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const photo = (file, caption, author, commons, license, licenseUrl) => ({
    file, caption, author, commons: 'https://commons.wikimedia.org/wiki/File:' + commons, license, licenseUrl
  });
  const record = (en, zh, year, lat, lon, gbif, uncertainty) => ({ place: pair(en, zh), year, lat, lon, gbif, uncertainty });
  const species = [
    {
      name: pair('Platypus', '鸭嘴兽'),
      hero: pair('Watch the platypus dive. It sweeps its bill along the creek bed to find small animals.', '看鸭嘴兽潜水。它用扁嘴沿溪底探寻小动物。'),
      fact: pair('The platypus is an egg-laying mammal. It dives for small animals and shelters in streambank burrows.', '鸭嘴兽是卵生哺乳动物。它潜水捕食小动物，在溪流岸边的洞穴里休息。'),
      range: pair('Look for freshwater streams in eastern Australia and Tasmania. To find out whether platypuses have been seen in a stream, check specimen records or survey the stream.', '在澳大利亚东部和塔斯马尼亚岛找淡水溪流。要确认鸭嘴兽是否在某条溪流里出现过，可以查标本记录或实地调查。'),
      source: 'mammals/platypus/',
      photo: photo('platypus.jpg', pair('Platypus in a mountain stream', '山溪里的鸭嘴兽'), 'Maria Grist', 'Platypus_swimming.jpg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'),
      records: [
        record('Coomera River, Queensland', '昆士兰州库梅拉河', 1991, -28.083334, 153.15, 1101223563, 10),
        record('Kambah Pool, ACT', '澳大利亚首都领地坎巴水潭', 1970, -35.4, 149.01666, 1101185857),
        record('Bothwell, Tasmania', '塔斯马尼亚州博思韦尔', 1939, -42.383335, 147, 6259736307)
      ]
    },
    {
      name: pair('Koala', '考拉'),
      hero: pair('Watch the koala climb. The same eucalypt gives it a meal and a place to rest.', '看考拉攀爬。它能在同一棵桉树上觅食、休息。'),
      fact: pair('A koala spends much of its life in trees. It feeds mostly on leaves from certain eucalypts.', '考拉大部分时间待在树上，主要吃某些种类的桉树叶。'),
      range: pair('Koalas live in patches of suitable trees across eastern and southeastern mainland Australia.', '考拉分布在澳大利亚大陆东部和东南部，生活在一片片适合它们的林地里。'),
      source: 'mammals/koala/',
      photo: photo('koala.jpg', pair('Koala resting in a tree', '在树上休息的考拉'), 'Smuxs', 'Koala_on_tree.jpg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'),
      records: [
        record('Mount Tamborine, Queensland', '昆士兰州坦伯林山', 2015, -27.962223, 153.22112, 1253402395),
        record('Narrandera, New South Wales', '新南威尔士州纳兰德拉', 2025, -34.761112, 146.55695, 5276523129),
        record('Jasper Site, Victoria', '维多利亚州贾斯珀采集点', 2014, -38.179165, 141.95444, 1101229979)
      ]
    },
    {
      name: pair('Emu', '鸸鹋'),
      hero: pair('Watch the emu stride. Its powerful legs carry it far in search of water and food.', '看鸸鹋迈开大步。它用有力的双腿走远路，寻找水和食物。'),
      fact: pair('An adult emu stands about 1.6–1.9 meters tall. Its long legs carry it between feeding areas.', '成年鸸鹋站立时高约 1.6～1.9 米。它靠一双长腿在不同地方寻找食物。'),
      range: pair('Emus use many mainland habitats, including grassland, scrub, and open woodland. They can travel far for food and water.', '鸸鹋在澳大利亚大陆的草原、灌丛和开阔疏林等地活动。为了寻找食物和水，它们能走很远。'),
      source: 'birds/emu/',
      photo: photo('emu.jpg', pair('Emu in the Flinders Ranges', '弗林德斯山脉的鸸鹋'), 'Ron Knight', 'Emu_%28Dromaius_novaehollandiae%29_%288079571419%29.jpg', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'),
      records: [
        record('Yalgoo area, Western Australia', '西澳大利亚州亚尔古一带', 1906, -28.333334, 116.666664, 1101276141, 100),
        record('Simpson Desert, Queensland', '昆士兰州辛普森沙漠', 2015, -25.86389, 138.68222, 1253402984),
        record('Willandra National Park, New South Wales', '新南威尔士州威兰德拉国家公园', 2019, -33.17278, 145.09889, 5276533736)
      ]
    }
  ];
  const words = {
    animalSilhouettes: pair('Animal silhouettes', '动物剪影'),
    pause: pair('Pause motion', '暂停动画'),
    play: pair('Play motion', '播放动画'),
    pauseDrift: pair('Pause drift', '暂停漂移'),
    playDrift: pair('Play drift', '播放漂移'),
    pauseSurvey: pair('Pause survey', '暂停调查演示'),
    playSurvey: pair('Play survey', '播放调查演示'),
    locations: pair('Specimen locations', '标本记录地点'),
    credit: pair('Wikimedia Commons', '维基共享资源'),
    displayCrop: pair('Display crop', '展示时裁切'),
    recordSource: pair('Australian Museum specimen via GBIF', '澳大利亚博物馆馆藏 · GBIF 数据'),
    recordLink: pair('Open source data', '打开原始数据'),
    regional: pair('The specimen places this animal here in the past. A new survey could show whether it still occurs nearby.', '这件标本说明，这种动物过去曾在这里出现。重新调查有助于了解它今天是否还在附近。'),
    cleared: pair('All habitat layers cleared.', '已清空所有栖息地图层。'),
    painted: pair('Brush applied to the {layer} layer.', '已在「{layer}」图层涂画。'),
    selected: pair('Brush ready · {layer}', '当前画笔 · {layer}'),
    brushes: [pair('Freshwater', '淡水'), pair('Eucalypt woodland', '桉树林'), pair('Open country', '开阔原野')],
    revealed: pair('{layer} layer revealed.', '已显示{layer}图层。'),
    today: pair('Today', '今天')
  };
  const timeNotes = [
    pair('Around 85 million years ago, Australia began to pull away from Antarctica. The two continents separated gradually.', '约 8500 万年前，澳大利亚开始远离南极洲。两块大陆渐渐分开。'),
    pair('Around 45 million years ago, the deep gap widened as the Southern Ocean took shape.', '大约 4500 万年前，两块陆地之间的深水海域扩大，南大洋逐渐形成。'),
    pair('By about 30 million years ago, the continents had fully separated. Australia continued north.', '到约 3000 万年前，两块大陆已完全分离。澳大利亚继续向北漂移。'),
    pair('Today a broad ocean separates Australia and Antarctica. Fossils preserve clues to their earlier connection.', '今天，辽阔的海洋隔开了澳大利亚和南极洲。化石保留着两地曾经相连的线索。')
  ];
  const layers = [
    `<path d="M537 71q-15 20 9 45t8 48q-8 17 14 35t4 43q-13 21 7 40t-22 36q-16 6-49-10t-51 6q-20 12-36 16
      M574 183q-18 14-42 12m48 38q-20 10-42 2m24 48q-21 14-46 0m17 28q-20 16-44 14
      M515 363q11 18 30 11m-38 14q25 13 46 8m-365-279q-17 21-42 21m17 29q-16 13-41 9m232-92q-14 10-47 5m62 6q11 14 28 6"
      fill="none" stroke="url(#TAG-water)" stroke-width="10" stroke-linecap="round"/>`,
    `<path d="M526 88Q560 125 561 157T594 215Q627 254 607 290T574 351Q557 378 512 348T460 345L404 326Q449 308 476 293T548 266Q534 245 536 230Q524 217 511 202T520 171Q529 147 508 133T526 88Z
      M115 307q28 2 55 19l-9 33-65 11-22-34Z M182 98q31-27 97-26l53 21q-14 22-49 31l-57-5Z"
      fill="url(#TAG-trees)"/>`,
    `<path d="M111 139Q172 106 232 135T323 147Q385 133 430 142T508 183Q521 222 546 254T510 300Q458 316 421 300T325 312Q274 329 213 299T121 304Q81 289 78 248T111 139Z
      M145 131q21-34 64-31l42 25-9 20Z M454 296q30-18 56-13l32 37-37 26-57-18Z"
      fill="url(#TAG-dots)"/>`
  ];
  const outlines = [
    'M-35-4Q-49-18-42-26Q-27-28-15-13Q1-20 17-11Q25-8 29-2Q39-3 46 2Q53 11 42 13L27 11Q12 22-9 15L-15 24Q-25 30-26 22L-21 12Q-31 7-35-4Z',
    'M-25 37L-19-33Q-16-40-12-35L-12 4Q-5-8 2-7Q-4-15 2-23Q-3-35 8-39Q16-43 20-34Q28-37 31-29Q41-31 43-24Q45-16 35-13Q37-5 24 2Q36 14 27 27Q18 40 0 34L-14 30L-18 40Z',
    'M-43 3Q-37-8-24-11Q-7-18 9-6Q15-14 18-29Q22-41 28-44Q38-48 42-41L48-36L41-32Q34-34 32-28Q26-6 22 3Q18 12 7 15Q-1 19-13 16L-21 14Q-36 13-43 3Z'
  ];
  const animalColors = ['#8de5eb', '#d1eea2', '#ffcb82'];
  const animalPositions = [[540, 261], [480, 129], [274, 222]];
  const narrowPinOffsets = [[0, 15, -19], [0, 1, -14], [0, 0, 0]];
  const animalScenes = [
    '<path class="scene-water" d="M-54 18q14-6 28 0t28 0 28 0 28 0M-54 32q14-6 28 0t28 0 28 0 28 0M-54 45q14-6 28 0t28 0 28 0 28 0"/>',
    '<path class="scene-bough" d="M-30 54-19-51M-25 12-48-11m25 1 25-27"/><path class="scene-leaves" d="M-48-11q-5-11-20-8 9 14 20 8M2-37q12-2 15-19Q3-53 2-37M-19-40q-8-12-25-7 16 12 25 7"/>',
    '<path class="scene-hills" d="M-54 30q22-17 49-5t57-6m-106 24q22-14 53-6t55-7M-42 34l-5-9m91 9 5-14M18 42l-3-8"/>'
  ];
  const emuLegs = '<path class="emu-leg far" d="M-15 11-19 25-28 36-23 40-31 40-34 36-25 21-23 11Z"/><path class="emu-leg" d="M3 11 3 29 13 40 6 43-4 31-7 15Z"/>';
  const coast = window.FaunaCoast.australia;
  const mapPoint = (lon, lat) => [39 + (lon - 110) * 13, 25 + (-lat - 9) * 11];
  const surveySites = [
    [112, 77, false], [244, 64, false], [172, 129, true],
    [259, 136, false], [365, 171, true], [464, 95, true]
  ];
  const rangeLabel = million => million === 0 ? words.today : pair(
    `About ${million} million years ago`, `约 ${million * 100} 万年前`
  );
  const surveyLabel = count => pair(`${count} of 6 sites searched`, `已调查 ${count} 处，共 6 处`);
  function surveyNote(count) {
    const detections = surveySites.slice(0, count).filter(site => site[2]).length;
    if (count === 0) return pair('There are no records before the first search.', '调查开始前，地图上没有记录。');
    if (count < 3) return pair('No platypus sightings yet. The creek sites still await a search.', '暂时没有发现鸭嘴兽。溪流沿线的调查点还没查过。');
    return pair(
      `Platypuses were seen at ${detections} of ${count} searched sites.`,
      `调查了 ${count} 处，其中 ${detections} 处发现鸭嘴兽。`
    );
  }
  function specimenDate(item) {
    const lat = Math.abs(item.lat).toFixed(1);
    const lon = item.lon.toFixed(1);
    return pair(`${item.year} · Approx. ${lat}° S, ${lon}° E`, `${item.year} 年 · 约南纬 ${lat}°，东经 ${lon}°`);
  }
  function specimenUncertainty(item) {
    return pair(
      `The source gives the location to within about ${item.uncertainty} km.`,
      `原始记录给出的地点误差范围约为 ${item.uncertainty} 千米。`
    );
  }
  function creditText(item) {
    const { author, license } = item.photo;
    const { caption } = item.photo;
    return pair(
      `${caption.en} · ${author} / ${words.credit.en} · ${license} · ${words.displayCrop.en}`,
      `${caption.zh} · ${author} / ${words.credit.zh} · ${license} · ${words.displayCrop.zh}`
    );
  }

  // The brush exposes fixed, explicitly schematic layers. Its path never creates specimen records.
  function makeMap(tag, isAtlas) {
    const shape = id => '<path d="' + coast + '" ' + id + '/>';
    const masks = layers.map((_, i) => `<mask id="${tag}-mask${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="432">
      <path data-stroke="${i}" d="${paintPaths[i]}" stroke="white" stroke-width="107" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <rect data-full="${i}" width="640" height="432" fill="white" opacity="0"/></mask>`).join('');
    const layerDrawings = layers.map((layer, i) => `<g ${isAtlas ? `mask="url(#${tag}-mask${i})"` : ''}>${layer.replaceAll('TAG', tag)}</g>`);
    const contour = Array.from({ length: 19 }, (_, i) => {
      const y = 52 + i * 18;
      return `<path d="M-30 ${y}q101-46 187-12t154 2t135 7t125-15t119-2"/>`;
    }).join('');
    const medallions = outlines.map((d, i) => `<g class="hero-animal" data-kind="${i}" transform="translate(${animalPositions[i].join(' ')})" style="color:${animalColors[i]};--delay:${i * -.9}s">
      <circle class="ripple" r="59"/><circle class="crest" r="57"/>
      <g clip-path="url(#animal-window)">
        ${i === 0 ? '' : animalScenes[i]}
        <g class="animal-body">${i === 2 ? emuLegs : ''}<path class="animal-shape" d="${d}"/></g>
        ${i === 0 ? animalScenes[i] : ''}
      </g>
      <circle class="crest-rim" r="57"/>
    </g>`).join('');
    return `<defs>
      <clipPath id="${tag}-clip">${shape('')}</clipPath>
      <linearGradient id="${tag}-land" x2="82%" y2="100%"><stop stop-color="#477551"/><stop offset=".42" stop-color="#a78249"/><stop offset=".66" stop-color="#ab794b"/><stop offset="1" stop-color="#3b6a54"/></linearGradient>
      <radialGradient id="${tag}-dunes"><stop stop-color="#d3a067" stop-opacity=".88"/><stop offset="1" stop-color="#d3a067" stop-opacity="0"/></radialGradient>
      <pattern id="${tag}-water" width="18" height="12" patternUnits="userSpaceOnUse">
        <path d="M-3 6q4-5 8 0t8 0 8 0" fill="none" stroke="#a4f5ff" stroke-width="3"/><path d="M0 11h18" stroke="#367786" stroke-width="2"/>
      </pattern>
      <pattern id="${tag}-trees" width="21" height="19" patternUnits="userSpaceOnUse">
        <rect width="21" height="19" fill="#3a6952"/><path d="m5 10 5-6 5 6-5 6Z" fill="#c6ef9f"/>
      </pattern>
      <pattern id="${tag}-dots" width="17" height="15" patternUnits="userSpaceOnUse">
        <rect width="17" height="15" fill="#9a6139" opacity=".64"/><circle cx="4" cy="4" r="2" fill="#ffd598"/><circle cx="12" cy="10" r="1.5" fill="#ffd598"/>
      </pattern>
      ${isAtlas ? masks : '<clipPath id="animal-window"><circle r="56"/></clipPath>'}
      </defs>
      <g stroke="#9ac7bf" stroke-width="1" fill="none" opacity=".13">${contour}</g>
      <g clip-path="url(#${tag}-clip)">
        <rect width="640" height="432" fill="url(#${tag}-land)"/>
        <ellipse cx="301" cy="213" rx="240" ry="153" fill="url(#${tag}-dunes)"/>
        <g stroke="#ffe7ab" stroke-width="1.2" fill="none" opacity=".33">${contour}</g>
        <g opacity="${isAtlas ? .96 : .58}">${[layerDrawings[2], layerDrawings[1], layerDrawings[0]].join('')}</g>
      </g>
      ${shape('fill="none" stroke="#bfc796" stroke-width="1.75"')}
      ${isAtlas ? '<g id="brushReticle"><circle r="51"/><path class="brush-cross" d="M-8 0H8M0-8V8"/></g>' : medallions}`;
  }

  const q = (prompt, options, answer, explain) => ({ q: prompt, options, answer, explain });
  const quiz = [
    q(pair('Which oceans lie west and east of Australia?', '澳大利亚西面和东面分别是哪两个大洋？'),
      [pair('Pacific west, Indian east', '西面是太平洋，东面是印度洋'), pair('Indian west, Pacific east', '西面是印度洋，东面是太平洋'), pair('Atlantic west, Indian east', '西面是大西洋，东面是印度洋')], 1,
      pair('The Indian Ocean is west of Australia. The Pacific Ocean lies to the east.', '澳大利亚西临印度洋，东临太平洋。')),
    q(pair('Which habitat clue best fits a platypus?', '哪条栖息地线索最符合鸭嘴兽的生活习性？'),
      [pair('An open, dry grassland', '一片干旱的开阔草原'), pair('An area of ocean reef', '一片海洋里的珊瑚礁'), pair('A freshwater creek with banks for burrows', '一条岸边可挖洞的淡水溪流')], 2,
      pair('Platypuses feed underwater in freshwater and use stream banks for shelter.', '鸭嘴兽在淡水中觅食，在溪流岸边的洞穴里休息。')),
    q(pair('Which habitat clue is most useful when looking for koalas?', '寻找考拉时，哪条栖息地线索最有用？'),
      [pair('Woodland with eucalypts they eat', '林地里有它们爱吃的桉树'), pair('A sandy area with very few trees', '树木稀少的沙地'), pair('Only the presence of a stream', '只知道那里有溪流')], 0,
      pair('Koalas use suitable trees for food and shelter. They feed on leaves from certain eucalypts.', '考拉需要合适的树木来觅食和休息，主要吃某些种类的桉树叶。')),
    q(pair('An emu pin says “Yalgoo area, 1906.” What does it support?', '一枚鸸鹋图钉写着“亚尔古一带，1906 年”。它能支持哪一判断？'),
      [pair('All emus lived there in 1906.', '1906 年所有鸸鹋都住在那里。'), pair('A specimen was recorded near Yalgoo in 1906.', '1906 年，亚尔古附近有一条标本记录。'), pair('Emus live there today in exactly the same numbers.', '今天那里的鸸鹋数量与当年完全相同。')], 1,
      pair('An occurrence is tied to a place and a time. This pin alone gives no population estimate.', '分布记录对应一个地点和一个时间。单靠这条记录无法估计鸸鹋数量。')),
    q(pair('The short-beaked echidna occurs naturally in Australia and New Guinea. Which description fits?', '短吻针鼹自然分布于澳大利亚和新几内亚。哪种说法符合这一事实？'),
      [pair('It occurs naturally only in Australia.', '它只在澳大利亚自然分布。'), pair('It is endemic to New Guinea alone.', '它是新几内亚独有的动物。'), pair('It is native to both areas.', '它是两地的本地物种。')], 2,
      pair('A native species can occur naturally in more than one place. Endemic means naturally limited to the named area.', '本地物种可以在多个地方自然分布。某地的特有物种只在该地自然分布。')),
    q(pair('How can an ocean gap affect land animals over many generations?', '经过许多世代，海洋阻隔会怎样影响陆生动物？'),
      [pair('Populations may have less contact and evolve differently.', '种群之间往来减少，可能沿不同方向演化。'), pair('Every animal changes its traits as soon as water appears.', '海水一出现，每只动物的特征都会改变。'), pair('Separated populations must become identical.', '分开的种群一定变得完全相同。')], 0,
      pair('A barrier can reduce movement between populations. Over many generations, the separated populations can change in different ways.', '地理屏障可能使种群之间的往来减少。经过许多世代，两地的种群可能发生不同的变化。')),
    q(pair('Part of the creek has suitable habitat but no records. What would strengthen the evidence?', '一段溪流看起来适合鸭嘴兽，却没有记录。怎样获得更充分的证据？'),
      [pair('Count each blank spot as an absence.', '把每处空白都当成没有鸭嘴兽。'), pair('Survey that stretch repeatedly and record the search effort.', '多次调查这段溪流，并记下查了哪里、查了多久。'), pair('Draw extra pins based on the habitat layer.', '根据栖息地图层画上更多记录图钉。')], 1,
      pair('Repeated surveys can detect animals missed on one visit. A habitat layer suggests where to look.', '多次调查可能发现一次调查中漏掉的动物。栖息地图层能为调查地点提供线索。')),
    q(pair('What does an ancient platypus-relative tooth from Argentina support?', '在阿根廷发现的鸭嘴兽远古近亲的牙齿，能支持哪一判断？'),
      [pair('Modern platypuses live in Argentina today.', '现代鸭嘴兽今天生活在阿根廷。'), pair('Platypuses still travel across the Southern Ocean.', '鸭嘴兽现在还会横渡南大洋。'), pair('Platypus relatives once lived beyond Australia.', '鸭嘴兽的远古近亲曾生活在澳大利亚以外。')], 2,
      pair('The fossil belongs to an ancient relative. It provides evidence about a past distribution.', '这颗化石牙齿来自远古近亲，可用来了解这些动物过去的分布。'))
  ];

  const state = { front: 0, animal: 0, brush: 0, record: 0, showRecords: true, paused: false };
  const paintPaths = ['M528,186L528,233', '', ''];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let brushMessage = null;
  let onScreen = true;
  let pointer = null;
  let strokeBrush = 0;
  let lastPoint = null;
  const brushPoint = [530, 254];
  const arrowStep = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const set = (selector, content) => {
    const el = $(selector);
    const value = L(content);
    if (el.textContent !== value) el.textContent = value;
  };
  const pressed = (selector, key, value) => $$(selector).forEach(el => el.setAttribute('aria-pressed', String(Number(el.dataset[key]) === value)));

  function renderFront() {
    pressed('[data-front]', 'front', state.front);
    $$('.hero-animal').forEach((el, i) => el.classList.toggle('active', i === state.front));
    $('.front-picker').setAttribute('aria-label', L(words.animalSilhouettes));
    set('#frontCaption', species[state.front].hero);
    $('#front').dataset.moving = String(onScreen && !state.paused && !reducedMotion.matches);
    $('#motion').hidden = reducedMotion.matches;
    set('#motion', state.paused ? words.play : words.pause);
  }
  function renderTime(position = Number($('#drift').value)) {
    const progress = Number($('#drift').value);
    const fraction = position / 85;
    const note = progress < 40 ? 0 : progress < 55 ? 1 : progress < 85 ? 2 : 3;
    $('#timeLand').setAttribute('transform', `translate(${137 + fraction * 45} ${37 - fraction * 32}) scale(.40)`);
    $('.time-aus').style.top = `${35 - fraction * 14}%`;
    $('#timeOcean').hidden = fraction < .47;
    $('#timeGuide').style.opacity = fraction;
    const label = L(rangeLabel(85 - progress));
    if ($('#driftValue').textContent !== label) {
      $('#driftValue').textContent = label;
      $('#drift').setAttribute('aria-valuetext', label);
      pressed('[data-year]', 'year', progress);
    }
    set('#timeNote', timeNotes[note]);
  }
  function renderSurvey() {
    const count = Number($('#survey').value);
    $$('.site-mark').forEach((el, index) => el.classList.toggle('visited', index < count));
    set('#surveyValue', surveyLabel(count));
    $('#survey').setAttribute('aria-valuetext', `${L(surveyLabel(count))}. ${L(surveyNote(count))}`);
    set('#surveyNote', surveyNote(count));
  }
  function renderSpecies() {
    const item = species[state.animal];
    const { photo } = item;
    pressed('[data-animal]', 'animal', state.animal);
    pressed('[data-brush]', 'brush', state.brush);
    const image = $('#speciesPhoto');
    image.src = 'australian-fauna-isolation/' + photo.file;
    image.alt = L(photo.caption);
    image.dataset.species = state.animal;
    set('#speciesName', item.name);
    if (Lab.lang === 'zh' && state.animal === 2) {
      $('#speciesName').innerHTML = '<ruby class="fauna-ruby">鸸鹋<rt>érmiáo</rt></ruby>';
    }
    set('#speciesFact', item.fact);
    set('#speciesRange', item.range);
    $('#speciesSource').href = 'https://australian.museum/learn/animals/' + item.source;
    $('#photoCredit').innerHTML = `${L(photo.caption)} · <a href="${photo.commons}">${photo.author} / ${L(words.credit)}</a> · <a href="${photo.licenseUrl}">${photo.license}</a> · ${L(words.displayCrop)}`;
    const records = item.records;
    $('#recordList').setAttribute('aria-label', L(words.locations));
    $('#recordList').innerHTML = records.map((entry, i) =>
      `<button type="button" class="fauna-btn" data-record="${i}">${i + 1}. ${L(entry.place)}</button>`
    ).join('');
    $('#mapPins').innerHTML = records.map((entry, i) => {
      const [x, y] = mapPoint(entry.lon, entry.lat);
      const offset = narrowPinOffsets[state.animal][i];
      const leader = offset ? `<i class="pin-leader" style="width:${Math.abs(offset)}px;translate:${Math.min(-offset, 0)}px" aria-hidden="true"></i>` : '';
      return `<button type="button" class="map-pin" data-record="${i}" aria-label="${i + 1}. ${L(entry.place)}" style="left:${x / 6.4}%;top:${y / 4.32}%;--narrow-offset:${offset}px">${leader}<span aria-hidden="true">${i + 1}</span></button>`;
    }).join('');
    renderRecord();
  }
  function renderRecord() {
    pressed('[data-record]', 'record', state.record);
    $('#mapPins').hidden = !state.showRecords;
    const item = species[state.animal].records[state.record];
    const uncertainty = item.uncertainty ? `<p>${L(specimenUncertainty(item))}</p>` : '';
    $('#recordDetail').innerHTML = `<p><strong>${L(item.place)}</strong></p><p>${L(specimenDate(item))}</p>
      ${uncertainty}
      <p><span>${L(words.recordSource)}</span> · <a href="https://api.gbif.org/v1/occurrence/${item.gbif}" target="_blank" rel="noopener">${L(words.recordLink)}</a></p>
      <p>${L(words.regional)}</p>`;
  }
  function chooseSpecies(index) {
    state.animal = index;
    state.brush = index;
    state.record = 0;
    renderSpecies();
    updateBrushStatus(words.selected, index);
  }
  function brushText(message, layer) {
    return pair(message.en.replace('{layer}', layer.en), message.zh.replace('{layer}', layer.zh));
  }
  function updateBrushStatus(message, index = state.brush) {
    brushMessage = brushText(message, words.brushes[index]);
    set('#brushStatus', brushMessage);
  }
  function draw([x, y], brush, start) {
    if (!start && Math.hypot(x - lastPoint[0], y - lastPoint[1]) < 6) return;
    paintPaths[brush] += start ? `M${x},${y}h.1` : `L${x},${y}`;
    $(`[data-stroke="${brush}"]`).setAttribute('d', paintPaths[brush]);
    lastPoint = [x, y];
  }
  function mapCoordinates(event) {
    const bounds = $('#atlasMap').getBoundingClientRect();
    return [
      Math.round((event.clientX - bounds.left) / bounds.width * 640),
      Math.round((event.clientY - bounds.top) / bounds.height * 432)
    ];
  }
  function moveReticle() {
    $('#brushReticle').setAttribute('transform', `translate(${brushPoint.join(' ')})`);
  }
  function useKeyboardBrush(event) {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) {
        draw(brushPoint, state.brush, true);
        updateBrushStatus(words.painted);
      }
      return;
    }
    const direction = arrowStep[event.key];
    if (!direction) return;
    event.preventDefault();
    brushPoint[0] = Math.max(26, Math.min(614, brushPoint[0] + direction[0] * 24));
    brushPoint[1] = Math.max(26, Math.min(406, brushPoint[1] + direction[1] * 24));
    moveReticle();
  }

  function bindPlayback({ stage, slider, button, from, duration, labels, render, continuous = false }) {
    const end = Number(slider.max);
    let visible = !('IntersectionObserver' in window);
    let playing = !reducedMotion.matches && visible;
    let autoplay = !reducedMotion.matches && !visible;
    let frame = 0;
    let previous = 0;
    let elapsed = -550;
    const refreshLabel = () => {
      button.hidden = reducedMotion.matches;
      button.textContent = L(playing ? labels[0] : labels[1]);
    };
    function haltFrame() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
    function stop() {
      autoplay = false;
      playing = false;
      haltFrame();
      refreshLabel();
    }
    function tick(now) {
      if (previous) elapsed += Math.min(64, now - previous);
      previous = now;
      const fraction = Math.max(0, Math.min(1, elapsed / duration));
      const position = from + (end - from) * fraction;
      const value = String(Math.floor(position));
      const changed = slider.value !== value;
      slider.value = value;
      if (continuous) render(position);
      else if (changed) render();
      if (fraction === 1) stop();
      else frame = requestAnimationFrame(tick);
    }
    function resume() {
      if (!visible || !playing || frame) return;
      frame = requestAnimationFrame(tick);
    }
    function play() {
      if (reducedMotion.matches) return;
      autoplay = false;
      const current = Number(slider.value);
      elapsed = current < from || current === end ? -550 : (current - from) / (end - from) * duration;
      playing = true;
      refreshLabel();
      resume();
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= .24;
        if (visible && autoplay) play();
        else if (visible) resume();
        else haltFrame();
      }, { threshold: .24 }).observe(stage);
    }
    button.addEventListener('click', () => {
      if (playing) stop();
      else play();
    });
    slider.addEventListener('focus', stop);
    slider.addEventListener('input', () => {
      stop();
      render();
    });
    reducedMotion.addEventListener('change', stop);
    Lab.onLang(refreshLabel);
    resume();
    return stop;
  }

  function readRows(values) {
    return values.flatMap(value => [ [value.en, 'en'], [value.zh, 'zh'] ]);
  }
  function registerReading() {
    const staticLabels = $$('main [data-zh], .fauna-hero [data-zh]').map(el => pair(el.dataset.en || el.textContent.trim(), el.dataset.zh));
    const sections = $$('main [data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh));
    const records = species.flatMap(item => item.records.flatMap((entry, index) => [
      entry.place,
      pair(`${index + 1}. ${entry.place.en}`, `${index + 1}. ${entry.place.zh}`),
      specimenDate(entry),
      ...(entry.uncertainty ? [specimenUncertainty(entry)] : [])
    ]));
    const brushTemplates = [words.painted, words.selected, words.revealed];
    const dynamicLabels = [
      ...species.flatMap(item => [item.name, item.hero, item.fact, item.range, item.photo.caption, creditText(item)]),
      ...records, ...timeNotes, ...Object.values(words).flat(),
      pair(`${words.recordSource.en} · ${words.recordLink.en}`, `${words.recordSource.zh} · ${words.recordLink.zh}`),
      ...brushTemplates.flatMap(template => words.brushes.map(layer => brushText(template, layer))),
      ...Array.from({ length: 86 }, (_, i) => rangeLabel(i)),
      ...Array.from({ length: 7 }, (_, i) => [surveyLabel(i), surveyNote(i)]).flat()
    ].filter(item => !brushTemplates.includes(item));
    Lab.readAll(() => readRows([...staticLabels, ...sections, ...dynamicLabels]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      const ui = Lab.UI;
      const count = quiz.length;
      const quizLine = (template, key, value) => pair(
        template.en.replace(key, value).replace('{t}', count),
        template.zh.replace(key, value).replace('{t}', count)
      );
      Lab.registerPool(readRows([
        ...quiz.flatMap(item => [item.q, ...item.options, item.explain, pair(
          ui.wrong.en + item.options[item.answer].en, ui.wrong.zh + item.options[item.answer].zh
        )]),
        ui.right, ui.nextQ, ui.again,
        ...Array.from({ length: count }, (_, i) => quizLine(ui.q, '{n}', i + 1)),
        ...Array.from({ length: count + 1 }, (_, i) => quizLine(ui.done, '{s}', i))
      ]));
    }
  }

  registerReading();
  Lab.ready(() => {
    $('#frontMap').innerHTML = makeMap('front', false);
    $('#atlasMap').innerHTML = makeMap('atlas', true);
    moveReticle();
    $('#locator').innerHTML = `<path d="${FaunaCoast.world}" fill="#77988e"/>
      <rect x="146" y="45.5" width="23" height="19" rx="2" stroke="#ffcd88" stroke-width="2" fill="#faaf6955"/>`;
    $('#timeCoast').setAttribute('d', coast);
    $('#surveyMarks').innerHTML = surveySites.map(([x, y, detected]) => `<g class="site-mark" transform="translate(${x} ${y})">
      <rect x="-11" y="-11" width="22" height="22" rx="4" fill="#143a3a" stroke="#c0ede3" stroke-width="3"/>
      ${detected ? '<circle r="6" fill="#ffca79"/>' : ''}</g>`).join('');
    $$('[data-front]').forEach(btn => btn.addEventListener('click', () => {
      state.front = Number(btn.dataset.front);
      renderFront();
    }));
    $('#heroFollow').addEventListener('click', () => chooseSpecies(state.front));
    $('#motion').addEventListener('click', () => {
      state.paused = !state.paused;
      renderFront();
    });
    reducedMotion.addEventListener('change', renderFront);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        renderFront();
      }).observe($('#front'));
    }
    const stopTime = bindPlayback({
      stage: $('.time-card'), slider: $('#drift'), button: $('#timePlayback'), from: 0, duration: 7200,
      labels: [words.pauseDrift, words.playDrift], render: renderTime, continuous: true
    });
    bindPlayback({
      stage: $('.survey-card'), slider: $('#survey'), button: $('#surveyPlayback'), from: 2, duration: 4200,
      labels: [words.pauseSurvey, words.playSurvey], render: renderSurvey
    });
    $$('[data-year]').forEach(btn => btn.addEventListener('click', () => {
      stopTime();
      $('#drift').value = btn.dataset.year;
      renderTime();
    }));
    $$('[data-animal]').forEach(btn => btn.addEventListener('click', () => chooseSpecies(Number(btn.dataset.animal))));
    $$('[data-brush]').forEach(btn => btn.addEventListener('click', () => {
      state.brush = Number(btn.dataset.brush);
      pressed('[data-brush]', 'brush', state.brush);
      updateBrushStatus(words.selected);
    }));
    ['#recordList', '#mapPins'].forEach(target => $(target).addEventListener('click', event => {
      const btn = event.target.closest('[data-record]');
      if (!btn) return;
      state.record = Number(btn.dataset.record);
      renderRecord();
    }));
    $('#readRecord').addEventListener('click', () => {
      const animal = species[state.animal];
      const record = animal.records[state.record];
      const parts = [
        animal.name, animal.fact, animal.range, record.place, specimenDate(record),
        ...(record.uncertainty ? [specimenUncertainty(record)] : []), words.recordSource, words.regional
      ];
      const lang = Lab.lang;
      function speakNext(index) {
        if (index >= parts.length || Lab.lang !== lang) return;
        Lab.speak(parts[index][lang], { lang, onend: ok => { if (ok) speakNext(index + 1); } });
      }
      speakNext(0);
    });
    $('#showRecords').addEventListener('change', event => {
      state.showRecords = event.target.checked;
      renderRecord();
    });
    $('#reveal').addEventListener('click', () => {
      $(`[data-full="${state.brush}"]`).setAttribute('opacity', '1');
      updateBrushStatus(words.revealed);
    });
    $('#clearPaint').addEventListener('click', () => {
      paintPaths.fill('');
      $$('[data-stroke]').forEach(path => path.removeAttribute('d'));
      $$('[data-full]').forEach(rect => rect.setAttribute('opacity', '0'));
      updateBrushStatus(words.cleared);
    });
    $('#mapBrush').addEventListener('keydown', useKeyboardBrush);
    const map = $('#atlasMap');
    map.addEventListener('pointerdown', event => {
      if (pointer !== null || event.button !== 0) return;
      pointer = event.pointerId;
      strokeBrush = state.brush;
      map.setPointerCapture(pointer);
      draw(mapCoordinates(event), strokeBrush, true);
    });
    map.addEventListener('pointermove', event => {
      if (event.pointerId === pointer) draw(mapCoordinates(event), strokeBrush, false);
    });
    map.addEventListener('lostpointercapture', event => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      updateBrushStatus(words.painted, strokeBrush);
    });
    const quizBox = $('#quiz');
    Lab.quiz(quizBox, quiz, { count: quiz.length });
    const feedback = $('.feedback', quizBox);
    const prompt = $('.qtext', quizBox);
    $('.explain', quizBox).id = 'quizExplanation';
    feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', 'quizExplanation');
    prompt.tabIndex = -1;
    quizBox.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) prompt.focus();
    });
    updateBrushStatus(words.selected);
    Lab.onLang(() => {
      document.title = `${$('.fauna-hero h1').textContent} · ${L(Lab.UI.home)}`;
      renderFront();
      renderTime();
      renderSurvey();
      renderSpecies();
      if (brushMessage) set('#brushStatus', brushMessage);
    });
  });
})();
