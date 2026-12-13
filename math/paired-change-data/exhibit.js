(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const o = (en, zh) => ({ en, zh });
  const ids = ['A', 'B', 'C', 'D', 'E', 'F'];
  const before = [18, 26, 34, 42, 50, 58];
  const originalAfter = [25, 31, 32, 46, 50, 68];
  const matchedOrder = [0, 1, 2, 3, 4, 5];
  const scrambledOrder = [5, 0, 1, 2, 3, 4];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const text = {
    matched: o('A joins A. Four basins rose, one held steady and one fell.', 'A 池连到 A 池。四个池子上升，一个持平，一个下降。'),
    scrambled: o('A now joins F. The readings stay put. Five links slope down.', 'A 池现在连到 F 池。读数没变，却有五条线向下。'),
    complete: o('All six basins have both readings.', '六个池子的读数都齐全。'),
    incomplete: o('One change drops out. The mean describes five basins with complete readings.', '少了一组变化量。这个平均数只代表读数齐全的五个池子。'),
    absent: o('Missing', '缺测'),
    photo: o('Two marked water-level scales beside the River Hiz', '希兹河岸边的两根水尺'),
    video: o('Collecting water data for the U.S. (English)', '美国地质调查局怎样采集水文数据（英语）'),
    curriculum: o('PEP Grade 8 · Data analysis', '人教版八年级下册 · 数据的分析'),
    title: o('Keep Each Before With Its After', '把每一组的前后数据连起来'),
    description: o('Compare water levels before and after in six basins. Shuffle the pairs and check the individual changes and their mean.', '比较六个池子的前后水位。打乱配对，看看各池的变化量和平均变化量。'),
    speechFailed: o('Audio is unavailable. The readings are shown above.', '暂时无法播放语音。上方可以查看读数。')
  };
  const quiz = [
    {
      q: o('Two basin logs have been sorted by water height. How do you find the pairs?', '两次水位记录都按水位高低重新排序了。怎样找回配对？'),
      options: [o('Match the basin IDs.', '按池号配对。'), o('Match the row positions.', '按所在行配对。'), o('Match the closest heights.', '按最接近的水位配对。')],
      answer: 0,
      explain: o('The basin ID identifies the same basin at both times.', '同一个池号指向同一个池子，所以要按池号把两次读数连起来。')
    },
    {
      q: o('Basin C goes from 34 cm to 32 cm. What is its signed change?', 'C 池的水位从 34 厘米变成 32 厘米。带符号的变化量是多少？'),
      options: [o('−2 cm', '−2 厘米'), o('+2 cm', '+2 厘米'), o('0 cm', '0 厘米')],
      answer: 0,
      explain: o('Subtract before from after. 32 − 34 = −2 cm, so the level fell.', '用之后的读数减去之前的读数。32 − 34＝−2 厘米，表示水位下降。')
    },
    {
      q: o('What does a dot directly above zero on the change plot represent?', '变化量图中，正好在零上方的点表示什么？'),
      options: [o('The same water level at both times', '两次测得的水位相同'), o('A water level of zero at both times', '两次的水位都是零'), o('A missing after reading', '缺少之后的读数')],
      answer: 0,
      explain: o('A zero change means the two readings are equal. They could both be 50 cm.', '变化量为零，说明两次读数相等。它们可以都是 50 厘米。')
    },
    {
      q: o('All six after readings are used once, but assigned to different basins. What must stay the same?', '六个之后的读数各用一次，却接到了不同的池子。什么一定不变？'),
      options: [o('Both column means', '两列各自的平均数'), o('The number of rising lines', '上升线条的数量'), o('The change for each basin', '每个池子的变化量')],
      answer: 0,
      explain: o('Both lists still contain the same values. New links can give new differences.', '两列的读数都没变，所以各自的平均数也没变。连法一变，每组的差却可能变。')
    },
    {
      q: o('The sorted changes are −2, 0, 4, 5, 7 and 10 cm. What is the median?', '排好序的变化量是 −2、0、4、5、7、10 厘米。中位数是多少？'),
      options: [o('4.5 cm', '4.5 厘米'), o('4 cm', '4 厘米'), o('7 cm', '7 厘米')],
      answer: 0,
      explain: o('The middle two are 4 and 5. Their mean is 4.5 cm.', '中间的两个数是 4 和 5，它们的平均数是 4.5 厘米。')
    },
    {
      q: o('Five changes are negative. One is +50 cm, making the mean +4 cm. Which statement fits?', '五个变化量为负，一个为 +50 厘米。平均变化量是 +4 厘米。哪句话符合这组数据？'),
      options: [o('Most changes are negative even though the mean is positive.', '平均变化量为正，但大多数变化量为负。'), o('The median must also be positive.', '中位数也一定为正。'), o('Most changes must be positive.', '大多数变化量一定为正。')],
      answer: 0,
      explain: o('One large positive value can pull the mean above zero. Five of the six dots are still negative.', '一个很大的正数可以把平均数拉到零以上，但六个点中仍有五个位于零的左边。')
    },
    {
      q: o('C’s after reading is missing. Which procedure gives the mean change for complete pairs?', '缺少 C 池之后的读数。怎样求完整配对的平均变化量？'),
      options: [o('Average the five changes that can be calculated.', '求能算出的五个变化量的平均数。'), o('Record zero change for C and average six changes.', '把 C 池的变化量记作零，再求六个变化量的平均数。'), o('Subtract the six-basin before mean from the five-basin after mean.', '用五个池子之后的平均数减去六个池子之前的平均数。')],
      answer: 0,
      explain: o('C’s change is unknown. Use the same five basins at both times.', 'C 池的变化量未知。前后两次都应使用读数齐全的那五个池子。')
    },
    {
      q: o('Four of five complete pairs show rises over one hour. Which claim is supported?', '在一小时内，五个有完整读数的池子中，四个显示水位上升。哪项结论有数据支持？'),
      options: [o('Four of the five measured pairs showed a rise during that hour.', '在这一小时里，五个完整配对中有四个显示水位上升。'), o('All six basins rose.', '六个池子的水位都上升了。'), o('The same four basins will rise next hour.', '接下来一小时，还是这四个池子的水位会上升。')],
      answer: 0,
      explain: o('The evidence covers only the complete pairs and the hour observed.', '这些证据只涉及读数齐全的池子，以及这次观测的一个小时。')
    }
  ];

  const svgNS = 'http://www.w3.org/2000/svg';
  const svgNode = (parent, tag, props = {}) => {
    const node = document.createElementNS(svgNS, tag);
    attrs(node, props);
    parent.appendChild(node);
    return node;
  };
  function attrs(node, props) {
    Object.entries(props).forEach(([key, value]) => node.setAttribute(key, value));
  }
  function line(node, x1, y1, x2, y2) {
    attrs(node, { x1, y1, x2, y2 });
  }
  function put(id, value) {
    const element = $(id);
    const next = String(value);
    if (element.textContent !== next) element.textContent = next;
  }
  const sum = values => values.reduce((total, value) => total + value, 0);
  const mean = values => sum(values) / values.length;
  const number = value => Number(value.toFixed(2));
  const signed = value => {
    const rounded = number(value);
    return rounded < 0 ? '−' + Math.abs(rounded) : rounded > 0 ? '+' + rounded : '0';
  };
  const unit = () => Lab.L(o(' cm', ' 厘米'));
  const sign = value => value > 0 ? 'rising' : value < 0 ? 'falling' : 'steady';
  const direction = value => value > 0 ? '↑' : value < 0 ? '↓' : '→';
  function median(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  }

  let selected = 2;
  let readings = [...originalAfter];
  let scrambled = false;
  let logSelected = 2;
  let missing = null;
  let displayed = [...originalAfter];
  let transition = 0;
  const order = () => scrambled ? scrambledOrder : matchedOrder;
  const differences = after => after.map((value, index) => value - before[index]);
  const counts = values => ({
    down: values.filter(value => value < 0).length,
    level: values.filter(value => value === 0).length,
    up: values.filter(value => value > 0).length
  });

  function basinName(index) {
    return o('Basin ' + ids[index], ids[index] + ' 池');
  }

  function logAction(index, restore) {
    const id = ids[index];
    return restore
      ? o('Restore ' + id + '’s after reading', '恢复 ' + id + ' 池之后的读数')
      : o('Hide ' + id + '’s after reading', '隐藏 ' + id + ' 池之后的读数');
  }

  function positions(values, yFor, top, bottom) {
    const sorted = values.map((value, index) => ({ index, y: yFor(value) })).sort((a, b) => a.y - b.y);
    const spaced = [];
    sorted.forEach(({ y }, index) => {
      const previous = index ? spaced[index - 1] + 17 : top;
      spaced.push(Math.max(y, previous));
    });
    const labels = [];
    for (let i = sorted.length - 1; i >= 0; i--) {
      const next = i === sorted.length - 1 ? bottom : spaced[i + 1] - 17;
      spaced[i] = Math.min(spaced[i], next);
      labels[sorted[i].index] = spaced[i];
    }
    return labels;
  }

  function makeTraces(traces, editable) {
    const grid = svgNode(traces, 'g');
    const water = editable ? [0, 1].map(() => svgNode(grid, 'rect', { class: 'trace-water', width: 22, rx: 3 })) : [];
    const ticks = Array.from({ length: 8 }, (_, i) => {
      const label = svgNode(grid, 'text', { 'text-anchor': 'end', 'dominant-baseline': 'central' });
      label.textContent = 10 * i;
      return { mark: svgNode(grid, 'line', { class: 'gridline' }), label };
    });
    const rails = [0, 1].map(() => svgNode(grid, 'line', { class: 'rail' }));
    const threadLayer = svgNode(traces, 'g');
    const threads = ids.map((_, index) => {
      const group = svgNode(threadLayer, 'g');
      const halo = svgNode(group, 'path', { class: 'thread-halo' });
      const path = svgNode(group, 'path', { class: 'thread' });
      const light = svgNode(group, 'path', { class: 'thread-light', pathLength: 1 });
      light.style.animationDelay = index * .12 + 's';
      return { group, halo, path, light };
    });
    const deltaGroup = svgNode(traces, 'g');
    const delta = svgNode(deltaGroup, 'path', { class: 'delta' });
    const guides = [0, 1].map(() => svgNode(deltaGroup, 'line', { class: 'delta delta-guide' }));
    const points = [0, 1].map(() => ids.map(id => {
      const leader = svgNode(traces, 'line', { class: 'label-leader' });
      const circle = svgNode(traces, 'circle', { class: 'endpoint', r: 4.5 });
      const label = svgNode(traces, 'text', { class: 'id-label', 'dominant-baseline': 'central' });
      label.textContent = id;
      return { leader, circle, label };
    }));
    const handle = editable ? svgNode(traces, 'g') : null;
    const target = handle && svgNode(handle, 'circle', { r: 22, fill: 'transparent', class: 'drag-target' });
    if (handle) {
      svgNode(handle, 'circle', { class: 'grip', r: 11 });
      svgNode(handle, 'path', { class: 'grip-icon', d: 'M-3 -3 L0 -6 L3 -3 M-3 3 L0 6 L3 3' });
    }

    function chartGeometry() {
      const width = traces.clientWidth || 320;
      const height = traces.clientHeight || 211;
      const top = 23;
      const bottom = height - 23;
      return { width, height, top, bottom, left: 54, right: width - 50,
        yFor: value => bottom - value * (bottom - top) / 70 };
    }

    function draw(after, links, activeStart, ends) {
      const { width, height, top, bottom, left, right, yFor } = chartGeometry();
      attrs(traces, { viewBox: '0 0 ' + width + ' ' + height });
      const activeEnd = links[activeStart];
      water.forEach((column, side) => {
        const x = side === 0 ? left : right;
        const y = yFor(side === 0 ? before[activeStart] : after[activeEnd]);
        attrs(column, { x: x - 11, y, height: bottom - y });
      });
      ticks.forEach(({ mark, label }, index) => {
        const y = yFor(10 * index);
        line(mark, left, y, right, y);
        attrs(label, { x: 21, y });
      });
      line(rails[0], left, top, left, bottom);
      line(rails[1], right, top, right, bottom);
      const distance = (right - left) * .35;
      threads.forEach(({ halo, path, light }, index) => {
        const y1 = yFor(before[index]);
        const y2 = yFor(ends[index]);
        const curve = 'M ' + left + ' ' + y1 + ' C ' + (left + distance) + ' ' + y1 + ', ' +
          (right - distance) + ' ' + y2 + ', ' + right + ' ' + y2;
        const trend = sign(ends[index] - before[index]);
        attrs(halo, { d: curve, class: 'thread-halo ' + trend, visibility: activeStart === index ? 'visible' : 'hidden' });
        attrs(path, { d: curve, class: 'thread ' + trend + (activeStart === index ? ' hot' : '') });
        attrs(light, { d: curve });
      });
      if (threadLayer.lastElementChild !== threads[activeStart].group) threadLayer.appendChild(threads[activeStart].group);

      [before, after].forEach((values, side) => {
        const x = side === 0 ? left : right;
        const step = side === 0 ? -1 : 1;
        const active = side === 0 ? activeStart : activeEnd;
        const labels = positions(values, yFor, top, bottom);
        points[side].forEach(({ leader, circle, label }, index) => {
          const y = yFor(values[index]);
          line(leader, x + 5 * step, y, x + 13 * step, labels[index]);
          leader.classList.toggle('hot', index === active);
          attrs(circle, { cx: x, cy: y, class: 'endpoint' + (index === active ? ' hot' : '') });
          attrs(label, { x: x + 17 * step, y: labels[index], 'text-anchor': side === 0 ? 'end' : 'start' });
          label.classList.toggle('hot', index === active);
        });
      });

      const y1 = yFor(before[activeStart]);
      const y2 = yFor(ends[activeStart]);
      const trend = sign(ends[activeStart] - before[activeStart]);
      const bracketX = Math.round((left + right) / 2);
      const arrowY = y2 + Math.sign(y1 - y2) * 5;
      const separated = Math.abs(y1 - y2) >= 8;
      attrs(deltaGroup, { visibility: separated ? 'visible' : 'hidden', class: trend });
      line(guides[0], left + 8, y1, bracketX, y1);
      line(guides[1], bracketX, y2, right - 8, y2);
      attrs(delta, { d: 'M ' + bracketX + ' ' + y1 + ' V ' + y2 +
        ' M ' + (bracketX - 4) + ' ' + arrowY + ' L ' + bracketX + ' ' + y2 + ' L ' + (bracketX + 4) + ' ' + arrowY });
      if (handle) attrs(handle, { transform: 'translate(' + right + ' ' + yFor(after[activeEnd]) + ')' });
    }

    return { draw, target, chartGeometry };
  }

  function init() {
    const traces = $('#traces');
    const compareTraces = $('#compare-traces');
    const heroChart = makeTraces(traces, true);
    const compareChart = makeTraces(compareTraces, false);
    const plot = $('#changes');
    const slider = $('#after-reading');
    const table = $('#trace-rows');
    const mixButtons = [$('#matched'), $('#shuffled')];
    const buttons = ids.map((id, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'water-button';
      button.textContent = id;
      button.addEventListener('click', () => {
        selected = index;
        render();
      });
      $('.basin-buttons').appendChild(button);
      return button;
    });
    const rows = ids.map(() => {
      const row = document.createElement('tr');
      const heading = document.createElement('th');
      heading.scope = 'row';
      row.appendChild(heading);
      for (let i = 0; i < 3; i++) row.appendChild(document.createElement('td'));
      table.appendChild(row);
      return row;
    });
    function drawComparison() {
      compareChart.draw(originalAfter, order(), 0, displayed);
    }

    function drawChanges(values) {
      const width = plot.clientWidth || 300;
      const extent = Math.max(10, 5 * Math.ceil(Math.max(...values.map(Math.abs)) / 5));
      const xFor = value => width / 2 + (width / 2 - 24) * value / extent;
      const tickStep = extent <= 20 ? 5 : extent <= 40 ? 10 : 20;
      attrs(plot, { viewBox: '0 0 ' + width + ' 161' });
      plot.replaceChildren();
      svgNode(plot, 'line', { class: 'change-axis', x1: xFor(-extent), y1: 114, x2: xFor(extent), y2: 114 });
      svgNode(plot, 'line', { class: 'zero-axis', x1: xFor(0), y1: 8, x2: xFor(0), y2: 114 });
      for (let value = -Math.floor(extent / tickStep) * tickStep; value <= extent; value += tickStep) {
        // Skip alternate labels in a narrow figure to keep room for signs and units.
        if (width < 400 && value % (tickStep * 2) !== 0) continue;
        const x = xFor(value);
        svgNode(plot, 'line', { class: 'change-axis', x1: x, y1: 114, x2: x, y2: 120 });
        svgNode(plot, 'text', { x, y: 134, 'text-anchor': 'middle' }).textContent = signed(value);
      }
      const lanes = [];
      values.map((value, index) => ({ value, index })).sort((a, b) => a.value - b.value)
        .forEach(({ value, index }) => {
          const x = xFor(value);
          let lane = lanes.findIndex(lastX => x - lastX >= 23);
          if (lane === -1) lane = lanes.length;
          lanes[lane] = x;
          const y = 103 - lane * 18.5;
          svgNode(plot, 'circle', { class: 'dot ' + sign(value) + (index === selected ? ' active' : ''), cx: x, cy: y, r: 8.5 });
          svgNode(plot, 'text', { class: 'dot-id', x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central' }).textContent = ids[index];
        });
      const meanX = xFor(mean(values));
      const medianX = xFor(median(values));
      svgNode(plot, 'path', { fill: 'var(--water-mean)', d: 'M ' + meanX + ' 140 l 5 8 h -10 z' });
      svgNode(plot, 'path', { fill: 'var(--water-median)', d: 'M ' + medianX + ' 149 l 5 5 l -5 5 l -5 -5 z' });
    }

    function render() {
      const values = differences(readings);
      const tally = counts(values);
      buttons.forEach((button, index) => {
        button.setAttribute('aria-pressed', index === selected);
        button.setAttribute('aria-label', Lab.L(basinName(index)));
      });

      const change = values[selected];
      put('#selected-before', before[selected] + unit());
      put('#selected-after', readings[selected] + unit());
      put('#selected-change', direction(change) + ' ' + signed(change) + unit());
      $('#selected-change').parentElement.dataset.sign = sign(change);
      slider.value = readings[selected];
      slider.setAttribute('aria-valuetext', readings[selected] + unit());
      put('#range-value', readings[selected]);
      put('#count-down', tally.down);
      put('#count-level', tally.level);
      put('#count-up', tally.up);
      put('#mean-change', signed(mean(values)) + unit());
      put('#median-change', signed(median(values)) + unit());
      rows.forEach((row, index) => {
        const contents = [ids[index], before[index], readings[index], signed(values[index])];
        contents.forEach((value, column) => {
          const cell = row.children[column];
          if (cell.textContent !== String(value)) cell.textContent = value;
        });
        row.classList.toggle('selected', index === selected);
      });
      heroChart.draw(readings, matchedOrder, selected, readings);
      drawChanges(values);
    }

    function replay(chart) {
      chart.classList.remove('playing');
      if (reducedMotion.matches) return;
      chart.getBoundingClientRect();
      chart.classList.add('playing');
    }

    function comparisonValues() {
      return differences(order().map(index => originalAfter[index]));
    }

    function renderComparison() {
      const values = comparisonValues();
      const tally = counts(values);
      mixButtons[0].setAttribute('aria-pressed', !scrambled);
      mixButtons[1].setAttribute('aria-pressed', scrambled);
      put('#mode-note', Lab.L(scrambled ? text.scrambled : text.matched));
      put('#compare-counts', [tally.up, tally.level, tally.down].join(' / '));
      put('#compare-median', signed(median(values)) + unit());
      drawComparison();
    }

    function setMode(next) {
      if (next === scrambled) return;
      cancelAnimationFrame(transition);
      scrambled = next;
      const to = order().map(index => originalAfter[index]);
      if (reducedMotion.matches) {
        displayed = to;
        renderComparison();
        return;
      }
      const from = [...displayed];
      const start = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - start) / 430);
        const eased = 1 - (1 - t) ** 3;
        displayed = to.map((value, index) => from[index] + eased * (value - from[index]));
        drawComparison();
        if (t < 1) transition = requestAnimationFrame(frame);
      }
      transition = requestAnimationFrame(frame);
      renderComparison();
      replay(compareTraces);
    }

    function setAfter(value) {
      if (value === readings[selected]) return;
      readings[selected] = value;
      render();
    }

    let drag = null;
    const { target, chartGeometry } = heroChart;
    target.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      const { yFor } = chartGeometry();
      drag = { id: event.pointerId, offset: event.clientY - traces.getBoundingClientRect().top - yFor(readings[selected]) };
      target.setPointerCapture(drag.id);
    });
    target.addEventListener('pointermove', event => {
      if (event.pointerId !== drag?.id) return;
      const { top, bottom } = chartGeometry();
      const localY = event.clientY - traces.getBoundingClientRect().top - drag.offset;
      const value = Math.round(70 * (bottom - localY) / (bottom - top));
      setAfter(Math.max(0, Math.min(70, value)));
    });
    target.addEventListener('lostpointercapture', () => { drag = null; });
    slider.addEventListener('input', () => setAfter(Number(slider.value)));
    mixButtons.forEach((button, index) => button.addEventListener('click', () => setMode(index === 1)));
    $('#replay').addEventListener('click', () => replay(traces));
    $('#reset').addEventListener('click', () => {
      readings = [...originalAfter];
      render();
      replay(traces);
    });

    function spokenChange(value) {
      return Lab.L(o(
        value === 0 ? 'No change.' : (value > 0 ? 'Rose ' : 'Fell ') + Math.abs(value) + ' centimeters.',
        value === 0 ? '水位不变。' : (value > 0 ? '上升' : '下降') + Math.abs(value) + '厘米。'
      ));
    }
    function connectSpeech(selector, message) {
      const button = $(selector);
      const status = document.createElement('p');
      status.className = 'audio-status';
      status.setAttribute('role', 'status');
      button.closest('.pair-inspector, .change-summary, .mix-controls, .missing-metrics').appendChild(status);
      button.addEventListener('click', () => {
        status.textContent = '';
        Lab.speak(message(), { onend: played => {
          if (!played) status.textContent = Lab.L(text.speechFailed);
        } });
      });
    }

    connectSpeech('#speak-pair', () => Lab.L(o(
      'Basin ' + ids[selected] + '. Before: ' + before[selected] + ' centimeters. After: ' + readings[selected] + ' centimeters. ',
      ids[selected] + ' 池。之前 ' + before[selected] + ' 厘米。之后 ' + readings[selected] + ' 厘米。'
    )) + spokenChange(readings[selected] - before[selected]));

    function spokenSummary(values) {
      const tally = counts(values);
      const center = number(mean(values));
      const middle = number(median(values));
      return Lab.L(o(
        tally.down + ' down, ' + tally.level + ' level, ' + tally.up + ' up. Mean change ' +
          center + ' centimeters. Median change ' + middle + ' centimeters.',
        tally.down + ' 个下降，' + tally.level + ' 个持平，' + tally.up + ' 个上升。平均变化量 ' +
          center + ' 厘米，中位数 ' + middle + ' 厘米。'
      ));
    }
    connectSpeech('#speak-summary', () => spokenSummary(differences(readings)));
    connectSpeech('#speak-compare', () => Lab.L(scrambled ? text.scrambled : text.matched) + ' ' + spokenSummary(comparisonValues()));

    const baseChanges = differences(originalAfter);
    const tokens = ids.map((id, index) => {
      const token = document.createElement('button');
      token.type = 'button';
      const label = document.createElement('b');
      const value = document.createElement('i');
      label.textContent = id;
      token.className = 'water-button ' + sign(baseChanges[index]);
      token.append(label, value);
      token.addEventListener('click', () => {
        logSelected = index;
        renderMissing();
      });
      $('.missing-tokens').appendChild(token);
      return { token, value };
    });
    const completeChanges = () => baseChanges.filter((_, index) => index !== missing);
    function renderMissing() {
      const values = completeChanges();
      const absent = missing === logSelected;
      put('#log-id', ids[logSelected]);
      put('#missing-before', before[logSelected]);
      put('#missing-value', absent ? Lab.L(text.absent) : originalAfter[logSelected]);
      put('#missing-change', absent ? Lab.L(text.absent) : signed(baseChanges[logSelected]));
      put('#pair-count', values.length + ' / ' + ids.length);
      put('#missing-mean', signed(mean(values)) + unit());
      put('#missing-note', Lab.L(missing === null ? text.complete : text.incomplete));
      put('#missing-toggle', Lab.L(logAction(logSelected, absent)));
      tokens.forEach(({ token, value }, index) => {
        const gap = index === missing;
        token.classList.toggle('absent', gap);
        token.setAttribute('aria-pressed', index === logSelected);
        token.setAttribute('aria-label', Lab.L(basinName(index)) + ', ' + (gap ? Lab.L(text.absent) : signed(baseChanges[index]) + unit()));
        value.textContent = gap ? '—' : signed(baseChanges[index]);
      });
    }
    $('#missing-toggle').addEventListener('click', () => {
      missing = missing === logSelected ? null : logSelected;
      renderMissing();
    });
    connectSpeech('#speak-missing', () => {
      const values = completeChanges();
      const reading = missing === logSelected ? Lab.L(text.absent) : originalAfter[logSelected] + unit();
      return Lab.L(o(
        'Basin ' + ids[logSelected] + '. Before: ' + before[logSelected] + ' cm. After: ' + reading + '. ',
        ids[logSelected] + ' 池。之前 ' + before[logSelected] + ' 厘米。之后 ' + reading + '。'
      )) + Lab.L(missing === null ? text.complete : text.incomplete) + ' ' + spokenSummary(values);
    });

    let later = false;
    function renderGauge() {
      $('.field-gauge').classList.toggle('later', later);
      $('#gauge-before').setAttribute('aria-pressed', !later);
      $('#gauge-after').setAttribute('aria-pressed', later);
      put('#gauge-height', (later ? '19.99' : '20.29') + Lab.L(o(' m', ' 米')));
    }
    $('#gauge-before').addEventListener('click', () => { later = false; renderGauge(); });
    $('#gauge-after').addEventListener('click', () => { later = true; renderGauge(); });

    const video = $('#field-video');
    const videoSlot = $('.video-slot', video);
    video.addEventListener('toggle', () => {
      if (!video.open) {
        videoSlot.replaceChildren();
      } else if (location.protocol !== 'file:' && !videoSlot.firstChild) {
        const frame = document.createElement('iframe');
        frame.title = Lab.L(text.video);
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.src = 'https://www.youtube-nocookie.com/embed/g_s_toqrYVM?rel=0&playsinline=1';
        videoSlot.appendChild(frame);
      }
    });

    const translate = () => {
      $('meta[name="description"]').content = Lab.L(text.description);
      $('#river-photo').alt = Lab.L(text.photo);
      if (videoSlot.firstChild) videoSlot.firstChild.title = Lab.L(text.video);
      $$('.audio-status').forEach(status => {
        if (status.textContent) status.textContent = Lab.L(text.speechFailed);
      });
      // The catalog keeps upcoming pages out of its active topic list.
      const crumb = $('.lab-nav .crumb');
      if (crumb && !Lab.topic) {
        let title = $('.t', crumb);
        if (!title) {
          title = document.createElement('span');
          title.className = 't';
          crumb.appendChild(title);
        }
        const name = Lab.L(text.title);
        title.textContent = '/ ' + name;
        document.title = name + ' · ' + Lab.L(Lab.UI.home);
      }
      const footerNote = $('.lab-footer > p');
      if (footerNote) footerNote.textContent = Lab.L(text.curriculum);
      render();
      renderComparison();
      renderMissing();
      renderGauge();
    };
    Lab.onLang(translate);
    const quizHost = $('#paired-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const question = $('.qtext', quizHost);
    const feedback = $('.feedback', quizHost);
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    $('.explain', quizHost).id = 'paired-explanation';
    const next = $('.qnext', quizHost);
    next.setAttribute('aria-describedby', 'paired-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt')) next.focus();
      if (event.target === next) question.focus();
    });

    // Also collect the static controls and closed disclosures skipped by the block reader.
    Lab.readAll(() => [
      ...$$('main [data-zh]').map(el => o(el.dataset.en.trim(), el.dataset.zh)),
      ...$$('main [data-nav]').map(el => o(el.dataset.nav, el.dataset.navZh)),
      o('CC BY-SA 2.0', 'CC BY-SA 2.0'),
      ...Object.values(text),
      ...ids.flatMap((_, index) => [basinName(index), logAction(index, false), logAction(index, true)])
    ].flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]));
    Lab.registerPool(() => {
      const { right, wrong, nextQ, again, q, done } = Lab.UI;
      return ['en', 'zh'].flatMap(lang => {
        const size = quiz.length;
        const items = quiz.flatMap(({ q: prompt, options, answer, explain }, index) => [
          prompt[lang], ...options.map(option => option[lang]), explain[lang], wrong[lang] + options[answer][lang],
          q[lang].replace('{n}', index + 1).replace('{t}', size)
        ]);
        const scores = Array.from({ length: size + 1 }, (_, score) =>
          done[lang].replace('{s}', score).replace('{t}', size));
        return [...items, ...scores, right[lang], nextQ[lang], again[lang]].map(line => [line, lang]);
      });
    });

    $$('.paired-lesson output:not(#gauge-height)').forEach(output => output.setAttribute('aria-live', 'off'));
    const resize = new ResizeObserver(() => {
      heroChart.draw(readings, matchedOrder, selected, readings);
      drawChanges(differences(readings));
      drawComparison();
    });
    resize.observe(traces);
    resize.observe(plot);
    resize.observe(compareTraces);
    reducedMotion.addEventListener('change', event => {
      if (!event.matches) return;
      cancelAnimationFrame(transition);
      displayed = order().map(index => originalAfter[index]);
      drawComparison();
    });
    const onScreen = new IntersectionObserver(entries => {
      entries.forEach(({ isIntersecting, target: chart }) => {
        if (isIntersecting) {
          replay(chart);
          onScreen.unobserve(chart);
        }
      });
    }, { threshold: .25 });
    [traces, compareTraces].forEach(chart => onScreen.observe(chart));
  }

  Lab.ready(init);
})();
