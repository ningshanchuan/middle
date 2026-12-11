(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const text = value => value[Lab.lang];
  const joinText = (first, second, lang) => first + (lang === 'zh' ? '' : ' ') + second;
  const plain = value => value.replace(/<\/?[gn]>/g, '');
  const marked = value => value
    .replace(/<g>(.*?)<\/g>/g, '<mark class="given-mark">$1</mark>')
    .replace(/<n>(.*?)<\/n>/g, '<mark class="new-mark">$1</mark>');

  const drafts = [
    {
      title: pair('From two strips to a kite', '从两根竹条到一只风筝'),
      jobs: [pair('Make the frame', '扎骨架'), pair('Cover the frame', '糊纸面'), pair('Finish with tails', '系尾带')],
      opening: pair(
        'The maker lays a paper pattern on the table. She ties two bamboo strips together to make a <g>frame</g>.',
        '师傅在桌上摆好纸样。她把两根竹条交叉扎紧，做成风筝的<g>骨架</g>。'
      ),
      tails: [
        pair('She lays the kite face down. Its <g>bottom corner</g> points toward her.',
          '她把风筝翻过来平放，<g>下方的尖角</g>朝向自己。'),
        pair('In a breeze, the two tails stream behind the kite.', '起风时，两条尾带在风筝后面飘动。')
      ],
      given: [pair('the frame', '骨架'), pair('the bottom corner', '下方的尖角')],
      added: [pair('a paper sail', '纸面'), pair('two ribbon tails', '两条尾带')],
      joins: [
        [
          {
            gap: .55,
            name: pair('Use a pronoun', '用“它”指代'),
            carry: pair('it', '它'),
            line: pair('She covers <g>it</g> with <n>thin paper</n>.', '她在<g>它</g>上面糊了一层<n>薄纸</n>。'),
            note: pair('Readers can infer “it” means the frame. Naming the frame again makes the connection quicker at a paragraph break.',
              '读者能推断“它”指骨架。换段时再写一次“骨架”，就能马上接上。')
          },
          {
            name: pair('Repeat the key word', '沿用关键词'),
            carry: pair('the frame', '骨架'),
            line: pair('She covers <g>the frame</g> with <n>thin paper</n>.', '她在<g>骨架</g>上糊了一层<n>薄纸</n>。'),
            note: pair('“Frame” travels from the first ending to the next opening. The paper sail is the new detail.',
              '“骨架”从第一段末尾接到第二段开头。然后，文章讲到新内容：糊纸面。')
          },
          {
            gap: .22,
            name: pair('Add “furthermore”', '加上“此外”'),
            carry: pair('the frame', '骨架'),
            line: pair('Furthermore, she covers <g>the frame</g> with <n>thin paper</n>.', '此外，她在<g>骨架</g>上糊了一层<n>薄纸</n>。'),
            note: pair('The frame still carries the idea across. “Furthermore” sounds like another point in a list. The steps already make the order clear.',
              '“骨架”仍接住了上文。“此外”听起来像是另补一点。两个步骤的先后已经很清楚，可以删掉它。')
          }
        ],
        [
          {
            gap: 1,
            name: pair('Signal overlap', '写成同时进行'),
            carry: pair('the bottom corner', '下方的尖角'),
            line: pair('At the same time, she ties <n>two ribbon tails</n> to <g>the bottom corner</g>.', '与此同时，她在<g>下方的尖角</g>上系了<n>两条尾带</n>。'),
            note: pair('“At the same time” suggests she is still covering or turning the kite. These steps happen one after the other.',
              '“与此同时”让人以为糊纸、翻面、系尾带同时发生。这几步其实有先后。')
          },
          {
            name: pair('Show the next step', '交代先后'),
            carry: pair('at the bottom corner', '下方的尖角'),
            line: pair('Once the kite is face down, she ties <n>two ribbon tails</n> to <g>the bottom corner</g>.', '风筝翻过来后，她在<g>下方的尖角</g>上系了<n>两条尾带</n>。'),
            note: pair('“Once” picks up the previous action and shows that it happens before she adds the tails.',
              '“……后”接住上一段的翻面动作，并点明翻面在先，系尾带在后。')
          },
          {
            name: pair('Reuse the detail', '接住上段细节'),
            carry: pair('at the bottom corner', '下方的尖角'),
            line: pair('At <g>the bottom corner</g>, she ties on <n>two ribbon tails</n>.', '她在<g>下方的尖角</g>上系了<n>两条尾带</n>。'),
            note: pair('The bottom corner connects the two paragraphs. The actions already appear in order.',
              '两段用“尖角”相接。翻面、系尾带已经按先后写了，不必再加时间提示。')
          }
        ]
      ]
    },
    {
      title: pair('Mei’s first flight test', '小梅的第一次试飞'),
      jobs: [pair('Set up the test', '交代试飞准备'), pair('Report the snag', '写出试飞遇到的问题'), pair('Explain the response', '说明怎样处理')],
      opening: pair(
        'Mei took her kite to an open field away from power lines. She held a <g>spool</g> to let out line.',
        '小梅带着风筝来到一片远离电线的空地。她握着<g>线轮</g>，准备放线。'
      ),
      tails: [
        pair('The kite dipped close to the ground. Its <g>tail snagged on a tall stalk</g>.',
          '风筝降到了近地面，<g>尾带被一根高高的草茎勾住了</g>。'),
        pair('She walked over, freed the tail, and checked for tears before trying again.', '她走过去解开尾带，检查有没有破口，然后又试了一次。')
      ],
      given: [pair('the spool', '线轮'), pair('the tail snagged', '尾带勾住草茎')],
      added: [pair('line feeds out', '放出风筝线'), pair('Mei stops the test', '小梅暂停试飞')],
      joins: [
        [
          {
            gap: 1,
            name: pair('Use “it”', '用“它”来指代'),
            carry: pair('it', '它'),
            line: pair('As the kite rose, <g>it</g> spun in her hand and <n>let out the line</n>.', '风筝升起来时，<g>它</g>在她手里转动，<n>风筝线一点点放了出去</n>。'),
            note: pair('“It” sounds like the kite at first. The thing spinning in Mei’s hand is the spool.',
              '“它”乍一看像是风筝。在小梅手里转动的，其实是线轮。')
          },
          {
            name: pair('Name the spool', '直接写“线轮”'),
            carry: pair('the spool', '线轮'),
            line: pair('As the kite rose, <g>the spool</g> spun in her hand and <n>let out the line</n>.', '风筝升起来时，<g>线轮</g>在她手里转动，<n>风筝线一点点放了出去</n>。'),
            note: pair('The word “spool” takes the reader back to Mei’s hand. The paragraph can move straight to what happened.',
              '“线轮”接住了上文手里的物件，接下来就能顺势写它怎样放线。')
          },
          {
            gap: .65,
            name: pair('Give it a new name', '临时换个叫法'),
            carry: pair('the device', '那个装置'),
            line: pair('As the kite rose, <g>the device</g> spun in her hand and <n>let out the line</n>.', '风筝升起来时，<g>那个装置</g>在她手里转动，<n>风筝线一点点放了出去</n>。'),
            note: pair('“Device” could mean many things. Keeping the term “spool” lets readers recognize the object at once.',
              '“装置”说得太笼统。沿用“线轮”，读者一眼就能认出是同一个物件。')
          }
        ],
        [
          {
            gap: .7,
            timeOnly: true,
            name: pair('State when', '只交代时间'),
            carry: pair('a minute later', '过了一分钟'),
            line: pair('A minute later, Mei <n>stopped the test</n>.', '过了一分钟，小梅<n>暂停了试飞</n>。'),
            note: pair('“A minute later” gives a time. Naming the snag would also explain why she stopped.',
              '“过了一分钟”交代了时间。补上尾带被勾住，还能解释小梅停下来的原因。')
          },
          {
            name: pair('Link a cause to its result', '把原因接到结果上'),
            carry: pair('because the tail snagged', '因为尾带勾住了草茎'),
            line: pair('<g>Because the tail snagged</g>, Mei <n>stopped the test</n>.', '<g>因为尾带勾住了草茎</g>，小梅<n>暂停了试飞</n>。'),
            note: pair('The snag is the cause. Stopping the test is Mei’s response.',
              '尾带被勾住是原因。暂停试飞是小梅的应对办法。')
          },
          {
            gap: 1,
            timeOnly: true,
            name: pair('Use “meanwhile”', '用“与此同时”'),
            carry: pair('meanwhile', '与此同时'),
            line: pair('Meanwhile, Mei <n>stopped the test</n>.', '与此同时，小梅<n>暂停了试飞</n>。'),
            note: pair('“Meanwhile” suggests two actions overlap. Here, the snag happened first and explains Mei’s response.',
              '“与此同时”表示两件事同时发生。这里是尾带先被勾住，小梅才停下来。')
          }
        ]
      ]
    }
  ];

  const controls = {
    proofOpen: pair('Read the whole draft', '通读全文'),
    proofClose: pair('Close the full draft', '收起全文'),
    proofSpeak: pair('Read it aloud', '朗读全文'),
    proofStop: pair('Stop reading', '停止朗读'),
    proofInterrupted: pair('Reading stopped.', '朗读已停止。'),
    proofUnavailable: pair('Audio is unavailable in this browser.', '当前浏览器无法播放朗读。'),
    pause: pair('Pause flight', '暂停飞行'),
    play: pair('Resume flight', '继续飞行'),
    still: pair('Motion off', '已关闭动画'),
    trim: pair('Trim “Next”', '删掉“接着”'),
    restore: pair('Restore “Next”', '加回“接着”')
  };
  const readThrough = pair('Read the three paragraphs as one piece.', '把三段连起来，通读一遍。');
  const repaired = pair('★ Revision complete. Read through your flight report.', '★ 修改完成。通读修改后的试飞记录。');
  const labelVersions = [
    {
      line: pair('Next, <g>the frame</g> is covered with <n>a paper sail</n>.', '接着，在<g>骨架</g>上糊好<n>纸面</n>。'),
      note: pair('“Next” flags the order. The repeated word “frame” carries the idea from one line to the next.',
        '“接着”提示先后。“骨架”一词前后照应，把两句连了起来。')
    },
    {
      line: pair('<g>The frame</g> is covered with <n>a paper sail</n>.', '在<g>骨架</g>上糊好<n>纸面</n>。'),
      note: pair('The order still holds. The frame has to exist before someone can cover it.',
        '先后仍然清楚。必须先做骨架，才能在上面糊纸。')
    }
  ];
  const photoSamples = [
    [
      pair('Several small kites trail <g>turquoise ribbons</g>.', '几只小风筝拖着<g>蓝绿色尾带</g>。'),
      pair('Those <g>ribbons</g> <n>curve against the blue sky</n>.', '那些<g>尾带</g>在蓝天上<n>弯出一道道弧线</n>。')
    ],
    [
      pair('An <g>orange kite</g> floats above the lamppost.', '一只<g>橙色风筝</g>飘在灯柱上方。'),
      pair('The <g>kite</g> trails <n>a fan of yellow ribbons</n>.', '这只<g>风筝</g>拖着<n>一束散开的黄色尾带</n>。')
    ]
  ];

  const quiz = [
    {
      q: pair('A guide has three paragraphs: choose seeds, plant them, and care for sprouts. What is the second paragraph’s job?',
        '一篇指南有三段：选种、播种、照料幼苗。第二段的任务是什么？'),
      options: [pair('Explain how to plant the chosen seeds', '说明怎样播下选好的种子'), pair('Introduce a new topic', '另起一个新话题'), pair('Describe how to water the sprouts', '说明怎样给幼苗浇水')],
      answer: 0,
      explain: pair('Planting is one step in the larger growing process. That step gives paragraph two its own job.', '播种是种植过程中的一个环节。第二段集中说明这一步。')
    },
    {
      q: pair('One paragraph ends with “A mesh screen covers the tray.” The next starts “The mesh keeps insects out.” Which idea is already given?',
        '上段以“托盘上盖着一层纱网”结尾。下段以“纱网挡住了虫子”开头。哪项是读者已知的信息？'),
      options: [pair('The mesh screen', '纱网'), pair('That the screen keeps insects out', '纱网能挡住虫子'), pair('How the screen was made', '纱网怎样制成')],
      answer: 0,
      explain: pair('The reader has already met the mesh. Its job is the new information.', '纱网在上段已经出现。它能挡住虫子，是下段补充的新信息。')
    },
    {
      q: pair('The last line mentions a tray and a lid. The lid is clear. Which next opening makes the reference clear?',
        '上一段末尾提到了托盘和盖子。透明的是盖子。下段怎样开头，指代才清楚？'),
      options: [pair('The clear lid let us see inside.', '透过透明的盖子，我们能看到里面。'), pair('It let us see inside.', '透过它，我们能看到里面。'), pair('That thing let us see inside.', '透过那个东西，我们能看到里面。')],
      answer: 0,
      explain: pair('“The clear lid” identifies the object at once. “It” could point to the tray or the lid.', '“透明的盖子”直接点明了对象。“它”可能指托盘，也可能指盖子。')
    },
    {
      q: pair('The clay cracked as it dried. Li added less water to the next batch to test whether that helped. Which opening shows her reason?',
        '陶泥晾干时裂开了。小李在下一批少加了一点水，想试试能否改善。哪一句开头点明了她这样做的原因？'),
      options: [pair('Because the first batch cracked, Li tried using less water.', '因为第一批陶泥裂开了，小李试着少加一点水。'), pair('Meanwhile, Li tried using less water.', '与此同时，小李试着少加一点水。'), pair('For example, Li tried using less water.', '例如，小李试着少加一点水。')],
      answer: 0,
      explain: pair('“Because” links the crack to Li’s reason for changing the recipe.', '“因为”把上段的裂纹和小李改变配比的原因连了起来。')
    },
    {
      q: pair('The first paragraph describes painting a sign. The next describes adding letters after the paint dries. Which opening makes the order clear?',
        '第一段写给标牌刷漆。下一段写漆晾干后再贴字。哪个开头明确交代了先后？'),
      options: [pair('Once the paint dries, add the letters.', '等漆干了，再把字贴上。'), pair('At the same time, add the letters.', '与此同时，把字贴上。'), pair('For this reason, add the letters.', '因此，把字贴上。')],
      answer: 0,
      explain: pair('“Once the paint dries” tells readers when to add the letters.', '“等漆干了”明确说明了什么时候贴字。')
    },
    {
      q: pair('A first paragraph describes building a box. The next begins “Furthermore, the finished box needs a lid.” Which edit keeps the thread and trims a filler?',
        '上段说怎样做盒子。下段开头是“此外，做好的盒子还需要一个盖子。”怎样修改能保住线索，同时删去多余的词？'),
      options: [pair('The finished box needs a lid.', '做好的盒子还需要一个盖子。'), pair('Furthermore, it needs one.', '此外，它还需要一个。'), pair('In contrast, the finished box needs a lid.', '相比之下，做好的盒子还需要一个盖子。')],
      answer: 0,
      explain: pair('“The finished box” already carries the idea across. The new part is the lid.', '“做好的盒子”已经接住了上文。下段的新内容是盒盖。')
    },
    {
      q: pair('A paragraph introduces rainwater tanks. The next jumps straight to watering plants. Which sentence carries the old idea into the new one?',
        '上段介绍储雨水的水箱，下段一下跳到给植物浇水。哪句话能把这两段接起来？'),
      options: [pair('Water stored in these tanks can be used on dry days to water plants.', '水箱里存下的雨水，可以留到干旱时给植物浇水。'), pair('A watering can has a handle.', '喷壶有一个把手。'), pair('Some plants grow tall.', '有些植物长得很高。')],
      answer: 0,
      explain: pair('The tanks are familiar. Using their stored water on plants gives the next paragraph an idea to develop.', '“水箱”接住上文，“用存下的雨水给植物浇水”带出下段要讲的内容。')
    },
    {
      q: pair('After editing three joins, what gives you the best check on the whole draft?',
        '改好三处段落衔接后，怎样检查整篇文章最有效？'),
      options: [pair('Read it straight through and listen for jumps at each join.', '从头通读，留意换段时有没有突然跳开。'), pair('Count the transition words.', '数一数用了几个过渡词。'), pair('Read the middle paragraph by itself.', '只读中间的一段。')],
      answer: 0,
      explain: pair('A full reading shows whether the ideas arrive in a clear order and stay connected across every join.', '通读全文才能看清内容的先后，也能发现每一处换段是否自然。')
    }
  ];

  const draftPicks = all('[data-draft]');
  const cycleButtons = all('[data-cycle]');
  const editors = all('[data-seam]');
  const sliders = editors.map(editor => editor.querySelector('input'));
  const papers = all('[data-panel-copy]');
  const jobs = all('[data-role-name]');
  const trailRows = all('.thread-row');
  const proof = $('#proof');
  const proofToggle = $('#proof-toggle');
  const proofVoice = $('#proof-voice');
  const trimButton = $('#trim-word');
  const motionButton = $('#motion-toggle');
  const skyNote = $('#sky-note');
  const photoPicks = all('[data-photo]');
  const photoCopy = all('#photo-sample p');
  const photo = $('#kite-photo img');
  const photoAlt = pair(photo.alt, photo.dataset.altZh);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const choices = [[1, 1], [0, 0]];
  let activeDraft = 0;
  let activePhoto = 0;
  let lastHeroEdit = null;
  let trimmed = false;
  let proofSpeech = null;
  let pauses = false;

  function paragraphs(draft, variants, lang) {
    return [
      draft.opening[lang],
      joinText(variants[0].line[lang], draft.tails[0][lang], lang),
      joinText(variants[1].line[lang], draft.tails[1][lang], lang)
    ];
  }

  const currentVariants = () => drafts[activeDraft].joins.map((options, i) => options[choices[activeDraft][i]]);

  function renderDraft() {
    const draft = drafts[activeDraft];
    const variants = currentVariants();
    const passage = paragraphs(draft, variants, Lab.lang);

    draftPicks.forEach((button, i) => button.setAttribute('aria-pressed', String(i === activeDraft)));
    passage.forEach((paragraph, i) => {
      jobs[i].textContent = text(draft.jobs[i]);
      papers[i].innerHTML = marked(paragraph);
    });
    variants.forEach((variant, i) => {
      const editor = editors[i];
      const row = trailRows[i];
      const position = choices[activeDraft][i] + 1;
      editor.querySelector('[data-choice-index]').textContent = position + ' / 3';
      editor.querySelector('[data-choice]').textContent = text(variant.name);
      const note = editor.querySelector('.seam-note');
      if (note.textContent !== text(variant.note)) note.textContent = text(variant.note);
      sliders[i].value = position;
      sliders[i].setAttribute('aria-valuetext', text(variant.name));
      cycleButtons[i].setAttribute('aria-describedby', editor.querySelector('.seam-choice').id);
      cycleButtons[i].querySelector('[aria-hidden]').textContent = variant.gap ? '◇' : '◆';
      row.querySelector('[data-trail-out]').textContent = text(draft.given[i]);
      const incoming = row.querySelector('[data-trail-in]');
      incoming.classList.toggle('thread-given', !variant.timeOnly);
      incoming.textContent = text(variant.carry);
      row.querySelector('[data-trail-new]').textContent = text(draft.added[i]);
      row.querySelector('[data-trail-symbol]').textContent = variant.gap >= .5 ? '⇢' : '⟶';
    });
    const done = activeDraft === 1 && variants.every(variant => !variant.gap);
    const draftStatus = $('#draft-status');
    const message = text(done ? repaired : readThrough);
    if (draftStatus.textContent !== message) draftStatus.textContent = message;
    const heroMessage = lastHeroEdit === null ? '' : text(variants[lastHeroEdit].note);
    if (skyNote.textContent !== heroMessage) skyNote.textContent = heroMessage;
    $('#proof-title').textContent = text(draft.title);
    $('#proof-copy').innerHTML = passage.map(paragraph => '<p>' + plain(paragraph) + '</p>').join('');
    proofToggle.textContent = text(proof.hidden ? controls.proofOpen : controls.proofClose);
    renderProofVoice();
    scene.setGaps(variants.map(variant => variant.gap || 0));
  }

  function renderTrim() {
    const version = labelVersions[Number(trimmed)];
    trimButton.textContent = text(trimmed ? controls.restore : controls.trim);
    $('#label-join').innerHTML = marked(text(version.line));
    $('#label-note').textContent = text(version.note);
  }

  function renderPhoto() {
    $('#kite-photo').dataset.detail = activePhoto;
    photoPicks.forEach((button, i) => button.setAttribute('aria-pressed', String(i === activePhoto)));
    photoSamples[activePhoto].forEach((line, i) => {
      photoCopy[i].innerHTML = marked(text(line));
    });
  }

  function renderProofVoice(message) {
    proofVoice.querySelector('span:last-child').textContent = text(proofSpeech ? controls.proofStop : controls.proofSpeak);
    proofVoice.querySelector('[aria-hidden]').textContent = proofSpeech ? '■' : '▶';
    const notice = $('#proof-status');
    notice.hidden = !message;
    notice.textContent = message ? text(message) : '';
  }

  function stopProof(message) {
    if (!proofSpeech) return;
    proofSpeech = null;
    Lab.stopSpeech();
    renderProofVoice(message);
  }

  function editJoin(i, value, fromHero = false) {
    stopProof();
    choices[activeDraft][i] = value;
    lastHeroEdit = fromHero ? i : null;
    renderDraft();
  }

  sliders.forEach((slider, i) => slider.addEventListener('input', () => editJoin(i, Number(slider.value) - 1)));
  cycleButtons.forEach((button, i) => button.addEventListener('click', () => editJoin(i, (choices[activeDraft][i] + 1) % 3, true)));
  draftPicks.forEach((button, i) => button.addEventListener('click', () => {
    stopProof();
    activeDraft = i;
    lastHeroEdit = null;
    renderDraft();
  }));
  proofToggle.addEventListener('click', () => {
    stopProof();
    proof.hidden = !proof.hidden;
    proofToggle.setAttribute('aria-expanded', String(!proof.hidden));
    renderDraft();
  });
  proofVoice.addEventListener('click', () => {
    if (proofSpeech) {
      stopProof(controls.proofInterrupted);
      return;
    }
    const lang = Lab.lang;
    const lines = paragraphs(drafts[activeDraft], currentVariants(), lang).map(plain);
    const session = proofSpeech = {};
    renderProofVoice();
    const finish = message => {
      if (proofSpeech !== session) return;
      proofSpeech = null;
      renderProofVoice(message);
    };
    const read = i => {
      if (proofSpeech !== session) return;
      if (i === lines.length) return finish();
      Lab.speak(lines[i], {lang, onend: ok => {
        if (ok) read(i + 1);
        else finish(window.speechSynthesis ? controls.proofInterrupted : controls.proofUnavailable);
      }});
    };
    read(0);
    // The shared stop control can cancel a clip before it starts or calls onend.
    Lab.whenSpoken().then(() => finish(window.speechSynthesis ? controls.proofInterrupted : controls.proofUnavailable));
  });
  trimButton.addEventListener('click', () => {
    trimmed = !trimmed;
    renderTrim();
  });
  photoPicks.forEach((button, i) => button.addEventListener('click', () => {
    activePhoto = i;
    renderPhoto();
  }));

  function makeScene(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return {setGaps() {}, update() {}};
    const background = document.createElement('canvas');
    const backdrop = background.getContext('2d');
    const width = 690;
    const height = 430;
    background.width = width;
    background.height = height;

    const sky = backdrop.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#133740');
    sky.addColorStop(.67, '#316462');
    sky.addColorStop(1, '#829579');
    backdrop.fillStyle = sky;
    backdrop.fillRect(0, 0, width, height);

    const glow = backdrop.createRadialGradient(534, 98, 22, 534, 98, 147);
    glow.addColorStop(0, '#ffe8a686');
    glow.addColorStop(1, '#ffe8a600');
    backdrop.fillStyle = glow;
    backdrop.fillRect(380, 0, 310, 255);
    backdrop.fillStyle = '#f5dc9d';
    backdrop.beginPath();
    backdrop.arc(534, 98, 42, 0, Math.PI * 2);
    backdrop.fill();

    const hills = [
      ['#62877c', 'M0 325 Q83 239 165 298 T340 297 Q431 254 503 283 T690 225 L690 430 H0Z'],
      ['#416e67', 'M0 344 Q132 250 250 334 Q337 383 446 321 Q568 255 690 310 L690 430 H0Z'],
      ['#285452', 'M0 356 Q132 310 239 370 T406 377 Q534 318 690 368 L690 430 H0Z'],
      ['#1c4548', 'M0 391 Q126 358 257 409 T502 390 Q585 360 690 389 L690 430 H0Z']
    ];
    hills.forEach(([color, path]) => {
      backdrop.fillStyle = color;
      backdrop.fill(new Path2D(path));
    });

    // A fixed fine grain keeps the sky and paper from looking like shiny plastic.
    let seed = 24731;
    for (let i = 0; i < 6400; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const x = seed % width;
      const y = (seed >>> 12) % height;
      backdrop.fillStyle = i % 2 ? '#f7eed413' : '#142b3516';
      backdrop.fillRect(x, y, i % 3 + 1, 1);
    }
    backdrop.strokeStyle = '#d8dfbd72';
    backdrop.lineWidth = 1;
    for (const [x, y, span] of [[42, 79, 146], [113, 88, 105], [423, 183, 187], [472, 194, 93], [34, 239, 119]]) {
      backdrop.beginPath();
      backdrop.moveTo(x, y);
      backdrop.bezierCurveTo(x + span * .25, y + 4, x + span * .7, y - 7, x + span, y - 3);
      backdrop.stroke();
    }

    const panels = [
      {path: new Path2D('M0 -134 Q38 -103 94 -53 L-94 -53 Q-38 -103 0 -134Z'), colors: ['#eaa278', '#a64035'], top: -134, bottom: -53},
      {path: new Path2D('M-94 -53 L94 -53 Q121 -27 144 -13 L94 47 H-94 L-144 -13 Q-121 -27 -94 -53Z'), colors: ['#f4cc83', '#ca8e4a'], top: -53, bottom: 47},
      {path: new Path2D('M-94 47 H94 Q47 99 0 143 Q-47 99 -94 47Z'), colors: ['#aed6ac', '#4f9383'], top: 47, bottom: 143}
    ];
    const paperColors = panels.map(panel => {
      const gradient = ctx.createLinearGradient(-60, panel.top, 69, panel.bottom);
      gradient.addColorStop(0, panel.colors[0]);
      gradient.addColorStop(1, panel.colors[1]);
      return gradient;
    });

    // Make each shaded piece once. The animation only transforms and composites it.
    const patches = panels.map((panel, i) => {
      const patch = document.createElement('canvas');
      patch.width = 680;
      patch.height = 620;
      const ink = patch.getContext('2d');
      ink.setTransform(2, 0, 0, 2, 340, 310);
      ink.shadowColor = '#10282b70';
      ink.shadowBlur = 17;
      ink.shadowOffsetY = 6;
      ink.fillStyle = paperColors[i];
      ink.fill(panel.path);
      ink.shadowColor = 'transparent';
      ink.save();
      ink.clip(panel.path);
      ink.fillStyle = '#fff3cb30';
      ink.fill(new Path2D('M0 -145 L-153 -13 L0 155Z'));
      ink.strokeStyle = '#623f3140';
      ink.lineWidth = 1;
      for (let y = panel.top; y < panel.bottom; y += 5) {
        ink.beginPath();
        ink.moveTo(-150, y);
        ink.bezierCurveTo(-70, y + 3, 65, y - 7, 150, y);
        ink.stroke();
      }
      ink.strokeStyle = '#fef0c9ba';
      ink.lineWidth = 2;
      const fans = [
        'M-74 -44 Q0 -122 74 -44 M-58 -43 Q0 -104 58 -43 M-37 -40 Q0 -84 37 -40',
        'M-137 -13 Q0 -89 137 -13 M-128 -3 Q0 -77 128 -3 M-120 8 Q0 -64 120 8 M-107 21 Q0 -45 107 21',
        'M-78 63 Q0 131 78 63 M-68 75 Q0 140 68 75 M-42 98 Q0 143 42 98'
      ];
      ink.stroke(new Path2D(fans[i]));
      ink.strokeStyle = '#633b3466';
      ink.lineWidth = 3;
      ink.stroke(new Path2D('M0 -135 L0 143 M-145 -13 Q0 -35 145 -13'));
      ink.restore();
      ink.lineWidth = 2;
      ink.strokeStyle = '#f9e3ad';
      ink.stroke(panel.path);
      return patch;
    });

    let targets = [0, 0];
    let gaps = reduced.matches ? [0, 0] : [1.3, 1.05];
    let onscreen = true;
    let raf = 0;
    let last = 0;
    let flightTime = 0;
    let pixelWidth = width;
    let pixelHeight = height;

    function paint() {
      const t = flightTime;
      const scale = Math.max(pixelWidth / width, pixelHeight / height);
      ctx.setTransform(scale, 0, 0, scale, (pixelWidth - width * scale) / 2, (pixelHeight - height * scale) / 2);
      ctx.drawImage(background, 0, 0);
      ctx.save();
      const sailHeight = 189 + 10 * (gaps[0] + gaps[1]);
      ctx.translate(326 + Math.sin(t * 1.36) * 12, sailHeight + Math.sin(t * 1.8) * 8);
      ctx.rotate(-.18 + Math.sin(t) * .075);
      const extension = gaps[1] * 31;

      ctx.strokeStyle = '#fbdda8ad';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.bezierCurveTo(-67, 83, -164, 143, -262, 260);
      ctx.stroke();

      // Paper tails wave with a phase lag from one fold to the next.
      for (let ribbon = 0; ribbon < 2; ribbon++) {
        ctx.strokeStyle = ribbon ? '#f1c779' : '#e48f75';
        ctx.lineWidth = ribbon ? 5 : 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 141 + extension);
        for (let step = 1; step <= 27; step++) {
          const f = step / 27;
          ctx.lineTo(68 * f + Math.sin(t * 3 - 8 * f + ribbon) * 13 * f,
            141 + extension + (ribbon ? 36 : 51) * f + Math.sin(t * 2.2 - 7 * f + ribbon) * 16 * f);
        }
        ctx.stroke();
      }

      patches.forEach((patch, i) => {
        ctx.save();
        if (i === 0) {
          ctx.translate(-gaps[0] * 25, -gaps[0] * 31);
          ctx.rotate(-gaps[0] * .14);
        }
        if (i === 2) {
          ctx.translate(gaps[1] * 25, extension);
          ctx.rotate(gaps[1] * .12);
        }
        ctx.drawImage(patch, -170, -155, 340, 310);
        ctx.restore();
      });

      [-53, 47].forEach((y, i) => {
        ctx.strokeStyle = '#fef3cf';
        ctx.fillStyle = '#153f43';
        ctx.lineWidth = 1.5;
        if (gaps[i] < .27) {
          for (let x = -82; x <= 82; x += 12) {
            ctx.beginPath();
            ctx.moveTo(x - 2, y - 3);
            ctx.lineTo(x + 2, y + 3);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(0, y, 5.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });
      ctx.restore();
    }

    function tick(now) {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, .045) : 1 / 60;
      last = now;
      flightTime += dt;
      const easing = 1 - Math.exp(-dt * 7);
      gaps[0] += (targets[0] - gaps[0]) * easing;
      gaps[1] += (targets[1] - gaps[1]) * easing;
      paint();
      update();
    }

    function update() {
      if (!onscreen) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        return;
      }
      if (reduced.matches || pauses) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        gaps = [...targets];
        paint();
        return;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    }

    new ResizeObserver(([entry]) => {
      const density = Math.min(devicePixelRatio || 1, 2);
      const {width: w, height: h} = entry.contentRect;
      pixelWidth = canvas.width = Math.max(1, Math.round(w * density));
      pixelHeight = canvas.height = Math.max(1, Math.round(h * density));
      paint();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      update();
    }).observe(canvas);
    return {
      update,
      setGaps(joins) {
        targets = joins;
        update();
      }
    };
  }

  const scene = makeScene($('#paper-kite'));
  function renderMotion() {
    motionButton.textContent = text(reduced.matches ? controls.still : pauses ? controls.play : controls.pause);
    motionButton.disabled = reduced.matches;
    scene.update();
  }
  motionButton.addEventListener('click', () => {
    pauses = !pauses;
    renderMotion();
  });
  reduced.addEventListener('change', renderMotion);

  // Register every authored variant for recordings, including inactive drafts
  // and the unmarked paragraph clips used by the full-draft player.
  function authoredClips(lang) {
    const clips = [...Object.values(controls), readThrough, repaired].map(item => item[lang].replace(/^★ /, ''));
    labelVersions.forEach(version => clips.push(plain(version.line[lang]), version.note[lang]));
    photoSamples.flat().forEach(line => clips.push(plain(line[lang])));
    drafts.forEach(draft => {
      clips.push(draft.title[lang], plain(draft.opening[lang]));
      [...draft.jobs, ...draft.given, ...draft.added].forEach(item => clips.push(item[lang]));
      draft.joins.forEach((options, i) => options.forEach(variant => {
        clips.push(variant.name[lang], variant.carry[lang], variant.note[lang]);
        clips.push(plain(joinText(variant.line[lang], draft.tails[i][lang], lang)));
      }));
    });
    return [...new Set(clips)].map(clip => [clip, lang]);
  }

  function staticClips(lang) {
    const sources = all('.cohesion [data-zh], .cohesion [data-zh-html], .cohesion a[data-read-label]:not([data-zh])');
    return sources.flatMap(element => {
      if (element.classList.contains('kite-sr')) return [];
      const key = lang === 'zh' ? 'zh' : 'en';
      const template = document.createElement('template');
      template.innerHTML = element.dataset[key + 'Html'] || element.dataset[key] || element.textContent;
      template.content.querySelectorAll('br').forEach(br => br.replaceWith(' '));
      template.content.querySelectorAll('rt,rp,[aria-hidden="true"]').forEach(node => node.remove());
      return [[template.content.textContent.trim(), lang]];
    });
  }

  function setupQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, {count: quiz.length, pool: quiz});
    const question = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    const next = host.querySelector('.qnext');
    question.tabIndex = feedback.tabIndex = -1;
    feedback.setAttribute('aria-live', 'polite');
    feedback.setAttribute('aria-atomic', 'true');
    feedback.setAttribute('aria-describedby', explanation.id = 'quiz-explanation');

    function annotate() {
      const answer = feedback.textContent.replace(/^[✅❌]\s*/u, '');
      feedback.dataset.readPara = JSON.stringify(answer ? [answer] : []);
      if (question.querySelector(':scope > span[data-noread]')) {
        question.dataset.readPara = JSON.stringify([question.textContent.replace(/^🎉\s*/u, '')]);
      } else {
        delete question.dataset.readPara;
      }
    }
    host.addEventListener('click', event => {
      const activated = event.target.closest('.opt, .qnext');
      if (!activated) return;
      annotate();
      if (event.detail === 0) (activated === next ? question : feedback).focus();
    });
    Lab.onLang(annotate);
  }

  // Lab.quiz reads the authored bank. These are the shared quiz's additional UI strings.
  function quizUiClips(lang) {
    const count = quiz.length;
    const prefix = lang === 'en' ? 'Not quite. Answer: ' : '不对，正确答案：';
    const clips = lang === 'en' ? ['Correct!', 'Next question', 'Play again'] : ['答对了！', '下一题', '再来一轮'];
    quiz.forEach((q, i) => {
      clips.push(prefix + q.options[q.answer][lang]);
      clips.push(lang === 'en' ? `Question ${i + 1} of ${count}` : `第 ${i + 1} 题 / 共 ${count} 题`);
    });
    for (let score = 0; score <= count; score++) {
      clips.push(lang === 'en' ? `Finished! You got ${score} of ${count} right.` : `完成！你答对了 ${score} / ${count} 题。`);
    }
    return clips.map(clip => [clip, lang]);
  }

  Lab.ready(() => {
    setupQuiz();
    const textbook = document.querySelector('.lab-footer > p');
    const languageButtons = all('.lab-lang button');
    const themeButton = $('.lab-theme');
    const voiceButton = $('.lab-voice');
    const textbookLabel = pair('Textbook unit · Grade 8 Chinese, Book 1, Unit 4 · Writing with cohesion',
      '教材对应 · 统编语文八年级上册第四单元写作《语言要连贯》');
    const darkPreference = matchMedia('(prefers-color-scheme: dark)');
    const updateTheme = () => {
      const theme = document.documentElement.dataset.theme;
      themeButton.setAttribute('aria-pressed', String(theme ? theme === 'dark' : darkPreference.matches));
    };
    window.addEventListener('labtheme', updateTheme);
    darkPreference.addEventListener('change', updateTheme);
    updateTheme();
    Lab.onLang(() => {
      stopProof();
      renderDraft();
      renderTrim();
      renderPhoto();
      renderMotion();
      photo.alt = text(photoAlt);
      languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      themeButton.setAttribute('aria-label', text(pair('Dark mode', '深色模式')));
      themeButton.title = themeButton.getAttribute('aria-label');
      voiceButton.setAttribute('aria-label', text(pair('Read-aloud voice', '朗读声音')));
      if (textbook) textbook.textContent = text(textbookLabel);
    });
    function lessonClips(lang) {
      return [...staticClips(lang), ...authoredClips(lang), ...quizUiClips(lang), [textbookLabel[lang], lang]];
    }
    Lab.readAll(() => [...lessonClips(Lab.lang), ...Lab.blockTexts($('.cohesion'))]);
    if (Lab.collectAll) {
      const clips = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
      Lab.registerPool(() => ['en', 'zh'].flatMap(lang => [
        ...lessonClips(lang), ...clips.map(clip => [clip[lang], lang])
      ]));
    }
  });
})();
