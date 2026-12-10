(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({en, zh});
  const write = (id, value) => { $(id).textContent = Lab.L(value); };
  const TAU = Math.PI * 2;
  const colors = {
    blood: '#ff9099', vessel: '#7a384d', vein: '#ca819e', water: '#8ef3e1',
    filtrate: '#66dbc7', tube: '#396f70', urine: '#ffce78', duct: '#806745',
    red: '#ff8993', glucose: '#dcfa9c', urea: '#ffce78', protein: '#e5b9f8'
  };
  const playCopy = pair('Play', '播放');
  const pauseCopy = pair('Pause', '暂停');
  const stagePercent = percent => pair(`${percent} percent`, `百分之 ${percent}`);

  const steps = [
    {
      at: .075,
      title: pair('Into the capillaries', '血液流入毛细血管'),
      text: pair('A branch of the renal artery brings blood to the glomerulus. This knot of capillaries acts as a filter.', '肾动脉的分支把血液送进肾小球。这团毛细血管起滤过作用。')
    },
    {
      at: .425,
      title: pair('At the filter', '肾小球滤过'),
      text: pair('Blood pressure pushes some water and dissolved molecules into the capsule. Blood cells stay in the vessels.', '血压推动一部分水和溶解的小分子进入肾小囊。血细胞留在血管里。')
    },
    {
      at: .70,
      title: pair('Back into the blood', '回到血液'),
      text: pair('Most filtered water returns to nearby blood vessels. Substances such as glucose also return to the blood.', '原尿中的大部分水回到附近的血管。葡萄糖等物质也回到血液。')
    },
    {
      at: .91,
      title: pair('Out on separate paths', '沿两条路线流出'),
      text: pair('Blood heads toward the renal vein. The remaining fluid leaves the collecting duct as urine.', '血液流向肾静脉。剩下的液体以尿液的形式流出集合管。')
    }
  ];

  const particles = {
    water: pair('This water molecule crosses the filter, then returns to the blood. Some water leaves in urine.', '这个水分子先被滤出，再回到血液。也有少量水随尿液排出。'),
    red: pair('The red blood cell stays in the blood and heads toward the renal vein.', '红细胞一直留在血液里，随后流向肾静脉。'),
    glucose: pair('Glucose enters the filtrate. It is normally reabsorbed into the blood.', '葡萄糖先进入滤液。正常情况下，它会被重吸收回血液。'),
    urea: pair('This urea molecule enters the filtrate and leaves in urine. Some urea is reabsorbed.', '这个尿素分子进入滤液，最后随尿液排出。有一部分尿素会被重吸收。'),
    protein: pair('This large protein stays in the blood. The filter holds back most proteins.', '这个大分子蛋白质留在血液里。大多数蛋白质无法穿过滤过屏障。')
  };

  const levels = [
    pair('Low', '少'), pair('Moderately low', '较少'),
    pair('Moderately high', '较多'), pair('High', '多')
  ];
  const backCopy = count => pair(`${count} back to blood`, `${count} 份回到血液`);
  const urineCopy = count => pair(`${count} in urine`, `${count} 份留在尿液中`);

  const micrographAlt = pair(
    'Stained kidney tissue with a glomerulus in the center, a light space around it, and tubules nearby.',
    '染色的肾组织切片，中央是肾小球，周围有一圈浅色空隙，附近能看到肾小管。'
  );
  const features = {
    tuft: {
      label: pair('Glomerulus', '肾小球'),
      note: pair('The dark knot in the center is a bundle of capillaries where filtration starts.', '中央深色的团块是一团毛细血管。滤过就发生在这里。')
    },
    space: {
      label: pair('Capsule space', '肾小囊腔'),
      note: pair('The pale gap around the knot is where filtrate collects before it enters the tubule.', '肾小球周围浅色的空隙是肾小囊腔。原尿先在这里汇集，然后进入肾小管。')
    },
    tube: {
      label: pair('Tubule', '肾小管'),
      note: pair('The ring is a tubule cut across. Its wall helps return water and useful substances to the blood.', '这个圆环是肾小管的横切面。水和有用物质可以穿过管壁回到血液。')
    }
  };

  const scales = {
    body: {
      zoom: .83,
      title: pair('From kidneys to outside the body', '从肾脏到体外'),
      text: pair('The kidneys sit toward your back, just below the rib cage. Each drains through its own ureter.', '两个肾脏位于靠近背部、肋骨下方的位置。每个肾脏各有一条输尿管。'),
      caption: pair('Follow the arrows from the two kidneys down to the bladder and out through the urethra.', '沿箭头从两个肾脏往下看。尿液汇入膀胱，再经尿道流出。'),
      blood: pair('Heart → kidneys → back toward the heart', '心脏 → 肾脏 → 流回心脏'),
      fluid: pair('Kidneys → ureters → bladder → urethra → outside', '肾脏 → 输尿管 → 膀胱 → 尿道 → 体外'),
      labels: [
        [.062, .25, pair('Kidneys', '肾脏')],
        [.63, .54, pair('Ureters', '输尿管')],
        [.054, .72, pair('Bladder', '膀胱')],
        [.56, .88, pair('Urethra', '尿道')]
      ]
    },
    kidney: {
      zoom: 1,
      title: pair('A kidney in cross-section', '肾脏的剖面'),
      text: pair('The renal artery brings blood in. The renal vein carries it away. Collecting ducts drain toward the central basin, the renal pelvis.', '肾动脉把血液送进肾脏，肾静脉把血液带走。集合管流出的尿液汇入肾中央的肾盂。'),
      caption: pair('Look for the small ring in the outer layer. It marks one nephron’s filter.', '找找肾脏外层的小圆环。它标出了一个肾单位的滤过部位。'),
      blood: pair('Renal artery → tiny vessels → renal vein', '肾动脉 → 微小血管 → 肾静脉'),
      fluid: pair('Collecting ducts → renal pelvis → ureter', '集合管 → 肾盂 → 输尿管'),
      labels: [
        [.59, .19, pair('Outer layer', '肾脏外层')],
        [.63, .38, pair('Renal artery', '肾动脉')],
        [.66, .55, pair('Renal vein', '肾静脉')],
        [.55, .68, pair('Renal pelvis', '肾盂')],
        [.59, .82, pair('Ureter', '输尿管')]
      ]
    },
    nephron: {
      zoom: 1.17,
      title: pair('One filtering unit', '一个肾单位'),
      text: pair('A nephron includes a glomerulus, its capsule, and a tubule. Several nephrons can drain into one collecting duct.', '一个肾单位由肾小球、肾小囊和肾小管组成。多个肾单位的液体可以汇入同一条集合管。'),
      caption: pair('Follow the blood vessels beside the tubule. The two routes exchange water and dissolved substances.', '沿着肾小管旁的血管看。两条路线之间可以交换水和溶解的物质。'),
      blood: pair('Glomerulus → vessels alongside the tubule → renal vein', '肾小球 → 肾小管周围的毛细血管 → 肾静脉'),
      fluid: pair('Capsule → tubule → collecting duct → toward the ureter', '肾小囊 → 肾小管 → 集合管 → 流向输尿管'),
      labels: [
        [.17, .08, pair('Glomerulus', '肾小球')],
        [.53, .23, pair('Capsule', '肾小囊')],
        [.62, .51, pair('Tubule', '肾小管')],
        [.61, .10, pair('Collecting duct', '集合管')]
      ]
    }
  };

  // The same curves define the vessels, tracer paths, and direction arrows.
  function curve(d) {
    const source = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    source.setAttribute('d', d);
    const length = source.getTotalLength();
    const points = Array.from({length: 241}, (_, index) => source.getPointAtLength(length * index / 240));
    return {line: new Path2D(d), points};
  }

  function point(route, t) {
    const index = Math.max(0, Math.min(240, t * 240));
    const first = Math.floor(index);
    const a = route.points[first];
    const b = route.points[Math.min(240, first + 1)];
    return {x: a.x + (b.x - a.x) * (index - first), y: a.y + (b.y - a.y) * (index - first)};
  }

  const routes = {
    inflow: curve('M 21,135 C 68,135 87,144 128,137'),
    tuft: curve('M 128,137 C 155,125 174,88 209,91 C 259,94 253,145 227,151 C 203,157 171,132 189,114 C 213,91 277,118 269,153 C 263,189 201,200 178,173 C 154,147 173,118 197,129 C 225,141 198,161 174,175 C 148,190 125,187 115,202'),
    outflow: curve('M 115,202 C 89,226 92,267 150,278 C 193,288 246,266 297,280 C 335,291 349,328 396,326 C 449,324 472,288 446,271 C 423,257 399,284 375,288 C 319,301 307,348 259,359 C 192,374 146,339 110,336 C 76,333 53,346 20,347'),
    separation: curve('M 269,153 C 283,157 292,166 294,181 C 296,193 294,199 305,204'),
    filtrate: curve('M 305,204 C 325,217 357,198 361,219 C 365,239 315,220 308,245 C 302,268 366,257 371,286 C 377,320 375,354 401,354 C 427,354 434,320 426,293 C 417,263 393,236 416,220 C 438,205 456,243 475,225 C 498,203 502,212 523,225'),
    waterBack: curve('M 366,276 C 350,271 316,265 297,280'),
    sugarBack: curve('M 308,245 C 281,245 263,260 255,275'),
    waterExit: curve('M 297,280 C 335,291 349,328 396,326 C 449,324 472,288 446,271 C 423,257 399,284 375,288 C 319,301 307,348 259,359 C 192,374 146,339 110,336 C 76,333 53,346 20,347'),
    sugarExit: curve('M 255,275 C 270,275 284,276 297,280 C 335,291 349,328 396,326 C 449,324 472,288 446,271 C 423,257 399,284 375,288 C 319,301 307,348 259,359 C 192,374 146,339 110,336 C 76,333 53,346 20,347'),
    duct: curve('M 523,87 C 523,136 523,181 523,225 C 523,301 546,314 594,347'),
    urine: curve('M 523,225 C 523,301 546,314 594,347')
  };
  const tuftBranches = [
    curve('M 143,131 C 129,95 157,70 182,80 C 217,93 203,131 176,139 C 150,148 148,169 160,180'),
    curve('M 178,98 C 170,67 207,57 236,78 C 269,101 275,97 279,128 C 283,159 263,166 249,172'),
    curve('M 138,136 C 157,116 185,106 209,115 C 239,127 219,176 203,177 C 186,177 171,155 182,149'),
    curve('M 213,103 C 239,89 266,103 270,123 C 273,143 244,157 222,164'),
    curve('M 157,163 C 145,190 177,205 205,195 C 223,190 234,177 230,157')
  ];
  const sideVessels = [
    curve('M 114,254 C 139,233 175,242 196,254 C 211,262 229,268 249,274'),
    curve('M 178,280 C 191,305 216,306 242,296 C 265,287 279,297 293,318 C 301,329 306,338 313,337'),
    curve('M 311,284 C 328,255 350,252 376,257 C 395,261 403,279 414,284'),
    curve('M 226,358 C 223,328 183,336 157,326 C 139,319 129,310 135,276')
  ];
  const capsule = new Path2D('M 130,102 C 149,52 228,38 274,75 C 313,105 315,158 299,180 C 291,192 297,199 310,204 L 302,215 C 282,213 268,203 257,208 C 231,224 171,228 141,199 C 131,190 125,187 125,180 C 132,177 142,181 154,188 C 175,204 219,211 247,196 C 278,182 295,160 288,123 C 278,76 231,62 196,67 C 160,73 150,91 140,107 Z');
  const capsuleLip = curve('M 131,104 C 152,49 228,40 274,75 C 312,105 313,154 300,179 C 293,193 299,200 307,207');
  function closestPosition(route, x, y) {
    let closest = 0;
    let distance = Infinity;
    route.points.forEach((p, index) => {
      const candidate = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (candidate < distance) { closest = index; distance = candidate; }
    });
    return closest / 240;
  }
  const crossing = closestPosition(routes.tuft, 269, 153);
  const recoveryAt = {
    water: closestPosition(routes.filtrate, 366, 276),
    glucose: closestPosition(routes.filtrate, 308, 245)
  };

  const traceRoutes = {
    red: [routes.inflow, routes.tuft, routes.outflow, routes.outflow],
    protein: [routes.inflow, routes.tuft, routes.outflow, routes.outflow],
    water: [routes.inflow, routes.separation, routes.waterBack, routes.waterExit],
    glucose: [routes.inflow, routes.separation, routes.sugarBack, routes.sugarExit],
    urea: [routes.inflow, routes.separation, routes.filtrate, routes.urine]
  };
  // Each time band follows its own portion of a continuous route.
  function tracerAt(kind, phase) {
    const stage = Math.min(3, Math.floor(phase * 4));
    const t = phase * 4 - stage;
    if (kind === 'red' || kind === 'protein') {
      const position = stage < 2 ? t : (stage - 2 + t) / 2;
      return point(traceRoutes[kind][stage], position);
    }
    if (stage === 1 && t < .57) return point(routes.tuft, t * crossing / .57);
    if (stage === 1) return point(routes.separation, (t - .57) / .43);
    if (stage === 2 && kind !== 'urea') {
      const split = kind === 'water' ? .78 : .52;
      if (t < split) return point(routes.filtrate, t / split * recoveryAt[kind]);
      return point(traceRoutes[kind][stage], (t - split) / (1 - split));
    }
    return point(traceRoutes[kind][stage], t);
  }

  function line(ctx, path, stroke, width, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke(path.line || path);
    ctx.globalAlpha = 1;
  }

  function pipe(ctx, path, edge, core, width, alpha = 1) {
    line(ctx, path, edge, width + 6, .21 * alpha);
    line(ctx, path, edge, width, alpha);
    line(ctx, path, core, width * .52, .28 * alpha);
  }

  function arrow(ctx, route, at, color, radius = 6) {
    const p = point(route, at);
    const next = point(route, at + .014);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(next.y - p.y, next.x - p.x));
    ctx.beginPath();
    ctx.moveTo(-radius, -radius * .6);
    ctx.lineTo(radius * .55, 0);
    ctx.lineTo(-radius, radius * .6);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function glyph(ctx, x, y, kind, size, alpha = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colors[kind] || colors.water;
    ctx.beginPath();
    if (kind === 'red') {
      ctx.rotate(-.34);
      ctx.ellipse(0, 0, size * 1.55, size, 0, 0, TAU);
    } else if (kind === 'urea') {
      ctx.moveTo(0, -size);
      ctx.lineTo(size, 0);
      ctx.lineTo(0, size);
      ctx.lineTo(-size, 0);
    } else if (kind === 'glucose') {
      for (let i = 0; i < 6; i++) {
        const angle = TAU * i / 6;
        ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
      }
    } else if (kind === 'protein') {
      ctx.arc(-size * .39, 0, size * .78, Math.PI * .24, Math.PI * 1.76);
      ctx.arc(size * .36, 0, size * .74, Math.PI * 1.26, Math.PI * .74);
    } else {
      ctx.arc(0, 0, size, 0, TAU);
    }
    ctx.closePath();
    ctx.fill();
    if (kind === 'red') {
      ctx.fillStyle = '#a34764';
      ctx.beginPath();
      ctx.ellipse(0, 0, size * .79, size * .43, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function fillPath(ctx, path, fill, stroke, width) {
    const shape = typeof path === 'string' ? new Path2D(path) : path;
    ctx.fillStyle = fill;
    ctx.fill(shape);
    if (stroke) line(ctx, shape, stroke, width);
  }

  function backdrop(ctx, width, height, x, y) {
    const gradient = ctx.createRadialGradient(x, y, 2, x, y, width * .73);
    gradient.addColorStop(0, '#233f42');
    gradient.addColorStop(.5, '#112c33');
    gradient.addColorStop(1, '#0a1a22');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#a2d9cb29';
    for (let column = 13; column < width; column += 27) {
      for (let row = 11; row < height; row += 27) ctx.fillRect(column, row, 1.3, 1.3);
    }
  }

  function drawModel(ctx, atlas = false) {
    backdrop(ctx, 620, 410, 238, 143);
    const aura = ctx.createRadialGradient(221, 125, 15, 221, 125, 130);
    aura.addColorStop(0, '#e8778b49');
    aura.addColorStop(.7, '#f5817a10');
    aura.addColorStop(1, '#f5817a00');
    ctx.fillStyle = aura;
    ctx.fillRect(84, 0, 274, 255);
    fillPath(ctx, capsule, '#23696884', '#6ae6ceab', 1.5);
    line(ctx, capsuleLip, colors.filtrate, 2, .55);
    pipe(ctx, routes.inflow, '#973f53', colors.blood, 16);
    pipe(ctx, routes.outflow, '#663c56', colors.vein, 12);
    sideVessels.forEach(path => pipe(ctx, path, '#69465e', colors.vein, 5));
    tuftBranches.forEach(path => pipe(ctx, path, colors.vessel, colors.blood, 9));
    pipe(ctx, routes.tuft, '#a94b62', colors.blood, 11);
    pipe(ctx, routes.filtrate, colors.tube, colors.filtrate, 17);
    pipe(ctx, routes.duct, colors.duct, colors.urine, 17);
    line(ctx, routes.filtrate, colors.filtrate, 1.4, .68);
    line(ctx, routes.urine, colors.urine, 1.4, .75);
    ctx.save();
    ctx.setLineDash([2, 5]);
    line(ctx, routes.separation, colors.water, 1.7, .69);
    line(ctx, routes.waterBack, colors.water, 2, .66);
    line(ctx, routes.sugarBack, colors.glucose, 2, .55);
    ctx.restore();
    arrow(ctx, routes.inflow, .39, colors.blood);
    arrow(ctx, routes.separation, .52, colors.water, 5);
    arrow(ctx, routes.waterBack, .58, colors.water, 5);
    arrow(ctx, routes.outflow, .91, colors.vein);
    arrow(ctx, routes.urine, .72, colors.urine);
    const leaders = new Path2D(atlas
      ? 'M 178,53 L 204,77 M 337,112 L 309,136 M 386,221 L 361,228 M 501,72 L 523,87'
      : 'M 210,54 L 215,74 M 337,112 L 309,136 M 386,221 L 361,228 M 497,65 L 523,87 M 98,350 L 113,337 M 515,346 L 548,330');
    line(ctx, leaders, '#c6efe0', 1.2, .64);
  }

  function surface(canvas, width, height) {
    const ctx = canvas.getContext('2d');
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return ctx;
  }

  function createFlow(reduced) {
    const canvas = $('nephronCanvas');
    const ctx = surface(canvas, 620, 410);
    const backdropLayer = document.createElement('canvas');
    drawModel(surface(backdropLayer, 620, 410));
    const stageButtons = all('[data-stage]');
    const particleButtons = all('[data-particle]');
    const slider = $('journey');
    let phase = steps[1].at;
    let activeStage = -1;
    let shownPercent = -1;
    let activeParticle = 'water';
    let playing = !reduced.matches;
    let visible = false;
    let frame = 0;
    let last = 0;

    function paint() {
      ctx.drawImage(backdropLayer, 0, 0, 620, 410);
      const carriers = [
        [routes.inflow, 'red', 4, 4.5, 2.1], [routes.tuft, 'red', 8, 3.6, 1.4],
        [routes.outflow, 'red', 9, 3.2, .82], [routes.separation, 'water', 3, 2.2, 3.2],
        [routes.filtrate, 'water', 13, 2.1, 1.6], [routes.waterBack, 'water', 3, 2.2, 3.05],
        [routes.sugarBack, 'glucose', 2, 2, 2.25], [routes.urine, 'urea', 5, 2.5, 1.25]
      ];
      for (const [route, kind, count, radius, speed] of carriers) {
        for (let i = 0; i < count; i++) {
          const t = (phase * speed + (i + .31) / count) % 1;
          const p = point(route, t);
          glyph(ctx, p.x, p.y, kind, radius, Math.min(1, t * 18, (1 - t) * 18) * .92);
        }
      }
      for (let i = 9; i > 0; i--) {
        const tail = tracerAt(activeParticle, Math.max(0, phase - i * .003));
        glyph(ctx, tail.x, tail.y, activeParticle, 3.1, .47 - i * .04);
      }
      const p = tracerAt(activeParticle, phase);
      ctx.save();
      ctx.shadowBlur = 17;
      ctx.shadowColor = colors[activeParticle];
      ctx.beginPath();
      ctx.arc(p.x, p.y, 11.5, 0, TAU);
      ctx.strokeStyle = '#f7fff1';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
      glyph(ctx, p.x, p.y, activeParticle, activeParticle === 'red' ? 5.5 : 5);
    }

    function renderStage(force = false) {
      const stage = Math.min(3, Math.floor(phase * 4));
      const percent = Math.round(phase * 100);
      const stageChanged = stage !== activeStage || force;
      if (stageChanged) {
        activeStage = stage;
        stageButtons.forEach((button, index) => button.setAttribute('aria-pressed', index === stage));
        write('stepTitle', steps[stage].title);
        write('stepText', steps[stage].text);
      }
      if (percent !== shownPercent || stageChanged) {
        shownPercent = percent;
        slider.value = percent;
        slider.setAttribute('aria-valuetext', `${Lab.L(stagePercent(percent))} · ${Lab.L(steps[stage].title)}`);
        $('journeyValue').textContent = `${percent}%`;
      }
    }

    function tick(now) {
      frame = 0;
      if (!playing || !visible || document.hidden) return;
      if (last) phase = (phase + Math.min(now - last, 60) / 13600) % 1;
      last = now;
      paint();
      renderStage();
      frame = requestAnimationFrame(tick);
    }

    function schedule() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function playback(go) {
      playing = go;
      $('playFlow').firstElementChild.textContent = go ? 'Ⅱ' : '▶';
      write('playLabel', go ? pauseCopy : playCopy);
      schedule();
      paint();
    }

    function jump(next) {
      playback(false);
      phase = next;
      renderStage();
      paint();
    }

    function select(kind, replay = false) {
      activeParticle = kind;
      particleButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.particle === kind));
      write('traceText', particles[kind]);
      if (replay) phase = steps[playing ? 0 : 1].at;
      renderStage();
      paint();
    }

    $('playFlow').addEventListener('click', () => playback(!playing));
    slider.addEventListener('focus', () => { if (playing) playback(false); });
    slider.addEventListener('input', () => jump(+slider.value / 100));
    document.querySelector('[data-read="stageText"]').addEventListener('click', () => playback(false));
    stageButtons.forEach((button, index) => button.addEventListener('click', () => jump(steps[index].at)));
    particleButtons.forEach(button => button.addEventListener('click', () => select(button.dataset.particle)));
    all('[data-revisit]').forEach(button => button.addEventListener('click', () => {
      const kind = button.dataset.revisit;
      select(kind, true);
      const control = particleButtons.find(button => button.dataset.particle === kind);
      control.focus({preventScroll: true});
      control.closest('.kf-exhibit').scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth'});
    }));
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe($('flowViewport'));
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', () => { if (reduced.matches) playback(false); });
    Lab.onLang(() => {
      renderStage(true);
      write('traceText', particles[activeParticle]);
      write('playLabel', playing ? pauseCopy : playCopy);
    });
    playback(playing);
  }

  function createWater() {
    function buildDots(id) {
      const dots = Array.from({length: 100}, () => document.createElement('i'));
      $(id).append(...dots);
      return dots;
    }
    const fixed = buildDots('fixedDots');
    const live = buildDots('liveDots');
    const input = $('waterLevel');
    fixed[99].classList.add('remaining');
    function update() {
      const level = Number(input.value);
      const remaining = level + 1;
      live.forEach((dot, index) => dot.classList.toggle('remaining', index >= 100 - remaining));
      write('waterSetting', levels[level]);
      write('fixedBack', backCopy(99));
      write('fixedUrine', urineCopy(1));
      write('liveBack', backCopy(100 - remaining));
      write('liveUrine', urineCopy(remaining));
      input.setAttribute('aria-valuetext', `${Lab.L(levels[level])}. ${Lab.L(backCopy(100 - remaining))}. ${Lab.L(urineCopy(remaining))}.`);
    }
    input.addEventListener('input', update);
    Lab.onLang(update);
  }

  function createMicroscope() {
    const buttons = all('button[data-feature]');
    let active = 'tuft';
    function render() {
      $('micrographStage').dataset.feature = active;
      buttons.forEach(button => button.setAttribute('aria-pressed', button.dataset.feature === active));
      write('micrographLabel', features[active].label);
      write('micrographNote', features[active].note);
      $('micrograph').alt = Lab.L(micrographAlt);
    }
    buttons.forEach(button => button.addEventListener('click', () => {
      active = button.dataset.feature;
      render();
    }));
    Lab.onLang(render);
  }

  const kidneyOutline = 'M 234,74 C 191,30 118,35 85,78 C 51,125 51,214 101,248 C 147,281 216,254 223,205 C 226,174 195,174 196,145 C 196,123 223,117 233,104 C 241,95 241,83 234,74 Z';
  const bodyOutline = 'M 197,25 Q 190,43 173,46 L 143,54 Q 116,59 109,94 L 91,204 L 111,211 L 134,124 L 145,119 Q 152,164 145,186 Q 129,234 149,285 L 311,285 Q 331,234 315,186 Q 308,163 315,119 L 326,124 L 349,211 L 369,204 L 351,94 Q 344,59 317,54 L 287,46 Q 270,43 263,25 Z';
  const bladder = 'M 208,224 C 182,204 210,194 230,196 C 254,194 279,205 252,225 Q 230,242 208,224 Z';
  const urinaryRoutes = [
    curve('M 183,130 C 178,166 190,189 213,208'),
    curve('M 277,130 C 282,166 270,189 247,208'),
    curve('M 230,230 L 230,274')
  ];
  const kidneyDuct = curve('M 182,132 C 167,158 205,164 209,195 C 215,224 238,237 239,268');
  const kidneyArtery = curve('M 346,126 C 303,124 252,115 215,128 C 186,138 163,108 138,91');
  const kidneyVein = curve('M 153,159 C 180,171 196,160 217,154 C 264,145 311,177 349,172');

  function drawBody(ctx) {
    fillPath(ctx, bodyOutline, '#28474d', '#719990', 1.55);
    const spine = new Path2D('M 230,37 Q 227,110 230,152 Q 234,174 230,189');
    line(ctx, spine, '#a0b9ad', 11, .16);
    line(ctx, new Path2D('M 148,92 Q 184,61 224,85 M 236,85 Q 276,61 312,92 M 151,106 Q 184,79 219,99 M 241,99 Q 276,79 309,106'), '#8fb9aa', 1.3, .45);
    ctx.save();
    ctx.translate(131, 83);
    ctx.scale(.28, .28);
    fillPath(ctx, kidneyOutline, '#ad526a', colors.blood, 4);
    ctx.restore();
    ctx.save();
    ctx.translate(329, 83);
    ctx.scale(-.28, .28);
    fillPath(ctx, kidneyOutline, '#ad526a', colors.blood, 4);
    ctx.restore();
    const supply = [
      curve('M 225,65 L 225,108 Q 214,106 181,122'),
      curve('M 225,108 Q 251,107 278,123')
    ];
    const drain = [
      curve('M 183,128 Q 221,115 235,135 L 235,65'),
      curve('M 277,130 Q 251,120 235,135')
    ];
    supply.forEach(route => {
      line(ctx, route, colors.blood, 4, .75);
      arrow(ctx, route, .84, colors.blood, 4);
    });
    drain.forEach(route => {
      line(ctx, route, colors.vein, 4, .75);
      arrow(ctx, route, .28, colors.vein, 4);
    });
    urinaryRoutes.forEach(route => {
      pipe(ctx, route, '#93734b', colors.urine, 7);
      arrow(ctx, route, .63, colors.urine, 4);
    });
    fillPath(ctx, bladder, '#846342', colors.urine, 2);
    const leaders = new Path2D('M 91,98 L 151,119 M 290,180 L 271,174 M 84,240 L 198,216 M 270,279 L 233,267');
    line(ctx, leaders, '#c6efe0', 1, .65);
  }

  function drawKidney(ctx) {
    fillPath(ctx, kidneyOutline, '#9e485c', '#f38f99', 2.7);
    ctx.save();
    ctx.translate(23, 26);
    ctx.scale(.82, .83);
    fillPath(ctx, kidneyOutline, '#642f48', '#d7828d', 1.3);
    ctx.restore();
    const pyramids = [
      'M 120,67 Q 145,54 172,65 L 165,109 Z',
      'M 89,91 Q 100,73 115,69 L 137,118 Z',
      'M 79,111 Q 72,140 78,163 L 132,140 Z',
      'M 82,181 Q 89,207 110,225 L 145,168 Z',
      'M 124,235 Q 154,248 179,229 L 168,181 Z',
      'M 193,225 Q 208,207 207,188 L 184,179 Z'
    ];
    pyramids.forEach(shape => fillPath(ctx, shape, '#b76876', '#df929b', 1));
    const branches = new Path2D('M 183,159 L 165,110 M 183,159 Q 162,151 137,118 M 183,159 L 132,140 M 186,165 L 145,168 M 197,181 L 168,181');
    line(ctx, branches, colors.urine, 4, .83);
    pipe(ctx, kidneyDuct, '#b18a54', colors.urine, 12);
    arrow(ctx, kidneyDuct, .84, colors.urine, 5);
    pipe(ctx, kidneyArtery, '#a14966', colors.blood, 11);
    pipe(ctx, kidneyVein, '#75557d', '#d7b3e6', 11);
    arrow(ctx, kidneyArtery, .22, colors.blood, 5);
    arrow(ctx, kidneyVein, .81, '#d7b3e6', 5);
    ctx.beginPath();
    ctx.arc(112, 74, 11, 0, TAU);
    ctx.arc(112, 74, 17, 0, TAU);
    ctx.strokeStyle = colors.water;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    line(ctx, new Path2D('M 261,67 L 209,67 M 253,215 L 209,192 M 269,263 L 241,251'), '#c6efe0', 1, .65);
  }

  function drawAtlasNephron(ctx) {
    ctx.save();
    ctx.scale(460 / 620, 310 / 410);
    drawModel(ctx, true);
    [
      [routes.tuft, .20, 'red'], [routes.outflow, .64, 'red'],
      [routes.separation, .47, 'water'], [routes.filtrate, .68, 'water'],
      [routes.waterBack, .55, 'water'], [routes.urine, .66, 'urea']
    ].forEach(([route, position, kind]) => {
      const p = point(route, position);
      glyph(ctx, p.x, p.y, kind, 4);
    });
    ctx.restore();
  }

  function createAtlas(reduced) {
    const canvas = $('atlasCanvas');
    const ctx = surface(canvas, 460, 310);
    const buttons = all('[data-scale]');
    const labelLayer = document.createElement('div');
    $('atlasArt').append(labelLayer);
    let current = 'body';
    let animation;

    function translate() {
      const scale = scales[current];
      write('scaleTitle', scale.title);
      write('scaleText', scale.text);
      write('atlasCaption', scale.caption);
      write('bloodRoute', scale.blood);
      write('fluidRoute', scale.fluid);
      labelLayer.replaceChildren(...scale.labels.map(([x, y, label]) => {
        const tag = document.createElement('span');
        tag.className = 'kf-label pline';
        tag.style.setProperty('--x', `${x * 100}%`);
        tag.style.setProperty('--y', `${y * 100}%`);
        tag.textContent = Lab.L(label);
        return tag;
      }));
    }

    function show(next, animate = false) {
      const ratio = scales[current].zoom / scales[next].zoom;
      current = next;
      buttons.forEach(button => button.setAttribute('aria-pressed', button.dataset.scale === next));
      backdrop(ctx, 460, 310, 210, 135);
      ({body: drawBody, kidney: drawKidney, nephron: drawAtlasNephron})[next](ctx);
      translate();
      animation?.cancel();
      if (animate && !reduced.matches) {
        animation = canvas.animate(
          [{transform: `scale(${ratio})`, opacity: .68}, {transform: 'scale(1)', opacity: 1}],
          {duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)'}
        );
      }
    }
    buttons.forEach(button => button.addEventListener('click', () => show(button.dataset.scale, true)));
    reduced.addEventListener('change', () => { if (reduced.matches) animation?.cancel(); });
    Lab.onLang(translate);
    show(current);
  }

  const quiz = [
    {
      q: pair('Which structure is a knot of tiny blood vessels?', '哪个结构是一团毛细血管？'),
      options: [pair('Glomerulus', '肾小球'), pair('Ureter', '输尿管'), pair('Bladder', '膀胱'), pair('Collecting duct', '集合管')],
      answer: 0,
      explain: pair('The glomerulus is a tuft of capillaries. Fluid crosses its filter into the capsule.', '肾小球由一团毛细血管组成。液体穿过滤过屏障进入肾小囊。')
    },
    {
      q: pair('Which will normally stay in the blood at the filter?', '经过滤过屏障时，哪一项通常会留在血液中？'),
      options: [pair('A water molecule', '水分子'), pair('A red blood cell', '红细胞'), pair('A glucose molecule', '葡萄糖分子'), pair('A urea molecule', '尿素分子')],
      answer: 1,
      explain: pair('The barrier keeps blood cells and most proteins in the vessels. Small molecules can cross.', '滤过屏障把血细胞和大多数蛋白质留在血管里。小分子可以通过。')
    },
    {
      q: pair('Where does filtrate first collect after crossing the filter?', '液体穿过滤过屏障后，最先汇集在哪里？'),
      options: [pair('In the bladder', '膀胱'), pair('In the renal vein', '肾静脉'), pair('In the capsule', '肾小囊'), pair('In the ureter', '输尿管')],
      answer: 2,
      explain: pair('The capsule catches the filtrate and passes it into the tubule for further processing.', '肾小囊接住滤液。滤液随后进入肾小管，继续受到处理。')
    },
    {
      q: pair('A glucose molecule has entered the tubule. What normally happens next?', '一个葡萄糖分子进入了肾小管。接下来通常会发生什么？'),
      options: [pair('It flows straight into the renal artery.', '它直接流入肾动脉。'), pair('It becomes urea.', '它变成尿素。'), pair('It becomes a red blood cell.', '它变成红细胞。'), pair('It returns to nearby blood vessels.', '它回到附近的血管。')],
      answer: 3,
      explain: pair('The tubule reabsorbs glucose, along with needed salts and much of the filtered water.', '肾小管把葡萄糖、身体需要的盐和大量滤出的水重吸收回血液。')
    },
    {
      q: pair('In the model, 98 out of 100 water units return to blood. How many are left in urine?', '模型中的 100 份水有 98 份回到血液。还有多少份留在尿液中？'),
      options: [pair('98', '98'), pair('2', '2'), pair('100', '100'), pair('0', '0')],
      answer: 1,
      explain: pair('Subtract 98 from 100. Two units remain in the urine.', '用 100 减去 98，剩下的 2 份水留在尿液中。')
    },
    {
      q: pair('What usually happens when the body needs to conserve water?', '身体需要保留水分时，通常会发生什么？'),
      options: [pair('More water returns to the blood.', '更多水回到血液。'), pair('Less water returns to the blood.', '更少的水回到血液。'), pair('Red blood cells move into the tubule.', '红细胞进入肾小管。'), pair('Urine flows back from the bladder.', '尿液从膀胱倒流。')],
      answer: 0,
      explain: pair('Signals change how much water the collecting ducts recover. More recovery means less water in urine.', '身体发出的信号会调节集合管重吸收的水量。重吸收的水越多，尿液里的水越少。')
    },
    {
      q: pair('Which is the route of urine after it leaves a kidney?', '尿液离开肾脏后，依次经过哪些结构？'),
      options: [pair('Urethra → bladder → ureter', '尿道 → 膀胱 → 输尿管'), pair('Bladder → ureter → urethra', '膀胱 → 输尿管 → 尿道'), pair('Ureter → bladder → urethra', '输尿管 → 膀胱 → 尿道'), pair('Renal vein → bladder → urethra', '肾静脉 → 膀胱 → 尿道')],
      answer: 2,
      explain: pair('The ureter delivers urine to the bladder. The urethra carries it outside the body.', '输尿管把尿液送到膀胱。排尿时，尿液经尿道离开身体。')
    },
    {
      q: pair('Which observation shows the circulatory and urinary systems working together?', '哪项观察能说明循环系统和泌尿系统在协作？'),
      options: [pair('Urine is stored in the bladder.', '尿液储存在膀胱里。'), pair('The urethra carries urine out.', '尿液经尿道排出。'), pair('Two ureters carry urine.', '两条输尿管输送尿液。'), pair('A capillary takes back water from the tubule.', '毛细血管接收从肾小管回来的水。')],
      answer: 3,
      explain: pair('The tubule belongs to the kidney. A capillary of the circulatory system receives water from it.', '肾小管是肾脏的一部分。重吸收时，水从肾小管进入循环系统的毛细血管。')
    },
    {
      q: pair('How does filtrate differ from the urine that leaves the kidney?', '肾小囊中的原尿和流出肾脏的尿液有什么不同？'),
      options: [pair('Filtrate contains blood cells.', '原尿含有血细胞。'), pair('Filtrate still contains glucose under normal conditions.', '正常情况下，原尿还含有葡萄糖。'), pair('Urine is collected before filtration.', '尿液在滤过前就已汇集。'), pair('Urine has no water.', '尿液中没有水。')],
      answer: 1,
      explain: pair('Glucose enters the filtrate. The tubule normally reabsorbs it before urine leaves the kidney.', '葡萄糖进入原尿。正常情况下，在尿液流出肾脏以前，葡萄糖已被重吸收回血液。')
    },
    {
      q: pair('What does the bladder do?', '膀胱的作用是什么？'),
      options: [pair('Filters the blood', '滤过血液'), pair('Returns glucose to the blood', '把葡萄糖送回血液'), pair('Makes urea', '产生尿素'), pair('Stores urine', '暂时储存尿液')],
      answer: 3,
      explain: pair('The kidneys make urine. The bladder stores it until it leaves the body through the urethra.', '肾脏形成尿液。膀胱暂时储存尿液，排尿时尿液经尿道流出体外。')
    }
  ];
  const quizCount = 8;

  function createQuiz() {
    const host = $('kidneyQuiz');
    Lab.quiz(host, quiz, {count: quizCount});
    const question = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const next = host.querySelector('.qnext');
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.classList.add('pline');
    feedback.setAttribute('aria-describedby', 'kidneyQuizExplanation');
    host.querySelector('.explain').id = 'kidneyQuizExplanation';
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target === next) question.focus();
    });
  }

  function registerReadAloud() {
    const dynamic = [
      playCopy, pauseCopy, micrographAlt, ...Object.values(particles), ...levels,
      ...Object.values(features).flatMap(feature => [feature.label, feature.note]),
      ...steps.flatMap(step => [step.title, step.text]),
      ...[1, 2, 3, 4].flatMap(count => [backCopy(100 - count), urineCopy(count)]),
      ...Object.values(scales).flatMap(scale => [
        scale.title, scale.text, scale.caption, scale.blood, scale.fluid,
        ...scale.labels.map(([, , label]) => label)
      ])
    ];
    const ui = Lab.UI;
    const readLabels = [
      '.kf h1', '.kf h2', '.kf h3', '.kf p', '.kf figcaption', '.kf a', '.kf summary',
      '.kf label', '.kf-label', '.kf-view figcaption > span', '.kf button:not(.opt):not(.qnext)', '.lab-nav .links a'
    ].join(',');
    const clip = (text, lang) => Lab.paragraphClips(Lab.speechNorm(text), lang).map(part => [part, lang]);
    const inBothLanguages = pairs => pairs.flatMap(item => ['en', 'zh'].flatMap(lang => clip(item[lang], lang)));
    const quizCopy = ['en', 'zh'].flatMap(lang => {
      const text = [ui.right[lang], ui.nextQ[lang], ui.again[lang]];
      for (const item of quiz) text.push(ui.wrong[lang] + item.options[item.answer][lang]);
      for (let n = 0; n <= quizCount; n++) {
        text.push(ui.done[lang].replace('{s}', n).replace('{t}', quizCount));
        if (n > 0) text.push(ui.q[lang].replace('{n}', n).replace('{t}', quizCount));
      }
      return text.flatMap(value => clip(value.replace(/[\p{Extended_Pictographic}️]/gu, ' '), lang));
    });
    Lab.registerPool(() => [
      ...inBothLanguages(quiz.flatMap(item => [item.q, ...item.options, item.explain])),
      ...quizCopy
    ]);
    Lab.readAll(() => {
      const probe = document.createElement('p');
      probe.hidden = true;
      document.body.append(probe);
      const rows = [...quizCopy];
      const add = (value, lang) => {
        probe.textContent = value;
        const unit = Lab.readUnits(probe);
        (unit ? unit.parts : [value]).forEach(text => rows.push([text, lang]));
      };
      try {
        for (const item of dynamic) add(Lab.L(item), Lab.lang);
        for (const control of all(readLabels)) {
          const clean = control.cloneNode(true);
          clean.querySelectorAll('[aria-hidden="true"],rt,rp,.py').forEach(node => node.remove());
          add(clean.textContent.trim(), Lab.lang);
        }
        for (const scale of Object.values(scales)) {
          for (const [id, route] of [['bloodRoute', scale.blood], ['fluidRoute', scale.fluid]]) {
            const label = $(id).previousElementSibling;
            add(`${label.textContent} ${Lab.L(route)}`, Lab.lang);
          }
        }
        for (let percent = 0; percent <= 100; percent++) add(`${percent}%`, Lab.lang);
      } finally { probe.remove(); }
      return rows;
    });
    all('.kf [data-read]').forEach(button => button.addEventListener('click', () => {
      const target = $(button.dataset.read);
      const units = [...target.querySelectorAll('h2,h3,p')]
        .flatMap(el => Lab.readUnits(el)?.parts || []);
      let index = 0;
      const next = () => {
        if (index < units.length) Lab.speak(units[index++], {
          lang: Lab.lang, onend: completed => { if (completed !== false) next(); }
        });
      };
      Lab.stopSpeech();
      next();
    }));
  }

  Lab.ready(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    createFlow(reduced);
    createWater();
    createMicroscope();
    createAtlas(reduced);
    createQuiz();
    registerReadAloud();
    Lab.onLang(() => {
      document.title = Lab.L(pair('Follow a Drop Through the Kidney', '追踪一滴液体：肾单位怎样形成尿液')) + ' · ' + Lab.L(Lab.UI.home);
      document.querySelector('meta[name="description"]').content = Lab.L(pair(
        'Follow a red blood cell, water and dissolved molecules through a moving nephron model.',
        '追踪红细胞、水和溶解的小分子，探索肾单位怎样形成尿液。'
      ));
      for (const [selector, copy] of [
        ['.lab-voice', pair('Read-aloud voice', '朗读声音')],
        ['.lab-theme', Lab.UI.theme]
      ]) {
        const button = document.querySelector(selector);
        if (!button) continue;
        button.title = Lab.L(copy);
        button.setAttribute('aria-label', Lab.L(copy));
      }
      all('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang));
    });
  });
})();
