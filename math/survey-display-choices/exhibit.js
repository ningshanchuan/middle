(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const words = {
    views: pair('Chart types', '统计图类型'),
    marks: pair('Graph marks and matching cards', '图形标记及对应调查卡'),
    day: pair('Day {day}', '第 {day} 天'),
    through: pair('Days 1–{day}', '第 1 至 {day} 天'),
    minutes: pair('{number} min', '{number} 分钟'),
    interval: pair('{low} to under {high} min', '{low} 到不足 {high} 分钟'),
    cards: pair('{number} cards', '{number} 张卡'),
    card: pair('1 card', '1 张卡'),
    empty: pair('No cards in this period. Add a card to see the chart change.', '这段时间没有调查卡。添加一张卡，看看图会怎样变化。'),
    matches: pair('{label} · {part} of {total} in the current period.', '{label} · 时段内共 {total} 张，其中 {part} 张符合。'),
    circleMath: pair('{part} ÷ {total} ≈ {share}%, giving about {angle}° out of 360°.', '{part} ÷ {total} ≈ {share}%，对应圆心角约为 {angle}°（整圆为 360°）。'),
    circleExact: pair('{part} ÷ {total} = {share}%. The wedge turns through {angle}° of the full 360°.', '{part} ÷ {total} = {share}%。整圆为 360°，这个扇形的圆心角是 {angle}°。'),
    parkValue: pair('{month} · {number} recreation visits', '{month} · {number} 人次游憩访问'),
    notebookEmpty: pair('An open space for a graph', '留一个位置放统计图'),
    notebookNone: pair('The notebook has room for two views.', '手记里可以放两幅图。'),
    notebookOne: pair('One view pinned. Choose a different graph for the second spot.', '已收藏一幅图。再选一种图，放进第二个位置。'),
    notebookTwo: pair('✦ Two views pinned. Compare what they reveal.', '✦ 已收藏两幅图。比较它们各自展示的信息。'),
    notebookMixed: pair('These snapshots use different cards. Pin both without editing the survey to compare the same data.', '这两幅图使用了不同的卡片。保持调查卡不变，再收藏两幅图，就能比较同一份数据。'),
    pin: pair('Pin this view', '收藏这幅图'),
    pinned: pair('✓ View pinned', '✓ 已收藏'),
    updatePin: pair('Update this view', '更新这幅图'),
    saved: pair('{name} saved in the notebook.', '已把{name}存入手记。'),
    full: pair('Both spots are full. Remove a view in the notebook to pin this one.', '两个位置都已占用。到手记里移除一幅图，就能收藏这幅。'),
    forget: pair('Remove view', '移除这幅图'),
    note: pair('What this view makes easy to see', '这幅图最容易让人看出什么'),
    snapshot: pair('{period} · {count}', '{period} · {count}'),
    limit: pair('The wall holds 36 cards. Remove one to make room.', '卡片墙已放满 36 张卡。移除一张就能腾出位置。'),
    newCard: pair('Next card · {day}, {time}', '新卡记录 · {day}，{time}'),
    added: pair('Added one {activity} card on {day}.', '已在{day}添加一张「{activity}」卡。'),
    removed: pair('Removed one {activity} card from {day}.', '已从{day}移除一张「{activity}」卡。'),
    noMatch: pair('There are no {activity} cards in this period.', '当前时段内没有「{activity}」卡。'),
    restored: pair('The original 24 cards are back.', '已恢复最初的 24 张调查卡。'),
    motionOff: pair('Reduced motion is on. The four previews are ready to explore.', '已启用减少动态效果。可以直接探索四种统计图。'),
    previewsReady: pair('The four graphs are ready to explore.', '可以直接探索四种统计图。'),
    noReplay: pair('Add a card to replay the animation.', '先添加一张调查卡，再重播动画。'),
    folded: pair('The same cards have reached all four graphs.', '同一批调查卡已排成四种统计图。'),
    jump: pair('Explore the {name} ↓', '探索{name} ↓'),
    scale: pair('Vertical ticks: {ticks}.', '纵轴刻度是 {ticks}。'),
    matchRow: pair('matching card', '符合的调查卡'),
    outsideRow: pair('outside this period', '超出当前时段'),
    fixedPart: pair('Four days: 12 of 24 (180°). One trail card: 1 of {whole} ({angle}).',
      '四天：24 张里有 12 张（180°）。保留 1 张徒步卡：{whole} 张里有 1 张（{angle}）。'),
    aboutAngle: pair('about {angle}°', '约 {angle}°')
  };
  const activities = [
    { name: pair('Trail', '徒步'), icon: '◆', color: 'var(--trail)', night: 'var(--mint)', newMinutes: 28 },
    { name: pair('Pond', '池塘'), icon: '●', color: 'var(--pond)', night: 'var(--gold)', newMinutes: 16 },
    { name: pair('Lookout', '观景台'), icon: '▲', color: 'var(--lookout)', night: 'var(--violet)', newMinutes: 42 }
  ];
  const views = {
    bar: {
      title: pair('Main activities', '各项主要活动'), name: pair('Bar chart', '条形图'), field: 'activity',
      axis: pair('Vertical scale in survey cards', '纵轴单位：张'),
      caption: pair('Compare bar heights from zero. The spaces separate different activities.', '从零起比较条形的高度。空隙隔开不同的活动。')
    },
    pie: {
      title: pair('Share of cards for each activity', '各项活动所占比例'), name: pair('Circle graph', '扇形统计图'), field: 'activity',
      axis: pair('The circle stands for all cards in the reporting period.', '整圆表示统计时段内的全部调查卡。'),
      caption: pair('Look at the angle between the two radii. Change the reporting period and see how that angle changes.', '看两条半径夹出的角。改变统计时段，看看选中扇形的圆心角怎样变化。')
    },
    hist: {
      title: pair('How long people stayed', '游览停留时长'), name: pair('Histogram', '频数分布直方图'), field: 'minutes',
      axis: pair('Minutes along the bottom, cards up the side', '横轴是分钟，纵轴是卡片张数'),
      caption: pair('Touching bars cover neighboring intervals. Each bin includes its left endpoint and excludes its right endpoint.', '相接的柱子表示相邻区间。每组包含左端点，不包含右端点。')
    },
    line: {
      title: pair('Cards collected by day', '每天收到的调查卡'), name: pair('Line graph', '折线统计图'), field: 'day',
      axis: pair('Survey days along the bottom, cards up the side', '横轴是调查日期，纵轴是卡片张数'),
      caption: pair('Follow the line from left to right. Each point marks the number of cards collected that day.', '从左往右读折线。每个点表示当天收到的卡片张数。')
    }
  };
  const fieldViews = { activity: 'bar', minutes: 'hist', day: 'line' };
  const widthOptions = [10, 15, 20];
  const original = [
    [[0,20], [1,12], [1,26], [2,42]],
    [[0,18], [0,24], [0,33], [0,45], [1,14], [1,23], [2,50]],
    [[0,22], [0,28], [1,11], [1,20], [2,52]],
    [[0,17], [0,24], [0,29], [0,36], [0,48], [1,15], [1,27], [2,54]]
  ].flatMap((group, day) => group.map(([activity, minutes]) => ({ activity, minutes, day: day + 1 })))
    .map((row, index) => ({ ...row, id: index + 1 }));
  const parkCounts = [407804, 472412, 872124, 951189, 1266832, 1378182, 1385854, 1150247, 1015889, 1510684, 1016062, 764555];
  const state = {
    rows: [...original], next: 25, period: 4, width: 10, view: 'bar', mark: 0,
    activity: 0, pins: [], editStatus: null, pinStatus: null, replayStatus: null
  };
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fit = (key, values) => Lab.fmt(words[key], values);
  const dayText = number => fit('day', { day: number });
  const periodText = number => number === 1 ? dayText(number) : fit('through', { day: number });
  const countText = number => number === 1 ? L(words.card) : fit('cards', { number });
  const focusMatches = '#survey-legend button[data-mark]';
  const miniPlot = { left: 9, right: 163, top: 7, floor: 81, width: 172, height: 90 };

  function readText(element, display, spoken = display) {
    element.textContent = display;
    element.setAttribute('lang', Lab.lang);
    element.dataset.readPara = JSON.stringify(spoken ? [spoken] : []);
  }

  function registerControl(element, text = element.textContent.trim()) {
    text = text.replace(/^[↻✓✦◆●▲]\s*/u, '');
    element.setAttribute('lang', Lab.lang);
    element.dataset.readPara = JSON.stringify(text ? Lab.paragraphClips(text, Lab.lang) : []);
  }

  function readStatus(element, status) {
    const display = status ? fit(status[0], status[1] || {}) : '';
    if (element.textContent !== display || element.lang !== Lab.lang) readText(element, display);
    if (element.id === 'survey-pin-status' || element.id === 'survey-replay-status') element.hidden = !display;
  }

  function groupsFor(view, rows, period, width) {
    if (view === 'bar' || view === 'pie') {
      return activities.map((activity, index) => ({
        ...activity, label: L(activity.name), rows: rows.filter(row => row.activity === index)
      }));
    }
    if (view === 'hist') {
      return Array.from({ length: 60 / width }, (_, index) => {
        const low = index * width;
        const high = low + width;
        return { label: fit('interval', { low, high }), rows: rows.filter(row => row.minutes >= low && row.minutes < high) };
      });
    }
    return Array.from({ length: period }, (_, index) => ({ label: dayText(index + 1), rows: rows.filter(row => row.day === index + 1) }));
  }

  function scaleFor(values, park) {
    const peak = Math.max(...values);
    const step = park ? .5 : Math.max(1, Math.ceil(peak / 4));
    const steps = park ? 4 : Math.max(2, Math.ceil(peak / step));
    return Array.from({ length: steps + 1 }, (_, i) => i * step);
  }

  // Consistent viewBox geometry keeps marks aligned at every viewport size.
  function cartesian(view, values, selected, { small = false, park = false, groups = [], width = 10, interactive = false } = {}) {
    const { left, right, top, floor } = small ? miniPlot : { left: 35, right: 318, top: 17, floor: 161 };
    const ticks = scaleFor(values, park);
    const y = value => floor - (floor - top) * value / ticks.at(-1);
    const span = right - left;
    const cell = span / values.length;
    const center = index => left + (index + .5) * cell;
    const timeX = index => values.length === 1 ? (left + right) / 2 : left + 10 + (span - 20) * index / (values.length - 1);
    const horizontal = (height) => `<path class="gridline" d="M${left} ${height}H${right}"/>`;
    const text = (x, height, label, anchor = 'middle', className = '') => `<text class="${className}" x="${x}" y="${height}" text-anchor="${anchor}">${label}</text>`;
    let marks = horizontal(floor);
    let hits = '';
    if (!small) {
      marks += `<path class="gridline" d="M${left} ${top}V${floor}"/>`;
      ticks.forEach(val => {
        marks += (val ? horizontal(y(val)) : '') + text(left - 6, y(val) + 5, val, 'end');
      });
    }
    if (view === 'bar' || view === 'hist') {
      const barSize = view === 'hist' ? cell : cell * .55;
      values.forEach((v, i) => {
        const color = groups[i]?.[small ? 'night' : 'color'] || 'currentColor';
        const active = selected === i && !small;
        const height = v > 0 ? floor - y(v) : (active ? 1 : 0);
        marks += `<rect data-column="${i}" ${active ? 'class="active-mark" stroke-width="2"' : ''} x="${center(i) - barSize / 2}" y="${floor - height}" width="${barSize}" height="${height}" fill="${color}" fill-opacity="${active || small ? 1 : .76}"/>`;
        if (interactive) hits += `<rect data-hit="${i}" x="${left + i * cell}" y="${top}" width="${cell}" height="${floor - top + 29}"/>`;
        if (view === 'bar' && !small) {
          marks += text(center(i), floor + 22, groups[i].icon, 'middle', 'data-label');
          marks += text(center(i), y(v) - 7, v, 'middle', 'data-label chart-hover');
        }
      });
      if (view === 'hist' && !small) {
        for (let i = 0; i <= values.length; i++) marks += text(left + i * cell, floor + 22, i * width);
      }
    } else {
      const x = timeX;
      const path = values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');
      if (values.length > 1) marks += `<path class="chart-stroke mark-line" d="${path}"/>`;
      values.forEach((v, i) => {
        if (i === selected && !small) {
          marks += `<path class="gridline" stroke-dasharray="3 3" d="M${x(i)} ${y(v)}V${floor}"/>`;
          marks += `<circle class="survey-point-ring" cx="${x(i)}" cy="${y(v)}" r="8" fill="var(--panel)" stroke="currentColor" stroke-width="2"/>`;
        }
        marks += `<circle cx="${x(i)}" cy="${y(v)}" r="${small ? 3.6 : 4}" fill="currentColor"/>`;
        if (interactive) {
          const start = i ? (x(i - 1) + x(i)) / 2 : left;
          const end = i + 1 < values.length ? (x(i) + x(i + 1)) / 2 : right;
          hits += `<rect data-hit="${i}" x="${start}" y="${top}" width="${end - start}" height="${floor - top + 29}"/>`;
        }
        if (!small && (!park || i % 2 === 0 || i === 11)) marks += text(x(i), floor + 22, i + 1);
        if (!small && !park) marks += text(x(i), y(v) - 10, v, 'middle', 'data-label chart-hover');
      });
    }
    const dimensions = small ? `${miniPlot.width} ${miniPlot.height}` : '332 190';
    return `<svg viewBox="0 0 ${dimensions}" aria-hidden="true">${marks}${hits}</svg>`;
  }

  function sectorEnds(groups, total) {
    let count = 0;
    return groups.map(group => {
      count += group.rows.length;
      return total ? 360 * count / total : 0;
    });
  }

  function circlePreview(groups) {
    const total = groups.reduce((sum, group) => sum + group.rows.length, 0);
    const [first, second] = sectorEnds(groups, total);
    const background = total ? `conic-gradient(var(--mint) 0deg ${first}deg,
      var(--gold) ${first}deg ${second}deg, var(--violet) ${second}deg 360deg)` : 'var(--rule)';
    return `<span class="survey-mini-pie" style="background:${background}"></span>`;
  }

  function preview(view, groups) {
    if (view === 'pie') return circlePreview(groups);
    return cartesian(view, groups.map(group => group.rows.length), -1, { small: true, groups });
  }

  function renderPlot(view, groups, selected, total) {
    const host = $('#survey-chart');
    if (view !== 'pie') {
      const counts = groups.map(group => group.rows.length);
      const old = $$('#survey-chart [data-column]');
      const columns = host.dataset.view === view && old.length === counts.length && !motion.matches
        ? old.map(rect => ({ y: getComputedStyle(rect).y, height: getComputedStyle(rect).height })) : [];
      host.innerHTML = cartesian(view, counts, selected, { groups, width: state.width, interactive: true });
      $$('#survey-chart [data-column]').forEach((rect, i) => {
        if (!columns[i]?.height || !rect.animate) return;
        const next = { y: `${rect.getAttribute('y')}px`, height: `${rect.getAttribute('height')}px` };
        if (columns[i].height !== next.height || columns[i].y !== next.y) {
          rect.animate([columns[i], next], { duration: 260, easing: 'cubic-bezier(.2,.75,.2,1)' });
        }
      });
      host.dataset.view = view;
      return;
    }
    host.dataset.view = view;
    if (!$('.survey-circle', host)) {
      host.innerHTML = `<div class="survey-circle"><svg viewBox="0 0 180 180" aria-hidden="true">
        <path class="survey-arm" id="survey-start-arm" d="M90 7V90"/><path class="survey-arm" id="survey-end-arm" d="M90 7V90"/>
        <circle cx="90" cy="90" r="4.5" fill="var(--paper)" stroke="#132c26" stroke-width="1.4"/></svg></div>`;
    }
    const ends = sectorEnds(groups, total);
    const start = ends[selected - 1] || 0;
    const end = ends[selected];
    const circle = $('.survey-circle', host);
    circle.classList.toggle('is-empty', !total);
    circle.style.setProperty('--survey-sector-first', `${ends[0]}deg`);
    circle.style.setProperty('--survey-sector-second', `${ends[1]}deg`);
    $('#survey-start-arm').style.transform = `rotate(${start}deg)`;
    $('#survey-end-arm').style.transform = `rotate(${end}deg)`;
  }

  function legendText(group, view, total) {
    const count = group.rows.length;
    return `${group.label} · ${view === 'pie' && total ? `${+(100 * count / total).toFixed(1)}% · ` : ''}${countText(count)}`;
  }

  function renderLegend(groups, selected, total) {
    const legend = $('#survey-legend');
    legend.innerHTML = groups.map((group, i) => `<button type="button" class="survey-button" data-mark="${i}" aria-pressed="${i === selected}">
      ${group.icon ? `<span aria-hidden="true" style="--mark:${group.color}">${group.icon}</span> ` : ''}${legendText(group, state.view, total)}</button>`).join('');
    $$(focusMatches).forEach((button, i) => registerControl(button, legendText(groups[i], state.view, total)));
  }

  function renderRows(included, matched, field) {
    const matchIds = new Set(matched.map(row => row.id));
    const includedIds = new Set(included.map(row => row.id));
    const cls = row => matchIds.has(row.id) ? 'linked' : includedIds.has(row.id) ? '' : 'outside';
    $('#survey-tickets').innerHTML = state.rows.map(row => `<span class="survey-ticket ${cls(row)}" data-cat="${row.activity}">${matchIds.has(row.id) ? '✓' : activities[row.activity].icon}</span>`).join('');
    $('#survey-rows').innerHTML = state.rows.map(row => {
      const prefix = matchIds.has(row.id) ? '<span aria-hidden="true">✓ </span>' : (!includedIds.has(row.id) ? '<span aria-hidden="true">— </span>' : '');
      return `<tr class="${cls(row)}"><th scope="row"${row.id > original.length ? ' data-read-live' : ''}>${prefix}${row.id}</th><td>${L(activities[row.activity].name)}</td><td>${fit('minutes', { number: row.minutes })}</td><td>${dayText(row.day)}</td></tr>`;
    }).join('');
    $$('#survey-rows :is(th,td)').forEach(cell => {
      registerControl(cell, cell.textContent.replace(/^[✓—]\s*/, ''));
      if (cell.matches('th') && cell.firstElementChild) {
        const suffix = L(cell.parentElement.classList.contains('linked') ? words.matchRow : words.outsideRow);
        cell.setAttribute('aria-label', `${cell.lastChild.textContent} · ${suffix}`);
      }
    });
    $$('[data-col]').forEach(heading => heading.classList.toggle('source-col', heading.dataset.col === field));
  }

  const reportRows = () => state.rows.filter(row => row.day <= state.period);
  const reportKey = rows => `${state.period}:${rows.map(row => row.id).join(',')}`;

  function render() {
    const rows = reportRows();
    const view = views[state.view];
    const allGroups = Object.fromEntries(Object.keys(views).map(key => [key, groupsFor(key, rows, state.period, state.width)]));
    const groups = allGroups[state.view];
    state.mark = Math.min(state.mark, groups.length - 1);
    const mark = groups[state.mark];
    const part = mark.rows.length;
    const isPie = state.view === 'pie';
    const binValue = fit('minutes', { number: state.width });
    const period = periodText(state.period);
    const selection = rows.length ? fit('matches', { label: mark.label, part, total: rows.length }) : L(words.empty);
    const pin = state.pins.find(item => item.view === state.view);
    const samePin = pin && pin.key === reportKey(rows) && (state.view !== 'hist' || state.width === pin.width);

    $$('#survey-previews button').forEach(button => {
      const key = button.dataset.view;
      button.setAttribute('aria-pressed', String(key === state.view));
      registerControl(button, L(views[key].name));
      $('.survey-mini', button).innerHTML = preview(key, allGroups[key]);
    });
    $$('#survey-fields button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.field === view.field)));
    $('#survey-period').value = state.period;
    $('#survey-period').setAttribute('aria-valuetext', period);
    readText($('#survey-period-label'), period);
    $('#survey-bin-control').hidden = state.view !== 'hist';
    $('#survey-bins').value = widthOptions.indexOf(state.width);
    $('#survey-bins').setAttribute('aria-valuetext', binValue);
    readText($('#survey-bin-label'), binValue);
    renderEditor();
    readText($('#survey-chart-title'), L(view.title));
    readText($('#survey-jump'), fit('jump', { name: L(view.name).toLocaleLowerCase(Lab.lang) }));
    const ticks = scaleFor(groups.map(group => group.rows.length), false).join(Lab.lang === 'zh' ? '、' : ', ');
    readText($('#survey-chart-axis'), L(view.axis), isPie ? L(view.axis) : `${L(view.axis)}. ${fit('scale', { ticks })}`);
    readText($('#survey-caption'), L(view.caption));
    readText($('#survey-selection'), selection);
    readText($('#survey-pin'), L(samePin ? words.pinned : pin ? words.updatePin : words.pin));
    $('#survey-pin').disabled = !rows.length;
    $('#survey-open-notebook').hidden = !state.pins.length;
    renderPlot(state.view, groups, state.mark, rows.length);
    renderLegend(groups, state.mark, rows.length);
    renderRows(rows, mark.rows, view.field);
    const name = state.pinStatus?.view && L(views[state.pinStatus.view].name);
    readStatus($('#survey-pin-status'), state.pinStatus ? [state.pinStatus.key, { name }] : null);
    readStatus($('#survey-replay-status'), state.replayStatus && [state.replayStatus]);

    $('#survey-math').hidden = !isPie || !rows.length;
    if (isPie && rows.length) {
      const share = 100 * part / rows.length;
      const angle = 360 * part / rows.length;
      const exact = Number.isInteger(share * 10) && Number.isInteger(angle * 10);
      readText($('#survey-math'), fit(exact ? 'circleExact' : 'circleMath', {
        part, total: rows.length, share: +share.toFixed(1), angle: +angle.toFixed(1)
      }));
    }
  }

  function renderEditor() {
    const menu = $('#survey-activity');
    const activity = activities[state.activity];
    if (menu.lang !== Lab.lang) {
      menu.innerHTML = activities.map((item, i) => `<option value="${i}">${item.icon} ${L(item.name)}</option>`).join('');
      menu.lang = Lab.lang;
      menu.value = state.activity;
    }
    readText($('#survey-new-card'), fit('newCard', { day: dayText(state.period), time: fit('minutes', { number: activity.newMinutes }) }));
    const status = state.editStatus;
    const card = status?.row;
    readStatus($('#survey-edit-status'), status ? [status.key, {
      activity: L(activities[card?.activity ?? state.activity].name), day: card ? dayText(card.day) : ''
    }] : null);
  }

  function selectView(view) {
    if (state.view !== view && views[state.view].field !== views[view].field) {
      const groups = groupsFor(view, reportRows(), state.period, state.width);
      state.mark = Math.max(0, groups.findIndex(group => group.rows.length));
    }
    if (state.view !== view) state.pinStatus = null;
    state.view = view;
    render();
  }

  function selectField(field) {
    selectView(views[state.view].field === field ? state.view : fieldViews[field]);
  }

  function editCards(add) {
    const { activity } = state;
    if (add) {
      if (state.rows.length >= 36) {
        state.editStatus = { key: 'limit' };
        renderEditor();
        return;
      }
      const row = { id: state.next++, day: state.period, activity, minutes: activities[activity].newMinutes };
      state.rows = [...state.rows, row].sort((a, b) => a.day - b.day || a.id - b.id);
      state.editStatus = { key: 'added', row };
    } else {
      const row = reportRows().findLast(item => item.activity === activity);
      if (!row) {
        state.editStatus = { key: 'noMatch' };
        renderEditor();
        return;
      }
      state.rows = state.rows.filter(item => item.id !== row.id);
      state.editStatus = { key: 'removed', row };
    }
    if (views[state.view].field === 'activity') state.mark = activity;
    state.pinStatus = null;
    render();
  }

  function setReplayStatus(key) {
    state.replayStatus = key;
    readStatus($('#survey-replay-status'), key && [key]);
  }

  function flightTarget(view, chart, groups, row, total) {
    const groupIndex = groups.findIndex(group => group.rows.includes(row));
    const order = groups[groupIndex].rows.indexOf(row);
    if (view === 'pie') {
      const before = groups.slice(0, groupIndex).reduce((sum, item) => sum + item.rows.length, 0);
      const theta = (before + order + .5) / total * 2 * Math.PI;
      return [
        chart.left + chart.width * (.5 + Math.sin(theta) * .38),
        chart.top + chart.height * (.5 - Math.cos(theta) * .38)
      ];
    }
    const { left, right, top, floor, width, height } = miniPlot;
    const scale = Math.min(chart.width / width, chart.height / height);
    const startX = chart.left + (chart.width - width * scale) / 2;
    const startY = chart.top + (chart.height - height * scale) / 2;
    const max = scaleFor(groups.map(group => group.rows.length)).at(-1);
    const count = view === 'line' ? groups[groupIndex].rows.length : order + .5;
    let x = left + (right - left) * (groupIndex + .5) / groups.length;
    if (view === 'line' && groups.length > 1) {
      x = left + 10 + (right - left - 20) * groupIndex / (groups.length - 1);
    }
    return [startX + x * scale, startY + (floor - (floor - top) * count / max) * scale];
  }

  function foldCards(announce = false) {
    const layer = $('#survey-flight');
    layer.replaceChildren();
    const frames = $$('#survey-previews button');
    const minis = frames.map(frame => $('.survey-mini', frame));
    minis.forEach(mini => mini.getAnimations?.().forEach(animation => animation.cancel()));
    if (motion.matches || !layer.animate) {
      if (announce) setReplayStatus(motion.matches ? 'motionOff' : 'previewsReady');
      return;
    }
    const bounds = layer.getBoundingClientRect();
    const tickets = $$('#survey-tickets .survey-ticket:not(.outside)');
    if (!tickets.length) {
      if (announce) setReplayStatus('noReplay');
      return;
    }
    if (announce) setReplayStatus(null);
    const positions = tickets.map(ticket => ticket.getBoundingClientRect());
    const targets = minis.map(mini => mini.firstElementChild.getBoundingClientRect());
    minis.forEach((mini, i) => mini.animate([
      { opacity: .2, transform: 'scale(.94)' },
      { opacity: .48, transform: 'scale(.98)', offset: .7 },
      { opacity: 1, transform: 'scale(1)' }
    ], { duration: 820, delay: i * 95, easing: 'ease-out', fill: 'backwards' }));
    const rows = reportRows();
    const groupsByView = frames.map(frame => groupsFor(frame.dataset.view, rows, state.period, state.width));
    tickets.forEach((ticket, i) => targets.forEach((chart, index) => {
      const token = ticket.cloneNode(true);
      const source = positions[i];
      const x = source.left - bounds.left;
      const y = source.top - bounds.top;
      const [targetX, targetY] = flightTarget(frames[index].dataset.view, chart, groupsByView[index], rows[i], rows.length);
      const destX = targetX - bounds.left - 9;
      const destY = targetY - bounds.top - 10;
      token.classList.remove('linked');
      layer.append(token);
      const animation = token.animate([
        { transform: `translate(${x}px, ${y}px)`, opacity: 0 },
        { transform: `translate(${x}px, ${y}px)`, opacity: .94, offset: .16 },
        { transform: `translate(${destX}px, ${destY}px) rotate(${(i % 5 - 2) * 18}deg) scale(.28)`, opacity: 0 }
      ], { duration: 650, delay: i * 9 + index * 100, easing: 'cubic-bezier(.35,.05,.2,1)', fill: 'backwards' });
      animation.onfinish = () => {
        const finished = token.isConnected && layer.childElementCount === 1;
        token.remove();
        if (finished && announce) setReplayStatus('folded');
      };
    }));
  }

  function parkMonthName(index) {
    return new Intl.DateTimeFormat(Lab.lang === 'zh' ? 'zh-CN' : 'en-US', { month: 'long', timeZone: 'UTC' })
      .format(new Date(Date.UTC(2024, index, 1)));
  }

  function parkMonthText(index) {
    return fit('parkValue', { month: parkMonthName(index), number: parkCounts[index].toLocaleString('en-US') });
  }

  function renderPark() {
    const slider = $('#park-month');
    const month = +slider.value;
    const value = parkMonthText(month);
    slider.setAttribute('aria-valuetext', value);
    readText($('#park-count'), value);
    const values = parkCounts.map(n => n / 1e6);
    const heading = $('#park-chart').previousElementSibling;
    const scale = fit('scale', { ticks: scaleFor(values, true).join(Lab.lang === 'zh' ? '、' : ', ') });
    const axis = Lab.lang === 'zh' ? heading.dataset.zh : heading.dataset.en || heading.textContent;
    registerControl(heading, `${axis}. ${scale}`);
    $('#park-chart').innerHTML = cartesian('line', values, month, { park: true, interactive: true });
  }

  function renderWorkedSector() {
    const control = $('#survey-sector-total');
    const whole = +control.value;
    const angle = 360 / whole;
    const angleText = angle === +angle.toFixed(1) ? `${angle}°` : fit('aboutAngle', { angle: angle.toFixed(1) });
    $('.survey-sector-demo span:last-child').style.setProperty('--survey-worked-wedge', `${angle}deg`);
    control.setAttribute('aria-valuetext', countText(whole));
    readText($('#survey-sector-value'), countText(whole));
    readText($('#survey-sector-caption'), fit('fixedPart', { whole, angle: angleText }));
  }

  function pinView() {
    const rows = reportRows();
    if (!rows.length) return;
    const next = { view: state.view, rows, key: reportKey(rows), period: state.period, width: state.width, note: '' };
    const existing = state.pins.findIndex(pin => pin.view === next.view);
    if (existing !== -1) {
      const previous = state.pins[existing];
      if (previous.key === next.key && (next.view !== 'hist' || previous.width === next.width)) {
        state.pinStatus = { key: 'saved', view: next.view };
        render();
        return;
      }
      next.note = previous.note;
      state.pins[existing] = next;
    } else {
      if (state.pins.length === 2) {
        state.pinStatus = { key: 'full' };
        render();
        return;
      }
      state.pins.push(next);
    }
    state.pinStatus = { key: 'saved', view: next.view };
    renderNotebook();
    render();
  }

  function renderNotebook() {
    const notebook = $('#survey-notebook');
    const { pins } = state;
    const uniqueReport = pins.length === 2 && pins[0].key === pins[1].key;
    readText($('#survey-notebook-status'), L(pins.length === 2 ? (uniqueReport ? words.notebookTwo : words.notebookMixed) : pins.length ? words.notebookOne : words.notebookNone));
    notebook.replaceChildren();
    pins.forEach((pin, index) => {
      const groups = groupsFor(pin.view, pin.rows, pin.period, pin.width);
      const article = document.createElement('article');
      article.className = 'survey-snapshot';
      article.innerHTML = `<h3>${L(views[pin.view].name)}</h3>
        <p>${fit('snapshot', { period: periodText(pin.period), count: countText(pin.rows.length) })}</p>
        <div class="survey-mini" aria-hidden="true">${preview(pin.view, groups)}</div>
        <p class="survey-snapshot-values"></p>
        <label for="survey-note-${index}">${L(words.note)}</label>
        <textarea id="survey-note-${index}" rows="2"></textarea>
        <button class="survey-text-button" type="button">${L(words.forget)}</button>`;
      readText($('.survey-snapshot-values', article), groups.map(group => legendText(group, pin.view, pin.rows.length)).join(' / '));
      const note = $('textarea', article);
      note.value = pin.note;
      note.addEventListener('input', () => { pin.note = note.value; });
      const remove = $('button', article);
      remove.addEventListener('click', () => {
        state.pins.splice(index, 1);
        state.pinStatus = null;
        renderNotebook();
        render();
        ($('.survey-snapshot button', notebook) || $('#notebook .survey-text-button')).focus();
      });
      $$('label, button', article).forEach(el => registerControl(el));
      notebook.append(article);
    });
    for (let i = pins.length; i < 2; i++) {
      const slot = document.createElement('p');
      slot.className = 'survey-snapshot survey-empty-slot';
      readText(slot, L(words.notebookEmpty));
      notebook.append(slot);
    }
  }

  const quiz = [
    {
      q: pair('What is one unit of observation in the fictional park survey?', '这份模拟公园调查中，一个观察单位是什么？'),
      options: [pair('One surveyed visit', '一次受访游览'), pair('One activity category', '一种活动类别'), pair('One day of totals', '一天的汇总'), pair('One minute of a visit', '游览中的一分钟')],
      answer: 0, explain: pair('Each card records one surveyed visit, with its activity, stay length, and day.', '每张卡记录一次受访游览，包括活动、停留时长和日期。')
    },
    {
      q: pair('Which is a measurement recorded on an individual card?', '哪一项是单张调查卡上记录的测量值？'),
      options: [pair('20 minutes', '20 分钟'), pair('Trail', '徒步'), pair('12 trail cards', '12 张徒步卡'), pair('Day 1', '第 1 天')],
      answer: 0, explain: pair('Stay length measures duration in minutes. Twelve trail cards is a tally made across rows.', '停留时长以分钟为单位。12 张徒步卡是汇总多条记录后得到的计数。')
    },
    {
      q: pair('Which display makes the difference between 12 trail cards and 8 pond cards easiest to see?', '哪种图最容易看出 12 张徒步卡与 8 张池塘卡相差多少？'),
      options: [pair('A bar chart of activities', '按活动绘制的条形图'), pair('A line graph by day', '按日期绘制的折线图'), pair('A histogram of stay lengths', '停留时长的频数直方图'), pair('A circle graph by day', '按日期绘制的扇形统计图')],
      answer: 0, explain: pair('Each activity gets a bar with the same baseline. The heights differ by four cards.', '各项活动的条形从同一基线起画。两根条形的高度相差 4 张卡。')
    },
    {
      q: pair('On Day 1, one of four cards is a trail card. What is the central angle of the trail sector?', '第 1 天有 4 张卡，其中 1 张是徒步卡。徒步扇形的圆心角是多少？'),
      options: [pair('90°', '90°'), pair('180°', '180°'), pair('15°', '15°'), pair('360°', '360°')],
      answer: 0, explain: pair('Use four Day 1 cards as the whole. One quarter of 360° is 90°.', '整体是第 1 天的 4 张卡。360° 的四分之一是 90°。')
    },
    {
      q: pair('With 10-minute bins, which bin takes a stay of exactly 20 minutes?', '组距为 10 分钟时，恰好停留 20 分钟的卡片归到哪一组？'),
      options: [pair('20 to under 30 minutes', '20 到不足 30 分钟'), pair('10 to under 20 minutes', '10 到不足 20 分钟'), pair('30 to under 40 minutes', '30 到不足 40 分钟'), pair('Both bins that meet at 20', '在 20 处相接的两组')],
      answer: 0, explain: pair('Here each bin includes its left endpoint and excludes its right endpoint. Only the bin starting at 20 includes 20.', '这里每组包含左端点，不包含右端点。20 只属于从 20 开始的那一组。')
    },
    {
      q: pair('Why do the park survey’s histogram bars touch?', '为什么公园调查的频数直方图中，相邻的柱子相接？'),
      options: [pair('Their intervals meet on a number scale.', '因为相邻的数值区间在数轴上相接。'), pair('The activities have equal counts.', '因为各项活动的张数相同。'), pair('The survey counted every visitor.', '因为调查统计了每位游客。'), pair('The heights show percentages.', '因为柱高表示百分比。')],
      answer: 0, explain: pair('The intervals sit next to each other on the minutes scale. Each bar counts the cards in its bin.', '这些区间在分钟刻度上首尾相接。柱高表示该组内的卡片张数。')
    },
    {
      q: pair('How should you order the points to show how daily card totals changed?', '要展示每天的调查卡张数怎样变化，应按什么顺序连点？'),
      options: [pair('From Day 1 through Day 4', '从第 1 天到第 4 天'), pair('From most cards to fewest', '按卡片张数从多到少'), pair('In alphabetical order by activity', '按活动名称排序'), pair('From shortest visit to longest', '按停留时长从短到长')],
      answer: 0, explain: pair('The line graph keeps time order. Sorting by count would hide the rise and dip between neighboring days.', '折线图保留时间顺序。按张数排序会掩盖相邻日期之间的升降。')
    },
    {
      q: pair('Two surveys each show trail as half a circle. Their totals are 12 and 24. What can you conclude?', '两份调查中，徒步都占半圆。调查总数分别是 12 张和 24 张。能得出什么结论？'),
      options: [pair('The shares match, and the trail counts are 6 and 12.', '占比相同，徒步卡分别有 6 张和 12 张。'), pair('Both surveys have 12 trail cards.', '两份调查都有 12 张徒步卡。'), pair('The larger survey has a larger trail share.', '卡片更多的调查，徒步占比更大。'), pair('The trail counts must match.', '徒步卡的张数一定相同。')],
      answer: 0, explain: pair('A half-circle gives the share. Multiply one half by each total to recover the counts.', '半圆表示二分之一。用二分之一分别乘以各自的总数，就能求出徒步卡张数。')
    }
  ];

  // Provide equivalents for the pointer hit areas, which are hidden from assistive
  // technology. Survey marks have labelled buttons and park months have a slider.
  function selectMark(index) {
    state.mark = index;
    render();
  }

  function pickGraphMark(event) {
    const hit = event.target.closest('[data-hit]');
    if (hit) {
      selectMark(+hit.dataset.hit);
      return;
    }
    const circle = event.target.closest('.survey-circle:not(.is-empty)');
    if (!circle) return;
    const bounds = circle.getBoundingClientRect();
    const x = event.clientX - (bounds.left + bounds.width / 2);
    const y = event.clientY - (bounds.top + bounds.height / 2);
    if (Math.hypot(x, y) > bounds.width / 2) return;
    const angle = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
    const rows = reportRows();
    const ends = sectorEnds(groupsFor('pie', rows), rows.length);
    selectMark(ends.findIndex(end => end > angle));
  }

  function registerQuizText() {
    $$('#survey-quiz :is(.feedback,.qnext,.qtext [data-noread])').forEach(el => {
      el.removeAttribute('data-noread');
      registerControl(el);
    });
  }

  function init() {
    const figure = $('#survey-figure');
    let dragged = null;
    $$('#survey-fields button').forEach(button => {
      button.addEventListener('click', () => selectField(button.dataset.field));
      button.addEventListener('dragstart', event => {
        dragged = button.dataset.field;
        event.dataTransfer.setData('text/plain', dragged);
        event.dataTransfer.effectAllowed = 'copy';
        figure.classList.add('drop-ready');
      });
      button.addEventListener('dragend', () => {
        dragged = null;
        figure.classList.remove('drop-ready');
      });
    });
    figure.addEventListener('dragover', event => { if (dragged) event.preventDefault(); });
    figure.addEventListener('drop', event => {
      if (!dragged) return;
      event.preventDefault();
      selectField(dragged);
      figure.classList.remove('drop-ready');
    });
    $$('#survey-previews button').forEach(button => {
      button.addEventListener('click', () => selectView(button.dataset.view));
    });
    $('#survey-legend').addEventListener('click', event => {
      const button = event.target.closest(focusMatches);
      if (!button) return;
      selectMark(+button.dataset.mark);
      $(`${focusMatches}[data-mark="${state.mark}"]`).focus({ preventScroll: true });
    });
    $('#survey-chart').addEventListener('click', pickGraphMark);
    $('#survey-period').addEventListener('input', event => {
      state.period = +event.target.value;
      state.editStatus = null;
      state.pinStatus = null;
      render();
    });
    $('#survey-bins').addEventListener('input', event => {
      const previousStart = state.mark * state.width;
      const anchor = reportRows().find(row => row.minutes >= previousStart && row.minutes < previousStart + state.width);
      state.width = widthOptions[+event.target.value];
      state.mark = Math.floor((anchor?.minutes ?? previousStart) / state.width);
      state.pinStatus = null;
      render();
    });
    $('#survey-activity').addEventListener('change', event => {
      state.activity = +event.target.value;
      state.editStatus = null;
      renderEditor();
    });
    $('#survey-plus').addEventListener('click', () => editCards(true));
    $('#survey-minus').addEventListener('click', () => editCards(false));
    $('#survey-reset').addEventListener('click', () => {
      state.rows = [...original];
      state.editStatus = { key: 'restored' };
      state.pinStatus = null;
      render();
    });
    $('#survey-replay').addEventListener('click', () => foldCards(true));
    $('#survey-pin').addEventListener('click', pinView);
    $('#park-month').addEventListener('input', renderPark);
    $('#survey-sector-total').addEventListener('input', renderWorkedSector);
    $('#park-chart').addEventListener('click', event => {
      const hit = event.target.closest('[data-hit]');
      if (!hit) return;
      $('#park-month').value = hit.dataset.hit;
      renderPark();
    });
    const quizHost = $('#survey-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    $('.feedback', quizHost).setAttribute('role', 'status');
    const progress = $('.qtext', quizHost);
    progress.tabIndex = -1;
    quizHost.addEventListener('click', event => {
      registerQuizText();
      if (event.target.closest('.opt')) $('.qnext', quizHost).focus({ preventScroll: true });
      if (event.target.closest('.qnext')) progress.focus();
    });
    Lab.registerPool(quiz.flatMap(item => [item.q, ...item.options, item.explain])
      .flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]));
    Lab.readAll(() => {
      const phrases = [...Object.values(views).flatMap(view => [view.name, view.title, view.caption, view.axis]),
        ...activities.map(item => item.name), words.empty, words.limit, words.pin, words.pinned, words.updatePin, words.note,
        words.forget, words.notebookNone, words.notebookOne, words.notebookTwo, words.notebookMixed, words.notebookEmpty,
        words.full, words.restored, words.motionOff, words.previewsReady, words.noReplay, words.folded];
      const localized = [
        ...Array.from({ length: 12 }, (_, i) => parkMonthText(i)),
        ...widthOptions.map(number => fit('minutes', { number })),
        ...[1, 2, 3, 4].map(periodText),
        ...Object.values(views).map(view => fit('saved', { name: L(view.name) }))
      ];
      return [...phrases.map(L), ...localized].map(text => [text, Lab.lang]);
    });

    Lab.onLang(() => {
      document.title = L(pair('Four Graphs for a Park Survey · Genius Classroom', '公园调查的四种统计图 · 天才课堂'));
      $$('[data-survey-aria]').forEach(el => el.setAttribute('aria-label', L(words[el.dataset.surveyAria])));
      const photo = $('.survey-photo img');
      if (!photo.dataset.altEn) photo.dataset.altEn = photo.alt;
      photo.alt = Lab.lang === 'zh' ? photo.dataset.altZh : photo.dataset.altEn;
      $$('main :is(summary,label,a,button:not(.opt):not(.qnext),[data-zh]:not(span),[data-zh-html])')
        .forEach(el => registerControl(el));
      const textbook = $('.lab-footer p');
      if (textbook) readText(textbook, L(pair('Grade 7 PEP · Collecting, Organizing, and Displaying Data',
        '人教版七年级下册 · 数据的收集、整理与描述')));
      registerQuizText();
      render();
      renderPark();
      renderWorkedSector();
      renderNotebook();
    });

    $('.survey-worked-line').innerHTML = preview('line', groupsFor('line', original, 4));
    $$('.survey-preview-example').forEach(example => {
      const view = example.dataset.example;
      example.innerHTML = preview(view, groupsFor(view, original, 4, 10));
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        foldCards();
      }, { threshold: .25 });
      observer.observe($('#survey-wall'));
    } else requestAnimationFrame(() => foldCards());
    motion.addEventListener('change', event => {
      if (!event.matches) return;
      $('#survey-flight').replaceChildren();
      $$('.survey-mini').forEach(mini => mini.getAnimations?.().forEach(animation => animation.cancel()));
    });
  }

  Lab.ready(init);
})();
