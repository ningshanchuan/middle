(() => {
  'use strict';

  const text = (en, zh) => ({ en, zh });
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const plain = element => {
    const copy = element.cloneNode(true);
    copy.querySelectorAll('rt, rp, [aria-hidden="true"]').forEach(node => node.remove());
    return copy.textContent.trim();
  };
  const rows = entries => entries.flatMap(entry => [[entry.en, 'en'], [entry.zh, 'zh']]);

  const landmarks = [
    {
      label: text('A. Drum Tower', 'A．鼓楼'),
      clue: text('The 1914 map marks the Drum Tower with a circle. The 1936 map draws its tiered roof.', '1914 年图用圆形符号标出鼓楼。1936 年图画出了层层楼檐。')
    },
    {
      label: text('B. Forbidden City', 'B．紫禁城'),
      clue: text('Look inside the rectangular moat. The 1936 sheet draws the palace roofs much larger.', '找长方形护城河围住的宫殿。1936 年图把宫殿屋顶画得很大。')
    }
  ];

  const messages = {
    intro: text('The two sheets are sliding into place.', '两张地图正在叠合。'),
    aligned: text('Both landmarks line up.', '两处地标已经对齐。'),
    first: text('The Drum Tower pins are aligned. Move the Forbidden City pin next.', '鼓楼已对齐。再移动紫禁城标记。'),
    second: text('The palace is aligned. Bring the tower to its ring.', '紫禁城已对齐。再把鼓楼移到圆环。'),
    offset: text('The lettered pins are offset from their rings.', '字母标记已离开各自的圆环。')
  };
  const groups = {
    exhibit: text('Compare two historic maps of Beijing', '比较两幅北京老地图'),
    landmarks: text('Choose a landmark', '选择地标'),
    view: text('Map display', '地图显示方式'),
    spelling: text('Choose a spelling system', '切换字母拼法'),
    timeline: text('Dates on the place-name timeline', '地名时间线'),
  };
  const shareLabels = {
    wipe: text('1936 map coverage', '1936 年图的可见范围'),
    blend: text('1936 map visibility', '1936 年图的显影程度')
  };
  const replayLabels = {
    play: text('Replay alignment', '重播叠合'),
    reset: text('Reset alignment', '重置叠合')
  };
  const spellings = {
    print: [text('Peking', 'Peking'), text('Peiping', 'Peiping')],
    pinyin: [text('Beijing', 'Beijing'), text('Beiping', 'Beiping')]
  };
  const timeline = [
    {
      title: text('1914 · Map of Peking', '1914 年 ·《北京地图》'),
      note: text('The Chinese title reads 北京地圖. Peking is the spelling printed below it.', '中文图题写着「北京地圖」，下方印着 Map of Peking。')
    },
    {
      title: text('1928 · Beijing becomes Beiping', '1928 年 · 北京改名北平'),
      note: text('The Nationalist government renamed Beijing to Beiping. By then its capital was in Nanjing.', '国民政府定都南京，随后于 1928 年将北京改名为北平。')
    },
    {
      title: text('1936 · A Map and History of Peiping', '1936 年 ·《北平地图与历史》'),
      note: text('Frank Dorn’s map prints Peiping in the title. It also mentions the earlier name Peking.', '弗兰克·多恩的地图以 Peiping 入题，也提到旧称 Peking。')
    },
    {
      title: text('1937–45 · Two more changes', '1937 至 1945 年 · 两次更名'),
      note: text('The name changed to Beijing under Japanese occupation in 1937. Beiping returned in 1945.', '1937 年日本侵占后，北平被改称北京。1945 年恢复北平一名。')
    },
    {
      title: text('1949 · Beiping becomes Beijing', '1949 年 · 北平改名北京'),
      note: text('On September 27, the first plenary session of the Chinese People’s Political Consultative Conference made its decision. It named the city the capital of the People’s Republic of China and restored the name Beijing.', '9 月 27 日，中国人民政治协商会议第一届全体会议作出决议。中华人民共和国定都北平，北平即日起改名为北京。')
    },
    {
      title: text('1958 · Hanyu Pinyin approved', '1958 年 ·《汉语拼音方案》获批'),
      note: text('Linguist Zhou Youguang helped develop Hanyu Pinyin. The National People’s Congress approved the scheme in 1958. It spells the names Běijīng and Běipíng.', '语言学家周有光参与制定《汉语拼音方案》。全国人民代表大会于 1958 年批准该方案。「北京」拼作 Běijīng，「北平」拼作 Běipíng。')
    }
  ];
  const eraSpeech = timeline.map(({ title, note }) => text(
    `${title.en}. ${note.en}`,
    `${title.zh}。${note.zh}`
  ));
  const captions = {
    evidence: [
      text('The Drum Tower stands north of the Forbidden City on both sheets. The matching landmarks point to the same city.', '两幅图上的鼓楼都在紫禁城北面。相同的地标为辨认同一座城提供了线索。'),
      text('The 1914 title prints Peking. The 1936 title prints Peiping and also mentions Peking as the earlier name.', '1914 年图题印着 Peking。1936 年图题印着 Peiping，也提到旧称 Peking。')
    ],
    scope: [
      text('This evidence comes from these two dated maps. Other maps may draw the landmarks differently or use different spellings.', '这些证据来自两幅有出版年份的地图。其他地图的地标画法或地名拼写可能不同。'),
      text('These dates tell us when the maps appeared. City history records date the change from Beijing to Beiping to 1928.', '图上的年份是出版时间。北京地名沿革记录指出，1928 年北京改名为北平。')
    ]
  };
  const quiz = [
    {
      q: text('Which pair helps you locate the same city on both maps?', '哪一组证据可以帮助你在两幅图上辨认同一座城？'),
      options: [text('The Drum Tower and Forbidden City', '鼓楼和紫禁城'), text('The size of the title letters', '图名字母的大小'), text('The shade of the paper', '纸张的颜色'), text('The width of the frame', '边框的宽度')],
      answer: 0,
      explain: text('Both maps show the Drum Tower north of the Forbidden City. Use these landmarks to align the maps.', '两幅图都把鼓楼画在紫禁城北面。这两个地标可以用来对齐地图。')
    },
    {
      q: text('What can matching a second landmark help you set?', '对齐第二处地标，可以帮助调整地图的什么？'),
      options: [text('The publication year', '出版年份'), text('The angle and size of the overlay', '叠图的方向和大小'), text('The language of the title', '图名的语言'), text('The publisher’s name', '出版者名称')],
      answer: 1,
      explain: text('One point sets the position. A second sets the direction and distance between the anchors.', '一个点能确定位置，第二个点帮助确定两点间的方向和距离。')
    },
    {
      q: text('Which pair writes the same Chinese name in two ways?', '哪一组是同一个汉字地名的两种拼法？'),
      options: [text('Beijing and Beiping', 'Beijing 和 Beiping'), text('Peking and Peiping', 'Peking 和 Peiping'), text('Peking and Beijing', 'Peking 和 Beijing'), text('Beijing and Peiping', 'Beijing 和 Peiping')],
      answer: 2,
      explain: text('Peking and Beijing both represent 北京. The Latin-letter spelling differs.', 'Peking 和 Beijing 都对应「北京」，只是拉丁字母拼法不同。')
    },
    {
      q: text('Which change is a renaming?', '哪一种变化属于更名？'),
      options: [text('Peiping to Beiping', 'Peiping 变成 Beiping'), text('Peking to Beijing', 'Peking 变成 Beijing'), text('A hand-drawn tower to a round map symbol', '把手绘鼓楼改画成圆形符号'), text('北京 to 北平', '「北京」改为「北平」')],
      answer: 3,
      explain: text('The Chinese place name itself changed from 北京 to 北平 in 1928.', '1928 年，汉字地名本身从「北京」改成了「北平」。')
    },
    {
      q: text('Which detail is listed under publication in the catalog for the 1936 map?', '1936 年地图的馆藏记录中，哪项属于出版信息？'),
      options: [text('The Peiyang Press, Ltd. published the map.', '出版者为北洋印字馆。'), text('The Drum Tower is north of the palace.', '鼓楼在紫禁城北面。'), text('The palace has a moat.', '紫禁城外有护城河。'), text('The map draws people in the streets.', '图上画了街上的人。')],
      answer: 0,
      explain: text('The ANU record names The Peiyang Press, Ltd. Its catalog also identifies the map and year.', '澳大利亚国立大学的馆藏记录列出了北洋印字馆、题名和年份。')
    },
    {
      q: text('What does the dated 1936 title establish?', '1936 年图上的题名能证明什么？'),
      options: [text('Every publisher used Peiping in 1936.', '1936 年所有出版者都用 Peiping。'), text('This map used Peiping in 1936.', '这张 1936 年的地图采用了 Peiping。'), text('The official renaming occurred in 1936.', '正式更名发生于 1936 年。'), text('Peking was a different city.', 'Peking 指的是另一座城。')],
      answer: 1,
      explain: text('The dated title shows which name appeared on this map. City records date the renaming to 1928.', '图题和出版年说明这幅图当时采用了哪个地名。更名发生在 1928 年，依据是地名沿革记录。')
    },
    {
      q: text('Why do some streets differ after you align the two landmarks?', '对齐两处地标后，为什么有些街巷仍然对不上？'),
      options: [text('The maps show opposite sides of the world.', '两图画的是地球两端。'), text('All mapmakers use the same scale everywhere.', '所有制图者在各处都采用相同比例。'), text('The picture map enlarges some features.', '绘画式地图夸大了某些地物的大小。'), text('A different title moves the buildings.', '图名改变会让建筑移动。')],
      answer: 2,
      explain: text('Dorn drew important buildings large enough to recognize. Two matched points cannot fix local differences elsewhere.', '多恩把重要建筑画大了，方便辨认。对齐两个点也无法消除其他地方的差异。')
    },
    {
      q: text('Which caption gives evidence and identifies both sources?', '哪条展签既描述了证据，又注明了两幅地图的来源？'),
      options: [text('Peking and Peiping look similar, so the papers must match.', '两个拼法相像，所以一定是同一张图。'), text('The city changed its name twice, as shown by the paper color.', '从纸张颜色可知，这座城改了两次名。'), text('A publisher called this map Peiping. The year is unknown.', '有出版者称它为 Peiping，年份不明。'), text('Their titles use Peking (Library of Congress, 1914) and Peiping (ANU Library, 1936).', '两图题名分别用 Peking（美国国会图书馆，1914 年）和 Peiping（澳大利亚国立大学图书馆，1936 年）。')],
      answer: 3,
      explain: text('The caption reports what is visible and tells a reader where to check each dated title.', '这条展签说明图上写了什么，也让读者知道去哪里核对两份有年份的图题。')
    }
  ];

  const stage = $('.atlas-stage');
  const divider = $('.atlas-divider span');
  const slider = $('#map-share');
  const shareLabel = $('#map-share-label');
  const shareValue = $('#map-share-value');
  const status = $('#align-status');
  const oldSheet = $('#map-1914');
  const newSheet = $('#map-1936');
  const pinButtons = all('[data-pin]');
  const targets = all('[data-anchor]');
  const movingAxis = $('.atlas-axis-moving');
  const fixedAxis = $('.atlas-axis-fixed');
  const sheetTags = all('.atlas-sheet-tag');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  // Source coordinates use the same crop units as the image plane in CSS.
  const oldPoints = [{ x: 515.5, y: 215.3 }, { x: 517.5, y: 510 }];
  const newPoints = [{ x: 550, y: 235 }, { x: 553, y: 485 }];
  const anchors = [{ x: 0, y: 151 }, { x: 0, y: 371 }];
  const offsets = [{ x: 49, y: -16 }, { x: 88, y: 32 }];
  const pins = anchors.map(point => ({ ...point }));
  const minGap = 95;
  let unit = 1;
  let halfWidth = 0;
  let verticalOrigin = 0;
  let selected = 0;
  let view = 'wipe';
  let frame = 0;
  let playing = false;
  let drag = null;
  let wipeDrag = null;
  let rate = 50;
  let era = 0;
  let spelling = 'print';

  const position = point => [halfWidth + point.x * unit, verticalOrigin + point.y * unit];
  const closeTo = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const cap = (value, min, max) => Math.min(max, Math.max(min, value));
  const ease = value => 1 - (1 - cap(value, 0, 1)) ** 3;

  function transformSheet(image, source, destination) {
    // A two-point similarity transform: one uniform scale, one rotation and a translation.
    const sx = source[1].x - source[0].x;
    const sy = source[1].y - source[0].y;
    const dx = destination[1].x - destination[0].x;
    const dy = destination[1].y - destination[0].y;
    const norm = sx * sx + sy * sy;
    const a = (dx * sx + dy * sy) * unit / norm;
    const b = (dy * sx - dx * sy) * unit / norm;
    const [x, y] = position(destination[0]);
    const tx = x - a * source[0].x + b * source[0].y;
    const ty = y - b * source[0].x - a * source[0].y;
    image.style.transform = `matrix(${a},${b},${-b},${a},${tx},${ty})`;
  }

  function placeMarker(marker, point) {
    const [x, y] = position(point);
    marker.style.left = `${x}px`;
    marker.style.top = `${y}px`;
  }

  function drawAxis(axis, points) {
    const [a, b] = points;
    placeMarker(axis, a);
    axis.style.width = `${closeTo(a, b) * unit}px`;
    axis.style.transform = `rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)`;
  }

  function isAligned(index) {
    return closeTo(pins[index], anchors[index]) < .05;
  }

  function renderMap() {
    transformSheet(oldSheet, oldPoints, anchors);
    transformSheet(newSheet, newPoints, pins);
    pins.forEach((point, index) => {
      placeMarker(pinButtons[index], point);
      placeMarker(targets[index], anchors[index]);
      pinButtons[index].dataset.snapped = isAligned(index);
    });
    drawAxis(fixedAxis, anchors);
    drawAxis(movingAxis, pins);
    movingAxis.hidden = isAligned(0) && isAligned(1);
    stage.dataset.view = view;
    stage.style.setProperty('--split', 1 - rate / 100);
    stage.style.setProperty('--blend', rate / 100);
    const percent = Math.round(rate);
    slider.value = percent;
    shareValue.textContent = `${percent}%`;
    slider.setAttribute('aria-valuetext', shareValue.textContent);
    const message = playing ? 'intro'
      : isAligned(0) && isAligned(1) ? 'aligned'
      : isAligned(0) ? 'first' : isAligned(1) ? 'second' : 'offset';
    if (status.textContent !== Lab.L(messages[message])) status.textContent = Lab.L(messages[message]);
  }

  function setPressed(selector, key, value) {
    all(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === String(value))));
  }

  function selectPin(index) {
    selected = index;
    setPressed('[data-landmark]', 'landmark', index);
    setPressed('[data-pin]', 'pin', index);
    $('#landmark-clue').textContent = Lab.L(landmarks[index].clue);
  }

  function chooseView(next) {
    view = next;
    setPressed('[data-map-view]', 'mapView', view);
    shareLabel.textContent = Lab.L(shareLabels[view]);
  }

  function stopReplay() {
    cancelAnimationFrame(frame);
    playing = false;
    sheetTags.forEach(tag => { tag.style.transform = ''; });
  }

  function replay() {
    stopReplay();
    chooseView('wipe');
    if (motion.matches) {
      anchors.forEach((point, index) => Object.assign(pins[index], point));
      rate = 50;
      renderMap();
      return;
    }
    playing = true;
    const start = performance.now();
    function sweep(now) {
      const elapsed = now - start;
      const first = 1 - ease(elapsed / 1180);
      const second = 1 - ease((elapsed - 500) / 1430);
      pins.forEach((point, index) => {
        point.x = anchors[index].x + offsets[0].x * first + (offsets[index].x - offsets[0].x) * second;
        point.y = anchors[index].y + offsets[0].y * first + (offsets[index].y - offsets[0].y) * second;
      });
      fitPins();
      rate = 69 - 43 * ease(elapsed / 1620) + 24 * ease((elapsed - 1450) / 1050);
      sheetTags.forEach((tag, index) => {
        tag.style.transform = `translateX(${(index === 0 ? -1 : 1) * 18 * first}px)`;
      });
      if (elapsed >= 2500) stopReplay();
      renderMap();
      if (playing) frame = requestAnimationFrame(sweep);
    }
    sweep(start);
  }

  function pinBounds() {
    return {
      x: (halfWidth - 29) / unit,
      top: Math.min(anchors[0].y, (78 - verticalOrigin) / unit),
      bottom: Math.max(anchors[1].y, (stage.clientHeight - 65 - verticalOrigin) / unit)
    };
  }

  function fitPins() {
    const { x, top, bottom } = pinBounds();
    pins.forEach(pin => { pin.x = cap(pin.x, -x, x); });
    pins[0].y = cap(pins[0].y, top, anchors[1].y - minGap);
    pins[1].y = cap(pins[1].y, Math.max(pins[0].y, anchors[0].y) + minGap, bottom);
  }

  function movePin(index, point) {
    const { x, top, bottom } = pinBounds();
    if (index === 0) {
      const dx = cap(point.x - pins[0].x, -x - Math.min(pins[0].x, pins[1].x), x - Math.max(pins[0].x, pins[1].x));
      const dy = cap(point.y - pins[0].y, Math.max(top - pins[0].y, anchors[0].y + minGap - pins[1].y),
        Math.min(anchors[1].y - minGap - pins[0].y, bottom - pins[1].y));
      pins.forEach(pin => { pin.x += dx; pin.y += dy; });
    } else {
      pins[1].x = cap(point.x, -x, x);
      pins[1].y = cap(point.y, Math.max(pins[0].y, anchors[0].y) + minGap, bottom);
    }
  }

  function alignPin(index) {
    stopReplay();
    if (index === 0) {
      pins[1].x += anchors[0].x - pins[0].x;
      pins[1].y += anchors[0].y - pins[0].y;
    }
    Object.assign(pins[index], anchors[index]);
    fitPins();
    renderMap();
  }

  function showMovingSheet() {
    if (view === 'wipe') chooseView('blend');
    if (rate < 25 || rate > 75) rate = 50;
  }

  function adjustPin(index, button) {
    button.addEventListener('pointerdown', event => {
      if (drag || wipeDrag || event.button !== 0) return;
      stopReplay();
      selectPin(index);
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, base: { ...pins[index] }, moved: false };
      button.setPointerCapture(event.pointerId);
      renderMap();
    });
    button.addEventListener('pointermove', event => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      showMovingSheet();
      movePin(index, {
        x: drag.base.x + dx / unit,
        y: drag.base.y + dy / unit
      });
      renderMap();
    });
    const endDrag = event => {
      if (!drag || drag.id !== event.pointerId) return;
      const moved = drag.moved;
      drag = null;
      if (moved && event.type === 'pointerup' && closeTo(pins[index], anchors[index]) * unit <= 18) alignPin(index);
    };
    button.addEventListener('pointerup', endDrag);
    button.addEventListener('pointercancel', endDrag);
    button.addEventListener('lostpointercapture', endDrag);
    button.onclick = () => selectPin(index);
    button.onkeydown = event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        selectPin(index);
        alignPin(index);
        return;
      }
      const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!direction) return;
      event.preventDefault();
      stopReplay();
      selectPin(index);
      showMovingSheet();
      const step = event.shiftKey ? 20 : 6;
      movePin(index, { x: pins[index].x + direction[0] * step, y: pins[index].y + direction[1] * step });
      renderMap();
    };
  }

  function displayEra() {
    setPressed('[data-year]', 'year', era);
    $('#era-title').textContent = Lab.L(timeline[era].title);
    $('#era-note').textContent = Lab.L(timeline[era].note);
  }

  function displaySpelling() {
    setPressed('[data-spelling]', 'spelling', spelling);
    ['#name-beijing', '#name-beiping'].forEach((selector, index) => {
      $(selector).textContent = Lab.L(spellings[spelling][index]);
    });
  }

  function displayCaption() {
    for (const field of ['evidence', 'scope']) {
      const index = +$(`input[name="${field}"]:checked`).value;
      $(`#caption-${field}`).textContent = Lab.L(captions[field][index]);
      if (field === 'scope') $('#caption-city-source').hidden = index === 0;
    }
  }

  function localizeReplay() {
    $('#replay-maps').textContent = Lab.L(replayLabels[motion.matches ? 'reset' : 'play']);
  }

  function localize() {
    pinButtons.forEach((button, index) => {
      button.setAttribute('aria-label', Lab.L(landmarks[index].label));
      button.setAttribute('aria-describedby', 'pin-keys');
    });
    all('[data-group]').forEach(element => element.setAttribute('aria-label', Lab.L(groups[element.dataset.group])));
    selectPin(selected);
    displayEra();
    displaySpelling();
    displayCaption();
    chooseView(view);
    localizeReplay();
    renderMap();
  }

  Lab.ready(() => {
    // Direct links work while the shared catalog entry is marked as coming soon.
    const pending = Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = $('.lab-nav .crumb');
    if (pending && crumb) {
      const current = document.createElement('span');
      current.className = 't';
      current.setAttribute('aria-current', 'page');
      crumb.appendChild(current);
      Lab.onLang(() => {
        current.textContent = `/ ${Lab.L(pending)}`;
        document.title = `${Lab.L(pending)} · ${Lab.L(Lab.UI.home)}`;
      });
    }
    const measure = () => {
      halfWidth = stage.clientWidth / 2;
      unit = Math.max(stage.clientHeight / 520, stage.clientWidth / 765);
      verticalOrigin = (stage.clientHeight - 520 * unit) / 2;
      fitPins();
      renderMap();
    };
    new ResizeObserver(measure).observe(stage);
    measure();
    pinButtons.forEach((button, index) => adjustPin(index, button));
    all('[data-landmark]').forEach(button => {
      button.onclick = () => selectPin(+button.dataset.landmark);
    });
    all('[data-map-view]').forEach(button => {
      button.onclick = () => {
        stopReplay();
        chooseView(button.dataset.mapView);
        renderMap();
      };
    });
    $('#snap-pin').onclick = () => alignPin(selected);
    $('#replay-maps').onclick = replay;
    $('#map-titles').onclick = event => {
      const visible = event.currentTarget.getAttribute('aria-pressed') === 'true';
      event.currentTarget.setAttribute('aria-pressed', String(!visible));
      $('.atlas-titles').hidden = visible;
      stopReplay();
      renderMap();
    };
    slider.oninput = () => {
      stopReplay();
      rate = +slider.value;
      renderMap();
    };
    divider.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag || wipeDrag) return;
      stopReplay();
      divider.setPointerCapture(event.pointerId);
      wipeDrag = { id: event.pointerId, x: event.clientX, rate };
      renderMap();
    });
    divider.addEventListener('pointermove', event => {
      if (wipeDrag?.id !== event.pointerId) return;
      const distance = event.clientX - wipeDrag.x;
      rate = cap(wipeDrag.rate - distance * 100 / (stage.clientWidth - divider.offsetWidth), 0, 100);
      renderMap();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
      divider.addEventListener(type, event => {
        if (wipeDrag?.id === event.pointerId) wipeDrag = null;
      });
    });
    motion.addEventListener('change', () => {
      localizeReplay();
      if (motion.matches && playing) replay();
    });
    all('[data-year]').forEach(button => {
      button.onclick = () => {
        era = +button.dataset.year;
        displayEra();
      };
    });
    all('[data-spelling]').forEach(button => {
      button.onclick = () => {
        spelling = button.dataset.spelling;
        displaySpelling();
      };
    });
    $('#era-listen').onclick = () => Lab.speak(Lab.L(eraSpeech[era]));
    $('.atlas-caption-controls').onchange = displayCaption;
    Lab.onLang(localize);
    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    $('.qtext').tabIndex = -1;
    $('.feedback').id = 'quiz-feedback';
    $('.explain').id = 'quiz-explanation';
    $('.qnext').setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    quizHost.addEventListener('click', event => {
      if (event.detail !== 0) return;
      if (event.target.closest('.opt')) $('.qnext').focus();
      if (event.target.closest('.qnext')) $('.qtext').focus();
    });
    const intro = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      intro.disconnect();
      replay();
    }, { threshold: .2 });
    if (!motion.matches) intro.observe(stage);
    $('.atlas-table').addEventListener('focusin', () => {
      intro.disconnect();
      if (playing) {
        stopReplay();
        renderMap();
      }
    });
  });

  // Include short labels, closed drawers and states the shared block reader has not seen.
  Lab.readAll(() => {
    const staticText = all('.atlas-section [data-zh], .atlas-hero [data-zh]')
      .filter(node => !node.closest('[data-noread]'))
      .map(node => text(node.dataset.en || plain(node), node.dataset.zh));
    return [
      ...rows([...staticText, ...Object.values(groups), ...Object.values(messages),
        ...Object.values(shareLabels), ...Object.values(replayLabels), ...landmarks.flatMap(item => [item.label, item.clue]),
        ...timeline.flatMap(item => [item.title, item.note]), ...eraSpeech,
        Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
        ...Object.values(spellings).flat(), ...Object.values(captions).flat()]),
      ['北京', 'zh'], ['北平', 'zh']
    ];
  });
  Lab.registerPool(rows(quiz.flatMap(({ q, options, answer, explain }) => [
    q, ...options, explain,
    text(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
  ])));
})();
