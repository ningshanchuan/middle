(() => {
  'use strict';

  const T = (en, zh) => ({en, zh});
  const $ = id => document.getElementById('x-' + id);
  const chapter = number => T('Chapter ' + number, '第' + number + '章');
  const episodes = [
    {
      chapter: chapter(1),
      tab: T('Buys a new one', '买新车'),
      title: T('A birthday for two', '人和车同一天过生日'),
      opening: T('Xiangzi can’t remember his birthday. He names the day he buys his first rickshaw their shared birthday.', '祥子记不起自己的生日。他就把买第一辆车的日子定为人和车共同的生日。'),
      lines: [
        T('After saving for three years, Xiangzi pays 96 silver dollars for a new rickshaw.', '祥子攒了三年钱，花九十六块大洋买下新车。'),
        T('Xiangzi makes the day he buys his first rickshaw a birthday for both of them.', '祥子把买第一辆车的日子定为人和车共同的生日。')
      ],
      inferences: [
        T('Owning a rickshaw matters enough to Xiangzi to save for years.', '祥子肯攒三年钱，可见有自己的车对他很重要。'),
        T('Giving the rickshaw a birthday suggests that Xiangzi sees buying it as a fresh start.', '给新车定生日，可见祥子把买车当作自己生活的一个新起点。')
      ],
      focus: {x: 61, y: 73, scale: 1.13},
      primary: 1
    },
    {
      chapter: chapter(17),
      tab: T('Gets another', '再得车'),
      title: T('Xiangzi pulls his own rickshaw again', '祥子又拉上了自己的车'),
      lines: [
        T('Xiangzi’s wife, Huniu, buys a used rickshaw from their neighbor Er Qiangzi.', '祥子的妻子虎妞出钱，买下邻居二强子的旧车。'),
        T('Xiangzi dislikes the black paint and pale metal fittings. He pulls the rickshaw anyway.', '祥子不喜欢车身的黑漆和白铜配件，却还是拉它出门。')
      ],
      inferences: [
        T('Getting back to work with his own rickshaw depends on Huniu’s help.', '祥子能再拉上自己的车，靠了虎妞帮忙。'),
        T('Having a rickshaw to work with matters more than how it looks.', '对祥子来说，有车可拉比车好不好看更重要。')
      ],
      focus: {x: 78, y: 60, scale: 1.22},
      primary: 0
    },
    {
      chapter: chapter(20),
      tab: T('Sells the rickshaw', '卖掉车'),
      title: T('The rickshaw has to go', '这回，车得卖掉'),
      lines: [
        T('After Huniu dies, Xiangzi sells the rickshaw to pay for her funeral.', '虎妞去世后，祥子卖车给她办丧事。'),
        T('After the funeral, he leaves the courtyard where they lived.', '办完丧事，他离开了两人住过的大杂院。')
      ],
      inferences: [
        T('A sudden expense can cost Xiangzi his way of making a living.', '一笔意外的开销就可能让祥子失去谋生的工具。'),
        T('The loss changes where Xiangzi lives as well as how he works.', '这场变故改变了祥子的住处，也改变了他的生计。')
      ],
      focus: {x: 59, y: 50, scale: 1.25},
      primary: 0
    }
  ];

  const copy = {
    pageTitle: T('Reading Notes for Rickshaw Boy', '《骆驼祥子》阅读笔记'),
    photoAlt: T('Rickshaw pullers stride past storefronts with passengers riding behind them.', '车夫迈步跑过店铺，乘客坐在身后的人力车上。'),
    pause: T('Pause preview', '暂停翻页'),
    play: T('Play preview', '播放预览'),
    replay: T('Replay the story', '重看三个情节'),
    marked: T('Sample note for the circled line', '圈出这句后的批注示例'),
    markedDefault: T('Sample margin note', '页边批注示例'),
    observe: T('Observation', '观察'),
    infer: T('Inference', '推断'),
    example: T('Example from the notebook', '笔记示例'),
    yourFirst: T('From your notebook', '来自你的批注'),
    first: T('If Xiangzi works hard enough to buy a rickshaw, he can always earn on his own.', '只要祥子肯吃苦、买得起车，他就能一直靠自己谋生。'),
    saved: T('Revision saved alongside the first inference.', '新推断已保存，原来的批注也还在。'),
    circled: T('My circled line', '我圈出的句子'),
    firstLabel: T('First inference · Chapter 1', '起初的推断 · 第1章'),
    sourceLabel: T('Later evidence', '后文证据'),
    revisedLabel: T('Revised inference', '修订后的推断'),
    yourObservation: T('My observation', '我的观察'),
    edition: T('My edition and page', '我的版本和页码'),
    stored: T('Your notebook saves in this browser, including your revisions.', '这本笔记和修订记录会保存在当前浏览器中。'),
    temporary: T('Notes stay here until you leave or reload this page.', '笔记暂存在本页，离开或刷新后会消失。')
  };
  const revisionModels = {
    1: [
      T('Xiangzi’s savings bought his first rickshaw. Huniu’s payment shows that getting another can depend on someone else’s help.', '祥子靠积蓄买了第一辆车。后来虎妞出钱，说明再得车也可能要靠别人帮忙。'),
      T('Xiangzi pulls a rickshaw he dislikes. He can keep working by accepting a choice he would rather avoid.', '祥子还是拉起了自己不喜欢的车。为了继续干活，他得接受一辆不合心意的车。')
    ],
    2: [
      T('Hard work helps Xiangzi buy a rickshaw. Keeping it also depends on what happens in his life, such as a family expense.', '辛苦攒钱能让祥子买到车，可家里有急事要花钱时，他未必保得住车。'),
      T('Xiangzi once saved enough to buy a rickshaw on his own. After the funeral, he has lost the rickshaw and leaves the courtyard where he lived.', '祥子曾靠自己攒钱买车。办完丧事，他没能留住车，也离开了住过的大杂院。')
    ]
  };
  const pairs = [
    {indices: [0, 1], label: T('Chapters 1 + 17', '第1章和第17章'), claim: T('Xiangzi chooses a shared birthday for himself and his new rickshaw. Later he accepts Huniu’s help to buy another. Both events show how much he values having his own rickshaw.', '祥子给自己和新车定了同一个生日，后来又接受虎妞的帮助买车。两件事都说明他很看重有一辆自己的车。')},
    {indices: [0, 2], label: T('Chapters 1 + 20', '第1章和第20章'), claim: T('The shared birthday and funeral sale show how easily Xiangzi can lose the independence he worked for.', '从人和车同过生日，到卖车办丧事，可见祥子辛苦挣来的独立并不牢靠。')},
    {indices: [1, 2], label: T('Chapters 17 + 20', '第17章和第20章'), claim: T('Huniu’s purchase and the funeral sale show how family circumstances shape Xiangzi’s work.', '虎妞出钱买车，祥子后来又为办丧事卖车，可见家里的变故会左右他的生计。')}
  ];
  const photoDetails = [
    {x: 61, y: 73, title: T('Wheel', '车轮'), note: T('Spokes run from the center of the wheel to its outer edge.', '一根根辐条从轮心伸向外圈。')},
    {x: 78, y: 60, title: T('Shafts', '车把'), note: T('The puller holds the long shafts to pull and steer the rickshaw.', '车夫握着长车把，用它们拉车和转向。')},
    {x: 63, y: 55, title: T('Seat', '座位'), note: T('The passenger sits behind the puller, above the bar that joins the wheels.', '乘客坐在车夫身后，座位在连接两侧车轮的车轴上方。')}
  ];

  const question = (q, options, explain) => ({q, options, answer: 0, explain});
  const quiz = [
    question(T('Which note is an observation from Chapter 1?', '下面哪条是对第一章原文内容的观察？'), [
      T('Xiangzi picks a shared birthday for himself and his new rickshaw.', '祥子给自己和新车定了同一个生日。'),
      T('Xiangzi sees the rickshaw as the start of a new life.', '祥子把新车看作新生活的开始。'),
      T('Xiangzi thinks money matters more than friends.', '祥子觉得钱比朋友重要。')
    ], T('The shared birthday is a detail readers can find in Chapter 1. Its meaning takes interpretation.', '第一章写了人和车同过生日。这个细节意味着什么，则需要推断。')),
    question(T('What does the shared birthday most strongly suggest?', '人和车同过生日，最能说明什么？'), [
      T('Buying his own rickshaw is a big event in Xiangzi’s life.', '买下自己的车对祥子是件大事。'),
      T('Xiangzi plans to replace the rickshaw soon.', '祥子打算很快换车。'),
      T('The seller makes Xiangzi celebrate the purchase.', '卖车人要求祥子庆祝这笔交易。')
    ], T('By giving the rickshaw a birthday, Xiangzi treats the purchase as a milestone in his own life.', '祥子特地把买车日定作生日，可见买车对他是件人生大事。')),
    question(T('Which reference helps a friend find a scene in a different edition?', '朋友手里的版本和你不同。哪种记法最方便找到同一处情节？'), [
      T('Chapter 17, when Huniu pays for the used rickshaw.', '第十七章，虎妞出钱买旧车处。'),
      T('Page 112.', '第112页。'),
      T('Somewhere near the middle.', '大概在书的中间。')
    ], T('The chapter and event identify the scene even when the page number changes.', '页码会随版本变化。用章号和事件一起定位，更容易找到同一处。')),
    question(T('Which later clue tests the idea that Xiangzi always gets by on his own?', '哪条后文线索最能检验“祥子总能靠自己过下去”这个推断？'), [
      T('Huniu pays for the rickshaw in Chapter 17.', '第十七章，虎妞出钱买车。'),
      T('Xiangzi chooses a birthday in Chapter 1.', '第一章，祥子定下生日。'),
      T('The first rickshaw costs 96 silver dollars in Chapter 1.', '第一章，第一辆车花了九十六块大洋。')
    ], T('Her payment shows that getting back to work can depend on someone else’s help.', '虎妞出钱说明，祥子能再拉上自己的车，有时要靠别人帮忙。')),
    question(T('Which object links the three episodes?', '哪件物品把这里的三个情节串了起来？'), [
      T('A rickshaw, though the vehicles change.', '人力车，尽管前后并非同一辆。'),
      T('A pouch containing the same coins.', '一个始终装着同样铜钱的钱袋。'),
      T('A photograph hanging on the same wall.', '一张始终挂在同一面墙上的照片。')
    ], T('Getting and losing rickshaws keeps bringing Xiangzi’s hope of a steady livelihood into view.', '车的得失反复出现，让读者看到祥子想有一份稳定生计的愿望。')),
    question(T('Which notebook entry makes the change in thinking easiest to follow?', '哪种记法最容易让人看出想法是怎样变的？'), [
      T('Keep the first note. Add the later chapter and explain your revision.', '留下原批注，再记下后文章号和修订理由。'),
      T('Erase the first note. Write down the final thought by itself.', '擦掉原批注，只留下最后的想法。'),
      T('Copy a new chapter summary over the old note.', '抄一段新情节，盖住原批注。')
    ], T('Keeping both notes shows which new detail changed your first inference.', '把修改前后的批注放在一起，读者就能看出是哪条新线索改变了原来的想法。')),
    question(T('Which claim is supported by both Chapter 1 and Chapter 20?', '第一章和第二十章合在一起，能支持哪个人物观点？'), [
      T('Xiangzi works for independence, but events can take it away.', '祥子努力争取独立，但生活变故可能让他失去它。'),
      T('Xiangzi has always disliked pulling a rickshaw.', '祥子一直不喜欢拉车。'),
      T('Xiangzi starts buying rickshaws to resell at a profit.', '祥子买车是为了转手赚钱。')
    ], T('His savings buy a new rickshaw in Chapter 1. A funeral expense forces him to sell one in Chapter 20.', '第一章，祥子用积蓄买新车。第二十章，他为筹丧葬费卖掉车。')),
    question(T('You notice a puller leaning forward in the street film. What does that evidence help you explain?', '在老街影片里看到车夫身体前倾，这条证据能帮你说明什么？'), [
      T('What pulling a rickshaw looked like in the street.', '街头拉人力车时的动作。'),
      T('What Xiangzi thinks about selling his rickshaw.', '祥子卖车时的心情。'),
      T('Which page Chapter 17 starts on in your edition.', '你手中的版本从哪页开始第十七章。')
    ], T('Footage can show how people worked. Use the novel to support claims about its character.', '影像能呈现劳动的情形。要分析小说人物，还要回到小说找证据。'))
  ];

  Lab.ready(() => {
    const freshNote = () => ({marked: null, observe: '', infer: '', page: ''});
    const storageKey = 'yw-xiangzi-annotation-v1';
    const emptyState = () => ({notes: episodes.map(freshNote), revisions: [], drafts: {}, claim: '', pair: [0, 2]});
    function load() {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (saved?.notes?.length === episodes.length && Array.isArray(saved.revisions)) {
          return {...emptyState(), ...saved};
        }
      } catch {}
      return emptyState();
    }
    const state = load();
    let storageAvailable = true;
    const L = Lab.L;
    function write(id, text) {
      const el = $(id);
      const value = text ? L(text) : '';
      if (el.dataset.xText === value) return;
      el.textContent = value;
      el.dataset.xText = value;
    }
    const sayStorage = () => write('storage', storageAvailable ? copy.stored : copy.temporary);
    function save() {
      let available;
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
        available = true;
      } catch {
        available = false;
      }
      if (available !== storageAvailable) {
        storageAvailable = available;
        sayStorage();
      }
    }
    let hero = 0;
    let active = 0;
    let later = 1;
    let detail = 0;
    let revisionSaved = false;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !motion.matches;
    let inView = false;
    let timer;

    function node(tag, text, className) {
      const el = document.createElement(tag);
      if (text) el.textContent = L(text);
      if (className) el.className = className;
      return el;
    }
    function userText(tag, text, className) {
      const el = node(tag, text, className);
      el.setAttribute('data-noread', '');
      el.dir = 'auto';
      return el;
    }
    function setPressed(button, on) {
      button.setAttribute('aria-pressed', String(on));
    }
    function clipButton(label, target, click) {
      const button = node('button', null, 'x-button');
      button.type = 'button';
      button.setAttribute('aria-controls', 'x-' + target);
      const text = node('span', label, 'pline');
      button.append(text);
      button.onclick = click;
      return button;
    }
    function changeAnimation(el) {
      el.classList.remove('x-changed');
      requestAnimationFrame(() => el.classList.add('x-changed'));
    }
    const recordedClue = index => state.notes[index].marked ?? episodes[index].primary;
    const clue = (index, line = recordedClue(index)) => episodes[index].lines[line];
    const sampleKey = () => ({later, line: recordedClue(later), early: state.notes[0].infer.trim()});
    const draftKey = () => JSON.stringify(sampleKey());
    if (state.draft) state.drafts[draftKey()] = state.draft;
    delete state.draft;
    save();

    function framePhoto(el, {x, y, scale}, center = false) {
      const offset = point => Math.max(1 - scale, Math.min(0, .5 - scale * point / 100));
      const dx = center ? offset(x) : (1 - scale) * x / 100;
      const dy = center ? offset(y) : (1 - scale) * y / 100;
      el.style.setProperty('--x-photo-x', (dx * 100) + '%');
      el.style.setProperty('--x-photo-y', (dy * 100) + '%');
      el.style.setProperty('--x-photo-scale', scale);
      el.style.setProperty('--x-spot-x', (x * scale + dx * 100) + '%');
      el.style.setProperty('--x-spot-y', (y * scale + dy * 100) + '%');
    }
    const heroButtons = episodes.map((episode, i) => {
      const button = clipButton(episode.chapter, 'hero-copy', () => {
        playing = false;
        setHero(i);
        schedule();
      });
      button.append(node('small', episode.tab, 'pline'));
      $('fan').append(button);
      return button;
    });
    const deskButtons = episodes.map((episode, i) => {
      const button = clipButton(episode.chapter, 'story-lines', () => selectEpisode(i));
      button.append(node('span', episode.tab, 'pline'));
      $('tabs').append(button);
      return button;
    });
    const laterButtons = [1, 2].map(i => {
      const button = clipButton(episodes[i].chapter, 'later-clue', () => {
        if (i !== later) revisionSaved = false;
        later = i;
        renderComparison(true);
      });
      $('later-tabs').append(button);
      return button;
    });
    const claimButtons = pairs.map(pair => {
      const button = clipButton(pair.label, 'evidence-pair', () => {
        state.pair = pair.indices;
        renderClaim();
        save();
      });
      $('claim-tabs').append(button);
      return button;
    });
    const lensButtons = photoDetails.map((item, i) => {
      const button = clipButton(item.title, 'lens-caption', () => {
        detail = i;
        renderLens();
      });
      $('lens-controls').append(button);
      return button;
    });

    function renderLens() {
      const item = photoDetails[detail];
      framePhoto($('lens'), {...item, scale: 1.65}, true);
      write('lens-caption', labelled(item.title, item.note));
      lensButtons.forEach((button, i) => {
        setPressed(button, i === detail);
        button.firstChild.textContent = L(photoDetails[i].title);
      });
    }

    function setHero(index) {
      hero = index;
      renderHero();
      changeAnimation($('hero-copy'));
    }
    function renderHero() {
      const episode = episodes[hero];
      const host = $('hero-copy');
      host.setAttribute('aria-live', playing ? 'off' : 'polite');
      host.replaceChildren(node('p', episode.chapter, 'x-index'), node('h2', episode.title), node('p', episode.opening ?? clue(hero, episode.primary)));
      framePhoto($('exhibit'), episode.focus);
      heroButtons.forEach((button, i) => setPressed(button, i === hero));
      write('play', playing ? copy.pause : hero === episodes.length - 1 ? copy.replay : copy.play);
      $('play').hidden = false;
    }
    function schedule() {
      clearTimeout(timer);
      if (!playing || !inView || document.hidden) return;
      timer = setTimeout(() => {
        if (hero === episodes.length - 1) {
          playing = false;
          renderHero();
          return;
        }
        setHero(hero + 1);
        schedule();
      }, 5200);
    }
    $('play').onclick = () => {
      playing = !playing;
      if (playing && hero === episodes.length - 1) setHero(0);
      else renderHero();
      schedule();
    };
    motion.addEventListener('change', event => {
      if (!event.matches) return;
      playing = false;
      renderHero();
      schedule();
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        schedule();
      }, {threshold: .35});
      observer.observe($('leaf'));
    } else {
      inView = true;
      schedule();
    }
    document.addEventListener('visibilitychange', schedule);
    $('open').addEventListener('click', () => {
      playing = false;
      renderHero();
      schedule();
      selectEpisode(hero);
    });

    const sceneButtons = [0, 1].map(line => {
      const button = clipButton(null, 'marked', () => {
        const note = state.notes[active];
        note.marked = note.marked === line ? null : line;
        save();
        paintCircle();
        if (active === later) {
          revisionSaved = false;
          renderComparison();
        }
        renderClaim();
      });
      button.className = 'x-line';
      const mark = node('span', null, 'x-line-mark');
      mark.setAttribute('aria-hidden', 'true');
      button.prepend(mark);
      $('story-lines').append(button);
      return button;
    });
    const noteFields = ['observe', 'infer', 'page'];
    const labelled = (label, text) => T(label.en + ' · ' + text.en, label.zh + ' · ' + text.zh);
    function paintCircle() {
      const selected = state.notes[active].marked;
      sceneButtons.forEach((button, i) => {
        setPressed(button, i === selected);
        button.firstChild.textContent = i === selected ? '◉' : '○';
      });
      const line = recordedClue(active);
      write('marked', selected === null ? copy.markedDefault : copy.marked);
      write('observation-sample', labelled(copy.observe, clue(active, line)));
      write('inference-sample', labelled(copy.infer, episodes[active].inferences[line]));
    }
    function selectEpisode(index) {
      active = index;
      const episode = episodes[index];
      deskButtons.forEach((button, i) => setPressed(button, i === active));
      write('story-chapter', episode.chapter);
      write('story-title', episode.title);
      sceneButtons.forEach((button, i) => { button.lastChild.textContent = L(episode.lines[i]); });
      noteFields.forEach(key => { $(key).value = state.notes[active][key]; });
      paintCircle();
    }
    noteFields.forEach(key => $(key).addEventListener('input', () => {
      state.notes[active][key] = $(key).value;
      if (active === 0 && key === 'infer') {
        revisionSaved = false;
        renderComparison();
      }
      if (key !== 'infer') renderClaim();
      save();
    }));
    const sceneText = (episode, lang) => episode.lines.map(line => line[lang]).join(lang === 'zh' ? '' : ' ');
    $('listen').onclick = () => Lab.speak(sceneText(episodes[active], Lab.lang));

    function renderComparison(animate = false) {
      const {early, line} = sampleKey();
      write('early-label', early ? copy.yourFirst : copy.example);
      $('early-note').hidden = !!early;
      $('early-custom').hidden = !early;
      $('early-custom').textContent = early;
      write('early-note', copy.first);
      laterButtons.forEach((button, i) => setPressed(button, later === i + 1));
      write('later-clue', clue(later, line));
      write('later-chapter', episodes[later].chapter);
      write('revision-model', revisionModels[later][line]);
      if (animate) changeAnimation($('thread'));
      const draft = state.drafts[draftKey()] ?? '';
      if ($('revised').value !== draft) $('revised').value = draft;
      $('save-revision').disabled = !draft.trim();
      write('linked', revisionSaved ? copy.saved : null);
    }
    $('revised').addEventListener('input', () => {
      const value = $('revised').value;
      if (value) state.drafts[draftKey()] = value;
      else delete state.drafts[draftKey()];
      $('save-revision').disabled = !value.trim();
      revisionSaved = false;
      write('linked', null);
      save();
    });
    function renderHistory() {
      $('history').hidden = !state.revisions.length;
      $('history-list').replaceChildren(...state.revisions.map(entry => {
        const row = node('li');
        const list = node('dl');
        function add(label, value) {
          const group = node('div');
          group.append(node('dt', label), value);
          list.append(group);
        }
        add(copy.firstLabel, entry.early ? userText('dd', entry.early) : node('dd', copy.first));
        const evidence = node('dd');
        evidence.append(node('span', episodes[entry.later].chapter, 'pline'), ' · ', node('span', clue(entry.later, entry.line), 'pline'));
        add(copy.sourceLabel, evidence);
        add(copy.revisedLabel, userText('dd', entry.revised));
        row.append(list);
        return row;
      }));
    }
    $('save-revision').onclick = () => {
      const revised = $('revised').value.trim();
      if (!revised) return;
      state.revisions.unshift({...sampleKey(), revised});
      delete state.drafts[draftKey()];
      revisionSaved = true;
      renderHistory();
      renderComparison();
      $('revised').focus();
      save();
    };

    function sourceNote(label, value) {
      const line = node('p', null, 'x-note-ref');
      line.append(node('strong', label), ' · ', userText('span', value, 'x-raw'));
      return line;
    }
    function renderClaim() {
      const pair = pairs.find(({indices}) => indices.every(index => state.pair.includes(index))) ?? pairs[1];
      claimButtons.forEach((button, i) => setPressed(button, pairs[i] === pair));
      $('evidence-pair').replaceChildren(...pair.indices.map(index => {
        const note = state.notes[index];
        const episode = episodes[index];
        const card = node('article');
        card.append(node('h3', episode.chapter), node('p', clue(index, episode.primary)));
        if (note.marked !== null && note.marked !== episode.primary) {
          card.append(node('p', labelled(copy.circled, clue(index)), 'x-note-ref'));
        }
        if (note.observe.trim()) card.append(sourceNote(copy.yourObservation, note.observe));
        if (note.page.trim()) card.append(sourceNote(copy.edition, note.page));
        return card;
      }));
      write('claim-model', pair.claim);
    }
    $('my-claim').value = state.claim;
    $('my-claim').addEventListener('input', () => {
      state.claim = $('my-claim').value;
      save();
    });

    function renderLanguage() {
      document.title = L(copy.pageTitle) + ' · ' + L(Lab.UI.home);
      const nav = document.querySelector('.lab-nav');
      const voice = nav?.querySelector('.lab-voice');
      const theme = nav?.querySelector('.lab-theme');
      if (voice) {
        voice.title = L(T('Read-aloud voice', '朗读声音'));
        voice.setAttribute('aria-label', voice.title);
      }
      if (theme) {
        theme.title = L(Lab.UI.theme);
        theme.setAttribute('aria-label', theme.title);
      }
      nav?.querySelectorAll('.lab-lang button').forEach(button => setPressed(button, button.dataset.lang === Lab.lang));
      $('photo').alt = L(copy.photoAlt);
      for (const [buttons, indexes] of [[heroButtons, [0, 1, 2]], [deskButtons, [0, 1, 2]], [laterButtons, [1, 2]]]) {
        buttons.forEach((button, i) => {
          const episode = episodes[indexes[i]];
          button.firstChild.textContent = L(episode.chapter);
          if (buttons === heroButtons || buttons === deskButtons) button.lastChild.textContent = L(episode.tab);
        });
      }
      claimButtons.forEach((button, i) => { button.firstChild.textContent = L(pairs[i].label); });
      renderHero();
      selectEpisode(active);
      renderComparison();
      renderHistory();
      renderClaim();
      renderLens();
      sayStorage();
    }
    Lab.onLang(renderLanguage);
    Lab.quiz($('quiz'), quiz, {count: quiz.length});
    const quizQuestion = $('quiz').querySelector('.qtext');
    const quizFeedback = $('quiz').querySelector('.feedback');
    quizQuestion.tabIndex = -1;
    quizFeedback.classList.add('pline');
    quizFeedback.setAttribute('role', 'status');
    quizFeedback.tabIndex = -1;
    $('quiz').querySelector('.qnext').classList.add('pline');
    $('quiz').addEventListener('click', event => {
      if (event.target.closest('.qnext')) quizQuestion.focus();
      else if (event.detail === 0 && event.target.closest('.opt')) quizFeedback.focus({preventScroll: true});
    });

    // Static prose is collected by Lab.blockTexts. Register every alternate panel and control,
    // including collapsed prose and the full scene strings used by the Listen button.
    const readRows = pairs => pairs.flatMap(pair => ['en', 'zh'].map(lang => [pair[lang], lang]));
    const readPairs = [
      ...Object.values(copy), ...pairs.flatMap(pair => [pair.label, pair.claim]), ...Object.values(revisionModels).flat(),
      ...photoDetails.flatMap(item => [item.title, labelled(item.title, item.note)]),
      ...episodes.flatMap(episode => [
        episode.chapter, episode.tab, episode.title, ...episode.lines,
        ...(episode.opening ? [episode.opening] : []),
        ...episode.lines.flatMap(line => [labelled(copy.observe, line), labelled(copy.circled, line)]),
        ...episode.inferences.map(inference => labelled(copy.infer, inference)),
        ...episode.lines.map(line => T(episode.chapter.en + ' · ' + line.en, episode.chapter.zh + ' · ' + line.zh)),
        T(sceneText(episode, 'en'), sceneText(episode, 'zh'))
      ]),
      ...Array.from(document.querySelectorAll('.x-hero [data-zh], .x-section [data-zh]'), el => T(el.dataset.en ?? el.textContent, el.dataset.zh)),
      ...Array.from(document.querySelectorAll('.x-section [data-zh-placeholder]'), el => T(el.dataset.enPh ?? el.placeholder, el.dataset.zhPlaceholder))
    ];
    const heading = document.createElement('div');
    const heroTitle = document.querySelector('.x-hero h1');
    function titleText(html) {
      heading.innerHTML = html.replace(/<br\s*\/?\s*>/gi, ' ');
      return heading.textContent;
    }
    readPairs.push(T(titleText(heroTitle.dataset.enHtml ?? heroTitle.innerHTML), titleText(heroTitle.dataset.zhHtml)));
    Lab.readAll(() => readRows(readPairs));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
      Lab.registerPool(readRows([
        Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
        ...quiz.map(({options}) => T(Lab.UI.wrong.en + options[0].en, Lab.UI.wrong.zh + options[0].zh))
      ]));
    }
  });
})();
