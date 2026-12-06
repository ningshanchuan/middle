(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({en, zh});
  const say = (id, text) => { $(id).textContent = Lab.L(text); };
  const show = (id, visible) => { $(id).toggleAttribute('hidden', !visible); };
  const pressed = (button, selected) => button.setAttribute('aria-pressed', String(selected));
  const rows = texts => texts.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  const combine = (first, second) => pair(`${first.en} ${second.en}`, `${first.zh}${second.zh}`);
  const phi = (1 + Math.sqrt(5)) / 2;
  const golden = 360 / (phi * phi);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const gardenMessages = {
    gold: pair('★ You spread the seeds! At about 137.5°, the turn avoids lining up like wheel spokes. That’s the golden angle.',
      '★ 种子铺开了！每次转约 137.5°，种子不容易排成车轮辐条的样子。这就是黄金角。'),
    135: pair('You made eight spokes, like on a wheel. Eight turns of 135° make three full circles. Try the other turn.',
      '你摆出了八条车轮辐条！每次转 135°，八次正好转三圈。再试试另一个角度。'),
    144: pair('You made five spokes. Five turns of 144° make two full circles. Look where seeds line up.',
      '你摆出了五条车轮辐条！每次转 144°，五次正好转两圈。找找种子在哪儿排成了直线。'),
    other: pair('Look for gaps or curved rows. Even a small change in the turn can shift the pattern.',
      '找找空隙或弯弯的种子行。角度只变一点点，图案也会变。')
  };
  const traceMessages = {
    34: pair('34 counterclockwise spirals. Follow one solid curve. It links every 34th seed.',
      '逆时针有 34 条螺旋。先沿着一条亮线看，相连的种子在放置顺序中相隔 34 步。'),
    55: pair('55 clockwise spirals. The dashed curves join seeds 55 steps apart.',
      '顺时针有 55 条螺旋。虚线相连的种子在放置顺序中相隔 55 步。')
  };
  const traceOff = pair('Guides off. Look for the curves in the seeds.', '追踪线已关闭。找找种子排成的弯线。');
  const turnText = angle => pair(`${angle.toFixed(1)}°`, `${angle.toFixed(1)}°`);
  const turnSpeech = angle => pair(`${angle.toFixed(1)} degrees`, `${angle.toFixed(1)} 度`);
  const seedCount = 440;
  const seeds = Array.from({length: seedCount}, (_, i) => {
    const colorIndex = (i * 137 + i % 17 * 13) % 10;
    const fills = ['#f3c969','#edd285','#efb957','#e4b172','#ffe4a3','#bd8c49','#eed289','#e9c97c','#c9cb78','#dcb06a'];
    return { radius: 7.24 * Math.sqrt(i + .2), fill: fills[colorIndex] };
  });
  const initialTurn = 140;
  const garden = {angle:initialTurn, drawn:initialTurn, started:false, family:0, traceCleared:false, frame:0};
  const flower = $('bloom');
  const ctx = flower.getContext('2d');
  const flowerWidth = 476;
  const flowerHeight = 400;
  const tau = 2 * Math.PI;

  function drawFlower(angle) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.round(flowerWidth * ratio);
    const height = Math.round(flowerHeight * ratio);
    if (flower.width !== width || flower.height !== height) {
      flower.width = width;
      flower.height = height;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, flowerWidth, flowerHeight);
    ctx.save();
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
    // Two rings of petals wrap around the model seed disk.
    for (let i = 0; i < 42; i++) {
      const outer = i % 2 === 0;
      ctx.save();
      ctx.rotate(i * tau / 42 + .045);
      ctx.fillStyle = outer ? '#ba783e' : '#eab55c';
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

    const coords = seeds.map(({radius}, i) => {
      const theta = angle * i * Math.PI / 180 - Math.PI / 2;
      return [radius * Math.cos(theta), radius * Math.sin(theta), theta];
    });
    for (let i = 0; i < seedCount; i++) {
      const [x, y, theta] = coords[i];
      ctx.fillStyle = seeds[i].fill;
      ctx.beginPath();
      ctx.ellipse(x, y, i < 6 ? 2.4 : 3.35, 2.58, theta + .35, 0, tau);
      ctx.fill();
    }
    if (garden.family && Math.abs(angle - golden) < .002) {
      for (let j = 0; j < garden.family; j++) {
        const featured = j % (garden.family === 34 ? 7 : 11) === 0;
        ctx.strokeStyle = garden.family === 34 ? '#c9faab' : '#adf6fe';
        ctx.globalAlpha = featured ? .99 : .46;
        ctx.lineWidth = featured ? 2.6 : 1.15;
        ctx.setLineDash(garden.family === 55 ? [2.5, 2] : []);
        ctx.beginPath();
        for (let i = 102 + j; i < seedCount; i += garden.family) {
          const [x, y] = coords[i];
          if (i === 102 + j) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function setTurn(angle, {animate = false, family = 0} = {}) {
    garden.angle = angle;
    garden.family = family;
    $('turn').value = angle.toFixed(1);
    cancelAnimationFrame(garden.frame);
    if (animate && !reduced.matches && garden.drawn !== angle) {
      const start = performance.now();
      const from = garden.drawn;
      const tick = now => {
        const progress = Math.min(1, Math.max(0, (now - start) / 420));
        garden.drawn = from + (angle - from) * (1 - (1 - progress) ** 3);
        drawFlower(garden.drawn);
        if (progress < 1) garden.frame = requestAnimationFrame(tick);
      };
      garden.frame = requestAnimationFrame(tick);
    } else {
      garden.drawn = angle;
      drawFlower(angle);
    }
    renderGarden();
  }

  function renderGarden() {
    const key = garden.angle === golden ? 'gold' : [135, 144].includes(garden.angle) ? garden.angle : 'other';
    all('[data-angle]').forEach(button => pressed(button, garden.started && button.dataset.angle === String(key)));
    all('[data-family]').forEach(button => pressed(button, Number(button.dataset.family) === garden.family));
    say('turn-out', turnText(garden.angle));
    $('turn').setAttribute('aria-valuetext', Lab.L(turnSpeech(garden.angle)));
    say('garden-result', gardenMessages[key]);
    say('trace-result', traceMessages[garden.family] || (garden.traceCleared ? traceOff : pair('', '')));
    show('garden-play', garden.started);
    show('garden-more', garden.started);
  }

  const fib = [1, 1];
  while (fib.length < 12) fib.push(fib.at(-1) + fib.at(-2));
  const rabbit = {month:3, guess:0};
  const rabbitMessages = {
    3: pair('★ Three pairs! The two existing pairs stay, and one new pair is born.',
      '★ 一共三对！原来的两对都在，又出生了一对。'),
    4: pair('Three pairs this time! The young pair grows up. Only the already grown pair has babies.',
      '这次一共三对！幼兔刚长大，只有原来那对成年兔生了幼兔。'),
    next: pair('Add the last two totals. That gives the next number in the Fibonacci sequence.',
      '把前两个月的总对数相加，就得到斐波那契数列的下一项。'),
    last: pair('★ The model has reached 12 months. Open the chart to see how the ratios changed.',
      '★ 模型走到了第 12 个月。展开图表，看看比值怎样变化。')
  };
  const monthCopy = month => pair('Month ' + month, '第 ' + month + ' 个月');
  const rabbitCount = n => pair(n + (n === 1 ? ' pair' : ' pairs'), n + ' 对');
  const rabbitExtra = n => pair(`+${n}`, `+${n}`);
  const rabbitSum = month => {
    const sum = `${fib[month - 3]} + ${fib[month - 2]} = ${fib[month - 1]}`;
    return pair(`${sum} pairs`, `${sum} 对`);
  };
  const ratioCopy = month => {
    const current = fib[month - 1];
    const previous = fib[month - 2];
    const ratio = current / previous;
    const value = Number(ratio.toFixed(5));
    const calculation = `${current} ÷ ${previous} ${value === ratio ? '=' : '≈'} ${value}`;
    return pair(calculation, calculation);
  };
  const bunny = '<svg viewBox="0 0 25 30" aria-hidden="true"><path fill="currentColor" d="M7.8 15C3.2 7.4 5 .9 7.9 1.6c2.7.8 3.4 8 3.4 10.8 1-.2 2-.2 3 0 .2-5 1.5-10.8 4-10.6 3.3.1 2.6 8.4-.6 13.2 2.5 1.4 4 3.8 4 6.4 0 4.4-3.8 6.8-9.2 6.8-5.3 0-9-2.5-9-6.8 0-2.8 1.6-5 4.3-6.4Z"/><circle fill="var(--surface)" cx="9" cy="20" r="1.2"/><circle fill="var(--surface)" cx="16" cy="20" r="1.2"/></svg>';
  const iconLimit = 6;
  const bunnyIcons = n => bunny.repeat(Math.min(n, iconLimit)) +
    (n > iconLimit ? `<strong>${Lab.L(rabbitExtra(n - iconLimit))}</strong>` : '');

  function drawChart() {
    const x = i => 10 + 28 * i;
    const y = n => 91 - (n - 1) * 79;
    const points = fib.slice(1, rabbit.month).map((n, i) => [x(i), y(n / fib[i])]);
    $('ratio-chart').innerHTML =
      '<path d="M10 ' + y(phi) + 'H316" fill="none" stroke="var(--honey)" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<polyline points="' + points.map(point => point.join(',')).join(' ') + '" fill="none" stroke="currentColor" stroke-width="3"/>' +
      points.map(([cx, cy], i) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + (i === points.length - 1 ? 5 : 2.5) +
        '" fill="currentColor" stroke="var(--surface)" stroke-width="1"/>').join('');
  }

  function renderRabbits() {
    const {month, guess} = rabbit;
    const grown = fib[month - 2];
    const young = fib[month - 1] - grown;
    say('rabbit-month', monthCopy(month));
    say('grown', rabbitCount(grown));
    say('young', rabbitCount(young));
    // The counters stay exact as the model outgrows the small pens.
    $('grown-art').innerHTML = bunnyIcons(grown);
    $('young-art').innerHTML = bunnyIcons(young);
    $('rabbit-series').innerHTML = fib.slice(0, month).map(n => '<li>' + n + '</li>').join('');
    $('rabbit-series').setAttribute('aria-label', Lab.L(pair('Rabbit pairs by month', '每月的兔子对数')));
    show('rabbit-pick', !guess);
    show('rabbit-result', !!guess);
    show('rabbit-actions', !!guess);
    show('ratio-details', month >= 5);
    show('rabbit-sum', !!guess);
    $('rabbit-next').disabled = month === fib.length;
    if (guess) {
      say('rabbit-sum', rabbitSum(month));
      say('rabbit-result', rabbitMessages[month === 4 ? guess : month === fib.length ? 'last' : 'next']);
    }
    say('ratio-now', ratioCopy(month));
    drawChart();
  }

  const sheet = $('sheet');
  const paper = {cut:0, guess:'', arcs:false};
  const cutLimit = 7;
  const tileColors = ['#e9ae54','#7ab3a2','#f3ce84','#98c6b1','#d78354','#c0d5ad','#ffe5a5'];
  const paperMessages = {
    same: pair('★ Same shape! Both rectangles are about 1.618 times as long as they are wide.',
      '★ 形状相同！两个长方形的长边都约是短边的 1.618 倍。'),
    different: pair('The new piece stands on end. Turn it sideways and the shape matches!',
      '余下的小纸片竖了起来。把它横过来，形状就一样了！'),
    next: pair('Every cut leaves a smaller golden rectangle. Look inside the bold outline.',
      '每剪一次，就留下一个更小的黄金矩形。看看粗线框里的纸片。'),
    last: pair('★ Seven cuts, one repeating shape. Try the arcs, or grab a fresh postcard.',
      '★ 剪了七次，形状次次相同。试试圆弧，或者换一张新明信片。')
  };
  const paperCaptions = [
    pair('Picture a postcard about 16 cm by 10 cm. The dashed line marks your first cut.',
      '想象一张约 16 厘米长、10 厘米宽的明信片。第一刀沿虚线剪。'),
    pair('The thick outline marks the leftover piece. Find the next cut inside it.', '粗线框出余下的纸片。找找下一刀剪在哪里。'),
    pair('Follow the curved line from the biggest square to the smallest.', '沿弯线从最大的正方形走到最小的。'),
    pair('Find the last little rectangle inside the thick outline.', '找找粗线框里的最后一小块长方形。')
  ];
  const paperFacts = cut => {
    const long = (10 * phi ** (1 - cut)).toFixed(2);
    const short = (10 * phi ** (-cut)).toFixed(2);
    return pair(`Leftover ≈ ${long} cm × ${short} cm. Its ratio is still about 1.618.`,
      `余下的纸约为 ${long} 厘米 × ${short} 厘米。长边和短边的比仍约为 1.618。`);
  };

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
    const leftover = paper.cut ? rect(x, y, width, height, 'fill="#fff7df" stroke="#22594c" stroke-width="2.8"') : '';
    sheet.innerHTML = '<defs><pattern id="paper-grid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="#987649" stroke-opacity=".21"/></pattern></defs>' +
      '<rect width="400" height="270" rx="18" fill="url(#paper-grid)"/>' + original + tiles + leftover +
      (paper.cut < cutLimit ? '<path d="M' + guide[0] + ' ' + guide[1] + 'L' + guide[2] + ' ' + guide[3] +
        '" stroke="#634322" stroke-width="2" stroke-dasharray="4 3"/>' : '') +
      (paper.arcs ? '<g fill="none" stroke="#192f2a" stroke-width="3.2" stroke-linecap="round">' + arcs + '</g>' : '');
  }

  function renderPaper() {
    drawPaper();
    show('paper-pick', !paper.cut);
    show('paper-actions', !!paper.cut);
    show('paper-result', !!paper.cut);
    show('paper-size', !!paper.cut);
    show('paper-arc', paper.cut >= 2);
    show('arc-note', paper.arcs);
    pressed($('paper-arc'), paper.arcs);
    say('paper-cap', paperCaptions[!paper.cut ? 0 : paper.arcs ? 2 : paper.cut === cutLimit ? 3 : 1]);
    $('paper-next').disabled = paper.cut === cutLimit;
    if (paper.cut) {
      say('paper-size', paperFacts(paper.cut));
      say('paper-result', paperMessages[paper.cut === 1 ? paper.guess : paper.cut === cutLimit ? 'last' : 'next']);
    }
  }

  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const ccLicense = version => 'https://creativecommons.org/licenses/by-sa/' + version + '/';
  const publicDomain = pair('Public domain', '公有领域');
  const photos = {
    sun: {
      files: ['sunflower.jpg'], pages: ['Sonnenblume_fibonacci89_144.jpg'], author: 'Josef Gräf (Igambris)',
      name: pair('Sunflower', '向日葵'), license: publicDomain,
      alt: pair('Dried sunflower head with numbered spiral marks', '带有螺旋计数标记的干向日葵花盘'),
      caption: pair('Look near the bottom. Yellow and red marks track opposite directions.', '往花盘下方看。黄色和红色数字记录两个相反方向。'),
      prompt: pair('The yellow count ends at 89. Which red number is the largest?', '黄色数字数到 89。红色数字里哪一个最大？'),
      options: [pair('144', '144'), pair('131', '131')],
      counts: [pair('Clockwise 89 · Counterclockwise 144', '顺时针 89 条 · 逆时针 144 条')],
      notes: [pair('Look below the yellow 89 for the red 144. Other sunflowers can have different counts.',
        '在黄色的 89 下方找红色的 144。别的向日葵可能有不同的条数。')]
    },
    cone: {
      files: ['pinecone-8.jpg', 'pinecone-13.jpg'], pages: ['PommeDePinFibonacciB.PNG', 'PommeDePinFibonacci.PNG'],
      author: 'Nerfles', name: pair('Pinecone', '松果'), license: pair('CC BY-SA 4.0', 'CC BY-SA 4.0'), licenseUrl: ccLicense('4.0'),
      alt: pair('Numbered spiral rows marked on the base of a pinecone', '松果底部的螺旋鳞片行标有数字'),
      caption: pair('Start at the center and count each numbered row once.', '从中心向外看，每条带编号的螺旋只数一次。'),
      prompt: pair('Count eight pale rows. Will the same cone have more or fewer in the other direction?',
        '浅色线共标出 8 条螺旋。同一个松果，反方向的螺旋会更多还是更少？'),
      options: [pair('More rows', '更多'), pair('Fewer rows', '更少')],
      counts: [pair('8 pale spirals', '8 条浅色螺旋'), pair('13 dark spirals', '13 条深色螺旋')],
      notes: [pair('Eight pale lines curl one way. Compare them with the dark lines on the same cone.',
        '8 条浅色线朝同一方向弯。再看看同一松果上的深色线。'),
      pair('Thirteen dark lines curl the other way. Eight and thirteen are neighbors in the Fibonacci sequence.',
        '13 条深色线朝反方向弯。8 和 13 在斐波那契数列中相邻。')]
    },
    rom: {
      files: ['romanesco.jpg'], pages: ['Romanesco_Broccoli.jpg'], author: 'Donovan Govan',
      name: pair('Romanesco', '宝塔花菜'),
      license: pair('CC BY-SA 3.0', 'CC BY-SA 3.0'), licenseUrl: ccLicense('3.0'),
      alt: pair('Green Romanesco cauliflower with cone-shaped buds', '长着许多锥形花蕾的绿色宝塔花菜'),
      caption: pair('Look at one cone, then at the smaller buds that make it.', '先看一个大花蕾，再看它上面的小花蕾。'),
      prompt: pair('Zoom in with your eyes. What shape do you see on a big green cone?', '仔细看看：一个大花塔上，还长着什么形状？'),
      options: [pair('Tiny cones', '小花塔'), pair('Flat rings', '扁平圆环')],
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
      prompt: pair('Can one pineapple eye sit where two rows cross?', '一个菠萝眼能同时落在两行的交点上吗？'),
      options: [pair('Yes, rows can cross', '能，两行可以交叉'), pair('Each eye has one row', '每个眼只在一行上')],
      counts: [pair('Whole fruit examples · 8, 13, 21 rows', '整颗菠萝的实例 · 8、13、21 条')],
      notes: [pair('Follow two lines through the same eye. Whole fruits can show 8, 13 and 21 rows in three directions.',
        '沿线找找，两行会经过同一个菠萝眼。绕整颗菠萝数，三个方向的条数可以是 8、13 和 21。')],
      view: '0 0 600 400',
      guides: ['M46 277 Q76 241 130 215 T240 156 T348 107 T440 45',
        'M260 25 Q307 61 348 107 T436 198 Q474 234 493 300',
        'M99 357 Q148 325 213 299 T326 260 T436 198 T497 145',
        'M159 79 Q198 113 240 156 Q292 201 326 260 T397 339']
    }
  };
  const specimen = {key:'sun', choice:null, side:0};
  const photoFeedback = [pair('★ You spotted it!', '★ 你找到了！'), pair('Take another look.', '再仔细看看。')];
  const creditCopy = photo => pair(`Photo by ${photo.author} ·`, `照片作者：${photo.author} ·`);
  const photoEdits = {
    sun: pair('Resized photo', '调整了照片尺寸'),
    cone: pair('Converted to JPEG', '已转为 JPEG 格式'),
    rom: pair('Resized, with guide lines', '调整了尺寸，配有示意线'),
    pine: pair('Cropped, with guide lines', '裁剪了照片，配有示意线')
  };

  function renderSpecimen() {
    const photo = photos[specimen.key];
    const revealed = specimen.choice !== null;
    const source = photo.files[specimen.side];
    const img = $('spec-photo');
    if (img.getAttribute('src') !== 'golden-ratio/' + source) img.src = 'golden-ratio/' + source;
    img.alt = Lab.L(photo.alt);
    say('spec-name', photo.name);
    say('spec-caption', photo.caption);
    say('spec-prompt', photo.prompt);
    say('spec-credit', creditCopy(photo));
    say('spec-edit', photoEdits[specimen.key]);
    const license = $('spec-license');
    if (photo.licenseUrl) license.href = photo.licenseUrl;
    else license.removeAttribute('href');
    say('spec-license', photo.license);
    $('spec-source').href = commons + photo.pages[specimen.side];
    all('[data-spec]').forEach(button => pressed(button, button.dataset.spec === specimen.key));
    all('[data-spec-guess]').forEach((button, i) => { button.textContent = Lab.L(photo.options[i]); });
    show('spec-guess', !revealed);
    show('spec-actions', revealed);
    show('spec-side', specimen.key === 'cone');
    show('spec-count', revealed);
    show('spec-result', revealed);
    say('spec-count', photo.counts[specimen.side]);
    const note = photo.notes[specimen.side];
    say('spec-result', revealed && (specimen.key !== 'cone' || specimen.side === 1) ?
      combine(photoFeedback[specimen.choice], note) : note);
    const guide = $('spec-guide');
    if (photo.guides) {
      guide.setAttribute('viewBox', photo.view);
      guide.innerHTML = photo.guides.map(path => '<path d="' + path + '"/>').join('');
    }
    show('spec-guide', !!photo.guides && revealed);
  }

  const myths = [
    {
      name: pair('Parthenon', '帕特农神庙'),
      claim: pair('“The builders of the Parthenon planned its front using the golden ratio.”', '“帕特农神庙的正面是按黄金比建造的。”'),
      options: [pair('A frame that fits', '一个套得上的框'), pair('A builder’s plan with measurements', '带有尺寸的建筑图纸')],
      good: 1,
      why: pair('The claim depends on where you measure. The surviving evidence leaves the builders’ intent uncertain.',
        '结论会随测量位置而变。现有证据无法确定建造者当时的意图。'),
      art: '<path fill="#bc9863" d="M34 72 160 26l126 46H34ZM41 80h238v11H41zM37 153h246v10H37zM28 166h264v11H28z"/>' +
        '<path stroke="#eac68c" stroke-width="13" d="M54 90v64m35-64v64m35-64v64m36-64v64m36-64v64m35-64v64m35-64v64"/>'
    },
    {
      name: pair('Mona Lisa', '《蒙娜丽莎》'),
      claim: pair('“Leonardo used the golden ratio to place the Mona Lisa’s features.”', '“达·芬奇用黄金比安排了《蒙娜丽莎》里的五官位置。”'),
      options: [pair('A dated sketch showing the plan', '一张带日期和比例的草图'), pair('A box around her face', '一个框住脸的长方形')],
      good: 0,
      why: pair('A rectangle can fit many crops. A sketch showing his method would help test the claim.',
        '同一个框可以套在画的很多地方。能看出画家作画方法的草图，更有助于检验传言。'),
      art: '<rect x="87" y="13" width="146" height="178" rx="8" fill="#56765a" stroke="#c79d64" stroke-width="5"/>' +
        '<path d="M90 113q32-39 71-16t68-24v107H90Z" fill="#799672"/><path d="M105 171q11-38 52-43 45 1 58 43Z" fill="#262c2a"/>' +
        '<path d="M130 74q-1-36 29-37 30 1 31 35l2 59q-21-14-32-17-15 4-34 17Z" fill="#342a20"/>' +
        '<path d="M141 62q18 0 36-7 12 24 0 45-8 17-20 13-14-5-18-24Z" fill="#d8a273"/>' +
        '<path d="M146 87h5m14-1h5m-18 17q5 2 10 0" fill="none" stroke="#472f22" stroke-width="2" stroke-linecap="round"/>'
    },
    {
      name: pair('Human body', '人体'),
      claim: pair('“Everyone’s body has the same golden proportions.”', '“每个人的身体比例都符合黄金比。”'),
      options: [pair('One carefully chosen photo', '一张精心挑选的照片'), pair('Many people measured the same way', '用同一种方法测量许多人')],
      good: 1,
      why: pair('Body proportions vary from person to person. Measuring many people would show the range.',
        '不同人的身体比例有差异。测量更多人，可以看出比例的变化范围。'),
      art: '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="11">' +
        '<path d="M106 111l-23 23m23-23 24 19m-24-19v35m0 0-17 32m17-32 15 32" stroke="#8ec7ad"/>' +
        '<path d="M172 72l-30 29m30-29 30 29m-30-29v52m0 0-21 54m21-54 20 54" stroke="#f2c77f"/>' +
        '<path d="M232 94l-17 22m17-22 18 23m-18-23v44m0 0-14 40m14-40 15 40" stroke="#b8a5dc"/></g>' +
        '<circle cx="106" cy="91" r="13" fill="#8ec7ad"/><circle cx="172" cy="50" r="15" fill="#f2c77f"/><circle cx="232" cy="74" r="13" fill="#b8a5dc"/>'
    }
  ];
  const evidenceMessages = [
    pair('A picture gives one clue.', '图像是一条线索。'),
    pair('★ That would be stronger evidence.', '★ 这种证据更有说服力。')
  ];
  const frameGuesses = {
    yes: pair('★ The frame fits several spots. Its shape stays the same as you slide it.',
      '★ 同一个框能套好几处。移动时，框的形状并没有变。'),
    no: pair('Surprise! The same frame can line up with different features. Slide it to see.',
      '没想到吧！同一个框可以对准不同的地方。滑动试试看。')
  };
  const claimCaptions = [pair('Look where the dashed frame starts on this drawing.', '看看示意图里的虚线框放在哪儿。'),
    pair('Drag the gold frame or use the slider. The pale outline marks where it started.', '拖动金色框，或者用滑块。浅色框标出起点。')];
  const myth = {index:0, guess:'', choice:null, position:0};
  const art = $('claim-art');
  const frameCopy = value => pair(value + '%', value + '%');
  const frameSpeech = value => pair(`${value} percent`, `百分之 ${value}`);

  function moveFrame(value) {
    myth.position = value;
    $('frame-pos').value = value;
    say('frame-out', frameCopy(value));
    $('frame-pos').setAttribute('aria-valuetext', Lab.L(frameSpeech(value)));
    const box = art.querySelector('.gr-box');
    box.style.transform = `translate(${32 + 1.22 * value}px, ${60 - .24 * value}px)`;
  }

  function renderMyth() {
    const card = myths[myth.index];
    const played = Boolean(myth.guess);
    all('[data-claim]').forEach(button => pressed(button, Number(button.dataset.claim) === myth.index));
    say('claim-name', card.name);
    say('claim-caption', claimCaptions[Number(played)]);
    say('frame-result', frameGuesses[myth.guess] || pair('', ''));
    say('claim-text', card.claim);
    all('[data-evidence]').forEach((button, index) => {
      button.textContent = Lab.L(card.options[index]);
    });
    show('claim-guess', !played);
    show('frame-play', played);
    renderEvidence();
    art.innerHTML = '<rect width="320" height="205" rx="17" fill="#142f28"/>' + card.art +
      (played ? '<rect x="32" y="60" width="134.3" height="83" fill="none" stroke="#dae7d9" stroke-opacity=".72" stroke-dasharray="3 4"/>' : '') +
      `<g class="gr-box${played ? ' gr-movable' : ''}"><rect width="134.3" height="83" fill="transparent" stroke="#fff2a4" stroke-width="2.5" stroke-dasharray="5 4"/>` +
      '<circle cx="0" cy="0" r="4" fill="#fff2a4"/><circle cx="134.3" cy="83" r="4" fill="#fff2a4"/></g>';
    moveFrame(myth.position);
  }

  function renderEvidence() {
    const card = myths[myth.index];
    all('[data-evidence]').forEach((button, index) => pressed(button, myth.choice === index));
    show('claim-result', myth.choice !== null);
    if (myth.choice !== null) {
      const feedback = evidenceMessages[Number(myth.choice === card.good)];
      say('claim-result', combine(feedback, card.why));
    }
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
    const copy = all('main [data-zh], main [data-zh-html]').map(el => {
      const parse = document.createElement('template');
      parse.innerHTML = el.dataset.zhHtml || el.dataset.enHtml || '';
      const zh = el.dataset.zh || parse.content.textContent;
      parse.innerHTML = el.dataset.enHtml || '';
      return pair(el.dataset.en || parse.content.textContent || el.textContent, zh);
    });
    all('main [data-nav-zh]').forEach(el => copy.push(pair(el.dataset.nav, el.dataset.navZh)));
    copy.push(...Object.values(gardenMessages), ...Object.values(traceMessages), traceOff, ...Object.values(rabbitMessages),
      ...Object.values(paperMessages), ...paperCaptions, ...Object.values(frameGuesses), ...claimCaptions,
      pair('135°', '135°'), pair('≈ 137.5°', '≈ 137.5°'), pair('Rabbit pairs by month', '每月的兔子对数'),
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again);
    for (let t = 1300; t <= 1450; t++) copy.push(turnText(t / 10), turnSpeech(t / 10));
    for (let p = 0; p <= 100; p += 10) copy.push(frameCopy(p), frameSpeech(p));
    fib.forEach((n, i) => {
      copy.push(rabbitCount(n), pair(String(n), String(n)));
      if (i >= 2) copy.push(monthCopy(i + 1), ratioCopy(i + 1));
      if (i >= 3) copy.push(rabbitSum(i + 1));
      if (i < fib.length - 1 && n > iconLimit) copy.push(rabbitExtra(n - iconLimit));
    });
    for (let cut = 1; cut <= cutLimit; cut++) copy.push(paperFacts(cut));
    for (const [key, photo] of Object.entries(photos)) {
      const credit = creditCopy(photo);
      const commonsLabel = pair('Wikimedia Commons', '维基共享资源');
      copy.push(credit, photoEdits[key], photo.license, photo.alt, photo.caption, photo.name,
        photo.prompt, ...photo.options, ...photo.counts, ...photo.notes);
      copy.push(pair(`${credit.en} ${photo.license.en} · ${commonsLabel.en}`,
        `${credit.zh} ${photo.license.zh} · ${commonsLabel.zh}`));
      for (const note of photo.notes) for (const intro of photoFeedback) copy.push(combine(intro, note));
    }
    myths.forEach(card => {
      copy.push(card.name, card.claim, ...card.options);
      evidenceMessages.forEach(message => copy.push(combine(message, card.why)));
    });
    for (let n = 1; n <= quizCount; n++) copy.push(quizLabel(Lab.UI.q, {n, t:quizCount}));
    for (let s = 0; s <= quizCount; s++) copy.push(quizLabel(Lab.UI.done, {s, t:quizCount}));
    return rows(copy).flatMap(([value, lang]) => {
      const spoken = value.replace(/[★✅🎉▶]/gu, '').replace(/\s+/g, ' ').trim();
      return spoken === value ? [[value, lang]] : [[value, lang], [spoken, lang]];
    });
  }

  function bind() {
    all('[data-angle]').forEach(button => button.addEventListener('click', () => {
      garden.started = true;
      garden.traceCleared = false;
      setTurn(button.dataset.angle === 'gold' ? golden : Number(button.dataset.angle), {animate:true});
    }));
    $('turn').addEventListener('input', event => {
      const angle = Number(event.target.value);
      garden.traceCleared = false;
      setTurn(angle === 137.5 ? golden : angle);
    });
    all('[data-family]').forEach(button => button.addEventListener('click', () => {
      const family = Number(button.dataset.family);
      garden.traceCleared = garden.family === family;
      setTurn(golden, {animate:true, family:garden.traceCleared ? 0 : family});
    }));
    $('garden-reset').addEventListener('click', () => {
      garden.started = false;
      garden.traceCleared = false;
      $('garden-more').open = false;
      $('garden-details').open = false;
      setTurn(initialTurn, {animate:true});
      all('[data-angle]')[0].focus();
    });
    window.addEventListener('resize', () => drawFlower(garden.drawn), {passive:true});

    all('[data-rabbit]').forEach(button => button.addEventListener('click', () => {
      rabbit.guess = Number(button.dataset.rabbit);
      rabbit.month++;
      renderRabbits();
      $('rabbit-next').focus();
    }));
    $('rabbit-next').addEventListener('click', () => {
      rabbit.month++;
      renderRabbits();
      if (rabbit.month === fib.length) $('ratio-details').querySelector('summary').focus();
    });
    $('rabbit-reset').addEventListener('click', () => {
      Object.assign(rabbit, {month:3, guess:0});
      $('ratio-details').open = false;
      renderRabbits();
      all('[data-rabbit]')[0].focus();
    });

    all('[data-paper]').forEach(button => button.addEventListener('click', () => {
      paper.guess = button.dataset.paper;
      paper.cut = 1;
      renderPaper();
      $('paper-next').focus();
    }));
    $('paper-next').addEventListener('click', () => {
      paper.cut++;
      renderPaper();
      if (paper.cut === cutLimit) $('paper-arc').focus();
    });
    $('paper-reset').addEventListener('click', () => {
      Object.assign(paper, {cut:0, guess:'', arcs:false});
      renderPaper();
      all('[data-paper]')[0].focus();
    });
    $('paper-arc').addEventListener('click', () => {
      paper.arcs = !paper.arcs;
      renderPaper();
    });

    const choosePlant = key => {
      Object.assign(specimen, {key, side:0, choice:null});
      renderSpecimen();
      $('field-more').open = false;
      all('[data-spec-guess]')[0].focus();
    };
    all('[data-spec]').forEach(button => button.addEventListener('click', () => choosePlant(button.dataset.spec)));
    $('spec-reset').addEventListener('click', () => choosePlant(specimen.key));
    all('[data-spec-guess]').forEach(button => button.addEventListener('click', () => {
      specimen.choice = Number(button.dataset.specGuess);
      if (specimen.key === 'cone') specimen.side = 1;
      renderSpecimen();
      $(specimen.key === 'cone' ? 'spec-side' : 'spec-reset').focus();
    }));
    $('spec-side').addEventListener('click', () => {
      specimen.side = 1 - specimen.side;
      renderSpecimen();
    });

    const chooseClaim = index => {
      Object.assign(myth, {index, guess:'', choice:null, position:0});
      $('claim-more').open = false;
      $('claim-evidence').open = false;
      renderMyth();
      all('[data-frame-guess]')[0].focus();
    };
    all('[data-claim]').forEach(button => button.addEventListener('click', () => chooseClaim(Number(button.dataset.claim))));
    $('frame-reset').addEventListener('click', () => chooseClaim(myth.index));
    all('[data-frame-guess]').forEach(button => button.addEventListener('click', () => {
      myth.guess = button.dataset.frameGuess;
      renderMyth();
      moveFrame(80);
      $('frame-pos').focus();
    }));
    all('[data-evidence]').forEach(button => button.addEventListener('click', () => {
      myth.choice = Number(button.dataset.evidence);
      renderEvidence();
    }));
    $('frame-pos').addEventListener('input', event => moveFrame(Number(event.target.value)));
    art.addEventListener('pointerdown', event => {
      const box = event.target.closest('.gr-movable');
      if (!box || !event.isPrimary || event.button !== 0) return;
      box.classList.add('gr-dragging');
      art.setPointerCapture(event.pointerId);
      const rect = art.getBoundingClientRect();
      const start = event.clientX;
      const origin = myth.position;
      const drag = next => {
        if (next.pointerId !== event.pointerId) return;
        const moved = origin + (next.clientX - start) / rect.width * (320 / 1.22);
        moveFrame(Math.max(0, Math.min(100, Math.round(moved / 10) * 10)));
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
    drawFlower(garden.angle);
    const render = () => {
      renderGarden();
      renderRabbits();
      renderPaper();
      renderSpecimen();
      renderMyth();
      labelNavigation();
    };
    Lab.onLang(render);
    startQuiz();
    Lab.readAll(registeredCopy);
    if (Lab.collectAll) Lab.registerPool(rows(quiz.flatMap(item =>
      [item.q, ...item.options, item.explain, quizAnswer(item.options[item.answer])])));
  });
})();
