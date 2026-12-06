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
  function animate(node, frames, duration = 330) {
    node.getAnimations?.().forEach(animation => animation.cancel());
    if (!motion.matches) node.animate?.(frames, { duration, easing: 'cubic-bezier(.22,.7,.28,1)' });
  }


  const trips = [
    pair('Everyone moves one door down. Room 1 opens for the new guest.', '原住客各往后搬一间，腾出 1 号房。'),
    pair('Original guests take even rooms. Passengers take odd rooms.', '原住客住偶数号房，巴士乘客住奇数号房。'),
    pair('Original guests take odd rooms. Bus 1 takes Rooms 2, 6, 10, and so on.', '原住客住奇数号房。1 号巴士住 2、6、10、……号房。')
  ];
  const hotelCopy = {
    inspect: pair('Select a door to see who’s inside.', '点一扇门，看看里面住着谁。'),
    original: pair('Before the move, every guest is in their original room.', '换房前，每位客人都还住在原来的房间。'),
    current: pair('Room {room} · From Room {seat}', '{room} 号房 · 原住在 {seat} 号房'),
    newGuest: pair('Room 1 · The guest who just arrived', '1 号房 · 刚到的那位客人'),
    bus: pair('Room {room} · Bus {bus}, Seat {seat}', '{room} 号房 · {bus} 号巴士的 {seat} 号座位')
  };
  const hotel = { trip: 0, room: 0, before: true, touched: false };
  const roomNumbers = range(8, 1);

  // Invert each assignment to find the single occupant for a numbered room.
  function occupant(room, trip) {
    if (trip === -1) return { bus: 0, seat: room };
    if (trip === 0) return room === 1 ? { bus: 1, seat: 0 } : { bus: 0, seat: room - 1 };
    if (trip === 1) return room % 2 ? { bus: 1, seat: (room + 1) / 2 } : { bus: 0, seat: room / 2 };
    let odd = room;
    let bus = 0;
    while (odd % 2 === 0) { odd /= 2; bus += 1; }
    return { bus, seat: (odd + 1) / 2 };
  }
  function roomDescription(room, guest) {
    if (!guest.seat) return hotelCopy.newGuest;
    return fill(guest.bus ? hotelCopy.bus : hotelCopy.current, { room, ...guest });
  }
  const rooms = roomNumbers.map(room => {
    const door = document.createElement('button');
    door.type = 'button';
    door.className = 'room';
    door.innerHTML = '<span class="room-number" aria-hidden="true">' + room + '</span><span class="room-tag" aria-hidden="true"></span>';
    door.addEventListener('click', () => {
      hotel.touched = true;
      hotel.room = room;
      renderHotel();
    });
    $('#rooms').append(door);
    return door;
  });
  function renderHotel(action) {
    const tags = rooms.map(door => $('.room-tag', door));
    const trip = hotel.before ? -1 : hotel.trip;
    const starts = action && !motion.matches ? new Map(tags.map((tag, i) =>
      [action === 'replay' ? '0:' + (i + 1) : tag.dataset.guest, tag.getBoundingClientRect()]
    )) : null;
    roomNumbers.forEach((room, i) => {
      const guest = occupant(room, trip);
      rooms[i].setAttribute('aria-label', L(roomDescription(room, guest)));
      rooms[i].setAttribute('aria-pressed', room === hotel.room);
      tags[i].className = 'room-tag ' + (guest.bus ? 'arriving' : 'returning');
      tags[i].textContent = guest.bus ? (guest.seat ? '✦ ' + guest.bus + '·' + guest.seat : '✦') : '● ' + guest.seat;
      tags[i].dataset.guest = guest.bus + ':' + guest.seat;
    });
    if (starts) {
      tags.forEach(tag => {
        // Layout offsets stay fixed while a previous replay is still easing.
        const from = starts.get(tag.dataset.guest);
        tag.getAnimations().forEach(animation => animation.cancel());
        const to = tag.getBoundingClientRect();
        const transform = from ? 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px)' : 'translateY(10px) scale(.85)';
        animate(tag, [{ transform, opacity: from ? .8 : .15 }, { transform: 'none', opacity: 1 }], 500);
      });
    }
    set('#roomInfo', hotel.room ? roomDescription(hotel.room, occupant(hotel.room, trip)) : hotelCopy.inspect);
    set('#hotelRule', hotel.before ? hotelCopy.original : trips[hotel.trip]);
    $('#hotelBefore').setAttribute('aria-pressed', hotel.before);
    $$('[data-trip]').forEach(button => button.setAttribute('aria-pressed', +button.dataset.trip === hotel.trip));
  }
  $$('[data-trip]').forEach(button => button.addEventListener('click', () => {
    Object.assign(hotel, { trip: +button.dataset.trip, before: false, touched: true });
    renderHotel('move');
  }));
  $('#hotelBefore').addEventListener('click', () => {
    hotel.touched = true;
    hotel.before = !hotel.before;
    renderHotel('move');
  });
  $('#hotelReplay').addEventListener('click', () => {
    Object.assign(hotel, { before: false, touched: true });
    renderHotel('replay');
  });
  if ('IntersectionObserver' in window) {
    const preview = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      preview.disconnect();
      if (hotel.touched) return;
      hotel.before = false;
      renderHotel('move');
    }, { threshold: .4 });
    preview.observe($('.hotel-board'));
  }

  const lists = [
    ['18407', '32701', '95139', '76324', '08231'],
    ['27015', '01530', '48226', '80714', '63252'],
    ['10316', '12971', '63288', '47420', '19001']
  ];
  const diagonal = { list: 0, n: 2 };
  const diagonalCopy = {
    place: pair('Decimal place {n}', '小数点后第 {n} 位'),
    progress: pair('{n} of 5 rows crossed off', '已划掉 {n} / 5 行'),
    ready: pair('Start at the first digit in Row 1.', '从第 1 行的第 1 位开始。'),
    flipped: pair('Row {row}, place {row}: {from} changes to {to}.', '第 {row} 行第 {row} 位：把 {from} 换成 {to}。'),
    empty: pair('The new decimal is blank.', '新小数还没填。'),
    digitRun: pair('The new decimal starts 0.{digits}.', '新小数以 0.{digits} 开头。'),
    rowValue: pair('Row {row} starts 0.{digits}.', '第 {row} 行以 0.{digits} 开头。'),
    rowCrossed: pair('Row {row} starts 0.{digits}. Crossed off.', '第 {row} 行以 0.{digits} 开头。该行已划掉。')
  };
  const flipDigit = digit => digit === '1' ? '2' : '1';
  function diagonalLine(row, list, crossed) {
    return fill(crossed ? diagonalCopy.rowCrossed : diagonalCopy.rowValue, { row: row + 1, digits: list[row] });
  }
  function diagonalValue(list, n) {
    const digits = list.slice(0, n).map((row, i) => flipDigit(row[i])).join('');
    return { digits, copy: n ? fill(diagonalCopy.digitRun, { digits }) : diagonalCopy.empty };
  }
  function diagonalStep(list, n) {
    if (!n) return diagonalCopy.ready;
    const from = list[n - 1][n - 1];
    return fill(diagonalCopy.flipped, { row: n, from, to: flipDigit(from) });
  }
  function renderDiagonal(changed = false) {
    const list = lists[diagonal.list];
    const n = diagonal.n;
    const headers = list.map((_, i) =>
      '<th scope="col" aria-label="' + L(fill(diagonalCopy.place, { n: i + 1 })) + '">' + (i + 1) + '</th>'
    ).join('');
    const rows = list.map((digits, row) => {
      const cells = Array.from(digits, (digit, col) => {
        const state = row !== col ? '' : row < n ? 'on-diagonal matched' : row === n ? 'on-diagonal current' : 'on-diagonal';
        return '<td class="' + state + '">' + digit + '</td>';
      }).join('');
      return '<tr><th scope="row" aria-label="' + L(diagonalLine(row, list, row < n)) + '">' + (row + 1) + '</th><td class="dec-prefix">0.</td>' + cells + '<td class="dec-tail">…</td></tr>';
    }).join('');
    $('#decimalTable').innerHTML = '<thead><tr><td></td><td></td>' + headers + '<td></td></tr></thead><tbody>' + rows + '</tbody>';
    const result = $('#diagonalResult');
    const value = diagonalValue(list, n);
    result.textContent = '0.' + value.digits + '□'.repeat(list.length - n) + '…';
    result.setAttribute('aria-label', L(value.copy));
    set('#diagonalProgress', fill(diagonalCopy.progress, { n }));
    set('#diagonalStep', diagonalStep(list, n));
    if (changed) animate(result, [{ transform: 'scale(.95)' }, { transform: 'none' }], 230);
  }
  $('#diagonalList').addEventListener('click', () => {
    diagonal.list = (diagonal.list + 1) % lists.length;
    renderDiagonal(true);
  });

  const cut = { n: 3 };
  const cutCopy = {
    step: pair('Cuts: {n}. Taken: {total} chi. Left: {part} chi.', '切了 {n} 次。已取走 {total} 尺，还剩 {part} 尺。')
  };
  const tileColors = ['#e0cffc', '#bca5ee', '#eee0fc', '#c8b4f3', '#f6d4ac'];
  function cutValues(n) {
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
    for (let k = 1; k <= n; k += 1) {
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
  }

  const nine = { n: 2 };
  const nineCopy = {
    scale: pair('Whole runway', '整条跑道'),
    close: pair('{scale}× view', '放大 {scale} 倍'),
    gap: pair('Gap to 1: {gap}.', '离 1 还差 {gap}。')
  };
  function nineValues(n) {
    return {
      value: n ? '0.' + '9'.repeat(n) : '0',
      gap: n ? '0.' + '0'.repeat(n - 1) + '1' : '1',
      scale: n ? 10 ** (n - 1) : 1
    };
  }
  function renderNines(changed = false) {
    const values = nineValues(nine.n);
    set('#nineScale', values.scale > 1 ? fill(nineCopy.close, values) : nineCopy.scale);
    set('#nineValue', values.value);
    set('#nineFeedback', fill(nineCopy.gap, values));
    const runway = $('#runway');
    runway.classList.toggle('has-nine', nine.n > 0);
    if (changed) animate(runway, [{ transform: 'scaleX(.9)', opacity: .6 }, { transform: 'none', opacity: 1 }]);
  }

  function wireSteps(state, rangeId, countId, nextId, resetId, render) {
    const slider = $(rangeId);
    const next = $(nextId);
    function update(n) {
      state.n = n;
      slider.value = n;
      set(countId, String(n));
      next.setAttribute('aria-disabled', n === +slider.max);
      render(true);
    }
    slider.addEventListener('input', () => update(+slider.value));
    next.addEventListener('click', () => {
      if (state.n < +slider.max) update(state.n + 1);
    });
    $(resetId).addEventListener('click', () => update(0));
    set(countId, slider.value);
    next.setAttribute('aria-disabled', slider.value === slider.max);
  }
  wireSteps(diagonal, '#diagonalRange', '#diagonalCount', '#diagonalNext', '#diagonalReset', renderDiagonal);
  wireSteps(cut, '#cutRange', '#cutNumber', '#cutNext', '#cutReset', renderCuts);
  wireSteps(nine, '#nineRange', '#nineCount', '#nineNext', '#nineReset', renderNines);

  const zoom = { history: [0], hunt: false };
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
    if (zoom.hunt && inFrame) marker.style.setProperty('--target-position', ((target - values.left) * values.scale * 100) + '%');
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

  const chromeCopy = {
    footer: pair('Math enrichment · Rational and real numbers', '数学拓展 · 有理数与实数'),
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
    q(pair('Digit 4 of row 4 is 1. Which choice, 1 or 2, rules out that row?', '第 4 行小数点后第 4 位是 1。按对角线的方法，在 1 和 2 中应选哪个作为新小数的第 4 位？'),
      pair('2, so it differs from row 4 in that spot.', '选 2。这样新小数与第 4 行在这一位不同。'),
      pair('1, so it matches row 4 in that spot.', '选 1。这样新小数与第 4 行在这一位相同。'),
      pair('Both digits, side by side in place 4.', '把 1 和 2 都放在第 4 位。'),
      pair('Skip place 4 and go on to place 5.', '跳过第 4 位，直接填第 5 位。'),
      pair('The new decimal is different from row 4 because they differ in the fourth place. Repeat this idea for every row.', '只要第 4 位不同，新小数就和第 4 行的数不同。每一行都可以用同样的方法排除。')),
    q(pair('Which set is already uncountable?', '下面哪个集合是不可数的？'),
      pair('All real numbers strictly between 0 and 1', '大于 0、小于 1 的所有实数'),
      pair('All room numbers at Hilbert’s Hotel', '希尔伯特旅馆的所有房间号'),
      pair('All positive even numbers', '所有正偶数'),
      pair('The first five decimals in the sample list', '示例清单中的前五个小数'),
      pair('The diagonal rule produces an unlisted decimal in (0, 1) for any proposed list. The room numbers and the even numbers can both be listed.', '无论怎样列清单，对角线方法都能在 0 和 1 之间找出清单上没有的小数。旅馆的房间号和正偶数都可以逐一列出。')),
    q(pair('After taking half the remaining stick three times, how much is left?', '每次取走剩余木棒的一半，取了三次后还剩多少？'),
      pair('1/8', '1/8'), pair('1/4', '1/4'), pair('7/8', '7/8'), pair('0', '0'),
      pair('The remainder goes from 1 to 1/2, then 1/4, then 1/8. The three pieces taken add up to 7/8.', '剩余长度从 1 变成 1/2，再变成 1/4、1/8。三次切下的长度之和是 7/8。')),
    q(pair('Which value is exactly equal to 0.999… with the 9s repeating forever?', '如果 9 无限重复，0.999… 恰好等于哪个数？'),
      pair('1', '1'), pair('0.999', '0.999'), pair('0.99', '0.99'), pair('0.9999', '0.9999'),
      pair('Each extra 9 makes the gap one tenth as large. The limit of that gap is zero. The repeating decimal equals 1.', '每多写一个 9，空隙就缩为原来的十分之一。这个差的极限是 0。所以这个无限循环小数等于 1。')),
    q(pair('On the number line, what lies halfway between 0.5 and 0.75?', '数轴上，0.5 与 0.75 的中点对应哪个数？'),
      pair('0.625', '0.625'), pair('0.25', '0.25'), pair('0.75', '0.75'), pair('1.25', '1.25'),
      pair('Add the endpoints and divide by 2 to get (0.5 + 0.75) ÷ 2 = 0.625. The midpoint trick works for any two distinct real numbers.', '把两个端点对应的数相加，再除以 2，得到 (0.5 + 0.75) ÷ 2 = 0.625。任意两个不同的实数之间都可以这样找中点。'))
  ];


  function registerReadAloud() {
    const fixed = $$(':is(.infinity-hero, main) :is([data-zh], [data-zh-html])')
      .map(el => {
        const holder = document.createElement('template');
        holder.innerHTML = el.dataset.zhHtml ?? '';
        return pair(el.textContent.trim(), el.dataset.zh ?? holder.content.textContent);
      });
    const roomStates = [-1, 0, 1, 2].flatMap(trip => roomNumbers.map(room => roomDescription(room, occupant(room, trip))));
    const decimalStates = lists.flatMap(list => [
      ...list.flatMap((_, i) => [diagonalLine(i, list, false), diagonalLine(i, list, true)]),
      ...range(list.length + 1).flatMap(n => [
        diagonalValue(list, n).copy, diagonalStep(list, n), fill(diagonalCopy.progress, { n })
      ])
    ]);
    const cutStates = range(+$('#cutRange').max + 1).flatMap(n => {
      const values = cutValues(n);
      return [fill(cutCopy.step, values), pair(values.total, values.total), pair(values.part, values.part), pair(String(n), String(n))];
    });
    const nineStates = range(+$('#nineRange').max + 1).flatMap(n => {
      const values = nineValues(n);
      return [fill(nineCopy.gap, values), fill(nineCopy.close, values), pair(values.value, values.value)];
    });
    const zoomStates = range(zoomMax + 1).flatMap(level => {
      const { scale, width } = interval(level, 0);
      return [
        fill(zoomCopy.level, { scale }), fill(zoomCopy.width, { width }),
        ...range(scale).map(a => fill(zoomCopy.midpoint, interval(level, a)))
      ];
    });
    Lab.readAll(() => both([
      ...fixed, ...trips, ...roomStates, hotelCopy.inspect, hotelCopy.original,
      ...decimalStates, ...range(5, 1).map(n => fill(diagonalCopy.place, { n })),
      ...cutStates, ...nineStates, nineCopy.scale,
      ...zoomStates, zoomCopy.invitation, zoomCopy.left, zoomCopy.right, zoomCopy.outside, zoomCopy.win,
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
      button.addEventListener('click', () => {
        const repeat = active?.button === button;
        unpress();
        Lab.stopSpeech();
        if (repeat) return;
        const parts = selectors.flatMap(sel => $$(sel).filter(el => !el.closest('[hidden]')).map(el => {
          const clean = el.cloneNode(true);
          $$('rt,rp,.py', clean).forEach(annotation => annotation.remove());
          return clean.textContent.trim();
        }));
        if (id === '#diagonalListen') {
          const list = lists[diagonal.list];
          parts.push(L(diagonalValue(list, diagonal.n).copy), ...list.map((_, i) => L(diagonalLine(i, list, i < diagonal.n))));
        }
        const session = active = { button };
        button.setAttribute('aria-pressed', 'true');
        const queue = parts.filter(Boolean);
        const play = ok => {
          if (active !== session) return;
          if (!ok || !queue.length) return unpress();
          Lab.speak(queue.shift(), { onend: play });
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
      'Move guests through an endless hotel, build a missing decimal, and zoom in on infinity.',
      '给无穷旅馆的客人换房，造出清单之外的小数，再把数轴一步步放大。'
    ));
    renderHotel();
    renderDiagonal();
    renderCuts();
    renderNines();
    renderZoom();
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
