(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const format = (text, fields) => text.replace(/\{(\w+)\}/g, (_, key) => fields[key]);
  const copy = {
    split: pair('The trays have separate lights. Water, soil, temperature and growing time are held steady.', '两盘的光照可以分别调节。水量、土壤、温度和生长时间都保持相同。'),
    common: pair('Both trays now get the same light. Grow different lines under these matched conditions.', '两盘现在接受相同光照。可以在同样的条件下比较不同品系。'),
    light: pair('One difference to compare: light. Both trays use the same seed line.', '这次只比较光照的影响。两盘使用同一个品系。'),
    line: pair('One difference to compare: seed line. Both trays get the same light.', '这次只比较品系的影响。两盘的光照相同。'),
    both: pair('Two factors differ. Match the light or the seed line to isolate one effect.', '目前有两个因素不同。把光照或品系设成一致，就能单独比较另一个因素。'),
    matched: pair('The seed line and light match. The model shows variation among individual plants.', '两盘的品系和光照都相同。模型仍显示同一组内植株之间的差异。'),
    overlap: pair('Shared height range: {range} cm.', '两盘株高的重叠区间为 {range} 厘米。'),
    furEars: pair('Cooler ears · Dark pigment enters the new hairs.', '较凉的耳朵 · 新长出的毛含有深色色素。'),
    furBody: pair('Warmer body · New hairs grow with little dark pigment.', '较暖的躯干 · 新长出的毛几乎没有深色色素。'),
    oakWild: pair('Wild trees grew in their local climates. The widest spread was 6.69 parts per thousand.', '野外的树在各地的气候条件下生长。测量值的最大跨度为千分之 6.69。'),
    oakGarden: pair('Oak seedlings grew under shared conditions in Shanghai. The widest spread was 1.69 parts per thousand.', '幼苗在上海的同一处试验地生长。测量值的最大跨度为千分之 1.69。'),
    separated: pair('These height ranges are apart.', '这两个株高区间没有重叠。'),
    pause: pair('Pause growth', '暂停生长'),
    continue: pair('Play growth', '播放生长过程'),
    replay: pair('Replay growth', '重播生长过程'),
    finish: pair('Show day 21', '显示第 21 天'),
    first: pair('Show day 1', '显示第 1 天')
  };

  const lastDay = 21;
  const maxHeight = 45;
  const lightLevels = Array.from({ length: 15 }, (_, i) => 20 + i * 5);
  const variation = [[-2, 1, -4, 4, -1, 2], [2, -1, 4, -4, 1, -2]];
  const state = { common: false, sharedLight: 60, day: 1, playing: false, visible: true, selected: null };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const greenhouse = $('#greenhouse');
  const timeline = $('#growth-day');
  const dayValue = $('#day-value');
  const play = $('#play-growth');
  const sharedInput = $('#shared-light');

  function meanHeight(line, light) {
    return line === 'A' ? 10 + Math.round(light * .25) : 13 + Math.round(light * .29);
  }

  function makeTray(stage, index) {
    const controls = $(`[data-controls="${index}"]`);
    const sample = $(`[data-sample="${index}"]`);
    const row = $(`[data-row="${index}"]`);
    const canvas = stage.querySelector('canvas');
    const line = controls.querySelector('select');
    const light = controls.querySelector('input');
    const tray = {
      canvas, ctx: canvas.getContext('2d'), line, light, row, sample,
      shownLight: +light.value, shownHeights: variation[index].map(n => meanHeight(line.value, +light.value) + n)
    };
    tray.seeds = variation[index].map((_, seed) => {
      const dot = document.createElement('i');
      dot.className = 'pea-dot';
      dot.style.setProperty('--mark-top', seed % 2 ? '12px' : '20px');
      row.append(dot);
      const button = document.createElement('button');
      button.type = 'button';
      button.addEventListener('click', () => {
        const selected = state.selected;
        state.selected = selected?.tray === index && selected.seed === seed ? null : { tray: index, seed };
        renderSelection();
        setDay(lastDay);
      });
      sample.querySelector('.pea-seed-buttons').append(button);
      return { dot, button };
    });
    return tray;
  }

  const demoButtons = [$('#compare-light'), $('#compare-line')];
  const rulerTicks = $$('.pea-ruler span');
  const trays = $$('[data-tray]').map(makeTray);
  const position = height => `${height / maxHeight * 100}%`;
  const spanText = (low, high) => low === high ? String(low) : `${low}–${high}`;

  function renderSelection() {
    trays.forEach((tray, index) => tray.seeds.forEach(({ dot, button }, seed) => {
      const active = state.selected?.tray === index && state.selected.seed === seed;
      dot.classList.toggle('is-selected', active);
      button.setAttribute('aria-pressed', active);
    }));
  }

  function trayLight(tray) {
    return state.common ? state.sharedLight : +tray.light.value;
  }

  function comparison() {
    const [first, second] = trays;
    const sameLine = first.line.value === second.line.value;
    const sameLight = trayLight(first) === trayLight(second);
    if (sameLine) return sameLight ? copy.matched : copy.light;
    return sameLight ? copy.line : copy.both;
  }

  function showText(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  function renderEvidence() {
    const results = trays.map((tray, index) => {
      const light = trayLight(tray);
      const mean = meanHeight(tray.line.value, light);
      const heights = variation[index].map(offset => mean + offset);
      const low = Math.min(...heights);
      const high = Math.max(...heights);
      tray.target = { light, heights };
      showText(tray.light.previousElementSibling, `${light}%`);
      tray.light.setAttribute('aria-valuetext', `${light}%`);
      showText(tray.sample.querySelector('.mean-value'), String(mean));
      showText(tray.sample.querySelector('.range-value'), spanText(low, high));
      const range = tray.row.querySelector('.pea-range');
      range.style.left = position(low);
      range.style.width = position(high - low);
      tray.row.querySelector('.pea-mean').style.left = position(mean);
      tray.seeds.forEach(({ dot, button }, seed) => {
        const height = heights[seed];
        dot.style.left = position(height);
        showText(button, String(height));
        button.setAttribute('aria-label', Lab.lang === 'zh' ? `第 ${seed + 1} 株，${height} 厘米` : `Plant ${seed + 1}, ${height} centimeters`);
      });
      return { low, high };
    });
    showText(sharedInput.previousElementSibling, `${state.sharedLight}%`);
    sharedInput.setAttribute('aria-valuetext', `${state.sharedLight}%`);
    const [first, second] = trays;
    demoButtons[0].setAttribute('aria-pressed', !state.common && first.line.value === 'A' && second.line.value === 'A'
      && trayLight(first) === 35 && trayLight(second) === 80);
    demoButtons[1].setAttribute('aria-pressed', state.common && first.line.value === 'A' && second.line.value === 'B'
      && state.sharedLight === 60);
    showText($('#comparison-note'), L(comparison()));
    const low = Math.max(...results.map(row => row.low));
    const high = Math.min(...results.map(row => row.high));
    const overlap = low <= high;
    const overlapBand = $('#plot-overlap');
    overlapBand.hidden = !overlap;
    overlapBand.style.left = position(low);
    overlapBand.style.width = position(Math.max(0, high - low));
    showText($('#overlap-note'), overlap ? format(L(copy.overlap), { range: spanText(low, high) }) : L(copy.separated));
    renderSelection();
    requestFrame();
  }

  const clamp = value => Math.min(1, Math.max(0, value));
  const smooth = value => value * value * (3 - 2 * value);
  const mix = (start, end, fraction) => start + (end - start) * fraction;
  const leafColors = [['#d6ed91', '#77a94b', '#376443'], ['#b3e8a4', '#6eb67c', '#28674c']];

  function leaf(ctx, x, y, span, direction, angle, palette) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(direction, 1);
    const gradient = ctx.createLinearGradient(0, 0, span, -span * .4);
    palette.slice().reverse().forEach((color, i) => gradient.addColorStop(i / 2, color));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(span * .18, -span * .58, span * .68, -span * .62, span, -span * .31);
    ctx.bezierCurveTo(span * .82, span * .12, span * .35, span * .30, 0, 0);
    ctx.fill();
    ctx.strokeStyle = '#ecffd688';
    ctx.lineWidth = .65;
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.quadraticCurveTo(span * .50, -span * .10, span * .89, -span * .28);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlant(ctx, x, ground, height, spread, seed, index, selected) {
    const phase = seed * 1.7 + index * .9;
    const curve = fraction => x + Math.sin(phase + fraction * 3) * spread * .38 * fraction;
    const tip = ground - height;
    if (selected) {
      ctx.fillStyle = '#fff2bf30';
      ctx.fillRect(x - spread * .68, tip - 8, spread * 1.36, height + 15);
      ctx.strokeStyle = '#fff2bf';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(x - spread * .68, tip - 8, spread * 1.36, height + 15);
      ctx.setLineDash([]);
    }
    ctx.fillStyle = '#c0a265';
    ctx.beginPath();
    ctx.ellipse(x, ground + 1.5, 3.8, 2.4, -.24, 0, Math.PI * 2);
    ctx.fill();
    if (height < 1) return;

    const palette = leafColors[(seed + index) % 2];
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.min(2.9, 1.25 + height / 80);
    ctx.strokeStyle = palette[1];
    ctx.beginPath();
    ctx.moveTo(x, ground);
    for (let i = 1; i <= 12; i++) ctx.lineTo(curve(i / 12), ground - height * i / 12);
    ctx.stroke();

    for (let node = 0; node < 5; node++) {
      const offset = .18 + node * .167;
      const direction = (node + seed) % 2 ? -1 : 1;
      const length = spread * (1 - node * .10) * smooth(clamp((height - 5 - node * 12) / 27));
      if (length < 1) continue;
      leaf(ctx, curve(offset), ground - offset * height, length, direction, -.28 + Math.sin(phase + node) * .15, palette);
      leaf(ctx, curve(offset), ground - offset * height, length * .76, -direction, .16, palette);
    }
    const curl = spread * .31 * smooth(clamp((height - 42) / 32));
    if (curl > 1) {
      ctx.strokeStyle = palette[0];
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const angle = i / 16 * Math.PI * 2;
        const radius = curl * (1 - i / 23);
        const xx = curve(1) + curl + Math.cos(angle + Math.PI) * radius;
        const yy = tip + curl * .3 + Math.sin(angle + Math.PI) * radius;
        if (i) ctx.lineTo(xx, yy);
        else ctx.moveTo(xx, yy);
      }
      ctx.stroke();
    }
  }

  function drawTray(tray, index) {
    const { canvas, ctx } = tray;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!ctx || !width || !height) return;
    const ratio = Math.min(2, devicePixelRatio || 1);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const ground = height - 27;
    const unit = (ground - 44) / maxHeight;
    if (index === 0) rulerTicks.forEach((tick, i) => {
      const top = `${ground - (40 - i * 10) * unit}px`;
      if (tick.style.top !== top) tick.style.top = top;
    });
    const brightness = tray.shownLight / 100;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, `hsl(151 24% ${16 + brightness * 22}%)`);
    sky.addColorStop(1, '#142e2a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const sunX = width * (state.common ? .50 : .56);
    const glow = ctx.createRadialGradient(sunX, 3, 4, sunX, 3, width * .61);
    glow.addColorStop(0, `rgba(255, 239, 165, ${brightness * .78})`);
    glow.addColorStop(1, '#fff5ad00');
    const beam = ctx.createLinearGradient(0, 10, 0, ground);
    beam.addColorStop(0, `rgba(255, 232, 151, ${brightness * .20})`);
    beam.addColorStop(1, '#ffec9700');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(sunX - width * .13, 8);
    ctx.lineTo(sunX + width * .13, 8);
    ctx.lineTo(width, ground);
    ctx.lineTo(0, ground);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#182922';
    ctx.beginPath();
    ctx.roundRect(sunX - width * .14, -2, width * .28, 13, 5);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 241, 177, ${.40 + brightness * .58})`;
    ctx.beginPath();
    ctx.roundRect(sunX - width * .115, 6, width * .23, 3, 2);
    ctx.fill();

    ctx.strokeStyle = '#d4e9ba42';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let cm = 0; cm <= 40; cm += 10) {
      const y = Math.round(ground - cm * unit) + .5;
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    for (const fraction of [.13, .50, .87]) {
      ctx.moveTo(width * fraction, height);
      ctx.lineTo(width * fraction, height * .27);
      ctx.quadraticCurveTo(width * fraction, height * .08, width * mix(fraction, .5, .35), 0);
    }
    ctx.stroke();

    ctx.fillStyle = '#0f241e';
    ctx.beginPath();
    ctx.roundRect(width * .038, ground - 3, width * .924, 20, 7);
    ctx.fill();
    const soil = ctx.createLinearGradient(0, ground - 4, 0, ground + 5);
    soil.addColorStop(0, '#a08958');
    soil.addColorStop(1, '#5e4c35');
    ctx.fillStyle = soil;
    ctx.fillRect(width * .065, ground - 4, width * .87, 9);

    const time = (state.day - 1) / (lastDay - 1);
    const spread = Math.min(44, width / 8.4);
    tray.shownHeights.forEach((target, seed) => {
      const growth = smooth(clamp((time - .065 - seed % 3 * .018) / .885));
      const x = width * (.106 + seed * .156);
      const selected = state.selected?.tray === index && state.selected.seed === seed;
      drawPlant(ctx, x, ground, target * unit * growth, spread, seed, index, selected);
    });
    ctx.fillStyle = '#5a7863';
    ctx.beginPath();
    ctx.roundRect(width * .038, ground + 5, width * .924, 12, [2, 2, 6, 6]);
    ctx.fill();
    ctx.fillStyle = '#c0d7ac32';
    ctx.fillRect(width * .065, ground + 7, width * .87, 1);
  }

  let frame = 0;
  let previous = 0;

  function updateTimeline() {
    const day = Math.floor(state.day);
    timeline.value = day;
    showText(dayValue, `${day} / ${lastDay}`);
    timeline.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `第 ${day} 天，共 ${lastDay} 天` : `Day ${day} of ${lastDay}`);
    const label = motion.matches ? (day === lastDay ? copy.first : copy.finish)
      : state.playing ? copy.pause : day === lastDay ? copy.replay : copy.continue;
    showText(play, L(label));
  }

  function animate(now) {
    frame = 0;
    const elapsed = previous ? Math.min(48, now - previous) : 16;
    previous = now;
    if (state.playing && state.visible) {
      state.day = Math.min(lastDay, state.day + elapsed / 235);
      if (state.day === lastDay) state.playing = false;
      updateTimeline();
    }
    const ease = motion.matches ? 1 : 1 - Math.exp(-elapsed / 75);
    let easing = false;
    trays.forEach((tray, index) => {
      function approach(current, target) {
        if (Math.abs(target - current) < .04) return target;
        easing = true;
        return mix(current, target, ease);
      }
      tray.shownLight = approach(tray.shownLight, tray.target.light);
      tray.shownHeights = tray.shownHeights.map((value, i) => approach(value, tray.target.heights[i]));
      drawTray(tray, index);
    });
    if (state.visible && (state.playing || easing)) requestFrame();
    else previous = 0;
  }

  function requestFrame() {
    if (!frame) frame = requestAnimationFrame(animate);
  }

  function setDay(day, playing = false) {
    state.day = day;
    state.playing = playing;
    updateTimeline();
    requestFrame();
  }

  function renderGarden() {
    $('#glasshouse').classList.toggle('is-shared', state.common);
    $('#common-garden').setAttribute('aria-pressed', state.common);
    $('#shared-control').hidden = !state.common;
    trays.forEach(tray => { tray.light.parentElement.hidden = state.common; });
    showText($('#garden-note'), L(state.common ? copy.common : copy.split));
    renderEvidence();
  }

  function loadExample(common) {
    state.common = common;
    const [first, second] = trays;
    first.line.value = 'A';
    second.line.value = common ? 'B' : 'A';
    if (common) {
      state.sharedLight = 60;
      sharedInput.value = 60;
    } else {
      first.light.value = 35;
      second.light.value = 80;
    }
    renderGarden();
    setDay(lastDay);
  }

  function setupExhibit(selector, render) {
    const buttons = $$(selector);
    let selected = buttons[0];
    const update = () => {
      buttons.forEach(button => button.setAttribute('aria-pressed', button === selected));
      render(selected);
    };
    buttons.forEach(button => button.addEventListener('click', () => {
      selected = button;
      update();
    }));
    Lab.onLang(update);
  }

  function q(prompt, options, explanation) {
    return { q: pair(...prompt), options: options.map(option => pair(...option)), answer: 0, explain: pair(...explanation) };
  }

  const quiz = [
    q(['Which observation describes a phenotype?', '哪一项描述的是表型？'],
      [['A plant measures 26 centimeters.', '一株豌豆高 26 厘米。'], ['The seed carries the line A genotype.', '种子携带 A 品系的基因型。'], ['The lamp is at 60%.', '灯的光照强度为 60%。'], ['Both trays get the same water.', '两盘的浇水量相同。']],
      ['A phenotype is a trait you can observe or measure. Height is one example.', '表型是可以观察或测量的性状。株高就是一个例子。']),
    q(['Which trays would isolate the effect of light?', '哪种设置可以单独比较光照的影响？'],
      [['A at 35% and A at 80%.', 'A 品系用 35% 光照，A 品系用 80% 光照。'], ['A at 35% and B at 80%.', 'A 品系用 35% 光照，B 品系用 80% 光照。'], ['A at 60% and B at 60%.', 'A、B 品系都用 60% 光照。'], ['B at 80% and B at 80%.', 'B 品系的两盘都用 80% 光照。']],
      ['Keep the genotype and other growing conditions the same. Change the light between the trays.', '两盘的基因型和其他生长条件都相同，只改变光照。']),
    q(['A averages 25 cm and B averages 30 cm under the same conditions. What does this support?', '同样的生长条件下，A、B 品系的平均株高分别为 25 和 30 厘米。这支持哪种解释？'],
      [['Inherited differences can influence height.', '遗传差异可能影响株高。'], ['The taller group received more light.', '较高的一组接受了更多光照。'], ['Every B plant is taller than every A plant.', 'B 品系的每一株都比 A 品系的任何一株高。'], ['Height depends entirely on soil.', '株高完全由土壤决定。']],
      ['In the model, the seed line is the only group condition that differs. The result compares means.', '在模型中，两组设置只有种子品系不同。这里比较的是两组的平均值。']),
    q(['A spans 21–29 cm. B spans 26–34 cm. What can you tell from a height of 26 cm alone?', 'A 品系的株高为 21–29 厘米，B 品系为 26–34 厘米。只知道一株高 26 厘米，可以得出什么结论？'],
      [['The plant could be from either line.', '这株豌豆可能属于任一品系。'], ['The plant must be from A.', '这株豌豆一定属于 A 品系。'], ['The plant must be from B.', '这株豌豆一定属于 B 品系。'], ['The plant is taller than every B plant.', '这株豌豆比 B 品系的每一株都高。']],
      ['26 cm lies in both ranges. The overlapping part is 26–29 cm.', '26 厘米落在两个区间内。两个区间重叠的部分是 26–29 厘米。']),
    q(['Why is it helpful to grow six plants per tray?', '为什么每盘要栽培 6 株豌豆？'],
      [['A group shows variation and reduces the influence of any one plant.', '观察一组植株能看到差异，也能减小单株对结果的影响。'], ['Six plants always grow to exactly the same height.', '6 株豌豆总会长到完全相同的高度。'], ['Six plants make the water level a genetic trait.', '6 株豌豆能让水量变成遗传性状。'], ['One tray can drop all its controlled variables.', '其中一盘就不用控制其他变量了。']],
      ['Individual heights vary. A group lets you compare typical heights and the spread of measurements.', '单株的高度会有差异。观察一组植株，可以比较平均株高和测量值的分布。']),
    q(['Why do a Himalayan rabbit’s cooler ears have darker fur?', '为什么喜马拉雅兔较凉的耳朵上长着深色的毛？'],
      [['Its gene variant lets cooler areas add dark pigment to new fur.', '它携带的基因版本使较凉部位的新毛带有深色色素。'], ['Its ear cells acquired a different inherited genotype.', '它的耳朵细胞获得了另一种遗传基因型。'], ['The ears get more light than the body.', '耳朵比躯干接受更多光照。'], ['The fur changes lineage as it grows.', '毛在生长时会改变品系。']],
      ['A temperature-sensitive enzyme makes more dark pigment in cooler areas. The rabbit’s genotype is shared across these regions.', '对温度敏感的酶在较凉处帮助产生更多深色色素。兔子这些部位的基因型相同。']),
    q(['A pea plant grows taller after a light change. What evidence would help test inheritance?', '光照改变后，一株豌豆长高了。哪些证据有助于检验这种差异能否遗传？'],
      [['Compare offspring from both groups under matched conditions.', '把两组的后代放在相同条件下比较。'], ['Take one picture of the tall plant.', '拍一张这株较高豌豆的照片。'], ['Measure only the leaves on that plant.', '只测量这株豌豆的叶片。'], ['Increase the light again and ignore offspring.', '再次增强光照，只观察亲本。']],
      ['A change during one plant’s life shows how it grew. Offspring in shared conditions give evidence about inheritance.', '一株植物长高，只反映它这一次的生长情况。在共同条件下比较后代，才能获得有关遗传的证据。']),
    q(['Both the seed line and light differ between two trays. What is a useful next trial?', '两盘的品系和光照都不同。下一次怎样试验，才能单独比较品系的影响？'],
      [['Repeat the two lines with the same light.', '保留两个品系，把光照调成相同。'], ['Change the soil as well.', '连土壤也换掉。'], ['Add more light to the brighter tray.', '把较亮的一盘再调亮。'], ['Keep the original settings and label the taller line as inherited.', '保持原来的设置，把较高的一组标为遗传造成的。']],
      ['Matching the light gives a fair comparison of the lines. The other growing conditions stay steady.', '光照相同、其他生长条件也相同，才能公平比较两个品系。'])
  ];

  const plain = markup => {
    const element = document.createElement('template');
    element.innerHTML = markup;
    element.content.querySelectorAll('rt, rp, .py').forEach(node => node.remove());
    return element.content.textContent.trim().replace(/\s+/g, ' ');
  };
  const spoken = pieces => pieces.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const altText = new Map($$('[data-alt-zh]').map(element => [element, element.alt]));
  const quizHost = $('#pea-quiz');
  const lessonTitle = pair('Same Genes, Different Growing Conditions', '基因相同，环境不同：性状怎样变化');
  const footerStandard = pair('PEP Grade 8, Book 2 · Inheritance and variation', '人教版八年级下册 · 生物的遗传与变异');

  function readAll() {
    const labels = $$('.pea [data-zh], .pea [data-zh-html], .pea [data-alt-zh], .pea [data-read-invariant], .lab-footer [data-zh], .lab-nav .links [data-zh], .lab-nav .crumb .t[data-zh], .lab-nav .crumb .t [data-zh]').map(element => {
      const d = element.dataset;
      if (d.altZh) return pair(altText.get(element), d.altZh);
      if (d.zhHtml) return pair(plain(d.enHtml || element.innerHTML), plain(d.zhHtml));
      if (d.readInvariant != null) return pair(element.textContent.trim(), element.textContent.trim());
      return pair(d.en ?? plain(element.innerHTML), d.zh);
    });
    const means = [...new Set(['A', 'B'].flatMap(line => lightLevels.map(light => meanHeight(line, light))))];
    const numeric = new Set(lightLevels.map(light => `${light}%`));
    const dynamic = Object.values(copy).filter(text => text !== copy.overlap);
    for (let n = 0; n <= maxHeight; n++) numeric.add(String(n));
    for (const mean of means) numeric.add(spanText(mean - 4, mean + 4));
    const overlaps = new Set();
    for (const a of means) for (const b of means) {
      const low = Math.max(a, b) - 4;
      const high = Math.min(a, b) + 4;
      if (low <= high) overlaps.add(spanText(low, high));
    }
    overlaps.forEach(range => dynamic.push(pair(format(copy.overlap.en, {range}), format(copy.overlap.zh, {range}))));
    for (let day = 1; day <= lastDay; day++) numeric.add(`${day} / ${lastDay}`);
    return spoken([...labels, ...dynamic, ...[...numeric].map(value => pair(value, value))]);
  }

  function readQuiz() {
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const count = quiz.length;
    const details = quiz.flatMap(item => [item.q, ...item.options, item.explain, pair(
      wrong.en + item.options[item.answer].en, wrong.zh + item.options[item.answer].zh
    )]);
    for (let n = 1; n <= count; n++) details.push(pair(format(q.en, {n, t: count}), format(q.zh, {n, t: count})));
    for (let s = 0; s <= count; s++) details.push(pair(format(done.en, {s, t: count}), format(done.zh, {s, t: count})));
    return spoken([...details, right, nextQ, again])
      .map(([text, lang]) => [text.replace(/[\p{Extended_Pictographic}️▶↺]/gu, '').trim(), lang]);
  }

  function prepareQuizReading() {
    const result = quizHost.querySelector('.qtext > span[data-noread]');
    if (result) result.removeAttribute('data-noread');
  }

  Lab.ready(() => {
    trays.forEach(tray => {
      tray.line.addEventListener('change', renderEvidence);
      tray.light.addEventListener('input', renderEvidence);
    });
    sharedInput.addEventListener('input', () => {
      state.sharedLight = +sharedInput.value;
      renderEvidence();
    });
    $('#common-garden').addEventListener('click', () => {
      state.common = !state.common;
      renderGarden();
      setDay(motion.matches ? lastDay : 1, !motion.matches);
    });
    timeline.addEventListener('input', () => setDay(+timeline.value));
    play.addEventListener('click', () => {
      if (motion.matches) setDay(state.day === lastDay ? 1 : lastDay);
      else setDay(state.day === lastDay ? 1 : state.day, !state.playing);
    });
    demoButtons.forEach((button, index) => button.addEventListener('click', () => loadExample(index === 1)));
    $('#read-evidence').addEventListener('click', () => {
      const overlap = $('#overlap-note').textContent;
      Lab.speak(L(comparison()), { onend: completed => { if (completed) Lab.speak(overlap); } });
    });
    setupExhibit('[data-fur]', button => {
      $('#fur-exhibit').dataset.part = button.dataset.fur;
      showText($('#fur-outcome'), L(button.dataset.fur === 'ears' ? copy.furEars : copy.furBody));
    });
    setupExhibit('[data-oak]', button => {
      showText($('#oak-outcome'), L(button.dataset.oak === 'wild' ? copy.oakWild : copy.oakGarden));
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        state.visible = entry.isIntersecting;
        if (state.visible) requestFrame();
      }).observe(greenhouse);
    }
    if ('ResizeObserver' in window) {
      const resize = new ResizeObserver(requestFrame);
      trays.forEach(tray => resize.observe(tray.canvas));
    } else window.addEventListener('resize', requestFrame);
    motion.addEventListener('change', () => setDay(motion.matches ? lastDay : state.day));

    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const questionText = quizHost.querySelector('.qtext');
    const feedback = quizHost.querySelector('.feedback');
    questionText.tabIndex = -1;
    feedback.classList.add('pline');
    feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', 'pea-answer-explanation');
    quizHost.querySelector('.explain').id = 'pea-answer-explanation';
    quizHost.querySelector('.qnext').addEventListener('click', () => {
      prepareQuizReading();
      questionText.focus();
    });
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
    });
    // The catalog standard is Chinese only. Give the shared footer a bilingual label here.
    const standard = $('.lab-footer > p');
    if (standard) {
      standard.dataset.zh = footerStandard.zh;
      standard.textContent = footerStandard.en;
      Lab.translate(standard.parentElement);
    }
    // Upcoming catalog entries are hidden from Lab.topic until release.
    if (!Lab.topic && $('.lab-nav .crumb')) {
      const title = document.createElement('span');
      title.className = 't';
      title.textContent = '/ ' + lessonTitle.en;
      title.dataset.zh = '/ ' + lessonTitle.zh;
      $('.lab-nav .crumb').append(title);
      Lab.translate($('.lab-nav'));
    }
    Lab.readAll(readAll);
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(readQuiz);
    else Lab.readAll(readQuiz);
    Lab.onLang(() => {
      altText.forEach((en, element) => { element.alt = Lab.lang === 'zh' ? element.dataset.altZh : en; });
      prepareQuizReading();
      const chinese = Lab.lang === 'zh';
      if (!Lab.topic) document.title = L(lessonTitle) + ' · ' + L(Lab.UI.home);
      const voice = $('.lab-voice');
      const theme = $('.lab-theme');
      if (voice) voice.title = chinese ? '朗读设置' : 'Read-aloud settings';
      if (voice) voice.setAttribute('aria-label', voice.title);
      if (theme) theme.title = L(Lab.UI.theme);
      if (theme) theme.setAttribute('aria-label', theme.title);
      renderGarden();
      updateTimeline();
    });
    setDay(motion.matches ? lastDay : 1, !motion.matches);
  });
})();
