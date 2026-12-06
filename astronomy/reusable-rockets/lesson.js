(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const L = Lab.L;
  const bi = (en, zh) => ({ en, zh });
  const all = selector => [...document.querySelectorAll(selector)];
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const text = {
    ready: bi("The booster helped lift the rocket. It’s about one soccer field up.", "助推器刚刚把火箭送上天。它的高度大约相当于一个足球场的长度。"),
    picked: bi("The dashed line marks your choice. Try it and watch the gap below the booster.", "虚线标出了你选的高度。试飞时看看助推器离平台还有多远。"),
    flying: bi("Watch for the flame at your chosen height.", "留意助推器飞到你选的高度时亮起的尾焰。"),
    manual: bi("Try the fins as the booster falls. The engine can steer once it fires.", "下落时可以用栅格舵转向。点火后，喷管也能转向。"),
    paused: bi("Flight paused. You can adjust the controls and continue.", "飞行已暂停。你可以先调整操控，再继续。"),
    stepped: bi("Check the picture after each step. Advance when you’re ready.", "每前进一步，看看画面有什么变化。准备好就继续。"),
    landed: bi("★ Soft landing! Your booster made it.", "★ 软着陆！你的助推器稳稳落地了。"),
    landedWhy: bi("The engine slowed your booster just in time. Can you spot that moment in replay?", "发动机及时让助推器慢了下来。你能在回放里找出那一刻吗？"),
    fast: bi("The booster reached the ground too fast.", "助推器接地时还太快。"),
    fastWhy: bi("Give it more room to slow down. Try the next higher mark.", "多留一点减速距离。试试上面一档点火高度。"),
    drift: bi("The booster slowed down but missed the landing zone.", "助推器慢下来了，但偏离了着陆区。"),
    driftWhy: bi("Watch the center line. Try nudging the fins against the drift early.", "留意中央虚线。试试早点用栅格舵抵消偏移。"),
    upward: bi("The booster slowed to a stop while still in the air.", "助推器还在空中，就已经停了下来。"),
    upwardWhy: bi("It started rising again. Try the next lower mark or ease off the throttle.", "助推器又开始上升了。试试下面一档点火高度，或把推力调小。"),
    empty: bi("The propellant ran out before touchdown.", "着陆前，推进剂用完了。"),
    emptyWhy: bi("Try a lower ignition mark. A shorter burn can leave enough propellant to land.", "试试低一些的点火高度。少烧一会儿，推进剂也许就够用。"),
    hover: bi("The booster was still above the pad when this run ended.", "这次试飞结束时，助推器还在平台上方。"),
    hoverWhy: bi("Compare which runs spend the most time with the engine on.", "比比哪次飞行的发动机开得最久。"),
    pad: bi("Land pad", "陆地着陆台"),
    ship: bi("Drone ship", "无人回收平台"),
    standby: bi("Ready", "待命"),
    coast: bi("Falling", "下落"),
    brake: bi("Engine on", "发动机制动"),
    noFuel: bi("Tank empty", "推进剂耗尽"),
    touchdown: bi("On the pad", "着陆成功"),
    retry: bi("Run ended", "试飞结束"),
    tryLanding: bi("Try the landing", "试着陆"),
    tryAgain: bi("Fly again", "再飞一次"),
    pause: bi("Pause", "暂停"),
    resume: bi("Resume", "继续"),
    nextStep: bi("Advance one second", "前进一秒"),
    showResult: bi("Show the landing", "查看着陆结果"),
    padHint: bi("Start on solid ground with no breeze.", "先在无风的陆地着陆台上试试。"),
    shipHint: bi("Wind pushes right. What happens if you set the fins one notch left?", "风把火箭推向右边。把栅格舵向左调一档，会发生什么？"),
    leanHint: bi("Same wind, a smaller propellant supply. Which mark leaves enough to land?", "风一样大，推进剂却更少。在哪个高度点火才够用？"),
    chooseTiming: bi("Pick an ignition height above to start.", "先在上面选一个点火高度。"),
    photoYes: bi("★ You spotted it!", "★ 找到了！"),
    photoNo: bi("Look again.", "再仔细看看。"),
    timelineYes: bi("★ Found it! The same booster flew again in 2017. That’s a reflight.", "★ 找到了！同一枚助推器在 2017 年再次飞行，这就叫复飞。"),
    timelineClue: bi("The 2016 sea landing was a recovery. Look for a later flight of that booster.", "2016 年的海上着陆是回收。再找找那枚助推器后来哪年飞过。"),
    center: bi("Centered", "居中"),
    left: bi("left", "向左"),
    right: bi("right", "向右"),
    sameCost: bi("Same cost per ride. That’s the break-even point.", "每次花费一样。这就是两种方案成本相同的临界点。"),
    oneRide: bi("One ride costs the same either way. Try two or more rides.", "只滑一次，两种方案花费一样。试试滑两次或更多。"),
    cheaper: bi("Reusing the board lowers the average cost.", "重复使用滑板，平均每次更便宜。"),
    dearer: bi("With these repairs, reuse costs more per ride.", "按这个检修费算，重复使用反而更贵。"),
    costReady: bi("Pick a price, then send the board down the track.", "猜个价格，再让滑板滑出去。"),
    costPicked: bi("Guess saved. Try four rides to check it.", "猜好了。试滑四次，看看猜得准不准。"),
    costYes: bi("★ You got it! Four rides share the $120 cost.", "★ 猜对啦！四次滑行分摊 120 美元。"),
    costNo: bi("Here’s the surprise: four rides share the $120 cost. Each comes to $30.", "发现区别了吗？四次滑行分摊 120 美元，平均每次 30 美元。"),
    replayYes: bi("★ Exactly. The line bends at ignition. Speed takes time to change.", "★ 没错！点火时曲线转弯。速度需要时间才会变化。"),
    replayNo: bi("Watch the bend. The line turns when the engine starts, but the speed changes gradually.", "看看曲线转弯的地方。点火时曲线转弯，速度本身逐渐变化。"),
    replayFall: bi("The engine is off. The booster is falling.", "发动机未点火，助推器正在下落。"),
    replayBrake: bi("The engine is pushing up while the booster is still moving down.", "发动机向上推，助推器此时还在向下运动。"),
    replayRise: bi("The booster is rising. The downward speed is negative.", "助推器正在上升，所以下降速度显示为负数。"),
    replayEmpty: bi("The tank is empty. The engine can no longer push.", "推进剂耗尽，发动机不再产生推力。"),
    replayEnd: bi("This is the end of the recorded flight.", "这里是本次飞行记录的终点。"),
    quizYes: bi("Nice work!", "答对啦！"),
    quizNo: bi("Here’s the clue that helps.", "看看这条线索。"),
    footer: bi("Enrichment · Forces and motion · Reusable rockets", "课外拓展 · 力与运动 · 可回收火箭"),
    voice: bi("Read-aloud voice", "朗读声音")
  };

  const modes = {
    pad:  { fuel: 145, x: 0, vx: 0, wind: 0, tolerance: 10, early: 85, middle: 60, late: 26 },
    ship: { fuel: 105, x: -7, vx: 2, wind: .55, tolerance: 5, early: 85, middle: 57, late: 26 },
    lean: { fuel: 33, x: -7, vx: 2, wind: .55, tolerance: 5, early: 85, middle: 51.5, late: 26 }
  };
  const DT = 1 / 120;
  const model = { mode: "pad", timing: "", phase: "ready", outcome: null, previous: null, replayGuess: "" };
  const lastFlights = new Map();
  let frame = 0;
  let lastTime = 0;
  let accumulator = 0;
  let current;
  const renderedText = new WeakMap();

  const setting = id => +$(id).value;
  const put = (id, entry) => {
    const node = $(id), value = L(entry);
    if (renderedText.get(node) === value) return;
    renderedText.set(node, value);
    node.textContent = value;
  };
  const unit = (n, en, zh) => `${n}${Lab.lang === "zh" ? zh : (en === "°" ? "" : " ") + en}`;
  const signedSide = (n, en, zh) => {
    if (!n) return L(text.center);
    const direction = L(n < 0 ? text.left : text.right);
    return Lab.lang === "zh" ? direction + unit(Math.abs(n), en, zh) : unit(Math.abs(n), en, zh) + " " + direction;
  };

  function makeFlight() {
    const { x, vx, fuel } = modes[model.mode];
    return { t: 0, h: 112, x, vx, vy: -16, fuel, lit: false, force: 0, gimbal: setting("rr-gimbal"), fins: setting("rr-fins") };
  }

  function tick(p, dt) {
    const mode = modes[model.mode];
    if (p.h <= mode[model.timing]) p.lit = true;
    p.gimbal = setting("rr-gimbal");
    p.fins = setting("rr-fins");
    const angle = p.gimbal * Math.PI / 180;
    const requested = p.lit ? 23500 * setting("rr-throttle") / 100 : 0;
    const thrust = Math.min(requested, p.fuel * 1800 / dt);
    const mass = 1000 + p.fuel;
    const drag = -4 * p.vy * Math.abs(p.vy);
    const vertical = (thrust * Math.cos(angle) + drag) / mass - 9.81;
    const lateral = thrust * Math.sin(angle) / mass + mode.wind + p.fins * .035 * Math.abs(p.vy) - .14 * p.vx;
    p.t += dt;
    p.vy += vertical * dt;
    p.vx += lateral * dt;
    p.h = Math.max(0, p.h + p.vy * dt);
    p.x += p.vx * dt;
    p.fuel = Math.max(0, p.fuel - thrust * dt / 1800);
    p.force = thrust / 1000;
    if (!p.h) {
      if (p.vy < -5) return p.lit && !p.fuel ? "empty" : "fast";
      return Math.abs(p.x) > mode.tolerance || Math.abs(p.vx) > 3 ? "drift" : "landed";
    }
    if (p.vy > 4) return "upward";
    if (p.t >= 18) return p.fuel ? "hover" : "empty";
    return null;
  }

  const stepByStep = () => reducedMotion.matches && model.mode !== "pad";

  function renderStatus() {
    const stage = { ready: model.timing ? "picked" : "ready", running: model.mode === "pad" ? "flying" : "manual",
      paused: stepByStep() ? "stepped" : "paused", finished: model.outcome }[model.phase];
    put("rr-status", text[stage]);
    put("rr-why", model.outcome ? text[model.outcome + "Why"] : "");
    const active = model.phase === "running" || model.phase === "paused";
    const label = stepByStep() && active ? "nextStep" : reducedMotion.matches && !stepByStep() ? "showResult" :
      { ready: "tryLanding", running: "pause", paused: "resume", finished: "tryAgain" }[model.phase];
    put("rr-run-label", text[label]);
    put("rr-steer-run", text[label]);
    put("rr-steer-feedback", !model.timing ? text.chooseTiming : model.outcome ? text[model.outcome + "Why"] : "");
    $("rr-run").disabled = $("rr-steer-run").disabled = !model.timing;
    $("rr-mode").disabled = active;
    $("rr-replay-link").hidden = model.phase !== "finished";
    all("[data-timing]").forEach(button => {
      button.disabled = active;
      button.setAttribute("aria-pressed", String(button.dataset.timing === model.timing));
    });
  }

  function renderControls() {
    const mode = modes[model.mode];
    for (const key of ["early", "middle", "late"]) put("rr-" + key, unit(mode[key], "m", " 米"));
    put("rr-location", model.mode === "pad" ? text.pad : text.ship);
    put("rr-mission-hint", text[model.mode + "Hint"]);
    $("rr-steer").hidden = model.mode === "pad";
    put("rr-throttle-value", setting("rr-throttle") + "%");
    put("rr-gimbal-value", signedSide(setting("rr-gimbal"), "°", "°"));
    put("rr-fins-value", signedSide(setting("rr-fins"), "notch" + (Math.abs(setting("rr-fins")) > 1 ? "es" : ""), " 档"));
    $("rr-throttle").setAttribute("aria-valuetext", $("rr-throttle-value").textContent);
    $("rr-gimbal").setAttribute("aria-valuetext", $("rr-gimbal-value").textContent);
    $("rr-fins").setAttribute("aria-valuetext", $("rr-fins-value").textContent);
  }

  function renderGuess(activity, answer) {
    all(`[data-${activity}-guess]`).forEach(button => {
      button.setAttribute("aria-pressed", String(button.getAttribute(`data-${activity}-guess`) === answer));
    });
  }

  function renderTelemetry(p) {
    put("rr-alt", unit(Math.round(p.h), "m", " 米"));
    put("rr-speed", unit(Math.round(-p.vy), "m/s", " 米/秒"));
    const percent = Math.round(p.fuel / modes[model.mode].fuel * 100);
    put("rr-fuel", percent + "%");
    $("rr-gauge").value = percent;
    put("rr-offset", signedSide(Math.round(p.x), "m", " 米"));
    const phase = model.phase === "finished" ? model.outcome === "landed" ? "touchdown" : "retry" :
      !p.t ? "standby" : !p.fuel ? "noFuel" : p.force ? "brake" : "coast";
    put("rr-phase", text[phase]);
    if (model.mode !== "pad") {
      const marker = $("rr-steer").querySelector(".rr-alignment-track");
      marker.style.setProperty("--offset", clamp(p.x / (4 * modes[model.mode].tolerance), -.46, .46) * 100 + "%");
      put("rr-steer-progress", model.outcome ? text[model.outcome] : L(text[phase]) + " · " + $("rr-alt").textContent);
    }
  }

  function selectTiming(key) {
    if (model.phase === "finished") {
      prepareFlight(key);
      return;
    }
    model.timing = key;
    renderStatus();
    drawFlight();
  }

  function prepareFlight(timing = "") {
    cancelAnimationFrame(frame);
    model.phase = "ready";
    model.outcome = null;
    model.timing = timing;
    current = makeFlight();
    $("rr-replay").hidden = true;
    renderControls();
    renderStatus();
    renderTelemetry(current);
    drawFlight();
  }

  function resetSettings() {
    $("rr-throttle").value = 80;
    $("rr-gimbal").value = 0;
    $("rr-fins").value = 0;
  }

  function sampleFlight() {
    model.samples.push({ ...current });
  }

  function advance(duration) {
    const steps = Math.round(duration / DT);
    for (let i = 0; i < steps; i++) {
      const wasLit = current.lit;
      const outcome = tick(current, DT);
      if (outcome || wasLit !== current.lit || current.t - model.samples.at(-1).t >= .075) sampleFlight();
      if (outcome) {
        finish(outcome);
        return;
      }
    }
    renderTelemetry(current);
    drawFlight();
  }

  function animate(time) {
    if (model.phase !== "running") return;
    if (lastTime) accumulator += Math.min(.08, (time - lastTime) / 1000) * 1.25;
    lastTime = time;
    const steps = Math.floor(accumulator / DT);
    accumulator -= steps * DT;
    if (steps) advance(steps * DT);
    if (model.phase === "running") frame = requestAnimationFrame(animate);
  }

  function run() {
    if (!model.timing) return;
    if (model.phase === "running") {
      cancelAnimationFrame(frame);
      model.phase = "paused";
      renderStatus();
      return;
    }
    if (model.phase === "ready" || model.phase === "finished") {
      current = makeFlight();
      model.samples = [{ ...current }];
      model.outcome = null;
      $("rr-replay").hidden = true;
    }
    model.phase = reducedMotion.matches ? "paused" : "running";
    renderStatus();
    if (reducedMotion.matches) {
      advance(stepByStep() ? 1 : 18);
      return;
    }
    lastTime = accumulator = 0;
    frame = requestAnimationFrame(animate);
  }

  function finish(outcome) {
    model.outcome = outcome;
    model.phase = "finished";
    model.previous = lastFlights.get(model.mode);
    lastFlights.set(model.mode, model.samples);
    $("rr-more").hidden = false;
    $("rr-replay").hidden = false;
    $("rr-previous").hidden = !model.previous;
    model.replayGuess = "";
    $("rr-scrub").max = Math.ceil(current.t * 10);
    const ignition = model.samples.find(p => p.force > 0);
    $("rr-scrub").value = ignition ? Math.ceil(ignition.t * 10) : 0;
    renderGuess("replay", "");
    $("rr-replay-data").hidden = true;
    $("rr-deeper").hidden = true;
    drawFlight(ignition || current, $("rr-replay-flight"));
    renderStatus();
    renderTelemetry(current);
    drawFlight();
  }

  function renderReplay() {
    const last = model.samples.at(-1);
    const timeAt = Math.min(setting("rr-scrub") / 10, last.t);
    const p = model.samples.reduce((nearest, next) => Math.abs(next.t - timeAt) < Math.abs(nearest.t - timeAt) ? next : nearest);
    drawCharts(p);
    const time = unit(timeAt.toFixed(1), "s", " 秒") + " / " + unit(last.t.toFixed(1), "s", " 秒");
    put("rr-time", time);
    $("rr-scrub").setAttribute("aria-valuetext", time);
    put("rr-plot-alt", unit(p.h.toFixed(1), "m", " 米"));
    put("rr-plot-speed", unit((-p.vy).toFixed(1), "m/s", " 米/秒"));
    put("rr-plot-force", unit(p.force.toFixed(1), "kN", " 千牛"));
    drawFlight(p, $("rr-replay-flight"));
    put("rr-replay-point", p === last ? text.replayEnd : p.vy > 0 ? text.replayRise : !p.fuel ? text.replayEmpty :
      p.force ? text.replayBrake : text.replayFall);
  }

  function canvasSize(canvas) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return null;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(width * dpr), h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height, dpr };
  }

  function poly(ctx, fill, points) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fill();
  }

  function line(ctx, color, size, ...points) {
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
  }

  function oval(ctx, color, x, y, rx, ry) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function glow(ctx, x, y, rx, ry, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fade.addColorStop(0, color);
    fade.addColorStop(1, "transparent");
    oval(ctx, fade, 0, 0, 1, 1);
    ctx.restore();
  }

  const scenery = document.createElement("canvas");
  let backdropKey = "";
  function backdrop(w, h, dpr, sea) {
    const key = [w, h, dpr, sea].join("/");
    if (key === backdropKey) return scenery;
    backdropKey = key;
    scenery.width = Math.round(w * dpr);
    scenery.height = Math.round(h * dpr);
    const c = scenery.getContext("2d");
    c.scale(dpr, dpr);
    const horizon = h * .69;
    const sky = c.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, "#0d2037");
    sky.addColorStop(.56, "#31556b");
    sky.addColorStop(1, "#a07571");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    glow(c, w * .75, horizon * .96, w * .45, h * .43, "rgba(255,164,115,.6)");
    for (let i = 0; i < 80; i++) {
      const x = w * ((i * 73 % 281) / 281), y = horizon * ((i * 35 % 137) / 137);
      const alpha = (1 - y / horizon) * (.22 + (i % 6) / 14);
      oval(c, `rgba(236,248,253,${alpha})`, x, y, i % 13 ? .65 : 1.15, i % 13 ? .65 : 1.15);
    }
    c.strokeStyle = "rgba(226,234,243,.23)";
    c.lineWidth = 1;
    c.beginPath();
    c.arc(w * .79, h * .27, Math.min(w * .23, 150), .28, 2.88);
    c.stroke();
    oval(c, "#ffe2b4", w * .79, h * .27, 12, 12);
    oval(c, "#ffeac8", w * .79 - 4, h * .27 - 2, 7, 8);
    if (!sea) {
      const ridges = [
        ["#526276", [0, .03, .10, .06, .19, .08, .01, .05, .14, .07, .04, 0]],
        ["#364e63", [.07, .12, .05, .02, .08, .03, .05, .08, .03, .12, .05, .02]],
        ["#233c50", [.03, .07, .02, .05, .02, .04, .066, .01, .02, .03, .055, .02]]
      ];
      ridges.forEach(([color, peaks], i) => {
        const base = horizon + h * i * .045;
        const points = peaks.map((y, j) => [w * j / (peaks.length - 1), base - h * y]);
        poly(c, color, [...points, [w, h], [0, h]]);
      });
    }
    const ground = c.createLinearGradient(0, horizon, 0, h);
    ground.addColorStop(0, sea ? "#426478" : "#233b4c");
    ground.addColorStop(1, "#0d2030");
    c.fillStyle = ground;
    c.fillRect(0, horizon + (sea ? 0 : .09 * h), w, h);
    for (let i = 0; i < 32; i++) {
      const x = w * ((i * 53 % 101) / 101);
      const y = horizon + h * (.09 + (i * 17 % 31) / 110);
      line(c, sea ? "#50758a" : "#345364", 1, [x, y], [x + w * (.02 + (i % 7) / 110), y]);
    }
    return scenery;
  }

  function drawRocket(ctx, x, y, p, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const flame = p.force > 0 && p.h > .1;
    if (flame) {
      ctx.save();
      ctx.translate(0, -6);
      ctx.rotate(p.gimbal * Math.PI / 180);
      const length = 13 + p.force * 1.13;
      const flutter = reducedMotion.matches ? 0 : Math.sin(p.t * 47) * 3;
      glow(ctx, 0, length * .4, length * 1.1, length * 1.4, "rgba(255,149,81,.59)");
      poly(ctx, "#ea8354", [[-6, 0], [7, 0], [5, length * .5], [0, length + flutter], [-4, length * .56]]);
      poly(ctx, "#fff2bb", [[-4, 0], [4, 0], [3, length * .37], [0, length * .69], [-3, length * .36]]);
      ctx.restore();
    }
    const hull = ctx.createLinearGradient(-11, 0, 11, 0);
    hull.addColorStop(0, "#708c9f");
    hull.addColorStop(.34, "#d9ebeb");
    hull.addColorStop(.57, "#f4f4e3");
    hull.addColorStop(1, "#96b0ba");
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.roundRect(-11, -66, 22, 56, 5);
    ctx.fill();
    ctx.fillStyle = "#304e5e";
    ctx.fillRect(-11, -61, 22, 5);
    ctx.fillRect(-11, -23, 22, 6);
    ctx.fillStyle = "#ba5c3b";
    ctx.fillRect(-11, -51, 22, 4);
    oval(ctx, "#19374d", 0, -38, 3.7, 3.7);
    oval(ctx, "#a5e6d4", 1, -39, 1.4, 1.4);
    ctx.save();
    ctx.translate(0, -12);
    ctx.rotate(p.gimbal * Math.PI / 180);
    poly(ctx, "#b7ccd1", [[-6, 0], [6, 0], [8, 6], [-8, 6]]);
    ctx.restore();
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(10 * side, -57);
      ctx.rotate(p.fins * .115);
      poly(ctx, "#aac7c9", [[0,-2],[10 * side, -4],[11 * side, 3],[0, 4]]);
      for (const tick of [3, 6, 9]) line(ctx, "#325c6c", 1, [tick * side,-2], [tick * side, 3]);
      ctx.restore();
      const leg = clamp(1 - p.h / 43, .12, 1);
      line(ctx, "#cbdde0", 2.5, [8 * side, -20], [(10 + 9 * leg) * side, -4 + 4 * leg]);
      line(ctx, "#9fb6be", 2, [(8 + 9 * leg) * side, -4 + 4 * leg], [(13 + 9 * leg) * side, -4 + 4 * leg]);
    }
    ctx.restore();
  }

  function drawFlight(p = current, canvas = $("rr-flight")) {
    const size = canvasSize(canvas);
    if (!size || !p) return;
    const { ctx, width: w, height: h, dpr } = size;
    const sea = model.mode !== "pad";
    const deck = h * .83, cx = w * .5;
    const scaleX = Math.min(w / 115, 5.3);
    const isReplay = canvas.id === "rr-replay-flight";
    const scaleY = (deck - (isReplay ? 64 : 103)) / 112;
    const rocketX = clamp(cx + p.x * scaleX, 26, w - 26);
    const rocketY = deck - p.h * scaleY;
    ctx.drawImage(backdrop(w, h, dpr, sea), 0, 0, w, h);
    ctx.setLineDash([4, 7]);
    line(ctx, "#a4d9d5", 1, [cx, isReplay ? 12 : 49], [cx, deck]);
    ctx.setLineDash([]);
    const half = modes[model.mode].tolerance * scaleX;
    if (sea) {
      poly(ctx, "#172c3d", [[cx - half - 24, deck + 3], [cx + half + 24, deck + 3], [cx + half + 13, deck + 24], [cx - half - 14, deck + 24]]);
      poly(ctx, "#729aaa", [[cx - half - 24, deck + 3], [cx + half + 24, deck + 3], [cx + half + 20, deck + 9], [cx - half - 20, deck + 9]]);
    } else {
      poly(ctx, "#182c3e", [[cx - half - 26, deck + 10], [cx - half - 10, deck], [cx + half + 10, deck], [cx + half + 26, deck + 10]]);
      line(ctx, "#587d89", 2, [cx - half - 22, deck + 11], [cx + half + 22, deck + 11]);
    }
    line(ctx, "#b9d5ca", 2, [cx - half, deck], [cx + half, deck]);
    for (const side of [-1, 1]) {
      const x = cx + side * half;
      glow(ctx, x, deck, 16, 11, "rgba(104,248,198,.72)");
      oval(ctx, "#c8ffdb", x, deck, 2.8, 2.5);
    }
    if (model.timing) {
      const mark = deck - modes[model.mode][model.timing] * scaleY;
      ctx.setLineDash([3, 5]);
      line(ctx, "#ffca99", 1.3, [cx + 23, mark], [w - 16, mark]);
      ctx.setLineDash([]);
    }
    if (p.force && p.h < 20 && p.h > .1) glow(ctx, rocketX, deck + 3, 46 - p.h, 12, "rgba(255,166,93,.5)");
    if (model.outcome === "landed" && (!isReplay || p === model.samples.at(-1))) {
      glow(ctx, rocketX, deck + 3, 62, 20, "rgba(104,248,198,.55)");
    }
    drawRocket(ctx, rocketX, rocketY, p, isReplay ? .8 : w < 460 ? .9 : 1.1);
  }

  const traces = [
    { id: "alt", value: p => p.h, low: 0, high: 120, unit: ["m", " 米"], color: "#84e4cc", light: "#1c6a5b" },
    { id: "speed", value: p => -p.vy, low: -5, high: 45, unit: ["m/s", " 米/秒"], color: "#ffb985", light: "#9d4018" },
    { id: "force", value: p => p.force, low: 0, high: 24, unit: ["kN", " 千牛"], color: "#8ebfff", light: "#275b9b" }
  ];

  function drawCharts(point) {
    const data = model.samples;
    const lastT = Math.max(data.at(-1).t, model.previous?.at(-1).t ?? 0);
    const ignition = data.find(p => p.force > 0);
    const isDark = getComputedStyle($("rr-replay")).colorScheme === "dark";
    for (const { id, value, low: baseLow, high: baseHigh, unit: verticalUnit, color, light } of traces) {
      const readings = [...data, ...(model.previous || [])].map(value);
      const low = Math.min(baseLow, Math.floor(Math.min(...readings)));
      const high = Math.max(baseHigh, Math.ceil(Math.max(...readings)));
      const zeroLabel = unit(0, "s", " 秒");
      const endLabel = unit(lastT.toFixed(1), "s", " 秒");
      const verticalRange = unit(high, ...verticalUnit);
      put("rr-axis-" + id, Lab.lang === "zh" ? `纵轴：${low} 至 ${verticalRange}。横轴：${zeroLabel} 至 ${endLabel}。` :
        `Vertical range ${low} to ${verticalRange}. Time ${zeroLabel} to ${endLabel}.`);
      const size = canvasSize($("rr-chart-" + id));
      if (!size) continue;
      const { ctx, width: w, height: h } = size;
      const styles = getComputedStyle(document.documentElement);
      const ink = styles.getPropertyValue("--ink-2").trim();
      const rule = styles.getPropertyValue("--line").trim();
      const curve = isDark ? color : light;
      const left = 32, right = w - 6, top = 12, bottom = h - 18;
      const toX = t => left + t / lastT * (right - left);
      const toY = v => bottom - (v - low) / (high - low) * (bottom - top);
      ctx.clearRect(0, 0, w, h);
      ctx.font = "14px system-ui";
      ctx.fillStyle = ink;
      for (const val of [low, high]) {
        const y = toY(val);
        line(ctx, rule, 1, [left, y], [right, y]);
        ctx.fillText(val, 0, y + 4);
      }
      ctx.fillText(zeroLabel, left, h - 2);
      ctx.fillText(endLabel, right - ctx.measureText(endLabel).width, h - 2);
      const plot = (points, dashed) => {
        ctx.setLineDash(dashed ? [4, 4] : []);
        line(ctx, dashed ? ink : curve, dashed ? 1.4 : 2, ...points.map(p => [toX(p.t), toY(value(p))]));
      };
      if (model.previous) plot(model.previous, true);
      plot(data, false);
      if (ignition) {
        const x = toX(ignition.t), y = toY(value(ignition));
        poly(ctx, curve, [[x, y - 6], [x + 6, y], [x, y + 6], [x - 6, y]]);
      }
      const x = toX(point.t), y = toY(value(point));
      ctx.setLineDash([2, 4]);
      line(ctx, ink, 1, [x, top], [x, bottom]);
      ctx.setLineDash([]);
      oval(ctx, curve, x, y, 3.6, 3.6);
    }
  }

  const links = {
    falcon: "https://www.spacex.com/mission/",
    falconLand: "https://science.nasa.gov/image-article/apod-2015-december-28-falcon-9-first-stage-landing/",
    newShepard: "https://ntrs.nasa.gov/api/citations/20170000838/downloads/20170000838.pdf#page=6",
    starship: "https://www.spacex.com/launches/starship-flight-5",
    nasa: "https://www.nasa.gov/space-shuttle-recordation/srb/",
    hop: "https://www.news.cn/20240911/88c2646ff66c4b759cadc05c5c4367ba/c.html",
    attempt: "https://english.news.cn/20251203/81fb366b5e064a6b9217037188ebf5d5/c.html",
    attemptZh: "https://www.news.cn/20251203/fe748a0f8232418b85905ce9cbe1b3e2/c.html",
    net: "https://english.news.cn/20260710/b4a934ab25284ea799ea3548b392c735/c.html",
    netZh: "https://www.news.cn/politics/20260710/1a2fac984d9a468aa9a71cdcce236eba/c.html",
    zhuque: "https://english.news.cn/20260819/328279e310354f758346271b2e83103c/c.html",
    zhuqueZh: "https://www.news.cn/politics/20260819/1a901f63eb2c43fd9793eaf6849bce47/c.html",
    zhuqueFilm: "https://www.youtube.com/watch?v=4rNYXzpi9sY",
    zhuqueFilmZh: "https://tv.cctv.com/2026/08/19/VIDEJUS6AuuaQOWYLmj1OQNL260819.shtml"
  };
  const commons = "https://commons.wikimedia.org/wiki/File:";
  const cc0 = ["https://creativecommons.org/publicdomain/zero/1.0/", bi("CC0 1.0", "CC0 1.0 公共领域贡献")];
  const methods = [
    {
      name: bi("Touch down on land", "在陆地上着陆"),
      spot: bi("What holds the booster upright?", "什么让助推器稳稳站着？"),
      options: [bi("Landing legs", "着陆腿"), bi("Tower arms", "塔架机械臂")],
      answer: 0,
      clue: bi("The long struts at the base are its landing legs.", "底部伸出的长支架就是着陆腿。"),
      body: bi("Falcon 9’s first stage returned to Cape Canaveral in December 2015.", "2015 年 12 月，猎鹰 9 号一级返回卡纳维拉尔角着陆。"),
      trade: bi("A land pad holds still. Turning back toward the coast can use extra propellant.", "陆地平台稳稳不动。掉头飞回海岸，可能要多耗推进剂。"),
      photo: "pad.jpg", width: 1512, height: 2016,
      caption: bi("Falcon 9 after touchdown.", "着陆后的猎鹰 9 号一级。"),
      alt: bi("A tall Falcon 9 stands on angled struts under floodlights.", "高高的猎鹰 9 号一级立在灯光下，底部伸出斜斜的支架。"),
      credit: bi("SpaceX Photos / Wikimedia Commons.", "图片：SpaceX Photos／维基共享资源。"),
      file: "Falcon_9_Flight_20_OG2_first_stage_post-landing_(23273082823).jpg", license: cc0,
      source: links.falconLand, sourceName: bi("NASA’s land landing record", "NASA 陆地着陆记录"),
      video: "ANv5UfZsvZQ", videoLabel: bi("▶ Watch the land return · SpaceX", "▶ 看陆地着陆 · SpaceX")
    },
    {
      name: bi("Aim for a ship", "瞄准海上平台"),
      spot: bi("Where is this booster about to touch down?", "这枚助推器接下来会落到哪里？"),
      options: [bi("On a pier", "码头上"), bi("On a floating deck", "海上的甲板上")],
      answer: 1,
      clue: bi("The wide deck is a floating landing pad.", "宽宽的甲板就是漂浮在海上的着陆台。"),
      body: bi("Falcon 9 first landed on a drone ship in April 2016.", "2016 年 4 月，猎鹰 9 号首次降落在无人回收平台上。"),
      trade: bi("A ship can wait farther along the flight path. Waves can move the deck.", "回收船可以在航线前方等待。海浪会让甲板晃动。"),
      photo: "ship.jpg", width: 2000, height: 3000,
      caption: bi("The CRS-8 first stage over the drone ship.", "CRS-8 任务的火箭一级正在落向无人回收平台。"),
      alt: bi("Waves surround a flat deck. The booster is above its yellow landing circle.", "海浪围着平坦的甲板。助推器正在甲板上的黄色圆圈上方。"),
      credit: bi("SpaceX Photos / Wikimedia Commons.", "图片：SpaceX Photos／维基共享资源。"),
      file: "CRS-8_first_stage_landing_(26326603741).jpg", license: cc0,
      source: links.falcon, sourceName: bi("SpaceX’s CRS-8 landing record", "SpaceX CRS-8 着陆记录"),
      video: "sYmQQn_ZSys", videoLabel: bi("▶ Watch the deck landing · SpaceX", "▶ 看海上平台着陆 · SpaceX")
    },
    {
      name: bi("Catch it with a tower", "用塔架接住助推器"),
      spot: bi("What reaches out to catch the booster?", "什么东西伸出来接住助推器？"),
      options: [bi("Tower arms", "塔架机械臂"), bi("A net", "一张网")],
      answer: 0,
      clue: bi("Two arms wait below the rocket. They catch the booster near its top.", "两只机械臂在火箭下方等待，接住时会托住助推器靠近顶部的位置。"),
      body: bi("On October 13, 2024, a tower caught the Starship system’s Super Heavy booster.", "2024 年 10 月 13 日，塔架接住了星舰系统的「超重型」助推器。"),
      trade: bi("The tower supports the booster. The rocket must line up with the arms.", "塔架托住助推器。火箭必须对准机械臂。"),
      photo: "tower.jpg", width: 2648, height: 3684,
      caption: bi("Super Heavy on final approach.", "「超重型」助推器正在靠近回收塔架。"),
      alt: bi("A rocket descends beside a tower. Two metal beams reach toward its path.", "火箭在塔架旁下降。两根金属长臂伸向火箭的飞行路线。"),
      credit: bi("Steve Jurvetson / Wikimedia Commons.", "图片：史蒂夫·尤尔韦森／维基共享资源。"),
      file: "Starship_Booster_Return_on_Final_Approach_(54063904149).jpg",
      license: ["https://creativecommons.org/licenses/by/2.0/", bi("CC BY 2.0", "CC BY 2.0 署名许可")],
      source: links.starship, sourceName: bi("SpaceX flight test 5", "SpaceX 第五次试飞"),
      video: "hI9HQfCAw64", videoLabel: bi("▶ Watch the tower catch · SpaceX", "▶ 看塔架捕获 · SpaceX")
    },
    {
      name: bi("Parachute into the sea", "撑开降落伞，落入海中"),
      spot: bi("What slows this booster as it falls toward the sea?", "什么让这枚助推器在落海前减速？"),
      options: [bi("A rocket engine", "火箭发动机"), bi("Parachutes", "降落伞")],
      answer: 1,
      clue: bi("Three large parachutes share the load.", "三顶大降落伞一起托住助推器。"),
      body: bi("NASA’s Space Shuttle boosters descended on parachutes. Ships towed them back for refurbishment.", "NASA 的航天飞机助推器靠降落伞减速入海。回收船把它们拖回陆地检修。"),
      trade: bi("Parachutes use drag to slow the fall. Seawater adds cleanup and inspection.", "降落伞靠空气阻力减速。泡过海水的部件需要清洗和检查。"),
      photo: "splashdown.jpg", width: 1220, height: 752,
      caption: bi("A Shuttle booster splashes down.", "航天飞机助推器落入海中。"),
      alt: bi("Three white canopies hold a booster above a plume of seawater.", "三顶白色伞面撑开，助推器下方溅起白色水花。"),
      credit: bi("NASA / Wikimedia Commons.", "图片：NASA／维基共享资源。"),
      file: "Srb_splashdown.jpg", license: [commons + "Srb_splashdown.jpg#Licensing", bi("Public domain", "公共领域")],
      source: links.nasa, sourceName: bi("NASA’s booster recovery record", "NASA 助推器回收记录")
    }
  ];
  let selectedMethod = 0;
  let photoGuess = "";

  function photoClue(item, guess, lang) {
    const intro = +guess === item.answer ? text.photoYes : text.photoNo;
    return intro[lang] + (lang === "zh" ? "" : " ") + item.clue[lang];
  }

  function renderMethod() {
    const item = methods[selectedMethod];
    all("[data-method]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.method === selectedMethod)));
    const img = $("rr-method-image");
    const path = "reusable-rockets/" + item.photo;
    if (img.getAttribute("src") !== path) {
      img.width = item.width;
      img.height = item.height;
      img.src = path;
    }
    img.alt = L(item.alt);
    put("rr-photo-caption", item.caption);
    const addLink = (id, href, label) => {
      $(id).href = href;
      put(id, label);
    };
    addLink("rr-credit", commons + item.file, item.credit);
    addLink("rr-license", ...item.license);
    put("rr-method-name", item.name);
    put("rr-method-spot", item.spot);
    item.options.forEach((option, index) => put("rr-photo-option-" + index, option));
    renderGuess("photo", photoGuess);
    $("rr-method-reveal").hidden = photoGuess === "";
    put("rr-method-clue", photoGuess === "" ? "" : photoClue(item, photoGuess, Lab.lang));
    put("rr-method-body", item.body);
    put("rr-method-trade", item.trade);
    addLink("rr-method-source", item.source, item.sourceName);
    $("rr-film").hidden = !item.video;
    if (item.video) addLink("rr-film", "https://www.youtube.com/watch?v=" + item.video, item.videoLabel);
  }

  const events = [
    [2015, "test", bi("United States · New Shepard lands in Texas", "美国 · 新谢泼德火箭在得州着陆"),
      bi("On November 23, New Shepard reached space. Its booster landed back at the launch site.", "11 月 23 日，新谢泼德飞到太空。助推器随后返回发射场着陆。"), links.newShepard],
    [2015, "recovered", bi("United States · Falcon 9 returns to land", "美国 · 猎鹰 9 号陆地回收"),
      bi("Falcon 9 sent satellites into orbit. Its first stage landed back near the launch site.", "猎鹰 9 号把卫星送入轨道。它的第一级返回发射场附近着陆。"), links.falconLand],
    [2016, "reflown", bi("United States · New Shepard flies twice", "美国 · 新谢泼德火箭复飞"),
      bi("On January 22, the same booster flew to space and landed again.", "1 月 22 日，同一枚助推器再次飞到太空并成功着陆。"), links.newShepard],
    [2016, "recovered", bi("United States · Falcon 9 lands at sea", "美国 · 猎鹰 9 号海上着陆"),
      bi("The booster touched down on a drone ship in the Atlantic.", "助推器在大西洋上的无人回收平台着陆。"), links.falcon],
    [2017, "reflown", bi("United States · A landed Falcon 9 flies again", "美国 · 回收的猎鹰 9 号助推器复飞"),
      bi("On March 30, the same booster launched the SES-10 satellite and landed again.", "3 月 30 日，同一枚助推器参与发射 SES-10 卫星，并再次着陆。"), links.falcon],
    [2024, "test", bi("China · Zhuque-3 test vehicle returns", "中国 · 朱雀三号试验箭返回"),
      bi("On September 11, a test rocket flew about 10 km high, then landed vertically. That’s around a jetliner’s cruising altitude.", "9 月 11 日，试验箭飞到约 10 公里高处，随后垂直着陆。这个高度和客机巡航时差不多。"), links.hop],
    [2024, "recovered", bi("United States · Super Heavy caught by a tower", "美国 · 塔架接住「超重型」助推器"),
      bi("On October 13, a tower caught the booster during Starship’s fifth test.", "10 月 13 日，星舰第五次试飞中，塔架接住了返回的助推器。"), links.starship],
    [2025, "attempt", bi("China · Zhuque-3 reaches orbit", "中国 · 朱雀三号飞向轨道"),
      bi("On December 3, the upper stage reached orbit. The first stage missed its soft landing.", "12 月 3 日，二子级进入轨道。一子级未能软着陆。"), links.attempt, links.attemptZh],
    [2026, "recovered", bi("China · Long March-10B caught at sea", "中国 · 长征十号乙海上捕获"),
      bi("On July 10, a sea platform caught the returning first stage in a net.", "7 月 10 日，海上平台用网接住了返回的一子级。"), links.net, links.netZh],
    [2026, "recovered", bi("China · Zhuque-3 lands in Gansu", "中国 · 朱雀三号在甘肃着陆"),
      bi("On August 19, the Y2 booster landed on legs. Its upper stage put a satellite in orbit.", "8 月 19 日，朱雀三号遥二一子级靠着陆腿平稳落地，二子级把卫星送入轨道。"), links.zhuque, links.zhuqueZh, links.zhuqueFilm]
  ];
  const eventSource = bi("Mission record", "任务报道");
  const zhuqueFilm = bi("▶ Watch Zhuque-3 return · CCTV (Chinese)", "▶ 看朱雀三号返回 · 央视《焦点访谈》");
  const eventTypes = {
    test: bi("Test landing", "试验着陆"), recovered: bi("Recovered", "回收成功"),
    reflown: bi("Flew again", "成功复飞"), attempt: bi("Recovery attempt", "尝试回收")
  };
  let selectedYear = 2024;
  let exploredTimeline = false;

  function renderTimeline() {
    all("[data-year]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.year === selectedYear)));
    put("rr-timeline-answer", !exploredTimeline ? "" : selectedYear === 2017 ? text.timelineYes : text.timelineClue);
    const cards = events.filter(([year]) => year === selectedYear).map(([, type, title, description, url, zhUrl, video]) => {
      const article = document.createElement("article");
      article.className = "rr-event";
      const heading = document.createElement("h3");
      heading.textContent = L(title);
      const badge = document.createElement("p");
      badge.className = "rr-event-type";
      badge.textContent = L(eventTypes[type]);
      const p = document.createElement("p");
      p.textContent = L(description);
      const a = document.createElement("a");
      a.href = Lab.lang === "zh" && zhUrl ? zhUrl : url;
      a.textContent = L(eventSource);
      article.append(badge, heading, p, a);
      if (video) {
        const watch = document.createElement("a");
        watch.className = "btn ghost";
        watch.href = Lab.lang === "zh" ? links.zhuqueFilmZh : video;
        watch.target = "_blank";
        watch.rel = "noopener noreferrer";
        watch.textContent = L(zhuqueFilm);
        article.append(watch);
      }
      return article;
    });
    $("rr-events").replaceChildren(...cards);
  }

  let costGuess = "";
  let costTested = false;
  const buildPrice = 120;
  const averageCost = (rides, service) => (buildPrice + (rides - 1) * service) / rides;
  const money = (n, lang = Lab.lang) => {
    const number = Number.isInteger(n) ? String(n) : n.toFixed(2);
    return lang === "zh" ? `${number} 美元` : `$${number}`;
  };

  function renderCost() {
    const rides = setting("rr-uses"), service = setting("rr-service");
    const reuse = averageCost(rides, service);
    renderGuess("cost", costGuess);
    $("rr-cost-test").disabled = !costGuess;
    $("rr-cost-test").hidden = costTested;
    $("rr-cost-guess").hidden = costTested;
    for (const id of ["reset", "controls", "bars", "note"]) $("rr-cost-" + id).hidden = !costTested;
    put("rr-cost-answer", text[costTested ? (costGuess === "30" ? "costYes" : "costNo") : costGuess ? "costPicked" : "costReady"]);
    $("rr-cost-result").hidden = !costTested;
    document.querySelector(".rr-track").style.setProperty("--trip", (rides - 1) / 7);
    put("rr-uses-value", unit(rides, rides === 1 ? "ride" : "rides", " 次"));
    put("rr-service-value", money(service));
    put("rr-new", money(buildPrice));
    put("rr-reuse", money(reuse));
    $("rr-uses").setAttribute("aria-valuetext", $("rr-uses-value").textContent);
    $("rr-service").setAttribute("aria-valuetext", $("rr-service-value").textContent);
    const scale = 160;
    $("rr-new-bar").style.width = (buildPrice / scale * 100) + "%";
    $("rr-reuse-bar").style.width = (reuse / scale * 100) + "%";
    put("rr-cost-result", text[rides === 1 ? "oneRide" : reuse === buildPrice ? "sameCost" : reuse < buildPrice ? "cheaper" : "dearer"]);
  }

  const question = (q, options, answer, explain) => ({
    q: bi(...q), options: options.map(pair => bi(...pair)), answer, explain: bi(...explain)
  });
  const quiz = [
    question(["The engine is off. What pulls the falling booster down?", "发动机已关闭。什么力把助推器往下拉？"],
      [["Gravity", "重力"], ["Engine thrust", "发动机推力"], ["Air resistance", "空气阻力"]], 0,
      ["Earth’s gravity pulls the booster down. Air resistance pushes against its motion.", "地球的重力把助推器往下拉。空气阻力与运动方向相反。"]),
    question(["A falling booster slows down. Which way is its net force?", "助推器还在下落，但速度变慢了。它受到的合力指向哪里？"],
      [["Upward", "向上"], ["Downward", "向下"], ["Sideways", "向侧面"]], 0,
      ["Its motion is downward. The upward net force makes that downward motion slower.", "助推器仍在向下运动。向上的合力使它下落得越来越慢。"]),
    question(["Why can firing the engine too late cause a hard landing?", "为什么太晚点火容易导致硬着陆？"],
      [["Thrust becomes gravity.", "推力变成了重力。"], ["There is too little distance left for braking.", "剩下的距离太短，来不及减速。"], ["The pad moves upward.", "着陆台向上移动了。"]], 1,
      ["Thrust takes time and distance to slow a moving booster.", "推力需要一段时间和距离，才能让下落的助推器慢下来。"]),
    question(["What do grid fins need to steer the booster?", "栅格舵靠什么给助推器转向？"],
      [["Moving air", "流动的空气"], ["A radio signal only", "只靠无线电信号"], ["A tower arm", "塔架的机械臂"]], 0,
      ["Air flowing around the fins pushes on them. Tilting the engine changes thrust direction.", "气流经过栅格舵时会产生力。摆动喷管则能改变推力方向。"]),
    question(["Two falling boosters get the same upward net force. Which slows faster?", "两枚下落中的助推器受到相同的向上合力。哪枚减速更快？"],
      [["The heavier one", "质量较大的那枚"], ["Both change equally.", "两枚变化一样快。"], ["The lighter one", "质量较小的那枚"]], 2,
      ["The same upward net force slows the lighter booster faster.", "受到同样的向上合力时，质量较小的助推器减速更快。"]),
    question(["What slowed the Shuttle boosters before they splashed down?", "航天飞机助推器入海前，靠什么减速？"],
      [["Parachutes", "降落伞"], ["Tower arms", "塔架的机械臂"], ["Ship anchors", "船锚"]], 0,
      ["The open parachutes increased air resistance. Ships then collected the boosters.", "降落伞张开后，空气阻力变大。随后回收船将助推器运回陆地。"]),
    question(["Why put a drone ship farther along the flight path?", "为什么把无人回收平台放在航线前方？"],
      [["Waves help the engine push harder.", "海浪会让发动机推得更用力。"], ["The booster may save propellant by landing farther along its path.", "助推器在航线前方着陆，可能省下推进剂。"], ["The booster can use its parachute as a sail.", "助推器能把降落伞当作船帆。"]], 1,
      ["Landing farther downrange can avoid a long trip back to the launch area.", "在航线前方着陆，可以省去一大段返回发射区的路程。"]),
    question(["What may make reuse save money?", "什么情况有利于通过重复使用节省费用？"],
      [["Recovery takes place at sea.", "在海上回收。"], ["Every flight needs expensive repairs.", "每次飞完都要花很多钱维修。"], ["Several flights share the cost of building one booster.", "多次飞行分摊同一枚助推器的制造费用。"]], 2,
      ["Sharing build costs can save money when recovery and servicing costs stay low enough.", "当回收和检修费足够低时，分摊制造成本就能省钱。"])
  ];

  function speechRows(entries) {
    return entries.flatMap(entry => ["en", "zh"].map(lang => [entry[lang], lang]));
  }

  function registerReading() {
    const staticTexts = all(".rr-skip, .rr-hero [data-zh], .rr-hero [data-zh-html], .rr-main [data-zh]").map(el => {
      const zh = el.dataset.zh || el.dataset.zhHtml.replace(/<[^>]+>/g, "");
      return bi(el.textContent.trim(), zh);
    });
    const photoCaptions = methods.map(({ caption, credit, license: [, license] }) => bi(
      `${caption.en} ${credit.en} ${license.en}`, `${caption.zh} ${credit.zh} ${license.zh}`
    ));
    const panelTexts = [
      ...Object.values(text), eventSource, zhuqueFilm, ...Object.values(eventTypes),
      ...photoCaptions,
      ...events.flatMap(([, , title, description]) => [title, description]),
      ...methods.flatMap(item => [
        item.name, item.spot, item.clue, item.body, item.trade, item.caption, item.alt, item.credit,
        item.license[1], item.sourceName, item.videoLabel, ...item.options,
        ...item.options.map((_, k) => bi(photoClue(item, k, "en"), photoClue(item, k, "zh")))
      ].filter(Boolean))
    ];
    const years = [...new Set(events.map(([year]) => year))].map(year => bi(String(year), year + " 年"));
    const heights = [...new Set(Object.values(modes).flatMap(({ early, middle, late }) => [early, middle, late]))]
      .map(height => bi(height + " m", height + " 米"));
    const timingLabels = ["early", "middle", "late"].flatMap(key => {
      const label = document.querySelector(`[data-timing="${key}"] [data-zh]`);
      return Object.values(modes).map(mode => bi(
        `${label.textContent} ${mode[key]} m`, `${label.dataset.zh} ${mode[key]} 米`
      ));
    });
    const values = [];
    for (let rides = 1; rides <= 8; rides++) {
      values.push(bi(`${rides} ${rides === 1 ? "ride" : "rides"}`, `${rides} 次`));
      for (let repair = 0; repair <= 160; repair += 5) {
        const cost = averageCost(rides, repair);
        values.push(bi(money(cost, "en"), money(cost, "zh")));
        if (rides === 1) values.push(bi(money(repair, "en"), money(repair, "zh")));
      }
    }
    for (let throttle = 45; throttle <= 100; throttle++) values.push(bi(`${throttle}%`, `${throttle}%`));
    for (const [limit, en, zh] of [[3, "notch", " 档"], [10, "°", "°"]]) {
      for (let n = 1; n <= limit; n++) {
        for (const direction of [text.left, text.right]) {
          const amount = en === "°" ? `${n}°` : `${n} ${en}${n === 1 ? "" : "es"}`;
          values.push(bi(`${amount} ${direction.en}`, `${direction.zh}${n}${zh}`));
        }
      }
    }
    const quizCount = quiz.length;
    const fill = (entry, n, token) => bi(entry.en.replace(token, n).replace("{t}", quizCount), entry.zh.replace(token, n).replace("{t}", quizCount));
    const progressText = [Lab.UI.nextQ, Lab.UI.again];
    for (let n = 0; n <= quizCount; n++) {
      if (n) progressText.push(fill(Lab.UI.q, n, "{n}"));
      progressText.push(fill(Lab.UI.done, n, "{s}"));
    }
    const staticRows = [...new Map(speechRows([...staticTexts, ...panelTexts, ...years, ...heights, ...timingLabels, ...values, ...progressText])
      .map(row => [row.join("\n"), row])).values()];
    const visibleControls = ".rr-main :is(legend,summary,label,output,.rr-axis,a,button,option), #rr-quiz :is(.feedback,.qtext [data-noread])";
    Lab.readAll(() => [
      ...staticRows,
      ...Lab.blockTexts(document.querySelector(".rr-hero")),
      ...Lab.blockTexts(document.querySelector(".rr-main")),
      ...all(visibleControls).filter(node => node.getClientRects().length).map(node => {
        const copy = node.cloneNode(true);
        copy.querySelectorAll("rt,rp,.py").forEach(el => el.remove());
        const content = copy.innerText || [...copy.childNodes].map(child => child.textContent.trim()).join(" ");
        return [content.replace(/\s+/g, " ").trim(), Lab.lang];
      })
    ]);
    if (Lab.collectAll) Lab.registerPool(speechRows(quiz.flatMap(q => [q.q, ...q.options, q.explain,
      bi(`${text.quizNo.en} ${q.options[q.answer].en}`, `${text.quizNo.zh} ${q.options[q.answer].zh}`)
    ])));
  }

  registerReading();
  Lab.quiz($("rr-quiz"), quiz, { count: quiz.length, pool: quiz });
  const quizHost = $("rr-quiz");
  const quizFeedback = quizHost.querySelector(".feedback");
  quizFeedback.setAttribute("role", "status");
  quizHost.querySelector(".qtext").tabIndex = -1;
  quizHost.querySelector(".explain").id = "rr-quiz-explanation";
  quizHost.querySelector(".qnext").setAttribute("aria-describedby", "rr-quiz-explanation");
  function renderQuizFeedback() {
    if (!quizFeedback.textContent) return;
    const missed = quizHost.querySelector(".opt.wrong");
    const correct = quizHost.querySelector(".opt.right");
    quizFeedback.textContent = missed && correct ? `${L(text.quizNo)} ${correct.textContent}` : L(text.quizYes);
  }
  quizHost.addEventListener("click", event => {
    if (event.target.closest(".opt")) {
      renderQuizFeedback();
      quizHost.querySelector(".qnext").focus();
    }
    if (event.target.closest(".qnext")) quizHost.querySelector(".qtext").focus();
  });
  for (const year of new Set(events.map(([year]) => year))) {
    const button = document.createElement("button");
    button.className = "rr-pick";
    button.type = "button";
    button.dataset.year = year;
    button.addEventListener("click", () => { selectedYear = year; exploredTimeline = true; renderTimeline(); });
    $("rr-years").append(button);
  }
  all("[data-timing]").forEach(button => button.addEventListener("click", () => selectTiming(button.dataset.timing)));
  all("[data-method]").forEach(button => button.addEventListener("click", () => {
    if (selectedMethod === +button.dataset.method) return;
    selectedMethod = +button.dataset.method;
    photoGuess = "";
    $("rr-method-reveal").open = false;
    renderMethod();
  }));
  all("[data-photo-guess]").forEach(button => button.addEventListener("click", () => {
    photoGuess = button.dataset.photoGuess;
    renderMethod();
  }));
  $("rr-run").addEventListener("click", run);
  $("rr-steer-run").addEventListener("click", run);
  $("rr-reset").addEventListener("click", () => {
    model.mode = $("rr-mode").value = "pad";
    resetSettings();
    lastFlights.clear();
    $("rr-more").open = false;
    $("rr-sea").open = false;
    $("rr-engine-steering").open = false;
    prepareFlight();
  });
  $("rr-replay-link").addEventListener("click", event => {
    event.preventDefault();
    $("rr-replay").scrollIntoView();
    $("rr-replay-title").focus({ preventScroll: true });
  });
  $("rr-back").addEventListener("click", event => {
    event.preventDefault();
    $("rr-landing-title").scrollIntoView();
    $("rr-run").focus({ preventScroll: true });
  });
  $("rr-mode").addEventListener("change", () => {
    model.mode = $("rr-mode").value;
    resetSettings();
    $("rr-engine-steering").open = false;
    prepareFlight("middle");
  });
  for (const key of ["throttle", "gimbal", "fins"]) {
    $("rr-" + key).addEventListener("input", () => {
      renderControls();
      if (model.phase === "ready" || model.phase === "paused") {
        current.gimbal = setting("rr-gimbal");
        current.fins = setting("rr-fins");
        drawFlight();
      }
    });
  }
  all("[data-replay-guess]").forEach(button => button.addEventListener("click", () => {
    model.replayGuess = button.dataset.replayGuess;
    renderGuess("replay", model.replayGuess);
    $("rr-replay-data").hidden = false;
    $("rr-deeper").hidden = false;
    put("rr-replay-answer", text[model.replayGuess === "rate" ? "replayYes" : "replayNo"]);
    renderReplay();
  }));
  $("rr-scrub").addEventListener("input", renderReplay);
  $("rr-instruments").addEventListener("toggle", () => { if (model.phase === "finished" && model.replayGuess) renderReplay(); });
  all("[data-cost-guess]").forEach(button => button.addEventListener("click", () => {
    costGuess = button.dataset.costGuess;
    renderCost();
  }));
  $("rr-cost-test").addEventListener("click", () => {
    costTested = true;
    $("rr-uses").value = 4;
    renderCost();
    $("rr-uses").focus({ preventScroll: true });
  });
  $("rr-cost-reset").addEventListener("click", () => {
    costGuess = "";
    costTested = false;
    $("rr-uses").value = 1;
    $("rr-service").value = 0;
    $("rr-service-card").open = false;
    renderCost();
    document.querySelector("[data-cost-guess]").focus();
  });
  $("rr-uses").addEventListener("input", renderCost);
  $("rr-service").addEventListener("input", renderCost);
  reducedMotion.addEventListener("change", () => {
    if (model.phase === "running") {
      cancelAnimationFrame(frame);
      model.phase = "paused";
    }
    renderStatus();
  });
  const resize = new ResizeObserver(() => {
    drawFlight();
    if (model.phase !== "finished") return;
    if (model.replayGuess) renderReplay();
    else drawFlight(model.samples.find(p => p.force > 0) || current, $("rr-replay-flight"));
  });
  for (const id of ["flight", "replay-flight", "chart-alt", "chart-speed", "chart-force"]) resize.observe($("rr-" + id));
  const theme = new MutationObserver(() => {
    if (model.phase === "finished" && model.replayGuess) renderReplay();
  });
  theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  prepareFlight();
  Lab.ready(() => {
    if (Lab.topic) return;
    const topic = Lab.subject?.all?.find(item => item.id === document.body.dataset.topic);
    const crumb = document.querySelector(".lab-nav .crumb");
    if (!topic || !crumb) return;
    const segment = document.createElement("span");
    const name = document.createElement("span");
    segment.className = "t";
    name.textContent = topic.en;
    name.dataset.zh = topic.zh;
    segment.append(" / ", name);
    crumb.append(segment);
  });
  Lab.onLang(() => {
    document.title = Lab.lang === "zh" ? "可回收火箭：让火箭竖着落回来 | 天才课堂" : "Reusable Rockets: Landing a Rocket Upright | Genius Classroom";
    document.querySelector('meta[name="description"]').content = Lab.lang === "zh" ?
      "模拟火箭着陆，回看飞行曲线，探索真实的火箭回收。" : "Land a booster, replay your flight, and compare real rocket recoveries.";
    const footer = document.querySelector(".lab-footer p");
    if (footer) footer.textContent = L(text.footer);
    for (const [selector, label] of [[".lab-theme", Lab.UI.theme], [".lab-voice", text.voice]]) {
      const button = document.querySelector(selector);
      if (!button) continue;
      button.title = L(label);
      button.setAttribute("aria-label", button.title);
    }
    all("[data-href-zh]").forEach(a => {
      a.dataset.hrefEn ??= a.getAttribute("href");
      a.href = Lab.lang === "zh" ? a.dataset.hrefZh : a.dataset.hrefEn;
    });
    all("[data-label-zh]").forEach(el => {
      el.dataset.labelEn ??= el.getAttribute("aria-label");
      el.setAttribute("aria-label", Lab.lang === "zh" ? el.dataset.labelZh : el.dataset.labelEn);
    });
    all("[data-year]").forEach(b => { b.textContent = b.dataset.year + (Lab.lang === "zh" ? " 年" : ""); });
    renderControls();
    renderStatus();
    renderMethod();
    renderTimeline();
    renderCost();
    renderQuizFeedback();
    if (model.phase === "finished" && model.replayGuess) {
      put("rr-replay-answer", text[model.replayGuess === "rate" ? "replayYes" : "replayNo"]);
      renderReplay();
    }
    renderTelemetry(current);
  });
})();
