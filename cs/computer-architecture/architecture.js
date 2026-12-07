(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const rows = new Map();
  const listen = {};
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pair = (en, zh) => ({ en:String(en), zh:String(zh) });
  const counts = n => Array.from({ length:n }, (_, i) => i);
  const tickText = n => pair(n === 1 ? '1 tick' : n + ' ticks', n + ' 拍');
  const focus = selector => $(selector).focus({ preventScroll:true });
  const write = (id, text) => {
    const el = $('#' + id);
    const value = tracked(text);
    // Preserve the shared pinyin markup when the words have not changed.
    if ((el.querySelector('ruby') ? Lab.mixText(el) : el.textContent) !== value) el.textContent = value;
  };
  function tracked(text) {
    rows.set(JSON.stringify(text), text);
    return L(text);
  }
  const readingRows = texts => texts.flatMap(({ en, zh }) => [[en,'en'],[zh,'zh']]);
  const staticText = el => pair((el.dataset.en ?? el.textContent).trim(),el.dataset.zh);
  const pressed = (element,value) => element.setAttribute('aria-pressed',String(value));
  const setRange = (key, tick, max) => {
    const slider = $('#' + key + '-timeline');
    slider.max = max;
    slider.value = tick;
    const time = tick + ' / ' + max;
    write(key + '-value',pair(time,time));
    slider.setAttribute('aria-valuetext',tracked(pair('Tick ' + tick + ' of ' + max,'第 ' + tick + ' 拍，共 ' + max + ' 拍')));
  };

  const previews = new Set();
  const previewTimers = new Map();
  function touch(group) {
    previews.add(group);
    clearTimeout(previewTimers.get(group));
    previewTimers.delete(group);
  }
  function previewTicks(group, max, delay, advance) {
    let tick = 0;
    const update = () => {
      advance(++tick);
      if (tick < max) previewTimers.set(group,setTimeout(update,delay));
      else previewTimers.delete(group);
    };
    update();
  }
  function previewOnSight() {
    const demos = {
      board:() => playRoute('jump'),
      cpu:() => previewTicks('cpu',15,225,() => advanceCpu('stage')),
      work:() => previewTicks('work',9,335,tick => advanceWork(tick)),
      paint:() => previewTicks('paint',16,145,tick => advancePaint(tick))
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        const group = target.dataset.preview;
        if (!previews.has(group) && !reducedMotion.matches) {
          previews.add(group);
          demos[group]();
        }
      });
    },{ threshold:.25 });
    Object.keys(demos).forEach(group => {
      const section = group === 'paint' ? 'gpu' : group;
      const stage = $('#' + section + '-lab figure');
      stage.dataset.preview = group;
      observer.observe(stage);
    });
    reducedMotion.addEventListener('change', ({ matches }) => {
      if (matches) previewTimers.forEach((_, group) => touch(group));
    });
  }

  // The board uses one simplified route for each event.
  const parts = {
    input:[pair('Controller · input', '手柄 · 输入'), pair('A button press becomes data the game can read.', '按键动作变成游戏能读懂的数据。')],
    cpu:[pair('CPU · processor', 'CPU · 中央处理器'), pair('The CPU runs the instructions that update the character.', 'CPU 执行指令，更新角色的位置等数据。')],
    ram:[pair('RAM · working memory', 'RAM · 内存'), pair('RAM holds the running game and its current state. It needs power to keep them.', '内存存放正在运行的游戏及其状态。断电后，这些内容就会消失。')],
    ssd:[pair('SSD · solid-state drive', 'SSD · 固态硬盘'), pair('The SSD keeps saved games after power is off.', '关机后，固态硬盘仍能保留游戏存档。')],
    gpu:[pair('GPU · graphics processor', 'GPU · 图形处理器'), pair('The GPU builds the new picture from the scene the game describes.', 'GPU 根据游戏给出的场景信息，画出新一帧。')],
    screen:[pair('Screen · output', '屏幕 · 输出'), pair('The screen turns picture data into light you can see.', '屏幕把画面数据变成眼睛看得见的光。')]
  };
  const routes = {
    jump:[
      ['input','cpu','input',false,pair('The CPU gets the button press through the input system.', 'CPU 通过输入系统收到按键信号。')],
      ['cpu','ram','memory',false,pair('The CPU asks RAM for the current game state.', 'CPU 向内存查询当前的游戏状态。')],
      ['ram','cpu','memory',true,pair('RAM sends back data, such as the character’s position.', '内存传回角色位置等数据。')],
      ['cpu','gpu','gpu',false,pair('The CPU sends the updated scene to the GPU.', 'CPU 把更新后的场景交给 GPU。')],
      ['gpu','screen','screen',false,pair('The GPU sends the new picture to the screen.', 'GPU 把新画面送到屏幕上。')]
    ],
    load:[
      ['ssd','ram','storage',false,pair('The saved file moves from SSD storage into working memory.', '存档从固态硬盘读入内存。')],
      ['ram','cpu','memory',true,pair('The game reads the saved state and restores the character.', '游戏读取存档，恢复角色状态。')],
      ['cpu','gpu','gpu',false,pair('The CPU sends the restored scene to the GPU.', 'CPU 把恢复后的场景交给 GPU。')],
      ['gpu','screen','screen',false,pair('The restored scene appears on the screen.', '恢复后的场景显示在屏幕上。')]
    ],
    score:[
      ['cpu','ram','memory',false,pair('The game asks RAM for the current score.', '游戏向内存读取当前比分。')],
      ['ram','cpu','memory',true,pair('The score returns to the CPU.', '比分数据传回 CPU。')],
      ['cpu','gpu','gpu',false,pair('The CPU sends drawing commands for the new digits.', 'CPU 发出绘制比分数字的指令。')],
      ['gpu','screen','screen',false,pair('The new score appears on the display.', '新比分出现在屏幕上。')]
    ]
  };
  const boardText = {
    intro:pair('A button press is ready to travel.','按键信号准备出发。'),
    closeTitle:pair('Signal paths','信号通道'),
    close:pair('A bus carries data or other signals between parts.','总线在部件之间传送数据或其他信号。'),
    jump:pair('The GPU drew the jump. The robot collected a star.','GPU 画出了跳跃画面。机器人拿到一颗星。'),
    load:pair('The robot returned to its saved position.','机器人回到了存档里的位置。'),
    score:pair('The screen shows one star, the score read from RAM.','屏幕显示一颗星。这是从内存读出的分数。'),
    scoreEmpty:pair('The screen shows zero stars, the score read from RAM.','屏幕显示零颗星。这是从内存读出的分数。')
  };
  const board = { part:null, token:0, visited:new Set(), live:null, stars:0, text:boardText.intro };
  const node = part => $('[data-part="' + part + '"]');
  function renderBoard() {
    const detail = parts[board.part] || [boardText.closeTitle, boardText.close];
    write('part-title',detail[0]);
    write('part-text',detail[1]);
    write('board-status',board.text);
    $('#part-art').dataset.part = board.part || '';
    $$('.board-node').forEach(button => {
      const part = button.dataset.part;
      pressed(button,part === board.part);
      button.classList.toggle('is-visited',board.visited.has(part));
      button.classList.toggle('is-live',board.live === part);
    });
    listen.board = [board.text, ...detail];
  }
  function travel(trace, reverse, token) {
    const signal = $('#signal');
    if (reducedMotion.matches) return true;
    const pathLength = trace.getTotalLength();
    const { width, height } = trace.ownerSVGElement.getBoundingClientRect();
    return new Promise(resolve => {
      const start = performance.now();
      signal.hidden = false;
      function frame(now) {
        if (token !== board.token) return resolve(false);
        if (reducedMotion.matches) return resolve(true);
        const fraction = Math.min(1, (now - start) / 325);
        const eased = fraction * fraction * (3 - 2 * fraction);
        const point = trace.getPointAtLength(pathLength * (reverse ? 1 - eased : eased));
        signal.style.transform = 'translate3d(' + (point.x * width / 100) + 'px,' +
          (point.y * height / 100) + 'px,0) translate(-50%,-50%)';
        if (fraction === 1) return resolve(true);
        requestAnimationFrame(frame);
      }
      frame(start);
    });
  }
  async function playRoute(route, announce = false) {
    const token = ++board.token;
    const scene = $('#arcade-scene');
    board.visited.clear();
    scene.dataset.event = 'ready';
    $('#signal').hidden = true;
    node('screen').classList.remove('jumped','jump-animate');
    $$('.track').forEach(track => track.classList.remove('active'));
    for (const [from, to, traceId, reverse, text] of routes[route]) {
      board.live = from;
      board.visited.add(from);
      board.text = text;
      renderBoard();
      const trace = $('#trace-' + traceId);
      trace.classList.add('active');
      if (!await travel(trace, reverse, token) || token !== board.token) return;
      board.visited.add(to);
    }
    $('#signal').hidden = true;
    board.live = 'screen';
    scene.dataset.event = route;
    if (route === 'jump') node('screen').classList.add('jumped','jump-animate');
    if (route === 'jump') board.stars = 1;
    if (route === 'load') board.stars = 0;
    $('#arcade-score').textContent = '★ ' + board.stars;
    board.text = route === 'score' && board.stars === 0 ? boardText.scoreEmpty : boardText[route];
    renderBoard();
    if (announce) write('board-live',board.text);
  }

  // Three-bit opcode plus five-bit memory address or immediate value.
  const operations = [
    ['LOAD', pair('Read a memory value into A.', '把指定地址的数据读入 A。')],
    ['ADD', pair('Add a memory value to A.', '把指定地址的数据加到 A 上。')],
    ['STORE', pair('Copy A into memory.', '把 A 的值写入内存。')],
    ['SHOW', pair('Send A to the screen.', '把 A 的值送到屏幕上。')],
    ['SUB', pair('Subtract a memory value from A.', '从 A 中减去指定地址的数据。')],
    ['JNZ', pair('Jump if A is nonzero.', '如果 A 不为零，就跳转。')],
    ['SET', pair('Copy the number in this instruction into A.', '把指令中自带的数字写入 A。')],
    ['HALT', pair('Stop the program.', '停止程序。')]
  ];
  const programs = [
    {
      name:pair('Add two scores', '两队比分相加'),
      source:pair('LOAD, ADD, and STORE get, add, and save the numbers. SHOW displays the total.',
        'LOAD 读取数据，ADD 相加，STORE 保存结果。SHOW 把总分送到屏幕。'), code:pair('total = left + right','总分 = 左队分数 + 右队分数'),
      data:{ 24:6, 25:7, 26:0 },
      program:[[0,24],[1,25],[2,26],[3,0],[7,0]]
    },
    {
      name:pair('Countdown', '倒计时'),
      source:pair('Show each number from 3 down to 0.', '从 3 开始往下数，一直显示到 0。'), code:pair('show(3 … 0)','显示（3 到 0）'),
      data:{ 24:1 },
      program:[[6,3],[3,0],[4,24],[5,1],[3,0],[7,0]]
    },
    {
      name:pair('Loop · earn three stars', '循环 · 收集三颗星'),
      source:pair('Add two points on each of three turns.', '一共三回合，每回合加 2 分。'), code:pair('repeat 3 times: total += 2','重复三次：总分加 2'),
      data:{ 24:3, 25:2, 26:1, 27:0 },
      program:[[0,27],[1,25],[2,27],[0,24],[4,26],[2,24],[5,0],[0,27],[3,0],[7,0]]
    }
  ];
  const cpuUI = {
    steps:[pair('Fetch', '取指'),pair('Decode', '译码'),pair('Execute', '执行')],
    ready:pair('Ready to fetch the first instruction.','准备读取第一条指令。'),
    halted:pair('HALT stopped the program. The display keeps its last result.','HALT 停止程序。记分牌保留最后的结果。'),
    labels:[pair('A · working value', 'A · 当前数值'),pair('PC · next address', 'PC · 下一地址'),pair('IR · instruction register', 'IR · 指令寄存器')],
    words:[pair('Address','地址'),pair('Bits','二进制位'),pair('Meaning','含义')],
    caption:pair('Shared memory · eight bits per row', '共享内存 · 每个地址存 8 位'),
    compiled:pair('The programmer’s code','程序员写的代码'),
    data:pair('Data','数据'),
    actions:[pair('Fetch instruction', '取出指令'),pair('Decode instruction', '读懂指令'),pair('Execute action', '执行操作')],
    whole:pair('Next instruction','下一条指令'), finish:pair('Finish instruction','执行完这条指令'),
    stageLabel:pair('Instruction stages','指令执行阶段'),
    show:pair('Run to display','运行到显示'),
    score:pair('Home 6 · Away 7','主队 6 分 · 客队 7 分'),
    blank:pair('Waiting','等待中'),
    firstFetch:pair('The CPU found its first instruction in memory.', 'CPU 在内存里找到了第一条指令。')
  };
  const bits = (n, width) => n.toString(2).padStart(width, '0');
  const bin = n => bits(n >> 5,3) + ' ' + bits(n & 31,5);
  const emptyCpu = program => ({
    program, pc:0, ir:null, where:null, a:0, out:[], stage:0, ranInstruction:false, halted:false,
    memory:{
      ...program.data,
      ...Object.fromEntries(program.program.map(([op,arg],address) => [address, (op << 5) | arg]))
    },
    text:cpuUI.ready
  });
  let cpu = emptyCpu(programs[0]);
  let cpuControlLanguage;
  function cpuStep(state) {
    if (state.stage === 0) {
      const address = state.pc;
      state.where = address;
      state.ir = state.memory[address];
      state.pc++;
      state.stage = 1;
      if (address === 0 && !state.ranInstruction) return cpuUI.firstFetch;
      return pair('The CPU fetched the instruction at address ' + address + '.',
        'CPU 从地址 ' + address + ' 取出了指令。');
    }
    const op = state.ir >> 5;
    const arg = state.ir & 31;
    if (state.stage === 1) {
      state.stage = 2;
      return operations[op][1];
    }
    state.stage = 0;
    state.ranInstruction = true;
    switch (op) {
      case 0:
        state.a = state.memory[arg];
        return pair('A now holds ' + state.a + '.', 'A 现在的值是 ' + state.a + '。');
      case 1:
        state.a = (state.a + state.memory[arg]) & 255;
        return pair('Added the value at address ' + arg + '. A is now ' + state.a + '.',
          '加上地址 ' + arg + ' 里的数。A 现在等于 ' + state.a + '。');
      case 2:
        state.memory[arg] = state.a;
        return pair('Stored ' + state.a + ' at address ' + arg + '.', '把 ' + state.a + ' 写入地址 ' + arg + '。');
      case 3:
        state.out.push(state.a);
        return pair('Sent ' + state.a + ' to the screen.', '屏幕显示 ' + state.a + '。');
      case 4:
        state.a = (state.a - state.memory[arg]) & 255;
        return pair('Subtracted the value at address ' + arg + '. A is now ' + state.a + '.',
          '减去地址 ' + arg + ' 里的数。A 现在等于 ' + state.a + '。');
      case 5:
        if (state.a === 0) return pair('A is zero. Keep going in order.', 'A 等于零。继续按顺序执行。');
        state.pc = arg;
        return pair('A is nonzero. The next fetch jumps to address ' + arg + '.',
          'A 不为零。下一次到地址 ' + arg + ' 取指。');
      case 6:
        state.a = arg;
        return pair('Copied ' + arg + ' straight into A.', '把指令中的 ' + arg + ' 直接写入 A。');
      case 7:
        state.halted = true;
        return cpuUI.halted;
    }
  }
  const cpuOutput = state => {
    const numbers = state.out.join(' · ');
    return numbers ? pair(numbers,numbers) : cpuUI.blank;
  };
  function memoryLine(address,value) {
    const op = value >> 5;
    const data = +address >= 24;
    const assembly = operations[op][0] + (op === 7 || op === 3 ? '' : ' ' + (value & 31));
    const word = data ? bits(value,8) : bin(value);
    return [pair(address,address), pair(word,word), data
      ? pair(cpuUI.data.en + ' · ' + value, cpuUI.data.zh + ' · ' + value)
      : pair(assembly,assembly)];
  }
  function renderCpu() {
    if (cpuControlLanguage !== Lab.lang) {
      cpuControlLanguage = Lab.lang;
      $('#cpu-program').innerHTML = programs.map((program,i) =>
        '<option value="' + i + '">' + tracked(program.name) + '</option>').join('');
    }
    $('#cpu-program').value = programs.indexOf(cpu.program);
    write('cpu-preview',cpu.program === programs[0] ? cpuUI.score : cpu.program.name);
    write('cpu-output',cpuOutput(cpu));
    const lastStage = cpu.ir === null ? -1 : (cpu.stage + 2) % 3;
    $('#cpu-stages').setAttribute('aria-label',tracked(cpuUI.stageLabel));
    $('#cpu-stages').innerHTML = cpuUI.steps.map((name,i) => '<li' +
      (i === lastStage ? ' aria-current="step"' : '') + '>' + tracked(name) + '</li>').join('');
    const values = [cpu.a,cpu.pc,cpu.ir === null ? '—' : bin(cpu.ir)];
    $('#cpu-registers').innerHTML = cpuUI.labels.map((label,i) => '<div><span>' + tracked(label) +
      '</span><b>' + tracked(pair(values[i],values[i])) + '</b></div>').join('');
    write('cpu-instruction',cpu.stage === 0 ? cpuUI.whole : cpuUI.finish);
    write('cpu-step',cpuUI.actions[cpu.stage]);
    write('cpu-status',cpu.text);
    ['cpu-step','cpu-instruction','cpu-show'].forEach(id => {
      $('#' + id).setAttribute('aria-disabled',String(cpu.halted));
    });
    $('#cpu-source').innerHTML = '<b>' + tracked(cpuUI.compiled) + '</b> · <code>' +
      tracked(cpu.program.code) + '</code><br>' + tracked(cpu.program.source);
    const headings = cpuUI.words.map(word => '<th scope="col">' + tracked(word) + '</th>').join('');
    const tableRows = Object.entries(cpu.memory).map(([address,value]) => {
      const rowClass = +address === cpu.where ? ' class="is-live" aria-current="true"' :
        +address >= 24 ? ' class="is-data"' : '';
      const [location,word,meaning] = memoryLine(address,value).map(tracked);
      return '<tr' + rowClass + '><th scope="row">' + location + '</th><td><code>' +
        word + '</code></td><td>' + meaning + '</td></tr>';
    });
    $('#cpu-table').innerHTML = '<table><caption>' + tracked(cpuUI.caption) + '</caption><thead><tr>' +
      headings + '</tr></thead><tbody>' + tableRows.join('') + '</tbody></table>';
    listen.cpu = [cpu.program.name,cpu.text,cpuOutput(cpu)];
  }
  function advanceCpu(mode, announce = false) {
    if (cpu.halted) return;
    const initialOutput = cpu.out.length;
    do {
      cpu.text = cpuStep(cpu);
    } while (!cpu.halted && ((mode === 'instruction' && cpu.stage !== 0) ||
      (mode === 'screen' && cpu.out.length === initialOutput)));
    renderCpu();
    const changed = cpu.out.length !== initialOutput;
    if (announce) write('cpu-live',changed ? join(cpu.text,cpuOutput(cpu)) : cpu.text);
    if (changed && !reducedMotion.matches) $('#cpu-output').animate(
      [{ opacity:.65, transform:'scale(.94)' },{ opacity:1, transform:'scale(1)' }],
      { duration:270,easing:'ease-out' }
    );
  }

  // Example latencies, in nanoseconds, from the linked Google SRE table.
  const cycleNs = .25;
  const waits = [
    {
      label:pair('Register','寄存器'), ns:cycleNs, actual:pair('0.25 ns','0.25 纳秒'),
      detail:pair('A working value can already be inside the CPU. This model gives it one tick.','正在用的数可以已经在 CPU 里。模型把它的等待时间设为一拍。')
    },
    {
      label:pair('L1 cache','一级缓存'), ns:1, actual:pair('1 ns','1 纳秒'),
      detail:pair('A nearby copy in the cache can save a trip to RAM.','缓存里的近处副本能让 CPU 少去一次内存。')
    },
    {
      label:pair('RAM','内存'), ns:100, actual:pair('100 ns','100 纳秒'),
      detail:pair('A RAM read takes about 400 ticks in this example.','这个例子里，读取内存约需 400 拍。')
    },
    {
      label:pair('SSD','固态硬盘'), ns:20000, actual:pair('20 μs','20 微秒'),
      detail:pair('This example reads a 4-kilobyte block from the SSD.','这里的例子是从固态硬盘读一块 4 千字节的数据。')
    },
    {
      label:pair('Network round trip','网络往返'), ns:150000000, actual:pair('150 ms','150 毫秒'),
      detail:pair('A message travels between continents and a reply comes back. On the stretched scale, that’s about 19 years.','消息跨越大洲，还要等回复回来。把比例拉长后，这一趟约需 19 年。')
    }
  ];
  const waitSeconds = wait => wait.ns / cycleNs;
  function waitLabel(seconds) {
    if (seconds < 60) return pair(seconds === 1 ? '1 second' : seconds + ' seconds', seconds + ' 秒');
    if (seconds < 3600) return pair(Math.floor(seconds / 60) + ' min ' + (seconds % 60) + ' sec',
      Math.floor(seconds / 60) + ' 分 ' + (seconds % 60) + ' 秒');
    if (seconds < 86400) return pair(Math.floor(seconds / 3600) + ' hr ' + Math.floor(seconds % 3600 / 60) + ' min',
      Math.floor(seconds / 3600) + ' 小时 ' + Math.floor(seconds % 3600 / 60) + ' 分');
    const years = (seconds / (365.25 * 86400)).toFixed(1);
    return pair('About ' + years + ' years', '约 ' + years + ' 年');
  }
  let memorySource = 2;
  let stretched = true;
  const memoryText = {
    labels:pair('Compare waiting times','对比等待时间'),
    stretch:pair('Stretch each tick to 1 second','把一拍拉长到 1 秒')
  };
  function renderMemory() {
    const map = $('#memory-map');
    map.setAttribute('aria-label',tracked(memoryText.labels));
    if (!map.children.length) {
      map.innerHTML = waits.map((_,index) =>
        '<button type="button" class="memory-row" data-source-index="' + index + '">' +
        '<strong></strong><span class="memory-bar" aria-hidden="true"><i></i></span>' +
        '<span class="memory-time"></span></button>').join('');
    }
    Array.from(map.children).forEach((row,index) => {
      const wait = waits[index];
      const seconds = waitSeconds(wait);
      row.style.setProperty('--distance', (100 * Math.log10(seconds) / 9) + '%');
      $('strong',row).textContent = tracked(wait.label);
      $('.memory-time',row).textContent = tracked(stretched ? waitLabel(seconds) : wait.actual);
      pressed(row,index === memorySource);
    });
    pressed($('#memory-scale'),stretched);
    write('memory-status',waits[memorySource].detail);
    listen.memory = [waits[memorySource].label,stretched ? waitLabel(waitSeconds(waits[memorySource])) :
      waits[memorySource].actual,waits[memorySource].detail];
  }

  const workModes = {
    laundry:{
      heading:pair('Three loads of laundry','三篮衣服'),
      intro:pair('Watch loads A, B, and C share the wash, dry, and fold stages.','看 A、B、C 三篮衣服怎样轮流洗、烘、叠。'),
      finish:[9,5],
      names:[pair('One load at a time','一篮一篮来'),pair('Overlapping stages','工序接力')],
      stations:[pair('Wash','洗衣'),pair('Dry','烘干'),pair('Fold','叠衣')],
      running:pair('Each stage takes one tick. Each letter tracks a basket.','每道工序用一拍。一个字母代表一篮衣服。'),
      result:pair('All three loads are done. Overlapping stages took 5 ticks. One load at a time took 9.','三篮都做完了。工序接力用 5 拍。一篮篮做用 9 拍。')
    },
    kitchen:{
      heading:pair('Three scallion pancakes','三份葱油饼'),
      intro:pair('Follow pancakes A, B, and C from prep to plate.','跟着 A、B、C 三份葱油饼，从备料看到装盘。'),
      finish:[9,6],
      names:[pair('One cook','一位厨师'),pair('Two cooks','两位厨师')],
      stations:[pair('Prep','备料'),pair('Cook','加热'),pair('Plate','装盘')],
      running:pair('Each cook needs three ticks for one pancake.','每位厨师做一份葱油饼要三拍。'),
      result:pair('All three pancakes are ready. Two cooks took 6 ticks. One cook took 9.','三份都做好了。两位厨师用 6 拍。一位厨师用 9 拍。')
    }
  };
  const workText = {
    ready:pair('Ready','待命'),
    cooks:[pair('Cook 1','厨师一'),pair('Cook 2','厨师二')],
    kitchen:pair('Try two cooks','试试两位厨师'),
    laundry:pair('Back to laundry','回到洗衣房')
  };
  const work = { mode:'laundry',tick:0 };
  const tones = ['#78ddc0','#ffd38f','#c4b4ff'];
  const timeAndDone = (time, done) => pair(tickText(time).en + ' · ' + done + ' of 3 done', time + ' 拍 · 已完成 ' + done + ' / 3');
  const jobName = job => pair('ABC'[job], 'ABC'[job]);
  const withLabel = (label, text) => pair(label.en + ' · ' + text.en, label.zh + ' · ' + text.zh);
  function stationTile(station, active, icon) {
    const label = active ? active.label : workText.ready;
    tracked(withLabel(station,label));
    return '<div class="work-station"' + (active ? ' style="--job-tone:' + tones[active.job] + '"' : '') +
      '><i aria-hidden="true">' + icon + '</i><span>' + tracked(station) + '</span><b>' + tracked(label) + '</b></div>';
  }
  function workLane(key, tick, index) {
    const mode = workModes[key];
    const time = Math.min(tick, mode.finish[index]);
    const jobs = [0,1,2].map(job => {
      const start = !index ? 3 * job : key === 'laundry' ? job : 3 * Math.floor(job / 2);
      return { job, age:time - start };
    });
    const done = jobs.filter(job => job.age >= 3).length;
    const active = jobs.filter(job => job.age > 0 && job.age <= 3);
    const stations = key === 'laundry' ? mode.stations.map((station,i) => {
      const item = active.find(({ age }) => age === i + 1);
      return stationTile(station, item && { job:item.job, label:jobName(item.job) }, ['◉','≋','▤'][i]);
    }) : workText.cooks.slice(0,index + 1).map((station,i) => {
      const item = active.find(({ job }) => job % (index + 1) === i);
      return stationTile(station, item && { job:item.job, label:withLabel(jobName(item.job), mode.stations[item.age - 1]) }, '◈');
    });
    const progress = timeAndDone(time,done);
    const html = '<article class="work-lane"><h3>' + tracked(mode.names[index]) +
      '</h3><div class="work-stations">' + stations.join('') + '</div><p>' +
      tracked(progress) + (done === 3 ? ' <span aria-hidden="true">★</span>' : '') + '</p></article>';
    return { html, progress:withLabel(mode.names[index],progress) };
  }
  const join = (first, second) => pair(first.en + ' ' + second.en, first.zh + second.zh);
  function renderWork(announce = false) {
    const mode = workModes[work.mode];
    write('work-heading',mode.heading);
    write('work-intro',mode.intro);
    const lanes = [0,1].map(i => workLane(work.mode,work.tick,i));
    $('#work-races').innerHTML = lanes.map(lane => lane.html).join('');
    const finished = work.tick === 9;
    const status = finished ? mode.result : mode.running;
    write('work-status',status);
    if (announce) write('work-live',finished ? status : join(lanes[0].progress,lanes[1].progress));
    write('work-mode',work.mode === 'laundry' ? workText.kitchen : workText.laundry);
    $('#work-step').setAttribute('aria-disabled',String(finished));
    $('#work-finish').setAttribute('aria-disabled',String(finished));
    setRange('work',work.tick,9);
    listen.work = [mode.intro,...lanes.map(lane => lane.progress),status];
  }
  function advanceWork(tick, announce) {
    work.tick = Math.min(tick,9);
    renderWork(announce);
  }

  const pixels = [
    'SaaSAaas',
    'asabbaaa',
    'aabbcbaa',
    'aAbbcbaa',
    'aMAbbaaS',
    'LMMLALMa',
    'gLMLMLLM',
    'ggLLgLgg'
  ].join('');
  const palette = { a:'#263c6e', A:'#3d5486', b:'#ffe0a3', c:'#f8c27f', s:'#8889c8',
    S:'#cbd3fc', M:'#5266a6', L:'#83aeac', g:'#3c827d' };
  const paint = { tick:0,chain:false };
  const paintText = {
    race:pair('Both teams paint the same moon. Watch the squares fill in batches.','两组画同一轮月亮。看方格怎样一批批亮起来。'),
    line:pair('Each square waits for the one before it. Watch the squares fill one by one.','每一格都等前一格画完。看方格怎样一个个亮起来。'),
    fast:pair('The GPU team finished in 8 beats. The CPU team took 16.','GPU 组用 8 拍画完。CPU 组用了 16 拍。'),
    slow:pair('The CPU team finished in 64 beats. The GPU team took 128.','CPU 组用 64 拍画完。GPU 组用了 128 拍。'),
    batch:pair('Paint 4 beats','画 4 拍'), longBatch:pair('Paint 32 beats','画 32 拍')
  };
  function paintCount(n,t) {
    return pair(n + ' of 64 pixels · ' + (t === 1 ? '1 beat' : t + ' beats'), n + ' / 64 格 · ' + t + ' 拍');
  }
  const paintAmount = (team,tick,chain) => Math.min(64, team === 'cpu'
    ? tick * (chain ? 1 : 4) : Math.floor(tick / 2) * (chain ? 1 : 16));
  const paintStride = chain => chain ? 32 : 4;
  const paintTeams = { cpu:pair('CPU','CPU'), gpu:pair('GPU','GPU') };
  function renderPaint(announce = false) {
    write('paint-prompt',paint.chain ? paintText.line : paintText.race);
    const cpuDone = paint.chain ? 64 : 16;
    const gpuDone = paint.chain ? 128 : 8;
    const end = Math.max(cpuDone,gpuDone);
    const finished = paint.tick === end;
    const progress = [['cpu',cpuDone],['gpu',gpuDone]].map(([team,finish]) => {
      const time = Math.min(paint.tick,finish);
      const painted = paintAmount(team,time,paint.chain);
      const grid = $('#' + team + '-pixels');
      grid.classList.toggle('complete',time === finish);
      Array.from(grid.children).forEach((cell,i) => cell.classList.toggle('done',i < painted));
      const count = paintCount(painted,time);
      write(team + '-paint-count',count);
      return withLabel(paintTeams[team],count);
    });
    const text = finished ? (paint.chain ? paintText.slow : paintText.fast) :
      (paint.chain ? paintText.line : paintText.race);
    write('paint-status',text);
    if (announce) write('paint-live',finished ? text : join(progress[0],progress[1]));
    write('paint-step',paint.chain ? paintText.longBatch : paintText.batch);
    pressed($('#paint-mode'),paint.chain);
    $('#paint-step').setAttribute('aria-disabled',String(finished));
    setRange('paint',paint.tick,end);
    listen.paint = [...progress,text];
  }
  function advancePaint(tick, announce) {
    paint.tick = Math.min(paint.chain ? 128 : 16,tick);
    renderPaint(announce);
  }

  const quiz = [
    {
      q:pair('Where does the toy CPU find both program instructions and data?', '迷你 CPU 在哪里找到程序指令和数据？'),
      options:[pair('In the same working memory','同一块内存里'),pair('Only on the display','只在屏幕上'),pair('Only in the controller','只在手柄里')],
      answer:0, explain:pair('This is the von Neumann model. Instructions and data share working memory.', '这是冯·诺依曼模型的特点：指令和数据共用一块内存。')
    },
    {
      q:pair('What does the toy CPU do right after fetching an instruction?', '迷你 CPU 取出指令后，接下来做什么？'),
      options:[pair('Decodes the instruction bits','对指令的二进制位译码'),pair('Clears the SSD','清空固态硬盘'),pair('Displays the instruction address','显示指令地址')],
      answer:0, explain:pair('Decoding identifies the action and any value or address it needs.', '译码就是弄清要做什么，以及要用哪个数值或地址。')
    },
    {
      q:pair('A jump changes the program counter. What changes next?', '跳转改变了程序计数器的值。接下来哪里会变？'),
      options:[pair('The address used to fetch the next instruction','下一次取指用的地址'),pair('The controller’s button layout','手柄的按键布局'),pair('The CPU’s clock speed','CPU 的时钟频率')],
      answer:0, explain:pair('The program counter points to the next instruction to fetch.', '程序计数器指向下一条要取的指令。')
    },
    {
      q:pair('The CPU needs the same data again. Which copy is usually faster to read?', 'CPU 又要读同一份数据。通常从哪里读更快？'),
      options:[pair('A copy in L1 cache','一级缓存中的副本'),pair('A copy on the SSD','固态硬盘中的副本'),pair('A copy in RAM','内存中的副本')],
      answer:0, explain:pair('L1 cache is small and close to the CPU’s working circuits.', '一级缓存容量小，离 CPU 的运算电路很近。')
    },
    {
      q:pair('Why did three laundry loads finish sooner with a pipeline?', '为什么用流水线，三篮衣服能更快做完？'),
      options:[pair('Different loads used different stages at the same time','不同篮子能同时占用不同工序'),pair('The first load skipped folding','第一篮跳过了叠衣服'),pair('Every stage took zero time','每道工序都变成了零拍')],
      answer:0, explain:pair('Each load still took three ticks. Overlap let more loads finish sooner.', '每篮还是要花三拍。工序重叠让整批更快做完。')
    },
    {
      q:pair('What kitchen setup is most like having two CPU cores?', '哪个厨房安排最像两个 CPU 核心？'),
      options:[pair('Two cooks can each follow a recipe','两位厨师能各自按食谱做菜'),pair('One cook buys a larger fridge','一位厨师买了更大的冰箱'),pair('One cook works with a faster timer','一位厨师换了更快的计时器')],
      answer:0, explain:pair('Each core can run instructions. Independent jobs can run on separate cores.', '每个核心都能执行指令。互不依赖的任务可以交给不同核心。')
    },
    {
      q:pair('Which task best fits a GPU’s many parallel workers?', '哪项任务最适合交给 GPU 的大量并行单元？'),
      options:[pair('Color many pixels that can be worked on independently','给许多互不依赖的像素上色'),pair('Wait for one button press','等待一次按键'),pair('Calculate a chain where every step needs the previous answer','做一串必须逐步等待前一步答案的计算')],
      answer:0, explain:pair('Independent pixel jobs can run together. Many AI calculations also have this pattern.', '互不依赖的像素可以同时处理。AI 也有很多这样的计算。')
    },
    {
      q:pair('What does a compiler produce in the scoreboard example?', '在记分牌例子中，编译器生成了什么？'),
      options:[pair('Machine instructions the CPU can execute','CPU 能执行的机器指令'),pair('A new physical register','一个新的实体寄存器'),pair('A picture of the code','一张代码图片')],
      answer:0, explain:pair('One source line can translate into several instructions, like loading, adding, and storing.', '一行源代码可以翻译成多条指令，例如读取、相加和写入。')
    },
    {
      q:pair('Which route could use hardware and software to display a jump?', '哪条路线能让软硬件配合，显示一次跳跃？'),
      options:[pair('Controller input → game on CPU → graphics → screen','手柄输入 → CPU 运行游戏 → 生成画面 → 屏幕'),pair('Screen input → unplugged SSD → controller','屏幕输入 → 拔掉的固态硬盘 → 手柄'),pair('SSD storage → keyboard only','固态硬盘 → 只发给键盘')],
      answer:0, explain:pair('The game uses input data to update its scene. The screen shows the resulting picture.', '游戏根据输入更新场景，屏幕显示生成的画面。')
    }
  ];
  const photos = {
    motherboard:[
      pair('The CPU hides under the cooler','CPU 就在散热器下面'),
      pair('Look under the copper block. The long green memory stick sits just above the fan.',
        'CPU 藏在铜色散热器下面。风扇正上方有一条细长的绿色内存条。')
    ],
    graphics:[
      pair('The GPU is the big square','大方块里就是 GPU'),
      pair('Look for the silver square in the middle. The cooler has been removed.',
        '看图中央的银色方块。这张显卡的散热器已经拆下来了。')
    ]
  };
  const videoText = {
    label:pair('Code.org video in English','Code.org 英语短片'),
    error:pair('The video could not play here. Try one of the links below.', '这里暂时播不了。试试下面的视频链接。')
  };
  const lessonChrome = {
    voice:pair('Read-aloud voice','朗读声音'),
    theme:pair('Switch light or dark theme','切换浅色或深色主题'),
    footer:pair('Computer science enrichment · computer systems','信息科技课外拓展 · 计算机系统')
  };
  const quizText = {
    right:pair('★ That fits!', '★ 答对了！'),
    hint:pair('Here’s the answer.', '来看看答案。'),
    next:pair('Next question ▶','下一题 ▶'),
    again:pair('Play again ↺','再来一轮 ↺')
  };
  const questionNumber = (n,total) => pair('Question ' + n + ' of ' + total,'第 ' + n + ' 题 / 共 ' + total + ' 题');
  const quizResult = (score,total) => pair('🎉 Finished! You got ' + score + ' of ' + total + ' right.',
    '🎉 完成！你答对了 ' + score + ' / ' + total + ' 题。');
  function wireQuiz() {
    const host = $('#arch-quiz');
    Lab.quiz(host,quiz,{ count:quiz.length });
    const question = $('.qtext',host);
    const feedback = $('.feedback',host);
    const next = $('.qnext',host);
    question.tabIndex = -1;
    question.setAttribute('role','heading');
    question.setAttribute('aria-level','3');
    feedback.setAttribute('role','status');
    let picked = null;
    function localizeFeedback() {
      if (picked === null) return;
      feedback.textContent = picked ? L(quizText.right) : L(quizText.hint) + ' ' + $('.opt.right',host).textContent;
      if ($('.opts .opt',host)) {
        next.textContent = L(quizText.next);
        next.setAttribute('aria-describedby','arch-quiz-explain');
      }
    }
    $('.explain',host).id = 'arch-quiz-explain';
    function localizeQuiz() {
      $('[data-noread]',question)?.removeAttribute('data-noread');
      if ($('.opts .opt',host)) localizeFeedback();
    }
    host.addEventListener('click', event => {
      const option = event.target.closest('.opt');
      if (option && picked === null) {
        picked = option.classList.contains('right');
        localizeFeedback();
        focus('#arch-quiz .qnext');
      }
      if (event.target.closest('.qnext') === next) {
        picked = null;
        next.removeAttribute('aria-describedby');
        localizeQuiz();
        focus('#arch-quiz .qtext');
      }
    });
    Lab.onLang(localizeQuiz);
  }
  function registerReading() {
    // Include both languages and every state reachable by stepping or scrubbing.
    const texts = [
      ...Object.values(parts).flat(),...Object.values(boardText),...Object.values(routes).flat().map(step => step[4]),
      ...operations.map(op => op[1]),...Object.values(photos).flat(),
      ...Object.values(videoText),...Object.values(lessonChrome),
      ...Object.values(cpuUI).flat(),...programs.flatMap(p => [p.name,p.source,p.code]),
      ...Object.values(memoryText),...waits.flatMap(w => [w.label,w.actual,w.detail,waitLabel(waitSeconds(w))]),
      ...Object.values(workText).flat(),...Object.values(paintText),...Object.values(quizText),
      ...counts(quiz.length).map(i => questionNumber(i + 1,quiz.length)),
      ...counts(quiz.length + 1).map(score => quizResult(score,quiz.length)),
      ...Object.values(workModes).flatMap(m => [m.heading,m.intro,...m.names,...m.stations,m.running,m.result])
    ];
    programs.forEach(program => {
      const test = emptyCpu(program);
      do {
        const status = cpuStep(test);
        const screen = cpuOutput(test);
        texts.push(status,screen,join(status,screen));
        texts.push(...[test.a,test.pc].map(n => pair(n,n)));
        if (test.ir !== null) texts.push(pair(bin(test.ir),bin(test.ir)));
        texts.push(...Object.entries(test.memory).flatMap(([address,value]) => memoryLine(address,value)));
      } while (!test.halted);
    });
    [false,true].forEach(chain => {
      const ends = chain ? [64,128] : [16,8];
      const max = Math.max(...ends);
      counts(max + 1).forEach(tick => {
        const progress = ['cpu','gpu'].map((team,i) => {
          const time = Math.min(ends[i],tick);
          const count = paintCount(paintAmount(team,time,chain),time);
          texts.push(count);
          return withLabel(paintTeams[team],count);
        });
        texts.push(...progress,join(progress[0],progress[1]));
      });
    });
    Object.keys(workModes).forEach(key => counts(10).forEach(tick => {
      const progress = [0,1].map(i => workLane(key,tick,i).progress);
      texts.push(...progress,join(progress[0],progress[1]));
    }));
    [9,16,128].forEach(max => counts(max + 1).forEach(tick => {
      const time = tick + ' / ' + max;
      texts.push(pair(time,time),pair('Tick ' + tick + ' of ' + max,'第 ' + tick + ' 拍，共 ' + max + ' 拍'));
    }));
    const staticRows = $$('main [data-zh]').filter(el => !el.closest('[data-noread]')).map(staticText);
    const quizTexts = quiz.flatMap(q => [q.q,...q.options,q.explain,join(quizText.hint,q.options[q.answer])]);
    const allTexts = new Map([...texts,...staticRows].map(t => [JSON.stringify(t),t]));
    Lab.readAll(() => readingRows([...allTexts.values(),...rows.values()]));
    if (Lab.collectAll) Lab.registerPool(() => readingRows(quizTexts));
  }

  Lab.ready(() => {
    ['cpu','gpu'].forEach(team => {
      $('#' + team + '-pixels').innerHTML = [...pixels].map((pixel,i) =>
        '<i style="--pixel:' + palette[pixel] + ';--delay:' + (i % 8) * 10 + 'ms"></i>').join('');
    });
    registerReading();
    wireQuiz();
    const viewer = $('#photo-viewer');
    let photo = null;
    let photoTrigger;
    function renderPhoto() {
      if (!photo) return;
      write('photo-title', photos[photo][0]);
      write('photo-answer', photos[photo][1]);
    }
    $$('[data-photo]').forEach(button => button.onclick = () => {
      photoTrigger = button;
      photo = button.dataset.photo;
      viewer.dataset.photo = photo;
      $('#photo-full').src = $('img',button).src;
      renderPhoto();
      viewer.showModal();
    });
    $('#photo-close').onclick = () => viewer.close();
    viewer.addEventListener('close', () => photoTrigger?.focus({ preventScroll:true }));
    const video = $('#lesson-video');
    $('#arch-video').addEventListener('toggle', () => {
      if (!$('#arch-video').open) {
        video.pause();
      } else if (!video.getAttribute('src')) {
        video.setAttribute('src',video.dataset.source);
      }
    });
    video.addEventListener('error', () => {
      $('#video-status').hidden = false;
      write('video-status', videoText.error);
    });
    $$('.board-node').forEach(button => button.onclick = () => {
      board.part = button.dataset.part;
      renderBoard();
    });
    $$('[data-route]').forEach(button => button.onclick = () => {
      touch('board');
      playRoute(button.dataset.route,true);
    });

    [['cpu-step','stage'],['cpu-instruction','instruction'],['cpu-show','screen']].forEach(([id,mode]) => {
      $('#' + id).onclick = () => {
        touch('cpu');
        advanceCpu(mode,true);
      };
    });
    function resetCpu(program) {
      touch('cpu');
      cpu = emptyCpu(program);
      renderCpu();
      write('cpu-live',cpu.text);
    }
    $('#cpu-reset').onclick = () => resetCpu(cpu.program);
    $('#cpu-program').onchange = event => resetCpu(programs[event.target.value]);

    $('#memory-map').onclick = event => {
      const row = event.target.closest('[data-source-index]');
      if (!row) return;
      memorySource = Number(row.dataset.sourceIndex);
      renderMemory();
    };
    $('#memory-scale').onclick = () => {
      stretched = !stretched;
      renderMemory();
    };

    function setWork(tick) {
      touch('work');
      advanceWork(tick,true);
    }
    $('#work-timeline').oninput = event => setWork(+event.target.value);
    $('#work-step').onclick = () => setWork(work.tick + 1);
    $('#work-finish').onclick = () => setWork(9);
    $('#work-reset').onclick = () => setWork(0);
    $('#work-mode').onclick = () => {
      work.mode = work.mode === 'laundry' ? 'kitchen' : 'laundry';
      setWork(1);
    };

    function setPaint(tick) {
      touch('paint');
      advancePaint(tick,true);
    }
    $('#paint-timeline').oninput = event => setPaint(+event.target.value);
    $('#paint-step').onclick = () => setPaint(paint.tick + paintStride(paint.chain));
    $('#paint-reset').onclick = () => setPaint(0);
    $('#paint-mode').onclick = () => {
      paint.chain = !paint.chain;
      setPaint(paintStride(paint.chain));
    };

    $$('[data-listen]').forEach(button => button.onclick = () => {
      const group = button.dataset.listen;
      const notes = $$('#' + group + '-notes [data-zh]').map(staticText);
      const texts = [...(listen[group] || []),...notes];
      const lang = Lab.lang;
      function say(index) {
        if (index < texts.length) Lab.speak(texts[index][lang],{
          lang,onend:completed => { if (completed) say(index + 1); }
        });
      }
      say(0);
    });
    Lab.onLang(() => {
      renderBoard();
      renderCpu();
      renderMemory();
      renderWork();
      renderPaint();
      renderPhoto();
      video.setAttribute('aria-label',L(videoText.label));
      if (!$('#video-status').hidden) write('video-status',videoText.error);
      for (const key of ['voice','theme']) {
        const button = $('.lab-' + key);
        if (!button) continue;
        button.title = L(lessonChrome[key]);
        button.setAttribute('aria-label',button.title);
      }
      const footer = $('.lab-footer > p');
      if (footer) footer.textContent = L(lessonChrome.footer);
    });
    if (reducedMotion.matches) {
      playRoute('jump');
      advanceCpu('screen');
      advanceWork(3);
      advancePaint(8);
    }
    previewOnSight();
  });
})();
