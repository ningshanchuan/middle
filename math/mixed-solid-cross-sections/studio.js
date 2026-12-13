(() => {
  'use strict';
  const { cut, model, flat, side, orange } = window.SliceModel;
  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const names = {
    cube: pair('Cube', '正方体'),
    cylinder: pair('Cylinder', '圆柱'),
    cone: pair('Cone', '圆锥')
  };
  const shapes = {
    empty: pair('No intersection', '切面没有碰到立体'),
    point: pair('One point', '一个点'),
    line: pair('One line segment', '一条线段'),
    triangle: pair('Triangle', '三角形'),
    square: pair('Square', '正方形'),
    quad: pair('Quadrilateral', '四边形'),
    pentagon: pair('Pentagon', '五边形'),
    hexagon: pair('Hexagon', '六边形'),
    circle: pair('Circle', '圆'),
    ellipse: pair('Full ellipse', '完整的椭圆'),
    rim: pair('Curved cut with one straight edge', '有一条直边的曲线截面'),
    twoRims: pair('Curved cut with two straight edges', '有两条直边的曲线截面')
  };
  const copy = {
    play: pair('Play cube sweep', '播放正方体切面动画'),
    pause: pair('Pause the sweep', '暂停切面动画'),
    cubeTip: pair('Keep the tilt at 60° and move the plane up and down. Watch which edges the plane crosses.', '让倾角保持 60°，上下移动切面。看看切面会与哪些棱相交。'),
    cylinderTip: pair('Try a full ellipse, then lift the plane until it crosses the top end face.', '先切出完整的椭圆，再抬高切面，让它穿过圆柱的上底面。'),
    coneTip: pair('Try a level cut. Lift the plane toward the tip and watch the circle shrink.', '先水平切一刀。再把切面向尖顶抬高，看看圆怎样变小。'),
    curveCylinder: pair('Try 40° at height zero. Then slide up to height 1 to reveal a straight edge.', '先试倾角 40°、高度 0 的斜切，再把高度升到 1，观察出现的直边。'),
    curveCone: pair('Tilt and slide. Watch for a straight edge where the plane cuts across the base.', '调整倾角和高度。切面穿过底面时，留意截面上的直边。'),
    levelCylinder: pair('Slide the level plane. The circle stays the same size between the end faces.', '上下移动水平切面。只要切面还在两个底面之间，截面圆的大小就不变。'),
    levelCone: pair('Slide the level plane toward the tip to shrink the circle.', '把水平切面向尖顶移，截面圆就会变小。'),
    pinned: pair('Slice pinned below.', '截面已收藏，可在下方查看。'),
    restored: pair('Pinned cut restored in the studio.', '实验室已恢复收藏的切法。'),
    cleared: pair('Pins cleared.', '收藏已清空。'),
    speakFailed: pair('Audio was interrupted or is unavailable.', '朗读已中断，或当前无法播放。'),
    voice: pair('Read-aloud voice', '朗读声音'),
    theme: pair('Toggle dark mode', '切换深色模式'),
    fullScreen: pair('Full screen', '全屏'),
    exitFullScreen: pair('Exit full screen', '退出全屏'),
    title: pair('Slice a Solid at an Angle', '斜着切立体：截面怎样变形')
  };
  function preset(name, zh, h, tilt) {
    return { name: pair(name, zh), h, tilt };
  }
  const presets = {
    cube: [
      preset('Corner cut', '切角', 2.6, 60),
      preset('Level square', '水平切出正方形', 0, 0),
      preset('Four sides', '斜切四边形', 0, 30),
      preset('Six sides', '斜切六边形', 0, 60)
    ],
    cylinder: [
      preset('Level circle', '水平切圆', 0, 0),
      preset('Full ellipse', '完整椭圆', 0, 40),
      preset('Through the top', '切到上底面', 1, 40)
    ],
    cone: [
      preset('Wide circle', '大圆截面', -.7, 0),
      preset('Narrow circle', '小圆截面', .7, 0),
      preset('Through the base', '切到底面', -.9, 40)
    ]
  };
  const quiz = [
    {
      q: pair('Which points make up a cross section?', '哪些点组成了一个截面？'),
      options: [
        pair('All points shared by the solid and the cutting plane', '立体与切面共有的所有点'),
        pair('Only the points on the solid’s outside edges', '只有立体外部棱上的点'),
        pair('All points in the solid’s shadow', '立体影子里的所有点')
      ],
      answer: 0,
      explain: pair('A cross section includes the inside of the flat region as well as its boundary.', '截面包括整个平面区域，既有边界，也有内部。')
    },
    {
      q: pair('A cut crosses two edges of one cube face. How do you draw the boundary there?', '切面穿过同一个面上的两条棱。怎样画出这个面上的截线？'),
      options: [
        pair('Draw an arc through the two crossings', '画一条经过两个交点的弧线'),
        pair('Join the two crossings with a straight segment', '用线段连接两个交点'),
        pair('Trace all four edges of that face', '描出这个面的四条棱')
      ],
      answer: 1,
      explain: pair('Two intersecting planes meet along a line. The face limits that line to a segment.', '两个相交的平面交于一条直线。在正方体这个面内，只保留其中一条线段。')
    },
    {
      q: pair('A plane cuts across a cube’s corner. It slides to cross the inside of all six faces. What changes?', '切面先切过正方体的一角，再平移到穿过六个面的内部。截面怎样变化？'),
      options: [
        pair('The triangle becomes a hexagon', '三角形变成六边形'),
        pair('The triangle stays a triangle', '三角形始终是三角形'),
        pair('The triangle becomes a circle', '三角形变成圆')
      ],
      answer: 0,
      explain: pair('The corner cut crosses three faces. Each of the six faces in the second cut contributes a side.', '切角时穿过三个面。第二次切面穿过六个面，每个面都给截面添一条边。')
    },
    {
      q: pair('A plane parallel to the base slices through the middle of a cube. What shape appears?', '一个平行于底面的切面从正方体中间穿过。所得截面是什么形状？'),
      options: [pair('A pentagon', '五边形'), pair('A triangle', '三角形'), pair('A square', '正方形')],
      answer: 2,
      explain: pair('The plane crosses the four upright edges at the same height. The section matches the cube’s base.', '切面在同一高度穿过四条竖直的棱。截面的形状和大小都与底面相同。')
    },
    {
      q: pair('You slide a plane through a fixed cube. The cube stays whole. Which view always stays the same?', '切面在固定的正方体中平移，正方体仍保持完整。哪种图形始终不变？'),
      options: [
        pair('The plane’s cross section', '切面上的截面'),
        pair('The whole cube’s top-view shadow', '整个正方体的俯视投影'),
        pair('The shape bounded by the highlighted edge crossings', '棱上的亮点围成的图形')
      ],
      answer: 1,
      explain: pair('The top-view shadow depends on the whole cube. The section depends on where the plane crosses it.', '俯视投影由整个正方体决定。截面则随切面的位置而变化。')
    },
    {
      q: pair('A tilted plane crosses a right circular cylinder and misses both end faces. What is the section?', '一个斜切面穿过直圆柱，避开了上下两个底面。所得截面是什么？'),
      options: [pair('A full ellipse', '完整的椭圆'), pair('A rectangle', '长方形'), pair('A curve joined to a straight edge', '曲线与直边围成的图形')],
      answer: 0,
      explain: pair('With neither end face in the cut, the elliptical boundary closes all the way around the curved wall.', '切面没有碰到端面，椭圆形的边界就会沿圆柱的侧面完整闭合。')
    },
    {
      q: pair('An oblique cylinder cut passes through the inside of the top end face. What does that face add?', '斜切圆柱时，切面穿过上底面的内部。这个底面给截面添了什么？'),
      options: [pair('A second full ellipse', '第二个完整的椭圆'), pair('A straight edge', '一条直边'), pair('A circular hole', '一个圆孔')],
      answer: 1,
      explain: pair('The cutting plane meets the flat end face in a straight segment across the disk.', '切面与平坦的底面相交，在圆面内留下一条直线段。')
    },
    {
      q: pair('Keep a cone cut level and slide it toward the tip. How does its section change?', '让圆锥的切面保持水平，并向尖顶移动。截面怎样变化？'),
      options: [
        pair('The circle gets wider', '圆越来越大'),
        pair('The circle turns into a triangle before the tip', '到尖顶之前，圆会变成三角形'),
        pair('The circle gets smaller until it reaches a point', '圆越来越小，到尖顶时只剩一个点')
      ],
      answer: 2,
      explain: pair('An upright cone narrows toward its tip. Every level slice below the tip and inside the cone is circular.', '直圆锥越靠近尖顶越窄。尖顶下方、圆锥内的水平截面都是圆。')
    }
  ];

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = { solid: 'cube', h: 2.6, tilt: 60, yaw: -.22, pitch: .39, playing: !motion.matches };
  const curve = { solid: 'cylinder', h: 0, tilt: 40 };
  const comparison = { h: 0, shadows: false };
  const pins = [];
  const presetButtons = [...$('cut-presets').querySelectorAll('button')];
  const solidButtons = [...$('solids').querySelectorAll('button')];
  const curveButtons = [...document.querySelectorAll('[data-curve]')];
  const corner = cut('cube', 2.6, 60);
  const tilt = $('cut-tilt'), height = $('cut-height');
  let heroSection, shownShape = '', compareSection, curveSection;
  let frame = 0, last = null, time = 0, visible = true, activePointer = null;
  let comparisonFrame = 0, comparisonTarget = 0, speechRun = 0, status = null;

  const signed = n => n === 0 ? '0' : (n < 0 ? '−' : '+') + Math.abs(n).toFixed(1);
  const precision = n => Math.round(n * 10) / 10;
  const translated = (id, value) => { $(id).textContent = Lab.L(value); };
  const spokenHeight = n => pair('Height ' + n + '.', '高度 ' + n + '。');
  const spokenTilt = n => pair('Tilt ' + n + ' degrees.', '倾角 ' + n + ' 度。');
  const radiusLabel = h => {
    const radius = Math.sqrt(1 - h ** 2);
    const value = Number(radius.toFixed(2));
    const exact = Math.abs(radius - value) < 1e-8;
    return pair('Slice radius ' + (exact ? '' : '≈ ') + value, '截面半径' + (exact ? ' ' : '约为 ') + value);
  };
  function setStatus(value) {
    status = value;
    translated('slice-status', value);
  }
  function controls(input, output, value, text) {
    if (+input.value !== value) input.value = value;
    if (output.textContent !== text) output.textContent = text;
    if (input.getAttribute('aria-valuetext') !== text) input.setAttribute('aria-valuetext', text);
  }

  function paintHero() {
    model($('solid-view'), heroSection, hero.yaw, hero.pitch);
    flat($('flat-view'), heroSection);
  }

  function updateHero() {
    heroSection = cut(hero.solid, hero.h, hero.tilt);
    paintHero();
    if (shownShape !== heroSection.kind) {
      shownShape = heroSection.kind;
      translated('cut-shape', shapes[shownShape]);
    }
    controls(height, $('height-value'), precision(hero.h), signed(precision(hero.h)));
    controls(tilt, $('tilt-value'), hero.tilt, hero.tilt + '°');
    presetButtons.forEach((button, i) => {
      const option = presets[hero.solid][i];
      if (!option) return;
      const selected = String(!hero.playing && hero.h === option.h && hero.tilt === option.tilt);
      if (button.getAttribute('aria-pressed') !== selected) button.setAttribute('aria-pressed', selected);
    });
  }

  function heroLabels() {
    translated('sweep-text', hero.playing ? copy.pause : copy.play);
    $('sweep').dataset.playing = hero.playing;
    translated('cut-tip', copy[hero.solid + 'Tip']);
    solidButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.solid === hero.solid));
    presetButtons.forEach((button, i) => {
      const option = presets[hero.solid][i];
      button.hidden = !option;
      button.textContent = Lab.L(option?.name);
    });
  }

  function syncAnimation() {
    const active = hero.playing && visible && !document.hidden;
    if (active && !frame) frame = requestAnimationFrame(animate);
    if (!active) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
    }
  }

  function animate(now) {
    if (last !== null) time += Math.min(now - last, 45);
    last = now;
    const phase = time % 9600;
    // Pause at each end so the two outlines are easy to study.
    const t = Math.max(0, Math.min(1, (phase < 4800 ? phase - 650 : 8950 - phase) / 3250));
    const eased = t * t * (3 - 2 * t);
    hero.h = 2.6 * (1 - eased);
    hero.yaw = -.22 + .55 * eased;
    hero.pitch = .39 + .13 * eased;
    if (hero.h !== heroSection.p.height) updateHero();
    frame = requestAnimationFrame(animate);
  }

  function pause() {
    if (!hero.playing) return;
    hero.playing = false;
    hero.h = precision(hero.h);
    syncAnimation();
    heroLabels();
  }

  function loadCut(solid, option) {
    pause();
    setStatus(null);
    Object.assign(hero, { solid, h: option.h, tilt: option.tilt });
    heroLabels();
    updateHero();
  }
  $('sweep').addEventListener('click', () => {
    setStatus(null);
    if (hero.playing) pause();
    else {
      Object.assign(hero, { solid: 'cube', h: 2.6, tilt: 60, yaw: -.22, pitch: .39, playing: true });
      time = 0;
      heroLabels();
      syncAnimation();
    }
    updateHero();
  });
  height.addEventListener('input', () => {
    const value = +height.value;
    pause();
    setStatus(null);
    hero.h = value;
    updateHero();
  });
  tilt.addEventListener('input', () => {
    const value = +tilt.value;
    pause();
    setStatus(null);
    hero.tilt = value;
    updateHero();
  });
  [height, tilt].forEach(input => input.addEventListener('focus', () => {
    if (hero.playing) { pause(); updateHero(); }
  }));
  solidButtons.forEach(button => button.addEventListener('click', () => {
    const solid = button.dataset.solid;
    loadCut(solid, presets[solid][solid === 'cube' ? 3 : 1]);
  }));
  presetButtons.forEach((button, i) => button.addEventListener('click', () => loadCut(hero.solid, presets[hero.solid][i])));

  function turn(dx, dy) {
    pause();
    hero.yaw += dx;
    hero.pitch = Math.max(-1.34, Math.min(1.34, hero.pitch + dy));
    updateHero();
  }
  const orbit = $('orbit-slice');
  orbit.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    orbit.setPointerCapture(e.pointerId);
    activePointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  orbit.addEventListener('pointermove', e => {
    if (activePointer?.id !== e.pointerId) return;
    const dx = e.clientX - activePointer.x, dy = e.clientY - activePointer.y;
    if (!dx && !dy) return;
    activePointer.x = e.clientX;
    activePointer.y = e.clientY;
    turn(dx * .013, dy * .013);
  });
  orbit.addEventListener('lostpointercapture', () => { activePointer = null; });
  orbit.addEventListener('keydown', e => {
    const turnBy = { ArrowLeft: [-.13, 0], ArrowRight: [.13, 0], ArrowUp: [0, .11], ArrowDown: [0, -.11] }[e.key];
    if (!turnBy) return;
    e.preventDefault();
    turn(...turnBy);
  });

  function pinTitle(item) {
    return pair(
      names[item.solid].en + ' · ' + shapes[item.section.kind].en,
      names[item.solid].zh + ' · ' + shapes[item.section.kind].zh
    );
  }
  function renderPins() {
    $('pin-shelf').hidden = !pins.length;
    $('pins').replaceChildren();
    for (const item of pins) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'slice-button';
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span'), meta = document.createElement('span');
      const angleValue = document.createElement('span'), heightValue = document.createElement('span');
      label.className = 'pin-label';
      meta.className = 'pin-meta';
      label.textContent = Lab.L(pinTitle(item));
      angleValue.textContent = item.tilt + '°';
      heightValue.textContent = signed(item.h);
      meta.append(angleValue, ' · ', heightValue);
      button.setAttribute('aria-label', [pinTitle(item), spokenTilt(item.tilt), spokenHeight(item.h)].map(Lab.L).join(' '));
      button.append(canvas, label, meta);
      button.addEventListener('click', () => {
        loadCut(item.solid, item);
        setStatus(copy.restored);
      });
      $('pins').append(button);
      item.canvas = canvas;
      flat(canvas, item.section);
    }
  }
  $('pin-cut').addEventListener('click', () => {
    pause();
    updateHero();
    const item = { solid: hero.solid, h: hero.h, tilt: hero.tilt, section: heroSection };
    const duplicate = pins.findIndex(pin => pin.solid === item.solid && pin.h === item.h && pin.tilt === item.tilt);
    if (duplicate >= 0) pins.splice(duplicate, 1);
    pins.unshift(item);
    if (pins.length > 3) pins.pop();
    renderPins();
    setStatus(copy.pinned);
  });
  $('clear-pins').addEventListener('click', () => {
    pins.length = 0;
    renderPins();
    $('pin-cut').focus();
    setStatus(copy.cleared);
  });
  $('read-cut').addEventListener('click', () => {
    pause();
    updateHero();
    const lang = Lab.lang;
    const run = ++speechRun;
    const reading = [shapes[shownShape], spokenTilt(hero.tilt), spokenHeight(hero.h)].map(item => item[lang]);
    setStatus(null);
    const next = i => Lab.speak(reading[i], { lang, onend: ok => {
      if (run !== speechRun || lang !== Lab.lang) return;
      if (!ok) setStatus(copy.speakFailed);
      else if (i + 1 < reading.length) next(i + 1);
    } });
    next(0);
  });

  function paintComparison() {
    model($('compare-a'), corner, .53, .32, true);
    paintSlidingCut();
    if (comparison.shadows) flat($('shadow-view'), corner, { shadow: true });
  }
  function paintSlidingCut() {
    model($('compare-b'), compareSection, .53, .32, true);
  }

  function updateComparison() {
    compareSection = cut('cube', comparison.h, 60);
    const shownHeight = precision(comparison.h);
    controls($('compare-height'), $('compare-value'), shownHeight, signed(shownHeight));
    const shape = Lab.L(shapes[compareSection.kind]);
    if ($('compare-shape').textContent !== shape) $('compare-shape').textContent = shape;
    paintSlidingCut();
  }
  function slideComparison(target) {
    cancelAnimationFrame(comparisonFrame);
    comparisonFrame = 0;
    comparisonTarget = target;
    if (motion.matches || comparison.h === target) {
      comparison.h = target;
      updateComparison();
      return;
    }
    const start = performance.now(), from = comparison.h;
    const step = now => {
      const t = Math.min(1, (now - start) / 600);
      const eased = t * t * (3 - 2 * t);
      comparison.h = t === 1 ? target : from + (target - from) * eased;
      updateComparison();
      comparisonFrame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    comparisonFrame = requestAnimationFrame(step);
  }
  function stopSliding() {
    if (!comparisonFrame) return;
    cancelAnimationFrame(comparisonFrame);
    comparisonFrame = 0;
    comparison.h = precision(comparison.h);
    updateComparison();
  }
  $('compare-height').addEventListener('focus', stopSliding);
  $('compare-height').addEventListener('pointerdown', stopSliding);
  $('compare-height').addEventListener('input', e => {
    const value = +e.target.value;
    stopSliding();
    comparison.h = value;
    updateComparison();
  });
  $('compare-center').addEventListener('click', () => slideComparison(0));
  $('compare-match').addEventListener('click', () => slideComparison(corner.p.height));
  $('compare-shadow').addEventListener('click', () => {
    comparison.shadows = !comparison.shadows;
    $('compare-shadow').setAttribute('aria-expanded', comparison.shadows);
    $('comparison-shadows').hidden = !comparison.shadows;
    if (comparison.shadows) flat($('shadow-view'), corner, { shadow: true });
  });

  function paintCurve() {
    side($('curve-side'), curveSection);
    flat($('curve-flat'), curveSection);
  }
  function updateCurve() {
    curveSection = cut(curve.solid, curve.h, curve.tilt);
    controls($('curve-height'), $('curve-value'), curve.h, signed(curve.h));
    controls($('curve-angle'), $('curve-angle-value'), curve.tilt, curve.tilt + '°');
    const shape = Lab.L(shapes[curveSection.kind]);
    if ($('curve-shape').textContent !== shape) $('curve-shape').textContent = shape;
    const tips = curve.tilt === 0
      ? { cylinder: copy.levelCylinder, cone: copy.levelCone }
      : { cylinder: copy.curveCylinder, cone: copy.curveCone };
    translated('curve-tip', tips[curve.solid]);
    curveButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.curve === curve.solid));
    paintCurve();
  }
  $('curve-height').addEventListener('input', e => {
    curve.h = +e.target.value;
    updateCurve();
  });
  $('curve-angle').addEventListener('input', e => {
    curve.tilt = +e.target.value;
    updateCurve();
  });
  function curveExample(tilt) {
    Object.assign(curve, { tilt, h: 0 });
    updateCurve();
  }
  $('curve-level').addEventListener('click', () => curveExample(0));
  $('curve-oblique').addEventListener('click', () => curveExample(40));
  curveButtons.forEach(button => button.addEventListener('click', () => {
    curve.solid = button.dataset.curve;
    updateCurve();
  }));
  function updateOrange() {
    const input = $('orange-height');
    const h = +input.value;
    controls(input, $('orange-value'), h, signed(h));
    const label = Lab.L(radiusLabel(h));
    if ($('orange-radius').textContent !== label) $('orange-radius').textContent = label;
    orange($('orange-view'), h);
  }
  $('orange-height').addEventListener('input', updateOrange);

  function speechRows(items) {
    return items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  }

  Lab.ready(() => {
    // Upcoming entries are excluded from the shared topic lookup.
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!Lab.topic && crumb) {
      const trail = document.createElement('span');
      trail.className = 't';
      const title = document.createElement('span');
      trail.append('/ ', title);
      crumb.append(trail);
      Lab.onLang(() => {
        title.textContent = Lab.L(copy.title);
        document.title = Lab.L(copy.title) + ' · ' + Lab.L(Lab.UI.home);
      });
    }
    Lab.quiz($('quiz'), quiz, { count: quiz.length });
    const qtext = $('quiz').querySelector('.qtext');
    qtext.tabIndex = -1;
    $('quiz').querySelector('.feedback').setAttribute('role', 'status');
    $('quiz').addEventListener('click', event => {
      if (event.target.closest('.qnext')) qtext.focus();
      if (event.detail === 0 && event.target.closest('.opt')) $('quiz').querySelector('.qnext').focus();
    });

    const htmlText = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      template.content.querySelectorAll('span').forEach(span => span.before(' '));
      return template.content.textContent.replace(/\s+/g, ' ').trim();
    };
    const staticText = [...document.querySelectorAll('.slice-lesson [data-zh], .slice-lesson [data-zh-html]')]
      .map(el => el.dataset.zhHtml
        ? pair(htmlText(el.dataset.enHtml ?? el.innerHTML), htmlText(el.dataset.zhHtml))
        : pair(el.dataset.en ?? el.textContent, el.dataset.zh));
    const accessibilityText = [...document.querySelectorAll('[data-label-en], [data-alt-en]')].map(el =>
      pair(el.dataset.labelEn || el.dataset.altEn, el.dataset.labelZh || el.dataset.altZh));
    const navText = [...document.querySelectorAll('.slice-lesson [data-nav]')]
      .map(el => pair(el.dataset.nav, el.dataset.navZh));
    const dynamicText = [...Object.values(shapes), ...Object.values(names), ...Object.values(copy),
      ...Object.values(presets).flat().map(item => item.name)];
    const pinText = Object.keys(names).flatMap(solid => Object.keys(shapes)
      .map(kind => pinTitle({ solid, section: { kind } })));
    const settingsText = Array.from({ length: 71 }, (_, i) => {
      const height = (i - 35) / 10;
      return [spokenHeight(height), spokenTilt(i), pair(signed(height), signed(height)), pair(i + '°', i + '°')];
    }).flat();
    const radii = Array.from({ length: 11 }, (_, i) => radiusLabel(i / 10));
    const captions = [pair('A Corner cut', 'A 切角'), pair('B Sliding cut', 'B 平移切面')];
    Lab.readAll(() => speechRows([...staticText, ...accessibilityText, ...navText, ...dynamicText,
      ...pinText, ...settingsText, ...radii, ...captions]));
    Lab.readAll(() => [...document.querySelectorAll('.slice-lesson figcaption, .slice-lesson li, .slice-lesson h3')]
      .flatMap(el => {
        const reading = Lab.readUnits(el);
        return reading ? reading.parts.map(text => [text, reading.lang]) : [];
      }));
    if (Lab.collectAll) {
      Lab.registerPool(speechRows([
        ...quiz.flatMap(q => [q.q, ...q.options, q.explain,
          pair(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh)]),
        Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
        ...quiz.map((_, i) => pair(...['en', 'zh'].map(lang => Lab.UI.q[lang].replace('{n}', i + 1).replace('{t}', quiz.length)))),
        ...Array.from({ length: quiz.length + 1 }, (_, i) => pair(...['en', 'zh'].map(lang =>
          Lab.UI.done[lang].replace('{s}', i).replace('{t}', quiz.length))))
      ]));
    }

    Lab.onLang(() => {
      [['.lab-theme', copy.theme], ['.lab-voice', copy.voice]].forEach(([selector, title]) => {
        const button = document.querySelector(selector);
        if (button) {
          button.title = Lab.L(title);
          button.setAttribute('aria-label', button.title);
        }
      });
      document.querySelectorAll('.lab-lang button').forEach(button => {
        button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
      });
      document.querySelectorAll('[data-label-en]').forEach(el => {
        el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.labelZh : el.dataset.labelEn);
      });
      $('orange-photo').alt = Lab.lang === 'zh' ? $('orange-photo').dataset.altZh : $('orange-photo').dataset.altEn;
      shownShape = '';
      heroLabels();
      updateHero();
      updateComparison();
      updateCurve();
      updateOrange();
      renderPins();
      setStatus(status);
    });

    let resizeFrame = 0;
    const resize = new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        paintHero();
        paintComparison();
        paintCurve();
        updateOrange();
        pins.forEach(item => flat(item.canvas, item.section));
      });
    });
    ['slice', 'compare', 'curves', 'field', 'solid-view', 'flat-view'].forEach(id => resize.observe($(id)));
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    }).observe($('solid-view'));
    document.addEventListener('visibilitychange', syncAnimation);
    motion.addEventListener('change', () => {
      if (motion.matches) {
        pause();
        updateHero();
        if (comparisonFrame) slideComparison(comparisonTarget);
      }
    });
    syncAnimation();
  });
})();
