(() => {
  'use strict';

  const $ = Lab.$;
  const $$ = Lab.$$;
  const L = Lab.L;
  const rows = new Map();
  const pair = (en, zh) => ({ en:String(en), zh:String(zh) });
  const readingRows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const focus = selector => $(selector).focus({ preventScroll:true });
  const showListen = (key, shown) => {
    $('[data-listen="' + key + '"]').hidden = !shown;
  };
  function write(id, text) {
    const el = $('#' + id);
    const value = tracked(text);
    if (el.textContent !== value) el.textContent = value;
  }
  function tracked(text) {
    rows.set(text.en, text);
    return L(text);
  }
  const listen = {};
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pressed = (selector, value, key) => $$(selector).forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset[key] === String(value)));
  });
  const counts = n => Array.from({ length:n }, (_, i) => i);
  const tickText = n => pair(n === 1 ? '1 tick' : n + ' ticks', n + ' 拍');

  // The board uses one simplified route for each event.
  const parts = {
    input:[pair('Controller · input', '手柄 · 输入'), pair('A button press becomes data the game can read.', '按键动作变成游戏能读懂的数据。')],
    cpu:[pair('CPU · processor', 'CPU · 中央处理器'), pair('The CPU follows game instructions. It decides what the character does next.', 'CPU 执行游戏指令，决定角色接下来做什么。')],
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
    intro:pair('Pick a chip to launch the jump.', '选一块芯片，让角色跳起来。'),
    caption:pair('Watch the dot carry data along the paths.', '看光点怎样沿线路传递数据。'),
    inspect:pair('Choose a part for a close-up of this simplified board.', '这是简化的线路图。选一个部件，放大看看。'),
    closeTitle:pair('Follow the traces', '跟着线路走'),
    close:pair('A bus is a pathway that carries signals between parts.', '总线是部件之间传递信号的通道。'),
    right:pair('★ You called it. The CPU ran the jump instructions. The GPU drew the jump.', '★ 猜中了！CPU 执行跳跃指令，GPU 画出跳跃画面。'),
    hint:pair('Good guess. The CPU handled the press. The GPU drew the jump.', '想得有道理。CPU 处理按键，GPU 画出跳跃。'),
    again:pair('The CPU ran the jump instructions. The GPU drew the new frame.', 'CPU 执行了跳跃指令，GPU 画出新一帧。'),
    load:pair('The saved game came from the SSD. The running game uses that data in RAM.', '存档原先在固态硬盘里。游戏运行时，在内存里使用这些数据。'),
    score:pair('The game read the score from RAM. The screen showed the new picture.', '游戏从内存读取比分。屏幕显示了新画面。')
  };
  const board = { part:null, guess:null, token:0, active:false, finished:false, visited:new Set(), live:null, text:boardText.intro };
  const node = part => $('[data-part="' + part + '"]');
  function renderBoard() {
    const detail = parts[board.part] || [boardText.closeTitle, boardText.close];
    write('part-title', detail[0]);
    write('part-text', detail[1]);
    write('board-status', board.text);
    write('board-caption', board.finished ? boardText.inspect : boardText.caption);
    $('#board-detail').hidden = !board.finished;
    $('#board-guesses').hidden = board.active || board.finished;
    $('#board-replay').hidden = !board.finished;
    $('#board-reset').hidden = !board.active && !board.finished;
    $('#board-extra').hidden = !board.finished;
    showListen('board', board.finished);
    $('#part-art').dataset.part = board.part || '';
    pressed('.board-node', board.part, 'part');
    pressed('[data-board-guess]', board.guess, 'boardGuess');
    $$('.board-node').forEach(button => {
      const part = button.dataset.part;
      button.disabled = !board.finished;
      button.classList.toggle('is-visited', board.visited.has(part));
      button.classList.toggle('is-live', board.live === part);
    });
    listen.board = [board.text, ...detail];
  }
  function travel(trace, reverse, token) {
    const signal = $('#signal');
    const pathLength = trace.getTotalLength();
    const duration = reducedMotion.matches ? 0 : 340;
    return new Promise(resolve => {
      const start = performance.now();
      signal.hidden = false;
      function frame(now) {
        if (token !== board.token) return resolve(false);
        const fraction = duration ? Math.min(1, (now - start) / duration) : 1;
        const point = trace.getPointAtLength(pathLength * (reverse ? 1 - fraction : fraction));
        signal.style.left = point.x + '%';
        signal.style.top = point.y + '%';
        if (fraction === 1) return resolve(true);
        requestAnimationFrame(frame);
      }
      frame(start);
    });
  }
  function clearRoute() {
    board.visited.clear();
    $('#signal').hidden = true;
    node('screen').classList.remove('jumped','jump-animate');
    $$('.track').forEach(track => track.classList.remove('active'));
  }
  async function playRoute(route, guess = null) {
    const token = ++board.token;
    const firstPlay = !board.finished;
    board.active = true;
    board.guess = guess;
    clearRoute();
    for (const [from, to, traceId, reverse, text] of routes[route]) {
      board.live = from;
      board.visited.add(from);
      board.text = text;
      renderBoard();
      if (firstPlay && from === 'input') focus('#board-status');
      const trace = $('#trace-' + traceId);
      trace.classList.add('active');
      if (!await travel(trace, reverse, token) || token !== board.token) return;
      board.visited.add(to);
    }
    $('#signal').hidden = true;
    board.active = false;
    board.finished = true;
    board.live = 'screen';
    if (route === 'jump') {
      node('screen').classList.add('jumped','jump-animate');
      board.text = guess ? (guess === 'cpu' ? boardText.right : boardText.hint) : boardText.again;
    } else {
      board.text = boardText[route];
    }
    renderBoard();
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
      name:pair('Add two scores', '两队比分相加'), question:pair('What is the total for scores of 6 and 7?', '两队各得 6 分和 7 分，加起来是多少？'),
      source:pair('LOAD, ADD, and STORE get, add, and save the numbers. SHOW displays the total.',
        'LOAD 读取数据，ADD 相加，STORE 保存结果。SHOW 把总分送到屏幕。'), code:pair('total = left + right','总分 = 左队分数 + 右队分数'),
      picks:[12,13], result:13, data:{ 24:6, 25:7, 26:0 },
      program:[[0,24],[1,25],[2,26],[3,0],[7,0]]
    },
    {
      name:pair('Countdown', '倒计时'), question:pair('What will be the last number on screen?', '屏幕上最后会显示哪个数字？'),
      source:pair('Show each number from 3 down to 0.', '从 3 开始往下数，一直显示到 0。'), code:pair('show(3 … 0)','显示（3 到 0）'),
      picks:[1,0], result:0, data:{ 24:1 },
      program:[[6,3],[3,0],[4,24],[5,1],[3,0],[7,0]]
    },
    {
      name:pair('Loop · earn three stars', '循环 · 收集三颗星'), question:pair('What total will three turns give at two points per turn?', '每回合得 2 分，三个回合一共得几分？'),
      source:pair('Add two points on each of three turns.', '一共三回合，每回合加 2 分。'), code:pair('repeat 3 times: total += 2','重复三次：总分加 2'),
      picks:[5,6], result:6, data:{ 24:3, 25:2, 26:1, 27:0 },
      program:[[0,27],[1,25],[2,27],[0,24],[4,26],[2,24],[5,0],[0,27],[3,0],[7,0]]
    }
  ];
  const cpuUI = {
    steps:[pair('Fetch', '取指'),pair('Decode', '译码'),pair('Execute', '执行')],
    ready:pair('Your guess is in. Grab the first instruction.', '猜好了。取出第一条指令吧。'),
    reveal:pair('★ You called it. The last number matches your guess.', '★ 你猜中了。最后一个数字和你猜的一样。'),
    retry:pair('The last number is on the screen. Replay to see how it got there.', '最后一个数字在屏幕上。重来一遍，看看它怎么来的。'),
    halted:pair('The program stopped. Check the screen.', '程序已停止。看看屏幕上的结果。'),
    labels:[pair('A · number in use', 'A · 当前运算的数'),pair('PC · program counter', 'PC · 程序计数器'),pair('IR · instruction register', 'IR · 指令寄存器')],
    words:[pair('Address','地址'),pair('Bits','二进制位'),pair('Meaning','含义')],
    caption:pair('Shared memory · eight bits per row', '共享内存 · 每个地址存 8 位'),
    compiled:pair('The programmer’s line','程序员写的一行代码'),
    data:pair('Data','数据'),
    actions:[pair('Fetch instruction', '取出指令'),pair('Decode bits', '读懂指令'),pair('Execute action', '执行操作')],
    whole:pair('Run one instruction','运行一条指令'), finish:pair('Finish this instruction','执行完这一条指令'),
    done:pair('Program stopped','程序已停止'),
    stageLabel:pair('Instruction stages','指令执行阶段'),
    show:pair('Run to next screen update','运行到下次屏幕更新'),
    stop:pair('Finish the program','结束这个程序'),
    score:pair('Home 6 · Away 7','主队 6 分 · 客队 7 分'),
    blank:pair('Waiting for a number','等着显示数字'),
    firstFetch:pair('The CPU found its first instruction in memory.', 'CPU 在内存里找到了第一条指令。')
  };
  const bits = (n, width) => n.toString(2).padStart(width, '0');
  const bin = n => bits(n >> 5,3) + ' ' + bits(n & 31,5);
  const emptyCpu = program => ({
    program, pc:0, ir:null, where:null, a:0, out:[], stage:0, ranInstruction:false, halted:false, guess:null,
    memory:{
      ...program.data,
      ...Object.fromEntries(program.program.map(([op,arg],address) => [address, (op << 5) | arg]))
    },
    text:cpuUI.ready
  });
  let cpu = emptyCpu(programs[0]);
  let unlocked = false;
  let cpuControlProgram;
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
    const question = tracked(cpu.program.question);
    if (cpuControlProgram !== cpu.program || cpuControlLanguage !== Lab.lang) {
      cpuControlProgram = cpu.program;
      cpuControlLanguage = Lab.lang;
      $('#cpu-guesses').setAttribute('aria-labelledby', 'cpu-question');
      $('#cpu-guesses').innerHTML = '<p class="cpu-question" id="cpu-question">' + question + '</p>' +
        cpu.program.picks.map(n => '<button type="button" data-cpu-guess="' + n + '">' + n + '</button>').join('');
      $('#cpu-program').innerHTML = programs.map((program, i) =>
        '<option value="' + i + '"' + (program === cpu.program ? ' selected' : '') + '>' +
        tracked(program.name) + '</option>').join('');
    }
    const playing = cpu.guess !== null;
    $('#cpu-guesses').hidden = playing;
    $('#cpu-preview').hidden = cpu.program !== programs[0];
    write('cpu-preview', cpuUI.score);
    write('cpu-output', cpuOutput(cpu));
    const lastStage = cpu.ir === null ? -1 : (cpu.stage + 2) % 3;
    $('#cpu-stages').hidden = !playing;
    $('#cpu-stages').setAttribute('aria-label', tracked(cpuUI.stageLabel));
    $('#cpu-stages').innerHTML = cpuUI.steps.map((name, i) =>
      '<li' + (i === lastStage ? ' aria-current="step"' : '') + '>' + tracked(name) + '</li>').join('');
    const values = [cpu.a, cpu.pc, cpu.ir === null ? '—' : bin(cpu.ir)];
    $('#cpu-registers').innerHTML = cpuUI.labels.map((label, i) =>
      '<div><span>' + tracked(label) + '</span><b>' + tracked(pair(values[i] + '',values[i] + '')) + '</b></div>').join('');
    $('#cpu-step').hidden = !playing || cpu.halted;
    $('#cpu-reset').hidden = !playing;
    $('#cpu-instruction').hidden = !cpu.ranInstruction || cpu.halted;
    $('#cpu-show').hidden = !cpu.ranInstruction || cpu.halted;
    showListen('cpu', cpu.ir !== null);
    write('cpu-show', cpu.out.length && cpu.program !== programs[1] ? cpuUI.stop : cpuUI.show);
    write('cpu-instruction', cpu.stage === 0 ? cpuUI.whole : cpuUI.finish);
    write('cpu-step', cpu.halted ? cpuUI.done : cpuUI.actions[cpu.stage]);
    const result = cpu.guess === cpu.program.result ? cpuUI.reveal : cpuUI.retry;
    write('cpu-status', !playing ? pair('','') : cpu.halted ? result : cpu.text);
    $('#cpu-memory').hidden = !cpu.ranInstruction && !unlocked;
    $('#cpu-extra').hidden = !unlocked;
    $('#cpu-source').innerHTML = '<b>' + tracked(cpuUI.compiled) + '</b> · <code>' +
      tracked(cpu.program.code) + '</code><br>' + tracked(cpu.program.source);
    const head = cpuUI.words.map(word => '<th scope="col">' + tracked(word) + '</th>').join('');
    const tableRows = Object.entries(cpu.memory).map(([address, value]) => {
      const data = +address >= 24;
      const rowClass = +address === cpu.where ? ' class="is-live" aria-current="true"' : data ? ' class="is-data"' : '';
      const [location,word,meaning] = memoryLine(address,value).map(tracked);
      return '<tr' + rowClass + '><th scope="row">' + location + '</th><td><code>' + word +
        '</code></td><td>' + meaning + '</td></tr>';
    });
    $('#cpu-table').innerHTML = '<table><caption>' + tracked(cpuUI.caption) + '</caption><thead><tr>' +
      head + '</tr></thead><tbody>' + tableRows.join('') + '</tbody></table>';
    listen.cpu = [cpu.program.question, cpu.halted ? result : cpu.text];
  }
  function advanceCpu(mode) {
    if (cpu.halted) return;
    const initialOutput = cpu.out.length;
    do {
      cpu.text = cpuStep(cpu);
    } while (!cpu.halted && (mode === 'instruction' && cpu.stage !== 0 ||
      mode === 'screen' && cpu.out.length === initialOutput));
    if (cpu.halted) unlocked = true;
    renderCpu();
    if (cpu.halted) focus('#cpu-reset');
    if (cpu.out.length !== initialOutput) $('#cpu-output').animate?.(
      [{ opacity:.55, transform:'scale(.96)' }, { opacity:1, transform:'scale(1)' }],
      { duration:reducedMotion.matches ? 0 : 320, easing:'ease-out' }
    );
  }

  // The four waits in the Google SRE table are in nanoseconds.
  const cycleNs = .25;
  const waits = [
    { label:pair('Register · in hand','寄存器 · 手边'), ns:cycleNs, comparison:pair('one heartbeat','约一次心跳') },
    { label:pair('L1 cache · desk','一级缓存 · 桌上'), ns:1, comparison:pair('one deep breath','约一次深呼吸') },
    { label:pair('RAM · shelf','内存 · 书架'), ns:100, comparison:pair('two short songs','约两首短歌') },
    { label:pair('SSD · store room','固态硬盘 · 储藏室'), ns:20000, comparison:pair('nearly a day','将近一天') },
    { label:pair('Network · round trip','跨洲网络 · 往返'), ns:150000000, comparison:pair('19 years on this scale','按这个比例约 19 年') }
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
  let memoryGuess = null;
  let networkGuess = null;
  const memoryText = {
    start:pair('The register is like holding the number in your hand.', '寄存器就像把数字拿在手里，随手就能用。'),
    right:pair('★ About seven minutes. Keeping a copy in the cache cuts that wait.', '★ 大约七分钟。把数据副本留在缓存里，就能少等很久。'),
    hint:pair('Four seconds fits the L1 cache. RAM took the length of two short songs.', '四秒是一级缓存的时间。访问内存要等约两首短歌。'),
    far:pair('★ About 19 years! The example round trip is 150 milliseconds.', '★ 约 19 年！例子里的实际等待时间是 150 毫秒。'),
    farHint:pair('A day fits the SSD. The network wait stretches to about 19 years.', '固态硬盘这关约等一天。网络往返拉长后约等 19 年。'),
    labels:pair('Memory and network waits','存取与网络等待时间')
  };
  function renderMemory() {
    pressed('[data-memory-guess]', memoryGuess, 'memoryGuess');
    pressed('[data-network-guess]', networkGuess, 'networkGuess');
    const shown = memoryGuess === null ? waits.slice(0,1) : waits.slice(0, networkGuess ? 5 : 4);
    $('#memory-map').setAttribute('aria-label', tracked(memoryText.labels));
    $('#memory-map').innerHTML = shown.map((wait, i) => {
      const seconds = waitSeconds(wait);
      const distance = 4 + 96 * Math.log10(seconds) / 9;
      return '<div class="memory-row"><strong><i aria-hidden="true">' + ['✦','▰','▤','▣','◎'][i] +
        '</i> ' + tracked(wait.label) + '</strong><span class="memory-bar" aria-hidden="true"><i style="--distance:' +
        distance + '%"></i></span><span class="memory-time">' + tracked(waitLabel(seconds)) +
        '</span><small>' + tracked(wait.comparison) + '</small></div>';
    }).join('');
    const text = memoryGuess === 400 ? memoryText.right : memoryGuess === 4 ? memoryText.hint : memoryText.start;
    const networkText = networkGuess === 'years' ? memoryText.far : networkGuess ? memoryText.farHint : pair('','');
    write('memory-status', text);
    write('network-status', networkText);
    $('#memory-reset').hidden = memoryGuess === null;
    showListen('memory', memoryGuess !== null);
    $('#memory-more').hidden = memoryGuess === null;
    listen.memory = [text, ...shown.flatMap(wait => [wait.label, waitLabel(waitSeconds(wait)), wait.comparison])];
    if (networkGuess) listen.memory.push(networkText);
  }

  const workModes = {
    laundry:{
      heading:pair('Three loads of laundry','三篮衣服'),
      intro:pair('Wash, dry, fold. Each takes one tick. With overlap, when will all three finish?',
        '洗、烘、叠各用一拍。三道工序可以同时做，几拍能叠完三篮？'),
      hints:[5,9], finish:[9,5], names:[pair('One load at a time','一篮一篮来'),pair('Overlapping stages','工序接力')],
      stations:[pair('Wash','洗衣'),pair('Dry','烘干'),pair('Fold','叠衣')],
      win:pair('★ Five ticks. The three stages can work on different loads at once.', '★ 五拍。洗、烘、叠可以同时处理不同的篮子。'),
      hint:pair('Nine ticks fits one load at a time. With overlap, the third load finishes at five.', '九拍是一篮一篮做的时间。工序重叠时，第三篮在第五拍完成。'),
      why:pair('This is a pipeline. The first load still takes three ticks.', '这就是流水线。第一篮仍然要花三拍。')
    },
    kitchen:{
      heading:pair('Three scallion pancakes','三份葱油饼'),
      intro:pair('Each cook makes a pancake in three ticks. How long for two cooks to make three?',
        '每位厨师三拍做一份葱油饼。两位厨师做三份，要几拍？'),
      hints:[6,9], finish:[9,6], names:[pair('One cook','一位厨师'),pair('Two cooks','两位厨师')],
      stations:[pair('Prep','备料'),pair('Cook','加热'),pair('Plate','装盘')],
      win:pair('★ Six ticks. Both cooks start together. Then one makes the last pancake.', '★ 六拍。两人先各做一份，再由一人做最后一份。'),
      hint:pair('Nine ticks fits one cook. Two cooks finish the first pair together.', '九拍是一位厨师的用时。两位厨师能同时做好前两份。'),
      why:pair('A core runs instructions. Multiple cores can work on different jobs at once.', '一个核心能执行指令。多个核心可以同时处理不同的任务。')
    }
  };
  const workText = {
    first:pair('Watch jobs A, B, and C move. One tick is one turn.', '看 A、B、C 三个任务怎么走。一拍就是一轮。'),
    cookFirst:pair('Watch which cook handles each pancake.', '看看每份葱油饼是哪位厨师做的。'),
    next:pair('Advance one tick','前进一拍'),
    idle:pair('Ready','待命'),
    cooks:[pair('Cook 1','厨师一'),pair('Cook 2','厨师二')],
    kitchen:pair('Try the kitchen','试试厨房里的任务'),
    laundry:pair('Back to the laundry','回到洗衣房')
  };
  const work = { mode:'laundry', guess:null, tick:0, unlocked:false };
  const tones = ['#78ddc0','#ffd38f','#c4b4ff'];
  const timeAndDone = (time, done) => pair(tickText(time).en + ' · ' + done + ' of 3 done', time + ' 拍 · 已完成 ' + done + ' / 3');
  const jobName = job => pair('ABC'[job], 'ABC'[job]);
  const withLabel = (label, text) => pair(label.en + ' · ' + text.en, label.zh + ' · ' + text.zh);
  function stationTile(station, active, icon) {
    const label = active ? active.label : workText.idle;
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
      tracked(progress) + (done === 3 ? ' <span aria-hidden="true">✓</span>' : '') + '</p></article>';
    return { html, progress:withLabel(mode.names[index],progress) };
  }
  const join = (first, second) => pair(first.en + ' ' + second.en, first.zh + second.zh);
  function renderWork() {
    const mode = workModes[work.mode];
    write('work-heading', mode.heading);
    write('work-intro', mode.intro);
    $('#work-guesses').hidden = work.guess !== null;
    $('#work-guesses').innerHTML = mode.hints.map(n => '<button type="button" data-work-guess="' +
      n + '">' + tracked(tickText(n)) + '</button>').join('');
    const lanes = [0,1].map(i => workLane(work.mode,work.tick,i));
    $('#work-races').innerHTML = lanes.map(lane => lane.html).join('');
    const finished = work.tick >= mode.finish[0];
    const result = work.guess === mode.finish[1] ? mode.win : mode.hint;
    const summary = finished ? join(result,mode.why)
      : work.mode === 'laundry' ? workText.first : workText.cookFirst;
    write('work-status', summary);
    if (work.tick > 0 && !finished) write('work-live',join(lanes[0].progress,lanes[1].progress));
    else $('#work-live').textContent = '';
    write('work-step', workText.next);
    write('work-mode', work.mode === 'laundry' ? workText.kitchen : workText.laundry);
    $('#work-step').hidden = work.guess === null || finished;
    $('#work-finish').hidden = work.tick < 3 || finished;
    $('#work-reset').hidden = work.guess === null;
    showListen('work', work.guess !== null);
    $('#work-more').hidden = !work.unlocked;
    listen.work = [mode.intro,...lanes.map(lane => lane.progress),summary];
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
  const paint = { guess:null, tick:0, chain:false, unlocked:false };
  const paintText = {
    prompt:pair('Two teams paint the same moon. Who will fill every square first?', '两队画同一轮月亮。哪队先涂满所有格子？'),
    chainPrompt:pair('Now each square needs the last one. Which team will finish first?', '这次，每一格都要等前一格画完。哪队先画完？'),
    wait:pair('Watch the picture appear. Each tiny square is one pixel.', '看图案一格格冒出来。每个小方格就是一个像素。'),
    race:pair('Each CPU painter needs one beat per pixel. Each GPU painter needs two.', 'CPU 画手一拍涂一格，GPU 画手两拍涂一格。'),
    line:pair('One pixel at a time. Each waits for the previous result.', '一次只能涂一格，每一格都要等上一格的结果。'),
    gpu:pair('★ The GPU team finishes in 8 beats. The CPU team takes 16 beats.', '★ GPU 组 8 拍画完，CPU 组用 16 拍。'),
    gpuHint:pair('The CPU painters are faster individually. The GPU team finishes first by painting more together.', '单个 CPU 画手更快。GPU 组同时涂的格子更多，所以先画完。'),
    cpu:pair('★ The CPU team finishes in 64 beats. The GPU team takes 128 beats.', '★ CPU 组 64 拍画完，GPU 组用 128 拍。'),
    cpuHint:pair('The extra GPU painters had to wait. The faster individual painter finished first.', '多出来的 GPU 画手只能等，单人速度更快的一组赢了。'),
    why:pair('GPUs run many tasks in parallel, from coloring pixels to multiplying numbers for AI.', 'GPU 能同时处理大量任务，比如给像素上色，或为 AI 做乘法。'),
    chainWhy:pair('Real speeds also depend on the work, memory, and the chips involved.', '实际速度还取决于任务、内存和所用的芯片。'),
    step:pair('Paint for 4 beats','画 4 拍'), batch:pair('Paint for 32 beats','画 32 拍'),
    chain:pair('Paint in a line','试试排队画'), free:pair('Paint independently','试试各画各的')
  };
  function paintCount(n,t) {
    return pair(n + ' of 64 pixels · ' + (t === 1 ? '1 beat' : t + ' beats'), n + ' / 64 格 · ' + t + ' 拍');
  }
  const paintAmount = (team,tick,chain) => Math.min(64, team === 'cpu'
    ? tick * (chain ? 1 : 4) : Math.floor(tick / 2) * (chain ? 1 : 16));
  const paintStride = chain => chain ? 32 : 4;
  const paintTeams = { cpu:pair('CPU','CPU'), gpu:pair('GPU','GPU') };
  function renderPaint() {
    $('#paint-guesses').hidden = paint.guess !== null;
    write('paint-prompt',paint.chain ? paintText.chainPrompt : paintText.prompt);
    const cpuDone = paint.chain ? 64 : 16;
    const gpuDone = paint.chain ? 128 : 8;
    const finished = paint.tick === Math.max(cpuDone,gpuDone);
    const progress = [['cpu',cpuDone],['gpu',gpuDone]].map(([team,end]) => {
      const time = Math.min(paint.tick,end);
      const painted = paintAmount(team,time,paint.chain);
      $('#' + team + '-pixels').classList.toggle('complete', time === end);
      Array.from($('#' + team + '-pixels').children).forEach((cell,i) => cell.classList.toggle('done', i < painted));
      const count = paintCount(painted,time);
      write(team + '-paint-count', count);
      return withLabel(paintTeams[team], count);
    });
    let text = paintText.wait;
    if (paint.guess && !finished) text = paint.chain ? paintText.line : paintText.race;
    if (finished) {
      const winner = paint.chain ? 'cpu' : 'gpu';
      const result = paint.guess === winner ? paintText[winner] : paintText[winner + 'Hint'];
      const why = paint.chain ? paintText.chainWhy : paintText.why;
      text = join(result,why);
    }
    write('paint-status', text);
    if (paint.tick > 0 && !finished) write('paint-live',join(progress[0],progress[1]));
    else $('#paint-live').textContent = '';
    write('paint-step', paint.chain ? paintText.batch : paintText.step);
    write('paint-mode', paint.chain ? paintText.free : paintText.chain);
    $('#paint-step').hidden = paint.guess === null || finished;
    $('#paint-reset').hidden = paint.guess === null;
    showListen('paint', paint.guess !== null);
    $('#paint-more').hidden = !paint.unlocked;
    listen.paint = [...progress,text];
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
      if (event.target.matches('.opt') && picked === null) {
        picked = event.target.classList.contains('right');
        localizeFeedback();
        focus('#arch-quiz .qnext');
      }
      if (event.target === next) {
        picked = null;
        next.removeAttribute('aria-describedby');
        localizeQuiz();
        focus('#arch-quiz .qtext');
      }
    });
    Lab.onLang(localizeQuiz);
  }
  function registerReading() {
    // Enumerate every deterministic simulation state that can produce new narration.
    const texts = [
      ...Object.values(parts).flat(), ...Object.values(boardText), ...Object.values(routes).flat().map(step => step[4]),
      ...Object.values(operations).map(op => op[1]), ...Object.values(photos).flat(),
      ...Object.values(videoText), ...Object.values(lessonChrome),
      ...Object.values(cpuUI).flat(), ...programs.flatMap(p => [p.name,p.question,p.source,p.code,...p.picks.map(n => pair(n,n))]),
      ...Object.values(memoryText), ...waits.flatMap(w => [w.label,w.comparison,waitLabel(waitSeconds(w))]),
      ...Object.values(workText).flat(), ...Object.values(paintText), ...Object.values(quizText),
      ...counts(quiz.length).map(i => questionNumber(i + 1,quiz.length)),
      ...counts(quiz.length + 1).map(score => quizResult(score,quiz.length)),
      ...Object.values(workModes).flatMap(m => [
        m.heading,m.intro,...m.names,...m.stations,...m.hints.map(tickText),join(m.win,m.why),join(m.hint,m.why)
      ]),
      ...['gpu','gpuHint','cpu','cpuHint'].map(key => {
        const why = key.startsWith('gpu') ? paintText.why : paintText.chainWhy;
        return join(paintText[key],why);
      })
    ];
    programs.forEach(program => {
      const test = emptyCpu(program);
      do {
        texts.push(cpuStep(test),cpuOutput(test));
        texts.push(...[test.a,test.pc].map(n => pair(n,n)));
        if (test.ir !== null) texts.push(pair(bin(test.ir),bin(test.ir)));
        texts.push(...Object.entries(test.memory).flatMap(([address,value]) => memoryLine(address,value)));
      } while (!test.halted);
    });
    [false,true].forEach(chain => {
      const step = paintStride(chain);
      const ends = chain ? [64,128] : [16,8];
      counts(Math.max(...ends) / step + 1).forEach(num => {
        const progress = ['cpu','gpu'].map((team,i) => {
          const tick = Math.min(ends[i],num * step);
          const count = paintCount(paintAmount(team,tick,chain),tick);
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
    const staticRows = $$('main [data-zh], .arch-hero [data-zh]').map(el => pair((el.dataset.en || el.textContent).trim(),el.dataset.zh));
    $$('main figcaption small a').forEach(el => staticRows.push(pair(el.textContent,el.textContent)));
    const quizTexts = quiz.flatMap(q => [q.q,...q.options,q.explain,join(quizText.hint,q.options[q.answer])]);
    const allTexts = new Map([...texts,...staticRows].map(t => [JSON.stringify(t),t]));
    Lab.readAll(() => readingRows([...allTexts.values(), ...rows.values()]));
    if (Lab.collectAll) (Lab.registerPool || Lab.readAll)(() => readingRows(quizTexts));
  }

  Lab.ready(() => {
    ['cpu','gpu'].forEach(team => {
      $('#' + team + '-pixels').innerHTML = [...pixels].map((pixel,i) =>
        '<i style="--pixel:' + palette[pixel] + ';--delay:' + (i % 16) * 14 + 'ms"></i>').join('');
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
    $$('.board-node').forEach(b => b.onclick = () => {
      board.part = b.dataset.part;
      renderBoard();
    });
    $$('[data-board-guess]').forEach(b => b.onclick = () => playRoute('jump',b.dataset.boardGuess));
    $('#board-replay').onclick = () => playRoute('jump');
    $$('[data-route]').forEach(b => b.onclick = () => playRoute(b.dataset.route));
    $('#board-reset').onclick = () => {
      board.token++;
      clearRoute();
      Object.assign(board,{ active:false, finished:false, part:null, guess:null, live:null, text:boardText.intro });
      $('#board-extra').open = false;
      renderBoard();
      focus('[data-board-guess]');
    };
    $('#cpu-guesses').onclick = e => {
      const button = e.target.closest('[data-cpu-guess]');
      if (!button) return;
      cpu.guess = +button.dataset.cpuGuess;
      renderCpu();
      focus('#cpu-step');
    };
    $('#cpu-step').onclick = () => advanceCpu('step');
    $('#cpu-instruction').onclick = () => advanceCpu('instruction');
    $('#cpu-show').onclick = () => advanceCpu('screen');
    $('#cpu-reset').onclick = () => {
      cpu = emptyCpu(cpu.program);
      $('#cpu-memory').open = false;
      renderCpu();
      focus('[data-cpu-guess]');
    };
    $('#cpu-program').onchange = e => {
      cpu = emptyCpu(programs[e.target.value]);
      $('#cpu-memory').open = false;
      renderCpu();
      focus('[data-cpu-guess]');
    };
    $$('[data-memory-guess]').forEach(b => b.onclick = () => { memoryGuess = +b.dataset.memoryGuess; renderMemory(); });
    $$('[data-network-guess]').forEach(b => b.onclick = () => { networkGuess = b.dataset.networkGuess; renderMemory(); });
    $('#memory-reset').onclick = () => {
      memoryGuess = null;
      networkGuess = null;
      $('#memory-more').open = false;
      renderMemory();
      focus('[data-memory-guess]');
    };
    $('#work-guesses').onclick = e => {
      const button = e.target.closest('[data-work-guess]');
      if (!button) return;
      work.guess = +button.dataset.workGuess;
      work.tick = 1;
      renderWork();
      focus('#work-step');
    };
    function advanceWork(tick) {
      work.tick = tick;
      if (work.tick === 9) work.unlocked = true;
      renderWork();
      if (work.tick === 9) focus('#work-reset');
    }
    $('#work-step').onclick = () => advanceWork(work.tick + 1);
    $('#work-finish').onclick = () => advanceWork(9);
    function resetWork() {
      work.guess = null;
      work.tick = 0;
      renderWork();
      focus('#work-guesses button');
    }
    $('#work-reset').onclick = resetWork;
    $('#work-mode').onclick = () => {
      work.mode = work.mode === 'laundry' ? 'kitchen' : 'laundry';
      resetWork();
    };
    $$('[data-paint-guess]').forEach(b => b.onclick = () => {
      paint.guess = b.dataset.paintGuess;
      paint.tick = paintStride(paint.chain);
      renderPaint();
      focus('#paint-step');
    });
    $('#paint-step').onclick = () => {
      const limit = paint.chain ? 128 : 16;
      paint.tick = Math.min(limit, paint.tick + paintStride(paint.chain));
      if (paint.tick === limit) paint.unlocked = true;
      renderPaint();
      if (paint.tick === limit) focus('#paint-reset');
    };
    function resetPaint() {
      paint.guess = null;
      paint.tick = 0;
      renderPaint();
      focus('[data-paint-guess]');
    }
    $('#paint-reset').onclick = resetPaint;
    $('#paint-mode').onclick = () => {
      paint.chain = !paint.chain;
      resetPaint();
    };
    $$('[data-listen]').forEach(b => b.onclick = () => {
      const texts = listen[b.dataset.listen];
      const lang = Lab.lang;
      function say(index) {
        if (index < texts.length) Lab.speak(texts[index][lang], {
          lang, onend:completed => { if (completed) say(index + 1); }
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
      video.setAttribute('aria-label', L(videoText.label));
      if (!$('#video-status').hidden) write('video-status', videoText.error);
      for (const key of ['voice','theme']) {
        const button = $('.lab-' + key);
        if (!button) continue;
        button.title = L(lessonChrome[key]);
        button.setAttribute('aria-label', button.title);
      }
      const footer = $('.lab-footer > p');
      if (footer) footer.textContent = L(lessonChrome.footer);
    });
  });
})();
