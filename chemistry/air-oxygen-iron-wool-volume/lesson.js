(() => {
  "use strict";

  const B = (en, zh) => ({ en, zh });
  const quiz = [
    {
      q: B("A tube starts at 80 mL and ends at 64 mL. What percentage of its starting volume was lost?", "一支试管内的气体由 80 毫升减到 64 毫升。减少的体积占初始体积的百分之几？"),
      options: [B("16%", "16%"), B("20%", "20%"), B("25%", "25%"), B("80%", "80%")],
      answer: 1,
      explain: B("The loss is 16 mL. Divide 16 by the starting volume, 80, to get 0.20, or 20%.", "减少了 16 毫升。用 16 除以初始体积 80，得到 0.20，也就是 20%。")
    },
    {
      q: B("Which observation gives evidence of a chemical change?", "哪个现象可以作为发生化学变化的证据？"),
      options: [B("The glass tube is upside down.", "试管倒置。"), B("Water moves up the tube.", "管内水面上升。"), B("A layer of rust forms on the iron.", "铁丝表面生成一层铁锈。"), B("The outside water level is adjusted.", "管外水面高度得到调整。")],
      answer: 2,
      explain: B("Rust contains new substances. The movement of the water is a physical change.", "铁锈含有新生成的物质。水面的移动属于物理变化。")
    },
    {
      q: B("Why include a sealed blank tube with no iron wool?", "为什么要设置一支不放铁丝绒的密封空白管？"),
      options: [B("To make rusting faster.", "加快生锈。"), B("To measure the mass of the iron.", "测量铁的质量。"), B("To supply oxygen to the other tube.", "给另一支试管补充氧气。"), B("To check for volume changes without rusting.", "观察不发生生锈反应时，气体体积是否也会变化。")],
      answer: 3,
      explain: B("Changes in the blank suggest another cause, such as a temperature change or a poor seal.", "如果空白管的读数也变了，就要检查温度变化、密封不严等其他原因。")
    },
    {
      q: B("In a sealed trial, gas volume is still falling. How does reading now affect the estimate?", "密封的试管内，气体体积还在减小。现在就读数，氧气含量的估测会受到什么影响？"),
      options: [B("The estimate is too low.", "估测值偏低。"), B("The estimate is too high.", "估测值偏高。"), B("The estimate is at its final value.", "估测值已达到最终值。"), B("The estimate becomes 100%.", "估测值变成 100%。")],
      answer: 0,
      explain: B("Some oxygen is still in the gas. The volume lost so far is smaller than the final loss.", "管内气体还含有部分氧气。目前减少的体积小于最终减少的体积。")
    },
    {
      q: B("What does matching the water levels let you do?", "调平试管内外的水面有什么作用？"),
      options: [B("Remove the nitrogen.", "除去氮气。"), B("Compare gas volumes at the same pressure.", "在相同气压下比较气体体积。"), B("Make all the iron rust.", "使铁丝绒完全生锈。"), B("Check the mass of the water.", "测量水的质量。")],
      answer: 1,
      explain: B("With the water surfaces level, the trapped gas is at the same pressure as the room air.", "内外水面等高时，管内气体的压强与外界气压相同。")
    },
    {
      q: B("In the model, outside air leaks into tube A. What does that do to the apparent volume loss?", "在模型中，外界空气漏进了 A 管。这会怎样影响测得的体积减少量？"),
      options: [B("It makes it larger.", "使减少量变大。"), B("It removes the remaining nitrogen.", "除去剩余的氮气。"), B("It makes it smaller.", "使减少量变小。"), B("It turns the water into oxygen.", "使水变成氧气。")],
      answer: 2,
      explain: B("The incoming air adds gas to the tube and offsets some of the loss from rusting.", "漏进来的空气补充了管内气体，抵消了生锈引起的部分体积减少。")
    },
    {
      q: B("Which observations best show the reaction is near its endpoint?", "哪组观察最能说明反应已接近终点？"),
      options: [B("The first reading and a photo of the empty beaker.", "第一次读数和空烧杯的照片。"), B("Two different readings taken a day apart.", "相隔一天的两次读数不同。"), B("The water looks clear and the iron is gray.", "水是清澈的，铁丝绒是灰色的。"), B("Two readings agree after enough time, with the same reading conditions.", "等待足够长的时间后，在相同条件下测得的两次读数一致。")],
      answer: 3,
      explain: B("When repeat readings agree, the gas volume has stopped changing within the scale’s precision.", "重复读数一致，说明在刻度能分辨的范围内，气体体积已不再变化。")
    },
    {
      q: B("What gas makes up most of the air left after the oxygen has reacted?", "氧气反应完后，管内剩余气体的主要成分是什么？"),
      options: [B("Nitrogen", "氮气"), B("Oxygen", "氧气"), B("Carbon dioxide", "二氧化碳"), B("Helium", "氦气")],
      answer: 0,
      explain: B("Nitrogen makes up about 78% of dry air. It stays in the gas in this experiment.", "氮气约占干燥空气体积的 78%。在这个实验中，它仍留在气体里。")
    }
  ];

  const $ = id => document.getElementById(id);
  const svgNS = "http://www.w3.org/2000/svg";
  const endDay = 8;
  const endpoint = 6;
  const leakDay = 2;
  const leakEnd = 2.6;
  const oxygen = 0.21;
  const hydrostaticFactor = 0.0006; // Relative pressure drop per mL of water rise in this model.
  const defaults = { start: 100, day: 0, iron: true, level: false, leak: false, marked: false, annotate: false };
  const state = { ...defaults };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const unitProgress = x => Math.max(0, Math.min(1, x));
  const reaction = x => 1 - (1 - unitProgress(x)) ** 3;
  const one = number => number.toFixed(1);
  const waterY = volume => 48 + 1.56 * volume;

  function measure(day) {
    const { start, iron, level, leak } = state;
    if (!iron) return { volume: start, rust: 0 };
    const rust = reaction(day / endpoint);
    let equivalent = start * (1 - oxygen * rust);
    if (leak) {
      // A brief inward leak supplies air. Any added oxygen reacts on a separate model clock.
      const incoming = unitProgress((day - leakDay) / (leakEnd - leakDay));
      const added = 0.05 * start * incoming * incoming * (3 - 2 * incoming);
      const addedOxygenUsed = 0.05 * start * oxygen * reaction((day - leakEnd) / 4.2);
      equivalent += added - addedOxygenUsed;
    }
    if (level) return { volume: equivalent, rust };

    // At fixed temperature, P * V is constant for a given amount of gas.
    // The inner surface rises by (start - volume) units. The outer surface stays at the start.
    // Solve volume * (1 - hydrostaticFactor * (start - volume)) = equivalent.
    const b = 1 - hydrostaticFactor * start;
    const volume = 2 * equivalent / (b + Math.sqrt(b * b + 4 * hydrostaticFactor * equivalent));
    return { volume, rust };
  }

  function makeTube(id) {
    const tube = $(id);
    const ticks = [];
    for (let volume = 40; volume <= 100; volume += 5) {
      const y = waterY(volume);
      const major = volume % 25 === 0;
      ticks.push(`<path d="M${major ? 20 : 27} ${y}H36" stroke="#dbf6ee" opacity="${major ? 0.84 : 0.44}"/>`);
      if (major) ticks.push(`<text x="44" y="${y + 5}">${volume}</text>`);
    }
    tube.innerHTML = `
      <ellipse cx="0" cy="232" rx="85" ry="7" fill="#041717" opacity=".43"/>
      <use href="#iron-bath-shape" fill="#66aaa9" fill-opacity=".08" stroke="#78b9b9" stroke-opacity=".64" stroke-width="1.5"/>
      <path data-part="bath" fill="url(#iron-bath)"/>
      <line data-part="outside" stroke="#a5ded7" stroke-width="1.5" stroke-dasharray="4 4" opacity=".85"/>
      <use href="#iron-glass-shape" fill="url(#iron-glass)" stroke="#b2e5df" stroke-width="1.7" stroke-opacity=".88"/>
      <path d="M-30 212V42Q-30 21 -15 21" stroke="#d9f5ef" stroke-opacity=".33" stroke-width="2" fill="none"/>
      <g data-part="wool" transform="translate(0 34)">
        <use href="#iron-wool-shape" fill="url(#iron-silver)"/>
        <use data-part="rust" href="#iron-wool-shape" fill="url(#iron-rust)" opacity="0"/>
      </g>
      <rect data-part="water" x="-35.6" width="71.2" fill="url(#iron-water)"/>
      <path data-part="surface" stroke="#b0fff1" stroke-width="2" fill="none"/>
      <path data-part="marker" stroke="#fff5cd" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/>
      <path data-part="leak" class="iron-leak-port" d="M-65 25L-38 33 M-48 24L-38 33L-50 38" stroke-width="2" fill="none"/>
      <path d="M-87 95L-77 225Q-76 230 -69 230H69Q76 230 77 225L87 95" stroke="#aaebdf" opacity=".22" fill="none"/>
      <path d="M-37 218h4m66 0h4" stroke="#c2eae3" stroke-opacity=".8"/>
      ${ticks.join("")}`;
    return Object.fromEntries([...tube.querySelectorAll("[data-part]")].map(el => [el.dataset.part, el]));
  }

  function attrs(el, values) {
    for (const [key, value] of Object.entries(values)) {
      const next = String(value);
      if (el.getAttribute(key) !== next) el.setAttribute(key, next);
    }
  }

  function drawTube(parts, volume, rust, iron, leaking) {
    const inner = waterY(volume);
    const outer = state.level ? inner : waterY(state.start);
    const edge = 87 - (outer - 95) * (10 / 130);
    const starting = waterY(state.start);
    attrs(parts.bath, { d: `M${-edge} ${outer}H${edge}L77 225Q76 230 69 230H-69Q-76 230 -77 225Z` });
    attrs(parts.outside, { x1: -edge, y1: outer, x2: edge, y2: outer });
    attrs(parts.water, { y: inner, height: 218 - inner });
    attrs(parts.surface, { d: `M-35.5 ${inner - 1.4}Q0 ${inner + 1.4} 35.5 ${inner - 1.4}` });
    attrs(parts.wool, { visibility: iron ? "visible" : "hidden" });
    attrs(parts.rust, { opacity: 0.88 * rust });
    attrs(parts.marker, {
      d: `M-56 ${starting}H-38M-37 ${starting}H19`,
      visibility: state.marked ? "visible" : "hidden"
    });
    parts.leak.style.opacity = leaking ? "1" : "0";
  }

  function setText(el, text) {
    if (el.textContent !== text) el.textContent = text;
  }

  function dayText(day) {
    return Lab.lang === "zh" ? `${one(day)} 天` : `${one(day)} ${day === 1 ? "day" : "days"}`;
  }

  function volumeSpeech(volume) {
    return `${volume} ${Lab.lang === "zh" ? "毫升" : "milliliters"}`;
  }

  function graphPoint(day, volume) {
    return [one(4 + 312 * day / endDay), one(5 + 90 * (state.start - volume) / (state.start * 0.30))];
  }

  function pathPoint(day) {
    return graphPoint(day, measure(day).volume).join(" ");
  }

  function drawChart(volume) {
    const [x, y] = graphPoint(state.day, volume);
    const segments = Math.floor(state.day * 10);
    const elapsed = graphTrail.slice(0, segments + 1);
    // Extend the sampled trail to the exact current time.
    elapsed.push(`${x} ${y}`);
    attrs($("chart-a"), { d: "M" + elapsed.join("L") });
    attrs($("chart-b"), { d: `M4 5H${x}` });
    attrs($("chart-cursor"), { x1: x, x2: x });
    attrs($("chart-point-a"), { cx: x, cy: y });
    const sharingLevel = Number(y) < 8;
    $("chart-point-b").style.fill = sharingLevel ? "none" : "";
    attrs($("chart-point-b"), { x: Number(x) - 3, y: 2 });
  }

  const feedback = ["start", "early", "rounding", "blank", "before-leak", "entering", "leak", "pressure", "stable"];
  const liveTemplates = [
    B("Simulated time", "模拟时间"),
    B("Tube A gas volume", "A 管的气体体积"),
    B("Tube B gas volume", "B 管的气体体积"),
    B("Volume lost in A", "A 管体积减少的百分比")
  ];
  const numberKeys = ["sample-live", "blank-live", "time-read", "start-read", "table-start-a", "table-start-b",
    "table-now-a", "table-now-b", "table-loss-a", "loss-percent", "iron-equation", "chart-max", "chart-mid", "chart-min"];

  let numbers, tubeA, tubeB, graphTrail, frame = 0, previousTime = null;
  let playing = false, inView = false, authored = false;
  let drag = null;

  function draw() {
    const { start, day, iron, level, leak } = state;
    const { volume, rust } = measure(day);
    const measured = Number(one(volume));
    const loss = start - measured;
    const percent = (loss / start) * 100;
    const clock = dayText(Number(one(day)));
    const reading = one(measured) + " mL";

    const entering = leak && day >= leakDay && day < leakEnd;
    drawTube(tubeA, volume, rust, iron, iron && entering);
    drawTube(tubeB, start, 0, false, false);
    drawChart(volume);

    const texts = [reading, one(start) + " mL", clock, start + " mL", one(start), one(start),
      one(measured), one(start), one(loss), one(percent) + "%", `${one(loss)} mL ÷ ${one(start)} mL × 100%`,
      start, Number(one(start * 0.85)), Number(one(start * 0.7))];
    numbers.forEach((element, index) => setText(element, String(texts[index])));

    const timeSlider = $("iron-time");
    timeSlider.value = one(day);
    attrs(timeSlider, { "aria-valuetext": clock });
    const volumeSlider = $("iron-start");
    volumeSlider.value = start;
    attrs(volumeSlider, { "aria-valuetext": volumeSpeech(start) });

    let note;
    if (!iron) note = "blank";
    else if (entering) note = "entering";
    else if (day >= leakEnd && leak) note = "leak";
    else if (day === 0) note = "start";
    else if (leak) note = "before-leak";
    else if (day >= endpoint) note = level ? "stable" : "pressure";
    else if (one(volume) === one(measure(endpoint).volume)) note = "rounding";
    else note = "early";
    feedback.forEach(key => {
      const el = $("note-" + key);
      const hidden = key !== note;
      if (el.hidden !== hidden) el.hidden = hidden;
    });

    attrs($("jump-early"), { "aria-pressed": day === 1 });
    attrs($("jump-late"), { "aria-pressed": day === endDay });
  }

  function drawBars() {
    for (const [when, day] of [["early", 1], ["late", endDay]]) {
      const { volume } = measure(day);
      const remaining = Number(one(volume));
      const loss = one(state.start - remaining);
      const bar = $("bar-" + when);
      const label = $("bar-value-" + when);
      bar.style.width = `${100 * volume / state.start}%`;
      setText(label, (state.annotate ? loss : one(remaining)) + " mL");
      const dayLabel = Lab.lang === "zh" ? `第 ${day} 天` : `Day ${day}`;
      const quantity = $(state.annotate ? "bars-lost" : "bars-remaining");
      const name = Lab.lang === "zh" ? quantity.dataset.zh : quantity.dataset.en || quantity.textContent;
      label.setAttribute("aria-label", `${dayLabel}, ${name}, ${volumeSpeech(state.annotate ? loss : one(remaining))}`);
    }
    $("bars-lost").hidden = !state.annotate;
    $("bars-remaining").hidden = state.annotate;
    attrs($("annotate-bars"), { "aria-pressed": state.annotate });
    $("iron-compare").classList.toggle("show-loss", state.annotate);
  }

  function setupChanged() {
    graphTrail = Array.from({ length: 81 }, (_, index) => pathPoint(index / 10));
    drawBars();
    for (const [id, pressed] of [["set-iron", state.iron], ["set-blank", !state.iron],
      ["iron-mark", state.marked], ["iron-align", state.level], ["iron-leak", state.iron && state.leak]]) {
      attrs($(id), { "aria-pressed": pressed });
    }
    $("iron-leak").disabled = !state.iron;
    $("iron-name").hidden = !state.iron;
    $("blank-name").hidden = state.iron;
    draw();
  }

  function schedule() {
    if (!playing || !inView || document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = null;
    } else if (!frame) {
      frame = requestAnimationFrame(advance);
    }
  }

  function advance(time) {
    frame = 0;
    if (previousTime !== null) {
      state.day = Math.min(endDay, state.day + Math.min(50, time - previousTime) / 1600);
      draw();
    }
    previousTime = time;
    if (state.day === endDay) setPlaying(false);
    else schedule();
  }

  function setPlaying(next) {
    playing = next;
    $("iron-play-label").hidden = next;
    $("iron-pause-label").hidden = !next;
    schedule();
  }

  function pauseForEdit() {
    authored = true;
    setPlaying(false);
  }

  function seek(day) {
    pauseForEdit();
    state.day = day;
    draw();
  }

  function bindSlider(slider, apply) {
    slider.addEventListener("pointerdown", event => {
      if (event.button !== 0 || drag) return;
      drag = { id: event.pointerId, slider, day: state.day, start: state.start, playing, authored };
      pauseForEdit();
    });
    slider.addEventListener("input", () => {
      if (drag && drag.slider !== slider) {
        draw();
        return;
      }
      pauseForEdit();
      apply(slider.valueAsNumber);
    });
  }

  function cancelDrag(event) {
    if (!drag || (event.pointerId !== undefined && drag.id !== event.pointerId)) return;
    const { day, start, playing: resume, authored: wasAuthored } = drag;
    drag = null;
    state.day = day;
    state.start = start;
    authored = wasAuthored;
    setupChanged();
    setPlaying(resume);
  }

  function bindHighlight(id, target, className) {
    $(id).addEventListener("click", () => {
      const shown = $(target).classList.toggle(className);
      attrs($(id), { "aria-pressed": shown });
    });
  }

  function readMeasurements(event) {
    // The recorder clicks all reading controls. These changing values belong to browser speech.
    if (Lab.collectAll || window.__cap || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    const current = $("table-now-a").textContent;
    const blank = $("table-now-b").textContent;
    const percent = $("loss-percent").textContent;
    const readings = [dayText(Number(one(state.day))), volumeSpeech(current), volumeSpeech(blank), percent];
    const phrase = readings.map((value, index) => `${Lab.L(liveTemplates[index])}, ${value}.`).join(" ");
    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.lang = Lab.lang === "zh" ? "zh-CN" : "en-US";
    $("read-error").hidden = true;
    utterance.onerror = ({ error }) => {
      if (error !== "canceled" && error !== "interrupted") $("read-error").hidden = false;
    };
    const voice = Lab.voiceFor(Lab.lang);
    if (voice) utterance.voice = voice;
    utterance.rate = Lab.speakRate();
    Lab.stopSpeech();
    const speak = window.SpeechSynthesis?.prototype.speak || speechSynthesis.speak;
    speak.call(speechSynthesis, utterance);
  }

  function labels() {
    const lab = $("lab");
    lab.setAttribute("aria-label", Lab.lang === "zh" ? lab.dataset.labelZh : "Iron wool lab");
    document.querySelector(".lab-nav .home")?.setAttribute("aria-label", Lab.L(Lab.UI.home));
    if (Lab.subject) document.querySelector(".lab-nav .crumb a")?.setAttribute("aria-label", Lab.L(Lab.subject));
    if (Lab.topic) {
      const note = document.querySelector(".lab-footer p");
      const curriculum = $("iron-curriculum");
      if (note) note.textContent = Lab.lang === "zh" ? curriculum.dataset.zh : curriculum.dataset.en || curriculum.textContent;
    }
    const photo = document.querySelector(".iron-photo img");
    photo.dataset.altEn ??= photo.alt;
    photo.alt = Lab.lang === "zh" ? photo.dataset.altZh : photo.dataset.altEn;
    for (const label of document.querySelectorAll(".iron-lab label[for]")) {
      label.control.setAttribute("aria-label", Lab.lang === "zh" ? label.dataset.zh : label.dataset.en || label.textContent);
    }
    draw();
    drawBars();
  }

  function startQuiz() {
    const host = $("iron-quiz");
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = host.querySelector(".qtext");
    const next = host.querySelector(".qnext");
    question.tabIndex = -1;
    host.querySelector(".feedback").setAttribute("role", "status");
    host.addEventListener("click", event => {
      if (event.target.closest(".opt")) next.focus();
      else if (event.target.closest(".qnext")) question.focus();
    });
  }

  function registerReading() {
    const staticRows = [...document.querySelectorAll("main [data-zh], .iron-hero [data-zh], .iron-x span")]
      .map(el => B(el.dataset.en || el.textContent.trim(), el.dataset.zh || el.textContent.trim()));
    const scale = ["50", "75", "100"].map(number => B(number, number));
    const letters = [B("A", "A 管"), B("B", "B 管")];
    Lab.readAll(() => [...staticRows, ...scale, ...letters, ...liveTemplates].map(row => [Lab.L(row), Lab.lang]));
    if (!Lab.collectAll || !Lab.registerPool) return;

    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const pool = quiz.flatMap(item => {
      const correct = item.options[item.answer];
      return [item.q, ...item.options, item.explain, B(wrong.en + correct.en, wrong.zh + correct.zh)];
    });
    pool.push(right, nextQ, again);
    const progressText = (template, key, number) => template.replace(`{${key}}`, number).replace("{t}", quiz.length);
    for (let i = 0; i <= quiz.length; i++) {
      if (i > 0) pool.push(B(progressText(q.en, "n", i), progressText(q.zh, "n", i)));
      pool.push(B(progressText(done.en, "s", i), progressText(done.zh, "s", i)));
    }
    Lab.registerPool(pool.flatMap(row => [[row.en, "en"], [row.zh, "zh"]]));
  }

  function previewBreadcrumb() {
    if (Lab.topic) return;
    const crumb = document.querySelector(".lab-nav .crumb");
    if (!crumb) return;
    // The shared catalog hides queued lessons from navigation before publication.
    const heading = document.querySelector(".iron-hero h1");
    const part = document.createElement("span");
    const name = document.createElement("span");
    part.className = "t";
    part.append("/ ", name);
    name.textContent = heading.textContent;
    name.dataset.zh = heading.dataset.zh;
    name.setAttribute("aria-current", "page");
    crumb.append(part);
    Lab.onLang(() => {
      document.title = `${name.textContent} · ${Lab.L(B("Genius Classroom", "天才课堂"))}`;
    });
  }

  Lab.ready(() => {
    previewBreadcrumb();
    numbers = numberKeys.map($);
    tubeA = makeTube("iron-tube-a");
    tubeB = makeTube("iron-tube-b");
    setupChanged();

    bindSlider($("iron-time"), seek);
    bindSlider($("iron-start"), start => {
      state.start = start;
      setupChanged();
    });
    window.addEventListener("pointerup", event => {
      if (drag?.id === event.pointerId) drag = null;
    });
    window.addEventListener("pointercancel", cancelDrag);
    window.addEventListener("lostpointercapture", cancelDrag);
    window.addEventListener("blur", cancelDrag);
    for (const [id, iron] of [["set-iron", true], ["set-blank", false]]) {
      $(id).addEventListener("click", () => {
        pauseForEdit();
        state.iron = iron;
        if (!iron) state.leak = false;
        setupChanged();
      });
    }
    for (const [id, key] of [["iron-align", "level"], ["iron-leak", "leak"], ["iron-mark", "marked"]]) {
      $(id).addEventListener("click", () => {
        pauseForEdit();
        state[key] = !state[key];
        setupChanged();
      });
    }
    $("iron-play").addEventListener("click", () => {
      authored = true;
      if (state.day === endDay) seek(0);
      setPlaying(!playing);
    });
    $("iron-replay").addEventListener("click", () => {
      seek(0);
      setPlaying(true);
    });
    $("iron-reset").addEventListener("click", () => {
      pauseForEdit();
      Object.assign(state, defaults);
      setupChanged();
    });
    $("jump-early").addEventListener("click", () => seek(1));
    $("jump-late").addEventListener("click", () => seek(endDay));
    $("annotate-bars").addEventListener("click", () => {
      state.annotate = !state.annotate;
      drawBars();
    });
    $("read-values").addEventListener("click", readMeasurements);
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) $("read-values").hidden = true;
    bindHighlight("iron-highlight", "worked-example", "show-loss");
    bindHighlight("bolt-zoom", "bolt-view", "is-zoomed");

    const visible = new Set();
    const frameObserver = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target.id);
        else visible.delete(target.id);
      }
      inView = visible.size > 0;
      if (visible.has("iron-apparatus") && !authored && !reduced.matches && !Lab.collectAll) {
        authored = true;
        setPlaying(true);
      }
      schedule();
    });
    frameObserver.observe($("iron-apparatus"));
    frameObserver.observe($("volume-plot"));
    document.addEventListener("visibilitychange", schedule);
    reduced.addEventListener("change", event => { if (event.matches) setPlaying(false); });

    registerReading();
    startQuiz();
    Lab.onLang(labels);
  });
})();
