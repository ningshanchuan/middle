(() => {
  const $ = selector => document.querySelector(selector);
  const $all = selector => Array.from(document.querySelectorAll(selector));
  const bilingual = (en, zh) => ({en, zh});
  const words = {
    satellite: bilingual('Morning satellite image', '上午的卫星照片'),
    map: bilingual('Ground monitor map', '地面监测点地图'),
    missing: bilingual('Missing', '缺测'),
    play: bilingual('Play day', '播放这一天'),
    pause: bilingual('Pause', '暂停'),
    speakUnit: bilingual('micrograms per cubic meter', '微克每立方米'),
    speakMissing: bilingual('no reading available', '这一小时缺测'),
    curriculum: bilingual(
      'People’s Education Press Grade 9 Chemistry, Unit 2: The Air Around Us. Georgia S8P1a (mixtures) and S6E6b (evaluating ways to protect air resources).',
      '人教版九年级化学上册第二单元《我们周围的空气》。对应佐治亚州科学标准 S8P1a（混合物），并为 S6E6b（评估空气资源保护措施）提供数据实例。'
    )
  };
  const questions = [
    {
      q: bilingual('What does the 2.5 in PM2.5 describe?', 'PM2.5 中的 2.5 表示什么？'),
      options: [
        bilingual('A general upper limit on particle size, in micrometers', '用微米表示的颗粒大小上限'),
        bilingual('The mass of every particle, in micrograms', '每个颗粒的质量，单位是微克'),
        bilingual('The number of particles in a cubic meter', '每立方米空气中的颗粒个数'),
        bilingual('The Air Quality Index', '空气质量指数')
      ],
      answer: 0,
      explain: bilingual('PM2.5 groups tiny solids and droplets by size, generally about 2.5 micrometers across or smaller.', 'PM2.5 按大小划分，包括直径约 2.5 微米及以下的细小固体颗粒和液滴。')
    },
    {
      q: bilingual('A monitor reports 20 µg/m³ of PM2.5. What does the value mean?', '监测站报告 PM2.5 浓度为 20 微克/立方米。这个数值表示什么？'),
      options: [
        bilingual('About 20 micrograms of fine particles per cubic meter of air', '每立方米空气中约有 20 微克细颗粒物'),
        bilingual('About 20 fine particles per cubic meter of air', '每立方米空气中约有 20 个细颗粒'),
        bilingual('Each fine particle is 20 micrometers wide', '每个细颗粒的直径都是 20 微米'),
        bilingual('A daily AQI of 20', '当天的空气质量指数为 20')
      ],
      answer: 0,
      explain: bilingual('Micrograms measure mass. Cubic meters measure air volume. The unit tells us the mass per volume.', '微克量质量，立方米量空气体积。这个单位表示每单位体积所含的质量。')
    },
    {
      q: bilingual('Which pair gives a fair comparison between the two monitors?', '哪一组数据适合比较两个监测点？'),
      options: [
        bilingual('Both one-hour averages starting at 14:00 EDT', '两个站都取从 14:00 EDT 开始的一小时平均值'),
        bilingual('One one-hour average and one full-day average', '一个站取小时平均值，另一个站取全天平均值'),
        bilingual('One average at 14:00 EDT and another at 14:00 UTC', '一个站取 14:00 EDT，另一个站取 14:00 UTC'),
        bilingual('The highest reading at each site, treated as if both occurred together', '取两站的最高读数，假定它们出现在同一时刻')
      ],
      answer: 0,
      explain: bilingual('Match the time zone, start time, and averaging interval. Then both values describe the same hour.', '要对齐时区、起始时刻和平均时长。这样两个数值才描述同一个小时。')
    },
    {
      q: bilingual('The Bronx record has a gap at 10:00. What can you put in a report?', '布朗克斯站 10:00 的记录有空缺。报告里应怎样写？'),
      options: [
        bilingual('No hourly value is available at 10:00', '10:00 无可用小时读数'),
        bilingual('The concentration was zero at 10:00', '10:00 的浓度为零'),
        bilingual('The concentration matched East Syracuse at 10:00', '10:00 的浓度与东锡拉丘兹相同'),
        bilingual('The monitor definitely lost power at 10:00', '监测仪在 10:00 肯定断电了')
      ],
      answer: 0,
      explain: bilingual('A gap gives us neither a concentration nor a reason the reading is missing.', '记录有空缺，就无法从这条记录得知浓度或缺测原因。')
    },
    {
      q: bilingual('Which clock time matches 14:00 EDT in the archive’s UTC column?', '纽约当地 14:00 EDT 对应档案中 UTC 栏的哪个时刻？'),
      options: [bilingual('18:00 UTC', '18:00 UTC'), bilingual('14:00 UTC', '14:00 UTC'), bilingual('10:00 UTC', '10:00 UTC'), bilingual('13:00 UTC', '13:00 UTC')],
      answer: 0,
      explain: bilingual('New York daylight time is four hours behind UTC. Add four hours to 14:00.', '纽约夏令时比 UTC 晚四小时。把 14:00 加四小时，得到 18:00 UTC。')
    },
    {
      q: bilingual('East Syracuse peaked at 09:00. The Bronx peaked at 14:00. What does this show?', '东锡拉丘兹站 09:00 达到峰值，布朗克斯站在 14:00 达到峰值。这说明什么？'),
      options: [
        bilingual('The highest hourly reading came five hours earlier at the northern site', '北边站点的最高小时读数早了五小时'),
        bilingual('Both sites recorded their highest value during the same hour', '两个站点在同一个小时达到最高值'),
        bilingual('The southern site peaked at sunrise', '南边的站点在日出时达到峰值'),
        bilingual('Air over the whole state peaked at 09:00', '整个纽约州都在 09:00 达到峰值')
      ],
      answer: 0,
      explain: bilingual('Subtract the peak times on the same clock. That gives a five-hour difference between these two sites.', '用同一时区的两个峰值时刻相减。这两个站点的峰值时间相差五小时。')
    },
    {
      q: bilingual('The peaks and satellite image fit a south-moving smoke plume. What remains unknown from these records alone?', '峰值先后顺序和卫星图都与烟带南移相符。仅凭这些记录，什么还无法确定？'),
      options: [
        bilingual('How much of each reading came from wildfire smoke', '每条读数里有多少细颗粒物来自野火烟雾'),
        bilingual('Which of the two sites peaked first', '两个站点中哪一处先达到峰值'),
        bilingual('The unit used for the monitor readings', '监测读数使用的单位'),
        bilingual('The date of the satellite image', '卫星图像的日期')
      ],
      answer: 0,
      explain: bilingual('Ground monitors measure total fine-particle mass. Estimating the wildfire share takes more evidence, such as particle chemistry.', '地面站测量的是细颗粒物的总质量浓度。还要看颗粒物的成分等证据，才能估算野火所占的份额。')
    },
    {
      q: bilingual('What goes into the U.S. daily particle AQI?', '美国日 AQI 的颗粒物分指数用什么浓度来计算？'),
      options: [
        bilingual('The average concentration over 24 hours', '24 小时平均浓度'),
        bilingual('The highest hourly reading of the day', '当天最高的小时读数'),
        bilingual('The concentration at noon only', '正午这一小时的浓度'),
        bilingual('The difference between morning and evening concentrations', '早晚浓度的差值')
      ],
      answer: 0,
      explain: bilingual('First average the concentration over a day. Then convert it to an index, which has no unit.', '先求 24 小时平均浓度，再换算成没有单位的指数。')
    }
  ];

  Lab.ready(() => {
    const chart = $('#air-chart');
    const map = $('#air-map');
    const scene = $('#air-window');
    const layer = $('#air-layer');
    const sliders = [$('#air-hour'), $('#air-compare-hour')];
    const stations = [$('#air-station-a'), $('#air-station-b')];
    const pins = [$('#air-pin-a'), $('#air-pin-b')];
    const jumps = $all('[data-jump-hour]');
    const tableCells = $all('[data-check]');
    const time = $('#air-time');
    const compareTime = $('#air-compare-time');
    const pinStatus = $('#air-pin-status');
    const speechNote = $('#air-speech-note');
    const play = $('#air-play');
    const earlier = $('#air-earlier');
    const later = $('#air-later');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const maxReading = 450;
    const lastHour = 23;
    const chartInset = 8;
    const chartColors = ['#9be2cb', '#ffca82'];
    let hour = 6;
    let pinned = 9;
    let satellite = true;
    let timer = null;
    let intro = null;
    let manual = false;
    let introDone = false;
    let speechRequest = 0;
    const clock = h => String(h).padStart(2, '0') + ':00';
    const display = value => value === null ? Lab.L(words.missing) : value.toFixed(1);

    function prepareCanvas(canvas) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return null;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      const context = canvas.getContext('2d');
      context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
      context.clearRect(0, 0, width, height);
      return {context, width, height};
    }

    function drawMap() {
      const frame = prepareCanvas(map);
      if (!frame) return;
      const {context: ctx, width, height} = frame;
      const unit = Math.min(width / 7, height / 4.4);
      const x = longitude => width * .5 + (longitude + 75.23) * unit * .8;
      const y = latitude => height * .48 - (latitude - 42) * unit;
      ctx.fillStyle = '#102b33';
      ctx.fillRect(0, 0, width, height);
      for (const [state, polygon] of airMapShapes) {
        ctx.beginPath();
        for (const ring of polygon) {
          ring.forEach(([lon, lat], k) => {
            if (k === 0) ctx.moveTo(x(lon), y(lat));
            else ctx.lineTo(x(lon), y(lat));
          });
          ctx.closePath();
        }
        ctx.fillStyle = state ? '#366658' : '#233f40';
        ctx.strokeStyle = state ? '#89b49d' : '#547b72';
        ctx.lineWidth = state ? 1.3 : .8;
        ctx.fill('evenodd');
        ctx.stroke();
      }
      ctx.strokeStyle = '#b9dcd21b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let lon = -81; lon < -69; lon++) { ctx.moveTo(x(lon), 0); ctx.lineTo(x(lon), height); }
      for (let lat = 38; lat < 47; lat++) { ctx.moveTo(0, y(lat)); ctx.lineTo(width, y(lat)); }
      ctx.stroke();
      pins.forEach((pin, site) => {
        const [longitude, latitude] = airSites[site].location;
        pin.style.left = x(longitude) + 'px';
        pin.style.top = y(latitude) + 'px';
      });
    }

    function drawChart() {
      const frame = prepareCanvas(chart);
      if (!frame) return;
      const {context: ctx, width, height} = frame;
      const x = h => chartInset + h * (width - 2 * chartInset) / lastHour;
      const y = value => height - chartInset - value * (height - 2 * chartInset) / maxReading;
      const position = x(hour);
      ctx.lineWidth = 1;
      ctx.fillStyle = '#c5f4dc19';
      ctx.fillRect(position - 7, chartInset, 14, height - chartInset * 2);
      ctx.beginPath();
      [0, 150, 300, maxReading].forEach(value => {
        ctx.moveTo(chartInset, y(value));
        ctx.lineTo(width - chartInset, y(value));
      });
      ctx.strokeStyle = '#60837b';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(position, chartInset - 2);
      ctx.lineTo(position, height - chartInset);
      ctx.strokeStyle = '#e3faec';
      ctx.stroke();
      airSites.forEach(({readings}, index) => {
        ctx.setLineDash(index ? [6, 5] : []);
        ctx.strokeStyle = ctx.fillStyle = chartColors[index];
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        readings.forEach((value, h) => {
          if (value === null) return;
          if (h === 0 || readings[h - 1] === null) ctx.moveTo(x(h), y(value));
          else ctx.lineTo(x(h), y(value));
        });
        ctx.stroke();
        ctx.setLineDash([]);
        readings.forEach((value, h) => {
          if (value === null) return;
          const size = h === hour ? 5.5 : 2.4;
          if (index === 1) ctx.fillRect(x(h) - size, y(value) - size, size * 2, size * 2);
          else {
            ctx.beginPath();
            ctx.arc(x(h), y(value), size, 0, 2 * Math.PI);
            ctx.fill();
          }
        });
      });
    }

    function renderHour(nextHour) {
      hour = Math.max(0, Math.min(nextHour, lastHour));
      time.textContent = clock(hour) + ' EDT';
      compareTime.textContent = clock(hour);
      sliders.forEach(slider => {
        slider.value = hour;
        slider.setAttribute('aria-valuetext', time.textContent);
      });
      earlier.disabled = hour === 0;
      later.disabled = hour === lastHour;
      jumps.forEach(button => {
        if (Number(button.dataset.jumpHour) === hour) button.setAttribute('aria-current', 'time');
        else button.removeAttribute('aria-current');
      });
      $('#air-pinned-time').textContent = clock(pinned);
      $('#air-selected-time').textContent = clock(hour);
      airSites.forEach(({readings}, index) => {
        const value = readings[hour];
        const baseline = readings[pinned];
        const station = stations[index];
        station.querySelector('output').textContent = display(value);
        station.style.setProperty('--level', (value ?? 0) / maxReading);
        station.toggleAttribute('data-missing', value === null);
        pins[index].style.setProperty('--halo', Math.sqrt(Math.max(0, value ?? 0) / maxReading) * 2.2 + 1);
        pins[index].toggleAttribute('data-missing', value === null);
        tableCells[index * 3].textContent = display(baseline);
        tableCells[index * 3 + 1].textContent = display(value);
        const delta = baseline === null || value === null ? null : Math.round((value - baseline) * 10) / 10;
        tableCells[index * 3 + 2].textContent = delta === null ? '—' : (delta > 0 ? '+' : '') + delta.toFixed(1);
        tableCells[index * 3 + 2].setAttribute('aria-label', delta === null ? Lab.L(words.missing) : tableCells[index * 3 + 2].textContent);
      });
      drawChart();
    }

    function renderScene() {
      scene.dataset.view = satellite ? 'satellite' : 'map';
      scene.querySelector('img').setAttribute('aria-hidden', String(!satellite));
      layer.setAttribute('aria-pressed', String(satellite));
      $('#air-scene-label').textContent = Lab.L(satellite ? words.satellite : words.map);
    }

    function renderPlay() {
      play.firstElementChild.textContent = timer === null ? '▶' : 'Ⅱ';
      $('#air-play-label').textContent = Lab.L(timer === null ? words.play : words.pause);
    }

    function stop() {
      clearInterval(timer);
      timer = null;
      renderPlay();
    }

    function start(endHour) {
      stop();
      if (hour >= endHour) renderHour(0);
      timer = setInterval(() => {
        renderHour(hour + 1);
        if (hour >= endHour) stop();
      }, 1000);
      renderPlay();
    }

    function select(nextHour) {
      manual = true;
      clearTimeout(intro);
      stop();
      pinStatus.hidden = true;
      renderHour(nextHour);
    }

    function hourSpeech() {
      const chinese = Lab.lang === 'zh';
      const localHour = chinese ? `纽约当地时间${hour}点` : `New York local time, ${clock(hour)}`;
      const readings = airSites.map(site => {
        const value = site.readings[hour];
        const reading = value === null ? Lab.L(words.speakMissing) : `${display(value)} ${Lab.L(words.speakUnit)}`;
        return `${Lab.L(site.name)}${chinese ? '，' : ', '}${reading}`;
      });
      return [localHour, ...readings].join(chinese ? '。' : '. ');
    }

    function selectAndAnnounce(nextHour, status) {
      select(nextHour);
      $(status).textContent = hourSpeech();
    }

    sliders.forEach(slider => slider.addEventListener('input', () => select(slider.valueAsNumber)));
    earlier.addEventListener('click', () => selectAndAnnounce(hour - 1, '#air-hour-status'));
    later.addEventListener('click', () => selectAndAnnounce(hour + 1, '#air-hour-status'));
    jumps.forEach(button => button.addEventListener('click', () => selectAndAnnounce(Number(button.dataset.jumpHour), '#air-compare-status')));
    chart.addEventListener('click', event => {
      const rect = chart.getBoundingClientRect();
      selectAndAnnounce(Math.round((event.clientX - rect.left - chartInset) * lastHour / (rect.width - chartInset * 2)), '#air-hour-status');
    });
    layer.addEventListener('click', () => {
      clearTimeout(intro);
      satellite = !satellite;
      renderScene();
    });
    play.addEventListener('click', () => {
      manual = true;
      clearTimeout(intro);
      if (timer !== null) stop();
      else start(lastHour);
    });
    $('#air-pin').addEventListener('click', () => {
      pinned = hour;
      select(hour);
      pinStatus.hidden = false;
      if (!motion.matches) $('#air-pinned-time').parentElement.animate?.(
        [{backgroundColor: 'var(--air-mint)', color: 'var(--air-evergreen)'}, {}], {duration: 450}
      );
    });
    $('#air-listen').addEventListener('click', () => {
      select(hour);
      const request = ++speechRequest;
      const lang = Lab.lang;
      speechNote.hidden = true;
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        speechNote.hidden = false;
        return;
      }
      Lab.speak(hourSpeech(), {onend: ok => {
        if (!ok && request === speechRequest && lang === Lab.lang) speechNote.hidden = false;
      }});
    });

    const zoom = $('#air-zoom');
    let zoomPreview = null;
    let zoomExplored = false;
    function renderZoom() {
      $('.air-scope').style.setProperty('--zoom', zoom.value);
      $('#air-zoom-value').textContent = zoom.value + '×';
      zoom.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${zoom.value} 倍` : `${zoom.value}× magnification`);
    }
    function takeOverZoom() {
      clearTimeout(zoomPreview);
      zoomExplored = true;
    }
    zoom.addEventListener('focus', takeOverZoom);
    zoom.addEventListener('pointerdown', takeOverZoom);
    zoom.addEventListener('input', renderZoom);
    const scopeObserver = new IntersectionObserver(([entry]) => {
      clearTimeout(zoomPreview);
      if (!entry.isIntersecting || zoomExplored || motion.matches) return;
      zoomPreview = setTimeout(() => {
        takeOverZoom();
        zoom.value = 2;
        renderZoom();
        scopeObserver.disconnect();
      }, 650);
    }, {threshold: .5});
    scopeObserver.observe($('.air-scope'));

    new ResizeObserver(drawMap).observe(map);
    new ResizeObserver(drawChart).observe(chart);
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        clearTimeout(intro);
        stop();
        return;
      }
      if (introDone || motion.matches || manual) return;
      introDone = true;
      start(14);
      intro = setTimeout(() => {
        satellite = false;
        renderScene();
      }, 2600);
    }, {threshold: .2}).observe($('.air-window'));
    motion.addEventListener('change', event => {
      if (event.matches) {
        clearTimeout(intro);
        clearTimeout(zoomPreview);
        stop();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimeout(intro);
        clearTimeout(zoomPreview);
        stop();
      }
    });

    const staticLabels = $all('[data-air-read][data-zh]').map(element =>
      bilingual(element.dataset.en || element.textContent.trim(), element.dataset.zh)
    );
    const readRows = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
    const quiz = $('#air-quiz');
    const {q, done, right, wrong, nextQ, again} = Lab.UI;
    const quizLabel = (pattern, n, score) => Object.fromEntries(['en', 'zh'].map(lang => [lang,
      pattern[lang].replace('{n}', n).replace('{s}', score).replace('{t}', questions.length)
    ]));
    const cleanBadge = ({en, zh}) => bilingual(en.replace(/^[^A-Za-z]+/u, ''), zh.replace(/^[^\p{Script=Han}]+/u, ''));
    // Shared block collection covers prose. Closed panels and controls supply their fixed text here.
    Lab.readAll(() => readRows([
      ...staticLabels, ...airSites.map(site => site.name),
      words.satellite, words.map, words.play, words.pause, words.missing, words.curriculum,
      ...$all('img[data-alt-zh]').map(photo => bilingual(photo.dataset.altEn, photo.dataset.altZh)),
      ...$all('[data-aria-zh]').map(el => bilingual(el.dataset.ariaEn || el.getAttribute('aria-label'), el.dataset.ariaZh)),
      bilingual('A', 'A'), bilingual('B', 'B'),
      ...$all('.air-axis-y span, .air-axis-x span').map(el => bilingual(el.textContent, el.textContent)),
      cleanBadge(right), nextQ, again,
      ...questions.map((_, i) => quizLabel(q, i + 1)),
      ...Array.from({length: questions.length + 1}, (_, score) => cleanBadge(quizLabel(done, 0, score)))
    ]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readRows(questions.flatMap(question => {
        const correct = question.options[question.answer];
        return [question.q, ...question.options, question.explain,
          cleanBadge(bilingual(wrong.en + correct.en, wrong.zh + correct.zh))];
      })));
    }
    Lab.quiz(quiz, questions, {count: questions.length, pool: questions});
    $('.feedback', quiz).setAttribute('role', 'status');
    // Move focus past the disabled choices, then back to the new question on Next or Replay.
    const questionText = $('.qtext', quiz);
    const explanation = $('.explain', quiz);
    questionText.tabIndex = explanation.tabIndex = -1;
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) explanation.focus();
      if (event.target.closest('.qnext')) questionText.focus();
    });
    Lab.onLang(() => {
      $all('[data-site]').forEach(element => {
        const name = airSites[Number(element.dataset.site)].name;
        element.dataset.zh = name.zh;
        element.dataset.en = name.en;
        element.textContent = Lab.L(name);
      });
      [earlier, later].forEach(button => {
        button.textContent = button === earlier ? '←' : '→';
        button.setAttribute('aria-label', Lab.L(button.dataset));
      });
      $all('img[data-alt-zh]').forEach(photo => {
        photo.alt = Lab.lang === 'zh' ? photo.dataset.altZh : photo.dataset.altEn;
      });
      $all('[data-aria-zh]').forEach(el => {
        el.dataset.ariaEn ||= el.getAttribute('aria-label');
        el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.ariaZh : el.dataset.ariaEn);
      });
      $all('.air-sr-only[role="status"]').forEach(status => { status.textContent = ''; });
      const curriculum = $('.lab-footer > p');
      if (curriculum) curriculum.textContent = Lab.L(words.curriculum);
      const voice = $('.lab-voice');
      if (voice) voice.setAttribute('aria-label', Lab.lang === 'zh' ? '朗读声音' : 'Read-aloud voice');
      const theme = $('.lab-theme');
      if (theme) theme.title = theme.ariaLabel = Lab.L(Lab.UI.theme);
      speechRequest++;
      renderScene();
      renderPlay();
      renderHour(hour);
      renderZoom();
    });
  });
})();
