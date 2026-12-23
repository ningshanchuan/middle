(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const languages = ['en', 'zh'];
  const both = items => items.flatMap(item => languages.map(lang => [item[lang], lang]));
  const fill = (copy, values) => pair(...languages.map(lang =>
    copy[lang].replace(/\{(\w+)\}/g, (_, key) => String(values[key]))
  ));
  const range = (count, start = 0) => Array.from({ length: count }, (_, i) => i + start);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const set = (id, copy) => {
    const el = $(id);
    const value = L(copy);
    if (el.textContent !== value) el.textContent = value;
  };
  const show = (id, visible) => { $(id).hidden = !visible; };
  const effects = (node, subtree = false) =>
    node.getAnimations({ subtree }).filter(animation => animation.id === 'infinity-step');
  function animate(node, frames, duration = 330) {
    effects(node).forEach(animation => animation.cancel());
    if (motion.matches || document.hidden || !node.closest('[data-visible]')) return;
    node.animate(frames, { id: 'infinity-step', duration, easing: 'cubic-bezier(.22,.7,.28,1)' });
  }


  const t = (en, zh) => L(pair(en, zh));
  const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);

  // Each exhibit owns one timeout. Only an actual step paints a new frame.
  // Pausing the timeline also suspends any in-flight Web Animations.
  function player(id, advance, delay) {
    const button = $('#' + id + 'Play');
    const stage = button.closest('#successor,figure');
    const card = stage.closest('.inf-lab') || stage;
    let visible = false, playing = !motion.matches, timer;
    const label = () => set('#' + id + 'Play', playing ? pair('Ⅱ Pause', 'Ⅱ 暂停') : pair('▶ Play', '▶ 播放'));
    function sync() {
      clearTimeout(timer);
      const active = visible && !document.hidden && playing;
      stage.toggleAttribute('data-visible', visible && !document.hidden);
      effects(stage, true).forEach(a => {
        if (active) a.play();
        else a.pause();
      });
      label();
      if (active) timer = setTimeout(() => {
        if (visible && !document.hidden && playing) advance();
        sync();
      }, typeof delay === 'function' ? delay() : delay);
    }
    function manual() {
      clearTimeout(timer);
      playing = false;
      effects(stage, true).forEach(a => a.cancel());
      label();
    }
    button.onclick = () => { playing = !playing; sync(); };
    card.addEventListener('click', e => {
      if (e.target.closest('button') && !button.contains(e.target)) manual();
    }, true);
    card.addEventListener('input', manual, true);
    card.addEventListener('focusin', e => { if (e.target.matches('input')) manual(); });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .15;
      sync();
    }, { threshold: [0, .15] }).observe(stage);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', () => { if (motion.matches) manual(); });
    Lab.onLang(label);
  }
  const hall = $('.hero-hall');
  let hallVisible = false;
  function lightHall() {
    hall.style.setProperty('--light', hallVisible && !document.hidden ? 'running' : 'paused');
  }
  new IntersectionObserver(([entry]) => { hallVisible = entry.isIntersecting; lightHall(); }).observe(hall);
  document.addEventListener('visibilitychange', lightHall);

  const positive = input => /^\d+$/.test(input.value) && BigInt(input.value) > 0n ? BigInt(input.value) : null;
  const invalid = pair('Enter a positive whole number.', '请输入正整数。');
  const big = $('#bigN');
  function successor(step = false) {
    let n = positive(big);
    if (!n && step) n = 1n;
    else if (step) n++;
    if (step) big.value = n;
    set('#nextN', n ? '+ 1 = ' + (n + 1n) : invalid);
  }
  big.oninput = () => successor();
  $('#bigNext').onclick = () => successor(true);
  player('big', () => successor(true), 2000);
  Lab.onLang(() => successor());

  const trips = [
    pair('Guest n → Room n + 1. The newcomer takes Room 1.', '原住客 n → n + 1 号房。新客人住 1 号房。'),
    pair('Guest n → Room 2n. Bus seat n → Room 2n − 1.', '原住客 n → 2n 号房。巴士座位 n → 2n − 1 号房。'),
    pair('Guest n → Room 2n − 1. Bus b, seat s → Room 2ᵇ × (2s − 1).', '原住客 n → 2n − 1 号房。第 b 辆车的 s 号座 → 2ᵇ × (2s − 1) 号房。')
  ];
  const hotelCopy = {
    original: pair('Every room is taken. Guest n is in Room n.', '客满。原住客 n 住在 n 号房。'),
    current: pair('Room {room} · Original guest {seat}', '{room} 号房 · 原住客 {seat}'),
    newGuest: pair('Room 1 · The guest who just arrived', '1 号房 · 刚到的那位客人'),
    bus: pair('Room {room} · Bus {bus}, seat {seat}', '{room} 号房 · {bus} 号巴士的 {seat} 号座位')
  };
  // Invert each plan exactly, including beyond Number.MAX_SAFE_INTEGER.
  function occupant(room, trip) {
    if (trip === -1) return { bus: 0, seat: room };
    if (trip === 0) return room === 1n ? { bus: 1, seat: 0n } : { bus: 0, seat: room - 1n };
    if (trip === 1) return room % 2n ? { bus: 1, seat: (room + 1n) / 2n } : { bus: 0, seat: room / 2n };
    let odd = room, bus = 0;
    while (odd % 2n === 0n) { odd /= 2n; bus++; }
    return { bus, seat: (odd + 1n) / 2n };
  }
  function roomDescription(room, guest) {
    if (!guest.seat) return hotelCopy.newGuest;
    return fill(guest.bus ? hotelCopy.bus : hotelCopy.current, { room, ...guest });
  }
  const roomN = $('#roomN');
  let trip = motion.matches ? 1 : -1, start = 1n, plan = motion.matches ? 3 : 0;
  const short = n => n > 999n ? '…' + String(n).slice(-3) : String(n);
  const doors = range(8).map(i => {
    const door = document.createElement('button');
    door.className = 'room';
    door.innerHTML = '<span class="room-number"></span><span class="room-tag"></span>';
    door.onclick = () => { roomN.value = start + BigInt(i); renderHotel(); };
    $('#rooms').append(door);
    return door;
  });
  function renderHotel(move = false) {
    const room = positive(roomN);
    if (room && (room < start || room >= start + 8n)) start = room - (room - 1n) % 8n;
    const tags = doors.map(d => $('.room-tag', d));
    const boxes = move ? tags.map(tag => tag.getBoundingClientRect()) : [];
    doors.forEach((door, i) => {
      const r = start + BigInt(i), guest = occupant(r, trip);
      door.setAttribute('aria-label', L(roomDescription(r, guest)));
      door.setAttribute('aria-pressed', r === room);
      $('.room-number', door).textContent = short(r);
      const tag = tags[i];
      tag.className = 'room-tag ' + (guest.bus ? 'arriving' : 'returning');
      const seat = guest.seat ? short(guest.seat) : '';
      tag.textContent = guest.bus ? '✦' + (trip === 2 ? guest.bus + '·' : '') + seat : '● ' + seat;
      if (move) {
        const from = boxes[Number(guest.seat - start)];
        const dx = from ? from.left - boxes[i].left : -200;
        const dy = from ? from.top - boxes[i].top : 0;
        const end = { transform: 'none', opacity: 1 };
        animate(tag, guest.bus
          ? [{ opacity: 0 }, { transform: 'translateY(-38px)', opacity: 0, offset: .78 }, end]
          : [{ transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: from ? 1 : 0 }, end], 1250);
      }
    });
    set('#hallTitle', t('Rooms ', '客房 ') + short(start) + '–' + short(start + 7n));
    set('#arrivalKey', trip === 2 ? pair('Bus · seat', '车号 · 座位') : trip === 1 ? pair('Bus seat', '巴士座位') : pair('New arrival', '新客人'));
    set('#roomInfo', room ? roomDescription(room, occupant(room, trip)) : invalid);
    set('#hotelRule', trip < 0 ? hotelCopy.original : trips[trip]);
    $('#hallBack').disabled = start === 1n;
    $$('[data-trip]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.trip === trip));
  }
  const arrivals = [-1, 0, -1, 1, -1, 2];
  player('hotel', () => {
    plan = (plan + 1) % arrivals.length;
    trip = arrivals[plan];
    renderHotel(trip >= 0);
  }, () => trip < 0 ? 2200 : 5100);
  $$('[data-trip]').forEach(b => b.onclick = () => {
    trip = +b.dataset.trip;
    plan = arrivals.indexOf(trip);
    renderHotel(trip >= 0);
  });
  $('#hotelReplay').onclick = () => {
    if (trip < 0) { trip = arrivals[plan + 1]; plan++; }
    renderHotel(true);
  };
  function lookup(n) { roomN.value = n; renderHotel(); }
  roomN.oninput = () => renderHotel();
  $('#hallHome').onclick = () => lookup(1n);
  $('#hallBack').onclick = () => lookup(start - 8n);
  $('#hallOn').onclick = () => lookup(start + 8n);
  $('#roomPlus').onclick = () => lookup((positive(roomN) || 0n) + 1n);
  $('#roomJump').onclick = () => lookup((positive(roomN) || 1n) * 10n);


  const lists = [
    ['18407', '32701', '95139', '76324', '08231'],
    ['27015', '01530', '48226', '80714', '63252'],
    ['10316', '12971', '63288', '47420', '19001']
  ];
  let rows = lists[0].slice(), added = false;
  const diagonal = { list: 0, n: motion.matches ? 5 : 0 };
  const diagonalCopy = {
    place: pair('Decimal place {n}', '小数点后第 {n} 位'),
    progress: pair('{n} of 5 rows ruled out', '已排除 {n} / 5 行'),
    ready: pair('Start at the first digit in Row 1.', '从第 1 行的第 1 位开始。'),
    flipped: pair('Row {row}, place {row} · Change {from} to {to}.', '第 {row} 行第 {row} 位，把 {from} 换成 {to}。'),
    empty: pair('The new decimal is blank.', '新小数还没填。'),
    digitRun: pair('The new decimal starts 0.{digits}.', '新小数以 0.{digits} 开头。'),
    rowValue: pair('Row {row} starts 0.{digits}.', '第 {row} 行以 0.{digits} 开头。'),
    rowCrossed: pair('Row {row} starts 0.{digits}. Ruled out.', '第 {row} 行以 0.{digits} 开头。该行已排除。')
  };
  const flipDigit = digit => digit === '1' ? '2' : '1';
  function diagonalLine(row, list, crossed) {
    return fill(crossed ? diagonalCopy.rowCrossed : diagonalCopy.rowValue, { row: row + 1, digits: list[row] });
  }
  function diagonalValue(list, n) {
    const digits = list.slice(0, n).map((row, i) => flipDigit(row[i])).join('');
    return { digits, copy: n ? fill(diagonalCopy.digitRun, { digits }) : diagonalCopy.empty };
  }
  const table = $('#decimalTable');
  table.innerHTML = '<thead><tr><td></td><td></td>' + rows.map((_, i) =>
    '<th scope="col">' + (i + 1) + '</th>').join('') + '<td></td></tr></thead><tbody>' +
    rows.map((_, i) => '<tr><th scope="row">' + (i + 1) + '</th><td class="dec-prefix">0.</td>' +
      rows.map((_, j) => i === j ? '<td class="on-diagonal"><button></button></td>' : '<td></td>').join('') +
      '<td class="dec-tail">…</td></tr>').join('') + '</tbody>';
  $$('button', table).forEach((button, i) => button.onclick = () => {
    rows[i] = rows[i].slice(0,i) + (rows[i][i] === '1' ? '7' : '1') + rows[i].slice(i+1);
    added = false;
    diagonal.n = Math.max(i+1, diagonal.n);
    renderDiagonal(true);
  });
  function renderDiagonal(changed = false) {
    const n = diagonal.n;
    $$('tbody tr', table).forEach((tr, i) => {
      tr.classList.toggle('inserted', added && !i);
      tr.cells[0].setAttribute('aria-label', L(diagonalLine(i, rows, i < n)));
      Array.from(rows[i]).forEach((d,j) => {
        const cell = tr.cells[j+2];
        if (i !== j) { cell.textContent = d; return; }
        const btn = cell.firstChild;
        btn.textContent = d;
        btn.setAttribute('aria-label', t('Change digit ', '改动数字 ') + d + ' · ' + L(fill(diagonalCopy.place, {n:i+1})));
        cell.className = 'on-diagonal ' + (i === n-1 ? 'current' : i < n ? 'matched' : '');
      });
    });
    const result = $('#diagonalResult'), value = diagonalValue(rows,n);
    result.textContent = '0.' + value.digits + '□'.repeat(rows.length-n) + '…';
    result.setAttribute('aria-label', L(value.copy));
    set('#diagonalProgress', fill(diagonalCopy.progress, { n }));
    const from = n && rows[n-1][n-1];
    set('#diagonalStep', added && (n === 1 || n === 5)
      ? pair('The old answer is now row 1. The very first digit changes again!', '原来的答案成了第 1 行。新答案的第一位又变了！')
      : n ? fill(diagonalCopy.flipped, {row:n,from,to:flipDigit(from)}) : diagonalCopy.ready);
    $('#diagonalRange').value = n;
    set('#diagonalCount',String(n));
    if (changed) animate(result, [{ transform: 'scale(.95)' }, { transform: 'none' }]);
  }
  function addAnswer(auto) {
    // Prepend, never overwrite a row. Only the five visible prefixes need storage.
    rows = [diagonalValue(rows,5).digits, ...rows.slice(0,4)];
    added = true;
    diagonal.n = auto ? 1 : 5;
    renderDiagonal(true);
    animate($('tbody',table), [{opacity:.4,transform:'translateY(-18px)'},{opacity:1,transform:'none'}],600);
  }
  function swapList() {
    diagonal.list = (diagonal.list + 1) % lists.length;
    rows = lists[diagonal.list].slice();
    added = false;
    diagonal.n = 0;
    renderDiagonal();
  }
  $('#diagonalList').onclick = swapList;
  $('#diagonalAdd').onclick = () => addAnswer(false);
  player('diagonal', () => {
    if (diagonal.n === 5) return added ? swapList() : addAnswer(true);
    diagonal.n++;
    renderDiagonal(true);
  }, () => diagonal.n === 5 || (added && diagonal.n === 1) ? 3400 : 1450);

  function steps(id, state, render, autoMax, pace) {
    const slider = $('#' + id + 'Range');
    const update = n => {
      state.n = n;
      slider.value = n;
      render(true);
    };
    slider.oninput = () => update(+slider.value);
    $('#' + id + 'Next').onclick = () => update((state.n + 1) % (+slider.max + 1));
    $('#' + id + 'Reset').onclick = () => update(0);
    if (autoMax) player(id, () => update(state.n >= autoMax ? 0 : state.n + 1), pace);
    return update;
  }
  steps('diagonal', diagonal, renderDiagonal);
  const cut = { n: motion.matches ? 3 : 0 };

  const cutCopy = {
    step: pair('Cuts: {n}. Taken: {total} chi. Left: {part} chi.', '切了 {n} 次。已取走 {total} 尺，还剩 {part} 尺。')
  };
  const tileColors = ['#e0cffc', '#bca5ee', '#eee0fc', '#c8b4f3', '#f6d4ac'];
  function cutValues(n) {
    if (n > 10) {
      const part = '1/2'+sup(n);
      return { n, part, total: '1 − ' + part };
    }
    const denominator = 2 ** n;
    return { n, part: n ? '1/' + denominator : '1', total: n ? (denominator - 1) + '/' + denominator : '0' };
  }
  function addTile(container, k, x, y, w, h, withLabel, animated) {
    const tile = document.createElement('div');
    tile.className = 'cut-tile';
    Object.assign(tile.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%' });
    tile.style.setProperty('--tile-color', tileColors[(k - 1) % tileColors.length]);
    if (withLabel) tile.textContent = '1/' + (2 ** k);
    container.append(tile);
    if (animated) animate(tile, [{ opacity: .15 }, { opacity: 1 }]);
  }
  function renderCuts(changed = false) {
    const n = cut.n;
    const square = $('#cutSquare');
    const stick = $('#cutStick');
    square.replaceChildren();
    stick.replaceChildren();
    let x = 0, h = 100, w = 100, used = 0;
    for (let k = 1; k <= Math.min(n,20); k += 1) {
      const newest = changed && k === n;
      if (k % 2) {
        w /= 2;
        addTile(square, k, x, 0, w, h, k <= 4, newest);
        x += w;
      } else {
        h /= 2;
        addTile(square, k, x, h, w, h, k <= 4, newest);
      }
      const length = 100 / (2 ** k);
      addTile(stick, k, used, 0, length, 100, false, newest);
      used += length;
    }
    const values = cutValues(n);
    set('#cutTotal', values.total);
    set('#cutRemaining', values.part);
    set('#cutMeasures', fill(cutCopy.step, values));
    set('#cutNumber', String(n));
    $('#cutRange').value = n;
    const atoms = n >= 29;
    const lens = $('.stick-lens');
    lens.classList.toggle('atoms', atoms);
    lens.classList.toggle('beyond', n > 31);
    if (atoms) {
      const count = Math.max(1, 2 ** (31 - n));
      lens.innerHTML = '<i></i>'.repeat(count);
      lens.style.setProperty('--portion', Math.min(100, 100 * 2 ** (31-n)) + '%');
    } else {
      lens.innerHTML = '<i></i>';
      if (changed && n) animate(lens.firstChild, [{transform:'scaleX(.5)'},{transform:'scaleX(1)'}], 550);
    }
    set('#cutLens', atoms ? (n > 31 ? pair('Smaller than the atom shown', '比图中的原子还小') : pair('Atomic scale · sketch', '原子尺度 · 示意图'))
      : t('Remainder ×', '剩余部分 ×') + (n < 14 ? String(2 ** n) : '2' + sup(n)));
    const nm = 230000000 / 2 ** n;
    const [size,unit] = nm >= 1e7 ? [nm/1e7,t('cm','厘米')] : nm >= 1e6 ? [nm/1e6,t('mm','毫米')] : nm >= 1e3 ? [nm/1e3,t('µm','微米')] : [nm,t('nm','纳米')];
    const measure = '≈ ' + Number(size.toPrecision(2)) + (t('x','中') === '中' ? '' : ' ') + unit;
    set('#cutScale', measure + ' · ' + (atoms ? t('Only the math can keep halving.', '只有数学模型还能一直对半分。')
      : n >= 10 ? t('Below 1/1000 chi and still positive.', '小于千分之一尺，仍然大于零。') : t('The dashed line marks the next cut.', '虚线标出下一刀的位置。')));
  }
  const cutTo = steps('cut', cut, renderCuts, 33, () => cut.n >= 29 || cut.n <= 4 || cut.n === 10 ? 1900 : 780);
  $('#cutAtoms').onclick = () => cutTo(29);

  // Keep exact decimal strings even in the last few stages of the chase.
  const race = { n: motion.matches ? 2 : 0 };
  const distance = k => k === 0 ? '0' : k === 1 ? '90' : k === 2 ? '99' : '99.' + '9'.repeat(k-2);
  function renderRace(changed = false) {
    const k = race.n, meet = k === 13;
    const a = meet ? '100' : distance(k), b = meet ? '100' : distance(k+1);
    const time = meet ? '10' : !k ? '0' : k === 1 ? '9' : '9.' + '9'.repeat(k-1);
    const gap = meet ? '0' : !k ? '90' : k === 1 ? '9' : '0.' + '0'.repeat(k-2) + '9';
    const m = t(' m',' 米');
    set('#raceTime', time + t(' s',' 秒'));
    set('#raceA',a + m);
    set('#raceT',b + m);
    set('#raceGap',gap + m);
    set('#raceLeft',meet ? '0 m' : a + ' m');
    set('#raceScale', !k || meet ? '×1' : '×10' + sup(k));
    set('#raceCount',meet ? pair('Meeting','相遇') : String(k));
    set('#raceNext',k >= 12 ? pair('Start again','重新开始') : pair('Next stage','下一段'));
    $('#raceRange').value = k;
    $('#raceRange').setAttribute('aria-valuetext',$('#raceCount').textContent);
    $('#raceBack').disabled = !k;
    set('#raceSay', meet ? pair('At 10 seconds both reach 100 m. The gap is zero.', '第 10 秒两者都到达 100 米处。差距为零。')
      : !k ? pair('The tortoise starts 90 m ahead.', '乌龟领先 90 米出发。')
      : t('Share of the race run by Achilles · ', '阿喀琉斯已跑完全程的 ') + '0.' + '9'.repeat(k));
    for (const [id,x] of [['#runner',a],['#turtle',b]]) {
      const el = $(id), before = el.style.left;
      el.style.left = x + '%';
      if (changed && k && before) animate(el,[{left:before},{left:x+'%'}],850);
    }
    const line = $('#raceLine');
    line.classList.toggle('caught', meet);
    if (changed && k && !meet) animate(line,[{transform:'scaleX(.1)',opacity:.3},{transform:'none',opacity:1}],650);
  }
  const raceTo = steps('race', race, renderRace);
  $('#raceNext').onclick = () => raceTo(race.n >= 12 ? 0 : race.n + 1);
  $('#raceBack').onclick = () => raceTo(Math.max(0, race.n-1));
  $('#meet').onclick = () => raceTo(13);
  player('race', () => raceTo(race.n === 13 ? 0 : race.n >= 6 ? 13 : race.n+1), () => race.n === 13 ? 4100 : 2400);

  const nine = { n: motion.matches ? 3 : 0 };
  function renderNines(changed = false) {
    const n = nine.n, limit = n === 13;
    $('#nineRange').value = n;
    set('#nineCount',limit ? '∞' : String(n));
    $('#nineRange').setAttribute('aria-valuetext',limit ? t('Limit','极限') : String(n));
    set('#nineScale',limit ? pair('Limit · whole runway','极限 · 整条跑道') : n < 2 ? pair('Whole runway','整条跑道') : t('Previous gap ×','上一步的空隙 ×') + '10' + sup(n-1));
    set('#nineValue',limit ? '0.999… = 1' : n ? '0.'+'9'.repeat(n) : '0');
    set('#nineLeft',limit || n < 2 ? '0' : '0.' + '9'.repeat(n-1));
    set('#nineNext',n >= 12 ? pair('Start again','重新开始') : pair('Add a 9','再添一个 9'));
    const gap = limit ? '0' : n ? '0.'+'0'.repeat(n-1)+'1' : '1';
    set('#nineFeedback',t('Gap to 1 · ','离 1 还差 ') + gap + (limit ? t(' exactly.','，恰好为零。') : ''));
    const runway = $('#runway');
    runway.classList.toggle('has-nine', n > 0);
    runway.classList.toggle('complete',limit);
    if (changed && n && !limit) animate(runway,[{transform:'scaleX(.2)',opacity:.5},{transform:'none',opacity:1}],540);
  }
  const nineTo = steps('nine',nine,renderNines);
  $('#nineNext').onclick = () => nineTo(nine.n >= 12 ? 0 : nine.n + 1);
  $('#nineLimit').onclick = () => nineTo(13);
  player('nine', () => nineTo(nine.n === 13 ? 0 : nine.n >= 7 ? 13 : nine.n+1), () => nine.n === 13 ? 3900 : 1800);


  const zoom = { history: [0], hunt: true };
  const zoomMax = 6;
  const huntDepth = 5;
  const target = Math.SQRT2 - 1;
  const zoomCopy = {
    level: pair('{scale}× magnification', '放大 {scale} 倍'),
    midpoint: pair('From {left} to {right}. Midpoint: {mid}.', '左端点 {left}，右端点 {right}。中点是 {mid}。'),
    width: pair('Window width: {width} of the original.', '区间宽度是原来的 {width}。'),
    invitation: pair('Follow the diamond down to a window 1/32 as wide.', '跟着菱形，把区间缩小到原来的 1/32。'),
    left: pair('The diamond is in the left half.', '菱形在左半段。'),
    right: pair('The diamond is in the right half.', '菱形在右半段。'),
    outside: pair('The diamond is outside this window. Go back to see it.', '菱形在区间外。退回上一层就能寻找它。'),
    win: pair('★ You framed the diamond in a window 1/32 as wide.', '★ 你用原来 1/32 宽的区间圈住了菱形。')
  };
  function interval(level, a) {
    const scale = 2 ** level;
    return { scale, left: a / scale, right: (a + 1) / scale, mid: (2 * a + 1) / (2 * scale), width: level ? '1/' + scale : '1' };
  }
  const zoomLevel = () => zoom.history.length - 1;
  function renderZoom(direction) {
    const level = zoomLevel();
    const values = interval(level, zoom.history.at(-1));
    const maxed = level >= (zoom.hunt ? huntDepth : zoomMax);
    const inFrame = target >= values.left && target <= values.right;
    const marker = $('#zoomMarker');
    show('#zoomMarker', zoom.hunt && inFrame);
    if (zoom.hunt && inFrame) {
      const fraction = (target - values.left) * values.scale;
      marker.style.setProperty('--target-position', 'calc(4px + (100% - 8px) * ' + fraction + ')');
    }
    set('#zoomLeftValue', String(values.left));
    set('#zoomRightValue', String(values.right));
    set('#zoomMidValue', String(values.mid));
    set('#zoomLevel', fill(zoomCopy.level, values));
    set('#zoomReport', fill(zoomCopy.midpoint, values));
    set('#zoomWidth', fill(zoomCopy.width, values));
    const notice = !zoom.hunt ? zoomCopy.invitation : !inFrame ? zoomCopy.outside
      : maxed ? zoomCopy.win : target < values.mid ? zoomCopy.left : zoomCopy.right;
    set('#zoomNotice', notice);
    $('#zoomMode').setAttribute('aria-pressed', zoom.hunt);
    $('#zoomBack').setAttribute('aria-disabled', level === 0);
    $$('#zoomControls button').forEach(button => button.setAttribute('aria-disabled', maxed));
    if (direction !== undefined) {
      const from = direction === 0 ? '-24%' : '24%';
      animate($('.line-track'), [{ transform: 'translateX(' + from + ') scaleX(.52)', opacity: .35 }, { transform: 'none', opacity: 1 }]);
    }
  }
  $$('[data-zoom]').forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    const direction = +button.dataset.zoom;
    zoom.history.push(zoom.history.at(-1) * 2 + direction);
    renderZoom(direction);
  }));
  $('#zoomBack').addEventListener('click', () => {
    if (zoomLevel()) zoom.history.pop();
    renderZoom();
  });
  $('#zoomReset').addEventListener('click', () => { zoom.history = [0]; renderZoom(); });
  $('#zoomMode').addEventListener('click', () => {
    zoom.hunt = !zoom.hunt;
    zoom.history = [0];
    renderZoom();
  });

  player('zoom', () => {
    const v = interval(zoomLevel(),zoom.history.at(-1));
    if (!zoom.hunt || zoomLevel() >= huntDepth || target < v.left || target > v.right) {
      zoom.hunt = true;
      zoom.history = [0];
      renderZoom();
    } else {
      const side = +(target > v.mid);
      zoom.history.push(zoom.history.at(-1)*2 + side);
      renderZoom(side);
    }
  }, () => zoomLevel() >= huntDepth ? 3800 : 2300);

  const circle = { n: motion.matches ? 1 : 0 };
  // The dodecagon has exact area 3. Avoid rounding sin(π/6) down twice.
  const area = n => n === 12 ? 3 : n * Math.sin(2*Math.PI/n) / 2;
  const point = angle => [160 + 99*Math.sin(angle), 104 + 99*Math.cos(angle)].map(v => v.toFixed(4)).join(',');
  function polygon(n) {
    // At this drawing size a 768-gon deviates from the circle by less
    // than .001 px. Keep the actual side angle for the highlighted chord.
    const count = Math.min(n,768);
    return range(count).map(i => point(2*Math.PI*i/count));
  }
  function bound(selector, value, rounding) {
    const digits = (rounding(value*1e10)/1e10).toFixed(10);
    const pi = String(Math.PI);
    let i = 0;
    while (i < digits.length && digits[i] === pi[i]) i++;
    $(selector).innerHTML = '<b>' + digits.slice(0,i) + '</b>' + digits.slice(i);
  }
  function renderCircle() {
    const n = 6 * 2 ** circle.n;
    const sides = n.toLocaleString('en-US');
    $('#circleRange').value = circle.n;
    set('#circleCount', sides);
    set('#sideText', sides + t(' sides',' 边'));
    $('#circleRange').setAttribute('aria-valuetext', $('#sideText').textContent);
    const vertices = polygon(n);
    $('#polygon').setAttribute('points',vertices.join(' '));
    $('#spokes').setAttribute('d', n <= 48 ? vertices.map(p=>'M160 104L'+p).join('') : '');
    const compare = $('#compare').getAttribute('aria-pressed') === 'true';
    $('#previous').setAttribute('points',compare ? polygon(n/2).join(' ') : '');
    const p = point(0), q = point(2*Math.PI/n);
    $('#chord').setAttribute('d','M'+p+'L'+q);
    $('#guide').setAttribute('d','M12 258L'+p+'M308 258L'+q);
    const r = 148/Math.sin(Math.PI/n);
    $('#sliver').setAttribute('d','M12 258A'+r+' '+r+' 0 0 1 308 258Z');
    const a = area(n);
    bound('#low',a,Math.floor);
    // Use the inscribed triangle as predecessor at the first frame.
    bound('#high',2*a-area(n/2),Math.ceil);
  }
  steps('circle',circle,renderCircle,12, () => circle.n === 12 ? 4200 : circle.n < 3 ? 2400 : 1550);
  $('#compare').onclick = e => {
    const b = e.currentTarget;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    renderCircle();
  };


  const chromeCopy = {
    footer: pair('Math · Rational and real numbers', '数学 · 有理数与实数'),
    voice: pair('Read-aloud voice', '朗读声音')
  };
  function renderPageChrome() {
    set('.lab-footer > p', chromeCopy.footer);
    const labels = [
      ['.lab-voice', chromeCopy.voice], ['.lab-theme', Lab.UI.theme], ['.lab-nav .home', Lab.UI.home],
      ['.lab-nav .crumb a', Lab.subject]
    ];
    labels.forEach(([sel, label]) => {
      const el = $(sel);
      if (!el || !label) return;
      el.setAttribute('aria-label', L(label));
      if (el.matches('button')) el.title = L(label);
    });
  }

  const videoTitle = pair('The Infinite Hotel Paradox', '无穷旅馆悖论');
  $('#videoPlay').addEventListener('click', () => {
    if (location.protocol === 'file:') {
      window.open('https://www.youtube.com/watch?v=Uj3_KqkI9Zo', '_blank', 'noopener');
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.title = L(videoTitle);
    iframe.src = 'https://www.youtube-nocookie.com/embed/Uj3_KqkI9Zo?rel=0&autoplay=1&playsinline=1';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    $('#videoFrame').append(iframe);
    show('#videoFrame', true);
    show('#videoPlay', false);
    $('#videoClose').hidden = false;
    $('#videoPlay').setAttribute('aria-expanded', 'true');
    $('#videoClose').focus();
  });
  $('#videoClose').addEventListener('click', () => {
    $('#videoFrame').replaceChildren();
    show('#videoFrame', false);
    $('#videoClose').hidden = true;
    show('#videoPlay', true);
    $('#videoPlay').setAttribute('aria-expanded', 'false');
    $('#videoPlay').focus();
  });
  const portraitDialog = $('#portraitDialog');
  let portraitTrigger = null;
  function renderMedia() {
    const frame = $('#videoFrame iframe');
    if (frame) frame.title = L(videoTitle);
    if (portraitTrigger) set('#portraitCaption', $('.media-copy strong', portraitTrigger.closest('figure')).textContent);
  }
  $$('[data-portrait]').forEach(button => button.addEventListener('click', () => {
    portraitTrigger = button;
    $('#portraitImage').src = $('img', button).src;
    renderMedia();
    portraitDialog.showModal();
  }));
  portraitDialog.addEventListener('close', () => {
    portraitTrigger?.focus();
    portraitTrigger = null;
  });

  const q = (question, correct, a, b, c, explain) => ({ q: question, options: [correct, a, b, c], answer: 0, explain });
  const quiz = [
    q(pair('How can you be sure there is no largest positive whole number?', '怎样说明正整数没有最大的一个？'),
      pair('Add 1 to any positive whole number.', '任取一个正整数，再给它加 1。'),
      pair('Take half of any positive whole number.', '任取一个正整数，再除以 2。'),
      pair('Search for the longest number on a calculator.', '在计算器上找位数最多的数。'),
      pair('Use the symbol ∞ as the last room number.', '把 ∞ 当作最后一间房的房间号。'),
      pair('For every room number n, room n + 1 has a larger number. There is no final room.', '无论 n 多大，n + 1 都比它大，所以房间永远没有最后一间。')),
    q(pair('In the one-guest plan, the current guest in room 46 moves where?', '来了一位新客人。按 n → n + 1 的规则，46 号房的原住客搬到哪里？'),
      pair('Room 47', '47 号房'), pair('Room 45', '45 号房'), pair('Room 92', '92 号房'), pair('Room 1', '1 号房'),
      pair('Move from n to n + 1. Since every current guest moves up by one, room 1 is free for the arrival.', '每位原住客都搬到比原房号大 1 的房间。46 + 1 = 47，空出来的 1 号房给新客人。')),
    q(pair('Double each positive whole number. What makes this a one-to-one match with the positive evens?', '用 n → 2n 给正整数配对。为什么它能把正整数与正偶数一一对应？'),
      pair('Each positive even number is paired with its half.', '每个正偶数恰好有一个搭档，就是它的一半。'),
      pair('Each odd number is paired with itself.', '每个奇数都和自己配对。'),
      pair('The two sets have the same largest member.', '两个集合的最大成员相同。'),
      pair('Two consecutive whole numbers have the same double.', '相邻的两个正整数乘 2 后相等。'),
      pair('Doubling gives a different result for each n. Halving any positive even number gives a positive whole number.', '不同的正整数乘 2 后仍然不同，每个正偶数除以 2 又都能找到一个正整数。')),
    q(pair('In the many-bus plan, bus b, seat s uses room 2ᵇ × (2s − 1). Where does bus 3, seat 2 go?', '无穷多辆巴士用 2ᵇ × (2s − 1) 分配房间。3 号巴士的 2 号座位分到哪间房？'),
      pair('Room 24', '24 号房'), pair('Room 16', '16 号房'), pair('Room 18', '18 号房'), pair('Room 12', '12 号房'),
      pair('Two to the third power is 8, and 2 × 2 − 1 = 3. Multiply to get 24. Dividing 24 by 2 three times gets you back to the odd part, 3.', '2 的 3 次方是 8，2 × 2 − 1 = 3，相乘得 24。把 24 连续除以 2 三次，就得到奇数部分 3。')),
    q(pair('The first three diagonal digits are 1, 8, 1. How does the new number start?', '对角线前三位是 1、8、1。新数怎样开头？'),
      pair('0.212…','0.212…'), pair('0.181…','0.181…'), pair('0.121…','0.121…'), pair('0.222…','0.222…'),
      pair('Turn each 1 into 2. The 8 becomes 1, so the second row differs in its second place.', '遇到 1 写 2，遇到 8 写 1。这样新数的第二位也和第二行不同。')),
    q(pair('Which set is already uncountable?', '下面哪个集合是不可数的？'),
      pair('All real numbers strictly between 0 and 1', '大于 0、小于 1 的所有实数'),
      pair('All room numbers at Hilbert’s Hotel', '希尔伯特旅馆的所有房间号'),
      pair('All positive even numbers', '所有正偶数'),
      pair('The first five decimals in the sample list', '示例清单中的前五个小数'),
      pair('The diagonal rule produces an unlisted decimal in (0, 1) for any proposed list. The room numbers and the even numbers can both be listed.', '无论怎样列清单，对角线方法都能在 0 和 1 之间找出清单上没有的小数。旅馆的房间号和正偶数都可以逐一列出。')),
    q(pair('After taking half the remaining stick three times, how much is left?', '每次取走剩余木棒的一半，取了三次后还剩多少？'),
      pair('1/8', '1/8'), pair('1/4', '1/4'), pair('7/8', '7/8'), pair('0', '0'),
      pair('The remainder goes from 1 to 1/2, then 1/4, then 1/8. The three pieces taken add up to 7/8.', '剩余长度从 1 变成 1/2，再变成 1/4、1/8。三次切下的长度之和是 7/8。')),
    q(pair('One endless bus arrives. Who sleeps in Room 37?', '来了一辆无穷巴士。谁住进 37 号房？'),
      pair('Passenger 19','乘客 19'),pair('Passenger 18','乘客 18'),pair('Original guest 37','原住客 37'),pair('Passenger 37','乘客 37'),
      pair('Odd rooms go to passengers. Solve 2n − 1 = 37 by adding 1 and halving.', '奇数号房留给乘客。解 2n − 1 = 37，先加 1 再除以 2，得到 19。')),
    q(pair('Achilles runs at 10 m/s. The tortoise starts 90 m ahead and moves at 1 m/s. When do they meet?', '阿喀琉斯每秒跑 10 米，乌龟领先 90 米，每秒爬 1 米。多久追上？'),
      pair('10 s','10 秒'),pair('9 s','9 秒'),pair('9.9 s','9.9 秒'),pair('Never','永远追不上'),
      pair('They close the gap at 9 m/s. It takes 90 ÷ 9 = 10 seconds.', '每秒追近 9 米。90 ÷ 9 = 10，正好 10 秒。')),
    q(pair('A regular 24-sided polygon is inside a unit circle with its corners on the circle. What happens when we double the sides?', '半径为 1 的圆中有一个内接正 24 边形。边数加倍后，面积怎样变化？'),
      pair('It grows but stays below π.','增大，仍小于 π。'),pair('It doubles.','变成两倍。'),pair('It reaches π exactly.','恰好等于 π。'),pair('It shrinks as the sides shorten.','边变短，面积也变小。'),
      pair('The new triangles add area. There are still thin gaps along the circle.', '新补上的三角形增加了面积，圆边还留着细小的空隙。')),
    q(pair('Which value is exactly equal to 0.999… with the 9s repeating forever?', '如果 9 无限重复，0.999… 恰好等于哪个数？'),
      pair('1', '1'), pair('0.999', '0.999'), pair('0.99', '0.99'), pair('0.9999', '0.9999'),
      pair('Each extra 9 makes the gap one tenth as large. The limit of that gap is zero. The repeating decimal equals 1.', '每多写一个 9，空隙就缩为原来的十分之一。这个差的极限是 0。所以这个无限循环小数等于 1。')),
    q(pair('On the number line, what lies halfway between 0.5 and 0.75?', '数轴上，0.5 与 0.75 的中点对应哪个数？'),
      pair('0.625', '0.625'), pair('0.25', '0.25'), pair('0.75', '0.75'), pair('1.25', '1.25'),
      pair('Add the endpoints and divide by 2 to get (0.5 + 0.75) ÷ 2 = 0.625. The midpoint trick works for any two distinct real numbers.', '把两个端点对应的数相加，再除以 2，得到 (0.5 + 0.75) ÷ 2 = 0.625。任意两个不同的实数之间都可以这样找中点。'))
  ];


  function registerReadAloud() {
    const fixed = $$(':is(.infinity-hero, main) :is([data-zh], [data-zh-html])')
      .filter(el => !el.closest('[data-noread],[data-read-live]'))
      .map(el => {
        const holder = document.createElement('template');
        holder.innerHTML = el.dataset.zhHtml ?? '';
        return pair(el.textContent.trim(), el.dataset.zh ?? holder.content.textContent);
      });
    Lab.readAll(() => both([
      ...fixed, ...trips, hotelCopy.original,
      zoomCopy.invitation, zoomCopy.left, zoomCopy.right, zoomCopy.outside, zoomCopy.win,
      videoTitle, chromeCopy.footer, chromeCopy.voice
    ]));
    if (Lab.collectAll) {
      const { q: counter, done, nextQ, again, right, wrong } = Lab.UI;
      Lab.registerPool(both([
        ...quiz.flatMap(item => [
          item.q, ...item.options, item.explain,
          pair(wrong.en + item.options[item.answer].en, wrong.zh + item.options[item.answer].zh)
        ]),
        ...range(quiz.length, 1).map(n => fill(counter, { n, t: quiz.length })),
        ...range(quiz.length + 1).map(s => fill(done, { s, t: quiz.length })),
        nextQ, again, right
      ]));
    }
  }



  function wireReadAloud() {
    const groups = {
      '#hotelListen': ['#hotelTitle', '#hotelRule', '#roomInfo'],
      '#diagonalListen': ['#diagonalStep', '#diagonalProgress'],
      '#cutListen': ['#halving .inf-panel h3', '#cutMeasures'],
      '#nineListen': ['#nines .inf-panel h3', '#nineValue', '#nineScale', '#nineFeedback'],
      '#zoomListen': ['#zoomLevel', '#zoomReport', '#zoomWidth', '#zoomNotice']
    };
    let active = null;
    function unpress() {
      active?.button.setAttribute('aria-pressed', 'false');
      active = null;
    }
    for (const [id, selectors] of Object.entries(groups)) {
      const button = $(id);
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', event => {
        const repeat = active?.button === button;
        unpress();
        Lab.stopSpeech();
        if (repeat) return;
        const parts = selectors.flatMap(sel => $$(sel).filter(el => !el.closest('[hidden]')).map(el => {
          const clean = el.cloneNode(true);
          $$('rt,rp,.py', clean).forEach(annotation => annotation.remove());
          return { text: clean.textContent.trim(), live: !!el.closest('[data-read-live]') };
        }));
        if (id === '#diagonalListen') {
          const list = rows;
          parts.push(...[L(diagonalValue(list, diagonal.n).copy), ...list.map((_, i) => L(diagonalLine(i, list, i < diagonal.n)))].map(text => ({ text, live: true })));
        }
        const session = active = { button };
        button.setAttribute('aria-pressed', 'true');
        const queue = parts.filter(part => part.text);
        const play = ok => {
          if (active !== session) return;
          if (!ok || !queue.length) return unpress();
          const part = queue.shift();
          (part.live ? speakLiveValue : Lab.speak)(part.text, { onend: play });
        };
        play(true);
      });
    }
    Lab.onLang(unpress);
  }

  registerReadAloud();
  wireReadAloud();
  Lab.onLang(() => {
    renderPageChrome();
    $('meta[name="description"]').content = L(pair(
      'Assign rooms in an infinite hotel. Find a decimal missing from a list, then zoom in on a number line to find midpoints.',
      '给无穷旅馆的客人分房。找出清单里漏掉的小数，再放大数轴找中点。'
    ));
    renderHotel();
    renderDiagonal();
    renderCuts();
    renderNines();
    renderZoom();
    renderRace();
    renderCircle();
    renderMedia();
  });

  const host = $('#quiz');
  Lab.quiz(host, quiz, { count: quiz.length });
  // The shared quiz disables answers and replaces the options on each turn.
  $('.feedback', host).setAttribute('role', 'status');
  $('.qtext', host).tabIndex = -1;
  host.addEventListener('click', e => {
    if (e.target.closest('.opt')?.disabled) $('.qnext', host).focus();
    if (e.target.closest('.qnext')) $('.qtext', host).focus();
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
