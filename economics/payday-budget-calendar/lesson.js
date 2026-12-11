(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const money = (amount) => (amount < 0 ? "−" : "") + "$" + Math.abs(amount);
  const signed = (amount) => (amount > 0 ? "+" : "") + money(amount);
  const weekdays = [
    pair("Mon", "周一"), pair("Tue", "周二"), pair("Wed", "周三"), pair("Thu", "周四"),
    pair("Fri", "周五"), pair("Sat", "周六"), pair("Sun", "周日")
  ];
  const weeks = [1, 2, 3, 4].map(n => pair("Week " + n, "第 " + n + " 周"));
  const words = {
    gap: pair("! On some days, the plan needs more cash than is available.", "！有些日子的计划支出超过了当时可用的钱。"),
    clear: pair("Every day ends with cash left.", "每天结束时都有可用余额。"),
    zero: pair("The plan covers every day. At least one day ends right at zero.", "每天的资金都够用，但有一天或几天刚好用完。"),
    prompt: pair("Try the two paydays. Watch the lowest balance.", "切换两个发薪日，观察最低余额。"),
    moved: pair("The tile moved. Check the new balance.", "卡片已移动。看看变化后的余额。"),
    blocked: pair("That date is outside this tile’s window. Use a date marked with an arrow.", "这天不在卡片可调整的范围内。请选择标有箭头的日期。"),
    cancelled: pair("Move cancelled.", "已取消移动。"),
    payWindow: pair("The employer gives two possible paydays: Monday and Friday.", "这笔工资只有两个可能的到账日：周一和周五。"),
    phoneWindow: pair("The phone bill can be paid on day 2 or 3.", "手机费可以在第 2 天或第 3 天支付。"),
    approvedWindow: pair("The provider has approved payment by day 7.", "运营商已同意最晚在第 7 天缴费。"),
    outingWindow: pair("Lin can take the outing on days 4 through 7.", "林可以在第 4 至第 7 天外出游玩。"),
    savingWindow: pair("Move the savings transfer to a day from 19 through 28.", "储蓄转账可安排在第 19 至第 28 天。"),
    approved: pair("The deadline is now Sunday. Try Friday after pay arrives.", "缴费期限已延长到周日。试试在周五工资到账后付款。"),
    restored: pair("The original phone deadline is in effect.", "手机费恢复原来的缴费期限。"),
    late: pair("The second pay tile has moved to week 4. Follow week 3’s balance.", "第二笔工资已移到第四周。看看第三周的余额。"),
    onTime: pair("The second paycheck is back in week 3.", "第二笔工资回到第三周。"),
    empty: pair("No money moves on this day.", "这一天没有资金进出。"),
    footprint: pair("★ This plan covers every day and keeps the $40 savings goal.", "★ 这个方案每天资金都够用，也保留了 40 美元的储蓄目标。"),
    challenge: pair("Keep the $40 savings goal and bring every day to zero or above.", "保留 40 美元的储蓄目标，让每天的余额都达到或高于零。"),
    chooseTile: pair("Choose a tile first", "请先选择卡片"),
    chooseDate: pair("Choose an available date", "请选择可调整的日期"),
    availableDate: pair("Available destination", "可移到这一天"),
    speechError: pair("This browser could not read the live balance aloud.", "此浏览器暂时无法朗读实时余额。"),
    focusDays: pair("Days in the focus week", "本周内的日期"),
    dayEnd: pair("Day-end cash", "日末余额"),
    shortfall: pair("Shortfall", "资金缺口"),
    opening: pair("Opening cash", "期初余额"),
    payIn: pair("Pay in", "工资到账"),
    reserveIn: pair("Reserve in", "储备转入"),
    payments: pair("Payments", "付款"),
    toSavings: pair("To savings", "转入储蓄"),
    ending: pair("Ending cash", "期末余额"),
    weekLow: pair("Lowest day-end balance", "最低日末余额"),
    zeroLine: pair("$0", "0 美元")
  };

  const startCash = 60;
  const startReserve = 60;
  const events = [
    { id: "reserve", kind: "reserve", label: pair("Reserve", "储备转入"), day: 1 },
    { id: "pay", kind: "income", label: pair("Payday", "工资"), amount: 240, move: true },
    { id: "pay2", kind: "income", label: pair("Second pay", "第二笔工资"), amount: 240 },
    { id: "transit", kind: "bill", label: pair("Transit", "交通费"), amount: -30, day: 2 },
    { id: "phone", kind: "bill", label: pair("Phone bill", "手机费"), amount: -55, move: true },
    { id: "outing", kind: "bill", label: pair("Outing", "外出活动"), amount: -20, move: true },
    ...[6, 13, 20, 28].map(day => ({ id: "groceries" + day, kind: "bill", label: pair("Groceries", "买菜"), amount: -45, day })),
    { id: "supplies", kind: "bill", label: pair("Supplies", "用品"), amount: -85, day: 10 },
    { id: "rent", kind: "bill", label: pair("Rent share", "分摊房租"), amount: -65, day: 27 },
    { id: "savings", kind: "save", label: pair("Savings", "储蓄"), amount: -40, move: true }
  ];
  const cashTotals = events.filter(event => event.kind === "income").reduce((sum, event) => sum + event.amount, 0);
  const ticketClass = { reserve: "pd-in", income: "pd-in", bill: "pd-out", save: "pd-save" };
  const moving = events.filter(event => event.move);
  const state = { dates: defaultDates(), buffer: 0, approved: false, picked: "", day: 3, message: "prompt" };
  const example = [
    { calc: "$60", story: pair("Lin starts the week with $60 on hand.", "第一周开始时，林手头有 60 美元。") },
    { calc: "$60 − $30 = $30", story: pair("Transit costs $30. That leaves $30 for the next day.", "交通费花了 30 美元。第二天还可以用 30 美元。") },
    { calc: "$30 − $55 = −$25", story: pair("The $55 phone bill comes due. The plan is $25 short.", "55 美元的手机费到期了。按计划付款还差 25 美元。") },
    { calc: "−$25 − $20 = −$45", story: pair("The plan includes a $20 outing. That deepens the gap to $45.", "计划中有一笔 20 美元的外出活动开支，缺口扩大到 45 美元。") },
    { calc: "−$45 + $240 = $195", story: pair("Payday fills the gap. The plan now shows $195 left.", "工资到账填补了缺口。按原计划算，现在还剩 195 美元。") }
  ];
  const exampleRange = $("pd-example-day");
  const exampleButtons = [...document.querySelectorAll(".pd-example-steps button")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const grid = $("pd-grid");
  const chart = $("pd-chart");
  const context = chart.getContext("2d");
  let demoTimer = 0, arriveTimer = 0, dragging = "", chartFrame = 0, lastValues, lastWeek;
  let days, low, pendingOpening = true;
  let tabDate = state.day;

  function defaultDates(pay = 5) {
    return { pay, pay2: 19, phone: 3, outing: 4, savings: 20 };
  }

  function allowed(id, day) {
    switch (id) {
      case "pay": return day === 1 || day === 5;
      case "phone": return day >= 2 && day <= (state.approved ? 7 : 3);
      case "outing": return day >= 4 && day <= 7;
      case "savings": return day >= 19 && day <= 28;
      default: return false;
    }
  }

  function simulate() {
    let cash = startCash;
    return Array.from({ length: 28 }, (_, index) => {
      const date = index + 1;
      const opening = cash;
      const entries = events
        .filter(event => (event.day ?? state.dates[event.id]) === date && (event.id !== "reserve" || state.buffer))
        .map(event => ({ ...event, amount: event.amount ?? state.buffer }));
      cash += entries.reduce((sum, event) => sum + event.amount, 0);
      return { date, entries, opening, cash };
    });
  }

  function element(tag, className, content) {
    const node = document.createElement(tag);
    node.className = className;
    if (content != null) node.textContent = content;
    return node;
  }

  function button(className, content) {
    const node = element("button", className, content);
    node.type = "button";
    return node;
  }

  const heads = weekdays.map(() => element("span", "pd-weekday"));
  const dayButtons = Array.from({ length: 28 }, (_, index) => {
    const node = button("pd-day");
    node.dataset.date = index + 1;
    node.dataset.noread = "";
    return node;
  });
  grid.append(...heads, ...dayButtons);
  const selectButtons = moving.map(event => {
    const node = button("pd-pick");
    node.dataset.pick = event.id;
    return node;
  });
  $("pd-picks").append(...selectButtons);
  const weeksButtons = weeks.map((_, index) => {
    const node = button("");
    node.addEventListener("click", () => inspect(index * 7 + 1));
    return node;
  });
  $("pd-weeks").append(...weeksButtons);
  const ribbonButtons = weekdays.map((_, index) => {
    const node = button("");
    node.dataset.noread = "";
    node.addEventListener("click", () => inspect(weekIndex() * 7 + index + 1));
    return node;
  });
  $("pd-days").append(...ribbonButtons);

  function setText(node, value) {
    const next = L(value);
    if ((node.dataset.pdText !== next) || !node.textContent) {
      node.textContent = next;
      node.dataset.pdText = next;
    }
  }

  function dateName(date) {
    return Lab.lang === "zh" ? "第 " + date + " 天" : "Day " + date;
  }

  function makeTicket(event, index) {
    const node = element("span", "pd-ticket " + ticketClass[event.kind]);
    node.dataset.ticket = event.id;
    node.draggable = Boolean(event.move);
    node.toggleAttribute("data-picked", state.picked === event.id || dragging === event.id);
    node.style.setProperty("--pd-index", index);
    const name = element("span", "pd-ticket-name", L(event.label));
    const amount = element("span", "", signed(event.amount));
    amount.dataset.noread = "";
    node.append(name, amount);
    return node;
  }

  function renderCalendar() {
    heads.forEach((node, i) => setText(node, weekdays[i]));
    days.forEach(({ date, entries, cash }, i) => {
      const node = dayButtons[i];
      node.setAttribute("aria-pressed", date === state.day);
      node.tabIndex = date === tabDate ? 0 : -1;
      node.toggleAttribute("data-week", Math.floor(i / 7) === weekIndex());
      node.toggleAttribute("data-short", cash < 0);
      node.style.setProperty("--pd-week", Math.floor(i / 7));
      const entryLabels = entries.map(event => L(event.label) + " " + signed(event.amount));
      const label = [dateName(date), L(weekdays[i % 7]), ...entryLabels, L(words.dayEnd) + " " + money(cash)];
      if (cash < 0) label.push(L(words.shortfall));
      node.setAttribute("aria-label", label.join(Lab.lang === "zh" ? "，" : ", "));
      const top = element("span", "pd-day-top", date);
      const target = element("span", "pd-target", "↴");
      target.setAttribute("aria-hidden", "true");
      top.append(target);
      if (cash < 0) top.append(element("span", "pd-flag", "!"));
      node.replaceChildren(top, ...entries.map(makeTicket));
    });
    markTargets();
  }

  function markTargets() {
    dayButtons.forEach((node, index) => {
      const canMove = allowed(dragging || state.picked, index + 1);
      node.toggleAttribute("data-target", canMove);
      node.querySelector(".pd-target").hidden = !canMove;
      if (canMove) node.setAttribute("aria-description", L(words.availableDate));
      else node.removeAttribute("aria-description");
      node.querySelectorAll("[data-ticket]").forEach(ticket => {
        ticket.toggleAttribute("data-picked", ticket.dataset.ticket === (dragging || state.picked));
      });
    });
  }

  const weekIndex = () => Math.floor((state.day - 1) / 7);
  const focusWeek = () => days.slice(weekIndex() * 7, weekIndex() * 7 + 7);

  function weekSummary() {
    const week = focusWeek();
    const summary = { opening: week[0].opening, income: 0, reserve: 0, bill: 0, save: 0, end: week[6].cash };
    week.forEach(day => day.entries.forEach(event => { summary[event.kind] += event.amount; }));
    return summary;
  }

  function renderLedger() {
    const summary = weekSummary();
    const { entries, cash } = days[state.day - 1];
    $("pd-day-label").textContent = dateName(state.day);
    $("pd-day-cash").textContent = money(cash);
    $("pd-opening").textContent = money(summary.opening);
    $("pd-pay-in").textContent = signed(summary.income);
    $("pd-reserve-in").textContent = signed(summary.reserve);
    $("pd-paid").textContent = signed(summary.bill);
    $("pd-saved").textContent = signed(summary.save);
    $("pd-week-end").textContent = money(summary.end);
    const detail = $("pd-detail");
    const key = Lab.lang + ":" + entries.map(({ id, amount }) => id + amount).join("|");
    if (detail.dataset.entries === key) return;
    detail.dataset.entries = key;
    const list = entries.map(event => {
      const item = element("li", "");
      const label = element("span", "", L(event.label));
      const amount = element("span", "", signed(event.amount));
      amount.dataset.noread = "";
      item.append(label, amount);
      return item;
    });
    detail.replaceChildren(...(list.length ? list : [element("li", "", L(words.empty))]));
  }

  function renderRibbon() {
    const week = focusWeek();
    $("pd-days").setAttribute("aria-label", L(words.focusDays));
    weeksButtons.forEach((node, index) => {
      setText(node, weeks[index]);
      node.setAttribute("aria-pressed", index === weekIndex());
    });
    ribbonButtons.forEach((node, index) => {
      const day = week[index];
      node.replaceChildren(element("span", "", L(weekdays[index])), element("strong", "", money(day.cash)));
      node.setAttribute("aria-pressed", day.date === state.day);
      node.toggleAttribute("data-short", day.cash < 0);
      node.setAttribute("aria-label", [dateName(day.date), L(weekdays[index]), L(words.dayEnd) + " " + money(day.cash)].join(", "));
    });
    animateChart(week.map(day => day.cash));
  }

  function renderDesk() {
    $("pd-income").textContent = money(cashTotals);
    $("pd-low").textContent = money(low);
    $("pd-low-box").toggleAttribute("data-short", low < 0);
    $("pd-end").textContent = money(days[27].cash);
    const status = $("pd-status");
    setText(status, low < 0 ? words.gap : low === 0 ? words.zero : words.clear);
    status.toggleAttribute("data-short", low < 0);
    document.querySelectorAll("[data-pay]").forEach(node => {
      node.setAttribute("aria-pressed", state.dates.pay === Number(node.dataset.pay));
    });
    selectButtons.forEach((node, index) => {
      setText(node, moving[index].label);
      node.setAttribute("aria-pressed", node.dataset.pick === state.picked);
    });
    const destination = $("pd-destination");
    const pendingDate = destination.dataset.item === state.picked ? destination.value : "";
    destination.dataset.item = state.picked;
    renderDates(destination, datesFor(state.picked), pendingDate, state.picked ? words.chooseDate : words.chooseTile);
    destination.disabled = !state.picked;
    $("pd-apply-date").disabled = !destination.value;
    const message = $("pd-message");
    setText(message, words[state.message]);
    message.toggleAttribute("data-warning", state.message === "blocked");
  }

  function render() {
    days = simulate();
    low = Math.min(...days.map(day => day.cash));
    renderCalendar();
    renderDesk();
    renderRibbon();
    renderLedger();
    renderBridge();
  }

  const datesFor = id => days.filter(({ date }) => allowed(id, date)).map(({ date }) => date);

  function renderDates(select, dates, value, placeholder) {
    const key = [Lab.lang, ...dates, placeholder ? L(placeholder) : ""].join("|");
    if (select.dataset.options !== key) {
      const options = dates.map(date => {
        const label = date <= 7 ? L(weekdays[date - 1]) + " · " + dateName(date) : dateName(date);
        return new Option(label, date);
      });
      if (placeholder) options.unshift(new Option(L(placeholder), ""));
      select.replaceChildren(...options);
      select.dataset.options = key;
    }
    select.value = value;
  }

  function displayBalance(id, value) {
    const output = $(id);
    output.textContent = money(value);
    output.toggleAttribute("data-short", value < 0);
  }

  function renderBridge() {
    $("pd-approval").checked = state.approved;
    renderDates($("pd-phone-date"), datesFor("phone"), state.dates.phone);
    renderDates($("pd-savings-date"), datesFor("savings"), state.dates.savings);
    $("pd-buffer").value = state.buffer;
    $("pd-buffer").setAttribute("aria-valuetext", Lab.lang === "zh" ? state.buffer + " 美元" : money(state.buffer));
    $("pd-buffer-value").textContent = money(state.buffer);
    $("pd-reserve").textContent = money(startReserve - state.buffer);
    displayBalance("pd-bridge-end", days[27].cash);
    displayBalance("pd-bridge-low", Math.min(...days.slice(0, 7).map(day => day.cash)));
    $("pd-delay").checked = state.dates.pay2 === 22;
    $("pd-next-pay").textContent = dateName(state.dates.pay2);
    displayBalance("pd-week-three", days[20].cash);
    setText($("pd-challenge"), state.dates.pay2 === 22 && low >= 0 ? words.footprint : words.challenge);
  }

  function renderExample() {
    const index = Number(exampleRange.value) - 1;
    exampleRange.setAttribute("aria-valuetext", L(weekdays[index]));
    exampleButtons.forEach((node, i) => node.setAttribute("aria-pressed", i === index));
    $("pd-example-calc").textContent = example[index].calc;
    setText($("pd-example-story"), example[index].story);
  }

  exampleRange.addEventListener("input", renderExample);
  exampleButtons.forEach((node, index) => node.addEventListener("click", () => {
    exampleRange.value = index + 1;
    renderExample();
  }));

  function paintChart(values) {
    if (!context || !values) return;
    const width = chart.clientWidth;
    const height = chart.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (chart.width !== pixelWidth || chart.height !== pixelHeight) {
      chart.width = pixelWidth;
      chart.height = pixelHeight;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    const style = getComputedStyle(chart);
    const green = style.getPropertyValue("--pd-chart").trim();
    const amber = style.getPropertyValue("--pd-alert").trim();
    const muted = style.getPropertyValue("--pd-muted").trim();
    const paper = style.getPropertyValue("--pd-paper").trim();
    const x = (i) => (i + 0.5) * width / 7;
    const y = (v) => 13 + (380 - v) * (height - 36) / 465;
    const zero = y(0);
    const selected = (state.day - 1) % 7;
    const line = () => {
      context.beginPath();
      context.moveTo(x(0), y(values[0]));
      values.slice(1).forEach((value, i) => context.lineTo(x(i + 1), y(value)));
    };
    context.fillStyle = amber;
    context.globalAlpha = 0.10;
    context.fillRect(0, zero, width, height - zero);
    context.fillStyle = green;
    line();
    context.lineTo(x(6), zero);
    context.lineTo(x(0), zero);
    context.closePath();
    context.fill();
    context.globalAlpha = 1;
    context.strokeStyle = muted;
    context.setLineDash([5, 5]);
    context.beginPath();
    context.moveTo(0, zero);
    context.lineTo(width, zero);
    context.stroke();
    context.setLineDash([]);
    context.font = "700 14px Nunito, sans-serif";
    context.fillStyle = muted;
    context.textAlign = "right";
    context.fillText(L(words.zeroLine), width - 4, zero - 7);
    context.strokeStyle = green;
    context.lineWidth = 3;
    line();
    context.stroke();
    values.forEach((value, i) => {
      context.beginPath();
      context.arc(x(i), y(value), i === selected ? 7 : 4, 0, Math.PI * 2);
      context.fillStyle = value < 0 ? amber : green;
      context.fill();
      context.strokeStyle = paper;
      context.lineWidth = 1.5;
      context.stroke();
      if (value < 0) {
        context.fillStyle = amber;
        context.textAlign = "center";
        context.fillText("!", x(i), y(value) + 19);
      }
    });
    if (selected >= 0) {
      context.beginPath();
      context.arc(x(selected), y(values[selected]), 10, 0, Math.PI * 2);
      context.strokeStyle = values[selected] < 0 ? amber : green;
      context.lineWidth = 1;
      context.stroke();
    }
  }

  function animateChart(values) {
    cancelAnimationFrame(chartFrame);
    const from = lastValues;
    const interpolate = from && lastWeek === weekIndex() && !motion.matches && values.some((value, i) => value !== from[i]);
    lastWeek = weekIndex();
    if (!interpolate) {
      lastValues = values;
      paintChart(values);
      return;
    }
    const start = performance.now();
    function frame(now) {
      const fraction = Math.min((now - start) / 390, 1);
      const progress = 1 - (1 - fraction) ** 3;
      lastValues = values.map((value, i) => from[i] + (value - from[i]) * progress);
      paintChart(lastValues);
      if (fraction < 1 && !motion.matches) chartFrame = requestAnimationFrame(frame);
      else {
        lastValues = values;
        paintChart(values);
      }
    }
    chartFrame = requestAnimationFrame(frame);
  }

  function flyTile(id, before) {
    const node = grid.querySelector('[data-ticket="' + id + '"]');
    if (!node || !before || motion.matches || !node.animate) return;
    const after = node.getBoundingClientRect();
    node.animate([
      { transform: "translate(" + (before.left - after.left) + "px," + (before.top - after.top) + "px)", zIndex: 3 },
      { transform: "translate(0,0)", zIndex: 3 }
    ], { duration: 590, easing: "cubic-bezier(.24,.76,.27,1)" });
  }

  function stopOpening() {
    pendingOpening = false;
    clearTimeout(demoTimer);
    clearTimeout(arriveTimer);
    demoTimer = 0;
    arriveTimer = 0;
    grid.classList.remove("pd-arrive");
  }

  function opening() {
    stopOpening();
    Object.assign(state, { dates: defaultDates(motion.matches ? 5 : 1), buffer: 0, approved: false, picked: "", day: 3, message: "prompt" });
    tabDate = 3;
    render();
    if (motion.matches) return;
    grid.classList.add("pd-arrive");
    arriveTimer = setTimeout(() => grid.classList.remove("pd-arrive"), 850);
    demoTimer = setTimeout(() => move("pay", 5, true), 1450);
  }

  function inspect(day) {
    stopOpening();
    state.day = day;
    tabDate = day;
    render();
  }

  function select(id) {
    stopOpening();
    state.picked = state.picked === id ? "" : id;
    const windows = { pay: "payWindow", phone: state.approved ? "approvedWindow" : "phoneWindow", outing: "outingWindow", savings: "savingWindow" };
    state.message = state.picked ? windows[id] : "cancelled";
    markTargets();
    renderDesk();
  }

  function move(id, date, demo = false) {
    stopOpening();
    if (!allowed(id, date)) {
      state.message = "blocked";
      renderDesk();
      return;
    }
    const before = grid.querySelector('[data-ticket="' + id + '"]')?.getBoundingClientRect();
    state.dates[id] = date;
    state.picked = "";
    state.day = demo ? 3 : date;
    tabDate = state.day;
    state.message = demo ? "prompt" : "moved";
    render();
    flyTile(id, before);
  }

  function clickDate(event) {
    const day = event.target.closest("[data-date]");
    if (!day) return;
    const date = Number(day.dataset.date);
    if (state.picked) return move(state.picked, date);
    const tile = event.target.closest("[data-ticket]");
    if (tile?.draggable) return select(tile.dataset.ticket);
    inspect(date);
  }

  grid.addEventListener("click", clickDate);
  grid.addEventListener("keydown", event => {
    const node = event.target.closest("[data-date]");
    if (!node) return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = Math.max(0, Math.min(27, Number(node.dataset.date) - 1 + step));
    node.tabIndex = -1;
    dayButtons[index].tabIndex = 0;
    tabDate = index + 1;
    dayButtons[index].focus();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && state.picked) select(state.picked);
  });
  grid.addEventListener("dragstart", event => {
    const tile = event.target.closest("[data-ticket]");
    if (!tile?.draggable) return;
    stopOpening();
    dragging = tile.dataset.ticket;
    event.dataTransfer.setData("text/plain", dragging);
    event.dataTransfer.effectAllowed = "move";
    markTargets();
  });
  grid.addEventListener("dragover", event => {
    const node = event.target.closest("[data-date]");
    if (!dragging || !node) return;
    event.preventDefault();
    const fits = allowed(dragging, Number(node.dataset.date));
    event.dataTransfer.dropEffect = "move";
    grid.querySelector("[data-over]")?.removeAttribute("data-over");
    node.toggleAttribute("data-over", fits);
  });
  grid.addEventListener("dragleave", event => {
    const node = event.target.closest("[data-date]");
    if (node && !node.contains(event.relatedTarget)) node.removeAttribute("data-over");
  });
  grid.addEventListener("drop", event => {
    const node = event.target.closest("[data-date]");
    if (!node || !dragging) return;
    event.preventDefault();
    const id = dragging;
    dragging = "";
    node.removeAttribute("data-over");
    move(id, Number(node.dataset.date));
    markTargets();
  });
  grid.addEventListener("dragend", () => {
    dragging = "";
    grid.querySelector("[data-over]")?.removeAttribute("data-over");
    markTargets();
  });
  selectButtons.forEach(node => node.addEventListener("click", () => select(node.dataset.pick)));
  $("pd-destination").addEventListener("change", event => {
    $("pd-apply-date").disabled = !event.target.value;
  });
  $("pd-apply-date").addEventListener("click", () => {
    const id = state.picked;
    move(id, Number($("pd-destination").value));
    selectButtons.find(node => node.dataset.pick === id)?.focus({ preventScroll: true });
  });
  document.querySelectorAll("[data-pay]").forEach(node => node.addEventListener("click", () => move("pay", Number(node.dataset.pay))));
  $("pd-replay").addEventListener("click", opening);
  $("pd-approval").addEventListener("change", event => {
    stopOpening();
    state.approved = event.target.checked;
    if (!state.approved && state.dates.phone > 3) state.dates.phone = 3;
    state.picked = "";
    state.message = state.approved ? "approved" : "restored";
    render();
  });
  $("pd-phone-date").addEventListener("change", event => move("phone", Number(event.target.value)));
  $("pd-savings-date").addEventListener("change", event => move("savings", Number(event.target.value)));
  $("pd-buffer").addEventListener("input", event => {
    stopOpening();
    state.buffer = Number(event.target.value);
    render();
  });
  $("pd-delay").addEventListener("change", event => {
    stopOpening();
    const late = event.target.checked;
    const before = grid.querySelector('[data-ticket="pay2"]')?.getBoundingClientRect();
    state.dates.pay2 = late ? 22 : 19;
    state.day = late ? 21 : 19;
    tabDate = state.day;
    state.picked = "";
    state.message = late ? "late" : "onTime";
    render();
    flyTile("pay2", before);
  });

  $("pd-speak").addEventListener("click", () => {
    const week = focusWeek();
    const summary = weekSummary();
    const zh = Lab.lang === "zh";
    const dollars = value => zh ? (value < 0 ? "负 " : "") + Math.abs(value) + " 美元" : (value < 0 ? "minus " : "") + Math.abs(value) + " US dollars";
    const punct = zh ? "。" : ". ";
    const join = zh ? "，" : ", ";
    const figures = [
      [words.opening, summary.opening], [words.payIn, summary.income], [words.reserveIn, summary.reserve],
      [words.payments, -summary.bill], [words.toSavings, -summary.save], [words.ending, summary.end],
      [words.weekLow, Math.min(...week.map(day => day.cash))]
    ];
    const note = $("pd-speech-note");
    note.hidden = true;
    const showSpeechError = () => {
      setText(note, words.speechError);
      note.hidden = false;
    };
    if (!window.speechSynthesis) {
      showSpeechError();
      return;
    }
    Lab.speak([L(weeks[weekIndex()]), ...figures.map(([name, amount]) => L(name) + join + dollars(amount))].join(punct) + punct, {
      onend: ok => {
        if (!ok && Lab.lang === (zh ? "zh" : "en")) showSpeechError();
      }
    });
  });

  const quiz = [
    {
      q: pair("Lin starts the month with $60. Where does it go in the plan?", "月初林手上已有 60 美元。在预算里应记到哪里？"),
      options: [pair("Week 1 opening balance", "第一周期初余额"), pair("Pay from work this month", "本月工资"), pair("A new bill", "新账单"), pair("A savings transfer this month", "本月储蓄转账")],
      explain: pair("Opening cash is already available when the calendar starts. Future pay goes on the dates it arrives.", "期初余额是日历开始时已有的钱。之后收到的工资记在各自的到账日。")
    },
    {
      q: pair("A $240 paycheck moves from Monday to Friday. What changes?", "一笔 240 美元的工资从周一推迟到周五。什么发生了变化？"),
      options: [pair("When the $240 is available", "这 240 美元何时可用"), pair("Total monthly pay", "整月工资总额"), pair("The amount of every bill", "每张账单的金额"), pair("The opening balance", "期初余额")],
      explain: pair("The same amount arrives later. Earlier bills may come due before that money is available.", "金额相同，到账时间变晚。前面的账单可能在工资到账前就到期。")
    },
    {
      q: pair("A bill is due on Wednesday. The provider agrees to a new deadline on Sunday. Which plan fits?", "一张账单原定周三到期，服务商同意延长到周日。哪种安排可行？"),
      options: [pair("Pay Friday after the paycheck clears", "周五等工资到账后再付款"), pair("Pay the following Monday", "下周一付款"), pair("Remove the bill from the budget", "从预算里删掉这笔账单"), pair("Subtract the bill from the paycheck amount", "把账单金额从工资金额中扣掉再记工资")],
      explain: pair("Friday is within the approved window. The amount is still due, so keep it in the calendar.", "周五在同意的期限内。仍须支付原来的金额，所以要保留这笔账目。")
    },
    {
      q: pair("A week starts with $60. Pay is $240 and payments are $150. What is the ending balance?", "一周期初有 60 美元，收到工资 240 美元，支出 150 美元。期末余额是多少？"),
      options: [pair("$150", "150 美元"), pair("$90", "90 美元"), pair("$210", "210 美元"), pair("$300", "300 美元")],
      explain: pair("Add the $240 received to $60 on hand. Subtract the $150 paid out to get $150.", "先把手上的 60 美元和收到的 240 美元相加，再减去支出的 150 美元，得到 150 美元。")
    },
    {
      q: pair("Week 1 ends at $150. What carries into week 2?", "第一周的期末余额是 150 美元。结转到第二周的是什么？"),
      options: [pair("$150 as the new opening balance", "150 美元，作为新的期初余额"), pair("$240 as new wages", "240 美元，作为新工资"), pair("$60 as the new opening balance", "60 美元，作为新的期初余额"), pair("$150 in new bills", "150 美元，作为新账单")],
      explain: pair("Carryover means week 1’s ending cash is week 2’s starting cash.", "结转就是把第一周的期末余额记为第二周的期初余额。")
    },
    {
      q: pair("Wednesday shows −$25. Month-end cash is $65. What does the Wednesday number show?", "周三显示 −25 美元，月底仍有 65 美元。周三的数字说明什么？"),
      options: [pair("The plan is $25 short on Wednesday.", "按这个计划，周三还差 25 美元。"), pair("The month ends $25 short.", "月底还差 25 美元。"), pair("Wednesday brings new income of $25.", "周三有 25 美元的新收入。"), pair("The bill costs exactly $25.", "账单金额正好是 25 美元。")],
      explain: pair("A negative daily balance shows what is missing on that day. Later income can raise the ending balance.", "日末余额为负，说明当天资金不足。后来到账的钱可以让期末余额回升。")
    },
    {
      q: pair("Lin moves $50 from a $60 reserve into spendable cash. What happens?", "林从 60 美元的应急储备转出 50 美元，用于周转。会发生什么？"),
      options: [pair("Spendable cash rises $50. The reserve has $10 left.", "可用余额增加 50 美元，储备剩 10 美元。"), pair("Work income rises by $50.", "工资收入增加 50 美元。"), pair("The reserve rises to $110.", "储备增加到 110 美元。"), pair("The next bill costs $50 less.", "下一张账单少付 50 美元。")],
      explain: pair("The transfer moves existing money between two places. It covers a timing gap and leaves a smaller reserve.", "转账只是把已有的钱挪了个地方。它能解决一时的周转问题，也会让储备变少。")
    },
    {
      q: pair("Pay shifts from day 19 to day 22. Which change keeps the savings goal and gives week 3 more cash?", "工资从第 19 天推迟到第 22 天。哪种安排既保留储蓄目标，又让第三周可用的钱多一些？"),
      options: [pair("Move the day 20 savings transfer to day 22.", "把第 20 天的储蓄转账挪到第 22 天。"), pair("Move the day 20 savings transfer to day 19.", "把第 20 天的储蓄转账提前到第 19 天。"), pair("Mark the paycheck as received on day 19.", "把工资照样记成第 19 天到账。"), pair("Add another savings transfer on day 21.", "第 21 天再加一笔储蓄转账。")],
      explain: pair("The $40 stays available through week 3. It still moves into savings once pay arrives in week 4.", "这 40 美元会留在可用余额中，直到第三周结束。第四周工资到账后，这笔钱仍会转入储蓄。")
    }
  ].map(question => ({ ...question, answer: 0 }));

  const spokenRows = (values) => values.flatMap(({ en, zh }) => [[en, "en"], [zh, "zh"]]);
  const staticTexts = Array.from(document.querySelectorAll(".payday [data-zh], .payday [data-zh-html]"), node => {
    if (node.hasAttribute("data-zh")) return pair((node.dataset.en ?? node.textContent).trim(), node.dataset.zh);
    const template = document.createElement("template");
    template.innerHTML = node.dataset.zhHtml;
    const zh = template.content.textContent.trim();
    template.innerHTML = node.dataset.enHtml ?? node.innerHTML;
    return pair(template.content.textContent.trim(), zh);
  });
  Lab.readAll(() => spokenRows([
    ...staticTexts, ...Object.values(words), ...weekdays, ...weeks, ...events.map(event => event.label),
    ...example.map(step => step.story), Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
  ]));
  Lab.registerPool(() => spokenRows(quiz.flatMap(question => [
    question.q, ...question.options, question.explain,
    pair(Lab.UI.wrong.en + question.options[0].en, Lab.UI.wrong.zh + question.options[0].zh)
  ])));

  const quizHost = $("pd-quiz");
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizQuestion = quizHost.querySelector(".qtext");
  const quizNext = quizHost.querySelector(".qnext");
  const quizFeedback = quizHost.querySelector(".feedback");
  quizQuestion.tabIndex = -1;
  quizFeedback.setAttribute("role", "status");
  quizHost.querySelector(".explain").id = "pd-quiz-explanation";
  quizNext.setAttribute("aria-describedby", "pd-quiz-explanation");
  quizHost.addEventListener("click", event => {
    if (event.target.closest(".opt") && event.detail === 0) quizNext.focus();
    if (event.target.closest(".qnext")) quizQuestion.focus();
  });
  Lab.onLang(() => {
    render();
    renderExample();
    if (!$("pd-speech-note").hidden) setText($("pd-speech-note"), words.speechError);
    document.querySelector(".lab-nav .home")?.setAttribute("aria-label", L(Lab.UI.home));
    const voice = document.querySelector(".lab-voice");
    if (voice) voice.setAttribute("aria-label", L(pair("Read-aloud voice", "朗读声音")));
    const theme = document.querySelector(".lab-theme");
    if (theme) {
      theme.title = L(Lab.UI.theme);
      theme.setAttribute("aria-label", theme.title);
    }
  });
  Lab.ready(() => {
    const previewTopic = !Lab.topic && Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    if (previewTopic) {
      const crumb = element("span", "t");
      document.querySelector(".lab-nav .crumb")?.append(crumb);
      Lab.onLang(() => {
        crumb.textContent = "/ " + L(previewTopic);
        document.title = L(previewTopic) + " · " + L(Lab.UI.home);
      });
    }
  });
  new ResizeObserver(() => paintChart(lastValues)).observe(chart);
  window.addEventListener("labtheme", () => paintChart(lastValues));
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => paintChart(lastValues));
  motion.addEventListener("change", event => {
    if (event.matches && demoTimer) move("pay", 5, true);
  });
  const stage = $("pd-stage");
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    if (pendingOpening) opening();
  }, { threshold: 0.2 });
  stage.closest(".pd-exhibit").addEventListener("pointerdown", stopOpening);
  stage.closest(".pd-exhibit").addEventListener("keydown", stopOpening);
  observer.observe(stage);
})();
