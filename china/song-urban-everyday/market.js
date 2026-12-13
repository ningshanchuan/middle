(function () {
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const wikisource = 'https://zh.wikisource.org/wiki/東京夢華錄/卷二';
  const pictures = {
    bridge:'Along_the_River_During_the_Qingming_Festival_(detail_of_original).jpg',
    gate:'Bianjing_city_gate.JPG'
  };
  const clues = {
    trade:{
      title:pair('Street trade','沿街买卖'),
      model:pair('Along busy routes, a small stall puts goods within reach of people walking by.','摊位摆在热闹的路边，来往的人顺手就能买东西。'),
      scroll:pair('People gather around stalls under the awnings by the Rainbow Bridge. Look for the tables and baskets.','虹桥边，人们围着棚下的摊位。留意画中的小桌和篮筐。'),
      chapter:pair('Night Market at Zhou Bridge','州桥夜市'),
      passage:pair('South of Zhou Bridge, vendors sold rice dishes and cooked meats. In summer they also sold chilled drinks.','从州桥往南走，街上有人卖水饭和各式熟肉。夏天还有冰凉的饮品。'),
      gloss:pair('Paraphrase from volume 2. Meng names foods that are hard to identify in a painting.','据卷二转述。孟元老说出了具体的吃食，单看画卷很难辨认。'),
      anchor:'州橋夜市',
      focus:[.23,.57],
      caption:pair('Stalls under awnings at the foot of the Rainbow Bridge.','虹桥桥头搭着棚子的摊位。'),
      support:['scroll','memoir'],
      match:pair('Both sources support street trade.','两份史料都支持“沿街有买卖”。'),
      limit:pair('Zhang shows stalls near the Rainbow Bridge. Meng describes food sellers near Zhou Bridge. Together they show that street selling was part of city life.','张择端画的是虹桥附近的摊位，孟元老写的是州桥一带的食摊。两者都说明沿街买卖是城市生活的一部分。')
    },
    bridge:{
      title:pair('Bridge and boats','桥与船'),
      model:pair('Look for the boat by the bridge and the people crossing it.','看看桥边的船和桥上的行人。'),
      scroll:pair('People cross the arched Rainbow Bridge. Beside it, crew members work on a large boat.','行人走过拱形的虹桥，船工在桥旁的大船上忙碌。'),
      chapter:pair('Night Market at Zhou Bridge','州桥夜市'),
      passage:pair('Meng traces a street from Zhuque Gate toward Longjin Bridge. He describes the foods sold along the way.','孟元老顺着朱雀门到龙津桥一带的街道，写下沿路售卖的吃食。'),
      gloss:pair('Paraphrase from volume 2. This passage follows another route and gives no details about boats at the Rainbow Bridge.','据卷二转述。这段文字写的是另一条路线，未提到虹桥边船只的细节。'),
      anchor:'州橋夜市',
      focus:[.80,.38],
      caption:pair('A large boat approaches the arch of the Rainbow Bridge.','一艘大船驶近虹桥的桥拱。'),
      support:['scroll'],
      match:pair('The scroll shows boats by the Rainbow Bridge.','虹桥边的船只由画卷提供证据。'),
      limit:pair('The passage names bridges along a route. For a claim about boats at this crossing, use the scroll.','这段文字提到沿路的桥。要说明虹桥旁有船只，可以引用画卷。')
    },
    gate:{
      title:pair('At the city gate','城门往来'),
      model:pair('People and goods pass through a narrow opening. Busy routes can bring customers to nearby shops.','人和货物从城门洞进出。城门一带人来人往，可能给附近店铺带来生意。'),
      scroll:pair('Look for the gate tower and the camels and people passing through the opening.','留意城门楼，以及从城门洞进出的骆驼和行人。'),
      chapter:pair('Streets beyond Zhuque Gate','朱雀门外街巷'),
      passage:pair('Outside Zhuque Gate, the main street continued south. Meng lists shops and lanes along the route.','出了朱雀门，大街继续向南延伸。孟元老记下了沿路的店铺和街巷。'),
      gloss:pair('Paraphrase from volume 2. Meng names Zhuque Gate. The Palace Museum identifies the painted gate as Dongjiaozi Gate.','据卷二转述。孟元老写的是朱雀门。故宫博物院将画中的城门认作东角子门。'),
      anchor:'朱雀門外街巷',
      focus:[.54,.50],
      caption:pair('The city gate, with a camel at the opening.','城门洞旁有一头骆驼。'),
      support:['scroll','memoir'],
      match:pair('Both sources show streets leading through gates.','两份史料都反映了街道穿过城门。'),
      limit:pair('The scroll shows a street through one gate. Meng describes a street outside another gate. Together they show how streets linked areas inside and outside the walls.','画卷里，一条街穿过城门。孟元老写的是另一座城门外的大街。两者都能说明街道连接了城墙内外。')
    },
    hours:{
      title:pair('Night and morning markets','夜市与早市'),
      model:pair('Move the clock past midnight and then to just before dawn. The model’s market hours come from two places Meng described.','把时钟拨过半夜，再拨到天亮前。模型里的营业时段参考了孟元老写到的两处市集。'),
      scroll:pair('The scroll shows where the stalls stood. Their hours come from written evidence.','画卷画出了摊位的位置。营业时段要从文字史料中查找。'),
      chapter:pair('Night Market at Zhou Bridge','州桥夜市'),
      passage:pair('Near Zhou Bridge, Meng remembers snacks selling until the third watch, around midnight. Near Panlou, trading began in the fifth watch, before dawn.','孟元老回忆，州桥一带有小吃卖到三更，约在半夜。潘楼附近，天亮前的五更就有交易。'),
      gloss:pair('Paraphrase from two sections of volume 2. Closing and opening times refer to different places.','据卷二两节转述。卖到三更和天亮前开市，说的是两个地方。'),
      anchor:'州橋夜市',
      focus:[.23,.57],
      caption:pair('Stalls by the Rainbow Bridge in Zhang Zeduan’s painting.','张择端画的虹桥桥头摊位。'),
      support:['memoir'],
      match:pair('Use Meng’s account for the market hours.','孟元老的回忆提供了营业时段的线索。'),
      limit:pair('Name the source and place. For example, Meng recalls snacks selling near Zhou Bridge until around midnight.','写清作者和地点。例如，孟元老回忆，州桥附近有小吃卖到三更。')
    }
  };
  const words = {
    pause:pair('Pause','暂停'),
    play:pair('Play','播放'),
    replay:pair('Replay','重播'),
    zoom:pair('Zoom in','放大细节'),
    wide:pair('Zoom out','缩小'),
    pin:pair('Pin this clue','记下这条线索'),
    unpin:pair('Remove this pin','移除这条线索'),
    pinScroll:pair('Pin scroll clue','记下画卷线索'),
    unpinScroll:pair('Remove scroll pin','移除画卷线索'),
    pinMemoir:pair('Pin memoir clue','记下回忆线索'),
    unpinMemoir:pair('Remove memoir pin','移除回忆线索'),
    support:pair('Supports this claim','支持这一说法'),
    context:pair('Shows related context','提供相关背景'),
    empty:pair('Pin the details you want to use in your label.','把准备写进展签的线索记下来。'),
    scrollPinned:pair('Scroll clue pinned.','已记下画卷线索。'),
    memoirPinned:pair('Memoir clue pinned.','已记下回忆线索。'),
    bothPinned:pair('★ Both source clues pinned.','★ 已记下两份史料的线索。'),
    soundError:pair('The browser couldn’t play this reading.','浏览器暂时无法朗读。')
  };
  const state = { view:'street', clue:'trade', zoom:false, time:6 / 66 };
  const marked = Object.fromEntries(Object.keys(clues).map(key => [key, new Set()]));
  const evidencePicks = $('#evidencePicks');
  for (const [key, clue] of Object.entries(clues)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'market-control';
    b.dataset.clue = key;
    b.dataset.en = clue.title.en;
    b.dataset.zh = clue.title.zh;
    b.textContent = clue.title.en;
    evidencePicks.appendChild(b);
  }
  const panels = { street:$('#streetPanel'), scroll:$('#scrollPanel'), memoir:$('#memoirPanel') };
  const slider = $('#marketTime');
  const hour = $('#marketHour');
  const play = $('#marketPlay');
  const zoom = $('#zoomScroll');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scrollStage = $('#scrollStage');
  const art = $('#scrollArt');
  const pan = $('#panScroll');
  const panValue = $('#panValue');
  const ring = $('#scrollRing');
  const bridgeScan = $('#bridgeScan');
  const gateScan = $('#gateScan');
  let playing = !reduced.matches && !Lab.collectAll;
  if (reduced.matches) state.time = .35;
  let panPosition = null;
  let drag = null;
  let raf = 0;
  let lastFrame;
  let onScreen = true;

  // Use exact clips for controls, short labels and states not visible on first load.
  function readable(el, text) {
    const parts = Lab.readMax && text.length > Lab.readMax(Lab.lang) && Lab.paragraphClips
      ? Lab.paragraphClips(text, Lab.lang) : [text];
    el.dataset.readPara = JSON.stringify(parts);
  }
  function put(selector, value) {
    const el = typeof selector === 'string' ? $(selector) : selector;
    const text = L(value);
    if (el.textContent !== text) el.textContent = text;
    readable(el, text);
  }
  function press(el, value) {
    el.setAttribute('aria-pressed', String(value));
  }
  function placeScroll() {
    if (state.view !== 'scroll') return;
    const { width, height } = scrollStage.getBoundingClientRect();
    if (!width || !height) return;
    const image = state.clue === 'gate' ? gateScan : bridgeScan;
    const sourceWidth = Number(image.getAttribute('width'));
    const sourceHeight = Number(image.getAttribute('height'));
    const scale = Math.max(width / sourceWidth, height / sourceHeight) * (state.zoom ? 1.65 : 1);
    const imageWidth = sourceWidth * scale;
    const imageHeight = sourceHeight * scale;
    const [x, y] = clues[state.clue].focus;
    const maxX = Math.max(0, imageWidth - width);
    const left = panPosition == null ? Math.max(0, Math.min(maxX, imageWidth * x - width / 2)) : maxX * panPosition;
    const top = Math.max(0, Math.min(imageHeight - height, imageHeight * y - height / 2));
    art.style.width = imageWidth + 'px';
    art.style.height = imageHeight + 'px';
    art.style.transform = `translate(${-left}px, ${-top}px)`;
    const value = Math.round(maxX ? left / maxX * 100 : 0);
    pan.value = value;
    panValue.textContent = value + '%';
  }
  function paintScroll(clue) {
    const isGate = state.clue === 'gate';
    bridgeScan.hidden = isGate;
    gateScan.hidden = !isGate;
    const [x,y] = clue.focus;
    ring.style.left = x * 100 + '%';
    ring.style.top = y * 100 + '%';
    ring.hidden = state.clue === 'hours';
    $('#imageCredit').href = commons + pictures[isGate ? 'gate' : 'bridge'];
    put('#scrollCaption', clue.caption);
    put(zoom, state.zoom ? words.wide : words.zoom);
    scrollStage.classList.toggle('is-zoomed', state.zoom);
    $('#scrollPan').hidden = !state.zoom;
    placeScroll();
  }
  function paintMemoir(clue) {
    put('#passageTitle', clue.chapter);
    put('#passage', clue.passage);
    put('#passageCaption', clue.gloss);
    $('#passageLink').href = wikisource + '#' + clue.anchor;
    $('#dawnLink').hidden = state.clue !== 'hours';
  }
  function paintEvidence(clue) {
    const pins = marked[state.clue];
    put('#evidenceTitle', clue.title);
    put('#scrollEvidence', clue.scroll);
    put('#memoirEvidence', clue.passage);
    const isGate = state.clue === 'gate';
    const image = $('#evidenceImage');
    const file = isGate ? 'song-urban-everyday/gate.jpg' : 'song-urban-everyday/bridge.jpg';
    if (image.getAttribute('src') !== file) image.src = file;
    image.width = isGate ? 1280 : 1800;
    image.height = isGate ? 917 : 900;
    image.style.objectPosition = clue.focus.map(point => point * 100 + '%').join(' ');
    put('#evidenceCaption', clue.caption);
    $('#evidenceCredit').href = commons + pictures[isGate ? 'gate' : 'bridge'];
    for (const [source, btn, add, drop] of [
      ['scroll', $('#markScroll'), words.pinScroll, words.unpinScroll],
      ['memoir', $('#markMemoir'), words.pinMemoir, words.unpinMemoir]
    ]) {
      put(source === 'scroll' ? '#scrollRole' : '#memoirRole', clue.support.includes(source) ? words.support : words.context);
      btn.dataset.pinned = String(pins.has(source));
      put(btn, pins.has(source) ? drop : add);
    }
    const status = pins.size === 2 ? words.bothPinned
      : pins.has('scroll') ? words.scrollPinned : pins.has('memoir') ? words.memoirPinned : words.empty;
    put('#pinStatus', status);
    put('#matchTitle', clue.match);
    put('#matchText', clue.limit);
  }
  function render() {
    const clue = clues[state.clue];
    const pins = marked[state.clue];
    for (const [key, panel] of Object.entries(panels)) panel.hidden = state.view !== key;
    $$('[data-view]').forEach(btn => press(btn, btn.dataset.view === state.view));
    $$('[data-clue]').forEach(btn => press(btn, btn.dataset.clue === state.clue));
    $$('[data-street]').forEach(btn => press(btn, btn.dataset.street === state.clue));
    paintScroll(clue);
    paintMemoir(clue);
    paintEvidence(clue);
    put('#clueTitle', clue.title);
    put('#clueText', state.view === 'street' ? clue.model : state.view === 'scroll' ? clue.scroll : clue.gloss);
    const pinClue = $('#pinClue');
    pinClue.hidden = state.view === 'street';
    put(pinClue, pins.has(state.view) ? words.unpin : words.pin);
    pinClue.dataset.pinned = String(pins.has(state.view));
    syncClock();
  }
  function modelTime() {
    const minutes = (18 * 60 + Math.round(state.time * 66) * 10) % (24 * 60);
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return {
      display:String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0'),
      speech:Lab.lang === 'zh'
        ? h + '点' + (m ? m + '分' : '')
        : (h % 12 || 12) + ':' + String(m).padStart(2,'0') + (h < 12 ? ' a.m.' : ' p.m.')
    };
  }
  function paintClock() {
    const value = modelTime();
    if (hour.textContent !== value.display) hour.textContent = value.display;
    if (slider.getAttribute('aria-valuetext') !== value.speech) slider.setAttribute('aria-valuetext', value.speech);
    slider.value = Math.round(state.time * 66);
    if (state.view === 'street') SongMarketScene.draw(state.time);
  }
  function tick(now) {
    raf = 0;
    if (lastFrame != null) {
      state.time = Math.min(1, state.time + Math.min(now - lastFrame, 90) / 30500);
    }
    lastFrame = now;
    if (state.time === 1) {
      playing = false;
      syncClock();
    } else {
      paintClock();
      raf = requestAnimationFrame(tick);
    }
  }
  function syncClock() {
    cancelAnimationFrame(raf);
    raf = 0;
    lastFrame = null;
    put(play, playing ? words.pause : state.time === 1 ? words.replay : words.play);
    paintClock();
    if (playing && state.view === 'street' && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
  }
  function chooseClue(key, streetAction = false) {
    state.clue = key;
    panPosition = null;
    if (streetAction && key === 'hours') {
      playing = false;
      state.time = .55;
    }
    render();
  }
  function togglePin(source) {
    const pins = marked[state.clue];
    if (pins.has(source)) pins.delete(source);
    else pins.add(source);
    paintEvidence(clues[state.clue]);
    const pinClue = $('#pinClue');
    put(pinClue, pins.has(state.view) ? words.unpin : words.pin);
    pinClue.dataset.pinned = String(pins.has(state.view));
  }
  $$('[data-view]').forEach(btn => btn.addEventListener('click', () => {
    state.view = btn.dataset.view;
    render();
    const panel = panels[state.view];
    const navHeight = $('.lab-nav')?.offsetHeight || 0;
    if (panel.getBoundingClientRect().top < navHeight) {
      panel.style.scrollMarginTop = (navHeight + 8) + 'px';
      panel.scrollIntoView({ block:'start', behavior:'instant' });
    }
  }));
  $$('#cluePicks [data-clue]').forEach(btn => btn.addEventListener('click', () => chooseClue(btn.dataset.clue, state.view === 'street')));
  $$('#evidencePicks [data-clue]').forEach(btn => btn.addEventListener('click', () => chooseClue(btn.dataset.clue)));
  $$('[data-street]').forEach(btn => btn.addEventListener('click', () => chooseClue(btn.dataset.street, true)));
  // Move across views with the arrow keys as well as with touch and standard button activation.
  const viewButtons = $$('[data-view]');
  $('#marketTabs').addEventListener('keydown', event => {
    const i = viewButtons.indexOf(event.target);
    if (i < 0 || !['ArrowRight','ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    const next = viewButtons[(i + viewButtons.length + (event.key === 'ArrowRight' ? 1 : -1)) % viewButtons.length];
    next.click();
    next.focus();
  });
  play.addEventListener('click', () => {
    if (state.time === 1) state.time = 0;
    playing = !playing;
    syncClock();
  });
  slider.addEventListener('input', () => {
    playing = false;
    state.time = Number(slider.value) / 66;
    syncClock();
  });
  zoom.addEventListener('click', () => {
    state.zoom = !state.zoom;
    panPosition = null;
    paintScroll(clues[state.clue]);
  });
  pan.addEventListener('input', () => {
    panPosition = Number(pan.value) / 100;
    placeScroll();
  });
  scrollStage.addEventListener('pointerdown', event => {
    if (!state.zoom || !event.isPrimary || event.button !== 0) return;
    const maxX = art.offsetWidth - scrollStage.clientWidth;
    if (maxX <= 0) return;
    drag = { id:event.pointerId, x:event.clientX, origin:Number(pan.value) / 100, maxX };
    scrollStage.setPointerCapture(event.pointerId);
    scrollStage.classList.add('is-dragging');
  });
  scrollStage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    panPosition = Math.max(0, Math.min(1, drag.origin + (drag.x - event.clientX) / drag.maxX));
    placeScroll();
  });
  scrollStage.addEventListener('lostpointercapture', () => {
    drag = null;
    scrollStage.classList.remove('is-dragging');
  });
  $('#pinClue').addEventListener('click', () => togglePin(state.view));
  $('#markScroll').addEventListener('click', () => togglePin('scroll'));
  $('#markMemoir').addEventListener('click', () => togglePin('memoir'));
  const claim = $('#marketClaim');
  const readClaim = $('#readClaim');
  claim.addEventListener('input', () => { readClaim.disabled = !claim.value.trim(); });
  let speechRequest = 0;
  function speakText(text, note) {
    const request = ++speechRequest;
    $$('main .speech-note').forEach(el => { el.hidden = true; });
    const showError = () => {
      put(note, words.soundError);
      note.hidden = false;
    };
    if (!window.speechSynthesis) {
      showError();
      return;
    }
    Lab.speak(text, { onend: ok => { if (ok === false && request === speechRequest) showError(); } });
  }
  $('#speakHour').addEventListener('click', () => speakText(modelTime().speech, $('#clockSpeech')));
  readClaim.addEventListener('click', () => speakText(claim.value.trim(), $('#claimSpeech')));
  const timelineButtons = $$('[data-era]');
  timelineButtons.forEach(button => button.addEventListener('click', () => {
    timelineButtons.forEach(item => {
      const selected = item === button;
      press(item, selected);
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
  }));
  reduced.addEventListener('change', () => {
    if (reduced.matches) playing = false;
    syncClock();
  });
  const display = $('.market-stage');
  const resize = new ResizeObserver(() => {
    if (state.view === 'street') SongMarketScene.draw(state.time);
    placeScroll();
  });
  resize.observe(display);
  resize.observe(scrollStage);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncClock();
  }).observe(display);
  document.addEventListener('visibilitychange', syncClock);

  const question = (q, correct, wrong1, wrong2, explain) => ({
    q:pair(...q), options:[pair(...correct),pair(...wrong1),pair(...wrong2)], answer:0, explain:pair(...explain)
  });
  const quiz = [
    question(['Where was the Northern Song capital Bianjing?','北宋都城汴京在今天哪里？'],
      ['Kaifeng, Henan','河南开封'],['Hangzhou, Zhejiang','浙江杭州'],['Nanjing, Jiangsu','江苏南京'],
      ['Bianjing was also called Dongjing. Its site is in present-day Kaifeng, Henan.','汴京也叫东京，在今天的河南省开封市。']),
    question(['Which is an observation from the scroll?','哪一项是直接从画卷中观察到的？'],
      ['People stand near stalls by an arched bridge.','有些人站在拱桥旁的摊位边。'],['The stalls closed at midnight.','这些摊位半夜收摊。'],['Every stall sold the same food.','每个摊位都卖相同的食物。'],
      ['You can point to people and stalls in the picture. Hours and exact menus need other evidence.','能在画中指出人物和摊位。营业时间和具体吃食还需要其他证据。']),
    question(['Which detail comes from Meng’s memoir?','哪一条细节来自孟元老的回忆？'],
      ['Some snack sellers near Zhou Bridge traded until the third watch.','州桥附近有小吃卖到三更。'],['Boats passed under the Rainbow Bridge at an exact hour.','船只在固定时刻经过虹桥。'],['All shops shut before dark.','所有店铺天黑前就关门。'],
      ['Meng connects late trade to a specific market. The third watch was around midnight.','孟元老写的是一处具体夜市。三更大致在半夜。']),
    question(['When did Meng write the preface to his memoir?','孟元老在什么时候为《东京梦华录》作序？'],
      ['In 1147, after his years in the old capital.','1147 年，在他离开旧都之后。'],['On the day the scroll was painted.','《清明上河图》画成的那天。'],['In 960, at the start of the Northern Song.','960 年，北宋建立时。'],
      ['Meng wrote in the Southern Song and looked back on Northern Song life.','孟元老在南宋写序，回忆的是北宋生活。']),
    question(['Which claim do the stalls in the scroll and the food listings both support?','画里的摊位和书里的吃食记录，能共同支持哪种说法？'],
      ['Street selling was part of city life.','沿街买卖是城市生活的一部分。'],['Every bridge had the same sellers.','每座桥旁的摊贩都是同一批人。'],['All streets traded late into the night.','每条街上都营业到深夜。'],
      ['Corroboration happens where sources support the same claim. In this case, both show street trade.','两份史料支持相同的说法，就能互相印证。这里能印证的是沿街买卖。']),
    question(['What can the modern street model help you picture?','今人绘制的市集示意可以帮助我们想象什么？'],
      ['How activity changes from evening into the night.','市集从傍晚到深夜的变化。'],['The exact location of every Song shop.','宋代每家店铺的确切位置。'],['A third firsthand record of the city.','关于都城的第三份亲历记录。'],
      ['The model brings details from different settings together. Its clock and layout are illustrative.','示意场景把不同地方的细节放在一起。时钟和街道布局都作了简化。']),
    question(['Which label keeps its claim about market hours within the evidence?','下面哪张展签对营业时间的说法有史料支持？'],
      ['Meng recalls snacks selling near Zhou Bridge until around midnight.','孟元老回忆，州桥附近有小吃卖到半夜前后。'],['The painting proves all stalls stayed open until midnight.','画卷证明所有摊位都开到半夜。'],['Every gate stayed open until dawn.','每座城门都开到天亮。'],
      ['Meng wrote about the area near Zhou Bridge. His account gives the hours of snack stalls there.','孟元老写的是州桥附近。这段话能用来说明当地小吃摊的营业时间。']),
    question(['How can historians use a memoir written years later?','历史研究者怎样使用多年后写成的回忆录？'],
      ['Use its details while checking when and why it was written.','利用其中的细节，同时了解写作时间和缘由。'],['Assume it records every event at the moment it happened.','认定它是事件发生时的逐件记录。'],['Use its preface date as the date for every scene.','把序的日期当作每个场景发生的日期。'],
      ['Meng recalls food and street scenes. His preface also says he learned some details from others.','孟元老记下了吃食和街市。序中也说，有些细节是听别人讲的。'])
  ];
  const quizHost = $('#marketQuiz');
  Lab.quiz(quizHost, quiz, {count:quiz.length, pool:quiz});
  const quizPrompt = $('.qtext', quizHost);
  const quizFeedback = $('.feedback', quizHost);
  const quizExplanation = $('.explain', quizHost);
  const quizNext = $('.qnext', quizHost);
  quizPrompt.tabIndex = -1;
  quizExplanation.tabIndex = -1;
  quizFeedback.setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizExplanation.focus();
    if (event.target === quizNext) quizPrompt.focus();
  });
  const {q: questionCount, done: result, right, wrong, nextQ, again} = Lab.UI;
  const fill = (value, lang, n, score = 0) => value[lang]
    .replace('{n}', n).replace('{s}', score).replace('{t}', quiz.length);
  function readQuizState() {
    const counter = $('[data-noread]', quizPrompt) || quizPrompt.firstElementChild;
    if (counter) {
      counter.removeAttribute('data-noread');
      readable(counter, counter.textContent);
    }
    [quizFeedback, quizNext].forEach(el => readable(el, Lab.mixText(el)));
  }
  new MutationObserver(readQuizState).observe(quizHost, {childList:true, subtree:true});
  readQuizState();

  const staticNodes = $$('header.market-hero [data-zh],main [data-zh]');
  const staticText = staticNodes.map(el => pair(el.dataset.en ?? el.textContent.trim(), el.dataset.zh));
  const dynamicText = Object.values(clues).flatMap(clue =>
    Object.values(clue).filter(value => value?.en && value?.zh)
  );
  function clipRows(texts) {
    return texts.flatMap(value => {
      const text = L(value);
      const clips = Lab.readMax && text.length > Lab.readMax(Lab.lang) && Lab.paragraphClips
        ? Lab.paragraphClips(text, Lab.lang) : [text];
      return clips.map(clip => [clip, Lab.lang]);
    });
  }
  Lab.readAll(() => clipRows([...staticText, ...dynamicText, ...Object.values(words), right, nextQ, again]));
  if (Lab.collectAll) {
    Lab.registerPool(() => clipRows(quiz.flatMap((item, index) => {
      const answer = item.options[item.answer];
      return [
        pair(wrong.en + answer.en, wrong.zh + answer.zh),
        pair(fill(questionCount, 'en', index + 1), fill(questionCount, 'zh', index + 1))
      ];
    }).concat(Array.from({length:quiz.length + 1}, (_, score) =>
      pair(fill(result, 'en', 0, score), fill(result, 'zh', 0, score))
    ))));
  }
  Lab.onLang(() => {
    speechRequest++;
    staticNodes.forEach((el, i) => readable(el, L(staticText[i])));
    $$('.speech-note').forEach(el => { if (el.textContent) put(el, words.soundError); });
    readQuizState();
    render();
  });
})();
