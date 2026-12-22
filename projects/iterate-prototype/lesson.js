(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const text = (en, zh) => ({ en, zh });
  const labels = {
    material: text('Frame material', '支架材料'),
    base: text('Base depth', '底座深度'),
    angle: text('Panel angle', '面板角度'),
    steady: text('Upright', '未倒'),
    readable: text('Readable', '可读'),
    cost: text('Cost', '费用'),
    footprint: text('Tray fit', '托盘适配'),
    baseline: text('Change one feature, then test again.', '先改一项，再测一次。'),
    met: text('Met', '达标'),
    missed: text('Missed', '未达标'),
    fits: text('Fits', '放得下'),
    over: text('Too deep', '底座过深'),
    tips: text('Tipped', '倒下'),
    clear: text('Clear', '看得清'),
    unclear: text('Hard to read', '看不清'),
    draft: text('Current sketch', '当前草图'),
    empty: text('Test all three starters to see what each does well, or test your own design to start the notebook.', '可以先比较三个备选方案，看看各自的优点，也可以从测试自己的方案开始记录。'),
    recorded: text('Compare the rows. Which features would you keep? Choose a tested design as a starting point for your revision.', '比较表中的数据。你会保留哪些特征？选一个测过的方案作为改进的起点。'),
    signComparison: text('A is cheapest but tips in every trial. B stays up and fits the limits, but its title is clear from only one spot. C’s panel is clear from every spot, but the stand costs too much and is too deep. Try borrowing C’s panel angle for B.', 'A 最省钱，但三次都倒了。B 既稳又符合限制条件，但只有一个位置能看清。C 从三个位置都能看清，可是费用超了，底座也太深。试着把 C 的面板角度用到 B 上。'),
    bookComparison: text('B meets the book brief with its lower panel angle. C stays upright too, but costs too much. Which feature of B could help a stand that tips with the book?', 'B 的面板比较平，符合图书展示任务的要求。C 也能保持稳定，但费用太高。如果一个架子放上书就倒了，B 的哪项特征值得借鉴？'),
    choose: text('Choose a starter sketch, or pick one card from each row to build your own design.', '选一张备选草图，或在每一组选一张卡片，搭出自己的方案。'),
    fairYes: text('Both stands face the same load and the same tilts. Base depth is the only design change.', '两个架子的载荷和倾斜条件都相同，唯一改变的设计特征是底座深度。'),
    fairNo: text('The load also changed. If one stand tips, the result cannot tell you how much the base helped.', '载荷也变了。如果一个架子倒下了，就无法判断底座深度到底起了多大作用。'),
    none: text('Same design, same test. The model returns the same results.', '方案和测试条件都一样，模型得出的结果也一样。'),
    one: text('One feature changed. Compare the before and after results to see what it did in this model.', '只改了一项。对照改动前后的数据，看看这项改动在模型中起了什么作用。'),
    many: text('Several features changed. To find out which one caused a difference, test them one at a time.', '这次改了好几项。要找出是哪一项起了作用，可以逐项测试。'),
    allMet: text('Both criteria and both limits are met.', '两项成功标准和两项限制条件均已满足。'),
    keepTesting: text('Check the missed targets before choosing a design.', '选定方案前，先看看哪些项目还没达标。'),
    startersDone: text('All three starter designs are in the notebook.', '三个备选方案的测试结果已记入记录本。'),
    bookReady: text('The tested sign design is now the book draft. Run a book test to see how it handles the heavier load.', '刚测试过的展示牌架方案已带入图书展示任务。再测一次，看看放上较重的书后表现如何。'),
    stopReading: text('Stop reading', '停止朗读'),
    audioUnavailable: text('Audio could not play. Check your browser’s voice settings.', '无法播放语音，请检查浏览器的语音设置。')
  };
  const navLabels = {
    '.lab-voice': text('Read-aloud voice settings', '朗读语音设置'),
    '.lab-theme': Lab.UI.theme,
    '.lab-lang [data-lang="en"]': text('English', '英语'),
    '.lab-lang [data-lang="zh"]': text('Simplified Chinese', '简体中文')
  };
  const lessonTitle = text('Design, Test & Improve a Prototype', '设计制作：按证据迭代作品');

  const parts = {
    material: [
      { name: text('Cardstock', '厚卡纸'), cost: 2, margin: -2, shade: '#f4b17f' },
      { name: text('Corrugated board', '瓦楞纸板'), cost: 3, margin: 2, shade: '#9be1c4' },
      { name: text('Plywood', '胶合板'), cost: 6, margin: 5, shade: '#f6d785' }
    ],
    base: [
      { name: text('10 cm', '10 厘米'), depth: 10, cost: 0, margin: -5 },
      { name: text('16 cm', '16 厘米'), depth: 16, cost: 2, margin: 0 },
      { name: text('22 cm', '22 厘米'), depth: 22, cost: 4, margin: 6 }
    ],
    angle: [
      { name: text('55°', '55°'), degrees: 55, margin: 4, hint: text('Low tilt', '偏平') },
      { name: text('70°', '70°'), degrees: 70, margin: 1, hint: text('Mid tilt', '适中') },
      { name: text('85°', '85°'), degrees: 85, margin: -4, hint: text('Near upright', '接近竖直') }
    ]
  };
  const features = Object.keys(parts);
  const starters = [
    { name: text('A · Slim stand', 'A · 窄底架'), design: { material: 0, base: 0, angle: 2 } },
    { name: text('B · Low tilt', 'B · 缓倾架'), design: { material: 1, base: 1, angle: 0 } },
    { name: text('C · Wide base', 'C · 宽底架'), design: { material: 2, base: 2, angle: 1 } }
  ];
  const tilts = [8, 12, 16];
  const viewers = [text('Seated nearby', '近处坐姿'), text('Standing nearby', '近处站姿'), text('Standing farther', '远处站姿')];
  const briefs = {
    sign: {
      user: text('Library visitors need to read a sign as they pass the table.', '经过桌边的读者需要看清展示牌。'),
      criteria: text('Stay upright in all 3 tilts. Be readable from all 3 viewing positions.', '三次倾斜试验都不倒，三个位置都能看清牌上的字。'),
      limits: text('Use at most 6 credits. Fit inside a 16 cm-deep tray.', '费用不超过 6 点，架子要能放进深度为 16 厘米的托盘。'),
      budget: 6, tray: 16, load: 0, clearNeeded: 3, targetAngles: [82, 73, 66]
    },
    book: {
      user: text('Library visitors need to spot a book title. The stand has to carry the heavier book.', '读者需要看清书名，架子还要托住这本较重的书。'),
      criteria: text('Stay upright in all 3 tilts with the book. Be readable from at least 2 of 3 viewing positions.', '放上书后，三次倾斜试验都不倒，至少在三个位置中的两个能看清书名。'),
      limits: text('Use at most 8 credits. Fit inside a 22 cm-deep tray.', '费用不超过 8 点，架子要能放进深度为 22 厘米的托盘。'),
      budget: 8, tray: 22, load: 5, clearNeeded: 2, targetAngles: [75, 65, 58]
    }
  };

  function model(design, brief) {
    const material = parts.material[design.material];
    const base = parts.base[design.base];
    const angle = parts.angle[design.angle];
    const tippingAngle = 17 + material.margin + base.margin + angle.margin - brief.load;
    const tiltPass = tilts.map(degrees => degrees <= tippingAngle);
    const viewPass = brief.targetAngles.map(target => Math.abs(target - angle.degrees) <= 13);
    const upright = tiltPass.filter(Boolean).length;
    const readable = viewPass.filter(Boolean).length;
    const cost = material.cost + base.cost;
    const fits = base.depth <= brief.tray;
    const met = [upright === tilts.length, readable >= brief.clearNeeded, cost <= brief.budget, fits];
    return { tiltPass, viewPass, upright, readable, cost, fits, met };
  }

  const quiz = [
    {
      q: text('Which is a measurable success criterion for the sign stand?', '哪一项是可以测量的成功标准？'),
      options: [text('Visitors should like it.', '访客应该喜欢它。'), text('It stays upright in all three tilt trials.', '三次倾斜试验中都不倒。'), text('Use no more than six credits.', '费用不超过六点。')],
      answer: 1, explain: text('Upright trials measure how well the stand does its job. Six credits sets a spending limit.', '三次倾斜后的结果可以衡量架子有多稳。六点是费用限制。')
    },
    {
      q: text('A stand passes the stability and readability tests. Its base is 22 cm deep and the tray is 16 cm deep. What should you do?', '一个支架通过了稳定性和可读性测试，但它的底座深 22 厘米，托盘只有 16 厘米深。接下来该怎么做？'),
      options: [text('Use it because the tests passed.', '测试通过了，可以直接用。'), text('Ignore the tray and change the sign color.', '先不管托盘，改展示牌的颜色。'), text('Try a shallower base, then check tray fit and rerun the tests.', '试用较浅的底座，检查能否放进托盘，再做一次测试。')],
      answer: 2, explain: text('The stand has to fit the tray and still meet the performance targets. A shallower base can change how easily the stand tips.', '支架要放得进托盘，也要满足使用要求。换成较浅的底座后，支架倾倒的难易程度可能会改变。')
    },
    {
      q: text('Which test isolates the effect of panel angle?', '哪种测法能单独检验面板角度的影响？'),
      options: [text('Use identical stands and viewing positions, with a different panel angle on each stand.', '用两个其他条件相同的架子，给它们设置不同的面板角度，再从相同的位置观察。'), text('Give each stand a different angle and a different title size.', '同时改变面板角度和标题大小。'), text('Give both stands the same angle and view them from different spots.', '两架角度相同，但从不同位置观察。')],
      answer: 0, explain: text('With one design change and the same test conditions, you can link a difference in results to the angle in this test.', '只改角度，并保持测试条件相同，就能判断这次结果的差异是否来自角度。')
    },
    {
      q: text('Stand B is stable and affordable. Stand C has the easiest panel to read. Which design would you test next?', '方案 B 稳定又省钱，方案 C 的面板最容易读清。下一步值得测试哪个方案？'),
      options: [text('A stand with a random mix of parts, tested from a new spot.', '随意组合零件，再换个地点观察。'), text('B’s material and base with C’s panel angle.', '用 B 的材料和底座，配上 C 的面板角度。'), text('An identical copy of C at a higher cost.', '照搬方案 C，再增加费用。')],
      answer: 1, explain: text('Borrow one feature from C and check the combined design against all criteria and constraints.', '借用 C 的一个优点，再根据全部标准和限制检验新方案。')
    },
    {
      q: text('Which notebook entry will help someone repeat your test?', '记录本里的哪一条能帮助别人重做这次测试？'),
      options: [text('“The new stand was much better.”', '“新架子好多了。”'), text('“I fixed the base.”', '“我改了底座。”'), text('“I tested the same sign at 8°, 12°, and 16° with a 70° corrugated-board stand. Changing the base from 10 cm to 16 cm raised the upright count from 2 to 3.”', '“用面板为 70° 的瓦楞纸板架放同一张展示牌，按 8°、12° 和 16° 测试。底座从 10 厘米加深到 16 厘米后，未倒次数从 2 次增至 3 次。”')],
      answer: 2, explain: text('This entry names what changed, what stayed the same, and what was measured.', '这条记录写清了改动、保持不变的条件和测得的结果。')
    },
    {
      q: text('A sign stand passes its virtual tests. What evidence would best check that real visitors can read it?', '一个展示架通过了虚拟测试。什么证据最能说明真实访客是否能看清它？'),
      options: [text('A trial with a physical sign and readers at different viewing positions.', '用实物展示牌，请读者从不同位置试读。'), text('The same virtual result one more time.', '再运行一次相同的虚拟测试。'), text('A receipt from buying the material.', '采购材料的收据。')],
      answer: 0, explain: text('Real readers can reveal effects of lighting, print size, and viewing position that the simplified model only estimates or holds fixed.', '实际试读可以发现光线、字体大小和观察位置带来的影响。模型只对其中一些因素作了估算，其他条件保持不变。')
    },
    {
      q: text('The same stand tips with a heavier book. What is a sound next step?', '同一个架子放上较重的书后倒了，下一步怎么做更有道理？'),
      options: [text('Compare the book result directly with a lighter sign tested on a different platform.', '直接和另一台试验台上的轻展示牌比较。'), text('Keep the book and tilt tests fixed, change one support feature, and compare both book trials.', '用同一本书和同样的倾斜试验，只改一项支撑特征，比较改动前后的结果。'), text('Keep the old sign score as proof the book stand works.', '用先前展示牌的分数来证明图书架合格。')],
      answer: 1, explain: text('A new load changes the problem. Two tests with the same book let you compare the original and revised stands fairly.', '载荷变化后，设计任务也变了。用同一本书测试，才能公平比较原方案和改进方案。')
    },
    {
      q: text('Both stands pass the brief. In an extra trial with a steeper tilt, only the stand that uses more material stays up. What should you report?', '两个方案都达标。加做一次角度更大的倾斜试验时，只有用料更多的方案没倒。该怎样记录？'),
      options: [text('Both designs must be exactly the same.', '两个方案肯定完全一样。'), text('Only record the design with the higher cost.', '只记录花费较高的方案。'), text('Record the extra material and the extra stability, so people can weigh both.', '同时记录多用的材料和增加的稳定性，供人权衡。')],
      answer: 2, explain: text('A trade-off is a gain in one respect that comes with a cost in another. Report both to support a decision.', '一方面变好，另一方面付出代价，这就需要权衡。两方面都写下来，才能帮助人们作决定。')
    }
  ];

  const staticCopy = new Map(all('main [data-zh], main [data-zh-html], .ip-skip').map(node => [
    node, text(node.textContent.trim(), node.dataset.zh ?? node.dataset.zhHtml.replace(/<[^>]*>/g, ''))
  ]));
  const photo = document.querySelector('.ip-media img');
  const photoDescription = text(photo.alt, photo.dataset.altZh);
  const state = {
    sign: { draft: starters[0].design, trials: [] },
    book: { draft: starters[0].design, trials: [] }
  };
  let briefKey = 'sign';
  let fairAnswer = null;
  let replayIndex = null;
  let animationFrame = null;
  const liveCopy = new WeakMap();
  const current = () => state[briefKey];
  const L = copy => Lab.L(copy);
  const pairs = copy => Object.entries(copy).map(([lang, value]) => [value, lang]);
  const same = (a, b) => features.every(key => a[key] === b[key]);
  const credits = n => text(n + ' credits', n + ' 点');
  const trialCount = n => text(n + ' of 3', '3 次中有 ' + n + ' 次');
  const revisionCount = n => text(n + ' of 3', n + ' 次');
  const tableCount = n => text(n + '/3', n + '/3');
  const degree = n => text(n + '°', n + '°');
  function localize(build) {
    return text(build('en'), build('zh'));
  }

  function el(tag, className = '', attrs = {}) {
    const node = document.createElement(tag);
    node.className = className;
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }

  function show(node, copy) {
    if (node.dataset.localized !== L(copy) || !node.textContent) {
      node.textContent = L(copy);
      node.dataset.localized = L(copy);
    }
    liveCopy.set(node, copy);
    return node;
  }

  function designSummary(design) {
    return localize(lang => features.map(key => parts[key][design[key]].name[lang]).join(' · '));
  }

  function draftCaption(design) {
    const summary = designSummary(design);
    return localize(lang => labels.draft[lang] + ' · ' + summary[lang]);
  }

  function partHint(key, part) {
    if (key === 'angle') return part.hint;
    return key === 'material' ? credits(part.cost) : text('+' + part.cost + ' credits', '加 ' + part.cost + ' 点');
  }

  function benchCanvas() {
    return el('canvas', '', { width: 880, height: 520, 'aria-hidden': 'true' });
  }

  // The sketch uses the selected depth and panel angle. The animation replays
  // an outcome from the teaching model, separate from the way it is drawn.
  function draw(canvas, design, key, tilt = 0, fall = 0, miniature = false) {
    const ctx = canvas.getContext('2d');
    const material = parts.material[design.material];
    const backing = material.shade;
    const base = parts.base[design.base].depth * 7 + 30;
    const angle = parts.angle[design.angle].degrees * Math.PI / 180;
    const isBook = key === 'book';
    const origin = { x: 148, y: 193 };
    const rear = origin.x + base;
    const top = { x: origin.x + Math.cos(angle) * 120, y: origin.y - Math.sin(angle) * 120 };
    const heel = origin.x + base - 14;
    const line = (points, color, width = 2) => {
      ctx.beginPath();
      points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(2, 2);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (miniature) {
      ctx.translate(-93, -34);
      ctx.scale(1.38, 1.38);
    }
    ctx.translate(224, 202);
    ctx.rotate(tilt * Math.PI / 180);
    ctx.translate(-224, -202);
    if (!miniature) {
      ctx.fillStyle = '#1c554c';
      ctx.fillRect(47, 202, 347, 14);
      ctx.fillStyle = '#397e6c';
      ctx.fillRect(47, 200, 347, 3);
      for (let x = 53; x < 392; x += 12) {
        line([[x, 216], [x + 5, 208]], '#87c5aa65', 1);
      }
    }
    ctx.save();
    ctx.translate(rear, 199);
    ctx.rotate(fall * Math.PI / 180);
    ctx.translate(-rear, -199);
    const structure = miniature ? '#244740' : '#1a463e';
    ctx.fillStyle = backing;
    ctx.beginPath();
    ctx.moveTo(origin.x + 17, 189);
    ctx.lineTo(top.x + 5, top.y + 21);
    ctx.lineTo(heel, 189);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = structure;
    ctx.lineWidth = 3;
    ctx.stroke();
    const joint = top.y + 43;
    line([[top.x, joint], [heel - 8, 183]], structure, design.material === 2 ? 4 : 2);
    if (design.material > 0) line([[top.x + 5, joint + 18], [heel - 25, 183]], structure, 2);
    ctx.fillStyle = backing;
    ctx.fillRect(origin.x - 15, 189, base + 15, 11);
    ctx.strokeStyle = structure;
    ctx.strokeRect(origin.x - 15, 189, base + 15, 11);
    ctx.save();
    ctx.translate(origin.x, origin.y);
    ctx.rotate(-angle);
    ctx.fillStyle = isBook ? '#fb946a' : '#eafced';
    ctx.fillRect(3, isBook ? -19 : -9, 121, isBook ? 20 : 10);
    ctx.strokeStyle = structure;
    ctx.strokeRect(3, isBook ? -19 : -9, 121, isBook ? 20 : 10);
    line([[13, -6], [112, -6]], isBook ? '#fdecdc' : '#80beaa', 2);
    if (isBook) line([[13, -11], [112, -11]], '#fdecdc', 2);
    ctx.restore();
    ctx.restore();
    if (!miniature && !fall) {
      line([[origin.x - 15, 220], [origin.x - 15, 237]], '#a5e7ca', 1);
      line([[rear, 220], [rear, 237]], '#a5e7ca', 1);
      line([[origin.x - 15, 231], [rear, 231]], '#a5e7ca', 1);
      ctx.strokeStyle = '#a5e7ca';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(origin.x, 190, 34, -angle, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  const mainCanvas = benchCanvas();
  const replayCanvas = benchCanvas();
  $('stand-diagram').append(mainCanvas);
  $('replay-diagram').append(replayCanvas);
  function renderSketch() {
    const { draft } = current();
    show($('draft-caption'), draftCaption(draft));
    draw(mainCanvas, draft, briefKey);
  }

  function replayMessage(index, passed) {
    return passed
      ? text('At ' + tilts[index] + '°, the tested stand stays upright.', '试验台倾斜 ' + tilts[index] + '° 时，受测架子没有倒。')
      : text('At ' + tilts[index] + '°, the tested stand tips backward.', '试验台倾斜 ' + tilts[index] + '° 时，受测架子向后倒了。');
  }

  function cancelReplay() {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
    replayIndex = null;
  }

  function replayTrial(index) {
    const tested = current().latest;
    if (!tested) return;
    stopReading();
    cancelReplay();
    replayIndex = index;
    const passed = tested.result.tiltPass[index];
    const tilt = tilts[index];
    const key = briefKey;
    all('#tilt-trials button').forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    show($('replay'), replayMessage(index, passed));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(replayCanvas, tested.design, key, tilt, passed ? 0 : 64);
      return;
    }
    const start = performance.now();
    function frame(now) {
      const progress = Math.min(1, (now - start) / 650);
      const tiltProgress = Math.min(1, progress * 1.7);
      const fallProgress = Math.max(0, (progress - .42) / .58);
      draw(replayCanvas, tested.design, key, tilt * (1 - (1 - tiltProgress) ** 2), passed ? 0 : 64 * fallProgress ** 2);
      animationFrame = progress < 1 ? requestAnimationFrame(frame) : null;
    }
    animationFrame = requestAnimationFrame(frame);
  }

  const starterNodes = starters.map((starter, i) => {
    const button = el('button', 'ip-starter', { type: 'button', 'aria-pressed': 'false' });
    const canvas = benchCanvas();
    const label = show(el('span'), starter.name);
    button.append(canvas, label);
    button.onclick = () => pickStarter(i);
    $('starters').append(button);
    return { button, canvas, label };
  });
  const partNodes = {};
  for (const key of features) {
    const field = el('fieldset');
    const legend = show(el('legend'), labels[key]);
    const row = el('div', 'ip-parts');
    const choices = parts[key].map((part, i) => {
      const button = el('button', 'ip-part', { type: 'button', 'aria-pressed': 'false' });
      const name = show(el('span'), part.name);
      const hint = show(el('small'), partHint(key, part));
      button.append(name, hint);
      button.onclick = () => edit(key, i);
      row.append(button);
      return { button, name, hint };
    });
    field.append(legend, row);
    $('build-options').append(field);
    partNodes[key] = { legend, choices };
  }
  const tiltNodes = tilts.map((degrees, i) => {
    const button = el('button', '', { type: 'button', 'aria-pressed': 'false' });
    const title = show(el('span'), degree(degrees));
    const verdict = el('span', 'ip-verdict');
    button.append(title, verdict);
    button.onclick = () => replayTrial(i);
    $('tilt-trials').append(button);
    return { button, title, verdict };
  });
  const viewNodes = viewers.map(viewer => {
    const tile = el('p', 'ip-view');
    const title = show(el('span'), viewer);
    const verdict = el('span', 'ip-verdict');
    tile.append(title, verdict);
    $('view-trials').append(tile);
    return { title, verdict };
  });

  function renderBuild() {
    const { draft, baseline } = current();
    starterNodes.forEach(({ button, canvas, label }, i) => {
      const starter = starters[i];
      show(label, starter.name);
      button.setAttribute('aria-pressed', same(draft, starter.design));
      draw(canvas, starter.design, briefKey, 0, 0, true);
    });
    for (const key of features) {
      const { legend, choices } = partNodes[key];
      show(legend, labels[key]);
      choices.forEach(({ button, name, hint }, i) => {
        const part = parts[key][i];
        show(name, part.name);
        show(hint, partHint(key, part));
        button.setAttribute('aria-pressed', draft[key] === i);
      });
    }
    $('baseline-name').hidden = !baseline;
    if (baseline) show($('baseline-name'), baseline.name);
    show($('revision-hint'), baseline ? labels.baseline : current().transferred ? labels.bookReady : labels.choose);
    renderSketch();
  }

  function metric(label, value, verdict) {
    const tile = el('p', 'ip-metric');
    if (verdict !== undefined) tile.dataset.met = verdict;
    tile.append(show(el('span'), label), show(el('strong'), value));
    if (label === labels.cost) tile.setAttribute('data-read-live', '');
    if (verdict !== undefined) tile.append(show(el('span'), verdict ? labels.met : labels.missed));
    return tile;
  }

  function updateVerdict(node, passed, yes, no) {
    node.dataset.pass = passed;
    show(node, passed ? yes : no);
  }

  function renderTest() {
    const { latest } = current();
    $('measure').hidden = !latest;
    if (!latest) return;
    const r = latest.result;
    if (animationFrame === null) {
      const tilt = replayIndex === null ? 0 : tilts[replayIndex];
      const tipped = replayIndex !== null && !r.tiltPass[replayIndex];
      draw(replayCanvas, latest.design, briefKey, tilt, tipped ? 64 : 0);
    }
    show($('test-name'), latest.name);
    show($('test-design'), designSummary(latest.design));
    $('test-summary').replaceChildren(...outcomes(r).map((value, i) => metric(resultLabels[i], value, r.met[i])));
    tiltNodes.forEach(({ button, title, verdict }, i) => {
      button.setAttribute('aria-pressed', replayIndex === i);
      show(title, degree(tilts[i]));
      updateVerdict(verdict, r.tiltPass[i], labels.steady, labels.tips);
    });
    viewNodes.forEach(({ title, verdict }, i) => {
      show(title, viewers[i]);
      updateVerdict(verdict, r.viewPass[i], labels.clear, labels.unclear);
    });
    show($('replay'), replayIndex === null ? text('', '') : replayMessage(replayIndex, r.tiltPass[replayIndex]));
  }

  function revisionChange(key, before, after) {
    const oldPart = parts[key][before].name;
    const newPart = parts[key][after].name;
    return text(`${labels[key].en} changed from ${oldPart.en} to ${newPart.en}.`, `${labels[key].zh}由${oldPart.zh}改为${newPart.zh}。`);
  }

  function direction(before, after) {
    return text(`${before.en} to ${after.en}`, `从 ${before.zh} 到 ${after.zh}`);
  }

  const fit = fits => fits ? labels.fits : labels.over;
  function outcomes(r) {
    return [revisionCount(r.upright), revisionCount(r.readable), credits(r.cost), fit(r.fits)];
  }
  const resultLabels = [labels.steady, labels.readable, labels.cost, labels.footprint];

  function revisionClaim(changes, met) {
    const takeaway = met ? labels.allMet : labels.keepTesting;
    const cause = changes === 1 ? labels.one : labels.many;
    return changes ? text(cause.en + ' ' + takeaway.en, cause.zh + takeaway.zh) : takeaway;
  }

  function renderRevision(latest) {
    $('comparison').hidden = !latest?.baseline;
    if (!latest?.baseline) return;
    const baseline = latest.baseline;
    const changes = features.filter(key => baseline.design[key] !== latest.design[key]);
    show($('revision-from'), baseline.name);
    show($('revision-to'), latest.name);
    const changeCopy = changes.length
      ? changes.map(key => revisionChange(key, baseline.design[key], latest.design[key]))
      : [labels.none];
    $('revision-change').replaceChildren(...changeCopy.map(copy => show(el('li'), copy)));
    const before = outcomes(baseline.result);
    const after = outcomes(latest.result);
    $('revision-data').replaceChildren(...resultLabels.map((label, i) => metric(label, direction(before[i], after[i]))));
    show($('revision-claim'), revisionClaim(changes.length, latest.result.met.every(Boolean)));
  }

  function entries() {
    const { examples, trials } = current();
    return [...(examples || []), ...trials];
  }

  function renderNotebook() {
    const runs = entries();
    const briefState = current();
    show($('notebook-note'), runs.length ? labels.recorded : labels.empty);
    $('log').hidden = !runs.length;
    $('worked-example').hidden = !briefState.examples;
    show($('worked-example'), briefKey === 'sign' ? labels.signComparison : labels.bookComparison);
    $('transfer').hidden = briefKey !== 'sign' || !briefState.latest;
    const book = state.book;
    $('carry-note').hidden = !briefState.latest || same(book.draft, briefState.latest.design)
      || (!book.trials.length && same(book.draft, starters[0].design));
    const rows = runs.map(run => {
      const r = run.result;
      const row = el('tr', '', { 'data-current': briefState.latest === run });
      const design = el('th', '', { scope: 'row' });
      design.append(show(el('span'), run.name), show(el('small'), designSummary(run.design)));
      row.append(design);
      for (const value of [tableCount(r.upright), tableCount(r.readable), credits(r.cost), fit(r.fits)]) row.append(show(el('td'), value));
      return row;
    });
    $('log-rows').replaceChildren(...rows);
    $('record-choice').replaceChildren(...runs.map(run => show(el('option', '', { value: run.id }), run.name)));
    $('record-choice').value = briefState.selection?.id ?? runs[0]?.id ?? '';
    renderRevision(briefState.latest);
  }

  function renderFair() {
    all('[data-fair]').forEach(button => button.setAttribute('aria-pressed', fairAnswer !== null && String(fairAnswer) === button.dataset.fair));
    if (fairAnswer !== null) updateVerdict($('fair-feedback'), fairAnswer, labels.fairYes, labels.fairNo);
  }

  function render() {
    for (const button of all('[data-brief]')) button.setAttribute('aria-pressed', button.dataset.brief === briefKey);
    const brief = briefs[briefKey];
    show($('brief-user'), brief.user);
    show($('brief-criteria'), brief.criteria);
    show($('brief-limits'), brief.limits);
    renderBuild();
    renderTest();
    renderNotebook();
    renderFair();
    if (liveCopy.has($('announcement'))) show($('announcement'), liveCopy.get($('announcement')));
  }

  function pickStarter(index) {
    stopReading();
    current().draft = starters[index].design;
    current().baseline = current().examples?.[index];
    renderBuild();
  }

  function edit(key, value) {
    stopReading();
    current().draft = { ...current().draft, [key]: value };
    renderBuild();
  }

  function announce(copy) {
    show($('announcement'), copy);
  }

  function focusHeading(id) {
    const heading = $(id);
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'start' });
  }

  function makeExamples() {
    stopReading();
    const state = current();
    if (!state.examples) {
      state.examples = starters.map((starter, i) => ({ ...starter, id: 'starter-' + i, result: model(starter.design, briefs[briefKey]) }));
      const selected = starters.findIndex(starter => same(starter.design, state.draft));
      if (!state.baseline && selected >= 0) state.baseline = state.examples[selected];
    }
    renderBuild();
    renderNotebook();
    announce(labels.startersDone);
    focusHeading('notebook-title');
  }

  $('compare-starters').onclick = makeExamples;
  $('run-design').onclick = () => {
    stopReading();
    cancelReplay();
    const state = current();
    const n = state.trials.length + 1;
    const run = {
      id: 'trial-' + n,
      name: text('Test ' + n, '第 ' + n + ' 次测试'),
      design: state.draft,
      result: model(state.draft, briefs[briefKey]),
      baseline: state.baseline
    };
    state.trials.push(run);
    state.latest = run;
    state.baseline ??= run;
    state.transferred = false;
    state.selection = run;
    renderBuild();
    renderTest();
    renderNotebook();
    focusHeading('measure-title');
    replayTrial(tilts.length - 1);
    announce(run.result.met.every(Boolean) ? labels.allMet : labels.keepTesting);
  };

  $('record-choice').onchange = event => {
    current().selection = entries().find(run => run.id === event.target.value);
  };
  $('revise').onclick = () => {
    const selected = entries().find(run => run.id === $('record-choice').value);
    if (!selected) return;
    stopReading();
    current().baseline = selected;
    current().draft = selected.design;
    renderBuild();
    focusHeading('build-title');
  };

  function switchBrief(key, draft) {
    if (key === briefKey) return;
    cancelReplay();
    stopReading();
    briefKey = key;
    announce(text('', ''));
    if (draft) {
      current().draft = draft;
      current().baseline = undefined;
      current().transferred = true;
    }
    render();
  }

  for (const button of all('[data-brief]')) button.onclick = () => switchBrief(button.dataset.brief);
  $('carry').onclick = () => {
    switchBrief('book', current().latest.design);
    focusHeading('build-title');
    announce(labels.bookReady);
  };
  for (const button of all('[data-fair]')) button.onclick = () => {
    fairAnswer = button.dataset.fair === 'true';
    renderFair();
  };

  function visibleCopy() {
    return all('[data-localized]').filter(node => !node.closest('[data-read-live]') && node.getClientRects().length).map(node => liveCopy.get(node)).filter(Boolean);
  }

  const sequence = {
    build: () => [
      $('build-title'),
      ...($('brief').querySelectorAll('h3,p')),
      ...$('starters').querySelectorAll('span'), $('draft-caption'),
      ...$('build-options').querySelectorAll('legend,.ip-part span,.ip-part small'),
      ...(!$('baseline-name').hidden ? [$('baseline-name')] : []),
      $('revision-hint'), $('run-design')
    ],
    evidence: () => [
      $('measure-title'), $('test-name'), $('test-design'),
      ...$('test-summary').querySelectorAll('span,strong'), ...$('measure').querySelectorAll('h4,.ip-trials span'),
      $('replay'), ...(!$('worked-example').hidden ? [$('worked-example')] : []),
      ...(!$('comparison').hidden ? $('comparison').querySelectorAll('h4,.ip-revision-runs strong,li,.ip-metric span,.ip-metric strong,#revision-claim') : [])
    ],
    quiz: () => [
      ...$('quiz').querySelectorAll('.qtext small,.qtext,.opt,.feedback,.explain,.qnext')
    ]
  };
  function copyOf(node) {
    return liveCopy.get(node) || staticCopy.get(node);
  }
  let reading = null;
  function clearReading() {
    if (!reading) return;
    show(reading.button, staticCopy.get(reading.button));
    reading = null;
  }
  function stopReading() {
    if (!reading) return;
    clearReading();
    Lab.stopSpeech();
  }
  for (const button of all('[data-listen]')) {
    button.onclick = () => {
      const wasReading = reading?.button === button;
      stopReading();
      if (wasReading) return;
      const isQuiz = button.dataset.listen === 'quiz';
      const status = $(isQuiz ? 'quiz-audio-status' : 'audio-status');
      show(status, text('', ''));
      Lab.unhalt();
      const nodes = sequence[button.dataset.listen]();
      const sources = (isQuiz ? nodes.filter(node => node.getClientRects().length).map(node => {
        const copy = node.cloneNode(true);
        copy.querySelectorAll('rt,rp,small[data-noread]').forEach(part => part.remove());
        return copy.textContent.trim();
      }) : nodes.map(copyOf).filter(Boolean).map(L)).filter(Boolean);
      const session = reading = { button, lang: Lab.lang };
      show(button, labels.stopReading);
      let i = 0;
      function next(ok) {
        if (reading !== session) return;
        if (ok === false || Lab.speechHalted() || Lab.lang !== session.lang || i === sources.length) {
          clearReading();
          if (ok === false) queueMicrotask(() => {
            if (!reading && Lab.lang === session.lang && !Lab.speechHalted() && !Lab.speaking()) show(status, labels.audioUnavailable);
          });
          return;
        }
        Lab.speak(sources[i++], { lang: session.lang, inner: true, onend: next });
      }
      next(true);
      if (!window.speechSynthesis) Lab.whenSpoken().then(() => {
        if (reading === session) next(false);
      });
    };
  }
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') stopReading();
  });

  function inventory(copy) {
    return Array.from(new Map(copy.flatMap(pairs).filter(([value]) => value).map(row => [row.join('|'), row])).values());
  }
  const designs = parts.material.flatMap((_, material) => parts.base.flatMap((_, base) => parts.angle.map((_, angle) => ({ material, base, angle }))));
  const counts = [0, 1, 2, 3].map(trialCount);
  const costs = [...new Set(designs.map(design => model(design, briefs.sign).cost))].map(credits);
  const fitResults = [labels.fits, labels.over];
  const stableCopy = [
    ...staticCopy.values(), photoDescription, ...Object.values(labels), ...starters.map(starter => starter.name), ...viewers,
    lessonTitle, Lab.UI.home, ...Object.values(navLabels),
    text('Full screen', '全屏'), text('Exit full screen', '退出全屏'),
    ...all('[data-nav]').map(section => text(section.dataset.nav, section.dataset.navZh)),
    ...Object.values(briefs).flatMap(brief => [brief.user, brief.criteria, brief.limits]),
    ...features.flatMap(key => parts[key].flatMap(part => [part.name, partHint(key, part)])),
    ...designs.flatMap(design => [draftCaption(design), designSummary(design)]),
    ...counts, ...[0, 1, 2, 3].map(tableCount), ...costs,
    ...tilts.flatMap((n, i) => [degree(n), replayMessage(i, true), replayMessage(i, false)]),
    ...features.flatMap(key => parts[key].flatMap((_, before) => parts[key].flatMap((_, after) =>
      before === after ? [] : [revisionChange(key, before, after)]))),
    ...[[0, 1, 2, 3].map(revisionCount), fitResults].flatMap(values => values.flatMap(before => values.map(after => direction(before, after)))),
    ...[0, 1, 2].flatMap(changes => [revisionClaim(changes, true), revisionClaim(changes, false)])
  ];
  Lab.readAll(() => inventory([
    ...stableCopy, ...visibleCopy(),
    ...(Lab.subject ? [text(Lab.subject.en, Lab.subject.zh)] : []),
    ...Object.values(state).flatMap(brief => brief.trials.map(run => run.name))
  ]));
  Lab.readAll(() => Lab.blockTexts?.(document.querySelector('main')) || []);

  const sharedQuiz = Lab.UI;
  const quizCopy = quiz.flatMap(item => [
    item.q, ...item.options, item.explain,
    text(sharedQuiz.wrong.en + item.options[item.answer].en, sharedQuiz.wrong.zh + item.options[item.answer].zh)
  ]);
  const quizControls = [sharedQuiz.right, sharedQuiz.nextQ, sharedQuiz.again];
  for (let n = 0; n <= quiz.length; n++) {
    quizControls.push(localize(lang => sharedQuiz.done[lang].replace('{s}', n).replace('{t}', quiz.length)));
    if (n) quizControls.push(localize(lang => sharedQuiz.q[lang].replace('{n}', n).replace('{t}', quiz.length)));
  }
  Lab.readAll(() => inventory(quizControls));
  if (Lab.collectAll) (Lab.registerPool || Lab.readAll)(() => inventory([...quizCopy, ...quizControls]));

  function setupQuiz() {
    const host = $('quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const prompt = host.querySelector('.qtext');
    const next = host.querySelector('.qnext');
    prompt.tabIndex = -1;
    prompt.setAttribute('role', 'heading');
    prompt.setAttribute('aria-level', '3');
    host.querySelector('.feedback').id = 'quiz-feedback';
    host.querySelector('.explain').id = 'quiz-explanation';
    next.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    host.addEventListener('click', event => {
      if (reading?.button.dataset.listen === 'quiz') stopReading();
      show($('quiz-audio-status'), text('', ''));
      if (event.target.closest('.opt')) next.focus();
      if (event.target.closest('.qnext')) prompt.focus();
    });
  }

  Lab.ready(() => {
    const crumb = document.querySelector('.lab-nav .crumb');
    let previewTitle;
    if (!Lab.topic && crumb) {
      previewTitle = el('span');
      const trail = el('span', 't', { 'aria-current': 'page' });
      trail.append('/ ', previewTitle);
      crumb.append(trail);
    }
    const labor = window.LAB_CATALOG?.find(subject => subject.id === 'labor');
    const fabricationInCatalog = labor?.topics.some(topic => topic.id === 'prototype-with-3d-printing');
    $('fabrication-link').hidden = !fabricationInCatalog;
    $('fabrication-fallback').hidden = !!fabricationInCatalog;
    const nav = document.querySelector('.lab-nav');
    const voice = nav.querySelector('.lab-voice');
    voice.setAttribute('aria-haspopup', 'dialog');
    voice.addEventListener('click', () => {
      const panel = document.querySelector('.lab-vpanel');
      if (!panel) return;
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', L(navLabels['.lab-voice']));
      panel.querySelector('.lab-vsel')?.setAttribute('aria-label', L(navLabels['.lab-voice']));
      panel.querySelector('select, input')?.focus();
      panel.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        Lab.stopSpeech();
        panel.remove();
        voice.focus();
      });
    });
    Lab.onLang(() => {
      stopReading();
      document.querySelector('.lab-vpanel')?.remove();
      if (previewTitle) show(previewTitle, lessonTitle);
      if (!Lab.topic) document.title = L(lessonTitle) + ' · ' + L(Lab.UI.home);
      for (const [selector, copy] of Object.entries(navLabels)) {
        const button = nav.querySelector(selector);
        button.title = L(copy);
        button.setAttribute('aria-label', L(copy));
        if (button.dataset.lang) button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      }
      for (const status of all('.ip-audio-status')) {
        if (liveCopy.has(status)) show(status, liveCopy.get(status));
      }
      photo.alt = L(photoDescription);
      render();
    });
    setupQuiz();
  });
})();
