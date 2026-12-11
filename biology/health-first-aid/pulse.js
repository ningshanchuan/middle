(() => {
  'use strict';

  const { $, L } = Lab;
  const words = (en, zh) => ({en, zh});
  const stage = $('#pulseArt');
  const route = $('#pulseRoute');
  const routeLength = route.getTotalLength();
  const dot = $('#pulseDot');
  const press = $('#pulsePress');
  const ring = $('#pulseRing');
  const rate = $('#cprRate');
  const play = $('#cprPlay');
  const sound = $('#beatSound');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const total = 30;
  const dots = Array.from({length: total}, () => document.createElement('span'));
  $('#beatDots').append(...dots);
  sound.disabled = !AudioEngine;

  let mode = null;
  let autoPreview = true;
  let visible = false;
  let count = 0;
  let lastBeat = 0;
  let nextBeat = 0;
  let timer = 0;
  let frame = 0;
  let run = 0;
  let waiting = false;
  let audio = null;

  const messages = {
    pause: words('Pause demo', '暂停演示'),
    start: words('Start 30-beat set', '开始 30 拍练习'),
    stop: words('Stop practice', '停止练习'),
    waiting: words('Waiting for read-aloud.', '等待朗读结束。'),
    preview: words('Live rhythm demo', '节奏演示中'),
    practice: words('Practice set in progress', '正在进行节拍练习'),
    paused: words('Ready for a 30-beat set.', '可以开始 30 拍练习。'),
    complete: words('★ 30-beat set complete', '★ 完成 30 拍练习')
  };
  Lab.readAll(() => Object.values(messages).flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]));

  function text(element, entry) {
    const value = L(entry);
    if (element.textContent !== value) element.textContent = value;
  }

  function interval() {
    return 60000 / Number(rate.value);
  }

  function drawRate() {
    const n = Number(rate.value);
    const seconds = interval() / 1000;
    const period = seconds.toFixed(2);
    const symbol = Math.abs(seconds - Number(period)) < 1e-10 ? '=' : '≈';
    text($('#cprRateValue'), words(n + ' per min', '每分钟 ' + n + ' 次'));
    rate.setAttribute('aria-valuetext', L(words(n + ' compressions per minute', '每分钟 ' + n + ' 次按压')));
    text($('#livePeriod'), words('T = 60 ÷ ' + n + ' ' + symbol + ' ' + period + ' s', '间隔 = 60 ÷ ' + n + ' ' + symbol + ' ' + period + ' 秒'));
  }

  function drawState() {
    text(play, mode === 'preview' ? messages.pause : mode === 'practice' ? messages.stop : messages.start);
    const status = waiting ? messages.waiting : mode === 'preview' ? messages.preview : mode === 'practice'
      ? messages.practice : count === total ? messages.complete : messages.paused;
    text($('#beatStatus'), status);
    text($('#beatCount'), words(count + ' / ' + total + ' compressions', '按压 ' + count + '／' + total + ' 次'));
    dots.forEach((dot, index) => {
      dot.classList.toggle('done', index < count);
      dot.classList.toggle('beat', Boolean(mode) && index === count - 1);
    });
  }

  function drawFlow(progress) {
    const distance = 1 - (1 - progress) ** 2;
    const point = route.getPointAtLength(routeLength * distance);
    dot.setAttribute('cx', point.x);
    dot.setAttribute('cy', point.y);
    press.setAttribute('transform', 'translate(0 ' + 14 * Math.sin(Math.PI * progress) + ')');
    ring.setAttribute('r', 34 + 17 * distance);
    ring.setAttribute('opacity', .8 * (1 - distance) + .12);
  }

  function animate(now) {
    drawFlow(Math.min(1, Math.max(0, (now - lastBeat) / interval())));
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (mode && !waiting && visible && !reducedMotion.matches) frame = requestAnimationFrame(animate);
    else drawFlow(.44);
  }

  function unlockSound() {
    if (!AudioEngine || !sound.checked) return;
    try {
      audio ??= new AudioEngine();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch {
      sound.checked = false;
    }
  }

  function beep() {
    if (!sound.checked || audio?.state !== 'running') return;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    const now = audio.currentTime;
    oscillator.frequency.value = 600;
    volume.gain.setValueAtTime(.1, now);
    volume.gain.exponentialRampToValueAtTime(.001, now + .045);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + .05);
  }

  function stop() {
    ++run;
    clearTimeout(timer);
    waiting = false;
    mode = null;
    syncMotion();
    drawState();
  }

  function tick() {
    if (!mode) return;
    if (Lab.speaking()) {
      waiting = true;
      syncMotion();
      drawState();
      const currentRun = run;
      Lab.whenSpoken().then(() => {
        if (currentRun !== run) return;
        timer = setTimeout(() => {
          waiting = false;
          syncMotion();
          tick();
        }, 2500);
      });
      return;
    }
    count = count % total + 1;
    lastBeat = performance.now();
    beep();
    if (mode === 'practice' && count === total) {
      stop();
      return;
    }
    drawState();
    const step = interval();
    nextBeat = lastBeat - nextBeat > step / 2 ? lastBeat + step : nextBeat + step;
    timer = setTimeout(tick, Math.max(0, nextBeat - performance.now()));
  }

  function start(nextMode) {
    count = 0;
    mode = nextMode;
    nextBeat = performance.now();
    tick();
    syncMotion();
  }

  play.addEventListener('click', () => {
    autoPreview = false;
    unlockSound();
    if (mode) stop();
    else start('practice');
  });
  sound.addEventListener('change', unlockSound);
  rate.addEventListener('input', () => {
    drawRate();
    if (!mode || waiting) return;
    clearTimeout(timer);
    const step = interval();
    nextBeat = performance.now() + step;
    timer = setTimeout(tick, step);
  });

  function updatePreview() {
    if (!visible || document.hidden) {
      if (mode === 'preview' || document.hidden) stop();
      else syncMotion();
    } else if (!mode && autoPreview && !reducedMotion.matches) start('preview');
    else if (mode === 'preview' && reducedMotion.matches) stop();
    else syncMotion();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePreview();
  });
  observer.observe(stage);
  document.addEventListener('visibilitychange', updatePreview);
  reducedMotion.addEventListener('change', updatePreview);
  Lab.onLang(() => {
    drawRate();
    drawState();
  });
  drawRate();
  drawState();
})();

