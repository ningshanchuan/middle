(() => {
  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const lessonTitle = pair('Make a Drawing Take a Step', '让一幅画迈出一步');
  const text = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    earlier: pair('Previous frame', '上一帧'),
    later: pair('Next frame', '下一帧'),
    handle: pair('Move the selected pose', '移动选中的姿势'),
    key: pair('Key pose', '关键姿势'),
    both: pair('Play both', '并排播放'),
    pauseBoth: pair('Pause both', '暂停两版'),
    replay: pair('Play both lights', '播放两个亮点'),
    pauseLights: pair('Pause lights', '暂停亮点'),
    finished: pair('Loop complete. Play both versions to see your edit in action.', '短片完成了。并排播放两版，看看修改的效果。'),
    changeFirst: pair('Change a pose or hold first.', '先改一个姿势或它的停留帧数。'),
    noteFirst: pair('Add a sentence about what your change does.', '写一句话，说说修改带来了什么效果。'),
    restored: pair('Original poses, holds, and playback rate restored.', '已恢复原版的姿势、停留帧数和播放帧率。'),
    voice: pair('Read-aloud voice', '朗读声音'),
    fullscreen: pair('Full screen', '全屏'),
    leaveFullscreen: pair('Exit full screen', '退出全屏'),
    standard: pair('Chinese arts curriculum · Film and digital media, Grades 7–9', '中国义务教育艺术课程标准 · 第四学段影视（含数字媒体艺术）')
  };

  const cues = [
    {name: pair('Gather', '预备'), key: true, cue: pair('The fox lowers its body before moving forward.', '狐狸压低身体，为迈步做准备。')},
    {name: pair('Lift', '抬爪'), cue: pair('The front paw leaves the paper while the back legs push.', '前爪离开纸面，后腿向后蹬。')},
    {name: pair('Reach', '伸爪'), key: true, cue: pair('The paw reaches past the edge before it touches down.', '前爪先伸出纸边，随后才落地。')},
    {name: pair('Cross', '越过'), cue: pair('The body follows the paw across the paper edge.', '身体随着前爪越过纸边。')},
    {name: pair('Land', '落地'), key: true, cue: pair('The front paw plants. The body dips as the weight shifts.', '前爪落地，身体的重量前移，身子也往下一沉。')},
    {name: pair('Settle', '站稳'), cue: pair('The body comes back up. The fox blinks before the loop restarts.', '狐狸抬起身子、眨眨眼，短片就从头播放。')}
  ];

  // Poses control the illustrated body, while holds repeat a pose for extra frames.
  const initial = [
    {x:252, dy:10, lean:9, fore:-10, hind:-9, frontLift:10, backLift:10, tail:12, stretch:.95, nod:3, blink:0, hold:4},
    {x:294, dy:-7, lean:-9, fore:2, hind:-23, frontLift:27, backLift:0, tail:4, stretch:1.08, nod:-3, blink:0, hold:0},
    {x:369, dy:-26, lean:-10, fore:42, hind:-25, frontLift:25, backLift:14, tail:-8, stretch:1.17, nod:0, blink:0, hold:0},
    {x:436, dy:-15, lean:0, fore:26, hind:2, frontLift:12, backLift:24, tail:-13, stretch:1.06, nod:4, blink:0, hold:0},
    {x:486, dy:10, lean:13, fore:13, hind:19, frontLift:10, backLift:10, tail:1, stretch:.92, nod:-3, blink:0, hold:1},
    {x:519, dy:0, lean:0, fore:4, hind:8, frontLift:0, backLift:0, tail:16, stretch:1, nod:-6, blink:1, hold:6}
  ];

  const between = (start, end, t) => {
    const ease = t * t * (3 - 2 * t);
    const pose = {};
    for (const prop of Object.keys(start)) {
      if (prop !== 'hold') pose[prop] = start[prop] + (end[prop] - start[prop]) * (prop === 'x' ? t : ease);
    }
    return pose;
  };
  function compile(poses) {
    return poses.flatMap((pose, index) => {
      const frames = Array.from({length: pose.hold + 1}, () => ({pose, index, exact: true}));
      const next = poses[index + 1];
      if (next) {
        for (let j = 1; j < 4; j++) frames.push({pose: between(pose, next, j / 4), index, exact: false});
      }
      return frames;
    });
  }

  const quiz = [
    {
      q: pair('The fox moves a little while the view stays wide. What changed?', '镜头一直是全景，狐狸向前挪了一点。发生了什么变化？'),
      options: [pair('The drawing changed from frame to frame.', '相邻两帧里的画变了。'), pair('The editor cut to a close-up.', '剪辑师切到了特写镜头。'), pair('The screen played a different sound.', '画面配上了另一种声音。')],
      answer: 0,
      explain: pair('A shot can contain many frames. Here, successive drawings move the fox within the same shot.', '一个镜头可以包含许多帧。这里是同一镜头里相邻的画面发生了变化，让狐狸动了起来。')
    },
    {
      q: pair('Which drawings would make the best starting plan for a jump?', '计划画一个跳跃动作，先画哪一组最合适？'),
      options: [pair('Three copies of the standing pose.', '三张一模一样的站立姿势。'), pair('Crouch, midair, and land.', '下蹲、腾空和落地。'), pair('Three slightly different drawings of the ground.', '三张略有不同的地面图。')],
      answer: 1,
      explain: pair('Those key poses show how the jump begins, travels, and ends. In-betweens connect them.', '这些关键姿势交代了跳跃的起点、过程和终点。中间帧负责把它们连起来。')
    },
    {
      q: pair('The frame rate stays the same. The fox travels farther between two frames. How does that movement look?', '帧率不变，狐狸在相邻两帧之间移动得更远。这段动作看起来会怎样？'),
      options: [pair('The fox appears to move more slowly.', '狐狸看起来动得更慢。'), pair('The interval lasts longer.', '这段动作花的时间更长。'), pair('The fox appears to move faster.', '狐狸看起来动得更快。')],
      answer: 2,
      explain: pair('The fox moves farther in the same amount of time. That makes this part look faster.', '同样长的时间里，狐狸走过了更长的距离，所以这一段看起来更快。')
    },
    {
      q: pair('At 16 frames per second, how much time do eight extra hold frames add?', '每秒播放 16 帧时，额外停留 8 帧会增加多少时间？'),
      options: [pair('One full second.', '一整秒。'), pair('Half a second.', '半秒。'), pair('Two seconds.', '两秒。')],
      answer: 1,
      explain: pair('Eight frames take half of a second at sixteen frames per second. The drawing stays the same during the hold.', '每秒有 16 帧，8 帧就占半秒。停留时，显示的还是同一张画。')
    },
    {
      q: pair('A paw seems to jump sideways in one spot. Which tool helps you see the uneven gap?', '前爪在某处看起来突然横移了一大截。用哪个工具方便找出这段不均匀的间距？'),
      options: [pair('Onion skinning.', '洋葱皮功能。'), pair('A louder sound effect.', '更响的音效。'), pair('A cut to another scene.', '切换到另一个场景。')],
      answer: 0,
      explain: pair('Onion skinning overlays faint outlines of nearby poses, so you can compare the paw positions.', '洋葱皮会叠出相邻姿势的淡轮廓，方便你对比前爪的位置。')
    },
    {
      q: pair('You want to test the effect of a longer landing hold. Which settings should stay the same?', '你想看看加长落地停留有什么效果。哪些条件应该保持一致？'),
      options: [pair('Only the stage color.', '只保持舞台颜色。'), pair('Only the name of the character.', '只保持角色名字。'), pair('The drawings, frame rate, and other holds.', '画面、帧率和其他姿势的停留时长。')],
      answer: 2,
      explain: pair('Keep every other setting fixed to isolate the effect of the extra frames.', '保持其他设置不变，就能单独看到额外停留帧的效果。')
    },
    {
      q: pair('A light travels 100 units in five equal intervals. Which pattern gives the slowest start?', '一个亮点用五段等长的时间走过 100 个单位。哪组间距让它起步最慢？'),
      options: [pair('8, 12, 24, 32, and 24 units.', '8、12、24、32、24 个单位。'), pair('20 units in every interval.', '每段都是 20 个单位。'), pair('32, 24, 20, 16, and 8 units.', '32、24、20、16、8 个单位。')],
      answer: 0,
      explain: pair('The first gap is only eight units. That light covers less distance in its first interval.', '这组的第一个间距只有 8 个单位，所以亮点在第一段时间内走得最短。')
    },
    {
      q: pair('Which note explains how an edit changes the feel of a step?', '哪条笔记说明了修改如何改变脚步的感觉？'),
      options: [pair('My loop is called Fox Step.', '我的短片叫《狐狸迈步》。'), pair('I held the landing longer so the step felt heavier.', '我让落地姿势多停几帧，让脚步显得更沉。'), pair('I clicked the play button twice.', '我按了两次播放键。')],
      answer: 1,
      explain: pair('This note names the exact edit and its effect. It gives the viewer something to look for.', '这条笔记说清了改了哪里，也说明了想达到什么效果。观众知道该留意什么。')
    }
  ];

  Lab.ready(() => {
    const lang = Lab.L;
    const footerStandard = document.querySelector('.lab-footer > p');
    // Shared navigation omits upcoming topics from the catalog. The direct lesson URL still works.
    if (!Lab.topic) {
      const crumb = document.querySelector('.lab-nav .crumb');
      crumb?.insertAdjacentHTML('beforeend', `<span class="t">/ <span data-zh="${lessonTitle.zh}">${lessonTitle.en}</span></span>`);
      footerStandard?.insertAdjacentHTML('beforebegin', `<div class="pn">
        <a class="card prev" href="film-editing-studio.html" data-lab-link>
          <small data-zh="延伸探索">Related lesson</small><b data-zh="电影剪辑工作台">Film Editing Studio</b>
        </a>
        <a class="card next" href="../index.html#art" data-lab-link>
          <small data-zh="全部主题">All topics</small><b data-zh="美术">Visual Art</b>
        </a>
      </div>`);
      if (crumb) Lab.translate(crumb);
      if (footerStandard) Lab.translate(footerStandard.parentElement);
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const originalFrames = compile(initial);
    let poses = initial.map(pose => ({...pose}));
    let frames = compile(poses);
    let selected = 0;
    let frame = 0;
    let compareFrame = 0;
    let rate = 16;
    let onion = false;
    let finishState = '';
    const mainCanvas = $('fox-stage');
    const editCanvas = $('pose-stage');
    const originalCanvas = $('original-stage');
    const revisionCanvas = $('revision-stage');
    const stageHandle = $('pose-handle');
    const editorHandle = $('edit-handle');
    const scrub = $('scrub');
    const poseTitle = $('pose-title');
    const poseCue = $('pose-cue');
    const note = $('choice');
    const spacingInput = $('spacing-range');
    const fields = [
      {input: $('pose-x'), output: $('x-value'), prop: 'x'},
      {input: $('pose-y'), output: $('y-value'), prop: 'dy'},
      {input: $('hold'), output: $('hold-value'), prop: 'hold'},
      {input: $('rate'), output: $('rate-value')}
    ];
    const cards = cues.map(({key}, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pose-card';
      button.innerHTML = `<canvas class="pose-thumb" aria-hidden="true" data-nofs></canvas><span class="pose-number">${index+1}</span><span class="pose-name"></span>${key ? '<span class="key-mark" aria-hidden="true">◆</span>' : ''}`;
      button.addEventListener('click', () => inspectPose(index));
      $('pose-strip').appendChild(button);
      return button;
    });
    const trackPositions = [0, 20, 40, 60, 80, 100];
    const slowerPositions = [0, 8, 20, 44, 76, 100];
    let spacingFrame = 0;
    const tracks = [$('even-track'), $('tuned-track')].map(track => {
      const segment = document.createElement('span');
      segment.className = 'track-segment';
      track.appendChild(segment);
      const marks = trackPositions.map(() => {
        const dot = document.createElement('span');
        dot.className = 'track-mark';
        track.appendChild(dot);
        return dot;
      });
      const light = document.createElement('span');
      light.className = 'track-light';
      track.appendChild(light);
      return {marks, light, segment};
    });

    // Each player sleeps offscreen. Reduced motion leaves every player paused until requested.
    const players = [];
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const player = players.find(item => item.element === entry.target);
        player.visible = entry.isIntersecting;
        player.schedule();
      }
    }, {threshold: .12});

    function createPlayer(element, interval, advance, autoplay, refreshButton) {
      let timer = 0;
      let last = null;
      function tick(now) {
        timer = 0;
        if (last === null) last = now;
        const steps = Math.floor((now - last) / interval());
        if (steps > 0) {
          last += steps * interval();
          advance(steps);
        }
        player.schedule();
      }
      const player = {
        element, visible: false, playing: autoplay && !motion.matches,
        schedule() {
          if (player.playing && player.visible && !document.hidden) {
            if (!timer) timer = requestAnimationFrame(tick);
          } else {
            cancelAnimationFrame(timer);
            timer = 0;
            last = null;
          }
        },
        set(playing) {
          player.playing = playing;
          last = null;
          player.schedule();
          refreshButton();
        }
      };
      players.push(player);
      observer.observe(element);
      return player;
    }

    const wrap = (value, total) => (value % total + total) % total;
    const mainPlayer = createPlayer($('projection'), () => 1000 / rate, ticks => {
      frame = wrap(frame + ticks, frames.length);
      drawMain();
    }, true, localizeTransport);
    const comparison = createPlayer($('screening-stage'), () => 1000 / rate, ticks => {
      compareFrame = wrap(compareFrame + ticks, Math.max(originalFrames.length, frames.length));
      drawComparison();
    }, true, localizeTransport);
    const spacing = createPlayer($('spacing-lanes'), () => 280, ticks => {
      spacingFrame = wrap(spacingFrame + ticks, 8);
      drawSpacing();
    }, true, localizeTransport);

    document.addEventListener('visibilitychange', () => players.forEach(player => player.schedule()));
    motion.addEventListener('change', () => {
      if (motion.matches) {
        players.forEach(player => player.set(false));
        seekFrame(frame);
      }
    });

    function drawPose(canvas, pose, index, guides = false) {
      MotionDrawing.render(canvas, pose, guides && onion ? poses[index - 1] : null, guides && onion ? poses[index + 1] : null);
    }

    function moveHandle(canvas, handle, pose) {
      const point = MotionDrawing.handlePosition(canvas, pose);
      handle.style.left = `${point.left}px`;
      handle.style.top = `${point.top}px`;
    }

    function drawMain() {
      const current = frames[frame];
      const editing = current.exact && !mainPlayer.playing;
      drawPose(mainCanvas, current.pose, current.index, editing);
      stageHandle.hidden = !editing;
      if (editing) moveHandle(mainCanvas, stageHandle, current.pose);
      scrub.max = frames.length;
      scrub.value = frame + 1;
      const count = `${frame + 1} / ${frames.length}`;
      if ($('frame-count').value !== count) $('frame-count').value = count;
      if (document.activeElement === scrub || !mainPlayer.playing) {
        const description = Lab.lang === 'zh' ? `第 ${frame + 1} 帧，共 ${frames.length} 帧` : `Frame ${frame + 1} of ${frames.length}`;
        scrub.setAttribute('aria-valuetext', description);
      }
    }

    function drawEditorStage() {
      const pose = poses[selected];
      drawPose(editCanvas, pose, selected, true);
      moveHandle(editCanvas, editorHandle, pose);
    }

    function drawEditor() {
      const pose = poses[selected];
      drawEditorStage();
      if (poseTitle.dataset.pose !== String(selected) || poseTitle.dataset.lang !== Lab.lang) {
        poseTitle.dataset.pose = selected;
        poseTitle.dataset.lang = Lab.lang;
        poseTitle.textContent = lang(cues[selected].name);
        poseCue.textContent = lang(cues[selected].cue);
      }
      cards.forEach((button, index) => button.setAttribute('aria-pressed', index === selected));
      fields.forEach(({input, output, prop}) => {
        const value = prop === 'dy' ? -pose.dy : prop ? pose[prop] : rate;
        if (+input.value !== value) input.value = value;
        const label = prop ? String(value) : Lab.lang === 'zh' ? `${value} 帧/秒` : `${value} fps`;
        if (output.value !== label) output.value = label;
      });
      $('rate').setAttribute('aria-valuetext', Lab.lang === 'zh' ? `每秒 ${rate} 帧` : `${rate} frames per second`);
      $('onion').setAttribute('aria-pressed', onion);
      $('onion-legend').hidden = !onion;
    }

    function drawComparison() {
      // Restart together after the longer version finishes. The shorter one holds its last image.
      const original = originalFrames[Math.min(compareFrame, originalFrames.length - 1)];
      const revision = frames[Math.min(compareFrame, frames.length - 1)];
      drawPose(originalCanvas, original.pose, original.index);
      drawPose(revisionCanvas, revision.pose, revision.index);
    }

    function showDurations() {
      const seconds = Lab.lang === 'zh' ? ' 秒' : ' s';
      $('original-time').value = (originalFrames.length / rate).toFixed(2) + seconds;
      $('revision-time').value = (frames.length / rate).toFixed(2) + seconds;
    }

    function drawSpacing() {
      const t = +spacingInput.value / 100;
      const altered = slowerPositions.map((point, index) => Math.round(trackPositions[index] + (point - trackPositions[index]) * t));
      const index = Math.min(spacingFrame, trackPositions.length - 1);
      const positions = [trackPositions, altered];
      tracks.forEach(({marks, light, segment}, row) => {
        marks.forEach((mark, i) => mark.style.left = `${positions[row][i]}%`);
        light.style.left = `${positions[row][index]}%`;
        const start = positions[row][Math.max(0, index - 1)];
        segment.style.left = `${start}%`;
        segment.style.width = `${positions[row][index] - start}%`;
      });
      const distance = index ? `20 / ${altered[index] - altered[index - 1]}` : '—';
      const readout = !index ? distance : Lab.lang === 'zh' ? `${distance} 个单位` : `${distance} units`;
      if ($('spacing-jump').value !== readout) $('spacing-jump').value = readout;
    }

    function showSpacingValue() {
      $('spacing-value').value = `${spacingInput.value}%`;
      spacingInput.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `百分之 ${spacingInput.value}` : `${spacingInput.value} percent`);
    }

    function localizeTransport() {
      $('play').textContent = lang(mainPlayer.playing ? text.pause : text.play);
      $('compare-play').textContent = lang(comparison.playing ? text.pauseBoth : text.both);
      $('spacing-play').textContent = lang(spacing.playing ? text.pauseLights : text.replay);
    }

    function localize() {
      localizeTransport();
      document.title = `${lang(lessonTitle)} · ${lang(Lab.UI.home)}`;
      if (footerStandard) footerStandard.textContent = lang(text.standard);
      for (const [id, label] of [
        ['previous', text.earlier], ['next', text.later], ['pose-handle', text.handle], ['edit-handle', text.handle]
      ]) $(id).setAttribute('aria-label', lang(label));
      for (const [selector, label] of [['.lab-voice', text.voice], ['.lab-theme', Lab.UI.theme]]) {
        const button = document.querySelector(selector);
        if (button) {
          button.title = lang(label);
          button.setAttribute('aria-label', lang(label));
        }
      }
      $('gertie').alt = lang(pair('An original drawing of Gertie among rocks, with Winsor McCay standing below her', '《恐龙葛蒂》原画：葛蒂站在岩石间，温瑟·麦凯站在她面前'));
      cards.forEach((button, index) => {
        const cue = cues[index];
        button.querySelector('.pose-name').textContent = lang(cue.name);
        button.setAttribute('aria-label', `${index + 1}. ${lang(cue.name)}${cue.key ? ` · ${lang(text.key)}` : ''}`);
      });
      drawMain();
      drawEditor();
      drawComparison();
      showDurations();
      drawSpacing();
      showSpacingValue();
      showFinish();
    }

    function inspectPose(index) {
      mainPlayer.set(false);
      selected = index;
      frame = frames.findIndex(item => item.index === index);
      drawMain();
      drawEditor();
    }

    function seekFrame(target) {
      mainPlayer.set(false);
      frame = wrap(target, frames.length);
      selected = frames[frame].index;
      drawMain();
      drawEditor();
    }

    function revisePose(patch) {
      if (Object.entries(patch).every(([prop, value]) => value === poses[selected][prop])) return;
      Object.assign(poses[selected], patch);
      frames = compile(poses);
      inspectPose(selected);
      MotionDrawing.thumbnail(cards[selected].querySelector('canvas'), poses[selected]);
      compareFrame = Math.min(compareFrame, Math.max(originalFrames.length, frames.length) - 1);
      drawComparison();
      showDurations();
      finishState = '';
      showFinish();
    }

    function setRate(value) {
      rate = value;
      mainPlayer.set(mainPlayer.playing);
      comparison.set(comparison.playing);
      drawEditor();
      drawComparison();
      showDurations();
    }

    function bindDrag(canvas, handle) {
      let drag;
      const limit = (value, input) => Math.max(+input.min, Math.min(+input.max, Math.round(value)));
      function move(x, y) {
        revisePose({x: limit(x, fields[0].input), dy: -limit(-y, fields[1].input)});
      }
      handle.addEventListener('pointerdown', event => {
        if (drag || event.button !== 0) return;
        const pose = poses[selected];
        drag = {id: event.pointerId, index: selected, left: event.clientX, top: event.clientY, x: pose.x, y: pose.dy};
        handle.setPointerCapture(event.pointerId);
      });
      handle.addEventListener('pointermove', event => {
        if (event.pointerId !== drag?.id || selected !== drag.index) return;
        const scale = MotionDrawing.camera(canvas).scale;
        move(drag.x + (event.clientX - drag.left) / scale, drag.y + (event.clientY - drag.top) / scale);
      });
      handle.addEventListener('lostpointercapture', event => {
        if (event.pointerId === drag?.id) drag = null;
      });
      handle.addEventListener('keydown', event => {
        const delta = {ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2]}[event.key];
        if (!delta) return;
        event.preventDefault();
        move(poses[selected].x + delta[0], poses[selected].dy + delta[1]);
      });
    }
    bindDrag(mainCanvas, stageHandle);
    bindDrag(editCanvas, editorHandle);

    function showFinish() {
      const reset = finishState === 'restored';
      $('reset-status').textContent = reset ? lang(text.restored) : '';
      $('finish-star').hidden = finishState !== 'finished';
      $('finish-status').textContent = finishState && !reset ? lang(text[finishState]) : '';
    }

    $('play').onclick = () => {
      mainPlayer.set(!mainPlayer.playing);
      if (mainPlayer.playing) scrub.removeAttribute('aria-valuetext');
      else selected = frames[frame].index;
      drawMain();
      drawEditor();
    };
    $('previous').onclick = () => seekFrame(frame - 1);
    $('next').onclick = () => seekFrame(frame + 1);
    scrub.addEventListener('focus', () => { if (mainPlayer.playing) seekFrame(frame); });
    scrub.oninput = () => seekFrame(+scrub.value - 1);
    $('read-cue').onclick = () => Lab.speak(lang(cues[selected].cue));
    $('onion').onclick = () => {
      onion = !onion;
      inspectPose(selected);
    };
    fields.forEach(({input, prop}) => {
      input.oninput = () => {
        const value = +input.value;
        if (prop) revisePose({[prop]: prop === 'dy' ? -value : value});
        else setRate(value);
      };
    });
    $('reset').onclick = () => {
      poses = initial.map(pose => ({...pose}));
      frames = compile(poses);
      setRate(16);
      finishState = 'restored';
      showFinish();
      inspectPose(0);
      cards.forEach((card, index) => MotionDrawing.thumbnail(card.querySelector('canvas'), poses[index]));
      comparison.set(false);
      compareFrame = 0;
      drawComparison();
    };
    $('compare-play').onclick = () => {
      comparison.set(!comparison.playing);
      drawComparison();
    };
    $('compare-rewind').onclick = () => {
      comparison.set(false);
      compareFrame = 0;
      drawComparison();
    };
    $('compare-step').onclick = () => {
      comparison.set(false);
      compareFrame = wrap(compareFrame + 1, Math.max(originalFrames.length, frames.length));
      drawComparison();
    };
    note.oninput = () => {
      finishState = '';
      showFinish();
    };
    $('finish').onclick = () => {
      const revised = poses.some((pose, i) => pose.x !== initial[i].x || pose.dy !== initial[i].dy || pose.hold !== initial[i].hold);
      finishState = !revised ? 'changeFirst' : !note.value.trim() ? 'noteFirst' : 'finished';
      showFinish();
    };
    spacingInput.oninput = () => {
      drawSpacing();
      showSpacingValue();
    };
    $('spacing-play').onclick = () => spacing.set(!spacing.playing);
    $('spacing-step').onclick = () => {
      spacing.set(false);
      spacingFrame = wrap(Math.min(spacingFrame, trackPositions.length - 1) + 1, trackPositions.length);
      drawSpacing();
    };

    let resizeFrame = 0;
    const resize = new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        drawMain();
        drawEditorStage();
        drawComparison();
        cards.forEach((card, index) => MotionDrawing.thumbnail(card.querySelector('canvas'), poses[index]));
      });
    });
    for (const canvas of [mainCanvas, editCanvas, originalCanvas, revisionCanvas, $('pose-strip')]) resize.observe(canvas);

    // Include closed details, control labels and every possible pose cue in both languages.
    // Live measurements are excluded from the recording inventory.
    const staticText = [...document.querySelectorAll('.motion-skip, header [data-zh], main [data-zh], .lab-nav [data-zh], .lab-footer [data-zh]')].map(el =>
      pair(el.dataset.en ?? el.textContent.trim(), el.dataset.zh)
    );
    const readRows = entries => entries.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
    const poseLabels = cues.map((cue, index) => pair(`${index + 1}. ${cue.name.en}`, `${index + 1}．${cue.name.zh}`));
    const templates = readRows([
      ...staticText, ...Object.values(text), Lab.UI.theme, ...poseLabels, ...cues.flatMap(cue => [cue.name, cue.cue]),
      pair(note.dataset.enPh, note.dataset.zhPlaceholder)
    ]);
    Lab.readAll(() => templates);
    if (Lab.collectAll && Lab.registerPool) {
      const {q, right, wrong, nextQ, done, again} = Lab.UI;
      const format = (message, values) => pair(...['en', 'zh'].map(code =>
        message[code].replace(/\{(\w+)\}/g, (_, key) => values[key])
      ));
      const pool = quiz.flatMap((question, index) => [
        question.q, ...question.options, question.explain,
        pair(wrong.en + question.options[question.answer].en, wrong.zh + question.options[question.answer].zh),
        format(q, {n: index + 1, t: quiz.length})
      ]);
      const scores = Array.from({length: quiz.length + 1}, (_, score) => format(done, {s: score, t: quiz.length}));
      Lab.registerPool(readRows([...pool, ...scores, right, nextQ, again]));
    }

    const quizHost = $('motion-quiz');
    Lab.quiz(quizHost, quiz, {count: quiz.length});
    const question = quizHost.querySelector('.qtext');
    const feedback = quizHost.querySelector('.feedback');
    const explanation = quizHost.querySelector('.explain');
    const nextQuestion = quizHost.querySelector('.qnext');
    question.tabIndex = -1;
    feedback.id = 'quiz-feedback';
    feedback.setAttribute('role', 'status');
    explanation.id = 'quiz-explanation';
    nextQuestion.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.qnext')) question.focus();
      if (event.detail === 0 && event.target.closest('.opt')) nextQuestion.focus();
    });
    Lab.onLang(localize);
  });
})();
