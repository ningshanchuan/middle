(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const b = (en, zh) => ({ en, zh });
  const text = Lab.L;
  const initialScroll = 49;
  const gallery = $("#gallery");
  const image = $("#scroll-image");
  const artRatio = Number(image.getAttribute("width")) / Number(image.getAttribute("height"));
  const view = $(".ex-view");
  const scrollInput = $("#scroll-position");
  const pauseScroll = $("#scroll-pause");
  const prefersStill = matchMedia("(prefers-reduced-motion: reduce)");
  const labels = {
    original: b("Original · Model display", "原作 · 模拟展柜"),
    copy: b("Reproduction · Model display", "复制品 · 模拟展柜"),
    originalReason: b("In this model, the original is on view. The museum needs conditions that protect the silk.", "模拟展柜里摆着原作。展厅要有适合古绢的条件。"),
    copyReason: b("In this model, the original stays in storage. The reproduction lets visitors study the painted scene.", "在这个模型里，原作留在库房。观众可以用复制品细看画面。"),
    image: b("Detail of Zhang Zeduan’s silk handscroll showing life along a river.", "张择端绢本手卷的局部，描绘河岸生活。"),
    pause: b("Pause reveal", "暂停展开"),
    resume: b("Resume reveal", "继续展开"),
    record: b("Four-part revision record", "四处改稿记录"),
    flag: b("Flag for more evidence", "标记：需要补充论据"),
    evidenceLimit: b("Flagged for follow-up. Survey visitors who have seen both kinds of display.", "已标记。可以调查体验过两种展陈方式的观众。"),
    statusOriginal: b("The first draft rules out copies in all four places.", "初稿的四处说法都排除了复制品。"),
    statusOpening: b("Some lines make room for copies. The opening still rules them out.", "有些句子允许展复制品了，开头仍然把它们排除在外。"),
    statusTraced: b("The opening makes room for copies. The underlined words show where the draft still uses absolute wording.", "开头已经允许展复制品。下划线标出了其他地方的绝对说法。"),
    statusReasons: b("Both reasons name a condition. Bring those conditions into the ending.", "两个理由都写明了条件。把这两个条件带进结尾。"),
    statusDone: b("Revision complete. The opening, reasons and ending now support the same claim.", "改稿完成。开头、理由和结尾现在都支持同一个论点。"),
    statusCompared: b("Earlier draft. Return to the latest draft to edit.", "现在是较早的版本。回到最新稿就能继续改。"),
    mapBefore: b("Absolute wording", "绝对说法"),
    mapAfter: b("Uses conditions", "写明条件"),
    read: b("Read this draft aloud", "朗读当前稿"),
    stop: b("Stop reading", "停止朗读"),
    audioStopped: b("Audio stopped. You can keep reading the draft.", "朗读已停止，可以继续阅读稿件。")
  };
  const rows = [
    {
      title: b("Opening · Main claim", "开头 · 中心论点"),
      tag: b("Opening", "开头"),
      before: b("Museums should show <mark>only</mark> originals.", "博物馆<mark>只</mark>该展原作。"),
      after: b("Museums should choose what to show <mark>based on</mark> visitors’ goals and the original’s condition.", "展什么，<mark>要看</mark>观众想看什么，也要看原作的状况。"),
      apply: b("Remove “only”", "去掉“只”"),
      undo: b("Restore “only”", "恢复“只”"),
      note: b("“Based on” introduces two conditions. Each reason can now explain one.", "“要看”引出两个条件，后面的理由可以分别说明。"),
      trace: b("The opening still rules out copies. Try saying when a museum can show an original and when it can show a reproduction.", "开头仍然排除复制品。试着写清何时可以展原作，何时可以展复制品。")
    },
    {
      title: b("Reason 1 · What visitors can see", "理由一 · 观众能看到什么"),
      tag: b("Viewing goal", "观看目的"),
      before: b("<mark>Only</mark> originals let visitors see the painted details.", "<mark>只有</mark>原作能让观众看清画面细节。"),
      after: b("<mark>To study painted details</mark>, visitors can use a good reproduction. It can show ropes and figures clearly. Examining the old silk in person requires the original.", "<mark>如果是看画面细节</mark>，高仿品也能呈现绳索和人物。要当面研究古绢，就需要原作。"),
      apply: b("Add the viewing condition", "加上观看条件"),
      undo: b("Remove the viewing condition", "去掉观看条件"),
      note: b("The first condition is the purpose. The copy can show the brushwork. The original holds the historic silk.", "第一个条件是观看目的。复制品能呈现笔触，原作保留了古绢。"),
      trace: b("“Only” still rules out studying details in a reproduction.", "“只有”仍然排除了用复制品看清画面细节的可能。")
    },
    {
      title: b("Reason 2 · What the work can withstand", "理由二 · 原作能承受什么"),
      tag: b("Display risk", "展出风险"),
      before: b("Protecting the artwork should <mark>never</mark> be a reason to display a copy.", "博物馆<mark>绝不该</mark>为了保护原作而展出复制品。"),
      after: b("<mark>If display could damage a fragile work</mark>, a copy can keep the exhibit going. Yang Zhe records such a swap at the Palace Museum in 2019.", "<mark>如果展出可能损伤原作</mark>，换上复制品可让展览继续。杨喆记载了故宫2019年的一次替换。"),
      apply: b("Add the condition for protecting the original", "加上保护条件"),
      undo: b("Remove the condition for protecting the original", "去掉保护条件"),
      note: b("The second condition is the risk. In the reported case, paper artworks developed cracks.", "第二个条件是展出风险。展览记录里，纸本书画出现了裂损。"),
      trace: b("“Never” rules out what the Palace Museum did in 2019: show reproductions to protect the originals.", "用了“绝不该”，就把故宫2019年为保护原作而展出复制品的做法也排除在外。")
    },
    {
      title: b("Ending · Recommendation", "结尾 · 建议"),
      tag: b("Ending", "结尾"),
      before: b("So <mark>every</mark> gallery should display originals only.", "所以，<mark>每个</mark>展厅都只该展原作。"),
      after: b("Show the original <mark>when visitors need it and display is safe</mark>. When a reproduction serves the goal, display it with a clear label.", "<mark>确有需要、又能安全展出时</mark>，就展原作。复制品能满足观看需要时，要在展签上写明身份。"),
      apply: b("Rewrite the ending", "重写结尾"),
      undo: b("Restore the old ending", "恢复原结尾"),
      note: b("The ending names both conditions, the visitors’ goal and safety of the original. It also recommends labeling reproductions.", "结尾写明了观看目的和安全展出这两个条件，还建议在展签上标明复制品。"),
      trace: b("“Every” still repeats the old opening. The ending needs both conditions.", "“每个”仍在重复旧论点。结尾要把两个条件带回来。")
    }
  ];

  function setText(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  let reveal;
  let imageAvailable = true;
  let drag;
  function displayMode(mode) {
    gallery.dataset.mode = mode;
    $("#view-original").setAttribute("aria-pressed", String(mode === "original"));
    $("#view-copy").setAttribute("aria-pressed", String(mode === "copy"));
    setText($("#display-label"), text(labels[mode]));
    setText($("#display-status"), text(mode === "copy" ? labels.copyReason : labels.originalReason));
  }
  function scrollToPosition() {
    const position = Number(scrollInput.value);
    gallery.style.setProperty("--ex-scroll-frac", (100 - position) / 100);
    const rounded = Math.round(position);
    const value = Lab.lang === "zh" ? "从右端起 " + rounded + "%" : rounded + "% from right";
    if (scrollInput.getAttribute("aria-valuetext") !== value) {
      $("#scroll-value").textContent = value;
      scrollInput.setAttribute("aria-valuetext", value);
    }
  }
  function updateScrollThumb() {
    const artWidth = view.clientHeight * artRatio;
    const fraction = Math.min(1, view.clientWidth / artWidth);
    gallery.style.setProperty("--ex-window-size", (100 * fraction) + "%");
    gallery.style.setProperty("--ex-art-travel", Math.max(0, artWidth - view.clientWidth) + "px");
  }
  function syncPause() {
    pauseScroll.hidden = !reveal;
    pauseScroll.textContent = text(reveal?.playState === "paused" ? labels.resume : labels.pause);
  }
  function stopReveal() {
    if (!reveal) return;
    reveal.cancel();
    reveal = null;
    if (document.activeElement === pauseScroll) $("#scroll-replay").focus();
    syncPause();
  }
  function unroll() {
    stopReveal();
    if (prefersStill.matches || !imageAvailable || !image.naturalWidth) return;
    reveal = $(".ex-unroll").animate(
      [{ transform: "scaleX(.76)" }, { transform: "scaleX(0)" }],
      { duration: 1450, easing: "cubic-bezier(.22,.75,.25,1)" }
    );
    const animation = reveal;
    animation.onfinish = () => { if (reveal === animation) stopReveal(); };
    syncPause();
  }
  function replayScroll() {
    if (drag) finishDrag({ pointerId: drag.id }, false);
    scrollInput.value = initialScroll;
    scrollToPosition();
    displayMode("original");
    unroll();
  }
  function hideMissingImage() {
    imageAvailable = false;
    stopReveal();
    image.hidden = true;
    $(".ex-image-fallback").hidden = false;
    $("#scroll-control").hidden = true;
    $("#scroll-actions").hidden = true;
    view.dataset.unavailable = "true";
  }
  image.addEventListener("error", hideMissingImage);
  if (image.complete && !image.naturalWidth) hideMissingImage();
  new ResizeObserver(updateScrollThumb).observe(view);

  function bindRange(input, update) {
    let gesture;
    input.addEventListener("pointerdown", event => {
      if (event.isPrimary && event.button === 0) gesture = { id: event.pointerId, value: input.value };
    });
    window.addEventListener("pointerup", event => {
      if (event.pointerId === gesture?.id) gesture = null;
    }, true);
    window.addEventListener("pointercancel", event => {
      if (event.pointerId !== gesture?.id) return;
      input.value = gesture.value;
      gesture = null;
      update();
    }, true);
    input.addEventListener("input", update);
  }

  bindRange(scrollInput, () => {
    stopReveal();
    scrollToPosition();
  });
  scrollInput.addEventListener("keydown", event => {
    const offset = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (!offset) return;
    event.preventDefault();
    stopReveal();
    scrollInput.value = Math.max(0, Math.min(100, Number(scrollInput.value) + offset));
    scrollToPosition();
  });
  view.addEventListener("pointerdown", event => {
    if (!imageAvailable || !event.isPrimary || event.button !== 0) return;
    stopReveal();
    const artWidth = view.clientHeight * artRatio;
    drag = { id: event.pointerId, x: event.clientX, start: Number(scrollInput.value),
      travel: Math.max(1, artWidth - view.clientWidth) };
    view.setPointerCapture(event.pointerId);
    view.dataset.dragging = "true";
  });
  view.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.id) return;
    const delta = 100 * (event.clientX - drag.x) / drag.travel;
    scrollInput.value = Math.max(0, Math.min(100, drag.start + delta));
    scrollToPosition();
  });
  function finishDrag(event, cancelled) {
    if (event.pointerId !== drag?.id) return;
    if (cancelled) {
      scrollInput.value = drag.start;
      scrollToPosition();
    }
    drag = null;
    delete view.dataset.dragging;
  }
  view.addEventListener("pointerup", event => finishDrag(event, false));
  view.addEventListener("pointercancel", event => finishDrag(event, true));
  view.addEventListener("lostpointercapture", event => finishDrag(event, true));

  $("#view-original").addEventListener("click", () => { stopReveal(); displayMode("original"); });
  $("#view-copy").addEventListener("click", () => { stopReveal(); displayMode("copy"); });
  $("#scroll-replay").addEventListener("click", replayScroll);
  pauseScroll.addEventListener("click", () => {
    if (!reveal) return;
    if (reveal.playState === "paused") reveal.play();
    else reveal.pause();
    syncPause();
  });
  prefersStill.addEventListener("change", () => { if (prefersStill.matches) stopReveal(); });

  const revisionInput = $("#revision-position");
  const draftList = $("#draft");
  const draftMap = $("#draft-map");
  const readDraft = $("#read-draft");
  const audioStatus = $("#audio-status");
  const history = [0];
  const allEdits = (1 << rows.length) - 1;
  let translated = false;
  let draftSession = null;
  draftList.setAttribute("role", "list");
  draftList.innerHTML = rows.map(() => '<li><div><h3></h3><p class="ex-essay"></p>' +
    '<p class="ex-translation" hidden></p></div>' +
    '<button class="ex-btn ex-secondary ex-edit-action" type="button"></button>' +
    '<p class="ex-edit-note" hidden></p></li>').join("");
  draftMap.innerHTML = rows.map(() => "<li><b></b><span></span></li>").join("");
  const rowEls = [...draftList.children].map((item, index) => ({
    item, map: draftMap.children[index], title: item.querySelector("h3"), line: item.querySelector(".ex-essay"),
    translation: item.querySelector(".ex-translation"), edit: item.querySelector(".ex-edit-action"),
    note: item.querySelector(".ex-edit-note")
  }));

  const plain = line => line.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").trim();
  function syncReadButton() {
    setText(readDraft, text(draftSession ? labels.stop : labels.read));
  }
  function stopDraftRead() {
    if (draftSession) {
      draftSession = null;
      Lab.stopSpeech();
    }
    syncReadButton();
    audioStatus.hidden = true;
  }
  function renderDraft() {
    draftList.setAttribute("aria-label", text(labels.record));
    const step = Number(revisionInput.value);
    const shown = history[step];
    const earlier = step < history.length - 1;
    const translationLang = Lab.lang === "zh" ? "en" : "zh";
    $("#compare-first").disabled = step === 0;
    $("#compare-current").disabled = !earlier;
    revisionInput.disabled = history.length === 1;
    const value = (step + 1) + " / " + history.length;
    $("#revision-value").textContent = value;
    revisionInput.setAttribute("aria-valuetext", Lab.lang === "zh"
      ? "第 " + (step + 1) + " 版，共 " + history.length + " 版"
      : "Draft " + (step + 1) + " of " + history.length);

    let status = labels.statusOriginal;
    if (shown === allEdits) status = labels.statusDone;
    else if ((shown & 7) === 7) status = labels.statusReasons;
    else if (shown & 1) status = labels.statusTraced;
    else if (shown) status = labels.statusOpening;
    const statusEl = $("#draft-status");
    statusEl.dataset.complete = String(!earlier && shown === allEdits);
    setText(statusEl, text(earlier ? labels.statusCompared : status));

    rows.forEach((row, index) => {
      const { item, map, title, line, translation, edit, note } = rowEls[index];
      const applied = Boolean(shown & (1 << index));
      const trace = shown !== 0 && !applied;
      const version = applied ? row.after : row.before;
      const marginNote = applied ? row.note : trace ? row.trace : null;
      item.dataset.state = map.dataset.state = applied ? "edited" : trace ? "trace" : "initial";
      setText(map.firstElementChild, text(row.tag));
      setText(map.lastElementChild, text(applied ? labels.mapAfter : labels.mapBefore));
      setText(title, text(row.title));
      const versionKey = Lab.lang + String(applied);
      if (line.dataset.version !== versionKey) {
        line.innerHTML = text(version);
        line.dataset.version = versionKey;
        translation.innerHTML = version[translationLang];
        translation.lang = translationLang === "zh" ? "zh-CN" : "en";
      }
      translation.hidden = !translated;
      setText(edit, text(applied ? row.undo : row.apply));
      edit.disabled = earlier;
      note.hidden = !marginNote;
      setText(note, text(marginNote));
    });
  }
  function inspectDraft(step) {
    stopDraftRead();
    revisionInput.value = step;
    renderDraft();
  }
  function editDraft(index) {
    const next = history[history.length - 1] ^ (1 << index);
    history.push(next);
    revisionInput.max = history.length - 1;
    inspectDraft(history.length - 1);
  }
  rowEls.forEach(({ edit }, index) => edit.addEventListener("click", () => editDraft(index)));
  bindRange(revisionInput, () => inspectDraft(Number(revisionInput.value)));
  $("#compare-first").addEventListener("click", () => { inspectDraft(0); revisionInput.focus(); });
  $("#compare-current").addEventListener("click", () => { inspectDraft(history.length - 1); revisionInput.focus(); });
  $("#edit-reset").addEventListener("click", () => {
    translated = false;
    $("#show-translation").setAttribute("aria-pressed", "false");
    history.splice(1);
    revisionInput.max = 0;
    inspectDraft(0);
  });
  $("#show-translation").addEventListener("click", event => {
    translated = !translated;
    event.currentTarget.setAttribute("aria-pressed", String(translated));
    renderDraft();
  });
  readDraft.addEventListener("click", () => {
    if (draftSession && Lab.speaking()) {
      stopDraftRead();
      return;
    }
    const session = draftSession = {};
    const clips = rowEls.flatMap(({ line }) => Lab.readUnits?.(line)?.parts ?? [plain(line.innerHTML)]);
    syncReadButton();
    audioStatus.hidden = true;
    Lab.unhalt?.();
    function readNext(index) {
      if (session !== draftSession) return;
      if (index === clips.length) {
        draftSession = null;
        syncReadButton();
        return;
      }
      const started = Lab.speak(clips[index], { lang: Lab.lang, inner: true, onend: completed => {
        if (session !== draftSession) return;
        if (completed) readNext(index + 1);
        else showAudioStopped();
      } });
      if (!started) showAudioStopped();
    }
    function showAudioStopped() {
      draftSession = null;
      syncReadButton();
      audioStatus.hidden = false;
      setText(audioStatus, text(labels.audioStopped));
    }
    readNext(0);
    Lab.whenSpoken?.().then(() => { if (session === draftSession) showAudioStopped(); });
  });

  const sources = [
    {
      label: b("Exhibit record", "展览记录"),
      title: b("Evidence · What the museum did", "论据 · 展方的做法"),
      statement: b("Yang Zhe records that the Palace Museum replaced damaged works on paper with reproductions in 2019.", "杨喆记载，故宫在2019年用复制品替换了受损的纸本书画。"),
      explanation: b("Evidence is information that supports a claim. Naming Yang Zhe tells readers where to check this fact. This is called attribution.", "论据是用来支持论点的材料。写出杨喆的名字，就注明了资料来源，读者可以去查证。")
    },
    {
      label: b("Exhibit label", "展签建议"),
      title: b("Recommendation · What the writer proposes", "建议 · 写作者的提议"),
      statement: b("When a museum shows a reproduction, the display label should identify it.", "博物馆展出复制品时，应在展签上标明。"),
      explanation: b("The writer adds a suggestion: tell visitors what they are looking at. The 2019 example shows when a copy can help.", "这是写作者给出的建议：让观众知道自己看到的是什么。2019年的案例说明了复制品何时有用。")
    },
    {
      label: b("Visitor preference", "观众喜好"),
      title: b("Open claim · What still needs evidence", "待查说法 · 还需要论据"),
      statement: b("“Most visitors prefer reproductions.”", "“大多数观众更喜欢复制品。”"),
      explanation: b("The report records a museum decision. To know what visitors prefer, gather evidence from the visitors themselves.", "记录讲的是展方的决定。要知道观众更喜欢什么，就要向观众收集材料。")
    }
  ];
  const sourceButtons = $("#source-buttons");
  let sourceIndex = 0;
  let flagged = false;
  const sourceControls = sources.map((_, index) => {
    const button = document.createElement("button");
    button.className = "ex-btn ex-secondary";
    button.type = "button";
    button.addEventListener("click", () => { sourceIndex = index; renderSource(); });
    sourceButtons.append(button);
    return button;
  });
  function renderSource() {
    const source = sources[sourceIndex];
    sourceControls.forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === sourceIndex));
      setText(button, text(sources[index].label));
    });
    setText($("#source-kind"), text(source.title));
    setText($("#source-statement"), text(source.statement));
    setText($("#source-explanation"), text(source.explanation));
    $("#flag-limit").hidden = sourceIndex !== 2;
    $("#flag-limit").setAttribute("aria-pressed", String(flagged));
    setText($("#flag-limit"), text(labels.flag));
    setText($("#limit-note"), flagged && sourceIndex === 2 ? text(labels.evidenceLimit) : "");
  }
  $("#flag-limit").addEventListener("click", () => {
    flagged = !flagged;
    renderSource();
  });

  const breadcrumb = $(".lab-nav .crumb");
  let topicCrumb = breadcrumb?.querySelector(".t span");
  if (breadcrumb && !topicCrumb) {
    const trail = document.createElement("span");
    trail.className = "t";
    topicCrumb = document.createElement("span");
    trail.append("/ ", topicCrumb);
    breadcrumb.append(trail);
  }
  Lab.onLang(() => {
    const title = text(b("How to Revise an Argument Using a Counterexample", "怎样用反例修改议论文"));
    document.title = title + " · " + text(Lab.UI.home);
    if (topicCrumb) setText(topicCrumb, title);
    stopDraftRead();
    image.alt = text(labels.image);
    displayMode(gallery.dataset.mode);
    scrollToPosition();
    syncPause();
    renderDraft();
    renderSource();
  });
  if (image.complete) unroll();
  else image.addEventListener("load", unroll, { once: true });

  const quiz = (q, correct, distractorA, distractorB, explain) =>
    ({ q, options: [correct, distractorA, distractorB], answer: 0, explain });
  const questions = [
    quiz(
      b("Which word in “Museums should show only originals” rules out all exceptions?", "“博物馆只该展原作”中，哪个词排除了所有例外？"),
      b("only", "只"), b("museums", "博物馆"), b("originals", "原作"),
      b("“Only” rules out every copy. A case where a copy makes sense challenges that rule.", "“只”排除了所有复制品。只要有一次适合用复制品，就值得重审论点。")
    ),
    quiz(
      b("What makes the 2019 exhibit a counterexample?", "2019年的展览为什么能作为反例？"),
      b("Reproductions kept the exhibit going after works on paper developed cracks.", "纸本书画出现裂损后，复制品让展览得以继续。"),
      b("The Song scroll measures more than five meters.", "宋代长卷有五米多长。"),
      b("The museum collected paintings from different periods.", "博物馆收藏了不同时期的绘画。"),
      b("The museum used copies for a clear purpose. That’s a counterexample to the claim that museums should show only originals.", "故宫为了保护展品、继续展览而使用了复制品。这就是“只该展原作”的反例。")
    ),
    quiz(
      b("Which task calls for the physical original?", "下面哪项任务需要查验原作实物？"),
      b("Examine the silk fibers in person.", "当面查验绢丝纤维。"),
      b("Trace the arch of Rainbow Bridge on a clear image.", "在清晰图像上描出虹桥的弧线。"),
      b("Find people gathered along the river in a high-quality copy.", "在高仿品中找出聚在河边的人。"),
      b("A reproduction can show the painted forms. Examining the historical material requires the object.", "复制品能呈现画中的形状。研究历史材料本身，需要查验实物。")
    ),
    quiz(
      b("Which revision adds a condition to the protection argument?", "哪一项给保护原作的理由补上了条件？"),
      b("If display could damage a fragile work, consider a labeled reproduction.", "如果展出可能损伤原作，可以考虑展出注明身份的复制品。"),
      b("Reproductions are always better for an exhibit.", "复制品在任何展览里都更好。"),
      b("Any museum can display every original safely.", "任何博物馆都能安全展出所有原作。"),
      b("The word “if” tells readers when the recommendation applies. The condition here is a risk to the artwork.", "“如果”说明建议在什么情况下适用。这里的条件是展出可能损伤原作。")
    ),
    quiz(
      b("The opening now makes room for copies. Which ending still needs revision?", "开头已经允许在有些情况下展复制品。哪个结尾仍需要改？"),
      b("Every gallery should display originals only.", "每个展厅都只该展原作。"),
      b("Show the original when it is needed and safe to display.", "确有需要、又能安全展出时，就展出原作。"),
      b("Use a labeled copy when it fits the exhibit’s purpose.", "如果复制品能满足展览目的，就写清身份后展出。"),
      b("“Every” and “only” repeat the old position. The ending should reflect the revised opening and both reasons.", "“每个”和“只”还在重复旧论点。结尾应当回应改后的开头和两个理由。")
    ),
    quiz(
      b("Which sentence states the model writer’s recommendation?", "哪句话表达了示例作者自己的建议？"),
      b("Mark each reproduction clearly on its label.", "在展签上写清楚哪些是复制品。"),
      b("Yang Zhe records a swap at a 2019 exhibit.", "杨喆记下了2019年一次展览中的替换。"),
      b("Paper artworks began to crack in the gallery.", "展厅里的纸本书画出现了裂损。"),
      b("The report describes the swap. The writer adds a suggestion so visitors know what they see.", "报告记载了替换过程。写作者另提建议，让观众知道眼前是什么。")
    ),
    quiz(
      b("What would help test the claim that most visitors prefer reproductions?", "要验证“大多数观众更喜欢复制品”，哪种材料最有帮助？"),
      b("A survey of visitors who experienced both kinds of displays.", "对看过两种展示方式的观众所做的调查。"),
      b("Another close-up image of the bridge.", "另一张虹桥的局部图。"),
      b("A measurement of the scroll’s full length.", "长卷的实测长度。"),
      b("The claim is about people’s preferences. Evidence should come from visitors’ experiences and responses.", "这个主张关乎观众的喜好。证据应来自观众的体验和回答。")
    ),
    quiz(
      b("A fragile map is too delicate to display. Visitors want to read its place names. Which plan fits?", "一幅旧地图太脆弱，不能展出。观众想看上面的地名。哪种方案合适？"),
      b("Display a clearly labeled reproduction with readable names.", "展出地名清晰、标明身份的复制品。"),
      b("Display the original anyway so the names are authentic.", "为了让人看到原来的地名，还是展出原件。"),
      b("Display a copy with no label or readable names.", "展出没有展签、地名也看不清的复制品。"),
      b("A readable copy serves the visitors’ goal while the original stays protected. The label tells viewers what they see.", "清楚的复制品能满足观看需要，也让原作得到保护。展签告诉观众看到的是什么。")
    )
  ];
  const quizHost = $("#quiz");
  Lab.quiz(quizHost, questions, { count: questions.length, pool: questions });
  quizHost.querySelector(".feedback").setAttribute("role", "status");
  const quizPrompt = quizHost.querySelector(".qtext");
  quizPrompt.tabIndex = -1;
  quizHost.addEventListener("click", event => {
    if (event.target.closest(".opt")) quizHost.querySelector(".qnext").focus();
    else if (event.target.closest(".qnext")) quizPrompt.focus();
  });

  // The shared quiz registers the entire shuffled bank. Add its feedback and
  // the exhibit's alternate states, including collapsed and inactive content.
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const dynamic = [
      ...Object.values(labels),
      ...rows.flatMap(row => Object.values(row)),
      ...sources.flatMap(source => Object.values(source))
    ];
    const statics = [...document.querySelectorAll(".exhibit :is([data-zh], [data-zh-html], .ex-case-year)")].map(el =>
      b(el.dataset.en ?? el.dataset.enHtml ?? el.textContent, el.dataset.zh ?? el.dataset.zhHtml ?? el.textContent));
    const ui = Lab.UI;
    const quizFeedback = [ui.right, ui.nextQ, ui.again, ...questions.map(q =>
      b(ui.wrong.en + q.options[q.answer].en, ui.wrong.zh + q.options[q.answer].zh)
    )];
    for (let score = 0; score <= questions.length; score++) {
      const format = (line, number, token) => line.replace(token, number).replace("{t}", questions.length);
      quizFeedback.push(b(format(ui.done.en, score, "{s}"), format(ui.done.zh, score, "{s}")));
      if (score > 0) quizFeedback.push(b(format(ui.q.en, score, "{n}"), format(ui.q.zh, score, "{n}")));
    }
    Lab.registerPool(() => {
      const sample = document.createElement("p");
      return [...statics, ...dynamic, ...quizFeedback].flatMap(pair => ["en", "zh"].flatMap(lang => {
        const value = plain(pair[lang]);
        sample.textContent = value;
        const units = Lab.readUnits?.(sample);
        return (units?.parts ?? [value]).map(clip => [clip, lang]);
      }));
    });
  }
})();
