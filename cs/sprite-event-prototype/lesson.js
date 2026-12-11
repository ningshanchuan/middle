(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const L = text => Lab.L(text);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const positions = [.16, .36, .60, .68, .81, .88];
  const buoy = .65;
  const boatRadius = .025;
  const buoyRadius = .05;
  const initialRules = { event: 'both', state: 'entry', cue: 'words' };
  const inputs = {
    demo: pair('Opening demonstration', '开场演示'),
    button: pair('Screen button', '屏幕按钮'),
    key: pair('Right arrow', '右方向键'),
    simulated: pair('Simulated right arrow', '模拟右方向键')
  };
  const copy = {
    running: pair('The boat is moving.', '纸船正在滑行。'),
    previewing: pair('Previewing these blocks.', '正在预演这套积木。'),
    cue: pair('Buoy reached', '已抵达浮标'),
    finished: pair('Run complete.', '本次运行结束。'),
    ready: pair('The boat is back at the start.', '纸船回到了起点。'),
    keyReady: pair('Press the right arrow to launch.', '按右方向键放船。'),
    blocked: pair('The event block ignored this input. Try its other input or change the block.', '事件积木忽略了这个输入。试试另一种输入，或换一块积木。'),
    command: pair('Glide started', '开始滑行'),
    ignored: pair('Input ignored', '输入未被接收'),
    noCommand: pair('No new command', '没有新指令'),
    apart: pair('Apart', '未接触'),
    touching: pair('Touching', '接触中'),
    accepted: pair('The event starts the motion command.', '该事件触发了滑行动作。'),
    approaching: pair('The boat is approaching the buoy.', '纸船正靠近浮标。'),
    first: pair('The detection areas overlap for the first time.', '两个检测区域首次重叠。'),
    same: pair('Still the same contact. The count holds.', '仍是同一次接触，计数不变。'),
    duplicate: pair('Still touching. This rule adds another point.', '纸船仍在接触浮标，这条规则又加了 1。'),
    separated: pair('The boat leaves the detection area.', '纸船离开了碰撞检测区域。'),
    resetState: pair('The boat stays at the starting point.', '纸船停在起点。'),
    runEnded: pair('The count stays in memory after the run.', '运行结束后，计数仍保存在程序中。'),
    preview: pair('Rule preview', '规则预览'),
    recorded: pair('Playtest trace', '试玩回放'),
    waiting: pair('No run yet', '尚未试玩'),
    noBaseline: pair('Save a run to start comparing.', '先记下一次运行结果。'),
    waitRetest: pair('Repeat the same input after an edit.', '修改后，再用同一种输入测试。'),
    checkBoth: pair('Try each input with these blocks.', '用这套积木试一试两种输入。'),
    findings: pair('Both runs recorded. Use the replay to inspect the results.', '两种输入都已测试。用回放查看结果。'),
    star: pair('One contact, clear feedback, both inputs.', '两种输入都能触发一次计数，并清楚提示抵达。'),
    simStar: pair('Both event routes work, including the simulated key.', '两条事件路径都能工作，其中按键是模拟的。'),
    textCue: pair('Check and words shown', '显示了对勾和文字'),
    lightCue: pair('Light only', '只亮灯'),
    noCue: pair('No arrival cue', '没有抵达提示'),
    acceptedInput: pair('Input accepted', '已接收输入'),
    baselineSaved: pair('Baseline saved.', '已记下改前结果。'),
    unchanged: pair('The same blocks gave the same result.', '积木相同，结果也相同。'),
    oneChanged: pair('One block changed. Compare how the boat moved, what it counted, and what it showed.', '只改了一块积木。对比纸船的动作、计数和抵达提示。'),
    severalChanged: pair('Several blocks changed. Try one edit to isolate its effect.', '有多块积木变了。只改一块，更容易看出它的作用。'),
    count: pair('Contact count', '接触计数'),
    frame: pair('Simulation frame', '模拟帧'),
    before: pair('Before', '更新前'),
    after: pair('After', '更新后'),
    motion: pair('Motion command', '动作指令'),
    contact: pair('Contact', '接触状态'),
    playTrace: pair('Play replay', '播放回放'),
    pauseTrace: pair('Pause replay', '暂停回放'),
    dropApple: pair('Play apple drop', '播放苹果下落'),
    pauseApple: pair('Pause apple drop', '暂停下落'),
    showLanding: pair('Show where it lands', '显示落点'),
    appleReady: pair('The apple is above the bowl.', '苹果在碗的上方。'),
    appleAside: pair('The apple is to one side of the bowl.', '苹果在碗的一侧。'),
    appleCaught: pair('Caught! One point.', '接住了！加 1 分。'),
    appleMissed: pair('The apple falls past the bowl. Slide the bowl under the dashed line.', '苹果从碗旁落下。把碗移到虚线下试试。'),
    scratchAlt: pair('Scratch editor with block categories at left and a sprite on the stage at right', 'Scratch 编辑器左侧是积木类别，右侧舞台上有一个角色。'),
    portraitAlt: pair('Portrait of Mitchel Resnick', '米切尔·雷斯尼克的照片')
  };

  function buildRun(input, rules) {
    const accepted = input === 'demo' || rules.event === 'both' ||
      rules.event === (input === 'button' ? 'button' : 'key');
    let wasTouching = false;
    let count = 0;
    const frames = positions.map((pathPosition, index) => {
      const position = accepted ? pathPosition : positions[0];
      const touching = Math.abs(position - buoy) <= boatRadius + buoyRadius;
      const before = count;
      if (touching && (rules.state === 'each' || !wasTouching)) count++;
      const frame = { position, touching, wasTouching, before, count, index };
      wasTouching = touching;
      return frame;
    });
    return { input, rules, accepted, frames, count, cue: count > 0 ? rules.cue : 'none' };
  }

  function narration(run, frame) {
    if (!frame.index) return run.accepted ? copy.accepted : copy.blocked;
    if (!run.accepted) return copy.resetState;
    if (frame.touching && !frame.wasTouching) return copy.first;
    if (frame.touching) return frame.count > frame.before ? copy.duplicate : copy.same;
    if (frame.wasTouching) return copy.separated;
    return frame.index === positions.length - 1 ? copy.runEnded : copy.approaching;
  }

  const quiz = [
    {
      q: pair('You press the right arrow. Which part is the input event?', '按下右方向键时，哪一项是输入事件？'),
      options: [pair('The key press', '按下方向键'), pair('The boat’s glide', '纸船滑行'), pair('The count stored in memory', '程序记住的计数')],
      explain: pair('The press is the event. The glide is the action the event can start.', '按键是事件。滑行是它可以触发的动作。')
    }, {
      q: pair('Which is an example of stored state in the boat program?', '哪一项是纸船程序记住的状态？'),
      options: [pair('The current contact count', '当前接触计数'), pair('The instruction to glide', '让纸船滑行的指令'), pair('The next input the player might try', '玩家接下来可能尝试的操作')],
      explain: pair('The count is a value the program remembers and can update.', '计数是程序记住的值，也可以在运行中更新。')
    }, {
      q: pair('How does this model detect contact between the sprites?', '这个模型怎样检测两个角色是否接触？'),
      options: [pair('It checks whether their detection areas overlap.', '检查两个检测区域是否重叠。'), pair('It compares their colors.', '比较两个角色的颜色。'), pair('It waits for a second key press.', '等待玩家再按一次键。')],
      explain: pair('Each sprite has its own detection zone. The program checks where the two zones overlap.', '每个角色都有自己的检测范围。程序检查两个范围是否重叠。')
    }, {
      q: pair('Start at zero. If the boat touches for two frames and counts each frame, what is the total?', '计数从 0 开始。纸船连续接触两帧，每帧加 1，最后总数是多少？'),
      options: [pair('Count of 2', '计数为 2'), pair('Count of 1', '计数为 1'), pair('Count of 0', '计数为 0')],
      explain: pair('The rule adds one on each update while the sprites are touching, even during one pass.', '只要这一帧还在接触，规则就加 1。一次经过也可能加两次。')
    }, {
      q: pair('Which rule counts each arrival once, even when the boat stays beside the buoy?', '即使纸船一直贴着浮标，哪条规则也能让每次抵达只计数一次？'),
      options: [pair('Add one when contact changes from no to yes.', '从未接触变为接触时加 1。'), pair('Add one on every frame after the boat touches.', '纸船接触后，每帧都加 1。'), pair('Add one as soon as the input arrives.', '一收到输入就加 1。')],
      explain: pair('Comparing this frame with the previous frame detects the start of contact.', '比较当前帧和上一帧，就能找到刚接触的时刻。')
    }, {
      q: pair('To test one rule edit, which comparison gives the clearest evidence?', '要检测一处规则修改的效果，哪种对比最清楚？'),
      options: [pair('Change one block and repeat the same input from the same start.', '只改一块积木，从同一起点重复同一输入。'), pair('Change two blocks and switch inputs.', '更换两块积木，同时换一种输入。'), pair('Keep the count from the previous run.', '保留上次运行结束时的计数。')],
      explain: pair('With the same setup and input, any difference comes from the block you changed.', '起点条件和输入相同，结果的变化就来自修改的那块积木。')
    }, {
      q: pair('How can both inputs give the same clear arrival feedback?', '怎样让两种输入都给出同样清楚的抵达提示？'),
      options: [pair('Use the same action and show a check with words.', '触发同一个动作，并显示对勾和文字。'), pair('Give each input a different count.', '两种输入用不同的计数规则。'), pair('Accept only the keyboard and brighten the light.', '只接收按键，再把灯调亮。')],
      explain: pair('Both inputs can start the same action. Words and a check communicate the result without relying on color.', '两种输入都能触发同一动作。文字配合对勾，玩家不靠颜色也能知道结果。')
    }, {
      q: pair('A tap leaves the boat at its start. The right arrow works. Which block should you inspect first?', '点按钮时纸船没动，按右方向键却能开船。应该先检查哪块积木？'),
      options: [pair('The block that accepts an input event', '接收输入事件的积木'), pair('The block that counts collisions', '给碰撞计数的积木'), pair('The block that chooses a feedback cue', '选择反馈提示的积木')],
      explain: pair('The boat has not moved yet. Check whether the event block listens for the screen button.', '纸船还没开始滑行。先看事件积木是否接收屏幕按钮的输入。')
    }
  ].map(question => ({ ...question, answer: 0 }));

  function rows(pairs) {
    return pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]).filter(([text]) => text);
  }

  function sayable(node, text) {
    const lang = Lab.lang === 'zh' ? 'zh-CN' : 'en';
    if (node.lang !== lang) node.lang = lang;
    const value = L(text);
    const readPara = value ? JSON.stringify([value]) : undefined;
    if (node.dataset.readPara === readPara) return;
    if (readPara) node.dataset.readPara = readPara;
    else node.removeAttribute('data-read-para');
  }

  function write(node, text) {
    const value = L(text);
    if (node.dataset.displayText !== value) {
      node.textContent = value;
      node.dataset.displayText = value;
    }
    sayable(node, text);
  }

  function initQuiz() {
    const host = byId('quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const prompt = host.querySelector('.qtext');
    const explain = host.querySelector('.explain');
    const feedback = host.querySelector('.feedback');
    const next = host.querySelector('.qnext');
    prompt.tabIndex = -1;
    feedback.id = 'boat-quiz-feedback';
    explain.id = 'boat-quiz-explanation';
    next.setAttribute('aria-describedby', `${feedback.id} ${explain.id}`);
    const annotate = () => {
      for (const node of [next, feedback, ...host.querySelectorAll('.opt')]) {
        const text = node.cloneNode(true);
        text.querySelectorAll('rt,rp,.py').forEach(annotation => annotation.remove());
        const line = text.textContent.trim();
        if (line) sayable(node, pair(line, line));
        else node.removeAttribute('data-read-para');
      }
    };
    new MutationObserver(annotate).observe(host, { childList: true, subtree: true });
    annotate();
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
    });
    next.addEventListener('click', () => prompt.focus());
  }

  function onSight(element, play) {
    if (!window.IntersectionObserver) {
      play();
      return;
    }
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      play();
    }, { threshold: .25 });
    watcher.observe(element);
  }

  function initCatch() {
    const stage = byId('catch-stage');
    const bowl = byId('bowl-position');
    const apple = byId('apple-drop');
    const play = byId('drop-apple');
    const appleX = 61;
    const bowlRadius = 13;
    stage.style.setProperty('--apple-x', appleX + '%');
    stage.style.setProperty('--bowl-width', bowlRadius * 2 + '%');
    let animation = 0;
    let used = false;
    let outcome;

    function render(announce = false) {
      const position = +bowl.value;
      const progress = +apple.value;
      const aligned = Math.abs(position - appleX) <= bowlRadius;
      const landed = progress >= 84;
      const caught = aligned && landed;
      const result = landed ? (caught ? copy.appleCaught : copy.appleMissed) :
        (aligned ? copy.appleReady : copy.appleAside);
      stage.style.setProperty('--bowl-x', position + '%');
      stage.style.setProperty('--drop-y', 13 + Math.min(caught ? 84 : 100, progress) * .78 + '%');
      stage.dataset.caught = caught;
      byId('catch-score').textContent = caught ? '1' : '0';
      byId('bowl-value').textContent = position + '%';
      byId('apple-value').textContent = progress + '%';
      bowl.setAttribute('aria-valuetext', position + '%');
      apple.setAttribute('aria-valuetext', progress + '%');
      write(byId('catch-result'), result);
      if (announce && result !== outcome) byId('catch-announcement').textContent = L(result);
      outcome = result;
      write(play, animation ? copy.pauseApple : reduced.matches ? copy.showLanding : copy.dropApple);
    }

    function stop() {
      cancelAnimationFrame(animation);
      animation = 0;
    }

    function start(announce = true) {
      used = true;
      if (reduced.matches) {
        apple.value = 100;
        render(true);
        return;
      }
      if (+apple.value === 100) apple.value = 0;
      const startAt = +apple.value;
      const startTime = performance.now();
      const tick = now => {
        apple.value = Math.min(100, startAt + Math.floor((now - startTime) / 19));
        animation = +apple.value === 100 ? 0 : requestAnimationFrame(tick);
        render(announce);
      };
      animation = requestAnimationFrame(tick);
      render();
    }

    play.addEventListener('click', () => {
      if (animation) {
        stop();
        render();
      } else start();
    });
    bowl.addEventListener('input', () => {
      used = true;
      render(true);
    });
    apple.addEventListener('input', () => {
      used = true;
      stop();
      render(true);
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) stop();
      render();
    });
    Lab.onLang(() => {
      byId('catch-announcement').textContent = '';
      render();
    });
    onSight(stage, () => {
      if (used) return;
      if (reduced.matches) {
        apple.value = 100;
        render();
      } else start(false);
    });
  }

  Lab.ready(() => {
    const pendingTopic = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!Lab.topic && pendingTopic && crumb) {
      const title = document.createElement('span');
      title.className = 't';
      title.dataset.zh = `/ ${pendingTopic.zh}`;
      title.textContent = `/ ${pendingTopic.en}`;
      crumb.append(title);
    }

    const controls = {
      event: byId('event-rule'), state: byId('state-rule'), cue: byId('cue-rule')
    };
    const optionText = Object.fromEntries(Object.entries(controls).map(([key, select]) => [key,
      Object.fromEntries(Array.from(select.options, option => [option.value, pair(option.textContent, option.dataset.zh)]))
    ]));
    const rulesFromBlocks = () => Object.fromEntries(Object.entries(controls).map(([key, control]) => [key, control.value]));
    const fixedNodes = Array.from(document.querySelectorAll('#harbor [data-zh], #harbor [data-say]'), node => {
      const en = node.getAttribute('aria-label') || node.textContent.trim();
      const text = pair(en.replace(/^▶\s*/, ''), (node.dataset.zhAria ?? node.dataset.zh ?? en).replace(/^▶\s*/, ''));
      return { node, text };
    });
    const visual = new HarborStage(byId('water'));
    const stageCount = byId('stage-count');
    const demo = buildRun('demo', initialRules);
    const frameSlider = byId('frame');
    const replayBoat = byId('replay-boat');
    const replayWater = replayBoat.parentElement;
    replayWater.style.setProperty('--boat-zone', `${boatRadius * 200}%`);
    replayWater.style.setProperty('--buoy-zone', `${buoyRadius * 200}%`);
    replayWater.style.setProperty('--buoy-position', `${buoy * 100}%`);
    const playTrace = byId('play-trace');
    const keyControl = byId('key-focus');
    const simulatedKey = byId('simulate-key');
    const runs = { button: null, key: null };
    let trace = demo;
    let preview = false;
    let frameIndex = 2;
    let traceTimer = 0;
    let usedReplay = false;
    let active = null;
    let animation = 0;
    let demoPlayed = false;
    let lastRun = null;
    let baseline = null;
    let retest = null;
    let status = copy.ready;

    function setStage(frame, detail, words) {
      visual.paint({ buoy, position: frame.position, ...detail });
      byId('signal').hidden = !words;
      const count = String(frame.count);
      if (stageCount.textContent !== count) stageCount.textContent = count;
    }

    function renderTrace() {
      const frame = trace.frames[frameIndex];
      const trigger = frameIndex ? copy.noCommand : trace.accepted ? copy.command : copy.ignored;
      const contact = frame.touching ? copy.touching : copy.apart;
      const count = `${frame.before} → ${frame.count}`;
      const source = preview ? copy.preview : trace.input === 'demo' ? inputs.demo : copy.recorded;
      const title = trace.input === 'demo' ? source : pair(`${source.en} · ${inputs[trace.input].en}`, `${source.zh} · ${inputs[trace.input].zh}`);
      write(byId('trace-source'), title);
      write(byId('frame-note'), narration(trace, frame));
      write(byId('trace-trigger'), trigger);
      write(byId('trace-contact'), contact);
      byId('trace-count').textContent = count;
      byId('trace-count').setAttribute('aria-label', `${L(copy.before)} ${frame.before}, ${L(copy.after)} ${frame.count}`);
      frameSlider.value = frameIndex;
      frameSlider.setAttribute('aria-valuetext', `${frameIndex + 1} / ${positions.length} · ${L(contact)}`);
      byId('frame-value').textContent = `${frameIndex + 1} / ${positions.length}`;
      byId('prev-frame').setAttribute('aria-disabled', String(frameIndex === 0));
      byId('next-frame').setAttribute('aria-disabled', String(frameIndex === positions.length - 1));
      replayBoat.style.left = `${frame.position * 100}%`;
      replayWater.dataset.touching = frame.touching;
      write(playTrace, traceTimer ? copy.pauseTrace : copy.playTrace);
      playTrace.hidden = reduced.matches;
    }

    function showRun(id, run, placeholder, withRules = false) {
      const node = byId(id);
      node.replaceChildren();
      delete node.dataset.displayText;
      if (!run) {
        write(node, placeholder);
        return;
      }
      node.removeAttribute('data-read-para');
      const lines = [run.accepted ? copy.acceptedInput : copy.ignored,
        run.cue === 'words' ? copy.textCue : run.cue === 'light' ? copy.lightCue : copy.noCue];
      if (withRules || run.input === 'simulated') lines.unshift(inputs[run.input]);
      if (withRules) {
        for (const [key, value] of Object.entries(run.rules)) lines.push(optionText[key][value]);
      }
      for (const line of lines) {
        const span = document.createElement('span');
        write(span, line);
        node.append(span);
      }
      const count = document.createElement('span');
      count.dataset.noread = '';
      count.className = 'lab-readout';
      count.textContent = `${L(copy.count)} · ${run.count}`;
      node.insertBefore(count, node.children[withRules || run.input === 'simulated' ? 2 : 1]);
    }

    function renderNotebook() {
      showRun('button-result', runs.button, copy.waiting);
      showRun('key-result', runs.key, copy.waiting);
      showRun('baseline-result', baseline, copy.noBaseline, true);
      showRun('retest-result', retest, copy.waitRetest, true);
      byId('save-baseline').disabled = !lastRun;
      let outcome = copy.checkBoth;
      if (runs.button && runs.key) {
        const worked = [runs.button, runs.key].every(run => run.count === 1 && run.cue === 'words');
        outcome = worked ? (runs.key.input === 'simulated' ? copy.simStar : copy.star) : copy.findings;
      }
      const stars = outcome === copy.star || outcome === copy.simStar;
      byId('notebook-status').classList.toggle('earned-star', stars);
      write(byId('notebook-status'), outcome);
      let change = baseline ? copy.baselineSaved : pair('', '');
      if (retest) {
        const changes = Object.keys(controls).filter(key => baseline.rules[key] !== retest.rules[key]).length;
        change = [copy.unchanged, copy.oneChanged][changes] || copy.severalChanged;
      }
      write(byId('revision-note'), change);
    }

    function finish(run) {
      const last = run.frames.at(-1);
      const lit = run.count > 0;
      setStage(last, { time: run.accepted ? 2.4 : 0, pulse: .8, lit, moving: false }, run.cue === 'words');
      active = null;
      animation = 0;
      status = run.accepted ? (run.cue === 'words' ? copy.cue : copy.finished) : copy.blocked;
      write(byId('stage-status'), status);
      if (run.input === 'demo' || preview) return;
      lastRun = run;
      runs[run.input === 'button' ? 'button' : 'key'] = run;
      if (baseline?.input === run.input) retest = run;
      renderNotebook();
    }

    function begin(input, {fast = false, isPreview = false} = {}) {
      cancelAnimationFrame(animation);
      if (active && active.input !== 'demo' && !preview && !isPreview) finish(active);
      demoPlayed = true;
      const run = input === 'demo' ? demo : buildRun(input, rulesFromBlocks());
      active = run;
      trace = run;
      preview = isPreview;
      stopReplay();
      frameIndex = run.accepted ? 2 : 0;
      renderTrace();
      if (fast || !run.accepted || reduced.matches) {
        finish(run);
        if (fast) startReplay(true);
        return;
      }
      status = isPreview ? copy.previewing : copy.running;
      write(byId('stage-status'), status);
      setStage(run.frames[0], { time: 0, pulse: 0, lit: false, moving: false }, false);
      const stepMs = 445;
      const start = performance.now();
      const sail = now => {
        const step = Math.max(0, (now - start) / stepMs);
        const index = Math.min(Math.floor(step), positions.length - 1);
        if (step >= positions.length - 1) {
          finish(run);
          return;
        }
        const frame = run.frames[index];
        const next = run.frames[index + 1];
        const firstPart = Math.min(1, step);
        const finalPart = Math.max(0, step - (positions.length - 2));
        const fraction = index === 0 ? firstPart * firstPart * (2 - firstPart) :
          index === positions.length - 2 ? 1 - (1 - finalPart) ** 2 : step - index;
        const linear = frame.position + (next.position - frame.position) * fraction;
        const lit = frame.count > 0;
        const lastCount = run.frames.findLastIndex((row, i) => i <= index && row.count > row.before);
        const pulse = lit ? (step - lastCount) * .46 : 0;
        setStage({ position: linear, count: frame.count }, { time: (now - start) / 1000, pulse, lit, moving: true }, lit && run.cue === 'words');
        animation = requestAnimationFrame(sail);
      };
      animation = requestAnimationFrame(sail);
    }

    function reset() {
      cancelAnimationFrame(animation);
      animation = 0;
      active = null;
      demoPlayed = true;
      status = copy.ready;
      setStage(demo.frames[0], { time: 0, pulse: 0, lit: false, moving: false }, false);
      write(byId('stage-status'), status);
    }

    function selectFrame(index) {
      frameIndex = Math.max(0, Math.min(positions.length - 1, index));
      renderTrace();
    }

    function stopReplay() {
      clearInterval(traceTimer);
      traceTimer = 0;
    }

    function startReplay(fromStart = false) {
      if (traceTimer || reduced.matches) return;
      if (fromStart || frameIndex === positions.length - 1 || !usedReplay) frameIndex = 0;
      traceTimer = setInterval(() => {
        if (frameIndex === positions.length - 2) stopReplay();
        selectFrame(frameIndex + 1);
      }, 620);
      renderTrace();
    }

    function scrubTo(index) {
      usedReplay = true;
      stopReplay();
      selectFrame(index);
    }

    byId('sail').addEventListener('click', () => begin('button'));
    byId('test-button').addEventListener('click', () => begin('button', {fast: true}));
    simulatedKey.addEventListener('click', () => begin('simulated', {fast: true}));
    byId('reset').addEventListener('click', reset);
    keyControl.addEventListener('click', () => {
      keyControl.focus();
      status = copy.keyReady;
      write(byId('stage-status'), status);
    });
    function handleRight(event) {
      if (event.key !== 'ArrowRight' || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      if (!event.repeat) begin('key', {fast: event.currentTarget === simulatedKey});
    }
    keyControl.addEventListener('keydown', handleRight);
    simulatedKey.addEventListener('keydown', handleRight);
    for (const control of Object.values(controls)) {
      control.addEventListener('change', () => {
        runs.button = runs.key = null;
        begin(lastRun?.input || 'button', {isPreview: true});
        renderNotebook();
      });
    }
    frameSlider.addEventListener('input', () => scrubTo(Number(frameSlider.value)));
    byId('prev-frame').addEventListener('click', () => scrubTo(frameIndex - 1));
    byId('next-frame').addEventListener('click', () => scrubTo(frameIndex + 1));
    playTrace.addEventListener('click', () => {
      if (traceTimer) scrubTo(frameIndex);
      else {
        startReplay();
        usedReplay = true;
      }
    });
    if (window.speechSynthesis) {
      byId('listen-frame').addEventListener('click', () => {
        const frame = trace.frames[frameIndex];
        const command = byId('trace-trigger').dataset.displayText;
        const contact = byId('trace-contact').dataset.displayText;
        Lab.speak(`${L(copy.frame)} ${frameIndex + 1}. ${L(copy.motion)}. ${command}. ${L(copy.contact)}. ${contact}. ${L(copy.before)} ${frame.before}. ${L(copy.after)} ${frame.count}.`);
      });
    } else byId('listen-frame').hidden = true;
    byId('save-baseline').addEventListener('click', () => {
      if (!lastRun) return;
      baseline = lastRun;
      retest = null;
      renderNotebook();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        stopReplay();
        if (active) {
          cancelAnimationFrame(animation);
          finish(active);
        }
      }
      renderTrace();
    });

    onSight(byId('water'), () => {
      if (!demoPlayed) begin('demo');
    });
    onSight(replayWater, () => {
      if (!usedReplay) startReplay();
    });

    initQuiz();
    initCatch();
    Lab.onLang(() => {
      for (const { node, text } of fixedNodes) {
        sayable(node, text);
        if (node.dataset.zhAria) node.setAttribute('aria-label', L(text));
      }
      byId('scratch-image').alt = L(copy.scratchAlt);
      byId('portrait').alt = L(copy.portraitAlt);
      document.title = `${byId('harbor').querySelector('h1').textContent} · ${L(Lab.UI.home)}`;
      const standard = document.querySelector('.lab-footer > p');
      if (standard) standard.hidden = true;
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', Lab.UI.listen]]) {
        const control = document.querySelector(selector);
        control?.setAttribute('aria-label', L(label));
        control?.setAttribute('title', L(label));
      }
      write(byId('stage-status'), status);
      renderTrace();
      renderNotebook();
    });

    const sourceLabels = ['button', 'key', 'simulated'].flatMap(input => [copy.preview, copy.recorded].map(source =>
      pair(`${source.en} · ${inputs[input].en}`, `${source.zh} · ${inputs[input].zh}`)));
    const sectionLabels = Array.from(document.querySelectorAll('#harbor [data-nav]'), section =>
      pair(section.dataset.nav, section.dataset.navZh));
    Lab.readAll(() => rows([
      ...fixedNodes.map(({ text }) => text), ...sectionLabels, ...Object.values(copy), ...Object.values(inputs),
      ...Object.values(optionText).flatMap(Object.values), ...sourceLabels, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
    ]));
    if (Lab.collectAll) {
      Lab.registerPool(rows(quiz.flatMap(({ q, options, explain, answer }) => [q, ...options, explain,
        pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)])));
    }
  });
})();
