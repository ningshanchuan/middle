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

  const switchText = {
    control: pair('Control', '控制端'),
    gate: pair('Gate', '栅极'),
    open: pair('Path open', '通路接通'),
    shut: pair('Path blocked', '通路断开'),
    guess: pair('Slide the voltage up to test your guess.', '调高电压，验证你的猜想。'),
    low: pair('The voltage is still low. Keep sliding and watch the gap.', '电压还低。再往上调，看看中间的缺口。'),
    off: pair('The path closes again. Try finding the exact voltage where it opens.', '通路又断开了。试试找出让它接通的电压。'),
    on: pair('You turned on a transistor. Its gate voltage lets current flow through the channel.', '你让晶体管导通了。栅极电压让电流能通过沟道。'),
    hit: pair('Your prediction matches the test.', '实验结果和你的猜想一样。'),
    surprise: pair('Surprise! The path appeared.', '看，通道出现了！'),
    model: pair('This model switches at 0.6 volts. A fresh alkaline AA battery supplies about 1.5 volts.', '这个模型在 0.6 伏时接通。一节新的碱性五号电池电压约为 1.5 伏。'),
    terminals: pair('The channel is the path between source and drain. The slider controls voltage relative to the source.', '源极和漏极之间的通路叫沟道。滑块调节的是栅极与源极之间的电压。'),
    supply: pair('A separate voltage between source and drain drives the current you see.', '图中的电流由源极和漏极之间的另一电压推动。'),
    real: pair('Real transistors turn on gradually and at different voltages.', '真实的晶体管是逐渐开启的，开启电压也各不相同。')
  };
  const voltageLabel = step => pair(`${(step / 10).toFixed(1)} V`, `${(step / 10).toFixed(1)} 伏`);
  const voltage = $('#voltage');
  let switchGuess = '';
  let switchSeen = false;
  let switchOn = false;

  function switchFeedback(step) {
    if (step >= 6) {
      const lead = switchGuess === 'open' ? switchText.hit : switchText.surprise;
      return combine(lead, switchText.on);
    }
    if (switchSeen) return switchText.off;
    return step === 0 ? switchText.guess : switchText.low;
  }

  function renderSwitch(animate = false) {
    const step = Number(voltage.value);
    const on = step >= 6;
    switchSeen ||= on;
    $('#switch-stage').dataset.on = on;
    put('#gate-label', switchSeen ? switchText.gate : switchText.control);
    $('#source-label').hidden = $('#drain-label').hidden = !switchSeen;
    put('#channel-label', on ? switchText.open : switchText.shut);
    put('#voltage-value', voltageLabel(step));
    voltage.setAttribute('aria-valuetext', L(voltageLabel(step)));
    $('#switch-prompt').hidden = Boolean(switchGuess);
    put('#switch-feedback', switchFeedback(step));
    $('#switch-guesses').hidden = Boolean(switchGuess);
    ['#voltage-box', '#switch-feedback', '#switch-actions'].forEach(selector => { $(selector).hidden = !switchGuess; });
    $('#logic-lab').hidden = !switchSeen;
    $('#switch-why').hidden = !switchSeen;
    put('#switch-terms', switchText.terminals);
    put('#switch-supply', switchText.supply);
    put('#switch-model', switchText.model);
    put('#switch-real', switchText.real);
    ChipArt.transistor($('#switch-art'), step, on, animate && on !== switchOn);
    switchOn = on;
  }

  const logicText = {
    off: pair('Lamp off · 0', '灯灭 · 0'),
    on: pair('Lamp on · 1', '灯亮 · 1'),
    and: pair('With switches in a row, both must close. That’s an AND gate.', '开关排成一串，两个都闭合才通电。这就是与门。'),
    or: pair('Either branch can light the lamp. That’s an OR gate.', '任意一条支路接通就能亮灯。这就是或门。'),
    hit: pair('You called it! One player leaves a gap.', '猜对了！只有一人准备时，电路还断着。'),
    surprise: pair('Still dark! The second switch leaves a gap.', '灯还没亮！第二个开关还断着。'),
    try: pair('Tap Player 2 to close the gap.', '点玩家 2，试着接通电路。'),
    badge: pair('★ Both ready! Try two branches and switch one player off.', '★ 两人都准备好了！换成两条支路，再让一人取消准备试试。')
  };
  const player = (i, ready) => ready
    ? pair(`Player ${i + 1} ready`, `玩家 ${i + 1} 已准备`)
    : pair(`Player ${i + 1} waiting`, `玩家 ${i + 1} 未准备`);
  const inputs = [false, false];
  let layout = 'and';
  let logicGuess = '';
  let logicCompared = false;

  function renderLogic() {
    const on = layout === 'and' ? inputs.every(Boolean) : inputs.some(Boolean);
    $$('[data-logic]').forEach(button => press(button, button.dataset.logic === layout));
    $$('[data-input]').forEach((button, i) => {
      button.textContent = L(player(i, inputs[i]));
      press(button, inputs[i]);
    });
    $('#logic-stage').dataset.on = on;
    $('#logic-stage').dataset.mode = layout;
    put('#logic-output', on ? logicText.on : logicText.off);
    $('#logic-guesses').hidden = Boolean(logicGuess);
    $('#logic-prompt').hidden = Boolean(logicGuess);
    ['#logic-inputs', '#logic-feedback', '#logic-actions'].forEach(selector => { $(selector).hidden = !logicGuess; });
    $('#logic-layouts').hidden = !logicCompared;
    const firstTest = combine(logicGuess === 'off' ? logicText.hit : logicText.surprise, logicText.try);
    const explanation = layout === 'and' && on ? logicText.badge : logicText[layout];
    put('#logic-feedback', logicCompared ? explanation : firstTest);
    ChipArt.circuit($('#logic-art'), layout, inputs);
  }

  // One teaching sequence shows the resist cycle twice, first for openings, then for wiring.
  const fab = [
    {
      label: pair('Quartz', '石英'),
      title: pair('Start with a rock', '从一块石头开始'),
      text: pair('Quartz contains silicon dioxide. A chemical reaction removes its oxygen. The silicon is then purified.', '石英含有二氧化硅。工厂用化学反应去掉其中的氧，再提纯得到的硅。'),
      caption: pair('The pale crystals stand for the raw material in quartz-rich rock or sand.', '浅色晶体代表富含石英的岩石或沙粒。'),
      next: pair('Grow a crystal', '生长硅晶体')
    }, {
      label: pair('Silicon crystal', '硅晶体'),
      title: pair('Grow one crystal', '长成一整块晶体'),
      text: pair('Dip a seed crystal into liquid silicon, then slowly pull it up. A large single crystal grows.', '把小晶种浸入液态硅，再慢慢拉起。硅会长成一整块晶体。'),
      caption: pair('Look for the cylinder. The next step cuts across it.', '看这个圆柱。下一步沿横截面把它切成薄片。'),
      next: pair('Slice and polish', '切片并抛光')
    }, {
      label: pair('Wafer', '晶圆'),
      title: pair('A shiny blank wafer', '一片闪亮的空白晶圆'),
      text: pair('This thin silicon disc is a wafer. Try printing a circuit on it.', '这片薄薄的硅片叫晶圆。试着在上面印一条电路。'),
      caption: pair('The blank wafer is the surface that will hold the circuits.', '空白晶圆就是接下来制作电路的底板。'),
      next: pair('Coat with photoresist', '涂上光刻胶')
    }, {
      label: pair('Photoresist coat', '光刻胶涂层'),
      title: pair('Coat the wafer', '给晶圆涂一层胶'),
      text: pair('Photoresist is a coating that changes when light hits it. It helps transfer a pattern.', '光刻胶是一种遇光会变化的涂层。它能帮我们把图案印到晶圆上。'),
      caption: pair('The purple film represents the light-sensitive coating.', '紫色薄膜代表遇光会变化的涂层。'),
      next: pair('Inspect the target', '看看要印在哪里')
    }, {
      label: pair('Mask preview', '掩模预览'),
      title: pair('Predict where to print', '猜猜图案该怎么排'),
      text: pair('Which pattern will reach both squares? A mask holds the pattern you’ll print.', '哪个图案能碰到两个方块？掩模上有你要印的图案。'),
      caption: pair('The inset magnifies one chip. The two squares are the contacts to connect.', '方框里放大了一颗芯片。两个小方块是要接通的接点。'),
      next: pair('Expose with light', '用光曝光')
    }, {
      label: pair('Exposed resist', '已曝光的光刻胶'),
      title: pair('Project the pattern', '把图案投到晶圆上'),
      text: pair('Light projects your mask’s pattern onto the coating. This exposure is part of photolithography.', '光把你选的掩模图案投到涂层上。曝光是光刻的一个环节。'),
      caption: pair('The bright line shows where light changed the coating.', '亮线标出了光刻胶被光照到、发生变化的地方。'),
      next: pair('Develop the pattern', '显影')
    }, {
      label: pair('Openings in resist', '光刻胶上的开口'),
      title: pair('Wash out the exposed resist', '洗掉曝光的光刻胶'),
      text: pair('Developing removes the exposed resist in this model. The remaining coating protects the surface beneath it.', '在这个模型里，显影会洗掉曝光的光刻胶。留下的胶会保护下面的表面。'),
      caption: pair('The line is now an opening in the protective coat.', '这条线现在是保护涂层上的开口。'),
      next: pair('Etch the exposed layer', '刻蚀露出的薄层')
    }, {
      label: pair('Etched openings', '刻出的开口'),
      title: pair('Etch through the gaps', '从开口往下刻'),
      text: pair('Etching removes material through the openings. It transfers the pattern into the layer underneath.', '刻蚀会去掉开口处露出的材料，把图案转移到下面的薄层。'),
      caption: pair('The opening now reaches into the layer below the resist.', '开口现在已经伸到光刻胶下方的薄层。'),
      next: pair('Dope the silicon', '给硅掺杂')
    }, {
      label: pair('Doped silicon', '掺杂后的硅'),
      title: pair('Change how silicon conducts', '改变硅的导电性'),
      text: pair('Silicon is a semiconductor, a material whose conductivity we can change. Doping does that by adding a few other atoms.', '硅是半导体，导电性可以改变。掺杂就是加入少量其他原子来改变它的导电性。'),
      caption: pair('The line shows where the added atoms went. Next comes the wiring layer.', '线条标出掺杂的位置。接下来做布线层。'),
      next: pair('Coat the wiring layer', '给布线层涂胶')
    }, {
      label: pair('Second coat', '第二层光刻胶'),
      title: pair('Could one speck matter?', '一粒灰尘能坏事吗？'),
      text: pair('Choose a clean run or put dust in the path. The chip test will reveal what happens.', '选一次无尘加工，或者放一粒灰尘在图案上。等到测试时，看看结果。'),
      caption: pair('Look at the center of the magnified pattern for the speck.', '在放大图的正中央找一找灰尘。'),
      next: pair('Expose and develop again', '再次曝光和显影')
    }, {
      label: pair('Wiring pattern', '布线图案'),
      title: pair('Print the next layer', '印出下一层'),
      text: pair('The same coating, exposure, and developing cycle can shape another layer. The new pattern must line up.', '涂胶、曝光、显影，这套流程可以再做一层。新图案必须和下面的结构对准。'),
      caption: pair('Look closely at the middle of the line before the wire is finished.', '布线还没完成。先看看线条正中间。'),
      next: pair('Finish the metal wire', '完成金属连线')
    }, {
      label: pair('Metal wiring', '金属连线'),
      title: pair('Connect the contacts', '连接两个接点'),
      text: pair('Metal wiring links tiny parts of the circuit. Real chips repeat these steps across many layers.', '金属连线把电路里的小元件接起来。真实芯片会重复这些步骤，叠出许多层。'),
      caption: pair('The copper-colored line represents a metal connection. Does it reach both pads?', '铜色线条代表金属连线。它碰到两个接点了吗？'),
      next: pair('Cut and package', '切割并封装')
    }, {
      label: pair('Packaged chip', '封装好的芯片'),
      title: pair('Give the chip a case', '给芯片装上外壳'),
      text: pair('Factories can test circuits while they’re still on the wafer. After cutting, a package protects each chip.', '切割前，工厂就可以测试晶圆上的电路。切割后，封装给每颗芯片加上保护。'),
      caption: pair('Follow the gold pins. They link the chip to the outside world.', '看看金色的引脚。它们把芯片和外面的电路接起来。'),
      next: pair('Send a test signal', '发送测试信号')
    }, {
      label: pair('Electrical test', '电气测试'),
      title: pair('Will the signal get through?', '信号通过了吗？'),
      caption: pair('The test checks for a continuous path between the contacts.', '这次测试检查两个接点之间有没有完整的通路。')
    }
  ];
  const fabText = {
    horizontal: pair('Left to right', '从左到右'),
    vertical: pair('Top to bottom', '从上到下'),
    clean: pair('Keep it clean', '保持无尘'),
    dust: pair('Add a dust speck', '放一粒灰尘'),
    choiceHorizontal: pair('Preview: the pattern reaches left and right.', '预览：图案从左伸到右。'),
    choiceVertical: pair('Preview: the pattern runs across the middle from top to bottom.', '预览：图案沿着正中间从上伸到下。'),
    pass: pair('★ Signal received! The wire connects both pads. This chip passes the model test.', '★ 收到信号！连线接通了两个接点。这颗芯片通过了模型测试。'),
    wrongMask: pair('The signal stopped. The pattern missed the contacts. Try a left-to-right mask on your next run.', '信号断了。图案没有对准接点。下一轮试试从左到右的掩模。'),
    dusty: pair('The signal stopped at the gap left by dust. Cleanrooms filter the air to protect tiny patterns.', '灰尘留下缺口，信号过不去。洁净室过滤空气，保护这些微小图案。'),
    both: pair('The pattern missed the contacts, and dust left a gap. Try a horizontal mask and clean air.', '图案没对准接点，灰尘也留下了缺口。试试横向掩模和无尘加工。'),
    rerun: pair('Try another mask', '再试一次选掩模'),
    dustRetry: pair('Retry the dust test', '重做灰尘测试'),
    cleanPreview: pair('The coating is clear. Send it through the light again.', '涂层上没有灰尘。再照一次光试试。'),
    dustPreview: pair('The speck sits in the middle. See what it does to the next pattern.', '灰尘落在中间。看看它会怎样影响下一层图案。'),
    maskHint: pair('Pick a pattern to continue.', '选一个图案，继续加工。'),
    dustHint: pair('Choose whether to add dust.', '选一选要不要放灰尘。'),
    maskRound: pair('Connect two pads', '接通两个接点'),
    dustRound: pair('Test a speck of dust', '测试一粒灰尘'),
    maskPrompt: pair('Which line can join both squares? Pick a mask. It holds the pattern you’ll print.', '哪条线能接通两个方块？选一个掩模，上面有你要印的图案。'),
    dustPrompt: pair('Will the signal still pass if a speck lands on the line? Choose a test.', '灰尘落在线上，信号还能通过吗？选一种情况试试。'),
    printTest: pair('Print and test', '印出图案并测试'),
    quickPass: pair('★ Signal received! Printing a pattern with light is called photolithography. A metal wire now links both pads.', '★ 收到信号！用光印出图案叫光刻。金属线接通了两个接点。'),
    cleanPass: pair('★ Signal received! The clean pattern gives the wire an unbroken path.', '★ 收到信号！没有灰尘挡路，金属线完整地接通了两端。'),
    back: pair('Back to the quick game', '返回快速挑战')
  };
  const resetText = pair('Reset', '重来');
  const maskStep = 4;
  const dustStep = 9;
  let fabMode = 'quick';
  let fabStep = maskStep;
  let mask = null;
  let dusty = null;
  const lastFabStep = fab.length - 1;
  const fabProgress = i => pair(`Stage ${i + 1} of ${fab.length}`, `第 ${i + 1} 步，共 ${fab.length} 步`);

  function renderFab(animate = false) {
    const stage = fab[fabStep];
    const atMask = fabStep === maskStep;
    const atDust = fabStep === dustStep;
    const test = fabStep === lastFabStep;
    const tour = fabMode === 'tour';
    const dustRound = fabMode === 'dust';
    const success = test && mask === 0 && !dusty;
    const pass = tour ? fabText.pass : dustRound ? fabText.cleanPass : fabText.quickPass;
    const result = mask === 1 ? (dusty ? fabText.both : fabText.wrongMask) : (dusty ? fabText.dusty : pass);
    const choices = atMask ? [fabText.horizontal, fabText.vertical] : [fabText.clean, fabText.dust];
    const selected = atMask ? mask : (dusty === null ? null : Number(dusty));
    $('#fab-progress').style.width = `${tour ? 100 * (fabStep + 1) / fab.length : test ? 100 : 50}%`;
    put('#fab-phase', tour ? fabProgress(fabStep) : dustRound ? fabText.dustRound : fabText.maskRound);
    put('#fab-title', stage.title);
    const prompt = dustRound ? fabText.dustPrompt : fabText.maskPrompt;
    put('#fab-text', test ? result : tour ? stage.text : prompt);
    put('#fab-label', stage.label);
    let caption = stage.caption;
    if (atMask && mask !== null) caption = mask === 0 ? fabText.choiceHorizontal : fabText.choiceVertical;
    if (atDust && dusty !== null) caption = dusty ? fabText.dustPreview : fabText.cleanPreview;
    put('#fab-caption', caption);
    $('#fab-choice').hidden = !(atMask || atDust);
    $('#fab-choice').dataset.kind = atMask ? 'mask' : 'dust';
    $$('[data-fab-pick]').forEach((button, i) => {
      button.textContent = L(choices[i]);
      press(button, selected === i);
    });
    const next = $('#fab-next');
    const deciding = (atMask || atDust) && selected === null;
    next.hidden = !tour && (deciding || test);
    next.disabled = deciding;
    const retry = mask === 0 ? fabText.dustRetry : fabText.rerun;
    put('#fab-next', test ? retry : !tour ? fabText.printTest : deciding ? (atMask ? fabText.maskHint : fabText.dustHint) : stage.next);
    $('#fab-challenge').hidden = !success || fabMode !== 'quick';
    $('#fab-reset').hidden = !tour && deciding;
    $('#fab-back').hidden = !dustRound;
    $('#fab-listen').hidden = !tour && !test;
    put('#fab-reset', tour ? fabText.back : resetText);
    $('#fab-text').classList.toggle('chip-feedback', test);
    ChipArt.fabrication($('#fab-art'), fabStep, mask, dusty, animate, !tour);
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
  const scaleText = {
    explore: pair('Slide all the way in to check your guess.', '把滑块拖到头，验证你的猜想。'),
    correct: pair('You got it! About 4,000 features fit across one hair.', '猜对了！一根头发的宽度大约能排下 4,000 个这样的结构。'),
    revise: pair('Even more! About 4,000 features fit across one hair.', '比想的还多！一根头发的宽度大约能排下 4,000 个。'),
    why: pair('Divide 80,000 nanometers by 20 nanometers.', '用 80,000 纳米除以 20 纳米。')
  };
  let scaleGuess = 0;
  let scaleSeen = false;

  function renderZoom() {
    const index = Number(zoom.value);
    const size = sizes[index];
    scaleSeen ||= index === 2;
    $('#scale-stage').dataset.zoom = index;
    put('#scale-title', size.title);
    put('#scale-description', size.text);
    put('#scale-value', size.value);
    put('#zoom-value', size.title);
    zoom.setAttribute('aria-valuetext', `${L(size.title)} · ${L(size.value)}`);
    const chosen = Boolean(scaleGuess);
    $('#scale-guesses').hidden = chosen;
    $('#scale-prompt').hidden = chosen;
    ['#zoom-controls', '#scale-feedback', '#scale-actions'].forEach(selector => { $(selector).hidden = !chosen; });
    put('#scale-feedback', scaleSeen ? combine(scaleGuess === 4000 ? scaleText.correct : scaleText.revise, scaleText.why) : scaleText.explore);
  }

  const chips = [
    [1971, pair('Intel 4004', '英特尔 4004'), 2300, pair('2,300 transistors', '2,300 个晶体管')],
    [1993, pair('Intel Pentium', '英特尔奔腾'), 3100000, pair('3.1 million transistors', '310 万个晶体管')],
    [2000, pair('Intel Pentium 4', '英特尔奔腾 4'), 42000000, pair('42 million transistors', '4,200 万个晶体管')],
    [2020, pair('Apple M1', '苹果 M1'), 16000000000, pair('16 billion transistors', '160 亿个晶体管')],
    [2023, pair('Apple M3', '苹果 M3'), 25000000000, pair('25 billion transistors', '250 亿个晶体管')]
  ];
  const chipCount = ([year, name, , count]) => pair(`${name.en} (${year}) had ${count.en}.`, `${name.zh}（${year} 年）有 ${count.zh}。`);
  const chartText = {
    low: pair('Much more! The newer chip holds nearly 11 million times as many. Try a year below.', '比这多得多！新芯片的晶体管数量将近是旧芯片的 1,100 万倍。点一个年份看看。'),
    high: pair('You picked the right range! It takes nearly 11 million. Try a year below.', '范围猜对了！差不多要 1,100 万颗。点一个年份看看。')
  };
  let chartGuess = '';
  let chipIndex = 0;

  chips.forEach(([year, , count], i) => {
    const column = document.createElement('div');
    column.className = 'chart-column';
    column.style.setProperty('--bar', (Math.log10(count) - 3) / 8);
    column.innerHTML = `<button type="button" class="chart-year"><span class="chart-bar" aria-hidden="true"></span><span class="chart-year-label">${year}</span></button>`;
    column.querySelector('button').onclick = () => { chipIndex = i; renderChart(); };
    $('#chart-plot').append(column);
  });

  function renderChart() {
    $('#chart-guesses').hidden = Boolean(chartGuess);
    $('#chart-prompt').hidden = Boolean(chartGuess);
    ['#chart-result', '#chart-figure', '#chart-detail', '#chart-actions', '#chart-why'].forEach(selector => {
      $(selector).hidden = !chartGuess;
    });
    $$('.chart-year').forEach((button, i) => {
      press(button, chipIndex === i);
      button.setAttribute('aria-label', L(chipCount(chips[i])));
    });
    put('#chart-result', chartText[chartGuess]);
    put('#chart-detail', chipCount(chips[chipIndex]));
  }

  const places = [
    { coords: [-122.03, 37.33], pin: [84, 110], region: pair('United States · California', '美国 · 加利福尼亚州'), title: pair('Design the chip', '设计芯片'),
      text: pair('Apple designed the M1 for computers. Designers decide what the circuits must do.', '苹果公司为电脑设计了 M1 芯片。设计人员要决定电路需要完成哪些任务。') },
    { coords: [5.40, 51.41], pin: [269, 42], region: pair('Netherlands and Germany', '荷兰和德国'), title: pair('Build the tools', '制造光刻设备'),
      text: pair('ASML builds lithography machines. Optical components from ZEISS help guide light inside them.', '阿斯麦制造光刻机，蔡司提供光学元件，帮助光在机器里沿正确路线传播。') },
    { coords: [129.88, 33.27], pin: [470, 107], region: pair('Japan · Imari', '日本 · 伊万里'), title: pair('Make blank wafers', '制作空白晶圆'),
      text: pair('SUMCO makes silicon wafers in Imari. A polished wafer gives the chipmaker a flat starting surface.', 'SUMCO 在伊万里生产硅晶圆。晶圆经过抛光，平整的表面可以用来做芯片。') },
    { coords: [121.00, 24.78], pin: [452, 186], region: pair('Taiwan · Hsinchu', '中国台湾 · 新竹'), title: pair('Pattern the wafers', '在晶圆上印图案'),
      text: pair('TSMC has wafer fabs in Hsinchu and other cities. A fab builds circuits on wafers.', '台积电在新竹等城市设有晶圆厂。晶圆厂在晶圆上制造电路。') },
    { coords: [120.27, 31.91], pin: [380, 83], region: pair('China · Jiangyin', '中国 · 江阴'), title: pair('Package and test', '封装与测试'),
      text: pair('JCET packages and tests chips in Jiangyin. Tests check that the finished chip works.', '长电科技在江阴为芯片做封装和测试。测试用来检查成品芯片能否正常工作。') }
  ];
  let placeIndex = 0;
  let caseFound = false;
  const mapText = {
    find: pair('Find where a chip gets its case. Try a pin on the map.', '找找哪个地方给芯片加上保护壳。点地图上的一个数字试试。'),
    found: pair('★ You found packaging! Explore the other jobs in the chip supply chain.', '★ 找到封装了！再看看芯片供应链上的其他环节。'),
    examples: pair('These jobs form a supply chain. Different chips take different routes.', '这些环节连起来，就是供应链。不同芯片会走不同路线。')
  };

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
    caseFound ||= placeIndex === places.length - 1;
    put('#map-challenge', placeIndex === places.length - 1 ? mapText.found : caseFound ? mapText.examples : mapText.find);
    $('#map-live').textContent = announce ? L(combine(active.region, active.title, active.text)) : '';
    ChipArt.world($('#map-art'), mapMarkers, placeIndex);
  }

  const bikeText = {
    stopped: pair('Stopped', '停下'),
    rolling: pair('Rolling', '骑动'),
    noRule: pair('Pick a rule', '待选规则'),
    ready: pair('Rule set', '规则已设置'),
    off: pair('Lamp off', '灯灭'),
    on: pair('Lamp on', '灯亮'),
    stop: pair('Stop the wheel', '停下车轮'),
    roll: pair('Spin the wheel', '转动车轮'),
    try: pair('Rule set! Stop the wheel to test it.', '规则设好了！停下车轮试试。'),
    hit: pair('The lamp lit at the stop. Spin again to see it turn off.', '车停时灯亮了。再转动车轮，看看灯会不会灭。'),
    miss: pair('At the stop, the lamp went dark. Try the rule that lights it when stopped.', '车停时灯灭了。试试停下就亮的规则。'),
    check: pair('You tested both states. Try a new rule to change when the lamp lights.', '两种状态都试过了。换条规则，看看灯什么时候亮。'),
    win: pair('★ Both tests passed! The rule is software. The sensor, chip, and lamp are hardware.', '★ 两次测试都通过了！规则是软件，传感器、芯片和灯是硬件。')
  };
  let bikeRule = '';
  let bikeStopped = false;
  let bikeToggles = 0;

  function renderBike() {
    const chosen = Boolean(bikeRule);
    const on = chosen && (bikeStopped === (bikeRule === 'stop'));
    $('#bike-stage').dataset.stopped = bikeStopped;
    $('#bike-stage').dataset.on = on;
    $('#bike-rules').hidden = chosen;
    $('#bike-tests').hidden = !chosen;
    $('#bike-feedback').hidden = !chosen;
    put('#bike-wheel-state', bikeStopped ? bikeText.stopped : bikeText.rolling);
    put('#bike-chip-state', chosen ? bikeText.ready : bikeText.noRule);
    put('#bike-lamp-state', on ? bikeText.on : bikeText.off);
    put('#bike-toggle', bikeStopped ? bikeText.roll : bikeText.stop);
    const stoppedFeedback = bikeRule === 'stop' ? bikeText.hit : bikeText.miss;
    const rollingFeedback = bikeRule === 'stop' ? bikeText.win : bikeText.check;
    put('#bike-feedback', bikeToggles === 0 ? bikeText.try : bikeStopped ? stoppedFeedback : rollingFeedback);
  }

  const photoText = {
    wafer: pair('Zoom into the wafer', '放大晶圆'),
    die: pair('Zoom into the die', '放大裸片'),
    reset: pair('Show the whole photo', '查看完整照片')
  };
  const photoButtons = $$('[data-photo-zoom]');

  function renderPhoto(button) {
    const zoomed = button.closest('.chip-photo').classList.contains('photo-zoomed');
    button.textContent = L(zoomed ? photoText.reset : photoText[button.dataset.photoZoom]);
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

  $$('[data-guess]').forEach(button => {
    button.onclick = () => { switchGuess = button.dataset.guess; renderSwitch(); focus('#voltage'); };
  });
  voltage.oninput = () => renderSwitch(true);
  function resetLogic() {
    inputs.fill(false);
    layout = 'and';
    logicGuess = '';
    logicCompared = false;
    renderLogic();
  }
  $('#switch-reset').onclick = () => {
    voltage.value = 0;
    switchGuess = '';
    switchSeen = false;
    $('#logic-lab').open = false;
    $('#switch-why').open = false;
    resetLogic();
    renderSwitch();
    focus('[data-guess]');
  };
  $$('[data-logic-guess]').forEach(button => {
    button.onclick = () => {
      logicGuess = button.dataset.logicGuess;
      inputs[0] = true;
      renderLogic();
      focus('[data-input="1"]');
    };
  });
  $$('[data-logic]').forEach(button => {
    button.onclick = () => { layout = button.dataset.logic; renderLogic(); };
  });
  $$('[data-input]').forEach((button, i) => {
    button.onclick = () => { inputs[i] = !inputs[i]; logicCompared = true; renderLogic(); };
  });
  $('#logic-reset').onclick = () => { resetLogic(); focus('[data-logic-guess]'); };

  $$('[data-fab-pick]').forEach((button, i) => {
    button.onclick = () => {
      if (fabStep === maskStep) mask = i;
      else dusty = Boolean(i);
      renderFab();
    };
  });
  function startFab(mode) {
    fabMode = mode;
    fabStep = mode === 'tour' ? 0 : mode === 'dust' ? dustStep : maskStep;
    mask = mode === 'dust' ? 0 : null;
    dusty = null;
    renderFab();
    focus(mode === 'tour' ? '#fab-next' : '[data-fab-pick]');
  }
  $('#fab-next').onclick = () => {
    if (fabMode !== 'tour') {
      fabStep = lastFabStep;
      renderFab(true);
      focus('#fab-text');
      return;
    }
    if (fabStep === lastFabStep) {
      fabStep = mask === 0 ? dustStep : maskStep;
      if (fabStep === maskStep) mask = null;
      dusty = null;
    } else {
      fabStep++;
    }
    renderFab(true);
    if (fabStep === maskStep || fabStep === dustStep) focus('[data-fab-pick]');
  };
  $('#fab-tour').onclick = () => startFab('tour');
  $('#fab-challenge').onclick = () => startFab('dust');
  $('#fab-back').onclick = () => startFab('quick');
  $('#fab-reset').onclick = () => startFab(fabMode === 'dust' ? 'dust' : 'quick');

  $$('[data-scale]').forEach(button => {
    button.onclick = () => { scaleGuess = Number(button.dataset.scale); renderZoom(); focus('#zoom'); };
  });
  zoom.oninput = renderZoom;
  $('#scale-reset').onclick = () => {
    scaleGuess = 0;
    scaleSeen = false;
    zoom.value = 0;
    renderZoom();
    focus('[data-scale]');
  };
  $$('[data-chart-guess]').forEach(button => {
    button.onclick = () => {
      chartGuess = button.dataset.chartGuess;
      chipIndex = chips.length - 1;
      renderChart();
      focus('#chart-result');
    };
  });
  $('#chart-reset').onclick = () => {
    chartGuess = '';
    $('#chart-why').open = false;
    renderChart();
    focus('[data-chart-guess]');
  };
  $('#map-next').onclick = () => { placeIndex = (placeIndex + 1) % places.length; renderMap(true); };
  $$('[data-bike-rule]').forEach(button => {
    button.onclick = () => {
      bikeRule = button.dataset.bikeRule;
      renderBike();
      focus('#bike-toggle');
    };
  });
  $('#bike-toggle').onclick = () => {
    bikeStopped = !bikeStopped;
    bikeToggles++;
    renderBike();
    if (!bikeStopped && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('.bike-wheel').animate([{transform:'rotate(0deg)'}, {transform:'rotate(180deg)'}], {duration:420, easing:'ease-out'});
    }
  };
  $('#bike-reset').onclick = () => {
    bikeRule = '';
    bikeStopped = false;
    bikeToggles = 0;
    renderBike();
    focus('[data-bike-rule]');
  };
  photoButtons.forEach(button => {
    button.onclick = () => {
      button.closest('.chip-photo').classList.toggle('photo-zoomed');
      renderPhoto(button);
    };
  });

  const listen = {
    switch: ['#voltage-value', '#channel-label', '#switch-feedback'],
    logic: ['#logic-output', '#logic-feedback'],
    fab: ['#fab-phase', '#fab-title', '#fab-text', '#fab-caption'],
    scale: ['#scale-title', '#scale-value', '#scale-description', '#scale-feedback'],
    map: ['#map-region', '#map-title', '#map-text', '#map-challenge']
  };
  $$('[data-chip-listen]').forEach(button => {
    button.onclick = () => {
      const phrases = listen[button.dataset.chipListen].map(selector => {
        const copy = $(selector).cloneNode(true);
        $$('rt,rp,.py', copy).forEach(el => el.remove());
        return copy.hidden ? '' : copy.textContent.trim();
      }).filter(Boolean);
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
  const staticText = $$('.chip-hero [data-zh], .chip-page [data-zh]').map(el => pair(el.dataset.en || el.textContent.trim(), el.dataset.zh));
  const invariantText = $$('.chip-photo figcaption small a, .chip-notes a:not([data-zh])').map(el => pair(el.textContent, el.textContent));
  const altText = $$('[data-alt-zh]').map(img => pair(img.alt, img.dataset.altZh));
  const navText = $$('[data-nav]').map(section => pair(section.dataset.nav, section.dataset.navZh));
  const footerText = pair('Enrichment · Computing systems, circuits, and materials', '课外拓展 · 信息科技（计算机系统）、物理（电路）、化学（材料）');
  const voiceText = pair('Read-aloud voice', '朗读声音');
  Lab.readAll(() => readingRows([
    ...staticText, ...invariantText, ...altText, ...navText, ...Object.values(switchText), ...Object.values(logicText),
    footerText, voiceText, Lab.UI.theme, pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏'),
    ...Object.values(fabText), ...Object.values(scaleText),
    ...Object.values(chartText), ...Object.values(mapText), ...Object.values(bikeText), ...Object.values(photoText), resetText,
    ...[switchText.hit, switchText.surprise].map(lead => combine(lead, switchText.on)),
    ...[logicText.hit, logicText.surprise].map(lead => combine(lead, logicText.try)),
    ...[scaleText.correct, scaleText.revise].map(lead => combine(lead, scaleText.why)),
    ...Array.from({length: 11}, (_, i) => voltageLabel(i)),
    ...[0, 1].flatMap(i => [player(i, false), player(i, true)]),
    ...fab.flatMap((stage, i) => [...Object.values(stage), fabProgress(i)]),
    ...sizes.flatMap(size => Object.values(size)), ...chips.map(chipCount),
    ...places.flatMap(({region, title, text}) => [region, title, text, combine(region, title, text)]),
    ...chips.map(([year]) => pair(String(year), String(year))),
    ...places.map((_, i) => pair(String(i + 1), String(i + 1))),
    ...[1, 2].map(n => pair(String(n), String(n)))
  ]));
  Lab.readAll(() => {
    // Match the shared reader's spacing when adjacent labels and credits form one block.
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
    photoButtons.forEach(renderPhoto);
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
