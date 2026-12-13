(() => {
  const { $, $$, L } = Lab;
  const esc = text => String(text).replace(/[&<>"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[char]));
  function selectOptions(control, items) {
    control.replaceChildren(...items.map((item, i) => new Option(L(item), i)));
  }

  const fog = [
    o('The fog comes\non little cat feet.', '雾来了，\n踮着小猫的脚。'),
    o('It sits looking\nover harbor and city\non silent haunches\nand then moves on.', '它静静蹲坐，\n俯瞰港口与城市，\n悄然无声，\n然后又走了。')
  ];
  const fogText = lang => fog.map(stanza => stanza[lang]).join('\n\n');
  $('#fogSay').onclick = () => Lab.speak(fogText(Lab.lang));
  Lab.onLang(() => {
    $('#fogVerse').replaceChildren(...fog.map(stanza => {
      const block = document.createElement('p');
      block.textContent = L(stanza);
      return block;
    }));
  });

  const verseBreaks = text => text.replaceAll(' / ', '\n');
  const unmark = text => text.replace(/\[\[(.*?)\]\]/g, '$1');
  const deviceRange = $('#dvRange');
  function showDevice() {
    const index = Number(deviceRange.value) - 1;
    const line = LINES[index];
    const devices = line.a.map(i => L(DEV[i])).join(Lab.lang === 'zh' ? '、' : ' + ');
    $('#dvLine').innerHTML = verseBreaks(esc(line.t)).replace(/\[\[(.*?)\]\]/g, '<mark>$1</mark>');
    $('#dvLine').lang = 'en';
    $('#dvTranslation').textContent = verseBreaks(line.zh);
    $('#dvTranslation').hidden = Lab.lang !== 'zh';
    $('#dvCredit').textContent = L(line.src);
    $('#dvDevice').textContent = devices;
    $('#dvWhy').textContent = L(line.why);
    $('#dvValue').value = (index + 1) + ' / ' + LINES.length;
    deviceRange.setAttribute('aria-valuetext', `${index + 1} / ${LINES.length}. ${devices}`);
  }
  deviceRange.addEventListener('input', showDevice);
  Lab.onLang(showDevice);

  const rhymeSelect = $('#rhSelect'), rhymeStage = $('#rhPoem');
  let rhymeGroup = '';
  const rhymeEnd = line => (line[0] + line[1]).trim().split(/\s+/).at(-1).replace(/[^a-z]/gi, '');
  const groupWords = (poem, group) => poem.lines.filter((_, index) => poem.ans[index] === group).map(rhymeEnd);
  const rhymeAudio = (poem, group) => groupWords(poem, group).join('. ') + '.';
  function highlightRhyme(group) {
    rhymeGroup = group;
    $$('.fl-rhyme-row', rhymeStage).forEach(row => {
      const active = row.dataset.group === group;
      row.classList.toggle('is-playing', active);
      $('button', row).setAttribute('aria-pressed', String(active));
    });
  }
  function showRhyme() {
    const poem = POEMS[Number(rhymeSelect.value)];
    rhymeStage.innerHTML = poem.lines.map((line, i) => {
      // Display the whole end word, including the "under" in "undergrowth."
      const verse = line[0] + line[1];
      const ending = rhymeEnd(line);
      const at = verse.lastIndexOf(ending);
      const group = poem.ans[i];
      const words = groupWords(poem, group).join(', ');
      const label = L(o(`Hear group ${group}: ${words}`, `听 ${group} 组的韵脚：${words}`));
      return `<div class="fl-rhyme-row" data-group="${group}"><div>
        <p class="pline" lang="en">${esc(verse.slice(0, at))}<em>${esc(ending)}</em>${esc(verse.slice(at + ending.length))}</p>
        ${Lab.lang === 'zh' ? `<p class="fl-translation">${esc(line[2])}</p>` : ''}
        </div><button type="button" aria-label="${esc(label)}">${group}</button></div>`;
    }).join('');
    $('#rhMsg').textContent = L(poem.note);
    highlightRhyme(rhymeGroup || poem.ans[0]);
  }
  rhymeStage.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const group = button.closest('.fl-rhyme-row').dataset.group;
    highlightRhyme(group);
    Lab.speak(rhymeAudio(POEMS[Number(rhymeSelect.value)], group), { lang:'en' });
  });
  rhymeSelect.addEventListener('change', () => {
    Lab.stopSpeech();
    rhymeGroup = '';
    showRhyme();
  });
  Lab.onLang(() => {
    const index = rhymeSelect.value || '0';
    selectOptions(rhymeSelect, POEMS.map(poem => poem.n));
    rhymeSelect.value = index;
    showRhyme();
  });

  const meterLines = [
    o('Whose woods these are I think I know.', '我想我知道这是谁的树林。'),
    o('Two roads diverged in a yellow wood.', '黄色的树林里分出两条路。'),
    o('Hope is the thing with feathers.', '“希望”是长着羽毛的东西。')
  ];
  const meterSelect = $('#mtSelect'), beatStage = $('#syl'), playBeat = $('#mtPlay');
  const stresses = METER.map(line => new Set(line.st));
  let audio, beatRun = { timers: [], notes: [] };
  function stopBeat() {
    beatRun.timers.forEach(clearTimeout);
    beatRun.notes.forEach(note => note.stop());
    beatRun = { timers: [], notes: [] };
    $$('.is-playing', beatStage).forEach(button => button.classList.remove('is-playing'));
    playBeat.textContent = L(o('Hear the beat', '听节拍'));
  }
  function showMeter() {
    const i = Number(meterSelect.value);
    const line = METER[i];
    $('#mtLine').textContent = meterLines[i].en;
    $('#mtTr').textContent = meterLines[i].zh;
    $('#mtTr').hidden = Lab.lang !== 'zh';
    $('#mtMsg').textContent = L(line.note);
    beatStage.replaceChildren(...line.syl.map((sound, k) => {
      const button = document.createElement('button');
      button.lang = 'en';
      button.type = 'button';
      button.setAttribute('aria-pressed', String(stresses[i].has(k)));
      button.innerHTML = `<i aria-hidden="true"></i><b>${esc(sound)}</b>`;
      button.onclick = () => {
        stopBeat();
        if (stresses[i].has(k)) stresses[i].delete(k);
        else stresses[i].add(k);
        button.setAttribute('aria-pressed', String(stresses[i].has(k)));
      };
      return button;
    }));
  }
  meterSelect.addEventListener('change', () => {
    stopBeat();
    showMeter();
  });
  $('#mtReset').onclick = () => {
    stopBeat();
    const i = Number(meterSelect.value);
    stresses[i] = new Set(METER[i].st);
    showMeter();
  };
  playBeat.onclick = async () => {
    if (beatRun.timers.length) {
      stopBeat();
      return;
    }
    const run = beatRun;
    const Audio = window.AudioContext || window.webkitAudioContext;
    try {
      if (Audio) {
        audio ||= new Audio();
        await audio.resume();
      }
    } catch {
      audio = null;
    }
    if (beatRun !== run || run.timers.length) return;
    Lab.stopSpeech();
    const i = Number(meterSelect.value);
    const buttons = $$('button', beatStage);
    const start = audio ? audio.currentTime + .04 : 0;
    playBeat.textContent = L(o('Stop the beat', '停止节拍'));
    buttons.forEach((button, k) => {
      const strong = stresses[i].has(k);
      const offset = .34 * k;
      if (audio) {
        const at = start + offset, osc = audio.createOscillator(), gain = audio.createGain();
        osc.frequency.value = strong ? 660 : 440;
        gain.gain.setValueAtTime(.001, at);
        gain.gain.linearRampToValueAtTime(strong ? .27 : .1, at + .02);
        gain.gain.exponentialRampToValueAtTime(.001, at + (strong ? .27 : .14));
        osc.connect(gain).connect(audio.destination);
        run.notes.push(osc);
        osc.start(at);
        osc.stop(at + .29);
      }
      run.timers.push(setTimeout(() => {
        buttons[k - 1]?.classList.remove('is-playing');
        button.classList.add('is-playing');
      }, 40 + offset * 1000));
    });
    run.timers.push(setTimeout(stopBeat, 40 + buttons.length * 340));
  };
  Lab.onLang(() => {
    stopBeat();
    const index = meterSelect.value || '0';
    selectOptions(meterSelect, METER.map(line => line.n));
    meterSelect.value = index;
    showMeter();
  });

  const work = { subject:0, image:0, device:0, tried:new Set() };
  const subjectSelect = $('#wsS'), imageSelect = $('#wsC'), deviceSelect = $('#wsD');
  const actions = [
    o('peeking shyly', '害羞地探出头'),
    o('whistling a lonely tune', '吹着孤独的口哨'),
    o('yawning and refusing to sleep', '打着哈欠，却不肯睡'),
    o('whispering encouragement', '轻声鼓励'),
  ];
  const deviceNotes = [
    o('A simile uses “like” to connect these images.', '明喻用“像”把两种事物联系起来。'),
    o('A metaphor brings the new image directly into the line.', '暗喻把借来的形象直接写进句子。'),
    o('Personification gives the subject a human action or feeling.', '拟人给非人的事物加上人的动作或感情。'),
  ];
  const actionLink = o('The line suggests a feeling through a human action.', '诗句用人的动作表现一种情绪。');
  function compose(subject, image, device, lang) {
    if (device === 2) return subject.p[lang];
    const comparing = device === 0;
    return lang === 'zh'
      ? subject.s.zh + (comparing ? '像' : '是') + image[0].zh + '。'
      : subject.s.en + (comparing ? ' is like ' : ' is ') + image[0].en + '.';
  }
  function showWorkshop() {
    const subject = WS_S[work.subject], image = subject.c[work.image];
    const personifying = work.device === 2;
    const line = compose(subject, image, work.device, Lab.lang);
    subjectSelect.value = work.subject;
    imageSelect.value = work.image;
    deviceSelect.value = work.device;
    imageSelect.disabled = personifying;
    deviceSelect.options[2].disabled = subject.human;
    $('.fl-work-display').dataset.scene = work.subject;
    $('#wsOut').textContent = line;
    $('#wsWhy').textContent = L(deviceNotes[work.device]);
    $('#wsSubject').textContent = L(subject.s);
    $('#wsComparison').textContent = L(personifying ? actions[work.subject] : image[0]);
    $('#wsEffect').textContent = L(personifying ? actionLink : image[1]);
    $('#wsSay').onclick = () => Lab.speak(line);
    $('#wsStar').hidden = work.tried.size !== WS_D.length;
  }
  function fillImages() {
    selectOptions(imageSelect, WS_S[work.subject].c.map(image => image[0]));
  }
  function exploreWorkshop() {
    work.tried.add(work.device);
    showWorkshop();
  }
  subjectSelect.addEventListener('change', () => {
    work.subject = Number(subjectSelect.value);
    work.image = 0;
    if (WS_S[work.subject].human && work.device === 2) work.device = 1;
    fillImages();
    exploreWorkshop();
  });
  imageSelect.addEventListener('change', () => {
    work.image = Number(imageSelect.value);
    exploreWorkshop();
  });
  deviceSelect.addEventListener('change', () => {
    work.device = Number(deviceSelect.value);
    exploreWorkshop();
  });
  Lab.onLang(() => {
    selectOptions(subjectSelect, WS_S.map(subject => subject.s));
    selectOptions(deviceSelect, WS_D);
    fillImages();
    showWorkshop();
  });

  const senses = [
    { name:o('Sight', '视觉'), line:o('Yellow leaves lit up both paths.', '金黄的叶子映亮了两条小路。'), why:o('“Yellow” names the color. “Lit up” suggests the leaves are bright enough to light the paths.', '“金黄”写颜色。“映亮”写树叶亮得像是照亮了小路。') },
    { name:o('Sound', '听觉'), line:o('Dry leaves crackled under my boots.', '干叶在靴底咔嚓作响。'), why:o('“Crackled” lets us hear the leaves give way under each step.', '“咔嚓”让人听见干叶在脚下碎裂。') },
    { name:o('Touch', '触觉'), line:o('Cold air stung my cheeks.', '冷风刮得脸颊发疼。'), why:o('“Stung” gives the cold a sharp, prickling feeling.', '“发疼”写出了冷风刮在脸上的刺痛感。') },
    { name:o('Smell', '嗅觉'), line:o('The wet leaves smelled of damp earth.', '湿叶散发着潮湿的泥土气息。'), why:o('“Damp earth” recalls the smell of the ground after rain.', '“潮湿的泥土”让人想起雨后地面的气味。') },
    { name:o('Taste', '味觉'), line:o('The tart apple made my mouth pucker.', '苹果酸得我抿起了嘴。'), why:o('“Tart” describes the sour bite of a snack on the trail.', '“酸”写的是路上咬一口苹果的味道。') },
  ];
  const senseSelect = $('#senseSelect');
  function showSense() {
    const example = senses[Number(senseSelect.value)];
    $('#senseLine').textContent = L(example.line);
    $('#senseWhy').textContent = L(example.why);
  }
  senseSelect.addEventListener('change', showSense);
  Lab.onLang(() => {
    const index = senseSelect.value || '0';
    selectOptions(senseSelect, senses.map(example => example.name));
    senseSelect.value = index;
    showSense();
  });

  const gallery = $('#gallery');
  const galleryItems = [PHOTOS[3], PHOTOS[4], ...PHOTOS.slice(0, 3), ...PHOTOS.slice(5)];
  LabPhotos.render(gallery, galleryItems, { fold:false });
  function readableCaption(caption) {
    if (!caption) return;
    const unit = Lab.readUnits(caption);
    if (unit) caption.dataset.readPara = JSON.stringify(unit.parts);
  }
  function prepareGallery() {
    $$('.lp-card', gallery).forEach((card, i) => {
      if ($('.fl-media-open', card)) return;
      readableCaption($('.lp-cap b', card));
      $('.lp-credit', card).setAttribute('data-noread', '');
      const item = galleryItems[i];
      if (item.page && !$('.lp-ext', card)) {
        const source = document.createElement('a');
        source.href = item.page;
        source.className = 'lp-ext';
        source.target = '_blank';
        source.rel = 'noopener';
        source.textContent = L(o('Photo source', '图片来源'));
        source.setAttribute('data-noread', '');
        $('.lp-cap', card).append(source);
      }
      const button = document.createElement('button');
      button.className = 'fl-media-open';
      button.type = 'button';
      button.setAttribute('aria-label', L(item));
      button.onclick = event => {
        event.stopPropagation();
        LabPhotos.open(galleryItems, i);
        const view = $('.lp-view');
        if (!view) return;
        $('.x', view)?.focus();
        const observer = new MutationObserver(() => {
          if (view.isConnected) return;
          observer.disconnect();
          if (button.isConnected) button.focus();
        });
        observer.observe(document.body, { childList:true });
      };
      $('.lp-imgwrap', card).append(button);
    });
  }
  const captionObserver = new MutationObserver(() => {
    const view = $('.lp-view');
    if (!view) return;
    $$('small', view).forEach(credit => credit.setAttribute('data-noread', ''));
    readableCaption($('.cap b', view));
  });
  Lab.ready(() => {
    new MutationObserver(prepareGallery).observe(gallery, { childList:true });
    captionObserver.observe(document.body, { childList:true, subtree:true });
    prepareGallery();
  });

  Lab.onLang(() => {
    $('#links').innerHTML = LINKS.map(link => `<a class="linkcard" href="${esc(link.u)}" target="_blank" rel="noopener">
      <b>${esc(L(link.t))}</b><span>${esc(L(link.d))}</span></a>`).join('');
  });

  Lab.quiz($('#quiz'), QUIZ, { count:12 });
  const sorter = $('#sort');
  Lab.sort(sorter, SORT);
  function prepareSort() {
    $$('.pool .chip, .bin', sorter).forEach(control => {
      control.setAttribute('role', 'button');
      control.tabIndex = 0;
      if (control.matches('.chip')) control.setAttribute('aria-pressed', String(control.classList.contains('sel')));
    });
    $$('.bin .chip[role="button"]', sorter).forEach(chip => {
      chip.removeAttribute('role');
      chip.removeAttribute('tabindex');
      chip.removeAttribute('aria-pressed');
    });
  }
  sorter.addEventListener('keydown', event => {
    const control = event.target;
    if (!control.matches('.pool .chip, .bin') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    control.click();
  });
  sorter.addEventListener('click', prepareSort);
  prepareSort();

  // Static blocks use the same text extraction as the site's double-click reader.
  // Register variants as well, including lines that aren't visible in the initial state.
  const readPairs = item => ['en', 'zh'].flatMap(lang => Lab.paragraphClips(item[lang], lang).map(text => [text, lang]));
  Lab.readAll(() => {
    const staticContent = $$('h1, h2, h3, h4, summary, p, dt, dd, figcaption, label, label span, button', document.body)
      .filter(el => (el.hasAttribute('data-zh') || el.hasAttribute('data-zh-html')) && !el.closest('[data-noread]'))
      .flatMap(el => {
        const unit = Lab.readUnits(el);
        if (unit) return unit.parts.map(text => [text, unit.lang]);
        return el.dataset.en && el.dataset.zh ? readPairs(o(el.dataset.en, el.dataset.zh)) : [];
      });
    const lines = LINES.flatMap(line => [
      ...readPairs(o(verseBreaks(unmark(line.t)).replaceAll('\n', ' '), verseBreaks(line.zh).replaceAll('\n', ' '))),
      ...readPairs(line.why),
      ...readPairs(o(line.a.map(i => DEV[i].en).join(' + '), line.a.map(i => DEV[i].zh).join('、')))
    ]);
    const rhymes = POEMS.flatMap(poem => [
      ...readPairs(poem.n),
      ...readPairs(poem.note),
      ...poem.lines.flatMap(line => readPairs(o(line[0] + line[1], line[2]))),
      ...[...new Set(poem.ans)].map(letter => [rhymeAudio(poem, letter), 'en'])
    ]);
    const workshop = WS_S.flatMap(subject => [
      ...readPairs(subject.s),
      ...subject.c.flatMap(image => [
        ...readPairs(image[0]), ...readPairs(image[1]),
        ...[0, 1].flatMap(device => readPairs(o(compose(subject, image, device, 'en'), compose(subject, image, device, 'zh'))))
      ]),
      ...(subject.p ? readPairs(subject.p) : [])
    ]);
    return [
      ...staticContent,
      ...fog.flatMap(stanza => readPairs(o(stanza.en.replaceAll('\n', ' '), stanza.zh.replaceAll('\n', ' ')))),
      [fogText('en'), 'en'], [fogText('zh'), 'zh'],
      ...lines, ...rhymes, ...meterLines.flatMap(readPairs), ...METER.flatMap(line => [...readPairs(line.n), ...readPairs(line.note)]),
      ...workshop, ...actions.flatMap(readPairs), ...deviceNotes.flatMap(readPairs), ...readPairs(actionLink),
      ...senses.flatMap(example => [...readPairs(example.name), ...readPairs(example.line), ...readPairs(example.why)]),
      ...galleryItems.flatMap(readPairs), ...LINKS.flatMap(link => [...readPairs(link.t), ...readPairs(link.d)]),
      ...WS_D.flatMap(readPairs), ...SORT.items.flatMap(readPairs), ...SORT.bins.flatMap(readPairs),
      ...readPairs(o('Play', '播放')), ...readPairs(o('Stop the beat', '停止节拍'))
    ];
  });
})();
