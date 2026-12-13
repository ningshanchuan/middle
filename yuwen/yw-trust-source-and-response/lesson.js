(() => {
  'use strict';
  const B = (en, zh) => ({ en, zh });
  const $ = id => document.getElementById(id);
  const tr = Lab.L;
  const languages = ['en', 'zh'];
  const reading = { style: 'wenyan', work: '论语' };
  const pronunciation = { 论语: 'Lúnyǔ', 为政: 'Wéizhèng', 颜渊: 'Yán Yuān', 子贡: 'Zǐgòng', 子曰: 'zǐ yuē' };

  const passages = {
    wei: {
      title: B('Analects · Wei Zheng 2.22', '《论语·为政》2.22'),
      credit: B('Confucius · Analects, Wei Zheng 2.22', '孔子 · 《论语·为政》2.22'),
      speaker: B('Speaker: Confucius', '说话人：孔子'),
      link: 'https://zh.wikisource.org/zh-hans/論語/為政第二#二之二二',
      text: '子曰：“人而无信，不知其可也。”',
      strips: ['人而无信，', '不知其可也。'],
      meaning: B('Confucius says it is hard to see how someone can get by if others cannot rely on them.', '孔子说，一个人如果不讲信用，很难想象他怎样立身处世。'),
      explanation: B('It is hard to get by when others cannot rely on you.', '一个人不讲信用，就很难立身处世。'),
      reply: B('I checked the Analects, Wei Zheng 2.22. “The Master said” introduces Confucius’s words.', '我核对了《论语·为政》2.22。“子曰”后面是孔子的话。'),
      example: B('I promised to return a ruler on Wednesday. I returned it that day, so my friend could count on me.', '我答应星期三还尺子，就在当天还了。朋友知道我会守约。')
    },
    yan: {
      title: B('Analects · Yan Yuan 12.7', '《论语·颜渊》12.7'),
      credit: B('Confucius · Analects, Yan Yuan 12.7', '孔子 · 《论语·颜渊》12.7'),
      speaker: B('Speaker of the last line: Confucius, answering Zigong', '末句说话人：孔子。他在回答子贡。'),
      link: 'https://zh.wikisource.org/zh-hans/論語/顏淵第十二#十二之七',
      text: '子贡问“政”。子曰：“足食，足兵，民信之矣。”\n子贡曰：“必不得已而去，于斯三者何先？”曰：“去兵。”\n子贡曰：“必不得已而去，于斯二者何先？”曰：“去食。自古皆有死，民无信不立。”',
      strips: ['民无信', '不立。'],
      meaning: B('Zigong asks about governing. In his last reply, Confucius says a government needs the people’s trust.', '子贡问怎样治理国家。孔子最后回答说，治理离不开百姓的信任。'),
      explanation: B('A government depends on the people’s trust.', '治理离不开百姓的信任。'),
      reply: B('I checked the Analects, Yan Yuan 12.7. The line about the people’s trust is in Confucius’s final reply to Zigong.', '我核对了《论语·颜渊》12.7。说到百姓信任的那一句，在孔子给子贡的最后一段回答里。'),
      example: B('A community garden posts changes to its hours before visitors set out. Neighbors can plan their visits because the notice stays accurate.', '社区花园在访客出门前公布开放时间的变动。公告准确，附近的居民就能按公告安排时间。')
    }
  };

  const copy = {
    title: B('Checking and Explaining a Quotation About Trust', '诚信引语的核实与说明'),
    draft: B('Draft quotation', '草稿引语'), heading: B('Poster heading', '海报标题'),
    draftCredit: B('Draft credit · Confucius, Analects, Yan Yuan', '草稿出处 · 孔子，《论语·颜渊》'),
    draftNote: B('The draft uses 人 (“a person”) and gives Yan Yuan as the source.', '草稿用的是“人”，标的出处是《颜渊》。'),
    checkedNote: B('Yan Yuan uses 民 (“the people”). The poster keeps the familiar saying as its heading.', '《颜渊》原句用的是“民”。海报保留“人无信不立”作标题。'),
    pauseDemo: B('Pause demo', '暂停演示'),
    resumeDemo: B('Resume demo', '继续演示'),
    replayDemo: B('Replay demo', '重播演示'),
    passageGroup: B('Analects passages', '《论语》选段'),
    bracketGroup: B('Place the closing quotation mark', '移动右引号'),
    promptGroup: B('Listener prompts', '听众提问'),
    useCredit: B('Use chapter from source', '采用原文的篇名'),
    restoreCredit: B('Show draft credit', '恢复草稿出处'),
    wrongCredit: B('Draft credit still on the poster.', '海报上仍是草稿的出处。'),
    fixedCredit: B('The poster now shows the checked chapter.', '海报已标明核对后的篇名。'),
    wrongCreditReason: B('The draft credit points to the other passage.', '草稿的出处指向另一处选段。'),
    fixedCreditReason: B('The credit points to this passage.', '出处指向这段原文。'),
    moveExplanation: B('Move explanation outside', '把解释移到引号外'),
    undoExplanation: B('Move explanation back inside', '把解释移回引号内'),
    mixed: B('The explanation is still inside the quotation.', '解释还在引号内。'),
    loose: B('The explanation is off the poster.', '解释还没有写到海报上。'),
    placed: B('The explanation has its own line.', '解释另起一行。'),
    waiting: B('Space for a paraphrase', '这里可写解释'),
    short: B('The closing mark cuts this excerpt short.', '右引号截断了所选节句。'),
    exact: B('The quote matches the selected excerpt.', '引出的文字与所选节句一致。'),
    allSource: B('Both source strips are inside the quotation.', '两张原文纸条都在引号内。'),
    where: B('“Which chapter has those exact words? Who says them?”', '“这句话在哪一篇？是谁说的？”'),
    use: B('“Can you give me an example that fits the line?”', '“能举一个贴合这句话的例子吗？”'),
    cueWhere: B('Say the book and chapter. Point to the words that show who is speaking.', '说出书名和篇名。再指出你是从原文哪里看出说话人的。'),
    cueUse: B('Describe one thing someone did. Explain how it shows the kind of trust in the passage.', '说一件具体的事，说明它怎样体现原文所说的“信”。'),
    showReply: B('Show model reply', '展开示例回答'), hideReply: B('Hide model reply', '收起示例回答'),
    zoom: B('Zoom in on the printed columns', '放大看字行'), unzoom: B('Show the whole photograph', '查看全图'),
    photoAlt: B('A thread-bound Ming edition lies open to vertical columns of Chinese text.', '明刊线装书打开，纸页上印着竖排文字。'),
    audioUnavailable: B('Audio is unavailable here. You can read the text above.', '暂时无法播放朗读。可以阅读上面的文字。'),
    count: B('{n} of 2 source strips inside', '引号内有 {n} 张原文纸条，共 2 张'),
    markAfter: B('Close after {words}', '把右引号移到“{words}”后')
  };

  const quiz = [
    {
      q: B('Which words can you quote from Wei Zheng 2.22?', '哪一句可以作为《为政》2.22 的原文引语？'),
      options: [
        B('人无信不立 (A person needs to be trustworthy.)', '人无信不立'),
        B('人而无信，不知其可也。 (How can someone get by if others cannot rely on them?)', '人而无信，不知其可也。'),
        B('民无信不立。 (A government depends on the people’s trust.)', '民无信不立。')
      ],
      answer: 1,
      explain: B('Wei Zheng begins this sentence with 人而无信. Yan Yuan contains 民无信不立.', '《为政》这一句以“人而无信”开头。“民无信不立”出自《颜渊》。')
    },
    {
      q: B('Who says 民无信不立 in Yan Yuan 12.7?', '《颜渊》12.7 中，“民无信不立”是谁说的？'),
      options: [B('Zigong', '子贡'), B('The narrator', '叙述者'), B('Confucius', '孔子')],
      answer: 2,
      explain: B('Zigong asks about governing. Confucius gives the final reply.', '子贡提问，孔子回答。末句出自孔子的回答。')
    },
    {
      q: B('What should you do with a sentence that explains the quotation in your own words?', '用自己的话解释引语时，这句解释应该怎样写？'),
      options: [B('Put it on its own line outside the quotation.', '把解释写在引号外，另起一行。'), B('Add it before the closing quotation mark.', '把解释加在右引号前。'), B('Credit the explanation as Confucius’s exact words.', '把解释也标为孔子的原话。')],
      answer: 0,
      explain: B('Quotation marks set off the source’s own words. Keep the paraphrase separate and give the source credit.', '引号标明原文的范围。解释应单独写，也要注明依据。')
    },
    {
      q: B('Which source credit helps a reader locate 民无信不立?', '哪条出处最方便读者找到“民无信不立”？'),
      options: [B('Confucius · Analects, Wei Zheng 2.22', '孔子 · 《论语·为政》2.22'), B('Confucius · Analects, Yan Yuan 12.7', '孔子 · 《论语·颜渊》12.7'), B('A saying about trust', '一句有关诚信的话')],
      answer: 1,
      explain: B('Yan Yuan is Book 12. The seventh passage gives the conversation where this line appears.', '《颜渊》是第十二篇。这句话在第七章的对话中。')
    },
    {
      q: B('Which example best shows a person keeping a promise?', '哪件事最能说明一个人遵守了约定？'),
      options: [B('Lina rewrites the title in larger letters.', '小琳把标题写得更大。'), B('Lina packs a ruler before lunch.', '小琳午饭前把尺子收进书包。'), B('Lina returns a borrowed ruler on the agreed day.', '小琳在约定的日子归还借来的尺子。')],
      answer: 2,
      explain: B('The agreed date gives us something specific to check. Lina did what she said she would do.', '有了约定的日期，就能核对。小琳按约定归还了尺子。')
    },
    {
      q: B('A listener asks whether 人无信不立 is an exact quote from Yan Yuan. Which reply helps?', '听众问“人无信不立”是不是《颜渊》的原话。哪句回答能帮助他核对？'),
      options: [B('The exact line in Yan Yuan 12.7 starts with 民. I’ll label 人无信不立 as the heading.', '《颜渊》12.7 的原话用“民”开头。我会把“人无信不立”标成标题。'), B('The saying sounds familiar, so I’ll keep the quotation marks.', '这句话听着耳熟，我就保留引号。'), B('The heading sounds like a line about trust. That is enough to name the book.', '标题说的是诚信，这就足够判断是哪本书了。')],
      answer: 0,
      explain: B('Point out the exact character and chapter. Then correct the heading or credit the listener can see.', '指出原文用字和篇名，再改正海报上看得见的标题或出处。')
    },
    {
      q: B('What can the photograph of Xue Er help you check?', '《学而》所在书页的照片可以帮助核对什么？'),
      options: [B('The exact wording of Yan Yuan 12.7', '《颜渊》12.7 的原文'), B('How the edition prints text and commentary', '这部刊本怎样排印原文和注释'), B('What Confucius’s voice sounded like', '孔子说话的声音')],
      answer: 1,
      explain: B('The photograph shows two sizes of printed characters. The other passages must be checked on their own pages.', '照片能看到大小两种字。核对另两处引语，要读它们所在的篇章。')
    }
  ];

  const alternate = { wei: 'yan', yan: 'wei' };
  const initialDraft = () => ({ end: 3, explained: false, credited: false });
  const drafts = {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 'wei';
  let checked = reduced.matches;
  let demo = reduced.matches ? 'stopped' : 'playing';
  let openingVisible = !('IntersectionObserver' in window);
  let demoTimer;
  let proofAnimation;
  let prompt = 'where';
  let modelOpen = true;
  let zoomed = false;
  let drag = null;
  let audioRequest = 0;
  let quizRun;

  const slider = $('boundary');
  const strips = [...document.querySelectorAll('.strip')];
  const status = $('desk-feedback');
  const setText = (id, phrase) => {
    const el = $(id), value = tr(phrase);
    if (el.textContent !== value) el.textContent = value;
  };
  const pressed = (id, on) => $(id).setAttribute('aria-pressed', String(on));

  function annotateSource(id, phrase) {
    const seen = new Set();
    const pieces = tr(phrase).split(/(论语|为政|颜渊|子贡|子曰)/u);
    $(id).replaceChildren(...pieces.map(piece => {
      if (!pronunciation[piece] || seen.has(piece)) return document.createTextNode(piece);
      seen.add(piece);
      const ruby = document.createElement('ruby');
      ruby.className = 'trust-ruby';
      const rt = document.createElement('rt');
      rt.textContent = pronunciation[piece];
      ruby.append(piece, rt);
      return ruby;
    }));
  }

  function renderPageIdentity() {
    if (Lab.topic) return;
    document.title = tr(copy.title) + ' · ' + tr(Lab.UI.home);
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!crumb) return;
    let title = crumb.querySelector('.t');
    if (!title) {
      title = document.createElement('span');
      title.className = 't';
      title.setAttribute('aria-current', 'page');
      crumb.append(title);
    }
    title.textContent = '/ ' + tr(copy.title);
  }

  function renderOpening(animate = false) {
    const paper = $('hero-paper');
    paper.dataset.checked = String(checked);
    pressed('show-draft', !checked);
    pressed('show-checked', checked);
    setText('hero-heading-kind', checked ? copy.heading : copy.draft);
    $('hero-open').setAttribute('aria-hidden', String(checked));
    $('hero-close').setAttribute('aria-hidden', String(checked));
    $('hero-added').inert = !checked;
    $('hero-added').setAttribute('aria-hidden', String(!checked));
    setText('hero-credit', checked ? passages.yan.credit : copy.draftCredit);
    setText('hero-note', checked ? copy.checkedNote : copy.draftNote);
    $('play-proof').hidden = reduced.matches;
    setText('play-proof', demo === 'playing' ? copy.pauseDemo : demo === 'paused' ? copy.resumeDemo : copy.replayDemo);
    if (animate && !reduced.matches) {
      proofAnimation?.cancel();
      const mark = checked ? $('hero-added').querySelector('mark') : $('hero-person');
      proofAnimation = mark.animate?.(
        [{ transform: 'translateY(-7px)', opacity: .5 }, { transform: 'none', opacity: 1 }],
        { duration: 380, easing: 'cubic-bezier(.2,.8,.35,1)' }
      );
    }
  }

  function scheduleDemo() {
    clearTimeout(demoTimer);
    if (demo !== 'playing' || !openingVisible || document.hidden || reduced.matches) return;
    demoTimer = setTimeout(() => {
      checked = true;
      demo = 'stopped';
      renderOpening(true);
    }, 2450);
  }

  function showPoster(isChecked) {
    const changed = checked !== isChecked;
    checked = isChecked;
    demo = 'stopped';
    scheduleDemo();
    renderOpening(changed);
  }

  function restartDemo() {
    checked = reduced.matches;
    demo = reduced.matches ? 'stopped' : 'playing';
    renderOpening(true);
    scheduleDemo();
  }

  function renderSource() {
    const passage = passages[active];
    pressed('select-wei', active === 'wei');
    pressed('select-yan', active === 'yan');
    annotateSource('source-title', passage.title);
    annotateSource('source-speaker', passage.speaker);
    annotateSource('source-text', passage.text);
    setText('source-meaning', passage.meaning);
    $('source-link').href = passage.link;
  }

  function renderDesk(announce = true) {
    const passage = passages[active];
    const draft = drafts[active];
    const end = drag?.preview ?? draft.end;
    const mixed = end === 3;
    const separated = !mixed && draft.explained;
    const label = draft.credited ? passage.credit : passages[alternate[active]].credit;
    const pieces = [...passage.strips, tr(passage.explanation)];
    const count = Lab.fmt(copy.count, { n: Math.min(2, end) });

    strips.forEach((button, index) => {
      const selected = index + 1 === end;
      const word = button.querySelector('.strip-word');
      if (word.dataset.lastText !== pieces[index]) {
        word.dataset.lastText = pieces[index];
        word.textContent = pieces[index];
      }
      button.classList.toggle('is-inside', index < end);
      pressed(button.id, selected);
      button.setAttribute('aria-label', Lab.fmt(copy.markAfter, { words: pieces[index] }));
    });
    slider.value = end;
    const detail = Lab.fmt(copy.markAfter, { words: pieces[end - 1] });
    slider.setAttribute('aria-valuetext', detail);
    setText('boundary-detail', detail);
    setText('proof-state', count);
    const original = '“' + passage.strips.slice(0, end).join('') + (mixed ? '' : '”');
    const explanation = mixed ? (Lab.lang === 'en' ? ' ' : '') + tr(passage.explanation) + '”' : '';
    setText('proof-original', original);
    setText('proof-mixed', explanation);
    setText('proof-meaning', separated ? passage.explanation : mixed ? copy.mixed : copy.waiting);
    setText('proof-credit', label);
    setText('edit-credit', draft.credited ? copy.restoreCredit : copy.useCredit);
    setText('place-meaning', separated ? copy.undoExplanation : copy.moveExplanation);
    const boundaryNote = end === 1 ? copy.short : mixed ? copy.allSource : copy.exact;
    status.setAttribute('aria-live', announce ? 'polite' : 'off');
    setText('boundary-note', boundaryNote);
    setText('explanation-note', mixed ? copy.mixed : separated ? copy.placed : copy.loose);
    setText('credit-note', draft.credited ? copy.fixedCreditReason : copy.wrongCreditReason);
    if (!drag) {
      setText('response-original', original);
      setText('response-mixed', explanation);
      setText('response-current-credit', label);
      setText('response-wording', mixed ? copy.mixed : boundaryNote);
      setText('response-credit', draft.credited ? copy.fixedCredit : copy.wrongCredit);
    }
  }

  function renderResponse() {
    const passage = passages[active];
    const asksSource = prompt === 'where';
    pressed('ask-source', asksSource);
    pressed('ask-meaning', !asksSource);
    setText('listener-line', asksSource ? copy.where : copy.use);
    setText('response-cue', asksSource ? copy.cueWhere : copy.cueUse);
    setText('reply-text', asksSource ? passage.reply : passage.example);
    setText('reveal-reply', modelOpen ? copy.hideReply : copy.showReply);
    $('reveal-reply').setAttribute('aria-expanded', String(modelOpen));
    $('model-reply').hidden = !modelOpen;
  }

  function renderPhoto() {
    pressed('zoom-photo', zoomed);
    setText('zoom-photo', zoomed ? copy.unzoom : copy.zoom);
    $('photo-window').classList.toggle('is-zoomed', zoomed);
    $('analects-photo').alt = tr(copy.photoAlt);
  }

  function setEnd(end) {
    const draft = drafts[active];
    draft.end = end;
    if (end === 3) draft.explained = false;
    renderDesk();
  }

  function selectPassage(id) {
    if (active === id) return;
    cancelDrag();
    stopAudio();
    active = id;
    renderSource();
    renderDesk();
    renderResponse();
  }

  function choosePrompt(id) {
    stopAudio();
    prompt = id;
    modelOpen = true;
    renderResponse();
  }

  function cancelDrag() {
    if (!drag) return;
    const pointer = drag.pointer;
    drag = null;
    if (slider.hasPointerCapture(pointer)) slider.releasePointerCapture(pointer);
    renderDesk(false);
  }

  function previewPointer(event) {
    const { left, width } = slider.getBoundingClientRect();
    const progress = (event.clientX - left - 11) / Math.max(1, width - 22);
    const end = Math.max(1, Math.min(3, 1 + Math.round(2 * progress)));
    if (drag.preview !== end) {
      drag.preview = end;
      renderDesk(false);
    }
  }

  function stopAudio() {
    audioRequest++;
    Lab.stopSpeech();
    $('source-audio-status').hidden = true;
    $('reply-audio-status').hidden = true;
  }

  function readText(id, raw, lang) {
    stopAudio();
    const request = audioRequest;
    const notice = $(id);
    const unavailable = () => {
      if (request === audioRequest) {
        setText(id, copy.audioUnavailable);
        notice.hidden = false;
      }
    };
    Lab.unhalt();
    Lab.speak(raw, { lang, onend: ok => {
      if (!ok) queueMicrotask(() => { if (!Lab.speechHalted()) unavailable(); });
    } });
    if (!window.speechSynthesis) {
      setTimeout(() => {
        if (!Lab.recordingUrl(raw, lang)) unavailable();
      }, 2200);
    }
  }

  function reset() {
    drafts.wei = initialDraft();
    drafts.yan = initialDraft();
  }

  $('show-draft').onclick = () => showPoster(false);
  $('show-checked').onclick = () => showPoster(true);
  $('play-proof').onclick = () => {
    if (demo === 'stopped') return restartDemo();
    demo = demo === 'playing' ? 'paused' : 'playing';
    renderOpening();
    scheduleDemo();
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      openingVisible = entry.isIntersecting;
      scheduleDemo();
    }, { threshold: .5 });
    observer.observe($('hero-paper'));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelDrag();
    scheduleDemo();
  });
  reduced.addEventListener('change', () => {
    proofAnimation?.cancel();
    if (reduced.matches && demo !== 'stopped') showPoster(true);
    else renderOpening();
  });
  $('select-wei').onclick = () => selectPassage('wei');
  $('select-yan').onclick = () => selectPassage('yan');
  $('read-source').onclick = () => readText('source-audio-status', passages[active].text, 'zh');
  strips.forEach(button => {
    button.onclick = () => { cancelDrag(); setEnd(Number(button.dataset.end)); };
  });

  slider.addEventListener('pointerdown', event => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    slider.focus({ preventScroll: true });
    drag = { pointer: event.pointerId, preview: drafts[active].end };
    slider.setPointerCapture(event.pointerId);
    previewPointer(event);
  });
  slider.addEventListener('input', () => {
    if (!drag) setEnd(Number(slider.value));
  });
  slider.addEventListener('pointermove', event => {
    if (drag?.pointer === event.pointerId) previewPointer(event);
  });
  slider.addEventListener('pointerup', event => {
    if (drag?.pointer !== event.pointerId) return;
    previewPointer(event);
    const end = drag.preview;
    drag = null;
    setEnd(end);
  });
  ['pointercancel', 'lostpointercapture'].forEach(type => slider.addEventListener(type, event => {
    if (drag?.pointer === event.pointerId) cancelDrag();
  }));
  slider.addEventListener('blur', cancelDrag);
  window.addEventListener('blur', cancelDrag);
  slider.addEventListener('keydown', event => {
    if (!drag || event.key === 'Tab') return;
    if (event.key === 'Escape') cancelDrag();
    event.preventDefault();
  });

  $('place-meaning').onclick = () => {
    cancelDrag();
    const draft = drafts[active];
    if (draft.explained) setEnd(3);
    else {
      draft.explained = true;
      setEnd(Math.min(2, draft.end));
    }
  };
  $('edit-credit').onclick = () => {
    cancelDrag();
    const draft = drafts[active];
    draft.credited = !draft.credited;
    renderDesk();
  };
  $('reset-draft').onclick = () => {
    cancelDrag();
    drafts[active] = initialDraft();
    renderDesk();
  };
  $('ask-source').onclick = () => choosePrompt('where');
  $('ask-meaning').onclick = () => choosePrompt('use');
  $('reveal-reply').onclick = () => {
    if (modelOpen) stopAudio();
    modelOpen = !modelOpen;
    renderResponse();
  };
  $('read-reply').onclick = () => readText('reply-audio-status', $('reply-text').textContent, Lab.lang);
  $('amend-credit').onclick = () => {
    cancelDrag();
    drafts[active].credited = true;
    renderDesk();
  };
  $('replay').onclick = () => {
    stopAudio();
    cancelDrag();
    reset();
    active = 'wei';
    prompt = 'where';
    modelOpen = true;
    zoomed = false;
    restartDemo();
    renderSource();
    renderDesk(false);
    renderResponse();
    renderPhoto();
    quizRun?.restart();
    $('show-draft').focus({ preventScroll: true });
    $('opening').scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
  };
  $('zoom-photo').onclick = () => { zoomed = !zoomed; renderPhoto(); };
  const photo = $('analects-photo');
  function showMissingPhoto() {
    $('photo-window').classList.add('is-unavailable');
    $('zoom-photo').hidden = true;
    $('photo-unavailable').hidden = false;
  }
  photo.addEventListener('error', showMissingPhoto);
  if (photo.complete && !photo.naturalWidth) showMissingPhoto();

  const records = [];
  const add = phrase => languages.forEach(lang => records.push([phrase[lang], lang]));
  document.querySelectorAll('#trust-lesson [data-zh]').forEach(el => {
    add(B(el.textContent.trim(), el.dataset.zh));
  });
  document.querySelectorAll('#trust-lesson [data-nav]').forEach(el => add(B(el.dataset.nav, el.dataset.navZh)));
  Object.values(copy).filter(phrase => !phrase.en.includes('{')).forEach(add);
  Object.values(passages).forEach(passage => {
    [passage.title, passage.credit, passage.speaker, passage.meaning, passage.explanation, passage.reply, passage.example].forEach(add);
    records.push([passage.text.replace(/\s+/g, ' '), 'zh', reading]);
    passage.strips.forEach(strip => records.push([strip, 'zh', reading]));
  });
  records.push(['“人无信不立”', 'zh'], ['人无信不立', 'zh'], ['“民无信不立。”', 'zh', reading]);
  // The assembled poster wording and position readouts are live, while the fixed explanations are recorded.
  Lab.readAll(() => records);
  const quizTexts = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
  quizTexts.push(Lab.UI.right, Lab.UI.nextQ, Lab.UI.again);
  for (let score = 0; score <= quiz.length; score++) {
    quizTexts.push(B(
      Lab.UI.done.en.replace('{s}', score).replace('{t}', quiz.length),
      Lab.UI.done.zh.replace('{s}', score).replace('{t}', quiz.length)
    ));
  }
  quiz.forEach(item => {
    const answer = item.options[item.answer];
    quizTexts.push(B(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh));
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(quizTexts.flatMap(phrase => languages.map(lang => [phrase[lang], lang])));
  }

  reset();
  Lab.ready(() => {
    const host = $('trust-quiz');
    quizRun = Lab.quiz(host, quiz, { count: quiz.length });
    host.querySelector('.qtext').id = 'trust-quiz-question';
    host.querySelector('.opts').setAttribute('role', 'group');
    host.querySelector('.opts').setAttribute('aria-labelledby', 'trust-quiz-question');
    host.querySelector('.feedback').setAttribute('role', 'status');
    host.querySelector('.explain').id = 'trust-quiz-explanation';
    host.querySelector('.qnext').setAttribute('aria-describedby', 'trust-quiz-explanation');
    host.addEventListener('click', event => {
      if (event.target.closest('button.opt')) host.querySelector('.qnext').focus();
      else if (event.target.closest('.qnext')) {
        (host.querySelector('button.opt') || host.querySelector('.qtext')).focus();
      }
    });
    const question = host.querySelector('.qtext');
    question.tabIndex = -1;
    const readScore = () => question.querySelector(':scope > span[data-noread]')?.removeAttribute('data-noread');
    host.addEventListener('click', readScore);
    Lab.onLang(readScore);
    scheduleDemo();
  });
  Lab.onLang(() => {
    stopAudio();
    cancelDrag();
    renderPageIdentity();
    $('passages').setAttribute('aria-label', tr(copy.passageGroup));
    $('quote-strips').setAttribute('aria-label', tr(copy.bracketGroup));
    $('listener-prompts').setAttribute('aria-label', tr(copy.promptGroup));
    renderOpening();
    renderSource();
    renderDesk(false);
    renderResponse();
    renderPhoto();
  });
})();
