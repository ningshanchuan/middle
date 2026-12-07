/* The two cameras see the same simulated world and read from the same replay. */
window.PaperField = (() => {
  const { rad, clamp } = PaperFlight;
  const TAU = 2 * Math.PI;
  const night = () => document.documentElement.dataset.theme ?
    document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const labelFont = () => Lab.lang === 'zh'
    ? '700 14px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",system-ui,sans-serif'
    : '700 14px system-ui,sans-serif';

  function line(ctx, coords, color, width = 1, dash = []) {
    ctx.beginPath();
    coords.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function fill(ctx, coords, color, edge) {
    ctx.beginPath();
    coords.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  function dot(ctx, [x, y], radius, color, outline) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  function create(canvas, words) {
    const ctx = canvas.getContext('2d');
    const backdrop = document.createElement('canvas');
    const bg = backdrop.getContext('2d');
    let width, height, ratio, theme, camera, scale, origin, ground, horizon;
    let palette, project, view;

    function layout(nextView, nextScale) {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.round(rect.width));
      const nextHeight = Math.max(1, Math.round(rect.height));
      const nextRatio = Math.min(devicePixelRatio || 1, 2);
      const nextTheme = night();
      if (width === nextWidth && height === nextHeight && ratio === nextRatio &&
          theme === nextTheme && view === nextView && scale === nextScale && camera === Lab.lang) return;
      width = nextWidth;
      height = nextHeight;
      ratio = nextRatio;
      theme = nextTheme;
      view = nextView;
      scale = nextScale;
      camera = Lab.lang;
      canvas.width = backdrop.width = width * ratio;
      canvas.height = backdrop.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      bg.setTransform(ratio, 0, 0, ratio, 0, 0);
      origin = view ? Math.max(28, width * .13) : 37;
      ground = height * (view ? .81 : .75);
      horizon = height * .49;
      const sx = (width - origin - 21) / scale.x;
      const sy = (ground - (view ? 56 + height * .21 : 56)) / scale.h;
      const lateral = Math.min(23, sx * .75);
      project = ({ x, h, z = 0 }) => view ?
        [origin + x * sx - z * lateral, ground - x * (height * .21 / scale.x) - h * sy + z * lateral * .63] :
        [origin + x * sx, ground - h * sy];
      palette = theme ? {
        sky: '#101c35', glow: '#766168', hillFar: '#46586b', hillNear: '#2d474f', turf: '#1a3b3b',
        runway: '#326057', grid: '#658d7d', sun: '#eecb9a', ink: '#f8e9cf', trace: '#ffc098', old: '#8bd3ff',
        marker: '#ffc098', cloud: '#ccd7d1', lift: '#ffc480', drag: '#8de5db', weight: '#faf3e4'
      } : {
        sky: '#9fc7cb', glow: '#ffe4b7', hillFar: '#9caeaa', hillNear: '#678f85', turf: '#365f55',
        runway: '#375f58', grid: '#a6c1b0', sun: '#fff0bd', ink: '#193e40', trace: '#a52e16', old: '#1d5692',
        marker: '#fff2cf', cloud: '#fff6e2', lift: '#a63719', drag: '#085d58', weight: '#1b3344'
      };
      scenery();
    }

    function scenery() {
      const sky = bg.createLinearGradient(0, 0, 0, ground);
      sky.addColorStop(0, palette.sky);
      sky.addColorStop(1, palette.glow);
      bg.fillStyle = sky;
      bg.fillRect(0, 0, width, height);
      const sun = [width * .75, height * .38];
      const sunRadius = Math.min(width * .14, height * .15);
      const halo = bg.createRadialGradient(...sun, 0, ...sun, sunRadius * 2.35);
      halo.addColorStop(0, palette.sun + 'd0');
      halo.addColorStop(.53, palette.sun + '49');
      halo.addColorStop(1, palette.sun + '00');
      bg.fillStyle = halo;
      bg.fillRect(0, 0, width, height);
      dot(bg, sun, sunRadius, palette.sun);
      bg.globalAlpha = .45;
      for (const [x, y, f] of [[.18,.26,1],[.53,.37,.71],[.87,.44,.56]]) {
        bg.save();
        bg.translate(x * width, y * height);
        bg.scale(f, f);
        bg.fillStyle = palette.cloud;
        bg.beginPath();
        bg.ellipse(0, 0, 29, 5, 0, 0, TAU);
        bg.ellipse(6, -2, 18, 8, 0, 0, TAU);
        bg.ellipse(-11, -1, 17, 6, 0, 0, TAU);
        bg.fill();
        bg.restore();
      }
      bg.globalAlpha = 1;
      for (const [color, wave, drift] of [[palette.hillFar, .074, 0], [palette.hillNear, .039, .35]]) {
        const ridge = [];
        for (let i = 0; i <= 100; i++) {
          const f = i / 100;
          ridge.push([f * width, horizon + height * (drift * .36 + wave * Math.sin(f * 11 + drift * 12) + .027 * Math.cos(f * 22))]);
        }
        fill(bg, [...ridge, [width, height], [0, height]], color);
      }
      if (view) {
        const end = scale.x + 2;
        const onGround = (x, z) => project({x, z, h:0});
        fill(bg, [[0,horizon + height*.13],[width,horizon + height*.13],[width,height],[0,height]], palette.turf);
        fill(bg, [onGround(-2,-1.2), onGround(end,-1.2), onGround(end,1.2), onGround(-2,1.2)], palette.runway);
        for (const z of [-1.2, 0, 1.2]) line(bg, [onGround(-2,z), onGround(end,z)], palette.grid, 1, z ? [] : [6, 8]);
        line(bg, [onGround(0,-1.2),onGround(0,1.2)], palette.marker, 2);
      } else {
        const foreground = bg.createLinearGradient(0, ground, 0, height);
        foreground.addColorStop(0, palette.turf);
        foreground.addColorStop(1, theme ? '#142b32' : '#244744');
        bg.fillStyle = foreground;
        bg.fillRect(0, ground, width, height - ground);
        bg.fillStyle = palette.runway;
        bg.fillRect(0, ground, width, 9);
        const interval = Math.max(2, Math.ceil(scale.x * 46 / (width - origin - 21) / 2) * 2);
        for (let x = 0; x <= scale.x; x += interval) {
          const [px] = project({ x, h:0 });
          line(bg, [[px,ground + 8],[px,ground - 6]], palette.grid);
          bg.font = labelFont();
          bg.textAlign = 'center';
          bg.fillStyle = palette.marker;
          bg.fillText(x + words.unit(), px, ground + 27);
        }
        line(bg, [[origin,ground],[origin,ground - 43]], palette.marker, 2);
        fill(bg, [[origin,ground - 44],[origin + 16,ground - 40],[origin,ground - 34]], palette.trace);
      }
    }

    function drawPlane(p, run) {
      const { span, sweep } = run.design;
      const angle = p.pitch, roll = p.roll;
      const wingWidth = .57 * span * Math.sqrt(run.settings.area);
      const tip = -.43 * sweep;
      const dihedral = Math.tan(rad(run.settings.dihedral));
      const anchor = project(p);
      const side = Math.min(1.18, 12 / scale.x) * (width < 470 ? 2.3 : 1.9);
      const screenSize = width < 470 ? 52 : 72;
      const model = ([x, z, h]) => {
        const lateral = z * Math.cos(roll) - h * Math.sin(roll);
        const vertical = z * Math.sin(roll) + h * Math.cos(roll);
        const mapped = project({ x: p.x + x * Math.cos(angle) - vertical * Math.sin(angle),
          h: p.h + x * Math.sin(angle) + vertical * Math.cos(angle), z: p.z + lateral });
        if (view) return mapped.map((value, i) => anchor[i] + (value - anchor[i]) * side);
        // A slight oblique offset keeps both folded surfaces visible in the side camera.
        return [anchor[0] + (x * Math.cos(angle) - vertical * Math.sin(angle) - lateral * .25) * screenSize,
          anchor[1] - (x * Math.sin(angle) + vertical * Math.cos(angle) + lateral * .59) * screenSize];
      };
      const nose = [.5, 0, 0], tail = [-.5, 0, -.04], spine = [-.42, 0, .13];
      const noseEdge = run.settings.design === 1 ? .09 : 0;
      const noseFar = [.5, -noseEdge, 0], noseNear = [.5, noseEdge, 0];
      const trim = Math.tan(rad(run.settings.trim)) * .4;
      const far = [tip, -wingWidth, dihedral * wingWidth - .017 + trim];
      const near = [tip, wingWidth, dihedral * wingWidth - .017 + trim];
      const edge = theme ? '#3e2330' : '#662b26';
      const shadow = project({ x:p.x, z:p.z, h:0 });
      ctx.save();
      ctx.globalAlpha = .27;
      ctx.fillStyle = '#142d2a';
      ctx.beginPath();
      ctx.ellipse(shadow[0], shadow[1] + 2, 13, 3.1, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      fill(ctx, [nose, noseFar, far, spine, tail].map(model), '#f8aa79', edge);
      fill(ctx, [nose, spine, near, tail, noseNear].map(model), '#d84e2d', edge);
      fill(ctx, [nose, spine, tail].map(model), '#ffe0af', edge);
      for (let i = 0; i < run.settings.clips; i++) {
        dot(ctx, model([.32 - i * .13,0,.04]), 2.8, '#e5efee', edge);
      }
    }

    function arrow(anchor, dx, dy, magnitude, color) {
      const length = clamp(magnitude, 0, 53);
      const d = Math.hypot(dx, dy) || 1;
      if (length < 7) return;
      const ux = dx / d, uy = dy / d;
      const ax = anchor[0] + ux * 8, ay = anchor[1] + uy * 8;
      const bx = ax + length * ux, by = ay + length * uy;
      const head = [[bx,by],[bx - ux*8 - uy*4,by - uy*8 + ux*4],[bx - ux*8 + uy*4,by - uy*8 - ux*4]];
      line(ctx, [[ax,ay],[bx,by]], theme ? '#152833' : '#fff5dd', 5);
      line(ctx, [[ax,ay],[bx,by]], color, 2.4);
      fill(ctx, head, color);
    }

    function draw(run, visible, previous, nextView, forceArrows, preview, landingZone = true) {
      visible = Math.max(0, Math.min(run.points.length - 1, Math.round(visible) || 0));
      const maxX = Math.max(run.end.x, previous?.end.x || 0);
      const maxH = Math.max(run.peak, previous?.peak || 0);
      const x = Math.max(10, Math.ceil((maxX + .7) / 2) * 2);
      const h = Math.max(2.7, Math.ceil(maxH * 2 + .4) / 2);
      // Stable scale identity allows the background to stay cached between animation frames.
      const nextScale = scale?.x === x && scale?.h === h ? scale : { x, h };
      layout(nextView, nextScale);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(backdrop, 0, 0, width, height);
      if (landingZone) {
        const target = (x, z = 0) => project({ x, z, h:0 });
        if (view) {
          fill(ctx, [target(7,-1.2), target(8,-1.2), target(8,1.2), target(7,1.2)], palette.marker);
          for (const x of [7.2, 7.5, 7.8]) line(ctx, [target(x,-1.15), target(x,1.15)], palette.runway);
        } else {
          const [start] = target(7), [end] = target(8);
          ctx.fillStyle = palette.marker;
          ctx.fillRect(start, ground - 3, end - start, 7);
          for (const x of [7.2, 7.5, 7.8]) {
            const [px] = target(x);
            line(ctx, [[px - 2,ground + 3],[px + 2,ground - 2]], palette.runway);
          }
        }
      }
      const p = run.points[visible];
      const path = (result, finish) => {
        const knots = [];
        for (let i = 0; i < finish; i += 3) knots.push(project(result.points[i]));
        knots.push(project(result.points[finish]));
        return knots;
      };
      const underlay = theme ? '#202a38' : '#fff5dd';
      if (previous) {
        const comparison = path(previous, previous.points.length - 1);
        line(ctx, comparison, underlay, 4, [7, 5]);
        line(ctx, comparison, palette.old, 2, [7, 5]);
        dot(ctx, comparison.at(-1), 3.2, palette.old, underlay);
      }
      const trailEnd = preview ? run.points.length - 1 : visible;
      if (trailEnd) {
        const knots = path(run, trailEnd);
        line(ctx, knots, underlay, 5);
        line(ctx, knots, palette.trace, 2.7);
        if (preview) dot(ctx, knots.at(-1), 4, palette.trace, underlay);
      }
      if (preview) {
        const angle = rad(run.settings.angle), start = project(p);
        const end = project({ x:p.x + Math.cos(angle), h:p.h + Math.sin(angle), z:p.z });
        const dx = end[0] - start[0], dy = end[1] - start[1];
        const length = Math.hypot(dx,dy);
        for (let i = 0; i < 5; i++) {
          const offset = 23 + i * run.settings.speed * 1.8;
          dot(ctx, [start[0] + offset * dx / length, start[1] + offset * dy / length], 2.3 - i * .25, palette.trace);
        }
      }
      drawPlane(p, run);
      if (forceArrows && !preview && visible < run.points.length - 1) {
        const at = project(p);
        const projectedArrow = (angle, force, color) => {
          const end = project({ x:p.x + Math.cos(angle), h:p.h + Math.sin(angle), z:p.z });
          arrow(at, end[0] - at[0], end[1] - at[1], 35 * Math.abs(force) / p.weight, color);
        };
        projectedArrow(p.flow + Math.PI, p.drag, palette.drag);
        projectedArrow(p.flow + (p.lift >= 0 ? 1 : -1) * Math.PI / 2, p.lift, palette.lift);
        arrow(at, 0, 1, 35, palette.weight);
      }
      if (visible === run.points.length - 1) dot(ctx, project(p), 4.1, palette.trace, palette.marker);
    }
    return { draw };
  }

  function chart(canvas, rows, groups, words) {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width)), height = Math.max(1, Math.round(rect.height));
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const ctx = canvas.getContext('2d');
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const css = getComputedStyle(canvas);
    const ink = css.getPropertyValue('--field-ink').trim();
    const teal = css.getPropertyValue('--paper-line').trim();
    const orange = css.getPropertyValue('--field-accent').trim();
    const left = 43, right = width - 21, bottom = height - 28, top = 33;
    ctx.font = labelFont();
    ctx.fillStyle = ink;
    ctx.fillText(words.y, 7, 16);
    line(ctx, [[left,top],[left,bottom],[right,bottom]], teal);
    if (!rows.length) {
      const middle = (left + right) / 2;
      const center = (top + bottom) / 2;
      ctx.globalAlpha = .5;
      for (const offset of [0, 17, 34]) line(ctx, [[left + 1,center - 34 + offset],[right,center - 34 + offset]], teal, 1, [2, 5]);
      ctx.globalAlpha = 1;
      fill(ctx, [[middle-18,center-19],[middle+21,center-33],[middle+11,center-6],[middle+1,center-16],[middle-5,center-11],[middle-5,center-17]], orange);
      ctx.textAlign = 'center';
      ctx.fillText(words.empty, (left + right) / 2, center + 24, right - left - 8);
      return;
    }
    const minSetting = groups[0].setting, maxSetting = groups.at(-1).setting;
    const maxDistance = words.maxDistance ?? Math.max(1, Math.ceil(Math.max(...rows.map(r => r.distance))));
    const px = v => left + 8 + (maxSetting === minSetting ? .5 : (v - minSetting) / (maxSetting - minSetting)) * (right - left - 16);
    const py = v => bottom - v / maxDistance * (bottom - top);
    for (let i = 0; i <= 2; i++) {
      const val = maxDistance / 2 * i;
      const y = py(val);
      ctx.globalAlpha = .24;
      line(ctx, [[left,y],[right,y]], teal);
      ctx.globalAlpha = 1;
      ctx.textAlign = 'right';
      ctx.fillText(String(val), left - 7, y + 4);
    }
    rows.forEach(r => dot(ctx, [px(r.setting),py(r.distance)], 3.4, teal));
    const means = groups.map(g => [px(g.setting),py(g.distance)]);
    if (means.length > 1) line(ctx, means, orange, 1.7);
    means.forEach(([x,y]) => fill(ctx, [[x,y-5],[x+5,y],[x,y+5],[x-5,y]], orange, ink));
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    let rightEdge = 0;
    groups.forEach((g, i) => {
      const x = px(g.setting);
      const label = g.setting.toString();
      const half = ctx.measureText(label).width / 2;
      if (x - half < rightEdge && i !== 0) return;
      ctx.fillText(label, x, height - 7);
      rightEdge = x + half + 8;
    });
  }
  return { create, chart };
})();
