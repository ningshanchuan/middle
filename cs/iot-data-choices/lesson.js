(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const copy = {
    rawShape: text('Saved format: four time-stamped readings.', '保存格式：四条带时间的读数。'),
    avgShape: text('One saved record: date and daily average (26 °C).', '只保存一条记录：日期和日均温度（26 °C）。'),
    noHistory: text('No history is saved with this setting.', '当前设置不保存历史记录。'),
    expired: text('The record has expired.', '这份记录已过期。'),
    rawLocal: text('Can open all four readings in the local log.', '可以在本地记录中查看四条读数。'),
    avgLocal: text('Can open the daily average of 26 °C in the local log.', '可以在本地记录中查看当天的平均值 26 °C。'),
    rawCloud: text('The service stores four readings. Authorized staff can view them.', '云服务保存四条读数，获得授权的人员可以查看。'),
    avgCloud: text('The service stores the 26 °C average. Authorized staff can view it.', '云服务保存平均值 26 °C，获得授权的人员可以查看。'),
    localOnly: text('No remote history. The record stays on the device.', '无法远程查看历史记录。这份记录只保存在设备上。'),
    restricted: text('No public access.', '公众无法查看。'),
    publicAvg: text('Anyone can see the 26 °C daily average.', '任何人都可以看到当天的平均值 26 °C。'),
    unavailable: text('Unavailable during the cloud outage.', '云服务中断期间无法访问。'),
    fanLocal: text('On. The local controller can read 30 °C and run the rule.', '已开启。本地控制器读取 30 °C，并执行控制规则。'),
    fanLocalOffline: text('On during the outage. The local controller still receives the live 30 °C reading.', '中断期间仍能开启。本地控制器仍能收到 30 °C 的实时读数。'),
    fanCloud: text('On. The cloud receives the live 30 °C reading and sends a command back.', '已开启。云端收到 30 °C 的实时读数后，将开启指令发给控制器。'),
    fanStopped: text('Automatic control unavailable. A person on site needs to check the fan.', '自动控制不可用，需要现场人员检查风扇。'),
    auto: text('Ready to install verified updates when available.', '有经验证的更新时，设备会自动安装。'),
    autoOffline: text('Automatic updates are enabled. This model waits for the cloud service to return.', '自动更新已启用。这个模型会等云服务恢复后再检查更新。'),
    paused: text('Paused. Available patches wait until updates resume.', '更新已暂停，已有的补丁要等恢复更新后才能安装。'),
    ended: text('Security support ended. Plan to replace the device before continued connected use.', '安全支持已结束。如需继续联网使用，应先计划更换设备。'),
    today: text('Same day', '当天'),
    oneDay: text('After 1 day', '1 天后'),
    days: text('After {n} days', '{n} 天后'),
    progress: text('{n} of 4 checks passed', '已通过 {n} 项，共 4 项'),
    complete: text('4 of 4 checks passed. Restore cloud service to see what comes back.', '已通过全部 4 项检查。恢复云服务，看看哪些功能会恢复。'),
    passed: text('Passed', '已通过'),
    pending: text('Still to do', '待完成'),
    resetSettings: text('Device settings restored.', '已恢复设备的初始设置。'),
    chooseFields: text('Choose the fields you need to calculate and label the daily average.', '请选择计算当天平均温度及标明日期所需的字段。'),
    fieldsGood: text('Correct. Temperature, unit, and date let you calculate and label the daily average.', '正确。温度、单位和日期足以计算当天的平均温度，并标明它属于哪一天。'),
    fieldsMissing: text('Include temperature and its unit so the number has meaning, and the date so you can group the readings by day.', '请选上温度和单位，这样数字才有明确的含义。再选上日期，才能按天归类读数。'),
    fieldsExtra: text('Remove the badge numbers and audio. Those fields can expose information about people, and the average needs only temperature, unit, and date.', '请去掉门禁卡编号和录音。这两类字段可能暴露个人信息，计算日平均温度只需要温度、单位和日期。'),
    fieldsCleared: text('Choices cleared.', '已清除选择。'),
    gatewayPrompt: text('Choose a gateway to test whether the sensor message can be read.', '选一个网关，测试它能否读懂传感器消息。'),
    gatewayOK: text('Message understood. The gateway can relay the temperature, unit, and date.', '消息读取成功。这个网关可以转发温度、单位和日期。'),
    gatewayFail: text('Message unreadable. Choose a compatible gateway, or test a translator that understands both formats.', '无法读取消息。请选择兼容的网关，或测试能识别两种格式的转换工具。'),
    voice: text('Read-aloud voice', '朗读声音')
  };

  function question(en, zh, options, answer, explanation) {
    return { q: text(en, zh), options: options.map(pair => text(...pair)), answer, explain: text(...explanation) };
  }

  const quiz = [
    ...window.iotDataQuiz,
    question('The chart shows 22, 24, 28, and 30 °C. The device keeps just the average. What will its stored record say?', '图中四次读数为 22、24、28、30 °C。设备只保存平均值。记录里有什么？', [
      ['A daily average of 24 °C', '当天平均值 24 °C'], ['A daily maximum of 30 °C', '当天最高值 30 °C'],
      ['A daily average of 26 °C', '当天平均值 26 °C'], ['Four time-stamped readings', '四条带时间的读数']
    ], 2, ['Add the four numbers and divide by four: (22 + 24 + 28 + 30) ÷ 4 = 26. The saved average is 26 °C. The summary has no separate entry for 30 °C.', '把四个数相加再除以 4：（22＋24＋28＋30）÷ 4＝26。保存的平均值是 26 °C。汇总记录里没有单独的 30 °C 这一项。']),
    question('The cloud service is down. Which design can still turn the fan on at the temperature threshold?', '云服务中断了。哪种方案仍能在达到温度阈值时开启风扇？', [
      ['The cloud alone reads the sensor and commands the fan', '只能由云端读取传感器并指挥风扇'],
      ['The local controller reads the sensor and commands the fan', '本地控制器能读取传感器并指挥风扇'],
      ['The public page redraws yesterday’s chart', '公开页面重绘昨天的图表'], ['The cloud stores readings for an extra day', '云端多保存一天的读数']
    ], 1, ['The local controller has both the live reading and the rule. It can send the command even while the remote dashboard is unavailable.', '本地控制器能收到实时读数，也保存了控制规则。即使远程平台无法访问，它也能发出指令。']),
  ];

  function write(id, label, state = '') {
    const node = document.getElementById(id);
    const translation = L(label);
    if (node.dataset.rendered !== translation) {
      node.textContent = translation;
      node.dataset.rendered = translation;
    }
    if (node.dataset.state !== state) node.dataset.state = state;
  }

  const fill = (label, n) => text(label.en.replace('{n}', n), label.zh.replace('{n}', n));
  const ageLabel = age => age === 0 ? copy.today : age === 1 ? copy.oneDay : fill(copy.days, age);

  function installSimulator() {
    const form = $('#sensor-settings');
    const ageInput = $('#record-age');
    const marks = $$('#mission-list .idc-mark');
    let testedOffline = false;

    function render(changed) {
      const { format, sharing, retention, updates, control, network } = form.elements;
      const age = Number(ageInput.value);
      const days = Number(retention.value);
      const average = format.value === 'average';
      const online = network.value === 'up';
      const localFan = control.value === 'local';
      const publiclyShared = sharing.value === 'public';
      const localOnly = sharing.value === 'local';
      const missing = days === 0 ? copy.noHistory : age >= days ? copy.expired : null;
      const localRecord = missing || (average ? copy.avgLocal : copy.rawLocal);
      const cloudRecord = missing || (localOnly ? copy.localOnly : !online ? copy.unavailable : average ? copy.avgCloud : copy.rawCloud);
      const publicRecord = missing || (!publiclyShared ? copy.restricted : !online ? copy.unavailable : copy.publicAvg);
      const fan = localFan ? (online ? copy.fanLocal : copy.fanLocalOffline) : online ? copy.fanCloud : copy.fanStopped;
      const auto = updates.value === 'auto';
      const update = auto && !online ? copy.autoOffline : copy[updates.value];

      $('#sample-bars').classList.toggle('has-average', !missing && average);
      write('record-shape', missing || (average ? copy.avgShape : copy.rawShape));
      write('age-value', ageLabel(age));
      ageInput.setAttribute('aria-valuetext', L(ageLabel(age)));
      write('local-record', localRecord);
      write('cloud-record', cloudRecord);
      write('public-record', publicRecord);
      write('fan-state', fan, localFan || online ? 'good' : 'warn');
      write('update-state', update, auto ? '' : 'warn');

      testedOffline = localFan && (!online || testedOffline);
      const passed = [publiclyShared && average && days > 0, days === 1, auto, testedOffline];
      marks.forEach((mark, i) => {
        mark.classList.toggle('is-done', passed[i]);
        const status = passed[i] ? '✓' : '–';
        if (mark.textContent !== status) mark.textContent = status;
        mark.setAttribute('aria-hidden', 'false');
        mark.setAttribute('role', 'img');
        mark.setAttribute('aria-label', L(passed[i] ? copy.passed : copy.pending));
      });
      const score = passed.filter(Boolean).length;
      write('mission-score', score === marks.length ? copy.complete : fill(copy.progress, score));
      const responses = {
        format: [localRecord, cloudRecord],
        sharing: [cloudRecord, publicRecord],
        retention: [localRecord],
        age: [localRecord],
        control: [fan],
        network: [fan, cloudRecord],
        updates: [update],
        reset: [copy.resetSettings]
      };
      const feedback = responses[changed] || [];
      $('#audit-announcement').textContent = feedback.map(L).join(' ');
    }

    form.addEventListener('change', event => {
      if (event.target !== ageInput) render(event.target.name);
    });
    ageInput.addEventListener('input', () => render());
    ageInput.addEventListener('change', () => render('age'));
    form.addEventListener('reset', () => {
      testedOffline = false;
      requestAnimationFrame(() => render('reset'));
    });
    Lab.onLang(() => render());
  }

  function installExercises() {
    const fields = $('#field-audit');
    const gateways = $('#gateway-test');
    let fieldFeedback = '';
    function showFields() {
      const neutral = !fieldFeedback || fieldFeedback === 'fieldsCleared';
      write('field-answer', copy[fieldFeedback] || copy.chooseFields, neutral ? '' : fieldFeedback === 'fieldsGood' ? 'good' : 'warn');
    }
    fields.addEventListener('submit', event => {
      event.preventDefault();
      const { temperature, day, badge, audio } = fields.elements;
      fieldFeedback = badge.checked || audio.checked ? 'fieldsExtra' : temperature.checked && day.checked ? 'fieldsGood' : 'fieldsMissing';
      showFields();
    });
    fields.addEventListener('change', () => {
      fieldFeedback = '';
      showFields();
    });
    fields.addEventListener('reset', () => {
      fieldFeedback = 'fieldsCleared';
      showFields();
    });

    function showGateway() {
      const selected = $('input:checked', gateways)?.value;
      const success = selected === 'matched';
      write('gateway-answer', !selected ? copy.gatewayPrompt : success ? copy.gatewayOK : copy.gatewayFail, !selected ? '' : success ? 'good' : 'warn');
    }
    gateways.addEventListener('change', showGateway);
    Lab.onLang(() => { showFields(); showGateway(); });
  }

  function plain(node) {
    const clone = node.cloneNode(true);
    clone.querySelectorAll('rt, rp, .py').forEach(part => part.remove());
    return clone.textContent.trim();
  }

  function speakParts(parts) {
    const lines = parts.filter(Boolean);
    const lang = Lab.lang;
    function next(i) {
      if (i < lines.length && Lab.lang === lang) Lab.speak(lines[i], { lang, onend: ok => { if (ok) next(i + 1); } });
    }
    next(0);
  }

  function installQuiz() {
    const host = $('#data-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const prompt = $('.qtext', host);
    const explanation = $('.explain', host);
    const feedback = $('.feedback', host);
    prompt.tabIndex = explanation.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        feedback.classList.toggle('idc-right', event.target.classList.contains('right'));
        feedback.classList.toggle('idc-wrong', event.target.classList.contains('wrong'));
        explanation.focus();
      }
      if (event.target.closest('.qnext')) prompt.focus();
    });
    $('#read-quiz').addEventListener('click', () => {
      const content = prompt.cloneNode(true);
      const counter = $('small', content);
      const parts = counter ? [plain(counter)] : [];
      counter?.remove();
      parts.push(plain(content));
      parts.push(...$$('.opt, .feedback, .explain', host).map(plain));
      speakParts(parts);
    });
  }

  function enrollReadAloud() {
    const main = $('#data-choices');
    const scope = '[data-topic="iot-data-choices"]';
    const rows = labels => labels.flatMap(label => [['en', label.en], ['zh', label.zh]])
      .filter(([, value]) => value?.trim()).map(([lang, value]) => [value.trim(), lang]);
    const strip = value => {
      const template = document.createElement('template');
      template.innerHTML = value;
      return template.content.textContent;
    };
    const staticCopy = $$(`${scope} [data-zh], ${scope} [data-zh-html], ${scope} [data-nav]`).map(node => {
      if (node.dataset.nav) return text(node.dataset.nav, node.dataset.navZh);
      if (node.dataset.zhHtml) return text(strip(node.dataset.enHtml || node.innerHTML), strip(node.dataset.zhHtml));
      return text(node.dataset.en || plain(node), node.dataset.zh);
    });
    const { q, done, right, wrong, nextQ, again, theme } = Lab.UI;
    const renderLabel = (label, values) => text(...['en', 'zh'].map(lang => label[lang].replace(/\{(\w+)\}/g, (_, key) => values[key])));
    const quizUI = [right, wrong, nextQ, again, theme];
    for (let i = 0; i <= quiz.length; i++) {
      if (i) quizUI.push(renderLabel(q, { n: i, t: quiz.length }));
      quizUI.push(renderLabel(done, { s: i, t: quiz.length }));
    }
    const quizCopy = quiz.flatMap(item => {
      const answer = item.options[item.answer];
      return [item.q, ...item.options, item.explain, text(wrong.en + answer.en, wrong.zh + answer.zh)];
    });
    const values = Array.from({ length: 9 }, (_, age) => ageLabel(age));
    for (let i = 0; i < 4; i++) values.push(fill(copy.progress, i));
    $$('.idc-bars li').forEach(node => {
      const [reading, hour] = [...node.children].filter(part => part.textContent).map(plain);
      values.push(text(reading, reading), text(hour, hour), text(`${reading} ${hour}`, `${reading} ${hour}`));
    });
    Lab.readAll(() => [
      ...rows([...staticCopy, ...Object.values(copy).filter(label => !label.en.includes('{n}')), ...values, ...quizUI, ...quizCopy]),
      ...Lab.blockTexts($('.idc-hero')), ...Lab.blockTexts(main)
    ]);
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(quizCopy));
  }

  Lab.ready(() => {
    const title = Lab.topic || Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    // The curriculum section above supplies a bilingual version of the catalog's standard.
    const footerStandard = $('.lab-footer > p');
    if (footerStandard) footerStandard.hidden = true;
    if (!Lab.topic && title) {
      const breadcrumb = document.createElement('span');
      breadcrumb.className = 't';
      breadcrumb.textContent = `/ ${title.en}`;
      breadcrumb.dataset.zh = `/ ${title.zh}`;
      $('.lab-nav .crumb')?.append(breadcrumb);
    }
    const publishedSite = /(^|\.)shanchuan\.org$/.test(location.hostname);
    if (publishedSite && !Lab.subject?.topics?.some(topic => topic.id === 'iot-sensor-loop')) {
      $('#sensor-prerequisite').hidden = true;
    }
    installSimulator();
    installExercises();
    installQuiz();
    enrollReadAloud();
    $('#read-hint').addEventListener('click', () => speakParts($$('#audit-hint b, #audit-hint p').map(plain)));
    Lab.onLang(lang => {
      if (title) document.title = `${L(title)} · ${L(Lab.UI.home)}`;
      $('#microbit-guide').href = lang === 'zh' ?
        'https://microbit.org/zh-cn/get-started/features/data-logging/' :
        'https://microbit.org/get-started/features/data-logging/';
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', copy.voice]]) {
        const button = $(selector);
        if (button) {
          button.title = L(label);
          button.setAttribute('aria-label', L(label));
        }
      }
    });
  });
})();
