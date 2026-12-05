'use strict';

(() => {
  const $ = id => document.getElementById('ws-' + id);
  const buttons = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const text = {
    a: pair('Station A', 'A 站'),
    b: pair('Station B', 'B 站'),
    ref: pair('NOAA reference', 'NOAA 参照值'),
    time: pair('Time', '时间'),
    temp: pair('Air temperature (°C)', '气温（°C）'),
    rh: pair('Relative humidity (%)', '相对湿度（%）'),
    ready: pair('Ready to collect readings from both stations.', '两站已就位，可以开始采样。'),
    revised: pair('Setup changed. Sample again to see the new results.', '设置已更改。重新采样后可查看新结果。'),
    sampling: pair('Sampling and sending readings…', '正在采样并发送读数……'),
    complete: pair('Sampling complete. Inspect your results below.', '采样完成。请在下方查看结果。'),
    restored: pair('The shared simulation has been restored.', '已恢复链接中的模拟和看板设置。'),
    invalid: pair('This dashboard link could not be opened. Use the station setup to start a new simulation.', '这个看板链接无法恢复。你可以重新布置气象站并开始采样。'),
    pending: pair('Waiting for report', '等待上报'),
    missing: pair('Report missing', '报告未送达'),
    fault: pair('Reading needs a check', '读数待核查'),
    network: pair('B measured at this time, but its report did not reach the dashboard.', 'B 站在这个时刻完成了测量，但报告没有传到看板。'),
    spike: pair('Compare A’s unusual reading with the readings just before and after it. Keep the original value and flag it for checking.', '把 A 站的异常读数与前后读数对照。保留原始读数，并标记为待核查。'),
    usual: pair('Use the time slider to look for a difference that lasts for several hours.', '调整时间滑块，看看读数差异是否持续了几个小时。'),
    mean: pair('Average gap from NOAA', '与 NOAA 的平均差值'),
    points: pair(' percentage points', ' 个百分点'),
    received: pair('Reports received', '已收到的报告'),
    usable: pair('Readings used in the comparison', '纳入比较的读数'),
    date: pair('May 16, 2024', '2024 年 5 月 16 日'),
    zone: pair('EST (UTC−05:00)', '东部标准时间（UTC−05:00）'),
    hourly: pair('Every hour', '每小时'),
    twoHours: pair('Every two hours', '每两小时'),
    data: pair('Campus observations', '校园观测值'),
    reading: pair('Reading', '读数'),
    viewReadings: pair('View station readings', '查看这座站的读数'),
    gaps: pair('Gaps without a diamond mark reports that did not arrive.', '没有菱形标记的空档表示报告未送达。'),
    diamond: pair('A diamond flags a reading to check. The line also breaks at that reading.', '菱形标出待核查的读数，折线也在该处断开。'),
    noIssues: pair('All reports arrived, and none were flagged.', '报告全部送达，没有读数被标记为待核查。'),
    reportContext: pair('Add the site, date, time zone and unit so visitors can interpret the readings.', '补上测点、日期、时区和单位，方便访客理解读数。'),
    reportQuality: pair('Explain gaps and flag suspicious readings so visitors can tell where the evidence is weaker.', '标明缺测和可疑读数，让访客知道哪些地方需要谨慎解读。'),
    reportSite: pair('Would this site represent open areas? Compare it with the lawn before choosing the lead station.', '这个测点能代表开阔地吗？选主要测点前，先和草坪上的读数比较。'),
    reportNoLawn: pair('To test which site represents open areas, move one station to the lawn and sample again.', '要找出能代表校园开阔地的测点，请把一座站移到草坪后重新采样。'),
    reportReady: pair('This view gives visitors the open-lawn readings, their context and any quality warnings.', '访客现在可以看到开阔草坪的读数、测量背景和数据质量提示。'),
    copied: pair('Link copied.', '链接已复制。'),
    selectLink: pair('The link is selected. Use your device’s copy command.', '链接已选中，请用设备的复制功能。'),
    updatedLink: pair('The link now opens in this language. Copy it again to share this version.', '链接已更新为当前语言。请重新复制以分享这个版本。'),
    photo: pair('Weather instruments on metal frames in open grassland.', '开阔草地上，金属支架安装着气象观测仪器。'),
    video: pair('How to build a weather station, U.S. Army ERDC', '美国陆军工程研发中心：怎样搭建气象站'),
    voice: pair('Read-aloud voice', '朗读声音'),
    explore: pair('All computer science topics', '全部计算机科学主题'),
  };
  const sites = {
    lawn: { name: pair('Open lawn', '开阔草坪'), detail: pair('A ventilated shield over grass keeps direct sunlight off the probe.', '草地上的通风防辐射罩能挡住直射探头的阳光。'), temp: 0, rh: 0 },
    court: { name: pair('Court edge', '球场边'), detail: pair('Dark pavement warms the nearby air. Here the probe also gets some direct sun.', '深色地面会加热附近的空气，这里的探头还会被太阳直射。'), temp: 3.6, rh: -7 },
    grove: { name: pair('Shady grove', '林荫角'), detail: pair('Air under the trees is cooler and often has higher relative humidity.', '树荫下的空气较凉，相对湿度往往较高。'), temp: -2, rh: 7 },
    wall: { name: pair('South wall', '南墙边'), detail: pair('This sun-facing wall warms up and releases heat into the nearby air.', '朝阳的墙面晒热后，会把热量传给附近的空气。'), temp: 5, rh: -11 },
  };
  const stations = [text.a, text.b, text.ref];
  const hours = Array.from({length: 11}, (_, i) => String(i + 8).padStart(2, '0') + ':00');
  // NOAA USCRN 63850, local standard date 20240516, hours ending 0800–1800.
  // T_HR_AVG and RH_HR_AVG; humidity quality flags are all zero.
  const reference = {
    temp: [19.4, 21.9, 24, 25, 25.9, 27.1, 27.7, 27.9, 28.6, 28.4, 27.9],
    rh: [87, 75, 66, 62, 59, 56, 54, 54, 51, 52, 53],
  };
  const model = {
    temp: [20, 21.6, 23.6, 25.1, 25.9, 26.7, 27.4, 27.8, 28, 28.3, 27.6],
    rh: [85, 77, 69, 64, 61, 57, 55, 53, 51, 52, 55],
  };
  const sun = [.12, .26, .43, .59, .74, .9, 1, .98, .87, .65, .4];
  const precision = {temp:1, rh:0};
  const chartTicks = {temp:[16,22,28,34,40,46], rh:[0,20,40,60,80,100]};
  const selectedSites = ['lawn', 'court'];
  let moving = 0;
  let run = null;
  let priorRun = null;
  let timer;
  let flowStage = 0;
  let idleStatus = text.ready;
  let copyStatus;

  const L = Lab.L;
  const label = (id, entry) => {
    const node = $(id);
    const value = entry ? L(entry) : '';
    if (node.textContent !== value) node.textContent = value;
  };
  const metric = () => $('metric').value;
  const interval = () => Number($('interval').value);
  const readout = (value, key, withUnit = true) => value.toFixed(precision[key]) + (withUnit ? (key === 'rh' ? '%' : ' °C') : '');
  const leadStation = () => Number($('lead').value);
  const inRange = () => Number($('time').value);
  const schedule = step => hours.map((_, i) => i).filter(i => i % step === 0);

  function valueAt(site, key, station, hour, spikeEnabled) {
    const flagged = station === 0 && hour === 6 && spikeEnabled;
    const shift = flagged ? (key === 'temp' ? 9 : -26) : 0;
    const value = model[key][hour] + sites[site][key] * sun[hour] + shift;
    return {value:Number(value.toFixed(precision[key])), flagged};
  }

  function makeRun() {
    const key = metric();
    const times = schedule(interval());
    const data = selectedSites.map((site, station) => times.map(hour => {
      const {value, flagged} = valueAt(site, key, station, hour, $('spike').checked);
      const missing = station === 1 && [4, 6].includes(hour) && $('drop').checked;
      return {hour, value:missing ? null : value, flagged};
    }));
    data.push(times.map(hour => ({hour, value:reference[key][hour], flagged:false})));
    return {key, times, data, progress:0, sites:[...selectedSites]};
  }

  function drawMap() {
    const c = $('map').getContext('2d');
    const rect = (x,y,w,h,r,color) => {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(x,y,w,h,r);
      c.fill();
    };
    const trail = (path, color, width, dash = []) => {
      c.beginPath();
      c.setLineDash(dash);
      c.lineWidth = width;
      c.lineCap = 'round';
      c.strokeStyle = color;
      path.forEach(([x,y]) => c.lineTo(x,y));
      c.stroke();
      c.setLineDash([]);
    };
    const tree = (x, y, r) => {
      c.fillStyle = '#315b3c35';
      c.beginPath();
      c.ellipse(x+13,y+17,r*1.1,r*.77,.35,0,Math.PI*2);
      c.fill();
      for (const [dx,dy,scale,color] of [[0,0,1,'#64895d'],[-.2,-.2,.72,'#80a86f'],[.24,-.25,.55,'#90b780']]) {
        c.beginPath();
        c.fillStyle = color;
        c.arc(x+dx*r,y+dy*r,r*scale,0,Math.PI*2);
        c.fill();
      }
    };
    rect(0,0,960,592,0,'#dce8b8');
    rect(27,27,906,538,30,'#d1e2a9');
    for (let x=56; x<940; x+=26) for (let y=52; y<560; y+=27) {
      rect(x,y,2.6,2.6,1,'#5f935743');
    }
    trail([[30,315],[440,315],[522,369],[934,369]],'#b0be8d',34);
    trail([[30,312],[440,312],[523,365],[934,365]],'#ece5c7',26);
    trail([[501,26],[501,321],[526,365],[526,560]],'#aebf91',27);
    trail([[501,26],[501,321],[526,365],[526,560]],'#ece5c7',20);
    rect(88,66,328,203,49,'#b9d697');
    c.beginPath();
    c.ellipse(250,166,125,72,0,0,Math.PI*2);
    c.strokeStyle = '#edf0cb'; c.lineWidth = 3; c.stroke();
    rect(566,57,302,227,32,'#a9b786');
    rect(579,61,271,204,24,'#c98267');
    rect(594,75,240,174,18,'#da9a78');
    c.strokeStyle = '#fff0d4'; c.lineWidth = 3; c.strokeRect(610,91,209,143);
    trail([[717,91],[717,234]],'#fff0d4',3);
    c.beginPath(); c.arc(717,162,27,0,Math.PI*2); c.stroke();
    for (const [x,y,r] of [[100,374,30],[142,410,43],[120,476,38],[177,526,37],[216,390,42],[275,411,41],[316,476,41],[395,442,35],[400,503,44],[265,516,32],[892,118,32],[885,461,37],[67,85,26],[436,74,23]]) tree(x,y,r);
    rect(582,401,268,125,13,'#9eac84');
    rect(591,400,245,102,10,'#688a84');
    rect(599,405,229,70,7,'#8aaca1');
    trail([[601,443],[827,443]],'#cde4c8',3);
    rect(598,478,231,13,4,'#e2e6ba');
  }

  function renderSites() {
    buttons('[data-station]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.station) === moving));
    buttons('[data-site]').forEach(b => {
      const occupant = selectedSites.indexOf(b.dataset.site);
      b.dataset.occupant = occupant === -1 ? '' : occupant;
      b.querySelector('b').textContent = ['A','B'][occupant] || '';
      b.setAttribute('aria-pressed', occupant === moving);
      const name = L(sites[b.dataset.site].name);
      b.setAttribute('aria-label', occupant === -1 ? name : name + ' · ' + L(stations[occupant]));
    });
    const site = sites[selectedSites[moving]];
    $('site-note').innerHTML = `<b>${L(stations[moving])} · ${L(site.name)}</b><p>${L(site.detail)}</p>`;
  }

  function setSite(site) {
    const other = 1 - moving;
    if (selectedSites[moving] === site) return;
    if (selectedSites[other] === site) selectedSites[other] = selectedSites[moving];
    selectedSites[moving] = site;
    resetRun();
    renderSites();
  }

  function resetRun() {
    clearInterval(timer);
    if (isComplete()) priorRun = run;
    run = null;
    idleStatus = text.revised;
    clearShare();
    renderRun();
  }

  function startRun(fast = false) {
    clearInterval(timer);
    if (isComplete()) priorRun = run;
    clearShare();
    run = makeRun();
    flowStage = 0;
    $('time').max = run.times.length - 1;
    $('time').value = 0;
    if (fast || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishRun(!fast);
      return;
    }
    renderRun();
    timer = setInterval(advance, 205);
  }

  function advance() {
    if (flowStage < 3) {
      flowStage++;
      renderRun();
      return;
    }
    $('time').value = run.progress;
    run.progress++;
    if (run.progress === run.times.length) {
      finishRun();
      return;
    }
    renderRun();
  }

  function finishRun(moveFocus = document.activeElement === $('finish') || document.activeElement === $('run')) {
    clearInterval(timer);
    run.progress = run.times.length;
    $('time').value = run.times.indexOf(6);
    renderRun();
    if (moveFocus) {
      const heading = $('evidence-title');
      heading.focus({preventScroll:true});
      heading.closest('article').scrollIntoView({block:'start', behavior:'instant'});
    }
  }

  function isComplete() {
    return run && run.progress === run.times.length;
  }

  function tile(title, value, note = '') {
    return `<div><dt>${title}</dt><dd>${value}</dd>${note ? '<dd class="ws-tile-note">' + note + '</dd>' : ''}</div>`;
  }

  function shown(sample, withUnit = true, lang = Lab.lang) {
    if (sample.value === null) return text.missing[lang];
    return readout(sample.value, run.key, withUnit);
  }

  function siteName(station) {
    return L(sites[run.sites[station]].name);
  }

  function renderTime() {
    const index = inRange();
    const hour = hours[run.times[index]];
    $('hour').textContent = hour;
    const received = index < run.progress;
    const row = run.data.map(series => series[index]);
    $('time').setAttribute('aria-valuetext', [hour, ...row.map((sample, i) => `${L(stations[i])} ${received ? shown(sample) : L(text.pending)}`)].join(', '));
    $('readings').innerHTML = run.data.map((series, id) => {
      const sample = series[index];
      return tile(L(stations[id]), received ? shown(sample) : L(text.pending), received && sample.flagged ? L(text.fault) : '');
    }).join('');
    const notes = [];
    if (row[1].value === null) notes.push(text.network);
    if (row[0].flagged) notes.push(text.spike);
    const messages = isComplete() ? (notes.length ? notes : [text.usual]) : [];
    const observation = messages.map(entry => `<p>${L(entry)}</p>`).join('');
    if ($('observation').innerHTML !== observation) $('observation').innerHTML = observation;
    drawMainChart();
  }

  function flaggedCell(value, lang = Lab.lang) {
    return `${value} <small>${text.fault[lang]}</small>`;
  }

  function renderTable() {
    label('caption', text[run.key]);
    $('thead').innerHTML = '<tr>' + [text.time, ...stations].map(entry => `<th scope="col">${L(entry)}</th>`).join('') + '</tr>';
    $('tbody').innerHTML = run.times.map((hour, index) => `<tr><th scope="row">${hours[hour]}</th>${
      run.data.map(series => {
        const s = series[index];
        return `<td>${s.flagged ? flaggedCell(shown(s)) : shown(s)}</td>`;
      }).join('')
    }</tr>`).join('');
    $('summary').innerHTML = performance(run);
    $('prior').hidden = !priorRun;
    if (priorRun) {
      $('prior-setup').textContent = runDescription(priorRun.key, priorRun.times.length);
      $('prior-note').hidden = priorRun.key === run.key && comparisonHours(priorRun).join() === comparisonHours(run).join();
      $('prior-summary').innerHTML = performance(priorRun);
    }
  }

  function comparisonHours(report) {
    return report.times.filter((_, i) => report.data.slice(0, 2).every(series => series[i].value !== null && !series[i].flagged));
  }

  function performance(report) {
    const sharedHours = comparisonHours(report);
    return report.data.slice(0, 2).map((series, station) => {
      const reports = series.filter(s => s.value !== null);
      const totalGap = series.reduce((sum, s) => sharedHours.includes(s.hour) ?
        sum + Math.abs(s.value - reference[report.key][s.hour]) : sum, 0);
      const mean = averageGap(totalGap, sharedHours.length, report.key);
      return tile(L(stations[station]) + ' · ' + L(sites[report.sites[station]].name), mean,
        reportCounts(reports.length, series.length, sharedHours.length));
    }).join('');
  }

  function averageGap(totalGap, count, key, lang = Lab.lang) {
    const unit = key === 'rh' ? text.points[lang] : ' °C';
    return `${text.mean[lang]} ${(totalGap / count).toFixed(1)}${unit}`;
  }

  function reportCounts(received, planned, usable, lang = Lab.lang) {
    return `<span>${text.received[lang]} ${received}/${planned}</span> · <span>${text.usable[lang]} ${usable}</span>`;
  }

  function runDescription(key, length, lang = Lab.lang) {
    return `${text[key][lang]} · ${(length === hours.length ? text.hourly : text.twoHours)[lang]}`;
  }

  function renderRun() {
    const complete = isComplete();
    const running = Boolean(run && !complete);
    $('finish').hidden = !running;
    $('run').setAttribute('aria-disabled', String(running));
    $('results').hidden = !run;
    $('empty').hidden = Boolean(run);
    $('time').disabled = running;
    $('data').hidden = !complete;
    $('summary').parentElement.hidden = !complete;
    $('publish-options').hidden = !complete;
    $('visitor').hidden = !complete;
    $('share-empty').hidden = Boolean(complete);
    label('run-status', !run ? idleStatus : running ? text.sampling : run.restored ? text.restored : text.complete);
    buttons('#ws-flow li').forEach((node, i) => node.classList.toggle('is-sending', running && i === flowStage));
    if (!run) return;
    label('metric-title', text[run.key]);
    $('legend').innerHTML = stations.map((entry, i) =>
      `<li><i class="ws-swatch ${['','ws-b','ws-ref'][i]}" aria-hidden="true"></i><span>${L(entry)}${i < 2 ? ' · ' + siteName(i) : ''}</span></li>`).join('');
    renderTime();
    if (complete) {
      renderTable();
      renderPreview();
    }
  }

  function chartGeometry(width) {
    return {left:35, right:width - 22};
  }

  function drawChart(canvas, series, selected = -1, flags = true) {
    const {width, height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const c = canvas.getContext('2d');
    c.scale(ratio, ratio);
    const {left, right} = chartGeometry(width);
    const top = 15, bottom = height - 33;
    const ticks = chartTicks[run.key];
    const x = hour => left + hour / 10 * (right - left);
    const y = value => bottom - (value - ticks[0]) / (ticks.at(-1) - ticks[0]) * (bottom - top);
    const css = getComputedStyle(canvas);
    const ink = css.getPropertyValue('--ink-2').trim();
    const grid = css.getPropertyValue('--line').trim();
    const colors = buttons('#ws-legend .ws-swatch').map(el => getComputedStyle(el).borderTopColor);
    c.font = '600 12px Nunito, system-ui, sans-serif';
    c.textBaseline = 'middle';
    c.fillStyle = ink;
    c.strokeStyle = grid;
    c.lineWidth = 1;
    for (const tick of ticks) {
      c.textAlign = 'right';
      c.fillText(tick, left - 7, y(tick));
      c.beginPath(); c.moveTo(left,y(tick)); c.lineTo(right,y(tick)); c.stroke();
    }
    c.textAlign = 'center';
    for (const hour of (width < 410 ? [0,4,8,10] : [0,2,4,6,8,10])) {
      c.fillText(hours[hour], x(hour), bottom + 17);
    }
    if (selected !== -1) {
      c.strokeStyle = ink;
      c.globalAlpha = .6;
      c.setLineDash([3,4]);
      c.beginPath(); c.moveTo(x(selected),top); c.lineTo(x(selected),bottom); c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 1;
    }
    for (const id of series) {
      const values = run.data[id].slice(0, run.progress);
      c.strokeStyle = colors[id];
      c.fillStyle = colors[id];
      c.lineWidth = 2.3;
      c.lineJoin = 'round';
      c.setLineDash([[],[6,4],[2,5]][id]);
      c.beginPath();
      let connected = false;
      for (const sample of values) {
        if (sample.value === null || (sample.flagged && flags)) {
          connected = false;
          continue;
        }
        const px = x(sample.hour), py = y(sample.value);
        if (connected) c.lineTo(px,py); else c.moveTo(px,py);
        connected = true;
      }
      c.stroke();
      c.setLineDash([]);
      for (const sample of values) {
        if (sample.value === null) continue;
        const px = x(sample.hour), py = y(sample.value);
        c.beginPath();
        if (sample.flagged && flags) {
          c.moveTo(px,py - 5); c.lineTo(px + 5,py); c.lineTo(px,py + 5); c.lineTo(px - 5,py); c.closePath();
          c.stroke();
        } else if (id === 1) {
          const r = sample.hour === selected ? 3.8 : 2.5;
          c.fillRect(px - r,py - r,r * 2,r * 2);
        } else {
          c.arc(px,py,sample.hour === selected ? 4.2 : 2.6,0,Math.PI * 2);
          c.fill();
        }
      }
    }
  }

  function drawMainChart() {
    if (run) drawChart($('chart'), [2,1,0], run.times[inRange()]);
  }

  function renderPreview() {
    const lead = leadStation();
    const context = $('context').checked;
    const quality = $('quality').checked;
    const heading = context ? L(text[run.key]) : L(text.data);
    const meta = dashboardContext(lead, run.sites[lead]);
    const open = $('preview-readings')?.open;
    const samples = run.data[lead];
    const rows = samples.map(sample => {
      const value = sample.value === null && !quality ? '—' : shown(sample, context);
      return `<tr><th scope="row">${hours[sample.hour]}</th><td>${quality && sample.flagged ? flaggedCell(value) : value}</td></tr>`;
    }).join('');
    const notes = [];
    if (samples.some(sample => sample.value === null)) notes.push(text.gaps);
    if (samples.some(sample => sample.flagged)) notes.push(text.diamond);
    if (!notes.length) notes.push(text.noIssues);
    $('preview').innerHTML = `<strong>${heading}</strong>${
      context ? '<p class="ws-preview-meta">' + meta + '</p>' : ''
    }<div class="ws-chart"><canvas id="ws-preview-chart" aria-hidden="true"></canvas></div>${
      quality ? notes.map(entry => '<p class="ws-small">' + L(entry) + '</p>').join('') : ''
    }<details id="ws-preview-readings"${open ? ' open' : ''}>
      <summary>${L(text.viewReadings)}</summary>
      <table class="ws-table"><thead><tr><th scope="col">${L(text.time)}</th><th scope="col">${context ? heading : L(text.reading)}</th></tr></thead>
        <tbody>${rows}</tbody></table>
    </details>`;
    drawChart($('preview-chart'), [lead], -1, quality);
    const siteHint = run.sites[lead] === 'lawn' ? text.reportReady :
      run.sites.includes('lawn') ? text.reportSite : text.reportNoLawn;
    label('review', !context ? text.reportContext : !quality ? text.reportQuality : siteHint);
  }

  function dashboardContext(lead, site, lang = Lab.lang) {
    return [stations[lead], sites[site].name, text.date, text.zone].map(entry => entry[lang]).join(' · ');
  }

  function clearShare() {
    $('link-box').hidden = true;
    copyStatus = null;
    label('copy-status', copyStatus);
    $('link').value = '';
  }

  function showLink(moveFocus = false) {
    const url = new URL(location.href);
    const configuration = [
      ...selectedSites, metric(), interval(), leadStation(),
      ...['drop','spike','context','quality'].map(id => $(id).checked ? '1' : '0'),
    ].join('.');
    url.search = new URLSearchParams({lang:Lab.lang, station:configuration}).toString();
    url.hash = 'dashboard';
    const link = $('link');
    if (!moveFocus && copyStatus && link.value !== url.href) copyStatus = text.updatedLink;
    link.value = url.href;
    $('link-box').hidden = false;
    if (moveFocus) {
      copyStatus = null;
      label('copy-status', copyStatus);
      link.focus();
      link.select();
    }
  }

  async function copyLink() {
    const value = $('link').value;
    try {
      await navigator.clipboard.writeText(value);
      if ($('link').value !== value) return;
      copyStatus = text.copied;
    } catch {
      if ($('link').value !== value) return;
      $('link').focus();
      $('link').select();
      copyStatus = text.selectLink;
    }
    label('copy-status', copyStatus);
  }

  function restore() {
    const saved = new URLSearchParams(location.search).get('station');
    if (saved === null) return false;
    const [a, b, key, step, lead, ...checks] = saved.split('.');
    if (!Object.hasOwn(sites,a) || !Object.hasOwn(sites,b) || a === b ||
        !Object.hasOwn(model,key) || !['1','2'].includes(step) || !['0','1'].includes(lead) ||
        checks.length !== 4 || !checks.every(bit => ['0','1'].includes(bit))) {
      idleStatus = text.invalid;
      return false;
    }
    selectedSites.splice(0, 2, a, b);
    $('metric').value = key;
    $('interval').value = step;
    $('lead').value = lead;
    ['drop','spike','context','quality'].forEach((id, i) => { $(id).checked = checks[i] === '1'; });
    startRun(true);
    run.restored = true;
    return true;
  }

  const question = (q, options, answer, explain) => ({q, options, answer, explain});
  const quiz = [
    question(pair('Where should you place a sensor to measure air temperature for the open areas of campus?', '要测出能代表校园开阔地的气温，传感器应装在哪里？'), [
      pair('Against a sunny south wall', '紧贴向阳的南墙'),
      pair('Over an open lawn in a ventilated shield', '开阔草坪上方，探头装在通风防辐射罩里'),
      pair('On the asphalt surface', '直接放在沥青地面上'),
    ], 1, pair('An open spot and a ventilated shield reduce the effects of hot surfaces and direct sunlight on the probe.', '开阔的场地和通风防辐射罩能减少热地面和日晒对探头的影响。')),
    question(pair('Which is the best-labeled record for comparing hourly air temperatures from different stations?', '要比较不同气象站的小时平均气温，哪条记录的标注最完整？'), [
      pair('24.6, air', '24.6，空气'),
      pair('Station B, 24.6 at noon', 'B 站，中午 24.6'),
      pair('Station B at the court edge, 24.6 °C hourly average air temperature, hour ending May 16, 2024, 12:00 EST', 'B 站（球场边），2024 年 5 月 16 日东部标准时间 12:00 前一小时的平均气温为 24.6 °C'),
    ], 2, pair('Metadata describe a reading, including the site, the unit and when and how it was measured. Compare matching times and check that both reports average the same length of time.', '元数据描述一条读数的测点、单位、时间和测量方式。比较时要对齐时间，并确认两条读数采用相同长度的时段来计算平均值。')),
    question(pair('Station B lost its connection at noon. How should its noon reading appear?', 'B 站中午断网了。看板应该怎样显示它的午间读数？'), [
      pair('Leave a gap and label the report missing', '在图上留出空档，并标明缺测'),
      pair('Plot 0 °C', '画成 0 °C'),
      pair('Plot Station A’s reading as B’s', '把 A 站的读数当成 B 站的读数'),
    ], 0, pair('Zero is a possible measured temperature. A gap tells visitors that no report reached the dashboard at that time.', '零度是可能测到的气温。空档表示那个时刻没有报告传到看板。')),
    question(pair('At 14:00 one reading changes sharply, then returns to its earlier level. What is a good first step?', '14:00 的读数突然变了，到下一个时刻又回到原来的水平。应该先做什么？'), [
      pair('Replace the reading with zero', '把读数改成零'),
      pair('Flag the reading and compare it with nearby times and the other station', '标记这条读数，并与前后时刻和另一站的读数对照'),
      pair('Announce that the whole campus suddenly warmed up', '宣布整个校园突然变热了'),
    ], 1, pair('A sudden jump or dip can be a real event or a measurement problem. Keep the original value and investigate before drawing a conclusion.', '突变可能来自真实变化，也可能是测量出了问题。先保留原始读数，核查后再下结论。')),
    question(pair('Which path can carry a sensor reading to an online dashboard?', '传感器的读数可以沿哪条路径传到线上看板？'), [
      pair('Dashboard → sensor → logger → gateway', '看板 → 传感器 → 记录器 → 网关'),
      pair('Sensor → dashboard → logger → gateway', '传感器 → 看板 → 记录器 → 网关'),
      pair('Sensor → logger → gateway → dashboard', '传感器 → 记录器 → 网关 → 看板'),
    ], 2, pair('The sensor measures, the logger attaches metadata, the gateway relays the record, and the dashboard displays it.', '传感器负责测量，记录器加上元数据，网关发送记录，看板把读数呈现出来。')),
    question(pair('A two-hour schedule reports at 12:00 and 14:00. Which change would show the hour ending at 13:00?', '每两小时报告一次时，有 12:00 和 14:00 的读数。怎样才能看到截至 13:00 这一小时的读数？'), [
      pair('Report every hour', '改为每小时报告一次'),
      pair('Use more decimal places', '多保留几位小数'),
      pair('Move the dashboard closer to the sensor', '把看板移到离传感器更近的地方'),
    ], 0, pair('Reporting every hour captures more of the day’s changes and produces more records to send and store.', '每小时报告一次能记录到更多日内变化，也会增加需要传输和存储的记录。')),
    question(pair('The grove is cooler than the NOAA reference for several hours. What can you conclude?', '连续几个小时，林荫角的气温都比 NOAA 参照值低。哪种结论合理？'), [
      pair('The NOAA station must be broken', 'NOAA 参照站一定坏了'),
      pair('The grove readings are useless', '林荫角的读数没有用'),
      pair('The sites may have different conditions, so compare siting and equipment before blaming a sensor', '两个地点的环境可能不同，应先比较测点和设备，再判断传感器是否有问题'),
    ], 2, pair('A real difference between places can persist. The public reference gives you a point of comparison.', '不同地点的真实差异可能持续一段时间。公开参照数据提供了一个比较基准。')),
    question(pair('Visitors need to understand a dashboard they see for the first time. What should you keep on the display?', '访客第一次看到天气看板。看板上应保留什么信息？'), [
      pair('What was measured, the site, the date and time zone, the units and data quality warnings', '测量项目、测点、日期和时区、单位及数据质量提示'),
      pair('Only the biggest number', '只保留最大的数字'),
      pair('Only the line color', '只保留折线颜色'),
    ], 0, pair('Labels give readings meaning. Warnings let visitors see where a measurement is missing or needs checking.', '标签说明读数的含义，提示能让访客看出哪里缺测、哪里的读数需要核查。')),
  ];

  function collectReading() {
    const languages = ['en', 'zh'];
    const clips = Object.values(text).flatMap(entry => [[entry.en,'en'],[entry.zh,'zh']]);
    for (const [key, site] of Object.entries(sites)) {
      for (const lang of languages) {
        clips.push([site.name[lang],lang], [site.detail[lang],lang]);
        stations.slice(0,2).forEach((name, i) => {
          clips.push([name[lang] + ' · ' + site.name[lang],lang], [dashboardContext(i, key, lang),lang]);
        });
      }
      for (const measure of Object.keys(model)) for (let hour = 0; hour < hours.length; hour++) {
        for (const spike of [false,true]) {
          const {value, flagged} = valueAt(key, measure, 0, hour, spike);
          for (const withUnit of [true, false]) {
            const reading = readout(value, measure, withUnit);
            for (const lang of languages) {
              clips.push([reading,lang]);
              if (flagged) clips.push([`${reading} ${text.fault[lang]}`,lang]);
            }
          }
        }
      }
    }
    for (const [key, rows] of Object.entries(reference)) for (const row of rows) {
      const value = readout(row,key);
      clips.push([value,'en'],[value,'zh']);
    }
    for (const hour of hours) clips.push([hour,'en'],[hour,'zh']);
    for (const tick of Object.values(chartTicks).flat()) clips.push([String(tick),'en'],[String(tick),'zh']);
    const flatten = html => html.replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    for (const element of buttons('.ws-hero [data-zh], .ws-hero [data-zh-html], .ws-lesson [data-zh], .ws-lesson [data-nav]')) {
      const {en, zh, enHtml, zhHtml, nav, navZh} = element.dataset;
      clips.push([en ?? (enHtml ? flatten(enHtml) : nav ?? element.textContent.trim()),'en'],
        [zh ?? (zhHtml ? flatten(zhHtml) : navZh),'zh']);
    }
    for (const node of buttons('[data-ws-read-together]')) {
      for (const lang of languages) {
        const combined = [...node.childNodes].map(child => child.dataset?.[lang] ?? child.textContent).join('');
        clips.push([combined,lang]);
      }
    }
    for (const node of buttons('.ws-step')) {
      for (const lang of languages) clips.push([node.textContent,lang]);
    }
    for (const key of Object.keys(model)) for (const site of Object.keys(sites)) for (const step of [1,2]) {
      const times = schedule(step);
      for (const excluded of [[],[6],[4,6]]) {
        const usable = times.filter(i => !excluded.includes(i));
        const gap = usable.reduce((sum, i) => sum + Math.abs(valueAt(site,key,0,i,false).value - reference[key][i]), 0) / usable.length;
        for (const lang of languages) {
          clips.push([averageGap(gap, 1, key, lang),lang], [runDescription(key, times.length, lang),lang]);
          clips.push([flatten(reportCounts(times.length, times.length, usable.length, lang)),lang]);
          if (excluded.length === 2) clips.push([flatten(reportCounts(usable.length, times.length, usable.length, lang)),lang]);
        }
      }
    }
    return [...new Map(clips.map(clip => [clip.join('\n'),clip])).values()];
  }

  Lab.ready(() => {
    const topic = Lab.topic || Lab.subject?.all?.find(entry => entry.id === document.body.dataset.topic);
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!Lab.topic && topic && crumb) {
      const name = document.createElement('span');
      name.className = 't';
      name.dataset.zh = '/ ' + topic.zh;
      name.textContent = '/ ' + topic.en;
      crumb.append(name);
    }
    if (/(^|\.)shanchuan\.org$/i.test(location.hostname)) {
      const published = new Set(window.LAB_CATALOG.flatMap(subject => subject.topics.map(item => item.id)));
      buttons('[data-ws-topic]').forEach(item => { item.hidden = !published.has(item.dataset.wsTopic); });
    }
    const footer = document.querySelector('.lab-footer');
    footer?.querySelector('p')?.remove();
    if (!Lab.topic && footer) {
      const link = document.createElement('a');
      link.href = '../index.html#cs';
      link.dataset.labLink = '';
      link.dataset.zh = text.explore.zh;
      link.textContent = text.explore.en;
      footer.append(link);
    }
    drawMap();
    buttons('[data-station]').forEach(b => b.addEventListener('click', () => { moving = Number(b.dataset.station); renderSites(); }));
    buttons('[data-site]').forEach(b => b.addEventListener('click', () => setSite(b.dataset.site)));
    ['metric','interval','drop','spike'].forEach(id => $(id).addEventListener('change', resetRun));
    $('run').addEventListener('click', () => {
      if (!run || isComplete()) startRun();
    });
    $('finish').addEventListener('click', () => finishRun(true));
    $('time').addEventListener('input', renderTime);
    $('chart').addEventListener('click', event => {
      if (!isComplete()) return;
      const {left, width} = $('chart').getBoundingClientRect();
      const layout = chartGeometry(width);
      const hour = (event.clientX - left - layout.left) / (layout.right - layout.left) * 10;
      const nearest = run.times.reduce((best, n, i) => Math.abs(n - hour) < Math.abs(run.times[best] - hour) ? i : best, 0);
      $('time').value = nearest;
      renderTime();
    });
    ['lead','context','quality'].forEach(id => $(id).addEventListener('change', () => { clearShare(); renderPreview(); }));
    $('share').addEventListener('click', () => showLink(true));
    $('copy').addEventListener('click', copyLink);
    $('link').addEventListener('click', () => $('link').select());
    $('play').addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.id = 'ws-video-frame';
      const language = Lab.lang === 'zh' ? 'zh-CN' : 'en';
      frame.src = `https://www.youtube-nocookie.com/embed/0ljD4OaVGwY?autoplay=1&hl=${language}`;
      frame.title = L(text.video);
      frame.allow = 'autoplay; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      $('video').replaceChildren(frame);
      frame.focus();
    });
    const redraw = () => {
      drawMainChart();
      if (isComplete()) drawChart($('preview-chart'), [leadStation()], -1, $('quality').checked);
    };
    const resize = new ResizeObserver(redraw);
    resize.observe($('chart-wrap'));
    resize.observe($('visitor'));
    window.addEventListener('labtheme', redraw);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
    const restored = restore();
    if (restored && location.hash === '#dashboard') requestAnimationFrame(() => $('review').closest('article').scrollIntoView({behavior:'instant'}));
    if (!restored && idleStatus === text.invalid && location.hash === '#dashboard') {
      requestAnimationFrame(() => $('run-status').scrollIntoView({block:'center', behavior:'instant'}));
    }
    const quizHost = $('quiz');
    Lab.quiz(quizHost, quiz, {count:quiz.length, pool:quiz});
    const quizPrompt = quizHost.querySelector('.qtext');
    const quizFeedback = quizHost.querySelector('.feedback');
    const feedbackRegion = document.createElement('div');
    feedbackRegion.setAttribute('role', 'status');
    quizFeedback.before(feedbackRegion);
    feedbackRegion.append(quizFeedback, quizHost.querySelector('.explain'));
    quizPrompt.tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizHost.querySelector('.qnext').focus();
      if (event.target.closest('.qnext') && quizHost.querySelector('.opt')) quizPrompt.focus();
    });
    Lab.onLang(() => {
      if (topic) document.title = `${L(topic)} · ${L(Lab.UI.home)}`;
      renderSites();
      renderRun();
      $('photo').alt = L(text.photo);
      if ($('video-frame')) $('video-frame').title = L(text.video);
      if (!$('link-box').hidden) showLink();
      label('copy-status', copyStatus);
      for (const [selector, entry] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', text.voice]]) {
        const button = document.querySelector(selector);
        if (!button) continue;
        button.title = L(entry);
        button.setAttribute('aria-label', L(entry));
      }
    });
    Lab.readAll(collectReading);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      const states = quiz.flatMap(item => {
        const answer = item.options[item.answer];
        const correction = pair(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
        return [item.q, ...item.options, item.explain, correction].flatMap(entry => [[entry.en,'en'],[entry.zh,'zh']]);
      });
      for (const lang of ['en', 'zh']) {
        for (const entry of [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]) states.push([entry[lang],lang]);
        for (let n = 1; n <= quiz.length; n++) {
          states.push([Lab.UI.q[lang].replace('{n}', n).replace('{t}', quiz.length),lang]);
        }
        for (let score = 0; score <= quiz.length; score++) {
          states.push([Lab.UI.done[lang].replace('{s}', score).replace('{t}', quiz.length),lang]);
        }
      }
      Lab.registerPool(states);
    }
    renderSites();
    renderRun();
  });
})();
