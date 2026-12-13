(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({en, zh});
  const put = (selector, value) => { $(selector).textContent = Lab.L(value); };
  const setExample = (id, value) => {
    $(`#${id}-example`).innerHTML = value.en;
    $(`#${id}-gloss`).textContent = value.zh;
  };

  const readings = {
    guide: {
      status: pair('Linked to “saw.” The guide uses the telescope.', '已连到 saw。讲解员在用望远镜。'),
      line: pair('<mark>Using a telescope</mark>, the guide saw the visitor.', '讲解员用望远镜看见了参观者。'),
      note: pair('The guide comes right after the opening phrase. That tells us who uses the telescope.', '逗号后紧跟讲解员，写清了谁在用望远镜。')
    },
    visitor: {
      status: pair('Linked to “the visitor.” The visitor carries the telescope.', '已连到 the visitor。参观者拿着望远镜。'),
      line: pair('The guide saw the visitor <mark>who was carrying a telescope</mark>.', '讲解员看见了那位拿着望远镜的参观者。'),
      note: pair('“Who was carrying” follows “the visitor” and identifies which visitor the guide saw.', '紧接在参观者后面的 who was carrying 写清了是谁拿着望远镜。')
    }
  };
  const opener = {
    draft: {
      line: pair('<mark>Stepping into the gallery</mark>, the lantern flickered.', '走进展厅时，灯笼闪了一下。（英文读起来像是灯笼走了进去。）'),
      note: pair('The draft gives the lantern both actions. The intended actor is missing.', '照原稿的写法，走路和闪烁的都是灯笼。真正走进展厅的人没写出来。'),
      visual: pair('The lantern flickers. The doorway is empty.', '灯笼闪着，门口空无一人。'),
      phrase: 'Stepping into the gallery',
      target: pair('The lantern · the walker is missing', '似乎是灯笼 · 真正走进去的人没写出来')
    },
    subject: {
      line: pair('<mark>Stepping into the gallery</mark>, Mina noticed the lantern flicker.', '走进展厅时，米娜看见灯笼闪了一下。'),
      note: pair('Mina comes right after the comma. She’s the one who steps inside and sees the lantern flicker.', '逗号后是米娜。走进展厅的是她，她看见灯笼闪了一下。'),
      visual: pair('Mina steps through the doorway toward the light.', '米娜走进门，朝灯光走去。'),
      phrase: 'Stepping into the gallery',
      target: pair('Mina · subject after the comma', '米娜 · 逗号后的主语')
    },
    clause: {
      line: pair('<mark>As Mina stepped into the gallery</mark>, the lantern flickered.', '米娜走进展厅时，灯笼闪了一下。'),
      note: pair('The opener now names its own actor. The lantern stays the subject of “flickered.”', '开头已经写出米娜走进展厅。后半句的主语仍是灯笼。'),
      visual: pair('Mina steps through the doorway toward the light.', '米娜走进门，朝灯光走去。'),
      phrase: 'As Mina stepped into the gallery',
      target: pair('Mina · subject inside the opener', '米娜 · 开头从句里的主语')
    }
  };
  const photo = {
    wide: {
      label: pair('The line of visitors', '整排游客'),
      line: pair('<mark>Posing beside the lawn</mark>, visitors raise their hands. Several stand along the railing.', '游客在草坪旁举手摆姿势。几位游客沿栏杆站着。'),
      note: pair('The opening phrase describes the visitors. The second sentence tells us where they stand.', '句首短语说明游客在哪里摆姿势。第二句补充他们站的位置。')
    },
    close: {
      label: pair('Hands in the foreground', '前景中的双手'),
      line: pair('A visitor <mark>in the foreground</mark> lifts both hands. Her fingers spread apart.', '前景里，一位游客举起双手，张开了手指。'),
      note: pair('“In the foreground” tells us which visitor. The foreground is the part of the photo closest to the camera.', 'In the foreground 说明是哪位游客。前景是照片里离镜头最近的部分。')
    }
  };
  const labels = {
    pause: pair('Pause motion', '暂停动画'), resume: pair('Play motion', '播放动画'),
    still: pair('Motion is paused by your device setting.', '已按设备设置暂停动画。'),
    both: pair('Both readings are shown together.', '两种读法已并排显示。'),
    voice: pair('Read-aloud voice', '朗读声音'),
    photoAlt: pair('In Pisa, visitors along a railing raise their hands beside a lawn.', '在比萨，几位游客沿着草坪旁的栏杆站立，举起了手。'),
    curriculum: pair('China English Curriculum, Grades 7–9 · Georgia 7.L.GC.2.d · Modifier placement', '义务教育英语 7～9 年级 · 美国佐治亚州 7.L.GC.2.d · 修饰语的位置')
  };
  let reading = null;
  let repair = 'subject';
  let photoFocus;
  let paused = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const galleryChoices = all('[data-reading]');
  const repairChoices = all('[data-repair]');
  const zoom = $('#photo-zoom');

  function renderGallery() {
    galleryChoices.forEach(button => button.setAttribute('aria-pressed', button.dataset.reading === reading));
    $('#gallery-rewrites').dataset.readingState = reading || 'both';
    $('#compare').setAttribute('aria-pressed', !reading);
    for (const [id, current] of Object.entries(readings)) {
      setExample(id, current.line);
      put(`#${id}-note`, current.note);
    }
  }

  function renderActor() {
    const connected = repair !== 'draft';
    const current = opener[repair];
    $('#actor-bench').toggleAttribute('data-connected', connected);
    repairChoices.forEach(button => button.setAttribute('aria-pressed', button.dataset.repair === repair));
    $('#opener-text').textContent = current.phrase;
    $('#actor-arrow').textContent = connected ? '→' : '⇢';
    put('#actor-target', current.target);
    put('#actor-visual', current.visual);
    setExample('actor', current.line);
    put('#actor-note', current.note);
  }

  function renderPhoto(force = false) {
    const level = Number(zoom.value);
    const focus = level < 135 ? 'wide' : 'close';
    const current = photo[focus];
    const percent = `${level}%`;
    $('#pisa-frame').style.setProperty('--photo-scale', level / 100);
    $('#photo-value').textContent = percent;
    zoom.setAttribute('aria-valuetext', `${percent} · ${Lab.L(current.label)}`);
    if (photoFocus === focus && !force) return;
    photoFocus = focus;
    setExample('photo', current.line);
    put('#photo-note', current.note);
    put('#photo-label', current.label);
  }

  function renderMotionControl() {
    const toggle = $('#motion-toggle');
    toggle.disabled = reduced.matches;
    document.body.classList.toggle('ma-still', paused || reduced.matches);
    put('#motion-toggle', reduced.matches ? labels.still : paused ? labels.resume : labels.pause);
  }

  const art = [
    {canvas: $('#guide-scene'), kind:'guide'},
    {canvas: $('#visitor-scene'), kind:'visitor'},
    {canvas: $('#actor-scene'), kind:'actor'}
  ];
  let frame = 0;
  let lastFrame;
  function animate(now) {
    frame = 0;
    const step = lastFrame === undefined ? 0 : Math.min((now - lastFrame) / 1000, .05);
    lastFrame = now;
    for (const scene of art) {
      if (!scene.visible) continue;
      scene.seconds += step;
      scene.draw(reduced.matches ? 1.4 : scene.seconds, reading === scene.kind, repair !== 'draft');
    }
    if (!paused && !reduced.matches && art.some(scene => scene.visible)) frame = requestAnimationFrame(animate);
  }

  function refreshArt() {
    if (frame) cancelAnimationFrame(frame);
    lastFrame = undefined;
    animate(performance.now());
  }

  function replay(kind) {
    for (const scene of art) {
      if (scene.kind === kind) scene.seconds = paused ? 1.4 : 0;
    }
  }

  art.forEach(scene => {
    scene.draw = ModifierArt.create(scene.canvas, scene.kind);
    scene.draw(1.4, false, true);
    scene.seconds = 0;
    scene.visible = false;
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const scene = art.find(item => item.canvas === entry.target);
      scene.visible = entry.isIntersecting;
    });
    refreshArt();
  });
  art.forEach(scene => observer.observe(scene.canvas));

  $('#motion-toggle').addEventListener('click', () => {
    paused = !paused;
    renderMotionControl();
    refreshArt();
  });
  reduced.addEventListener('change', () => {
    renderMotionControl();
    refreshArt();
  });

  function selectReading(value) {
    reading = value;
    renderGallery();
    put('#gallery-status', value ? readings[value].status : labels.both);
    replay(value);
    refreshArt();
  }

  function setActor(value) {
    repair = value;
    renderActor();
    replay('actor');
    refreshArt();
  }

  galleryChoices.forEach(button => button.addEventListener('click', () => selectReading(button.dataset.reading)));
  $('#compare').addEventListener('click', () => selectReading(null));
  repairChoices.forEach(button => button.addEventListener('click', () => setActor(button.dataset.repair)));
  zoom.addEventListener('input', () => renderPhoto());

  function drag(token, targets, apply) {
    let active = null;
    const targetAt = e => targets.find(target => target.contains(document.elementFromPoint(e.clientX, e.clientY)));
    function move(e) {
      if (active?.id !== e.pointerId) return;
      active.ghost.style.transform = `translate(${e.clientX - active.x}px, ${e.clientY - active.y}px)`;
      const over = targetAt(e);
      targets.forEach(target => target.toggleAttribute('data-over', target === over));
    }
    function release(e) {
      if (active?.id !== e.pointerId) return;
      const drop = e.type === 'pointerup' && targetAt(e);
      active.ghost.remove();
      active = null;
      targets.forEach(target => target.removeAttribute('data-over'));
      if (drop) apply(drop);
    }
    token.addEventListener('pointerdown', e => {
      if (active || e.button !== 0) return;
      e.preventDefault();
      const rect = token.getBoundingClientRect();
      const ghost = token.cloneNode(true);
      ghost.removeAttribute('id');
      ghost.classList.add('ma-dragging');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.lang = token.closest('[lang]').lang;
      document.body.append(ghost);
      active = {id:e.pointerId, ghost, x:e.clientX - rect.left, y:e.clientY - rect.top};
      token.setPointerCapture(e.pointerId);
      move(e);
    });
    token.addEventListener('pointermove', move);
    for (const event of ['pointerup','pointercancel','lostpointercapture']) token.addEventListener(event, release);
  }
  drag($('#phrase-token'), galleryChoices, target => selectReading(target.dataset.reading));
  drag($('#actor-token'), repairChoices.filter(button => button.classList.contains('ma-slot')),
    target => setActor(target.dataset.repair));

  Lab.onLang(() => {
    all('[data-gloss], #draft-gloss').forEach(p => { p.hidden = Lab.lang !== 'zh'; });
    $('#pisa-photo').alt = Lab.L(labels.photoAlt);
    for (const [selector, label] of [['.lab-voice', labels.voice], ['.lab-theme', Lab.UI.theme]]) {
      const button = $(selector);
      button.title = Lab.L(label);
      button.setAttribute('aria-label', button.title);
    }
    all('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang));
    put('.lab-footer > p', labels.curriculum);
    renderGallery();
    $('#gallery-status').textContent = '';
    renderActor();
    renderPhoto(true);
    renderMotionControl();
  });

  const q = (en, zh, options, answer, reasonEn, reasonZh) => ({
    q:pair(en, zh), options:options.map(([english, chinese]) => pair(english, chinese)), answer, explain:pair(reasonEn, reasonZh)
  });
  const questions = [
    q('“The guide saw the visitor with a telescope.” Which phrase adds the telescope detail?',
      '读 The guide saw the visitor with a telescope. 哪个短语补充了望远镜这个细节？',
      [['the guide','the guide（讲解员）'],['saw the visitor','saw the visitor（看见参观者）'],['with a telescope','with a telescope（用或拿着望远镜）']], 2,
      '“With a telescope” adds the detail. Its position allows the reader to link it to “saw” or “the visitor.”', 'with a telescope 补充了这个细节。它可以说明 saw（怎么看），也可以说明 the visitor（哪位参观者）。'),
    q('“I photographed the cyclist with a camera.” What are two possible readings?',
      'I photographed the cyclist with a camera. 这句话可以有哪两种读法？',
      [['I used a camera, or the cyclist had one.','我用相机拍照，或是骑车的人带着相机。'],['I took the photo, or the cyclist took it.','我拍了照片，或是骑车的人拍了照片。'],['The cyclist had one bike, or the cyclist had two.','骑车的人有一辆自行车，或是有两辆自行车。']], 0,
      '“With a camera” can tell how I took the photo. It can also describe the cyclist.', 'with a camera 可以说明我用什么拍照，也可以说明哪位骑车的人带着相机。'),
    q('The visitor carries the telescope. Which wording makes that clear?',
      '拿望远镜的是参观者。哪一句写得清楚？',
      [['Using a telescope, the guide saw the visitor.','Using a telescope, the guide saw the visitor.（讲解员用望远镜看见了参观者。）'],['The guide saw the visitor who carried a telescope.','The guide saw the visitor who carried a telescope.（讲解员看见了那位拿着望远镜的参观者。）'],['The guide with a telescope saw the visitor.','The guide with a telescope saw the visitor.（拿着望远镜的讲解员看见了参观者。）']], 1,
      '“Who carried a telescope” immediately follows and describes the visitor.', 'who carried a telescope 紧跟 the visitor，说明拿望远镜的是参观者。'),
    q('“Walking up the stairs, the backpack bounced.” Which opening action dangles?',
      'Walking up the stairs, the backpack bounced.（走上楼梯时，背包上下晃动。）哪个动作短语缺少真正的动作发出者？',
      [['the backpack','the backpack（背包）'],['bounced','bounced（上下晃动）'],['Walking up the stairs','Walking up the stairs（走上楼梯时）']], 2,
      'The sentence never names the person walking. The subject after the comma is “the backpack.”', '句中没写出谁在走。逗号后的主语是 the backpack（背包）。'),
    q('Noah walked upstairs. The backpack bounced. Which revision names Noah in the opening clause?',
      '诺亚走上楼梯，背包上下晃动。哪一句在逗号前就写出了诺亚？',
      [['As Noah walked upstairs, his backpack bounced.','As Noah walked upstairs, his backpack bounced.（诺亚走上楼时，背包上下晃动。）'],['Walking upstairs, Noah felt his backpack bounce.','Walking upstairs, Noah felt his backpack bounce.（走上楼时，诺亚感觉到背包在晃。）'],['Walking upstairs, the backpack bounced again.','Walking upstairs, the backpack bounced again.（按英文句式，走上楼的成了背包。）']], 0,
      '“As Noah walked upstairs” names Noah as the walker. The backpack remains the subject of “bounced.”', 'As Noah walked upstairs 写明走上楼的是诺亚。后半句的主语仍然是背包。'),
    q('“Lin painted only a lantern.” What does “only” limit?',
      'Lin painted only a lantern. 这句话里的 only 限定什么？',
      [['Who painted','谁画了画'],['What Lin painted','小琳画了什么'],['When Lin painted','小琳什么时候画的']], 1,
      '“Only” comes before “a lantern.” Lin painted a lantern and nothing else.', 'only 放在 a lantern 前面。小琳只画了灯笼，没有画别的东西。'),
    q('The visitors are posing in Pisa. Which two-sentence caption makes that action clear?',
      '在比萨摆姿势的是游客。哪组两句图注写清了这个动作？',
      [['Posing beside the lawn, the railing frames the crowd. Several people raise their hands.','Posing beside the lawn, the railing frames the crowd. Several people raise their hands.（栏杆衬出人群。几个人举起手。按英文句式，摆姿势的成了栏杆。）'],['The lawn is wide. Visitors stand beside a railing.','The lawn is wide. Visitors stand beside a railing.（草坪很宽。游客站在栏杆旁。）'],['Posing beside the lawn, visitors raise their hands. One visitor lifts both hands.','Posing beside the lawn, visitors raise their hands. One visitor lifts both hands.（游客在草坪边举手摆姿势。其中一位举起双手。）']], 2,
      '“Visitors” follows the opener. The second sentence adds a visible detail about one visitor.', '句首短语后紧跟 visitors，写清了谁在摆姿势。第二句补上了一位游客举起双手的细节。'),
    q('“The scarf on the bench is striped.” What does “on the bench” describe?',
      'The scarf on the bench is striped.（长椅上的围巾有条纹。）on the bench 修饰什么？',
      [['the scarf','the scarf（围巾）'],['the bench','the bench（长椅）'],['striped','striped（有条纹的）']], 0,
      'The scarf is on the bench, so “on the bench” describes “the scarf.”', '长椅上的是围巾，所以 on the bench 修饰 the scarf。')
  ];
  const quiz = $('#modifier-quiz');
  Lab.quiz(quiz, questions, {count: questions.length});
  for (const name of ['feedback', 'explain']) {
    quiz.querySelector(`.${name}`).id = `modifier-${name}`;
  }
  const quizQuestion = quiz.querySelector('.qtext');
  quizQuestion.tabIndex = -1;
  const nextQuestion = quiz.querySelector('.qnext');
  nextQuestion.setAttribute('aria-describedby', 'modifier-feedback modifier-explain');
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) nextQuestion.focus();
    if (event.target === nextQuestion) quizQuestion.focus();
  });

  const plain = value => {
    const tag = document.createElement('template');
    tag.innerHTML = value;
    return Lab.speechNorm(tag.content.textContent);
  };
  const clip = (value, lang = Lab.lang) => [plain(value[lang]), lang];
  const exampleClips = value => [clip(value, 'en'), ...(Lab.lang === 'zh' ? [clip(value, 'zh')] : [])];
  Lab.readAll(() => {
    const staticClips = all('.ma-hero [data-zh], .ma-hero [data-zh-html], .ma-section [data-zh], .ma-section [data-zh-html], .lab-nav [data-zh], .lab-footer [data-zh]')
      .map(node => clip(pair(node.dataset.en ?? node.dataset.enHtml, node.dataset.zh ?? node.dataset.zhHtml)));
    const examples = [...Object.values(readings), ...Object.values(opener), ...Object.values(photo)].flatMap(value => exampleClips(value.line));
    const notes = [...Object.values(readings), ...Object.values(opener), ...Object.values(photo)]
      .flatMap(value => [value.note, value.status, value.target, value.visual, value.label].filter(Boolean)).map(value => clip(value));
    const staticExamples = all(':is(.ma-hero, .ma-section) [lang="en"], :is(.ma-hero, .ma-section) [lang="zh-Hans"]')
      .filter(node => !node.id.endsWith('-example') && !['guide-gloss', 'visitor-gloss', 'actor-gloss', 'photo-gloss'].includes(node.id))
      .filter(node => node.lang === 'en' || Lab.lang === 'zh')
      .map(node => [plain(node.innerHTML.replace(/<rt>.*?<\/rt>/g, '')), node.lang.slice(0, 2)]);
    return [...staticClips, ...examples, ...notes, ...staticExamples, ...Object.values(labels).map(value => clip(value)),
      ...Object.values(opener).map(value => [value.phrase, 'en']),
      ...all('.ma-draft :is(span,button)').filter(node => node.textContent.trim()).map(node => [plain(node.innerHTML), 'en']),
      [Lab.speechNorm('The guide saw the visitor with a telescope.'), 'en'],
      [$('#photo-value').textContent, Lab.lang], clip(Lab.UI.theme),
      ...Lab.blockTexts($('.ma-hero')), ...Lab.blockTexts($('main'))];
  });

  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => {
      const bank = questions.flatMap(item => [clip(item.q), ...item.options.map(option => clip(option)), clip(item.explain),
        [plain(Lab.L(Lab.UI.wrong) + Lab.L(item.options[item.answer])), Lab.lang]]);
      const counters = questions.map((_, i) => [plain(Lab.fmt(Lab.UI.q, {n:i+1, t:questions.length})), Lab.lang]);
      const scores = Array.from({length:questions.length+1}, (_, score) =>
        [plain(Lab.fmt(Lab.UI.done, {s:score, t:questions.length})), Lab.lang]);
      const zoomLevels = Array.from({length:Number(zoom.max) - Number(zoom.min) + 1}, (_, i) => [`${Number(zoom.min) + i}%`, Lab.lang]);
      return [...bank, ...counters, ...scores, ...zoomLevels, ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(value => clip(value))];
    });
  }
})();
