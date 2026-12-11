(() => {
  const pair = (en, zh) => ({ en, zh });
  const days = [pair('Monday', '周一'), pair('Tuesday', '周二'), pair('Wednesday', '周三'), pair('Thursday', '周四'), pair('Friday', '周五'), pair('Saturday', '周六'), pair('Sunday', '周日')];
  const shortDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((en, i) => pair(en, days[i].zh));
  const weekNames = [pair('Week 1', '第一周'), pair('Week 2', '第二周')];
  const originalDays = [0, 2, 4];
  const log = [
    { day: 0, state: 'done', minutes: 10, stop: .08 },
    { day: 2, state: 'tutor', minutes: 0, stop: .25 },
    { day: 4, state: 'done', minutes: 10, stop: .42 },
    { day: 7, state: 'short', minutes: 6, stop: .58 },
    { day: 9, state: 'tutor', minutes: 0, stop: .75 },
    { day: 11, state: 'storm', minutes: 0, stop: .92 }
  ];
  const symbols = { done: '✓', short: '◐', tutor: 'Ⅱ', storm: '☂', off: '·', open: '○', evening: '☾', indoor: '⌂' };
  const logNotes = {
    done: pair('Mei walked the full time on the park loop.', '小梅在公园小路上走满了计划的时间。'),
    short: pair('The time and route were open. Mei headed home early.', '当时有空，步道也开放。小梅提前回家了。'),
    tutor: pair('After-school tutoring overlapped with the walk.', '课后辅导和散步安排在同一时间。'),
    storm: pair('Mei heard thunder and stayed indoors.', '小梅听到雷声，就留在了室内。'),
    off: pair('Mei had no walk planned for this day.', '小梅这天没有安排散步。')
  };
  const clues = {
    repeat: { entries: [2, 9], note: pair('Tutoring took the same time twice. A free time after dinner could make room for the walk.', '辅导两次都占了同一时段。把步行改到晚饭后有空的时候，就有机会走。') },
    once: { entries: [11], note: pair('One storm blocked Friday’s outdoor route. An indoor backup could help if it happens again.', '周五的雷雨使户外步行无法进行。下次再遇到雷雨，可以改走安全的室内路线。') },
    short: { entries: [7], note: pair('The six minutes still count in the log. They show a walk started and ended before the target.', '走过的 6 分钟也要记下来。这天开始走了，只是没走满目标时长。') }
  };
  const tools = {
    tutor: { icon: 'Ⅱ', label: pair('Tutoring', '辅导') },
    rain: { icon: '☂', label: pair('Storm closes trail', '雷雨封闭步道') },
    evening: { icon: '☾', label: pair('After dinner', '改到晚饭后') },
    backup: { icon: '⌂', label: pair('Indoor backup', '室内备选路线') }
  };
  const planNotes = {
    off: pair('No walk is scheduled. You can add one here.', '这天还没安排步行，可以在这里加一次。'),
    tutor: pair('Tutoring fills the after-school slot. The indoor route still needs a free time.', '辅导占用了放学后的时间。即便走室内路线，也得先有空。'),
    weekendTutor: pair('Tutoring fills the afternoon slot. The indoor route still needs a free time.', '辅导占用了下午的时间。即便走室内路线，也得先有空。'),
    storm: pair('The outdoor trail is closed. A safe indoor route would open this slot.', '户外步道关闭了。安排一条安全的室内路线，这次就还有机会。'),
    indoor: pair('The outdoor trail is closed. Mei has a clear space for walking at home.', '户外步道关闭了。小梅可以在家里找块空地走一走。'),
    evening: pair('In this example, the park loop is open and safe after dinner.', '在这个例子里，晚饭后公园小路仍然开放，可以安全步行。'),
    open: pair('The park loop is available after school in this example.', '在这个模拟情境中，放学后可以走公园小路。'),
    weekendOpen: pair('The park loop is available in the afternoon in this example.', '在这个模拟情境中，下午可以走公园小路。')
  };
  const copy = {
    add: pair('Schedule a walk', '安排一次步行'),
    remove: pair('Remove this walk', '取消这次安排'),
    afterSchool: pair('After school', '放学后'),
    afternoon: pair('In the afternoon', '下午'),
    afterDinner: pair('After dinner', '晚饭后'),
    park: pair('Park loop when open', '开放时走公园小路'),
    inside: pair('Clear indoor space at home', '家里安全的室内空地'),
    noTime: pair('No walks scheduled', '还没安排步行'),
    noRoute: pair('No route scheduled', '还没安排步行路线'),
    noBackup: pair('No indoor route planned', '还没安排室内路线'),
    timeClue: pair('Time clue · Both Wednesdays', '时间线索 · 两周的周三'),
    moved: pair('Wednesday at a new time · See the clue', '周三换了时间 · 回看线索'),
    rainyClue: pair('Place clue · The stormy Friday', '场地线索 · 遇到雷雨的周五'),
    addedBackup: pair('Friday’s indoor backup · See the clue', '周五的室内备选路线 · 回看线索'),
    clear: pair('Blank entry. No result logged yet.', '记录留空，结果尚未填入。'),
    unplanned: pair('Monday has no target. You can still log a walk.', '周一没有目标，仍可记录实际用时。'),
    logged: pair('Monday’s walk is logged.', '周一的步行用时已记录。'),
    zero: pair('The zero records a day with no walk.', '记 0 表示当天没走。'),
    same: pair('The recorded walk matches the target.', '实际用时和目标一样。'),
    noTarget: pair('No target', '没有目标'),
    addedCard: pair('Card added.', '已放上卡片。'),
    removedCard: pair('Card removed.', '已收回卡片。'),
    resetPlan: pair('Calendar reset to the original walking plan.', '日历已恢复原来的步行安排。'),
    dropHint: pair('Drop onto a calendar day to use the card.', '把卡片拖到日历上的日期才会生效。'),
    listenLog: pair('Read the selected entry aloud', '朗读所选日期的记录'),
    listenForecast: pair('Read the forecast aloud', '朗读试排结果'),
    switchTool: pair('Choose a day to add or remove the selected card.', '选一天，放上或收回所选卡片。'),
    photo: pair('A tree-lined paved trail in Atlanta’s Inman Park neighborhood', '亚特兰大英曼公园街区一条绿树成荫的铺装步道')
  };
  const quiz = [
    { q: pair('Which goal can Mei check with a clock and a calendar?', '哪个目标可以用时钟和日历来核对？'),
      options: [pair('Walk the park loop for 10 minutes after school on Monday.', '周一放学后，在公园小路上走 10 分钟。'), pair('Become more active soon.', '这几天开始多运动。'), pair('Feel like walking more.', '让自己更想散步。')], answer: 0,
      explain: pair('It names the action, place, time, and minutes. Mei can check whether she did it.', '这条目标写清了行动、地点、时间和时长。小梅可以核对自己做到了没有。') },
    { q: pair('How many of the six planned walks lasted the full 10 minutes?', '原定的 6 次步行里，有几次走满了 10 分钟？'),
      options: [pair('Two', '2 次'), pair('Three', '3 次'), pair('Six', '6 次')], answer: 0,
      explain: pair('Only week one’s Monday and Friday reached 10 minutes. Week two’s Monday lasted six minutes.', '只有第一周的周一和周五走满了 10 分钟。第二周的周一走了 6 分钟。') },
    { q: pair('Which barrier repeated in both weeks?', '哪个障碍两周都出现了？'),
      options: [pair('Wednesday tutoring during the walk time', '周三的辅导和步行撞了时间'), pair('A storm on Friday', '周五遇到雷雨'), pair('A shorter walk on Monday', '周一提前结束了步行')], answer: 0,
      explain: pair('Wednesday tutoring filled the same slot twice. The log shows just one storm.', '周三辅导两次都占了原定的步行时段。雷雨只出现了一次。') },
    { q: pair('Tutoring fills Wednesday after school. Which change makes time for a walk?', '周三放学后要参加辅导。怎样调整才能腾出步行时间？'),
      options: [pair('Move it to a free time after dinner.', '挪到晚饭后有空的时候。'), pair('Walk indoors at the original time.', '仍在原定时间走，改到室内。'), pair('Keep the same time and walk longer.', '保持原来的时间，走得更久。')], answer: 0,
      explain: pair('A free time solves the schedule conflict. An indoor route helps with a place problem.', '换到有空的时间，能解决时间冲突。改走室内路线能解决场地问题。') },
    { q: pair('The forecast shows three open slots. What does that number describe?', '试排结果显示有 3 次机会。这个数字表示什么？'),
      options: [pair('Mei has three times and places she could use.', '有 3 次安排既有时间，也有场地。'), pair('Mei has already finished three walks.', '小梅已经走完了 3 次。'), pair('Mei must walk for three minutes.', '小梅必须走 3 分钟。')], answer: 0,
      explain: pair('A forecast shows opportunities. The later log tells you how many walks really happened.', '试排结果显示机会。等实际记下来，才知道走了几次。') },
    { q: pair('Mei knows she took no walk on Friday. What belongs in her minutes column?', '小梅知道周五没走。她该怎样填当天的步行用时？'),
      options: [pair('Record zero minutes.', '记 0 分钟。'), pair('Leave the entry blank.', '留空。'), pair('Copy the time she planned.', '抄上原来计划的分钟数。')], answer: 0,
      explain: pair('Zero is a known result. A blank means the result has yet to be recorded.', '记 0 表示知道当天没走。留空表示还没有实际记录。') },
    { q: pair('A rainy Friday closes the park loop. Mei still has free time. What could help?', '周五下雨，公园步道关闭。小梅还有空，怎么调整有帮助？'),
      options: [pair('Plan a walk on a safe indoor route.', '改走一条安全的室内路线。'), pair('Walk the closed trail sooner.', '提前去已经关闭的步道走。'), pair('Count the walk as done now.', '现在就把这次记为完成。')], answer: 0,
      explain: pair('A safe indoor backup gives Mei a place to move. She can log her minutes afterward.', '安全的室内备选路线提供了活动场地。走完之后再记录分钟数。') },
    { q: pair('Which record best helps Mei check whether the new Wednesday time works?', '哪种记录最能帮小梅判断周三的新时间合不合适？'),
      options: [pair('The planned slot, actual minutes, and reasons for changes', '计划时段、实际分钟数和变动原因'), pair('Only a list of the walks that went well', '只记顺利完成的步行'), pair('One guess about how next month will go', '猜一猜下个月会怎样')], answer: 0,
      explain: pair('Comparing the plan with all results shows what fit and what still got in the way.', '把计划和全部结果对照，就能看出什么安排合适，还有哪些障碍。') }
  ];

  Lab.ready(() => {
    const byId = id => document.getElementById(id);
    const L = Lab.L;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const makeWeek = () => days.map((_, day) => ({ planned: originalDays.includes(day), tutor: day === 2, rain: day === 4, evening: false, backup: false }));
    let week = makeWeek();
    let planDay = 2;
    let tool = null;
    let planAction = null;
    let logDay = 0;
    let clue = 'repeat';
    let highlightClue = false;
    let actual = null;
    let frame = 0;
    let animationSeen = false;
    let revealedDays = -1;
    const date = index => days[index % 7];
    const zh = () => Lab.lang === 'zh';
    const list = items => new Intl.ListFormat(zh() ? 'zh-CN' : 'en', { style: 'short', type: 'conjunction' }).format(items);
    const minutes = value => zh() ? `${value} 分钟` : `${value} min`;
    const write = (id, message) => {
      const node = byId(id);
      const text = L(message);
      if (node.textContent !== text) node.textContent = text;
    };
    const draw = WalkingTrail(byId('trail-art'), log);
    function plainText(html) {
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent.trim();
    }
    const fixedText = [...document.querySelectorAll('.walk-hero [data-zh], main [data-zh], #log-totals [data-zh-html]')].map(node => {
      if (node.dataset.zh) return pair(node.dataset.en ?? node.textContent.trim(), node.dataset.zh.trim());
      return pair(plainText(node.dataset.enHtml ?? node.innerHTML), plainText(node.dataset.zhHtml));
    });
    const logButtons = [];
    const planButtons = [];
    const toolButtons = new Map();

    function makeDay(parent, selected) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'walk-day';
      button.insertAdjacentHTML('beforeend', '<span class="walk-day-name"></span><span class="walk-day-mark" aria-hidden="true"></span>');
      button.addEventListener('click', selected);
      parent.append(button);
      return button;
    }

    function setupLog() {
      weekNames.forEach((_, w) => {
        const row = document.createElement('div');
        row.className = 'walk-week';
        const label = document.createElement('p');
        label.className = 'walk-week-label';
        label.id = `week-label-${w}`;
        const grid = document.createElement('div');
        grid.className = 'walk-days';
        grid.setAttribute('role', 'group');
        grid.setAttribute('aria-labelledby', label.id);
        row.append(label, grid);
        byId('log-weeks').append(row);
        days.forEach((_, d) => logButtons.push(makeDay(grid, () => {
          selectLogDay(w * 7 + d);
        })));
      });
    }

    function renderLog() {
      weekNames.forEach((name, i) => write(`week-label-${i}`, name));
      logButtons.forEach((button, index) => {
        const entry = log.find(item => item.day === index);
        const state = entry?.state || 'off';
        button.dataset.state = state;
        button.children[0].textContent = L(shortDays[index % 7]);
        button.children[1].textContent = symbols[state];
        button.setAttribute('aria-label', `${L(date(index))}. ${entry ? minutes(entry.minutes) + '. ' : ''}${L(logNotes[state])}`);
        button.setAttribute('aria-pressed', index === logDay);
        button.toggleAttribute('data-clue-match', highlightClue && clues[clue].entries.includes(index));
      });
      const entry = log.find(item => item.day === logDay);
      const selectedDate = [L(weekNames[Math.floor(logDay / 7)]), L(date(logDay))].join(' · ');
      write('log-date', entry ? `${selectedDate} · ${minutes(entry.minutes)}` : selectedDate);
      byId('trail-day').value = logDay + 1;
      byId('trail-day').setAttribute('aria-valuetext', selectedDate);
      write('log-note', logNotes[entry?.state || 'off']);
    }

    function renderClue() {
      const entries = clues[clue].entries.map(index => {
        const entry = log.find(item => item.day === index);
        const item = document.createElement('li');
        const heading = document.createElement('strong');
        heading.dataset.noread = '';
        heading.textContent = [L(weekNames[Math.floor(index / 7)]), L(date(index)), minutes(entry.minutes)].join(' · ');
        const note = document.createElement('span');
        note.textContent = L(logNotes[entry.state]);
        item.append(heading, note);
        return item;
      });
      byId('clue-entries').replaceChildren(...entries);
      write('clue-detail', clues[clue].note);
      document.querySelectorAll('[data-clue]').forEach(button => button.setAttribute('aria-pressed', button.dataset.clue === clue));
    }

    let trailProgress = 1;
    function showTrail(ratio) {
      trailProgress = ratio;
      const active = highlightClue ? clues[clue].entries : [logDay];
      draw(ratio, log.flatMap(({ day }, i) => active.includes(day) ? [i] : []));
      const shown = Math.floor(ratio * logButtons.length);
      if (shown === revealedDays) return;
      revealedDays = shown;
      logButtons.forEach((button, index) => button.toggleAttribute('data-pending', index >= shown));
    }

    function finishAnimation(ratio = 1) {
      animationSeen = true;
      cancelAnimationFrame(frame);
      frame = 0;
      renderLog();
      showTrail(ratio);
    }

    function selectLogDay(index, scrub = false) {
      logDay = index;
      highlightClue = false;
      finishAnimation(scrub && !reduced.matches ? (index + 1) / 14 : 1);
    }

    function playTrail() {
      if (reduced.matches) return finishAnimation();
      animationSeen = true;
      cancelAnimationFrame(frame);
      showTrail(0);
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, (now - start) / 2950);
        showTrail(1 - (1 - progress) ** 1.25);
        frame = progress < 1 ? requestAnimationFrame(tick) : 0;
      }
      frame = requestAnimationFrame(tick);
    }

    function stateOf({ planned, tutor, evening, rain, backup }) {
      if (!planned) return 'off';
      if (tutor && !evening) return 'tutor';
      if (rain) return backup ? 'indoor' : 'storm';
      return evening ? 'evening' : 'open';
    }

    function openSlots(entries) {
      return entries.filter(day => ['open', 'evening', 'indoor'].includes(stateOf(day))).length;
    }

    function planNote(index, state) {
      if (index >= 5 && state === 'tutor') return planNotes.weekendTutor;
      if (index >= 5 && state === 'open') return planNotes.weekendOpen;
      return planNotes[state];
    }

    function updateCounter(prefix, entries) {
      const planned = entries.filter(day => day.planned);
      const open = openSlots(planned);
      write(`${prefix}-count`, zh() ? `${planned.length} 次安排，${open} 次可走` : `${open} of ${planned.length} open`);
      const meter = byId(`${prefix}-meter`);
      for (let i = 0; i < 7; i++) {
        meter.children[i].hidden = i >= planned.length;
        meter.children[i].toggleAttribute('data-open', i < planned.length && openSlots([planned[i]]) === 1);
      }
    }

    function renderPlan() {
      const original = originalDays.map(index => ({ ...week[index], planned: true, evening: false, backup: false }));
      updateCounter('original', original);
      updateCounter('draft', week);
      byId('inspect').setAttribute('aria-pressed', !tool);
      for (const [key, button] of toolButtons) {
        button.lastElementChild.textContent = L(tools[key].label);
        button.setAttribute('aria-pressed', key === tool);
      }
      planButtons.forEach((button, index) => {
        const day = week[index];
        const state = stateOf(day);
        const cards = Object.entries(tools).filter(([key]) => day[key]).map(([, card]) => L(card.label));
        const detail = [L(days[index]), L(planNote(index, state)), ...cards].join(' · ');
        button.dataset.state = state;
        button.children[0].textContent = L(shortDays[index]);
        button.children[1].textContent = symbols[state];
        button.children[2].textContent = Object.entries(tools).filter(([key]) => day[key]).map(([, card]) => card.icon).join(' ');
        button.setAttribute('aria-label', detail);
        button.setAttribute('aria-pressed', index === planDay);
        button.title = detail;
      });
      const day = week[planDay];
      const cards = Object.entries(tools).filter(([key]) => day[key]).map(([, card]) => L(card.label));
      write('plan-date', [L(days[planDay]), ...cards].join(' · '));
      write('plan-note', planNote(planDay, stateOf(day)));
      write('plan-action', planAction || (tool ? copy.switchTool : ''));
      write('toggle-slot', day.planned ? copy.remove : copy.add);
      renderGoal();
    }

    function renderGoal() {
      const afterSchool = week.flatMap((day, i) => i < 5 && day.planned && !day.evening ? [L(days[i])] : []);
      const afternoons = week.flatMap((day, i) => i >= 5 && day.planned && !day.evening ? [L(days[i])] : []);
      const afterDinner = week.flatMap((day, i) => day.planned && day.evening ? [L(days[i])] : []);
      const times = [[copy.afterSchool, afterSchool], [copy.afternoon, afternoons], [copy.afterDinner, afterDinner]].flatMap(([label, dates]) =>
        dates.length ? [zh() ? `${list(dates)}${L(label)}` : `${L(label)} on ${list(dates)}`] : []);
      const backups = week.flatMap((day, i) => day.planned && day.backup ? [L(days[i])] : []);
      const goal = Number(byId('goal-minutes').value);
      write('goal-when', times.length ? times.join(zh() ? '；' : ' · ') : copy.noTime);
      write('goal-where', times.length ? copy.park : copy.noRoute);
      write('goal-backup', backups.length ? (zh() ? `${list(backups)}：${L(copy.inside)}` : `${L(copy.inside)} on ${list(backups)}`) : copy.noBackup);
      write('time-evidence', week[2].planned && week[2].evening ? copy.moved : copy.timeClue);
      write('rain-evidence', week[4].planned && week[4].backup ? copy.addedBackup : copy.rainyClue);
      write('goal-value', minutes(goal));
      write('actual-value', minutes(byId('actual-minutes').value));
      byId('goal-minutes').setAttribute('aria-valuetext', minutes(goal));
      byId('actual-minutes').setAttribute('aria-valuetext', minutes(byId('actual-minutes').value));
      const preview = Number(byId('actual-minutes').value);
      const mondayPlanned = week[0].planned;
      write('comparison-goal', mondayPlanned ? minutes(goal) : copy.noTarget);
      write('comparison-actual', minutes(preview));
      byId('goal-bar').style.width = mondayPlanned ? `${goal * 5}%` : '0%';
      byId('actual-bar').style.width = `${preview * 5}%`;
      const difference = mondayPlanned && actual !== null ? actual - goal : 0;
      write('practice-note', actual === null ? copy.clear : actual === 0 ? copy.zero :
        !mondayPlanned ? copy.unplanned : difference === 0 ? copy.same : copy.logged);
      let result = '';
      if (actual !== null) {
        result = zh() ? `已记录 ${minutes(actual)}。` : `${minutes(actual)} recorded.`;
        if (difference) {
          result += zh() ? ` 比目标${difference > 0 ? '多' : '少'} ${minutes(Math.abs(difference))}。` :
            ` ${minutes(Math.abs(difference))} ${difference > 0 ? 'above' : 'below'} the target.`;
        }
      }
      write('practice-result', result);
    }

    function chooseDay(index, pickedTool = tool) {
      planDay = index;
      planAction = null;
      if (pickedTool) {
        week[index][pickedTool] = !week[index][pickedTool];
        planAction = week[index][pickedTool] ? copy.addedCard : copy.removedCard;
      }
      renderPlan();
    }

    function setupTool(button, key) {
      let drag = null;
      let dragged = false;
      const dayAt = event => document.elementFromPoint(event.clientX, event.clientY)?.closest('#plan-days .walk-day');
      button.addEventListener('click', event => {
        if (dragged && event.detail) return;
        tool = key === tool ? null : key;
        planAction = null;
        renderPlan();
      });
      button.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        dragged = false;
        const controller = new AbortController();
        drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY, target: null, ghost: null, controller };
        const options = { signal: controller.signal };
        document.addEventListener('pointermove', moveDrag, options);
        document.addEventListener('pointerup', endDrag, options);
        document.addEventListener('pointercancel', endDrag, options);
        window.addEventListener('blur', endDrag, options);
      });
      button.addEventListener('touchmove', event => {
        if (drag?.ghost && event.cancelable) event.preventDefault();
      }, { passive: false });
      function moveDrag(event) {
        if (drag?.pointer !== event.pointerId) return;
        if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
        if (!drag.ghost) {
          drag.ghost = button.cloneNode(true);
          drag.ghost.classList.add('walk-drag');
          drag.ghost.setAttribute('aria-hidden', 'true');
          drag.ghost.tabIndex = -1;
          document.body.append(drag.ghost);
        }
        drag.ghost.style.left = `${event.clientX + 9}px`;
        drag.ghost.style.top = `${event.clientY + 9}px`;
        drag.target?.removeAttribute('data-drop-target');
        drag.target = dayAt(event);
        drag.target?.setAttribute('data-drop-target', '');
      }
      function endDrag(event) {
        if (event.type !== 'blur' && drag.pointer !== event.pointerId) return;
        if (drag.ghost) {
          dragged = true;
          drag.ghost.remove();
          drag.target?.removeAttribute('data-drop-target');
          const target = event.type === 'pointerup' && dayAt(event);
          if (target) {
            tool = null;
            chooseDay(planButtons.indexOf(target), key);
          } else {
            planAction = copy.dropHint;
            renderPlan();
          }
        }
        drag.controller.abort();
        drag = null;
      }
    }

    function speakLive(fields) {
      const lines = fields.map(id => {
        const clean = byId(id).cloneNode(true);
        clean.querySelectorAll('rt, rp').forEach(node => node.remove());
        return clean.textContent;
      }).filter(line => line.trim());
      const utterance = new SpeechSynthesisUtterance(lines.join(zh() ? '。' : '. '));
      utterance.lang = zh() ? 'zh-CN' : 'en-US';
      const voice = Lab.voiceFor(Lab.lang);
      if (voice) utterance.voice = voice;
      utterance.rate = Math.min(1.6, Math.max(.5, Lab.speakRate()));
      Lab.stopSpeech();
      speechSynthesis.speak(utterance);
    }

    setupLog();
    const planGrid = byId('plan-days');
    days.forEach((_, index) => {
      const button = makeDay(planGrid, () => chooseDay(index));
      button.insertAdjacentHTML('beforeend', '<span class="walk-day-cards" aria-hidden="true"></span>');
      planButtons.push(button);
    });
    for (const key of ['original', 'draft']) {
      byId(`${key}-meter`).append(...days.map(() => document.createElement('i')));
    }
    for (const [key, card] of Object.entries(tools)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'walk-tool';
      button.dataset.tool = key;
      button.innerHTML = `<span class="walk-day-mark" aria-hidden="true">${card.icon}</span><span></span>`;
      byId('plan-tools').append(button);
      toolButtons.set(key, button);
      setupTool(button, key);
    }
    document.querySelectorAll('[data-clue], [data-source-clue]').forEach(control => control.addEventListener('click', () => {
      clue = control.dataset.clue || control.dataset.sourceClue;
      logDay = clues[clue].entries[0];
      highlightClue = true;
      finishAnimation();
      renderClue();
      if (control.dataset.sourceClue) byId('walk-stage').focus({ preventScroll: true });
    }));
    byId('trail-day').addEventListener('input', event => selectLogDay(Number(event.target.value) - 1, true));
    byId('replay').addEventListener('click', playTrail);
    byId('inspect').addEventListener('click', () => { tool = null; planAction = null; renderPlan(); });
    byId('reset-plan').addEventListener('click', () => {
      week = makeWeek();
      tool = null;
      planDay = 2;
      planAction = copy.resetPlan;
      renderPlan();
    });
    byId('toggle-slot').addEventListener('click', () => {
      week[planDay].planned = !week[planDay].planned;
      planAction = null;
      renderPlan();
    });
    for (const id of ['goal-minutes', 'actual-minutes']) byId(id).addEventListener('input', renderGoal);
    byId('record-entry').addEventListener('click', () => { actual = Number(byId('actual-minutes').value); renderGoal(); });
    byId('clear-entry').addEventListener('click', () => { actual = null; renderGoal(); });
    const readers = {
      'listen-log': ['log-date', 'log-note'],
      'listen-forecast': ['original-label', 'original-count', 'draft-label', 'draft-count', 'plan-date', 'plan-note', 'plan-action'],
      'listen-live': ['goal-when', 'goal-where', 'goal-backup', 'goal-value', 'practice-note', 'practice-result']
    };
    for (const [id, fields] of Object.entries(readers)) {
      byId(id).hidden = !window.speechSynthesis || !window.SpeechSynthesisUtterance;
      byId(id).addEventListener('click', () => speakLive(fields));
    }
    reduced.addEventListener('change', () => {
      byId('replay').hidden = reduced.matches;
      if (reduced.matches) finishAnimation();
    });
    byId('replay').hidden = reduced.matches;
    if (window.IntersectionObserver) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!animationSeen) playTrail();
      }, { threshold: .3 });
      observer.observe(byId('trail-art'));
    } else playTrail();

    const quizHost = byId('walk-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const prompt = quizHost.querySelector('.qtext');
    const next = quizHost.querySelector('.qnext');
    const feedback = quizHost.querySelector('.feedback');
    const explanation = quizHost.querySelector('.explain');
    prompt.tabIndex = -1;
    const quizStatus = document.createElement('div');
    quizStatus.setAttribute('role', 'status');
    quizStatus.setAttribute('aria-atomic', 'true');
    feedback.before(quizStatus);
    quizStatus.append(feedback, explanation);
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')?.disabled && event.detail === 0) next.focus();
      if (event.target === next) prompt.focus();
    });
    Lab.onLang(() => {
      renderLog();
      renderClue();
      showTrail(trailProgress);
      renderPlan();
      for (const [id, label] of [['listen-log', copy.listenLog], ['listen-forecast', copy.listenForecast]]) {
        byId(id).setAttribute('aria-label', L(label));
        byId(id).title = L(label);
      }
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', pair('Read-aloud settings', '朗读设置')]]) {
        const control = document.querySelector(selector);
        control?.setAttribute('aria-label', L(label));
        control?.setAttribute('title', L(label));
      }
      byId('walk-photo').alt = L(copy.photo);
      const standard = document.querySelector('.lab-footer > p');
      if (standard) standard.hidden = true;
    });

    const rows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    Lab.readAll(() => rows([
      ...fixedText, ...days, ...shortDays, ...weekNames, ...Object.values(logNotes), ...Object.values(planNotes),
      ...Object.values(copy), ...Object.values(tools).map(card => card.label), ...Object.values(clues).map(item => item.note),
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
    ]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(quiz.flatMap(({ q, options, explain, answer }) => [q, ...options, explain,
        pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)])));
    }
  });
})();
