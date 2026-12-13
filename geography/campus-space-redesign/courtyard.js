(() => {
  const { $, $$, L } = Lab;
  const MapArt = window.CourtyardMap;
  const copy = (en, zh) => ({ en, zh });
  const initial = { path: 0, bench: 0, canopy: 0, garden: 0 };
  const pieces = {
    path: {
      name: copy('Path', '步道'),
      pads: [[12, 11], [12, 6]],
      spots: [copy('Stair shortcut', '台阶近路'), copy('North route', '北侧绕行')]
    },
    bench: {
      name: copy('Bench', '长椅'),
      pads: [[7, 3.65], [11, 11], [19, 13], [17, 6]],
      spots: [copy('Northwest lawn', '西北草坪'), copy('Middle of the shortcut', '近路中央'),
        copy('Southeast lawn', '东南草坪'), copy('On the north route', '北侧步道上')]
    },
    canopy: {
      name: copy('Canopy', '遮阳棚'),
      pads: [[7, 4.3], [14, 15], [19, 14.3], [15, 8]],
      spots: [copy('Northwest lawn', '西北草坪'), copy('South lawn', '南侧草坪'),
        copy('Southeast lawn', '东南草坪'), copy('Courtyard center', '庭院中央')]
    },
    garden: {
      name: copy('Rain garden', '雨水花园'),
      pads: [[2.9, 3.45], [13.5, 9], [20, 15.5], [15.9, 14.4]],
      spots: [copy('Upper west lawn', '西侧高处'), copy('Middle slope', '坡面中段'),
        copy('Southeast low point', '东南低处'), copy('Lower slope', '坡脚')]
    }
  };
  const routes = [
    [[0, 11], [24, 11]],
    [[0, 11], [0, 6], [24, 6], [24, 11]]
  ];
  const text = {
    pieces: copy('Map pieces', '地图设施'),
    weather: copy('Weather replay', '切换天气'),
    field: copy('Explore drainage features', '查看两种排水设施'),
    pause: copy('Pause motion', '暂停动画'),
    play: copy('Play motion', '播放动画'),
    compare: copy('View original', '查看原方案'),
    back: copy('Return to draft', '返回新方案'),
    original: copy('Original layout on display.', '地图正在显示原方案。'),
    reset: copy('The draft is back to its original layout.', '当前方案已恢复原样。'),
    unchanged: copy('The draft still matches the original.', '新方案目前与原方案相同。'),
    changeHint: copy('Move a piece to give the ticket a revision to describe.', '先挪动一件设施，让证据单有改动可记录。'),
    dropHint: copy('Drop on a marked spot to move the piece.', '把设施拖到标出的位置再松手。'),
    pinned: copy('★ Ticket pinned for this visit. Keep exploring.', '★ 证据单已保存，本次浏览期间可以随时查看。'),
    readDraft: copy('🔊 Read current ticket', '🔊 朗读当前证据单'),
    readPin: copy('🔊 Read pinned ticket', '🔊 朗读已保存的证据单'),
    stopRead: copy('Stop reading', '停止朗读'),
    curriculum: copy('PEP Grade 7 geography · Improving the school grounds', '人教版七年级地理上册 · 跨学科主题学习：美化校园'),
    shade: copy('Shade', '有阴影'),
    sun: copy('Sun', '有阳光'),
    wet: copy('Overcast', '阴天'),
    routeTitle: copy('Route distance and continuity', '步道距离与连续性'),
    shadeTitle: copy('Bench shade at two times', '两个时刻的长椅遮阴'),
    rainTitle: copy('Runoff reaching the rain garden', '流入雨水花园的水流'),
    rider: copy('A wheelchair user needs a clear, step-free route from the gate to the library.', '使用轮椅的人需要一条从校门通到图书馆、没有台阶也没有障碍物的路。'),
    reader: copy('On sunny days, a student waiting at 15:00 wants a seat in the shade.', '晴天时，下午三点等候的学生想在阴凉处坐一会儿。'),
    gardenTop: copy('Planted dip', '种植洼地'),
    gardenBottom: copy('Soil', '土层'),
    pavingTop: copy('Pavers', '铺路砖'),
    pavingBottom: copy('Stone layer', '碎石层'),
    gardenProfile: copy('From the side, follow runoff into the planted dip. Some of it soaks into the soil.', '从侧面看，径流先汇入种植洼地，再有一部分渗入土中。'),
    pavingProfile: copy('From the side, follow water through a gap between the pavers into the stone layer.', '从侧面看，水穿过砖缝，进入下面的碎石层。'),
    routeCause: copy('Compare the distance with the steps and obstacles along the whole route.', '比较路程长短时，也要检查整条路上的台阶和障碍物。'),
    shadeCause: copy('The bench stays put while the Sun shifts. The afternoon reading matters to the waiting student.', '长椅没动，太阳的位置却变了。对等候的学生来说，下午的记录更有用。'),
    rainCause: copy('The slope guides runoff. A garden can catch the streams that cross its footprint.', '坡向决定水往哪里流。流经花园范围的水才有机会汇入花园。'),
    routeGain: copy('The longer north route provides a clear, step-free trip in this model.', '在模型中，北侧步道虽然更长，却全程畅通、没有台阶。'),
    routeCheck: copy('Trace the whole path. Look for steps and pieces that take up part of the route.', '沿着整条步道看一遍，找出台阶和占用通道的设施。'),
    shadeGain: copy('The new layout shades the seat at 15:00, when the student needs it.', '新方案让长椅在下午三点有阴影，正好是学生等候的时间。'),
    shadeCheck: copy('The seat still gets sun at 15:00. Try a new place for the bench or canopy.', '下午三点，长椅仍晒得到太阳。试着挪动长椅或遮阳棚。'),
    rainGain: copy('More runoff reaches the garden where it crosses more downhill flow lines.', '新位置经过的下坡水流更多，汇进花园的水流也更多。'),
    rainLoss: copy('Fewer streams reach the garden here. Trace the routes that pass it by.', '流进这个位置的水流少了。沿图找找哪些水流绕过了花园。')
  };
  const choices = {
    route: [text.routeTitle, text.routeCause],
    shade: [text.shadeTitle, text.shadeCause],
    rain: [text.rainTitle, text.rainCause]
  };

  function getShadow(hour) {
    const offset = hour - 12;
    return { dx: offset * (offset > 0 ? 5 / 3 : 1.5), dy: -1.3 - Math.abs(offset) * .23, rx: 2.35, ry: 1.49 };
  }

  function inOval(point, center, rx, ry) {
    return ((point[0] - center[0]) / rx) ** 2 + ((point[1] - center[1]) / ry) ** 2 <= 1;
  }

  function shadeAt(bench, canopy, hour) {
    const { dx, dy, rx, ry } = getShadow(hour);
    return inOval(bench, [canopy[0] + dx, canopy[1] + dy], rx, ry);
  }

  const streams = Array.from({ length: 8 }, (_, i) => {
    const start = [2 + i * 2.1, 1.5 + i % 3 * .24];
    const end = [15 + i * 1.24, 17.4 - i % 2 * .22];
    return Array.from({ length: 38 }, (_, n) => {
      const t = n / 37;
      const bend = 1 - (1 - t) ** 1.65;
      return [start[0] + (end[0] - start[0]) * bend, start[1] + (end[1] - start[1]) * t];
    });
  });
  const routeSamples = routes.map((route, i) => {
    const total = (i ? 34 : 24) * 10;
    const at = MapArt.sampler(route);
    return Array.from({ length: total + 1 }, (_, n) => at(n / total));
  });

  function positions(layout) {
    return Object.fromEntries(Object.entries(pieces).map(([key, piece]) => [key, piece.pads[layout[key]]]));
  }

  function measure(layout) {
    const { bench, canopy, garden } = positions(layout);
    const path = layout.path;
    const samples = routeSamples[path];
    // The objects are compared with the path corridor, including the canopy's two posts.
    const posts = [-1.37, 1.37].map(dx => [canopy[0] + dx, canopy[1] + .58]);
    const hit = samples.findIndex(p => inOval(p, bench, 1.58, 1.09)
      || inOval(p, garden, 2.79, 2.05)
      || posts.some(post => MapArt.distance(post, p) <= .87));
    const captured = streams.map(points => {
      const stop = points.findIndex(p => inOval(p, garden, 2.03, 1.3));
      const flow = stop < 0 ? points : points.slice(0, Math.max(2, stop + 1));
      return { points: flow, caught: stop >= 0, at: MapArt.sampler(flow) };
    });
    return {
      route: routes[path],
      walkAt: MapArt.sampler(routes[path]),
      length: path ? 34 : 24,
      steps: path === 0,
      block: hit >= 0 ? { point: samples[hit], progress: Math.max(0, hit - 6) / (samples.length - 1) } : null,
      noon: shadeAt(bench, canopy, 12),
      afternoon: shadeAt(bench, canopy, 15),
      streams: captured,
      caught: captured.filter(stream => stream.caught).length
    };
  }

  function routeReading(m) {
    const state = m.steps && m.block ? copy('steps and a blockage', '有台阶和障碍物')
      : m.steps ? copy('steps on the route', '途中有台阶')
      : m.block ? copy('a blockage on the route', '途中有障碍物')
      : copy('clear and step-free', '全程畅通，无台阶');
    return copy(`${m.length} m · ${state.en}`, `${m.length} 米 · ${state.zh}`);
  }

  function evidenceReading(key, m) {
    if (key === 'route') return routeReading(m);
    if (key === 'shade') {
      const noon = m.noon ? text.shade : text.sun;
      const late = m.afternoon ? text.shade : text.sun;
      return copy(`Noon · ${noon.en}. Afternoon · ${late.en}.`, `正午${noon.zh}，下午${late.zh}。`);
    }
    return copy(`${m.caught} of 8 model streams reach the garden.`, `8 条模拟水流中，有 ${m.caught} 条流进花园。`);
  }

  function reasonFor(key, before, after) {
    if (key === 'route') {
      if (!after.steps && !after.block) return text.routeGain;
      if (after.block) return text.routeCheck;
    }
    if (key === 'shade') {
      if (after.afternoon && !before.afternoon) return text.shadeGain;
      if (!after.afternoon && after.noon !== before.noon) return text.shadeCheck;
    }
    if (key === 'rain' && before.caught !== after.caught) {
      return after.caught > before.caught ? text.rainGain : text.rainLoss;
    }
    return choices[key][1];
  }

  function revisionText(key, index) {
    const { name, spots } = pieces[key];
    if (key === 'path') return copy(`Path changed to the ${spots[index].en.toLowerCase()}.`, `步道改为${spots[index].zh}。`);
    return copy(`${name.en} moved to: ${spots[index].en}.`, `${name.zh}移至${spots[index].zh}。`);
  }

  function placementText(key, index) {
    const { name, spots } = pieces[key];
    return copy(`${name.en} · ${spots[index].en}`, `${name.zh} · ${spots[index].zh}`);
  }

  function padText(key, index) {
    const spot = pieces[key].spots[index];
    return copy(`Place ${pieces[key].name.en.toLowerCase()}: ${spot.en}`, `调整${pieces[key].name.zh}：${spot.zh}`);
  }

  function revisions(layout) {
    return Object.keys(initial).filter(key => layout[key] !== initial[key]).map(key => revisionText(key, layout[key]));
  }

  function clockText(hour) {
    const minutes = Math.round(hour * 60);
    return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
  }

  function setup() {
    const stage = $('#courtyard-stage');
    const canvas = $('#courtyard-map');
    const map = MapArt.create(canvas);
    const profile = $('#drainage-profile');
    const dropSlider = $('#drop-progress');
    const slider = $('#sun-time');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const baseline = measure(initial);
    const renderedText = new WeakMap();
    const write = (id, pair) => {
      const el = $(id);
      const value = L(pair);
      if (renderedText.get(el) !== value) {
        el.textContent = value;
        renderedText.set(el, value);
      }
    };
    const setPressed = (selector, value, field) => {
      $$(selector).forEach(b => b.setAttribute('aria-pressed', String(value === b.dataset[field])));
    };
    let draft = { ...initial };
    let measureDraft = baseline;
    let selected = 'bench';
    let view = 'route';
    let weather = 'sun';
    let field = 'garden';
    let original = false;
    let moving = !reduce.matches;
    let autoSun = moving;
    let sunTime = 4;
    let hour = moving ? 11 : 12;
    let shownHour = hour;
    let time = 0;
    let visible = true;
    let frame = 0;
    let lastTime = 0;
    let drag = null;
    let placementNotice = null;
    let pin = null;
    let status = null;
    let reading = false;
    let itemPositions = positions(draft);
    let displayModel = baseline;
    const pieceButtons = Object.fromEntries($$('[data-piece]').map(button => [button.dataset.piece, button]));
    const handles = Object.fromEntries(Object.keys(pieces).map(key => {
      const handle = document.createElement('span');
      handle.className = 'campus-handle';
      handle.dataset.handle = key;
      handle.setAttribute('aria-hidden', 'true');
      stage.append(handle);
      return [key, handle];
    }));
    const padButtons = Array.from({ length: Math.max(...Object.values(pieces).map(piece => piece.pads.length)) }, (_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'campus-pad';
      button.dataset.pad = index;
      button.addEventListener('click', event => {
        if (!original) place(selected, index);
        if (event.detail === 0) pieceButtons[selected].focus({ preventScroll: true });
      });
      stage.append(button);
      return button;
    });

    function mapPosition(el, [px, py]) {
      const { x, y, width, height } = MapArt.box;
      el.style.left = `${(px + x) / width * 100}%`;
      el.style.top = `${(py + y) / height * 100}%`;
    }

    function syncTargets(layout) {
      for (const [key, el] of Object.entries(handles)) {
        mapPosition(el, itemPositions[key]);
        el.classList.toggle('selected', key === selected);
      }
      padButtons.forEach((button, index) => {
        const point = pieces[selected].pads[index];
        button.hidden = original || !point || index === layout[selected];
        button.classList.toggle('preview', drag?.candidate === index);
        if (button.hidden) return;
        mapPosition(button, point);
        button.setAttribute('aria-label', L(padText(selected, index)));
      });
    }

    function showHour() {
      const label = clockText(hour);
      if (slider.getAttribute('aria-valuetext') !== label) {
        write('#sun-clock', label);
        slider.value = hour;
        slider.setAttribute('aria-valuetext', label);
      }
      const items = drag?.items ?? itemPositions;
      const shaded = shadeAt(items.bench, items.canopy, shownHour);
      write('#shade-value', weather === 'rain' ? text.wet : shaded ? text.shade : text.sun);
    }

    function showMeasurements() {
      const model = drag?.model ?? displayModel;
      write('#route-value', copy(`${model.length} m`, `${model.length} 米`));
      write('#rain-value', `${model.caught} / 8`);
      write('#view-value', evidenceReading(view, model));
      showHour();
    }

    function draw(now) {
      frame = 0;
      const dt = lastTime ? Math.min(.05, (now - lastTime) / 1000) : 0;
      lastTime = now;
      if (moving && visible && !document.hidden) {
        time += dt;
        if (autoSun && weather === 'sun') {
          sunTime += dt;
          // Sweep back through the same times so the shadow can loop without jumping.
          shownHour = 9 + 3.5 * (1 - Math.cos(sunTime * Math.PI / 11));
          hour = Math.round(shownHour * 4) / 4;
          showHour();
        }
      }
      const picture = drag?.items ?? itemPositions;
      const model = drag?.model ?? displayModel;
      map.draw({
        scene: weather, model: { ...model, shadeNow: shadeAt(picture.bench, picture.canopy, shownHour) },
        hour: shownHour, time, moving, emphasis: view, items: picture,
        held: drag?.moved && drag.candidate == null && drag.key !== 'path' ? [drag.key, drag.point] : null,
        shadow: getShadow(shownHour)
      });
      if (moving && visible && !document.hidden) queueDraw();
      else lastTime = 0;
    }

    function queueDraw() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function renderTicket() {
      const key = $('#evidence-choice').value;
      const list = revisions(draft);
      writeRevisions('#evidence-revision', list.length ? list : [text.unchanged]);
      write('#evidence-before', evidenceReading(key, baseline));
      write('#evidence-after', evidenceReading(key, measureDraft));
      write('#evidence-reason', reasonFor(key, baseline, measureDraft));
      write('#ticket-status', status);
      $('#pinned-ticket').hidden = !pin;
      write('#read-evidence', reading ? text.stopRead : pin ? text.readPin : text.readDraft);
      if (pin) {
        write('#pinned-choice', choices[pin.key][0]);
        writeRevisions('#pinned-revision', pin.revisions);
        write('#pinned-before', evidenceReading(pin.key, baseline));
        write('#pinned-after', evidenceReading(pin.key, pin.result));
        write('#pinned-reason', reasonFor(pin.key, baseline, pin.result));
      }
    }

    function writeRevisions(id, lines) {
      const list = $(id);
      const values = lines.map(L);
      const signature = values.join('\n');
      if (renderedText.get(list) === signature) return;
      list.replaceChildren(...values.map(value => {
        const item = document.createElement('li');
        item.textContent = value;
        return item;
      }));
      renderedText.set(list, signature);
    }

    function drawProfile() {
      const value = Number(dropSlider.value);
      write('#drop-value', `${value}%`);
      MapArt.profile(profile, field, value / 100);
    }

    function render() {
      const layout = original ? initial : draft;
      displayModel = original ? baseline : measureDraft;
      itemPositions = positions(layout);
      setPressed('[data-piece]', selected, 'piece');
      setPressed('[data-scene]', weather, 'scene');
      setPressed('[data-view]', view, 'view');
      setPressed('[data-field]', field, 'field');
      $('#draft-toggle').setAttribute('aria-pressed', String(original));
      $('#previous-pad').disabled = $('#next-pad').disabled = original;
      Object.values(pieceButtons).forEach(button => { button.disabled = original; });
      stage.classList.toggle('original', original);
      write('#draft-toggle', original ? text.back : text.compare);
      write('#motion-control', moving ? text.pause : text.play);
      write('#placement-label', original ? text.original : placementNotice ?? placementText(selected, layout[selected]));
      write('#view-note', view === 'route' ? text.rider : text.reader);
      write('#profile-top', field === 'garden' ? text.gardenTop : text.pavingTop);
      write('#profile-bottom', field === 'garden' ? text.gardenBottom : text.pavingBottom);
      write('#profile-note', field === 'garden' ? text.gardenProfile : text.pavingProfile);
      $('#sun-controls').hidden = weather !== 'sun';
      $('#rain-controls').hidden = weather !== 'rain';
      showMeasurements();
      syncTargets(layout);
      renderTicket();
      queueDraw();
    }

    function place(key, index) {
      selected = key;
      placementNotice = null;
      if (draft[key] !== index) {
        status = null;
        draft = { ...draft, [key]: index };
        measureDraft = measure(draft);
      }
      render();
    }

    function moveToNext(delta) {
      const count = pieces[selected].pads.length;
      place(selected, (draft[selected] + delta + count) % count);
    }

    function stagePoint(e) {
      const r = stage.getBoundingClientRect();
      const box = MapArt.box;
      return [(e.clientX - r.left) / r.width * box.width - box.x,
        (e.clientY - r.top) / r.height * box.height - box.y];
    }

    function nearbyPad(key, point, limit) {
      let candidate = null;
      pieces[key].pads.forEach((pad, i) => {
        const gap = MapArt.distance(pad, point);
        if (gap < limit) {
          limit = gap;
          candidate = i;
        }
      });
      return candidate;
    }

    stage.addEventListener('pointerdown', e => {
      if (original || e.button !== 0 || !e.isPrimary) return;
      const key = e.target.dataset.handle;
      if (!key) return;
      selected = key;
      placementNotice = null;
      drag = { id: e.pointerId, start: [e.clientX, e.clientY], key, moved: false, candidate: null };
      stage.setPointerCapture(e.pointerId);
      render();
    });
    stage.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId || !drag.key) return;
      if (!drag.moved && MapArt.distance(drag.start, [e.clientX, e.clientY]) < 5) return;
      const [x, y] = stagePoint(e);
      drag.moved = true;
      drag.point = [Math.max(1, Math.min(23, x)), Math.max(1, Math.min(17, y))];
      const radius = 22 * MapArt.box.width / stage.clientWidth;
      const candidate = nearbyPad(drag.key, drag.point, radius);
      if (candidate !== drag.candidate) {
        const preview = candidate == null ? null : { ...draft, [drag.key]: candidate };
        drag.candidate = candidate;
        drag.items = preview && positions(preview);
        drag.model = preview && measure(preview);
        syncTargets(draft);
        showMeasurements();
      }
      stage.classList.add('dragging');
      queueDraw();
    });
    stage.addEventListener('pointerup', e => {
      if (drag?.id !== e.pointerId) return;
      const active = drag;
      drag = null;
      stage.classList.remove('dragging');
      if (active.candidate != null) place(active.key, active.candidate);
      else {
        if (active.moved) placementNotice = text.dropHint;
        render();
      }
    });
    function cancelDrag() {
      if (!drag) return;
      drag = null;
      stage.classList.remove('dragging');
      render();
    }
    stage.addEventListener('pointercancel', cancelDrag);
    stage.addEventListener('lostpointercapture', cancelDrag);

    $$('[data-piece]').forEach(b => b.addEventListener('click', () => {
      selected = b.dataset.piece;
      placementNotice = null;
      render();
    }));
    $('#previous-pad').addEventListener('click', () => moveToNext(-1));
    $('#next-pad').addEventListener('click', () => moveToNext(1));
    $$('[data-view]').forEach(b => b.addEventListener('click', () => {
      view = b.dataset.view;
      render();
    }));
    $$('[data-scene]').forEach(b => b.addEventListener('click', () => {
      weather = b.dataset.scene;
      autoSun = moving && weather === 'sun';
      if (weather === 'sun') {
        sunTime = 4;
        shownHour = hour = moving ? 11 : 12;
      }
      time = 0;
      render();
    }));
    function setHour(number) {
      autoSun = false;
      hour = shownHour = number;
      render();
    }
    slider.addEventListener('focus', () => {
      autoSun = false;
      shownHour = hour;
      showHour();
      queueDraw();
    });
    slider.addEventListener('input', () => setHour(Number(slider.value)));
    $$('[data-hour]').forEach(b => b.addEventListener('click', () => setHour(Number(b.dataset.hour))));
    $('#motion-control').addEventListener('click', () => {
      moving = !moving;
      render();
    });
    reduce.addEventListener('change', e => {
      if (!e.matches) return;
      moving = false;
      autoSun = false;
      shownHour = hour;
      render();
    });
    $$('[data-field]').forEach(b => b.addEventListener('click', () => {
      field = b.dataset.field;
      render();
      drawProfile();
    }));
    dropSlider.addEventListener('input', drawProfile);
    $('#draft-toggle').addEventListener('click', () => {
      original = !original;
      placementNotice = null;
      cancelDrag();
      render();
    });
    $('#reset-draft').addEventListener('click', () => {
      cancelDrag();
      draft = { ...initial };
      measureDraft = baseline;
      original = false;
      placementNotice = text.reset;
      status = null;
      render();
    });
    $('#evidence-choice').addEventListener('change', () => {
      status = null;
      renderTicket();
    });
    $('#pin-evidence').addEventListener('click', () => {
      const list = revisions(draft);
      if (!list.length) status = text.changeHint;
      else {
        pin = { key: $('#evidence-choice').value, revisions: list, result: measureDraft };
        status = text.pinned;
      }
      renderTicket();
    });
    const readButton = $('#read-evidence');
    function stopTicket() {
      if (!reading) return;
      reading = false;
      Lab.stopSpeech();
      write('#read-evidence', pin ? text.readPin : text.readDraft);
    }
    readButton.addEventListener('click', () => {
      if (reading) { stopTicket(); return; }
      const prefix = pin ? 'pinned' : 'evidence';
      const title = choices[pin?.key ?? $('#evidence-choice').value][0];
      const before = $(`#${prefix}-before`);
      const after = $(`#${prefix}-after`);
      const lines = [L(title), ...$$('li', $(`#${prefix}-revision`)).map(el => el.textContent),
        before.previousElementSibling.textContent, before.textContent,
        after.previousElementSibling.textContent, after.textContent, $(`#${prefix}-reason`).textContent];
      const lang = Lab.lang;
      reading = true;
      write('#read-evidence', text.stopRead);
      const speakLine = i => {
        if (!reading || lang !== Lab.lang) return;
        Lab.speak(lines[i], {
          lang, onend: ok => {
            if (ok && i + 1 < lines.length) speakLine(i + 1);
            else {
              reading = false;
              write('#read-evidence', pin ? text.readPin : text.readDraft);
            }
          }
        });
      };
      speakLine(0);
    });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      lastTime = 0;
      if (visible) queueDraw();
    });
    observer.observe(stage);
    new ResizeObserver(() => {
      map.resize();
      queueDraw();
    }).observe(stage);
    new ResizeObserver(drawProfile).observe(profile);
    document.addEventListener('visibilitychange', () => {
      lastTime = 0;
      if (!document.hidden) queueDraw();
    });
    map.resize();
    drawProfile();
    Lab.onLang(() => {
      stopTicket();
      $$('[data-access]').forEach(el => el.setAttribute('aria-label', L(text[el.dataset.access])));
      $$('img[data-zh-alt]').forEach(el => {
        el.dataset.enAlt ??= el.alt;
        el.alt = Lab.lang === 'zh' ? el.dataset.zhAlt : el.dataset.enAlt;
      });
      const footer = $('.lab-footer > p');
      if (footer) footer.textContent = L(text.curriculum);
      render();
    });
    const quiz = $('#campus-quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const questionHeading = $('.qtext', quiz);
    questionHeading.tabIndex = -1;
    const feedback = $('.feedback', quiz);
    feedback.classList.add('pline');
    feedback.setAttribute('role', 'status');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', quiz).focus({ preventScroll: true });
      if (event.target.closest('.qnext')) questionHeading.focus();
    });
  }

  const question = (q, options, answer, explain) => ({
    q: copy(...q), options: options.map(pair => copy(...pair)), answer, explain: copy(...explain)
  });
  const questions = [
    question(['Each grid square is 2 m wide. A path follows six grid edges. How long is it?', '每格边长代表 2 米。一段步道沿格线走了六格，实际有多长？'],
      [['12 m', '12 米'], ['6 m', '6 米'], ['3 m', '3 米'], ['24 m', '24 米']], 0,
      ['Six grid edges at 2 m each give 12 m.', '每格 2 米，沿格线走六格就是 12 米。']),
    question(['The north route goes 5 m north, 24 m east and 5 m south. How far do you travel?', '北侧步道先向北 5 米，再向东 24 米，最后向南 5 米。全程有多长？'],
      [['24 m', '24 米'], ['29 m', '29 米'], ['34 m', '34 米'], ['14 m', '14 米']], 2,
      ['Add all three segments. The two turns add ten meters to the 24 m across the courtyard.', '三段都要相加。除了横穿庭院的 24 米，还要加上南北两段共 10 米。']),
    question(['A bench blocks the north route. Which revision keeps a continuous step-free route?', '一张长椅挡住了北侧步道。怎样改才能让这条无台阶路线全程畅通？'],
      [['Keep it where it is.', '把长椅留在原处。'], ['Move the bench onto the lawn beside the path.', '把长椅挪到路旁草坪上。'], ['Use only the stairs.', '只走有台阶的近路。'], ['Move the scale bar.', '挪动比例尺。']], 1,
      ['Clearing the bench from the path restores the full connection from gate to library.', '把长椅移出步道，才能从校门一路畅通地到达图书馆。']),
    question(['The bench is shaded at noon but sunny at 15:00. Which reading matters most to the student waiting at 15:00?', '长椅正午有阴影，下午三点有阳光。等候的学生下午三点才来，哪项观察最有用？'],
      [['The noon reading', '正午的观察'], ['The width of the site', '场地的宽度'], ['The north arrow', '指北箭头'], ['The shade reading at 15:00', '下午三点的遮阴情况']], 3,
      ['The student waits at 15:00, so check whether the bench is shaded at that time.', '学生下午三点才来等候，所以要看长椅那时有没有阴影。']),
    question(['The Sun is lower in the western sky. What happens to a canopy shadow?', '太阳在西边的天空越降越低。遮阳棚的影子怎样变化？'],
      [['It grows longer and points away from the Sun.', '影子变长，朝向太阳的反方向。'], ['It always points west.', '始终朝西。'], ['It stays under the roof.', '始终留在棚顶正下方。'], ['It grows shorter as the Sun gets lower.', '太阳越低，影子越短。']], 0,
      ['A lower Sun casts a longer shadow. The shadow extends away from the Sun.', '太阳越低，影子越长。影子总是向着背离太阳的一边伸展。']),
    question(['A slope arrow points southeast. Where would runoff tend to flow?', '坡向箭头指向东南。地表径流通常往哪里流？'],
      [['Northwest toward higher ground', '向西北流到高处'], ['Southeast toward lower ground', '向东南流到低处'], ['Along the scale bar', '沿比例尺流动'], ['Straight toward the Sun', '径直流向太阳']], 1,
      ['A slope arrow points downhill. Gravity draws surface water toward lower ground.', '坡向箭头指向下坡方向。地表水在重力作用下向低处流。']),
    question(['Where can a rain garden intercept the most model streams?', '把雨水花园放在哪里，能接到最多的模拟水流？'],
      [['Where most runoff paths cross it', '有最多水流经过的位置'], ['Where the map has the largest label', '地图上文字最大的位置'], ['At the highest point', '地势最高的位置'], ['Beside the bench, wherever it is', '无论长椅在哪儿，都放在旁边']], 0,
      ['Water must reach the rain garden before it can collect there and soak into the soil.', '雨水要先流到花园，才能在里面积存并渗入土中。']),
    question(['Which evidence best supports a revision for two different users?', '哪组证据最能说明一次改动同时照顾了两类使用者？'],
      [['The canopy color and the size of the library', '遮阳棚颜色和图书馆大小'], ['Two pictures taken at different times, with no location marked', '不同时间拍的两张照片，都没标地点'],
        ['A continuous step-free route and shade at the bench at 15:00', '全程无台阶的通道，以及下午三点长椅有阴影'], ['A wider border around the map', '地图边框更宽了']], 2,
      ['The route serves the wheelchair user. The 15:00 shade reading supports the student who waits after school.', '无台阶通道方便轮椅使用者。下午三点的阴影记录对应放学后等候的学生。'])
  ];

  // Register durable wording in both languages. The clock and measurements are live data.
  const asRows = pairs => pairs.flatMap(pair => [['en', pair.en], ['zh', pair.zh]].map(([lang, value]) => [value, lang]));
  const { shade, sun, wet, ...fixedText } = text;
  const placementCopy = Object.keys(pieces).flatMap(key => pieces[key].pads.flatMap((_, i) => [
    placementText(key, i), revisionText(key, i), padText(key, i)
  ]));

  const plain = html => {
    const el = document.createElement('template');
    el.innerHTML = html;
    return el.content.textContent;
  };
  const staticPairs = [
    ...$$('.campus main [data-zh], .campus .hero [data-zh]').map(el => copy((el.dataset.en ?? el.textContent).trim(), el.dataset.zh)),
    ...$$('.campus [data-zh-html]').map(el => copy(el.dataset.enHtml ? plain(el.dataset.enHtml) : el.textContent.trim(), plain(el.dataset.zhHtml))),
    ...$$('.campus img[data-zh-alt]').map(el => copy(el.alt, el.dataset.zhAlt)),
    ...$$('.campus [data-nav-zh]').map(el => copy(el.dataset.nav, el.dataset.navZh))
  ];
  const quizUI = [
    copy('✅ Correct!', '✅ 答对了！'),
    copy('Next question ▶', '下一题 ▶'),
    copy('Play again ↺', '再来一轮 ↺')
  ];
  Lab.readAll(() => asRows([...staticPairs, ...Object.values(fixedText), ...placementCopy, ...quizUI]));
  if (Lab.collectAll) {
    const quizCopy = asRows(questions.flatMap(q => {
      const answer = q.options[q.answer];
      // Lab.quiz appends the correct option to this shared feedback line.
      const feedback = copy(`❌ Not quite. Answer: ${answer.en}`, `❌ 不对，正确答案：${answer.zh}`);
      return [q.q, ...q.options, q.explain, feedback];
    }));
    if (Lab.registerPool) Lab.registerPool(quizCopy);
    else Lab.readAll(() => quizCopy);
  }

  Lab.ready(setup);
})();
