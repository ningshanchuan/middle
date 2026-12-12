window.ThreeBodyFlat = (() => {
  'use strict';

  function create(canvas, colors, maxTrail, canvasSize, invalidate) {
    const ctx = canvas.getContext('2d');
    const background = document.createElement('canvas'), sky = background.getContext('2d');
    const sprites = colors.map(color => {
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = 48;
      const g = sprite.getContext('2d'), glow = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      glow.addColorStop(0, '#fff');
      glow.addColorStop(0.23, color);
      glow.addColorStop(0.31, color + '8a');
      glow.addColorStop(0.52, color + '26');
      glow.addColorStop(1, color + '00');
      g.fillStyle = glow;
      g.fillRect(0, 0, 48, 48);
      return sprite;
    });
    const pads = Array.from({length:6},()=>{
      const pad = document.createElement('span');
      pad.className = 'orbit-pad'; pad.hidden = true;
      canvas.after(pad);
      return pad;
    });
    let zoom = 1;
    let size = null;
    new ResizeObserver(() => { size = canvasSize(canvas, ctx); invalidate(); }).observe(canvas);
    const pointers = new Map();
    const squeeze = () => {
      const [a, b] = pointers.values();
      return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    };
    const changeZoom = ratio => { zoom = Math.max(0.32, Math.min(6, zoom * ratio)); invalidate(); };
    canvas.addEventListener('wheel', e => { if (!e.shiftKey && !e.ctrlKey) return; e.preventDefault(); changeZoom(Math.exp(-e.deltaY * 0.001)); }, { passive: false });
    canvas.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') return;
      pointers.set(e.pointerId, e);
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.size === 2 ? squeeze() : 0;
      pointers.set(e.pointerId, e);
      if (prev > 2) changeZoom(squeeze() / prev);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      canvas.addEventListener(type, e => pointers.delete(e.pointerId));
    }

    function transform() {
      const [w, h] = size ?? [1, 1];
      return { x: w * 0.5, y: h * 0.49, scale: Math.min(w, h * 1.64) * 0.282 * zoom };
    }

    function project([x, y]) {
      const p = transform();
      return [p.x + x * p.scale, p.y - y * p.scale];
    }

    function starfield(w, h) {
      if (background.width === w && background.height === h) return;
      background.width = w; background.height = h;
      let seed = 73219;
      const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
      for (const [cx,cy,color] of [[0.2,0.3,'#6d5feb'],[0.75,0.72,'#0bb6d8'],[0.86,0.2,'#ba62be']]) {
        const a = w*cx,b = h*cy,r = w*0.5;
        const haze = sky.createRadialGradient(a,b,0,a,b,r);
        haze.addColorStop(0,color+'24'); haze.addColorStop(1,color+'00');
        sky.fillStyle = haze; sky.fillRect(0,0,w,h);
      }
      for (let i = 0; i < Math.max(200,w*h/1150); i++) {
        const x = random() * w, y = random() * h, brightness = random();
        sky.fillStyle = brightness > 0.92 ? '#f5ecce' : '#879fd1';
        sky.globalAlpha = 0.23 + brightness * 0.46;
        sky.fillRect(x, y, brightness > 0.92 ? 1.55 : 1, brightness > 0.92 ? 1.55 : 1);
      }
    }

    function draw(data) {
      if (!size) return;
      const [w, h] = size, p = transform();
      const x = value => p.x + value * p.scale, y = value => p.y - value * p.scale;
      const at = (point, start) => start ? ctx.moveTo(x(point[0]), y(point[1])) : ctx.lineTo(x(point[0]), y(point[1]));
      if (navigator.maxTouchPoints) pads.forEach((pad,i)=>{
        const point = i<3 ? (data.active[i] && data.points[i]) : data.handles?.[i-3].tip;
        pad.hidden = !point;
        if (point) {
          const [px,py] = project(point);
          pad.style.transform = 'translate('+(px-22)+'px,'+(py-22)+'px)';
        }
      });
      ctx.clearRect(0, 0, w, h);
      starfield(w, h);
      ctx.drawImage(background, 0, 0);
      if (data.reference && data.trailCount) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#a7b6e444';
        ctx.beginPath();
        data.reference[0].forEach((point, i) => at([point[0] / data.span, point[1] / data.span], i === 0));
        ctx.stroke();
      }
      if (data.node !== undefined) {
        const u = Math.cos(data.node) * 1.52, v = Math.sin(data.node) * 1.52;
        ctx.strokeStyle = '#ffd8899c';
        ctx.lineWidth = 1;
        ctx.beginPath(); at([-u, -v], true); at([u, v]); ctx.stroke();
      }
      const drawTrails = (histories, bodies, faded) => histories.forEach(({ head, count, values }, body) => {
        const length = Math.min(count, data.trailCount);
        const age = faded ? 0 : data.trailAges[body];
        if (!length || age >= data.trailCount) return;
        ctx.strokeStyle = ctx.shadowColor = colors[body];
        ctx.lineWidth = faded ? 1 : 2.6;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 0;
        const bands = 18;
        for (let band = 0; band < bands; band++) {
          const first = Math.floor(band * length / bands), last = Math.floor((band + 1) * length / bands);
          if (last === first) continue;
          const remaining = Math.max(0, 1 - (length - (first + last) / 2 + data.trailPhase + age) / Math.max(1, data.trailCount - 1));
          ctx.globalAlpha = (faded ? 0.3 : 0.98) * remaining ** 1.5;
          ctx.beginPath();
          for (let i = first; i <= last; i++) {
            if (i === length) { if (faded || data.active[body]) at(bodies[body]); break; }
            const k = ((head - length + i + maxTrail) % maxTrail) * 3;
            const px = x(values[k] / data.span), py = y(values[k + 1] / data.span);
            if (i === first) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          if (!faded && data.glow) {
            ctx.globalAlpha *= 0.22*data.glow;
            ctx.lineWidth = 8; ctx.stroke(); ctx.lineWidth = 2.6;
          }
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      });
      drawTrails(data.trails, data.points, false);
      if (data.ghost) drawTrails(data.comparisonTrails, data.ghost, true);

      if (data.edge) {
        ctx.strokeStyle = '#b3c7ed70';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        at(data.points[0], true);
        if (data.edge === 'triangle' || data.landmark) at(data.points[1]);
        at(data.landmark || data.points[2]);
        if (data.edge === 'triangle' || data.landmark) ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (data.landmark) {
        const [cx, cy] = project(data.landmark);
        ctx.strokeStyle = ctx.fillStyle = '#d2dff7';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 2 * Math.PI); ctx.stroke();
        ctx.font = '800 14px Nunito, sans-serif';
        ctx.fillText(data.landmarkName, cx + 8, cy + 15);
      }
      const drawBodies = (bodies, faded) => bodies.forEach(([u, v], i) => {
        if (!data.active[i]) return;
        const cx = x(u), cy = y(v), physical = data.physicalRadii?.[i] * p.scale;
        const glow = data.physicalRadii ? physical + 8 : (faded ? 14 : 21+data.glow*31) * data.radii[i];
        if (cx < -glow || cy < -glow || cx > w + glow || cy > h + glow) return;
        ctx.globalAlpha = faded ? 0.42 : 1;
        ctx.drawImage(sprites[i], cx - glow, cy - glow, 2 * glow, 2 * glow);
        if (!faded && !data.physicalRadii) {
          ctx.fillStyle = '#fffcef';
          ctx.beginPath(); ctx.arc(cx,cy,4.5*data.radii[i],0,2*Math.PI); ctx.fill();
          ctx.font = '800 14px Nunito, sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.fillText(String(i+1),cx+13,cy-12);
        }
        if (physical > 0) {
          ctx.fillStyle = colors[i];
          ctx.beginPath(); ctx.arc(cx, cy, physical, 0, 2 * Math.PI); ctx.fill();
        }
        if (faded || data.selected === i) {
          ctx.strokeStyle = colors[i]; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(cx, cy, faded ? 8 : Math.max(14, (physical || 0) + 3), 0, 2 * Math.PI); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      });
      if (data.ghost) drawBodies(data.ghost, true);
      drawBodies(data.points, false);
      if (data.vector) {
        const [[a,b],[u,v]] = data.vector.map(project);
        const angle = Math.atan2(v-b,u-a);
        ctx.save(); ctx.translate(a,b); ctx.rotate(angle);
        const r = Math.max(14,Math.hypot(u-a,v-b));
        ctx.strokeStyle = '#fff7ac'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0,0,4,0,Math.PI*2);
        ctx.moveTo(0,0); ctx.lineTo(r,0);
        ctx.moveTo(r-7,-5); ctx.lineTo(r,0); ctx.lineTo(r-7,5); ctx.stroke();
        ctx.restore();
      }
      if (data.handles) data.handles.forEach(({ tip, atRest }, i) => {
        const [bx, by] = project(data.points[i]), [tx, ty] = project(tip);
        const a = Math.atan2(ty - by, tx - bx);
        ctx.strokeStyle = ctx.fillStyle = colors[i]; ctx.lineWidth = 1.3;
        ctx.setLineDash(atRest ? [2, 3] : []);
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.setLineDash([]);
        if (atRest) {
          ctx.beginPath(); ctx.arc(tx, ty, 3.5, 0, 2 * Math.PI); ctx.stroke();
          return;
        }
        ctx.beginPath(); ctx.moveTo(tx, ty);
        ctx.lineTo(tx - 8 * Math.cos(a - 0.45), ty - 8 * Math.sin(a - 0.45));
        ctx.lineTo(tx - 8 * Math.cos(a + 0.45), ty - 8 * Math.sin(a + 0.45));
        ctx.closePath(); ctx.fill();
      });
    }

    return {
      draw, project, zoom:changeZoom,
      home() { zoom = 1; invalidate(); },
      dragPlane(_point, event) {
        const { clientX, clientY } = event, { scale } = transform();
        return e => [(e.clientX - clientX) / scale, (clientY - e.clientY) / scale, 0];
      }
    };
  }

  return { create };
})();
