(() => {
  const { o, ROUNDS, CT, CASES, STORIES, PHOTOS, LINKS } = ThemePlotData;
  const { $, $$, L } = Lab;
  const h = value => String(value ?? '').replace(/[&<>"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[char]);
  const t = value => h(L(value));
  const label = (en, zh) => t(o(en, zh));
  const PLOT = [ROUNDS[1], ROUNDS[0], ROUNDS[2]];
  const PARTS = [
    { name:o('Exposition', '开端'), point:o('Start', '开端'), tension:2, x:104,
      job:o('Meet the characters, setting and problem.', '认识人物，了解故事的环境和难题。') },
    { name:o('Rising action · first beat', '发展 · 第一幕'), point:o('Rise 1', '发展一'), tension:4, x:84,
      job:o('An event sets the main action in motion.', '一个事件推动故事进入主要情节。') },
    { name:o('Rising action · second beat', '发展 · 第二幕'), point:o('Rise 2', '发展二'), tension:6, x:64,
      job:o('Complications make the outcome less certain.', '新的困难让结果更难预料。') },
    { name:o('Climax', '高潮'), point:o('Peak', '高潮'), tension:10, x:24,
      job:o('A decisive event turns the story.', '一个关键事件让故事发生转折。') },
    { name:o('Falling action', '下降情节'), point:o('Fall', '下降'), tension:5, x:74,
      job:o('The effects of the turning point unfold.', '转折带来的结果逐渐显现。') },
    { name:o('Resolution', '结局'), point:o('End', '结局'), tension:2, x:104,
      job:o('See where the story leaves the characters.', '看看事情结束后，人物有了什么变化。') }
  ];
  const beats = PLOT.map(story => story.ev.map(event => ({
    summary:o(event.en.split('|')[0], event.zh.split('|')[0]),
    quote:o(event.en.split('|')[1] || '', event.zh.split('|')[1] || '')
  })));
  const storyName = story => L(story.n).replace(/^\S+ /, '');
  function narration(story, moment) {
    const beat = beats[story][moment];
    const part = L(PARTS[moment].name) + (Lab.lang === 'zh' ? '。' : '.');
    return [part, L(beat.summary), L(beat.quote), L(PLOT[story].why[moment])]
      .filter(Boolean).join(Lab.lang === 'zh' ? '' : ' ');
  }
  const inciting = o('An inciting incident is the event that gets the central action going.', '激发事件是引出故事主要情节的事件。');
  const theater = $('#theater');
  const scrub = $('#scR');
  const play = $('#scPlay');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let storyIndex = 0;
  let beatIndex = 0;
  let playing = false;
  let timer;
  let autoplayStarted = false;

  function selectStack(host, index) {
    Array.from(host.children).forEach((panel, i) => {
      const active = i === index;
      panel.inert = !active;
      if (active) panel.removeAttribute('aria-hidden');
      else panel.setAttribute('aria-hidden', 'true');
    });
  }
  function markButtons(host, index, attr, onValue) {
    Array.from(host.children).forEach((row, i) => {
      const button = row.matches('button') ? row : $('button', row);
      button.setAttribute(attr, i === index ? onValue : 'false');
    });
  }
  function showBeat(announce = false) {
    const story = PLOT[storyIndex];
    const part = PARTS[beatIndex];
    const index = storyIndex * PARTS.length + beatIndex;
    theater.dataset.story = storyIndex;
    theater.dataset.beat = beatIndex;
    selectStack($('#story-title'), storyIndex);
    if ($('#story-byline').textContent !== L(story.src)) $('#story-byline').textContent = L(story.src);
    selectStack($('#story-beats'), index);
    selectStack($('#part-insights'), index);
    markButtons($('#plot-points'), beatIndex, 'aria-current', 'step');
    markButtons($('#phase-rail'), beatIndex, 'aria-current', 'step');
    markButtons($('#roundSeg'), storyIndex, 'aria-pressed', 'true');
    scrub.value = beatIndex;
    scrub.setAttribute('aria-valuetext', L(part.name) + ' · ' + (beatIndex + 1) + ' / 6');
    $('#scOut').value = (beatIndex + 1) + ' / 6';
    if (announce) $('#story-status').textContent = L(part.name) + ' · ' + L(beats[storyIndex][beatIndex].summary);
  }
  function updatePlay() {
    const action = motion.matches ? o('Advance one story moment', '前进到下一幕') :
      playing ? o('Pause story', '暂停故事') : o('Play story', '播放故事');
    theater.dataset.playing = playing;
    play.setAttribute('aria-label', L(action));
    play.title = L(action);
    $('span', play).textContent = motion.matches ? '›' : playing ? '⏸' : '▶';
  }
  function stop() {
    clearTimeout(timer);
    playing = false;
    updatePlay();
  }
  function start() {
    if (beatIndex === PARTS.length - 1) { beatIndex = 0; showBeat(); }
    playing = true;
    updatePlay();
    function next() {
      beatIndex++;
      showBeat();
      if (beatIndex === PARTS.length - 1) stop();
      else timer = setTimeout(next, 3000);
    }
    timer = setTimeout(next, 3000);
  }
  function seekBeat(index, announce) {
    autoplayStarted = true;
    stop();
    beatIndex = index;
    showBeat(announce);
  }
  function renderPlot() {
    $('#story-title').innerHTML = PLOT.map(story => `<span inert>${h(storyName(story))}</span>`).join('');
    $('#roundSeg').setAttribute('aria-label', L(o('Story', '故事')));
    $('#roundSeg').innerHTML = PLOT.map(story => `<button type="button">${t(story.n)}</button>`).join('');
    $('#story-beats').innerHTML = beats.flatMap(round => round.map(beat =>
      `<div inert><p class="beat-summary">${t(beat.summary)}</p><p class="beat-quote">${t(beat.quote)}</p></div>`
    )).join('');
    $('#plot-points').innerHTML = PARTS.map(part =>
      `<button type="button" class="plot-point" style="--altitude:${part.x / 130 * 100}%" aria-label="${t(part.name)}"><span>${t(part.point)}</span></button>`
    ).join('');
    $('#phase-rail').innerHTML = PARTS.map((part, i) =>
      `<li data-read-para="${h(JSON.stringify([L(part.name), L(part.job)]))}"><button type="button" class="story-button"><span class="phase-number" aria-hidden="true">${i + 1}</span><span><b>${t(part.name)}</b><span class="phase-job">${t(part.job)}</span></span></button></li>`
    ).join('');
    $('#part-insights').innerHTML = PLOT.flatMap(story => PARTS.map((part, i) =>
      `<div class="insight" inert><h3>${t(part.name)}</h3>
        <p>${t(story.why[i])}</p>
        ${i === 1 ? `<p>${t(inciting)}</p>` : ''}
        <div class="tension"><span>${label('Tension', '紧张度')}</span>
        <meter min="0" max="10" value="${part.tension}" aria-label="${label('Tension', '紧张度')}"></meter><output>${part.tension} / 10</output></div></div>`
    )).join('');
    $$('#roundSeg button').forEach((button, i) => { button.onclick = () => { storyIndex = i; seekBeat(0, true); }; });
    $$('#plot-points button, #phase-rail button').forEach((button, i) => { button.onclick = () => seekBeat(i % PARTS.length, true); });
    updatePlay();
    showBeat();
  }

  scrub.addEventListener('input', () => seekBeat(+scrub.value, false));
  play.addEventListener('click', () => {
    autoplayStarted = true;
    if (playing) stop();
    else if (motion.matches) seekBeat((beatIndex + 1) % PARTS.length, true);
    else start();
  });
  $('#say-part').addEventListener('click', () => {
    Lab.speak(narration(storyIndex, beatIndex));
  });
  motion.addEventListener('change', () => { if (motion.matches) stop(); else updatePlay(); });
  function maybePlay() {
    if (autoplayStarted || motion.matches || document.hidden || Lab.collectAll) return;
    autoplayStarted = true;
    start();
  }
  Lab.ready(() => {
    if (!window.IntersectionObserver) { maybePlay(); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) maybePlay();
      else if (playing) stop();
    }, { threshold: .3 });
    observer.observe(theater);
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
  });

  const TYPES = [
    o('One character’s goal clashes with another’s. The Hare and Tortoise both want to win.', '两个人物的目标有冲突。兔子和乌龟都想赢。'),
    o('The struggle happens inside a character. A fear, doubt or hard choice can stand in the way.', '较量发生在人物心里。恐惧、疑虑或两难选择都可能成为阻力。'),
    o('A force of nature stands in the way. In Jack London’s story, the cold reaches −75 °F, about −59 °C.', '来自自然的力量挡住了人物。杰克·伦敦笔下的严寒达零下 75 华氏度，约零下 59 摄氏度。'),
    o('A rule, law or shared belief blocks a character’s goal.', '规则、法律或群体观念阻挡了人物实现目标。')
  ];
  const TYPES_SHORT = [o('Character vs. character', '人与人'), o('Character vs. self', '人与自我'), o('Character vs. nature', '人与自然'), o('Character vs. society', '人与社会')];
  const SCENES = [
    { name:o('A match in the frozen Yukon', '育空冰原上的一根火柴'), goal:o('Light a fire and stay warm.', '生起火来，保住体温。'), obstacle:o('Cold numbs his fingers.', '严寒冻僵了他的手指。') },
    { name:o('A sound he cannot escape', '无法摆脱的声音'), goal:o('Hide what he has done.', '隐瞒自己做过的事。'), obstacle:o('His own guilt and fear.', '内心的内疚与恐惧。') },
    { name:o('The Hare races the Tortoise', '兔子和乌龟赛跑'), goal:o('Win the race.', '赢得赛跑。'), obstacle:o('Another runner wants to win too.', '另一位选手也想赢。') },
    { name:o('A school will not let Clara in', '医学院把克拉拉拒之门外'), goal:o('Train to become a doctor.', '学医，成为医生。'), obstacle:o('The school’s rule bars women.', '学校规定不招女生。') },
    { name:o('A broken window and a choice', '一扇打碎的窗和一个选择'), goal:o('Clear his friend’s name.', '替朋友说清真相。'), obstacle:o('He fears losing his place on the team.', '他害怕失去队里的位置。') },
    { name:o('A wall of dust', '扑面而来的沙尘墙'), goal:o('Keep the dust out of the house.', '把沙尘挡在屋外。'), obstacle:o('A dust storm engulfs the farm.', '沙尘暴吞没了农场。') },
    { name:o('Two rivals run for class president', '两位同学竞选班长'), goal:o('Win the class vote.', '在班级投票中获胜。'), obstacle:o('A rival campaigns for the same votes.', '对手也在争取同学们的选票。') },
    { name:o('A violin behind closed doors', '关起门来拉小提琴'), goal:o('Keep playing music.', '继续演奏音乐。'), obstacle:o('A citywide ban on music.', '全城禁止演奏音乐。') }
  ];
  const conflictRange = $('#conflict-range');
  function showConflict() {
    const i = +conflictRange.value;
    selectStack($('#conflict-scenes'), i);
    conflictRange.setAttribute('aria-valuetext', L(SCENES[i].name) + ' · ' + L(TYPES_SHORT[CASES[i].a]));
    $('#conflict-count').value = (i + 1) + ' / ' + SCENES.length;
  }
  function renderConflict() {
    $('#conflict-scenes').innerHTML = SCENES.map((scene, i) => {
      const example = CASES[i];
      return `<div class="conflict-scene" inert><h3>${t(scene.name)}</h3><p class="case-text">${t(example.t)}</p>
        <dl class="conflict-diagram">
          <div><dt>${label('Goal', '目标')}</dt><dd>${t(scene.goal)}</dd></div>
          <span class="push" aria-hidden="true">→</span>
          <div><dt>${label('Obstacle', '阻力')}</dt><dd>${t(scene.obstacle)}</dd></div>
        </dl>
        <p><strong>${t(TYPES_SHORT[example.a])}.</strong> ${t(example.why)}</p>
        <small data-noread>${t(example.src)}</small>
      </div>`;
    }).join('');
    $('#conflict-types').innerHTML = TYPES_SHORT.map((type, i) =>
      `<div class="card teaching-card"><dt>${t(type)}</dt><dd>${t(TYPES[i])}</dd></div>`
    ).join('');
    showConflict();
  }
  conflictRange.addEventListener('input', showConflict);

  const PASSAGES = [STORIES[4], ...STORIES.slice(0, 4)];
  const TOPICS = [o('Love and generosity', '爱与慷慨'), o('Preparing for the future', '未雨绸缪'), o('Friendship and kindness', '友谊与善意'), o('Trust', '信任'), o('Disappointment', '失望')];
  const NOTES = [
    [
      o('Della sells her long hair to pay for Jim’s watch chain. What she gives up shows how much she cares about him.', '黛拉卖掉长发给吉姆买表链。她肯为吉姆舍弃长发，可见她多在乎他。'),
      o('Jim sells his watch to buy Della’s gift, just as Della sells her hair to buy his.', '吉姆卖表给黛拉买礼物，黛拉也卖头发给吉姆买礼物。'),
      o('Both gifts lose their use. Their choices still show how much they care for each other.', '两件礼物都用不上了。两人的选择依然能看出他们有多在乎对方。'),
      o('The narrator praises the couple’s generosity, even though the gifts cannot be used.', '两件礼物虽然用不上，叙述者却称赞了两人的慷慨。')
    ], [
      o('The Ant gathers food while it is easy to find. She plans ahead.', '粮食容易找到时，蚂蚁已经开始储备。她为以后做好了打算。'),
      o('The Grasshopper expects food to stay plentiful. His words show why he does not prepare.', '蚱蜢以为食物会一直充足。这句话说明他为什么没有提前准备。'),
      o('Winter makes the cost of putting things off clear. The Grasshopper has nothing to eat.', '冬天一到，拖延的代价就显现了：蚱蜢没东西吃。'),
      o('The Ant’s reply links the Grasshopper’s choices in summer to his trouble in winter.', '蚂蚁的回答让人看出：蚱蜢冬天挨饿，和他夏天的选择有关。')
    ], [
      o('The story shows how small the Mouse is. That makes it surprising when she rescues the much larger Lion.', '故事一开头就写老鼠有多小。后来它竟能救出比它大得多的狮子，读者才会觉得意外。'),
      o('The Lion lets the Mouse go. That act gives the Mouse a chance to return the kindness.', '狮子放走老鼠。后来，老鼠有机会回报这份善意。'),
      o('The trap makes strength alone useless. The Lion needs a different kind of help.', '光靠力气挣不开绳网。狮子需要另一种帮助。'),
      o('The tiny Mouse does what the Lion cannot. That rescue shows how much a small friend can do.', '小老鼠做到了狮子做不到的事。这场营救说明，小伙伴也能帮上大忙。')
    ], [
      o('The villagers trust the boy at first. They run up the hill when he calls.', '村民起初相信牧童。他一喊，大家就跑上山。'),
      o('The boy repeats the trick. Each lie gives the villagers another reason to doubt him.', '牧童故技重施。每撒一次谎，村民就更难相信他。'),
      o('The danger becomes real. Now the boy needs the trust he has been wearing away.', '危险真的来了。牧童这时需要村民相信他，可他们的信任已渐渐消失。'),
      o('Nobody believes the boy when he tells the truth. That outcome shows what repeated lies can cost.', '牧童说了真话，却没人相信。这个结果让人看到一再撒谎的代价。')
    ], [
      o('The Fox wants the grapes at first. His claim that they’re sour comes only after he can’t reach them.', '狐狸一开始很想吃葡萄。够不着以后，他才说葡萄是酸的。'),
      o('The Fox tries hard before giving up. His effort shows how much he wanted the grapes.', '狐狸试了许多次才放弃。这个动作说明他原来多想吃到葡萄。'),
      o('The Fox puts on a proud air as he leaves. His body language hints at an excuse.', '狐狸昂着头走开，摆出一副不在乎的样子，像是在给自己找借口。'),
      o('The Fox calls the grapes sour without tasting them. The excuse helps him hide his disappointment.', '狐狸没尝过就说葡萄酸。他用这句借口掩饰自己的失望。')
    ]
  ];
  const THEMES = [
    o('Giving up something precious can be a way to show love.', '为别人舍弃珍爱之物，也是一种表达爱的方式。'),
    ...STORIES.slice(0, 4).map(story => story.opts[0])
  ];
  const passageSelect = $('#passage-select');
  const evidenceIndex = PASSAGES.map(story => story.proof);
  let passageIndex = 0;
  function showPassage() {
    selectStack($('#passages'), passageIndex);
    const active = $('#passages').children[passageIndex];
    const index = evidenceIndex[passageIndex];
    markButtons($('.passage-lines', active), index, 'aria-pressed', 'true');
    selectStack($('.line-notes', active), index);
  }
  function renderPassages() {
    passageSelect.innerHTML = PASSAGES.map((story, i) => `<option value="${i}">${t(story.n)}</option>`).join('');
    passageSelect.value = passageIndex;
    $('#passages').innerHTML = PASSAGES.map((story, i) => `<div class="passage" inert>
      <div class="passage-text">
        <h3>${t(story.n)}</h3>
        <div class="passage-lines" role="group" aria-label="${label('Story sentences', '故事中的句子')}">
          ${story.s.map(line => `<button type="button" data-read-para="${h(JSON.stringify([L(line)]))}">${t(line)}</button>`).join('')}
        </div>
      </div>
      <div class="passage-notes">
        <dl><dt>${label('Topic', '话题')}</dt><dd>${t(TOPICS[i])}</dd><dt>${label('One theme', '一个主题')}</dt><dd>${t(THEMES[i])}</dd></dl>
        <h3>${label('What this line shows', '这句话给的线索')}</h3>
        <div class="stack line-notes" aria-live="polite">${NOTES[i].map(note => `<p inert>${t(note)}</p>`).join('')}</div>
      </div>
    </div>`).join('');
    $$('#passages .passage').forEach((panel, i) => {
      $$('.passage-lines button', panel).forEach((button, j) => {
        button.onclick = () => { evidenceIndex[i] = j; showPassage(); };
      });
    });
    showPassage();
  }
  passageSelect.addEventListener('change', () => { passageIndex = +passageSelect.value; showPassage(); });

  const gallery = $('#gallery');
  LabPhotos.render(gallery, [PHOTOS[4], PHOTOS[3], PHOTOS[2], PHOTOS[0], PHOTOS[1], ...PHOTOS.slice(5)], { fold:false });
  function prepareGallery() {
    $$('.lp-card', gallery).forEach(card => {
      const caption = $('.lp-cap > b', card);
      if (caption && !caption.parentElement.matches('p')){
        const paragraph = document.createElement('p');
        caption.replaceWith(paragraph);
        paragraph.append(caption);
      }
      $('.lp-credit', card)?.setAttribute('data-noread', '');
      if ($('.lp-audio', card) || $('.story-media-open', card)) return;
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'story-media-open';
      open.setAttribute('aria-label', L(o('Open media: ', '打开媒体：')) + caption.textContent);
      open.textContent = '↗';
      $('.lp-imgwrap', card)?.append(open);
    });
  }
  new MutationObserver(prepareGallery).observe(gallery, { childList:true });
  function prepareLightbox() {
    const caption = $('.lp-view .cap');
    if (caption) $('small', caption)?.setAttribute('data-noread', '');
  }
  new MutationObserver(prepareLightbox).observe(document.body, { childList:true, subtree:true });
  prepareGallery();
  const RESOURCES = [...LINKS, {
    u:'https://www.austintexas.gov/o-henry',
    t:o('O. Henry Museum', '欧·亨利博物馆'),
    d:o('Visit the writer’s former home in Austin, Texas.', '看看这位作家在得克萨斯州奥斯汀的旧居。')
  }];

  Lab.onLang(() => {
    renderPlot();
    renderConflict();
    renderPassages();
    $('#links').innerHTML = RESOURCES.map(link => `<a class="linkcard" href="${h(link.u)}" target="_blank" rel="noopener">
      <b>${t(link.t)}</b><span>${t(link.d)}</span><small data-noread>${h(new URL(link.u).hostname.replace(/^www\./, ''))} ↗</small></a>`).join('');
  });

  // The crawler collects the current document and this complete set of changing text.
  Lab.registerPool(() => [
    ...beats.flat().flatMap(beat => [beat.summary, beat.quote]),
    ...PARTS.flatMap(part => [part.name, part.point, part.job]),
    ...TYPES_SHORT, ...TYPES,
    inciting, ...PLOT.flatMap(story => story.why),
    ...CASES.flatMap((example, i) => [SCENES[i].name, example.t, SCENES[i].goal, SCENES[i].obstacle,
      o(TYPES_SHORT[example.a].en + '. ' + example.why.en, TYPES_SHORT[example.a].zh + '。' + example.why.zh)]),
    ...PASSAGES.flatMap(story => [story.n, ...story.s]), ...TOPICS, ...THEMES, ...NOTES.flat(),
    ...PHOTOS, ...RESOURCES.flatMap(link => [link.t, link.d])
  ].map(value => [L(value), Lab.lang]));
  Lab.registerPool(() => PLOT.flatMap((story, i) => [
    [storyName(story), Lab.lang],
    ...PARTS.map((_, moment) => [narration(i, moment), Lab.lang])
  ]));
  Lab.registerPool(() => $$('.story-details').flatMap(details => {
    const open = details.open;
    details.open = true;
    try { return Lab.blockTexts(details); }
    finally { details.open = open; }
  }));
})();
