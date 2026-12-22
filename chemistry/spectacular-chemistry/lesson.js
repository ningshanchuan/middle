(() => {
  'use strict';

  const $ = Lab.$;
  const $$ = Lab.$$;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const words = [];
  function text(en, zh) {
    const pair = { en, zh };
    words.push(pair);
    return pair;
  }

  const numberLabels = (max, en, zh) => Array.from({ length: max + 1 }, (_, n) => ({ en: en(n), zh: zh(n) }));
  const degrees = numberLabels(42, n => n + ' °C', n => n + ' 摄氏度');
  const percent = numberLabels(100, n => n + '%', n => '百分之 ' + n);
  const seconds = numberLabels(40, n => n + ' s', n => n + ' 秒');
  const minutes = numberLabels(15, n => n + ' min', n => n + ' 分钟');
  const hours = numberLabels(6, n => n + ' h', n => n + ' 小时');
  const layers = numberLabels(3, n => n + (n === 1 ? ' layer' : ' layers'), n => n + ' 层');
  const zoomLabels = Array.from({ length: 9 }, (_, i) => {
    const zoom = 1 + i / 4;
    return { en: zoom + '×', zh: zoom + ' 倍' };
  });
  const brightness = numberLabels(100, n => 'Relative brightness ' + n + '%', n => '相对亮度 ' + n + '%');
  const foamCopy = [
    text('Peroxide starts breaking down.', '过氧化氢开始分解。'),
    text('All three mixes release oxygen.', '三组都在放出氧气。'),
    text('The iodide tower fills first.', '碘化钾组最先升到顶。'),
    text('Two towers have reached the top.', '已有两组升到顶。'),
    text('All three have released the same amount of oxygen.', '三组最终放出的氧气一样多。')
  ];
  const crystalCopy = [
    text('The drops start to cool.', '两滴溶液开始降温。'),
    text('Particles join the seed first.', '粒子先附着在晶种上。'),
    text('New crystals also appear on the right.', '右边也长出了新的晶体。')
  ];
  const shapes = {
    salt: text('Salt often grows in cubes.', '食盐晶体常呈立方体。'),
    sugar: text('Rock candy can form slanted faces.', '冰糖晶体可以长出倾斜的晶面。'),
    alum: text('Alum can grow with eight triangular faces.', '明矾可以长成有八个三角形晶面的晶体。'),
    snow: text('This snowflake has six main branches.', '这片雪花有六条主枝。')
  };
  const growthCopy = {
    garden: {
      caption: text('Follow the growing tube tips.', '留意小管顶端怎样往上长。'),
      steps: [
        text('Solid walls form around the salt.', '盐粒周围生成固体薄壁。'),
        text('Water moves in. The walls break.', '水进入，薄壁破裂。'),
        text('New solid forms at the tips.', '小管顶端生成新的固体。')
      ]
    },
    silver: {
      caption: text('Follow the branches on the copper wire and watch the liquid turn blue.', '观察铜丝上的分枝，以及溶液怎样变蓝。'),
      steps: [
        text('Copper meets dissolved silver ions.', '铜遇到溶液里的银离子。'),
        text('Silver grows on the wire. Copper ions enter the liquid.', '银在铜丝上生长。铜离子进入溶液。'),
        text('Silver branches spread. Copper ions color the liquid blue.', '银色分枝伸展开，铜离子让溶液显蓝色。')
      ]
    }
  };
  const heatCopy = [
    text('Both packs start at the same temperature.', '两个暖袋起初温度相同。'),
    text('Without a sleeve, both packs cool at the same rate.', '都没有保温套时，两组冷却得一样快。'),
    text('The test pack retains heat longer.', '测试组保暖更久。')
  ];
  const heatTarget = text('Target · 35 °C at ten minutes', '目标 · 十分钟后至少 35 摄氏度');
  const heatAward = text('★ Target reached. Your sleeve keeps the pack warm.', '★ 达成目标。保温套留住了暖意。');

  const shown = new WeakMap();
  function fill(id, pair) {
    const node = document.getElementById(id);
    const value = Lab.L(pair);
    if (shown.get(node) === value && node.textContent) return;
    shown.set(node, value);
    node.textContent = value;
  }
  function updateRange(input, value, label) {
    if (input.valueAsNumber !== value) input.value = value;
    const spoken = Lab.L(label);
    if (input.getAttribute('aria-valuetext') !== spoken) input.setAttribute('aria-valuetext', spoken);
    fill(input.id + 'Value', label);
  }

  // Keep each preview finite and off the animation loop after leaving the viewport.
  // Moving any control takes over the model immediately.
  const previews = [];
  function timeline(stage, id, button, previewStart, duration, render, finish = () => {}) {
    const input = document.getElementById(id);
    const end = Number(input.max);
    let value = Number(input.value);
    let frame = 0;
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function show(at) {
      value = at;
      render(value, input);
    }
    function play(from, user) {
      stop();
      if (reducedMotion.matches) {
        show(end);
        if (user) finish();
        return;
      }
      const start = performance.now();
      function step(now) {
        const progress = clamp((now - start) / duration);
        show(from + (end - from) * progress);
        if (progress < 1) frame = requestAnimationFrame(step);
        else {
          frame = 0;
          if (user) finish();
        }
      }
      show(from);
      frame = requestAnimationFrame(step);
    }
    const preview = { stage: $(stage), played: false, stop, start: () => play(previewStart, false) };
    previews.push(preview);
    input.addEventListener('input', () => {
      preview.played = true;
      stop();
      show(Number(input.value));
      finish();
    });
    $(button).addEventListener('click', () => {
      preview.played = true;
      play(0, true);
    });
    return {
      refresh: () => show(value),
      takeOver() {
        preview.played = true;
        stop();
      }
    };
  }

  const glowDisplay = $('#glowDisplay');
  const glowTemp = $('#glowTemp');
  const glowTime = $('#glowTime');
  const glowCaptions = {
    fresh: text('The intact glass vial keeps the two liquids apart.', '完整的玻璃小管把两种液体隔开。'),
    lit: text('Watch the glow spread from the break in the inner glass vial.', '观察亮光怎样从玻璃小管裂开的地方向两端扩散。')
  };
  let glowMixed = true;
  const glowPreview = {
    stage: glowDisplay,
    played: false,
    stop: () => glowDisplay.classList.remove('igniting'),
    start: () => glowDisplay.classList.add('igniting')
  };
  previews.push(glowPreview);

  function watchExhibits() {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const exhibit = previews.find(item => item.stage === entry.target);
        if (!entry.isIntersecting) exhibit.stop();
        else if (!exhibit.played && !reducedMotion.matches) {
          exhibit.played = true;
          exhibit.start();
        }
      }
    }, { threshold: [.3] });
    previews.forEach(exhibit => observer.observe(exhibit.stage));
    reducedMotion.addEventListener('change', ({ matches }) => {
      if (matches) previews.forEach(exhibit => exhibit.stop());
    });
  }

  function paintGlow() {
    const temp = Number(glowTemp.value);
    const time = Number(glowTime.value);
    // Model only. A warmer stick starts brighter and consumes its reactants faster.
    const rate = 2 ** ((temp - 20) / 22);
    const shine = .6 * rate * Math.exp(-.29 * rate * time);
    const reading = glowMixed ? Math.round(100 * Math.min(1, shine)) : 0;
    glowDisplay.classList.toggle('unmixed', !glowMixed);
    glowDisplay.style.setProperty('--shine', reading / 100);
    updateRange(glowTemp, temp, degrees[temp]);
    updateRange(glowTime, time, hours[time]);
    fill('glowReading', brightness[reading]);
    fill('glowCaption', glowCaptions[glowMixed ? 'lit' : 'fresh']);
  }

  [glowTemp, glowTime].forEach(input => input.addEventListener('input', () => {
    glowPreview.played = true;
    glowPreview.stop();
    if (input === glowTime) glowMixed = true;
    paintGlow();
  }));
  $('#glowBend').addEventListener('click', () => {
    glowPreview.played = true;
    glowMixed = true;
    glowTime.value = 0;
    paintGlow();
    glowPreview.stop();
    if (!reducedMotion.matches) {
      // Restart the cutaway even when the student bends another fresh stick mid-animation.
      void glowDisplay.offsetWidth;
      glowPreview.start();
    }
  });
  $('#glowReset').addEventListener('click', () => {
    glowPreview.played = true;
    glowPreview.stop();
    glowMixed = false;
    glowTime.value = 0;
    paintGlow();
  });
  $('.tube-wave', glowDisplay).addEventListener('animationend', glowPreview.stop);

  const foamTowers = $$('.foam-fill');
  const foamEnd = [38, 15, 5];
  const foam = timeline('#foam .ex-stage', 'foamTime', '#foamPlay', 0, 4200, (time, input) => {
    foamTowers.forEach((tower, i) => {
      const step = Math.min(1, time / foamEnd[i]);
      tower.style.setProperty('--fill', 1 - (1 - step) ** 2);
    });
    const state = time >= 38 ? 4 : time >= 15 ? 3 : time >= 5 ? 2 : time > 0 ? 1 : 0;
    const shownTime = Math.round(time);
    updateRange(input, shownTime, seconds[shownTime]);
    fill('foamReading', foamCopy[state]);
  });

  const droplets = timeline('#crystals .ex-stage', 'crystalTime', '#crystalPlay', 22, 4000, (value, input) => {
    crystalStage = value * .03;
    crystalScene();
    const shownValue = Math.round(value);
    updateRange(input, shownValue, percent[shownValue]);
    fill('crystalReading', crystalCopy[value < 30 ? 0 : value < 75 ? 1 : 2]);
  });

  function paintShape() {
    const zoom = $('#shapeZoom');
    shapeZoom = Number(zoom.value);
    updateRange(zoom, shapeZoom, zoomLabels[(shapeZoom - 100) / 25]);
    fill('shapeReading', shapes[shape]);
    shapeScene();
  }

  $('#shapeZoom').addEventListener('input', paintShape);
  $$('[data-shape]').forEach(button => button.addEventListener('click', () => {
    shape = button.dataset.shape;
    $$('[data-shape]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    paintShape();
  }));

  const growth = timeline('#garden .ex-stage', 'gardenTime', '#gardenPlay', 33, 4000, (value, input) => {
    exhibitGrowth = value * .03;
    const { caption, steps } = growthCopy[exhibit];
    const shownValue = Math.round(value);
    updateRange(input, shownValue, percent[shownValue]);
    fill('gardenCaption', caption);
    fill('gardenReading', steps[value < 35 ? 0 : value < 58 ? 1 : 2]);
    gardenScene();
  });

  [['#gardenMode', 'garden'], ['#silverMode', 'silver']].forEach(([id, key]) => {
    $(id).addEventListener('click', () => {
      growth.takeOver();
      exhibit = key;
      $('#gardenMode').setAttribute('aria-pressed', String(key === 'garden'));
      $('#silverMode').setAttribute('aria-pressed', String(key === 'silver'));
      growth.refresh();
    });
  });

  const heatSleeve = $('#heatSleeve');
  const packs = $$('.pack-lane');
  let earnedStar = false;
  // Newton-style cooling in a 20 °C room. The layer constants are illustrative.
  const coolingRate = [.101, .065, .038, .024];
  const packTemperature = (time, layer) => 20 + 22 * Math.exp(-coolingRate[layer] * time);
  function checkHeatTarget() {
    if (!earnedStar && Number($('#heatTime').value) >= 10 && packTemperature(10, Number(heatSleeve.value)) >= 35) {
      earnedStar = true;
      fill('heatStar', heatAward);
    }
  }
  const cooling = timeline('#heat .ex-stage', 'heatTime', '#heatPlay', 0, 3800, (time, input) => {
    const layer = Number(heatSleeve.value);
    const shownTime = Math.round(time);
    updateRange(heatSleeve, layer, layers[layer]);
    updateRange(input, shownTime, minutes[shownTime]);
    [0, layer].forEach((count, i) => {
      const temp = packTemperature(time, count);
      fill(i === 0 ? 'packBare' : 'packCoat', degrees[Math.round(temp)]);
      packs[i].style.setProperty('--warmth', (temp - 20) / 22);
    });
    const sleeve = $('.pack', packs[1]);
    sleeve.classList.toggle('sleeved', layer > 0);
    sleeve.style.setProperty('--layers', layer);
    fill('heatReading', heatCopy[time === 0 ? 0 : layer === 0 ? 1 : 2]);
    fill('heatStar', earnedStar ? heatAward : heatTarget);
  }, checkHeatTarget);
  heatSleeve.addEventListener('input', () => {
    cooling.takeOver();
    cooling.refresh();
    checkHeatTarget();
  });

  const clamp = value => Math.max(0, Math.min(1, value));
  function sphere(ctx, x, y, r, edge, middle) {
    const fill = ctx.createRadialGradient(x - r * .24, y - r * .3, 0, x, y, r);
    fill.addColorStop(0, middle);
    fill.addColorStop(1, edge);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  }
  function polygon(ctx, points, color) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.stroke();
  }
  function line(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.stroke();
  }
  function scene(id, paint) {
    const canvas = $(id);
    const ctx = canvas.getContext('2d');
    function render() {
      const { width, height } = canvas.getBoundingClientRect();
      if (!ctx || width < 1 || height < 1) return;
      const density = Math.min(2, window.devicePixelRatio || 1);
      const pixelsWide = Math.round(width * density);
      const pixelsHigh = Math.round(height * density);
      if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
        canvas.width = pixelsWide;
        canvas.height = pixelsHigh;
      }
      ctx.setTransform(density, 0, 0, density, 0, 0);
      const backdrop = ctx.createLinearGradient(0, 0, width, height);
      backdrop.addColorStop(0, '#1a1835');
      backdrop.addColorStop(1, '#30325b');
      ctx.fillStyle = backdrop;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#cbccff29';
      for (let x = 14; x < width; x += 19) {
        for (let y = 14; y < height; y += 19) ctx.fillRect(x, y, 1, 1);
      }
      paint(ctx, width, height);
    }
    new ResizeObserver(render).observe(canvas);
    return render;
  }
  function crystal(ctx, x, y, radius, kind) {
    if (radius < 1) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, radius);
    ctx.strokeStyle = '#edfdffdb';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = .018;
    if (kind === 'alum') {
      const top = [0, -1], left = [-.9, -.12], ridge = [.28, .13], right = [.88, -.22], bottom = [0, .93];
      polygon(ctx, [top, left, ridge], '#a5edde');
      polygon(ctx, [top, ridge, right], '#d4fff6');
      polygon(ctx, [left, ridge, bottom], '#458695');
      polygon(ctx, [ridge, bottom, right], '#67c9ca');
    } else if (kind === 'snow') {
      ctx.strokeStyle = '#c7f4ff';
      ctx.lineWidth = .045;
      for (let i = 0; i < 6; i++) {
        line(ctx, [[0, 0], [0, -1]]);
        for (const length of [.4, .65, .86]) {
          line(ctx, [[-.17, -length - .13], [0, -length], [.17, -length - .13]]);
        }
        ctx.rotate(Math.PI / 3);
      }
    } else {
      const shear = kind === 'sugar' ? .28 : 0;
      const height = kind === 'sugar' ? .88 : .61;
      const top = [[-.65 + shear,-height],[.33 + shear,-height-.2],[.77 + shear,-height+.19],[-.16 + shear,-height+.39]];
      const base = [[-.65,.63],[.33,.43],[.77,.82],[-.16,1.02]];
      polygon(ctx, [top[0], top[3], base[3], base[0]], '#747dcc');
      polygon(ctx, [top[3], top[2], base[2], base[3]], '#9da9f2');
      polygon(ctx, top, '#e2e8ff');
    }
    ctx.restore();
  }

  let crystalStage = 1.8;
  let shape = "salt";
  let shapeZoom = 150;
  const shapeScene = scene('#shapeCanvas', (ctx, width, height) => {
    const x = width / 2;
    const y = height / 2;
    sphere(ctx, x, y, 70, '#43377200', '#8278bc8f');
    ctx.strokeStyle = '#c1b7ff58';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.arc(x, y, Math.min(height / 2 - 6, 65), 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
    const scale = Math.min(width, height) * (.13 + (shapeZoom - 100) / 870);
    crystal(ctx, x, y, scale, shape);
  });

  const crystalScene = scene('#crystalCanvas', (ctx, width, height) => {
    const r = Math.min(width * .217, height * .41);
    const y = height * .5;
    for (const side of [0, 1]) {
      const x = width * (side ? .745 : .255);
      const growth = clamp((crystalStage - (side ? 2.15 : .85)) / (side ? .85 : 1.85));
      sphere(ctx, x, y, r, '#8b99deaa', '#443f70');
      sphere(ctx, x, y + 1, r - 3, '#29375f', '#597b9890');
      ctx.strokeStyle = '#b6e5fd9c';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(x, y, r - 5, Math.PI * 1.09, Math.PI * 1.63);
      ctx.stroke();
      for (let i = 0; i < 30; i++) {
        const angle = i * 2.39996;
        const distance = (.24 + .66 * Math.sqrt(i / 30)) * r;
        const towardCenter = i < 15 ? growth : growth * .13;
        const dx = Math.cos(angle) * distance * (1 - .7 * towardCenter);
        const dy = Math.sin(angle) * distance * (1 - .7 * towardCenter);
        ctx.globalAlpha = 1 - towardCenter * .88;
        sphere(ctx, x + dx, y + dy, 1.5 + i % 3 * .32, '#9bd5e355', '#d5f4ff');
      }
      ctx.globalAlpha = 1;
      if (side) {
        crystal(ctx, x - .31 * r, y + .14 * r, growth * r * .23, 'alum');
        crystal(ctx, x + .21 * r, y - .22 * r, growth * r * .19, 'alum');
      } else {
        crystal(ctx, x, y, (Math.max(.093, growth * .5)) * r, 'alum');
      }
    }
  });
  let exhibit = "garden";
  let exhibitGrowth = 2.46;
  const gardenTubes = [
    { x: -.32, lean: -.15, rise: .62, phase: .8, light: '#a3e9ec', shade: '#388da4' },
    { x: -.17, lean: -.05, rise: .83, phase: 2, light: '#ecaee0', shade: '#8b519c' },
    { x: .015, lean: .13, rise: 1, phase: .3, light: '#a7eed0', shade: '#3c9994' },
    { x: .13, lean: .13, rise: .72, phase: 2.9, light: '#b5bdff', shade: '#685bad' },
    { x: .30, lean: .11, rise: .86, phase: .2, light: '#ffd4a7', shade: '#b27479' }
  ];
  function drawGarden(ctx, width, height, left, top, bottom) {
    const span = Math.min(width * .68, height * 1.12);
    gardenTubes.forEach((tube, index) => {
      const x = left + tube.x * span;
      const y = bottom - 9 + index % 2 * 3;
      const rise = (bottom - top - 24) * tube.rise;
      const progress = clamp((exhibitGrowth - 1.65) / 1.35);
      const points = Array.from({ length: 28 }, (_, i) => {
        const t = i / 27 * progress;
        return [x + t * tube.lean * span + Math.sin(t * 14 + tube.phase) * t * span * .08, y - t * rise];
      });
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = tube.shade;
      ctx.lineWidth = 12;
      line(ctx, points);
      ctx.strokeStyle = tube.light;
      ctx.globalAlpha = .85;
      ctx.lineWidth = 3;
      line(ctx, points.map(([px, py]) => [px - 2, py]));
      ctx.globalAlpha = 1;
      const [tipX, tipY] = points.at(-1);
      sphere(ctx, tipX, tipY, 5 + (1 - progress) * 3, tube.shade, tube.light);
      if (exhibitGrowth > .1 && exhibitGrowth < 2.75) {
        ctx.strokeStyle = exhibitGrowth < 1.2 ? tube.light : '#d7eaff8f';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(tipX, tipY, 10, 6, 0, .1, Math.PI * 1.68);
        ctx.stroke();
      }
    });
  }
  function branch(ctx, x, y, length, angle, depth, progress) {
    if (progress <= 0 || depth < 0) return;
    const reach = length * clamp(progress);
    const endX = x + Math.cos(angle) * reach;
    const endY = y + Math.sin(angle) * reach;
    ctx.lineWidth = 1 + depth * .65;
    ctx.strokeStyle = depth > 1 ? '#dcf5ff' : '#bcd9ed';
    line(ctx, [[x, y], [endX, endY]]);
    branch(ctx, endX, endY, length * .57, angle - .49, depth - 1, (progress - .55) * 1.18);
    branch(ctx, endX, endY, length * .63, angle + .7, depth - 1, (progress - .62) * 1.1);
  }
  function drawSilver(ctx, width, height, left, top, bottom) {
    const span = Math.min(width * .64, height * 1.06);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#d48d79';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(left + span * .29, top + 3);
    ctx.bezierCurveTo(left - span * .55, height * .4, left + span * .4, height * .6, left - span * .24, bottom - 11);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const p = (i + 1) / 14;
      const q = 1 - p;
      const x = left + span * (.29 * q ** 3 - .55 * 3 * q ** 2 * p + .4 * 3 * q * p ** 2 - .24 * p ** 3);
      const y = (top + 3) * q ** 3 + height * .4 * 3 * q ** 2 * p + height * .6 * 3 * q * p ** 2 + (bottom - 11) * p ** 3;
      const tilt = (i % 2 ? Math.PI : 0) + Math.sin(i * 7) * .55;
      const growth = exhibitGrowth < 2 ? exhibitGrowth * .41 : .82 + (exhibitGrowth - 2) * 2;
      branch(ctx, x, y, span * (.18 + .045 * (i % 3)), tilt, 3, growth - i * .02);
    }
  }
  const gardenScene = scene('#gardenCanvas', (ctx, width, height) => {
    const left = width / 2;
    const top = height * .13;
    const bottom = height * .88;
    const radius = Math.min(width * .44, height * .95);
    const liquid = ctx.createLinearGradient(0, top, 0, bottom);
    liquid.addColorStop(0, '#779bce15');
    liquid.addColorStop(1, exhibit === 'silver' ? `rgba(69,162,244,${.14 + .6 * clamp((exhibitGrowth - 1) / 2)})` : '#936ed254');
    ctx.beginPath();
    ctx.roundRect(left - radius, top, radius * 2, bottom - top, [8, 8, 24, 24]);
    ctx.fillStyle = liquid;
    ctx.fill();
    ctx.strokeStyle = '#c0c7fa80';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (exhibit === 'garden') drawGarden(ctx, width, height, left, top, bottom);
    else drawSilver(ctx, width, height, left, top, bottom);
  });
  function focusQuietly(node) {
    node.focus({ preventScroll: true });
    const bounds = node.getBoundingClientRect();
    if (bounds.bottom > window.innerHeight || bounds.top < 60) {
      node.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  const photoDescriptions = [
    text('Purple, green, orange, and blue glow sticks against black.', '黑色背景上，荧光棒发出紫、绿、橙、蓝四种颜色的光。'),
    text('A clear alum crystal with broad, flat faces.', '一颗透明的明矾晶体，有几块宽而平整的晶面。'),
    text('Thin blue-green tubes growing up inside a test tube.', '试管里，细细的蓝绿色小管向上生长。')
  ];

  const quiz = [
    {
      q: text('Where does the glow stick’s light come from?', '荧光棒发出的光来自哪里？'),
      options: [text('Energy from a chemical reaction', '化学反应释放的能量'), text('Hot plastic', '发烫的塑料'), text('Light stored inside the tube', '预先储存在管里的光')], answer: 0,
      explain: text('The reaction gives energy to a dye. The dye releases some energy as light.', '反应把能量传给染料，染料再以光的形式释放部分能量。')
    },
    {
      q: text('Which glow stick is likely brighter right after bending?', '刚弯折时，哪根荧光棒通常更亮？'),
      options: [text('The warmer one', '温度较高的那根'), text('The cooler one', '温度较低的那根'), text('Both are always equally bright', '两根始终一样亮')], answer: 0,
      explain: text('The warmer stick reacts faster. It shines brighter at first and fades sooner.', '温度较高，反应较快。它一开始更亮，也更快变暗。')
    },
    {
      q: text('Why does yeast speed up the foam race?', '为什么加了酵母，泡沫上升得更快？'),
      options: [text('Yeast supplies catalase', '酵母提供过氧化氢酶'), text('Yeast is the source of the oxygen', '氧气来自酵母'), text('The yeast makes more peroxide', '酵母生成了更多过氧化氢')], answer: 0,
      explain: text('Catalase speeds up peroxide breakdown. Oxygen comes from the peroxide.', '过氧化氢酶加快过氧化氢分解。氧气来自过氧化氢。')
    },
    {
      q: text('Why did one foam column reach the top first?', '为什么有一组泡沫先升到顶？'),
      options: [text('Oxygen was released faster', '氧气放出得更快'), text('The catalyst became extra oxygen', '催化剂变成了额外的氧气'), text('It started with more peroxide', '它一开始有更多过氧化氢')], answer: 0,
      explain: text('The three groups start with the same amount of peroxide and release the same total amount of oxygen. The catalyst changes how quickly oxygen is released.', '三组的过氧化氢用量相同，最终放出的氧气一样多。催化剂改变了氧气放出的速度。')
    },
    {
      q: text('Why can cooling a saturated alum drop lead to crystals?', '饱和明矾溶液冷却后，为什么能长出晶体？'),
      options: [text('Less alum can stay dissolved', '能留在溶液里的明矾变少了'), text('Alum changes into ice', '明矾变成了冰'), text('Cooling makes more alum', '降温生成了更多明矾')], answer: 0,
      explain: text('Extra dissolved alum can join a crystal. A seed gives it a place to start.', '多出来的明矾能进入晶体。晶种提供了一个生长起点。')
    },
    {
      q: text('What builds the wall of a chemical garden tube?', '化学花园里，细管的管壁是怎样长出来的？'),
      options: [text('A new solid forms where solutions meet', '两种溶液相遇，生成新的固体'), text('A living root grows', '活的植物长出了根'), text('The water freezes', '水结成了冰')], answer: 0,
      explain: text('When the wall breaks, escaping liquid meets the outer solution. More solid forms there.', '管壁破裂后，流出的液体遇到外面的溶液，又生成新的固体。')
    },
    {
      q: text('What gets displaced as the silver tree grows?', '银树生长时，哪种金属被置换出来？'),
      options: [text('Silver leaves the solution as a solid', '银从溶液里变成固体'), text('Copper leaves the solution as a solid', '铜从溶液里变成固体'), text('The copper wire turns into silver atoms', '铜丝变成了银原子')], answer: 0,
      explain: text('Silver ions become solid silver. Copper takes their place as dissolved copper ions.', '银离子变成固态银。铜变成铜离子进入溶液。')
    },
    {
      q: text('Which observation directly shows that energy left a reaction as heat?', '哪种现象能直接说明反应以热的形式向外传递能量？'),
      options: [text('The nearby water warmed up', '旁边的水变暖了'), text('A dye glowed', '染料发光了'), text('A crystal grew bigger', '晶体长大了')], answer: 0,
      explain: text('Energy transferred to nearby water can raise its temperature. Measure with a thermometer.', '附近的水得到热量，温度会上升。可以用温度计测量。')
    },
    {
      q: text('Which is suitable at home with an adult?', '哪项适合在大人陪同下在家做？'),
      options: [text('Use a sealed glow stick as directed', '按说明使用密封完好的荧光棒'), text('Open the glow stick', '剪开荧光棒'), text('Grow a silver tree', '做银树实验')], answer: 0,
      explain: text('Use intact glow sticks as directed. Silver trees belong in a supervised lab demonstration.', '按说明使用完好的荧光棒。银树应由专业人员在实验室演示。')
    }
  ];

  const languages = ['en', 'zh'];
  const asRows = pair => [[pair.en, 'en'], [pair.zh, 'zh']];
  function withSpokenVariants(rows) {
    return rows.flatMap(([value, lang]) => {
      const spoken = value.replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu, ' ').replace(/\s+/g, ' ').trim();
      return spoken === value ? [[value, lang]] : [[value, lang], [spoken, lang]];
    });
  }

  function staticReadAloud(snapshot) {
    return languages.flatMap(lang => {
      // Preserve whole captions and safety blocks as the shared reader speaks them.
      const copy = snapshot.cloneNode(true);
      $$('[data-zh]', copy).forEach(node => {
        node.textContent = node.dataset[lang] ?? node.textContent;
      });
      $$('[data-zh-html]', copy).forEach(node => {
        node.innerHTML = node.dataset[lang + 'Html'] ?? node.innerHTML;
      });
      copy.style.cssText = 'position:fixed;top:0;left:-10000px;pointer-events:none';
      copy.setAttribute('inert', '');
      document.body.append(copy);
      try {
        const labels = $$('[data-zh], [data-zh-html]', copy)
          .filter(node => !node.closest('[data-noread], [data-read-live]'))
          .map(node => [node.textContent, lang]);
        const blocks = $$('p,li,h1,h2,h3,figcaption,.pline', copy)
          .filter(node => !node.closest('[data-read-live]'))
          .flatMap(node => {
            const units = Lab.readUnits(node);
            return units ? units.parts.map(part => [part, units.lang]) : [];
          });
        return [...labels, ...blocks];
      } finally {
        copy.remove();
      }
    });
  }

  function setupQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const next = $('.qnext', host);
    question.tabIndex = feedback.tabIndex = -1;
    question.classList.add('pline');
    feedback.classList.add('pline');
    feedback.setAttribute('role', 'status');
    explanation.id = 'quizExplanation';
    feedback.setAttribute('aria-describedby', explanation.id);
    next.classList.add('pline');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) focusQuietly(feedback);
      if (event.target === next) focusQuietly(question);
    });
  }

  const navigationNames = [
    ['.lab-nav', text('Lesson navigation', '本课导航')],
    ['.lab-nav .lab-voice', text('Read-aloud voice', '朗读声音')],
    ['.lab-nav .lab-theme', Lab.UI.theme],
    ['.lab-nav [data-lang="en"]', text('English', '英语')],
    ['.lab-nav [data-lang="zh"]', text('Chinese', '中文')]
  ];

  Lab.ready(() => {
    $$('.safety a, .related a, .media-line a').forEach(node => node.classList.add('pline'));
    const snapshot = $('main').cloneNode(true);
    const quizText = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
    const quizSet = new Set(quizText);
    const dynamicText = withSpokenVariants(words.filter(pair => !quizSet.has(pair)).flatMap(asRows));
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const quizRows = withSpokenVariants(languages.flatMap(lang => [
      ...quizText.map(pair => [pair[lang], lang]),
      ...quiz.map(item => [wrong[lang] + item.options[item.answer][lang], lang]),
      ...[right, nextQ, again].map(pair => [pair[lang], lang]),
      ...quiz.map((_, i) => [q[lang].replace('{n}', i + 1).replace('{t}', quiz.length), lang]),
      ...Array.from({ length: quiz.length + 1 }, (_, score) =>
        [done[lang].replace('{s}', score).replace('{t}', quiz.length), lang])
    ]));
    let staticRows;
    Lab.readAll(() => {
      staticRows ??= staticReadAloud(snapshot);
      return [...staticRows, ...dynamicText];
    });
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizRows);
    else Lab.readAll(() => quizRows);
    // The catalog excludes upcoming topics from .topics until publication.
    const pendingTopic = !Lab.topic && Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    if (pendingTopic && $('.lab-nav .crumb')) {
      const crumb = document.createElement('span');
      const title = document.createElement('span');
      crumb.className = 't';
      crumb.setAttribute('aria-current', 'page');
      crumb.append('/ ', title);
      $('.lab-nav .crumb').append(crumb);
      Lab.onLang(() => {
        title.textContent = Lab.L(pendingTopic);
        document.title = `${Lab.L(pendingTopic)} · ${Lab.L(Lab.UI.home)}`;
      });
    }
    // The publishing catalog prevents a request to a lesson that is still upcoming.
    const localPreview = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    $('#oscillationLink').hidden = !localPreview && !Lab.subject?.topics.some(topic => topic.id === 'oscillating-reactions');
    setupQuiz();
    watchExhibits();
    Lab.onLang(() => {
      $('.lab-vpanel')?.remove();
      navigationNames.forEach(([selector, pair]) => {
        const node = $(selector);
        if (!node) return;
        node.setAttribute('aria-label', Lab.L(pair));
        if (node.hasAttribute('title')) node.title = Lab.L(pair);
        if (node.dataset.lang) node.setAttribute('aria-pressed', String(node.dataset.lang === Lab.lang));
      });

      paintGlow();
      foam.refresh();
      droplets.refresh();
      paintShape();
      growth.refresh();
      cooling.refresh();
      $$('[data-aria-zh]').forEach(node => {
        node.dataset.ariaEn ??= node.getAttribute('aria-label');
        node.setAttribute('aria-label', Lab.lang === 'zh' ? node.dataset.ariaZh : node.dataset.ariaEn);
      });
      $$('main img').forEach((image, i) => { image.alt = Lab.L(photoDescriptions[i]); });
      // Lay out the annotations and the nav toggle in the same frame as the translation.
      window.LabPinyin?.refresh();
    });
  });
})();
