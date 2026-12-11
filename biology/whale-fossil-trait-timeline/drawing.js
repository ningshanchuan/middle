window.WhaleDrawing = (canvas, getScene, { comparison = false } = {}) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { refresh() {}, place() {} };

  const path = outline => new Path2D(outline);
  function pilotBody(tailLift = 0) {
    return path(`M73 153 C63 138 82 114 101 104 C135 80 184 93 213 94 C283 97 319 99 350 95 C376 91 390 61 445 58 C429 73 423 91 430 108 C481 119 519 146 565 161 C605 173 638 ${176 + tailLift * .4} 677 ${178 + tailLift * .8}
      C697 ${164 + tailLift * .9} 717 ${153 + tailLift} 758 ${157 + tailLift} C744 ${168 + tailLift} 726 ${179 + tailLift} 714 ${187 + tailLift} C729 ${191 + tailLift} 743 ${204 + tailLift} 749 ${218 + tailLift} C719 ${212 + tailLift} 694 ${200 + tailLift} 677 ${193 + tailLift * .8}
      C628 ${197 + tailLift * .4} 590 203 555 207 C487 213 411 218 350 206 C303 200 235 192 186 181 C157 175 144 165 112 169 C90 171 78 165 73 153 Z`);
  }
  const forms = {
    pilot: {
      body: pilotBody(),
      fin: path('M232 168 C278 174 324 213 344 240 C309 238 253 216 218 180 Q212 173 232 168Z'),
      pins: { pelvis: [560,190], hind: [570,214] },
      thrust: [688,186]
    },
    doru: {
      body: path('M74 153 C108 146 131 133 172 118 C202 101 228 95 259 95 C336 89 407 107 483 137 C556 169 609 172 667 169 C690 151 713 145 750 146 C741 159 731 170 714 180 C733 182 740 193 750 205 C721 204 690 195 666 185 C608 195 556 202 504 201 C400 200 347 195 284 189 C232 186 199 171 164 171 C128 169 99 168 75 162 Q66 159 74 153Z'),
      fin: path('M236 159 C266 172 305 197 329 221 C307 229 270 211 240 192 Q214 173 236 159 Z'),
      skull: path('M76 156 C116 149 157 125 184 124 C196 115 207 116 219 124 L230 136 218 149 199 155 193 168 C169 177 133 168 96 165 Z'),
      jaw: path('M78 159 Q135 167 171 151 L201 148 Q181 173 156 173 Z'),
      spine: [215, 126, 665, 180], ribSize: 65,
      pins: { ear: [207,142], pelvis: [513,178], hind: [538,197] },
      thrust: [690,180]
    },
    basi: {
      body: path('M72 154 C114 144 143 121 180 113 C235 94 292 108 333 118 C424 145 478 159 546 153 C606 148 630 156 686 153 C713 140 733 137 767 137 C755 149 743 156 727 164 C744 169 756 177 764 189 C736 185 708 176 686 167 C631 177 601 183 548 181 C453 178 405 181 333 170 C253 155 188 169 155 166 L80 167 Q67 165 72 154Z'),
      fin: path('M221 151 C250 161 285 183 301 207 C271 205 235 186 216 168 Q208 157 221 151Z'),
      skull: path('M73 157 C122 140 142 129 175 116 Q206 109 229 128 L226 142 204 154 179 164 133 165 80 167 Z'),
      jaw: path('M77 159 Q141 155 183 150 L203 147 Q181 172 145 173 Z'),
      spine: [216, 128, 690, 163], ribSize: 39,
      pins: { pelvis: [566,164], hind: [589,181] },
      thrust: [704,161]
    },
    maia: {
      body: path('M74 152 Q104 144 132 121 Q165 103 185 116 Q210 118 226 106 C293 86 365 89 445 117 C521 123 585 152 649 151 C690 151 722 145 751 137 C728 160 689 170 646 173 C568 177 515 159 455 162 C398 183 336 171 281 166 C235 170 192 154 148 164 L83 165 Q72 161 74 152Z'),
      fin: path('M214 142 Q246 149 252 182 Q257 202 279 211 L270 221 234 214 Q217 191 207 172 Q197 155 214 142Z'),
      leg: path('M431 136 Q463 128 476 152 Q483 167 459 186 Q457 194 483 210 L525 226 Q541 236 517 239 Q482 235 454 218 Q426 207 430 187 Q427 159 431 136Z'),
      skull: path('M75 155 C104 143 135 122 154 120 Q179 112 200 128 L198 142 170 153 158 166 83 165Z'),
      jaw: path('M80 160 Q126 158 155 146 L178 143 Q169 166 145 170 Z'),
      spine: [193, 129, 680, 163], ribSize: 48,
      pins: { pelvis: [441,139], hind: [484,219] },
      thrust: [504,218]
    },
    paki: {
      body: path('M74 155 Q98 145 119 140 Q139 110 167 114 L181 99 189 126 Q207 135 218 124 Q256 91 318 103 C376 113 412 95 472 112 C531 115 597 158 663 171 Q702 175 747 161 Q715 182 667 188 C598 185 539 151 486 151 Q472 151 460 171 Q406 167 371 172 Q317 185 271 165 Q238 173 215 153 Q182 166 137 169 L82 169 Q72 165 74 155Z'),
      fin: path('M225 150 Q245 147 249 163 L235 215 239 248 L251 252 247 260 228 260 217 246 216 200Z'),
      leg: path('M446 130 Q480 125 483 148 Q471 175 459 190 L477 224 470 251 485 254 486 260 459 261 450 241 453 227 429 192 Q420 165 446 130Z'),
      skull: path('M135 131 Q155 111 168 118 Q184 112 200 128 L197 141 182 148 180 157 157 162 143 155 145 144Z'),
      pins: { ear: [175,145] }
    }
  };
  const pinOffsets = { ear: [-24, -47], pelvis: [0, -47], hind: [32, 38] };
  const particles = Array.from({ length: 58 }, (_, i) => ({
    x: ((i * 157 + 61) % 997) / 997, y: ((i * 121 + 29) % 983) / 983,
    size: 0.6 + (i % 5) * 0.37
  }));
  let width = 1;
  let height = 1;
  let ratio = 1;
  let scale = 1;
  let ox = 0;
  let oy = 0;
  let surface;
  let glow;
  let sunlight;
  let frame = 0;
  let visible = true;
  let lastFrame = 0;
  let elapsed = 0;
  let overlay = getScene().overlay || 0;

  function layout() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    scale = Math.min(Math.max(1, width - 8) / 775, height / 265);
    ox = (width - 825 * scale) / 2;
    const stageOffset = width < 600 ? 30 : 19;
    oy = (height - 320 * scale) / 2 + stageOffset;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    surface = ctx.createLinearGradient(0, 0, width * .34, height);
    surface.addColorStop(0, '#155166');
    surface.addColorStop(.44, '#0d3948');
    surface.addColorStop(1, '#081e2b');
    glow = ctx.createRadialGradient(width * .3, 0, 8, width * .38, 0, width * .8);
    glow.addColorStop(0, '#72e2ca4a');
    glow.addColorStop(1, '#223a4700');
    sunlight = ctx.createLinearGradient(0, 0, 0, height * .92);
    sunlight.addColorStop(0, '#b9fff82d');
    sunlight.addColorStop(1, '#b9fff800');
    place();
    refresh();
  }

  function place() {
    const { id, pins } = getScene();
    const form = forms[id];
    for (const node of pins || []) {
      const point = form?.pins[node.dataset.trait];
      if (!point) continue;
      const offset = pinOffsets[node.dataset.trait];
      const x = ox + point[0] * scale + (width < 600 ? offset[0] * .55 : offset[0]);
      const y = oy + point[1] * scale + offset[1];
      const half = node.offsetWidth / 2 + 5;
      node.style.left = `${Math.round(Math.min(width - half, Math.max(half, x)))}px`;
      node.style.top = `${Math.round(Math.min(height - node.offsetHeight / 2 - 5, y))}px`;
    }
  }

  function water(t) {
    ctx.fillStyle = surface;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 7; i++) {
      const x = width * (i * .17 - .28) + Math.sin(t * .24 + i) * 18;
      ctx.fillStyle = sunlight;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + width * .08, 0);
      ctx.lineTo(x + width * .54, height * .87);
      ctx.lineTo(x + width * .44, height * .87);
      ctx.fill();
    }
    ctx.lineWidth = 1;
    for (let j = 0; j < 6; j++) {
      ctx.beginPath();
      for (let x = 0; x <= width + 14; x += 14) {
        const y = height * (.78 + j * .043) + Math.sin(x * .011 - j * .44 + t * .22) * (10 + j);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#9ddbd518';
      ctx.stroke();
    }
    for (const p of particles) {
      const x = ((p.x * width + t * (2 + p.size)) % width);
      const y = p.y * height + Math.sin(t * .35 + p.x * 20) * 10;
      ctx.fillStyle = p.size > 1.6 ? '#b5e7d950' : '#b5e7d92f';
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function line(points, color, weight) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function shell(form, kind) {
    const ghost = kind === 'ghost';
    const wash = ctx.createLinearGradient(0, 88, 0, 230);
    const living = kind === 'living';
    wash.addColorStop(0, ghost || living ? '#74f2d66d' : '#80c2ad40');
    wash.addColorStop(.45, ghost || living ? '#51bdc84d' : '#a4d7bc24');
    wash.addColorStop(1, ghost || living ? '#28868e32' : '#538e8215');
    ctx.fillStyle = wash;
    ctx.strokeStyle = ghost || living ? '#c4fff3' : '#cce5cb71';
    ctx.lineWidth = ghost || living ? 2.3 : 1.5;
    if (ghost) ctx.setLineDash([6,5]);
    for (const part of [form.body, form.fin, form.leg]) {
      if (!part) continue;
      ctx.fill(part);
      ctx.stroke(part);
    }
    ctx.setLineDash([]);
  }

  function drawSkeleton(form, id) {
    const gold = '#ffe3aa';
    const lightBone = '#f3c98cdd';
    const shadedBone = '#b67d52';
    if (form.spine) {
      const [x0,y0,x1,y1] = form.spine;
      const count = id === 'basi' ? 35 : 29;
      for (let i = 0; i < count; i++) {
        const f = i / (count - 1);
        const x = x0 + (x1 - x0) * f;
        const y = y0 + (y1 - y0) * f + Math.sin(f * 2.7) * 8;
        ctx.fillStyle = i % 3 ? lightBone : gold;
        ctx.beginPath();
        ctx.ellipse(x, y, 4.4 - f * 1.3, 3.8 - f * 1.8, .09, 0, Math.PI * 2);
        ctx.fill();
        line([[x - 2, y],[x + 1, y - 6 + f * 3]], lightBone, 1.7);
        if (i > 0 && i < 11) {
          const rib = Math.sin(i / 14 * Math.PI) * form.ribSize;
          ctx.beginPath();
          ctx.moveTo(x, y + 2);
          ctx.bezierCurveTo(x + 9, y + rib * .35, x + 33, y + rib * .83, x + 16, y + rib);
          ctx.strokeStyle = i % 2 ? lightBone : gold;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
      }
    }
    if (form.skull) {
      const texture = ctx.createLinearGradient(98, 120, 179, 181);
      texture.addColorStop(0, '#962f24');
      texture.addColorStop(.27, '#e8b279');
      texture.addColorStop(.61, '#fae0a4');
      texture.addColorStop(1, '#be8758');
      ctx.fillStyle = texture;
      ctx.fill(form.skull);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = gold;
      ctx.stroke(form.skull);
      if (form.jaw) {
        ctx.fillStyle = lightBone;
        ctx.fill(form.jaw);
        for (let i = 0; i < 9; i++) {
          const x = 99 + i * 8;
          const y = 155 - i * .45;
          line([[x - 2, y], [x, y + 5], [x + 2, y - 1]], '#784a35', 1.4);
        }
      }
      ctx.beginPath();
      ctx.ellipse(id === 'paki' ? 182 : 183, id === 'paki' ? 133 : 137, 8, 5, -.35, 0, 2 * Math.PI);
      ctx.fillStyle = shadedBone;
      ctx.fill();
    }
    if (id === 'doru' || id === 'basi') {
      const x = id === 'doru' ? 241 : 220;
      line([[x - 13, 151],[x,165],[x + 24,183],[x + 50,203]], lightBone, 4);
      line([[x,165],[x + 19,186],[x + 58,206]], gold, 2);
      line([[x + 24,184],[x + 34,202],[x + 53,212]], lightBone, 1.7);
    }
    const { ear, pelvis, hind } = form.pins;
    if (ear) {
      ctx.beginPath();
      ctx.ellipse(...ear, 6.2, 4, -.45, 0, 2 * Math.PI);
      ctx.fillStyle = gold;
      ctx.fill();
    }
    if (pelvis) {
      const [x,y] = pelvis;
      const span = id === 'maia' ? 24 : 13;
      line([[x - span,y + 3],[x - 6,y - 3],[x + 8,y],[x + span,y + 2]], gold, id === 'maia' ? 6 : 3.5);
    }
    if (hind && id !== 'pilot') {
      const [x,y] = hind;
      const upper = id === 'maia' ? [[441,140],[472,156],[451,186],[467,210]] : [[pelvis[0] + 5,pelvis[1] + 2],[x - 11,y - 8],[x - 3,y - 3]];
      line(upper.concat([[x,y],[x + 8,y + 2]]), lightBone, id === 'maia' ? 5 : 2.7);
      line([[x - 4,y - 1],[x + 18,y + 4]], gold, id === 'maia' ? 2.7 : 1.6);
    }
  }

  function arrowTip(x, y, direction, color) {
    line([[x - 6,y - direction * 8],[x,y],[x + 6,y - direction * 8]], color, 3);
  }

  function motionArrow(form, id, t) {
    if (!form.thrust) return;
    const [x,y] = form.thrust;
    const pivot = x + (id === 'maia' ? 55 : 66);
    const offset = Math.sin(t * 2.5) * 7;
    const color = '#c9fff6';
    if (id !== 'pilot') ctx.setLineDash([5, 5]);
    line([[pivot,y - 25 + offset],[pivot,y + 25 + offset]], color, 3);
    ctx.setLineDash([]);
    arrowTip(pivot, y - 25 + offset, -1, color);
    arrowTip(pivot, y + 25 + offset, 1, color);
  }

  function focusRing(x, y, radius, absent = false) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = absent ? '#c9fff6' : '#ffe3aa';
    ctx.lineWidth = 2;
    if (absent) ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawComparison({ id, selected, status }) {
    water(0);
    const form = forms[id];
    const point = form?.pins[selected];
    if (!point || status === 'gap' || status === 'unlisted') {
      line([[width / 2 - 17, height / 2], [width / 2 + 17, height / 2]], '#c9e2dc', 2);
      return;
    }
    const zoom = Math.min(width / 245, height / 117);
    ctx.save();
    ctx.translate(width / 2 - point[0] * zoom, height / 2 - point[1] * zoom);
    ctx.scale(zoom, zoom);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    shell(form, id === 'pilot' ? 'living' : 'specimen');
    drawSkeleton(form, id);
    ctx.restore();
    focusRing(width / 2, height / 2, selected === 'hind' && id === 'maia' ? 26 : 18, status === 'absent');
  }

  function draw(now) {
    frame = 0;
    if (!surface) return;
    const scene = getScene();
    if (comparison) {
      drawComparison(scene);
      return;
    }
    const { id, infer, animated, pins } = scene;
    const running = visible && animated && !document.hidden;
    const step = running && lastFrame ? Math.max(0, Math.min(48, now - lastFrame)) : 0;
    lastFrame = running ? now : 0;
    elapsed += step / 1000;
    overlay = animated ? overlay + (scene.overlay - overlay) * (1 - Math.exp(-step / 55)) : scene.overlay;
    if (Math.abs(overlay - scene.overlay) < .005) overlay = scene.overlay;
    const t = elapsed;
    water(t);
    ctx.save();
    ctx.translate(ox,oy);
    ctx.scale(scale,scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const swimmingPilot = overlay > 0 || id === 'pilot'
      ? { ...forms.pilot, body: pilotBody(Math.sin(t * 2.5) * 17) }
      : forms.pilot;
    if (overlay > 0 && id !== 'pilot') {
      ctx.save();
      ctx.globalAlpha = overlay;
      ctx.translate(0, Math.sin(t * 1.65) * 8 - 7);
      ctx.translate(115,138);
      ctx.rotate(Math.sin(t * 1.2) * .026);
      ctx.translate(-115,-138);
      shell(swimmingPilot,'ghost');
      ctx.restore();
    }
    const form = forms[id];
    if (form) {
      ctx.save();
      shell(id === 'pilot' ? swimmingPilot : form, id === 'pilot' ? 'living' : 'specimen');
      drawSkeleton(form,id);
      if (infer) motionArrow(form,id,t);
      for (const node of pins) {
        const trait = node.dataset.trait;
        const point = form.pins[trait];
        const x = (parseFloat(node.style.left) - ox) / scale;
        const y = (parseFloat(node.style.top) - oy) / scale;
        if (!point || !Number.isFinite(x + y)) continue;
        line([point, [x,y]], '#fff0bbcb', 1.4);
        ctx.beginPath();
        ctx.arc(point[0], point[1], 6, 0, Math.PI * 2);
        ctx.fillStyle = '#ffe9af';
        ctx.fill();
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = '#66411f';
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    if (running) frame = requestAnimationFrame(draw);
  }

  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    draw(performance.now());
  }
  new ResizeObserver(layout).observe(canvas);
  if (!comparison) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(canvas);
    document.addEventListener('visibilitychange', refresh);
  }
  layout();
  return { refresh, place };
};
