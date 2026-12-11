(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const put = (selector, words) => {
    const el = $(selector);
    const value = L(words);
    if (el.dataset.chipText !== value) {
      el.dataset.chipText = value;
      el.textContent = value;
    }
  };
  const press = (button, value) => button.setAttribute('aria-pressed', String(value));
  const focus = selector => $(selector)?.focus();
  const combine = (...parts) => pair(parts.map(x => x.en).join(' '), parts.map(x => x.zh).join(''));

  const heroText = [
    { label: pair('Bare die', '整颗裸片'), caption: pair('A die is a bare chip. Lights show how signals can travel inside this Intel 486SX.', '裸片是没封装的芯片。光点示意信号怎样在英特尔 486SX 芯片里传递。') },
    { label: pair('Circuit patterns', '电路图案'), caption: pair('Look for bands of parallel lines. The photo shows patterns on the die’s surface.', '找找一排排平行的细线。照片展示的是裸片表面的图案。') },
    { label: pair('Transistor model', '晶体管模型'), caption: pair('Model view. Watch the channel under the gate connect the source and drain.', '这是模型。观察栅极下方的沟道怎样接通源极和漏极。') }
  ];
  const switchText = {
    open: pair('Channel open · current flows', '沟道导通 · 有电流'),
    shut: pair('Channel blocked · no current', '沟道断开 · 无电流')
  };
  const voltageLabel = step => pair(`${(step / 10).toFixed(1)} V`, `${(step / 10).toFixed(1)} 伏`);
  const voltage = $('#voltage');
  const heroDepth = $('#hero-depth');
  const switchStage = $('#switch-stage');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let heroMotion = !reducedMotion.matches;
  let heroInView = false;

  function drawHero() {
    const depth = Number(heroDepth.value);
    const step = Number(voltage.value);
    const play = heroMotion && heroInView && !document.hidden;
    ChipArt.dieSignals($('#die-signals'), play && depth < 2);
    ChipArt.transistor($('#switch-art'), step, step >= 6, play && depth === 2);
  }

  function renderSwitch() {
    const depth = Number(heroDepth.value);
    const step = Number(voltage.value);
    const view = heroText[depth];
    switchStage.dataset.heroDepth = depth;
    switchStage.dataset.on = step >= 6;
    $('#die-scene').inert = depth === 2;
    $('#transistor-scene').inert = depth !== 2;
    put('#hero-caption', view.caption);
    put('#hero-value', view.label);
    put('#channel-label', step >= 6 ? switchText.open : switchText.shut);
    put('#voltage-value', voltageLabel(step));
    heroDepth.setAttribute('aria-valuetext', L(view.label));
    voltage.setAttribute('aria-valuetext', L(voltageLabel(step)));
    press($('#hero-motion'), heroMotion);
    drawHero();
  }

  const logicText = {
    off: pair('Lamp off · 0', '灯灭 · 0'),
    on: pair('Lamp on · 1', '灯亮 · 1')
  };
  const player = (i, ready) => ready
    ? pair(`Player ${i + 1} ready`, `玩家 ${i + 1} 已准备`)
    : pair(`Player ${i + 1} waiting`, `玩家 ${i + 1} 未准备`);
  const inputs = [true, true];
  let layout = 'and';

  function renderLogic(announce = false) {
    const on = layout === 'and' ? inputs.every(Boolean) : inputs.some(Boolean);
    const state = on ? logicText.on : logicText.off;
    $$('[data-logic]').forEach(button => press(button, button.dataset.logic === layout));
    $$('[data-input]').forEach((button, i) => {
      put(`[data-input="${i}"]`, player(i, inputs[i]));
      press(button, inputs[i]);
    });
    $('#logic-stage').dataset.on = on;
    $('#logic-stage').dataset.mode = layout;
    put('#logic-output', state);
    if (announce) put('#logic-live', state);
    ChipArt.circuit($('#logic-art'), layout, inputs);
  }

  // One teaching sequence shows the resist cycle twice, first for openings, then for wiring.
  const fab = [
    {
      label: pair('Quartz', '石英'),
      title: pair('Start with a rock', '从一块石头开始'),
      text: pair('A chemical reaction removes oxygen from quartz. The resulting silicon is purified.', '用化学反应去掉石英里的氧，再把得到的硅提纯。'),
      caption: pair('The pale crystals stand for the raw material in quartz-rich rock or sand.', '浅色晶体代表富含石英的岩石或沙粒。')
    }, {
      label: pair('Silicon crystal', '硅晶体'),
      title: pair('Grow one crystal', '长成一整块晶体'),
      text: pair('Slowly lift a seed crystal from liquid silicon. A large crystal grows.', '把晶种浸入液态硅，再慢慢拉起。大块晶体就会长出来。'),
      caption: pair('Look for the cylinder. The next step cuts across it.', '看这个圆柱。下一步沿横截面把它切成薄片。')
    }, {
      label: pair('Wafer', '晶圆'),
      title: pair('A shiny blank wafer', '一片闪亮的空白晶圆'),
      text: pair('This polished silicon disc is ready for a circuit pattern.', '硅片抛光后，就可以在上面印电路图案了。'),
      caption: pair('The blank wafer is the surface that will hold the circuits.', '空白晶圆就是接下来制作电路的底板。')
    }, {
      label: pair('Photoresist coat', '光刻胶涂层'),
      title: pair('Coat the wafer', '给晶圆涂一层胶'),
      text: pair('Photoresist is a coating that changes when light hits it. It helps transfer a pattern.', '光刻胶是一种遇光会变化的涂层。它能帮我们把图案印到晶圆上。'),
      caption: pair('The purple film represents the light-sensitive coating.', '紫色薄膜代表遇光会变化的涂层。')
    }, {
      label: pair('Mask preview', '掩模预览'),
      title: pair('Line up the mask', '对准掩模'),
      text: pair('The mask holds a pattern. Rotate it to see where the pattern will land.', '掩模上有图案。转动掩模，看看图案会落在哪儿。'),
      caption: pair('The inset magnifies one chip. The two squares are the contacts to connect.', '方框里放大了一颗芯片。两个小方块是要接通的接点。')
    }, {
      label: pair('Exposed resist', '已曝光的光刻胶'),
      title: pair('Project the pattern', '把图案投到晶圆上'),
      text: pair('Light projects the mask pattern onto the coating. This step is called exposure.', '光把掩模图案投到涂层上。这一步叫曝光。'),
      caption: pair('The bright line shows where light changed the coating.', '亮线标出了光刻胶被光照到、发生变化的地方。')
    }, {
      label: pair('Openings in resist', '光刻胶上的开口'),
      title: pair('Develop the resist', '给光刻胶显影'),
      text: pair('In this model, developer washes away the exposed resist.', '在这个模型里，显影会洗掉曝光的光刻胶。'),
      caption: pair('The line is now an opening in the protective coat.', '这条线现在是保护涂层上的开口。')
    }, {
      label: pair('Etched openings', '刻出的开口'),
      title: pair('Etch through the gaps', '从开口往下刻'),
      text: pair('Etching removes exposed material. The pattern transfers to the layer below.', '刻蚀去掉开口处露出的材料。图案转移到了下一层。'),
      caption: pair('The opening now reaches into the layer below the resist.', '开口现在已经伸到光刻胶下方的薄层。')
    }, {
      label: pair('Doped silicon', '掺杂后的硅'),
      title: pair('Dope the silicon', '给硅掺杂'),
      text: pair('Add a few other atoms to the silicon. This changes how easily it conducts.', '在硅里加入少量其他原子，就能改变它的导电性。'),
      caption: pair('The line shows where the added atoms went. Next comes the wiring layer.', '线条标出掺杂的位置。接下来做布线层。')
    }, {
      label: pair('Second coat', '第二层光刻胶'),
      title: pair('Coat the wiring layer', '给布线层涂胶'),
      text: pair('A fresh coat covers the wiring layer. Dust can block part of the pattern.', '布线层上涂了新的光刻胶。灰尘可能挡住一部分图案。'),
      caption: pair('Look at the center of the magnified pattern for the speck.', '在放大图的正中央找一找灰尘。')
    }, {
      label: pair('Wiring pattern', '布线图案'),
      title: pair('Print the next layer', '印出下一层'),
      text: pair('Coat, expose, and develop again. Line up the new pattern with the one below.', '再做一遍涂胶、曝光和显影。新图案要对准下一层。'),
      caption: pair('Look closely at the middle of the line before the wire is finished.', '布线还没完成。先看看线条正中间。')
    }, {
      label: pair('Metal wiring', '金属连线'),
      title: pair('Connect the contacts', '连接两个接点'),
      text: pair('Metal wiring ties circuit parts together across many layers.', '金属连线把不同层里的电路元件接起来。'),
      caption: pair('Follow the copper-colored line to the square contacts.', '沿着铜色金属线找两个方形接点。')
    }, {
      label: pair('Packaged chip', '封装好的芯片'),
      title: pair('Give the chip a case', '给芯片装上外壳'),
      text: pair('Test the wafer before cutting. Then put each die in a protective package.', '切割前可以测试整片晶圆。切开后，用封装保护裸片。'),
      caption: pair('Follow the gold pins. They link the chip to the outside world.', '看看金色的引脚。它们把芯片和外面的电路接起来。')
    }, {
      label: pair('Electrical test', '电气测试'),
      title: pair('Test the wire', '测试连线')
    }
  ];
  const fabText = {
    horizontal: pair('Left-to-right mask', '横向掩模'),
    vertical: pair('Top-to-bottom mask', '纵向掩模'),
    pass: pair('★ Signal received. The wire connects both contacts.', '★ 收到信号。连线接通了两个接点。'),
    wrongMask: pair('The wire misses both contacts. Rotate the mask to print left to right.', '连线没碰到两端的接点。转动掩模，让连线横向延伸。'),
    dusty: pair('The signal stops at the gap left by dust. Turn off “Add dust” to compare.', '信号在灰尘留下的缺口处停下。关闭「添加灰尘」，对比看看。'),
    testCaption: pair('Follow the signal. A check mark shows it reached the second contact.', '顺着连线看信号。勾号表示信号到达另一端。')
  };
  const fabStep = $('#fab-step');
  const lastFabStep = fab.length - 1;
  const fabProgress = i => pair(`${i + 1} / ${fab.length}`, `第 ${i + 1} 步，共 ${fab.length} 步`);
  let mask = 0;
  let dusty = false;

  function renderFab(animate = false, announce = false) {
    const step = Number(fabStep.value);
    const stage = fab[step];
    const test = step === lastFabStep;
    const text = test ? (mask === 1 ? fabText.wrongMask : dusty ? fabText.dusty : fabText.pass) : stage.text;
    const orientation = mask === 0 ? fabText.horizontal : fabText.vertical;
    put('#fab-phase', fabProgress(step));
    put('#fab-title', stage.title);
    put('#fab-text', text);
    put('#fab-label', stage.label);
    put('#fab-caption', test ? fabText.testCaption : stage.caption);
    put('#fab-orientation', orientation);
    if (announce) put('#fab-live', text);
    fabStep.setAttribute('aria-valuetext', L(combine(fabProgress(step), stage.label)));
    $('#fab-rotate').dataset.vertical = mask === 1;
    press($('#fab-dust'), dusty);
    ChipArt.fabrication($('#fab-art'), step, mask, dusty, animate);
  }

  const zoom = $('#zoom');
  const sizes = [
    { title: pair('Human hair', '一根头发'), value: pair('≈ 80,000 nm', '约 80,000 纳米'),
      text: pair('Start with a strand you can hold. A nanometer is one billionth of a meter.', '先看一根能捏在手里的头发。1 纳米是 1 米的十亿分之一。') },
    { title: pair('Red blood cell', '一个红细胞'), value: pair('≈ 7,000 nm', '约 7,000 纳米'),
      text: pair('About eleven red blood cells could line up across that hair.', '沿着头发的宽度排一行，大约能排下十一个红细胞。') },
    { title: pair('Example gate feature', '一个栅极结构示例'), value: pair('20 nm', '20 纳米'),
      text: pair('This example is 20 nanometers wide. The size depends on the chip’s design.', '这个示例宽 20 纳米。实际大小随芯片设计而变。') }
  ];
  function renderZoom() {
    const index = Number(zoom.value);
    const size = sizes[index];
    $('#scale-stage').dataset.zoom = index;
    put('#scale-title', size.title);
    put('#scale-label', size.title);
    put('#scale-description', size.text);
    put('#scale-value', size.value);
    put('#zoom-value', size.title);
    zoom.setAttribute('aria-valuetext', `${L(size.title)} · ${L(size.value)}`);
  }

  const chips = [
    [1971, pair('Intel 4004', '英特尔 4004'), 2300, pair('2,300 transistors', '2,300 个晶体管')],
    [1993, pair('Intel Pentium', '英特尔奔腾'), 3100000, pair('3.1 million transistors', '310 万个晶体管')],
    [2000, pair('Intel Pentium 4', '英特尔奔腾 4'), 42000000, pair('42 million transistors', '4,200 万个晶体管')],
    [2020, pair('Apple M1', '苹果 M1'), 16000000000, pair('16 billion transistors', '160 亿个晶体管')],
    [2023, pair('Apple M3', '苹果 M3'), 25000000000, pair('25 billion transistors', '250 亿个晶体管')]
  ];
  const chipCount = ([year, name, , count]) => pair(`${name.en} (${year}) had ${count.en}.`, `${name.zh}（${year} 年）有 ${count.zh}。`);
  let chipIndex = chips.length - 1;

  chips.forEach(([year, , count], i) => {
    const column = document.createElement('div');
    column.className = 'chart-column';
    column.style.setProperty('--bar', (Math.log10(count) - 3) / 8);
    column.innerHTML = `<button type="button" class="chart-year"><span class="chart-bar" aria-hidden="true"></span><span class="chart-year-label">${year}</span></button>`;
    column.querySelector('button').onclick = () => { chipIndex = i; renderChart(); };
    $('#chart-plot').append(column);
  });

  function renderChart() {
    $$('.chart-year').forEach((button, i) => {
      press(button, chipIndex === i);
      button.setAttribute('aria-label', L(chipCount(chips[i])));
    });
    put('#chart-detail', chipCount(chips[chipIndex]));
  }

  const places = [
    { coords: [-122.03, 37.33], pin: [84, 110], region: pair('United States · California', '美国 · 加利福尼亚州'), title: pair('Design the chip', '设计芯片'),
      text: pair('Apple designed the M1 for computers. Designers decide what the circuits must do.', '苹果公司为电脑设计了 M1 芯片。设计人员要决定电路需要完成哪些任务。') },
    { coords: [5.40, 51.41], pin: [269, 42], region: pair('Netherlands and Germany', '荷兰和德国'), title: pair('Build the tools', '制造光刻设备'),
      text: pair('ASML builds lithography machines. Optical components from ZEISS help guide light inside them.', '阿斯麦制造光刻机。蔡司提供光学元件，引导光在机器里传播。') },
    { coords: [129.88, 33.27], pin: [470, 107], region: pair('Japan · Imari', '日本 · 伊万里'), title: pair('Make blank wafers', '制作空白晶圆'),
      text: pair('SUMCO makes silicon wafers in Imari. A polished wafer gives the chipmaker a flat starting surface.', 'SUMCO 在伊万里生产硅晶圆。晶圆经过抛光，平整的表面可以用来做芯片。') },
    { coords: [121.00, 24.78], pin: [452, 186], region: pair('Taiwan · Hsinchu', '中国台湾 · 新竹'), title: pair('Pattern the wafers', '在晶圆上印图案'),
      text: pair('TSMC has wafer fabs in Hsinchu and other cities. A fab builds circuits on wafers.', '台积电在新竹等城市设有晶圆厂。晶圆厂在晶圆上制造电路。') },
    { coords: [120.27, 31.91], pin: [380, 83], region: pair('China · Jiangyin', '中国 · 江阴'), title: pair('Package and test', '封装与测试'),
      text: pair('JCET packages and tests chips in Jiangyin. Tests check that the finished chip works.', '长电科技在江阴为芯片做封装和测试。测试用来检查成品芯片能否正常工作。') }
  ];
  let placeIndex = 0;
  const mapMarkers = places.map(({coords, pin}) => ({ point: ChipArt.project(...coords), pin }));
  places.forEach(({pin: [x, y]}, i) => {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'map-pin';
    pin.style.setProperty('--pin-x', `${100 * x / 520}%`);
    pin.style.setProperty('--pin-y', `${100 * y / 280}%`);
    pin.innerHTML = `<span aria-hidden="true">${i + 1}</span>`;
    pin.onclick = () => { placeIndex = i; renderMap(true); };
    $('#map-stage').append(pin);
  });

  function renderMap(announce = false) {
    const active = places[placeIndex];
    $$('.map-pin').forEach((button, i) => {
      button.setAttribute('aria-label', L(places[i].region));
      press(button, i === placeIndex);
    });
    put('#map-region', active.region);
    put('#map-title', active.title);
    put('#map-text', active.text);
    $('#map-live').textContent = announce ? L(combine(active.region, active.title, active.text)) : '';
    ChipArt.world($('#map-art'), mapMarkers, placeIndex);
  }

  const bikeText = {
    stopped: pair('Stopped', '停下'),
    rolling: pair('Rolling', '转动中'),
    whileStopped: pair('Light when stopped', '停下时亮'),
    whileRolling: pair('Light while rolling', '骑动时亮'),
    off: pair('Lamp off', '灯灭'),
    on: pair('Lamp on', '灯亮'),
    stop: pair('Stop the wheel', '停下车轮'),
    roll: pair('Spin the wheel', '转动车轮')
  };
  let bikeRollRule = false;
  let bikeStopped = false;

  function renderBike(announce = false) {
    const on = bikeStopped !== bikeRollRule;
    const lampState = on ? bikeText.on : bikeText.off;
    $('#bike-stage').dataset.stopped = bikeStopped;
    $('#bike-stage').dataset.on = on;
    put('#bike-wheel-state', bikeStopped ? bikeText.stopped : bikeText.rolling);
    put('#bike-chip-state', bikeRollRule ? bikeText.whileRolling : bikeText.whileStopped);
    put('#bike-lamp-state', lampState);
    put('#bike-toggle', bikeStopped ? bikeText.roll : bikeText.stop);
    press($('#bike-rule'), bikeRollRule);
    if (announce) put('#bike-live', lampState);
  }

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    question(pair('What controls the channel in the switch model?', '模型中，什么控制通道的通断？'),
      [pair('Voltage on the gate', '栅极电压'), pair('Pressure on the case', '外壳受到的压力'), pair('The size of the lamp', '灯的大小')],
      pair('In this transistor, raising the gate voltage opens a path for current.', '在这个晶体管模型中，调高栅极电压会打开电流通路。')),
    question(pair('One player is ready. Which layout can already light the lamp?', '只有一位玩家准备好了。哪种接法已经能亮灯？'),
      [pair('OR, with two branches', '或门，有两条支路'), pair('AND, with both switches in a row', '与门，两个开关串联'), pair('Both layouts', '两种接法都行')],
      pair('For OR, either branch can complete a path. AND needs both switches closed.', '或门任意一条支路接通就能亮。与门需要两个开关都闭合。')),
    question(pair('Which raw material can supply silicon for a wafer?', '哪种原料可以用来提取制作晶圆的硅？'),
      [pair('Quartz-rich rock', '富含石英的岩石'), pair('Copper wire', '铜线'), pair('Table salt', '食盐')],
      pair('Quartz contains silicon dioxide. A chemical reaction separates the silicon from oxygen.', '石英含有二氧化硅。用化学反应可以把硅和氧分开。')),
    question(pair('During exposure, what carries the pattern onto the coated wafer?', '曝光时，什么把图案投到涂了光刻胶的晶圆上？'),
      [pair('Light shaped by a mask', '带着掩模图案的光'), pair('Copper pins', '铜引脚'), pair('A blade cutting the wafer', '切晶圆的刀片')],
      pair('Photolithography projects a mask pattern onto a light-sensitive coating.', '光刻会把掩模图案投到对光敏感的涂层上。')),
    question(pair('Which step adds atoms to change how silicon conducts?', '哪一步靠加入其他原子来改变硅的导电性？'),
      [pair('Doping', '掺杂'), pair('Etching', '刻蚀'), pair('Packaging', '封装')],
      pair('Doping adds small amounts of other atoms. Etching removes exposed material.', '掺杂会加入少量其他原子。刻蚀则去掉露出的材料。')),
    question(pair('Why does the factory filter the air?', '晶圆厂为什么要过滤空气？'),
      [pair('Dust can interrupt a tiny pattern.', '灰尘可能破坏微小的图案。'), pair('Moving air powers the switches.', '流动的空气能给开关供电。'), pair('Silicon needs wind to harden.', '硅要吹风才会变硬。')],
      pair('Even a speck can block part of a pattern that a circuit needs.', '一粒灰尘就可能挡住电路需要的一部分图案。')),
    question(pair('What did Moore’s updated prediction track?', '摩尔更新后的预测关注什么？'),
      [pair('Transistor counts roughly doubling every two years', '晶体管数量大约每两年翻一番'), pair('Chip heat doubling every year', '芯片的发热量每年翻一番'), pair('Every new chip using the same amount of power', '每款新芯片耗电量都相同')],
      pair('The prediction described growth in transistor counts. Speed and heat depend on many factors.', '这个预测说的是晶体管数量增长。速度和发热还受很多因素影响。')),
    question(pair('Why does an EUV machine use special mirrors in a vacuum?', '极紫外光刻机为什么要在真空里用特殊反射镜？'),
      [pair('Air absorbs EUV, and the mirrors guide it.', '空气会吸收极紫外光，反射镜能引导这种光。'), pair('Wind makes the masks spin.', '风能让掩模转起来。'), pair('The mirrors cut chips apart.', '反射镜能把芯片切开。')],
      pair('EUV travels through a vacuum. Multilayer mirrors reflect it toward the wafer.', '极紫外光在真空中传播。多层反射镜把光引到晶圆上。')),
    question(pair('What does a chip package do?', '芯片封装有什么用？'),
      [pair('Protects the die and connects it to other circuits', '保护裸片，并让它接入其他电路'), pair('Grows a silicon crystal', '生长硅晶体'), pair('Draws the first mask pattern', '绘制第一块掩模的图案')],
      pair('Packaging is a separate supply-chain job. Its connections let the chip exchange signals.', '封装是供应链中的一个环节。引脚等连接结构让芯片能传递信号。'))
  ];

  heroDepth.oninput = renderSwitch;
  voltage.oninput = () => { heroDepth.value = 2; renderSwitch(); };
  $('#hero-motion').onclick = () => {
    heroMotion = !heroMotion;
    press($('#hero-motion'), heroMotion);
    drawHero();
  };
  reducedMotion.addEventListener('change', () => {
    heroMotion = !reducedMotion.matches;
    renderSwitch();
  });
  document.addEventListener('visibilitychange', drawHero);
  const heroObserver = new IntersectionObserver(([entry]) => {
    heroInView = entry.isIntersecting;
    drawHero();
  });
  heroObserver.observe(switchStage);

  $$('[data-logic]').forEach(button => {
    button.onclick = () => { layout = button.dataset.logic; renderLogic(true); };
  });
  $$('[data-input]').forEach((button, i) => {
    button.onclick = () => { inputs[i] = !inputs[i]; renderLogic(true); };
  });
  $('#logic-reset').onclick = () => { inputs.fill(false); layout = 'and'; renderLogic(true); };

  fabStep.oninput = () => renderFab(true);
  $('#fab-rotate').onclick = () => {
    mask = 1 - mask;
    fabStep.value = Math.max(fabStep.value, 4);
    renderFab(true);
  };
  $('#fab-dust').onclick = () => {
    dusty = !dusty;
    fabStep.value = Math.max(fabStep.value, 9);
    renderFab(true);
  };
  $('#fab-test').onclick = () => { fabStep.value = lastFabStep; renderFab(true, true); };
  $('#fab-tour').onclick = () => { fabStep.value = 0; renderFab(false, true); };
  const fabObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    renderFab(true);
    fabObserver.disconnect();
  }, { threshold: .25 });
  fabObserver.observe($('#fab-art'));

  zoom.oninput = renderZoom;
  $('#map-next').onclick = () => { placeIndex = (placeIndex + 1) % places.length; renderMap(true); };
  $('#bike-rule').onclick = () => { bikeRollRule = !bikeRollRule; renderBike(true); };
  $('#bike-toggle').onclick = () => { bikeStopped = !bikeStopped; renderBike(true); };
  const photoButtons = $$('[data-photo-zoom]');
  photoButtons.forEach(button => {
    press(button, false);
    button.onclick = () => press(button, button.closest('.chip-photo').classList.toggle('photo-zoomed'));
  });

  const listen = {
    switch: ['#hero-caption', '#hero-value', '#voltage-value'],
    logic: ['#logic-caption', '#logic-output'],
    fab: ['#fab-phase', '#fab-title', '#fab-text', '#fab-caption'],
    scale: ['#scale-title', '#scale-value', '#scale-description'],
    map: ['#map-region', '#map-title', '#map-text'],
    bike: ['#bike-wheel-state', '#bike-chip-state', '#bike-lamp-state']
  };
  $$('[data-chip-listen]').forEach(button => {
    button.onclick = () => {
      const phrases = listen[button.dataset.chipListen].map(selector => {
        const copy = $(selector).cloneNode(true);
        $$('rt,rp,.py', copy).forEach(el => el.remove());
        return copy.textContent.trim();
      }).filter(Boolean);
      if (button.dataset.chipListen === 'switch' && heroDepth.value === '2') phrases.push(L(voltage.value >= 6 ? switchText.open : switchText.shut));
      const lang = Lab.lang;
      const speak = i => {
        if (i < phrases.length) Lab.speak(phrases[i], {lang, onend: ok => { if (ok) speak(i + 1); }});
      };
      speak(0);
    };
  });

  const readingRows = phrases => [...new Map(phrases.map(item => [item.en + '\n' + item.zh, item])).values()]
    .flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']])
    .map(([value, lang]) => [value.replace(/[\p{Extended_Pictographic}★▶↺\uFE0F]/gu, '').trim(), lang]);
  const staticText = $$('.chip-page [data-zh]').filter(el => !el.closest('[data-noread]'))
    .map(el => pair(el.dataset.en || el.textContent.trim(), el.dataset.zh));
  const invariantText = $$('.chip-notes a:not([data-zh])').map(el => pair(el.textContent, el.textContent));
  const altText = $$('[data-alt-zh]').map(img => pair(img.alt, img.dataset.altZh));
  const navText = $$('[data-nav]').map(section => pair(section.dataset.nav, section.dataset.navZh));
  const footerText = pair('Enrichment · Computing systems, circuits, and materials', '课外拓展 · 信息科技（计算机系统）、物理（电路）、化学（材料）');
  const voiceText = pair('Read-aloud voice', '朗读声音');
  Lab.readAll(() => readingRows([
    ...staticText, ...invariantText, ...altText, ...navText, ...heroText.flatMap(Object.values),
    ...Object.values(switchText), ...Object.values(logicText), ...Object.values(fabText),
    ...Object.values(bikeText), footerText, voiceText, Lab.UI.theme,
    pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏'),
    ...Array.from({length: 11}, (_, i) => voltageLabel(i)),
    ...[0, 1].flatMap(i => [player(i, false), player(i, true)]),
    ...fab.flatMap((stage, i) => [...Object.values(stage), fabProgress(i), combine(fabProgress(i), stage.label)]),
    ...sizes.flatMap(Object.values), ...chips.map(chipCount),
    ...places.flatMap(({region, title, text}) => [region, title, text, combine(region, title, text)]),
    ...chips.map(([year]) => pair(String(year), String(year))),
    ...places.map((_, i) => pair(String(i + 1), String(i + 1)))
  ]));
  Lab.readAll(() => {
    // Match the shared reader's spacing when adjacent labels form one block.
    const groups = $$('[data-chip-reading]');
    const probe = document.createElement('div');
    probe.className = 'chip-page';
    probe.style.cssText = 'position:absolute;left:-10000px;top:0;width:400px;overflow:hidden';
    document.body.append(probe);
    try {
      return ['en', 'zh'].flatMap(lang => groups.flatMap(el => {
        const wrapper = document.createElement('div');
        wrapper.className = el.parentElement.className;
        const copy = el.cloneNode(true);
        $$('[data-zh]', copy).forEach(child => { child.textContent = child.dataset[lang]; });
        wrapper.append(copy);
        probe.append(wrapper);
        const row = Lab.readUnits(copy);
        wrapper.remove();
        return row ? row.parts.map(text => [text, row.lang]) : [];
      }));
    } finally {
      probe.remove();
    }
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const quizPool = quiz.flatMap(item => {
      const correct = item.options[item.answer];
      const feedback = pair(Lab.UI.wrong.en + correct.en, Lab.UI.wrong.zh + correct.zh);
      return [item.q, ...item.options, item.explain, feedback];
    });
    const counter = (template, key, start, size) => Array.from({length: size}, (_, i) => {
      const fill = words => words.replace(`{${key}}`, i + start).replace('{t}', quiz.length);
      return pair(fill(template.en), fill(template.zh));
    });
    Lab.registerPool(readingRows([
      ...quizPool, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...counter(Lab.UI.q, 'n', 1, quiz.length),
      ...counter(Lab.UI.done, 's', 0, quiz.length + 1)
    ]));
  }

  const quizHost = $('#chip-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  $('.qtext', quizHost).tabIndex = -1;
  $('.feedback', quizHost).setAttribute('role', 'status');
  $('.explain', quizHost).setAttribute('aria-live', 'polite');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) focus('#chip-quiz .qnext');
    if (event.target.closest('.qnext')) focus('#chip-quiz .qtext');
  });
  Lab.onLang(() => {
    renderSwitch();
    renderLogic();
    renderFab();
    renderZoom();
    renderChart();
    renderMap();
    renderBike();
    $$('[data-alt-zh]').forEach(img => {
      img.dataset.altEn ||= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
    const footerNote = $('.lab-footer > p');
    if (footerNote) footerNote.textContent = L(footerText);
    $$('.lab-lang button').forEach(button => press(button, button.dataset.lang === Lab.lang));
    for (const [selector, label] of [['.lab-voice', voiceText], ['.lab-theme', Lab.UI.theme]]) {
      const button = $(selector);
      if (!button) continue;
      button.title = L(label);
      button.setAttribute('aria-label', L(label));
    }
  });
})();
