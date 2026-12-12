(() => {
  'use strict';

  const fixed = [6, 8, 10, 12, 14, 16, 18, 20];
  const hillside = [8, 10, 11, 13, 15, 17, 19, 21, 23];
  const start = 22;
  const storm = 50;
  const axisMax = 54;
  const ticks = [0, 10, 20, 30, 40, 50];
  // Five-number summaries from NIST SPLETT2.DAT, using the exhibit's median-of-halves rule.
  const machineSummaries = [
    [64.5, 65.9, 67, 69, 73.6],
    [66, 67.75, 69, 70, 75],
    [68.5, 70.9, 72.4, 74.15, 78.9],
    [64.2, 66.8, 67.6, 69.35, 72.8]
  ];
  const lookup = id => document.getElementById(`rain-${id}`);
  const pair = (en, zh) => ({ en, zh });
  const number = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
  const format = value => number.format(value);
  const percent = value => `${100 * value / axisMax}%`;
  const position = (node, value) => { node.style.left = percent(value); };

  const texts = {
    replay: pair('Replay', '重播'),
    pause: pair('Pause', '暂停'),
    resume: pair('Resume', '继续播放'),
    show: pair('Show downpour', '显示暴雨读数'),
    showStart: pair('Show start', '显示起始读数'),
    save: pair('Save a snapshot', '保存对照图'),
    replace: pair('Replace snapshot', '更新对照图'),
    saved: pair('Snapshot saved. The live plot still follows the slider.', '对照图已保存。实时图仍随滑块更新。'),
    removed: pair('Snapshot removed.', '对照图已移除。'),
    none: pair('None', '无'),
    confirmed: pair('50 mm kept', '保留 50 毫米'),
    corrected: pair('22 mm restored', '更正为 22 毫米'),
    omitted: pair('Reading excluded', '排除该条读数'),
    copyNote: pair('The instrument log shows 22 mm. Restore that value and record the correction.', '原始仪器日志显示 22 毫米。恢复这个读数，并记下更正。'),
    omitNote: pair('The entry is known to be wrong, and the true value is missing. Exclude this reading from the calculation and document why.', '已证实录入有误，但原始读数找不到了。计算时排除这一条，并记录原因。'),
    median: pair('Median (mm)', '中位数（毫米）'),
    mean: pair('Mean (mm)', '平均数（毫米）'),
    iqr: pair('IQR (mm)', '四分位距（毫米）'),
    range: pair('Range (mm)', '极差（毫米）'),
    max: pair('Maximum (mm)', '最大值（毫米）'),
    typical: pair('For a typical rainy day, report the median and IQR. A long right tail can pull the mean upward. Mention a verified downpour too.', '要描述典型雨天，可报告中位数和四分位距。右侧长尾可能拉高平均数。经核实的大雨也值得一提。'),
    share: pair('For an equal share, report the mean. Dividing the total by the count gives each recorded day the same share.', '要把总雨量平分到各天，就报告平均数：用总量除以记录天数。'),
    extremes: pair('For the span of the readings, report the range. Include the maximum so readers can see the wettest day.', '要说明读数的跨度，就报告极差。也列出最大值，让读者知道雨量最大的一天有多大。'),
    photo: pair('Ali Tokay opening a tipping-bucket rain gauge on a NASA Goddard rooftop', '阿里·托凯在美国戈达德航天飞行中心的楼顶打开一台翻斗式雨量计'),
    five: pair('Five-number summary in millimeters. Minimum, lower quartile, median, upper quartile, maximum.', '五数概括，单位是毫米。依次是最小值、下四分位数、中位数、上四分位数、最大值。')
  };

  const question = (prompt, answers, explanation) => ({
    q: pair(...prompt), options: answers.map(answer => pair(...answer)), answer: 0, explain: pair(...explanation)
  });
  const bank = [
    question(['In the model, 22 becomes 50. How much does the mean rise?', '模型中把 22 改成 50，平均数增加了多少？'],
      [['About 3.1 mm', '约 3.1 毫米'], ['28 mm', '28 毫米'], ['9 mm', '9 毫米'], ['0 mm', '0 毫米']],
      ['The total rises by 28 mm. Sharing that increase across nine days gives 28 ÷ 9, about 3.1 mm.', '总雨量增加 28 毫米。把增量分到 9 天，每天增加 28 ÷ 9，约 3.1 毫米。']),
    question(['When 22 becomes 50, why does the median stay at 14?', '把 22 改成 50 以后，中位数为什么仍是 14？'],
      [['14 still holds the fifth position.', '14 仍排在第 5 位。'], ['The total stays the same.', '总雨量不变。'], ['The median always equals the mean.', '中位数总等于平均数。'], ['Fifty is automatically erased.', '50 被自动删掉。']],
      ['There are nine sorted readings. Both 22 and 50 sit after the fifth value, which stays 14.', '9 个读数由小到大排列。22 和 50 都排在第 5 位之后，第 5 个数仍是 14。']),
    question(['A basic box plot has summary 6, 9, 14, 19, 22. What does its box span?', '一个基本箱线图的五数概括为 6、9、14、19、22。箱子从哪里到哪里？'],
      [['9 to 19', '9 到 19'], ['6 to 22', '6 到 22'], ['9 to 14', '9 到 14'], ['14 to 19', '14 到 19']],
      ['The lower and upper quartiles are 9 and 19. They set the two edges of the box.', '下四分位数是 9，上四分位数是 19。这两个数确定了箱子的两端。']),
    question(['The minimum is 6, maximum is 50, Q₁ is 9, and Q₃ is 19. What are the range and IQR?', '最小值为 6，最大值为 50，Q₁ 为 9，Q₃ 为 19。极差和四分位距各是多少？'],
      [['Range 44 and IQR 10', '极差 44，四分位距 10'], ['Range 10 and IQR 44', '极差 10，四分位距 44'], ['Range 34 and IQR 10', '极差 34，四分位距 10'], ['Range 50 and IQR 19', '极差 50，四分位距 19']],
      ['Subtract 6 from 50 for the range. Subtract 9 from 19 for the IQR.', '用 50 减 6 得到极差，用 19 减 9 得到四分位距。']),
    question(['Two gauges confirm a rare 50 mm reading. How should the station handle it?', '两台雨量计都证实了这次罕见的 50 毫米读数。站点该怎么处理？'],
      [['Keep it and note the storm.', '保留读数，并注明有过一场大雨。'], ['Delete it because it is large.', '因为读数太大，把它删掉。'], ['Replace it with the median.', '把它换成中位数。'], ['Replace it with the mean.', '把它换成平均数。']],
      ['A verified reading belongs in the record. A large value is a reason to check the source.', '核实后的读数应当保留。遇到特别大的数，先查它的来源。']),
    question(['A log shows 22 mm and someone entered 50 mm. What is a defensible edit?', '原始日志显示 22 毫米，有人录成了 50 毫米。怎样修改才有依据？'],
      [['Correct it to 22 and log the change.', '改为 22，并记下这次更正。'], ['Drop the entire day.', '删掉当天的全部记录。'], ['Use 36, halfway between the two.', '取两个数的平均值 36。'], ['Keep 50 because it was entered first.', '50 先被录入，继续保留。']],
      ['The instrument log documents the correct reading. A change note lets others check the correction.', '仪器日志提供了正确读数。把更正记下来，别人就能复核。']),
    question(['Most readings are 6 to 20 mm. One is a verified 50 mm. Which pair describes the center and spread of the middle readings?', '大多数读数在 6 到 20 毫米之间。有一天经核实为 50 毫米。用哪两个量描述中间数据的中心和分散程度？'],
      [['Median and IQR', '中位数和四分位距'], ['Maximum and range', '最大值和极差'], ['Mean and maximum', '平均数和最大值'], ['Minimum and sum', '最小值和总和']],
      ['The median tracks the middle rank. The IQR shows how wide the middle half is.', '中位数反映排序后的中间位置。四分位距反映中间一半数据有多分散。']),
    question(['A fence is at 34 mm. The two largest readings are 20 and 50 mm. Where does the right whisker end in the fence plot?', '上界限是 34 毫米，最大的两个读数是 20 和 50 毫米。按界限画箱线图时，右须止于哪里？'],
      [['20 mm', '20 毫米'], ['34 mm', '34 毫米'], ['50 mm', '50 毫米'], ['35 mm', '35 毫米']],
      ['The whisker stops at 20, the largest reading inside the fences. The plot marks 50 with a separate point.', '界限以内的最大读数是 20，所以右须止于 20。50 另用一个点标出。'])
  ];

  function median(sorted) {
    const center = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[center] : (sorted[center - 1] + sorted[center]) / 2;
  }

  function summarize(readings) {
    const sorted = [...readings].sort((a, b) => a - b);
    const count = sorted.length;
    const half = Math.floor(count / 2);
    const sum = sorted.reduce((total, value) => total + value, 0);
    const low = median(sorted.slice(0, half));
    const high = median(sorted.slice(-half));
    const min = sorted[0];
    const max = sorted[count - 1];
    return { sorted, count, sum, mean: sum / count, min, low, median: median(sorted), high, max, range: max - min, iqr: high - low };
  }

  function piece(parent, className, tag = 'span') {
    const node = document.createElement(tag);
    node.className = className;
    parent.append(node);
    return node;
  }

  function widthBetween(node, from, to) {
    position(node, from);
    node.style.width = percent(to - from);
  }

  function fencesFor(sample) {
    const lower = sample.low - 1.5 * sample.iqr;
    const upper = sample.high + 1.5 * sample.iqr;
    const outside = value => value < lower || value > upper;
    return { lower, upper, outside };
  }

  function miniPlot(host, { showRaw = false, min = 0, max = axisMax } = {}) {
    const scale = value => axisMax * (value - min) / (max - min);
    const place = (node, value) => position(node, scale(value));
    const rail = piece(host, 'rain-boxrail');
    const caps = [piece(host, 'rain-boxcap'), piece(host, 'rain-boxcap')];
    const box = piece(host, 'rain-box');
    const center = piece(host, 'rain-boxmedian');
    const guides = [piece(host, 'rain-fence'), piece(host, 'rain-fence')];
    const flags = piece(host, 'rain-flag-layer');
    if (showRaw) place(piece(host, 'rain-raw'), storm);

    let lastSample;
    let lastFences;
    return (sample, fences) => {
      if (sample === lastSample && fences === lastFences) return;
      lastSample = sample;
      lastFences = fences;
      const { lower, upper, outside } = fencesFor(sample);
      const inside = fences ? sample.sorted.filter(value => !outside(value)) : sample.sorted;
      const left = inside[0];
      const right = inside[inside.length - 1];
      widthBetween(rail, scale(left), scale(right));
      widthBetween(box, scale(sample.low), scale(sample.high));
      place(caps[0], left);
      place(caps[1], right);
      place(center, sample.median);

      [lower, upper].forEach((fence, index) => {
        guides[index].hidden = !fences || fence < min || fence > max;
        if (!guides[index].hidden) place(guides[index], fence);
      });
      flags.replaceChildren();
      if (fences) {
        sample.sorted.filter(outside).forEach(value => {
          place(piece(flags, 'rain-flag'), value);
        });
      }
    };
  }

  function renderMachinePlots() {
    const scale = { min: 64, max: 80 };
    lookup('machine-rows').querySelectorAll('.rain-mini').forEach((host, index) => {
      const sorted = machineSummaries[index];
      const [min, low, median, high, max] = sorted;
      miniPlot(host, scale)({ sorted, min, low, median, high, max, iqr: high - low }, false);
    });
    [64, 68, 72, 76, 80].forEach(tick => {
      const label = piece(lookup('machine-axis'), 'rain-tick');
      label.textContent = tick;
      label.style.left = `${100 * (tick - scale.min) / (scale.max - scale.min)}%`;
    });
  }

  function setup() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const slider = lookup('value');
    const archiveSlider = lookup('archive-value');
    const handle = lookup('handle');
    const numberLine = lookup('plot');
    const graph = numberLine.parentElement;
    const guide = lookup('guide');
    const dots = fixed.map(() => piece(lookup('dots'), 'rain-dot'));
    const ranks = Array.from({ length: fixed.length + 1 }, () => piece(lookup('ranks'), '', 'li'));
    const meanMarker = lookup('mean-track').querySelector('.rain-marker');
    const medianMarker = lookup('median-track').querySelector('.rain-marker');
    const beforeStats = summarize([...fixed, start]);
    const hillStats = summarize(hillside);
    const beforePlot = miniPlot(lookup('before'));
    const afterPlot = miniPlot(lookup('after'));
    const savedPlot = miniPlot(lookup('saved'));
    const hillPlot = miniPlot(lookup('hill'));
    const evidencePlot = miniPlot(lookup('evidence'), { showRaw: true });
    miniPlot(lookup('anatomy'), { min: 6, max: 22 })(beforeStats, false);
    renderMachinePlots();
    const setValueText = (id, value) => {
      const target = lookup(id);
      const next = format(value);
      if (target.textContent !== next) target.textContent = next;
    };
    const setText = (id, copy) => {
      const target = lookup(id);
      const next = Lab.L(copy);
      if (target.textContent !== next) target.textContent = next;
    };
    const unit = value => Lab.lang === 'zh' ? `${format(value)} 毫米` : `${format(value)} mm`;
    const setButtons = (id, key, selected) => {
      lookup(id).querySelectorAll(`button[data-${key}]`).forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset[key] === selected));
      });
    };

    let value = reduced.matches ? storm : start;
    let current = summarize([...fixed, value]);
    let saved = null;
    let archiveMessage = null;
    let view = 'after';
    let lens = 'mean';
    let evidence = 'storm';
    let evidenceStats;
    let machine = 2;
    let frame = 0;
    let elapsed = 0;
    let paused = false;
    let dragging = null;
    let moved = false;

    ticks.forEach(tick => {
      position(piece(numberLine.querySelector('.rain-grid'), 'rain-tick-line'), tick);
      [numberLine.querySelector('.rain-axis'), document.querySelector('#box-archive .rain-mini-axis'), lookup('evidence-axis')].forEach(axis => {
        const label = piece(axis, 'rain-tick');
        label.textContent = tick;
        position(label, tick);
      });
    });
    position(lookup('mean-track').querySelector('i'), beforeStats.mean);
    position(lookup('median-track').querySelector('i'), beforeStats.median);

    function renderCenter() {
      const middle = Math.floor(ranks.length / 2);
      const ranked = fixed.map(value => ({ value, moving: false }));
      ranked.push({ value, moving: true });
      ranked.sort((a, b) => a.value - b.value);
      const quartileRanks = [1, 2, 6, 7];
      const selected = lens === 'mean' ? ranks.map((_, index) => index) : lens === 'median' ? [middle] : quartileRanks;
      ranks.forEach((node, index) => {
        const reading = ranked[index];
        node.textContent = reading.value;
        node.classList.toggle('is-moving', reading.moving);
        node.classList.toggle('is-focus', selected.includes(index));
      });
      dots.forEach((dot, index) => {
        const rank = ranked.findIndex(reading => !reading.moving && reading.value === fixed[index]);
        position(dot, fixed[index]);
        dot.style.top = '91px';
        dot.classList.toggle('is-focus', selected.includes(rank));
      });
      position(handle, value);
      handle.style.top = fixed.includes(value) ? '65px' : '91px';
      widthBetween(guide, Math.min(start, value), Math.max(start, value));
      position(meanMarker, current.mean);
      position(medianMarker, current.median);
      lookup('value-text').textContent = unit(value);
      slider.value = value;
      slider.setAttribute('aria-valuetext', unit(value));
      setValueText('bubble', value);
      setValueText('mean', current.mean);
      setValueText('median', current.median);
      setValueText('sum', current.sum);
      setValueText('count', current.count);
      setValueText('mean-copy', current.mean);
      setValueText('middle', middle + 1);
      setValueText('median-copy', current.median);
      lookup('q1-copy').textContent = `(${ranked[1].value} + ${ranked[2].value}) ÷ 2 = ${format(current.low)}`;
      lookup('q3-copy').textContent = `(${ranked[6].value} + ${ranked[7].value}) ÷ 2 = ${format(current.high)}`;
    }

    function selectedSample() {
      if (view === 'before') return beforeStats;
      if (view === 'hill') return hillStats;
      if (view === 'saved') return saved.stats;
      return current;
    }

    function renderArchive() {
      const fences = lookup('fences').checked;
      const compare = lookup('compare').checked;
      beforePlot(beforeStats, fences);
      afterPlot(current, fences);
      if (saved) savedPlot(saved.stats, fences);
      if (compare) hillPlot(hillStats, fences);
      lookup('hill-row').hidden = !compare;
      lookup('hill-pick').hidden = !compare;
      lookup('fence-note').hidden = !fences;
      lookup('saved-row').hidden = !saved;
      lookup('remove').hidden = !saved;
      lookup('summary-picks').querySelector('[data-summary="saved"]').hidden = !saved;
      setText('pin-text', saved ? texts.replace : texts.save);
      lookup('live-reading').textContent = unit(value);
      if (saved) lookup('saved-reading').textContent = unit(saved.value);
      lookup('archive-value-text').textContent = unit(value);
      archiveSlider.value = value;
      archiveSlider.setAttribute('aria-valuetext', unit(value));
      setButtons('summary-picks', 'summary', view);
      ['before', 'after', 'saved', 'hill'].forEach(key => {
        lookup(`${key}-row`).classList.toggle('is-selected', key === view);
      });
      const sample = selectedSample();
      setValueText('min', sample.min);
      setValueText('q1', sample.low);
      setValueText('q2', sample.median);
      setValueText('q3', sample.high);
      setValueText('max', sample.max);
      lookup('span').textContent = `${format(sample.max)} − ${format(sample.min)} = ${format(sample.range)}`;
      lookup('iqr').textContent = `${format(sample.high)} − ${format(sample.low)} = ${format(sample.iqr)}`;
      lookup('fence-readout').hidden = !fences;
      if (fences) {
        const { lower, upper, outside } = fencesFor(sample);
        lookup('fence-values').textContent = `${format(lower)} / ${format(upper)}`;
        const flagged = sample.sorted.filter(outside);
        if (flagged.length) lookup('flag-values').textContent = flagged.map(format).join(', ');
        else setText('flag-values', texts.none);
      }
    }

    function renderReport() {
      const purpose = lookup('purpose').value;
      const pairings = { typical: ['median', 'iqr'], share: ['mean'], extremes: ['range', 'max'] };
      const [a, b] = pairings[purpose];
      setText('report-note', texts[purpose]);
      setText('report-a-label', texts[a]);
      setValueText('report-a', evidenceStats[a]);
      lookup('report-b-row').hidden = !b;
      if (b) {
        setText('report-b-label', texts[b]);
        setValueText('report-b', evidenceStats[b]);
      }
    }

    function renderEvidence() {
      const isStorm = evidence === 'storm';
      const omit = !isStorm && lookup('omit').checked;
      evidenceStats = summarize(omit ? fixed : [...fixed, isStorm ? storm : start]);
      setButtons('records', 'case', evidence);
      lookup('storm-record').hidden = !isStorm;
      lookup('copy-record').hidden = isStorm;
      lookup('omit-label').hidden = isStorm;
      setText('reviewed', isStorm ? texts.confirmed : omit ? texts.omitted : texts.corrected);
      setText('copy-note', omit ? texts.omitNote : texts.copyNote);
      evidencePlot(evidenceStats, false);
      setValueText('evidence-n', evidenceStats.count);
      setValueText('evidence-mean', evidenceStats.mean);
      setValueText('evidence-median', evidenceStats.median);
      renderReport();
    }

    function update(next) {
      value = Number(next);
      current = summarize([...fixed, value]);
      renderCenter();
      renderArchive();
    }

    function syncPlayLabel() {
      const label = reduced.matches ? value === storm ? texts.showStart : texts.show
        : frame ? texts.pause : paused ? texts.resume : texts.replay;
      setText('play-text', label);
    }

    function stop(keepProgress = false) {
      cancelAnimationFrame(frame);
      frame = 0;
      graph.classList.remove('is-playing');
      paused = keepProgress;
      if (!paused) elapsed = 0;
      syncPlayLabel();
    }

    function play() {
      if (reduced.matches) {
        update(value === storm ? start : storm);
        syncPlayLabel();
        return;
      }
      if (!paused) update(start);
      paused = false;
      const kickoff = performance.now() - elapsed;
      graph.classList.add('is-playing');
      function step(now) {
        elapsed = now - kickoff;
        const progress = Math.min(1, Math.max(0, (elapsed - 380) / 1800));
        const smooth = progress * progress * (3 - 2 * progress);
        const point = start + (storm - start) * smooth;
        const next = Math.round(point);
        if (next !== value) update(next);
        position(handle, point);
        position(meanMarker, (beforeStats.sum + point - start) / beforeStats.count);
        widthBetween(guide, start, point);
        if (progress < 1) frame = requestAnimationFrame(step);
        else stop();
      }
      frame = requestAnimationFrame(step);
      syncPlayLabel();
    }

    function takeControl() {
      moved = true;
      stop();
    }

    [slider, archiveSlider].forEach(input => {
      input.addEventListener('pointerdown', takeControl);
      input.addEventListener('input', () => {
        takeControl();
        update(input.value);
        syncPlayLabel();
      });
    });
    handle.addEventListener('pointerdown', event => {
      if (dragging !== null || event.button !== 0) return;
      event.preventDefault();
      takeControl();
      const bounds = numberLine.getBoundingClientRect();
      dragging = { id: event.pointerId, x: event.clientX, value, span: bounds.width };
      graph.classList.add('is-dragging');
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener('pointermove', event => {
      if (!dragging || dragging.id !== event.pointerId) return;
      const delta = axisMax * (event.clientX - dragging.x) / dragging.span;
      const next = Math.max(Number(slider.min), Math.min(axisMax, Math.round(dragging.value + delta)));
      if (next !== value) {
        update(next);
        syncPlayLabel();
      }
    });
    handle.addEventListener('lostpointercapture', () => {
      dragging = null;
      graph.classList.remove('is-dragging');
    });
    lookup('replay').onclick = () => {
      moved = true;
      if (frame) {
        stop(true);
        renderCenter();
      } else play();
    };
    lookup('reset').onclick = () => {
      takeControl();
      update(start);
      syncPlayLabel();
    };
    lookup('pin').onclick = () => {
      saved = { value, stats: current };
      view = 'saved';
      archiveMessage = texts.saved;
      setText('archive-status', archiveMessage);
      renderArchive();
    };
    lookup('remove').onclick = () => {
      saved = null;
      if (view === 'saved') view = 'after';
      archiveMessage = texts.removed;
      setText('archive-status', archiveMessage);
      renderArchive();
      lookup('pin').focus();
    };
    lookup('fences').onchange = renderArchive;
    lookup('compare').onchange = () => {
      if (!lookup('compare').checked && view === 'hill') view = 'after';
      renderArchive();
    };
    function onPick(id, key, run) {
      lookup(id).addEventListener('click', event => {
        const item = event.target.closest(`button[data-${key}]`);
        if (item) run(item.dataset[key]);
      });
    }
    onPick('summary-picks', 'summary', next => {
      view = next;
      renderArchive();
    });
    onPick('lenses', 'lens', next => {
      lens = next;
      setButtons('lenses', 'lens', lens);
      ['mean', 'median', 'quartile'].forEach(key => { lookup(`${key}-lens`).hidden = key !== lens; });
      renderCenter();
    });
    onPick('records', 'case', next => {
      evidence = next;
      renderEvidence();
    });
    lookup('omit').onchange = renderEvidence;
    lookup('purpose').onchange = renderReport;

    function renderMachineSelection() {
      setButtons('machine-rows', 'machine', String(machine));
      const [, low, middle, high] = machineSummaries[machine];
      setValueText('machine-median', middle);
      setValueText('machine-iqr', high - low);
    }
    onPick('machine-rows', 'machine', next => {
      machine = Number(next);
      renderMachineSelection();
    });

    lookup('speak').onclick = () => {
      const reading = Lab.lang === 'zh'
        ? `移动的雨量读数是 ${unit(value)}。平均数是 ${unit(current.mean)}。中位数是 ${unit(current.median)}。`
        : `The moving reading is ${format(value)} millimeters. Mean ${format(current.mean)}. Median ${format(current.median)}. All readings in millimeters.`;
      Lab.speak(reading);
    };
    lookup('speak-summary').onclick = () => {
      const stats = selectedSample();
      const readings = [stats.min, stats.low, stats.median, stats.high, stats.max].map(format);
      Lab.speak(`${Lab.L(texts.five)} ${readings.join(Lab.lang === 'zh' ? '、' : ', ')}.`);
    };

    reduced.addEventListener('change', () => {
      if (reduced.matches && (frame || paused)) {
        stop();
        update(storm);
      }
      syncPlayLabel();
    });
    Lab.onLang(() => {
      lookup('photo').alt = Lab.L(texts.photo);
      if (archiveMessage) setText('archive-status', archiveMessage);
      syncPlayLabel();
      renderCenter();
      renderArchive();
      renderEvidence();
      renderMachineSelection();
    });
    const quiz = lookup('quiz-host');
    Lab.quiz(quiz, bank, { count: bank.length });
    const prompt = quiz.querySelector('.qtext');
    prompt.tabIndex = -1;
    quiz.querySelector('.feedback').setAttribute('role', 'status');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.qnext')) prompt.focus();
      else if (event.target.closest('.opt')) quiz.querySelector('.qnext').focus();
    });

    const bilingualClips = copies => copies.flatMap(copy => [[copy.en, 'en'], [copy.zh, 'zh']]);
    const ui = Lab.UI;
    Lab.readAll(() => {
      const labels = Array.from(document.querySelectorAll('main [data-zh]'), element =>
        pair(element.dataset.en || element.textContent.trim(), element.dataset.zh));
      return bilingualClips([...labels, ...Object.values(texts), ui.right, ui.nextQ, ui.again,
        pair('Q₁', 'Q₁'), pair('Q₃', 'Q₃'), pair('CC BY 2.0', 'CC BY 2.0')]);
    });
    Lab.registerPool(() => bilingualClips(bank.flatMap(({ q, options, answer, explain }) => [
      q, ...options, explain, pair(ui.wrong.en + options[answer].en, ui.wrong.zh + options[answer].zh)
    ])));

    if (!reduced.matches && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        if (!moved && !reduced.matches) play();
      });
      observer.observe(numberLine);
    }
  }

  Lab.ready(setup);
})();
