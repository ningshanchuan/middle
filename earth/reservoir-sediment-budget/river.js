(() => {
  'use strict';

  const width = 1000;
  const height = 375;
  const total = 24;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = v => Math.min(1, Math.max(0, v));
  const curve = (a, b, t) => {
    const x = clamp((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  const seed = i => {
    const n = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  function gradient(ctx, from, to, ...colors) {
    const fill = ctx.createLinearGradient(0, from, 0, to);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }
  function shape(ctx, data, color) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(data));
  }
  function stroke(ctx, path, color, weight = 1) {
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke(new Path2D(path));
  }
  function dot(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function landscape(ctx) {
    ctx.fillStyle = gradient(ctx, 0, height, '#163d39', '#639486', '#a4bb93');
    ctx.fillRect(0, 0, width, height);
    const haze = ctx.createRadialGradient(680, 123, 12, 680, 123, 440);
    haze.addColorStop(0, '#f5da975f');
    haze.addColorStop(1, '#f5da9700');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, width, height);
    shape(ctx, 'M0 153 98 86 135 82 163 59 205 95 235 82 280 121 331 96 373 115 412 94 460 126 502 119 565 154 637 128 710 148 839 171 1000 184 V275 H0Z', '#86a595');
    shape(ctx, 'M0 163 76 103 108 111 145 97 205 132 258 121 318 163 375 148 428 165 475 150 552 183 615 159 705 179 757 203 853 190 926 207 1000 199 V284 H0Z', '#578677');
    shape(ctx, 'M0 131 Q61 117 104 150 T194 166 Q221 147 256 156 T341 193 Q373 196 422 189 T508 199 Q559 222 603 205 T676 211 Q710 220 767 221 L798 260 H0Z', gradient(ctx, 120, 263, '#355e4e', '#2c5d51'));
    shape(ctx, 'M0 155 Q76 135 117 169 T212 179 Q259 160 298 199 T382 218 Q449 192 515 223 T631 226 Q704 225 783 250 V302 H0Z', '#17453d');
    for (let i = 0; i < 215; i++) {
      const x = seed(i + 30) * 780;
      const y = 148 + .126 * x + 7 * Math.sin(x * .029) + seed(i + 330) * 22;
      const s = 4 + seed(i + 660) * 12;
      const tree = `M${x} ${y - s} l${-.24 * s} ${.5 * s} h${.12 * s} l${-.21 * s} ${.4 * s} h${.28 * s} v${.21 * s} h${.12 * s} v${-.21 * s} h${.28 * s} l${-.21 * s} ${-.4 * s} h${.12 * s}Z`;
      shape(ctx, tree, ['#1b4a3e', '#396952', '#2b5949'][i % 3]);
    }
    shape(ctx, 'M789 228 Q851 207 1000 213 V375 H787Z', gradient(ctx, 209, 351, '#78b1a2', '#285d69', '#163b46'));
    for (let i = 0; i < 11; i++) {
      const y = 220 + i * 11;
      stroke(ctx, `M${807 + (i % 3) * 19} ${y} q32 5 73 1 t120 0`, i % 3 ? '#b0d4c75c' : '#326d76', 1);
    }
    shape(ctx, 'M0 217 Q58 207 111 241 Q179 276 254 265 Q322 258 393 247 Q432 239 480 256 Q540 282 586 259 Q627 230 679 253 Q725 273 788 258 Q811 259 846 278 Q877 303 915 315 L1000 331 V375 H0Z', gradient(ctx, 217, 375, '#aa865b', '#765441', '#373832'));
    for (let i = 0; i < 15; i++) {
      const y = 251 + i * 9;
      stroke(ctx, `M0 ${y - 26} Q96 ${y - 36} 161 ${y + 15} T386 ${y + 2} Q444 ${y - 20} 526 ${y + 19} T682 ${y + 2} Q756 ${y - 3} 828 ${y + 37} T1000 ${y + 84}`, i % 3 ? '#f6ba753f' : '#2c302d66', i % 3 ? 1.3 : 3);
    }
    for (let i = 0; i < 550; i++) {
      const x = seed(i + 902) * width;
      const y = 276 + seed(i + 1580) * 97;
      if (x > 800 && y < 277 + .3 * (x - 800)) continue;
      dot(ctx, x, y, .5 + seed(i + 2200) * 1.35, i % 4 ? '#e6bc7b41' : '#302e2b6b');
    }
  }

  function riverSurface(x) {
    return 247 + .044 * (x - 390) + 6 * Math.sin((x - 390) / 26);
  }
  function flowPath(x, crest) {
    if (x < 397) return mix(crest + 4, crest - 7, curve(250, 380, x));
    if (x < 425) return mix(crest - 7, riverSurface(425), curve(397, 425, x));
    if (x < 810) return riverSurface(x);
    return mix(riverSurface(810), 293, clamp((x - 810) / 146));
  }

  function drawWater(ctx, open, time, groups) {
    const crest = mix(161, 237, open);
    const downstream = 'C425 247 449 246 471 253 S533 271 559 263 S610 244 643 253 S705 274 750 262 Q786 250 813 260 Q849 270 871 290';
    const water = gradient(ctx, 148, 296, '#72c2b8', '#287888', '#216377');
    const shallow = mix(54, 153, open);
    shape(ctx, `M${shallow} ${crest + 3} Q243 ${crest - 7} 375 ${crest} C391 ${crest} 395 238 425 247 ${downstream} Q814 284 789 269 Q769 266 746 273 Q708 284 668 272 Q624 259 598 267 Q547 290 497 273 Q433 252 404 260 Q343 271 249 270 Q132 276 ${shallow} ${crest + 3}Z`, water);
    const sedimentLeft = mix(76, 153, open);
    const sedimentTip = mix(360, 300, open);
    const depositTop = mix(199, 223, open);
    const deposit = new Path2D(`M${sedimentLeft} ${depositTop + 8} Q${sedimentLeft + 55} ${depositTop - 19} 200 ${depositTop + 2} T${sedimentTip} 260 Q251 282 154 256 Q96 235 ${sedimentLeft} ${depositTop + 8}Z`);
    ctx.fillStyle = gradient(ctx, 198, 269, '#f6cd84', '#c78f4f', '#815b3d');
    ctx.fill(deposit);
    ctx.save();
    ctx.clip(deposit);
    for (let i = 0; i < 18; i++) {
      const y = 194 + i * 5;
      stroke(ctx, `M66 ${y} Q184 ${y - 15} 263 ${y + 23} T374 ${y + 41}`, i % 2 ? '#ffdf986b' : '#7953369c', 1.2);
    }
    ctx.restore();
    if (groups[1] > 0) {
      shape(ctx, `M531 268 Q570 ${268 - groups[1] * 3} 590 258 Q616 250 634 260 Q607 270 572 276 Q549 278 531 268Z`, '#dcab67');
      stroke(ctx, 'M538 269 Q554 273 572 270 T620 261', '#f7d291bf', 1.3);
    }
    if (groups[2] > 0) {
      const reach = 852 + open * 70;
      shape(ctx, `M778 264 Q825 ${259 - groups[2] * .27} 853 269 Q${reach} 286 ${reach} 300 Q873 303 835 289 Q810 274 778 269Z`, gradient(ctx, 265, 307, '#f1c785', '#bb8854', '#54878280'));
      stroke(ctx, `M805 267 Q853 268 ${reach - 5} 295`, '#fff0a9b0', 1.5);
      stroke(ctx, `M819 277 Q856 283 ${reach - 13} 299`, '#ebbd7577', 1.4);
    }
    stroke(ctx, `M${shallow} ${crest + 3} Q243 ${crest - 7} 375 ${crest} C391 ${crest} 395 238 425 247 ${downstream}`, '#b9eee0b0', 1.8);
    for (let i = 0; i < 44; i++) {
      const x = 190 + ((seed(i + 2) * 770 + time * (25 + 32 * seed(i + 84))) % 770);
      const y = flowPath(x, crest) + seed(i + 923) * (x > 806 ? 45 : 7) - 4;
      const dash = 2 + 16 * seed(i + 890);
      if (x > 351 && x < 420 && open < .94) continue;
      stroke(ctx, `M${x} ${y} l${dash} 0`, i % 3 ? '#def6e660' : '#cdf6ec92', 1.1);
    }
    if (open < .99) {
      const top = crest - 5;
      shape(ctx, `M365 ${top + 3} 378 ${top - 3} 396 ${top - 1} 412 259 387 266 372 264Z`, gradient(ctx, 155, 268, '#e7dac0', '#ada58f', '#74766a'));
      shape(ctx, `M378 ${top - 3} 396 ${top - 1} 412 259 387 266Z`, '#c1b6a1');
      stroke(ctx, `M365 ${top + 3} 378 ${top - 3} 396 ${top - 1}`, '#fff1ca', 2.4);
      for (let y = top + 11; y < 255; y += 10) {
        stroke(ctx, `M${mix(365, 372, (y - top) / (264 - top))} ${y + 4}  ${mix(396, 412, (y - top) / (264 - top))} ${y}`, '#524d415e', 1);
      }
      stroke(ctx, `M397 ${top + 2} Q415 ${top + 7} 418 247`, '#c3efe4a8', 2.2);
    }
    return crest;
  }

  function drawGrains(ctx, open, time, crest, groups, settled) {
    const loop = time % 9;
    const movingCount = total - groups[0];
    const pulse = curve(0, 1.4, loop) * (1 - curve(6.4, 8.4, loop));
    if (!settled && movingCount) {
      const lead = mix(236, 955, curve(0, 6.2, loop));
      const back = mix(210, 920, curve(.7, 8.3, loop));
      const ribbon = new Path2D();
      for (let x = back; x < lead; x += 4) {
        const y = flowPath(x, crest) + 1;
        if (x === back) ribbon.moveTo(x, y);
        else ribbon.lineTo(x, y);
      }
      ctx.lineCap = 'round';
      const strength = .28 + .72 * open;
      ctx.lineWidth = 15 + open * 12;
      ctx.strokeStyle = `rgba(246,178,91,${strength * pulse * .26})`;
      ctx.stroke(ribbon);
      ctx.lineWidth = 4 + open * 5;
      ctx.strokeStyle = `rgba(255,207,117,${strength * pulse * .72})`;
      ctx.stroke(ribbon);
    }
    for (let i = 0; i < total; i++) {
      const jitter = seed(i + 200);
      const startX = mix(160, 265, jitter);
      const startY = mix(220, 245, seed(i + 222));
      const stays = i < groups[0];
      const river = i < groups[0] + groups[1];
      const endX = river ? mix(550, 619, jitter) : mix(838, 851 + groups[2] * 4.5, jitter);
      const endY = river ? mix(259, 270, seed(i + 827)) : mix(273, 291, seed(i + 827));
      const slip = settled ? 1 : curve(.05 + jitter * 2, 4.6 + jitter * 2 + Number(!river), loop);
      const x = stays ? startX : mix(startX, endX, slip);
      const routeY = flowPath(x, crest) + (seed(i + 678) - .5) * 8;
      const settle = curve(.69, 1, slip);
      const y = stays ? startY : mix(mix(startY, routeY, curve(0, .15, slip)), endY, settle);
      const fill = stays ? '#f7cf87' : slip < .91 ? '#ffe5a6' : river ? '#b2e6cc' : '#c1e6fa';
      const r = 3 + jitter * 1.55;
      ctx.globalAlpha = stays || settled ? 1 : curve(0, .4, loop) * (1 - curve(8.35, 9, loop));
      dot(ctx, x, y, r + 1, '#342e24c9');
      if (!stays && slip > .92) {
        ctx.fillStyle = fill;
        ctx.save();
        ctx.translate(x, y);
        if (!river) ctx.rotate(Math.PI / 4);
        ctx.fillRect(-r * .68, -r * .68, r * 1.36, r * 1.36);
        ctx.restore();
      } else dot(ctx, x, y, r, fill);
    }
    ctx.globalAlpha = 1;
  }

  window.ElwhaRiver = (canvas, motion) => {
    const ctx = canvas.getContext('2d');
    const backdrop = document.createElement('canvas');
    const background = backdrop.getContext('2d');
    let time = 3.65;
    let target = .63;
    let open = target;
    let playing = !motion.matches;
    let settled = !playing;
    let visible = true;
    let frame = 0;
    let previous = null;

    const partition = value => {
      const released = Math.round(19 * value);
      const lowerRiver = Math.round(released * .25);
      return [total - released, lowerRiver, released - lowerRiver];
    };
    function draw() {
      if (!canvas.width || !canvas.height) return;
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      ctx.drawImage(backdrop, 0, 0, width, height);
      const groups = partition(open);
      const crest = drawWater(ctx, open, time, groups);
      drawGrains(ctx, open, time, crest, groups, settled);
    }
    function resize() {
      const bounds = canvas.getBoundingClientRect();
      const density = Math.min(devicePixelRatio || 1, 2);
      canvas.width = backdrop.width = Math.max(1, Math.round(bounds.width * density));
      canvas.height = backdrop.height = Math.max(1, Math.round(bounds.height * density));
      background.setTransform(backdrop.width / width, 0, 0, backdrop.height / height, 0, 0);
      landscape(background);
      draw();
    }
    function tick(now) {
      const elapsed = previous === null ? 1 / 60 : Math.min(.05, (now - previous) / 1000);
      previous = now;
      if (playing) time += elapsed;
      open = mix(open, target, Math.min(1, elapsed * 12));
      if (Math.abs(open - target) < .001) open = target;
      draw();
      frame = visible && (playing || open !== target) ? requestAnimationFrame(tick) : 0;
      if (!frame) previous = null;
    }
    function schedule() {
      if (!frame && visible && (playing || open !== target)) frame = requestAnimationFrame(tick);
    }
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = null;
      }
    }).observe(canvas);
    resize();
    schedule();
    return {
      partition,
      setLevel(value) {
        const wasClosed = target === 0;
        target = value;
        if (!playing || motion.matches) {
          open = target;
          settled = !playing;
          draw();
        } else {
          // Start a fresh pulse when opening a closed dam. Keep it moving during a drag.
          if (wasClosed && value > 0) time = 1.15;
          schedule();
        }
      },
      setPlaying(value) {
        playing = value;
        if (playing) {
          if (settled) time = 1.15;
          settled = false;
        } else {
          if (motion.matches) {
            settled = true;
            open = target;
          }
          if (frame) cancelAnimationFrame(frame);
          frame = 0;
          previous = null;
          draw();
        }
        if (playing) schedule();
      }
    };
  };
})();
