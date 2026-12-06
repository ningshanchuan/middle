(() => {
  const $ = Lab.$, $$ = Lab.$$, L = Lab.L;
  const { designs, diagram, icon } = PaperFolds;
  const pair = (en, zh) => ({ en, zh });
  const text = (selector, value) => { $(selector).textContent = L(value); };
  const local = (en, zh) => L(pair(en, zh));
  const rowsFor = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  function addOption(select, value, label) {
    const option = document.createElement('option');
    option.value = String(value);
    option.textContent = L(label);
    select.append(option);
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const T = {
    curriculum: pair('Physics enrichment', '物理课外拓展'),
    readVoice: pair('Read-aloud voice', '朗读声音'),
    nasaLift: pair('How wings create lift · NASA', '机翼怎样产生升力 · NASA'),
    firstHead: pair('Take the first flight', '第一趟试飞'),
    first: pair('Glide or dive? Tap your guess to launch.', '滑翔还是下扎？点一个猜想，马上试飞。'),
    secondHead: pair('Aim it higher', '抬高机头再试'),
    second: pair('Will a steep throw fly farther or fall short? Tap to test.', '斜着往高处抛，会飞得更远还是更近？点一下验证。'),
    freeHead: pair('Find the landing zone', '瞄准着陆区'),
    trails: pair('Solid orange shows this flight. Dashed blue shows the previous one.', '橙色实线是这次的轨迹，蓝色虚线是上一次的轨迹。'),
    ready: pair('Ready for launch', '等待起飞'),
    airborne: pair('In flight', '飞行中'),
    landed: pair('Replay', '飞行回放'),
    launch: pair('Launch', '起飞'),
    again: pair('Launch again', '再飞一次'),
    side: pair('Side view', '侧视图'),
    space: pair('3D view', '立体视图'),
    glide: pair('Smooth glide. The plane loses height slowly as it moves forward.', '平稳滑翔。飞机向前飞，同时慢慢降低高度。'),
    dive: pair('The nose dipped fast. Try a lighter nose or bend both rear edges slightly up.', '机头很快扎了下去。试试减轻机头，或把两侧后缘稍稍上弯。'),
    stall: pair('The wings met the air too steeply and lost lift. That’s a stall.', '机翼迎着气流的角度太大，升力减小了。这叫失速。'),
    onTarget: pair('★ Landed in the 7–8 m zone!', '★ 落在 7–8 米目标区内！'),
    glideMatch: pair('You called it. The nose stayed steady.', '猜中了！机头稳稳朝前。'),
    glideSurprise: pair('Look how gently the nose dropped.', '看，机头只是缓缓降低。'),
    steepMatch: pair('You called it. Higher launch, shorter flight!', '猜中了！抛得更高，反而飞得更近。'),
    steepSurprise: pair('Surprise! It climbed higher and landed closer.', '没想到吧！它飞得更高，却落得更近。'),
    preview: pair('Setup changed. Fly to test it.', '设置已更改。再飞一次，看看有什么变化。'),
    forcePending: pair('Fly once to see the arrows in replay.', '先试飞一次，就能在回放中看受力箭头。'),
    nextFold: pair('Next fold', '下一步'),
    startFold: pair('Start over', '从头再折'),
    playFold: pair('Auto-play folds', '自动播放折法'),
    pauseFold: pair('Pause folds', '暂停播放'),
    foldDone: pair('★ Ready to fly!', '★ 折好了，准备试飞！'),
    balanceMatch: pair('You called it! The balance point moved toward the clip.', '猜中了！平衡点向着回形针移动了。'),
    balanceSurprise: pair('Look at the ring. The balance point moved toward the clip.', '对比圆环。平衡点其实向着回形针移动了。'),
    balanceName: pair('The balance point is called the center of gravity.', '这个平衡点叫作重心。'),
    balanceBefore: pair('The balance point sits ahead of the reference. A small nose dip can settle out.', '平衡点在参考线前方。机头小幅下俯后，飞机有机会恢复平稳。'),
    balanceNear: pair('The balance point is near the reference. Small changes can make the nose less steady.', '平衡点靠近参考线。一点小变化就可能让机头不够稳定。'),
    balanceAfter: pair('The balance point moved behind the reference. A small tilt can grow.', '平衡点移到了参考线后方。机头的一点偏转可能越来越大。'),
    empty: pair('Ready for your first flight', '等你记录第一次实飞'),
    sampleEmpty: pair('Pick a team to reveal the flights', '选一组，揭晓飞行成绩'),
    sampleCaption: pair('Dots show each flight. Diamonds mark the average distance for each group.', '圆点代表单次飞行，菱形代表该组的平均距离。'),
    sampleWait: pair('Guess first. Then look for two diamonds on this chart.', '先猜一猜，再到图里找两个菱形。'),
    logWait: pair('Add a flight to see its distance plotted here.', '记录一次实飞，就能在这里看到它的距离。'),
    sampleMatch: pair('You called it! No clip averaged 5 m. One clip averaged 4 m.', '猜中了！不夹时平均飞 5 米，夹一枚时平均飞 4 米。'),
    sampleSurprise: pair('The clip flew farthest once. No clip won on average, 5 m to 4 m.', '夹回形针时飞出过最远的一次，但平均是 4 米，比不夹时的 5 米近。'),
    sampleGroups: pair('0 clips and 1 clip', '不夹回形针与夹一枚'),
    quizRight: pair('You got it!', '答对了！'),
    quizTry: pair('Good try. The best answer is ', '再想一想。更合适的答案是：'),
    chartY: pair('Distance (m)', '距离（米）'),
    average: pair('Averages by setting', '各设置的平均值'),
    trialTip: pair('Try three flights at each setting. The chart updates with every trial.', '每种设置至少飞三次。每次记录后，图表都会更新。'),
    added: pair('Flight recorded. Repeat this setup or change just this one setting.', '已记录。可以用同样的设置再飞一次，也可以只改这一项。'),
    badSetting: pair('Enter a whole number in the range shown for this setting.', '请在这一项标出的范围内填一个整数。'),
    badDistance: pair('Enter a distance from 0 to 200 m.', '请输入 0 到 200 米之间的距离。'),
    badTime: pair('Enter a time from 0.01 to 120 s.', '请输入 0.01 到 120 秒之间的时间。'),
    removed: pair('Trial removed.', '已删除这次试飞。'),
    remove: pair('Remove', '删除'),
    full: pair('This set has 60 trials. Remove a row to record another.', '这组已有 60 次记录。删除一行后可以继续记录。'),
    saveFail: pair('This browser could not save the log across visits.', '此浏览器无法在下次访问时保留记录。'),
    recordRight: pair('Very close! Almost one soccer field from goal to goal.', '很接近！差不多有一个足球场两门之间那么远。'),
    recordLow: pair('It went much farther. Think of almost a whole soccer field.', '比这个远得多。差不多飞过了整个足球场。'),
    recordHigh: pair('That is about twice the record. One soccer field is closer.', '这个数字约是纪录的两倍。一个足球场的长度更接近。'),
    flightPicture: pair('Animated paper airplane and landing field', '纸飞机与着陆场的飞行动画'),
    plotPicture: pair('Flight distance chart', '飞行距离图'),
    samplePicture: pair('With no clip: 4, 5, 6 m. With one clip: 2, 3, 7 m.', '不夹时飞了 4、5、6 米。夹一枚时飞了 2、3、7 米。'),
    imageAlt: pair('An angled white paper airplane casts a dark shadow', '白色纸飞机斜放在桌面上，投下深色影子')
  };
  const units = {
    m:pair(' m',' 米'), s:pair(' s',' 秒'), cm:pair(' cm',' 厘米'), speed:pair(' m/s',' 米/秒'),
    clips:pair(' clips',' 枚'), oneClip:pair(' clip',' 枚'), deg:pair('°','°')
  };
  const measure = (value, unit) => value + L(units[unit]);
  const defaultFlight = { design:0, clips:0, trim:0, area:1, dihedral:8, speed:5.5, angle:5 };
  const settings = { ...defaultFlight };
  const channels = ['clips','trim','area','dihedral','speed','angle'];
  const view = PaperField.create($('#airfield'), { unit: () => L(units.m) });
  let current = PaperFlight.integrate(settings), last = null, previous = null;
  let frame = 0, flying = false, phase = 0, camera3D = false, visible = 0;
  let result = [], showForces = false, completeFlight;

  const flightButtons = $$('[data-predict]');
  const steepButtons = $$('[data-steep]');
  const ghost = () => current === last ? previous : last;
  const redrawFlight = () => {
    const preview = !flying && current !== last;
    view.draw(current, visible, ghost(), camera3D, showForces && !preview, preview, phase === 2);
  };
  function statusLines(id, values) {
    const host = $(id);
    const lines = values.map(L);
    const status = lines.join('\n');
    if (host.dataset.status === status) return;
    host.dataset.status = status;
    host.replaceChildren(...lines.map(line => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    }));
  }
  const landedInZone = run => run.end.x >= 7 && run.end.x <= 8;

  function controlDisplay() {
    for (const channel of channels) {
      const value = settings[channel];
      let display = measure(value > 0 && channel === 'trim' ? '+' + value : value, 'deg');
      if (channel === 'clips') display = measure(value, value === 1 ? 'oneClip' : 'clips');
      if (channel === 'area') display = Math.round(value * 100) + '%';
      if (channel === 'speed') display = measure(value, 'speed');
      $('#' + channel).value = value;
      $('#' + channel).setAttribute('aria-valuetext', display);
      text('#' + channel + 'Output', display);
    }
    $('#flightDesign').value = String(settings.design);
  }
  function showFlight() {
    $('#trimOptions').hidden = phase < 2;
    $('#view').hidden = !last;
    $('#landingNote').hidden = $('#landingGoal').hidden = phase < 2;
    $('#flightMetrics').hidden = !last;
    $('#replayRow').hidden = flying || !last || current !== last;
    $('#predictions').hidden = phase !== 0;
    $('#steepPredictions').hidden = phase !== 1;
    $('#launchActions').hidden = phase === 0 && !flying;
    $('#launch').hidden = phase < 2;
    $('#forceLegend').hidden = !showForces || (!flying && current !== last) || visible === current.points.length - 1;
    for (const button of [...flightButtons, ...steepButtons, $('#launch'), $('#launchTuned')]) {
      button.setAttribute('aria-disabled', String(flying));
    }
    text('#launchLabel', last ? T.again : T.launch);
    text('#view', camera3D ? T.side : T.space);
    text('#sceneStatus', flying ? T.airborne : current === last ? T.landed : T.ready);
    text('#flightHeading', [T.firstHead, T.secondHead, T.freeHead][phase]);
    text('#flightPrompt', [T.first, T.second, ''][phase]);
    statusLines('#flightResult', result);
    $('#traceKey').hidden = !ghost();
    text('#traceKey', T.trails);
    text('#forceStatus', showForces && !last ? T.forcePending : '');
    const entries = [['rangeMetric','m',last?.end.x], ['timeMetric','s',last?.end.t], ['heightMetric','m',last?.peak]];
    entries.forEach(([id, unit, value]) => text('#' + id, value == null || flying ? '—' : measure(value.toFixed(2), unit)));
    $('#airfield').setAttribute('aria-label', L(T.flightPicture));
    text('#replayTime', measure(current.points[visible].t.toFixed(2), 's'));
    $('#replay').setAttribute('aria-valuetext', $('#replayTime').textContent);
    controlDisplay();
    redrawFlight();
  }
  function stopFlight() {
    cancelAnimationFrame(frame);
    flying = false;
    completeFlight = undefined;
  }
  function prepareFlight(message = T.preview) {
    stopFlight();
    current = PaperFlight.integrate(settings);
    visible = 0;
    result = [message];
    showFlight();
  }
  function launch(guess = null, trigger = null) {
    if (flying) return;
    if (phase === 1) settings.angle = 35;
    current = PaperFlight.integrate(settings);
    visible = 0;
    const end = current.points.length - 1;
    function finish() {
      stopFlight();
      previous = last;
      last = current;
      visible = end;
      $('#replay').value = 1000;
      const moveFocus = trigger && document.activeElement === trigger;
      if (phase === 0) {
        result = [guess === 'glide' ? T.glideMatch : T.glideSurprise];
        phase = 1;
      } else if (phase === 1) {
        result = [guess === 'shorter' ? T.steepMatch : T.steepSurprise, T.stall];
        phase = 2;
        settings.angle = defaultFlight.angle;
      } else {
        result = landedInZone(current) ? [T.onTarget, T[current.outcome]] : [T[current.outcome]];
      }
      if (showForces) {
        $('#replay').value = 440;
        visible = Math.round(.44 * end);
      }
      showFlight();
      if (moveFocus) (phase === 1 ? steepButtons[0] : $('#launch')).focus({ preventScroll:true });
    }
    if (reduced.matches) { finish(); return; }
    flying = true;
    completeFlight = finish;
    result = [];
    showFlight();
    const start = performance.now();
    function animate(now) {
      const elapsed = (now - start) / 1100;
      visible = Math.min(end, Math.floor(elapsed * 120));
      if (visible === end) { finish(); return; }
      redrawFlight();
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }
  flightButtons.forEach(button => button.onclick = () => launch(button.dataset.predict, button));
  steepButtons.forEach(button => button.onclick = () => launch(button.dataset.steep, button));
  $('#launch').onclick = () => launch();
  $('#launchTuned').onclick = () => {
    if (flying) return;
    $('#launch').focus({ preventScroll:true });
    $('#airfield').scrollIntoView({ block:'start', behavior:reduced.matches ? 'instant' : 'smooth' });
    launch();
  };
  $('#view').onclick = () => { camera3D = !camera3D; showFlight(); };
  $('#forces').onclick = () => {
    showForces = !showForces;
    $('#forces').setAttribute('aria-pressed', String(showForces));
    if (showForces && last && !flying) {
      current = last;
      $('#replay').value = 440;
      $('#replay').oninput();
      $('#replay').focus({ preventScroll:true });
      $('#airfield').scrollIntoView({ block:'center', behavior:reduced.matches ? 'instant' : 'smooth' });
    } else showFlight();
  };
  $('#replay').oninput = () => {
    visible = Math.round(+$('#replay').value / 1000 * (current.points.length - 1));
    showFlight();
  };
  $('#resetFlight').onclick = () => {
    stopFlight();
    Object.assign(settings, defaultFlight);
    last = previous = null;
    current = PaperFlight.integrate(settings);
    phase = 0;
    camera3D = showForces = false;
    visible = 0;
    $('#forces').setAttribute('aria-pressed', 'false');
    $('#trimOptions').open = $('.more').open = false;
    result = [];
    showFlight();
    flightButtons[0].focus({ preventScroll:true });
  };
  channels.forEach(channel => $('#' + channel).oninput = e => {
    settings[channel] = +e.currentTarget.value;
    prepareFlight();
  });
  $('#flightDesign').onchange = e => { settings.design = +e.currentTarget.value; prepareFlight(); };

  let foldedDesign = 0, stepIndex = 0, foldTimer = 0, foldAnimationKey = '';
  const foldButtons = [];
  for (const [index, design] of designs.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'paper-button';
    button.innerHTML = icon(design) + '<span class="pline"></span>';
    button.onclick = () => { stopFolds(); foldedDesign = index; stepIndex = 0; renderFolds(); };
    $('#foldChoices').append(button);
    foldButtons.push(button);
    addOption($('#flightDesign'), index, design.name);
  }
  const stepLabel = (i, max) => pair('Fold ' + (i + 1) + ' of ' + max, '第 ' + (i + 1) + ' 步，共 ' + max + ' 步');
  function stopFolds() { clearInterval(foldTimer); foldTimer = 0; }
  function renderFolds() {
    const design = designs[foldedDesign], step = design.steps[stepIndex];
    const finished = stepIndex === design.steps.length - 1;
    foldButtons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === foldedDesign));
      $('span', button).textContent = L(designs[i].name);
    });
    text('#foldTitle', design.name);
    text('#foldStep', stepLabel(stepIndex, design.steps.length));
    text('#foldDirection', step.say);
    $('#foldProgress').max = design.steps.length;
    $('#foldProgress').value = stepIndex + 1;
    const key = foldedDesign + '.' + stepIndex;
    if (foldAnimationKey !== key) {
      $('#foldArt').innerHTML = diagram(step, 'foldArrow');
      foldAnimationKey = key;
    }
    $('#foldSource').href = design.href;
    $('#foldVideo').href = 'https://www.youtube.com/watch?v=' + design.video;
    $('#foldBack').disabled = stepIndex === 0;
    text('#foldNext', finished ? T.startFold : T.nextFold);
    text('#foldDone', finished ? T.foldDone : '');
    $('#tryDesign').hidden = !finished;
    $('#foldPlay').hidden = $('#foldReplay').hidden = reduced.matches;
    text('#foldPlay', foldTimer ? T.pauseFold : T.playFold);
    $('#flightDesign').querySelectorAll('option').forEach((option, i) => { option.textContent = L(designs[i].name); });
  }
  $('#foldBack').onclick = () => { stopFolds(); stepIndex = Math.max(0, stepIndex - 1); renderFolds(); };
  $('#foldNext').onclick = () => { stopFolds(); stepIndex = (stepIndex + 1) % designs[foldedDesign].steps.length; renderFolds(); };
  $('#foldReplay').onclick = () => { stopFolds(); foldAnimationKey = ''; renderFolds(); };
  $('#foldPlay').onclick = () => {
    if (foldTimer) stopFolds();
    else {
      if (stepIndex === designs[foldedDesign].steps.length - 1) stepIndex = 0;
      foldTimer = setInterval(() => {
        stepIndex++;
        if (stepIndex === designs[foldedDesign].steps.length - 1) stopFolds();
        renderFolds();
      }, 4100);
    }
    renderFolds();
  };
  function renderPrint() {
    const design = designs[foldedDesign];
    const guide = $('#printGuide');
    guide.replaceChildren();
    const title = document.createElement('h1');
    title.textContent = L(design.name);
    const list = document.createElement('ol');
    design.steps.forEach((step, i) => {
      const item = document.createElement('li');
      item.innerHTML = diagram(step, 'printArrow' + i, true);
      const p = document.createElement('p');
      p.textContent = L(step.say);
      item.append(p);
      list.append(item);
    });
    guide.append(title, list);
  }
  window.addEventListener('beforeprint', renderPrint);
  $('#foldPrint').onclick = () => { stopFolds(); renderFolds(); renderPrint(); window.print(); };
  $('#tryDesign').onclick = () => {
    // Enter free flight with this design and an independent set of throw controls.
    Object.assign(settings, defaultFlight);
    phase = 2;
    settings.design = foldedDesign;
    prepareFlight();
    $('#runway').scrollIntoView({ block:'start', behavior:reduced.matches ? 'instant' : 'smooth' });
    $('#launch').focus({ preventScroll:true });
  };
  reduced.addEventListener('change', () => {
    if (reduced.matches) stopFolds();
    renderFolds();
    if (reduced.matches && flying) completeFlight();
  });

  const startingClip = 16;
  const balancePoint = position => (4.8 * 10.7 + 1.2 * position) / 6;
  const balancePlot = position => 28 + 12 * position;
  let balanceGuess = null, exploreBalance = false;
  function renderBalance() {
    const position = +$('#balanceSlide').value;
    const cg = balancePoint(position);
    $('#clipMark').setAttribute('transform', 'translate(' + balancePlot(position) + ' 0)');
    $('#cgMark').setAttribute('transform', 'translate(' + balancePlot(cg) + ' 0)');
    $('#oldCg').setAttribute('transform', 'translate(' + balancePlot(balancePoint(startingClip)) + ' 0)');
    $('#oldCg').setAttribute('visibility', balanceGuess ? 'visible' : 'hidden');
    $('#neutralLine').setAttribute('visibility', exploreBalance ? 'visible' : 'hidden');
    $('#oldCgKey').hidden = !balanceGuess;
    $('#neutralKey').hidden = !exploreBalance;
    $('#balanceTry').hidden = !balanceGuess;
    $$('[data-balance]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.balance === balanceGuess)));
    const display = measure(position, 'cm');
    text('#balanceValue', display);
    $('#balanceSlide').setAttribute('aria-valuetext', display);
    const stability = cg < 10.45 ? T.balanceBefore : cg < 11.15 ? T.balanceNear : T.balanceAfter;
    statusLines('#balanceWhy', !balanceGuess ? [] : exploreBalance ? [stability] :
      [balanceGuess === 'nose' ? T.balanceMatch : T.balanceSurprise, T.balanceName]);
  }
  $$('[data-balance]').forEach(button => button.onclick = () => {
    balanceGuess = button.dataset.balance;
    exploreBalance = false;
    $('#balanceSlide').value = 4;
    renderBalance();
  });
  $('#balanceSlide').oninput = () => { exploreBalance = true; renderBalance(); };
  $('#balanceReset').onclick = () => {
    balanceGuess = null;
    exploreBalance = false;
    $('#balanceSlide').value = startingClip;
    renderBalance();
    $('[data-balance]').focus({ preventScroll:true });
  };

  const variables = {
    clips: { name:pair('Number of clips','回形针数量'), field:pair('Clips','回形针（枚）'), min:0, max:10, step:1 },
    trim: { name:pair('Rear-edge trim','机翼后缘微调'), field:pair('Trim (°)','微调角度（°）'), min:-30, max:30, step:1 },
    angle: { name:pair('Launch angle','出手角度'), field:pair('Launch angle (°)','出手角度（°）'), min:-40, max:80, step:1 }
  };
  const storeKey = 'paperAirplanes.trials.v1';
  const sampleRows = [[4, 5, 6], [2, 3, 7]].flatMap((distances, setting) =>
    distances.map(distance => ({ setting, distance, time:0 })));
  let sampleGuess = null, logging = false;
  const logs = { clips:[], trim:[], angle:[] };
  const isTrial = (row, variable) => row && Number.isInteger(row.setting) &&
    row.setting >= variable.min && row.setting <= variable.max &&
    Number.isFinite(row.distance) && row.distance >= 0 && row.distance <= 200 &&
    Number.isFinite(row.time) && row.time >= .01 && row.time <= 120;
  let storeDenied = false;
  try {
    const fromStore = JSON.parse(localStorage.getItem(storeKey) || '{}');
    for (const [key, variable] of Object.entries(variables)) {
      if (Array.isArray(fromStore?.[key])) logs[key] = fromStore[key].filter(row => isTrial(row, variable)).slice(0, 60);
    }
  } catch { /* A missing or invalid log starts empty. */ }
  function saveLog() {
    try { localStorage.setItem(storeKey, JSON.stringify(logs)); }
    catch { storeDenied = true; }
  }
  for (const [key, v] of Object.entries(variables)) addOption($('#variable'), key, v.name);
  let trialMessage = T.trialTip;
  const key = () => $('#variable').value;
  const trialNumber = value => Number(value.toFixed(2)).toString();
  function showTrialStatus() {
    const message = L(logs[key()].length >= 60 ? T.full : trialMessage);
    text('#trialStatus', message + (storeDenied ? ' ' + L(T.saveFail) : ''));
  }
  function groupRows(rows) {
    const groups = new Map();
    rows.forEach(row => {
      const bucket = groups.get(row.setting) || { setting:row.setting, count:0, distance:0, time:0 };
      bucket.count++;
      bucket.distance += row.distance;
      bucket.time += row.time;
      groups.set(row.setting, bucket);
    });
    return Array.from(groups.values()).sort((a,b) => a.setting - b.setting).map(g => ({
      ...g, distance:g.distance / g.count, time:g.time / g.count
    }));
  }
  function plotTrials() {
    const rows = logging ? logs[key()] : sampleGuess == null ? [] : sampleRows;
    const plot = $('#trialChart');
    plot.setAttribute('aria-label', L(T.plotPicture));
    plot.setAttribute('aria-describedby', logging ? 'chartCaption averages' : 'chartCaption sampleData');
    PaperField.chart(plot, rows, groupRows(rows), { y:L(T.chartY), empty:L(logging ? T.empty : T.sampleEmpty) });
    text('#chartCaption', rows.length ? T.sampleCaption : logging ? T.logWait : T.sampleWait);
    text('#sampleData', !logging && rows.length ? T.samplePicture : '');
  }
  function meanLine(g, lang = Lab.lang) {
    const distance = trialNumber(g.distance), time = trialNumber(g.time);
    return lang === 'zh' ? `设置 ${g.setting}：${g.count} 次，平均 ${distance} 米、${time} 秒。` :
      `Setting ${g.setting}, ${g.count} ${g.count === 1 ? 'flight' : 'flights'}. Mean ${distance} m and ${time} s.`;
  }
  function renderTrials() {
    const rows = logs[key()];
    const tbody = $('#trialRows'), summary = $('#averages');
    $('#trialResults').hidden = !logging || !rows.length;
    $('#experimentInput').hidden = !logging;
    $('#sampleIntro').hidden = logging;
    $('#sampleReset').hidden = sampleGuess == null;
    $$('[data-sample]').forEach(button =>
      button.setAttribute('aria-pressed', String(+button.dataset.sample === sampleGuess)));
    statusLines('#sampleFeedback', sampleGuess == null ? [] : [sampleGuess === 0 ? T.sampleMatch : T.sampleSurprise]);
    $('#addTrial').disabled = rows.length >= 60;
    tbody.replaceChildren();
    rows.forEach((row, index) => {
      const tr = tbody.insertRow();
      [row.setting, trialNumber(row.distance), trialNumber(row.time)].forEach(v => { tr.insertCell().textContent = v; });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'paper-button';
      remove.textContent = L(T.remove);
      remove.setAttribute('aria-label', local('Remove trial ' + (index + 1), '删除第 ' + (index + 1) + ' 次试飞'));
      remove.onclick = () => {
        rows.splice(index, 1);
        saveLog();
        trialMessage = T.removed;
        renderTrials();
        const remaining = $$('button', tbody);
        (remaining[Math.min(index, remaining.length - 1)] || $('#addTrial')).focus();
      };
      tr.insertCell().append(remove);
    });
    summary.replaceChildren();
    if (rows.length) {
      const title = document.createElement('h3'), list = document.createElement('ul');
      title.textContent = L(T.average);
      groupRows(rows).forEach(group => {
        const li = document.createElement('li');
        li.textContent = meanLine(group);
        list.append(li);
      });
      summary.append(title, list);
    }
    showTrialStatus();
    plotTrials();
  }
  function settingLabel(id) {
    const { field, min, max } = variables[id];
    return id === 'clips' ? pair(`${field.en} (${min}–${max})`, `${field.zh}（${min}–${max}）`) :
      pair(`${field.en} · ${min}° to ${max}°`, `${field.zh}（${min}° 到 ${max}°）`);
  }
  function setVariable() {
    const variable = variables[key()];
    const setting = $('#setting');
    ['min','max','step'].forEach(k => { setting[k] = variable[k]; });
    text('#settingLabel', settingLabel(key()));
    text('#chartAxis', logging ? variable.name : sampleGuess == null ? '' : T.sampleGroups);
  }
  function switchLog(next) {
    logging = next;
    setVariable();
    renderTrials();
    (next ? $('#variable') : $('[data-sample]')).focus({ preventScroll:true });
  }
  $('#openLog').onclick = () => switchLog(true);
  $('#openSample').onclick = () => switchLog(false);
  $$('[data-sample]').forEach(button => button.onclick = () => {
    sampleGuess = +button.dataset.sample;
    setVariable();
    renderTrials();
  });
  $('#sampleReset').onclick = () => {
    sampleGuess = null;
    setVariable();
    renderTrials();
    $('[data-sample]').focus({ preventScroll:true });
  };
  $('#variable').onchange = () => {
    $('#trialForm').reset();
    setVariable();
    trialMessage = T.trialTip;
    renderTrials();
  };
  $('#trialForm').onsubmit = e => {
    e.preventDefault();
    const row = { setting:$('#setting').valueAsNumber, distance:$('#distance').valueAsNumber, time:$('#airtime').valueAsNumber };
    const rows = logs[key()];
    const invalid = [['setting',T.badSetting], ['distance',T.badDistance], ['airtime',T.badTime]]
      .find(([id]) => !$('#' + id).validity.valid);
    if (invalid) {
      const [id, message] = invalid;
      trialMessage = message;
      showTrialStatus();
      $('#' + id).focus();
      return;
    }
    if (!isTrial(row, variables[key()]) || rows.length >= 60) return;
    rows.push(row);
    saveLog();
    trialMessage = T.added;
    $('#distance').value = $('#airtime').value = '';
    renderTrials();
    if (rows.length < 60) $('#distance').focus();
  };

  let recordGuess = 0;
  const recordButtons = $$('[data-record]');
  function renderRecords() {
    recordButtons.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.record === recordGuess)));
    $('#recordReveal').hidden = !recordGuess;
    $('#recordsReset').hidden = !recordGuess;
    text('#recordFeedback', !recordGuess ? '' : recordGuess === 98 ? T.recordRight : recordGuess < 98 ? T.recordLow : T.recordHigh);
    $('.record-photo img').alt = L(T.imageAlt);
    $('#distanceSource').href = local('https://www.guinnessworldrecords.com/world-records/farthest-flight-by-a-paper-aircraft',
      'https://www.guinnessworldrecords.cn/news/2026/1/farthest-flight-by-a-paper-aircraft');
    $('#timeSource').href = local('https://www.guinnessworldrecords.com/world-records/longest-time-flying-a-paper-aircraft',
      'https://www.guinnessworldrecords.cn/news/2026/3/longest-flying-paper-aircraft-duration');
  }
  recordButtons.forEach(button => button.onclick = () => { recordGuess = +button.dataset.record; renderRecords(); });
  $('#recordsReset').onclick = () => { recordGuess = 0; renderRecords(); recordButtons[0].focus(); };

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(pair('Which force acts only during the throw?', '哪个力只在手还接触纸飞机时由手提供？'),
      [pair('The forward push from your hand','手向前的推力'),pair('Lift','升力'),pair('Drag','阻力'),pair('Weight','重力')], 0,
      pair('Your hand supplies thrust during the throw. After release, lift, drag, and weight remain.', '出手时，手给飞机推力。离手后，飞机仍受升力、阻力和重力。')),
    question(pair('Which direction does weight pull during a dive?', '飞机下扎时，重力指向哪里？'),
      [pair('Along the nose','沿机头方向'),pair('Straight down','竖直向下'),pair('Back along the path','沿飞行轨迹向后'),pair('Toward a wingtip','朝一侧翼尖')], 1,
      pair('Weight is gravity’s pull. It points toward Earth even as the plane turns.', '重力指向地面。飞机转向时，重力方向也不会跟着转。')),
    question(pair('You slide the same clip toward the nose. What happens to the balance point?', '把同一枚回形针往机头移，平衡点会怎样？'),
      [pair('It moves toward the nose','向机头移动'),pair('It moves toward the tail','向机尾移动'),pair('It moves to a wingtip','移到翼尖'),pair('It stays fixed','保持不动')], 0,
      pair('Moving mass forward brings the center of gravity forward.', '把一部分质量向前移，重心也会向前移。')),
    question(pair('The plane dives repeatedly. Which small trim change could raise its nose?', '纸飞机总是下扎。哪项微调可能让机头抬起来？'),
      [pair('Bend both rear edges slightly up','将两侧后缘稍稍上弯'),pair('Add more nose clips right away','马上在机头多夹几枚回形针'),pair('Bend just one wingtip down','只把一侧翼尖压下去'),pair('Bend both rear edges far down','把两侧后缘大幅下压')], 0,
      pair('Matching upward bends can raise the nose. Keep the change small and test again.', '对称地上弯后缘，可以让机头抬起来。每次只改一点，再试飞。')),
    question(pair('The plane points high, slows, and drops. What likely happened?', '机头高高抬起，飞机减速，接着往下掉。可能发生了什么？'),
      [pair('Its wings met the air too steeply and lost lift','机翼迎着气流的角度太大，升力减小'),pair('Gravity stopped acting','重力消失了'),pair('The hand was still pushing it','手还在推它'),pair('Drag turned into thrust','阻力变成了推力')], 0,
      pair('A stall occurs when the wing meets the airflow at too steep an angle.', '机翼与来流之间的角度过大时，就可能失速。')),
    question(pair('What can a shallow V between the wings help the plane do?', '两翼形成浅浅的 V 形，有什么帮助？'),
      [pair('Recover after a small side slip','侧滑后更容易恢复水平'),pair('Switch off drag','消除阻力'),pair('Create thrust after release','离手后产生推力'),pair('Keep gaining height forever','一直上升')], 0,
      pair('Dihedral helps a slipping plane roll back toward level.', '上反角能让侧滑的飞机更容易滚回接近水平的姿态。')),
    question(pair('Which test best checks what one clip changes?', '哪个实验最能看出加一枚回形针的影响？'),
      [pair('Change thrower and clip together','同时换人投掷并加回形针'),pair('Keep the same plane and repeat with and without the clip','用同一架飞机，有夹和无夹各飞几次'),pair('Use a dart with a clip and a glider without one','带夹的尖头机和不带夹的滑翔机各飞一次'),pair('Keep only the longest flight','只保留飞得最远的一次')], 1,
      pair('Repeat each setting with the same plane, starting line, and throw. Compare the averages.', '用同一架飞机，从同一条线尽量以同样方式出手。多飞几次，再比较平均值。')),
    question(pair('One setup flies farther. Another stays up longer. Which should you choose?', '一种设置飞得更远，另一种飞得更久。你会怎么选？'),
      [pair('Always choose the farthest setting','总选飞得最远的设置'),pair('The two measurements tell you the same thing','两个指标的含义相同'),pair('Choose the setting that fits your goal','要按目标选择设置'),pair('Averages cannot describe a flight','平均值无法描述试飞表现')], 2,
      pair('Distance measures how far it goes. Time aloft measures how long it stays in the air.', '距离是飞机飞了多远，滞空时间是它在空中留了多久。'))
  ];
  const quizHost = $('#quiz');
  Lab.quiz(quizHost, quiz, { count:quiz.length, pool:quiz });
  $('.qtext', quizHost).tabIndex = -1;
  $('.feedback', quizHost).setAttribute('role', 'status');
  function quizFeedback() {
    const feedback = $('.feedback', quizHost);
    const correct = $('.opt.right', quizHost);
    if (!correct) return;
    const answer = correct.cloneNode(true);
    $$('rt,rp,.py', answer).forEach(node => node.remove());
    feedback.textContent = $('.opt.wrong', quizHost) ? L(T.quizTry) + answer.textContent : L(T.quizRight);
    feedback.setAttribute('aria-describedby', 'quizWhy');
  }
  $('.explain', quizHost).id = 'quizWhy';
  quizHost.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button?.matches('.opt')) {
      quizFeedback();
      $('.qnext', quizHost).focus({ preventScroll:true });
    } else if (button?.matches('.qnext')) $('.qtext', quizHost).focus({ preventScroll:true });
  });

  const staticPairs = $$('main [data-zh], main [data-zh-html], .paper-hero [data-zh-html]').map(el => {
    const plain = value => {
      const template = document.createElement('template');
      template.innerHTML = value;
      return template.content.textContent;
    };
    return pair(el.dataset.en ?? (el.dataset.enHtml ? plain(el.dataset.enHtml) : el.textContent),
      el.dataset.zh ?? plain(el.dataset.zhHtml));
  });
  const foldTexts = designs.flatMap(design => [design.name, ...design.steps.flatMap((step, i) =>
    [step.say, stepLabel(i, design.steps.length)])]);
  const variableTexts = Object.keys(variables).flatMap(id => [variables[id].name, settingLabel(id)]);
  const credit = pair('Dietmar Rabich / Wikimedia Commons. CC BY-SA 4.0.', 'Dietmar Rabich，维基共享资源。CC BY-SA 4.0。');
  const navigation = $$('[data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh));
  const narrated = [...Object.values(T), ...staticPairs, ...foldTexts, ...variableTexts, ...navigation, credit];
  const numericRows = (number, unit) => rowsFor([pair(number + units[unit].en, number + units[unit].zh)]);
  function sliderReadings(id, reading) {
    const { min, max, step } = $('#' + id);
    const count = Math.round((+max - +min) / (+step || 1)) + 1;
    return Array.from({ length:count }, (_, i) => reading(+min + i * (+step || 1))).flat();
  }
  const fixedReadings = [
    ...sliderReadings('balanceSlide', cm => numericRows(cm, 'cm')),
    ...sliderReadings('clips', n => numericRows(n, n === 1 ? 'oneClip' : 'clips')),
    ...sliderReadings('speed', speed => numericRows(speed, 'speed')),
    ...sliderReadings('angle', angle => numericRows(angle, 'deg')),
    ...sliderReadings('dihedral', angle => numericRows(angle, 'deg')),
    ...sliderReadings('trim', trim => numericRows(trim > 0 ? '+' + trim : trim, 'deg')),
    ...sliderReadings('area', area => {
      const percent = Math.round(area * 100) + '%';
      return rowsFor([pair(percent, percent)]);
    })
  ];
  Lab.readAll(() => {
    const metrics = !last ? [] : [...numericRows(last.end.x.toFixed(2), 'm'),
      ...numericRows(last.end.t.toFixed(2), 's'), ...numericRows(last.peak.toFixed(2), 'm')];
    const trialRows = Object.values(logs).flat();
    return [
      ...rowsFor(narrated),
      ...metrics,
      ...numericRows(current.points[visible].t.toFixed(2), 's'),
      ...fixedReadings,
      ...Array.from({ length:19 }, (_, i) => numericRows(i * 2, 'm')).flat(),
      ...trialRows.flatMap(row => rowsFor([row.setting, trialNumber(row.distance), trialNumber(row.time)]
        .map(value => pair(String(value), String(value))))),
      ...Object.values(logs).flatMap(rows => groupRows(rows).flatMap(g => [[meanLine(g,'en'),'en'],[meanLine(g,'zh'),'zh']]))
    ];
  });
  if (Lab.collectAll) {
    const { q, nextQ, done, again } = Lab.UI;
    const quizProgress = quiz.map((_, i) => pair(q.en.replace('{n}', i + 1).replace('{t}', quiz.length),
      q.zh.replace('{n}', i + 1).replace('{t}', quiz.length)));
    const scores = Array.from({ length:quiz.length + 1 }, (_, i) => pair(
      done.en.replace('{s}', i).replace('{t}', quiz.length), done.zh.replace('{s}', i).replace('{t}', quiz.length)));
    Lab.registerPool(rowsFor([nextQ, again, ...quizProgress, ...scores, ...quiz.flatMap(item => [
      item.q, ...item.options, item.explain, pair(T.quizTry.en + item.options[item.answer].en, T.quizTry.zh + item.options[item.answer].zh)
    ])]));
  }
  const publicSite = /(^|\.)shanchuan\.org$/.test(location.hostname);
  const flightPending = Lab.subject?.soon?.some(topic => topic.id === 'flight');
  function localizeSharedChrome() {
    for (const [selector, word] of [['.lab-theme',Lab.UI.theme], ['.lab-voice',T.readVoice]]) {
      const button = $(selector);
      if (button) button.title = button.ariaLabel = L(word);
    }
    const standards = $('.lab-footer > p');
    if (standards) standards.textContent = L(T.curriculum);
    if (!publicSite || !flightPending) return;
    const flyLink = $('#relatedFlight');
    flyLink.removeAttribute('data-lab-link');
    flyLink.href = 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/what-is-lift/';
    flyLink.textContent = L(T.nasaLift);
  }
  Lab.onLang(() => {
    renderFolds();
    showFlight();
    renderBalance();
    $('#variable').querySelectorAll('option').forEach(option => { option.textContent = L(variables[option.value].name); });
    setVariable();
    renderTrials();
    renderRecords();
    quizFeedback();
    localizeSharedChrome();
  });
  const redraw = () => { redrawFlight(); plotTrials(); };
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(redraw);
    observer.observe($('#airfield'));
    observer.observe($('#trialChart'));
  } else window.addEventListener('resize', redraw);
  window.addEventListener('labtheme', redraw);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
})();
