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
  const guesses = (id, test) => {
    $$(`#${id} [data-pick]`).forEach(button => {
      button.onclick = () => test(button.dataset.pick === 'yes');
    });
  };

  const copy = {
    playSound: pair('▶ Play sound', '▶ 播放声音'),
    stopSound: pair('■ Stop sound', '■ 停止播放'),
    playNote: pair('▶ Play note', '▶ 播放这个音'),
    muted: pair('All amplitudes are zero. Raise a slider to hear a sound.', '各次谐波的振幅都是零。调高一个滑块就能听到声音。'),
    soundError: pair('Audio is unavailable in this browser. You can still compare the graphs.', '当前浏览器无法播放声音，仍可比较图像。'),
    mixYes: pair('★ You spotted it! The faster wave adds bumps between the big peaks.', '★ 猜对啦！较快的波在大波峰之间添了小波峰。'),
    mixNo: pair('★ Look at those bumps! The faster wave wiggles between the big peaks.', '★ 看看新冒出来的小波峰！较快的波在大波峰之间起伏。'),
    square: pair('Square waves use only odd harmonics. Compare the mint line with the dashed target.', '方波只用奇数次谐波。比较浅绿色曲线和虚线目标。'),
    saw: pair('The sawtooth has a bar at every included frequency. Each higher one is smaller.', '锯齿波的各次谐波连续排列。次数越高，柱子越矮。'),
    rippleYes: pair('★ Look closer. The ripple gets narrower, but still pokes above the target. That’s the Gibbs phenomenon.', '★ 放大看。波纹变窄了，却仍高过目标线。这叫吉布斯现象。'),
    rippleNo: pair('★ You saw the trick! The ripple narrows, but still pokes above the target. That’s the Gibbs phenomenon.', '★ 被你看出来了！波纹变窄，却仍高过目标线。这叫吉布斯现象。'),
    baseYes: pair('★ You called it! With the same single wave, all three models sound alike.', '★ 猜对啦！只剩下同一个波时，三个合成音听起来一样。'),
    baseNo: pair('★ Here’s the surprise. With just the same first bar, the three models sound alike.', '★ 有意思吧！只剩下相同的第一根柱时，三个合成音听起来一样。'),
    drawPlay: pair('▶ Trace a lap', '▶ 画一圈'),
    drawPause: pair('Ⅱ Pause trace', 'Ⅱ 暂停作画'),
    drawResume: pair('▶ Continue trace', '▶ 继续作画'),
    drawGuide: pair('★ The last arrow carried the pen all the way around.', '★ 最后一支箭头带着笔尖绕完了一圈。'),
    drawPrompt: pair('Make one continuous stroke. The dotted line joins its ends.', '一笔画出轮廓。虚线会把两端连起来。'),
    drawReady: pair('Your stroke is ready. Ask the circles to redraw it.', '线条画好了。试试让圆把它重新画出来。'),
    drawShort: pair('Try a longer stroke so the circles have a shape to follow.', '请把线画长一些，让圆有一个可沿着画的轮廓。'),
    drawYes: pair('★ Sharper points! The extra circles fill in small bends.', '★ 角变尖啦！后来加上的圆补出了细小的转折。'),
    drawNo: pair('★ Compare the corners now. The extra circles fill in small bends.', '★ 现在再看拐角。后来加上的圆补出了细小的转折。'),
    drawStart: pair('Ready at the start. Trace a lap or move the progress slider.', '已经回到起点。可以画一圈，也可以拖动进度滑块。'),
    drawOwn: pair('Your drawing', '你的图案'),
    wheelYes: pair('★ At the top! The dot’s changing height traces a sine wave.', '★ 到最高处啦！小点上下移动，画出一条正弦波。'),
    wheelNo: pair('★ The dot reaches the top first. Its changing height traces a sine wave.', '★ 小点先到最高处。它上下移动，画出一条正弦波。'),
    photoClear: pair('Clear crop', '清晰版局部'),
    photoSmall: pair('Strong compression', '强压缩版'),
    photoYes: pair('★ Look closely at the edge. Less data leaves visible blocks.', '★ 仔细看边缘。数据少了，能看出一块块的痕迹。'),
    photoNo: pair('★ You spotted it! The smaller file leaves blocks around the edge.', '★ 猜对啦！文件小了，边缘留下了一块块的痕迹。'),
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
    footer: pair('Math enrichment · Sound, waves, and early trigonometry', '数学课外拓展 · 声音、波与三角函数初步')
  };

  const tones = {
    flute: {
      title: pair('Flute-like tone', '模仿长笛的合成音'),
      note: pair('The first bar stands tall. The quieter higher waves give this model a smoother sound.', '第一根柱最高。较高频率的波比较弱，听起来更柔和。'),
      levels: [1, .18, .07, .04, .02, .01, 0, 0]
    },
    piano: {
      title: pair('Piano-like tone', '模仿钢琴的合成音'),
      note: pair('Several strong harmonics above the base make this model sound brighter.', '除了基频，还有好几个较强的谐波，让这个合成音听起来更明亮。'),
      levels: [1, .74, .48, .29, .18, .11, .08, .04]
    },
    voice: {
      title: pair('Vowel-like tone', '模仿元音的合成音'),
      note: pair('The fourth and fifth bars stand out. This model sounds a bit like “ah.”', '第 4 根和第 5 根柱格外显眼，听起来有点像“啊”。'),
      levels: [1, .31, .26, .91, .68, .24, .11, .05]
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
    quizItem(['What actually draws the outline in the circle studio?', '在转圆画板里，哪个点真正画出了轮廓？'],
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

  function paintCover() {
    const view = stage($('#cover-art'));
    if (!view) return;
    const { ctx, width: w, height: h } = view;
    const compact = matchMedia('(max-width: 900px)').matches;
    const x = compact ? w * .21 : w * .64;
    const y = compact ? h - 58 : h * .50;
    const r = compact ? 34 : Math.min(h * .26, w * .094);
    const glow = ctx.createRadialGradient(x + r * .8, y, 0, x + r * .8, y, w * .57);
    glow.addColorStop(0, '#24545a');
    glow.addColorStop(1, '#10252c00');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(compact ? 0 : x - r * 1.65, compact ? y - 54 : 0, w, compact ? 108 : h);
    ctx.clip();
    for (let j = -13; j < 22; j++) {
      const step = compact ? 17 : 25;
      line(ctx, [[x + j * step, 0], [x + j * step, h]], '#a8dec414');
      line(ctx, [[0, y + j * step], [w, y + j * step]], '#a8dec414');
    }
    for (const radius of [r * .47, r, r * 1.38]) circle(ctx, x, y, radius, '#9af1d044');
    const tip = [x + r * .76, y - r * .65];
    const small = [tip[0] + r * .19, tip[1] + r * .28];
    const join = x + r * 1.6;
    line(ctx, [[x, y], tip, small], MINT, 2);
    circle(ctx, tip[0], tip[1], r * .34, '#ffd199aa');
    line(ctx, [small, [join, small[1]]], GOLD, 1, [4, 4]);
    const offset = Math.asin(.37 / .72);
    const trace = (amplitude, phase, cycles) => Array.from({ length: 181 }, (_, i) => {
      const t = i / 180;
      return [join + t * (w - join), y - amplitude * r * Math.sin(phase + cycles * TAU * t)];
    });
    line(ctx, trace(.49, .5, 3.1), '#c6b7ff82', 1.2);
    line(ctx, trace(.31, 2.2, 4.2), '#ffd1996c', 1.2);
    line(ctx, trace(.72, offset, 1.4), MINT, 2.3);
    dot(ctx, x, y, 3, MINT);
    dot(ctx, small[0], small[1], 4, GOLD);
    ctx.restore();
  }

  let mixMode = 'manual';
  const manualLevels = [1, 0, 0, 0, 0, 0, 0, 0];
  let mixTried = false;
  let mixMessage = null;
  let rippleMessage = null;
  let toneId = 'flute';
  let toneTried = false;
  let baseMessage = null;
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
    if (voice) {
      const now = audio.currentTime;
      voice.master.gain.cancelScheduledValues(now);
      voice.master.gain.setTargetAtTime(0, now, .015);
      for (const oscillator of voice.oscillators) oscillator.stop(now + .09);
      voice = null;
    }
    syncAudioButtons();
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

  function setGains(levels) {
    if (!voice) return;
    const sum = levels.reduce((total, level) => total + Math.abs(level), 0);
    const scale = sum ? Math.min(.14 / Math.hypot(...levels), .25 / sum) : 0;
    voice.gains.forEach((gain, i) => gain.gain.setTargetAtTime((levels[i] || 0) * scale, audio.currentTime, .015));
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
      const master = audio.createGain();
      const gains = [];
      const oscillators = [];
      const now = audio.currentTime + .01;
      master.gain.value = 0;
      master.gain.setTargetAtTime(1, now, .028);
      master.connect(audio.destination);
      for (let i = 1; i <= (owner === 'mix' ? MAX_HARMONIC : 8); i++) {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.frequency.value = BASE_HZ * i;
        gain.gain.value = 0;
        oscillator.connect(gain).connect(master);
        oscillator.start(now);
        oscillators.push(oscillator);
        gains.push(gain);
      }
      oscillators[0].onended = () => master.disconnect();
      voice = { master, gains, oscillators };
      setGains(levels());
      audioTimer = setTimeout(stopTone, owner === 'mix' ? 8000 : 2200);
    } catch {
      if (generation !== audioGeneration) return;
      stopTone();
      setAudioStatus(owner, copy.soundError);
    }
  }

  function syncMix() {
    const manual = mixMode === 'manual';
    $('#mix-guess').hidden = !manual || mixTried;
    $('#manual-controls').hidden = !manual || !mixTried;
    $('#harmonics').hidden = !manual;
    $('#series-controls').hidden = manual;
    $('#ripple-guess').hidden = mixMode !== 'square' || Boolean(rippleMessage);
    $('#target-key').hidden = manual;
    $$('#mix-modes [data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mixMode)));
    put('series-rule', mixMode === 'square' ? rippleMessage || copy.square : copy.saw);
    reveal('mix-note', manual ? mixMessage : null);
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
    $('[data-tone="voice"]').hidden = !toneTried;
    $('#tone-guess').hidden = Boolean(baseMessage);
    $('#base-control').hidden = !baseMessage;
    reveal('tone-note', $('#base-only').checked ? baseMessage : toneTried ? tones[toneId].note : null);
    spectrum($('#tone-spectrum'), toneLevels());
    if (audioOwner === 'tone') setGains(toneLevels());
  }

  function setupMixAndTones() {
    harmonicNames.forEach(({ en, zh }, i) => {
      const host = i === 2 ? $('#quick-harmonic') : $('#harmonics');
      host.insertAdjacentHTML('beforeend', `
      <label class="fq-range"><span data-zh="${zh}">${en}</span><output id="amplitude-${i + 1}" for="harmonic-${i + 1}"></output>
      <input id="harmonic-${i + 1}" type="range" min="0" max="100" step="1"></label>`);
      $(`#harmonic-${i + 1}`).oninput = event => {
        manualLevels[i] = +event.target.value / 100;
        syncMix();
      };
    });
    Lab.translate($('#mixer'));
    guesses('mix-guess', yes => {
      mixTried = true;
      mixMessage = yes ? copy.mixYes : copy.mixNo;
      manualLevels[2] = .7;
      syncMix();
      focus('harmonic-3');
    });
    guesses('ripple-guess', yes => {
      rippleMessage = yes ? copy.rippleYes : copy.rippleNo;
      $('#series-count').value = 16;
      $('#wave-zoom').checked = true;
      syncMix();
      focus('series-count');
    });
    $$('#mix-modes [data-mode]').forEach(b => b.onclick = () => {
      mixMode = b.dataset.mode;
      if (mixMode === 'manual') mixTried = true;
      else {
        $('#series-count').value = 4;
        $('#wave-zoom').checked = false;
        rippleMessage = null;
      }
      syncMix();
      if (mixMode === 'square') $('[data-pick]', $('#ripple-guess')).focus();
      if (mixMode === 'saw') $('#series-count').focus();
    });
    $('#pure-tone').onclick = () => {
      stopTone();
      setAudioStatus('mix', null);
      mixMode = 'manual';
      mixTried = false;
      mixMessage = null;
      rippleMessage = null;
      manualLevels.fill(0);
      manualLevels[0] = 1;
      $('#mix-extra').open = false;
      syncMix();
      $('[data-pick]', $('#mix-guess')).focus();
    };
    $('#series-count').oninput = syncMix;
    $('#wave-zoom').onchange = paintWave;
    $('#mix-play').onclick = () => playTone('mix');
    $('#tone-play').onclick = () => playTone('tone');
    $('#mix-read').onclick = () => readSpectrum(mixLevels());
    $('#tone-read').onclick = () => readSpectrum(toneLevels());
    $$('#tone-modes [data-tone]').forEach(b => b.onclick = () => {
      toneId = b.dataset.tone;
      toneTried = true;
      syncTone();
    });
    guesses('tone-guess', yes => {
      baseMessage = yes ? copy.baseYes : copy.baseNo;
      toneTried = true;
      $('#base-only').checked = true;
      syncTone();
      focus('base-only');
    });
    $('#base-only').onchange = syncTone;
    $('#tone-reset').onclick = () => {
      stopTone();
      setAudioStatus('tone', null);
      toneId = 'flute';
      toneTried = false;
      baseMessage = null;
      $('#base-only').checked = false;
      $('#tone-extra').open = false;
      syncTone();
    };
  }

  const frequencyText = hz => pair(`${hz} hertz.`, `${hz} 赫兹。`);
  const amplitudeText = value => pair(`Relative amplitude ${value}.`, `相对振幅 ${value}。`);
  const circleText = count => pair(`${count} rotating ${count === 1 ? 'circle' : 'circles'}.`, `${count} 个转动的圆。`);
  const progressText = percent => pair(`The pen has traced ${percent} percent of one lap.`, `笔尖已画完一圈的百分之 ${percent}。`);

  function speakParts(parts) {
    stopTone();
    const lang = Lab.lang;
    let i = 0;
    function next(ok = true) {
      if (ok && i < parts.length) Lab.speak(parts[i++][lang], { lang, onend: next });
    }
    next();
  }

  function readSpectrum(levels) {
    const peak = Math.max(...levels.map(Math.abs));
    if (!peak) speakParts([copy.muted]);
    else speakParts([
      pair('Tallest bar.', '最高的柱。'),
      frequencyText(BASE_HZ * (levels.findIndex(level => Math.abs(level) === peak) + 1)),
      amplitudeText(peak.toFixed(2))
    ]);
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
    shape: 'heart', count: 5, phase: 1, running: false, editing: false,
    samples: [], origin: [0, 0], terms: [], trace: [], draft: [],
    frame: 0, pointer: null, note: null, cornerTried: false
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
    const spacing = w > 460 ? 24 : 19;
    const scale = Math.min(w, h) * .365;
    const centerX = w / 2, centerY = h / 2;
    for (let x = centerX % spacing; x < w; x += spacing) {
      for (let y = centerY % spacing; y < h; y += spacing) dot(ctx, x, y, .8, '#a9c4c333');
    }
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
    line(ctx, [...drawState.samples, drawState.samples[0]].map(at), GOLD, 1.25, [4, 5]);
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
    line(ctx, [...past, pen].map(at), MINT, 2.65);
    dot(ctx, ...at(pen), 7, '#ffd19938');
    dot(ctx, ...at(pen), 3.5, GOLD);
  }

  function paintPhase() {
    const percent = Math.round(drawState.phase * 100);
    $('#draw-phase').value = percent;
    $('#phase-value').value = `${percent}%`;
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
    $('#circle-extra').hidden = editing;
    $('#draw-guess').hidden = shape !== 'star' || drawState.cornerTried;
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
    drawState.pointer = null;
    drawState.shape = shape;
    drawState.editing = shape === 'custom';
    drawState.phase = 1;
    drawState.count = shape === 'star' ? 3 : 5;
    drawState.cornerTried = false;
    drawState.note = drawState.editing ? drawState.draft.length >= 4 ? copy.drawReady : copy.drawPrompt : null;
    if (!drawState.editing) prepareTrace(presets[shape]);
    syncDrawing();
    if (drawState.editing) drawCanvas.focus();
  }

  function playDrawing() {
    if (drawState.running) {
      stopDrawing();
      syncDrawing();
      return;
    }
    if (motion.matches) {
      drawState.phase = 1;
      drawState.note = copy.drawGuide;
      $('#draw-extra').open = true;
      syncDrawing();
      return;
    }
    if (drawState.phase >= 1) drawState.phase = 0;
    drawState.running = true;
    const start = performance.now() - drawState.phase * 6500;
    function frame(now) {
      drawState.phase = clamp((now - start) / 6500, 0, 1);
      if (drawState.phase === 1) {
        stopDrawing();
        drawState.note = copy.drawGuide;
        syncDrawing();
        return;
      }
      paintPhase();
      drawState.frame = requestAnimationFrame(frame);
    }
    syncDrawing();
    drawState.frame = requestAnimationFrame(frame);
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
    prepareTrace(presets.heart);
    $$('#shape-modes [data-shape]').forEach(b => b.onclick = () => chooseShape(b.dataset.shape));
    guesses('draw-guess', yes => {
      stopDrawing();
      drawState.count = 24;
      drawState.phase = 1;
      drawState.note = yes ? copy.drawYes : copy.drawNo;
      drawState.cornerTried = true;
      rebuildTrace();
      syncDrawing();
      focus('circle-count');
    });
    $('#draw-play').onclick = playDrawing;
    $('#draw-reset').onclick = () => {
      stopDrawing();
      drawState.phase = 0;
      drawState.note = copy.drawStart;
      syncDrawing();
    };
    $('#circle-count').oninput = e => { drawState.count = +e.target.value; rebuildTrace(); syncDrawing(); };
    $('#draw-phase').oninput = e => { stopDrawing(); drawState.phase = +e.target.value / 100; syncDrawing(); };
    $('#draw-read').onclick = () => {
      const { count, phase } = drawState;
      speakParts([shapeTitles[drawState.shape], circleText(count), progressText(Math.round(phase * 100))]);
    };
    $('#use-drawing').onclick = () => {
      const bounds = drawCanvas.getBoundingClientRect();
      prepareTrace(drawState.draft.map(([x, y]) => [x * bounds.width, y * bounds.height]));
      drawState.editing = false;
      drawState.phase = 0;
      drawState.note = copy.drawStart;
      syncDrawing();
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
    const x = Math.min(53, w * .19), y = h / 2, r = Math.min(x - 7, y - 10);
    const start = 2 * x + 12, end = w - 7;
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
    $('#wheel-angle').value = `${angle}°`;
    $('#wheel-phase').setAttribute('aria-valuetext', L(pair(`${angle} degrees`, `${angle} 度`)));
  }

  let wheelMessage = null;
  function syncWheel() {
    $('#wheel-guess').hidden = Boolean(wheelMessage);
    $('#wheel-controls').hidden = !wheelMessage;
    reveal('wheel-note', wheelMessage);
    paintWheel();
  }

  function setupWheel() {
    $('#wheel-phase').oninput = paintWheel;
    guesses('wheel-guess', yes => {
      wheelMessage = yes ? copy.wheelYes : copy.wheelNo;
      $('#wheel-phase').value = 90;
      syncWheel();
      focus('wheel-phase');
    });
    $('#wheel-reset').onclick = () => {
      wheelMessage = null;
      $('#wheel-phase').value = 0;
      syncWheel();
      $('[data-pick]', $('#wheel-guess')).focus();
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

  const photoSizes = [pair('4.93 kB', '4.93 千字节'), pair('1.03 kB', '1.03 千字节')];
  let photoMessage = null;

  function syncPhoto() {
    const compressed = $('#photo-small').checked;
    $('#photo-clear').hidden = compressed;
    $('#photo-compressed').hidden = !compressed;
    $('#photo-control').hidden = !photoMessage;
    $('#photo-reset').hidden = !photoMessage;
    $('#photo-guess').hidden = Boolean(photoMessage);
    put('photo-view', compressed ? copy.photoSmall : copy.photoClear);
    put('photo-size', photoSizes[Number(compressed)]);
    reveal('photo-note', photoMessage);
  }

  function setupPhoto() {
    guesses('photo-guess', yes => {
      photoMessage = yes ? copy.photoYes : copy.photoNo;
      $('#photo-small').checked = true;
      syncPhoto();
      focus('photo-small');
    });
    $('#photo-small').onchange = syncPhoto;
    $('#photo-reset').onclick = () => {
      photoMessage = null;
      $('#photo-small').checked = false;
      syncPhoto();
      $('[data-pick]', $('#photo-guess')).focus();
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
    const staticCopy = $$('main [data-zh], main [data-zh-html], .fq-cover [data-zh], .fq-cover [data-zh-html], main [data-nav], .fq-skip').map(el => {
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
    const credits = [
      pair('Photo (cropped and recompressed in the demo) · Brian0918 · CC BY-SA 3.0 · Wikimedia Commons', '照片（演示图经裁切和压缩） · Brian0918 · CC BY-SA 3.0 · 维基共享资源'),
      pair('Diagram · Jim.belk · Public domain · Wikimedia Commons', '图示 · Jim.belk · 公有领域 · 维基共享资源')
    ];
    function values(length, format) {
      return Array.from({ length }, (_, n) => format(n));
    }
    const readouts = [
      ...photoSizes, pair('Tallest bar.', '最高的柱。'),
      pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏'),
      ...values(MAX_HARMONIC, n => frequencyText(BASE_HZ * (n + 1))),
      ...values(133, n => amplitudeText((n / 100).toFixed(2))),
      ...values(32, n => circleText(n + 1)),
      ...values(101, progressText),
      ...values(101, n => pair(`${n}%`, `${n}%`)),
      ...values(361, n => pair(`${n}°`, `${n}°`)),
      ...values(32, n => pair(String(n + 1), String(n + 1))),
      ...['-1', '0', '0.00', '4.55', '9.09', '3.86', '5.23', '-90', '-70', '-50', '-30', '1000', '2000', '3000']
        .map(value => pair(value, value)),
      ...values(quiz.length, n => questionCount(n + 1)),
      ...values(quiz.length + 1, scoreText)
    ];
    Lab.readAll(() => rows([
      ...Object.values(copy), ...Object.values(shapeTitles), ...panelCopy, ...credits, ...staticCopy, ...readouts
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
      document.title = L(pair('Fourier: Draw Sound with Circles · Genius Classroom', '傅里叶：用圆画出声音 · 天才课堂'));
      const breadcrumb = $('.lab-nav .crumb .t span');
      if (breadcrumb) breadcrumb.textContent = L(copy.breadcrumb);
      const footer = $('.lab-footer > p');
      if (footer) footer.textContent = L(copy.footer);
      syncMix();
      syncTone();
      syncDrawing();
      syncAudioButtons();
      syncMic();
      syncWheel();
      syncPhoto();
      syncQuiz();
      renderAudioStatus('mix');
      renderAudioStatus('tone');
    });

    paintCover();
    const painters = new Map([[$('#cover-art'), paintCover], [$('#wave-plot'), paintWave], [drawCanvas, paintDrawing], [$('#wheel-plot'), paintWheel]]);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(entries => entries.forEach(entry => painters.get(entry.target)()));
      painters.forEach((_, canvas) => observer.observe(canvas));
    } else {
      window.addEventListener('resize', () => painters.forEach(paint => paint()));
    }
    $('#wheel-lab').addEventListener('toggle', paintWheel);
    motion.addEventListener('change', () => {
      if (motion.matches && drawState.running) {
        stopDrawing();
        syncDrawing();
      }
    });
  });
})();
