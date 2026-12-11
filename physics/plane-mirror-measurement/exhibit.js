(() => {
  'use strict';

  const words = (en, zh) => ({ en, zh });
  const gap = (a, b) => Math.abs(a - b);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const eyeDepth = 44;
  const eyeOffset = 14;
  const alignmentTolerance = 0.28;
  const lanternOutline = new Path2D('M0 0 L0 10 Q20 15 25 32 L19 32 L17 78 Q14 87 6 89 L6 92 L23 96 L23 103 L-23 103 L-23 96 L-6 92 L-6 89 Q-14 87 -17 78 L-19 32 L-25 32 Q-20 15 0 10');

  // Project a point behind the glass onto the sightline's intercept at the glass.
  function atGlass(eye, depth, sideways = 0) {
    return (eye * depth + sideways * eyeDepth) / (eyeDepth + depth);
  }

  const copy = {
    title: words('Find the Image Behind the Mirror', '平面镜成像：寻找像的位置'),
    lineUp: words('The tips look close from here. Compare the other view.', '从这里看，两个顶尖很接近。换个视角比较。'),
    near: words('The tips are close in both views. Try a small adjustment.', '从两个位置看，顶尖都很接近。再微调一下。'),
    left: words('The dashed tip sits to the left of the reflection.', '虚线灯的顶尖在像的顶尖左边。'),
    right: words('The dashed tip sits to the right of the reflection.', '虚线灯的顶尖在像的顶尖右边。'),
    both: words('The two outlines overlap in both views.', '从两个位置看，两盏灯的轮廓都重合。'),
    record: words('Record trial', '记录这次测量'),
    update: words('Update trial', '更新这次测量'),
    logged: words('Measurement saved in the log.', '已保存到测量记录。'),
    full: words('Three distances recorded. Clear the log for a new set.', '已记录三组距离。清空后可记下一组实验。'),
    empty: words('Record a trial to start the log.', '记录第一次测量，开始填写表格。'),
    more: words('Try another object distance. The table keeps one reading per distance.', '换一个物距再试。每个物距保留一条记录。'),
    done: words('All three distance pairs agree. Check both views to confirm sideways alignment, too.', '三组物距和估计像距都相等。再从两个视角确认横向位置是否重合。'),
    mismatch: words('Restore the trial with the largest gap. Switch views and use the shift to explain the difference.', '重现差值最大的一次。切换视角，用看到的视差解释这个差值。'),
    largest: words('Largest gap', '最大差值'),
    atImage: words('The screen is at the image distance. It still shows only a soft patch of light.', '光屏已移到像的位置。屏上仍然只有一片散开的光。'),
    nearer: words('The screen is closer to the glass than the image is. Slide it back to compare.', '光屏比像更靠近玻璃。把光屏向后移，再比较。'),
    farther: words('The screen is farther from the glass than the image is. Slide it forward to compare.', '光屏比像离玻璃更远。把光屏向前移，再比较。'),
    sight: words('Model of a lit lantern and the view through glass, with a reflected tip and a movable unlit tip.', '发光的灯和透过玻璃的观察模型，显示像的顶尖和可移动的未点亮的灯。'),
    bench: words('Overhead ray diagram showing the glass, two eyes, a lantern, its virtual image and a screen.', '俯视光路图，画有玻璃、两个观察位置、灯、灯的虚像和光屏。'),
    eyeA: words('A', 'A'),
    eyeB: words('B', 'B'),
    glass: words('The slanted pane reflects the hidden actor and lets the audience see the stage through it.', '倾斜的玻璃反射台下演员的光，也让观众透过玻璃看见舞台。'),
    actor: words('A bright lamp lights the hidden actor below the stage. The audience sees this actor by reflection.', '亮灯照着藏在台下的演员。观众通过反射看见这名演员。'),
    image: words('The ghost on the stage is the actor’s virtual image. The artist also shows the actor below.', '台上的幽灵是演员的虚像。画家也画出了藏在台下的演员。'),
    footer: words('PEP Grade 8 Physics · Light phenomena · Plane mirror investigation', '人教版八年级上册物理 · 光现象 · 探究平面镜成像的特点'),
    voice: words('Read-aloud settings', '朗读设置')
  };

  function cm(value, lang = Lab.lang) {
    return String(value).replace('-', '−') + (lang === 'zh' ? ' 厘米' : ' cm');
  }

  function rulerText(value, lang = Lab.lang) {
    const d = cm(value, lang);
    return lang === 'zh' ? '物距 ' + d + '＝像距 ' + d : 'Object distance ' + d + ' = image distance ' + d;
  }

  const quiz = [
    {
      q: words('The lit lantern is 18 cm in front of the glass. Where is its image?', '发光的灯在玻璃前 18 厘米处。像在哪里？'),
      options: [words('18 cm behind the glass', '玻璃后 18 厘米处'), words('9 cm behind the glass', '玻璃后 9 厘米处'), words('On the glass surface', '玻璃面上')],
      answer: 0,
      explain: words('The image and object are equally far from the reflecting plane, on opposite sides.', '像和物体在反射面的两侧，到反射面的垂直距离相等。')
    },
    {
      q: words('The two tips overlap from A but separate from B. What does that show?', '从 A 看，两个顶尖重合；从 B 看却错开了。这说明什么？'),
      options: [words('The reflection moved when you moved', '人一移动，像的位置也移动了'), words('The unlit lantern and image occupy different positions', '未点亮的灯与像的位置不同'), words('The image disappeared', '像消失了')],
      answer: 1,
      explain: words('That shift is parallax. Tips in different places can still overlap from a single viewpoint.', '这种相对移动叫视差。即使两个顶尖位置不同，从一个视角看也可能重合。')
    },
    {
      q: words('Why use see-through glass for the matching experiment?', '测像的位置时，为什么要用透明的玻璃？'),
      options: [words('It makes the reflection larger', '玻璃能把像放大'), words('It focuses light on the unlit lantern', '玻璃能把光会聚到另一盏灯上'), words('You can see the reflection and the lantern behind the glass together', '可以同时看到像和玻璃后面那盏灯')],
      answer: 2,
      explain: words('Some light reflects from the glass. Some light passes through, so the unlit lantern is also visible.', '玻璃反射一部分光，也让一部分光透过，所以能同时看到像和未点亮的灯。')
    },
    {
      q: words('How should the ruler meet the reflecting plane?', '测量物距时，直尺与反射面应成什么角度？'),
      options: [words('At a right angle', '成直角'), words('At any angle', '任意角度都可以'), words('Along the plane', '直尺沿着反射面放')],
      answer: 0,
      explain: words('The perpendicular distance is the shortest path to the plane. A slanted ruler reads too long.', '到镜面的垂直线段最短。直尺放斜了，测得的距离会偏大。')
    },
    {
      q: words('Put a paper screen at the image position behind the glass. What appears on it?', '把白纸光屏放在玻璃后方的像的位置。屏上会出现什么？'),
      options: [words('A sharp, upside-down lantern', '清晰、倒立的灯像'), words('No sharp lantern image', '没有清晰的灯像'), words('A sharp, upright lantern', '清晰、正立的灯像')],
      answer: 1,
      explain: words('Reflected light stays in front. Light passing through the glass spreads into a soft patch on the screen.', '反射光留在镜前。透过玻璃的光在光屏上形成一片散开的光。')
    },
    {
      q: words('In the overhead diagram, what do the dashed lines behind the glass represent?', '俯视光路图中，玻璃后方的虚线表示什么？'),
      options: [words('Light emitted by the virtual image', '虚像发出的光'), words('Light absorbed by the glass', '玻璃吸收的光'), words('Reflected rays traced backward', '反射光线的反向延长线')],
      answer: 2,
      explain: words('The extensions locate the virtual image. The light reaching your eyes bounced off the glass.', '反向延长线的交点就是虚像的位置。进入眼睛的光是被玻璃反射的。')
    },
    {
      q: words('A 7 cm tall object stands 10 cm in front of a flat mirror. How tall is its image?', '一个高 7 厘米的物体在平面镜前 10 厘米处。它的像有多高？'),
      options: [words('7 cm', '7 厘米'), words('10 cm', '10 厘米'), words('14 cm', '14 厘米')],
      answer: 0,
      explain: words('A plane mirror makes an upright image the same height as its object, even when the distance changes.', '平面镜成正立、等大的像。改变物距也不会改变像的实际高度。')
    },
    {
      q: words('An object is 16 cm from the glass. Your estimated image distance is 13 cm. What should you check?', '物距是 16 厘米，估计像距为 13 厘米。你应该检查什么？'),
      options: [words('Whether the image sends out more light', '像发出的光是否变多'), words('Whether the tips line up from a second viewpoint', '换个位置观察，两个顶尖是否仍然重合'), words('Whether the glass changed the lantern’s height', '玻璃是否改变了灯的高度')],
      answer: 1,
      explain: words('The 3 cm gap suggests measurement error. Check for parallax and measure straight out from the reflecting plane.', '3 厘米的差值提示测量可能有误。检查是否有视差，还要沿垂直于镜面的方向测量。')
    }
  ];

  function line(ctx, points, color, width = 1, dash = []) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function dot(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function box(ctx, x, y, width, height, radius, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }

  function halo(ctx, x, y, radius, color) {
    const light = ctx.createRadialGradient(x, y, 1, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, 'transparent');
    dot(ctx, x, y, radius, light);
  }

  function lantern(ctx, x, y, size, kind, pulse) {
    const marker = kind === 'marker';
    const ghost = kind === 'ghost';
    const bright = ghost ? '#bafce3' : '#fff1c5';
    const rim = ghost ? '#64c8b6' : '#d49142';
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    if (!marker) {
      halo(ctx, 0, 46, 82 + pulse * 6, ghost ? '#3fcca777' : '#f1a84486');
      halo(ctx, 0, 69, 37, ghost ? '#85f5c791' : '#ffe3a8a0');
    }
    ctx.lineJoin = 'round';
    if (marker) {
      ctx.strokeStyle = '#eff3fa';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.stroke(lanternOutline);
      ctx.setLineDash([]);
      dot(ctx, 0, 0, 3.5, '#eff3fa');
      ctx.restore();
      return;
    }

    const metal = ctx.createLinearGradient(-24, 0, 24, 0);
    metal.addColorStop(0, ghost ? '#134e53' : '#44221f');
    metal.addColorStop(.44, rim);
    metal.addColorStop(.56, bright);
    metal.addColorStop(1, ghost ? '#285b63' : '#713e28');
    ctx.fillStyle = metal;
    ctx.fill(lanternOutline);
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.3;
    ctx.stroke(lanternOutline);

    const glass = ctx.createLinearGradient(0, 31, 0, 88);
    glass.addColorStop(0, ghost ? '#184950' : '#6e3935');
    glass.addColorStop(.5, rim);
    glass.addColorStop(.87, bright);
    glass.addColorStop(1, ghost ? '#4c9a87' : '#b27536');
    box(ctx, -16, 32, 32, 52, 6, glass, bright);
    halo(ctx, 0, 71, 24, ghost ? '#d5fff3d0' : '#fff2c7f0');
    ctx.beginPath();
    ctx.moveTo(0, 75);
    ctx.bezierCurveTo(-9, 74, -5, 66, 1 + pulse, 61);
    ctx.bezierCurveTo(2, 67, 8, 72, 0, 75);
    ctx.fillStyle = bright;
    ctx.fill();
    for (const side of [-1, 1]) {
      line(ctx, [[side * 9, 34], [side * 7, 81]], rim, 1.5);
      line(ctx, [[side * 18, 85], [side * 9, 89]], bright, 1.2);
    }
    line(ctx, [[-21, 30], [21, 30]], bright, 1.2);
    line(ctx, [[-20, 97], [20, 97]], bright, 1.2);
    dot(ctx, 0, 0, 2.7, bright);
    ctx.restore();
  }

  function stageSize(width, height) {
    const divider = width * .33;
    return {
      divider,
      center: (divider + width) / 2,
      projectScale: Math.min(12, width * .017),
      tip: height * .27,
      size: Math.min(height / 145, width / 223)
    };
  }

  function drawSight(ctx, width, height, scene, seconds) {
    const { divider, center, projectScale, tip, size } = stageSize(width, height);
    const floor = height * .76;
    const pulse = Math.sin(seconds * 2.1) * .6 + Math.sin(seconds * 3.3) * .4;
    const warm = ctx.createLinearGradient(0, 0, divider, height);
    warm.addColorStop(0, '#1d252e');
    warm.addColorStop(.58, '#37272a');
    warm.addColorStop(1, '#141b24');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, divider, height);
    const glass = ctx.createLinearGradient(divider, 0, width, height);
    glass.addColorStop(0, '#12353c');
    glass.addColorStop(.57, '#10262e');
    glass.addColorStop(1, '#091c24');
    ctx.fillStyle = glass;
    ctx.fillRect(divider, 0, width - divider, height);

    // The two compartments show the reference lantern and the sight picture.
    for (const [left, right, origin, tint] of [[0, divider, divider / 2, '#ffc67523'], [divider, width, center, '#9beaeb28']]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, 0, right - left, height);
      ctx.clip();
      for (let i = -7; i <= 7; i++) line(ctx, [[origin + i * 19, floor - 26], [origin + i * 57, height]], tint);
      for (const step of [0, 9, 25, 48, 79]) line(ctx, [[left, floor - 26 + step], [right, floor - 26 + step]], tint);
      ctx.restore();
    }
    box(ctx, divider + 11, 43, width - divider - 22, floor - 28, 13, null, '#91dfd659');
    box(ctx, divider + 16, 48, width - divider - 32, floor - 38, 10, null, '#91dfd626');
    line(ctx, [[divider, 43], [divider, height - 35]], '#9bded561', 1.5);
    line(ctx, [[divider + 1, 49], [divider + 1, height - 40]], '#a9f5e724', 3);

    const sourceX = divider * .5 + (18 - scene.object) * divider * .009;
    const sourceSize = size * .75;
    const imageX = center + projectScale * atGlass(scene.eye, scene.object);
    const markerX = center + projectScale * atGlass(scene.eye, scene.depth, scene.side);
    const imageSize = size * eyeDepth / (eyeDepth + scene.object);
    const markerSize = size * eyeDepth / (eyeDepth + scene.depth);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, divider, height);
    ctx.clip();
    lantern(ctx, sourceX, tip, sourceSize, 'lit', pulse);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(divider + 2, 0, width - divider - 2, height);
    ctx.clip();
    lantern(ctx, imageX, tip, imageSize, 'ghost', pulse);
    lantern(ctx, markerX, tip, markerSize, 'marker', pulse);
    ctx.restore();
    if (gap(imageX, markerX) > 4) {
      line(ctx, [[imageX, tip - 9], [imageX, tip - 21], [markerX, tip - 21], [markerX, tip - 9]], '#d1f6ef', 1, [3, 4]);
    }

    const shimmer = ctx.createLinearGradient(divider, 0, width, height);
    shimmer.addColorStop(0, '#d6fff518');
    shimmer.addColorStop(.6, '#d6fff503');
    shimmer.addColorStop(1, '#d6fff51c');
    ctx.fillStyle = shimmer;
    ctx.beginPath();
    ctx.moveTo(divider + 13, floor * .6);
    ctx.lineTo(width * .61, 44);
    ctx.lineTo(width * .75, 44);
    ctx.lineTo(divider + 13, floor * .81);
    ctx.fill();
    return { markerX, markerSize, tip, projectScale };
  }

  function arrow(ctx, start, end, color) {
    const x = start[0] + (end[0] - start[0]) * .65;
    const y = start[1] + (end[1] - start[1]) * .65;
    const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
    line(ctx, [[x - 7 * Math.cos(angle - .52), y - 7 * Math.sin(angle - .52)], [x, y],
      [x - 7 * Math.cos(angle + .52), y - 7 * Math.sin(angle + .52)]], color, 1.8);
  }

  function transmittedSpread(object, screen) {
    return eyeOffset * (object + screen) / (eyeDepth + object);
  }

  function drawBench(ctx, width, height, scene, seconds) {
    const center = width / 2;
    const axis = height * .47;
    const scale = Math.min((width - 58) / 88, (height - 109) / 28);
    const point = (depth, lateral = 0) => [center + scale * depth, axis + scale * lateral];
    const source = point(-scene.object);
    const reflected = point(scene.object);
    const [screenX] = point(scene.screen);
    const amber = '#ffd490';
    const mint = '#a5ead5';
    const transmitted = '#9ac8ff';
    const spread = transmittedSpread(scene.object, scene.screen) * scale;
    const screenEnds = [[screenX, axis - spread], [screenX, axis + spread]];
    const cardHalf = scale * 11.5;
    ctx.fillStyle = '#0b2029';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#103038';
    ctx.fillRect(center, 36, center, height - 36);
    for (let tick = -42; tick <= 42; tick += 3) {
      const [x] = point(tick);
      line(ctx, [[x, 41], [x, height - 24]], '#93ced419');
    }
    for (let tick = -12; tick <= 12; tick += 3) {
      const [, y] = point(0, tick);
      line(ctx, [[14, y], [width - 14, y]], '#93ced419');
    }

    line(ctx, [[center, 40], [center, height - 23]], '#437d83', 7);
    line(ctx, [[center, 40], [center, height - 23]], '#a4e1da', 1.5);
    const card = [[screenX, axis - cardHalf], [screenX, axis + cardHalf]];
    line(ctx, card, '#0b2029', 8);
    for (const offset of [-2, 2]) {
      line(ctx, card.map(([x, y]) => [x + offset, y]), '#f2ebd4', 1.6);
    }

    if (scene.rays) {
      const upper = point(0, atGlass(-eyeOffset, scene.object));
      const lower = point(0, atGlass(eyeOffset, scene.object));
      ctx.beginPath();
      ctx.moveTo(...upper);
      ctx.lineTo(...screenEnds[0]);
      ctx.lineTo(...screenEnds[1]);
      ctx.lineTo(...lower);
      ctx.fillStyle = '#9ac8ff22';
      ctx.fill();
      line(ctx, screenEnds, transmitted, 3);
      for (const [start, end] of [[upper, screenEnds[0]], [lower, screenEnds[1]]]) {
        line(ctx, [start, end], transmitted, 1.3);
        arrow(ctx, start, end, transmitted);
      }
    }

    for (const [lateral, label] of [[-eyeOffset, copy.eyeA.en], [eyeOffset, copy.eyeB.en]]) {
      const eye = point(-eyeDepth, lateral);
      const bounce = point(0, atGlass(lateral, scene.object));
      if (scene.rays) {
        line(ctx, [source, bounce, eye], amber, 2);
        arrow(ctx, source, bounce, amber);
        arrow(ctx, bounce, eye, amber);
        line(ctx, [bounce, reflected], mint, 1.6, [5, 5]);
        dot(ctx, ...bounce, 3, '#fff0ba');
        if (seconds) {
          const phase = (seconds * .48 + (lateral > 0 ? .55 : 0)) % 1;
          const start = phase < .5 ? source : bounce;
          const end = phase < .5 ? bounce : eye;
          const travel = (phase % .5) * 2;
          dot(ctx, start[0] + (end[0] - start[0]) * travel, start[1] + (end[1] - start[1]) * travel, 3, '#fff8da');
        }
      }
      dot(ctx, ...eye, 13, Math.sign(lateral) === Math.sign(scene.eye) ? '#3b6d65' : '#243d44');
      ctx.fillStyle = '#fff';
      ctx.font = '800 14px Nunito, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, ...eye);
    }
    halo(ctx, ...source, 27, '#ffba4e8c');
    dot(ctx, ...source, 7, amber);
    ctx.beginPath();
    ctx.arc(...reflected, 9, 0, Math.PI * 2);
    ctx.strokeStyle = mint;
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    if (scene.rulers) {
      const rulerY = height - 29;
      line(ctx, [[source[0], axis + 12], [source[0], rulerY]], '#ffd49097', 1, [3, 4]);
      line(ctx, [[reflected[0], axis + 12], [reflected[0], rulerY]], '#a5ead597', 1, [3, 4]);
      line(ctx, [[source[0], rulerY], [center, rulerY]], amber, 2);
      line(ctx, [[center, rulerY], [reflected[0], rulerY]], mint, 2);
      for (let i = Math.ceil(-scene.object); i <= scene.object; i++) {
        const [x] = point(i);
        const tickLength = i % 5 === 0 ? 8 : 4;
        line(ctx, [[x, rulerY], [x, rulerY - tickLength]], i < 0 ? amber : mint, 1);
      }
      line(ctx, [[source[0], rulerY - 8], [source[0], rulerY]], amber, 2);
      line(ctx, [[reflected[0], rulerY - 8], [reflected[0], rulerY]], mint, 2);
      line(ctx, [[center + 9, rulerY], [center + 9, rulerY - 9], [center, rulerY - 9]], '#eff9ef', 1.2);
    }
  }

  Lab.ready(() => {
    const $ = id => document.getElementById(id);
    const L = Lab.L;
    const sight = $('sight');
    const bench = $('bench');
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const motionButtons = document.querySelectorAll('.mirror-motion');
    const viewButtons = document.querySelectorAll('[data-eye]');
    const archiveButtons = document.querySelectorAll('button[data-mark]');
    const state = { eye: -eyeOffset, object: 12, side: 2, depth: 20, screen: 25, rays: true, rulers: true };
    const current = { ...state };
    const trials = new Map();
    const visible = new Set();
    let frame = 0;
    let time = 0;
    let last = 0;
    let moving = !preference.matches;
    let archive = 'glass';
    let recorded = false;
    let grip;
    let drag;

    const bindCopy = (id, pair) => {
      const element = $(id);
      const value = L(pair);
      if (element.textContent !== value) element.textContent = value;
    };

    function output(inputId, outputId, value) {
      const text = cm(value);
      bindCopy(outputId, words(cm(value, 'en'), cm(value, 'zh')));
      $(inputId).value = value;
      $(inputId).setAttribute('aria-valuetext', text);
    }

    function align(eye) {
      return atGlass(eye, state.depth, state.side) - atGlass(eye, state.object);
    }

    function update() {
      output('marker-side', 'side-value', state.side);
      output('marker-depth', 'depth-value', state.depth);
      output('object-distance', 'object-value', state.object);
      output('ruler-distance', 'ruler-value', state.object);
      output('screen-distance', 'screen-value', state.screen);
      const delta = align(state.eye);
      const matched = Math.abs(delta) <= alignmentTolerance;
      const exact = state.depth === state.object && state.side === 0;
      const paired = matched && gap(align(-state.eye), 0) <= alignmentTolerance;
      bindCopy('sight-status', exact ? copy.both : paired ? copy.near : matched ? copy.lineUp : delta < 0 ? copy.left : copy.right);
      bindCopy('ruler-status', words(rulerText(state.object, 'en'), rulerText(state.object, 'zh')));
      const screenMessage = state.screen === state.object ? copy.atImage : state.screen < state.object ? copy.nearer : copy.farther;
      bindCopy('screen-status', screenMessage);
      $('screen-swatch').style.setProperty('--spread', transmittedSpread(state.object, state.screen) * 3.9 + '%');
      bindCopy('record', trials.has(state.object) ? copy.update : copy.record);
      $('record').disabled = trials.size === 3 && !trials.has(state.object);
      bindCopy('record-feedback', recorded ? copy.logged : $('record').disabled ? copy.full : words('', ''));
      for (const button of motionButtons) button.setAttribute('aria-pressed', moving);
      for (const button of viewButtons) button.setAttribute('aria-pressed', +button.dataset.eye === state.eye);
      schedule();
    }

    function largestTrial() {
      return [...trials.values()].reduce((largest, trial) => trial.gap > (largest?.gap ?? 0) ? trial : largest, null);
    }

    function showLog() {
      const largest = largestTrial();
      const tbody = $('trials');
      const entries = [...trials.values()];
      tbody.replaceChildren();
      for (const index of [0, 1, 2]) {
        const row = tbody.insertRow();
        const trial = entries[index];
        const cell = document.createElement('th');
        cell.scope = 'row';
        cell.textContent = index + 1;
        row.append(cell);
        for (const value of trial ? [trial.object, trial.depth, trial.gap].map(v => cm(v)) : ['—', '—', '—']) row.insertCell().textContent = value;
        if (trial && trial === largest) {
          row.dataset.largest = '';
          const badge = document.createElement('small');
          badge.textContent = L(copy.largest);
          row.cells[3].append(' ', badge);
        }
      }
      $('clear-log').hidden = trials.size === 0;
      $('restore-trial').hidden = trials.size !== 3 || !largest;
      const message = !trials.size ? copy.empty : trials.size < 3 ? copy.more : largest ? copy.mismatch : copy.done;
      bindCopy('log-status', message);
    }

    function showArchive() {
      bindCopy('archive-status', copy[archive]);
      for (const button of archiveButtons) button.setAttribute('aria-pressed', button.dataset.mark === archive);
    }

    function paint(canvas, renderer) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      return renderer(ctx, width, height, current, time);
    }

    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function draw(now) {
      frame = 0;
      const elapsed = last ? Math.min(48, now - last) : 16;
      const ease = moving ? 1 - Math.exp(-elapsed / 46) : 1;
      for (const key of ['eye', 'object', 'side', 'depth', 'screen']) {
        current[key] += (state[key] - current[key]) * (drag && key === 'side' ? 1 : ease);
      }
      current.rays = state.rays;
      current.rulers = state.rulers;
      if (moving && visible.size) time += elapsed / 1000;
      if (visible.has(sight)) grip = paint(sight, drawSight);
      if (visible.has(bench)) paint(bench, drawBench);
      if (moving && visible.size) {
        last = now;
        schedule();
      } else {
        last = 0;
      }
    }

    function adjust(key, value) {
      state[key] = value;
      recorded = false;
      update();
    }

    for (const [id, key] of [['marker-side', 'side'], ['marker-depth', 'depth'], ['object-distance', 'object'],
      ['ruler-distance', 'object'], ['screen-distance', 'screen']]) {
      $(id).addEventListener('input', event => adjust(key, +event.target.value));
    }
    for (const [id, key] of [['show-rays', 'rays'], ['show-rulers', 'rulers']]) {
      $(id).addEventListener('change', event => adjust(key, event.target.checked));
    }
    for (const button of viewButtons) {
      button.addEventListener('click', () => adjust('eye', +button.dataset.eye));
    }

    sight.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !grip) return;
      const rect = sight.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (gap(grip.markerX, x) > Math.max(26, grip.markerSize * 26) || y < grip.tip - 18 ||
          y > grip.tip + grip.markerSize * 104 + 16) return;
      drag = { pointer: event.pointerId, startX: event.clientX, startSide: state.side, scale: grip.projectScale };
      sight.setPointerCapture(event.pointerId);
      sight.dataset.dragging = '';
    });
    sight.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const shift = (event.clientX - drag.startX) / drag.scale * (eyeDepth + state.depth) / eyeDepth;
      adjust('side', clamp(Math.round((drag.startSide + shift) * 2) / 2, -12, 12));
    });
    sight.addEventListener('lostpointercapture', () => {
      drag = undefined;
      delete sight.dataset.dragging;
    });

    for (const button of motionButtons) button.addEventListener('click', () => { moving = !moving; update(); });
    preference.addEventListener('change', () => { moving = !preference.matches; update(); });
    $('record').addEventListener('click', () => {
      const { object, depth, side } = state;
      trials.set(object, { object, depth, side, gap: gap(object, depth) });
      recorded = true;
      showLog();
      update();
    });
    $('restore-trial').addEventListener('click', () => {
      const { object, depth, side } = largestTrial();
      Object.assign(state, { object, depth, side, eye: -eyeOffset });
      recorded = false;
      update();
      viewButtons[0].focus({ preventScroll: true });
      $('match-stage').scrollIntoView({ block: 'start', behavior: 'instant' });
      viewButtons[0].scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
    $('clear-log').addEventListener('click', () => {
      trials.clear();
      recorded = false;
      showLog();
      update();
      $('record').focus();
    });
    for (const button of archiveButtons) {
      button.addEventListener('click', () => { archive = button.dataset.mark; showArchive(); });
    }

    const intersection = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      schedule();
    });
    const resize = new ResizeObserver(schedule);
    for (const canvas of [sight, bench]) {
      resize.observe(canvas);
      intersection.observe(canvas);
    }
    document.addEventListener('visibilitychange', () => { last = 0; schedule(); });

    const footer = document.querySelector('.lab-footer > p');
    // The hub omits upcoming topics from its list until publishing.
    const preview = !Lab.topic && Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    if (preview) {
      const title = document.createElement('span');
      title.className = 't';
      title.textContent = '/ ';
      const label = document.createElement('span');
      label.textContent = copy.title.en;
      label.dataset.zh = copy.title.zh;
      title.append(label);
      document.querySelector('.lab-nav .crumb')?.append(title);
    }
    const updateLanguage = () => {
      document.title = L(copy.title) + ' · ' + L(Lab.UI.home);
      sight.setAttribute('aria-label', L(copy.sight));
      bench.setAttribute('aria-label', L(copy.bench));
      document.querySelectorAll('main [data-alt-zh]').forEach(img => {
        img.dataset.altEn ??= img.alt;
        img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
      });
      if (footer) footer.textContent = L(copy.footer);
      const voice = document.querySelector('.lab-voice');
      if (voice) { voice.title = L(copy.voice); voice.setAttribute('aria-label', L(copy.voice)); }
      const theme = document.querySelector('.lab-theme');
      if (theme) { theme.title = L(Lab.UI.theme); theme.setAttribute('aria-label', L(Lab.UI.theme)); }
      showArchive();
      showLog();
      update();
    };
    Lab.onLang(updateLanguage);
    const quizHost = $('mirror-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const question = quizHost.querySelector('.qtext');
    const feedback = quizHost.querySelector('.feedback');
    const explanation = quizHost.querySelector('.explain');
    const next = quizHost.querySelector('.qnext');
    question.tabIndex = -1;
    feedback.id = 'mirror-quiz-feedback';
    explanation.id = 'mirror-quiz-explanation';
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        next.setAttribute('aria-describedby', feedback.id + ' ' + explanation.id);
        next.focus();
      } else if (event.target.closest('.qnext')) {
        next.removeAttribute('aria-describedby');
        question.focus();
      }
    });

    const both = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
    const strip = html => {
      const element = document.createElement('div');
      element.innerHTML = html;
      return element.textContent.trim();
    };
    const sections = 'header.mirror-hero, main';
    const staticCopy = [...document.querySelectorAll(':is(' + sections + ') :is([data-zh], [data-zh-html], [data-alt-zh])')].map(element => {
      const data = element.dataset;
      return words(data.altEn ?? data.en ?? strip(data.enHtml ?? element.innerHTML),
        data.altZh ?? data.zh ?? strip(data.zhHtml ?? ''));
    });
    const measurements = Array.from({ length: 85 }, (_, i) => (i - 24) / 2)
      .map(value => words(cm(value, 'en'), cm(value, 'zh')));
    const trialNumbers = ['1', '2', '3'].map(number => words(number, number));
    const rulers = Array.from({ length: 25 }, (_, i) => words(rulerText(i + 6, 'en'), rulerText(i + 6, 'zh')));
    const sectionLinks = [...document.querySelectorAll('section[data-nav]')]
      .map(section => words(section.dataset.nav, section.dataset.navZh));
    const inBoth = fn => words(fn('en'), fn('zh'));
    const format = (pair, values, lang) => pair[lang].replace(/\{(\w+)\}/g, (_, key) => values[key]);
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const rounds = quiz.flatMap((item, i) => [
      inBoth(lang => format(q, { n: i + 1, t: quiz.length }, lang)),
      inBoth(lang => wrong[lang] + item.options[item.answer][lang]),
      inBoth(lang => format(done, { s: i, t: quiz.length }, lang))
    ]);
    const perfect = inBoth(lang => format(done, { s: quiz.length, t: quiz.length }, lang));
    const gapLabels = Array.from({ length: 24 }, (_, i) => inBoth(lang => cm(i + 1, lang) + ' ' + copy.largest[lang]));
    const fullscreen = [words('Full screen', '全屏'), words('Exit full screen', '退出全屏')];
    Lab.readAll(() => both([...staticCopy, ...sectionLinks, ...Object.values(copy), ...trialNumbers, ...measurements, ...rulers,
      ...gapLabels, ...fullscreen, right, nextQ, again, perfect, ...rounds]));
    Lab.registerPool(both(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
  });
})();
