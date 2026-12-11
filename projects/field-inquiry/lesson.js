(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const root = document.documentElement;
  root.setAttribute('data-fi-booting', '');
  const text = (en, zh) => ({ en, zh });
  const lessonTitle = text('Investigate a Question in the Field', '考察探究：从问题到证据');
  const breadcrumb = text('Field Inquiry', '考察探究');
  const hours = [9, 10, 11, 12, 13, 14];
  const sites = {
    A: { light:'sun', material:'asphalt', name:text('Sunny asphalt', '阳光下的沥青'), morning:[25,26,27], afternoon:[37,38,39] },
    B: { light:'shade', material:'asphalt', name:text('Shaded asphalt', '树荫下的沥青'), morning:[22,23,24], afternoon:[29,30,31] },
    C: { light:'shade', material:'grass', name:text('Shaded grass', '树荫下的草地'), morning:[20,21,22], afternoon:[25,26,27] },
    D: { light:'sun', material:'concrete', name:text('Sunny concrete', '阳光下的混凝土'), morning:[23,24,25], afternoon:[32,33,34] }
  };
  const start = { shade:'B', sun:'A', shadeHour:14, sunHour:14 };
  const draft = { ...start, shadeHour:9 };
  const roundNotes = [
    text('Same time, same asphalt. The temperature gap describes these two surfaces at this hour.', '时间和材料一致。这个温差反映的是两处沥青在这一时段的地表温度差。'),
    text('The clocks differ. The gap can reflect both time and shade.', '测量时间不同。光照和时间都可能影响温差。'),
    text('The materials differ. The gap can reflect both material and shade.', '地面材料不同。光照和材料都可能影响温差。'),
    text('Time and material both differ. Either can help explain the gap.', '时间和材料都不同。两者都可能影响温差。')
  ];
  const emptyRecords = [
    text('Record a round to keep its readings here.', '记录一轮采样，就能在这里保留读数。'),
    text('The most recent round appears here after a second recording.', '记录第二轮后，这里显示最新一轮。')
  ];
  const splitClocks = text('Clocks differ', '两处时间不同');
  const simulationExample = text('Worked example', '报告范例');
  const recordedExample = text('From your notebook', '来自你的观测记录');
  const reportFocus = [
    { id:'readings', name:text('Readings', '读数') },
    { id:'means', name:text('Means', '平均值') },
    { id:'gap', name:text('Gap', '温差') }
  ];
  const noiseSamples = [[64,58], [68,61], [66,60]];
  const noiseWindow = n => text(n + ' of 3', '第 ' + n + ' 次，共 3 次');
  const instruments = {
    air: {
      name:text('Nearby weather station', '附近的气象站'),
      reading:text('28 °C · air', '28 ℃ · 气温'),
      use:text('Use this example air reading for weather context.', '这个气温示例可以作为天气背景。')
    },
    ground: {
      name:text('Site B · dry shaded asphalt', '测点 B · 树荫下干燥的沥青'),
      reading:text('29, 30, 31 °C · surface', '29、30、31 ℃ · 地表温度'),
      use:text('These modeled readings go into the 2 PM comparison.', '这组模拟读数用于下午 2 点的地表比较。')
    }
  };
  const speechText = {
    start:text('Read this section', '朗读本节'),
    stop:text('Stop reading', '停止朗读'),
    settings:text('Read-aloud settings', '朗读设置'),
    voice:text('Voice', '声音')
  };
  const navLabels = [
    ['.lab-voice', speechText.settings],
    ['.lab-theme', Lab.UI.theme],
    ['.lab-lang [data-lang="en"]', text('English', '英语')],
    ['.lab-lang [data-lang="zh"]', text('Simplified Chinese', '简体中文')]
  ];

  const clockLabel = hour => text(
    (hour % 12 || 12) + ':00 ' + (hour < 12 ? 'AM' : 'PM'),
    (hour < 12 ? '上午 ' : hour === 12 ? '中午 ' : '下午 ') + (hour % 12 || 12) + ':00'
  );
  const siteLabel = key => text(key + ' · ' + sites[key].name.en, key + ' · ' + sites[key].name.zh);
  const degrees = value => text(value + ' °C', value + ' ℃');
  const decibels = value => text(value + ' dBA', value + ' dBA');
  const bare = value => text(String(value), String(value));
  const valuesLabel = values => text(values.join(', '), values.join('、'));

  function getRow(key, hour) {
    const { morning, afternoon } = sites[key];
    const fraction = (hour - hours[0]) / (hours.at(-1) - hours[0]);
    const values = morning.map((value, index) => Math.round(value + fraction * (afternoon[index] - value)));
    return { key, hour, values, mean:values.reduce((sum, value) => sum + value, 0) / values.length };
  }

  function compare(plan) {
    const shade = getRow(plan.shade, plan.shadeHour);
    const sun = getRow(plan.sun, plan.sunHour);
    const timeDiffers = shade.hour !== sun.hour;
    const materialDiffers = sites[shade.key].material !== sites[sun.key].material;
    return {
      shade, sun,
      gap:Math.abs(sun.mean - shade.mean),
      note:roundNotes[Number(timeDiffers) + 2 * Number(materialDiffers)],
      comparable:!timeDiffers && !materialDiffers
    };
  }

  function plotLabel(row) {
    const site = siteLabel(row.key);
    const time = clockLabel(row.hour);
    return text(site.en + ' · ' + time.en, site.zh + ' · ' + time.zh);
  }

  function pinLabel(row) {
    const site = plotLabel(row);
    const reading = degrees(row.mean);
    return text(site.en + ' · ' + reading.en, site.zh + ' · ' + reading.zh);
  }

  function savedLine(round, first) {
    const { shade, sun, gap } = round;
    const shadeTime = clockLabel(shade.hour);
    const sunTime = clockLabel(sun.hour);
    return text(
      (first ? 'First record' : 'Latest record') + ' · ' + shade.key + ' at ' + shadeTime.en + ' (' + shade.mean + ' °C). ' +
        sun.key + ' at ' + sunTime.en + ' (' + sun.mean + ' °C). The gap was ' + gap + ' °C.',
      (first ? '首次记录' : '最新记录') + ' · ' + shade.key + '（' + shadeTime.zh + '，' + shade.mean + ' ℃）。' +
        sun.key + '（' + sunTime.zh + '，' + sun.mean + ' ℃）。相差 ' + gap + ' ℃。'
    );
  }

  function reportCopy({ shade, sun, gap }, source) {
    const time = clockLabel(shade.hour);
    const expression = '(' + shade.values.join(' + ') + ') ÷ 3 = ' + shade.mean;
    return {
      source:text(source.en + ' · Sites A and B · ' + time.en, source.zh + ' · 测点 A 和 B · ' + time.zh),
      method:text(
        'At ' + time.en + ' on a clear day, sample dry asphalt at site A in sun and site B in shade.',
        '晴天' + time.zh + '，在阳光下的测点 A 和树荫下的测点 B 测量干燥的沥青地面。'
      ),
      math:text('Site B: ' + expression + ' °C', '测点 B：' + expression + ' ℃'),
      claim:text(
        'At ' + time.en + ', shaded asphalt averaged ' + shade.mean + ' °C. That was ' + gap + ' °C cooler than the sunny site’s ' + sun.mean + ' °C.',
        time.zh + '，树荫下的沥青平均为 ' + shade.mean + ' ℃，比阳光下的 ' + sun.mean + ' ℃ 低 ' + gap + ' ℃。'
      )
    };
  }


  const quiz = [
    {
      q:text('Which question can you answer with a thermometer and two matched sites?', '有一支测温仪和两个条件相近的测点，能回答哪个问题？'),
      options:[text('Which site has the warmer ground at 2:00 PM?', '下午 2:00 哪个测点的地表温度更高？'), text('Which site feels more welcoming?', '哪个地方更让人想去？'), text('Which site gets stronger wind at 2:00 PM?', '下午 2:00 哪个测点的风更大？')],
      answer:0,
      explain:text('A testable question tells you what to measure and where or when to compare it.', '可检验的问题说清了要测量什么，以及要比较哪些地点或时间。')
    },
    {
      q:text('Which comparison best controls for time and surface material?', '哪组比较最能排除时间和地面材料的影响？'),
      options:[text('Morning shade and afternoon sun on asphalt', '比较上午树荫下和下午阳光下的沥青'), text('Shaded grass and sunny asphalt at the same time', '同一时间比较树荫下的草地和阳光下的沥青'), text('Shaded asphalt and sunny asphalt at the same time', '同一时间比较树荫下和阳光下的沥青')],
      answer:2,
      explain:text('Matching the surface and time makes the difference in sunlight easier to study.', '让材料和时间保持一致，就更容易考察光照条件的影响。')
    },
    {
      q:text('Why is time a confounding factor in the draft schoolyard plan?', '在校园采样的原方案中，为什么时间是混杂因素？'),
      options:[text('The clock showed the wrong time.', '时钟显示的时间不对。'), text('Time changed along with shade and could also affect temperature.', '时间和光照同时变化，时间也可能影响温度。'), text('The measurements were in Celsius.', '测量用的是摄氏度。')],
      answer:1,
      explain:text('Shaded sites were sampled in the morning, while sunny sites were sampled in the afternoon. The gap could reflect both shade and time of day.', '树荫下的读数取自上午，阳光下的读数取自下午。温差可能同时受光照和时段影响。')
    },
    {
      q:text('Which entry would help someone repeat a measurement?', '哪条记录最有助于别人重复测量？'),
      options:[text('It was cool there.', '那里挺凉的。'), text('29, 30, 31', '29、30、31'), text('Site B, 2:00 PM, clear sky, shaded dry asphalt, infrared thermometer, 29, 30, and 31 °C', '测点 B，下午 2:00，晴天，树荫下干燥的沥青，用红外测温仪测得 29、30、31 ℃')],
      answer:2,
      explain:text('The site, time, conditions, instrument, and units make the readings understandable and easier to reproduce.', '记录地点、时间、条件、仪器和单位，别人才能看懂这些读数，也更容易重复测量。')
    },
    {
      q:text('What can a shared-scale dot plot show that the two means alone cannot?', '用同一刻度画出的点图，比只列两个平均值多显示了什么？'),
      options:[text('How much the readings vary within each site', '每个测点的读数相差多少'), text('Why every reading has its exact value', '每个读数为什么恰好是那个数值'), text('What the temperature was the next day', '第二天的温度是多少')],
      answer:0,
      explain:text('The dots show individual readings. The mean summarizes them in one number and hides some of their variation.', '每个圆点代表一个读数。平均值把一组读数概括成一个数，看不出其中有多大波动。')
    },
    {
      q:text('The two asphalt means were 30 °C in shade and 38 °C in sun at 2:00 PM. Which claim is supported?', '下午 2:00，树荫下的沥青平均为 30 ℃，阳光下为 38 ℃。哪条结论有证据支持？'),
      options:[text('The entire schoolyard was 8 °C cooler in the shade all day.', '整个校园一整天里，树荫下都低 8 ℃。'), text('At the two sites and time sampled, the shaded surface averaged 8 °C cooler.', '在本次测量的两处沥青测点，树荫下的地表温度平均低 8 ℃。'), text('The air at the sunny site was exactly 38 °C.', '阳光下测点的气温恰好是 38 ℃。')],
      answer:1,
      explain:text('Subtract the two surface means to get 8 °C, and keep the claim within the places and time measured.', '两个地表温度的平均值相减得到 8 ℃，结论要限定在实际测过的地点和时间。')
    },
    {
      q:text('Which method best answers “Where do people feel more comfortable spending lunch?”', '想知道“大家在哪里度过午休更舒服”，最适合采用哪种方法？'),
      options:[text('Take one surface-temperature reading.', '只测一个地表温度读数。'), text('Measure wind speed at the gate.', '在校门口测风速。'), text('Invite people who use both places to answer the same question voluntarily, without collecting names.', '请在两处都活动过的人自愿回答同一个问题，无需记录姓名。')],
      answer:2,
      explain:text('This question asks about people’s experiences. Interviews can provide evidence about comfort, and instrument readings can give extra context.', '这个问题问的是人的感受。访谈能提供关于舒适度的证据，仪器读数可以作为补充。')
    },
    {
      q:text('A weather station reports an air temperature of 28 °C. How can you use it in the schoolyard study?', '气象站报告气温为 28 ℃。这条资料在校园考察中有什么用？'),
      options:[text('Use it as weather context alongside local surface readings.', '把它当作天气背景，同时参考校园里的地表温度读数。'), text('Enter it as the ground temperature at both sites.', '把它记成两个测点的地表温度。'), text('Use it to decide that the sunny surface must be cooler.', '据此断定阳光下的地面一定更凉。')],
      answer:0,
      explain:text('The station’s instrument measured air at another site. It gives context, while the schoolyard question needs local surface measurements.', '气象站测的是另一个地点的气温，可以作为背景。回答校园里的问题，需要用本地的地表温度读数。')
    }
  ];


  function setupSectionReading() {
    const readSelector = [
      '[data-zh]', '[data-alt-zh]', 'output', '#map-gap', '#round-note', '#first-sample', '#latest-sample',
      '.fi-plot-row p', 'th[scope="row"]', 'td', '.fi-instrument-log > *', '#report-source',
      '#report-method', '#report-math', '#report-claim', '.fi-sound-label strong',
      '.qtext > small', '.qtext', '.qnext', '.opt', '.feedback', '.explain'
    ].join(',');
    let active = null;
    function clear() {
      if (!active) return;
      active.textContent = L(speechText.start);
      active = null;
    }
    function stop() {
      clear();
      Lab.stopSpeech();
    }
    const controls = $$('[data-fi-read]');
    controls.forEach(control => {
      control.onclick = () => {
        const wasActive = active === control;
        stop();
        if (wasActive) return;
        Lab.unhalt();
        const section = control.closest('section');
        const opening = section.id === 'field' ? $$(readSelector, $('.fi-hero')) : [];
        const rows = [...opening, ...$$(readSelector, section)]
          .filter(el => el.getClientRects().length && !el.closest('[hidden], [data-noread], .fi-credit, [aria-hidden="true"]') &&
            (el.matches('.qtext') || !el.querySelector('[data-zh]')))
          .map(el => {
            if (el.matches('img')) return el.alt;
            const copy = el.cloneNode(true);
            copy.querySelectorAll('rt, rp, .py, .qtext small').forEach(node => node.remove());
            return Lab.speechNorm(copy.textContent);
          })
          .filter(Boolean);
        active = control;
        active.textContent = L(speechText.stop);
        let index = 0;
        function advance(ok) {
          if (active !== control) return;
          if (!ok || Lab.speechHalted() || index >= rows.length) {
            clear();
            return;
          }
          Lab.speak(rows[index++], { lang:Lab.lang, inner:true, onend:advance });
        }
        advance(true);
      };
    });
    document.addEventListener('click', event => {
      if (active && !event.target.closest('[data-fi-read], .lab-player, .lab-vpanel')) stop();
    }, true);
    document.addEventListener('input', () => { if (active) stop(); }, true);
    document.addEventListener('keydown', event => { if (active && event.key === 'Escape') stop(); });
    Lab.onLang(() => {
      clear();
      controls.forEach(control => { control.textContent = L(speechText.start); });
    });
  }

  function setupQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count:quiz.length });
    const prompt = $('.qtext', host);
    const next = $('.qnext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    prompt.tabIndex = -1;
    prompt.setAttribute('role', 'heading');
    prompt.setAttribute('aria-level', '3');
    feedback.id = 'fi-quiz-feedback';
    explanation.id = 'fi-quiz-explanation';
    next.setAttribute('aria-describedby', feedback.id + ' ' + explanation.id);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target.closest('.qnext')) prompt.focus();
    });
  }

  function setupNavigation() {
    const crumb = $('.lab-nav .crumb');
    if (crumb && !Lab.topic) {
      const topic = document.createElement('span');
      topic.className = 't';
      const label = document.createElement('span');
      label.textContent = breadcrumb.en;
      label.dataset.zh = breadcrumb.zh;
      topic.append('/ ', label);
      crumb.append(topic);
    }

    const button = $('.lab-voice');
    button?.addEventListener('click', () => {
      const panel = $('.lab-vpanel');
      if (!panel) return;
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', L(speechText.settings));
      $('.lab-vsel', panel)?.setAttribute('aria-label', L(speechText.voice));
      $('select, input', panel)?.focus();
      panel.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        button.click();
        button.focus();
      });
    });
    button?.setAttribute('aria-haspopup', 'dialog');

    Lab.onLang(() => {
      if (!Lab.topic) document.title = L(lessonTitle) + ' · ' + L(Lab.UI.home);
      $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
      if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      for (const [selector, label] of navLabels) {
        const control = $(selector);
        if (!control) continue;
        control.setAttribute('aria-label', L(label));
        control.title = L(label);
        if (control.dataset.lang) control.setAttribute('aria-pressed', String(control.dataset.lang === Lab.lang));
      }
    });
  }

  const place = value => (value - 20) / 25 * 100 + '%';
  function show(el, copy) {
    const value = L(copy);
    if (el.dataset.fiCopy !== value) {
      el.textContent = value;
      el.dataset.fiCopy = value;
    }
  }

  function makePlot(chart, table) {
    if (table) table.replaceChildren();
    const rows = ['shade', 'sun'].map(light => {
      const plot = document.createElement('div');
      plot.className = 'fi-plot-row';
      plot.classList.toggle('is-shade', light === 'shade');
      const name = document.createElement('p');
      const track = document.createElement('div');
      track.className = 'fi-track';
      track.setAttribute('aria-hidden', 'true');
      const marks = ['point', 'point', 'point', 'mean'].map(kind => {
        const marker = document.createElement('span');
        marker.className = 'fi-' + kind;
        track.append(marker);
        return marker;
      });
      plot.append(name, track);
      const summary = document.createElement('p');
      summary.className = 'fi-plot-summary';
      if (!table) plot.append(summary);
      chart.append(plot);
      const cells = [];
      if (table) {
        const record = table.insertRow();
        const heading = document.createElement('th');
        heading.scope = 'row';
        record.append(heading);
        cells.push(heading, record.insertCell(), record.insertCell());
      }
      return { light, name, marks, cells, summary };
    });

    return round => {
      rows.forEach(({ light, name, marks, cells, summary }) => {
        const row = round[light];
        const reading = valuesLabel(row.values);
        const mean = bare(row.mean);
        show(name, plotLabel(row));
        [...row.values, row.mean].forEach((value, index) => {
          marks[index].style.setProperty('--position', place(value));
        });
        if (table) {
          show(cells[0], plotLabel(row));
          show(cells[1], reading);
          show(cells[2], mean);
        } else {
          show(summary, reportPlotLabel(row));
        }
      });
    };
  }

  function setupReport() {
    const exhibit = $('.fi-report-plot');
    const lens = $('#report-lens');
    const output = $('#report-lens-value');
    const renderPlot = makePlot($('#report-plot-rows'));
    let round = compare(start);
    let source = simulationExample;

    function renderLens() {
      const focus = reportFocus[Number(lens.value)];
      exhibit.dataset.focus = focus.id;
      show(output, focus.name);
      lens.setAttribute('aria-valuetext', L(focus.name));
    }

    function render() {
      const copy = reportCopy(round, source);
      show($('#report-source'), copy.source);
      show($('#report-method'), copy.method);
      show($('#report-math'), copy.math);
      show($('#report-claim'), copy.claim);
      exhibit.style.setProperty('--gap-start', place(round.shade.mean));
      exhibit.style.setProperty('--gap-end', place(round.sun.mean));
      renderPlot(round);
      renderLens();
    }

    lens.addEventListener('input', renderLens);
    Lab.onLang(render);
    return {
      use(record) {
        round = record;
        source = recordedExample;
        render();
      },
      reset() {
        round = compare(start);
        source = simulationExample;
        lens.value = '2';
        render();
      }
    };
  }

  function setupField(report) {
    const map = $('.fi-map');
    const pins = $$('.fi-pin', map);
    const slider = $('#field-clock');
    const clocks = { shade:$('#clock-shade'), sun:$('#clock-sun') };
    let plan = { ...start };
    let first = null;
    let latest = null;

    function renderRecords() {
      show($('#first-sample'), first ? savedLine(first, true) : emptyRecords[0]);
      show($('#latest-sample'), latest ? savedLine(latest, false) : emptyRecords[1]);
    }

    const renderPlot = makePlot($('#plot-rows'), $('#sample-table'));
    function render() {
      const round = compare(plan);
      const linked = plan.shadeHour === plan.sunHour;
      if (linked) slider.value = plan.sunHour;
      const sliderLabel = linked ? clockLabel(plan.sunHour) : splitClocks;
      show($('#field-clock-value'), sliderLabel);
      slider.setAttribute('aria-valuetext', L(sliderLabel));
      for (const [light, select] of Object.entries(clocks)) {
        select.value = plan[light + 'Hour'];
      }
      for (const pin of pins) {
        const key = pin.dataset.site;
        const light = sites[key].light;
        const row = getRow(key, plan[light + 'Hour']);
        pin.setAttribute('aria-label', L(pinLabel(row)));
        pin.setAttribute('aria-pressed', String(plan[light] === key));
        show($('span', pin), degrees(row.mean));
        map.style.setProperty('--heat-' + key.toLowerCase(), (row.mean - 20) / 20);
      }
      show($('#map-gap'), degrees(round.gap));
      show($('#round-note'), round.note);
      renderPlot(round);
    }

    for (const pin of pins) {
      pin.addEventListener('click', () => {
        const key = pin.dataset.site;
        plan[sites[key].light] = key;
        render();
      });
    }
    slider.addEventListener('input', () => {
      plan.shadeHour = plan.sunHour = Number(slider.value);
      render();
    });
    for (const [light, select] of Object.entries(clocks)) {
      select.addEventListener('change', () => {
        plan[light + 'Hour'] = Number(select.value);
        render();
      });
    }
    $('#draft-plan').addEventListener('click', () => {
      plan = { ...draft };
      render();
    });
    $('#sample-btn').addEventListener('click', () => {
      const round = compare(plan);
      if (first) latest = round;
      else first = round;
      if (round.comparable) report.use(round);
      renderRecords();
    });
    $('#restart').addEventListener('click', () => {
      plan = { ...start };
      first = latest = null;
      report.reset();
      render();
      renderRecords();
    });
    Lab.onLang(() => {
      for (const select of Object.values(clocks)) {
        select.replaceChildren(...hours.map(hour => new Option(L(clockLabel(hour)), hour)));
      }
      render();
      renderRecords();
    });
  }

  function setupNoise() {
    const slider = $('#noise-window');
    const sound = $('.fi-sound');
    function render() {
      const index = Number(slider.value);
      const [gate, courtyard] = noiseSamples[index - 1];
      const label = noiseWindow(index);
      show($('#noise-window-value'), label);
      slider.setAttribute('aria-valuetext', L(label));
      show($('#gate-level'), decibels(gate));
      show($('#court-level'), decibels(courtyard));
      $('#gate-bar').style.setProperty('--level', (gate - 50) * 5 + '%');
      $('#court-bar').style.setProperty('--level', (courtyard - 50) * 5 + '%');
    }
    slider.addEventListener('input', render);
    Lab.onLang(render);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          sound.classList.add('is-in-view');
          observer.disconnect();
        }
      }, { threshold:.4 });
      observer.observe(sound);
    }
  }

  function setupInstruments() {
    const exhibit = $('.fi-instruments');
    const buttons = $$('[data-instrument-choice]', exhibit);
    function render() {
      const key = exhibit.dataset.instrument;
      const reading = instruments[key];
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.instrumentChoice === key));
      }
      show($('#instrument-name'), reading.name);
      show($('#instrument-reading'), reading.reading);
      show($('#instrument-use'), reading.use);
    }
    buttons.forEach(button => {
      button.addEventListener('click', () => {
        exhibit.dataset.instrument = button.dataset.instrumentChoice;
        render();
      });
    });
    Lab.onLang(render);
  }

  const modeledRows = Object.keys(sites).flatMap(key => hours.map(hour => getRow(key, hour)));
  const rounds = ['B', 'C'].flatMap(shade => ['A', 'D'].flatMap(sun => hours.flatMap(shadeHour =>
    hours.map(sunHour => compare({ shade, sun, shadeHour, sunHour }))
  )));
  const reportPlotLabel = row => {
    const reading = valuesLabel(row.values);
    return text(reading.en + ' °C · Mean ' + row.mean + ' °C', reading.zh + ' ℃ · 平均 ' + row.mean + ' ℃');
  };
  const allCopy = [
    lessonTitle, breadcrumb, Lab.UI.home, ...Object.values(speechText), ...navLabels.map(([, label]) => label),
    ...hours.map(clockLabel), splitClocks, ...roundNotes, ...emptyRecords,
    ...reportFocus.map(item => item.name), ...noiseSamples.map((_, i) => noiseWindow(i + 1)), ...noiseSamples.flat().map(decibels),
    ...Object.values(instruments).flatMap(Object.values),
    ...modeledRows.flatMap(row => [plotLabel(row), pinLabel(row), valuesLabel(row.values), bare(row.mean), degrees(row.mean), reportPlotLabel(row)]),
    ...rounds.flatMap(round => [
      degrees(round.gap), savedLine(round, true), savedLine(round, false),
      ...(round.comparable ? [
        ...Object.values(reportCopy(round, simulationExample)),
        ...Object.values(reportCopy(round, recordedExample))
      ] : [])
    ])
  ];

  const inventory = copy => Array.from(new Map(copy.flatMap(localized =>
    Object.entries(localized).map(([lang, value]) => [lang + '|' + value, [value, lang]])
  )).values());
  const fill = (copy, values) => text(
    copy.en.replace(/\{(\w+)\}/g, (_, key) => values[key]),
    copy.zh.replace(/\{(\w+)\}/g, (_, key) => values[key])
  );
  const quizFeedback = quiz.map(item => {
    const answer = item.options[item.answer];
    return text(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
  });
  const progressCopy = quiz.map((_, i) => fill(Lab.UI.q, { n:i + 1, t:quiz.length }));
  const scoreCopy = Array.from({ length:quiz.length + 1 }, (_, i) => fill(Lab.UI.done, { s:i, t:quiz.length }));
  const quizControls = [...quizFeedback, ...progressCopy, ...scoreCopy, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
  Lab.registerPool(() => inventory(quiz.flatMap(item => [item.q, ...item.options, item.explain])));

  function revealExhibit() {
    function reveal() {
      if (!root.hasAttribute('data-fi-booting')) return;
      if (Lab.lang === 'zh') window.LabPinyin?.refresh();
      root.removeAttribute('data-fi-booting');
    }
    const pinyinScript = $('script[src$="/pinyin.js"]');
    if (Lab.lang === 'zh' && !window.LabPinyin && pinyinScript) {
      pinyinScript.addEventListener('load', reveal, { once:true });
      pinyinScript.addEventListener('error', reveal, { once:true });
      window.addEventListener('load', reveal, { once:true });
    } else {
      requestAnimationFrame(reveal);
    }
  }

  Lab.ready(() => {
    revealExhibit();
    const staticCopy = $$('main [data-zh], main [data-alt-zh], .fi-hero [data-zh], .fi-skip')
      .filter(el => !el.closest('[data-noread], [aria-hidden="true"]'))
      .map(el => el.dataset.altZh ? text(el.alt, el.dataset.altZh) : text(el.textContent.trim(), el.dataset.zh));
    const navCopy = $$('[data-nav]').map(el => text(el.dataset.nav, el.dataset.navZh));
    Lab.readAll(() => inventory([...staticCopy, ...navCopy, ...allCopy, ...quizControls]));
    setupNavigation();
    setupField(setupReport());
    setupNoise();
    setupInstruments();
    setupQuiz();
    setupSectionReading();
    const images = $$('[data-alt-zh]').map(img => ({ img, en:img.alt, zh:img.dataset.altZh }));
    Lab.onLang(() => images.forEach(({ img, en, zh }) => { img.alt = L({ en, zh }); }));
  });
})();
