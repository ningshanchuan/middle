(Topo => {
  'use strict';

  const { $, $$, L, pair, show, pressed, animate, ease, project, loopInView, rangeValue, motion } = Topo;

  const tau = Math.PI * 2;
  const seam = -.98;
  const shade = {
    ribbon: [167, 63, 48],
    long: [32, 83, 67],
    inner: [187, 57, 55],
  };

  const text = {
    trace: pair('Follow the ant around the rim. Watch the square and circle at the seam.', '沿着纸带边缘跟随蚂蚁。留意接缝处的方形和圆形。'),
    slit: pair('The dashed line is the cut. Watch where it returns to its start.', '虚线是剪开的路线。看它最后从哪里回到起点。'),
    pieces: pair('Trace the gap between the cut edges. Follow each piece around.', '找到剪口留下的缝，再沿着每条纸带绕一圈。'),
    ready: pair('Drag to 1 lap, then 2. The marks show where the ant lands.', '把滑块拖到 1 圈，再拖到 2 圈。留意蚂蚁停在哪个记号上。'),
    across: pair('One lap: the ant reaches the circle.', '绕一圈：蚂蚁到了圆形记号。'),
    two: pair('Two laps: back at the square.', '绕两圈：蚂蚁回到方形记号。'),
    cutMiddle: pair('The cut runs down the center and meets its start in one lap.', '剪口沿中线走，绕一圈就回到起点。'),
    cutThird: pair('The cut swaps sides at the seam. Another lap brings it back.', '剪口在接缝处换到另一侧。再绕一圈才回到原点。'),
    middle: pair('One longer loop remains. It has two sides.', '只剩一条更长的纸带。它有两个面。'),
    third: pair('Two loops stay linked. The narrow one is still a Möbius strip.', '两条纸带扣在一起。较窄的那条仍是莫比乌斯带。'),
    pause: pair('Pause the ant', '暂停蚂蚁'),
    play: pair('Play the ant’s walk', '播放蚂蚁行走'),
  };
  for (let i = 0; i <= 200; i++) {
    const laps = (i / 100).toFixed(2);
    pair(laps, laps);
  }

  function point(theta, lateral, lift = 0) {
    const across = lateral * .35;
    const radius = 1 + across * Math.cos(theta / 2);
    return project([radius * Math.cos(theta), across * Math.sin(theta / 2) + lift, radius * Math.sin(theta)], .3, .86);
  }

  function stripLab() {
    const canvas = $('#strip-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const slider = $('#strip-progress');
    let progress = 0;
    let holdUntilNextLap = 0;
    let ant = seam;
    let cut = null;
    let cutLength = 0;
    let opening = 0;
    let busy = false;
    let response = text.ready;
    let cancel = () => {};

    const convert = ([x, y]) => [400 + x * 261, 276 - y * 261];
    function path(points, closed = false) {
      ctx.beginPath();
      points.map(convert).forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      if (closed) ctx.closePath();
    }

    function draw() {
      const items = [];
      const band = (start, end, bottom, top, color) => {
        const [hue, sat, light] = color;
        const steps = Math.round(64 * (end - start) / tau);
        for (let i = 0; i < steps; i++) {
          const a = start + (end - start) * i / steps;
          const b = start + (end - start) * (i + 1.08) / steps;
          const depth = point((a + b) / 2, (bottom + top) / 2)[2];
          const gleam = 15 * Math.cos(a + .8) + 8 * Math.sin(a / 2 + 1.1);
          const corners = [point(a, bottom), point(b, bottom), point(b, top), point(a, top)];
          items.push({ depth, draw: () => {
            path(corners, true);
            ctx.fillStyle = `hsl(${hue} ${sat}% ${light + gleam}%)`;
            ctx.fill();
            ctx.strokeStyle = ctx.fillStyle;
            ctx.lineWidth = 1.7;
            ctx.stroke();
          } });
          for (const edge of [bottom, top]) {
            const p = point(a, edge);
            const q = point(b, edge);
            items.push({ depth: (p[2] + q[2]) / 2 + .018, draw: () => {
              path([p, q]);
              ctx.lineWidth = 2.6;
              ctx.strokeStyle = '#244d52';
              ctx.stroke();
            } });
          }
        }
      };

      const centerCut = cut === 'middle';
      const cutEnd = centerCut ? tau : tau * 2;
      const lateral = centerCut ? 0 : 1 / 3;
      const gap = .085 * opening;
      if (!opening) band(seam, seam + tau, -1, 1, shade.ribbon);
      else if (centerCut) band(seam, seam + 2 * tau, gap, 1, shade.long);
      else {
        band(seam, seam + 2 * tau, lateral + gap, 1, shade.long);
        band(seam, seam + tau, -lateral + gap, lateral - gap, shade.inner);
      }

      if (cut && opening < 1) {
        for (let i = 0; i < 100; i++) {
          const a = cutEnd * i / 100;
          const p = point(seam + a, lateral, .009);
          const q = point(seam + a + cutEnd * .006, lateral, .009);
          const ink = a < cutLength;
          items.push({ depth: p[2] + .045, draw: () => {
            path([p, q]);
            ctx.lineWidth = ink ? 7 : 3.5;
            ctx.strokeStyle = ink ? '#7c351e' : '#fff6d8';
            ctx.stroke();
          } });
        }
      }

      if (!cut) {
        for (let i = 0; i < 34; i++) {
          const length = Math.min(ant - seam, 1.85);
          if (!length) break;
          const p = point(ant - length * i / 34, 1, .026);
          const q = point(ant - length * (i + 1) / 34, 1, .026);
          items.push({ depth: p[2] + .039, draw: () => {
            path([p, q]);
            ctx.lineWidth = 5;
            ctx.strokeStyle = `rgba(255, 231, 166, ${1 - i / 35})`;
            ctx.stroke();
          } });
        }
        const ends = [-1, 1].map(across => point(seam, across, .02));
        const tapeDepth = (ends[0][2] + ends[1][2]) / 2;
        items.push({ depth: tapeDepth + .09, draw: () => {
          path(ends);
          ctx.strokeStyle = '#fff5cc';
          ctx.lineWidth = 10;
          ctx.stroke();
          ends.forEach((location, i) => {
            const [x, y] = convert(location);
            ctx.fillStyle = '#fff5cc';
            ctx.strokeStyle = '#203a44';
            ctx.lineWidth = 2.7;
            ctx.beginPath();
            if (i) ctx.rect(x - 11, y - 11, 22, 22);
            else ctx.arc(x, y, 12, 0, tau);
            ctx.fill();
            ctx.stroke();
          });
        } });
        const antPoint = point(ant, 1, .035);
        const [x, y] = convert(antPoint);
        items.push({ depth: antPoint[2] + .15, draw: () => {
          const [nx, ny] = convert(point(ant + .035, 1, .035));
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.atan2(ny - y, nx - x));
          ctx.shadowColor = '#fff5cc';
          ctx.shadowBlur = 13;
          ctx.strokeStyle = '#202c3a';
          ctx.fillStyle = '#202c3a';
          ctx.lineCap = 'round';
          ctx.lineWidth = 3;
          for (const dx of [-8, 0, 8]) {
            ctx.beginPath();
            ctx.moveTo(dx - 4, -11);
            ctx.lineTo(dx + 2, 0);
            ctx.lineTo(dx - 4, 11);
            ctx.stroke();
          }
          for (const [dx, size] of [[-9, 7], [0, 5], [9, 5]]) {
            ctx.beginPath();
            ctx.arc(dx, 0, size, 0, tau);
            ctx.fill();
          }
          ctx.restore();
        } });
      }

      ctx.clearRect(0, 0, 800, 560);
      ctx.beginPath();
      ctx.ellipse(400, 468, 259, 31, 0, 0, tau);
      ctx.fillStyle = '#030e2455';
      ctx.fill();
      items.sort((a, b) => a.depth - b.depth).forEach(item => item.draw());
    }


    const loop = loopInView(canvas, delta => {
      if (holdUntilNextLap > 0) {
        holdUntilNextLap -= delta;
        return;
      }
      const start = progress === 200 ? 0 : progress;
      const finish = start < 100 ? 100 : 200;
      const next = Math.min(finish, start + delta / 39);
      setProgress(next);
      if (next === finish) {
        holdUntilNextLap = 650;
        response = finish === 100 ? text.across : text.two;
        show('#strip-status', response);
      }
    });

    function setProgress(value) {
      progress = value;
      ant = seam + tau * value / 100;
      rangeValue(slider, Math.round(value), (Math.round(value) / 100).toFixed(2));
      draw();
    }

    function render() {
      show('#strip-caption', cut ? (opening ? text.pieces : text.slit) : text.trace);
      show('#strip-status', response);
      show('#strip-walk', loop.playing ? text.pause : text.play);
      slider.disabled = busy;
      pressed('#strip-cuts button', 'cut', cut);
      draw();
    }

    function clearCut() {
      cancel();
      holdUntilNextLap = 0;
      cut = null;
      cutLength = 0;
      opening = 0;
      busy = false;
    }

    slider.addEventListener('input', () => {
      loop.playing = false;
      clearCut();
      const value = Number(slider.value);
      setProgress(value);
      response = value === 200 ? text.two : value === 100 ? text.across : text.ready;
      render();
    });
    $('#strip-walk').addEventListener('click', () => {
      const resume = !loop.playing;
      if (cut) {
        clearCut();
        response = text.ready;
        setProgress(0);
      }
      loop.playing = resume;
      render();
    });
    $('#strip-reset').addEventListener('click', () => {
      loop.playing = false;
      clearCut();
      response = text.ready;
      setProgress(0);
      render();
    });
    $$('#strip-cuts button').forEach(button => button.addEventListener('click', () => {
      loop.playing = false;
      clearCut();
      cut = button.dataset.cut;
      busy = true;
      const middle = cut === 'middle';
      response = middle ? text.cutMiddle : text.cutThird;
      render();
      cancel = animate(middle ? 1700 : 2300, t => {
        cutLength = Math.min(1, t / .8) * tau * (middle ? 1 : 2);
        opening = ease(Math.max(0, (t - .8) / .2));
        draw();
      }, () => {
        busy = false;
        response = middle ? text.middle : text.third;
        render();
      });
    }));
    motion.addEventListener('change', () => {
      if (motion.matches) loop.playing = false;
      render();
    });
    setProgress(0);
    Lab.onLang(render);
  }

  Object.assign(Topo, { stripLab });
})(window.TopoGraphs);
