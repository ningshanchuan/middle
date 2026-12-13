(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const words = (en, zh) => ({ en, zh });
  const { L } = Lab;
  const model = { object: 40, screen: 20, diameter: .45 };
  const objectHeight = 12;
  const wavelength = .00055; // Millimeters, representative of visible green light.
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const playing = { street: !preference.matches, bench: !preference.matches };
  const times = { street: 0, bench: 0 };
  let frame = 0;
  let lastTime = null;
  const visible = new Set();
  const shown = { scale: .5, blur: .35, light: .8 };

  const controls = [
    { id: 'hero-screen', output: 'hero-screen-value', key: 'screen', unit: 'cm' },
    { id: 'ray-screen', output: 'ray-screen-value', key: 'screen', unit: 'cm' },
    { id: 'object-distance', output: 'object-value', key: 'object', unit: 'cm' },
    { id: 'hero-hole', output: 'hero-hole-value', key: 'diameter', unit: 'mm' },
    { id: 'spot-hole', output: 'spot-hole-value', key: 'diameter', unit: 'mm' },
  ];

  const copy = {
    playStreet: words('Play tram', '播放电车动画'),
    pauseStreet: words('Pause tram', '暂停电车动画'),
    playRays: words('Play ray markers', '播放光线路径动画'),
    pauseRays: words('Pause ray markers', '暂停光线路径动画'),
    moveObject: words('Move the street model', '移动街景模型'),
    moveScreen: words('Move the screen', '移动光屏'),
    formula: words('Image height divided by object height equals screen distance divided by object distance.', '像高除以物高，等于像距除以物距。'),
    diffraction: words('In this model, diffraction causes most of the blur now.', '此时，光斑的模糊主要来自衍射。'),
    geometric: words('Rays through different parts of the hole now cause most of the blur.', '此时，光斑的模糊主要来自穿过小孔不同位置的光。'),
    balanced: words('At this size, the two kinds of blur are close.', '这个孔径下，两种因素造成的模糊程度接近。'),
    fullSun: words('The Moon is clear of the Sun. The projection is a full circle.', '月球没有遮住太阳。投影是一个完整的圆。'),
    eclipseLeft: words('The upper left is covered in the sky model. The lower right is missing on paper.', '天空示意图里，太阳的左上方被遮住了。纸上的像缺了右下方。'),
    eclipseMiddle: words('The top is covered in the sky model. The bottom is missing on paper.', '天空示意图里，太阳的上方被遮住了。纸上的像缺了下方。'),
    eclipseRight: words('The upper right is covered in the sky model. The lower left is missing on paper.', '天空示意图里，太阳的右上方被遮住了。纸上的像缺了左下方。'),
    videoLabel: words('English', '英语'),
    chineseTrack: words('Simplified Chinese', '简体中文'),
    voiceLabel: words('Read-aloud voice', '朗读声音'),
  };

  function optics() {
    const scale = model.screen / model.object;
    const geometric = model.diameter * (1 + scale);
    const diffraction = 2.44 * wavelength * model.screen * 10 / model.diameter;
    return {
      scale, geometric, diffraction,
      blur: Math.hypot(geometric, diffraction),
      light: (model.diameter / 2) ** 2,
    };
  }

  function measure(value, unit, lang = Lab.lang) {
    const units = unit === 'cm' ? words('cm', '厘米') : words('mm', '毫米');
    return `${value} ${units[lang]}`;
  }

  function getReadings() {
    const opticsNow = optics();
    const exactHeight = objectHeight * opticsNow.scale;
    const height = +exactHeight.toFixed(2);
    const light = (100 * opticsNow.light).toFixed(opticsNow.light < .01 ? 2 : 1);
    const blur = opticsNow.blur.toFixed(2);
    const roundedScale = opticsNow.scale.toFixed(2);
    const heightSymbol = Math.abs(exactHeight - height) < 1e-10 ? '=' : '≈';
    const scaleSymbol = Math.abs(opticsNow.scale - +roundedScale) < 1e-10 ? '=' : '≈';
    const equation = `${height} ÷ ${objectHeight} ${heightSymbol} ${model.screen} ÷ ${model.object} ${scaleSymbol} ${roundedScale}`;
    return { height, light, blur, equation };
  }

  function observation() {
    const { geometric, diffraction } = optics();
    if (diffraction > 1.35 * geometric) return copy.diffraction;
    if (geometric > 1.35 * diffraction) return copy.geometric;
    return copy.balanced;
  }

  function measurementsText(lang) {
    const { height, equation } = getReadings();
    return lang === 'zh'
      ? `物距 ${measure(model.object, 'cm', lang)}。像距 ${measure(model.screen, 'cm', lang)}。像高约 ${measure(height, 'cm', lang)}。${copy.formula.zh} ${equation}。`
      : `Object distance ${measure(model.object, 'cm', lang)}. Screen distance ${measure(model.screen, 'cm', lang)}. Image height about ${measure(height, 'cm', lang)}. ${copy.formula.en} ${equation}.`;
  }

  function apertureText(lang) {
    const { light, blur } = getReadings();
    const diameter = measure(model.diameter.toFixed(2), 'mm', lang);
    return lang === 'zh'
      ? `孔径 ${diameter}。相对进光量百分之 ${light}。估算光斑宽度 ${measure(blur, 'mm', lang)}。${observation().zh}`
      : `Pinhole diameter ${diameter}. Relative light ${light} percent. Estimated spot width ${measure(blur, 'mm', lang)}. ${observation().en}`;
  }

  function syncEclipse() {
    const slider = $('eclipse-position');
    const value = +slider.value;
    const center = -60 + value * 2.2;
    const eclipsed = Math.hypot(center - 50, 23) < 100;
    const description = !eclipsed ? copy.fullSun
      : value < 46 ? copy.eclipseLeft : value > 54 ? copy.eclipseRight : copy.eclipseMiddle;
    $('eclipse-model').style.setProperty('--moon-x', `${center}%`);
    $('eclipse-value').textContent = `${value}%`;
    $('eclipse-observation').textContent = L(description);
    slider.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `百分之 ${value}。${L(description)}` : `${value} percent. ${L(description)}`);
  }

  function syncText() {
    for (const control of controls) {
      const input = $(control.id);
      const value = model[control.key];
      const display = measure(control.unit === 'mm' ? value.toFixed(2) : value, control.unit);
      input.value = value;
      input.setAttribute('aria-valuetext', display);
      $(control.output).textContent = display;
    }
    const { height, light, blur, equation } = getReadings();
    $('image-height').textContent = measure(height, 'cm');
    $('light-value').textContent = `${light}%`;
    $('blur-value').textContent = measure(blur, 'mm');
    $('live-equation').textContent = equation;
    $('spot-observation').textContent = L(observation());
    $('motion').textContent = L(playing.street ? copy.pauseStreet : copy.playStreet);
    $('ray-motion').textContent = L(playing.bench ? copy.pauseRays : copy.playRays);
    for (const [id, label, value] of [['object-grip', copy.moveObject, model.object], ['screen-grip', copy.moveScreen, model.screen]]) {
      const grip = $(id);
      grip.setAttribute('aria-label', L(label));
      grip.setAttribute('aria-valuenow', value);
      grip.setAttribute('aria-valuetext', measure(value, 'cm'));
    }
    $('equation').setAttribute('aria-label', L(copy.formula));
    const middle = middleDiameter();
    for (const button of document.querySelectorAll('.pin-presets button')) {
      button.setAttribute('aria-pressed', String((button.dataset.diameter ? +button.dataset.diameter : middle) === model.diameter));
    }
    document.querySelectorAll('[data-alt-zh]').forEach(img => {
      img.dataset.altEn ??= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
  }

  function middleDiameter() {
    const ideal = Math.sqrt(2.44 * wavelength * model.screen * 10 / (1 + model.screen / model.object));
    return +(Math.round(ideal / .05) * .05).toFixed(2);
  }

  function sync() {
    syncText();
    requestDraw();
  }

  function setValue(key, value) {
    if (model[key] === value) return;
    model[key] = value;
    sync();
  }

  function surface(id) {
    const element = $(id);
    return { element, ctx: element.getContext('2d'), width: 0, height: 0 };
  }

  const street = surface('street');
  const projection = surface('projection');
  const bench = surface('bench');
  const spot = surface('spot');
  const surfaces = [street, projection, bench, spot];
  const targets = new Map([
    [street.element.closest('.pin-screens'), 'street'], [bench.element, 'bench'], [spot.element, 'spot'],
  ]);

  function resize(s) {
    const { width, height } = s.element.getBoundingClientRect();
    const resolution = Math.min(2, devicePixelRatio || 1);
    s.width = width;
    s.height = height;
    s.element.width = Math.round(width * resolution);
    s.element.height = Math.round(height * resolution);
    if (width && height) s.ctx.setTransform(s.element.width / width, 0, 0, s.element.height / height, 0, 0);
  }

  function line(ctx, color, width, points, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function circle(ctx, x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fill();
  }

  function triangle(ctx, color, x, y, tipX, tipY) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tipX, y);
    ctx.lineTo(tipX, tipY);
    ctx.closePath();
    ctx.fill();
  }

  function drawStreet(s, projected) {
    const { ctx, width, height } = s;
    if (!width || !height) return;
    const scale = Math.max(width / 720, height / 440);
    ctx.fillStyle = '#0a1618';
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2, height / 2);
    if (projected) {
      ctx.rotate(Math.PI);
      ctx.scale(scale * shown.scale * 1.52, scale * shown.scale * 1.52);
      ctx.globalAlpha = shown.light;
    } else {
      ctx.scale(scale, scale);
    }
    window.paintPinholeStreet(ctx, times.street);
    ctx.restore();
    if (projected) {
      const vignette = ctx.createRadialGradient(width / 2, height / 2, height * .22, width / 2, height / 2, width * .58);
      vignette.addColorStop(0, '#050f1300');
      vignette.addColorStop(1, '#050f1388');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
      const filter = `blur(${shown.blur.toFixed(2)}px)`;
      if (s.element.style.filter !== filter) s.element.style.filter = filter;
    }
  }

  function railGeometry() {
    const { width, height } = bench;
    const unit = (width - 52) / 100;
    return { hole: 26 + 60 * unit, unit, rail: height - 25, axis: height * .42 };
  }

  function drawBench() {
    const { ctx, width, height } = bench;
    if (!width || !height) return;
    const { hole, unit, rail, axis } = railGeometry();
    const left = hole - model.object * unit;
    const right = hole + model.screen * unit;
    const verticalUnit = Math.min(unit * 1.6, (axis - 16) / objectHeight);
    const objectHalf = objectHeight * verticalUnit / 2;
    const imageHalf = objectHalf * model.screen / model.object;
    const warm = '#ffca8e';
    const cool = '#a4e5da';
    const top = axis - objectHalf;
    const bottom = axis + objectHalf;
    const invertedTop = axis + imageHalf;
    const invertedBottom = axis - imageHalf;

    ctx.clearRect(0, 0, width, height);
    // The image plane, axis, and bay are shown in side view.
    ctx.fillStyle = '#0d2027b8';
    ctx.fillRect(hole, 8, right - hole, rail - 32);
    line(ctx, '#6e908b', 1, [[16, axis], [width - 16, axis]], [3, 5]);
    line(ctx, '#567774', 2, [[24, rail], [width - 24, rail]]);
    for (let i = -60; i <= 40; i += 5) {
      const x = hole + i * unit;
      line(ctx, '#71908b', 1, [[x, rail - 4], [x, rail + 4]]);
    }
    line(ctx, '#85a8a0', 2, [[right, 8], [right, rail - 13]]);
    line(ctx, '#85a8a0', 2, [[left, bottom], [left, rail - 13]]);
    line(ctx, '#82988a', 5, [[hole, 8], [hole, axis - 5]]);
    line(ctx, '#82988a', 5, [[hole, axis + 5], [hole, rail - 19]]);

    if ($('triangles').checked) {
      triangle(ctx, '#ffca8e32', hole, axis, left, top);
      triangle(ctx, '#ffca8e32', hole, axis, right, invertedTop);
      line(ctx, '#ffe1ae9c', 1.2, [[left, axis], [right, axis]]);
      for (const x of [left, right]) {
        const sign = Math.sign(hole - x);
        line(ctx, warm, 1, [[x, axis - sign * 4], [x + sign * 4, axis - sign * 4], [x + sign * 4, axis]]);
      }
    }
    line(ctx, warm, 1.75, [[left, top], [hole, axis], [right, invertedTop]]);
    line(ctx, cool, 1.75, [[left, bottom], [hole, axis], [right, invertedBottom]], [4, 4]);
    line(ctx, '#f7e4bd', 3, [[left, top], [left, bottom]]);
    line(ctx, '#f7e4bd', 3, [[right, invertedTop], [right, invertedBottom]]);
    circle(ctx, left, top, 4, warm);
    circle(ctx, right, invertedTop, 4, warm);
    circle(ctx, hole, axis, 2.6, '#fff2c6');
    ctx.fillStyle = cool;
    ctx.fillRect(left - 3.5, bottom - 3.5, 7, 7);
    ctx.fillRect(right - 3.5, invertedBottom - 3.5, 7, 7);

    // Moving markers have a shared x speed and travel from the scene to the screen.
    const progress = (times.bench * .48 + .17) % 1;
    const x = left + progress * (right - left);
    circle(ctx, x, top + progress * (invertedTop - top), 3, '#fff3d0');
    circle(ctx, x, bottom + progress * (invertedBottom - bottom), 3, '#dfefe8');

    const placeGrip = (id, x) => {
      const style = $(id).style;
      const nextX = `${x}px`;
      const nextY = `${rail}px`;
      if (style.left !== nextX) style.left = nextX;
      if (style.top !== nextY) style.top = nextY;
    };
    placeGrip('object-grip', left);
    placeGrip('screen-grip', right);
  }

  function drawSpot() {
    const { ctx, width, height } = spot;
    if (!width || !height) return;
    const { geometric, diffraction, blur, light } = optics();
    const point = width * .115;
    const hole = width * .5;
    const screen = width * .84;
    const axis = height * .5;
    const limit = Math.min(height * .41, width * .14);
    const magnification = limit / Math.max(4, blur);
    const reach = geometric * magnification;
    const waveReach = diffraction * magnification;
    const opening = reach * (hole - point) / (screen - point);
    const radius = blur * magnification;
    const luminance = .33 + .67 * Math.sqrt(Math.sqrt(light));
    ctx.clearRect(0, 0, width, height);
    line(ctx, '#73958e', 1, [[point, axis], [screen, axis]], [3, 5]);
    ctx.fillStyle = '#0f2228';
    ctx.fillRect(screen - 5, 6, 10, height - 12);
    line(ctx, '#92ada3', 2, [[screen, 6], [screen, height - 6]]);
    for (const sign of [-1, 1]) {
      line(ctx, '#819b91', 8, [[hole, axis + sign * Math.max(2, opening)], [hole, axis + sign * (axis - 6)]]);
      line(ctx, '#eccc999f', 1.5, [[point, axis], [hole, axis + sign * opening], [screen, axis + sign * reach]]);
      if (diffraction > geometric) line(ctx, '#b3efde9f', 1, [[hole, axis], [screen, axis + sign * waveReach]], [4, 4]);
    }
    const source = ctx.createRadialGradient(point, axis, 2, point, axis, 19);
    source.addColorStop(0, '#ffda98ca');
    source.addColorStop(1, '#ffda9800');
    circle(ctx, point, axis, 19, source);
    circle(ctx, point, axis, 4, '#fff1cf');
    const glow = ctx.createRadialGradient(screen, axis, 0, screen, axis, radius);
    glow.addColorStop(0, `rgba(255,218,157,${luminance})`);
    glow.addColorStop(.35, `rgba(255,194,131,${luminance * .7})`);
    glow.addColorStop(1, '#ffb27700');
    circle(ctx, screen, axis, radius, glow);
    ctx.strokeStyle = '#ffce9b9a';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(screen, axis, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function animate(now) {
    frame = 0;
    const dt = lastTime === null ? 16 : Math.min(now - lastTime, 64);
    const tramMoving = visible.has('street') && playing.street;
    const raysMoving = visible.has('bench') && playing.bench;
    if (tramMoving) times.street += dt / 1000;
    if (raysMoving) times.bench += dt / 1000;
    const { scale, blur, light } = optics();
    const brightness = Math.min(1, light * (20 / model.screen) ** 2);
    const target = { scale, blur: Math.min(7, blur * Math.min(projection.width, 470) / 310), light: .38 + .62 * brightness ** .22 };
    const easing = preference.matches ? 1 : 1 - Math.exp(-dt / 52);
    let settling = false;
    for (const key of Object.keys(shown)) {
      shown[key] += (target[key] - shown[key]) * easing;
      if (Math.abs(target[key] - shown[key]) > .004) settling = true;
    }
    if (visible.has('street')) {
      drawStreet(street, false);
      drawStreet(projection, true);
    }
    if (visible.has('bench')) drawBench();
    if (visible.has('spot')) drawSpot();
    if (tramMoving || raysMoving || (settling && visible.has('street'))) {
      lastTime = now;
      requestDraw();
    } else {
      lastTime = null;
    }
  }

  function requestDraw() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(animate);
  }

  function dragControl(id, inputId, key, direction) {
    const handle = $(id);
    const input = $(inputId);
    const min = +input.min;
    const max = +input.max;
    const step = +input.step;
    handle.setAttribute('aria-valuemin', min);
    handle.setAttribute('aria-valuemax', max);
    let drag = null;
    const clamp = value => Math.max(min, Math.min(max, value));
    handle.addEventListener('pointerdown', e => {
      if (e.button !== 0 || drag) return;
      drag = { id: e.pointerId, x: e.clientX, origin: model[key] };
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', e => {
      const { unit } = railGeometry();
      if (!drag || drag.id !== e.pointerId || !unit) return;
      const move = direction * (e.clientX - drag.x) / unit;
      setValue(key, clamp(drag.origin + step * Math.round(move / step)));
    });
    handle.addEventListener('lostpointercapture', () => { drag = null; });
    handle.addEventListener('keydown', e => {
      const change = { ArrowLeft: -direction * step, ArrowRight: direction * step, ArrowUp: step, ArrowDown: -step }[e.key];
      if (change === undefined && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      const next = e.key === 'Home' ? min : e.key === 'End' ? max : model[key] + change;
      setValue(key, clamp(next));
    });
  }

  const quiz = [
    { q: words('Where does light from the top of the model land?', '来自模型顶部的光会落到哪里？'),
      options: [words('Below the center of the screen', '光屏中心下方'), words('Above the center of the screen', '光屏中心上方'), words('At the center of the screen', '光屏中心')], answer: 0,
      explain: words('A ray from the top slopes down through the hole and keeps going straight.', '来自顶部的一条光线斜向下穿过小孔，并沿原方向继续传播。') },
    { q: words('Why does the pinhole image turn upside down?', '小孔成的像为什么是倒立的？'),
      options: [words('Straight rays cross at the opening', '光线沿直线传播，在小孔处交叉'), words('The screen bends the rays backward', '光屏让光线向后弯折'), words('Light turns around at the opening', '光在小孔处掉头')], answer: 0,
      explain: words('In the ray model, light travels straight through the hole. Rays from opposite sides cross there.', '在光线模型中，光沿直线穿过小孔。来自物体两侧的光线在这里交叉。') },
    { q: words('Which length is the screen distance?', '哪一段长度是像距？'),
      options: [words('From the hole to the screen', '小孔到光屏的距离'), words('From the object to the hole', '物体到小孔的距离'), words('From the object to the screen', '物体到光屏的距离')], answer: 0,
      explain: words('Measure both distances from the hole. For the screen distance, measure from the hole to the screen.', '两种距离都从小孔量起。小孔到光屏的距离就是像距。') },
    { q: words('A 12 cm object is 60 cm from the hole. The screen is 30 cm away. How tall is the image?', '物高为 12 厘米，物距为 60 厘米，像距为 30 厘米。像高是多少？'),
      options: [words('6 cm', '6 厘米'), words('12 cm', '12 厘米'), words('24 cm', '24 厘米')], answer: 0,
      explain: words('The screen distance is half the object distance. Similar triangles make the image half as tall.', '像距是物距的一半。根据相似三角形，像高是物高的一半。') },
    { q: words('The screen is 15 cm from the hole. The object stays still. Where would the image be twice as tall?', '像距为 15 厘米。物体不动，光屏移到离小孔多远处，像会变成原来高度的两倍？'),
      options: [words('30 cm from the hole', '离小孔 30 厘米'), words('7.5 cm from the hole', '离小孔 7.5 厘米'), words('17 cm from the hole', '离小孔 17 厘米')], answer: 0,
      explain: words('Keep the same object distance and double the screen distance. The image height doubles.', '物距不变，像距加倍，像高也加倍。') },
    { q: words('Why can a wide hole make the image blurry?', '孔太大时，像为什么会变模糊？'),
      options: [words('Light from each point spreads over a larger spot', '来自每一点的光铺成更大的光斑'), words('Each spot shrinks to a point', '每个光斑都缩成一个点'), words('The image turns upright', '像转成了正立的')], answer: 0,
      explain: words('Light from one point gets through different parts of the hole. Nearby spots overlap on the screen.', '来自同一点的光穿过小孔的不同位置。光屏上相邻的光斑会重叠。') },
    { q: words('What can spread light when a hole becomes extremely small?', '小孔极小时，什么现象会让光扩散？'),
      options: [words('Diffraction', '衍射'), words('Reflection in a flat mirror', '平面镜反射'), words('A change in object height', '物高改变')], answer: 0,
      explain: words('Diffraction is the spreading of a wave through an opening. It matters more as the hole gets tiny.', '波穿过开口后向外扩散，这叫衍射。孔越小，衍射越明显。') },
    { q: words('Which image can a paper screen catch at its image location?', '把纸当光屏，放在成像的位置，能接到哪种像？'),
      options: [words('The real image from a pinhole', '小孔形成的实像'), words('The virtual image behind a flat mirror', '平面镜后方的虚像'), words('Both images', '两种像都能接到')], answer: 0,
      explain: words('Light reaches the location of the pinhole image. Mirror rays only appear to come from behind the mirror.', '光实际到达了小孔实像的位置。平面镜的反射光只是看起来像从镜后发出。') },
  ];

  function prepareQuiz(host) {
    const question = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    const next = host.querySelector('.qnext');
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    explanation.tabIndex = -1;
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) explanation.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    next.setAttribute('aria-describedby', 'pinhole-explanation');
    explanation.id = 'pinhole-explanation';
  }

  function registerReading(quizHost) {
    const languages = ['en', 'zh'];
    const both = items => items.flatMap(item => languages.map(lang => [item[lang], lang]));
    const staticCopy = [...document.querySelectorAll('.pin-hero [data-zh], main [data-zh], .lab-nav [data-zh], .lab-footer [data-zh]')]
      .map(el => words(el.dataset.en ?? el.textContent.trim(), el.dataset.zh));
    const imageDescriptions = [...document.querySelectorAll('[data-alt-zh]')].map(img => words(img.dataset.altEn, img.dataset.altZh));
    const quizUi = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
    const quizStates = languages.flatMap(lang => {
      const counters = quiz.map((_, i) => Lab.UI.q[lang].replace('{n}', i + 1).replace('{t}', quiz.length));
      const scores = Array.from({ length: quiz.length + 1 }, (_, i) => Lab.UI.done[lang].replace('{s}', i).replace('{t}', quiz.length));
      const feedback = quiz.map(item => Lab.UI.wrong[lang] + item.options[item.answer][lang]);
      return [...counters, ...scores, ...feedback].map(value => [value, lang]);
    });
    Lab.readAll(() => [
      ...both([...staticCopy, ...Object.values(copy), ...imageDescriptions, ...quizUi]),
      ...quizStates,
      ...languages.flatMap(lang => {
        const { height, light, blur, equation } = getReadings();
        const values = [
          ...controls.map(({ key, unit }) => measure(unit === 'mm' ? model[key].toFixed(2) : model[key], unit, lang)),
          measure(height, 'cm', lang), measure(blur, 'mm', lang), equation, `${light}%`, $('eclipse-value').textContent,
          measurementsText(lang), apertureText(lang),
        ];
        return values.map(value => [value, lang]);
      }),
    ]);
    if (Lab.collectAll) Lab.registerPool(both(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
  }

  Lab.ready(() => {
    const resized = new ResizeObserver(entries => {
      for (const { target } of entries) resize(surfaces.find(s => s.element === target));
      requestDraw();
    });
    for (const s of surfaces) {
      resize(s);
      resized.observe(s.element);
    }
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const name = targets.get(entry.target);
        if (entry.isIntersecting) visible.add(name);
        else visible.delete(name);
      }
      requestDraw();
    });
    for (const element of targets.keys()) visibility.observe(element);
    for (const { id, key } of controls) $(id).addEventListener('input', e => setValue(key, +e.target.value));
    dragControl('object-grip', 'object-distance', 'object', -1);
    dragControl('screen-grip', 'ray-screen', 'screen', 1);
    $('triangles').addEventListener('change', requestDraw);
    $('motion').addEventListener('click', () => { playing.street = !playing.street; sync(); });
    $('ray-motion').addEventListener('click', () => { playing.bench = !playing.bench; sync(); });
    preference.addEventListener('change', () => {
      if (preference.matches) playing.street = playing.bench = false;
      sync();
    });
    document.addEventListener('visibilitychange', () => { lastTime = null; requestDraw(); });
    document.querySelectorAll('[data-diameter]').forEach(button => {
      button.addEventListener('click', () => setValue('diameter', +button.dataset.diameter));
    });
    $('balanced-hole').addEventListener('click', () => setValue('diameter', middleDiameter()));
    $('read-measurements').addEventListener('click', () => Lab.speak(measurementsText(Lab.lang)));
    $('read-aperture').addEventListener('click', () => Lab.speak(apertureText(Lab.lang)));
    $('eclipse-position').addEventListener('input', syncEclipse);
    for (const output of document.querySelectorAll('.pin-range output')) output.setAttribute('aria-live', 'off');

    const standard = document.querySelector('.lab-footer > p');
    standard.dataset.zh = '人教版八年级上册 · 光现象 · 光的直线传播与小孔成像';
    standard.textContent = 'PEP Physics, Grade 8 · Light in straight lines and pinhole imaging';

    const video = $('projector-video');
    const [english, chinese] = video.querySelectorAll('track');
    const showVideoError = () => { $('projector-error').hidden = false; };
    video.addEventListener('error', showVideoError);
    video.querySelector('source').addEventListener('error', showVideoError);
    Lab.onLang(() => {
      sync();
      syncEclipse();
      const navLabels = [[document.querySelector('.lab-theme'), Lab.UI.theme], [document.querySelector('.lab-voice'), copy.voiceLabel]];
      for (const [button, label] of navLabels) {
        button.title = L(label);
        button.setAttribute('aria-label', L(label));
      }
      english.label = L(copy.videoLabel);
      chinese.label = L(copy.chineseTrack);
      english.track.mode = Lab.lang === 'en' ? 'showing' : 'disabled';
      chinese.track.mode = Lab.lang === 'zh' ? 'showing' : 'disabled';
    });

    const quizHost = $('pinhole-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    prepareQuiz(quizHost);
    registerReading(quizHost);

    const both = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
    const staticCopy = [...document.querySelectorAll('.pin-hero [data-zh], main [data-zh]')]
      .map(el => words(el.dataset.en ?? el.textContent.trim(), el.dataset.zh));
    Lab.readAll(() => [...both([...staticCopy, ...Object.values(copy)]), [measurementsText(), Lab.lang], [apertureText(), Lab.lang]]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(both(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
  });
})();
