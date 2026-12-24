(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const TAU = 2 * Math.PI;
  const BASE_HZ = 220;
  const MAX_HARMONIC = 31;
  const MINT = '#9af1d0';
  const GOLD = '#ffd199';
  const LILAC = '#c6b7ff';
  const MUTED = '#a9c4c3';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const wrap = t => t - Math.floor(t);
  const put = (id, text) => { $(`#${id}`).textContent = L(text); };
  const rows = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const focus = id => $(`#${id}`).focus({ preventScroll: true });
  const reveal = (id, message) => {
    $(`#${id}`).hidden = !message;
    put(id, message);
  };
  const copy = {
    playSound: pair('▶ Play sound', '▶ 播放声音'),
    stopSound: pair('■ Stop sound', '■ 停止播放'),
    playNote: pair('▶ Play note', '▶ 播放这个音'),
    muted: pair('All amplitudes are zero. Raise a slider to hear a sound.', '各次谐波的振幅都是零。调高一个滑块就能听到声音。'),
    soundError: pair('Audio is unavailable in this browser. You can still compare the graphs.', '当前浏览器无法播放声音，仍可比较图像。'),
    square: pair('Square waves use only odd harmonics. Add waves and zoom in on a jump.', '方波只用奇数次谐波。增加谐波，再放大跳变处。'),
    saw: pair('The sawtooth has a bar at every included frequency. Each higher one is smaller.', '锯齿波的各次谐波连续排列。次数越高，柱子越矮。'),
    drawPlay: pair('▶ Trace a lap', '▶ 画一圈'),
    drawPause: pair('Ⅱ Pause trace', 'Ⅱ 暂停作画'),
    drawResume: pair('▶ Continue trace', '▶ 继续作画'),
    drawGuide: pair('★ The last arrow carried the pen all the way around.', '★ 最后一支箭头带着笔尖绕完了一圈。'),
    drawPrompt: pair('Make one continuous stroke. The dotted line joins its ends.', '一笔画出轮廓。虚线会把两端连起来。'),
    drawReady: pair('Your stroke is ready. Ask the circles to redraw it.', '线条画好了。试试让圆把它重新画出来。'),
    drawShort: pair('Try a longer stroke so the circles have a shape to follow.', '请把线画长一些，让圆有一个可沿着画的轮廓。'),
    drawStart: pair('Ready at the start. Trace a lap or move the progress slider.', '已经回到起点。可以画一圈，也可以拖动进度滑块。'),
    starDetail: pair('★ The extra circles bring the sharp points into view.', '★ 加上小圆，星星的尖角更清楚了。'),
    baseSound: pair('Each model now plays the same 220 Hz sine wave.', '现在三个模型都只播放同一个 220 赫兹正弦波。'),
    drawOwn: pair('Your drawing', '你的图案'),
    quizYes: pair('★ You got it.', '★ 答对啦。'),
    quizNo: pair('Good try. The marked answer shows the pattern.', '再想想。标出的答案能帮你看出规律。'),
    quizCorrectOption: pair('Correct answer', '正确答案'),
    quizPickedOption: pair('Your pick', '你的选择'),
    quizNext: pair('Next question', '下一题'),
    quizFinish: pair('See your result', '查看结果'),
    quizAgain: pair('Play again', '再玩一次'),
    breadcrumb: pair('Fourier', '傅里叶'),
    micOff: pair('Turn on microphone', '打开麦克风'),
    micOn: pair('Turn off microphone', '关闭麦克风'),
    micCancel: pair('Cancel microphone request', '取消麦克风请求'),
    micRequest: pair('Waiting for microphone permission.', '正在等待麦克风授权。'),
    micLive: pair('Microphone on. Try a steady hum.', '麦克风已打开。试着轻轻哼一个持续的音。'),
    micUnavailable: pair('The microphone is unavailable. Try opening the lesson on a secure web page with a microphone connected.', '当前无法使用麦克风。请接好麦克风，并在安全的网页上打开本课。'),
    micDenied: pair('Microphone permission was declined or blocked. You can still use the three synthesized sounds above.', '麦克风权限被拒绝或屏蔽了。你仍然可以使用上面的三个合成音。'),
    micStopped: pair('Microphone off.', '麦克风已关闭。'),
    footer: pair('Math · Sound, waves, and early trigonometry', '数学 · 声音、波与三角函数初步')
  };

  const tones = {
    flute: {
      title: pair('Flute-like tone', '模仿长笛的合成音'),
      note: pair('The first bar stands tall. The quieter higher waves give this model a smoother sound.', '第一根柱最高。较高频率的波比较弱，听起来更柔和。'),
      levels: [1, .18, .07, .04, .02, .01, 0, 0],
      seconds: 3.2,
      build: buildFlute
    },
    piano: {
      title: pair('Piano-like tone', '模仿钢琴的合成音'),
      note: pair('Several strong harmonics above the base make this model sound brighter.', '除了基频，还有好几个较强的谐波，让这个合成音听起来更明亮。'),
      levels: [1, .74, .48, .29, .18, .11, .08, .04],
      seconds: 4.5,
      build: buildPiano
    },
    voice: {
      title: pair('Vowel-like tone', '模仿元音的合成音'),
      note: pair('The fourth and fifth bars stand out. This model sounds a bit like “ah.”', '第 4 根和第 5 根柱格外显眼，听起来有点像“啊”。'),
      levels: [1, .31, .26, .91, .68, .24, .11, .05],
      seconds: 2.2
    }
  };

  const shapeTitles = {
    heart: pair('Heart outline', '爱心轮廓'),
    star: pair('Star outline', '星星轮廓'),
    mountain: pair('Outline of 山', '“山”字轮廓'),
    custom: copy.drawOwn
  };

  const quizItem = (q, options, answer, explain) => ({
    q: pair(...q), options: options.map(([en, zh]) => pair(en, zh)), answer, explain: pair(...explain)
  });
  const quiz = [
    quizItem(['A dot circles at a steady speed. What shape does its height graph make?', '一个点匀速绕圆转动。只记录高度，会画出什么图形？'],
      [['A square wave', '方波'], ['A sine wave', '正弦波'], ['A steadily rising line', '一直上升的直线']], 1,
      ['The dot’s height changes most slowly near the top and bottom. This smooth repeating shape is a sine wave.', '小点接近最高点或最低点时，高度变化最慢。这样平滑起伏的曲线叫正弦波。']),
    quizItem(['The first harmonic is 220 Hz. How fast is the third harmonic?', '第 1 次谐波的频率是 220 赫兹。第 3 次谐波的频率是多少？'],
      [['440 Hz', '440 赫兹'], ['660 Hz', '660 赫兹'], ['880 Hz', '880 赫兹']], 1,
      ['The third harmonic makes three cycles in the time the first makes one. Multiply 220 by 3.', '第 1 次谐波振动一周时，第 3 次谐波振动三周。把 220 乘以 3。']),
    quizItem(['On the spectrum, the fifth bar is taller than the second. What does that tell you?', '频谱图上，第 5 根柱比第 2 根高。它说明了什么？'],
      [['The fifth harmonic comes later in time.', '第 5 次谐波更晚出现。'], ['The second harmonic has the higher frequency.', '第 2 次谐波的频率更高。'], ['The fifth harmonic has the larger amplitude.', '第 5 次谐波的振幅更大。']], 2,
      ['Frequency runs across the spectrum. Bar height shows the amplitude at that frequency.', '频谱图的横轴表示频率，柱高表示该频率成分的振幅。']),
    quizItem(['A flute and a piano play the same note. What helps explain why they sound different?', '长笛和钢琴演奏同一个音。什么能解释它们为什么听起来不同？'],
      [['Their harmonics can have different relative amplitudes.', '它们各次谐波的相对振幅可能不同。'], ['The speed of sound in the room changes by instrument.', '声速会随乐器种类改变。'], ['Their frequencies are all identical in strength.', '它们每个频率成分的强弱都一样。']], 0,
      ['The base frequency can stay the same. Different balances of higher harmonics help give the sounds different timbres.', '基频可以相同。较高次谐波的强弱搭配不同，音色也会不同。']),
    quizItem(['You add more sine waves to the square wave. What happens close to a jump?', '用更多正弦波逼近方波时，跳变处附近会怎样？'],
      [['The ripple spreads across the whole flat part.', '波纹铺满整个平坦部分。'], ['The ripple disappears as soon as there are enough terms.', '项数一够，波纹就立刻消失。'], ['The ripple narrows, and the peak still overshoots.', '波纹变窄，峰值仍会冲过目标线。']], 2,
      ['More waves sharpen the jump. The remaining narrow overshoot is the Gibbs phenomenon.', '加入更多的波，跳变会变得更陡。跳变附近仍有一小段冲过目标线的波纹，这就是吉布斯现象。']),
    quizItem(['Which point traces the outline on the drawing board?', '在画板上，哪个点画出了轮廓？'],
      [['The center of the first circle', '第一个圆的圆心'], ['The tip of the last arrow', '最后一支箭头的尖端'], ['The largest circle’s edge by itself', '最大圆的圆周']], 1,
      ['The arrows are joined tip to tail. Their combined motion places the last tip, where the pen is.', '箭头首尾相接。所有箭头共同决定最后一个尖端的位置，笔尖就在那里。']),
    quizItem(['What idea do MP3 and common JPEG compression share?', 'MP3 和常见的 JPEG 压缩有什么共同思路？'],
      [['They use the same exact formula on every file.', '它们对所有文件都用完全相同的公式。'], ['They split data into patterns and spend less data on some details.', '它们把数据拆成不同的成分，再用较少的数据表示某些细节。'], ['They preserve every detail using bigger files.', '它们用更大的文件保留每一个细节。']], 1,
      ['MP3 works on sound over time. JPEG works on patterns across a small image block. Both use transforms to store an approximation efficiently.', 'MP3 处理随时间变化的声音，JPEG 处理图像小方块里的变化。两者都用变换来有效保存近似结果。']),
    quizItem(['In the same air, how does the wavelength of 660 Hz compare with that of 220 Hz?', '在同一介质条件下，660 赫兹声波的波长是 220 赫兹声波的多少？'],
      [['It is three times as long.', '是它的 3 倍。'], ['It is the same length.', '和它一样长。'], ['It is one-third as long.', '是它的三分之一。']], 2,
      ['Both waves travel at the same speed. Three times as many waves fit in the same distance. Each is one-third as long.', '两种声波的波速相同。相同距离内能排下 3 倍的波形，每个波长就是原来的三分之一。'])
  ];

  function stage(canvas) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return null;
    const scale = Math.min(devicePixelRatio || 1, 2);
    const backingWidth = Math.round(width * scale);
    const backingHeight = Math.round(height * scale);
    if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
      canvas.width = backingWidth;
      canvas.height = backingHeight;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(backingWidth / width, 0, 0, backingHeight / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function line(ctx, points, color, width = 1, dash = []) {
    if (!points.length) return;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let n = 1; n < points.length; n++) ctx.lineTo(points[n][0], points[n][1]);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function dot(ctx, x, y, size, color) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function circle(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  let mixMode = 'manual';
  const manualLevels = [1, 0, .35, 0, 0, 0, 0, 0];
  let toneId = 'flute';
  const harmonicNames = manualLevels.map((_, i) => i === 0 ? pair('Base wave · 220 Hz', '基频波 · 220 赫兹') :
    i === 2 ? pair('Faster wave · 660 Hz', '较快的波 · 660 赫兹') :
    pair(`Wave ${i + 1} · ${BASE_HZ * (i + 1)} Hz`, `第 ${i + 1} 个波 · ${BASE_HZ * (i + 1)} 赫兹`));

  function mixLevels() {
    if (mixMode === 'manual') return manualLevels;
    const count = +$('#series-count').value;
    if (mixMode === 'square') {
      return Array.from({ length: MAX_HARMONIC }, (_, i) => i % 2 === 0 && i < 2 * count ? 4 / (Math.PI * (i + 1)) : 0);
    }
    return Array.from({ length: 16 }, (_, i) => i < count ? -2 / (Math.PI * (i + 1)) : 0);
  }

  function toneLevels() {
    return $('#base-only').checked ? manualLevels.map((_, i) => Number(i === 0)) : tones[toneId].levels;
  }

  function harmonicReadout(levels) {
    const items = levels.flatMap((level, i) => {
      if (!level) return [];
      const hz = BASE_HZ * (i + 1);
      const amplitude = Math.abs(level).toFixed(2);
      return [L(pair(`${hz} hertz: ${amplitude}`, `${hz} 赫兹：${amplitude}`))];
    });
    if (!items.length) return L(copy.muted);
    return L(pair(`Frequency and relative amplitude. ${items.join(', ')}.`, `频率与相对振幅。${items.join('，')}。`));
  }

  function spectrum(host, levels) {
    host.style.setProperty('--bars', levels.length);
    host.setAttribute('aria-label', harmonicReadout(levels));
    if (host.childElementCount !== levels.length) host.replaceChildren(...levels.map((_, i) => {
      const column = document.createElement('div');
      const n = i + 1;
      column.className = 'fq-bar';
      column.setAttribute('aria-hidden', 'true');
      const label = levels.length > 16 ? [1, 5, 9, 13, 17, 21, 25, 29].includes(n) : levels.length <= 8 || n === 1 || n % 3 === 0 || n === levels.length;
      column.innerHTML = `<div class="fq-track"><i></i></div><span>${label ? n : ''}</span>`;
      return column;
    }));
    levels.forEach((level, i) => {
      const style = host.children[i].style;
      style.setProperty('--level', `${Math.abs(level) / 1.32 * 100}%`);
      style.setProperty('--floor', level ? '2px' : '0');
    });
  }

  function paintWave() {
    const view = stage($('#wave-plot'));
    if (!view) return;
    const { ctx, width: w, height: h } = view;
    const levels = mixLevels();
    const zoom = mixMode !== 'manual' && $('#wave-zoom').checked;
    const range = zoom ? [.83, 1.17] : [0, 2];
    const ticks = zoom ? [.85, 1, 1.15] : [0, 1, 2];
    const left = 35, right = w - 20, middle = (h - 22) / 2;
    const x = t => left + (right - left) * (t - range[0]) / (range[1] - range[0]);
    const count = Math.max(180, Math.ceil(w * 1.1));
    const values = Array.from({ length: count + 1 }, (_, n) => {
      const t = range[0] + n / count * (range[1] - range[0]);
      return [x(t), levels.reduce((sum, a, i) => sum + a * Math.sin(TAU * (i + 1) * t), 0)];
    });
    const max = Math.max(1.45, ...values.map(point => Math.abs(point[1])));
    const y = a => middle - a * (middle - 8) / max;
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = MUTED;
    for (const tick of ticks) {
      line(ctx, [[x(tick), 7], [x(tick), h - 20]], '#a9c4c333');
      ctx.fillText((tick * 1000 / BASE_HZ).toFixed(2), x(tick), h - 5);
    }
    ctx.textAlign = 'right';
    for (const a of [-1, 0, 1]) {
      line(ctx, [[left, y(a)], [right, y(a)]], a ? '#a9c4c32b' : '#a9c4c373');
      ctx.fillText(a, left - 5, y(a) + 4);
    }
    if (mixMode !== 'manual') {
      const jumps = mixMode === 'square' ? [0, .5, 1, 1.5, 2] : [0, 1, 2];
      const cuts = [range[0], ...jumps.filter(t => t > range[0] && t < range[1]), range[1]];
      const target = [];
      for (let i = 1; i < cuts.length; i++) {
        const a = cuts[i - 1], b = cuts[i];
        if (mixMode === 'square') {
          const level = wrap((a + b) / 2) < .5 ? 1 : -1;
          target.push([x(a), y(level)], [x(b), y(level)]);
        } else {
          target.push([x(a), y(2 * wrap(a) - 1)], [x(b), y(Number.isInteger(b) ? 1 : 2 * wrap(b) - 1)]);
        }
      }
      line(ctx, target, GOLD, 1.4, [5, 4]);
    }
    line(ctx, values.map(([px, a]) => [px, y(a)]), MINT, 2.35);
  }

  const Audio = window.AudioContext || window.webkitAudioContext;
  let audio;
  let voice;
  let audioGeneration = 0;
  let audioOwner = '';
  let audioTimer;

  async function resumeAudio() {
    audio ||= new Audio();
    let timer;
    try {
      await Promise.race([
        audio.resume(),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Audio startup timed out')), 2500); })
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  function syncAudioButtons() {
    for (const [id, play] of [['mix', copy.playSound], ['tone', copy.playNote]]) {
      const active = audioOwner === id;
      put(`${id}-play`, active ? copy.stopSound : play);
      $(`#${id}-play`).setAttribute('aria-pressed', String(active));
    }
  }

  function stopTone() {
    audioGeneration++;
    clearTimeout(audioTimer);
    audioOwner = '';
    fadeVoice();
    syncAudioButtons();
  }

  function fadeVoice() {
    if (!voice) return;
    const now = audio.currentTime;
    voice.master.gain.cancelScheduledValues(now);
    voice.master.gain.setTargetAtTime(0, now, .015);
    for (const source of voice.sources) source.stop(now + .09);
    voice = null;
  }

  const audioStatus = { mix: null, tone: null };
  function renderAudioStatus(id) {
    $(`#${id}-status`).hidden = !audioStatus[id];
    put(`${id}-status`, audioStatus[id]);
  }

  function setAudioStatus(id, message) {
    audioStatus[id] = message;
    renderAudioStatus(id);
  }

  function loudnessScale(levels) {
    const sum = levels.reduce((total, level) => total + Math.abs(level), 0);
    return sum ? Math.min(.14 / Math.hypot(...levels), .25 / sum) : 0;
  }

  function setGains(levels) {
    if (!voice) return;
    const scale = loudnessScale(levels);
    voice.gains.forEach((gain, i) => gain.gain.setTargetAtTime((levels[i] || 0) * scale, audio.currentTime, .015));
  }

  // The bars set each harmonic's strength. The builders below add what the bars cannot show: how the note
  // starts, wavers and fades. Timings follow the University of Iowa recordings of a piano (A3) and an alto flute (A3).
  const noiseBuffers = {};
  function noise(id, seconds, shape) {
    if (noiseBuffers[id]) return noiseBuffers[id];
    const buffer = audio.createBuffer(1, Math.round(audio.sampleRate * seconds), audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * shape(i / audio.sampleRate);
    return noiseBuffers[id] = buffer;
  }

  function gainNode(value, output) {
    const node = audio.createGain();
    node.gain.value = value;
    node.connect(output);
    return node;
  }

  function sine(hz, output, now, sources) {
    const node = audio.createOscillator();
    node.frequency.value = hz;
    node.connect(output);
    node.start(now);
    sources.push(node);
    return node;
  }

  function hiss(hz, q, output, now, sources) {
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    source.buffer = noise('air', 2, () => 1);
    source.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = q;
    source.connect(filter).connect(output);
    source.start(now);
    sources.push(source);
  }

  function buildPiano(levels, bus, now, sources) {
    const scale = loudnessScale(levels) * 1.7;
    levels.forEach((level, i) => {
      if (!level) return;
      const n = i + 1;
      const hz = BASE_HZ * n * Math.sqrt(1 + .00021 * (n * n - 1)); // stiff strings sit slightly sharp of n × 220
      // Two strings a hair apart: one dies away quickly, the other rings on.
      for (const [share, tuning, fade] of [[.77, 1, .3], [.23, 1.0006, 2.8]]) {
        const gain = gainNode(0, bus);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(level * scale * share, now + .012);
        gain.gain.setTargetAtTime(0, now + .012, fade / (1 + .07 * i));
        sine(hz * tuning, gain, now, sources);
      }
    });
    const hammer = gainNode(0, bus);
    hammer.gain.setValueAtTime(0, now);
    hammer.gain.linearRampToValueAtTime(scale * .4, now + .003);
    hammer.gain.setTargetAtTime(0, now + .003, .018);
    hiss(600, .6, hammer, now, sources);
  }

  function buildFlute(levels, bus, now, sources) {
    const scale = loudnessScale(levels);
    const waver = audio.createGain();
    waver.gain.value = 0;
    waver.gain.setValueAtTime(0, now + .3);
    waver.gain.linearRampToValueAtTime(1, now + .9);
    sine(4.8, waver, now, sources);
    sine(1.3, gainNode(.4, waver), now, sources);
    levels.forEach((level, i) => {
      if (!level) return;
      const gain = gainNode(0, bus);
      gain.gain.setValueAtTime(0, now);
      gain.gain.setTargetAtTime(level * scale, now + .012 * i, .045 + .015 * i);
      const tone = sine(BASE_HZ * (i + 1), gain, now, sources);
      waver.connect(gainNode(level * scale * (.1 + .05 * i), gain.gain));
      waver.connect(gainNode(5, tone.detune));
    });
    const breath = gainNode(0, bus);
    breath.gain.setValueAtTime(0, now);
    breath.gain.linearRampToValueAtTime(scale * .2, now + .03);
    breath.gain.setTargetAtTime(scale * .085, now + .06, .06);
    hiss(2400, .5, breath, now, sources);
  }

  function startVoice(owner) {
    clearTimeout(audioTimer);
    fadeVoice();
    const isTone = owner === 'tone';
    const levels = isTone ? toneLevels() : mixLevels();
    // With only the first bar left, every model is the same plain sine wave.
    const build = isTone && !$('#base-only').checked && tones[toneId].build;
    const seconds = !isTone ? 8 : build ? tones[toneId].seconds : 2.2;
    const now = audio.currentTime + .01;
    const master = gainNode(0, audio.destination);
    const gains = [];
    const sources = [];
    if (build) {
      master.gain.setTargetAtTime(1, now - .01, .001);
      const bus = gainNode(1, master);
      bus.gain.setTargetAtTime(0, now + seconds - .3, .05);
      const room = audio.createConvolver();
      room.buffer = noise('room', .5, t => Math.exp(-t / .1));
      bus.connect(room).connect(gainNode(.2, master));
      build(levels, bus, now, sources);
    } else {
      master.gain.setTargetAtTime(1, now, .028);
      for (let i = 1; i <= (isTone ? 8 : MAX_HARMONIC); i++) {
        const gain = gainNode(0, master);
        sine(BASE_HZ * i, gain, now, sources);
        gains.push(gain);
      }
    }
    sources[0].onended = () => master.disconnect();
    voice = { master, gains, sources };
    if (!build) setGains(levels);
    audioTimer = setTimeout(stopTone, seconds * 1000);
  }

  async function playTone(owner) {
    const wasPlaying = audioOwner === owner;
    stopTone();
    setAudioStatus(owner, null);
    if (wasPlaying) return;
    const levels = owner === 'mix' ? mixLevels : toneLevels;
    if (!levels().some(Boolean)) {
      setAudioStatus(owner, copy.muted);
      return;
    }
    const generation = audioGeneration;
    try {
      if (!Audio) throw new Error('Web Audio unavailable');
      if (mic.state !== 'off') stopMic();
      Lab.stopSpeech();
      audioOwner = owner;
      syncAudioButtons();
      await resumeAudio();
      if (generation !== audioGeneration) return;
      startVoice(owner);
    } catch {
      if (generation !== audioGeneration) return;
      stopTone();
      setAudioStatus(owner, copy.soundError);
    }
  }

  function syncMix() {
    const manual = mixMode === 'manual';
    $('#manual-controls').hidden = !manual;
    $('#series-controls').hidden = manual;
    $('#target-key').hidden = manual;
    $$('#mix-modes [data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mixMode)));
    put('series-rule', mixMode === 'square' ? copy.square : copy.saw);
    $('#series-value').value = $('#series-count').value;
    manualLevels.forEach((value, i) => {
      const input = $(`#harmonic-${i + 1}`);
      input.value = Math.round(value * 100);
      $(`#amplitude-${i + 1}`).value = `${input.value}%`;
      input.setAttribute('aria-valuetext', L(pair(`${input.value} percent`, `百分之 ${input.value}`)));
    });
    const levels = mixLevels();
    if (audioStatus.mix === copy.muted && levels.some(Boolean)) setAudioStatus('mix', null);
    if (audioOwner === 'mix' && !levels.some(Boolean)) {
      stopTone();
      setAudioStatus('mix', copy.muted);
    }
    spectrum($('#mix-spectrum'), levels);
    paintWave();
    if (audioOwner === 'mix') setGains(levels);
  }

  function syncTone() {
    $$('#tone-modes [data-tone]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tone === toneId)));
    put('tone-title', tones[toneId].title);
    put('tone-note', $('#base-only').checked ? copy.baseSound : tones[toneId].note);
    spectrum($('#tone-spectrum'), toneLevels());
  }

  // Each choice strikes a new note, so its start can be heard too.
  function changeTone() {
    syncTone();
    if (audioOwner === 'tone' && voice) startVoice('tone');
  }

  function setupMixAndTones() {
    harmonicNames.forEach(({ en, zh }, i) => {
      const host = i === 2 ? $('#quick-harmonic') : $('#harmonics');
      host.insertAdjacentHTML('beforeend', `
      <label class="fq-range"><span data-zh="${zh}">${en}</span><output id="amplitude-${i + 1}" for="harmonic-${i + 1}" data-read-live></output>
      <input id="harmonic-${i + 1}" type="range" min="0" max="100" step="1"></label>`);
      $(`#harmonic-${i + 1}`).oninput = event => {
        manualLevels[i] = +event.target.value / 100;
        syncMix();
      };
    });
    Lab.translate($('#mixer'));
    $$('#mix-modes [data-mode]').forEach(b => b.onclick = () => {
      mixMode = b.dataset.mode;
      syncMix();
    });
    $('#pure-tone').onclick = () => {
      if (audioOwner === 'mix') stopTone();
      setAudioStatus('mix', null);
      mixMode = 'manual';
      manualLevels.fill(0);
      manualLevels[0] = 1;
      manualLevels[2] = .35;
      $('#series-count').value = 4;
      $('#wave-zoom').checked = false;
      syncMix();
    };
    $('#series-count').oninput = syncMix;
    $('#wave-zoom').onchange = paintWave;
    $('#mix-play').onclick = () => playTone('mix');
    $('#tone-play').onclick = () => playTone('tone');
    $('#mix-read').onclick = () => readSpectrum(mixLevels(), true);
    $('#tone-read').onclick = () => readSpectrum(toneLevels(), true);
    $$('#tone-modes [data-tone]').forEach(b => b.onclick = () => {
      toneId = b.dataset.tone;
      changeTone();
    });
    $('#base-only').onchange = changeTone;
    $('#tone-reset').onclick = () => {
      if (audioOwner === 'tone') stopTone();
      setAudioStatus('tone', null);
      toneId = 'flute';
      $('#base-only').checked = false;
      syncTone();
    };
  }

  const frequencyText = hz => pair(`${hz} hertz.`, `${hz} 赫兹。`);
  const amplitudeText = value => pair(`Relative amplitude ${value}.`, `相对振幅 ${value}。`);
  const circleText = count => pair(`${count} rotating ${count === 1 ? 'circle' : 'circles'}.`, `${count} 个转动的圆。`);
  const progressText = percent => pair(`The pen has traced ${percent} percent of one lap.`, `笔尖已画完一圈的百分之 ${percent}。`);

  function speakParts(parts, liveFrom = parts.length) {
    stopTone();
    const lang = Lab.lang;
    let i = 0;
    function next(ok = true) {
      if (ok && i < parts.length) {
        const speak = i >= liveFrom ? speakLiveValue : Lab.speak;
        speak(parts[i++][lang], { lang, onend: next });
      }
    }
    next();
  }

  function readSpectrum(levels, readLive) {
    const peak = Math.max(...levels.map(Math.abs));
    if (!peak) speakParts([copy.muted]);
    else {
      const parts = [pair('Tallest bar.', '最高的柱。')];
      if (readLive) parts.push(
        frequencyText(BASE_HZ * (levels.findIndex(level => Math.abs(level) === peak) + 1)),
        amplitudeText(peak.toFixed(2))
      );
      speakParts(parts, 1);
    }
  }

  const SAMPLE_COUNT = 128;
  const TRACE_STEPS = 400;
  const presets = {
    heart: Array.from({ length: SAMPLE_COUNT }, (_, n) => {
      const t = n * TAU / SAMPLE_COUNT;
      return [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
    }),
    star: Array.from({ length: 10 }, (_, n) => {
      const a = n * TAU / 10 - Math.PI / 2;
      const r = n % 2 ? .42 : 1;
      return [r * Math.cos(a), r * Math.sin(a)];
    }),
    mountain: [[-1.05, -.54], [-.72, -.54], [-.72, .42], [-.17, .42], [-.17, -.91], [.17, -.91], [.17, .42], [.72, .42], [.72, -.54], [1.05, -.54], [1.05, .78], [-1.05, .78]]
  };

  const drawState = {
    shape: 'star', count: 16, phase: 1, running: false, editing: false,
    samples: [], origin: [0, 0], terms: [], trace: [], draft: [],
    frame: 0, pointer: null, note: null, demo: !motion.matches
  };
  const drawCanvas = $('#draw-plot');

  function samplePath(points) {
    const edges = [];
    let length = 0;
    points.forEach((start, i) => {
      const end = points[(i + 1) % points.length];
      const dx = end[0] - start[0], dy = end[1] - start[1];
      const distance = Math.hypot(dx, dy);
      if (distance > 0) {
        edges.push({ start, dx, dy, offset: length, distance });
        length += distance;
      }
    });
    if (!length) return [];
    let i = 0;
    const samples = Array.from({ length: SAMPLE_COUNT }, (_, n) => {
      const at = n * length / SAMPLE_COUNT;
      while (edges[i].offset + edges[i].distance < at && i < edges.length - 1) i++;
      const { start, dx, dy, offset, distance } = edges[i];
      const f = (at - offset) / distance;
      return [start[0] + f * dx, start[1] + f * dy];
    });
    const xs = samples.map(([x]) => x), ys = samples.map(([, y]) => y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const size = Math.max(maxX - minX, maxY - minY) || 1;
    return samples.map(([x, y]) => [2 * (x - (minX + maxX) / 2) / size, 2 * (y - (minY + maxY) / 2) / size]);
  }

  // Treat each sampled point as x + iy. One Fourier coefficient becomes one rotating arrow.
  function decompose(points) {
    return Array.from({ length: points.length }, (_, k) => {
      const frequency = k > points.length / 2 ? k - points.length : k;
      let real = 0, imaginary = 0;
      points.forEach(([x, y], n) => {
        const a = TAU * frequency * n / points.length;
        real += x * Math.cos(a) + y * Math.sin(a);
        imaginary += y * Math.cos(a) - x * Math.sin(a);
      });
      real /= points.length;
      imaginary /= points.length;
      return { frequency, real, imaginary, radius: Math.hypot(real, imaginary), angle: Math.atan2(imaginary, real) };
    });
  }

  function chain(phase, visit) {
    let [x, y] = drawState.origin;
    for (let i = 0; i < drawState.count; i++) {
      const term = drawState.terms[i];
      const a = term.angle + TAU * phase * term.frequency;
      const dx = term.radius * Math.cos(a), dy = term.radius * Math.sin(a);
      if (visit) visit(x, y, x + dx, y + dy, term.radius, i);
      x += dx;
      y += dy;
    }
    return [x, y];
  }

  function prepareTrace(points) {
    drawState.samples = samplePath(points);
    const [center, ...terms] = decompose(drawState.samples);
    drawState.origin = [center.real, center.imaginary];
    drawState.terms = terms.sort((a, b) => b.radius - a.radius);
    rebuildTrace();
  }

  function rebuildTrace() {
    drawState.trace = Array.from({ length: TRACE_STEPS + 1 }, (_, n) => chain(n / TRACE_STEPS));
  }

  function paintDrawing() {
    const view = stage(drawCanvas);
    if (!view) return;
    const { ctx, width: w, height: h } = view;
    const scale = Math.min(w, h) * .45;
    const centerX = w / 2, centerY = h / 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (drawState.editing) {
      const draft = drawState.draft.map(([x, y]) => [x * w, y * h]);
      line(ctx, draft, MINT, 2.4);
      if (draft.length > 1) line(ctx, [draft[0], draft.at(-1)], GOLD, 1.15, [4, 5]);
      if (draft.length) dot(ctx, ...draft.at(-1), 3.3, GOLD);
      return;
    }
    const at = ([x, y]) => [centerX + x * scale, centerY + y * scale];
    line(ctx, [...drawState.samples, drawState.samples[0]].map(at), '#ffd199a8', 1.3, [4, 6]);
    const pen = chain(drawState.phase, (x, y, endX, endY, radius, i) => {
      if (radius * scale < 1.2) return;
      const start = at([x, y]);
      const end = at([endX, endY]);
      circle(ctx, ...start, radius * scale, i < 3 ? '#c6b7ff9c' : '#c6b7ff55');
      line(ctx, [start, end], i < 3 ? LILAC : '#c6b7ff9e', i < 3 ? 1.6 : .9);
      if (radius * scale > 7) {
        const direction = Math.atan2(end[1] - start[1], end[0] - start[0]);
        const wing = a => [end[0] - 5 * Math.cos(a), end[1] - 5 * Math.sin(a)];
        line(ctx, [wing(direction - .48), end, wing(direction + .48)], LILAC, 1);
      }
    });
    const past = drawState.trace.slice(0, Math.floor(drawState.phase * TRACE_STEPS) + 1);
    const trail = [...past, pen].map(at);
    line(ctx, trail, '#9af1d022', 8);
    line(ctx, trail, MINT, 2.8);
    dot(ctx, ...at(pen), 7, '#ffd19938');
    dot(ctx, ...at(pen), 3.5, GOLD);
  }

  function paintPhase() {
    const percent = Math.round(drawState.phase * 100);
    if ($('#draw-phase').value !== String(percent)) $('#draw-phase').value = percent;
    if ($('#phase-value').value !== `${percent}%`) $('#phase-value').value = `${percent}%`;
    paintDrawing();
  }

  function syncDrawing() {
    const { shape, editing, draft, count, phase, running, note } = drawState;
    $$('#shape-modes [data-shape]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.shape === shape)));
    drawCanvas.dataset.editing = String(editing);
    drawCanvas.setAttribute('role', editing ? 'application' : 'img');
    drawCanvas.setAttribute('aria-labelledby', editing ? 'shape-title draw-keys' : 'shape-title draw-description');
    drawCanvas.tabIndex = editing ? 0 : -1;
    $('#draw-description').hidden = editing;
    $('#draw-keys').hidden = !editing;
    $('#drawing-controls').hidden = !editing;
    $('#circle-controls').hidden = editing;
    $('#use-drawing').disabled = draft.length < 4 || drawState.pointer != null;
    $('#clear-drawing').disabled = !draft.length;
    put('shape-title', shapeTitles[shape]);
    reveal('shape-note', note);
    put('draw-play', running ? copy.drawPause : phase > 0 && phase < 1 ? copy.drawResume : copy.drawPlay);
    $('#draw-play').setAttribute('aria-pressed', String(running));
    $('#circle-count').value = count;
    $('#circle-value').value = count;
    paintPhase();
  }

  function stopDrawing() {
    cancelAnimationFrame(drawState.frame);
    drawState.running = false;
  }

  function chooseShape(shape) {
    stopDrawing();
    drawState.demo = false;
    drawState.pointer = null;
    drawState.shape = shape;
    drawState.editing = shape === 'custom';
    drawState.phase = 1;
    drawState.note = drawState.editing ? drawState.draft.length >= 4 ? copy.drawReady : copy.drawPrompt : null;
    if (drawState.editing) {
      syncDrawing();
      drawCanvas.focus();
    } else {
      prepareTrace(presets[shape]);
      startDrawing();
    }
  }

  function startDrawing(loop = false) {
    if (motion.matches) {
      drawState.phase = 1;
      syncDrawing();
      return;
    }
    if (drawState.phase >= 1) drawState.phase = 0;
    drawState.running = true;
    const lapTime = 6200;
    const holdTime = 1700;
    const start = performance.now() - drawState.phase * lapTime;
    function frame(now) {
      const elapsed = now - start;
      const phase = Math.min(1, (loop ? elapsed % (lapTime + holdTime) : elapsed) / lapTime);
      if (phase === 1 && !loop) {
        drawState.phase = 1;
        stopDrawing();
        if (drawState.shape === 'custom') drawState.note = copy.drawGuide;
        syncDrawing();
        return;
      }
      if (phase !== drawState.phase) {
        drawState.phase = phase;
        paintPhase();
      }
      drawState.frame = requestAnimationFrame(frame);
    }
    syncDrawing();
    drawState.frame = requestAnimationFrame(frame);
  }

  function playDrawing() {
    drawState.demo = false;
    if (drawState.running) {
      stopDrawing();
      syncDrawing();
    } else {
      startDrawing();
    }
  }

  function saveDraftPoint(event) {
    const bounds = drawCanvas.getBoundingClientRect();
    const point = [clamp((event.clientX - bounds.left) / bounds.width, 0, 1), clamp((event.clientY - bounds.top) / bounds.height, 0, 1)];
    const last = drawState.draft.at(-1);
    if (!last || Math.hypot((point[0] - last[0]) * bounds.width, (point[1] - last[1]) * bounds.height) >= 3) {
      drawState.draft.push(point);
    }
  }

  function setupDrawing() {
    prepareTrace(presets.star);
    $$('#shape-modes [data-shape]').forEach(b => b.onclick = () => chooseShape(b.dataset.shape));
    $('#draw-play').onclick = playDrawing;
    $('#draw-reset').onclick = () => {
      drawState.demo = false;
      stopDrawing();
      drawState.phase = 0;
      drawState.note = copy.drawStart;
      syncDrawing();
    };
    $('#circle-count').oninput = event => {
      drawState.demo = false;
      stopDrawing();
      drawState.count = +event.target.value;
      drawState.phase = 1;
      drawState.note = drawState.shape === 'star' && drawState.count >= 24 ? copy.starDetail : null;
      rebuildTrace();
      syncDrawing();
    };
    $('#draw-phase').oninput = event => {
      drawState.demo = false;
      stopDrawing();
      drawState.phase = +event.target.value / 100;
      syncDrawing();
    };
    $('#draw-read').onclick = event => {
      const { count, phase } = drawState;
      const parts = [shapeTitles[drawState.shape]];
      parts.push(circleText(count), progressText(Math.round(phase * 100)));
      speakParts(parts, 1);
    };
    $('#use-drawing').onclick = () => {
      const bounds = drawCanvas.getBoundingClientRect();
      prepareTrace(drawState.draft.map(([x, y]) => [x * bounds.width, y * bounds.height]));
      drawState.editing = false;
      drawState.phase = 0;
      drawState.note = null;
      startDrawing();
      focus('draw-play');
    };
    $('#clear-drawing').onclick = () => {
      drawState.draft = [];
      drawState.note = copy.drawPrompt;
      syncDrawing();
      drawCanvas.focus();
    };
    $('#sample-drawing').onclick = () => {
      drawState.draft = [[.24, .34], [.46, .34], [.53, .17], [.79, .53], [.56, .56], [.45, .82], [.43, .55], [.24, .55]];
      drawState.note = copy.drawReady;
      syncDrawing();
      focus('use-drawing');
    };
    drawCanvas.onkeydown = event => {
      if (!drawState.editing || drawState.pointer != null || drawState.draft.length >= 2048) return;
      const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!delta) return;
      event.preventDefault();
      if (!drawState.draft.length) drawState.draft.push([.5, .5]);
      const [x, y] = drawState.draft.at(-1);
      const next = [clamp(x + delta[0] * .055, .04, .96), clamp(y + delta[1] * .055, .04, .96)];
      if (next[0] !== x || next[1] !== y) drawState.draft.push(next);
      drawState.note = drawState.draft.length >= 4 ? copy.drawReady : copy.drawShort;
      syncDrawing();
    };
    drawCanvas.onpointerdown = event => {
      if (!drawState.editing || drawState.pointer != null || event.button !== 0) return;
      drawCanvas.setPointerCapture(event.pointerId);
      drawState.pointer = event.pointerId;
      drawState.draft = [];
      drawState.note = copy.drawPrompt;
      saveDraftPoint(event);
      syncDrawing();
    };
    drawCanvas.onpointermove = event => {
      if (drawState.pointer !== event.pointerId) return;
      if (drawState.draft.length >= 2048) return;
      saveDraftPoint(event);
      paintDrawing();
    };
    const finishStroke = event => {
      if (drawState.pointer !== event.pointerId) return;
      if (event.type === 'pointerup') saveDraftPoint(event);
      drawState.pointer = null;
      drawState.note = drawState.draft.length >= 4 ? copy.drawReady : copy.drawShort;
      syncDrawing();
    };
    drawCanvas.onpointerup = finishStroke;
    drawCanvas.onpointercancel = finishStroke;
    drawCanvas.onlostpointercapture = finishStroke;
  }

  function paintWheel() {
    const view = stage($('#wheel-plot'));
    if (!view) return;
    const { ctx, width: w, height: h } = view;
    const x = Math.min(77, w * .16), y = (h - 23) / 2, r = Math.min(x - 7, y - 9);
    const start = 2 * x + 18, end = w - 21;
    const angle = +$('#wheel-phase').value;
    const phase = angle / 360;
    const at = t => [start + t * (end - start), y - r * Math.sin(TAU * t)];
    const tip = [x + r * Math.cos(TAU * phase), at(phase)[1]];
    circle(ctx, x, y, r, '#c6b7ff9e');
    line(ctx, [[x - r, y], [end, y]], '#a9c4c35f');
    line(ctx, [[start, y - r], [start, y + r]], '#a9c4c35f');
    line(ctx, Array.from({ length: 101 }, (_, n) => at(n / 100)), '#9af1d04f', 1.5, [4, 5]);
    line(ctx, Array.from({ length: 101 }, (_, n) => at(phase * n / 100)), MINT, 2.3);
    line(ctx, [[x, y], tip], LILAC, 1.8);
    line(ctx, [tip, at(phase)], GOLD, 1, [3, 4]);
    dot(ctx, ...tip, 3.4, GOLD);
    dot(ctx, ...at(phase), 3.4, GOLD);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'center';
    for (const tick of [0, 90, 180, 270, 360]) {
      ctx.fillText(tick + '°', at(tick / 360)[0], h - 5);
    }
    $('#wheel-angle').value = `${angle}°`;
    $('#wheel-phase').setAttribute('aria-valuetext', L(pair(`${angle} degrees`, `${angle} 度`)));
  }

  function setupWheel() {
    $('#wheel-phase').oninput = paintWheel;
    $('#wheel-reset').onclick = () => {
      $('#wheel-phase').value = 0;
      paintWheel();
    };
  }

  const mic = { state: 'off', message: null, generation: 0, stream: null, source: null, frame: 0 };

  function syncMic() {
    const on = mic.state === 'on';
    put('mic-toggle', on ? copy.micOn : mic.state === 'asking' ? copy.micCancel : copy.micOff);
    $('#mic-toggle').setAttribute('aria-pressed', String(on));
    $('#mic-display').hidden = !on;
    put('mic-status', mic.message);
    $('#mic-status').hidden = !mic.message;
  }

  function stopMic(message = copy.micStopped) {
    mic.generation++;
    cancelAnimationFrame(mic.frame);
    mic.source?.disconnect();
    mic.stream?.getTracks().forEach(track => track.stop());
    mic.source = null;
    mic.stream = null;
    mic.state = 'off';
    mic.message = message;
    syncMic();
  }

  function paintMic(analyser, values) {
    const view = stage($('#mic-plot'));
    if (!view) return;
    const { ctx, width: w, height: h } = view;
    const x = hz => 37 + (w - 60) * hz / 3000;
    const y = db => h - 24 - (h - 36) * (clamp(db, -90, -25) + 90) / 65;
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'center';
    ctx.font = '14px system-ui, sans-serif';
    for (let hz = 0; hz <= 3000; hz += 1000) {
      line(ctx, [[x(hz), 5], [x(hz), h - 20]], '#a9c4c333');
      ctx.fillText(hz, x(hz), h - 5);
    }
    ctx.textAlign = 'right';
    for (const db of [-90, -70, -50, -30]) {
      line(ctx, [[x(0), y(db)], [x(3000), y(db)]], '#a9c4c333');
      ctx.fillText(db, x(0) - 5, y(db) + 4);
    }
    analyser.getFloatFrequencyData(values);
    const binHz = audio.sampleRate / analyser.fftSize;
    const bins = Math.min(values.length, Math.floor(3000 / binHz) + 1);
    const points = Array.from({ length: bins }, (_, i) => [x(i * binHz), y(values[i])]);
    line(ctx, points, MINT, 2);
  }

  async function toggleMic() {
    if (mic.state !== 'off') { stopMic(); return; }
    if (!Audio || !navigator.mediaDevices?.getUserMedia) { stopMic(copy.micUnavailable); return; }
    stopTone();
    const generation = ++mic.generation;
    mic.state = 'asking';
    mic.message = copy.micRequest;
    syncMic();
    try {
      const request = navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: false }
      }).then(stream => {
        if (generation === mic.generation) mic.stream = stream;
        else stream.getTracks().forEach(track => track.stop());
        return stream;
      });
      const [stream] = await Promise.all([request, resumeAudio()]);
      if (generation !== mic.generation) return;
      mic.source = audio.createMediaStreamSource(stream);
      const analyser = audio.createAnalyser();
      analyser.fftSize = 4096;
      mic.source.connect(analyser);
      const values = new Float32Array(analyser.frequencyBinCount);
      mic.state = 'on';
      mic.message = copy.micLive;
      stream.getAudioTracks().forEach(track => track.addEventListener('ended', () => {
        if (mic.stream === stream) stopMic();
      }, { once: true }));
      syncMic();
      let lastFrame = -Infinity;
      function frame(now) {
        if (now - lastFrame >= (motion.matches ? 180 : 32)) {
          paintMic(analyser, values);
          lastFrame = now;
        }
        mic.frame = requestAnimationFrame(frame);
      }
      mic.frame = requestAnimationFrame(frame);
    } catch (error) {
      if (generation === mic.generation) stopMic(error.name === 'NotAllowedError' ? copy.micDenied : copy.micUnavailable);
    }
  }

  function syncPhoto() {
    const percent = $('#photo-split').value;
    $('.fq-photo-window').style.setProperty('--split', percent + '%');
    $('#photo-value').value = percent + '%';
  }

  function setupPhoto() {
    $('#photo-split').oninput = syncPhoto;
    $('#photo-reset').onclick = () => {
      $('#photo-split').value = 50;
      syncPhoto();
    };
  }

  const questionCount = index => pair(`Question ${index} of ${quiz.length}`, `第 ${index} 题，共 ${quiz.length} 题`);
  const scoreText = score => pair(`You got ${score} of ${quiz.length}.`, `你答对了 ${score} 题，共 ${quiz.length} 题。`);
  const quizState = { index: 0, score: 0, picked: null, questions: [], order: [] };

  function syncQuiz() {
    const { index, picked, score, questions, order } = quizState;
    const question = questions[index];
    const answered = picked != null;
    const correct = question?.answer === picked;
    put('quiz-count', question ? questionCount(index + 1) : null);
    put('quiz-question', question ? question.q : scoreText(score));
    $('#quiz-bar').style.width = `${(index + Number(answered)) / quiz.length * 100}%`;
    reveal('quiz-feedback', answered ? (correct ? copy.quizYes : copy.quizNo) : null);
    reveal('quiz-explain', answered ? question.explain : null);
    reveal('quiz-next', question ? (answered ? index === quiz.length - 1 ? copy.quizFinish : copy.quizNext : null) : copy.quizAgain);
    $$('.opt', $('#quiz-options')).forEach((button, i) => {
      const key = order[i];
      const right = answered && key === question.answer;
      const wrong = answered && !right && key === picked;
      button.firstElementChild.textContent = L(question.options[key]);
      button.lastElementChild.textContent = L(right ? copy.quizCorrectOption : wrong ? copy.quizPickedOption : null);
      button.lastElementChild.hidden = !right && !wrong;
      button.classList.toggle('right', right);
      button.classList.toggle('wrong', wrong);
      button.setAttribute('aria-disabled', String(answered));
      button.tabIndex = answered ? -1 : 0;
    });
  }

  function loadQuestion() {
    const question = quizState.questions[quizState.index];
    quizState.picked = null;
    quizState.order = question ? Lab.shuffle(question.options.map((_, key) => key)) : [];
    $('#quiz-options').replaceChildren(...quizState.order.map(key => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'opt';
      button.innerHTML = '<span></span><small></small>';
      button.onclick = () => {
        if (quizState.picked != null) return;
        quizState.picked = key;
        if (key === question.answer) quizState.score++;
        syncQuiz();
        $('#quiz-next').focus();
      };
      return button;
    }));
    syncQuiz();
  }

  function restartQuiz() {
    quizState.questions = Lab.shuffle(quiz);
    quizState.index = 0;
    quizState.score = 0;
    loadQuestion();
  }

  function setupQuiz() {
    restartQuiz();
    $('#quiz-next').onclick = () => {
      if (quizState.index === quiz.length) restartQuiz();
      else {
        quizState.index++;
        loadQuestion();
      }
      $('#quiz-question').focus();
    };
  }

  function registerReadAloud() {
    const staticCopy = $$('main [data-zh], main [data-zh-html], main [data-nav], .fq-skip')
      .filter(el => !el.closest('[data-noread]'))
      .map(el => {
        if (el.dataset.nav) return pair(el.dataset.nav, el.dataset.navZh);
        if (!el.dataset.zhHtml) return pair(el.dataset.en ?? el.textContent, el.dataset.zh);
        const markupText = html => {
          const parsed = new DOMParser().parseFromString(`<!doctype html><html><body>${html.replace(/<span>/g, ' <span>')}</body></html>`, 'text/html');
          parsed.querySelectorAll('rt').forEach(el => el.remove());
          return parsed.body.textContent.trim();
        };
        return pair(markupText(el.dataset.enHtml ?? el.innerHTML), markupText(el.dataset.zhHtml));
      });
    const panelCopy = Object.values(tones).flatMap(tone => [tone.title, tone.note]);
    function values(length, format) {
      return Array.from({ length }, (_, n) => format(n));
    }
    const readouts = [
      pair('Tallest bar.', '最高的柱。'),
      pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏'),
      ...['-1', '0', '0.00', '4.55', '9.09', '3.86', '5.23', '-90', '-70', '-50', '-30', '1000', '2000', '3000']
        .map(value => pair(value, value)),
      ...values(quiz.length, n => questionCount(n + 1)),
      ...values(quiz.length + 1, scoreText)
    ];
    Lab.readAll(() => rows([
      ...Object.values(copy), ...Object.values(shapeTitles), ...panelCopy, ...staticCopy, ...readouts
    ]));
    if (Lab.collectAll) Lab.registerPool(rows(quiz.flatMap(q => [q.q, ...q.options, q.explain])));
  }

  Lab.ready(() => {
    setupMixAndTones();
    setupDrawing();
    setupWheel();
    setupPhoto();
    setupQuiz();
    registerReadAloud();

    $('#mic-toggle').onclick = toggleMic;
    $('#mic-details').addEventListener('toggle', event => {
      if (!event.target.open && mic.state !== 'off') stopMic();
    });
    function suspendLabs() {
      stopTone();
      if (mic.state !== 'off') stopMic();
      if (drawState.running) { stopDrawing(); syncDrawing(); }
    }
    window.addEventListener('pagehide', suspendLabs);
    document.addEventListener('visibilitychange', () => { if (document.hidden) suspendLabs(); });

    Lab.onLang(() => {
      document.title = L(pair('Fourier: Drawing with Rotating Circles · Genius Classroom', '傅里叶：用转动的圆画图 · 天才课堂'));
      const breadcrumb = $('.lab-nav .crumb .t span');
      if (breadcrumb) breadcrumb.textContent = L(copy.breadcrumb);
      const footer = $('.lab-footer > p');
      if (footer) footer.textContent = L(copy.footer);
      syncMix();
      syncTone();
      syncDrawing();
      syncAudioButtons();
      syncMic();
      paintWheel();
      syncPhoto();
      syncQuiz();
      renderAudioStatus('mix');
      renderAudioStatus('tone');
    });

    const painters = new Map([[$('#wave-plot'), paintWave], [drawCanvas, paintDrawing], [$('#wheel-plot'), paintWheel]]);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(entries => entries.forEach(entry => painters.get(entry.target)()));
      painters.forEach((_, canvas) => observer.observe(canvas));
    } else {
      window.addEventListener('resize', () => painters.forEach(paint => paint()));
    }
    if ('IntersectionObserver' in window) {
      const visibility = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          if (drawState.demo && !drawState.running && !document.hidden) startDrawing(true);
        } else if (drawState.running) {
          stopDrawing();
          syncDrawing();
        }
      });
      visibility.observe(drawCanvas);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && drawState.demo && !drawState.running) {
          const bounds = drawCanvas.getBoundingClientRect();
          if (bounds.bottom > 0 && bounds.top < window.innerHeight) startDrawing(true);
        }
      });
    } else if (drawState.demo) {
      startDrawing(true);
    }
    motion.addEventListener('change', () => {
      if (motion.matches) {
        drawState.demo = false;
        if (!drawState.editing) {
          stopDrawing();
          drawState.phase = 1;
          syncDrawing();
        }
      }
    });
  });
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
