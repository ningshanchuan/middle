(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const B = (en, zh) => ({ en, zh });
  const words = {
    front: B('Watch the outline of the hand and sleeve as the puppet waves.', '留意招手时手和衣袖的轮廓。'),
    back: B('The solid rod supports the body. The dashed rod reaches the wrist. The pale trail shows the wrist’s route from A to B.', '实线表示托住身体的杆，短划线表示连着手腕的杆。浅色点线标出手腕从 A 到 B 的路线。'),
    clear: B('The wrist attachment is outside the coat outline.', '手腕连接点露在衣服轮廓外。'),
    overlap: B('The wrist attachment lies over the coat. Where the pieces overlap, their outlines merge.', '手腕连接点落在衣服轮廓内。两片材料重叠时，轮廓会接在一起。'),
    pause: B('Pause', '暂停'),
    resume: B('Resume', '继续'),
    manual: B('Edited pose', '编辑中的姿势'),
    replay: B('Replay A to B', '重放 A 到 B'),
    step: B('Step from A to B', '分步播放 A 到 B'),
    still: B('Step through the motion or use the playback slider.', '可分步播放，也可拖动播放滑块。'),
    savedA: B('Pose A saved. Show it again with Show A.', '姿势 A 已保存。点“查看 A”可再次查看。'),
    savedB: B('Pose B saved. Replay to see the new greeting.', '姿势 B 已保存。重放可看新的招手动作。'),
    reset: B('The starting poses and settings are restored.', '已恢复起始姿势和设置。'),
    whole: B('Mark the elbow and compare it with the round handle on the backstage model.', '圈出肘部后，可与幕后模型里的圆形把手对照。'),
    elbow: B('The two pieces overlap at the ring. This is a likely turning point. A still photo cannot show its range of motion.', '圆圈处叠着两片材料，可能是转动点。单凭照片看不出它能转多大角度。'),
    cuff: B('Look along the cuff for a row of small cutouts. These openings would let light pass through.', '沿着袖口找一排小孔。演出时，灯光能从孔里透出来。'),
    photoMissing: B('The photo could not load. You can open the file record below.', '照片未能加载。可以打开下方的原图记录。'),
    film: B('Chinese shadow puppetry, UNESCO film', '联合国教科文组织影片《中国皮影戏》'),
    loadFilm: B('Load UNESCO’s film', '加载联合国教科文组织影片'),
    closeFilm: B('Close the film', '关闭影片')
  };

  const quiz = [
    {
      q: B('Where do performers hold the puppet?', '表演时，艺人把影人放在哪里？'),
      options: [B('Between the lamp and the screen', '灯和幕布之间'), B('Behind the audience', '观众身后'), B('On the audience side of the screen', '幕布朝向观众的一侧')],
      answer: 0,
      explain: B('The lamp lights the cloth from behind. The puppet blocks part of that light.', '灯从后方照亮幕布，影人挡住一部分光。')
    }, {
      q: B('Which part lets the forearm turn relative to the upper arm?', '哪一部位让前臂能相对上臂转动？'),
      options: [B('The screen', '幕布'), B('The elbow joint', '肘关节'), B('The end of the braid', '辫梢')],
      answer: 1,
      explain: B('The two arm pieces meet at the elbow and can turn around that point.', '上臂和前臂在肘部相连，可以绕这个点转动。')
    }, {
      q: B('What does the dashed rod attach to in the model?', '模型里，用短划线画出的杆连在哪里？'),
      options: [B('The waist', '腰部'), B('The head', '头部'), B('The wrist', '手腕')],
      answer: 2,
      explain: B('The wrist rod guides the hand. The separate body rod supports the figure.', '连在手腕上的杆带动手，另一根杆托住身体。')
    }, {
      q: B('With the upper arm held still, what can bending the elbow change?', '上臂不动时，弯肘会改变什么？'),
      options: [B('Where the wrist is', '手腕的位置'), B('The position of the shoulder', '肩的位置'), B('The length of the forearm', '前臂的长度')],
      answer: 0,
      explain: B('The wrist follows an arc around the elbow. The forearm keeps its length.', '手腕绕肘划过一段圆弧，前臂长度不变。')
    }, {
      q: B('Which detail in the Shaanxi photo suggests a place where the arm might turn?', '陕西皮影照片中的哪处细节提示手臂可能在此转动？'),
      options: [B('The face pattern', '脸上的花纹'), B('The overlap where the upper arm meets the sleeve', '上臂与宽袖相叠的地方'), B('The end of the long braid', '长辫的末端')],
      answer: 1,
      explain: B('The overlap is evidence for a possible joint. The photo captures just one pose.', '两片相叠的位置可能是关节。照片只记录了一个姿势。')
    }, {
      q: B('Why can the hand be harder to see when it crosses the coat?', '手移到衣服前面时，为什么有时看不清？'),
      options: [B('The arm pieces become shorter', '手臂的皮片变短了'), B('The screen moves away', '幕布移远了'), B('The hand and coat overlap, joining their outlines', '手和衣服的影子重叠，轮廓连在一起')],
      answer: 2,
      explain: B('With the hand away from the coat, the lit gap can help its outline stand out.', '手移出衣服轮廓后，亮处可以把两者的边缘隔开。')
    }, {
      q: B('What would help you decide whether a revised greeting is clearer?', '怎样判断改过的招手动作是否更清楚？'),
      options: [B('Replay both versions from the audience side and compare the hand outlines', '从观众视角重放两版，比较手的轮廓'), B('Count the holes in the sleeve', '数袖子上的小孔'), B('Look only at the rod while the puppet is still', '影人不动时，只看操纵杆')],
      answer: 0,
      explain: B('The audience view lets you see whether the hand’s motion is easy to follow.', '观众视角能看出手的动作是否容易辨认。')
    }
  ];

  Lab.ready(() => {
    // The catalog omits upcoming entries from its active list until publication.
    const crumb = document.querySelector('.lab-nav .crumb');
    if (crumb && !Lab.topic) {
      const entry = Lab.subject?.all.find(topic => topic.id === document.body.dataset.topic);
      if (entry) {
        const trail = document.createElement('span');
        trail.className = 't';
        const name = document.createElement('span');
        name.textContent = entry.en;
        name.dataset.zh = entry.zh;
        trail.append('/ ', name);
        crumb.append(trail);
        Lab.onLang(() => { document.title = Lab.L(entry) + ' · ' + Lab.L(Lab.UI.home); });
      }
    }
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const svg = $('puppet-svg');
    const theater = svg.closest('.theater');
    const shoulderRange = $('shoulder-range');
    const elbowRange = $('elbow-range');
    const timeRange = $('pose-time');
    const upperHandle = $('upper-handle');
    const wristHandle = $('wrist-handle');
    const rigid = $('rigid-elbow');
    const still = $('still-mode');
    const replayButton = $('pose-replay');
    const pauseButton = $('pose-pause');
    const upperArm = $('upper-arm');
    const forearm = $('forearm');
    const rodShadow = $('hand-rod-line');
    const wristRod = $('hand-rod');
    const shoulderValue = $('shoulder-value');
    const elbowValue = $('elbow-value');
    const timeValue = $('time-value');
    const manualPose = $('manual-pose');
    const handNote = $('hand-note');
    const graphCurve = $('graph-curve');
    const graphHeight = $('graph-height');
    const graphPoint = $('graph-point');
    const coat = new Path2D($('coat-outline').getAttribute('d'));
    const geometry = document.createElement('canvas').getContext('2d');
    const shoulder = { x: 275, y: 140 };
    const upperLength = 51;
    const forearmLength = 53;
    const duration = 1800;
    const wavePeriod = 600;
    const revealAt = duration + 2 * wavePeriod;
    const graphX = fraction => 4 + fraction * 292;
    const graphY = wrist => 44 + (wrist.y - shoulder.y) * 38 / (upperLength + forearmLength);
    const defaults = { a: [27, 12], b: [69, 83] };
    const poses = { ...defaults };

    let pose = poses.a;
    let progress = 0;
    let scrubPosition = 0;
    let backstage = false;
    let motion = null;
    let animationFrame = 0;
    let drag = null;
    let openingPending = !reducedMotion.matches;
    let photoDetail = 'whole';
    let photoAvailable = true;
    let message = reducedMotion.matches ? words.still : null;
    still.checked = reducedMotion.matches;

    const setText = (node, pair) => {
      const text = pair ? Lab.L(pair) : '';
      if (node.dataset.currentText !== text) {
        node.dataset.currentText = text;
        node.textContent = text;
      }
    };
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const extend = (point, angle, length) => {
      const radians = angle * Math.PI / 180;
      return { x: point.x - length * Math.sin(radians), y: point.y + length * Math.cos(radians) };
    };
    const effective = ([lift, bend]) => [lift, rigid.checked ? 0 : bend];
    const arm = (angles, origin = shoulder, scale = 1) => {
      const [lift, bend] = effective(angles);
      const elbow = extend(origin, lift, upperLength * scale);
      const wrist = extend(elbow, lift + bend, forearmLength * scale);
      return { lift, bend, elbow, wrist };
    };
    const at = point => `${point.x} ${point.y}`;
    const joint = (point, angle = 0) => `translate(${at(point)}) rotate(${angle})`;
    const sample = fraction => {
      const eased = fraction * fraction * (3 - 2 * fraction);
      return poses.a.map((start, index) => start + (poses.b[index] - start) * eased);
    };
    const degreeText = angle => String(Math.round(angle)) + '°';
    const angleSpeech = angle => Lab.lang === 'zh' ? `${Math.round(angle)} 度` : `${Math.round(angle)} degrees`;
    const timeText = (fraction, spoken = false) => {
      const seconds = (fraction * duration / 1000).toFixed(2);
      return `${seconds} ${Lab.lang === 'zh' ? '秒' : spoken ? 'seconds' : 's'}`;
    };

    function draw() {
      const { lift, bend, elbow, wrist } = arm(drag?.pose || pose);
      upperArm.setAttribute('transform', joint(shoulder, lift));
      forearm.setAttribute('transform', joint(elbow, lift + bend));
      upperHandle.setAttribute('transform', joint(elbow));
      wristHandle.setAttribute('transform', joint(wrist));
      const rod = `M115 335L${at(wrist)}`;
      rodShadow.setAttribute('d', rod);
      wristRod.setAttribute('d', rod);
      $('joint-arc').setAttribute('d', bend ? `M${at(extend(elbow, lift, 30))}A30 30 0 0 1 ${at(extend(elbow, lift + bend, 30))}` : '');
      shoulderRange.value = Math.round(lift);
      elbowRange.value = Math.round(bend);
      shoulderRange.setAttribute('aria-valuetext', angleSpeech(lift));
      elbowRange.setAttribute('aria-valuetext', angleSpeech(bend));
      if (shoulderValue.textContent !== degreeText(lift)) shoulderValue.textContent = degreeText(lift);
      if (elbowValue.textContent !== degreeText(bend)) elbowValue.textContent = degreeText(bend);
      const shownProgress = drag?.moved ? null : progress;
      timeRange.value = Math.round(scrubPosition * 100);
      timeValue.hidden = shownProgress === null;
      manualPose.hidden = shownProgress !== null;
      const elapsed = timeText(scrubPosition);
      if (timeValue.textContent !== elapsed) timeValue.textContent = elapsed;
      timeRange.setAttribute('aria-valuetext', timeText(scrubPosition, true));
      const y = graphY(wrist);
      graphHeight.setAttribute('d', `M4 ${y}H296`);
      const x = graphX(scrubPosition);
      graphPoint.setAttribute('d', shownProgress === null ? '' : `M${x} ${y - 4}l4 4-4 4-4-4Z`);
      const overlaps = geometry.isPointInPath(coat, wrist.x, wrist.y);
      setText(handNote, overlaps ? words.overlap : words.clear);
    }

    function drawSavedPoses() {
      for (const key of ['a', 'b']) {
        const origin = { x: 76, y: 33 };
        const { elbow, wrist } = arm(poses[key], origin, .46);
        $(`slot-arm-${key}`).setAttribute('d', `M${at(origin)}L${at(elbow)}L${at(wrist)}`);
        $(`slot-hand-${key}`).setAttribute('cx', wrist.x);
        $(`slot-hand-${key}`).setAttribute('cy', wrist.y);
      }
      const track = Array.from({ length: 41 }, (_, index) => {
        const fraction = index / 40;
        return { fraction, wrist: arm(sample(fraction)).wrist };
      });
      $('wrist-trail').setAttribute('d', 'M' + track.map(({ wrist }) => at(wrist)).join('L'));
      graphCurve.setAttribute('d', 'M' + track.map(({ fraction, wrist }) => `${graphX(fraction)} ${graphY(wrist)}`).join('L'));
    }

    function syncControls() {
      theater.classList.toggle('backstage', backstage);
      theater.classList.toggle('still', still.checked);
      $('view-front').setAttribute('aria-pressed', String(!backstage));
      $('view-back').setAttribute('aria-pressed', String(backstage));
      wristHandle.classList.toggle('locked', rigid.checked);
      elbowRange.disabled = rigid.checked;
      pauseButton.setAttribute('aria-disabled', String(!motion));
      setText(replayButton, still.checked ? words.step : words.replay);
      setText(pauseButton, motion?.paused ? words.resume : words.pause);
      setText($('stage-caption'), backstage ? words.back : words.front);
      setText($('pose-message'), message);
    }

    function stopMotion() {
      openingPending = false;
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      motion = null;
    }

    function tick(now) {
      if (!motion || motion.paused) return;
      motion.elapsed += motion.last === null ? 0 : now - motion.last;
      motion.last = now;
      const { elapsed, intro } = motion;
      let fraction = Math.min(1, elapsed / duration);
      if (intro && elapsed > duration && elapsed < revealAt) {
        fraction = 1 - .18 * (1 - Math.cos((elapsed - duration) * 2 * Math.PI / wavePeriod));
      }
      seek(fraction);
      if (elapsed < (intro ? revealAt : duration)) {
        animationFrame = requestAnimationFrame(tick);
      } else {
        if (intro) backstage = true;
        stopMotion();
        syncControls();
      }
    }

    function seek(fraction) {
      progress = fraction;
      scrubPosition = fraction;
      pose = sample(fraction);
      draw();
    }

    function play(intro = false) {
      endDrag();
      stopMotion();
      message = still.checked ? words.still : null;
      if (still.checked) {
        seek(progress === null || progress >= 1 ? 0 : Math.min(1, Math.round((progress + .2) * 100) / 100));
      } else {
        seek(0);
        motion = { intro, elapsed: 0, last: null, paused: false };
        animationFrame = requestAnimationFrame(tick);
      }
      syncControls();
    }

    function togglePause() {
      endDrag();
      if (!motion) return;
      motion.paused = !motion.paused;
      motion.last = null;
      if (motion.paused) cancelAnimationFrame(animationFrame);
      else animationFrame = requestAnimationFrame(tick);
      syncControls();
    }

    function view(back) {
      endDrag();
      openingPending = false;
      if (motion?.intro) stopMotion();
      backstage = back;
      syncControls();
    }

    function edit(nextPose) {
      stopMotion();
      pose = nextPose;
      progress = null;
      message = still.checked ? words.still : null;
      draw();
      syncControls();
    }

    function show(key) {
      endDrag();
      stopMotion();
      seek(key === 'a' ? 0 : 1);
      syncControls();
    }

    function focusStage(control) {
      $('puppet-stage').scrollIntoView();
      control.focus({ preventScroll: true });
    }

    function save(key) {
      endDrag();
      stopMotion();
      poses[key] = effective(pose).map(Math.round);
      message = key === 'a' ? words.savedA : words.savedB;
      drawSavedPoses();
      show(key);
    }

    function reset() {
      endDrag();
      stopMotion();
      Object.assign(poses, defaults);
      backstage = false;
      rigid.checked = false;
      still.checked = reducedMotion.matches;
      message = words.reset;
      drawSavedPoses();
      seek(0);
      syncControls();
    }

    const toPoint = event => new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const bearing = (origin, point) => Math.atan2(origin.x - point.x, point.y - origin.y) * 180 / Math.PI;
    const angleDelta = (angle, from) => ((angle - from + 540) % 360) - 180;

    function startDrag(event, index) {
      if (!event.isPrimary || event.button !== 0 || drag || !backstage || (index === 1 && rigid.checked)) return;
      event.preventDefault();
      openingPending = false;
      if (motion) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        motion.last = null;
      }
      const point = toPoint(event);
      const origin = index === 0 ? shoulder : arm(pose).elbow;
      drag = { id: event.pointerId, target: event.currentTarget, pose, index, point, origin, angle: bearing(origin, point), moved: false };
      drag.target.setPointerCapture(drag.id);
      syncControls();
    }

    function moveDrag(event) {
      if (!drag || drag.id !== event.pointerId) return;
      const point = toPoint(event);
      if (!drag.moved && Math.hypot(point.x - drag.point.x, point.y - drag.point.y) < 4) return;
      const delta = angleDelta(bearing(drag.origin, point), drag.angle);
      const changed = Math.round(pose[drag.index] + delta);
      drag.moved = true;
      drag.pose = [...pose];
      drag.pose[drag.index] = drag.index === 0 ? clamp(changed, -35, 115) : clamp(changed, 0, 110);
      draw();
    }

    function endDrag(event, apply = false) {
      if (!drag || (event && drag.id !== event.pointerId)) return;
      const { id, target, pose: preview, moved } = drag;
      drag = null;
      if (target.hasPointerCapture(id)) target.releasePointerCapture(id);
      if (apply && moved) edit(preview);
      else {
        draw();
        if (motion && !motion.paused) animationFrame = requestAnimationFrame(tick);
      }
    }

    [upperHandle, wristHandle].forEach((handle, index) => {
      handle.addEventListener('pointerdown', event => startDrag(event, index));
      handle.addEventListener('pointermove', moveDrag);
      handle.addEventListener('pointerup', event => endDrag(event, true));
      handle.addEventListener('pointercancel', event => endDrag(event));
      handle.addEventListener('lostpointercapture', event => endDrag(event));
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') endDrag(); });
    window.addEventListener('blur', () => endDrag());
    document.addEventListener('visibilitychange', () => { if (motion) motion.last = null; });

    $('view-front').onclick = () => view(false);
    $('view-back').onclick = () => view(true);
    replayButton.onclick = () => play();
    pauseButton.onclick = togglePause;
    $('pose-reset').onclick = reset;
    $('fold-arm').onclick = () => { view(false); edit([-12, 15]); };
    $('stage-return').onclick = event => {
      event.preventDefault();
      view(false);
      focusStage($('view-front'));
    };
    $('try-angles').onclick = event => {
      event.preventDefault();
      view(true);
      rigid.checked = false;
      drawSavedPoses();
      edit([69, 0]);
      focusStage(elbowRange);
    };
    for (const key of ['a', 'b']) {
      $(`show-${key}`).onclick = () => {
        message = still.checked ? words.still : null;
        show(key);
      };
      $(`save-${key}`).onclick = () => save(key);
    }
    shoulderRange.oninput = () => {
      const value = +shoulderRange.value;
      endDrag();
      edit([value, pose[1]]);
    };
    elbowRange.oninput = () => {
      const value = +elbowRange.value;
      endDrag();
      edit([pose[0], value]);
    };
    timeRange.oninput = () => {
      const fraction = +timeRange.value / 100;
      endDrag();
      stopMotion();
      message = still.checked ? words.still : null;
      seek(fraction);
      syncControls();
    };
    rigid.onchange = () => {
      endDrag();
      openingPending = false;
      if (motion?.intro) stopMotion();
      drawSavedPoses();
      draw();
      syncControls();
    };
    still.onchange = () => {
      endDrag();
      if (still.checked) stopMotion();
      message = still.checked ? words.still : null;
      syncControls();
    };
    reducedMotion.addEventListener('change', event => {
      if (!event.matches) return;
      still.checked = true;
      still.onchange();
    });

    const artifactImage = $('artifact-img');
    const photoButtons = [...document.querySelectorAll('.artifact-controls button')];
    function showDetail(detail) {
      photoDetail = detail;
      $('artifact-picture').dataset.detail = detail;
      $('cuff-study').hidden = detail !== 'cuff';
      for (const button of photoButtons) button.setAttribute('aria-pressed', String(button.dataset.detail === detail));
      setText($('artifact-note'), photoAvailable ? words[detail] : words.photoMissing);
    }
    for (const button of photoButtons) button.onclick = () => showDetail(button.dataset.detail);
    function missingPhoto() {
      photoAvailable = false;
      $('artifact-picture').hidden = true;
      for (const button of photoButtons) button.disabled = true;
      showDetail('whole');
    }
    artifactImage.addEventListener('error', missingPhoto);
    if (artifactImage.complete && !artifactImage.naturalWidth) missingPhoto();

    const filmButton = $('play-film');
    const player = $('film-player');
    const syncFilm = () => {
      const iframe = player.querySelector('iframe');
      if (iframe) iframe.title = Lab.L(words.film);
      filmButton.setAttribute('aria-expanded', String(!!iframe));
      setText(filmButton, iframe ? words.closeFilm : words.loadFilm);
    };
    filmButton.onclick = () => {
      if (player.firstElementChild) {
        player.replaceChildren();
        syncFilm();
        return;
      }
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube.com/embed/8-mzqxZNp2g';
      iframe.title = Lab.L(words.film);
      iframe.allowFullscreen = true;
      iframe.allow = 'encrypted-media; picture-in-picture';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      player.append(iframe);
      syncFilm();
    };

    const localizedAttrs = [...document.querySelectorAll('[data-label-zh], [data-alt-zh]')].map(node => {
      const attribute = node.hasAttribute('data-alt-zh') ? 'alt' : 'aria-label';
      return { node, attribute, pair: B(node.getAttribute(attribute), node.dataset.altZh || node.dataset.labelZh) };
    });
    // Include collapsed panels and one-word labels. The photo credit is read as one caption.
    const staticCopy = [...document.querySelectorAll('main [data-zh], header.puppet-title [data-zh]')]
      .filter(node => !node.closest('[data-read-live], .light-labels, .artifact-figure figcaption span'))
      .map(node => B(node.dataset.en || node.textContent.trim(), node.dataset.zh));
    const lightLabels = [...document.querySelectorAll('.light-labels [data-zh]')];
    const lightKey = B(
      lightLabels.map(node => node.dataset.en || node.textContent).join(', '),
      lightLabels.map(node => node.dataset.zh).join('、')
    );
    const clipRows = pairs => pairs.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
    const feedbackFor = q => B(
      Lab.UI.wrong.en + q.options[q.answer].en,
      Lab.UI.wrong.zh + q.options[q.answer].zh
    );
    Lab.readAll(() => clipRows([
      ...Object.values(words).filter(pair => pair !== words.film), ...staticCopy, lightKey,
      B('CC0 1.0', 'CC0 1.0'), Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
    ]));
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(clipRows(quiz.flatMap(item => [item.q, ...item.options, item.explain, feedbackFor(item)])));
    }
    const quizBody = $('quiz-body');
    Lab.quiz(quizBody, quiz, { count: quiz.length });
    const quizFeedback = quizBody.querySelector('.feedback');
    const quizQuestion = quizBody.querySelector('.qtext');
    function markQuizLive() {
      quizQuestion.querySelectorAll('[data-noread]').forEach(node => {
        node.setAttribute('data-read-live', '');
        node.removeAttribute('data-noread');
      });
      quizQuestion.toggleAttribute('data-read-live', !!quizQuestion.querySelector('span[data-read-live]'));
    }
    markQuizLive();
    const quizExplanation = quizBody.querySelector('.explain');
    quizFeedback.classList.add('pline');
    quizFeedback.tabIndex = quizQuestion.tabIndex = -1;
    quizExplanation.id = 'puppet-quiz-explanation';
    quizFeedback.setAttribute('aria-describedby', quizExplanation.id);
    quizBody.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizFeedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) { markQuizLive(); quizQuestion.focus(); }
    });

    Lab.onLang(() => {
      for (const { node, attribute, pair } of localizedAttrs) node.setAttribute(attribute, Lab.L(pair));
      // Lab's static translator restores the initial labels before calling onLang.
      for (const id of ['pose-replay', 'pose-pause', 'stage-caption', 'artifact-note', 'play-film', 'hand-note']) delete $(id).dataset.currentText;
      markQuizLive();
      syncFilm();
      showDetail(photoDetail);
      syncControls();
      draw();
    });

    drawSavedPoses();
    if (openingPending && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (openingPending) play(true);
      });
      observer.observe(svg);
    } else if (openingPending) {
      play(true);
    }
  });
})();
