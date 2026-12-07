(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({en, zh});
  const numberCopy = value => pair(String(value), String(value));
  const say = (id, text) => {
    const element = $(id);
    const copy = Lab.L(text);
    if (element.textContent !== copy) element.textContent = copy;
  };
  const show = (id, visible) => { $(id).toggleAttribute('hidden', !visible); };
  const pressed = (button, selected) => button.setAttribute('aria-pressed', String(selected));
  const rows = texts => texts.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  const progressCopy = (value, limit) => numberCopy(value + ' / ' + limit);
  const phi = (1 + Math.sqrt(5)) / 2;
  const golden = 360 / (1 + phi);
  const tau = 2 * Math.PI;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const gardenMessages = {
    gold: pair('The golden angle staggers the seeds. Look for curved rows in both directions.',
      '用黄金角把种子错开摆。找找朝两个方向弯的种子行。'),
    135: pair('Eight steps make three full turns. The seeds line up in eight spokes.',
      '转八次正好是三整圈。种子排成八条放射线。'),
    144: pair('Five steps make two full turns. The seeds line up in five spokes.',
      '转五次正好是两整圈。种子排成五条放射线。'),
    other: pair('Look for gaps or curved rows. A small change in angle can make a different pattern.',
      '找找空隙或弯曲的种子行。角度变一点，图案就可能变。')
  };
  const traceMessages = {
    34: pair('34 counterclockwise rows. Each solid line joins seeds 34 steps apart.',
      '逆时针有 34 行。每条实线连接放置顺序中相隔 34 步的种子。'),
    55: pair('55 clockwise rows. Each dashed line joins seeds 55 steps apart.',
      '顺时针有 55 行。每条虚线连接放置顺序中相隔 55 步的种子。')
  };
  const traceOff = pair('Follow a single row with your eyes, then switch directions.', '先沿着一行看，再换个方向。');
  const growCopy = pair('Grow bloom', '播放生长过程');
  const stopCopy = pair('Finish growing', '结束生长动画');
  const turnText = angle => numberCopy(angle.toFixed(1) + '°');
  const turnSpeech = angle => pair(angle.toFixed(1) + ' degrees', angle.toFixed(1) + ' 度');
  const seedCount = 440;
  const fills = ['#f3c969','#edd285','#efb957','#e4b172','#ffe4a3','#bd8c49','#eed289','#e9c97c','#c9cb78','#dcb06a'];
  const seeds = Array.from({length: seedCount}, (_, i) => ({
    radius: 7.24 * Math.sqrt(i + .2),
    fill: fills[(i * 137 + i % 17 * 13) % fills.length]
  }));
  const garden = {angle:golden, drawn:golden, family:0, count:74, frame:0, growing:false, touched:false};
  const flower = $('bloom');
  const bloomContext = flower.getContext('2d');
  const flowerWidth = 476;
  const flowerHeight = 400;
  const backdrop = document.createElement('canvas');

  function drawBackdrop() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    backdrop.width = flower.width = Math.round(flowerWidth * ratio);
    backdrop.height = flower.height = Math.round(flowerHeight * ratio);
    const ctx = backdrop.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.translate(238, 198);
    ctx.strokeStyle = '#b6d5a631';
    ctx.lineWidth = 1;
    for (const radius of [156, 183, 193]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, tau);
      ctx.stroke();
    }
    for (let i = 0; i < 72; i++) {
      ctx.save();
      ctx.rotate(i * tau / 72);
      ctx.strokeStyle = i % 6 === 0 ? '#b7d6a57a' : '#b7d6a535';
      ctx.beginPath();
      ctx.moveTo(i % 6 === 0 ? 183 : 189, 0);
      ctx.lineTo(193, 0);
      ctx.stroke();
      ctx.restore();
    }
    const shade = (tip, root) => {
      const gradient = ctx.createLinearGradient(187, 0, 141, 0);
      gradient.addColorStop(0, tip);
      gradient.addColorStop(1, root);
      return gradient;
    };
    const outerPetal = shade('#e9b56a', '#894e2a');
    const innerPetal = shade('#ffe09a', '#b97b38');
    for (let i = 0; i < 42; i++) {
      const outer = i % 2 === 0;
      ctx.save();
      ctx.rotate(i * tau / 42 + .045);
      ctx.fillStyle = outer ? outerPetal : innerPetal;
      ctx.beginPath();
      ctx.moveTo(141, -8);
      ctx.quadraticCurveTo(162, -20, outer ? 187 : 177, -2);
      ctx.quadraticCurveTo(172, 11, 145, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = outer ? '#e3a55b' : '#f6d57b';
      ctx.beginPath();
      ctx.moveTo(156, 1);
      ctx.quadraticCurveTo(166, -1, outer ? 182 : 174, -2);
      ctx.stroke();
      ctx.restore();
    }
    const light = ctx.createRadialGradient(-52, -44, 5, 0, 0, 154);
    light.addColorStop(0, '#4c4b2d');
    light.addColorStop(.78, '#343223');
    light.addColorStop(1, '#241f17');
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(0, 0, 154, 0, tau);
    ctx.fill();
    ctx.strokeStyle = '#9a7543';
    ctx.lineWidth = 2;
    ctx.stroke();

  }

  function drawFlower(hint = -1) {
    if (!backdrop.width || backdrop.width !== Math.round(flowerWidth * Math.min(devicePixelRatio || 1, 2))) {
      drawBackdrop();
    }
    const ctx = bloomContext;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, flower.width, flower.height);
    ctx.drawImage(backdrop, 0, 0);
    const ratio = flower.width / flowerWidth;
    ctx.setTransform(ratio, 0, 0, ratio, 238 * ratio, 198 * ratio);
    ctx.save();
    const radians = garden.drawn * Math.PI / 180;
    const coords = [];
    for (let i = 0; i < garden.count; i++) {
      const {radius, fill} = seeds[i];
      const theta = radians * i - Math.PI / 2;
      const x = radius * Math.cos(theta);
      const y = radius * Math.sin(theta);
      coords.push([x, y]);
      ctx.fillStyle = i > hint - 12 && i <= hint ? '#fff1ab' : fill;
      ctx.beginPath();
      ctx.ellipse(x, y, i < 6 ? 2.4 : 3.35, 2.58, theta + .35, 0, tau);
      ctx.fill();
    }
    if (garden.family && Math.abs(garden.drawn - golden) < .002) {
      for (let j = 0; j < garden.family; j++) {
        const featured = j % (garden.family === 34 ? 7 : 11) === 0;
        ctx.strokeStyle = garden.family === 34 ? '#d7ffba' : '#b4f6ff';
        ctx.globalAlpha = featured ? 1 : .54;
        ctx.lineWidth = featured ? 2.5 : 1.15;
        ctx.setLineDash(garden.family === 55 ? [3, 2] : []);
        ctx.beginPath();
        for (let i = 102 + j; i < coords.length; i += garden.family) {
          const [x, y] = coords[i];
          if (i === 102 + j) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function stopFlower() {
    cancelAnimationFrame(garden.frame);
    garden.count = seedCount;
    garden.growing = false;
    say('garden-replay', growCopy);
  }

  function growFlower() {
    stopFlower();
    garden.drawn = garden.angle;
    if (reduced.matches) {
      drawFlower();
      return;
    }
    garden.count = 74;
    garden.growing = true;
    say('garden-replay', stopCopy);
    drawFlower(garden.count - 1);
    const start = performance.now();
    const tick = now => {
      const time = Math.min(1, (now - start) / 2850);
      const completion = 1 - (1 - time) ** 1.7;
      garden.count = 74 + Math.floor((seedCount - 74) * completion);
      if (time < 1) {
        drawFlower(garden.count - 1);
        garden.frame = requestAnimationFrame(tick);
      } else {
        stopFlower();
        drawFlower();
      }
    };
    garden.frame = requestAnimationFrame(tick);
  }

  function setTurn(angle, {animate = false, family = 0} = {}) {
    garden.touched = true;
    stopFlower();
    garden.angle = angle;
    garden.family = family;
    $('turn').value = angle.toFixed(1);
    if (animate && !reduced.matches && garden.drawn !== angle) {
      const start = performance.now();
      const from = garden.drawn;
      const tick = now => {
        const progress = Math.min(1, (now - start) / 330);
        garden.drawn = from + (angle - from) * (1 - (1 - progress) ** 3);
        drawFlower();
        if (progress < 1) garden.frame = requestAnimationFrame(tick);
      };
      garden.frame = requestAnimationFrame(tick);
    } else {
      garden.drawn = angle;
      drawFlower();
    }
    renderGarden();
  }

  function renderGarden() {
    const key = garden.angle === golden ? 'gold' : [135, 144].includes(garden.angle) ? garden.angle : 'other';
    all('[data-angle]').forEach(button => pressed(button, button.dataset.angle === String(key)));
    all('[data-family]').forEach(button => pressed(button, Number(button.dataset.family) === garden.family));
    say('turn-out', turnText(garden.angle));
    $('turn').setAttribute('aria-valuetext', Lab.L(turnSpeech(garden.angle)));
    say('garden-result', gardenMessages[key]);
    say('trace-result', traceMessages[garden.family] || traceOff);
    say('garden-replay', garden.growing ? stopCopy : growCopy);
  }

  function prepareFlower() {
    if (reduced.matches) garden.count = seedCount;
    drawFlower();
    if (reduced.matches) return;
    if (!window.IntersectionObserver) {
      growFlower();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!garden.touched && !reduced.matches) growFlower();
    }, {threshold:.18});
    observer.observe(flower);
  }

  const fib = [1, 1];
  while (fib.length < 12) fib.push(fib.at(-1) + fib.at(-2));
  const rabbit = {month:4};
  const monthCopy = month => pair('Month ' + month, '第 ' + month + ' 个月');
  const rabbitCount = n => pair(n + (n === 1 ? ' pair' : ' pairs'), n + ' 对');
  const rabbitExtra = n => numberCopy('+' + n);
  const rabbitSum = month => {
    if (month === 1) return pair('One young pair starts the model.', '从一对幼兔开始。');
    if (month === 2) return pair('The first young pair has grown up.', '第一对幼兔长大了。');
    const sum = fib[month - 2] + ' + ' + fib[month - 3] + ' = ' + fib[month - 1];
    return pair(sum + ' pairs', sum + ' 对');
  };
  const ratioCopy = month => {
    if (month === 1) return pair('The first ratio appears in month two.', '第 2 个月出现第一个比值。');
    const current = fib[month - 1];
    const previous = fib[month - 2];
    const ratio = current / previous;
    const value = Number(ratio.toFixed(5));
    return numberCopy(current + ' ÷ ' + previous + (value === ratio ? ' = ' : ' ≈ ') + value);
  };
  const bunny = '<svg viewBox="0 0 25 30" aria-hidden="true"><path fill="currentColor" d="M7.8 15C3.2 7.4 5 .9 7.9 1.6c2.7.8 3.4 8 3.4 10.8 1-.2 2-.2 3 0 .2-5 1.5-10.8 4-10.6 3.3.1 2.6 8.4-.6 13.2 2.5 1.4 4 3.8 4 6.4 0 4.4-3.8 6.8-9.2 6.8-5.3 0-9-2.5-9-6.8 0-2.8 1.6-5 4.3-6.4Z"/><circle fill="var(--surface)" cx="9" cy="20" r="1.2"/><circle fill="var(--surface)" cx="16" cy="20" r="1.2"/></svg>';
  const iconLimit = 6;
  const bunnyIcons = n => bunny.repeat(Math.min(n, iconLimit)) +
    (n > iconLimit ? `<strong>${Lab.L(rabbitExtra(n - iconLimit))}</strong>` : '');


  function drawChart() {
    const x = i => 38 + 25 * i;
    const y = n => 86 - (n - 1) * 66;
    const points = fib.slice(1, rabbit.month).map((n, i) => [x(i), y(n / fib[i])]);
    $('ratio-chart').innerHTML =
      '<path d="M38 14V86H288" fill="none" stroke="var(--hair)"/>' +
      '<text x="16" y="25">2</text><text x="16" y="91">1</text>' +
      '<text x="34" y="106">2</text><text x="276" y="106">12</text>' +
      '<path d="M38 ' + y(phi) + 'H288" fill="none" stroke="var(--honey)" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<text x="246" y="37">φ</text>' +
      '<polyline points="' + points.map(point => point.join(',')).join(' ') + '" fill="none" stroke="currentColor" stroke-width="3"/>' +
      points.map(([cx, cy], i) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + (i === points.length - 1 ? 5 : 3) +
        '" fill="currentColor" stroke="var(--surface)" stroke-width="1"/>').join('');
  }

  function renderRabbits() {
    const {month} = rabbit;
    const grown = fib[month - 2] || 0;
    const young = fib[month - 1] - grown;
    say('rabbit-month', monthCopy(month));
    say('grown', rabbitCount(grown));
    say('young', rabbitCount(young));
    $('grown-art').innerHTML = bunnyIcons(grown);
    $('young-art').innerHTML = bunnyIcons(young);
    $('rabbit-series').innerHTML = fib.slice(0, month).map(n => '<li>' + n + '</li>').join('');
    $('rabbit-series').setAttribute('aria-label', Lab.L(rabbitSeriesLabel));
    const slider = $('rabbit-step');
    slider.value = month;
    slider.setAttribute('aria-valuetext', Lab.L(monthCopy(month)));
    $('rabbit-next').setAttribute('aria-disabled', String(month === fib.length));
    say('rabbit-step-out', progressCopy(month, fib.length));
    say('rabbit-sum', rabbitSum(month));
    say('ratio-now', ratioCopy(month));
    drawChart();
  }

  const rabbitSeriesLabel = pair('Rabbit pairs by month', '每月的兔子对数');
  const sheet = $('sheet');
  const paper = {cut:3, arcs:true};
  const cutLimit = 7;
  const tileColors = ['#e9ae54','#7ab3a2','#f3ce84','#98c6b1','#d78354','#c0d5ad','#ffe5a5'];
  const paperFacts = cut => {
    const long = (10 * phi ** (1 - cut)).toFixed(2);
    const short = (10 * phi ** (-cut)).toFixed(2);
    if (cut === 0) return pair('Fresh sheet ≈ ' + long + ' × ' + short + ' cm.', '整张纸约为 ' + long + ' × ' + short + ' 厘米。');
    return pair('Leftover ≈ ' + long + ' × ' + short + ' cm. The ratio is still about 1.618.',
      '余下的纸约为 ' + long + ' × ' + short + ' 厘米。长短边之比仍约为 1.618。');
  };
  const paperSpeech = cut => pair(cut + (cut === 1 ? ' cut' : ' cuts'), '剪了 ' + cut + ' 次');
  function drawPaper() {
    let x = (400 - 202 * phi) / 2;
    let y = 34;
    let width = 202 * phi;
    let height = 202;
    let tiles = '';
    let arcs = '';
    const rect = (x, y, w, h, style) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" ' + style + '/>';
    const original = rect(x, y, width, height, 'fill="#ffe4a4" stroke="#80582e" stroke-width="2"');
    for (let i = 0; i < paper.cut; i++) {
      const side = Math.min(width, height);
      const left = i % 4;
      const sx = x + (left === 2 ? width - side : 0);
      const sy = y + (left === 3 ? height - side : 0);
      const turns = [[sx, sy + side, sx + side, sy], [sx, sy, sx + side, sy + side],
        [sx + side, sy, sx, sy + side], [sx + side, sy + side, sx, sy]];
      const [x0, y0, x1, y1] = turns[left];
      tiles += rect(sx, sy, side, side, 'class="' + (i === paper.cut - 1 ? 'gr-tile' : '') + '" fill="' +
        tileColors[i] + '" stroke="#795731" stroke-width="1.1"');
      arcs += '<path class="gr-arc" pathLength="1" d="M ' + x0 + ' ' + y0 + ' A ' + side + ' ' + side +
        ' 0 0 1 ' + x1 + ' ' + y1 + '" />';
      if (left % 2 === 0) width -= side;
      else height -= side;
      if (left === 0) x += side;
      if (left === 1) y += side;
    }
    const side = Math.min(width, height);
    const next = paper.cut % 4;
    const cutX = x + (next === 2 ? width - side : side);
    const cutY = y + (next === 3 ? height - side : side);
    const guide = next % 2 === 0 ? [cutX, y, cutX, y + height] :
      [x, cutY, x + width, cutY];
    const labels = '<text x="200" y="25" text-anchor="middle">16.18</text>' +
      '<text x="26" y="135" text-anchor="middle" transform="rotate(-90 26 135)">10</text>';
    const leftover = paper.cut ? rect(x, y, width, height, 'fill="#fff7df" stroke="#22594c" stroke-width="2.8"') : '';
    sheet.innerHTML = '<defs><pattern id="paper-grid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="#987649" stroke-opacity=".21"/></pattern></defs>' +
      '<rect width="400" height="270" rx="18" fill="url(#paper-grid)"/>' + original + tiles + leftover +
      (paper.cut < cutLimit ? '<path d="M' + guide[0] + ' ' + guide[1] + 'L' + guide[2] + ' ' + guide[3] +
        '" stroke="#634322" stroke-width="2" stroke-dasharray="4 3"/>' : '') +
      labels + (paper.arcs ? '<g fill="none" stroke="#192f2a" stroke-width="3.2" stroke-linecap="round">' + arcs + '</g>' : '');
  }


  function renderPaper() {
    drawPaper();
    const slider = $('paper-step');
    slider.value = paper.cut;
    slider.setAttribute('aria-valuetext', Lab.L(paperSpeech(paper.cut)));
    $('paper-next').setAttribute('aria-disabled', String(paper.cut === cutLimit));
    pressed($('paper-arc'), paper.arcs);
    say('paper-step-out', progressCopy(paper.cut, cutLimit));
    say('paper-size', paperFacts(paper.cut));
  }
  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const ccLicense = version => 'https://creativecommons.org/licenses/by-sa/' + version + '/';
  const publicDomain = pair('Public domain', '公有领域');
  const photos = {
    sun: {
      files: ['sunflower.jpg'], pages: ['Sonnenblume_fibonacci89_144.jpg'], author: 'Josef Gräf (Igambris)',
      name: pair('Sunflower', '向日葵'), license: publicDomain,
      alt: pair('Dried sunflower head with numbered spiral marks', '带有螺旋计数标记的干向日葵花盘'),
      caption: pair('Look just below the yellow 89 for the red 144. The numbered marks track opposite directions.', '在黄色的 89 下方找红色的 144。两色数字标记相反的方向。'),
      counts: [pair('Clockwise 89 · Counterclockwise 144', '顺时针 89 条 · 逆时针 144 条')],
      notes: [pair('Use the zoom to read the last labels. Each number marks a whole row on this flower.',
        '放大后看看编号。每个编号标记花盘上的一条螺旋。')]
    },
    cone: {
      files: ['pinecone-8.jpg', 'pinecone-13.jpg'], pages: ['PommeDePinFibonacciB.PNG', 'PommeDePinFibonacci.PNG'],
      author: 'Nerfles', name: pair('Pinecone', '松果'), license: pair('CC BY-SA 4.0', 'CC BY-SA 4.0'), licenseUrl: ccLicense('4.0'),
      alt: pair('Numbered spiral rows marked on the base of a pinecone', '松果底部的螺旋鳞片行标有数字'),
      caption: pair('Start at the center and count each numbered row once.', '从中心向外看，每条带编号的螺旋只数一次。'),
      counts: [pair('8 pale spirals', '8 条浅色螺旋'), pair('13 dark spirals', '13 条深色螺旋')],
      notes: [pair('Eight pale lines curl one way. Compare them with the dark lines on the same cone.',
        '8 条浅色线朝同一方向弯。再看看同一松果上的深色线。'),
      pair('Thirteen dark lines curl the other way. Eight and thirteen are Fibonacci neighbors.',
        '13 条深色线朝反方向弯。8 和 13 在斐波那契数列中相邻。')]
    },
    rom: {
      files: ['romanesco.jpg'], pages: ['Romanesco_Broccoli.jpg'], author: 'Donovan Govan',
      name: pair('Romanesco', '宝塔花菜'),
      license: pair('CC BY-SA 3.0', 'CC BY-SA 3.0'), licenseUrl: ccLicense('3.0'),
      alt: pair('Green Romanesco cauliflower with cone-shaped buds', '长着许多锥形花蕾的绿色宝塔花菜'),
      caption: pair('Look at one cone, then at the smaller buds that make it.', '先看一个大花蕾，再看它上面的小花蕾。'),
      counts: [pair('Another specimen · 8 and 13 rows', '另一个样本 · 8 条和 13 条')],
      notes: [pair('Look for smaller cones along the guides. Published counts come from another head.',
        '沿着示意线找找更小的花塔。文献中的条数是从另一个花球数出来的。')],
      view: '0 0 600 590',
      guides: ['M327 61 Q316 102 273 131 T218 209 T208 365',
        'M326 61 Q343 102 372 140 T415 232 T435 339']
    },
    pine: {
      files: ['pineapple.jpg'], pages: ['Ananas_comosus000.jpg'], author: 'Paul venter',
      name: pair('Pineapple', '菠萝'),
      license: pair('CC BY-SA 3.0', 'CC BY-SA 3.0'), licenseUrl: ccLicense('3.0'),
      alt: pair('Pineapple skin with a diamond pattern of fruitlets', '菠萝表面的菱形小果排列'),
      caption: pair('Follow the center of each pineapple eye along a slant.', '沿着斜线，找一个个菠萝眼的中心。'),
      counts: [pair('Whole fruit examples · 8, 13, 21 rows', '整颗菠萝的实例 · 8、13、21 条')],
      notes: [pair('Follow two lines through the same eye. Whole fruits can show 8, 13 and 21 rows in three directions.',
        '沿线找找，两行会经过同一个菠萝眼。绕整颗果实数，三组螺旋可以分别有 8、13 和 21 条。')],
      view: '0 0 600 400',
      guides: ['M46 277 Q76 241 130 215 T240 156 T348 107 T440 45',
        'M260 25 Q307 61 348 107 T436 198 Q474 234 493 300',
        'M99 357 Q148 325 213 299 T326 260 T436 198 T497 145',
        'M159 79 Q198 113 240 156 Q292 201 326 260 T397 339']
    }
  };

  const specimen = {key:'sun', side:0, overlay:true, zoom:false};
  const photoSizes = {
    'sunflower.jpg':[1100, 950], 'pinecone-8.jpg':[490, 456], 'pinecone-13.jpg':[505, 463],
    'romanesco.jpg':[1100, 1082], 'pineapple.jpg':[1100, 733]
  };
  const creditCopy = photo => pair('Photo by ' + photo.author + ' ·', '照片作者：' + photo.author + ' ·');
  const photoEdits = {
    sun: pair('Resized photo', '调整了照片尺寸'),
    cone: pair('Converted to JPEG', '已转为 JPEG 格式'),
    rom: pair('Resized, with guide lines', '调整了尺寸，配有示意线'),
    pine: pair('Cropped, with guide lines', '裁剪了照片，配有示意线')
  };


  function renderSpecimen() {
    const photo = photos[specimen.key];
    const file = photo.files[specimen.side];
    const [width, height] = photoSizes[file];
    const img = $('spec-photo');
    const fit = $('spec-fit');
    fit.style.setProperty('--photo-ratio', width / height);
    fit.toggleAttribute('data-zoom', specimen.zoom);
    img.width = width;
    img.height = height;
    if (img.getAttribute('src') !== 'golden-ratio/' + file) img.src = 'golden-ratio/' + file;
    img.alt = Lab.L(photo.alt);
    say('spec-name', photo.name);
    say('spec-caption', photo.caption);
    say('spec-credit', creditCopy(photo));
    say('spec-edit', photoEdits[specimen.key]);
    const license = $('spec-license');
    if (photo.licenseUrl) license.href = photo.licenseUrl;
    else license.removeAttribute('href');
    say('spec-license', photo.license);
    $('spec-source').href = commons + photo.pages[specimen.side];
    all('[data-spec]').forEach(button => pressed(button, button.dataset.spec === specimen.key));
    show('spec-side', specimen.key === 'cone');
    show('spec-overlay', Boolean(photo.guides));
    show('spec-zoom', specimen.key === 'sun');
    pressed($('spec-overlay'), specimen.overlay);
    pressed($('spec-zoom'), specimen.zoom);
    say('spec-count', photo.counts[specimen.side]);
    say('spec-result', photo.notes[specimen.side]);
    const guide = $('spec-guide');
    if (photo.guides) {
      guide.setAttribute('viewBox', photo.view);
      guide.innerHTML = photo.guides.map(path => '<path d="' + path + '"/>').join('');
    }
    show('spec-guide', Boolean(photo.guides) && specimen.overlay);
  }
  const myths = [
    {
      claim: pair('“The builders of the Parthenon planned its front using the golden ratio.”', '“帕特农神庙的正面是按黄金比建造的。”'),
      why: pair('A builder’s plan with dimensions would help. The surviving evidence leaves the builders’ intent uncertain.',
        '带尺寸的原始图纸更有说服力。现有证据无法确定建造者的意图。'),
      art: '<path fill="#bc9863" d="M34 72 160 26l126 46H34ZM41 80h238v11H41zM37 153h246v10H37zM28 166h264v11H28z"/>' +
        '<path stroke="#eac68c" stroke-width="13" d="M54 90v64m35-64v64m35-64v64m36-64v64m36-64v64m35-64v64m35-64v64"/>'
    },
    {
      claim: pair('“Leonardo used the golden ratio to place the Mona Lisa’s features.”', '“达·芬奇用黄金比安排了《蒙娜丽莎》里的五官位置。”'),
      why: pair('The frame fits many crops. A sketch by Leonardo with measurements would help test the claim.',
        '同一个框可以套在画的很多地方。达·芬奇带有尺寸标记的草图，更有助于检验这个说法。'),
      art: '<rect x="87" y="13" width="146" height="178" rx="8" fill="#56765a" stroke="#c79d64" stroke-width="5"/>' +
        '<path d="M90 113q32-39 71-16t68-24v107H90Z" fill="#799672"/><path d="M105 171q11-38 52-43 45 1 58 43Z" fill="#262c2a"/>' +
        '<path d="M130 74q-1-36 29-37 30 1 31 35l2 59q-21-14-32-17-15 4-34 17Z" fill="#342a20"/>' +
        '<path d="M141 62q18 0 36-7 12 24 0 45-8 17-20 13-14-5-18-24Z" fill="#d8a273"/>' +
        '<path d="M146 87h5m14-1h5m-18 17q5 2 10 0" fill="none" stroke="#472f22" stroke-width="2" stroke-linecap="round"/>'
    },
    {
      claim: pair('“Everyone’s body has the same golden proportions.”', '“每个人的身体比例都符合黄金比。”'),
      why: pair('Body proportions vary from person to person. Measuring many people would show the range.',
        '不同人的身体比例有差异。测量更多人，可以看出比例的变化范围。'),
      art: '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="11">' +
        '<path d="M106 111l-23 23m23-23 24 19m-24-19v35m0 0-17 32m17-32 15 32" stroke="#8ec7ad"/>' +
        '<path d="M172 72l-30 29m30-29 30 29m-30-29v52m0 0-21 54m21-54 20 54" stroke="#f2c77f"/>' +
        '<path d="M232 94l-17 22m17-22 18 23m-18-23v44m0 0-14 40m14-40 15 40" stroke="#b8a5dc"/></g>' +
        '<circle cx="106" cy="91" r="13" fill="#8ec7ad"/><circle cx="172" cy="50" r="15" fill="#f2c77f"/><circle cx="232" cy="74" r="13" fill="#b8a5dc"/>'
    }
  ];

  const myth = {index:0, position:0};
  const art = $('claim-art');
  const frameCopy = value => numberCopy(value + '%');
  const frameSpeech = value => pair(value + ' percent', '百分之 ' + value);

  function moveFrame(value) {
    myth.position = value;
    $('frame-pos').value = value;
    say('frame-out', frameCopy(value));
    $('frame-pos').setAttribute('aria-valuetext', Lab.L(frameSpeech(value)));
    art.querySelector('.gr-box').setAttribute('transform', 'translate(' + (32 + 1.22 * value) + ' ' + (60 - .24 * value) + ')');
  }

  function renderMyth() {
    const card = myths[myth.index];
    all('[data-claim]').forEach(button => pressed(button, Number(button.dataset.claim) === myth.index));
    say('claim-text', card.claim);
    say('claim-result', card.why);
    art.innerHTML = '<rect width="320" height="205" rx="13" fill="#142f28"/>' + card.art +
      '<rect x="32" y="60" width="134.3" height="83" fill="none" stroke="#d4e5d8" stroke-opacity=".86" stroke-dasharray="3 4"/>' +
      '<g class="gr-box"><rect width="134.3" height="83" fill="#fff2a4" fill-opacity=".08" stroke="#fff2a4" stroke-width="2.5"/>' +
      '<circle cx="0" cy="0" r="4" fill="#fff2a4"/><circle cx="134.3" cy="83" r="4" fill="#fff2a4"/></g>';
    moveFrame(myth.position);
  }

  const pizzaStart = 137.5;
  const pizzaRatios = small => {
    const large = 360 - small;
    const ratio = large / small;
    const value = Number(ratio.toFixed(3));
    return numberCopy(large + '° ÷ ' + small + '° ' + (ratio === value ? '=' : '≈') + ' ' + value);
  };

  function renderPizza() {
    const slider = $('pizza-turn');
    const small = Number(slider.value);
    const large = 360 - small;
    $('pizza').style.setProperty('--slice-turn', small + 'deg');
    slider.setAttribute('aria-valuetext', Lab.L(turnSpeech(small)));
    say('pizza-small', turnText(small));
    say('pizza-large', turnText(large));
    say('pizza-out', turnText(small));
    say('pizza-ratio', pizzaRatios(small));
  }
  const quiz = [
    {
      q: pair('What comes after 1, 1, 2, 3, 5, 8?', '1、1、2、3、5、8 的下一项是多少？'),
      options: [pair('13', '13'), pair('11', '11'), pair('16', '16'), pair('10', '10')], answer:0,
      explain: pair('Add the two most recent numbers. Five plus eight makes thirteen.', '把最后两项相加。5 加 8 等于 13。')
    },
    {
      q: pair('Divide each Fibonacci number by the one before it. What happens to the ratios?', '用斐波那契数列的后一项除以前一项，比值会怎样变化？'),
      options: [pair('The ratios get closer to 1.618.', '比值逐渐接近 1.618。'), pair('The ratios grow without limit.', '比值一直增大，没有上限。'),
        pair('Every ratio equals 2.', '每个比值都等于 2。'), pair('The ratios get closer to zero.', '比值逐渐接近 0。')], answer:0,
      explain: pair('The ratios zigzag above and below the golden ratio. Each gets closer.', '这些比值在黄金比的上下交替变化，差距越来越小。')
    },
    {
      q: pair('Cut the largest square from one end of a golden rectangle. What is left?', '从黄金矩形的一端剪去最大的正方形，会剩下什么？'),
      options: [pair('A smaller golden rectangle', '一个更小的黄金矩形'), pair('A circle', '一个圆'),
        pair('A square of the same size', '一个同样大的正方形'), pair('A right triangle', '一个直角三角形')], answer:0,
      explain: pair('The original rectangle and the leftover have the same long-to-short ratio.', '剩下的矩形和原来的矩形，长边与短边的比相同。')
    },
    {
      q: pair('Which turn gets closest to the golden angle?', '哪个角最接近黄金角？'),
      options: [pair('137.5°', '137.5°'), pair('135°', '135°'), pair('144°', '144°'), pair('90°', '90°')], answer:0,
      explain: pair('Split a full turn into two angles in the golden ratio. The smaller one is about 137.51°.', '把一周按黄金比分成两个角，其中较小的角约为 137.51°。')
    },
    {
      q: pair('Why did the 144° setting make five spokes in the garden?', '花园里每次转 144°，为什么会出现五条放射线？'),
      options: [pair('Five turns make exactly two full circles.', '转五次正好转两圈。'), pair('Each seed is 144 cm long.', '每粒种子长 144 厘米。'),
        pair('All flowers have five petals.', '所有花都有五片花瓣。'), pair('Five turns make one full circle.', '转五次正好转一圈。')], answer:0,
      explain: pair('Five times 144° is 720°. The next seed points along the original spoke again.', '144° 的五倍是 720°。下一粒种子又落在原来的那条放射线上。')
    },
    {
      q: pair('What are you counting when you trace one family of spirals on a pinecone?', '数松果上同一方向的螺旋时，你在数什么？'),
      options: [pair('Curved rows of scales that turn the same way', '朝同一方向弯曲的鳞片行'), pair('Every individual scale', '每一片鳞片'),
        pair('The number of seeds in one scale', '一片鳞片里的种子数'), pair('The cone’s age in months', '松果长了几个月')], answer:0,
      explain: pair('Count each whole row once. Then follow the opposite curves to count the other family.', '每条螺旋只数一次。然后换个方向，数反向弯曲的那一组。')
    },
    {
      q: pair('A sunflower has a spiral count outside the Fibonacci sequence. What does that show?', '一株向日葵的螺旋条数不在斐波那契数列中。这说明什么？'),
      options: [pair('Real plants can vary.', '真实植物会有差异。'), pair('The sunflower has no spiral rows.', '这株向日葵没有螺旋行。'),
        pair('The golden angle changes its mathematical value.', '黄金角的数学值变了。'), pair('Every sunflower has that same count.', '每株向日葵的螺旋条数都一样。')], answer:0,
      explain: pair('Researchers found both Fibonacci and other spiral counts on real sunflowers.', '研究者在真实向日葵上数到过斐波那契数，也数到过其他数。')
    },
    {
      q: pair('Someone fits a golden rectangle over a painting. What could show the artist planned it?', '有人把黄金矩形套在一幅画上。什么证据能说明画家有意这样设计？'),
      options: [pair('A sketch by the artist using that ratio', '画家本人用这个比例画的草图'), pair('A more colorful frame', '一个颜色更鲜艳的框'),
        pair('A different crop that also fits', '另一个也能套得上的裁剪位置'), pair('A lot of people sharing the picture', '很多人转发这幅图')], answer:0,
      explain: pair('The sketch could tell us how the artist planned the painting. A later frame shows one possible crop.',
        '草图可能说明画家当时怎样构图。后来加的框只显示一种裁剪方式。')
    },
    {
      q: pair('Which example shows phyllotaxis, a pattern of plant parts?', '哪种现象体现了叶序，也就是植物器官的排列规律？'),
      options: [pair('Leaves spiral around a stem.', '叶片绕着茎螺旋排列。'), pair('Roots absorb water.', '根吸收水分。'),
        pair('A petal changes color.', '花瓣变色。'), pair('A seed germinates.', '种子发芽。')], answer:0,
      explain: pair('Phyllotaxis describes where leaves or other plant parts grow relative to each other.', '叶序描述叶片的相对位置。广义上也可用来描述其他植物器官的排列。')
    },
    {
      q: pair('The paper spiral joins several arcs. What shape is each arc?', '纸上螺旋由多段圆弧连成。每段弧是什么形状？'),
      options: [pair('A quarter of a circle', '四分之一圆'), pair('A whole circle', '一整圆'),
        pair('A straight line', '一条直线'), pair('Two sides of a square', '正方形的两条边')], answer:0,
      explain: pair('A quarter-circle fits in each square. Joining the arcs makes the spiral shape.', '每个正方形里都能画一段四分之一圆弧。把圆弧连起来，就成了螺旋。')
    }
  ];

  const quizCount = 8;
  const quizTry = pair('Good try. Look at this answer:', '再想一想，看看这个答案：');
  const quizAnswer = answer => pair(`${quizTry.en} ${answer.en}`, `${quizTry.zh}${answer.zh}`);
  const quizLabel = (label, values) => pair(
    label.en.replace(/\{(\w+)\}/g, (_, key) => values[key]),
    label.zh.replace(/\{(\w+)\}/g, (_, key) => values[key])
  );

  function startQuiz() {
    const host = $('gold-quiz');
    const game = Lab.quiz(host, quiz, {count:quizCount});
    const question = host.querySelector('.qtext');
    const next = host.querySelector('.qnext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    explanation.id = 'gold-quiz-explain';
    next.setAttribute('aria-describedby', explanation.id);
    function refreshFeedback() {
      const right = host.querySelector('.opt.right');
      if (right && host.querySelector('.opt.wrong')) {
        const answer = right.cloneNode(true);
        answer.querySelectorAll('rt,rp').forEach(node => node.remove());
        feedback.textContent = Lab.L(quizAnswer(pair(answer.textContent, answer.textContent)));
      }
    }
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        refreshFeedback();
        next.focus({preventScroll:true});
      }
      if (event.target === next) question.focus();
    });
    $('quiz-reset').addEventListener('click', () => {
      game.restart();
      question.focus();
    });
    Lab.onLang(refreshFeedback);
  }


  function registeredCopy() {
    const copy = all('main [data-zh], main [data-zh-html]').filter(el => !el.closest('[data-noread]')).map(el => {
      const parse = document.createElement('template');
      parse.innerHTML = el.dataset.zhHtml || '';
      const zh = el.dataset.zh || parse.content.textContent;
      parse.innerHTML = el.dataset.enHtml || '';
      return pair(el.dataset.en || parse.content.textContent || el.textContent, zh);
    });
    all('main [data-nav-zh]').forEach(el => copy.push(pair(el.dataset.nav, el.dataset.navZh)));
    copy.push(...Object.values(gardenMessages), ...Object.values(traceMessages), traceOff, growCopy, stopCopy,
      numberCopy('135°'), numberCopy('144°'), rabbitSeriesLabel, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again);
    for (let t = 1300; t <= 1450; t++) copy.push(turnText(t / 10), turnSpeech(t / 10));
    for (let p = 0; p <= 100; p++) copy.push(frameCopy(p), frameSpeech(p));
    for (let t = 180; t <= 360; t++) {
      const small = t / 2;
      copy.push(turnText(small), turnText(360 - small), turnSpeech(small), pizzaRatios(small));
    }
    copy.push(rabbitCount(0), numberCopy(1), numberCopy(2), numberCopy(12), numberCopy('φ'));
    fib.forEach((n, i) => {
      const month = i + 1;
      copy.push(rabbitCount(n), numberCopy(n), monthCopy(month), ratioCopy(month), rabbitSum(month), progressCopy(month, fib.length));
      if (i < fib.length - 1 && n > iconLimit) copy.push(rabbitExtra(n - iconLimit));
    });
    for (let cut = 0; cut <= cutLimit; cut++) copy.push(paperFacts(cut), paperSpeech(cut), progressCopy(cut, cutLimit));
    for (const photo of Object.values(photos)) {
      copy.push(photo.alt, photo.caption, photo.name, ...photo.counts, ...photo.notes);
    }
    myths.forEach(card => copy.push(card.claim, card.why));
    for (let n = 1; n <= quizCount; n++) copy.push(quizLabel(Lab.UI.q, {n, t:quizCount}));
    for (let s = 0; s <= quizCount; s++) copy.push(quizLabel(Lab.UI.done, {s, t:quizCount}));
    return rows(copy).flatMap(([value, lang]) => {
      const spoken = value.replace(/[★✅🎉▶↺↻]/gu, '').replace(/\s+/g, ' ').trim();
      return spoken === value ? [[value, lang]] : [[value, lang], [spoken, lang]];
    });
  }

  function bind() {
    all('[data-angle]').forEach(button => button.addEventListener('click', () => {
      setTurn(button.dataset.angle === 'gold' ? golden : Number(button.dataset.angle), {animate:true});
    }));
    $('turn').addEventListener('input', event => {
      const angle = Number(event.target.value);
      setTurn(angle === 137.5 ? golden : angle);
    });
    all('[data-family]').forEach(button => button.addEventListener('click', () => {
      const family = Number(button.dataset.family);
      setTurn(golden, {animate:true, family:garden.family === family ? 0 : family});
    }));
    $('garden-replay').addEventListener('click', () => {
      garden.touched = true;
      if (garden.growing) {
        stopFlower();
        drawFlower();
      } else growFlower();
    });
    $('garden-reset').addEventListener('click', () => setTurn(golden, {animate:true}));
    window.addEventListener('resize', () => drawFlower(), {passive:true});
    reduced.addEventListener('change', () => {
      if (reduced.matches) setTurn(garden.angle, {family:garden.family});
    });

    const setMonth = month => {
      if (rabbit.month === month) return;
      rabbit.month = month;
      renderRabbits();
    };
    $('rabbit-step').addEventListener('input', event => setMonth(Number(event.target.value)));
    $('rabbit-next').addEventListener('click', () => setMonth(Math.min(rabbit.month + 1, fib.length)));
    $('rabbit-reset').addEventListener('click', () => setMonth(1));

    const setCut = cut => {
      if (paper.cut === cut) return;
      paper.cut = cut;
      renderPaper();
    };
    $('paper-step').addEventListener('input', event => setCut(Number(event.target.value)));
    $('paper-next').addEventListener('click', () => setCut(Math.min(paper.cut + 1, cutLimit)));
    $('paper-reset').addEventListener('click', () => setCut(0));
    $('paper-arc').addEventListener('click', () => {
      paper.arcs = !paper.arcs;
      renderPaper();
    });

    all('[data-spec]').forEach(button => button.addEventListener('click', () => {
      Object.assign(specimen, {key:button.dataset.spec, side:0, overlay:true, zoom:false});
      renderSpecimen();
    }));
    $('spec-side').addEventListener('click', () => {
      specimen.side = 1 - specimen.side;
      renderSpecimen();
    });
    $('spec-overlay').addEventListener('click', () => {
      specimen.overlay = !specimen.overlay;
      renderSpecimen();
    });
    $('spec-zoom').addEventListener('click', () => {
      specimen.zoom = !specimen.zoom;
      renderSpecimen();
    });

    all('[data-claim]').forEach(button => button.addEventListener('click', () => {
      Object.assign(myth, {index:Number(button.dataset.claim), position:0});
      renderMyth();
    }));
    $('frame-reset').addEventListener('click', () => moveFrame(0));
    $('frame-pos').addEventListener('input', event => moveFrame(Number(event.target.value)));
    $('pizza-turn').addEventListener('input', renderPizza);
    $('pizza-reset').addEventListener('click', () => {
      $('pizza-turn').value = pizzaStart;
      renderPizza();
    });
    art.addEventListener('pointerdown', event => {
      const box = event.target.closest('.gr-box');
      if (!box || !event.isPrimary || event.button !== 0) return;
      box.classList.add('gr-dragging');
      art.setPointerCapture(event.pointerId);
      const scale = 320 / art.getBoundingClientRect().width / 1.22;
      const start = event.clientX;
      const origin = myth.position;
      const drag = next => {
        if (next.pointerId !== event.pointerId) return;
        const moved = Math.round(origin + (next.clientX - start) * scale);
        moveFrame(Math.max(0, Math.min(100, moved)));
      };
      const stop = () => {
        box.classList.remove('gr-dragging');
        art.removeEventListener('pointermove', drag);
        art.removeEventListener('lostpointercapture', stop);
      };
      art.addEventListener('pointermove', drag);
      art.addEventListener('lostpointercapture', stop);
    });
  }
  function labelNavigation() {
    const labels = [
      ['.lab-nav .home', Lab.UI.home],
      ['.lab-nav .crumb a', Lab.subject],
      ['.lab-theme', Lab.UI.theme],
      ['.lab-voice', pair('Read-aloud voice', '朗读声音')]
    ];
    for (const [selector, copy] of labels) {
      const control = document.querySelector(selector);
      if (!control || !copy) continue;
      control.setAttribute('aria-label', Lab.L(copy));
      control.title = Lab.L(copy);
    }
  }

  Lab.ready(() => {
    // The public catalog hides upcoming topics until the publishing step.
    const pending = Lab.subject?.soon?.find(topic => topic.id === 'golden-ratio');
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!Lab.topic && pending && crumb) {
      const title = document.createElement('span');
      title.className = 't';
      const label = document.createElement('span');
      label.dataset.zh = pending.zh;
      label.dataset.en = pending.en;
      label.textContent = Lab.L(pending);
      title.append('/ ', label);
      crumb.append(title);
      Lab.onLang(() => {
        document.title = Lab.L(pending) + ' · ' + Lab.L(pair('Genius Classroom', '天才课堂'));
      });
    }
    bind();
    prepareFlower();
    const render = () => {
      renderGarden();
      renderRabbits();
      renderPaper();
      renderSpecimen();
      renderMyth();
      renderPizza();
      labelNavigation();
    };
    Lab.onLang(render);
    startQuiz();
    window.LabPinyin?.refresh();
    requestAnimationFrame(() => document.documentElement.classList.remove('gr-booting'));
    Lab.readAll(registeredCopy);
    if (Lab.collectAll) Lab.registerPool(rows(quiz.flatMap(item =>
      [item.q, ...item.options, item.explain, quizAnswer(item.options[item.answer])])));
  });
})();
