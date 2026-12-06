(() => {
  'use strict';
  const $ = Lab.$;
  const $$ = Lab.$$;
  const L = Lab.L;
  const say = (en, zh) => ({en, zh});
  const show = (selector, text) => {
    const element = $(selector);
    const value = L(text);
    if (element.dataset.visionText !== value) {
      element.textContent = value;
      element.dataset.visionText = value;
    }
  };
  const hide = (selector, hidden) => { $(selector).hidden = hidden; };
  const press = (element, pressed) => element.setAttribute('aria-pressed', String(pressed));
  const a = say('A', 'A');
  const b = say('B', 'B');
  const same = say('They match', '一样');
  const matchOptions = [a, b, same];
  const phases = [say('Make a guess', '先猜一猜'), say('Try it', '动手试试'), say('See why', '看看为什么')];
  const savedGuess = say('Guess saved. Now check it.', '猜好了，来验证吧。');
  const lineReference = 150;
  const lineStarts = [178, 122, 168];
  const topicTitle = say('Optical Illusions: How Your Brain Builds What You See', '视错觉：大脑如何构建你看到的世界');
  const siteName = say('Genius Classroom', '天才课堂');

  const exhibits = [
    {
      id:'checker', name:say('Tiles', '方格'), title:say('Which tile looks lighter?', '哪块砖看起来更亮？'),
      caption:say('Compare the gray tiles marked A and B.', '比较标有 A 和 B 的两块灰砖。'),
      prompt:say('Make a guess, then connect the tiles to check.', '先猜一猜，再把两块砖连起来验证。'),
      guesses:matchOptions, reveal:say('Connect the tiles', '连起两块砖'), close:say('Remove the strip', '移开色带'),
      term:say('Adelson’s checker-shadow illusion', '阿德尔森方格阴影错觉'),
      result:say('The strip matches both tiles, end to end.', '看色带的两端，和两块砖是同一种灰色。'),
      why:say('Your brain treats a tile in shadow as lighter than its screen color suggests.', '大脑会把阴影里的砖看得比屏幕上的灰色更亮。')
    },
    {
      id:'lines', name:say('Lines', '线段'), title:say('Can you match the lines?', '你能把两条线调得一样长吗？'),
      caption:say('Compare only the straight part of each arrow.', '只比较两条箭头中间的水平线段。'),
      prompt:say('Slide B until it looks as long as A. Then measure.', '拖动滑块，让 B 看起来和 A 一样长，再量一量。'),
      reveal:say('Measure my match', '量一量'), close:say('Hide the ruler', '收起图尺'),
      variant:[say('Try another match', '再测一次')],
      term:say('Müller–Lyer illusion', '缪勒–莱尔错觉'),
      why:say('The angles at the ends change how long the middle looks.', '两端箭头的角度会改变中间线段看起来的长度。')
    },
    {
      id:'circles', name:say('Circles', '圆形'), title:say('Which center looks bigger?', '哪个中心圆看起来更大？'),
      caption:say('Compare the two dark center circles.', '只比较两组图正中间的深色圆。'),
      prompt:say('Picture a bao or a donut beside bigger snacks. Which center looks bigger?', '想象包子或甜甜圈旁摆着更大的点心。哪个中心圆看起来更大？'),
      guesses:matchOptions, reveal:say('Hide the neighbors', '藏起旁边的圆'), close:say('Bring back the neighbors', '恢复周围的圆'),
      result:say('The centers match. The guides touch both rims.', '两个中心圆一样大。辅助线同时贴着两个圆的边。'),
      term:say('Ebbinghaus illusion', '艾宾浩斯错觉'),
      why:say('Nearby circles change how big the center looks.', '周围的圆会改变中心圆看起来的大小。')
    },
    {
      id:'color', name:say('Color', '颜色'), title:say('Same hoodie, different light?', '灯光一换，卫衣就变色了吗？'),
      caption:say('Compare the fabric above the pockets.', '比较两件卫衣口袋上方的布料。'),
      prompt:say('One hoodie sits in blue shade. The other sits in warm light. Which looks cooler?', '一件在蓝色阴影里，一件在暖光下。哪件看起来偏冷色？'),
      guesses:matchOptions, reveal:say('Remove the lighting cues', '去掉灯光线索'), close:say('Restore the lighting cues', '恢复灯光线索'),
      result:say('Both hoodies use the same colors on this screen.', '屏幕上两件卫衣用的是完全相同的颜色。'),
      term:say('It’s a cousin of the viral dress illusion.', '这和网上走红的“裙子颜色”错觉类似。'),
      why:say('Your brain estimates the light to judge fabric color. That’s color constancy.', '大脑会估计光线，再判断布料的颜色。这叫颜色恒常性。')
    },
    {
      id:'motion', name:say('Motion', '运动'), title:say('Are the rings moving?', '这些圆环在转吗？'),
      caption:say('Glance around the rings. Then look at the cross.', '扫一眼周围的圆环，再看十字。'),
      prompt:say('When you glance around, what do you notice?', '视线扫过画面时，你注意到了什么？'),
      guesses:[say('A little motion', '好像在转'), say('They look still', '看起来没动')],
      reveal:say('Mark fixed positions', '标出固定位置'), close:say('Hide the guides', '隐藏辅助线'),
      variant:[say('Reverse the pattern', '反转色块顺序'), say('Restore the pattern', '恢复色块顺序')],
      term:say('Peripheral drift: motion seems to appear off to the side.', '周边漂移：余光中的图案好像在动。'),
      result:say('Every ring is still. The outlines stay in place too.', '每个圆环都是静止的，外面的虚线也没动。'),
      why:say('After a glance or blink, this pattern can trigger a false sense of motion.', '眼睛转动或眨眼后，这种图案有时会让人觉得它在动。')
    },
    {
      id:'duck', name:say('Duck or rabbit', '鸭兔图'), title:say('One drawing, two animals', '一张图，两种动物'),
      caption:say('Look at the long shapes on the left and the face on the right.', '看看左边的长条形和右侧的轮廓。'),
      prompt:say('What do you see first?', '你先看到了什么？'),
      guesses:[say('A duck', '鸭子'), say('A rabbit', '兔子'), say('Both', '两种都看到了')],
      reveal:say('Trace a clue', '圈出线索'), close:say('Hide the trace', '隐藏线索'),
      variant:[say('Trace the rabbit', '圈出兔子的线索'), say('Trace the duck', '圈出鸭子的线索')],
      term:say('Ambiguous figure · one image with two possible readings', '双关图形 · 一幅图可以有两种看法'),
      result:[say('For the duck, the long shape is a bill pointing left.', '如果是鸭子，左边的长条是朝左的嘴。'),
        say('For the rabbit, the long shapes are ears. Its nose points right.', '如果是兔子，长条是耳朵，鼻子朝右。')],
      why:say('Your brain can read the same outlines as two different animals.', '同样的轮廓，大脑可以看成两种不同的动物。')
    },
    {
      id:'cube', name:say('Cube', '立方体'), title:say('Flip a cube with your eyes', '用眼睛把立方体翻个面'),
      caption:say('Follow the wire edges. Look for the square that seems closer.', '沿着线条看，找找哪个方形看起来更近。'),
      prompt:say('Which square looks like the front face?', '哪个方形看起来是正面？'),
      guesses:[say('Lower left', '左下方'), say('Upper right', '右上方'), say('It switches', '会来回变')],
      reveal:say('Shade a front face', '给一个正面上色'), close:say('Remove the shading', '去掉颜色'),
      variant:[say('Shade the upper right', '给右上方上色'), say('Shade the lower left', '给左下方上色')],
      term:say('Necker cube', '内克尔立方体'),
      result:[say('The lower-left square is marked as the front.', '左下方的方形标成了正面。'),
        say('The upper-right square is marked as the front.', '右上方的方形标成了正面。')],
      why:say('Without a clear depth clue, your brain can flip between two views.', '缺少明确的远近线索时，大脑可以在两种看法之间切换。')
    }
  ];

  const tested = new Set();
  const states = exhibits.map(() => ({guess:null, reveal:false, variant:false, traced:false}));
  const svg = $('#exhibit-art svg');
  const stage = $('#exhibit-art');
  const line = $('#line-length');
  let active = 0;
  let trial = 0;
  const history = [];
  const units = value => say(`${value} units`, `${value} 图格`);
  const measurements = length => {
    const difference = length - lineReference;
    return say(`B: ${length} units · A: ${lineReference} units · difference: ${difference > 0 ? '+' : ''}${difference} units`,
      `B：${length} 图格 · A：${lineReference} 图格 · 差值：${difference > 0 ? '+' : ''}${difference} 图格`);
  };
  const evidenceCount = count => say(`${count} of ${exhibits.length} tested`, `已验证 ${count}／${exhibits.length} 项`);
  const complete = say('All seven tested. ★', '七项全部验证完成 ★');
  const combine = (parts, lang) => parts.join(lang === 'zh' ? '' : ' ');
  const paired = (...parts) => say(combine(parts.map(part => part.en), 'en'), combine(parts.map(part => part.zh), 'zh'));
  const matchFeedback = [say('Good eye!', '眼力真好！'), say('Surprise!', '没想到吧！')];
  const matchResult = (result, guess) => paired(matchFeedback[guess === 2 ? 0 : 1], result);
  const exhibitNext = say('Try another illusion', '试试下一个错觉');
  const lineResult = [say('Your match is shorter than A. The guides show by how much.', '你调的 B 比 A 短。看看辅助线差了多少。'),
    say('Your match is exact. The end guides line up.', '刚好一样长！末端的辅助线重合了。'),
    say('Your match is longer than A. The guides show by how much.', '你调的 B 比 A 长。看看辅助线差了多少。')];
  const buttons = (host, items, choose, className = 'btn ghost') => items.map((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = L(item);
    press(button, false);
    button.addEventListener('click', () => choose(index));
    host.append(button);
    return button;
  });

  function goToExhibit(index) {
    if (active === index) return;
    active = index;
    mountExhibit();
    $('#exhibit-title').focus({preventScroll:true});
    $('#workbench').scrollIntoView({block:'start'});
  }
  const stations = buttons($('#exhibit-stations'), exhibits.map(exhibit => exhibit.name), goToExhibit, 'btn ghost vision-station');
  const stationLabels = stations.map((button, index) => {
    button.innerHTML = `${OpticalArt.icon(exhibits[index].id)}<span class="vision-checked" aria-hidden="true">✓</span><span></span>`;
    return button.lastElementChild;
  });
  let guessButtons = [];

  function mountExhibit() {
    const exhibit = exhibits[active];
    const host = $('#exhibit-guesses');
    host.replaceChildren();
    guessButtons = buttons(host, exhibit.guesses || [], index => {
      const state = states[active];
      state.guess = index;
      if (!state.reveal && (exhibit.id === 'duck' || exhibit.id === 'cube')) state.traced = false;
      renderExhibit();
    });
    redrawArt();
    renderExhibit();
  }

  function redrawArt() {
    svg.innerHTML = OpticalArt.draw[exhibits[active].id](states[active].variant);
    if (exhibits[active].id === 'lines') updateLine();
  }

  function updateLine() {
    const value = Number(line.value);
    OpticalArt.setLine(svg, value);
    show('#line-size', units(value));
    line.setAttribute('aria-valuetext', L(units(value)));
  }

  function renderExhibit() {
    const exhibit = exhibits[active];
    const {guess, reveal, variant, adjusted} = states[active];
    const isLine = exhibit.id === 'lines';
    stage.dataset.reveal = String(reveal);
    stage.dataset.variant = String(variant);
    stage.dataset.guess = reveal || exhibit.guesses !== matchOptions ? '' : guess === 2 ? 'both' : guess === null ? '' : guess === 0 ? 'a' : 'b';
    show('#exhibit-title', exhibit.title);
    show('#exhibit-caption', exhibit.caption);
    show('#exhibit-phase', phases[reveal ? 2 : adjusted || guess !== null ? 1 : 0]);
    show('#exhibit-prompt', !reveal && guess !== null ? savedGuess : exhibit.prompt);
    hide('#exhibit-prompt', reveal);
    show('#exhibit-reveal', reveal ? exhibit.close : exhibit.reveal);
    $('#exhibit-reveal').setAttribute('aria-expanded', String(reveal));
    hide('#line-controls', !isLine);
    hide('#exhibit-guesses', isLine || reveal);
    // Keep a revealed trial fixed while its measurements are on the screen.
    line.disabled = reveal;
    if (isLine) updateLine();
    hide('#exhibit-reveal', !isLine && guess === null);
    hide('#exhibit-reset', isLine ? !adjusted && !reveal && trial === 0 : guess === null);
    hide('#exhibit-variant', !reveal || !exhibit.variant);
    if (exhibit.variant) show('#exhibit-variant', exhibit.variant[Number(variant)] || exhibit.variant[0]);
    hide('#exhibit-proof', !reveal);
    hide('#line-ledger', !isLine);
    const next = exhibits.findIndex((_, index) => !tested.has(index));
    hide('#exhibit-next', next === -1 || next === active);
    hide('#exhibit-continue', next !== -1);
    show('#exhibit-next', exhibitNext);
    if (reveal) {
      const result = isLine ? lineResult[Math.sign(Number(line.value) - lineReference) + 1] :
        (Array.isArray(exhibit.result) ? exhibit.result[Number(variant)] : exhibit.result);
      show('#exhibit-result', exhibit.guesses === matchOptions ? matchResult(result, guess) : result);
      show('#exhibit-why', exhibit.why);
      hide('#exhibit-name', !exhibit.term);
      if (exhibit.term) show('#exhibit-name', exhibit.term);
      if (isLine) {
        show('#line-result', measurements(Number(line.value)));
        const entries = history.map(length => {
          const item = document.createElement('li');
          item.textContent = L(measurements(length));
          return item;
        });
        $('#line-history').replaceChildren(...entries);
      }
    }
    guessButtons.forEach((button, index) => {
      button.textContent = L(exhibit.guesses[index]);
      press(button, guess === index);
    });
    stations.forEach((button, index) => {
      stationLabels[index].textContent = L(exhibits[index].name);
      press(button, active === index);
      button.dataset.tested = String(tested.has(index));
      if (tested.has(index)) button.setAttribute('aria-describedby', 'station-tested-label');
      else button.removeAttribute('aria-describedby');
    });
    show('#exhibit-progress', tested.size === exhibits.length ? complete : evidenceCount(tested.size));
  }

  line.addEventListener('input', () => {
    states[active].adjusted = true;
    states[active].lastMeasurement = null;
    updateLine();
    show('#exhibit-phase', phases[1]);
    hide('#exhibit-reset', false);
  });
  $('#exhibit-next').addEventListener('click', () => goToExhibit(exhibits.findIndex((_, index) => !tested.has(index))));
  $('#exhibit-reveal').addEventListener('click', () => {
    const state = states[active];
    state.reveal = !state.reveal;
    if (state.reveal) {
      const id = exhibits[active].id;
      if (id === 'lines' && state.lastMeasurement !== Number(line.value)) {
        state.lastMeasurement = Number(line.value);
        history.unshift(state.lastMeasurement);
        history.splice(3);
      }
      if (!state.traced && (id === 'duck' || id === 'cube')) {
        state.variant = state.guess === 0;
        state.traced = true;
      }
      tested.add(active);
    }
    renderExhibit();
  });
  $('#exhibit-variant').addEventListener('click', () => {
    const state = states[active];
    const id = exhibits[active].id;
    if (id === 'lines') {
      trial = (trial + 1) % lineStarts.length;
      state.lastMeasurement = null;
      state.adjusted = false;
      line.value = lineStarts[trial];
      state.reveal = false;
      renderExhibit();
      line.focus();
      return;
    }
    stage.dataset.variant = String(state.variant = !state.variant);
    if (id === 'motion') redrawArt();
    renderExhibit();
  });
  $('#exhibit-reset').addEventListener('click', () => {
    Object.assign(states[active], {guess:null, reveal:false, variant:false, traced:false, adjusted:false});
    if (exhibits[active].id === 'lines') {
      trial = 0;
      states[active].lastMeasurement = null;
      line.value = lineStarts[trial];
    }
    redrawArt();
    renderExhibit();
    (guessButtons[0] || line).focus();
  });

  const blindDistance = $('#blind-distance');
  const cover = {
    right:say('Cover your left eye without pressing on it.', '遮住左眼，别按压眼球。'),
    left:say('Cover your right eye without pressing on it.', '遮住右眼，别按压眼球。')
  };
  const eyeAlt = say('Numbered cross-section of a human eye', '带数字标注的人眼剖面图');
  const blindValue = value => say(`${value} of 100 steps`, `第 ${value}／100 格`);
  const blindGuesses = [say('It will vanish', '会消失'), say('It will stay', '不会消失')];
  const blindResults = [
    say('Nice find! Try again with both eyes open.', '找到了！现在睁开双眼，再试一次。'),
    say('Keep watching the cross. Try moving a bit closer or farther away.', '继续盯着十字。身体稍微靠近或离远一点再试试。')
  ];
  let eye = 'right';
  let blindGuess = null;
  let blindResult = null;
  const blindButtons = buttons($('#blind-guesses'), blindGuesses, index => {
    blindGuess = index;
    renderBlind();
    $('#blind-cover').focus({preventScroll:true});
  });
  function renderBlind() {
    $('#blind-marks').setAttribute('transform', eye === 'left' ? 'translate(360 0) scale(-1 1)' : '');
    $('#blind-dot').setAttribute('cx', 29 + 3 * Number(blindDistance.value));
    $$('#blind-eyes button').forEach(button => press(button, button.dataset.eye === eye));
    blindButtons.forEach((button, index) => { button.textContent = L(blindGuesses[index]); });
    hide('#blind-guesses', blindGuess !== null);
    hide('#blind-question', blindGuess !== null);
    hide('#blind-test', blindGuess === null);
    show('#blind-phase', phases[blindResult !== null ? 2 : blindGuess !== null ? 1 : 0]);
    show('#blind-cover', cover[eye]);
    show('#blind-value', blindValue(blindDistance.value));
    blindDistance.setAttribute('aria-valuetext', L(blindValue(blindDistance.value)));
    hide('#blind-proof', blindResult === null);
    if (blindResult !== null) show('#blind-result', blindResults[blindResult]);
  }
  $$('#blind-eyes button').forEach(button => button.addEventListener('click', () => {
    eye = button.dataset.eye;
    renderBlind();
    $('#blind-cover').focus();
  }));
  blindDistance.addEventListener('input', renderBlind);
  [$('#blind-found'), $('#blind-still')].forEach((button, index) => button.addEventListener('click', () => {
    blindResult = index;
    renderBlind();
  }));
  $('#blind-reset').addEventListener('click', () => {
    eye = 'right';
    blindGuess = null;
    blindResult = null;
    blindDistance.value = 55;
    renderBlind();
    blindButtons[0].focus();
  });

  const afterText = {
    choices:[say('Pink', '粉色'), say('Green', '绿色'), say('None', '没有残影')],
    captions:[say('Find the dot in the middle of the mint-green moth.', '找到薄荷绿飞蛾正中的小点。'),
      say('Keep your eyes on the dot. You can switch early.', '目光停在小点上。也可以提前切换。'),
      say('Keep looking at the same dot. Only the dot is drawn now.', '继续看同一个小点。现在画面上只有这个点。')],
    prompts:[say('What color might linger after the green moth disappears?', '绿飞蛾移开后，你猜会留下什么颜色的残影？'),
      say('Watch the dot. The moth fades from the screen after 15 seconds.', '盯住小点。15 秒后，屏幕上的飞蛾会消失。'),
      say('Did a faint moth appear in the empty space?', '空白处有没有出现一只淡淡的飞蛾？')],
    actions:[say('Start watching', '开始观察'), say('Switch to blank now', '现在切到空白'), say('Try again', '再试一次')],
    result:say('A pinkish moth may appear for a moment. Some people see very little.', '有时会看到一闪而过的淡粉色飞蛾。有些人几乎看不到。')
  };
  let afterState = 0;
  let afterGuess = null;
  let afterTimer = null;
  const afterDuration = 15000;
  let afterStartedAt = 0;
  const afterButtons = buttons($('#after-guesses'), afterText.choices, index => { afterGuess = index; renderAfter(); });
  const afterAction = $('#after-action');

  function renderAfter() {
    $('#after-stage').dataset.neutral = String(afterState === 2);
    show('#after-caption', afterText.captions[afterState]);
    show('#after-phase', phases[afterState === 0 && afterGuess !== null ? 1 : afterState]);
    show('#after-prompt', afterText.prompts[afterState]);
    show('#after-action', afterText.actions[afterState]);
    hide('#after-guesses', afterState !== 0);
    hide('#after-action', afterState === 0 && afterGuess === null);
    hide('#after-time', afterState !== 1);
    hide('#after-safety', afterState !== 0);
    hide('#after-proof', afterState !== 2);
    hide('#after-reset', afterState === 2 || (afterState === 0 && afterGuess === null));
    show('#after-result', afterText.result);
    afterButtons.forEach((button, index) => {
      button.textContent = L(afterText.choices[index]);
      press(button, afterGuess === index);
    });
  }
  function switchAfter() {
    clearInterval(afterTimer);
    afterTimer = null;
    afterState = 2;
    renderAfter();
  }
  function resetAfter(restoreFocus = true) {
    clearInterval(afterTimer);
    afterTimer = null;
    afterState = 0;
    afterGuess = null;
    renderAfter();
    if (restoreFocus) afterButtons[0].focus();
  }
  afterAction.addEventListener('click', () => {
    if (afterState === 2) return resetAfter();
    if (afterState === 1) return switchAfter();
    afterState = 1;
    afterStartedAt = performance.now();
    $('#after-progress').value = 0;
    afterTimer = setInterval(() => {
      const elapsed = performance.now() - afterStartedAt;
      $('#after-progress').value = elapsed / 1000;
      if (elapsed >= afterDuration) switchAfter();
    }, 100);
    renderAfter();
  });
  $('#after-reset').addEventListener('click', () => resetAfter());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && afterTimer !== null) resetAfter(false);
  });
  const evidence = {
    choices:[say('Light', '光'), say('A nerve signal', '神经信号')],
    actions:[say('Send the ball', '把球发出去'), say('Follow the signal', '跟着信号走')],
    results:[
      say('Light reaches the eye first. The retina’s light-sensing cells respond.', '光先到眼睛。视网膜上的感光细胞对光作出反应。'),
      say('Signals travel along the optic nerve. Your brain interprets them so you can catch the ball.', '信号沿视神经传到大脑。大脑解读信号，帮助你接住球。')
    ],
    feedback:[say('Exactly!', '猜对了！'), say('Here’s the order.', '来看看先后顺序。')]
  };
  let evidenceStep = 0;
  let evidenceGuess = null;
  const evidenceButtons = buttons($('#evidence-guesses'), evidence.choices, index => {
    evidenceGuess = index;
    renderEvidence();
  });
  const evidenceArt = $('#evidence-art');
  $('svg', evidenceArt).innerHTML = OpticalArt.signal();
  $('.vision-video-art svg').innerHTML = OpticalArt.video();
  function renderEvidence() {
    evidenceArt.dataset.step = evidenceStep;
    evidenceButtons.forEach((button, index) => {
      button.textContent = L(evidence.choices[index]);
      press(button, evidenceGuess === index);
    });
    hide('#evidence-question', evidenceStep > 0);
    hide('#evidence-guesses', evidenceStep > 0);
    hide('#evidence-action', evidenceGuess === null || evidenceStep === 2);
    hide('#evidence-reset', evidenceGuess === null);
    hide('#evidence-result', evidenceStep === 0);
    hide('#evidence-challenge', evidenceStep !== 2);
    if (evidenceStep < 2) show('#evidence-action', evidence.actions[evidenceStep]);
    if (evidenceStep > 0) show('#evidence-result', evidenceStep === 1
      ? paired(evidence.feedback[evidenceGuess], evidence.results[0]) : evidence.results[1]);
  }
  $('#evidence-action').addEventListener('click', () => {
    evidenceStep++;
    renderEvidence();
    if (evidenceStep === 2) $('#evidence-challenge summary').focus();
  });
  $('#evidence-reset').addEventListener('click', () => {
    evidenceStep = 0;
    evidenceGuess = null;
    $('#evidence-challenge').open = false;
    renderEvidence();
    evidenceButtons[0].focus();
  });

  const question = (q, options, explain) => ({q, options, answer:0, explain});
  const quiz = [
    question(say('What do light-sensitive cells in the retina do?', '视网膜上的感光细胞有什么作用？'),
      [say('Respond to light and start a signal', '对光作出反应，产生信号'), say('Guess the color of an object', '猜出物体的颜色'),
        say('Cast shadows on objects', '在物体上投下阴影'), say('Send light out of the eye', '把光从眼睛里射出去')],
      say('Light activates these receptors. Signals travel to the brain along the optic nerve.', '光会激活这些感光细胞。信号沿视神经传给大脑。')),
    question(say('What changed how bright the tiles looked?', '什么让两块砖看起来亮度不同？'),
      [say('The shadow and surrounding tiles', '阴影和周围的砖'), say('The gray drawn on each tile', '两块砖各自填上的灰色'),
        say('The size of your blind spot', '盲点的大小'), say('The names of the tiles', '两块砖的名字')],
      say('The tiles share one gray. The brain uses nearby lightness and the shadow as clues.', '两块砖的灰色相同。大脑会参考周围的明暗和阴影。')),
    question(say('Why can a dot disappear when you use just one eye?', '为什么只用一只眼看时，圆点可能消失？'),
      [say('Its image falls where the optic nerve leaves the eye', '圆点的像落在视神经离开眼球的位置'),
        say('The dot stops being drawn', '屏幕不再画那个圆点'), say('The other eye casts a shadow', '另一只眼投下了阴影'),
        say('Your eye runs out of light', '眼睛里的光用完了')],
      say('That spot on the retina has no light receptors. The brain can fill the gap.', '视网膜上的这个位置没有感光细胞。大脑会补上空缺。')),
    question(say('Why might you see pink after staring at the mint-green moth?', '盯着薄荷绿飞蛾后，为什么可能看到粉色？'),
      [say('Your visual system adapted to the green', '视觉系统适应了绿色'), say('The blank screen secretly draws pink', '空白屏幕偷偷画了粉色'),
        say('The blind spot grew', '盲点变大了'), say('Your eyes can only see pink after green', '看过绿色后，眼睛就只能看见粉色')],
      say('Color responses shift briefly after you stare at one color. This can leave an afterimage.', '一直看同一种颜色后，视觉系统对颜色的反应会短暂改变，因此可能出现后像。')),
    question(say('Why can a white sneaker still look white in blue shade?', '为什么白色运动鞋在蓝色阴影里还是可能看起来是白的？'),
      [say('Your brain accounts for some of the blue light', '大脑把部分蓝色归因于光线'), say('Your eye blocks all blue light', '眼睛挡住了所有蓝光'),
        say('The shoe makes its own white light', '鞋子自己发出白光'), say('All shaded objects look white', '阴影里的物体都看起来是白的')],
      say('Color constancy helps you recognize a surface color under different lighting.', '颜色恒常性帮助你在不同光线下认出物体的颜色。')),
    question(say('The duck becomes a rabbit. What actually changed?', '图里的鸭子变成了兔子。什么真的变了？'),
      [say('How you interpreted the outlines', '你对轮廓的解读'), say('The outlines on the screen', '屏幕上的轮廓'),
        say('The side of the screen you used', '你使用的屏幕一侧'), say('The number of animals drawn', '图上画的动物数量')],
      say('The same lines can belong to a duck’s bill or a rabbit’s ears.', '同样的线条既能看成鸭嘴，也能看成兔耳。')),
    question(say('Line A is 150 units. Your match is 158. What does the ruler prove?', 'A 长 150 图格，你把 B 调到 158 图格。用图尺能证明什么？'),
      [say('B is 8 units longer', 'B 长 8 图格'), say('B is 8 units shorter', 'B 短 8 图格'),
        say('A and B are equal', 'A 和 B 一样长'), say('The ruler cannot compare the two lines', '图尺无法比较两条线')],
      say('Subtract 150 from 158. The positive difference means your B is longer.', '158 减 150 等于 8。差值是正数，说明你调的 B 更长。')),
    question(say('How would you test if neighbors change the size you see?', '怎样检验周围的圆会不会影响中心圆看起来的大小？'),
      [say('Change the neighbors and keep the centers the same', '改变周围的圆，保持中心圆不变'),
        say('Change every circle at once', '一次改变所有圆'), say('Change only the centers', '只改变中心圆'),
        say('Skip measurements and trust the first guess', '不测量，只相信第一次的猜测')],
      say('Keeping the centers fixed lets you test just the effect of their neighbors.', '保持中心圆不变，就能单独检验周围圆形的影响。')),
    question(say('The same gray looks lighter in a shadow. Which part is perception?', '同一种灰色在阴影里看起来更亮。哪一步属于知觉？'),
      [say('The brain’s judgment of lightness', '大脑对明暗的判断'), say('Light reaching the eye', '光线到达眼睛'),
        say('The screen using the same gray', '屏幕显示同一种灰色'), say('The width of the reveal strip', '色带的宽度')],
      say('Sensation detects light. Perception is the brain’s interpretation of those signals.', '感觉来自对光的感受。知觉是大脑对这些信号的解读。'))
  ];
  const quizHost = $('#vision-quiz');
  Lab.quiz(quizHost, quiz, {count:quiz.length});
  $('.qtext', quizHost).tabIndex = -1;
  const quizFeedback = $('.feedback', quizHost);
  quizFeedback.setAttribute('role', 'status');
  quizFeedback.id = 'vision-quiz-feedback';
  $('.explain', quizHost).id = 'vision-quiz-explanation';
  const quizNext = $('.qnext', quizHost);
  quizNext.setAttribute('aria-describedby', 'vision-quiz-feedback vision-quiz-explanation');
  quizNext.addEventListener('click', () => $('.qtext', quizHost).focus());
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizNext.focus();
  });

  // Capture static copy even inside unopened details, and register every dynamic state.
  const pairedElement = element => say((element.dataset.en ?? element.textContent).trim(), element.dataset.zh);
  const staticCopy = $$('.vision [data-zh], .vision-hero [data-zh]').map(pairedElement);
  const curriculum = say('Enrichment · Eyes and vision · Neural regulation', '课外拓展 · 眼和视觉 · 神经调节');
  const labels = [a, b, eyeAlt, topicTitle, curriculum];
  const quizCounter = (template, key, value) => say(...['en', 'zh'].map(lang =>
    template[lang].replace(`{${key}}`, value).replace('{t}', quiz.length)));
  const wrongAnswer = option => say(Lab.UI.wrong.en + option.en, Lab.UI.wrong.zh + option.zh);
  const dynamicCopy = [exhibits, lineResult, complete, cover, afterText, evidence, labels, phases,
    savedGuess, exhibitNext, blindGuesses, blindResults,
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    Array.from({length: quiz.length}, (_, i) => quizCounter(Lab.UI.q, 'n', i + 1)),
    Array.from({length: quiz.length + 1}, (_, i) => quizCounter(Lab.UI.done, 's', i)),
    Array.from({length: exhibits.length}, (_, i) => evidenceCount(i)),
    Array.from({length: 105}, (_, i) => [units(i + 96), measurements(i + 96)]),
    Array.from({length: 91}, (_, i) => blindValue(i + 10)),
    evidence.feedback.map(feedback => paired(feedback, evidence.results[0]))];
  function readingRows(input) {
    if (!input || typeof input !== 'object') return [];
    if ('en' in input && 'zh' in input) return [[input.en, 'en'], [input.zh, 'zh']];
    return Object.values(input).flatMap(readingRows);
  }
  const lessonRows = readingRows([staticCopy, dynamicCopy]);
  Lab.readAll(() => lessonRows);
  if (Lab.collectAll && Lab.registerPool) Lab.registerPool(readingRows([quiz, quiz.map(q => wrongAnswer(q.options[q.answer]))]));

  const blindPassage = $$('#blind-spot .vision-steps li[data-zh]').map(pairedElement);
  const blindPrompt = pairedElement($('#blind-question'));
  const blindWhy = pairedElement($('#blind-why'));
  const narration = {
    exhibit: () => {
      const exhibit = exhibits[active];
      if (!states[active].reveal) return [L(exhibit.caption), L(exhibit.prompt)];
      const result = [$('#exhibit-result').dataset.visionText, L(exhibit.why)];
      if (exhibit.id === 'lines') result.push(L(measurements(Number(line.value))));
      return result;
    },
    blind: () => blindGuess === null ? [L(blindPrompt)] : blindResult !== null ? [L(blindResults[blindResult]), L(blindWhy)]
      : [L(cover[eye]), ...blindPassage.map(L)],
    after: () => afterState === 2 ? [L(afterText.captions[2]), L(afterText.result)]
      : [L(afterText.captions[afterState]), L(afterText.prompts[afterState])]
  };
  Lab.readAll(() => readingRows(exhibits.filter(exhibit => exhibit.guesses === matchOptions)
    .flatMap(exhibit => [matchResult(exhibit.result, 2), matchResult(exhibit.result, 0)])));
  $$('[data-voice]').forEach(button => button.addEventListener('click', () => {
    const parts = narration[button.dataset.voice]();
    const lang = Lab.lang;
    const read = index => Lab.speak(parts[index], {
      lang, inner:index > 0,
      onend: ok => { if (ok && index + 1 < parts.length) read(index + 1); }
    });
    read(0);
  }));

  function translate() {
    renderExhibit();
    renderBlind();
    renderAfter();
    renderEvidence();
    $('#eye-diagram').alt = L(eyeAlt);
    $('#illusion-lab').setAttribute('aria-label', L(say('Illusion lab', '错觉实验室')));
    document.title = `${L(topicTitle)} · ${L(siteName)}`;
    const voice = $('.lab-nav .lab-voice');
    if (voice) {
      voice.title = L(say('Read-aloud voice', '朗读声音'));
      voice.setAttribute('aria-label', voice.title);
    }
    const theme = $('.lab-nav .lab-theme');
    if (theme) theme.setAttribute('aria-label', theme.title = L(Lab.UI.theme));
    $$('.lab-lang button').forEach(button => press(button, button.dataset.lang === Lab.lang));
  }
  Lab.ready(() => {
    const crumb = $('.lab-nav .crumb');
    if (crumb && !$('.t', crumb)) {
      const topic = document.createElement('span');
      const title = document.createElement('span');
      topic.className = 't';
      title.dataset.en = topicTitle.en;
      title.dataset.zh = topicTitle.zh;
      title.textContent = L(topicTitle);
      topic.append('/ ', title);
      crumb.append(topic);
    }
    const footer = $('.lab-footer > p');
    if (footer) {
      footer.dataset.en = curriculum.en;
      footer.dataset.zh = curriculum.zh;
      footer.textContent = L(curriculum);
    }
  });
  mountExhibit();
  Lab.onLang(translate);
})();
