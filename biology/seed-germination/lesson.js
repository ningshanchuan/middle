(() => {
  'use strict';

  const $ = Lab.$;
  const $$ = Lab.$$;
  const words = (en, zh) => ({ en, zh });
  const show = (element, value) => {
    const text = Lab.L(value);
    if (element.dataset.displayText !== text) {
      element.textContent = text;
      element.dataset.displayText = text;
    }
  };
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const percent = value => words(`${value}%`, `${value}%`);
  const dayText = day => words(`Day ${day}`, `第 ${day} 天`);
  const action = {
    play: words('Play', '播放'),
    pause: words('Pause', '暂停'),
    replay: words('Replay', '重播'),
    watchWeek: words('Play the week', '播放一周'),
    continueWeek: words('Continue the week', '继续播放'),
    replayWeek: words('Replay the week', '重播一周')
  };

  /* The film and corn illustration share a progress control, but each has its own clock. */
  const film = $('#bean-film');
  const filmPoster = film.poster;
  const growthWindows = $$('.growth-window');
  const growthInput = $('#growth-time');
  const growthPlay = $('#growth-play');
  const root = $('#corn-root');
  const branches = $$('#corn-branches path');
  const shoot = $('#corn-shoot');
  const leaves = $('#corn-leaves');
  const kernel = $('#corn-kernel');
  const rootLabel = $('.stage-root');
  const shootLabel = $('.stage-shoot');
  const leavesLabel = $('.stage-leaves');
  const growthStages = [
    words('The kernel takes up water and swells.', '玉米粒吸水膨胀。'),
    words('The radicle, the first root, breaks out.', '胚根钻出玉米粒。'),
    words('The shoot rises inside its protective sheath.', '嫩芽在胚芽鞘的保护下向上生长。'),
    words('Leaves push through the sheath and open.', '叶片穿出胚芽鞘，逐渐展开。')
  ];
  let growth = motion.matches ? .85 : .10;
  let wantsGrowth = !motion.matches;
  let filmInView = !('IntersectionObserver' in window);
  let filmFailed = false;
  let frame = 0;
  let lastTick = null;

  function segment(progress, start, end) {
    const x = clamp((progress - start) / (end - start));
    return x * x * (3 - 2 * x);
  }

  function drawGrowth() {
    const rootLength = segment(growth, .16, .75);
    root.style.strokeDashoffset = 1 - rootLength;
    root.style.opacity = +!!rootLength;
    branches.forEach((path, i) => {
      const length = segment(growth, .49 + i * .027, .93);
      path.style.strokeDashoffset = 1 - length;
      path.style.opacity = +!!length;
    });
    const shootLength = segment(growth, .4, .78);
    shoot.style.strokeDashoffset = 1 - shootLength;
    shoot.style.opacity = +!!shootLength;
    const leafSize = segment(growth, .69, 1);
    leaves.style.transform = `scale(${Math.max(.01, leafSize)})`;
    leaves.style.opacity = Math.min(1, leafSize * 3);
    kernel.style.transform = `scale(${1 + .10 * segment(growth, 0, .16)})`;
    rootLabel.hidden = growth < .31;
    shootLabel.hidden = growth < .59;
    leavesLabel.hidden = growth < .79;

    const stage = growth < .16 ? 0 : growth < .4 ? 1 : growth < .69 ? 2 : 3;
    show($('#growth-stage'), growthStages[stage]);
    const rounded = Math.round(growth * 100);
    growthInput.value = rounded * 10;
    growthInput.setAttribute('aria-valuetext', `${rounded}% · ${Lab.L(growthStages[stage])}`);
    show($('#growth-progress'), percent(rounded));
  }

  function renderGrowthButton() {
    growthPlay.dataset.playing = wantsGrowth;
    show($('#growth-play-label'), wantsGrowth ? action.pause : growth >= 1 ? action.replay : action.play);
  }

  function seekFilm() {
    if (!filmFailed && Number.isFinite(film.duration)) film.currentTime = growth * film.duration;
  }

  function stepGrowth(now) {
    frame = 0;
    if (!wantsGrowth || !filmInView || document.hidden) return;
    if (filmFailed) {
      if (lastTick !== null) growth = Math.min(1, growth + Math.min(100, now - lastTick) / 16500);
      lastTick = now;
    } else if (Number.isFinite(film.duration)) {
      growth = clamp(film.currentTime / film.duration);
    }
    if (growth >= 1 || (!filmFailed && film.ended)) {
      growth = 1;
      wantsGrowth = false;
      refreshGrowth();
    }
    drawGrowth();
    if (wantsGrowth) frame = requestAnimationFrame(stepGrowth);
  }

  function refreshGrowth() {
    renderGrowthButton();
    if (wantsGrowth && filmInView && !document.hidden) {
      if (!filmFailed && film.paused) {
        film.playbackRate = 4;
        film.play().catch(error => {
          if (error.name === 'AbortError' || !wantsGrowth) return;
          if (error.name === 'NotAllowedError') {
            wantsGrowth = false;
            refreshGrowth();
          } else {
            showFilmFallback();
          }
        });
      }
      if (!frame) frame = requestAnimationFrame(stepGrowth);
    } else {
      film.pause();
      cancelAnimationFrame(frame);
      frame = 0;
      lastTick = null;
    }
  }

  growthInput.addEventListener('input', () => {
    wantsGrowth = false;
    growth = Number(growthInput.value) / 1000;
    refreshGrowth();
    seekFilm();
    drawGrowth();
  });
  growthPlay.addEventListener('click', () => {
    if (!wantsGrowth && growth >= 1) {
      growth = 0;
      seekFilm();
      drawGrowth();
    }
    wantsGrowth = !wantsGrowth;
    refreshGrowth();
  });
  film.addEventListener('loadedmetadata', seekFilm);
  film.addEventListener('seeked', () => { if (!filmFailed) film.removeAttribute('poster'); }, { once: true });
  seekFilm();
  function showFilmFallback() {
    filmFailed = true;
    film.poster = filmPoster;
    $('#film-fallback').hidden = false;
  }
  film.addEventListener('error', showFilmFallback);
  $('source:last-of-type', film).addEventListener('error', showFilmFallback);
  document.addEventListener('visibilitychange', refreshGrowth);
  motion.addEventListener('change', event => {
    if (!event.matches) return;
    wantsGrowth = false;
    refreshGrowth();
  });
  if ('IntersectionObserver' in window) {
    const visibleWindows = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visibleWindows.add(entry.target);
        else visibleWindows.delete(entry.target);
      });
      filmInView = visibleWindows.size > 0;
      refreshGrowth();
    }, { threshold: .2 });
    growthWindows.forEach(window => observer.observe(window));
  } else {
    Lab.ready(refreshGrowth);
  }

  /* Seed cutaways. The outlines, rather than color alone, track the selected tissue. */
  const beanShape = 'M104 36C74 28 48 47 52 79C56 107 87 111 91 132C95 155 81 165 97 176C117 192 154 164 177 139C200 114 211 65 187 45C169 29 146 51 128 49C119 47 115 39 104 36Z';
  const beanCotFirst = 'M105 42C75 34 54 50 58 76C60 99 88 102 95 123C111 117 132 104 141 82C150 58 125 54 120 52C113 48 112 44 105 42Z';
  const beanCotSecond = 'M148 52C168 43 183 40 191 57C205 84 187 123 171 139C150 163 114 186 101 171C90 160 103 149 99 130C119 124 140 107 150 82C156 66 153 58 148 52Z';
  const beanAxis = 'M119 111C125 116 142 110 153 100C154 114 130 117 130 128C130 133 125 147 119 147C114 145 122 134 119 126C116 122 113 121 109 121C110 116 114 111 119 111Z';
  const cornShape = 'M94 36C118 24 163 30 189 41Q211 51 201 84L166 162Q153 190 133 178Q105 155 87 123Q65 89 69 62Q73 43 94 36Z';
  const endosperm = 'M98 43C128 33 167 40 185 49Q201 56 194 82L165 146Q149 130 151 103Q155 66 130 70Q105 72 94 125Q77 99 76 72Q75 53 98 43Z';
  const cornCot = 'M114 81Q137 63 147 84Q151 93 145 116Q140 137 155 161L145 175Q119 164 97 129Q104 91 114 81Z';
  const cornAxis = 'M118 109Q126 95 132 103L132 117L125 128Q124 137 140 154Q141 162 135 163Q116 152 112 138Q110 123 118 109Z';

  function line(shape, ...parts) {
    return `<path class="part-outline" data-outline="${parts.join(' ')}" d="${shape}"/>`;
  }
  function plate(svg, kind, shell, interior) {
    const palette = kind === 'bean' ? ['#c88060', '#7e332b'] : ['#ffdf8b', '#b97635'];
    svg.innerHTML = `
      <defs><linearGradient id="${kind}-skin" x2="32%" y2="100%">
        <stop stop-color="${palette[0]}"/><stop offset="1" stop-color="${palette[1]}"/>
      </linearGradient></defs>
      <ellipse cx="135" cy="177" rx="85" ry="13" fill="#4e402d" opacity=".16"/>
      <path d="${shell}" fill="#f8e7af" stroke="${palette[1]}" stroke-width="5"/>
      ${interior}
      <g class="cut-shell">
        <path d="${shell}" fill="url(#${kind}-skin)" stroke="${palette[1]}" stroke-width="4"/>
        ${kind === 'bean'
          ? '<path d="M59 69Q68 42 103 48m0 85q10 11 1 21" fill="none" stroke="#f6bb8d" stroke-width="4" stroke-linecap="round"/>'
          : '<path d="M79 66Q81 43 118 42m42 5 25 9" fill="none" stroke="#fff0b2" stroke-width="4" stroke-linecap="round"/>'}
        ${line(shell,'coat')}
      </g>
      ${line(shell,'coat')}
    `;
  }
  plate($('#bean-diagram'), 'bean', beanShape, `
    <path d="${beanCotFirst}" fill="#f6d990" stroke="#ad7950" stroke-width="2"/>
    <path d="${beanCotSecond}" fill="#f0c980" stroke="#ad7950" stroke-width="2"/>
    <path d="${beanAxis}" fill="#86ac59" stroke="#4b7041" stroke-width="2"/>
    ${line(beanCotFirst,'cot','store','embryo')}${line(beanCotSecond,'cot','store','embryo')}${line(beanAxis,'embryo')}
  `);
  plate($('#corn-diagram'), 'corn', cornShape, `
    <path d="${endosperm}" fill="#f4c16b" stroke="#a9743f" stroke-width="2"/>
    <path d="${cornCot}" fill="#f7e3a6" stroke="#a87d52" stroke-width="2"/>
    <path d="${cornAxis}" fill="#86ac59" stroke="#4b7041" stroke-width="2"/>
    ${line(endosperm,'store')}${line(cornCot,'cot','embryo')}${line(cornAxis,'embryo')}
  `);

  const parts = {
    coat: [
      words('Protective covering', '保护种子的外层'),
      words('Bean · The seed coat protects the parts inside.', '菜豆 · 种皮保护内部结构。'),
      words('Corn · The fruit wall and seed coat are joined.', '玉米 · 果皮和种皮紧贴在一起。')
    ],
    embryo: [
      words('Embryo · the young plant inside', '胚 · 种子里的幼小植株'),
      words('Bean · The green axis contains the first root and shoot. The two cotyledons also belong to the embryo.', '菜豆 · 绿色部分有胚根和胚芽。两片子叶也属于胚。'),
      words('Corn · The green axis sits beside its single cotyledon. Both are parts of the embryo.', '玉米 · 绿色部分紧挨着一片子叶。两者同属胚。')
    ],
    store: [
      words('Stored food · supplies for early growth', '储存的养分 · 供幼苗早期生长'),
      words('Bean · Most of the food is in the two thick cotyledons.', '菜豆 · 养分主要储存在两片厚厚的子叶里。'),
      words('Corn · Most of the food is in the endosperm, a starchy tissue beside the embryo.', '玉米 · 养分主要储存在胚旁边的胚乳里，胚乳富含淀粉。')
    ],
    cot: [
      words('Cotyledon · a seed leaf', '子叶 · 种子里的叶'),
      words('Bean · The two seed leaves store food. The stem below them lengthens and lifts them above the soil.', '菜豆 · 两片子叶储存养分。子叶下方的胚轴伸长，把它们托出土面。'),
      words('Corn · One cotyledon passes food from the endosperm to the growing embryo.', '玉米 · 一片子叶把胚乳中的养分输送给正在生长的胚。')
    ]
  };
  const peel = $('#peel');
  const shells = $$('.cut-shell');
  const outlines = $$('[data-outline]');
  let part = 'embryo';

  function drawParts() {
    const [name, bean, corn] = parts[part];
    show($('#part-name'), name);
    show($('#part-bean'), bean);
    show($('#part-corn'), corn);
    $$('.part-buttons button').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.part === part);
    });
    outlines.forEach(outline => {
      outline.classList.toggle('is-active', outline.dataset.outline.split(' ').includes(part));
    });
  }

  function drawPeel() {
    const pct = Number(peel.value);
    const amount = pct / 100;
    show($('#peel-progress'), percent(pct));
    peel.setAttribute('aria-valuetext', Lab.L(percent(pct)));
    shells.forEach(shell => {
      shell.setAttribute('transform', `translate(${amount * 74} ${-amount * 16}) rotate(${-amount * 16} 159 56)`);
      shell.style.opacity = 1 - amount * .79;
    });
  }
  peel.addEventListener('input', drawPeel);
  $$('.part-buttons button').forEach(button => button.addEventListener('click', () => {
    part = button.dataset.part;
    if (part === 'coat') peel.value = 0;
    else if (Number(peel.value) < 45) peel.value = 65;
    drawParts();
    drawPeel();
  }));
  shells.forEach(shell => {
    let drag;
    shell.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, pct: Number(peel.value) };
      shell.setPointerCapture(drag.id);
    });
    shell.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      const width = shell.ownerSVGElement.getBoundingClientRect().width;
      peel.value = clamp(drag.pct + (event.clientX - drag.x) * 170 / width, 0, 100);
      drawPeel();
    });
    shell.addEventListener('lostpointercapture', () => { drag = undefined; });
  });

  /* Illustrative cohorts. The same ten indexed seeds start each run. */
  const startDays = [3, 4, 2, 5, 8, 4, 3, 2, 4, 3];
  const dampWarm = words('Damp · 24°C / 75°F · Air available', '基质湿润 · 24°C / 75°F · 有充足空气');
  const settings = {
    match: {
      label: words('Match the control', '与对照盘相同'),
      condition: dampWarm,
      note: words('Both trays start with the same conditions. Their simulated counts match.', '两盘的条件相同，模拟的萌发粒数也相同。'),
      days: startDays
    },
    dry: {
      label: words('Moisture · Dry', '水分 · 基质干燥'),
      condition: words('Dry · 24°C / 75°F · Air available', '基质干燥 · 24°C / 75°F · 有充足空气'),
      note: words('The medium stays dry. The seeds cannot take up enough water to start growing.', '基质保持干燥，种子吸不到足够的水，无法开始生长。'),
      days: startDays.map(() => Infinity)
    },
    flood: {
      label: words('Moisture · Flooded', '水分 · 基质积水'),
      condition: words('Flooded · 24°C / 75°F · Less oxygen reaches seeds', '基质积水 · 24°C / 75°F · 到达种子的氧气较少'),
      note: words('Water fills the air spaces. Less oxygen reaches the seeds, even though they have plenty of water.', '水填满了孔隙。种子虽能吸到水，却更难获得氧气。'),
      days: [9, 10, 5, 9, 12, 11, 6, 7, 11, 8]
    },
    cool: {
      label: words('Temperature · Cool', '温度 · 较低'),
      condition: words('Damp · 12°C / 54°F · Air available', '基质湿润 · 12°C / 54°F · 有充足空气'),
      note: words('The tray stays cool. Water and air are available. Early growth takes longer.', '水和空气都充足。温度较低，种子的生长较慢。'),
      days: startDays.map(day => day + 3)
    },
    oxygen: {
      label: words('Air · Low oxygen', '空气 · 氧气较少'),
      condition: words('Damp · 24°C / 75°F · Low oxygen', '基质湿润 · 24°C / 75°F · 氧气较少'),
      note: words('This model lowers oxygen while keeping the medium damp. Cells release energy from stored food more slowly.', '模型只降低氧气含量，基质仍保持湿润。细胞从储存的养分中释放能量的速度变慢。'),
      days: startDays.map((day, i) => day + 4 + i % 3)
    }
  };
  const spots = [[26,16,-20],[46,14,30],[65,17,10],[13,36,-18],[32,36,16],
    [52,34,-13],[72,36,22],[21,59,18],[42,61,-16],[63,59,23]];
  const treatment = $('#treatment');
  const trayDay = $('#tray-day');
  const trayPlay = $('#tray-play');
  const plotDays = $$('#plot-days span');
  const countRows = plotDays.map((_, day) => {
    const row = document.createElement('tr');
    row.innerHTML = `<th scope="row">${day}</th><td></td><td></td>`;
    $('#counts-table').append(row);
    return row;
  });
  let day = motion.matches ? 4 : Number(trayDay.value);
  let setting = 'flood';
  let trayTimer = 0;
  let trayExplored = false;

  function fillDish(dish) {
    dish.innerHTML = spots.map(([left, top, tilt]) => `
      <svg class="specimen" viewBox="0 0 36 42" style="left:${left}%;top:${top}%;--tilt:${tilt}deg">
        <path class="sprig" pathLength="1" d="M15 13C15 22 23 22 20 30Q16 36 21 41"/>
        <path class="skin" d="M7 6q3-6 10-3 4 3 8 1 5-2 6 4 1 8-8 11-9 5-15-3-4-6-1-10Z"/>
        <path class="shine" d="M9 9q3-5 8-3m3 8q3-3 5-3"/>
      </svg>`).join('');
    return $$('.sprig', dish);
  }
  const dishA = $('#control-dish');
  const dishB = $('#test-dish');
  const rootsA = fillDish(dishA);
  const rootsB = fillDish(dishB);

  function trayCount(count) {
    return words(`${count} of 10 germinated · ${count * 10}%`, `${count} / 10 粒已萌发 · ${count * 10}%`);
  }

  function firstRoots(days, date) {
    if (date < 2) return words('No first roots in either tray yet.', '两盘都还没露出胚根。');
    const first = Math.min(...days);
    return first <= date
      ? words(`First roots · A on day 2 · B on day ${first}`, `首次露出胚根 · A 盘第 2 天 · B 盘第 ${first} 天`)
      : words('First roots · A on day 2 · B still waiting', 'A 盘第 2 天露出胚根。B 盘还没有。');
  }

  function countBy(days, until) {
    return days.filter(start => start <= until).length;
  }

  function drawDish(paths, days) {
    paths.forEach((path, i) => {
      const age = day - days[i];
      path.style.strokeDashoffset = 1 - clamp(.46 + age * .17);
      path.style.opacity = Number(age >= 0);
    });
  }

  function stair(days) {
    return plotDays.slice(0, day + 1).map((_, date) => {
      const height = 99 - countBy(days, date) * 9.8;
      return date === 0 ? `M0 ${height}` : `H${date * 50}V${height}`;
    }).join('');
  }

  function drawTray() {
    const test = settings[setting];
    const countA = countBy(startDays, day);
    const countB = countBy(test.days, day);
    dishB.dataset.setting = setting;
    drawDish(rootsA, startDays);
    drawDish(rootsB, test.days);
    show($('#control-condition'), dampWarm);
    show($('#test-condition'), test.condition);
    show($('#control-count'), trayCount(countA));
    show($('#test-count'), trayCount(countB));
    show($('#treatment-note'), test.note);
    show($('#tray-day-out'), dayText(day));
    show($('#first-roots'), firstRoots(test.days, day));
    trayDay.value = day;
    trayDay.setAttribute('aria-valuetext', Lab.L(words(
      `Day ${day}. A: ${countA} of 10. B: ${countB} of 10.`,
      `第 ${day} 天。A 盘萌发 ${countA} 粒，B 盘萌发 ${countB} 粒。`
    )));
    trayPlay.dataset.playing = Boolean(trayTimer);
    show($('#tray-play-label'), trayTimer ? action.pause : day === 7 ? action.replayWeek : day > 2 ? action.continueWeek : action.watchWeek);
    $('#plot-cursor').setAttribute('d', `M${50 * day} 0V100`);
    $('#plot-control-line').setAttribute('d', stair(startDays));
    $('#plot-test-line').setAttribute('d', stair(test.days));
    countRows.forEach((row, date) => {
      plotDays[date].classList.toggle('chosen', date === day);
      if (date === day) row.setAttribute('aria-current', 'step');
      else row.removeAttribute('aria-current');
      row.cells[1].textContent = date <= day ? countBy(startDays, date) : '—';
      row.cells[2].textContent = date <= day ? countBy(test.days, date) : '—';
    });
  }

  function stopTray() {
    clearInterval(trayTimer);
    trayTimer = 0;
  }
  function playTray() {
    if (day === 7) day = 0;
    trayTimer = setInterval(() => {
      day += 1;
      if (day === 7) stopTray();
      drawTray();
    }, 850);
    drawTray();
  }
  trayDay.addEventListener('input', () => {
    trayExplored = true;
    stopTray();
    day = Number(trayDay.value);
    drawTray();
  });
  treatment.addEventListener('change', () => {
    trayExplored = true;
    stopTray();
    setting = treatment.value;
    drawTray();
  });
  trayPlay.addEventListener('click', () => {
    trayExplored = true;
    if (trayTimer) {
      stopTray();
      drawTray();
    } else {
      playTray();
    }
  });
  $('#flood-example').addEventListener('click', () => {
    trayExplored = true;
    stopTray();
    setting = treatment.value = 'flood';
    day = 7;
    drawTray();
    trayDay.focus();
  });
  function pauseTray() {
    if (!trayTimer) return;
    stopTray();
    drawTray();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        pauseTray();
      } else if (!trayExplored && !motion.matches && !document.hidden) {
        trayExplored = true;
        playTray();
      }
    }, { threshold: .25 }).observe($('.tray-layout'));
  }
  motion.addEventListener('change', event => { if (event.matches) pauseTray(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseTray(); });

  const cycle = $('#cycle-stage');
  const cycleMilestones = $$('.cycle-milestones span');
  const lifeCycle = [
    [words('Planting day', '播种当天'), words('The seed takes up water. Its first root soon begins growing.', '种子吸水，随后胚根开始生长。')],
    [words('The first week', '第 1 周'), words('Young leaves unfold. They use light to make sugars for the growing plant.', '幼叶展开，利用光能制造糖，供植株生长。')],
    [words('Around day 14', '约第 14 天'), words('Yellow flowers open. Pollination helps the plant make new seeds.', '黄花开放。花粉传到柱头后，植株就有机会结出新种子。')],
    [words('Around day 40', '约第 40 天'), words('Under ideal conditions, the pods dry and the next generation of seeds is ready to harvest.', '条件理想时，果荚干燥，下一代种子就可以收获了。')]
  ];
  function drawCycle() {
    const index = Number(cycle.value);
    const [title, detail] = lifeCycle[index];
    cycle.setAttribute('aria-valuetext', Lab.L(title));
    cycleMilestones.forEach((label, i) => label.classList.toggle('chosen', i === index));
    show($('#cycle-title'), title);
    show($('#cycle-detail'), detail);
  }
  cycle.addEventListener('input', drawCycle);

  function quizItem(en, zh, options, reasonEn, reasonZh) {
    return {
      q: words(en, zh),
      options: options.map(([english, chinese]) => words(english, chinese)),
      answer: 0,
      explain: words(reasonEn, reasonZh)
    };
  }
  const quiz = [
    quizItem('What visible change did we count as germination?', '实验把哪项可见变化作为萌发的标志？', [
      ['The first root breaks through.', '胚根钻出种子。'],
      ['The seed first gets wet.', '种子刚刚沾水。'],
      ['The first flower opens.', '第一朵花开放。']
    ], 'The radicle is the first root. Its appearance gives both trays the same counting rule.', '胚根是最先长出的根。两盘都用胚根露出作为计数标准。'),
    quizItem('Which part protects the inside of a common bean seed?', '菜豆种子的哪个结构保护内部？', [
      ['Seed coat', '种皮'], ['Radicle', '胚根'], ['Cotyledon', '子叶']
    ], 'The coat forms the bean’s outside covering. The embryo and food stores lie inside.', '种皮包在菜豆种子的外面。胚和储存的养分都在里面。'),
    quizItem('Where is most of the stored food in a bean and a corn kernel?', '菜豆和玉米的养分主要分别储存在哪里？', [
      ['Bean cotyledons and corn endosperm', '菜豆子叶和玉米胚乳'],
      ['Bean seed coat and corn seed coat', '菜豆种皮和玉米种皮'],
      ['Bean radicle and corn radicle', '菜豆胚根和玉米胚根']
    ], 'A bean has two food-rich cotyledons. A corn kernel stores most of its food in endosperm.', '菜豆的两片子叶富含养分。玉米粒的养分大多储存在胚乳中。'),
    quizItem('Why can a flooded tray sprout more slowly than a damp tray?', '为什么积水盘的种子可能比湿润盘的萌发慢？', [
      ['Water fills air spaces and slows oxygen delivery.', '水填满孔隙，妨碍氧气到达种子。'],
      ['Water keeps every seed coat completely dry.', '水让每粒种子的种皮都保持干燥。'],
      ['Water takes away the cotyledons.', '水会冲走子叶。']
    ], 'Living cells use oxygen to release energy. Oxygen moves more slowly through water than through air.', '活细胞利用氧气释放能量。氧气在水中扩散比在空气中慢。'),
    quizItem('Which setup fairly tests the effect of temperature?', '哪种设计能公平地检验温度的影响？', [
      ['Change temperature. Keep the seeds, moisture, and air the same.', '只改变温度，种子、水分和空气条件保持一致。'],
      ['Cool one tray and add extra water to it.', '一盘降温，同时多加水。'],
      ['Keep both trays at the same temperature and use different species.', '两盘温度相同，但使用不同种类的种子。']
    ], 'Changing one condition makes it easier to connect a difference to that condition.', '只改变一个条件，更容易判断两组的差别是否与该条件有关。'),
    quizItem('On day 7, three of ten seeds have sprouted. What fraction is that as a percentage?', '第 7 天，10 粒种子中有 3 粒萌发。萌发率是多少？', [
      ['30%', '30%'], ['3%', '3%'], ['70%', '70%']
    ], 'Divide the number that sprouted by the starting total. Three divided by ten equals 30%.', '用已萌发的粒数除以最初的总粒数。3 除以 10 等于 30%。'),
    quizItem('Two trays reach 8 of 10 by day 7. A first sprouted on day 2, and B on day 5. What does this show?', '两盘在第 7 天都萌发了 8 粒。A 盘第 2 天首次萌发，B 盘第 5 天首次萌发。说明什么？', [
      ['A started earlier. Both reached the same fraction by day 7.', 'A 盘开始得早，但第 7 天两盘的萌发率相同。'],
      ['B reached a higher fraction by day 7.', 'B 盘第 7 天的萌发率更高。'],
      ['The two trays must have started sprouting on the same day.', '两盘一定在同一天开始萌发。']
    ], 'First appearance measures timing. The fraction at the end measures how many sprouted by that date.', '首次萌发的日期反映开始时间。最后一次计算的萌发率反映截至当天萌发的比例。'),
    quizItem('A seed is alive. It has water and oxygen and is at a suitable temperature. Why might it still not sprout?', '一粒活种子有水和氧气，温度也适宜。为什么它可能还没萌发？', [
      ['It may still be dormant.', '它可能还在休眠。'],
      ['Viable seeds have no embryo.', '有活力的种子没有胚。'],
      ['All seeds must grow leaves before their roots.', '所有种子都先长叶，再长根。']
    ], 'A dormant seed can stay alive and delay germination. Some species need a signal such as a cold period.', '休眠的种子仍然活着，却会推迟萌发。有些种子需要经历一段低温才会解除休眠。')
  ];

  function renderLang() {
    $$('[data-aria-zh], [data-alt-zh]').forEach(element => {
      const attr = element.hasAttribute('data-aria-zh') ? 'aria-label' : 'alt';
      element.dataset.originalLabel ??= element.getAttribute(attr);
      element.setAttribute(attr, Lab.lang === 'zh' ? element.dataset.ariaZh || element.dataset.altZh : element.dataset.originalLabel);
    });
    treatment.replaceChildren(...Object.entries(settings).map(([key, config]) => new Option(Lab.L(config.label), key)));
    treatment.value = setting;
    renderGrowthButton();
    drawGrowth();
    drawParts();
    drawPeel();
    drawTray();
    drawCycle();
    document.title = Lab.L(words('The First Week of Germination', '种子萌发的第一周')) + ' · ' + Lab.L(Lab.UI.home);
    const voice = $('.lab-voice');
    if (voice) voice.title = voice.ariaLabel = Lab.L(words('Read-aloud settings', '朗读设置'));
  }

  Lab.ready(() => {
    // The catalog exposes upcoming titles separately from its published lesson list.
    const crumb = $('.lab-nav .crumb');
    const topic = Lab.subject?.soon?.find(item => item.id === document.body.dataset.topic);
    if (!crumb || Lab.topic || !topic) return;
    const title = document.createElement('span');
    title.dataset.zh = topic.zh;
    title.textContent = topic.en;
    const entry = document.createElement('span');
    entry.className = 't';
    entry.append('/ ', title);
    crumb.append(entry);
  });
  const quizHost = $('#seed-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  Lab.registerPool(quiz.flatMap(item => [item.q, ...item.options, item.explain])
    .flatMap(pair => Object.entries(pair).map(([lang, text]) => [text, lang])));
  $('.qtext', quizHost).tabIndex = -1;
  $('.feedback', quizHost).setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.matches('.opt')) {
      $('.qnext', quizHost).focus();
    } else if (button.matches('.qnext')) {
      $('.qtext', quizHost).focus();
    }
  });
  Lab.onLang(renderLang);
  const numericLabels = Array.from({ length: 11 }, (_, value) => words(String(value), String(value)));
  const quizText = (template, replacements) => Lab.L(template).replace(/\{(\w+)\}/g, (_, name) => replacements[name]);
  Lab.readAll(() => {
    const host = $('.seed-main');
    const folds = $$('details:not([open])', host);
    try {
      folds.forEach(fold => { fold.open = true; });
      const templates = Lab.UI;
      const rows = [
        ...growthStages, ...Object.values(action), ...Object.values(parts).flat(), ...lifeCycle.flat(),
        dampWarm,
        ...Object.values(settings).flatMap(({ label, condition, note, days }) =>
          [label, condition, note, ...plotDays.map((_, date) => firstRoots(days, date))]),
        ...plotDays.map((_, date) => dayText(date)),
        ...numericLabels.map((_, count) => trayCount(count)), ...numericLabels,
        ...Array.from({ length: 101 }, (_, value) => percent(value)),
        templates.right, templates.nextQ, templates.again
      ].map(pair => [Lab.L(pair), Lab.lang]);
      for (let i = 0; i <= quiz.length; i++) {
        if (i > 0) rows.push([quizText(templates.q, { n: i, t: quiz.length }), Lab.lang]);
        rows.push([quizText(templates.done, { s: i, t: quiz.length }), Lab.lang]);
      }
      quiz.forEach(item => rows.push([Lab.L(templates.wrong) + Lab.L(item.options[item.answer]), Lab.lang]));
      rows.push(...Lab.blockTexts(host));
      const supplemental = 'label, summary, button:not(.opt,.qnext), a, .window-title > span, .stage-label, .cycle-milestones span, .worked-number, .film-fallback, .seed-links :is(b,span)';
      [...$$(supplemental, host), ...$$('.lab-nav .links a, .lab-nav .crumb .t span')].forEach(el => {
        const unit = Lab.readUnits(el);
        if (unit) {
          rows.push(...unit.parts.map(text => [text, unit.lang]));
        } else {
          const text = el.textContent.trim();
          if (text) rows.push([text, Lab.lang]);
        }
      });
      return rows;
    } finally {
      folds.forEach(fold => { fold.open = false; });
    }
  });
})();
