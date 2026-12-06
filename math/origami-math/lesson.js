(() => {
  'use strict';

  const $ = Lab.$;
  const $$ = Lab.$$;
  const L = Lab.L;
  // The lesson also works by direct link while the catalog schedules its release.
  if (!Lab.topic && Lab.subject) {
    const entry = Lab.subject.all.find(item => item.id === document.body.dataset.topic);
    const crumb = $('.lab-nav .crumb');
    if (entry && crumb) {
      Lab.topic = entry;
      const path = document.createElement('span');
      path.className = 't';
      const title = document.createElement('span');
      title.dataset.zh = entry.zh;
      title.textContent = entry.en;
      path.append('/ ', title);
      crumb.append(path);
      Lab.translate(path);
      document.title = L(entry) + ' · ' + L(Lab.UI.home);
    }
  }
  const texts = new Set();
  const words = (en, zh) => {
    const pair = { en, zh };
    texts.add(pair);
    return pair;
  };
  const localized = (id, pair) => {
    const node = $(id);
    const content = L(pair);
    if (node.dataset.origamiText !== content) {
      node.textContent = content;
      node.dataset.origamiText = content;
    }
  };
  const localizedTitle = (id, pair) => $(id).setAttribute('aria-label', L(pair));
  const lookup = values => values.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]).filter(([line]) => line);
  const dynamicTexts = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const deg = Math.PI / 180;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const ease = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const f = n => Number(n.toFixed(2));
  const points = list => list.map(p => p.slice(0, 2).map(f).join(',')).join(' ');
  const polygon = (list, attributes = '') => '<polygon points="' + points(list) + '" ' + attributes + '/>';
  const line = (a, b, cls, extra = '') =>
    '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) +
    '" class="' + cls + '" ' + extra + '/>';
  const circle = (p, r, cls, extra = '') =>
    '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + r + '" class="' + cls + '" ' + extra + '/>';
  const label = ([x, y], text, extra = '') =>
    '<text x="' + f(x) + '" y="' + f(y) + '" class="o-svg-text" ' + extra + '>' + text + '</text>';
  const vector = (angle, radius) => [Math.cos(angle) * radius, Math.sin(angle) * radius];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, n) => [a[0] * n, a[1] * n];
  const midpoint = (a, b) => mix(a, b, .5);
  const normalTo = (a, b) => {
    const delta = sub(b, a);
    return mul(delta, 1 / Math.hypot(...delta));
  };

  function motion(draw) {
    let frame = 0;
    return {
      cancel() { cancelAnimationFrame(frame); },
      run(duration, render, done = () => {}) {
        cancelAnimationFrame(frame);
        if (reduced.matches) {
          render(1);
          draw();
          done();
          return;
        }
        let start;
        const tick = now => {
          start ??= now;
          const progress = Math.min(1, (now - start) / duration);
          render(progress);
          draw();
          if (progress < 1) frame = requestAnimationFrame(tick);
          else done();
        };
        frame = requestAnimationFrame(tick);
      }
    };
  }

  // Split a sheet on its crease. Rotate each moving point about that crease in 3D.
  function hinge(normal, offset) {
    const distance = point => dot(normal, point) - offset;
    const clip = (face, side) => {
      const output = [];
      face.forEach((current, i) => {
        const previous = face[(i + face.length - 1) % face.length];
        const dc = side * distance(current);
        const dp = side * distance(previous);
        if ((dc >= 0) !== (dp >= 0)) output.push(mix(previous, current, dp / (dp - dc)));
        if (dc >= 0) output.push(current);
      });
      return output;
    };
    const rotate = (point, phase) => {
      const d = distance(point);
      const [x, y] = add(point, mul(normal, d * (Math.cos(phase) - 1)));
      return [x, y, Math.abs(d) * Math.sin(phase)];
    };
    const projectToCrease = p => sub(p, mul(normal, distance(p)));
    return { distance, clip, rotate, projectToCrease };
  }

  const foldCopy = {
    across: words('Yes! The dot lands across the crease, just as far away.', '猜对了！圆点翻到另一侧，到折痕的距离不变。'),
    guessCrease: words('Watch the dot cross the crease. Only points on the crease stay in place.', '看看圆点怎样翻到另一侧。折痕上的点才会留在原地。'),
    reflection: words('The dashed line acts like a mirror. This flip is called a reflection.', '虚线像一面镜子。这样的翻折叫作轴对称变换。'),
    move: words('Fold again to see the new reflection.', '再折一次，看看新的对称点。'),
    unfold: words('Unfold', '展开'),
    fold: words('Fold', '翻折'),
    circle: words('Slide the crease', '平移折痕'),
    diamond: words('Turn the crease', '旋转折痕'),
    equal: words('The dotted outline shows where the dot started. Matching marks show equal distances.', '空心圆是圆点的原位。相同的短线表示两段距离相等。'),
    near: words('The dot is close to the crease. Its reflection is close too.', '圆点靠近折痕。它翻折后的落点也靠近折痕。'),
    fixed: words('The dot sits on the crease. Watch it stay in place.', '圆点就在折痕上，翻折后还在原地。')
  };
  const fold = { angle: 0, offset: 0, phase: 0, folded: false, guess: '', moved: false, busy: false, started: false };
  const sheet = [[-97, -97], [97, -97], [97, 97], [-97, 97]];
  const paperDot = [51, -37];
  const foldSvg = $('#fold-view');
  const foldZoomX = .78, foldZoomY = .65;
  const foldProject = ([x, y, z = 0]) => [180 + foldZoomX * (x + .21 * y), 142 + foldZoomY * (.87 * y - .51 * z)];
  const foldMotion = motion(drawFold);

  function drawFold() {
    const normal = vector(fold.angle * deg, 1);
    const axis = [-normal[1], normal[0]];
    const base = mul(normal, fold.offset);
    const crease = hinge(normal, fold.offset);
    const heldSide = crease.distance(paperDot) < 0 ? 1 : -1;
    const moving = crease.clip(sheet, -heldSide);
    const still = crease.clip(sheet, heldSide);
    const endpoints = still.filter(p => Math.abs(crease.distance(p)) < .001);
    const start = foldProject(paperDot);
    const finish = foldProject(crease.rotate(paperDot, fold.phase));
    const endGrips = endpoints.map(p => dot(p, axis));
    const turn = clamp(Math.max(...endGrips) * .84, 42, 87);
    const turnCenter = foldProject(add(base, mul(axis, turn)));
    const shiftCenter = foldProject(base);
    const lifted = moving.map(p => crease.rotate(p, fold.phase));
    const shadow = lifted.map(([x, y, z]) => foldProject([x + z * .24 + 3, y + z * .12 + 5]));
    const flat = fold.phase > 3.125;
    let marks = '';
    if (flat && Math.abs(crease.distance(paperDot)) > 7) {
      const foot = crease.projectToCrease(paperDot);
      marks = line(start, finish, 'o-distance-halo', 'stroke-dasharray="3 5"') +
        line(start, finish, 'o-trace', 'stroke-dasharray="3 5"') + circle(start, 7, 'o-distance-ring');
      [midpoint(paperDot, foot), midpoint(crease.rotate(paperDot, Math.PI), foot)].forEach(p => {
        const a = foldProject(add(p, mul(axis, -4))), b = foldProject(add(p, mul(axis, 4)));
        marks += line(a, b, 'o-distance-halo') + line(a, b, 'o-trace');
      });
    }
    const showGrips = $('#crease-options').open && !fold.busy && !fold.folded;
    const original = sheet.map(foldProject);
    const creaseMark = endpoints.length >= 2
      ? line(foldProject(endpoints[0]), foldProject(endpoints[1]), 'o-crease-halo') +
        line(foldProject(endpoints[0]), foldProject(endpoints[1]), 'o-crease')
      : '';
    $('#fold-figure').innerHTML =
      (flat ? polygon(original, 'class="o-fold-outline"') :
        polygon(original.map(p => add(p, [4, 7])), 'class="o-shadow"')) +
      polygon(still.map(foldProject), 'class="o-sheet" fill="url(#paper-front)" style="fill:url(#paper-front)"') +
      polygon(shadow, 'class="o-shadow" opacity=".28"') +
      polygon(lifted.map(foldProject), 'class="o-sheet" style="fill:url(#' + (fold.phase > Math.PI / 2 ? 'paper-back' : 'paper-front') + ')"') +
      creaseMark +
      marks + circle(finish, 7.5, 'o-dot') + (showGrips
        ? circle(shiftCenter, 10, 'o-target') +
          polygon([[0, -10], [10, 0], [0, 10], [-10, 0]].map(p => add(turnCenter, p)), 'class="o-target"')
        : '');
    [[shiftCenter, '#shift-grip'], [turnCenter, '#turn-grip']].forEach(([[x, y], id]) => {
      const grip = $(id);
      grip.setAttribute('cx', x);
      grip.setAttribute('cy', y);
      grip.style.display = showGrips ? '' : 'none';
    });
  }

  const defaultFoldCaption = {
    en: $('#fold-caption').dataset.en || $('#fold-caption').textContent,
    zh: $('#fold-caption').dataset.zh
  };
  $('#fold-caption').removeAttribute('data-zh');
  const turnValue = angle => ({ en: angle + '°', zh: angle + '°' });
  const shiftValue = cm => ({ en: cm + ' cm', zh: cm + ' 厘米' });
  function showFoldText() {
    $('#fold-choices').hidden = fold.started;
    $('#fold-replay').hidden = !fold.started;
    $('#crease-options').hidden = !fold.started;
    $('#fold-toggle').setAttribute('aria-disabled', String(fold.busy));
    localized('#fold-toggle', fold.folded ? foldCopy.unfold : foldCopy.fold);
    const distance = Math.abs(dot(vector(fold.angle * deg, 1), paperDot) - fold.offset);
    const finalCaption = distance > 7 ? foldCopy.equal : distance < 1e-8 ? foldCopy.fixed : foldCopy.near;
    localized('#fold-caption', fold.folded && !fold.busy ? finalCaption : defaultFoldCaption);
    localized('#fold-note', fold.busy || !fold.guess ? null :
      fold.folded && !fold.moved ? combined(foldCopy[fold.guess], foldCopy.reflection) :
        !fold.folded && fold.moved ? foldCopy.move : foldCopy.reflection);
    const cm = f(fold.offset / 9.7);
    $('#crease-angle').value = fold.angle;
    $('#crease-shift').value = cm;
    localized('#crease-angle-value', turnValue(fold.angle));
    localized('#crease-shift-value', shiftValue(cm));
    $('#crease-angle').setAttribute('aria-valuetext', L(turnValue(fold.angle)));
    $('#crease-shift').setAttribute('aria-valuetext', L(shiftValue(cm)));
    for (const button of $$('#fold-choices button')) {
      const choice = button.dataset.guess === 'crease' ? 'guessCrease' : 'across';
      button.setAttribute('aria-pressed', String(choice === fold.guess));
    }
  }

  function animateFold(target) {
    const start = fold.phase;
    fold.folded = target;
    fold.busy = true;
    showFoldText();
    foldMotion.run(690, t => { fold.phase = lerp(start, target ? Math.PI : 0, ease(t)); }, () => {
      const moveFocus = $('#fold-choices').contains(document.activeElement);
      fold.busy = false;
      fold.started = true;
      showFoldText();
      drawFold();
      if (moveFocus) $('#fold-toggle').focus({ preventScroll: true });
    });
  }
  $('#fold-choices').addEventListener('click', event => {
    const button = event.target.closest('[data-guess]');
    if (!button || fold.busy) return;
    fold.guess = button.dataset.guess === 'crease' ? 'guessCrease' : 'across';
    animateFold(true);
  });
  $('#fold-toggle').addEventListener('click', () => {
    if (!fold.busy) animateFold(!fold.folded);
  });
  $('#fold-reset').addEventListener('click', () => {
    foldMotion.cancel();
    Object.assign(fold, { angle: 0, offset: 0, phase: 0, folded: false, guess: '', moved: false, busy: false, started: false });
    $('#crease-options').open = false;
    showFoldText();
    drawFold();
    $('#fold-choices button').focus();
  });
  $('#crease-options').addEventListener('toggle', () => {
    if ($('#crease-options').open && fold.folded && !fold.busy) animateFold(false);
    else drawFold();
  });

  function setCrease(angle, shift) {
    foldMotion.cancel();
    Object.assign(fold, { angle, offset: shift, phase: 0, folded: false, busy: false, moved: true });
    showFoldText();
    drawFold();
  }
  $('#crease-angle').addEventListener('input', event => setCrease(+event.target.value, fold.offset));
  $('#crease-shift').addEventListener('input', event => setCrease(fold.angle, +event.target.value * 9.7));

  let creaseDrag;
  for (const id of ['shift-grip', 'turn-grip']) {
    const grip = document.getElementById(id);
    grip.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      grip.setPointerCapture(event.pointerId);
      creaseDrag = { id, pointer: event.pointerId };
    });
    grip.addEventListener('pointermove', event => {
      if (creaseDrag?.pointer !== event.pointerId || creaseDrag.id !== id) return;
      const viewport = new DOMPoint(event.clientX, event.clientY).matrixTransform(foldSvg.getScreenCTM().inverse());
      const y = (viewport.y - 142) / (foldZoomY * .87);
      const p = [(viewport.x - 180) / foldZoomX - .21 * y, y];
      const normal = vector(fold.angle * deg, 1);
      if (id === 'shift-grip') {
        setCrease(fold.angle, Math.round(clamp(dot(p, normal) / 9.7, -4, 4) * 10) * .97);
      } else {
        const delta = sub(p, mul(normal, fold.offset));
        if (Math.hypot(...delta) < 15) return;
        const angle = Math.round(Math.atan2(delta[1], delta[0]) / deg - 90);
        setCrease(((angle + 540) % 360) - 180, fold.offset);
      }
    });
    grip.addEventListener('lostpointercapture', () => { creaseDrag = null; });
  }

  const challenge = {
    center: {
      guess: [words('At the crossing', '两条折痕的交点'), words('On an edge', '一条边上')],
      feedback: [words('Exactly. Two halfway lines meet at the center.', '猜对了！两条中线相交的地方就是中心。'),
        words('Each fold gives a halfway line. Their crossing is halfway in both directions.', '每一折都找出一条中线。交点在横竖两个方向上都居中。')],
      steps: [
        [words('Find the center', '找到正方形的中心'),
          words('Fold this square like a note. Where will the two creases mark its center?', '像折便笺一样把正方形纸对折两次。折痕会在哪里标出中心？'),
          words('Look at the four corners of the square.', '看看正方形的四个角。'),
          words('Fold left to right', '把左边折到右边')],
        [words('Left edge meets right edge', '左边和右边重合'),
          words('Open the sheet. The first crease is halfway across the square.', '把纸打开。第一道折痕平分正方形的宽度。'),
          words('The vertical crease is equally far from the two side edges.', '竖折痕到左右两边的距离相等。'),
          words('Fold bottom to top', '把下边折到上边')],
        [words('★ Center found', '★ 找到中心了'),
          words('The two halfway creases cross at the center. Each corner is equally far away.', '两条中线相交于中心。四个角到中心的距离相等。'),
          words('Unfold both times. The creases leave a cross.', '两次对折后都打开，折痕就会形成一个十字。')]
      ]
    },
    bisect: {
      guess: [words('Two equal angles', '两个角一样大'), words('One angle is bigger', '一个角比较大')],
      feedback: [
        words('Exactly! Matching the sides splits the corner into two equal angles.', '猜对了！让角的两边重合，就能把角分成两等份。'),
        words('Watch the two sides match. Each side tilts the same amount toward the crease.', '看，两边重合了。每条边转到折痕的角度都相同。')
      ],
      steps: [
        [words('Fold a corner in half', '把一个角对折'),
          words('Match the two sides of a paper pennant. What will the crease make?', '让纸小旗的两条边重合。折痕会把尖角分成什么样？'),
          words('Watch the two edges that meet at the tip.', '留意小旗尖端相交的两条边。')],
        [words('★ An angle bisector', '★ 角平分线'),
          words('An angle bisector splits an angle into two equal angles. Here, each is 35°.', '角平分线把一个角分成两个相等的角。这里每份都是 35°。'),
          words('The two arcs mark equal angles.', '两道弧线标出两个相等的角。')]
      ]
    },
    triangle: {
      guess: [words('All three sides', '三条边都相等'), words('Just two sides', '只有两条边相等')],
      feedback: [words('Exactly. The midline makes the third side match too.', '猜对了！中线让第三条边也一样长。'),
        words('You found the first match. The midline makes the other side match too.', '你找到了两条等长边。顶点落在中线上，第三条边也等长。')],
      steps: [
        [words('Can a square hide a triangle?', '正方形里藏着三角形吗？'),
          words('First, mark a line halfway across the square.', '先在正方形的中间折一道竖折痕。'),
          words('Match the left and right edges, then open the paper.', '左右两边对齐，然后把纸展开。'),
          words('Mark the middle', '折出中线')],
        [words('Keep one corner still', '固定一个角'),
          words('Fold A to the middle line while B stays put. How many sides will match?', '把 A 折到中线上，B 留在原地。会有几条边一样长？'),
          words('A will move. B will stay at the bottom corner.', 'A 会移动，B 留在右下角。'),
          words('Make the fold', '翻折')],
        [words('★ Three equal sides', '★ 三条边一样长'),
          words('An equilateral triangle has three equal sides. The fold gives BA = BP. The midline gives AP = BP.', '等边三角形的三条边一样长。翻折得到 BA = BP。由中线可知 AP = BP。'),
          words('Mark the new point P, then open the paper. Matching ticks mark equal sides.', '标出折过去得到的 P 点，再展开纸。三条边上的短线表示等长。')]
      ]
    },
    abe: {
      guess: [words('Both together', '能同时对齐'), words('One at a time', '一次只能对齐一个')],
      feedback: [words('Exactly. This crease can land both points at once.', '猜对了！一道折痕就能让两点同时对齐。'),
        words('Try this crease. It lands both dots on their target lines.', '试试这道折痕。两个点会同时落在各自的目标线上。')],
      steps: [
        [words('Split an angle three ways', '把角分成三等份'),
          words('Choose an angle. Then add two guide creases near the corner.', '选一个角。接着在纸角附近折出两条辅助线。'),
          words('The slanted ray and the bottom edge form the angle at B.', '斜线和底边在 B 点组成一个角。'),
          words('Add two guide creases', '折出两条辅助线')],
        [words('Two dots, two targets', '两个点，各有目标'),
          words('Can one fold put E on the slope and B on the lower guide?', '一道折痕能让 E 落在斜线上，同时让 B 落在下方的辅助线上吗？'),
          words('The two horizontal guide creases are evenly spaced above B.', 'B 点上方的两条水平折痕间距相等。'),
          words('Fold both dots into place', '同时对齐两点')],
        [words('Crease through the layers', '隔着几层纸再折一道'),
          words('With the flap still folded, crease along the lower guide through all layers.', '保持翻折，沿下方的辅助线把几层纸一起压出折痕。'),
          words('The circled dots show B and E on their two target lines.', '两个圆圈标出 B 和 E 各自的落点。'),
          words('Crease and open', '压出折痕并展开')],
        [words('Follow the new crease', '延长新折痕'),
          words('Open the sheet. Extend the new crease back to B.', '把纸打开，将新折痕延长到 B 点。'),
          words('The transferred crease reaches two thirds of the original angle.', '新折痕与底边的夹角是原来角的三分之二。'),
          words('Fold that smaller angle in half', '把这个较小的角对折')],
        [words('★ Three equal angles', '★ 三个角一样大'),
          words('Abe’s method works for any angle below 90°. The guide lines must fit the paper.', '阿部法适用于小于 90° 的角。辅助线的间距要选得合适。'),
          words('Compare the three angles at B.', '比较 B 点处的三个角。')]
      ]
    },
    cube: {
      guess: [words('Twice as long', '变成 2 倍'), words('A little longer', '只长一点')],
      feedback: [words('Doubling every edge would give eight times the volume. Try a smaller change.', '棱长翻倍，体积会变成 8 倍。试试增加少一点。'),
        words('Exactly. A small increase affects length, width, and height together.', '猜对了！长、宽、高一起增加一点，体积会大得多。')],
      steps: [
        [words('Double the cube', '把正方体的体积翻倍'),
          words('Imagine a cube-shaped gift box. How much longer makes room for twice as much?', '想象一个正方体礼盒。每条棱要加长多少，盒子才能装下两倍的东西？'),
          words('The dashed outline shows what happens if each edge doubles.', '虚线框显示棱长翻倍后的大小。'),
          words('Try Messer’s fold', '试试梅塞尔折法')],
        [words('Line up two points', '让两个点同时对齐'),
          words('The guides split the paper into thirds. Land P on the left and Q on the upper guide.', '辅助线把纸横向三等分。让 P 落到左边，让 Q 落到上方的辅助线上。'),
          words('P and Q both start on the right edge.', 'P 和 Q 的起点都在右边。'),
          words('Fold and compare', '翻折并比较')],
        [words('★ Twice the volume', '★ 体积翻倍了'),
          words('The longer piece is about 1.26 times the shorter. Use those lengths as cube edges.', '长线段约是短线段的 1.26 倍。把这两段长度分别当作正方体的棱长。'),
          words('The left edge holds both lengths. Compare the two colored segments.', '左边的两段彩色线段分别给出了两种棱长。')]
      ]
    }
  };
  const stepWord = (step, total) => ({ en: 'Step ' + step + ' of ' + total, zh: '第 ' + step + ' 步，共 ' + total + ' 步' });
  const construct = { kind: 'center', step: 0, phase: 1, guess: -1, angle: 60, playing: false };
  const constructMotion = motion(drawConstruction);
  const buildProject = ([x, y, z = 0]) => [70 + x + z * .08, 239 - y - z * .37];
  const buildSheet = [[0, 0], [200, 0], [200, 200], [0, 200]];
  const diagramLine = (a, b, cls = 'o-guide', extra) => line(buildProject(a), buildProject(b), cls, extra);
  const diagramPoint = (p, name, dx = 8, dy = -8, style = 'o-dot') =>
    circle(buildProject(p), 5.5, style) + label(add(buildProject(p), [dx, dy]), name);
  const cutRay = (angle, limit = 200) => vector(angle, limit / Math.max(Math.cos(angle), Math.sin(angle)));

  function foldDiagram(point, target, angle, paper = buildSheet) {
    const normal = normalTo(point, target);
    const crease = hinge(normal, dot(normal, midpoint(point, target)));
    const side = crease.distance(point) < 0 ? -1 : 1;
    const moving = crease.clip(paper, side);
    const stationary = crease.clip(paper, -side);
    const ends = moving.filter(p => Math.abs(crease.distance(p)) < .001);
    return polygon(stationary.map(buildProject), 'class="o-sheet"') +
      polygon(moving.map(p => buildProject(crease.rotate(p, angle))), 'class="o-sheet" style="fill:' +
        (angle < Math.PI / 2 ? 'var(--o-mint)' : 'var(--o-coral)') + '"') +
      (ends.length >= 2 ? diagramLine(ends[0], ends[1], 'o-crease-halo') +
        diagramLine(ends[0], ends[1], 'o-crease') : '');
  }
  function previewAngle(phase) {
    return phase < .64 ? Math.PI * ease(phase / .64) : Math.PI * (1 - ease((phase - .64) / .36));
  }
  function markEqual(a, b) {
    const middle = midpoint(a, b);
    const normal = normalTo(a, b);
    const cross = [-normal[1] * 6, normal[0] * 6];
    return diagramLine(sub(middle, cross), add(middle, cross), 'o-trace');
  }

  function centerDiagram(step, phase) {
    let art = '';
    if (step === 1 && phase < 1) art += foldDiagram([0, 0], [200, 0], previewAngle(phase));
    if (step === 2 && phase < 1) art += foldDiagram([0, 0], [0, 200], previewAngle(phase));
    if (step >= 1) art += diagramLine([100, 0], [100, 200], 'o-crease');
    if (step === 2 && phase >= .92) {
      art += diagramLine([0, 100], [200, 100], 'o-crease');
      [[0, 0], [0, 200], [200, 0], [200, 200]].forEach(p => {
        art += diagramLine(p, [100, 100]) + markEqual(p, [100, 100]);
      });
      art += circle(buildProject([100, 100]), 8, 'o-dot');
    }
    return art;
  }
  function bisectDiagram(step, phase) {
    const tip = [0, 0], a = [200, 0], b = vector(70 * deg, 200);
    const paper = [tip, a, b];
    let art = step && phase < 1 ? polygon(paper.map(buildProject), 'class="o-fold-outline"') :
      polygon(paper.map(p => add(buildProject(p), [4, 6])), 'class="o-shadow"') +
      polygon(paper.map(buildProject), 'class="o-sheet"');
    if (step && phase < 1) art += foldDiagram(a, b, previewAngle(phase), paper);
    if (step && phase >= .87) {
      art += diagramLine(tip, vector(35 * deg, 164), 'o-crease');
      for (let i = 0; i < 2; i++) {
        art += angleArc(35 * deg, i, 53, 0);
        art += label(buildProject(vector((i + .5) * 35 * deg, 97)), '35°', 'text-anchor="middle"');
      }
    }
    return art + circle(buildProject(tip), 6, 'o-dot');
  }
  function angleArc(slice, i, radius, spread) {
    const arc = Array.from({ length: 13 }, (_, j) => buildProject(vector((i + j / 12) * slice, radius + spread * i)));
    return '<polyline class="o-trace" points="' + points(arc) + '"/>';
  }
  function triangleDiagram(step, phase) {
    const a = [0, 0], b = [200, 0], p = [100, Math.sqrt(30000)];
    let art = '';
    if (step === 1 && phase < 1) art += foldDiagram(a, b, previewAngle(phase));
    if (step >= 1) art += diagramLine([100, 0], [100, 200], 'o-crease');
    if (step === 2) {
      if (phase < 1) {
        const rotation = previewAngle(phase);
        const normal = normalTo(a, p);
        art += foldDiagram(a, p, rotation);
        art += circle(buildProject(hinge(normal, dot(normal, b)).rotate(a, rotation)), 6, 'o-dot');
      }
      if (phase >= .85) {
        art += polygon([a, b, p].map(buildProject), 'class="o-sheet" style="fill:var(--o-mint)"');
        art += diagramPoint(p, 'P') + markEqual(a, b) + markEqual(a, p) + markEqual(b, p);
      }
    }
    return art + (step === 2 && phase < 1 ? '' : diagramPoint(a, 'A', -22, 2)) + diagramPoint(b, 'B', 9, 2);
  }
  function abeDiagram(step, phase, angle) {
    const b = [0, 0], e = [0, 100], g = [0, 50];
    const third = angle * deg / 3;
    const bp = [50 / Math.tan(third), 50];
    const normal = normalTo(b, bp);
    const offset = dot(normal, midpoint(b, bp));
    const crease = hinge(normal, offset);
    const ray = cutRay(angle * deg);
    let art = '';
    if (step === 2) art += foldDiagram(b, bp, Math.PI * ease(phase));
    if (step === 3 && phase < 1) art += foldDiagram(b, bp, Math.PI * (1 - ease(phase)));
    art += diagramLine(b, ray, 'o-trace');
    if (step >= 1) art += diagramLine(g, [200, 50], 'o-crease') + diagramLine(e, [200, 100], 'o-guide');
    if (step === 1) art += diagramPoint(e, 'E', -21, 4);
    if (step === 2) {
      art += diagramPoint(crease.rotate(b, Math.PI * ease(phase)), 'B′', 7, 17, 'o-target');
      art += diagramPoint(crease.rotate(e, Math.PI * ease(phase)), 'E′', 8, -6, 'o-target');
      if (phase > .9) {
        const crossing = [(offset - normal[1] * g[1]) / normal[0], g[1]];
        art += diagramLine(crossing, bp, 'o-trace', 'stroke-dasharray="3 5"');
      }
    }
    if (step > 3 || (step === 3 && phase >= .83)) {
      const twoThirds = cutRay(third * 2);
      art += diagramLine(b, twoThirds, 'o-trace', 'style="stroke:#277b6c"');
      if (step === 4) {
        const s = cutRay(third);
        if (phase < 1) art += foldDiagram([140, 0], vector(third * 2, 140), previewAngle(phase));
        if (phase >= .86) {
          art += diagramLine(b, s, 'o-trace', 'style="stroke:#277b6c"');
          for (let i = 0; i < 3; i++) art += angleArc(third, i, 52, 12);
        }
      }
    }
    return art + (step === 2 ? '' : diagramPoint(b, 'B', -22, 5));
  }

  function cubeShape(x, y, size, fill, dashed = false) {
    const a = [x, y], b = [x + size, y], c = [x + size, y - size], d = [x, y - size];
    const depth = [size * .41, size * -.32];
    return [[a, b, c, d], [b, add(b, depth), add(c, depth), c], [c, add(c, depth), add(d, depth), d]]
      .map((face, i) => polygon(face, dashed ? 'class="o-guide"' : 'class="o-sheet" style="fill:' + fill[i] + '"')).join('');
  }
  function cubeDiagram(step, phase) {
    const p = [200, 0], q = [200, 200 / 3];
    const pp = [0, 200 / (1 + Math.cbrt(2))];
    if (step === 0) {
      return cubeShape(108, 225, 130, [], true) +
        cubeShape(108, 225, 65, ['var(--o-mint)', 'var(--o-teal)', 'var(--o-paper)']);
    }
    const creaseNormal = normalTo(p, pp);
    const crease = hinge(creaseNormal, dot(creaseNormal, midpoint(p, pp)));
    const qp = crease.rotate(q, Math.PI).slice(0, 2);
    const rotation = previewAngle(phase);
    const moving = step === 2 && phase < 1;
    return (step === 2 && phase < 1 ? foldDiagram(p, pp, previewAngle(phase)) : '') +
      diagramLine([0, 200 / 3], [200, 200 / 3]) + diagramLine([0, 400 / 3], [200, 400 / 3], 'o-crease') +
      diagramPoint(moving ? crease.rotate(p, rotation) : p, 'P', 8, 3) +
      diagramPoint(moving ? crease.rotate(q, rotation) : q, 'Q', 8, -5) +
      (step === 2 && phase >= 1
        ? diagramLine([0, 0], pp, 'o-trace') + diagramLine(pp, [0, 200], 'o-trace', 'style="stroke:#287b6d"') +
          diagramPoint(pp, 'P′', -28, 3, 'o-target') + diagramPoint(qp, 'Q′', 8, -8, 'o-target') +
          label(buildProject([11, 175]), '≈ 1.26') + label(buildProject([11, 43]), '1')
        : '');
  }
  function drawConstruction() {
    const { kind, step, phase, angle } = construct;
    const art = { center: centerDiagram, bisect: bisectDiagram, triangle: triangleDiagram, abe: abeDiagram, cube: cubeDiagram };
    const moving = step > 0 && (kind === 'abe' && step === 2 ||
      phase < 1 && (kind === 'center' || kind === 'triangle' || step >= 2));
    const blank = kind === 'bisect' || (kind === 'cube' && step === 0) ? '' :
      moving ? polygon(buildSheet.map(buildProject), 'class="o-fold-outline"') :
        polygon(buildSheet.map(p => add(buildProject(p), [4, 6])), 'class="o-shadow"') +
        polygon(buildSheet.map(buildProject), 'class="o-sheet"');
    $('#construct-view').innerHTML = blank + art[kind](step, phase, angle);
  }
  const angleResult = a => ({
    en: a + '° gives three angles of ' + a / 3 + '°.',
    zh: a + '° 可以三等分成三个 ' + a / 3 + '° 的角。'
  });
  const constructionOutcome = words('1.26 × 1.26 × 1.26 is about 2.', '1.26 × 1.26 × 1.26 约等于 2。');
  const constructionWatch = words('Watch the paper move.', '看看纸面怎样移动。');
  const trisectionLimit = words('General angle trisection is beyond compass and unmarked straightedge. Some angles, like 45°, are exceptions.',
    '单靠尺规无法三等分任意角。有些角例外，比如 45°。');
  const cubeLimit = words('This exact edge ratio is beyond compass and unmarked straightedge.', '这个精确的棱长比无法用尺规作出。');

  function showConstruction() {
    const { kind, step, guess, angle, playing } = construct;
    const { steps, feedback } = challenge[kind];
    const [title, copy, caption, next] = steps[step];
    localized('#construct-title', playing ? steps[step - 1][0] : title);
    localized('#construct-copy', playing ? constructionWatch : copy);
    localized('#construct-caption', playing ? constructionWatch : caption);
    localized('#construct-progress', stepWord(step + 1, steps.length));
    $('#construct-back').hidden = step === 0 || playing;
    localized('#construct-next', next);
    $('#abe-options').hidden = kind !== 'abe' || step > 0;
    const guessStep = kind === 'triangle' || kind === 'abe' ? 1 : 0;
    const guessBox = $('#construct-guesses');
    guessBox.hidden = step !== guessStep || playing;
    $('#construct-next').hidden = !next || !guessBox.hidden || playing;
    $('#construct-reset').hidden = step === 0 || playing;
    if (!guessBox.hidden) {
      for (const [i, option] of challenge[kind].guess.entries()) {
        const button = guessBox.children[i];
        button.textContent = L(option);
        button.setAttribute('aria-pressed', String(i === guess));
      }
    }
    const final = step === steps.length - 1;
    const notes = !playing && guess >= 0 && (final || (kind === 'abe' && step === 2)) ? [feedback[guess]] : [];
    if (final && !playing && kind === 'abe') notes.push(angleResult(angle), trisectionLimit);
    if (final && !playing && kind === 'cube') notes.push(constructionOutcome, cubeLimit);
    $('#construct-note').hidden = !notes.length;
    localized('#construct-note', notes.length ? {
      en: notes.map(note => note.en).join(' '), zh: notes.map(note => note.zh).join('')
    } : null);
  }
  for (let i = 0; i < 2; i++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'o-btn';
    button.addEventListener('click', () => {
      construct.guess = i;
      advanceConstruction();
    });
    $('#construct-guesses').append(button);
  }
  function stepConstruction(step, animate = false) {
    constructMotion.cancel();
    construct.step = step;
    construct.phase = animate ? 0 : 1;
    construct.playing = animate;
    showConstruction();
    drawConstruction();
    if (animate) constructMotion.run(740, t => { construct.phase = t; }, () => {
      construct.playing = false;
      showConstruction();
    });
  }
  function advanceConstruction() {
    if (construct.playing) return;
    $('#construct-title').focus({ preventScroll: true });
    stepConstruction(construct.step + 1, true);
  }
  $('#construction-kind').addEventListener('change', event => {
    construct.kind = event.target.value;
    construct.guess = -1;
    stepConstruction(0);
  });
  $('#abe-angle').addEventListener('change', event => {
    construct.angle = +event.target.value;
    drawConstruction();
  });
  $('#construct-next').addEventListener('click', advanceConstruction);
  $('#construct-back').addEventListener('click', () => {
    $('#construct-title').focus({ preventScroll: true });
    stepConstruction(construct.step - 1);
  });
  $('#construct-reset').addEventListener('click', () => {
    $('#construct-title').focus({ preventScroll: true });
    construct.guess = -1;
    stepConstruction(0);
  });

  const rightAngles = [90, 90, 90, 90];
  const unevenAngles = [65, 95, 105, 95];
  const vertex = { pattern: 'right', mountains: [true, true, false, false], guess: '', checked: false, unlocked: false, phase: 0 };
  const vertexMotion = motion(drawVertex);
  const vertexWords = {
    mountain: words('Mountain', '山折'),
    valley: words('Valley', '谷折'),
    test: words('Test this pattern', '试着压平'),
    right: words('Your guess fits.', '你猜对了。'),
    reconsider: words('Watch what happens.', '看看折出来的结果。'),
    works: words('★ It folds flat. One fold type has two more creases than the other.', '★ 能压平！一种折法比另一种多两道折痕。'),
    count: words('Count again. One fold type needs exactly two more creases. Try switching one.', '再数一数。两种折法的数量要正好相差 2。试着改一道。'),
    angles: words('Add the angles in each matching pair. Both sums need to be 180°.', '把同色的两个角相加。两组的角度和都要等于 180°。'),
    both: words('Both checks fail. Switch one fold, then try four right angles.', '两项检查都没通过。先改一道折痕，再试试换成四个直角。'),
    flatCaption: words('Four slices stack into one quarter-circle. Open the paper to change a crease.', '四片纸叠成四分之一个圆。展开纸面后可以更改折痕。'),
    editCaption: words('Tap a numbered crease to flip it between mountain and valley.', '点一个编号，把那道折痕在山折和谷折之间切换。'),
    folding: words('Watch two folds stack the four slices.', '看看两次翻折怎样把四片纸叠起来。')
  };
  const vertexCaption = $('#vertex-caption');
  const vertexOpenCaption = words(vertexCaption.dataset.en || vertexCaption.textContent, vertexCaption.dataset.zh);
  vertexCaption.removeAttribute('data-zh');
  const vertexCount = m => ({
    en: m + (m === 1 ? ' mountain' : ' mountains') + ' · ' + (4 - m) + (m === 3 ? ' valley' : ' valleys'),
    zh: m + ' 道山折 · ' + (4 - m) + ' 道谷折'
  });
  const vertexSums = angles => {
    const a = angles[0] + angles[2], b = angles[1] + angles[3];
    return { en: angles[0] + '° + ' + angles[2] + '° = ' + a + '° · ' + angles[1] + '° + ' + angles[3] + '° = ' + b + '°',
      zh: angles[0] + '° ＋ ' + angles[2] + '° ＝ ' + a + '° · ' + angles[1] + '° ＋ ' + angles[3] + '° ＝ ' + b + '°' };
  };
  const rayTitle = (i, kind) => ({ en: 'Crease ' + (i + 1) + ', ' + kind.en, zh: '第 ' + (i + 1) + ' 道折痕，' + kind.zh });
  const vertexMessage = (good, result) => {
    const prefix = good ? vertexWords.right : vertexWords.reconsider;
    return { en: prefix.en + ' ' + result.en, zh: prefix.zh + result.zh };
  };
  const vertexLayout = () => {
    const angles = vertex.pattern === 'right' ? rightAngles : unevenAngles;
    const rays = [-90];
    for (const angle of angles) rays.push(rays.at(-1) + angle);
    return { angles, rays };
  };
  const rayButtons = vertex.mountains.map((_, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = i + 1;
    button.addEventListener('click', () => {
      vertex.mountains[i] = !vertex.mountains[i];
      cancelVertex();
      showVertex();
    });
    $('#ray-buttons').append(button);
    return button;
  });

  function vertexTest() {
    const { angles } = vertexLayout();
    const countOk = Math.abs(vertex.mountains.filter(Boolean).length - 2) === 1;
    const anglesOk = angles[0] + angles[2] === 180;
    return { countOk, anglesOk, canFold: countOk && anglesOk };
  }
  function drawVertex() {
    const { angles, rays } = vertexLayout();
    const center = [180, 140];
    const showAngles = $('#vertex-more').open || vertex.pattern === 'skew';
    let art = '';
    if (vertex.phase > 0 && vertexTest().canFold) {
      const m = vertex.mountains.filter(Boolean).length;
      const singleton = vertex.mountains.indexOf(m === 1);
      const sign = m === 1 ? -1 : 1;
      // Fold the semicircle with the lone crease, then fold both overlapping layers.
      const first = ease(clamp(vertex.phase * 2.05, 0, 1)) * Math.PI;
      const second = ease(clamp((vertex.phase - .51) / .49, 0, 1)) * Math.PI;
      const turn = (rays[singleton] - 90) * deg;
      const project = ([x, y, z]) => {
        const u = x * Math.cos(turn) - y * Math.sin(turn);
        const v = x * Math.sin(turn) + y * Math.cos(turn);
        return [180 + u, 140 + v - z * .42, z + v * .03];
      };
      const faces = [];
      for (let q = 0; q < 4; q++) {
        const arc = [[0, 0], ...Array.from({ length: 13 }, (_, i) => vector(q * Math.PI / 2 + i * Math.PI / 24, 103))];
        const face = arc.map(([x, y]) => {
          let z = 0;
          if (q < 2) {
            z = -sign * y * Math.sin(first);
            y *= Math.cos(first);
          }
          if (q === 1 || q === 2) {
            const oldX = x;
            x = x * Math.cos(second) - sign * z * Math.sin(second);
            z = oldX * sign * Math.sin(second) + z * Math.cos(second);
          }
          return project([x, y, z]);
        });
        faces.push({ face, depth: face.reduce((sum, p) => sum + p[2], 0) / face.length, q });
      }
      const colors = ['var(--o-mint)', 'var(--o-coral)', 'var(--o-paper)', 'var(--o-teal)'];
      faces.sort((a, b) => a.depth - b.depth).forEach(({ face, q }) => {
        art += polygon(face, 'class="o-sheet" style="fill:' + colors[q] + '"');
      });
      if (vertex.phase >= .99) {
        const end1 = project([95, 0, 0]), end2 = project([0, -95, 0]);
        art += line(center, end1, 'o-crease') + line(center, end2, 'o-crease');
        art += circle(center, 5.5, 'o-dot');
      }
    } else {
      art += circle(add(center, [4, 6]), 103, 'o-shadow') + circle(center, 103, 'o-sheet');
      for (let i = 0; i < 4; i++) {
        const from = rays[i] * deg, to = rays[i + 1] * deg;
        const end = add(center, vector(from, 102));
        const isMountain = vertex.mountains[i];
        if (vertex.checked && !vertexTest().anglesOk) {
          const sector = [center, ...Array.from({ length: 13 }, (_, j) => add(center, vector(lerp(from, to, j / 12), 100)))];
          art += polygon(sector, 'fill="' + (i % 2 ? 'var(--o-coral)' : 'var(--o-mint)') + '"');
        }
        art += line(center, end, '', isMountain ? 'stroke="#a53247" stroke-width="3.1"' :
          'stroke="#225d57" stroke-width="3.1" stroke-dasharray="5 5"');
        if (showAngles) {
          art += label(add(center, add(vector((from + to) / 2, 56), [0, 5])), angles[i] + '°', 'text-anchor="middle"');
        }
      }
      art += circle(center, 5.5, 'o-dot');
    }
    $('#vertex-view').innerHTML = art;
    rayButtons.forEach((button, i) => {
      const [x, y] = add(center, vector(rays[i] * deg, 105));
      button.style.left = x / 3.6 + '%';
      button.style.top = y / 2.8 + '%';
    });
  }
  function showVertex() {
    const { angles } = vertexLayout();
    const m = vertex.mountains.filter(Boolean).length;
    const { countOk, anglesOk, canFold } = vertexTest();
    $('#vertex-count').hidden = !vertex.unlocked;
    localized('#vertex-count', vertexCount(m));
    localized('#vertex-sums', vertexSums(angles));
    localized('#vertex-check', vertexWords.test);
    localized('#vertex-caption', vertex.phase >= 1 ? vertexWords.flatCaption :
      vertex.phase > 0 ? vertexWords.folding : vertex.unlocked ? vertexWords.editCaption : vertexOpenCaption);
    $('#ray-buttons').hidden = !vertex.unlocked || vertex.phase > 0;
    $('#vertex-open').hidden = vertex.phase === 0;
    $('#vertex-check').hidden = vertex.phase > 0;
    localized('#vertex-open', vertexOpen);
    $('#vertex-try').hidden = !vertex.unlocked;
    $('#vertex-guess').hidden = vertex.unlocked;
    $$('#vertex-guess button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.flat === vertex.guess)));
    $$('#vertex-patterns button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.pattern === vertex.pattern)));
    rayButtons.forEach((button, i) => {
      button.dataset.valley = String(!vertex.mountains[i]);
      button.textContent = (i + 1) + (vertex.mountains[i] ? ' ∧' : ' ∨');
      button.setAttribute('aria-label', L(rayTitle(i, vertex.mountains[i] ? vertexWords.mountain : vertexWords.valley)));
    });
    const result = canFold ? vertexWords.works : anglesOk ? vertexWords.count : countOk ? vertexWords.angles : vertexWords.both;
    const verdict = vertex.guess ? vertexMessage((vertex.guess === 'yes') === canFold, result) : result;
    localized('#vertex-note', vertex.checked && (!vertex.phase || vertex.phase >= 1) ? verdict : null);
    drawVertex();
  }
  function cancelVertex() {
    vertexMotion.cancel();
    vertex.checked = false;
    vertex.phase = 0;
    vertex.guess = '';
  }
  $('#vertex-guess').addEventListener('click', event => {
    const button = event.target.closest('[data-flat]');
    if (!button) return;
    cancelVertex();
    vertex.guess = button.dataset.flat;
    testVertex();
  });
  function testVertex() {
    const focused = document.activeElement;
    vertex.checked = true;
    vertex.unlocked = true;
    $('#vertex-more').hidden = false;
    const { canFold } = vertexTest();
    if (canFold) {
      vertex.phase = .001;
      vertexMotion.run(1100, t => { vertex.phase = Math.max(.001, t); }, showVertex);
    }
    showVertex();
    if ($('#vertex-guess').contains(focused) || focused === $('#vertex-check')) {
      (canFold ? $('#vertex-open') : $('#vertex-check')).focus({ preventScroll: true });
    }
  }
  $('#vertex-check').addEventListener('click', testVertex);
  $('#vertex-check').insertAdjacentHTML('afterend', '<button class="o-btn" type="button" id="vertex-open" hidden></button>');
  const vertexOpen = words('Open the sheet', '把纸展开');
  $('#vertex-open').addEventListener('click', () => {
    cancelVertex();
    showVertex();
    rayButtons[0].focus();
  });
  $('#vertex-reset').addEventListener('click', () => {
    cancelVertex();
    Object.assign(vertex, { pattern: 'right', mountains: [true, true, false, false], unlocked: false });
    $('#vertex-more').hidden = true;
    $('#vertex-more').open = false;
    showVertex();
    $('#vertex-guess button').focus();
  });
  $('#vertex-patterns').addEventListener('click', event => {
    const button = event.target.closest('[data-pattern]');
    if (!button) return;
    cancelVertex();
    vertex.pattern = button.dataset.pattern;
    showVertex();
  });
  $('#vertex-more').addEventListener('toggle', drawVertex);

  const landmarks = [
    { name: words('Book', '一本书'), size: words('2 cm', '2 厘米'), meters: .02 },
    { name: words('Tall building', '一座高楼'), size: words('100 m', '100 米'), meters: 100 },
    { name: words('Everest', '珠峰'), size: words('8.85 km', '8.85 千米'), meters: 8848.86 },
    { name: words('Moon', '月球'), size: words('384,400 km', '384,400 千米'), meters: 384400000 }
  ];
  const moon = { folds: 0, guess: 0, tested: false };
  const moonMotion = motion(() => paintMoon(moon.folds));
  const moonWords = {
    low: words('Past Everest! The stack still falls short of the Moon. Try 41 folds.', '超过珠峰了！离月球还很远。试试对折 41 次。'),
    small: words('Each fold doubles the stack. Try a bigger jump toward the Moon.', '每对折一次，厚度就翻倍。试试多折几次，一下子向月球靠近。'),
    almost: words('41 folds get you more than halfway. What can one extra fold do?', '对折 41 次已经走过一半多了。再折一次会怎样？'),
    exact: words('★ One more fold doubles the stack. 42 folds pass the Moon!', '★ 再折一次就翻倍。对折 42 次就超过地月平均距离了！'),
    high: words('The stack has passed the Moon. Slide back to find the first fold that reaches it.', '纸叠超过了月球。把滑块往回拖，找找第一次够到月球的位置。'),
    growing: words('Watch the stack climb.', '看看纸叠怎样长高。'),
    compare: words('Compare with 41 folds', '对比对折 41 次'),
    one: words('Try one more fold', '再对折一次')
  };
  const moonGuess = n => ({ en: n + ' folds', zh: '对折 ' + n + ' 次' });
  const measure = n => new Intl.NumberFormat('en-US', { maximumFractionDigits: n >= 10 ? 1 : 2 }).format(n);
  const thickness = n => {
    const m = .0001 * 2 ** n;
    const [value, en, zh] = m < .01 ? [m * 1000, 'mm', '毫米'] : m < 1 ? [m * 100, 'cm', '厘米'] :
      m < 1000 ? [m, 'm', '米'] : [m / 1000, 'km', '千米'];
    return { en: measure(value) + ' ' + en, zh: measure(value) + ' ' + zh };
  };
  const stackLabel = n => {
    const size = thickness(n);
    return { en: 'Thickness · ' + size.en, zh: '厚度 · ' + size.zh };
  };
  const guesses = [28, 42];
  for (const n of guesses) {
    const button = document.createElement('button');
    button.className = 'o-btn';
    button.type = 'button';
    button.dataset.folds = n;
    button.addEventListener('click', () => {
      moon.guess = n;
      testMoon(n);
    });
    $('#moon-guesses').append(button);
  }
  const landmarkNodes = landmarks.map(({ meters }) => {
    const entry = document.createElement('span');
    entry.append(document.createElement('b'), document.createElement('small'));
    $('#landmarks').append(entry);
    const mark = document.createElement('i');
    mark.className = 'o-log-mark';
    mark.style.left = (Math.log2(meters / .0001) / 45 * 100) + '%';
    mark.setAttribute('aria-hidden', 'true');
    $('#moon-scale .o-track').append(mark);
    return { entry, mark };
  });
  function drawMoon() {
    const { folds, guess, tested } = moon;
    $('#moon-controls').hidden = !guess;
    $('#moon-guesses').hidden = Boolean(guess);
    $('#fold-count').value = folds;
    $('#fold-count').setAttribute('aria-valuetext', L(combined(moonGuess(folds), stackLabel(folds))));
    localized('#fold-count-value', moonGuess(folds));
    localized('#moon-readout', stackLabel(folds));
    localized('#moon-step', folds === 41 ? moonWords.one : moonWords.compare);
    const result = folds < 27 ? moonWords.small : folds < 41 ? moonWords.low :
      folds === 41 ? moonWords.almost : folds === 42 ? moonWords.exact : moonWords.high;
    localized('#moon-note', tested ? result : guess ? moonWords.growing : null);
    $$('#moon-guesses button').forEach(button => {
      button.textContent = L(moonGuess(+button.dataset.folds));
      button.setAttribute('aria-pressed', String(+button.dataset.folds === guess));
    });
    paintMoon(folds);
  }
  function paintMoon(folds) {
    $('#moon-fill').style.transform = 'scaleX(' + folds / 45 + ')';
    $('.o-night').dataset.reached = String(folds >= 42);
    landmarkNodes.forEach(({ entry, mark }, i) => {
      const { name, size, meters } = landmarks[i];
      const reached = .0001 * 2 ** folds >= meters;
      entry.dataset.reached = mark.dataset.reached = String(reached);
      const title = (reached ? '✓ ' : '') + L(name);
      if (entry.firstElementChild.textContent !== title) entry.firstElementChild.textContent = title;
      if (entry.lastElementChild.textContent !== L(size)) entry.lastElementChild.textContent = L(size);
    });
    const height = 8 + 108 * folds / 45;
    let art = polygon([[103, 170], [177, 170], [198, 160 - height], [124, 160 - height]],
      'fill="#043543" opacity=".53"');
    art += polygon([[90, 167], [157, 167], [157, 167 - height], [90, 167 - height]], 'fill="#cae6dc"');
    art += polygon([[157, 167], [175, 158], [175, 158 - height], [157, 167 - height]], 'fill="#6cb6a6"');
    art += polygon([[90, 167 - height], [157, 167 - height], [175, 158 - height], [108, 158 - height]], 'fill="#f9ebc1"');
    const layersShown = Math.min(14, 2 ** folds);
    for (let i = 1; i < layersShown; i++) {
      const level = 167 - i * height / layersShown;
      art += line([90, level], [157, level], '', 'stroke="#5a9d91" stroke-width="1"');
    }
    $('#stack-illustration').innerHTML = art;
  }
  function setMoon(n) {
    moonMotion.cancel();
    moon.folds = clamp(n, 0, 45);
    moon.tested = true;
    drawMoon();
  }
  function testMoon(target) {
    const start = moon.folds;
    const moveFocus = $('#moon-guesses').contains(document.activeElement);
    moon.tested = false;
    drawMoon();
    if (moveFocus) $('#moon-step').focus({ preventScroll: true });
    moonMotion.run(620, t => { moon.folds = Math.round(lerp(start, target, ease(t))); }, () => setMoon(target));
  }
  $('#fold-count').addEventListener('input', event => setMoon(+event.target.value));
  $('#moon-step').addEventListener('click', () => testMoon(moon.folds === 41 ? 42 : 41));
  $('#moon-reset').addEventListener('click', () => {
    moonMotion.cancel();
    Object.assign(moon, { folds: 0, guess: 0, tested: false });
    $('#moon-more').open = false;
    drawMoon();
    $('#moon-guesses button').focus();
  });

  const miura = { open: 12, guess: '', tried: false, moving: false };
  const miuraMotion = motion(drawMiura);
  const miuraWords = {
    open: words('Open the sheet', '展开纸面'),
    close: words('Pack it up', '收拢纸面'),
    test: words('Pull to test your guess.', '拉一拉，检验你的猜想。'),
    yes: words('★ Both grew! That’s the Miura fold. Linked panels turn together.', '★ 两个方向都变长了！这就是三浦折叠。相连的纸面会一起转动。'),
    no: words('Look at the depth too. In a Miura fold, linked panels grow wider and deeper together.',
      '再看看前后长度。三浦折叠展开时，相连的纸面让两个方向同时变长。'),
    preview: words('The Miura fold moves in both directions. Pull farther to compare the two measurements.', '三浦折叠会在两个方向同时展开。再拉开一点，比较两个方向的变化。')
  };
  const miuraGrid = { columns: 6, rows: 5, a: 39, b: 27, cos: Math.cos(68 * deg) };
  const miuraDimensions = (width, depth) => ({ en: 'Width ' + width + '% · depth ' + depth + '%',
    zh: '宽度 ' + width + '% · 前后长度 ' + depth + '%' });
  const percent = n => ({ en: n + '%', zh: n + '%' });
  const miuraGeometry = open => {
    const { a, b, cos, rows, columns } = miuraGrid;
    // The two panel edges keep their lengths and dot product throughout the motion.
    // Adjacent rows reverse the shear, and adjacent columns reverse the rise.
    const by = b * Math.sqrt(1 - cos ** 2) * (.075 + .925 * open / 100);
    const bx = Math.sqrt(b ** 2 - by ** 2);
    const ax = a * b * cos / bx;
    const az = Math.sqrt(Math.max(0, a ** 2 - ax ** 2));
    return { ax, az, bx, by, width: ax * columns + bx, depth: by * rows };
  };
  const fullyOpen = miuraGeometry(100);
  const miuraSizes = open => {
    const { width, depth } = miuraGeometry(open);
    return miuraDimensions(Math.round(100 * width / fullyOpen.width), Math.round(100 * depth / fullyOpen.depth + 1e-9));
  };
  function drawMiura() {
    const { ax, az, bx, by, width, depth } = miuraGeometry(miura.open);
    const { columns, rows } = miuraGrid;
    const project = ([x, y, z]) => [180 + x + y * .29, 157 + y * .68 - z * .72];
    const node = (i, j) => [i * ax + (j % 2) * bx - width / 2, j * by - depth / 2, (i % 2) * az];
    const bounds = [[-width / 2, -depth / 2, 0], [width / 2, -depth / 2, 0], [width / 2, depth / 2, 0], [-width / 2, depth / 2, 0]];
    const faces = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        const vertices = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)];
        const depthOrder = vertices.reduce((sum, [, y, z]) => sum + .72 * y + .68 * z, 0) / 4;
        faces.push({ vertices, depthOrder, i, j });
      }
    }
    const fullBounds = bounds.map(([x, y]) => project([x * fullyOpen.width / width, y * fullyOpen.depth / depth, 0]));
    let art = polygon(fullBounds, 'fill="none" stroke="var(--o-grid)" stroke-width="2" stroke-dasharray="5 4"');
    art += polygon(bounds.map(p => add(project(p), [4, 8])), 'class="o-shadow"');
    const colors = ['#bedbc9', '#64a89a', '#fff1c8', '#e8ac8c'];
    faces.sort((a, b) => a.depthOrder - b.depthOrder).forEach(({ vertices, i, j }) => {
      const color = colors[(i % 2) + (j % 2) * 2];
      art += polygon(vertices.map(project), 'class="o-sheet" style="fill:' + color + '"');
    });
    const left = project(bounds[3]), right = project(bounds[2]);
    const far = project(bounds[1]), near = project(bounds[2]);
    art += line(add(left, [0, 15]), add(right, [0, 15]), '', 'stroke="var(--o-selected)" stroke-width="1.7" stroke-dasharray="2 3"');
    art += line(add(far, [14, 0]), add(near, [14, 0]), '', 'stroke="var(--o-selected)" stroke-width="1.7" stroke-dasharray="2 3"');
    [add(left, [0, 15]), add(right, [0, 15]), add(far, [14, 0]), add(near, [14, 0])].forEach(p => {
      art += circle(p, 2.5, '', 'fill="var(--o-selected)"');
    });
    $('#miura-view').innerHTML = art;
    $('#miura-range').value = miura.open;
    localized('#miura-value', percent(miura.open));
    localized('#miura-dimensions', miuraSizes(miura.open));
  }
  function showMiura() {
    const { open, guess, tried } = miura;
    $('#miura-guess').hidden = Boolean(guess);
    $('#miura-controls').hidden = !guess;
    $('#miura-toggle').setAttribute('aria-disabled', String(miura.moving));
    localized('#miura-toggle', open >= 60 ? miuraWords.close : miuraWords.open);
    localized('#miura-note', tried ? guess === 'both' ? miuraWords.yes : guess === 'one' ? miuraWords.no : miuraWords.preview : miuraWords.test);
    $$('#miura-guess button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.miura === guess)));
  }
  $('#miura-guess').addEventListener('click', event => {
    const button = event.target.closest('[data-miura]');
    if (!button) return;
    miura.guess = button.dataset.miura;
    animateMiura(100);
    if (document.activeElement === document.body || document.activeElement === button) {
      $('#miura-toggle').focus({ preventScroll: true });
    }
  });
  function setMiura(value) {
    miuraMotion.cancel();
    miura.moving = false;
    miura.open = Math.round(clamp(value, 0, 100));
    miura.tried = miura.open >= 45 || miura.tried;
    drawMiura();
    showMiura();
  }
  $('#miura-range').addEventListener('input', event => setMiura(+event.target.value));
  function animateMiura(end) {
    const start = miura.open;
    miura.moving = true;
    showMiura();
    miuraMotion.run(790, t => { miura.open = Math.round(lerp(start, end, ease(t))); }, () => {
      miura.moving = false;
      miura.tried = end === 100 || miura.tried;
      showMiura();
    });
  }
  $('#miura-toggle').addEventListener('click', () => {
    if (!miura.moving) animateMiura(miura.open < 60 ? 100 : 0);
  });
  $('#miura-reset').addEventListener('click', () => {
    Object.assign(miura, { open: 12, guess: '', tried: false });
    $('#miura-more').open = false;
    setMiura(12);
    $('#miura-guess button').focus();
  });
  let pull;
  const miuraStage = $('.o-miura-stage');
  miuraStage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    miuraStage.setPointerCapture(event.pointerId);
    pull = { pointer: event.pointerId, x: event.clientX, open: miura.open };
  });
  miuraStage.addEventListener('pointermove', event => {
    if (pull?.pointer !== event.pointerId || Math.abs(event.clientX - pull.x) < 2) return;
    if (!miura.guess) miura.guess = 'drag';
    setMiura(pull.open + (event.clientX - pull.x) * 180 / miuraStage.clientWidth);
  });
  miuraStage.addEventListener('lostpointercapture', () => { pull = null; });

  const quiz = [
    {
      q: words('A dot starts 2 cm from a crease. How far away does it land?', '一个点到折痕的距离是 2 厘米。完全翻折后，它到折痕的距离是多少？'),
      options: [words('2 cm', '2 厘米'), words('4 cm', '4 厘米'), words('0 cm', '0 厘米')],
      answer: 0,
      explain: words('The crease acts like a mirror. The dot moves across it and keeps the same distance.', '折痕像一面镜子。点翻到另一侧，到折痕的距离不变。')
    },
    {
      q: words('What do two perpendicular half-folds mark on a square?', '把正方形横竖各对折一次，两条折痕的交点在哪里？'),
      options: [words('A corner', '一个角上'), words('The center', '中心'), words('The middle of an edge', '一条边的中点')],
      answer: 1,
      explain: words('The creases meet halfway across and halfway up the square.', '交点到左右两边等距，到上下两边也等距。')
    },
    {
      q: words('A fold keeps B fixed and moves A to P. The length BA is 10 cm. How long is BP?',
        '翻折时 B 不动，A 落到 P。已知 BA 长 10 厘米，BP 有多长？'),
      options: [words('5 cm', '5 厘米'), words('20 cm', '20 厘米'), words('10 cm', '10 厘米')],
      answer: 2,
      explain: words('A reflection preserves lengths. AB and PB have the same length.', '轴对称变换保持线段的长度。AB 和 PB 等长。')
    },
    {
      q: words('Four creases meet at a point. Which count passes Maekawa’s rule?', '四道折痕交于一点。哪组数量符合前川定理？'),
      options: [words('Three mountains and one valley', '三道山折、一道谷折'),
        words('Two mountains and two valleys', '两道山折、两道谷折'), words('Four mountains and zero valleys', '四道山折、零道谷折')],
      answer: 0,
      explain: words('The counts differ by exactly two. One mountain and three valleys also pass this test.', '山折和谷折的数量正好相差 2。一道山折、三道谷折也符合这条规则。')
    },
    {
      q: words('The angles around a point are 65°, 95°, 105°, and 95°. Why do they fail Kawasaki’s rule?',
        '绕一点的四个角依次为 65°、95°、105°、95°。为什么不符合川崎定理？'),
      options: [words('The four angles exceed 360°', '四个角的和大于 360°'),
        words('The alternating sums are 170° and 190°', '相间的两组角分别加得 170° 和 190°'),
        words('All four angles have to be right angles', '四个角必须都是直角')],
      answer: 1,
      explain: words('Add the first and third angles, then the second and fourth. Both groups must reach 180°.',
        '第一角和第三角相加，第二角和第四角相加。两组的和都要是 180°。')
    },
    {
      q: words('What does the special fold in Abe’s method do?', '阿部法里，关键的一折做到了什么？'),
      options: [words('It doubles the starting angle', '把原来的角变为两倍'),
        words('It lines up two points with two target lines at once', '让两个点同时落到各自的目标线上'),
        words('It makes the lower guide disappear', '让下方辅助线消失')],
      answer: 1,
      explain: words('The same crease moves B to the lower guide and E to the slanted ray.', '同一道折痕让 B 落到下方辅助线上，同时让 E 落到斜线上。')
    },
    {
      q: words('The Moon model starts at 0.1 mm. Which fold first beats the average Earth–Moon distance?',
        '从 0.1 毫米厚的纸开始。第几次对折后，纸叠第一次超过地月平均距离？'),
      options: [words('The 21st fold', '第 21 次'), words('The 41st fold', '第 41 次'), words('The 42nd fold', '第 42 次')],
      answer: 2,
      explain: words('Fold 41 gives about 220,000 km. One more fold doubles it to about 440,000 km.',
        '对折 41 次约为 22 万千米。再折一次翻倍，约为 44 万千米。')
    },
    {
      q: words('Why are linked folds handy for a spacecraft’s solar array?', '为什么相连的折痕对航天器的太阳能板有用？'),
      options: [words('They help it pack small and open wide', '方便收小，也能展开成大面积'),
        words('They make the solar cells lighter', '让每片太阳能电池变轻'), words('They make every panel thicker', '让每块板变厚')],
      answer: 0,
      explain: words('Linked panels open together. A compact package can become a large surface that collects sunlight.',
        '相连的板会一起展开。收拢时占地小，展开后能用更大的面积收集阳光。')
    }
  ];

  // Register every state that can sit behind a tab, closed panel, or later step.
  const plain = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent.trim();
  };
  const staticTexts = $$('.lab-nav [data-zh], .origami-hero [data-zh], .origami-hero [data-zh-html], main [data-zh]').map(node => ({
    en: plain(node.dataset.enHtml ?? node.dataset.en ?? node.innerHTML),
    zh: plain(node.dataset.zhHtml ?? node.dataset.zh)
  }));
  const combined = (...parts) => ({ en: parts.map(part => part.en).join(' '), zh: parts.map(part => part.zh).join('') });
  const ariaRelated = words('Related lessons', '相关课程');
  dynamicTexts.push(defaultFoldCaption, combined(foldCopy.across, foldCopy.reflection), combined(foldCopy.guessCrease, foldCopy.reflection));
  dynamicTexts.push({ en: 'EN', zh: 'EN' }, { en: '中文', zh: '中文' }, { zh: '拼' });
  for (const [kind, { steps, feedback }] of Object.entries(challenge)) {
    steps.forEach((_, i) => dynamicTexts.push(stepWord(i + 1, steps.length)));
    if (kind === 'cube') feedback.forEach(note => dynamicTexts.push(combined(note, constructionOutcome, cubeLimit)));
  }
  for (const angle of [45, 60, 75]) {
    dynamicTexts.push(combined(angleResult(angle), trisectionLimit));
    for (const note of challenge.abe.feedback) dynamicTexts.push(combined(note, angleResult(angle), trisectionLimit));
  }
  for (let angle = -180; angle <= 180; angle++) dynamicTexts.push(turnValue(angle));
  for (let i = -40; i <= 40; i++) dynamicTexts.push(shiftValue(i / 10));
  for (const symbol of ['A', 'B', 'E', 'P', 'Q', 'B′', 'E′', 'P′', 'Q′', '≈ 1.26', '1', '35°']) {
    dynamicTexts.push({ en: symbol, zh: symbol });
  }
  for (const { name } of landmarks) dynamicTexts.push({ en: '✓ ' + name.en, zh: '✓ ' + name.zh });
  for (let i = 0; i <= 4; i++) dynamicTexts.push(vertexCount(i));
  for (const angles of [rightAngles, unevenAngles]) dynamicTexts.push(vertexSums(angles));
  for (const kind of [vertexWords.mountain, vertexWords.valley]) {
    for (let i = 0; i < 4; i++) dynamicTexts.push(rayTitle(i, kind));
  }
  for (const result of [vertexWords.works, vertexWords.count, vertexWords.angles, vertexWords.both]) {
    dynamicTexts.push(vertexMessage(true, result), vertexMessage(false, result));
  }
  for (let i = 0; i <= 45; i++) dynamicTexts.push(moonGuess(i), stackLabel(i));
  for (let i = 0; i <= 100; i++) dynamicTexts.push(miuraSizes(i), percent(i));
  const quizUI = Lab.UI;
  const fill = (pair, values) => Object.fromEntries(['en', 'zh'].map(lang => [
    lang, pair[lang].replace(/\{(\w+)\}/g, (_, key) => values[key])
  ]));
  dynamicTexts.push(quizUI.right, quizUI.nextQ, quizUI.again);
  for (let i = 0; i < quiz.length; i++) dynamicTexts.push(fill(quizUI.q, { n: i + 1, t: quiz.length }));
  for (let i = 0; i <= quiz.length; i++) dynamicTexts.push(fill(quizUI.done, { s: i, t: quiz.length }));
  for (const { answer, options } of quiz) {
    dynamicTexts.push({
      en: quizUI.wrong.en + options[answer].en,
      zh: quizUI.wrong.zh + options[answer].zh
    });
  }

  const unique = rows => [...new Map(rows.map(row => [row[1] + '|' + row[0], row])).values()];
  Lab.readAll(() => unique(lookup([...texts, ...staticTexts, ...dynamicTexts])));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(lookup(quiz.flatMap(({ q, options, explain }) => [q, ...options, explain])));
  }
  const quizBox = $('#quiz');
  Lab.quiz(quizBox, quiz, { count: quiz.length });
  $('.qtext', quizBox).tabIndex = -1;
  $('.feedback', quizBox).setAttribute('role', 'status');
  quizBox.addEventListener('click', event => {
    if (event.target.matches('.opt')) $('.qnext', quizBox).focus({ preventScroll: true });
    if (event.target.matches('.qnext')) $('.qtext', quizBox).focus();
  });

  const activityVoice = words('Read this activity aloud', '朗读这个活动');
  const activityStop = words('Stop reading this activity', '停止朗读这个活动');
  let reading = null;
  function readingButton(button, isReading) {
    const title = L(isReading ? activityStop : activityVoice);
    button.textContent = isReading ? '■' : '🔊';
    button.setAttribute('aria-label', title);
    button.title = title;
  }
  function stopReading() {
    if (!reading) return;
    readingButton(reading, false);
    reading = null;
    Lab.stopSpeech();
  }
  for (const stage of $$('.o-section .o-stage, .o-field, .o-ending')) {
    const section = stage.closest('.o-section');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'o-say';
    button.setAttribute('data-noread', '');
    stage.append(button);
    button.addEventListener('click', () => {
      const same = reading === button;
      stopReading();
      if (same) return;
      const selector = 'h2,h3,figcaption,p:not(.o-legend,.o-credit),.o-credit :is(span,a),.o-legend>span>span,summary,.o-btn,output,label>span,select,.o-landmarks b,.o-landmarks small,.o-ray-buttons button,.o-svg-text,.qtext,.qtext small,.opt,.feedback,.explain,.qnext,.o-links a,.o-sources a';
      const lines = $$(selector, section).filter(node => node.getClientRects().length).flatMap(node => {
        if (node.matches('select')) {
          const selected = Array.from(node.options).find(option => option.value === node.value);
          return [selected?.textContent || ''];
        }
        if (node.matches('.o-ray-buttons button')) return [node.getAttribute('aria-label')];
        const read = Lab.readUnits(node);
        if (read?.parts.length) return read.parts;
        const copy = node.cloneNode(true);
        $$('rt,rp,[aria-hidden="true"]', copy).forEach(el => el.remove());
        return [copy.textContent.replace(/^\s*[★✓]\s*/, '').trim()];
      }).filter(Boolean);
      reading = button;
      readingButton(button, true);
      let index = 0;
      const next = ok => {
        if (reading !== button) return;
        if (!ok || index >= lines.length) {
          reading = null;
          readingButton(button, false);
          return;
        }
        Lab.speak(lines[index++], { inner: true, onend: next });
      };
      next(true);
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') stopReading();
  });
  const photoDescriptions = [
    words('A partly opened Miura fold with rows of zigzag creases.', '一张半展开的三浦折纸，上面有成排的锯齿形折痕。'),
    words('Webb’s crinkled silver sunshield spread out during a test on Earth.', '在地面测试中展开的韦布望远镜银色遮阳板，表面有许多褶皱。')
  ];
  Lab.onLang(() => {
    stopReading();
    $$('.o-say').forEach(button => readingButton(button, false));
    localizedTitle('#related', ariaRelated);
    localizedTitle('#shift-grip', foldCopy.circle);
    localizedTitle('#turn-grip', foldCopy.diamond);
    $$('#field img').forEach((img, i) => { img.alt = L(photoDescriptions[i]); });
    showFoldText();
    drawFold();
    showConstruction();
    drawConstruction();
    showVertex();
    drawMoon();
    showMiura();
    drawMiura();
  });
})();
