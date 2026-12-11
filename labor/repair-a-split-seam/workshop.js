(() => {
  'use strict';

  const words = (en, zh) => ({en, zh});
  const $ = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const ease = t => t * t * (3 - 2 * t);
  const speechText = text => text.replace(/[★▶↺✅❌🔊]/gu, '').trim();

  const copy = {
    watch: words('Watch the gap close', '看开口慢慢合上'),
    pause: words('Pause demo', '暂停示范'),
    resume: words('Resume demo', '继续示范'),
    replay: words('Replay demo', '重看示范'),
    show: words('Show finished seam', '查看缝好的接缝'),
    returnToRepair: words('Back to repair', '回到修补'),
    preview: words('Watch the cloth draw together. Take over whenever you like.', '看两片布慢慢合拢。你随时都可以接着玩。'),
    previewFinished: words('Follow the new stitches across the gap and into the old seam.', '沿着新针脚看过去：它们越过开口，搭接在旧缝上。'),
    previewDone: words('The gap is closed', '开口合上了'),
    takeOver: words('Start your repair', '开始修补'),
    continueRepair: words('Continue your repair', '继续修补'),
    anchor: words('Anchor in the sound seam', '在完好的接缝处起针'),
    anchorGuide: words('Start on the original line, a little before the gap. The starting knot holds the thread in place.', '沿原线迹，在开口前一点起针。线结把线固定住。'),
    start: words('Anchor the thread', '固定线头'),
    sew: words('Draw the next stitch through', '拉过下一针'),
    sewGuide: words('Pull to the end of the slider to finish a stitch. Flip to see the longer path underneath.', '把滑块拉到底，就缝好一针。翻到背面，可以看到较长的线迹。'),
    pull: words('Pull one stitch', '拉过一针'),
    tie: words('Tie off in the sound seam', '在完好的接缝处收针'),
    tieGuide: words('The new stitches now overlap the sound stitches at both ends. Finish with a knot underneath.', '新针脚已经搭接了两端的旧线迹。在布的背面打结收针。'),
    knot: words('Tie the final knot', '打结收针'),
    done: words('★ Seam repaired', '★ 接缝修好了'),
    doneGuide: words('Give it a gentle tug and look at the repaired line and both ends.', '轻轻拉一下，看看缝合线和两端有没有张开。'),
    test: words('Gently test seam', '轻拉检查接缝'),
    release: words('Release the seam', '松开接缝'),
    tested: words('The cloth moves a little. The repaired line and both ends stay closed.', '布边动了一点，修补线和两端仍然合拢。'),
    split: words('The opening follows the old stitches. Both fabric edges are whole, so this seam can be stitched closed.', '开口沿着原来的线迹。两片布边都没破，可以沿原线迹缝合。'),
    tear: words('The old seam is whole. The jagged opening runs through one piece of cloth.', '旧缝完好。锯齿状的裂口穿过了其中一片布。'),
    loose: words('Slack thread leaves room for both samples to open. Compare the gaps between stitches.', '线太松，两块样片都容易张开。看看两针之间的空隙。'),
    flat: words('With the thread snug, the cloth lies flat. Increase the pull and compare the spaces between stitches.', '线的松紧合适时，布面平整。加大拉力，比较两块布的针脚之间有什么变化。'),
    tight: words('Tight thread gathers the cloth into little folds. Release the pull to see the puckers remain.', '线拉得过紧，布料会皱起来。松开后，看看皱褶是否还在。'),
    noteLocal: words('Your notes stay in this browser.', '记录保存在这个浏览器中。'),
    noteTemporary: words('Your notes stay on this page until you close or reload it.', '记录会保留在当前页面，关闭或刷新后就会清除。'),
    image: words('Dark red backstitches form a circle on white cloth.', '深红色回针在白布上绣成一圈。'),
    title: words('Save a Bag with a Few Stitches', '缝几针，修好开线的布袋')
  };

  // A small repeated twill overlay keeps the weave sharp at any display density.
  const twill = document.createElement('canvas');
  twill.width = twill.height = 24;
  const grain = twill.getContext('2d');
  for (let y = 0; y < 24; y += 3) {
    for (let x = 0; x < 24; x += 3) {
      grain.fillStyle = ((x + y * 2) % 12 < 6) ? '#f8e8cd25' : '#16282028';
      grain.fillRect(x, y, 3, 1.3);
      grain.fillStyle = '#f1e1bd12';
      grain.fillRect(x, y, 1, 3);
    }
  }

  function surface(id, draw) {
    const canvas = $(id);
    const width = canvas.width;
    const height = canvas.height;
    const ctx = canvas.getContext('2d');
    const pattern = ctx.createPattern(twill, 'repeat');
    const paint = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const pixelsWide = Math.round(bounds.width * ratio);
      const pixelsHigh = Math.round(bounds.height * ratio);
      if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
        canvas.width = pixelsWide;
        canvas.height = pixelsHigh;
      }
      ctx.setTransform(pixelsWide / width, 0, 0, pixelsHigh / height, 0, 0);
      draw(ctx, width, height, pattern);
    };
    new ResizeObserver(paint).observe(canvas);
    return paint;
  }

  function line(ctx, points, color, weight) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function dot(ctx, x, y, size, color) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function fabric(ctx, w, h, center, gap, pattern, palette, wave = () => 0) {
    ctx.fillStyle = '#182721';
    ctx.fillRect(0, 0, w, h);
    [-1, 1].forEach((side, index) => {
      const outline = [];
      for (let x = -4; x <= w + 7; x += 4) outline.push([x, center + wave(x) + side * gap(x)]);
      const edge = side < 0 ? 0 : h;
      const [outer, inner] = palette[index];
      const shade = ctx.createLinearGradient(0, edge, w * .14, center);
      shade.addColorStop(0, outer);
      shade.addColorStop(1, inner);
      ctx.beginPath();
      ctx.moveTo(-4, edge);
      outline.forEach(point => ctx.lineTo(...point));
      ctx.lineTo(w + 7, edge);
      ctx.closePath();
      ctx.fillStyle = shade;
      ctx.fill();
      ctx.fillStyle = pattern;
      ctx.fill();
      line(ctx, outline, '#172c2588', 6);
      line(ctx, outline.map(([x, y]) => [x, y + side * 4]), '#f8e8c647', 1.5);
    });
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, '#172b273b');
    shade.addColorStop(.34, '#0000');
    shade.addColorStop(.73, '#0000');
    shade.addColorStop(1, '#15262150');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
  }

  const linen = [['#779478', '#496b59'], ['#b5a275', '#7d8560']];
  const pocketCloth = [['#94a3ab', '#557683'], ['#a2a386', '#6e856b']];

  const samples = {
    bag: {count: 10, cloth: linen},
    pocket: {count: 8, cloth: pocketCloth}
  };
  const empty = () => ({anchored: false, sewn: 0, pull: 0, tied: false, tested: false});
  const repairs = {bag: empty(), pocket: empty()};
  let sample = 'bag';
  let reverse = false;
  let damage = 'split';
  let fit = 'flat';
  let opening = .75;
  let load = .32;
  let demo = 'waiting';
  let demoTime = 0;
  let visible = false;
  let demoFrame = 0;
  let lastFrame = 0;
  let stitchFrame = 0;
  const demoLength = 4380;
  const inDemo = () => demo !== 'off';

  function thread(ctx, from, to, y, lift, fraction = 1, color = '#ffcc86') {
    if (fraction <= 0) return;
    const points = Array.from({length: 13}, (_, i) => {
      const t = i / 12 * fraction;
      return [from + (to - from) * t, y - lift * Math.sin(Math.PI * t)];
    });
    line(ctx, points, '#3d241c', 6);
    line(ctx, points, color, 3.4);
    line(ctx, points.map(([x, py]) => [x, py - .65]), '#ffead29c', 1);
  }

  function drawRepair(ctx, w, h, pattern) {
    const {count, cloth} = samples[sample];
    const repair = repairs[sample];
    const preview = inDemo();
    const position = clamp((demoTime - 320) / 3750) * count;
    const completed = preview ? Math.floor(position) + ease(position % 1) : repair.sewn + repair.pull;
    const anchored = preview ? demoTime > 320 : repair.anchored;
    const tied = preview ? demoTime >= 4330 : repair.tied;
    const step = 46;
    const start = (w - count * step) / 2;
    const end = w - start;
    const gapStart = start + 2 * step;
    const gapEnd = end - 2 * step;
    const center = h * .484;
    const sewn = Math.floor(completed);
    const fraction = completed - sewn;
    const closedTo = start + (sewn + ease(clamp(fraction / .52))) * step;
    const gapAt = x => {
      const open = Math.sin(Math.PI * clamp((x - gapStart) / (gapEnd - gapStart)));
      const closure = ease(clamp((x - closedTo + 11) / 37));
      const test = repair.tested && !preview && x > start && x < end ? 2.2 * Math.abs(Math.sin((x - start) / step * Math.PI)) : 0;
      return .8 + 39 * open * closure + test;
    };
    fabric(ctx, w, h, center, gapAt, pattern, reverse ? [cloth[1], cloth[0]] : cloth);
    ctx.fillStyle = '#f6d19b17';
    ctx.fillRect(start, 0, 2 * step, h * .84);
    ctx.fillRect(gapEnd, 0, 2 * step, h * .84);
    ctx.setLineDash([3, 6]);
    [start, gapStart, gapEnd, end].forEach(x => line(ctx, [[x, center - 74], [x, center + 64]], '#efe6b870', 1.2));
    ctx.setLineDash([]);
    for (let x = 14; x < w - 12; x += 17) {
      if (x + 9 > gapStart && x < gapEnd) continue;
      line(ctx, [[x, center + 9], [x + 9, center + 7]], '#1c362d', 4);
      line(ctx, [[x, center + 8], [x + 9, center + 6]], '#f2e2bd', 2.5);
    }
    for (let i = 0; i <= count; i++) {
      const x = start + i * step;
      dot(ctx, x, center - gapAt(x) - 3, 3.2, '#24362b');
    }
    for (let i = 0; i < count && i < completed; i++) {
      const x = start + i * step;
      const amount = clamp(completed - i);
      if (reverse && i < count - 1) thread(ctx, x, x + 2 * step, center - 4, 12 + i % 2 * 11, clamp((amount - .52) / .48));
      if (!reverse) thread(ctx, x + step, x, center - 4, 3, clamp(amount / .52));
    }
    if (anchored && reverse) dot(ctx, start + step, center - 4, 5, '#ffcc86');
    if (tied && reverse) dot(ctx, end, center - 4, 5, '#ffcc86');
    if (anchored && !tied) {
      const i = Math.min(sewn, count - 1);
      const x = start + i * step;
      const partial = clamp(completed - i);
      const forward = partial > .52;
      const phase = forward ? clamp((partial - .52) / .48) : partial / .52;
      const tipX = x + step * (forward ? phase * (i === count - 1 ? 1 : 2) : 1 - phase);
      const tipY = center - 6 - 22 * Math.sin(Math.PI * phase);
      const onThisFace = forward === reverse && (completed < count || reverse);
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.bezierCurveTo(tipX - 22, center - 60, tipX + 75, tipY - 45, tipX + 43, tipY - 20);
      ctx.lineWidth = 2.7;
      ctx.strokeStyle = '#ffcc86';
      if (onThisFace) {
        ctx.stroke();
        line(ctx, [[tipX, tipY], [tipX + 46, tipY - 22]], '#233e36', 5.7);
        line(ctx, [[tipX, tipY - .7], [tipX + 46, tipY - 22.7]], '#f0f3e7', 3.2);
        dot(ctx, tipX + 43, tipY - 20.5, 1.6, '#52685e');
      } else dot(ctx, tipX, center - 4, 3, '#ffe3b2');
    }
  }

  function drawInspection(ctx, w, h, pattern) {
    const center = h * .52;
    const gap = x => .8 + (damage === 'split' ? 39 * opening * Math.sin(Math.PI * clamp((x - 115) / 190)) : 0);
    fabric(ctx, w, h, center, gap, pattern, linen);
    for (let x = 20; x <= w - 20; x += 15) {
      if (damage === 'split' && x > 104 && x < 310) continue;
      line(ctx, [[x, center + 2], [x + 8, center + 1]], '#f3deaf', 2.6);
    }
    if (damage === 'tear') {
      const points = [[103, 66], [145, 44], [176, 51], [225, 34], [267, 49], [292, 38], [320, 61]];
      const edge = points.map(([x, y], i) => [x, y + (i % 2 ? 25 : 16) * opening * Math.sin(Math.PI * i / 6)]);
      ctx.beginPath();
      [...points, ...edge.reverse()].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      ctx.fillStyle = '#1c2e27';
      ctx.fill();
      line(ctx, points, '#e5d6a0', 2.5);
      line(ctx, edge, '#c5c68c', 2.3);
      for (let i = 1; i < 6; i++) {
        const [x, y] = points[i];
        line(ctx, [[x, y], [x - 2, y + 4 + opening * 6]], '#e5d6a0', 1);
      }
    } else {
      [107, 315].forEach(x => {
        const toward = x < 200 ? 1 : -1;
        line(ctx, [[x, center + 1], [x + toward * 10, center + 7], [x + toward * 15, center + 5]], '#f3deaf', 2.3);
      });
    }
  }

  function drawSwatch(ctx, w, h, pattern, count) {
    const step = 280 / count;
    const start = 25;
    const end = w - start;
    const center = h * .5;
    const slack = fit === 'loose' ? 5.5 : 0;
    const wave = x => fit === 'tight' ? 4.5 * Math.sin(x * .14) + 2 * Math.sin(x * .31) : 0;
    const gap = x => {
      const amount = count === 10 ? 11 : 22;
      const span = Math.abs(Math.sin((clamp(x, start, end) - start) / step * Math.PI));
      return 1 + (slack + amount * load) * span;
    };
    fabric(ctx, w, h, center, gap, pattern, linen, wave);
    if (fit === 'tight') {
      for (let x = 21; x < w - 10; x += 21) {
        line(ctx, [[x - 6, center - 27], [x, center + wave(x)], [x + 8, center + 29]], '#25372c55', 2);
      }
    }
    for (let i = 0; i < count; i++) {
      const x = start + i * step;
      thread(ctx, x, x + step, center + wave(x + step / 2), 1 + slack, 1);
      dot(ctx, x, center + wave(x), 2.6, '#382c23');
    }
    dot(ctx, end, center + wave(end), 2.6, '#382c23');
    const arrow = 14 + 11 * load;
    [-1, 1].forEach(side => {
      const y = center + side * (18 + load * 8);
      const tip = y + side * arrow;
      line(ctx, [[w / 2, y], [w / 2, tip]], '#f8e6be', 2.4);
      line(ctx, [[w / 2 - 5, tip - side * 6], [w / 2, tip], [w / 2 + 5, tip - side * 6]], '#f8e6be', 2.4);
    });
  }

  const put = (id, value) => {
    const element = $(id);
    const translated = Lab.L(value);
    if (element.dataset.mendText === translated) return;
    element.dataset.mendText = translated;
    element.textContent = translated;
  };
  const press = (id, value) => $(id).setAttribute('aria-pressed', String(value));

  function previewOnce(stage, controls, duration, draw) {
    let frame = 0;
    let start;
    const stop = () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', stop);
    };
    const advance = now => {
      start ??= now;
      const fraction = clamp((now - start) / duration);
      draw(fraction);
      if (fraction < 1) frame = requestAnimationFrame(advance);
      else stop();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        if (start !== undefined) stop();
        return;
      }
      if (reduced.matches) stop();
      else frame = requestAnimationFrame(advance);
    }, {threshold: .6});
    ['pointerdown', 'focusin', 'input', 'click'].forEach(event => controls.addEventListener(event, stop, {once: true}));
    reduced.addEventListener('change', stop, {once: true});
    observer.observe(stage);
  }

  Lab.ready(() => {
    const paint = surface('seam-canvas', drawRepair);
    const paintInspection = surface('inspect-canvas', drawInspection);
    const paintShort = surface('short-canvas', (ctx, w, h, pattern) => drawSwatch(ctx, w, h, pattern, 10));
    const paintLong = surface('long-canvas', (ctx, w, h, pattern) => drawSwatch(ctx, w, h, pattern, 5));
    const slider = $('thread-pull');
    const crumb = document.querySelector('.lab-nav .crumb');
    let topicLabel;
    if (crumb && !Lab.topic) {
      const topicCrumb = document.createElement('span');
      topicCrumb.className = 't';
      topicLabel = document.createElement('span');
      topicCrumb.append('/ ', topicLabel);
      crumb.append(topicCrumb);
    }

    function renderBench() {
      const repair = repairs[sample];
      const count = samples[sample].count;
      const complete = repair.sewn === count;
      const pulling = repair.anchored && !complete;
      const preview = inDemo();
      press('bag', sample === 'bag');
      press('pocket', sample === 'pocket');
      press('front', !reverse);
      press('back', reverse);
      const repairStep = repair.tied ? copy.done : complete ? copy.tie : pulling ? copy.sew : copy.anchor;
      const repairGuide = repair.tied ? repair.tested ? copy.tested : copy.doneGuide : complete ? copy.tieGuide : pulling ? copy.sewGuide : copy.anchorGuide;
      put('seam-step', preview ? demo === 'finished' ? copy.previewDone : copy.watch : repairStep);
      put('seam-guide', preview ? demo === 'finished' ? copy.previewFinished : copy.preview : repairGuide);
      put('stitch-action', repair.tied ? repair.tested ? copy.release : copy.test : complete ? copy.knot : pulling ? copy.pull : copy.start);
      put('take-over', repair.anchored ? copy.continueRepair : copy.takeOver);
      put('demo', reduced.matches ? preview ? copy.returnToRepair : copy.show : demo === 'playing' ? copy.pause : demo === 'paused' ? copy.resume : copy.replay);
      $('take-over').hidden = !preview;
      $('repair-tools').hidden = preview;
      $('work-range').hidden = preview || !pulling;
      slider.value = Math.round(repair.pull * 100);
      $('thread-value').value = `${slider.value}%`;
      $('stitched').max = count;
      $('stitched').value = repair.sewn;
      $('stitch-count').value = `${repair.sewn} / ${count}`;
      paint();
    }

    function discardDemo() {
      cancelAnimationFrame(demoFrame);
      demo = 'off';
      lastFrame = 0;
    }

    function animateDemo(now) {
      if (demo !== 'playing' || !visible) return;
      if (lastFrame) demoTime += Math.min(now - lastFrame, 34);
      lastFrame = now;
      if (demoTime >= demoLength) {
        demo = 'finished';
        renderBench();
        return;
      }
      paint();
      demoFrame = requestAnimationFrame(animateDemo);
    }

    const observe = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(demoFrame);
      lastFrame = 0;
      if (!visible) return;
      if (demo === 'waiting') {
        demo = reduced.matches ? 'finished' : 'playing';
        demoTime = reduced.matches ? demoLength : 0;
        renderBench();
      }
      if (demo === 'playing') demoFrame = requestAnimationFrame(animateDemo);
    }, {threshold: .18});
    observe.observe($('stage-view'));

    $('demo').onclick = () => {
      stopStitch();
      cancelAnimationFrame(demoFrame);
      lastFrame = 0;
      if (reduced.matches) {
        demo = inDemo() ? 'off' : 'finished';
        demoTime = demoLength;
      } else if (demo === 'playing') {
        demo = 'paused';
      } else {
        if (demo !== 'paused') demoTime = 0;
        demo = 'playing';
        demoFrame = requestAnimationFrame(animateDemo);
      }
      renderBench();
    };

    reduced.addEventListener('change', () => {
      if (reduced.matches && inDemo()) {
        cancelAnimationFrame(demoFrame);
        demo = 'finished';
        demoTime = demoLength;
      }
      if (reduced.matches && stitchFrame) {
        stopStitch();
        finishStitch(repairs[sample]);
      } else {
        renderBench();
      }
    });

    function stopStitch() {
      cancelAnimationFrame(stitchFrame);
      stitchFrame = 0;
    }

    $('take-over').onclick = () => {
      discardDemo();
      renderBench();
      (repairs[sample].anchored && !$('work-range').hidden ? slider : $('stitch-action')).focus();
    };

    function switchSample(next) {
      if (sample === next && !inDemo()) return;
      stopStitch();
      discardDemo();
      sample = next;
      renderBench();
    }

    $('bag').onclick = () => switchSample('bag');
    $('pocket').onclick = () => switchSample('pocket');
    $('try-pocket').onclick = () => {
      switchSample('pocket');
      $('stitch-action').focus({preventScroll: true});
    };
    $('front').onclick = () => { reverse = false; renderBench(); };
    $('back').onclick = () => { reverse = true; renderBench(); };
    $('read-seam').onclick = () => {
      const repair = repairs[sample];
      const count = samples[sample].count;
      const progress = Lab.lang === 'zh' ? `共 ${count} 针，已缝 ${repair.sewn} 针。` : `${repair.sewn} of ${count} stitches sewn.`;
      Lab.speak(speechText($('seam-step').dataset.mendText), {onend: () => Lab.speak(progress)});
    };
    $('stitch-reset').onclick = () => {
      stopStitch();
      discardDemo();
      repairs[sample] = empty();
      renderBench();
    };

    function finishStitch(repair) {
      stitchFrame = 0;
      repair.sewn++;
      repair.pull = 0;
      const moveFocus = repair.sewn === samples[sample].count && document.activeElement === slider;
      renderBench();
      if (moveFocus) $('stitch-action').focus();
    }

    slider.oninput = () => {
      stopStitch();
      discardDemo();
      const repair = repairs[sample];
      repair.pull = Number(slider.value) / 100;
      $('thread-value').value = `${slider.value}%`;
      paint();
    };
    slider.onchange = () => {
      if (!inDemo() && repairs[sample].pull === 1) finishStitch(repairs[sample]);
    };

    $('stitch-action').onclick = () => {
      if (stitchFrame) return;
      discardDemo();
      const repair = repairs[sample];
      if (repair.tied) repair.tested = !repair.tested;
      else if (!repair.anchored) repair.anchored = true;
      else if (repair.sewn === samples[sample].count) repair.tied = true;
      else {
        if (reduced.matches) finishStitch(repair);
        else {
          const from = repair.pull;
          const start = performance.now();
          const advance = now => {
            const t = clamp((now - start) / 320);
            repair.pull = from + (1 - from) * ease(t);
            if (t === 1) finishStitch(repair);
            else {
              slider.value = Math.round(repair.pull * 100);
              $('thread-value').value = `${slider.value}%`;
              paint();
              stitchFrame = requestAnimationFrame(advance);
            }
          };
          stitchFrame = requestAnimationFrame(advance);
        }
        return;
      }
      renderBench();
    };

    function renderInspection() {
      press('split', damage === 'split');
      press('tear', damage === 'tear');
      put('damage-finding', copy[damage]);
      paintInspection();
    }

    ['split', 'tear'].forEach(id => $(id).onclick = () => { damage = id; renderInspection(); });
    function setOpening(value) {
      $('peel').value = Math.round(value);
      opening = Number($('peel').value) / 100;
      $('peel-value').value = `${$('peel').value}%`;
      paintInspection();
    }
    $('peel').oninput = () => setOpening($('peel').value);
    previewOnce($('inspect-canvas'), $('inspect'), 1250, fraction => setOpening(75 - 56 * Math.sin(Math.PI * ease(fraction))));

    function setRoute(cycle) {
      $('route').value = cycle;
      $('route-value').value = `${cycle} / 3`;
      ['route-top', 'route-under'].forEach(id => $(id).style.left = `${(cycle - 1) * 25}%`);
      $('route-sewn').style.width = `${(cycle - 1) * 25}%`;
    }
    $('route').oninput = () => setRoute(Number($('route').value));
    previewOnce(document.querySelector('.route-rows'), $('path'), 1800, fraction => {
      const cycle = Math.min(3, 1 + Math.floor(fraction * 3));
      if (Number($('route').value) !== cycle) setRoute(cycle);
    });

    function renderTests() {
      document.querySelectorAll('[data-fit]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.fit === fit)));
      put('fit-finding', copy[fit]);
      paintShort();
      paintLong();
    }

    document.querySelectorAll('[data-fit]').forEach(button => button.onclick = () => { fit = button.dataset.fit; renderTests(); });
    function setLoad(value) {
      $('tug').value = Math.round(value);
      load = Number($('tug').value) / 100;
      $('tug-value').value = `${$('tug').value}%`;
      paintShort();
      paintLong();
    }
    $('tug').oninput = () => setLoad($('tug').value);
    previewOnce(document.querySelector('.test-swatches'), $('test'), 1450, fraction => setLoad(32 + 42 * Math.sin(Math.PI * ease(fraction))));

    const notes = $('repair-notes');
    const noteKey = 'lab:repair-a-split-seam:notes';
    let notesPersist = true;
    try { notes.value = localStorage.getItem(noteKey) || ''; }
    catch { notesPersist = false; }
    notes.oninput = () => {
      try {
        if (notes.value) localStorage.setItem(noteKey, notes.value);
        else localStorage.removeItem(noteKey);
        notesPersist = true;
      } catch {
        notesPersist = false;
      }
      put('notes-status', notesPersist ? copy.noteLocal : copy.noteTemporary);
    };

    const labels = [...document.querySelectorAll('[data-mend-label]')].map(el =>
      [el, words(el.getAttribute('aria-label'), el.dataset.mendLabel)]);

    Lab.onLang(() => {
      renderBench();
      renderInspection();
      renderTests();
      $('craft-photo').alt = Lab.L(copy.image);
      put('notes-status', notesPersist ? copy.noteLocal : copy.noteTemporary);
      labels.forEach(([el, label]) => el.setAttribute('aria-label', Lab.L(label)));
      if (topicLabel) {
        topicLabel.textContent = Lab.L(copy.title);
        document.title = `${topicLabel.textContent} · ${Lab.L(Lab.UI.home)}`;
      }
    });

    const quiz = [
      {
        q: words('The thread snapped, but both cloth edges are whole. What repair fits?', '缝线断了，两片布边都完整。用什么办法修补？'),
        options: [words('Backstitch along the old seam', '沿原缝做回针缝'), words('Patch the middle of one fabric panel', '在一片布的正中间打补丁'), words('Cut a wider opening', '把开口剪大')],
        answer: 0, explain: words('The fabric itself is sound. Rejoin both layers on the original stitch line.', '布料本身没有破损。沿原缝把两层布重新连起来。')
      },
      {
        q: words('The needle just came up through the fabric. Where does it go next?', '针刚从布的背面穿到正面，下一步往哪里扎？'),
        options: [words('One stitch back into the cloth', '往回一针，扎进布里'), words('Two stitches forward on top', '在正面往前两针'), words('Straight out through the fabric edge', '直接从布边穿出去')],
        answer: 0, explain: words('Go back one space on the front. Then travel forward two spaces underneath before coming up.', '先在正面退一格，再从背面前进两格，穿回正面。')
      },
      {
        q: words('Where should the new line start and end?', '新的缝线应该从哪里起针，又在哪里收针？'),
        options: [words('Within sound stitching on both sides', '开口两端完好的旧缝里'), words('Exactly at the edges of the opening', '刚好在开口的两头'), words('In the middle of the opening', '都在开口的正中间')],
        answer: 0, explain: words('Overlapping the old stitches joins the repaired line to the sound seam at both ends.', '新缝线搭接两端的旧针脚，才能和完好的接缝连成一条线。')
      },
      {
        q: words('A 24 mm gap has 8 mm of overlap at each end. How long is the repair?', '开口长 24 毫米，两端各搭接 8 毫米。修补线有多长？'),
        options: [words('40 mm', '40 毫米'), words('32 mm', '32 毫米'), words('24 mm', '24 毫米')],
        answer: 0, explain: words('Count both overlaps. Add 8 mm, 24 mm, and 8 mm to get 40 mm.', '两端都要算。8 毫米加 24 毫米再加 8 毫米，等于 40 毫米。')
      },
      {
        q: words('The sample puckered as you tightened the thread. What should you adjust?', '把线拉紧时，样片起皱了。应该调整什么？'),
        options: [words('Ease the thread tension', '缝的时候把线放松一点'), words('Pull the thread harder', '把线拉得更紧'), words('Move the seam closer to the raw edge', '把接缝移到更靠近毛边处')],
        answer: 0, explain: words('Too much tension gathers the cloth. Pull just enough to close the stitch and leave the cloth flat.', '线太紧会把布缩成皱褶。拉到针脚贴住、布面还平整就够了。')
      },
      {
        q: words('Which setup compares stitch spacing fairly?', '怎样比较两种针距才公平？'),
        options: [words('Use the same cloth, thread, tension, and tug', '布、线、松紧和拉力都相同'), words('Pull harder on the longer stitches', '对长针脚用更大的力'), words('Use thicker cloth for shorter stitches', '给短针脚换上更厚的布')],
        answer: 0, explain: words('Keep everything else the same. Then the difference you see comes from stitch spacing in the model.', '其他条件保持相同，模型里看到的区别就来自针距。')
      },
      {
        q: words('What should you do with the needle when you stop to inspect your work?', '停下来检查缝线时，针应该放在哪里？'),
        options: [words('Put it in the pincushion', '插回针插'), words('Hold it between your lips', '用嘴叼住'), words('Leave it loose on the table', '随手放在桌面上')],
        answer: 0, explain: words('The cushion keeps the sharp tip covered and the needle easy to find.', '针插能盖住针尖，也方便下次找到针。')
      },
      {
        q: words('Which note records evidence from a repair?', '哪条记录写下了修补后实际看到的结果？'),
        options: [words('Backstitched the side seam. It stayed flat and closed when tugged gently.', '侧缝用了回针缝。轻拉后接缝仍合拢，布面平整。'), words('Used a nice color of thread.', '用了好看的线。'), words('The bag can now carry anything.', '这个袋子现在什么都能装。')],
        answer: 0, explain: words('Record the stitch and exactly what happened under a gentle pull. That gives evidence you can check again.', '写下针法和轻拉时的具体表现，下次就能按同样的方法检查。')
      }
    ];

    const quizHost = $('seam-quiz');
    Lab.quiz(quizHost, quiz, {count: quiz.length, pool: quiz});
    const question = quizHost.querySelector('.qtext');
    const feedback = quizHost.querySelector('.feedback');
    const explanation = quizHost.querySelector('.explain');
    const next = quizHost.querySelector('.qnext');
    question.tabIndex = -1;
    feedback.classList.add('pline');
    feedback.setAttribute('role', 'status');
    explanation.id = 'quiz-explanation';
    next.setAttribute('aria-describedby', explanation.id);
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      else if (event.target === next) question.focus();
    });

    const rows = entries => entries.flatMap(({en, zh}) => [[speechText(en), 'en'], [speechText(zh), 'zh']]);
    const controls = [...document.querySelectorAll(':is(.mend-hero, .mend-main) :is(label, legend, summary, button, a, .stage-tags span, .route-lbl, .repair-measure span)[data-zh]')];
    const sections = [...document.querySelectorAll('[data-nav]')];
    Lab.readAll(() => rows([
      ...Object.values(copy),
      ...controls.map(el => words(el.dataset.en, el.dataset.zh)),
      ...sections.map(el => words(el.dataset.nav, el.dataset.navZh)),
      ...labels.map(([, label]) => label),
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
    ]));
    Lab.registerPool(rows(quiz.flatMap(q => {
      const answer = q.options[q.answer];
      return [q.q, ...q.options, q.explain, words(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh)];
    })));
    if (Lab.collectAll) Lab.readAll(() => {
      const details = [...document.querySelectorAll('.mend-main details:not([open])')];
      details.forEach(panel => { panel.open = true; });
      try { return details.flatMap(panel => Lab.blockTexts(panel)); }
      finally { details.forEach(panel => { panel.open = false; }); }
    });
  });
})();
