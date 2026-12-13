(() => {
  'use strict';
  const t = (en, zh) => ({ en, zh });
  const byId = id => document.getElementById(id);
  const buttons = (id, attr) => Array.from(byId(id).querySelectorAll(`[data-${attr}]`));
  const show = (id, copy) => { byId(id).textContent = Lab.L(copy); };
  const press = (el, value) => el.setAttribute('aria-pressed', String(value));
  const sources = {
    cloth: 'https://www.metmuseum.org/art/collection/search/85576',
    door: 'https://commons.wikimedia.org/wiki/File:Lamu_door.jpg',
    language: 'https://zenodo.org/records/10663785',
    lamu: 'https://whc.unesco.org/en/list/1055/',
    festival: 'https://nmk.go.ke/lamu-museum/',
    history: 'https://whc.unesco.org/uploads/nominations/1055.pdf#page=134',
    survey: 'https://www.afrobarometer.org/survey-resource/ghana-round-9-data-2023/',
    census: 'https://microdata.statsghana.gov.gh/index.php/catalog/110/data-dictionary/F16?file_name=defactopopn_10%25_20221011d',
    kenya: 'https://international.ipums.org/international-action/source_documents/enum_instruct_ke2019a_tag.xml'
  };

  const lensCopy = {
    start: t('Zoom in to follow a seam in the cloth and the patterns above the doorway.', '放大两件展品，看看布条在哪里缝合，门楣上的花纹如何排列。'),
    close: t('The close-up shows the same cloth. Look for stripes ending at a seam and repeating curves above the door.', '特写拍的是同一块布。找找条纹在哪里遇到接缝，再看看门楣上反复出现的曲线。'),
    cloth: t('Follow the narrow strips. Their long edges meet at the seams.', '顺着窄布条看。两条长边相接的地方就是接缝。'),
    door: t('Look above the opening. Leaves and curves fill the carved arch.', '看门洞上方。拱形门楣上刻满了叶片和弯曲的纹样。')
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const zoom = byId('objectZoom');
  const detail = byId('clothDetail');
  const overview = byId('clothOverview');
  const door = byId('doorPhoto');
  const hotspots = buttons('objectRoom', 'macro');
  let zoomFrame = null;
  let macro = null;
  let previousLensNote = '';

  function setLens(value) {
    const reveal = Math.max(0, Math.min(1, (value - 5) / 24));
    overview.style.opacity = 1 - reveal;
    detail.style.opacity = reveal;
    overview.setAttribute('aria-hidden', String(reveal >= .5));
    detail.setAttribute('aria-hidden', String(reveal < .5));
    detail.style.transform = `scale(${1 + Math.max(0, value - 30) / 115})`;
    door.style.transform = `scale(${1 + value / 78})`;
  }

  function showLens() {
    const value = Number(zoom.value);
    zoom.setAttribute('aria-valuetext', Lab.L(t(`${value} percent detail`, `细节程度百分之${value}`)));
    byId('zoomValue').textContent = `${value}%`;
    const note = Lab.L(lensCopy[macro || (value < 29 ? 'start' : 'close')]);
    if (note !== previousLensNote) {
      byId('lensNote').textContent = note;
      previousLensNote = note;
    }
  }

  function stopZoom() {
    if (zoomFrame !== null) cancelAnimationFrame(zoomFrame);
    zoomFrame = null;
  }

  function glideZoom(target, duration) {
    stopZoom();
    const from = Number(zoom.value);
    if (motion.matches || from === target) {
      zoom.value = target;
      setLens(target);
      showLens();
      return;
    }
    const start = performance.now();
    const draw = now => {
      const progress = Math.min(1, (now - start) / duration);
      const value = from + (target - from) * (progress * progress * (3 - 2 * progress));
      setLens(value);
      const sliderStep = Math.round(value);
      if (sliderStep !== Number(zoom.value)) {
        zoom.value = sliderStep;
        showLens();
      }
      zoomFrame = progress < 1 ? requestAnimationFrame(draw) : null;
    };
    zoomFrame = requestAnimationFrame(draw);
  }

  zoom.addEventListener('input', () => {
    stopZoom();
    macro = null;
    hotspots.forEach(button => press(button, false));
    setLens(Number(zoom.value));
    showLens();
  });
  function stopLens() {
    stopZoom();
    setLens(Number(zoom.value));
  }
  zoom.addEventListener('pointerdown', stopLens);
  zoom.addEventListener('focus', stopLens);
  hotspots.forEach(button => button.addEventListener('click', () => {
    const choice = button.dataset.macro;
    macro = macro === choice ? null : choice;
    hotspots.forEach(control => press(control, control.dataset.macro === macro));
    showLens();
    glideZoom(macro === 'cloth' ? 62 : macro === 'door' ? 96 : 0, 490);
  }));
  motion.addEventListener('change', stopLens);

  const stripCount = byId('stripCount');
  const stripDiagram = byId('stripDiagram');
  const strips = [...stripDiagram.querySelectorAll('.fabric-strip')];
  function seamCount(count) {
    if (count === 1) return t('1 strip · 0 seams', '1 条布 · 0 道接缝');
    return t(`${count} strips · ${count - 1} ${count === 2 ? 'seam' : 'seams'}`, `${count} 条布 · ${count - 1} 道接缝`);
  }
  function renderStrips() {
    const count = Number(stripCount.value);
    stripDiagram.classList.remove('strips-arrive');
    strips.forEach((strip, i) => strip.toggleAttribute('data-joined', i < count));
    stripDiagram.querySelector('.seam-line').hidden = count < 2;
    stripCount.setAttribute('aria-valuetext', Lab.L(seamCount(count)));
    byId('stripValue').textContent = count;
    show('stripCaption', seamCount(count));
  }
  stripCount.addEventListener('input', () => {
    introObserver?.disconnect();
    renderStrips();
  });
  const introObserver = 'IntersectionObserver' in window && !motion.matches && !Lab.collectAll
    ? new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      stripDiagram.classList.add('strips-arrive');
      observer.disconnect();
    }, { threshold: .35 }) : null;
  introObserver?.observe(stripDiagram);
  stripCount.addEventListener('pointerdown', () => stripDiagram.classList.remove('strips-arrive'));
  stripCount.addEventListener('focus', () => stripDiagram.classList.remove('strips-arrive'));

  const lenses = {
    community: t('Community', '族群与社区'),
    language: t('Language', '语言'),
    religion: t('Religion', '宗教')
  };
  const mapCopy = {
    overview: t('Kumasi is inland in West Africa. Lamu is on an island off Kenya’s coast in East Africa.', '库马西位于西非加纳内陆。拉穆位于东非肯尼亚近海的岛上。'),
    west: t('Kumasi, Ghana. The museum lists this inland West African city as the cloth’s place of origin.', '加纳库马西。博物馆把这座西非内陆城市列为这块布的产地。'),
    east: t('Lamu, Kenya. This island town sits off East Africa’s Indian Ocean coast.', '肯尼亚拉穆。小城位于东非印度洋沿岸的一座岛上。'),
    ghana: t('Ghana. The census is national. The interviews involve a sample of people from across Ghana.', '加纳的人口普查覆盖全国。访谈则抽取了加纳各地的一部分居民。'),
    country: t('Ghana', '加纳'),
    westLabel: t('Kumasi, Ghana', '加纳 · 库马西'),
    eastLabel: t('Lamu, Kenya', '肯尼亚 · 拉穆')
  };
  const cards = {
    cloth: {
      mark: '▤', place: 'west', label: t('Kente cloth', '肯特布'), source: sources.cloth,
      title: t('Kente · A cloth with many seams', '肯特布：窄布条缝成的披布'),
      fact: t('The Met credits an Asante-Akan artist. It lists Kumasi for this 19th-century cloth made from narrow woven strips.', '大都会艺术博物馆把这件十九世纪的织品归于阿散蒂工匠，产地列为库马西。窄布条缝在一起，拼成了这块布。'),
      limit: t('The record identifies the maker’s cultural group. The pattern alone leaves the wearer’s religion and languages unknown.', '馆藏记录说明了工匠的族群。仅凭花纹，无法判断穿戴者信仰什么宗教、说什么语言。'),
      views: {
        community: t('The museum label connects this object to an Asante weaving tradition in Ghana.', '博物馆的展签把这件织品和加纳阿散蒂人的织造传统联系起来。'),
        language: t('A written or spoken source could tell us what the makers called their patterns.', '文字记录或口述资料可以告诉我们工匠怎样称呼这些花纹。'),
        religion: t('To connect a cloth to a specific religious event, look for a record of when it was worn.', '要把织品和某场宗教活动联系起来，可以去找记录它何时被穿戴的资料。')
      }
    },
    door: {
      mark: '▥', place: 'east', label: t('Carved doorway', '雕花门'), source: sources.door,
      title: t('Doorway · Carved frame and lintel', '雕花门：门框和门楣上的雕花'),
      fact: t('The photo shows a carved frame around an opening in Lamu. UNESCO describes carved wooden doors in Swahili houses there.', '照片拍下了拉穆一处雕花门框。联合国教科文组织的记录也提到，当地斯瓦希里民居常有木雕门。'),
      limit: t('One doorway gives a close view of a building detail. Identifying its carver would take another record.', '一张照片能让我们看清一处建筑细节。要知道是谁雕刻的，还得查别的资料。'),
      views: {
        community: t('The photo and building record together connect carved doorways to a local craft tradition.', '照片与建筑记录相互印证，说明雕花门是当地的一种工艺传统。'),
        language: t('A specialist can read an inscription if it is clear. Carved curves alone do not identify a language.', '如果题字清楚，可以请专家辨读。只看到弯曲的纹样，还辨认不出语言。'),
        religion: t('Look for a dated account of a religious event or a record explaining how this building was used.', '还可以找一份有日期的活动记录，或一份说明这座建筑用途的资料。')
      }
    },
    census: {
      mark: '▦', place: 'ghana', label: t('Census form', '人口普查表'), source: sources.census,
      title: t('Census · Two separate fields', '人口普查：分开记录的两个项目'),
      fact: t('Ghana’s 2021 census recorded ethnic group and religious affiliation in separate fields.', '加纳 2021 年人口普查分别登记族群和宗教归属。'),
      limit: t('The form shows which questions were asked. Paired responses are needed to count affiliations within an ethnic group.', '表格只说明问了哪些问题。要统计同一族群中的宗教归属，还得把两项回答逐条配对。'),
      views: {
        community: t('The ethnicity field tracks ethnic identity. Akan is one of its broad categories.', '族群栏记录族群身份，“阿肯”是其中一个大类。'),
        language: t('These fields describe group and religion. Language use requires a question about what people speak.', '这两栏记录族群和宗教。要了解语言使用情况，需要另外询问人们说什么语言。'),
        religion: t('The religion field records affiliation. A separate study could document how a festival is observed.', '宗教栏记录宗教归属。要了解节庆怎样举行，可以另查相关的调查或记录。')
      }
    },
    speech: {
      mark: '≈', place: 'east', label: t('Kiswahili', '斯瓦希里语'), source: sources.language,
      title: t('Kiswahili spread through contact along the coast', '斯瓦希里语：在沿海交流中传播的语言'),
      fact: t('Kiswahili is spoken across East Africa. It belongs to the Bantu family, a group of related languages. In Lamu, a local form is called Kiamu.', '东非多地使用斯瓦希里语。它属于班图语族，也就是一组有共同来源的语言。拉穆的地方话叫基阿穆话。'),
      limit: t('Many people speak Kiswahili. Hearing someone use it gives too little information to tell their ethnic group or religion.', '许多人都说斯瓦希里语。单凭一个人说斯瓦希里语，无法判断其族群或宗教。'),
      views: {
        community: t('Swahili can name a coastal culture. Speakers of Kiswahili also belong to many other communities.', '“斯瓦希里”也指一种沿海文化。斯瓦希里语的使用者还来自许多其他族群。'),
        language: t('Long contact through trade brought words from languages such as Arabic into Kiswahili.', '长期的贸易往来让阿拉伯语等语言的一些词汇进入了斯瓦希里语。'),
        religion: t('Using the same language makes it possible to talk across religious traditions.', '使用共同的语言，有助于不同宗教传统中的人相互交流。')
      }
    },
    interviews: {
      mark: '▧', place: 'ghana', label: t('Survey answers', '访谈回答'), source: sources.survey,
      title: t('Interviews · Religious affiliations among Akan respondents', '访谈：阿肯受访者的宗教归属'),
      fact: t('In a 2022 survey in Ghana, Akan respondents reported Christianity, Islam, traditional religions and no religion.', '加纳 2022 年的一份调查中，认同阿肯身份的受访者报告了基督教、伊斯兰教、传统宗教和无宗教信仰等回答。'),
      limit: t('These are survey responses from across Ghana. They do not give the religious profile of Kumasi or the Asante alone.', '这些回答来自加纳各地。它们不能单独说明库马西居民或阿散蒂人的宗教构成。'),
      views: {
        community: t('Akan is the broad identity people reported in these interviews. Asante is a more specific identity within it.', '“阿肯”是这些受访者报告的较大族群类别，阿散蒂人是阿肯人的一支。'),
        language: t('These two survey questions ask about ethnic identity and religion. Neither asks about language.', '这里用到的两道调查题分别问族群和宗教，没有询问语言。'),
        religion: t('The same ethnic label sits beside several different religious affiliations in the responses.', '访谈记录中，同一个族群名称旁边可以出现多种宗教归属。')
      }
    },
    maulidi: {
      mark: '◈', place: 'east', label: t('Maulidi festival', '圣纪节'), source: sources.festival,
      title: t('Maulidi · A Muslim festival in Lamu', '圣纪节：拉穆的穆斯林节庆'),
      fact: t('Lamu Museum describes Maulidi, a Muslim festival commemorating the birth of the Prophet Muhammad.', '拉穆博物馆介绍了圣纪节。参加节庆的人纪念先知穆罕默德诞辰。'),
      limit: t('A named festival documents a practice in Lamu. Its description cannot tell us every resident’s affiliation.', '有名字的节庆可以证明拉穆有这项宗教活动，但活动记录不能说明每位居民的宗教归属。'),
      views: {
        community: t('The museum documents a festival observed by a Muslim community in Lamu.', '博物馆记载了拉穆的穆斯林群体举行的节庆。'),
        language: t('A study of the festival’s poetry or speeches could tell us which languages were used.', '研究节庆中的诗歌或演讲，就能知道活动中使用了哪些语言。'),
        religion: t('The record names the event and links it to a Muslim community. That is stronger evidence than a decorative detail.', '记录写出了节庆名称，还说明了它与穆斯林群体的联系。这比单看装饰纹样更能说明宗教活动。')
      }
    }
  };

  const tray = byId('clueTray');
  const columns = byId('clueColumns');
  const westPin = byId('westPin');
  const eastPin = byId('eastPin');
  const atlasArt = byId('atlasArt');
  const points = { west: [28.55, 42.21], east: [76.34, 53.90], ghana: [29.3, 39.4] };
  const placements = new Map();
  const trayControls = {};
  const columnControls = {};
  const clear = byId('clearPins');
  const unpin = byId('unpin');
  const atlasReset = byId('atlasReset');
  let selected = 'cloth';
  let place = 'overview';

  function renderMap() {
    const isOverview = place === 'overview';
    const scale = isOverview ? 1 : place === 'ghana' ? 2.15 : 2.65;
    const point = isOverview ? [50, 50] : points[place];
    const pan = point.map(axis => 50 - axis * scale);
    byId('atlasWindow').toggleAttribute('data-zoomed', !isOverview);
    atlasArt.style.transform = `translate(${pan[0]}%, ${pan[1]}%) scale(${scale})`;
    [westPin, eastPin].forEach(pin => {
      const location = pin.dataset.place;
      const [x, y] = points[location].map((axis, i) => axis * scale + pan[i]);
      pin.style.left = `${x}%`;
      pin.style.top = `${y}%`;
      pin.hidden = !isOverview && place !== location;
      press(pin, place === location);
    });
    byId('ghanaMarker').hidden = place !== 'ghana';
    press(atlasReset, isOverview);
    show('ghanaMarker', mapCopy.country);
    show('atlasCaption', mapCopy[place]);
  }

  function countPins(count) {
    return count === Object.keys(cards).length
      ? t('★ All six clues are on the board.', '★ 六张线索卡都已贴到展板上。')
      : t(`${count} of 6 clues pinned`, `已贴 ${count} 张，共 6 张`);
  }

  function pinLabel(card, lens) {
    return t(`${card.label.en} · ${lens.en}`, `${card.label.zh} · ${lens.zh}`);
  }

  function renderClue() {
    const card = cards[selected];
    const lens = placements.get(selected);
    Object.keys(cards).forEach(id => {
      const control = trayControls[id];
      press(control.button, id === selected);
      control.button.toggleAttribute('data-pinned', placements.has(id));
      control.label.textContent = Lab.L(cards[id].label);
      const pinnedTo = placements.get(id);
      control.button.setAttribute('aria-label', Lab.L(pinnedTo ? pinLabel(cards[id], lenses[pinnedTo]) : cards[id].label));
    });
    Object.keys(lenses).forEach(id => {
      const column = columnControls[id];
      column.button.textContent = Lab.L(lenses[id]);
      press(column.button, id === lens);
      column.stack.querySelectorAll('button').forEach(chip => {
        chip.textContent = Lab.L(cards[chip.dataset.clue].label);
        press(chip, chip.dataset.clue === selected);
      });
    });
    show('clueTitle', card.title);
    show('cluePlace', mapCopy[{west: 'westLabel', east: 'eastLabel', ghana: 'country'}[card.place]]);
    show('clueFact', card.fact);
    show('clueLimit', card.limit);
    byId('clueLens').hidden = !lens;
    show('clueLens', lens ? card.views[lens] : null);
    byId('clueSource').href = card.source;
    unpin.disabled = !lens;
    clear.disabled = !placements.size;
    show('pinStatus', countPins(placements.size));
    renderMap();
  }

  function selectClue(id) {
    selected = id;
    place = cards[id].place;
    renderClue();
  }

  function enableDrag(button, id) {
    button.draggable = true;
    button.addEventListener('dragstart', event => {
      event.dataTransfer.setData('application/x-cultural-clue', id);
      event.dataTransfer.effectAllowed = 'move';
      selectClue(id);
    });
  }

  function renderPins() {
    Object.values(columnControls).forEach(({ stack }) => stack.replaceChildren());
    placements.forEach((lens, id) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'pin-chip';
      chip.dataset.clue = id;
      chip.addEventListener('click', () => selectClue(id));
      enableDrag(chip, id);
      columnControls[lens].stack.append(chip);
    });
    renderClue();
  }

  function pinClue(id, lens) {
    placements.set(id, lens);
    selected = id;
    place = cards[id].place;
    renderPins();
  }

  Object.entries(cards).forEach(([id, card]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'clue-card';
    button.dataset.clue = id;
    button.setAttribute('aria-controls', 'clueRead atlasWindow');
    button.innerHTML = `<span class="mark" aria-hidden="true">${card.mark}</span><span class="clue-name"></span><span class="keep" aria-hidden="true">✓</span>`;
    button.addEventListener('click', () => selectClue(id));
    enableDrag(button, id);
    tray.append(button);
    trayControls[id] = { button, label: button.querySelector('.clue-name') };
  });

  Object.keys(lenses).forEach(lens => {
    const column = document.createElement('div');
    column.className = 'clue-column';
    column.dataset.lens = lens;
    column.innerHTML = '<button type="button"></button><div class="column-stack"></div>';
    const button = column.querySelector('button');
    button.addEventListener('click', () => pinClue(selected, lens));
    column.addEventListener('dragover', event => {
      if (!event.dataTransfer.types.includes('application/x-cultural-clue')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      column.setAttribute('data-over', '');
    });
    column.addEventListener('dragleave', event => {
      if (!column.contains(event.relatedTarget)) column.removeAttribute('data-over');
    });
    column.addEventListener('drop', event => {
      event.preventDefault();
      column.removeAttribute('data-over');
      const id = event.dataTransfer.getData('application/x-cultural-clue');
      if (Object.hasOwn(cards, id)) pinClue(id, lens);
    });
    columns.append(column);
    columnControls[lens] = { button, stack: column.querySelector('.column-stack') };
  });
  document.addEventListener('dragend', () => {
    columns.querySelectorAll('[data-over]').forEach(column => column.removeAttribute('data-over'));
  });
  [westPin, eastPin].forEach(pin => pin.addEventListener('click', () => {
    if (place === pin.dataset.place) {
      place = 'overview';
      renderMap();
    } else {
      selectClue(pin === westPin ? 'cloth' : 'door');
    }
  }));
  atlasReset.addEventListener('click', () => {
    place = 'overview';
    renderMap();
  });
  clear.addEventListener('click', () => {
    placements.clear();
    renderPins();
    trayControls[selected].button.focus({ preventScroll: true });
  });
  unpin.addEventListener('click', () => {
    placements.delete(selected);
    renderPins();
    trayControls[selected].button.focus({ preventScroll: true });
  });

  const affiliations = [
    t('Christianity', '基督教'), t('Islam', '伊斯兰教'), t('Traditional religions', '传统宗教'),
    t('No religion', '无宗教信仰'), t('Other or unstated', '其他或未说明')
  ];
  // Ghana Round 9, unweighted. Akan is Q84A=260. Grouped Q95 codes are listed in the handoff.
  const samples = { akan: [1095, 36, 4, 32, 26], all: [1834, 377, 50, 56, 52] };
  const surveyControls = buttons('surveyFilters', 'survey');
  const surveyChart = byId('surveyChart');
  let sample = 'akan';
  affiliations.forEach(() => {
    const row = document.createElement('div');
    row.className = 'bar-row';
    row.innerHTML = '<dt></dt><dd class="count"></dd><dd class="bar-track" aria-hidden="true"><span></span></dd>';
    surveyChart.append(row);
  });
  const surveyRows = Array.from(surveyChart.children);
  function surveyCount(count, total) {
    const number = new Intl.NumberFormat('en').format(count);
    const share = (100 * count / total).toFixed(1);
    return t(`${number} people · ${share}%`, `${number} 人 · ${share}%`);
  }
  function sampleNote(key) {
    return key === 'akan'
      ? t('These 1,193 Akan records include 36 people who reported Islam. Divide 36 by 1,193 to get about 3%.', '在 1,193 名阿肯受访者中，36 人报告信仰伊斯兰教。36 除以 1,193，约等于 3%。')
      : t('The full set includes 2,369 records. The 1,193 Akan records are part of this larger sample.', '全部访谈共有 2,369 份记录。其中 1,193 份来自阿肯受访者。');
  }
  function renderSample() {
    const values = samples[sample];
    const total = values.reduce((sum, count) => sum + count, 0);
    surveyControls.forEach(button => press(button, button.dataset.survey === sample));
    surveyRows.forEach((row, i) => {
      row.querySelector('dt').textContent = Lab.L(affiliations[i]);
      const count = row.querySelector('.count');
      count.textContent = Lab.L(surveyCount(values[i], total));
      row.querySelector('.bar-track span').style.transform = `scaleX(${values[i] / total})`;
    });
    show('surveySummary', sampleNote(sample));
  }
  surveyControls.forEach(button => button.addEventListener('click', () => {
    sample = button.dataset.survey;
    renderSample();
  }));

  const forms = {
    ghana: {
      eth: t('P04 · Ethnic group', 'P04 · 族群'),
      ethMeaning: t('The form asks which ethnic group the person belongs to. Published categories include Akan and Ewe.', '普查询问个人所属的族群。公布的分类包括阿肯人、埃维人等。'),
      rel: t('P09 · Religious affiliation', 'P09 · 宗教归属'),
      relMeaning: t('The form records a religious affiliation or an answer such as “no religion.”', '普查记录宗教归属，也可以登记“无宗教信仰”等回答。'),
      source: sources.census
    },
    kenya: {
      eth: t('P16 · Ethnicity or nationality', 'P16 · 族群或国籍'),
      ethMeaning: t('The instructions normally record ethnicity for Kenyans and nationality for people from other countries.', '按普查说明，肯尼亚人通常登记族群，外国人通常登记国籍。'),
      rel: t('P17 · Religion', 'P17 · 宗教'),
      relMeaning: t('A separate field records affiliation. The instructions distinguish it from the name of a place of worship.', '宗教归属单独登记。说明中特别区分宗教归属与礼拜场所的名称。'),
      source: sources.kenya
    }
  };
  let form = 'ghana';
  const formControls = buttons('censusOptions', 'form');
  function renderForm() {
    const data = forms[form];
    formControls.forEach(button => press(button, button.dataset.form === form));
    show('ethField', data.eth);
    show('ethMeaning', data.ethMeaning);
    show('relField', data.rel);
    show('relMeaning', data.relMeaning);
    byId('censusSource').href = data.source;
  }
  formControls.forEach(button => button.addEventListener('click', () => {
    form = button.dataset.form;
    renderForm();
  }));

  const street = {
    building: {
      badge: t('Close-set walls', '相距很近的墙'),
      title: t('The wall · Local building methods', '看墙面：当地的建造技艺'),
      fact: t('Look at the close-set walls. The heritage record describes old houses built with coral stone and mangrove timber.', '留意巷子两边靠得很近的墙。遗产记录写到，当地的老房子采用珊瑚石和红树林木材建造。'),
      limit: t('The photo shows how close the walls are. The written description identifies the materials used in the old town.', '照片能让我们看出两面墙离得很近。老城用了哪些建材，则要查文字记录。'),
      source: sources.lamu
    },
    trade: {
      badge: t('Indian Ocean trade', '印度洋贸易'),
      title: t('Lamu’s Indian Ocean trade', '拉穆的印度洋贸易'),
      fact: t('Lamu grew as a trading port. Its heritage record traces connections to Arabia and India across the Indian Ocean.', '拉穆发展成为贸易港。遗产记录写到，它与印度洋彼岸的阿拉伯半岛和印度有往来。'),
      limit: t('UNESCO identifies influences from several places across the town. This lane alone cannot tell us where a style began.', '联合国教科文组织记录了多地风格对拉穆建筑的影响。只看这一条巷子，无法判断各个样式出自哪里。'),
      source: sources.lamu
    },
    festival: {
      badge: t('Maulidi · From a written record', '圣纪节 · 见文字记录'),
      title: t('Maulidi in Lamu’s written records', '文字记录中的拉穆圣纪节'),
      fact: t('The heritage record links Lamu’s Muslim gatherings to the scholar Habib Swaleh in the 1800s.', '遗产记录提到，十九世纪的学者哈比卜·斯瓦莱赫与拉穆的穆斯林宗教集会有关。'),
      limit: t('Lamu Museum describes Maulidi, a festival commemorating the birth of the Prophet Muhammad. The street photo shows an everyday scene.', '拉穆博物馆介绍了纪念先知穆罕默德诞辰的圣纪节。小巷照片拍到的是日常场景。'),
      source: sources.history
    }
  };
  const streetControls = buttons('streetLayers', 'layer');
  let layer = 'building';
  function renderStreet() {
    const view = street[layer];
    byId('streetWindow').dataset.view = layer;
    byId('seaLinks').hidden = layer !== 'trade';
    show('streetBadge', view.badge);
    streetControls.forEach(button => press(button, button.dataset.layer === layer));
    show('streetTitle', view.title);
    show('streetFact', view.fact);
    show('streetLimit', view.limit);
    byId('streetSource').href = view.source;
  }
  streetControls.forEach(button => button.addEventListener('click', () => {
    layer = button.dataset.layer;
    renderStreet();
  }));

  const questions = [
    {
      q: t('Which pair matches the two places on the map?', '哪一项把地图上的两座城镇和地区都配对正确了？'),
      options: [t('Kumasi in West Africa and Lamu in East Africa', '库马西在西非，拉穆在东非'), t('Kumasi in East Africa and Lamu in West Africa', '库马西在东非，拉穆在西非'), t('Both places are in Kenya', '两地都在肯尼亚'), t('Both places are in Ghana', '两地都在加纳')],
      answer: 0, explain: t('Kumasi is inland in Ghana. Lamu is on an island off the coast of Kenya.', '库马西位于加纳内陆。拉穆位于肯尼亚近海的岛上。')
    }, {
      q: t('What does the museum record say about the kente on display?', '博物馆记录告诉我们，这件肯特布有什么特点？'),
      options: [t('All Akan groups wore it the same way', '所有阿肯群体都用同一种方式穿戴它'), t('It was made from strips joined by sewing', '它由多条窄布缝合而成'), t('Its colors identify a religion', '可以凭颜色判断宗教'), t('It was made in Lamu', '它产自拉穆')],
      answer: 1, explain: t('The museum identifies an Asante-Akan maker and describes the use of narrow woven strips.', '馆藏记录把这件展品归于阿散蒂工匠，并介绍了用窄布条缝合整幅披布的做法。')
    }, {
      q: t('Which pair correctly distinguishes ethnic identity and religious affiliation?', '哪一组正确区分了族群身份和宗教归属？'),
      options: [t('Ethnic identity: Islam. Religious affiliation: Akan.', '族群身份：伊斯兰教。宗教归属：阿肯。'), t('Ethnic identity: Kumasi. Religious affiliation: Kiswahili.', '族群身份：库马西。宗教归属：斯瓦希里语。'), t('Ethnic identity: Akan. Religious affiliation: Islam.', '族群身份：阿肯。宗教归属：伊斯兰教。'), t('Ethnic identity: Christianity. Religious affiliation: Lamu.', '族群身份：基督教。宗教归属：拉穆。')],
      answer: 2, explain: t('Akan is an ethnic identity. Islam is a religion. A census can record each answer in a separate field.', '阿肯是族群身份，伊斯兰教是宗教。人口普查可以分开记录这两项回答。')
    }, {
      q: t('Which evidence shows religious diversity among the Akan respondents?', '哪项证据能说明阿肯受访者的宗教归属不止一种？'),
      options: [t('A close-up of a seam', '一张布料接缝的特写'), t('A photograph of a Lamu street', '一张拉穆街巷的照片'), t('A national total for one religion, with no ethnic breakdown', '一个宗教在全国的总人数，没有按族群细分'), t('Paired ethnicity and religion answers from the same interviews', '同一份访谈中配对的族群与宗教回答')],
      answer: 3, explain: t('The paired answers show that people who reported an Akan identity gave several different religion answers.', '逐条配对后可以看到，认同阿肯身份的受访者给出了多种宗教归属回答。')
    }, {
      q: t('What can you tell from hearing someone speak Kiswahili?', '听到一个人说斯瓦希里语，可以得出什么结论？'),
      options: [t('They are using a language spoken by people from many backgrounds', '这个人在使用一门许多不同背景的人都会说的语言'), t('They must be from Lamu', '这个人一定来自拉穆'), t('They must belong to one particular ethnic group', '这个人一定属于某个特定族群'), t('You now know their religious affiliation', '现在已经知道这个人的宗教归属')],
      answer: 0, explain: t('People from many communities speak Kiswahili. People with different identities can use it to talk to one another.', '斯瓦希里语在许多社区中使用。身份不同的人可以用同一门语言交流。')
    }, {
      q: t('Which source ties a named religious practice to Lamu?', '哪项资料把有名称的宗教活动与拉穆联系起来？'),
      options: [t('The Met’s label for the cloth', '大都会艺术博物馆的肯特布展签'), t('The heritage record describing the Maulidi festival', '记载圣纪节的遗产资料'), t('The map pin for Kumasi', '标出库马西的地图图钉'), t('The photo of a narrow street by itself', '仅有一张小巷照片')],
      answer: 1, explain: t('The record names Maulidi and describes its Muslim gatherings. The street photograph documents a physical scene.', '遗产记录写明了圣纪节，并描述了穆斯林的集会。巷子照片记录的是街道的样子。')
    }, {
      q: t('Which exhibit label fits the evidence about Lamu’s buildings?', '哪条展签符合有关拉穆建筑的证据？'),
      options: [t('One doorway proves that every house has the same origin', '一扇门证明所有房屋都出自同一地方'), t('The street photograph identifies every influence by itself', '只凭一张街巷照片就能确认所有文化影响'), t('Local Swahili techniques appear alongside styles linked with Arabia and India', '当地的斯瓦希里建造技艺与受阿拉伯半岛、印度影响的风格并存'), t('Census religion totals tell us who carved the doors', '通过普查的宗教总数能知道是谁雕刻了木门')],
      answer: 2, explain: t('UNESCO documents local construction techniques and architectural influences from several places across the town.', '联合国教科文组织既记载了本地建造技艺，也说明了多地风格对拉穆建筑的影响。')
    }, {
      q: t('Which claim do the 2022 Akan interviews support?', '2022 年的阿肯受访者记录支持哪项结论？'),
      options: [t('All respondents lived in Kumasi', '所有受访者都住在库马西'), t('They describe the exact proportions for all Asante people', '这些回答给出了全体阿散蒂人的准确比例'), t('The survey measured how often they attended festivals', '调查统计了他们参加节庆的频率'), t('These 2022 interview records contain several religious affiliations', '这些 2022 年的访谈记录包含多种宗教归属')],
      answer: 3, explain: t('These interviews describe the people surveyed. To learn about a city or a smaller group, look for data on its residents or members.', '这批访谈说明的是受访者的情况。要了解某座城市或更具体的族群，要查该地居民或该族群成员的数据。')
    }
  ];

  const translatedAttributes = [
    ...Array.from(document.querySelectorAll('[data-alt-zh]'), el => [el, 'alt', t(el.alt, el.dataset.altZh)]),
    ...Array.from(document.querySelectorAll('[data-label-zh]'), el => [el, 'aria-label', t(el.getAttribute('aria-label'), el.dataset.labelZh)])
  ];
  const voiceLabel = t('Read-aloud voice', '朗读声音');
  Lab.onLang(() => {
    translatedAttributes.forEach(([element, attr, copy]) => element.setAttribute(attr, Lab.L(copy)));
    const homeControl = document.querySelector('.lab-nav .home');
    const subjectControl = document.querySelector('.lab-nav .crumb a');
    const themeControl = document.querySelector('.lab-theme');
    const voiceControl = document.querySelector('.lab-voice');
    if (homeControl) homeControl.ariaLabel = Lab.L(Lab.UI.home);
    if (subjectControl) subjectControl.ariaLabel = Lab.L(Lab.subject);
    document.querySelectorAll('.lab-lang [data-lang]').forEach(control => press(control, control.dataset.lang === Lab.lang));
    if (themeControl) themeControl.title = themeControl.ariaLabel = Lab.L(Lab.UI.theme);
    if (voiceControl) voiceControl.title = voiceControl.ariaLabel = Lab.L(voiceLabel);
    document.querySelector('.lab-vpanel')?.remove();
    showLens();
    hotspots.forEach(control => press(control, control.dataset.macro === macro));
    renderStrips();
    renderClue();
    renderSample();
    renderForm();
    renderStreet();
  });
  const quiz = byId('quiz');
  Lab.quiz(quiz, questions, { count: questions.length });
  const quizPrompt = quiz.querySelector('.qtext');
  const quizFeedback = quiz.querySelector('.feedback');
  const quizExplain = quiz.querySelector('.explain');
  quizPrompt.tabIndex = -1;
  quizFeedback.tabIndex = -1;
  quizExplain.id = 'quizExplanation';
  quizFeedback.setAttribute('aria-describedby', quizExplain.id);
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizFeedback.focus();
    if (event.target.closest('.qnext')) quizPrompt.focus();
  });

  document.querySelectorAll('.culture-section button[data-read]').forEach(button => {
    button.addEventListener('click', () => {
      const section = byId(button.dataset.read);
      const copy = [...section.querySelectorAll('h3,h4,p,strong')].filter(el => !el.hidden)
        .map(el => {
          const plain = el.cloneNode(true);
          plain.querySelectorAll('rt,rp').forEach(mark => mark.remove());
          return plain.textContent.trim();
        }).filter(Boolean);
      let index = 0;
      const next = ok => {
        if (!ok || index >= copy.length) return;
        Lab.speak(copy[index++], { onend: next });
      };
      next(true);
    });
  });

  if (Lab.collectAll) {
    const textWithBreaks = html => {
      const template = document.createElement('template');
      template.innerHTML = html.replace(/<br\s*\/?>/gi, ' ');
      return template.content.textContent.trim();
    };
    const staticText = Array.from(document.querySelectorAll('.culture-hero [data-zh], .culture-section [data-zh]'), el =>
      t(el.dataset.en ?? el.textContent.trim(), el.dataset.zh));
    const richLabels = [...document.querySelectorAll('.culture-hero [data-zh-html]')].map(el =>
      t(textWithBreaks(el.innerHTML), textWithBreaks(el.dataset.zhHtml)));
    const values = Array.from({ length: 101 }, (_, i) => t(`${i}%`, `${i}%`));
    const quizChrome = [
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...questions.map(q => t(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh)),
      ...questions.map((_, i) => formatBoth(Lab.UI.q, { n: i + 1, t: questions.length })),
      ...Array.from({ length: questions.length + 1 }, (_, s) => formatBoth(Lab.UI.done, { s, t: questions.length }))
    ];
    const dynamicText = [
      ...Object.values(lensCopy), ...Object.values(lenses), ...Object.values(mapCopy),
      ...values, ...Array.from({ length: 6 }, (_, i) => seamCount(i + 1)),
      ...Array.from({ length: 7 }, (_, i) => countPins(i)), ...affiliations,
      ...Object.keys(samples).map(sampleNote),
      ...Object.values(samples).flatMap(counts => {
        const total = counts.reduce((sum, value) => sum + value, 0);
        return counts.map(value => surveyCount(value, total));
      }),
      ...Object.values(forms).flatMap(({ eth, ethMeaning, rel, relMeaning }) => [eth, ethMeaning, rel, relMeaning]),
      ...Object.values(cards).flatMap(({ label, title, fact, limit, views }) => [label, title, fact, limit, ...Object.values(views)]),
      ...Object.values(street).flatMap(({ badge, title, fact, limit }) => [badge, title, fact, limit]),
      ...questions.flatMap(question => [question.q, ...question.options, question.explain]),
      ...translatedAttributes.map(([, , copy]) => copy)
    ];
    Lab.registerPool([...staticText, ...richLabels, ...dynamicText, ...quizChrome].flatMap(copy =>
      ['en', 'zh'].flatMap(lang => Lab.paragraphClips(copy[lang], lang).map(clip => [clip, lang]))));
  }

  function formatBoth(copy, values) {
    const replace = template => template.replace(/\{(\w+)\}/g, (_, key) => values[key]);
    return t(replace(copy.en), replace(copy.zh));
  }

  Lab.ready(() => {
    const footer = document.querySelector('.lab-footer > p');
    if (footer) footer.hidden = true;
    setLens(Number(zoom.value));
    if (!motion.matches && !Lab.collectAll) glideZoom(45, 1850);
  });
})();
