(() => {
  'use strict';

  const get = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const t = item => Lab.L(item);
  const map = get('river-map');
  const trace = get('route-trace');
  const walkLimit = get('walk-limit');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const locations = {
    ridge: { name: pair('Ridge', '岭上'), households: 28 },
    riverside: { name: pair('Riverside', '河边'), households: 54 },
    sandbank: { name: pair('Sandbank', '沙洲'), households: 18 },
    clinic: { name: pair('Fixed clinic', '固定诊所') },
    school: { name: pair('School', '学校') },
    hall: { name: pair('Hall', '礼堂') },
    depot: { name: pair('Depot', '仓库') },
    west: {},
    east: {}
  };
  const neighborhoods = ['ridge', 'riverside', 'sandbank'];
  const population = neighborhoods.reduce((sum, home) => sum + locations[home].households, 0);
  const links = [
    { from: 'ridge', to: 'school', minutes: 6, path: 'M89 102Q135 104 191 156' },
    { from: 'school', to: 'clinic', minutes: 7, path: 'M191 156Q140 194 123 245Q100 278 89 310' },
    { from: 'clinic', to: 'west', minutes: 5, path: 'M89 310Q164 328 219 288Q238 269 282 237' },
    { from: 'school', to: 'west', minutes: 5, path: 'M191 156Q240 184 282 237' },
    { from: 'west', to: 'east', minutes: 5, bridge: 'low', path: 'M282 237H413' },
    { from: 'east', to: 'hall', minutes: 4, path: 'M413 237Q456 207 504 169' },
    { from: 'east', to: 'riverside', minutes: 6, path: 'M413 237Q492 222 563 280' },
    { from: 'school', to: 'hall', minutes: 24, bridge: 'high', path: 'M191 156Q224 87 285 83H371Q448 85 504 169' },
    { from: 'hall', to: 'riverside', minutes: 7, path: 'M504 169Q552 211 563 280' },
    { from: 'riverside', to: 'depot', minutes: 9, path: 'M563 280Q524 315 474 357' },
    { from: 'depot', to: 'sandbank', minutes: 8, path: 'M474 357Q534 343 606 376' }
  ];

  function quickest(from, layout) {
    const pending = new Set(Object.keys(locations));
    const times = Object.fromEntries([...pending].map(id => [id, Infinity]));
    const previous = {};
    times[from] = 0;
    while (pending.size) {
      const node = [...pending].reduce((nearest, id) => times[id] < times[nearest] ? id : nearest);
      if (times[node] === Infinity) break;
      if (node === 'clinic' || node === layout.stop) {
        const route = [];
        for (let step = node; step !== from;) {
          const { start, link } = previous[step];
          route.push(link);
          step = start;
        }
        return { destination: node, minutes: times[node], route, within: times[node] <= layout.limit };
      }
      pending.delete(node);
      for (const link of links) {
        if (layout.flooded && link.bridge === 'low') continue;
        const target = link.from === node ? link.to : link.to === node ? link.from : null;
        if (!pending.has(target)) continue;
        const arrival = times[node] + link.minutes;
        if (arrival < times[target]) {
          times[target] = arrival;
          previous[target] = { start: node, link };
        }
      }
    }
    return { destination: null, minutes: Infinity, route: [], within: false };
  }

  function measure(layout) {
    const routes = Object.fromEntries(neighborhoods.map(home => [home, quickest(home, layout)]));
    const reached = neighborhoods.reduce((sum, home) => sum + (routes[home].within ? locations[home].households : 0), 0);
    return { routes, reached };
  }

  const normal = pair('Normal water', '平时水位');
  const flooded = pair('Floodwater', '洪水水位');
  const fixed = pair('Fixed clinic only', '仅固定诊所');
  const copy = {
    within: pair('Within limit', '在限时内'),
    over: pair('Over limit', '超过限时'),
    none: pair('No open route', '无开放路线'),
    lowOpen: pair('Low bridge open', '低桥开放'),
    lowClosed: pair('Low bridge closed', '低桥封闭'),
    viaLow: pair('The route crosses the low bridge.', '这条路经过低桥。'),
    viaHigh: pair('The route uses the high bridge detour.', '这条路绕行高桥。'),
    onBank: pair('The route stays on one bank.', '这条路线全程在同一岸。'),
    pause: pair('Pause rise', '暂停涨水'),
    resume: pair('Resume rise', '继续涨水'),
    pin: pair('Pin the Mathare record', '保存马萨雷实地记录'),
    unpin: pair('Unpin the Mathare record', '取消保存马萨雷实地记录'),
    saved: pair('Layout saved for comparison.', '已保存当前方案，可以对比。'),
    swapped: pair('Current and saved layouts swapped.', '当前方案与已保存的方案已交换。'),
    cleared: pair('Saved layout cleared.', '已清除保存的方案。'),
    reset: pair('Map reset to normal water and a 20-minute limit.', '地图已恢复平时水位，步行上限为 20 分钟。'),
    photoAlt: pair('Muddy water reflects the bars of a gate and nearby trees.', '浑浊的水面映出铁门栏杆和附近树木。')
  };
  const initialLayout = () => ({ flooded: false, stop: 'clinic', limit: 20 });
  let layout = initialLayout();
  let saved = null;
  let selected = 'riverside';
  let layoutMessage = null;
  let drag = null;
  let routeKey = '';
  const playback = { mode: 'playing', visible: false, frame: 0, elapsed: 0, last: null };

  function svgPath(parent, path, className) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    element.setAttribute('d', path);
    element.setAttribute('class', className);
    parent.append(element);
  }

  const name = place => t(locations[place].name);
  const duration = minutes => Lab.lang === 'zh' ? `${minutes} 分钟` : `${minutes} min`;
  const routeStatus = route => t(!route.destination ? copy.none : route.within ? copy.within : copy.over);
  function routeReason(route) {
    if (route.route.some(link => link.bridge === 'low')) return copy.viaLow;
    if (route.route.some(link => link.bridge === 'high')) return copy.viaHigh;
    return copy.onBank;
  }
  function routeNote(home, route) {
    if (!route.destination) return `${name(home)} · ${t(copy.none)}`;
    const period = Lab.lang === 'zh' ? '。' : '.';
    return `${name(home)} → ${name(route.destination)} · ${duration(route.minutes)} · ${routeStatus(route)}${period}`;
  }

  function fillCell(cell, route) {
    const result = routeStatus(route);
    cell.dataset.within = route.within;
    if (!route.destination) {
      cell.textContent = result;
      return;
    }
    const mark = document.createElement('span');
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = route.within ? ' ✓' : ' ↑';
    const accessible = document.createElement('span');
    accessible.className = 'visually-hidden';
    accessible.textContent = ` · ${result}`;
    cell.replaceChildren(document.createTextNode(duration(route.minutes)), mark, accessible);
  }

  function updatePlayback() {
    map.dataset.moving = canPlay();
    get('pause-flood').textContent = t(playback.mode === 'paused' ? copy.resume : copy.pause);
    get('pause-flood').disabled = playback.mode === 'idle';
  }

  function totalsText(current, limit) {
    return Lab.lang === 'zh'
      ? `共 ${population} 户，其中 ${current.reached} 户能在 ${limit} 分钟内到达。`
      : `${current.reached} of ${population} households can reach a clinic within ${limit} minutes.`;
  }

  function render({ announce = true } = {}) {
    const limit = drag?.limit ?? layout.limit;
    const current = measure({ ...layout, limit });
    const baseline = saved && measure(saved);
    const route = current.routes[selected];
    map.dataset.flooded = layout.flooded;
    get('bridge-label').textContent = t(layout.flooded ? copy.lowClosed : copy.lowOpen);
    all('[data-flood]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.flood === String(layout.flooded))));
    all('[data-stop]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.stop === layout.stop)));
    for (const button of all('[data-home]')) {
      const home = button.dataset.home;
      button.setAttribute('aria-pressed', String(home === selected));
      if (button.matches('.home-pin')) {
        const result = current.routes[home];
        button.dataset.within = result.within;
        button.querySelector('.map-home-icon').textContent = result.within ? '✓' : '⌂';
        button.setAttribute('aria-label', `${name(home)} · ${routeStatus(result)}`);
      }
    }

    const nextKey = [route.within, ...route.route.map(link => link.path)].join('|');
    if (nextKey !== routeKey) {
      routeKey = nextKey;
      trace.replaceChildren();
      trace.classList.toggle('trace-over', !route.within);
      for (const link of route.route) svgPath(trace, link.path, 'trace-under');
      for (const link of route.route) svgPath(trace, link.path, 'trace-line');
    }

    walkLimit.value = limit;
    walkLimit.setAttribute('aria-valuetext', duration(limit));
    get('walk-value').textContent = duration(limit);
    get('reach-number').textContent = `${current.reached} / ${population}`;
    const note = routeNote(selected, route);
    const reason = route.destination ? t(routeReason(route)) : '';
    get('trace-note').textContent = note;
    get('trace-reason').textContent = reason;
    if (announce && !drag) {
      const live = get('route-announcement');
      const period = Lab.lang === 'zh' ? '。' : '.';
      const message = `${t(layout.flooded ? copy.lowClosed : copy.lowOpen)}${period} ${totalsText(current, limit)} ${note} ${reason}`;
      if (live.textContent !== message) live.textContent = message;
    }
    get('current-total').textContent = `${current.reached} / ${population}`;
    get('current-bar').style.width = `${100 * current.reached / population}%`;
    for (const home of neighborhoods) {
      fillCell(document.querySelector(`[data-current="${home}"]`), current.routes[home]);
      if (baseline) fillCell(document.querySelector(`[data-saved="${home}"]`), baseline.routes[home]);
    }
    get('swap-layout').disabled = !saved;
    get('clear-layout').disabled = !saved;
    get('saved-bar-row').hidden = !saved;
    all('.saved-cell').forEach(cell => { cell.hidden = !saved; });
    const summary = get('saved-description');
    summary.hidden = !saved;
    if (baseline) {
      get('saved-total').textContent = `${baseline.reached} / ${population}`;
      get('saved-bar').style.width = `${100 * baseline.reached / population}%`;
      summary.textContent = `${t(saved.flooded ? flooded : normal)} · ${saved.stop === 'clinic' ? t(fixed) : name(saved.stop)} · ${duration(saved.limit)}`;
    }
    const status = get('layout-status');
    const message = layoutMessage ? t(layoutMessage) : '';
    if (status.textContent !== message) status.textContent = message;
    get('challenge-star').hidden = !layout.flooded || limit !== 20 || current.reached !== population;
    updatePlayback();
  }

  function stopPlayback(mode = 'idle') {
    cancelAnimationFrame(playback.frame);
    playback.frame = 0;
    playback.last = null;
    playback.mode = mode;
  }

  function canPlay() {
    return playback.visible && playback.mode === 'playing' && !drag && !document.hidden;
  }

  function schedule() {
    if (!playback.frame && canPlay()) {
      playback.frame = requestAnimationFrame(tick);
    }
  }

  function paintWater(progress) {
    const height = progress * progress * (3 - 2 * progress);
    map.style.setProperty('--rise', height.toFixed(3));
  }

  function tick(now) {
    playback.frame = 0;
    if (!canPlay()) return;
    if (playback.last !== null) playback.elapsed += Math.min(now - playback.last, 65);
    playback.last = now;
    const progress = Math.min(1, playback.elapsed / (reducedMotion.matches ? 850 : 1850));
    paintWater(reducedMotion.matches && progress < 1 ? 0 : progress);
    if (progress === 1) {
      stopPlayback();
      layout.flooded = true;
      render();
      return;
    }
    schedule();
  }

  function setWater(flood) {
    stopPlayback();
    layout.flooded = flood;
    paintWater(Number(flood));
  }

  function replayRise() {
    setWater(false);
    playback.elapsed = 0;
    playback.mode = 'playing';
    render();
    schedule();
  }

  function resetMap() {
    setWater(false);
    layout = initialLayout();
    selected = 'riverside';
    saved = null;
    layoutMessage = copy.reset;
    render();
  }

  function readResults() {
    // The TTS crawler clicks speaker buttons. These readings are for live use.
    if (window.__cap) return;
    const current = measure(layout);
    const selectedRoute = current.routes[selected];
    const times = neighborhoods.map(home => {
      const route = current.routes[home];
      const minutes = Lab.lang === 'en' ? `${route.minutes} minutes` : duration(route.minutes);
      const period = Lab.lang === 'zh' ? '。' : '.';
      return [name(home), route.destination ? minutes : '', routeStatus(route)].filter(Boolean).join(period) + period;
    });
    const routeLine = selectedRoute.destination && (Lab.lang === 'zh'
      ? `从${name(selected)}到${name(selectedRoute.destination)}。`
      : `From ${name(selected)} to ${name(selectedRoute.destination)}.`);
    Lab.speak([totalsText(current, layout.limit), routeLine, selectedRoute.destination && t(routeReason(selectedRoute)), ...times].filter(Boolean).join(' '));
  }

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(pair('What happens when the river covers the low bridge?', '河水淹过低桥后，模型会怎样变化？'), [
      pair('The fixed clinic moves.', '固定诊所搬走。'),
      pair('The low crossing is removed from available routes.', '过低桥的路段不能用了。'),
      pair('All roads close.', '所有道路都封闭。')
    ], 1, pair('Only the low crossing closes in this model. The high bridge still carries routes across the river.', '只有低桥路段封闭。仍可经高桥过河。')),
    question(pair('During the flood, how long is Riverside’s walk with only the fixed clinic open?', '洪水时若只开放固定诊所，河边居民要走多久？'), [
      pair('16 minutes', '16 分钟'),
      pair('24 minutes', '24 分钟'),
      pair('38 minutes', '38 分钟')
    ], 2, pair('Add 7 minutes to the hall, 24 to the school and 7 to the clinic.', '到礼堂 7 分钟，到学校再用 24 分钟，到诊所再用 7 分钟。')),
    question(pair('Which homes are in a clinic’s walking catchment?', '哪些住户在诊所的步行服务范围内？'), [
      pair('Homes within the set walking time along open routes', '沿可通行道路能在限时内走到诊所的住户'),
      pair('All homes next to the river', '河边的所有住户'),
      pair('Only homes visible from the clinic', '从诊所能看见的住户')
    ], 0, pair('The catchment depends on walking times and which roads are open.', '步行服务范围取决于步行用时和道路是否通行。')),
    question(pair('What does selecting the depot on the model do?', '在模型上选中仓库会发生什么？'), [
      pair('It proves that people received care there.', '证明已经有人在那里得到服务。'),
      pair('It moves the permanent clinic.', '移动固定诊所。'),
      pair('It adds a planned mobile stop.', '添加一个计划停靠的巡诊点。')
    ], 2, pair('The model estimates who could reach a proposed stop. A service record shows what was delivered.', '模型估算哪些人能走到计划停靠点。服务记录说明实际开展了什么活动。')),
    question(pair('What does UNICEF’s figure of 145,724 count?', '简报中的 145,724 指什么？'), [
      pair('People the partners reported reaching with health services', '联合国儿童基金会及其伙伴报告的卫生服务人数'),
      pair('People who walked to the Mathare site', '步行到马萨雷巡诊点的人数'),
      pair('The target for people served', '计划服务的人数')
    ], 0, pair('The report adds up the number of people served across sites. The annex lists a target of 200,000.', '这个数是各巡诊点服务人数的总和。附表中的目标是 200,000 人。')),
    question(pair('Which evidence could confirm that a bridge is open today?', '哪项资料可以核实今天桥是否开放？'), [
      pair('The April 2024 satellite flood map', '2024 年 4 月的卫星洪水图'),
      pair('A current local road notice', '当地最新的道路通报'),
      pair('The number of clinics in the region', '这个地区的诊所数量')
    ], 1, pair('A dated local update can state whether traffic may use the bridge now.', '带日期的当地通报能说明这座桥现在是否可以通行。'))
  ];

  const clips = items => items.map(item => [t(item), Lab.lang]);
  const quizItems = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
  const hasPool = Lab.collectAll && Lab.registerPool;
  const quizFeedback = [
    pair('✅ Correct!', '✅ 答对了！'),
    pair('Next question ▶', '下一题 ▶'),
    pair('Play again ↺', '再来一轮 ↺'),
    ...quiz.map(q => pair(`❌ Not quite. Answer: ${q.options[q.answer].en}`, `❌ 不对，正确答案：${q.options[q.answer].zh}`))
  ];
  if (hasPool) Lab.registerPool(() => clips([...quizItems, ...quizFeedback]));

  Lab.ready(() => {
    const staticText = all('.flood-hero [data-zh], .flood-hero [data-zh-html], main [data-zh], main [data-zh-html]').filter(el => !el.closest('.visually-hidden, [data-read-live]')).map(el => {
      const translated = document.createElement('template');
      if (el.hasAttribute('data-zh-html')) translated.innerHTML = el.dataset.zhHtml;
      else translated.content.textContent = el.dataset.zh;
      translated.content.querySelectorAll('rt').forEach(node => node.remove());
      return pair(el.textContent, translated.content.textContent);
    });
    Lab.readAll(() => clips([
      ...staticText,
      ...Object.values(copy),
      ...Object.values(locations).map(place => place.name).filter(Boolean),
      ...(hasPool ? [] : quizFeedback)
    ]));

    const roads = get('road-lines');
    for (const link of links) {
      const low = link.bridge === 'low' ? ' low-link' : '';
      svgPath(roads, link.path, `road-edge${low}`);
      svgPath(roads, link.path, `road-body${low}`);
    }
    for (let n = 0; n < 40; n++) {
      const square = document.createElement('i');
      if (n < 4) {
        square.className = 'cut-off';
        square.textContent = '×';
      }
      get('road-grid').append(square);
    }

    for (const button of all('[data-flood]')) {
      button.addEventListener('click', () => {
        setWater(button.dataset.flood === 'true');
        layoutMessage = null;
        render();
      });
    }
    for (const button of all('[data-stop]')) {
      button.addEventListener('click', () => {
        layout.stop = button.dataset.stop;
        layoutMessage = null;
        render();
      });
    }
    for (const button of all('[data-home]')) {
      button.addEventListener('click', () => {
        selected = button.dataset.home;
        render();
      });
    }
    let ignoreCancelledInput = false;
    walkLimit.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      ignoreCancelledInput = false;
      drag = { pointer: event.pointerId, limit: layout.limit };
      playback.last = null;
      updatePlayback();
    });
    function finishDrag(commit) {
      if (!drag) return;
      if (commit) {
        layout.limit = drag.limit;
        layoutMessage = null;
      }
      ignoreCancelledInput = !commit;
      drag = null;
      render();
      schedule();
    }
    window.addEventListener('pointerup', event => {
      if (drag?.pointer === event.pointerId) finishDrag(true);
    }, true);
    window.addEventListener('pointercancel', event => {
      if (drag?.pointer === event.pointerId) finishDrag(false);
    }, true);
    walkLimit.addEventListener('keydown', event => {
      if (event.key === 'Escape' && drag) {
        event.preventDefault();
        finishDrag(false);
      } else if (/^(Arrow|Page|Home$|End$)/.test(event.key)) {
        ignoreCancelledInput = false;
      }
    });
    walkLimit.addEventListener('input', () => {
      if (ignoreCancelledInput) {
        walkLimit.value = layout.limit;
        return;
      }
      const limit = walkLimit.valueAsNumber;
      if (drag) drag.limit = limit;
      else {
        layout.limit = limit;
        layoutMessage = null;
      }
      render();
    });
    get('read-results').addEventListener('click', readResults);
    get('save-layout').addEventListener('click', () => {
      saved = { ...layout };
      layoutMessage = copy.saved;
      render();
    });
    get('swap-layout').addEventListener('click', () => {
      [saved, layout] = [layout, saved];
      setWater(layout.flooded);
      layoutMessage = copy.swapped;
      render();
    });
    get('clear-layout').addEventListener('click', () => {
      saved = null;
      layoutMessage = copy.cleared;
      render();
      get('save-layout').focus();
    });
    get('pause-flood').addEventListener('click', () => {
      if (playback.mode === 'playing') stopPlayback('paused');
      else if (playback.mode === 'paused') playback.mode = 'playing';
      updatePlayback();
      schedule();
    });
    get('replay-flood').addEventListener('click', () => {
      layoutMessage = null;
      replayRise();
    });
    get('reset-model').addEventListener('click', resetMap);

    const evidenceButtons = all('[data-evidence]');
    for (const button of evidenceButtons) {
      button.addEventListener('click', () => {
        const view = button.dataset.evidence;
        get('services-evidence').hidden = view !== 'services';
        get('roads-evidence').hidden = view !== 'roads';
        evidenceButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      });
    }
    function renderPin() {
      const slip = get('source-slip');
      const button = get('pin-report');
      button.textContent = t(slip.hidden ? copy.pin : copy.unpin);
      button.setAttribute('aria-expanded', String(!slip.hidden));
    }
    get('pin-report').addEventListener('click', () => {
      const slip = get('source-slip');
      slip.hidden = !slip.hidden;
      renderPin();
    });

    const quizHost = get('quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const questionText = quizHost.querySelector('.qtext');
    const nextQuestion = quizHost.querySelector('.qnext');
    const feedback = quizHost.querySelector('.feedback');
    questionText.tabIndex = -1;
    feedback.id = 'quiz-feedback';
    quizHost.querySelector('.explain').id = 'quiz-explanation';
    nextQuestion.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.qnext')) questionText.focus();
      else if (event.target.closest('.opt')) nextQuestion.focus();
    });
    Lab.onLang(() => {
      render();
      renderPin();
      get('nairobi-photo').alt = t(copy.photoAlt);
      if (!Lab.topic) {
        const heading = document.querySelector('.flood-hero h1').cloneNode(true);
        heading.querySelectorAll('rt').forEach(node => node.remove());
        document.title = `${heading.textContent.trim()} · ${Lab.lang === 'zh' ? '天才课堂' : 'Genius Classroom'}`;
      }
      for (const link of all('.lab-nav .home, .lab-nav .crumb a')) {
        link.setAttribute('aria-label', link.querySelector('span').textContent);
      }
    });

    function resumeIfVisible() {
      playback.last = null;
      if (!canPlay()) {
        cancelAnimationFrame(playback.frame);
        playback.frame = 0;
      }
      updatePlayback();
      schedule();
    }
    document.addEventListener('visibilitychange', resumeIfVisible);
    window.addEventListener('blur', () => finishDrag(false));
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        playback.visible = entry.intersectionRatio >= .15;
        resumeIfVisible();
      }, { threshold: .15 });
      observer.observe(map);
    } else {
      playback.visible = true;
    }
    if (reducedMotion.matches) {
      setWater(true);
      render();
    } else {
      replayRise();
    }
  });
})();
