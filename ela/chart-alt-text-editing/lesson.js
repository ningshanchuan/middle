(() => {
  "use strict";

  const B = (en, zh) => ({ en, zh });
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const L = text => Lab.L(text);
  const maxVisits = 90;
  const months = [
    { name: B("January", "1 月"), label: B("Jan", "1 月"), visits: 60 },
    { name: B("February", "2 月"), label: B("Feb", "2 月"), visits: 66 },
    { name: B("March", "3 月"), label: B("Mar", "3 月"), visits: 36, estimate: true },
    { name: B("April", "4 月"), label: B("Apr", "4 月"), visits: 72 },
    { name: B("May", "5 月"), label: B("May", "5 月"), visits: 90 }
  ];
  const dip = months.findIndex(month => month.estimate);
  const firstMonth = 0;
  const lastMonth = months.length - 1;
  const allPoints = months.map((_, index) => index);
  const zoneNames = {
    short: B("Short alt text", "简短替代文本"),
    long: B("Long description", "详细说明"),
    table: B("Table notes", "数据表附注")
  };
  const details = [
    { id: "scope", start: "short", label: B("Subject and time span", "主题和时间范围"),
      text: B("Line chart of library visits from January to May.", "折线图显示 1 至 5 月图书馆的到访人次。") },
    { id: "unit", start: "long", label: B("What counts as a visit", "到访人次的含义"),
      text: B("Each visit counts once. The same person can visit more than once.", "每到访一次计一人次。同一个人可以多次到访。") },
    { id: "overall", start: "long", label: B("Overall rise", "总体上升"), points: [firstMonth, lastMonth],
      text: B(`Visits rose overall, from ${months[firstMonth].visits} in January to ${months[lastMonth].visits} in May.`,
        `到访人次总体上升，从 1 月的 ${months[firstMonth].visits} 增至 5 月的 ${months[lastMonth].visits}。`) },
    { id: "dip", start: "table", label: B("March dip", "3 月低谷"), points: [dip],
      text: B(`Visits fell to about ${months[dip].visits} in March and then rose again.`,
        `到访人次在 3 月降至约 ${months[dip].visits}，随后回升。`) },
    { id: "estimate", start: "table", label: B("How March was estimated", "3 月数值的估算方法"),
      text: B("March’s total is an estimate based on counts from selected days.", "3 月的总人次是根据部分日期的记录估算的。") }
  ];
  const T = {
    counted: B("Counted", "逐次记录"),
    estimated: B("Estimate", "估计值"),
    unknown: B("Value unstated", "说明未给出数值"),
    original: B("Line chart of library visits, January to May. The plotted values are in the data table.",
      "1 至 5 月图书馆到访人次折线图。图上的数值见数据表。"),
    sketch: B("Listener’s sketch", "听者的草图"),
    add: B("Describe the March dip", "把 3 月低谷写进说明"),
    remove: B("Move the March dip to the table", "把 3 月低谷移到数据表附注"),
    replay: B("Replay opening", "重播开场"),
    pause: B("Pause opening", "暂停开场"),
    resume: B("Resume opening", "继续播放"),
    missingDip: B("March has no value in the spoken text. The sketch misses the dip.", "口头说明没给出 3 月的数值，草图上就少了这个低谷。"),
    drawnDip: B("The March sentence adds an open circle at the estimated value.", "草图根据 3 月的句子，用空心圆标出了估计值。"),
    onePoint: B("March has a point. The sketch needs the January and May values to show the overall change.", "草图上有 3 月的数据点。还需要 1 月和 5 月的数值才能画出总体变化。"),
    noPoints: B("The spoken text gives no values. Move a sentence with numbers into it.", "口头说明里没有数值。可以移入一句含有数值的话。"),
    received: B("Select a card to change where it appears.", "选一张卡片，就能改变它出现的位置。"),
    selected: B("Card selected. Choose a panel.", "已选中卡片。请选择一栏。"),
    moved: B("Card moved. Check what the spoken text now includes.", "卡片已移动。看看口头说明现在包含哪些内容。"),
    samePlace: B("That card is already in this panel.", "这张卡片已经在这一栏。"),
    reset: B("Starting description restored.", "已恢复开场说明。"),
    panelEmpty: B("This panel has no cards.", "这一栏还没有卡片。"),
    draftEmpty: B("Write a draft before playing it.", "先写一句，再试听。"),
    playing: B("Playing audio…", "正在朗读……"),
    finished: B("Audio finished.", "朗读完毕。"),
    stopped: B("Audio stopped.", "已停止朗读。"),
    unavailable: B("Audio is unavailable here. You can read the text on the page.", "这里暂时无法播放音频。可以直接阅读页面上的文字。")
  };
  const startingLayout = Object.fromEntries(details.map(detail => [detail.id, detail.start]));
  const state = { layout: { ...startingLayout }, month: dip, overlay: false, selected: null };
  const drafts = { en: "", zh: "" };
  let feedback = T.received;
  let drag = null;
  let activeAudio = null;
  const audioDraft = $("#own-text");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const x = index => (index + .5) / months.length * 100;
  const y = month => (1 - month.visits / maxVisits) * 100;
  const coordinates = points => points.map(index => `${x(index)},${y(months[index])}`).join(" ");
  const spoken = key => state.layout[key] !== "table";
  const sketchPoints = () => details.filter(detail => spoken(detail.id)).flatMap(detail => detail.points || []).sort((a, b) => a - b);
  const monthText = (index, markEstimate) => {
    const month = months[index];
    return L(B(`${month.name.en} · ${markEstimate ? "about " : ""}${month.visits} visits`,
      `${month.name.zh} · ${markEstimate ? "约 " : ""}${month.visits} 人次`));
  };
  const unknownText = index => `${L(months[index].name)} · ${L(T.unknown)}`;

  function buildPlot(host, original, mini = false) {
    const ticks = [90, 60, 30, 0].map(value => `<span style="top:${y({ visits: value })}%">${value}</span>`).join("");
    host.className = "cl-plot";
    host.innerHTML = `
      <div class="cl-axis" aria-hidden="true" data-read-live>${ticks}</div>
      <div class="cl-field" role="img" data-read-live>
        <span class="cl-guide-line" aria-hidden="true"></span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline class="cl-chart-line cl-overlay-line" points="${coordinates(allPoints)}" hidden></polyline>
          <polyline class="cl-chart-line ${original ? "cl-source-line" : "cl-guess-line"}"></polyline>
        </svg>
        ${months.map((month, index) => `<span class="cl-data-dot" aria-hidden="true" style="left:${x(index)}%;top:${y(month)}%"></span>`).join("")}
      </div>
      <div class="cl-months" data-read-live>${months.map((_, i) => original
        ? `<button type="button" class="cl-month" data-month="${i}"></button>`
        : '<span class="cl-month" aria-hidden="true"></span>').join("")}</div>`;
    host.classList.toggle("cl-plot-mini", mini);
  }

  function showPlot(host, points, original, overlay) {
    host.querySelector(".cl-chart-line:last-child").setAttribute("points", coordinates(points));
    host.querySelector(".cl-overlay-line").toggleAttribute("hidden", !overlay);
    host.style.setProperty("--cl-inspected", `${x(state.month)}%`);
    host.querySelectorAll(".cl-data-dot").forEach((dot, index) => {
      dot.hidden = !points.includes(index);
      dot.classList.toggle("is-current", index === state.month);
      dot.classList.toggle("is-estimate", index === dip);
    });
    host.querySelectorAll(".cl-month").forEach((element, index) => {
      element.textContent = L(months[index].label);
      if (original) {
        element.setAttribute("aria-label", monthText(index, index === dip));
        element.setAttribute("aria-pressed", String(index === state.month));
      }
    });
    const readouts = months.map((_, index) => points.includes(index)
      ? monthText(index, index === dip) : unknownText(index));
    const label = original ? L(T.original) : [L(T.sketch), ...readouts]
      .join(L(B(". ", "。")));
    host.querySelector(".cl-field").setAttribute("aria-label", label);
  }

  const originalPlot = $("#original-plot");
  const listenerPlot = $("#listener-plot");
  const editorPlot = $("#editor-plot");
  buildPlot(originalPlot, true);
  buildPlot(listenerPlot, false);
  buildPlot(editorPlot, false, true);
  const tbody = $("#chart-rows");
  months.forEach(month => {
    const row = tbody.insertRow();
    row.innerHTML = '<th scope="row"></th><td data-read-live></td><td></td>';
    row.cells[1].textContent = month.visits;
  });
  const renderCharts = () => {
    const points = sketchPoints();
    const count = points.length;
    showPlot(originalPlot, allPoints, true, false);
    showPlot(listenerPlot, points, false, state.overlay);
    showPlot(editorPlot, points, false, false);
    $("#point-count").textContent = `${count}/${months.length}`;
    $("#source-point").textContent = monthText(state.month, state.month === dip);
    $("#sketch-point").textContent = points.includes(state.month)
      ? monthText(state.month, state.month === dip) : unknownText(state.month);
    const excerpt = details.find(detail => detail.id === (spoken("dip") ? "dip" : "overall"));
    $("#hero-excerpt").textContent = L(spoken(excerpt.id) ? excerpt.text : T.noPoints);
    $("#sketch-feedback").textContent = L(
      !count ? T.noPoints : !spoken("dip") ? T.missingDip : count === 1 ? T.onePoint : T.drawnDip
    );
    $("#march-action").textContent = L(spoken("dip") ? T.remove : T.add);
    $("#overlay").setAttribute("aria-pressed", String(state.overlay));
    $("#overlay-key").hidden = !state.overlay;
    [...tbody.rows].forEach((row, index) => {
      row.cells[0].textContent = L(months[index].name);
      row.cells[2].textContent = L(months[index].estimate ? T.estimated : T.counted);
      row.classList.toggle("is-current", index === state.month);
    });
  };

  const cardsRoot = $("#detail-cards");
  const cards = details.map(detail => {
    const button = document.createElement("button");
    button.type = "button";
    button.draggable = true;
    button.className = "cl-detail";
    button.dataset.detail = detail.id;
    button.innerHTML = `<span class="cl-grip" aria-hidden="true">⠿</span><span class="cl-card-name"></span><span class="cl-card-place"></span>`;
    cardsRoot.append(button);
    return button;
  });
  const zones = $$(".cl-slot");
  const renderCards = () => {
    cards.forEach((card, index) => {
      const detail = details[index];
      const selected = state.selected === detail.id;
      card.querySelector(".cl-card-name").textContent = L(detail.label);
      card.querySelector(".cl-card-place").textContent = L(zoneNames[state.layout[detail.id]]);
      card.setAttribute("aria-pressed", String(selected));
      card.classList.toggle("is-selected", selected);
    });
    $("#move-feedback").textContent = L(feedback);
  };
  const renderPanels = () => {
    for (const zone of Object.keys(zoneNames)) {
      const inZone = details.filter(detail => state.layout[detail.id] === zone);
      const paragraphs = inZone.length ? inZone.map(detail => {
        const p = document.createElement("p");
        p.dataset.copy = detail.id;
        p.textContent = L(detail.text);
        return p;
      }) : [Object.assign(document.createElement("p"), { textContent: L(T.panelEmpty), className: "cl-empty" })];
      $(`#${zone}-copy`).replaceChildren(...paragraphs);
    }
  };
  const render = () => {
    renderCards();
    renderPanels();
    renderCharts();
  };
  function animate(host, kind) {
    if (reducedMotion.matches) return;
    host.classList.remove(kind);
    void host.offsetWidth;
    host.classList.add(kind);
  }

  const replay = $("#replay");
  const exhibit = $(".cl-exhibit");
  let demo = null;
  let demoVisible = !("IntersectionObserver" in window);

  function syncDemo() {
    const paused = demo && (demo.paused || !demoVisible || document.hidden);
    const label = !demo ? T.replay : demo.paused ? T.resume : T.pause;
    $("#replay-action").textContent = L(label);
    $("#replay-icon").textContent = !demo ? "↻" : demo.paused ? "▶" : "Ⅱ";
    exhibit.classList.toggle("is-paused", Boolean(paused));
    if (!demo) return;
    if (demo.timer) {
      clearTimeout(demo.timer);
      demo.timer = null;
      demo.remaining = Math.max(0, demo.deadline - performance.now());
    }
    if (!paused) {
      demo.deadline = performance.now() + demo.remaining;
      demo.timer = setTimeout(finishDemo, demo.remaining);
    }
  }
  function cancelDemo() {
    if (!demo) return;
    clearTimeout(demo.timer);
    demo = null;
    syncDemo();
  }
  function finishDemo() {
    cancelDemo();
    moveCard("dip", "long");
  }
  function startDemo() {
    if (reducedMotion.matches) {
      finishDemo();
      return;
    }
    demo = { paused: false, remaining: 1350, timer: null };
    animate(exhibit, "is-replaying");
    syncDemo();
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      demoVisible = entry.isIntersecting;
      syncDemo();
    }).observe(listenerPlot);
  }
  document.addEventListener("visibilitychange", syncDemo);
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) cancelDemo();
  });
  const lesson = $(".chart-lesson");
  ["focusin", "click"].forEach(type => lesson.addEventListener(type, event => {
    const control = event.target.closest("button, a, textarea, summary");
    if (control && control !== replay) cancelDemo();
  }, true));

  const previewStatus = $("#preview-status");
  const draftStatus = $("#draft-status");
  function setAudioStatus(host, message) {
    host.textContent = message ? L(message) : "";
  }
  function stopPreview(message = T.stopped) {
    const current = activeAudio;
    activeAudio = null;
    if (!current) return;
    $$(".is-speaking").forEach(line => line.classList.remove("is-speaking"));
    setAudioStatus(current.status, message);
    Lab.stopSpeech();
  }
  function playPreview(status, items) {
    stopPreview(null);
    setAudioStatus(previewStatus, null);
    setAudioStatus(draftStatus, null);
    if (!items.length) {
      setAudioStatus(status, T.panelEmpty);
      return;
    }
    if (!window.speechSynthesis) {
      setAudioStatus(status, T.unavailable);
      return;
    }
    const run = { status };
    activeAudio = run;
    setAudioStatus(status, T.playing);
    function read(index) {
      if (activeAudio !== run) return;
      const { line, text } = items[index];
      line?.classList.add("is-speaking");
      Lab.speak(text, { onend: finished => {
        if (activeAudio !== run) return;
        line?.classList.remove("is-speaking");
        if (finished && index + 1 < items.length) {
          read(index + 1);
        } else {
          activeAudio = null;
          setAudioStatus(status, finished ? T.finished : T.unavailable);
        }
      } });
    }
    read(0);
  }
  function moveCard(id, zone) {
    if (state.layout[id] === zone) {
      feedback = T.samePlace;
      renderCards();
      return;
    }
    stopPreview();
    state.layout[id] = zone;
    state.selected = null;
    feedback = T.moved;
    render();
    if (id === "dip" || id === "overall") {
      animate(listenerPlot, "is-editing");
      animate(editorPlot, "is-editing");
    }
  }
  function clearDrag() {
    drag = null;
    zones.forEach(zone => zone.classList.remove("is-over"));
  }
  function reset() {
    cancelDemo();
    clearDrag();
    stopPreview(null);
    setAudioStatus(previewStatus, null);
    state.layout = { ...startingLayout };
    state.month = dip;
    state.overlay = false;
    state.selected = null;
    feedback = T.reset;
    render();
  }

  originalPlot.addEventListener("click", event => {
    const button = event.target.closest("[data-month]");
    if (button) {
      state.month = Number(button.dataset.month);
      renderCharts();
    }
  });
  $("#march-toggle").addEventListener("click", () => {
    state.month = dip;
    moveCard("dip", spoken("dip") ? "table" : "long");
  });
  $("#overlay").addEventListener("click", () => {
    state.overlay = !state.overlay;
    renderCharts();
  });
  replay.addEventListener("click", () => {
    if (demo) {
      demo.paused = !demo.paused;
      syncDemo();
    } else {
      reset();
      startDemo();
    }
  });
  $("#reset").addEventListener("click", reset);

  cards.forEach(card => {
    card.addEventListener("click", () => {
      state.selected = state.selected === card.dataset.detail ? null : card.dataset.detail;
      feedback = state.selected ? T.selected : T.received;
      renderCards();
    });
    card.addEventListener("dragstart", event => {
      cancelDemo();
      drag = card.dataset.detail;
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", drag);
    });
    card.addEventListener("dragend", clearDrag);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (drag) clearDrag();
    if (activeAudio) stopPreview();
  }, true);
  zones.forEach(zone => {
    const target = zone.dataset.zone;
    zone.querySelector("button").addEventListener("click", () => {
      if (state.selected) moveCard(state.selected, target);
      else {
        feedback = T.received;
        renderCards();
      }
    });
    zone.addEventListener("dragover", event => {
      if (!drag) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      zone.classList.add("is-over");
    });
    zone.addEventListener("dragleave", event => {
      if (!zone.contains(event.relatedTarget)) zone.classList.remove("is-over");
    });
    zone.addEventListener("drop", event => {
      if (!drag) return;
      event.preventDefault();
      const id = drag;
      clearDrag();
      moveCard(id, target);
    });
  });

  $("#listen").addEventListener("click", () => {
    const lines = $$("#short-copy [data-copy], #long-copy [data-copy]");
    playPreview(previewStatus, lines.map(line => ({
      line, text: L(details.find(detail => detail.id === line.dataset.copy).text)
    })));
  });
  [$("#stop"), $("#stop-draft")].forEach(button => {
    button.addEventListener("click", () => stopPreview());
  });
  audioDraft.addEventListener("input", () => {
    drafts[Lab.lang] = audioDraft.value;
    if (audioDraft.hasAttribute("aria-invalid")) {
      audioDraft.removeAttribute("aria-invalid");
      setAudioStatus(draftStatus, null);
    }
  });
  $("#listen-draft").addEventListener("click", () => {
    const draft = audioDraft.value.trim();
    if (!draft) {
      stopPreview();
      setAudioStatus(draftStatus, T.draftEmpty);
      audioDraft.setAttribute("aria-invalid", "true");
      audioDraft.focus();
      return;
    }
    playPreview(draftStatus, [{ text: draft }]);
  });

  const longExample = B(
    `Visits rose overall, from ${months[firstMonth].visits} in January to ${months[lastMonth].visits} in May. They dipped to about ${months[dip].visits} in March, then recovered.`,
    `到访人次总体上升。1 月有 ${months[firstMonth].visits} 人次，5 月有 ${months[lastMonth].visits} 人次。3 月降到约 ${months[dip].visits} 人次，随后回升。`
  );

  const quiz = [
    { q: B("What can the library chart help a reader compare?", "这张图书馆统计图能帮助读者比较什么？"),
      options: [B("Monthly visit totals", "各月到访人次"), B("Visits by age group", "各年龄段到访人次"), B("Books by genre", "各类图书的数量")], answer: 0,
      explain: B("The horizontal axis shows months. The vertical axis shows counts of visits.", "横轴表示月份，纵轴表示到访人次。") },
    { q: B("Which short alt text identifies the chart and its time span?", "哪一句简短替代文本说清了图的主题和时间范围？"),
      options: [B("Chart of activity", "活动统计图"), B("Line chart of library visits from January to May", "1 至 5 月图书馆到访人次折线图"), B("Library visits last year", "去年图书馆到访人次")], answer: 1,
      explain: B("The description names the measure and the five months shown.", "这一句交代了统计内容和图中所示的五个月。") },
    { q: B("Why does the chart use the unit “visits”?", "为什么图表以“人次”为单位？"),
      options: [B("It counts how many books were borrowed.", "统计的是借出的书有多少本。"), B("It counts only each person’s first visit.", "只统计每个人的第一次到访。"), B("Each arrival is counted, including repeat visits.", "每到访一次就计一次，也包括重复到访。")], answer: 2,
      explain: B("If one person visits twice, those visits add two to the total.", "同一个人到访两次，总数就增加两人次。") },
    { q: B("What does the sketch miss if it gets only the January and May values?", "如果只听到 1 月和 5 月的数值，草图会漏掉什么关键变化？"),
      options: [B("The dip in March", "3 月的低谷"), B("The difference between the endpoints", "首末两个月的差值"), B("Which endpoint is larger", "首末两个月中哪个数值更大")], answer: 0,
      explain: B("The endpoints show an overall rise. The March value shows the dip along the way.", "首末两个数值能显示总体上升。3 月的数值能说明中间曾经下降。") },
    { q: B("How should the long description state that March’s value was estimated?", "详细说明应怎样表述 3 月的估计值？"),
      options: [B("Exactly 36 visits", "正好 36 人次"), B("About 36 visits", "约 36 人次"), B("36 different visitors", "有 36 位不同的到访者")], answer: 1,
      explain: B("“About” tells the reader that 36 is an estimate.", "“约”提醒读者 36 是估计值。") },
    { q: B("Where can a reader look up the value for February?", "读者到哪里能查到 2 月的数值？"),
      options: [B("In the chart title", "图的标题"), B("In the time span", "时间范围"), B("In the February row of the data table", "数据表中 2 月的那一行")], answer: 2,
      explain: B("A labeled row gives February’s value. The column heading gives its unit.", "标有“2 月”的一行列出数值，列标题说明单位。") },
    { q: B("What can the chart tell you about why visits fell in March?", "从这张图能看出 3 月到访人次下降的原因吗？"),
      options: [B("The cause needs other evidence.", "判断原因还需要别的证据。"), B("It proves that the library closed.", "能看出图书馆关门了。"), B("It proves that people borrowed fewer books.", "能看出人们借书少了。")], answer: 0,
      explain: B("The chart shows a change in visits. It contains no record of what caused that change.", "图中记录了到访人次的变化，没有记录变化的原因。") },
    { q: B("A listener sketches a steady rise. Which revision helps them sketch the change in March?", "听者画出了一路上升的折线。哪种修改能帮他画出 3 月的变化？"),
      options: [B("Describe the line’s color.", "写出折线的颜色。"), B("Add the March dip and its estimated value to the long description.", "在详细说明中补上 3 月的低谷及其估计值。"), B("Repeat the start and end months.", "再说一遍起止月份。")], answer: 1,
      explain: B("Naming the dip and giving its value helps the reader place the turning point.", "写出低谷出现的月份和数值，读者就能确定转折点。") }
  ];
  // Shared quiz labels are split into reusable clips, including the answer shown after a miss.
  const quizLabels = {
    right: B("Correct!", "答对了！"),
    wrong: B("Not quite. Answer:", "不对，正确答案："),
    next: B("Next question", "下一题"),
    again: B("Play again", "再来一轮")
  };

  Lab.ready(() => {
    Lab.onLang(() => {
      stopPreview(null);
      setAudioStatus(previewStatus, null);
      setAudioStatus(draftStatus, audioDraft.hasAttribute("aria-invalid") ? T.draftEmpty : null);
      audioDraft.value = drafts[Lab.lang] || "";
      if (audioDraft.value.trim()) {
        audioDraft.removeAttribute("aria-invalid");
        setAudioStatus(draftStatus, null);
      }
      $("#long-sample").textContent = L(longExample);
      render();
      syncDemo();
    });
    const quizHost = $("#chart-quiz");
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const quizFeedback = quizHost.querySelector(".feedback");
    quizFeedback.setAttribute("role", "status");
    function renderQuizReadout() {
      const wrong = quizHost.querySelector(".opt.wrong");
      const answer = quizHost.querySelector(".opt.right");
      const parts = answer ? [L(wrong ? quizLabels.wrong : quizLabels.right)] : [];
      if (wrong && answer) parts.push(...(Lab.readUnits?.(answer)?.parts || []));
      quizFeedback.dataset.readPara = JSON.stringify(parts);
    }
    quizHost.addEventListener("click", renderQuizReadout);
    Lab.onLang(renderQuizReadout);
    if (!reducedMotion.matches) startDemo();

    // Fixed labels and alternate views that the shared DOM scan may not see.
    Lab.readAll(() => [
      ...Object.entries(T).filter(([key]) => key !== "original").map(([, value]) => L(value)),
      ...Object.values(zoneNames).map(L),
      ...Object.values(quizLabels).map(L),
      ...details.flatMap(detail => [L(detail.label), L(detail.text)]),
      ...$$(".chart-lesson [data-zh]")
        .filter(element => !element.closest("[data-read-live]"))
        .map(element => element.dataset[Lab.lang]),
      L(longExample), audioDraft.placeholder
    ].filter(Boolean).map(text => [text, Lab.lang]));
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => quiz.flatMap(item => [item.q, ...item.options, item.explain]
        .map(text => [L(text), Lab.lang])));
    }
  });
})();
