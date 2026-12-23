(() => {
  "use strict";

  const B = (en, zh) => ({ en, zh });
  const $ = Lab.$;
  const $$ = Lab.$$;
  const exhibit = $("#cx-exhibit");
  const lamp = $(".cx-lamp-svg");
  const aim = $("#cx-aim");
  const gap = $("#cx-gap");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const initial = { mode: "light", aim: -30, gap: 40, smoke: true, part: "sleeve" };
  let model = { ...initial, playing: true, lifted: new Set(), opened: false };
  let visible = true;
  let photo = "front";
  let marker = "shade";
  let sliderGesture = null;

  const words = {
    smokeCaption: B("Smoke may follow the dashed line up the sleeve and into the hollow body.",
      "烟可能沿虚线进入袖管，再流入中空的身躯。"),
    lightCaption: B("The flame lights the opening between the two curved shade panels.", "火光从两片弧形罩板之间的开口透出。"),
    partsCaption: B("Lift a part. Refit it at the dashed circle or use the button.", "取下部件后，点虚线圆圈或用按钮装回。"),
    opened: B("The right arm is off. Its joint opens into the body.", "右臂已拆下。这个接口通向身躯内部。"),
    armOff: B("The right arm and body are off. Refit the body to see the opening.", "右臂和身躯已拆下。装回身躯就能看到接口。"),
    fitted: B("The part is back in place.", "部件已装回原位。"),
    lifted: B("The part is off. Its fitting point is marked.", "部件已取下。图上标出了它的安装位置。"),
    complete: B("All parts are fitted.", "所有部件都已装入。"),
    rebuilt: B("★ All parts are fitted.", "★ 所有部件都已装入。"),
    reset: B("Starting view restored.", "已恢复初始视图。"),
    replay: B("The lamp animation has restarted.", "宫灯动画已重新播放。"),
    pause: B("Pause", "暂停"),
    play: B("Play", "播放"),
    lift: B("Lift part", "抬起部件"),
    fit: B("Fit at the joint", "装回接口"),
    fittedState: B("Fitted", "已装入"),
    liftedState: B("Lifted", "已取下")
  };

  const parts = {
    head: { name: B("Head", "头部"), slot: [399, 143],
      detail: B("The head fits above the collar.", "头部装在衣领上方。") },
    body: { name: B("Hollow body", "中空身躯"), slot: [387, 267],
      detail: B("The robe encloses a hollow body. The upper opening meets the right arm.", "衣袍裹着中空的身躯。上方的接口与右臂相接。") },
    sleeve: { name: B("Right arm", "右臂"), slot: [375, 168],
      detail: B("One end of the hollow sleeve covers the flame. The other fits into the body.", "空心袖管的一端罩住火焰，另一端接入身躯。") },
    tray: { name: B("Lamp tray", "灯盘"), slot: [255, 235],
      detail: B("The tray holds the flame. Its circular groove guides the shade panels.", "灯盘托住灯火。盘上的圆形凹槽供罩板滑动。") },
    base: { name: B("Lamp base", "灯座"), slot: [252, 268],
      detail: B("The base sits in the left hand and supports the tray.", "灯座由左手托住，上面承托灯盘。") },
    "panel-a": { name: B("Shade panel A", "罩板甲"), slot: [228, 197],
      detail: B("One curved panel forms one edge of the opening.", "一片弧形罩板围出开口的一侧。") },
    "panel-b": { name: B("Shade panel B", "罩板乙"), slot: [290, 196],
      detail: B("The other curved panel can slide in the tray’s groove.", "另一片弧形罩板可沿灯盘的凹槽滑动。") }
  };

  const photos = {
    front: { element: $("#cx-photo-front"), file: "02",
      alt: B("Front photograph of the gilt bronze lamp and kneeling figure.",
        "鎏金铜灯正面照片，可见跪坐的宫女。") },
    side: { element: $("#cx-photo-side"), file: "01",
      alt: B("Angled photograph showing the lamp’s shade panel, tray and robe folds.",
        "宫灯侧面照片，可见罩板、灯盘和衣褶。") }
  };

  const hiddenInterior = B("The metal surface hides the interior from view.", "金属外壁挡住了内部通道。");
  const evidence = {
    shade: {
      front: { point: [42, 43], text: B("The front view shows a vertical bronze edge beside the opening.", "正面照里，开口旁可见一条竖直的铜边。") },
      side: { point: [36, 46], text: B("From the side, the curved panel meets the circular tray.", "从侧面看，弧形罩板接在圆形灯盘上。") },
      point: [286, 216],
      inference: B("The panel edge marks where the beam can leave the shade.", "光能从罩板边缘旁的开口照出去。")
    },
    joint: {
      front: { point: null, text: B("The shade hides the sleeve joint in this view.", "在正面照里，灯罩挡住了袖管与身躯的接口。") },
      side: { point: [55, 34], text: B("The sleeve curves toward the shoulder. The seam itself is partly hidden.", "袖管弯向肩部。接缝有一部分被挡住。") },
      point: [369, 165],
      inference: B("The museum’s parts diagram shows a separate right arm. Removing it gives access to the opening.", "博物院的部件图里，右臂可以单独取下。拆下右臂就能露出接口。")
    },
    inside: {
      front: { point: null, text: hiddenInterior },
      side: { point: null, text: hiddenInterior },
      point: [399, 270],
      inference: B("The hollow sleeve and body connect. Smoke could pass through that connection.", "空心袖管和中空身躯相通，烟可能从这里经过。")
    }
  };

  const quiz = [
    {
      q: B("Where did archaeologists find the lamp?", "考古人员在哪里发现了长信宫灯？"),
      options: [B("In Dou Wan’s tomb", "在窦绾墓"), B("In an ancient market", "在一处古代市集"), B("Inside a pottery kiln", "在一座陶窑")], answer: 0,
      explain: B("It was excavated in 1968 from a Western Han tomb at Mancheng, Hebei.", "1968 年，宫灯在河北满城的一座西汉墓中出土。")
    },
    {
      q: B("Where do the two shade panels fit?", "两片罩板装在哪里？"),
      options: [B("In the figure’s collar", "衣领里"), B("In the lamp base", "灯座里"), B("In the groove on the tray", "灯盘的凹槽里")], answer: 2,
      explain: B("The curved edges sit in the groove. A panel can slide along it.", "罩板的弧形边缘卡在凹槽里，罩板可以沿槽滑动。")
    },
    {
      q: B("What changes when you turn the opening to the right?", "把开口转向右边会改变什么？"),
      options: [B("Where the beam falls", "光照到的位置"), B("The lamp’s height", "宫灯的高度"), B("The number of shade panels", "罩板的数量")], answer: 0,
      explain: B("The shade blocks some light. The opening lets light through on the right.", "灯罩挡住一部分光，光从右侧的开口照出。")
    },
    {
      q: B("Which part could carry smoke into the hollow body?", "烟可能经过哪个部件进入中空的身躯？"),
      options: [B("The lamp base", "灯座"), B("The right sleeve", "右臂的袖管"), B("The figure’s left hand", "宫女的左手")], answer: 1,
      explain: B("The sleeve is hollow. It connects the space over the flame with the body.", "袖管是空心的，连通火焰上方的空间和身躯。")
    },
    {
      q: B("Which detail can you see in the front photo?", "正面照里能直接看见哪个细节？"),
      options: [B("How much smoke escaped", "逸出的烟有多少"), B("A route through the body", "身躯内部的通道"), B("A bronze edge beside the shade opening", "灯罩开口旁的铜边")], answer: 2,
      explain: B("The photograph shows the outer surfaces and the opening in the shade.", "照片拍到了外壁和灯罩上的开口。")
    },
    {
      q: B("How could detachable parts help with cleaning?", "部件可以拆下，这对清理宫灯有什么帮助？"),
      options: [B("Removing the arm gives access to the inside", "拆下右臂后，可以接触到内部"), B("Turning the tray adds fuel", "转动灯盘能添加燃料"), B("Lifting the base makes the flame brighter", "抬起灯座会让火焰变亮")], answer: 0,
      explain: B("Separately cast pieces can be lifted off to reach covered surfaces.", "分开铸造的部件可以取下，便于清理原本盖住的部位。")
    }
  ];

  const staticCopy = $$("main [data-zh], main [data-zh-html], .cx-heading [data-zh], .cx-heading [data-zh-html]")
    .filter(node => !node.closest(".cx-sr, #cx-photo-credit, [data-noread]"))
    .map(node => {
      const chinese = document.createElement("template");
      chinese.innerHTML = node.dataset.zhHtml ?? node.dataset.zh;
      chinese.content.querySelectorAll("rt").forEach(text => text.remove());
      return B(node.textContent.trim(), chinese.content.textContent);
    });
  function put(node, pair) {
    const text = Lab.L(pair);
    if (node.textContent !== text) node.textContent = text;
  }

  const partList = $("#cx-parts-list");
  const titled = (name, detail) => B(name.en + ". " + detail.en, name.zh + "。" + detail.zh);
  const partRead = part => titled(part.name, part.detail);
  const evidenceNotes = [$("#cx-photo-note"), $("#cx-study-note")];
  const evidenceHeads = evidenceNotes.map(note => {
    const title = note.previousElementSibling;
    return B(title.textContent, title.dataset.zh);
  });
  for (const [id, part] of Object.entries(parts)) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.part = id;
    button.textContent = part.name.en;
    partList.append(button);
  }

  const pressed = (node, value) => node.setAttribute("aria-pressed", String(value));
  const radians = degrees => degrees * Math.PI / 180;
  const degrees = value => String(value).replace("-", "−") + "°";

  function renderLight() {
    aim.value = model.aim;
    gap.value = model.gap;
    $("#cx-aim-value").value = degrees(model.aim);
    $("#cx-gap-value").value = degrees(model.gap);
    aim.setAttribute("aria-valuetext", Lab.lang === "zh" ? model.aim + " 度" : model.aim + " degrees");
    gap.setAttribute("aria-valuetext", Lab.lang === "zh" ? model.gap + " 度" : model.gap + " degrees");
    $$("[data-aim-preset]").forEach(button => pressed(button, Number(button.dataset.aimPreset) === model.aim));

    const left = model.aim - model.gap / 2;
    const right = model.aim + model.gap / 2;
    // The stage foreshortens the same sector that the overhead plan shows at full depth.
    const point = (x, y, rx, ry, angle) => [
      x + rx * Math.sin(radians(angle)),
      y + ry * Math.cos(radians(angle))
    ].map(value => value.toFixed(1)).join(" ");
    const sector = (x, y, rx, ry) =>
      "M" + point(x, y, rx, ry, left) + " A" + rx + " " + ry + " 0 0 0 " + point(x, y, rx, ry, right);
    const dialEdge = sector(66, 12, 64, 64);
    $("#cx-dial-sector").setAttribute("d", dialEdge + " L66 12 Z");
    $("#cx-dial-ray").setAttribute("d", "M66 12 L" + point(66, 12, 64, 64, model.aim));
    const beamEdge = sector(255, 204, 133, 96);
    $("#cx-beam-edge").setAttribute("d", beamEdge);
    $("#cx-beam").setAttribute("d", beamEdge + " L255 204 Z");
    const panel = angle => model.mode === "light" ? "translate(" + (angle * .19).toFixed(2) + " 0)" : "";
    $("#cx-panel-a").setAttribute("transform", panel(left + 20));
    $("#cx-panel-b").setAttribute("transform", panel(right - 20));
  }

  function renderParts() {
    const assembling = model.mode === "parts";
    const selectedLifted = model.lifted.has(model.part);
    const part = parts[model.part];
    $$("[data-piece-art]").forEach(node => {
      const id = node.dataset.pieceArt;
      node.classList.toggle("is-lifted", assembling && model.lifted.has(id));
      node.classList.toggle("is-selected", assembling && id === model.part);
    });
    $$("[data-part]").forEach(button => {
      const id = button.dataset.part;
      const lifted = model.lifted.has(id);
      put(button, parts[id].name);
      pressed(button, id === model.part);
      button.classList.toggle("is-lifted", lifted);
      button.setAttribute("aria-label", Lab.L(parts[id].name) + " · " + Lab.L(lifted ? words.liftedState : words.fittedState));
    });
    const spot = $("#cx-fit-spot");
    spot.hidden = !assembling || !selectedLifted;
    spot.style.setProperty("--slot-x", (part.slot[0] - 115) / 460 * 100 + "%");
    spot.style.setProperty("--slot-y", (part.slot[1] - 12) / 398 * 100 + "%");
    spot.setAttribute("aria-label", Lab.L(words.fit) + " · " + Lab.L(part.name));
    const ghost = $("#cx-ghost");
    ghost.setAttribute("href", "#cx-art-" + model.part);
    ghost.setAttribute("visibility", spot.hidden ? "hidden" : "visible");
    $("#cx-open-joints").setAttribute("visibility",
      assembling && model.lifted.has("sleeve") && !model.lifted.has("body") ? "visible" : "hidden");
    put($("#cx-fit-part"), selectedLifted ? words.fit : words.lift);
    const detail = $("#cx-part-detail");
    put(detail, part.detail);
    detail.dataset.readPara = JSON.stringify([Lab.L(partRead(part))]);
    $("#cx-part-count").value = (Object.keys(parts).length - model.lifted.size) + " / " + Object.keys(parts).length;
    pressed($("#cx-open-sleeve"), model.lifted.has("sleeve"));
  }

  function renderMotion() {
    const playing = model.playing && !reducedMotion.matches && model.mode === "light" && visible && !document.hidden;
    exhibit.dataset.playing = String(playing);
    if (playing && model.smoke) lamp.unpauseAnimations?.();
    else lamp.pauseAnimations?.();
    put($("#cx-play"), model.playing ? words.pause : words.play);
    $("#cx-play").hidden = reducedMotion.matches || model.mode === "parts";
    $("#cx-replay").hidden = reducedMotion.matches || model.mode === "parts";
  }

  function renderModel() {
    const assembling = model.mode === "parts";
    exhibit.dataset.mode = model.mode;
    exhibit.dataset.smoke = String(model.smoke);
    $("#cx-light").hidden = assembling;
    $("#cx-parts").hidden = !assembling;
    $("#cx-smoke").hidden = assembling;
    $("#cx-route-tag").hidden = assembling || !model.smoke;
    pressed($("#cx-smoke"), model.smoke);
    $$("[data-mode-button]").forEach(button => pressed(button, button.dataset.modeButton === model.mode));
    put($("#cx-stage-caption"), assembling ? words.partsCaption : model.smoke ? words.smokeCaption : words.lightCaption);
    renderLight();
    renderParts();
    renderMotion();
  }

  let assemblyNotice = null;

  function restore(replay) {
    endSliderGesture(false);
    model = { ...initial, playing: true, lifted: new Set(), opened: false };
    assemblyNotice = null;
    $("#cx-assembly-feedback").textContent = "";
    lamp.setCurrentTime?.(0);
    lamp.getAnimations?.({ subtree: true }).forEach(animation => { animation.currentTime = 0; });
    renderModel();
    put($("#cx-model-status"), replay ? words.replay : words.reset);
  }

  function changePart(id) {
    model.part = id;
    if (model.lifted.delete(id)) {
      assemblyNotice = model.lifted.size ? words.fitted : words.rebuilt;
    } else {
      model.lifted.add(id);
      model.opened = true;
      assemblyNotice = id === "sleeve"
        ? (model.lifted.has("body") ? words.armOff : words.opened)
        : words.lifted;
    }
    renderParts();
    put($("#cx-assembly-feedback"), assemblyNotice);
  }

  function renderEvidence() {
    const item = evidence[marker];
    const view = item[photo];
    for (const [key, record] of Object.entries(photos)) {
      record.element.hidden = key !== photo || Boolean(record.failed);
      record.element.alt = Lab.L(record.alt);
    }
    $("#cx-photo-fallback").hidden = !photos[photo].failed;
    $("#cx-photo-source").href = "https://commons.wikimedia.org/wiki/File:20250118_Changxin_Palace_Lamp_" + photos[photo].file + ".jpg";
    const ring = $("#cx-photo-ring");
    ring.hidden = !view.point || Boolean(photos[photo].failed);
    if (view.point) {
      ring.style.setProperty("--mark-x", view.point[0] + "%");
      ring.style.setProperty("--mark-y", view.point[1] + "%");
    }
    const studyRing = $("#cx-study-ring");
    studyRing.setAttribute("cx", item.point[0]);
    studyRing.setAttribute("cy", item.point[1]);
    $$("[data-photo-view]").forEach(button => pressed(button, button.dataset.photoView === photo));
    $$("[data-marker]").forEach(button => pressed(button, button.dataset.marker === marker));
    const feature = $("button[data-marker='" + marker + "']");
    $("#cx-study-feature").textContent = feature.dataset[Lab.lang] || feature.textContent;
    evidenceNotes[0].parentElement.hidden = Boolean(photos[photo].failed);
    [view.text, item.inference].forEach((copy, index) => {
      const note = evidenceNotes[index];
      put(note, copy);
      const spoken = titled(evidenceHeads[index], copy);
      note.parentElement.dataset.readPara = JSON.stringify([Lab.L(spoken)]);
    });
  }

  $$("[data-mode-button]").forEach(button => button.addEventListener("click", () => {
    endSliderGesture(false);
    model.mode = button.dataset.modeButton;
    renderModel();
  }));

  function previewSlider(event) {
    const { input, key } = sliderGesture;
    const rect = input.getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(input).getPropertyValue("--cx-thumb")) / 2 || 10;
    const fraction = Math.min(1, Math.max(0, (event.clientX - rect.left - inset) / (rect.width - inset * 2)));
    model[key] = Math.round(Number(input.min) + fraction * (Number(input.max) - Number(input.min)));
    renderLight();
  }

  function endSliderGesture(commit) {
    if (!sliderGesture) return;
    const { input, key, pointer, value } = sliderGesture;
    sliderGesture = null;
    if (input.hasPointerCapture(pointer)) input.releasePointerCapture(pointer);
    if (!commit) {
      model[key] = value;
      renderLight();
    }
  }

  for (const [input, key] of [[aim, "aim"], [gap, "gap"]]) {
    input.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0 || sliderGesture) return;
      event.preventDefault();
      input.focus({ preventScroll: true });
      input.setPointerCapture(event.pointerId);
      sliderGesture = { input, pointer: event.pointerId, key, value: model[key] };
      previewSlider(event);
    });
    input.addEventListener("pointermove", event => {
      if (sliderGesture?.pointer === event.pointerId) previewSlider(event);
    });
    input.addEventListener("pointerup", event => {
      if (sliderGesture?.pointer === event.pointerId) {
        previewSlider(event);
        endSliderGesture(true);
      }
    });
    for (const type of ["pointercancel", "lostpointercapture"]) {
      input.addEventListener(type, event => {
        if (sliderGesture?.pointer === event.pointerId) endSliderGesture(false);
      });
    }
    input.addEventListener("keydown", event => {
      if (event.key === "Escape") endSliderGesture(false);
    });
    input.addEventListener("input", () => {
      if (sliderGesture?.input === input) endSliderGesture(true);
      model[key] = Number(input.value);
      renderLight();
    });
  }
  window.addEventListener("blur", () => endSliderGesture(false));
  $$("[data-aim-preset]").forEach(button => button.addEventListener("click", () => {
    endSliderGesture(false);
    model.aim = Number(button.dataset.aimPreset);
    renderLight();
  }));
  $("#cx-hear").addEventListener("click", event => {
    const status = $("#cx-audio-status");
    status.hidden = Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
    // The crawler clicks buttons programmatically. Live angles use the browser voice.
    if (!status.hidden) return;
    const sentence = Lab.lang === "zh"
      ? "照射方向 " + model.aim + " 度。开口角度 " + model.gap + " 度。"
      : "Beam direction " + model.aim + " degrees. Opening angle " + model.gap + " degrees.";
    speakLiveValue(sentence, { inner: true, onend: ok => { if (ok === false) status.hidden = false; } });
  });
  $("#cx-smoke").addEventListener("click", () => { model.smoke = !model.smoke; renderModel(); });
  $("#cx-play").addEventListener("click", () => { model.playing = !model.playing; renderMotion(); });
  $("#cx-reset").addEventListener("click", () => restore(false));
  $("#cx-replay").addEventListener("click", () => restore(true));
  $("#cx-open-sleeve").addEventListener("click", () => {
    changePart("sleeve");
  });
  $("#cx-fit-all").addEventListener("click", () => {
    model.lifted.clear();
    renderParts();
    assemblyNotice = model.opened ? words.rebuilt : words.complete;
    put($("#cx-assembly-feedback"), assemblyNotice);
  });
  $("#cx-fit-part").addEventListener("click", () => changePart(model.part));
  $("#cx-fit-spot").addEventListener("click", () => {
    $("#cx-fit-part").focus({ preventScroll: true });
    changePart(model.part);
  });
  $$("[data-part]").forEach(button => button.addEventListener("click", () => {
    model.part = button.dataset.part;
    renderParts();
    assemblyNotice = null;
    $("#cx-assembly-feedback").textContent = "";
  }));
  $$("[data-photo-view]").forEach(button => button.addEventListener("click", () => {
    photo = button.dataset.photoView;
    renderEvidence();
  }));
  $$("[data-marker]").forEach(button => button.addEventListener("click", () => {
    marker = button.dataset.marker;
    renderEvidence();
  }));
  $("#cx-open-photo").addEventListener("click", () => {
    photo = "side";
    marker = "shade";
    renderEvidence();
    $("#evidence").focus({ preventScroll: true });
  });
  Object.values(photos).forEach(record => {
    record.failed = record.element.complete && !record.element.naturalWidth;
    record.element.addEventListener("error", () => { record.failed = true; renderEvidence(); });
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) endSliderGesture(false);
    renderMotion();
  });
  reducedMotion.addEventListener("change", renderMotion);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      renderMotion();
    }).observe($(".cx-stage"));
  }

  const quizHost = $("#cx-quiz");
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const question = $(".qtext", quizHost);
  const feedback = $(".feedback", quizHost);
  const next = $(".qnext", quizHost);
  question.tabIndex = -1;
  feedback.setAttribute("role", "status");
  const wrongPrefix = B(Lab.UI.wrong.en.replace(/^❌\s*/u, "").trim(), Lab.UI.wrong.zh.replace(/^❌\s*/u, ""));
  function syncQuizReadAloud() {
    const shown = feedback.textContent;
    if (!shown) {
      delete feedback.dataset.readPara;
      return;
    }
    const prefix = Lab.L(Lab.UI.wrong);
    const clips = shown.startsWith(prefix)
      ? [Lab.L(wrongPrefix), shown.slice(prefix.length)]
      : [shown.replace(/^✅\s*/u, "")];
    feedback.dataset.readPara = JSON.stringify(clips);
  }
  quizHost.addEventListener("click", event => {
    if (event.target.closest(".opt")) next.focus();
    if (event.target === next) question.focus();
    if (event.target.closest("button")) syncQuizReadAloud();
  });
  Lab.onLang(() => {
    renderModel();
    renderEvidence();
    $("#cx-model-status").textContent = "";
    if (assemblyNotice) put($("#cx-assembly-feedback"), assemblyNotice);
    syncQuizReadAloud();
  });

  function copyRows(pairs) {
    const block = document.createElement("p");
    return pairs.flatMap(pair => {
      const text = Lab.L(pair);
      block.textContent = text;
      const units = Lab.readUnits?.(block);
      return units ? units.parts.map(line => [line, units.lang]) : [[text.replace(/^[✅❌★]\s*/u, ""), Lab.lang]];
    });
  }
  const exhibitCopy = [
    ...staticCopy, words.lightCaption, words.partsCaption, words.opened, words.armOff,
    words.fitted, words.lifted, words.complete, words.rebuilt, words.play, words.fit,
    B("Windmemories · Wikimedia Commons · CC BY-SA 4.0 (resized)", "Windmemories · 维基共享资源 · CC BY-SA 4.0 （已缩放）"),
    ...Object.values(parts).map(partRead),
    ...Object.values(evidence).flatMap(item => [
      titled(evidenceHeads[0], item.front.text), titled(evidenceHeads[0], item.side.text),
      titled(evidenceHeads[1], item.inference)
    ])
  ];
  Lab.readAll(() => copyRows([...exhibitCopy, Lab.UI.right, wrongPrefix, Lab.UI.nextQ, Lab.UI.again]));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => copyRows(quiz.flatMap(q => [q.q, ...q.options, q.explain])));
  }
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
