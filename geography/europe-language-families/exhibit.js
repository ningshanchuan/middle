(() => {
  'use strict';

  const bi = (en, zh) => ({en, zh});
  const tr = Lab.L;
  const get = id => document.getElementById(id);
  const root = 'europe-language-families/';
  const branches = {
    romance: {name: bi('Romance', '罗曼语支'), mark: '◆',
      clue: bi('Latin duos became Spanish dos and French deux.', '拉丁语 duos 演变成了西班牙语的 dos 和法语的 deux。'),
      cue: bi('Drop the card on Romance, or choose the branch with the diamond.', '把词卡拖到罗曼语支，或点选有菱形标记的树枝。')},
    germanic: {name: bi('Germanic', '日耳曼语支'), mark: '●',
      clue: bi('English two starts with a t sound. German zwei starts with a “ts” sound.', '英语 two 以 t 音开头，德语 zwei 以 ts 音开头。'),
      cue: bi('Drop the card on Germanic, or choose the branch with the circle.', '把词卡拖到日耳曼语支，或点选有圆形标记的树枝。')},
    slavic: {name: bi('Slavic', '斯拉夫语支'), mark: '▲',
      clue: bi('Polish dwa and Russian два sound similar. They use different alphabets.', '波兰语 dwa 和俄语 два 听起来很像，用的却是不同的字母表。'),
      cue: bi('Drop the card on Slavic, or choose the branch with the triangle.', '把词卡拖到斯拉夫语支，或点选有三角形标记的树枝。')}
  };
  const words = [
    {id: 'es', name: bi('Spanish', '西班牙语'), city: bi('Madrid', '马德里'), word: 'dos', branch: 'romance',
      coordinates: [-3.70, 40.42], label: [20, 86], audio: 'es.wav',
      file: 'LL-Q1321_(spa)-Rodelar-dos.wav', credit: 'Rodelar / Lingua Libre', license: 'CC BY-SA 4.0'},
    {id: 'fr', name: bi('French', '法语'), city: bi('Paris', '巴黎'), word: 'deux', branch: 'romance',
      coordinates: [2.35, 48.86], label: [16, 55], audio: 'fr.wav',
      file: 'LL-Q150_(fra)-GrandCelinien-deux.wav', credit: 'GrandCelinien / Lingua Libre', license: 'CC BY-SA 4.0'},
    {id: 'en', name: bi('English', '英语'), city: bi('London', '伦敦'), word: 'two', branch: 'germanic',
      coordinates: [-0.13, 51.51], label: [17, 29], audio: 'en.wav',
      file: 'LL-Q1860_(eng)-Back_ache-two.wav', credit: 'Back ache / Lingua Libre', license: 'CC BY-SA 4.0'},
    {id: 'de', name: bi('German', '德语'), city: bi('Berlin', '柏林'), word: 'zwei', branch: 'germanic',
      coordinates: [13.41, 52.52], label: [49, 30], audio: 'de.mp3',
      file: 'De-zwei2.ogg', credit: 'Jeuwre', license: 'CC BY-SA 4.0'},
    {id: 'pl', name: bi('Polish', '波兰语'), city: bi('Warsaw', '华沙'), word: 'dwa', branch: 'slavic',
      coordinates: [21.01, 52.23], label: [63, 58], audio: 'pl.mp3',
      file: 'Pl-dwa.ogg', credit: 'Derbeth', license: 'CC BY 2.5'},
    {id: 'ru', name: bi('Russian', '俄语'), city: bi('Moscow', '莫斯科'), word: 'два', branch: 'slavic',
      coordinates: [37.62, 55.75], label: [85, 40], audio: 'ru.mp3',
      file: 'Ru-два.ogg', credit: 'The Shtooka Project', license: 'CC BY 2.0 FR'}
  ];
  const wordById = Object.fromEntries(words.map(word => [word.id, word]));
  const route = words.map(word => word.id);
  const trayOrder = ['pl', 'es', 'en', 'ru', 'fr', 'de'];
  const licenses = {
    'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
    'CC BY 2.5': 'https://creativecommons.org/licenses/by/2.5/',
    'CC BY 2.0 FR': 'https://creativecommons.org/licenses/by/2.0/fr/'
  };
  const alphabet = {latin: bi('Latin alphabet', '拉丁字母'), cyrillic: bi('Cyrillic alphabet', '西里尔字母')};
  const ui = {
    pause: bi('Pause tour', '暂停巡游'),
    resume: bi('Start tour', '开始巡游'),
    all: bi('Play all six', '连听六个词'),
    stop: bi('Stop audio', '停止播放'),
    error: bi('This recording could not play. Try the play button again or choose another city.', '这段录音暂时无法播放。可以重试，也可以选另一座城市。'),
    build: bi('Build with cards', '用词卡拼树'),
    fullTree: bi('Show full tree', '查看完整家族树'),
    tray: bi('Word cards', '词卡'),
    tap: bi('Pick a card to light up its branch. Drag by the grip, or select the card and the branch.', '选一张词卡，对应的树枝就会亮起。可以按住点状把手拖动，也可以依次点选词卡和树枝。'),
    next: bi('The word is on its branch. Try another card.', '词卡放好了。再选一张试试。'),
    complete: bi('All six cards are on the tree. Switch to the alphabet view to see them regroup.', '六张词卡都放好了。切换到字母表视图，看看它们怎样重新分组。'),
    branchCaption: bi('Each line connects the family to one of its branches. Choose a branch to compare its words.', '每条线连接语系和其中一个语支。选一根树枝，对照上面的两个词。'),
    buildCaption: bi('The three branches share the same family. Use the shape on each card to find its branch.', '三个语支同属一个语系。根据词卡上的图形标记找出对应的语支。'),
    alphabetCaption: bi('The same words are grouped by their letters. Each card keeps its branch name and symbol.', '同样的词卡按字母表重新分组。卡上还保留原来的语支名称和标记。'),
    scriptClue: bi('Polish and Russian share a branch. Polish uses Latin letters, and Russian uses Cyrillic.', '波兰语和俄语同属斯拉夫语支。波兰语用拉丁字母，俄语用西里尔字母。'),
    voice: bi('Read-aloud voice', '朗读声音'),
    curriculum: bi('Curriculum alignment · Georgia SS6G10a and China PEP Grade 7 geography', '课程对应 · 佐治亚州 SS6G10a 与人教版七年级地理')
  };
  const signCaptions = {
    all: bi('Compare the two lines of the sign.', '对照路牌上的两行字。'),
    fr: bi('The outline traces the French name on the top line.', '描边标出了上面一行的法语街名。'),
    nl: bi('The outline traces the Dutch name on the bottom line.', '描边标出了下面一行的荷兰语街名。')
  };

  function fromHTML(html) {
    const plain = document.createElement('template');
    plain.innerHTML = html;
    return plain.content.textContent;
  }
  const staticText = [...document.querySelectorAll('main :is([data-zh], [data-zh-html], [data-credit]), header :is([data-zh], [data-zh-html])')].flatMap(el => {
    const en = el.dataset.en ?? (el.dataset.enHtml ? fromHTML(el.dataset.enHtml) : el.textContent);
    const zh = el.dataset.zh ?? (el.dataset.zhHtml ? fromHTML(el.dataset.zhHtml) : en);
    return [[en.trim(), 'en'], [zh.trim(), 'zh']];
  });
  const placeLine = word => bi(
    `${word.city.en} · ${word.name.en}`,
    `${word.city.zh} · ${word.name.zh}`
  );
  const readingPairs = pairs => pairs.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
  const creditLine = word => `${word.word} · ${word.credit} · ${word.license}`;
  const readingLabels = [
    ...Object.values(ui), ...Object.values(alphabet), ...Object.values(signCaptions),
    ...Object.values(branches).flatMap(branch => [branch.name, branch.cue, branch.clue]),
    ...words.flatMap(word => [word.name, word.city, placeLine(word),
      bi(`${word.word} · ${word.city.en}`, `${word.word} · ${word.city.zh}`),
      bi(`${word.word} · ${word.name.en}`, `${word.word} · ${word.name.zh}`)])
  ];
  const fixedReadings = [
    '59%', 'dva', 'ten', 'zehn', 'Karthuizersstraat', 'Rue des Chartreux', 'Kartuizersstraat',
    'Grentidez', 'Urion Argador, Júlio Reis, Chabacano, Ignacio Icke & Dbachmann',
    ...words.flatMap(word => [word.word, word.credit, word.license, creditLine(word)])
  ];

  // Include fixed UI text and assets even when the corresponding exhibit is hidden.
  Lab.readAll(() => [...staticText, ...readingPairs(readingLabels), ...readingPairs(fixedReadings.map(value => bi(value, value))),
    ['dva It means “two”', 'en'], ['dva 意思是“二”', 'zh']]);

  const questions = [
    {q: bi('What does a branch on the language tree show?', '语言家族树上的一根树枝表示什么？'),
      options: [bi('Languages that share a more recent ancestor', '有较近的共同祖先的一组语言'), bi('The handwriting styles in one city', '一座城市的书写风格'), bi('The number of speakers in a region', '一个地区的语言使用人数')],
      answer: 0, explain: bi('Languages on the same branch share a more recent ancestor within the family. Words and sounds change over time.', '同一语支的语言在语系中有较近的共同祖先。词语和发音会随时间变化。')},
    {q: bi('The words deux and dos both come from Latin. Where do they go?', 'deux 和 dos 都源自拉丁语。它们属于哪个语支？'),
      options: [bi('Germanic', '日耳曼语支'), bi('Romance', '罗曼语支'), bi('Slavic', '斯拉夫语支')],
      answer: 1, explain: bi('French and Spanish are Romance languages. Both developed from spoken forms of Latin.', '法语和西班牙语属于罗曼语支，都从口语拉丁语演变而来。')},
    {q: bi('Which pair shares a branch but usually uses different alphabets?', '哪一对语言同属一个语支，却通常用不同的字母表？'),
      options: [bi('French and Spanish', '法语和西班牙语'), bi('English and German', '英语和德语'), bi('Polish and Russian', '波兰语和俄语')],
      answer: 2, explain: bi('Both are Slavic. Polish uses the Latin alphabet, while Russian uses Cyrillic.', '两者都属于斯拉夫语支。波兰语用拉丁字母，俄语用西里尔字母。')},
    {q: bi('On the sound map, which pair runs west to east?', '在声音地图上，哪一组城市是从西到东排列的？'),
      options: [bi('Moscow, then Madrid', '先莫斯科，再马德里'), bi('Madrid, then Moscow', '先马德里，再莫斯科'), bi('Warsaw, then Paris', '先华沙，再巴黎')],
      answer: 1, explain: bi('Madrid is in southwestern Europe. Moscow sits much farther east.', '马德里在欧洲西南部，莫斯科的位置比它偏东很多。')},
    {q: bi('What does the street sign in Brussels show?', '布鲁塞尔的路牌说明了什么？'),
      options: [bi('Two languages are used to name the same street.', '同一条街用了两种语言来标名。'), bi('Every resident uses both languages at home.', '每位居民在家都用这两种语言。'), bi('Dutch and French belong to the same branch.', '荷兰语和法语属于同一个语支。')],
      answer: 0, explain: bi('The sign names the same street in French and Dutch. It shows two languages used in public.', '同一条街的名字分别用法语和荷兰语写出。路牌是公共场所使用两种语言的实例。')},
    {q: bi('What can you learn from the single Polish example pin in Warsaw?', '华沙的波兰语示例图钉能告诉我们什么？'),
      options: [bi('Exactly how many people speak Polish', '有多少人说波兰语'), bi('Which language every resident uses', '每位居民使用哪种语言'), bi('One place where Polish is used', '波兰语的一个使用地点')],
      answer: 2, explain: bi('A pin connects a language example with a place. Speaker totals require evidence such as a survey.', '图钉把一种语言的例子和一个地点联系起来。要知道多少人使用它，还需要调查等资料。')},
    {q: bi('What is the strongest clue that languages share an ancestor?', '哪条线索最能说明几种语言有共同的祖先？'),
      options: [bi('Repeated sound patterns across many words', '许多词中反复出现的语音对应'), bi('Two city pins next to each other', '地图上两个城市图钉很近'), bi('One word that looks similar', '有一个词的写法很像')],
      answer: 0, explain: bi('Repeated patterns give researchers more evidence. A single match can also come from borrowing or chance.', '反复出现的语音对应能提供更多证据。一个词相似，也可能是借用或巧合。')},
    {q: bi('Who does the 59% survey result describe?', '调查中的 59% 指的是哪些人？'),
      options: [bi('People counted at one Brussels street sign', '在布鲁塞尔一块路牌旁统计到的人'), bi('EU survey respondents who reported a language skill', '报告自己具备一项语言能力的欧盟受访者'), bi('Everyone living in Europe', '所有住在欧洲的人')],
      answer: 1, explain: bi('In the 2024 report, 59 in 100 EU respondents said they could converse in at least one foreign language.', '在 2024 年发布的报告中，欧盟受访者中每百人约有 59 人表示，自己能用至少一门外语交谈。')}
  ];
  if (Lab.collectAll) {
    const total = questions.length;
    const countText = (pair, key, value) => bi(
      pair.en.replace(`{${key}}`, value).replace('{t}', total),
      pair.zh.replace(`{${key}}`, value).replace('{t}', total)
    );
    Lab.registerPool(readingPairs([
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...questions.map(({options, answer}) => bi(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)),
      ...questions.map((_, i) => countText(Lab.UI.q, 'n', i + 1)),
      ...Array.from({length: total + 1}, (_, score) => countText(Lab.UI.done, 's', score))
    ]));
  }

  // Equirectangular coordinates match the local Natural Earth coastline artwork.
  function project(word) {
    const [longitude, latitude] = word.coordinates;
    return [(longitude + 17) / 62 * 100, (66 - latitude) / 34 * 100];
  }
  const percent = (x, y) => `--x:${x}%;--y:${y}%`;
  const svgPosition = ([x, y]) => [x * 7, y * 4.6];
  const pinNodes = {};
  const routePoints = route.map(id => svgPosition(project(wordById[id])).join(' '));
  get('map-route').innerHTML = `<path class="route" d="M${routePoints.join(' L')}"/><path class="tour-trail" id="tour-trail" pathLength="1"/>` + words.map(word => {
    const [x, y] = svgPosition(project(word));
    const [labelX, labelY] = svgPosition(word.label);
    return `<line class="leader" data-city="${word.id}" x1="${x}" y1="${y}" x2="${labelX}" y2="${labelY}"/>`;
  }).join('');
  const pins = get('map-pins');
  pins.innerHTML = words.map(word => {
    const [x, y] = project(word);
    return `<i class="map-dot" aria-hidden="true" data-dot="${word.id}" style="${percent(x, y)}"></i>
      <button type="button" class="city-pin" data-city="${word.id}" style="${percent(...word.label)}" aria-pressed="false">
        <span class="pin-word" lang="${word.id}">${word.word}</span><span class="pin-city"></span>
      </button>`;
  }).join('');
  words.forEach(word => {
    const button = pins.querySelector(`button[data-city="${word.id}"]`);
    pinNodes[word.id] = {
      button,
      city: button.querySelector('.pin-city'),
      dot: pins.querySelector(`[data-dot="${word.id}"]`),
      leader: get('map-route').querySelector(`[data-city="${word.id}"]`)
    };
    button.addEventListener('click', () => play(word.id));
  });

  const field = get('map-field');
  const recording = document.querySelector('.recording');
  const trail = get('tour-trail');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const player = new Audio();
  player.preload = 'auto';
  let active = route[0];
  let playing = false;
  let sequenceIndex = null;
  let request = 0;
  let touring = !motion.matches;
  let inView = !window.IntersectionObserver;
  let timer;

  function showRecording(previous) {
    const word = wordById[active];
    const title = get('record-word');
    if (title.textContent !== word.word) {
      title.textContent = word.word;
      title.lang = word.id;
      if (!motion.matches) title.animate([{opacity: .35, transform: 'translateY(5px)'}, {opacity: 1, transform: 'translateY(0)'}], {duration: 230, easing: 'ease-out'});
    }
    if (previous && previous !== active && !motion.matches) {
      trail.setAttribute('d', `M${routePoints[route.indexOf(previous)]} L${routePoints[route.indexOf(active)]}`);
      trail.animate([{strokeDashoffset: 1, opacity: .9}, {strokeDashoffset: 0, opacity: .75, offset: .64}, {strokeDashoffset: 0, opacity: 0}], {duration: 1500, easing: 'ease-out'});
    }
    get('record-place').textContent = tr(placeLine(word));
    get('record-roman').hidden = word.id !== 'ru';
    get('play-sequence').textContent = tr(playing ? ui.stop : ui.all);
    recording.classList.toggle('is-playing', playing);
    words.forEach(item => {
      const on = item.id === active;
      const pin = pinNodes[item.id];
      pin.button.setAttribute('aria-pressed', on);
      pin.city.textContent = tr(item.city);
      pin.button.setAttribute('aria-label', tr(bi(`${item.word} · ${item.city.en} · ${item.name.en}`, `${item.word} · ${item.city.zh} · ${item.name.zh}`)));
      pin.dot.classList.toggle('is-active', on);
      pin.dot.classList.toggle('is-playing', on && playing);
      pin.leader.classList.toggle('is-active', on);
    });
    get('record-error').textContent = get('record-error').hidden ? '' : tr(ui.error);
  }

  function stopAudio() {
    request++;
    player.pause();
    sequenceIndex = null;
    playing = false;
    showRecording();
  }

  function play(id, inSequence = false) {
    setTour(false);
    if (!inSequence) {
      Lab.stopSpeech();
      sequenceIndex = null;
    }
    const attempt = ++request;
    const word = wordById[id];
    get('record-error').hidden = true;
    player.pause();
    player.src = root + word.audio;
    const previous = active;
    active = id;
    playing = true;
    showRecording(previous);
    player.play().catch(() => {
      if (attempt !== request) return;
      stopAudio();
      get('record-error').hidden = false;
      get('record-error').textContent = tr(ui.error);
    });
  }

  player.addEventListener('ended', () => {
    if (sequenceIndex === null || sequenceIndex === route.length - 1) {
      stopAudio();
      return;
    }
    sequenceIndex++;
    play(route[sequenceIndex], true);
  });
  get('play-word').addEventListener('click', () => play(active));
  get('play-sequence').addEventListener('click', () => {
    if (playing) {
      stopAudio();
      return;
    }
    Lab.stopSpeech();
    sequenceIndex = 0;
    play(route[0], true);
  });
  function syncTour() {
    clearTimeout(timer);
    field.classList.toggle('is-touring', touring && inView);
    get('motion-button').textContent = tr(touring ? ui.pause : ui.resume);
    if (!touring || !inView) return;
    timer = setTimeout(() => {
      const previous = active;
      active = route[(route.indexOf(active) + 1) % route.length];
      showRecording(previous);
      syncTour();
    }, 2350);
  }
  function setTour(next) {
    touring = next;
    if (touring) {
      if (playing) stopAudio();
      get('record-error').hidden = true;
    }
    syncTour();
  }
  get('motion-button').addEventListener('click', () => setTour(!touring));
  pins.addEventListener('focusin', () => setTour(false));
  motion.addEventListener('change', () => setTour(!motion.matches));
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncTour();
    }, {threshold: .15}).observe(field);
  }
  syncTour();

  // The complete diagram and optional card activity share the same branch targets.
  const branchIds = Object.keys(branches);
  const branchArea = get('tree-branches');
  const tray = get('tree-tray');
  const status = get('tree-status');
  const placed = new Set();
  let highlighted = 'romance';
  let building = false;
  let selection = null;
  let view = 'branch';
  let drag = null;
  branchArea.innerHTML = branchIds.map(id => `<div class="branch-bay" data-branch="${id}">
    <button type="button"><span aria-hidden="true" class="mark">${branches[id].mark}</span><span class="branch-name"></span></button>
    <div class="branch-slots">${words.filter(word => word.branch === id).map(word => `<div class="branch-slot" data-slot="${word.id}"><span class="slot-word" lang="${word.id}">${word.word}</span><span class="slot-name pline"></span></div>`).join('')}</div>
  </div>`).join('');
  tray.innerHTML = trayOrder.map(id => {
    const word = wordById[id];
    return `<div class="word-tile" data-tile="${id}"><button class="tile-pick" type="button" aria-pressed="false">
      <strong lang="${id}">${word.word}</strong><span class="tile-name"></span>
    </button><span class="tile-grip" aria-hidden="true">⠿</span></div>`;
  }).join('');
  const bays = Object.fromEntries(branchIds.map((id, i) => {
    const bay = branchArea.querySelector(`[data-branch="${id}"]`);
    const fork = get('branch-board').querySelectorAll('.tree-fork i')[i];
    fork.dataset.branch = id;
    return [id, {bay, fork, button: bay.querySelector('button'), slots: [...bay.querySelectorAll('.branch-slot')]}];
  }));
  const tiles = Object.fromEntries(trayOrder.map(id => [id, tray.querySelector(`[data-tile="${id}"]`)]));

  function updateTree() {
    const branch = building ? wordById[selection]?.branch : highlighted;
    branchIds.forEach(id => {
      const group = bays[id];
      const lit = id === branch;
      group.bay.classList.toggle('is-lit', lit);
      group.fork.classList.toggle('is-lit', lit);
      group.button.toggleAttribute('disabled', building && !lit);
      if (building) group.button.removeAttribute('aria-pressed');
      else group.button.setAttribute('aria-pressed', lit);
      group.button.querySelector('.branch-name').textContent = tr(branches[id].name);
      group.slots.forEach(slot => {
        const id = slot.dataset.slot;
        const filled = !building || placed.has(id);
        slot.querySelector('.slot-name').textContent = tr(wordById[id].name);
        slot.classList.toggle('is-filled', filled);
        slot.setAttribute('aria-hidden', !filled);
      });
    });
    trayOrder.forEach(id => {
      const tile = tiles[id];
      tile.classList.toggle('is-placed', placed.has(id));
      tile.querySelector('button').setAttribute('aria-pressed', id === selection);
      tile.querySelector('.tile-name').textContent = tr(wordById[id].name);
    });
    const complete = placed.size === words.length;
    status.classList.toggle('is-complete', complete);
    const message = complete ? ui.complete : branch ? branches[branch].cue : placed.size ? ui.next : ui.tap;
    const text = tr(message);
    if (status.textContent !== text) status.textContent = text;
    tray.setAttribute('aria-label', tr(ui.tray));
    get('tree-workbench').hidden = !building;
    get('build-tree').textContent = tr(building ? ui.fullTree : ui.build);
    get('tree-caption').textContent = tr(view === 'alphabet' ? ui.alphabetCaption : building ? ui.buildCaption : ui.branchCaption);
    const clue = get('branch-clue');
    clue.hidden = building && view === 'branch';
    const clueText = tr(view === 'alphabet' ? ui.scriptClue : branches[highlighted].clue);
    if (clue.textContent !== clueText) clue.textContent = clueText;
  }

  function place(id, moveFocus) {
    if (!selection || wordById[selection].branch !== id) return;
    placed.add(selection);
    selection = null;
    updateTree();
    if (moveFocus) {
      const next = trayOrder.find(word => !placed.has(word));
      (next ? tiles[next].querySelector('button') : get('script-view')).focus();
    }
  }

  branchIds.forEach(id => {
    bays[id].button.addEventListener('click', () => {
      if (building) place(id, true);
      else {
        highlighted = id;
        updateTree();
      }
    });
  });
  trayOrder.forEach(id => {
    const tile = tiles[id];
    tile.querySelector('button').addEventListener('click', event => {
      selection = selection === id ? null : id;
      updateTree();
      if (selection && event.detail === 0) bays[wordById[id].branch].button.focus();
    });
    const grip = tile.querySelector('.tile-grip');
    grip.addEventListener('pointerdown', event => {
      if (drag || event.button !== 0) return;
      event.preventDefault();
      selection = id;
      updateTree();
      const ghost = document.createElement('span');
      ghost.className = 'drag-word';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.textContent = wordById[id].word;
      document.body.appendChild(ghost);
      grip.setPointerCapture(event.pointerId);
      drag = {ghost, pointer: event.pointerId, target: bays[wordById[id].branch].bay, grip};
      moveGhost(event);
    });
    grip.addEventListener('pointermove', moveGhost);
    grip.addEventListener('pointerup', finishDrag);
    grip.addEventListener('pointercancel', finishDrag);
    grip.addEventListener('lostpointercapture', finishDrag);
  });
  function hitsTarget(event) {
    return document.elementFromPoint(event.clientX, event.clientY)?.closest('.branch-bay') === drag.target;
  }
  function moveGhost(event) {
    if (!drag || event.pointerId !== drag.pointer) return;
    const x = Math.max(0, Math.min(event.clientX + 12, innerWidth - drag.ghost.offsetWidth));
    drag.ghost.style.transform = `translate3d(${x}px,${Math.max(0, event.clientY - 20)}px,0)`;
    drag.target.classList.toggle('is-over', hitsTarget(event));
  }
  function clearDrag() {
    if (!drag) return;
    const {ghost, target, grip, pointer} = drag;
    drag = null;
    ghost.remove();
    target.classList.remove('is-over');
    if (grip.hasPointerCapture(pointer)) grip.releasePointerCapture(pointer);
  }
  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.pointer) return;
    const branch = event.type === 'pointerup' && hitsTarget(event) ? drag.target.dataset.branch : null;
    clearDrag();
    if (branch) place(branch, false);
  }
  function showAlphabet() {
    get('alphabet-groups').innerHTML = Object.entries(alphabet).map(([id, title]) => {
      const cards = words.filter(word => (word.id === 'ru' ? 'cyrillic' : 'latin') === id);
      return `<div class="alphabet-group"><h3>${tr(title)}</h3><div class="alphabet-tiles">${cards.map(word => {
        const branch = branches[word.branch];
        return `<div class="alphabet-tile" data-branch="${word.branch}"><p class="script-word" lang="${word.id}">${word.word}</p>
          <p>${tr(word.name)}</p><p class="script-family"><span aria-hidden="true">${branch.mark} </span>${tr(branch.name)}</p></div>`;
      }).join('')}</div></div>`;
    }).join('');
  }
  function changeView(next) {
    clearDrag();
    selection = null;
    view = next;
    get('branch-board').hidden = view !== 'branch';
    get('alphabet-board').hidden = view !== 'alphabet';
    get('tree-view').setAttribute('aria-pressed', view === 'branch');
    get('script-view').setAttribute('aria-pressed', view === 'alphabet');
    updateTree();
  }
  get('tree-view').addEventListener('click', () => changeView('branch'));
  get('script-view').addEventListener('click', () => changeView('alphabet'));
  get('build-tree').addEventListener('click', event => {
    building = !building;
    placed.clear();
    changeView('branch');
    if (building && event.detail === 0) tiles[trayOrder[0]].querySelector('button').focus();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (playing) stopAudio();
    if (selection) {
      const button = tiles[selection].querySelector('button');
      const restoreFocus = branchArea.contains(document.activeElement);
      clearDrag();
      selection = null;
      updateTree();
      if (restoreFocus) button.focus({preventScroll: true});
    }
  });

  const sign = get('sign-figure');
  const signChoices = [...document.querySelectorAll('.sign-switch [data-lens]')];
  function updateSign() {
    const lens = sign.dataset.lens;
    signChoices.forEach(choice => choice.setAttribute('aria-pressed', choice.dataset.lens === lens));
    get('sign-fr').hidden = lens === 'nl';
    get('sign-nl').hidden = lens === 'fr';
    get('sign-caption').textContent = tr(signCaptions[lens]);
  }
  signChoices.forEach(button => {
    button.addEventListener('click', () => {
      sign.dataset.lens = button.dataset.lens;
      updateSign();
    });
  });
  const localizedImages = [...document.querySelectorAll('img[data-alt-zh]')].map(img => [img, img.alt]);
  get('audio-credits').innerHTML = words.map(word => `<li>
    <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(word.file)}" lang="${word.id}">${word.word}</a> · ${word.credit} ·
    <a href="${licenses[word.license]}">${word.license}</a></li>`).join('');

  const quiz = get('language-quiz');
  Lab.quiz(quiz, questions, {count: questions.length, pool: questions});
  const feedback = quiz.querySelector('.feedback');
  const explanation = quiz.querySelector('.explain');
  const next = quiz.querySelector('.qnext');
  const quizPrompt = quiz.querySelector('.qtext');
  feedback.id = 'quiz-feedback';
  feedback.classList.add('pline');
  explanation.id = 'quiz-explanation';
  next.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
  quizPrompt.tabIndex = -1;
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt') && next.style.display !== 'none') next.focus();
    if (event.target === next) quizPrompt.focus();
  });

  Lab.onLang(() => {
    document.title = Lab.lang === 'zh'
      ? '沿着词语看欧洲语言的三个分支 | 天才课堂'
      : 'Trace Three Branches of Europe’s Languages | Genius Classroom';
    showRecording();
    syncTour();
    updateTree();
    showAlphabet();
    updateSign();
    localizedImages.forEach(([img, en]) => { img.alt = Lab.lang === 'zh' ? img.dataset.altZh : en; });
    const footer = document.querySelector('.lab-footer > p');
    if (footer) footer.textContent = tr(ui.curriculum);
    for (const [selector, label] of [['.lab-voice', ui.voice], ['.lab-theme', Lab.UI.theme]]) {
      const button = document.querySelector(selector);
      if (button) {
        button.title = tr(label);
        button.setAttribute('aria-label', button.title);
      }
    }
  });
})();
