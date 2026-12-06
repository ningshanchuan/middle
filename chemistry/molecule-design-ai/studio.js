(() => {
  'use strict';
  const $ = Lab.$, $$ = Lab.$$, L = Lab.L;
  const o = (en, zh) => ({en, zh});
  const text = {
    boilRight: o('Yes! Ethanol stays liquid to a higher temperature.', '猜对了！乙醇要加热到更高的温度才沸腾。'),
    boilOther: o('Surprise! Ethanol has a higher boiling point, even with the same formula.', '揭晓：虽然化学式相同，乙醇的沸点却更高。'),
    skyRight: o('Yes! With two beads, each first bead has four possible partners.', '猜对了！串两颗珠子时，第一颗的每种选法都有四种搭配。'),
    skyOther: o('With two beads, each first bead has four partners. That makes sixteen pairs.', '串两颗珠子时，第一颗的每种选法都有四种搭配，一共十六种。'),
    skyArt: o('A star map of possible bead strings', '各种串珠排列组成的星图'),
    skyBeads: o('Four bead choices', '四种珠子可选'),
    skyPairs: o('All the two-bead strings', '两颗珠子的全部排列'),
    skyDots: o('One dot per string', '一个光点代表一种排列'),
    skyClusters: o('Dots stand for groups of strings', '一个光点代表一组排列'),
    skyMax: o('At one check per second, this takes about 136 years. That’s more than a century.', '每秒检查一种排列，大约要 136 年。比一个世纪还长。'),
    grip: o('Thin and grippy', '薄而牢固'),
    rinse: o('Thin and easy to rinse', '薄而易冲洗'),
    design: o('Design', '设计'), make: o('Make', '制作'), test: o('Test', '检测'),
    starter: o('Pick one pattern to try. Each shape is a piece of the coating.', '选一种图案试试。每个图形代表涂层中的一种小部件。'),
    selected: o('Selected', '已选'),
    remix: o('You kept that idea. Each new proposal changes one piece.', '你保留了这个方案。每个新方案只改一处。'),
    skipped: o('You kept the earlier design. Compare two different edits.', '你保留了之前的方案。比较另外两种改法吧。'),
    mixed: o('Test results are in. The model now favors more varied patterns.', '结果出炉了。模型现在更偏向搭配多样的方案。'),
    tweak: o('Test results are in. Try using the top score to guide your next pick.', '结果出炉了。下一轮可以参考最高分来选。'),
    chosen: o('That’s your sample. Predict how it will do in the splash test.', '样品做好了。猜猜它能不能通过溅水检测。'),
    expectedPass: o('It passed, just as you guessed!', '猜对了，样品达标！'),
    surprisePass: o('A surprise pass! This sample met the target.', '出乎意料，样品达标了！'),
    expectedFail: o('You spotted a risk. The sample missed the target.', '你看出了风险，样品没有达标。'),
    surpriseFail: o('The sample missed the target. What would you change?', '样品没有达标。你打算改哪里？'),
    weak: o('The mixed pattern held up, but its score was too low for this target.', '混合排列经受住了水滴，但分数还达不到这个目标的要求。'),
    repeated: o('Water weakened the repeating pattern. The first model missed that effect.', '遇水后，重复排列的表现变差了。第一版模型漏掉了这一点。'),
    held: o('The mixed pattern held up when water hit the screen.', '水溅上屏幕后，混合排列依然表现稳定。'),
    score: o('Predicted score', '预测得分'),
    checked: o('Splash test score', '溅水检测得分'),
    a: o('Idea A', '方案 A'), b: o('Idea B', '方案 B'),
    c: o('circle', '圆形'), t: o('triangle', '三角形'), s: o('square', '方形'),
    quizRight: o('You got it!', '答对了！'),
    quizAnswer: o('Here’s the answer', '正确答案'),
    curriculum: o('Enrichment · molecules and atoms, properties of matter, and AI', '课外拓展 · 分子和原子、物质的性质、人工智能'),
    voice: o('Read-aloud settings', '朗读设置')
  };

  let boilChoice = null;
  function renderBoil() {
    $('#boil-reveal').hidden = !boilChoice;
    $$('[data-boil]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.boil === boilChoice)));
    $('#boil-feedback').textContent = boilChoice ? L(boilChoice === 'ethanol' ? text.boilRight : text.boilOther) : '';
  }
  $$('[data-boil]').forEach(b => b.onclick = () => { boilChoice = b.dataset.boil; renderBoil(); });
  $('#reset-boil').onclick = () => { boilChoice = null; renderBoil(); $('[data-boil]').focus({preventScroll:true}); };

  const sky = $('#star-map');
  const skyCtx = sky.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let slots = 1, skyGuess = null, fromSlots = 1, skyFrame = 0;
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
    const dots = Math.min(1000,4**Math.max(prev,slots));
    const size = Math.min(w,h);
    for (let k = 0; k < dots; k++) {
      const group = k%4;
      const turn = group*Math.PI/2, noiseA = noise(k+4), noiseB = noise(k+109);
      const radius = size*((k < 4 ? .35 : .035+.44*noiseA)/(1+Math.max(0,depth-3)*.018));
      const angle = turn + radius/size*4 + (k < 4 ? 0 : (noiseB-.5)*(.83+depth*.018));
      const x = w*.51+Math.cos(angle)*radius*Math.min(1.72,w/size*.97);
      const y = h*.56+Math.sin(angle)*radius*.76;
      const appear = k < 4**prev ? 1 : progress;
      const disappear = k < 4**slots ? 1 : 1-progress;
      const r = dots < 70 ? 2.4 + noiseB*1.8 : .75 + 1.5*noiseB;
      ctx.globalAlpha = (.42+noiseA*.58)*appear*disappear;
      ctx.fillStyle = beadColors[group];
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function animateSky() {
    cancelAnimationFrame(skyFrame);
    if (reduceMotion.matches || slots <= 2) { drawSky(); return; }
    const start = performance.now(), prev = fromSlots;
    function step(now) {
      const p = Math.min(1,(now-start)/300);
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
    $('#sky-guess').hidden = skyGuess !== null;
    $('#sky-feedback').hidden = skyGuess === null;
    $('#zoom-panel').hidden = skyGuess === null;
    if (skyGuess !== null) $('#sky-feedback').textContent = L(skyGuess === 16 ? text.skyRight : text.skyOther);
    $('#sky-feedback').toggleAttribute('data-badge',skyGuess === 16);
    $('#zoom').value = slots;
    $('#zoom').setAttribute('aria-valuetext',L(slotLabel(slots)));
    $('#zoom-value').textContent = L(slotLabel(slots));
    $('#sky-time').textContent = L(timeLabel(slots));
    sky.setAttribute('aria-label',`${L(text.skyArt)}. ${L(countLabel(slots))}.`);
    if (paint) drawSky();
  }
  function setSlots(n) { fromSlots = slots; slots = n; renderSky(false); animateSky(); }
  $$('[data-guess]').forEach(b => b.onclick = () => { skyGuess = Number(b.dataset.guess); setSlots(2); $('#zoom').focus({preventScroll:true}); });
  $('#zoom').oninput = e => setSlots(Number(e.target.value));
  $('#zoom-out').onclick = () => { setSlots(16); $('#zoom').focus({preventScroll:true}); };
  $('#reset-sky').onclick = () => { skyGuess = null; setSlots(1); $('[data-guess="8"]').focus({preventScroll:true}); };
  new ResizeObserver(() => drawSky()).observe(sky);

  const shapes = ['c','t','s'];
  const weights = {grip:{c:9,t:32,s:18},rinse:{c:32,t:8,s:18}};
  const passMark = 72;
  const phoneLayout = matchMedia('(max-width: 760px)');
  let run = null;
  function repeats(pattern) { return pattern.length > 1 && pattern.every(piece => piece === pattern[0]); }
  function baseScore(pattern) {
    const total = pattern.reduce((score,piece) => score+weights[run.target][piece],36);
    return Math.max(0,Math.min(100,total-25*Math.max(0,pattern.length-2)-10*Math.max(0,2-pattern.length)));
  }
  function wetScore(pattern) { return Math.max(0,baseScore(pattern) - (repeats(pattern) ? 37 : 0)); }
  function predict(pattern) { return run.learned ? wetScore(pattern) : baseScore(pattern); }
  function proposals(pattern) {
    const edits = new Map();
    const add = variant => { if (variant.join('') !== pattern.join('')) edits.set(variant.join(''),variant); };
    pattern.forEach((_,i) => {
      shapes.forEach(part => add(pattern.map((p,k) => k === i ? part : p)));
      if (pattern.length > 1) add(pattern.filter((_,k) => k !== i));
    });
    if (pattern.length < 3) shapes.forEach(part => add([...pattern,part]));
    return Array.from(edits.values()).sort((a,b) => predict(b)-predict(a));
  }
  function preview(i) { return run.batch[i]; }
  function nextBatch() {
    const list = proposals(run.parent);
    const begin = (run.skip*2)%list.length;
    run.batch = [list[begin],list[(begin+1)%list.length]];
    run.selected = 0;
  }
  function readout(prefix, value) {
    return o(`${prefix.en} · ${value}/100 points`,`${prefix.zh} · ${value}/100 分`);
  }
  function patternLabel(pattern) {
    return o(pattern.map(piece => text[piece].en).join(', '), pattern.map(piece => text[piece].zh).join('、'));
  }
  function swatches(pattern) { return pattern.map(piece => `<i class="swatch ${piece}"></i>`).join(''); }
  function candidateLabel(i) { return i === 0 ? text.a : text.b; }

  function placePhone() {
    const testing = run && run.phase !== 'design';
    const slot = $(testing && phoneLayout.matches ? '#test-art-slot' : '#design-art-home');
    const art = $('#design-art');
    if (art.parentElement !== slot) slot.append(art);
  }
  phoneLayout.addEventListener('change',placePhone);

  function renderDesign() {
    const active = !!run, art = $('#design-art');
    $('#goal-panel').hidden = active;
    $('#design-game').hidden = !active;
    placePhone();
    if (!active) {
      $('#design-film').innerHTML = '';
      art.removeAttribute('data-phase');
      $('#ai-note').hidden = true;
      return;
    }
    const pattern = preview(run.selected);
    const isDesign = run.phase === 'design', tested = run.phase === 'test';
    $('#ai-note').hidden = !run.hasTested;
    $('#design-steps').setAttribute('aria-label', [text.design,text.make,text.test].map(L).join(', '));
    $$('#design-steps li').forEach(step => {
      if (step.dataset.step === run.phase) step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
    });
    const prediction = predict(pattern);
    $('#design-state').textContent = L(text[run.target]);
    $('#design-feedback').textContent = L(run.feedback);
    $('#design-feedback').toggleAttribute('data-badge',tested && run.result >= passMark);
    $('#design-actions').hidden = !isDesign;
    $('#test-panel').hidden = isDesign;
    $('#test-question').hidden = tested;
    $('#test-buttons').hidden = tested;
    $('#after-test').hidden = !tested;
    $('#wet-score').textContent = tested ? L(readout(text.checked,run.result)) : '';
    $('#test-note').textContent = tested ? L(run.testNote) : '';
    const focused = document.activeElement?.dataset.pick;
    $('#candidates').innerHTML = run.batch.map((p,i) => {
      if (!isDesign && run.selected !== i) return '';
      const score = p === pattern ? prediction : predict(p);
      const label = L(candidateLabel(i));
      const info = L(readout(text.score,score));
      const content = `<b>${label}</b><span class="pattern" role="img" aria-label="${L(patternLabel(p))}">${swatches(p)}</span><span class="score-label">${info}</span><meter min="0" max="100" value="${score}" aria-hidden="true"></meter>`;
      if (!isDesign) return `<div class="candidate sample">${content}</div>`;
      return `<button type="button" class="studio-btn secondary candidate" data-pick="${i}" aria-pressed="${run.selected === i}">${content}<span class="selected-mark" aria-hidden="true">${L(text.selected)}</span></button>`;
    }).join('');
    $$('[data-pick]').forEach(b => b.onclick = () => {
      run.selected = Number(b.dataset.pick);
      renderDesign();
    });
    if (isDesign && focused !== undefined) $(`[data-pick="${focused}"]`)?.focus({preventScroll:true});
    $('#design-film').innerHTML = swatches(pattern);
    art.dataset.phase = isDesign ? 'dry' : !tested ? 'make' : repeats(pattern) ? 'fail' : 'pass';
  }

  $$('[data-goal]').forEach(b => b.onclick = () => {
    run = {target:b.dataset.goal,parent:['c','t'],phase:'design',skip:0,learned:false,hasTested:false,feedback:text.starter};
    nextBatch(); renderDesign(); $('[data-pick="0"]').focus({preventScroll:true});
  });
  $('#keep').onclick = () => {
    run.parent = preview(run.selected); run.skip = 0; run.feedback = text.remix;
    nextBatch(); renderDesign();
  };
  $('#skip').onclick = () => { run.skip++; run.feedback = text.skipped; nextBatch(); renderDesign(); };
  $('#make').onclick = () => { run.phase = 'make'; run.feedback = text.chosen; renderDesign(); $('[data-test="pass"]').focus(); };
  $$('[data-test]').forEach(b => b.onclick = () => {
    const pattern = preview(run.selected);
    run.result = wetScore(pattern);
    const passes = run.result >= passMark, guessedPass = b.dataset.test === 'pass';
    run.feedback = passes ? (guessedPass ? text.expectedPass : text.surprisePass)
      : (guessedPass ? text.surpriseFail : text.expectedFail);
    run.testNote = repeats(pattern) ? text.repeated : (passes ? text.held : text.weak);
    run.phase = 'test'; run.hasTested = true; renderDesign(); $('#after-test').focus();
  });
  $('#redesign').onclick = () => {
    run.parent = preview(run.selected);
    const newLesson = !run.learned && repeats(run.parent);
    run.learned ||= newLesson;
    run.phase = 'design'; run.skip = 0; run.feedback = newLesson ? text.mixed : text.tweak;
    $('#edit-options').open = false;
    nextBatch(); renderDesign(); $('[data-pick="0"]').focus({preventScroll:true});
  };
  $('#reset-design').onclick = () => {
    run = null;
    $('#ai-note').open = false; $('#edit-options').open = false;
    renderDesign(); $('[data-goal="grip"]').focus({preventScroll:true});
  };
  function speakParts(parts) {
    const queue = [...new Set(parts.filter(Boolean))];
    const lang = Lab.lang;
    function next(ok) {
      if (ok && queue.length) Lab.speak(queue.shift(),{lang,inner:true,onend:next});
    }
    next(true);
  }
  function visibleText(root, selector) {
    return $$(selector,root).filter(node => node.getClientRects().length).map(node => {
      const copy = node.cloneNode(true);
      $$('rt, rp, .py, [aria-hidden="true"]',copy).forEach(child => child.remove());
      return copy.textContent.trim();
    });
  }
  $('#hear-build').onclick = () => {
    const bench = $('#bench');
    const choices = $$('select',bench).filter(select => select.getClientRects().length).map(select => select.selectedOptions[0].textContent);
    speakParts([...visibleText(bench,
      '.scope-label, #molecule-caption, #water-question, [data-water] span, #build-feedback, #metrics dt, [data-read], #workbench summary, #workbench label > span, #palette button, #undo, #reset-build, #reset-workbench'), ...choices]);
  };
  $('#hear-boil').onclick = () => speakParts(visibleText($('#twins'),
    '#twins figcaption, .compare-panel h3, .compare-panel p:not(.studio-credit), [data-boil], .boil-chart span, #reset-boil'));
  $('#hear-sky').onclick = () => speakParts(visibleText($('#galaxy'),
    '#sky-caption, #sky-key, #sky-count, #sky-guess h3, [data-guess], #sky-feedback, #zoom-value, #zoom-out, #sky-time, #zoom-panel summary'));
  $('#hear-design').onclick = () => {
    const options = run.phase === 'design' ? run.batch : [preview(run.selected)];
    const items = [L(text[run.target]), L(text[run.phase])];
    options.forEach((pattern,i) => items.push(L(candidateLabel(run.phase === 'design' ? i : run.selected)),
      L(patternLabel(pattern)), L(readout(text.score,predict(pattern)))));
    speakParts([...items,...visibleText($('#design'),'#design-feedback, #make, #edit-options summary, #test-question, #after-test p, [data-test], #redesign')]);
  };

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
    document.title = `${$('h1',document).firstElementChild.textContent} · ${L(Lab.UI.home)}`;
    $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
    for (const [selector,label] of [['.lab-voice',text.voice],['.lab-theme',Lab.UI.theme]]) {
      const control = $(selector);
      if (control) { control.title = L(label); control.setAttribute('aria-label',L(label)); }
    }
    const curriculum = $('.lab-footer > p');
    if (curriculum) curriculum.textContent = L(text.curriculum);
    renderQuizFeedback();
    renderBoil(); renderSky(); renderDesign();
  });

  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const controls = $$('.studio-skip, .studio-hero [data-zh], main [data-zh]').map(node => o(node.textContent.trim(),node.dataset.zh));
    const navLabels = $$('[data-nav]').map(node => o(node.dataset.nav,node.dataset.navZh));
    const groups = $$('[data-read-group]').map(node => {
      const parts = [...node.childNodes];
      return o(node.textContent.trim(),parts.map(part => part.dataset?.zh ?? part.textContent).join('').trim());
    });
    const readQuiz = [Lab.UI.nextQ,Lab.UI.again,...quiz.map(q => quizAnswer(q.options[q.answer]))];
    for (let i=0; i<=quiz.length; i++) {
      if (i) readQuiz.push(o(...['en','zh'].map(lang => Lab.UI.q[lang].replace('{n}',i).replace('{t}',quiz.length))));
      readQuiz.push(o(...['en','zh'].map(lang => Lab.UI.done[lang].replace('{s}',i).replace('{t}',quiz.length))));
    }
    const counts = Array.from({length:16},(_,i) => i+1).flatMap(n => [countLabel(n),slotLabel(n),timeLabel(n)]);
    const scores = Array.from({length:101},(_,n) => [readout(text.score,n),readout(text.checked,n)]).flat();
    const one = shapes.map(s => [s]);
    const two = one.flatMap(parts => shapes.map(s => [...parts,s]));
    const three = two.flatMap(parts => shapes.map(s => [...parts,s]));
    const patterns = [...one,...two,...three].map(patternLabel);
    Lab.registerPool([...Object.values(text),...controls,...navLabels,...groups,...counts,...scores,...patterns,...readQuiz,...quiz.flatMap(q => [q.q,...q.options,q.explain])]
      .flatMap(t => [[t.en,'en'],[t.zh,'zh']]));
  }
})();
