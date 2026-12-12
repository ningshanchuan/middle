(() => {
  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const local = text => Lab.L(text);
  const translation = node => Lab.lang === 'zh' ? node.dataset.zh : node.dataset.en;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sheets = [$('source0'), $('source1'), $('source2')];
  const stops = [...$('stops').children];
  const pins = [...$('pins').children];
  const evidence = [null, null, null];
  const originals = [false, false];
  const moldViews = [$('mold-detail'), $('mold-context')];
  const evidenceCards = [...$('claim-evidence').children];
  const wrongPrefix = pair('Not quite. Answer: ', '不对，正确答案：');
  const words = {
    pause: pair('Pause motion', '暂停动画'),
    play: pair('Play motion', '播放动画'),
    original: pair('Original Chinese', '古籍原文'),
    empty: pair('Choose a detail', '选一条细节'),
    none: pair('Choose a detail from each source.', '从每份史料中各选一条细节。'),
    one: pair('One detail pinned. Try another stop.', '已钉上一条细节。还可以看看另一站。'),
    two: pair('Two details pinned. Try the third stop.', '已钉上两条细节。还可以看看第三站。'),
    three: pair('All three details pinned. Compare them on the board.', '三条细节都已钉好，可以对照着看了。'),
    evidenceUsed: pair('Supports this label', '支持这条说明'),
    evidenceOutside: pair('Outside this label', '不在说明范围内'),
    evidenceGap: pair('Cannot establish this', '无法证实这条说法'),
    textbook: pair('China Grade 7 history · Song and Yuan city life and culture, with a material culture extension.', '统编七年级下册历史 · 宋元时期的都市和文化；延伸到明清物质文化。'),
    quizRight: pair('Correct!', '答对了！'),
    quizNext: pair('Next question ▶', '下一题 ▶'),
    quizAgain: pair('Play again ↺', '再来一轮 ↺'),
    fullscreen: pair('Full screen', '全屏'),
    exitFullscreen: pair('Exit full screen', '退出全屏'),
    voice: pair('Read-aloud voice', '朗读声音'),
    theme: pair('Toggle dark mode', '切换深色模式')
  };
  const comparisons = [
    {
      left: pair('Until dawn', '一直到天亮'),
      leftNote: pair('Meng describes crowds in the night market right through to dawn.', '孟元老写到，夜市人群熙熙攘攘，直到天亮。'),
      right: pair('Until the last watch', '买卖到五更'),
      rightNote: pair('Wu describes people trading and strolling on the main street late into the night.', '吴自牧写到，大街上还有人做买卖、赏月闲游。'),
      conclusion: pair('Both writers describe late trading on Mid-Autumn night. Neither gives a crowd count.', '两篇都写到中秋夜里还有买卖，却都没记下参加的人数。')
    },
    {
      left: pair('Taverns and terraces', '酒楼和台榭'),
      leftNote: pair('Meng describes people watching from taverns and wealthy families decorating terraces.', '孟元老写到，人们在酒楼赏月，富贵人家装饰台榭。'),
      right: pair('Tall buildings and small terraces', '高楼和小月台'),
      rightNote: pair('Wealthy families went up tall buildings. Shopkeeping families held meals on small terraces.', '富贵人家登高楼，开店的人家在小露台上摆家宴。'),
      conclusion: pair('Moon-viewing appears in both sources. The writers highlight different places and groups within their cities.', '两篇都记下了赏月。两位作者各自写到的场所和人群有所不同。')
    },
    {
      left: pair('A city remembered', '追忆旧都'),
      leftNote: pair('Meng hoped future readers would remember old Bianjing. Some details came from what other people told him.', '孟元老希望后人了解旧都的风俗。他笔下有些细节来自他人的讲述。'),
      right: pair('A city described', '记录临安'),
      rightNote: pair('Wu gives readers a picture of city life. He mentions wealthy people, shopkeepers and people with little money.', '吴自牧给读者描绘了临安的生活，笔下有富贵人家、店户，也有贫苦居民。'),
      conclusion: pair('The intended audience is the people a writer hopes will read the book. Festival-goers are the people the chapter describes.', '预期读者是作者希望读到这本书的人。过节的人是作者记录的对象。')
    }
  ];
  const claims = [
    {
      scope: pair('Two city accounts', '两城的记载'),
      status: pair('Supported by both Song accounts', '两篇宋代史料都能支持'),
      text: pair('Both Song city accounts describe moon-viewing and late trading at Mid-Autumn.', '两篇宋代都城的记载都提到中秋赏月和夜间买卖。'),
      note: pair('Meng mentions taverns and a market until dawn. Wu mentions moon-viewers and trade until the last watch.', '孟元老写到酒楼赏月、夜市至天明。吴自牧写到游人赏月、街市买卖到五更。')
    },
    {
      scope: pair('Song cities and the Qing court', '两座宋代都城和清宫'),
      status: pair('Supported across three sources', '三份史料合起来能支持'),
      text: pair('The Song city accounts describe moon-viewing. A Qing court mold carries a Moon Palace design.', '宋代两城的记载写到赏月。清宫的一件月饼模子刻有月宫纹样。'),
      note: pair('The Moon appears in both periods. In the books it is something to watch. On the mold it is part of a legend.', '两个时期都留下了和月亮有关的史料。书里写人们赏月，木模上刻的是传说中的月宫。')
    },
    {
      scope: pair('Every household', '所有人家'),
      status: pair('A conjecture · More evidence needed', '一种推测 · 还需要证据'),
      text: pair('Every Song family made mooncakes with wooden molds like the Qing court’s.', '宋代家家户户都用清宫那样的木模做月饼。'),
      note: pair('The mold documents a later court practice. To test the claim, look for Song recipes or dated finds from several places.', '这件木模说明的是后来的宫廷做法。检验这个推测，要找宋代食谱，或多地年代明确的出土实物。')
    }
  ];
  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(pair('Which order matches the settings shown on the timeline?', '时间轴上，三个场景按什么顺序排列？'), [
      pair('Bianjing, Lin’an, Qing court', '汴京、临安、清宫'), pair('Lin’an, Bianjing, Qing court', '临安、汴京、清宫'), pair('Qing court, Lin’an, Bianjing', '清宫、临安、汴京')
    ], 0, pair('Bianjing was the Northern Song capital. Lin’an was the Southern Song capital. The Qing court comes centuries later.', '汴京是北宋都城，临安是南宋都城。清代宫廷的实物要晚几百年。')),
    question(pair('What does the date on Meng’s preface tell us?', '孟元老在序里写下的日期，能说明什么？'), [
      pair('The year the Qing mold was made', '清宫木模的制成年份'), pair('The year Meng wrote the preface', '孟元老写序的年份'), pair('The date of the festival he describes', '文中中秋节发生的年份')
    ], 1, pair('The date tells us when Meng wrote his preface. It came decades after the city life he describes.', '这个日期说明孟元老何时写序。那时离他记述的都城生活已过了数十年。')),
    question(pair('Which detail do both Song chapters describe?', '两篇宋代《中秋》都写到了什么？'), [
      pair('The exact number of people in the streets', '上街人数的准确统计'), pair('Wooden molds carved with rabbits', '刻有玉兔的木模'), pair('Moon-viewing and late trading', '赏月和夜间买卖')
    ], 2, pair('Both books describe moon-viewers. Meng’s market lasts until dawn, and Wu’s trading lasts until the final night watch.', '两篇都写了赏月。孟元老笔下的夜市直到天亮，吴自牧笔下的街市买卖持续到五更。')),
    question(pair('Who does Wu say held family meals on small terraces?', '吴自牧写到，谁在小露台上摆家宴？'), [
      pair('Qing palace cooks', '清宫厨师'), pair('Shopkeeping families', '开店的人家'), pair('Every family in both cities', '两座都城的所有人家')
    ], 1, pair('Wu names shopkeeping households. Their meals offer one example of family celebration in Lin’an.', '吴自牧写的是开店的人家。露台上的家宴是临安家庭过节的一个例子。')),
    question(pair('Which question is best answered by the Qing mold and its museum context?', '清宫木模和博物馆的说明最适合回答哪个问题？'), [
      pair('What design could Qing cooks press onto a mooncake?', '清宫厨师能在月饼上印出什么图案？'), pair('How many taverns opened in Bianjing?', '汴京有多少家酒楼开门？'), pair('How late did shopkeepers trade in Lin’an?', '临安店户做买卖到多晚？')
    ], 0, pair('The carving shows the Moon Palace design. The museum connects the mold with Qing court kitchens.', '木模上刻着月宫纹样。博物馆结合档案说明，这类模子用于清宫制作月饼。')),
    question(pair('Who is the audience for Meng’s written account?', '《东京梦华录》的读者是谁？'), [
      pair('Everyone mentioned in the festival chapter', '《中秋》一节里写到的所有人'), pair('Only cooks preparing festival food', '专做节日食品的厨师'), pair('People who would read about the old city', '通过读书了解旧都风俗的人')
    ], 2, pair('Meng wanted later readers to learn about Bianjing. The festival participants are people he describes.', '孟元老希望后来的读者了解旧都。过节的人是他笔下描写的对象。')),
    question(pair('Which label stays within the evidence from all three sources?', '哪条说明同时符合三份史料提供的证据？'), [
      pair('Every Song family used a mold identical to the Qing one.', '宋代所有家庭都用与清宫相同的模具。'), pair('Song accounts describe moon-viewing, and a Qing court mold carries lunar imagery.', '宋代都城的记载写到赏月，清宫木模刻有月宫纹样。'), pair('The two Song cities celebrated in exactly the same places.', '两座宋代都城过节的场所完全相同。')
    ], 1, pair('Each part names the evidence behind it. The Song texts describe a practice, and the Qing object shows a design.', '两部分各有依据。宋代文字记录赏月习俗，清代实物展示月宫纹样。')),
    question(pair('Which find would help test whether some Song cooks used wooden molds?', '什么新发现有助于判断宋代是否有人使用过木模？'), [
      pair('Another photo of the modern Moon', '另一张现代的满月照片'), pair('Another Qing palace mooncake mold', '另一件清宫月饼模子'), pair('A securely dated Song kitchen record about using molds', '一份年代可靠、记有用模具做糕饼的宋代厨房记录')
    ], 2, pair('A dated record from the Song period can support a claim about Song cooking. Its place and purpose still matter.', '宋代记录能帮助判断当时的做法。还要看记录出自哪里、用来做什么。'))
  ];

  let era = 0, view = 0, comparison = 0, scope = 0;
  let playing = !reduced.matches;

  function pressed(buttons, selected) {
    [...buttons].forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
  }

  function renderPins() {
    const count = evidence.filter(Boolean).length;
    $('pin-status').textContent = local([words.none, words.one, words.two, words.three][count]);
    $('pin-status').classList.toggle('complete', count === evidence.length);
    pins.forEach((pin, i) => {
      pin.dataset.filled = String(!!evidence[i]);
      pin.querySelector('small').textContent = evidence[i] ? translation(evidence[i]) : local(words.empty);
      sheets[i].querySelectorAll('[data-clue]').forEach(button => button.setAttribute('aria-pressed', String(button === evidence[i])));
    });
  }

  function renderEra() {
    $('era').value = era;
    $('era').setAttribute('aria-valuetext', [...stops[era].children].map(translation).join(', '));
    pressed(stops, era);
    sheets.forEach((sheet, i) => { sheet.hidden = i !== era; });
  }

  function chooseEra(next, jump) {
    Lab.stopSpeech();
    era = next;
    renderEra();
    const sheet = sheets[era];
    sheet.classList.remove('revealing');
    requestAnimationFrame(() => sheet.classList.add('revealing'));
    if (jump) {
      stops[era].focus({ preventScroll: true });
      $('era').scrollIntoView({ block: 'start' });
    }
  }

  function renderOriginal(index) {
    const sheet = sheets[index];
    const [translated, original] = sheet.querySelectorAll('blockquote');
    const button = sheet.querySelector('.original');
    translated.hidden = originals[index];
    original.hidden = !originals[index];
    button.setAttribute('aria-pressed', String(originals[index]));
    button.textContent = local(words.original);
  }

  function renderMold() {
    pressed($('mold-views').children, view);
    moldViews.forEach((panel, i) => { panel.hidden = i !== view; });
  }

  function speak(target, lang = Lab.lang) {
    const copy = target.cloneNode(true);
    copy.querySelectorAll('rt,rp,.py').forEach(node => node.remove());
    Lab.speak(copy.textContent.trim(), { lang });
  }

  function renderComparison() {
    const choice = comparisons[comparison];
    const buttons = $('compare-tools').children;
    pressed(buttons, comparison);
    $('compare-lens').value = comparison;
    $('compare-lens').setAttribute('aria-valuetext', translation(buttons[comparison]));
    $('left-heading').textContent = local(choice.left);
    $('left-note').textContent = local(choice.leftNote);
    $('right-heading').textContent = local(choice.right);
    $('right-note').textContent = local(choice.rightNote);
    $('compare-note').textContent = local(choice.conclusion);
    $('night-watch').hidden = comparison !== 0;
  }

  function renderClaim() {
    const choice = claims[scope];
    $('scope').setAttribute('aria-valuetext', local(choice.scope));
    $('claim-status').textContent = local(choice.status);
    $('claim-text').textContent = local(choice.text);
    $('claim-note').textContent = local(choice.note);
    evidenceCards.forEach((card, i) => {
      const supports = scope === 1 || (scope === 0 && i < 2);
      card.dataset.use = supports ? 'yes' : 'no';
      card.querySelector('.evidence-status').textContent = local(supports ? words.evidenceUsed : scope === 0 ? words.evidenceOutside : words.evidenceGap);
    });
  }

  function renderMotion() {
    $('motion').textContent = local(playing ? words.pause : words.play);
    MoonScenes.setMotion(playing);
  }

  function renderPan() {
    const value = Number($('pan').value);
    $('pan-value').value = `${value}% / ${100 - value}%`;
    $('pan').setAttribute('aria-valuetext', Lab.lang === 'zh' ? `汴京 ${value}%，临安 ${100 - value}%` : `Bianjing ${value}%, Lin’an ${100 - value}%`);
    MoonScenes.pan(value);
  }

  function renderImprint(value) {
    $('imprint').value = value;
    $('press-value').value = `${value}%`;
    $('imprint').setAttribute('aria-valuetext', `${value}%`);
    MoonScenes.press(value);
  }

  function renderZoom() {
    const value = Number($('cake-zoom').value);
    $('zoom-value').value = `${value}%`;
    $('cake-zoom').setAttribute('aria-valuetext', `${value}%`);
    $('cake-photo').style.transform = `scale(${value / 100})`;
  }

  function registerSpeech() {
    const controls = [...document.querySelectorAll('main button[data-zh], main button [data-zh], main summary[data-zh], main label[data-zh]')]
      .map(node => pair(node.dataset.en || node.textContent, node.dataset.zh));
    const dynamic = [...Object.values(words), ...comparisons.flatMap(Object.values), ...claims.flatMap(Object.values), ...controls];
    const rows = values => values.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
    Lab.readAll(() => {
      // Collect passages and catalog notes that normally appear one at a time.
      const modes = [...document.querySelectorAll('.source-sheet, .passage blockquote, .mold-text, #night-watch')];
      const visibility = modes.map(node => node.hidden);
      const details = document.querySelector('.moon-details');
      const open = details.open;
      try {
        modes.forEach(node => { node.hidden = false; });
        details.open = true;
        return [...Lab.blockTexts(document.querySelector('main')), ...rows(dynamic)];
      } finally {
        modes.forEach((node, i) => { node.hidden = visibility[i]; });
        details.open = open;
      }
    });
    if (Lab.collectAll) Lab.registerPool(rows(quiz.flatMap(item => {
      const correct = item.options[item.answer];
      const feedback = pair(wrongPrefix.en + correct.en, wrongPrefix.zh + correct.zh);
      return [item.q, ...item.options, item.explain, feedback];
    })));
  }

  $('motion').addEventListener('click', () => { playing = !playing; renderMotion(); });
  reduced.addEventListener('change', event => { playing = !event.matches; renderMotion(); });
  $('pan').addEventListener('input', renderPan);
  $('era').addEventListener('input', event => chooseEra(Number(event.target.value), false));
  stops.forEach((button, i) => button.addEventListener('click', () => chooseEra(i, false)));
  pins.forEach((pin, i) => pin.addEventListener('click', () => chooseEra(i, true)));

  sheets.forEach((sheet, i) => {
    sheet.querySelectorAll('[data-clue]').forEach(button => button.addEventListener('click', () => {
      evidence[i] = evidence[i] === button ? null : button;
      renderPins();
    }));
    if (i < originals.length) {
      sheet.querySelector('.original').addEventListener('click', () => {
        Lab.stopSpeech(); originals[i] = !originals[i]; renderOriginal(i);
      });
      sheet.querySelector('.hear').addEventListener('click', () => {
        speak(sheet.querySelector('blockquote:not([hidden])'), originals[i] ? 'zh' : Lab.lang);
      });
    }
  });

  [...$('mold-views').children].forEach((button, i) => button.addEventListener('click', () => {
    Lab.stopSpeech(); view = i; renderMold();
  }));
  $('hear-mold').addEventListener('click', () => speak(moldViews[view].querySelector('p')));
  $('imprint').addEventListener('focus', MoonScenes.stopDemo);
  $('imprint').addEventListener('input', event => {
    MoonScenes.stopDemo();
    renderImprint(Number(event.target.value));
  });
  $('new-imprint').addEventListener('click', () => {
    MoonScenes.stopDemo();
    renderImprint(0);
    $('imprint').focus({ preventScroll: true });
  });
  $('cake-zoom').addEventListener('input', renderZoom);
  [...$('compare-tools').children].forEach((button, i) => button.addEventListener('click', () => {
    comparison = i; renderComparison();
  }));
  $('compare-lens').addEventListener('input', event => { comparison = Number(event.target.value); renderComparison(); });
  $('scope').addEventListener('input', event => { scope = Number(event.target.value); renderClaim(); });

  Lab.onLang(() => {
    renderEra();
    renderMotion();
    renderPan();
    originals.forEach((_, i) => renderOriginal(i));
    renderPins();
    renderMold();
    renderComparison();
    renderClaim();
    const footerUnit = document.querySelector('.lab-footer > p');
    if (footerUnit) footerUnit.textContent = local(words.textbook);
    for (const key of ['voice', 'theme']) {
      const control = document.querySelector(`.lab-${key}`);
      if (control) {
        control.title = local(words[key]);
        control.setAttribute('aria-label', control.title);
      }
    }
  });
  renderImprint(0);
  renderZoom();
  MoonScenes.demo(renderImprint);
  registerSpeech();
  const quizHost = $('moon-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const feedback = quizHost.querySelector('.feedback');
  const quizText = quizHost.querySelector('.qtext');
  feedback.classList.add('pline');
  feedback.setAttribute('role', 'status');
  feedback.tabIndex = -1;
  quizText.tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.qnext')) quizText.focus();
    if (event.detail === 0 && event.target.closest('.opt')) feedback.focus();
  });
})();
