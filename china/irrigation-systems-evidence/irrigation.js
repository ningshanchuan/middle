(() => {
  'use strict';

  const $ = Lab.$;
  const $$ = Lab.$$;
  const text = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const width = 520;
  const height = 288;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const darkScheme = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => document.documentElement.dataset.theme === 'dark'
    || (!document.documentElement.dataset.theme && darkScheme.matches);

  const stops = [
    {
      du: [
        text('Min River · Sichuan', '四川 · 岷江'),
        text('The Min River leaves the mountains in western Sichuan. Its water can irrigate the Chengdu Plain downstream.', '岷江在四川西部流出山区。河水可用于灌溉下游的成都平原。'),
      ],
      hani: [
        text('Forest and springs · Yunnan', '云南 · 山林和泉眼'),
        text('Rain soaks into the ground. Some comes out of the hillside as springs below the forest.', '雨水慢慢渗入地下，一部分又从森林下方的泉眼流出。'),
      ],
    },
    {
      du: [
        text('Fish Mouth and Flying Sand Weir', '鱼嘴和飞沙堰'),
        text('The Fish Mouth divides the flow between the inner and outer rivers. Water can spill over the low Flying Sand Weir into the outer river.', '尖尖的鱼嘴把水分进内江和外江。内江水位高时，多余的水会越过低矮的飞沙堰，流回外江。'),
      ],
      hani: [
        text('Village and branch channels', '村寨和支渠'),
        text('The main channel passes near the village. Smaller branches take water across the hillside to different sets of fields.', '主渠经过村寨附近。较小的支渠沿着山坡延伸，把水分送到一片片梯田。'),
      ],
    },
    {
      du: [
        text('Bottle-Neck Channel and plain', '宝瓶口和成都平原'),
        text('The Bottle-Neck Channel is a narrow passage cut through rock. Canals carry its water across the plain.', '水穿过岩石间一处叫宝瓶口的狭窄通道，再沿着渠道流到平原上的农田。'),
      ],
      hani: [
        text('Terraces and valley', '梯田和山谷'),
        text('Each terrace has a flat bed and a low bank to hold water. Extra water can continue downhill toward the valley.', '每级梯田都有平坦的田面和蓄水的低田埂。多余的水还能顺坡流向山谷。'),
      ],
    },
  ];

  const path = d => new Path2D(d);
  function fill(ctx, d, color) {
    ctx.fillStyle = color;
    ctx.fill(typeof d === 'string' ? path(d) : d);
  }
  function stroke(ctx, d, color, weight) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke(typeof d === 'string' ? path(d) : d);
  }
  function ellipse(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function gradient(ctx, x, y, colors) {
    const wash = ctx.createLinearGradient(0, 0, x, y);
    colors.forEach((c, i) => wash.addColorStop(i / (colors.length - 1), c));
    return wash;
  }
  function tree(ctx, x, y, s, light) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ellipse(ctx, 5, 4, 10, 4, '#213b3359');
    stroke(ctx, 'M0 3V-8', '#493d2f', 1.5);
    fill(ctx, 'M-9 -2 Q-10 -7 -5 -11 Q-6 -16 0 -21 Q7 -17 6 -12 Q13 -7 9 -3 Q4 3 -9 -2Z', light ? '#63895f' : '#365d4e');
    fill(ctx, 'M0 -20 Q-7 -14 -5 -11 Q-10 -7 -8 -2 Q-4 0 0 -1Z', light ? '#93a878' : '#608165');
    ctx.restore();
  }
  function forest(ctx, x, y, rows, columns, dx, dy) {
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const seed = (row * 13 + col * 11) % 17;
        tree(ctx, x + dx * col + seed / 2 + row * 9, y + row * dy + seed / 2 - col * 2,
          .52 + seed / 37, seed > 7);
      }
    }
  }
  function house(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    fill(ctx, 'M-9 -1L0 -6L16 0L8 7Z', '#25433980');
    fill(ctx, 'M-7 -13L8 -14V1L-7 0Z', '#f0c895');
    fill(ctx, 'M8 -14L15 -19V-4L8 1Z', '#a97155');
    fill(ctx, 'M-11 -12L-4 -24L9 -27L18 -18L9 -11Z', '#b67d4e');
    fill(ctx, 'M-11 -12L-4 -24L9 -11Z', '#dcb384');
    stroke(ctx, 'M-1 -8V-1', '#665143', 2.6);
    ctx.restore();
  }

  function duLand(ctx) {
    ctx.fillStyle = gradient(ctx, width, height, ['#788b69', '#b8b884', '#829567']);
    ctx.fillRect(0, 0, width, height);
    fill(ctx, 'M0 0H361C282 23 278 66 223 70C164 78 121 47 69 62L0 62Z', '#5f7e64');
    fill(ctx, 'M0 0H265C206 21 212 56 142 54C74 51 50 29 0 39Z', '#486959');
    fill(ctx, 'M0 0H183C137 38 84 22 0 20Z', '#3a5850');
    fill(ctx, 'M0 154C88 144 109 176 158 180C203 184 219 225 266 261L308 288H0Z', '#748963');
    fill(ctx, 'M0 191C67 175 120 215 146 212C198 207 199 251 241 288H0Z', '#5a775e');
    fill(ctx, 'M0 245C78 216 118 266 165 273L193 288H0Z', '#43665a');
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(0, i * 8);
      stroke(ctx, 'M0 17C62 3 94 46 157 34C211 23 204 8 271 -7 M0 191C64 177 103 207 144 205C183 203 218 228 257 283', '#e1e7b338', 1);
      ctx.restore();
    }
    forest(ctx, 15, 55, 3, 7, 17, 12);
    forest(ctx, 112, 70, 2, 4, 15, 11);
    forest(ctx, 6, 205, 3, 5, 19, 14);
    forest(ctx, 66, 241, 2, 5, 21, 14);
    const plots = [
      'M356 34L421 19L458 45L391 66Z', 'M427 17L489 2L520 25V34L465 45Z',
      'M384 72L455 51L496 83L421 106Z', 'M463 50L520 34V76L502 82Z',
      'M407 185L458 153L503 184L452 217Z', 'M459 222L512 190L520 196V239L494 253Z',
      'M394 226L421 198L446 219L417 247Z', 'M422 253L452 224L483 253L449 283Z',
      'M460 288L489 259L520 245V288Z',
    ];
    plots.forEach((plot, i) => {
      const area = path(plot);
      fill(ctx, area, ['#96aa73', '#ccd091', '#a3ad64', '#d3c68a'][i % 4]);
      stroke(ctx, area, '#ece4ba9c', 1.8);
      ctx.save();
      ctx.clip(area);
      for (let k = 10; k < 280; k += 5) {
        stroke(ctx, `M320 ${k + 55}L530 ${k - 23}`, i % 2 ? '#586c433f' : '#f6ebbf67', 1);
      }
      ctx.restore();
    });
    fill(ctx, 'M274 74L311 49L335 57L359 86L352 105L329 110L308 98L285 98Z', '#748464');
    fill(ctx, 'M280 72L311 48L335 55L354 79L324 91Z', '#9ba181');
    fill(ctx, 'M319 136L337 133L356 147L347 177L314 190L301 172Z', '#6d7659');
    fill(ctx, 'M311 152L319 133L339 131L352 144L331 162Z', '#aaa487');
    forest(ctx, 286, 84, 2, 4, 13, 8);
    house(ctx, 434, 76, .72);
    house(ctx, 444, 76, .64);
    house(ctx, 479, 223, .67);
    house(ctx, 487, 219, .6);
  }

  function terraceLand(ctx) {
    ctx.fillStyle = gradient(ctx, width, height, ['#58796b', '#799071', '#b6af78']);
    ctx.fillRect(0, 0, width, height);
    fill(ctx, 'M0 0H520V45C452 91 365 48 304 77C199 128 116 68 56 109L0 127Z', '#416458');
    fill(ctx, 'M0 0H466C428 36 336 26 285 48C246 62 174 54 123 66C71 81 25 67 0 89Z', '#34594f');
    fill(ctx, 'M0 182C73 167 117 222 184 225C254 233 286 266 343 288H0Z', '#678468');
    fill(ctx, 'M0 229C77 201 122 261 155 260C210 263 230 275 269 288H0Z', '#486e61');
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(0, i * 6);
      stroke(ctx, 'M0 18C66 6 76 35 130 29C177 24 199 46 247 27C304 4 348 35 413 7 M0 204C61 186 108 218 144 237C180 254 232 240 290 285', '#d7e1b73a', 1);
      ctx.restore();
    }
    const ridges = [
      'M144 130C196 148 226 128 268 107C305 88 341 94 366 94C410 98 444 71 520 77',
      'M153 143C201 169 225 150 273 127C314 106 336 121 368 114C428 110 462 81 520 96',
      'M161 154C211 191 245 168 282 148C318 129 347 142 386 132C433 122 476 101 520 117',
      'M175 174C218 209 255 189 293 169C327 150 354 166 403 147C458 126 487 119 520 138',
      'M182 189C227 230 268 206 305 190C347 172 377 185 420 165C466 145 490 143 520 164',
      'M196 207C240 248 280 226 327 207C360 191 394 207 437 182C478 158 501 169 520 183',
      'M219 229C257 266 298 245 343 224C373 208 408 228 450 205C485 184 503 190 520 202',
      'M253 255C292 279 324 263 362 244C398 224 424 245 467 222C494 207 507 207 520 217',
      'M297 278C340 281 367 260 404 256C444 257 471 235 498 233L520 234',
    ];
    for (let i = ridges.length - 1; i >= 0; i--) {
      const ridge = ridges[i];
      fill(ctx, ridge + 'V288H520L235 288Z',
        ['#8caa8b', '#82a093', '#c2c694', '#92a577', '#b7ba83'][i % 5]);
      stroke(ctx, ridge, '#35594c', 5);
      stroke(ctx, ridge, '#d6d3a28a', 1.8);
    }
    forest(ctx, 17, 54, 4, 8, 21, 13);
    forest(ctx, 190, 44, 2, 6, 18, 9);
    forest(ctx, 4, 175, 2, 7, 20, 12);
    forest(ctx, 53, 227, 2, 7, 16, 13);
    fill(ctx, 'M141 98Q178 74 235 77L259 94L221 104L188 103L160 117Z', '#c4ba8a');
    house(ctx, 163, 99, .74);
    house(ctx, 179, 87, .83);
    house(ctx, 192, 102, .89);
    house(ctx, 214, 85, .66);
    house(ctx, 229, 92, .8);
  }

  const duRoutes = [
    ['M-21 70C66 71 111 94 175 123', 'supply', 1.35],
    ['M175 123C202 98 238 91 278 111', 'inner', 1.1],
    ['M175 123C209 155 218 204 267 225', 'outerFirst', 1.32],
    ['M278 111C279 150 253 168 267 225', 'spill', .85],
    ['M267 225C317 246 336 279 395 303', 'outer', 1.3],
    ['M278 111C311 110 319 122 337 121C357 121 371 142 397 146', 'fields', 1],
    ['M397 146C435 147 468 118 530 103', 'fieldArm', .9],
    ['M397 146C424 162 419 185 460 200C480 207 498 207 532 219', 'fieldArm', .9],
    ['M428 174Q461 155 509 161', 'fieldDitch', .78],
  ];
  const haniRoutes = [
    ['M55 65C81 72 86 113 120 115C153 111 172 121 216 110', 'supply', .66],
    ['M216 110C253 107 267 82 314 81C353 80 375 91 405 80C443 66 473 63 532 65', 'upper', .78],
    ['M216 110C228 133 256 135 280 155', 'downhill', .7],
    ['M280 155C313 160 354 160 396 140C433 124 491 129 529 121', 'lower', .83],
    ['M280 155C288 185 322 184 345 207C363 225 354 248 398 266C430 282 460 283 483 301', 'valley', .77],
    ['M315 81C327 96 326 109 356 110C375 110 392 110 419 100', 'upperArm', .65],
    ['M397 140C428 158 457 149 483 149C500 149 508 146 528 151', 'lowerArm', .69],
  ];

  const landscapes = [
    {
      key: 'du', art: duLand, routes: duRoutes,
      pins: [[40, 40], [209, 120], [368, 114]],
      cut: [[0, 105], [.35, 89], [1.45, 50], [2.35, 26], [3.45, 17], [4, 15]],
    },
    {
      key: 'hani', art: terraceLand, routes: haniRoutes,
      pins: [[58, 47], [220, 101], [395, 182]],
      cut: [[0, 199], [.35, 182], [1.05, 157], [1.45, 151], [1.72, 145], [1.72, 124],
        [2.05, 124], [2.05, 107], [2.39, 107], [2.39, 89], [2.7, 89], [2.7, 69],
        [3.08, 69], [3.08, 47], [3.45, 47], [3.45, 29], [3.78, 29], [3.78, 14], [4, 14]],
    },
  ];

  function flow(supply) {
    // Illustrative split: the outer branch takes a growing share at higher flows.
    const innerShare = .6 - Math.max(0, supply - 50) * .004;
    const inner = Math.round(supply * innerShare);
    const fields = Math.min(inner, 35);
    const outerFirst = supply - inner;
    const spill = inner - fields;
    const upper = Math.min(Math.round(supply * .5), 25);
    const downhill = supply - upper;
    const lower = Math.min(downhill, 30);
    return {
      supply, inner, fields, outerFirst, spill, outer: outerFirst + spill,
      fieldArm: fields / 2, fieldDitch: fields / 5,
      upper, downhill, lower, valley: downhill - lower, upperArm: upper / 2, lowerArm: lower / 2,
    };
  }

  let numbers = flow(Number($('#supply').value));
  let water = { ...numbers };
  let paused = reducedMotion.matches;
  let motionOverride = false;
  let selected = 0;
  let raf = 0;
  let last = 0;
  let elapsed = 0;
  const timeScale = .043;

  function paintMap(site) {
    const { ctx, background } = site;
    ctx.drawImage(background, 0, 0, width, height);
    for (const { line, key, scale } of site.lines) {
      stroke(ctx, line, '#c6e7d526', 12 * scale);
      stroke(ctx, line, '#21464eae', 8 * scale);
      const units = water[key];
      if (units < .08) continue;
      const size = (3.1 + 2.2 * Math.sqrt(units)) * scale;
      stroke(ctx, line, '#174d60a8', size + 2);
      stroke(ctx, line, key === 'valley' || key.startsWith('outer') ? '#479dbd' : '#48b7d1', size);
      stroke(ctx, line, '#9fe5e9a6', Math.max(1.1, size * .36));
      ctx.setLineDash([5 + size * .58, 19 + size * 1.65]);
      ctx.lineDashOffset = -elapsed * timeScale * (.68 + units / 98);
      stroke(ctx, line, '#e0fbefde', Math.max(1.1, size * .15));
      ctx.setLineDash([]);
    }
    if (site.key === 'du') {
      fill(ctx, 'M180 125Q194 119 211 110Q205 126 211 146Q195 134 180 125Z', '#bdc697');
      stroke(ctx, 'M180 125Q194 119 211 110 M180 125Q195 134 211 146', '#eee3bd', 1.3);
      stroke(ctx, 'M263 151L290 151', '#d9cfa4', 3);
      if (water.spill > .08) {
        stroke(ctx, 'M272 148L271 155M278 148L277 155M284 148L283 154', '#b1f6ef', 1.5);
      }
    }
  }

  function sizeCanvas(canvas) {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(bounds.height * ratio);
    return bounds;
  }

  function elevationAt(cut, station) {
    const next = cut.findIndex(([distance]) => distance > station);
    if (next === -1) return cut[cut.length - 1][1];
    const [left, low] = cut[next - 1];
    const [right, high] = cut[next];
    return low + (high - low) * (station - left) / (right - left);
  }

  function paintProfile(site) {
    const { profile, cut } = site;
    const bounds = sizeCanvas(profile);
    if (!bounds) return;
    const ctx = profile.getContext('2d');
    ctx.setTransform(profile.width / bounds.width, 0, 0, profile.height / bounds.height, 0, 0);
    const dark = isDark();
    const label = dark ? '#e0f3ec' : '#16443b';
    const x = distance => 36 + distance * (bounds.width - 50) / 4;
    const y = elevation => 115 - elevation * .45;
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillStyle = label;
    ctx.textAlign = 'right';
    for (const elevation of [0, 100, 200]) {
      stroke(ctx, `M36 ${y(elevation)}H${x(4)}`, dark ? '#a9cebc6e' : '#51776a66', 1);
      ctx.fillText(String(elevation), 31, y(elevation) + 4);
    }
    const line = cut.map(([dist, elev], i) => `${i ? 'L' : 'M'}${x(dist)} ${y(elev)}`).join('');
    fill(ctx, line + `V${y(0)}H${x(0)}Z`, dark ? '#3e6357' : '#c1d8c1');
    stroke(ctx, line, dark ? '#9ce4f4' : '#0f637b', 2.8);
    ctx.textAlign = 'center';
    [0, 2, 4].forEach(dist => ctx.fillText(String(dist), x(dist), 137));

    const station = Number($('#distance').value);
    const cursorX = x(station);
    const cursorY = y(elevationAt(cut, station));
    ctx.setLineDash([4, 4]);
    stroke(ctx, `M${cursorX} 15V115`, label, 1.25);
    ctx.setLineDash([]);
    ellipse(ctx, cursorX, cursorY, 7, 7, dark ? '#152c27' : '#fafbf3');
    ellipse(ctx, cursorX, cursorY, 4.5, 4.5, dark ? '#ffe099' : '#754318');
  }

  function updateDistance() {
    const station = Number($('#distance').value);
    $('#distance-value').textContent = station;
    $('#distance').setAttribute('aria-valuetext', Lab.lang === 'zh'
      ? `${station} 千米` : `${station} kilometers`);
    for (const site of landscapes) {
      const drop = Math.round(site.cut[0][1] - elevationAt(site.cut, station));
      $(`#${site.key}-drop`).textContent = drop;
      paintProfile(site);
    }
  }

  function wake() {
    if (!raf && !paused && !document.hidden && landscapes.some(site => site.visible)) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  }

  function tick(time) {
    raf = 0;
    if (paused || document.hidden || !landscapes.some(site => site.visible)) return;
    const dt = last ? Math.min(40, time - last) : 16;
    last = time;
    elapsed += dt;
    const blend = 1 - Math.exp(-dt / 125);
    Object.keys(water).forEach(key => {
      water[key] += (numbers[key] - water[key]) * blend;
    });
    landscapes.filter(site => site.visible).forEach(paintMap);
    raf = requestAnimationFrame(tick);
  }

  const motionLabels = [text('Pause water animation', '暂停水流动画'), text('Play water animation', '播放水流动画')];
  const mapLabels = [
    text('Animated water routes at Dujiangyan', '都江堰水路动画'),
    text('Animated water routes through the Hani terraces', '哈尼梯田水路动画'),
  ];
  const sideLabels = [
    text('Model profile from the Min River to the Chengdu Plain', '岷江到成都平原的模型剖面'),
    text('Model profile from forest to terraced fields', '山林到梯田的模型剖面'),
  ];

  function renderMotion() {
    $('#motion span:last-child').textContent = L(motionLabels[Number(paused)]);
    $('#motion span:first-child').textContent = paused ? '▶' : 'Ⅱ';
  }

  function selectStop(i) {
    selected = i;
    $$('[data-stop]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.stop) === i)));
    for (const site of landscapes) {
      const [title, body] = stops[i][site.key];
      $(`#${site.key}-stop-title`).textContent = L(title);
      $(`#${site.key}-stop-text`).textContent = L(body);
    }
  }

  function updateFlow() {
    numbers = flow(Number($('#supply').value));
    $('#supply-value').textContent = numbers.supply;
    $('#du-fields').textContent = numbers.fields;
    $('#du-outer').textContent = numbers.outer;
    $('#du-spill').textContent = numbers.spill;
    $('#hani-upper').textContent = numbers.upper;
    $('#hani-lower').textContent = numbers.lower;
    $('#hani-valley').textContent = numbers.valley;
    $('#supply').setAttribute('aria-valuetext', Lab.lang === 'zh'
      ? `${numbers.supply} 模型单位每分钟` : `${numbers.supply} model units per minute`);
    if (paused || !landscapes.some(site => site.visible)) {
      water = { ...numbers };
      for (const site of landscapes) {
        if (site.canvas.width) paintMap(site);
      }
    }
    wake();
  }

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    question(
      text('Which site and location match?', '哪一处工程与所在地对应正确？'),
      [text('Dujiangyan · Min River, Sichuan', '都江堰 · 四川岷江'),
        text('Dujiangyan · Ailao Mountains, Yunnan', '都江堰 · 云南哀牢山'),
        text('Honghe Hani terraces · Chengdu Plain, Sichuan', '红河哈尼梯田 · 四川成都平原')],
      text('Dujiangyan diverts the Min River in Sichuan. The Honghe Hani terraces lie in southern Yunnan.',
        '都江堰从四川岷江分水。红河哈尼梯田位于云南南部。'),
    ),
    question(
      text('Which route takes Min River water to the plain fields?', '岷江水沿哪条路线流到平原农田？'),
      [text('Fish Mouth → inner river → Bottle-Neck Channel → canals', '鱼嘴 → 内江 → 宝瓶口 → 渠道'),
        text('Fish Mouth → outer river → mountain springs → canals', '鱼嘴 → 外江 → 山泉 → 渠道'),
        text('Bottle-Neck Channel → Fish Mouth → outer river', '宝瓶口 → 鱼嘴 → 外江')],
      text('The Fish Mouth first divides the river. The inner river feeds the Bottle-Neck Channel and the canal network.',
        '鱼嘴先把岷江分成内外两股。内江水经宝瓶口进入平原上的渠道。'),
    ),
    question(
      text('Follow spring water downhill in the Hani landscape.', '沿着哈尼梯田的山坡，追踪泉水的去向。'),
      [text('Forested slopes → past the village → terraces → valley', '山林 → 村寨附近 → 梯田 → 山谷'),
        text('Valley → terraces → village → forest', '山谷 → 梯田 → 村寨 → 山林'),
        text('Terraces → forest → village → valley', '梯田 → 山林 → 村寨 → 山谷')],
      text('The forest lies uphill. The channels pass near the village and take spring water to lower fields.',
        '森林在高处。沟渠经过村寨附近，把泉水送到位置较低的田块。'),
    ),
    question(
      text('What does a channel do when it follows a contour with a slight downhill slope?', '沿等高线方向修建、略带坡度的水渠有什么作用？'),
      [text('It carries water across the hillside by gravity.', '让水靠重力沿山坡横向流动。'),
        text('It sends water uphill to the forest.', '把水向上送到山林。'),
        text('It sends all water straight down the steepest slope.', '让所有的水沿最陡的坡直冲下去。')],
      text('A contour joins places at the same height. A channel can follow that direction while sloping gently downhill.',
        '等高线连接高度相同的地点。水渠可以沿这个方向延伸，同时稍稍向下倾斜。'),
    ),
    question(
      text('At 80 model units per minute, how much spills from the inner river back to the outer river?', '模型来水量为每分钟 80 单位时，有多少水从内江溢回外江？'),
      [text('3 model units per minute', '每分钟 3 个模型单位'),
        text('35 model units per minute', '每分钟 35 模型单位'),
        text('45 model units per minute', '每分钟 45 模型单位')],
      text('The Fish Mouth sends 38 to the inner river. The model delivers 35 to fields, leaving 3 to spill back.',
        '鱼嘴把 38 单位的水分给内江。其中 35 单位流向农田，3 单位溢回外江。'),
    ),
    question(
      text('Which two details best show why the irrigation layouts differ?', '哪两条证据最能说明两处水路为什么不同？'),
      [text('A pointed river divider and flat fields at many heights', '河中的尖形分水堤和位于不同高度的平坦田面'),
        text('A bridge and the color of a roof', '一座桥和屋顶的颜色'),
        text('Blue water and two nearby villages', '蓝色的水和附近的两个村寨')],
      text('The divider guides water out of one river. The stepped fields need channels that serve several elevations.',
        '分水堤从一条河中分出水流。梯田需要沟渠把水送到不同高度。'),
    ),
    question(
      text('On these profiles, what does a bigger drop over the same distance show?', '两幅剖面的比例相同。同样的水平距离内，高度下降更多，说明什么？'),
      [text('The route has a steeper average slope.', '这条水路的平均坡度更大。'),
        text('The route carries exactly twice as much water.', '这条水路的流量正好是另一条的两倍。'),
        text('The route lies farther north.', '这条水路的位置更靠北。')],
      text('Compare elevation change over equal distances. That compares steepness. Flow rate is a separate measurement.',
        '在相同距离内比较高度变化，就能比较坡度。流量要另行测量。'),
    ),
    question(
      text('A low canal sits below an upper terrace. How could it supply that terrace?', '一条低渠位于上层梯田下方。怎样才能从这条渠给上层梯田供水？'),
      [text('Lift the water, for example with a pump.', '用水泵等设备把水抬高。'),
        text('Make the low canal wider.', '把低渠加宽。'),
        text('Add more branches below the terrace.', '在梯田下方再多挖几条支渠。')],
      text('Gravity moves water downhill. A pump can lift water from a low canal to a higher field.',
        '水靠重力向低处流。水泵可以把水从低渠送到较高的田地。'),
    ),
  ];

  const evidenceIds = ['#du-evidence', '#hani-evidence', '#evidence-claim'];
  const stopNarration = (stop, lang) => [stop.du, stop.hani].map(([title, description]) => {
    const pause = lang === 'zh' ? '。' : '. ';
    return title[lang] + pause + description[lang];
  }).join(' ');
  const evidenceText = lang => evidenceIds.map(id => {
    const el = $(id);
    return (lang === 'zh' ? el.dataset.zh : el.dataset.en || el.textContent).replace(/^★ /, '');
  }).join(' ');

  function init() {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const site = landscapes.find(item => item.canvas === entry.target);
        site.visible = entry.isIntersecting;
      });
      wake();
    });
    const resize = new ResizeObserver(entries => entries.forEach(({ target }) => {
      const site = landscapes.find(item => item.canvas === target || item.profile === target);
      if (target === site.profile) {
        // The profile's CSS height is fixed, so resizing its backing store preserves the layout.
        paintProfile(site);
      } else if (sizeCanvas(target)) {
        site.ctx.setTransform(target.width / width, 0, 0, target.height / height, 0, 0);
        site.ctx.lineCap = 'round';
        site.ctx.lineJoin = 'round';
        paintMap(site);
      }
    }));
    for (const site of landscapes) {
      site.canvas = $(`#${site.key}-map`);
      site.profile = $(`#${site.key}-side`);
      site.ctx = site.canvas.getContext('2d');
      site.lines = site.routes.map(([d, key, scale]) => ({ line: path(d), key, scale }));
      site.background = document.createElement('canvas');
      site.background.width = width * 2;
      site.background.height = height * 2;
      const ctx = site.background.getContext('2d');
      ctx.scale(2, 2);
      site.art(ctx);
      const glaze = ctx.createLinearGradient(0, 0, width, height);
      glaze.addColorStop(0, '#c5eacd17');
      glaze.addColorStop(.55, '#fff2ba00');
      glaze.addColorStop(1, '#223f4e36');
      ctx.fillStyle = glaze;
      ctx.fillRect(0, 0, width, height);
      const pins = $(`#${site.key}-pins`);
      site.pins.forEach(([x, y], i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'water-pin';
        button.dataset.stop = i;
        button.setAttribute('aria-controls', 'du-note hani-note');
        button.style.left = `clamp(22px, ${x / width * 100}%, calc(100% - 22px))`;
        button.style.top = `clamp(22px, ${y / height * 100}%, calc(100% - 22px))`;
        const numeral = document.createElement('span');
        numeral.textContent = i + 1;
        numeral.setAttribute('aria-hidden', 'true');
        button.append(numeral);
        pins.append(button);
      });
      observer.observe(site.canvas);
      resize.observe(site.canvas);
      resize.observe(site.profile);
    }

    $$('[data-stop]').forEach(button => {
      button.addEventListener('click', () => selectStop(Number(button.dataset.stop)));
    });
    $('#supply').addEventListener('input', updateFlow);
    $('#distance').addEventListener('input', updateDistance);
    $('#motion').addEventListener('click', () => {
      motionOverride = true;
      paused = !paused;
      renderMotion();
      updateFlow();
    });
    reducedMotion.addEventListener('change', () => {
      if (motionOverride) return;
      paused = reducedMotion.matches;
      renderMotion();
      updateFlow();
    });
    document.addEventListener('visibilitychange', wake);
    const refreshProfiles = () => landscapes.forEach(paintProfile);
    new MutationObserver(refreshProfiles)
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    darkScheme.addEventListener('change', refreshProfiles);

    const marked = [false, false];
    $$('.evidence-button').forEach(button => {
      const i = Number(button.dataset.evidence);
      button.addEventListener('click', () => {
        marked[i] = !marked[i];
        const complete = marked.every(Boolean);
        button.setAttribute('aria-pressed', String(marked[i]));
        button.closest('figure').querySelector('.water-photo-image').classList.toggle('marked', marked[i]);
        $(evidenceIds[i]).hidden = !marked[i];
        $('#evidence-prompt').hidden = marked.some(Boolean);
        $('#evidence-one').hidden = complete || !marked.some(Boolean);
        $('#evidence-claim').hidden = !complete;
        $('#listen-evidence').hidden = !complete;
      });
    });
    $('#listen-evidence').addEventListener('click', () => Lab.speak(evidenceText(Lab.lang)));
    $('#listen-stops').addEventListener('click', () => Lab.speak(stopNarration(stops[selected], Lab.lang)));

    const textbook = text(
      'Textbook connection. PEP Grade 8 Geography, Volume 1 · World Heritage Irrigation Structures in China and traditional irrigation.',
      '教材关联。人教版地理八年级上册 · 认识我国的“世界灌溉工程遗产”及相关传统水利案例。',
    );
    Lab.onLang(() => {
      const theme = $('.lab-theme');
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
      const voice = $('.lab-voice');
      voice.title = L(text('Read-aloud settings', '朗读设置'));
      voice.setAttribute('aria-label', voice.title);
      const curriculum = $('.lab-footer p');
      if (curriculum) curriculum.textContent = L(textbook);
      $$('[data-alt-zh]').forEach(img => {
        img.dataset.altEn ||= img.alt;
        img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
      });
      landscapes.forEach((site, i) => {
        site.canvas.setAttribute('aria-label', L(mapLabels[i]));
        site.profile.setAttribute('aria-label', L(sideLabels[i]));
        $$(`#${site.key}-pins button`).forEach((button, j) => {
          const name = `${j + 1}. ${L(stops[j][site.key][0])}`;
          button.setAttribute('aria-label', name);
          button.title = name;
        });
      });
      renderMotion();
      selectStop(selected);
      updateFlow();
      updateDistance();
    });

    const bilingualRows = pair => [[pair.en, 'en'], [pair.zh, 'zh']];
    const plain = html => {
      const container = document.createElement('div');
      container.innerHTML = html;
      return container.textContent.trim();
    };
    Lab.readAll(() => {
      const staticText = $$('main [data-zh], main [data-zh-html]').map(el => el.hasAttribute('data-zh-html')
        ? text(plain(el.dataset.enHtml), plain(el.dataset.zhHtml))
        : text(el.dataset.en, el.dataset.zh));
      const altText = $$('main [data-alt-zh]').map(img => text(img.dataset.altEn, img.dataset.altZh));
      const navText = $$('main [data-nav]').map(el => text(el.dataset.nav, el.dataset.navZh));
      return [
        ...staticText.flatMap(bilingualRows),
        ...altText.flatMap(bilingualRows),
        ...navText.flatMap(bilingualRows),
        ...bilingualRows(textbook),
        ...stops.flatMap(stop => [...stop.du, ...stop.hani]).flatMap(bilingualRows),
        ...stops.flatMap(stop => ['en', 'zh'].map(lang => [stopNarration(stop, lang), lang])),
        ...[...motionLabels, ...mapLabels, ...sideLabels].flatMap(bilingualRows),
        ...['en', 'zh'].map(lang => [evidenceText(lang), lang]),
      ];
    });

    const quizHost = $('#water-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const { right, wrong, nextQ, again } = Lab.UI;
    const quizOptions = quiz.flatMap(q => [
      q.q, ...q.options, q.explain,
      text(wrong.en + q.options[q.answer].en, wrong.zh + q.options[q.answer].zh),
    ]);
    Lab.registerPool([...quizOptions, right, nextQ, again].flatMap(bilingualRows));

    const questionText = $('.qtext', quizHost);
    const feedback = $('.feedback', quizHost);
    const explanation = $('.explain', quizHost);
    questionText.tabIndex = -1;
    feedback.setAttribute('aria-live', 'polite');
    feedback.setAttribute('aria-atomic', 'true');
    explanation.id = 'water-quiz-explanation';
    const next = $('.qnext', quizHost);
    next.setAttribute('aria-describedby', explanation.id);
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt') && event.target.disabled) next.focus();
      if (event.target === next) questionText.focus();
    });
  }

  Lab.ready(init);
})();
