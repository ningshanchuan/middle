(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const interpolate = (a, b, t) => a + (b - a) * t;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
  const countries = [
    ['chn', pair('China', '中国'), '#ffb06e'], ['usa', pair('United States', '美国'), '#80dadd'],
    ['ind', pair('India', '印度'), '#f5d471'], ['bra', pair('Brazil', '巴西'), '#a3e0a6'],
    ['jpn', pair('Japan', '日本'), '#f1a6b6'], ['swe', pair('Sweden', '瑞典'), '#b8aef1'],
    ['bgd', pair('Bangladesh', '孟加拉国'), '#f4ca8d'], ['eth', pair('Ethiopia', '埃塞俄比亚'), '#d0de94'],
    ['zaf', pair('South Africa', '南非'), '#dceba4'], ['gbr', pair('United Kingdom', '英国'), '#b6b4ff'],
    ['mex', pair('Mexico', '墨西哥'), '#91e2b3'], ['vnm', pair('Vietnam', '越南'), '#e7a6d9']
  ].map(([code, name, color]) => ({ code, name, color }));
  const playText = pair('Play', '播放');
  const pauseText = pair('Pause', '暂停');
  const replayText = pair('Replay', '重播');
  const chartDescription = pair(
    'Moving chart of twelve countries. Vertical position shows life expectancy. Horizontal position shows GDP per person. Bubble area shows population.',
    '十二个国家的动态气泡图。纵轴显示预期寿命，横轴显示人均 GDP，气泡面积表示人口。'
  );
  const years = [1800, 1900, 1950, 1980, 2000, 2024];
  const pace = [0, 3.7, 7.9, 12.2, 15.8, 21.2];
  const lastYear = years.at(-1);
  const compareText = country => country.code === 'usa'
    ? pair('Compare with the U.S.', '与美国对照') : pair('Compare with China', '与中国对照');
  const dateText = year => pair(String(year), year + ' 年');
  const lifeText = life => pair(number.format(life) + ' years', number.format(life) + ' 岁');
  const populationText = population => pair(number.format(population / 1000) + ' million', number.format(population / 10) + ' 万人');
  const readout = (country, year) => {
    const [gdp, life, population] = developmentSeries[country.code][year - years[0]];
    const amount = number.format(gdp);
    return [country.name, lifeText(life), pair(amount, amount), populationText(population)];
  };
  const chartSummary = (country, year) => {
    const [name, life, gdp, population] = readout(country, year);
    return pair(
      `${name.en} in ${year}. Life expectancy: ${life.en}. GDP per person: ${gdp.en} international dollars. Population: ${population.en}.`,
      `${year} 年的${name.zh}。预期寿命 ${life.zh}。人均国内生产总值 ${gdp.zh} 国际元。人口 ${population.zh}。`
    );
  };

  function canvasSurface(canvas) {
    const context = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    return {
      context,
      fit() {
        const rect = canvas.getBoundingClientRect();
        const ratio = Math.min(devicePixelRatio || 1, 2);
        const pixels = [Math.round(rect.width * ratio), Math.round(rect.height * ratio)];
        if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
          [canvas.width, canvas.height] = pixels;
        }
        width = rect.width;
        height = rect.height;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        return { width, height };
      }
    };
  }

  function bubbleAtlas() {
    const canvas = $('#bubbles');
    const field = $('#plot-field');
    const select = $('#country');
    const slider = $('#history-year');
    const play = $('#play-years');
    const compare = $('#compare-trail');
    const comparison = $('#comparison');
    const label = $('#bubble-label');
    const plotYear = $('#plot-year');
    const status = $('#chart-status');
    const outputGroup = prefix => ['country', 'life', 'gdp', 'pop'].map(key => $('#' + prefix + '-' + key));
    const outputs = outputGroup('stat');
    const compareOutputs = outputGroup('compare');
    const jumps = $$('[data-year]');
    const shortcuts = $$('[data-country]');
    const surface = canvasSurface(canvas);
    const ctx = surface.context;
    let position = 0;
    let year = years[0];
    let selection = countries[0];
    let comparing = false;
    let playing = !reducedMotion.matches;
    let visible = false;
    let time = null;
    let frame = 0;
    let bounds = surface.fit();
    let hitAreas = [];
    let shownYear = -1;
    let labelRoom = 36;

    const xTo = gdp => bounds.width * Math.log(gdp / 500) / Math.log(256);
    const yTo = age => bounds.height * (1 - age / 90);
    function point(data) { return [xTo(data[0]), yTo(data[1])]; }
    function reference() { return selection.code === 'usa' ? countries[0] : countries[1]; }

    function chart() {
      const { width, height } = bounds;
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = '#8fbdb145';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i <= 4; i++) {
        ctx.moveTo(width * i / 4, 0);
        ctx.lineTo(width * i / 4, height);
      }
      for (let i = 0; i < 3; i++) {
        ctx.moveTo(0, height * i / 3);
        ctx.lineTo(width, height * i / 3);
      }
      ctx.stroke();

      const index = Math.floor(year) - years[0];
      const part = year - Math.floor(year);
      function plotCountry(country) {
        const data = developmentSeries[country.code];
        const next = data[index + 1] || data[index];
        const values = data[index].map((value, i) => interpolate(value, next[i], part));
        const [x, y] = point(values);
        const radius = Math.sqrt(values[2] / 1450000) * Math.min(34, width * .085);
        return { country, x, y, radius };
      }
      const bubbles = countries.map(plotCountry);
      const active = bubbles.find(bubble => bubble.country === selection);
      const second = comparing ? bubbles.find(bubble => bubble.country === reference()) : null;

      function trail(bubble, dashed) {
        const history = developmentSeries[bubble.country.code];
        const origin = point(history[0]);
        ctx.beginPath();
        ctx.moveTo(...origin);
        for (let i = 1; i <= index; i++) ctx.lineTo(...point(history[i]));
        ctx.lineTo(bubble.x, bubble.y);
        ctx.strokeStyle = bubble.country.color + 'cb';
        ctx.lineWidth = 1.8;
        if (dashed) ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(...origin, 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (second) trail(second, true);
      trail(active, false);

      hitAreas = bubbles.sort((a, b) => b.radius - a.radius);
      function bubbleMark(item) {
        const { country, x, y, radius } = item;
        const focus = country === selection;
        const referenceMark = item === second;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(2.3, radius), 0, Math.PI * 2);
        ctx.fillStyle = country.color + (focus || referenceMark ? 'd9' : '86');
        ctx.fill();
        ctx.strokeStyle = focus ? '#fff0d5' : country.color;
        ctx.lineWidth = focus || referenceMark ? 2 : .85;
        if (referenceMark) ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (referenceMark) {
          ctx.fillStyle = '#132d35';
          ctx.fillRect(x - 2, y - 2, 4, 4);
        }
        if (focus) {
          ctx.beginPath();
          ctx.arc(x, y, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = '#132d35';
          ctx.fill();
        }
      }
      hitAreas.forEach(bubble => { if (bubble !== active && bubble !== second) bubbleMark(bubble); });
      if (second) bubbleMark(second);
      bubbleMark(active);

      label.style.left = clamp(active.x, labelRoom, width - labelRoom) + 'px';
      const lift = Math.max(active.radius, 3) + 17;
      label.style.top = (active.y < lift + 12 ? active.y + lift : active.y - lift) + 'px';
    }

    function showNumbers(force = false) {
      const current = Math.round(year);
      if (!force && current === shownYear) return;
      shownYear = current;
      plotYear.textContent = current;
      slider.value = current;
      slider.setAttribute('aria-valuetext', L(dateText(current)));
      readout(selection, current).forEach((words, i) => { outputs[i].textContent = L(words); });
      if (comparing) readout(reference(), current).forEach((words, i) => { compareOutputs[i].textContent = L(words); });
      jumps.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.year) === current)));
    }

    function updatePlayback() {
      const words = playing ? pauseText : year >= lastYear ? replayText : playText;
      play.replaceChildren();
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = playing ? '❚❚' : '▶';
      play.append(icon, document.createTextNode(L(words)));
      time = null;
      requestFrame();
    }

    function requestFrame() {
      if (!frame && playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function tick(now) {
      frame = 0;
      if (!playing || !visible || document.hidden) return;
      if (time !== null) position = Math.min(pace.at(-1), position + Math.min(now - time, 70) / 1000);
      time = now;
      const segment = Math.min(pace.findIndex(mark => mark > position) - 1, pace.length - 2);
      year = segment < 0 ? lastYear : interpolate(years[segment], years[segment + 1], (position - pace[segment]) / (pace[segment + 1] - pace[segment]));
      showNumbers();
      chart();
      if (year >= lastYear) {
        playing = false;
        updatePlayback();
      }
      requestFrame();
    }

    function seek(value, resume = false) {
      year = value;
      const next = years.findIndex(mark => mark > year);
      position = next < 0 ? pace.at(-1) : interpolate(pace[next - 1], pace[next], (year - years[next - 1]) / (years[next] - years[next - 1]));
      playing = resume;
      showNumbers();
      chart();
      updatePlayback();
    }

    function announce() {
      const message = [L(dateText(Math.round(year))), L(selection.name)];
      if (comparing) message.push(L(reference().name));
      status.textContent = message.join(' · ');
    }

    function follow(code) {
      selection = countries.find(country => country.code === code);
      select.value = code;
      label.textContent = L(selection.name);
      compare.textContent = L(compareText(reference()));
      compare.setAttribute('aria-pressed', String(comparing));
      comparison.hidden = !comparing;
      shortcuts.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.country === code)));
      showNumbers(true);
      chart();
    }

    slider.addEventListener('input', () => seek(Number(slider.value)));
    slider.addEventListener('focus', () => {
      if (playing) seek(Math.round(year));
    });
    jumps.forEach(button => button.addEventListener('click', () => {
      seek(Number(button.dataset.year));
      announce();
    }));
    function inspect(code) {
      seek(Math.round(year));
      follow(code);
      announce();
    }
    shortcuts.forEach(button => button.addEventListener('click', () => inspect(button.dataset.country)));
    play.addEventListener('click', () => {
      if (year >= lastYear && !playing) seek(years[0], true);
      else {
        playing = !playing;
        updatePlayback();
      }
    });
    select.addEventListener('change', () => inspect(select.value));
    compare.addEventListener('click', () => {
      comparing = !comparing;
      follow(selection.code);
      announce();
    });
    $('#compare-2021').addEventListener('click', () => {
      comparing = true;
      follow('chn');
      seek(2021);
      $('.wd-atlas').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      slider.focus({ preventScroll: true });
    });
    $('#read-chart').addEventListener('click', () => {
      const current = Math.round(year);
      const lang = Lab.lang;
      seek(current);
      const reading = [chartSummary(selection, current)[lang]];
      if (comparing) reading.push(chartSummary(reference(), current)[lang]);
      function speakNext(index) {
        Lab.speak(reading[index], {
          lang,
          onend: ok => { if (ok !== false && index + 1 < reading.length && Lab.lang === lang) speakNext(index + 1); }
        });
      }
      speakNext(0);
    });
    canvas.addEventListener('click', event => {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      let closest = null;
      let distance = Infinity;
      for (const bubble of hitAreas) {
        const gap = Math.hypot(x - bubble.x, y - bubble.y);
        if (gap <= Math.max(22, bubble.radius) && gap < distance) {
          closest = bubble;
          distance = gap;
        }
      }
      if (closest) inspect(closest.country.code);
    });
    for (const country of countries) {
      const option = document.createElement('option');
      option.value = country.code;
      select.append(option);
    }

    new ResizeObserver(() => { bounds = surface.fit(); chart(); }).observe(field);
    new ResizeObserver(() => {
      labelRoom = Math.max(label.offsetWidth / 2 + 3, 36);
      chart();
    }).observe(label);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      time = null;
      requestFrame();
    }, { threshold: .15 }).observe(field);
    document.addEventListener('visibilitychange', () => { time = null; requestFrame(); });
    reducedMotion.addEventListener('change', event => {
      if (event.matches && playing) { playing = false; updatePlayback(); }
    });
    Lab.onLang(() => {
      countries.forEach((country, i) => { select.options[i].textContent = L(country.name); });
      canvas.setAttribute('aria-label', L(chartDescription));
      status.textContent = '';
      follow(selection.code);
      updatePlayback();
    });
  }

  const riceResult = (bags, rest) => pair(
    bags + (bags === 1 ? ' bag' : ' bags') + ' · ' + rest + (rest === 1 ? ' credit left' : ' credits left'),
    bags + ' 袋米，剩 ' + rest + ' 点'
  );
  const riceBudget = value => pair(value + ' credits', value + ' 点');
  function riceMarket() {
    const control = $('#rice-budget');
    const rows = [
      { cost: 2, text: $('#rice-river'), visual: $('#sacks-river') },
      { cost: 3, text: $('#rice-hill'), visual: $('#sacks-hill') }
    ];
    for (const row of rows) {
      row.sacks = Array.from({ length: 24 / row.cost }, () => document.createElement('span'));
      row.visual.append(...row.sacks);
    }
    function update() {
      const money = Number(control.value);
      $('#rice-money').value = L(riceBudget(money));
      control.setAttribute('aria-valuetext', L(riceBudget(money)));
      for (const row of rows) {
        const amount = Math.floor(money / row.cost);
        row.sacks.forEach((bag, i) => bag.classList.toggle('filled', i < amount));
        row.text.textContent = L(riceResult(amount, money % row.cost));
      }
    }
    control.addEventListener('input', update);
    Lab.onLang(update);
  }

  const projects = [
    { id: 'water', icon: '💧', name: pair('Clean water','清洁用水'), cost: 2, delay: 0,
      impact: [23, 7, 2], description: pair('A water point opens first. Fewer sick days can help children attend school.', '供水点最先启用。少生病，孩子就能少缺课。') },
    { id: 'school', icon: '▤', name: pair('School','学校'), cost: 3, delay: 1,
      impact: [1, 27, 9], description: pair('A school raises attendance first. Skills help people earn more over time.', '建校先改善出勤。学到的技能会逐渐帮助居民提高收入。') },
    { id: 'road', icon: '↗', name: pair('Road','道路'), cost: 2, delay: 1,
      impact: [4, 7, 23], description: pair('A road makes markets easier to reach. Pair it with the clinic to improve access to care.', '道路让村民更方便地去市场。与诊所搭配，还能改善就医条件。') },
    { id: 'clinic', icon: '✚', name: pair('Clinic','诊所'), cost: 3, delay: 2,
      impact: [24, 3, 3], description: pair('A clinic improves access to care. Its benefits grow once patients can reach it.', '诊所让村民更容易获得医疗服务。道路通畅后，更多人可以用上诊所。') },
    { id: 'internet', icon: '⌁', name: pair('Internet','网络'), cost: 2, delay: 1,
      impact: [2, 10, 13], description: pair('Internet connects people to lessons and buyers. It boosts the school’s value too.', '网络接通课程资源和外地买家，也能帮助学校开展教学。') }
  ];
  const indicators = [pair('Health', '健康'), pair('School attendance', '出勤'), pair('Income', '收入')];
  const villageDescription = pair('Illustrated river valley with a village, fields and the projects you choose.', '河谷村庄示意图，画有房屋、农田和所选的建设项目。');
  const playVillageText = pair('Play river motion', '播放河流动画');
  const pauseVillageText = pair('Pause river motion', '暂停河流动画');
  const villageHint = pair('The water point is already in the plan. Add more projects or try a new mix.', '计划中已有供水点。可以增加项目，也可以换一种组合。');
  const tooMuch = pair('That project needs more points. Remove a project to free up some budget.', '预算点不够。可以取消一项工程，腾出预算。');
  const removed = pair('Project removed. The plan and scores have updated.', '已取消该项目。计划和分数已更新。');
  const roadClinic = pair('Road + clinic: patients can reach care more easily.', '道路加诊所：患者更容易获得医疗服务。');
  const schoolInternet = pair('School + internet: students can use more learning materials.', '学校加网络：学生可以使用更多学习资料。');
  const budgetText = remaining => pair(remaining + ' of 6 points left', '还剩 ' + remaining + ' / 6 点');
  const costText = cost => pair(cost + ' points', cost + ' 点');
  const modelYear = year => pair('Year ' + year, '第 ' + year + ' 年');

  function villageBuilder() {
    const chosen = new Set(['water']);
    const control = $('#village-year');
    const projectHost = $('#projects');
    const map = new window.DevelopmentVillage($('#village-map'), canvasSurface, reducedMotion);
    const play = $('#play-village');
    const base = [47, 48, 34];
    const buttons = [];
    let message = villageHint;
    const readouts = indicators.map(entry => {
      const element = document.createElement('div');
      element.innerHTML = '<dt></dt><dd class="wd-meter" aria-hidden="true"><span></span></dd><dd></dd>';
      $('#village-indicators').append(element);
      return { entry, label: $('dt', element), meter: $('span', element), value: $('dd:last-child', element) };
    });
    const spent = () => projects.reduce((total, project) => total + (chosen.has(project.id) ? project.cost : 0), 0);
    function growth(project, year) {
      return chosen.has(project.id) ? clamp((year - project.delay) / 5, 0, 1) : 0;
    }

    function update() {
      const year = Number(control.value);
      const remaining = 6 - spent();
      $('#project-budget').textContent = L(budgetText(remaining));
      $('#project-message').textContent = L(message);
      $('#build-year').value = L(modelYear(year));
      control.setAttribute('aria-valuetext', L(modelYear(year)));
      const scores = [...base];
      const progress = {};
      for (const [i, project] of projects.entries()) {
        const active = chosen.has(project.id);
        const button = buttons[i];
        const blocked = !active && project.cost > remaining;
        button.setAttribute('aria-pressed', String(active));
        button.dataset.blocked = String(blocked);
        button.setAttribute('aria-label', L(project.name) + ' · ' + L(costText(project.cost)));
        $('.wd-project-name', button).textContent = L(project.name);
        $('small', button).textContent = L(costText(project.cost));
        progress[project.id] = growth(project, year);
        project.impact.forEach((effect, axis) => { scores[axis] += effect * progress[project.id]; });
      }
      scores[0] += 9 * Math.min(progress.road, progress.clinic);
      scores[1] += 7 * Math.min(progress.school, progress.internet);
      scores[2] += 4 * Math.min(progress.school, progress.internet);
      readouts.forEach(({ entry, label, meter, value }, axis) => {
        const score = Math.min(100, Math.round(scores[axis]));
        label.textContent = L(entry);
        meter.style.width = score + '%';
        value.textContent = score;
      });
      $('#village-map').setAttribute('aria-label', L(villageDescription));
      map.setProgress(progress);
    }

    function updateMotion() {
      play.textContent = L(map.ambient ? pauseVillageText : playVillageText);
    }

    play.addEventListener('click', () => {
      map.setAmbient(!map.ambient);
      updateMotion();
    });
    reducedMotion.addEventListener('change', updateMotion);
    for (const project of projects) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'wd-project';
      button.dataset.project = project.id;
      button.innerHTML = '<span class="wd-project-icon" aria-hidden="true"></span><span class="wd-project-name"></span><small></small>';
      $('.wd-project-icon', button).textContent = project.icon;
      button.addEventListener('click', () => {
        if (chosen.has(project.id)) {
          chosen.delete(project.id);
          message = removed;
        } else if (spent() + project.cost > 6) message = tooMuch;
        else {
          chosen.add(project.id);
          message = project.description;
          if (['road', 'clinic'].includes(project.id) && chosen.has('road') && chosen.has('clinic')) message = roadClinic;
          if (['school', 'internet'].includes(project.id) && chosen.has('school') && chosen.has('internet')) message = schoolInternet;
        }
        update();
      });
      projectHost.append(button);
      buttons.push(button);
    }
    control.addEventListener('input', update);
    Lab.onLang(update);
    Lab.onLang(updateMotion);
  }

  const poverty = [
    { year: 1990, share: 43.4, people: 2300.636, count: pair('2.30 billion', '23.0 亿人') },
    { year: 2024, share: 10.1, people: 824.298, count: pair('824 million', '8.24 亿人') }
  ];
  const peopleCaption = pair('The bars compare total people below the line. The world’s population also grew between these years.', '条形长度表示低于贫困线的总人数。这段时期，世界总人口也增加了。');
  const shareCaption = pair(
    'Each grid stands for 100 people. Hatched squares show the share below the poverty line. Partly filled squares show fractions of a percent.',
    '每张图用 100 格表示 100 人。斜线填充表示低于贫困线的人口占比。填充不满一格的部分表示不足一个百分点。'
  );
  function povertyDisplay() {
    const display = $('#poverty-display');
    const buttons = $$('[data-view]');
    let view = 'share';
    const panels = poverty.map(measure => {
      const row = document.createElement('article');
      row.innerHTML = '<h3></h3><p><strong></strong></p><div class="wd-waffle" aria-hidden="true"></div><div class="wd-count-bar" aria-hidden="true"><span></span></div>';
      const grid = $('.wd-waffle', row);
      for (let i = 0; i < 100; i++) {
        const cell = document.createElement('span');
        cell.style.setProperty('--wd-fill', clamp(measure.share - i, 0, 1) * 100 + '%');
        grid.append(cell);
      }
      $('.wd-count-bar span', row).style.width = (measure.people / 2500 * 100) + '%';
      display.append(row);
      return row;
    });
    function update() {
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
      panels.forEach((row, i) => {
        const measure = poverty[i];
        $('h3', row).textContent = L(dateText(measure.year));
        $('strong', row).textContent = view === 'share' ? measure.share.toFixed(1) + '%' : L(measure.count);
        $('.wd-waffle', row).hidden = view !== 'share';
        $('.wd-count-bar', row).hidden = view === 'share';
      });
      $('#poverty-caption').textContent = L(view === 'share' ? shareCaption : peopleCaption);
    }
    buttons.forEach(button => button.addEventListener('click', () => { view = button.dataset.view; update(); }));
    Lab.onLang(update);
  }

  const goals = [
    [6, pair('Clean water', '清洁饮水'), pair('Clean water and sanitation', '清洁饮水和卫生设施'),
      pair('Two communities can share a water system and the cost of its upkeep. Testing helps them check water quality.', '两个社区可以共用供水系统，分担维护费用。定期检测有助于掌握水质。'),
      pair('Share a treatment plant', '共用净水厂'), pair('Safer water reaches more homes', '更多家庭用上安全的水')],
    [3, pair('Health', '健康'), pair('Good health and well-being', '良好健康与福祉'),
      pair('Clinics need trained workers and steady supplies. Countries can share what works and help purchase medicines.', '诊所需要专业人员和稳定的物资供应。各国可以交流经验，协助采购药品。'),
      pair('Pool orders for essential medicines', '联合采购基本药物'), pair('Clinics can keep more medicines in stock', '诊所的药品供应更有保障')],
    [4, pair('Education', '教育'), pair('Quality education', '优质教育'),
      pair('A nearby school saves travel time. Schools can share learning materials and adapt them to local languages.', '学校建得近，孩子在路上花的时间就少。各地学校可以共享学习资料，再译成当地语言。'),
      pair('Translate shared learning materials', '翻译共享的学习资料'), pair('More children can use the lessons', '更多孩子用得上这些资料')],
    [1, pair('Poverty', '减贫'), pair('No poverty', '无贫穷'),
      pair('A sudden flood can cut pay and raise costs. Emergency support can help families keep children in school.', '突发洪水可能让家庭收入减少、开支增加。应急援助能帮助孩子继续上学。'),
      pair('Fund emergency cash support', '为应急现金援助筹资'), pair('Families can cover urgent costs', '家庭能应付紧急开支')],
    [17, pair('Partnerships', '伙伴关系'), pair('Partnerships for the goals', '促进目标实现的伙伴关系'),
      pair('Local groups know what needs fixing. Partners can share funding, tools and skills. Together they can check who gained access.', '当地组织了解哪些问题最急。伙伴可以共同筹资、共享工具和技术，再一起查看服务覆盖了哪些人。'),
      pair('Share tools and train repair crews', '共享工具，培训维修队'), pair('Local teams can keep water flowing', '当地团队能保障供水')]
  ];
  const goalNumber = number => pair('Goal ' + number, '目标 ' + number);
  function globalGoals() {
    const host = $('#goal-buttons');
    let chosen = goals[0];
    const buttons = goals.map(goal => {
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = '<span></span><span></span>';
      button.firstChild.setAttribute('aria-hidden', 'true');
      button.setAttribute('aria-controls', 'goal-panel');
      button.addEventListener('click', () => { chosen = goal; update(); });
      host.append(button);
      return button;
    });
    function update() {
      goals.forEach((goal, i) => {
        buttons[i].firstChild.textContent = String(goal[0]);
        buttons[i].lastChild.textContent = L(goal[1]);
        buttons[i].setAttribute('aria-label', L(goalNumber(goal[0])) + ' · ' + L(goal[1]));
        buttons[i].setAttribute('aria-pressed', String(goal === chosen));
      });
      $('#goal-number').textContent = L(goalNumber(chosen[0]));
      $('#goal-name').textContent = L(chosen[2]);
      $('#goal-body').textContent = L(chosen[3]);
      $('#goal-action').textContent = L(chosen[4]);
      $('#goal-effect').textContent = L(chosen[5]);
    }
    Lab.onLang(update);
  }

  const quiz = [
    [pair('A town produces twice as much and its population doubles. What happens to GDP per person?', '一座城镇的总产出和人口都翻了一番。人均 GDP 会怎样？'),
      [pair('It stays the same', '保持不变'), pair('It doubles', '翻一番'), pair('It falls by half', '减少一半')],
      pair('GDP per person is GDP divided by population. Doubling both leaves the ratio unchanged.', '人均 GDP 等于总产出除以人口。分子、分母同时变为原来的两倍，比值不变。')],
    [pair('On the bubble atlas, a country moves up while staying at the same horizontal position. What changed?', '气泡只向上移动，横向位置不变。这说明什么？'),
      [pair('Life expectancy rose', '预期寿命增加'), pair('GDP per person rose', '人均 GDP 增加'), pair('The country’s population doubled', '人口翻了一番')],
      pair('Height shows life expectancy. Horizontal position shows output per person. Population is shown by bubble area.', '气泡的高度表示预期寿命，横向位置表示人均产出，面积表示人口。')],
    [pair('The same budget buys six bags in one market and four in another. Which idea explains this?', '同一笔钱在一个市场能买六袋米，在另一个只能买四袋。这体现了什么？'),
      [pair('Purchasing power differs with prices', '价格不同，购买力也不同'), pair('Both places have the same purchasing power', '两地的购买力相同'), pair('The larger market must have more people', '销量较大的市场一定有更多人')],
      pair('Where prices are lower, the same budget buys more. PPP helps compare buying power across places.', '价格低的地方，同样的钱能买更多东西。购买力平价让不同地方更便于比较。')],
    [pair('What does the international extreme-poverty line help us compare?', '国际极端贫困线能帮助我们比较什么？'),
      [pair('How many people have very little to live on, after adjusting for prices', '考虑各地物价后，生活费极低的人数'),
        pair('How many people earn exactly the average wage', '工资刚好等于平均工资的人数'),
        pair('How many people live in rural areas', '居住在农村的人数')],
      pair('A common purchasing-power standard helps compare household resources across places. National lines serve local needs.', '用统一的购买力标准，可以比较各地家庭的生活资源。各国也会根据本国情况设定贫困线。')],
    [pair('Which claim fits the World Bank’s estimates for 1990 and 2024?', '哪种说法符合世界银行对 1990 年和 2024 年的估计？'),
      [pair('Both the share and the number living in extreme poverty fell', '极端贫困人口的占比和人数都下降了'),
        pair('More people lived in extreme poverty in 2024', '2024 年的极端贫困人口更多'),
        pair('Extreme poverty had ended worldwide by 2024', '到 2024 年，全球已消除极端贫困')],
      pair('The share fell from about 43% to about 10%. The count fell too, while hundreds of millions still faced extreme poverty.', '占比从约 43% 降到约 10%，总人数也减少了，但仍有数亿人生活在极端贫困中。')],
    [pair('Why could a road make a new clinic more useful?', '为什么修路能让新建的诊所发挥更大作用？'),
      [pair('It can help more patients reach the clinic', '它能让更多患者到达诊所'), pair('It automatically hires more nurses', '它会自动增加护士人数'), pair('It gives every household the same income', '它能让每户收入相同')],
      pair('Projects can reinforce each other. A clinic adds care, and a road can connect it to more households.', '不同项目可以互相促进。诊所提供医疗服务，道路让更多家庭能够到达诊所。')],
    [pair('An average rises, but some households still lack safe water. What evidence would help?', '人均指标上升了，但部分家庭仍缺安全用水。什么资料最能说明问题？'),
      [pair('Water access by neighborhood or household', '各社区或各家庭的用水情况'), pair('The national GDP figure alone', '只看全国 GDP'), pair('The number of letters in each town name', '各城镇名称的字数')],
      pair('A national average can hide gaps. Local data shows who has gained access and who still needs service.', '全国平均值可能掩盖差距。当地资料能反映谁已用上安全的水、谁仍然需要帮助。')],
    [pair('Which action illustrates the UN goal on partnerships?', '哪项行动体现了联合国关于伙伴关系的目标？'),
      [pair('Countries share water-testing tools and train local repair teams together', '各国共享水质检测工具，共同培训当地维修队'),
        pair('Each country measures progress using secret methods', '各国用保密方法衡量进展'),
        pair('Partners build a water system without planning its upkeep', '伙伴建了供水系统，却没有安排维护')],
      pair('Partnerships combine skills and resources around shared goals. Planning upkeep helps services last.', '伙伴关系汇聚各方的技能和资源，推动共同目标。安排维护能让设施长期使用。')]
  ].map(([q, options, explain]) => ({ q, options, answer: 0, explain }));

  function localizeAttributes() {
    for (const [attribute, key] of [['alt', 'zhAlt'], ['aria-label', 'zhAriaLabel']]) {
      for (const element of $$('[data-zh-' + attribute + ']')) {
        element.dataset.enAttribute ??= element.getAttribute(attribute);
        element.setAttribute(attribute, L(pair(element.dataset.enAttribute, element.dataset[key])));
      }
    }
  }

  function speechRows(words) {
    return words.flatMap(word => [['' + word.en, 'en'], ['' + word.zh, 'zh']]);
  }

  function registerSpeech() {
    const readouts = [
      playText, pauseText, replayText, playVillageText, pauseVillageText, chartDescription,
      villageDescription, villageHint, removed, tooMuch,
      roadClinic, schoolInternet, shareCaption, peopleCaption, ...indicators,
      ...countries.map(country => country.name), ...goals.flatMap(([id, ...words]) => [goalNumber(id), ...words]),
      compareText(countries[0]), compareText(countries[1]), pair('Read the chart data', '朗读气泡图的数据'),
      ...poverty.flatMap(item => [dateText(item.year), item.count, pair(item.share + '%', item.share + '%')]),
      ...projects.flatMap(project => [project.name, project.description, costText(project.cost)]),
      ...[90, 60, 30, 0, 500, 2000, 8000, 32000, 128000].map(tick => pair(number.format(tick), number.format(tick))),
      pair('CC BY 2.0', 'CC BY 2.0'), pair('CC BY-SA 4.0', 'CC BY-SA 4.0'),
      pair('✅ Correct!', '✅ 答对了！'), pair('Next question ▶', '下一题 ▶'), pair('Play again ↺', '再来一轮 ↺')
    ];
    for (let year = 0; year <= 8; year++) readouts.push(modelYear(year));
    for (let score = 34; score <= 100; score++) readouts.push(pair(String(score), String(score)));
    for (let points = 0; points <= 6; points++) readouts.push(budgetText(points));
    for (let money = 6; money <= 24; money++) {
      readouts.push(riceBudget(money));
      for (const cost of [2, 3]) readouts.push(riceResult(Math.floor(money / cost), money % cost));
    }
    Lab.readAll(() => {
      const chartRows = [];
      for (let year = years[0]; year <= lastYear; year++) {
        chartRows.push(dateText(year), pair(String(year), String(year)));
        for (const country of countries) {
          chartRows.push(...readout(country, year).slice(1), chartSummary(country, year));
        }
      }
      const localControls = $$('main label[data-zh], header label[data-zh], main button[data-zh], main summary [data-zh], header button[data-zh], .wd-film [data-zh], .wd-credit-links [data-zh]')
        .map(node => pair(node.dataset.en, node.dataset.zh)).filter(words => words.en);
      const photoDescriptions = $$('img[data-zh-alt]').map(node => pair(node.dataset.enAttribute, node.dataset.zhAlt));
      const deeper = $$('.wd-deeper:not([open])');
      const main = $('main');
      const history = $('#history');
      deeper.forEach(card => { card.open = true; });
      try {
        const rows = [...speechRows([...readouts, ...chartRows, ...localControls, ...photoDescriptions]), ...Lab.blockTexts(history), ...Lab.blockTexts(main)];
        return [...new Map(rows.map(row => [row[1] + '|' + row[0], row])).values()];
      } finally {
        deeper.forEach(card => { card.open = false; });
      }
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      const messages = quiz.flatMap(question => {
        const answer = question.options[question.answer];
        return [question.q, ...question.options, question.explain,
          pair('❌ Not quite. Answer: ' + answer.en, '❌ 不对，正确答案：' + answer.zh)];
      });
      for (let i = 0; i <= quiz.length; i++) {
        if (i > 0) messages.push(pair(`Question ${i} of ${quiz.length}`, `第 ${i} 题 / 共 ${quiz.length} 题`));
        messages.push(pair(`🎉 Finished! You got ${i} of ${quiz.length} right.`, `🎉 完成！你答对了 ${i} / ${quiz.length} 题。`));
      }
      Lab.registerPool(speechRows(messages));
    }
  }

  function setupQuiz() {
    const host = $('#development-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const next = $('.qnext', host);
    question.tabIndex = -1;
    question.setAttribute('role', 'heading');
    question.setAttribute('aria-level', '3');
    feedback.tabIndex = -1;
    $('.explain', host).id = 'development-explanation';
    feedback.setAttribute('aria-describedby', 'development-explanation');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target === next) question.focus();
    });
  }

  Lab.ready(() => {
    bubbleAtlas();
    riceMarket();
    villageBuilder();
    povertyDisplay();
    globalGoals();
    Lab.onLang(localizeAttributes);
    setupQuiz();
    registerSpeech();
  });
})();
