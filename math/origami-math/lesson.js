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
    const content = pair ? L(pair) : '';
    if (node.dataset.origamiText !== content) {
      node.textContent = content;
      node.dataset.origamiText = content;
      if (Lab.lang === 'zh' && node instanceof HTMLElement &&
          !node.matches('output') && $('.lab-py')?.getAttribute('aria-pressed') === 'true') {
        window.LabPinyin?.annotate(node);
      }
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
    unfold: words('Unfold', '展开'),
    fold: words('Fold', '翻折'),
    circle: words('Slide the crease', '平移折痕'),
    diamond: words('Turn the crease', '旋转折痕')
  };
  const fold = { angle: 0, offset: 0, phase: Math.PI, target: Math.PI };
  const sheet = [[-97, -97], [97, -97], [97, 97], [-97, 97]];
  const paperDot = [48.5, -37];
  const foldSvg = $('#fold-view');
  const foldZoomX = .78, foldZoomY = .65;
  const foldProject = ([x, y, z = 0]) => [180 + foldZoomX * (x + .21 * y), 142 + foldZoomY * (.87 * y - .51 * z)];
  const foldMotion = motion(() => { drawFold(); showFlapAngle(); });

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
      const corner = [add(foot, mul(axis, 8)), add(add(foot, mul(axis, 8)), mul(normal, 8)), add(foot, mul(normal, 8))];
      marks = line(start, finish, 'o-distance-halo', 'stroke-dasharray="3 5"') +
        line(start, finish, 'o-trace', 'stroke-dasharray="3 5"') +
        '<polyline class="o-trace" points="' + points(corner.map(foldProject)) + '"/>';
      [midpoint(paperDot, foot), midpoint(crease.rotate(paperDot, Math.PI), foot)].forEach(p => {
        const a = foldProject(add(p, mul(axis, -4))), b = foldProject(add(p, mul(axis, 4)));
        marks += line(a, b, 'o-distance-halo') + line(a, b, 'o-trace');
      });
    }
    if (Math.hypot(...sub(start, finish)) > 24) {
      const direction = start[0] > finish[0] ? 1 : -1;
      marks += circle(start, 7, 'o-distance-ring') +
        label(add(start, [13 * direction, -10]), 'A', direction < 0 ? 'text-anchor="end"' : '') +
        label(add(finish, [-13 * direction, -10]), flat ? 'A′' : 'A', direction > 0 ? 'text-anchor="end"' : '');
    } else {
      marks += label(add(finish, [10, -10]), flat ? 'A′' : 'A');
    }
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
      marks + circle(finish, 7.5, 'o-dot') + circle(shiftCenter, 10, 'o-target') +
      polygon([[0, -10], [10, 0], [0, 10], [-10, 0]].map(p => add(turnCenter, p)), 'class="o-target"');
    [[shiftCenter, '#shift-grip'], [turnCenter, '#turn-grip']].forEach(([[x, y], id]) => {
      const grip = $(id);
      grip.setAttribute('cx', x);
      grip.setAttribute('cy', y);
    });
  }

  const turnValue = angle => ({ en: angle + '°', zh: angle + '°' });
  const shiftValue = cm => ({ en: cm + ' cm', zh: cm + ' 厘米' });
  function showFoldText() {
    localized('#fold-toggle', fold.target >= Math.PI / 2 ? foldCopy.unfold : foldCopy.fold);
    const cm = f(fold.offset / 9.7);
    $('#crease-angle').value = fold.angle;
    $('#crease-shift').value = cm;
    localized('#crease-angle-value', turnValue(fold.angle));
    localized('#crease-shift-value', shiftValue(cm));
    $('#crease-angle').setAttribute('aria-valuetext', L(turnValue(fold.angle)));
    $('#crease-shift').setAttribute('aria-valuetext', L(shiftValue(cm)));
    showFlapAngle();
  }

  function showFlapAngle() {
    const angle = Math.round(fold.phase / deg);
    $('#fold-phase').value = angle;
    localized('#fold-phase-value', turnValue(angle));
    $('#fold-phase').setAttribute('aria-valuetext', L(turnValue(angle)));
  }

  $('#fold-toggle').addEventListener('click', () => {
    const start = fold.phase;
    fold.target = fold.target >= Math.PI / 2 ? 0 : Math.PI;
    showFoldText();
    foldMotion.run(690, t => { fold.phase = lerp(start, fold.target, ease(t)); });
  });
  $('#fold-phase').addEventListener('input', event => {
    foldMotion.cancel();
    fold.phase = fold.target = +event.target.value * deg;
    showFoldText();
    drawFold();
  });
  $('#fold-reset').addEventListener('click', () => {
    foldMotion.cancel();
    Object.assign(fold, { angle: 0, offset: 0, phase: Math.PI, target: Math.PI });
    showFoldText();
    drawFold();
  });

  function setCrease(angle, shift) {
    fold.angle = angle;
    fold.offset = shift;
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
      steps: [
        [words('Find the center', '找到正方形的中心'),
          words('Fold the left edge to the right edge. Then fold the bottom edge to the top.', '先把左边折到右边，再把下边折到上边。'),
          words('Match opposite edges. The first crease will run straight down the middle.', '让两条对边重合。第一道折痕会穿过纸面的正中。'),
          words('Fold left to right', '把左边折到右边')],
        [words('Left edge meets right edge', '左边和右边重合'),
          words('Open the sheet. The first crease is halfway across the square.', '把纸打开。第一道折痕平分正方形的宽度。'),
          words('The vertical crease is equally far from the two side edges.', '竖折痕到左右两边的距离相等。'),
          words('Fold bottom to top', '把下边折到上边')],
        [words('★ Center found', '★ 找到中心了'),
          words('The two creases cross at O, the center. Every corner is the same distance from O.', '两道折痕相交于中心 O。四个角到 O 的距离都相等。'),
          words('Unfold both times. The creases leave a cross.', '两次对折后都打开，折痕就会形成一个十字。')]
      ]
    },
    bisect: {
      steps: [
        [words('Fold a corner in half', '把一个角对折'),
          words('Match the two sides of the paper pennant to split the corner in half.', '让纸小旗的两条边重合，把尖角平分。'),
          words('Watch the two edges that meet at the tip.', '留意小旗尖端相交的两条边。'),
          words('Match the two sides', '让角的两边重合')],
        [words('★ An angle bisector', '★ 角平分线'),
          words('An angle bisector splits an angle into two equal angles. Here, each is 35°.', '角平分线把一个角分成两个相等的角。这里每份都是 35°。'),
          words('The two arcs mark equal angles.', '两道弧线标出两个相等的角。')]
      ]
    },
    triangle: {
      steps: [
        [words('Fold a triangle from a square', '用正方形折出三角形'),
          words('First, mark a line halfway across the square.', '先在正方形的中间折一道竖折痕。'),
          words('Match the left and right edges, then open the paper.', '左右两边对齐，然后把纸展开。'),
          words('Mark the middle', '折出中线')],
        [words('Keep one corner still', '固定一个角'),
          words('Fold A to the middle line while B stays put. Watch where A lands.', '把 A 折到中线上，B 留在原地。留意 A 的落点。'),
          words('A will move. B will stay at the bottom corner.', 'A 会移动，B 留在右下角。'),
          words('Make the fold', '翻折')],
        [words('★ Three equal sides', '★ 三条边一样长'),
          words('An equilateral triangle has three equal sides. The fold gives BA = BP. The midline gives AP = BP.', '等边三角形的三条边一样长。翻折得到 BA = BP。由中线可知 AP = BP。'),
          words('Mark the new point P, then open the paper. Matching ticks mark equal sides.', '标出折过去得到的 P 点，再展开纸。三条边上的短线表示等长。')]
      ]
    },
    abe: {
      steps: [
        [words('Split an angle three ways', '把角分成三等份'),
          words('Choose an angle. Then add two guide creases near the corner.', '选一个角。接着在纸角附近折出两条辅助线。'),
          words('The slanted ray and the bottom edge form the angle at B.', '斜线和底边在 B 点组成一个角。'),
          words('Add two guide creases', '折出两条辅助线')],
        [words('Two dots, two targets', '两个点，各有目标'),
          words('Use one fold to place E on the slope and B on the lower guide.', '用一道折痕让 E 落在斜线上，同时把 B 折到下方的辅助线上。'),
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
      steps: [
        [words('Double the cube', '把正方体的体积翻倍'),
          words('Imagine a cube-shaped gift box. Doubling its edge makes eight times as much space.', '想象一个正方体礼盒。棱长翻倍，盒子的体积就变成 8 倍。'),
          words('The dashed outline shows what happens if each edge doubles.', '虚线框显示棱长翻倍后的大小。'),
          words('Try Messer’s fold', '试试梅塞尔折法')],
        [words('Line up two points', '让两个点同时对齐'),
          words('The guides split the paper into thirds. Land P on the left and Q on the upper guide.', '辅助线把纸横向三等分。让 P 落到左边，让 Q 落到上方的辅助线上。'),
          words('P and Q both start on the right edge.', 'P 和 Q 的起点都在右边。'),
          words('Fold and compare', '翻折并比较')],
        [words('★ Twice the volume', '★ 体积翻倍了'),
          words('The longer piece is about 1.26 times the shorter. Use those lengths as cube edges.', '长线段约是短线段的 1.26 倍。把这两段长度分别当作正方体的棱长。'),
          words('The two lengths on the left edge are marked 1 and about 1.26.', '左边的两段长度分别标为 1 和约 1.26。')]
      ]
    }
  };
  const stepWord = (step, total) => ({ en: 'Step ' + step + ' of ' + total, zh: '第 ' + step + ' 步，共 ' + total + ' 步' });
  const construct = { kind: 'center', step: 0, phase: 1, angle: 60, playing: false };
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
      art += diagramPoint([100, 100], 'O', 11, -8);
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
  const trisectionLimit = words('General angle trisection is beyond compass and unmarked straightedge. Some angles, like 45°, are exceptions.',
    '单靠尺规无法三等分任意角。有些角例外，比如 45°。');
  const cubeLimit = words('This exact edge ratio is beyond compass and unmarked straightedge.', '这个精确的棱长比无法用尺规作出。');

  const replayConstruction = words('Replay from the start', '从头再看');
  function showConstruction() {
    const { kind, step, angle, playing } = construct;
    const { steps } = challenge[kind];
    const [title, copy, caption, next] = steps[step];
    const progress = stepWord(step + 1, steps.length);
    localized('#construct-title', title);
    localized('#construct-copy', copy);
    localized('#construct-caption', caption);
    localized('#construct-progress', progress);
    const scrubber = $('#construct-step');
    scrubber.max = steps.length - 1;
    scrubber.value = step;
    scrubber.setAttribute('aria-valuetext', L(progress));
    $('#construct-back').disabled = step === 0;
    $('#construct-next').setAttribute('aria-disabled', String(playing));
    localized('#construct-next', next || replayConstruction);
    $('#abe-options').hidden = kind !== 'abe';
    const final = step === steps.length - 1;
    localized('#construct-note', final && kind === 'abe' ? combined(angleResult(angle), trisectionLimit) :
      final && kind === 'cube' ? combined(constructionOutcome, cubeLimit) : null);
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
  $('#construction-kind').addEventListener('change', event => {
    construct.kind = event.target.value;
    stepConstruction(0);
  });
  $('#abe-angle').addEventListener('change', event => {
    construct.angle = +event.target.value;
    stepConstruction(construct.step);
  });
  $('#construct-step').addEventListener('input', event => stepConstruction(+event.target.value));
  $('#construct-next').addEventListener('click', () => {
    if (construct.playing) return;
    const step = (construct.step + 1) % challenge[construct.kind].steps.length;
    stepConstruction(step, step > 0);
  });
  $('#construct-back').addEventListener('click', () => stepConstruction(construct.step - 1));
  $('#construct-reset').addEventListener('click', () => stepConstruction(0));

  const rightAngles = [90, 90, 90, 90];
  const unevenAngles = [65, 95, 105, 95];
  const vertex = { pattern: 'right', mountains: [true, true, true, false], phase: 0 };
  const vertexMotion = motion(drawVertex);
  const vertexWords = {
    mountain: words('Mountain', '山折'),
    valley: words('Valley', '谷折'),
    stack: words('Stack the slices', '叠起四片纸'),
    open: words('Open the sheet', '把纸展开'),
    works: words('These slices can fold into one quarter-circle.', '这四片纸能叠成四分之一个圆。'),
    count: words('The counts differ by zero or four. Try switching a crease to make the difference two.', '两种折法的数量相差 0 或 4。试着切换一道，让两种折法相差 2。'),
    angles: words('The angle sums differ. Try the right-angle pattern to see the slices stack.', '两组角的和不同。试试四个直角的图案，看看纸片怎样叠起来。'),
    both: words('The angle sums differ. Try four right angles, then switch one crease.', '两组角的和不同。先换成四个直角，再切换一道折痕。'),
    flatCaption: words('Four slices stack into one quarter-circle. Open the paper to change a crease.', '四片纸叠成四分之一个圆。展开纸面后可以更改折痕。'),
    editCaption: words('Four creases meet at one point. Notice how the angle labels alternate A and B.', '四道折痕交于一点。留意隔一个出现的同字母角。'),
    folding: words('Watch two folds stack the four slices.', '看看两次翻折怎样把四片纸叠起来。')
  };
  const vertexCount = m => ({
    en: m + (m === 1 ? ' mountain' : ' mountains') + ' · ' + (4 - m) + (m === 3 ? ' valley' : ' valleys'),
    zh: m + ' 道山折 · ' + (4 - m) + ' 道谷折'
  });
  const vertexSums = angles => {
    const a = angles[0] + angles[2], b = angles[1] + angles[3];
    return { en: 'A ' + angles[0] + '° + ' + angles[2] + '° = ' + a + '° · B ' + angles[1] + '° + ' + angles[3] + '° = ' + b + '°',
      zh: 'A ' + angles[0] + '° + ' + angles[2] + '° = ' + a + '° · B ' + angles[1] + '° + ' + angles[3] + '° = ' + b + '°' };
  };
  const rayTitle = (i, kind) => ({ en: 'Crease ' + (i + 1) + ', ' + kind.en, zh: '第 ' + (i + 1) + ' 道折痕，' + kind.zh });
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
        const arc = Array.from({ length: 13 }, (_, j) => add(center, vector(lerp(from, to, j / 12), 100)));
        art += polygon([center, ...arc], 'fill="' + (i % 2 ? 'var(--o-coral)' : 'var(--o-mint)') + '"');
        art += line(center, end, '', isMountain ? 'stroke="#a53247" stroke-width="3.1"' :
          'stroke="#225d57" stroke-width="3.1" stroke-dasharray="5 5"');
        art += label(add(center, add(vector((from + to) / 2, 63), [0, 5])),
          (i % 2 ? 'B ' : 'A ') + angles[i] + '°', 'text-anchor="middle"');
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
    localized('#vertex-count', vertexCount(m));
    localized('#vertex-sums', vertexSums(angles));
    localized('#vertex-check', vertex.phase ? vertexWords.open : vertexWords.stack);
    $('#vertex-check').setAttribute('aria-disabled', String(!canFold));
    localized('#vertex-caption', vertex.phase >= 1 ? vertexWords.flatCaption :
      vertex.phase > 0 ? vertexWords.folding : vertexWords.editCaption);
    $('#ray-buttons').hidden = vertex.phase > 0;
    $$('#vertex-patterns button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.pattern === vertex.pattern)));
    rayButtons.forEach((button, i) => {
      button.dataset.valley = String(!vertex.mountains[i]);
      button.textContent = (i + 1) + (vertex.mountains[i] ? ' ∧' : ' ∨');
      button.setAttribute('aria-label', L(rayTitle(i, vertex.mountains[i] ? vertexWords.mountain : vertexWords.valley)));
    });
    localized('#vertex-note', canFold ? vertexWords.works : anglesOk ? vertexWords.count : countOk ? vertexWords.angles : vertexWords.both);
    drawVertex();
  }
  function cancelVertex() {
    vertexMotion.cancel();
    vertex.phase = 0;
  }
  $('#vertex-check').addEventListener('click', () => {
    if (!vertexTest().canFold) return;
    if (vertex.phase) {
      cancelVertex();
      showVertex();
      return;
    }
    vertex.phase = .001;
    showVertex();
    vertexMotion.run(1100, t => { vertex.phase = Math.max(.001, t); }, showVertex);
  });
  $('#vertex-reset').addEventListener('click', () => {
    cancelVertex();
    Object.assign(vertex, { pattern: 'right', mountains: [true, true, true, false] });
    showVertex();
  });
  $('#vertex-patterns').addEventListener('click', event => {
    const button = event.target.closest('[data-pattern]');
    if (!button) return;
    cancelVertex();
    vertex.pattern = button.dataset.pattern;
    showVertex();
  });

  const landmarks = [
    { name: words('Book', '一本书'), size: words('2 cm', '2 厘米'), meters: .02 },
    { name: words('Tall building', '一座高楼'), size: words('100 m', '100 米'), meters: 100 },
    { name: words('Everest', '珠峰'), size: words('8.85 km', '8.85 千米'), meters: 8848.86 },
    { name: words('Moon', '月球'), size: words('384,400 km', '384,400 千米'), meters: 384400000 }
  ];
  const moon = { folds: 42 };
  const moonMotion = motion(drawMoon);
  const moonWords = {
    compare: words('Show fold 41', '查看第 41 次'),
    one: words('Try one more fold', '再对折一次')
  };
  const moonFolds = n => ({ en: n + (n === 1 ? ' fold' : ' folds'), zh: '对折 ' + n + ' 次' });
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
    const { folds } = moon;
    $('#fold-count').value = folds;
    $('#fold-count').setAttribute('aria-valuetext', L(combined(moonFolds(folds), stackLabel(folds))));
    localized('#fold-count-value', moonFolds(folds));
    localized('#moon-readout', stackLabel(folds));
    localized('#moon-step', folds === 41 ? moonWords.one : moonWords.compare);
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
    drawMoon();
  }
  $('#fold-count').addEventListener('input', event => setMoon(+event.target.value));
  $('#moon-step').addEventListener('click', () => {
    const start = moon.folds;
    const target = start === 41 ? 42 : 41;
    moonMotion.run(530, t => { moon.folds = Math.round(lerp(start, target, ease(t))); });
  });
  $('#moon-reset').addEventListener('click', () => setMoon(0));

  const miuraStart = 18;
  const miura = { open: miuraStart, demo: false };
  const miuraMotion = motion(drawMiura);
  const miuraWords = {
    open: words('Open sheet', '展开纸面'),
    close: words('Pack sheet', '收拢纸面'),
    play: words('Play demo', '播放演示'),
    pause: words('Pause demo', '暂停演示'),
    width: words('Width', '宽度'),
    depth: words('Depth', '前后长度')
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
    const project = ([x, y, z]) => [153 + x * .95 + y * .27, 101 + y * .68 - z * .75];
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
    const colors = ['#b9e7d5', '#6baf9e', '#fff2c9', '#df9d7e'];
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
    art += label([153 + depth * .135, left[1] + 37], L(miuraWords.width), 'text-anchor="middle"');
    art += label(add(midpoint(far, near), [14, 5]), L(miuraWords.depth));
    $('#miura-view').innerHTML = art;
    const open = Math.round(miura.open);
    $('#miura-range').value = open;
    $('#miura-range').setAttribute('aria-valuetext', L(percent(open)));
    localized('#miura-value', percent(open));
    showMiura();
    localized('#miura-dimensions', miuraSizes(open));
  }
  function showMiura() {
    localized('#miura-toggle', miura.open >= 60 ? miuraWords.close : miuraWords.open);
    localized('#miura-play', miura.demo ? miuraWords.pause : miuraWords.play);
  }
  function stopMiura() {
    miuraMotion.cancel();
    miura.demo = false;
    showMiura();
  }
  function setMiura(value) {
    stopMiura();
    miura.open = clamp(value, 0, 100);
    drawMiura();
    showMiura();
  }
  const miuraStage = $('.o-miura-stage');
  let miuraIntro;
  const cancelIntro = () => miuraIntro?.disconnect();
  function animateMiura(end, demo = false) {
    const start = miura.open;
    miura.demo = demo;
    showMiura();
    miuraMotion.run(demo ? 3600 : 850, t => { miura.open = lerp(start, end, ease(t)); }, stopMiura);
  }
  function playMiura() {
    if (miura.open >= 99) setMiura(miuraStart);
    animateMiura(100, true);
  }
  $('#miura-range').addEventListener('input', event => {
    cancelIntro();
    setMiura(+event.target.value);
  });
  $('#miura-toggle').addEventListener('click', () => {
    cancelIntro();
    animateMiura(miura.open < 60 ? 100 : 0);
  });
  $('#miura-play').addEventListener('click', () => {
    cancelIntro();
    if (miura.demo) stopMiura();
    else playMiura();
  });
  $('#miura-reset').addEventListener('click', () => {
    cancelIntro();
    setMiura(miuraStart);
  });
  let pull;
  miuraStage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    cancelIntro();
    stopMiura();
    miuraStage.setPointerCapture(event.pointerId);
    pull = { pointer: event.pointerId, x: event.clientX, open: miura.open };
  });
  miuraStage.addEventListener('pointermove', event => {
    if (pull?.pointer !== event.pointerId) return;
    setMiura(pull.open + (event.clientX - pull.x) * 180 / miuraStage.clientWidth);
  });
  miuraStage.addEventListener('lostpointercapture', () => { pull = null; });
  if ('IntersectionObserver' in window && !reduced.matches) {
    miuraIntro = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        cancelIntro();
        playMiura();
      }
    }, { threshold: .35 });
    miuraIntro.observe(miuraStage);
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      cancelIntro();
      stopMiura();
    }
  });

  const webbWords = {
    center: words('Center', '中央'),
    port: words('Port wing', '左舷镜翼'),
    starboard: words('Starboard wing', '右舷镜翼'),
    states: [
      words('Both wings folded back', '两侧镜翼收拢'),
      words('Port wing open', '左舷镜翼已展开'),
      words('Both wings open', '两侧镜翼已展开')
    ]
  };
  const webbValue = n => ({ en: n + ' of 2', zh: '已展开 ' + n + '／2' });
  const webbSegments = { port: '', center: '', starboard: '' };
  // A ring of 18 gold hexagons. The outer columns each belong to a hinged wing.
  for (let column = -2; column <= 2; column++) {
    for (let row = -2; row <= 2; row++) {
      if ((column === 0 && row === 0) || Math.abs(column + row) > 2) continue;
      const center = [180 + 27 * column, 78 + 18 * Math.sqrt(3) * (row + column / 2)];
      const hex = Array.from({ length: 6 }, (_, i) => add(center, vector(i * Math.PI / 3, 17)));
      webbSegments[column === -2 ? 'port' : column === 2 ? 'starboard' : 'center'] += polygon(hex, 'class="o-mirror-segment"');
    }
  }
  $('#webb-view').innerHTML = Object.entries(webbSegments).map(([side, hexes]) =>
    '<g class="o-mirror-' + side + '">' + hexes + '</g>').join('') +
    line([126, 120], [102, 140], 'o-guide') + line([234, 120], [258, 140], 'o-guide') +
    ['port', 'center', 'starboard'].map((side, i) =>
      '<text id="webb-' + side + '" class="o-svg-text" text-anchor="middle" x="' + (80 + 100 * i) + '" y="157"></text>'
    ).join('');
  function showWebb() {
    const count = +$('#webb-range').value;
    $('#webb-view').dataset.wings = count;
    localized('#webb-value', webbValue(count));
    localized('#webb-state', webbWords.states[count]);
    $('#webb-range').setAttribute('aria-valuetext', L(webbWords.states[count]));
    for (const side of ['center', 'port', 'starboard']) localized('#webb-' + side, webbWords[side]);
  }
  $('#webb-range').addEventListener('input', showWebb);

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
  const staticTexts = $$('.lab-nav [data-zh], .origami-hero [data-zh], .origami-hero [data-zh-html], main [data-zh], main [data-zh-html]').filter(node => !node.closest('[data-noread]')).map(node => ({
    en: plain(node.dataset.enHtml ?? node.dataset.en ?? node.innerHTML),
    zh: plain(node.dataset.zhHtml ?? node.dataset.zh)
  }));
  const combined = (...parts) => ({ en: parts.map(part => part.en).join(' '), zh: parts.map(part => part.zh).join('') });
  const ariaRelated = words('Related lessons', '相关课程');
  for (const section of $$('[data-nav]')) {
    words(section.dataset.nav, section.dataset.navZh);
  }
  dynamicTexts.push({ en: 'EN', zh: 'EN' }, { en: '中文', zh: '中文' }, { zh: '拼' });
  for (const { steps } of Object.values(challenge)) {
    steps.forEach((_, i) => dynamicTexts.push(stepWord(i + 1, steps.length)));
  }
  dynamicTexts.push(combined(constructionOutcome, cubeLimit));
  for (const angle of [45, 60, 75]) dynamicTexts.push(combined(angleResult(angle), trisectionLimit));
  for (let count = 0; count <= 2; count++) dynamicTexts.push(webbValue(count));
  for (let angle = -180; angle <= 180; angle++) dynamicTexts.push(turnValue(angle));
  for (let i = -40; i <= 40; i++) dynamicTexts.push(shiftValue(i / 10));
  for (const symbol of ['A', 'A′', 'B', 'E', 'O', 'P', 'Q', 'B′', 'E′', 'P′', 'Q′', '≈ 1.26', '1', '35°', '45°', '60°', '75°']) {
    dynamicTexts.push({ en: symbol, zh: symbol });
  }
  for (const { name } of landmarks) dynamicTexts.push({ en: '✓ ' + name.en, zh: '✓ ' + name.zh });
  for (let i = 0; i <= 4; i++) dynamicTexts.push(vertexCount(i));
  for (const angles of [rightAngles, unevenAngles]) {
    dynamicTexts.push(vertexSums(angles));
    angles.forEach((angle, i) => {
      const text = (i % 2 ? 'B ' : 'A ') + angle + '°';
      dynamicTexts.push({ en: text, zh: text });
    });
  }
  for (const kind of [vertexWords.mountain, vertexWords.valley]) {
    for (let i = 0; i < 4; i++) dynamicTexts.push(rayTitle(i, kind));
  }
  for (let i = 0; i <= 45; i++) dynamicTexts.push(moonFolds(i), stackLabel(i), combined(moonFolds(i), stackLabel(i)));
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
  for (const stage of $$('.o-split .o-stage, .o-field, .o-ending')) {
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
      const selector = 'h2,h3,figcaption,p:not(.o-legend,.o-credit),.o-legend>span>span,summary,.o-btn,output,label>span,select,.o-landmarks b,.o-landmarks small,.o-ray-buttons button,.o-svg-text,.qtext,.qtext small,.opt,.feedback,.explain,.qnext,.o-links a,.o-sources a';
      const lines = $$(selector, section).filter(node => node.getClientRects().length && !node.closest('[data-noread]')).flatMap(node => {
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
    drawMiura();
    showWebb();
  });
})();
