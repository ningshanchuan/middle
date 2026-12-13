(() => {
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const b = (en, zh) => ({ en, zh });
  const poems = [
    {
      title: b('Rain at Night, Sent North', '夜雨寄北'),
      author: b('Li Shangyin · Tang dynasty', '李商隐 · 唐'),
      source: 'https://edu.cnr.cn/eduzt/ywkwsfsd/jdld/qnjsc/20181214/t20181214_524450333.html',
      lines: [
        ['君问归期未有期，', 'jūn wèn guī qī wèi yǒu qī',
          '你问我何时回来，我还说不准。',
          'You ask when I’ll return. I have no date yet.',
          b('君 is a respectful “you.” 归期 means the date of return.', '君，是对对方的敬称。归期，回来的日期。')],
        ['巴山夜雨涨秋池。', 'bā shān yè yǔ zhǎng qiū chí',
          '巴山下着夜雨，秋池里的水涨了起来。',
          'Night rain in Bashan swells the autumn pool.',
          b('Bashan means the Daba Mountains; here it stands for the Ba–Shu (Sichuan) region. 涨 (zhǎng) means “to rise.”', '巴山，指大巴山，这里泛指巴蜀一带。涨（zhǎng），水位升高。')],
        ['何当共剪西窗烛，', 'hé dāng gòng jiǎn xī chuāng zhú',
          '何时才能和你一起在西窗下剪烛芯，',
          'When will we trim the candlewick together by the west window,',
          b('何当 asks “when will we?” 共 means “together.” Trimming the wick keeps the candle burning.', '何当，什么时候才能。共，一起。剪烛是剪去烧焦的烛芯。')],
        ['却话巴山夜雨时。', 'què huà bā shān yè yǔ shí',
          '回过头来，说起今夜巴山下雨的情景？',
          'and talk about this rainy night in Bashan?',
          b('却话 means to turn back and talk about it. “This” connects the memory to tonight.', '却话，回过头来说起。英文 this 提醒我们，说的是今晚。')],
      ],
    },
    {
      title: b('Waiting for a Guest', '约客'),
      author: b('Zhao Shixiu · Southern Song dynasty', '赵师秀 · 南宋'),
      source: 'https://edu.cnr.cn/eduzt/ywkwsfsd/jdld/qnjxc/20181214/t20181214_524450344.html',
      lines: [
        ['黄梅时节家家雨，', 'huáng méi shí jié jiā jiā yǔ',
          '梅子黄熟的时节，家家都笼在雨里。',
          'In the plum-rain season, rain falls on every home.',
          b('黄梅时节 is the rainy season when plums ripen in the lower Yangtze region.', '黄梅时节，江南初夏梅子黄熟的雨季。')],
        ['青草池塘处处蛙。', 'qīng cǎo chí táng chù chù wā',
          '青草环绕的池塘边，到处是蛙声。',
          'By grassy ponds, frogs call everywhere.',
          b('处处 means “everywhere.” “Call” makes the implied sound clear in English.', '处处，到处。英语加上 call（鸣叫），把隐含的蛙声写出来。')],
        ['有约不来过夜半，', 'yǒu yuē bù lái guò yè bàn',
          '约好的客人还没来，已过了夜半。',
          'We agreed to meet. It’s past midnight, and my guest still hasn’t come.',
          b('过 means “past.” “Still hasn’t come” leaves the later outcome open.', '过，已经超过。“还没来”说的是到这时的情况。')],
        ['闲敲棋子落灯花。', 'xián qiāo qí zǐ luò dēng huā',
          '我随手轻敲棋子，灯芯上的小灰花掉了下来。',
          'I idly tap a game piece. A speck of wick ash falls.',
          b('闲敲 is a casual tap. 灯花 is a tiny crust on the burnt wick.', '闲敲，随手敲打。灯花，是灯芯烧焦后结成的小灰花。')],
      ],
    },
  ].map(poem => ({ ...poem, fullText: poem.lines.map(([line]) => line).join('') }));
  const listenWords = {
    whole: b('Hear the poem in Chinese', '听全诗'),
    official: b('Hear Yu Fang · CNR ↗', '听于芳朗读 · 央广网 ↗'),
  };
  const speechUnavailable = b('Reading is unavailable on this device. Follow the printed lines or try the CNR recording.', '本机暂时无法朗读。可以看原文，或打开央广网录音。');
  const draftSpeechFailure = b('This device could not read your caption. You can still read it aloud yourself.', '本机暂时无法朗读这句说明。你可以自己读出声。');
  const readingNow = b('Reading the poem in Chinese', '正在朗读全诗');

  function escape(text) {
    return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  }
  function localized(tag, words, attributes = '') {
    return `<${tag} ${attributes} data-zh="${escape(words.zh)}">${escape(words.en)}</${tag}>`;
  }
  function verse(text, pinyin) {
    const readings = pinyin.split(' ');
    return [...text].map((character, i) => {
      if (!readings[i]) return `<span>${character}</span>`;
      const pause = (i === 1 || i === 3) ? ' class="mark-pause"' : '';
      return `<span${pause}><ruby>${character}<rt>${readings[i]}</rt></ruby></span>`;
    }).join('');
  }
  $('poem-folios').innerHTML = poems.map((poem, index) => `
    <article class="poem-folio card" id="poem-card-${index}">
      ${localized('h3', poem.title)}
      ${localized('p', poem.author, 'class="byline"')}
      <ol class="poem-lines" id="poem-${index}">
        ${poem.lines.map(([text, pinyin, modern, en, gloss]) => `
          <li>
            <p class="verse" lang="zh" data-nopy>${verse(text, pinyin)}</p>
            <p class="verse-translation" lang="zh">${modern}</p>
            <p class="verse-other" lang="en">${en}</p>
            ${localized('p', gloss, 'class="gloss"')}
          </li>`).join('')}
      </ol>
      <div class="sources">
        ${localized('button', listenWords.whole, `type="button" class="night-button" data-poem="${index}"`)}
        ${localized('a', listenWords.official, `href="${poem.source}" target="_blank" rel="noopener"`)}
      </div>
      <p class="fine-print speech-status" id="speech-${index}" role="status" hidden></p>
    </article>`).join('');

  let voiceRun = 0;
  function clearSpeech() {
    voiceRun++;
    Lab.stopSpeech();
    all('.is-speaking').forEach(line => line.classList.remove('is-speaking'));
    all('.speech-status').forEach(note => { note.hidden = true; });
  }
  all('[data-poem]').forEach(button => button.addEventListener('click', () => {
    clearSpeech();
    const run = voiceRun;
    const index = Number(button.dataset.poem);
    const card = $('poem-card-' + index);
    const status = $('speech-' + index);
    const text = poems[index].fullText;
    status.hidden = false;
    if ((!window.speechSynthesis || !window.SpeechSynthesisUtterance) && !Lab.recordingUrl(text, 'zh')) {
      status.textContent = Lab.L(speechUnavailable);
      return;
    }
    card.classList.add('is-speaking');
    status.textContent = Lab.L(readingNow);
    Lab.speak(text, {
      lang: 'zh',
      rate: .82,
      inner: true,
      onend(ok) {
        if (run !== voiceRun) return;
        card.classList.remove('is-speaking');
        status.hidden = ok;
        if (!ok) status.textContent = Lab.L(speechUnavailable);
      },
    });
  }));
  $('speech-stop').addEventListener('click', clearSpeech);
  document.addEventListener('click', event => {
    if (event.target.closest('.lab-player [data-a="st"]') && document.querySelector('.poem-folio.is-speaking')) {
      clearSpeech();
    }
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.querySelector('.poem-folio.is-speaking')) clearSpeech();
  }, true);
  Lab.onLang(() => {
    clearSpeech();
    if (!$('draft-speech-note').hidden) $('draft-speech-note').textContent = Lab.L(draftSpeechFailure);
  });
  [['poem-pauses', 'with-pauses'], ['poem-pinyin', 'with-pinyin']].forEach(([id, className]) => {
    $(id).addEventListener('click', () => {
      const on = $('poem-folios').classList.toggle(className);
      $(id).setAttribute('aria-pressed', on);
    });
  });
  all('[data-draft]').forEach(button => {
    const draft = $(button.dataset.draft);
    const note = $('draft-speech-note');
    const toggle = () => { button.disabled = !draft.value.trim(); note.hidden = true; };
    draft.addEventListener('input', toggle);
    button.addEventListener('click', () => {
      clearSpeech();
      const fail = () => { note.textContent = Lab.L(draftSpeechFailure); note.hidden = false; };
      note.hidden = true;
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        fail();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(draft.value.trim());
      utterance.lang = 'en-US';
      utterance.rate = Lab.speakRate();
      utterance.onerror = event => { if (!['canceled', 'interrupted'].includes(event.error)) fail(); };
      window.speechSynthesis.speak(utterance);
    });
    toggle();
  });

  const questions = [
    {
      q: b('What does the speaker know about his return date in the first line?', '第一句里，诗人知道自己的归期吗？'),
      options: [b('He still has no date.', '归期还未定。'), b('He will return after midnight.', '过了夜半就回去。'), b('They have chosen a date.', '两人已经定好了日期。')],
      explain: b('未有期 means he has no date to give. The poem begins with uncertainty.', '“未有期”是说还给不出日期。诗从归期未定写起。'),
    },
    {
      q: b('Which words introduce the imagined reunion in “Rain at Night, Sent North”?', '《夜雨寄北》中，哪两个字引出诗人想象的相聚？'),
      options: [b('何当 · when will we', '何当'), b('君问 · you ask', '君问'), b('秋池 · autumn pool', '秋池')],
      explain: b('何当 introduces the hoped-for meeting by the west window.', '“何当”问何时才能相聚，引出西窗下的想象。'),
    },
    {
      q: b('When does the rain mentioned in Li Shangyin’s final line fall?', '李商隐在末句提到的雨，是什么时候下的？'),
      options: [b('During the first rainy night.', '在开头那个雨夜。'), b('During the future reunion.', '在将来相聚的时候。'), b('On the guest’s way to the appointment.', '在客人赴约的路上。')],
      explain: b('The conversation is imagined in the future. Its subject is the rain falling tonight.', '说话的时刻在想象的将来。说起的却是眼前这一场雨。'),
    },
    {
      q: b('What does repeating “Bashan rain at night” do?', '两次写“巴山夜雨”，有什么作用？'),
      options: [b('It lets an image return as a memory.', '让眼前景在回忆中再现。'), b('It gives the number of hours it rained.', '交代雨下了几个小时。'), b('It shows that the guest arrived.', '说明约好的客人到了。')],
      explain: b('At first, the speaker has no return date and describes the rain falling now. At the imagined reunion, they talk about that same rain.', '开头归期还没定，诗人说起眼前的雨。到了想象中的重逢，两人又说起这场雨。'),
    },
    {
      q: b('Which claim does 过夜半 support?', '“过夜半”能支持哪一种说法？'),
      options: [b('The wait has lasted past midnight.', '等待已经过了夜半。'), b('The guest is one hour late.', '客人迟到了一个小时。'), b('The guest will come at one.', '客人凌晨一点会来。')],
      explain: b('过 means “past.” The appointment time and the length of the delay remain unknown.', '“过”是超过。约在何时、等了多久，原诗都没有交代。'),
    },
    {
      q: b('Which reading of the tapped piece stays closest to the poem?', '怎样理解“闲敲棋子”更贴近原诗？'),
      options: [b('The small gesture leaves room for several feelings.', '一个小动作可以让人读出几种心情。'), b('The tap proves the host is furious.', '这一敲说明主人十分生气。'), b('The tap tells us the guest is already playing.', '这一敲说明客人已经在下棋。')],
      explain: b('The poet gives us a gesture and a falling speck. Feelings are ours to infer from details.', '诗人写了轻敲和灯花落下。心情要从这些细节去体会。'),
    },
    {
      q: b('Which caption leaves the guest’s later actions open?', '哪一句译文为客人后来的行动留了空白？'),
      options: [b('Past midnight, my guest still hasn’t come.', '过了夜半，客人还没来。'), b('My guest will be here at one.', '客人凌晨一点就到。'), b('My guest decided never to come.', '客人决定再也不来了。')],
      explain: b('“Still hasn’t come” reports the wait so far. The other captions invent an outcome or decision.', '“还没来”只说到这一刻。另两句添出了结局或客人的决定。'),
    },
    {
      q: b('Which line looks back from the imagined reunion?', '哪一句是在想象的重逢时回望雨夜？'),
      options: [b('Do you remember how the pool rose that night?', '还记得那晚池水怎么涨起来的吗？'), b('The water is rising in the pool now.', '眼下池水正在涨。'), b('Will it rain tomorrow?', '明天会下雨吗？')],
      explain: b('“Remember” and “that night” place the rainy scene before the moment of speaking.', '“还记得”“那晚”说明雨夜发生在说这句话之前。'),
    },
  ].map(question => ({ ...question, answer: 0 }));
  const quiz = $('quiz');
  Lab.quiz(quiz, questions, { count: questions.length });
  const prompt = quiz.querySelector('.qtext');
  const feedback = quiz.querySelector('.feedback');
  const next = quiz.querySelector('.qnext');
  prompt.tabIndex = -1;
  feedback.setAttribute('role', 'status');
  quiz.querySelector('.explain').id = 'quiz-explanation';
  next.setAttribute('aria-describedby', 'quiz-explanation');
  quiz.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (event.target === next) prompt.focus();
    else if (event.target.matches('.opt')) next.focus();
  });

  const both = items => items.flatMap(words => [[words.en, 'en'], [words.zh, 'zh']]);
  // Live clock values and student-written captions use the browser's voice.
  Lab.readAll(() => [
    ...both([
      speechUnavailable, draftSpeechFailure, readingNow,
      ...all('.night-hero [data-zh], main [data-zh]').map(node => b(node.dataset.en ?? node.textContent.trim(), node.dataset.zh)),
      ...all('[data-zh-placeholder]').map(node => b(node.dataset.enPh || node.placeholder, node.dataset.zhPlaceholder)),
    ]),
    ...poems.flatMap(poem => [[poem.fullText, 'zh'], ...poem.lines.flatMap(([text, , modern, en]) => [[text, 'zh'], [modern, 'zh'], [en, 'en']])]),
    ...all('.caption-folio [lang]:not(textarea)').filter(node => !node.querySelector('[lang]')).map(node => [node.textContent, node.lang]),
    ...both([Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]),
    ...(Lab.blockTexts?.(document.querySelector('main')) || []),
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(both([
      ...questions.flatMap(question => [question.q, ...question.options, question.explain, b(
        Lab.UI.wrong.en + question.options[question.answer].en,
        Lab.UI.wrong.zh + question.options[question.answer].zh,
      )]),
    ]));
  }
})();
