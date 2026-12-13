(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const bilingual = [];
  function t(en, zh) {
    const pair = { en, zh };
    bilingual.push(pair);
    return pair;
  }
  const book = 'https://www.gutenberg.org/files/164/164-h/164-h.htm';
  const stops = [
    {
      name: t('Pacific window', '太平洋的舷窗'),
      caption: t('Watch the fish cross the lit glass.', '看鱼群游过灯光照亮的舷窗。'),
      place: t('Pacific', '太平洋'), x: 28, y: 86, anchor: 'chap13', start: 'aronnax',
      id: t('Part I · Chapter XIII', '第一部 · 第十三章'),
      title: t('The Black River', '黑潮'),
      transition: t('The Nautilus follows the Black Current in the Pacific. Aronnax hears panels slide in the saloon.',
        '鹦鹉螺号在太平洋沿黑潮航行。阿龙纳斯在客厅里听见铁板滑动。'),
      clues: [t('Pacific current', '太平洋的海流'), t('Two lit windows', '两扇亮起的舷窗')],
      aronnax: {
        kind: t('Aronnax · What he sees', '阿龙纳斯 · 亲眼所见'),
        summary: t('Aronnax sees electric light on the water after the iron shutters slide open.',
          '铁板滑开后，阿龙纳斯看见电灯照亮了海水。'),
        excerpt: t('“two oblong openings”', '“两个长方形的开口”'),
        note: t('Aronnax gives the shape of the openings. His view changes as the panels slide back.',
          '阿龙纳斯写出了开口的形状。铁板滑开，他才看见外面的海水。'),
        slip: t('Pacific · Lit windows', '太平洋 · 灯光下的舷窗')
      },
      nemo: {
        kind: t('Nemo · A depth report', '尼摩 · 报告深度'),
        summary: t('Nemo gives Aronnax the heading and depth. He points out the maps for following the voyage.',
          '尼摩报出航向和深度，叫阿龙纳斯对照海图看航程。'),
        excerpt: t('“our depth is twenty-six fathoms”', '“我们现在的深度是二十六英寻”'),
        note: t('Aronnax records Nemo’s words. The depth belongs to this moment of the voyage.',
          '阿龙纳斯记下尼摩的话。这是潜艇当时的深度。'),
        slip: t('Pacific · Depth report', '太平洋 · 深度报告')
      }
    },
    {
      name: t('Red Sea', '红海'),
      caption: t('Look at the coast above the water.', '看海面上方的海岸。'),
      place: t('Red Sea', '红海'), x: 114, y: 70, anchor: 'chap27', start: 'nemo',
      id: t('Part II · Chapter IV', '第二部 · 第四章'),
      title: t('The Red Sea', '红海'),
      transition: t('As the Nautilus heads north in the Red Sea, Nemo tells Aronnax about a passage ahead.',
        '鹦鹉螺号沿红海北上。尼摩告诉阿龙纳斯，前面有条水下通道。'),
      clues: [t('Suez ahead', '前方是苏伊士'), t('Nemo names a tunnel', '尼摩说起一条隧道')],
      aronnax: {
        kind: t('Aronnax · His reply', '阿龙纳斯 · 当时的反应'),
        summary: t('Aronnax expects the strip of land at Suez to block the boat. Nemo suggests going underneath.',
          '阿龙纳斯以为苏伊士的地峡挡住了去路。尼摩说可以从下面走。'),
        excerpt: t('“Beneath it?”', '“从下面走？”'),
        note: t('That short reply records Aronnax’s surprise. The reader learns of the passage when he does.',
          '这句短话写出阿龙纳斯的惊讶。读者和他同时听说这条通道。'),
        slip: t('Red Sea · A surprised reply', '红海 · 惊讶的追问')
      },
      nemo: {
        kind: t('Nemo · A claim', '尼摩 · 关于隧道的说法'),
        summary: t('Nemo says his Arabian Tunnel leads under Suez to the Mediterranean side.',
          '尼摩说，阿拉伯隧道从苏伊士下方通向地中海一侧。'),
        excerpt: t('“Or beneath it”', '“或者从下面走”'),
        note: t('This is Nemo’s account of the route. At this point, Aronnax has only heard about it.',
          '这是尼摩对路线的说法。此时阿龙纳斯只是听说这条隧道。'),
        slip: t('Red Sea · Tunnel claim', '红海 · 尼摩说有隧道')
      }
    },
    {
      name: t('Arabian Tunnel', '阿拉伯隧道'),
      caption: t('Follow the light along the rock walls.', '顺着灯光看两侧的石壁。'),
      place: t('Fictional tunnel', '虚构的隧道'), x: 194, y: 50, anchor: 'chap28', start: 'aronnax',
      id: t('Part II · Chapter V', '第二部 · 第五章'),
      title: t('The Arabian Tunnel', '阿拉伯隧道'),
      transition: t('Nemo brings Aronnax into the pilot’s cabin. Later that night, Nemo takes the wheel.',
        '尼摩带阿龙纳斯进舵室。当天夜里，尼摩亲自掌舵。'),
      clues: [t('A dark passage', '幽暗的通道'), t('Light racing along the walls', '掠过石壁的灯光')],
      aronnax: {
        kind: t('Aronnax · What he sees', '阿龙纳斯 · 亲眼所见'),
        summary: t('Aronnax watches the boat enter a dark passage. The lamp makes bright streaks along its walls.',
          '阿龙纳斯看见潜艇驶入幽暗的通道。电灯在石壁上划出亮线。'),
        excerpt: t('“black and deep”', '“黑而深”'),
        note: t('The walls show that the boat entered a rocky passage in the novel. They give no coordinates.',
          '石壁说明潜艇在小说中驶进了岩石通道。文中这处描写没有给出坐标。'),
        slip: t('Tunnel · Rock walls', '隧道 · 灯光照过石壁')
      },
      nemo: {
        kind: t('Nemo · Names the sea', '尼摩 · 说出到达的海域'),
        summary: t('Nemo leaves the wheel and names the sea they have reached.',
          '尼摩离开舵轮，说出他们到达的海域。'),
        excerpt: t('“The Mediterranean!”', '“地中海！”'),
        note: t('Read the opening of Chapter VI. Aronnax’s sighting at dawn gives another clue about the exit.',
          '接着读第六章开头。阿龙纳斯在清晨的见闻为出口位置补了一条线索。'),
        slip: t('Tunnel · Arrival announced', '隧道 · 尼摩报出海域')
      }
    },
    {
      name: t('Sunken city', '沉没的城'),
      caption: t('Look below the glow for fallen columns.', '看亮光下倒塌的石柱。'),
      place: t('Fictional Atlantis site', '小说中的亚特兰蒂斯'), x: 292, y: 31, anchor: 'chap32', start: 'aronnax',
      id: t('Part II · Chapter IX', '第二部 · 第九章'),
      title: t('A Vanished Continent', '消失的大陆'),
      transition: t('In the Atlantic, Aronnax follows Nemo on foot. A volcano lights the ruins below.',
        '在大西洋海底，阿龙纳斯跟着尼摩步行。火山的光照亮了下方的遗迹。'),
      clues: [t('A glowing underwater volcano', '发亮的海底火山'), t('A name written on rock', '写在岩石上的地名')],
      aronnax: {
        kind: t('Aronnax · What he sees', '阿龙纳斯 · 亲眼所见'),
        summary: t('Aronnax describes broken arches and fallen columns under the water.',
          '阿龙纳斯写下水下残破的拱门和倒塌的石柱。'),
        excerpt: t('“its temples fallen”', '“神庙已经倒塌”'),
        note: t('The ruins are what he reports seeing. Their name comes from a clue Nemo gives next.',
          '遗迹是他写下的见闻。遗迹的名字来自尼摩随后给出的提示。'),
        slip: t('Sunken city · Ruins', '沉没的城 · 水下遗迹')
      },
      nemo: {
        kind: t('Nemo · A written clue', '尼摩 · 写下的提示'),
        summary: t('Nemo writes the name on a piece of black rock. Aronnax recognizes it from Plato’s story.',
          '尼摩在黑色岩石上写下地名。阿龙纳斯认出这是柏拉图故事里的地方。'),
        excerpt: t('“ATLANTIS”', '“亚特兰蒂斯”'),
        note: t('The name identifies the city for Aronnax. Keep its chart marker open for a site in fiction.',
          '这个名字让阿龙纳斯认出城址。图上的空心标记表示这是小说里的地点。'),
        slip: t('Sunken city · Name on rock', '沉没的城 · 岩石上的地名')
      }
    }
  ];

  const copy = {
    pause: t('Pause motion', '暂停动画'),
    resume: t('Resume motion', '继续动画'),
    replay: t('Replay opening', '重播开场'),
    returnOpening: t('Return to the Pacific', '回到太平洋'),
    pin: t('Pin this slip', '收藏这张资料卡'),
    unpin: t('Remove this slip', '取消收藏'),
    pinned: t('Slip added under its source.', '资料卡已按来源归档。'),
    unpinned: t('Slip removed from the log.', '这张资料卡已从笔记移除。'),
    reset: t('Returned to the opening. The pinned slips and tunnel revision were cleared.',
      '已回到开场，清空收藏的资料卡和隧道笔记的修改。'),
    compared: t('Read the chapter details', '查看篇章细节'),
    hideComparison: t('Hide chapter details', '收起篇章细节'),
    apply: t('Use the revised note', '采用修改稿'),
    undo: t('Return to the first note', '恢复初稿'),
    beforeLabel: t('Before the crossing', '穿越之前'),
    afterLabel: t('After reading Chapters V–VI', '读完第五、六章后'),
    before: t('Nemo says there is a tunnel under Suez. Aronnax has only heard the account.',
      '尼摩说苏伊士下方有条隧道。阿龙纳斯此时只是听说。'),
    after: t('Aronnax sees the tunnel walls, then the coast near Pelusium. His account supports the crossing in the novel.',
      '阿龙纳斯先看到隧道石壁，后来又看到佩卢西乌姆一带的海岸。他的见闻为小说中的穿越经过提供了依据。'),
    standard: t('Georgia ELA 7.T.T.1 / 7.T.T.1.a · Chinese Language Arts 7B, Classics Guide, Twenty Thousand Leagues Under the Seas: Rapid Reading',
      '佐治亚州英语语言艺术 7.T.T.1 / 7.T.T.1.a · 统编语文七年级下册，名著导读《海底两万里》快速阅读'),
    illustration: t('Nemo holds a sextant on the Nautilus deck', '尼摩在鹦鹉螺号甲板上手持六分仪'),
    printUnavailable: t('The print could not load. The Wikimedia Commons record is below.', '插图加载失败。下方可查阅维基共享资源的原图。'),
    audioUnavailable: t('If audio does not play, read the excerpt above.', '如果没有声音，可以直接读上面的引文。'),
    measureControl: t('Measurement view', '选择测量方向'),
    title: t('Aronnax’s Nautilus Reading Log', '《海底两万里》的航程阅读笔记')
  };
  const measures = {
    distance: {
      caption: t('The arrow follows the travel path.', '箭头沿着航线。'),
      value: t('20,000 leagues', '两万里格'),
      note: t('A league is an old unit of distance. Its length varied. The title counts distance traveled underwater.',
        '里格是旧时的长度单位，各地的标准不同。书名说的是水下航行的路程。')
    },
    depth: {
      caption: t('The arrow drops from the surface.', '箭头从海面竖直向下。'),
      value: t('26 fathoms ≈ 48 m', '26 英寻，约 48 米'),
      note: t('One fathom is about 1.83 meters. Multiply by 26 to get about 48 meters.',
        '一英寻约等于 1.83 米。乘以 26，约为 48 米。')
    }
  };

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const viewport = $('#viewport');
  const bookmark = $('#bookmark');
  const print = $('#nemo-print');
  const stopButtons = $$('#stop-buttons button');
  const scenes = $$('.sea-scene');
  const sourceButtons = { aronnax: $('#view-aronnax'), nemo: $('#view-nemo') };
  const pins = new Set();
  let current = 0;
  let source = stops[0].start;
  let closeRead = false;
  let paused = false;
  let inView = true;
  let compared = false;
  let revised = false;
  let measure = 'distance';
  let pinStatus = null;
  let drag = null;
  let audioHint = false;
  let printFailed = false;

  function show(id, pair) {
    $(id).textContent = pair ? L(pair) : '';
  }

  function renderStop(index = current) {
    const stop = stops[index];
    scenes.forEach((scene, i) => scene.classList.toggle('is-current', i === index));
    viewport.classList.toggle('previewing', index !== current);
    stopButtons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    const ship = $('#chart-ship');
    ship.style.setProperty('--x', stop.x + 'px');
    ship.style.setProperty('--y', stop.y + 'px');
    bookmark.value = index;
    bookmark.setAttribute('aria-valuetext', L(stop.place));
    $('#step-count').value = (index + 1) + ' / ' + stops.length;
    show('#scene-name', stop.name);
    show('#scene-caption', stop.caption);
    show('#chapter-id', stop.id);
    show('#chapter-title', stop.title);
    show('#transition', stop.transition);
    show('#clue-one', stop.clues[0]);
    show('#clue-two', stop.clues[1]);
    $('#chapter-link').href = book + '#' + stop.anchor;
    renderSlip(index, index === current ? source : stop.start);
  }

  function renderSlip(index = current, voice = source) {
    const slip = stops[index][voice];
    const pinned = pins.has(index + '/' + voice);
    Object.entries(sourceButtons).forEach(([key, button]) => {
      button.setAttribute('aria-pressed', String(voice === key));
    });
    $('#skim').setAttribute('aria-pressed', String(!closeRead));
    $('#reread').setAttribute('aria-pressed', String(closeRead));
    $('#close-read').hidden = !closeRead;
    show('#source-kind', slip.kind);
    show('#source-summary', slip.summary);
    show('#excerpt', slip.excerpt);
    show('#reading-note', slip.note);
    show('#pin', pinned ? copy.unpin : copy.pin);
    $('#pin').setAttribute('aria-pressed', String(pinned));
    show('#pin-status', index === current ? pinStatus : null);
    $('#audio-status').hidden = !audioHint || index !== current;
    show('#audio-status', audioHint ? copy.audioUnavailable : null);
  }

  function renderPins() {
    $('#pin-count').value = pins.size + ' / ' + (stops.length * 2);
    for (const key of Object.keys(sourceButtons)) {
      const list = $('#' + key + '-pins');
      list.replaceChildren();
      stops.forEach((stop, index) => {
        if (!pins.has(index + '/' + key)) return;
        const entry = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = L(stop[key].slip);
        button.onclick = () => selectStop(index, { voice: key, reread: true, focus: true });
        entry.append(button);
        list.append(entry);
      });
      $('#' + key + '-empty').hidden = list.childElementCount > 0;
    }
  }

  function selectStop(index, { voice = stops[index].start, reread = closeRead, focus = false } = {}) {
    if (index === current && voice === source && reread === closeRead && !focus) {
      renderStop();
      return;
    }
    Lab.stopSpeech();
    const moved = current !== index;
    current = index;
    source = voice;
    closeRead = reread;
    pinStatus = null;
    audioHint = false;
    viewport.classList.remove('opening');
    renderStop();
    if (moved && !focus) show('#voyage-status', stops[current].name);
    if (focus) $('#chapter-title').focus();
  }

  function renderMotion() {
    const off = reduced.matches || paused || !inView || document.hidden;
    viewport.classList.toggle('is-paused', off);
    $('#motion').hidden = reduced.matches;
    show('#motion', paused ? copy.resume : copy.pause);
    show('#replay', reduced.matches ? copy.returnOpening : copy.replay);
  }

  function opening() {
    selectStop(0, { reread: false });
    Lab.stopSpeech();
    pinStatus = null;
    audioHint = false;
    renderSlip();
    viewport.classList.remove('opening');
    paused = false;
    renderMotion();
    if (!reduced.matches) {
      // Flush the removed animation before restarting the two shutters.
      viewport.getBoundingClientRect();
      viewport.classList.add('opening');
    }
  }

  function renderRevision() {
    $('#comparison').hidden = !compared;
    $('#compare').setAttribute('aria-expanded', String(compared));
    show('#compare', compared ? copy.hideComparison : copy.compared);
    show('#apply-note', revised ? copy.undo : copy.apply);
    show('#revision-label', revised ? copy.afterLabel : copy.beforeLabel);
    show('#current-note', revised ? copy.after : copy.before);
    $('.chart-ink').classList.toggle('revised', revised);
    $('#chart-revision').hidden = !revised;
    $('#back-to-note').hidden = !revised;
  }

  function renderMeasure() {
    $('#measure-art').dataset.mode = measure;
    for (const key of Object.keys(measures)) {
      $('#' + key).setAttribute('aria-pressed', String(measure === key));
    }
    const view = measures[measure];
    show('#measure-caption', view.caption);
    show('#measure-value', view.value);
    show('#measure-note', view.note);
    $('#measure-controls').setAttribute('aria-label', L(copy.measureControl));
  }

  const note = $('#own-note');
  const drafts = { en: '', zh: '' };
  note.addEventListener('input', () => { drafts[Lab.lang] = note.value; });

  bookmark.addEventListener('input', () => {
    const index = Number(bookmark.value);
    if (!drag) selectStop(index);
    else renderStop(drag.cancelled ? current : index);
  });
  bookmark.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) drag = { id: event.pointerId, cancelled: false };
  });
  function finishDrag(event) {
    if (!drag || (event.type !== 'blur' && event.pointerId !== drag.id)) return;
    const commit = event.type === 'pointerup' && !drag.cancelled;
    drag = null;
    const index = Number(bookmark.value);
    if (commit && index !== current) selectStop(index);
    else renderStop();
  }
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  window.addEventListener('blur', finishDrag);
  bookmark.addEventListener('lostpointercapture', finishDrag);
  bookmark.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drag) {
      drag.cancelled = true;
      renderStop();
    }
  });
  stopButtons.forEach((button, i) => {
    button.onclick = () => { if (i !== current) selectStop(i); };
  });
  Object.entries(sourceButtons).forEach(([key, button]) => {
    button.onclick = () => {
      Lab.stopSpeech();
      source = key;
      pinStatus = null;
      audioHint = false;
      renderSlip();
    };
  });
  $('#skim').onclick = () => { Lab.stopSpeech(); closeRead = false; renderSlip(); };
  $('#reread').onclick = () => { closeRead = true; renderSlip(); };
  $('#listen-excerpt').onclick = () => {
    audioHint = !window.speechSynthesis;
    renderSlip();
    Lab.speak(L(stops[current][source].excerpt));
  };
  $('#pin').onclick = () => {
    const key = current + '/' + source;
    if (pins.delete(key)) pinStatus = copy.unpinned;
    else {
      pins.add(key);
      pinStatus = copy.pinned;
    }
    renderSlip();
    renderPins();
  };
  $('#motion').onclick = () => { paused = !paused; renderMotion(); };
  reduced.addEventListener('change', () => {
    if (reduced.matches) viewport.classList.remove('opening');
    renderMotion();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      renderMotion();
    }).observe(viewport);
  }
  document.addEventListener('visibilitychange', renderMotion);
  $('#replay').onclick = opening;
  $('#reset').onclick = () => {
    pins.clear();
    compared = false;
    revised = false;
    measure = 'distance';
    $('#zoom-print').setAttribute('aria-pressed', 'false');
    opening();
    pinStatus = copy.reset;
    renderSlip();
    renderPins();
    renderRevision();
    renderMeasure();
  };
  $('#compare').onclick = () => { compared = !compared; renderRevision(); };
  $('#apply-note').onclick = () => { revised = !revised; renderRevision(); };
  $('#go-claim').onclick = () => selectStop(1, { voice: 'nemo', reread: true, focus: true });
  $('#go-crossing').onclick = () => selectStop(2, { voice: 'aronnax', reread: true, focus: true });
  Object.keys(measures).forEach(key => {
    $('#' + key).onclick = () => { measure = key; renderMeasure(); };
  });
  $('#zoom-print').onclick = event => {
    const button = event.currentTarget;
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  };
  function showMissingPrint() {
    printFailed = true;
    print.hidden = true;
    $('#zoom-print').hidden = true;
    show('#print-window', copy.printUnavailable);
  }
  print.addEventListener('error', showMissingPrint);
  if (print.complete && !print.naturalWidth) showMissingPrint();

  function localize() {
    const crumb = $('.lab-nav .crumb');
    $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
    $('.lab-lang [data-lang="en"]')?.setAttribute('aria-label', Lab.lang === 'zh' ? '英文' : 'English');
    if (Lab.subject) crumb?.querySelector('a')?.setAttribute('aria-label', L(Lab.subject));
    if (crumb && !Lab.topic) {
      const title = crumb.querySelector('.t') || document.createElement('span');
      title.className = 't';
      title.textContent = '/ ' + L(copy.title);
      if (!title.isConnected) crumb.append(title);
      document.title = L(copy.title) + ' · ' + L(Lab.UI.home);
    }
    const footer = $('.lab-footer p');
    if (footer) footer.textContent = L(copy.standard);
    print.alt = L(copy.illustration);
    if (printFailed) show('#print-window', copy.printUnavailable);
    note.value = drafts[Lab.lang] || '';
    show('#voyage-status', null);
    renderStop(drag ? Number(bookmark.value) : current);
    renderPins();
    renderMotion();
    renderRevision();
    renderMeasure();
  }
  Lab.onLang(localize);

  const quiz = [
    [t('Who tells the story as “I”?', '小说里用“我”讲述航程的是谁？'),
      t('Aronnax', '阿龙纳斯'), t('Nemo', '尼摩'), t('Ned Land', '尼德·兰'),
      t('Aronnax narrates. He can also quote other people, including Nemo.', '阿龙纳斯是叙述者。他也会引述尼摩等人的话。')],
    [t('Which two clues place the opening window scene?', '哪两条线索能定位开场的舷窗一幕？'),
      t('Pacific current and two lit windows', '太平洋的海流和两扇亮起的舷窗'), t('Suez and a tunnel entrance', '苏伊士和隧道入口'), t('A glowing volcano and fallen columns', '发亮的火山和倒塌的石柱'),
      t('In “The Black River” the boat follows a Pacific current. The saloon shutters then open.', '《黑潮》里，潜艇沿太平洋的一股海流航行。随后，客厅的窗板打开。')],
    [t('How should the Red Sea tunnel note begin?', '红海一章的隧道笔记怎样开头合适？'),
      t('Nemo says there is a passage under Suez.', '尼摩说，苏伊士下方有条通道。'), t('Aronnax has just crossed the tunnel.', '阿龙纳斯刚刚穿过隧道。'), t('Ned maps the exact tunnel route.', '尼德画出隧道的精确路线。'),
      t('In Chapter IV, the tunnel’s location comes from Nemo’s account. The crossing comes later.', '第四章里，隧道的位置来自尼摩的口述。穿越发生在后面。')],
    [t('Which later detail supports the crossing in the story?', '后文哪条线索支持小说中的穿越经过？'),
      t('Aronnax sees light streak along the passage walls.', '阿龙纳斯看见灯光掠过通道的石壁。'), t('Aronnax sees fish through a Pacific window.', '阿龙纳斯透过太平洋航段的舷窗看见鱼。'), t('Nemo holds a sextant above the water.', '尼摩在海面上方拿着六分仪。'),
      t('Chapter V adds what Aronnax sees from the pilot’s cabin. Chapter VI adds a view of the coast.', '第五章补上舵室里的见闻。第六章又写到看见的海岸。')],
    [t('What do the twenty thousand leagues in the title count?', '书名中的“两万里”指什么？'),
      t('Distance traveled underwater', '水下航行的路程'), t('Depth below the sea surface', '海面以下的深度'), t('The number of fish seen', '看见的鱼的数量'),
      t('The title counts travel along a route. A depth measures down from the surface to the boat.', '书名说的是沿航线走过的路程。深度从海面向下量到潜艇所在的位置。')],
    [t('How should the chart mark the ruins Nemo calls Atlantis?', '尼摩称为亚特兰蒂斯的遗迹，该怎样标在图上？'),
      t('With an open marker for a fictional site', '用空心标记表示小说中的地点'), t('With a solid pin for a verified coordinate', '用实心标记表示已核实的坐标'), t('As the Red Sea stop', '把它标成红海一站'),
      t('The novel supplies a name for the ruins. The name gives no verified position.', '小说给出了遗迹的名字。这个名字无法确定真实的位置。')],
    [t('How can you quickly find the chapter where the boat enters the tunnel?', '怎样较快找到潜艇驶入隧道的篇章？'),
      t('Skim chapter titles and transitions.', '略读篇名和情节衔接处。'), t('Read every fish name first.', '先细读书里每一种鱼的名字。'), t('Read the cover again.', '再读一遍封面。'),
      t('Skimming helps you locate an episode. Reread the key passage to check who reports what.', '略读能帮助定位情节。找到后重读关键片段，确认是谁说的、说了什么。')],
    [t('Why does Verne place Nemo’s account one chapter before the crossing?', '凡尔纳为什么让尼摩提前一章说起隧道？'),
      t('Readers can wait with Aronnax to see whether the passage works.', '读者可以和阿龙纳斯一起等着，看通道能否通过。'), t('Readers learn the precise tunnel coordinates immediately.', '读者能立刻知道隧道的精确坐标。'), t('The crossing is told twice by the same witness.', '同一个目击者把穿越经过讲了两遍。'),
      t('Readers hear about the tunnel first. Waiting to see the crossing builds suspense.', '读者先听说有隧道，要等到下一章才知道能不能通过。这段等待形成了悬念。')]
  ].map(([q, correct, wrongA, wrongB, explain]) => ({
    q, options: [correct, wrongA, wrongB], answer: 0, explain
  }));

  const pairs = ({ en, zh }) => [[en, 'en'], [zh, 'zh']];
  const staticTexts = $$('main [data-zh]').flatMap(el => pairs({
    en: el.textContent, zh: el.dataset.zh
  }));
  const credit = $$('.engraving figcaption [data-zh]');
  t(credit.map(el => el.textContent).join(' '), credit.map(el => el.dataset.zh).join(' '));
  $$('.chapter-track li').forEach(item => {
    const labels = $$('[data-zh]', item);
    t(labels.map(el => el.textContent).join(' '), labels.map(el => el.dataset.zh).join(' '));
  });
  stops.forEach(stop => t(stop.name.en + ' ' + stop.caption.en, stop.name.zh + stop.caption.zh));
  $$('[data-nav]').forEach(el => t(el.dataset.nav, el.dataset.navZh));
  quiz.forEach(({ options, answer }) => {
    const correct = options[answer];
    t(Lab.UI.wrong.en + correct.en, Lab.UI.wrong.zh + correct.zh);
  });
  Lab.readAll(() => [
    ...staticTexts,
    ...bilingual.flatMap(pairs),
    ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].flatMap(pairs)
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(quiz.flatMap(q => [q.q, ...q.options, q.explain].flatMap(pairs)));
  }

  Lab.ready(() => {
    opening();
    const quizBox = $('#quiz');
    Lab.quiz(quizBox, quiz, { count: quiz.length });
    const question = $('.qtext', quizBox);
    const next = $('.qnext', quizBox);
    question.tabIndex = -1;
    $('.feedback', quizBox).setAttribute('role', 'status');
    quizBox.addEventListener('click', event => {
      if (event.target.closest('.opt') && event.detail === 0) next.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
  });
})();
