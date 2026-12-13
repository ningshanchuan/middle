(() => {
  const { pair, records, traits, photos, quiz } = WhaleRecords;
  const $ = id => document.getElementById(id);
  const L = Lab.L;
  const words = {
    none: pair('No display record at this age', '这一年代没有展出的标本'),
    gapAge: pair('A gap between these dated finds. Slide on to see more evidence.', '这几份化石记录之间有一段空白。继续滑动，寻找更多证据。'),
    one: pair('One band crosses the cursor. Its fossil is on display.', '游标穿过一条年代带。图中展示了对应的古鲸。'),
    overlap: pair('Two age bands overlap here. Select either row to examine its fossil.', '两条年代带在这里重叠。选择其中一条，就能查看对应的古鲸。'),
    today: pair('Today', '今天'),
    present: pair('The time scale jumps to the present for this living comparison.', '时间轴跳到了今天，可以查看现生鲸作对照。'),
    bone: pair('Pin observation', '标记观察'),
    pinned: pair('Pinned · Select to read', '已标记 · 选中可查看'),
    living: pair('Pin live comparison', '标记现生对照'),
    gap: pair('Preservation gap', '化石缺失'),
    unlisted: pair('Outside this record', '本记录未展示'),
    absent: pair('No external hind legs', '没有外露的后腿'),
    unavailable: pair('No specimen selected', '未选中标本'),
    observation: pair('Observation', '观察记录'),
    movement: pair('Movement inference', '运动推断'),
    direct: pair('Observed movement', '直接观察到的运动'),
    noMove: pair('There is no specimen in this age window to support a movement inference. Slide to a shaded band.', '这一时段没有展出标本，无法据此推断运动方式。请滑到一条有色年代带。'),
    movementKey: pair('Dashed arrow: inferred movement', '虚线箭头：推断的运动'),
    directKey: pair('Solid arrow: observed movement', '实线箭头：直接观察到的运动'),
    overlayToday: pair('Living pilot whale on display. Select a fossil to use the overlay.', '当前展示现生领航鲸。选一个化石标本即可叠加轮廓。'),
    pause: pair('Pause motion', '暂停动画'),
    play: pair('Play motion', '播放动画'),
    listen: pair('Hear the selected age', '朗读当前年代'),
    voice: pair('Read-aloud voice', '朗读声音'),
    footerUnit: pair('PEP Grade 8 Biology, Book 2 · The history of evolution', '人教版八年级下册 · 生物进化的历程'),
    voiceError: pair('A read-aloud voice is unavailable here.', '当前无法使用朗读声音。'),
    gapCanvas: pair('No fossil drawing at this age', '这一年代没有化石示意图'),
    claim: pair('What can we tell from these two records?', '这两份记录能说明什么？'),
    same: pair('Choose a different record on one side to compare two bodies.', '把一侧换成另一份记录，就能对比两种动物。'),
    missing: pair('At least one record lacks this clue. Try another body part or a different record to support a claim.', '至少有一份记录没有提供这条线索。换个部位或标本，就能寻找支持推断的证据。'),
    ears: pair('Both skulls preserve evidence around the ear. These bones help trace relationships. Limb and pelvic bones offer better clues to walking.', '两件头骨都保留了耳区的证据，有助于判断亲缘关系。要推断能否行走，四肢骨和骨盆能提供更直接的线索。'),
    bigSmall: pair('The older fossil has large hind limbs. The later one has tiny feet. This difference supports reduced use of the legs for walking in later whales.', '较早的化石保留发达的后肢，较晚的化石脚很小。这个差异支持较晚的鲸类较少依靠后肢行走的推断。'),
    tinyBoth: pair('Both fossils preserve tiny hind limbs. This similarity appears in different whales from overlapping age bands.', '两份化石都保留了很小的后肢。年代带重叠的不同古鲸，具有相似的特征。'),
    limbPresent: pair('The fossil preserves hind limbs. The living whale has none outside its body. These records document a difference in limb structure across time.', '古鲸化石保留了后肢，现生鲸没有外露的后腿。这两份记录显示，不同时期的鲸类在后肢结构上有差异。'),
    attached: pair('The older fossil connects its hips to the spine. The other record does not. The link in the older fossil could transfer weight onto the hind legs.', '较早的化石中，骨盆与脊柱相连；另一份记录中的骨盆与脊柱分离。相连的结构有助于把身体的重量传到后肢。'),
    separate: pair('Both records have small pelvic bones separated from the spine. Neither shows the bony connection used to transfer body weight onto walking legs.', '两份记录中的骨盆都很小，也都与脊柱分离。它们都缺少把身体重量传到行走后肢上的骨骼连接。')
  };
  const stageGuides = {
    paki: pair('The bright patch marks part of a skull. The faint body is a reconstruction based on other finds.', '亮色部分是头骨的一部分。淡色的身体轮廓依据其他化石复原。'),
    maia: pair('Follow the long hind foot back to the hip. Then line up the pilot whale.', '沿着长长的后脚看向骨盆，再叠上领航鲸作对照。'),
    doru: pair('Dorudon’s tiny feet still had toes. Slide a living whale over the fossil and look at the same spot.', '矛齿鲸的小脚仍有脚趾。拖动滑块叠上现生鲸，看看同一部位。'),
    basi: pair('Trace the long spine to the tiny hind leg. Compare that spot with the living whale.', '沿着长长的脊柱找到小后腿，再和现生鲸的同一部位对照。'),
    pilot: pair('Watch the tail move up and down. The small pelvic bones sit inside the body.', '观察尾鳍上下摆动。小小的骨盆藏在身体里面。'),
    gap: pair('Move to an age band to bring a fossil back into view.', '把游标移到年代带上，就能重新看到古鲸的骨骼。')
  };
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    age: 37, record: records[2], overlay: .75, infer: false, animated: !motionPreference.matches,
    notes: new Map(), left: 'maia', right: 'doru', compare: 'hind', photo: 1, zoom: 1
  };
  const ancient = records.filter(record => record.anchor > 0);
  const living = records.at(-1);
  const ageInput = $('ageRange');
  const outlineInput = $('outlineRange');
  const stage = $('whaleStage');
  const tray = $('evidenceTray');
  const stagePins = $('stagePins');
  const notices = [$('speechNotice'), $('ageSpeechNotice')];
  const traitButtons = new Map();
  const ageButtons = new Map();
  let draggingTrait;
  let activeNote;
  let drawing;
  const comparisonDrawings = {};
  let speechRequest = 0;

  function setText(element, text) {
    const value = typeof text === 'string' ? text : L(text);
    if ((element.getAttribute('data-drawn-text') || '') === value) return;
    element.setAttribute('data-drawn-text', value);
    element.textContent = value;
  }

  function noteState() {
    if (!state.record) return null;
    const { id, observations } = state.record;
    if (!state.notes.has(id)) {
      const key = id === 'doru' ? 'hind' : Object.keys(observations).find(key => observations[key].status === 'bone' || observations[key].status === 'living');
      state.notes.set(id, { key, pins: new Set(id === 'doru' ? ['hind'] : []) });
    }
    return state.notes.get(id);
  }

  function ageText(age) {
    return Lab.lang === 'zh' ? `距今 ${age * 100} 万年` : `${age} million years ago`;
  }

  function bandLabel(record) {
    const [old, young] = record.band;
    return old ? pair(`About ${old}–${young} million years ago`, `约 ${old * 100} 万至 ${young * 100} 万年前`)
      : pair('Today · 0 years ago', '今天 · 距今 0 年');
  }

  function shortBandLabel(record) {
    const [old, young] = record.band;
    return pair(`${old}–${young} Ma`, `${old * 100}–${young * 100} 万年前`);
  }

  function matchesAge(record, age) {
    return age <= record.band[0] && age >= record.band[1];
  }

  function updateControls() {
    const currentTime = state.age ? ageText(state.age) : L(bandLabel(living));
    ageInput.value = state.age ? 52 - state.age : 19;
    ageInput.setAttribute('aria-valuetext', currentTime);
    $('hearAge').setAttribute('aria-label', `${L(words.listen)}. ${currentTime}`);
    setText($('ageOutput'), state.age ? (Lab.lang === 'zh' ? `${state.age * 100} 万年前` : `${state.age} Ma`) : words.today);
    $('todayButton').setAttribute('aria-pressed', String(!state.age));
    outlineInput.disabled = state.record === living;
    outlineInput.hidden = outlineInput.disabled;
    outlineInput.labels[0].hidden = outlineInput.disabled;
    $('outlineOutput').hidden = outlineInput.disabled;
    $('overlayToday').hidden = !outlineInput.disabled;
    setText($('overlayToday'), words.overlayToday);
    $('inferToggle').setAttribute('aria-pressed', String(state.infer));
    setText($('motionToggle'), state.animated ? words.pause : words.play);
    setText($('stageName'), state.record?.name || words.none);
    setText($('stagePeriod'), state.record ? bandLabel(state.record) : '');
    setText($('stageGuide'), stageGuides[state.record?.id || 'gap']);
    $('whaleCanvas').setAttribute('aria-label', L(state.record?.name || words.gapCanvas));
    const motionKey = $('motionKey');
    motionKey.hidden = !(state.infer && state.record && state.record.id !== 'paki');
    setText(motionKey, state.record === living ? words.directKey : words.movementKey);
    const cursor = $('ageRows').querySelector('.chart-cursor');
    cursor.hidden = !state.age;
    $('ageRows').style.setProperty('--cursor', `${(52 - state.age) / 18 * 100}%`);
    let count = 0;
    for (const record of ancient) {
      const { button, name, age } = ageButtons.get(record.id);
      const active = matchesAge(record,state.age);
      if (active) count++;
      button.classList.toggle('is-at-age', active);
      button.setAttribute('aria-pressed', String(state.record === record));
      setText(name, record.name);
      setText(age, shortBandLabel(record));
      button.setAttribute('aria-label', `${L(record.name)}. ${L(bandLabel(record))}`);
    }
    setText($('bandStatus'), !state.age ? words.present : [words.gapAge,words.one,words.overlap][Math.min(count,2)]);
  }

  function renderNote() {
    const note = noteState();
    const observation = state.record?.observations[note?.key];
    for (const [key, info] of Object.entries(traits)) {
      const { button, name, action, symbol } = traitButtons.get(key);
      const item = state.record?.observations[key];
      const pinned = note?.pins.has(key);
      const canPin = item?.status === 'bone' || item?.status === 'living';
      button.disabled = !state.record;
      button.draggable = canPin;
      button.classList.toggle('is-gap', item?.status === 'gap' || item?.status === 'unlisted');
      button.setAttribute('aria-pressed', String(!state.infer && note?.key === key));
      symbol.textContent = pinned ? '✓' : info.symbol;
      setText(name, info.name);
      setText(action, pinned ? words.pinned : words[item?.status] || words.unavailable);
    }
    stagePins.replaceChildren();
    for (const key of note?.pins || []) {
      const label = document.createElement('span');
      label.className = 'stage-pin';
      label.dataset.trait = key;
      label.textContent = L(traits[key].name);
      stagePins.append(label);
    }
    if (state.infer) {
      setText($('noteHeading'), state.record === living ? words.direct : words.movement);
      activeNote = state.record?.motion || words.noMove;
    } else {
      setText($('noteHeading'), observation ? words.observation : words.unavailable);
      activeNote = observation?.text || words.gapAge;
    }
    setText($('noteText'), activeNote);
    drawing?.place();
    drawing?.refresh();
  }

  function renderScene() {
    updateControls();
    renderNote();
  }

  function selectAge(age, preferred) {
    state.age = age;
    const matches = ancient.filter(record => matchesAge(record, age));
    const selection = preferred || (matches.includes(state.record) ? state.record : matches[0]);
    state.record = age === 0 ? living : selection || null;
    clearSpeechNotice();
    renderScene();
  }

  function inspectTrait(key) {
    const item = state.record?.observations[key];
    if (!item) return;
    const note = noteState();
    note.key = key;
    if (item.status === 'bone' || item.status === 'living') note.pins.add(key);
    state.infer = false;
    clearSpeechNotice();
    renderScene();
  }

  function buildRows() {
    for (const record of ancient) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'age-row';
      button.dataset.id = record.id;
      button.innerHTML = '<span><strong class="row-name"></strong><small></small></span><span class="chart-track" aria-hidden="true"><i class="chart-band"></i></span>';
      const [older, younger] = record.band;
      button.style.setProperty('--band-start', `${(52 - older) / 18 * 100}%`);
      button.style.setProperty('--band-size', `${(older - younger) / 18 * 100}%`);
      button.addEventListener('click', () => selectAge(record.anchor, record));
      ageButtons.set(record.id, { button, name: button.querySelector('strong'), age: button.querySelector('small') });
      $('ageRows').append(button);
    }
    for (const [key, trait] of Object.entries(traits)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'whale-button trait-button';
      button.dataset.trait = key;
      button.innerHTML = '<span class="trait-symbol" aria-hidden="true"></span><span><strong></strong><small></small></span>';
      button.addEventListener('click', () => inspectTrait(key));
      button.addEventListener('dragstart', event => {
        draggingTrait = key;
        event.dataTransfer.effectAllowed = 'copy';
        event.dataTransfer.setData('text/plain', L(trait.name));
      });
      button.addEventListener('dragend', () => { draggingTrait = null; });
      traitButtons.set(key, { button, name: button.querySelector('strong'), action: button.querySelector('small'), symbol: button.firstChild });
      tray.append(button);
    }
  }

  function chooseClaim(left, right, part) {
    if (left === right) return words.same;
    const kinds = [left, right].map(record => record.observations[part].status);
    if (kinds.includes('gap') || kinds.includes('unlisted')) return words.missing;
    if (part === 'ear') return words.ears;
    if (part === 'pelvis') return left.id === 'maia' || right.id === 'maia' ? words.attached : words.separate;
    if (kinds.includes('absent')) return words.limbPresent;
    return left.id === 'maia' || right.id === 'maia' ? words.bigSmall : words.tinyBoth;
  }

  function comparisonScene(side) {
    const record = records.find(record => record.id === state[side]);
    return { id: record.id, selected: state.compare, status: record.observations[state.compare].status };
  }

  function renderComparison() {
    for (const side of ['left','right']) {
      const record = records.find(record => record.id === state[side]);
      const observation = record.observations[state.compare];
      const label = ['bone', 'living'].includes(observation.status) ? traits[state.compare].name : words[observation.status];
      setText($(`${side}Name`), record.name);
      setText($(`${side}Age`), bandLabel(record));
      setText($(`${side}Note`), observation.text);
      setText($(`${side}SketchLabel`), label);
      $(`${side}Sketch`).setAttribute('aria-label', `${L(record.name)}. ${L(label)}`);
      comparisonDrawings[side]?.refresh();
    }
    const left = records.find(record => record.id === state.left);
    const right = records.find(record => record.id === state.right);
    setText($('claimHeading'), words.claim);
    setText($('claimText'), chooseClaim(left,right,state.compare));
  }

  function renderComparisonOptions() {
    const names = records.map(record => [record.id, record.name]);
    for (const side of ['left','right']) {
      const select = $(`${side}Record`);
      select.replaceChildren(...names.map(([value,label]) => new Option(L(label),value)));
      select.value = state[side];
    }
    const select = $('compareTrait');
    select.replaceChildren(...Object.entries(traits).map(([value,trait]) => new Option(L(trait.name),value)));
    select.value = state.compare;
  }

  function renderPhoto() {
    const photo = photos[state.photo];
    const img = $('museumImage');
    img.src = `whale-fossil-trait-timeline/${photo.file}`;
    img.width = photo.width;
    img.height = photo.height;
    img.alt = L(photo.alt);
    setText($('museumCaption'), photo.caption);
    $('museumOriginal').href = `https://commons.wikimedia.org/wiki/File:${photo.commons}`;
    $('museumLicense').href = `https://creativecommons.org/licenses/by-sa/${photo.license}/`;
    setText($('museumLicense'), `CC BY-SA ${photo.license}`);
    $('photoSkull').setAttribute('aria-pressed', String(state.photo === 0));
    $('photoFeet').setAttribute('aria-pressed', String(state.photo === 1));
    renderZoom();
  }

  function renderZoom() {
    $('photoZoom').value = state.zoom;
    const value = `${state.zoom.toFixed(1)}×`;
    $('photoZoom').setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${state.zoom} 倍` : `${state.zoom} times`);
    setText($('photoZoomValue'), value);
    const image = $('museumImage');
    image.style.setProperty('--photo-zoom', state.zoom);
    image.style.setProperty('--photo-origin', state.photo ? '81% 40%' : '26% 36%');
  }

  function renderOverlay() {
    const value = Math.round(state.overlay * 100);
    outlineInput.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `百分之${value}` : `${value} percent`);
    setText($('outlineOutput'), `${value}%`);
    drawing?.refresh();
  }

  function clearSpeechNotice() {
    speechRequest++;
    for (const notice of notices) notice.hidden = true;
  }

  function hear(text, notice) {
    clearSpeechNotice();
    const request = speechRequest;
    Lab.unhalt();
    Lab.speak(text, { onend: ok => {
      if (ok || request !== speechRequest || Lab.speechHalted()) return;
      setText(notice, words.voiceError);
      notice.hidden = false;
    } });
  }

  const textRows = pairs => pairs.flatMap(({en,zh}) => [[en,'en'],[zh,'zh']]);
  Lab.readAll(() => [
    ...textRows(Object.values(words)),
    ...textRows(Object.values(stageGuides)),
    ...textRows(Object.values(traits).map(trait => trait.name)),
    ...textRows(records.flatMap(record => [record.name, record.motion, ...Object.values(record.observations).map(item => item.text)])),
    ...textRows([...records.map(bandLabel), ...ancient.map(shortBandLabel)]),
    ...['52', '46', '40', '34'].flatMap(tick => [[tick, 'en'], [tick, 'zh']]),
    ...textRows(photos.flatMap(photo => [photo.caption, photo.alt])),
    ...photos.flatMap(photo => ['en','zh'].map(lang => [`CC BY-SA ${photo.license}`,lang])),
    ...textRows([...document.querySelectorAll('.whale-lesson [data-nav]')].map(node => pair(node.dataset.nav, node.dataset.navZh))),
    ...[...document.querySelectorAll('.whale-lesson [data-zh],.whale-hero [data-zh]')].flatMap(node =>
      [[node.dataset.en || node.textContent,'en'],[node.dataset.zh,'zh']])
  ]);
  if (Lab.collectAll) {
    Lab.registerPool(textRows([
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...quiz.flatMap(item => [
        item.q, ...item.options, item.explain,
        pair(Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh)
      ])
    ]));
  }

  Lab.ready(() => {
    buildRows();
    ageInput.addEventListener('input', () => selectAge(ageInput.value === '19' ? 0 : 52 - Number(ageInput.value)));
    $('todayButton').addEventListener('click', () => selectAge(0));
    $('hearAge').addEventListener('click', () => {
      const date = state.age ? ageText(state.age) : L(bandLabel(living));
      // Keep the live utterance distinct from the static dates in quiz options.
      hear(Lab.lang === 'zh' ? `游标指向${date}。` : `The time cursor is at ${date}.`, $('ageSpeechNotice'));
    });
    $('motionToggle').addEventListener('click', () => { state.animated = !state.animated; renderScene(); });
    outlineInput.addEventListener('input', () => { state.overlay = Number(outlineInput.value) / 100; renderOverlay(); });
    $('inferToggle').addEventListener('click', () => { state.infer = !state.infer; clearSpeechNotice(); renderScene(); });
    $('hearNote').addEventListener('click', () => hear(L(activeNote), $('speechNotice')));
    motionPreference.addEventListener('change', event => {
      state.animated = !event.matches;
      renderScene();
    });
    stage.addEventListener('dragover', event => {
      if (!draggingTrait) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    });
    stage.addEventListener('drop', event => {
      if (!draggingTrait) return;
      event.preventDefault();
      inspectTrait(draggingTrait);
      draggingTrait = null;
    });
    for (const [id,key] of [['leftRecord','left'],['rightRecord','right'],['compareTrait','compare']]) {
      $(id).addEventListener('change', event => {
        state[key] = event.target.value;
        renderComparison();
      });
    }
    for (const [index,id] of ['photoSkull','photoFeet'].entries()) {
      $(id).addEventListener('click', () => {
        if (state.photo === index) return;
        state.photo = index;
        state.zoom = 1;
        renderPhoto();
      });
    }
    $('photoZoom').addEventListener('input', event => { state.zoom = Number(event.target.value); renderZoom(); });
    drawing = WhaleDrawing($('whaleCanvas'), () => ({
      id: state.record?.id, overlay: state.overlay, infer: state.infer, animated: state.animated, pins: stagePins.children
    }));
    for (const side of ['left','right']) {
      comparisonDrawings[side] = WhaleDrawing($(`${side}Sketch`), () => comparisonScene(side), { comparison: true });
    }
    const quizHost = $('whaleQuiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const question = quizHost.querySelector('.qtext');
    question.tabIndex = -1;
    quizHost.querySelector('.feedback').setAttribute('role', 'status');
    quizHost.querySelector('.explain').setAttribute('aria-live', 'polite');
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt') && event.detail === 0) quizHost.querySelector('.qnext').focus();
      if (event.target.matches('.qnext')) question.focus();
    });
    Lab.onLang(() => {
      renderScene();
      renderOverlay();
      renderComparisonOptions();
      renderComparison();
      renderPhoto();
      clearSpeechNotice();
      const footerUnit = document.querySelector('.lab-footer > p');
      if (footerUnit) setText(footerUnit, words.footerUnit);
      for (const [selector, label] of [['.lab-voice', words.voice], ['.lab-theme', Lab.UI.theme]]) {
        const control = document.querySelector(selector);
        if (!control) continue;
        control.title = L(label);
        control.setAttribute('aria-label', L(label));
      }
    });
  });
})();
