(() => {
  'use strict';
  const {$, $$, L} = Lab;
  const say = (en, zh) => ({en, zh});
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const set = (element, text) => {
    if (element.dataset.visionText === text) return;
    element.textContent = text;
    element.dataset.visionText = text;
  };
  const show = (selector, text) => set($(selector), L(text));
  const press = (element, pressed) => element.setAttribute('aria-pressed', String(pressed));
  const percent = value => say(`${value}%`, `${value}%`);
  const units = value => say(`${value} units`, `${value} 图格`);

  function readSlider(slider, output, text) {
    show(output, text);
    const value = L(text);
    if (slider.getAttribute('aria-valuetext') !== value) slider.setAttribute('aria-valuetext', value);
  }

  const checker = $('#checker-stage svg');
  const checkerInput = $('#checker-reveal');
  checker.innerHTML = OpticalArt.draw.checker();
  function showStrip(value) {
    OpticalArt.setChecker(checker, value);
    const rounded = Math.round(value);
    checkerInput.value = rounded;
    readSlider(checkerInput, '#checker-value', percent(rounded));
  }
  let demoUsed = false;
  let checkerFrame = 0;
  let checkerObserver;
  function stopChecker() {
    demoUsed = true;
    cancelAnimationFrame(checkerFrame);
    checkerObserver?.disconnect();
  }
  function playChecker() {
    stopChecker();
    if (reducedMotion.matches) {
      showStrip(Number(checkerInput.value) === 100 ? 0 : 100);
      return;
    }
    showStrip(0);
    const start = performance.now();
    const ease = t => t * t * (3 - 2 * t);
    function step(now) {
      const elapsed = now - start;
      if (elapsed >= 4700) {
        showStrip(0);
        return;
      }
      const progress = Math.max(0, Math.min(1, (elapsed - 600) / 1100, (4700 - elapsed) / 1000));
      showStrip(100 * ease(progress));
      checkerFrame = requestAnimationFrame(step);
    }
    checkerFrame = requestAnimationFrame(step);
  }
  checkerInput.addEventListener('focus', stopChecker);
  checkerInput.addEventListener('pointerdown', stopChecker);
  checkerInput.addEventListener('input', () => {
    stopChecker();
    showStrip(Number(checkerInput.value));
  });
  $('#checker-replay').addEventListener('click', playChecker);
  reducedMotion.addEventListener('change', stopChecker);
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    checkerObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !demoUsed) playChecker();
    }, {threshold:0.3});
    checkerObserver.observe($('#checker-stage'));
  }

  const exhibits = [
    {
      id:'lines', name:say('Lines', '线段'), title:say('How do the arrow ends affect how long the line looks?', '箭尾怎样影响你对长度的判断？'),
      caption:say('Compare the horizontal shafts. The arrows at the ends are the surrounding clues.', '比较中间的水平线段。两端的箭尾会影响你的判断。'),
      prompt:say('Slide line B until it looks as long as A. Turn on the ruler and keep sliding.', '把 B 调到看起来和 A 一样长。打开图尺，接着拖动看看。'),
      range:[96, 200, 150], label:say('Line B length', '线段 B 的长度'),
      guide:[say('Show ruler', '打开图尺'), say('Hide ruler', '收起图尺')],
      variant:[say('New starting length', '换个起始长度')],
      term:say('Length in context', '线段的长度与周围线索'),
      why:say('In the Müller–Lyer illusion, the angles at the ends change the apparent length. A ruler measures just the shaft between the endpoints.', '在缪勒–莱尔错觉中，两端的角度会改变线段看起来的长度。图尺只量两个端点之间的长度。'),
      example:say('A is 150 units. At B = 158, B is 8 units longer. At 150, both endpoints line up.', 'A 长 150 图格。B 若为 158，就比 A 长 8 图格。调到 150 时，末端对齐。'),
      diagram:[say('A · 150 units', 'A · 150 图格'), say('B · your setting', 'B · 你调的长度')],
      world:say('A ruler helps you check lengths in a crowded drawing, such as a floor plan.', '读平面图时，周围线条很多。用尺子能核对长度。'),
      source:['https://www.illusionsindex.org/i/mueller-lyer/', say('Illusions Index · Müller–Lyer', '错觉索引 · 缪勒–莱尔错觉')]
    },
    {
      id:'circles', name:say('Circles', '圆形'), title:say('Which center circle looks bigger?', '哪个中心圆看起来更大？'),
      caption:say('Watch the dark center circles as their neighbors shrink.', '周围的圆缩小时，留意正中间的深色圆。'),
      prompt:say('Shrink the neighbors, then grow them again. Add the guides to compare the centers.', '先缩小周围的圆，再把它们放大。打开辅助线，比较两个中心圆。'),
      range:[0, 100, 100], label:say('Neighbor size', '周围圆形的大小'),
      guide:[say('Show size guides', '显示大小辅助线'), say('Hide size guides', '隐藏大小辅助线')],
      term:say('Size contrast', '大小对比'),
      why:say('Size contrast means a shape can look larger or smaller next to other shapes. The Ebbinghaus illusion exaggerates this effect.', '大小对比指的是，同一个图形在不同图形旁会显得更大或更小。艾宾浩斯错觉放大了这种效果。'),
      example:say('Each center is 40 units across. The dashed guides touch both rims, whatever the neighbor size.', '两个中心圆的直径都是 40 图格。周围的圆再怎么变，虚线都贴着两个中心圆的边。'),
      diagram:[say('A · 40 units across', 'A · 直径 40 图格'), say('B · 40 units across', 'B · 直径 40 图格')],
      world:say('The same snack can look smaller beside larger snacks. A designer can use neighboring objects to change the impression of size.', '同一块点心放在更大的点心旁，可能看起来更小。设计师可以借周围的物体改变大小感。'),
      source:['https://www.illusionsindex.org/index.php/i/ebbinghaus-illusion', say('Illusions Index · Ebbinghaus', '错觉索引 · 艾宾浩斯错觉')]
    },
    {
      id:'color', name:say('Color', '颜色'), title:say('Are the patches above the two hoodie pockets the same color?', '两件卫衣口袋上方的布料颜色一样吗？'),
      caption:say('Compare the patch of fabric above each pocket.', '比较两件卫衣口袋上方的布料。'),
      prompt:say('Move the slider to fade the lighting effect. Then add the strip to compare the two patches.', '拖动滑块，让灯光效果变弱。再用色带比较两块布料。'),
      range:[0, 100, 100], label:say('Lighting clues', '灯光线索'),
      guide:[say('Connect the fabric', '用色带连起来'), say('Remove fabric strip', '移开布料色带')],
      term:say('Color constancy', '颜色恒常性'),
      why:say('Color constancy helps you recognize a surface color under different lights. Your brain uses nearby colors to estimate the lighting.', '颜色恒常性让你在不同灯光下认出物体的颜色。大脑参考周围的颜色来估计光照。'),
      example:say('Both fabric patches use red, green, and blue values of 181, 172, and 201.', '两块布料的红、绿、蓝数值都是 181、172、201。'),
      diagram:[say('A · cool surround', 'A · 冷色背景'), say('B · warm surround', 'B · 暖色背景')],
      world:say('A white sneaker can still look white in blue shade. In the viral dress photo, people interpreted the lighting differently.', '白色运动鞋在蓝色阴影里仍可能看起来是白的。那张走红的裙子照片里，人们对光照的判断不同。'),
      source:['https://pmc.ncbi.nlm.nih.gov/articles/PMC5672910/', say('Research · How people saw the dress', '研究论文 · 人们怎样看那条裙子')]
    },
    {
      id:'motion', name:say('Motion', '运动'), title:say('Still rings that seem to turn', '静止的圆环看起来在转'),
      caption:say('Glance at the cross, then look toward a ring. A ring may seem to turn.', '先看十字，再看圆环。有时圆环看起来在转。'),
      prompt:say('Reverse the pattern and glance around again. Show the guides to compare against fixed lines.', '反转图案顺序，再扫一眼圆环。打开辅助线，对照固定的位置。'),
      guide:[say('Show fixed guides', '显示固定辅助线'), say('Hide fixed guides', '隐藏固定辅助线')],
      variant:[say('Reverse pattern', '反转图案顺序'), say('Restore pattern', '恢复图案顺序')],
      term:say('Peripheral drift', '周边漂移'),
      why:say('A still pattern can seem to move in peripheral vision, away from the center of your gaze. Blinks or quick eye movements can trigger this effect.', '视线中心以外的范围叫周边视野。这里的静止图案有时看起来会动。眨眼或快速移动视线都可能触发这种错觉。'),
      example:say('Each ring keeps the same 48 segments. The controls only reverse their order or add fixed guides.', '每个圆环都保留 48 个色段。操作只反转它们的顺序，或加上固定辅助线。'),
      diagram:[say('Center cross', '中央十字'), say('Outer rings', '周围圆环')],
      world:say('Vision researchers track eye movements while people look at patterns like these. They compare moments when people report motion.', '视觉研究人员会记录观察者看这类图案时的眼球运动，再比较他们报告看到运动的时刻。'),
      source:['https://pmc.ncbi.nlm.nih.gov/articles/PMC6703624/', say('Research · Blinks and illusory rotation', '研究论文 · 眨眼与旋转错觉')]
    },
    {
      id:'duck', name:say('Duck–rabbit', '鸭兔图'), title:say('Does the outline look like a duck’s bill or a rabbit’s ears?', '这个轮廓像鸭嘴还是兔耳？'),
      caption:say('The long outline on the left can be a duck’s bill or a rabbit’s ears.', '左边的长轮廓既能看成鸭嘴，也能看成兔耳。'),
      prompt:say('Slide toward either end to trace one animal. Return to the middle to hide the traces.', '把滑块拉向一端，描出一种动物。回到中间，描线就会消失。'),
      range:[0, 100, 50], label:say('Animal outline', '动物轮廓'),
      ends:[say('Duck bill', '鸭嘴'), say('Rabbit ears', '兔耳')],
      term:say('Ambiguous figures', '有多种解读的图形'),
      why:say('An ambiguous figure is one drawing with more than one possible interpretation. Your brain groups the same outlines into different animals.', '有些图形有不止一种合理解读。大脑把同样的轮廓组合成不同的动物。'),
      example:say('One outline gives two animals. The eye and the long shapes stay in the same place.', '一套轮廓能看成两种动物。眼睛和长轮廓的位置始终一样。'),
      diagram:[say('Faces left · duck', '朝左 · 鸭'), say('Faces right · rabbit', '朝右 · 兔')],
      world:say('Artists use ambiguous figures to hide two images in one. A logo can use the same edge for two shapes.', '艺术家用这种图形在一幅画里藏下两幅图。标志设计也能让两个图案共用一条边。'),
      source:['https://www.illusionsindex.org/i/duck-rabbit', say('Illusions Index · Duck–rabbit', '错觉索引 · 鸭兔图')]
    },
    {
      id:'cube', name:say('Cube', '立方体'), title:say('Which face of the cube looks closer?', '立方体的哪个面看起来更近？'),
      caption:say('Watch which square looks closer while the wire frame stays fixed.', '线框一直不动。留意哪个方形看起来更靠近你。'),
      prompt:say('Slide to highlight either front face. Return to the middle to see the plain wire frame.', '把滑块拉向一端，突出一个正面。回到中间，看看没有标记的线框。'),
      range:[0, 100, 50], label:say('Front-face cue', '正面提示'),
      ends:[say('Lower left', '左下方'), say('Upper right', '右上方')],
      term:say('Depth cues', '深度线索'),
      why:say('Depth cues are clues about what is near or far. The Necker cube leaves depth open to two interpretations.', '深度线索帮助我们判断远近。奈克尔立方体的线框可以有两种远近解读。'),
      example:say('Two drawn squares can each look like the front. All 12 cube edges stay the same.', '两个方形都可能看起来是正面。立方体的 12 条棱始终没变。'),
      diagram:[say('Lower left in front', '左下方在前'), say('Upper right in front', '右上方在前')],
      world:say('In drawings and games, shading or hidden edges help viewers tell which face is closer.', '在绘图和游戏中，明暗或遮挡能帮人看出哪个面更近。'),
      source:['https://www.illusionsindex.org/i/necker-cube', say('Illusions Index · Necker cube', '错觉索引 · 奈克尔立方体')]
    }
  ];

  const galleryStage = $('#exhibit-art');
  const galleryArt = $('svg', galleryStage);
  const exhibitInput = $('#exhibit-input');
  const guide = $('#exhibit-guide');
  const variant = $('#exhibit-variant');
  const diagramHost = $('#exhibit-diagram');
  const lineStarts = [178, 122, 168, 150];
  const lineHistory = [];
  const states = exhibits.map(exhibit => ({value:exhibit.range?.[2], guide:false, variant:false, visited:false}));
  let active = 0;
  let lineTrial = -1;
  const getExhibit = () => exhibits[active];
  const getState = () => states[active];
  const progress = count => say(`${count} of ${exhibits.length} exhibits explored`, `已探索 ${count}／${exhibits.length} 项`);
  const complete = say('★ All six gallery exhibits explored', '★ 展厅的六项错觉已全部探索');
  const noTrace = say('No highlight', '无高亮');
  const explored = say('Explored', '已探索');
  const lineLog = value => {
    const diff = value - 150;
    const signed = diff > 0 ? `+${diff}` : diff;
    return say(`B is ${value} units. A is 150. Difference ${signed} units.`, `B 为 ${value} 图格，A 为 150 图格，差值 ${signed} 图格。`);
  };
  const stations = exhibits.map((exhibit, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn ghost vision-station';
    button.innerHTML = `${OpticalArt.icon(exhibit.id)}<span class="vision-checked" aria-hidden="true">✓</span><span></span>`;
    button.setAttribute('aria-controls', 'exhibit-art exhibit-explain');
    button.addEventListener('click', () => {
      if (index === active) return;
      active = index;
      mountExhibit();
    });
    $('#exhibit-stations').append(button);
    return button;
  });

  function updateProgress() {
    stations.forEach((button, index) => {
      const selected = index === active;
      const visited = states[index].visited;
      press(button, selected);
      button.dataset.visited = String(visited);
      set(button.lastElementChild, L(exhibits[index].name));
      button.setAttribute('aria-label', visited ? `${L(exhibits[index].name)} · ${L(explored)}` : L(exhibits[index].name));
    });
    const count = states.filter(state => state.visited).length;
    show('#exhibit-progress', count === exhibits.length ? complete : progress(count));
  }

  function updateExhibitArt() {
    const {id, ends} = getExhibit();
    const {value, guide:guided} = getState();
    galleryStage.dataset.reveal = String(guided);
    if (id === 'lines') OpticalArt.setLine(galleryArt, value);
    if (id === 'circles') OpticalArt.setNeighbors(galleryArt, value);
    if (id === 'color') galleryStage.style.setProperty('--vision-context-opacity', value / 100);
    if (ends) {
      galleryArt.querySelector('.variant-first').style.opacity = Math.max(0, (50 - value) / 50);
      galleryArt.querySelector('.variant-other').style.opacity = Math.max(0, (value - 50) / 50);
    }
    if (getExhibit().range) {
      const readout = id === 'lines' ? units(value) : ends ? value === 50 ? noTrace : ends[Number(value > 50)] : percent(value);
      readSlider(exhibitInput, '#exhibit-value', readout);
    }
  }

  function updateLineLog() {
    $('#line-history-empty').hidden = lineHistory.length > 0;
    $('#line-history').replaceChildren(...lineHistory.map(value => {
      const item = document.createElement('li');
      item.dataset.readLive = '';
      item.textContent = L(lineLog(value));
      return item;
    }));
  }

  function translateExhibit() {
    const {id, title, caption, prompt, label, guide:guides, variant:variants, term, why, world, example, diagram, source} = getExhibit();
    const state = getState();
    show('#exhibit-title', title);
    show('#exhibit-caption', caption);
    show('#exhibit-prompt', prompt);
    if (label) show('#exhibit-label', label);
    if (guides) {
      show('#exhibit-guide', guides[Number(state.guide)]);
      press(guide, state.guide);
    }
    if (variants) show('#exhibit-variant', variants[Number(state.variant)] || variants[0]);
    if (variants?.length > 1) press(variant, state.variant);
    else variant.removeAttribute('aria-pressed');
    show('#exhibit-term', term);
    show('#exhibit-why', why);
    show('#exhibit-world', world);
    show('#exhibit-example', example);
    diagramHost.dataset.exhibit = id;
    diagramHost.replaceChildren(...diagram.map(text => {
      const span = document.createElement('span');
      span.textContent = L(text);
      return span;
    }));
    $('#exhibit-source').href = source[0];
    show('#exhibit-source', source[1]);
    updateExhibitArt();
    updateProgress();
    if (id === 'lines') updateLineLog();
  }

  function mountExhibit() {
    const exhibit = getExhibit();
    const state = getState();
    galleryStage.style.removeProperty('--vision-context-opacity');
    galleryArt.innerHTML = OpticalArt.draw[exhibit.id](state.variant);
    if (exhibit.range) {
      const [min, max] = exhibit.range;
      Object.assign(exhibitInput, {min, max, value:state.value});
    }
    $('#exhibit-slider').hidden = !exhibit.range;
    guide.hidden = !exhibit.guide;
    variant.hidden = !exhibit.variant;
    $('#line-log').hidden = exhibit.id !== 'lines';
    $('#motion-study').hidden = exhibit.id !== 'motion';
    translateExhibit();
  }

  function markExhibit() {
    if (getState().visited) return;
    getState().visited = true;
    updateProgress();
  }

  exhibitInput.addEventListener('input', () => {
    getState().value = Number(exhibitInput.value);
    updateExhibitArt();
    markExhibit();
  });
  guide.addEventListener('click', () => {
    const state = getState();
    state.guide = !state.guide;
    if (getExhibit().id === 'lines' && state.guide && lineHistory[0] !== state.value) {
      lineHistory.unshift(state.value);
      lineHistory.splice(3);
      updateLineLog();
    }
    show('#exhibit-guide', getExhibit().guide[Number(state.guide)]);
    press(guide, state.guide);
    updateExhibitArt();
    markExhibit();
  });
  variant.addEventListener('click', () => {
    const state = getState();
    if (getExhibit().id === 'lines') {
      lineTrial = (lineTrial + 1) % lineStarts.length;
      state.value = lineStarts[lineTrial];
      exhibitInput.value = state.value;
    } else {
      state.variant = !state.variant;
      galleryArt.innerHTML = OpticalArt.draw.motion(state.variant);
      press(variant, state.variant);
      show('#exhibit-variant', getExhibit().variant[Number(state.variant)]);
    }
    updateExhibitArt();
    markExhibit();
  });
  mountExhibit();

  const blindDistance = $('#blind-distance');
  const cover = {
    right:say('Cover your left eye without pressing on it.', '遮住左眼，别按压眼球。'),
    left:say('Cover your right eye without pressing on it.', '遮住右眼，别按压眼球。')
  };
  let eye = 'right';
  function renderBlind() {
    const spacing = 3 * Number(blindDistance.value);
    $('#blind-marks').setAttribute('transform', eye === 'left' ? 'translate(360 0) scale(-1 1)' : '');
    $('#blind-dot').setAttribute('cx', 29 + spacing);
    $$('#blind-eyes button').forEach(button => press(button, button.dataset.eye === eye));
    show('#blind-cover', cover[eye]);
    readSlider(blindDistance, '#blind-value', units(spacing));
  }
  $$('#blind-eyes button').forEach(button => button.addEventListener('click', () => {
    eye = button.dataset.eye;
    renderBlind();
  }));
  blindDistance.addEventListener('input', renderBlind);

  const afterText = [
    say('Find the dot on the moth. Start a 15-second look, or switch to gray at your own pace.', '找到飞蛾身上的小点。可以观察 15 秒，也可以自己决定何时切到灰色。'),
    say('Keep your eyes on the dot. Switch early whenever you like.', '目光停在小点上。随时可以提前切换。'),
    say('Keep looking at the same dot. Look for a faint moth around it.', '继续看同一个小点，留意周围是否出现淡淡的飞蛾残影。')
  ];
  const afterActions = [say('Switch to gray', '切到灰色'), say('Bring back the moth', '让飞蛾回来')];
  const timerActions = [say('Start 15-second demo', '开始 15 秒演示'), say('Reset demo', '重置演示')];
  let afterState = 0;
  let afterTimer;
  const meter = $('#after-progress');
  function renderAfter() {
    $('#after-stage').dataset.neutral = String(afterState === 2);
    show('#after-caption', afterText[afterState]);
    show('#after-action', afterActions[Number(afterState === 2)]);
    show('#after-timer', timerActions[Number(afterState === 1)]);
  }
  function setAfter(state) {
    clearInterval(afterTimer);
    afterState = state;
    meter.value = state === 2 ? meter.max : 0;
    renderAfter();
    if (state !== 1) return;
    const start = performance.now();
    afterTimer = setInterval(() => {
      meter.value = (performance.now() - start) / 1000;
      if (meter.value >= meter.max) setAfter(2);
    }, 100);
  }
  $('#after-action').addEventListener('click', () => setAfter(afterState === 2 ? 0 : 2));
  $('#after-timer').addEventListener('click', () => setAfter(afterState === 1 ? 0 : 1));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && afterState === 1) setAfter(0);
  });

  const pathway = [
    {name:say('Ball', '球'), text:say('Light bounces off the ball toward your eye.', '光从球上反射，射向你的眼睛。')},
    {name:say('Eye', '眼睛'), text:say('Light reaches the retina. Light-sensitive cells respond.', '光到达视网膜，感光细胞作出反应。')},
    {name:say('Brain', '大脑'), text:say('The optic nerve carries signals. Your brain works out where the ball is going.', '视神经传送信号。大脑判断球往哪儿飞。')}
  ];
  const signalInput = $('#signal-step');
  const evidenceArt = $('#evidence-art');
  $('svg', evidenceArt).innerHTML = OpticalArt.signal();
  $('.vision-video-art svg').innerHTML = OpticalArt.video();
  function renderSignal() {
    const step = Number(signalInput.value);
    const {name, text} = pathway[step];
    evidenceArt.dataset.step = step;
    readSlider(signalInput, '#signal-value', name);
    show('#signal-description', text);
  }
  signalInput.addEventListener('input', renderSignal);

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
    question(say('You see a duck and then a rabbit in the same picture. What changed?', '同一幅图先看成鸭子，再看成兔子。发生了什么变化？'),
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


  const topicTitle = say('Optical Illusions: How Your Brain Builds What You See', '视错觉：大脑如何构建你看到的世界');
  const siteName = say('Genius Classroom', '天才课堂');
  const curriculum = say('Enrichment · Eyes and vision · Neural regulation', '课外拓展 · 眼和视觉 · 神经调节');
  const eyeAlt = say('Numbered cross-section of a human eye', '带编号的人眼剖面图');
  const photoAlt = say('Richard Gregory beside a wall of staggered dark and light tiles', '理查德·格雷戈里站在深浅瓷砖交错排列的墙边');
  const mediaText = [eyeAlt, photoAlt, topicTitle, curriculum];
  const pairedElement = element => say((element.dataset.en ?? element.textContent).trim(), element.dataset.zh);
  const staticCopy = $$('.vision [data-zh]').filter(element => !element.closest('[data-noread]')).map(pairedElement);
  const quizCounter = (template, key, value) => say(...['en', 'zh'].map(lang =>
    template[lang].replace(`{${key}}`, value).replace('{t}', quiz.length)));
  const wrongAnswer = option => say(Lab.UI.wrong.en + option.en, Lab.UI.wrong.zh + option.zh);
  const dynamicCopy = [exhibits, complete, explored, noTrace, cover, afterText, afterActions, timerActions, pathway, mediaText,
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    Array.from({length:quiz.length}, (_, i) => quizCounter(Lab.UI.q, 'n', i + 1)),
    Array.from({length:quiz.length + 1}, (_, i) => quizCounter(Lab.UI.done, 's', i)),
    Array.from({length:exhibits.length}, (_, i) => progress(i))];
  function readingRows(input) {
    if (!input || typeof input !== 'object') return [];
    if ('en' in input && 'zh' in input) return [[input.en, 'en'], [input.zh, 'zh']];
    return Object.values(input).flatMap(readingRows);
  }
  Lab.readAll(() => readingRows([staticCopy, dynamicCopy]));
  Lab.registerPool(readingRows([quiz, quiz.map(q => wrongAnswer(q.options[q.answer]))]));

  function passage(id) {
    return $$(
      `#${id}-explain :is(h2,h3,p,figcaption,.vision-diagram span)[data-zh]`
    ).filter(element => !element.closest('[data-noread]')).map(pairedElement);
  }
  const narration = {
    checker: () => passage('checker'),
    exhibit: () => {
      const {term, why, diagram, example, world} = getExhibit();
      return [term, why, ...diagram, example, world];
    },
    blind: () => passage('blind'),
    after: () => passage('after'),
    signal: () => passage('signal')
  };
  $$('[data-voice]').forEach(button => button.addEventListener('click', () => {
    const parts = narration[button.dataset.voice]().map(L);
    const lang = Lab.lang;
    const read = index => Lab.speak(parts[index], {
      lang, inner:index > 0,
      onend: ok => { if (ok && lang === Lab.lang && index + 1 < parts.length) read(index + 1); }
    });
    read(0);
  }));

  function translate() {
    readSlider(checkerInput, '#checker-value', percent(Number(checkerInput.value)));
    translateExhibit();
    renderBlind();
    renderAfter();
    renderSignal();
    $$('.signal-labels text').forEach((element, index) => set(element, L(pathway[index].name)));
    $('#eye-diagram').alt = L(eyeAlt);
    $('#cafe-photo').alt = L(photoAlt);
    document.title = `${L(topicTitle)} · ${L(siteName)}`;
    const voice = $('.lab-nav .lab-voice');
    if (voice) {
      voice.title = L(say('Read-aloud voice', '朗读声音'));
      voice.setAttribute('aria-label', voice.title);
    }
    const theme = $('.lab-nav .lab-theme');
    if (theme) theme.setAttribute('aria-label', theme.title = L(Lab.UI.theme));
    $$('.lab-lang button').forEach(button => press(button, button.dataset.lang === Lab.lang));
    window.LabPinyin?.refresh();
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
  Lab.onLang(translate);
})();
