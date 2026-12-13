(() => {
  'use strict';

  const get = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const title = pair('How Stickleback Armor Changed Over Three Decades', '三十年间三刺鱼的骨甲变化');
  const words = {
    pause: pair('Pause', '暂停'),
    play: pair('Play', '播放'),
    replay: pair('Replay', '重播'),
    photo: pair('A three-spined stickleback seen from the side in water', '水中一条三刺鱼的侧面'),
    unavailable: pair('No count', '未核实'),
    voice: pair('Read-aloud voice', '朗读声音'),
    nextGeneration: pair('Next generation', '推进一代'),
    restart: pair('Back to generation 0', '回到第 0 代'),
    shareCaption: pair(
      'Longer bars show a larger low-plated share. Select a bar to choose its year.',
      '条形越长，少骨板型占比越高。点选条形可以切换年份。'
    ),
    sizeCaption: pair(
      'Bars show how many fish were examined. The dashed bar means this display has no verified total for 2017.',
      '条形表示检查过的鱼的总数。图中虚线表示 2017 年的样本总数尚未核实。'
    ),
    shareReading: pair(
      'In {year}, about {share} percent of the fish sampled were low-plated.',
      '{year} 年的样本中，少骨板型约占百分之 {share}。'
    ),
    sizeReading: pair(
      'In {year}, researchers examined {size} fish.',
      '{year} 年，研究人员共检查了 {size} 条鱼。'
    ),
    missingReading: pair(
      'The sample size for the {year} armor record is unavailable here.',
      '此处没有列出 {year} 年骨板记录的样本总数。'
    ),
    modelReading: pair(
      'Generation {generation}. About {trial} of 20 fish are low-plated in the adjustable school, and {control} of 20 in the comparison school.',
      '第 {generation} 代。每 20 条鱼中，可调组约有 {trial} 条少骨板型，对照组有 {control} 条。'
    )
  };
  // Rounded low-plate shares: Roberts Kingman et al. (2021), Loberg Lake.
  // Sample sizes: Bell et al. (2004), Table 1. Its 1995 share is weighted across sites.
  const records = [
    { year: 1991, share: 16, size: 100 },
    { year: 1995, share: 50, size: 2287 },
    { year: 2017, share: 95, size: null }
  ];
  const schoolSize = 20;
  const makeFish = (_, index) => {
    const icon = document.createElement('div');
    icon.className = 'fish-icon';
    icon.style.setProperty('--delay', `-${index % 7}s`);
    icon.style.setProperty('--drift', `${4.4 + (index % 6) * .55}s`);
    icon.innerHTML = '<svg class="other-icon" viewBox="0 0 250 100"><use href="#fish-complete"/></svg>' +
      '<svg class="low-icon" viewBox="0 0 250 100"><use href="#fish-low"/></svg>';
    return icon;
  };
  function buildSchool(school) {
    const fish = Array.from({ length: schoolSize }, makeFish);
    school.append(...fish);
    return fish;
  }
  function showSchool(fish, low) {
    fish.forEach((icon, index) => icon.toggleAttribute('data-low', (index * 7 + 9) % schoolSize < low));
  }
  const fieldSchools = records.map(record => {
    const school = document.createElement('div');
    school.className = 'school field-school';
    showSchool(buildSchool(school), Math.round(record.share * schoolSize / 100));
    return school;
  });
  fieldSchools[0].setAttribute('data-current', '');
  get('lakeSchool').append(...fieldSchools);
  const controlFish = buildSchool(get('controlSchool'));
  const trialFish = buildSchool(get('trialSchool'));

  const timeline = get('lakeYear');
  const exhibit = get('lakeExhibit');
  const play = get('lakePlay');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const years = [...get('yearStops').querySelectorAll('button')];
  const chartModes = [...get('chartSwitch').querySelectorAll('button')];
  const chart = get('chartRows');
  const rows = records.map(({ year }, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chart-row';
    button.dataset.year = index;
    button.setAttribute('data-noread', '');
    button.innerHTML = `<span>${year}</span><span class="chart-rail" aria-hidden="true"><i class="chart-fill"></i></span><span class="value"></span>`;
    chart.append(button);
    return { button, fill: button.querySelector('.chart-fill'), value: button.querySelector('.value') };
  });
  let selected = 0;
  let view = 'share';
  let playing = !motion.matches;
  let timer;
  let inView = !('IntersectionObserver' in window);
  let recordSpeech;

  function formatNumber(value) {
    return value.toLocaleString(Lab.lang === 'zh' ? 'zh-CN' : 'en-US');
  }
  function readRecord(record, mode) {
    const { year, share, size } = record;
    return mode === 'share' ? Lab.fmt(words.shareReading, { year, share }) :
      size === null ? Lab.fmt(words.missingReading, { year }) :
      Lab.fmt(words.sizeReading, { year, size });
  }
  function renderField() {
    const record = records[selected];
    fieldSchools.forEach((school, index) => {
      school.toggleAttribute('data-current', index === selected);
      school.toggleAttribute('data-past', index < selected);
    });
    get('lakeBig').textContent = `≈${record.share}%`;
    get('lakeCurrentYear').textContent = record.year;
    timeline.value = selected;
    timeline.setAttribute('aria-valuetext', readRecord(record, 'share'));
    years.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected)));
    rows.forEach(({ button }, index) => button.setAttribute('aria-pressed', String(index === selected)));
  }

  function renderChart() {
    const sizes = view === 'size';
    const axis = sizes ? ['0', '1,250', '2,500'] : ['0%', '50%', '100%'];
    get('chartAxis').replaceChildren(...axis.map(value => Object.assign(document.createElement('span'), { textContent: value })));
    rows.forEach(({ button, fill, value }, index) => {
      const row = records[index];
      const missing = sizes && row.size === null;
      fill.style.width = sizes ? `${(row.size ?? 0) / 25}%` : `${row.share}%`;
      value.textContent = missing ? Lab.L(words.unavailable) : sizes ? formatNumber(row.size) : `≈${row.share}%`;
      button.setAttribute('aria-label', readRecord(row, view));
      button.toggleAttribute('data-missing', missing);
    });
    chartModes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
    get('chartCaption').textContent = Lab.L(sizes ? words.sizeCaption : words.shareCaption);
  }
  function renderPlayback() {
    const finished = selected === records.length - 1;
    const label = playing ? words.pause : finished ? words.replay : words.play;
    get('lakePlayLabel').textContent = Lab.L(label);
    play.firstElementChild.textContent = playing ? 'Ⅱ' : finished ? '↻' : '▶';
    exhibit.classList.toggle('in-motion', playing && inView);
  }
  function schedule() {
    clearTimeout(timer);
    renderPlayback();
    if (!playing || !inView) return;
    timer = setTimeout(() => {
      selected++;
      if (selected === records.length - 1) playing = false;
      renderField();
      schedule();
    }, 3400);
  }
  function selectYear(index, announce = true) {
    playing = false;
    clearRecordSpeech();
    selected = index;
    renderField();
    schedule();
    if (announce) get('lakeStatus').textContent = readRecord(records[selected], 'share');
  }
  timeline.addEventListener('input', () => selectYear(Number(timeline.value), false));
  years.forEach((button, index) => button.addEventListener('click', () => selectYear(index)));
  rows.forEach(({ button }, index) => button.addEventListener('click', () => selectYear(index, false)));
  play.addEventListener('click', () => {
    clearRecordSpeech();
    playing = !playing;
    if (playing && selected === records.length - 1) {
      selected = 0;
      renderField();
    }
    schedule();
  });
  chartModes.forEach(button => button.addEventListener('click', () => {
    clearRecordSpeech();
    view = button.dataset.view;
    playing = false;
    renderChart();
    schedule();
  }));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      const visible = entry.intersectionRatio >= .2;
      if (inView === visible) return;
      inView = visible;
      schedule();
    }, { threshold: .2 });
    observer.observe(get('lakeSchool'));
  }
  motion.addEventListener?.('change', event => {
    if (event.matches) {
      playing = false;
      schedule();
    }
  });
  function clearRecordSpeech(hideNotices = true) {
    if (recordSpeech) {
      recordSpeech = null;
      Lab.stopSpeech();
    }
    if (hideNotices) get('speechNotice').hidden = get('chartSpeechNotice').hidden = true;
  }
  function wireRecordReadout(button, notice, mode) {
    get(button).addEventListener('click', () => {
      playing = false;
      schedule();
      clearRecordSpeech();
      const message = get(notice);
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        message.hidden = false;
        return;
      }
      const request = recordSpeech = {};
      Lab.speak(readRecord(records[selected], mode()), { inner: true, onend: ok => {
        if (recordSpeech !== request) return;
        recordSpeech = null;
        if (!ok) message.hidden = false;
      } });
    });
  }
  wireRecordReadout('lakeSpeak', 'speechNotice', () => 'share');
  wireRecordReadout('chartSpeak', 'chartSpeechNotice', () => view);

  function wireChoices(container, field, update) {
    const buttons = [...get(container).querySelectorAll('button')];
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      update(button.dataset[field]);
    }));
  }
  wireChoices('armorChoices', 'armor', form => {
    get('armorFish').setAttribute('href', `#fish-${form}`);
    document.querySelectorAll('[data-form]').forEach(note => { note.hidden = note.dataset.form !== form; });
  });
  wireChoices('evidenceSwitch', 'lake', lake => {
    document.querySelectorAll('[data-evidence]').forEach(panel => { panel.hidden = panel.dataset.evidence !== lake; });
  });

  const generation = get('generation');
  const offspring = get('offspring');
  const next = get('nextGeneration');
  function cohort(steps, lowOffspring) {
    const lowPool = 5 * lowOffspring ** steps;
    const otherPool = 15 * 2 ** steps;
    return Math.round(schoolSize * lowPool / (lowPool + otherPool));
  }
  function showModel(announce = false) {
    const step = Number(generation.value);
    const rate = Number(offspring.value);
    const control = cohort(step, 2);
    const trial = cohort(step, rate);
    showSchool(controlFish, control);
    showSchool(trialFish, trial);
    get('controlCount').value = `${control} / ${schoolSize}`;
    get('trialCount').value = `${trial} / ${schoolSize}`;
    get('generationValue').value = `${step} / ${generation.max}`;
    get('offspringValue').value = rate;
    next.textContent = Lab.L(step === Number(generation.max) ? words.restart : words.nextGeneration);
    if (announce) get('modelStatus').textContent = Lab.fmt(words.modelReading, { generation: step, control, trial });
  }
  [generation, offspring].forEach(input => input.addEventListener('input', () => showModel(true)));
  next.addEventListener('click', () => {
    generation.value = generation.value === generation.max ? 0 : Number(generation.value) + 1;
    showModel(true);
  });

  const quiz = [
    {
      q: pair('A fish has side plates near the shoulder and tail, with a gap between. Which form is it?', '一条鱼在肩部和尾部都有骨板，中间有空隙。它属于哪一型？'),
      options: [pair('Partly plated', '部分骨板型'), pair('Fully plated', '全骨板型'), pair('Low-plated', '少骨板型')],
      answer: 0,
      explain: pair('The gap separates two rows of plates. Fully plated fish have a nearly continuous row.', '中间的空隙把骨板分成前后两段。全骨板型的骨板几乎连成一排。')
    },
    {
      q: pair('Sixteen of 100 fish in the 1991 sample were low-plated. What was their share?', '1991 年的 100 条样本鱼中有 16 条是少骨板型。它们占百分之几？'),
      options: [pair('16%', '百分之十六'), pair('1.6%', '百分之一点六'), pair('84%', '百分之八十四')],
      answer: 0,
      explain: pair('Divide the low-plated count by the total sample size. Sixteen out of 100 is 16%.', '用少骨板型的条数除以样本总数。16 除以 100 等于 16%。')
    },
    {
      q: pair('How did the low-plated share change between 1991 and 2017?', '从 1991 年到 2017 年，少骨板型的比例怎样变了？'),
      options: [pair('It rose by about 79 percentage points.', '上升了约 79 个百分点。'), pair('It fell by about 79 percentage points.', '下降了约 79 个百分点。'), pair('It stayed near 16%.', '一直在 16% 左右。')],
      answer: 0,
      explain: pair('Compare about 95% in 2017 with about 16% in 1991. The difference is about 79 percentage points.', '2017 年约为 95%，1991 年约为 16%。两者相差约 79 个百分点。')
    },
    {
      q: pair('What does “2,287 fish examined” describe for 1995?', '1995 年的记录写着“共检查 2,287 条鱼”。这是什么数量？'),
      options: [pair('The total sample size', '样本总数'), pair('All sticklebacks living in the lake', '湖里所有三刺鱼的总数'), pair('The count of low-plated fish', '少骨板型的条数')],
      answer: 0,
      explain: pair('The total includes all forms examined at the five sampling sites. It describes the fish that researchers sampled.', '这个总数包括五处采样点检查过的各类三刺鱼，只涵盖研究人员实际取样的鱼。')
    },
    {
      q: pair('In the model, all adults leave two offspring each. What happens to the low-plated share?', '在模型中，每条成鱼都留下 2 个后代。少骨板型的比例会怎样？'),
      options: [pair('It stays the same.', '保持不变。'), pair('It doubles each generation.', '每一代都翻一番。'), pair('It drops to zero by the next generation.', '下一代降到零。')],
      answer: 0,
      explain: pair('Each form has the same share in offspring as in parents. The mix stays at 5 out of 20.', '每种骨板类型在后代和亲代中的比例相同。每代每 20 条鱼中都有 5 条少骨板型。')
    },
    {
      q: pair('In the model, low-plated parents leave more offspring. Why does low plating spread?', '模型中少骨板型留下的后代更多。为什么少骨板型会变得更常见？'),
      options: [pair('A greater share of young fish inherit low plating.', '有更大比例的幼鱼继承了少骨板型。'), pair('Adult fish lose plates every round.', '成鱼每一轮都会脱落一些骨板。'), pair('Every fish grows plates at the same rate.', '每条鱼长骨板的速度都一样。')],
      answer: 0,
      explain: pair('The mix changes as offspring replace adults. An inherited trait can spread over generations through natural selection.', '后代不断接替亲代，种群中各类型的比例随之变化。自然选择能使某种可遗传性状逐代变得更常见。')
    },
    {
      q: pair('Which new result would best test whether natural selection helped low plating spread?', '哪一项新证据最有助于检验自然选择是否促进了少骨板型的增加？'),
      options: [pair('Low-plated fish leave more offspring under matched conditions.', '在相似条件下，少骨板型留下的后代更多。'), pair('The field bars are drawn in green.', '野外记录的条形图画成了绿色。'), pair('Two fish from the same year have different lengths.', '同一年采到的两条鱼体长不同。')],
      answer: 0,
      explain: pair('Measuring reproduction under matched conditions connects an inherited trait with a difference in offspring numbers.', '在相似条件下比较后代数，可以检验某种可遗传性状是否与繁殖差异有关。')
    },
    {
      q: pair('Loberg Lake shifted toward less armor. Lake Washington shifted toward more. What does that comparison suggest?', '洛伯格湖的鱼趋向少骨板，华盛顿湖的鱼却趋向多骨板。这说明什么？'),
      options: [pair('Populations in different lakes can change in different directions.', '不同湖泊的种群可能朝不同方向变化。'), pair('Every freshwater fish eventually loses its plates.', '所有淡水鱼最终都会失去骨板。'), pair('The two datasets show that all fish migrated.', '两份记录说明所有鱼都迁移了。')],
      answer: 0,
      explain: pair('Local environments and population histories differ. The same trait can become more common in one lake and rarer in another.', '各湖的环境与种群历史不同。同一种性状可能在一个湖变得更常见，在另一个湖变得更少见。')
    }
  ];

  const bilingual = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const staticText = [...document.querySelectorAll('.fish-hero [data-zh], #fishLesson [data-zh]')]
    .filter(el => !el.closest('[data-noread]'))
    .map(el => pair(el.textContent.trim(), el.dataset.zh));
  const navigation = [...document.querySelectorAll('[data-nav]')]
    .map(el => pair(el.dataset.nav, el.dataset.navZh));
  const { right, wrong, nextQ, again, done, q: position } = Lab.UI;
  const spokenQuiz = text => text.replace(/^[✅❌🎉★]\s*|[▶↺]\s*$/gu, '').trim();
  const quizVariants = (text, token, start) =>
    Array.from({ length: quiz.length + 1 - start }, (_, index) =>
      Object.fromEntries(['en', 'zh'].map(lang => [
        lang, spokenQuiz(text[lang].replace(token, index + start).replace('{t}', quiz.length))
      ])));
  Lab.readAll(() => bilingual([
    ...staticText, ...navigation, title, words.voice, words.photo, words.shareCaption, words.sizeCaption,
    words.play, words.pause, words.replay, words.unavailable, words.nextGeneration, words.restart,
    pair(spokenQuiz(right.en), spokenQuiz(right.zh)), nextQ, again,
    ...quizVariants(position, '{n}', 1), ...quizVariants(done, '{s}', 0)
  ]));
  if (Lab.collectAll) {
    Lab.registerPool(bilingual(quiz.flatMap(({ q, options, answer, explain }) => [
      q, ...options, explain,
      pair(spokenQuiz(wrong.en + options[answer].en), spokenQuiz(wrong.zh + options[answer].zh))
    ])));
  }

  Lab.ready(() => {
    // Pre-release catalog entries are present in "all" but omitted from the published topic list.
    const crumb = document.querySelector('.lab-nav .crumb');
    if (crumb && !Lab.topic) {
      const item = document.createElement('span');
      item.className = 't';
      const label = document.createElement('span');
      label.textContent = title.en;
      label.dataset.zh = title.zh;
      item.append('/ ', label);
      crumb.append(item);
    }
    const quizHost = get('fishQuiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = quizHost.querySelector('.qtext');
    const feedback = quizHost.querySelector('.feedback');
    const explanation = quizHost.querySelector('.explain');
    const decorateQuiz = () => {
      const progress = question.querySelector('small, span');
      if (progress) {
        progress.textContent = progress.textContent.replace(/^🎉/u, '★');
        progress.removeAttribute('data-noread');
        progress.dataset.readPara = JSON.stringify([spokenQuiz(progress.textContent)]);
        question.dataset.readParaLines = '';
        question.dataset.readPara = JSON.stringify([progress.matches('small') ? question.lastChild.textContent : spokenQuiz(progress.textContent)]);
      }
      feedback.dataset.readPara = JSON.stringify(feedback.textContent ? [spokenQuiz(feedback.textContent)] : []);
      quizHost.querySelectorAll('.opt').forEach(option => {
        option.dataset.readPara = JSON.stringify([option.textContent]);
      });
    };
    explanation.id = 'fishQuizExplanation';
    question.tabIndex = feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', explanation.id);
    quizHost.addEventListener('click', event => {
      decorateQuiz();
      if (event.target.closest('.opt')) feedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) question.focus();
    });
    Lab.onLang(decorateQuiz);
    schedule();
  });
  Lab.onLang(() => {
    document.title = `${Lab.L(title)} · ${Lab.L(Lab.UI.home)}`;
    get('fieldPhoto').alt = Lab.L(words.photo);
    for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', words.voice]]) {
      const button = document.querySelector(selector);
      if (button) {
        button.title = Lab.L(label);
        button.setAttribute('aria-label', button.title);
      }
    }
    document.querySelectorAll('.lab-lang button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    clearRecordSpeech(false);
    get('lakeStatus').textContent = '';
    get('modelStatus').textContent = '';
    renderField();
    renderChart();
    renderPlayback();
    showModel();
  });
})();
