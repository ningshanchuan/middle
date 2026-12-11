(() => {
  const { texts, b, photos, instruments, points, roads, stops, scales, tracks, rhythms, videos, sources, quiz } = SilkContent;
  const $ = Lab.$;
  const $$ = Lab.$$;
  const L = Lab.L;
  const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const say = pair => esc(L(pair));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const svgNS = 'http://www.w3.org/2000/svg';
  const asset = 'silk-road-music/';

  const ui = {
    pageTitle: b('Music on the Silk Road: Instruments That Travelled', '丝路乐音：跨越山海的乐器'),
    next: b('Next stop', '下一站'), everyStop: b('✦ Journey complete', '✦ 走遍丝路'),
    stopSample: b('▶ Pluck', '▶ 拨弦'), stopSamplePlaying: b('■ Stop sound', '■ 停止拨弦'),
    familyCenter: b('A lute has a neck and plucked strings', '拨弦乐器：有琴颈，靠拨弦发声'),
    neck: b('Neck', '琴颈'), strings: b('Strings', '琴弦'), body: b('Body', '琴身'),
    commons: { en: 'Wikimedia Commons', zh: '维基共享资源' },
    heroReplay: b('Play the phrase', '弹奏曲调'), heroStop: b('Stop the phrase', '停止弹奏'),
    playScale: b('▶ Play the scale', '▶ 播放音阶'), stopScale: b('■ Stop the scale', '■ 停止播放音阶'),
    playCompare: b('▶ Hear both keys and Bayati', '▶ 对照琴键和巴亚提'), stopCompare: b('■ Stop comparison', '■ 停止对照试听'),
    betweenLabel: b('Bayati', '巴亚提'), lower: b('Lower key', '较低的琴键'), higher: b('Higher key', '较高的琴键'),
    visualOnly: b('Sound is unavailable. You can still follow the highlights.', '声音暂时不可用，还可以跟着亮起的图形体验。'),
    playJam: b('▶ Play loop', '▶ 播放循环'), stopJam: b('■ Stop loop', '■ 停止循环'),
    patternA: b('On the beat', '踩着整拍'), patternB: b('Between beats', '穿插在拍子之间'),
    patternADescription: b('Drum hits on all four beats.', '四个整拍上都有鼓点。'),
    patternBDescription: b('Hits on beats one and four, and between two and three and between three and four.', '鼓点落在第 1、4 拍，以及第 2、3 拍后的半拍。'),
    checkJam: b('▶ Hear both patterns', '▶ 对照听两种节奏'), stopCheck: b('■ Stop the rhythms', '■ 停止对照试听'),
    jamFirst: b('Now playing: on the beat.', '正在播放：踩着整拍。'),
    jamSecond: b('Now playing: between beats.', '正在播放：穿插在拍子之间。'),
    zoomIn: b('Zoom to the inlay', '放大镶贝图案'), zoomOut: b('See the whole lute', '查看整把琴'),
    yt: b('Watch on YouTube', '在 YouTube 观看'),
    museumVideo: b('Museum page', '博物馆页面'),
    ensembleAudio: b('Hear “Teahouse” on Bandcamp', '在 Bandcamp 试听《茶馆》'),
    biwaDetailAlt: b('A shell-inlay picture on the lower part of the instrument', '琴身下方用贝壳薄片拼成的图案'),
    quizYes: b('✦ You got it!', '✦ 答对了！'),
    quizTry: b('Good try. Here’s the answer.', '继续加油。来看正确答案。'),
    language: b('Language', '语言'), voice: b('Read-aloud voice', '朗读声音'),
    footer: b('Enrichment · World music and Silk Road history', '课外拓展 · 世界音乐与丝绸之路'),
    relatedRhythm: b('Rhythm & Beat', '节奏与节拍'), relatedOrch: b('Explore two orchestras', '走进两支乐队')
  };
  const counts = stops.map((_, i) => b(`${i + 1} of ${stops.length} stops`, `已探访 ${i + 1} / ${stops.length} 站`));
  const tempos = Array.from({ length: 13 }, (_, i) => b(`${60 + i * 4} beats per minute`, `每分钟 ${60 + i * 4} 拍`));
  const scaleKeys = Object.keys(scales);
  const comparisonPitches = [1, scales.bayati.notes[1], 2];
  const comparisonOrder = [0, 2, 1, 1];
  const phrase = [0, 7, 4, 2, 0];
  const voices = Object.keys(instruments);
  const pitchValues = Array.from({ length: 11 }, (_, index) => {
    const value = 1 + index / 10;
    return b(value === 1 ? '1 semitone' : value + ' semitones', value + ' 个半音');
  });
  const noteLabels = Object.fromEntries(scaleKeys.map(key => [key, scales[key].notes.map((note, index) =>
    b('Note ' + (index + 1) + ', ' + note + ' semitones above the start', '第 ' + (index + 1) + ' 个音，比起音高 ' + note + ' 个半音')
  )]));
  const padLabels = Array.from({ length: 8 }, (_, index) => {
    const beat = Math.floor(index / 2) + 1;
    return b(index % 2 ? 'Beat ' + beat + ' and' : 'Beat ' + beat, index % 2 ? '第 ' + beat + ' 拍后半拍' : '第 ' + beat + ' 拍');
  });
  const jamDefaults = { melody: 'pipa', backing: 'bowed', rhythm: 'footsteps' };
  const current = {
    stop: 0, visited: new Set([0]), hero: 'pipa', scale: 'pentatonic', pitch: 1.5,
    mix: { ...jamDefaults }, drum: [...rhythms.footsteps.steps], tempo: 84
  };
  const staticText = [
    ...$$('.sr-hero [data-zh], .sr-main [data-zh]').map(el => ({ en: el.textContent.trim(), zh: el.dataset.zh })),
    ...$$('.sr-main [data-nav]').map(el => ({ en: el.dataset.nav, zh: el.dataset.navZh }))
  ];
  const heading = $('.sr-hero h1');
  const chineseHeading = document.createElement('template');
  chineseHeading.innerHTML = heading.dataset.zhHtml;
  const headingText = root => [...root.childNodes].map(node => node.textContent.trim()).filter(Boolean).join(' ');
  staticText.push({ en: headingText(heading), zh: headingText(chineseHeading.content) });

  const profiles = {
    pipa: { partials: [1,.53,.39,.22,.17,.11,.08], tail: .48, cut: 4300 },
    oud: { partials: [1,.58,.24,.19,.05,.028], tail: .64, cut: 2100, pairs: true },
    biwa: { partials: [1,.22,.43,.26,.17,.13,.08], tail: .39, cut: 3600 },
    barbat: { partials: [1,.48,.15,.2,.08], tail: .52, cut: 1850 },
    lute: { partials: [1,.31,.26,.12,.085,.057], tail: .61, cut: 2900, pairs: true },
    neutral: { partials: [1,.25,.13,.07], tail: .49, cut: 3100 },
    sheng: { partials: [1,.5,.43,.11,.1,.07], attack: .19, tail: 2.5, cut: 1600 },
    duduk: { partials: [1,.12,.27,.06,.17], attack: .23, tail: 2.5, cut: 1050 },
    bowed: { partials: [1,.42,.31,.21,.09,.13], attack: .22, tail: 2.5, cut: 1650 }
  };
  const art = {
    pipa: { body: 'M130 59Q110 91 109 111C109 141 169 141 169 111Q168 90 146 59Z', frets: 10, peg: 'M130 61V24Q130 14 145 9L151 14 145 26V61Z', count: 4 },
    oud: { body: 'M130 59Q126 74 109 86C76 115 107 134 139 135S198 112 169 86Q151 74 147 59Z', frets: 0, count: 6, holes: true },
    biwa: { body: 'M128 59Q111 74 101 102C90 123 103 132 139 134S187 122 178 103Q167 74 150 59Z', frets: 4, peg: 'M128 62 130 13Q138 6 148 13L150 62Z', count: 5 },
    barbat: { body: 'M126 58Q116 82 105 94C88 114 113 131 139 132S187 114 174 94Q161 78 148 58Z', frets: 0, count: 4 },
    lute: { body: 'M128 59Q121 80 109 92C88 113 110 134 139 136S189 112 169 92Q155 79 150 59Z', frets: 7, count: 6, holes: true }
  };

  function portrait(voice, id) {
    const a = art[voice];
    const peg = a.peg || 'M128 61V26L109 11 116 7 149 23V61Z';
    return `<svg viewBox="0 0 278 141" aria-hidden="true">
      <defs><linearGradient id="sr-wood-${id}" x2=".85" y2="1"><stop stop-color="#9b5942"/><stop offset="1" stop-color="#efb979"/></linearGradient></defs>
      <g fill="none" stroke="currentColor" opacity=".33"><circle cx="139" cy="74" r="56"/><circle cx="139" cy="74" r="63" stroke-dasharray="1 5"/><path d="M9 52h64m132 0h64M24 95h54m122 0h54"/></g>
      <g fill="#e7b983" opacity=".8"><path d="m55 73 3-6 3 6-3 6zm165-10 4-7 4 7-4 7zM78 27l2-4 2 4-2 4zm116 92 3-5 3 5-3 5z"/></g>
      <path d="${a.body}" fill="url(#sr-wood-${id})" stroke="#fbd79e" stroke-width="1.2"/>
      <path d="${peg}" fill="#ab7156" stroke="#ffdca9" stroke-width="1.2"/>
      <path d="M114 119Q137 128 163 119M115 116Q139 124 162 116" fill="none" stroke="#673f3b" stroke-opacity=".68"/>
      ${a.holes ? '<circle cx="139" cy="92" r="10" fill="#654036" stroke="#f4c586"/><circle cx="139" cy="92" r="6" fill="none" stroke="#f1bf7b" stroke-dasharray="1 2"/>' : ''}
      ${Array.from({ length: a.frets }, (_, i) => {
        const y = 41 + i * (a.frets === 10 ? 5.6 : 5.1);
        const width = i > 4 ? 25 + i * 1.7 : 18;
        return `<path d="M${139 - width / 2} ${y}h${width}" stroke="#6b4a48" stroke-width="2.4"/>`;
      }).join('')}
      ${Array.from({ length: a.count }, (_, i) => {
        const x = 139 + (i - (a.count - 1) / 2) * 2.5;
        return `<path class="sr-string" d="M${x} 27V119" stroke="#fff0bd" stroke-width=".85"/>`;
      }).join('')}
      <path d="M129 119h20" stroke="#674139" stroke-width="3"/>
    </svg>`;
  }

  let audio;
  let transport = null;
  let delay = null;
  let travelFrame = 0;
  let previewFrame = 0;
  let currentDot = -1;
  let currentBeat = -1;
  let currentRhythmBeat = -1;

  function getAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return null;
    try {
      return audio ||= new Audio();
    } catch (_) {
      return null;
    }
  }

  function begin(kind) {
    stopPreview();
    stop();
    Lab.stopSpeech();
    const notes = {
      hero: '#hero-audio', instrument: '#route-audio', compare: '#scale-audio', pitch: '#scale-audio',
      scale: '#library-audio', note: '#library-audio', jam: '#jam-audio', 'jam-check': '#jam-audio', drum: '#jam-audio'
    };
    const note = $(notes[kind]);
    const ctx = getAudio();
    let bus = null;
    if (ctx) {
      bus = ctx.createGain();
      bus.gain.value = .7;
      bus.connect(ctx.destination);
    }
    const session = { kind, ctx, bus, sources: new Set(), start: performance.now() + 45, lead: ctx ? ctx.currentTime + .045 : 0, frame: 0 };
    transport = session;
    note.hidden = Boolean(ctx);
    if (ctx && ctx.state !== 'running') {
      ctx.resume().catch(() => { if (transport === session) note.hidden = false; });
    }
    renderTransport();
    return session;
  }

  function stop() {
    if (transport) {
      cancelAnimationFrame(transport.frame);
      if (transport.bus) {
        const { bus, ctx, sources } = transport;
        const release = ctx.currentTime + .025;
        bus.gain.setTargetAtTime(0, ctx.currentTime, .006);
        sources.forEach(source => source.stop(release));
        setTimeout(() => bus.disconnect(), 40);
      }
      transport = null;
    }
    if (delay) clearTimeout(delay);
    delay = null;
    clearPitch('#pitch-chart');
    clearPitch('#scale-chart');
    highlightJam(-1);
    $('#instrument-art').classList.remove('is-playing');
    $('#route-map').classList.remove('is-playing');
    $$('.sr-family-node.is-playing').forEach(button => {
      button.classList.remove('is-playing');
      button.setAttribute('aria-pressed', 'false');
    });
    $('#hero-art').classList.remove('is-playing');
    $('#hero-art .is-current')?.classList.remove('is-current');
    highlightRhythms(-1);
    $('#jam-compare-status').textContent = '';
    updatePitchMarker(current.pitch);
    renderTransport();
  }

  function renderTransport() {
    const kind = transport?.kind;
    $('#hero-replay').textContent = L(kind === 'hero' ? ui.heroStop : ui.heroReplay);
    $('#play-stop').textContent = L(kind === 'instrument' ? ui.stopSamplePlaying : ui.stopSample);
    $('#play-scale').textContent = L(kind === 'scale' ? ui.stopScale : ui.playScale);
    $('#pitch-reveal').textContent = L(kind === 'compare' ? ui.stopCompare : ui.playCompare);
    $('#play-jam').textContent = L(kind === 'jam' ? ui.stopJam : ui.playJam);
    $('#check-jam').textContent = L(kind === 'jam-check' ? ui.stopCheck : ui.checkJam);
  }

  function stopPreview() {
    cancelAnimationFrame(previewFrame);
    previewFrame = 0;
    clearPitch('#scale-chart');
    highlightJam(-1);
    $('#hero-art').classList.remove('is-previewing');
  }

  function preview(length, paint, done) {
    stopPreview();
    const start = performance.now();
    function frame(now) {
      if (reduceMotion.matches || document.hidden || now - start >= length) {
        previewFrame = 0;
        done();
      } else {
        paint(now - start);
        previewFrame = requestAnimationFrame(frame);
      }
    }
    previewFrame = requestAnimationFrame(frame);
  }

  function renderHero() {
    const voice = current.hero;
    $('#hero-instrument').textContent = L(instruments[voice]);
    $('#hero-art').innerHTML = portrait(voice, 'hero') +
      '<svg class="sr-orbits" viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<g class="sr-orbit-lines"><ellipse cx="302" cy="157" rx="244" ry="100" transform="rotate(-18 302 157)"/>' +
      '<ellipse cx="302" cy="157" rx="222" ry="118" transform="rotate(-16 302 157)"/>' +
      '<path d="M53 184C137 210 171 120 225 113S334 239 460 192Q517 173 547 107"/>' +
      '<path d="M55 213Q161 247 230 126T542 152"/></g>' +
      '<path class="sr-phrase-line" d="M118 215Q160 202 202 91T284 144T391 179T490 215"/>' +
      [[118, 215], [202, 91], [284, 144], [391, 179], [490, 215]].map(([x, y], index) =>
        '<g class="sr-phrase-note" style="--note:' + index + '"><circle class="sr-phrase-halo" cx="' + x + '" cy="' + y +
        '" r="16"/><circle cx="' + x + '" cy="' + y + '" r="4"/></g>').join('') + '</svg>';
    renderChoices('#hero-voices', voices.map(id => instruments[id]), voices.indexOf(voice), index => {
      stopPreview();
      current.hero = voices[index];
      renderHero();
      playHero();
    });
  }

  function playHero() {
    const session = begin('hero');
    const art = $('#hero-art');
    const dots = $$('.sr-phrase-note', art);
    art.classList.add('is-playing');
    const interval = .24;
    phrase.forEach((note, index) => tone(session, current.hero, index * interval, note, .17));
    function frame(now) {
      const elapsed = (now - session.start) / 1000;
      const index = Math.floor(elapsed / interval);
      dots.forEach((dot, step) => dot.classList.toggle('is-current', step === index));
      if (elapsed < 1.55) session.frame = requestAnimationFrame(frame);
      else stop();
    }
    session.frame = requestAnimationFrame(frame);
  }

  function useSource(session, source, at, end) {
    session.sources.add(source);
    source.onended = () => session.sources.delete(source);
    source.start(at);
    source.stop(end);
  }

  function tone(session, voice, offset, semitones, level, held = 0) {
    const { ctx, bus } = session;
    if (!ctx) return;
    const profile = profiles[voice];
    const at = Math.max(ctx.currentTime, session.lead + offset);
    const frequency = 261.6256 * 2 ** (semitones / 12);
    const attack = profile.attack || .008;
    const end = at + (held || profile.tail);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = .42;
    filter.frequency.setValueAtTime(profile.cut, at);
    const volume = ctx.createGain();
    volume.gain.setValueAtTime(.0001, at);
    volume.gain.exponentialRampToValueAtTime(level, at + attack);
    if (held) volume.gain.setValueAtTime(level * .74, end - .21);
    volume.gain.exponentialRampToValueAtTime(.0001, end);
    filter.connect(volume).connect(bus);
    const wave = ctx.createPeriodicWave(new Float32Array(profile.partials.length + 1), new Float32Array([0, ...profile.partials]));
    const oscillator = ctx.createOscillator();
    oscillator.setPeriodicWave(wave);
    oscillator.frequency.value = frequency;
    oscillator.connect(filter);
    useSource(session, oscillator, at, end + .01);
    if (profile.pairs) {
      const twin = ctx.createOscillator();
      const blend = ctx.createGain();
      blend.gain.value = .23;
      twin.setPeriodicWave(wave);
      twin.frequency.value = frequency;
      twin.detune.value = -6;
      twin.connect(blend).connect(filter);
      useSource(session, twin, at + .004, end + .01);
    }
    return { oscillator, volume };
  }

  let noiseBuffer;
  function hit(session, rhythm, offset, strength) {
    const { ctx, bus } = session;
    if (!ctx || !strength) return;
    const at = Math.max(ctx.currentTime, session.lead + offset);
    if (!noiseBuffer) {
      noiseBuffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .12), ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const drum = rhythm === 'footsteps';
    const wood = rhythm === 'dance';
    const tail = drum ? .105 : wood ? .055 : .115;
    filter.type = drum ? 'lowpass' : 'bandpass';
    filter.frequency.value = drum ? 940 : wood ? 1200 : 6200;
    filter.Q.value = wood ? 4 : .8;
    noise.buffer = noiseBuffer;
    gain.gain.setValueAtTime(.032 * strength, at);
    gain.gain.exponentialRampToValueAtTime(.0001, at + tail);
    noise.connect(filter).connect(gain).connect(bus);
    useSource(session, noise, at, at + tail);
    if (drum || wood) {
      const knock = ctx.createOscillator();
      const edge = ctx.createGain();
      knock.frequency.setValueAtTime(drum ? 142 : 630, at);
      knock.frequency.exponentialRampToValueAtTime(drum ? 72 : 470, at + .035);
      edge.gain.setValueAtTime(.029 * strength, at);
      edge.gain.exponentialRampToValueAtTime(.0001, at + tail);
      knock.connect(edge).connect(bus);
      useSource(session, knock, at, at + tail);
    }
  }

  function playInstrument(voice, button) {
    const session = begin('instrument');
    session.voice = voice;
    const isCurrent = stops[current.stop].voice === voice;
    if (isCurrent) {
      $('#instrument-art').classList.add('is-playing');
      $('#route-map').classList.add('is-playing');
    }
    const familyButton = button || $(`#family-tree [data-voice="${voice}"]`);
    familyButton?.classList.add('is-playing');
    familyButton?.setAttribute('aria-pressed', 'true');
    phrase.forEach((note, index) => tone(session, voice, index * .16, note, .15));
    delay = setTimeout(stop, 1280);
  }

  function drawRoutePins() {
    function position(s) {
      const [x, y] = points[s.id];
      return `--x:${100 * x / 840}%;--y:${100 * y / 360}%`;
    }
    $('#route-dots').innerHTML = stops.map(s => `<span class="sr-pin-dot" style="${position(s)}"></span>`).join('');
    $('#route-pins').innerHTML = stops.map((s, i) => {
      return `<button class="sr-pin ${s.pin || ''}" style="${position(s)}" type="button" data-stop="${i}" aria-pressed="false"><span></span></button>`;
    }).join('');
    $$('#route-pins button').forEach(button => button.onclick = () => visit(+button.dataset.stop));
  }

  function photoLink(image) {
    const { caption, alt } = image;
    return `<a class="sr-evidence-link" href="${image.page}" target="_blank" rel="noopener"><img src="${asset + image.file}" alt="${say(alt)}" width="64" height="70" loading="lazy"><span><b>${say(caption)} <span aria-hidden="true">↗</span></b><small data-noread>${say(image.credit)} / ${say(ui.commons)}</small></span></a>`;
  }

  function renderStop() {
    const s = stops[current.stop];
    const image = photos[s.photo];
    $$('#route-pins button').forEach((button, index) => {
      button.firstElementChild.textContent = L(stops[index].place);
      button.setAttribute('aria-pressed', String(index === current.stop));
      $('#route-dots').children[index].classList.toggle('is-visited', current.visited.has(index));
      $('#route-dots').children[index].classList.toggle('is-here', index === current.stop);
    });
    $('#route-count').textContent = L(current.visited.size === stops.length ? ui.everyStop : counts[current.visited.size - 1]);
    $('#next-stop').textContent = `${L(ui.next)} › ${L(stops[(current.stop + 1) % stops.length].place)}`;
    $('#stop-place').textContent = L(s.place);
    $('#stop-title').textContent = L(instruments[s.voice]);
    $('#instrument-art').innerHTML = portrait(s.voice, 'map') + [
      ['neck', ui.neck], ['strings', ui.strings], ['body', ui.body]
    ].map(([part, label]) => `<span class="sr-portrait-tag sr-tag-${part}">${say(label)}</span>`).join('');
    $('#stop-story').textContent = L(s.story);
    $('#stop-evidence').innerHTML = image ? photoLink(image) : '';
    $$('#family-tree button').forEach(button => {
      button.textContent = L(instruments[button.dataset.voice]);
    });
  }

  function roadBetween(from, to) {
    const found = new Set([from]);
    const queue = [{ point: from, legs: [] }];
    for (const entry of queue) {
      if (entry.point === to) return entry.legs;
      for (const [a, z, command] of roads) {
        if (a !== entry.point && z !== entry.point) continue;
        const forward = a === entry.point;
        const next = forward ? z : a;
        if (found.has(next)) continue;
        found.add(next);
        const coords = command.slice(1).split(' ').map(Number);
        const controls = forward || command[0] === 'Q' ? coords.slice(0, -2) : [...coords.slice(2,4), ...coords.slice(0,2)];
        const d = `${command[0]}${controls.join(' ')} ${points[next].join(' ')}`;
        queue.push({ point: next, legs: [...entry.legs, { from: entry.point, to: next, d, sea: z === 'nara' || z === 'italy' }] });
      }
    }
    return [];
  }

  function placeTraveller(id) {
    const [x, y] = points[id];
    $('#traveller').setAttribute('transform', `translate(${x} ${y})`);
  }

  function moveTraveller(from, to) {
    cancelAnimationFrame(travelFrame);
    const path = $('#travel-path');
    const legs = roadBetween(from, to);
    path.setAttribute('d', `M${points[from].join(' ')}${legs.map(leg => leg.d).join('')}`);
    const trailLength = path.getTotalLength();
    const calcPath = document.createElementNS(svgNS, 'path');
    const ends = [];
    let distance = 0;
    for (const leg of legs) {
      calcPath.setAttribute('d', `M${points[leg.from].join(' ')}${leg.d}`);
      distance += calcPath.getTotalLength();
      ends.push(distance);
    }
    $('#route-map').classList.toggle('is-sailing', Boolean(legs.at(-1)?.sea));
    if (reduceMotion.matches || trailLength < 1) {
      path.style.strokeDasharray = '';
      path.style.strokeDashoffset = '';
      placeTraveller(to);
      return;
    }
    const start = performance.now();
    const duration = Math.max(410, Math.min(1400, trailLength * 2.4));
    path.style.strokeDasharray = `${trailLength} ${trailLength}`;
    path.style.strokeDashoffset = trailLength;
    function frame(now) {
      const progress = reduceMotion.matches ? 1 : Math.min(1, (now - start) / duration);
      const travelled = trailLength * (progress * progress * (3 - 2 * progress));
      const p = path.getPointAtLength(travelled);
      const legIndex = ends.findIndex(end => travelled <= end + .01);
      $('#route-map').classList.toggle('is-sailing', (legs[legIndex] || legs.at(-1)).sea);
      $('#traveller').setAttribute('transform', `translate(${p.x} ${p.y})`);
      path.style.strokeDashoffset = trailLength - travelled;
      if (progress < 1) travelFrame = requestAnimationFrame(frame);
    }
    travelFrame = requestAnimationFrame(frame);
  }

  function visit(index) {
    if (current.stop !== index) {
      const from = stops[current.stop].id;
      current.stop = index;
      current.visited.add(index);
      renderStop();
      moveTraveller(from, stops[index].id);
    }
    playInstrument(stops[index].voice);
  }

  function resetRoute() {
    if (transport?.kind === 'instrument') stop();
    cancelAnimationFrame(travelFrame);
    $('#travel-path').removeAttribute('d');
    $('#route-map').classList.remove('is-sailing');
    current.stop = 0;
    current.visited = new Set([0]);
    renderStop();
    placeTraveller(stops[0].id);
  }

  function buildFamily() {
    const node = voice => `<button class="sr-btn sr-family-node" type="button" data-voice="${voice}" aria-pressed="false"></button>`;
    $('#family-tree').innerHTML = `<p id="family-center"></p><div class="sr-family-branches">${stops.filter(s => s.id !== 'dunhuang').map(s => node(s.voice)).join('')}</div>`;
    $$('#family-tree button').forEach(button => button.onclick = () => {
      if (transport?.kind === 'instrument' && transport.voice === button.dataset.voice) stop();
      else playInstrument(button.dataset.voice, button);
    });
  }

  function renderChoices(target, pairs, selected, onChoose) {
    let buttons = $$('button', $(target));
    if (!buttons.length) {
      buttons = pairs.map((_, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sr-btn';
        btn.onclick = () => onChoose(index);
        $(target).append(btn);
        return btn;
      });
    }
    buttons.forEach((button, index) => {
      button.textContent = L(pairs[index]);
      button.setAttribute('aria-pressed', String(index === selected));
    });
  }

  function pitchGraph(target, notes) {
    const chart = $(target);
    const compare = target === '#pitch-chart';
    const positions = notes.map((note, index) => ({
      x: compare ? 17 + index * 33 : 9 + index * 82 / (notes.length - 1),
      y: compare ? 76 - (note - 1) * 52 : 82 - note * 5.4
    }));
    const guides = (compare ? [24, 76] : [17.2, 33.4, 49.6, 65.8, 82]).map(y =>
      '<path vector-effect="non-scaling-stroke" d="M0 ' + y + 'H100"/>'
    ).join('');
    const line = positions.map(point => point.x + ',' + point.y).join(' ');
    chart.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<g fill="none" stroke="#e6bb93" opacity=".32">' + guides + '</g><polyline points="' + line +
      '" fill="none" stroke="#edbd86" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>' +
      positions.map(({x, y}, index) => {
        const label = [ui.lower, ui.betweenLabel, ui.higher][index];
        const name = compare ? label : noteLabels[current.scale][index];
        return '<button class="sr-pitch-hit" type="button" aria-label="' + say(name) + '" data-note="' + index +
          '" style="--x:' + x + '%;--y:' + y + '%"><span class="sr-pitch-dot' + (notes[index] % 1 ? ' in-between' : '') +
          '" aria-hidden="true"></span>' + (compare ? '<span class="sr-pitch-label" aria-hidden="true">' + say(label) + '</span>' : '') +
          '</button>';
      }).join('') + (compare ? '<span id="pitch-marker" aria-hidden="true"></span>' : '');
    $$('button', chart).forEach((button, index) => {
      button.onclick = () => {
        if (compare) {
          current.pitch = notes[index];
          $('#pitch-slide').value = current.pitch;
          renderPitchValue();
        }
        const session = begin(compare ? 'pitch' : 'note');
        tone(session, 'neutral', 0, notes[index], .17);
        showPitch(target, index);
        delay = setTimeout(stop, 640);
      };
    });
    currentDot = -1;
  }

  function clearPitch(target) {
    $(target + ' .is-current')?.classList.remove('is-current');
    currentDot = -1;
  }

  function showPitch(target, index) {
    if (index === currentDot) return;
    clearPitch(target);
    $(target + ' [data-note="' + index + '"]')?.classList.add('is-current');
    currentDot = index;
  }

  function renderScales() {
    const choice = scales[current.scale];
    renderChoices('#scale-tabs', scaleKeys.map(id => scales[id].name), scaleKeys.indexOf(current.scale), index => {
      stopPreview();
      stop();
      current.scale = scaleKeys[index];
      renderScales();
      playScale();
    });
    $('#scale-fact').textContent = L(choice.fact);
    pitchGraph('#scale-chart', choice.notes);
  }

  function updatePitchMarker(note) {
    $('#pitch-marker')?.style.setProperty('--y', 76 - (note - 1) * 52 + '%');
  }

  function renderPitchValue() {
    const value = L(pitchValues[Math.round((current.pitch - 1) * 10)]);
    $('#pitch-value').textContent = value;
    $('#pitch-slide').setAttribute('aria-valuetext', value);
    updatePitchMarker(current.pitch);
  }

  function playScale(compare = false) {
    const session = begin(compare ? 'compare' : 'scale');
    const target = compare ? '#pitch-chart' : '#scale-chart';
    const notes = compare ? comparisonOrder.map(index => comparisonPitches[index]) : scales[current.scale].notes;
    const interval = compare ? .43 : .29;
    notes.forEach((note, index) => tone(session, 'neutral', index * interval, note, .19));
    function frame(now) {
      const time = (now - session.start) / 1000;
      const index = Math.floor(time / interval);
      showPitch(target, compare ? (comparisonOrder[index] ?? -1) : index);
      if (compare && notes[index] !== undefined) updatePitchMarker(notes[index]);
      if (time < notes.length * interval + .17) session.frame = requestAnimationFrame(frame);
      else stop();
    }
    session.frame = requestAnimationFrame(frame);
  }

  const melodySteps = [0,null,2,4,7,null,4,2];
  const rhythmChoiceKeys = ['footsteps', 'dance'];
  const trackNames = Object.fromEntries(Object.entries(tracks).map(([key, track]) => [
    key, Object.fromEntries(Object.entries(track.options).map(([value, name]) => [
      value, b(`${track.title.en} · ${name.en}`, `${track.title.zh} · ${name.zh}`)
    ]))
  ]));

  function mixField(key) {
    const track = tracks[key];
    const host = $(`#jam-${key}`);
    if (!host.firstElementChild) {
      host.innerHTML = `<label class="sr-field"><span></span><select id="mix-${key}"></select></label>`;
      $('select', host).onchange = event => {
        current.mix[key] = event.target.value;
        if (key === 'rhythm') {
          current.drum = [...rhythms[current.mix.rhythm].steps];
          renderPads();
        }
        if (key === 'backing' && transport?.kind === 'jam') updateDrone(transport);
        drawJam();
      };
    }
    $('span', host).textContent = L(track.title);
    const select = $('select', host);
    select.replaceChildren(...Object.entries(track.options).map(([value, name]) => new Option(key === 'rhythm' ? `${L(rhythms[value].name)} · ${L(name)}` : L(name), value)));
    select.value = current.mix[key];
  }

  function cells(steps, flags = false) {
    return `<div class="sr-cells" aria-hidden="true">${steps.map((on, beat) => {
      const flag = flags && beat % 2 === 0 ? ' sr-footstep' : '';
      return `<span class="sr-cell${flag}${on ? ' has-sound' : ''}" data-beat="${beat}">${on ? '<i></i>' : ''}</span>`;
    }).join('')}</div>`;
  }

  function drawJam() {
    const labels = Object.keys(tracks).map(key => trackNames[key][current.mix[key]]);
    const layers = [melodySteps.map(note => note !== null), Array(8).fill(current.mix.backing !== 'off'), current.drum];
    const beat = currentBeat;
    $('#jam-grid').innerHTML = layers.map((layer, index) => `<div class="sr-track"><b>${say(labels[index])}</b>${cells(layer)}</div>`).join('');
    currentBeat = -1;
    highlightJam(beat);
  }

  function highlightJam(index) {
    if (index === currentBeat) return;
    $$('#jam-grid .is-current').forEach(cell => cell.classList.remove('is-current'));
    if (index >= 0) $$(`#jam-grid [data-beat="${index}"]`).forEach(cell => cell.classList.add('is-current'));
    currentBeat = index;
  }

  function showTempo() {
    const value = L(tempos[(current.tempo - 60) / 4]);
    $('#tempo-value').textContent = value;
    $('#jam-tempo').setAttribute('aria-valuetext', value);
  }

  function drawRhythms() {
    $('#rhythm-patterns').innerHTML = rhythmChoiceKeys.map((rhythm, index) => {
      const [name, description] = index === 0 ? [ui.patternA, ui.patternADescription] : [ui.patternB, ui.patternBDescription];
      return `<div class="sr-pattern"><b>${say(name)}</b><span class="sr-visually-hidden">${say(description)}</span>${cells(rhythms[rhythm].steps, true)}</div>`;
    }).join('');
  }

  function highlightRhythms(position) {
    if (position === currentRhythmBeat) return;
    $$('#rhythm-patterns .is-current').forEach(cell => cell.classList.remove('is-current'));
    if (position >= 0) {
      const row = $('#rhythm-patterns').children[Math.floor(position / 8)];
      row.querySelector(`[data-beat="${position % 8}"]`).classList.add('is-current');
    }
    currentRhythmBeat = position;
  }

  function renderPads() {
    $$('#drum-pads button').forEach((pad, index) => {
      const on = Boolean(current.drum[index]);
      pad.setAttribute('aria-label', L(padLabels[index]));
      pad.setAttribute('aria-pressed', String(on));
      pad.lastElementChild.textContent = on ? '◆' : '·';
    });
  }

  function buildPads() {
    $('#drum-pads').innerHTML = padLabels.map((_, index) =>
      '<button class="sr-btn sr-pad" type="button"><span aria-hidden="true">' +
      (Math.floor(index / 2) + 1) + (index % 2 ? ' &amp;' : '') + '</span><span aria-hidden="true"></span></button>'
    ).join('');
    $$('#drum-pads button').forEach((pad, index) => {
      pad.onclick = () => {
        current.drum[index] = current.drum[index] ? 0 : 2;
        renderPads();
        drawJam();
        if (transport?.kind === 'jam') return;
        stopPreview();
        if (current.drum[index]) {
          const session = begin('drum');
          hit(session, current.mix.rhythm, 0, current.drum[index]);
          delay = setTimeout(stop, 240);
        }
      };
    });
  }

  function updateDrone(session, offset = (performance.now() - session.start) / 1000) {
    if (!session.ctx) return;
    const { ctx } = session;
    if (session.drone && session.sources.has(session.drone.oscillator)) {
      const { oscillator, volume } = session.drone;
      const release = Math.max(ctx.currentTime, session.lead + offset);
      volume.gain.cancelAndHoldAtTime(release);
      volume.gain.setTargetAtTime(.0001, release, .019);
      oscillator.stop(release + .09);
    }
    session.drone = current.mix.backing === 'off' ? null :
      tone(session, current.mix.backing, offset, -12, .061, session.interval * 8 + .27);
  }

  function playJam(compare = false) {
    const session = begin(compare ? 'jam-check' : 'jam');
    session.interval = 30 / current.tempo;
    let scheduled = 0;
    const limit = compare ? 16 : Infinity;
    if (compare) $('#jam-compare-status').textContent = L(ui.jamFirst);
    function frame(now) {
      const interval = session.interval;
      const time = (now - session.start) / 1000;
      const position = Math.floor(time / interval);
      if (position >= limit) {
        stop();
        return;
      }
      if (compare) {
        if (position >= 8 && currentRhythmBeat < 8) $('#jam-compare-status').textContent = L(ui.jamSecond);
        highlightRhythms(position);
      } else highlightJam(position >= 0 ? position % 8 : -1);
      scheduled = Math.max(scheduled, position);
      while (scheduled < limit && scheduled * interval <= time + .08) {
        const beat = scheduled % 8;
        const offset = scheduled * interval;
        if (compare) {
          const pattern = rhythmChoiceKeys[Math.floor(scheduled / 8)];
          hit(session, 'footsteps', offset, rhythms[pattern].steps[beat]);
        } else {
          const note = melodySteps[beat];
          if (note !== null) tone(session, current.mix.melody, offset, note, .105);
          if (beat === 0) updateDrone(session, offset);
          hit(session, current.mix.rhythm, offset, current.drum[beat]);
        }
        scheduled++;
      }
      session.frame = requestAnimationFrame(frame);
    }
    session.frame = requestAnimationFrame(frame);
  }

  function renderMedia() {
    $('#video-cards').innerHTML = videos.map(video => {
      const href = `https://www.youtube.com/watch?v=${video.id}`;
      const extra = video.museum || video.audio;
      const extraLink = extra ? `<a href="${extra}" target="_blank" rel="noopener">${say(video.museum ? ui.museumVideo : ui.ensembleAudio)} <span aria-hidden="true">↗</span></a>` : '';
      return `<article class="sr-card sr-video"><a href="${href}" target="_blank" rel="noopener" aria-label="${say(ui.yt)} · ${say(video.name)}"><img alt="" width="480" height="360" data-src="https://i.ytimg.com/vi/${video.id}/hqdefault.jpg" loading="lazy" referrerpolicy="no-referrer"><span class="sr-play-icon" aria-hidden="true">▶</span></a><div class="sr-video-copy"><h3>${say(video.name)}</h3><p>${say(video.clue)}</p><p class="sr-credit" data-noread>${say(video.credit)}</p><div class="sr-video-links"><a href="${href}" target="_blank" rel="noopener">${say(ui.yt)} <span aria-hidden="true">↗</span></a>${extraLink}</div></div></article>`;
    }).join('');
    $$('#video-cards a').forEach(link => link.addEventListener('click', stop));
    $$('#video-cards img').forEach(img => {
      img.addEventListener('error', () => { img.hidden = true; }, { once: true });
      img.src = img.dataset.src;
    });
    $('#history-images').innerHTML = [photos.mural, photos.biwa].map((photo, index) =>
      '<figure class="sr-history-photo"><div class="sr-history-frame"><img src="' + asset + photo.file + '" alt="' + say(photo.alt) +
      '" width="250" height="' + (index ? '494' : '337') + '" loading="lazy"></div><figcaption>' +
      '<a class="sr-reference" href="' + photo.page + '" target="_blank" rel="noopener">' + say(photo.caption) +
      ' <span aria-hidden="true">↗</span></a><small data-noread>' + say(photo.credit) + ' / ' + say(ui.commons) + '</small></figcaption>' +
      (index ? '<button class="sr-btn sr-quiet" type="button" id="biwa-zoom" aria-pressed="false"></button>' : '') + '</figure>'
    ).join('');
    const zoom = $('#biwa-zoom');
    function setZoom(active) {
      zoom.setAttribute('aria-pressed', String(active));
      zoom.textContent = L(active ? ui.zoomOut : ui.zoomIn);
      zoom.closest('figure').classList.toggle('is-zoomed', active);
      $('img', zoom.closest('figure')).alt = L(active ? ui.biwaDetailAlt : photos.biwa.alt);
    }
    zoom.onclick = () => setZoom(zoom.getAttribute('aria-pressed') !== 'true');
    setZoom(false);
    $('#source-links').innerHTML = sources.map(([text, url]) => '<li><a href="' + url +
      '" target="_blank" rel="noopener">' + say(text) + '</a></li>').join('');
  }

  function renderQuizFeedback() {
    const answer = $('#quiz .opt.right');
    if (!answer) return;
    const missed = $('#quiz .opt.wrong');
    const plain = answer.cloneNode(true);
    $$('rt, rp', plain).forEach(annotation => annotation.remove());
    $('#quiz .feedback').textContent = missed ? `${L(ui.quizTry)} ${plain.textContent.trim()}` : L(ui.quizYes);
  }

  function initQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const next = $('.qnext', host);
    question.tabIndex = -1;
    const response = document.createElement('div');
    response.setAttribute('role', 'status');
    response.setAttribute('aria-atomic', 'true');
    feedback.before(response);
    response.append(feedback, explanation);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt') && next.style.display !== 'none') {
        renderQuizFeedback();
        next.focus({ preventScroll: true });
      } else if (event.target.closest('.qnext')) question.focus();
    });
  }

  function renderSharedLabels() {
    if (!Lab.topic) document.title = `${L(ui.pageTitle)} · ${L(Lab.UI.home)}`;
    $('.lab-lang').setAttribute('aria-label', L(ui.language));
    $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
    const subject = $('.lab-nav .crumb a');
    if (subject) subject.setAttribute('aria-label', L(Lab.subject));
    for (const [selector, text] of [['.lab-voice', ui.voice], ['.lab-theme', Lab.UI.theme]]) {
      const control = $(selector);
      control.title = L(text);
      control.setAttribute('aria-label', L(text));
    }
    $('.lab-footer > p').textContent = L(ui.footer);
  }

  function renderPublishedLinks() {
    if (!/(^|\.)shanchuan\.org$/.test(location.hostname)) return;
    const isPublished = id => Lab.subject?.topics.some(topic => topic.id === id);
    const linkTo = (link, page, label, fragment = '') => {
      link.setAttribute('href', `${page}?lang=${Lab.lang}${fragment}`);
      ($('b', link) || link).textContent = L(label);
    };
    if (!isPublished('world-grooves')) linkTo($('#related-grooves'), 'music-rhythm.html', ui.relatedRhythm);
    if (!isPublished('chinese-ensemble')) linkTo($('#related-ensemble'), 'music-instruments.html', ui.relatedOrch, '#orch');
  }

  Lab.ready(() => {
    drawRoutePins();
    buildFamily();
    placeTraveller(stops[0].id);
    buildPads();
    $('#hero-pluck').onclick = () => {
      if (transport?.kind === 'hero') stop();
      else playHero();
    };
    $('#next-stop').onclick = () => visit((current.stop + 1) % stops.length);
    $('#reset-route').onclick = resetRoute;
    $('#play-stop').onclick = () => {
      if (transport?.kind === 'instrument') stop();
      else playInstrument(stops[current.stop].voice);
    };
    $('#read-stop').onclick = () => {
      stop();
      const s = stops[current.stop];
      Lab.speak([s.place, instruments[s.voice], s.story].map(L).join(Lab.lang === 'zh' ? '。' : '. '));
    };
    $('#play-scale').onclick = () => {
      if (transport?.kind === 'scale') stop();
      else playScale();
    };
    $('#pitch-reveal').onclick = () => {
      if (transport?.kind === 'compare') stop();
      else playScale(true);
    };
    $('#pitch-slide').oninput = event => {
      current.pitch = +event.target.value;
      renderPitchValue();
      const session = begin('pitch');
      tone(session, 'neutral', 0, current.pitch, .16);
      delay = setTimeout(stop, 590);
    };
    $('#play-jam').onclick = () => {
      if (transport?.kind === 'jam') stop();
      else playJam();
    };
    $('#check-jam').onclick = () => {
      if (transport?.kind === 'jam-check') stop();
      else playJam(true);
    };
    $('#jam-challenge').addEventListener('toggle', event => {
      if (!event.target.open && transport?.kind === 'jam-check') stop();
    });
    $('#reset-jam').onclick = () => {
      stopPreview();
      if (['jam','jam-check'].includes(transport?.kind)) stop();
      current.mix = { ...jamDefaults };
      current.drum = [...rhythms.footsteps.steps];
      current.tempo = 84;
      Object.keys(tracks).forEach(mixField);
      $('#jam-tempo').value = current.tempo;
      showTempo();
      drawJam();
      renderPads();
    };
    $('#jam-tempo').oninput = event => {
      current.tempo = +event.target.value;
      showTempo();
      const active = transport;
      if (active?.kind === 'jam') {
        const elapsed = (performance.now() - active.start) / 1000;
        const interval = 30 / current.tempo;
        const delta = elapsed * (1 - interval / active.interval);
        active.start += delta * 1000;
        active.lead += delta;
        active.interval = interval;
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      stopPreview();
      stop();
    });
    reduceMotion.addEventListener('change', stopPreview);
    initQuiz();
    Lab.onLang(() => {
      stopPreview();
      stop();
      renderHero();
      renderStop();
      $('#family-center').textContent = L(ui.familyCenter);
      renderScales();
      pitchGraph('#pitch-chart', comparisonPitches);
      renderPitchValue();
      Object.keys(tracks).forEach(mixField);
      drawJam();
      showTempo();
      drawRhythms();
      renderPads();
      renderMedia();
      renderQuizFeedback();
      renderSharedLabels();
      renderPublishedLinks();
      $$('#hero-audio, #route-audio, #scale-audio, #library-audio, #jam-audio').forEach(note => { note.textContent = L(ui.visualOnly); });
    });
    requestAnimationFrame(() => {
      if (!reduceMotion.matches && transport?.kind !== 'hero') $('#hero-art').classList.add('is-previewing');
    });
    $('#hero-art').addEventListener('animationend', event => {
      if (event.animationName === 'sr-intro-ripple' && event.target.closest('.sr-phrase-note:last-child')) {
        $('#hero-art').classList.remove('is-previewing');
      }
    });
    if ('IntersectionObserver' in window) {
      const exhibits = new IntersectionObserver(entries => {
        entries.forEach(({target, isIntersecting}) => {
          if (!isIntersecting) return;
          exhibits.unobserve(target);
          if (reduceMotion.matches || transport) return;
          if (target.id === 'scale-chart') preview(2600, time => {
            const span = 2450 / scales[current.scale].notes.length;
            showPitch('#scale-chart', Math.floor(time / span));
          }, () => clearPitch('#scale-chart'));
          else preview(2400, time => highlightJam(Math.floor(time / 300)), () => highlightJam(-1));
        });
      }, { threshold: .52 });
      ['#scale-chart', '#jam-grid'].forEach(selector => exhibits.observe($(selector)));
    }
    const readPairs = pairs => pairs.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
    const quizProgress = quiz.flatMap((_, i) => ['en', 'zh'].map(lang => [
      Lab.UI.q[lang].replace('{n}', i + 1).replace('{t}', quiz.length), lang
    ]));
    const quizResults = Array.from({ length: quiz.length + 1 }, (_, score) => ['en', 'zh'].map(lang => [
      Lab.UI.done[lang].replace('{s}', score).replace('{t}', quiz.length), lang
    ])).flat();
    const combined = [
      ...stops.map(s => ({ en: `${ui.next.en} › ${s.place.en}`, zh: `${ui.next.zh} › ${s.place.zh}` })),
      ...Object.values(rhythms).map(({ name, label }) => ({ en: `${name.en} · ${label.en}`, zh: `${name.zh} · ${label.zh}` })),
      ...stops.map(s => ({ en: [s.place.en, instruments[s.voice].en, s.story.en].join('. '), zh: [s.place.zh, instruments[s.voice].zh, s.story.zh].join('。') }))
    ];
    Lab.readAll(() => [...readPairs([...staticText, ...texts, ...combined, Lab.UI.nextQ, Lab.UI.again]), ...quizProgress, ...quizResults]);
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => quiz.flatMap(({ q, options, answer, explain }) => [
        ...readPairs([q, ...options, explain]),
        ...['en', 'zh'].map(lang => [`${ui.quizTry[lang]} ${options[answer][lang]}`, lang])
      ]));
    }
  });
})();
