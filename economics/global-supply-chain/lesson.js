(() => {
  const {pair, parts, stops, metrics, quiz} = window.SupplyChain;
  const $ = id => document.getElementById(id);
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attributes) => {
    const element = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  };
  const put = (id, words) => {
    const element = $(id);
    const text = Lab.L(words);
    if (element.textContent !== text) element.textContent = text;
  };
  const format = (words, value) => pair(words.en.replace('{n}', value), words.zh.replace('{n}', value));
  const plural = (value, one, many) => value === 1 ? one : many;
  const days = value => pair(`${value} ${plural(value, 'day', 'days')}`, `${value} 天`);
  const credits = value => pair(`${value} ${plural(value, 'credit', 'credits')}`, `${value} 点`);
  const cargoText = value => pair(`${value} of 6 boxes`, `已装 ${value} 箱，共 6 个箱位`);
  const dayOfVoyage = value => pair(`Day ${value}`, `第 ${value} 天`);
  const percent = value => pair(`${value}%`, `${value}%`);
  const lessonTitle = pair('A Phone’s Trip Around the World: Global Supply Chains', '一部手机的环球旅行：全球供应链');
  const footerText = pair('Economics enrichment · Geography, transport and world trade', '经济学课外拓展 · 地理、交通与世界贸易');
  const labels = {
    play: pair('Play voyage', '播放航程'),
    pauseTrip: pair('Pause voyage', '暂停航程'),
    replayTrip: pair('Replay voyage', '重播航程'),
    finishTrip: pair('Show arrival', '查看到港'),
    returnToStart: pair('Back to departure', '回到出发点'),
    noQueue: pair('Canal traffic flows without a closure.', '运河正常通航。'),
    queue: pair('{n} ships join the queue during the closure.', '封航期间，有 {n} 艘船加入队伍。'),
    onTime: pair('Delivery is on schedule.', '货物准时送达。'),
    late: pair('Delivery is {n} behind the original plan.', '到货比原计划晚 {n}。'),
    stocked: pair('The shelves stay stocked.', '货架一直有货。'),
    empty: pair('The shelves are empty for {n}.', '货架断货 {n}。'),
    docked: pair('Ready at Shanghai.', '货轮在上海待发。'),
    underway: pair('The ship is underway.', '货轮正在航行。'),
    waiting: pair('The ship is waiting at Suez.', '货轮在苏伊士运河口等待。'),
    delivered: pair('★ Cargo delivered to Rotterdam.', '★ 货物已运抵鹿特丹。'),
    arrivedEmpty: pair('The ship reached Rotterdam with no cargo.', '货轮空载抵达鹿特丹。'),
    noBoxes: pair('No boxes loaded', '尚未装箱'),
    restartShirt: pair('Make another shirt', '再做一件T恤'),
    partGroup: pair('Phone parts', '手机零件'),
    stageGroup: pair('Shirt stages', 'T恤制作与运输环节'),
    metricGroup: pair('Trade measurement', '贸易统计口径'),
    rippleGroup: pair('Shipping delays and store stock', '船运延误与商店库存'),
    voiceControl: pair('Read-aloud voice', '朗读声音')
  };

  const state = {part:0, boxes:2, cape:false, closure:0, reserve:4, day:0, shirt:0, stamped:false, metric:0};
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let playing = false;
  let phoneAnimations = [];
  let craneAnimations = [];

  const port = {
    shanghai: [121.97, 30.63],
    malacca: [102.5, 2.4],
    suez: [32.55, 29.93],
    cape: [18.45, -34.36],
    rotterdam: [4.12, 51.95]
  };
  const firstLeg = [port.shanghai, [124, 25.7], [120.2, 20.7], [111.2, 11.4], [105.2, 2], [104, 1.2], port.malacca, [97, 5.6], [82, 5.3]];
  const suezApproach = [...firstLeg, [66, 9], [51, 12], [44, 12.5], [42, 15.5], [39, 20], [35.4, 25], [34, 27.8], port.suez];
  const suezRoute = [...suezApproach, [32.3, 31.3], [28, 34.1], [18.9, 34.9], [13, 36.4], [6, 37.3], [-5.6, 35.95], [-10.4, 38.1], [-10.4, 45.8], [-5.2, 49], [1.5, 50.8], port.rotterdam];
  const capeRoute = [...firstLeg, [66, -7], [50.7, -26.7], [35.8, -32.1], [24.8, -35.8], [18.4, -36.6], [12.5, -29.2], [4, -14.3], [-8.4, -2.8], [-19.6, 11.2], [-20.5, 28.5], [-10.4, 38.1], [-10.4, 45.8], [-5.2, 49], [1.5, 50.8], port.rotterdam];
  const pathOf = points => points.map(([lon, lat], index) => `${index === 0 ? 'M' : 'L'}${lon},${-lat}`).join(' ');
  const pathDistance = points => points.slice(1).reduce((length, point, index) => length + Math.hypot(point[0] - points[index][0], point[1] - points[index][1]), 0);
  const model = () => {
    const waiting = state.cape ? 0 : state.closure;
    const time = state.cape ? 34 : 26 + waiting;
    const cost = state.cape ? 105 : 80 + 2 * waiting;
    const delay = time - 26;
    return {waiting, time, cost, delay, queue:2 * state.closure, empty:Math.max(0, delay - state.reserve)};
  };

  function setSpread() {
    const spacing = $('spread').valueAsNumber;
    const fraction = spacing / 100;
    document.querySelectorAll('#phone-drawing [data-piece]').forEach(element => {
      const [x, y] = parts[Number(element.dataset.piece)].spread;
      element.style.setProperty('--piece-x', `${x * fraction}px`);
      element.style.setProperty('--piece-y', `${y * fraction}px`);
    });
    $('phone-guides').setAttribute('transform', `translate(220 183) scale(${fraction})`);
    put('spread-value', percent(spacing));
    $('spread').setAttribute('aria-valuetext', Lab.L(percent(spacing)));
  }

  function revealPhone() {
    phoneAnimations.forEach(animation => animation.cancel());
    $('spread').value = 100;
    setSpread();
    if (reduceMotion.matches) return;
    const pieces = [...document.querySelectorAll('[data-piece]')];
    phoneAnimations = pieces.map(element => {
      const index = Number(element.dataset.piece);
      const [x, y] = parts[index].spread;
      return element.animate([{transform:'translate(0,0)'}, {transform:`translate(${x}px,${y}px)`}], {
        duration:1300, delay:55 * index, easing:'cubic-bezier(.17,.74,.19,1)', fill:'backwards'
      });
    });
    phoneAnimations.push($('phone-guides').animate([{opacity:0}, {opacity:1}], {duration:1200, easing:'ease-in'}));
  }

  function renderPart(drawRoute = false) {
    const part = parts[state.part];
    put('part-title', part.title);
    put('part-route', part.route);
    put('part-detail', part.detail);
    const buttons = [...$('piece-buttons').children];
    buttons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(state.part === index));
      button.textContent = Lab.L(parts[index].title);
    });
    document.querySelectorAll('[data-piece]').forEach(element => element.classList.toggle('picked', Number(element.dataset.piece) === state.part));
    $('phone-guides').querySelectorAll('line').forEach((line, index) => line.classList.toggle('picked', index === state.part));
    if (!drawRoute) return;
    const assembly = [113.6, 34.7];
    const drawCurves = part.routes.flatMap(origins => [...origins.slice(1), assembly].map(([x2, y2], index) => {
      const [x1, y1] = origins[index];
      const reach = Math.max(5, Math.min(20, Math.hypot(x2 - x1, y2 - y1) * .32));
      return `M${x1} ${-y1} Q${(x1 + x2) / 2 - reach} ${-(y1 + y2) / 2 - reach} ${x2} ${-y2}`;
    }));
    const routes = $('parts-routes');
    routes.style.setProperty('--route-color', part.color);
    routes.replaceChildren(...drawCurves.flatMap(d => [
      svg('path', {d, class:'part-glow'}),
      svg('path', {d, class:'part-trace', pathLength:100, 'marker-end':'url(#part-arrow)'})
    ]));
    const defs = svg('defs', {});
    const arrow = svg('marker', {id:'part-arrow', viewBox:'0 0 6 6', refX:4, refY:3, markerWidth:3.5, markerHeight:3.5, orient:'auto-start-reverse'});
    arrow.append(svg('path', {d:'M0 0 6 3 0 6z', fill:part.color}));
    defs.append(arrow);
    routes.prepend(defs);
    [...part.routes.flat(), assembly].forEach(([x, y]) => routes.append(svg('circle', {cx:x, cy:-y, r:2.3, class:'part-dot'})));
  }

  function selectPart(index) {
    state.part = index;
    renderPart(true);
  }

  function drawContainers() {
    const palette = ['#eb9a7a','#6cc6ba','#e7be7a','#94addb','#8ed0a1','#d69bc9'];
    const slots = palette.map((color, index) => {
      const x = 176 + (index % 3) * 71;
      const y = 171 - Math.floor(index / 3) * 21;
      const box = svg('g', {class:index < state.boxes ? 'container loaded' : 'container'});
      box.append(svg('rect', {x, y, width:65, height:19, rx:2, fill:color}));
      box.append(svg('path', {d:Array.from({length:8}, (_, rib) => `M${x + 6 + 7 * rib},${y + 3}v13`).join(' '), class:'container-ribs'}));
      return box;
    });
    $('cargo-slots').replaceChildren(...slots);
    return slots;
  }

  function renderCargo() {
    put('cargo-count', cargoText(state.boxes));
    $('unload').setAttribute('aria-disabled', String(state.boxes === 0));
    $('load').setAttribute('aria-disabled', String(state.boxes === 6));
  }

  function lowerContainer(slot, index) {
    craneAnimations.forEach(animation => animation.cancel());
    if (reduceMotion.matches) return;
    const x = 176 + (index % 3) * 71 + 32.5;
    const y = 171 - Math.floor(index / 3) * 21;
    const lift = y - 94;
    const timing = {duration:950, easing:'cubic-bezier(.3,.02,.2,1)'};
    $('crane-trolley').setAttribute('transform', `translate(${x} 0)`);
    $('crane-hoist').setAttribute('transform', `translate(${x} 0)`);
    $('crane-cable').setAttribute('y2', y - 1);
    craneAnimations = [
      slot.animate([{transform:`translateY(${-lift}px)`}, {transform:'translateY(0)'}], timing),
      $('crane-cable').animate([{transform:`scaleY(${(94 - 68) / (y - 1 - 68)})`}, {transform:'scaleY(1)'}], timing)
    ];
    $('crane-hoist').classList.add('working');
    const cable = craneAnimations[1];
    cable.onfinish = () => {
      if (craneAnimations[1] === cable) $('crane-hoist').classList.remove('working');
    };
    cable.oncancel = cable.onfinish;
  }

  function loadBox(change) {
    const next = state.boxes + change;
    if (next < 0 || next > 6) return;
    state.boxes = next;
    craneAnimations.forEach(animation => animation.cancel());
    const slots = drawContainers();
    if (change > 0) lowerContainer(slots[next - 1], next - 1);
    renderCargo();
    renderVoyage();
  }

  function updateShip(summary) {
    const line = $(state.cape ? 'sea-cape' : 'sea-suez');
    const totalLength = line.getTotalLength();
    const distanceToCanal = pathDistance(suezApproach);
    const travel = state.cape ? totalLength * state.day / summary.time
      : state.day <= 18 ? distanceToCanal * state.day / 18
      : distanceToCanal + (totalLength - distanceToCanal) * Math.max(0, state.day - 18 - summary.waiting) / 8;
    const point = line.getPointAtLength(Math.min(totalLength, travel));
    $('ship-marker').setAttribute('transform', `translate(${point.x} ${point.y})`);
    const day = Math.floor(state.day);
    $('voyage-day').value = day;
    $('voyage-day').setAttribute('aria-valuetext', Lab.L(dayOfVoyage(day)));
    put('voyage-value', dayOfVoyage(day));
    const arrival = state.boxes ? labels.delivered : labels.arrivedEmpty;
    put('voyage-status', state.day >= summary.time ? arrival
      : state.day === 0 ? labels.docked
      : summary.waiting && state.day >= 18 && state.day < 18 + summary.waiting ? labels.waiting
      : labels.underway);
    renderPlayback(summary);
  }

  function infoFrom(summary) {
    const n = (template, duration) => {
      const units = days(duration);
      return pair(template.en.replace('{n}', units.en), template.zh.replace('{n}', units.zh));
    };
    return [
      summary.queue ? format(labels.queue, summary.queue) : labels.noQueue,
      summary.delay ? n(labels.late, summary.delay) : labels.onTime,
      summary.empty ? n(labels.empty, summary.empty) : labels.stocked
    ];
  }

  function renderVoyage() {
    const summary = model();
    const [queue, arrival, shelf] = infoFrom(summary);
    for (const [id, value] of [['suez', !state.cape], ['cape', state.cape]]) {
      $(id).setAttribute('aria-pressed', String(value));
      $(id).classList.toggle('active', value);
      $(`sea-${id}`).classList.toggle('chosen-route', value);
    }
    $('canal-block').style.display = state.closure ? '' : 'none';
    put('closure-value', days(state.closure));
    put('reserve-value', days(state.reserve));
    $('closure').setAttribute('aria-valuetext', Lab.L(days(state.closure)));
    $('reserve').setAttribute('aria-valuetext', Lab.L(days(state.reserve)));
    put('trip-days', days(summary.time));
    put('trip-cost', credits(summary.cost));
    put('box-cost', state.boxes ? credits(Math.round(summary.cost / state.boxes * 10) / 10) : labels.noBoxes);
    put('queue-result', queue);
    put('arrival-result', arrival);
    put('shelf-result', shelf);
    const createMarks = (count, label) => Array.from({length:count}, (_, index) => {
      const mark = document.createElement('span');
      mark.className = label(index);
      return mark;
    });
    $('queue-ships').replaceChildren(...createMarks(summary.queue, () => 'queue-ship'));
    $('shelf-days').replaceChildren(...createMarks(Math.max(summary.delay, state.reserve), day => {
      if (day >= state.reserve) return 'stock-day empty-day';
      return day >= summary.delay ? 'stock-day spare-day' : 'stock-day';
    }));
    $('voyage-day').max = summary.time;
    state.day = Math.min(state.day, summary.time);
    updateShip(summary);
  }

  function renderPlayback(summary = model()) {
    const arrived = state.day >= summary.time;
    const label = reduceMotion.matches ? (arrived ? labels.returnToStart : labels.finishTrip)
      : (playing ? labels.pauseTrip : arrived ? labels.replayTrip : labels.play);
    put('sail', label);
  }

  function stopVoyage() {
    cancelAnimationFrame(frame);
    frame = 0;
    playing = false;
    renderPlayback();
  }

  function playVoyage() {
    if (playing) {
      stopVoyage();
      return;
    }
    const summary = model();
    if (reduceMotion.matches) {
      state.day = state.day >= summary.time ? 0 : summary.time;
      updateShip(summary);
      return;
    }
    if (state.day >= summary.time) state.day = 0;
    playing = true;
    renderPlayback();
    const startDay = state.day;
    const startTime = performance.now();
    const tick = now => {
      state.day = Math.min(summary.time, startDay + (now - startTime) / 145);
      updateShip(summary);
      if (state.day < summary.time) frame = requestAnimationFrame(tick);
      else stopVoyage();
    };
    frame = requestAnimationFrame(tick);
  }

  function updateMotion() {
    $('replay-phone').hidden = reduceMotion.matches;
    if (reduceMotion.matches) {
      stopVoyage();
      [...phoneAnimations, ...craneAnimations, ...$('shirt-drawing').getAnimations({subtree:true})].forEach(animation => animation.cancel());
    }
    renderPlayback();
  }

  function renderShirt(animate = false) {
    const step = stops[state.shirt];
    renderChoices('shirt-steps', stops, state.shirt);
    put('shirt-place', step.place);
    put('shirt-story', step.story);
    put('shirt-next', state.stamped ? labels.restartShirt : step.next);
    $('shirt-sticker').hidden = !state.stamped;
    document.querySelectorAll('[data-art]').forEach(art => {
      const active = Number(art.dataset.art) === state.shirt;
      art.style.display = active ? '' : 'none';
      if (active && animate && !reduceMotion.matches) {
        art.animate([{opacity:.4, transform:'translateY(6px)'}, {opacity:1, transform:'translateY(0)'}], {duration:260, easing:'ease-out'});
      }
    });
  }

  function renderChoices(id, items, selection) {
    [...$(id).children].forEach((button, index) => {
      button.textContent = Lab.L(items[index].name);
      button.setAttribute('aria-pressed', String(index === selection));
    });
  }

  function renderMetric() {
    const metric = metrics[state.metric];
    renderChoices('metric-buttons', metrics, state.metric);
    $('trade-fill').style.width = `${metric.share}%`;
    put('metric-detail', metric.detail);
  }

  function initMap() {
    $('sea-suez').setAttribute('d', pathOf(suezRoute));
    $('sea-cape').setAttribute('d', pathOf(capeRoute));
    const labelsAt = [[-3, -7], [-2, 9], [-7, 7], [-1, -7], [7, -4]];
    Object.values(port).forEach(([x, y], index) => {
      const [dx, dy] = labelsAt[index];
      const key = svg('g', {class:'port-pin'});
      key.append(svg('path', {d:`M${x},${-y}l${dx},${dy}`}), svg('circle', {cx:x + dx, cy:-y + dy, r:4.1}));
      const number = svg('text', {x:x + dx, y:-y + dy});
      number.textContent = index + 1;
      key.append(number);
      $('port-pins').append(key);
    });
  }

  function registerReadAloud() {
    const words = [...Object.values(labels), footerText, lessonTitle];
    parts.forEach(part => words.push(part.title, part.route, part.detail));
    stops.forEach(stop => words.push(stop.name, stop.place, stop.story, stop.next));
    metrics.forEach(metric => words.push(metric.name, metric.detail));
    for (let value = 0; value <= 100; value += 5) words.push(percent(value));
    for (let value = 0; value <= 36; value++) words.push(days(value), dayOfVoyage(value));
    for (let value = 0; value <= 6; value++) words.push(cargoText(value));
    Object.keys(port).forEach((_, index) => words.push(pair(String(index + 1), String(index + 1))));
    const costs = [105, ...Array.from({length:11}, (_, value) => 80 + value * 2)];
    costs.forEach(cost => {
      words.push(credits(cost));
      for (let count = 1; count <= 6; count++) words.push(credits(Math.round(cost / count * 10) / 10));
    });
    for (let daysClosed = 0; daysClosed <= 10; daysClosed++) {
      words.push(...infoFrom({queue:2 * daysClosed, delay:daysClosed, empty:daysClosed}));
    }
    const htmlText = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent.trim();
    };
    document.querySelectorAll('[data-zh], [data-zh-html]').forEach(element => {
      if (element.dataset.zhHtml) words.push(pair(htmlText(element.dataset.enHtml || element.innerHTML), htmlText(element.dataset.zhHtml)));
      else words.push(pair(element.dataset.en || element.textContent.trim(), element.dataset.zh));
    });
    const rows = entries => entries.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
    Lab.readAll(() => rows(words).filter(([value]) => !value.includes('{n}')));
    if (Lab.collectAll) {
      const {q, right, wrong, nextQ, done, again} = Lab.UI;
      const statuses = [right, nextQ, again];
      for (let i = 0; i <= quiz.length; i++) {
        if (i > 0) statuses.push(pair(q.en.replace('{n}', i).replace('{t}', quiz.length), q.zh.replace('{n}', i).replace('{t}', quiz.length)));
        statuses.push(pair(done.en.replace('{s}', i).replace('{t}', quiz.length), done.zh.replace('{s}', i).replace('{t}', quiz.length)));
      }
      Lab.registerPool(rows([...statuses, ...quiz.flatMap(question => {
        const answer = question.options[question.answer];
        return [question.q, ...question.options, question.explain, pair(wrong.en + answer.en, wrong.zh + answer.zh)];
      })]));
    }
  }

  function previewOnce(element, show) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (!reduceMotion.matches) show();
    }, {threshold:.25});
    observer.observe(element);
  }

  Lab.ready(() => {
    const group = $('piece-buttons');
    parts.forEach(({color, spread:[x, y]}, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cargo-button piece-button';
      button.style.setProperty('--piece-color', color);
      button.onclick = () => selectPart(index);
      group.append(button);
      $('phone-guides').append(svg('line', {x1:0, y1:0, x2:x, y2:y, stroke:color}));
    });
    $('phone-drawing').onclick = event => {
      const piece = event.target.closest('[data-piece]');
      if (piece) selectPart(Number(piece.dataset.piece));
    };
    $('spread').oninput = () => {
      phoneAnimations.forEach(animation => animation.cancel());
      setSpread();
    };
    $('replay-phone').onclick = revealPhone;
    reduceMotion.addEventListener('change', updateMotion);
    updateMotion();
    revealPhone();
    renderPart(true);

    initMap();
    drawContainers();
    previewOnce($('port-drawing'), () => {
      $('port-drawing').classList.add('port-preview');
      const last = state.boxes - 1;
      if (last >= 0 && craneAnimations.length === 0) lowerContainer($('cargo-slots').children[last], last);
    });
    $('load').onclick = () => loadBox(1);
    $('unload').onclick = () => loadBox(-1);
    const chooseRoute = cape => {
      if (state.cape === cape) return;
      stopVoyage();
      state.cape = cape;
      state.day = 0;
      renderVoyage();
    };
    $('suez').onclick = () => chooseRoute(false);
    $('cape').onclick = () => chooseRoute(true);
    $('closure').oninput = () => {
      stopVoyage();
      state.closure = $('closure').valueAsNumber;
      renderVoyage();
    };
    $('reserve').oninput = () => {
      state.reserve = $('reserve').valueAsNumber;
      renderVoyage();
    };
    $('voyage-day').oninput = () => {
      stopVoyage();
      state.day = $('voyage-day').valueAsNumber;
      updateShip(model());
    };
    $('incident').onclick = () => {
      stopVoyage();
      state.cape = false;
      state.closure = 6;
      state.day = 18;
      $('closure').value = state.closure;
      renderVoyage();
    };
    $('sail').onclick = playVoyage;
    const buildChoices = (id, items, select) => items.forEach((_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cargo-button';
      button.onclick = () => select(index);
      $(id).append(button);
    });
    buildChoices('shirt-steps', stops, index => {
      if (state.shirt === index) return;
      state.shirt = index;
      state.stamped = false;
      renderShirt(true);
    });
    buildChoices('metric-buttons', metrics, index => {
      state.metric = index;
      renderMetric();
    });
    $('shirt-next').onclick = () => {
      if (state.stamped) {
        state.shirt = 0;
        state.stamped = false;
      } else if (state.shirt === stops.length - 1) {
        state.stamped = true;
      } else {
        state.shirt++;
      }
      renderShirt(true);
    };

    previewOnce($('shirt-drawing'), () => $('shirt-drawing').classList.add('shirt-preview'));

    registerReadAloud();
    Lab.quiz($('quiz'), quiz, {count:quiz.length});
    const quizHost = $('quiz');
    quizHost.querySelector('.feedback').setAttribute('role', 'status');
    quizHost.querySelector('.explain').id = 'quiz-explanation';
    quizHost.querySelector('.qnext').setAttribute('aria-describedby', 'quiz-explanation');
    quizHost.querySelector('.qtext').tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizHost.querySelector('.qnext').focus({preventScroll:event.detail !== 0});
      if (event.target.closest('.qnext')) quizHost.querySelector('.qtext').focus();
    });
    Lab.onLang(() => {
      if (!Lab.topic) document.title = `${Lab.L(lessonTitle)} · ${Lab.L(Lab.UI.home)}`;
      group.setAttribute('aria-label', Lab.L(labels.partGroup));
      $('shirt-steps').setAttribute('aria-label', Lab.L(labels.stageGroup));
      $('metric-buttons').setAttribute('aria-label', Lab.L(labels.metricGroup));
      document.querySelector('.ripple').setAttribute('aria-label', Lab.L(labels.rippleGroup));
      for (const [selector, label] of [['.lab-voice', labels.voiceControl], ['.lab-theme', Lab.UI.theme]]) {
        const button = document.querySelector(selector);
        button.setAttribute('aria-label', Lab.L(label));
        button.title = Lab.L(label);
      }
      document.querySelector('.lab-nav .home').setAttribute('aria-label', Lab.L(Lab.UI.home));
      document.querySelectorAll('.lab-lang button').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      });
      const footer = document.querySelector('.lab-footer > p');
      if (footer) footer.textContent = Lab.L(footerText);
      renderPart();
      renderCargo();
      renderVoyage();
      renderShirt();
      renderMetric();
      put('spread-value', percent($('spread').valueAsNumber));
      $('spread').setAttribute('aria-valuetext', Lab.L(percent($('spread').valueAsNumber)));
    });
  });
})();
