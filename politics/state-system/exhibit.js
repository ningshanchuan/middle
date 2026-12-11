(() => {
  const { $, $$, L } = Lab;
  const escape = text => text.replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const words = ({ en, zh }) => `<span data-zh="${escape(zh)}">${escape(en)}</span>`;
  const row = (text, tag) => `<${tag}>${words(text)}</${tag}>`;
  const wrap = html => `<div class="stack-layer" inert>${html}</div>`;
  const speakText = (item, key, lang) =>
    [item.name[lang], item.job[lang], ...item.facts[lang], WORKED[key][lang]].map(text =>
      /[.!?。！？]$/.test(text) ? text : text + (lang === 'zh' ? '。' : '.')).join(lang === 'zh' ? '' : ' ');

  function showLayer(host, index) {
    [...host.children].forEach((layer, i) => { layer.inert = i !== index; });
  }

  function press(buttons, index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function wireRange(range, output, size, select, getLabel) {
    const move = index => {
      range.value = index + 1;
      range.setAttribute('aria-valuetext', L(getLabel(index)) + ', ' + (index + 1) + ' / ' + size);
      output.value = (index + 1) + ' / ' + size;
    };
    range.addEventListener('input', () => select(+range.value - 1));
    return move;
  }

  const PLAY = o('Play animation', '播放动画');
  const PAUSE = o('Pause animation', '暂停动画');

  function mountFlow() {
    const scene = $('.power');
    const path = $('#flow');
    const cards = $('#flCard');
    const previous = $('#flPrev');
    const next = $('#flNext');
    const play = $('#flPlay');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let stage = 0;
    let timer = null;
    let visible = false;
    let playing = !motion.matches;
    path.innerHTML = FLOW.map((step, i) => `<li><button class="flow-node" type="button" aria-controls="flCard">
      <span class="flow-number" aria-hidden="true">${i + 1}</span>
      <span class="flow-name">${words(step.name)}</span>
      <span class="flow-verb">${words(step.verb)}</span>
    </button></li>`).join('');
    cards.innerHTML = FLOW.map(step => wrap(row(step.name, 'h2') + row(step.text, 'p'))).join('');
    const nodes = $$('button', path);
    const readout = wireRange($('#flR'), $('#flYear'), FLOW.length, stopAt, i => FLOW[i].name);

    function render() {
      press(nodes, stage);
      showLayer(cards, stage);
      readout(stage);
      previous.disabled = stage === 0;
      next.disabled = stage === FLOW.length - 1;
    }

    function syncPlayback() {
      clearInterval(timer);
      const running = playing && visible && !document.hidden;
      scene.classList.toggle('is-playing', running);
      play.textContent = L(playing ? PAUSE : PLAY);
      if (running) {
        timer = setInterval(() => {
          stage = (stage + 1) % FLOW.length;
          render();
        }, 3500);
      }
    }

    function stopAt(index) {
      playing = false;
      stage = index;
      syncPlayback();
      render();
    }

    nodes.forEach((node, i) => { node.onclick = () => stopAt(i); });
    previous.onclick = () => stopAt(stage - 1);
    next.onclick = () => stopAt(stage + 1);
    play.onclick = () => {
      playing = !playing;
      syncPlayback();
    };
    // Freeze the scene while a student uses keys to inspect a step.
    [...nodes, $('#flR'), previous, next].forEach(control => {
      control.addEventListener('focus', () => { if (playing) stopAt(stage); });
    });
    motion.addEventListener('change', () => { if (motion.matches) stopAt(stage); });
    document.addEventListener('visibilitychange', syncPlayback);
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      syncPlayback();
    }, { threshold: 0.25 });
    watch.observe(scene);
    render();
    Lab.onLang(() => {
      play.textContent = L(playing ? PAUSE : PLAY);
      readout(stage);
    });
  }

  const SYSTEM_KEYS = Object.keys(ITEMS);
  const EXAMPLE = o('In practice', '实例');

  function mountSystems() {
    const chart = $('#sys');
    const panel = $('#info');
    const details = $('#systemDetail');
    const factsPanel = $('#systemFacts');
    chart.innerHTML = Object.entries(BOX).map(([group, info]) => `<div class="system-group" data-group="${group}">
      ${row(info.name, 'h3')}${row(info.clue, 'p')}
      <div class="system-nodes">${SYSTEM_KEYS.filter(k => ITEMS[k].slot === group).map(k =>
        `<button class="system-node" type="button" data-system="${k}" aria-controls="info">${words(ITEMS[k].short)}</button>`).join('')}</div>
    </div>`).join('');
    details.innerHTML = SYSTEM_KEYS.map(k => {
      const item = ITEMS[k];
      const pinyin = item.cn.split(' · ')[1];
      return wrap(`<p class="system-tag">${words(item.tag)}</p>${row(item.name, 'h3')}
        <p class="pronunciation" lang="zh-Latn" data-noread>${escape(pinyin)}</p>
        ${row(item.job, 'p')}
        <h4>${words(EXAMPLE)}</h4>${row(WORKED[k], 'p')}
        <button class="speak ex-btn" type="button" data-system-read="${k}">${words(Lab.UI.listen)}</button>`);
    }).join('');
    factsPanel.innerHTML = SYSTEM_KEYS.map(k => {
      const item = ITEMS[k];
      const facts = item.facts.en.map((fact, i) => row(o(fact, item.facts.zh[i]), 'li')).join('');
      return wrap(`<ul>${facts}</ul>
        <p class="recap">${words(item.rhyme)}</p>${row(item.mix, 'p')}`);
    }).join('');
    $('#systemDeeper').open = matchMedia('(width > 980px)').matches;
    const buttons = $$('button', chart);
    const select = index => {
      press(buttons, index);
      showLayer(details, index);
      showLayer(factsPanel, index);
      panel.scrollTop = 0;
    };
    buttons.forEach((button, i) => { button.onclick = () => select(i); });
    $$('[data-system-read]', details).forEach(button => {
      button.onclick = () => {
        const key = button.dataset.systemRead;
        Lab.speak(speakText(ITEMS[key], key, Lab.lang));
      };
    });
    select(0);
  }

  const CATEGORY = [o('Non-public sector', '非公有制经济'), o('Public sector', '公有制经济')];
  const SELECTED = o('Selected example', '当前示例');

  function mountOwnership() {
    const scenes = $('#ownScenes');
    const sectors = $$('[data-sector]');
    let current = 0;
    scenes.innerHTML = OWNERS.map(example => wrap(`<div class="owner-scene">
      <div class="owner-symbol" aria-hidden="true">${example.shape}</div>
      <div>${row(example.name, 'h3')}${row(example.owner, 'p')}</div>
    </div>`)).join('');
    sectors.forEach(sector => sector.insertAdjacentHTML('beforeend',
      `<span class="sector-state">${words(SELECTED)}</span>`));
    const readout = wireRange($('#ownRange'), $('#ownValue'), OWNERS.length, select, index => {
      const example = OWNERS[index], category = CATEGORY[example.sector];
      return o(example.name.en + ' · ' + category.en, example.name.zh + ' · ' + category.zh);
    });
    function select(index) {
      current = index;
      showLayer(scenes, index);
      readout(index);
      sectors.forEach(sector => {
        const selected = +sector.dataset.sector === OWNERS[index].sector;
        sector.classList.toggle('is-selected', selected);
        $('.sector-state', sector).inert = !selected;
      });
    }
    select(0);
    Lab.onLang(() => readout(current));
  }

  function mountCases() {
    const scene = $('#caseScenes');
    const analysis = $('#caseDetails');
    const switcher = $('#caseSwitch');
    scene.innerHTML = STORIES.map(story => wrap(`<div class="case-story">
      ${row(story.title, 'h3')}${row(story.story, 'p')}
      <ol class="case-path">${story.path.map(stop => row(stop, 'li')).join('')}</ol>
    </div>`)).join('');
    analysis.innerHTML = STORIES.map(story => wrap(`<div class="case-analysis">
      ${row(ITEMS[story.system].name, 'h3')}${row(story.reason, 'p')}
    </div>`)).join('');
    switcher.innerHTML = STORIES.map(story =>
      `<button class="ex-btn" type="button" aria-controls="caseScenes caseDetails">${words(story.label)}</button>`).join('');
    const buttons = $$('button', switcher);
    const select = index => {
      press(buttons, index);
      showLayer(scene, index);
      showLayer(analysis, index);
    };
    buttons.forEach((button, i) => { button.onclick = () => select(i); });
    select(0);
  }

  const PLACES = {
    greathall: o('Great Hall of the People', '人民大会堂'),
    cppcc: o('CPPCC offices', '全国政协机关'),
    lhasa: o('Lhasa', '拉萨'),
    shilincounty: o('Shilin Yi Autonomous County', '石林彝族自治县'),
    xipuvillage: o('Xipu Village', '西浦村'),
    changning: o('Changning County', '昌宁县'),
    guilin: o('Guilin', '桂林'),
    shenzhen: o('Shenzhen', '深圳')
  };

  function mountPlaces() {
    const atlas = $('#lesson-map .lab-atlas');
    const practice = $('#mapPractice');
    const links = $('#placeLinks');
    links.innerHTML = Object.entries(PLACES).map(([id, name]) =>
      `<button class="ex-btn" type="button" data-map-place="${id}" aria-haspopup="dialog">${words(name)}</button>`).join('');
    links.onclick = async event => {
      const button = event.target.closest('[data-map-place]');
      if (!button || !window.LabGaz) return;
      event.stopPropagation();
      await LabGaz.ready;
      LabGaz.open(button.dataset.mapPlace, button);
      const card = $('.pl-card');
      if (!card) return;
      $('.pl-x', card).focus({ preventScroll: true });
      const restoreFocus = new MutationObserver(() => {
        if (card.isConnected) return;
        restoreFocus.disconnect();
        if (document.activeElement === document.body) button.focus({ preventScroll: true });
      });
      restoreFocus.observe(document.body, { childList: true });
    };
    const decorate = () => {
      const map = $('.lm-stage canvas', atlas);
      if (map) {
        map.setAttribute('aria-describedby', 'mapCaption');
        const info = $('.lm-info', atlas);
        info.tabIndex = 0;
        info.setAttribute('aria-label', L(o('Place information', '地点介绍')));
      }
      practice.disabled = !$('button[data-m="quiz"]', atlas);
      $$('.lp-credit', atlas).forEach(credit => { credit.dataset.noread = ''; });
    };
    new MutationObserver(decorate).observe(atlas, { childList: true, subtree: true });
    practice.onclick = () => {
      $('button[data-m="quiz"]', atlas)?.click();
      $('#lesson-map').scrollIntoView();
      $('.lm-tabs [data-m="explore"]', atlas)?.focus({ preventScroll: true });
    };
  }

  function mountGallery() {
    const gallery = $('#gallery');
    const zoom = $('#hallZoom');
    const cover = { ...PHOTOS[0], src: $('img', zoom).getAttribute('src') };
    zoom.onclick = () => {
      LabPhotos.open(cover);
      $('.lp-view .x').focus();
    };
    LabPhotos.render(gallery, PHOTOS, { fold: false });
    const decorate = () => {
      $$('.lp-credit', gallery).forEach(credit => { credit.dataset.noread = ''; });
      $$('.lp-card', gallery).forEach(card => {
        const picture = $('.lp-imgwrap', card);
        if (picture.classList.contains('lp-yt')) return;
        picture.tabIndex = 0;
        picture.setAttribute('role', 'button');
        picture.setAttribute('aria-label', L(o('Enlarge: ', '放大：')) + $('.lp-cap b', card).textContent);
        picture.onkeydown = event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          picture.click();
          $('.lp-view .x')?.focus();
        };
      });
    };
    decorate();
    new MutationObserver(decorate).observe(gallery, { childList: true });
    // The shared viewer recreates its caption and credit when a new photo opens.
    let opener;
    document.addEventListener('click', event => {
      const trigger = event.target.closest('#hallZoom, #gallery .lp-card');
      if (trigger) opener = trigger === zoom ? zoom : $('.lp-imgwrap[tabindex]', trigger);
    }, true);
    const observeViewer = new MutationObserver(() => {
      const viewer = $('.lp-view');
      if (viewer) {
        const credit = $('.cap small', viewer);
        if (credit) credit.dataset.noread = '';
      } else if (opener) {
        if (document.activeElement === document.body) opener.focus({ preventScroll: true });
        opener = null;
      }
      const placeCredit = $('.pl-card .pl-cr');
      if (placeCredit) placeCredit.dataset.noread = '';
    });
    // Mark author credits in both the inline and enlarged views.
    observeViewer.observe(document.body, { childList: true, subtree: true });
  }

  function mountSort() {
    const host = $('#sort');
    Lab.sort(host, SORT);
    const prepare = () => {
      $$('.pool .chip', host).forEach(chip => {
        chip.tabIndex = 0;
        chip.setAttribute('role', 'button');
        chip.setAttribute('aria-pressed', 'false');
      });
      $$('.bin', host).forEach(bin => {
        bin.tabIndex = 0;
        bin.setAttribute('role', 'button');
        bin.setAttribute('aria-label', $('h4', bin).innerText);
      });
      $('.result', host).setAttribute('aria-live', 'polite');
    };
    host.addEventListener('keydown', event => {
      const choice = event.target.closest('.pool .chip, .bin');
      if (!choice || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      choice.click();
    });
    function updateCards() {
      $$('.chip', host).forEach(chip => {
        if (chip.classList.contains('good')) {
          chip.removeAttribute('tabindex');
          chip.removeAttribute('role');
          chip.removeAttribute('aria-pressed');
        } else {
          chip.setAttribute('aria-pressed', String(chip.classList.contains('sel')));
        }
      });
    }
    host.addEventListener('click', event => {
      if (event.target.closest('.sreset')) prepare();
      updateCards();
    });
    host.addEventListener('drop', updateCards);
    Lab.onLang(() => {
      $$('.bin', host).forEach(bin => bin.setAttribute('aria-label', $('h4', bin).innerText));
    });
    prepare();
  }

  const readRows = entries => entries.flatMap(entry => ['en', 'zh'].map(lang => [entry[lang], lang]));
  Lab.readAll(() => [
    ...readRows([
      PLAY, PAUSE, EXAMPLE, SELECTED, ...CATEGORY,
      ...Object.values(BOX).flatMap(box => [box.name, box.clue]),
      ...SYSTEM_KEYS.flatMap(key => {
        const item = ITEMS[key];
        return [item.short, item.tag, item.name, item.job, item.rhyme, item.mix, WORKED[key],
          ...item.facts.en.map((fact, i) => o(fact, item.facts.zh[i]))];
      }),
      ...FLOW.flatMap(step => [step.name, step.verb, step.text]),
      ...OWNERS.flatMap(example => [example.name, example.owner]),
      ...STORIES.flatMap(story => [story.label, story.title, story.story, ...story.path, story.reason]),
      ...Object.values(PLACES),
      ...PHOTOS, ...SORT.bins, ...SORT.items
    ]),
    ...SYSTEM_KEYS.flatMap(key => ['en', 'zh'].map(lang => [speakText(ITEMS[key], key, lang), lang])),
    ...$$('main [data-zh]').filter(el => !el.closest('[data-noread]')).flatMap(el =>
      readRows([o(el.dataset.en, el.dataset.zh)]))
  ]);

  Lab.ready(() => {
    Object.assign(Lab.UI.sortDone, o('★ All the cards are sorted.', '★ 卡片已全部归类。'));
    mountFlow();
    mountSystems();
    mountOwnership();
    mountCases();
    mountPlaces();
    mountGallery();
    mountSort();
    Lab.quiz($('#quiz'), QUIZ, { count: 10 });
  });
})();

