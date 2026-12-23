(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const t = (en, zh) => ({en, zh});
  const l = Lab.L;
  const put = (el, text) => {
    if (el.dataset.bridgeText !== text) {
      el.dataset.bridgeText = text;
      el.textContent = text;
    }
  };
  const say = (id, pair) => put($(id), l(pair));
  const focus = el => el.focus();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const span = (x, y, scale = 1) => `translate(${x} ${y}) scale(${scale})`;
  const line = ([x1, y1], [x2, y2], stroke, width, dash = '') => (
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`
  );
  const circle = ([x, y], radius, fill, stroke = 'none') => (
    `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`
  );
  const truss = BridgeTruss;
  const partNames = [
    t('Left road deck', '左段桥面'), t('Middle road deck', '中段桥面'), t('Right road deck', '右段桥面'),
    t('Upper left bar', '左上横杆'), t('Upper right bar', '右上横杆'),
    t('Far left diagonal', '最左斜杆'), t('Left inner diagonal', '左内斜杆'),
    t('Center-left diagonal', '中左斜杆'), t('Center-right diagonal', '中右斜杆'),
    t('Right inner diagonal', '右内斜杆'), t('Far right diagonal', '最右斜杆')
  ];
  const materialNames = {
    wood: t('Wood · 1 coin', '木杆 · 1 金币'), steel: t('Steel · 3 coins', '钢杆 · 3 金币'), none: t('Empty · 0 coins', '空位 · 0 金币')
  };
  const missions = [{weight: 18, budget: 18}, {weight: 27, budget: 22}];
  const starter = () => truss.edges.map((_, i) => i < 3 ? 'deck' : 'wood');
  const startX = -.46;
  const builder = {materials: starter(), mission: 0, phase: 'idle', message: null, run: null, position: startX, focus: null, attempts: [], raf: 0};
  const builderText = {
    testing: t('Watch the bars as the truck crosses.', '卡车开动了，盯住杆件！'),
    ready: t('The truck is ready to roll.', '小车准备出发了。'),
    changed: t('Design updated. Try the same truck.', '桥改好了，再试试同一辆车。'),
    upgraded: t('Steel is in place. Send the same truck again.', '钢杆换好了。再开同一辆车试试。'),
    budget: t('You’ve spent too many coins. Try wood where the bars do less work.', '金币花超了。试试在受力较小的位置用木杆。'),
    deck: t('The truck needs a road. Lay the road deck and try again.', '卡车需要路面。铺上桥面，再试一次。'),
    unstable: t('The frame can wobble. Fill the missing bar slots to complete the triangles.', '框架会晃动。把缺的杆补上，拼出完整的三角形。'),
    pass: t('★ Delivery complete! The bridge held within budget.', '★ 送达成功！桥撑住了，费用也没有超出预算。'),
    peak: t('The marked bar came closest to giving way here.', '这一刻，标出的杆最接近承载上限。'),
    squeeze: t('Look at the bend. The marked bar buckled under a squeeze.', '看那道弯。标出的杆被压弯了。'),
    pull: t('Look at the gap. A pull snapped the marked bar.', '看那道缝。标出的杆被拉断了。'),
    repair: t('Swap in steel', '换上钢杆'),
    inspect: t('See the toughest spot', '看哪里最吃力'),
    end: t('Back to the finish', '回到终点'),
    deckPull: t('Look at the gap. The road deck reached its pull limit. Try the lighter truck.', '看那道缝。桥面承受的拉力到了上限。试试轻一点的车。'),
    placeDeck: t('Lay the road deck', '铺上桥面'), removeDeck: t('Lift the road deck', '拆下桥面'),
    delivered: t('Delivered', '已送达'), stopped: t('Bar failure', '杆件失效')
  };
  const weightText = weight => t(`${weight} N`, `${weight} 牛`);
  const costText = (cost, budget) => t(`${cost} / ${budget} coins`, `${cost} / ${budget} 金币`);
  const percentText = percent => t(`${percent}% of limit`, `达到上限的 ${percent}%`);
  const travelText = percent => t(percent + "%", percent + "%");
  const pushText = percent => t(`${percent}% of max`, `最大推力的 ${percent}%`);
  const getCost = () => builder.materials.reduce((sum, material) => sum + (truss.parts[material]?.cost || 0), 0);
  const currentMission = () => missions[builder.mission];
  const editButtons = [];
  const svgNS = 'http://www.w3.org/2000/svg';
  const createShape = (tag, parent) => parent.appendChild(document.createElementNS(svgNS, tag));
  const setAttrs = (el, attrs) => Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
  const bridgePaths = [], bridgeJoints = [];
  const baseX = 92, stepX = 98.67, baseY = 167;
  const repairIndex = () => {
    const index = builder.run?.peak?.bar;
    return builder.phase === 'broke' && builder.materials[index] === 'wood' ? index : null;
  };

  function drawBridge() {
    const run = builder.run;
    const settled = run?.sample?.(builder.position);
    const snapped = run?.kind === 'break' && builder.position === run.end ? run.peak.bar : -1;
    const points = truss.nodes.map(([x, y], i) => [
      baseX + x * stepX + (settled?.movement[2 * i] || 0) * 245,
      baseY - y * stepX - (settled?.movement[2 * i + 1] || 0) * 245
    ]);
    const active = new Set();
    truss.edges.forEach(([a, b], i) => {
      const material = builder.materials[i], from = points[a], to = points[b];
      const force = settled?.forces[i] || 0;
      const empty = material === 'none';
      if (!empty) { active.add(a); active.add(b); }
      const core = material === 'wood' ? '#e5b67f' : material === 'steel' ? '#c6dce0' : '#ece7cc';
      const color = empty ? '#b3c4bc' : force < -.45 ? '#9edeff' : force > .45 ? '#ff9ea6' : core;
      const dash = empty ? '3 8' : force < -.45 ? '8 5' : force > .45 ? '1 5' : 'none';
      const width = empty ? 2 : (material === 'deck' ? 7 : 5) + Math.min(3, Math.abs(force) / 8);
      let d = `M${from.join(' ')}L${to.join(' ')}`;
      const [outline, bar] = bridgePaths[i];
      const marked = builder.focus === i || snapped === i;
      if (snapped === i) {
        const mid = from.map((value, j) => (value + to[j]) / 2);
        if (force < 0) {
          const dx = to[0] - from[0], dy = to[1] - from[1], scale = 34 / Math.hypot(dx, dy);
          d = `M${from.join(' ')}Q${mid[0] + dy * scale} ${mid[1] - dx * scale} ${to.join(' ')}`;
        } else {
          const left = from.map((value, j) => value * .2 + mid[j] * .8);
          const right = to.map((value, j) => value * .2 + mid[j] * .8);
          d = `M${from.join(' ')}L${left.join(' ')}M${right.join(' ')}L${to.join(' ')}`;
        }
      }
      setAttrs(outline, {d, stroke: marked ? '#fff0ab' : '#163844', 'stroke-width': empty && !marked ? 0 : width + (marked ? 6 : 4)});
      setAttrs(bar, {d, stroke: color, 'stroke-width': width, 'stroke-dasharray': dash});
    });
    points.forEach(([cx, cy], i) => setAttrs(bridgeJoints[i], {cx, cy, r: active.has(i) ? 4 : 2.4}));
    const p = Math.max(0, Math.min(3, builder.position));
    const j = Math.min(2, Math.floor(p));
    const y = points[j][1] + (points[j + 1][1] - points[j][1]) * (p - j);
    const tilt = snapped >= 0 ? 12 : 0;
    $('bridge-truck').setAttribute('transform', `${span(baseX + stepX * builder.position, y)} rotate(${tilt})`);
    $('bridge-truck').classList.toggle('heavy', builder.mission === 1);
  }

  function renderBuilder() {
    const {phase, run} = builder;
    const repair = repairIndex() !== null;
    $('bridge-travel').disabled = !run?.sample;
    $('bridge-repair').hidden = !repair;
    say('bridge-repair', builderText.repair);
    $('bridge-peak').hidden = phase !== 'passed';
    const inspecting = phase === 'passed' && builder.position === run.peak.x;
    $('bridge-peak').setAttribute('aria-pressed', inspecting);
    say('bridge-peak', inspecting ? builderText.end : builderText.inspect);
    const {weight, budget} = currentMission();
    const cost = getCost();
    say('bridge-cost', costText(cost, budget));
    say('bridge-load', weightText(weight));
    $('bridge-cost').classList.toggle('over', cost > budget);
    say('bridge-status', builder.message);
    const named = phase === 'broke' || inspecting;
    $('bridge-affected').hidden = !named;
    say('bridge-bar-name', named ? partNames[run.peak.bar] : null);
    const deckOn = builder.materials[0] === 'deck';
    say('bridge-deck', deckOn ? builderText.removeDeck : builderText.placeDeck);
    editButtons.forEach((button, index) => {
      const i = index + 3, material = builder.materials[i];
      put(button.firstElementChild, l(partNames[i]));
      put(button.lastElementChild, l(materialNames[material]));
      button.dataset.material = material;
      button.classList.toggle('is-hot', phase === 'broke' && run.peak.bar === i);
    });
    all('[data-mission]').forEach(button => {
      button.setAttribute('aria-pressed', Number(button.dataset.mission) === builder.mission);
    });
    updateTravel();
    drawBridge();
  }

  function renderAttempts() {
    $('bridge-log').hidden = !builder.attempts.length;
    $('bridge-attempts').replaceChildren(...builder.attempts.map(attempt => {
      const li = document.createElement('li');
      const {cost, budget, weight, peak, kind} = attempt;
      const result = kind === 'pass' ? builderText.delivered : builderText.stopped;
      const load = percentText(Math.round(peak.ratio * 100));
      [result, costText(cost, budget), weightText(weight), partNames[peak.bar], load].forEach(pair => {
        const item = document.createElement('span');
        item.textContent = l(pair);
        li.append(item);
      });
      return li;
    }));
  }

  function updateTravel() {
    const end = builder.run?.end ?? startX;
    const percent = end === startX ? 0 : Math.round(100 * (builder.position - startX) / (end - startX));
    $('bridge-travel').value = percent;
    say('bridge-travel-value', travelText(percent));
  }

  function updateDesign(message = builderText.changed, position = builder.position) {
    cancelAnimationFrame(builder.raf);
    const {weight, budget} = currentMission();
    const run = truss.analyze(builder.materials, weight);
    Object.assign(builder, {
      phase: 'idle', run, position: Math.min(position, run.end ?? startX),
      message: getCost() > budget ? builderText.budget : (run.sample ? message : builderText[run.kind]),
      focus: null
    });
    renderBuilder();
  }

  function failureMessage(run) {
    if (run.peak.force < 0) return builderText.squeeze;
    return run.peak.bar < 3 ? builderText.deckPull : builderText.pull;
  }

  function finishBridge(record) {
    const {run} = builder;
    const broken = run.kind === 'break';
    const {weight, budget} = currentMission();
    const cost = getCost();
    const withinBudget = cost <= budget;
    Object.assign(builder, {
      position: run.end, phase: broken ? 'broke' : withinBudget ? 'passed' : 'idle',
      message: broken ? failureMessage(run) : withinBudget ? builderText.pass : builderText.budget
    });
    if (record && withinBudget) {
      builder.attempts = [{cost, budget, weight, peak: run.peak, kind: run.kind}, ...builder.attempts].slice(0, 3);
      renderAttempts();
    }
    renderBuilder();
  }

  function testBridge({demo = false} = {}) {
    updateDesign(builderText.testing, startX);
    const {run} = builder;
    if (!run.sample || getCost() > currentMission().budget) return;
    builder.phase = 'running';
    builder.record = !demo;
    if (reduceMotion.matches) { finishBridge(builder.record); return; }
    const start = performance.now();
    const duration = demo ? 2250 : 900 + (run.end - startX) * 420;
    function frame(now) {
      const progress = Math.min(1, (now - start) / duration);
      const travel = progress * (2 - progress);
      builder.position = startX + travel * (run.end - startX);
      if (progress === 1) { finishBridge(builder.record); return; }
      updateTravel();
      drawBridge();
      builder.raf = requestAnimationFrame(frame);
    }
    builder.raf = requestAnimationFrame(frame);
  }

  function setupBuilder() {
    truss.edges.forEach(() => {
      bridgePaths.push([createShape('path', $('bridge-members')), createShape('path', $('bridge-members'))]);
    });
    truss.nodes.forEach(() => {
      const joint = createShape('circle', $('bridge-joints'));
      setAttrs(joint, {fill: '#faf1d4', stroke: '#264352', 'stroke-width': 1.5});
      bridgeJoints.push(joint);
    });
    const opening = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      opening.disconnect();
      testBridge({demo: true});
    });
    opening.observe(document.querySelector('.bridge-scene'));

    $('bridge-travel').oninput = event => {
      opening.disconnect();
      cancelAnimationFrame(builder.raf);
      const {run} = builder;
      const fraction = Number(event.target.value) / 100;
      if (fraction === 1 && run.kind === 'break') { finishBridge(false); return; }
      Object.assign(builder, {
        phase: 'idle', position: startX + fraction * (run.end - startX),
        message: getCost() > currentMission().budget ? builderText.budget : builderText.ready
      });
      renderBuilder();
    };
    $('bridge-repair').onclick = () => {
      const i = repairIndex();
      if (i === null) return;
      builder.materials[i] = 'steel';
      updateDesign(builderText.upgraded, startX);
      builder.focus = i;
      drawBridge();
      focus($('bridge-run'));
    };
    partNames.slice(3).forEach((_, index) => {
      const i = index + 3;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'bridge-btn bridge-part';
      button.append(document.createElement('span'), document.createElement('small'));
      button.addEventListener('focus', () => { builder.focus = i; drawBridge(); });
      button.addEventListener('blur', () => { builder.focus = null; drawBridge(); });
      button.addEventListener('pointerenter', () => { builder.focus = i; drawBridge(); });
      button.addEventListener('pointerleave', () => { builder.focus = document.activeElement === button ? i : null; drawBridge(); });
      button.onclick = () => {
        const next = {wood: 'steel', steel: 'none', none: 'wood'};
        builder.materials[i] = next[builder.materials[i]];
        opening.disconnect();
        updateDesign();
        builder.focus = i;
        drawBridge();
      };
      $('bridge-parts').append(button);
      editButtons.push(button);
    });
    $('bridge-run').onclick = () => { opening.disconnect(); testBridge(); };
    $('bridge-editor-run').onclick = $('bridge-run').onclick;
    $('bridge-peak').onclick = () => {
      const parked = builder.position === builder.run.end;
      builder.position = parked ? builder.run.peak.x : builder.run.end;
      builder.message = parked ? builderText.peak : builderText.pass;
      builder.focus = parked ? builder.run.peak.bar : null;
      renderBuilder();
    };
    $('bridge-deck').onclick = () => {
      opening.disconnect();
      builder.materials.fill(builder.materials[0] === 'deck' ? 'none' : 'deck', 0, 3);
      updateDesign();
    };
    $('bridge-reset').onclick = () => {
      opening.disconnect();
      Object.assign(builder, {materials: starter(), mission: 0, attempts: []});
      renderAttempts();
      updateDesign(builderText.ready, startX);
    };
    all('[data-mission]').forEach(button => button.onclick = () => {
      opening.disconnect();
      builder.mission = Number(button.dataset.mission);
      updateDesign();
    });
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches && builder.phase === 'running') {
        cancelAnimationFrame(builder.raf);
        finishBridge(builder.record);
      }
    });
    updateDesign(builderText.ready, startX);
  }

  const frames = {braced: false, push: 65, lean: 65, raf: 0};
  const frameText = {
    leaning: t('The hinged square leans. The triangle holds its shape.', '正方形的接头一转，框架就歪了。三角形保持原样。'),
    braced: t('The brace links opposite corners. Both frames hold their shape.', '斜撑连起对角。两个框架都保持原样。'),
    ready: t('Slide right to push both frames.', '把滑块向右拖，同时推两个框架。'),
    remove: t('Remove the brace', '拆下斜撑'), add: t('Add a diagonal brace', '加一根斜撑')
  };

  function drawFrames() {
    const angle = frames.lean / 100 * .59;
    const dx = Math.sin(angle) * 64, dy = (1 - Math.cos(angle)) * 64;
    for (const square of [true, false]) {
      const points = square ? [[48, 121], [112, 121], [112 + dx, 57 + dy], [48 + dx, 57 + dy]] : [[48, 121], [112, 121], [80, 65.57]];
      let html = '<path d="M22 136h136" stroke="#81a498" stroke-width="2" stroke-linecap="round"/>';
      if (square && dx > 0) html += '<path d="M48 121V57h64v64" fill="none" stroke="#4a776b" stroke-opacity=".65" stroke-width="2" stroke-dasharray="4 4"/>';
      html += `<polygon points="${points.map(point => point.join(',')).join(' ')}" fill="var(--bridge-panel)" stroke="var(--bridge-teal)" stroke-width="7" stroke-linejoin="round"/>`;
      if (square && frames.braced) html += line(points[0], points[2], '#bb7536', 6);
      html += points.map(point => circle(point, 4.6, '#f8e7b7', '#28594f')).join('');
      if (frames.push > 0) {
        const tip = (square ? points[3][0] : 80) - 6, y = square ? points[3][1] - 7 : 58;
        const tail = tip - (12 + frames.push * .24);
        html += `<path d="M${Math.max(4, tail)} ${y}H${tip}m-7-5 7 5-7 5" fill="none" stroke="var(--bridge-gold)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      $(square ? 'square-picture' : 'triangle-picture').innerHTML = html;
    }
  }

  function renderFrames() {
    $('frame-brace').setAttribute('aria-pressed', frames.braced);
    say('frame-brace', frames.braced ? frameText.remove : frameText.add);
    say('frame-value', pushText(frames.push));
    $('frame-push').setAttribute('aria-valuetext', l(pushText(frames.push)));
    $('frame-push').value = frames.push;
    say('frame-status', frames.push === 0 ? frameText.ready : frames.braced ? frameText.braced : frameText.leaning);
    drawFrames();
  }

  function setPush(amount, animate = false) {
    cancelAnimationFrame(frames.raf);
    const from = frames.lean;
    const to = frames.braced ? 0 : amount;
    frames.push = amount;
    if (!animate || reduceMotion.matches) {
      frames.lean = to;
      renderFrames();
      return;
    }
    renderFrames();
    const start = performance.now();
    function step(now) {
      const p = Math.min(1, (now - start) / 260);
      frames.lean = from + (to - from) * (1 - (1 - p) ** 3);
      drawFrames();
      if (p < 1) frames.raf = requestAnimationFrame(step);
    }
    frames.raf = requestAnimationFrame(step);
  }

  function setupFrames() {
    $('frame-push').oninput = e => setPush(Number(e.target.value));
    $('frame-brace').onclick = () => {
      frames.braced = !frames.braced;
      setPush(frames.push, true);
    };
    $('frame-reset').onclick = () => {
      frames.braced = false;
      setPush(0);
    };
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) setPush(frames.push);
    });
  }

  const arch = {step: 3, open: false};
  const archStages = [
    t('0 / 3 · Frame', '0 / 3 · 木支架'),
    t('1 / 3 · Base stones', '1 / 3 · 拱脚'),
    t('2 / 3 · Wedges', '2 / 3 · 拱石'),
    t('3 / 3 · Keystone', '3 / 3 · 拱顶石')
  ];
  const archText = {
    frame: t('The dashed wooden frame will support the stones as you build.', '虚线画出木支架。搭建时，它会托住石块。'),
    supported: t('The first stones rest against the end supports.', '第一组拱石靠在两端的桥台上。'),
    wedges: t('The wedge-shaped stones leave one gap at the top.', '楔形拱石在拱顶留出一个缺口。'),
    lock: t('The keystone closes the arch. The stones push against one another.', '拱顶石让石拱合拢。拱石互相挤压。'),
    water: t('Floodwater can pass through the four small openings.', '洪水能从四个小拱孔通过。'),
    open: t('Open flood channels', '打开小拱孔'), close: t('Close flood channels', '合上小拱孔')
  };

  const archPoint = (angle, r) => [210 + Math.sin(angle) * r, 221 - Math.cos(angle) * r];
  const pointString = point => point.map(v => v.toFixed(2)).join(' ');
  const archSteps = [[0, 1, 7, 8], [2, 3, 5, 6], [4]];

  function drawArch(newStones = []) {
    let html = '<rect width="420" height="212" fill="#e3eee2"/><path d="M0 163Q103 183 213 167t207 2v43H0Z" fill="#9cc7be"/><path d="M113 190h36m75 10h63m17-16h18" fill="none" stroke="#e7f1e4" stroke-linecap="round" stroke-width="2"/>';
    html += '<path d="M0 139h61l33 23-22 50H0Zm420 0h-61l-33 23 22 50h72Z" fill="#557c69"/><path d="M42 137h44v41H42Zm292 0h44v41h-44Z" fill="#9b7759" stroke="#6f5546" stroke-width="2"/><path d="M42 150h44m-44 14h44m248-14h44m-44 14h44" stroke="#735c4d" stroke-width="1.5"/>';
    if (arch.step < 3) {
      html += '<path d="M83 148Q210-9 337 148M119 112v72m45-99v99m46-115v115m46-99v99m45-72v72m-192 0h202" fill="none" stroke="#805a42" stroke-width="3" stroke-dasharray="5 5" opacity=".63"/>';
    }
    if (arch.step === 3) {
      const holes = 'M79 151V103a11 11 0 0 1 22 0v48ZM110 122V83a12 12 0 0 1 24 0v39ZM286 122V83a12 12 0 0 1 24 0v39ZM319 151V103a11 11 0 0 1 22 0v48Z';
      const clip = 'M65 50H355V152H340Q210-34 80 152H65Z';
      html += `<defs><clipPath id="arch-shoulder"><path d="${clip}"/></clipPath><clipPath id="arch-holes"><path d="${holes}"/></clipPath></defs>`;
      if (arch.open) {
        html += '<g clip-path="url(#arch-shoulder)"><g clip-path="url(#arch-holes)"><path d="M64 85q45-10 97 0t102 0 98 1v76H64Z" fill="#4b8f92"/><path class="arch-ripple" d="M67 89q31-7 65 0t65 0 65 0 65 0 54 0" fill="none" stroke="#f3fcf2" stroke-width="3" stroke-dasharray="8 6"/></g></g>';
      }
      html += `<path d="M66 50H354V154H66Z ${arch.open ? holes : ''}" fill-rule="evenodd" fill="#b59971" stroke="#7c614b" stroke-width="2" clip-path="url(#arch-shoulder)"/><path d="M66 50H354" stroke="#735848" stroke-width="5" stroke-linecap="round"/>`;
    }
    const shown = archSteps.slice(0, arch.step).flat();
    for (let i = 0; i < 9; i++) {
      const a = -1.16 + i * 2.32 / 9, b = -1.16 + (i + 1) * 2.32 / 9;
      const coords = [archPoint(a, 139), archPoint(b, 139), archPoint(b, 161), archPoint(a, 161)];
      const stone = shown.includes(i), color = i === 4 ? '#e7a95d' : i % 2 ? '#c8a67d' : '#d9bc94';
      html += `<polygon points="${coords.map(pointString).join(' ')}" fill="${stone ? color : 'none'}" stroke="${stone ? '#6b5747' : '#698879'}" stroke-width="${stone ? 2 : 1.1}" ${stone ? '' : 'stroke-dasharray="4 4" opacity=".6"'} ${newStones.includes(i) ? 'class="arch-new"' : ''}/>`;
    }
    if (arch.step === 3) {
      html += '<defs><marker id="arch-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.8" markerHeight="4.8" orient="auto-start-reverse"><path d="m0 0 10 5-10 5Z" fill="#154e79"/></marker></defs><path d="M210 19v34" stroke="#854623" stroke-width="4" stroke-linecap="round"/><path d="m204 48 6 8 6-8" fill="none" stroke="#854623" stroke-width="4" stroke-linejoin="round"/><path d="M207 70Q132 69 98 119L64 153M213 70q75-1 109 49l34 34" fill="none" stroke="#154e79" stroke-width="3.6" stroke-dasharray="6 4" stroke-linecap="round" marker-end="url(#arch-tip)"/>';
    }
    $('arch-picture').innerHTML = html;
  }

  function renderArch(newStones) {
    const complete = arch.step === 3;
    const stage = archStages[arch.step];
    $('arch-stage').value = arch.step;
    $('arch-stage').setAttribute('aria-valuetext', l(stage));
    say('arch-stage-value', stage);
    $('arch-open').disabled = !complete;
    $('arch-open').setAttribute('aria-pressed', arch.open);
    say('arch-open', arch.open ? archText.close : archText.open);
    const messages = [archText.frame, archText.supported, archText.wedges, arch.open ? archText.water : archText.lock];
    say('arch-status', messages[arch.step]);
    drawArch(newStones);
  }

  function setupArch() {
    $('arch-stage').oninput = event => {
      const step = Number(event.target.value);
      const newStones = step > arch.step ? archSteps.slice(arch.step, step).flat() : [];
      Object.assign(arch, {step, open: step === 3 && arch.open});
      renderArch(newStones);
    };
    $('arch-reset').onclick = () => {
      Object.assign(arch, {step: 0, open: false});
      renderArch();
    };
    $('arch-open').onclick = () => { arch.open = !arch.open; renderArch(); };
  }

  const examples = [
    {
      type: t('Beam', '梁桥'), place: t('Lake Pontchartrain Causeway · Louisiana', '庞恰特雷恩湖堤道 · 路易斯安那州'),
      alt: t('Two roads run toward the horizon. Short piers are visible beneath the road on the left.', '两条路一直伸向天边。左边那条路下能看到一排短桥墩。'),
      image: 'lake.jpg', size: [1280, 533], credit: 'Navin Rajagopalan', license: ['CC BY-SA 2.0', 'by-sa/2.0'],
      file: 'Lake_Pontchartrain_Causeway_2011.jpg',
      why: t("The beam bends between piers. Its top squeezes together and its bottom stretches. The piers carry the load down.", "两座桥墩之间，梁会弯曲。上部受压，下部受拉。桥墩把荷载传向地面。"),
      fact: t("In Louisiana, thousands of short spans carry the Causeway across Lake Pontchartrain. A span is the stretch between supports.", "在路易斯安那州，几千段短跨接成堤道，越过庞恰特雷恩湖。两座支座之间的一段叫一跨。"),
      route: "M97 53Q123 56 150 48V98", stops: [21, 59], stages: [t("Beam", "梁"), t("Pier", "桥墩")],
      draw: '<path d="M45 48Q97 59 150 48Q202 59 255 48M45 57v31M150 57v31M255 57v31" class="trace-base"/><path d="M51 44Q97 53 144 44M156 44Q202 53 249 44" class="trace-push"/><path d="M51 53Q97 63 144 53M156 53Q202 63 249 53" class="trace-pull"/><g class="trace-push"><path d="M45 57v29"/><path d="M150 57v29"/><path d="M255 57v29"/></g>'
    },
    {
      type: t('Arch', '拱桥'), place: t('Zhaozhou Bridge · Hebei', '赵州桥 · 河北'),
      alt: t('A stone bridge with one broad arch and smaller openings beside it.', '石桥中央有一道大拱，两侧有小拱孔。'),
      image: 'arch.jpg', size: [1200, 797], focus: '53%', credit: 'crazlei', license: ['CC BY 2.0', 'by/2.0'],
      file: 'Anji_(Zhaozhou)_Bridge_2011.jpg',
      why: t("The stones squeeze along the curve. The abutments on both banks resist the outward push.", "拱石沿着弧线互相挤压。两岸的桥台挡住向外的推力。"),
      fact: t("Zhaozhou Bridge’s main arch is about 37 meters across. Four smaller arches open more paths for floodwater.", "赵州桥的主拱跨度约 37 米。四个小拱孔给洪水多留了几条通道。"),
      route: "M150 37Q212 45 258 83L267 97", stops: [50, 88], stages: [t("Arch stones", "拱石"), t("Abutment", "桥台")],
      draw: '<path d="M32 39h236M42 83Q150-4 258 83" class="trace-base"/><g class="trace-push"><path d="M148 40Q93 42 45 83"/><path d="M152 40q55 2 103 43"/></g>'
    },
    {
      type: t('Suspension', '悬索桥'), place: t('Golden Gate Bridge · California', '金门大桥 · 加利福尼亚州'),
      alt: t('Red towers carry drooping main cables above the Golden Gate Bridge deck.', '金门大桥的红色桥塔托起桥面上方下垂的主缆。'),
      image: 'gate.jpg', size: [1200, 900], focus: '5%', credit: 'Rich Niewiroski Jr.', license: ['CC BY 2.5', 'by/2.5'],
      file: 'GoldenGateBridge-001.jpg',
      why: t("Hangers carry the deck from a curved main cable. Towers hold the cable up. Anchors at the ends hold it back.", "吊索把桥面挂在弯曲的主缆上。桥塔托住主缆，两端的锚碇拉住主缆。"),
      fact: t("Joseph Strauss led the design team. The towers stand nearly 1,280 meters apart across the Golden Gate Strait.", "约瑟夫·施特劳斯带领团队设计大桥。两座桥塔相隔近 1280 米，跨过金门海峡。"),
      route: "M105 69V44Q91 37 77 20V97", stops: [18, 44], stages: [t("Hanger", "吊索"), t("Main cable to tower", "主缆到桥塔")],
      draw: '<path d="M28 69h244M77 18v65M223 18v65" class="trace-base"/><g class="trace-push"><path d="M77 22v61"/><path d="M223 22v61"/></g><path d="M27 67q29-14 50-47 73 75 146 0 21 33 50 47M105 44v24m31-11v11m28-11v11m31-24v24" class="trace-pull"/>'
    },
    {
      type: t('Cable-stayed', '斜拉桥'), place: t('Jiuzhou Channel Bridge · Hong Kong–Zhuhai–Macao crossing', '港珠澳大桥 · 九洲航道桥'),
      alt: t('Sail-shaped towers rise above the sea, with straight cables fanning down to the road.', '帆形桥塔立在海上，笔直的斜拉索从塔上散开，连到桥面。'),
      image: 'hz.jpg', size: [1200, 800], focus: '49%', zoom: 1.35, credit: '瑞丽江的河水', license: ['CC BY-SA 4.0', 'by-sa/4.0'],
      file: '港珠澳大桥_-_九洲航道桥_-_2026-05-10.jpg',
      why: t("Straight cables called stays pull on the deck and connect directly to the towers. The towers carry the load down.", "笔直的斜拉索一头拉住桥面，一头直接连着桥塔。桥塔把荷载往下传。"),
      fact: t("The main span between the two sail-shaped towers of Jiuzhou Channel Bridge measures 268 meters.", "九洲航道桥的两座帆形桥塔相隔 268 米，这一段就是主跨。"),
      route: "M34 69L99 24V97", stops: [35, 53], stages: [t("Stay", "斜拉索"), t("Tower", "桥塔")],
      draw: '<path d="M28 69h244M99 23v60M201 23v60" class="trace-base"/><g class="trace-push"><path d="M99 24v59"/><path d="M201 24v59"/></g><path d="m34 68 65-44 46 44M61 68l38-36 28 36m28 0 46-44 65 44m-93 0 28-36 38 36" class="trace-pull"/>'
    }
  ];
  const gallery = {index: 0, step: 3};
  const galleryText = {
    photo: t('Photo', '图片'), resized: t('Resized', '已缩放'), source: t('Source', '来源'),
    deck: t('Deck', '桥面'), ground: t('Ground', '地面')
  };
  const galleryStages = item => [galleryText.deck, ...item.stages, galleryText.ground];
  const tabs = [];

  function renderGallery() {
    const item = examples[gallery.index];
    tabs.forEach((tab, index) => {
      put(tab, l(examples[index].type));
      tab.setAttribute('aria-pressed', index === gallery.index);
    });
    const photo = $('gallery-photo');
    photo.alt = l(item.alt);
    const src = `bridges-structures/${item.image}`;
    if (photo.getAttribute('src') !== src) photo.src = src;
    setAttrs(photo, {width: item.size[0], height: item.size[1]});
    photo.style.setProperty('--photo-focus', item.focus ?? '50%');
    photo.style.setProperty('--photo-zoom', item.zoom ?? 1);
    say('gallery-place', item.place);
    const credit = $('gallery-credit');
    const link = (label, url) => Object.assign(document.createElement('a'), {textContent: label, href: url, target: '_blank', rel: 'noopener'});
    credit.replaceChildren(`${l(galleryText.photo)} · ${item.credit} · `,
      link(item.license[0], `https://creativecommons.org/licenses/${item.license[1]}/`),
      ` · ${l(galleryText.resized)} · `,
      link(l(galleryText.source), `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(item.file)}`));
    const trace = $('gallery-trace');
    if (trace.dataset.example !== item.image) {
      trace.dataset.example = item.image;
      trace.innerHTML = '<defs><marker id="trace-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="m0 0 10 5-10 5Z" fill="#a9ddff"/></marker></defs>' + item.draw +
        '<path class="trace-route" pathLength="100" d="' + item.route + '"/><circle class="trace-origin" r="4.5"/>';
      const start = trace.querySelector('.trace-route').getPointAtLength(0);
      setAttrs(trace.querySelector('.trace-origin'), {cx: start.x, cy: start.y});
    }
    say('gallery-result', item.why);
    say('gallery-fact', item.fact);
    renderGalleryPath();
  }

  function renderGalleryPath() {
    const item = examples[gallery.index];
    const stage = galleryStages(item)[gallery.step];
    say('gallery-path-value', stage);
    $('gallery-path').setAttribute('aria-valuetext', l(stage));
    $('gallery-path').value = gallery.step;
    const route = $('gallery-trace').querySelector('.trace-route');
    route.style.strokeDashoffset = 100 - [0, ...item.stops, 100][gallery.step];
    route.style.opacity = gallery.step === 0 ? 0 : 1;
  }

  function setupGallery() {
    examples.forEach((_, index) => {
      const button = Object.assign(document.createElement('button'), {type: 'button', className: 'bridge-btn'});
      button.onclick = () => {
        gallery.index = index;
        renderGallery();
      };
      $('gallery-types').append(button);
      tabs.push(button);
    });
    $('gallery-path').oninput = event => {
      gallery.step = Number(event.target.value);
      renderGalleryPath();
    };
  }

  const quiz = [
    {
      q: t('You pull the ends of a shoelace apart. What force stretches the lace?', '你把鞋带的两端往外拉。鞋带受到什么力？'),
      options: [t('Tension', '拉力'), t('Compression', '压力'), t('Only a twisting force', '只有扭转作用'), t('No force', '没有力')], answer: 0,
      explain: t('Tension pulls a part from both ends.', '两端向外拉，鞋带就受到了拉力。')
    },
    {
      q: t('The wooden top bar bows as the truck rolls in. What happens to the bar?', '卡车刚开上桥，木横杆就弯了。这根杆发生了什么？'),
      options: [t('It stretched from a pull.', '它被拉长了。'), t('It buckled under a squeeze.', '它受压弯曲了。'), t('It spun around.', '它转了一圈。'), t('It grew longer.', '它自己变长了。')], answer: 1,
      explain: t('A thin bar can bow sideways when squeezed. That is called buckling.', '细长的杆受压时可能向旁边弯曲，这叫屈曲。')
    },
    {
      q: t('What does a diagonal brace do to a square with hinged corners?', '给四角能转动的正方形框架加一根斜撑，会怎样？'),
      options: [t('It makes a new hinge.', '它增加了一个活动接头。'), t('It makes the sides shorter.', '它让边变短了。'), t('It makes two rigid triangles.', '它把框架分成两个稳固的三角形。'), t('It makes the corners slide freely.', '它让四个角自由滑动。')], answer: 2,
      explain: t('With fixed bar lengths, a triangle’s angles cannot change.', '三条边的长度固定，三角形的角度就不能改变。')
    },
    {
      q: t('What do an arch’s abutments do?', '拱桥两端的桥台有什么作用？'),
      options: [t('Hold up a main cable.', '托住主缆。'), t('Make every stone lighter.', '让每块石头变轻。'), t('Pull the arch outward.', '把石拱往外拉。'), t('Resist the arch’s outward push.', '挡住石拱向外的推力。')], answer: 3,
      explain: t('The stones push against each other. The abutments stop the ends spreading apart.', '拱石互相挤压。桥台挡住拱脚，防止它们向外分开。')
    },
    {
      q: t('Which clue identifies the Golden Gate as a suspension bridge?', '哪个特征说明金门大桥是悬索桥？'),
      options: [t('Short hangers drop from long main cables.', '短吊索从长长的主缆上垂下来。'), t('A stone arch supports the road.', '一道石拱托住桥面。'), t('Every cable runs straight from deck to tower.', '每根拉索都从桥面直通桥塔。'), t('Short beams rest on rows of piers.', '短梁架在一排排桥墩上。')], answer: 0,
      explain: t('The hangers transfer the deck load to the curved main cables.', '吊索把桥面的荷载传给下垂的主缆。')
    },
    {
      q: t('What do the small arches in Zhaozhou Bridge do?', '赵州桥主拱两侧的小拱有什么作用？'),
      options: [t('Carry long steel cables.', '托住长钢索。'), t('Lighten the bridge and let floodwater pass.', '减轻桥身自重，也让洪水通过。'), t('Block high water.', '挡住涨起来的洪水。'), t('Add weight to the shoulders.', '给拱肩增加重量。')], answer: 1,
      explain: t('The open shoulders use less stone and give floodwater extra openings.', '敞开的拱肩少用石料，也给洪水多留了几条通道。')
    },
    {
      q: t('What makes the Jiuzhou Channel Bridge cable-stayed?', '九洲航道桥为什么属于斜拉桥？'),
      options: [t('Its deck rests on one giant stone arch.', '桥面架在一道大石拱上。'), t('Hangers drop from a draped main cable.', '吊索从下垂的主缆上挂下来。'), t('Diagonal cables link its deck directly to towers.', '斜拉索把桥面直接连到桥塔。'), t('Its towers float on the water.', '桥塔浮在水面上。')], answer: 2,
      explain: t('Each straight stay pulls between a tower and the deck.', '每根笔直的斜拉索都在桥塔和桥面之间传递拉力。')
    },
    {
      q: t('One wooden bar fails and coins are tight. What should you try next?', '一根木杆撑不住，金币又有限。下一步该怎么试？'),
      options: [t('Buy steel for every bar.', '把所有杆都换成钢杆。'), t('Remove the road deck.', '拆掉桥面。'), t('Change the truck and material together.', '同时换车、换材料。'), t('Replace that bar and retest with the same truck.', '只换那根杆，再用同一辆车试桥。')], answer: 3,
      explain: t('One change at a time helps show what made the difference.', '一次只改一处，才容易看出是哪一处起了作用。')
    }
  ];

  const listen = t('Read this section aloud', '朗读这一节');
  const stop = t('Stop reading', '停止朗读');
  const jumpLabel = t('More to try', '接着玩');
  const curriculum = t('Forces, pressure, and simple machines', '力、压强和简单机械');
  const readSelectors = 'h1 > span,h2,h3,p,figcaption[data-zh],button:not(.bridge-part),a,summary,output,.bridge-key span,.bridge-meter :is(span,strong),.bridge-part :is(span,small),.bridge-frame-grid b,.bridge-log li span,#bridge-bar-name,.qtext small,.qtext,.explain,.feedback';
  const listening = new Map([
    ['crossing', ['.bridge-hero', '#crossing']], ['frames', ['#frames']], ['arches', ['#arches']], ['gallery', ['#gallery']], ['check', ['#check']]
  ]);
  let reading = null;
  const narratorButtons = [];
  function setNarrator(button) {
    reading = button;
    narratorButtons.forEach(el => put(el, l(reading === el ? stop : listen)));
  }

  const clean = text => text?.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  function readText(el) {
    const copy = el.cloneNode(true);
    all('rt,rp,.py,.lab-hsay,.qtext small', copy).forEach(extra => extra.remove());
    return clean(copy.textContent);
  }

  const quizText = {
    correct: t('You spotted it!', '你答对了！'),
    answer: answer => t(`Look for this clue. ${answer.en}`, `留意这个线索：${answer.zh}`)
  };

  function setupQuiz() {
    const host = $('bridge-quiz');
    Lab.quiz(host, quiz, {count: quiz.length});
    const question = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    const next = host.querySelector('.qnext');
    const live = document.createElement('div');
    live.setAttribute('role', 'status');
    feedback.before(live);
    live.append(feedback, explanation);
    question.tabIndex = -1;

    function encourage() {
      const right = host.querySelector('.opt.right');
      if (!right) return;
      feedback.textContent = host.querySelector('.opt.wrong')
        ? l(quizText.answer(t(readText(right), readText(right))))
        : l(quizText.correct);
      feedback.style.color = 'var(--bridge-teal)';
    }

    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        encourage();
        focus(next);
      } else if (event.target === next) {
        focus(question);
      }
    });
    Lab.onLang(encourage);
  }

  function setupNarration() {
    listening.forEach((selectors, id) => {
      const button = Object.assign(document.createElement('button'), {type: 'button', className: 'bridge-btn bridge-listen'});
      narratorButtons.push(button);
      put(button, l(listen));
      button.onclick = event => {
        if (reading === button) { setNarrator(null); Lab.stopSpeech(); return; }
        const clips = [], liveTexts = new Set();
        for (const selector of selectors) {
          for (const el of all(readSelectors, document.querySelector(selector))) {
            if (el.closest('[hidden],.lab-hsay,.bridge-listen,.lp-credit') || el.style.display === 'none') continue;
            const details = el.closest('details');
            if (details && !details.open && el.tagName !== 'SUMMARY') continue;
            if (el.parentElement.closest('details:not([open])') && el.tagName === 'SUMMARY') continue;
            const text = readText(el);
            if (text && el.closest('[data-read-live]')) liveTexts.add(text);
            if (text && !clips.includes(text)) clips.push(text);
          }
        }
        Lab.stopSpeech();
        setNarrator(button);
        const next = ok => {
          if (reading !== button) return;
          if (ok !== false && clips.length) {
            const text = clips.shift();
            (liveTexts.has(text) ? speakLiveValue : Lab.speak)(text, {onend: next});
          }
          else setNarrator(null);
        };
        next(true);
      };
      $(id).append(button);
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') setNarrator(null);
    });
    const rows = pairs => pairs.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
    Lab.readAll?.(() => {
      const staticText = all('.bridge-hero [data-zh],.bridge-main [data-zh]').filter(el => !el.closest('.lp-credit')).map(el => {
        return t(clean(el.dataset.en ?? el.dataset.enHtml ?? el.textContent), clean(el.dataset.zh ?? el.dataset.zhHtml));
      });
      const quizUI = [Lab.UI.nextQ, Lab.UI.again, quizText.correct];
      for (let i = 0; i <= quiz.length; i++) {
        if (i) quizUI.push(t(Lab.UI.q.en.replace('{n}', i).replace('{t}', quiz.length), Lab.UI.q.zh.replace('{n}', i).replace('{t}', quiz.length)));
        quizUI.push(t(Lab.UI.done.en.replace('{s}', i).replace('{t}', quiz.length), Lab.UI.done.zh.replace('{s}', i).replace('{t}', quiz.length)));
      }
      return rows([...staticText, ...quizUI, listen, stop, jumpLabel, curriculum, ...Object.values(builderText), ...partNames, ...Object.values(materialNames),
        ...missions.map(({weight}) => weightText(weight)),
        ...[95, 97, 100].map(percentText), // Model test results.
        ...Object.values(frameText), ...archStages, ...Object.values(archText),
        ...examples.flatMap(item => [item.type, item.place, item.alt, item.why, item.fact, ...galleryStages(item)])]);
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(quiz.flatMap(item => [item.q, ...item.options, item.explain, quizText.answer(item.options[item.answer])])));
    }
  }

  Lab.ready(() => {
    setupBuilder(); setupFrames(); setupArch(); setupGallery(); setupNarration();
    setupQuiz();
    const render = () => {
      setNarrator(null);
      renderBuilder(); renderAttempts(); renderFrames(); renderArch(); renderGallery();
      document.querySelector('[data-bridge-nav]').setAttribute('aria-label', l(jumpLabel));
      const navLabels = [
        ['.lab-theme', Lab.UI.theme],
        ['.lab-voice', t('Read-aloud voice', '朗读声音')],
        ['.lab-nav .home', Lab.UI.home],
        ['.lab-nav .crumb a', Lab.subject]
      ];
      navLabels.forEach(([selector, pair]) => {
        const el = document.querySelector(selector);
        if (el && pair) setAttrs(el, {'aria-label': l(pair), title: l(pair)});
      });
      const footer = document.querySelector('.lab-footer > p');
      if (footer) put(footer, l(curriculum));
      const locale = Lab.lang === 'zh' ? 'sc' : 'en';
      document.querySelector('[data-flyby]').href = `https://www.hzmb.gov.hk/video/9-${locale}.mp4`;
      document.querySelector('[data-video-center]').href = `https://www.hzmb.gov.hk/${locale}/video-center.html`;
      document.querySelector('[data-project-site]').href = `https://www.hzmb.gov.hk/${locale}/index.html`;
    };
    Lab.onLang(render);
  });
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
