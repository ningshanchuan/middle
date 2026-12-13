(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const pair = (en, zh) => ({en, zh});
  const stages = [
    {
      image: 'reeling.jpg',
      point: [0.61, 0.69],
      title: pair('Reeling silk from cocoons', '从蚕茧中缫丝'),
      caption: pair('Silk reeling, plate 13 of the silk series.', '《练丝》，蚕织部分第 13 图。'),
      locator: pair('Scan page 22, left.', '影印本第 22 页左侧。'),
      tool: pair('Look under the shelter for the basin beside the reeling frame.', '顺着棚下人的手看，丝架旁边是一口盆。'),
      detail: pair('Workers soften cocoons in hot water. Several fine filaments are drawn together and wound onto a reel.', '热水让茧丝容易抽出。工匠把几根细茧丝合在一起，卷到丝架上。'),
      alt: pair('Woodblock scene of workers beside a basin and reeling frame under a shelter.', '木刻画中，工匠在棚下操作丝架，旁边放着一口盆。'),
      zoomIn: pair('Magnify the basin and reel', '放大看盆和丝架')
    },
    {
      image: 'winding.jpg',
      point: [0.82, 0.51],
      title: pair('Winding thread for the shuttle', '为梭子准备纬线'),
      caption: pair('Winding the weft, plate 16 of the silk series.', '《纬》，蚕织部分第 16 图。'),
      locator: pair('Scan page 24, right.', '影印本第 24 页右侧。'),
      tool: pair('Look at the winding wheel on the right. Find the little bundles of silk below it.', '看右边的绕丝车，再找找车下成束的丝线。'),
      detail: pair('The worker handles silk that has already been reeled. Winding loads the thread so it can feed from the shuttle.', '这里处理的是已经缫好的丝。络纬把丝线卷好，织造时才能从梭中顺畅放出。'),
      alt: pair('Woodblock scene with a worker at a winding wheel and several small bundles below.', '木刻画中，一人在绕丝车旁操作，车下有几小束丝线。'),
      zoomIn: pair('Magnify the winding wheel', '放大看绕丝车')
    },
    {
      image: 'weaving.jpg',
      point: [0.26, 0.42],
      title: pair('Interlacing threads on the loom', '在织机上交织经纬'),
      caption: pair('Weaving, plate 17 of the silk series.', '《织》，蚕织部分第 17 图。'),
      locator: pair('Scan page 24, left.', '影印本第 24 页左侧。'),
      tool: pair('Trace the taut threads through the wooden frame toward the seated weaver.', '顺着绷紧的丝线看，丝线穿过木架，伸向坐着的织工。'),
      detail: pair('The loom holds the warp under tension. The weaver opens a gap in the warp and passes weft through it.', '织机绷住经线。织工分开经线，让带着纬线的梭子从缝隙中穿过。'),
      alt: pair('Woodblock scene of a seated weaver with a large loom and tightly stretched threads.', '木刻画中，一位织工坐在大型织机前，机上绷着成排丝线。'),
      zoomIn: pair('Magnify the loom threads', '放大看织机上的丝线')
    }
  ];
  const words = {
    lessonTitle: pair('From Silk Thread to a Qing Textile', '从丝线到清代织物'),
    pause: pair('Pause preview', '暂停演示'),
    resume: pair('Play loom preview', '播放织机演示'),
    step: pair('Show one loom step', '演示织入一梭'),
    tryLoom: pair('Try the loom', '试试织机'),
    seeTextile: pair('See textile', '看织片'),
    showTool: pair('Magnify the tool', '看工具局部'),
    showPlate: pair('See the whole scene', '看整幅场景'),
    plateSource: pair('Pictures of Tilling and Weaving · Qing imperial woodblock edition, 1696.', '《御制耕织图》· 清康熙三十五年（1696 年）内府刻本。'),
    patternGroup: pair('Weave pattern', '选择交织纹样'),
    catalogGroup: pair('Catalog fields', '馆藏条目'),
    loomAlt: pair('Working loom model with interlaced threads and a moving shuttle', '经纬交错、梭子往返的织机模型'),
    photoAlt: pair('Indigo silk with pale curling stems, coral motifs, and loose threads along the lower edge.', '靛蓝色丝织残片上有浅色卷曲纹样和珊瑚色图案，底边露出散开的丝线。'),
    added: pair('One row woven. The shuttle is ready on the other side.', '织好了一道纬线。梭子已到另一侧。'),
    custom: pair('Custom lift. Keep these groups up, or select a pattern to alternate them.', '正在手动提经。可以保持这组经线，也可以选择纹样，让经线轮流提起。'),
    cleared: pair('The swatch is clear. Lift threads or weave a new pass.', '布样已清空。可以重新提经线，也可以直接织一梭。')
  };
  const warpGroups = Array.from({length: 6}, (_, i) => pair('Warp group ' + (i + 1), '第 ' + (i + 1) + ' 组经线'));

  const questions = [
    {
      q: pair('A print shows a basin of cocoons beside a reel. Which operation does that suggest?', '版画画着一口盛着蚕茧的盆，旁边还有丝架。这是哪道工序？'),
      options: [pair('Weaving cloth', '织造'), pair('Reeling silk', '缫丝'), pair('Cutting cloth', '裁布'), pair('Preparing the warp', '整经')],
      answer: 1,
      explain: pair('A worker draws fine filaments from softened cocoons and winds them together onto the reel.', '缫丝时，工匠从软化的蚕茧里抽出细丝，合在一起卷到丝架上。')
    },
    {
      q: pair('What is the purpose of winding the weft before weaving?', '织造前，为什么要先络纬？'),
      options: [pair('To make cocoons', '结成蚕茧'), pair('To stretch the warp', '绷紧经线'), pair('To cut the pattern out', '把花纹剪出来'), pair('To load thread that can feed from the shuttle', '把丝线卷好，让它能从梭中放出')],
      answer: 3,
      explain: pair('The silk has already been reeled. Winding prepares that thread to pass across the loom.', '络纬用的是已经缫好的丝。卷好后，丝线就能随梭子横穿织机。')
    },
    {
      q: pair('Which threads are held taut lengthwise on the model loom?', '模型中，哪组丝线沿织物的长度方向绷紧？'),
      options: [pair('The warp', '经线'), pair('The weft', '纬线'), pair('The loose ends on the fragment', '织片上散开的线头'), pair('The yarn inside the shuttle', '梭子里的丝线')],
      answer: 0,
      explain: pair('The loom holds the warp lengthwise. The shuttle carries the weft across it.', '织机把经线沿长度方向绷紧。梭子带着纬线横穿经线。')
    },
    {
      q: pair('In plain weave, the first pass lifts groups 1, 3, and 5. Which groups rise next?', '织平纹时，第一梭提起第 1、3、5 组经线。下一梭提起哪几组？'),
      options: [pair('All six groups', '六组都提起'), pair('Groups 1, 3, and 5 again', '仍是第 1、3、5 组'), pair('Groups 2, 4, and 6', '第 2、4、6 组'), pair('Only group 6', '只有第 6 组')],
      answer: 2,
      explain: pair('The other set rises on the next pass. The warp and weft alternate which sits on top.', '下一梭换另一组经线提起。这样相邻交叉点就会经纬交替在上。')
    },
    {
      q: pair('Which source identifies what the surviving fragment is made of?', '哪份资料注明了这块现存织片的材质？'),
      options: [pair('The weaving print', '《织》的版画'), pair('The Met’s object record', '大都会艺术博物馆的馆藏记录'), pair('The loom model', '织机模型'), pair('The modern brocade film', '今天的云锦短片')],
      answer: 1,
      explain: pair('The catalog’s material field identifies this specific fragment as silk.', '馆藏记录的材质一栏注明，这块织片的材质为丝。')
    },
    {
      q: pair('A historian wants the daily output of one Qing workshop. Which source would help most?', '要查清代某间作坊一天织了多少，哪份资料最有帮助？'),
      options: [pair('A loom diagram', '织机示意图'), pair('A close-up of a textile', '织物局部照片'), pair('A poem about weaving', '一首描写织造的诗'), pair('A dated workshop production ledger', '注明日期的作坊产量账簿')],
      answer: 3,
      explain: pair('A production ledger can record amounts by day for that workshop. The court print depicts activities and tools.', '产量账簿可以记下这间作坊每天的产量。宫廷版画描绘的是工序和工具。')
    },
    {
      q: pair('Which conclusion do the print and the textile record support?', '版画和织片的馆藏记录能支持哪条结论？'),
      options: [pair('The Met fragment was made on the exact loom in the print.', '大都会艺术博物馆的织片就是用画中这台织机织的。'), pair('Every Qing workshop used the same loom.', '清代所有作坊都用同一种织机。'), pair('A Qing print depicts weaving, and a Qing silk tapestry fragment survives.', '清代版画描绘了织造工序，也有清代丝织实物保存至今。'), pair('The picture gives the name of the fragment’s maker.', '画里写出了这块织片的作者。')],
      answer: 2,
      explain: pair('The picture shows a process. The textile record describes an object. A link between that loom and this fragment would require more evidence.', '图像呈现一道工序，馆藏记录介绍一件文物。要把这台织机与这块织片联系起来，还需要新的证据。')
    },
    {
      q: pair('Why does it matter that the 1696 edition was commissioned by the emperor?', '为什么要留意这套 1696 年刊行的版画是奉皇帝之命绘制的？'),
      options: [pair('It tells us the court had an artist depict selected scenes of work.', '这说明宫廷委托画家描绘了选定的劳动场景。'), pair('It proves the fragment came from Nanjing.', '它能证明织片来自南京。'), pair('It gives the number of looms in every city.', '它给出了各地织机的数量。'), pair('It tells us the width of the Met fragment.', '它告诉我们博物馆那块织片的宽度。')],
      answer: 0,
      explain: pair('The court commissioned an artist to illustrate selected scenes of work. Knowing who commissioned the book helps you ask which kinds of work it was meant to show.', '宫廷请画家挑选有代表性的劳动场景来描绘。知道是谁委托作画，读图时就可以留意绘本选了哪些工序来画。')
    }
  ];

  const loom = $('loomViewport');
  const canvas = $('loomCanvas');
  const ctx = canvas.getContext('2d');
  const zoom = $('zoom');
  const shuttle = $('shuttle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const liftButtons = all('[data-lift]');
  const patternButtons = all('[data-pattern]');
  const gold = ['#8b5f45', '#eacb9c', '#b28363'];
  const weftColors = [
    ['#344951', '#a5c9c6', '#628b90'],
    ['#2a424d', '#95b6c4', '#577683'],
    ['#533b45', '#dca29b', '#9e6068'],
    ['#283f50', '#9db8c9', '#526e83']
  ];
  const columns = 24;
  const swatchSize = 11;

  function patternAt(number, kind) {
    if (kind === 'plain') return warpGroups.map((_, i) => (i + number) % 2 === 0);
    const diamond = ['001100', '011110', '110011', '100001', '110011', '011110'];
    return [...diamond[number % diamond.length]].map(bit => bit === '1');
  }

  let pattern = 'diamond';
  let row = 11;
  let patternRow = row;
  let fromLeft = true;
  let history = Array.from({length: swatchSize}, (_, i) => ({
    up: patternAt(i, pattern), colors: weftColors[i % weftColors.length]
  }));
  let lifted = patternAt(patternRow, pattern);
  let progress = 0;
  let magnification = 0;
  let preview = !reduced.matches && !Lab.collectAll;
  let zoomTour = preview ? 0 : null;
  let transit = null;
  let visible = true;
  let frame = 0;
  let previous = 0;
  let width = 0;
  let height = 0;
  let scale = 1;
  let status = null;
  let materials;

  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const ease = n => n * n * (3 - 2 * n);
  const pressed = (element, on) => element.setAttribute('aria-pressed', String(on));
  function localText(id, text) {
    const node = $(id);
    const label = Lab.L(text);
    if (node.textContent !== label) node.textContent = label;
    markText(node, label);
  }

  function updateZoom(value) {
    magnification = value;
    const percent = Math.round(value);
    zoom.value = percent;
    $('zoomValue').textContent = percent + '%';
    const reveal = ease(clamp((value - 52) / 33, 0, 1));
    $('photoLayer').style.opacity = 1 - reveal;
    $('photoLayer').style.visibility = value < 85 ? 'visible' : 'hidden';
    $('loomPhoto').style.transform = 'scale(' + (1 + 2.3 * Math.min(value, 85) / 85) + ')';
    const modelVisible = value >= 69;
    $('photoBadge').hidden = modelVisible;
    $('photoCaption').hidden = modelVisible;
    $('modelBadge').hidden = !modelVisible;
    $('loomCaption').hidden = !modelVisible;
    $('canvasKey').hidden = !modelVisible;
    canvas.setAttribute('aria-hidden', String(!modelVisible));
    loom.classList.toggle('is-model', modelVisible);
    updateViewLabel();
  }

  function updateViewLabel() {
    const label = magnification >= 69 ? words.seeTextile : words.tryLoom;
    localText('switchView', label);
  }

  function updateControls() {
    liftButtons.forEach((button, i) => pressed(button, lifted[i]));
    patternButtons.forEach(button => pressed(button, button.dataset.pattern === pattern));
    localText('preview', preview ? words.pause : reduced.matches ? words.step : words.resume);
    const percent = Math.round(progress * 100);
    shuttle.value = percent;
    $('shuttleValue').textContent = percent + '%';
    localText('loomStatus', status || '');
  }

  function gradient(colors, horizontal) {
    const g = horizontal ? ctx.createLinearGradient(0, 0, 0, 1) : ctx.createLinearGradient(0, 0, 1, 0);
    g.addColorStop(0, colors[0]);
    g.addColorStop(0.35, colors[1]);
    g.addColorStop(1, colors[2]);
    return g;
  }

  function resize() {
    if (!ctx) return;
    const r = loom.getBoundingClientRect();
    width = r.width;
    height = r.height;
    scale = Math.min(devicePixelRatio || 1, 2);
    if (!width || !height) return;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const ground = ctx.createLinearGradient(0, 0, width, height);
    [['#1c3441', 0], ['#101b28', 0.58], ['#142a36', 1]].forEach(([color, stop]) => ground.addColorStop(stop, color));
    const fiber = new Map();
    materials = {ground, fiber};
    draw();
  }

  // Cache each one-pixel weave profile and orient it across the strand.
  function strand(x, y, w, h, colors, horizontal) {
    const key = colors[1] + horizontal;
    if (!materials.fiber.has(key)) materials.fiber.set(key, gradient(colors, horizontal));
    ctx.setTransform(w * scale, 0, 0, h * scale, x * scale, y * scale);
    ctx.fillStyle = materials.fiber.get(key);
    ctx.fillRect(0, 0, 1, 1);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function draw() {
    if (!materials) return;
    ctx.fillStyle = materials.ground;
    ctx.fillRect(0, 0, width, height);
    const left = width * .12;
    const right = width - left;
    const step = (right - left) / columns;
    const top = Math.max(64, height * .16);
    const activeY = height * .69;
    const spacing = (activeY - top) / (swatchSize + .8);
    const tail = height * .86;
    const ratio = Math.min(1, width / 430);
    const spread = Math.min(9, spacing * .4);
    const warpWidth = step * .62;
    const weftHeight = spacing * .72;
    const xFor = i => left + step * (i + .5);
    const leftEnd = left - 14 * ratio;
    const rightEnd = right + 14 * ratio;
    const start = fromLeft ? leftEnd : rightEnd;
    const x = start + (fromLeft ? 1 : -1) * (rightEnd - leftEnd) * progress;
    const activeColors = weftColors[row % weftColors.length];

    ctx.lineCap = 'round';
    ctx.strokeStyle = '#72919a60';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(leftEnd - 5, top - 15, rightEnd - leftEnd + 10, tail - top + 26, 6);
    ctx.stroke();
    ctx.fillStyle = '#121c25';
    ctx.fillRect(left - 3, activeY - spacing * (history.length + .5), right - left + 6, spacing * history.length + 8);
    for (let i = 0; i < columns; i++) {
      const x0 = xFor(i) - warpWidth / 2;
      strand(x0, top - 10, warpWidth, activeY - top + 10, gold, false);
      const front = lifted[i % lifted.length];
      ctx.strokeStyle = front ? '#e5bf8d' : '#846e59';
      ctx.lineWidth = Math.max(1.4, warpWidth * (front ? .60 : .32));
      ctx.beginPath();
      ctx.moveTo(xFor(i), activeY - (front ? spread : -spread));
      ctx.quadraticCurveTo(xFor(i), tail - 13, xFor(i), tail + (front ? 2 : 0));
      ctx.stroke();
      if (front) {
        ctx.fillStyle = '#f4dcb3';
        ctx.beginPath();
        ctx.moveTo(xFor(i), tail - 4);
        ctx.lineTo(xFor(i) + 3, tail + 1);
        ctx.lineTo(xFor(i) - 3, tail + 1);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Draw weft over the warp first, then redraw the raised warp at each crossing.
    history.forEach((pick, index) => {
      const y = activeY - (history.length - index) * spacing;
      strand(left - 2, y - weftHeight / 2, right - left + 4, weftHeight, pick.colors, true);
      for (let i = 0; i < columns; i++) {
        if (pick.up[i % pick.up.length]) {
          strand(xFor(i) - warpWidth / 2, y - spacing * .5, warpWidth, spacing, gold, false);
        }
      }
    });
    if (progress > .003) {
      strand(Math.min(start, x), activeY - weftHeight / 2, Math.abs(start - x), weftHeight, activeColors, true);
      for (let i = 0; i < columns; i++) {
        const crossed = fromLeft ? xFor(i) < x : xFor(i) > x;
        if (crossed && lifted[i % lifted.length]) {
          strand(xFor(i) - warpWidth / 2, activeY - spacing * .5, warpWidth, spacing, gold, false);
        }
      }
    }

    // The outline and inset silk bobbin keep the shuttle recognizable at phone size.
    const nose = 28 * ratio;
    const half = 9 * ratio;
    ctx.fillStyle = '#eccb96';
    ctx.strokeStyle = '#fff0c6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - nose, activeY);
    ctx.quadraticCurveTo(x - nose * .63, activeY - half, x, activeY - half);
    ctx.quadraticCurveTo(x + nose * .63, activeY - half, x + nose, activeY);
    ctx.quadraticCurveTo(x + nose * .63, activeY + half, x, activeY + half);
    ctx.quadraticCurveTo(x - nose * .63, activeY + half, x - nose, activeY);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2a414e';
    ctx.beginPath();
    ctx.roundRect(x - nose * .49, activeY - half * .43, nose * .98, half * .86, half * .36);
    ctx.fill();
    strand(x - nose * .39, activeY - half * .21, nose * .78, half * .42, activeColors, true);
  }

  function commit(announce) {
    history.push({up: [...lifted], colors: weftColors[row % weftColors.length]});
    if (history.length > swatchSize) history.shift();
    row += 1;
    if (pattern) lifted = patternAt(++patternRow, pattern);
    progress = 0;
    fromLeft = !fromLeft;
    if (announce) status = words.added;
    updateControls();
  }

  function tick(now) {
    frame = 0;
    if (!visible || document.hidden) {
      previous = 0;
      return;
    }
    const dt = previous ? Math.min(now - previous, 40) : 0;
    previous = now;
    if (zoomTour !== null) {
      zoomTour += dt;
      updateZoom(100 * ease(clamp((zoomTour - 480) / 2420, 0, 1)));
      if (zoomTour >= 2900) zoomTour = null;
    }
    if (transit) {
      transit.elapsed += dt;
      const t = Math.min(1, transit.elapsed / transit.duration);
      progress = transit.start + (1 - transit.start) * ease(t);
      if (t === 1) {
        const announce = transit.announce;
        transit = null;
        commit(announce);
      }
    } else if (preview && magnification >= 69) {
      transit = {elapsed: 0, start: progress, duration: 1450, announce: false};
    }
    const amount = Math.round(progress * 100);
    if (Number(shuttle.value) !== amount) {
      shuttle.value = amount;
      $('shuttleValue').textContent = amount + '%';
    }
    draw();
    if (preview || transit || zoomTour !== null) frame = requestAnimationFrame(tick);
    else previous = 0;
  }

  function wake() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    else if (!visible) draw();
  }

  function takeControl(showModel = true) {
    preview = false;
    zoomTour = null;
    transit = null;
    if (showModel) updateZoom(100);
    updateControls();
  }

  zoom.addEventListener('input', () => {
    takeControl(false);
    updateZoom(Number(zoom.value));
    wake();
  });
  $('switchView').addEventListener('click', () => {
    takeControl(false);
    updateZoom(magnification >= 69 ? 0 : 100);
    wake();
  });
  shuttle.addEventListener('input', () => {
    const value = Number(shuttle.value);
    takeControl();
    progress = value / 100;
    status = null;
    updateControls();
    wake();
  });
  $('pass').addEventListener('click', () => {
    if (transit?.announce) {
      transit = null;
      commit(true);
      wake();
      return;
    }
    takeControl();
    status = null;
    if (reduced.matches || !visible || progress >= 1) commit(true);
    else transit = {elapsed: 0, start: progress, duration: Math.max(180, 780 * (1 - progress)), announce: true};
    updateControls();
    wake();
  });
  $('clear').addEventListener('click', () => {
    takeControl();
    history = [];
    row = 0;
    patternRow = 0;
    if (pattern) lifted = patternAt(patternRow, pattern);
    progress = 0;
    fromLeft = true;
    status = words.cleared;
    updateControls();
    wake();
  });
  $('preview').addEventListener('click', () => {
    if (preview) takeControl(false);
    else if (reduced.matches) {
      updateZoom(100);
      commit(true);
    } else {
      preview = true;
      status = null;
      if (magnification !== 100) zoomTour = 0;
    }
    updateControls();
    wake();
  });
  liftButtons.forEach((button, i) => button.addEventListener('click', () => {
    takeControl();
    pattern = null;
    lifted[i] = !lifted[i];
    status = words.custom;
    updateControls();
    wake();
  }));
  patternButtons.forEach(button => button.addEventListener('click', () => {
    takeControl();
    pattern = button.dataset.pattern;
    patternRow = 0;
    lifted = patternAt(patternRow, pattern);
    status = null;
    updateControls();
    wake();
  }));

  function moveShuttle(event) {
    const rect = canvas.getBoundingClientRect();
    const edge = rect.width * .12 - 14 * Math.min(1, rect.width / 430);
    const x = clamp((event.clientX - rect.left - edge) / (rect.width - 2 * edge), 0, 1);
    progress = fromLeft ? x : 1 - x;
    status = null;
    updateControls();
    wake();
  }

  canvas.addEventListener('pointerdown', event => {
    if (magnification < 69 || !event.isPrimary || event.button !== 0) return;
    takeControl();
    canvas.setPointerCapture(event.pointerId);
    moveShuttle(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (canvas.hasPointerCapture(event.pointerId)) moveShuttle(event);
  });

  new ResizeObserver(resize).observe(loom);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    previous = 0;
    if (!visible && transit?.announce) {
      transit = null;
      commit(true);
      draw();
    }
    if (visible) wake();
  }).observe(loom);
  document.addEventListener('visibilitychange', () => {
    previous = 0;
    if (!document.hidden) wake();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      const finishPass = transit?.announce;
      takeControl(false);
      if (finishPass) commit(true);
    } else updateControls();
    wake();
  });

  let stage = 0;
  let plateZoom = false;
  const stageButtons = all('[data-stage]');
  function renderPlate() {
    const item = stages[stage];
    const art = $('printArt');
    const img = $('printImage');
    const marker = $('printMarker');
    const path = 'ming-qing-silk-workshop/' + item.image;
    if (img.getAttribute('src') !== path) img.src = path;
    img.alt = Lab.L(item.alt);
    const [x, y] = item.point;
    const scale = 2.2;
    art.style.setProperty('--point-x', x * 100 + '%');
    art.style.setProperty('--point-y', y * 100 + '%');
    art.style.setProperty('--zoom-x', clamp(.5 - scale * x, 1 - scale, 0) * 100 + '%');
    art.style.setProperty('--zoom-y', clamp(.5 - scale * y, 1 - scale, 0) * 100 + '%');
    const markerLabel = Lab.L(plateZoom ? words.showPlate : item.zoomIn);
    marker.setAttribute('aria-label', markerLabel);
    markText(marker, markerLabel);
    marker.firstElementChild.textContent = plateZoom ? '−' : '+';
    art.classList.toggle('is-zoomed', plateZoom);
    pressed(marker, plateZoom);
    pressed($('zoomClue'), plateZoom);
    stageButtons.forEach((button, i) => pressed(button, i === stage));
    localText('printTitle', item.title);
    localText('printCaption', item.caption);
    localText('toolClue', item.tool);
    localText('printDetail', item.detail);
    localText('printSource', words.plateSource);
    localText('printLocator', item.locator);
    localText('zoomClue', plateZoom ? words.showPlate : words.showTool);
  }

  stageButtons.forEach((button, index) => button.addEventListener('click', () => {
    stage = index;
    plateZoom = false;
    renderPlate();
  }));
  [$('zoomClue'), $('printMarker')].forEach(button => button.addEventListener('click', () => {
    plateZoom = !plateZoom;
    renderPlate();
  }));
  const edgeZoom = $('edgeZoom');
  function updateEdgeZoom() {
    const level = Number(edgeZoom.value);
    $('objectImage').style.setProperty('--edge-scale', level);
    $('edgeZoomValue').textContent = level.toFixed(1) + '×';
    edgeZoom.setAttribute('aria-valuetext', Lab.lang === 'zh' ? level.toFixed(1) + ' 倍' : level.toFixed(1) + ' times');
  }
  edgeZoom.addEventListener('input', updateEdgeZoom);

  const pinned = new Set();
  all('[data-field]').forEach(button => button.addEventListener('click', () => {
    const field = button.dataset.field;
    if (pinned.has(field)) pinned.delete(field);
    else pinned.add(field);
    pressed(button, pinned.has(field));
    document.querySelector('[data-fact="' + field + '"]').hidden = !pinned.has(field);
    $('emptyLabel').hidden = pinned.size !== 0;
  }));

  const staticSelector = 'main :is([data-zh],[data-zh-html]), .silk-header :is([data-zh],[data-zh-html])';
  function textOnly(element) {
    const copy = element.cloneNode(true);
    copy.querySelectorAll('rt,rp,[data-noread],[aria-hidden="true"]').forEach(node => node.remove());
    if (element.classList.contains('field')) {
      return Array.from(copy.children, child => child.textContent.trim()).join('. ');
    }
    return copy.textContent.replace(/\s+/g, ' ').trim();
  }

  const clips = (text, lang) => Lab.paragraphClips(text, lang);
  function markText(node, text) {
    if (!text) {
      delete node.dataset.readPara;
      return;
    }
    const value = JSON.stringify(clips(text, Lab.lang));
    if (node.dataset.readPara !== value) node.dataset.readPara = value;
  }

  function applyLocale() {
    $('patternPicks').setAttribute('aria-label', Lab.L(words.patternGroup));
    $('fieldPicks').setAttribute('aria-label', Lab.L(words.catalogGroup));
    $('objectImage').alt = Lab.L(words.photoAlt);
    $('loomPhoto').alt = Lab.L(words.photoAlt);
    canvas.setAttribute('aria-label', Lab.L(words.loomAlt));
    liftButtons.forEach((button, i) => {
      const label = Lab.L(warpGroups[i]);
      button.setAttribute('aria-label', label);
      markText(button, label);
    });
    all(staticSelector + ', .field, .range-head').forEach(node => markText(node, textOnly(node)));
    updateViewLabel();
    updateControls();
    updateEdgeZoom();
    renderPlate();
    const navLabels = [
      ['.lab-theme', Lab.L(Lab.UI.theme)],
      ['.lab-voice', Lab.lang === 'zh' ? '朗读声音' : 'Read-aloud voice']
    ];
    navLabels.forEach(([selector, label]) => {
      const button = document.querySelector(selector);
      if (button) {
        button.title = label;
        button.setAttribute('aria-label', label);
      }
    });
    document.querySelector('.lab-nav .home')?.setAttribute('aria-label', Lab.L(Lab.UI.home));
    const standard = document.querySelector('.lab-footer > p');
    if (standard) standard.textContent = Lab.lang === 'zh'
      ? '对应教材 · 统编《中国历史》七年级下册'
      : 'Textbook · Grade 7 Chinese History, second semester';
  }

  Lab.ready(() => {
    const crumb = document.querySelector('.lab-nav .crumb');
    if (Lab.topic) {
      crumb?.querySelector('.t')?.setAttribute('aria-current', 'page');
      return;
    }
    const footer = document.querySelector('.lab-footer');
    if (footer) {
      footer.insertAdjacentHTML('afterbegin', `<div class="pn">
        <a class="card prev" href="ming-qing.html" data-lab-link>
          <small data-zh="相关展品">Related lesson</small><b data-zh="明清时期">Ming and Qing</b>
        </a>
        <a class="card next" href="../index.html#china" data-lab-link>
          <small data-zh="全部主题">All topics</small><b data-zh="中国历史">Chinese History</b>
        </a>
      </div>`);
      Lab.translate(footer);
    }
    if (!crumb) return;
    const current = document.createElement('span');
    current.className = 't';
    current.setAttribute('aria-current', 'page');
    crumb.appendChild(current);
    Lab.onLang(() => {
      const title = Lab.L(words.lessonTitle);
      current.textContent = '/ ' + title;
      document.title = title + ' · ' + Lab.L(Lab.UI.home);
    });
  });

  const clipRows = (values, lang) => values.flatMap(text => text ? clips(text, lang).map(clip => [clip, lang]) : []);
  Lab.readAll(() => {
    const lang = Lab.lang;
    const staticText = all(staticSelector).map(textOnly);
    const stageText = stages.flatMap(item => Object.entries(item).filter(([key]) => key !== 'image' && key !== 'point').map(([, value]) => Lab.L(value)));
    const fieldText = all('.field').map(textOnly);
    const nav = all('section[data-nav]').map(section => lang === 'zh' ? section.dataset.navZh : section.dataset.nav);
    const footer = all('.lab-footer [data-zh], .lab-footer > p').map(textOnly);
    return clipRows([...staticText, ...stageText, ...Object.values(words).map(Lab.L), ...warpGroups.map(Lab.L), ...fieldText, ...nav, ...footer], lang);
  });

  const quiz = $('silkQuiz');
  Lab.quiz(quiz, questions, {count: questions.length});
  const feedback = quiz.querySelector('.feedback');
  const next = quiz.querySelector('.qnext');
  const question = quiz.querySelector('.qtext');
  feedback.setAttribute('role', 'status');
  question.tabIndex = -1;
  const quizSpeech = text => text.replace(/[✅❌▶↺]/gu, '').trim();
  function markQuiz() {
    markText(feedback, quizSpeech(feedback.textContent));
    markText(next, quizSpeech(next.textContent));
  }
  quiz.addEventListener('click', event => {
    if (event.target === next) question.focus();
    else if (event.detail === 0 && event.target.closest('.opt')) next.focus();
    markQuiz();
  });
  Lab.onLang(markQuiz);
  if (Lab.collectAll) {
    Lab.registerPool(['en', 'zh'].flatMap(lang => {
      const {right, wrong, nextQ, again} = Lab.UI;
      return clipRows(questions.flatMap(item => [
        item.q[lang], ...item.options.map(option => option[lang]), item.explain[lang],
        quizSpeech(wrong[lang] + item.options[item.answer][lang])
      ]).concat([right, nextQ, again].map(label => quizSpeech(label[lang]))), lang);
    }));
  }
  Lab.onLang(applyLocale);

  updateZoom(0);
  resize();
  wake();
})();
