(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const stations = [
    { id: 'west', name: pair('Zhenjiang', '镇江'), pressure: 1016, x: 26, arrival: 1760, departure: 260 },
    { id: 'center', name: pair('Shanghai', '上海'), pressure: 1030, x: 52, arrival: 920 },
    { id: 'east', name: pair('Nagasaki', '长崎'), pressure: 1020, x: 86, arrival: 2600, departure: 390 }
  ];
  const [west, shanghai, east] = stations;
  const text = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    removeShanghai: pair('Remove Shanghai’s report', '取下上海报告'),
    restoreShanghai: pair('Restore Shanghai’s report', '放回上海报告'),
    observe: pair('A barometer at each station gives one pressure reading.', '各站用气压表测得一个读数。'),
    send: pair('The dashed routes show where the reports are going.', '虚线表示报告的传送方向。'),
    plot: pair('Each reading becomes a dot on the profile.', '剖面图上每个圆点代表一个气压读数。'),
    ready: pair('Recorded', '已观测'),
    waiting: pair('Waiting', '待上图'),
    plotted: pair('Plotted', '已上图'),
    removed: pair('Removed', '已取下'),
    assembling: pair('The profile fills as reports reach the chart.', '报告上图后，剖面图上才出现读数。'),
    complete: pair('Shanghai has the highest of the three readings.', '上海的气压读数在三站中最高。'),
    gap: pair('The dashed line between the remaining readings misses Shanghai’s peak.', '两端读数之间的虚线看不出上海的峰值。'),
    endpoint: pair('The line only reaches stations with a report.', '虚线只连接有报告的测站。'),
    one: pair('With one reading, the profile shows a point.', '只有一个读数时，剖面图上只有一个点。'),
    empty: pair('Put a report back to plot its pressure.', '放回一份报告，就能标出它的气压读数。'),
    date: pair('The date box is at the lower right. December 31, 1895 is the date on the chart. The study reproduced the chart many years later.', '日期框在右下角。图上写着1895年12月31日。论文在多年后刊载了这张图。'),
    stationDetail: pair('Small blue marks cluster near the coast. The study lists 16 stations, including Zhenjiang, Shanghai, and Nagasaki.', '蓝色小标记多在沿海一带。研究资料列出16个测站，包括镇江、上海和长崎。'),
    lines: pair('Find the red loops around “High.” They are isobars, lines of equal pressure. The scan leaves some station readings hard to read.', '找“High”（高压）周围的红线。等压线连接气压相同的位置。部分测站读数在扫描图上难以辨认。'),
    stepsLabel: pair('Chart production steps', '天气图制作步骤'),
    findLabel: pair('Chart details', '原图细节'),
    photoAlt: pair('The former observatory building in Xujiahui, Shanghai', '上海徐家汇观象台旧址建筑'),
    speechUnavailable: pair('Audio is unavailable. The current values are in the station table.', '暂时无法朗读。读数可在测站报告表中查看。')
  };

  const quiz = [
    {
      q: pair('Where can you check the date on the original chart?', '原图的日期可以在哪里核对？'),
      options: [pair('Next to each station', '每个测站旁'), pair('In the lower-right box', '右下角的框内'), pair('Inside the red loops', '红色闭合线内')],
      answer: 1, explain: pair('The date box says December 31, 1895.', '右下角的日期框写着1895年12月31日。')
    },
    {
      q: pair('Which item is a single observation?', '哪一项是一次观测？'),
      options: [pair('A map of all 16 stations', '标有16个测站的地图'), pair('A typical winter across the region', '当地冬季的一般情况'), pair('One barometer reading in Shanghai', '上海某个时刻的一次气压表读数')],
      answer: 2, explain: pair('An observation records a reading at a particular place and time.', '一次观测记录一个地点和时刻的读数。')
    },
    {
      q: pair('Which station lies east of both Zhenjiang and Shanghai?', '哪个测站位于镇江和上海的东面？'),
      options: [pair('Nagasaki', '长崎'), pair('Zhenjiang', '镇江'), pair('Shanghai', '上海')],
      answer: 0, explain: pair('On the model map, Nagasaki is across the water from Shanghai, farther east.', '示意图上，长崎在上海以东，两地隔着东海。')
    },
    {
      q: pair('What does a solid dot mean on the model map?', '示意图中的实心圆点表示什么？'),
      options: [pair('An estimate out at sea', '对海上气压的估计'), pair('A port closed by a storm', '因风暴关闭的港口'), pair('A report plotted at its station', '测站报告已标到图上')],
      answer: 2, explain: pair('The model key links each solid dot to a station report on the chart.', '图例说明，实心圆点表示该站报告已上图。')
    },
    {
      q: pair('How did reports from distant stations reach the chart?', '外地测站的报告怎样汇入天气图？'),
      options: [pair('Observers took readings, sent reports, and staff plotted them.', '测站观测后发来报告，观象台再将读数标到图上。'), pair('Staff drew pressure lines first and measured the stations later.', '先画等压线，再到各站测量。'), pair('Each reading was copied to every station.', '把同一个读数抄给各个测站。')],
      answer: 0, explain: pair('A station report could travel by telegraph. Chart makers combined reports in Shanghai.', '测站可用电报传送报告。徐家汇观象台把各站报告汇编成图。')
    },
    {
      q: pair('What does the model lose when you remove Shanghai alone?', '模型只取下上海报告时，图上少了什么？'),
      options: [pair('The Nagasaki reading', '长崎的读数'), pair('The measured peak between the two stations', '两站之间实测的气压峰值'), pair('All evidence of pressure', '所有气压资料')],
      answer: 1, explain: pair('The remaining readings stay in place. The straight estimate between them misses Shanghai’s peak.', '两端的读数仍在，连接它们的直线看不出上海的气压峰值。')
    },
    {
      q: pair('What do the red isobars connect?', '红色等压线连接哪些位置？'),
      options: [pair('Stations with the same name', '名字相同的测站'), pair('Places at the same pressure', '气压相同的位置'), pair('Places that send reports by sea', '通过海路传送报告的地点')],
      answer: 1, explain: pair('Each isobar traces one pressure value. Parts of its path lie between observations.', '每条等压线对应同一个气压值。经过测站之间时，线的位置需要估计。')
    },
    {
      q: pair('Which source shows what the original chart looked like?', '哪份资料可以用来核对原图的样子？'),
      options: [pair('The practice pressure table', '示例气压表'), pair('The 2013 observatory photo', '2013年的观象台照片'), pair('Figure 4 in the historical study', '研究论文里的图4')],
      answer: 2, explain: pair('Figure 4 reproduces the 1895 chart. The table uses practice values.', '图4刊载了1895年的天气图。表中的气压读数用于练习。')
    }
  ];

  const exhibit = $('#wx-exhibit');
  const playButton = $('#wx-play');
  const replayButton = $('#wx-replay');
  const comparison = $('#wx-compare');
  const detailText = $('#wx-detail-text');
  const textNodes = $$('main [data-zh], .wx-hero [data-zh]').map(el => ({
    el, label: pair(el.textContent.trim(), el.dataset.zh)
  }));
  const engraving = $('#wx-engraving');
  const stepButtons = $$('[data-wx-step]');
  const detailButtons = $$('[data-wx-detail]');
  const arrivalMark = $('#wx-arrival');
  const stationNodes = stations.map(station => {
    const button = $(stationSelector('pin', station.id));
    const row = $(stationSelector('row', station.id));
    const point = $(stationSelector('point', station.id));
    point.style.left = station.x + '%';
    point.style.top = y(station.pressure) + '%';
    const route = $(`path${stationSelector('route', station.id)}`);
    return {
      station, button, row, point, mapValue: $(stationSelector('map-value', station.id)),
      route, length: route?.getTotalLength(), packet: $(`g${stationSelector('route', station.id)}`),
      cells: row.querySelectorAll('td')
    };
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const end = east.arrival;
  const stageTimes = { observe: 0, send: 650, plot: end };
  const plotTimes = [west.departure, ...stations.map(station => station.arrival)];
  const omitted = new Set();
  let elapsed = 0;
  let playing = false;
  let frame;
  let previousFrame;
  let speechRequest = 0;

  function stationSelector(key, id) {
    return `[data-wx-${key}="${id}"]`;
  }

  function y(pressure) {
    return 8 + (1030 - pressure) * 5;
  }

  function put(el, label) {
    const value = L(label);
    if (el.textContent !== value && el.dataset.wxLabel !== value) el.textContent = value;
    el.dataset.wxLabel = value;
    el.dataset.readPara = JSON.stringify(clips(value));
  }

  function clips(value) {
    return Lab.readMax && value.length > Lab.readMax(Lab.lang) && Lab.paragraphClips
      ? Lab.paragraphClips(value, Lab.lang) : [value];
  }

  function activeStations() {
    return stations.filter(station => !omitted.has(station.id) && station.arrival <= elapsed);
  }

  function showDetail(id) {
    engraving.dataset.detail = id;
    detailButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.wxDetail === id));
    put(detailText, id === 'stations' ? text.stationDetail : text[id]);
  }

  function statusFor(active) {
    if (omitted.size === stations.length) return text.empty;
    if (elapsed < end) return text.assembling;
    if (active.length === 3) return text.complete;
    if (active.length === 2) return omitted.has(shanghai.id) ? text.gap : text.endpoint;
    return active.length === 1 ? text.one : text.empty;
  }

  function numericSummary(active) {
    if (active.length !== 3) return '';
    const difference = shanghai.pressure - Math.max(west.pressure, east.pressure);
    return L(pair(`Shanghai is ${difference} hPa above the next highest station.`, `上海比气压第二高的测站高 ${difference} 百帕。`));
  }

  function render(announce = false) {
    const phase = elapsed < west.departure ? 'observe' : elapsed < shanghai.arrival ? 'send' : 'plot';
    const active = activeStations();
    const verdict = statusFor(active);
    exhibit.dataset.phase = phase;
    exhibit.dataset.playing = playing;
    put(playButton, playing ? text.pause : text.play);
    playButton.hidden = elapsed === end;
    replayButton.classList.toggle('wx-primary', elapsed === end);
    put(comparison, omitted.has(shanghai.id) ? text.restoreShanghai : text.removeShanghai);
    put($('#wx-step-note'), text[phase]);
    stepButtons.forEach(button => {
      if (button.dataset.wxStep === phase) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    for (const { station, button, row, point, mapValue, route, cells } of stationNodes) {
      const missing = omitted.has(station.id);
      const plotted = active.includes(station);
      const mark = missing ? 'removed' : plotted ? 'plotted' : phase === 'observe' ? 'ready' : 'waiting';
      button.dataset.mark = row.dataset.mark = mark;
      button.setAttribute('aria-pressed', String(!missing));
      button.setAttribute('aria-label', L(station.name));
      mapValue.textContent = plotted ? `${station.pressure} hPa` : '';
      cells[0].textContent = missing ? '—' : station.pressure;
      put(cells[1], text[mark]);
      point.hidden = !plotted;
      if (route) route.style.display = missing ? 'none' : '';
    }
    $('#wx-estimate').setAttribute('points', active.map(station => `${station.x},${y(station.pressure)}`).join(' '));
    $('#wx-tally').textContent = `${active.length} / ${stations.length}`;
    put($('#wx-verdict'), verdict);
    const difference = numericSummary(active);
    $('#wx-difference').textContent = difference;
    $('#wx-difference').hidden = !difference;
    if (announce) {
      $('#wx-announcement').textContent = `${L(text[phase])} ${active.length} / ${stations.length}. ${L(verdict)} ${difference}`.trim();
    }
  }

  function drawRoutes() {
    for (const { station, route, length, packet } of stationNodes) {
      if (!packet) continue;
      const visible = !motion.matches && elapsed >= station.departure && elapsed < station.arrival && !omitted.has(station.id);
      packet.style.visibility = visible ? 'visible' : 'hidden';
      if (visible) {
        const progress = (elapsed - station.departure) / (station.arrival - station.departure);
        const eased = progress * progress * (3 - 2 * progress);
        const { x, y } = route.getPointAtLength(length * eased);
        packet.setAttribute('transform', `translate(${x} ${y})`);
      }
    }
    const sinceArrival = elapsed - west.arrival;
    const halo = !motion.matches && !omitted.has(west.id) && sinceArrival >= 0 && sinceArrival < 460;
    arrivalMark.style.opacity = halo ? String(.7 * (1 - sinceArrival / 460)) : '0';
    if (halo) arrivalMark.setAttribute('r', 9 + sinceArrival * .035);
  }

  function syncPlayback() {
    cancelAnimationFrame(frame);
    previousFrame = undefined;
    if (playing && !document.hidden) frame = requestAnimationFrame(advance);
  }

  function advance(now) {
    const previousElapsed = elapsed;
    elapsed = Math.min(end, elapsed + now - (previousFrame ?? now));
    previousFrame = now;
    drawRoutes();
    if (elapsed === end) {
      playing = false;
      const focusPlay = document.activeElement === playButton;
      render();
      if (focusPlay) replayButton.focus();
      return;
    }
    if (plotTimes.some(mark => previousElapsed < mark && elapsed >= mark)) render();
    frame = requestAnimationFrame(advance);
  }

  function seek(time, autoplay = false, announce = true) {
    elapsed = time;
    playing = autoplay;
    const focusPlay = elapsed === end && document.activeElement === playButton;
    render(announce);
    drawRoutes();
    syncPlayback();
    if (focusPlay) replayButton.focus();
  }

  function restart(autoplay, announce = true) {
    omitted.clear();
    seek(0, autoplay, announce);
  }

  function toggle(station) {
    if (omitted.has(station.id)) omitted.delete(station.id);
    else omitted.add(station.id);
    seek(end);
  }

  function registerLabels() {
    for (const { el, label } of textNodes) {
      if (el.matches('button, a, span, caption, th, summary, p, h1, h2, h3, figcaption')) el.dataset.readPara = JSON.stringify(clips(L(label)));
    }
  }

  const { stepsLabel, findLabel, ...visibleText } = text;
  const lessonText = [...textNodes.map(({ label }) => label), ...Object.values(visibleText),
    Lab.UI.right, Lab.UI.wrong, Lab.UI.nextQ, Lab.UI.again];
  const readRows = labels => labels.flatMap(label => clips(L(label).trim()).map(clip => [clip, Lab.lang]));
  Lab.readAll(() => readRows(lessonText));
  Lab.registerPool(() => readRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));

  Lab.ready(() => {
    $('.lab-footer > p')?.replaceWith($('.wx-standards'));
    for (const { station, button } of stationNodes) button.onclick = () => toggle(station);
    comparison.onclick = () => toggle(shanghai);
    stepButtons.forEach(button => {
      button.onclick = () => seek(stageTimes[button.dataset.wxStep]);
    });
    detailButtons.forEach(button => { button.onclick = () => showDetail(button.dataset.wxDetail); });
    playButton.onclick = () => seek(elapsed, !playing, false);
    replayButton.onclick = () => restart(true);
    $('#wx-reset').onclick = () => restart(false);
    const speechStatus = $('#wx-speech-status');
    $('#wx-read-values').onclick = () => {
      const request = ++speechRequest;
      const unavailable = () => {
        if (request !== speechRequest) return;
        put(speechStatus, text.speechUnavailable);
        speechStatus.hidden = false;
      };
      speechStatus.hidden = true;
      if (!window.speechSynthesis) {
        unavailable();
        return;
      }
      const active = activeStations();
      const unit = Lab.lang === 'zh' ? '百帕' : 'hectopascals';
      const values = active.map(station => `${L(station.name)} ${station.pressure} ${unit}.`);
      Lab.speak([L(statusFor(active)), ...values, numericSummary(active)].join(' ').trim(), {
        onend: ok => { if (!ok) unavailable(); }
      });
    };
    document.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener('change', drawRoutes);
    const quizHost = $('#wx-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = $('.qtext', quizHost);
    const feedback = $('.feedback', quizHost);
    const registerFeedback = () => {
      const message = feedback.textContent;
      const prefix = L(Lab.UI.wrong);
      if (!message) delete feedback.dataset.readPara;
      else if (message.startsWith(prefix)) feedback.dataset.readPara = JSON.stringify([prefix.trim(), message.slice(prefix.length)]);
      else feedback.dataset.readPara = JSON.stringify(clips(message));
    };
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    quizHost.addEventListener('click', event => {
      registerFeedback();
      if (event.target.closest('.opt')) $('.qnext', quizHost).focus({ preventScroll: true });
      if (event.target.closest('.qnext')) question.focus();
    });
    const photo = $('#wx-photo');
    const photoFailed = () => {
      photo.hidden = true;
      $('#wx-photo-status').hidden = false;
    };
    photo.addEventListener('error', photoFailed);
    if (photo.complete && !photo.naturalWidth) photoFailed();
    Lab.onLang(() => {
      speechRequest++;
      registerLabels();
      $('#wx-steps').setAttribute('aria-label', L(stepsLabel));
      $('#wx-find').setAttribute('aria-label', L(findLabel));
      photo.alt = L(text.photoAlt);
      if (!speechStatus.hidden) put(speechStatus, text.speechUnavailable);
      registerFeedback();
      showDetail(engraving.dataset.detail);
      render();
    });
    if (motion.matches) seek(end, false, false);
    else restart(true, false);
  });
})();
