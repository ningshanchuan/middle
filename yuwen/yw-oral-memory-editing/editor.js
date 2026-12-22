(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const L = (copy) => Lab.L(copy);

  const accounts = {
    mei: {
      name: B('Lin Mei', '林梅'),
      date: B('Interview · June 3, 2024', '采访 · 2024年6月3日'),
      shared: B('We read to the children that morning.', '那天上午，我们给孩子们念了故事。'),
      quote: B('I think “The Paper Kite” came first.', '我想，先读的是《纸风筝》。'),
      detail: B('My grandfather had tucked a note for me inside the book.', '爷爷在书里给我夹了一张字条。'),
    },
    qiao: {
      name: B('Chen Qiao', '陈乔'),
      date: B('Interview · June 6, 2024', '采访 · 2024年6月6日'),
      shared: B('I helped with the reading for the children.', '给孩子们朗读的时候，我也在帮忙。'),
      quote: B('I remember “The River Boat” first.', '我记得先读的是《河上的船》。'),
    },
  };

  const cards = {
    date: {
      source: B('Event notice', '当日公告'),
      title: B('May 18, 2024', '2024年5月18日'),
      why: B('The date on the notice goes in the caption.', '公告上的活动日期可以写进图注。'),
      off: B('The caption now gives the event without a date.', '图注现在只写活动，暂不注明日期。'),
    },
    action: {
      source: B('Both interviews', '两份采访'),
      title: B('A reading for children', '给孩子们朗读'),
      why: B('Both volunteers mention a reading for children. The label now includes that detail.', '两人都记得给孩子们朗读。草稿已加入这一点。'),
      off: B('The shared action was removed from the draft.', '已删去两人都提到的朗读活动。'),
    },
    mei: {
      source: accounts.mei.name,
      title: B('Mei thinks the kite story came first', '林梅觉得先读《纸风筝》'),
      why: B('The label credits this memory to Lin Mei.', '展签注明这条回忆来自林梅。'),
      off: B('Mei’s memory of the order was removed.', '已从展签删去林梅对顺序的回忆。'),
    },
    qiao: {
      source: accounts.qiao.name,
      title: B('Qiao recalls the boat story first', '陈乔记得先读《河上的船》'),
      why: B('The label credits this memory to Chen Qiao.', '展签注明这条回忆来自陈乔。'),
      off: B('Qiao’s memory of the order was removed.', '已从展签删去陈乔对顺序的回忆。'),
    },
    detail: {
      source: B('Lin Mei · personal', '林梅 · 私人细节'),
      title: B('A note inside the book', '夹在书里的一张字条'),
      off: B('The personal detail was taken off the board.', '私人细节已从编校板取下。'),
    },
  };

  const T = {
    playBoth: B('▶ Play both voices', '▶ 连续播放两份口述'),
    stop: B('■ Stop audio', '■ 停止播放'),
    listen: B('▶ Play recording', '▶ 播放录音'),
    listenMei: B('Play Lin Mei’s recording', '播放林梅的录音'),
    listenQiao: B('Play Chen Qiao’s recording', '播放陈乔的录音'),
    loading: B('Loading the recording…', '正在加载录音……'),
    unavailable: B('Audio unavailable. Open the transcripts under the source cards.', '录音暂时无法播放。请查看材料卡片下的文字稿。'),
    noAudio: B('Audio unavailable. Read the transcript here.', '录音暂时无法播放。请看下方文字稿。'),
    pin: B('＋ Pin to board', '＋ 放上编校板'),
    unpin: B('✓ Unpin', '✓ 已放入，取下'),
    pinShort: B('＋ Pin', '＋ 放入'),
    pinnedShort: B('✓ Pinned', '✓ 已放入'),
    remove: B('Remove from the board', '从编校板取下'),
    empty: B('Pin a source to start the label.', '放入一张材料卡，开始编写展签。'),
    initial: B('The notice gives the event date. Add a memory to the label.', '公告给出了活动日期。再选一句回忆放入展签。'),
    compare: B('Both accounts are credited. The notice leaves the reading order unresolved.', '展签已注明两份回忆的出处。公告无法确定朗读顺序。'),
    paraphrased: B('The label now paraphrases what each speaker remembers about the order.', '展签改用转述，保留了各自对顺序的说法。'),
    quoted: B('The label now quotes the speakers’ own words about the order.', '草稿改用直接引用，保留了所选回忆的原话。'),
    wordingIdle: B('Pin either account to apply this wording.', '选一份回忆放上编校板，就能看到这种写法。'),
    permissionIdle: B('Pin Mei’s personal detail to see how permission affects the label.', '放入林梅的私人细节，就能看到许可对展签的影响。'),
    withheld: B('The personal detail is on the board. The public label omits it while permission is pending.', '已放入字条卡片。等待林梅答复期间，公开展签暂不采用。'),
    approved: B('Mei approved the detail about the note. It now appears on the label.', '林梅已同意公开。展签现在写出了字条的事。'),
    caption: B('Willow Creek Library reopening', '柳溪图书馆重新开放'),
    datedCaption: B('Willow Creek Library reopening, May 18, 2024 (event notice).', '柳溪图书馆重新开放，2024年5月18日（据当日公告）。'),
    shared: B('Both volunteers remember a reading for children.', '两位志愿者都记得当时有人给孩子们朗读。'),
    meiQuote: B('In her June 3 interview, Lin Mei said, “I think ‘The Paper Kite’ came first.”', '林梅在6月3日受访时说：“我想，先读的是《纸风筝》。”'),
    qiaoQuote: B('In his June 6 interview, Chen Qiao said, “I remember ‘The River Boat’ first.”', '陈乔在6月6日受访时说：“我记得先读的是《河上的船》。”'),
    meiParaphrase: B('On June 3, Lin Mei said she thought “The Paper Kite” came first.', '林梅在6月3日受访时说，她觉得先读的是《纸风筝》。'),
    qiaoParaphrase: B('On June 6, Chen Qiao remembered “The River Boat” coming first.', '陈乔在6月6日受访时记得先读的是《河上的船》。'),
    orderOpen: B('The notice lists both titles. The order remains uncertain.', '公告列出了两篇作品。朗读顺序还有待核实。'),
    detail: B('In her June 3 interview, Lin Mei recalled her grandfather leaving a note in the book.', '林梅6月3日受访时说，爷爷在书里给她夹了一张字条。'),
    filmTitle: B('The Temple of Knowledge by StoryCorps', 'StoryCorps 短片《知识的殿堂》（英文）'),
    closeFilm: B('Close the StoryCorps film', '关闭 StoryCorps 短片'),
    draftLoaded: B('Sample added. Edit a sentence in the draft below.', '已放入示例。试着修改草稿中的一句话。'),
    draftKept: B('Your draft is still here. Select its text to replace or revise it.', '已保留你的草稿。可选中文字，替换或修改。'),
  };

  const quiz = [
    { q: B('Which source gives the reopening date?', '哪份材料给出了重新开放的日期？'), answer: 0,
      options: [B('The library’s May 18 notice', '图书馆5月18日的公告'), B('Mei’s June 3 interview date', '林梅6月3日的采访日期'), B('Qiao’s June 6 interview date', '陈乔6月6日的采访日期')],
      explain: B('The notice gives the date of the reopening. Both interviews took place later.', '公告注明了重新开放的日期。两次采访都在活动之后。') },
    { q: B('What do both speakers remember doing?', '两位志愿者都记得自己参加了什么活动？'), answer: 1,
      options: [B('Writing the notice', '撰写公告'), B('Helping with a reading for children', '参加给孩子们朗读的活动'), B('Putting a note inside a book', '在书里夹字条')],
      explain: B('Both accounts mention the reading for children. The note comes from Mei’s account alone.', '两人都提到为孩子们朗读。字条是林梅一人提到的细节。') },
    { q: B('What does the notice establish about the two stories?', '关于两篇作品，公告能够说明什么？'), answer: 2,
      options: [B('“The River Boat” was read first.', '《河上的船》先读。'), B('“The Paper Kite” was read first.', '《纸风筝》先读。'), B('Both titles appeared on the notice.', '两篇作品都列在公告上。')],
      explain: B('The notice lists both titles. It says the library will announce the order at the event.', '公告列出了篇目，并说明顺序将在现场公布。') },
    { q: B('Which direct quote preserves Mei’s uncertainty?', '哪处直接引用保留了林梅原话中不确定的语气？'), answer: 0,
      options: [B('“I think ‘The Paper Kite’ came first.”', '“我想，先读的是《纸风筝》。”'), B('“‘The Paper Kite’ definitely came first.”', '“肯定是先读《纸风筝》。”'), B('“I think ‘The River Boat’ came first.”', '“我想，先读的是《河上的船》。”')],
      explain: B('“I think” is part of what Mei said. It tells readers she was unsure which story came first.', '“我想”是林梅的原话，表明她不太确定先读的是哪一篇。') },
    { q: B('How can a label preserve the difference between the two accounts?', '展签怎样写才能保留两份回忆的分歧？'), answer: 1,
      options: [B('Print only the account from the later interview.', '只写采访日期较晚的那份。'), B('Credit each memory to its speaker and leave the order open.', '交代两种说法各出自谁，暂不确定顺序。'), B('Use the order in which the titles appear on the notice.', '按两篇作品在公告上出现的先后来写。')],
      explain: B('Attribution helps readers see who remembers each version. The notice gives no actual reading order.', '注明出处后，读者能分清两人的说法。公告没有记录实际顺序。') },
    { q: B('Mei has yet to approve the detail about the note. What goes in the public label?', '林梅还没同意公开字条的事。展签怎样处理？'), answer: 2,
      options: [B('Publish the detail because she said it during a recording.', '采访中已经说过，可以公开。'), B('Publish the detail without her name.', '删掉林梅的名字，保留字条的事。'), B('Omit that detail and use the approved material.', '暂略去这一细节，使用已获许可的材料。')],
      explain: B('Recording a detail and publishing it are different uses. Ask Mei about this label specifically.', '录下来与公开发表是两种用途。应请林梅确认能否把这个细节写进展签。') },
    { q: B('What could help verify the reading order?', '哪份新材料有助于核实朗读顺序？'), answer: 1,
      options: [B('A photograph of the library taken a year later.', '一年后拍摄的图书馆照片。'), B('A continuous recording from the start of the reading.', '从活动开头就连续录下来的现场录音。'), B('A label for an unrelated library.', '另一家无关图书馆的展签。')],
      explain: B('A continuous recording could show which title was read first, if it includes both readings.', '如果两场朗读都被录下，连续录音可用来核对先后。') },
    { q: B('Which job would help a partner review your exhibit draft?', '同伴做哪一项工作能帮你核对展签？'), answer: 0,
      options: [B('Match the quotations and speaker names to the transcripts.', '对照文字稿检查引文和姓名。'), B('Take out the interview dates so the accounts appear to agree.', '删掉采访日期，让两份说法显得一致。'), B('Replace the notice date with today’s date.', '把公告日期换成今天。')],
      explain: B('A partner can check each quote and credit against the record before the speakers review it.', '在请受访者看稿前，同伴可以逐条核对引文及出处。') },
  ];

  const pinned = new Set(['date']);
  let wording = 'quote';
  let consent = 'pending';
  let message = T.initial;
  let feedbackAt = '';
  let drag = null;
  let filmOpen = false;
  let shownLanguage;
  let queued = [];
  let activeSpeaker = null;
  let audioRun = 0;
  let hadAudioError = false;
  let draftMessage = null;
  const audio = new Audio();

  const controls = {
    voices: $('#voice-cards'), sources: $('#source-cards'), board: $('#drop-board'), pins: $('#pinned-cards'),
    label: $('#public-label'), other: $('#other-label'), transcripts: $('#transcripts'), replay: $('#replay'),
  };

  function element(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value) node.textContent = value;
    return node;
  }

  function button(cls, label) {
    const node = element('button', cls, label);
    node.type = 'button';
    return node;
  }

  // Envelope of each local recording in 84 equal time bins. Cue times fall
  // in the pauses between sentences. The audio clock drives both views.
  const tracks = {
    mei: {
      en: [3.14, 6.5, '16fdf79aacabbab9721111111dac9a9cb8d68cbca6521111111bfaeadbab6c9ec3aaaabc9a9431111111'],
      zh: [3.82, 6.9, '19cbccdbb622edbaacfdd8caa811111bdbe9227cadba7b8c8c511111debdabbca48ebbbc9b797b921111'],
    },
    qiao: {
      en: [3.27, Infinity, '112dcafc4bb4ebcbbd9abb7ad9a7631111111111111ddafedd9fc4cccd9c7ed744cb7843111111111111'],
      zh: [3.8, Infinity, '11bd8e8bcb958ab7869522222afe789876321111112eacc8d99ba7742222222236cbb754421111111111'],
    },
  };

  const sketches = {
    mei: `<path d="M2 39h29M17 45h21M73 13h13M8 18h16" stroke="#c29587" stroke-linecap="round"/>
      <g class="paper-kite">
        <path d="M59 35Q56 52 39 51T12 58" fill="none" stroke="#93425a" stroke-width="1.5"/>
        <path d="M34 47l9 8v-9l-10 10zM20 49l8 6-1-7-5 11z" fill="#b35055"/>
        <path d="M52 5L74 15 59 42 34 21Z" fill="#b8465a"/>
        <path d="M52 5L55 18 34 21ZM55 18L74 15 59 42Z" fill="#e99e45"/>
        <path d="M52 5L59 42M34 21L74 15" stroke="#743146" fill="none"/>
      </g>`,
    qiao: `<circle cx="66" cy="18" r="12" fill="#f2b865"/>
      <path d="M4 37l22-18 18 18 10-8 16 8 12-9 8 9" fill="#b5cdc0"/>
      <g class="river-boat">
        <path d="M20 38h52L61 47H31Z" fill="#245858"/>
        <path d="M44 8v30" stroke="#65413b" stroke-width="2"/>
        <path d="M41 11v24H24Z" fill="#b6573e"/><path d="M47 13l18 22H47Z" fill="#df9542"/>
        <path d="M44 8l11 2-11 3Z" fill="#b6573e"/>
      </g>
      <path d="M4 47h77M14 52h17m6 4h17m3-4h13" stroke="#398079" fill="none" stroke-width="1.5" stroke-linecap="round"/>`,
  };

  function waveform(id) {
    const shape = tracks[id][Lab.lang][2];
    const bars = Array.from(shape, (hex, i) => {
      const h = parseInt(hex, 16);
      return `M${2 + i * 4} ${16 - h}v${2 * h}`;
    }).join('');
    const svg = `<svg viewBox="0 0 336 32" preserveAspectRatio="none"><path stroke="currentColor" stroke-width="2.5" d="${bars}"/></svg>`;
    const progress = element('div', 'voice-progress');
    progress.setAttribute('aria-hidden', 'true');
    progress.innerHTML = svg + svg;
    return progress;
  }

  const reel = `<svg viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <g class="reel-ring" fill="currentColor"><circle cx="16" cy="8" r="1.6"/><circle cx="23" cy="20" r="1.6"/><circle cx="9" cy="20" r="1.6"/></g>
    <path class="play-symbol" fill="currentColor" d="M13 11v10l8-5z"/><path class="stop-symbol" fill="currentColor" d="M12 12h8v8h-8z"/>
  </svg>`;

  function setVoiceMetadata(parent, account) {
    parent.append(element('strong', 'voice-name', L(account.name)), element('span', 'voice-date', L(account.date)));
  }

  const displayQuote = (quote) => B(`“${quote.en.replaceAll('“', '‘').replaceAll('”', '’')}”`, `“${quote.zh}”`);

  function renderVoices() {
    controls.voices.replaceChildren();
    controls.transcripts.replaceChildren();
    for (const [id, account] of Object.entries(accounts)) {
      const card = element('article', 'voice-card');
      card.dataset.speaker = id;
      const header = element('header');
      const metadata = element('div');
      setVoiceMetadata(metadata, account);
      const listen = button('reel');
      listen.innerHTML = reel;
      listen.dataset.audio = id;
      const sketch = element('div', 'sketch');
      sketch.innerHTML = `<svg aria-hidden="true" viewBox="0 0 92 62">${sketches[id]}</svg>`;
      header.append(listen, metadata, sketch);
      const pin = button('mem-button voice-pin');
      pin.dataset.card = id;
      pin.draggable = true;
      const actions = element('div', 'voice-actions');
      actions.append(pin, waveform(id));
      const quote = element('blockquote');
      const line = L(displayQuote(account.quote));
      const [before, title, after] = line.split(/([‘《].*?[’》])/);
      quote.append(before, element('mark', '', title), after);
      card.append(header, quote, actions);
      controls.voices.append(card);

      const transcript = element('article', 'transcript');
      transcript.dataset.speaker = id;
      setVoiceMetadata(transcript, account);
      const play = button('mem-button', L(T.listen));
      play.dataset.audio = id;
      transcript.append(element('p', '', L(account.shared)), element('p', '', L(account.quote)));
      if (account.detail) transcript.append(element('p', '', L(account.detail)));
      transcript.append(play);
      controls.transcripts.append(transcript);
    }
  }

  function renderSources() {
    controls.sources.replaceChildren();
    for (const [id, card] of Object.entries(cards)) {
      const source = button('source-card');
      source.draggable = true;
      source.dataset.card = id;
      source.append(element('span', '', L(card.source)), element('strong', '', L(card.title)), element('span', 'source-state'));
      controls.sources.append(source);
    }
  }

  function renderPins() {
    controls.pins.replaceChildren();
    for (const [id, card] of Object.entries(cards)) {
      if (!pinned.has(id)) continue;
      const token = button('pin-token');
      token.dataset.remove = id;
      token.setAttribute('aria-label', `${L(T.remove)} · ${L(card.title)}`);
      const cross = element('span', '', '×');
      cross.setAttribute('aria-hidden', 'true');
      token.append(element('span', '', L(card.source)), element('strong', '', L(card.title)), cross);
      controls.pins.append(token);
    }
    if (pinned.size === 0) controls.pins.append(element('p', 'board-empty', L(T.empty)));
  }

  function renderLabel(host, lang) {
    host.lang = lang === 'zh' ? 'zh-CN' : 'en';
    const add = (text, cls) => host.append(element('p', cls, text[lang]));
    host.replaceChildren();
    add(pinned.has('date') ? T.datedCaption : T.caption, 'public-caption');
    if (pinned.has('action')) add(T.shared);
    if (pinned.has('mei')) add(wording === 'quote' ? T.meiQuote : T.meiParaphrase);
    if (pinned.has('qiao')) add(wording === 'quote' ? T.qiaoQuote : T.qiaoParaphrase);
    if (pinned.has('mei') || pinned.has('qiao')) add(T.orderOpen);
    if (pinned.has('detail') && consent === 'granted') add(T.detail, 'public-detail');
  }

  function renderEdit() {
    $$('[data-card]').forEach((item) => {
      const id = item.dataset.card;
      const on = pinned.has(id);
      item.setAttribute('aria-pressed', on);
      if (item.classList.contains('voice-pin')) {
        item.textContent = L(on ? T.unpin : T.pin);
        item.setAttribute('aria-label', `${item.textContent} · ${L(cards[id].source)}`);
        item.closest('.voice-card').dataset.placed = on;
      } else {
        item.querySelector('.source-state').textContent = L(on ? T.pinnedShort : T.pinShort);
      }
    });
    $$('[data-wording]').forEach((item) => item.setAttribute('aria-pressed', item.dataset.wording === wording));
    $$('[data-consent]').forEach((item) => item.setAttribute('aria-pressed', item.dataset.consent === consent));
    renderPins();
    $('#pin-count').textContent = `${pinned.size} / ${Object.keys(cards).length}`;
    $('#board-feedback').textContent = L(message);
    for (const id of ['hero', 'source', 'wording']) {
      $('#' + id + '-feedback').textContent = feedbackAt === id ? L(message) : '';
    }
    renderLabel(controls.label, Lab.lang);
    renderLabel($('#hero-label'), Lab.lang);
    renderLabel(controls.other, Lab.lang === 'zh' ? 'en' : 'zh');
  }

  function detailMessage() {
    return consent === 'granted' ? T.approved : T.withheld;
  }

  function pinCard(id, on, location = '') {
    if (on) {
      pinned.add(id);
      message = id === 'detail' ? detailMessage() : cards[id].why;
      if (id in accounts && pinned.has('mei') && pinned.has('qiao')) message = T.compare;
    } else {
      pinned.delete(id);
      message = cards[id].off;
    }
    feedbackAt = location;
    renderEdit();
    if (on) $(`.pin-token[data-remove="${id}"]`).classList.add('new-pin');
  }

  function audioName(id) {
    return L(id === 'mei' ? T.listenMei : T.listenQiao);
  }

  function renderPlayer() {
    controls.replay.textContent = L(activeSpeaker ? T.stop : T.playBoth);
    $$('[data-audio]').forEach((item) => {
      const playing = item.dataset.audio === activeSpeaker;
      item.setAttribute('aria-label', playing ? L(T.stop) : audioName(item.dataset.audio));
      if (!item.classList.contains('reel')) {
        item.textContent = L(playing ? T.stop : T.listen);
        if (!playing) item.setAttribute('aria-label', item.textContent + ' · ' + L(accounts[item.dataset.audio].name));
      }
    });
    $$('.voice-card').forEach((card) => {
      card.dataset.playing = card.dataset.speaker === activeSpeaker;
      card.style.removeProperty('--progress');
      delete card.dataset.line;
    });
    $$('.spoken').forEach(p => p.classList.remove('spoken'));
    $('#audio-status').textContent = hadAudioError ? L(T.unavailable) : activeSpeaker ? L(T.loading) : '';
    $('.record-error').textContent = hadAudioError ? L(T.noAudio) : '';
    syncPlayback();
  }

  function runNext() {
    activeSpeaker = queued.shift() || null;
    renderPlayer();
    if (!activeSpeaker) return;
    const run = ++audioRun;
    audio.src = `yw-oral-memory-editing/${activeSpeaker}-${Lab.lang}.mp3`;
    audio.play().catch(() => {
      if (run !== audioRun) return;
      hadAudioError = true;
      queued = [];
      runNext();
    });
  }

  function stopAudio() {
    audioRun++;
    queued = [];
    activeSpeaker = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    hadAudioError = false;
    renderPlayer();
  }

  function play(speakers) {
    stopAudio();
    Lab.stopSpeech();
    if (filmOpen) {
      filmOpen = false;
      renderFilm();
    }
    $('#listening-room').classList.remove('intro-motion');
    queued = speakers.slice();
    runNext();
  }

  function intro() {
    const scene = $('#listening-room');
    scene.classList.remove('intro-motion');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!activeSpeaker) scene.classList.add('intro-motion');
    }));
  }

  function renderFilm() {
    const host = $('#film');
    const toggle = $('#load-film');
    host.hidden = !filmOpen;
    toggle.setAttribute('aria-expanded', filmOpen);
    toggle.textContent = filmOpen ? L(T.closeFilm) : toggle.dataset[Lab.lang];
    const frame = host.querySelector('iframe');
    if (!filmOpen) {
      host.replaceChildren();
    } else if (frame) {
      frame.title = L(T.filmTitle);
    } else {
      const video = element('iframe');
      video.title = L(T.filmTitle);
      video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      video.referrerPolicy = 'strict-origin-when-cross-origin';
      video.src = 'https://www.youtube-nocookie.com/embed/QNeFhMnP7dA?autoplay=1';
      host.append(video);
    }
  }

  function languageChanged() {
    endDrag();
    if (shownLanguage && shownLanguage !== Lab.lang) stopAudio();
    $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
    shownLanguage = Lab.lang;
    const crumb = $('.lab-nav .crumb');
    if (crumb && !Lab.topic) {
      // The catalog hides queued lessons until publication. Keep the page breadcrumb available.
      let current = crumb.querySelector('.t');
      if (!current) {
        current = element('span', 't');
        current.append(' / ', element('span'));
        current.setAttribute('aria-current', 'page');
        crumb.append(current);
      }
      const title = $('.opening-copy h1');
      current.lastElementChild.textContent = Lab.lang === 'zh' ? title.dataset.zh : title.dataset.en;
      document.title = `${current.lastElementChild.textContent} · ${L(Lab.UI.home)}`;
    }
    $('#date-map').setAttribute('aria-label', L(B('Record dates', '材料日期')));
    $('#voice-credit').lang = Lab.lang === 'zh' ? 'zh-CN' : 'en';
    const photo = $('.archive-photo img');
    photo.dataset.enAlt ||= photo.alt;
    photo.alt = Lab.lang === 'zh' ? photo.dataset.zhAlt : photo.dataset.enAlt;
    renderVoices();
    renderSources();
    renderEdit();
    renderPlayer();
    renderFilm();
    $('#draft-status').textContent = draftMessage ? L(draftMessage) : '';
  }

  function syncPlayback() {
    if (!activeSpeaker || !Number.isFinite(audio.duration) || !audio.duration) return;
    const card = $(`.voice-card[data-speaker="${activeSpeaker}"]`);
    const [quoteStart, noteStart] = tracks[activeSpeaker][Lab.lang];
    const time = audio.currentTime;
    const line = time < quoteStart ? 0 : time < noteStart ? 1 : 2;
    card.style.setProperty('--progress', (100 * time / audio.duration) + '%');
    if (card.dataset.line === String(line)) return;
    card.dataset.line = line;
    const lines = $$(`.transcript[data-speaker="${activeSpeaker}"] p`);
    lines.forEach((p, i) => p.classList.toggle('spoken', i === line));
    const account = accounts[activeSpeaker];
    $('#audio-status').textContent = L([account.shared, account.quote, account.detail][line]);
  }

  function endDrag() {
    drag = null;
    controls.board.classList.remove('drop-target');
  }

  function setupQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext');
    const next = $('.qnext');
    const counter = element('p', 'question-count');
    counter.setAttribute('data-read-live', '');
    question.before(counter);
    question.tabIndex = -1;
    question.setAttribute('aria-live', 'polite');
    $('.feedback').setAttribute('role', 'status');
    // Keep the shared quiz's changing counter outside the recordable question.
    function markNumbers() {
      const number = question.querySelector('small');
      counter.hidden = !number;
      if (number) {
        counter.textContent = number.textContent;
        number.remove();
      }
      const score = question.querySelector('span[data-noread]');
      question.toggleAttribute('data-read-live', !!score);
      if (score) score.removeAttribute('data-noread');
    }
    Lab.onLang(markNumbers);
    next.addEventListener('click', () => {
      markNumbers();
      question.focus();
    });
    host.addEventListener('click', event => {
      if (event.target.closest('.opt') && event.detail === 0) next.focus();
    });
  }

  // Keep the complete finite inventory available even before any controls have been used.
  function registerText() {
    const rows = copies => copies.flatMap(copy => Object.entries(copy).map(([lang, text]) =>
      [text.replace(/[▶■✓↗↓]/gu, '').trim(), lang]));
    const staticCopies = $$('.memory-page [data-zh]').map((node) => B(node.dataset.en || node.textContent, node.dataset.zh));
    const photo = $('.archive-photo img');
    staticCopies.push(B('Record dates', '材料日期'), B(photo.alt, photo.dataset.zhAlt));
    for (const section of $$('[data-nav]')) staticCopies.push(B(section.dataset.nav, section.dataset.navZh));
    const credit = $$('.photo-credit a');
    for (const lang of ['en', 'zh']) {
      const text = node => node.dataset[lang] || node.textContent;
      const line = credit.map(text).join(' · ');
      staticCopies.push({ [lang]: line }, { [lang]: text($('.archive-photo figcaption p')) + ' ' + line });
    }
    const dynamicCopies = [
      ...Object.values(T),
      ...Object.values(cards).flatMap((card) => Object.values(card)),
      ...Object.values(accounts).flatMap((account) => [
        ...Object.values(account), displayQuote(account.quote),
      ]),
    ];
    const quizCopies = quiz.flatMap(({ q, options, explain, answer }) => [
      q, ...options, explain, B(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh),
    ]);
    dynamicCopies.push(Lab.UI.right, Lab.UI.nextQ, Lab.UI.again);
    Lab.readAll(() => rows([...staticCopies, ...dynamicCopies]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(quizCopies));
  }

  Lab.ready(() => {
    registerText();
    Lab.onLang(languageChanged);
    setupQuiz();
    intro();

    $('#sample-draft').addEventListener('click', () => {
      const draft = $('#practice-draft');
      if (!draft.value.trim()) {
        draft.value = [T.datedCaption, T.meiParaphrase, T.qiaoParaphrase].map(L).join('\n');
        draftMessage = T.draftLoaded;
      } else {
        draftMessage = T.draftKept;
      }
      $('#draft-status').textContent = L(draftMessage);
      draft.focus();
    });

    $('.memory-page').addEventListener('click', (event) => {
      const target = event.target.closest('button');
      if (!target) return;
      const { card, remove, audio: speaker } = target.dataset;
      if (card) pinCard(card, !pinned.has(card), target.classList.contains('voice-pin') ? 'hero' : 'source');
      if (remove) {
        const nextId = (target.nextElementSibling || target.previousElementSibling)?.dataset.remove;
        pinCard(remove, false);
        (nextId ? $(`.pin-token[data-remove="${nextId}"]`) : $('#reset-board')).focus();
      }
      if (speaker) {
        if (activeSpeaker === speaker) stopAudio();
        else play([speaker]);
      }
    });

    $('#reset-board').addEventListener('click', () => {
      pinned.clear();
      pinned.add('date');
      consent = 'pending';
      wording = 'quote';
      message = T.initial;
      feedbackAt = '';
      endDrag();
      stopAudio();
      renderEdit();
      intro();
    });
    controls.replay.addEventListener('click', () => {
      if (activeSpeaker) stopAudio();
      else play(['mei', 'qiao']);
    });
    $$('[data-wording]').forEach((item) => item.addEventListener('click', () => {
      feedbackAt = 'wording';
      wording = item.dataset.wording;
      message = pinned.has('mei') || pinned.has('qiao')
        ? (wording === 'quote' ? T.quoted : T.paraphrased) : T.wordingIdle;
      renderEdit();
    }));
    $$('[data-consent]').forEach((item) => item.addEventListener('click', () => {
      feedbackAt = 'wording';
      consent = item.dataset.consent;
      message = pinned.has('detail') ? detailMessage() : T.permissionIdle;
      renderEdit();
    }));
    $('#load-film').addEventListener('click', () => {
      if (!filmOpen) {
        stopAudio();
        Lab.stopSpeech();
      }
      filmOpen = !filmOpen;
      renderFilm();
    });

    $('.memory-page').addEventListener('dragstart', (event) => {
      const item = event.target.closest('[data-card]');
      if (!item) return;
      drag = item.dataset.card;
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData('text/plain', drag);
      controls.board.classList.add('drop-target');
    });
    document.addEventListener('dragend', endDrag);
    window.addEventListener('blur', endDrag);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        endDrag();
        if (activeSpeaker) stopAudio();
      }
    });
    controls.board.addEventListener('dragover', (event) => {
      if (!drag) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    });
    controls.board.addEventListener('drop', (event) => {
      if (!drag) return;
      event.preventDefault();
      pinCard(drag, true);
      endDrag();
    });

    audio.addEventListener('ended', runNext);
    audio.addEventListener('error', () => {
      if (!activeSpeaker) return;
      hadAudioError = true;
      queued = [];
      activeSpeaker = null;
      renderPlayer();
    });
    audio.addEventListener('timeupdate', syncPlayback);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && activeSpeaker) stopAudio();
    });
  });
})();
