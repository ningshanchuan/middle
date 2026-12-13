(() => {
  'use strict';

  const { $, $$, L, UI } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const menu = {
    breakfast: [
      { name: pair('Oats, banana and milk', '燕麦粥、香蕉和牛奶'), cost: 3, minutes: 8 },
      { name: pair('Egg on toast and an apple', '鸡蛋吐司和苹果'), cost: 4, minutes: 10 },
      { name: pair('Congee, egg and greens', '米粥、鸡蛋和青菜'), cost: 3, minutes: 25 }
    ],
    lunch: [
      { name: pair('Black bean and cabbage wraps', '黑豆卷心菜卷饼'), cost: 4, beans: true },
      { name: pair('Chickpea and cucumber salad', '鹰嘴豆黄瓜沙拉'), cost: 4, beans: true },
      { name: pair('Turkey sandwich and carrots', '火鸡肉三明治配胡萝卜'), cost: 6, beans: false }
    ]
  };
  const t = {
    chooseMeal: pair('Choose a meal', '选择餐食'),
    choose: pair('Choose a step', '选择做法'),
    cost: pair('Estimated cost so far', '目前预计花费'),
    incomplete: pair('Choose breakfast and lunch to complete the day.', '选好早餐和午餐，完成一日三餐的搭配。'),
    slow: pair('Breakfast needs more than ten minutes. Pick a quicker option.', '这份早餐需要十分钟以上，试试准备起来更快的一份。'),
    beans: pair('The beans are still in the pantry. Try a lunch that uses them.', '家里的罐装豆子还没用上，试试午餐选一道豆类餐食。'),
    menuOk: pair('The menu fits the morning, uses the pantry beans and stays within budget.', '这份菜单符合早餐的时间限制，用上了家里的豆子，花费也在预算内。'),
    start: pair('Start', '开工'),
    burner: pair('Burner', '灶眼'),
    burnerA: pair('Burner A', 'A 灶眼'),
    burnerB: pair('Burner B', 'B 灶眼'),
    ready: pair('The schedule fits. Review the four choices below.', '时间排得开了，接着确认下方四项做法。'),
    conflicts: pair('Revise the schedule', '请调整时间安排'),
    needSchedule: pair('Revise the schedule first. Check the tasks marked on the timeline.', '请先调整时间安排，查看时间线上标出的问题。'),
    needChecks: pair('The schedule fits. Finish the role and safety checks before serving.', '时间排得开了，开饭前还要完成分工和安全检查。'),
    served: pair('Dinner plan ready! Keep hot dishes hot and cut fruit chilled until serving. Serve on clean plates, then chill leftovers promptly and clean up.', '晚餐计划通过！热菜保温，切好的水果冷藏到上桌前。用干净的餐具上菜，餐后及时冷藏剩菜，再清洗和收拾。'),
    sample: pair('Sample schedule loaded.', '已切换到示例时间表。'),
    reset: pair('Dinner plan reset.', '已重置晚餐计划。'),
    photo: pair('Colorful vegetables beside a cutting board', '砧板旁摆着多种颜色的蔬菜'),
    nav: pair('Lesson navigation', '课程导航'),
    voice: pair('Read-aloud voice', '朗读声音'),
    cn: pair('China’s 2022 Labor Curriculum Standards, grades 7–9: Cooking and Nutrition', '《义务教育劳动课程标准（2022年版）》第四学段（7—9年级）：烹饪与营养'),
    us: pair('Georgia culinary resources: food preparation, food safety and menu planning', '佐治亚州教育部烹饪资源：食物制作、食品安全和配餐')
  };

  const costText = (cost, budget) => budget
    ? pair(`$${cost} of $16`, `${cost} / 16 美元`)
    : pair(`Buy $${cost} of ingredients`, `需购买 ${cost} 美元的食材`);
  const minutes = count => pair(`${count} min`, `${count} 分钟`);
  const time = offset => {
    const value = 30 + 5 * offset;
    return `${value < 60 ? 5 : 6}:${String(value % 60).padStart(2, '0')}`;
  };
  const overBudget = amount => pair(`The menu is $${amount} over budget. Swap one meal.`, `这份菜单超出预算 ${amount} 美元，试着换一餐。`);

  const tasks = [
    { id: 'rice', dish: 'rice', name: pair('Cook the rice', '煮米饭'), tools: pair('Pot with lid', '带盖锅'), length: 4, initial: 1, sample: 2, heat: 'A', sampleHeat: 'A' },
    { id: 'greens-prep', dish: 'greens', name: pair('Prep the greens', '备青菜'), tools: pair('Counter · produce board and knife', '备菜台 · 蔬果刀和砧板'), length: 1, initial: 0, sample: 0 },
    { id: 'chicken-prep', dish: 'chicken', name: pair('Prep the chicken', '备鸡肉'), tools: pair('Counter · raw-meat board and knife, then clean and sanitize', '备菜台 · 生肉刀和砧板，用后清洗并消毒'), length: 1, initial: 0, sample: 2 },
    { id: 'chicken-cook', dish: 'chicken', name: pair('Cook the chicken', '炒鸡肉'), tools: pair('Skillet and food thermometer', '炒锅和食品温度计'), length: 2, initial: 2, sample: 3, heat: 'A', sampleHeat: 'B', after: 'chicken-prep' },
    { id: 'greens-cook', dish: 'greens', name: pair('Cook the greens', '炒青菜'), tools: pair('Pan and spatula', '炒锅和锅铲'), length: 1, initial: 4, sample: 5, heat: 'A', sampleHeat: 'B', after: 'greens-prep' },
    { id: 'fruit', dish: 'fruit', name: pair('Prep the oranges', '切橙子'), tools: pair('Counter · clean produce board and knife', '备菜台 · 干净的蔬果刀和砧板'), length: 1, initial: 0, sample: 4 }
  ];
  const checks = [
    {
      label: pair('Raw chicken and cut fruit', '生鸡肉和切好的水果'),
      good: pair('Use separate boards and knives', '用不同的刀和砧板'),
      bad: pair('Wipe and reuse the raw chicken board', '擦一擦生肉砧板，再用它切水果'),
      yes: pair('Keep the tools separate. After raw chicken, wash your hands, then wash and sanitize the tools and surfaces it touched.', '刀和砧板分开用。处理完生鸡肉后再洗手，清洗并消毒接触过生鸡肉的用具和台面。'),
      no: pair('A quick wipe can leave germs behind. Use a separate clean board and knife for fruit.', '只擦一擦可能会留下细菌。切水果要另用干净的刀和砧板。')
    },
    {
      label: pair('Check the chicken', '检查鸡肉是否熟透'),
      good: pair('Use a food thermometer', '用食品温度计测量'),
      bad: pair('Check its color', '看鸡肉的颜色'),
      yes: pair('With an adult, check the thickest part, away from bone, for at least 165°F (74°C).', '请成人帮忙测量鸡肉最厚处，避开骨头。中心温度至少应达到 74°C（165°F）。'),
      no: pair('Color is unreliable. Use a thermometer and keep cooking if needed.', '仅凭颜色无法判断鸡肉是否熟透。用温度计测量，如果温度不够就继续加热。')
    },
    {
      label: pair('Store the cooked leftovers', '存放剩饭剩菜'),
      good: pair('Divide and refrigerate promptly', '分装后尽快冷藏'),
      bad: pair('Leave the whole pot out overnight', '整锅留在台面上过夜'),
      yes: pair('Use shallow containers. Chill within two hours, or within one hour above 90°F (32°C).', '用浅容器分装。常温下两小时内冷藏，环境温度超过 32°C（90°F）时，一小时内冷藏。'),
      no: pair('Food left out overnight can make people sick. Chill it promptly in shallow containers.', '剩饭剩菜在常温下放一夜，吃了可能会生病。用浅容器分装后尽快冷藏。')
    },
    {
      label: pair('Divide the work', '两人分工'),
      good: pair('Assign a cook and a clean-prep helper', '一人看炉灶，一人负责干净的备菜区'),
      bad: pair('Both helpers move between every job', '两人随时换着做所有任务'),
      yes: pair('One person watches the stove and checks the chicken. The other keeps clean tools ready, sets the table and packs leftovers.', '一人看炉灶、测鸡肉温度。另一人准备干净的用具，摆餐具，餐后收剩菜。'),
      no: pair('Decide who will watch the stove and who will handle clean prep and cleanup before you start.', '开工前先商量好，谁看炉灶，谁负责干净的备菜区和收尾。')
    }
  ];

  const lateText = task => pair(
    `${task.name.en} runs past 6:00 p.m. Start it earlier.`,
    `“${task.name.zh}”会超过 6:00，请提前开始。`
  );
  const orderText = (task, prep) => pair(
    `Finish “${prep.name.en}” before you start “${task.name.en}.”`,
    `先完成“${prep.name.zh}”，再开始“${task.name.zh}”。`
  );
  const clashText = (a, b, station) => {
    const place = station === 'counter' ? pair('the prep counter', '备菜台') : pair(`burner ${station}`, `${station} 灶眼`);
    return pair(
      `“${a.name.en}” and “${b.name.en}” both need ${place.en} at the same time.`,
      `“${a.name.zh}”和“${b.name.zh}”同时占用${place.zh}。`
    );
  };
  const startLabel = task => pair(`Start time for ${task.name.en.toLowerCase()}`, `“${task.name.zh}”的开工时间`);
  const burnerLabel = task => pair(`Burner for ${task.name.en.toLowerCase()}`, `“${task.name.zh}”使用的灶眼`);
  const timeOptions = Array.from({ length: 6 }, (_, slot) => [String(slot), pair(time(slot), time(slot))]);
  const heatOptions = [['A', t.burnerA], ['B', t.burnerB]];
  const menuSelects = Object.fromEntries(Object.keys(menu).map(meal => [meal, $(`#meal-${meal}`)]));
  const refs = new Map();

  function options(select, choices, selected = select.value) {
    select.replaceChildren(...choices.map(([value, text]) => new Option(L(text), value)));
    select.value = selected;
  }

  function textNode(tag, text, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = L(text);
    return node;
  }

  function renderMenu() {
    const notes = [];
    let total = 8;
    for (const [meal, select] of Object.entries(menuSelects)) {
      const choice = menu[meal][select.value];
      const note = $(`#meal-${meal}-notes`);
      select.setAttribute('aria-describedby', note.id);
      note.replaceChildren();
      if (!choice) continue;
      total += choice.cost;
      const detail = [L(costText(choice.cost, false))];
      if (choice.minutes) detail.push(L(minutes(choice.minutes)));
      if (choice.beans) detail.push(L(pair('Uses pantry beans', '用上家里的罐装豆子')));
      note.textContent = detail.join(' · ');
      if (choice.minutes > 10) notes.push(t.slow);
      if (choice.beans === false) notes.push(t.beans);
    }
    $('#meal-total').textContent = `${L(t.cost)} · ${L(costText(total, true))}`;
    if (total > 16) notes.push(overBudget(total - 16));
    if (Object.values(menuSelects).some(select => !select.value)) notes.push(t.incomplete);
    const feedback = $('#meal-feedback');
    feedback.replaceChildren(...(notes.length ? notes : [t.menuOk]).map(message => textNode('p', message, 'meal-message')));
  }

  function control(parent, text, id) {
    const label = document.createElement('label');
    label.htmlFor = id;
    const caption = textNode('span', text);
    const select = document.createElement('select');
    select.id = id;
    label.append(caption, select);
    parent.append(label);
    return { select, caption };
  }

  function setupTasks() {
    const chart = $('#kitchen-chart');
    const axis = document.createElement('div');
    axis.className = 'timeline-axis';
    const ticks = document.createElement('div');
    [0, 3, 6].forEach(slot => ticks.append(textNode('span', pair(time(slot), time(slot)))));
    axis.append(document.createElement('div'), ticks);
    chart.append(axis);
    for (const task of tasks) {
      const row = document.createElement('div');
      row.className = `kitchen-task dish-${task.dish}`;
      const info = document.createElement('div');
      info.className = 'kitchen-task-info';
      const heading = document.createElement('h4');
      const details = document.createElement('p');
      details.id = `task-info-${task.id}`;
      info.append(heading, details);
      const controls = document.createElement('div');
      controls.className = 'task-controls';
      const start = control(controls, t.start, `start-${task.id}`);
      options(start.select, timeOptions, String(task.initial));
      start.select.setAttribute('aria-describedby', details.id);
      const burner = task.heat ? control(controls, t.burner, `heat-${task.id}`) : null;
      if (burner) options(burner.select, heatOptions, task.heat);
      row.append(info, controls);
      $('#kitchen-tasks').append(row);

      const chartRow = document.createElement('div');
      chartRow.className = `timeline-row dish-${task.dish}`;
      const chartLabel = document.createElement('span');
      const track = document.createElement('div');
      track.className = 'timeline-track';
      const bar = document.createElement('div');
      bar.className = 'timeline-bar';
      bar.style.setProperty('--length', `${task.length / 9 * 100}%`);
      track.append(bar);
      chartRow.append(chartLabel, track);
      chart.append(chartRow);
      refs.set(task.id, { heading, details, start, burner, chartLabel, bar });
    }
  }

  function scheduleState() {
    const rows = tasks.map(task => {
      const view = refs.get(task.id);
      const start = Number(view.start.select.value);
      return { task, start, end: start + task.length, station: view.burner?.select.value || 'counter' };
    });
    const issues = [];
    const affected = new Set();
    const add = (message, ...rows) => {
      issues.push(message);
      rows.forEach(row => affected.add(row.task.id));
    };
    rows.forEach((row, index) => {
      if (row.end > 6) add(lateText(row.task), row);
      const prep = rows.find(other => other.task.id === row.task.after);
      if (prep && prep.end > row.start) add(orderText(row.task, prep.task), row, prep);
      for (const other of rows.slice(index + 1)) {
        if (row.station === other.station && row.start < other.end && other.start < row.end) {
          add(clashText(row.task, other.task, row.station), row, other);
        }
      }
    });
    return { rows, issues, affected };
  }

  const checkRefs = checks.map((check, index) => {
    const item = document.createElement('div');
    item.className = 'check-item';
    const label = document.createElement('label');
    label.htmlFor = `safety-${index}`;
    const select = document.createElement('select');
    select.id = label.htmlFor;
    options(select, [['', t.choose], ['good', check.good], ['bad', check.bad]], '');
    const feedback = document.createElement('p');
    feedback.id = `safety-feedback-${index}`;
    feedback.setAttribute('role', 'status');
    select.setAttribute('aria-describedby', feedback.id);
    item.append(label, select, feedback);
    $('#kitchen-checks').append(item);
    return { label, select, feedback };
  });

  let serveFeedback = null;

  function renderSchedule() {
    const { rows, issues, affected } = scheduleState();
    for (const { task, start } of rows) {
      const { bar } = refs.get(task.id);
      bar.style.setProperty('--start', `${start / 9 * 100}%`);
      bar.toggleAttribute('data-issue', affected.has(task.id));
    }
    const status = $('#schedule-status');
    const statusText = L(issues.length ? t.conflicts : t.ready);
    if (status.textContent !== statusText) status.textContent = statusText;
    status.toggleAttribute('data-invalid', issues.length > 0);
    const list = $('#schedule-issues');
    if (list.textContent !== issues.map(L).join('')) {
      list.replaceChildren(...issues.map(issue => textNode('li', issue)));
    }
    return issues.length === 0;
  }

  function renderChecks() {
    checkRefs.forEach(({ select, feedback }, index) => {
      const message = select.value === 'good' ? checks[index].yes : select.value === 'bad' ? checks[index].no : null;
      const text = L(message);
      if (feedback.textContent !== text) feedback.textContent = text;
      feedback.toggleAttribute('data-invalid', select.value === 'bad');
    });
    const result = $('#kitchen-result');
    result.textContent = L(serveFeedback);
    result.toggleAttribute('data-invalid', serveFeedback === t.needChecks || serveFeedback === t.needSchedule);
  }

  function loadSchedule(sample) {
    for (const task of tasks) {
      const { start, burner } = refs.get(task.id);
      start.select.value = String(sample ? task.sample : task.initial);
      if (burner) burner.select.value = sample ? task.sampleHeat : task.heat;
    }
    if (!sample) checkRefs.forEach(({ select }) => { select.value = ''; });
    serveFeedback = sample ? t.sample : t.reset;
    renderSchedule();
    renderChecks();
  }

  setupTasks();
  Object.values(menuSelects).forEach(select => select.addEventListener('change', renderMenu));
  $('#kitchen-tasks').addEventListener('change', () => {
    serveFeedback = null;
    renderSchedule();
    renderChecks();
  });
  $('#kitchen-checks').addEventListener('change', () => {
    serveFeedback = null;
    renderChecks();
  });
  $('#kitchen-example').addEventListener('click', () => loadSchedule(true));
  $('#kitchen-reset').addEventListener('click', () => loadSchedule(false));
  $('#kitchen-serve').addEventListener('click', () => {
    const valid = renderSchedule();
    const safe = checkRefs.every(({ select }) => select.value === 'good');
    serveFeedback = !valid ? t.needSchedule : !safe ? t.needChecks : t.served;
    renderChecks();
  });

  const question = (q, options, explain) => ({
    q: pair(...q),
    options: options.map(option => pair(...option)),
    answer: 0,
    explain: pair(...explain)
  });
  const questions = [
    question(['What does “mise en place” mean before you cook?', '下锅前做好“备料”要做什么？'],
      [['Check the recipe, prepare ingredients and set out tools.', '看好食谱，备好食材和工具。'], ['Turn every burner on.', '打开所有灶眼。'], ['Set out only the serving plates.', '只摆好盛菜的盘子。']],
      ['Set out the tools and ingredients before you start so you don’t have to stop and find them once the stove is on.', '开火前把工具和食材备齐，做菜时就不用停下来找。']),
    question(['Rice needs 20 minutes, and greens need 5. Both must share one burner and finish by 6:00. Which schedule fits?', '米饭要煮 20 分钟，青菜要炒 5 分钟。两道菜共用一个灶眼，最晚 6:00 都要做好。哪种排法可行？'],
      [['Rice at 5:35, then greens at 5:55.', '5:35 煮米饭，5:55 炒青菜。'], ['Both at 5:40.', '两道菜都在 5:40 开始。'], ['Rice at 5:45, then greens at 5:55.', '5:45 煮米饭，5:55 炒青菜。']],
      ['Rice uses the burner from 5:35 to 5:55. The greens take the last five minutes.', '米饭从 5:35 煮到 5:55，青菜正好用最后五分钟。']),
    question(['You just cut raw chicken. How should you prepare an orange to eat raw?', '刚切完生鸡肉，要切一个直接吃的橙子，该怎么做？'],
      [['Wash your hands and switch to a separate clean board and knife.', '先洗手，再换一套干净的刀和砧板。'], ['Brush scraps off the chicken board and reuse it.', '掸掉砧板上的鸡肉碎屑，接着切。'], ['Use the same knife because the orange has a peel.', '橙子有皮，可以继续用刚才的刀。']],
      ['Hands, knives and boards can carry germs from raw chicken to ready-to-eat fruit.', '手、刀和砧板都可能把生鸡肉上的细菌带到即食水果上。']),
    question(['How do you tell when chicken is safe to serve?', '怎样确认鸡肉已经熟透，可以上桌？'],
      [['Use a thermometer to check that the thickest part reaches at least 165°F (74°C).', '用食品温度计测量最厚处，中心温度至少达到 74°C（165°F）。'], ['Stop as soon as the outside turns brown.', '表面变成棕色就关火。'], ['Follow the practice timeline exactly.', '严格按模拟时间线计时。']],
      ['Actual cooking time varies with the piece of chicken and the heat. Measure the internal temperature.', '实际用时会随鸡肉的大小和火力变化，要测鸡肉的中心温度。']),
    question(['An adult is watching the stove. What is a useful job for a second person?', '一位成人正在照看炉灶，另一人可以做什么？'],
      [['Set the table and get clean serving plates ready.', '摆餐具，准备干净的盛菜盘。'], ['Reach across a hot pan to get utensils.', '越过热锅去拿用具。'], ['Borrow the raw-chicken plate for cooked food.', '用盛过生鸡肉的盘子装熟食。']],
      ['Assign jobs people can do safely at the same time. Clean plates also protect cooked food.', '分工时，选可以安全并行的活儿。用干净的盘子盛熟食，也能避免污染。']),
    question(['There is cooked rice and chicken left after dinner. What should you do?', '晚餐后剩下一些米饭和鸡肉，该怎么处理？'],
      [['Divide them into shallow containers and refrigerate promptly.', '分装在浅容器里，尽快冷藏。'], ['Leave them on the counter overnight.', '放在台面上过夜。'], ['Wait for them to cool overnight inside the pot.', '整锅放到第二天，等它慢慢凉透。']],
      ['Small, shallow portions cool faster. Refrigerate within two hours, or one hour above 90°F (32°C).', '用浅容器分成小份，散热更快。常温下两小时内冷藏，环境温度超过 32°C（90°F）时，一小时内冷藏。']),
    question(['What should the family record to improve the next meal?', '想把下一餐做得更好，可以记下什么？'],
      [['The actual cost, food left and feedback from the people who ate.', '实际花费、剩下的食材和家人的用餐反馈。'], ['Only how nice the finished plates looked.', '只记菜摆得好不好看。'], ['Only how many tools were used.', '只记用了多少件用具。']],
      ['Cost shows what fits the budget, leftovers help you adjust amounts, and feedback helps you choose dishes people enjoy.', '实际花费能用来核对预算，剩下的食材有助于调整用量，家人的反馈能帮助你选菜。']),
    question(['What is the best first step when planning meals for a household?', '给家人设计三餐，先做什么最合适？'],
      [['Ask about their needs and check the time, budget and ingredients.', '先问家人有什么需要，再看看时间、预算和已有食材。'], ['Buy a full set of new kitchen tools.', '先买一整套新厨具。'], ['Pick dishes using only their cooking times.', '只看烹饪用时来选菜。']],
      ['Plan meals that suit the family’s needs, fit the time and budget, and use ingredients you have or can buy.', '根据家人的饮食需要、做饭时间和预算，用手头有的或买得到的食材来搭配三餐。'])
  ];

  const quiz = $('#kitchen-quiz');
  Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
  $('.feedback', quiz).setAttribute('role', 'status');
  $('.qtext', quiz).tabIndex = -1;
  quiz.addEventListener('click', event => {
    // The shared quiz disables the answer button during the click.
    if (event.target.closest('.qnext, .opt')) Lab.stopSpeech();
    if (event.target.closest('.opt')) setTimeout(() => $('.qnext', quiz).focus(), 0);
    if (event.target.closest('.qnext')) setTimeout(() => $('.qtext', quiz).focus(), 0);
  }, true);
  $('#kitchen-read-quiz').addEventListener('click', () => {
    const question = $('.qtext', quiz).cloneNode(true);
    $('small', question)?.remove();
    const parts = [question, ...$$('.opt', quiz), $('.feedback', quiz), $('.explain', quiz)]
      .map(node => {
        const copy = node.cloneNode(true);
        $$('rt, rp, .py', copy).forEach(annotation => annotation.remove());
        return copy.textContent.trim();
      }).filter(Boolean);
    const lang = Lab.lang;
    function readNext(index) {
      if (index < parts.length) Lab.speak(parts[index], {
        lang,
        inner: true,
        onend: completed => { if (completed) readNext(index + 1); }
      });
    }
    readNext(0);
  });

  const catalogSubject = window.LAB_CATALOG.find(subject => subject.id === 'labor');
  const lessonTopic = (catalogSubject.all || catalogSubject.topics).find(item => item.id === 'cook-a-meal');
  Lab.ready(() => {
    if (!Lab.topic && lessonTopic) {
      Lab.topic = lessonTopic;
      const crumb = $('.lab-nav .crumb');
      if (crumb) {
        const caption = document.createElement('span');
        caption.className = 't';
        const label = textNode('span', lessonTopic);
        label.textContent = lessonTopic.en;
        label.dataset.zh = lessonTopic.zh;
        caption.append('/ ', label);
        crumb.append(caption);
      }
    }
    const labelSubject = window.LAB_CATALOG.find(subject => subject.id === 'health');
    if (location.hostname === 'shanchuan.org' || location.hostname.endsWith('.shanchuan.org')) {
      $('#kitchen-label-link').hidden = !labelSubject?.topics.some(topic => topic.id === 'food-label-decisions');
    }
    const footer = $('.lab-footer');
    footer.classList.add('kitchen-footer');
    const topicLink = document.createElement('a');
    topicLink.className = 'footer-topics';
    topicLink.href = '../index.html#labor';
    topicLink.dataset.labLink = '';
    topicLink.dataset.zh = UI.all.zh;
    topicLink.textContent = UI.all.en;
    if (!$('.pn', footer)) footer.prepend(topicLink);
    const standards = [
      [t.cn, 'https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020220420582367012450.pdf#page=36'],
      [t.us, 'https://culinary.gadoe.org/culinary-resources/']
    ];
    const standardLine = $('p', footer);
    standardLine.replaceChildren();
    for (const [index, [text, url]] of standards.entries()) {
      const link = textNode('a', text);
      link.textContent = text.en;
      link.href = url;
      link.dataset.zh = text.zh;
      const line = index ? document.createElement('p') : standardLine;
      line.append(link);
      if (index) footer.append(line);
    }
  });

  Lab.onLang(() => {
    $('#kitchen-photo').alt = L(t.photo);
    $('.lab-nav').setAttribute('aria-label', L(t.nav));
    $('.lab-nav .home').setAttribute('aria-label', L(UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label', L(catalogSubject));
    for (const [selector, label] of [['.lab-voice', t.voice], ['.lab-theme', UI.theme]]) {
      const button = $(selector);
      button.title = L(label);
      button.setAttribute('aria-label', button.title);
    }
    $$('.lab-lang button').forEach(button => {
      button.lang = button.dataset.lang === 'zh' ? 'zh-CN' : 'en';
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    for (const [meal, select] of Object.entries(menuSelects)) {
      options(select, [['', t.chooseMeal], ...menu[meal].map((choice, index) => [String(index), choice.name])]);
    }
    renderMenu();
    for (const task of tasks) {
      const { heading, details, start, burner, chartLabel } = refs.get(task.id);
      heading.textContent = chartLabel.textContent = L(task.name);
      details.textContent = `${L(task.tools)} · ${L(minutes(task.length * 5))}`;
      start.caption.textContent = L(t.start);
      start.select.setAttribute('aria-label', L(startLabel(task)));
      if (burner) {
        burner.caption.textContent = L(t.burner);
        burner.select.setAttribute('aria-label', L(burnerLabel(task)));
        options(burner.select, heatOptions);
      }
    }
    checkRefs.forEach(({ label, select }, index) => {
      const check = checks[index];
      label.textContent = L(check.label);
      options(select, [['', t.choose], ['good', check.good], ['bad', check.bad]]);
    });
    renderSchedule();
    renderChecks();
  });

  // Register controls and every finite feedback state in both languages, including the shuffled quiz.
  const rows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const staticTexts = $$('header [data-zh], main [data-zh]').map(node => pair(node.textContent.trim(), node.dataset.zh));
  const navTexts = $$('[data-nav]').map(section => pair(section.dataset.nav, section.dataset.navZh));
  const both = (parts, separator) => pair(parts.map(part => part.en).join(separator), parts.map(part => part.zh).join(separator));
  const mealChoices = Object.values(menu).flat();
  const menuTexts = mealChoices.flatMap(choice => {
    const detail = [costText(choice.cost, false)];
    if (choice.minutes) detail.push(minutes(choice.minutes));
    if (choice.beans) detail.push(pair('Uses pantry beans', '用上家里的罐装豆子'));
    return [choice.name, both(detail, ' · ')];
  });
  const totals = new Set([8]);
  for (const first of [0, ...menu.breakfast.map(choice => choice.cost)]) {
    for (const second of [0, ...menu.lunch.map(choice => choice.cost)]) totals.add(8 + first + second);
  }
  const timingTexts = [...timeOptions.map(([, label]) => label), pair(time(6), time(6))];
  for (const [index, task] of tasks.entries()) {
    timingTexts.push(task.name, both([task.tools, minutes(task.length * 5)], ' · '), startLabel(task));
    if (task.length > 1) timingTexts.push(lateText(task));
    if (task.heat) timingTexts.push(burnerLabel(task));
    if (task.after) timingTexts.push(orderText(task, tasks.find(prep => prep.id === task.after)));
    for (const other of tasks.slice(index + 1)) {
      if (task.heat && other.heat) timingTexts.push(clashText(task, other, 'A'), clashText(task, other, 'B'));
      if (!task.heat && !other.heat) timingTexts.push(clashText(task, other, 'counter'));
    }
  }

  const quizTexts = [UI.right, UI.nextQ, UI.again];
  for (const { q, options: answers, answer, explain } of questions) {
    quizTexts.push(q, ...answers, explain, both([UI.wrong, answers[answer]], ''));
  }
  for (let i = 0; i <= questions.length; i++) {
    const format = text => pair(...['en', 'zh'].map(lang =>
      text[lang].replace('{n}', i).replace('{s}', i).replace('{t}', questions.length)));
    if (i > 0) quizTexts.push(format(UI.q));
    quizTexts.push(format(UI.done));
  }

  // Include the shared breadcrumb and visible footer links, which the block crawler skips.
  const catalogTexts = [UI.home, UI.all, UI.theme, catalogSubject, lessonTopic].filter(Boolean);
  Lab.readAll(() => [
    ...Lab.blockTexts($('.kitchen-hero')), ...Lab.blockTexts($('main')), ...Lab.blockTexts($('.kitchen-footer')),
    ...rows([
      ...staticTexts, ...navTexts, ...catalogTexts, ...Object.values(t), ...menuTexts, ...timingTexts,
      ...Array.from(totals, total => both([t.cost, costText(total, true)], ' · ')),
      ...Array.from(totals).filter(total => total > 16).map(total => overBudget(total - 16)),
      ...checks.flatMap(check => Object.values(check)), ...quizTexts
    ])
  ]);
  if (Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(quizTexts));
})();
