(() => {
  'use strict';
  const t = (en, zh) => ({ en, zh });
  const asset = 'ga-depression-sector-records/';
  const records = {
    crop: {
      name: t('Cotton harvest', '棉花收成'),
      source: t('1935 farm census · State Table 1', '1935 年农业普查 · 州表 1'),
      note: t('Georgia’s harvest of cotton fiber, measured in bales. The table gives the actual harvest years.',
        '这张表统计全州的皮棉收成，单位是包。看表头可以找到实际收获年份。'),
      unit: t('bales', '包'),
      unitTitle: t('Cotton, square bales', '皮棉（方包）'),
      max: 1500000,
      axis: t('0–1.5 million bales', '0—150 万包'),
      entries: [[1929, 1344488], [1934, 917468]],
      scan: 'farm-table.jpg',
      size: [1287, 288],
      scanNote: t('Find “Cotton, lint” and its “bales (square)” line. Read across the 1934 and 1929 columns.',
        '找到皮棉（Cotton, lint）下的方包数，再读 1934 年和 1929 年两列。'),
      pdf: 'https://www.nass.usda.gov/sites/default/files/AgCensus/archive/files/1935-Georgia-STATE_TABLES-1513-Table-01.pdf#page=1'
    },
    mill: {
      name: t('Factory wage earners', '工厂领薪工人'),
      source: t('1939 manufacturing census · Table 5', '1939 年制造业普查 · 表 5'),
      note: t('Georgia’s average count of manufacturing wage earners across the year, reported by establishments.',
        '统计全州制造业中领取工资的工人。各企业填报各月人数，再算出全年平均人数。'),
      unit: t('wage earners', '名工人'),
      unitTitle: t('Yearly average', '全年平均人数'),
      max: 180000,
      axis: t('0–180,000 wage earners', '0—18 万名工人'),
      entries: [[1929, 150198], [1939, 157804]],
      scan: 'factory-table.jpg',
      size: [1332, 505],
      scanNote: t('Read the “All establishments” row under the two “Wage earners” columns.',
        '找到“所有企业”一行，再读“领薪工人数”下面的两列。'),
      pdf: 'https://usa.ipums.org/usa/resources/voliii/pubdocs/1940/Business/29328777v3ch03.pdf#page=33'
    },
    labor: {
      name: t('Employed in manufacturing', '制造业就业人数'),
      source: t('1940 population census · Table 18', '1940 年人口普查 · 表 18'),
      note: t('Georgia’s household count of people aged 14 and older employed in manufacturing in the reference week.',
        '按住户调查，统计指定的一周内，全州制造业中 14 岁及以上的就业者。'),
      unit: t('people', '人'),
      unitTitle: t('People employed', '就业人数'),
      max: 250000,
      axis: t('0–250,000 people', '0—25 万人'),
      entries: [[1940, 205229]],
      scan: 'labor-table.jpg',
      size: [1285, 485],
      scanNote: t('Read “Manufacturing” under “Industry group.” Use the total for the whole state.',
        '在“行业组”下找到“制造业”，再读全州总数。'),
      pdf: 'https://usa.ipums.org/usa/resources/voliii/pubdocs/1940/Population/33973538v2p2ch3.pdf#page=27'
    }
  };
  const words = {
    data: t('Data year', '数据年份'),
    census: t('Census year', '普查年份'),
    photo: t('Photo year', '拍摄年份'),
    date: t('Year covered', '数据年份'),
    hit: t('The highlighted row matches the slider year.', '高亮的一行对应滑块所选的年份。'),
    scanHit: t('The selected year appears in this scan excerpt.', '这张扫描图里有滑块所选年份的数据。'),
    gap: t('This record has no entry for the selected year.', '这份摘录中没有所选年份的数据。'),
    farmDate: t('This is the farm census year. Its cotton figures describe earlier harvests.',
      '这是农业普查的年份。表里的棉花数据来自更早的收成。'),
    photoDate: t('This is the photograph’s year. The three census excerpts cover earlier dates.',
      '这是照片的拍摄年份。三份普查摘录里的数据都来自更早的年份。'),
    original: t('Open the full census table ↗', '查看完整普查表 ↗'),
    enlarge: t('Enlarge the scan ↗', '放大扫描图 ↗'),
    play: t('Play the timeline', '播放时间轴'),
    pause: t('Pause the timeline', '暂停时间轴'),
    emptyYear: t('No entry for this year', '这一年没有数据'),
    voiceUnavailable: t('Read-aloud is unavailable on this device.', '此设备无法朗读。'),
    voiceSettings: t('Read-aloud voice', '朗读声音'),
    photoAlt: t('Workers stand in a field, holding long-handled hoes. A child stands farther back.',
      '工人拿着长柄锄头站在地里，远处还站着一个孩子。'),
    related: t('Related lessons', '相关课程')
  };
  const captions = {
    'crop+mill': [
      t('Georgia’s cotton harvest fell from 1929 to 1934. Reported factory wage earners were higher in 1939 than in 1929.',
        '1929 年到 1934 年，佐治亚州棉花收成下降。制造业普查记录的领薪工人数，1939 年高于 1929 年。'),
      t('The changes cover different periods. The census also warns that early factory counts may cover a slightly different group.',
        '两项变化的截止年份不同。原表也提醒，早期工厂记录纳入的人群可能略有不同。')
    ],
    'labor+mill': [
      t('Georgia’s 1939 factory survey gives a yearly average for manufacturing wage earners. The 1940 household survey counts people working in manufacturing during one week.',
        '佐治亚州 1939 年的企业调查统计制造业工人的全年平均人数，1940 年的住户调查统计指定一周内的制造业就业人数。'),
      t('Before comparing these figures as growth, look for counts from the same kind of survey and time window.',
        '要用数字说明就业增长，先找调查方式和统计时段都相同的数据。')
    ],
    'crop+labor': [
      t('Georgia harvested fewer cotton bales in 1934 than in 1929. The 1940 census also records people working in manufacturing.',
        '佐治亚州 1934 年收获的棉花包数少于 1929 年。1940 年人口普查还记录了制造业就业人数。'),
      t('A statewide crop total and a household worker count cannot trace an individual’s move from farm to factory.',
        '一项是全州棉花产量，另一项是按住户统计的就业人数。由此无法判断某个人是否从农田去了工厂。')
    ]
  };
  const stops = [
    [1929, 'data', '●'], [1934, 'data', '●'], [1935, 'census', '◇'],
    [1939, 'data', '●'], [1940, 'data', '●'], [1941, 'photo', '▣']
  ];
  const questions = [
    {
      q: t('Which dates should label the two cotton bars?', '棉花收成图上的两根竖条代表哪两年？'),
      options: [t('1929 and 1934', '1929 年和 1934 年'), t('1934 and 1935', '1934 年和 1935 年'),
        t('1935 and 1939', '1935 年和 1939 年'), t('1940 and 1941', '1940 年和 1941 年')],
      answer: 0,
      explain: t('The farm census was taken in 1935 and reports cotton from the 1929 and 1934 harvests.',
        '农业普查在 1935 年进行，表里的棉花数据记录的是 1929 年和 1934 年的收成。')
    },
    {
      q: t('What does “917,468 bales” measure?', '“917,468 包”表示什么？'),
      options: [t('The number of Georgia farms', '佐治亚州的农场数'), t('Bundles of pressed cotton fiber', '压紧打包后的棉纤维包数'),
        t('People who worked in cotton fields', '在棉田干活的人数'), t('Money spent on cotton', '购买棉花花的钱')],
      answer: 1,
      explain: t('A bale is a bundle of pressed fiber. Here it measures how much cotton Georgia harvested in 1934.',
        '包是棉纤维压紧打包后的计量单位。这里计量的是 1934 年佐治亚州的棉花收成。')
    },
    {
      q: t('What does the archive desk show about the two trends?', '档案桌上的两组数据呈现出什么变化？'),
      options: [t('Both rose from 1929 to 1934.', '两组数据从 1929 年到 1934 年都上升了。'),
        t('Both fell from 1929 to 1939.', '两组数据从 1929 年到 1939 年都下降了。'),
        t('Cotton fell by 1934. The reported factory count was higher by 1939.', '棉花收成到 1934 年时下降。记录中的工厂人数到 1939 年时上升。'),
        t('The factory count was the same in both years.', '工厂人数在两个年份完全相同。')],
      answer: 2,
      explain: t('The cotton and factory records share a 1929 starting point. They end in different years.',
        '棉花记录和工厂记录都以 1929 年为起点，但结束年份不同。')
    },
    {
      q: t('Why do the cotton and factory rows have their own scales?', '为什么棉花和工厂两行各用一套刻度？'),
      options: [t('One source is a photograph.', '其中一份资料是照片。'), t('Both rows measure the same thing.', '两行统计的是同一种东西。'),
        t('The cotton census only covers one county.', '农业普查只覆盖一个县。'), t('One counts bales and the other counts workers.', '一行数棉花包数，另一行数工人。')],
      answer: 3,
      explain: t('The cotton scale counts bales. The factory scale counts workers. Compare changes within each record before describing the two trends.',
        '棉花收成用包数表示，工厂用工用人数表示。先在各自的记录里比较前后变化，再描述两种走势。')
    },
    {
      q: t('Why would subtracting the 1939 and 1940 counts give a misleading picture of job growth?',
        '为什么不能用 1939 年和 1940 年的统计人数之差来判断就业增长？'),
      options: [t('The people counted and the time windows differ.', '统计纳入的人群和时间段不同。'),
        t('Both counts describe one afternoon.', '两份数据都只记录了一个下午。'),
        t('The 1940 record measures bales.', '1940 年那份记录统计的是棉花包数。'),
        t('Both totals come from the same survey.', '两个总数来自同一次调查。')],
      answer: 0,
      explain: t('Factory returns give a yearly average of wage earners. Household returns count employed people in a reference week.',
        '企业填报的数据反映领薪工人的全年平均人数。住户普查统计的是指定一周内的就业人数。')
    },
    {
      q: t('Which detail does the archival photograph help establish?', '这张老照片可以帮助我们了解哪项细节？'),
      options: [t('Georgia’s total cotton harvest in 1941', '1941 年佐治亚州的棉花总收成'),
        t('How workers hoed rows of cotton on one farm', '一处农场的工人怎样在棉垄间锄草'),
        t('The average factory wage in Greene County', '格林县工厂的平均工资'),
        t('How many people moved from farms to factories', '有多少人从农田转到工厂')],
      answer: 1,
      explain: t('The photograph records a particular field and moment. The state tables add evidence at a wider scale.',
        '照片记录的是一片棉田和当时的情景。全州统计表提供了范围更广的证据。')
    },
    {
      q: t('The slider lands on a blank year. What does that gap mean?', '滑块停在没有竖条的年份。这个空白表示什么？'),
      options: [t('No one in Georgia worked that year.', '那一年佐治亚州没有人工作。'),
        t('The crop and factory counts were equal.', '棉花包数和工厂人数相等。'),
        t('This exhibit has no value for that year in the selected series.', '展览收录的这组数据里，没有那一年的数字。'),
        t('The total fell to zero and then rose.', '总数先降到零，后来又上升。')],
      answer: 2,
      explain: t('Missing entries leave gaps. Other records would be needed to say what happened that year.',
        '缺少数据就留空。要了解那一年发生了什么，还得找别的记录。')
    },
    {
      q: t('What put pressure on Georgia’s cotton farms before the 1929 crash?', '1929 年经济危机爆发前，什么已经给佐治亚州棉农带来了压力？'),
      options: [t('A population census', '一次人口普查'), t('The photograph of Greene County', '格林县的那张照片'),
        t('A rise in cotton prices', '棉花价格上涨'), t('Boll weevil damage and drought', '棉铃象甲危害和干旱')],
      answer: 3,
      explain: t('Boll weevils damaged cotton bolls, and drought made growing harder. Falling cotton prices also squeezed income.',
        '棉铃象甲危害棉铃，干旱让棉花更难长好。棉价下跌也让棉农少挣了钱。')
    }
  ];

  Lab.ready(() => {
    const $ = id => document.getElementById(id);
    const L = Lab.L;
    const names = Object.keys(records);
    const leaves = [...document.querySelectorAll('[data-record]')];
    const staticText = [...document.querySelectorAll('main [data-zh], main [data-zh-html], #yearLegend, .photo-card figcaption')];
    const timeline = $('archiveYear');
    const desk = $('archiveDesk');
    const replay = $('replayDesk');
    const zoom = $('photoZoom');
    const pins = [$('pinLeft'), $('pinRight')];
    const selectRecords = pins.map(pin => pin.querySelector('select'));
    const state = { year: 1929, record: 'crop', scan: false, pinned: ['crop', 'mill'] };
    const tour = [[1929, 'crop'], [1934, 'crop'], [1939, 'mill'], [1940, 'labor'], [1941, 'crop']];
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let tourTimer = 0;
    let firstView;
    let displayedSource;
    const number = value => value.toLocaleString(Lab.lang === 'zh' ? 'zh-CN' : 'en-US');
    const valueText = (value, record) => number(value) + ' ' + L(record.unit);
    const yearText = year => Lab.lang === 'zh' ? `${year} 年` : String(year);
    const pairText = (year, value, record) => `${yearText(year)} · ${valueText(value, record)}`;
    const compact = value => {
      if (Lab.lang === 'zh') return `${(value / 10000).toFixed(1)} 万`;
      return value >= 1000000 ? `${(value / 1000000).toFixed(2)}M` : `${(value / 1000).toFixed(0)}k`;
    };
    const setText = (element, text) => {
      element.textContent = typeof text === 'string' ? text : L(text);
      return element;
    };
    const element = (tag, text, className) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text) setText(node, text);
      return node;
    };
    const pressed = (button, selected) => button.setAttribute('aria-pressed', String(selected));

    const stopButtons = stops.map(([year, kind, symbol]) => {
      const button = element('button', '', 'year-stop');
      button.type = 'button';
      const mark = element('span', symbol, 'year-icon');
      mark.setAttribute('aria-hidden', 'true');
      const label = element('span', String(year));
      label.setAttribute('data-noread', '');
      button.append(mark, label);
      button.addEventListener('click', () => chooseYear(year));
      $('yearStops').append(button);
      return { year, kind, button };
    });
    const tracks = names.map(name => {
      const record = records[name];
      const button = element('button', '', `track-open ${name}`);
      button.type = 'button';
      button.setAttribute('aria-controls', 'sourcePanel');
      const heading = element('span', '', 'track-head');
      const title = element('strong', record.name, 'pline');
      const axis = element('small', record.axis, 'pline');
      heading.append(title, axis);
      const strip = element('span', '', 'track-bar-strip');
      strip.setAttribute('aria-hidden', 'true');
      const marker = element('span', '', 'track-marker');
      strip.append(marker);
      const bars = record.entries.map(([year, value]) => {
        const bar = element('span', '', 'track-bar');
        bar.style.gridColumn = String(year - 1928);
        bar.style.setProperty('--height', `${value / record.max * 100}%`);
        strip.append(bar);
        return { year, bar };
      });
      button.append(heading, strip);
      button.addEventListener('click', () => openRecord(name));
      $('dataTracks').append(button);
      return { name, button, marker, bars, title, axis };
    });

    function chooseYear(year) {
      stopTour();
      state.year = year;
      renderDesk();
    }

    function openRecord(name) {
      stopTour();
      state.record = name;
      renderDesk();
    }

    function stopTour() {
      firstView?.disconnect();
      clearTimeout(tourTimer);
      tourTimer = 0;
      desk.classList.remove('playing');
      $('yearMessage').setAttribute('aria-live', 'polite');
      setText(replay, words.play);
    }

    function playTour() {
      firstView?.disconnect();
      desk.classList.add('playing');
      $('yearMessage').setAttribute('aria-live', 'off');
      setText(replay, words.pause);
      let step = 0;
      const show = () => {
        [state.year, state.record] = tour[step++];
        renderDesk();
        tourTimer = setTimeout(step < tour.length ? show : stopTour, 1800);
      };
      show();
    }

    function describeYear(record) {
      if (state.year === 1941) return words.photoDate;
      if (state.year === 1935) return words.farmDate;
      if (!record.entries.some(([year]) => year === state.year)) return words.gap;
      return state.scan ? words.scanHit : words.hit;
    }

    function renderDesk() {
      const { year, record: name } = state;
      timeline.value = year;
      timeline.setAttribute('aria-valuetext', yearText(year));
      $('deskYearOut').textContent = yearText(year);
      for (const stop of stopButtons) {
        pressed(stop.button, stop.year === year);
        stop.button.setAttribute('aria-label', `${yearText(stop.year)} · ${L(words[stop.kind])}`);
      }
      for (const leaf of leaves) {
        const id = leaf.dataset.record;
        const record = records[id];
        const entry = record.entries.find(([date]) => date === year);
        pressed(leaf, id === name);
        leaf.querySelector('[data-leaf-value]').textContent = entry ? compact(entry[1]) : '—';
        leaf.style.setProperty('--level', entry ? entry[1] / record.max : 0);
        leaf.setAttribute('aria-label', `${leaf.querySelector('.leaf-title').textContent} · ${entry ? pairText(...entry, record) : L(words.emptyYear)}`);
      }
      for (const track of tracks) {
        const record = records[track.name];
        pressed(track.button, track.name === name);
        setText(track.title, record.name);
        setText(track.axis, record.axis);
        track.marker.style.setProperty('--year-x', `${(year - 1929 + .5) / 13 * 100}%`);
        track.bars.forEach(({ year: date, bar }) => bar.toggleAttribute('data-current', date === year));
      }
      renderSource();
    }

    function renderSource() {
      const record = records[state.record];
      setText($('sourceLabel'), record.source);
      setText($('sourceTitle'), record.name);
      setText($('sourceNote'), record.note);
      pressed($('tableView'), !state.scan);
      pressed($('scanView'), state.scan);
      $('openPdf').href = record.pdf;
      setText($('openPdf'), words.original);
      $('photoJump').hidden = state.year !== 1941;
      const message = L(describeYear(record));
      if ($('yearMessage').textContent !== message) setText($('yearMessage'), message);
      const sourceKey = `${state.record}/${state.scan}/${Lab.lang}`;
      if (sourceKey !== displayedSource) {
        displayedSource = sourceKey;
        $('recordView').replaceChildren(state.scan ? scanView(record) : tableView(record));
      }
      for (const row of $('recordView').querySelectorAll('[data-year]')) {
        row.toggleAttribute('data-current', Number(row.dataset.year) === state.year);
      }
    }

    function scanView(record) {
      const figure = element('figure', '', 'scan-figure');
      const link = element('a');
      link.href = asset + record.scan;
      link.target = '_blank';
      link.rel = 'noopener';
      link.className = 'scan-link';
      const image = element('img');
      image.src = asset + record.scan;
      [image.width, image.height] = record.size;
      image.alt = '';
      link.append(image, element('span', words.enlarge, 'pline scan-enlarge'));
      figure.append(link, element('figcaption', record.scanNote));
      return figure;
    }

    function tableView(record) {
      const table = element('table', '', 'transcript');
      table.setAttribute('aria-labelledby', 'sourceTitle');
      const head = table.createTHead().insertRow();
      for (const header of [words.date, record.unitTitle]) {
        const th = element('th', header);
        th.scope = 'col';
        head.append(th);
      }
      const body = table.createTBody();
      for (const [year, value] of record.entries) {
        const row = body.insertRow();
        row.dataset.year = year;
        row.setAttribute('data-noread', '');
        row.insertCell().textContent = yearText(year);
        row.insertCell().textContent = number(value);
      }
      return table;
    }

    function hearYear() {
      stopTour();
      const recordsThisYear = names.flatMap(name => {
        const record = records[name];
        const entry = record.entries.find(([year]) => year === state.year);
        return entry ? [`${L(record.name)}. ${valueText(entry[1], record)}`] : [];
      });
      const text = [yearText(state.year), ...recordsThisYear];
      if (!recordsThisYear.length) text.push(L(describeYear(records[state.record])));
      $('voiceStatus').hidden = true;
      Lab.speak(text.join(Lab.lang === 'zh' ? '。' : '. '), { onend: ok => {
        $('voiceStatus').hidden = ok !== false;
        if (ok === false) setText($('voiceStatus'), words.voiceUnavailable);
      } });
    }

    function renderLens() {
      const factor = Number(zoom.value) / 100;
      const value = `${factor.toLocaleString(Lab.lang, { maximumFractionDigits: 2 })}×`;
      $('photoWindow').style.setProperty('--zoom', factor);
      $('photoZoomOut').textContent = value;
      zoom.setAttribute('aria-valuetext', value);
      $('fieldPhoto').alt = L(words.photoAlt);
    }

    function renderPins() {
      state.pinned.forEach((name, slot) => {
        const record = records[name];
        const slip = pins[slot];
        slip.className = `pin-slip ${name}`;
        selectRecords[slot].value = name;
        slip.querySelector('.pin-values').replaceChildren(...record.entries.map(entry => element('span', pairText(...entry, record))));
      });
      const note = captions[[...state.pinned].sort().join('+')];
      if ($('claimText').textContent !== L(note[0])) {
        setText($('claimText'), note[0]);
        setText($('claimLimit'), note[1]);
      }
    }

    timeline.addEventListener('input', () => chooseYear(Number(timeline.value)));
    leaves.forEach(button => button.addEventListener('click', () => openRecord(button.dataset.record)));
    $('hearYear').addEventListener('click', hearYear);
    $('tableView').addEventListener('click', () => { stopTour(); state.scan = false; renderSource(); });
    $('scanView').addEventListener('click', () => { stopTour(); state.scan = true; renderSource(); });
    replay.addEventListener('click', () => tourTimer ? stopTour() : playTour());
    $('desk').addEventListener('focusin', event => { if (event.target !== replay) stopTour(); });
    $('desk').addEventListener('pointerdown', event => { if (!event.target.closest('#replayDesk')) stopTour(); });
    reduceMotion.addEventListener('change', event => { if (event.matches) stopTour(); });
    zoom.addEventListener('input', renderLens);
    selectRecords.forEach((select, slot) => select.addEventListener('change', () => {
      const other = 1 - slot;
      if (state.pinned[other] === select.value) state.pinned[other] = state.pinned[slot];
      state.pinned[slot] = select.value;
      renderPins();
    }));

    function translate() {
      renderDesk();
      renderLens();
      selectRecords.forEach(select => {
        select.replaceChildren(...names.map(name => new Option(L(records[name].name), name)));
      });
      renderPins();
      setText(replay, tourTimer ? words.pause : words.play);
      if (!$('voiceStatus').hidden) setText($('voiceStatus'), words.voiceUnavailable);
      $('relatedLessons').setAttribute('aria-label', L(words.related));
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', words.voiceSettings]]) {
        const button = document.querySelector(selector);
        if (button) {
          button.title = L(label);
          button.setAttribute('aria-label', L(label));
        }
      }
      document.title = `${document.querySelector('h1').textContent} · ${L(Lab.UI.home)}`;
    }
    Lab.onLang(translate);
    if (!reduceMotion.matches && 'IntersectionObserver' in window) {
      firstView = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) playTour(); });
      firstView.observe(desk.querySelector('.record-fan'));
    }

    const quiz = $('recordsQuiz');
    Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
    const feedback = quiz.querySelector('.feedback');
    const explain = quiz.querySelector('.explain');
    const prompt = quiz.querySelector('.qtext');
    const next = quiz.querySelector('.qnext');
    prompt.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    feedback.classList.add('pline');
    next.classList.add('pline');
    explain.id = 'quizExplanation';
    next.setAttribute('aria-describedby', explain.id);
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt') && event.detail === 0 && next.style.display !== 'none') next.focus();
      if (event.target.closest('.qnext')) prompt.focus();
    });
    const speechText = value => value.replace(/^[✅❌🎉]\s*/u, '').trim();
    const dynamicWords = [
      ...Object.values(words),
      ...Object.values(captions).flat(),
      ...names.flatMap(name => {
        const { name: title, source, note, unit, unitTitle, axis, scanNote } = records[name];
        return [title, source, note, unit, unitTitle, axis, scanNote];
      })
    ];
    const clip = value => [value, Lab.lang];
    function readClips(node) {
      const units = Lab.readUnits(node);
      if (units) return units.parts.map(part => [part, units.lang]);
      const copy = node.cloneNode(true);
      copy.querySelectorAll('rt,rp,[aria-hidden="true"],[data-noread]').forEach(child => child.remove());
      return [clip(copy.textContent.trim().replace(/\s+/g, ' '))];
    }
    Lab.readAll(() => [
      ...dynamicWords.flatMap(value => readClips(element('span', value))),
      ...staticText.flatMap(readClips),
      ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(word => clip(speechText(L(word)))),
      ...Array.from({ length: questions.length }, (_, i) => clip(Lab.fmt(Lab.UI.q, { n: i + 1, t: questions.length }))),
      ...Array.from({ length: questions.length + 1 }, (_, s) => clip(speechText(Lab.fmt(Lab.UI.done, { s, t: questions.length }))))
    ]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(questions.flatMap(({ q, options, answer, explain }) => ['en', 'zh'].flatMap(lang =>
        [q[lang], ...options.map(option => option[lang]), explain[lang],
          speechText(Lab.UI.wrong[lang] + options[answer][lang])].map(value => [value, lang])
      )));
    }
  });
})();
