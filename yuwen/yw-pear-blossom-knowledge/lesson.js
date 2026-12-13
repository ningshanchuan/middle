(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const words = [];
  const bilingual = (en, zh) => {
    const pair = {en, zh};
    words.push(pair);
    return pair;
  };
  const text = Lab.L;
  const source = 'https://www.pep.com.cn/xw/zt/hd/ywsd/sfsd/7x/201806/t20180629_1925958.shtml';
  const setText = (id, pair) => { $(id).textContent = text(pair); };
  const ui = {
    lessonTitle: bilingual('Clues to the Hut’s Caretakers', '《驿路梨花》里谁照料小屋'),
    pause: bilingual('Pause petals', '暂停花瓣飘动'),
    resume: bilingual('Resume petals', '继续播放花瓣'),
    narrator: bilingual('Narrator’s view', '“我”的视角'),
    elder: bilingual('The elder’s view', '瑶族老人的视角'),
    narratorName: bilingual('The narrator', '“我”'),
    laoYuName: bilingual('Lao Yu', '老余'),
    elderName: bilingual('The Yao elder', '瑶族老人'),
    girlName: bilingual('The girl at the front', '领头的姑娘'),
    observe: bilingual('Observation', '观察'),
    infer: bilingual('Inference', '推想'),
    report: bilingual('Reported account', '转述'),
    pin: bilingual('Pin clue', '固定线索'),
    pinned: bilingual('Clue pinned.', '已固定线索。'),
    remove: bilingual('Unpin', '取消固定'),
    removed: bilingual('Clue unpinned.', '已取消固定。'),
    attach: bilingual('Attach passage', '贴上出处'),
    detach: bilingual('Remove reference', '移除后文出处'),
    attached: bilingual('Later passage attached.', '已贴上后文出处。'),
    detached: bilingual('Reference removed.', '已移除后文出处。'),
    sourceJump: bilingual('Return to the source scene', '回到出处所在的一幕'),
    empty: bilingual('Pinned clues will appear here.', '固定的线索会显示在这里。'),
    cleared: bilingual('Board reset.', '线索板已重置。'),
    early: bilingual('Read on for a later account.', '继续往下读，后面还有人讲起小屋的事。'),
    summaryLabel: bilingual('Find this passage at People’s Education Press', '在人教社页面找这一段'),
    photoAlt: {en: 'White pear blossoms with reddish stamens', zh: '白色梨花，花蕊的顶端发红'}
  };

  const scenes = [
    {
      title: bilingual('At the door', '小屋门前'),
      action: bilingual('Open the door', '推开小屋的门'),
      summary: bilingual('Lao Yu shines his flashlight on two words written in charcoal. The room is dark.',
        '老余用电筒一照，门板上有两个炭写的字。屋里没有灯。'),
      quote: bilingual('“Come in!”', '“请进！”'),
      gloss: bilingual('The words welcome a traveler. At this point, the writer’s name is unknown.',
        '门上的字欢迎过路人。读到这里，还不知道是谁写的。'),
      anchor: '白木门板上用黑炭写着两个字',
      viewpoint: [
        bilingual('I can see the writing on the door.', '我看得见门上的字。'),
        bilingual('The elder is away when the two travelers arrive.', '两人到达时，老人还没来。')
      ]
    },
    {
      title: bilingual('A visitor brings rice', '扛米的来客'),
      action: bilingual('See the mark on the door', '看门背后的记号'),
      summary: bilingual('The travelers find water and rice. Lao Yu guesses that a forest guard lives here. A Yao elder arrives with rice. The travelers thank him.',
        '屋里备有水和米。老余猜主人是个守山护林的老人。一位瑶族老人扛米进来，两人连忙道谢。'),
      quote: bilingual('“The ‘host’ was back.”', '“主人”回来了。'),
      gloss: bilingual('The quotation marks around “host” mark the travelers’ assumption. The elder explains that he is passing through too.',
        '“主人”打了引号，这是两人的推想。老人解释，自己也是过路人。'),
      anchor: '我和老余同时抓住老人的手',
      viewpoint: [
        bilingual('I take the visitor for the host. His reply clears up my mistake.', '我把来客当成主人。他一开口，我才知道认错了。'),
        bilingual('I came to bring grain. These two travelers think I live here.', '我是来送粮的。两位过路人以为我住在这里。')
      ]
    },
    {
      title: bilingual('The feather and red cloth', '白羽毛和红布'),
      action: bilingual('Read on to morning', '读到第二天早晨'),
      summary: bilingual('The elder once used the shelter. He left a white feather on red cloth to show he had been there.',
        '老人曾在这里歇脚。他在门背后留下红布和白羽毛，表示自己来过。'),
      quote: bilingual('“a Hani girl called Lihua”', '“名叫梨花的哈尼小姑娘”'),
      gloss: bilingual('A muleteer guides animals carrying loads. A muleteer told the elder about Lihua, a Hani girl who wanted to help travelers.',
        '赶马人赶着驮货的牲口走山路。老人听赶马人说，哈尼族姑娘梨花想帮助过路人。'),
      anchor: '一根白羽毛钉在红布上',
      viewpoint: [
        bilingual('I see the feather. I learn the girl’s name from the elder’s account.', '我看见了羽毛。姑娘的名字是听老人说的。'),
        bilingual('I left the feather myself. I heard about Lihua from the muleteer.', '羽毛是我留下的。梨花的事是我听赶马人说的。')
      ]
    },
    {
      title: bilingual('The girls arrive', '姑娘们来了'),
      action: bilingual('Hear the girl’s account', '听领头的姑娘讲述'),
      summary: bilingual('The travelers mend the hut with the elder. Hani girls arrive. The narrator takes the girl at the front for Lihua.',
        '两人和老人一起修葺小屋。这时来了一群哈尼族姑娘。“我”以为领头的就是梨花。'),
      quote: bilingual('“She must be Lihua.”', '“她一定是梨花。”'),
      gloss: bilingual('The elder bows and thanks the girls for building the hut. His thanks reveal a guess of his own.',
        '老人鞠躬，感谢她们盖了小屋。道谢的话也说出了老人的推想。'),
      anchor: '我们正在劳动，突然梨树丛中闪出了一群哈尼小姑娘',
      viewpoint: [
        bilingual('I can see the girl at the front. I have heard the name Lihua.', '我看见了领头的姑娘。先前听老人说过梨花这个名字。'),
        bilingual('I thank the girls. I believe they built the shelter.', '我向姑娘们道谢。我以为小屋是她们盖的。')
      ]
    },
    {
      title: bilingual('The builders and the sisters', '建屋的人和姐妹俩'),
      action: bilingual('Return to the door', '回到小屋门前'),
      summary: bilingual('Soldiers of the People’s Liberation Army built the hut after getting caught in rain overnight. Lihua began caring for it. Her younger sister took over after Lihua moved away.',
        '解放军战士夜里遇上大雨，第二天盖起小屋。梨花常来照料。她出嫁后，妹妹接着照管。'),
      quote: bilingual('“The soldiers built the hut.”', '“房子是解放军叔叔盖的。”'),
      gloss: bilingual('The girl at the front tells the story of the hut. Lihua is her older sister.',
        '领头的姑娘讲了小屋的来历。梨花是她的姐姐。'),
      anchor: '接着，小姑娘向我们讲述了房子的来历',
      viewpoint: [
        bilingual('I can now connect the name Lihua to the girl’s older sister.', '我这才知道，梨花是领头姑娘的姐姐。'),
        bilingual('I learn who built the hut and who has been caring for it.', '我听明白了谁盖了小屋，谁在照料它。')
      ]
    }
  ];

  const clues = [
    {
      id: 'door', step: 0, who: 'narrator', kind: ui.observe,
      claim: bilingual('There are welcoming words on the door.', '门上写着欢迎来客的字。')
    },
    {
      id: 'guard', step: 1, who: 'laoYu', kind: ui.infer,
      claim: bilingual('A forest guard might live here.', '主人可能是个守山护林的老人。'),
      evidence: {
        step: 4, anchor: '接着，小姑娘向我们讲述了房子的来历',
        label: bilingual('Scene 5 · The girl explains the hut’s history', '第5幕 · 姑娘交代小屋的来历'),
        note: bilingual('The girl describes a shelter built for travelers. Lihua came by regularly to care for it.', '姑娘说，小屋是给过路人避风雨的。梨花常来照料。')
      }
    },
    {
      id: 'host', step: 1, who: 'narrator', kind: ui.infer,
      claim: bilingual('The man who brings rice must be the host.', '扛米进来的老人是主人。'),
      evidence: {
        step: 1, anchor: '我不是主人，也是过路人呢',
        label: bilingual('Scene 2 · The elder explains why he’s there', '第2幕 · 老人说明来意'),
        note: bilingual('The elder says he is also a traveler. He came back to bring grain.', '老人说自己也是过路人，这回特意送粮来。')
      }
    },
    {
      id: 'lihuaq', step: 2, who: 'elder', kind: ui.report,
      claim: bilingual('A muleteer says Lihua wants to help travelers.', '赶马人说，梨花想帮助过路人。'),
      evidence: {
        step: 4, anchor: '常常趁砍柴、拾菌子、找草药的机会来照料这小茅屋',
        label: bilingual('Scene 5 · The girl tells how her sister helped', '第5幕 · 姑娘讲述姐姐怎样照料小屋'),
        note: bilingual('The sister’s account confirms that Lihua visited the hut to care for it.', '妹妹说，梨花常来照料小屋。这件事印证了赶马人的话。')
      }
    },
    {
      id: 'name', step: 3, who: 'narrator', kind: ui.infer,
      claim: bilingual('The girl at the front must be Lihua.', '领头的姑娘一定是梨花。'),
      evidence: {
        step: 4, anchor: '前几年出嫁到山那边了',
        label: bilingual('Scene 5 · The girl explains where Lihua went', '第5幕 · 姑娘说明梨花的去向'),
        note: bilingual('The girl explains that Lihua moved away after marrying. She is Lihua’s younger sister.', '姑娘说梨花已出嫁。领头的姑娘是梨花的妹妹。')
      }
    },
    {
      id: 'builder', step: 3, who: 'elder', kind: ui.infer,
      claim: bilingual('The girls built the hut.', '小屋是姑娘们盖的。'),
      evidence: {
        step: 4, anchor: '房子是解放军叔叔盖的',
        label: bilingual('Scene 5 · The girl names the builders', '第5幕 · 姑娘说出谁盖了小屋'),
        note: bilingual('The girl names the soldiers. She says they built the hut to shelter travelers.', '姑娘说，解放军战士盖屋是为了方便过路人。')
      }
    },
    {
      id: 'soldiers', step: 4, who: 'girl', kind: ui.report,
      claim: bilingual('Soldiers built the shelter for travelers.', '解放军战士为过路人盖了小屋。')
    }
  ];

  const history = [
    {step: 4, label: bilingual('Soldiers build the hut after a night in the rain.', '解放军战士夜里淋了雨，盖起小屋。')},
    {step: 4, label: bilingual('Lihua begins to care for the hut.', '梨花开始照料小屋。')},
    {step: 1, label: bilingual('The elder brings rice to the hut.', '瑶族老人扛米送到小屋。')},
    {step: 3, label: bilingual('The travelers and the elder mend the hut.', '“我”、老余和瑶族老人修葺小屋。')}
  ];
  const orderNotes = [
    bilingual('We see the rice delivery and repairs before we hear how the hut was built.', '读者先看到送米、修屋，后来才听到小屋的来历。'),
    bilingual('The soldiers built the hut over ten years before the travelers found it. Lihua began caring for it soon after.', '“我”发现小屋前十多年，小屋就盖起来了。不久，梨花开始照料小屋。')
  ];
  const poemLine = bilingual('“Pear blossoms bloom all along the post road.”', '“驿路梨花处处开”');
  const meanings = [
    bilingual('The travelers find the hut beside white pear blossoms. Lihua is also a girl’s name. It means “pear blossom.”',
      '“我”和老余在梨树林旁找到小屋。“梨花”也是哈尼族姑娘的名字。'),
    bilingual('The narrator recalls this line by Lu You, a Song dynasty poet. By then, we know how several people kept the shelter ready for travelers.',
      '结尾引用了宋代诗人陆游的这句诗。读到这里，我们已经知道有哪些人帮忙照料小屋。')
  ];

  const people = {
    narrator: ui.narratorName,
    laoYu: ui.laoYuName,
    elder: ui.elderName,
    girl: ui.girlName
  };
  const pinned = new Set();
  const references = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 0;
  let viewpoint = 0;
  let paused = false;
  let order = 0;
  let meaning = 0;
  let boardMessage = null;
  let scrub = null;

  function passageLink(anchor) {
    return source + '#:~:text=' + encodeURIComponent(anchor);
  }

  function element(tag, pair, className) {
    const el = document.createElement(tag);
    if (pair) el.textContent = text(pair);
    if (className) el.className = className;
    return el;
  }

  function button(pair, action, id) {
    const el = element('button', pair, 'pline');
    el.type = 'button';
    el.dataset.action = action;
    el.dataset.clue = id;
    return el;
  }

  function updateScene() {
    const scene = scenes[step];
    $('scene').dataset.step = step;
    $('readingStep').value = step;
    $('readingStep').setAttribute('aria-valuetext', text(scene.title));
    $('stepNumber').value = (step + 1) + ' / ' + scenes.length;
    $('previousStep').disabled = step === 0;
    $('nextStep').disabled = step === scenes.length - 1;
    setText('sceneAdvance', scene.action);
    setText('sceneCue', step === 0 ? scene.quote : scene.title);
    setText('sceneTitle', scene.title);
    setText('sceneSummary', scene.summary);
    setText('sceneQuote', scene.quote);
    setText('sceneGloss', scene.gloss);
    setText('sceneSource', ui.summaryLabel);
    $('sceneSource').href = passageLink(scene.anchor);
    setText('perspectiveNote', scene.viewpoint[viewpoint]);
    updateTimelineHighlight();
  }

  function showBoardMessage(pair) {
    boardMessage = pair;
    $('boardStatus').textContent = pair ? text(pair) : '';
  }

  function updateBoard() {
    const current = $('currentClues');
    const board = $('pinnedClues');
    current.replaceChildren();
    board.replaceChildren();
    const visible = clues.filter(clue => pinned.has(clue.id) && clue.step <= step);
    $('pinCount').value = visible.length;
    for (const clue of clues.filter(clue => clue.step === step)) {
      const card = element('article', null, 'pear-clue');
      const claim = element('p', clue.claim);
      card.classList.toggle('is-pinned', pinned.has(clue.id));
      claim.id = 'current-' + clue.id;
      const pin = button(pinned.has(clue.id) ? ui.remove : ui.pin, 'pin', clue.id);
      pin.setAttribute('aria-describedby', claim.id);
      const tags = element('div', null, 'pear-clue-tags');
      tags.append(element('span', people[clue.who], 'pline'), element('span', clue.kind, 'pline'));
      card.append(
        tags,
        claim,
        pin
      );
      current.append(card);
    }
    if (!visible.length) board.append(element('p', ui.empty, 'pear-model'));
    for (const [key, person] of Object.entries(people)) {
      const entries = visible.filter(clue => clue.who === key);
      if (entries.length) board.append(element('h3', person));
      for (const clue of entries) {
        const card = element('article', null, 'pear-pin');
        const actions = element('div', null, 'pear-row');
        const claim = element('p', clue.claim);
        claim.id = 'pinned-' + clue.id;
        card.append(claim);
        const evidence = clue.evidence;
        if (evidence && evidence.step > step) card.append(element('p', ui.early, 'pear-model'));
        if (evidence && evidence.step <= step) {
          const attached = references.has(clue.id);
          if (attached) {
            const note = element('div', null, 'pear-link-note');
            const link = element('a', evidence.label, 'pline');
            link.href = passageLink(evidence.anchor);
            link.target = '_blank';
            link.rel = 'noopener';
            note.append(link, element('p', evidence.note));
            card.append(note);
            if (evidence.step !== step) actions.append(button(ui.sourceJump, 'jump', clue.id));
          }
          actions.append(button(attached ? ui.detach : ui.attach, 'attach', clue.id));
        }
        if (clue.step !== step) actions.append(button(ui.remove, 'pin', clue.id));
        for (const control of actions.children) control.setAttribute('aria-describedby', claim.id);
        if (actions.childElementCount) card.append(actions);
        board.append(card);
      }
    }
  }

  function moveTo(index) {
    if (step !== index) showBoardMessage(null);
    step = Math.max(0, Math.min(scenes.length - 1, index));
    updateScene();
    updateBoard();
  }

  function syncMotion() {
    $('scene').dataset.paused = String(paused || reduced.matches);
    $('sceneMotion').hidden = reduced.matches;
    setText('sceneMotion', paused ? ui.resume : ui.pause);
  }

  function updateTimelineHighlight() {
    for (const control of $('historyStrip').querySelectorAll('button')) {
      if (Number(control.dataset.scene) === step) control.setAttribute('aria-describedby', 'timelineCurrent');
      else control.removeAttribute('aria-describedby');
    }
  }

  function showOrder(index) {
    order = index;
    const sequence = order ? [0, 1, 2, 3] : [2, 3, 0, 1];
    $('historyStrip').replaceChildren(...sequence.map(i => {
      const event = history[i];
      const entry = element('li');
      const control = element('button', event.label, 'pline');
      control.type = 'button';
      control.dataset.scene = event.step;
      entry.append(control);
      return entry;
    }));
    updateTimelineHighlight();
    setText('orderNote', orderNotes[order]);
    $('readOrder').setAttribute('aria-pressed', String(!order));
    $('timeOrder').setAttribute('aria-pressed', String(!!order));
  }

  function showMeaning(index) {
    meaning = index;
    $('meaningQuote').hidden = meaning === 0;
    setText('meaningQuote', poemLine);
    setText('meaningText', meanings[meaning]);
    $('flowerMeaning').setAttribute('aria-pressed', String(!meaning));
    $('poemMeaning').setAttribute('aria-pressed', String(!!meaning));
  }

  $('sceneAdvance').addEventListener('click', () => moveTo((step + 1) % scenes.length));
  $('previousStep').addEventListener('click', () => {
    moveTo(step - 1);
    if (step === 0) $('readingStep').focus({preventScroll: true});
  });
  $('nextStep').addEventListener('click', () => {
    moveTo(step + 1);
    if (step === scenes.length - 1) $('readingStep').focus({preventScroll: true});
  });
  const slider = $('readingStep');
  slider.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    scrub = {pointer: event.pointerId, start: step, message: boardMessage, cancelled: false};
  });
  slider.addEventListener('input', () => {
    if (scrub?.cancelled) slider.value = step;
    else moveTo(Number(slider.value));
  });
  function cancelScrub() {
    scrub.cancelled = true;
    moveTo(scrub.start);
    showBoardMessage(scrub.message);
  }
  window.addEventListener('pointerup', event => {
    if (scrub?.pointer !== event.pointerId) return;
    if (scrub.cancelled) event.preventDefault();
    scrub = null;
  });
  window.addEventListener('pointercancel', event => {
    if (scrub?.pointer !== event.pointerId) return;
    cancelScrub();
    scrub = null;
  });
  slider.addEventListener('keydown', event => {
    if (event.key === 'Escape' && scrub) cancelScrub();
  });
  $('viewpoint').addEventListener('change', event => {
    viewpoint = Number(event.target.value);
    setText('perspectiveNote', scenes[step].viewpoint[viewpoint]);
  });
  $('replayTrail').addEventListener('click', () => {
    moveTo(0);
    showBoardMessage(null);
    $('sceneAdvance').focus();
  });
  $('resetTrail').addEventListener('click', () => {
    pinned.clear();
    references.clear();
    viewpoint = 0;
    paused = false;
    $('viewpoint').value = viewpoint;
    syncMotion();
    moveTo(0);
    showOrder(0);
    showMeaning(0);
    showBoardMessage(ui.cleared);
  });
  $('sceneMotion').addEventListener('click', () => {
    paused = !paused;
    syncMotion();
  });
  reduced.addEventListener('change', syncMotion);
  if ('IntersectionObserver' in window) {
    const scene = $('scene');
    const visibility = new IntersectionObserver(([entry]) => {
      scene.dataset.offscreen = String(!entry.isIntersecting);
    });
    visibility.observe(scene);
  }

  $('board').addEventListener('click', event => {
    const control = event.target.closest('button[data-action]');
    if (!control) return;
    const {action, clue: id} = control.dataset;
    const clue = clues.find(item => item.id === id);
    if (action === 'jump') {
      moveTo(clue.evidence.step);
      $('sceneTitle').focus();
      return;
    }
    const collection = action === 'pin' ? pinned : references;
    const removing = collection.has(id);
    if (removing) collection.delete(id);
    else collection.add(id);
    if (action === 'pin' && removing) references.delete(id);
    updateBoard();
    const message = action === 'pin'
      ? (removing ? ui.removed : ui.pinned)
      : (removing ? ui.detached : ui.attached);
    showBoardMessage(message);
    const successor = $('board').querySelector(`[data-action="${action}"][data-clue="${id}"]`);
    (successor || $('readingStep')).focus();
  });

  $('readOrder').addEventListener('click', () => showOrder(0));
  $('timeOrder').addEventListener('click', () => showOrder(1));
  $('historyStrip').addEventListener('click', event => {
    const control = event.target.closest('button[data-scene]');
    if (!control) return;
    moveTo(Number(control.dataset.scene));
    $('sceneAdvance').focus({preventScroll: true});
    $('trail').scrollIntoView({block: 'start'});
  });
  $('flowerMeaning').addEventListener('click', () => showMeaning(0));
  $('poemMeaning').addEventListener('click', () => showMeaning(1));
  const photo = $('pearPhoto');
  photo.addEventListener('error', () => { photo.hidden = true; });
  if (photo.complete && !photo.naturalWidth) photo.hidden = true;

  const quiz = [
    [bilingual('What can the travelers observe before anyone explains the hut?', '还没有人介绍小屋时，两人能直接观察到什么？'),
      bilingual('There are welcoming words on the door.', '门上写着欢迎来客的字。'),
      bilingual('Lihua wrote on the door.', '门上的字是梨花写的。'),
      bilingual('The elder lives in the hut.', '老人住在小屋里。'),
      bilingual('The travelers can read the writing. They still need an account of who left it.', '两人看得见门上的字。是谁写的，还要听后面的讲述。')],
    [bilingual('Which detail changes the travelers’ first guess about the elder?', '哪一处改正了两人对老人的推想？'),
      bilingual('The elder says he is a traveler too.', '老人说自己也是过路人。'),
      bilingual('Lao Yu sees pear trees along the path.', '老余看见了路边的梨树。'),
      bilingual('The narrator notices rice in a bamboo tube.', '“我”看到竹筒里装着米。'),
      bilingual('He explains his own role. He used the hut before and came back to bring grain.', '老人自己说明了来意。他曾在这里歇脚，后来特地送粮回来。')],
    [bilingual('Who first told the elder about Lihua?', '老人最初是从谁那里听说梨花的？'),
      bilingual('From a muleteer.', '从一位赶马人那里。'),
      bilingual('From Lao Yu.', '从老余那里。'),
      bilingual('From one of the soldiers.', '从一位解放军战士那里。'),
      bilingual('The elder heard an account about Lihua. He saw the hut and left the feather himself.', '梨花的事是老人听来的。小屋是他亲眼见的，羽毛是他亲手留下的。')],
    [bilingual('Which detail confirms that Lihua helped travelers?', '哪个细节印证了梨花确实帮助过路人？'),
      bilingual('Her sister says Lihua often came to care for the hut.', '妹妹讲到梨花常来照料小屋。'),
      bilingual('The elder bows to the girls.', '老人给姑娘们鞠躬。'),
      bilingual('Lao Yu spots the hut near pear trees.', '老余在梨树林边看到小屋。'),
      bilingual('The sister’s account describes what Lihua did after the hut was built.', '妹妹的讲述交代了小屋建成后，梨花做过的事。')],
    [bilingual('Who is the girl the narrator first mistakes for Lihua?', '“我”起初错把哪位姑娘当成了梨花？'),
      bilingual('Lihua’s younger sister.', '梨花的妹妹。'),
      bilingual('Lihua’s older sister.', '梨花的姐姐。'),
      bilingual('The elder’s granddaughter.', '瑶族老人的孙女。'),
      bilingual('The girl at the front explains that her older sister moved away after marrying.', '领头的姑娘说，自己的姐姐梨花已经出嫁。')],
    [bilingual('How does the story delay the answer about the builders?', '课文怎样把“谁盖了小屋”的答案留到后面？'),
      bilingual('It follows the travelers’ guesses before the girl tells the hut’s history.', '先写过路人的推想，再借姑娘的话交代小屋的来历。'),
      bilingual('It opens with the soldiers building the hut.', '一开头就写解放军战士盖小屋。'),
      bilingual('It lets the elder see the hut being built.', '先让老人亲眼看见小屋建成。'),
      bilingual('The story opens years after the hut was built. We hear about its start later.', '故事开头，小屋已经盖好多年。读到后文，才听到它的来历。')],
    [bilingual('What does the ending add to the title’s picture of pear blossoms?', '读到结尾，题目里的“梨花”还能让人想到什么？'),
      bilingual('The care people pass on to later travelers.', '人们接力照料小屋，让后来的过路人也得到帮助。'),
      bilingual('The place where the elder grows his rice.', '老人种稻的地方。'),
      bilingual('The way the soldiers decided where to cut wood.', '解放军战士怎样选地方砍柴。'),
      bilingual('The blossoms recall the people who keep the hut ready for the next traveler.', '梨花让人想起那些为后来人照料小屋的人。')]
  ];
  const bank = quiz.map(([q, a, b, c, explain]) => ({q, options: [a, b, c], answer: 0, explain}));
  const quizHost = $('quiz');
  Lab.quiz(quizHost, bank, {count: bank.length});
  const quizFeedback = quizHost.querySelector('.feedback');
  const quizNext = quizHost.querySelector('.qnext');
  const quizQuestion = quizHost.querySelector('.qtext');
  quizFeedback.classList.add('pline');
  quizNext.classList.add('pline');
  quizFeedback.setAttribute('role', 'status');
  quizHost.querySelector('.explain').setAttribute('aria-live', 'polite');
  quizQuestion.tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt') && event.detail === 0) quizNext.focus();
    if (event.target === quizNext) quizQuestion.focus();
  });

  Lab.onLang(() => {
    document.querySelector('.lab-nav .home')?.setAttribute('aria-label', text(Lab.UI.home));
    document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label', text(Lab.subject));
    const options = [ui.narrator, ui.elder].map((pair, index) => {
      const option = element('option', pair);
      option.value = index;
      return option;
    });
    $('viewpoint').replaceChildren(...options);
    $('viewpoint').value = viewpoint;
    photo.alt = text(ui.photoAlt);
    moveTo(step);
    showBoardMessage(boardMessage);
    syncMotion();
    showOrder(order);
    showMeaning(meaning);
  });

  // Inventory includes hidden panels and the entire shuffled quiz. Numeric outputs stay live.
  const rows = pair => [[pair.en, 'en'], [pair.zh, 'zh']];
  const quizWords = new Set(quiz.flat());
  const uiRows = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...bank.map(q => ({
    en: Lab.UI.wrong.en + q.options[0].en,
    zh: Lab.UI.wrong.zh + q.options[0].zh
  }))].flatMap(rows).map(([line, lang]) => [line.replace(/[✅❌▶↺]/gu, '').trim(), lang]);
  const staticWords = () => Array.from(document.querySelectorAll('main [data-zh]'), el => ({
    en: el.dataset.en ?? el.textContent,
    zh: el.dataset.zh
  })).flatMap(rows);
  Lab.readAll(() => [
    ...words.filter(pair => !quizWords.has(pair)).flatMap(rows),
    ...staticWords(),
    ...uiRows
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(quiz.flat().flatMap(rows));
})();
