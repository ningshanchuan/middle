(() => {
  'use strict';

  const T = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const $ = Lab.$;
  const $$ = Lab.$$;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const data = [
    [24, 4.42], [25, 5.58], [26, 8.76], [27, 21.67], [28, 12.16],
    [29, 6.21], [30, 4.54], [1, 4.51], [2, 4.68]
  ];
  const values = data.map(([, height]) => height.toFixed(2));
  const xy = data.map(([, height], day) => [day * 100, 250 - height * 10]);
  const segment = (a, b) => 'M' + xy.slice(a, b + 1).map(point => point.join(' ')).join('L');
  const course = segment(0, data.length - 1);

  function date(index, lang, form = 'short') {
    const [day] = data[index];
    if (lang === 'zh') return (form === 'full' ? '2024 年 ' : '') + (index < 7 ? '9' : '10') + ' 月 ' + day + ' 日';
    if (form === 'spoken') return (index < 7 ? 'September' : 'October') + ' ' + day;
    return (index < 7 ? 'Sep' : 'Oct') + ' ' + day + (form === 'full' ? ', 2024' : '');
  }

  function reading(index, lang) {
    return values[index] + (lang === 'zh' ? ' 英尺' : ' ft');
  }

  const findings = {
    rise: {
      start: 2, end: 3,
      visitor: T('From September 26 to 27, the daily average rose from 8.76 to 21.67 feet.', '从 9 月 26 日到 27 日，日平均水位从 8.76 英尺升到 21.67 英尺。'),
      younger: T('Follow the line up. It starts at 8.76 feet on September 26. On September 27, it reaches 21.67 feet.', '顺着线往上看。9 月 26 日是 8.76 英尺。27 日升到 21.67 英尺。')
    },
    peak: {
      start: 3, end: 3,
      visitor: T('The highest daily average shown is 21.67 feet, on September 27.', '图中最高的日平均水位出现在 9 月 27 日，是 21.67 英尺。'),
      younger: T('Look at the tallest point. On September 27, the average was 21.67 feet.', '看最高的那个点。9 月 27 日的平均水位是 21.67 英尺。')
    },
    fall: {
      start: 3, end: 5,
      visitor: T('From September 27 to 29, the daily average fell from 21.67 to 6.21 feet.', '从 9 月 27 日到 29 日，日平均水位从 21.67 英尺降到 6.21 英尺。'),
      younger: T('Follow the line down. It starts at 21.67 feet on September 27. On September 29, it drops to 6.21 feet.', '顺着线往下看。9 月 27 日是 21.67 英尺。29 日降到 6.21 英尺。')
    }
  };

  const copy = {
    visitorIntro: T('This graph shows daily average gage height at Atlanta’s U.S. Route 41 Bridge.', '图上是亚特兰大美国 41 号公路桥处的日平均水位。'),
    youngerIntro: T('This graph tracks water at one spot on the Chattahoochee River. Each dot shows a daily average.', '这张图记录了查塔胡奇河一处地点的水位。每个点是一天的平均值。'),
    plain: T('Add the day’s readings. Divide by how many readings there are.', '把一天的读数加起来，再除以读数的个数。'),
    limit: T('These readings show what changed at this station. To explain why, we need other evidence.', '这些读数显示了测站的水位变化。要解释原因，还得查别的资料。'),
    credit: T('These readings come from U.S. Geological Survey station 02335990.', '数据来自美国地质调查局的 02335990 号测站。'),
    axis: T('Daily average gage height (ft)', '日平均水位（英尺）'),
    traceAxis: T('Up · Water level (ft)   /   Across · Date (2024)', '纵轴 · 水位（英尺） / 横轴 · 日期（2024 年）'),
    xAxis: T('Date (2024)', '日期（2024 年）'),
    stamp: T('USGS · Station 02335990', '美国地质调查局 · 02335990 号站'),
    dotHint: T('Move the spotlight to the day you want the listener to see.', '把聚光标记移到你想让听众看到的那一天。'),
    spanHint: T('The square holds the first date. Slide the round marker to stretch or shrink the band.', '方形标记固定在起始日期。移动圆形标记，改变区间的范围。'),
    visitorPrompt: T('“Can you show me exactly where you saw that?”', '“你是从图上哪个地方看出来的？能指给我看吗？”'),
    youngerPrompt: T('“What does one day’s average mean?”', '“一天的平均水位是什么意思？”'),
    visitorTip: T('Align the cue with the reading or dates named in your sentence.', '让图上的标记对准你话里提到的读数或日期。'),
    youngerTip: T('Explain how to calculate the daily average shown by each dot. Add the unit to the vertical axis.', '用一句话解释每个点上的日平均水位怎么算，再给纵轴加上单位。'),
    visitorAction: T('Align the visual cue', '对准图上的标记'),
    youngerAction: T('Explain the average', '补一句日平均的解释'),
    visitorDone: T('★ The cue points to the evidence in your line.', '★ 标记对准了这句话里的证据。'),
    youngerDone: T('★ The script explains the average. The axis names the unit.', '★ 简报解释了平均值，纵轴标出了单位。'),
    current: T('Current version', '当前版本'),
    after: T('After', '修改后'),
    stop: T('Stop playback', '停止播放'),
    replay: T('Replay spotlight', '重播聚光演示'),
    hearDemo: T('Hear the demo', '听示范简报'),
    playback: T('Read my briefing', '朗读我的简报'),
    hearLine: T('Hear this line', '听这一段'),
    voiceSettings: T('Read-aloud voice', '朗读声音'),
    audioUnavailable: T('Audio is unavailable. Follow the highlighted script.', '音频暂时无法播放。请看高亮的讲稿。'),
    lineUnavailable: T('Audio is unavailable. Read the current version above.', '音频暂时无法播放。请读上方的当前版本。')
  };

  const quiz = [
    { q: T('What is the unit on the graph’s vertical axis?', '图中纵轴使用什么单位？'),
      options: [T('Feet', '英尺'), T('Days', '天'), T('Feet per second', '英尺每秒'), T('Inches of rain', '英寸降雨量')], answer: 0,
      explain: T('The vertical axis shows gage height in feet. The horizontal axis shows dates.', '纵轴表示水位，单位是英尺。横轴表示日期。') },
    { q: T('What does the 21.67-foot dot on September 27 represent?', '9 月 27 日的 21.67 英尺代表什么？'),
      options: [T('The exact reading at noon', '正午的读数'), T('The mean gage height that day', '当天的平均水位'), T('The deepest part of the river', '这条河最深处的水深'), T('The rain that fell that day', '当天的降雨量')], answer: 1,
      explain: T('Each dot averages many gage readings from one day at this station.', '每个点是测站在一天内多次测得的水位的平均值。') },
    { q: T('Where should you point when you describe the rise from September 26 to 27?', '讲到 9 月 26 日至 27 日的水位上涨时，怎样标记最清楚？'),
      options: [T('Around the whole graph', '圈出整张图'), T('On the source name', '指向数据来源'), T('Across September 26 and 27', '标出 9 月 26 日至 27 日的区间'), T('On October 2', '指向 10 月 2 日')], answer: 2,
      explain: T('The interval cue ties the two dates in the sentence to the same two dates on the graph.', '区间标记把口头提到的两个日期和图上对应的两个日期连起来。') },
    { q: T('Which finding does the graph directly support?', '这张图能直接支持哪一项发现？'),
      options: [T('Every river in Georgia rose that week.', '那一周佐治亚州所有河流的水位都上涨了。'), T('Rain alone caused the rise.', '只有降雨造成了水位上涨。'), T('The highest reading occurred at noon.', '最高水位出现在正午。'), T('The daily average fell from September 27 to 29 at this station.', '9 月 27 日到 29 日，这处测站的日平均水位下降了。')], answer: 3,
      explain: T('At this station, the daily average fell from 21.67 to 6.21 feet over those two days.', '这两天里，此测站的日平均水位从 21.67 英尺降到了 6.21 英尺。') },
    { q: T('Which spoken line helps listeners find the exact source?', '哪句口头说明能帮助听众找到这份数据？'),
      options: [T('“These readings come from U.S. Geological Survey station 02335990.”', '“数据来自美国地质调查局的 02335990 号测站。”'), T('“I saw it online.”', '“我是在网上看到的。”'), T('“Here is a graph about water.”', '“这是一张关于水的图。”'), T('“The source is in the bottom corner.”', '“来源写在图的下角。”')], answer: 0,
      explain: T('The agency and station identify where to look. The graph adds the dates for this set of readings.', '机构名和测站编号指明了去哪里查。再用图上的日期找到这段记录。') },
    { q: T('A younger listener asks what one dot means. Which revision helps?', '小听众问一个点代表什么。怎样修改简报最有帮助？'),
      options: [T('Read all nine values faster.', '加快速度念完九个数。'), T('Say that each dot averages many readings from one day.', '说明每个点是一天内多次读数的平均值。'), T('Remove the dates from the graph.', '删掉图上的日期。'), T('Say only the station number.', '只念测站编号。')], answer: 1,
      explain: T('Use everyday words to explain how to calculate the day’s average water level.', '用平常的话说明怎样算出一天的平均水位。') },
    { q: T('What additional evidence could help explain why the water rose?', '要解释水位为什么上涨，可以再找什么证据？'),
      options: [T('A larger font for the dates', '把日期的字号调大'), T('A picture of a different river', '另一条河的照片'), T('Nearby rainfall and upstream dam-release records from those dates', '那几天的附近降雨记录和上游水库放水记录'), T('A different color for the same dots', '给原来的圆点换颜色')], answer: 2,
      explain: T('The graph shows when the level changed. Other dated records can help explain the cause.', '水位图说明什么时候发生了变化。其他带日期的记录能帮助解释原因。') },
    { q: T('How much did the daily average rise from September 26 to 27?', '从 9 月 26 日到 27 日，日平均水位升高了多少？'),
      options: [T('21.67 feet', '21.67 英尺'), T('8.76 feet', '8.76 英尺'), T('30.43 feet', '30.43 英尺'), T('12.91 feet', '12.91 英尺')], answer: 3,
      explain: T('Subtract the earlier reading from the later one. 21.67 minus 8.76 equals 12.91 feet.', '用后一天的读数减去前一天的读数。21.67 减 8.76 等于 12.91 英尺。') },
    { q: T('Which record could show the time of the highest reading on September 27?', '哪份资料可以查出 9 月 27 日实测最高水位的时间？'),
      options: [T('Readings with times from September 27', '9 月 27 日带时刻的水位记录'), T('The daily average on September 27', '9 月 27 日的日平均水位'), T('The river photograph', '河流照片'), T('The station number alone', '单独的测站编号')], answer: 0,
      explain: T('A daily average gives one number. Readings within the day show which recorded level was highest and when.', '日平均水位只有一个数。当天带时刻的读数能显示实测最高值及其时间。') },
    { q: T('Which opening gives the listener one clear finding?', '哪一种开场能让听众马上听到一个明确的发现？'),
      options: [T('“Here are nine numbers.”', '“这里有九个数字。”'), T('“The highest daily average shown was on September 27.”', '“图中最高的日平均水位出现在 9 月 27 日。”'), T('“This slide has green and gold.”', '“这张图有绿颜色和金颜色。”'), T('“The graph is interesting.”', '“这张图很有意思。”')], answer: 1,
      explain: T('Name one change or high point. Then point to the date and reading that support it.', '先说清一个变化或最高点，再指出支持它的日期和读数。') }
  ];

  const demo = { focus: 'rise', index: 3, cue: 'span', audience: 'visitor', axes: true, source: true, plain: false };
  let draft = { ...demo, axes: false, source: false };
  let previous = null;
  let revision = null;
  let playback = null;
  let demoObserver;
  let audioStatus = null;
  let lineStatus = null;
  const samples = [4, 6, 8, 10];
  const graphs = {};

  function write(el, str, spoken = str) {
    const clip = JSON.stringify(Lab.paragraphClips(spoken, Lab.lang));
    el.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en';
    if (el.dataset.readPara === clip && el.dataset.briefText === str) return;
    el.textContent = str;
    el.dataset.briefText = str;
    el.dataset.readPara = clip;
  }

  const show = (selector, text) => write($(selector), L(text));

  function dateRange(start, end, lang) {
    const a = date(start, lang);
    const b = date(end, lang);
    return start === end ? a : a + (lang === 'zh' ? ' 至 ' : ' to ') + b;
  }

  function cueStart(config) {
    return config.cue === 'span' ? findings[config.focus].start : config.index;
  }

  function cueText(config, lang) {
    const start = cueStart(config);
    const single = start === config.index;
    const label = single ? T('Spotlight', '聚光标记') : T('Comparison', '对比区间');
    return label[lang] + ' · ' + dateRange(Math.min(start, config.index), Math.max(start, config.index), lang);
  }

  function draftCueText(config, lang) {
    return cueText(config, lang) + ' · ' + reading(config.index, lang);
  }

  function script(config, lang) {
    const intro = config.audience === 'visitor' ? copy.visitorIntro : copy.youngerIntro;
    const finding = findings[config.focus][config.audience][lang];
    const evidence = config.plain ? finding + ' ' + copy.plain[lang] : finding;
    return [intro[lang], evidence, copy.limit[lang], copy.credit[lang]];
  }

  function place(el, index) {
    const [x, y] = xy[index];
    el.style.left = (x / 8) + '%';
    el.style.top = (y / 2.5) + '%';
  }

  function paintCue(graph, config, index, showSpan) {
    const start = cueStart(config);
    const lo = Math.min(index, start);
    const hi = Math.max(index, start);
    const activeSpan = config.cue === 'span' && lo !== hi && showSpan;
    const { band, stroke, anchor, orb, input } = graph;
    band.hidden = !activeSpan;
    band.style.left = (lo * 12.5) + '%';
    band.style.width = ((hi - lo) * 12.5) + '%';
    stroke.setAttribute('d', activeSpan ? segment(lo, hi) : '');
    anchor.hidden = !activeSpan;
    place(anchor, start);
    place(orb, index);
    input.value = index;
    input.setAttribute('aria-valuetext', date(index, Lab.lang, 'full') + ', ' + reading(index, Lab.lang));
  }

  function paintGraph() {
    const lang = Lab.lang;
    const active = playback?.kind === 'line' ? null : playback;
    const config = active?.config || draft;
    const step = active?.step ?? -1;
    const index = active?.index ?? config.index;
    paintCue(graphs.hero, config, index, step < 0 || step === 1);
    write($('#spot-date'), date(index, lang, 'full'));
    write($('#spot-reading'), reading(index, lang), values[index] + (lang === 'zh' ? ' 英尺' : ' feet'));
    $('#y-label').classList.toggle('is-lit', config.axes || step === 0);
    $('#x-label').classList.toggle('is-lit', config.axes || step === 0);
    $('#source-stamp').classList.toggle('is-lit', config.source || step === 3);

    const lines = script(config, lang);
    $$('#script-list li').forEach((li, i) => {
      write(li.firstElementChild, lines[i]);
      li.classList.toggle('is-line', step === i);
      if (step === i) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
    for (const [id, kind, label] of [
      ['play-demo', 'demo', copy.replay],
      ['hear-demo', 'narration', copy.hearDemo],
      ['play-draft', 'draft', copy.playback],
      ['hear-line', 'line', copy.hearLine]
    ]) show('#' + id, playback?.kind === kind ? copy.stop : label);
    for (const [id, status] of [['#audio-status', audioStatus], ['#line-status', lineStatus]]) {
      $(id).hidden = !status;
      if (status) show(id, status);
    }
  }

  function paintDraft() {
    const lang = Lab.lang;
    const evidence = script(draft, lang)[1];
    paintCue(graphs.draft, draft, draft.index, true);
    write($('#draft-line'), evidence);
    write($('#draft-cue'), draftCueText(draft, lang));
    $('#draft-axis').hidden = !draft.axes;
    $('#draft-source').hidden = !draft.source;
    $$('#focus-options button').forEach(el => el.setAttribute('aria-pressed', el.dataset.focus === draft.focus));
    $$('#cue-options button').forEach(el => el.setAttribute('aria-pressed', el.dataset.cue === draft.cue));
    $$('#label-options button').forEach(el => el.setAttribute('aria-pressed', draft[el.dataset.label]));
    show('#cue-hint', draft.cue === 'span' ? copy.spanHint : copy.dotHint);

    const younger = draft.audience === 'younger';
    $$('#audience-options button').forEach(el => el.setAttribute('aria-pressed', el.dataset.audience === draft.audience));
    show('#listener-prompt', younger ? copy.youngerPrompt : copy.visitorPrompt);
    show('#listener-tip', younger ? copy.youngerTip : copy.visitorTip);
    show('#revise', younger ? copy.youngerAction : copy.visitorAction);
    show('#revision-heading', previous ? copy.after : copy.current);
    $('#old-version').hidden = !previous;
    $('#revision-state').hidden = !revision;
    if (previous) {
      write($('#before-line'), script(previous, lang)[1]);
      write($('#before-cue'), cueText(previous, lang));
    }
    if (revision) show('#revision-state', revision);
    write($('#revised-line'), evidence);
    write($('#revised-cue'), cueText(draft, lang));
  }

  function stop({ clear = true } = {}) {
    demoObserver?.disconnect();
    const run = playback;
    playback = null;
    if (clear) audioStatus = lineStatus = null;
    if (!run) return;
    $('#brief-stage').classList.remove('is-opening');
    clearTimeout(run.timer);
    clearTimeout(run.waypoint);
    if (run.spoken) Lab.stopSpeech();
    paintGraph();
  }

  function duration(line) {
    return Lab.lang === 'zh' ? 800 + line.length * 150 : 900 + line.split(/\s+/).length * 275;
  }

  function play(kind) {
    const wasActive = playback?.kind === kind;
    stop();
    if (wasActive) return;
    const config = kind === 'demo' || kind === 'narration' ? demo : draft;
    const spoken = kind !== 'demo';
    const fullScript = script(config, Lab.lang);
    const lines = kind === 'line' ? [fullScript[1]] : fullScript;
    const beats = [1050, 2500, 1800, 1300];
    const run = playback = { kind, config, spoken, step: -1, index: config.index };
    if (spoken) Lab.unhalt();
    $('#brief-stage').classList.toggle('is-opening', !spoken && !motion.matches);
    function next() {
      if (playback !== run) return;
      if (++run.step === lines.length) {
        stop({ clear: false });
        return;
      }
      const line = lines[run.step];
      run.index = run.step === 0 ? (spoken ? cueStart(config) : 0) : config.index;
      paintGraph();
      if (!spoken) {
        if (run.step === 0 && !motion.matches) {
          const follow = () => {
            if (playback !== run || run.step !== 0) return;
            run.index++;
            paintGraph();
            if (run.index < cueStart(config)) run.waypoint = setTimeout(follow, 340);
          };
          run.waypoint = setTimeout(follow, 340);
        }
        run.timer = setTimeout(next, beats[run.step]);
        return;
      }
      const wait = duration(line);
      let finished = false;
      const deadline = performance.now() + Math.max(20000, wait * 4);
      const endLine = ok => {
        if (finished || playback !== run) return;
        finished = true;
        clearTimeout(run.timer);
        if (Lab.speechHalted()) {
          stop();
          return;
        }
        if (!ok) {
          if (kind === 'line') lineStatus = copy.lineUnavailable;
          else audioStatus = copy.audioUnavailable;
          paintGraph();
        }
        run.timer = setTimeout(next, ok ? 250 : kind === 'line' ? 0 : wait);
      };
      function checkAudio() {
        if (playback !== run) return;
        if (Lab.speechPaused() || (Lab.speaking() && performance.now() < deadline)) {
          run.timer = setTimeout(checkAudio, 500);
        }
        else endLine(false);
      }
      run.timer = setTimeout(checkAudio, 2400);
      if (audioStatus) endLine(false);
      else Lab.speak(line, { onend: endLine });
    }
    next();
  }

  function change(patch) {
    stop();
    draft = { ...draft, ...patch };
    previous = revision = null;
    paintGraph();
    paintDraft();
  }

  function dragTo(e, field) {
    const bounds = field.getBoundingClientRect();
    const fraction = (e.clientX - bounds.left) / bounds.width;
    const index = Math.min(data.length - 1, Math.max(0, Math.round(fraction * (data.length - 1))));
    if (index !== draft.index || playback) change({ index });
  }

  function revise() {
    const { start, end } = findings[draft.focus];
    const patch = draft.audience === 'younger' ? { axes: true, plain: true }
      : { index: end, cue: start === end ? 'dot' : 'span' };
    const adjusted = Object.entries(patch).some(([key, value]) => draft[key] !== value);
    const before = adjusted ? draft : previous;
    change(patch);
    previous = before;
    revision = draft.audience === 'younger' ? copy.youngerDone : copy.visitorDone;
    paintDraft();
  }

  function setupGraph() {
    $('#river-course').setAttribute('d', course);
    $('#river-area').setAttribute('d', course + 'L800 250H0Z');
    xy.forEach((_, i) => {
      const dot = document.createElement('span');
      place(dot, i);
      $('#plot-dots').append(dot);
    });
    data.forEach(() => {
      const row = $('#river-table-body').insertRow();
      row.insertCell();
      row.insertCell();
    });

    graphs.hero = {
      band: $('#cue-band'), stroke: $('#cue-course'), anchor: $('#cue-anchor'), orb: $('#cue-orb'), input: $('#cue-input')
    };
    const trace = $('#draft-trace');
    trace.innerHTML = `<svg class="river-svg" viewBox="0 0 800 250" preserveAspectRatio="none">
      <path class="river-course" d="${course}"/><path class="cue-course"/>
    </svg><div class="cue-band"></div><div class="cue-anchor"></div><div class="cue-orb"></div>`;
    graphs.draft = {
      band: $('.cue-band', trace), stroke: $('.cue-course', trace), anchor: $('.cue-anchor', trace),
      orb: $('.cue-orb', trace), input: $('#draft-input')
    };
    setupScrub($('#plot-field'), graphs.hero.input);
    setupScrub(trace, graphs.draft.input);

    for (const name of ['focus', 'cue', 'audience', 'label']) {
      $$('button[data-' + name + ']').forEach(button => {
        button.addEventListener('click', () => {
          const value = button.dataset[name];
          if (name === 'label') change({ [value]: !draft[value] });
          else if (value !== draft[name]) {
            const patch = { [name]: value };
            if (name === 'audience') patch.plain = false;
            if (name === 'focus') {
              const { start, end } = findings[value];
              patch.index = end;
              patch.cue = start === end ? 'dot' : 'span';
            }
            change(patch);
          }
        });
      });
    }
    $('#revise').addEventListener('click', revise);
    $('#average-input').addEventListener('input', paintAverage);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && playback) stop();
    });
    document.addEventListener('click', event => {
      if (playback?.spoken && event.target.closest('.lab-player [data-a="st"]')) stop();
    }, { capture: true });
    for (const [id, kind] of [
      ['play-demo', 'demo'], ['hear-demo', 'narration'], ['play-draft', 'draft'], ['hear-line', 'line']
    ]) $('#' + id).addEventListener('click', () => play(kind));
  }

  function setupScrub(field, input) {
    let drag = null;
    field.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      drag = e.pointerId;
      field.setPointerCapture(drag);
      field.classList.add('is-dragging');
      dragTo(e, field);
    });
    field.addEventListener('pointermove', e => { if (e.pointerId === drag) dragTo(e, field); });
    const endDrag = e => {
      if (e.pointerId !== drag) return;
      drag = null;
      field.classList.remove('is-dragging');
    };
    field.addEventListener('pointerup', endDrag);
    field.addEventListener('pointercancel', endDrag);
    field.addEventListener('lostpointercapture', endDrag);
    input.addEventListener('input', () => change({ index: input.valueAsNumber }));
  }

  function averageText(count, lang) {
    const included = samples.slice(0, count);
    const mean = included.reduce((sum, value) => sum + value, 0) / count;
    return {
      visible: '(' + included.join(' + ') + ') ÷ ' + count + ' = ' + mean + (lang === 'zh' ? ' 英尺' : ' ft'),
      spoken: lang === 'zh'
        ? included.join(' 加 ') + '，所得的和除以 ' + count + '，等于 ' + mean + ' 英尺。'
        : 'Add ' + new Intl.ListFormat('en', { type: 'conjunction' }).format(included.map(String)) +
          '. Divide by ' + count + ' to get ' + mean + ' feet.'
    };
  }

  function averageCountText(count, lang) {
    return lang === 'zh' ? count + ' 个读数' : count + (count === 1 ? ' reading' : ' readings');
  }

  function paintAverage() {
    const input = $('#average-input');
    const count = input.valueAsNumber;
    const lang = Lab.lang;
    const label = averageCountText(count, lang);
    input.setAttribute('aria-valuetext', label);
    write($('#average-count'), String(count), label);
    const equation = averageText(count, lang);
    write($('#average-equation'), equation.visible, equation.spoken);
    $$('.average-bar').forEach((bar, i) => {
      bar.classList.toggle('is-included', i < count);
      write(bar.firstElementChild, String(samples[i]), samples[i] + (lang === 'zh' ? ' 英尺' : ' feet'));
    });
  }

  function collectionRows(lang) {
    const texts = Object.values(copy).map(item => item[lang]);
    Object.keys(findings).forEach(focus => {
      for (const audience of ['visitor', 'younger']) {
        for (const plain of [false, true]) texts.push(...script({ focus, audience, plain }, lang));
      }
      data.forEach((_, index) => {
        for (const cue of ['dot', 'span']) {
          const state = { focus, index, cue };
          texts.push(cueText(state, lang), draftCueText(state, lang));
        }
      });
    });
    data.forEach((_, i) => {
      texts.push(date(i, lang, 'full'), date(i, lang, 'spoken'), reading(i, lang));
      texts.push(values[i], values[i] + (lang === 'zh' ? ' 英尺' : ' feet'));
    });
    const format = (template, values) => template[lang].replace(/\{(\w+)\}/g, (_, key) => values[key]);
    const total = quiz.length;
    for (let n = 1; n <= total; n++) texts.push(format(Lab.UI.q, { n, t: total }));
    for (let s = 0; s <= total; s++) texts.push(format(Lab.UI.done, { s, t: total }));
    texts.push(Lab.UI.right[lang], Lab.UI.nextQ[lang], Lab.UI.again[lang]);
    quiz.forEach(({ options, answer }) => texts.push(Lab.UI.wrong[lang] + options[answer][lang]));
    samples.forEach((_, i) => {
      texts.push(averageCountText(i + 1, lang), averageText(i + 1, lang).spoken);
      texts.push(samples[i] + (lang === 'zh' ? ' 英尺' : ' feet'));
    });
    $$('main :is(button, legend, label, summary, .river-dates span, .river-scale span, a, .watch-link [data-zh], .data-body p, .river-table caption, .river-table th)').forEach(el => {
      if (el.closest('#brief-quiz')) return;
      if (el.dataset.readPara) texts.push(...JSON.parse(el.dataset.readPara));
      else texts.push(el.dataset[lang] || el.textContent);
    });
    return [...new Set(texts)].map(text => [text, lang]);
  }

  function setupQuiz() {
    const host = $('#brief-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const next = $('.qnext', host);
    feedback.setAttribute('role', 'status');
    explanation.id = 'brief-explanation';
    next.setAttribute('aria-describedby', explanation.id);
    question.tabIndex = -1;
    const markReadable = () => {
      const language = Lab.lang === 'zh' ? 'zh-CN' : 'en';
      for (const el of [question.firstElementChild, feedback, next, ...$$('.opt', host)]) {
        if (!el) continue;
        if (el.hasAttribute('data-noread')) el.removeAttribute('data-noread');
        const plain = el.cloneNode(true);
        plain.querySelectorAll('rt,rp,.py').forEach(node => node.remove());
        const clip = JSON.stringify(plain.textContent ? [plain.textContent] : []);
        el.lang = language;
        if (el.dataset.readPara !== clip) el.dataset.readPara = clip;
      }
      const plain = question.cloneNode(true);
      plain.firstElementChild?.remove();
      plain.querySelectorAll('rt,rp,.py').forEach(node => node.remove());
      const counter = JSON.parse(question.firstElementChild?.dataset.readPara || '[]');
      const parts = plain.textContent ? [...counter, plain.textContent] : counter;
      question.lang = language;
      question.dataset.readPara = JSON.stringify(parts);
    };
    const observer = new MutationObserver(markReadable);
    for (const el of [question, feedback, next, $('.opts', host)]) observer.observe(el, { childList: true });
    markReadable();
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus({ preventScroll: event.detail > 0 });
      else if (event.target === next) question.focus();
    });
  }

  Lab.ready(() => {
    setupGraph();
    setupQuiz();
    Lab.readAll(() => collectionRows(Lab.lang));
    if (Lab.collectAll) {
      Lab.registerPool(quiz.flatMap(({ q, options, explain }) =>
        [q, ...options, explain].flatMap(text => [[text.en, 'en'], [text.zh, 'zh']])));
    }
    motion.addEventListener('change', () => { if (motion.matches && !playback?.spoken) stop(); });
  });

  Lab.onLang(lang => {
    if (playback?.spoken) stop({ clear: false });
    $('[data-alt-zh]').alt = lang === 'zh' ? $('[data-alt-zh]').dataset.altZh
      : 'The Chattahoochee River near Campbellton, Georgia, bordered by trees.';
    $$('[data-aria-zh]').forEach(el => el.setAttribute('aria-label', lang === 'zh' ? el.dataset.ariaZh : el.dataset.ariaEn));
    for (const [selector, label] of [
      ['.lab-nav .home', L(Lab.UI.home)],
      ['.lab-nav .crumb a', lang === 'zh' ? Lab.subject?.zh : Lab.subject?.en],
      ['.lab-theme', L(Lab.UI.theme)],
      ['.lab-voice', L(copy.voiceSettings)]
    ]) {
      const el = $(selector);
      if (!el || !label) continue;
      el.setAttribute('aria-label', label);
      if (el.matches('button')) el.title = label;
    }
    $$('.lab-lang button').forEach(button => {
      button.lang = button.dataset.lang === 'zh' ? 'zh-CN' : 'en';
      button.setAttribute('aria-pressed', button.dataset.lang === lang);
    });
    $$('main :is(legend, label, summary, .river-dates span, .river-scale span, .watch-link [data-zh], a[data-zh], .river-table th)').forEach(el => {
      el.lang = lang === 'zh' ? 'zh-CN' : 'en';
      el.dataset.readPara = JSON.stringify([el.dataset[lang] || el.textContent]);
    });
    $$('main button[data-zh]').forEach(el => {
      el.lang = lang === 'zh' ? 'zh-CN' : 'en';
      el.dataset.readPara = JSON.stringify([el.dataset[lang]]);
    });
    $$('#river-table-body tr').forEach((row, i) => {
      write(row.cells[0], date(i, lang, 'spoken'));
      write(row.cells[1], values[i], reading(i, lang));
    });
    show('#x-label', copy.xAxis);
    show('#source-stamp', copy.stamp);
    show('#y-label', copy.axis);
    show('#draft-axis', copy.traceAxis);
    show('#draft-source', copy.stamp);
    paintGraph();
    paintDraft();
    paintAverage();
  });

  if (!motion.matches && !Lab.collectAll && 'IntersectionObserver' in window) {
    demoObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) play('demo');
    }, { threshold: .2 });
    demoObserver.observe($('#plot-field'));
  }
})();
