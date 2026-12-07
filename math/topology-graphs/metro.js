(Topo => {
  'use strict';

  const { $, $$, L, pair, show, mapLabel, loopInView, rangeValue, motion } = Topo;

  const stations = [
    { name: pair('School', '学校'), point: [52, 151], label: [52, 183], time: [52, 215] },
    { name: pair('Library', '图书馆'), point: [124, 65], label: [124, 38], time: [124, 92] },
    { name: pair('Park', '公园'), point: [267, 65], label: [267, 38], time: [267, 92] },
    { name: pair('Arena', '体育馆'), point: [348, 151], label: [348, 183], time: [348, 215] },
    { name: pair('Market', '集市'), point: [196, 220], label: [196, 250], time: [196, 193] },
  ];

  const regular = [
    { a: 0, b: 1, minutes: 2, label: [75, 99] },
    { a: 1, b: 2, minutes: 4, label: [196, 65] },
    { a: 2, b: 3, minutes: 3, label: [321, 98] },
    { a: 0, b: 3, minutes: 12, label: [199, 151] },
    { a: 0, b: 4, minutes: 5, label: [113, 205], branch: true },
    { a: 4, b: 3, minutes: 6, label: [286, 204], branch: true },
    { a: 1, b: 4, minutes: 3, label: [151, 126], branch: true },
  ];
  const origin = 0;
  const finish = 3;

  const text = {
    pause: pair('Pause train','暂停列车'),
    play: pair('Play train','播放列车'),
    start: pair('Check School first', '先算学校站'),
    step: pair('Check the next station', '算下一站'),
    replay: pair('Restart station search', '重新逐站查找'),
  };

  function dijkstra(tracks) {
    const times = stations.map(() => Infinity);
    const via = stations.map(() => null);
    const fixed = new Set();
    const rounds = [];
    times[origin] = 0;
    while (!fixed.has(finish)) {
      const current = times.reduce((best, time, i) => !fixed.has(i) && time < (best < 0 ? Infinity : times[best]) ? i : best, -1);
      if (current < 0) break;
      fixed.add(current);
      const checked = [];
      const updates = [];
      if (current !== finish) tracks.forEach(({ a, b, minutes }, i) => {
        if (a !== current && b !== current) return;
        const other = a === current ? b : a;
        if (fixed.has(other)) return;
        checked.push(i);
        if (times[current] + minutes < times[other]) {
          times[other] = times[current] + minutes;
          via[other] = { previous: current, edge: i };
          updates.push(other);
        }
      });
      rounds.push({ current, checked, updates, times: [...times], fixed: new Set(fixed) });
    }
    const route = [finish];
    const path = [];
    for (let cursor = finish; via[cursor]; cursor = via[cursor].previous) {
      path.unshift(via[cursor].edge);
      route.unshift(via[cursor].previous);
    }
    const result = times[finish];
    const direct = tracks.find(({ a, b }) => a === origin && b === finish).minutes;
    const end = pair(`Fastest ride: ${result} minutes. The direct ride takes ${direct} minutes.`, `最快要 ${result} 分钟。直达要 ${direct} 分钟。`);
    const itinerary = pair(route.map(i => stations[i].name.en).join(' → '), route.map(i => stations[i].name.zh).join(' → '));
    const segments = tracks.map(({ a, b, minutes }) =>
      pair(`${stations[a].name.en} to ${stations[b].name.en}: ${minutes} min`, `${stations[a].name.zh}到${stations[b].name.zh}：${minutes} 分钟`));
    for (const round of rounds) {
      const { current, times, updates } = round;
      const name = stations[current].name;
      const en = updates.map(i => `${stations[i].name.en} ${times[i]}`).join(', ');
      const zh = updates.map(i => `${stations[i].name.zh} ${times[i]}`).join('、');
      round.confirmed = pair(`${name.en} is confirmed at ${times[current]} minutes.`, `确认到${name.zh}最少要 ${times[current]} 分钟。`);
      round.changes = updates.length ? pair(`New times (minutes) · ${en}`, `更新用时（分钟）· ${zh}`)
        : pair('No shorter times from here.', '从这一站出发，没有找到更省时的走法。');
      round.times.forEach((time, i) => {
        if (!Number.isFinite(time)) return;
        const label = `${time}${round.fixed.has(i) ? ' ✓' : ''}`;
        pair(label, label);
      });
    }
    tracks.forEach(({ minutes }) => pair(String(minutes), String(minutes)));
    return { tracks, rounds, route, path, end, itinerary, segments, result };
  }

  const variants = Array.from({ length: 6 }, (_, delay) => {
    pair(String(delay), String(delay));
    return dijkstra(regular.map((line, i) => i === 1 ? { ...line, minutes: line.minutes + delay } : line));
  });

  function metroLab() {
    const overlay = $('#metro-overlay');
    const svg = $('#metro-svg');
    const slider = $('#metro-delay');
    let round = null;
    let delay = 0;
    let elapsed = 0;
    let train = null;

    function moveTrain() {
      if (!train) return;
      const model = variants[delay];
      let minutes = elapsed / 450;
      let leg = 0;
      while (leg < model.path.length - 1 && minutes > model.tracks[model.path[leg]].minutes) {
        minutes -= model.tracks[model.path[leg]].minutes;
        leg++;
      }
      const t = minutes / model.tracks[model.path[leg]].minutes;
      const [x, y] = stations[model.route[leg]].point;
      const [nextX, nextY] = stations[model.route[leg + 1]].point;
      const angle = Math.atan2(nextY - y, nextX - x) * 180 / Math.PI;
      train.setAttribute('transform', 'translate(' + (x + (nextX - x) * t) + ' ' +
        (y + (nextY - y) * t) + ') rotate(' + angle + ')');
    }

    const loop = loopInView(svg, delta => {
      elapsed = (elapsed + delta) % (variants[delay].result * 450);
      moveTrain();
    });

    function trainLabel() {
      show('#metro-train', loop.playing ? text.pause : text.play);
    }

    function render() {
      const model = variants[delay];
      const state = model.rounds[round];
      const last = round === model.rounds.length - 1;
      const revealed = round == null || last;
      const chart = [];
      let drawing = `<rect class="water" width="400" height="280"/><g fill="none" stroke="var(--topo-route)" opacity=".17" stroke-width="1.5">
        <path d="M0 58H400M0 108H400M0 175H400M0 230H400M35 0V280M146 0V280M249 0V280M360 0V280"/>
        <path d="M0 0l400 280M400 0L0 280" stroke-dasharray="3 8"/>
        </g>`;
      model.tracks.forEach(({ a, b, minutes, label, branch }, i) => {
        const [x1, y1] = stations[a].point;
        const [x2, y2] = stations[b].point;
        const variant = revealed && model.path.includes(i) ? 'fast' : state?.checked.includes(i) ? 'checked' : '';
        drawing += `<line class="track ${branch ? 'branch' : ''} ${variant}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
        chart.push(mapLabel(...label, String(minutes), 'track-minutes'));
      });
      stations.forEach(({ name, point: [x, y], label, time }, i) => {
        const variant = revealed && model.route.includes(i) ? 'fast' : state?.fixed.has(i) ? 'fixed' : '';
        const rim = i === origin || i === finish ? 12 : 9;
        drawing += `<circle class="station ${variant}" cx="${x}" cy="${y}" r="${rim}"/>`;
        if (variant) drawing += `<text class="station-glyph ${variant}" x="${x}" y="${y}">${variant === 'fast' ? '•' : '✓'}</text>`;
        chart.push(mapLabel(...label, name));
        const minutes = state?.times[i];
        if (Number.isFinite(minutes)) chart.push(mapLabel(...time, `${minutes}${state.fixed.has(i) ? ' ✓' : ''}`, `station-time ${variant}`));
      });
      if (revealed) {
        drawing += '<g id="metro-car"><rect x="-9" y="-5" width="18" height="10" rx="3"/><path d="M0-3v6m4-6v6"/></g>';
      }
      svg.innerHTML = drawing;
      train = $('#metro-car');
      moveTrain();
      overlay.replaceChildren(...chart);
      rangeValue(slider, delay);
      trainLabel();
      $('#metro-change').hidden = !state;
      $('#metro-round').hidden = !state || last;
      $('#metro-itinerary').hidden = !revealed;
      show('#metro-step', last ? text.replay : round == null || round === -1 ? text.start : text.step);
      show('#metro-change', state?.confirmed);
      show('#metro-round', state?.changes);
      show('#metro-fastest', model.end);
      show('#metro-route', model.itinerary);
      $$('#metro-segments li').forEach((el, i) => { el.textContent = L(model.segments[i]); });
    }


    function updateDelay(value) {
      delay = value;
      round = null;
      elapsed = 0;
      render();
    }
    slider.addEventListener('input', () => updateDelay(Number(slider.value)));
    $('#metro-reset').addEventListener('click', () => updateDelay(0));
    $('#metro-train').addEventListener('click', () => {
      loop.playing = !loop.playing;
      trainLabel();
    });
    $('#metro-step').addEventListener('click', () => {
      round = round === variants[delay].rounds.length - 1 ? 0 : (round ?? -1) + 1;
      render();
    });
    const search = $('#metro-search');
    search.addEventListener('toggle', () => {
      if (!search.open && round != null) {
        round = null;
        render();
      }
    });
    motion.addEventListener('change', () => {
      if (motion.matches) loop.playing = false;
      trainLabel();
    });
    Lab.onLang(render);
  }

  Object.assign(Topo, { metroLab });
})(window.TopoGraphs);
