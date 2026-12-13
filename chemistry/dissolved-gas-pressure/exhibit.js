(() => {
  'use strict';

  const main = document.querySelector('main');
  const byId = name => document.getElementById(`fizz-${name}`);
  const photo = document.querySelector('[data-alt-zh]');
  const photoAltEn = photo.alt;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const total = 60;
  const lastStep = 24;
  const bottle = { open: true, temperature: 20, pressure: 4, dissolved: 44, gas: 16, running: !reduced.matches };
  let saved = null;
  let sample = 'smooth';
  let step = reduced.matches ? 1 : 0;
  let playing = false;
  let timelineFrame = 0;
  let playbackStart;
  let voiceError = false;
  let clock = 0;
  let sinceTransfer = 0;
  let lastFrame = 0;
  let frame = 0;
  let onScreen = true;
  const displayedText = new WeakMap();

  const texts = {
    open: { en: 'Lift the cap', zh: '打开瓶盖' },
    close: { en: 'Put the cap back', zh: '盖回瓶盖' },
    unsealed: { en: 'Cap open', zh: '瓶盖已打开' },
    sealed: { en: 'Bottle sealed', zh: '瓶盖已密封' },
    pause: { en: 'Pause bottle', zh: '暂停观察' },
    resume: { en: 'Resume bottle', zh: '继续观察' },
    openHint: { en: 'Put the cap back while bubbles are rising. Watch how the count inside responds.', zh: '趁气泡还在上浮，盖回瓶盖。看看瓶内的粒子总数怎么变。' },
    sealedHint: { en: 'The seal traps the CO₂ still inside. Use the sliders below to move it between liquid and gas.', zh: '瓶盖留住了瓶内的二氧化碳。试着拖动下方的滑块，观察粒子在液体和气体之间移动。' },
    emptyHint: { en: 'All 60 tracked particles reached the room. Replay to follow a fresh bottle.', zh: '追踪的 60 个粒子全到了瓶外。重看开盖，再观察一遍。' },
    comparisonOpen: { en: 'With the cap open, the model settles at zero. An open drink retains a trace in real life.', zh: '开盖后，模型里的溶解量最终为零。真实的汽水还会留有微量二氧化碳。' },
    startComparison: { en: 'Save a sealed setting to put two results side by side.', zh: '保存一次密封状态的设置，就能并排比较两次结果。' },
    repeatComparison: { en: 'Setting saved. Try moving just one slider.', zh: '已保存当前设置。试着只拖动一个滑块。' },
    pressureOnly: { en: 'Only pressure changed. Compare the settled amounts.', zh: '只有分压变了。看看稳定后的溶解量。' },
    temperatureOnly: { en: 'Only temperature changed. Compare the settled amounts.', zh: '只有温度变了。看看稳定后的溶解量。' },
    twoChanges: { en: 'Both sliders changed. Match one to the saved setting to isolate the other.', zh: '两个条件都变了。把其中一个调回保存时的设置，就能单独看另一个的影响。' },
    comparisonEmpty: { en: 'Start with a fresh bottle to test how much CO₂ can stay dissolved.', zh: '换一瓶密封汽水，就能比较不同条件下的溶解量。' },
    inventoryChange: { en: 'The amount of CO₂ inside changed. Use a fresh bottle for a matched comparison.', zh: '瓶内的二氧化碳总数变了。换一瓶汽水，就能在总数相同的条件下比较。' },
    play: { en: 'Play timeline', zh: '播放起泡过程' },
    stop: { en: 'Pause timeline', zh: '暂停起泡过程' },
    openPressure: { en: 'Near zero in room air', zh: '瓶外空气中的二氧化碳分压接近零' },
    relativePressure: { en: 'times the reference pressure', zh: '倍参照分压' },
    amountSpeech: { en: 'Model particles still dissolved', zh: '仍溶解在汽水中的模型粒子数' },
    rateSpeech: { en: 'Model particles that left the liquid this step', zh: '这一步离开液体的模型粒子数' },
    voiceUnavailable: { en: 'The browser could not read this value aloud. The value is shown above.', zh: '浏览器未能朗读数值。可以在上方查看当前数值。' }
  };

  const tell = (element, key) => {
    const next = Lab.L(texts[key]);
    if (displayedText.get(element) === next) return;
    element.textContent = next;
    displayedText.set(element, next);
  };
  const inside = () => bottle.dissolved + bottle.gas;

  const capacity = () => Math.round(bottle.pressure * (14 - (bottle.temperature - 5) * .2));
  // A nonempty sealed model reserves at least one particle in the gas at its positive pressure.
  const available = () => Math.max(0, inside() - 1);
  const target = () => bottle.open ? 0 : Math.min(capacity(), available());

  function settleInstantly() {
    const inventory = inside();
    bottle.dissolved = target();
    bottle.gas = inventory - bottle.dissolved;
  }

  function moveParticles() {
    if (bottle.open) {
      const escaping = Math.min(bottle.gas, Math.ceil(bottle.gas * .5));
      const rising = Math.ceil(bottle.dissolved * (.03 + (bottle.temperature - 5) * .0015));
      bottle.gas += rising - escaping;
      bottle.dissolved -= rising;
    } else {
      const difference = target() - bottle.dissolved;
      const moving = Math.sign(difference) * Math.ceil(Math.abs(difference) * .19);
      bottle.dissolved += moving;
      bottle.gas -= moving;
    }
    updateBottle();
  }

  function settingsLabel(temperature, pressure) {
    return `${temperature} °C · ${pressure}`;
  }

  function compareMessage() {
    if (bottle.open) return 'comparisonOpen';
    if (!inside()) return 'comparisonEmpty';
    if (!saved) return 'startComparison';
    if (inside() !== saved.inside) return 'inventoryChange';
    const changedTemperature = bottle.temperature !== saved.temperature;
    const changedPressure = bottle.pressure !== saved.pressure;
    if (changedTemperature && changedPressure) return 'twoChanges';
    if (changedTemperature) return 'temperatureOnly';
    if (changedPressure) return 'pressureOnly';
    return 'repeatComparison';
  }

  function updateComparison() {
    const pressure = bottle.open ? '≈ 0' : inside() ? `${bottle.pressure}×` : '0';
    byId('current-settings').textContent = settingsLabel(bottle.temperature, pressure);
    byId('current-count').textContent = target();
    byId('current-fill').style.width = `${target() / total * 100}%`;
    byId('saved-row').hidden = !saved;
    byId('pin').disabled = bottle.open || !inside();
    byId('limit').hidden = bottle.open || !inside() || capacity() <= available();
    if (saved) {
      byId('saved-settings').textContent = settingsLabel(saved.temperature, `${saved.pressure}×`);
      byId('saved-count').textContent = saved.dissolved;
      byId('saved-fill').style.width = `${saved.dissolved / total * 100}%`;
    }
    tell(byId('compare-note'), compareMessage());
  }

  function updateBottle() {
    const pressure = byId('pressure');
    pressure.disabled = bottle.open || !inside();
    pressure.value = bottle.pressure;
    const relativePressure = `${bottle.pressure} ${Lab.L(texts.relativePressure)}`;
    pressure.setAttribute('aria-valuetext', bottle.open ? Lab.L(texts.openPressure) : inside() ? relativePressure : '0');
    byId('temp-value').textContent = `${bottle.temperature} °C`;
    byId('temp').setAttribute('aria-valuetext', `${bottle.temperature} °C`);
    byId('pressure-value').textContent = bottle.open ? '≈ 0' : inside() ? `${bottle.pressure}×` : '0';
    byId('pressure-value').setAttribute('aria-label', bottle.open ? Lab.L(texts.openPressure) : byId('pressure-value').textContent);
    byId('liquid').textContent = bottle.dissolved;
    byId('gas').textContent = bottle.gas;
    byId('room').textContent = total - inside();
    byId('inside').textContent = inside();
    byId('share').textContent = `${Math.round(bottle.dissolved / total * 100)}%`;
    tell(byId('seal'), bottle.open ? 'close' : 'open');
    tell(byId('seal-status'), bottle.open ? 'unsealed' : 'sealed');
    tell(byId('motion'), bottle.running ? 'pause' : 'resume');
    tell(byId('hint'), !inside() ? 'emptyHint' : bottle.open ? 'openHint' : 'sealedHint');
    byId('advance').hidden = bottle.running;
    byId('advance').disabled = bottle.open ? !inside() : bottle.dissolved === target();
    updateComparison();
  }

  function drawBottle(dt = 0) {
    FizzArt.bottle(byId('bottle-art'), bottle, bottle.dissolved - target(), reduced.matches ? 0 : clock, dt);
    FizzArt.particles(byId('particle-art'), bottle, reduced.matches ? 0 : clock, reduced.matches ? 1 : dt);
  }

  function animate(now) {
    frame = 0;
    if (!bottle.running || !onScreen || document.hidden) return;
    const delta = lastFrame ? Math.min(.05, (now - lastFrame) / 1000) : .016;
    lastFrame = now;
    clock += delta;
    sinceTransfer += delta;
    if (sinceTransfer > (bottle.open ? .42 : .17)) {
      sinceTransfer = 0;
      if (bottle.open ? inside() : bottle.dissolved !== target()) moveParticles();
    }
    drawBottle(reduced.matches ? 1 : delta);
    frame = requestAnimationFrame(animate);
  }

  function reconcileAnimation() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    if (bottle.running && onScreen && !document.hidden) frame = requestAnimationFrame(animate);
  }

  function changeSetting(immediate = true) {
    if (immediate && !bottle.running && !bottle.open) settleInstantly();
    updateBottle();
    drawBottle(bottle.running ? .016 : 1);
  }

  byId('seal').onclick = () => {
    bottle.open = !bottle.open;
    if (!bottle.open) bottle.pressure = 1;
    sinceTransfer = 0;
    changeSetting(false);
  };

  function freshBottle(open, temperature, pressure) {
    Object.assign(bottle, { open: false, temperature, pressure, dissolved: total, gas: 0 });
    settleInstantly();
    bottle.open = open;
    byId('temp').value = bottle.temperature;
    sinceTransfer = 0;
    clock = 0;
    updateBottle();
    drawBottle(open && bottle.running && !reduced.matches ? 0 : 1);
    reconcileAnimation();
  }

  byId('replay').onclick = () => {
    FizzArt.primeLid();
    bottle.running = !reduced.matches;
    freshBottle(true, bottle.temperature, 4);
  };
  byId('reset').onclick = () => {
    // Leave room to explore either slider from the initial setting.
    saved = null;
    freshBottle(false, 20, 3);
    saveSetting();
  };
  byId('motion').onclick = () => {
    bottle.running = !bottle.running;
    updateBottle();
    reconcileAnimation();
  };
  byId('advance').onclick = () => {
    moveParticles();
    drawBottle(1);
  };
  byId('temp').oninput = event => {
    bottle.temperature = Number(event.target.value);
    changeSetting();
  };
  byId('pressure').oninput = event => {
    bottle.pressure = Number(event.target.value);
    changeSetting();
  };
  function saveSetting() {
    saved = { temperature: bottle.temperature, pressure: bottle.pressure, inside: inside(), dissolved: target() };
    updateComparison();
  }

  byId('pin').onclick = saveSetting;

  function timeline(retainedPerStep) {
    const initial = 44;
    const amounts = Array.from({ length: lastStep + 1 }, (_, i) => Math.round(initial * retainedPerStep ** i));
    return amounts.map((amount, i) => ({ amount, rate: i ? amounts[i - 1] - amount : 0 }));
  }

  const traces = { smooth: timeline(.82), rough: timeline(.58) };

  function drawTimeline(time = 0) {
    FizzArt.timeline(byId('chart-art'), traces, step, sample);
    FizzArt.glasses(byId('glass-art'), traces, step, time);
  }

  function updateTimeline(time = 0) {
    byId('step').value = step;
    byId('step-value').textContent = `${step} / ${lastStep}`;
    byId('time-amount').textContent = traces[sample][step].amount;
    byId('time-rate').textContent = traces[sample][step].rate;
    tell(byId('play'), playing ? 'stop' : 'play');
    drawTimeline(time);
  }

  function stopTimeline() {
    cancelAnimationFrame(timelineFrame);
    playing = false;
  }

  function animateTimeline(now) {
    const elapsed = now - playbackStart;
    const next = Math.min(lastStep, Math.floor(elapsed / 440));
    const phase = reduced.matches ? 0 : elapsed / 1000;
    if (next !== step) {
      step = next;
      if (step === lastStep) stopTimeline();
      updateTimeline(phase);
    } else if (!reduced.matches) {
      FizzArt.glasses(byId('glass-art'), traces, step, phase);
    }
    if (playing) timelineFrame = requestAnimationFrame(animateTimeline);
  }

  function playTimeline() {
    if (step === lastStep) step = 0;
    playing = true;
    playbackStart = performance.now() - step * 440;
    timelineFrame = requestAnimationFrame(animateTimeline);
  }

  const timelineEntrance = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    timelineEntrance.disconnect();
    if (reduced.matches) return;
    step = 0;
    playTimeline();
    updateTimeline();
  }, { threshold: .45 });
  timelineEntrance.observe(document.querySelector('.fizz-glass-stage'));

  byId('play').onclick = () => {
    timelineEntrance.disconnect();
    if (playing) stopTimeline();
    else playTimeline();
    updateTimeline();
  };
  byId('start').onclick = () => {
    timelineEntrance.disconnect();
    stopTimeline();
    step = 0;
    updateTimeline();
  };
  byId('step').oninput = event => {
    timelineEntrance.disconnect();
    stopTimeline();
    step = Number(event.target.value);
    updateTimeline();
  };
  document.querySelectorAll('input[name="fizz-trace"]').forEach(input => {
    input.onchange = () => {
      timelineEntrance.disconnect();
      stopTimeline();
      sample = input.value;
      updateTimeline();
    };
  });

  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && playing) {
      stopTimeline();
      updateTimeline();
    }
  }).observe(document.querySelector('.fizz-timecard'));

  function updateVoiceStatus() {
    const status = byId('voice-status');
    if (voiceError) tell(status, 'voiceUnavailable');
    else {
      status.textContent = '';
      displayedText.delete(status);
    }
  }

  function speakValue(key, field) {
    timelineEntrance.disconnect();
    stopTimeline();
    updateTimeline();
    voiceError = !window.speechSynthesis || !window.SpeechSynthesisUtterance;
    updateVoiceStatus();
    if (voiceError) return;
    Lab.stopSpeech();
    const value = traces[sample][step][field];
    const message = Lab.lang === 'zh' ? `第 ${step} 步，${texts[key].zh}为 ${value}。` : `Step ${step}. ${Lab.L(texts[key])}: ${value}.`;
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en-US';
    const voice = Lab.voiceFor(Lab.lang);
    if (voice) utterance.voice = voice;
    utterance.rate = Lab.speakRate();
    utterance.onerror = event => {
      if (['canceled', 'interrupted'].includes(event.error)) return;
      voiceError = true;
      updateVoiceStatus();
    };
    speechSynthesis.speak(utterance);
  }

  byId('hear-amount').onclick = () => speakValue('amountSpeech', 'amount');
  byId('hear-rate').onclick = () => speakValue('rateSpeech', 'rate');

  function updateMagnification() {
    const zoom = byId('photo-zoom').value;
    photo.style.setProperty('--fizz-zoom', zoom);
    byId('photo-value').textContent = `${zoom}×`;
    byId('photo-zoom').setAttribute('aria-valuetext', `${zoom}×`);
  }
  byId('photo-zoom').oninput = updateMagnification;

  const observer = new ResizeObserver(() => {
    drawBottle(bottle.running ? 0 : 1);
    drawTimeline();
  });
  [byId('bottle-art'), byId('particle-art'), byId('chart-art'), byId('glass-art')].forEach(canvas => observer.observe(canvas));
  const updatePlotTheme = () => FizzArt.timeline(byId('chart-art'), traces, step, sample);
  window.addEventListener('labtheme', updatePlotTheme);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updatePlotTheme);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    reconcileAnimation();
  }, { rootMargin: '45px' }).observe(document.querySelector('.fizz-workbench'));
  document.addEventListener('visibilitychange', () => {
    reconcileAnimation();
    if (document.hidden && playing) {
      stopTimeline();
      updateTimeline();
    }
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      bottle.running = false;
      stopTimeline();
      updateTimeline();
    }
    updateBottle();
    drawBottle(1);
    reconcileAnimation();
  });

  // Include labels, buttons and closed details that the shared block crawler may not see.
  const staticTexts = [...main.querySelectorAll('[data-zh], [data-zh-html]')].map(element => {
    const translation = document.createElement('template');
    translation.innerHTML = element.dataset.zhHtml || '';
    return { en: element.textContent.trim(), zh: element.dataset.zh || translation.content.textContent.trim() };
  });
  const sectionLabels = [...main.querySelectorAll('[data-nav]')].map(element => ({
    en: element.dataset.nav, zh: element.dataset.navZh
  }));
  const footerText = {
    en: 'Textbook unit: PEP Grade 9 Chemistry · Unit 9 Solutions',
    zh: '对应教材：人教版化学九年级下册·第九单元 溶液'
  };
  const voiceLabel = { en: 'Read-aloud voice', zh: '朗读声音' };
  const registration = () => [...staticTexts, ...sectionLabels, footerText, voiceLabel, Lab.UI.theme, ...Object.values(texts)]
    .map(pair => [Lab.L(pair), Lab.lang]);
  Lab.readAll(registration);

  Lab.ready(() => {
    // The catalog can mark this lesson as upcoming while its direct route is available.
    const upcomingTopic = Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = document.querySelector('.lab-nav .crumb');
    if (upcomingTopic && crumb && !crumb.querySelector('.t')) {
      const item = document.createElement('span');
      item.className = 't';
      item.setAttribute('aria-current', 'page');
      const title = document.createElement('span');
      title.dataset.zh = upcomingTopic.zh;
      title.textContent = upcomingTopic.en;
      item.append('/ ', title);
      crumb.append(item);
    }
    const textbook = document.querySelector('.lab-footer > p');
    if (textbook && !Lab.topic) {
      textbook.dataset.zh = footerText.zh;
      textbook.textContent = footerText.en;
    }
    Lab.readAll(() => [...document.querySelectorAll('.lab-nav .home span, .lab-nav .crumb span, .lab-footer .pn a small, .lab-footer .pn a b')]
      .filter(element => !element.querySelector('[data-zh]'))
      .map(element => [element.dataset[Lab.lang] || element.textContent.trim(), Lab.lang]));
  });
  Lab.onLang(() => {
    const title = Lab.lang === 'zh' ? '汽水开盖后，二氧化碳去了哪里？' : 'Where does the CO₂ go when you open a soda bottle?';
    document.title = `${title} · ${Lab.L(Lab.UI.home)}`;
    for (const [selector, text] of [['.lab-voice', voiceLabel], ['.lab-theme', Lab.UI.theme]]) {
      const control = document.querySelector(selector);
      control.title = Lab.L(text);
      control.setAttribute('aria-label', control.title);
    }
    document.querySelectorAll('.lab-lang button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    photo.alt = Lab.lang === 'zh' ? photo.dataset.altZh : photoAltEn;
    updateBottle();
    updateTimeline();
    updateVoiceStatus();
    updateMagnification();
  });
  drawBottle(reduced.matches ? 1 : 0);
  reconcileAnimation();
})();
