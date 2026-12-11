(() => {
  'use strict';
  const $ = Lab.$, $$ = Lab.$$, L = Lab.L;
  const o = (en, zh) => ({en, zh});
  const text = {
    liquid: o('Liquid', '液体'),
    boiling: o('At its boiling point', '达到沸点'),
    gas: o('Gas', '气体'),
    skyArt: o('A star map of possible bead strings', '各种串珠排列组成的星图'),
    skyBeads: o('Four bead choices', '四种珠子可选'),
    skyPairs: o('All the two-bead strings', '两颗珠子的全部排列'),
    skyDots: o('One dot per string', '一个光点代表一种排列'),
    skyClusters: o('Dots stand for groups of strings', '一个光点代表一组排列'),
    skyMax: o('At one check per second, this takes about 136 years.', '每秒检查一种排列，大约要 136 年。'),
    design: o('Design', '设计'), make: o('Make', '制作'), test: o('Test', '检测'),
    starter: o('The sample is ready to splash-test. Try the two triangles first.', '样品可以做溅水检测了。先试试两个三角形。'),
    changed: o('The pattern changed. Make a sample or splash-test it now.', '排列变了。可以先制作样品，也可以直接检测。'),
    chosen: o('Sample made. Splash it to see how it holds up.', '样品做好了。溅些水，看看它的表现。'),
    remix: o('The model found two ways to change one piece.', '模型找到了两种只改一处的方案。'),
    skipped: o('Here are two more edits to compare.', '再比较两种改法。'),
    updated: o('The model now takes the water penalty into account.', '模型现在把遇水扣分也算进去了。'),
    tweak: o('Try the model’s next suggestion, or swap a piece by hand.', '试试模型的新方案，或自己换一个图形。'),
    repeated: o('Water weakened the repeating pattern. That can cost up to 37 points.', '重复排列遇水变弱，最多会被扣 37 分。'),
    weak: o('The drops slid off. The coating scored below the 72-point target.', '水滴滑走了。保护膜的得分低于 72 分。'),
    held: o('The drops slid off. The coating reached the 72-point target.', '水滴滑走了。保护膜达到了 72 分的目标。'),
    score: o('Predicted score', '预测分数'),
    checked: o('Splash test score', '溅水检测分数'),
    a: o('Idea A', '方案 A'), b: o('Idea B', '方案 B'),
    c: o('Circle', '圆形'), t: o('Triangle', '三角形'), s: o('Square', '方形'),
    none: o('Empty', '空'),
    cool: o('At 85 °C, the change generally helped the films last longer.', '在 85 °C 下，这项改动通常延长薄膜寿命。'),
    hot: o('At 140 °C, the same change generally shortened the films’ lifetime.', '在 140 °C 下，同一改动通常缩短薄膜寿命。'),
    quizRight: o('You got it!', '答对了！'),
    quizAnswer: o('Here’s the answer', '正确答案'),
    curriculum: o('Enrichment · molecules and atoms, properties of matter, and AI', '课外拓展 · 分子和原子、物质的性质、人工智能'),
    voice: o('Read-aloud settings', '朗读设置')
  };
  const degrees = value => o(`${value} °C`, `${value} 摄氏度`);
  const thermometer = $('#temperature');
  const boilPoints = {ethanol:78, ether:-25};
  function renderBoil() {
    const value = thermometer.valueAsNumber;
    $('#temperature-value').textContent = `${value} °C`;
    thermometer.setAttribute('aria-valuetext',L(degrees(value)));
    for (const [name, point] of Object.entries(boilPoints)) {
      const state = value === point ? 'boiling' : value > point ? 'gas' : 'liquid';
      $(`[data-liquid="${name}"]`).dataset.phase = state;
      $(`#${name}-phase`).textContent = L(text[state]);
    }
  }
  thermometer.oninput = renderBoil;

  const researchTemp = $('#research-temp');
  function renderResearch() {
    const value = researchTemp.valueAsNumber;
    const hot = value === 140;
    $('#research-temp-value').textContent = `${value} °C`;
    researchTemp.setAttribute('aria-valuetext',L(degrees(value)));
    $('#research-result').dataset.hot = hot;
    $('#research-arrow').textContent = hot ? '↓' : '↑';
    $('#research-outcome').textContent = L(hot ? text.hot : text.cool);
  }
  researchTemp.oninput = renderResearch;

  const sky = $('#star-map');
  const skyCtx = sky.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let slots = 8, fromSlots = 1, skyFrame = 0;
  function noise(n) { const x = Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }
  const beadColors = ['#a5f8d4','#ffd3a0','#aabfff','#f2b4e6'];
  function drawBeads(w,h) {
    const ctx = skyCtx;
    const spacing = Math.min(w*.21,93);
    const rise = Math.min(h*.126,51);
    function bead(x,y,kind) {
      const colors = beadColors[kind];
      const gradient = ctx.createRadialGradient(x-4,y-5,1,x,y,12);
      gradient.addColorStop(0,'#fff');
      gradient.addColorStop(.44,colors);
      gradient.addColorStop(1,'#8094bb');
      ctx.fillStyle = gradient;
      ctx.beginPath(); ctx.arc(x,y,12,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#122c39';
      ctx.font = '800 14px system-ui';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(kind+1),x,y+1);
    }
    for (let row=0; row<(slots === 1 ? 1 : 4); row++) {
      const y = h*.58 + (slots === 1 ? 0 : (row-1.5)*rise);
      for (let col=0; col<4; col++) {
        const x = w*.5+(col-1.5)*spacing;
        if (slots === 2) {
          ctx.fillStyle = '#daedf0';
          ctx.fillRect(x-14,y-1,28,2);
          bead(x-14,y,row);
          bead(x+14,y,col);
        } else {
          bead(x,y,col);
        }
      }
    }
  }
  function drawSky(prev = slots, progress = 1) {
    const w = sky.clientWidth, h = sky.clientHeight, dpr = Math.min(devicePixelRatio || 1,2);
    if (!w || !h) return;
    if (sky.width !== Math.round(w*dpr) || sky.height !== Math.round(h*dpr)) {
      sky.width = Math.round(w*dpr); sky.height = Math.round(h*dpr);
    }
    const ctx = skyCtx;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    if (slots <= 2) { drawBeads(w,h); return; }
    const depth = prev+(slots-prev)*progress;
    const dots = Math.min(1050,4**Math.max(prev,slots));
    const size = Math.min(w,h);
    for (let k = 0; k < dots; k++) {
      const group = k%4;
      const turn = group*Math.PI/2, noiseA = noise(k+4), noiseB = noise(k+109);
      const radius = size*((k < 4 ? .40 : .024+.47*noiseA)/(1+Math.max(0,depth-3)*.01));
      const angle = turn + radius/size*5 + (k < 4 ? 0 : (noiseB-.5)*(.62+depth*.014));
      const x = w*.51+Math.cos(angle)*radius*Math.min(1.72,w/size*.97);
      const y = h*.55+Math.sin(angle)*radius*.79;
      const appear = k < 4**prev ? 1 : progress;
      const disappear = k < 4**slots ? 1 : 1-progress;
      const r = dots < 70 ? 2.4 + noiseB*1.8 : .75 + 1.5*noiseB;
      ctx.globalAlpha = (.42+noiseA*.58)*appear*disappear;
      ctx.fillStyle = beadColors[group];
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function animateSky(duration = 300) {
    cancelAnimationFrame(skyFrame);
    if (reduceMotion.matches || slots <= 2) { drawSky(); return; }
    const start = performance.now(), prev = fromSlots;
    function step(now) {
      const p = Math.min(1,(now-start)/duration);
      drawSky(prev,1-(1-p)**3);
      if (p < 1) skyFrame = requestAnimationFrame(step);
    }
    skyFrame = requestAnimationFrame(step);
  }
  function countLabel(n) {
    const count = (4**n).toLocaleString('en-US');
    return o(`${count} strings`,`${count} 种排列`);
  }
  function slotLabel(n) { return o(n === 1 ? '1 bead' : `${n} beads`,`${n} 颗珠子`); }
  function timeLabel(n) {
    const count = 4**n;
    if (n === 16) return text.skyMax;
    const unit = count < 60 ? ['second','秒',1] : count < 3600 ? ['minute','分钟',60]
      : count < 86400 ? ['hour','小时',3600] : count < 86400*365 ? ['day','天',86400] : ['year','年',86400*365];
    const value = Math.round(count/unit[2]);
    return o(`At one check per second, this takes about ${value} ${unit[0]}${value === 1 ? '' : 's'}.`,
      `每秒检查一种排列，大约要 ${value} ${unit[1]}。`);
  }
  function renderSky(paint = true) {
    $('#sky-count').textContent = L(countLabel(slots));
    const key = slots === 1 ? text.skyBeads : slots === 2 ? text.skyPairs : slots <= 4 ? text.skyDots : text.skyClusters;
    $('#sky-key').textContent = L(key);
    $('#zoom').value = slots;
    $('#zoom').setAttribute('aria-valuetext',L(slotLabel(slots)));
    $('#zoom-value').textContent = L(slotLabel(slots));
    $('#sky-time').textContent = L(timeLabel(slots));
    sky.setAttribute('aria-label',`${L(text.skyArt)}. ${L(countLabel(slots))}.`);
    if (paint) drawSky();
  }
  function setSlots(n) { fromSlots = slots; slots = n; renderSky(false); animateSky(); }
  $('#zoom').oninput = e => setSlots(Number(e.target.value));
  $('#zoom-out').onclick = () => { setSlots(16); $('#zoom').focus({preventScroll:true}); };
  $('#reset-sky').onclick = () => { setSlots(1); $('#zoom').focus({preventScroll:true}); };
  new ResizeObserver(() => drawSky()).observe(sky);
  const skyEntrance = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    if (slots === 8 && !reduceMotion.matches) animateSky(800);
    skyEntrance.disconnect();
  }, {threshold:.25});
  skyEntrance.observe(sky);


  const shapes = ['c','t','s'];
  const weights = {grip:{c:9,t:32,s:18},rinse:{c:32,t:8,s:18}};
  const passMark = 72;
  const goal = $('#design-goal');
  const editor = $('#film-editor');
  let run;

  function repeats(pattern) {
    return pattern.length > 1 && pattern.every(piece => piece === pattern[0]);
  }
  function baseScore(pattern) {
    const total = pattern.reduce((score,piece) => score+weights[goal.value][piece],36);
    return Math.max(0,Math.min(100,total-25*Math.max(0,pattern.length-2)-10*Math.max(0,2-pattern.length)));
  }
  function wetScore(pattern) { return Math.max(0,baseScore(pattern) - (repeats(pattern) ? 37 : 0)); }
  function predict(pattern) { return run.learned ? wetScore(pattern) : baseScore(pattern); }
  function proposals(pattern) {
    const edits = new Map();
    const original = pattern.join('');
    const add = variant => { if (variant.join('') !== original) edits.set(variant.join(''),variant); };
    pattern.forEach((_,i) => {
      shapes.forEach(part => add(pattern.map((p,k) => k === i ? part : p)));
      if (pattern.length > 1) add(pattern.filter((_,k) => k !== i));
    });
    if (pattern.length < 3) shapes.forEach(part => add([...pattern,part]));
    return Array.from(edits.values()).sort((a,b) => predict(b)-predict(a));
  }
  const readout = (prefix, value) => o(`${prefix.en} · ${value}/100 points`,`${prefix.zh} · ${value}/100 分`);
  const patternLabel = pattern => o(pattern.map(piece => text[piece].en).join(', '), pattern.map(piece => text[piece].zh).join('、'));
  const swatches = pattern => pattern.map(piece => `<i class="swatch ${piece}"></i>`).join('');
  const pieceLabel = i => o(`Piece ${i+1}`,`第 ${i+1} 块`);
  const shortScore = n => `${n}/100`;

  for (let i=0; i<3; i++) {
    const label = document.createElement('label');
    const name = document.createElement('span');
    const select = document.createElement('select');
    if (i > 0) select.add(new Option('',''));
    for (const shape of shapes) select.add(new Option('', shape));
    select.onchange = () => {
      changePattern($$('select',editor).map(field => field.value).filter(Boolean));
    };
    label.append(name,select);
    editor.append(label);
  }

  function renderSuggestions() {
    const list = proposals(run.parent);
    const begin = (run.skip*2)%list.length;
    const candidates = [list[begin],list[(begin+1)%list.length]];
    const buttons = $$('#candidates button');
    candidates.forEach((pattern,i) => {
      const score = predict(pattern);
      const info = L(readout(text.score,score));
      const button = buttons[i];
      const selected = run.pattern.join('') === pattern.join('');
      button.setAttribute('aria-pressed', String(selected));
      button.querySelector('b').textContent = L(i === 0 ? text.a : text.b);
      const artwork = button.querySelector('.pattern');
      artwork.setAttribute('aria-label', L(patternLabel(pattern)));
      artwork.innerHTML = swatches(pattern);
      button.querySelector('.score-label').textContent = info;
      button.querySelector('meter').value = score;
      button.onclick = () => changePattern(pattern, false);
    });
  }
  $('#candidates').innerHTML = [0,1].map(() => `<button type="button" class="studio-btn secondary candidate">
    <b></b><span class="pattern" role="img"></span><span class="score-label"></span>
    <meter min="0" max="100" aria-hidden="true"></meter></button>`).join('');

  function renderDesign() {
    const tested = run.phase === 'test';
    const prediction = predict(run.pattern);
    const art = $('#design-art');
    editor.querySelectorAll('label').forEach((label,i) => {
      label.firstElementChild.textContent = L(pieceLabel(i));
      const select = label.lastElementChild;
      for (const option of select.options) option.textContent = L(text[option.value || 'none']);
      select.value = run.pattern[i] || '';
      select.disabled = i === 2 && run.pattern.length < 2;
    });
    $('#design-steps').setAttribute('aria-label', [text.design,text.make,text.test].map(L).join(', '));
    $$('#design-steps li').forEach(step => {
      if (step.dataset.step === run.phase) step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
    });
    $('#design-film').innerHTML = swatches(run.pattern);
    art.dataset.phase = tested ? (repeats(run.pattern) ? 'fail' : 'pass') : run.phase === 'make' ? 'make' : 'dry';
    $('#design-score').textContent = shortScore(prediction);
    $('#wet-score').textContent = tested ? shortScore(run.result) : '—';
    if (!tested) $$('.phone-glass > i',art).forEach(drop => drop.getAnimations().forEach(animation => animation.cancel()));
    $('#design-feedback').textContent = L(run.feedback);
    $('#design-feedback').toggleAttribute('data-badge',tested && run.result >= passMark);
    $('#redesign').disabled = !tested;
    renderSuggestions();
  }

  function changePattern(pattern, updateSuggestions = true) {
    run.pattern = pattern;
    if (updateSuggestions) {
      run.parent = pattern;
      run.skip = 0;
    }
    run.phase = 'design';
    run.feedback = text.changed;
    renderDesign();
  }
  function resetDesign() {
    goal.value = 'grip';
    run = {pattern:['t','t'],parent:['t','t'],phase:'make',skip:0,learned:false,feedback:text.starter};
    renderDesign();
  }

  goal.onchange = () => changePattern(run.pattern);
  $('#make').onclick = () => {
    run.phase = 'make';
    run.feedback = text.chosen;
    renderDesign();
  };
  $('#splash').onclick = () => {
    run.result = wetScore(run.pattern);
    run.phase = 'test';
    run.feedback = repeats(run.pattern) ? text.repeated : run.result >= passMark ? text.held : text.weak;
    const art = $('#design-art');
    renderDesign();
    if (reduceMotion.matches) return;
    for (const drop of $$('.phone-glass > i',art)) {
      drop.getAnimations().forEach(animation => animation.cancel());
      const stays = repeats(run.pattern);
      drop.animate([
        {transform:'translateY(-36px) rotate(34deg)',opacity:0},
        {transform:'translateY(0) rotate(34deg)',opacity:.95,offset:.36},
        {transform:stays ? 'scale(1.57) rotate(34deg)' : 'translateY(290px) rotate(34deg)',opacity:stays ? .9 : 0}
      ], {duration:620,easing:'ease-out'});
    }
  };
  $('#redesign').onclick = () => {
    const learnedNow = !run.learned && repeats(run.pattern);
    run.learned ||= learnedNow;
    run.parent = run.pattern;
    run.pattern = proposals(run.parent)[0];
    run.phase = 'design';
    run.skip = 0;
    run.feedback = learnedNow ? text.updated : text.tweak;
    renderDesign();
    $('#splash').focus({preventScroll:true});
  };
  $('#keep').onclick = () => {
    run.parent = run.pattern;
    run.skip = 0;
    run.feedback = text.remix;
    renderDesign();
  };
  $('#skip').onclick = () => {
    run.skip++;
    run.feedback = text.skipped;
    renderDesign();
  };
  $('#reset-design').onclick = resetDesign;
  resetDesign();

  // Position the shared read-aloud button with a transform so it can follow the text without a layout shift.
  const findReadButton = new MutationObserver(() => {
    const button = $('body > .lab-hsay');
    if (!button) return;
    findReadButton.disconnect();
    const position = () => {
      if (!button.style.left || !button.style.top) return;
      const x = Math.min(parseFloat(button.style.left),scrollX + innerWidth - 48);
      const y = Math.max(scrollY,parseFloat(button.style.top) - (button.classList.contains('touch') ? 4 : 0));
      const translate = `${x}px ${y}px`;
      if (button.style.translate !== translate) button.style.translate = translate;
    };
    new MutationObserver(position).observe(button,{attributes:true,attributeFilter:['style']});
    position();
  });
  findReadButton.observe(document.body,{childList:true});

  function speakParts(parts) {
    const queue = [...new Set(parts.filter(Boolean))];
    const lang = Lab.lang;
    function next(ok) {
      if (ok && queue.length) Lab.speak(queue.shift(),{lang,inner:true,onend:next});
    }
    next(true);
  }
  function visibleText(root, selector) {
    return $$(selector,root).filter(node => node.getClientRects().length && !node.closest('[data-noread]')).map(node => {
      const copy = node.cloneNode(true);
      $$('rt, rp, .py, [aria-hidden="true"], [data-noread]',copy).forEach(child => child.remove());
      return copy.textContent.trim();
    });
  }
  const commonRead = '.studio-title :is(h1,h2), .exhibit-note [data-zh], .studio-details > :is(summary,p[data-zh])';
  function readSection(section, selector, extras = []) {
    speakParts([...visibleText($(section),`${commonRead}, ${selector}`),...extras]);
  }
  $('#hear-build').onclick = () => {
    const choices = $$('#bench select').filter(select => select.getClientRects().length).map(select => select.selectedOptions[0].textContent);
    readSection('#bench','.scope-label, #water-title, .studio-panel > p, #molecule-caption, #metrics dt, [data-read], #workbench label > span, #palette button, #undo, #reset-workbench',choices);
  };
  $('#hear-boil').onclick = () => readSection('#twins',
    '.twins-grid figcaption > *, .phase-chip, .compare-panel > p[data-zh], .boil-chart span, .studio-range span',
    [L(degrees(thermometer.valueAsNumber))]);
  $('#hear-sky').onclick = () => readSection('#galaxy',
    '#sky-caption, #sky-title, .studio-panel > p, .studio-range span, [data-read], #zoom-out, #reset-sky');
  $('#hear-design').onclick = () => {
    const choices = visibleText($('#design'),'.candidate b, .candidate .score-label');
    const patterns = $$('#candidates .pattern').filter(node => node.getClientRects().length).map(node => node.getAttribute('aria-label'));
    const scores = [L(readout(text.score,predict(run.pattern)))];
    if (run.phase === 'test') scores.push(L(readout(text.checked,run.result)));
    readSection('#design','#design-caption, #design-title, #design-steps li, .studio-panel > p, .design-actions button, #film-editor label > span',
      [goal.selectedOptions[0].textContent,L(patternLabel(run.pattern)),...scores,...choices,...patterns]);
  };
  $('#hear-research').onclick = () => readSection('#research',
    '#robot-caption, #research-title, .studio-range span, .studio-panel > p, #research-outcome, .research-card summary strong, .research-copy p[data-zh]',
    [L(degrees(researchTemp.valueAsNumber))]);

  const quiz = [
    {q:o('What do the sticks between balls show?','球之间的棍代表什么？'),
      options:[o('Bonds joining atoms','连接原子的化学键'),o('Extra atoms','多出来的原子'),o('Drops of water','水滴')],answer:0,
      explain:o('The balls represent atoms. The sticks represent bonds between them.','球代表原子，棍代表原子间的化学键。')},
    {q:o('Oxygen already has one single bond. What fits its last open slot?','氧已经形成了一根单键。最后一个空位能接什么？'),
      options:[o('A single bond to hydrogen','用一根单键接到氢'),o('A double bond to carbon','用一根双键接到碳'),o('A triple bond to nitrogen','用一根三键接到氮')],answer:0,
      explain:o('Oxygen has two slots here. The first bond leaves room for one more stick.','这个模型里，氧有两个位置。接上一根键后，只能再接一根。')},
    {q:o('How can two molecules have the same formula but different boiling points?','两种分子的化学式相同，沸点为什么会不同？'),
      options:[o('Their atoms can connect in different ways','原子的连接方式可以不同'),o('A formula measures the boiling point','化学式能测出沸点'),o('The molecules must have different masses','它们的质量一定不同')],answer:0,
      explain:o('Ethanol’s oxygen–hydrogen end gives it stronger attractions between molecules. That raises its boiling point.','乙醇分子末端的氧和氢让分子之间的吸引更强。因此，乙醇的沸点更高。')},
    {q:o('Why does bent water have an uneven spread of charge?','弯曲的水分子为什么电荷分布不均？'),
      options:[o('Its two bond pulls do not cancel','两根键的拉力没有抵消'),o('Its hydrogens have different masses','两颗氢的质量不同'),o('All three atoms pull equally','三颗原子的拉力完全一样')],answer:0,
      explain:o('Oxygen pulls more strongly than hydrogen. The bent shape keeps the pulls from canceling.','氧比氢更容易吸引电子。分子是弯的，两根键的拉力不会相互抵消。')},
    {q:o('Three bead slots each have four choices. How many strings can you make?','三个串珠位置，每个位置有四种选法。一共能串出多少种？'),
      options:[o('64 strings','64 种'),o('12 strings','12 种'),o('16 strings','16 种')],answer:0,
      explain:o('Each extra slot multiplies the options by four. Four times four times four is 64.','每多一个位置，组合数就变成四倍。四乘四再乘四等于 64。')},
    {q:o('What can a property prediction help researchers do?','性质预测能帮研究人员做什么？'),
      options:[o('Pick promising samples to test','挑选值得检测的样品'),o('Prove a sample is safe','证明样品安全'),o('Measure its real boiling point directly','直接测出真实沸点')],answer:0,
      explain:o('A model estimates a property from patterns. An experiment checks what actually happens.','模型根据规律估计性质，实验用来检验实际结果。')},
    {q:o('Your top-scoring coating fails the splash test. What comes next?','预测分最高的保护膜没通过溅水检测。下一步该怎么做？'),
      options:[o('Use the result to change the design and test again','根据结果修改设计，再检测'),o('Discard the result and keep the prediction','扔掉结果，只信预测'),o('Use it today because it scored highest','分数最高，今天就用')],answer:0,
      explain:o('A failed test teaches you where to improve. Make and test the updated design.','失败的检测能指出改进方向。修改后，再制作样品并检测。')},
    {q:o('A new battery material needs less of one mined resource. What else matters?','新电池材料能少用一种矿产。还应该考虑什么？'),
      options:[o('Safety, other raw materials, and how long it lasts','安全性、其他原料和使用寿命'),o('Only how the sample looks','只看样品的外观'),o('Only the prediction score','只看预测分数')],answer:0,
      explain:o('Consider safety and resources from making the material to using and disposing of it.','从制造到使用、报废，都要考虑安全和资源消耗。')}
  ];
  const quizHost = $('#studio-quiz');
  Lab.quiz(quizHost,quiz,{count:quiz.length,pool:quiz});
  const quizQuestion = $('.qtext',quizHost);
  const quizFeedback = $('.feedback',quizHost);
  const quizExplanation = $('.explain',quizHost);
  quizQuestion.tabIndex = -1;
  quizFeedback.setAttribute('role','status');
  quizExplanation.id = 'quiz-why';
  $('.qnext',quizHost).setAttribute('aria-describedby',quizExplanation.id);
  const quizAnswer = option => o(`${text.quizAnswer.en} · ${option.en}`, `${text.quizAnswer.zh} · ${option.zh}`);
  $('#hear-quiz').onclick = () => {
    const counter = $('.qtext > small',quizHost);
    const prompt = counter ? [counter.textContent,...(Lab.readUnits(quizQuestion)?.parts ?? [])] : [quizQuestion.textContent];
    speakParts([...prompt,...visibleText(quizHost,'.opt, .feedback, .explain, .qnext')]);
  };
  function renderQuizFeedback() {
    const [correct] = visibleText(quizHost,'.opt.right');
    if (!correct) return;
    quizFeedback.style.color = '';
    quizFeedback.textContent = $('.opt.wrong',quizHost) ? `${L(text.quizAnswer)} · ${correct}` : L(text.quizRight);
  }
  quizHost.addEventListener('click', e => {
    if (e.target.closest('.opt')) {
      renderQuizFeedback();
      $('.qnext',quizHost).focus({preventScroll:true});
    } else if (e.target.closest('.qnext')) {
      quizQuestion.focus({preventScroll:true});
    }
  });
  Lab.onLang(() => {
    const {en,zh} = $('#bench h1').dataset;
    document.title = `${L({en,zh})} · ${L(Lab.UI.home)}`;
    $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
    for (const [selector,label] of [['.lab-voice',text.voice],['.lab-theme',Lab.UI.theme]]) {
      const control = $(selector);
      if (control) { control.title = L(label); control.setAttribute('aria-label',L(label)); }
    }
    const curriculum = $('.lab-footer > p');
    if (curriculum) curriculum.textContent = L(text.curriculum);
    renderQuizFeedback();
    renderBoil();
    renderSky();
    renderDesign();
    renderResearch();
    window.LabPinyin?.refresh();
  });

  if (Lab.collectAll) {
    const translated = $$('.studio-skip, main [data-zh]').filter(node => !node.closest('[data-noread]'));
    const groups = $$('main :is(p,li):has(> a)').filter(node => !node.closest('[data-noread]')).map(node =>
      o(node.textContent.trim(),[...node.childNodes].map(part => part.dataset?.zh ?? part.textContent).join('').trim()));
    const controls = [
      ...translated.map(node => o(node.textContent.trim(),node.dataset.zh)),
      ...$$('[data-nav]').map(node => o(node.dataset.nav,node.dataset.navZh)),
      ...groups,
      ...Array.from({length:3},(_,i) => pieceLabel(i)),
      ...Array.from({length:151},(_,i) => {
        const value = i-40;
        return o(`${value} °C`,`${value} °C`);
      })
    ];
    const readQuiz = [Lab.UI.nextQ,Lab.UI.again,...quiz.map(q => quizAnswer(q.options[q.answer]))];
    for (let i=0; i<=quiz.length; i++) {
      if (i) readQuiz.push(o(...['en','zh'].map(lang => Lab.UI.q[lang].replace('{n}',i).replace('{t}',quiz.length))));
      readQuiz.push(o(...['en','zh'].map(lang => Lab.UI.done[lang].replace('{s}',i).replace('{t}',quiz.length))));
    }
    const temperatures = Array.from({length:151},(_,i) => degrees(i-40)).concat(degrees(140),o('140 °C','140 °C'));
    const counts = Array.from({length:16},(_,i) => i+1).flatMap(n => [countLabel(n),slotLabel(n),timeLabel(n)]);
    const scores = Array.from({length:101},(_,n) => [readout(text.score,n),readout(text.checked,n),o(shortScore(n),shortScore(n))]).flat();
    const one = shapes.map(s => [s]);
    const two = one.flatMap(parts => shapes.map(s => [...parts,s]));
    const three = two.flatMap(parts => shapes.map(s => [...parts,s]));
    const patterns = [...one,...two,...three].map(patternLabel);
    Lab.registerPool([...Object.values(text),...controls,...temperatures,...counts,...scores,...patterns,...readQuiz,...quiz.flatMap(q => [q.q,...q.options,q.explain])]
      .flatMap(t => [[t.en,'en'],[t.zh,'zh']]));
  }
})();
