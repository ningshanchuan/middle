(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const radians = degrees => degrees * Math.PI / 180;
  const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));
  const degrees = value => value + '°';
  const signed = value => (value > 0 ? '+' : value < 0 ? '−' : '') + degrees(Math.abs(value));
  const text = {
    image: pair('A mirror and hinged white screen, with arrows showing the paths of light.', '平面镜和可折转的白色光屏，箭头标出光的传播路径。'),
    paper: pair('Paper screen', '光屏'),
    mirror: pair('Mirror', '平面镜'),
    lunarPhoto: pair('A tilted panel of circular reflectors on gray lunar soil.', '月球灰色土壤上斜放着一块布满圆形反射单元的板。'),
    play: pair('Play fold', '播放折转'),
    pause: pair('Pause fold', '暂停折转'),
    replay: pair('Replay fold', '重播折转'),
    foldSnapshot: pair('Show folded screen', '显示折起的光屏'),
    flatSnapshot: pair('Show flat screen', '显示展平的光屏'),
    flat: pair('Both streaks are visible on the flat screen.', '光屏展平时，能看到两道光迹。'),
    missed: pair('The reflected ray passes beside the folded screen.', '反射光沿着原来的方向，从折起的光屏旁经过。'),
    incomingMiss: pair('The incoming streak leaves the paper. The reflected streak stays on the left.', '入射光迹离开了纸面，反射光迹仍留在左侧。'),
    straight: pair('The ray returns along the hinge. Both angles are zero.', '光沿折痕原路返回，两个角都是零。'),
    recovered: pair('★ Streak recovered!', '★ 光迹回来了！'),
    pinned: pair('Pair pinned. Slide to a new angle.', '已记录。把光源移到另一个角度。'),
    repeated: pair('That pair is already pinned. Try a different angle.', '这组已记下了。再换一个角度试试。'),
    complete: pair('Three pairs pinned. Compare the angle sizes and the signs.', '三组已记全。比较每组的角度大小和正负号。'),
    cleared: pair('Pins cleared.', '记录已清空。'),
    reversed: pair('The rays swap roles. The angles stay the same size.', '两条光路交换了角色，两个角的大小保持不变。'),
    reversedZero: pair('Along the normal, the forward and return paths overlap.', '垂直入射时，入射和返回的路径重合。'),
    sendPulse: pair('Send a pulse', '发出光脉冲'),
    pausePulse: pair('Pause pulse', '暂停光脉冲'),
    replayPulse: pair('Send again', '再发一次'),
    resumePulse: pair('Resume pulse', '继续播放'),
    showArrival: pair('Show Moon arrival', '显示抵达月球'),
    showReturn: pair('Show Earth return', '显示返回地球'),
    readyPulse: pair('Ready on Earth.', '准备从地球出发。'),
    outbound: pair('On the way to the Moon.', '正在飞向月球。'),
    atMoon: pair('The pulse reaches the reflector.', '光脉冲抵达月面反射器。'),
    inbound: pair('On the way back to Earth.', '正在飞回地球。'),
    atEarth: pair('The pulse is back on Earth.', '光脉冲已返回地球。'),
    footer: pair('PEP Grade 8, Book 1 · Light Phenomena · China physics standard 4.2.6', '人教版八年级上册 · 光现象 · 义务教育物理课程标准 4.2.6')
  };
  const fullscreenLabels = [pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏')];
  const footerLinks = [
    { selector: '.prev', href: '../index.html#physics', label: Lab.UI.all, title: pair('Physics', '物理') },
    { selector: '.next', href: 'plane-mirror-measurement.html', label: pair('Related lesson', '相关探究'), title: pair('Plane mirror investigation', '平面镜成像实验') }
  ];
  const liveValues = pair('Angle of incidence {i}. Angle of reflection {r}. Screen fold {f}.', '入射角 {i}。反射角 {r}。光屏折角 {f}。');

  const quiz = [
    {
      q: pair('Where should you draw the normal?', '法线应该画在哪里？'),
      options: [pair('Through the hit point, perpendicular to the mirror.', '经过入射点，垂直于镜面。'), pair('Along the surface of the mirror.', '沿着镜面。'), pair('Along the reflected ray at every angle.', '始终沿着反射光线。')],
      answer: 0,
      explain: pair('The normal is perpendicular to the mirror at the point of incidence, where the incoming ray hits.', '入射光线与镜面相交于入射点。法线经过这一点，与镜面垂直。')
    },
    {
      q: pair('A ray hits a mirror at 28° to the normal. What is its angle of reflection?', '入射光线与法线夹角为 28°。反射角是多少？'),
      options: [pair('62°', '62°'), pair('28°', '28°'), pair('56°', '56°')],
      answer: 1,
      explain: pair('Both angles are measured from the normal. They have the same size.', '入射角和反射角都从法线量起，两角相等。')
    },
    {
      q: pair('A ray makes 20° with the mirror surface. What is its angle of incidence?', '入射光线与镜面夹角为 20°。入射角是多少？'),
      options: [pair('90°', '90°'), pair('20°', '20°'), pair('70°', '70°')],
      answer: 2,
      explain: pair('The normal and surface make 90°. The ray makes 90° − 20° = 70° with the normal.', '法线与镜面成 90°。所以入射角是 90° 减去 20°，等于 70°。')
    },
    {
      q: pair('When light hits a mirror at a slant, which three lines share a plane?', '光斜射到镜面时，哪三条线在同一平面内？'),
      options: [pair('The incident ray, reflected ray, and normal.', '入射光线、反射光线和法线。'), pair('The normal and any two edges of the mirror.', '法线和镜面的任意两条边。'), pair('The two rays and the outer edge of the folded paper.', '两条光线和已折起的纸的外边缘。')],
      answer: 0,
      explain: pair('The incident ray and normal define a plane. The reflected ray lies in it too.', '入射光线和法线确定一个平面，反射光线也在这个平面内。')
    },
    {
      q: pair('The reflected streak vanishes when the paper folds. Which change brings it back?', '折转光屏后，反射光迹消失了。怎样让光迹重新出现？'),
      options: [pair('Cover the mirror.', '遮住镜面。'), pair('Return the paper to its original plane.', '把光屏转回原来的平面。'), pair('Turn off the beam.', '关掉光源。')],
      answer: 1,
      explain: pair('With the mirror and source fixed, the beam keeps its direction. Flattening the screen puts paper back in its path.', '镜面和光源固定时，反射方向保持不变。展平光屏后，纸重新接到了光。')
    },
    {
      q: pair('The notebook shows +45° for the incident ray and −45° for the reflected ray. What do the signs tell you?', '入射光线记为 +45°，反射光线记为 −45°。两个符号有什么含义？'),
      options: [pair('The reflected angle is smaller.', '反射角比入射角小。'), pair('The screen is folded by 45°.', '光屏的折角为 45°。'), pair('The rays are on different sides of the normal.', '两条光线分居法线两侧。')],
      answer: 2,
      explain: pair('Both angles are 45°. The notebook’s signs mark the two sides of the normal.', '两角的大小都是 45°。记录中的正负号用来区分法线的两侧。')
    },
    {
      q: pair('You aim a new ray backward along the old reflected path. Where does it go after bouncing?', '沿原来反射光路的反方向入射，新的反射光会沿哪条路传播？'),
      options: [pair('Along the old incident path, toward the old source.', '沿原来的入射光路，朝原来的光源传播。'), pair('Always along the normal.', '总是沿法线传播。'), pair('Along the surface of the mirror.', '沿镜面传播。')],
      answer: 0,
      explain: pair('The ray can retrace the same path in reverse. Each bounce still follows the equal-angle rule.', '光可以沿原光路反向传播。反向传播时，反射角仍等于入射角。')
    },
    {
      q: pair('A ray hits straight down the normal. What happens to its reflected path?', '光沿着法线垂直射到镜面，反射光沿哪里传播？'),
      options: [pair('It follows the mirror surface.', '沿镜面传播。'), pair('It leaves at 90° to the normal.', '与法线成 90° 射出。'), pair('It returns along the normal.', '沿法线原路返回。')],
      answer: 2,
      explain: pair('Both angles are 0°. The outgoing ray follows the same line in the opposite direction.', '两角都是 0°。反射光沿同一条直线，向相反方向传播。')
    }
  ];

  const main = document.querySelector('.reflection-lesson');
  const staticLabels = [...main.querySelectorAll('[data-zh], [data-zh-html], [data-nav]')].map(element => {
    if (element.dataset.nav) return pair(element.dataset.nav, element.dataset.navZh);
    if (!element.dataset.zhHtml) return pair(element.textContent.trim(), element.dataset.zh);
    const template = document.createElement('template');
    template.innerHTML = element.dataset.zhHtml;
    return pair(element.textContent.trim(), template.content.textContent);
  });
  const speechRows = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  const quizUI = Lab.UI;
  const readText = value => value.replace(/[\p{Extended_Pictographic}️‍★▶]/gu, '').trim();
  const readPair = item => pair(readText(item.en), readText(item.zh));
  Lab.readAll(() => speechRows([
    ...staticLabels, ...fullscreenLabels, ...footerLinks.flatMap(link => [link.label, link.title]), ...Object.values(text)
  ].map(readPair)));
  if (Lab.collectAll) {
    Lab.registerPool(() => speechRows([
      quizUI.right, quizUI.nextQ, quizUI.again,
      ...quiz.flatMap(item => {
        const correct = item.options[item.answer];
        return [item.q, ...item.options, item.explain, pair(quizUI.wrong.en + correct.en, quizUI.wrong.zh + correct.zh)];
      }),
      ...Array.from({ length: quiz.length }, (_, index) => pair(
        quizUI.q.en.replace('{n}', index + 1).replace('{t}', quiz.length),
        quizUI.q.zh.replace('{n}', index + 1).replace('{t}', quiz.length)
      )),
      ...Array.from({ length: quiz.length + 1 }, (_, score) => pair(
        quizUI.done.en.replace('{s}', score).replace('{t}', quiz.length),
        quizUI.done.zh.replace('{s}', score).replace('{t}', quiz.length)
      ))
    ].map(readPair)));
  }

  function renderMessage(id, message) {
    const element = byId(id);
    const value = message ? Lab.L(text[message]) : '';
    if (element.textContent !== value) element.textContent = value;
  }

  function updateSlider(input, output, value, display, spoken) {
    if (input.value !== String(value)) input.value = value;
    if (output.textContent !== display) output.textContent = display;
    if (input.getAttribute('aria-valuetext') !== spoken) input.setAttribute('aria-valuetext', spoken);
  }

  function setupLunarPulse(reducedMotion) {
    const slider = byId('flight-time');
    const output = byId('flight-value');
    const dot = byId('flight-dot');
    const button = byId('play-flight');
    const duration = Number(slider.max);
    const halfway = duration / 2;
    let time = 0;
    let frame = 0;

    function render() {
      const zh = Lab.lang === 'zh';
      const elapsed = time.toFixed(2);
      const status = time === 0 ? 'readyPulse' : time === halfway ? 'atMoon'
        : time >= duration ? 'atEarth' : time < halfway ? 'outbound' : 'inbound';
      const spoken = elapsed + (zh ? ' 秒。' : ' seconds. ') + Lab.L(text[status]);
      updateSlider(slider, output, Number(elapsed), elapsed + (zh ? ' 秒' : ' s'), spoken);
      dot.style.left = Math.min(time, duration - time) / halfway * 100 + '%';
      renderMessage('flight-status', status);
      const action = frame ? 'pausePulse'
        : reducedMotion.matches ? (time >= halfway && time < duration ? 'showReturn' : 'showArrival')
        : time === duration ? 'replayPulse' : time > 0 ? 'resumePulse' : 'sendPulse';
      const label = Lab.L(text[action]);
      if (button.textContent !== label) button.textContent = label;
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      time = Number(time.toFixed(2));
    }

    button.onclick = () => {
      if (frame) {
        stop();
      } else if (reducedMotion.matches) {
        time = time >= halfway && time < duration ? duration : halfway;
      } else {
        if (time >= duration) time = 0;
        const start = performance.now() - time * 1000;
        function advance(now) {
          time = Math.min(duration, (now - start) / 1000);
          frame = time < duration ? requestAnimationFrame(advance) : 0;
          render();
        }
        frame = requestAnimationFrame(advance);
      }
      render();
    };
    slider.oninput = () => {
      const requested = slider.valueAsNumber;
      stop();
      time = requested;
      render();
    };
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) stop();
      render();
    });
    Lab.onLang(render);
  }

  Lab.ready(() => {
    const quizHost = byId('reflection-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = quizHost.querySelector('.qtext');
    const next = quizHost.querySelector('.qnext');
    const feedback = quizHost.querySelector('.feedback');
    const explanation = quizHost.querySelector('.explain');
    question.tabIndex = -1;
    feedback.id = 'reflection-feedback';
    explanation.id = 'reflection-explanation';
    next.setAttribute('aria-describedby', 'reflection-feedback reflection-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target === next) question.focus();
      if (event.detail === 0 && event.target.matches('.opt') && !next.style.display) next.focus();
    });
    new MutationObserver(() => {
      feedback.dataset.readPara = JSON.stringify(feedback.textContent ? [readText(feedback.textContent)] : []);
      const result = question.querySelector('span[data-noread]');
      if (result) {
        result.removeAttribute('data-noread');
        result.dataset.readPara = JSON.stringify([readText(result.textContent)]);
      }
    }).observe(quizHost, { childList: true, subtree: true });
    const footer = document.querySelector('.lab-footer');
    if (footer) {
      // The neighboring entries are still in development. Give readers two published routes.
      for (const item of footerLinks) {
        const link = footer.querySelector(item.selector);
        if (!link) continue;
        link.setAttribute('href', item.href);
        for (const [element, copy] of [[link.querySelector('small'), item.label], [link.querySelector('b'), item.title]]) {
          element.textContent = element.dataset.en = copy.en;
          element.dataset.zh = copy.zh;
        }
      }
      const footerNote = footer.querySelector('p');
      if (footerNote) {
        footerNote.textContent = text.footer.en;
        footerNote.dataset.zh = text.footer.zh;
      }
      Lab.translate(footer);
    }

    const canvas = byId('mirror-canvas');
    const context = canvas.getContext('2d');
    if (!context) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    setupLunarPulse(reducedMotion);
    const foldInput = byId('fold');
    const aimInput = byId('aim');
    const notebookAim = byId('notebook-aim');
    const foldButtonLabel = byId('play-fold').firstElementChild;
    const aimArt = document.querySelector('.angle-art');
    const foldOutput = byId('fold-value');
    const aimOutput = byId('aim-value');
    const notebookOutput = byId('notebook-aim-value');
    const drag = document.createElement('span');
    drag.className = 'optic-drag';
    drag.setAttribute('aria-hidden', 'true');
    canvas.after(drag);

    const warm = '#ffe7ad';
    const cool = '#90f5ff';
    const point = [0, 0, 0];
    const benchProjection = { width: .94, rise: .92, slope: .10, depthX: -.15, depthY: .43 };
    const model = { angle: 42, fold: 0, faceOn: false, guide: true };
    const notebook = { pairs: [], message: null };
    let size;
    let pendingFrame = 0;
    let animation = null;
    let played = false;
    let foldInteracted = false;
    let missedStreak = false;
    let earnedStar = false;
    let pointer = null;
    let reverseMessage = null;
    let displayedAim = null;

    function position([x, y, z]) {
      const { x0, y0, scale } = size;
      if (model.faceOn) return [x0 + x * scale, y0 - y * scale];
      const { width, rise, slope, depthX, depthY } = benchProjection;
      return [x0 + scale * (width * x + depthX * z), y0 + scale * (slope * x - rise * y + depthY * z)];
    }

    function path(vertices) {
      context.beginPath();
      vertices.forEach(([x, y], index) => {
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
    }

    function line(vertices, color, width = 1, dash = []) {
      path(vertices);
      context.lineWidth = width;
      context.strokeStyle = color;
      context.setLineDash(dash);
      context.stroke();
      context.setLineDash([]);
    }

    function sheet(vertices, near, far, border) {
      const pixels = vertices.map(position);
      const gradient = context.createLinearGradient(0, size.y0 - size.scale * 1.5, 0, size.y0 + size.scale * .55);
      gradient.addColorStop(0, far);
      gradient.addColorStop(1, near);
      path(pixels);
      context.closePath();
      context.fillStyle = gradient;
      context.fill();
      context.lineWidth = 1;
      context.strokeStyle = border;
      context.stroke();
    }

    function disc([x, y], radius, fill, border, width = 1) {
      context.beginPath();
      context.arc(x, y, radius, 0, 2 * Math.PI);
      if (fill) {
        context.fillStyle = fill;
        context.fill();
      }
      if (border) {
        context.strokeStyle = border;
        context.lineWidth = width;
        context.stroke();
      }
    }

    function stageBase() {
      if (model.faceOn) {
        const left = position([-1.8, 0, 0]);
        const right = position([1.8, 0, 0]);
        line([[left[0], left[1] + 5], [right[0], right[1] + 5]], '#6284aa', 8);
        line([left, right], '#dcf0ff', 3);
        return;
      }
      const top = [[-1.84, 0, -.48], [1.84, 0, -.48], [1.84, 0, .71], [-1.84, 0, .71]];
      sheet([top[3], top[2], [1.84, -.12, .71], [-1.84, -.12, .71]], '#183657', '#7596ba', '#577394');
      sheet([top[1], top[2], [1.84, -.12, .71], [1.84, -.12, -.48]], '#314a66', '#537da1', '#577394');
      sheet(top, '#799cbd', '#294569', '#a5c3df');
      for (let x = -7; x <= 7; x++) {
        line([position([x / 4, 0, -.45]), position([x / 4, 0, .69])], '#b2d2ef45');
      }
      for (const z of [-.2, .04, .27, .50]) {
        line([position([-1.82, 0, z]), position([1.82, 0, z])], '#b2d2ef45');
      }
    }

    function screen() {
      const turn = radians(model.fold);
      const edge = [1.65 * Math.cos(turn), 0, 1.65 * Math.sin(turn)];
      const hinge = [0, 1.56, 0];
      // Fold about the normal. The wing moves, and the rays stay in the z = 0 plane.
      if (model.faceOn) {
        sheet([point, [-1.65, 0, 0], [-1.65, 1.56, 0], hinge], '#49688a34', '#9fbded16', '#9ebbd365');
        sheet([point, edge, [edge[0], 1.56, edge[2]], hinge], '#526d854a', '#a4c2ec21', '#a0bbd886');
        if (model.fold) {
          line([position([1.65, 0, 0]), position([1.65, 1.56, 0]), position(hinge)], '#a5c0e477', 1, [4, 5]);
        }
      } else {
        sheet([[-1.65, 0, 0], point, hinge, [-1.65, 1.56, 0]], '#82a6cf', '#f8f8fa', '#d6e8ff');
        sheet([point, edge, [edge[0], 1.56, edge[2]], hinge], '#6788b0', model.fold ? '#e9f0fc' : '#f8f8fa', '#d6e8ff');
        for (const height of [.38, .76, 1.14]) {
          line([position([-1.65, height, 0]), position([0, height, 0]), position([edge[0], height, edge[2]])], '#24466831');
        }
      }
      line([position(point), position([0, 1.64, 0])], model.faceOn ? '#c6ddf8' : '#25476c', 2, [5, 5]);
      const corner = [[.13, 0, 0], [.13, .13, 0], [0, .13, 0]].map(position);
      line(corner, model.faceOn ? '#c6ddf8' : '#23445f', 1.3);
    }

    function arrow(from, to, color, fraction) {
      const x = from[0] + (to[0] - from[0]) * fraction;
      const y = from[1] + (to[1] - from[1]) * fraction;
      const turn = Math.atan2(to[1] - from[1], to[0] - from[0]);
      context.save();
      context.translate(x, y);
      context.rotate(turn);
      path([[7, 0], [-4, -5], [-2, 0], [-4, 5]]);
      context.closePath();
      context.fillStyle = color;
      context.fill();
      context.strokeStyle = '#1e405e';
      context.lineWidth = 1.2;
      context.stroke();
      context.restore();
    }

    function beam(from, to, color, onPaper, progress) {
      if (!onPaper && !model.guide) return;
      if (onPaper) {
        line([from, to], '#233c5877', 8);
        line([from, to], color + '75', 9);
        line([from, to], color, 4);
        line([from, to], '#fffdf3', 1.5);
      } else {
        line([from, to], '#172c46', 5, [6, 6]);
        line([from, to], color, 2.2, [6, 6]);
      }
      arrow(from, to, color, .56);
      if (progress >= 0 && progress <= 1) {
        const head = from.map((value, i) => value + (to[i] - value) * progress);
        disc(head, 9, color + '56');
        disc(head, 4, '#fffdf4', color, 1.5);
      }
    }

    function angleArc(theta, color) {
      const arc = Array.from({ length: 16 }, (_, i) => {
        const turn = theta * i / 15;
        return position([.56 * Math.sin(turn), .56 * Math.cos(turn), 0]);
      });
      line(arc, color, 2);
    }

    function sceneLabel(key, anchor, onPaper) {
      const [x, y] = position(anchor);
      const label = Lab.L(text[key]);
      context.font = '700 14px Nunito, "Microsoft YaHei", sans-serif';
      const width = context.measureText(label).width + 13;
      context.beginPath();
      context.roundRect(x - width / 2, y - 10, width, 20, 6);
      context.fillStyle = onPaper ? '#eff5fc' : '#172b48';
      context.fill();
      context.fillStyle = onPaper ? '#213c5e' : '#e9f2ff';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(label, x, y);
    }

    function draw() {
      if (!size) return;
      context.clearRect(0, 0, size.width, size.height);
      context.lineJoin = 'round';
      context.lineCap = 'round';
      if (!model.faceOn) {
        const glow = context.createRadialGradient(size.x0, size.y0, 4, size.x0, size.y0, size.scale * 1.8);
        glow.addColorStop(0, '#346fa57d');
        glow.addColorStop(1, '#346fa500');
        context.fillStyle = glow;
        context.fillRect(0, 0, size.width, size.height);
        stageBase();
      }
      screen();
      if (model.faceOn) stageBase();

      const angle = radians(model.angle);
      const source = position([-1.43 * Math.sin(angle), 1.43 * Math.cos(angle), 0]);
      const bounce = position(point);
      const reflected = position([1.43 * Math.sin(angle), 1.43 * Math.cos(angle), 0]);
      const folded = model.fold > 0;
      if (model.faceOn && model.angle !== 0) {
        angleArc(-angle, warm);
        angleArc(angle, cool);
      }
      if (model.angle === 0) {
        // Both rays share the same line. Offset only the arrowheads so both directions are readable.
        line([source, bounce], '#233c58', 7);
        line([source, bounce], '#f9fcff', 3);
        arrow(source, bounce, warm, .66);
        arrow(bounce, reflected, cool, .66);
      } else {
        const lightPulse = animation?.pulse ?? -1;
        beam(source, bounce, warm, !folded || model.angle > 0, lightPulse);
        beam(bounce, reflected, cool, !folded || model.angle < 0, lightPulse - 1);
      }
      disc(bounce, 9, '#ffffff35');
      disc(bounce, 4, '#ffffff', '#223b5d', 1.5);
      disc(source, 15, '#192e4f', '#f8e6b0', 2);
      disc(source, 5, '#fff3c8');
      if (!model.faceOn) sceneLabel('paper', [-1.08, 1.43, 0], true);
      sceneLabel('mirror', [-1.28, -.25, 0], false);
      drag.style.left = source[0] + 'px';
      drag.style.top = source[1] + 'px';
    }

    function scheduleDraw() {
      if (pendingFrame || animation) return;
      pendingFrame = requestAnimationFrame(() => {
        pendingFrame = 0;
        if (!animation) draw();
      });
    }

    function resize() {
      const { width, height } = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const scale = Math.min(width / 4.12, (height - 82) / 2.34);
      size = { width, height, x0: width / 2, y0: height - 22 - .74 * scale, scale };
      scheduleDraw();
    }

    const pinnedIn = [...document.querySelectorAll('.pinned-in')];
    const pinnedOut = [...document.querySelectorAll('.pinned-out')];
    function renderNotebook() {
      pinnedIn.forEach((cell, index) => {
        const entry = notebook.pairs[index];
        cell.textContent = entry == null ? '…' : signed(entry);
        pinnedOut[index].textContent = entry == null ? '…' : signed(-entry);
      });
      renderMessage('notebook-status', notebook.message);
    }

    function showPlayState() {
      const snapshot = model.fold ? 'flatSnapshot' : 'foldSnapshot';
      const label = animation ? 'pause' : reducedMotion.matches ? snapshot : played ? 'replay' : 'play';
      // Keep the state label out of the shared static translator.
      foldButtonLabel.removeAttribute('data-zh');
      const value = Lab.L(text[label]);
      if (foldButtonLabel.textContent !== value) foldButtonLabel.textContent = value;
    }

    function render() {
      const magnitude = degrees(Math.abs(model.angle));
      const fold = Math.round(model.fold);
      const zh = Lab.lang === 'zh';
      const unit = zh ? ' 度' : ' degrees';
      const direction = model.angle === 0 ? (zh ? '沿法线' : ' along the normal')
        : model.angle > 0 ? (zh ? '，在法线左侧' : ' left of the normal') : (zh ? '，在法线右侧' : ' right of the normal');
      updateSlider(foldInput, foldOutput, fold, degrees(fold), fold + unit);
      const aimSpoken = Math.abs(model.angle) + unit + (zh && model.angle === 0 ? '，' : '') + direction;
      updateSlider(aimInput, aimOutput, model.angle, signed(model.angle), aimSpoken);
      updateSlider(notebookAim, notebookOutput, model.angle, signed(model.angle), aimSpoken);
      if (displayedAim !== model.angle) {
        displayedAim = model.angle;
        byId('scene-in').textContent = byId('scene-out').textContent = magnitude;
        byId('live-in').textContent = signed(model.angle);
        byId('live-out').textContent = signed(-model.angle);
        aimArt.style.setProperty('--angle', magnitude);
        aimArt.classList.toggle('is-right', model.angle < 0);
        aimArt.querySelector('.angle-in').textContent = aimArt.querySelector('.angle-out').textContent = magnitude;
      }
      const observation = model.angle === 0 ? 'straight' : !model.fold ? 'flat' : model.angle > 0 ? 'missed' : 'incomingMiss';
      renderMessage('bench-status', observation);
      renderMessage('recovered', earnedStar && !model.fold ? 'recovered' : null);
      renderMessage('reverse-status', reverseMessage);
      if (reducedMotion.matches) showPlayState();
      scheduleDraw();
    }

    function stopFold() {
      if (!animation) return;
      cancelAnimationFrame(animation.frame);
      animation = null;
      // Keep the displayed angle, slider and model identical after pausing.
      model.fold = Math.round(model.fold);
      render();
      showPlayState();
    }

    function setFold(value, manual) {
      const readingChanged = Math.round(value) !== Math.round(model.fold);
      if (value > 0 && model.angle > 0) missedStreak = true;
      if (manual && value === 0 && model.angle > 0 && missedStreak) earnedStar = true;
      model.fold = value;
      if (manual || readingChanged) render();
    }

    function startFold() {
      played = true;
      if (reducedMotion.matches) {
        setFold(model.fold ? 0 : 54, true);
        return;
      }
      const start = performance.now();
      animation = { frame: 0, pulse: -1 };
      setFold(0, false);
      showPlayState();
      function animate(now) {
        const elapsed = now - start;
        const progress = clamp((elapsed - 440) / 1650, 0, 1);
        const eased = progress * progress * (3 - 2 * progress);
        const angle = 54 * eased;
        animation.pulse = elapsed / 420 % 2.65;
        if (angle >= .5) setFold(angle, false);
        if (progress === 1) {
          animation = null;
          showPlayState();
        } else {
          animation.frame = requestAnimationFrame(animate);
        }
        draw();
      }
      animation.frame = requestAnimationFrame(animate);
    }

    function setAngle(angle) {
      model.angle = angle;
      if (angle > 0 && model.fold > 0) missedStreak = true;
      reverseMessage = null;
      render();
    }

    function chooseView(faceOn) {
      model.faceOn = faceOn;
      byId('bench-view').setAttribute('aria-pressed', String(!faceOn));
      byId('angle-view').setAttribute('aria-pressed', String(faceOn));
      scheduleDraw();
    }

    byId('bench-view').onclick = () => chooseView(false);
    byId('angle-view').onclick = () => chooseView(true);
    byId('play-fold').onclick = () => animation ? stopFold() : startFold();
    byId('flatten').onclick = () => {
      foldInteracted = true;
      stopFold();
      setFold(0, true);
    };
    foldInput.oninput = () => {
      const requestedFold = foldInput.valueAsNumber;
      foldInteracted = true;
      stopFold();
      setFold(requestedFold, true);
    };
    for (const slider of [aimInput, notebookAim]) {
      slider.oninput = () => {
        const requestedAngle = slider.valueAsNumber;
        foldInteracted = true;
        stopFold();
        setAngle(requestedAngle);
      };
    }
    byId('guide').onchange = event => {
      model.guide = event.target.checked;
      scheduleDraw();
    };
    byId('pin-pair').onclick = () => {
      if (notebook.pairs.length === 3) notebook.message = 'complete';
      else if (notebook.pairs.includes(model.angle)) notebook.message = 'repeated';
      else {
        notebook.pairs.push(model.angle);
        notebook.message = notebook.pairs.length === 3 ? 'complete' : 'pinned';
      }
      renderNotebook();
    };
    byId('clear-pairs').onclick = () => {
      notebook.pairs.length = 0;
      notebook.message = 'cleared';
      renderNotebook();
    };
    byId('reverse-ray').onclick = () => {
      stopFold();
      setAngle(-model.angle);
      reverseMessage = model.angle === 0 ? 'reversedZero' : 'reversed';
      renderMessage('reverse-status', reverseMessage);
    };
    byId('hear-angles').onclick = () => {
      const unit = Lab.lang === 'zh' ? '度' : ' degrees';
      const angle = Math.abs(model.angle) + unit;
      Lab.speak(Lab.fmt(liveValues, { i: angle, r: angle, f: Math.round(model.fold) + unit }));
    };

    drag.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0) return;
      foldInteracted = true;
      stopFold();
      drag.setPointerCapture(event.pointerId);
      const handle = drag.getBoundingClientRect();
      pointer = { id: event.pointerId, x: event.clientX - (handle.left + handle.width / 2), y: event.clientY - (handle.top + handle.height / 2) };
    };
    drag.onpointermove = event => {
      if (pointer?.id !== event.pointerId) return;
      const box = canvas.getBoundingClientRect();
      const screenX = (event.clientX - pointer.x - box.left - size.x0) / size.scale;
      const screenY = (event.clientY - pointer.y - box.top - size.y0) / size.scale;
      const x = model.faceOn ? screenX : screenX / benchProjection.width;
      const y = model.faceOn ? -screenY : (benchProjection.slope * x - screenY) / benchProjection.rise;
      const angle = Math.round(Math.atan2(-x, Math.max(y, .001)) * 180 / Math.PI);
      setAngle(clamp(angle, -75, 75));
    };
    drag.onlostpointercapture = () => { pointer = null; };

    Lab.onLang(() => {
      canvas.setAttribute('aria-label', Lab.L(text.image));
      byId('lunar-photo').alt = Lab.L(text.lunarPhoto);
      render();
      renderNotebook();
      showPlayState();
    });
    new ResizeObserver(resize).observe(canvas);
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) stopFold();
      showPlayState();
    });
    const intro = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      intro.disconnect();
      if (!reducedMotion.matches && !played && !foldInteracted) startFold();
    }, { threshold: .45 });
    intro.observe(canvas);
    const notebookIntro = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      notebookIntro.disconnect();
      if (!reducedMotion.matches) aimArt.classList.add('is-shining');
    }, { threshold: .5 });
    notebookIntro.observe(aimArt);
  });
})();
