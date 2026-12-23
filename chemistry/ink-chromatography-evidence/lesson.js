(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const t = value => Lab.L(value);
  const origin = 1.4;
  const finish = 9.4;
  const pool = .62;
  const strips = [
    { name: pair('Reference A', '参照墨水 A'), positions: [.24, .50, .78] },
    { name: pair('Reference B', '参照墨水 B'), positions: [.34, .50, .64] },
    { name: pair('Mystery ink', '未知墨水'), positions: [.24, .50, .78] }
  ];
  const changedSolvent = [.32, .56, .64];
  const footerAlignment = pair('PEP Grade 9, Units 1 and 4 · Georgia S8P1a and S8P1c', '人教版九年级上册第 1、4 单元 · 佐治亚州 S8P1a、c');
  const dyes = [
    { shape: 'violet', name: pair('Violet band', '紫色色带'), color: '101,50,175' },
    { shape: 'pink', name: pair('Magenta band', '玫红色色带'), color: '179,30,90' },
    { shape: 'gold', name: pair('Amber band', '琥珀色色带'), color: '210,109,13' }
  ];
  const copy = {
    pause: pair('Pause', '暂停'),
    resume: pair('Play', '播放'),
    result: pair('Show result', '看实验结果'),
    start: pair('Show start', '看实验起点'),
    waiting: pair('Let the bands spread out, or move the progress slider forward.', '等色带拉开距离，也可以把进度滑块往前拖。'),
    adjust: pair('Align the rulers with the pencil line and wet edge to read the ratio.', '把标尺对准铅笔起点线和湿痕前沿，就能读出比移值。'),
    outside: pair('Keep the selected band between the two rulers.', '让选中的色带位于两把标尺之间。'),
    live: pair('These are live readings. Compare the inks after the run finishes.', '读数会随实验变化。等实验结束，再比较三份墨水。'),
    aligned: pair('Both rulers are aligned. The shorter bar shows the distance to the band.', '两把标尺都已对齐。较短的横条表示色带移动的距离。'),
    matched: pair('All three mystery bands line up with A. Only magenta lines up with B. The evidence supports A as a possible match.', '未知墨水的三条色带都与 A 对齐，只有玫红色色带与 B 对齐。这个结果表明，未知墨水可能和 A 相同。'),
    changed: pair('The mystery ink’s amber band now lines up with B. Use the same solvent for a fair comparison.', '未知墨水的琥珀色色带现在和 B 对齐了。要公平比较，就得用同一种溶剂。'),
    speechUnavailable: pair('Band audio needs a browser voice. The readings are shown above.', '朗读色带位置需要浏览器语音。读数显示在上方。'),
    speechFailed: pair('Band audio stopped. You can read the values above or play it again.', '朗读已停止。可以查看上方的读数，也可以再听一次。'),
    motionReplay: pair('Replay dye motion', '重看染料的移动'),
    motionStart: pair('Show dye at the start', '看染料的起点'),
    motionEnd: pair('Show dye at the end', '看染料的终点')
  };
  const speech = pair('The band center is {distance} centimeters from the origin. Its travel ratio is {ratio}.', '色带中心距起点 {distance} 厘米，比移值为 {ratio}。');

  const questions = [
    {
      q: pair('Which mark shows where the ink was spotted?', '哪条线标出原来点墨水的位置？'),
      options: [pair('The pencil origin line', '铅笔起点线'), pair('The solvent front', '溶剂前沿'), pair('The highest dye band', '最高的色带')],
      answer: 0,
      explain: pair('Both travel distances are measured from the pencil line where the ink was placed.', '铅笔起点线标出墨水原来的位置。两段移动距离都从这里量起。')
    },
    {
      q: pair('What does the solvent front mark?', '溶剂前沿表示什么？'),
      options: [pair('The center of the darkest band', '最深色带的中心'), pair('The farthest edge reached by the solvent', '溶剂到达的最远处'), pair('The bottom of the paper', '纸条的下端')],
      answer: 1,
      explain: pair('The solvent front is the leading wet edge. Marking it before the paper dries preserves that measurement.', '溶剂前沿就是湿痕的最前端。要趁纸没干时做记号，才能留下这个位置。')
    },
    {
      q: pair('Why does one dye travel farther than another on the same strip?', '在同一张纸条上，一种染料为什么比另一种走得远？'),
      options: [pair('It started at a higher mark', '它的起点更高'), pair('Its color changed when water reached it', '水一碰到它，它就变色了'), pair('It spent more time moving with the solvent', '它随溶剂移动的时间更长')],
      answer: 2,
      explain: pair('Dyes move with the solvent and sometimes stay on the damp paper. The longer they move with the solvent, the farther they travel.', '染料有时随溶剂移动，有时暂留在湿纸上。随溶剂移动的时间更长，就走得更远。')
    },
    {
      q: pair('What do several separated color bands tell you about the black ink?', '黑墨水分出了几条不同颜色的色带，说明了什么？'),
      options: [pair('The ink contains a mixture of dyes', '墨水里混有多种染料'), pair('The paper made new dyes', '纸生成了新的染料'), pair('Every ingredient in the ink is visible', '墨水里的所有成分都能看见')],
      answer: 0,
      explain: pair('Chromatography separates dyes that were already in the ink. Colorless ingredients may be invisible.', '纸色谱把墨水里原有的染料分开。没有颜色的成分可能看不见。')
    },
    {
      q: pair('A band moved 3 cm. The solvent front moved 6 cm. What is the travel ratio?', '色带中心移动了 3 厘米。溶剂前沿移动了 6 厘米。比移值是多少？'),
      options: [pair('2.00', '2.00'), pair('0.50', '0.50'), pair('3.00', '3.00')],
      answer: 1,
      explain: pair('Divide the band distance by the solvent-front distance. Three divided by six is one-half.', '色带移动距离除以溶剂前沿移动距离。3 除以 6，等于 0.50。')
    },
    {
      q: pair('Which setup gives the clearest comparison between two similar-looking inks?', '比较两份看起来一样的墨水，哪种做法最合适？'),
      options: [pair('Use different paper for each strip', '两张纸条用不同的纸'), pair('Keep the paper, solvent and run distance the same', '两张纸条用同样的纸和溶剂，让溶剂走同样远'), pair('Stop as soon as either strip shows a band', '任意一张纸条出现色带就立即停下')],
      answer: 1,
      explain: pair('Matched conditions let you compare how the inks behave with the same paper and solvent.', '纸、溶剂和移动距离相同，才能在相同条件下比较两份墨水。')
    },
    {
      q: pair('Three bands line up with a reference under matched conditions. Which conclusion fits?', '在相同条件下，三条色带和参照墨水都对齐了。哪个结论合适？'),
      options: [pair('The two inks must come from the same pen', '这两份墨水一定来自同一支笔'), pair('The comparison proves every ingredient is the same', '这次对比证明所有成分都相同'), pair('The reference is a possible match', '这份参照墨水可能与未知墨水相同')],
      answer: 2,
      explain: pair('Different dyes can overlap, and some ingredients are colorless. Test both inks in a second solvent for more evidence.', '不同染料可能叠在一起，无色成分也可能看不见。可用另一种溶剂重测两份墨水，寻找更多证据。')
    },
    {
      q: pair('Where should the ink dot start when the strip is placed in water?', '把纸条放进水里时，墨水点应当在哪里？'),
      options: [pair('Above the water level', '液面上方'), pair('At the very bottom of the glass', '玻璃杯底部'), pair('Just below the water level', '液面下方一点')],
      answer: 0,
      explain: pair('The solvent climbs from below the ink dot and carries dye along the paper.', '溶剂从墨水点的下方沿纸爬升，经过墨水点时把染料带走。')
    }
  ];

  const canvas = byId('ink-canvas');
  const ctx = canvas.getContext('2d');
  const plot = byId('ink-plot');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const timeInput = byId('ink-time');
  const mixInput = byId('ink-water-time');
  const sightInput = byId('ink-sight');
  const gripEls = { origin: byId('ink-origin-guide'), front: byId('ink-front-guide') };
  const rulers = { origin, front: finish, tracking: true };
  const stripButtons = all('[data-strip]');
  const bandButtons = all('[data-band]');
  const compareButtons = all('[data-condition]');
  const audioNote = byId('ink-audio-note');
  let audioMessage;
  let audioRequest = 0;
  const renderedText = new WeakMap();
  const comparisonRows = all('[data-compare]').map(el => {
    const output = el.querySelector('output');
    const track = el.querySelector('.ink-compare-track');
    const readings = dyes.map(() => {
      const reading = document.createElement('span');
      output.append(' ', reading);
      return reading;
    });
    const markers = dyes.map(dye => {
      const dot = document.createElement('i');
      dot.className = 'dye-mark ' + dye.shape;
      track.append(dot);
      return dot;
    });
    return { readings, markers };
  });
  const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
  const frontAt = progress => pool + (finish - pool) * Math.sqrt(progress);
  const bandAt = (strip, band, edge) => origin + Math.max(0, edge - origin) * strips[strip].positions[band];
  let progress = reduced.matches ? 1 : .018;
  let playing = !reduced.matches;
  let lastFrame = 0;
  let frame = 0;
  let visible = true;
  let selectedStrip = 2;
  let selectedBand = 1;
  let condition = 'water';
  let currentMeasure = null;
  let size = { width: 0, height: 0 };

  function bandsAreSeparated(strip, edge) {
    const [lower, middle, upper] = strips[strip].positions;
    const closest = Math.min(middle - lower, upper - middle);
    return (edge - origin) * closest * size.height / 10 > 13;
  }

  function seeded(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function stainTexture(dye, index) {
    const stamp = document.createElement('canvas');
    stamp.width = 200;
    stamp.height = 100;
    const brush = stamp.getContext('2d');
    const random = seeded(316 + 124 * index);
    brush.scale(1, .55);
    for (let i = 0; i < 52; i++) {
      const x = 33 + random() * 133;
      const y = 73 + random() * 37;
      const radius = 9 + random() * 25;
      const wash = brush.createRadialGradient(x, y, 0, x, y, radius);
      wash.addColorStop(0, 'rgba(' + dye.color + ',.18)');
      wash.addColorStop(.65, 'rgba(' + dye.color + ',.095)');
      wash.addColorStop(1, 'rgba(' + dye.color + ',0)');
      brush.fillStyle = wash;
      brush.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    }
    return stamp;
  }

  const stamps = ctx ? dyes.map(stainTexture) : [];
  const fibers = strips.map((_, i) => {
    const random = seeded(101 + i * 13);
    return Array.from({ length: 125 }, () => [random(), random(), random()]);
  });

  function marker(x, y, hue, shape) {
    const r = 5;
    ctx.fillStyle = 'rgb(' + hue + ')';
    ctx.strokeStyle = '#fff8ed';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    if (shape === 0) ctx.arc(x, y, r, 0, Math.PI * 2);
    if (shape === 1) {
      ctx.moveTo(x, y - r - 1);
      ctx.lineTo(x + r + 1, y);
      ctx.lineTo(x, y + r + 1);
      ctx.lineTo(x - r - 1, y);
    }
    if (shape === 2) {
      ctx.moveTo(x, y - r - 1);
      ctx.lineTo(x + r + 1, y + r);
      ctx.lineTo(x - r - 1, y + r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function paint(edge) {
    if (!ctx || !size.width || !size.height) return;
    const { width, height } = size;
    const y = cm => height * (1 - cm / 10);
    const cell = width / 3;
    const paperWidth = Math.min(128, cell * .77);
    const wetY = y(edge);
    const pencilY = y(origin);
    const poolY = y(pool);
    const top = y(9.77);
    const bottom = y(.23);
    ctx.clearRect(0, 0, width, height);
    strips.forEach((strip, i) => {
      const middle = cell * (i + .5);
      const left = middle - paperWidth / 2;
      const w = paperWidth;
      const active = selectedStrip === i;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(left, top, w, bottom - top, 4);
      ctx.shadowBlur = active ? 14 : 8;
      ctx.shadowOffsetY = 4;
      ctx.shadowColor = '#1c1227';
      const paper = ctx.createLinearGradient(left, 0, left + w, 0);
      paper.addColorStop(0, '#e7d5b8');
      paper.addColorStop(.13, '#fff1d6');
      paper.addColorStop(.66, '#fffaf0');
      paper.addColorStop(1, '#eddfc6');
      ctx.fillStyle = paper;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.clip();
      const wet = ctx.createLinearGradient(0, wetY - 2, 0, bottom);
      wet.addColorStop(0, '#75bfc765');
      wet.addColorStop(.04, '#b1dce366');
      wet.addColorStop(.65, '#8dcbd12f');
      wet.addColorStop(1, '#52a4b47a');
      ctx.fillStyle = wet;
      ctx.beginPath();
      ctx.moveTo(left, wetY + 1.3);
      ctx.bezierCurveTo(left + w * .24, wetY - 3, left + w * .7, wetY + .7, left + w, wetY);
      ctx.lineTo(left + w, bottom);
      ctx.lineTo(left, bottom);
      ctx.fill();
      ctx.strokeStyle = '#36675f79';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, wetY + 1.3);
      ctx.bezierCurveTo(left + w * .24, wetY - 3, left + w * .7, wetY + .7, left + w, wetY);
      ctx.stroke();
      for (const [fx, fy, length] of fibers[i]) {
        const sx = left + fx * w;
        const sy = top + fy * (bottom - top);
        ctx.fillStyle = length > .4 ? '#78583b22' : '#ffffffae';
        ctx.fillRect(sx, sy, 1 + 4 * length, .55);
      }

      ctx.strokeStyle = '#524b4fc4';
      ctx.beginPath();
      ctx.moveTo(left + 4, pencilY);
      ctx.lineTo(left + w - 4, pencilY);
      ctx.stroke();
      const travel = Math.max(0, edge - origin);
      const colored = clamp(travel / 1.85, 0, 1);
      if (colored > 0) {
        ctx.globalCompositeOperation = 'multiply';
        for (let j = 0; j < dyes.length; j++) {
          const spotY = y(bandAt(i, j, edge));
          const depth = 21 + progress * (13 + j * 5);
          ctx.globalAlpha = (.25 + .75 * colored) * (j === 2 ? .95 : 1);
          ctx.drawImage(stamps[j], middle - w * .51, spotY - depth / 2, w * 1.02, depth);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }

      const dotSize = 5.8 - colored * 3.7;
      const dot = ctx.createRadialGradient(middle, pencilY, 0, middle, pencilY, dotSize);
      dot.addColorStop(0, '#201327');
      dot.addColorStop(.74, '#25172de0');
      dot.addColorStop(1, '#25172d00');
      ctx.fillStyle = dot;
      ctx.fillRect(middle - dotSize, pencilY - dotSize, dotSize * 2, dotSize * 2);
      if (bandsAreSeparated(i, edge)) {
        dyes.forEach((dye, j) => {
          const bandY = y(bandAt(i, j, edge));
          if (active && j === selectedBand) {
            ctx.strokeStyle = '#503355';
            ctx.setLineDash([2, 3]);
            ctx.beginPath();
            ctx.moveTo(left + 6, bandY);
            ctx.lineTo(left + w - 6, bandY);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          marker(left + w - 12, bandY, dye.color, j);
        });
      }
      ctx.restore();

      ctx.strokeStyle = active ? '#ffefcb' : '#c3aeb2';
      ctx.lineWidth = active ? 1.7 : .85;
      ctx.beginPath();
      ctx.roundRect(left, top, w, bottom - top, 4);
      ctx.stroke();
      ctx.fillStyle = active ? '#ffefcd' : '#ad98b2';
      ctx.beginPath();
      ctx.roundRect(middle - 11, top - 4, 22, 6, 2);
      ctx.fill();
    });
    ctx.fillStyle = '#70c6e021';
    ctx.fillRect(5, poolY, width - 10, y(.04) - poolY);
    ctx.strokeStyle = '#b3f4ff82';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(5, poolY);
    ctx.lineTo(width - 5, poolY);
    ctx.stroke();
  }

  function updateSize() {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    size = { width: rect.width, height: rect.height };
    if (ctx && rect.width && rect.height) {
      canvas.width = Math.round(rect.width * scale);
      canvas.height = Math.round(rect.height * scale);
      ctx.setTransform(canvas.width / rect.width, 0, 0, canvas.height / rect.height, 0, 0);
      render();
    }
  }

  function pressed(buttons, property, value) {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset[property] === String(value))));
  }

  function put(el, value) {
    if (renderedText.get(el) === value) return;
    renderedText.set(el, value);
    el.textContent = value;
  }

  function centimeters(value) {
    return value.toFixed(1) + (Lab.lang === 'zh' ? ' 厘米' : ' cm');
  }

  function showAudioNote(message) {
    audioMessage = message;
    audioNote.hidden = !message;
    put(audioNote, message ? t(message) : '');
  }

  function updateMeasurement(edge) {
    if (rulers.tracking) rulers.front = edge;
    for (const name of Object.keys(gripEls)) {
      const ruler = gripEls[name];
      const pos = rulers[name];
      const control = ruler.firstElementChild;
      ruler.style.setProperty('--y', (100 - pos * 10) + '%');
      const display = pos.toFixed(1);
      if (control.getAttribute('aria-valuenow') !== display) control.setAttribute('aria-valuenow', display);
      const spoken = centimeters(pos);
      if (control.getAttribute('aria-valuetext') !== spoken) control.setAttribute('aria-valuetext', spoken);
    }

    const frontDistance = rulers.front - rulers.origin;
    const bandDistance = bandAt(selectedStrip, selectedBand, edge) - rulers.origin;
    const separated = bandsAreSeparated(selectedStrip, edge);
    const usable = separated && bandDistance >= 0 && bandDistance <= frontDistance && frontDistance > 0;
    const aligned = Math.abs(rulers.origin - origin) < .05 && Math.abs(rulers.front - edge) < .05;
    let note = progress === 1 ? copy.aligned : copy.live;
    if (!separated) note = copy.waiting;
    else if (!usable) note = copy.outside;
    else if (!aligned) note = copy.adjust;
    currentMeasure = usable && aligned ? { bandDistance, ratio: bandDistance / frontDistance } : null;
    put(byId('ink-band-distance'), separated && bandDistance >= 0 ? centimeters(bandDistance) : '—');
    put(byId('ink-front-distance'), frontDistance > 0 ? centimeters(frontDistance) : '—');
    put(byId('ink-ratio-value'), currentMeasure ? currentMeasure.ratio.toFixed(2) : '—');
    put(byId('ink-measure-note'), t(note));
    byId('ink-front-bar').style.width = clamp(frontDistance * 10, 0, 100) + '%';
    const bar = byId('ink-band-bar');
    bar.style.width = separated ? clamp(bandDistance * 10, 0, 100) + '%' : '0';
    bar.style.setProperty('--band-hue', 'var(--' + dyes[selectedBand].shape + ')');
    byId('ink-listen').disabled = !currentMeasure;
  }

  function render() {
    const edge = frontAt(progress);
    paint(edge);
    updateMeasurement(edge);
    const percent = Math.round(progress * 100);
    timeInput.value = percent;
    put(byId('ink-progress'), percent + '%');
    const playLabel = reduced.matches ? (progress < 1 ? copy.result : copy.start) : playing ? copy.pause : copy.resume;
    put(byId('ink-play-label'), t(playLabel));
  }

  function tick(now) {
    frame = 0;
    if (!playing || !visible) return;
    const elapsed = lastFrame ? Math.min(75, now - lastFrame) : 0;
    lastFrame = now;
    progress = Math.min(1, progress + elapsed / 9600);
    if (progress === 1) playing = false;
    render();
    schedule();
  }

  function schedule() {
    if (visible && playing && !frame) frame = requestAnimationFrame(tick);
  }

  function replay() {
    audioRequest++;
    showAudioNote();
    rulers.origin = origin;
    rulers.tracking = true;
    progress = reduced.matches ? 0 : .008;
    playing = !reduced.matches;
    lastFrame = 0;
    render();
    schedule();
  }

  byId('ink-play').addEventListener('click', () => {
    if (reduced.matches) {
      progress = progress < 1 ? 1 : 0;
      playing = false;
      render();
      return;
    }
    if (progress >= 1) { replay(); return; }
    playing = !playing;
    lastFrame = 0;
    render();
    schedule();
  });
  byId('ink-replay').addEventListener('click', replay);
  timeInput.addEventListener('input', () => {
    playing = false;
    progress = Number(timeInput.value) / 100;
    render();
  });
  stripButtons.forEach(button => button.addEventListener('click', () => {
    selectedStrip = Number(button.dataset.strip);
    pressed(stripButtons, 'strip', selectedStrip);
    render();
  }));
  bandButtons.forEach(button => button.addEventListener('click', () => {
    selectedBand = Number(button.dataset.band);
    pressed(bandButtons, 'band', selectedBand);
    render();
  }));

  function moveRuler(name, value) {
    playing = false;
    rulers.tracking = false;
    const target = name === 'origin' ? origin : frontAt(progress);
    rulers[name] = clamp(Math.round(value * 10) / 10, .6, 9.4);
    if (Math.abs(value - target) < .12) rulers[name] = target;
    render();
  }

  for (const name of Object.keys(gripEls)) {
    const guide = gripEls[name];
    const slider = guide.firstElementChild;
    const steps = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1, PageUp: 1, PageDown: -1 };
    let grabOffset = 0;
    slider.addEventListener('keydown', event => {
      let value;
      if (event.key === 'Home') value = .6;
      else if (event.key === 'End') value = 9.4;
      else if (event.key in steps) value = rulers[name] + steps[event.key];
      else return;
      event.preventDefault();
      // A deliberate key press should move by one tick even at an alignment mark.
      playing = false;
      rulers.tracking = false;
      rulers[name] = clamp(Math.round(value * 10) / 10, .6, 9.4);
      render();
    });
    slider.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      const rect = plot.getBoundingClientRect();
      grabOffset = event.clientY - (rect.top + rect.height * (1 - rulers[name] / 10));
      playing = false;
      rulers.tracking = false;
      slider.focus({ preventScroll: true });
      slider.setPointerCapture(event.pointerId);
      guide.classList.add('is-dragging');
      render();
    });
    slider.addEventListener('pointermove', event => {
      if (!slider.hasPointerCapture(event.pointerId)) return;
      const rect = plot.getBoundingClientRect();
      moveRuler(name, 10 * (1 - (event.clientY - grabOffset - rect.top) / rect.height));
    });
    slider.addEventListener('lostpointercapture', () => guide.classList.remove('is-dragging'));
  }
  byId('ink-align').addEventListener('click', () => {
    rulers.origin = origin;
    rulers.tracking = true;
    render();
  });
  byId('ink-listen').addEventListener('click', event => {
    // The read-aloud crawler clicks controls synthetically. Live numbers use the browser voice.
    if (!currentMeasure) return;
    const request = ++audioRequest;
    if (!window.speechSynthesis) {
      showAudioNote(copy.speechUnavailable);
      return;
    }
    showAudioNote();
    const language = Lab.lang;
    const name = t(strips[selectedStrip].name) + (language === 'zh' ? '，' : ', ') + t(dyes[selectedBand].name);
    const detail = Lab.fmt(speech, {
      distance: currentMeasure.bandDistance.toFixed(1),
      ratio: currentMeasure.ratio.toFixed(2)
    });
    speakLiveValue(name + (language === 'zh' ? '。' : '. ') + detail, {
      onend: ok => {
        if (request === audioRequest && Lab.lang === language && !ok) showAudioNote(copy.speechFailed);
      }
    });
  });

  function updateComparison() {
    pressed(compareButtons, 'condition', condition);
    const changed = condition !== 'water';
    comparisonRows.forEach(({ markers, readings }, i) => {
      const positions = i === 2 && changed ? changedSolvent : strips[i].positions;
      positions.forEach((position, j) => {
        markers[j].style.setProperty('--pos', position * 100 + '%');
        put(readings[j], t(dyes[j].name) + ' ' + position.toFixed(2));
      });
    });
    put(byId('ink-compare-note'), t(changed ? copy.changed : copy.matched));
  }
  compareButtons.forEach(button => button.addEventListener('click', () => {
    condition = button.dataset.condition;
    updateComparison();
  }));
  sightInput.addEventListener('input', () => {
    const value = sightInput.value + '%';
    byId('ink-compare-rows').style.setProperty('--sight', value);
    put(byId('ink-sight-value'), value);
  });

  const molecule = byId('ink-molecule');
  const motionEnd = byId('ink-motion-end');
  const motionReplay = byId('ink-motion-replay');
  const motionDuration = 3600;
  let motionFrame = 0;
  let motionElapsed = motionDuration;
  let motionStart = 0;
  function drawMolecule() {
    const fraction = Number(mixInput.value) / 100;
    const cycles = 4 * motionElapsed / motionDuration;
    const elapsed = cycles % 1;
    const totalMoving = Math.floor(cycles) * fraction + Math.min(elapsed, fraction);
    const shift = elapsed < fraction ? 0 : Math.min((elapsed - fraction) / .08, (1 - elapsed) / .08, 1);
    molecule.style.setProperty('--x', (5 + 90 * totalMoving / 4) + '%');
    molecule.style.setProperty('--drop', shift * 47 + 'px');
    motionEnd.style.setProperty('--x', (5 + 90 * fraction) + '%');
    put(byId('ink-water-percent'), mixInput.value + '%');
    put(motionReplay, t(reduced.matches ? (motionElapsed === 0 ? copy.motionEnd : copy.motionStart) : copy.motionReplay));
  }

  function tickMolecule(now) {
    motionElapsed = Math.min(motionDuration, Math.max(0, now - motionStart));
    drawMolecule();
    if (motionElapsed < motionDuration) motionFrame = requestAnimationFrame(tickMolecule);
  }

  function replayMolecule() {
    cancelAnimationFrame(motionFrame);
    if (reduced.matches) {
      motionElapsed = motionElapsed === 0 ? motionDuration : 0;
      drawMolecule();
      return;
    }
    motionStart = performance.now();
    tickMolecule(motionStart);
  }

  mixInput.addEventListener('input', () => {
    if (reduced.matches) motionElapsed = motionDuration;
    drawMolecule();
  });
  motionReplay.addEventListener('click', replayMolecule);

  new ResizeObserver(updateSize).observe(canvas);
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === canvas) {
        visible = entry.isIntersecting;
        lastFrame = 0;
        schedule();
      } else if (entry.isIntersecting) {
        if (!reduced.matches) replayMolecule();
        visibility.unobserve(entry.target);
      }
    }
  });
  visibility.observe(canvas);
  visibility.observe(molecule.closest('.ink-motion-card'));
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      playing = false;
      progress = 1;
      cancelAnimationFrame(motionFrame);
      motionElapsed = motionDuration;
    }
    render();
    drawMolecule();
  });

  Lab.onLang(() => {
    all('[data-label-zh]').forEach(el => {
      if (!el.dataset.labelEn) el.dataset.labelEn = el.getAttribute('aria-label');
      el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.labelZh : el.dataset.labelEn);
    });
    all('[data-alt-zh]').forEach(el => {
      if (!el.dataset.altEn) el.dataset.altEn = el.alt;
      el.alt = Lab.lang === 'zh' ? el.dataset.altZh : el.dataset.altEn;
    });
    const voiceControl = document.querySelector('.lab-voice');
    const voiceLabel = t(pair('Read-aloud voice', '朗读声音'));
    if (voiceControl) voiceControl.title = voiceControl.ariaLabel = voiceLabel;
    const themeControl = document.querySelector('.lab-theme');
    if (themeControl) themeControl.title = themeControl.ariaLabel = t(Lab.UI.theme);
    const footerStandard = document.querySelector('.lab-footer > p');
    if (footerStandard) put(footerStandard, t(footerAlignment));
    render();
    updateComparison();
    drawMolecule();
    showAudioNote(audioMessage);
  });

  Lab.ready(() => {
    const quiz = byId('ink-quiz-box');
    Lab.quiz(quiz, questions, { count: questions.length });
    const question = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback');
    const explanation = quiz.querySelector('.explain');
    const next = quiz.querySelector('.qnext');
    question.tabIndex = -1;
    feedback.id = 'ink-quiz-feedback';
    explanation.id = 'ink-quiz-explanation';
    next.setAttribute('aria-describedby', feedback.id + ' ' + explanation.id);
    quiz.addEventListener('click', event => {
      if (event.detail !== 0) return;
      if (event.target.matches('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
    // The shared page reader collects prose blocks. Include controls and finite hidden states as well.
    const languages = ['en', 'zh'];
    const readRows = texts => texts.flatMap(text => languages.map(lang => [text[lang], lang]));
    const quizFeedback = questions.map(({ options, answer }) =>
      pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh));
    Lab.readAll(() => {
      const labels = all('[data-ink-read]').map(el =>
        pair(el.dataset.speechEn ?? el.dataset.en, el.dataset.speechZh ?? el.dataset.zh));
      const sections = all('[data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh));
      const nested = all('.ink-deeper p').map(el => pair(el.dataset.en, el.dataset.zh));
      return readRows([
        ...labels, ...sections, ...nested, footerAlignment,
        ...Object.values(copy), Lab.UI.right, Lab.UI.again, Lab.UI.nextQ, ...quizFeedback
      ]);
    });
    if (Lab.collectAll) {
      Lab.registerPool(readRows(questions.flatMap(question => [question.q, ...question.options, question.explain])));
    }
    updateSize();
    render();
    schedule();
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
