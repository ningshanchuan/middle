(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const rows = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);

  const pins = [
    { control: $('#wx-top'), output: $('#wx-top-value'), dot: $('#wx-pin-top'), x: 30, length: 32, y: 24, low: 16 },
    { control: $('#wx-bottom'), output: $('#wx-bottom-value'), dot: $('#wx-pin-bottom'), x: 12, length: 76, y: 76, low: 14 }
  ];
  const sketch = $('#wx-paper');
  const sketchStatus = $('#wx-sketch-status');
  const referenceToggle = $('#wx-example');
  const temperatureAt = (pin, percent) => (pin.low + 8 * percent / 100).toFixed(1) + ' °C';

  function drawSketch() {
    const x = pins.map(pin => {
      const percent = +pin.control.value;
      const position = pin.x + pin.length * percent / 100;
      const value = temperatureAt(pin, percent);
      pin.dot.style.setProperty('--x', position + '%');
      pin.dot.style.setProperty('--y', pin.y + '%');
      pin.output.textContent = value;
      pin.control.setAttribute('aria-valuetext', value);
      return position;
    });
    const join = x[0] + (x[1] - x[0]) * .65;
    const midY = 24 + (76 - 24) * .65;
    $('#wx-trace').setAttribute('d', `M${x[0]} 24 L${join} ${midY}`);
    $('#wx-trace-dash').setAttribute('d', `M${join} ${midY} L${x[1]} 76`);
  }
  pins.forEach(pin => pin.control.addEventListener('input', drawSketch));
  let drag = null;
  function movePin(event) {
    const { left, width } = sketch.getBoundingClientRect();
    const x = (event.clientX - left) / width * 100;
    const percent = (x - drag.pin.x) / drag.pin.length * 100;
    drag.pin.control.value = Math.min(100, Math.max(0, Math.round(percent)));
    drawSketch();
  }
  sketch.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const { top, height } = sketch.getBoundingClientRect();
    const y = (event.clientY - top) / height * 100;
    const pin = pins.find(item => Math.abs(y - item.y) * height / 100 <= 25);
    if (!pin) return;
    drag = { pin, id: event.pointerId };
    sketch.setPointerCapture(drag.id);
    movePin(event);
  });
  sketch.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId) movePin(event);
  });
  sketch.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    sketchStatus.textContent = drag.pin.output.textContent;
  });
  sketch.addEventListener('lostpointercapture', event => {
    if (drag?.id === event.pointerId) drag = null;
  });

  $('#wx-uncertainty').addEventListener('change', event => {
    $('#wx-uncertainty-label').hidden = !event.target.checked;
    $('#wx-trace-dash').classList.toggle('wx-trace-dash', event.target.checked);
    $('#wx-trace-dash').classList.toggle('wx-trace', !event.target.checked);
  });
  referenceToggle.addEventListener('change', () => {
    $('#wx-reference').toggleAttribute('hidden', !referenceToggle.checked);
  });
  drawSketch();

  // Published image coordinates, before cropping to the Florida detail.
  const nws = text('NWS Melbourne station report', '美国国家气象局墨尔本办公室测站报告');
  const gauges = [
    { name: text('Grove City 1 NNW', '格罗夫城西北偏北站'), inches: 26.95, x: 373, y: 1849, source: text('NHC report maximum', '美国国家飓风中心报告中的最大值') },
    { name: text('Orlando International Airport', '奥兰多国际机场'), inches: 13.20, x: 426, y: 1658, source: nws },
    { name: text('Ponce Inlet', '庞塞湾口'), inches: 20.95, x: 460, y: 1602, source: nws },
    { name: text('Melbourne International Airport', '墨尔本国际机场'), inches: 4.25, x: 516, y: 1713, source: nws }
  ];
  const bands = [
    [1, 3, '#febe81'], [3, 5, '#ff7c00'], [5, 7, '#fe0106'], [7, 10, '#8c0101'],
    [10, 15, '#8c69cd'], [15, 20, '#104d8e'], [20, 25, '#218fff'], [25, null, '#0101ff']
  ];
  const units = {
    in: text(' in', ' 英寸'),
    mm: text(' mm', ' 毫米')
  };
  const imageAlt = text('NOAA map detail showing bands of Hurricane Ian rainfall across Florida', '美国国家海洋和大气管理局地图局部，显示飓风伊恩在佛罗里达州形成的降水色带');
  const photoAlt = text('Hurricane Ian’s white cloud bands curl around its eye below the space station', '国际空间站下方，飓风伊恩的白色云带围绕着风眼');
  const unitLabel = text('Rainfall display units', '降水量显示单位');
  const gaugeGroup = text('Selected rainfall gauges', '部分雨量站');
  const textbook = text(
    'PEP Grade 7 geography · Chapter 4 · Weather and climate. Georgia Grade 6 science · S6E4.',
    '人教版七年级上册地理 · 第四章 天气与气候。美国佐治亚州六年级科学 · S6E4。'
  );
  const voice = text('Read-aloud voice', '朗读声音');
  const crop = { left: 220, top: 1420, width: 490, height: 640 };
  const markerGroup = $('#wx-gauge-pins');
  const list = $('#wx-gauge-list');
  const overlay = $('#wx-band-overlay');
  const peak = $('#wx-band-peak');
  const peakBand = bands.length - 1;
  const unitButtons = $$('[data-unit]');
  let unit = 'in', selectedGauge = 0, selectedBand = null;

  function convert(inches, currentUnit, precision) {
    const value = currentUnit === 'mm' ? inches * 25.4 : inches;
    return +value.toFixed(precision);
  }

  function rangeText(band, currentUnit, lang) {
    const [low, high] = band;
    const a = convert(low, currentUnit, 1);
    if (high === null) return lang === 'zh' ? a + units[currentUnit][lang] + '及以上' : a + units[currentUnit][lang] + ' or more';
    const b = convert(high, currentUnit, 1);
    const gap = lang === 'zh' ? ' 至不足 ' : ' to under ';
    return a + gap + b + units[currentUnit][lang];
  }

  function gaugeValue(gauge, currentUnit, lang) {
    return (currentUnit === 'in' ? gauge.inches.toFixed(2) : convert(gauge.inches, currentUnit, 1)) + units[currentUnit][lang];
  }

  function gaugeReadout(gauge, currentUnit, lang) {
    const separator = lang === 'zh' ? '，' : ', ';
    return gauge.name[lang] + separator + gaugeValue(gauge, currentUnit, lang) + ' · ' + gauge.source[lang];
  }

  function gaugeName(gauge, index, lang) {
    return String.fromCharCode(65 + index) + ' · ' + gauge.name[lang];
  }

  markerGroup.innerHTML = gauges.map((gauge, index) => {
    const x = (gauge.x - crop.left) / crop.width * 100;
    const y = (gauge.y - crop.top) / crop.height * 100;
    return `<button type="button" class="wx-gauge-pin" data-gauge="${index}" style="--x:${x}%;--y:${y}%"><span>${String.fromCharCode(65 + index)}</span></button>`;
  }).join('');
  peak.style.left = (gauges[0].x - crop.left) / crop.width * 100 + '%';
  peak.style.top = (gauges[0].y - crop.top) / crop.height * 100 + '%';
  list.innerHTML = gauges.map((_, index) => `<button type="button" class="wx-btn" data-gauge="${index}"></button>`).join('');
  const gaugeButtons = $$('[data-gauge]');
  $('#wx-bands').innerHTML = bands.map(band =>
    `<li><button class="wx-btn wx-band" type="button" aria-controls="wx-rain-image"><i style="--swatch:${band[2]}" aria-hidden="true"></i><span></span></button></li>`
  ).join('');
  const bandButtons = $$('.wx-band');

  function paintRain() {
    const lang = Lab.lang;
    gaugeButtons.forEach(button => {
      const index = +button.dataset.gauge;
      const name = gaugeName(gauges[index], index, lang);
      button.setAttribute('aria-pressed', index === selectedGauge);
      if (button.parentElement === list) button.textContent = name;
      else button.setAttribute('aria-label', name);
    });
    unitButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.unit === unit));
    $('#wx-gauge-detail').textContent = gaugeReadout(gauges[selectedGauge], unit, lang);
    bandButtons.forEach((button, index) => {
      button.setAttribute('aria-pressed', index === selectedBand);
      $('span', button).textContent = rangeText(bands[index], unit, lang);
    });
    // Seven stripes come from the map raster. The highest range is shown by
    // its reported peak because its patch is too small to trace in the crop.
    overlay.hidden = selectedBand === null || selectedBand === peakBand;
    peak.hidden = selectedBand !== peakBand;
    if (!overlay.hidden) overlay.style.backgroundPositionY = selectedBand * 100 / (peakBand - 1) + '%';
  }
  bandButtons.forEach((button, index) => button.addEventListener('click', () => {
    selectedBand = selectedBand === index ? null : index;
    paintRain();
  }));
  unitButtons.forEach(button => button.addEventListener('click', () => {
    unit = button.dataset.unit;
    paintRain();
  }));
  gaugeButtons.forEach(button => button.addEventListener('click', () => {
    selectedGauge = +button.dataset.gauge;
    paintRain();
  }));
  $('#wx-gauges').addEventListener('change', event => {
    markerGroup.hidden = !event.target.checked;
    $('#wx-gauge-table').hidden = !event.target.checked;
  });
  Lab.onLang(() => {
    $('#wx-rain-image').alt = L(imageAlt);
    $('#wx-ian-photo').alt = L(photoAlt);
    $('#wx-climate-source').href = 'https://geodoi.ac.cn/' + (Lab.lang === 'zh' ? 'WebCn' : 'WebEn') + '/geodoi.aspx?Id=3187';
    $('#wx-units').setAttribute('aria-label', L(unitLabel));
    list.setAttribute('aria-label', L(gaugeGroup));
    markerGroup.setAttribute('role', 'group');
    markerGroup.setAttribute('aria-label', L(gaugeGroup));
    sketchStatus.textContent = '';
    const standards = $('.lab-footer > p');
    if (standards) standards.textContent = L(textbook);
    for (const [selector, label] of [['.lab-voice', voice], ['.lab-theme', Lab.UI.theme]]) {
      const button = $(selector);
      if (!button) continue;
      button.title = L(label);
      button.setAttribute('aria-label', L(label));
    }
    paintRain();
  });

  const quiz = [
    {
      q: text('Two towns sit on the same 20 °C isotherm. What does the map say about them?', '两座城镇都在 20 °C 等温线上。地图告诉了我们什么？'),
      options: [text('Both are about 20 °C at the mapped time.', '图示时刻，两地气温都约为 20 °C。'), text('Both received the same amount of rain.', '两地降雨量相同。'), text('Both have the same average temperature for the year.', '两地年平均气温相同。')],
      explain: text('An isotherm connects equal temperatures. This map shows readings for one time.', '等温线连接气温相同的位置。这张图反映的是同一时刻的气温。')
    },
    {
      q: text('Three consecutive isotherms read 12, 16, and 20 °C. What is their interval?', '相邻三条等温线依次标有 12、16、20 °C。等温距是多少？'),
      options: [text('4 °C', '4 °C'), text('8 °C', '8 °C'), text('12 °C', '12 °C')],
      explain: text('Subtract neighboring line values. Each step is 4 °C.', '相邻两条线的数值相减，每一步都相差 4 °C。')
    },
    {
      q: text('A point lies between the 16 °C and 20 °C contours. Which is a reasonable estimate?', '某点位于 16 °C 和 20 °C 两条等温线之间。哪个估计值合理？'),
      options: [text('18 °C', '18 °C'), text('12 °C', '12 °C'), text('28 °C', '28 °C')],
      explain: text('The two lines give a range. 18 °C falls between 16 °C and 20 °C.', '两条等温线给出了估计范围。18 °C 在 16 °C 和 20 °C 之间。')
    },
    {
      q: text('Two maps use the same scale and interval. On which map does temperature change faster across the lines?', '两幅图的比例尺和等温距相同。在哪幅图上，横跨等温线时气温变化更快？'),
      options: [text('The map with the closer lines', '等温线较密的图'), text('The map with the wider gaps', '等温线较疏的图'), text('The map with the darker colors', '颜色较深的图')],
      explain: text('Closely spaced lines show the same temperature change over a shorter distance.', '等温线越密，同样的温差就出现在越短的距离内。')
    },
    {
      q: text('Which direction gives the fastest warming near a smooth isotherm?', '在一条平滑的等温线附近，朝哪个方向移动，气温升高得最快？'),
      options: [text('Across the line at right angles, toward warmer values', '垂直于等温线，朝高温一侧移动'), text('Along the line', '沿着等温线移动'), text('Across the line toward colder values', '横穿等温线，朝低温一侧移动')],
      explain: text('Cross at right angles toward higher values. Near the line, that gives the most warming over the same distance.', '在这条线附近，垂直朝高温一侧走，同样距离内气温升高最多。')
    },
    {
      q: text('The contour interval changes from 4 °C to 2 °C. What stays fixed?', '等温距从 4 °C 改为 2 °C。哪一项保持不变？'),
      options: [text('The temperature recorded at each station', '各测站记录的气温'), text('The number of contours drawn', '画出的等温线条数'), text('The gap between every pair of adjacent contours', '每对相邻等温线之间的距离')],
      explain: text('The interval selects the temperatures to draw. The map still uses the same station readings.', '等温距决定画出哪些数值的线，制图依据仍是同一组测站读数。')
    },
    {
      q: text('Two widely spaced stations read 14 °C and 22 °C. Where would a linear estimate put 20 °C?', '相距较远的两站气温分别为 14 °C 和 22 °C。若假设气温均匀变化，20 °C 在哪里？'),
      options: [text('Three quarters of the way from the 14 °C station', '从 14 °C 测站出发，走完两站距离的四分之三'), text('Halfway between the stations', '在两站正中间'), text('One quarter of the way from the 14 °C station', '从 14 °C 测站出发，走完两站距离的四分之一')],
      explain: text('20 °C is 6 degrees above 14, out of an 8-degree gap. The fraction is 6 ÷ 8, or three quarters.', '总温差为 8 °C，20 °C 比 14 °C 高 6 °C。用 6 ÷ 8 得到四分之三。')
    },
    {
      q: text('A gauge recorded 13.20 inches during Ian. What does that number describe?', '飓风伊恩经过期间，一个雨量站录得 13.20 英寸。这个数表示什么？'),
      options: [text('The rain that accumulated during the observation period', '观测时段内的累计降水量'), text('The amount falling in the wettest hour', '降雨最强的一小时的雨量'), text('The rain expected each year at that gauge', '该站每年的预期雨量')],
      explain: text('A storm total adds rainfall over the observation period. Check the dates in the map legend.', '风暴总雨量是观测时段内雨量的累加。读图时要看清图例标注的起止日期。')
    }
  ].map(item => ({ ...item, answer: 0 }));
  const quizHost = $('#wx-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
  const question = $('.qtext', quizHost);
  question.tabIndex = -1;
  $('.explain', quizHost).setAttribute('aria-live', 'polite');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.qnext')) {
      if (event.detail === 0) question.focus();
      else question.scrollIntoView({ block: 'nearest' });
    } else if (event.detail === 0 && event.target.closest('.opt')) {
      $('.qnext', quizHost).focus();
    }
  });

  const plain = document.createElement('template');
  const strip = html => { plain.innerHTML = html; return plain.content.textContent; };
  const staticText = $$('main [data-zh], main [data-zh-html]').map(node => text(
    node.textContent, node.dataset.zh ?? strip(node.dataset.zhHtml)
  ));
  const navigationText = [
    ...$$('section[data-nav]').map(section => text(section.dataset.nav, section.dataset.navZh)),
    text('Full screen', '全屏'), text('Exit full screen', '退出全屏')
  ];
  Lab.readAll(() => [
    ...rows([...staticText, ...navigationText, imageAlt, photoAlt, unitLabel, gaugeGroup, textbook, voice, Lab.UI.theme]),
    ...[...new Set(pins.flatMap(pin => [pin.low + ' °C', (pin.low + 8) + ' °C',
      ...Array.from({ length: 101 }, (_, i) => temperatureAt(pin, i))]))].flatMap(value => [[value, 'en'], [value, 'zh']]),
    ...['en', 'zh'].flatMap(lang => [
      ...gauges.flatMap((gauge, index) => [[gaugeName(gauge, index, lang), lang], [String.fromCharCode(65 + index), lang]]),
      ...Object.keys(units).flatMap(currentUnit => [
        ...gauges.map(gauge => [gaugeReadout(gauge, currentUnit, lang), lang]),
        ...bands.map(band => [rangeText(band, currentUnit, lang), lang])
      ])
    ])
  ]);
  const { q, done, right, wrong, again, nextQ } = Lab.UI;
  Lab.registerPool(() => [
    ...rows([right, again, nextQ]),
    ...['en', 'zh'].flatMap(lang => [
      ...quiz.map((item, i) => [q[lang].replace('{n}', i + 1).replace('{t}', quiz.length), lang]),
      ...Array.from({ length: quiz.length + 1 }, (_, score) => [done[lang].replace('{s}', score).replace('{t}', quiz.length), lang]),
      ...quiz.map(item => [wrong[lang] + item.options[item.answer][lang], lang])
    ]),
    ...rows(quiz.flatMap(item => [item.q, ...item.options, item.explain]))
  ]);
})();
