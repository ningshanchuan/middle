(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const words = (en, zh) => ({ en, zh });
  const title = words('The Right Fix for a Stuck Zipper', '卡住的拉链，该怎样修');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const copy = {
    play: words('Play slow motion', '播放慢动作'),
    pause: words('Pause slow motion', '暂停慢动作'),
    resume: words('Resume slow motion', '继续播放慢动作'),
    replay: words('Replay slow motion', '重播慢动作'),
    showWorn: words('Show the loose slider', '查看磨松的拉头'),
    showWorking: words('Show the working zipper', '查看完好的拉链'),
    openBench: words('Go to the repair bench', '前往维修台'),
    takeSample: words('Take this sample to the bench', '把样品带到维修台'),
    parts: words('Follow the numbered parts under the model.', '对照模型下方的编号认识部件。'),
    run: words('Run a gentle check', '做一次轻拉检查'),
    runAgain: words('Repeat the gentle check', '再做一次轻拉检查'),
    stop: words('Stop the check', '停止检查'),
    ready: words('Slide by hand or run the full check to compare repairs.', '可以手动试拉，也可以做完整检查来比较修法。'),
    record: words('Record this check', '记下方案与结果'),
    running: words('Closing, reopening, and closing the empty pouch.', '正在合上、拉开，再合上空笔袋。'),
    untested: words('Ready to test', '待检查'),
    holds: words('Closes and holds', '顺畅合拢，链齿扣牢'),
    stopped: words('Catches on cloth', '夹布卡住'),
    preview: words('Preview on the bench', '维修台上已换好方案'),
    split: words('Splits behind the slider', '拉头经过后裂开'),
    gap: words('Gap at the break', '断损处仍有缺口'),
    success: words('The slider travels smoothly. The teeth stay joined with a gentle tug.', '拉头移动顺畅。轻拉两边，链齿仍扣在一起。'),
    successNext: words('Keep the pouch in use after this check.', '通过这次检查后，继续使用笔袋。'),
    compareNext: words('Compare another repair under the same conditions.', '在相同条件下再试一种修法。'),
    helpNext: words('Ask a repairer to inspect the zipper.', '请修理人员检查拉链。'),
    fixLabel: words('Repair tried', '试过的方案'),
    partsLabel: words('Parts replaced', '更换部件'),
    checkLabel: words('Gentle check', '轻拉结果'),
    nextLabel: words('Next step', '下一步'),
    saved: words('Check recorded in this browser.', '检查结果已保存在当前浏览器。'),
    memoryOnly: words('Check recorded for this visit. Browser storage is unavailable.', '结果已记在本页。浏览器无法保存，下次打开时将看不到这条记录。'),
    logEmpty: words('Try a repair and record the first check.', '试一种修法，记下第一次检查。'),
    logOne: words('Compare with a second kind of damage.', '再换一种故障，比较两次记录。'),
    logTwo: words('★ Two kinds of damage compared', '★ 已比较两种故障'),
    logThree: words('★ All three kinds of damage compared', '★ 已比较三种故障'),
    example: words('Example · Loose slider', '示例 · 拉头磨松'),
    photo: words('Three close-up zippers with metal teeth, a red coil, and gray molded plastic teeth.', '三条拉链的特写，可见金属链齿、红色螺旋链齿和灰色模制塑料链齿。'),
    voice: words('Read-aloud voice', '朗读声音')
  };
  const samples = {
    healthy: {
      label: words('Working zipper', '完好的拉链'),
      before: words('Two rows enter the wide side of the slider. They mesh at its narrow end.', '两排链齿从拉头宽口进入，在窄口啮合。'),
      after: words('The slider reaches the stops. The teeth behind it stay joined.', '拉头到达止挡，身后的链齿仍扣在一起。')
    },
    jam: {
      label: words('Caught lining', '夹住里布'),
      before: words('Watch the fold of lining ahead of the slider.', '留意拉头前方那一角折起的里布。'),
      after: words('The slider stops where the cloth enters its path. Ease it back to see the fold.', '布料卷进拉头，拉头就卡住了。轻轻退回一点，能看清那一角布。'),
      short: copy.stopped,
      check: words('The fold still enters the channel. The slider stops before reaching the end.', '折起的里布仍会卷进通道。拉头还没到末端就卡住了。'),
      next: words('Move the lining clear of the teeth and try again.', '把里布从链齿旁拨开，再试一次。')
    },
    worn: {
      label: words('Loose slider', '拉头磨松'),
      before: words('The coil is continuous. Watch the teeth behind the moving slider.', '两排线圈都完好。拉动拉头，留意它后方的链齿。'),
      after: words('The teeth open behind the slider. Its worn channel fails to press the rows together.', '链齿在拉头后方裂开。磨松的通道没能压紧两排链齿。'),
      short: copy.split,
      check: words('The slider reaches the end. The rows separate behind it during the check.', '拉头拉到了末端，但检查时它身后的两排链齿裂开了。'),
      next: words('Try a slider that matches the coil type and size.', '试用与螺旋链齿类型和尺寸相配的拉头。')
    },
    broken: {
      label: words('Broken coil', '链齿断损'),
      before: words('Look for the missing loops on the lower row.', '找一找下排链齿里缺失的几圈线圈。'),
      after: words('The slider passes the break. The gap stays in the same place.', '拉头经过断损处，缺口仍留在原处。'),
      short: copy.gap,
      check: words('The slider moves past the damaged coil. The gap remains at the break.', '拉头滑过断损处，那里仍然留着缺口。'),
      next: words('Ask a repairer about replacing the zipper and keeping the pouch.', '请修理人员看看能否只换拉链，保留笔袋。')
    }
  };
  const fixes = {
    clear: { label: words('Free the lining', '松开里布'), parts: words('Keep every part', '保留全部部件'), resolves: 'jam' },
    slider: { label: words('Fit a matching slider', '换成配套拉头'), parts: words('Replace the slider and any removed stop', '换拉头和需要拆下的止挡'), resolves: 'worn' },
    replace: { label: words('Replace the zipper', '换整条拉链'), parts: words('Replace tape, teeth, slider, and stops', '换布带、链齿、拉头和止挡'), resolves: 'all' }
  };
  const repairCases = ['jam', 'worn', 'broken'];
  const storageKey = 'zipperRepairNotes.v1';
  const jamLimit = .52;
  const breakPoint = .61;
  const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
  const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const limit = model => model === 'jam' ? jamLimit : 1;
  const fixModel = (sample, fix) => [sample, 'all'].includes(fixes[fix].resolves) ? 'healthy' : sample;
  const nextSteps = model => ({
    suggested: model === 'healthy' ? copy.successNext : samples[model].next,
    compare: copy.compareNext,
    help: copy.helpNext
  });

  // One small weave tile, shared by both canvases. No per-pixel work during the animation.
  const tile = document.createElement('canvas');
  tile.width = tile.height = 8;
  const thread = tile.getContext('2d');
  thread.fillStyle = '#f5efb120';
  thread.fillRect(0, 0, 8, 1);
  thread.fillRect(0, 4, 8, 1);
  thread.fillStyle = '#081c2750';
  thread.fillRect(1, 0, 1, 4);
  thread.fillRect(5, 4, 1, 4);
  thread.fillRect(3, 5, 1, 3);
  thread.fillRect(7, 1, 1, 3);

  function makeZipper(canvas, compact = false) {
    const ctx = canvas.getContext('2d');
    const weave = ctx.createPattern(tile, 'repeat');
    let width = 0;
    let height = 0;
    let ratio = 1;
    let start = 0;
    let end = 0;
    let mid = 0;
    let tape = 0;
    let scale = 1;
    let topInk;
    let bottomInk;
    let lensRim;

    function size() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const pixelRatio = Math.min(devicePixelRatio || 1, 2);
      const pixelsWide = Math.round(w * pixelRatio);
      const pixelsHigh = Math.round(h * pixelRatio);
      if (w === width && h === height && canvas.width === pixelsWide && canvas.height === pixelsHigh) return;
      width = w;
      height = h;
      ratio = pixelRatio;
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      start = clamp(width * .085, 39, 62);
      end = width - start;
      mid = height * (compact ? .62 : .68);
      tape = clamp(height * .135, 18, 47);
      scale = compact ? .68 : clamp(width / 540, .79, 1.12);
      topInk = ctx.createLinearGradient(0, mid - tape * 1.8, 0, mid);
      topInk.addColorStop(0, '#214c4a');
      topInk.addColorStop(.65, '#40756b');
      topInk.addColorStop(1, '#78a78f');
      bottomInk = ctx.createLinearGradient(0, mid, 0, mid + tape * 1.8);
      bottomInk.addColorStop(0, '#6b9b88');
      bottomInk.addColorStop(.55, '#376359');
      bottomInk.addColorStop(1, '#204845');
      lensRim = ctx.createLinearGradient(0, 12, 0, height * .44);
      lensRim.addColorStop(0, '#fff2bc');
      lensRim.addColorStop(.5, '#ddac6d');
      lensRim.addColorStop(1, '#9a6b4b');
    }

    function rounded(x, y, w, h, radius, fill, stroke) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
    }

    function draw(model, position, labels = false, tug = 0) {
      size();
      if (!width) return;
      ctx.clearRect(0, 0, width, height);
      const length = end - start;
      const head = start + position * length;
      const snagX = start + (jamLimit + .055) * length;
      const defect = start + length * breakPoint;
      const opening = Math.min(tape * .83, 30);
      const outerTape = tape + tug * 7;
      const gapWidth = clamp(length * .075, 19, 43);
      const wornSpread = model === 'worn' ? smooth((position - .21) / .29) * (1 + tug * .15) : 0;
      const remaining = smooth((end - head) / (41 * scale));

      function spread(x) {
        const ahead = opening * remaining * smooth((x - head + 11 * scale) / (61 * scale));
        const behind = opening * wornSpread * smooth((x - start) / 37) * (1 - smooth((x - head + 72 * scale) / (54 * scale)));
        const split = model === 'broken' ? opening * (1 + tug * .22) * smooth((head - defect + 5) / 35)
          * (1 - smooth(Math.abs(x - defect) / 53)) : 0;
        return 4 * scale + Math.max(ahead, behind, split);
      }

      const points = Array.from({ length: 43 }, (_, i) => {
        const x = start - 9 + (length + 18) * i / 42;
        return [x, spread(x)];
      });
      function trace(side, offset) {
        points.forEach(([x, d], i) => {
          const y = mid + side * (d + offset);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
      }

      for (const side of [-1, 1]) {
        ctx.beginPath();
        trace(side, 1);
        for (let i = points.length - 1; i >= 0; i--) {
          const [x, d] = points[i];
          ctx.lineTo(x, mid + side * (d + outerTape));
        }
        ctx.closePath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#a5c6aa61';
        ctx.fillStyle = side < 0 ? topInk : bottomInk;
        ctx.fill();
        if (weave) { ctx.fillStyle = weave; ctx.fill(); }
        ctx.stroke();
        ctx.beginPath();
        trace(side, outerTape * .73);
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = '#a1c6ab87';
        ctx.stroke();
        ctx.setLineDash([]);

        // Coil loops alternate across the center when the two rows mesh.
        const count = Math.round(length / clamp(width / 69, 8, 12));
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const x = start + (i + (side < 0 ? .2 : .7)) * length / count;
          if (model === 'broken' && side === 1 && Math.abs(x - defect) < gapWidth / 2) continue;
          const y = mid + side * spread(x);
          ctx.moveTo(x - 2.6 * scale, y + side * 5 * scale);
          ctx.bezierCurveTo(x - 4 * scale, y - side * 2 * scale, x + scale, y - side * 8 * scale, x + 3 * scale, y - side * 2 * scale);
          ctx.lineTo(x + 3 * scale, y + side * 5 * scale);
        }
        ctx.lineWidth = 5 * scale;
        ctx.strokeStyle = '#132c2d';
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.lineWidth = 2.8 * scale;
        ctx.strokeStyle = side < 0 ? '#d7dfab' : '#a7cfac';
        ctx.stroke();
      }

      ctx.lineWidth = 1;
      rounded(start - 12, mid - 8 * scale, 9, 16 * scale, 2, '#d5ae73', '#f7da9d');
      const topStop = mid - spread(end) - 4 * scale;
      const lowStop = mid + spread(end) + 4 * scale;
      rounded(end, topStop - 5 * scale, 8, 7 * scale, 2, '#d5ae73', '#f7da9d');
      rounded(end, lowStop - 2 * scale, 8, 7 * scale, 2, '#d5ae73', '#f7da9d');

      if (model === 'jam') {
        const d = spread(snagX);
        ctx.beginPath();
        ctx.moveTo(snagX + 24 * scale, mid - d - tape * 1.32);
        ctx.quadraticCurveTo(snagX - 21 * scale, mid - d - tape, snagX - 10 * scale, mid + 6 * scale);
        ctx.quadraticCurveTo(snagX + 2 * scale, mid + 11 * scale, snagX + 10 * scale, mid - d * .62);
        ctx.lineTo(snagX + 29 * scale, mid - d - tape * 1.02);
        ctx.closePath();
        ctx.fillStyle = '#d87b68';
        ctx.fill();
        if (weave) { ctx.fillStyle = weave; ctx.fill(); }
        ctx.strokeStyle = '#ffc2a7';
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(head, mid);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.moveTo(-25, -12);
      ctx.quadraticCurveTo(-30, 0, -25, 12);
      ctx.lineTo(19, model === 'worn' ? 24 : 20);
      ctx.quadraticCurveTo(26, 20, 26, 12);
      ctx.lineTo(26, -12);
      ctx.quadraticCurveTo(26, -20, 19, model === 'worn' ? -24 : -20);
      ctx.closePath();
      const glass = ctx.createLinearGradient(0, -25, 0, 25);
      glass.addColorStop(0, '#ffdfa69e');
      glass.addColorStop(.48, '#ffc57030');
      glass.addColorStop(1, '#d48942ad');
      ctx.fillStyle = glass;
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = '#ffd99e';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(21, -12);
      ctx.quadraticCurveTo(2, -10, -9, 0);
      ctx.quadraticCurveTo(2, 10, 21, 12);
      ctx.moveTo(-9, 0);
      ctx.lineTo(-22, 0);
      ctx.strokeStyle = '#fff2c8cc';
      ctx.lineWidth = 1.7;
      ctx.stroke();

      ctx.translate(-4, 11);
      ctx.rotate(.29);
      const brass = ctx.createLinearGradient(-9, 0, 10, 22);
      brass.addColorStop(0, '#ffdc98');
      brass.addColorStop(.55, '#e9b86d');
      brass.addColorStop(1, '#a46935');
      ctx.lineWidth = 1.1;
      rounded(-8, -2, 16, 34, 6, brass, '#ffdb9c');
      rounded(-3.3, 19, 6.6, 8, 2.4, '#204038');
      ctx.restore();

      if (labels) {
        const toothX = start + length * .23;
        const tapeX = start + length * .21;
        const labelY = mid - tape - opening - 19;
        const tags = [
          [clamp(head, tapeX + 36, width - 25), labelY, head, mid - 16 * scale],
          [toothX, height - 18, toothX, mid + spread(toothX)],
          [end - 4, height - 18, end + 3, lowStop],
          [tapeX, labelY, tapeX, mid - spread(tapeX) - tape * .4]
        ];
        tags.forEach(([x, y, px, py], index) => {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(px, py);
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = '#ffe2a9cc';
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x, y, 12.5, 0, Math.PI * 2);
          ctx.fillStyle = '#132f2c';
          ctx.fill();
          ctx.stroke();
          ctx.font = '800 15px system-ui';
          ctx.fillStyle = '#ffdf9d';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(index + 1), x, y + .3);
        });
      } else if (!compact) {
        // One magnified copy of the center of the model, masked by the lens.
        const radius = clamp(height * .17, 39, 65);
        const lensX = width - radius - 18;
        const lensY = radius + 14;
        const span = radius / 2.15;
        ctx.beginPath();
        ctx.moveTo(lensX, lensY + radius);
        ctx.lineTo(head, mid - 15 * scale);
        ctx.strokeStyle = '#f3d99c80';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.save();
        ctx.beginPath();
        ctx.arc(lensX, lensY, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#1a3935';
        ctx.fill();
        ctx.clip();
        ctx.drawImage(canvas, (head - span) * ratio, (mid - span) * ratio, 2 * span * ratio, 2 * span * ratio,
          lensX - radius, lensY - radius, 2 * radius, 2 * radius);
        ctx.restore();
        ctx.strokeStyle = lensRim;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }

    return {
      draw,
      pointer(event) {
        const rect = canvas.getBoundingClientRect();
        return (event.clientX - rect.left - start) / (end - start);
      }
    };
  }

  const inspectCanvas = $('#inspect-canvas');
  const testCanvas = $('#test-canvas');
  const inspectScene = makeZipper(inspectCanvas);
  const testScene = makeZipper(testCanvas, true);
  const range = $('#inspect-range');
  const positionOutput = $('#inspect-position');
  const testRange = $('#test-range');
  const testPosition = $('#test-position');
  const sampleButtons = $$('#inspect-samples button');
  const playButton = $('#inspect-demo');
  const partsButton = $('#inspect-parts');
  const repairSelect = $('#repair-case');
  const repairButtons = $$('#repair-options button');
  const runButton = $('#run-trial');
  const saveButton = $('#save-trial');
  const nextSelect = $('#trial-next');
  const photo = $('#zip-photo');
  const photoZoom = $('#photo-zoom');
  const records = {};
  const tried = { jam: {}, worn: {}, broken: {} };
  const inspect = { sample: 'healthy', position: .08, parts: false, playing: false, elapsed: 0, frame: 0 };
  const trial = { sample: 'worn', fix: 'clear', next: 'suggested', point: .66, tug: 0, running: false, checked: false, saved: false, frame: 0 };
  const demoEnd = 6450;

  function setCopy(selector, text) {
    const el = typeof selector === 'string' ? $(selector) : selector;
    const line = L(text);
    if (el.dataset.currentText === line) return;
    el.dataset.currentText = line;
    el.textContent = line;
  }

  function setPressed(button, pressed) {
    if (button.getAttribute('aria-pressed') !== String(pressed)) button.setAttribute('aria-pressed', String(pressed));
  }

  function clue(model, position) {
    const clueAt = { healthy: .95, jam: jamLimit, worn: .47, broken: breakPoint + .07 };
    return position >= clueAt[model] ? samples[model].after : samples[model].before;
  }

  function inspectCopy() {
    setCopy('#inspect-label', samples[inspect.sample].label);
    const finding = $('#inspect-finding');
    const live = inspect.playing ? 'off' : 'polite';
    if (finding.getAttribute('aria-live') !== live) finding.setAttribute('aria-live', live);
    setCopy(finding, inspect.parts ? copy.parts : clue(inspect.sample, inspect.position));
    let demoLabel = copy.play;
    if (reducedMotion.matches) demoLabel = inspect.sample === 'worn' ? copy.showWorking : copy.showWorn;
    else if (inspect.playing) demoLabel = copy.pause;
    else if (inspect.elapsed >= demoEnd) demoLabel = copy.replay;
    else if (inspect.elapsed > 0) demoLabel = copy.resume;
    setCopy(playButton, demoLabel);
    setCopy('#take-to-bench', inspect.sample === 'healthy' ? copy.openBench : copy.takeSample);
    setPressed(partsButton, inspect.parts);
    sampleButtons.forEach(button => setPressed(button, button.dataset.case === inspect.sample));
  }

  function showPosition(control, output, position) {
    const percent = String(Math.round(position * 100));
    if (control.value !== percent) control.value = percent;
    if (output.value !== `${percent}%`) output.value = `${percent}%`;
  }

  function zoomPhoto() {
    const zoom = Number(photoZoom.value) / 100;
    photo.style.setProperty('--photo-zoom', zoom);
    showPosition(photoZoom, $('#photo-zoom-value'), zoom);
  }
  photoZoom.addEventListener('input', zoomPhoto);
  zoomPhoto();

  function drawInspect() {
    showPosition(range, positionOutput, inspect.position);
    inspectScene.draw(inspect.sample, inspect.position, inspect.parts);
  }

  let inspectVisible = false;
  let lastDemoTime = null;
  function demoTick(now) {
    inspect.frame = 0;
    if (!inspect.playing || !inspectVisible) return;
    inspect.elapsed += lastDemoTime === null ? 0 : Math.min(50, now - lastDemoTime);
    lastDemoTime = now;
    const time = inspect.elapsed;
    inspect.sample = time < 3460 ? 'healthy' : 'worn';
    if (time < 1600) inspect.position = .22 + .78 * smooth(time / 1600);
    else if (time < 2420) inspect.position = 1;
    else if (time < 3460) inspect.position = 1 - .78 * smooth((time - 2420) / 1040);
    else inspect.position = .22 + .78 * smooth((time - 3460) / 1900);
    if (time >= demoEnd) inspect.playing = false;
    drawInspect();
    inspectCopy();
    scheduleDemo();
  }

  function scheduleDemo() {
    if (inspect.playing && inspectVisible && !inspect.frame) inspect.frame = requestAnimationFrame(demoTick);
  }

  function pauseDemo() {
    inspect.playing = false;
    cancelAnimationFrame(inspect.frame);
    inspect.frame = 0;
    lastDemoTime = null;
  }

  function startDemo() {
    inspect.parts = false;
    if (reducedMotion.matches) {
      inspect.sample = inspect.sample === 'worn' ? 'healthy' : 'worn';
      inspect.position = .72;
    } else {
      if (!inspect.elapsed || inspect.elapsed >= demoEnd) {
        inspect.elapsed = 0;
        inspect.sample = 'healthy';
        inspect.position = .22;
      }
      inspect.playing = true;
    }
    drawInspect();
    inspectCopy();
    scheduleDemo();
  }

  function moveHead(point) {
    pauseDemo();
    inspect.elapsed = 0;
    inspect.position = clamp(point, 0, limit(inspect.sample));
    drawInspect();
    inspectCopy();
  }

  function bindSlider(canvas, scene, getPosition, move) {
    let pointer = null;
    let grabDelta = 0;
    canvas.addEventListener('pointerdown', event => {
      if (pointer !== null || !event.isPrimary || event.button !== 0) return;
      pointer = event.pointerId;
      const point = scene.pointer(event);
      const position = getPosition();
      grabDelta = Math.abs(point - position) < .12 ? point - position : 0;
      canvas.setPointerCapture(pointer);
      canvas.classList.add('is-dragging');
      move(point - grabDelta);
    });
    canvas.addEventListener('pointermove', event => {
      if (event.pointerId === pointer) move(scene.pointer(event) - grabDelta);
    });
    canvas.addEventListener('lostpointercapture', () => {
      pointer = null;
      canvas.classList.remove('is-dragging');
    });
  }

  bindSlider(inspectCanvas, inspectScene, () => inspect.position, moveHead);
  bindSlider(testCanvas, testScene, () => trial.point, moveTrial);
  range.addEventListener('input', () => moveHead(Number(range.value) / 100));
  testRange.addEventListener('input', () => moveTrial(Number(testRange.value) / 100));
  range.addEventListener('focus', () => { if (inspect.playing) { pauseDemo(); inspectCopy(); } });
  sampleButtons.forEach(button => button.addEventListener('click', () => {
    const sample = button.dataset.case;
    inspect.sample = sample;
    inspect.parts = false;
    moveHead(.13);
  }));
  $('#take-to-bench').addEventListener('click', () => {
    if (inspect.sample !== 'healthy') selectTrial(inspect.sample, trial.fix);
    pauseDemo();
    inspectCopy();
  });
  playButton.addEventListener('click', () => {
    if (inspect.playing) { pauseDemo(); inspectCopy(); }
    else startDemo();
  });
  partsButton.addEventListener('click', () => {
    inspect.parts = !inspect.parts;
    if (inspect.parts) inspect.sample = 'healthy';
    moveHead(inspect.parts ? .57 : inspect.position);
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      pauseDemo();
      benchIntro.disconnect();
    }
    inspectCopy();
    if (reducedMotion.matches && trial.running) finishTrial();
  });
  new IntersectionObserver(([entry]) => {
    inspectVisible = entry.isIntersecting;
    if (!inspectVisible) lastDemoTime = null;
    scheduleDemo();
  }).observe(inspectCanvas);

  function paintTrial() {
    showPosition(testRange, testPosition, trial.point);
    testScene.draw(fixModel(trial.sample, trial.fix), trial.point, false, trial.tug);
  }

  function trialCopy() {
    const model = fixModel(trial.sample, trial.fix);
    const finding = model === 'healthy' ? copy.success : samples[model].check;
    let message = copy.ready;
    if (trial.running) message = copy.running;
    else if (trial.manual) message = clue(model, trial.point);
    else if (trial.checked) message = finding;
    setCopy('#test-finding', message);
    setCopy(runButton, trial.running ? copy.stop : trial.checked ? copy.runAgain : copy.run);
    setCopy(saveButton, copy.record);
    saveButton.setAttribute('aria-disabled', String(!trial.checked || trial.saved));
    $('#next-choice').hidden = !trial.checked;
    if (trial.checked) {
      const key = `${model}:${Lab.lang}`;
      if (nextSelect.dataset.options !== key) {
        nextSelect.replaceChildren(...Object.entries(nextSteps(model)).map(([value, text]) => new Option(L(text), value)));
        nextSelect.dataset.options = key;
      }
      nextSelect.value = trial.next;
    }
    repairSelect.value = trial.sample;
    repairButtons.forEach(button => {
      const fix = button.dataset.fix;
      const outcome = tried[trial.sample][fix];
      const selected = fix === trial.fix;
      setPressed(button, selected);
      const result = outcome === 'healthy' ? copy.holds : samples[outcome]?.short;
      setCopy(`#result-${fix}`, result || (selected ? copy.preview : copy.untested));
    });
  }

  function selectTrial(sample, fix) {
    benchIntro.disconnect();
    cancelAnimationFrame(trial.frame);
    const point = Math.min(.66, limit(fixModel(sample, fix)));
    Object.assign(trial, { sample, fix, next: 'suggested', point, tug: 0, running: false, checked: false, saved: false, manual: true, frame: 0 });
    clearSaveMessage();
    paintTrial();
    trialCopy();
  }

  function moveTrial(point) {
    benchIntro.disconnect();
    cancelAnimationFrame(trial.frame);
    const model = fixModel(trial.sample, trial.fix);
    Object.assign(trial, { point: clamp(point, 0, limit(model)), tug: 0, running: false, manual: true, frame: 0 });
    paintTrial();
    trialCopy();
  }

  function finishTrial() {
    cancelAnimationFrame(trial.frame);
    const model = fixModel(trial.sample, trial.fix);
    Object.assign(trial, { point: limit(model), tug: 1, running: false, checked: true, manual: false, frame: 0 });
    tried[trial.sample][trial.fix] = model;
    paintTrial();
    trialCopy();
  }

  function runTrial() {
    benchIntro.disconnect();
    if (trial.running) {
      moveTrial(trial.point);
      return;
    }
    trial.running = true;
    trial.checked = false;
    trial.saved = false;
    clearSaveMessage();
    trialCopy();
    if (reducedMotion.matches) { finishTrial(); return; }
    const edge = limit(fixModel(trial.sample, trial.fix));
    const startTime = performance.now();
    function tick(now) {
      const t = now - startTime;
      if (t >= 2650) { finishTrial(); return; }
      if (t < 850) trial.point = edge * smooth(t / 850);
      else if (t < 1520) trial.point = edge * (1 - smooth((t - 850) / 670));
      else trial.point = edge * smooth((t - 1520) / 850);
      trial.tug = smooth((t - 2370) / 280);
      paintTrial();
      trial.frame = requestAnimationFrame(tick);
    }
    trial.frame = requestAnimationFrame(tick);
  }

  const benchIntro = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= .55) runTrial();
  }, { threshold: .55 });
  if (!reducedMotion.matches) benchIntro.observe(testCanvas);

  function receipt(sample, { fix, next }, example = false) {
    const model = fixModel(sample, fix);
    const working = model === 'healthy';
    return `<article class="zip-receipt"><h3>${L(example ? copy.example : samples[sample].label)}</h3><dl>
      <dt>${L(copy.fixLabel)}</dt><dd>${L(fixes[fix].label)}</dd>
      <dt>${L(copy.partsLabel)}</dt><dd>${L(fixes[fix].parts)}</dd>
      <dt>${L(copy.checkLabel)}</dt><dd>${L(working ? copy.success : samples[model].check)}</dd>
      <dt>${L(copy.nextLabel)}</dt><dd>${L(nextSteps(model)[next])}</dd>
    </dl></article>`;
  }

  function renderRecords() {
    const saved = repairCases.filter(sample => records[sample]);
    $('#record-entries').innerHTML = saved.length ? saved.map(sample => receipt(sample, records[sample], false)).join('')
      : receipt('worn', { fix: 'slider', next: 'suggested' }, true);
    setCopy('#record-status', [copy.logEmpty, copy.logOne, copy.logTwo, copy.logThree][saved.length]);
  }

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
    repairCases.forEach(sample => {
      const entry = saved[sample];
      if (entry && Object.hasOwn(fixes, entry.fix) && Object.hasOwn(nextSteps(sample), entry.next)) {
        records[sample] = entry;
        tried[sample][entry.fix] = fixModel(sample, entry.fix);
      }
    });
  } catch (_) { /* Records are also available in memory for this page visit. */ }

  let saveMessage = null;
  function clearSaveMessage() {
    saveMessage = null;
    setCopy('#save-status', saveMessage);
  }

  repairSelect.addEventListener('change', () => selectTrial(repairSelect.value, trial.fix));
  repairButtons.forEach(button => button.addEventListener('click', () => {
    if (button.dataset.fix !== trial.fix) selectTrial(trial.sample, button.dataset.fix);
  }));
  runButton.addEventListener('click', runTrial);
  nextSelect.addEventListener('change', () => {
    trial.next = nextSelect.value;
    trial.saved = false;
    clearSaveMessage();
    trialCopy();
  });
  saveButton.addEventListener('click', () => {
    if (!trial.checked || trial.saved) return;
    records[trial.sample] = { fix: trial.fix, next: trial.next };
    saveMessage = copy.saved;
    try { localStorage.setItem(storageKey, JSON.stringify(records)); }
    catch (_) { saveMessage = copy.memoryOnly; }
    trial.saved = true;
    trialCopy();
    renderRecords();
    setCopy('#save-status', saveMessage);
  });

  const quiz = [
    {
      q: words('What happens inside the slider as you close a zipper?', '合上拉链时，拉头里面发生了什么？'),
      options: [words('A Y-shaped channel guides the two rows together.', 'Y 形通道引导两排链齿扣合。'), words('The stops pull the fabric together.', '止挡把两片布拉到一起。'), words('A latch on the pull tab locks each tooth in turn.', '拉片上的卡扣依次锁住每颗链齿。')],
      answer: 0,
      explain: words('The wide entry takes in two rows. The narrow end brings them together so they mesh.', '两排链齿从宽口进入，在窄口互相啮合。')
    },
    {
      q: words('What is the job of a zipper stop?', '拉链止挡有什么用？'),
      options: [words('It keeps the slider from coming off the track.', '防止拉头滑出链齿。'), words('It forms the entire row of teeth.', '组成一整排链齿。'), words('It attaches the tape to the pouch.', '把布带缝到笔袋上。')],
      answer: 0,
      explain: words('Stops sit at the ends. The tape holds the teeth and attaches to the pouch.', '止挡位于拉链末端。托住链齿并缝到笔袋上的是布带。')
    },
    {
      q: words('A fold of lining stops the slider halfway. What is a good first move?', '一角里布夹进拉头，拉到一半就卡住了。可以先怎么做？'),
      options: [words('Ease the slider back and free the fold.', '轻轻退回拉头，把夹住的布松开。'), words('Pull harder toward the end.', '朝末端用力拉。'), words('Replace the whole zipper straight away.', '马上换掉整条拉链。')],
      answer: 0,
      explain: words('The fabric blocks the channel. Backing up gently gives the fabric room to come free.', '布料堵住了通道。轻轻退回拉头，就有空间松开布料。')
    },
    {
      q: words('The teeth look intact. They split just behind the loose slider. Which repair works and saves the most material?', '两排链齿都完好。磨松的拉头一经过，链齿就在它后方裂开。哪种有效修法最省料？'),
      options: [words('Fit a matching slider.', '换成配套拉头。'), words('Replace the whole zipper.', '换掉整条拉链。'), words('Free the lining.', '松开里布。')],
      answer: 0,
      explain: words('A matching slider meshes the intact rows again. The original tape and teeth stay in use.', '配套拉头能让完好的两排链齿重新啮合，原布带和链齿都能继续用。')
    },
    {
      q: words('Several loops are missing. The gap stays at that spot. Which option restores the missing part?', '有几圈链齿断掉了，缺口一直留在原处。哪个方案能补上断损的这段？'),
      options: [words('Replace the zipper, keeping the pouch.', '换整条拉链，保留笔袋。'), words('Fit a matching slider only.', '只换成配套拉头。'), words('Free the lining and retest.', '松开里布后再试。')],
      answer: 0,
      explain: words('A slider can guide existing teeth. A full zipper replacement provides a sound coil and can save the pouch.', '拉头只能引导现有链齿。换整条拉链能用上完好的线圈，同时保留笔袋。')
    },
    {
      q: words('What should match when you pick a replacement slider?', '选替换拉头时，什么必须与原拉链相符？'),
      options: [words('The tooth type and size', '链齿类型和尺寸'), words('The color of the pouch only', '只看笔袋颜色'), words('The total length of the pull tab', '拉片总长度')],
      answer: 0,
      explain: words('The two rows must fit the slider channel. Tooth type and size help you find a compatible part.', '两排链齿要能通过拉头通道。按链齿类型和尺寸选择配套部件。')
    },
    {
      q: words('You have 15 minutes to fix a loose slider. A matching part takes 10 minutes. A new zipper takes 30. Which repair fits?', '你有 15 分钟修理磨松的拉头。换配套拉头要 10 分钟。换整条拉链要 30 分钟。哪种修法来得及？'),
      options: [words('Fit the matching slider and check it.', '换配套拉头，再检查。'), words('Replace the full zipper now.', '现在就换整条拉链。'), words('Skip the repair and record that it works.', '不修，直接记为能用。')],
      answer: 0,
      explain: words('The slider restores closure using fewer new parts. Ten minutes fits the time limit.', '换拉头能恢复闭合，用的零件更少，10 分钟也在时限内。')
    },
    {
      q: words('Which check gives the clearest evidence after a repair?', '修完后，哪种检查能提供最清楚的证据？'),
      options: [words('Lay the empty pouch flat. Zip gently and check whether the teeth stay joined.', '把空笔袋放平，轻轻试拉，看看链齿能否扣牢。'), words('Pack the pouch tight and pull hard.', '把笔袋塞满后用力拉。'), words('Look at the color of the pull tab.', '看看拉片是什么颜色。')],
      answer: 0,
      explain: words('The same gentle check on unloaded cloth lets you compare travel and closure for each repair.', '每种方案都在空载时用同样的方法轻拉，就能比较拉头顺不顺、链齿扣不扣得牢。')
    }
  ];

  function rows(texts) {
    return texts.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
  }

  const controls = $$('[data-zip-read], #inspect-parts').map(el =>
    words(el.dataset.en || el.textContent, el.dataset.zh));
  const nav = $$('[data-nav]').map(el => words(el.dataset.nav, el.dataset.navZh));
  Lab.readAll(() => rows([
    title, ...controls, ...nav, ...Object.values(copy),
    ...Object.values(samples).flatMap(sample => Object.values(sample)),
    ...Object.values(fixes).flatMap(fix => [fix.label, fix.parts])
  ]));
  Lab.readAll(() => {
    const closed = $$('.zip-detail:not([open])');
    closed.forEach(panel => { panel.open = true; });
    try { return $$('.zip-detail').flatMap(panel => Lab.blockTexts(panel)); }
    finally { closed.forEach(panel => { panel.open = false; }); }
  });
  const ui = Lab.UI;
  const stripQuizIcon = line => line.replace(/^[✅❌🎉]\s*/u, '');
  const quizCounters = Array.from({ length: quiz.length }, (_, i) => words(
    ui.q.en.replace('{n}', i + 1).replace('{t}', quiz.length),
    ui.q.zh.replace('{n}', i + 1).replace('{t}', quiz.length)));
  const quizScores = Array.from({ length: quiz.length + 1 }, (_, score) => words(
    stripQuizIcon(ui.done.en).replace('{s}', score).replace('{t}', quiz.length),
    stripQuizIcon(ui.done.zh).replace('{s}', score).replace('{t}', quiz.length)));
  if (Lab.collectAll) Lab.registerPool(rows([
    words(stripQuizIcon(ui.right.en), stripQuizIcon(ui.right.zh)), ui.nextQ, ui.again, ...quizCounters, ...quizScores,
    ...quiz.map(item => words(stripQuizIcon(ui.wrong.en) + item.options[item.answer].en,
      stripQuizIcon(ui.wrong.zh) + item.options[item.answer].zh)),
    ...quiz.flatMap(item => [item.q, ...item.options, item.explain])
  ]));

  const quizBox = $('#quiz');
  Lab.quiz(quizBox, quiz, { count: quiz.length, pool: quiz });
  const question = $('.qtext', quizBox);
  question.tabIndex = -1;
  const feedback = $('.feedback', quizBox);
  feedback.setAttribute('role', 'status');
  function readQuizFeedback() {
    const line = stripQuizIcon(feedback.textContent);
    feedback.dataset.readPara = JSON.stringify(line ? [line] : []);
  }
  quizBox.addEventListener('click', event => {
    if (event.target.closest('.opt')) $('.qnext', quizBox).focus({ preventScroll: true });
    if (event.target.closest('.qnext')) question.focus();
    readQuizFeedback();
  });
  Lab.onLang(() => {
    // Upcoming catalog entries are omitted from Lab.topic until the catalog is published.
    const crumb = $('.lab-nav .crumb');
    if (crumb && !Lab.topic) {
      let label = $('.zip-crumb', crumb);
      if (!label) {
        label = document.createElement('span');
        label.className = 't zip-crumb';
        crumb.append(label);
      }
      label.textContent = `/ ${L(title)}`;
      document.title = `${L(title)} · ${L(Lab.UI.home)}`;
    }
    const voice = $('.lab-nav .lab-voice');
    const theme = $('.lab-nav .lab-theme');
    voice.title = L(copy.voice);
    voice.setAttribute('aria-label', voice.title);
    theme.title = L(ui.theme);
    theme.setAttribute('aria-label', theme.title);
    photo.alt = L(copy.photo);
    readQuizFeedback();
    inspectCopy();
    trialCopy();
    setCopy('#save-status', saveMessage);
    renderRecords();
  });

  const sizes = new ResizeObserver(() => { drawInspect(); paintTrial(); });
  sizes.observe(inspectCanvas);
  sizes.observe(testCanvas);
  if (!reducedMotion.matches) startDemo();
  else { inspect.position = .72; drawInspect(); inspectCopy(); }
  paintTrial();
})();
