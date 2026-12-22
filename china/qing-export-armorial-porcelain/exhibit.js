(() => {
  'use strict';

  const select = selector => document.querySelector(selector);
  const selectAll = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });

  // Let shared navigation find this page during preview, before the site publishes it.
  const { subject, topic } = document.body.dataset;
  const catalog = window.LAB_CATALOG.find(item => item.id === subject);
  if (catalog?.all && !catalog.topics.some(item => item.id === topic)) {
    catalog.topics = catalog.all.filter(item => !item.soon || item.id === topic);
  }

  const compareCopy = {
    overview: pair('Look for three stars on the shield and a bird above it.', '留意盾徽上的三颗星和上方的鸟。'),
    close: pair('Both photos enlarge around the shield. The platter’s shield looks smaller in its full photo.', '两张照片都以盾徽为中心放大。长盘全图里的盾徽显得较小。'),
    matched: pair('The guides mark shields of similar size on screen. Each shield has three stars above a dark band.', '框线标出了屏幕上大小相近的盾徽。两枚盾徽的深色横带上方都有三颗星。'),
  };
  const orderCopy = {
    send: pair('Send design', '送入图样'),
    undo: pair('Remove design', '撤回图样'),
    help: pair('Choose pieces, then send the design. You can also drag the paper onto the order.', '点选器物，再送入图样。也可以把纸片拖到订单上。'),
    change: pair('Try adding or removing a piece. Watch where the emblem goes.', '试着增减一件餐具，看看纹章画在哪里。'),
    waiting: pair('The design is still on paper. Send it to paint the selected pieces.', '图样还在纸上。送入图样后，选中的瓷器就会画上纹章。'),
    painted: pair('The painter fits the arms to each selected piece.', '工匠按器形调整纹章大小，画在选中的瓷器上。'),
    empty: pair('Choose a piece to see where a painter would place the arms.', '选一件器物，看看工匠会把纹章画在哪里。'),
  };
  const featureCopy = {
    bird: pair('A bird stands above the shield. Choose a detail to magnify. The photos use different scales.', '盾徽上方站着一只鸟。点选图案可放大细节。两张照片的比例不同。'),
    stars: pair('Three stars sit above the shield’s dark band. Choose another detail to compare.', '盾徽的深色横带上方有三颗星。点选其他图案，继续比较。'),
    flowers: pair('Small flower sprigs decorate the gold-edged rim. Choose another detail to compare.', '金边内侧画着小花枝。点选其他图案，继续比较。'),
  };
  const photos = [
    ['.plate-optics img', pair('Round plate with small flower sprigs along a gold rim.', '圆盘的金边内侧画着细小的花枝。')],
    ['.platter-optics img', pair('Wide platter with clipped corners and a shield at the center.', '长盘切去四角，中央画着盾徽。')],
    ['.further-photo img', pair('Okeover armorial dish with colorful flowers.', '奥弗家族纹章瓷盘，盘上绘有彩色花朵。')],
  ];

  const quiz = [
    {
      q: pair('Which painted detail appears on both dishes from the same set?', '这两件带汤利家族纹章的瓷器，有什么共同图案？'),
      options: [pair('A shield with three stars', '带有三颗星的盾徽'), pair('A ship with full sails', '一艘张满帆的船'),
        pair('A row of houses', '一排房屋'), pair('Two fish facing each other', '两条相对的鱼')],
      answer: 0,
      explain: pair('Three stars sit above a dark band on each shield.', '两枚盾徽的深色横带上方都有三颗星。'),
    },
    {
      q: pair('Which word names the material of the two dishes?', '哪个词表示这两件器物的材质？'),
      options: [pair('Platter', '长盘'), pair('Porcelain', '瓷'), pair('Shield', '盾徽'), pair('Flower sprig', '花枝')],
      answer: 1,
      explain: pair('The records list porcelain for both pieces. The platter is a shape, and the shield is a motif.', '馆藏记录标明，两件器物的材质都是瓷。长盘说的是器形，盾徽说的是纹样。'),
    },
    {
      q: pair('Which detail describes the shape of the platter?', '哪一项说的是长盘的器形？'),
      options: [pair('It has three painted stars.', '盘上画着三颗星。'), pair('It was made of porcelain.', '盘是用瓷做的。'),
        pair('It is wide with clipped corners.', '盘身较宽，四角切去一小块。'), pair('It has flowers along the rim.', '盘边画着花枝。')],
      answer: 2,
      explain: pair('Shape describes the outline of the piece. The wide platter has clipped corners.', '器形说的是器物的外形。长盘较宽，四角切去一小块。'),
    },
    {
      q: pair('What could a merchant send so painters could copy the arms?', '商人可以送来什么，让工匠照着画纹章？'),
      options: [pair('The museum’s accession number', '博物馆的藏品编号'), pair('A note with the buyer’s name alone', '只写了买主姓名的纸条'),
        pair('A list of dish sizes alone', '只写了器物尺寸的清单'), pair('A drawing showing the design', '画有纹章的图样')],
      answer: 3,
      explain: pair('A paper pattern could travel first. Painters used it as a guide for the new porcelain.', '纸上图样可以先送来。工匠可以照着图样在瓷器上绘制。'),
    },
    {
      q: pair('How does the Met describe Samuel Chase’s role?', '博物馆怎样说明塞缪尔·蔡斯和这套餐具的关系？'),
      options: [pair('He probably ordered the service.', '他很可能订制了这套餐具。'),
        pair('He painted the stars in China.', '他在中国亲手画了三颗星。'),
        pair('The plate bears the Chase family arms.', '盘上画着蔡斯家族的纹章。'),
        pair('He measured the platter for the museum.', '他为博物馆测量了长盘。')],
      answer: 0,
      explain: pair('The Met names Chase as the likely buyer. The arms are those of the Townley family.', '馆方认为蔡斯很可能是订购人。盘上画的是汤利家族纹章。'),
    },
    {
      q: pair('What does the date 1785–1790 tell us about the plate?', '馆藏记录中的 1785—1790 年说明了什么？'),
      options: [pair('The order arrived in 1785.', '订单在 1785 年送达。'), pair('The museum gives a range for its manufacture.', '馆方给出了制作年代的范围。'),
        pair('The platter took five years to paint.', '长盘的纹章画了五年。'), pair('The plate arrived at the museum in 1790.', '圆盘在 1790 年入藏博物馆。')],
      answer: 1,
      explain: pair('The museum estimates when the plate was made. The exact year is unknown.', '馆方估计圆盘制于这段时间。具体年份仍未确定。'),
    },
    {
      q: pair('Which find could best help confirm who placed the order?', '哪种新发现最能帮助确认订购人？'),
      options: [pair('Another picture of the gold rim', '另一张盘边金饰的照片'), pair('A modern drawing of a cup', '一幅今人画的杯子图'),
        pair('A matching historic order naming the buyer', '一份能与实物对上并写明买主姓名的旧订单'),
        pair('A new measurement of the plate', '一次新的圆盘尺寸测量')],
      answer: 2,
      explain: pair('A matching order can connect a named buyer to the service. The arms identify a family design.', '能与实物对上的订单可以说明谁订了这套餐具。纹章能帮助辨认图案属于哪个家族。'),
    },
    {
      q: pair('The Okeover paper pattern shows white flowers. Why did painters add color on porcelain?', '奥弗家族的图样上是白花。工匠为什么给瓷盘上的花着色？'),
      options: [pair('To make the plate wider', '为了让盘子更宽'), pair('To turn the design into a date', '为了把花纹改成年代'),
        pair('To show who shipped the dish', '为了说明是谁运送了瓷盘'), pair('To make the flowers stand out on white porcelain', '为了让花在白瓷上更显眼')],
      answer: 3,
      explain: pair('Color made the flowers easier to see against the white surface.', '花有了颜色，就能在白色的瓷面上看得更清楚。'),
    },
  ];

  function dynamicText(node, text) {
    node.dataset.en = text.en;
    node.dataset.zh = text.zh;
    const shown = Lab.L(text);
    if (node.dataset.shown === shown) return;
    node.dataset.shown = shown;
    node.textContent = shown;
  }

  function setupDisplay() {
    const displayCase = select('#displayCase');
    const controls = selectAll('.features button');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let tour;
    function show(feature) {
      clearTimeout(tour);
      displayCase.dataset.feature = feature;
      controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.feature === feature)));
      dynamicText(select('#caseCaption'), featureCopy[feature]);
    }
    function replay() {
      displayCase.classList.remove('reveal');
      show('bird');
      displayCase.getBoundingClientRect();
      displayCase.classList.add('reveal');
      if (!reduced.matches) tour = setTimeout(() => show('stars'), 2350);
    }
    controls.forEach(button => button.addEventListener('click', () => show(button.dataset.feature)));
    reduced.addEventListener('change', () => clearTimeout(tour));
    select('#replayCase').addEventListener('click', replay);
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        replay();
        observer.disconnect();
      }
    });
    observer.observe(displayCase);
    Lab.onLang(() => dynamicText(select('#caseCaption'), featureCopy[displayCase.dataset.feature]));
    selectAll('.display-case img').forEach(photo => {
      const failed = () => {
        select('.hero-image-note').hidden = false;
        select('.loupe-desk').hidden = true;
      };
      photo.addEventListener('error', failed);
      if (photo.complete && !photo.naturalWidth) failed();
    });
  }

  function setupComparison() {
    const comparison = select('#comparison');
    const zoom = select('#lensZoom');
    const match = select('#matchShields');
    const plate = select('.plate-optics');
    const platter = select('.platter-optics');
    const output = select('#zoomValue');
    const status = select('#compareStatus');
    let previous = '1';
    let dragStart = null;
    let cancelledZoom = null;
    let matched = false;

    function render() {
      const scale = Number(zoom.value);
      // Match visible shield widths approximately, using the two photographs.
      plate.style.setProperty('--scale', scale);
      const other = matched ? scale * 1.34 : scale;
      platter.style.setProperty('--scale', other);
      comparison.classList.toggle('matched', matched);
      match.setAttribute('aria-pressed', String(matched));
      output.value = matched
        ? Lab.L(pair('Plate 3.6× · Platter 4.8×', '圆盘 3.6 倍 · 长盘 4.8 倍'))
        : scale.toFixed(1) + '×';
      zoom.setAttribute('aria-valuetext', Lab.lang === 'zh' ? scale.toFixed(1) + ' 倍' : scale.toFixed(1) + ' times');
      dynamicText(status, matched ? compareCopy.matched : scale > 1 ? compareCopy.close : compareCopy.overview);
    }

    function fullView() {
      matched = false;
      previous = '1';
      zoom.value = '1';
      render();
    }

    function align() {
      if (!matched) previous = zoom.value;
      matched = true;
      zoom.value = '3.6';
      render();
    }
    match.addEventListener('click', () => {
      if (!matched) return align();
      matched = false;
      zoom.value = previous;
      render();
    });
    function finishZoom(cancel = false) {
      if (cancel && dragStart) {
        cancelledZoom = dragStart;
        zoom.value = dragStart.value;
        matched = dragStart.matched;
        render();
      }
      comparison.classList.remove('scrubbing');
      dragStart = null;
    }
    zoom.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      cancelledZoom = null;
      dragStart = { value: zoom.value, matched, id: event.pointerId };
      comparison.classList.add('scrubbing');
    });
    zoom.addEventListener('input', () => {
      // Native range controls can emit another input while a cancelled pointer is still held.
      if (cancelledZoom) {
        zoom.value = cancelledZoom.value;
        matched = cancelledZoom.matched;
        render();
        return;
      }
      matched = false;
      render();
    });
    for (const type of ['pointerup', 'pointercancel']) {
      window.addEventListener(type, event => {
        if (event.pointerId === dragStart?.id) finishZoom(type === 'pointercancel');
        if (type === 'pointerup' && event.pointerId === cancelledZoom?.id) cancelledZoom = null;
      }, true);
    }
    window.addEventListener('blur', () => finishZoom(true));
    zoom.addEventListener('lostpointercapture', () => finishZoom(true));
    zoom.addEventListener('keydown', event => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) cancelledZoom = null;
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') finishZoom(true); });
    Lab.onLang(() => finishZoom(true));
    select('#resetCompare').addEventListener('click', fullView);
    select('#heroZoom').addEventListener('click', align);
    selectAll('.optics img, .further-photo img').forEach(photo => {
      const showFallback = () => {
        photo.hidden = true;
        photo.parentElement.querySelector('.image-fallback').hidden = false;
      };
      photo.addEventListener('error', showFallback);
      if (photo.complete && !photo.naturalWidth) showFallback();
    });
    const labelPhoto = select('.label-object img');
    labelPhoto.addEventListener('error', () => { labelPhoto.hidden = true; });
    if (labelPhoto.complete && !labelPhoto.naturalWidth) labelPhoto.hidden = true;
    Lab.onLang(render);
  }

  function setupOrder() {
    const order = select('#orderBoard');
    const paper = select('#designPaper');
    const sheet = select('#orderSheet');
    const wares = selectAll('[data-ware]');
    const send = select('#sendDesign');
    const painted = select('#markedCount');
    const status = select('#orderStatus');
    const selected = new Set();
    let sent = false;
    let drag = null;

    function render() {
      wares.forEach(ware => ware.setAttribute('aria-pressed', String(selected.has(ware.dataset.ware))));
      order.classList.toggle('sent', sent);
      dynamicText(send, sent ? orderCopy.undo : orderCopy.send);
      dynamicText(select('#wareHelp'), sent ? orderCopy.change : orderCopy.help);
      send.disabled = !sent && !selected.size;
      const count = sent ? selected.size : 0;
      painted.value = count + ' / ' + selected.size;
      painted.setAttribute('aria-label', Lab.lang === 'zh'
        ? `已选 ${selected.size} 件，已绘制 ${count} 件`
        : `${count} painted, ${selected.size} selected`);
      dynamicText(status, !selected.size ? orderCopy.empty : sent ? orderCopy.painted : orderCopy.waiting);
    }

    function reset() {
      selected.clear();
      selected.add('plate');
      selected.add('platter');
      sent = false;
      render();
    }

    wares.forEach(ware => ware.addEventListener('click', () => {
      const shape = ware.dataset.ware;
      if (selected.has(shape)) selected.delete(shape);
      else selected.add(shape);
      render();
    }));
    send.addEventListener('click', () => {
      sent = !sent;
      render();
    });
    select('#resetOrder').addEventListener('click', reset);

    function overSheet(event) {
      const rect = sheet.getBoundingClientRect();
      return event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
    }
    function cancelDrag() {
      if (!drag) return;
      const { id } = drag;
      drag = null;
      paper.classList.remove('dragging');
      paper.style.removeProperty('transform');
      sheet.classList.remove('drop-ready', 'over-sheet');
      if (paper.hasPointerCapture(id)) paper.releasePointerCapture(id);
    }
    paper.addEventListener('pointerdown', event => {
      if (drag || sent || !selected.size || event.button !== 0 || !event.isPrimary) return;
      paper.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      paper.classList.add('dragging');
      sheet.classList.add('drop-ready');
    });
    paper.addEventListener('pointermove', event => {
      if (event.pointerId !== drag?.id) return;
      paper.style.transform = 'translate(' + (event.clientX - drag.x) + 'px,' + (event.clientY - drag.y) + 'px)';
      sheet.classList.toggle('over-sheet', overSheet(event));
    });
    paper.addEventListener('pointerup', event => {
      if (event.pointerId !== drag?.id) return;
      const dropped = overSheet(event);
      cancelDrag();
      if (dropped && selected.size) {
        sent = true;
        render();
      }
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      paper.addEventListener(type, event => { if (event.pointerId === drag?.id) cancelDrag(); });
    }
    window.addEventListener('blur', cancelDrag);
    document.addEventListener('keydown', event => { if (event.key === 'Escape') cancelDrag(); });
    order.addEventListener('click', cancelDrag, true);
    Lab.onLang(cancelDrag);
    // The button provides the same operation without requiring a precise drag.
    reset();
    Lab.onLang(render);
  }

  function setupLabel() {
    const fields = selectAll('[data-field]');
    const details = selectAll('[data-detail]');
    fields.forEach(field => field.setAttribute('aria-controls', 'labelDetail'));
    fields.forEach(field => field.addEventListener('click', () => {
      fields.forEach(button => button.setAttribute('aria-pressed', String(button === field)));
      details.forEach(detail => { detail.hidden = detail.dataset.detail !== field.dataset.field; });
    }));
  }

  // Capture captions, controls, and revealable text before shared translation adds pinyin.
  const staticCopy = selectAll('header [data-zh], main [data-zh]')
    .map(node => pair(node.textContent.trim(), node.dataset.zh));
  staticCopy.push(pair('The plate bears …', '盘上画着……'),
    ...selectAll('[data-nav]').map(node => pair(node.dataset.nav, node.dataset.navZh)),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...quiz.map(({ options, answer }) => pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh))
  );
  const rows = texts => texts.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
  Lab.readAll(() => rows([...staticCopy, ...Object.values(compareCopy), ...Object.values(orderCopy), ...Object.values(featureCopy), ...photos.map(photo => photo[1])]));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(rows(quiz.flatMap(question => [question.q, ...question.options, question.explain])));
  }

  Lab.ready(() => {
    setupDisplay();
    setupComparison();
    setupOrder();
    setupLabel();
    const host = select('#porcelainQuiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = host.querySelector('.qtext');
    question.setAttribute('tabindex', '-1');
    host.querySelector('.feedback').setAttribute('role', 'status');
    host.querySelector('.explain').setAttribute('aria-live', 'polite');
    // The shared quiz replaces the counter or score whenever it renders.
    function markCounters() {
      question.querySelectorAll('[data-noread]').forEach(el => el.setAttribute('data-read-live', ''));
    }
    new MutationObserver(markCounters).observe(question, { childList: true });
    markCounters();
    host.addEventListener('click', event => {
      if (event.target.closest('.qnext')) question.focus();
      else if (event.target.closest('.opt')) host.querySelector('.qnext').focus({ preventScroll: true });
    });
  });
  Lab.onLang(() => photos.forEach(([selector, alt]) => { select(selector).alt = Lab.L(alt); }));
})();
