(Topo => {
  'use strict';

  const { $, $$, L, pair, show, pressed, animate, ease, project } = Topo;

  const tau = Math.PI * 2;
  const seam = -.98;
  const shade = {
    ribbon: [164, 49, 55],
    long: [24, 76, 63],
    inner: [193, 49, 55],
  };

  const text = {
    trace: pair('The ant starts on the square. Find the circle across the tape.', '蚂蚁从方形出发。找找胶带另一端的圆形。'),
    slit: pair('The dashed line is the cut. Watch where it returns to its start.', '虚线是剪开的路线。看它最后从哪里回到起点。'),
    pieces: pair('Trace the gap between the cut edges. Follow each piece around.', '找到剪口留下的缝，再沿着每条纸带绕一圈。'),
    walking: pair('Watch the ant follow the rim. Which mark will it reach?', '看蚂蚁沿着边走。它会到哪个记号？'),
    across: pair('It reached the circle! Another lap takes it back to the square.', '到圆形了！再走一圈就能回到方形。'),
    surprise: pair('It reached the circle! The half twist swaps the marks after one lap.', '到圆形了！半圈扭转让两个记号在绕一圈后互换。'),
    two: pair('★ Back at the square! A Möbius strip has one side and one continuous edge.', '★ 回到方形了！莫比乌斯带只有一个面和一条连续的边。'),
    cutMiddle: pair('Follow the cut along the middle. Watch it meet its starting point.', '沿着中线看剪口前进，直到它回到起点。'),
    cutThird: pair('The cut returns on the opposite side. It needs another lap to meet its start.', '剪口走一圈会来到另一侧，还得再绕一圈才能回到起点。'),
    middleWin: pair('You called it! One longer loop remains. It has two sides.', '猜对了！只剩一条更长的纸带，它有两个面。'),
    middleTry: pair('Surprise! The halves join end to end. You get one longer loop with two sides.', '看！剪开的两半首尾相接，成了一条更长、有两个面的纸带。'),
    thirdWin: pair('You called it! Two linked loops remain. The narrow blue one is still a Möbius strip.', '猜对了！剪出两条相扣的纸带。窄窄的蓝色纸带仍是莫比乌斯带。'),
    thirdTry: pair('Two loops stay linked! The narrow blue one keeps its half twist.', '两条纸带扣在一起！窄窄的蓝色纸带保留了半圈扭转。'),
    again: pair('Watch the lap again', '再看蚂蚁走一圈'),
    more: pair('Walk another lap', '再走一圈'),
    cutReady: pair('Find the dashed line. Guess how many paper loops you’ll get.', '找到虚线，猜猜剪完会得到几条纸带。'),
  };

  function point(theta, lateral, lift = 0) {
    const across = lateral * .35;
    const radius = 1 + across * Math.cos(theta / 2);
    return project([radius * Math.cos(theta), across * Math.sin(theta / 2) + lift, radius * Math.sin(theta)], .3, .86);
  }

  function stripLab() {
    const canvas = $('#strip-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let started = false;
    let laps = 0;
    let ant = seam;
    let cut = null;
    let cutLength = 0;
    let opening = 0;
    let busy = false;
    let unlocked = false;
    let response = text.trace;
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
          const gleam = 8 * Math.cos(a + .8) + 6 * Math.sin(a / 2 + 1.1);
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
        const ends = [-.86, .86].map(across => point(seam, across, .02));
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
        const antPoint = point(ant, .86, .035);
        const [x, y] = convert(antPoint);
        items.push({ depth: antPoint[2] + .15, draw: () => {
          const [nx, ny] = convert(point(ant + .035, .86, .035));
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.atan2(ny - y, nx - x));
          ctx.shadowColor = '#fff5cc';
          ctx.shadowBlur = 5;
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
      ctx.fillStyle = '#526e7925';
      ctx.fill();
      items.sort((a, b) => a.depth - b.depth).forEach(item => item.draw());
    }

    function render() {
      canvas.setAttribute('aria-label', L(cut ? (opening ? text.pieces : text.slit) : text.trace));
      show('#strip-caption', cut ? (opening ? text.pieces : text.slit) : text.trace);
      show('#strip-status', response);
      show('#strip-walk', cut ? text.again : text.more);
      $('#strip-prompt').hidden = started;
      $('#strip-guess').hidden = started;
      $('#strip-walk-tools').hidden = !started;
      $('#strip-walk').setAttribute('aria-disabled', String(busy));
      $('#strip-status').hidden = !started;
      $('#strip-more').hidden = !unlocked;
      $('#strip-cut-guess').hidden = !cut || busy || opening > 0;
      $$('#strip-cuts button').forEach(button => { button.disabled = busy; });
      pressed('#strip-cuts button', 'cut', cut);
      draw();
    }

    function walk(prediction) {
      if (busy) return;
      if (cut) { cut = null; opening = 0; cutLength = 0; ant = seam; laps = 0; }
      started = true;
      busy = true;
      response = text.walking;
      render();
      const start = ant;
      cancel = animate(1600, t => { ant = start + tau * ease(t); draw(); }, () => {
        laps = (laps + 1) % 2;
        busy = false;
        response = laps ? prediction === 'same' ? text.surprise : text.across : text.two;
        unlocked = true;
        render();
      });
    }

    $$('#strip-guess button').forEach(button => button.addEventListener('click', () => {
      walk(button.dataset.land);
      $('#strip-reset').focus({ preventScroll: true });
    }));
    $('#strip-walk').addEventListener('click', () => walk());
    $('#strip-reset').addEventListener('click', () => {
      cancel();
      started = false;
      laps = 0;
      ant = seam;
      cut = null;
      cutLength = 0;
      opening = 0;
      busy = false;
      unlocked = false;
      response = text.trace;
      $('#strip-more').open = false;
      render();
      $('#strip-guess button').focus({ preventScroll: true });
    });
    $$('#strip-cuts button').forEach(button => button.addEventListener('click', () => {
      cut = button.dataset.cut;
      cutLength = 0;
      opening = 0;
      response = text.cutReady;
      render();
    }));
    $$('#strip-cut-guess button').forEach(button => button.addEventListener('click', () => {
      busy = true;
      const middle = cut === 'middle';
      const correct = Number(button.dataset.pieces) === (middle ? 1 : 2);
      response = middle ? text.cutMiddle : text.cutThird;
      render();
      $('#strip-reset').focus({ preventScroll: true });
      cancel = animate(middle ? 1700 : 2300, t => {
        cutLength = Math.min(1, t / .8) * tau * (middle ? 1 : 2);
        opening = ease(Math.max(0, (t - .8) / .2));
        draw();
      }, () => {
        busy = false;
        response = middle ? (correct ? text.middleWin : text.middleTry) : (correct ? text.thirdWin : text.thirdTry);
        render();
      });
    }));
    Lab.onLang(render);
  }

  Object.assign(Topo, { stripLab });
})(window.TopoGraphs);
