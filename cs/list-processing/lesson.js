(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const L = text => Lab.L(text);
  const temp = value => `${String(value).replace('-', '−')} °C`;
  const clock = index => `${String(index * 3).padStart(2, '0')}:00`;
  const signed = value => String(value).replace('-', '−');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const daySamples = [17, 16, 14, 19, 23, 27, 24, 20];
  const afternoon = [24, 30, 27, 25];
  const dayTicks = [10, 20, 30];
  const benchTicks = [-10, 0, 10, 20, 30];
  const ops = {
    append: {icon: '+', text: pair('Append sample', '追加读数')},
    read: {icon: '↗', text: pair('Read index', '按索引读取')},
    loop: {icon: '↻', text: pair('Loop for maximum', '循环找最大值')}
  };
  const cases = [
    {name: pair('Afternoon · [16, 22, 18]', '午后 · [16, 22, 18]'), values: [16, 22, 18], incoming: 24, expected: 22},
    {name: pair('Equal highs · [20, 26, 26, 19]', '并列最高 · [20, 26, 26, 19]'), values: [20, 26, 26, 19], incoming: 21, expected: 26},
    {name: pair('One cold reading · [−4]', '一次低温读数 · [−4]'), values: [-4], incoming: -6, expected: -4},
    {name: pair('Empty list · []', '空列表 · []'), values: [], incoming: 12, expected: null}
  ];
  const incomingValues = [-6, 0, 12, 18, 21, 24, 28, 30];
  const copy = {
    dayHint: pair('Set the temperature, then record it at the next time.', '调好气温，再记录到下一个时刻。'),
    dayFull: pair('Clear the list to record your own day.', '清空列表，记录你自己的一天。'),
    dayPick: pair('Pick a card to read it by index.', '选一张卡片，就能按索引取值。'),
    dayEmpty: pair('The list is empty. Your first sample goes in position 1.', '列表为空。第一条读数将放在位置 1。'),
    pauseDemo: pair('Pause day', '暂停一天的演示'),
    resumeDemo: pair('Resume day', '继续演示'),
    replay: pair('Replay day', '重播这一天'),
    showDay: pair('Show the sample day', '显示示例记录'),
    ready: pair('The cursor is ready.', '游标已就位。'),
    stepHelp: pair('Step moves the cursor by one action.', '点按“单步运行”，游标就执行一个动作。'),
    emptyProgram: pair('Add a block to start a program.', '添加一块积木，开始搭程序。'),
    wait: pair('Waiting', '待运行'),
    missing: pair('No item at this index.', '这个索引对应的位置没有元素。'),
    empty: pair('No readings', '没有读数'),
    emptyDetail: pair('The loop has nothing to visit.', '列表是空的，循环没有元素可读。'),
    keptOrder: pair('The plot added a point. Earlier positions stayed the same.', '图上多了一个点。原有元素的位置没有变。'),
    first: pair('This is the first value, so it becomes the maximum so far.', '这是第一个值，先把它记为当前最大值。'),
    higher: pair('This value is higher. Update the maximum.', '这个值更大，更新当前最大值。'),
    tie: pair('Same value. Keep the first position.', '两个值相等，保留第一次出现的位置。'),
    lower: pair('This value is lower. Keep the maximum.', '这个值更小，当前最大值不变。'),
    done: pair('The loop visited every item.', '循环已经读过每个元素。'),
    finished: pair('Program finished', '程序已运行完毕'),
    droppedOutside: pair('Drop a block between rows, or tap it to add it.', '把积木放到行与行之间，或点按积木来添加。'),
    run: pair('Run', '连续运行'),
    again: pair('Run again', '重新运行'),
    pause: pair('Pause', '暂停'),
    add: label => pair(`Add block: ${label.en}`, `添加积木：${label.zh}`),
    up: label => pair(`Move up: ${label.en}`, `上移：${label.zh}`),
    down: label => pair(`Move down: ${label.en}`, `下移：${label.zh}`),
    remove: label => pair(`Remove: ${label.en}`, `移除：${label.zh}`),
    count: n => pair(`${n} ${n === 1 ? 'reading' : 'readings'}`, `${n} 个读数`),
    index: n => pair(`Index ${n}`, `索引 ${n}`),
    emptyCard: n => pair(`Empty slot at index ${n}.`, `索引 ${n} 处为空。`),
    number: n => pair(n < 0 ? `minus ${Math.abs(n)}` : String(n), n < 0 ? `负 ${Math.abs(n)}` : String(n)),
    numeric: n => pair(`${n < 0 ? 'minus ' : ''}${Math.abs(n)} degrees Celsius`, `${n < 0 ? '负 ' : ''}${Math.abs(n)} 摄氏度`),
    card: (n, value) => pair(`Index ${n}. ${copy.numeric(value).en}.`, `索引 ${n}，${copy.numeric(value).zh}。`),
    hour: value => pair(`${value}:00`, `${Number(value)} 点`),
    atTime: (n, value) => pair(`Index ${n + 1} holds ${copy.numeric(value).en}, recorded at ${clock(n)}.`, `索引 ${n + 1} 对应 ${n * 3} 点，气温 ${copy.numeric(value).zh}。`),
    read: i => pair(`Read index ${i}.`, `读取索引 ${i}。`),
    appended: i => pair(`Appended at index ${i}.`, `已追加到索引 ${i}。`),
    visited: i => pair(`Loop visited index ${i}.`, `循环读到索引 ${i}。`),
    walking: value => pair(`${copy.numeric(value).en} so far`, `目前为 ${copy.numeric(value).zh}`),
    interval: n => pair(`${n} ${n === 1 ? 'hour' : 'hours'}`, `${n} 小时`),
    sampleMark: logged => logged ? pair('Logged', '已记录') : pair('Skipped', '未采样'),
    intervalResult: values => pair(
      `Logged ${values.join(', ')}. The highest recorded was ${copy.numeric(Math.max(...values)).en}.`,
      `记录的读数是 ${values.join('、')}。最高记录是 ${copy.numeric(Math.max(...values)).zh}。`
    ),
    active: pair('Cursor here.', '游标在这里。'),
    best: pair('First highest reading in the latest scan.', '本轮扫描中最早出现的最高读数。')
  };

  function setSpeech(el, text) {
    const phrase = JSON.stringify([L(text)]);
    if (el.dataset.readPara !== phrase) el.dataset.readPara = phrase;
    if (el.lang !== Lab.lang) el.lang = Lab.lang;
  }

  function readable(el, text, visible) {
    const spoken = L(text);
    const shown = visible ?? spoken;
    const phrase = JSON.stringify([spoken]);
    if (el.dataset.readPara === phrase && el.dataset.lpVisible === shown && el.lang === Lab.lang) return;
    el.textContent = shown;
    setSpeech(el, text);
    el.dataset.lpVisible = shown;
  }

  function observeView(el, update) {
    if (!window.IntersectionObserver) {
      update(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => update(entry.isIntersecting), {threshold: 0.25});
    observer.observe(el);
  }

  function plot(id, {count, min, max, ticks}) {
    const host = $(id);
    const x = index => index * 100 / (count - 1);
    const y = value => (max - value) * 100 / (max - min);
    const labels = ticks.map(tick => {
      const line = document.createElement('div');
      const label = document.createElement('span');
      line.className = 'lp-gridline';
      line.style.top = `${y(tick)}%`;
      line.append(label);
      host.append(line);
      return label;
    });
    Lab.onLang(() => labels.forEach((label, i) => readable(label, copy.number(ticks[i]), signed(ticks[i]))));
    host.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline></polyline><polyline pathLength="1"></polyline></svg>');
    const [line, tail] = host.querySelectorAll('polyline');
    let fill;
    if (id === 'day-plot') {
      line.insertAdjacentHTML('beforebegin', '<defs><linearGradient id="day-fill" x2="0" y2="1"><stop stop-color="#98ffe3" stop-opacity=".28"/><stop offset="1" stop-color="#98ffe3" stop-opacity=".025"/></linearGradient></defs><polygon></polygon>');
      fill = host.querySelector('polygon');
    }
    const dots = Array.from({length: count}, (_, i) => {
      const dot = document.createElement('span');
      dot.className = 'lp-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.style.left = `${x(i)}%`;
      dot.hidden = true;
      host.append(dot);
      return dot;
    });
    return (values, active = -1, best = -1, added = false) => {
      const points = values.map((value, i) => `${x(i)},${y(value)}`);
      if (fill) fill.setAttribute('points', values.length > 1 ?
        `0,100 ${points.join(' ')} ${x(values.length - 1)},100` : '');
      const drawTail = added && values.length > 1;
      line.setAttribute('points', (drawTail ? points.slice(0, -1) : points).join(' '));
      tail.setAttribute('points', drawTail ? points.slice(-2).join(' ') : '');
      if (drawTail && !reduced.matches) {
        tail.getAnimations().forEach(animation => animation.cancel());
        tail.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], {duration: 500, easing: 'ease-out'});
      }
      dots.forEach((dot, i) => {
        dot.hidden = i >= values.length;
        if (dot.hidden) return;
        dot.style.top = `${y(values[i])}%`;
        dot.classList.toggle('is-active', i === active);
        dot.classList.toggle('is-best', i === best);
        dot.classList.toggle('is-new', added && i === values.length - 1);
      });
    };
  }

  function makeSlots(host, count, pick) {
    return Array.from({length: count}, (_, i) => {
      const slot = document.createElement(pick ? 'button' : 'div');
      slot.className = 'lp-slot';
      slot.innerHTML = '<span></span><b></b><strong aria-hidden="true" hidden>★</strong>';
      if (pick) {
        slot.type = 'button';
        slot.onclick = () => pick(i);
      }
      host.append(slot);
      return slot;
    });
  }

  function showSlots(slots, values, active, best = -1, added = false) {
    slots.forEach((slot, i) => {
      const value = values[i];
      const filled = value !== undefined;
      slot.classList.toggle('is-empty', !filled);
      slot.classList.toggle('is-picked', i === active);
      slot.classList.toggle('is-best', i === best);
      slot.classList.toggle('land', added && i === values.length - 1);
      readable(slot.children[0], copy.index(i + 1), `#${i + 1}`);
      slot.children[2].hidden = i !== best;
      const speech = filled ? copy.card(i + 1, value) : copy.emptyCard(i + 1);
      const extra = (i === active ? ` ${L(copy.active)}` : '') + (i === best ? ` ${L(copy.best)}` : '');
      const spoken = filled ? copy.numeric(value) : copy.emptyCard(i + 1);
      readable(slot.children[1], spoken, filled ? temp(value) : '—');
      if (slot.tagName === 'BUTTON') {
        slot.disabled = !filled;
        slot.setAttribute('aria-pressed', String(i === active));
        slot.setAttribute('aria-label', L(speech));
      } else {
        slot.setAttribute('role', 'img');
        slot.setAttribute('aria-label', L(speech) + extra);
      }
    });
  }

  function setupStation() {
    const draw = plot('day-plot', {count: 8, min: 8, max: 36, ticks: dayTicks});
    const slots = makeSlots($('day-slots'), 8, i => {
      if (mode === 'playing') mode = 'paused';
      selected = i;
      render();
    });
    const slider = $('day-temp');
    let values = reduced.matches ? [...daySamples] : daySamples.slice(0, 1);
    let selected = -1;
    let mode = reduced.matches ? 'complete' : 'playing';
    let inView = false;
    let timer;

    function render(added = false) {
      const full = values.length === daySamples.length;
      const shown = Math.max(0, selected < 0 ? values.length - 1 : selected);
      $('sky').dataset.phase = shown;
      readable($('day-clock'), copy.hour(clock(shown).slice(0, 2)), clock(shown));
      showSlots(slots, values, selected, -1, added);
      draw(values, selected < 0 ? values.length - 1 : selected, -1, added);
      readable($('day-count'), copy.count(values.length));
      readable($('day-read'), values.length === 0 ? copy.dayEmpty :
        selected < 0 ? copy.dayPick : copy.atTime(selected, values[selected]));
      readable($('day-temp-value'), copy.numeric(Number(slider.value)), temp(Number(slider.value)));
      slider.setAttribute('aria-valuetext', L(copy.numeric(Number(slider.value))));
      readable($('day-instruction'), full ? copy.dayFull : copy.dayHint);
      const demoLabel = {playing: copy.pauseDemo, paused: copy.resumeDemo, manual: copy.replay, complete: copy.replay};
      readable($('demo'), reduced.matches ? copy.showDay : demoLabel[mode]);
      slider.disabled = full;
      $('sample').setAttribute('aria-disabled', String(full));
      $('clear-day').setAttribute('aria-disabled', String(values.length === 0));
      schedule();
    }

    function schedule() {
      clearTimeout(timer);
      if (mode !== 'playing' || !inView || document.hidden) return;
      timer = setTimeout(() => {
        values.push(daySamples[values.length]);
        if (values.length === daySamples.length) mode = 'complete';
        render(true);
      }, 930);
    }

    $('demo').onclick = () => {
      if (mode === 'playing') mode = 'paused';
      else if (mode === 'paused' && !reduced.matches) {
        selected = -1;
        mode = 'playing';
      } else {
        selected = -1;
        values = reduced.matches ? [...daySamples] : daySamples.slice(0, 1);
        mode = reduced.matches ? 'complete' : 'playing';
      }
      render();
    };
    $('clear-day').onclick = () => {
      if (values.length === 0) return;
      mode = 'manual';
      selected = -1;
      values = [];
      render();
    };
    $('sample').onclick = () => {
      if (values.length === daySamples.length) return;
      mode = 'manual';
      selected = values.length;
      values.push(Number(slider.value));
      render(true);
    };
    slider.oninput = () => {
      if (mode === 'playing') mode = 'paused';
      render();
    };
    reduced.addEventListener('change', event => {
      if (event.matches && mode === 'playing') mode = 'paused';
      render();
    });
    observeView($('sky'), visible => {
      inView = visible;
      schedule();
    });
    document.addEventListener('visibilitychange', schedule);
    Lab.onLang(() => render());
  }

  function setupBench() {
    const draw = plot('bench-plot', {count: 5, min: -13, max: 35, ticks: benchTicks});
    const slots = makeSlots($('bench-slots'), 5);
    const program = $('program');
    const palette = $('palette');
    const caseSelect = $('case-select');
    const indexSelect = $('read-index');
    const incomingSelect = $('incoming');
    let order = ['read', 'loop'];
    let input = cases[0];
    let indexToRead = 2;
    let incoming = input.incoming;
    let timer = 0;
    let autoPending = !reduced.matches;
    let inView = false;
    let previewing = false;
    let trace;

    function reset() {
      autoPending = false;
      stop();
      trace = {
        values: [...input.values], pc: 0, position: 0, active: -1, best: -1,
        line: -1, maxDone: false, readResult: copy.wait,
        event: order.length ? copy.ready : copy.emptyProgram,
        detail: order.length ? copy.stepHelp : null
      };
    }

    function render(added = false) {
      const {values, active, best, line, pc, maxDone, readResult, event, detail} = trace;
      const finished = pc >= order.length;
      draw(values, active, best, added);
      showSlots(slots, values, active, best, added);
      readable($('bench-count'), copy.count(values.length));
      readable($('read-output'), readResult.text ?? readResult, readResult.visible);
      if (best >= 0) {
        const value = values[best];
        const shown = maxDone ? temp(value) : L(pair(`${temp(value)} so far`, `目前为 ${temp(value)}`));
        readable($('max-output'), maxDone ? copy.numeric(value) : copy.walking(value), shown);
      } else readable($('max-output'), maxDone ? copy.empty : copy.wait);
      readable($('trace-event'), event);
      if (detail) readable($('trace-detail'), detail);
      $('trace-detail').hidden = !detail;
      $('trace-done').hidden = !(finished && order.length);
      readable($('trace-done'), copy.finished, `★ ${L(copy.finished)}`);
      readable($('expected-max'), input.expected === null ? copy.empty : copy.numeric(input.expected),
        input.expected === null ? undefined : temp(input.expected));
      program.querySelectorAll('.lp-program-row').forEach((row, i) => {
        row.classList.toggle('is-running', i === line);
        row.querySelector('.lp-cursor').textContent = i === line ? '▶' : '·';
        row.querySelector('p').setAttribute('aria-current', i === line ? 'step' : 'false');
      });
      $('step').setAttribute('aria-disabled', String(finished || !!timer));
      $('run').setAttribute('aria-disabled', String(!order.length));
      readable($('run'), timer ? copy.pause : finished && order.length ? copy.again : copy.run);
    }

    function step() {
      if (trace.pc >= order.length) return;
      const {values, pc, position, best} = trace;
      const op = order[pc];
      trace.line = pc;
      if (op === 'append') {
        trace.active = values.length;
        values.push(incoming);
        trace.event = copy.appended(values.length);
        trace.detail = copy.keptOrder;
        trace.pc++;
      } else if (op === 'read') {
        const value = values[indexToRead - 1];
        trace.active = value === undefined ? -1 : indexToRead - 1;
        trace.readResult = value === undefined ? copy.missing : {text: copy.numeric(value), visible: temp(value)};
        trace.event = copy.read(indexToRead);
        trace.detail = value === undefined ? copy.missing : copy.card(indexToRead, value);
        trace.pc++;
      } else if (!values.length) {
        trace.event = copy.empty;
        trace.detail = copy.emptyDetail;
        trace.maxDone = true;
        trace.pc++;
      } else {
        const value = values[position];
        trace.active = position;
        trace.event = copy.visited(position + 1);
        if (best < 0 || value > values[best]) {
          trace.best = position;
          trace.detail = best < 0 ? copy.first : copy.higher;
        } else trace.detail = value === values[best] ? copy.tie : copy.lower;
        trace.position++;
        if (trace.position === values.length) {
          trace.maxDone = true;
          trace.pc++;
          trace.detail = pair(`${trace.detail.en} ${copy.done.en}`, `${trace.detail.zh}${copy.done.zh}`);
        }
      }
      if (trace.pc === order.length) stop();
      render(op === 'append');
    }

    function stop() {
      clearInterval(timer);
      timer = 0;
      previewing = false;
      $('trace-log').setAttribute('aria-live', 'polite');
    }

    function drawOptions(select, options, selected) {
      select.replaceChildren(...options.map(({value, text}) => new Option(L(text), value)));
      select.value = selected;
    }

    function drawEditor() {
      drawOptions(caseSelect, cases.map((entry, i) => ({value: i, text: entry.name})), cases.indexOf(input));
      const indices = Array.from({length: 5}, (_, i) => ({value: i + 1, text: copy.index(i + 1)}));
      drawOptions(indexSelect, indices, indexToRead);
      const samples = incomingValues.map(value => ({value, text: pair(temp(value), temp(value))}));
      drawOptions(incomingSelect, samples, incoming);
      palette.replaceChildren();
      for (const [op, {icon, text}] of Object.entries(ops)) {
        const button = document.createElement('button');
        button.className = 'lp-block';
        button.type = 'button';
        button.dataset.op = op;
        button.disabled = order.includes(op);
        readable(button, text, `${icon} ${L(text)}`);
        button.setAttribute('aria-label', L(copy.add(text)));
        button.onclick = event => {
          if (event.detail === 0 || suppressed !== button) insert(op, order.length);
        };
        palette.append(button);
      }
      drawProgram();
    }

    function dropZone(i) {
      const zone = document.createElement('div');
      zone.className = 'lp-drop';
      zone.dataset.insert = i;
      zone.setAttribute('aria-hidden', 'true');
      return zone;
    }

    function drawProgram() {
      program.replaceChildren(dropZone(0));
      order.forEach((op, i) => {
        const {text} = ops[op];
        const row = document.createElement('div');
        row.className = 'lp-program-row';
        row.tabIndex = -1;
        row.innerHTML = '<p class="lp-block"><span class="lp-cursor" aria-hidden="true"></span><b></b></p><div class="lp-row-tools"></div>';
        row.firstElementChild.dataset.op = op;
        readable(row.querySelector('b'), text);
        const tools = row.lastElementChild;
        const actions = [
          {icon: '↑', label: copy.up(text), disabled: i === 0, action: () => move(i, -1)},
          {icon: '↓', label: copy.down(text), disabled: i === order.length - 1, action: () => move(i, 1)},
          {icon: '×', label: copy.remove(text), disabled: false, action: () => {
            order.splice(i, 1);
            refreshEditor();
            palette.querySelector(`[data-op="${op}"]`).focus({preventScroll: true});
          }}
        ];
        for (const {icon, label, disabled, action} of actions) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = icon;
          button.disabled = disabled;
          button.setAttribute('aria-label', L(label));
          button.title = L(label);
          button.onclick = action;
          tools.append(button);
        }
        program.append(row, dropZone(i + 1));
      });
    }

    function refreshEditor() {
      reset();
      drawEditor();
      render();
    }

    function insert(op, i) {
      if (order.includes(op)) return;
      order.splice(i, 0, op);
      refreshEditor();
      program.querySelectorAll('.lp-program-row')[i].focus({preventScroll: true});
    }

    function move(i, offset) {
      const [op] = order.splice(i, 1);
      order.splice(i + offset, 0, op);
      refreshEditor();
      const row = program.querySelectorAll('.lp-program-row')[i + offset];
      const buttons = row.querySelectorAll('button');
      const preferred = buttons[offset < 0 ? 0 : 1];
      (preferred.disabled ? buttons[offset < 0 ? 1 : 0] : preferred).focus({preventScroll: true});
    }

    caseSelect.onchange = () => {
      input = cases[Number(caseSelect.value)];
      incoming = input.incoming;
      incomingSelect.value = incoming;
      reset();
      render();
    };
    indexSelect.onchange = () => {
      indexToRead = Number(indexSelect.value);
      reset();
      render();
    };
    incomingSelect.onchange = () => {
      incoming = Number(incomingSelect.value);
      reset();
      render();
    };
    $('step').onclick = () => {
      autoPending = false;
      if (!timer) step();
    };
    $('run').onclick = () => {
      autoPending = false;
      if (!order.length) return;
      if (timer) {
        stop();
        render();
        return;
      }
      if (trace.pc === order.length) reset();
      timer = setInterval(step, 650);
      step();
    };
    $('rewind').onclick = () => {
      reset();
      render();
    };

    let drag = null;
    let suppressed = null;
    palette.addEventListener('pointerdown', event => {
      const source = event.target.closest('button:not(:disabled)');
      if (!source || event.button !== 0 || !event.isPrimary) return;
      autoPending = false;
      suppressed = null;
      drag = {source, id: event.pointerId, x: event.clientX, y: event.clientY, token: null, target: null};
    });
    function targetAt(event) {
      return document.elementFromPoint(event.clientX, event.clientY)?.closest('.lp-drop');
    }
    window.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.token) {
        if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
        drag.source.setPointerCapture(event.pointerId);
        drag.token = document.createElement('div');
        drag.token.className = 'lp-block lp-drag-token';
        drag.token.dataset.op = drag.source.dataset.op;
        drag.token.textContent = drag.source.textContent;
        drag.token.setAttribute('aria-hidden', 'true');
        document.body.append(drag.token);
        program.classList.add('is-dragging');
      }
      drag.token.style.transform = `translate(${event.clientX + 12}px, ${event.clientY + 12}px)`;
      drag.target?.classList.remove('is-over');
      drag.target = targetAt(event);
      drag.target?.classList.add('is-over');
    });
    function finishDrag(event) {
      if (!drag || (event && event.pointerId !== drag.id)) return;
      const {source, token, target} = drag;
      drag = null;
      if (!token) return;
      suppressed = source;
      const dest = event?.type === 'pointerup' ? targetAt(event) : null;
      token.remove();
      target?.classList.remove('is-over');
      program.classList.remove('is-dragging');
      if (dest) insert(source.dataset.op, Number(dest.dataset.insert));
      else if (event?.type === 'pointerup') {
        stop();
        trace.event = copy.droppedOutside;
        trace.detail = null;
        render();
      }
    }
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    palette.addEventListener('lostpointercapture', finishDrag);
    palette.addEventListener('keydown', event => {
      if (event.key === 'Escape') finishDrag();
    });

    reset();
    autoPending = !reduced.matches;
    observeView($('bench-plot'), visible => {
      inView = visible;
      if (!visible || !autoPending || reduced.matches) return;
      autoPending = false;
      previewing = true;
      $('trace-log').setAttribute('aria-live', 'off');
      timer = setInterval(() => {
        if (inView && !document.hidden) step();
      }, 720);
      render();
    });
    reduced.addEventListener('change', event => {
      if (!event.matches || !previewing) return;
      stop();
      render();
    });
    Lab.onLang(() => {
      finishDrag();
      drawEditor();
      render();
    });
  }

  function setupInterval() {
    const slider = $('interval');
    const columns = afternoon.map((value, i) => {
      const column = document.createElement('div');
      column.className = 'lp-interval-column';
      column.innerHTML = '<b></b><div class="lp-interval-scale" aria-hidden="true"><i></i></div><span class="lp-interval-hour"></span><span class="lp-interval-mark" role="img"></span>';
      column.querySelector('i').style.setProperty('--bar-height', `${value * 100 / 32}%`);
      $('interval-bars').append(column);
      return {column, value, hour: i + 12};
    });
    function render() {
      const spacing = Number(slider.value);
      const values = afternoon.filter((_, i) => i % spacing === 0);
      readable($('interval-value'), copy.interval(spacing));
      slider.setAttribute('aria-valuetext', L(copy.interval(spacing)));
      columns.forEach(({column, value, hour}, i) => {
        const logged = i % spacing === 0;
        column.classList.toggle('is-logged', logged);
        readable(column.firstElementChild, copy.numeric(value), temp(value));
        readable(column.querySelector('.lp-interval-hour'), copy.hour(hour), `${hour}:00`);
        const mark = column.querySelector('.lp-interval-mark');
        readable(mark, copy.sampleMark(logged), logged ? '✓' : '–');
        mark.setAttribute('aria-label', L(copy.sampleMark(logged)));
      });
      readable($('interval-result'), copy.intervalResult(values));
    }
    slider.oninput = render;
    Lab.onLang(render);
  }

  const questions = [
    {
      q: pair('A station records 16 °C, 22 °C, then 18 °C. Which keeps all three in order?', '气象站依次记录了 16 ℃、22 ℃、18 ℃。怎样按原顺序保存三个读数？'),
      options: [pair('Append each reading to a list.', '把每次读数追加到列表末尾。'), pair('Overwrite the same number each time.', '每次用新读数覆盖上一个数。'), pair('Keep only the highest reading.', '只保留最高读数。')],
      answer: 0, explain: pair('The list keeps each new value at the end, preserving the sampling order.', '列表把新值放到末尾，保留原来的采样顺序。')
    },
    {
      q: pair('In the list [16, 22, 18], what does index 2 hold in this lesson?', '在本课中，列表 [16, 22, 18] 的索引 2 对应哪个值？'),
      options: [pair('16', '16'), pair('22', '22'), pair('18', '18')],
      answer: 1, explain: pair('We count positions from 1. The second position holds 22.', '这里从 1 开始编号，所以第二个位置存放的是 22。')
    },
    {
      q: pair('Append 24 to [16, 22, 18]. Where does the new value go?', '向 [16, 22, 18] 追加 24。新值会放在哪个位置？'),
      options: [pair('Index 1', '索引 1'), pair('Index 3', '索引 3'), pair('Index 4', '索引 4')],
      answer: 2, explain: pair('Appending adds a fourth item after the three existing items.', '追加会把新元素放在已有的三个元素之后，成为第 4 项。')
    },
    {
      q: pair('The loop has visited 16 and 22. It visits 18 next. What is the maximum so far?', '循环已经读过 16 和 22，接着读到 18。当前最大值是多少？'),
      options: [pair('18', '18'), pair('22', '22'), pair('16', '16')],
      answer: 1, explain: pair('18 is lower than the current maximum. The loop keeps 22.', '18 比当前最大值小，所以循环保留 22。')
    },
    {
      q: pair('A loop updates its maximum only for higher values. Which index does it keep after scanning [20, 26, 26, 19]?', '循环只在遇到更大值时才更新。它遍历 [20, 26, 26, 19] 后，会记下哪个索引？'),
      options: [pair('Index 2', '索引 2'), pair('Index 3', '索引 3'), pair('Index 4', '索引 4')],
      answer: 0, explain: pair('The second 26 ties the first one. The remembered position stays at index 2.', '第二个 26 与第一个 26 相等，记下的位置仍是索引 2。')
    },
    {
      q: pair('Choose the expected maximum for each input, in order: [−4] and [].', '依次运行 [−4] 和 []，预期的最大值结果分别是什么？'),
      options: [pair('0 °C and 0 °C', '0 ℃ 和 0 ℃'), pair('−4 °C and 0 °C', '−4 ℃ 和 0 ℃'), pair('−4 °C and “No readings”', '−4 ℃ 和“没有读数”')],
      answer: 2, explain: pair('The only item is the maximum of a one-item list. An empty list has no maximum.', '只有一个元素时，该元素就是最大值。空列表没有最大值。')
    },
    {
      q: pair('Start with [16, 22, 18]. Run Loop, then Append 24. What maximum was reported by that loop?', '起始列表是 [16, 22, 18]。先循环找最大值，再追加 24。那次循环报告的最大值是多少？'),
      options: [pair('24', '24'), pair('22', '22'), pair('18', '18')],
      answer: 1, explain: pair('The loop scanned the original list. The program appended 24 after the loop finished.', '循环遍历的是起始列表。等循环结束，24 才被加进去。')
    },
    {
      q: pair('A station logs 24 °C at noon and 25 °C at 3 p.m. What can the list tell us?', '气象站在 12:00 记录了 24 ℃，在 15:00 记录了 25 ℃。这两条记录能说明什么？'),
      options: [pair('The air warmed every minute.', '气温每分钟都在升高。'), pair('The air could never have been warmer than 25 °C.', '气温从未超过 25 ℃。'), pair('25 °C was the higher of these two readings.', '这两次读数中，25 ℃ 较高。')],
      answer: 2, explain: pair('The sensor recorded two moments. Temperatures between those samples could have been different.', '这两个读数只代表两个采样时刻。两次采样之间的气温可能不同。')
    }
  ];

  // Capture the original English before the shared language switch translates the page.
  const plain = html => {
    const el = document.createElement('template');
    el.innerHTML = html;
    return el.content.textContent.trim();
  };
  const fixedCopy = [...document.querySelectorAll('.lp [data-zh], .lp [data-zh-html], .lp-intro [data-zh], .lp-intro [data-zh-html]')]
    .map(el => [el, pair(el.textContent.trim(), el.dataset.zh ?? plain(el.dataset.zhHtml))]);
  const exampleValues = [...document.querySelectorAll('.lp-example strong, .lp-index-example b, .lp-walk td')]
    .map(el => [el, pair(el.textContent.trim(), el.textContent.trim())]);
  const axes = [...document.querySelectorAll('.lp-time-axis span')].map(el => [el, copy.hour(el.textContent.slice(0, 2))]);
  const fixedNodes = [...fixedCopy, ...exampleValues, ...axes];
  const photoAlt = pair('Four weather instruments mounted inside a white, slatted shelter.', '白色百叶箱内装着四件气象仪器。');
  const standard = pair('Curriculum connection · Internet of Things practice and data processing', '课程衔接 · 第四学段「物联网实践与探索」与数据处理');
  const {UI} = Lab;
  const format = (text, vars) => {
    const fill = s => Object.entries(vars).reduce((message, [key, value]) => message.replace(`{${key}}`, value), s);
    return pair(fill(text.en), fill(text.zh));
  };
  const join = (first, second) => pair(first.en + second.en, first.zh + second.zh);
  const quizPhrases = [
    UI.right, UI.nextQ, UI.again,
    ...questions.flatMap(({q, options, explain, answer}) => [q, ...options, explain, join(UI.wrong, options[answer])]),
    ...questions.map((_, i) => format(UI.q, {n: i + 1, t: questions.length})),
    ...Array.from({length: questions.length + 1}, (_, score) => format(UI.done, {s: score, t: questions.length}))
  ];
  const rows = phrases => phrases.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  const fixed = [
    ...fixedNodes.map(([, text]) => text), photoAlt, standard,
    ...Object.values(copy).filter(text => typeof text !== 'function'),
    ...Object.values(ops).flatMap(({text}) => [text, copy.add(text), copy.up(text), copy.down(text), copy.remove(text)]),
    ...cases.map(entry => entry.name),
    ...quizPhrases,
    ...[...dayTicks, ...benchTicks].map(copy.number),
    ...[true, false].map(copy.sampleMark),
    ...afternoon.flatMap((value, i) => [copy.numeric(value), copy.hour(i + 12)]),
    ...[1, 2, 3].flatMap(spacing => [
      copy.interval(spacing), copy.intervalResult(afternoon.filter((_, i) => i % spacing === 0))
    ]),
    ...[copy.first, copy.higher, copy.tie, copy.lower].map(text => join(pair(text.en + ' ', text.zh), copy.done))
  ];
  const traceValues = [...new Set([...cases.flatMap(entry => entry.values), ...incomingValues])];
  const possible = [
    ...Array.from({length: 9}, (_, i) => copy.count(i)),
    ...Array.from({length: 8}, (_, i) => [
      copy.index(i + 1), copy.emptyCard(i + 1), copy.hour(clock(i).slice(0, 2)), ...Array.from({length: 25}, (_, n) => [
        copy.card(i + 1, n + 10), copy.atTime(i, n + 10)
      ]).flat()
    ]).flat(),
    ...Array.from({length: 5}, (_, i) => [
      copy.read(i + 1), copy.appended(i + 1), copy.visited(i + 1),
      ...traceValues.map(value => copy.card(i + 1, value))
    ]).flat(),
    ...Array.from({length: 25}, (_, i) => copy.numeric(i + 10)),
    ...traceValues.flatMap(value => [copy.numeric(value), copy.walking(value)])
  ];

  function setupQuiz() {
    const quiz = $('quiz');
    Lab.quiz(quiz, questions, {count: questions.length, pool: questions});
    const prompt = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback');
    const explanation = quiz.querySelector('.explain');
    const next = quiz.querySelector('.qnext');
    const answers = quiz.querySelector('.opts');
    prompt.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    explanation.id = 'quiz-explanation';
    next.setAttribute('aria-describedby', explanation.id);

    const speechFromText = el => {
      const clone = el.cloneNode(true);
      clone.querySelectorAll('rt,rp,.py').forEach(annotation => annotation.remove());
      const text = clone.textContent.trim();
      if (text) setSpeech(el, pair(text, text));
      else el.removeAttribute('data-read-para');
    };
    function annotate() {
      for (const el of quiz.querySelectorAll('.qtext [data-noread]')) {
        el.removeAttribute('data-noread');
        speechFromText(el);
      }
      for (const el of [feedback, explanation, next, ...answers.children]) speechFromText(el);
    }
    new MutationObserver(annotate).observe(quiz, {childList: true, subtree: true});
    annotate();
    answers.addEventListener('click', event => {
      if (event.target.closest('button.opt') && !next.hidden && next.style.display !== 'none') next.focus();
    });
    next.addEventListener('click', () => prompt.focus());
  }

  Lab.ready(() => {
    // Draft lessons are excluded from the hub, but direct visitors still need the title and breadcrumb.
    if (!Lab.topic) {
      Lab.topic = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic) ?? null;
      const crumb = document.querySelector('.lab-nav .crumb');
      if (crumb && Lab.topic) {
        const item = document.createElement('span');
        item.className = 't';
        crumb.append(item);
        Lab.onLang(() => { item.textContent = `/ ${L(Lab.topic)}`; });
      }
    }
    setupStation();
    setupBench();
    setupInterval();
    setupQuiz();
    Lab.onLang(() => {
      for (const [el, speech] of fixedNodes) setSpeech(el, speech);
      $('shelter-photo').alt = L(photoAlt);
      $('hko-link').href = `https://www.hko.gov.hk/${Lab.lang === 'zh' ? 'sc' : 'en'}/abouthko/opendata_intro.htm`;
      const footerNote = document.querySelector('.lab-footer > p');
      if (footerNote) readable(footerNote, standard);
      for (const [name, label] of [['theme', UI.theme], ['voice', UI.listen]]) {
        const control = document.querySelector(`.lab-${name}`);
        if (!control) continue;
        control.title = L(label);
        control.setAttribute('aria-label', L(label));
      }
    });
    Lab.readAll(() => rows(fixed));
    if (Lab.collectAll) Lab.registerPool(rows(possible));
  });
})();
