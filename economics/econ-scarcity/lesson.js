(() => {
  const { o, land, media, quiz, sort } = ScarcityData;
  const { $, $$, L } = Lab;
  const slider = $('#landYr');
  const canvas = $('#landCv');
  const play = $('#landPlay');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const from = land.y0, to = from + land.WLD.length - 1;
  const series = [
    { key: 'USA', label: o('United States', '美国'), dash: [], color: '--sc-blue' },
    { key: 'WLD', label: o('World average', '世界平均'), dash: [8,4], color: '--sc-plum' },
    { key: 'CHN', label: o('China', '中国'), dash: [2,4], color: '--sc-orange' }
  ];
  const areaName = o('Arable land per person (hectares)', '人均耕地（公顷）');
  const units = o('ha', '公顷');
  const yearName = o('Year', '年份');
  const playName = o('Play years', '播放年份变化');
  const pauseName = o('Pause years', '暂停年份变化');
  const conversion = o('{fields} football fields · {acres} acres', '{fields} 个美式橄榄球场 · {acres} 英亩');
  const areaConversion = value => Lab.fmt(conversion, {
    fields: (value/.535).toFixed(2), acres: (value*2.471).toFixed(2)
  });
  let timer = null;
  let visited = false;
  let geo;

  function measure() {
    const { width, height } = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    const g = canvas.getContext('2d');
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    geo = { g, width, height };
    draw();
  }

  function draw() {
    if (!geo?.width) return;
    const { g, width, height } = geo;
    const styles = getComputedStyle(document.body);
    const color = name => styles.getPropertyValue(name).trim();
    const left = 40, right = width - 23, top = 38, bottom = height - 45;
    const x = year => left + (year - from) / (to - from) * (right - left);
    const y = value => bottom - value * (bottom - top);
    g.clearRect(0,0,width,height);
    g.font = '600 14px system-ui';
    g.fillStyle = color('--ink');
    g.textAlign = 'left';
    g.fillText(L(areaName), 10, 21);
    g.strokeStyle = color('--line');
    g.fillStyle = color('--ink-2');
    for (let i=0; i<=5; i++) {
      g.beginPath(); g.moveTo(left, y(i/5)); g.lineTo(right, y(i/5)); g.stroke();
      g.textAlign = 'right';
      g.fillText((i/5).toFixed(1), left - 5, y(i/5) + 4);
    }
    const ticks = width < 470 ? [from, 1980, 2000, to] : [from, 1970, 1980, 1990, 2000, 2010, to];
    g.textAlign = 'center';
    ticks.forEach(year => g.fillText(year, x(year), bottom + 18));
    g.textAlign = 'right';
    g.fillText(L(yearName), right, height - 7);
    const currentX = x(+slider.value);
    g.strokeStyle = color('--ink-2');
    g.setLineDash([4, 5]);
    g.beginPath(); g.moveTo(currentX, top); g.lineTo(currentX, bottom); g.stroke();
    for (const line of series) {
      const values = land[line.key];
      g.strokeStyle = color(line.color);
      g.lineWidth = 2.7;
      g.setLineDash(line.dash);
      g.beginPath();
      values.forEach((value, i) => i ? g.lineTo(x(from+i), y(value)) : g.moveTo(x(from), y(value)));
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = color(line.color);
      g.strokeStyle = color('--sc-plot');
      g.lineWidth = 2;
      g.beginPath(); g.arc(currentX, y(values[+slider.value-from]), 5, 0, Math.PI*2); g.fill(); g.stroke();
    }
  }

  const keySymbol = { USA: '━', WLD: '┅', CHN: '┈' };
  const panel = $('#landRead');
  panel.innerHTML = series.map(line => `<div class="sc-field-card" data-series="${line.key}">
    <span class="sc-field-tile" aria-hidden="true"><i></i></span>
    <div><p><span aria-hidden="true">${keySymbol[line.key]}</span> <b></b></p><p class="sc-hectares" data-read-live></p><p class="sc-conversion" data-read-live></p></div>
  </div>`).join('');
  function read() {
    const year = +slider.value;
    $('#landOut').textContent = year;
    for (const line of series) {
      const card = $(`[data-series="${line.key}"]`,panel);
      const value = land[line.key][year-from];
      card.style.setProperty('--side', Math.sqrt(value) * 67 + 'px');
      $('b',card).textContent = L(line.label);
      $('.sc-hectares',card).textContent = value.toFixed(3) + ' ' + L(units);
      $('.sc-conversion',card).textContent = areaConversion(value);
    }
    draw();
  }
  function playLabel() {
    play.textContent = timer === null ? '▶' : 'Ⅱ';
    play.setAttribute('aria-label', L(timer === null ? playName : pauseName));
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    playLabel();
  }
  function start() {
    if (+slider.value >= to) slider.value = from;
    read();
    timer = setInterval(() => {
      slider.value = +slider.value + 1;
      read();
      if (+slider.value === to) pause();
    }, 105);
    playLabel();
  }
  slider.addEventListener('input', () => { visited = true; pause(); read(); });
  play.addEventListener('click', () => {
    visited = true;
    if (timer === null) start();
    else pause();
  });
  reduced.addEventListener('change', () => { if (reduced.matches) pause(); });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) { if (timer !== null) pause(); return; }
    if (!visited && !reduced.matches && entry.intersectionRatio >= .35) {
      visited = true;
      start();
    }
  }, { threshold: [0, .35] }).observe(canvas.parentElement);
  new ResizeObserver(measure).observe(canvas.parentElement);
  addEventListener('labtheme', draw);
  Lab.onLang(() => { read(); playLabel(); });
  Lab.registerPool(() => [
    ...[areaName, units, yearName, playName, pauseName, ...series.map(s => s.label)].map(L),
    ...new Set(series.flatMap(s => land[s.key].map(areaConversion)))
  ].map(t => [t, Lab.lang]));

  Lab.quiz($('#quiz'), quiz, { count: 12 });
  const sortBox = $('#sort');
  Lab.sort(sortBox, sort);
  function makeSortKeyboardAccessible() {
    $$('.pool .chip, .bin', sortBox).forEach(el => {
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      if (el.matches('.chip')) el.setAttribute('aria-pressed', 'false');
    });
  }
  makeSortKeyboardAccessible();
  new MutationObserver(makeSortKeyboardAccessible).observe(sortBox, { childList:true });
  sortBox.addEventListener('keydown', event => {
    const target = event.target.closest('[role="button"]');
    if (!target || !['Enter',' '].includes(event.key)) return;
    event.preventDefault();
    target.click();
  });
  sortBox.addEventListener('click', () => {
    $$('.chip[role="button"]',sortBox).forEach(el => {
      if (el.closest('.pool')) el.setAttribute('aria-pressed', String(el.classList.contains('sel')));
      else { el.tabIndex = -1; el.removeAttribute('role'); el.removeAttribute('aria-pressed'); }
    });
  });
  Lab.registerPool(() => [...sort.bins, ...sort.items].map(t => [L(t), Lab.lang]));

  const feature = media.findIndex(item => item.credit.startsWith('European Commission'));
  const gallery = $('#gallery');
  const moreMedia = o('Explore the other photos and videos', '查看更多照片和视频');
  const watch = o('Watch video', '播放视频');
  const enlarge = o('Enlarge photo', '放大照片');
  const source = o('Source', '来源');
  const externalVideo = o('Open on YouTube', '在 YouTube 打开');
  const mineralData = o('USGS · Rare-earth production', '美国地质调查局 · 稀土产量');
  const creditObserver = new MutationObserver(() => {
    const credit = $('.lp-view .cap > small:first-of-type');
    if (credit) credit.setAttribute('data-noread','');
  });
  let restoreFocus = null;
  function figure(item, index) {
    const video = item.type === 'youtube';
    const src = video ? `https://i.ytimg.com/vi/${item.yt}/hqdefault.jpg` : item.src;
    const watchUrl = video ? `https://www.youtube.com/watch?v=${item.yt}` : '';
    return `<figure class="card${index===feature ? ' sc-feature' : ''}">
      <button type="button" class="sc-media-open" data-media="${index}" aria-label="${L(video ? watch : enlarge)}" aria-describedby="sc-media-caption-${index}">
        <img src="${src}" alt="" width="960" height="540" ${index===feature ? '' : 'loading="lazy"'} referrerpolicy="no-referrer">
        ${video ? '<span class="sc-media-play" aria-hidden="true">▶</span>' : ''}
      </button>
      <figcaption>
        <span id="sc-media-caption-${index}">${L(item)}</span>
        <small class="sc-credit" data-noread data-nopy>${item.credit} · ${item.license}${item.page ? ` · <a href="${item.page}">${L(source)}</a>` : ''}</small>
        ${video ? `<a class="sc-video-link" href="${watchUrl}">${L(externalVideo)}</a>` : ''}
        ${item.credit==='Tmy350' ? `<a class="sc-source" href="https://pubs.usgs.gov/periodicals/mcs2026/mcs2026_ver.1.2.pdf#page=34">${L(mineralData)}</a>` : ''}
      </figcaption>
    </figure>`;
  }
  function renderMedia() {
    const wasOpen = $('.sc-gallery-others',gallery)?.open;
    gallery.innerHTML = `<div class="sc-gallery">${figure(media[feature], feature)}</div>
      <details class="sc-gallery-others"${wasOpen ? ' open' : ''}><summary>${L(moreMedia)}</summary>
      <div class="sc-gallery">${media.map((item,i) => i===feature ? '' : figure(item,i)).join('')}</div></details>`;
  }
  gallery.addEventListener('click', event => {
    const button = event.target.closest('[data-media]');
    if (!button) return;
    restoreFocus = button;
    LabPhotos.open(media, +button.dataset.media);
    const view = $('.lp-view');
    const credit = $('.cap > small:first-of-type',view);
    if (credit) credit.setAttribute('data-noread','');
    creditObserver.disconnect();
    creditObserver.observe(view, { childList:true, subtree:true });
    $('.x',view)?.focus();
  });
  function focusAfterClose() {
    if (restoreFocus && !$('.lp-view')) {
      creditObserver.disconnect();
      restoreFocus.focus({ preventScroll:true });
      restoreFocus = null;
    }
  }
  document.addEventListener('click', focusAfterClose);
  document.addEventListener('keydown', focusAfterClose);
  Lab.onLang(renderMedia);
  Lab.registerPool(() => [...media, moreMedia, watch, enlarge, externalVideo, mineralData].map(t => [L(t), Lab.lang]));

  const placeCredits = new MutationObserver(() => {
    $$('.pl-card .pl-cr').forEach(credit => credit.setAttribute('data-noread', ''));
  });
  new MutationObserver(changes => {
    for (const change of changes) for (const node of change.addedNodes) {
      if (!node.matches?.('.pl-card')) continue;
      placeCredits.disconnect();
      placeCredits.observe(node, { childList: true, subtree: true });
      $$('.pl-cr', node).forEach(credit => credit.setAttribute('data-noread', ''));
    }
  }).observe(document.body, { childList: true });

  const mapHost = $('#scarcityMap');
  const mapButtons = $$('[data-pin]', $('#lesson-map'));
  const mapHint = o('Select a pin or a place below to read about it.', '选择地图上的标记或下方地名，查看地点简介。');
  const pinIcons = ['🏙️', '🏙️', '💧', '⛏️'];
  let map;
  mapButtons.forEach(button => button.addEventListener('click', () => map?.select(button.dataset.pin)));
  LabGaz.ready.then(() => {
    const pins = mapButtons.map((button, i) => {
      const place = LabGaz.P[button.dataset.pin];
      return { ...place, icon: pinIcons[i], photo: place.photos?.[0], say: o(LabGaz.sayOf(place, 'en'), LabGaz.sayOf(place, 'zh')) };
    });
    const credits = new MutationObserver(() => {
      $$('.lp-credit', mapHost).forEach(credit => credit.setAttribute('data-noread', ''));
    });
    credits.observe(mapHost, { subtree: true, childList: true });
    map = LabMap.create(mapHost, {
      base: 'world', extent: [[-158, 16], [163, 54]], height: 350,
      pins, labels: false, note: false, regionLabels: false, hint: mapHint,
      overlay(g, helpers) {
        const { width, height } = mapHost.querySelector('canvas').getBoundingClientRect();
        const occupied = [];
        g.font = '800 14px Nunito, "Microsoft YaHei", sans-serif';
        const labels = pins.map(pin => ({ text: L(pin), point: helpers.xy(pin.ll) }));
        for (const { text, point } of labels) {
          if (!point?.every(Number.isFinite)) continue;
          const [x, y] = point;
          if (x < 0 || x > width || y < 0 || y > height) continue;
          const labelWidth = g.measureText(text).width + 5;
          const left = x + 18 + labelWidth > width;
          const a = left ? x - 18 - labelWidth : x + 18;
          const b = a + labelWidth;
          const positions = [y, y - 21, y + 21];
          const baseline = positions.find(at => at > 12 && at < height - 12 &&
            !occupied.some(box => a < box.b && b > box.a && Math.abs(at - box.y) < 19));
          if (baseline == null) continue;
          occupied.push({ a, b, y: baseline });
          helpers.text(text, left ? b : a, baseline, { s: 14, a: left ? 'right' : 'left' });
        }
      }
    });
    mapHost.querySelector('.lm-info').setAttribute('aria-live', 'polite');
    Lab.registerPool(() => [L(mapHint), ...pins.flatMap(pin => [L(pin), L(pin.say), pin.photo ? L(pin.photo) : ''])]
      .map(t => [t, Lab.lang]));
  });

  Lab.readAll(() => {
    const main = $('main');
    const root = $('.sc-heading');
    const closed = Lab.collectAll ? $$('details:not([open])', main) : [];
    closed.forEach(el => el.open = true);
    try {
      const blocks = [...Lab.blockTexts(root), ...Lab.blockTexts(main)];
      const extras = $$('main :is(summary,label,.sc-source,.linkcard b,.linkcard span,[data-pin],[data-ev],#snapCurve,#satReset,#satExample)')
        .filter(el => !el.closest('[data-noread]'));
      return blocks.concat(extras.map(el => {
        const clean = el.cloneNode(true);
        clean.querySelectorAll('rt,rp').forEach(rt => rt.remove());
        return [clean.textContent.trim(), Lab.lang];
      }));
    } finally {
      closed.forEach(el => el.open = false);
    }
  });
})();

