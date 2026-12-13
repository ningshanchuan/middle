(() => {
  'use strict';

  const b = (en, zh) => ({ en, zh });
  const $ = Lab.$;
  const $$ = Lab.$$;
  const show = (el, pair) => { el.textContent = Lab.L(pair); };

  const speakers = [
    {
      name: b('Eurydice', '欧律狄刻'),
      voice: b('The daylight was almost warm. You turned. The cave took me back before I could feel the sun.', '天光已经有了一点暖意。你回头了。我还没来得及感到阳光，洞穴就把我拖了回去。'),
      opening: b('I could almost smell warm rain on the grass.', '我仿佛闻到了草地上温热的雨水。'),
      turns: [
        b('You looked back and the light shrank to a thread.', '你一回头，亮光便缩成了细细的一线。'),
        b('You looked back. The light shrank to a thread.', '你回头了。亮光缩成细细的一线。'),
        b('You looked back. The light shrank. A thread.', '你回头了。亮光缩小。只剩一线。')
      ],
      ending: b('I whispered the word “rain” to myself in the dark.', '在黑暗里，我轻轻念了一声“雨”。'),
      note: b('I added the smell of rain, then brought rain back as a whispered word. Readers can feel what she misses and see what she keeps.', '我写进雨的气味，结尾又让她小声念出“雨”。读者能体会她失去了什么，也能看到她还记得什么。')
    },
    {
      name: b('Orpheus', '俄耳甫斯'),
      voice: b('One more step. Her footsteps went quiet. I turned and reached for her, but my hand closed on air.', '只差一步。她的脚步声听不见了。我回头伸手，想拉住她，却只抓到一把空气。'),
      opening: b('I counted her steps between my own.', '我听着自己的脚步声，数着其中夹杂的她的脚步。'),
      turns: [
        b('When her steps fell quiet, I turned and she slipped away.', '听不见她的脚步声时，我一回头，她就滑进了黑暗。'),
        b('Her steps fell quiet. I turned and she slipped away.', '她的脚步声停了。我一回头，她就滑进了黑暗。'),
        b('Silence. I turned. She slipped away.', '没了声响。我回头。她滑进了黑暗。')
      ],
      ending: b('I could hear only my own feet on the stone.', '石路上，我只听得见自己的脚步声。'),
      note: b('I added the counting and cut off her footsteps. Listeners can hear why Orpheus panics just before he turns.', '我加上数脚步的细节，又让她的脚步声突然消失。听众能听出俄耳甫斯回头前为什么慌了。')
    }
  ];

  const moments = [
    {
      title: b('The light above', '人间的光'),
      ovidCite: b('Book X · The climb', '第十卷 · 向上走'),
      ovid: b('Orpheus leads Eurydice up a steep, dark path. The rulers set a condition. He must reach the world above before he looks back.', '俄耳甫斯带着欧律狄刻走上又陡又暗的路。冥界的统治者定下一个条件。他走到人间才能回头看她。'),
      hdCite: b('Sections III–IV · The world above, remembered', '第三至四节 · 回想人间'),
      hd: b('After falling back, Eurydice pictures flowers from the world above. She wishes she could have breathed in the scent of blue and golden crocuses.', '坠回冥界后，欧律狄刻想起了人间的花。她多想闻一闻蓝色和金色的番红花。'),
      note: b('Ovid makes readers wonder whether Orpheus will obey the rule. H.D. names the blue and golden crocuses Eurydice wanted to smell again.', '奥维德让读者想知道俄耳甫斯会不会守住禁令。H.D.写欧律狄刻想再闻一闻蓝色和金色的番红花。')
    },
    {
      title: b('The look back', '回头一看'),
      ovidCite: b('Book X · At the threshold', '第十卷 · 临近出口'),
      ovid: b('Near the exit, Orpheus fears she is gone and longs to see her. He looks back. Eurydice falls away, and his arms catch only air.', '快到出口时，俄耳甫斯怕她已经不在身后，又急着见她。他一回头，她就坠了下去。他伸出双臂，只抓到空气。'),
      hdCite: b('Sections I–II · Eurydice addresses Orpheus', '第一至二节 · 欧律狄刻质问俄耳甫斯'),
      hd: b('Eurydice blames him for sending her back. She asks why he turned and wonders if he saw only his own light in her face.', '欧律狄刻责怪他害自己回到冥界。她追问他为什么回头，还设想他是不是只在她脸上看见了自己的光。'),
      note: b('The glance stays the same. Ovid’s narrator shows Orpheus’s fear. H.D. lets Eurydice describe the harm in her own words.', '回头的动作没变。奥维德的叙述者写俄耳甫斯的担心。H.D.让欧律狄刻亲口诉说自己受到的伤害。')
    },
    {
      title: b('After the loss', '分离之后'),
      ovidCite: b('Book X · At the river', '第十卷 · 冥河岸边'),
      ovid: b('Eurydice gives a faint farewell. Orpheus tries to cross the river again. The ferryman refuses, and Orpheus grieves on the bank.', '欧律狄刻轻声道别。俄耳甫斯想再过一次冥河，船夫却不肯载他。他留在岸边，悲伤不已。'),
      hdCite: b('Sections VI–VII · Eurydice’s closing words', '第六至七节 · 欧律狄刻最后的话'),
      hd: b('Eurydice imagines another look back. Then she names what she still has. Her thoughts and inner life belong to her, even in the dark.', '欧律狄刻设想他再次回头。接着，她说起自己仍然拥有的东西。即使身处黑暗，她的思想和内心世界依然属于自己。'),
      note: b('Ovid follows Orpheus to the riverbank. H.D. ends with Eurydice saying her thoughts are still her own.', '奥维德接着写俄耳甫斯来到河岸。H.D.让欧律狄刻在结尾说，她仍保有自己的思想。')
    }
  ];

  const rhythms = [
    {
      name: b('One sentence', '一个长句'),
      note: b('One sentence describes the turn and what happens right after it.', '用一个长句写出回头和紧接着发生的事。')
    },
    {
      name: b('Two sentences', '两个句子'),
      note: b('A full stop gives the first thought a pause before the next one.', '句号让前后的意思分开，中间有一个停顿。')
    },
    {
      name: b('Three short beats', '三个短拍'),
      note: b('Two full stops inside the line break the moment into three beats.', '行中的两个句号把这一刻分成三个短拍。')
    }
  ];

  const paintingDetails = [
    { x: 83, y: 61, text: b('Orpheus holds a lyre, a small stringed instrument. The raised arm leads your eye toward the right.', '俄耳甫斯举着里拉琴，那是一种小型弦乐器。他抬起的手臂把你的目光引向右边。') },
    { x: 68, y: 72, text: b('The pair still hold hands. Corot paints the moment before the turn, when escape still seems possible.', '两人还牵着手。柯罗画的是回头之前，那时他们似乎还有机会回到人间。') },
    { x: 70, y: 52, text: b('A patch of light breaks through the dark trees. It draws your eye ahead of the two figures.', '幽暗的树林间透出一片亮光。它把你的目光引到两个人的前方。') }
  ];

  const copy = {
    playing: b('Pause scene', '暂停场景'),
    paused: b('Resume scene', '继续播放'),
    ended: b('Replay scene', '重播场景'),
    before: b('Show the turn', '看回头的一刻'),
    atTurn: b('Show the approach', '看两人走向洞口'),
    modelE: b('Eurydice’s three lines', '欧律狄刻的三行独白'),
    modelO: b('Orpheus’s three lines', '俄耳甫斯的三行独白'),
    missing: b('Add three lines and your writer’s note before pinning.', '写完三行独白和创作说明，就可以贴到创作板上。'),
    pinned: b('✦ Pinned on this device.', '✦ 已贴到创作板，保存在此设备上。'),
    sessionOnly: b('✦ Pinned for this visit.', '✦ 已贴到创作板，在本次访问期间保留。'),
    voiceMenu: b('Read-aloud voice', '朗读声音'),
    fullScreen: b('Full screen', '全屏'),
    exitFullScreen: b('Exit full screen', '退出全屏')
  };

  const questions = [
    {
      q: b('Which event do Ovid and H.D. both keep?', '奥维德和H.D.都保留了哪个情节？'),
      options: [b('Orpheus looks back and Eurydice must return.', '俄耳甫斯回头，欧律狄刻不得不返回冥界。'), b('Eurydice carries flowers through the exit.', '欧律狄刻带着花走出洞口。'), b('Eurydice stops him by calling out.', '欧律狄刻喊住了他。'), b('The ferryman brings both of them home.', '船夫把两人送回人间。')],
      answer: 0,
      explain: b('In both versions, Orpheus’s glance sends Eurydice back to the underworld.', '两篇都写俄耳甫斯一回头，欧律狄刻就回到了冥界。')
    },
    {
      q: b('Who speaks directly to Orpheus in H.D.’s poem?', '在H.D.的诗里，谁直接对俄耳甫斯说话？'),
      options: [b('Ovid', '奥维德'), b('The ferryman', '船夫'), b('Eurydice', '欧律狄刻'), b('A ruler of the underworld', '冥界的统治者')],
      answer: 2,
      explain: b('Eurydice speaks as “I” and calls Orpheus “you.” We hear her anger in her own words.', '欧律狄刻以“我”自称，用“你”称呼俄耳甫斯。我们从她自己的话里听出了愤怒。')
    },
    {
      q: b('Which answer names a detail H.D. leaves out and one she adds?', '哪一项正确说出了H.D.省去和增添的细节？'),
      options: [b('Leaves out the glance and adds a second rescue.', '省去回望，增添第二次营救。'), b('Leaves out the faint farewell and adds recurring flower images.', '省去轻声道别，增添反复出现的花的意象。'), b('Leaves out the underworld and adds a river.', '省去冥界，增添一条河。'), b('Leaves out Eurydice and adds a narrator.', '省去欧律狄刻，增添一位叙述者。')],
      answer: 1,
      explain: b('Ovid gives her a faint farewell. H.D. gives her a longer speech with repeated images of flowers.', '奥维德让她轻声道别。H.D.则让她说了一大段话，其中反复出现花的意象。')
    },
    {
      q: b('How does the flower motif change in H.D.’s poem?', '花这一母题在H.D.的诗里怎样变化？'),
      options: [b('It starts as a rule and ends as a punishment.', '起初是规则，后来成了惩罚。'), b('It tells us who controls the river.', '它告诉我们谁掌管冥河。'), b('It marks the number of steps to the exit.', '它用来数离出口还有几步。'), b('It starts with what she lost and comes to suggest what she has within herself.', '它起初让人想到她失去的东西，后来让人想到她仍拥有的内在力量。')],
      answer: 3,
      explain: b('Flowers first recall life above ground. At the end, Eurydice ties flowers to herself and to her thoughts.', '花先让她想起人间的生活。到了结尾，欧律狄刻把花和她自己、她的思想连在一起。')
    },
    {
      q: b('Which pair of details best supports a claim about the shift in emphasis?', '哪组细节最能支持“叙述重点变了”这个观点？'),
      options: [b('Ovid names two people. H.D. writes in lines.', '奥维德写了两个人。H.D.把诗分成许多行。'), b('Both texts have been published.', '两篇作品都出版过。'), b('Ovid follows Orpheus’s grief at the river. H.D. ends with Eurydice claiming her own thoughts.', '奥维德写俄耳甫斯在河岸悲伤。H.D.让欧律狄刻在结尾说，思想仍属于自己。'), b('Orpheus was a musician. H.D. was a poet.', '俄耳甫斯是乐师。H.D.是诗人。')],
      answer: 2,
      explain: b('The riverbank scene follows his grief. The poem’s final section focuses on her thoughts. Together, they show the shift in emphasis.', '河岸一幕写他的悲伤。诗的最后一节写她的思想。这两处细节体现了叙述重点的变化。')
    },
    {
      q: b('Which change could help an audience hear Orpheus’s panic in a spoken retelling?', '口头改编时，哪种改动能让听众听出俄耳甫斯的慌乱？'),
      options: [b('Add a long list of names before he turns.', '回头前加进一长串人名。'), b('Let his counting end with a sudden pause.', '让他数着脚步，突然停住。'), b('Use the same steady rhythm through the whole scene.', '整段一直用同样平稳的节奏。'), b('Describe the exact size of the cave.', '交代洞穴的准确尺寸。')],
      answer: 1,
      explain: b('Counting sets up a rhythm. Its sudden break lets listeners feel the instant he loses track of her.', '数脚步形成了一种节奏。节奏突然断开，听众也能感到他那一刻的慌乱。')
    },
    {
      q: b('Which writer’s note best explains a purposeful change?', '哪条创作说明最清楚地解释了改动的用意？'),
      options: [b('I added the smell of rain so readers feel how close Eurydice was to life above.', '我加上雨的气味，让读者感到欧律狄刻离人间有多近。'), b('I used three lines because there are three lines.', '我写了三行，因为一共有三行。'), b('I kept the turn because Ovid used words.', '我保留了回头，因为奥维德用了文字。'), b('I changed the scene because stories have scenes.', '我改了这个场景，因为故事都有场景。')],
      answer: 0,
      explain: b('The note explains why the writer added the smell of rain: it shows how close Eurydice came to returning.', '说明写清了为什么加上雨的气味：欧律狄刻当时已经离人间很近了。')
    }
  ];

  const rows = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);

  Lab.ready(() => {
    const spotlight = $('#spotlight');
    const scrub = $('#story-scrub');
    const momentButtons = $$('[data-moment]');
    const modelButtons = $$('[data-model]');
    const paintingButtons = $$('[data-art]');
    const voiceButtons = [$('#eurydice'), $('#orpheus')];
    const storyBoard = $('#story-spread');
    const modelLines = $$('#model-lines p');
    const rhythmControl = $('#rhythm');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let voice = 0;
    let moment = 1;
    let model = 0;
    let rhythm = 1;
    let art = 0;
    let stageState = 'playing';
    let storyAnimation;
    reduced.addEventListener('change', () => storyAnimation?.cancel());

    function renderVoice() {
      const speaker = speakers[voice];
      show($('#stage-line'), speaker.voice);
      voiceButtons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === voice)));
    }

    function renderPlayback(state) {
      stageState = state;
      show($('#replay-text'), copy[state]);
      $('#replay-icon').textContent = state === 'playing' ? 'Ⅱ' : state === 'ended' ? '↻' : '▶';
    }

    const canvas = $('#myth-canvas');
    const stage = window.makeMythStage(canvas, renderPlayback);
    if (!stage) {
      canvas.hidden = true;
      $('#replay').hidden = true;
      $('#stage-fallback').hidden = false;
    }
    function describeSpotlight() {
      const value = `${spotlight.value}% · ${Lab.L(speakers[voice].name)}`;
      $('#spotlight-value').textContent = value;
      spotlight.setAttribute('aria-valuetext', value);
    }
    function setLight(value) {
      spotlight.value = value;
      stage?.focus(value / 100);
      const nextVoice = value < 50 ? 0 : 1;
      if (nextVoice !== voice) {
        Lab.stopSpeech();
        voice = nextVoice;
        renderVoice();
      }
      describeSpotlight();
    }

    spotlight.addEventListener('input', () => setLight(+spotlight.value));
    voiceButtons.forEach((btn, i) => btn.addEventListener('click', () => setLight(i * 100)));
    $('#replay').addEventListener('click', () => stage?.toggle());
    $('#hear-stage').addEventListener('click', () => {
      stage?.pause();
      readParagraphs([$('#stage-line')]);
    });

    const dragSpot = event => {
      const rect = canvas.getBoundingClientRect();
      setLight(Math.round(stage.lightAt(event.clientX - rect.left) * 100));
    };
    let dragging = null;
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      dragging = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
      dragSpot(event);
    });
    canvas.addEventListener('pointermove', event => {
      if (event.pointerId === dragging) dragSpot(event);
    });
    canvas.addEventListener('pointerup', event => {
      if (event.pointerId === dragging) dragSpot(event);
    });
    const endDrag = event => { if (event.pointerId === dragging) dragging = null; };
    document.addEventListener('pointerup', endDrag);
    document.addEventListener('pointercancel', endDrag);

    function renderStory() {
      const scene = moments[moment];
      show($('#ovid-cite'), scene.ovidCite);
      show($('#ovid-text'), scene.ovid);
      show($('#hd-cite'), scene.hdCite);
      show($('#hd-text'), scene.hd);
      show($('#story-note'), scene.note);
      show($('#story-value'), scene.title);
      scrub.value = moment;
      scrub.setAttribute('aria-valuetext', Lab.L(scene.title));
      momentButtons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === moment)));
    }

    function setMoment(index) {
      if (moment === index) return;
      Lab.stopSpeech();
      moment = index;
      renderStory();
      storyAnimation?.cancel();
      if (!reduced.matches && storyBoard.animate) {
        storyAnimation = storyBoard.animate([{ opacity: .68, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], {
          duration: 220, easing: 'ease-out'
        });
      }
    }

    function readParagraphs(paragraphs) {
      const parts = paragraphs.flatMap(el => Lab.readUnits(el)?.parts || Lab.paragraphClips(el.textContent, Lab.lang));
      const lang = Lab.lang;
      Lab.unhalt();
      let index = 0;
      const next = ok => {
        if (ok && index < parts.length) Lab.speak(parts[index++], { lang, onend: next });
      };
      next(true);
    }

    momentButtons.forEach(btn => btn.addEventListener('click', () => setMoment(+btn.dataset.moment)));
    scrub.addEventListener('input', () => setMoment(+scrub.value));
    $('#hear-pair').addEventListener('click', () => readParagraphs([$('#ovid-text'), $('#hd-text'), $('#story-note')]));

    function renderModel() {
      const speaker = speakers[model];
      const setting = rhythms[rhythm];
      show($('#model-speaker'), model === 0 ? copy.modelE : copy.modelO);
      [speaker.opening, speaker.turns[rhythm], speaker.ending].forEach((line, i) => show(modelLines[i], line));
      show($('#model-note'), speaker.note);
      show($('#rhythm-value'), setting.name);
      show($('#rhythm-note'), setting.note);
      rhythmControl.setAttribute('aria-valuetext', Lab.L(setting.name));
      modelButtons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === model)));
    }

    modelButtons.forEach(btn => btn.addEventListener('click', () => {
      Lab.stopSpeech();
      model = +btn.dataset.model;
      renderModel();
    }));
    rhythmControl.addEventListener('input', () => {
      Lab.stopSpeech();
      rhythm = +rhythmControl.value;
      renderModel();
    });
    $('#hear-model').addEventListener('click', () => readParagraphs(modelLines));

    const painting = $('#painting');
    function renderArt() {
      const detail = paintingDetails[art];
      painting.style.setProperty('--art-x', detail.x + '%');
      painting.style.setProperty('--art-y', detail.y + '%');
      show($('#art-note'), detail.text);
      paintingButtons.forEach(btn => btn.setAttribute('aria-pressed', String(+btn.dataset.art === art)));
    }

    paintingButtons.forEach(btn => {
      const detail = paintingDetails[+btn.dataset.art];
      btn.style.left = detail.x + '%';
      btn.style.top = detail.y + '%';
      btn.setAttribute('aria-controls', 'art-note');
      btn.addEventListener('click', () => {
        art = +btn.dataset.art;
        renderArt();
      });
    });

    const fields = ['#draft-1', '#draft-2', '#draft-3', '#draft-note'].map(selector => $(selector));
    const key = 'genius-myth-adaptation-draft';
    let saved = {};
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      for (const lang of ['en', 'zh']) {
        if (Array.isArray(stored?.[lang]) && stored[lang].length === 4 &&
            stored[lang].every(line => typeof line === 'string')) saved[lang] = stored[lang];
      }
    } catch (_) {}

    function renderPin() {
      const pinned = Array.isArray(saved[Lab.lang]) ? saved[Lab.lang] : [];
      const lines = pinned.slice(0, 3).map(line => {
        const p = document.createElement('p');
        p.textContent = line;
        return p;
      });
      $('#pinned-lines').replaceChildren(...lines);
      $('#pinned-note').textContent = pinned[3] || '';
      $('#pinned-sheet').hidden = !lines.length;
    }

    const working = {};
    const draftStatuses = {};
    const draftStatus = $('#draft-status');
    function setDraftStatus(status) {
      draftStatuses[Lab.lang] = status;
      show(draftStatus, status);
    }
    $('#write-sheet').addEventListener('input', () => {
      working[Lab.lang] = fields.map(el => el.value);
      setDraftStatus(null);
    });
    $('#write-sheet').addEventListener('submit', event => {
      event.preventDefault();
      const draft = fields.map(el => el.value.trim());
      const firstBlank = draft.indexOf('');
      if (firstBlank !== -1) {
        setDraftStatus(copy.missing);
        fields[firstBlank].focus();
        return;
      }
      let status = copy.pinned;
      working[Lab.lang] = draft;
      saved[Lab.lang] = draft;
      try { localStorage.setItem(key, JSON.stringify(saved)); } catch (_) { status = copy.sessionOnly; }
      renderPin();
      setDraftStatus(status);
    });

    Lab.quiz($('#quiz'), questions, { count: questions.length });
    const quiz = $('#quiz');
    const nextQuestion = $('.qnext', quiz);
    const question = $('.qtext', quiz);
    question.tabIndex = -1;
    $('.feedback', quiz).id = 'myth-feedback';
    $('.explain', quiz).id = 'myth-explanation';
    nextQuestion.setAttribute('aria-describedby', 'myth-feedback myth-explanation');
    quiz.addEventListener('click', event => {
      if (event.target === nextQuestion) question.focus();
      if (event.target.closest('.opt')) nextQuestion.focus({ preventScroll: true });
    });

    const image = $('.gallery img');
    image.dataset.enAlt = image.alt;
    $('#related-fables').hidden = !Lab.subject?.topics.some(topic => topic.id === 'paired-fables-theme');
    const crumb = $('.lab-nav .crumb');
    const title = b('Eurydice Tells Her Side', '欧律狄刻自己讲这个故事');
    if (crumb && !$('.t', crumb)) {
      const trail = document.createElement('span');
      trail.className = 't';
      const name = document.createElement('span');
      name.dataset.zh = title.zh;
      name.dataset.en = title.en;
      trail.append('/ ', name);
      crumb.append(trail);
      Lab.translate(crumb);
    }
    Lab.onLang(() => {
      document.title = Lab.L(title) + ' · ' + Lab.L(Lab.UI.home);
      renderVoice();
      describeSpotlight();
      renderStory();
      renderModel();
      renderArt();
      renderPlayback(stageState);
      renderPin();
      const draft = working[Lab.lang] || saved[Lab.lang] || [];
      fields.forEach((el, i) => { el.value = draft[i] || ''; });
      show(draftStatus, draftStatuses[Lab.lang]);
      image.alt = Lab.lang === 'zh' ? image.dataset.zhAlt : image.dataset.enAlt;
      $$('[data-zh-aria]').forEach(el => {
        el.dataset.enAria ??= el.getAttribute('aria-label');
        el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.zhAria : el.dataset.enAria);
      });
      $('.lab-nav .home')?.setAttribute('aria-label', Lab.L(Lab.UI.home));
      $('.lab-nav .crumb a')?.setAttribute('aria-label', Lab.L(Lab.subject));
      for (const [el, pair] of [[$('.lab-voice'), copy.voiceMenu], [$('.lab-theme'), Lab.UI.theme]]) {
        if (!el) continue;
        el.setAttribute('aria-label', Lab.L(pair));
        el.title = Lab.L(pair);
      }
      $$('.lab-lang button').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.lang === Lab.lang)));
    });

    const fromMarkup = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent;
    };
    const clips = pairs => rows(pairs).flatMap(([line, lang]) =>
      line ? Lab.paragraphClips(line, lang).map(clip => [clip, lang]) : []);
    Lab.readAll(() => {
      const staticPairs = $$('main [data-zh], main [data-zh-html], main [data-zh-placeholder], main [data-zh-alt], main [data-zh-aria], .lab-nav [data-zh], .lab-footer [data-zh]').map(el => {
        const d = el.dataset;
        return b(d.en ?? (d.enHtml && fromMarkup(d.enHtml)) ?? d.enPh ?? d.enAlt ?? d.enAria,
          d.zh ?? (d.zhHtml && fromMarkup(d.zhHtml)) ?? d.zhPlaceholder ?? d.zhAlt ?? d.zhAria);
      });
      return clips([
        ...staticPairs, ...Object.values(copy),
        ...speakers.flatMap(speaker => [speaker.name, speaker.voice, speaker.opening, ...speaker.turns, speaker.ending, speaker.note]),
        ...moments.flatMap(Object.values), ...rhythms.flatMap(Object.values),
        ...paintingDetails.map(detail => detail.text),
        Lab.UI.theme, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
      ]);
    });

    if (Lab.collectAll) {
      const count = String(questions.length);
      const counter = (pair, key, number) => Object.fromEntries(Object.entries(pair).map(([lang, line]) =>
        [lang, line.replace(key, String(number)).replace('{t}', count)]));
      const progress = questions.map((_, index) => counter(Lab.UI.q, '{n}', index + 1));
      const scores = Array.from({ length: questions.length + 1 }, (_, score) => counter(Lab.UI.done, '{s}', score));
      const pool = questions.flatMap(item => {
        const answer = item.options[item.answer];
        const correction = b(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
        return [item.q, ...item.options, item.explain, correction];
      });
      Lab.registerPool(clips([...pool, ...progress, ...scores]));
    }
  });
})();
