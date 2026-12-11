(() => {
  const { o, choices, activities } = ScarcityData;
  const { $, $$, L } = Lab;
  const settings = [
    { key: 'afternoon', title: o('Saturday afternoon', '周六下午'), limit: o('One free afternoon', '一个空闲的下午') },
    { key: 'birthday', title: o('Birthday money', '生日红包'), limit: o('$15 to spend or save', '15 美元，可花也可存') },
    { key: 'bedtime', title: o('Before bedtime', '睡觉前'), limit: o('30 minutes left', '还剩 30 分钟') },
    { key: 'county', title: o('The county budget', '县里的预算'), limit: o('$2 million for one project', '200 万美元，只够做一个项目') },
    { key: 'farm', title: o('A Georgia farm', '佐治亚州的农场'), limit: o('100 acres of land', '100 英亩地') },
    { key: 'concert', title: o('Free concert', '免费演唱会'), limit: o('One Friday night', '一个周五晚上') }
  ];
  const firstName = o('Chosen', '选中的活动');
  const secondName = o('Best alternative given up', '放弃的最佳选项');
  const upName = o('Move up', '上移');
  const downName = o('Move down', '下移');
  const concertCaption = o('If the shift comes second, the $40 you could earn is the cost of going to the concert.', '如果去打工排在第二，去听演唱会就意味着放弃 40 美元的收入。');
  const tradeCaption = o('The first card is your choice. The second shows the alternative whose value you give up.', '第一张卡是你的选择。第二张是你放弃的最佳选项。');
  const choice = $('#choiceScene');
  const ranks = $('#ocOpts');
  const orders = choices.map(({ opts }) => opts.map((_, i) => i));
  let selected = settings.length - 1;
  let dragged = null;

  Lab.registerPool(() => [
    firstName, secondName, upName, downName, concertCaption, tradeCaption,
    ...settings.flatMap(s => [s.title, s.limit]),
    ...choices.flatMap(c => [c.t, ...c.opts.map(([, name]) => name)])
  ].map(t => [L(t), Lab.lang]));

  function updateChoice() {
    const setting = settings[selected];
    const order = orders[selected];
    const { opts, t } = choices[selected];
    const [first, second] = order;
    $('#choiceVisual').dataset.scene = setting.key;
    $('#choiceEmblem').textContent = opts[first][0];
    $('#ticketTop').textContent = L(setting.title);
    $('#ticketSub').textContent = L(setting.limit);
    $('#choiceDetail').textContent = L(t);
    $('#chosen').textContent = L(opts[first][1]);
    $('#nextBest').textContent = L(opts[second][1]);
    $('#choiceCaption').textContent = L(setting.key === 'concert' && first === 0 && second === 1 ? concertCaption : tradeCaption);
    ranks.innerHTML = order.map((id, i) => {
      const [emoji, name] = opts[id];
      const rank = i === 0 ? 'sc-rank-first' : i === 1 ? 'sc-rank-second' : '';
      return `<li draggable="true" data-id="${id}"><p class="${rank}"><span aria-hidden="true">${i+1}. ${emoji}</span> ${L(name)}</p><div>
        <button type="button" data-move="-1" aria-disabled="${i === 0}" aria-label="${L(upName)} · ${L(name)}">↑</button>
        <button type="button" data-move="1" aria-disabled="${i === order.length - 1}" aria-label="${L(downName)} · ${L(name)}">↓</button>
      </div></li>`;
    }).join('');
  }

  function reorder(id, target) {
    const order = orders[selected];
    const from = order.indexOf(id);
    if (from < 0 || target < 0 || target >= order.length || from === target) return;
    order.splice(from, 1);
    order.splice(target, 0, id);
    updateChoice();
  }

  ranks.addEventListener('click', event => {
    const button = event.target.closest('[data-move]');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const id = +button.closest('li').dataset.id;
    const direction = +button.dataset.move;
    reorder(id, orders[selected].indexOf(id) + direction);
    ranks.querySelector(`li[data-id="${id}"] [data-move="${direction}"]`).focus();
  });
  ranks.addEventListener('dragstart', event => {
    const card = event.target.closest('li');
    if (!card) return;
    dragged = +card.dataset.id;
    event.dataTransfer.setData('text/plain', String(dragged));
    event.dataTransfer.effectAllowed = 'move';
  });
  ranks.addEventListener('dragover', event => {
    const card = event.target.closest('li');
    if (!card || dragged === null) return;
    event.preventDefault();
    $$('#ocOpts [data-drop]').forEach(node => node.removeAttribute('data-drop'));
    card.toggleAttribute('data-drop', true);
  });
  function clearDrag() {
    dragged = null;
    $$('#ocOpts [data-drop]').forEach(node => node.removeAttribute('data-drop'));
  }
  ranks.addEventListener('dragend', clearDrag);
  ranks.addEventListener('drop', event => {
    const card = event.target.closest('li');
    if (!card || dragged === null) return;
    event.preventDefault();
    reorder(dragged, orders[selected].indexOf(+card.dataset.id));
    clearDrag();
  });
  choice.addEventListener('change', () => { selected = +choice.value; updateChoice(); });
  Lab.onLang(() => {
    choice.innerHTML = settings.map((setting, i) => `<option value="${i}">${L(setting.title)}</option>`).join('');
    choice.value = selected;
    updateChoice();
  });

  const start = ['arc', 'piz', 'soc'];
  const selectedActivities = new Set(start);
  const initialMoney = 40;
  const initialHours = 8;
  const acts = $('#acts');
  const challenges = [
    { text: o('Fit at least three activities into both budgets.', '安排至少三项活动，同时不超出两份预算。'), met: (_, count) => count >= 3 },
    { text: o('Reach 15 fun and 4 future points within both budgets.', '在两份预算内，达到 15 分好玩程度和 4 分长远收获。'), met: ({ fun, fut }) => fun >= 15 && fut >= 4 },
    { text: o('Buy the $60 game within both budgets.', '在两份预算内，买下 60 美元的游戏。'), met: () => selectedActivities.has('game') }
  ];
  const budgetText = {
    fits: o('This plan fits both limits.', '这份计划没有超过两项上限。'),
    empty: o('All eight hours and $40 are free to use.', '还有 8 小时和 40 美元可以安排。'),
    money: o('The plan needs more money. Try adding a job or dropping a purchase.', '这份计划的钱不够。可以加一项打工，或少买一样东西。'),
    time: o('The plan needs more time. Try a shorter activity.', '这份计划的时间不够。可以换一项用时更短的活动。'),
    both: o('The plan needs more time and more money.', '这份计划的时间和钱都不够。')
  };
  const complete = o('Completed', '已完成');
  const hours = o('h', '小时');
  const fun = o('fun', '好玩');
  const future = o('future', '长远');
  Lab.registerPool(() => [
    ...activities.map(a => a.n), ...challenges.map(c => c.text), ...Object.values(budgetText), complete, hours, fun, future
  ].map(t => [L(t), Lab.lang]));

  function showActivities() {
    acts.innerHTML = activities.map(a => {
      const cost = a.m > 0 ? '+$' + a.m : a.m < 0 ? '−$' + -a.m : '$0';
      return `<button type="button" data-k="${a.k}"><span aria-hidden="true">${a.e}</span><b>${L(a.n)}</b>
        <small>${cost} · ${a.h} ${L(hours)} · ${a.fun} ${L(fun)} · ${a.fut} ${L(future)}</small></button>`;
    }).join('');
  }

  function updateBudget(edited = false) {
    const schedule = Array.from(selectedActivities, k => activities.find(a => a.k === k));
    const totals = schedule.reduce((t, a) => {
      t.money += a.m;
      t.hours -= a.h;
      t.fun += a.fun;
      t.fut += a.fut;
      return t;
    }, { money: initialMoney, hours: initialHours, fun: 0, fut: 0 });
    const timeOver = totals.hours < 0;
    const moneyOver = totals.money < 0;
    const status = moneyOver && timeOver ? budgetText.both : moneyOver ? budgetText.money : timeOver ? budgetText.time : schedule.length ? budgetText.fits : budgetText.empty;

    $$('#acts button').forEach(button => button.setAttribute('aria-pressed', String(selectedActivities.has(button.dataset.k))));
    $('#timetable').innerHTML = schedule.map(a => `<span style="flex:${a.h}" title="${L(a.n)}">${a.e}</span>`).join('') +
      (totals.hours > 0 ? `<span data-empty style="flex:${totals.hours}"></span>` : '');
    $('#vMoney').textContent = (moneyOver ? '−$' : '$') + Math.abs(totals.money);
    $('#vHours').textContent = totals.hours + ' ' + L(hours);
    $('#vMoney').toggleAttribute('data-over', moneyOver);
    $('#vHours').toggleAttribute('data-over', timeOver);
    $('#mMoney').style.width = Math.max(0, Math.min(totals.money / 80, 1)) * 100 + '%';
    $('#mHours').style.width = Math.max(0, totals.hours / initialHours) * 100 + '%';
    $('#vFun').textContent = totals.fun;
    $('#vFut').textContent = totals.fut;
    $('#satMsg').textContent = L(status);
    $('#satMsg').toggleAttribute('data-over', moneyOver || timeOver);
    if (edited && !moneyOver && !timeOver) {
      for (const challenge of challenges) challenge.won ||= challenge.met(totals, schedule.length);
    }
    $('#chal').innerHTML = challenges.map(c => `<li${c.won ? ' data-won' : ''}>${L(c.text)}${c.won ? ` <span class="sc-sr" data-noread>${L(complete)}</span>` : ''}</li>`).join('');
  }

  acts.addEventListener('click', event => {
    const button = event.target.closest('[data-k]');
    if (!button) return;
    const key = button.dataset.k;
    if (selectedActivities.has(key)) selectedActivities.delete(key);
    else selectedActivities.add(key);
    updateBudget(true);
  });
  $('#satReset').addEventListener('click', () => { selectedActivities.clear(); updateBudget(); });
  $('#satExample').addEventListener('click', () => {
    selectedActivities.clear();
    start.forEach(key => selectedActivities.add(key));
    updateBudget();
  });
  Lab.onLang(() => { showActivities(); updateBudget(); });
})();

