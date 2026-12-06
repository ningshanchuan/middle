(() => {
  const { L, fmt } = Lab;
  const t = wgText;
  const $ = id => document.getElementById(id);
  const set = (id, label) => { $(id).textContent = L(label); };
  const pressed = (el, value) => el.setAttribute('aria-pressed', String(value));
  const stopById = id => wgStops.find(stop => stop.id === id);
  const lanes = ['--wg-aqua', '--wg-accent', '--wg-lilac'];
  const deckColors = ['--wg-mint', '--wg-peach', '--wg-mauve'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const copy = {
    title: t('World Grooves: Rhythms Around the Globe', '环球节奏之旅'),
    play: t('▶ Play groove', '▶ 播放节奏'),
    stop: t('■ Stop', '■ 停止'),
    ringPlay: t('▶ Play the necklace', '▶ 播放项链节奏'),
    polyPlay: t('▶ Play both rings', '▶ 播放两圈'),
    polyCheck: t('▶ Play and check', '▶ 播放验证'),
    tapStart: t('▶ Start count-in', '▶ 开始预备拍'),
    mute: t('Mute', '静音'),
    solo: t('Solo', '独听'),
    mixRestored: t('All layers are on.', '所有声部都打开了。'),
    mixSilent: t('All layers are muted. Restore the mix to hear them.', '所有声部都静音了。恢复声部就能继续听。'),
    soloLane: t('Only {name} is playing.', '现在只听{name}。'),
    mutedLane: t('{name} muted.', '{name}已静音。'),
    unmutedLane: t('{name} unmuted.', '{name}已取消静音。'),
    noAudio: t('Sound is unavailable. You can still follow the highlights.', '声音暂时无法播放，你仍可以跟着高亮标记玩。'),
    spot: t('Spot {n}', '第 {n} 格'),
    hitCount: t('{n} hits', '{n} 颗'),
    singleHit: t('1 hit', '1 颗'),
    count: t('{hits} hits in {steps} spots', '{hits} 颗响珠，共 {steps} 格'),
    singleCount: t('1 hit in {steps} spots', '1 颗响珠，共 {steps} 格'),
    gapList: t('The gaps are {short} or {long} steps wide.', '间隔只有 {short} 格或 {long} 格两种。'),
    sameGap: t('Each gap is {n} steps wide.', '每个间隔都是 {n} 格。'),
    oneStep: t('Every spot sounds. Each gap is one step.', '每格都响，每个间隔都是一格。'),
    dropMiss: t('Move the hit to a hollow bead.', '把响珠移到空心珠的位置吧。'),
    ringName: t('Your loop', '你的循环'),
    spacing: t('★ You found the 3, 3, 2 spacing. It makes a Cuban pattern called tresillo.', '★ 你找到了 3、3、2 格的排法。这是古巴常见的三击型节奏。'),
    spacingTry: t('Hear the shorter last gap? The gaps of 3, 3, and 2 make the Cuban tresillo.', '听到最后一段较短了吗？古巴三击型的间隔是 3、3、2 格。'),
    euclid: t('This way of spacing hits gives a Euclidean rhythm.', '这样把响珠尽量排匀，得到的叫欧几里得节奏。'),
    ringThree: t('3 claps · 2 knocks', '拍手 3 下 · 敲击 2 下'),
    ringFour: t('4 claps · 3 knocks', '拍手 4 下 · 敲击 3 下'),
    ringTime: t('2.4 seconds per lap', '每圈 2.4 秒'),
    together: t('★ You caught it! The rings meet only at the top.', '★ 你猜对了！两圈只在顶端一起响。'),
    halfway: t('Only the knock sounds at the bottom.', '转到底部时，只有内圈敲一下。'),
    polyObserved: t('Both rings sound at the top.', '两圈在顶端一起响。'),
    polyWhy: t('Different rhythms playing together make a polyrhythm.', '几种不同的节奏同时响，这里叫复节奏。'),
    morePoly: t('Try four against three', '试试四对三'),
    lessPoly: t('Back to three against two', '回到三对二'),
    clapPlay: t('Start the rings. Then try clapping with the outer ring.', '先播放两圈，再试着跟着外圈拍手。'),
    clapWait: t('Wait for the hand to reach the top.', '等指针走到顶端。'),
    near: t('Right with the beat.', '跟得真准。'),
    early: t('A little early. Wait for the next hit.', '稍微早了一点。再等下一下。'),
    late: t('A little late. Aim for the next hit.', '稍微晚了一点。试着跟住下一下。'),
    tapIntro: t('Try the pad. Tap it or focus it and press Space.', '试试打拍子按钮。点一下，或选中后按空格键。'),
    tapPractice: t('That’s your hit. Start the count-in whenever you’re ready.', '这就是你打的一拍。准备好了，就开始预备拍吧。'),
    ready: t('Get ready. Four beats first.', '准备好，先跟四拍。'),
    go: t('Tap when each tile lights up.', '每亮一格就拍一下。'),
    again: t('That beat already has a tap. Listen for the next one.', '这一拍已经记下了。听下一拍。'),
    tapEnd: t('{n} of 8 on the beat. Play again any time.', '8 拍里有 {n} 拍跟准了。随时可以再来。'),
    tapStar: t('★ {n} of 8 on the beat. You kept the groove going!', '★ 8 拍里有 {n} 拍跟准了。你稳稳跟住了节奏！'),
    tempo: t('{n} beats/min', '每分钟 {n} 拍'),
    clickOnly: t('Steady clicks', '稳定的节拍声'),
    watch: t('▶ Watch on YouTube', '▶ 在 YouTube 观看'),
    source: t('Cultural source', '文化资料'),
    storyLabel: t('Where this rhythm comes from', '了解这段节奏的来历'),
    creditLine: t('Photo · {author} · Wikimedia Commons · {license}', '照片 · {author} · 维基共享资源 · {license}'),
    credit: t('Photo ·', '照片 ·'),
    commons: t('Wikimedia Commons', '维基共享资源'),
    footer: t('Music enrichment · World rhythms and Chinese opera percussion', '音乐课外拓展 · 世界节奏与京剧锣鼓')
  };

  function feedback(id, label) {
    const el = $(id);
    el.hidden = !label;
    const message = Array.isArray(label) ? label.map(L).join(' ') : L(label);
    if (el.textContent !== message) el.textContent = message;
  }

  let mapStop = stopById('clave');
  let performanceStop = mapStop;
  let muted = new Set();
  let solo = -1;
  let mixMessage = null;
  let mapColumn = -1;
  let mapRows = [];
  const local = (el, label) => el.setAttribute('aria-label', L(label));
  const fill = (label, values) => Object.fromEntries(['en', 'zh'].map(lang => [
    lang, Object.entries(values).reduce((result, [key, value]) =>
      result.replace('{' + key + '}', value[lang] ?? value), label[lang])
  ]));

  for (const [i, stop] of wgStops.entries()) {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'wg-pin';
    pin.dataset.stop = stop.id;
    pin.style.setProperty('--x', stop.x + '%');
    pin.style.setProperty('--y', stop.y + '%');
    pin.style.setProperty('--pin', stop.color);
    const mark = document.createElement('span');
    mark.className = 'wg-pin-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = i + 1;
    pin.append(mark);
    pin.onclick = () => chooseStop(stop);
    $('map-pins').append(pin);

    const list = document.createElement('button');
    list.type = 'button';
    list.style.setProperty('--pin', stop.color);
    list.innerHTML = '<span aria-hidden="true">' + (i + 1) + '</span><b></b>';
    list.onclick = pin.onclick;
    $('map-stops').append(list);

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'wg-btn';
    tab.onclick = () => {
      performanceStop = stop;
      renderPerformance();
    };
    $('performance-tabs').append(tab);
  }

  function chooseStop(stop) {
    if (mapStop !== stop) {
      mapStop = stop;
      muted = new Set();
      solo = -1;
      mixMessage = null;
      renderMap();
    }
    playMap();
  }

  const audible = index => solo === -1 ? !muted.has(index) : index === solo;
  function playLayers(groove, step, sound, allow = () => true, level = 1) {
    groove.layers.forEach(([, voice, hits, accents], i) => {
      const hit = hits.indexOf(step);
      if (hit >= 0 && allow(i)) sound(voice, (accents?.includes(hit) ? 1 : .7) * level);
    });
  }

  function renderMap() {
    wgStops.forEach((stop, i) => {
      const pin = $('map-pins').children[i];
      local(pin, stop.location);
      pressed(pin, stop === mapStop);
      const list = $('map-stops').children[i];
      list.lastElementChild.textContent = L(stop.place);
      pressed(list, stop === mapStop);
    });
    set('map-location', mapStop.location);
    set('groove-name', mapStop.name);
    set('map-listen', mapStop.listen);
    $('map-tracks').innerHTML = mapStop.layers.map(([label, , hits], lane) => {
      const cells = Array.from({length: mapStop.steps}, (_, step) =>
        '<i class="wg-track-cell' + (hits.includes(step) ? ' wg-hit' : '') +
        (step % mapStop.sub === 0 ? ' wg-pulse' : '') + '"></i>');
      return '<div class="wg-lane"><p>' + L(label) + '</p><div class="wg-track" aria-hidden="true" style="--lane:var(' + deckColors[lane] +
        ');grid-template-columns:repeat(' + mapStop.steps + ',minmax(0,1fr))">' + cells.join('') + '</div></div>';
    }).join('');
    mapRows = Array.from($('map-tracks').querySelectorAll('.wg-track'));
    mapColumn = -1;
    $('map-mixer').innerHTML = mapStop.layers.map(([label], i) =>
      '<div class="wg-mixer-row" style="--lane:var(' + deckColors[i] + ')"><span class="wg-mixer-name">' + L(label) +
      '</span><button type="button" class="wg-btn">' + L(copy.mute) +
      '</button><button type="button" class="wg-btn">' + L(copy.solo) + '</button></div>').join('');
    Array.from($('map-mixer').children).forEach((row, i) => {
      const [, muteButton, soloButton] = row.children;
      const name = L(mapStop.layers[i][0]);
      muteButton.setAttribute('aria-label', L(copy.mute) + ' · ' + name);
      soloButton.setAttribute('aria-label', L(copy.solo) + ' · ' + name);
      muteButton.onclick = () => {
        if (solo === i) solo = -1;
        if (muted.has(i)) muted.delete(i);
        else muted.add(i);
        mixMessage = fill(muted.has(i) ? copy.mutedLane : copy.unmutedLane, {name: mapStop.layers[i][0]});
        updateMixer();
      };
      soloButton.onclick = () => {
        solo = solo === i ? -1 : i;
        mixMessage = null;
        updateMixer();
        if (solo !== -1 && wgSound.active() !== 'map') playMap();
      };
    });
    updateMixer();
  }

  function updateMixer() {
    Array.from($('map-mixer').children).forEach((row, i) => {
      pressed(row.children[1], muted.has(i));
      pressed(row.children[2], i === solo);
      mapRows[i].classList.toggle('wg-muted', !audible(i));
    });
    const message = solo !== -1
      ? [fill(copy.soloLane, {name: mapStop.layers[solo][0]}), mapStop.answer]
      : muted.size === mapStop.layers.length ? copy.mixSilent : mixMessage;
    feedback('mixer-feedback', message);
  }
  $('reset-mix').onclick = () => {
    muted.clear();
    solo = -1;
    mixMessage = copy.mixRestored;
    updateMixer();
  };

  function paintMap(column) {
    if (column === mapColumn) return;
    for (const row of mapRows) {
      row.children[mapColumn]?.classList.remove('wg-now');
      row.children[column]?.classList.add('wg-now');
    }
    mapColumn = column;
  }

  function playMap() {
    const groove = mapStop;
    start('map', 60 / groove.bpm / groove.sub,
      (step, sound) => playLayers(groove, step % groove.steps, sound, audible),
      phase => paintMap(phase < 0 ? -1 : Math.floor(phase) % groove.steps));
  }

  $('watch-stop').onclick = () => {
    performanceStop = mapStop;
    stopTransport();
    renderPerformance();
    $('performance-watch').focus({preventScroll: true});
  };

  function renderPerformance() {
    wgStops.forEach((stop, i) => {
      const tab = $('performance-tabs').children[i];
      tab.textContent = L(stop.place);
      pressed(tab, stop === performanceStop);
    });
    const p = performanceStop;
    const [file, author, license, licensePath] = p.photo;
    const [video, videoTitle, publisher] = p.video;
    const filePage = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file.replaceAll(' ', '_'));
    const licensePage = licensePath.startsWith('publicdomain') ? licensePath : 'licenses/' + licensePath;
    $('performance-card').innerHTML =
      '<figure><img src="world-grooves/' + p.id + '.jpg" alt="" style="--photo-position:' +
      (p.id === 'hiphop' ? 'center 30%' : 'center') + '"><figcaption><p>' + L(p.caption) + '</p> <p>' +
      L(copy.credit) + ' ' + author + ' · <a href="' + filePage + '">' + L(copy.commons) +
      '</a> · <a href="https://creativecommons.org/' + licensePage + '/">' + license + '</a></p></figcaption></figure>' +
      '<div><div class="wg-eyebrow">' + L(p.location) + '</div><h3>' + L(videoTitle) +
      '</h3><p>' + L(p.cue) + '</p><a class="wg-btn wg-primary" id="performance-watch" href="https://www.youtube.com/watch?v=' +
      video + '" target="_blank" rel="noopener">' + L(copy.watch) + '</a><p class="wg-credit">' +
      L(publisher) + '</p><details class="wg-details"><summary>' + L(copy.storyLabel) + '</summary><p>' +
      L(p.story) + '</p><a class="wg-btn" href="' + p.source + '">' + L(copy.source) + '</a></details></div>';
    $('performance-watch').addEventListener('click', stopTransport);
  }

  // Round evenly spaced hits clockwise to make a Euclidean pattern.
  function spread(hits, steps) {
    return Array.from({length: hits}, (_, i) => Math.ceil(i * steps / hits));
  }

  function spreadGapLabel(steps, hits) {
    const width = steps / hits;
    if (width === 1) return copy.oneStep;
    if (Number.isInteger(width)) return fill(copy.sameGap, {n: width});
    return fill(copy.gapList, {short: Math.floor(width), long: Math.ceil(width)});
  }

  function hitLabel(n) {
    return n === 1 ? copy.singleHit : fill(copy.hitCount, {n});
  }

  const names = [
    t('Wood click', '木棒声'), t('Low drum', '低音鼓'), t('Shaker', '沙锤')
  ];
  const presets = [
    {name: t('Three close hits', '紧挨着的三下'), n: 8, hits: [0, 1, 2]},
    {name: t('Tresillo · Cuban three-hit pattern', '三击型 · 古巴的三下节奏'), n: 8, hits: [0, 3, 6]},
    {name: t('Cinquillo · Cuban five-hit pattern', '五击型 · 古巴的五下节奏'), n: 8, hits: [0, 2, 3, 5, 6]},
    {name: t('West African seven-hit bell pattern', '西非七击铃型'), n: 12, hits: [0, 2, 4, 5, 7, 9, 11]},
    {name: t('Custom', '自定义'), n: 8, hits: []}
  ];
  const beadVoices = ['wood', 'bass', 'shake'];
  let beadN = 8;
  let beadHits = 3;
  let beadTracks = [[0, 1, 2], [], []];
  let beadLane = 0;
  let beadPreset = 0;
  let beadGuess = null;
  let beadFeedback = null;
  let beadResult = null;
  let beadMove = null;
  let beadFocus = 0;
  let pendingSpread = null;
  let beadStep = -1;
  let drag;
  const beadButtons = () => $('bead-dots').querySelectorAll('button');

  function pos(step, total, radius) {
    const radians = 2 * Math.PI * step / total;
    return '--x:' + (50 + radius * Math.sin(radians)) + '%;--y:' +
      (50 - radius * Math.cos(radians)) + '%';
  }

  function selectOptions(id, options, value) {
    $(id).replaceChildren(...options.map((label, index) => {
      const option = document.createElement('option');
      option.textContent = L(label);
      option.value = String(index);
      return option;
    }));
    $(id).value = String(value);
  }

  function changeBeads(tracks, size, lane, preset) {
    beadTracks = tracks.map(hits => [...hits]);
    beadN = size;
    beadLane = lane;
    beadPreset = preset;
    beadHits = Math.max(1, beadTracks[beadLane].length);
    beadResult = null;
    beadMove = null;
    beadFocus = Math.min(beadFocus, beadN - 1);
    pendingSpread = null;
    beadFeedback = null;
    renderBeads();
  }

  function renderBeads() {
    const rings = [beadLane, ...[0, 1, 2].filter(i => i !== beadLane)];
    $('bead-dots').innerHTML = rings.map((lane, ring) => {
      const hits = beadTracks[lane];
      const radius = 41 - 9 * ring;
      return Array.from({length: beadN}, (_, i) => {
        const style = pos(i, beadN, radius) + ';--lane:var(' + lanes[lane] + ')';
        if (ring) {
          if (!hits.includes(i)) return '';
          return '<span class="wg-dot wg-passive wg-hit" aria-hidden="true" data-step="' + i +
            '" style="' + style + '"><i class="wg-dot-mark"></i></span>';
        }
        return '<button type="button" class="wg-dot" data-step="' + i + '" style="' + style +
          '"><span class="wg-dot-mark" aria-hidden="true">' + (i === 0 ? '1' : '') + '</span></button>';
      }).join('');
    }).join('');
    beadStep = -1;
    updateBeads();
  }

  function updateBeads() {
    const hits = beadTracks[beadLane];
    beadButtons().forEach((b, i) => {
      b.setAttribute('aria-label', fmt(copy.spot, {n: i + 1}));
      b.tabIndex = i === beadFocus ? 0 : -1;
      pressed(b, hits.includes(i));
      b.classList.toggle('wg-hit', hits.includes(i));
    });
    set('bead-title', beadLane === 0 ? copy.ringName : names[beadLane]);
    set('bead-count', fill(hits.length === 1 ? copy.singleCount : copy.count, {hits: hits.length, steps: beadN}));
    $('bead-preset').value = String(beadPreset);
    $('bead-track').value = String(beadLane);
    $('bead-steps').value = String(beadN);
    $('bead-hits').max = beadN;
    $('bead-hits').value = beadHits;
    $('hit-value').value = L(hitLabel(beadHits));
    feedback('bead-result', beadResult);
    feedback('bead-feedback', beadMove);
    Array.from($('spread-choices').children).forEach((b, i) => pressed(b, i === beadGuess));
    $('spread-beads').disabled = beadGuess === null;
    feedback('spread-feedback', beadFeedback);
  }

  function moveBead(from, to) {
    const hits = beadTracks[beadLane];
    const i = hits.indexOf(from);
    if (i < 0 || to === null || hits.includes(to)) {
      beadMove = copy.dropMiss;
      feedback('bead-feedback', beadMove);
      return;
    }
    hits[i] = to;
    hits.sort((a, b) => a - b);
    markEdited();
    beadButtons()[to].focus({preventScroll: true});
    wgSound.preview('beads', beadVoices[beadLane]);
  }

  function markEdited() {
    beadPreset = presets.length - 1;
    beadHits = Math.max(1, beadTracks[beadLane].length);
    beadResult = null;
    pendingSpread = null;
    beadFeedback = null;
    beadMove = null;
    updateBeads();
  }

  function nearBead(event) {
    const box = $('bead-ring').getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    if (Math.abs(Math.hypot(x, y) - box.width * .41) > 32) return null;
    const angle = Math.atan2(x, -y);
    return (Math.round(angle * beadN / (2 * Math.PI)) + beadN) % beadN;
  }

  $('bead-dots').addEventListener('pointerdown', event => {
    const b = event.target.closest('button[data-step]');
    if (!b || !event.isPrimary || event.button !== 0) return;
    delete b.dataset.ignoreClick;
    if (b.getAttribute('aria-pressed') !== 'true') return;
    b.setPointerCapture(event.pointerId);
    drag = {b, n: Number(b.dataset.step), id: event.pointerId, x: event.clientX, y: event.clientY, moved: false};
  });
  $('bead-dots').addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    drag.moved ||= Math.hypot(event.clientX - drag.x, event.clientY - drag.y) >= 8;
    if (!drag.moved) return;
    drag.b.classList.add('wg-dragging');
    const to = nearBead(event);
    beadButtons().forEach((b, i) => b.classList.toggle('wg-drop', i === to && !beadTracks[beadLane].includes(i)));
  });
  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const state = drag;
    drag = null;
    state.b.classList.remove('wg-dragging');
    beadButtons().forEach(b => b.classList.remove('wg-drop'));
    if (event.type === 'pointercancel' || !state.moved) return;
    state.b.dataset.ignoreClick = '1';
    const to = nearBead(event);
    if (to !== state.n) moveBead(state.n, to);
  }
  $('bead-dots').addEventListener('pointerup', endDrag);
  $('bead-dots').addEventListener('pointercancel', endDrag);
  $('bead-dots').addEventListener('focusin', event => {
    if (!event.target.matches('button[data-step]')) return;
    beadFocus = Number(event.target.dataset.step);
    beadButtons().forEach((b, i) => { b.tabIndex = i === beadFocus ? 0 : -1; });
  });
  $('bead-dots').addEventListener('click', event => {
    const b = event.target.closest('button[data-step]');
    if (!b) return;
    if (b.dataset.ignoreClick && event.detail !== 0) {
      delete b.dataset.ignoreClick;
      return;
    }
    const step = Number(b.dataset.step);
    const hits = beadTracks[beadLane];
    if (hits.includes(step)) hits.splice(hits.indexOf(step), 1);
    else {
      hits.push(step);
      hits.sort((a, b) => a - b);
      wgSound.preview('beads', beadVoices[beadLane]);
    }
    markEdited();
  });
  $('bead-dots').addEventListener('keydown', event => {
    const b = event.target.closest('button[data-step]');
    if (!b || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const from = Number(b.dataset.step);
    const to = (from + beadN + (event.key === 'ArrowLeft' ? -1 : 1)) % beadN;
    if (event.shiftKey) moveBead(from, to);
    else beadButtons()[to].focus();
  });

  function resetBeads() {
    if (wgSound.active() === 'beads') stopTransport();
    beadGuess = null;
    beadFocus = 0;
    changeBeads([presets[0].hits, [], []], 8, 0, 0);
  }
  $('reset-beads').onclick = resetBeads;
  $('spread-choices').onclick = event => {
    if (!event.target.matches('button[data-guess]')) return;
    beadGuess = Number(event.target.dataset.guess);
    pendingSpread = null;
    beadFeedback = null;
    updateBeads();
  };
  $('spread-beads').onclick = () => {
    changeBeads([spread(3, 8), [], []], 8, 0, 1);
    pendingSpread = [beadGuess === 1 ? copy.spacing : copy.spacingTry, copy.euclid];
    playBeads();
  };
  $('bead-preset').onchange = () => {
    const index = Number($('bead-preset').value);
    if (index === presets.length - 1) {
      beadPreset = index;
      return;
    }
    const preset = presets[index];
    changeBeads([preset.hits, [], []], preset.n, 0, index);
  };
  $('bead-track').onchange = () => {
    beadLane = Number($('bead-track').value);
    beadHits = Math.max(1, beadTracks[beadLane].length);
    beadResult = null;
    beadMove = null;
    renderBeads();
  };
  $('bead-steps').onchange = () => {
    const n = Number($('bead-steps').value);
    changeBeads(beadTracks.map(hits => hits.filter(i => i < n)), n, beadLane, presets.length - 1);
  };
  $('bead-hits').oninput = () => {
    beadHits = Number($('bead-hits').value);
    $('hit-value').value = L(hitLabel(beadHits));
  };
  $('spread-custom').onclick = () => {
    beadTracks[beadLane] = spread(beadHits, beadN);
    beadPreset = presets.length - 1;
    beadResult = [spreadGapLabel(beadN, beadHits), copy.euclid];
    pendingSpread = null;
    beadFeedback = null;
    updateBeads();
    playBeads();
  };

  function paintBeads(phase) {
    if (pendingSpread && phase >= beadN) {
      beadFeedback = pendingSpread;
      pendingSpread = null;
      feedback('spread-feedback', beadFeedback);
    }
    paintHand('bead-ring', phase, beadN);
    const step = phase < 0 ? -1 : Math.floor(phase) % beadN;
    if (step === beadStep) return;
    $('bead-dots').querySelectorAll('.wg-now').forEach(b => b.classList.remove('wg-now'));
    $('bead-dots').querySelectorAll('[data-step="' + step + '"]').forEach(b => b.classList.add('wg-now'));
    beadStep = step;
  }

  function playBeads() {
    start('beads', .23, (step, sound) => {
      beadTracks.forEach((hits, i) => {
        if (hits.includes(step % beadN)) sound(beadVoices[i], .8);
      });
    }, paintBeads);
  }

  let polyExtra = false;
  let polyGuess = null;
  let polyRevealed = false;
  let polyStep = -1;
  let clapFeedback = null;
  const polyLength = () => polyExtra ? 12 : 6;
  const polySplit = () => polyExtra ? [4, 3] : [3, 2];

  function renderPoly() {
    const [outer, inner] = polySplit();
    set('poly-ratio', polyExtra ? copy.ringFour : copy.ringThree);
    set('poly-duration', copy.ringTime);
    set('poly-extra', polyExtra ? copy.lessPoly : copy.morePoly);
    pressed($('poly-extra'), polyExtra);
    Array.from($('poly-choices').children).forEach((b, i) => pressed(b, i === polyGuess));
    $('poly-dots').innerHTML = [outer, inner].map((count, row) =>
      Array.from({length: count}, (_, i) =>
        '<span class="wg-dot wg-hit" data-step="' + i * polyLength() / count +
        '" style="' + pos(i, count, row ? 25 : 41) + ';--lane:var(' + lanes[row] +
        ')"><i class="wg-dot-mark">' + (i + 1) + '</i></span>').join('')).join('');
    polyStep = -1;
    updatePolyFeedback();
  }

  const polyFlip = t('Only the clap sounds at the bottom.', '转到底部时，只有外圈拍一下。');
  function updatePolyFeedback() {
    $('reset-poly').hidden = !polyExtra && !polyRevealed;
    feedback('poly-feedback', polyRevealed
      ? [polyGuess === 0 ? copy.together : copy.polyObserved, polyExtra ? polyFlip : copy.halfway, copy.polyWhy]
      : null);
    feedback('clap-feedback', clapFeedback);
  }

  $('poly-choices').onclick = event => {
    const button = event.target.closest('button[data-guess]');
    if (!button) return;
    if (wgSound.active() === 'poly') stopTransport();
    polyGuess = Number(button.dataset.guess);
    polyRevealed = false;
    renderPoly();
    refreshTransport();
  };
  $('poly-extra').onclick = () => {
    if (wgSound.active() === 'poly') stopTransport();
    polyExtra = !polyExtra;
    polyGuess = null;
    polyRevealed = false;
    clapFeedback = null;
    renderPoly();
    refreshTransport();
  };
  $('reset-poly').onclick = () => {
    if (wgSound.active() === 'poly') stopTransport();
    polyExtra = false;
    polyGuess = null;
    polyRevealed = false;
    clapFeedback = null;
    renderPoly();
    refreshTransport();
    $('play-poly').focus({preventScroll: true});
  };
  function clap() {
    if (wgSound.active() !== 'poly') clapFeedback = copy.clapPlay;
    else {
      const phase = wgSound.position();
      if (phase < 0) clapFeedback = copy.clapWait;
      else {
        const beats = phase * polySplit()[0] / polyLength();
        const drift = beats - Math.round(beats);
        clapFeedback = Math.abs(drift) <= .19 ? copy.near : drift < 0 ? copy.early : copy.late;
        wgSound.preview('poly', 'clap');
      }
    }
    updatePolyFeedback();
  }
  playOnPress($('poly-clap'), clap);

  function paintHand(id, phase, size) {
    const position = Math.max(0, motion.matches ? Math.floor(phase) : phase);
    $(id).style.setProperty('--hand', (position % size * 360 / size) + 'deg');
  }

  function paintPoly(phase) {
    const size = polyLength();
    paintHand('poly-ring', phase, size);
    const step = phase < 0 ? -1 : Math.floor(phase) % size;
    if (step !== polyStep) {
      $('poly-dots').querySelectorAll('.wg-now').forEach(b => b.classList.remove('wg-now'));
      $('poly-dots').querySelectorAll('[data-step="' + step + '"]').forEach(b => b.classList.add('wg-now'));
      polyStep = step;
    }
    if (!polyRevealed && phase >= size) {
      polyRevealed = true;
      updatePolyFeedback();
    }
  }

  function playPoly() {
    const size = polyLength();
    const [outer, inner] = polySplit();
    polyRevealed = false;
    clapFeedback = null;
    updatePolyFeedback();
    start('poly', 2.4 / size, (step, sound) => {
      if (step % (size / outer) === 0) sound('clap', .95);
      if (step % (size / inner) === 0) sound('wood', .8);
    }, paintPoly);
  }

  let backing = 0;
  let tempo = 80;
  let tapResult = {copy: copy.tapIntro};
  let tapStatus = 'idle';
  let tapSlot = -1;
  const landed = new Map();
  let tapFlash;
  for (let i = 1; i <= 8; i++) {
    const tile = document.createElement('div');
    tile.className = 'wg-tile';
    tile.textContent = i;
    $('tap-grid').append(tile);
  }

  function tellTap(label, n) {
    tapResult = {copy: label, n};
    renderTapFeedback();
  }
  function renderTapFeedback() {
    const message = tapResult.n === undefined ? L(tapResult.copy) : fmt(tapResult.copy, {n: tapResult.n});
    if ($('tap-feedback').textContent !== message) $('tap-feedback').textContent = message;
  }

  function renderTap() {
    selectOptions('tap-groove', [copy.clickOnly, ...wgStops.map(stop => stop.name)], backing);
    $('tap-tempo').value = tempo;
    $('tempo-value').value = fmt(copy.tempo, {n: tempo});
    renderTapFeedback();
  }

  function resetTap() {
    tapStatus = 'idle';
    landed.clear();
    Array.from($('tap-grid').children).forEach((tile, i) => {
      tile.className = 'wg-tile';
      tile.textContent = i + 1;
    });
    tapSlot = -1;
    tellTap(copy.tapIntro);
  }

  function drawTap(phase) {
    const beat = Math.floor(phase);
    const index = beat < 0 || beat >= 12 ? -1 : beat % 4 + (beat >= 8 ? 4 : 0);
    if (beat >= 4 && tapStatus === 'counting') {
      tapStatus = 'playing';
      tellTap(copy.go);
    }
    const tile = $('tap-grid').children[index];
    if (index === tapSlot && tile?.classList.contains('wg-counting') === (beat < 4)) return;
    $('tap-grid').children[tapSlot]?.classList.remove('wg-now', 'wg-counting');
    if (tile) tile.classList.add('wg-now', ...(beat < 4 ? ['wg-counting'] : []));
    tapSlot = index;
  }

  function endTap() {
    const count = [...landed.values()].filter(Boolean).length;
    tapStatus = 'idle';
    tellTap(count >= 6 ? copy.tapStar : copy.tapEnd, count);
    refreshTransport();
  }

  function playTap(event) {
    resetTap();
    tapStatus = 'counting';
    const groove = wgStops[backing - 1];
    const ticks = groove?.sub ?? 1;
    tellTap(copy.ready);
    if (event?.detail === 0) $('tap-pad').focus({preventScroll: true});
    start('tap', 60 / tempo / ticks, (step, sound) => {
      if (step % ticks === 0) sound('click', step < 4 * ticks ? .95 : .64);
      if (groove && step >= 4 * ticks) playLayers(groove, (step - 4 * ticks) % groove.steps, sound, undefined, .57);
    }, phase => drawTap(phase / ticks), 12 * ticks, endTap);
  }

  function tap() {
    animatePad();
    if (wgSound.active() !== 'tap') {
      wgSound.preview('tap', 'clap');
      tellTap(copy.tapPractice);
      return;
    }
    const position = wgSound.position() / (wgStops[backing - 1]?.sub ?? 1);
    if (position < 3.65) {
      tellTap(copy.ready);
      return;
    }
    const beat = Math.min(11, Math.round(position));
    const tile = $('tap-grid').children[beat - 4];
    if (!tile) return;
    const drift = position - beat;
    const onBeat = Math.abs(drift) * 60 / tempo <= .135;
    if (landed.get(beat) || (landed.has(beat) && !onBeat)) {
      tellTap(copy.again);
      return;
    }
    landed.set(beat, onBeat);
    tile.classList.add('wg-tapped');
    tile.textContent = onBeat ? '✓' : drift < 0 ? '‹' : '›';
    tellTap(onBeat ? copy.near : drift < 0 ? copy.early : copy.late);
  }

  function animatePad() {
    const pad = $('tap-pad');
    pad.classList.add('wg-pressed');
    clearTimeout(tapFlash);
    tapFlash = setTimeout(() => pad.classList.remove('wg-pressed'), 120);
  }

  function playOnPress(button, action) {
    button.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button === 0) action();
    });
    button.addEventListener('click', event => {
      if (event.detail === 0) action();
    });
    button.addEventListener('keydown', event => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      if (!event.repeat) action();
    });
  }
  playOnPress($('tap-pad'), tap);
  $('tap-reset').onclick = () => {
    if (wgSound.active() === 'tap') stopTransport();
    resetTap();
  };
  $('tap-groove').onchange = () => {
    backing = Number($('tap-groove').value);
    tempo = wgStops[backing - 1]?.bpm ?? 80;
    $('tap-reset').click();
    renderTap();
  };
  $('tap-tempo').oninput = () => {
    tempo = Number($('tap-tempo').value);
    $('tap-reset').click();
    $('tempo-value').value = fmt(copy.tempo, {n: tempo});
  };

  const transportButtons = [
    ['map', 'play-map', copy.play, playMap, 'map-feedback'],
    ['beads', 'play-beads', copy.ringPlay, playBeads, 'bead-audio'],
    ['poly', 'play-poly', copy.polyPlay, playPoly, 'poly-audio'],
    ['tap', 'tap-start', copy.tapStart, playTap, 'tap-audio']
  ];
  let silentRun = '';

  function refreshTransport() {
    for (const [id, button, label, , status] of transportButtons) {
      const ready = id === 'poly' && polyGuess !== null ? copy.polyCheck : label;
      set(button, wgSound.active() === id ? copy.stop : ready);
      if (status) feedback(status, id === silentRun ? copy.noAudio : null);
    }
    if (wgSound.active() !== 'map') paintMap(-1);
    if (wgSound.active() !== 'beads') paintBeads(-1);
    if (wgSound.active() !== 'poly') paintPoly(-1);
    if (wgSound.active() !== 'tap') drawTap(-1);
  }

  function start(id, stepTime, schedule, paint, limit, onEnd) {
    if (wgSound.active() === 'tap' && id !== 'tap') resetTap();
    silentRun = '';
    wgSound.play(id, stepTime, schedule, paint, limit, () => {
      silentRun = '';
      onEnd?.();
    }, audible => {
      if (!audible) {
        silentRun = id;
        refreshTransport();
      }
    });
    refreshTransport();
  }

  function stopTransport() {
    if (wgSound.active() === 'tap') resetTap();
    silentRun = '';
    wgSound.stop();
    refreshTransport();
  }

  transportButtons.forEach(([id, button, , play]) => {
    $(button).onclick = event => wgSound.active() === id ? stopTransport() : play(event);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTransport();
  });

  Lab.ready(() => {
    const footer = document.querySelector('.lab-footer');
    if (!footer || Lab.topic) return;
    footer.insertAdjacentHTML('afterbegin', `<div class="pn">
      <a class="card prev" href="music-listening.html" data-lab-link>
        <small data-zh="继续聆听">More listening</small><b data-zh="名曲欣赏：怎样听音乐">How to Listen: Great Music</b>
      </a>
      <a class="card next" href="../index.html#music" data-lab-link>
        <small data-zh="全部主题">All topics</small><b data-zh="音乐">Music</b>
      </a>
    </div>`);
  });

  Lab.onLang(() => {
    const theme = document.querySelector('.lab-theme');
    const voice = document.querySelector('.lab-voice');
    if (theme) theme.title = L(Lab.UI.theme);
    if (voice) voice.title = L(t('Read-aloud voice', '朗读声音'));
    if (theme) local(theme, Lab.UI.theme);
    if (voice) voice.setAttribute('aria-label', voice.title);
    document.querySelectorAll('.lab-lang button').forEach(button => pressed(button, button.dataset.lang === Lab.lang));
    const footer = document.querySelector('.lab-footer > p');
    if (footer) footer.textContent = L(copy.footer);
    // Preview URLs still use the shared breadcrumb while the catalog marks this lesson as coming soon.
    if (!Lab.topic) {
      const crumb = document.querySelector('.lab-nav .crumb');
      if (crumb) {
        let current = crumb.querySelector('.t');
        if (!current) {
          current = document.createElement('span');
          current.className = 't';
          current.setAttribute('aria-current', 'page');
          crumb.append(current);
        }
        current.textContent = '/ ' + L(copy.title);
      }
      document.title = L(copy.title) + ' · ' + L(Lab.UI.home);
    }
    renderMap();
    renderPerformance();
    selectOptions('bead-preset', presets.map(p => p.name), beadPreset);
    selectOptions('bead-track', names, beadLane);
    renderBeads();
    renderPoly();
    renderTap();
    refreshTransport();
  });

  const quiz = $('wg-quiz');
  Lab.quiz(quiz, wgQuestions, {count: wgQuestions.length});
  const quizQuestion = quiz.querySelector('.qtext');
  const quizExplanation = quiz.querySelector('.explain');
  quizQuestion.tabIndex = -1;
  quizExplanation.id = 'wg-quiz-explanation';
  quiz.querySelector('.feedback').setAttribute('role', 'status');
  const nextQuestion = quiz.querySelector('.qnext');
  nextQuestion.setAttribute('aria-describedby', quizExplanation.id);
  quiz.addEventListener('click', event => {
    if (event.target.matches('.opt') && !event.detail) nextQuestion.focus({preventScroll: true});
    if (event.target === nextQuestion) quizQuestion.focus();
  });

  // Include closed panels and off-screen states in the recording manifest.
  const allLabels = [
    ...Object.values(copy), polyFlip, ...names, ...presets.map(p => p.name),
    ...wgStops.flatMap(p => [p.place, p.location, p.name, p.listen, p.caption, p.video[1],
      p.video[2], p.answer, p.story, p.cue, ...p.layers.map(([label]) => label),
      fill(copy.creditLine, {author: p.photo[1], license: p.photo[2]})])
  ];
  const both = labels => labels.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  const join = (...labels) => t(labels.map(label => label.en).join(' '), labels.map(label => label.zh).join(' '));
  Lab.readAll(() => {
    const staticLabels = Array.from(document.querySelectorAll('[data-zh]'), el =>
      t(el.dataset.en, el.dataset.zh));
    staticLabels.push(t('World Grooves', '环球节奏之旅'));
    const safety = Array.from(document.querySelectorAll('.wg-note > [data-zh]'), el => t(el.dataset.en, el.dataset.zh));
    staticLabels.push(join(...safety));
    const sizes = [8, 12, 16];
    const numbers = sizes.flatMap(steps => Array.from({length: steps + 1}, (_, hits) =>
      fill(hits === 1 ? copy.singleCount : copy.count, {steps, hits})));
    const spots = Array.from({length: 16}, (_, i) => fill(copy.spot, {n: i + 1}));
    const hitCounts = Array.from({length: 16}, (_, i) => hitLabel(i + 1));
    const gaps = sizes.flatMap(steps => Array.from({length: steps}, (_, i) =>
      join(spreadGapLabel(steps, i + 1), copy.euclid)));
    const captions = wgStops.map(p =>
      join(p.caption, fill(copy.creditLine, {author: p.photo[1], license: p.photo[2]})));
    const labelsWithMix = wgStops.flatMap(stop => stop.layers.flatMap(([name]) => [
      fill(copy.mutedLane, {name}), fill(copy.unmutedLane, {name}), join(fill(copy.soloLane, {name}), stop.answer)
    ]));
    const ringResults = [copy.together, copy.polyObserved].flatMap(start =>
      [copy.halfway, polyFlip].map(end => join(start, end, copy.polyWhy)));
    const results = Array.from({length: 9}, (_, n) => fill(n >= 6 ? copy.tapStar : copy.tapEnd, {n}));
    const rates = new Set([...Array.from({length: 39}, (_, i) => 56 + i * 2), ...wgStops.map(stop => stop.bpm)]);
    const tempos = Array.from(rates, n => fill(copy.tempo, {n}));
    const quizUI = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...wgQuestions.map(q => {
      const answer = q.options[q.answer];
      return t(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
    }), ...Array.from({length: wgQuestions.length + 1}, (_, n) =>
      fill(Lab.UI.done, {s: n, t: wgQuestions.length})),
    ...Array.from({length: wgQuestions.length}, (_, i) => fill(Lab.UI.q, {n: i + 1, t: wgQuestions.length}))];
    const labels = [...staticLabels, ...allLabels, ...numbers, ...spots, ...hitCounts, ...gaps, ...captions,
      ...labelsWithMix, ...ringResults,
      ...results, ...tempos, ...quizUI, join(copy.spacing, copy.euclid), join(copy.spacingTry, copy.euclid)];
    return both(labels.filter(label => label.en && label.zh && !label.en.includes('{')));
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(both(wgQuestions.flatMap(q => [q.q, ...q.options, q.explain])));
  }
})();
