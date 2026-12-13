(() => {
  'use strict';
  const t = (en, zh) => ({en, zh});
  const $ = id => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = Lab.L(value); };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  const radians = angle => angle * Math.PI / 180;
  const turn = angle => (angle % 360 + 360) % 360;

  function fitCanvas(canvas, width, height) {
    const scale = Math.min(devicePixelRatio || 1, 2) * canvas.clientWidth / width;
    canvas.width = Math.max(1, Math.round(scale * width));
    canvas.height = Math.max(1, Math.round(scale * height));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    return ctx;
  }

  function ellipse(ctx, x, y, rx, ry, fill, stroke) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function path(ctx, d, fill, stroke, width = 1) {
    const shape = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(shape); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(shape); }
  }

  function grain(ctx, width, height, count) {
    let seed = 32;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#f6e4ab20' : '#111f1625';
      ctx.fillRect(random() * width, random() * height, random() * 2.5 + .5, random() * 1.8 + .4);
    }
  }

  const angles = Array.from({length:72}, (_, i) => t(`${i * 5}°`, `${i * 5}度`));
  const pause = t('Pause rotation', '暂停转动');
  const resume = t('Start rotation', '开始转动');
  function jadeExhibit() {
    const canvas = $('jade');
    const slider = $('jade-angle');
    const backing = document.createElement('canvas');
    backing.width = 600;
    backing.height = 500;
    const bg = backing.getContext('2d');
    const glow = bg.createRadialGradient(281, 205, 18, 275, 221, 430);
    glow.addColorStop(0, '#405c43');
    glow.addColorStop(.5, '#173a30');
    glow.addColorStop(1, '#0a211d');
    bg.fillStyle = glow;
    bg.fillRect(0, 0, 600, 500);
    for (let i = 1; i < 10; i++) ellipse(bg, 290, 398, i * 43, i * 11.5, null, '#b7d8a926');
    path(bg, 'M23 463Q118 423 173 434T340 399Q456 376 600 389', null, '#8abc9866', 2);
    path(bg, 'M35 474Q166 432 218 446T352 415Q470 390 600 402', null, '#99c7a237', 1);
    path(bg, 'M310 406l53-22 82 11-46 26z M349 405l36-15 22 3-38 17z M101 442l100-25 26 6-102 28z',
      '#d9cb961f', '#d9cb9680', 1.1);
    path(bg, 'M110 424l68-13 M130 428l69-14 M151 432l66-13 M461 424l45-12 m-26 19l46-13 m-24 20l49-14', null, '#d9cb9669', 1);
    grain(bg, 600, 500, 6500);

    let ctx, pattern, angle = Number(slider.value), shown = -1;
    let playing = !motion.matches, visible = false, frame = 0, previous = 0, drag = null;
    const corners = [[-1,-1],[1,-1],[1,1],[-1,1]];
    const texture = document.createElement('canvas');
    texture.width = texture.height = 180;
    grain(texture.getContext('2d'), 180, 180, 4800);

    function draw() {
      ctx.drawImage(backing, 0, 0);
      const yaw = radians(angle), c = Math.cos(yaw), s = Math.sin(yaw);
      function point(x, y, z) {
        const depth = z * c - x * s;
        return [302 + x * c + z * s, 232 - y * .91 + depth * .40, depth];
      }
      function outline(points) {
        ctx.moveTo(points[0][0], points[0][1]);
        points.slice(1).forEach(([x,y]) => ctx.lineTo(x,y));
        ctx.closePath();
      }
      function face(points, fill, edge, textured = false) {
        ctx.beginPath();
        outline(points);
        ctx.fillStyle = fill;
        ctx.fill();
        if (textured) { ctx.fillStyle = pattern; ctx.fill(); }
        if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1.1; ctx.stroke(); }
      }
      function line(points, color, width = 1) {
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        points.slice(1).forEach(([x,y]) => ctx.lineTo(x,y));
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      }
      const shadow = corners.map(([x,z]) => {
        const [sx, , depth] = point(x * 90, 0, z * 90);
        return [sx + 31 + depth * .34, 413 + depth * .21];
      });
      ctx.save();
      ctx.shadowColor = '#030f0c';
      ctx.shadowBlur = 24;
      face(shadow, '#030f0c96');
      ctx.restore();
      const levels = [[-115, 70], [-103, 74], [-91, 82], [-53, 83], [-51, 76], [-46, 76],
        [-44, 84], [-6, 86], [-4, 78], [1, 78], [3, 87], [41, 89], [43, 80], [48, 80],
        [50, 90], [85, 91], [89, 83], [103, 83]];
      const sides = corners.map(([x,z], i) => {
        const [nx,nz] = corners[(i + 1) % 4];
        return {x,z,nx,nz, depth: ((z+nz)*c-(x+nx)*s)/2};
      }).filter(side => side.depth > 0);
      for (const side of sides) {
        const {x,z,nx,nz,depth} = side;
        const at = (u, h, r) => point((x + (nx-x)*u)*r, h, (z + (nz-z)*u)*r);
        const light = ((x+nx)*c+(z+nz)*s)/2;
        for (let i = 1; i < levels.length; i++) {
          const [lo,a] = levels[i-1], [hi,b] = levels[i];
          const left = at(0,hi,b), right = at(1,hi,b);
          const shade = 38 - light * 12 + depth * 3 + (hi-lo <= 5 ? 11 : 0);
          const paint = ctx.createLinearGradient(left[0], left[1], right[0], right[1]);
          paint.addColorStop(0, `hsl(137 19% ${shade + 11}%)`);
          paint.addColorStop(.37, `hsl(146 20% ${shade}%)`);
          paint.addColorStop(.67, `hsl(89 19% ${shade - 1}%)`);
          paint.addColorStop(1, `hsl(112 19% ${shade + 7}%)`);
          face([at(0,lo,a),at(1,lo,a),right,left], paint, '#b9c69b50', true);
        }
        for (const [h,r] of [[-72,82],[-24,85],[22,88],[68,90]]) {
          for (const edge of [0,1]) {
            const inset = v => edge ? 1-v : v;
            const jewel = at(inset(.23),h,r);
            line([at(inset(.025),h+12,r),at(inset(.37),h+12,r),at(inset(.45),h+7,r)], '#222f27b0', 2);
            line([at(inset(.025),h+10,r),at(inset(.36),h+10,r)], '#d1d9ac8c');
            const ring = radius => Array.from({length:17}, (_, i) => {
              const phase = i * Math.PI / 8;
              return at(inset(.23 + Math.cos(phase)*radius/165),h+Math.sin(phase)*radius,r);
            });
            line(ring(8), '#cbd7ac88', 1.4);
            line(ring(4), '#273a2cbb', 1.6);
            ellipse(ctx, ...jewel.slice(0,2), 1.25, 1.25, '#d9d7b0aa');
            line([at(inset(.025),h-8,r),at(inset(.28),h-8,r)], '#2e4231c9', 2);
          }
        }
      }
      const ring = (r,h) => Array.from({length:64}, (_,i) => {
        const a = i * Math.PI / 32;
        return point(Math.cos(a)*r,h,Math.sin(a)*r);
      });
      const top = corners.map(([x,z]) => point(x*83,103,z*83));
      const outer = ring(75, 113);
      const inner = ring(55, 113);
      const lower = ring(75, 103);
      const tint = ctx.createLinearGradient(222, 80, 385, 182);
      tint.addColorStop(0, '#e2e5b9');
      tint.addColorStop(.43, '#9bb490');
      tint.addColorStop(1, '#54735b');
      function boreSurface(edges, opening, fill) {
        ctx.beginPath(); outline(edges); outline(opening);
        ctx.fillStyle = fill; ctx.fill('evenodd');
        ctx.fillStyle = pattern; ctx.fill('evenodd');
        ctx.strokeStyle = '#dae4bdbe'; ctx.lineWidth = 1.15; ctx.stroke();
      }
      const [hx, hy] = point(0, 113, 0);
      const bore = ctx.createLinearGradient(hx,hy-22,hx,hy+18);
      bore.addColorStop(0, '#839876');
      bore.addColorStop(.6, '#294b3a');
      bore.addColorStop(1, '#091e18');
      face(inner, bore);
      boreSurface(top, ring(55,103), tint);
      for (let i = 0; i < 64; i++) {
        const j = (i + 1) % 64;
        if (outer[i][2] + outer[j][2] > 0) face([lower[i],lower[j],outer[j],outer[i]], '#789675');
      }
      face(inner, bore);
      boreSurface(outer, inner, tint);
      const index = Math.round(angle / 5) % angles.length;
      if (shown !== index) showAngle(index);
    }
    function showAngle(index) {
      shown = index;
      $('angle-value').value = Lab.L(angles[index]);
      slider.value = index * 5;
      slider.setAttribute('aria-valuetext',Lab.L(angles[index]));
    }
    const resize = () => {
      ctx = fitCanvas(canvas, 600, 500);
      pattern = ctx.createPattern(texture, 'repeat');
      draw();
    };
    const updateButton = () => text('jade-motion', playing ? pause : resume);
    function tick(now) {
      frame = 0;
      angle = turn(angle + Math.min(now - (previous || now), 40) * .019);
      previous = now;
      draw();
      sync();
    }
    function sync() {
      if (playing && visible && !document.hidden) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = previous = 0;
      }
    }
    function setPlaying(value) { playing = value; updateButton(); sync(); }
    $('jade-motion').onclick = () => setPlaying(!playing);
    slider.addEventListener('focus', () => setPlaying(false));
    slider.oninput = () => { setPlaying(false); angle = Number(slider.value); draw(); };
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = {x: event.clientX, angle};
      canvas.setPointerCapture(event.pointerId);
      setPlaying(false);
    });
    canvas.addEventListener('pointermove', event => {
      if (!drag || !event.isPrimary) return;
      angle = turn(drag.angle + (event.clientX - drag.x) * 360 / canvas.clientWidth);
      draw();
    });
    canvas.addEventListener('lostpointercapture', () => { drag = null; });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
    new ResizeObserver(resize).observe(canvas);
    motion.addEventListener('change', ({matches}) => { if (matches) setPlaying(false); });
    document.addEventListener('visibilitychange', sync);
    resize();
    Lab.onLang(() => { updateButton(); showAngle(shown); });
  }

  const sheets = [
    {
      symbol: '≋', name: t('Dam groups','水坝群'), target: [165,145], start: [338,113], color: '#30766f',
      record: t('High dams sit at valley mouths. Low dams stretch across the plain. Their positions help explain how the system managed water.',
        '高坝筑在山谷出口，低坝分布在平原上。对照它们的位置，可以理解整个水利系统怎样调节水流。'),
      hint: t('Look for the outline near the valleys and the plain below.','留意山谷出口和平原之间的虚线框。')
    },
    {
      symbol: '□', name: t('Inner city','内城'), target: [464,298], start: [491,135], color: '#91602c',
      record: t('City walls enclosed platforms and waterways. At eastern Mojiaoshan, a storage pit held thousands of kilograms of rice.',
        '城墙围合的区域内有台地和水道。莫角山东部的一处储藏坑保存了数千千克稻谷。'),
      hint: t('Look for the large walled outline on the plain.','留意平原上圈出内城的轮廓。')
    },
    {
      symbol: '◇', name: t('Fanshan graves','反山墓地'), target: [350,252], start: [167,303], color: '#725367',
      record: t('Fanshan is inside the city, west of Mojiaoshan. A recorded findspot connects the photographed Fanshan cong to Tomb 17.',
        '反山墓地在内城西北部、莫角山以西。出土记录表明，照片里的反山玉琮出自17号墓。'),
      hint: t('Look inside the city boundary for the cemetery outline.','到内城城墙围合的范围里找墓地虚线框。')
    }
  ];
  const mapCopy = {
    goal: t('Alignment outline','对齐位置'),
    placed: t('Aligned','已对齐'),
    complete: t('★ Site plan assembled','★ 遗址图已拼合'),
    layerLabel: t('Map sheets','地图图层'),
    arrowHint: t('Use the arrow keys to move the selected sheet. Enter aligns it.','用方向键移动所选图层，回车键可直接对齐。')
  };
  const progress = [
    t('0 of 3 sheets aligned','已对齐 0 / 3 层'), t('1 of 3 sheets aligned','已对齐 1 / 3 层'),
    t('2 of 3 sheets aligned','已对齐 2 / 3 层'), mapCopy.complete
  ];
  function mapExhibit() {
    const W = 620, H = 450;
    const canvas = $('terrain');
    const stage = $('map-stage');
    const terrain = document.createElement('canvas');
    terrain.width = W;
    terrain.height = H;
    const bg = terrain.getContext('2d');
    const wash = bg.createLinearGradient(0,0,W,H);
    wash.addColorStop(0,'#acbf94');
    wash.addColorStop(.46,'#e9e3be');
    wash.addColorStop(1,'#dfcdab');
    bg.fillStyle = wash; bg.fillRect(0,0,W,H);
    for (const [cx,cy,rx,ry] of [[21,67,141,96],[178,15,83,71],[317,-19,139,122],[488,-32,98,112],[-26,263,123,75],[61,456,105,59]]) {
      for (let i = 9; i > 0; i--) {
        const ratio = i/9;
        ellipse(bg,cx,cy,rx*ratio,ry*ratio,i % 2 === 0 ? '#59795016' : '#9cb28124','#526a4938');
      }
    }
    for (let x = 15; x < W; x += 26) {
      for (let y = 206; y < H; y += 18) {
        if ((x < 275 || y > 399 || x > 572) && (x * 7 + y * 11) % 19 > 6) {
          path(bg,`M${x} ${y}l11 -2 6 6-12 3z M${x+3} ${y+2}l9 -1`,null,'#6f805236',.9);
        }
      }
    }
    const stream = 'M142 -10C116 52 217 49 183 115S115 167 160 184S285 171 304 222S264 296 293 337S363 328 404 360S413 414 518 413S579 426 637 407';
    path(bg,stream,null,'#f5edd0ba',18);
    path(bg,stream,null,'#669c898f',12);
    path(bg,stream,null,'#f5f3d480',1.3);
    path(bg,'M611 92Q557 47 502 96T375 107T262 163T227 185 M312 246Q385 240 444 266T538 265T644 232',
      null,'#699f8c80',6);
    path(bg,'M276 412Q334 399 391 423T568 457 M293 72Q327 82 349 109',
      null,'#799b794d',2.5);
    grain(bg,W,H,19000);
    const cityWall = 'M-154 -83L-34 -100Q35 -113 76 -71L104 -37 104 58Q40 84 -20 96L-118 84 -155 41Z';
    const dam = 'M-53 -26Q-37 -3 -11 1 M-18 -58Q-10 -35 17 -21 M16 -46Q37 -26 52 -26 M34 32l24 -8 39 2 40 -13';
    const graves = 'M-27 -17h54v34h-54z M-20 -10h12v20h-12z M-6 -10h12v20h-12z M8 -10h12v20h-12z';
    const pictures = [dam, cityWall, graves];
    // Keep the city legible as a diagram while its transparent sheets move.
    const platform = 'M-68 -22l57 -30 55 25 -5 46 -78 13 -35 -21z M-52 -18l41 -18 38 17 -8 29 -57 11 -15 -15z';
    for (const i of [1,0,2]) {
      const {target,color} = sheets[i];
      bg.save(); bg.translate(...target);
      path(bg,pictures[i],i ? color+'28' : null,color+'af',i === 0 ? 4 : 2.5);
      if (i === 1) path(bg,platform,'#a076385b','#79572b',1.8);
      bg.restore();
    }
    path(bg,'M419 303L404 373',null,'#79572b',2);
    ellipse(bg,419,303,3.5,3.5,'#79572b');
    let ctx, selected = 0, drag = null;
    const state = sheets.map(({start}) => ({position:[...start], seated:false}));
    function makeButton(className, host) {
      const button = document.createElement('button');
      button.type = 'button'; button.className = className;
      host.append(button);
      return button;
    }
    const controls = sheets.map(({symbol},i) => {
      const mark = makeButton('map-mark sheet', $('map-marks'));
      mark.setAttribute('aria-describedby','key-help');
      const target = makeButton('map-mark target', $('map-marks'));
      const key = makeButton('', $('map-keys'));
      const badge = document.createElement('span'), label = document.createElement('span');
      badge.className = 'sheet-symbol'; badge.setAttribute('aria-hidden','true');
      key.append(badge,label);
      target.textContent = symbol;
      target.onclick = () => place(i);
      key.onclick = () => select(i);
      mark.onclick = () => select(i);
      mark.addEventListener('keydown', event => {
        const vectors = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
        if (event.key === 'Enter') { event.preventDefault(); place(i); return; }
        if (!vectors[event.key] || state[i].seated) return;
        event.preventDefault();
        const [x,y] = state[i].position, [dx,dy] = vectors[event.key];
        state[i].position = [clamp(x+dx*12,42,W-42),clamp(y+dy*12,42,H-42)];
        selected = i;
        if (near(i)) place(i); else refresh();
      });
      mark.addEventListener('pointerdown', event => {
        if (state[i].seated || !event.isPrimary || event.button !== 0) return;
        selected = i;
        drag = {id:event.pointerId, index:i, x:event.clientX, y:event.clientY, origin:[...state[i].position], moved:false};
        mark.setPointerCapture(event.pointerId);
        refresh();
      });
      mark.addEventListener('pointermove', event => {
        if (!drag || drag.id !== event.pointerId) return;
        const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
        if (Math.hypot(dx,dy) < 4 && !drag.moved) return;
        drag.moved = true;
        mark.classList.add('dragging');
        const rect = stage.getBoundingClientRect();
        state[i].position = [clamp(drag.origin[0]+W*dx/rect.width,42,W-42),
          clamp(drag.origin[1]+H*dy/rect.height,42,H-42)];
        paint();
      });
      function endDrag(event, cancelled = false) {
        if (drag?.id !== event.pointerId || drag.index !== i) return;
        if (cancelled) state[i].position = drag.origin;
        mark.classList.remove('dragging');
        drag = null;
        if (!cancelled && near(i)) place(i); else refresh();
      }
      mark.addEventListener('pointerup', endDrag);
      mark.addEventListener('pointercancel', event => endDrag(event, true));
      mark.addEventListener('lostpointercapture', event => endDrag(event, true));
      return {mark,target,key,badge,label};
    });
    const position = (el, [x,y]) => {
      el.style.left = x/W*100+'%'; el.style.top = y/H*100+'%';
    };
    function near(i) {
      const [x,y] = state[i].position, [tx,ty] = sheets[i].target;
      return Math.hypot(x-tx,y-ty) < 35;
    }
    function paint() {
      ctx.drawImage(terrain,0,0);
      for (const i of [1,0,2]) {
        const {color, target} = sheets[i], {seated, position:pos} = state[i];
        position(controls[i].mark,pos); position(controls[i].target,target);
        ctx.save();
        ctx.translate(...pos);
        const distance = Math.hypot(pos[0]-target[0],pos[1]-target[1]);
        const scale = 1 - .62 * clamp(distance/110,0,1);
        ctx.scale(scale,scale);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const panel = ['M-69 -70H145V43H-69Z','M-166 -115H113V107H-166Z','M-39 -30H39V30H-39Z'][i];
        path(ctx,panel,seated ? null : color+'28',seated ? null : color+'91',i === selected ? 2.2 : 1.2);
        if (i === 0) {
          path(ctx,'M-59 -39Q-31 -29 -23 -8Q-37 12 -57 -9Z M-11 -68Q18 -62 40 -43L55 -26Q33 -19 5 -38Z M25 23Q64 1 130 8L137 14 96 26 58 24 34 33Z',
            '#548d7966',null);
        }
        path(ctx,pictures[i],i === 0 ? null : color+'24',color,i === 0 ? 6 : 3.5);
        if (i === 1) {
          path(ctx,platform,'#a076385b','#79572b',1.8);
        }
        ctx.restore();
      }
    }
    const recordHeading = document.createElement('h3');
    const recordBody = document.createElement('p');
    const recordExplanation = document.createElement('p');
    $('field-record').append(recordHeading,recordBody,recordExplanation);
    function refresh() {
      const current = sheets[selected], aligned = state[selected].seated;
      $('map-keys').setAttribute('aria-label',Lab.L(mapCopy.layerLabel));
      controls.forEach(({mark,target,key,badge,label},i) => {
        const {name,symbol} = sheets[i], active = selected === i, seated = state[i].seated;
        mark.textContent = seated ? '✓' : symbol;
        mark.classList.toggle('seated',seated);
        mark.setAttribute('aria-label',Lab.L(name) + (seated ? ' · '+Lab.L(mapCopy.placed) : ''));
        mark.setAttribute('aria-pressed',active);
        target.hidden = seated;
        target.setAttribute('aria-label',Lab.L(name)+' · '+Lab.L(mapCopy.goal));
        key.setAttribute('aria-pressed',active);
        key.setAttribute('aria-label',mark.getAttribute('aria-label'));
        badge.textContent = seated ? '✓' : symbol;
        label.textContent = Lab.L(name);
      });
      $('align-sheet').disabled = aligned;
      text('key-help',mapCopy.arrowHint);
      const message = Lab.L(progress[state.filter(item => item.seated).length]);
      if ($('map-progress').textContent !== message) $('map-progress').textContent = message;
      recordHeading.textContent = Lab.L(current.name);
      recordBody.textContent = Lab.L(current.record);
      recordExplanation.hidden = aligned;
      recordExplanation.textContent = Lab.L(current.hint);
      paint();
    }
    function select(i) { selected = i; refresh(); }
    function place(i) {
      const focusTarget = document.activeElement === controls[i].target || document.activeElement === $('align-sheet');
      state[i].position = [...sheets[i].target];
      state[i].seated = true;
      select(i);
      if (focusTarget) controls[i].key.focus();
    }
    $('align-sheet').onclick = () => place(selected);
    $('reset-map').onclick = () => {
      if (drag) {
        controls[drag.index].mark.classList.remove('dragging');
        drag = null;
      }
      sheets.forEach(({start},i) => Object.assign(state[i],{position:[...start],seated:false}));
      select(0);
    };
    const resize = () => { ctx = fitCanvas(canvas,W,H); paint(); };
    resize();
    new ResizeObserver(resize).observe(canvas);
    Lab.onLang(refresh);
  }

  const yearText = Array.from({length:11}, (_, i) => t(`${3300-i*100} BCE`, `公元前${3300-i*100}年`));
  const yearNotes = [
    t('The early end of the broad site range.','良渚遗址大致年代范围的起点。'),
    t('The marker near the right end shows the Met’s approximate date.','右侧竖线标出大都会艺术博物馆藏玉琮的大致年代。'),
    t('Around this point, the Met dates its cong to about 2400 BCE.','大都会艺术博物馆把这件玉琮定在这一带，约公元前2400年。'),
    t('The late end of the broad site range.','良渚遗址大致年代范围的终点。')
  ];
  function timeline() {
    const slider = $('year-slider');
    function update() {
      const index = Number(slider.value);
      text('year-value',yearText[index]);
      slider.setAttribute('aria-valuetext',Lab.L(yearText[index]));
      const notes = {0:yearNotes[0],9:yearNotes[2],10:yearNotes[3]};
      text('year-note',notes[index] || yearNotes[1]);
    }
    slider.oninput = update;
    Lab.onLang(update);
  }

  const clues = [
    t('Earth dams','土坝遗迹'),
    t('Stored rice','储藏的稻谷'),
    t('Grave comparisons','墓葬对比'),
    t('Met cong','大都会馆藏玉琮')
  ];
  const claimCopy = {
    claims:t('Evidence themes','证据主题'),
    clues:t('Clue cards','线索卡'),
    empty:t('Open any card to see what it reveals.','翻开任意一张卡，看看这条线索能说明什么。'),
    one:t('Open another card to see the clues side by side.','再翻开一张卡，把两条线索放在一起看。')
  };
  const claims = [
    {
      tab:t('Work at scale','大型工程与储粮'),
      claim:t('Managing water and storing rice in one place both took coordinated work.','治水和集中储粮都需要组织人手。'),
      links:[
        t('Direct support. Several built dams point to planning and coordinated work.','直接支持。多处人工筑坝，反映出规划与协作。'),
        t('Direct support. A large rice store is another sign of organized work.','直接支持。大量稻谷集中储藏，也是有组织劳动的迹象。'),
        t('Adds context. Differences between graves suggest social ranks. The graves give little detail about how dams were built.','补充背景。墓葬差别反映出地位差异。要解释坝是怎么修的，还要看坝址。'),
        t('Adds context. The carving shows skilled work. One object tells little about the scale of public projects.','补充背景。刻纹体现了制作技艺。一件玉器很难说明公共工程的规模。')
      ],
      pair:[0,1],
      combined:t('Together, the dams and rice pit show organized effort in two settings, water management and food storage.','两处不同的发现共同说明，良渚人在治水和储粮两方面都有组织地开展了大规模劳动。'),
      limit:t('Compare which clue speaks directly to the claim. Construction and storage provide evidence from two different locations.','比较哪条线索直接支持这句话。工程遗迹和储粮遗迹来自不同地点。')
    },
    {
      tab:t('Social differences','社会地位差异'),
      claim:t('Grave records show how burial goods differed.','墓葬记录显示了随葬品的差异。'),
      links:[
        t('Adds context. Dams show teamwork. Burial evidence comes from cemeteries.','补充背景。水坝反映了协作。墓葬情况要到墓地寻找证据。'),
        t('Adds context. The rice pit shows storage. It gives little information about burial treatment.','补充背景。稻谷坑说明人们集中储粮，能提供的墓葬信息很少。'),
        t('Direct support. Comparing graves reveals differences in the number and quality of their goods.','直接支持。比较多座墓，可以看出随葬品的数量和制作水平不同。'),
        t('Adds context. The Met cong shows skilled carving. Its public record leaves the grave unknown.','补充背景。这件玉琮体现了工艺。公开档案未注明它出自哪座墓。')
      ],
      pair:[2,3],
      combined:t('Comparing graves shows differences in how many objects were buried and how finely they were made. The carvings on the Met cong show the skill of its maker. Its burial context remains unknown.','对比墓葬，可以看出随葬品的数量和制作水平有差别。馆藏玉琮上的刻纹可以用来研究制作工艺。它的出土情境仍不清楚。'),
      limit:t('Look for an excavation record or a comparison between graves to support a claim about burial treatment.','要支持关于随葬品的说法，可以找发掘记录，也可以比较多座墓。')
    },
    {
      tab:t('Carved designs','玉琮纹样'),
      claim:t('The exact meanings of the designs carved on the cong are still unknown.','玉琮纹样的确切含义仍待研究。'),
      links:[
        t('Leaves it open. The dams give evidence about how the landscape was shaped.','仍待研究。坝址提供的是古人怎样改造地形的证据。'),
        t('Leaves it open. The rice gives evidence about food and storage.','仍待研究。稻谷提供的是粮食与储藏的证据。'),
        t('Leaves it open. Burials show that some cong accompanied the dead. Their exact meaning remains uncertain.','仍待研究。墓葬说明有些玉琮曾作随葬品，纹样的确切含义仍不清楚。'),
        t('Leaves it open. The carving records the design. Its meaning needs evidence beyond the design itself.','仍待研究。刻纹留下了图案。要解释含义，还需要图案之外的证据。')
      ],
      pair:[2,3],
      combined:t('The object shows the design, and the graves show one setting where cong were placed. The meaning remains open.','玉琮展示了纹样，墓葬说明了玉琮出现的一种场合。纹样的确切含义仍待研究。'),
      limit:t('These clues leave the meaning open. Look for other evidence that connects the same design to a specific practice.','这些线索还不能确定纹样的含义。还可以寻找能把同种纹样和具体活动联系起来的证据。')
    }
  ];

  function evidenceTable() {
    let current = 0;
    let selected = [0,1];
    function buttons(host, values, change, marked = false) {
      return values.map((value,i) => {
        const button = document.createElement('button');
        const label = document.createElement('span');
        const icon = document.createElement('span');
        button.type = 'button';
        if (marked) {
          icon.className = 'mark-choice'; icon.setAttribute('aria-hidden','true');
          button.append(icon);
        }
        button.append(label);
        button.onclick = () => { change(i); render(); };
        host.append(button);
        return {button,label,icon,value};
      });
    }
    const topics = buttons($('claim-choices'),claims.map(item => item.tab),i => { current = i; });
    const cards = buttons($('clue-choices'),clues,i => {
      selected = selected.includes(i) ? selected.filter(n => n !== i) : [...selected,i];
    },true);
    const results = $('claim-results');
    function render() {
      const item = claims[current];
      $('claim-choices').setAttribute('aria-label',Lab.L(claimCopy.claims));
      $('clue-choices').setAttribute('aria-label',Lab.L(claimCopy.clues));
      text('active-claim',item.claim);
      topics.forEach(({button,label,value},i) => {
        button.setAttribute('aria-pressed',current === i); label.textContent = Lab.L(value);
      });
      cards.forEach(({button,label,icon,value},i) => {
        const held = selected.includes(i);
        button.setAttribute('aria-pressed',held);
        label.textContent = Lab.L(value);
        icon.textContent = held ? '✓' : '＋';
      });
      results.replaceChildren();
      for (const i of selected) {
        const card = document.createElement('p'), name = document.createElement('b');
        name.textContent = Lab.L(clues[i]);
        card.append(name, ' ', Lab.L(item.links[i]));
        results.append(card);
      }
      const summary = document.createElement('p');
      summary.className = 'claim-summary';
      let message = claimCopy.empty;
      if (selected.length === 1) message = claimCopy.one;
      if (selected.length >= 2) message = item.pair.every(i => selected.includes(i)) ? item.combined : item.limit;
      summary.textContent = Lab.L(message);
      results.append(summary);
    }
    Lab.onLang(render);
  }

  const quiz = [
    {
      q:t('Which detail is part of a cong’s archaeological context?','下面哪项属于玉琮的出土情境？'),
      options:[t('The soil layer where it lay','发现它时所在的土层'),t('The color of the museum wall','博物馆墙面的颜色'),t('The size of its online photo','网页上照片的大小')],
      answer:0, explain:t('The layer and nearby finds help link an object to past activity.','记录土层和附近遗物，有助于把玉琮和当时的活动联系起来。')
    },
    {
      q:t('On the site plan, where is Fanshan in relation to Mojiaoshan?','在遗址示意图上，反山在莫角山的哪个方向？'),
      options:[t('West','西面'),t('East','东面'),t('Directly south','正南面')],
      answer:0, explain:t('Fanshan lies inside the inner city, to the west of Mojiaoshan.','反山墓地位于内城西北部，在莫角山以西。')
    },
    {
      q:t('Which date falls inside the broad 3300–2300 BCE range?','哪个年代落在约公元前3300—前2300年的范围内？'),
      options:[t('2400 BCE','公元前2400年'),t('3600 BCE','公元前3600年'),t('1900 BCE','公元前1900年')],
      answer:0, explain:t('In BCE, larger numbers are earlier. 2400 BCE is between 3300 and 2300 BCE.','公元前的年份数字越大，年代越早。公元前2400年介于这两个年代之间。')
    },
    {
      q:t('Which pair suggests that people at Liangzhu organized work to manage water and store food?','哪一组发现表明良渚人有组织地治水和储粮？'),
      options:[t('Dams and a large store of rice','水坝和集中储藏的大量稻谷'),t('Two photographs of one cong','同一件玉琮的两张照片'),t('Two angles of one dam photograph','同一座水坝的两个拍摄角度')],
      answer:0, explain:t('The dams show work on water management. The pit shows large-scale food storage.','水坝反映了治水工程，储藏坑反映了大规模储粮。')
    },
    {
      q:t('What supports an inference that people received different burial treatment?','哪项发现可以支持“人们受到的丧葬礼遇有别”这一推断？'),
      options:[t('Some graves had far more fine jade goods than others.','有些墓里的精美玉器远多于其他墓。'),t('The dams were built from earth.','水坝用土筑成。'),t('The ancient city lay near rivers.','古城靠近河流。')],
      answer:0, explain:t('Comparing many graves reveals a pattern in how people were buried.','比较多座墓葬，可以发现不同墓葬的随葬品存在差异。')
    },
    {
      q:t('What can the Met object record support on its own?','只凭大都会艺术博物馆的公开档案，可以说明什么？'),
      options:[t('The object is carved jade with a round opening.','这是一件带圆孔和刻纹的玉器。'),t('It came from Fanshan Tomb 17.','这件玉器出自反山17号墓。'),t('Its carver lived beside a specific dam.','制作者住在某一座水坝旁。')],
      answer:0, explain:t('The photo and record preserve the shape and material. The exact excavation spot remains unspecified.','照片和档案记录了形状与材质。公开档案没有注明确切的出土地点。')
    },
    {
      q:t('Which statement is an inference from evidence?','下面哪句话是根据证据作出的推断？'),
      options:[t('Building a network of dams likely took coordinated labor.','建造多处相互配合的水坝，很可能需要组织人力协作。'),t('A jade cong has a round opening.','一件玉琮有圆形孔洞。'),t('The rice remains came from a pit.','稻谷遗存出自一个坑。')],
      answer:0, explain:t('Coordinated labor explains how the structures could have been built. The other statements describe observations.','人力协作是对水坝如何建成的解释。另外两项描述的是观察到的现象。')
    },
    {
      q:t('Which question stays open after comparing the jade photos and grave records?','比较玉琮照片和墓葬记录后，哪个问题仍未解决？'),
      options:[t('What exactly did the eye-like motifs mean?','眼睛状纹样的确切含义是什么？'),t('What shape is the opening of a cong?','玉琮的孔是什么形状？'),t('Which grave held the photographed Fanshan cong?','照片中的反山玉琮出自哪座墓？')],
      answer:0, explain:t('Carvings show a design. Grave records show where some objects lay. The intended meaning remains uncertain.','刻纹展示了图案，墓葬记录说明了器物的出土地点。图案的原意仍有待研究。')
    }
  ];

  const showPlatform = t('Show site label', '显示遗址标注');
  const hidePlatform = t('Hide site label', '隐藏遗址标注');
  const voiceLabel = t('Read-aloud voice', '朗读声音');
  const textbook = t('Textbook unit: Grade 7 Chinese History · Archaeological discoveries and early civilization',
    '对应教材：统编《中国历史》七年级上册 · 考古发现与早期文明');

  Lab.ready(() => {
    jadeExhibit();
    mapExhibit();
    timeline();
    evidenceTable();
    const platformLabel = $('platform-label');
    function updatePlatform() {
      const shown = !platformLabel.hidden;
      $('platform-toggle').setAttribute('aria-expanded',shown);
      text('platform-toggle',shown ? hidePlatform : showPlatform);
    }
    $('platform-toggle').onclick = () => {
      platformLabel.hidden = !platformLabel.hidden;
      updatePlatform();
    };
    Lab.onLang(() => {
      document.querySelectorAll('[data-alt-zh]').forEach(img => {
        img.dataset.altEn ||= img.alt;
        img.alt = Lab.L(t(img.dataset.altEn,img.dataset.altZh));
      });
      document.querySelectorAll('[data-label-zh]').forEach(el => {
        el.dataset.labelEn ||= el.getAttribute('aria-label');
        el.setAttribute('aria-label',Lab.L(t(el.dataset.labelEn,el.dataset.labelZh)));
      });
      for (const [selector,label] of [['.lab-voice',voiceLabel],['.lab-theme',Lab.UI.theme]]) {
        const button = document.querySelector(selector);
        button.title = Lab.L(label);
        button.setAttribute('aria-label',button.title);
      }
      document.querySelectorAll('.lab-lang button').forEach(button => {
        button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
      });
      document.querySelector('.lab-footer > p').textContent = Lab.L(textbook);
      document.title = Lab.L(t('How Archaeologists Study Liangzhu | Genius Classroom',
        '考古学家怎样研究良渚古城 | 天才课堂'));
      updatePlatform();
    });

    const quizHost = $('quiz');
    Lab.quiz(quizHost,quiz,{count:quiz.length, pool:quiz});
    const question = quizHost.querySelector('.qtext');
    const next = quizHost.querySelector('.qnext');
    question.tabIndex = -1;
    quizHost.querySelector('.feedback').id = 'answer-feedback';
    quizHost.querySelector('.explain').id = 'answer-explanation';
    next.setAttribute('aria-describedby','answer-feedback answer-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus({preventScroll:true});
    });
    const readRows = values => values.flatMap(value => [[value.en,'en'],[value.zh,'zh']]);
    const panelText = [
      pause,resume,showPlatform,hidePlatform,textbook,...angles,...progress,...Object.values(mapCopy),...yearText,...yearNotes,...clues,...Object.values(claimCopy),
      ...sheets.flatMap(({name,record,hint}) => [name,record,hint]),
      ...claims.flatMap(({tab,claim,links,combined,limit}) => [tab,claim,...links,combined,limit])
    ];
    // Static controls and closed details are outside the shared visible-block pass.
    Lab.readAll(() => [
      ...readRows(panelText),
      ...[...document.querySelectorAll('a[data-zh],button[data-zh],label [data-zh],summary[data-zh],details p[data-zh],.map-north,.mojiaoshan,.year-ends span,#platform-label,.lp-credit a')]
        .flatMap(node => readRows([t(node.dataset.en ?? node.textContent,node.dataset.zh ?? node.textContent)]))
    ]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readRows(quiz.flatMap(({q,options,explain,answer}) => {
        const feedback = Lab.UI.wrong;
        return [q,...options,explain,t(feedback.en+options[answer].en,feedback.zh+options[answer].zh)];
      }).concat([Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])));

      const fill = (pair, numbers) => t(...[pair.en,pair.zh].map(line =>
        Object.entries(numbers).reduce((copy,[key,value]) => copy.replace(`{${key}}`,value),line)));
      Lab.registerPool(readRows([
        ...quiz.map((_,i) => fill(Lab.UI.q,{n:i+1,t:quiz.length})),
        ...Array.from({length:quiz.length+1},(_,score) => fill(Lab.UI.done,{s:score,t:quiz.length}))
      ]));
      // Collect the combined blocks produced by the live evidence panel.
      Lab.registerPool(readRows(claims.flatMap(claim => claim.links.map((link,i) =>
        t(`${clues[i].en} ${link.en}`, `${clues[i].zh} ${link.zh}`)))));
    }
  });
})();
