(function () {
  'use strict';

  const text = (en, zh) => ({ en, zh });
  const { L, $, $$ } = Lab;
  const { createRun, step, sunnyDay } = GreenhouseModel;
  const copy = {
    play: text('Play', '播放'), pause: text('Pause', '暂停'),
    resume: text('Resume', '继续播放'), replay: text('Play from minute 0', '从第 0 分钟播放'),
    wired: text('Wiring complete. Start the run or step through it minute by minute.', '连接完成。可以播放，也可以一分钟一步地观察。'),
    waiting: text('Ready to sample at minute 0.', '将在第 0 分钟进行第一次采样。'),
    localReset: text('Standalone mode has no uplink. The new run uses normal operation.', '独立运行没有外网连接。本次重新运行将采用正常条件。'),
    paused: text('Paused. Resume or step through one minute at a time.', '已暂停。可以继续播放，也可以逐分钟查看。'),
    complete: text('Run complete. Change a setting and play from minute 0 to compare.', '模拟结束。可以只改一项设置，再从第 0 分钟播放并比较结果。'),
    sampling: text('Sampling this minute.', '本分钟进行采样。'),
    holding: text('Between samples. The fan keeps its previous state.', '还没到采样时间，风扇保持原状态。'),
    faultFound: text('Paused at the first failed sample or delivery. Inspect the fault to continue.', '第一次采样或转发失败，运行已暂停。排查并修复后可以继续。'),
    repaired: text('Connection restored. Advance to the next sample to verify the repair.', '连接已恢复。继续运行到下一次采样，验证是否修好。'),
    verified: text('Repair verified. The controller got a fresh reading and the remote chart received it.', '修复已验证。控制器拿到了新读数，远程图表也收到了这条消息。'),
    verifiedLocal: text('Repair verified. The local controller got a fresh reading.', '修复已验证。本地控制器拿到了新读数。'),
    buildSensor: text('Choose a sensor that measures temperature.', '请选择能测量温度的传感器。'),
    buildGateway: text('Choose a device that can forward readings between networks.', '请选择能在不同网络之间转发读数的设备。'),
    buildDisplay: text('Choose a display that can show readings over time.', '请选择能显示读数随时间变化的方式。'),
    buildActuator: text('Choose an actuator that moves air.', '请选择能推动空气流动的执行器。'),
    on: text('On', '开启'), off: text('Off', '关闭'), unwired: text('Unwired', '未接入'),
    idle: text('Ready', '就绪'), waitingSample: text('Waiting for sample', '等待采样'),
    noReading: text('No reading', '无读数'), localOnly: text('Local only', '仅本地'),
    noRelay: text('Uplink failed', '外网连接中断'), delivered: text('Delivered', '已送达'),
    comparing: text('Rule checked', '已判断阈值'), holdingRule: text('Holding state', '保持状态'),
    missingRule: text('Using fallback', '执行备用规则'),
    noUpdate: text('No update', '无更新'), stale: text('No new reading', '暂无新读数'),
    notSent: text('Nothing to forward', '没有可转发的读数'),
    notConnected: text('Not connected', '未连接'), noSpike: text('No readings received', '未收到读数'),
    pickSensor: text('Look at the reading column. When the sensor is unplugged, it cannot report a temperature.', '看看测温值这一列。传感器断开时，控制器拿不到温度。'),
    pickGateway: text('Check both columns. A gateway is at fault when a temperature was measured but delivery failed.', '对照两列。如果测到了温度，消息却没送达，问题就出在转发环节。'),
    pickRule: text('The threshold affects the fan command. Check the reading and delivery columns to find what stopped the data.', '阈值会改变风扇指令。要找到数据在哪儿断了，请看测温值和转发结果。'),
    foundSensor: text('The reading is missing at the controller. That points to the sensor connection.', '控制器这一端没有测温值，问题出在传感器的连接上。'),
    foundGateway: text('The controller still has a temperature. The reading stops on its way from the gateway to the chart.', '控制器仍然拿得到温度，读数是在从网关到图表的路上中断的。'),
    repairSensor: text('Reconnect the sensor', '重新接上传感器'),
    repairGateway: text('Restore the gateway uplink', '恢复网关的外网连接'),
    minutes: text('Min', '分钟'), degrees: text('°C', '°C'), dash: text('—', '—'),
    voice: text('Read-aloud voice', '朗读声音')
  };

  const quiz = [
    {
      q: text('Which part is the actuator in the greenhouse?', '温室系统里，哪个部件是执行器？'),
      options: [text('The temperature sensor', '温度传感器'), text('The ventilation fan', '通风风扇'), text('The remote chart', '远程图表')], answer: 1,
      explain: text('The fan acts on the physical world by moving air. The sensor measures temperature, and the chart displays data.', '风扇通过推动空气改变环境。传感器负责测温，图表负责显示数据。')
    },
    {
      q: text('Which sequence delivers a reading to the remote chart?', '温度读数按什么顺序传到远程图表？'),
      options: [text('Fan → chart → gateway → sensor', '风扇 → 图表 → 网关 → 传感器'), text('Gateway → sensor → fan → chart', '网关 → 传感器 → 风扇 → 图表'), text('Sensor → controller → gateway → chart', '传感器 → 控制器 → 网关 → 图表')], answer: 2,
      explain: text('The sensor produces a reading, the controller receives it, and the gateway relays it to the chart.', '传感器测出读数，控制器接收，再由网关转发给远程图表。')
    },
    {
      q: text('What agreement lets the chart interpret a message containing the number 30?', '消息里有一个数字 30。图表靠什么知道这个数字的含义？'),
      options: [text('Both devices use the same fan speed.', '两台设备的风扇转速一样。'), text('The sender and receiver agree that the field is air temperature in °C.', '发送方和接收方约定，这个字段是以摄氏度表示的空气温度。'), text('The number is written in a larger font.', '把数字用更大的字号显示出来。')], answer: 1,
      explain: text('Both ends need to agree on which field holds the temperature and what unit it uses.', '通信双方需要约定哪个字段存温度，以及温度用什么单位表示。')
    },
    {
      q: text('The threshold is 30°C and a fresh reading is exactly 30°C. What does the controller do?', '阈值是 30°C，新读数恰好也是 30°C。控制器会怎么做？'),
      options: [text('Turn the fan on.', '打开风扇。'), text('Turn the fan off.', '关闭风扇。'), text('Wait until the next reading to decide.', '等下一次读数再决定。')], answer: 0,
      explain: text('The on branch checks for a reading greater than or equal to the threshold. Equality passes the check.', '开风扇的条件是读数大于或等于阈值，所以恰好等于阈值时也会开启。')
    },
    {
      q: text('Which event closes the feedback loop?', '哪个过程让系统形成了反馈回路？'),
      options: [text('The gateway forwards an old message.', '网关转发一条旧消息。'), text('The chart changes its colors.', '图表换了一组颜色。'), text('The sensor measures air cooled by the fan.', '传感器测到风扇降温后的空气温度。')], answer: 2,
      explain: text('The action changes the air, and a later measurement of that air goes back into the control rule.', '风扇改变了空气温度，传感器后来测出新的温度，控制器再次用这个读数作判断。')
    },
    {
      q: text('A short heat spike happens in minutes 2 and 3. The sensor reads at minutes 0, 4 and 8. What can happen?', '第 2、3 分钟突然升温。传感器只在第 0、4、8 分钟测温。可能出现什么情况？'),
      options: [text('The chart records the exact highest temperature.', '图表记录下准确的最高温度。'), text('The samples miss the heat spike.', '采样错过了这次短暂升温。'), text('The sensor automatically adds an extra sample.', '传感器会自动加测一次。')], answer: 1,
      explain: text('The spike falls between sampling times. A shorter interval can catch brief changes that a longer one misses.', '升温恰好发生在两次采样之间。缩短采样间隔，有机会捕捉到这种短时变化。')
    },
    {
      q: text('The log shows a fresh 32°C reading and “Uplink failed.” Which part should you check?', '日志上有新的读数 32°C，转发结果是“外网连接中断”。应检查哪里？'),
      options: [text('The gateway’s network connection', '网关的外网连接'), text('The sensor’s temperature input', '传感器的测温输入'), text('The fan’s temperature threshold', '开启风扇的温度阈值')], answer: 0,
      explain: text('The fresh reading shows that the sensor and controller are still communicating. The fault is on the forwarding path.', '有新读数，说明传感器还能把数据交给控制器。故障发生在消息转发的环节。')
    },
    {
      q: text('What can the standalone greenhouse still do?', '温室系统独立运行时，还能做什么？'),
      options: [text('Send live readings to the remote chart.', '实时把读数发给远程图表。'), text('Recover a temperature that the sensor never measured.', '找回一次从未测过的温度。'), text('Read the sensor and control the fan locally.', '在本地读取温度并控制风扇。')], answer: 2,
      explain: text('The rule runs on the local controller. Sending readings to the remote chart requires a working connection.', '控制规则在本地控制器上运行。要把读数送到远程图表，还需要可用的网络连接。')
    }
  ];

  const el = id => document.getElementById('gh' + id);
  const write = (id, key) => { el(id).textContent = L(copy[key]); };
  const degrees = value => `${value} ${L(copy.degrees)}`;
  const minuteText = (value, lang = Lab.lang) => lang === 'zh' ? `第 ${value} 分钟` : `Minute ${value}`;
  const lastMinute = sunnyDay.length - 1;
  const selected = () => ({ threshold: +el('Threshold').value, interval: +el('Interval').value });
  let run, timer, solved, feedback, buildFeedback, diagnosisFeedback, messageView, plottedFrames, checkingRepair;
  const needsRepair = () => !el('Diagnosis').hidden && !run.repaired;
  const readout = (id, value) => {
    const node = el(id);
    if (node.dataset.readout === value) return;
    node.dataset.readout = value;
    node.textContent = value;
  };

  function drawPlot() {
    const canvas = el('Plot');
    const { width, height } = canvas.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(scale, scale);
    const style = getComputedStyle(canvas);
    const color = key => style.getPropertyValue('--' + key).trim();
    const left = 32, top = 16, right = width - 17, bottom = height - 30;
    const x = minute => left + minute / lastMinute * (right - left);
    const y = value => bottom - (value - 18) / 18 * (bottom - top);
    ctx.font = '11px system-ui';
    ctx.fillStyle = color('ink-2');
    ctx.fillText(L(copy.degrees), 4, 11);
    for (const temp of [18, 24, 30, 36]) {
      ctx.strokeStyle = color('line');
      ctx.beginPath(); ctx.moveTo(left, y(temp)); ctx.lineTo(right, y(temp)); ctx.stroke();
      ctx.fillText(temp, 4, y(temp) + 4);
    }
    ctx.textAlign = 'center';
    for (const minute of [0, 2, 4, 6, 8, 10, 12]) ctx.fillText(minute, x(minute), bottom + 15);
    ctx.fillText(L(copy.minutes), (left + right) / 2, height - 1);

    function line(points, stroke, dash) {
      ctx.strokeStyle = color(stroke);
      ctx.setLineDash(dash);
      ctx.lineWidth = 2;
      ctx.beginPath();
      points.forEach(([minute, value], i) => {
        if (i === 0) ctx.moveTo(x(minute), y(value));
        else ctx.lineTo(x(minute), y(value));
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const { threshold } = selected();
    line([[0, threshold], [lastMinute, threshold]], 'gh-threshold-line', [3, 4]);
    line(run.frames.map(f => [f.minute, f.ambient]), 'ink-2', [6, 4]);
    line(run.frames.map(f => [f.minute, f.air]), 'gh-good', []);
    for (const frame of run.frames) {
      if (frame.message?.route !== 'delivered') continue;
      ctx.fillStyle = color('gh-action');
      ctx.strokeStyle = color('surface');
      ctx.beginPath(); ctx.arc(x(frame.minute), y(frame.air), 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  function paintMessageLog() {
    const view = `${Lab.lang}-${run.messages.length}`;
    if (messageView === view) return;
    messageView = view;
    el('LogEmpty').hidden = run.messages.length > 0;
    el('LogBox').hidden = run.messages.length === 0;
    el('Messages').innerHTML = [...run.messages].reverse().map(msg => `
      <tr data-fault="${msg.route === 'noReading' || msg.route === 'noRelay'}">
        <td>${msg.minute}</td><td>${msg.reading === null ? L(copy.dash) : degrees(msg.reading)}</td>
        <td>${L(copy[msg.route])}</td><td>${L(copy[msg.fan ? 'on' : 'off'])}<br><small>${degrees(msg.threshold)}</small></td>
      </tr>`).join('');
    if (document.activeElement !== el('LogBox')) el('LogBox').scrollTop = 0;
  }

  function paintPlotRows() {
    if (plottedFrames === run.frames.length) return;
    plottedFrames = run.frames.length;
    el('PlotEmpty').hidden = plottedFrames > 0;
    el('PlotTable').hidden = plottedFrames === 0;
    el('PlotRows').innerHTML = run.frames.map(({ minute, ambient, air }) =>
      `<tr><td>${minute}</td><td>${degrees(ambient)}</td><td>${degrees(air)}</td></tr>`).join('');
  }

  function paint() {
    const current = run.frames.at(-1);
    const message = run.messages.at(-1);
    const delivered = run.messages.filter(msg => msg.route === 'delivered');
    const spike = delivered.filter(msg => msg.minute >= 1 && msg.minute <= 3);
    const wired = el('Build').hidden;
    const finished = run.minute === lastMinute;
    const blocked = needsRepair();
    const waiting = current ? 'waitingSample' : 'idle';
    el('Scene').dataset.fan = run.fan;
    el('Scene').dataset.warm = (current?.ambient || 0) >= 30;
    el('Scene').dataset.playing = Boolean(timer);
    readout('Minute', current ? minuteText(run.minute) : L(copy.dash));
    readout('Air', current ? degrees(current.air) : L(copy.dash));
    readout('Fan', L(copy[current ? run.fan ? 'on' : 'off' : 'dash']));
    write('Play', timer ? 'pause' : finished ? 'replay' : current ? 'resume' : 'play');
    el('Play').setAttribute('aria-disabled', blocked);
    el('Step').setAttribute('aria-disabled', blocked || finished);
    el('ThresholdValue').textContent = degrees(selected().threshold);
    el('Threshold').setAttribute('aria-valuetext', degrees(selected().threshold));
    el('Delivered').textContent = delivered.length;
    readout('Spike', spike.length ? degrees(Math.max(...spike.map(msg => msg.reading))) : run.minute >= 3 ? L(copy.noSpike) : L(copy.dash));
    readout('BuildFeedback', buildFeedback ? L(copy[buildFeedback]) : '');
    readout('RunFeedback', L(copy[feedback]));
    el('Inspect').hidden = !blocked;
    el('ReturnToFault').hidden = !blocked;
    readout('DiagnosisFeedback', diagnosisFeedback ? L(copy[diagnosisFeedback]) : '');
    el('Repair').hidden = !solved || run.repaired;
    el('Verify').hidden = !checkingRepair;
    if (solved) write('Repair', run.fault === 'sensor' ? 'repairSensor' : 'repairGateway');
    $$('[data-diagnose]', el('Diagnosis')).forEach(button => {
      button.disabled = solved;
      button.classList.toggle('gh-correct', solved && button.dataset.diagnose === run.fault);
    });

    const brokenSensor = message?.route === 'noReading';
    const brokenGateway = message?.route === 'noRelay';
    const clocked = current?.message;
    const standalone = run.mode === 'local';
    const nodes = [
      ['Sensor', message ? brokenSensor ? 'noReading' : degrees(message.reading) : waiting, brokenSensor, !!clocked && !brokenSensor],
      ['Controller', current ? brokenSensor ? 'missingRule' : clocked ? 'comparing' : 'holdingRule' : 'idle', brokenSensor, !!clocked && !brokenSensor],
      ['Gateway', standalone ? 'notConnected' : brokenSensor ? 'notSent' : message?.route || waiting, brokenGateway, clocked?.route === 'delivered'],
      ['Chart', standalone ? 'notConnected' : delivered.length ? delivered.at(-1) === message ? degrees(message.reading) : 'stale' : 'noUpdate',
        !standalone && (brokenSensor || brokenGateway), clocked?.route === 'delivered']
    ];
    for (const [name, value, fault, active] of nodes) {
      const word = wired ? value : 'unwired';
      readout(name + 'State', copy[word] ? L(copy[word]) : word);
      el('Node' + name).dataset.tone = fault ? 'fault' : active ? 'current' : '';
    }
    paintMessageLog();
    paintPlotRows();
    drawPlot();
  }

  function pause() {
    clearInterval(timer);
    timer = null;
  }

  function reset(announce = 'waiting') {
    pause();
    const mode = el('Mode').value;
    const gatewayOption = el('Fault').querySelector('[value="gateway"]');
    gatewayOption.disabled = mode === 'local';
    if (gatewayOption.disabled && el('Fault').value === 'gateway') {
      el('Fault').value = 'none';
      announce = 'localReset';
    }
    run = createRun({ mode, fault: el('Fault').value });
    el('Diagnosis').hidden = true;
    messageView = null;
    diagnosisFeedback = null;
    solved = false;
    checkingRepair = false;
    feedback = announce;
    paint();
  }

  function advance() {
    const frame = step(run, selected());
    if (!frame) return;
    let justFailed = false;
    if (el('Diagnosis').hidden && ['noReading', 'noRelay'].includes(frame.message?.route)) {
      el('Diagnosis').hidden = false;
      feedback = 'faultFound';
      pause();
      justFailed = true;
    } else if (checkingRepair) {
      if (frame.message) {
        checkingRepair = false;
        feedback = run.mode === 'local' ? 'verifiedLocal' : 'verified';
        pause();
      }
    } else {
      feedback = run.minute === lastMinute ? 'complete' : frame.message ? 'sampling' : 'holding';
    }
    if (run.minute === lastMinute) pause();
    paint();
    if (justFailed && el('Run').contains(document.activeElement)) el('Inspect').focus({ preventScroll: true });
  }

  function installControls() {
    const parts = {
      sensor: ['temperature', 'buildSensor'], gateway: ['gateway', 'buildGateway'],
      display: ['chart', 'buildDisplay'], actuator: ['fan', 'buildActuator']
    };
    el('Build').addEventListener('submit', event => {
      event.preventDefault();
      const mismatch = Object.entries(parts).find(([name, [value]]) => el('Build').elements[name].value !== value);
      $$('select', el('Build')).forEach(select => {
        select.removeAttribute('aria-invalid');
        select.removeAttribute('aria-describedby');
      });
      if (mismatch) {
        const [name, [, hint]] = mismatch;
        const input = el('Build').elements[name];
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'ghBuildFeedback');
        buildFeedback = hint;
        paint();
        input.focus();
        return;
      }
      el('Build').hidden = true;
      el('Run').hidden = false;
      feedback = 'wired';
      paint();
      el('RunTitle').focus();
    });
    el('Build').addEventListener('change', event => {
      if (!event.target.hasAttribute('aria-invalid')) return;
      event.target.removeAttribute('aria-invalid');
      event.target.removeAttribute('aria-describedby');
      buildFeedback = null;
      readout('BuildFeedback', '');
    });
    el('Play').onclick = () => {
      if (needsRepair()) return;
      if (timer) {
        pause();
        if (!checkingRepair) feedback = 'paused';
        paint();
      } else {
        if (run.minute === lastMinute) reset();
        timer = setInterval(advance, 800);
        advance();
      }
    };
    el('Step').onclick = () => {
      if (needsRepair() || run.minute === lastMinute) return;
      pause();
      advance();
    };
    el('Reset').onclick = () => reset();
    el('Mode').onchange = el('Fault').onchange = () => reset();
    el('Threshold').oninput = () => {
      el('ThresholdValue').textContent = degrees(selected().threshold);
      el('Threshold').setAttribute('aria-valuetext', degrees(selected().threshold));
      drawPlot();
    };
    el('Inspect').onclick = () => el('DiagnosisTitle').focus();
    el('ReviewLog').onclick = event => {
      event.preventDefault();
      el('LogBox').focus();
    };
    el('ReturnToFault').onclick = () => el('DiagnosisTitle').focus();
    $$('[data-diagnose]', el('Diagnosis')).forEach(button => {
      button.onclick = () => {
        if (solved) return;
        const pick = button.dataset.diagnose;
        solved = pick === run.fault;
        const key = pick.charAt(0).toUpperCase() + pick.slice(1);
        diagnosisFeedback = (solved ? 'found' : 'pick') + key;
        paint();
        if (solved) el('Repair').focus();
      };
    });
    el('Repair').onclick = () => {
      run.repaired = true;
      checkingRepair = true;
      feedback = 'repaired';
      paint();
      el('Verify').focus();
    };
    el('Verify').onclick = () => {
      do { advance(); } while (checkingRepair && run.minute < lastMinute);
      el('RunTitle').focus();
    };
    el('LogBox').tabIndex = 0;
    el('LogBox').setAttribute('role', 'region');
    el('LogBox').setAttribute('aria-labelledby', 'ghLogTitle');
    new ResizeObserver(drawPlot).observe(el('Plot'));
    window.addEventListener('labtheme', drawPlot);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawPlot);
  }

  function installMedia() {
    const dialog = el('MediaDialog');
    let trigger;
    const translate = () => {
      if (!trigger) return;
      const figure = trigger.closest('figure');
      const title = $('figcaption b', figure);
      const credit = $('.gh-credit', figure);
      const link = $('figcaption a', figure);
      const localized = node => Lab.lang === 'zh' ? node.dataset.zh : node.dataset.en || node.textContent;
      el('MediaTitle').textContent = localized(title);
      el('MediaCredit').textContent = localized(credit);
      el('MediaLink').textContent = localized(link);
      el('MediaLink').href = link.href;
      const player = el('MediaContent').firstElementChild;
      if (player?.tagName === 'IFRAME') player.title = localized(title);
      if (player?.tagName === 'IMG') player.alt = localized(title);
    };
    $$('[data-media]', el('Gallery')).forEach(button => {
      button.onclick = () => {
        trigger = button;
        el('MediaContent').replaceChildren();
        const id = button.dataset.media;
        if (id === 'photo') {
          const image = document.createElement('img');
          image.src = $('img', button).src;
          el('MediaContent').append(image);
        } else if (location.protocol !== 'file:') {
          const frame = document.createElement('iframe');
          const locale = Lab.lang === 'zh' ? 'zh-CN' : 'en';
          frame.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1&playsinline=1&hl=${locale}`;
          frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
          frame.allowFullscreen = true;
          frame.referrerPolicy = 'strict-origin-when-cross-origin';
          el('MediaContent').append(frame);
        }
        translate();
        trigger.focus({ preventScroll: true });
        dialog.showModal();
      };
    });
    dialog.addEventListener('close', () => {
      el('MediaContent').replaceChildren();
      trigger?.focus();
      trigger = null;
    });
    Lab.onLang(translate);
  }

  function installQuiz() {
    const host = el('Quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const explanation = $('.explain', host);
    question.tabIndex = -1;
    explanation.tabIndex = -1;
    $('.feedback', host).setAttribute('role', 'status');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) explanation.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
  }

  function spokenRows(items) {
    return items.flatMap(item => [['en', item.en], ['zh', item.zh]])
      .filter(([, value]) => value).map(([lang, value]) => [value.trim(), lang]);
  }

  Lab.ready(() => {
    // An unpublished catalog entry is excluded from the shared topic lookup.
    const unpublished = !Lab.topic && Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    const breadcrumb = unpublished && $('.lab-nav .crumb');
    if (breadcrumb) {
      const topic = document.createElement('span');
      topic.className = 't';
      breadcrumb.append(topic);
      topic.dataset.zh = `/ ${unpublished.zh}`;
      topic.textContent = `/ ${unpublished.en}`;
      Lab.onLang(() => {
        document.title = `${L(unpublished)} · ${L(Lab.UI.home)}`;
      });
    }
    const strip = value => {
      const template = document.createElement('template');
      template.innerHTML = value;
      return template.content.textContent;
    };
    const staticTexts = $$('[data-zh], [data-zh-html], [data-nav]', document.body).map(node => {
      if (node.dataset.nav) return text(node.dataset.nav, node.dataset.navZh);
      if (node.dataset.zhHtml) return text(node.textContent, strip(node.dataset.zhHtml));
      return text(node.dataset.en || node.textContent, node.dataset.zh);
    });
    const telemetry = sunnyDay.map((_, i) => text(minuteText(i, 'en'), minuteText(i, 'zh')));
    sunnyDay.forEach((_, i) => telemetry.push(text(String(i), String(i))));
    for (let i = 18; i <= 36; i++) telemetry.push(text(`${i} °C`, `${i} °C`));
    [18, 24, 30, 36].forEach(i => telemetry.push(text(String(i), String(i))));
    const { q, done, right, wrong, nextQ, again } = Lab.UI;
    const fill = (label, values) => Object.fromEntries(['en', 'zh'].map(lang => [lang, label[lang].replace(/\{(\w+)\}/g, (_, key) => values[key])]));
    const quizUI = [right, wrong, nextQ, again];
    for (let i = 0; i <= quiz.length; i++) {
      if (i) quizUI.push(fill(q, { n: i, t: quiz.length }));
      quizUI.push(fill(done, { s: i, t: quiz.length }));
    }
    const quizTexts = quiz.flatMap(item => {
      const answer = item.options[item.answer];
      return [item.q, ...item.options, item.explain, text(wrong.en + answer.en, wrong.zh + answer.zh)];
    });
    Lab.readAll(() => [
      ...spokenRows([...staticTexts, ...Object.values(copy), ...telemetry, ...quizUI, Lab.UI.theme]),
      ...Lab.blockTexts(document.querySelector('main'))
    ]);
    if (Lab.collectAll) Lab.registerPool(spokenRows(quizTexts));
    reset();
    installControls();
    Lab.onLang(paint);
    Lab.onLang(lang => {
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', button.dataset.lang === lang));
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', copy.voice]]) {
        const button = $(selector);
        button.title = L(label);
        button.setAttribute('aria-label', L(label));
      }
    });
    installMedia();
    installQuiz();
  });
})();
