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
  function sayStatus(id, copy, tone = '') {
    set(id, copy);
    $(id).dataset.tone = tone;
  }
  function animate(node, frames, duration = 330) {
    node.getAnimations?.().forEach(animation => animation.cancel());
    if (!motion.matches) node.animate?.(frames, { duration, easing: 'cubic-bezier(.22,.7,.28,1)' });
  }

  const trips = [
    {
      title: pair('One guest at the door', '门口来了一位客人'),
      prompt: pair('Room numbers go on forever. Which plan makes room?', '房间号永远数不完。哪个办法能腾出一间？'),
      options: [pair('Try putting both guests in Room 1', '让两位客人都住 1 号房'), pair('Move everyone one door down', '让每位原住客向后搬一间')],
      answer: 1, collision: 1,
      hint: pair('Room 1 already has a guest. Try moving that guest to Room 2.', '1 号房已经有人了。试着让这位客人搬去 2 号房。'),
      success: pair('Room 1 opened up! The new guest moves in.', '1 号房空出来了！新客人可以入住。'),
      rule: pair('Room n → n + 1. You can always add one, so there’s no last room.', '原住客从 n 号房搬到 n + 1 号房。房号总能再加 1，所以没有最后一间。'),
      next: pair('Next: a whole bus', '接下来：一整辆巴士')
    },
    {
      title: pair('A bus with no last seat', '一辆座位数不完的巴士'),
      prompt: pair('Every seat is full, all the way down. How can we free enough rooms?', '巴士的座位永远数不完，而且全坐满了。怎么腾出足够的房间？'),
      options: [pair('Double each old room number', '让原住客搬到房号是原来两倍的房间'), pair('Move everyone one door down again', '让原住客再向后搬一间')],
      answer: 0, collision: 2,
      hint: pair('Only Room 1 opens. The second passenger still needs a room.', '只空出了 1 号房。第 2 位乘客还没有房间。'),
      success: pair('The old guests take even rooms. Every bus passenger gets an odd room.', '原住客住偶数号房。每位乘客各住一间奇数号房。'),
      rule: pair('Old room n → 2n. Bus seat s → 2s − 1.', '原住客：n → 2n。巴士乘客：座位 s → 房间 2s − 1。'),
      next: pair('Next: buses without end', '接下来：无穷多辆巴士')
    },
    {
      title: pair('Buses as far as you can count', '来了无穷多辆巴士'),
      prompt: pair('Now the buses go on forever, too. What should we use for each assignment?', '现在连巴士也数不完了。分房时要看哪些编号？'),
      options: [pair('The seat number alone', '只看座位号'), pair('The bus number and the seat number', '既看巴士编号，又看座位号')],
      answer: 1, collision: 1,
      hint: pair('Every bus has a Seat 1. Those passengers would clash at the same door.', '每辆巴士都有 1 号座位。这些乘客会挤到同一间房。'),
      success: pair('Everyone fits! Old guests take odd rooms. Bus 1 gets 2, 6, 10, and so on.', '人人都有房！原住客住奇数号房。1 号巴士用 2、6、10、……号房。'),
      rule: pair('Old room n → 2n − 1. Bus b, seat s → 2ᵇ × (2s − 1).', '原住客：n → 2n − 1。第 b 辆车的 s 号座位 → 房间 2ᵇ × (2s − 1)。')
    }
  ];
  const hotelCopy = {
    score: pair('{n} of 3 arrivals solved', '已解决 {n} / 3 种入住情况'),
    inspect: pair('Tap a door to see who’s inside.', '点一扇门，看看里面住着谁。'),
    replay: pair('Replay the move', '重看换房'),
    before: pair('Show rooms before the move', '查看换房前的客房'),
    after: pair('Show rooms after the move', '查看换房后的客房'),
    original: pair('Before the move, each guest is still in their original room.', '换房之前，每位客人都还在原来的房间。'),
    current: pair('Room {room} · From room {seat}', '{room} 号房 · 原住在 {seat} 号房'),
    newGuest: pair('Room 1 · The guest who just arrived', '1 号房 · 刚到的那位客人'),
    bus: pair('Room {room} · Bus {bus}, seat {seat}', '{room} 号房 · {bus} 号巴士的 {seat} 号座位')
  };
  const hotel = { trip: 0, choice: -1, room: 0, before: false };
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
  const solvedHotel = () => hotel.choice === trips[hotel.trip].answer;
  const displayedTrip = () => solvedHotel() && !hotel.before ? hotel.trip : -1;
  function showRoomInfo() {
    set('#roomInfo', hotel.room ? roomDescription(hotel.room, occupant(hotel.room, displayedTrip())) : hotel.before ? hotelCopy.original : hotelCopy.inspect);
  }
  const rooms = roomNumbers.map(room => {
    const door = document.createElement('button');
    door.type = 'button';
    door.className = 'room';
    door.innerHTML = '<span class="room-number" aria-hidden="true">' + room + '</span><span class="room-tag" aria-hidden="true"></span>';
    door.addEventListener('click', () => {
      hotel.room = room;
      rooms.forEach((button, i) => button.setAttribute('aria-pressed', i + 1 === room));
      showRoomInfo();
    });
    $('#rooms').append(door);
    return door;
  });
  function renderRooms(action) {
    const tags = rooms.map(door => $('.room-tag', door));
    const solved = solvedHotel();
    const animateMove = action && solved && !motion.matches;
    const starts = animateMove ? new Map(tags.map((tag, i) =>
      [action === 'replay' ? '0:' + (i + 1) : tag.dataset.guest, tag.getBoundingClientRect()]
    )) : null;
    roomNumbers.forEach((room, i) => {
      const guest = occupant(room, displayedTrip());
      const tag = tags[i];
      const key = guest.bus + ':' + guest.seat;
      const collision = !solved && hotel.choice !== -1 && room === trips[hotel.trip].collision;
      rooms[i].classList.toggle('collision', collision);
      rooms[i].setAttribute('aria-label', L(roomDescription(room, guest)));
      rooms[i].setAttribute('aria-pressed', room === hotel.room);
      tag.className = 'room-tag ' + (guest.bus ? 'arriving' : 'returning');
      tag.textContent = guest.bus ? (guest.seat ? '✦ ' + guest.bus + '·' + guest.seat : '✦') : '● ' + guest.seat;
      tag.dataset.guest = key;
      if (action && collision) {
        animate(rooms[i], [{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], 230);
      }
    });
    if (animateMove) {
      tags.forEach(tag => {
        const from = starts.get(tag.dataset.guest);
        const to = tag.getBoundingClientRect();
        const transform = from ? 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px)' : 'translateY(10px) scale(.85)';
        animate(tag, [{ transform, opacity: from ? .75 : .15 }, { transform: 'none', opacity: 1 }], 440);
      });
    }
    showRoomInfo();
  }
  function renderHotel(action) {
    const trip = trips[hotel.trip];
    const solved = solvedHotel();
    set('#hotelTitle', trip.title);
    set('#hotelPrompt', trip.prompt);
    set('#hotelScore', fill(hotelCopy.score, { n: hotel.trip + Number(solved) }));
    show('#hotelScore', Boolean(hotel.trip || solved));
    $$('[data-plan]').forEach(button => {
      const i = +button.dataset.plan;
      if (button.textContent !== L(trip.options[i])) button.textContent = L(trip.options[i]);
      button.setAttribute('aria-disabled', solved);
      button.classList.toggle('picked', solved && i === hotel.choice);
      button.classList.toggle('wrong-pick', !solved && i === hotel.choice);
    });
    sayStatus('#hotelFeedback', solved ? trip.success : hotel.choice !== -1 ? trip.hint : null, solved ? 'success' : 'hint');
    set('#hotelRule', trip.rule);
    set('#hotelNext', trip.next);
    show('#hotelNext', solved && Boolean(trip.next));
    show('#hotelRule', solved);
    show('#hotelLegend', solved);
    set('#hotelReplay', motion.matches ? (hotel.before ? hotelCopy.after : hotelCopy.before) : hotelCopy.replay);
    show('#hotelReplay', solved);
    show('#hotelReset', Boolean(hotel.trip) || hotel.choice !== -1);
    show('#hotelMatching', hotel.trip > 1 || (hotel.trip === 1 && solved));
    show('#hotelProof', hotel.trip === 2 && solved);
    renderRooms(action);
  }
  $$('[data-plan]').forEach(button => button.addEventListener('click', () => {
    if (solvedHotel()) return;
    hotel.choice = +button.dataset.plan;
    renderHotel('try');
  }));
  $('#hotelNext').addEventListener('click', () => {
    if (!solvedHotel() || hotel.trip === trips.length - 1) return;
    Object.assign(hotel, { trip: hotel.trip + 1, choice: -1, room: 0, before: false });
    renderHotel();
    $('[data-plan="0"]').focus();
  });
  $('#hotelReset').addEventListener('click', () => {
    Object.assign(hotel, { trip: 0, choice: -1, room: 0, before: false });
    $$('#hotel details').forEach(detail => { detail.open = false; });
    renderHotel();
    $('[data-plan="0"]').focus();
  });
  $('#hotelReplay').addEventListener('click', () => {
    if (!solvedHotel()) return;
    if (motion.matches) {
      hotel.before = !hotel.before;
      hotel.room = 0;
      renderHotel();
    } else {
      renderRooms('replay');
    }
  });
  motion.addEventListener?.('change', () => {
    hotel.before = false;
    renderHotel();
  });

  const lists = [
    ['18407', '32701', '95139', '76324', '08231'],
    ['27015', '01530', '48226', '80714', '63252'],
    ['10316', '12971', '63288', '47420', '19001']
  ];
  const diagonal = { list: 0, digits: [], verdict: null };
  const diagonalCopy = {
    step: pair('Row {row}: the highlighted digit is {digit}.', '第 {row} 行：高亮的数字是 {digit}。'),
    place: pair('Decimal place {n}', '小数点后第 {n} 位'),
    progress: pair('{n} of 5 rows ruled out', '已排除 {n} / 5 行'),
    choice: pair('Use digit {n}', '选数字 {n}'),
    wrong: pair('That matches. Switch to the other digit to rule out this row.', '这两个数字一样。换另一个，就能排除这一行。'),
    correct: pair('Row {row} is out! Your decimal differs in place {row}.', '排除第 {row} 行！两个小数的第 {row} 位不同。'),
    done: pair('You cracked the lock! Your decimal differs from all five rows.', '破解成功！你的新小数和这五行都不同。'),
    continuation: pair('Keep going diagonally for a list of any length.', '沿着对角线继续做，清单多长都能用。'),
    empty: pair('Your new decimal is blank.', '你的新小数还没填。'),
    digitRun: pair('Your new decimal starts 0.{digits}.', '你的新小数以 0.{digits} 开头。'),
    rowValue: pair('Row {row} starts 0.{digits}.', '第 {row} 行以 0.{digits} 开头。')
  };
  function diagonalLine(row, list = lists[diagonal.list]) {
    return fill(diagonalCopy.rowValue, { row: row + 1, digits: list[row] });
  }
  function diagonalValue(digits) {
    return digits.length ? fill(diagonalCopy.digitRun, { digits: digits.join('') }) : diagonalCopy.empty;
  }
  function renderDiagonal(changed = false) {
    const list = lists[diagonal.list];
    const next = diagonal.digits.length;
    const done = next === list.length;
    const headers = list.map((_, i) =>
      '<th scope="col" aria-label="' + L(fill(diagonalCopy.place, { n: i + 1 })) + '">' + (i + 1) + '</th>'
    ).join('');
    const rows = list.map((digits, row) => {
      const cells = Array.from(digits, (digit, col) => {
        const diagonalCell = row === col;
        const state = !diagonalCell ? '' : row < next ? 'on-diagonal matched' : row === next ? 'on-diagonal current' : 'on-diagonal';
        return '<td class="' + state + '"' + (diagonalCell && row === next ? ' aria-current="true"' : '') + '>' + digit + '</td>';
      }).join('');
      return '<tr><th scope="row" aria-label="' + L(diagonalLine(row)) + '">' + (row + 1) + '</th><td class="dec-prefix">0.</td>' + cells + '<td class="dec-tail">…</td></tr>';
    }).join('');
    $('#decimalTable').innerHTML = '<thead><tr><td></td><td></td>' + headers + '<td></td></tr></thead><tbody>' + rows + '</tbody>';
    const result = $('#diagonalResult');
    result.textContent = '0.' + diagonal.digits.join('') + '□'.repeat(list.length - next) + '…';
    result.setAttribute('aria-label', L(diagonalValue(diagonal.digits)));
    set('#diagonalProgress', fill(diagonalCopy.progress, { n: next }));
    set('#diagonalStep', done ? diagonalCopy.continuation : fill(diagonalCopy.step, { row: next + 1, digit: list[next][next] }));
    const outcome = done ? diagonalCopy.done : diagonal.verdict === 'wrong' ? diagonalCopy.wrong :
      diagonal.verdict === 'right' ? fill(diagonalCopy.correct, { row: next }) : null;
    sayStatus('#diagonalFeedback', outcome, diagonal.verdict === 'wrong' ? 'hint' : 'success');
    show('#diagonalList', done);
    show('#diagonalProof', done);
    show('#diagonalReset', next > 0 || diagonal.verdict !== null);
    $$('[data-digit]').forEach(button => {
      button.setAttribute('aria-disabled', done);
      button.setAttribute('aria-label', L(fill(diagonalCopy.choice, { n: button.dataset.digit })));
    });
    if (changed) {
      const target = diagonal.verdict === 'wrong' ? $('.decimal-grid .current') : result;
      animate(target, [{ transform: 'scale(.94)' }, { transform: 'none' }], 230);
    }
  }
  $$('[data-digit]').forEach(button => button.addEventListener('click', () => {
    const row = diagonal.digits.length;
    const list = lists[diagonal.list];
    if (row >= list.length) return;
    const digit = button.dataset.digit;
    diagonal.verdict = digit === list[row][row] ? 'wrong' : 'right';
    if (diagonal.verdict === 'right') diagonal.digits.push(digit);
    renderDiagonal(true);
  }));
  function clearDigits() {
    diagonal.digits = [];
    diagonal.verdict = null;
    $('#diagonalProof').open = false;
    renderDiagonal();
    $('[data-digit="1"]').focus();
  }
  $('#diagonalReset').addEventListener('click', clearDigits);
  $('#diagonalList').addEventListener('click', () => {
    diagonal.list = (diagonal.list + 1) % lists.length;
    clearDigits();
  });

  const cut = { guess: null, n: 0, explored: false };
  const cutRange = $('#cutRange');
  const cutMax = +cutRange.max;
  const cutCopy = {
    ready: pair('Prediction saved. Try three cuts.', '记下你的猜测了。动手切三次试试。'),
    step: pair('Cut {n}: {total} chi taken, {part} chi left.', '第 {n} 次切分：已取走 {total} 尺，还剩 {part} 尺。'),
    yes: pair('You called it! There’s still an eighth of a chi left.', '猜中了！还剩八分之一尺。'),
    no: pair('Surprise! There’s still an eighth of a chi left.', '没想到吧！还剩八分之一尺。'),
    last: pair('You reached the last cut on screen. There’s still a piece to halve.', '演示到最后一刀了。剩下的一小段还可以再对半分。')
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
    const values = cutValues(n);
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
    cutRange.value = n;
    set('#cutTotal', values.total);
    set('#cutRemaining', values.part);
    set('#cutNumber', String(n));
    show('#cutGuesses', !cut.guess);
    show('#cutNext', Boolean(cut.guess));
    show('#cutReset', Boolean(cut.guess));
    show('#cutStats', n > 0 || cut.explored);
    show('#cutTools', cut.explored);
    show('#cutProof', cut.explored);
    $('#cutNext').setAttribute('aria-disabled', n === cutMax);
    const outcome = n === cutMax ? cutCopy.last : n === 3 ? cutCopy[cut.guess] :
      n ? fill(cutCopy.step, values) : cut.guess ? cutCopy.ready : null;
    sayStatus('#cutFeedback', outcome, n >= 3 ? 'success' : '');
    set('#cutMeasures', cut.explored && (!n || n === 3 || n === cutMax) ? fill(cutCopy.step, values) : null);
  }
  $$('[data-cut-guess]').forEach(button => button.addEventListener('click', () => {
    cut.guess = button.dataset.cutGuess;
    renderCuts();
    $('#cutNext').focus();
  }));
  cutRange.addEventListener('input', () => { cut.n = +cutRange.value; renderCuts(true); });
  $('#cutNext').addEventListener('click', () => {
    if (!cut.guess || cut.n === cutMax) return;
    cut.n += 1;
    if (cut.n >= 3) cut.explored = true;
    renderCuts(true);
  });
  $('#cutReset').addEventListener('click', () => {
    Object.assign(cut, { guess: null, n: 0, explored: false });
    $('#cutTools').open = $('#cutProof').open = false;
    renderCuts();
    $('[data-cut-guess="yes"]').focus();
  });

  const nine = { guess: null, n: 0 };
  const nineMax = 6;
  const nineCopy = {
    scale: pair('Showing the whole runway', '显示整条跑道'),
    close: pair('Gap from the previous step ×{scale}', '将上一步的空隙放大 {scale} 倍'),
    ready: pair('Prediction saved. Add a 9 and watch the gap.', '记下你的猜测了。添一个 9，看看空隙。'),
    gap: pair('Gap to 1: {gap}.', '离 1 还差 {gap}。'),
    yes: pair('With endless nines, the gap has a limit of zero.', '空隙缩得真快！如果 9 无限重复，差的极限就是 0。'),
    no: pair('You called it! With endless nines the gap has a limit of zero.', '猜中了！9 无限重复时，差的极限就是 0。'),
    last: pair('Six nines fit on this runway. Imagine keeping the pattern going.', '演示停在第六个 9。想一想，还能怎样继续？')
  };
  function nineValues(n) {
    return {
      value: n ? '0.' + '9'.repeat(n) : '0',
      gap: n ? '0.' + '0'.repeat(n - 1) + '1' : '1',
      scale: n ? 10 ** (n - 1) : 1
    };
  }
  function renderNines(changed = false) {
    const n = nine.n;
    const values = nineValues(n);
    set('#nineScale', n > 1 ? fill(nineCopy.close, values) : nineCopy.scale);
    set('#nineValue', values.value);
    const runway = $('#runway');
    runway.classList.toggle('has-nine', n > 0);
    if (changed) animate(runway, [{ transform: 'scaleX(.96)', opacity: .52 }, { transform: 'none', opacity: 1 }]);
    show('#nineGuesses', !nine.guess);
    show('#nineNext', Boolean(nine.guess));
    show('#nineReset', Boolean(nine.guess));
    show('#nineProof', n >= 3);
    $('#nineNext').setAttribute('aria-disabled', n >= nineMax);
    sayStatus('#nineFeedback', n ? fill(nineCopy.gap, values) : nine.guess ? nineCopy.ready : null, n >= 3 ? 'success' : '');
    set('#nineNotice', n === nineMax ? nineCopy.last : n >= 3 ? nineCopy[nine.guess] : null);
  }
  $$('[data-nine-guess]').forEach(button => button.addEventListener('click', () => {
    nine.guess = button.dataset.nineGuess;
    renderNines();
    $('#nineNext').focus();
  }));
  $('#nineNext').addEventListener('click', () => {
    if (!nine.guess || nine.n >= nineMax) return;
    nine.n += 1;
    renderNines(true);
  });
  $('#nineReset').addEventListener('click', () => {
    Object.assign(nine, { guess: null, n: 0 });
    $('#nineProof').open = false;
    renderNines();
    $('[data-nine-guess="yes"]').focus();
  });


  const zoom = { guess: null, history: [0], mode: false, tried: false, result: null };
  const zoomMax = 6;
  const zoomCopy = {
    level: pair('{scale}× magnification', '放大 {scale} 倍'),
    ends: pair('From {left} to {right}.', '左端点 {left}，右端点 {right}。'),
    midpoint: pair('From {left} to {right}. Midpoint: {mid}.', '左端点 {left}，右端点 {right}。中点是 {mid}。'),
    width: pair('The interval is {width} of the original width.', '区间长度是原来的 {width}。'),
    ready: pair('Prediction saved. Pick either half.', '记下你的猜测了。选一半放大试试。'),
    yes: pair('You called it! Every half has a new midpoint.', '猜中了！每个半段也都有自己的中点。'),
    no: pair('There it is! Even a smaller interval has a midpoint.', '看，新中点出现了！再小的区间也有中点。'),
    last: pair('You reached the last zoom on screen. The midpoint rule keeps working.', '演示放大到最后一级了。找中点的方法还可以一直用下去。'),
    challenge: pair('Challenge: find a hidden point', '挑战：寻找隐藏的点'),
    free: pair('Return to free zoom', '回到自由放大'),
    target: pair('Trap √2 − 1 in a window 1/32 as wide. Which half holds it?', '把 √2 − 1 夹在长度为 1/32 的区间里。它在哪一半？'),
    clue: pair('Square one plus the midpoint. Below 2 means go right. Above 2 means left.', '把中点对应的数加 1，再平方。结果小于 2 就选右边，大于 2 就选左边。'),
    goLeft: pair('Try left. The midpoint is too big: (1 + {mid})² is above 2.', '试试左半段。中点数值偏大，因为 (1 + {mid})² 大于 2。'),
    goRight: pair('Try right. The midpoint is too small: (1 + {mid})² is below 2.', '试试右半段。中点数值偏小，因为 (1 + {mid})² 小于 2。'),
    closer: pair('The target’s still inside. Keep narrowing the window.', '目标还在区间内。继续缩小范围吧。'),
    win: pair('You trapped it! The window is just 1/32 of its starting width.', '找到了！现在的区间只有原来长度的 1/32。')
  };
  function interval(level, a) {
    const scale = 2 ** level;
    return { scale, left: a / scale, right: (a + 1) / scale, mid: (2 * a + 1) / (2 * scale), width: level ? '1/' + scale : '1' };
  }
  const zoomLevel = () => zoom.history.length - 1;
  const currentInterval = () => interval(zoomLevel(), zoom.history.at(-1));
  const zoomLimit = () => zoom.mode ? 5 : zoomMax;
  const middleSide = ({ mid }) => (1 + mid) ** 2 > 2 ? 0 : 1;
  function renderZoom(direction) {
    const level = zoomLevel();
    const values = currentInterval();
    const revealed = Boolean(level || zoom.mode);
    const maxed = level >= zoomLimit();
    set('#zoomLeftValue', String(values.left));
    set('#zoomRightValue', String(values.right));
    set('#zoomMidValue', revealed ? String(values.mid) : '?');
    set('#zoomLevel', fill(zoomCopy.level, values));
    set('#zoomReport', fill(revealed ? zoomCopy.midpoint : zoomCopy.ends, values));
    set('#zoomWidth', revealed ? fill(zoomCopy.width, values) : null);
    const outcome = zoom.result === 'miss' ? fill(middleSide(values) === 0 ? zoomCopy.goLeft : zoomCopy.goRight, values)
      : maxed ? (zoom.mode ? zoomCopy.win : zoomCopy.last)
        : zoom.result === 'closer' ? zoomCopy.closer : level === 1 && !zoom.mode ? zoomCopy[zoom.guess]
          : !level && zoom.guess && !zoom.mode ? zoomCopy.ready : null;
    sayStatus('#zoomNotice', outcome, zoom.result === 'miss' ? 'hint' : outcome === zoomCopy.ready ? '' : 'success');
    show('#zoomGuesses', !zoom.guess);
    show('#zoomControls', Boolean(zoom.guess));
    show('#zoomBack', level > 0);
    show('#zoomReset', Boolean(zoom.guess));
    show('#zoomMode', zoom.tried);
    show('#zoomProof', zoom.tried);
    show('#zoomChallenge', zoom.mode);
    set('#zoomMode', zoom.mode ? zoomCopy.free : zoomCopy.challenge);
    $$('#zoomControls button').forEach(button => button.setAttribute('aria-disabled', maxed));
    if (direction !== undefined) {
      const from = direction === 0 ? '-24%' : '24%';
      animate($('.line-track'), [{ transform: 'translateX(' + from + ') scaleX(.52)', opacity: .35 }, { transform: 'none', opacity: 1 }]);
    }
  }
  $$('[data-zoom-guess]').forEach(button => button.addEventListener('click', () => {
    zoom.guess = button.dataset.zoomGuess;
    renderZoom();
    $('[data-zoom="0"]').focus();
  }));
  $$('[data-zoom]').forEach(button => button.addEventListener('click', () => {
    if (!zoom.guess || zoomLevel() >= zoomLimit()) return;
    const direction = +button.dataset.zoom;
    if (zoom.mode && direction !== middleSide(currentInterval())) {
      zoom.result = 'miss';
      renderZoom();
      animate($('.line-mid'), [{ transform: 'scale(.93)' }, { transform: 'none' }], 240);
      return;
    }
    zoom.history.push(zoom.history.at(-1) * 2 + direction);
    zoom.tried = true;
    zoom.result = zoom.mode ? 'closer' : null;
    renderZoom(direction);
  }));
  $('#zoomBack').addEventListener('click', () => {
    if (zoomLevel()) zoom.history.pop();
    zoom.result = null;
    renderZoom();
    if (!zoomLevel()) $('[data-zoom="0"]').focus();
  });
  $('#zoomReset').addEventListener('click', () => {
    const inChallenge = zoom.mode;
    Object.assign(zoom, { history: [0], result: null, guess: inChallenge ? zoom.guess : null, tried: inChallenge });
    $('#zoomProof').open = false;
    renderZoom();
    $(inChallenge ? '[data-zoom="0"]' : '[data-zoom-guess="yes"]').focus();
  });
  $('#zoomMode').addEventListener('click', () => {
    Object.assign(zoom, { mode: !zoom.mode, history: [0], result: null });
    renderZoom();
    $('[data-zoom="0"]').focus();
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
    show('#videoClose', true);
    $('#videoPlay').setAttribute('aria-expanded', 'true');
    $('#videoClose').focus();
  });
  $('#videoClose').addEventListener('click', () => {
    $('#videoFrame').replaceChildren();
    show('#videoFrame', false);
    show('#videoClose', false);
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
    const plain = html => {
      const holder = document.createElement('template');
      holder.innerHTML = html;
      return holder.content.textContent;
    };
    const fixed = $$('.infinity-hero [data-zh], .infinity-hero [data-zh-html], main [data-zh]')
      .map(el => pair(el.textContent.trim(), el.dataset.zh ?? plain(el.dataset.zhHtml)));
    fixed.push(pair('½ + ¼ + ⅛ + … = 1', '½ + ¼ + ⅛ + … = 1'));
    const roomStates = [-1, 0, 1, 2].flatMap(trip => roomNumbers.map(room => roomDescription(room, occupant(room, trip))));
    const hotelStates = trips.flatMap(t => [t.title, t.prompt, ...t.options, t.hint, t.success, t.rule, t.next].filter(Boolean));
    const decimalStates = lists.flatMap(list => {
      const path = list.map((digits, i) => digits[i] === '1' ? '2' : '1');
      return [
        ...list.flatMap((digits, i) => [diagonalLine(i, list), fill(diagonalCopy.step, { row: i + 1, digit: digits[i] })]),
        ...range(6).map(n => diagonalValue(path.slice(0, n)))
      ];
    });
    const cutStates = range(cutMax + 1).flatMap(n => {
      const { total, part } = cutValues(n);
      return [fill(cutCopy.step, { n, total, part }), pair(total, total), pair(part, part), pair(String(n), String(n))];
    });
    const nineStates = range(nineMax + 1).flatMap(n => {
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
    let challengeIndex = 0;
    for (const level of range(5)) {
      const values = interval(level, challengeIndex);
      const side = middleSide(values);
      zoomStates.push(fill(side ? zoomCopy.goRight : zoomCopy.goLeft, values));
      challengeIndex = challengeIndex * 2 + side;
    }
    Lab.readAll(() => both([
      ...fixed, ...hotelStates, ...roomStates, hotelCopy.inspect, hotelCopy.replay, hotelCopy.before, hotelCopy.after, hotelCopy.original,
      ...range(4).map(n => fill(hotelCopy.score, { n })),
      ...decimalStates, diagonalCopy.wrong, diagonalCopy.done, diagonalCopy.continuation,
      ...range(6).map(n => fill(diagonalCopy.progress, { n })),
      ...range(5, 1).flatMap(n => [fill(diagonalCopy.correct, { row: n }), fill(diagonalCopy.place, { n })]),
      ...range(2, 1).map(n => fill(diagonalCopy.choice, { n })),
      ...cutStates, cutCopy.ready, cutCopy.yes, cutCopy.no, cutCopy.last,
      ...nineStates, nineCopy.scale, nineCopy.ready, nineCopy.yes, nineCopy.no, nineCopy.last,
      ...zoomStates, fill(zoomCopy.ends, interval(0, 0)),
      zoomCopy.ready, zoomCopy.yes, zoomCopy.no, zoomCopy.last, zoomCopy.challenge, zoomCopy.free,
      zoomCopy.target, zoomCopy.clue, zoomCopy.closer, zoomCopy.win, videoTitle, chromeCopy.footer, chromeCopy.voice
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
      '#hotelListen': ['#hotelTitle', '#hotelPrompt', '#hotelOptions button', '#hotelFeedback', '#hotelRule', '#roomInfo', '#hotelScore'],
      '#diagonalListen': ['#diagonalStep', '#diagonalFeedback', '#diagonalProgress'],
      '#cutListen': ['#halving .inf-panel h3', '#cutFeedback', '#cutMeasures'],
      '#nineListen': ['#nines .inf-panel h3', '#nineValue', '#nineScale', '#nineFeedback', '#nineNotice'],
      '#zoomListen': ['#zoomLevel', '#zoomReport', '#zoomWidth', '#zoomNotice', '#zoomChallenge p']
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
          parts.push(L(diagonalValue(diagonal.digits)), ...lists[diagonal.list].map((_, i) => L(diagonalLine(i))));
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
      'Make room in a full hotel, crack a decimal lock, and see what happens when you keep halving.',
      '给住满的旅馆腾出空间，解开小数密码，看看不断取走一半会发生什么。'
    ));
    set('#zoomTarget', zoomCopy.target);
    set('#zoomClue', zoomCopy.clue);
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
