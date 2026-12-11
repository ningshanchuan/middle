(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(pair('Which part is the pivot?', '杆秤的支点在哪里？'),
      [pair('Where the load hangs', '物体悬挂处'), pair('Where the beam turns at the suspension point', '提钮与秤杆相连、秤杆绕着转动的地方'), pair('The center of the sliding weight', '秤砣的中心'), pair('The tip of the long arm', '长臂的末端')], 1,
      pair('The pivot is the point the beam turns around when you lift by the suspension point.', '提起提钮时，秤杆绕提钮与秤杆的连接处转动。这个点就是支点。')),
    question(pair('Why do you balance the empty hook before stamping zero?', '为什么要先把空钩调到平衡，再标零点？'),
      [pair('To stretch the beam', '为了把秤杆拉长'), pair('To make the counterweight lighter', '为了让秤砣变轻'), pair('To account for the weight of the beam and hook', '为了把秤杆和空钩的重力计入'), pair('To check the largest possible load', '为了检查最大称量')], 2,
      pair('The beam and hook already exert a torque. Zeroing accounts for it before any load is added.', '秤杆和秤钩本身就会产生力矩。校零先抵消这部分力矩，再称物体。')),
    question(pair('The load side is down. Which move increases the counterweight’s torque?', '挂物体的一端下沉了。怎样增大秤砣的力矩？'),
      [pair('Slide the counterweight farther from the pivot', '把秤砣移到离支点更远的位置'), pair('Slide the counterweight closer to the pivot', '把秤砣移到离支点更近的位置'), pair('Move the whole steelyard up', '把整杆秤抬高'), pair('Turn the counterweight around its cord', '让秤砣绕细绳转动')], 0,
      pair('The same force has a greater turning effect when its lever arm is longer.', '力的大小相同，力臂越长，力的转动作用就越大。')),
    question(pair('Which distance is the lever arm for a downward force?', '重力竖直向下。哪段距离是它的力臂？'),
      [pair('The length of the cord', '细绳的长度'), pair('The full length of the beam', '秤杆的全长'), pair('The distance along the tilted beam', '沿倾斜秤杆量出的距离'), pair('The horizontal distance from the pivot to the force’s line', '支点到力的竖直作用线的水平距离')], 3,
      pair('The lever arm is perpendicular to the force’s line. A vertical force has a horizontal arm.', '力臂垂直于力的作用线。重力竖直向下，因此它的力臂是水平的。')),
    question(pair('On A, each extra 100 g adds 6 cm. How far is 300 g from zero?', '用提钮 A 时，每增加 100 克，秤砣右移 6 厘米。300 克刻度离零点多远？'),
      [pair('6 cm', '6 厘米'), pair('18 cm', '18 厘米'), pair('24 cm', '24 厘米'), pair('29 cm', '29 厘米')], 1,
      pair('Three 100 g steps give 3 × 6 cm = 18 cm. A’s zero is 11 cm from the hook, so the mark is 29 cm from the hook.', '300 克是三个 100 克，所以离零点 18 厘米。提钮 A 的零点离秤钩 11 厘米。300 克刻度离秤钩 29 厘米。')),
    question(pair('The level mark for a parcel is halfway between 300 g and 400 g. What does it read?', '包裹使秤杆水平时，秤砣恰好在 300 克和 400 克刻度的正中间。读数是多少？'),
      [pair('300 g', '300 克'), pair('325 g', '325 克'), pair('350 g', '350 克'), pair('400 g', '400 克')], 2,
      pair('Half of the 100 g gap is 50 g. Add 50 g to 300 g to get 350 g.', '两刻度相差 100 克，一半是 50 克。300 克加上 50 克，得到 350 克。')),
    question(pair('Why can pivot B weigh a heavier load on the same beam?', '用同一根秤杆，为什么提钮 B 能称更重的物体？'),
      [pair('It gives the load a shorter arm', '它让物体的力臂更短'), pair('It makes the load pull less strongly', '它让物体的重力变小'), pair('It makes the beam longer', '它让秤杆变长'), pair('It makes the counterweight heavier', '它让秤砣变重')], 0,
      pair('With a shorter load arm, the same extra mass needs less counterweight travel. The marks are closer together.', '物体的力臂较短，增加相同质量时，秤砣移动得更少，所以刻度更密，量程更大。')),
    question(pair('After stamping 0, 200, and 400 g, what gives a separate check?', '标好 0、200 和 400 克后，怎样独立校验刻度？'),
      [pair('Read the beam while it tilts', '在秤杆倾斜时读数'), pair('Move the longest mark to the end', '把最大刻度移到杆端'), pair('Switch pivots and keep the same marks', '换提钮，继续用原来的刻度'), pair('Balance the unused 300 g mass and compare the reading', '挂上未参与标定的 300 克砝码，平衡后核对读数')], 3,
      pair('A mass left out of the calibration tests whether the marks also work between the original points.', '用未参加标定的砝码检验，可以知道原有标定点之间的刻度是否准确。'))
  ];

  const copy = {
    flat: pair('Level', '水平平衡'),
    leftDown: pair('Load side down', '秤钩一端下沉'),
    rightDown: pair('Counterweight side down', '秤砣一端下沉'),
    pivotA: pair('Pivot A in use', '正在使用提钮 A'),
    pivotB: pair('Pivot B in use', '正在使用提钮 B'),
    showForces: pair('Show forces and arms', '显示力和力臂'),
    hideForces: pair('Hide forces and arms', '隐藏力和力臂'),
    start: pair('Start with the empty hook. Balance it and stamp zero.', '先选空钩。把秤杆调平，再标出零点。'),
    low: pair('Hang 200 g. Slide to level, then stamp its mark.', '挂上 200 克砝码。移到水平后，刻下这一点。'),
    high: pair('Hang 400 g. Stamp its mark to fill in the row.', '挂上 400 克砝码。标好这一点，补齐整排刻度。'),
    check: pair('Hang the separate 300 g mass. Balance and read the mark.', '挂上用于校验的 300 克砝码。调平后，读取刻度。'),
    parcel: pair('Hang the mystery parcel. Balance it and read between the marks.', '挂上神秘包裹。调平后，在相邻刻度之间估读。'),
    done: pair('★ Parcel weighed. Switch suspension points to build a second row.', '★ 包裹已称量。换一个提钮，再标一排刻度。'),
    both: pair('★ Both rows work. Compare how far the weight travels on each.', '★ 两排刻度都能用了。比较两种提法下秤砣的移动距离。'),
    stamp: pair('Stamp this mark', '刻下这一点'),
    zero: pair('Stamp zero', '标出零点'),
    read: pair('Read this mass', '读取质量'),
    moveRight: pair('Slide the brass weight a little farther right.', '把黄铜秤砣再向右移一点。'),
    moveLeft: pair('Slide the brass weight a little farther left.', '把黄铜秤砣再向左移一点。'),
    needMarks: pair('Stamp the zero, 200 g, and 400 g marks first.', '先标出零点、200 克和 400 克三个刻度。'),
    needCheck: pair('Check the row with the separate 300 g mass before reading the parcel.', '先用 300 克砝码校验这一排刻度，再称包裹。'),
    stamped: pair('A brass dot now marks this position.', '这个位置已经留下一枚铜秤星。'),
    filled: pair('The marks now show 100 g steps. Each step takes up the same distance.', '秤星现在每隔 100 克标出一个刻度。相邻秤星的距离相等。'),
    checked: pair('The reading matches the 300 g check mass.', '读数与 300 克校验砝码的质量一致。'),
    weighed: pair('The pointer sits halfway between 300 g and 400 g.', '秤砣的位置在 300 克和 400 克刻度的正中间。'),
    cleared: pair('This row is blank again.', '这一排刻度已清空。'),
    revealed: pair('Weigh the parcel to reveal its force.', '称出包裹的质量后，就能看到它的重力。'),
    leftNudge: pair('Slide left 0.1 centimeters', '向左移 0.1 厘米'),
    rightNudge: pair('Slide right 0.1 centimeters', '向右移 0.1 厘米'),
    balanced: pair('Both can balance this load. A needs more travel.', '两种提法都能称这个物体。提钮 A 需要秤砣移得更远。'),
    zeroCompare: pair('Each beam is level at its own zero mark.', '两根秤杆分别在自己的零点处达到水平。'),
    exceeded: pair('A reaches the end. B can still balance this load.', '提钮 A 已到杆端，无法称这一质量。提钮 B 仍能调到平衡。'),
    outOfRange: pair('Out of range', '超出量程'),
    photo: pair('A vendor in Hainan holds an aluminum steelyard. A bag of vegetables hangs from its right end.', '在海南，一名摊贩手提铝制杆秤。秤杆右端挂着一袋蔬菜。'),
    roman: pair('A bronze Roman steelyard with a long marked beam and hanging hooks.', '一杆罗马青铜秤，长杆刻着刻度，下方挂着秤钩。'),
    unmarked: pair('This position is outside the marked scale.', '这里还没有标定质量。'),
    noScale: pair('Mark the scale to read a mass here.', '先标定刻度，才能在这里读出质量。'),
    spokenPosition: pair('Counterweight position from the hook, {position} centimeters.', '秤砣离秤钩 {position} 厘米。'),
    spokenMark: pair('Scale mark, approximately {mass} grams.', '刻度约为 {mass} 克。')
  };
  const photoParts = {
    weight: { x: '40%', y: '56%', size: '12%', text: pair('The counterweight hangs on a cord. The vendor slides the cord along the beam.', '秤砣挂在细绳上。摊贩让细绳沿秤杆滑动，就能移动秤砣。') },
    held: { x: '58%', y: '13.5%', size: '10%', text: pair('The smaller ring is in use. Its attachment is the pivot.', '摊贩正提着较小的环。这个环与秤杆的连接处就是支点。') },
    spare: { x: '65%', y: '25%', size: '10%', text: pair('The larger ring sits closer to the load hook. Turning the beam over puts it on top.', '大提环离秤钩更近。把秤杆翻过来，就能从上面提起这个环。') }
  };

  const beamEnd = 35;
  const counterMass = 100;
  const tareMass = 100;
  const tareCenter = 1;
  const pivots = { A: 6, B: 4 };
  const masses = { empty: 0, low: 200, high: 400, check: 300, mystery: 350 };
  const keys = ['empty', 'low', 'high'];
  const zeroAt = pivot => pivot + (tareMass / counterMass) * (pivot - tareCenter);
  const balanceAt = (pivot, mass) => zeroAt(pivot) + pivot * mass / counterMass;
  const maximum = pivot => counterMass * (beamEnd - zeroAt(pivot)) / pivot;
  const centimetersPerGram = row => (row.high - row.low) / (masses.high - masses.low);
  const spring = x => x * x * (3 - 2 * x);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const number = value => String(Math.round(value * 10) / 10);

  Lab.ready(() => {
    const { $, $$, L } = Lab;
    const canvas = $('#steelyard-art');
    const ctx = canvas.getContext('2d');
    const slider = $('#counter-position');
    const compare = $('#compare-mass');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const records = { A: {}, B: {} };
    let active = 'A', load = 'high', position = beamEnd, feedback = null, forces = false, spot = 'weight';
    let readingShown = false;
    let w = 0, h = 0, inset = 0, beamY = 0, unit = 0;
    let theta = 0, frame = 0, previous = null, demo = null, opening = !reduce.matches;
    let pulse = null, pointer = null, weightHit = null;
    const selectedPivot = () => pivots[active];
    const record = () => records[active];
    const complete = row => keys.every(key => row[key] !== undefined);
    const delta = () => position - balanceAt(selectedPivot(), masses[load]);
    const levelCopy = () => Math.abs(delta()) < .05 ? copy.flat : delta() < 0 ? copy.leftDown : copy.rightDown;
    const distance = value => Lab.lang === 'zh' ? number(value) + ' 厘米' : number(value) + ' cm';
    const massText = value => Lab.lang === 'zh' ? number(value) + ' 克' : number(value) + ' g';
    const put = (selector, value) => {
      const el = typeof selector === 'string' ? $(selector) : selector;
      if (el.textContent !== value) el.textContent = value;
    };
    const localized = (selector, value) => put(selector, L(value));
    $$('main output').forEach(output => output.setAttribute('aria-live', 'off'));

    function nextStep() {
      const row = record();
      if (row.empty === undefined) return copy.start;
      if (row.low === undefined) return copy.low;
      if (row.high === undefined) return copy.high;
      if (row.check === undefined) return copy.check;
      if (row.mystery === undefined) return copy.parcel;
      return records.A.mystery !== undefined && records.B.mystery !== undefined ? copy.both : copy.done;
    }

    function renderPosition() {
      const state = levelCopy();
      const status = state === copy.flat ? 'flat' : state === copy.leftDown ? 'left' : 'right';
      $('#level').dataset.state = status;
      put('#level-icon', status === 'flat' ? '━' : status === 'left' ? '╱' : '╲');
      localized('#level-copy', state);
      put('#position-value', distance(position));
      slider.value = position;
      slider.setAttribute('aria-valuetext', distance(position) + ' · ' + L(state));
      if (readingShown) showReading();
    }

    function renderMoments() {
      if (!forces) return;
      const p = selectedPivot();
      const perpendicular = Math.cos(theta);
      const unitText = Lab.lang === 'zh' ? ' 牛·厘米' : ' N·cm';
      const forceText = Lab.lang === 'zh' ? ' 牛' : ' N';
      const product = (mass, arm) => {
        const force = mass / 100;
        const relation = theta === 0 ? ' = ' : ' ≈ ';
        return number(force) + forceText + ' × ' + distance(arm) + relation + number(force * arm) + unitText;
      };
      $('#parcel-force-note').hidden = load !== 'mystery' || record().mystery !== undefined;
      $('#moment-load').hidden = !$('#parcel-force-note').hidden;
      put('#moment-load', product(masses[load], p * perpendicular));
      put('#moment-tare', product(tareMass, (p - tareCenter) * perpendicular));
      put('#moment-counter', product(counterMass, (position - p) * perpendicular));
    }

    function renderBench() {
      $$('[data-load]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.load === load)));
      $$('[data-pivot]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.pivot === active)));
      slider.min = selectedPivot() + 1;
      localized('#hook-label', active === 'A' ? copy.pivotA : copy.pivotB);
      localized('#bench-next', nextStep());
      localized('#stamp', load === 'empty' ? copy.zero : keys.includes(load) ? copy.stamp : copy.read);
      localized('#force-toggle', forces ? copy.hideForces : copy.showForces);
      $('#step-left').setAttribute('aria-label', L(copy.leftNudge));
      $('#step-right').setAttribute('aria-label', L(copy.rightNudge));
      localized('#bench-feedback', feedback?.message);
      put('#bench-result', feedback?.value === undefined ? '' : ' ' + massText(feedback.value));
      $$('[data-record]').forEach(row => {
        const code = row.dataset.record;
        row.toggleAttribute('data-active', code === active);
        if (code === active) row.setAttribute('aria-current', 'true');
        else row.removeAttribute('aria-current');
        row.querySelectorAll('[data-key]').forEach(cell => {
          const value = records[code][cell.dataset.key];
          put(cell, value === undefined ? '—' : keys.includes(cell.dataset.key) ? distance(value) : massText(value));
        });
      });
      renderPosition();
      renderMoments();
    }

    function renderComparison() {
      const value = Number(compare.value);
      put('#compare-value', massText(value));
      const readouts = [massText(value)];
      for (const [code, pivot] of Object.entries(pivots)) {
        const key = code.toLowerCase();
        const ruler = $('#ruler-' + key);
        const tooHeavy = value > maximum(pivot);
        const mark = Math.min(beamEnd, balanceAt(pivot, value));
        ruler.style.setProperty('--zero', zeroAt(pivot) / beamEnd * 100 + '%');
        ruler.style.setProperty('--point', mark / beamEnd * 100 + '%');
        ruler.style.setProperty('--travel', (mark - zeroAt(pivot)) / beamEnd * 100 + '%');
        ruler.toggleAttribute('data-limit', tooHeavy);
        const travel = tooHeavy ? L(copy.outOfRange) : distance(mark - zeroAt(pivot));
        put('#travel-' + key, travel);
        readouts.push(code + ' · ' + travel);
      }
      compare.setAttribute('aria-valuetext', readouts.join(' · '));
      localized('#compare-note', value === 0 ? copy.zeroCompare : value > maximum(pivots.A) ? copy.exceeded : copy.balanced);
    }

    function renderPhoto() {
      const part = photoParts[spot];
      const pin = $('#photo-pin');
      pin.style.setProperty('--pin-x', part.x);
      pin.style.setProperty('--pin-y', part.y);
      pin.style.setProperty('--pin-size', part.size);
      $$('[data-spot]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.spot === spot)));
      localized('#photo-note', part.text);
    }

    function measuredMass(at) {
      const row = record();
      return Math.round((at - row.empty) / centimetersPerGram(row));
    }

    function stopDemo() {
      demo = null;
      opening = false;
    }

    function clearFeedback() {
      feedback = null;
      put('#bench-feedback', '');
      put('#bench-result', '');
    }

    function clearReading() {
      readingShown = false;
      put('#read-status', '');
    }

    function updatePosition(value) {
      stopDemo();
      clearReading();
      clearFeedback();
      position = clamp(Math.round(value * 10) / 10, selectedPivot() + 1, beamEnd);
      renderPosition();
      animate();
    }

    function stamp() {
      stopDemo();
      const row = record();
      const anchors = keys.includes(load);
      if (!anchors && !complete(row)) feedback = { message: copy.needMarks };
      else if (load === 'mystery' && row.check === undefined) feedback = { message: copy.needCheck };
      else if (Math.abs(delta()) >= .05) feedback = { message: delta() < 0 ? copy.moveRight : copy.moveLeft };
      else if (anchors) {
        const wasComplete = complete(row);
        row[load] = position;
        feedback = { message: !wasComplete && complete(row) ? copy.filled : copy.stamped };
        pulse = { at: position, start: performance.now() };
      } else {
        const value = measuredMass(position);
        row[load] = value;
        feedback = { message: load === 'check' ? copy.checked : copy.weighed, value };
        pulse = { at: position, start: performance.now() };
      }
      renderBench();
      animate();
    }

    function glideToLevel(from, duration) {
      const to = balanceAt(selectedPivot(), masses[load]);
      position = reduce.matches ? to : from;
      demo = !reduce.matches && from !== to ? { from, to, duration, start: null } : null;
      renderBench();
      animate();
    }

    function replay() {
      stopDemo();
      clearReading();
      clearFeedback();
      load = 'high';
      glideToLevel(balanceAt(selectedPivot(), masses.high) - 16, 1900);
      if (demo) theta = targetAngle();
    }

    function targetAngle() {
      return clamp(delta() * .021, -.2, .2) * Math.min(1, 310 / Math.max(1, w - inset * 2));
    }

    function animate() {
      if (!ctx || !w) return;
      if (reduce.matches) {
        theta = targetAngle();
        draw(1);
        renderMoments();
        return;
      }
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function tick(now) {
      frame = 0;
      const elapsed = previous === null ? 16 : Math.min(40, now - previous);
      previous = now;
      if (demo) {
        if (demo.start === null) demo.start = now;
        const phase = clamp((now - demo.start) / demo.duration, 0, 1);
        position = Math.round((demo.from + (demo.to - demo.from) * spring(phase)) * 10) / 10;
        renderPosition();
        if (phase === 1) demo = null;
      }
      const aim = targetAngle();
      theta += (aim - theta) * (1 - Math.exp(-elapsed / 95));
      if (Math.abs(aim - theta) < .0002) theta = aim;
      const age = pulse ? clamp((now - pulse.start) / 570, 0, 1) : 1;
      draw(age);
      renderMoments();
      if (demo || theta !== aim || age < 1) animate();
      else previous = null;
    }

    function resize() {
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      const scale = Math.min(devicePixelRatio || 1, 3);
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      inset = w < 500 ? 38 : 58;
      beamY = h < 250 ? 77 : 95;
      unit = (w - 2 * inset) / beamEnd;
      animate();
    }

    function path(x1, y1, x2, y2, color, width = 1) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    function circle(x, y, r, fill) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
    }
    function round(x, y, width, height, radius, fill, stroke) {
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, radius);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    function gradient(x1, y1, x2, y2, stops) {
      const paint = ctx.createLinearGradient(x1, y1, x2, y2);
      stops.forEach(([offset, color]) => paint.addColorStop(offset, color));
      return paint;
    }
    function label(text, x, y, color) {
      ctx.fillStyle = color;
      ctx.font = '700 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, x, y);
    }

    function draw(age) {
      const p = selectedPivot();
      const centerX = inset + unit * p;
      const project = at => {
        const along = (at - p) * unit;
        return [centerX + along * Math.cos(theta), beamY + along * Math.sin(theta)];
      };
      const [hookX, hookY] = project(0);
      const [weightX, weightY] = project(position);
      weightHit = { x: weightX, y: weightY };
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.setLineDash([5, 6]);
      path(inset - 23, beamY, w - inset + 24, beamY, '#ecd6a6c9');
      ctx.restore();
      for (let x = 16; x < w; x += 20) {
        path(x, h - 20, x, h - (x % 100 === 16 ? 31 : 25), '#d3b98b31');
      }
      path(16, h - 20, w - 15, h - 20, '#d3b98b26');

      drawCord(centerX, 31, beamY - 10);

      ctx.save();
      ctx.translate(centerX, beamY);
      ctx.rotate(theta);
      ctx.translate(-centerX, -beamY);
      drawBeam();
      drawMarks(age);
      const inactiveX = inset + unit * (active === 'A' ? pivots.B : pivots.A);
      ctx.beginPath();
      ctx.ellipse(inactiveX, beamY + 11, 6, 10, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#d9a15c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      circle(centerX, beamY, 10.5, '#e8c488');
      circle(centerX, beamY, 7.8, '#533d2c');
      circle(centerX, beamY, 4, '#a8edd2');
      drawLoad(hookX, hookY);
      drawCounterweight(weightX, weightY);
      if (forces) drawForces(centerX, [hookX, hookY], [weightX, weightY], project(tareCenter));
    }

    function drawCord(x, top, bottom) {
      path(x - 4, top, x - 3, bottom, '#201808', 4);
      path(x + 4, top, x + 3, bottom, '#201808', 4);
      path(x - 4, top, x - 3, bottom, '#cfb483', 2);
      path(x + 4, top, x + 3, bottom, '#e6d1a0', 2);
      for (let y = top + 5; y < bottom; y += 5) path(x - 6, y, x - 2, y - 2, '#6d523a');
    }

    function drawBeam() {
      const right = inset + unit * beamEnd;
      const wood = gradient(0, beamY - 12, 0, beamY + 12, [
        [0, '#2e1b13'], [.13, '#b88050'], [.37, '#8b5534'], [.66, '#694126'], [1, '#3e241c']
      ]);
      ctx.save();
      ctx.shadowColor = '#0d0c09a6';
      ctx.shadowBlur = 13;
      ctx.shadowOffsetY = 8;
      round(inset - 12, beamY - 11, right - inset + 26, 22, 6, wood, '#be956647');
      ctx.restore();
      for (let i = 0; i < 8; i++) {
        const y = beamY - 6 + 1.65 * i;
        ctx.beginPath();
        ctx.moveTo(inset, y);
        ctx.bezierCurveTo(w * .28, y - 1.7, w * .42, y + 3, w * .60, y);
        ctx.bezierCurveTo(w * .76, y - 2, w * .84, y + 2, right, y);
        ctx.strokeStyle = i % 2 ? '#3e271b54' : '#e9af7640';
        ctx.lineWidth = .75;
        ctx.stroke();
      }
      const metal = gradient(0, beamY - 12, 0, beamY + 12, [
        [0, '#e3b577'], [.24, '#ffe0a1'], [.54, '#a97135'], [1, '#563924']
      ]);
      round(inset - 11, beamY - 11, 11, 22, 4, metal);
      round(right + 4, beamY - 10, 10, 20, 4, metal);
    }

    function drawMarks(age) {
      const row = record();
      const ready = complete(row);
      const count = ready ? maximum(selectedPivot()) / 100 : 0;
      const drawMark = (at, mass, anchored) => {
        const x = inset + at * unit;
        circle(x, beamY, anchored ? 4.3 : 2.6, anchored ? '#ffe59c' : '#e0ad5b');
        circle(x - 1, beamY - 1, 1.2, '#fff4cb');
        if (!forces && (unit * 4 >= 36 || anchored)) label(String(mass), x, beamY - 17, '#fff1d7');
      };
      if (ready) {
        const step = centimetersPerGram(row) * 100;
        for (let i = 0; i <= count; i++) drawMark(row.empty + step * i, i * 100, i === 0 || i === 2 || i === 4);
      } else {
        keys.forEach(key => {
          if (row[key] !== undefined) drawMark(row[key], masses[key], true);
        });
      }
      if (pulse && age < 1) {
        ctx.beginPath();
        ctx.arc(inset + pulse.at * unit, beamY, 5 + 23 * age, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,221,147,' + (1 - age) + ')';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    function drawLoad(x, y) {
      const metal = gradient(x - 6, 0, x + 8, 0, [[0, '#966332'], [.45, '#f9d48b'], [1, '#88643f']]);
      ctx.beginPath();
      ctx.moveTo(x, y + 7);
      ctx.lineTo(x, y + 23);
      ctx.bezierCurveTo(x - 12, y + 26, x - 6, y + 39, x + 2, y + 34);
      ctx.quadraticCurveTo(x + 8, y + 31, x + 6, y + 27);
      ctx.strokeStyle = metal;
      ctx.lineWidth = 3;
      ctx.stroke();
      if (load === 'empty') return;
      ctx.save();
      ctx.shadowColor = '#0e0f0ccd';
      ctx.shadowBlur = 11;
      ctx.shadowOffsetY = 7;
      if (load === 'mystery') {
        const paper = gradient(x - 30, y + 40, x + 31, y + 94, [[0, '#e1bd87'], [.52, '#ab7c49'], [1, '#745133']]);
        round(x - 30, y + 42, 60, 40, 5, paper, '#f0cb8f66');
        path(x - 28, y + 53, x + 28, y + 53, '#60462d81');
        path(x - 25, y + 63, x + 25, y + 63, '#e9c594', 2);
        path(x, y + 34, x, y + 81, '#e9c594', 2);
        round(x + 3, y + 56, 22, 21, 4, '#f0d2a2');
        ctx.restore();
        label('?', x + 14, y + 71, '#3b2a1c');
        return;
      }
      const width = 40 + masses[load] / 25;
      const fill = gradient(x - width / 2, 0, x + width / 2, 0, [
        [0, '#1e3c37'], [.24, '#558278'], [.47, '#41695e'], [.78, '#274b43'], [1, '#192d28']
      ]);
      round(x - 9, y + 34, 18, 15, 5, '#9bbaa5', '#c0d9c3');
      round(x - width / 2, y + 45, width, 36, 7, fill, '#83ad9c85');
      ctx.restore();
      round(x - width / 2 + 6, y + 51, width - 12, 22, 4, '#172f2b');
      label(massText(masses[load]), x, y + 67, '#eff7e8');
    }

    function drawCounterweight(x, y) {
      const brass = gradient(x - 27, 0, x + 27, 0, [
        [0, '#6a481d'], [.16, '#b68137'], [.32, '#f0ba63'], [.49, '#ffdc94'], [.67, '#c99041'], [1, '#6f4c23']
      ]);
      ctx.save();
      ctx.shadowColor = '#0e0c08db';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 7;
      round(x - 5.5, y - 12, 11, 43, 5, brass, '#ffe6a08c');
      ctx.beginPath();
      ctx.moveTo(x - 11, y + 24);
      ctx.quadraticCurveTo(x - 25, y + 32, x - 26, y + 56);
      ctx.quadraticCurveTo(x - 26, y + 65, x, y + 66);
      ctx.quadraticCurveTo(x + 26, y + 65, x + 26, y + 56);
      ctx.quadraticCurveTo(x + 25, y + 33, x + 11, y + 24);
      ctx.closePath();
      ctx.fillStyle = brass;
      ctx.fill();
      ctx.strokeStyle = '#fee2a794';
      ctx.lineWidth = 1.15;
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(x, y + 29, 12, 4, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = '#ffdf9f';
      ctx.stroke();
      path(x - 18, y + 58, x + 18, y + 58, '#744b27', 1.5);
      circle(x, y + 44, 7, '#734822');
      circle(x, y + 44, 5, '#f6d48b');
      circle(x, y + 44, 2.7, '#926437');
      path(x, y - 15, x, y - 8, '#ffe7ac', 2);
    }

    function drawForces(centerX, [hookX, hookY], [weightX, weightY], [tareX, tareY]) {
      const bracket = (from, to, y, color) => {
        path(from, y, to, y, color, 2);
        path(from, y - 4, from, y + 4, color, 2);
        path(to, y - 4, to, y + 4, color, 2);
      };
      const arrow = (x, y, length, color) => {
        const end = y + length;
        path(x, y, x, end, color, 2.5);
        path(x, end, x - 5, end - Math.sign(length) * 7, color, 2.5);
        path(x, end, x + 5, end - Math.sign(length) * 7, color, 2.5);
      };
      const y = beamY - 33;
      const tareColor = '#f4eee2';
      ctx.save();
      ctx.setLineDash([3, 4]);
      path(hookX, y, hookX, hookY, '#a0e1caad');
      path(weightX, y, weightX, weightY, '#ffcf83b0');
      path(tareX, tareY, tareX, beamY + 37, tareColor, 1.5);
      path(tareX, beamY + 37, centerX, beamY + 37, tareColor, 1.5);
      path(centerX, beamY + 37, centerX, beamY + 32, tareColor, 1.5);
      ctx.restore();
      bracket(hookX, centerX, y, '#a0e1ca');
      bracket(centerX, weightX, y, '#ffcf83');
      if (load !== 'empty') arrow(hookX, y - 23, 23, '#a0e1ca');
      arrow(centerX, y - 1, -23, '#a0e1ca');
      arrow(weightX, y - 23, 23, '#ffcf83');
      ctx.save();
      ctx.setLineDash([3, 3]);
      path(tareX, beamY + 4, tareX, beamY + 28, tareColor, 2);
      ctx.restore();
      path(tareX, beamY + 28, tareX - 4, beamY + 22, tareColor, 2);
      path(tareX, beamY + 28, tareX + 4, beamY + 22, tareColor, 2);
    }

    slider.addEventListener('input', () => updatePosition(Number(slider.value)));
    $('#step-left').addEventListener('click', () => updatePosition(position - .1));
    $('#step-right').addEventListener('click', () => updatePosition(position + .1));
    $('#replay').addEventListener('click', replay);
    $('#find-level').addEventListener('click', () => {
      stopDemo();
      clearReading();
      clearFeedback();
      glideToLevel(position, 460);
    });
    $('#stamp').addEventListener('click', stamp);
    $$('[data-load]').forEach(button => button.addEventListener('click', () => {
      stopDemo();
      clearReading();
      load = button.dataset.load;
      feedback = null;
      renderBench();
      animate();
    }));
    $$('[data-pivot]').forEach(button => button.addEventListener('click', () => {
      stopDemo();
      clearReading();
      active = button.dataset.pivot;
      position = Math.max(position, selectedPivot() + 1);
      feedback = null;
      pulse = null;
      renderBench();
      animate();
    }));
    $('#reset-marks').addEventListener('click', () => {
      stopDemo();
      clearReading();
      records[active] = {};
      feedback = { message: copy.cleared };
      pulse = null;
      renderBench();
      animate();
    });
    $('#force-toggle').addEventListener('click', event => {
      forces = !forces;
      event.currentTarget.setAttribute('aria-expanded', String(forces));
      $('#force-panel').hidden = !forces;
      localized('#force-toggle', forces ? copy.hideForces : copy.showForces);
      renderMoments();
      animate();
    });
    const compareDrawing = $('#compare-drawing');
    compare.addEventListener('input', () => {
      compareIntro.disconnect();
      delete compareDrawing.dataset.entered;
      renderComparison();
    });
    $$('[data-spot]').forEach(button => button.addEventListener('click', () => {
      spot = button.dataset.spot;
      renderPhoto();
    }));
    function showReading() {
      const row = record();
      const hiddenParcel = load === 'mystery' && row.mystery === undefined;
      const suffix = hiddenParcel ? L(copy.revealed) : !complete(row) ? L(copy.noScale) :
        position < row.empty ? L(copy.unmarked) : Lab.fmt(copy.spokenMark, { mass: measuredMass(position) });
      const reading = Lab.fmt(copy.spokenPosition, { position: number(position) }) + ' ' + L(levelCopy()) + '. ' + suffix;
      put('#read-status', reading);
      return reading;
    }
    $('#read-mark').addEventListener('click', () => {
      readingShown = !demo;
      Lab.speak(showReading());
    });

    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !weightHit) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      if (Math.abs(x - weightHit.x) > 36 || y < weightHit.y - 16 || y > weightHit.y + 79) return;
      stopDemo();
      pointer = { id: event.pointerId, x, position };
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('is-dragging');
    });
    canvas.addEventListener('pointermove', event => {
      if (pointer?.id !== event.pointerId) return;
      const x = event.clientX - canvas.getBoundingClientRect().left;
      updatePosition(pointer.position + (x - pointer.x) / unit);
    });
    canvas.addEventListener('lostpointercapture', () => {
      pointer = null;
      canvas.classList.remove('is-dragging');
    });

    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && opening) replay();
    }, { threshold: .13 }).observe(canvas);
    const compareIntro = new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      compareDrawing.dataset.entered = '';
      observer.disconnect();
    }, { threshold: .35 });
    compareIntro.observe(compareDrawing);
    reduce.addEventListener('change', () => {
      if (reduce.matches && demo) {
        position = demo.to;
        stopDemo();
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        previous = null;
        renderBench();
      }
      animate();
    });

    // Catalog reservations do not yet appear in the shared breadcrumb.
    const pending = Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    if (!Lab.topic && pending && $('.lab-nav .crumb')) {
      const crumb = document.createElement('span');
      crumb.className = 't';
      const title = document.createElement('span');
      title.dataset.zh = pending.zh;
      title.textContent = pending.en;
      crumb.append('/ ', title);
      $('.lab-nav .crumb').append(crumb);
    }

    function language() {
      renderBench();
      renderComparison();
      renderPhoto();
      localized('#parcel-force-note', copy.revealed);
      $('#market-photo').alt = L(copy.photo);
      $('#roman-photo').alt = L(copy.roman);
      const voice = $('.lab-voice');
      const theme = $('.lab-theme');
      voice?.setAttribute('aria-label', Lab.lang === 'zh' ? '朗读声音' : 'Read-aloud voice');
      theme?.setAttribute('aria-label', L(Lab.UI.theme));
      if (voice) voice.title = voice.getAttribute('aria-label');
      if (theme) theme.title = L(Lab.UI.theme);
      const locale = Lab.lang === 'zh' ? 'zh_CN' : 'en';
      $('#phet-link').href = 'https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_' + locale + '.html';
      if (!Lab.topic && pending) document.title = L(pending) + ' · ' + L(Lab.UI.home);
      animate();
    }
    Lab.onLang(language);
    const quizHost = $('#steel-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    $('.feedback', quizHost).setAttribute('role', 'status');
    $('.explain', quizHost).id = 'quiz-explanation';
    $('.qnext', quizHost).setAttribute('aria-describedby', 'quiz-explanation');
    $('.qtext', quizHost).tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', quizHost).focus();
      if (event.target.closest('.qnext')) $('.qtext', quizHost).focus();
    });

    // Closed panels and fixed interface messages need clips too. Live readings use browser speech.
    const interfaceCopy = Object.entries(copy)
      .filter(([key]) => key !== 'spokenPosition' && key !== 'spokenMark')
      .map(([, value]) => value);
    const messages = [...interfaceCopy, ...Object.values(photoParts).map(part => part.text)];
    Lab.readAll(() => {
      const staticNodes = $$('.steel-hero [data-zh], .steel-hero [data-zh-html], main [data-zh], .mark-table th[scope="row"] > span:first-child');
      const staticCopy = staticNodes.flatMap(node => Lab.readUnits(node)?.parts || [node.textContent.trim()]);
      return [...new Set([...staticCopy, ...messages.map(L)])]
        .map(value => [value, Lab.lang]);
    });
    Lab.registerPool(() => {
      const lang = Lab.lang;
      const ui = Lab.UI;
      const feedbackClips = quiz.map(item => L(ui.wrong) + L(item.options[item.answer]));
      for (let i = 0; i <= quiz.length; i++) {
        if (i > 0) feedbackClips.push(Lab.fmt(ui.q, { n: i, t: quiz.length }));
        feedbackClips.push(Lab.fmt(ui.done, { s: i, t: quiz.length }));
      }
      feedbackClips.push(...[ui.right, ui.nextQ, ui.again].map(L));
      return feedbackClips.map(value => [value, lang]);
    });
  });
})();
