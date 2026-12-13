(() => {
  'use strict';

  const { $, $$ } = Lab;
  const L = Lab.L;
  const readings = new Map();
  const escape = value => String(value).replace(/[&<>"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[char]);
  function register(pair) {
    if (pair.en) readings.set('en:' + pair.en, [pair.en, 'en']);
    if (pair.zh) readings.set('zh:' + pair.zh, [pair.zh, 'zh']);
    return pair;
  }
  const text = pair => escape(L(register(pair)));
  const zhText = pair => escape(register(pair).zh);
  const group = (panels, active) => panels.forEach((panel, index) => {
    const inactive = index !== active;
    panel.inert = inactive;
    panel.toggleAttribute('data-ex-inactive', inactive);
  });
  const buttons = (labels, attr) => labels.map((label, i) =>
    `<button type="button" class="ex-button" ${attr}="${i}" aria-pressed="false">${text(label)}</button>`
  ).join('');
  const ranges = (id, label, max) => `<div class="ex-control-head">
    <label for="${id}">${text(label)}</label><output class="ex-step lab-readout" id="${id}Value" for="${id}"></output>
    </div><input id="${id}" type="range" min="1" max="${max}" step="1" value="1">`;
  const press = (controls, active) => controls.forEach((button, i) => button.setAttribute('aria-pressed', i === active));
  const onEnter = (el, fn) => el.addEventListener('click', fn);

  // Include closed reading cards and alternate examples in the recording catalogue.
  $$('main [data-zh]').forEach(el => {
    if (!el.closest('[data-noread]')) register(o(el.dataset.en || el.textContent, el.dataset.zh));
  });
  ORDER_SORT.items.forEach(register);
  ORDER_SORT.bins.forEach(register);
  Lab.readAll(() => [...readings.values()]);

  // The moving lines are a qualitative model. Level is a percentage of the demo range.
  const model = $('#riverModel');
  const level = $('#riverLevel');
  const motionButton = $('#riverMotion');
  const motionPref = matchMedia('(prefers-reduced-motion: reduce)');
  const mainFlow = register(o('Main arch only', '水只流过主拱'));
  const fullFlow = register(o('Main arch and small arches', '水流通过主拱和小拱'));
  const pauseWater = register(o('Pause water', '暂停水流'));
  const playWater = register(o('Play water', '播放水流'));
  let paused = motionPref.matches;
  let inView = true;
  function drawRiver() {
    const n = Number(level.value);
    const y = 170 - n * 0.66;
    $('#riverWater').style.transform = `translateY(${y}px)`;
    const side = y < 134;
    const status = side ? fullFlow : mainFlow;
    $('#riverValue').textContent = n + '%';
    level.setAttribute('aria-valuetext', n + '% · ' + L(status));
  }
  function drawMotion() {
    model.dataset.paused = String(paused || !inView);
    motionButton.textContent = L(paused ? playWater : pauseWater);
  }
  level.addEventListener('input', drawRiver);
  onEnter(motionButton, () => { paused = !paused; drawMotion(); });
  motionPref.addEventListener('change', event => { paused = event.matches; drawMotion(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { inView = entries[0].isIntersecting; drawMotion(); }).observe(model);
  }

  const methodsFor = keys => keys.length
    ? o(keys.map(key => METHODS[key][0].en).join(' + '), keys.join('＋'))
    : o('Direct explanation', '直接说明');
  const subjectLabel = o('Subject', '说明对象');
  const featureLabel = o('Feature', '特征');
  const methodLabel = o('Method', '方法');
  const effectLabel = o('Effect on the reader', '对读者的作用');
  const desc = (label, copy) => `<div><dt>${text(label)}</dt><dd>${text(copy)}</dd></div>`;

  // Initial focus is a worked example. Sentence selection only moves the spotlight.
  const passageHost = $('#hlM');
  const noteHost = $('#methodNote');
  const mnemonic = '定举数比，比分引摹。下定义、举例子、列数字、作比较、打比方、分类别、引资料、摹状貌。';
  const showEnglish = register(o('Show English text', '切换为英文短文'));
  const showChinese = register(o('Show Chinese text', '切换为中文短文'));
  readings.set('zh:' + mnemonic, [mnemonic, 'zh']);
  let passageIndex = 0;
  let lineIndex = PASSAGES[0].focus;
  let passageLanguage = null;
  let readingRun = 0;
  let readingLine = -1;
  function stopPassage() {
    readingRun++;
    readingLine = -1;
    Lab.stopSpeech();
    $$('.ex-is-reading', passageHost).forEach(el => el.classList.remove('ex-is-reading'));
  }
  function drawPassageControls() {
    const chinese = (passageLanguage || Lab.lang) === 'zh';
    const languageButton = $('#passageLanguage');
    languageButton.textContent = L(chinese ? showEnglish : showChinese);
    passageHost.dataset.passageLang = chinese ? 'zh' : 'en';
    press($$('[data-passage]', passageHost), passageIndex);
    group($$('[data-passage-panel]', passageHost), passageIndex);
    group($$('[data-note-panel]', noteHost), passageIndex);
    const lines = $$('[data-passage-panel]', passageHost)[passageIndex];
    press($$('[data-line]', lines), lineIndex);
    group($$('.ex-line-note', $$('[data-note-panel]', noteHost)[passageIndex]), lineIndex);
    $$('[data-line]', lines).forEach((line, i) => line.classList.toggle('ex-is-reading', i === readingLine));
  }
  function drawMethods() {
    passageHost.innerHTML = `<div class="ex-stack">${PASSAGES.map(passage =>
      `<article data-passage-panel>
        <h3>${text(passage.title)}</h3>
        <ol class="ex-sentences">${passage.lines.map(([line, keys], i) => `<li><button class="ex-sentence" type="button" data-line="${i}" aria-pressed="false">
          <span class="ex-bilingual-line"><span lang="en">${escape(register(line).en)}</span><span lang="zh-CN">${zhText(line)}</span></span>
          <span class="ex-tag">${text(methodsFor(keys))}</span>
        </button></li>`).join('')}</ol>
        <ul class="ex-vocab" data-nopy>${passage.words.map(([word, py, gloss]) =>
          `<li><b lang="zh-CN">${escape(word)}</b> <span data-noread>${escape(py)}</span> <span>${text(gloss)}</span></li>`
        ).join('')}</ul>
      </article>`).join('')}</div>
      <div class="ex-choices">${buttons(PASSAGES.map(p => p.title), 'data-passage')}</div>
      <div class="ex-choices ex-reading-buttons">
        <button class="ex-button" type="button" id="passageLanguage"></button>
        <button class="ex-button" type="button" id="readPassage">${text(o('Read aloud in Chinese', '朗读中文短文'))}</button>
        <button class="ex-button" type="button" id="stopPassage">${text(o('Stop reading', '停止朗读'))}</button>
      </div>`;
    noteHost.innerHTML = `<h3>${text(o('How the sentence works', '这一句怎样讲清楚'))}</h3>
      <div class="ex-stack">${PASSAGES.map(passage => `<div data-note-panel>
        <dl class="ex-model-terms">
          ${desc(subjectLabel, passage.title)}${desc(featureLabel, passage.features)}
        </dl>
        <div class="ex-stack" aria-live="polite">${passage.lines.map(([, keys, note]) => `<div class="ex-line-note">
          <dl class="ex-model-terms">${desc(methodLabel, methodsFor(keys))}${desc(effectLabel, note)}</dl>
        </div>`).join('')}</div></div>`).join('')}</div>`;
    $('#methodTerms').innerHTML = Object.values(METHODS).map(([title, definition]) => desc(title, definition)).join('');
    $$('[data-passage]', passageHost).forEach((button, i) => onEnter(button, () => {
      stopPassage();
      passageIndex = i;
      lineIndex = PASSAGES[i].focus;
      drawPassageControls();
    }));
    $$('[data-line]', passageHost).forEach(button => onEnter(button, () => {
      lineIndex = +button.dataset.line;
      drawPassageControls();
    }));
    onEnter($('#passageLanguage'), () => {
      passageLanguage = passageHost.dataset.passageLang === 'en' ? 'zh' : 'en';
      drawPassageControls();
    });
    onEnter($('#readPassage'), playPassage);
    onEnter($('#stopPassage'), stopPassage);
    drawPassageControls();
  }
  async function playPassage() {
    stopPassage();
    passageLanguage = 'zh';
    const run = readingRun;
    const lines = PASSAGES[passageIndex].lines;
    for (let i = 0; i < lines.length; i++) {
      if (run !== readingRun) return;
      while (run === readingRun && Lab.speechPaused()) {
        await new Promise(resolve => setTimeout(resolve, 150));
      }
      if (run !== readingRun) return;
      readingLine = i;
      drawPassageControls();
      const spoken = await new Promise(resolve => {
        if (!Lab.speak(lines[i][0].zh, { lang: 'zh', rate: 0.8, inner: true, onend: resolve })) resolve(false);
      });
      if (!spoken) break;
    }
    if (run === readingRun) {
      readingLine = -1;
      drawPassageControls();
    }
  }
  onEnter($('#mSay'), () => { stopPassage(); Lab.speak(mnemonic, { lang: 'zh', rate: 0.8 }); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && readingLine !== -1) stopPassage();
  });
  document.addEventListener('click', event => {
    if (event.target.closest('.lab-player [data-a="st"]')) stopPassage();
  });

  let scaleIndex = 1;
  function drawScale() {
    const host = $('#figFast');
    host.innerHTML = `<figcaption><h3>${text(o('Four lengths beside a 500 m dish', '把四个长度和500米反射面放在一起'))}</h3>
      <p>${text(o('Each bar uses the same scale. Select a length to see the difference from FAST.', '每条横条都用同一比例。选一个长度，看看与FAST相差多少。'))}</p></figcaption>
      <div class="ex-bars">${SCALE.map(([name, value], i) => `<button class="ex-bar" type="button" data-scale="${i}" aria-pressed="false">
        <span>${text(name)}</span><span class="ex-bar-track" aria-hidden="true"><span style="--bar:${value / 5}%"></span></span>
        <strong class="lab-readout">${text(o(value + ' m', value + '米'))}</strong></button>`).join('')}</div>
      <div class="ex-stack ex-result" aria-live="polite">${SCALE.map(([, value]) => {
        const diff = Math.round((500 - value) * 100) / 100;
        const copy = diff ? o(`500 − ${value} = ${diff} metres shorter than FAST’s dish.`, `500－${value}＝${diff}，比FAST的反射面短${diff}米。`)
          : o('FAST’s 500-metre dish is the reference length.', '以FAST整个反射面的500米为比较基准。');
        return `<p>${text(copy)}</p>`;
      }).join('')}</div>
      <details class="ex-details"><summary>${text(o('What do the 500 metres measure?', '500米量的是哪一段？'))}</summary>
        <p>${text(o('The chart shows the full dish width. At any moment, FAST shapes a section about 300 metres across for observing.', '图中比较的是整个反射面的宽度。FAST观测时，会调整其中约300米宽的区域。'))}</p>
        <p>${text(o('The dish is about 28 pitches in plan area. People often round that to 30.', '从上方看，反射面约相当于28个球场的面积，通常约说成30个。'))}</p></details>`;
    const choices = $$('[data-scale]', host);
    const results = $$('.ex-result > p', host);
    const update = () => { press(choices, scaleIndex); group(results, scaleIndex); };
    choices.forEach((button, i) => onEnter(button, () => { scaleIndex = i; update(); }));
    update();
  }

  const orders = o('Text to follow', '选择说明片段');
  const orderTitles = {
    空间: o('Space order', '空间顺序'),
    时间: o('Time order', '时间顺序'),
    逻辑: o('Logical order', '逻辑顺序')
  };
  const orderCases = [
    [ORDQ[1], [o('Meridian Gate','午门'), o('Gate & Hall of Supreme Harmony','太和门、太和殿'), o('Hall of Central Harmony','中和殿'), o('Hall of Preserving Harmony','保和殿')], o('South to north', '由南向北'), 'palace'],
    [ORDQ[0], [o('Hatch','孵化'), o('Feed and moult','进食、蜕皮'), o('Spin a cocoon','吐丝、结茧'), o('Emerge','羽化')], o('Earlier to later', '从前到后'), 'silk'],
    [ORDQ[2], [o('Observe','现象'), o('Identify the light','光的组成'), o('Explain scattering','散射原因'), o('Connect cause and effect','得出结论')], o('Observation to explanation', '从现象到解释'), 'sky'],
    [ORDQ[3], [o('Whole bridge','整座桥'), o('Main arch','主拱'), o('Small arches','小拱'), o('Railings','栏板')], o('Whole to parts', '从整体到局部'), 'bridge']
  ];
  let orderIndex = 0;
  let orderStep = 0;
  function drawOrder() {
    const host = $('#ordGame');
    host.innerHTML = `<div class="ex-stack">${orderCases.map(([item, labels, path, shape]) => `<figure data-order-panel>
      <div class="ex-route-head"><h3>${text(item.t)}</h3><span class="ex-tag">${text(path)}</span></div>
      <ol class="ex-route ex-route-${shape}">${labels.map((label, i) => `<li><button type="button" class="ex-stop" data-order-step="${i}" aria-pressed="false">
        <span class="ex-stop-icon" aria-hidden="true"></span><span>${text(label)}</span></button></li>`).join('')}</ol>
      <div class="ex-stack ex-route-text">${item.c.map(([zh, en]) => `<p>${text(o(en, zh))}</p>`).join('')}</div>
      <figcaption><b>${text(orderTitles[item.ty])}</b><p>${text(item.why)}</p></figcaption>
      </figure>`).join('')}</div>
      <p class="ex-hint">${text(o('Scrub along the route to follow each sentence.', '拖动滑块，沿着这条线一句一句读。'))}</p>
      ${ranges('orderRange', o('Position in the text', '读到第几步'), 4)}
      <div class="ex-choices" role="group" aria-label="${text(orders)}">${buttons(orderCases.map(([item]) => item.t), 'data-order')}</div>`;
    const slider = $('#orderRange');
    const panels = $$('[data-order-panel]', host);
    const choices = $$('[data-order]', host);
    function sync() {
      const panel = panels[orderIndex];
      press(choices, orderIndex);
      group(panels, orderIndex);
      press($$('[data-order-step]', panel), orderStep);
      group($$('.ex-route-text > p', panel), orderStep);
      slider.value = orderStep + 1;
      $('#orderRangeValue').textContent = (orderStep + 1) + ' / 4';
      slider.setAttribute('aria-valuetext', L(orderCases[orderIndex][1][orderStep]));
    }
    slider.addEventListener('input', () => { orderStep = +slider.value - 1; sync(); });
    choices.forEach((button, i) => onEnter(button, () => { orderIndex = i; orderStep = 0; sync(); }));
    $$('[data-order-step]', host).forEach(button => onEnter(button, () => { orderStep = +button.dataset.orderStep; sync(); }));
    sync();
  }

  let precisionIndex = 0;
  let keepWord = true;
  function drawPrecision() {
    const host = $('#delGame');
    const withLabel = o('With the word', '保留这个词');
    const withoutLabel = o('Without the word', '删去这个词');
    host.innerHTML = `<div class="ex-stack">${PRECISION.map(item => {
      const sentence = text(item.kept).replace(text(item.word), `<mark>${text(item.word)}</mark>`);
      return `<article data-precision-panel>
        <div class="ex-precision-sentence ex-stack">
          <p>${sentence}</p><p>${text(item.cut)}</p>
        </div>
        <div class="ex-precision-diagram">
          <div><h3>${text(withLabel)}</h3><p><span aria-hidden="true">${item.cue}</span> ${text(item.withWord)}</p></div>
          <div><h3>${text(withoutLabel)}</h3><p>${text(item.withoutWord)}</p></div>
        </div>
        <p class="ex-explanation">${text(item.reason)}</p>
      </article>`;
    }).join('')}</div>
      <div class="ex-word-control">
        <button class="ex-button ex-toggle" type="button" id="wordToggle" aria-pressed="true">${text(o('Keep the highlighted word', '保留高亮词语'))}</button>
        <p class="ex-hint">${text(o('Toggle the word to see how the claim changes.', '试着删去词语，看看说法怎样变化。'))}</p>
      </div>
      <div class="ex-choices">${buttons(PRECISION.map(item => item.topic), 'data-precision')}</div>`;
    const panels = $$('[data-precision-panel]', host);
    const choices = $$('[data-precision]', host);
    const toggle = $('#wordToggle');
    function sync() {
      press(choices, precisionIndex);
      group(panels, precisionIndex);
      group($$('.ex-precision-sentence > p', panels[precisionIndex]), keepWord ? 0 : 1);
      host.dataset.keepWord = String(keepWord);
      toggle.setAttribute('aria-pressed', String(keepWord));
    }
    onEnter(toggle, () => { keepWord = !keepWord; sync(); });
    choices.forEach((button, i) => onEnter(button, () => { precisionIndex = i; keepWord = true; sync(); }));
    sync();
  }

  let workshopIndex = 0;
  let useDetail = true;
  function drawWorkshop() {
    const host = $('#fmGame');
    const labelBefore = o('Plain sentence', '朴素的一句');
    const labelAfter = o('Sentence with the method', '用上说明方法');
    host.innerHTML = `<div class="ex-workshop-grid">
      <div class="ex-workshop-visual">
      <figure class="ex-window-photo" data-example-visual>
        <img src="yw-expository/window.jpg" alt="">
        <figcaption><span>${text(o('Through a window in Suzhou’s Lingering Garden', '透过苏州留园的八角窗'))}</span>
        <a href="https://commons.wikimedia.org/wiki/File:Through_the_octagonal_window_(6508372507).jpg" data-noread>kevinmcgill · CC BY-SA 2.0</a></figcaption>
      </figure>
      ${WORKSHOP.slice(1).map(item => `<div class="ex-workshop-detail" data-example-visual><p>${text(item.display)}</p></div>`).join('')}
      </div>
      <div class="ex-workshop-copy">
        <div class="ex-stack">${WORKSHOP.map(item => `<article data-workshop-panel>
          <h3>${text(item.title)}</h3>
          <div class="ex-stack ex-workshop-sentences">
            <div><p class="ex-tag">${text(labelBefore)}</p><blockquote>${text(item.plain)}</blockquote></div>
            <div><p class="ex-tag">${text(labelAfter)}</p><blockquote>${text(item.model)}</blockquote></div>
          </div>
          <dl class="ex-built">
            ${desc(methodLabel, methodsFor(item.keys))}${desc(featureLabel, item.feature)}${desc(effectLabel, item.effect)}
          </dl>
          ${item.url ? `<p class="ex-case-source" data-noread><a href="${item.url}">${L(o('Source', '资料来源'))} ↗</a></p>` : ''}
        </article>`).join('')}</div>
      </div></div>
      <div class="ex-word-control"><button type="button" class="ex-button ex-toggle" id="workshopToggle" aria-pressed="true">${text(o('Use the method', '用上说明方法'))}</button>
      <p class="ex-hint">${text(o('Switch between the two versions. Which feature is clearer when the method is used?', '切换两个版本，看看用上说明方法后，哪个特点说得更清楚。'))}</p></div>
      <label class="ex-select-label" for="workshopCase">${text(o('Choose an example', '选择一个示例'))}</label>
      <select id="workshopCase">${WORKSHOP.map((item, i) => `<option value="${i}">${text(item.title)}</option>`).join('')}</select>`;
    const panels = $$('[data-workshop-panel]', host);
    const visuals = $$('[data-example-visual]', host);
    const select = $('#workshopCase');
    const toggle = $('#workshopToggle');
    const update = () => {
      select.value = workshopIndex;
      toggle.setAttribute('aria-pressed', String(useDetail));
      group(panels, workshopIndex);
      group(visuals, workshopIndex);
      group($$('.ex-workshop-sentences > div', panels[workshopIndex]), useDetail ? 1 : 0);
    };
    select.addEventListener('change', () => { workshopIndex = +select.value; useDetail = true; update(); });
    onEnter(toggle, () => { useDetail = !useDetail; update(); });
    update();
  }

  // Display local copies of the same photos and thumbnails. Keep original attribution and URLs.
  const files = ['bridge','garden','window','fast','lions'];
  const images = PHOTOS.map((item, i) => `yw-expository/${files[i] || item.yt}.jpg`);
  function drawGallery() {
    const gallery = $('#gallery');
    gallery.innerHTML = `<div class="ex-gallery">${PHOTOS.map((item, i) => {
      const title = o(item.en, item.zh);
      const page = item.page || `https://www.youtube.com/watch?v=${item.yt}`;
      return `<figure class="ex-card ex-media">
        <button class="ex-media-open" type="button" data-media="${i}" aria-label="${text(title)}">
          <img src="${images[i]}" loading="lazy" alt="">
          ${item.yt ? '<span class="ex-play" aria-hidden="true">▶</span>' : ''}
          <span class="ex-media-kind">${text(item.kind)}</span>
        </button>
        <figcaption><p>${text(title)}</p>
        <a href="${page}" data-noread target="_blank" rel="noopener">${escape(item.credit)}${item.yt ? '' : ' · ' + escape(item.license)} ↗</a></figcaption></figure>`;
    }).join('')}</div>`;
    $$('[data-media]', gallery).forEach((button, i) => onEnter(button, () => {
      LabPhotos.open(PHOTOS.map((item, index) => ({ ...item, full: images[index] })), i);
      const view = $('.lp-view');
      if (!view) return;
      const labelView = () => {
        view.setAttribute('role', 'dialog');
        view.setAttribute('aria-modal', 'true');
        const caption = $('.cap > b', view);
        if (caption) {
          caption.id = 'ex-lightbox-title';
          view.setAttribute('aria-labelledby', caption.id);
        }
        $('.cap > small', view)?.setAttribute('data-noread', '');
        $('.pv', view)?.setAttribute('aria-label', L(o('Previous item', '上一项')));
        $('.nx', view)?.setAttribute('aria-label', L(o('Next item', '下一项')));
      };
      labelView();
      $('.x', view)?.focus();
      const watch = new MutationObserver(() => {
        if (!view.isConnected) {
          watch.disconnect();
          if (button.isConnected) button.focus();
        }
      });
      watch.observe(document.body, { childList: true });
      const captions = new MutationObserver(labelView);
      captions.observe(view, { childList: true });
      view.addEventListener('click', event => {
        const arrow = event.target.closest('.pv,.nx');
        if (arrow) $('.' + arrow.className, view)?.focus();
      });
    }));
    $('#links').innerHTML = LINKS.map(([url, title, description, source]) => `<a class="linkcard" href="${url}" target="_blank" rel="noopener"><h3>${text(title)}</h3><p>${text(description)}</p><small data-noread>${escape(source)} ↗</small></a>`).join('');
  }

  const sorter = $('#sort');
  Lab.sort(sorter, ORDER_SORT);
  function makeSortKeyboardOperable() {
    $$('.pool .chip, .bin', sorter).forEach(control => {
      control.tabIndex = 0;
      control.setAttribute('role', 'button');
      if (control.matches('.chip')) control.setAttribute('aria-pressed', control.classList.contains('sel'));
    });
    $$('.bin .chip', sorter).forEach(chip => {
      chip.removeAttribute('tabindex');
      chip.removeAttribute('role');
      chip.removeAttribute('aria-pressed');
    });
    $('.result', sorter).setAttribute('role', 'status');
  }
  makeSortKeyboardOperable();
  new MutationObserver(makeSortKeyboardOperable).observe(sorter, { childList: true, subtree: true });
  sorter.addEventListener('click', makeSortKeyboardOperable);
  sorter.addEventListener('keydown', event => {
    if (!event.target.matches('.pool .chip, .bin') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.target.click();
  });
  const quiz = $('#quiz');
  Lab.quiz(quiz, QUIZ, { count: 12 });
  new MutationObserver(() => {
    $('#quizStar').hidden = !quiz.querySelector('.qtext > span[data-noread]');
  }).observe(quiz, { childList: true, subtree: true });

  const placeSelect = $('#placeSelect');
  const placeOpen = $('#placeOpen');
  function initPlaceChooser() {
    const book = window.LabGaz;
    if (!book) return;
    book.ready.then(() => {
      const ids = $('.lab-atlas').dataset.places.split(',').filter(id => book.P[id]);
      const options = () => {
        const selected = placeSelect.value;
        placeSelect.innerHTML = ids.map(id => `<option value="${id}">${text(book.P[id])}</option>`).join('');
        if (selected) placeSelect.value = selected;
      };
      ids.forEach(id => {
        const place = book.P[id];
        register(o(book.sayOf(place, 'en'), book.sayOf(place, 'zh')));
      });
      placeSelect.disabled = placeOpen.disabled = !ids.length;
      onEnter(placeOpen, event => {
        event.stopPropagation();
        book.open(placeSelect.value, placeOpen);
        const card = $('.pl-card');
        if (!card) return;
        $('.pl-x', card)?.focus({ preventScroll: true });
        const observer = new MutationObserver(() => {
          if (!card.isConnected) {
            observer.disconnect();
            placeOpen.focus({ preventScroll: true });
          }
        });
        observer.observe(document.body, { childList: true });
      });
      options();
      Lab.onLang(options);
    });
  }
  Lab.ready(() => {
    if (window.LabGaz) initPlaceChooser();
    else addEventListener('load', initPlaceChooser, { once: true });
    const muteCredits = () => $$('.ex-map .lp-credit, .pl-card .pl-cr').forEach(el => el.setAttribute('data-noread', ''));
    const observer = new MutationObserver(muteCredits);
    observer.observe(document.body, { childList: true, subtree: true });
    muteCredits();
  });

  function render() {
    $$('[data-ex-alt]').forEach(img => { img.alt = img.dataset.exEnglishAlt ??= img.alt; if (Lab.lang === 'zh') img.alt = img.dataset.exAlt; });
    drawRiver();
    drawMotion();
    drawMethods();
    drawScale();
    drawOrder();
    drawPrecision();
    drawWorkshop();
    drawGallery();
  }
  Lab.onLang(() => {
    readingRun++;
    readingLine = -1;
    passageLanguage = null;
    render();
  });
  render();
})();
