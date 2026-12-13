(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const t = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const cards = [
    {
      name: t('Notebooks', '小楷本子'),
      title: t('Notebooks full of small characters', '写满小楷的本子'),
      place: t('Scholar · Paragraph on the bamboo-paper notebooks', '学者部分 · 写竹纸本子的一段'),
      detail: t('Wen filled one large, square bamboo-paper notebook after another with small, neat characters.', '闻一多写满了一本又一本大而方的竹纸本，字是小楷。'),
      quote: '群蚁排衙',
      annotation: t('“Ants lined up in ranks.” Zang uses the phrase to describe the tightly packed rows of writing.', '“群蚁排衙”写的是一行行排得密而整齐的小字。'),
      comment: t('Zang presents the Tang poetry book as the result of years of work.', '臧克家把《唐诗杂论》看作多年辛苦研究的成果。'),
      fits: t('Notebook after notebook shows how much writing Wen did as part of his study.', '一本又一本的笔记写出了闻一多治学时写下的文字之多。'),
      limit: t('The notebooks record Wen’s research. Try the leaflet for an example of action in public life.', '本子记录的是治学。可以用传单一例说明他的公共行动。'),
      home: 0
    },
    {
      name: t('Songs of Chu study', '《楚辞校补》'),
      title: t('Ten years of work on the Songs of Chu', '十年写成《楚辞校补》'),
      place: t('Scholar · Paragraph on the Songs of Chu', '学者部分 · 写研究楚辞的一段'),
      detail: t('Zang says Wen worked for ten years before producing a study of the Songs of Chu.', '臧克家写闻一多花了十年，完成《楚辞校补》。'),
      annotation: t('The Songs of Chu is a collection of ancient poems. Wen checked its wording and explained difficult passages.', '《楚辞》收有古代诗篇。闻一多校订文字，解释难懂的地方。'),
      comment: t('Zang notes others’ praise and points out that Wen did little to publicize his own work.', '臧克家写别人赞叹这部著作，又点出闻一多自己没有声张。'),
      fits: t('The ten years give a span of time. The book shows what Wen accomplished in that time.', '十年交代了研究的时间。著作写出了这段时间的成果。'),
      limit: t('The book shows the result of long research. The speech and the march are about Wen’s public life.', '著作写出了长期研究的成果。讲演和游行写的是闻一多的公共行动。'),
      home: 0
    },
    {
      name: t('Other classics', '《古典新义》'),
      title: t('Work on other ancient texts', '接着研究其他古籍'),
      place: t('Scholar · Paragraph on new readings of the classics', '学者部分 · 写“古典新义”的一段'),
      detail: t('Wen goes on to study other ancient texts. These studies are later collected as New Readings of the Classics.', '闻一多继续研究其他古籍。这些成果后来汇成《古典新义》。'),
      annotation: t('The collection includes studies of the Book of Songs and the Zhuangzi.', '其中包括对《诗经》《庄子》等古籍的研究。'),
      comment: t('Zang describes Wen as fully absorbed in his research.', '臧克家评价闻一多做研究时全神贯注。'),
      fits: t('The next project shows that Wen kept working after finishing his study of the Songs of Chu.', '写完《楚辞校补》后，闻一多接着研究其他古籍。这说明他持续用功。'),
      limit: t('This project continues the account of Wen’s scholarship. The later scenes show his public actions.', '这个事例接着写闻一多治学。后面的几个场面写的是他的公共行动。'),
      home: 0
    },
    {
      name: t('Leaflet', '传单'),
      title: t('A leaflet mentioned in a letter', '信中提到的传单'),
      place: t('Public life · Paragraph on the letter of October 12, 1944', '革命家部分 · 写1944年10月12日来信的一段'),
      detail: t('Wen asks Zang to share printed sheets he is sending separately. Zang identifies a leaflet Wen drafted.', '闻一多在信里请臧克家传阅另寄的印件。臧克家说明其中有闻一多起草的传单。'),
      annotation: t('The date comes from Wen’s letter. The essay names the leaflet as a step Wen took to share his views.', '日期来自闻一多的信。课文写到这份传单是他为传播主张做的一件事。'),
      comment: t('Zang says Wen’s actions matched what he said.', '臧克家评价闻一多的言论与行动相符。'),
      fits: t('Drafting a leaflet is one concrete step Wen took to circulate the views he voiced.', '起草传单是闻一多为传播自己主张采取的一个具体行动。'),
      limit: t('The letter describes Wen’s public work. Try the notebooks for a detail about how he studied.', '来信记录的是闻一多的公共行动。可以用笔记本一例说明他怎样治学。'),
      home: 1
    },
    {
      name: t('Speech', '讲演'),
      title: t('A speech after Li Gongpu was killed', '李公朴被害后的讲演'),
      place: t('Public life · Paragraph on the mass meeting', '革命家部分 · 写群众大会的一段'),
      detail: t('Zang describes Wen speaking at a mass meeting after Li Gongpu was killed.', '臧克家写闻一多在李公朴被害后的群众大会上公开讲演。'),
      annotation: t('Wen spoke at Yunnan University in Kunming. The meeting took place after Li Gongpu was killed.', '讲演地点在昆明的云南大学。大会是在李公朴遇害后召开的。'),
      comment: t('Zang describes the speech as stirring. He also describes the risk Wen took by speaking publicly.', '臧克家写讲演怎样鼓舞听众，也交代了闻一多公开发声时面临的危险。'),
      fits: t('The speech gives the public words. Read it with the march to see the action Zang pairs with them.', '讲演写公开的“说”。可以和游行一段并读，看看臧克家用哪个行动与它相呼应。'),
      limit: t('The mass-meeting scene shows Wen speaking in public. His notebooks give a detail about his research habits.', '群众大会一段写闻一多公开发声。他的治学习惯可以从笔记本看出来。'),
      home: 1
    },
    {
      name: t('March', '游行'),
      title: t('At the front of the march', '走在游行队伍前头'),
      place: t('Public life · Paragraph on the march', '革命家部分 · 写游行队伍的一段'),
      detail: t('Zang describes Wen walking at the head of a march, with his head held high.', '臧克家写闻一多走到游行队伍前头，昂首挺胸。'),
      annotation: t('Zang specifies Wen’s place at the front of the march and describes his posture.', '臧克家写明闻一多在队伍的前头，还写了他的姿态。'),
      comment: t('Zang presents the scene as evidence that Wen lived by what he said.', '臧克家用这个场面说明闻一多以行动印证自己的话。'),
      fits: t('Walking at the front is the action Zang places beside the public speech.', '走在队伍前头是臧克家用来与公开讲演相呼应的行动。'),
      limit: t('The march shows Wen’s public actions. The notebooks and books tell us about his studies.', '游行写的是闻一多的公共行动。笔记和著作的事例说明了他怎样治学。'),
      home: 1
    }
  ];

  const labels = {
    detail: t('Detail (paraphrase)', '事例（转述）'),
    comment: t('Author’s comment (paraphrase)', '作者评语（转述）'),
    unpinned: t('This card is ready to place under either claim.', '可以把这张卡片放到任一评语下试读。'),
    replay: t('Replay essay order', '重放课文顺序'),
    stop: t('Stop replay', '停止重放'),
    replaying: t('The replay follows the essay and keeps your placements.', '重放按课文顺序进行，卡片归类保留。'),
    stopped: t('Replay stopped. You can select any card.', '已停止重放。可以继续选择卡片。'),
    replayed: t('Replay finished at the march.', '重放结束，当前是游行卡片。'),
    reset: t('The desk is back to the notebook example.', '书桌已回到小楷本子的示例。'),
    audioStarting: t('Starting the Mandarin audio…', '正在启动普通话朗读……'),
    audioFailed: t('Audio is unavailable. You can rehearse with the marked words above.', '现在无法播放。可以看上方标出的字练习。'),
    lessonUnit: t('Chinese Grade 7 · Book 2 · Unit 1', '统编语文七年级下册 · 第一单元'),
    openExample: t('Show a sample comment', '看一句示例'),
    closeExample: t('Hide the sample comment', '收起示例'),
    imageAlt: t('Exterior of Wen Yiduo’s former residence in Qingdao', '闻一多在青岛的故居外景')
  };
  const turn = [
    {
      name: t('Scholar', '学者'),
      quote: '做了再说，做了不说',
      gloss: '“Do the work, then speak. Do the work and say nothing.”',
      note: t('These two clauses sum up how Wen treated his own research.', '两个短句收住上文，概括闻一多做学问时怎样对待自己的成果。')
    },
    {
      name: t('Turning line', '过渡句'),
      quote: '另外一个方面',
      gloss: '“Another side.”',
      note: t('This phrase introduces Wen’s role as a revolutionary.', '这个短语承接上文的学者形象，引出作为革命家的闻一多。')
    },
    {
      name: t('Public life', '革命家'),
      quote: '说',
      gloss: '“Speak.”',
      note: t('Here Wen states his views in public. The leaflet and the march show what he did.', '这里的“说”指公开表达主张。接下来的传单和游行等事例写出了他怎样做。')
    }
  ];
  const beats = [
    { quote: '做了再说，', note: t('“Then” sets the order. Any talk about the work comes after doing it.', '“再”点明先后。先把事情做了，再开口。') },
    { quote: '做了不说', note: t('“Not” shows how little Wen said about work he had completed.', '“不”说明闻一多做出了成果也不声张。') }
  ];

  const button = () => {
    const el = document.createElement('button');
    el.type = 'button';
    return el;
  };
  const show = (selector, pair) => { $(selector).textContent = L(pair); };
  const pressed = (items, index) => items.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
  const cardButtons = [];
  const options = [];
  const passages = [];
  const turnButtons = [];
  const passageHost = $('#passages');
  cards.forEach((card, index) => {
    const tile = button();
    tile.onclick = () => chooseCard(index);
    $('#cards').append(tile);
    cardButtons.push(tile);
    const option = document.createElement('option');
    option.value = index;
    $('#cardSelect').append(option);
    options.push(option);
    const panel = document.createElement('article');
    panel.className = 'passage';
    panel.id = 'passage-' + index;
    tile.setAttribute('aria-controls', 'sourceLeaf ' + panel.id);
    panel.innerHTML = '<p class="label"></p><p></p><p class="hint"></p>';
    passageHost.append(panel);
    passages.push(panel);
  });
  turn.forEach((line, index) => {
    const tile = button();
    tile.onclick = () => { activeTurn = index; renderTurn(); };
    tile.setAttribute('aria-controls', 'turnLeaf');
    $('#route').append(tile);
    turnButtons.push(tile);
  });

  const claimButtons = $$('[data-claim]');
  const lensButtons = $$('[data-lens]');
  const beatButtons = $$('[data-beat]');
  const claims = [...$('#claims').children];
  const evidenceCard = $('#evidenceCard');
  let current = 0;
  let assignments = initialAssignments();
  let lens = 0;
  let replayTimer = null;
  let replayStatus = null;
  let activeTurn = 1;
  let activeBeat = 0;
  let drag = null;

  function initialAssignments() {
    return cards.map((_, i) => i === 0 ? 0 : null);
  }

  function renderDesk() {
    const card = cards[current];
    const assigned = assignments[current];
    if (assigned === null) pressed(claimButtons, -1);
    else pressed(claimButtons, assigned);
    pressed(lensButtons, lens);
    pressed(cardButtons, current);
    $('#cardSelect').value = String(current);
    $('#scene').dataset.scene = current;
    show('#sceneTag', card.name);
    show('#evidenceName', card.name);
    show('#place', card.place);
    show('#detailTitle', card.title);
    show('#detail', card.detail);
    const excerpt = $('#excerpt');
    if (card.quote && Lab.lang === 'zh') {
      excerpt.innerHTML = '<ruby class="term">群蚁排衙<rt>qún yǐ pái yá</rt></ruby>';
    } else {
      excerpt.textContent = card.quote || '';
    }
    show('#annotation', card.annotation);
    $('#sceneLimit').hidden = current !== 0;
    passages.forEach((panel, i) => { panel.hidden = i !== current; });
    const [place, text, caption] = passages[current].children;
    place.textContent = L(card.place);
    text.textContent = L(lens === 0 ? card.detail : card.comment);
    caption.textContent = L(lens === 0 ? labels.detail : labels.comment);
    show('#linkNote', assigned === null ? labels.unpinned : assigned === card.home ? card.fits : card.limit);
    $('#unpin').disabled = assigned === null;
    for (const side of [0, 1]) {
      const pinned = cards.filter((_, i) => assignments[i] === side);
      $('#count' + side).textContent = Lab.lang === 'zh' ? pinned.length + ' 张卡片' :
        pinned.length + (pinned.length === 1 ? ' card' : ' cards');
      $('#pins' + side).textContent = pinned.map(item => L(item.name)).join(Lab.lang === 'zh' ? '、' : ' · ');
    }
    show('#replay', replayTimer === null ? labels.replay : labels.stop);
    $('#replay').setAttribute('aria-label', $('#replay').textContent);
    const note = $('#replayNote');
    note.hidden = replayStatus === null;
    note.textContent = replayStatus ? L(replayStatus) : '';
  }

  function highlightPassage() {
    const passage = passages[current];
    if (!passage.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    passage.getAnimations().forEach(animation => animation.cancel());
    passage.animate(
      [{ backgroundColor: 'color-mix(in srgb, var(--red) 18%, var(--leaf))' }, { backgroundColor: 'var(--leaf)' }],
      { duration: 620, easing: 'ease-out' }
    );
  }

  function stopReplay(message = null) {
    clearTimeout(replayTimer);
    replayTimer = null;
    replayStatus = message;
  }

  function chooseCard(index) {
    cancelDrag();
    stopReplay();
    current = index;
    renderDesk();
    highlightPassage();
  }

  function resetDesk() {
    cancelDrag();
    stopReplay(labels.reset);
    current = 0;
    lens = 0;
    assignments = initialAssignments();
    renderDesk();
  }

  function playFrom(index) {
    current = index;
    replayTimer = index < cards.length - 1 ? setTimeout(() => playFrom(index + 1), 1450) : null;
    replayStatus = replayTimer === null ? labels.replayed : labels.replaying;
    renderDesk();
    highlightPassage();
  }

  function placeCard(side) {
    cancelDrag();
    stopReplay();
    assignments[current] = side;
    renderDesk();
    highlightPassage();
  }

  function cancelDrag() {
    if (!drag) return;
    const { pointer, preview } = drag;
    drag = null;
    preview?.remove();
    claims.forEach(claim => claim.removeAttribute('data-drop'));
    if (evidenceCard.hasPointerCapture(pointer)) evidenceCard.releasePointerCapture(pointer);
  }

  function dropSide(event) {
    const claim = document.elementFromPoint(event.clientX, event.clientY)?.closest('.claim');
    return claims.indexOf(claim);
  }

  evidenceCard.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    stopReplay();
    renderDesk();
    drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY, preview: null };
    evidenceCard.setPointerCapture(event.pointerId);
  });
  evidenceCard.addEventListener('pointermove', event => {
    if (drag?.pointer !== event.pointerId) return;
    if (!drag.preview) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
      drag.preview = evidenceCard.cloneNode(true);
      drag.preview.removeAttribute('id');
      drag.preview.querySelector('[id]').removeAttribute('id');
      drag.preview.classList.add('card-preview');
      document.body.append(drag.preview);
    }
    const x = Math.min(event.clientX + 10, window.innerWidth - drag.preview.offsetWidth - 6);
    const y = Math.max(4, event.clientY - 22);
    drag.preview.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    const target = dropSide(event);
    claims.forEach((claim, side) => claim.toggleAttribute('data-drop', side === target));
  });
  evidenceCard.addEventListener('pointerup', event => {
    if (drag?.pointer !== event.pointerId) return;
    const target = drag.preview ? dropSide(event) : -1;
    if (target >= 0) placeCard(target);
    else cancelDrag();
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    evidenceCard.addEventListener(type, event => {
      if (drag?.pointer === event.pointerId) cancelDrag();
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') cancelDrag();
  });

  $('#cardSelect').onchange = event => chooseCard(Number(event.target.value));
  claimButtons.forEach((tile, side) => {
    tile.onclick = () => placeCard(side);
  });
  lensButtons.forEach((tile, i) => {
    tile.onclick = () => {
      stopReplay();
      lens = i;
      renderDesk();
    };
  });
  $('#unpin').onclick = () => {
    placeCard(null);
    claimButtons[0].focus({ preventScroll: true });
  };
  $('#reset').onclick = resetDesk;
  $('#replay').onclick = () => {
    cancelDrag();
    if (replayTimer !== null) {
      stopReplay(labels.stopped);
      renderDesk();
      return;
    }
    lens = 0;
    playFrom(0);
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    cancelDrag();
    if (replayTimer !== null) {
      stopReplay(labels.stopped);
      renderDesk();
    }
  });

  function renderTurn() {
    const line = turn[activeTurn];
    pressed(turnButtons, activeTurn);
    $('#turnQuote').textContent = line.quote;
    $('#turnGloss').hidden = Lab.lang !== 'en';
    $('#turnGloss').textContent = line.gloss;
    show('#turnText', line.note);
  }

  let audioStatus = null;
  let audioRequest = 0;
  let audioFallback = null;
  function audioFeedback(message) {
    audioStatus = message;
    const note = $('#audioNote');
    note.hidden = message === null;
    note.textContent = message ? L(message) : '';
  }

  function renderBeat() {
    pressed(beatButtons, activeBeat);
    show('#beatNote', beats[activeBeat].note);
  }
  beatButtons.forEach((tile, i) => {
    tile.onclick = () => {
      audioRequest++;
      clearTimeout(audioFallback);
      Lab.stopSpeech();
      audioFeedback(null);
      activeBeat = i;
      renderBeat();
    };
  });
  $('#listenClause').onclick = () => {
    const request = ++audioRequest;
    clearTimeout(audioFallback);
    audioFeedback(labels.audioStarting);
    const finish = ok => {
      if (request !== audioRequest) return;
      clearTimeout(audioFallback);
      audioFeedback(ok ? null : labels.audioFailed);
    };
    const result = Lab.speak(beats[activeBeat].quote, { lang: 'zh', onend: finish });
    if (!result) finish(false);
    else if (!window.speechSynthesis) audioFallback = setTimeout(() => finish(false), 5000);
  };

  const photo = $('#house');
  const photoFailed = () => {
    photo.hidden = true;
    $('#photoFallback').hidden = false;
  };
  photo.addEventListener('error', photoFailed);
  if (photo.complete && !photo.naturalWidth) photoFailed();
  const exampleToggle = $('#exampleToggle');
  function renderExample() {
    const hidden = $('#example').hidden;
    exampleToggle.closest('.draft').classList.toggle('sample-open', !hidden);
    exampleToggle.setAttribute('aria-expanded', String(!hidden));
    show('#exampleToggle', hidden ? labels.openExample : labels.closeExample);
    exampleToggle.setAttribute('aria-label', L(hidden ? labels.openExample : labels.closeExample));
  }
  exampleToggle.onclick = () => {
    $('#example').hidden = !$('#example').hidden;
    renderExample();
  };

  Lab.onLang(() => {
    cancelDrag();
    if (audioStatus === labels.audioStarting) {
      audioRequest++;
      clearTimeout(audioFallback);
      audioFeedback(null);
    } else {
      audioFeedback(audioStatus);
    }
    cards.forEach((card, i) => {
      cardButtons[i].textContent = options[i].textContent = L(card.name);
      cardButtons[i].setAttribute('aria-label', L(card.name));
    });
    turn.forEach((line, i) => {
      turnButtons[i].textContent = L(line.name);
      turnButtons[i].setAttribute('aria-label', L(line.name));
    });
    $$('header.hero button[data-zh], main button[data-zh], .claim button').forEach(tile => {
      const localized = tile.dataset.zh ? tile : tile.querySelector('[data-zh]');
      if (localized) tile.setAttribute('aria-label', Lab.lang === 'zh' ? localized.dataset.zh : localized.dataset.en || localized.textContent);
    });
    beatButtons.forEach((tile, i) => {
      const summary = tile.querySelector('[data-zh]');
      tile.setAttribute('aria-label', Lab.lang === 'zh' ? beats[i].quote : summary.dataset.en || summary.textContent);
    });
    const footerStandard = $('.lab-footer > p');
    if (footerStandard) footerStandard.textContent = L(labels.lessonUnit);
    const crumb = $('.lab-nav .crumb');
    const title = Lab.lang === 'zh' ? $('.hero h1').dataset.zh : $('.hero h1').dataset.en;
    if (crumb && !Lab.topic) {
      let current = crumb.querySelector('.t');
      if (!current) {
        current = document.createElement('span');
        current.className = 't';
        current.setAttribute('aria-current', 'page');
        crumb.append(current);
      }
      current.textContent = '/ ' + title;
      document.title = title + ' · ' + L(Lab.UI.home);
    }
    photo.alt = L(labels.imageAlt);
    $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
    renderDesk();
    renderTurn();
    renderBeat();
    renderExample();
  });

  const quiz = [
    {
      q: t('Which line gives a concrete detail from Zang’s portrait?', '哪一项是臧克家写闻一多的具体细节？'),
      options: [t('The square notebooks were full of small characters.', '方方的本子写满了小楷。'), t('Wen was an outstanding scholar.', '闻一多是卓越的学者。'), t('Wen was a courageous person.', '闻一多很勇敢。')],
      answer: 0,
      explain: t('The description of the notebooks gives their shape and tells what was written in them. The other lines give judgments.', '本子的形状和写满的小楷都是具体细节。另两项是对人物的评价。')
    },
    {
      q: t('Why does Zang compare the writing to ants in ranks?', '臧克家为什么把小楷比作列队的蚂蚁？'),
      options: [t('To show how far Wen traveled', '写闻一多走了多远'), t('To show how dense and orderly the notes were', '写笔记排得密而整齐'), t('To date the notebooks', '交代本子的年代')],
      answer: 1,
      explain: t('Small, closely spaced characters look like rows of ants. Readers can picture the dense, orderly writing.', '密密的小字像排成队的蚂蚁。读者可以想象小楷排得密而整齐的样子。')
    },
    {
      q: t('What does the Songs of Chu book add to the notebook detail?', '《楚辞校补》的事例在本子细节之外补充了什么？'),
      options: [t('It describes the design of his desk.', '交代他的书桌是什么样的。'), t('It gives the date of his public speech.', '交代他公开讲演的日期。'), t('It names a result from another long research project.', '写出另一项长期研究的成果。')],
      answer: 2,
      explain: t('The notebooks make a way of working visible. The study of the Songs of Chu names a finished work.', '笔记让读者看到他怎样用功。《楚辞校补》则是一部写成的著作。')
    },
    {
      q: t('What does the phrase “another side” do here?', '“另外一个方面”在文中起什么作用？'),
      options: [t('It introduces his public role after the account of his scholarship.', '在写完治学之后，引出他作为革命家的一面。'), t('It changes the narrator to Wen Yiduo.', '把叙述人换成闻一多。'), t('It introduces another book about Tang poems.', '引出另一部研究唐诗的书。')],
      answer: 0,
      explain: t('The transition closes the account of Wen’s scholarly work and opens the account of his public actions.', '过渡处先收住治学的部分，再引出公开发声与行动的部分。')
    },
    {
      q: t('Which pair best shows how Zang links Wen’s public words and deeds?', '哪组事例最能说明臧克家怎样把闻一多公开的“说”和“做”联系起来？'),
      options: [t('The Tang poetry study and the Songs of Chu study', '唐诗研究和楚辞研究'), t('The public speech and walking at the front of the march', '公开讲演和走在游行队伍前头'), t('The small characters and the square notebooks', '小楷和方方的本子')],
      answer: 1,
      explain: t('The speech supplies the words. The march supplies a visible action linked to them.', '讲演写公开表达的话，游行写与这些话相呼应的具体行动。')
    },
    {
      q: t('In the two short clauses about study, which words help the listener hear the difference?', '朗读概括治学态度的两个短句时，重读哪两个字有助于读出区别？'),
      options: [t('The two uses of “did”', '两句中的“做”'), t('The two uses of “said”', '两句中的“说”'), t('“Then” and “not”', '“再”和“不”')],
      answer: 2,
      explain: t('“Then” places speech after the work. “Not” says the work can go unannounced.', '“再”说明做在前、说在后。“不”说明做了也可以不说。')
    },
    {
      q: t('Which statement can the photo of the Qingdao house support by itself?', '仅凭青岛故居的照片，可以说明什么？'),
      options: [t('What the exterior looked like when photographed', '拍照时这处故居的外观'), t('How long Wen wrote at his desk each evening', '闻一多每晚在书桌旁写多久'), t('Which notebook he used for each book', '他写每部著作时用了哪本笔记')],
      answer: 0,
      explain: t('The photo records an exterior in 2019. Readers need another source for details about Wen’s work indoors.', '照片记录的是2019年的外景。了解他在屋里怎样治学，需要查别的资料。')
    },
    {
      q: t('A student tests the same bicycle brake twice after adjusting it. Which comment fits that detail?', '一名学生调好自行车刹车后，又试了两次。哪句评语有这个细节作依据？'),
      options: [t('The student fixes every bicycle in town.', '这名学生会修镇上的每辆自行车。'), t('The student took care to check this repair.', '这名学生仔细检查了这次修理的效果。'), t('The student prefers riding at night.', '这名学生更喜欢夜里骑车。')],
      answer: 1,
      explain: t('The two checks support a claim about this repair. They tell us little about other bicycles or riding habits.', '两次检查能说明这次修理做得仔细。这个动作不足以说明他修过哪些车或喜欢什么时候骑车。')
    }
  ];

  Lab.quiz($('#quiz'), quiz, { count: quiz.length, pool: quiz });
  const quizQuestion = $('#quiz .qtext');
  quizQuestion.tabIndex = -1;
  $('#quiz .feedback').setAttribute('role', 'status');
  $('#quiz .explain').id = 'quizExplanation';
  const next = $('#quiz .qnext');
  next.setAttribute('aria-describedby', 'quizExplanation');
  $('#quiz').addEventListener('click', event => {
    if (event.target === next) quizQuestion.focus();
    else if (event.target.closest('.opt') && event.detail === 0) next.focus();
  });

  const zhClips = [...cards, ...turn, ...beats].map(item => item.quote).filter(Boolean);
  const pool = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
  if (Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(pool.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]));
  }
  Lab.readAll(() => {
    const registered = new Set();
    const add = value => { if (value) registered.add(value.trim()); };
    add(L(t('Zang Kejia’s Words and Deeds', '臧克家《说和做》')));
    for (const item of [...cards, ...turn, ...beats, labels]) {
      Object.values(item).filter(value => value?.en && value?.zh).forEach(pair => add(L(pair)));
    }
    $$('.hero [data-zh], main [data-zh], main a[href], .lab-nav .links a').forEach(el => {
      add((Lab.lang === 'zh' ? el.dataset.zh : el.dataset.en) || el.innerText || el.textContent);
    });
    [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].forEach(pair => add(L(pair)));
    quiz.forEach(item => add(L(Lab.UI.wrong) + L(item.options[item.answer])));
    add($('#draft').placeholder);
    const rows = [...registered].map(value => [value, Lab.lang]);
    rows.push(...zhClips.map(value => [value, 'zh']));
    if (Lab.lang === 'en') rows.push(...turn.map(line => [line.gloss, 'en']));
    if (Lab.blockTexts) rows.push(...Lab.blockTexts($('.hero')), ...Lab.blockTexts($('main')));
    return rows;
  });
})();
