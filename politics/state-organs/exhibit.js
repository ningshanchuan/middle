const $ = Lab.$;
const $$ = Lab.$$;
const L = Lab.L;

Object.assign(Lab.UI.std, pair('Chinese textbook unit', '对应教材'));
Object.assign(Lab.UI.note, pair('Diagrams are simplified schematics for learning.', '图示为帮助理解的简化示意图。'));

const escapeText = text => String(text).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

// Using the site’s translation attributes keeps these elements stable when the language changes.
const translated = (tag, value, attrs = '') =>
  `<${tag} ${attrs} data-zh="${escapeText(value.zh)}">${escapeText(value.en)}</${tag}>`;
const ordinal = (index, total) => Lab.fmt(pair('Stage {n} of {t}', '第 {n} 步，共 {t} 步'), { n: index + 1, t: total });

function showPanel(panels, index) {
  panels.forEach((panel, i) => {
    const visible = index == null || i === index;
    panel.classList.toggle('current', visible);
    panel.setAttribute('aria-hidden', String(!visible));
    panel.inert = !visible;
  });
}

function press(buttons, index) {
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
}

// Inactive cards reserve space. Expose every card to the transcript collector in a temporary copy.
function registerPanels(host, items, prepare) {
  Lab.registerPoolBlocks(() => host, items, (copy, nodes) => {
    copy.replaceChildren(...nodes.map(node => node.cloneNode(true)));
    showPanel([...copy.children]);
    if (prepare) prepare(copy);
  });
}

function mountLaw() {
  const root = $('#law');
  const readout = $('#lawValue');
  const range = $('#lawR');
  const play = $('#lawPlay');
  const deck = $('#lawCard');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 2;
  let timer;
  let inView = false;
  let playing = !reducedMotion.matches;
  $('#lawStops').innerHTML = LAW.map(({label}) => translated('button', label, 'type="button" class="organ-control"')).join('');
  deck.innerHTML = LAW.map(({actor, title, text}) => `<article class="law-sheet">
    ${translated('p', actor, 'class="organ-kicker"')} ${translated('h3', title)}
    ${text.map(paragraph => translated('p', paragraph)).join('')}
  </article>`).join('');
  const panels = [...deck.children];
  const stops = $$('#lawStops button');
  const [prev, next] = [$('#lawPrev'), $('#lawNext')];

  function render() {
    range.value = step + 1;
    range.setAttribute('aria-valuetext', `${ordinal(step, LAW.length)}. ${L(LAW[step].label)}`);
    readout.value = `${step + 1} / ${LAW.length}`;
    play.textContent = L(playing
      ? pair('Pause', '暂停')
      : step === LAW.length - 1 ? pair('Replay', '重播') : pair('Play', '播放'));
    prev.disabled = step === 0;
    next.disabled = step === LAW.length - 1;
    deck.setAttribute('aria-live', playing ? 'off' : 'polite');
    press(stops, step);
    showPanel(panels, step);
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || !inView || document.hidden) return;
    timer = setTimeout(() => {
      step++;
      playing = step < LAW.length - 1;
      render();
      schedule();
    }, 5500);
  }

  function seek(index) {
    playing = false;
    step = index;
    render();
    schedule();
  }

  range.oninput = () => seek(Number(range.value) - 1);
  stops.forEach((button, index) => { button.onclick = () => seek(index); });
  prev.onclick = () => seek(step - 1);
  next.onclick = () => seek(step + 1);
  play.onclick = () => {
    playing = !playing;
    if (playing && step === LAW.length - 1) step = 0;
    render();
    schedule();
  };
  reducedMotion.addEventListener('change', event => { if (event.matches) seek(step); });
  document.addEventListener('visibilitychange', schedule);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }, { threshold: 0.19 });
  observer.observe(root);

  Lab.onLang(render);
  registerPanels(deck, () => panels.map(panel => [panel]));
  Lab.registerPool(() => ['en', 'zh'].flatMap(lang =>
    LAW.map(({label}) => [label[lang], lang])));
}

const BRANCH = ['council', 'supervision', 'court', 'procuratorate'];
const ORGAN_KEYS = ['npc', 'president', ...BRANCH];

function mountDiagram() {
  const deck = $('#organDetail');
  const entries = { ...ORGANS, ...RELATIONS };
  const keys = Object.keys(entries);
  const organButton = key => `<button type="button" class="organ-node" data-organ="${key}">
    ${translated('span', ORGANS[key].name)}${translated('small', ORGANS[key].role)}
  </button>`;
  $('#organTop').innerHTML = organButton('npc') +
    translated('p', pair('elects', '选举产生'), 'class="elect-link"') + organButton('president');
  $('#organBranch').innerHTML = BRANCH.map(organButton).join('');
  $('#relationRow').innerHTML = Object.entries(RELATIONS).map(([key, {direction, name, role}]) =>
    `<button type="button" class="organ-control relation-control" data-organ="${key}">
      <span class="relation-arrow" aria-hidden="true">${direction}</span>
      ${translated('span', name)}${translated('small', role, 'class="organ-sr"')}
    </button>`).join('');
  deck.innerHTML = keys.map(key => {
    const { name, role, facts, pinyin } = entries[key];
    return `<article class="organ-profile">
      ${translated('p', role, 'class="organ-kicker"')}${translated('h3', name)}
      ${pinyin ? `<p class="organ-pinyin" lang="zh-Latn" data-noread>${pinyin}</p>` : ''}
      <ul>${facts.map(fact => translated('li', fact)).join('')}</ul>
    </article>`;
  }).join('');
  const panels = [...deck.children];
  const buttons = $$('#explore button[data-organ]');
  function choose(key) {
    showPanel(panels, keys.indexOf(key));
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.organ === key)));
    $('#explore').dataset.relation = RELATIONS[key] ? key : '';
  }
  buttons.forEach(button => { button.onclick = () => choose(button.dataset.organ); });
  choose('npc');
  registerPanels(deck, () => panels.map(panel => [panel]));
}

function mountCases() {
  const deck = $('#caseDeck');
  const range = $('#caseRange');
  const value = $('#caseValue');
  const tabs = $('#caseTabs');
  tabs.innerHTML = STORIES.map(({name}) => translated('button', name, 'type="button" class="organ-control"')).join('');
  deck.innerHTML = STORIES.map(({name, scene, steps}) => `<article class="case-sheet">
    ${translated('h3', name, 'class="organ-sr"')}${translated('p', scene, 'class="case-scene"')}
    <ol class="case-route">${steps.map(({label, actor}) =>
      `<li><button type="button" class="organ-node">${translated('span', label)}${translated('small', actor)}</button></li>`).join('')}</ol>
    <div class="panel-stack case-reasons" aria-live="polite">${steps.map(({reason}) => translated('p', reason)).join('')}</div>
  </article>`).join('');
  const cases = [...deck.children];
  const buttons = [...tabs.children];
  let active = 0;
  let step = 0;

  function render() {
    const story = STORIES[active];
    const current = cases[active];
    range.max = story.steps.length;
    range.value = step + 1;
    range.setAttribute('aria-valuetext', `${ordinal(step, story.steps.length)}. ${L(story.steps[step].label)}`);
    value.value = `${step + 1} / ${story.steps.length}`;
    press(buttons, active);
    showPanel(cases, active);
    press($$('.case-route button', current), step);
    showPanel([...$('.case-reasons', current).children], step);
  }

  buttons.forEach((button, index) => { button.onclick = () => { active = index; step = 0; render(); }; });
  cases.forEach(current => $$('.case-route button', current).forEach((button, index) => {
    button.onclick = () => { step = index; render(); };
  }));
  range.oninput = () => { step = Number(range.value) - 1; render(); };
  Lab.onLang(render);
  registerPanels(deck, () => cases.map(current => [current]), copy => {
    showPanel([...$('.case-reasons', copy).children]);
  });
  Lab.registerPool(() => ['en', 'zh'].flatMap(lang => STORIES.flatMap(({name, steps}) =>
    [name[lang], ...steps.flatMap(({actor, label}) => [actor[lang], label[lang]])].map(text => [text, lang]))));
}

function mountComparison() {
  $('#comparisonRows').innerHTML = COMPARISON.map(([title, china, us]) => `<article class="comparison-row">
    ${translated('h3', title)}
    <div class="compare-lead">
      <div>${translated('h4', pair('China', '中国'))}${translated('p', china)}</div>
      <div>${translated('h4', pair('United States', '美国'))}${translated('p', us)}</div>
    </div>
  </article>`).join('');
}

function mountPlaces() {
  $$('[data-open-place]').forEach(button => {
    button.onclick = async event => {
      if (!window.LabGaz) return;
      event.stopPropagation();
      await LabGaz.ready;
      LabGaz.open(button.dataset.openPlace, button);
      focusPopup($('.pl-card'), '.pl-x', button);
    };
  });
}

function focusPopup(popup, closeSelector, trigger) {
  if (!popup) return;
  $(closeSelector, popup).focus();
  const onClose = new MutationObserver(() => {
    if (popup.isConnected) return;
    onClose.disconnect();
    if (trigger.isConnected) trigger.focus({ preventScroll: true });
  });
  onClose.observe(document.body, { childList: true });
}

function prepareGallery(gallery) {
  $$('.lp-card', gallery).forEach((card, index) => {
    const thumbnail = $('.lp-imgwrap', card);
    if (thumbnail.querySelector('.thumbnail-open')) return;
    const photo = PHOTOS[index];
    const action = photo.type === 'youtube' ? pair('Play video', '播放视频') : pair('Enlarge photo', '放大照片');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'thumbnail-open';
    button.setAttribute('aria-label', `${L(action)}. ${L(photo)}`);
    button.addEventListener('click', () => {
      requestAnimationFrame(() => focusPopup($('.lp-view'), '.x', button));
    });
    thumbnail.append(button);
  });
}

function keepCreditsUnread() {
  const selector = '.lp-credit, .pl-cr';
  const exclude = node => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches(selector)) node.dataset.noread = '';
    $$(selector, node).forEach(credit => { credit.dataset.noread = ''; });
  };
  const observer = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(exclude)));
  observer.observe(document.body, { childList: true, subtree: true });
  exclude(document.body);
}

function enableSortKeys(sort) {
  const tuneControls = () => {
    $$('.pool .chip, .bin', sort).forEach(control => {
      control.tabIndex = 0;
      control.setAttribute('role', 'button');
    });
    $$('.bin .chip[role="button"]', sort).forEach(chip => {
      chip.removeAttribute('tabindex');
      chip.removeAttribute('role');
    });
    $('.result', sort)?.setAttribute('role', 'status');
  };
  sort.addEventListener('keydown', event => {
    const control = event.target.closest('.pool .chip, .bin');
    if (event.target !== control || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    control.click();
  });
  new MutationObserver(tuneControls).observe(sort, { childList: true, subtree: true });
  tuneControls();
}

function mountBuildPractice() {
  const board = $('#buildBoard');
  const order = Lab.shuffle([...ORGAN_KEYS]);
  const placed = new Set();
  const picks = Array(Object.keys(RELATIONS).length).fill(null);
  let selected;
  let message;

  board.innerHTML = `<div class="build-pool">${order.map(key =>
    translated('button', ORGANS[key].name, `type="button" class="organ-control" draggable="true" data-card="${key}"`)).join('')}</div>
    <div class="build-slots">${ORGAN_KEYS.map(key =>
    `<button type="button" class="organ-node build-slot" data-slot="${key}"></button>`).join('')}</div>
    <div class="build-arrows">${Object.values(RELATIONS).map(({name}, i) =>
    `<div>${translated('p', name)}<div class="build-directions">${['↑', '↓'].map(direction =>
    `<button type="button" class="organ-control arrow-control" data-index="${i}" data-direction="${direction}">${direction}</button>`).join('')}</div></div>`).join('')}</div>
    <p class="build-status" role="status"></p><button type="button" class="organ-control build-reset"></button>`;
  const cards = $$('[data-card]', board);
  const slots = $$('[data-slot]', board);
  const directions = $$('[data-direction]', board);
  const reset = $('.build-reset', board);
  const done = () => placed.size === ORGAN_KEYS.length && Object.values(RELATIONS).every(({direction}, i) => picks[i] === direction);

  function render() {
    cards.forEach(card => {
      card.setAttribute('aria-pressed', String(card.dataset.card === selected));
      card.disabled = placed.has(card.dataset.card);
    });
    slots.forEach(slot => {
      const key = slot.dataset.slot;
      slot.textContent = L(placed.has(key) ? ORGANS[key].name : ORGANS[key].role);
      slot.setAttribute('aria-disabled', String(placed.has(key)));
    });
    directions.forEach(button => {
      const index = Number(button.dataset.index);
      const direction = button.dataset.direction;
      const relation = Object.values(RELATIONS)[index];
      button.setAttribute('aria-pressed', String(picks[index] === direction));
      button.setAttribute('aria-label', `${L(relation.name)} ${L(direction === '↑' ? pair('up', '向上') : pair('down', '向下'))}`);
    });
    $('.build-status', board).textContent = L(done()
      ? pair('★ Map complete', '★ 关系图完成')
      : message || pair('Select or drag a card to start.', '选择或拖动一张卡片开始。'));
    reset.textContent = L(done() ? pair('Build again', '重新搭建') : pair('Show the map', '查看完整关系图'));
  }

  function place(key, slot) {
    if (!ORGAN_KEYS.includes(key) || placed.has(slot.dataset.slot) || placed.has(key)) return;
    if (key === slot.dataset.slot) {
      placed.add(key);
      selected = undefined;
      message = ORGANS[key].name;
      slot.focus({ preventScroll: true });
    } else {
      message = pair('Try a slot with a different role.', '试试另一项职责对应的位置。');
    }
    render();
  }

  cards.forEach(card => {
    card.onclick = () => { selected = card.dataset.card; render(); };
    card.ondragstart = event => event.dataTransfer.setData('text/plain', card.dataset.card);
  });
  slots.forEach(slot => {
    slot.onclick = () => place(selected, slot);
    slot.ondragover = event => event.preventDefault();
    slot.ondrop = event => { event.preventDefault(); place(event.dataTransfer.getData('text/plain'), slot); };
  });
  directions.forEach(button => { button.onclick = () => {
    const index = Number(button.dataset.index);
    const relation = Object.values(RELATIONS)[index];
    picks[index] = button.dataset.direction;
    message = picks[index] === relation.direction ? relation.role : pair('Try the other direction.', '试试另一个方向。');
    render();
  }; });
  reset.onclick = () => {
    if (done()) {
      placed.clear();
      picks.fill(null);
      message = undefined;
    } else {
      ORGAN_KEYS.forEach(key => placed.add(key));
      Object.values(RELATIONS).forEach(({direction}, i) => { picks[i] = direction; });
    }
    selected = undefined;
    render();
  };
  Lab.onLang(render);
}

const chineseLinks = {
  'civil-text': 'https://tjca.miit.gov.cn/zwgk/zcwj/flfg/art/2020/art_20cf1a2e1b854924b5caa744c8045d1f.html',
  'constitution-cn': 'https://www.mofcom.gov.cn/xxgcxjpxsdzgtsshzysx/zywj/art/2018/art_45c1e16fe351469090d53e63178268c8.html',
};
const englishLinks = Object.fromEntries(Object.keys(chineseLinks).map(id => [id, document.getElementById(id).href]));

Lab.ready(() => {
  mountLaw();
  mountDiagram();
  mountCases();
  mountComparison();
  mountBuildPractice();
  mountPlaces();
  LabPhotos.render('#gallery', PHOTOS, { fold: false });
  keepCreditsUnread();
  Lab.quiz($('#quiz'), QUIZ, { count: 10 });
  const sort = $('#sort');
  Lab.sort(sort, SORT);
  enableSortKeys(sort);
  $$('.organ-deeper').forEach(details => {
    Lab.registerPoolBlocks(() => details, [null], copy => {
      copy.open = true;
      copy.replaceChildren(...[...details.children].map(child => child.cloneNode(true)));
    });
  });
});

Lab.onLang(lang => {
  $$('[data-label-zh],[data-alt-zh]').forEach(el => {
    const attr = el.hasAttribute('data-label-zh') ? 'aria-label' : 'alt';
    const zh = el.getAttribute(attr === 'alt' ? 'data-alt-zh' : 'data-label-zh');
    el.dataset.originalLabel ??= el.getAttribute(attr);
    el.setAttribute(attr, lang === 'zh' ? zh : el.dataset.originalLabel);
  });
  for (const id of Object.keys(chineseLinks)) {
    document.getElementById(id).href = lang === 'zh' ? chineseLinks[id] : englishLinks[id];
  }
  // The shared gallery rebuilds on a language change.
  queueMicrotask(() => {
    prepareGallery($('#gallery'));
    window.LabPinyin?.refresh();
  });
});

Lab.readAll(() => PHOTOS.flatMap(photo => ['en', 'zh'].map(lang => [photo[lang], lang])));
Lab.registerPool(() => ['en', 'zh'].flatMap(lang => SORT.items.map(item => [item[lang], lang])));
