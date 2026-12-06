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
    familyLocked: b('◇ Undiscovered', '◇ 尚未发现'), familyCenter: b('Neck + plucked strings', '琴颈＋弹拨的琴弦'),
    commons: b('Wikimedia Commons', '维基共享资源'),
    playScale: b('▶ Play the scale', '▶ 播放音阶'), stopScale: b('■ Stop the scale', '■ 停止播放音阶'),
    playCompare: b('▶ Test my guess', '▶ 听听我的猜想对不对'), repeatCompare: b('▶ Hear it again', '▶ 再听一次'),
    stopCompare: b('■ Stop comparison', '■ 停止对照试听'),
    onKey: b('On a piano key', '落在一个琴键上'), between: b('Between two keys', '落在两个琴键之间'),
    betweenLabel: b('Between', '中间音'), lower: b('Lower key', '较低的键'), higher: b('Higher key', '较高的键'),
    pitchYes: b('✦ You found it. The diamond marks the in-between note. Players may tune it a bit differently.', '✦ 找到了！菱形标出了两个琴键之间的音。乐师们弹的音高会略有不同。'),
    pitchNo: b('Look for the diamond. That note fits between the keys. Players may tune it a bit differently.', '找找菱形。这个音落在两个琴键之间。乐师们弹的音高会略有不同。'),
    visualOnly: b('Sound is unavailable. You can still follow the highlights.', '声音暂时不可用，还可以跟着亮起的图形体验。'),
    playJam: b('▶ Play loop', '▶ 播放循环'), stopJam: b('■ Stop loop', '■ 停止循环'),
    mixStart: b('Play three sounds together, like making a loop on your phone.', '就像在手机上做循环音乐，把三种声音叠起来。'),
    mixSwap: b('Try a new sound for the tune. The melody is the part you could hum.', '给曲调换个声音。能哼出来的那个声部，就是旋律。'),
    mixReset: b('The starting mix is back.', '已恢复最初的混音。'),
    patternA: b('Pattern A', '节奏 A'), patternB: b('Pattern B', '节奏 B'),
    patternADescription: b('Pattern A has drum hits on steps one, two, three and four.', '节奏 A 的鼓点落在第一、第二、第三和第四步。'),
    patternBDescription: b('Pattern B hits on steps one and four, and twice between steps.', '节奏 B 在第一步和第四步各敲一下，另外两下落在两步之间。'),
    checkJam: b('▶ Hear both patterns', '▶ 对照听两种节奏'), stopCheck: b('■ Stop the rhythms', '■ 停止对照试听'),
    jamFirst: b('Playing pattern A. Tap along with the flags.', '正在播放节奏 A。跟着小旗打拍子。'),
    jamSecond: b('Playing pattern B. Keep tapping at the same speed.', '正在播放节奏 B。保持刚才的速度打拍子。'),
    jamYes: b('✦ You found the walking beat. In A, every drum hit matches a footstep.', '✦ 找到了走路的节奏。A 的每声鼓点都踩着脚步。'),
    jamNo: b('Try tapping the flags. A hits every step. B slips two hits between steps.', '试着跟着小旗打拍子。A 的鼓声每步都有，B 有两声落在两步之间。'),
    yt: b('Watch on YouTube', '在 YouTube 观看'),
    museumVideo: b('Museum page', '博物馆页面'),
    ensembleAudio: b('Hear “Teahouse” on Bandcamp', '在 Bandcamp 试听《茶馆》'),
    biwaDetail: b('Detail of the five-string biwa replica', '五弦琵琶复原品局部'),
    biwaDetailAlt: b('A shell-inlay picture on the lower part of the instrument', '琴身下方用贝壳薄片拼成的图案'),
    historyShape: b('How the lute was held', '乐师怎样抱琴'), historyTune: b('The tune they played', '乐师弹的曲调'),
    historyYes: b('✦ Spot the pipa held sideways. Now look for the camel rider on the replica.', '✦ 看，壁画里的琵琶是横抱的。再去复原品上找找骑骆驼的人。'),
    historyNo: b('Look at the player’s arms. They show how the pipa was held. A tune needs other clues.', '看乐师的手臂，就知道琴是怎么抱的。要知道曲调，还得找别的线索。'),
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
  const jamDefaults = { melody: 'pipa', backing: 'bowed', rhythm: 'footsteps' };
  const current = { stop: 0, visited: new Set([0]), heardStops: new Set(), scale: 'pentatonic', revealed: new Set(), pitchGuess: null, pitchFeedback: null, pitchUnlocked: false,
    mix: { ...jamDefaults }, tempo: 84, mixStatus: ui.mixStart, jamStarted: false, jamGuess: null, jamFeedback: null, historyGuess: null };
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

  function portrait(voice) {
    const a = art[voice];
    const peg = a.peg || 'M128 61V26L109 11 116 7 149 23V61Z';
    return `<svg viewBox="0 0 278 141" aria-hidden="true">
      <defs><linearGradient id="sr-wood" x2=".85" y2="1"><stop stop-color="#9b5942"/><stop offset="1" stop-color="#efb979"/></linearGradient></defs>
      <g fill="none" stroke="currentColor" opacity=".33"><circle cx="139" cy="74" r="56"/><circle cx="139" cy="74" r="63" stroke-dasharray="1 5"/><path d="M9 52h64m132 0h64M24 95h54m122 0h54"/></g>
      <g fill="#e7b983" opacity=".8"><path d="m55 73 3-6 3 6-3 6zm165-10 4-7 4 7-4 7zM78 27l2-4 2 4-2 4zm116 92 3-5 3 5-3 5z"/></g>
      <path d="${a.body}" fill="url(#sr-wood)" stroke="#fbd79e" stroke-width="1.2"/>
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
    stop();
    Lab.stopSpeech();
    const note = $(kind === 'instrument' ? '#route-audio' : kind === 'compare' ? '#scale-audio' : kind === 'scale' ? '#library-audio' : '#jam-audio');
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
    const kind = transport?.kind;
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
    if (kind === 'compare') {
      if (!current.pitchFeedback) renderScales();
    }
    if (kind === 'jam-check') {
      if (current.jamFeedback === ui.jamFirst || current.jamFeedback === ui.jamSecond) current.jamFeedback = null;
      drawJam();
      renderJamChoices();
      highlightRhythms(-1);
    }
    renderTransport();
  }

  function renderTransport() {
    const kind = transport?.kind;
    $('#play-stop').textContent = L(kind === 'instrument' ? ui.stopSamplePlaying : ui.stopSample);
    $('#play-scale').textContent = L(kind === 'scale' ? ui.stopScale : ui.playScale);
    $('#pitch-reveal').textContent = L(kind === 'compare' ? ui.stopCompare : current.pitchFeedback ? ui.repeatCompare : ui.playCompare);
    $('#play-jam').textContent = L(kind === 'jam' ? ui.stopJam : ui.playJam);
    $('#check-jam').textContent = L(kind === 'jam-check' ? ui.stopCheck : ui.checkJam);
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
      current.heardStops.add(current.stop);
      $('#route-tools').hidden = false;
      $('#stop-story').hidden = $('#read-stop').hidden = false;
      $('#instrument-art').classList.add('is-playing');
      $('#route-map').classList.add('is-playing');
    }
    const familyButton = button || $(`#family-tree [data-voice="${voice}"]`);
    familyButton?.classList.add('is-playing');
    familyButton?.setAttribute('aria-pressed', 'true');
    [0, 7, 4, 2, 0].forEach((note, index) => tone(session, voice, index * .16, note, .15));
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

  function photoLink(image, detail = false) {
    const caption = detail ? ui.biwaDetail : image.caption;
    const alt = detail ? ui.biwaDetailAlt : image.alt;
    return `<a class="sr-evidence-link${detail ? ' sr-photo-detail' : ''}" href="${image.page}" target="_blank" rel="noopener"><img src="${asset + image.file}" alt="${say(alt)}" width="64" height="70" loading="lazy"><span><b>${say(caption)} <span aria-hidden="true">↗</span></b><small>${say(image.credit)} / ${say(ui.commons)}</small></span></a>`;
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
    $('#instrument-art').innerHTML = portrait(s.voice);
    $('#stop-story').textContent = L(s.story);
    $('#stop-story').hidden = $('#read-stop').hidden = !current.heardStops.has(current.stop);
    $('#stop-evidence').innerHTML = image ? photoLink(image) : '';
    const seenVoices = new Set([...current.visited].map(i => stops[i].voice));
    $$('#family-tree button').forEach(button => {
      const voice = button.dataset.voice;
      const found = seenVoices.has(voice);
      button.disabled = !found;
      button.dataset.found = String(found);
      button.textContent = L(found ? instruments[voice] : ui.familyLocked);
    });
    $('#family-fact').hidden = seenVoices.size < 2;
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
    current.heardStops.clear();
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
    currentDot = -1;
    const chart = $(target);
    const compare = target === '#pitch-chart';
    const positions = notes.map((note, i) => ({
      x: compare ? 18 + i * 32 : 9 + i * 82 / (notes.length - 1),
      y: compare ? 72 - (note - 1) * 47 : 84 - note * 5.7
    }));
    const line = positions.map(p => `${p.x},${p.y}`).join(' ');
    const guides = (compare ? [25, 72] : [15.6,32.7,49.8,66.9,84]).map(y => `<path vector-effect="non-scaling-stroke" d="M0 ${y}H100"/>`).join('');
    const showingComparison = transport?.revealPitch || Boolean(current.pitchFeedback);
    const showLine = !compare || showingComparison;
    chart.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#e6bb93" opacity=".23" stroke-width="1">${guides}</g>${showLine ? `<polyline points="${line}" fill="none" stroke="#edbd86" stroke-width="1.5" vector-effect="non-scaling-stroke"/>` : ''}</svg>` + positions.map((p, i) => {
      const between = notes[i] % 1 !== 0;
      const label = compare ? [ui.lower, ui.betweenLabel, ui.higher][i] : null;
      const style = `--x:${p.x}%;--y:${p.y}%`;
      if (compare && between && !showingComparison && current.pitchGuess !== 1) return '';
      if (compare && between && !showingComparison) {
        return `<span class="sr-pitch-mystery is-guess" style="${style}" aria-hidden="true">?</span>`;
      }
      const keyGuess = compare && !showingComparison && current.pitchGuess === 0;
      return `<span class="sr-pitch-dot${between ? ' in-between' : ''}${keyGuess ? ' is-guess' : ''}" data-note="${i}" style="${style}" aria-hidden="true"></span>` +
        (label ? `<span class="sr-pitch-label" style="${style}">${say(label)}</span>` : '');
    }).join('');
  }

  function clearPitch(target) {
    $(`${target} .is-current`)?.classList.remove('is-current');
    currentDot = -1;
  }

  function showPitch(target, index) {
    if (index === currentDot) return;
    clearPitch(target);
    $(`${target} [data-note="${index}"]`)?.classList.add('is-current');
    currentDot = index;
  }

  function renderScales() {
    const choice = scales[current.scale];
    renderChoices('#scale-tabs', scaleKeys.map(id => scales[id].name), scaleKeys.indexOf(current.scale), index => {
      if (transport?.kind === 'scale') stop();
      current.scale = scaleKeys[index];
      renderScales();
    });
    renderChoices('#pitch-guesses', [ui.onKey, ui.between], current.pitchGuess, index => {
      if (transport?.kind === 'compare') stop();
      current.pitchGuess = index;
      current.pitchFeedback = null;
      renderScales();
    });
    $('#pitch-reveal').hidden = current.pitchGuess === null;
    $('#reset-pitch').hidden = current.pitchGuess === null;
    $('#scale-more').hidden = !current.pitchUnlocked;
    $('#scale-fact').textContent = current.revealed.has(current.scale) ? L(choice.fact) : '';
    $('#scale-fact').hidden = !current.revealed.has(current.scale);
    feedback('#pitch-feedback', current.pitchFeedback);
    pitchGraph('#pitch-chart', comparisonPitches);
    pitchGraph('#scale-chart', choice.notes);
    renderTransport();
  }

  function playScale(compare = false) {
    const key = current.scale;
    if (compare) current.pitchFeedback = null;
    const session = begin(compare ? 'compare' : 'scale');
    const target = compare ? '#pitch-chart' : '#scale-chart';
    const notes = compare ? comparisonOrder.map(index => comparisonPitches[index]) : scales[key].notes;
    const interval = compare ? .43 : .29;
    renderScales();
    notes.forEach((note, index) => tone(session, 'neutral', index * interval, note, .19));
    function frame(now) {
      const time = (now - session.start) / 1000;
      const index = Math.floor(time / interval);
      if (compare && index >= 2 && !session.revealPitch) {
        session.revealPitch = true;
        pitchGraph(target, comparisonPitches);
      }
      showPitch(target, compare ? (comparisonOrder[index] ?? -1) : index);
      if (time < notes.length * interval + .17) {
        session.frame = requestAnimationFrame(frame);
        return;
      }
      if (compare) {
        current.pitchFeedback = current.pitchGuess === 1 ? ui.pitchYes : ui.pitchNo;
        current.pitchUnlocked = true;
      } else current.revealed.add(key);
      stop();
      renderScales();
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
        current.mixStatus = trackNames[key][event.target.value];
        drawJam();
        if (transport?.kind === 'jam') playJam();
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
    const layers = [melodySteps.map(note => note !== null), Array(8).fill(current.mix.backing !== 'off'), rhythms[current.mix.rhythm].steps];
    $('#jam-grid').innerHTML = layers.map((layer, index) => `<div class="sr-track"><b>${say(labels[index])}</b>${cells(layer)}</div>`).join('');
    currentBeat = -1;
    $('#mix-status').textContent = L(current.mixStatus);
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

  function renderJamChoices() {
    renderChoices('#jam-guesses', [ui.patternA, ui.patternB], current.jamGuess, index => {
      if (transport?.kind === 'jam-check') stop();
      current.jamGuess = index;
      current.jamFeedback = null;
      renderJamChoices();
    });
    $('#check-jam').hidden = current.jamGuess === null;
    $('#reset-rhythm').hidden = current.jamGuess === null;
    feedback('#jam-feedback', current.jamFeedback);
  }

  function playJam(compare = false) {
    const session = begin(compare ? 'jam-check' : 'jam');
    if (!current.jamStarted) {
      current.jamStarted = true;
      current.mixStatus = ui.mixSwap;
      ['#jam-melody', '#jam-more', '#jam-challenge'].forEach(id => { $(id).hidden = false; });
    }
    const mix = { ...current.mix };
    const interval = 30 / current.tempo;
    let scheduled = 0;
    const limit = compare ? 16 : Infinity;
    if (compare) {
      current.jamFeedback = ui.jamFirst;
      renderJamChoices();
    }
    drawJam();
    function frame(now) {
      const time = (now - session.start) / 1000;
      const position = Math.floor(time / interval);
      if (position >= limit) {
        current.jamFeedback = current.jamGuess === 0 ? ui.jamYes : ui.jamNo;
        stop();
        return;
      }
      if (compare && position >= 8 && current.jamFeedback === ui.jamFirst) {
        current.jamFeedback = ui.jamSecond;
        renderJamChoices();
      }
      if (compare) highlightRhythms(position);
      else highlightJam(position >= 0 ? position % 8 : -1);
      scheduled = Math.max(scheduled, position);
      while (scheduled < limit && scheduled * interval <= time + .115) {
        const beat = scheduled % 8;
        const offset = scheduled * interval;
        if (compare) {
          const pattern = rhythmChoiceKeys[Math.floor(scheduled / 8)];
          hit(session, 'footsteps', offset, rhythms[pattern].steps[beat]);
        } else {
          const note = melodySteps[beat];
          if (note !== null) tone(session, mix.melody, offset, note, .105);
          if (beat === 0 && mix.backing !== 'off') tone(session, mix.backing, offset, -12, .061, interval * 8);
          hit(session, mix.rhythm, offset, rhythms[mix.rhythm].steps[beat]);
        }
        scheduled++;
      }
      session.frame = requestAnimationFrame(frame);
    }
    session.frame = requestAnimationFrame(frame);
  }

  function feedback(target, message) {
    $(target).textContent = L(message);
    $(target).hidden = !message;
  }

  function renderMedia() {
    $('#video-cards').innerHTML = videos.map(video => {
      const href = `https://www.youtube.com/watch?v=${video.id}`;
      const extra = video.museum || video.audio;
      const extraLink = extra ? `<a href="${extra}" target="_blank" rel="noopener">${say(video.museum ? ui.museumVideo : ui.ensembleAudio)} <span aria-hidden="true">↗</span></a>` : '';
      return `<article class="sr-card sr-video"><a href="${href}" target="_blank" rel="noopener" aria-label="${say(ui.yt)} · ${say(video.name)}"><img alt="" width="480" height="360" data-src="https://i.ytimg.com/vi/${video.id}/hqdefault.jpg" loading="lazy" referrerpolicy="no-referrer"><span class="sr-play-icon" aria-hidden="true">▶</span></a><div class="sr-video-copy"><h3>${say(video.name)}</h3><p>${say(video.clue)}</p><p class="sr-credit">${say(video.credit)}</p><div class="sr-video-links"><a href="${href}" target="_blank" rel="noopener">${say(ui.yt)} <span aria-hidden="true">↗</span></a>${extraLink}</div></div></article>`;
    }).join('');
    $$('#video-cards a').forEach(link => link.addEventListener('click', stop));
    $$('#video-cards img').forEach(img => {
      img.addEventListener('error', () => { img.hidden = true; }, { once: true });
      img.src = img.dataset.src;
    });
    $('#history-images').innerHTML = photoLink(photos.mural) + photoLink(photos.biwa, true);
    $('#source-links').innerHTML = sources.map(([text, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${say(text)}</a></li>`).join('');
    renderHistory();
  }

  function renderHistory() {
    renderChoices('#history-guesses', [ui.historyShape, ui.historyTune], current.historyGuess, index => {
      current.historyGuess = index;
      renderHistory();
    });
    $('#reset-history').hidden = current.historyGuess === null;
    feedback('#history-feedback', current.historyGuess === null ? null : current.historyGuess === 0 ? ui.historyYes : ui.historyNo);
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
    $('#reset-pitch').onclick = () => {
      if (transport?.kind === 'compare') stop();
      current.pitchGuess = current.pitchFeedback = null;
      renderScales();
      $('#pitch-guesses button').focus();
    };
    $('#play-jam').onclick = () => {
      if (transport?.kind === 'jam') stop();
      else playJam();
    };
    $('#check-jam').onclick = () => {
      if (transport?.kind === 'jam-check') stop();
      else playJam(true);
    };
    $('#reset-rhythm').onclick = () => {
      if (transport?.kind === 'jam-check') stop();
      current.jamGuess = current.jamFeedback = null;
      renderJamChoices();
      $('#jam-guesses button').focus();
    };
    $('#reset-history').onclick = () => {
      current.historyGuess = null;
      renderHistory();
      $('#history-guesses button').focus();
    };
    $('#scale-more').addEventListener('toggle', event => {
      if (!event.target.open && transport?.kind === 'scale') stop();
    });
    $('#jam-challenge').addEventListener('toggle', event => {
      if (!event.target.open && transport?.kind === 'jam-check') stop();
    });
    $('#reset-jam').onclick = () => {
      if (['jam','jam-check'].includes(transport?.kind)) stop();
      current.mix = { ...jamDefaults };
      current.tempo = 84;
      current.mixStatus = ui.mixReset;
      current.jamGuess = current.jamFeedback = null;
      Object.keys(tracks).forEach(mixField);
      $('#jam-tempo').value = current.tempo;
      showTempo();
      drawJam();
      renderJamChoices();
    };
    $('#jam-tempo').oninput = event => {
      current.tempo = +event.target.value;
      showTempo();
      if (transport?.kind === 'jam') playJam();
    };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden || !transport) return;
      stop();
      renderScales();
      drawJam();
      renderJamChoices();
    });
    initQuiz();
    Lab.onLang(() => {
      stop();
      renderStop();
      $('#family-center').textContent = L(ui.familyCenter);
      renderScales();
      Object.keys(tracks).forEach(mixField);
      drawJam();
      showTempo();
      drawRhythms();
      renderJamChoices();
      renderMedia();
      renderQuizFeedback();
      renderSharedLabels();
      renderPublishedLinks();
      $$('#route-audio, #scale-audio, #library-audio, #jam-audio').forEach(note => { note.textContent = L(ui.visualOnly); });
    });
    const readPairs = pairs => pairs.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
    const quizProgress = quiz.flatMap((_, i) => ['en', 'zh'].map(lang => [
      Lab.UI.q[lang].replace('{n}', i + 1).replace('{t}', quiz.length), lang
    ]));
    const quizResults = Array.from({ length: quiz.length + 1 }, (_, score) => ['en', 'zh'].map(lang => [
      Lab.UI.done[lang].replace('{s}', score).replace('{t}', quiz.length), lang
    ])).flat();
    const combined = [
      ...stops.map(s => ({ en: `${ui.next.en} › ${s.place.en}`, zh: `${ui.next.zh} › ${s.place.zh}` })),
      ...Object.values(photos).map(p => ({ en: `${p.credit.en} / ${ui.commons.en}`, zh: `${p.credit.zh} / ${ui.commons.zh}` })),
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
