(() => {
  'use strict';

  const { $, $$, L, UI } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const copy = {
    ready: pair('Preview the layers, then inspect the finished part.', '先预览打印层，再验收完成的样件。'),
    changed: pair('Settings updated. Preview this version before you inspect it.', '设置已更新。请先预览这一版，再验收。'),
    playing: pair('Building from the print bed upward.', '从打印平台开始，一层层向上堆叠。'),
    paused: pair('Preview paused. Resume or move the slider.', '预览已暂停。可以继续播放，也可以移动滑块。'),
    scrubbing: pair('Move to the last group to inspect the finished part.', '移到最后一组，就可以验收完成的样件。'),
    finished: pair('Preview complete. The gauge is ready.', '预览完成，可以用量规验收。'),
    reset: pair('Starting settings restored. Your print log is still available.', '已恢复初始设置。试打记录仍可查看。'),
    play: pair('Play layer preview', '播放逐层预览'),
    pause: pair('Pause preview', '暂停预览'),
    resume: pair('Resume preview', '继续预览'),
    replay: pair('Replay preview', '重播预览'),
    base: pair('With the base down, the lip extends over open space.', '底座朝下时，卡槽的凸沿伸到空处，形成悬垂。'),
    baseSupport: pair('With the base down, temporary supports reach up to the lip.', '底座朝下时，临时支撑会从底部托住卡槽凸沿。'),
    end: pair('With an end down, each group repeats the same profile. This run needs no temporary support.', '端面朝下时，每组都重复同一个端面轮廓。这一方案无需临时支撑。'),
    fit: pair('Slot width', '槽宽'),
    fitPass: pair('Within tolerance', '在允许范围内'),
    fitFail: pair('Too narrow', '槽口过窄'),
    surface: pair('Lip surface', '凸沿表面'),
    surfacePass: pair('No visible sag', '未见下垂'),
    surfaceFail: pair('Visible sag', '有明显下垂'),
    hold: pair('Label hold', '夹持效果'),
    holdPass: pair('Walls hold the label steady', '夹壁能稳稳夹住标签'),
    holdFail: pair('Thin walls flex too much', '薄壁弯曲过多，夹不稳'),
    holdBlocked: pair('Slot too narrow to test the hold', '槽口过窄，无法检查夹持效果'),
    accept: pair('Accepted and logged. Try another setup to see whether it saves time or reduces waste.', '已接收并记录。再试一种设置，看看能否节省时间或减少废料。'),
    rejectSag: pair('Rejected and logged. Try supporting the lip or printing on an end.', '已退回并记录。试着给凸沿加支撑，或者让端面朝下打印。'),
    rejectWall: pair('Rejected and logged. Try the standard wall and keep the other settings the same.', '已退回并记录。试试标准壁厚，其余设置保持不变。'),
    wrongAccept: pair('One or more checks failed. Review the evidence before you decide again.', '至少有一项未通过。再看看验收结果，然后重新决定。'),
    wrongReject: pair('This part passes all three checks. Review the evidence before you decide again.', '这件样件三项都通过了。再看看验收结果，然后重新决定。'),
    latest: pair('Latest run', '最近一次'),
    previous: pair('Previous run', '上一次'),
    earlier: pair('Earlier run', '更早一次'),
    accepted: pair('Accepted', '已接收'),
    rejected: pair('Rejected', '已退回'),
    faster: pair('The latest run was faster.', '最近一次试打更快。'),
    slower: pair('The latest run took longer.', '最近一次试打更慢。'),
    sameTime: pair('The two latest runs took the same time.', '最近两次试打耗时相同。'),
    lessWaste: pair('It produced less waste.', '这一次产生的废料更少。'),
    moreWaste: pair('It produced more waste.', '这一次产生的废料更多。'),
    sameWaste: pair('Both produced the same amount of waste.', '两次试打产生的废料一样多。'),
    hub: pair('Explore Labor Education topics', '浏览劳动课程'),
    standard: pair('Production Labor · Exploring and Applying New Technology', '生产劳动 · 新技术体验与应用'),
    voice: pair('Read-aloud voice', '朗读声音'),
    unavailable: pair('Audio is unavailable for this text in this browser.', '此浏览器暂时无法朗读这段文字。'),
    full: pair('Full screen', '全屏'),
    exitFull: pair('Exit full screen', '退出全屏')
  };

  const questions = [
    {
      q: pair('Which step tells the printer where to move its nozzle on each layer?', '哪一步会为每一层规划喷嘴的移动路线？'),
      options: [pair('Slicing the model', '给模型切片'), pair('Measuring the finished slot', '测量成品的槽宽'), pair('Drawing the label artwork', '设计标签的图案')],
      answer: 0,
      explain: pair('The slicer reads the 3D model and print settings to generate a toolpath for each layer.', '切片软件读取三维模型和打印设置，为每一层生成打印路径。')
    },
    {
      q: pair('What does the 2.6 mm dimension on the end view refer to?', '端面图上标注的 2.6 毫米指什么？'),
      options: [pair('Label thickness', '标签的厚度'), pair('Designed slot width', '卡槽的设计宽度'), pair('Stand height', '标签架的高度')],
      answer: 1,
      explain: pair('The arrow spans the opening at the lip. The label is 2.2 mm thick, so the design leaves a little clearance.', '尺寸箭头跨过槽口。标签厚 2.2 毫米，因此设计时留了一点空隙。')
    },
    {
      q: pair('How does a fused filament printer build a part?', '熔融丝材打印机怎样制作零件？'),
      options: [pair('It cuts the part out of a solid block.', '从实心材料块中切出零件。'), pair('It fills a mold all at once.', '一次把材料灌满模具。'), pair('It lays down softened filament one layer at a time.', '把软化的丝材一层层铺出来。')],
      answer: 2,
      explain: pair('A heated nozzle deposits the plastic along planned paths. The stacked layers form the part.', '热喷嘴沿规划好的路线挤出塑料。打印层叠在一起，形成零件。')
    },
    {
      q: pair('Why can turning this stand on an end remove the need for support?', '这个标签架为什么端面朝下打印时可以省去支撑？'),
      options: [pair('Its footprint repeats from layer to layer.', '每层的轮廓相同，下面一层能托住上面一层。'), pair('The plastic cools before it reaches the nozzle.', '塑料到达喷嘴前就已经冷却。'), pair('The slot becomes wider in the digital model.', '三维模型里的卡槽变宽了。')],
      answer: 0,
      explain: pair('With an end down, the lip is part of the same profile from the first layer onward. With the base down, the lip projects over an open space.', '端面朝下时，从第一层开始，凸沿就在每层重复的轮廓里。底座朝下时，凸沿会伸到空处。')
    },
    {
      q: pair('What trade-off comes with adding supports for the lip?', '给凸沿加临时支撑有什么利弊？'),
      options: [pair('It always saves both time and plastic.', '一定能同时节省时间和塑料。'), pair('It helps prevent sag, but adds print time and material to remove.', '有助于防止下垂，但会增加打印时间，打印后还要拆掉支撑。'), pair('It makes it unnecessary to inspect the part.', '有了支撑就可以省去验收。')],
      answer: 1,
      explain: pair('A temporary structure holds up the overhang while it prints. That structure takes time and plastic to build and is removed afterward.', '打印时，临时结构托住悬垂部分。造支撑要花时间和耗材，打印完成后还要拆掉。')
    },
    {
      q: pair('The allowed slot width is 2.4 to 2.8 mm. A gauge reads exactly 2.4 mm. What does the size check show?', '允许的槽宽为 2.4 到 2.8 毫米。量规测得刚好 2.4 毫米。尺寸检查结果是什么？'),
      options: [pair('The slot is too wide.', '槽口过宽。'), pair('The slot is too narrow.', '槽口过窄。'), pair('The slot passes the size check.', '卡槽通过尺寸检查。')],
      answer: 2,
      explain: pair('Both limits are included. A slot measuring 2.4 mm passes the size check, and the other checks still apply.', '允许范围包含上下限。宽度为 2.4 毫米的卡槽通过尺寸检查，还要继续做另外两项检查。')
    },
    {
      q: pair('An end-down part passes the slot and surface checks, but the thin walls flex. What is the clearest next test?', '端面朝下打印的样件通过了槽宽和外观检查，但薄壁弯曲过多。接下来怎样试打才能看清原因？'),
      options: [pair('Keep the orientation and support setting, and try the standard wall.', '保持摆放方向和支撑设置，改用标准壁厚。'), pair('Change orientation, wall thickness and support in the same run.', '同时改动摆放方向、壁厚和支撑。'), pair('Accept it because two checks passed.', '因为已经通过两项检查，就接收样件。')],
      answer: 0,
      explain: pair('Changing only the wall thickness helps show whether it improves the hold. Inspect the new part against all three criteria.', '只改壁厚，才能看清加厚后夹持效果是否变好。新样件仍要按同样的三项标准验收。')
    },
    {
      q: pair('What must happen before you measure a real printed part in a makerspace?', '在创客空间测量真实的打印样件前，要先做什么？'),
      options: [pair('Reach in as soon as the nozzle stops moving.', '喷嘴一停就伸手进去。'), pair('Wait for cool-down and let the trained operator remove the part and supports.', '等设备冷却，由受过培训的操作人员取下样件并拆除支撑。'), pair('Hold the part steady while the nozzle adds its last layer.', '趁喷嘴还在打印最后一层时，用手扶稳零件。')],
      answer: 1,
      explain: pair('The nozzle and print bed can burn skin. Keep clear and wait for the operator to confirm the part is safe to handle.', '喷嘴和打印平台可能烫伤皮肤。请保持距离，等操作人员确认样件可以安全触摸后再测量。')
    }
  ];

  const totalGroups = 12;
  const slotMin = 24;
  const slotMax = 28;
  const settings = ['orientation', 'wall', 'support'].map(id => $('#print-' + id));
  const [orientation, wall, supports] = settings;
  const layer = $('#print-layer');
  const playButton = $('#print-play');
  const inspectButton = $('#print-inspect');
  const quiz = $('#print-quiz');
  const log = $('#print-runs');
  const progress = $('#print-progress');
  const confirmation = $('#print-decision');
  let group = 0;
  let timer = null;
  let progressMessage = copy.ready;
  let decision = null;
  let inspected = false;
  let runs = [];
  let narration = 0;

  function evaluate(orientation, wall, supports) {
    const onEnd = orientation === 'end';
    const thick = wall === 'standard';
    const hasSupport = !onEnd && supports === 'auto';
    const hasSag = !onEnd && !hasSupport;
    const width = onEnd ? 26 : hasSupport ? 24 : 21;
    const supportGrams = hasSupport ? 1.2 : 0;
    const fit = width >= slotMin && width <= slotMax;
    const holds = thick && fit;
    return {
      orientation, wall, supports, width, hasSupport, hasSag, supportGrams,
      thickness: thick ? 2 : 1.2,
      time: (thick ? 19 : 16) + (onEnd ? 3 : 0) + (hasSupport ? 7 : 0),
      grams: (thick ? 9 : 8) + supportGrams,
      fit, holds,
      passes: fit && holds && !hasSag
    };
  }

  const getResult = () => evaluate(...settings.map(control => control.value));
  const wasteOf = result => result.passes ? result.supportGrams : result.grams;
  function text(el) {
    if (!el) return '';
    if (el.dataset[Lab.lang]) return el.dataset[Lab.lang].trim();
    const copy = el.cloneNode(true);
    $$('rt, rp, .py', copy).forEach(node => node.remove());
    return copy.textContent.trim();
  }

  function put(id, value) {
    const node = $('#print-' + id);
    if (node.textContent !== L(value)) node.textContent = L(value);
  }
  const minutes = ({ time }) => pair(time + ' min', time + ' 分钟');
  const mass = value => pair(value.toFixed(1) + ' g', value.toFixed(1) + ' 克');
  const widthOf = ({ width }) => pair((width / 10).toFixed(1) + ' mm', (width / 10).toFixed(1) + ' 毫米');
  const layerCount = n => pair(`Group ${n} of ${totalGroups}`, `第 ${n} 组 / 共 ${totalGroups} 组`);
  const estimateValues = result => [minutes(result), mass(result.grams), mass(result.supportGrams)];
  const statusTitle = (pass, phrase) => pair(`${pass ? 'Pass' : 'Fail'} · ${phrase.en}`, `${pass ? '通过' : '未通过'} · ${phrase.zh}`);
  const checks = result => [
    [result.fit, copy.fit, statusTitle(result.fit, result.fit ? copy.fitPass : copy.fitFail), widthOf(result)],
    [!result.hasSag, copy.surface, statusTitle(!result.hasSag, result.hasSag ? copy.surfaceFail : copy.surfacePass)],
    [result.holds, copy.hold, statusTitle(result.holds, result.holds ? copy.holdPass : result.fit ? copy.holdFail : copy.holdBlocked)]
  ];

  function make(tag, value, className) {
    const node = document.createElement(tag);
    node.textContent = L(value);
    if (className) node.className = className;
    return node;
  }

  function renderPreview() {
    put('layer-count', layerCount(group));
    layer.value = group;
    layer.setAttribute('aria-valuetext', L(layerCount(group)));
    put('play', timer !== null ? copy.pause : group === totalGroups ? copy.replay : group ? copy.resume : copy.play);
    put('progress', progressMessage);
    inspectButton.disabled = group !== totalGroups;
    PrintDrawing.showBuild($('#print-build-art'), getResult(), group, totalGroups);
  }

  function renderSettings(result) {
    put('prediction', result.orientation === 'end' ? copy.end : result.hasSupport ? copy.baseSupport : copy.base);
    const estimates = estimateValues(result);
    ['time', 'material', 'waste'].forEach((id, i) => put(id, estimates[i]));
  }

  function renderInspection(result) {
    $('#print-inspection-result').hidden = !inspected;
    $('#print-inspection-empty').hidden = inspected;
    if (!inspected) return;
    $('#print-needle').style.left = ((result.width - 20) / 12 * 100) + '%';
    $('#print-checks').replaceChildren(...checks(result).map(([pass, name, status, width]) => {
      const row = make('li');
      row.append(make('strong', name));
      if (width) row.append(make('div', width));
      row.append(make('div', status, pass ? 'print-pass' : 'print-fail'));
      return row;
    }));
    put('decision', decision?.message);
    confirmation.className = decision ? (decision.correct ? 'print-pass' : 'print-fail') : '';
  }

  function runMetrics(result) {
    const { time, grams } = result;
    const waste = wasteOf(result).toFixed(1);
    return pair(
      `${time} min · ${grams.toFixed(1)} g total · ${waste} g waste`,
      `${time} 分钟 · 总耗材 ${grams.toFixed(1)} 克 · 废料 ${waste} 克`
    );
  }

  function runSetup(result) {
    const chosen = [result.orientation, result.wall, result.supports];
    const options = settings.map((control, i) => $$('option', control).find(option => option.value === chosen[i]));
    return pair(...['en', 'zh'].map(lang => options.map(option => option.dataset[lang]).join(' · ')));
  }

  function comparisonLines() {
    if (runs.length < 2) return [];
    const [latest, previous] = runs;
    const waste = wasteOf(latest) - wasteOf(previous);
    return [
      latest.time < previous.time ? copy.faster : latest.time > previous.time ? copy.slower : copy.sameTime,
      waste < 0 ? copy.lessWaste : waste > 0 ? copy.moreWaste : copy.sameWaste
    ];
  }

  function renderLog() {
    log.hidden = !runs.length;
    $('#print-log-empty').hidden = !!runs.length;
    log.replaceChildren(...runs.map((result, i) => {
      const row = make('li');
      row.append(
        make('strong', [copy.latest, copy.previous, copy.earlier][i]),
        make('p', runSetup(result)),
        make('p', runMetrics(result)),
        make('p', result.passes ? copy.accepted : copy.rejected, result.passes ? 'print-pass' : 'print-fail')
      );
      return row;
    }));
    const comparison = $('#print-comparison');
    const lines = comparisonLines();
    comparison.hidden = !lines.length;
    comparison.replaceChildren(...lines.map((line, i) => make('span', (i ? ' ' : '') + L(line))));
  }

  function pause() {
    clearInterval(timer);
    timer = null;
  }

  function render() {
    const result = getResult();
    renderSettings(result);
    renderPreview();
    renderInspection(result);
    renderLog();
  }

  function restart(message) {
    pause();
    group = 0;
    inspected = false;
    decision = null;
    progressMessage = message;
    render();
  }

  function decide(accepted) {
    const result = getResult();
    const correct = accepted === result.passes;
    const message = correct
      ? (accepted ? copy.accept : result.hasSag ? copy.rejectSag : copy.rejectWall)
      : (accepted ? copy.wrongAccept : copy.wrongReject);
    decision = { correct, message };
    if (correct) {
      runs = [result, ...runs.filter(run =>
        run.orientation !== result.orientation || run.wall !== result.wall || run.supports !== result.supports
      )].slice(0, 3);
      renderLog();
    }
    renderInspection(result);
  }

  settings.forEach(control => control.addEventListener('change', () => restart(copy.changed)));
  layer.addEventListener('input', () => {
    pause();
    group = Number(layer.value);
    if (group !== totalGroups && inspected) {
      inspected = false;
      decision = null;
      renderInspection(getResult());
    }
    progressMessage = group === totalGroups ? copy.finished : copy.scrubbing;
    renderPreview();
  });
  playButton.addEventListener('click', () => {
    if (timer !== null) {
      pause();
      progressMessage = copy.paused;
    } else {
      if (group === totalGroups) restart(copy.ready);
      progressMessage = copy.playing;
      timer = setInterval(() => {
        group++;
        if (group === totalGroups) {
          pause();
          progressMessage = copy.finished;
        }
        renderPreview();
      }, 260);
    }
    renderPreview();
  });
  inspectButton.addEventListener('click', () => {
    inspected = true;
    renderInspection(getResult());
    $('#print-inspection-title').focus();
  });
  $('#print-accept').addEventListener('click', () => decide(true));
  $('#print-revise').addEventListener('click', () => decide(false));
  $('#print-reset').addEventListener('click', () => {
    settings.forEach(control => { control.value = [...control.options].find(option => option.defaultSelected)?.value ?? control.options[0].value; });
    restart(copy.reset);
    orientation.focus();
  });

  Lab.quiz(quiz, questions, { count: questions.length });
  const questionText = $('.qtext', quiz);
  questionText.tabIndex = -1;
  const feedback = $('.feedback', quiz);
  const explanation = $('.explain', quiz);
  feedback.id = 'print-quiz-feedback';
  explanation.id = 'print-quiz-explanation';
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-atomic', 'true');
  const next = $('.qnext', quiz);
  next.setAttribute('aria-describedby', feedback.id + ' ' + explanation.id);
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) next.focus();
    if (event.target === next) questionText.focus();
  });

  const footer = $('.lab-footer');
  const topic = Lab.subject.all.find(entry => entry.id === document.body.dataset.topic);
  // Use shared clips and browser speech until the content PC publishes this lesson's manifests.
  // Keep the lesson ID available for the read-aloud collector.
  const lessonId = Lab.lessonId;
  try {
    Lab.lessonId = '';
    Lab.recordings();
  } finally {
    Lab.lessonId = lessonId;
  }
  if (!Lab.topic && topic) {
    // This page can be opened before the catalog is published.
    Lab.topic = topic;
    const trail = make('span', '/ ', 't');
    const title = make('span', topic.en);
    title.dataset.zh = topic.zh;
    trail.append(title);
    $('.lab-nav .crumb').append(trail);
    Lab.translate(trail);
  }
  if (!footer.querySelector('.pn')) {
    const links = make('div', '', 'pn');
    const home = make('a', copy.hub.en, 'card');
    home.href = '../index.html#labor';
    home.dataset.labLink = '';
    home.dataset.zh = copy.hub.zh;
    links.append(home);
    footer.prepend(links);
    Lab.translate(footer);
  }
  if (footer.querySelector('p')) footer.querySelector('p').remove();
  const footerStandard = make('p', copy.standard);
  footer.append(footerStandard);
  const photo = $('.print-photo img');
  const photoAlt = pair(photo.alt, photo.dataset.altZh);
  const supportButtons = [[ $('.lab-voice'), copy.voice ], [ $('.lab-theme'), UI.theme ]];

  function updateLanguage() {
    narration++;
    render();
    $$('.print-audio-status').forEach(note => { note.hidden = true; note.textContent = L(copy.unavailable); });
    photo.alt = L(photoAlt);
    footerStandard.textContent = L(copy.standard);
    for (const [button, label] of supportButtons) {
      button.title = L(label);
      button.setAttribute('aria-label', L(label));
    }
    $('.lab-nav .home').setAttribute('aria-label', L(UI.home));
    $('.lab-nav .crumb a').setAttribute('aria-label', L(Lab.subject));
    $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    if (topic) document.title = L(topic) + ' · ' + L(UI.home);
  }

  function readLines(lines, note) {
    const ticket = ++narration;
    Lab.stopSpeech();
    const phrases = lines.filter(Boolean);
    $$('.print-audio-status').forEach(note => { note.hidden = true; });
    const readNext = i => {
      if (ticket !== narration || i >= phrases.length) return;
      Lab.speak(phrases[i], { onend: played => {
        if (ticket !== narration) return;
        if (played) readNext(i + 1);
        else if (!window.speechSynthesis?.getVoices().length && !Lab.recordingUrl(phrases[i])) note.hidden = false;
      } });
    };
    readNext(0);
  }

  const settingsLines = () => [
    ...settings.flatMap(control => [text(control.labels[0]), text(control.selectedOptions[0])]),
    text($('#print-prediction')),
    ...$$('#print-estimates dt, #print-estimates dd').map(text),
    text($('#print-layer-count')), text(progress)
  ];
  const inspectionLines = () => inspected
    ? [...$$('#print-checks li > *').map(text), text(confirmation)]
    : [text($('#print-inspection-empty'))];
  const logLines = () => runs.length
    ? [...$$('#print-runs li > *').map(text), ...comparisonLines().map(L)]
    : [text($('#print-log-empty'))];
  function quizLines() {
    const prompt = questionText.cloneNode(true);
    $('small', prompt)?.remove();
    return [
      text($('small', questionText)), text(prompt),
      ...$$('.opt, .feedback, .explain', quiz).map(text),
      next.style.display === 'none' ? '' : text(next)
    ];
  }
  for (const [id, lines] of [['settings', settingsLines], ['inspection', inspectionLines], ['log', logLines], ['quiz', quizLines]]) {
    const button = $(`#print-${id}-read`);
    const note = make('p', copy.unavailable, 'print-audio-status');
    note.hidden = true;
    note.setAttribute('role', 'status');
    // Keep feedback inside the card, outside its row of buttons.
    (button.closest('.print-actions') || button).after(note);
    button.addEventListener('click', () => readLines(lines(), note));
  }

  PrintDrawing.showCover($('#print-cover-art'));
  PrintDrawing.showSketch($('#print-sketch'));
  Lab.onLang(updateLanguage);

  const translatedElements = () =>
    $$('.print-skip, .print-hero [data-zh], main [data-zh], .lab-nav [data-zh], .lab-footer [data-zh]');
  Lab.readAll(() => {
    const current = [
      ...translatedElements().map(text), ...supportButtons.map(([, label]) => L(label)),
      L(photoAlt), text(footerStandard), text(playButton), L(copy.unavailable), L(copy.full), L(copy.exitFull),
      ...settingsLines(), ...inspectionLines(), ...logLines(), ...quizLines()
    ].map(value => [value, Lab.lang]);
    const pinyin = $('.lab-py');
    if (pinyin && !pinyin.hidden) current.push([text(pinyin), 'zh'], [pinyin.title, 'zh']);
    return [...current, ['EN', 'en'], ['中文', 'zh']];
  });

  if (Lab.collectAll && Lab.registerPool) {
    const wrong = q => pair(UI.wrong.en + q.options[q.answer].en, UI.wrong.zh + q.options[q.answer].zh);
    const quizStatus = Array.from({ length: questions.length + 1 }, (_, i) => pair(
      UI.done.en.replace('{s}', i).replace('{t}', questions.length),
      UI.done.zh.replace('{s}', i).replace('{t}', questions.length)
    ));
    const questionNumbers = questions.map((_, i) => pair(
      UI.q.en.replace('{n}', i + 1).replace('{t}', questions.length),
      UI.q.zh.replace('{n}', i + 1).replace('{t}', questions.length)
    ));
    const presets = ['base', 'end'].flatMap(direction =>
      ['thin', 'standard'].flatMap(thickness => ['off', 'auto'].map(support => evaluate(direction, thickness, support)))
    );
    const phrases = [
      ...Object.values(copy), UI.right, UI.nextQ, UI.again, ...quizStatus, ...questionNumbers,
      ...questions.flatMap(q => [q.q, ...q.options, q.explain, wrong(q)]),
      ...Array.from({ length: totalGroups + 1 }, (_, n) => layerCount(n)),
      ...presets.flatMap(result => [
        runSetup(result), runMetrics(result), ...estimateValues(result),
        ...checks(result).flatMap(([, name, status, width]) => width ? [name, status, width] : [name, status])
      ])
    ];
    Lab.registerPool(() => [
      ...phrases, photoAlt, UI.theme,
      ...translatedElements().map(node => node.dataset)
    ].flatMap(phrase => [[phrase.en, 'en'], [phrase.zh, 'zh']]));
  }
})();
