(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const excerpt = (en, zh) => ({ text: pair(en, zh), excerpt: true });
  const gloss = (en, zh) => ({ text: pair(en, zh) });
  const poems = [
    {
      name: pair('William Wordsworth', '威廉·华兹华斯'),
      short: pair('Wordsworth', '华兹华斯'),
      title: pair('Composed upon Westminster Bridge', '《题于威斯敏斯特桥》'),
      url: 'https://poets.org/poem/composed-upon-westminster-bridge-sept-3-1802/embed',
      sceneLines: [6, 11],
      scene: pair('Wordsworth’s river keeps moving while the whole city seems to sleep.', '在华兹华斯笔下，河水继续流淌，整座城却像睡着了。'),
      lines: [
        gloss('The speaker finds the view more beautiful than any other.', '眼前的景致，在说话人看来美过世间万物。'),
        gloss('Anyone who could walk by unmoved must have a dull soul.', '能无动于衷地走过的人，心灵一定很迟钝。'),
        gloss('The grand sight moves the speaker.', '这壮丽的景象打动了说话人。'),
        gloss('The city wears the morning like a piece of clothing.', '城市仿佛披上了晨光。'),
        gloss('The morning is quiet, with the city in full view.', '清晨寂静，城市无遮无掩。'),
        excerpt('Ships, towers, domes, theatres, and temples', '船只、高塔、穹顶、剧院和神殿'),
        gloss('The city lies open to the fields and sky.', '城外是开阔的田野，城上是辽阔的天空。'),
        gloss('Everything glitters in the clear air.', '万物在澄澈的空气中闪闪发亮。'),
        excerpt('Never did sun more beautifully steep', '太阳从未如此美丽地浸染过'),
        gloss('The speaker compares the light with dawn on valleys, rocks and hills.', '说话人把这光芒与照在山谷、岩石和山丘上的晨光相比。'),
        excerpt('Ne’er saw I, never felt, a calm so deep!', '我从未见过，也从未感到如此深沉的宁静！'),
        gloss('The river slides along at its own pace.', '河水自在地缓缓流淌。'),
        gloss('Even the houses seem to be asleep.', '连房屋仿佛也睡着了。'),
        excerpt('mighty heart is lying still!', '这颗强劲的心正静静歇息！')
      ]
    },
    {
      name: pair('John Keats', '约翰·济慈'),
      short: pair('Keats', '济慈'),
      title: pair('On First Looking into Chapman’s Homer', '《初读查普曼译〈荷马史诗〉》'),
      url: 'https://poets.org/poem/first-looking-chapmans-homer',
      sceneLines: [8, 10],
      scene: pair('For Keats, reading a translation feels like spotting a new planet.', '对济慈来说，读到这部译作就像发现了一颗新行星。'),
      lines: [
        excerpt('realms of gold', '金色的国度'),
        gloss('The speaker has traveled through many fine kingdoms in books.', '说话人曾在书中游历许多美好的王国。'),
        gloss('The journey takes the speaker around islands to the west.', '说话人在想象中游历西边的群岛。'),
        gloss('Poets on those islands serve Apollo, a Greek god linked with poetry.', '岛上的诗人敬奉阿波罗。阿波罗是掌管诗歌的希腊神之一。'),
        gloss('The speaker has heard about a vast realm.', '说话人早就听说过一片辽阔的疆域。'),
        gloss('The ancient Greek poet Homer rules that realm in the speaker’s imagination.', '在说话人的想象中，古希腊诗人荷马统领着这片疆域。'),
        gloss('The speaker has yet to experience its clear air.', '说话人还没呼吸过那片天地的清新空气。'),
        excerpt('Till I heard Chapman speak out loud and bold', '直到我听见查普曼洪亮而豪迈的声音'),
        excerpt('Then felt I like some watcher of the skies', '那时我仿佛成了一个仰望天空的人'),
        excerpt('a new planet swims', '一颗新行星游来'),
        gloss('A second comparison imagines a sharp-eyed explorer.', '诗人又作了一层比喻，想象一位目光锐利的探险者。'),
        gloss('In that comparison, the explorer stares at the Pacific Ocean.', '在这个比喻里，探险者凝望着太平洋。'),
        gloss('His companions look at each other in astonishment.', '他的同伴们惊讶地面面相觑。'),
        gloss('The group stands silent on a peak.', '众人站在山巅，一时无言。')
      ]
    },
    {
      name: pair('Percy Bysshe Shelley', '珀西·比希·雪莱'),
      short: pair('Shelley', '雪莱'),
      title: pair('Ozymandias', '《奥西曼德斯》'),
      url: 'https://poets.org/poem/ozymandias',
      sceneLines: [11, 12],
      scene: pair('The king’s boast is carved on the pedestal. Around it, only sand and wreckage remain.', '雪莱笔下，石座上刻着国王的夸口，四周只剩黄沙和残石。'),
      lines: [
        gloss('The speaker meets a traveler from an ancient land.', '说话人遇见一位来自古国的旅人。'),
        gloss('The traveler describes two giant stone legs with no body above them.', '旅人说，两条巨大的石腿上方已没有身躯。'),
        gloss('The legs stand in the desert. A fragment lies nearby.', '石腿立在沙漠里，旁边还躺着一块残石。'),
        excerpt('a shattered visage', '一张碎裂的脸'),
        gloss('The face wears a proud, cold sneer.', '那张脸带着傲慢、冷酷的讥笑。'),
        gloss('The sculptor understood the feelings behind the expression.', '雕刻家看透了这副神情背后的情绪。'),
        gloss('Those feelings survive in the stone.', '这些情绪留在了石头上。'),
        gloss('Those feelings, stamped in stone, outlast both the sculptor’s mocking hand and the king’s heart that fed them.', '刻在石上的这些情绪，比雕刻家嘲弄的手、比滋养它们的国王之心存留得更久。'),
        gloss('The traveler reads the words on the statue’s base.', '旅人读起石像底座上的刻字。'),
        excerpt('king of kings', '万王之王'),
        excerpt('Look on my works, ye Mighty, and despair!', '你们这些强者，看看我的功业，绝望吧！'),
        excerpt('Nothing beside remains.', '此外什么也没留下。'),
        gloss('The wreck lies in a wide, bare space.', '巨大的残骸躺在空旷的沙地上。'),
        excerpt('The lone and level sands stretch far away.', '寂寥而平坦的沙地向远处延伸。')
      ]
    }
  ];

  const terms = {
    pinImage: pair('Pin this image', '标记这个意象'),
    pinnedImage: pair('Image pinned', '已标记意象'),
    pinTurn: pair('Mark a turn here', '在这里标出转折'),
    pinnedTurn: pair('Turn marked', '已标出转折'),
    image: pair('Image', '意象'),
    turn: pair('Turn', '转折'),
    emptyImage: pair('Choose an image in the studio.', '在细读台选一个意象。'),
    emptyTurn: pair('Choose a turn in the studio.', '在细读台标一处转折。'),
    returnToPoem: pair('Open poem ↑', '回到这首诗 ↑'),
    line: pair('Line', '行'),
    of: pair('of', '共'),
    pins: pair('Pins collected', '已收集的标记'),
    related: pair('Related lessons', '相关课程'),
    manuscriptAlt: pair('Keats’s handwritten sonnet on a single sheet, with revisions in ink.', '写在一页纸上的济慈十四行诗手稿，能看到墨迹修改。'),
    playRecording: pair('Play recording', '播放录音'),
    pauseRecording: pair('Pause recording', '暂停录音'),
    recordingError: pair('The recording could not play. Try again or open the LibriVox source below.', '录音无法播放。请重试，或打开下方的 LibriVox 来源链接。')
  };
  const comparisons = [
    {
      label: pair('Two poems', '先看两首'),
      claim: pair('First claim · In both poems, the speaker marvels at a sight.', '初步说法 · 两首诗都写到了令说话人惊叹的景象。'),
      evidence: [
        [0, pair('The sun lights up the city. The speaker pauses to take in its deep calm (lines 9–11).', '晨光照亮城市，说话人停下来体会那份深沉的宁静（第 9—11 行）。')],
        [1, pair('A new planet comes into view. That sudden discovery captures the thrill of reading (lines 9–10).', '新行星进入视野。这个突然的发现写出了初读时的惊喜（第 9—10 行）。')]
      ]
    },
    {
      label: pair('Add Shelley', '加入雪莱'),
      claim: pair('In Shelley’s poem, the king boasts of his works. Only ruins and sand lie around the pedestal.', '加入雪莱 · 国王夸耀自己的功业，石座四周只剩残像和黄沙。'),
      evidence: [
        [2, pair('The king demands awe. The traveler then describes the wreck and empty sands (lines 11–14).', '国王夸耀自己的功业。旅人接着描述残像和空荡的沙地（第 11—14 行）。')],
        [2, pair('The desert image makes the reader question how long power lasts.', '沙漠的意象让读者思考权势究竟能维持多久。'), pair('What changes', '效果变化')]
      ]
    },
    {
      label: pair('Refined claim', '修正说法'),
      claim: pair('Revised claim · Wordsworth and Keats use imagery to express wonder. Shelley uses it to create irony.', '修正后的说法 · 华兹华斯和济慈用意象写惊叹，雪莱用意象写反讽。'),
      evidence: [
        [0, pair('Dawn lights up London, and the speaker marvels at how quiet the city is.', '晨光照着伦敦，说话人惊叹于城里的宁静。')],
        [1, pair('The speaker compares the thrill of reading the translation to discovering a new planet.', '说话人把读到译作的惊喜比作发现一颗新行星。')],
        [2, pair('The empty desert makes the boast sound hollow and suggests that power fades.', '空旷的沙漠让夸口落空，也让人想到权势会消逝。')]
      ]
    }
  ];

  const question = (q, answer, explain, ...options) => ({ q, answer, explain, options });
  const questions = [
    question(pair('Which evidence identifies the shared form?', '哪条证据能说明三首诗采用了同一种诗体？'), 0,
      pair('A sonnet is a fourteen-line poem. All three examples share this form.', '十四行诗这种诗体有十四行，三首诗都符合这一特征。'),
      pair('Each poem has fourteen lines.', '每首诗都有十四行。'),
      pair('They all mention cities.', '三首诗都写到了城市。'),
      pair('They all have the same speaker.', '三首诗的说话人相同。'),
      pair('Their writers lived in the same city.', '三位诗人生活在同一座城市。')),
    question(pair('What do we call the literary period of these three poets?', '这三位诗人同属哪个文学时期？'), 2,
      pair('Wordsworth, Keats and Shelley were British Romantic poets. The sonnet form was already centuries old.', '华兹华斯、济慈、雪莱都是英国浪漫主义诗人。十四行诗这种诗体早已存在数百年。'),
      pair('The Renaissance', '文艺复兴时期'),
      pair('Modernism', '现代主义时期'),
      pair('British Romanticism', '英国浪漫主义时期'),
      pair('The Victorian period', '维多利亚时期')),
    question(pair('Which contrast best explains the turn in Keats?', '哪一项最能说明济慈诗中的转折？'), 1,
      pair('The speaker hears Chapman’s translation and then imagines watching the sky. Reading feels like discovery.', '说话人听见查普曼译文里的声音，接着想象自己在观测星空。读书有了发现新事物的感觉。'),
      pair('A dark desert lights up at dawn.', '漆黑的沙漠被晨光照亮。'),
      pair('Hearing a translation becomes like seeing a new planet.', '听到译文，仿佛变成了发现一颗新行星。'),
      pair('A traveler steps off a ship.', '一位旅人从船上走下来。'),
      pair('A king praises an artist.', '一位国王称赞一位艺术家。')),
    question(pair('What does the “mighty heart” image do in Wordsworth?', '华兹华斯诗里的“强劲的心脏”有什么作用？'), 2,
      pair('The speaker pictures London as a resting heart to show how still the city is at dawn.', '说话人用一颗正在歇息的心来写清晨的伦敦有多安静。'),
      pair('It announces that a battle has begun.', '它宣告一场战斗已经开始。'),
      pair('It explains why the river is dry.', '它解释河流为何干涸。'),
      pair('It makes the quiet city seem alive and at rest.', '它把安静的城市写成了一个正在休息的生命。'),
      pair('It tells readers how far the hills are.', '它告诉读者山丘有多远。')),
    question(pair('Which two details create the clearest irony in Shelley?', '雪莱诗中的哪两处细节构成了最明显的反讽？'), 3,
      pair('The boast promises impressive works. The wreck and bare sands reveal how little remains.', '夸口让人期待壮观的功业，残骸和空旷的沙地却显示它们所剩无几。'),
      pair('The speaker meets a traveler from far away.', '说话人遇见一名远方来的旅人。'),
      pair('The statue has two enormous legs.', '石像有两条巨大的腿。'),
      pair('The sculptor captures a cold expression.', '雕刻家刻出了冷酷的神情。'),
      pair('The king boasts about his works, then the poem shows the bare desert.', '国王夸耀自己的功业，紧接着诗中只见空旷沙漠。')),
    question(pair('How does Shelley help improve the first claim about wonder?', '雪莱的诗怎样帮助我们修正关于“惊叹”的初步说法？'), 1,
      pair('Dawn light shows London’s stillness, and the new planet conveys the thrill of discovery. In Shelley’s poem, the ruins in the desert make the king’s boast ironic.', '晨光写出伦敦的宁静，新行星写出发现的惊喜。雪莱用沙漠里的残像和国王的夸口形成反讽。'),
      pair('All three poems celebrate the same city.', '三首诗都在赞美同一座城市。'),
      pair('Vivid scenes create different effects, including stillness, wonder and irony.', '鲜明的画面能带来不同效果，比如宁静、惊叹和反讽。'),
      pair('Every Romantic poem turns at line 12.', '每首浪漫主义诗歌都在第 12 行转折。'),
      pair('Only poems about nature use imagery.', '只有写自然风光的诗才使用意象。')),
    question(pair('Which statement uses evidence from both poems to compare their style?', '哪一句引用了两首诗的细节来比较它们的手法？'), 0,
      pair('The statement names images from both poems and explains the separate effect each image creates.', '这个说法指出了两首诗各自的意象，并说明了它们不同的表达效果。'),
      pair('Wordsworth’s dawn light conveys calm. Keats’s planet conveys the thrill of discovery.', '华兹华斯用晨光写宁静，济慈用行星写发现的惊喜。'),
      pair('Wordsworth and Keats both wrote poems.', '华兹华斯和济慈都写过诗。'),
      pair('Keats wrote about a planet.', '济慈写到了一颗行星。'),
      pair('The poem I enjoyed most was by Wordsworth.', '我最喜欢华兹华斯的诗。')),
    question(pair('Which statement connects an image in Shelley’s poem with a theme?', '哪种说法把雪莱诗中的一个意象与主题联系了起来？'), 2,
      pair('We can picture the fallen statue. The fading of power is the idea this image helps express.', '我们能想象倒塌的石像。这个意象让人想到权势终会消逝。'),
      pair('The poem tells us that a traveler describes the statue.', '诗里有一位旅人描述了石像。'),
      pair('The stone face lies close to the legs.', '石像的脸就在两条石腿附近。'),
      pair('The fallen statue suggests that a ruler’s power can fade.', '倒塌的石像让人想到统治者的权势也会消逝。'),
      pair('The last line uses words that begin with the same sound.', '末行有几个词以同一个音开头。'))
  ];

  const { $, $$, L } = Lab;
  const pins = poems.map(() => ({ image: null, turn: null }));
  const state = { scene: 2, poet: 1, line: 9, comparison: 0 };
  const lineCount = poems[0].lines.length;
  const kinds = ['image', 'turn'];
  const track = $('#sonnet-tracks');
  const slider = $('#sonnet-line');
  const gallery = $('.sonnet-stage');
  const comparisonSlider = $('#sonnet-comparison-step');
  const zoom = $('#sonnet-zoom');
  const recording = $('#sonnet-recording');
  const recordingPosition = $('#sonnet-recording-position');
  const recordingButton = $('#sonnet-play-recording');
  let recordingFailed = false;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const claim = $('#sonnet-claim');

  function show(element, value) {
    const text = typeof value === 'string' ? value : L(value);
    if (element.dataset.sonnetText !== text) {
      element.dataset.sonnetText = text;
      element.textContent = text;
    }
  }

  function quote(line) {
    return line.excerpt ? pair('“' + line.text.en + '”', '“' + line.text.zh + '”') : line.text;
  }

  function buildControls() {
    track.innerHTML = poems.map((_, index) => `
      <button class="sonnet-track" type="button" data-poet="${index}" aria-pressed="false">
        <strong></strong>
        <span class="sonnet-cells" aria-hidden="true">${'<span class="sonnet-cell"></span>'.repeat(lineCount)}</span>
      </button>`).join('');
    $('#sonnet-nearby').innerHTML = Array.from({ length: lineCount }, (_, index) => `
      <button class="sonnet-line-entry" type="button" data-line="${index + 1}" aria-pressed="false" hidden>
        <span class="sonnet-line-number" data-noread>${index + 1}</span><span class="sonnet-line-copy"></span>
      </button>`).join('');
    $('#sonnet-pins').innerHTML = poems.map((_, index) => `
      <article class="sonnet-evidence-card" data-evidence="${index}">
        <h4></h4>
        <dl>${kinds.map(kind => `
          <dt><span data-label="${kind}"></span><span class="sonnet-pin-number" data-position="${kind}" data-noread></span></dt>
          <dd data-kind="${kind}"></dd>`).join('')}
        </dl>
        <a class="sonnet-button" href="#studio" data-review="${index}"></a>
      </article>`).join('');
  }

  function renderScene() {
    const poem = poems[state.scene];
    const [before, after] = poem.sceneLines;
    gallery.dataset.active = state.scene;
    show($('#sonnet-stage-before'), quote(poem.lines[before - 1]));
    show($('#sonnet-stage-after'), quote(poem.lines[after - 1]));
    show($('#sonnet-scene-note'), poem.scene);
    $$('[data-scene]').forEach((button, index) => button.setAttribute('aria-pressed', index === state.scene));
  }

  function renderFocus() {
    const poem = poems[state.poet];
    const active = state.line;
    const preview = $('#sonnet-line-preview');
    const focused = poem.lines[active - 1];
    preview.classList.toggle('sonnet-line-excerpt', focused.excerpt === true);
    show(preview, quote(focused));
    slider.setAttribute('aria-describedby', preview.id);
    slider.value = active;
    slider.setAttribute('aria-valuetext', Lab.lang === 'zh'
      ? `第 ${active} 行，${L(terms.of)} ${lineCount} 行`
      : `${L(terms.line)} ${active} ${L(terms.of)} ${lineCount}`);
    show($('#sonnet-line-value'), active + ' / ' + lineCount);
    $$('.sonnet-track', track).forEach((button, index) => {
      button.setAttribute('aria-pressed', index === state.poet);
      show($('strong', button), poems[index].short);
      $$('.sonnet-cell', button).forEach((cell, i) => {
        cell.classList.toggle('is-line', i + 1 === active);
        cell.classList.toggle('is-turn', i + 1 === pins[index].turn);
      });
    });
    show($('#sonnet-poet-name'), poem.name);
    show($('#sonnet-poem-title'), poem.title);
    $('#sonnet-poem-source').href = poem.url;
    const first = Math.min(Math.max(active - 2, 1), lineCount - 4);
    $$('.sonnet-line-entry').forEach((button, index) => {
      const number = index + 1;
      button.hidden = number < first || number > first + 4;
      if (button.hidden) return;
      const entry = poem.lines[index];
      const copy = $('.sonnet-line-copy', button);
      button.setAttribute('aria-pressed', number === active);
      copy.classList.toggle('sonnet-line-excerpt', entry.excerpt === true);
      show(copy, quote(entry));
    });
    const imagePinned = pins[state.poet].image === active;
    const turnPinned = pins[state.poet].turn === active;
    const pinImage = $('#sonnet-pin-image');
    const pinTurn = $('#sonnet-pin-turn');
    pinImage.setAttribute('aria-pressed', imagePinned);
    pinTurn.setAttribute('aria-pressed', turnPinned);
    show(pinImage, imagePinned ? terms.pinnedImage : terms.pinImage);
    show(pinTurn, turnPinned ? terms.pinnedTurn : terms.pinTurn);
  }

  function renderCard() {
    let count = 0;
    $$('.sonnet-evidence-card').forEach((card, index) => {
      const poem = poems[index];
      show($('h4', card), poem.short);
      const link = $('[data-review]', card);
      show(link, terms.returnToPoem);
      link.setAttribute('aria-label', L(terms.returnToPoem) + ' ' + L(poem.short));
      for (const kind of kinds) {
        const line = pins[index][kind];
        if (line) count++;
        const note = $('[data-kind="' + kind + '"]', card);
        show($('[data-label="' + kind + '"]', card), terms[kind]);
        const position = Lab.lang === 'zh' ? `第 ${line} 行` : `Line ${line}`;
        show($('[data-position="' + kind + '"]', card), line ? '· ' + position : '');
        show(note, line ? quote(poem.lines[line - 1]) : (kind === 'image' ? terms.emptyImage : terms.emptyTurn));
        note.classList.toggle('is-empty', !line);
      }
    });
    const countNode = $('#sonnet-card-count');
    show(countNode, count + ' / 6');
    countNode.setAttribute('aria-label', L(terms.pins) + ' ' + count + ' / 6');
    $('#sonnet-card-done').hidden = count !== 6 || !claim.value.trim();
  }

  function renderComparison() {
    const info = comparisons[state.comparison];
    show($('#sonnet-comparison-label'), info.label);
    comparisonSlider.setAttribute('aria-valuetext', L(info.label));
    show($('#sonnet-hyp-claim'), info.claim);
    $('#sonnet-hyp-evidence').replaceChildren(...info.evidence.map(([index, text, label]) => {
      const article = document.createElement('article');
      const title = document.createElement('h3');
      const paragraph = document.createElement('p');
      show(title, label || poems[index].short);
      show(paragraph, text);
      article.append(title, paragraph);
      return article;
    }));
  }

  function setFocus(poet, line = state.line) {
    if (poet !== state.poet || line !== state.line) Lab.stopSpeech();
    state.poet = poet;
    state.line = line;
    renderFocus();
  }

  function pin(kind) {
    const evidence = pins[state.poet];
    evidence[kind] = evidence[kind] === state.line ? null : state.line;
    renderFocus();
    renderCard();
  }

  function playOpening() {
    gallery.classList.remove('sonnet-opening');
    if (!motion.matches) {
      // Restart the one-shot entrance on the same three strips.
      void gallery.offsetWidth;
      gallery.classList.add('sonnet-opening');
    }
  }

  function renderZoom() {
    const factor = zoom.valueAsNumber;
    const value = new Intl.NumberFormat(Lab.lang, { maximumFractionDigits: 1 }).format(factor) + '×';
    $('#sonnet-manuscript').style.setProperty('--magnification', factor);
    show($('#sonnet-zoom-value'), value);
    zoom.setAttribute('aria-valuetext', value);
  }

  function clockTime(seconds) {
    const whole = Math.floor(seconds);
    return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
  }

  function renderRecording() {
    show(recordingButton, recording.paused ? terms.playRecording : terms.pauseRecording);
    show($('#sonnet-recording-status'), recordingFailed ? terms.recordingError : '');
    const duration = recording.duration;
    const ready = Number.isFinite(duration);
    recordingPosition.disabled = !ready;
    if (ready) recordingPosition.max = duration;
    recordingPosition.value = recording.currentTime;
    const elapsed = clockTime(recording.currentTime);
    const time = ready ? elapsed + ' / ' + clockTime(duration) : elapsed;
    show($('#sonnet-recording-time'), time);
    recordingPosition.setAttribute('aria-valuetext', time);
  }

  function setupRecording() {
    recordingButton.addEventListener('click', async () => {
      if (!recording.paused) {
        recording.pause();
        return;
      }
      recordingFailed = false;
      if (recording.error) recording.load();
      try {
        await recording.play();
      } catch (error) {
        if (error.name !== 'AbortError') recordingFailed = true;
      }
      renderRecording();
    });
    recordingPosition.addEventListener('input', () => {
      recording.currentTime = recordingPosition.valueAsNumber;
      renderRecording();
    });
    ['loadedmetadata', 'timeupdate', 'play', 'pause', 'ended'].forEach(event =>
      recording.addEventListener(event, renderRecording));
    recording.addEventListener('play', Lab.stopSpeech);
    recording.addEventListener('error', () => {
      recordingFailed = true;
      renderRecording();
    });
  }

  function completeBreadcrumb() {
    const crumb = $('.lab-nav .crumb');
    const topic = Lab.subject?.all?.find(item => item.id === document.body.dataset.topic);
    if (Lab.topic || !crumb || !topic) return;
    // The hub can mark a lesson as upcoming while its direct URL is under review.
    const end = document.createElement('span');
    const label = document.createElement('span');
    end.className = 't';
    end.append('/ ', label);
    crumb.append(end);
    Lab.onLang(() => {
      show(label, topic);
      document.title = L(topic) + ' · ' + L(Lab.UI.home);
    });
  }

  function registerReadAloud() {
    const template = document.createElement('template');
    const markupText = html => {
      template.innerHTML = html;
      return template.content.textContent.trim();
    };
    const staticTexts = $$(':is(.sonnet-hero, main) :is([data-zh], [data-zh-html], [data-zh-placeholder]):not([data-noread])')
      .map(element => {
        if (element.dataset.zhHtml) return pair(markupText(element.dataset.enHtml || element.innerHTML), markupText(element.dataset.zhHtml));
        if (element.dataset.zhPlaceholder) return pair(element.dataset.enPh || element.placeholder, element.dataset.zhPlaceholder);
        const en = element.dataset.en || element.textContent;
        return pair(en.trim(), element.dataset.zh.trim());
      });
    const fixedTexts = [
      ...staticTexts,
      ...Object.values(terms),
      ...poems.flatMap(poem => [poem.name, poem.short, poem.title, poem.scene, ...poem.lines.map(quote), ...poem.lines.map(line => line.text)]),
      ...comparisons.flatMap(item => [item.label, item.claim, ...item.evidence.flatMap(([, detail, label]) => label ? [detail, label] : [detail])])
    ];
    const rows = texts => texts.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
    Lab.readAll(() => rows(fixedTexts));
    const { right, wrong, nextQ, again } = Lab.UI;
    Lab.registerPool(() => rows([
      right, wrong, nextQ, again,
      ...questions.flatMap(item => {
        const answer = item.options[item.answer];
        return [item.q, ...item.options, item.explain, pair(wrong.en + answer.en, wrong.zh + answer.zh)];
      })
    ]));
  }

  function setupQuiz() {
    const quiz = $('#sonnet-quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const feedback = $('.feedback', quiz);
    const explanation = $('.explain', quiz);
    const next = $('.qnext', quiz);
    feedback.id = 'sonnet-feedback';
    explanation.id = 'sonnet-explanation';
    next.setAttribute('aria-describedby', 'sonnet-feedback sonnet-explanation');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) {
        const question = $('.qtext', quiz);
        question.tabIndex = -1;
        question.focus();
      }
    });
  }

  Lab.ready(() => {
    registerReadAloud();
    completeBreadcrumb();
    buildControls();
    setupQuiz();
    setupRecording();
    Lab.onLang(() => {
      renderScene();
      renderFocus();
      renderCard();
      renderComparison();
      renderZoom();
      renderRecording();
      $('#sonnet-manuscript').alt = L(terms.manuscriptAlt);
      $('[data-related-label]').setAttribute('aria-label', L(terms.related));
    });
    $$('[data-scene]').forEach((button, index) => button.addEventListener('click', () => {
      state.scene = index;
      renderScene();
      setFocus(index, poems[index].sceneLines[1]);
      playOpening();
    }));
    $$('[data-poet]').forEach(button => button.addEventListener('click', () => setFocus(Number(button.dataset.poet))));
    slider.addEventListener('input', () => setFocus(state.poet, slider.valueAsNumber));
    $('#sonnet-nearby').addEventListener('click', event => {
      const button = event.target.closest('[data-line]');
      if (!button) return;
      setFocus(state.poet, Number(button.dataset.line));
    });
    $('#sonnet-listen').addEventListener('click', () => {
      recording.pause();
      Lab.speak(L(poems[state.poet].lines[state.line - 1].text));
    });
    $('#sonnet-pin-image').addEventListener('click', () => pin('image'));
    $('#sonnet-pin-turn').addEventListener('click', () => pin('turn'));
    $$('[data-review]').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const poet = Number(link.dataset.review);
      setFocus(poet, pins[poet].turn || pins[poet].image || state.line);
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      slider.focus({ preventScroll: true });
      $('#studio').scrollIntoView();
    }));
    claim.addEventListener('input', renderCard);
    comparisonSlider.addEventListener('input', () => {
      state.comparison = comparisonSlider.valueAsNumber;
      renderComparison();
    });
    zoom.addEventListener('input', renderZoom);
    $('#sonnet-replay').addEventListener('click', playOpening);
    motion.addEventListener('change', () => { if (motion.matches) gallery.classList.remove('sonnet-opening'); });
    playOpening();
  });
})();
