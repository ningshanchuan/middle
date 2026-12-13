(() => {
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const rows = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);

  // Blocks are half-hours. The editable blocks and ten fixed hours always sum to one day.
  const activities = [
    { id: 'school', label: pair('School & travel', '上学和通勤'), start: 16, fixed: true },
    { id: 'outdoors', label: pair('Outdoor time', '户外活动'), start: 2 },
    { id: 'essentials', label: pair('Meals & getting ready', '吃饭和洗漱'), start: 4, fixed: true },
    { id: 'homework', label: pair('Homework', '作业'), start: 2 },
    { id: 'gaming', label: pair('Gaming', '玩游戏'), start: 7 },
    { id: 'winddown', label: pair('Screen-free wind-down', '睡前不看屏幕'), start: 1 },
    { id: 'sleep', label: pair('Sleep', '睡眠'), start: 16 }
  ];
  const defaultDay = Object.fromEntries(activities.map(item => [item.id, item.start]));
  const from = $('#eye-from');
  const to = $('#eye-to');
  const deadline = $('#eye-deadline');
  const moveResult = $('#eye-move-result');
  const goals = $('#eye-goals');
  const habitButtons = $('#eye-habits');
  const room = $('#eye-room');
  const deskStatus = $('#eye-desk-status');

  const messages = {
    ready: pair('The new plan starts with Maya’s original day.', '新安排先沿用小雨原来的作息。'),
    same: pair('Choose two different activities to move time between them.', '请选择两种不同的活动，才能挪动时间。'),
    empty: pair('That activity has no time left to move. Choose another one.', '这项活动已没有时间可以挪出。请换一项。'),
    reset: pair('Maya’s original day is restored. The deadline challenge is off.', '已恢复小雨原来的作息，并关闭截止时间挑战。'),
    normal: pair('On a usual day, Maya needs 60 minutes for homework.', '平常，小雨需要 60 分钟做作业。'),
    deadline: pair('A project is due tomorrow. Maya needs 90 minutes of homework time tonight. Try finding the extra 30 minutes while keeping her sleep, outdoor time, and wind-down.', '一项任务明天要交。小雨今晚需要 90 分钟做作业。试着多安排 30 分钟，同时留出睡眠、户外活动和睡前放松的时间。'),
    habitPrompt: pair('Choose a change to see how it could help Maya follow the plan.', '选一个办法，看看它能怎样帮小雨按计划行动。'),
    noSleep: pair('No sleep scheduled', '未安排睡眠')
  };
  const editable = activities.filter(item => !item.fixed);
  const transfers = Object.fromEntries(editable.map(source => [source.id, Object.fromEntries(
    editable.filter(target => target !== source).map(target => [target.id, pair(
      `Moved 30 minutes from ${source.label.en.toLowerCase()} to ${target.label.en.toLowerCase()}.`,
      `已从“${source.label.zh}”挪出 30 分钟，加到“${target.label.zh}”。`
    )])
  )]));
  const checks = {
    sleepLow: pair('Sleep is below Maya’s 9–12 hour range.', '小雨的睡眠少于建议范围的下限（9 小时）。'),
    sleepGood: pair('Sleep is within Maya’s 9–12 hour range.', '小雨的睡眠在建议的 9 至 12 小时范围内。'),
    sleepHigh: pair('Sleep is above Maya’s 9–12 hour range.', '小雨的睡眠超过建议范围的上限（12 小时）。'),
    outdoorsLow: pair('Outdoor time is below the 2-hour practice goal.', '户外活动还没有达到练习设定的 2 小时目标。'),
    outdoorsGood: pair('The plan makes room for 2 hours or more outdoors.', '作息里安排了至少 2 小时的户外活动。'),
    homeworkLow: pair('Homework needs at least 60 minutes today.', '今天至少需要 60 分钟做作业。'),
    homeworkHigh: pair('Tonight’s deadline needs at least 90 minutes for homework.', '为了赶上截止时间，今晚至少需要 90 分钟做作业。'),
    homeworkGood: pair('Homework has enough time for this day.', '今天的作业时间够了。'),
    winddownLow: pair('Set aside at least 30 screen-free minutes before bed.', '睡前留出至少 30 分钟，关掉电子设备。'),
    winddownGood: pair('There are at least 30 screen-free minutes before bed.', '睡前安排了至少 30 分钟不看屏幕的时间。')
  };
  const habits = [
    [pair('Stop before the next round', '下一局开始前就下线'),
      pair('Maya tells her friends when she needs to sign off. She sets a reminder early enough to finish a round by then. If the next round might run past that time, she skips it.', '小雨先跟朋友说好几点下线，再提前设个提醒，给自己留够打完一局的时间。如果下一局可能拖到下线时间以后，她就不开始了。')],
    [pair('Do what’s due first', '先做最早要交的作业'),
      pair('After getting home, Maya checks what is due and starts with the most urgent task. She silences game notifications while working. If the work still will not fit, she asks a trusted adult to help her make a plan before bedtime.', '到家后，小雨先看看作业什么时候交，从最急的一项做起。做作业时，她把游戏提醒静音。如果到睡觉前还是做不完，她会请信任的成年人帮忙想办法。')],
    [pair('Use breaks to get outside', '把户外活动分几次完成'),
      pair('If Maya cannot go out for one long stretch, she combines outdoor time at lunch and after school when it is safe. She checks how often that routine works over the next three school days.', '如果没法一次在户外待很久，小雨可以把午休和放学后的户外时间加起来，选择安全的时间和地点。接下来的三个上学日，她记一记哪几天做到了。')]
  ];
  const desk = [
    { id: 'distance', label: pair('Move the screen back', '把屏幕移远一点'),
      off: pair('The monitor is close, and Maya leans in to read.', '显示器放得太近，小雨还往前凑着看。'),
      on: pair('The monitor is about an arm’s length away. Maya can sit back, with the top of the screen at or a little below eye level.', '显示器移到约一臂远。屏幕上沿与视线齐平或略低，小雨可以坐直看屏幕。') },
    { id: 'light', label: pair('Soften the light and cut glare', '调整光线，减少反光'),
      off: pair('A bright reflection crosses the screen.', '屏幕上映出一道刺眼的反光。'),
      on: pair('Maya angles the screen away from the window and uses a lamp for even light. She can see the page without the reflection.', '小雨把屏幕转向避开窗户反光的角度，并用台灯让光线更均匀。现在屏幕上没有刺眼的反光了。') },
    { id: 'text', label: pair('Make the text larger', '放大屏幕上的文字'),
      off: pair('Small text makes Maya want to lean forward.', '字太小，小雨想凑近看。'),
      on: pair('Larger text is easier to read from farther away. If Maya still struggles to see clearly, she can ask a trusted adult for an eye exam.', '放大后，小雨坐远一点也更容易看清。如果还是看不清，可以请信任的成年人帮忙安排眼科检查。') }
  ];
  const deskProgress = [
    pair('Three settings are ready to try. Each change can be undone.', '三项设置都可以试，调整后也可以改回去。'),
    pair('One change is on. Try another setting and compare.', '已开启一项。再试试其他设置，看看有什么变化。'),
    pair('Two changes are on. Check the last setting.', '已开启两项。再看看剩下的一项。'),
    pair('All three changes are on. Maya also plans breaks from close work.', '三项调整都已开启。小雨还要记得定时停下来，让眼睛休息。')
  ];
  const deskCount = new Set();
  let day = { ...defaultDay };
  let lastMove = messages.ready;
  let habit = null;

  const duration = blocks => pair(`${blocks / 2} ${blocks === 2 ? 'hour' : 'hours'}`, `${blocks / 2} 小时`);
  function sleepStart(blocks) {
    if (!blocks) return messages.noSleep;
    const halfHours = (62 - blocks) % 48;
    const hour = Math.floor(halfHours / 2);
    const minutes = halfHours % 2 ? '30' : '00';
    return pair(`${hour % 12 || 12}:${minutes} ${hour < 12 ? 'a.m.' : 'p.m.'}`, `${String(hour).padStart(2, '0')}:${minutes}`);
  }

  function renderStrip(id, times) {
    $(id).replaceChildren(...activities.filter(({ id }) => times[id] > 0).map(({ id }) => {
      const block = document.createElement('span');
      block.dataset.activity = id;
      block.style.setProperty('--blocks', times[id]);
      return block;
    }));
  }

  function renderDay() {
    renderStrip('#eye-plan-strip', day);
    $$('#eye-plan-rows tr').forEach(row => {
      const time = day[row.dataset.activity];
      row.lastElementChild.textContent = L(duration(time));
      row.lastElementChild.dataset.blocks = time;
    });
    moveResult.textContent = L(lastMove);
    $('#eye-deadline-note').textContent = L(deadline.checked ? messages.deadline : messages.normal);
    $('#eye-bedtime').textContent = L(sleepStart(day.sleep));
    const enoughSleep = day.sleep >= 18 && day.sleep <= 24;
    const enoughHomework = day.homework >= (deadline.checked ? 3 : 2);
    const indicators = [
      [enoughSleep, enoughSleep ? checks.sleepGood : day.sleep < 18 ? checks.sleepLow : checks.sleepHigh],
      [day.outdoors >= 4, day.outdoors >= 4 ? checks.outdoorsGood : checks.outdoorsLow],
      [enoughHomework, enoughHomework ? checks.homeworkGood : deadline.checked ? checks.homeworkHigh : checks.homeworkLow],
      [day.winddown >= 1, day.winddown >= 1 ? checks.winddownGood : checks.winddownLow]
    ];
    Array.from(goals.children).forEach((li, i) => {
      const [met, label] = indicators[i];
      li.dataset.met = String(met);
      const value = L(label);
      if (li.textContent !== value) li.textContent = value;
    });
  }

  function renderHabit() {
    Array.from(habitButtons.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === habit)));
    $('#eye-habit-result').textContent = L(habit === null ? messages.habitPrompt : habits[habit][1]);
  }

  function renderDesk() {
    for (const item of desk) {
      const active = deskCount.has(item.id);
      room.dataset[item.id] = String(active);
      $(`#eye-desk-${item.id}`).setAttribute('aria-pressed', String(active));
      const detail = $(`#eye-desk-${item.id}-detail`);
      const value = L(active ? item.on : item.off);
      if (detail.textContent !== value) detail.textContent = value;
    }
    deskStatus.textContent = L(deskProgress[deskCount.size]);
  }

  // Keep the native options and buttons in place during state changes so keyboard focus stays put.
  const body = $('#eye-plan-rows');
  for (const { id, label, start, fixed } of activities) {
    const row = body.insertRow();
    row.dataset.activity = id;
    const name = document.createElement('th');
    name.scope = 'row';
    name.dataset.activity = id;
    name.dataset.zh = label.zh;
    name.textContent = label.en;
    row.append(name);
    const original = row.insertCell();
    original.textContent = duration(start).en;
    original.dataset.zh = duration(start).zh;
    row.insertCell();
    if (!fixed) {
      for (const select of [from, to]) {
        const option = new Option(label.en, id);
        option.dataset.zh = label.zh;
        select.add(option);
      }
    }
  }
  from.value = 'gaming';
  to.value = 'sleep';
  renderStrip('#eye-start-strip', defaultDay);
  for (let i = 0; i < 4; i++) goals.append(document.createElement('li'));

  $('#eye-transfer-form').addEventListener('submit', event => {
    event.preventDefault();
    Lab.stopSpeech();
    if (from.value === to.value) lastMove = messages.same;
    else if (!day[from.value]) lastMove = messages.empty;
    else {
      day[from.value]--;
      day[to.value]++;
      lastMove = transfers[from.value][to.value];
    }
    renderDay();
  });
  deadline.addEventListener('change', () => {
    Lab.stopSpeech();
    renderDay();
  });
  $('#eye-reset').addEventListener('click', () => {
    Lab.stopSpeech();
    day = { ...defaultDay };
    lastMove = messages.reset;
    deadline.checked = false;
    from.value = 'gaming';
    to.value = 'sleep';
    habit = null;
    renderDay();
    renderHabit();
  });

  const toggle = (label, parent) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn eye-outline';
    button.textContent = label.en;
    button.dataset.zh = label.zh;
    parent.append(button);
    return button;
  };
  habits.forEach(([label], index) => {
    toggle(label, habitButtons).addEventListener('click', () => {
      Lab.stopSpeech();
      habit = habit === index ? null : index;
      renderHabit();
    });
  });
  for (const item of desk) {
    const option = document.createElement('div');
    option.className = 'eye-desk-option';
    $('#eye-desk-controls').append(option);
    const button = toggle(item.label, option);
    button.id = `eye-desk-${item.id}`;
    const detail = document.createElement('p');
    detail.id = `${button.id}-detail`;
    detail.setAttribute('aria-live', 'polite');
    button.setAttribute('aria-describedby', detail.id);
    option.append(detail);
    button.addEventListener('click', () => {
      Lab.stopSpeech();
      if (deskCount.has(item.id)) deskCount.delete(item.id);
      else deskCount.add(item.id);
      renderDesk();
    });
  }
  $('#eye-desk-reset').addEventListener('click', () => {
    Lab.stopSpeech();
    deskCount.clear();
    renderDesk();
  });

  const quiz = [
    {
      q: pair('Maya is 12. Her plan includes eight hours of sleep. How does it compare with CDC guidance for her age?', '小雨 12 岁，计划每天睡 8 小时。按美国疾控中心对她这个年龄的建议，这样够吗？'),
      options: [pair('It is below the recommended 9–12 hours.', '少于建议的 9 至 12 小时。'), pair('It is at the top of her recommended range.', '已经达到建议时长的上限。'), pair('She should aim for exactly eight hours.', '她应该正好睡 8 小时。')],
      answer: 0, explain: pair('The CDC recommends 9–12 hours per day for ages 6–12. Its 8–10 hour range applies to ages 13–17.', '美国疾控中心建议 6 至 12 岁每天睡 9 至 12 小时，13 至 17 岁每天睡 8 至 10 小时。')
    },
    {
      q: pair('Maya wants to make it easier to fall asleep. Which evening plan fits CDC guidance?', '小雨想让自己更容易入睡。哪种晚间安排符合美国疾控中心的建议？'),
      options: [pair('Keep the game going in bed with the volume off.', '躺在床上继续玩游戏，只关掉声音。'), pair('Turn devices off at least 30 minutes before bed.', '睡前至少 30 分钟关掉电子设备。'), pair('Do another round and move bedtime back every night.', '每晚再玩一局，把上床时间往后推。')],
      answer: 1, explain: pair('Going to bed at the same time and turning off electronics at least 30 minutes before bed can help you relax before sleep.', '按时上床，睡前至少留出 30 分钟不用电子设备，有助于慢慢放松，准备入睡。')
    },
    {
      q: pair('What is a 20-20-20 break after close work?', '近距离用眼时，怎样按三个“20”法则休息？'),
      options: [pair('Look at a closer screen for 20 seconds.', '换到更近的屏幕上看 20 秒。'), pair('Take twenty blinks without looking away.', '一直盯着屏幕，眨眼 20 次。'), pair('About every 20 minutes, look about 20 feet (6 meters) away for at least 20 seconds.', '每隔约 20 分钟，看向约 6 米外的物体至少 20 秒。')],
      answer: 2, explain: pair('Looking farther away gives your focusing system a break from close work. Blinking also helps keep your eyes from drying out.', '看远处可以让眼睛暂时从近距离对焦中休息。眨眼也能帮助减轻干涩。')
    },
    {
      q: pair('What change addresses both small text and a bright reflection on a monitor?', '电脑上的字太小，屏幕上还有刺眼的反光。怎么同时解决这两个问题？'),
      options: [pair('Make the text larger and angle the screen away from the glare.', '把字放大，调整屏幕角度避开反光。'), pair('Lower every light and move closer.', '把灯都调暗，再凑近看。'), pair('Keep the reflection and shrink the page.', '不管反光，把页面缩得更小。')],
      answer: 0, explain: pair('Bigger text is easier to read without leaning in. Adjusting the screen or light can remove reflections.', '字放大后，不用凑近也更容易看清。调整屏幕或光源的位置可以减少反光。')
    },
    {
      q: pair('A student often squints to read the board, even after resting. What is the best next step?', '有个学生休息后还是常常要眯着眼才能看清黑板。接下来怎么做最好？'),
      options: [pair('Wait until it gets much worse.', '等到看得更不清楚时再说。'), pair('Tell a trusted adult, ask for an eye exam, and request a closer seat or a readable copy while waiting.', '告诉信任的成年人，请对方帮忙安排眼科检查。等待检查时，可以请求坐近一点或拿一份看得清的材料。'), pair('Borrow someone else’s prescription glasses.', '借别人的近视眼镜戴。')],
      answer: 1, explain: pair('An exam can find the reason for repeated distance blur. A closer seat or a readable copy helps with the task in the meantime.', '眼科检查可以查明反复看远处模糊的原因。等候检查时，坐近一些或拿到看得清的材料能帮助完成学习任务。')
    },
    {
      q: pair('Which statement about outdoor time and myopia is accurate?', '关于户外活动和近视，哪种说法正确？'),
      options: [pair('You need to look at the sun to get the benefit.', '要直视太阳才有作用。'), pair('Outdoor time replaces prescribed glasses.', '多到户外活动就能代替戴眼镜。'), pair('Daylight outdoor time can help lower the chance of developing myopia.', '白天多在户外活动，有助于降低发生近视的风险。')],
      answer: 2, explain: pair('More outdoor time in daylight is linked to a lower risk of becoming nearsighted. Wear prescribed glasses as directed and never look directly at the sun.', '白天在户外活动时间较多，发生近视的风险较低。需要戴眼镜时，请按专业人员的建议佩戴。不要直视太阳。')
    },
    {
      q: pair('A project needs 30 more minutes. Maya’s plan just meets her sleep and outdoor goals, and she has time set aside for gaming. What is a specific adjustment?', '小雨做作业还要多用 30 分钟。她的睡眠和户外活动时间刚达到目标，作息表里还留了游戏时间。哪项调整具体又可行？'),
      options: [pair('Stop gaming 30 minutes earlier tonight and spend that block on the part due tomorrow.', '今晚提前 30 分钟结束游戏，把这段时间用来完成明天要交的部分。'), pair('Promise to use screens less someday.', '答应以后有空就少看屏幕。'), pair('Keep gaming as planned and get up 30 minutes earlier to work.', '按原计划玩游戏，第二天提前 30 分钟起床做作业。')],
      answer: 0, explain: pair('Maya stops playing 30 minutes early to work on what’s due tomorrow. Her sleep and outdoor time stay the same.', '小雨提前 30 分钟结束游戏，就有时间做明天要交的作业。睡眠和户外活动的时间照旧。')
    },
    {
      q: pair('A dark curtain suddenly covers part of someone’s vision. What should they do?', '如果眼前突然像有一块黑幕挡住了部分视野，该怎么办？'),
      options: [pair('Wait until the next routine vision screening.', '等下次常规视力筛查再说。'), pair('Tell an adult now and get urgent eye care or go to an emergency department.', '马上告诉身边的成年人，立即去眼科或急诊。'), pair('Rest for 20 seconds, then go back to gaming.', '休息 20 秒，然后继续玩游戏。')],
      answer: 1, explain: pair('A sudden dark shadow or curtain can be a sign of an eye emergency. Get help right away.', '突然出现的黑影或幕帘状遮挡可能是眼科急症的表现，需要立即就医。')
    }
  ];
  const quizHost = $('#eye-quiz');
  const resultsLabel = pair('See the results', '查看测验结果');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const question = $('.qtext', quizHost);
  const feedback = $('.feedback', quizHost);
  const explanation = $('.explain', quizHost);
  const next = $('.qnext', quizHost);
  question.tabIndex = -1;
  feedback.tabIndex = -1;
  feedback.setAttribute('role', 'status');
  explanation.id = 'eye-quiz-explanation';
  feedback.setAttribute('aria-describedby', explanation.id);

  function syncQuiz() {
    if (feedback.textContent && $('small', question)?.textContent === Lab.fmt(Lab.UI.q, { n: quiz.length, t: quiz.length })) {
      next.textContent = L(resultsLabel);
    }
  }
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      Lab.stopSpeech();
      syncQuiz();
      if (event.detail === 0) feedback.focus({ preventScroll: true });
    } else if (event.target.closest('.qnext')) {
      Lab.stopSpeech();
      question.focus();
    }
  });

  function plain(el) {
    const copy = el.cloneNode(true);
    $$('rt, rp, .py', copy).forEach(node => node.remove());
    return copy.textContent.trim().replace(/\s+/g, ' ');
  }
  function quizReadRows() {
    const counter = $('small', question);
    const prompt = question.cloneNode(true);
    $('small', prompt)?.remove();
    return [counter, prompt, ...$$('.opt', quizHost), feedback, explanation, next].filter(el => el && el.style.display !== 'none')
      .map(plain).filter(Boolean).map(value => [value, Lab.lang]);
  }
  function planReadRows() {
    return [moveResult, ...$$('#eye-plan-rows th, #eye-plan-rows td:last-child'), $('.eye-time dt'), $('#eye-bedtime'),
      ...$$('#eye-goals li'), $('#eye-deadline-note'), $('#eye-habit-result')].map(el => [plain(el), Lab.lang]);
  }
  function deskReadRows() {
    return [...$$('.eye-desk-option button, .eye-desk-option p'), deskStatus].map(el => [plain(el), Lab.lang]);
  }
  function read(sequence) {
    Lab.stopSpeech();
    Lab.unhalt?.();
    let i = 0;
    function advance(ok) {
      if (!ok || i >= sequence.length) return;
      const [line, lang] = sequence[i++];
      Lab.speak(line, { lang, inner: true, onend: advance });
    }
    advance(true);
  }
  $('#eye-read-plan').addEventListener('click', () => read(planReadRows()));
  $('#eye-read-desk').addEventListener('click', () => read(deskReadRows()));
  $('#eye-read-quiz').addEventListener('click', () => read(quizReadRows()));

  const quizTranslations = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, resultsLabel,
    ...quiz.flatMap(({ q, options, answer, explain }, i) => [q, ...options, explain,
      pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh),
      pair(Lab.UI.q.en.replace('{n}', i + 1).replace('{t}', quiz.length), Lab.UI.q.zh.replace('{n}', i + 1).replace('{t}', quiz.length))]),
    ...Array.from({ length: quiz.length + 1 }, (_, score) => pair(
      Lab.UI.done.en.replace('{s}', score).replace('{t}', quiz.length),
      Lab.UI.done.zh.replace('{s}', score).replace('{t}', quiz.length)))
  ];

  const unit = pair('Health · Vision, healthy routines and balancing work with rest', '体育与健康 · 用眼健康、规律作息与劳逸结合');
  const voiceLabel = pair('Read-aloud voice', '朗读声音');
  Lab.ready(() => {
    const subject = Lab.subject;
    const upcoming = subject?.all?.find(item => item.id === document.body.dataset.topic);
    const footer = $('.lab-footer > p');
    if (!Lab.topic && upcoming) {
      // The shared catalog hides upcoming lessons. Give direct visits the normal bilingual breadcrumb.
      Lab.topic = upcoming;
      const crumb = document.createElement('span');
      crumb.className = 't';
      const name = document.createElement('span');
      name.textContent = upcoming.en;
      name.dataset.zh = upcoming.zh;
      crumb.append('/ ', name);
      $('.lab-nav .crumb').append(crumb);
      const back = document.createElement('div');
      back.className = 'pn eye-back';
      back.innerHTML = '<a class="card next" href="../index.html#health" data-lab-link><small></small><b></b></a>';
      $('small', back).textContent = Lab.UI.all.en;
      $('small', back).dataset.zh = Lab.UI.all.zh;
      $('b', back).textContent = subject.en;
      $('b', back).dataset.zh = subject.zh;
      footer.before(back);
    }

    // Upcoming catalog neighbors may be other unpublished lessons.
    $$('.lab-footer .pn a').forEach(link => {
      const id = link.getAttribute('href').match(/^([^/]+)\.html$/)?.[1];
      if (id && !subject?.topics.some(item => item.id === id)) link.parentElement.removeChild(link);
    });
    footer.textContent = unit.en;
    footer.dataset.zh = unit.zh;

    Lab.onLang(() => {
      const voice = $('.lab-voice');
      const theme = $('.lab-theme');
      voice.title = L(voiceLabel);
      voice.setAttribute('aria-label', voice.title);
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
      $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
      $('.lab-nav .crumb a').setAttribute('aria-label', L(subject));
      const currentTopic = $('.lab-nav .crumb .t');
      if (currentTopic && Lab.topic) currentTopic.title = L(Lab.topic);
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      renderDay();
      renderHabit();
      renderDesk();
      syncQuiz();
    });

    Lab.readAll(() => {
      const sources = $('.eye-sources');
      const wasOpen = sources.open;
      sources.open = true;
      try {
        return [...Lab.blockTexts($('.eye-hero')), ...Lab.blockTexts($('#lesson-main')),
          ...planReadRows(), ...deskReadRows(), ...quizReadRows()];
      } finally {
        sources.open = wasOpen;
      }
    });
    Lab.readAll(() => rows([
      ...$$('[data-zh]').map(el => pair(el.dataset.en ?? plain(el), el.dataset.zh)),
      ...Object.values(messages), ...Object.values(checks), ...habits.flat(), ...deskProgress,
      ...Object.values(transfers).flatMap(Object.values),
      ...desk.flatMap(({ label, on, off }) => [label, on, off]),
      ...Array.from({ length: 29 }, (_, blocks) => duration(blocks)),
      ...Array.from({ length: 29 }, (_, blocks) => sleepStart(blocks)),
      voiceLabel, Lab.UI.theme, ...quizTranslations
    ]).concat([['EN', 'en'], ['中文', 'zh'], ['拼', 'zh']]));
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(quizTranslations));
  });
})();
