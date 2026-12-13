(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({en, zh});
  const t = value => Lab.L(value);
  const setText = (node, value) => {
    const label = t(value);
    if (node.dataset.oralText !== label) {
      node.textContent = label;
      node.dataset.oralText = label;
    }
  };
  const stages = [
    pair('The lens shows tightly packed minerals in enamel, the hard coat of the crown.', '牙釉质是牙冠坚硬的外层。放大圈里，矿物质排列得很紧密。'),
    pair('Acid removes minerals first. Between snacks, saliva helps bring minerals back.', '酸会带走矿物质。两次进食之间，唾液能帮忙补回矿物质。'),
    pair('Repeated mineral loss can break the surface. The new gap is a cavity, a hole that needs dental care.', '反复脱矿可能使牙面破损，形成龋洞。出现龋洞后需要请牙医处理。')
  ];
  const dayLabels = [pair('Morning', '早晨'), pair('After a sweet snack', '吃过甜点'), pair('Evening', '晚上')];
  const careNotes = [
    pair('Gently brush the outer surfaces. Aim the bristles toward the line where tooth and gum meet.', '轻轻刷牙齿外侧。刷毛朝向牙齿与牙龈交界处。'),
    pair('Clean the inside surfaces too. Work along the gumline on the tongue side of the teeth.', '牙齿内侧也要刷到。沿着靠舌头这一侧的牙龈边缘清洁。'),
    pair('Brush the chewing surfaces of the back teeth. Follow the grooves where food can get stuck.', '刷到后牙的咀嚼面。留意容易卡住食物的凹沟。'),
    pair('Ease floss into a gap. Hug one tooth in a C shape and slide up and down. Repeat on the facing tooth.', '轻轻把牙线滑进牙缝。让牙线呈 C 形贴住一侧牙面，上下移动，再清洁另一侧。')
  ];
  const ui = {
    dayPlay: pair('Play the day', '播放一天的变化'),
    dayPause: pair('Pause the day', '暂停一天的变化'),
    longTerm: pair('Long-term view', '长期变化'),
    whiteSpot: pair('Repeated mineral loss can leave a chalky white patch while the surface is still intact.', '反复脱矿可能留下白垩色的斑块，这时牙面仍是完整的。'),
    carePlay: pair('Play tool motion', '播放工具动作'),
    carePause: pair('Pause tool motion', '暂停工具动作'),
    careStill: pair('Next tool view', '查看下一种清洁部位'),
    mor: pair('Morning cues', '早晨的时间点'),
    eve: pair('Evening cues', '晚上的时间点'),
    empty: pair('Open spot', '可放卡片'),
    done: pair('Done', '已完成'),
    missed: pair('Missed', '未完成'),
    replay: pair('Play the week', '播放一周记录'),
    stop: pair('Pause the week', '暂停播放'),
    next: pair('Advance one day', '查看下一天'),
    ordinary: pair('All three actions already fit on this day. Tuesday and Friday show two different obstacles.', '这一天原本就能做完三项。周二和周五各有一种障碍。'),
    practiceBlocked: pair('At lights out, the sink is busy on both practice nights. Try an earlier evening cue.', '两次训练日临关灯时都用不了洗手台。试试把晚间清洁提前。'),
    practiceImproved: pair('The earlier cue gives Lin time at the sink on both practice nights.', '提前安排后，两次训练日都有时间用洗手台了。'),
    rideBlocked: pair('Leaving early cuts out the last trip to the sink. Try brushing right after washing up.', '提前出门，临走前就来不及去洗手台了。试试洗完脸就刷牙。'),
    rideImproved: pair('Brushing right after washing up fits before the early ride.', '洗完脸就刷牙，车提前来接也来得及。'),
    drawerBlocked: pair('The sink is free. Try putting the floss where Lin can see it.', '洗手台空着。试试把牙线放到小林看得见的地方。'),
    drawerImproved: pair('Lin sees the floss by the toothpaste and remembers to use it.', '小林看到牙膏旁的牙线，就想起来用。'),
    lampBlocked: pair('Lin has time to brush and gets distracted. Try a note beside the reading lamp.', '小林有时间刷牙，却看书看忘了。试试在台灯旁贴便签。'),
    lampImproved: pair('The note catches Lin’s eye by the reading lamp, so Lin remembers to brush.', '小林看到台灯旁的便签，就想起来刷牙。'),
    placement: pair('Pick a cue for the selected card.', '选一个时间点放置卡片。'),
    flossEvening: pair('Lin keeps daily flossing in the evening. Pick any evening cue.', '小林把每天一次的牙线清洁放在晚上。任选一个晚间时间点。'),
    placed: pair('Cue set. Compare the selected day or explore the week above.', '已选好时间点。对照当天的结果，或回看上方的一周记录。'),
    resetPlan: pair('Original cues and reminders restored.', '时间点和提醒已恢复到原安排。'),
    packed: pair('The kit is ready. Move the evening care to a time with a sink.', '工具带齐了。把晚上的清洁活动挪到能用洗手台的时段。'),
    moved: pair('The sink will be free. Pack a brush, fluoride toothpaste and floss so Lin has the tools.', '到那时可以用洗手台。带上牙刷、含氟牙膏和牙线，小林就有工具了。'),
    travel: pair('Lin can brush at home in the morning. At night, the kit and the new cue make both actions possible.', '小林早上可以在家刷牙。晚上有护齿包，又换了时间点，刷牙和清洁牙缝都能安排上。'),
    blocked: pair('The morning brush fits at home. The usual evening cue falls during the trip, and the kit is still at home.', '早上可以在家刷牙。平时的晚间习惯碰上了赶路，护齿工具也还在家。'),
    video: pair('NIDCR video about tooth decay (English)', '美国国立牙科与颅颌面研究所龋病视频（英语）')
  };
  const habits = {
    brush: {
      label: pair('Brush', '刷牙'),
      note: pair('Brush twice, once in the morning and once at night. Use fluoride toothpaste and take at least two minutes each time.', '早晚各刷一次。用含氟牙膏，每次刷至少两分钟。'),
      icon: '<path d="M3 19 15 7M13 5l2-2m0 4 4-4m-2 6 4-4m-2 6 2-2" />'
    },
    floss: {
      label: pair('Clean between teeth', '清洁牙缝'),
      note: pair('Clean between teeth once a day. Lin uses floss and curves it around each side of the gap.', '每天清洁一次牙缝。小林用牙线，分别贴住牙缝两侧的牙面清洁。'),
      icon: '<path d="M5 8c0-4 14-4 14 0v10c0 3-14 3-14 0zm0 2h14m-9-2V3c2-2 6 0 8-1" />'
    }
  };
  const actionLabels = {
    morning: pair('Morning brush', '早晨刷牙'),
    night: pair('Night brush', '晚上刷牙'),
    floss: pair('Between teeth', '清洁牙缝')
  };
  const anchors = {
    wash: pair('After washing up', '洗脸后'),
    leave: pair('Before leaving home', '出门前'),
    dinner: pair('After dinner', '晚饭后'),
    pajamas: pair('After putting on pajamas', '换睡衣后'),
    lights: pair('Just before lights out', '临关灯前')
  };
  const groups = [
    {name: ui.mor, icon: '☀', keys: ['wash', 'leave']},
    {name: ui.eve, icon: '☾', keys: ['dinner', 'pajamas', 'lights']}
  ];
  const reminders = {
    brush: [pair('Usual setup', '照常摆放'), pair('Note by the lamp', '台灯旁贴便签')],
    floss: [pair('Keep it in the drawer', '牙线放在抽屉里'), pair('Set it by the toothpaste', '牙线放在牙膏旁')]
  };
  const stories = {
    regular: pair('An ordinary day. Lin has time to use the sink in the morning and evening.', '这是平常的一天。小林早晚都有空用洗手台。'),
    practice: pair('On practice days, dinner is Lin’s last food. The sink is free after dinner and after changing into pajamas. Another person needs it at lights out.', '训练日，晚饭是小林当天最后一次进食。晚饭后和换睡衣后都能用洗手台。快关灯时，家人要用洗手台。'),
    drawer: pair('Lin forgets the floss when it’s in the drawer. Lin notices it when it sits by the toothpaste.', '牙线放在抽屉里，小林就忘了用。把牙线放到牙膏旁，小林就能看见。'),
    ride: pair('A ride comes early, right after Lin washes up. There’s time to brush then, but no last trip to the sink.', '接小林的车提前到了。洗完脸还来得及刷牙，但临出门就没空再去洗手台了。'),
    lamp: pair('Lin gets caught up in a book after dinner and forgets to brush. A note by the lamp helps.', '晚饭后，小林看书入了迷，忘了刷牙。台灯旁的便签能提醒小林。')
  };
  const days = [
    {short: pair('Mon', '周一'), name: pair('Monday', '星期一'), event: 'regular'},
    {short: pair('Tue', '周二'), name: pair('Tuesday', '星期二'), event: 'practice'},
    {short: pair('Wed', '周三'), name: pair('Wednesday', '星期三'), event: 'drawer'},
    {short: pair('Thu', '周四'), name: pair('Thursday', '星期四'), event: 'practice'},
    {short: pair('Fri', '周五'), name: pair('Friday', '星期五'), event: 'ride'},
    {short: pair('Sat', '周六'), name: pair('Saturday', '星期六'), event: 'regular'},
    {short: pair('Sun', '周日'), name: pair('Sunday', '星期日'), event: 'lamp'}
  ];
  const original = {morning: 'leave', night: 'lights', floss: 'lights', brushReminder: 0, flossReminder: 0};
  const plan = {...original};
  const art = window.OralArt;
  let enamelProgress = 0;
  let enamelCavity = false;
  let enamelSpot = false;
  let enamelPlaying = !art.reduced.matches;
  let zone = 0;
  let carePlaying = !art.reduced.matches;
  let selected = 'brush';
  let placement = ui.placement;
  let day = 1;
  let weekTimer = 0;
  let packed = false;
  let moved = false;

  function renderEnamel() {
    const stage = enamelCavity ? 2 : enamelProgress >= 29 && enamelProgress <= 80 ? 1 : 0;
    const slider = $('#enamel-day');
    slider.value = Math.round(enamelProgress);
    const phase = dayLabels[enamelProgress < 29 ? 0 : enamelProgress <= 65 ? 1 : 2];
    const value = t(phase) + ' · ' + slider.value + '%';
    slider.setAttribute('aria-valuetext', value);
    setText($('#enamel-value'), enamelCavity || enamelSpot ? ui.longTerm : value);
    const view = enamelCavity ? 2 : enamelSpot ? 1 : enamelProgress === 0 && !enamelPlaying ? 0 : -1;
    $$('[data-stage]').forEach(button => button.setAttribute('aria-pressed', +button.dataset.stage === view));
    setText($('#enamel-note'), enamelSpot ? ui.whiteSpot : stages[stage]);
    const play = $('#enamel-play');
    play.hidden = art.reduced.matches;
    setText(play, enamelPlaying ? ui.dayPause : ui.dayPlay);
  }

  function renderCare() {
    $$('[data-zone]').forEach(button => button.setAttribute('aria-pressed', +button.dataset.zone === zone));
    setText($('#care-note'), careNotes[zone]);
    setText($('#care-play'), art.reduced.matches ? ui.careStill : carePlaying ? ui.carePause : ui.carePlay);
  }

  function targetAction(key, card) {
    if (groups[0].keys.includes(key)) return card === 'brush' ? 'morning' : null;
    return card === 'brush' ? 'night' : 'floss';
  }

  function buildPlanner() {
    for (const [key, habit] of Object.entries(habits)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'oral-btn';
      button.dataset.habit = key;
      button.draggable = true;
      button.innerHTML = `<span class="oral-tool-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${habit.icon}</svg></span><span></span>`;
      button.addEventListener('click', () => { selected = key; placement = key === 'floss' ? ui.flossEvening : ui.placement; renderPlan(); });
      button.addEventListener('dragstart', event => {
        selected = key;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('application/x-oral-habit', key);
        renderPlan();
      });
      button.addEventListener('dragend', () => $$('[data-drop]').forEach(target => delete target.dataset.drop));
      $('#habit-cards').append(button);
    }
    for (const group of groups) {
      const wrap = document.createElement('div');
      wrap.className = 'oral-anchor-group';
      wrap.innerHTML = `<h4><span aria-hidden="true">${group.icon} </span><span></span></h4><div class="oral-anchor-row"></div>`;
      const row = wrap.lastElementChild;
      row.style.setProperty('--slots', group.keys.length);
      for (const key of group.keys) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'oral-anchor';
        button.dataset.anchor = key;
        button.innerHTML = '<span></span><span class="oral-anchor-actions" data-noread></span>';
        button.addEventListener('click', () => place(key, selected));
        button.addEventListener('dragover', event => {
          if (!targetAction(key, selected) || !event.dataTransfer.types.includes('application/x-oral-habit')) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
          button.dataset.drop = 'true';
        });
        button.addEventListener('dragleave', () => { delete button.dataset.drop; });
        button.addEventListener('drop', event => {
          event.preventDefault();
          delete button.dataset.drop;
          const card = event.dataTransfer.getData('application/x-oral-habit');
          if (Object.hasOwn(habits, card)) place(key, card);
        });
        row.append(button);
      }
      $('#anchor-grid').append(wrap);
    }
    for (const [index] of days.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'oral-week-day';
      button.innerHTML = '<span></span><span class="oral-marks" aria-hidden="true"></span>';
      button.addEventListener('click', () => { stopWeek(); day = index; renderWeek(); });
      $('#week-grid').append(button);
    }
    for (const key of Object.keys(reminders)) {
      const select = $(`#${key}-reminder`);
      reminders[key].forEach((_, index) => select.add(new Option('', index)));
      select.addEventListener('change', () => {
        plan[`${key}Reminder`] = +select.value;
        renderWeek();
      });
    }
  }

  function place(key, card) {
    const action = targetAction(key, card);
    if (!action) return;
    plan[action] = key;
    placement = ui.placed;
    renderPlan();
    renderWeek();
  }

  function renderPlan() {
    $$('[data-habit]').forEach(button => {
      const key = button.dataset.habit;
      setText(button.lastElementChild, habits[key].label);
      button.setAttribute('aria-pressed', key === selected);
    });
    $$('.oral-anchor-group h4 span:last-child').forEach((label, index) => setText(label, groups[index].name));
    $$('[data-anchor]').forEach(button => {
      const key = button.dataset.anchor;
      const present = Object.keys(actionLabels).filter(action => plan[action] === key);
      setText(button.firstElementChild, anchors[key]);
      button.lastElementChild.replaceChildren(...(present.length ? present.map(action => actionLabels[action]) : [ui.empty]).map(label => {
        const chip = document.createElement('span');
        chip.textContent = t(label);
        return chip;
      }));
      button.setAttribute('aria-disabled', !targetAction(key, selected));
      button.setAttribute('aria-pressed', present.includes(targetAction(key, selected)));
    });
    for (const key of Object.keys(reminders)) {
      const select = $(`#${key}-reminder`);
      [...select.options].forEach((option, index) => setText(option, reminders[key][index]));
      select.value = plan[`${key}Reminder`];
    }
    setText($('#plan-feedback'), placement);
  }

  // The fictional week is held fixed so students can isolate what one edit changes.
  function outcomes(schedule, event) {
    return {
      morning: event !== 'ride' || schedule.morning === 'wash',
      night: (event !== 'practice' || schedule.night !== 'lights') && (event !== 'lamp' || !!schedule.brushReminder),
      floss: (event !== 'practice' || schedule.floss !== 'lights') && (event !== 'drawer' || !!schedule.flossReminder)
    };
  }
  const count = result => Object.values(result).filter(Boolean).length;
  const total = schedule => days.reduce((sum, entry) => sum + count(outcomes(schedule, entry.event)), 0);

  function showResults(list, result) {
    list.replaceChildren();
    for (const [action, done] of Object.entries(result)) {
      const item = document.createElement('li');
      const mark = document.createElement('b');
      mark.className = done ? 'oral-done' : 'oral-missed';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = done ? '✓ ' : '· ';
      const name = document.createElement('span');
      const status = document.createElement('span');
      name.textContent = t(actionLabels[action]);
      status.textContent = t(done ? ui.done : ui.missed);
      item.append(mark, name, ' · ', status);
      list.append(item);
    }
  }

  function renderWeek() {
    $$('.oral-week-day').forEach((button, index) => {
      const entry = days[index];
      const result = outcomes(plan, entry.event);
      setText(button.firstElementChild, entry.short);
      button.lastElementChild.innerHTML = Object.values(result).map(done =>
        done ? '<span class="oral-done">✓</span>' : '<span class="oral-missed">·</span>'
      ).join('');
      button.setAttribute('aria-pressed', index === day);
      button.setAttribute('aria-label', t(entry.name));
    });
    const entry = days[day];
    setText($('#day-name'), entry.name);
    setText($('#day-story'), stories[entry.event]);
    showResults($('#original-actions'), outcomes(original, entry.event));
    showResults($('#draft-actions'), outcomes(plan, entry.event));
    $('#total-original').value = total(original) + ' / 21';
    $('#total-draft').value = total(plan) + ' / 21';
    setText($('#week-play'), art.reduced.matches ? ui.next : weekTimer ? ui.stop : ui.replay);
    const before = count(outcomes(original, entry.event));
    const after = count(outcomes(plan, entry.event));
    setText($('#plan-day'), entry.name);
    setText($('#plan-count'), `${before} → ${after} / 3`);
    const improved = after > before;
    const feedback = {
      regular: ui.ordinary,
      practice: improved ? ui.practiceImproved : ui.practiceBlocked,
      ride: improved ? ui.rideImproved : ui.rideBlocked,
      drawer: improved ? ui.drawerImproved : ui.drawerBlocked,
      lamp: improved ? ui.lampImproved : ui.lampBlocked
    };
    setText($('#week-insight'), feedback[entry.event]);
  }

  function stopWeek() {
    clearInterval(weekTimer);
    weekTimer = 0;
  }

  function playWeek() {
    if (art.reduced.matches) {
      day = (day + 1) % days.length;
    } else if (weekTimer) {
      stopWeek();
    } else {
      day = 0;
      weekTimer = setInterval(() => {
        day++;
        if (day === days.length - 1) stopWeek();
        renderWeek();
      }, 900);
    }
    renderWeek();
  }

  function renderTravel() {
    $('#travel-pack').setAttribute('aria-pressed', packed);
    $('#travel-cue').setAttribute('aria-pressed', moved);
    $('.oral-trip-map > div:last-child').classList.toggle('oral-arrival-ready', packed && moved);
    $('#travel-ready').hidden = !(packed && moved);
    setText($('#travel-feedback'), packed && moved ? ui.travel : packed ? ui.packed : moved ? ui.moved : ui.blocked);
  }

  function readCard() {
    const keys = selected === 'brush' ? ['morning', 'night'] : ['floss'];
    const parts = [habits[selected].note, ...keys.flatMap(key => [actionLabels[key], anchors[plan[key]]])];
    const next = index => {
      if (parts[index]) Lab.speak(t(parts[index]), {onend: ok => { if (ok) next(index + 1); }});
    };
    next(0);
  }

  function readDay() {
    stopWeek();
    renderWeek();
    const entry = days[day];
    const end = Lab.lang === 'zh' ? '。' : '. ';
    const separator = Lab.lang === 'zh' ? '，' : ', ';
    const report = results => Object.entries(results).map(([key, value]) => t(actionLabels[key]) + separator + t(value ? ui.done : ui.missed)).join(end);
    const live = t(entry.name) + end + t(stories[entry.event]) + ' ' + $('#original-label').textContent + end +
      report(outcomes(original, entry.event)) + end + $('#draft-label').textContent + end + report(outcomes(plan, entry.event)) + end;
    Lab.speak(live);
  }

  const quiz = [
    {
      q: pair('What is enamel?', '牙釉质是什么？'),
      options: [pair('The hard outer layer of a tooth’s crown', '牙冠坚硬的外层'), pair('A sticky film of bacteria', '黏在牙上的细菌薄膜'), pair('The space between two teeth', '两颗牙之间的缝隙')],
      explain: pair('Enamel covers the visible crown. Acids made by plaque bacteria can remove minerals from it.', '牙釉质覆盖着看得见的牙冠。牙菌斑里的细菌产酸，酸会带走牙釉质里的矿物质。')
    },
    {
      q: pair('A picture shows an early white spot and an intact enamel surface. What can the spot suggest?', '图中牙釉质表面完整，却有一块白斑。白斑可能提示什么？'),
      options: [pair('Some minerals have been lost', '有些矿物质已经流失'), pair('The tooth must have a deep hole', '牙齿一定已经有很深的洞'), pair('The pulp is growing outside the tooth', '牙髓长到了牙齿外面')],
      explain: pair('An early white spot can signal mineral loss. Saliva and fluoride can help restore minerals before a cavity forms.', '白斑可能是早期脱矿的线索。龋洞形成之前，唾液和氟化物有助于补回矿物质。')
    },
    {
      q: pair('A cavity has already formed. What is a sensible next step?', '已经形成龋洞了，接下来怎么做比较合适？'),
      options: [pair('Ask a dentist to check and care for it', '请牙医检查并处理'), pair('Expect the hole to close after one brushing', '等着刷一次牙就把洞补上'), pair('Wait and see if the hole disappears on its own', '等牙洞自己消失')],
      explain: pair('A cavity is a break in the tooth. A dentist can assess it and recommend treatment.', '龋洞意味着牙齿已破损。牙医可以评估情况，并建议合适的处理方法。')
    },
    {
      q: pair('What is the daily brushing plan in Lin’s routine?', '小林每天的刷牙计划是什么？'),
      options: [pair('Morning and night with fluoride toothpaste, at least two minutes each time', '早晚用含氟牙膏刷牙，每次至少两分钟'), pair('One long brush every other day', '隔一天刷一次，每次多刷一会儿'), pair('A quick brush only on nights when there is time', '晚上有空才快速刷一下')],
      explain: pair('Brushing twice a day removes plaque regularly. Fluoride toothpaste helps protect enamel.', '每天刷牙两次，能定期清除牙菌斑。含氟牙膏有助于保护牙釉质。')
    },
    {
      q: pair('Why does Lin clean between teeth as well as brushing?', '小林刷牙之外，为什么还要清洁牙缝？'),
      options: [pair('A brush may miss plaque in tight gaps', '牙刷可能刷不到窄牙缝里的牙菌斑'), pair('Floss lets Lin skip the inner surfaces', '用了牙线就可以不刷内侧牙面'), pair('Floss fills small holes in teeth', '牙线能补上小龋洞')],
      explain: pair('Floss reaches the sides of teeth in narrow gaps. Curve it around each tooth gently.', '牙线能清洁窄牙缝两侧的牙面。使用时轻轻把线弯成 C 形，贴住牙面。')
    },
    {
      q: pair('The sink is busy at lights out on both practice nights. Which edit addresses that pattern?', '两次训练日临关灯前，洗手台都有人用。哪种调整能解决反复出现的冲突？'),
      options: [pair('Use the free sink after changing into pajamas', '改到换好睡衣后，用空着的洗手台'), pair('Leave a note to use the sink at the same busy time', '贴便签提醒自己在同一个繁忙时段去洗手台'), pair('Move only Friday’s morning brush', '只调整周五早晨的刷牙时间')],
      explain: pair('Changing the evening cue makes room on both practice nights. Friday’s early ride is a different obstacle.', '提前晚上的时间点，两个训练日就都能腾出时间。周五提前来车是另一种障碍。')
    },
    {
      q: pair('Lin wants to see whether a floss reminder helps. What makes the comparison fair?', '小林想知道牙线提醒有没有用。怎样比较，才能看出提醒的效果？'),
      options: [pair('Change only the reminder and compare the same days', '只改提醒，再对照同样的几天'), pair('Change every cue and replay a different week', '改掉所有时间点，再播另一周'), pair('Count only the easiest days', '只数最容易完成的几天')],
      explain: pair('Keeping the week and cues fixed makes it easier to see which result the reminder changed.', '保持同一周和同样的时间点，更容易看出是哪项结果因提醒而改变。')
    },
    {
      q: pair('On the trip, the sink is free after arrival. What makes both evening actions possible?', '出门那天，到达后才有空的洗手台。怎样安排，才能做完晚上的两项清洁？'),
      options: [pair('Pack the supplies, then brush and clean between teeth after changing into pajamas at the destination', '带齐工具，到达后换好睡衣再刷牙和清洁牙缝'), pair('Keep the dinner cue even without a sink', '没有洗手台也坚持晚饭后做'), pair('Use the new cue and leave the kit at home', '换时间点，但把护齿包留在家里')],
      explain: pair('An available place, a cue and the right tools make the routine possible in a new setting.', '有可用的地点、有提示、也有合适的工具，换个地方照样能做。')
    }
  ].map(item => ({...item, answer: 0}));

  function registerSpeech() {
    const staticLabels = $$('[data-zh]').filter(node => !node.closest('#lab-nav,.lab-nav,footer')).map(node =>
      pair(node.dataset.en || node.textContent, node.dataset.zh));
    const templates = [
      ...staticLabels, ...stages, ...careNotes, ...dayLabels, ...Object.values(ui), ...Object.values(anchors),
      ...Object.values(actionLabels), ...Object.values(reminders).flat(), ...Object.values(stories),
      ...Object.values(habits).flatMap(habit => [habit.label, habit.note]), ...days.flatMap(day => [day.short, day.name]),
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏'),
      ...quiz.map(item => ({en: Lab.UI.wrong.en + item.options[item.answer].en, zh: Lab.UI.wrong.zh + item.options[item.answer].zh}))
    ];
    const rows = texts => texts.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
    Lab.readAll(() => rows(templates));
    // Quiz questions and options shuffle. Also register the bank when collecting all states.
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
  }

  Lab.ready(() => {
    const enamel = art.enamel($('#enamel-art'), () => enamelProgress, () => enamelPlaying, () => enamelCavity, () => enamelSpot, elapsed => {
      const old = Math.round(enamelProgress);
      enamelProgress = (enamelProgress + elapsed / 135) % 100;
      if (Math.round(enamelProgress) !== old) renderEnamel();
    });
    const care = art.care($('#care-art'), () => zone, () => carePlaying);
    const slider = $('#enamel-day');
    slider.addEventListener('focus', () => {
      enamelPlaying = false;
      renderEnamel();
      enamel.update();
    });
    slider.addEventListener('input', () => {
      enamelPlaying = false;
      enamelCavity = false;
      enamelSpot = false;
      enamelProgress = +slider.value;
      renderEnamel();
      enamel.update();
    });
    $$('[data-stage]').forEach(button => button.addEventListener('click', () => {
      enamelPlaying = false;
      enamelCavity = button.dataset.stage === '2';
      enamelSpot = button.dataset.stage === '1';
      if (!enamelCavity) enamelProgress = button.dataset.stage === '1' ? 51 : 0;
      renderEnamel();
      enamel.update();
    }));
    $('#enamel-play').addEventListener('click', () => {
      if (enamelCavity || enamelSpot) enamelProgress = 0;
      enamelCavity = false;
      enamelSpot = false;
      enamelPlaying = !enamelPlaying;
      renderEnamel();
      enamel.update();
    });
    $$('[data-zone]').forEach(button => button.addEventListener('click', () => {
      zone = +button.dataset.zone;
      renderCare();
      care.reset();
    }));
    $('#care-play').addEventListener('click', () => {
      if (art.reduced.matches) zone = (zone + 1) % careNotes.length;
      else carePlaying = !carePlaying;
      renderCare();
      care.update();
    });
    buildPlanner();
    $('#plan-reset').addEventListener('click', () => {
      Object.assign(plan, original);
      selected = 'brush';
      placement = ui.resetPlan;
      stopWeek();
      day = 1;
      renderPlan();
      renderWeek();
    });
    $('#week-play').addEventListener('click', playWeek);
    $('#listen-card').addEventListener('click', readCard);
    $('#listen-day').addEventListener('click', readDay);
    $('#travel-pack').addEventListener('click', () => { packed = !packed; renderTravel(); });
    $('#travel-cue').addEventListener('click', () => { moved = !moved; renderTravel(); });
    $('#load-video').addEventListener('click', () => {
      const player = document.createElement('iframe');
      player.src = 'https://www.youtube-nocookie.com/embed/OE-9E8Dj6wU?autoplay=1&cc_load_policy=1';
      player.title = t(ui.video);
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      $('#official-player').replaceChildren(player);
      player.focus();
    });
    art.reduced.addEventListener('change', () => {
      if (art.reduced.matches) { enamelPlaying = false; carePlaying = false; stopWeek(); }
      renderEnamel();
      enamel.update();
      renderCare();
      care.update();
      renderWeek();
    });
    const quizBox = $('#quiz');
    Lab.quiz(quizBox, quiz, {count: quiz.length});
    const question = $('.qtext');
    const feedback = $('.feedback');
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    const syncFeedback = () => { feedback.dataset.readPara = JSON.stringify(feedback.textContent ? [feedback.textContent] : []); };
    new MutationObserver(syncFeedback).observe(feedback, {childList: true});
    quizBox.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext').focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    // The lesson's curriculum panel already provides the fully localized standard and its sources.
    $('.lab-footer > p')?.remove();
    registerSpeech();
    Lab.onLang(() => {
      $$('[data-aria-zh]').forEach(node => {
        node.dataset.ariaEn ??= node.getAttribute('aria-label');
        node.setAttribute('aria-label', Lab.lang === 'zh' ? node.dataset.ariaZh : node.dataset.ariaEn);
      });
      const player = $('#official-player iframe');
      if (player) player.title = t(ui.video);
      $('.lab-voice').setAttribute('aria-label', t(pair('Read-aloud voice', '朗读声音')));
      $('.lab-theme').setAttribute('aria-label', t(Lab.UI.theme));
      $('.lab-theme').title = t(Lab.UI.theme);
      renderEnamel();
      renderCare();
      renderPlan();
      renderWeek();
      renderTravel();
    });
  });
})();
