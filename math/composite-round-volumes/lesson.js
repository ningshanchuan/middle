(() => {
  "use strict";

  const { $, $$ } = Lab;
  const words = (en, zh) => ({ en, zh });
  const tr = Lab.L;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const startingSize = { r: 20, h: 30, k: 24, gap: 0 };
  const size = { ...startingSize };
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const tank = { fill: motion.matches ? .68 : .02, playing: false, started: false, flat: false, part: null };
  const pour = { amount: 0, started: false, transfer: null };
  const fillText = {
    play: words("Play filling", "开始注水"),
    pause: words("Pause filling", "暂停注水"),
    replay: words("Replay filling", "重新注水"),
    fill: words("Fill tank", "注满水"),
    empty: words("Empty tank", "清空储水罐")
  };
  const speechTemplates = {
    cylinder: words("Cylinder body", "圆柱罐身"),
    cone: words("Cone bottom", "圆锥罐底")
  };
  const pourText = {
    start: words("Pour one load", "倒入一整杯"),
    finish: words("Finish this pour", "倒完这一杯"),
    pouring: words("Pouring…", "正在倒水…"),
    full: words("Cylinder full", "圆柱已装满"),
    empty: words("Cylinder empty.", "圆柱已清空。"),
    first: words("Cylinder one third full.", "圆柱已装到三分之一。"),
    second: words("Cylinder two thirds full.", "圆柱已装到三分之二。")
  };
  const vessels = [words("Cone", "圆锥"), words("Cylinder", "圆柱")];
  const pourMarks = ["⅓", "⅔", "1"];
  const pourSteps = [pourText.empty, pourText.first, pourText.second, pourText.full];
  const speechUnavailable = words("Live read-aloud needs a browser with a speech voice.", "朗读当前容量需要浏览器支持语音合成。");
  const color = { ice: "#abeaf0", brass: "#ffd18d", ink: "#e3f4fc", dimension: "#9bb9ca" };

  let frame = 0;
  let previousTick = 0;
  let tankCanvas, pourCanvas;
  const formatter = {
    whole: new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }),
    decimal: new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    pour: new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })
  };

  function output(id, text) {
    const el = $(id);
    if (el.value !== text) el.value = text;
  }

  function capacities() {
    const base = Math.PI * size.r ** 2;
    const cylinder = base * size.h;
    const cone = base * size.k / 3;
    return { cylinder, cone, total: cylinder + cone };
  }

  function surface(canvas, viewWidth, viewHeight, paint) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return () => {};
    return (time = 0) => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      const pixelsWide = Math.round(width * dpr);
      const pixelsHigh = Math.round(height * dpr);
      if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
        canvas.width = pixelsWide;
        canvas.height = pixelsHigh;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const scale = Math.min(width / viewWidth, height / viewHeight);
      const x = (width - viewWidth * scale) / 2;
      const y = (height - viewHeight * scale) / 2;
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.font = `bold ${Math.max(15 / scale, 13)}px "Segoe UI", sans-serif`;
      paint(ctx, { x, y, scale }, time);
    };
  }

  function line(ctx, points, stroke, width = 1, dash = []) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function ellipse(ctx, x, y, rx, ry, fill, edge, width = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, Math.max(.03, ry), 0, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function wall(ctx, x, top, bottom, radius, lowerRadius, depth) {
    ctx.beginPath();
    ctx.moveTo(x - radius, top);
    ctx.lineTo(x - lowerRadius, bottom);
    if (lowerRadius && depth) ctx.ellipse(x, bottom, lowerRadius, depth, 0, Math.PI, 0, true);
    else ctx.lineTo(x + lowerRadius, bottom);
    ctx.lineTo(x + radius, top);
    if (depth) ctx.ellipse(x, top, radius, depth, 0, 0, Math.PI, true);
    ctx.closePath();
  }

  // A cone's filled volume is proportional to the cube of its depth from the tip.
  function vessel(ctx, { x, top, bottom, radius, depth, pointed, fill, selected, faded, time, showSurface = true }) {
    const edge = pointed ? color.brass : color.ice;
    const lowerRadius = pointed ? 0 : radius;
    ctx.save();
    ctx.globalAlpha = faded ? .48 : 1;
    const glass = ctx.createLinearGradient(x - radius, 0, x + radius, 0);
    glass.addColorStop(0, pointed ? "#d8965e5c" : "#8cdddf58");
    glass.addColorStop(.21, "#6d9eac1f");
    glass.addColorStop(.66, "#a5dce914");
    glass.addColorStop(1, pointed ? "#e9ab6766" : "#82ddec58");
    wall(ctx, x, top, bottom, radius, lowerRadius, depth);
    ctx.fillStyle = glass;
    ctx.fill();
    if (fill > 0) {
      const fraction = pointed ? Math.cbrt(fill) : fill;
      const level = bottom - (bottom - top) * fraction;
      const waterRadius = pointed ? radius * fraction : radius;
      const waterDepth = pointed ? depth * fraction : depth;
      const water = ctx.createLinearGradient(0, level, 0, bottom + Math.max(1, waterDepth));
      water.addColorStop(0, "#25c7bc");
      water.addColorStop(.34, "#139aab");
      water.addColorStop(1, "#235c9b");
      wall(ctx, x, level, bottom, waterRadius, lowerRadius, waterDepth);
      ctx.fillStyle = water;
      ctx.fill();
      if (showSurface) {
        if (depth) {
          ellipse(ctx, x, level, waterRadius, waterDepth, "#6ae7d7", "#c6fff1ad", 1);
          const shimmer = time ? Math.sin(time / 390) * .09 : 0;
          ellipse(ctx, x + waterRadius * shimmer, level, waterRadius * .68, waterDepth * .48, null, "#e8fff573");
        } else {
          line(ctx, [[x - waterRadius, level], [x + waterRadius, level]], "#c6fff1", 1.4);
        }
      }
    }
    wall(ctx, x, top, bottom, radius, lowerRadius, depth);
    ctx.strokeStyle = edge;
    ctx.lineWidth = selected ? 3 : 1.25;
    ctx.stroke();
    if (depth) ellipse(ctx, x, top, radius, depth, null, edge, selected ? 2.4 : 1.25);
    line(ctx, [[x - radius + 4, top + 5], [x - lowerRadius + 4, bottom - 8]], "#efffff45");
    ctx.restore();
  }

  function label(ctx, text, x, y, align = "center") {
    ctx.fillStyle = color.ink;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }

  function dimension(ctx, x, top, bottom, name, onRight) {
    line(ctx, [[x - 4, top], [x + 4, top]], color.dimension);
    line(ctx, [[x, top], [x, bottom]], color.dimension);
    line(ctx, [[x - 4, bottom], [x + 4, bottom]], color.dimension);
    label(ctx, name, x + (onRight ? 10 : -10), (top + bottom) / 2, onRight ? "left" : "right");
  }

  const unit = 3;
  const distance = .24;
  const gripPositions = {};
  function paintTank(ctx, transform, time) {
    const x = 190;
    const seam = 178;
    const radius = size.r * unit;
    const shift = size.gap * distance;
    const base = seam - shift;
    const coneTop = seam + shift;
    const top = base - size.h * unit;
    const tip = coneTop + size.k * unit;
    const depth = tank.flat ? 0 : radius * .16;
    const { cylinder, cone, total } = capacities();
    const water = tank.fill * total;
    const cylinderFill = clamp((water - cone) / cylinder, 0, 1);
    ellipse(ctx, x, Math.min(326, tip + 21), radius * .85 + 23, 10, "#050e1970");
    line(ctx, [[x, 10], [x, 330]], "#8db5ca69", 1, [4, 6]);
    vessel(ctx, {
      x, top: coneTop, bottom: tip, radius, depth, pointed: true, fill: Math.min(1, water / cone),
      selected: tank.part === "cone", faded: tank.part === "cylinder", time,
      showSurface: Boolean(size.gap) || cylinderFill === 0
    });
    vessel(ctx, {
      x, top, bottom: base, radius, depth, pointed: false, fill: cylinderFill,
      selected: tank.part === "cylinder", faded: tank.part === "cone", time
    });
    if (tank.playing && !size.gap) {
      const surface = cylinderFill
        ? base - (base - top) * cylinderFill
        : tip - (tip - coneTop) * Math.cbrt(water / cone);
      if (surface > top + 3) {
        const stream = [[x, top + 2], [x, surface]];
        line(ctx, stream, "#68e4d34d", 4);
        ctx.lineDashOffset = -time / 30;
        line(ctx, stream, "#c5fff0d9", 1.5, [4, 9]);
        ctx.lineDashOffset = 0;
      }
    }
    line(ctx, [[x - radius * .78, coneTop], [x + radius * .78, coneTop]], "#ffd18d9c", 1, [3, 4]);
    line(ctx, [[x, top], [x + radius, top]], color.ice, 1.4);
    ellipse(ctx, x, top, 2.4, 2.4, color.ice);
    label(ctx, "r", x + radius / 2, Math.max(12, top - depth - 10));
    line(ctx, [[x + radius + 3, top], [323, top]], "#9bb9ca7d", 1, [3, 4]);
    line(ctx, [[x + radius + 3, base], [323, base]], "#9bb9ca7d", 1, [3, 4]);
    line(ctx, [[60, coneTop], [x - radius - 2, coneTop]], "#9bb9ca7d", 1, [3, 4]);
    line(ctx, [[60, tip], [x - 4, tip]], "#9bb9ca7d", 1, [3, 4]);
    dimension(ctx, 326, top, base, "H", true);
    dimension(ctx, 56, coneTop, tip, "h", false);
    if (tank.flat) {
      const left = x - radius, right = x + radius, y = 332;
      line(ctx, [[left, coneTop + 3], [left, y]], "#9bb9ca7d", 1, [3, 4]);
      line(ctx, [[right, coneTop + 3], [right, y]], "#9bb9ca7d", 1, [3, 4]);
      line(ctx, [[left, y - 4], [left, y + 4]], color.dimension);
      line(ctx, [[left, y], [right, y]], color.dimension);
      line(ctx, [[right, y - 4], [right, y + 4]], color.dimension);
      label(ctx, "d = 2r", x, 346);
    }

    const grips = { r: [x - radius - 17, top], h: [326, top], k: [56, tip], gap: [357, base + 10] };
    line(ctx, [[x + radius + 3, base + 10], [343, base + 10]], "#9bb9ca9c", 1, [3, 4]);
    for (const [key, [gx, gy]] of Object.entries(grips)) {
      const handle = $("#grip-" + key);
      const left = transform.x + gx * transform.scale;
      const top = Math.max(22, transform.y + gy * transform.scale);
      const previous = gripPositions[key];
      if (previous?.left === left && previous.top === top && previous.scale === transform.scale) continue;
      handle.style.left = `${left}px`;
      handle.style.top = `${top}px`;
      gripPositions[key] = { left, top, scale: transform.scale };
    }
  }

  function paintPour(ctx, _transform, time) {
    const top = 43, bottom = 180, radius = 51;
    const depth = 9;
    const amount = pour.amount;
    const transferred = amount - (pour.transfer ? pour.transfer.end - 1 : Math.ceil(amount) - 1);
    const coneFill = amount === 0 ? 1 : 1 - transferred;
    ellipse(ctx, 107.5, 188, 67, 10, "#050e1970");
    ellipse(ctx, 322.5, 188, 67, 10, "#050e1970");
    vessel(ctx, { x: 107.5, top, bottom, radius, depth, pointed: true, fill: coneFill, time });
    vessel(ctx, { x: 322.5, top, bottom, radius, depth, pointed: false, fill: amount / 3, time });
    pourMarks.forEach((mark, index) => {
      const y = bottom - (index + 1) * (bottom - top) / 3;
      line(ctx, [[272, y], [390, y]], "#e2faffb8", 1, [4, 4]);
      label(ctx, mark, 395, y, "left");
    });
    vessels.forEach((name, index) => label(ctx, tr(name), index === 0 ? 107.5 : 322.5, 214));
    if (transferred > 0 && transferred < 1) {
      ctx.beginPath();
      ctx.moveTo(157, 42);
      ctx.bezierCurveTo(194, 8, 240, 7, 290, 42);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = "#85ecdf";
      ctx.setLineDash([3, 8]);
      ctx.lineDashOffset = -time / 23;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }
  }

  function showFill() {
    const percent = Math.round(tank.fill * 100);
    const input = $("#fill");
    if (Number(input.value) !== percent) input.value = percent;
    output("#fill-value", `${percent}%`);
    let mode = tank.playing ? "pause" : tank.fill >= 1 ? "replay" : "play";
    if (motion.matches) mode = tank.fill >= 1 ? "empty" : "fill";
    const button = $("#fill-play");
    const key = mode + Lab.lang;
    if (button.dataset.mode !== key) {
      button.dataset.mode = key;
      button.textContent = tr(fillText[mode]);
    }
  }

  function showSize() {
    const unitName = tr(words("cm", "厘米"));
    for (const key of Object.keys(size)) {
      const value = key === "gap" ? `${size[key]}%` : `${size[key]} ${unitName}`;
      const input = $("#" + key);
      input.value = size[key];
      input.setAttribute("aria-valuetext", value);
      output("#" + key + "-value", value);
    }
    const { cylinder, cone, total } = capacities();
    const cubic = tr(words("cm³", "立方厘米"));
    output("#cylinder-volume", `≈ ${formatter.whole.format(cylinder)} ${cubic}`);
    output("#cone-volume", `≈ ${formatter.whole.format(cone)} ${cubic}`);
    output("#cubic", `≈ ${formatter.whole.format(total)} ${cubic}`);
    output("#liters", `≈ ${formatter.decimal.format(total / 1000)} ${tr(words("L", "升"))}`);
    $("#side-view").setAttribute("aria-pressed", tank.flat);
    for (const part of ["cylinder", "cone"]) {
      $("#pick-" + part).setAttribute("aria-pressed", tank.part === part);
    }
    tankCanvas();
  }

  function showPour(time) {
    const value = formatter.pour.format(pour.amount);
    const input = $("#pour-amount");
    // Keep the thumb aligned with its native .05 step during the animation.
    const step = Math.round(pour.amount * 20) / 20;
    if (Number(input.value) !== step) input.value = step;
    const stepText = `${formatter.pour.format(step)} / 3`;
    if (input.getAttribute("aria-valuetext") !== stepText) input.setAttribute("aria-valuetext", stepText);
    output("#pour-value", `${value} / 3`);
    const mode = pour.transfer ? "pouring" : pour.amount >= 3 ? "full" : Number.isInteger(pour.amount) ? "start" : "finish";
    const button = $("#pour-next");
    const action = tr(pourText[mode]);
    if ($("#pour-action").textContent !== action) {
      $("#pour-action").textContent = action;
      button.setAttribute("aria-disabled", mode === "pouring" || mode === "full");
    }
    pourCanvas(time);
  }

  function announcePour() {
    const status = $("#pour-status");
    const text = tr(pourSteps[pour.amount]);
    if (status.textContent !== text) status.textContent = text;
  }

  function schedule() {
    if (frame || !(tank.playing || pour.transfer)) return;
    previousTick = 0;
    frame = requestAnimationFrame(tick);
  }

  function tick(time) {
    frame = 0;
    const elapsed = previousTick ? Math.min(50, time - previousTick) : 0;
    previousTick = time;
    if (tank.playing) {
      tank.fill = Math.min(1, tank.fill + elapsed / 4900);
      tank.playing = tank.fill < 1;
      showFill();
      tankCanvas(time);
    }
    if (pour.transfer) {
      const transfer = pour.transfer;
      transfer.elapsed += elapsed;
      const progress = Math.min(1, transfer.elapsed / (transfer.preview ? 2200 : 850));
      const smooth = progress * progress * (3 - 2 * progress);
      pour.amount = transfer.start + (transfer.end - transfer.start) * smooth;
      if (progress === 1) {
        pour.transfer = null;
        announcePour();
      }
      showPour(time);
    }
    if (tank.playing || pour.transfer) frame = requestAnimationFrame(tick);
  }

  function startPour(preview = false) {
    if (pour.transfer || pour.amount >= 3) return;
    pour.started = true;
    const end = Math.min(3, Math.floor(pour.amount) + 1);
    if (motion.matches) {
      pour.amount = end;
      announcePour();
    } else {
      pour.transfer = { start: pour.amount, end, elapsed: 0, preview };
    }
    showPour();
    schedule();
  }

  function fillTank() {
    tank.started = true;
    if (motion.matches) {
      tank.fill = tank.fill < 1 ? 1 : 0;
      tank.playing = false;
    } else {
      if (tank.fill >= 1) tank.fill = 0;
      tank.playing = !tank.playing;
    }
    showFill();
    tankCanvas();
    schedule();
  }

  function controls() {
    $("#fill-play").addEventListener("click", fillTank);
    $("#fill").addEventListener("input", event => {
      tank.started = true;
      tank.playing = false;
      tank.fill = Number(event.target.value) / 100;
      showFill();
      tankCanvas();
    });
    $("#side-view").addEventListener("click", () => {
      tank.flat = !tank.flat;
      showSize();
    });
    for (const part of ["cylinder", "cone"]) {
      $("#pick-" + part).addEventListener("click", () => {
        tank.part = tank.part === part ? null : part;
        showSize();
      });
    }
    $("#load-profile").addEventListener("click", () => {
      Object.assign(size, startingSize);
      Object.assign(tank, { fill: 1, playing: false, started: true, flat: true, part: null });
      showFill();
      showSize();
      $("#side-view").focus({ preventScroll: true });
      const target = $("#tank");
      target.scrollIntoView({ behavior: motion.matches ? "instant" : "smooth", block: "start" });
    });
    for (const key of Object.keys(size)) {
      const input = $("#" + key);
      input.addEventListener("input", () => {
        size[key] = Number(input.value);
        showSize();
      });
      const handle = $("#grip-" + key);
      let drag = null;
      handle.addEventListener("pointerdown", event => {
        if (!event.isPrimary || event.button !== 0) return;
        handle.setPointerCapture(event.pointerId);
        drag = { x: event.clientX, y: event.clientY, value: size[key], scale: gripPositions[key].scale };
      });
      handle.addEventListener("pointermove", event => {
        if (!drag || !handle.hasPointerCapture(event.pointerId)) return;
        const delta = key === "r" ? drag.x - event.clientX : event.clientY - drag.y;
        const direction = key === "h" || key === "gap" ? -1 : 1;
        const factor = key === "gap" ? distance : unit;
        size[key] = clamp(Math.round(drag.value + direction * delta / (drag.scale * factor)), Number(input.min), Number(input.max));
        showSize();
      });
      handle.addEventListener("lostpointercapture", () => { drag = null; });
    }
    $("#pour-next").addEventListener("click", () => startPour());
    $("#pour-reset").addEventListener("click", () => {
      Object.assign(pour, { started: true, amount: 0, transfer: null });
      announcePour();
      showPour();
    });
    $("#pour-amount").addEventListener("input", event => {
      Object.assign(pour, { started: true, amount: Number(event.target.value), transfer: null });
      $("#pour-status").textContent = "";
      showPour();
    });
    $("#trace-silo").addEventListener("click", event => {
      const trace = $("#silo-trace");
      trace.hidden = !trace.hidden;
      event.currentTarget.setAttribute("aria-pressed", !trace.hidden);
    });

    $("#read-capacity").addEventListener("click", () => {
      const notice = $("#capacity-status");
      notice.hidden = Boolean(window.speechSynthesis);
      if (!notice.hidden) return;
      const volume = capacities();
      const total = formatter.decimal.format(volume.total / 1000);
      const current = tank.part && formatter.whole.format(volume[tank.part]);
      const totalText = Lab.lang === "zh" ? `总容量约为 ${total} 升。` : `Total capacity, about ${total} liters.`;
      const partText = !current ? "" : Lab.lang === "zh"
        ? `${speechTemplates[tank.part].zh}容量约为 ${current} 立方厘米。`
        : `${speechTemplates[tank.part].en}, about ${current} cubic centimeters. `;
      Lab.speak(partText + totalText);
    });
  }

  function watchExhibits() {
    const scenes = [
      { element: $("#tank-stage"), model: tank, autoplay: fillTank },
      { element: $("#pour-stage"), model: pour, autoplay: () => startPour(true) }
    ];
    if (window.IntersectionObserver) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const scene = scenes.find(item => item.element === entry.target);
          const visible = entry.intersectionRatio >= .23;
          if (!visible) return;
          if (!motion.matches && !scene.model.started) scene.autoplay();
          observer.unobserve(entry.target);
        });
      }, { threshold: .23 });
      scenes.forEach(scene => observer.observe(scene.element));
    } else {
      if (!motion.matches) fillTank();
    }

    motion.addEventListener("change", () => {
      if (!motion.matches) return;
      tank.playing = false;
      tankCanvas();
      if (pour.transfer) pour.amount = pour.transfer.end;
      pour.transfer = null;
      showFill();
      showPour();
      if ($("#pour-status").textContent) announcePour();
    });
  }

  const questions = [
    {
      q: words("A tank’s inside diameter is 40 cm. Which radius belongs in both formulas?", "储水罐的内径是 40 厘米。两个体积公式里都该用哪个半径？"),
      options: [words("20 cm", "20 厘米"), words("40 cm", "40 厘米"), words("80 cm", "80 厘米"), words("10 cm", "10 厘米")],
      answer: 0,
      explain: words("The radius goes from the center to the rim. It is half of 40 cm.", "半径是从圆心到圆周的距离，等于直径 40 厘米的一半。")
    },
    {
      q: words("A cone is 24 cm high. Its sloping edge is 30 cm long. Which measurement is h?", "圆锥的高为 24 厘米，斜边长 30 厘米。公式中的 h 是哪个长度？"),
      options: [words("24 cm", "24 厘米"), words("30 cm", "30 厘米"), words("54 cm", "54 厘米"), words("6 cm", "6 厘米")],
      answer: 0,
      explain: words("Measure straight from the cone’s tip to the plane of its base. That distance is 24 cm.", "从圆锥尖端垂直量到圆形底面，得到 24 厘米。")
    },
    {
      q: words("The cylinder holds 12,000π cm³. Its cone bottom holds 3,200π cm³. What is the exact total?", "圆柱罐身容量是 12,000π 立方厘米，圆锥罐底是 3,200π 立方厘米。总容量的精确值是多少？"),
      options: [words("15,200π cm³", "15,200π 立方厘米"), words("8,800π cm³", "8,800π 立方厘米"), words("12,000π cm³", "12,000π 立方厘米"), words("3,200π cm³", "3,200π 立方厘米")],
      answer: 0,
      explain: words("The interiors do not overlap. Add both volumes to get 15,200π cm³.", "两部分的内部互不重叠，所以把体积相加，得到 15,200π 立方厘米。")
    },
    {
      q: words("A cone and a cylinder have the same radius and height. The cylinder holds 18 L. How much does the cone hold?", "一个圆锥和一个圆柱的半径与高都相等。圆柱能装 18 升，圆锥能装多少？"),
      options: [words("6 L", "6 升"), words("9 L", "9 升"), words("18 L", "18 升"), words("54 L", "54 升")],
      answer: 0,
      explain: words("Three cone loads fill the matching cylinder. One cone holds 18 ÷ 3 = 6 L.", "三个圆锥的容量正好等于一个同底等高的圆柱。一个圆锥能装 18 ÷ 3 = 6 升。")
    },
    {
      q: words("A tank holds 7,500 cm³. How many liters does it hold?", "一个罐能装 7,500 立方厘米的水。它能装多少升？"),
      options: [words("7.5 L", "7.5 升"), words("75 L", "75 升"), words("750 L", "750 升"), words("0.75 L", "0.75 升")],
      answer: 0,
      explain: words("One liter equals 1,000 cm³. Divide 7,500 by 1,000 to get 7.5 L.", "1 升等于 1,000 立方厘米。用 7,500 除以 1,000，得到 7.5 升。")
    },
    {
      q: words("A tank’s shared radius doubles. Both heights stay fixed. What happens to its capacity?", "储水罐的共同半径变成原来的两倍，两个高都不变。总容量怎样变？"),
      options: [words("It is four times as large.", "变成原来的四倍。"), words("It doubles.", "变成原来的两倍。"), words("It triples.", "变成原来的三倍。"), words("It stays the same.", "保持不变。")],
      answer: 0,
      explain: words("Both formulas use r squared. Doubling r multiplies both volumes by 2 × 2 = 4.", "两个公式都含有半径的平方。半径变成两倍，两部分的体积都变成 2 × 2 = 4 倍。")
    },
    {
      q: words("A tank’s cone bottom is stretched to twice its height. Its radius and the cylinder stay fixed. Which volume doubles?", "圆锥罐底的高变为两倍。半径和圆柱罐身都不变。哪个体积变为两倍？"),
      options: [words("The cone’s volume alone", "只有圆锥的体积"), words("The cylinder’s volume alone", "只有圆柱的体积"), words("Both parts’ volumes", "两部分的体积"), words("The tank’s total volume", "整个罐的容量")],
      answer: 0,
      explain: words("With the same base area, doubling the cone’s height doubles its volume. The cylinder still holds the same amount.", "底面积不变，圆锥的高变为两倍，体积也变为两倍。圆柱的容量不变。")
    },
    {
      q: words("An insulated tank has thick walls. Which measurements should you use to find how much water fits inside?", "保温储水罐的罐壁很厚。估算它能装多少水时，应该用哪些尺寸？"),
      options: [words("The inside radius and heights", "内部的半径和高"), words("The outside radius and heights", "外部的半径和高"), words("The inside radius and outside heights", "内部半径和外部高度"), words("The outside radius and inside heights", "外部半径和内部高度")],
      answer: 0,
      explain: words("Water fills the space inside the walls. Measure that space to estimate capacity.", "水只能装在罐壁围出的内部空间里。用内部尺寸估算容量。")
    }
  ];

  Lab.ready(() => {
    tankCanvas = surface($("#tank-canvas"), 400, 355, paintTank);
    pourCanvas = surface($("#pour-canvas"), 430, 225, paintPour);
    $$(".round-lesson output").forEach(el => {
      el.setAttribute("aria-live", "off");
      el.setAttribute("data-nopy", "");
    });
    const inputs = $$(".round-lesson input[type=range]");
    const footerNote = $(".lab-footer > p");
    if (footerNote) {
      footerNote.textContent = "PEP solid figures and views · Georgia Grade 8, 8.GSR.8.4";
      footerNote.dataset.zh = "人教版立体图形与视图 · 美国佐治亚州八年级 8.GSR.8.4";
    }
    function localize() {
      inputs.forEach(input => {
        const label = input.closest("label").querySelector("[data-zh]");
        input.setAttribute("aria-label", tr({ en: label.dataset.en || label.textContent, zh: label.dataset.zh }));
      });
      if (!Lab.topic) {
        const title = $(".round-hero h1");
        document.title = tr({ en: title.dataset.en || title.textContent, zh: title.dataset.zh }) + " · " + tr(Lab.UI.home);
      }
      $("#silo-photo").alt = tr(words("Tall metal silos that narrow at the bottom", "下部逐渐收窄的高大金属饲料仓"));
      $("#capacity-status").textContent = tr(speechUnavailable);
      const voice = $(".lab-voice");
      voice.title = tr(words("Read-aloud voice", "朗读声音"));
      voice.setAttribute("aria-label", voice.title);
      const theme = $(".lab-theme");
      theme.title = tr(Lab.UI.theme);
      theme.setAttribute("aria-label", theme.title);
      if ($("#pour-status").textContent) announcePour();
      showSize();
      showFill();
      showPour();
    }
    controls();
    watchExhibits();
    const redraw = () => {
      tankCanvas();
      pourCanvas();
    };
    if (window.ResizeObserver) {
      const resize = new ResizeObserver(redraw);
      $$(".round-stage canvas").forEach(canvas => resize.observe(canvas));
    } else {
      window.addEventListener("resize", redraw);
    }
    Lab.onLang(localize);

    const quiz = $("#volume-quiz");
    Lab.quiz(quiz, questions, { count: questions.length });
    $(".qtext", quiz).tabIndex = -1;
    $(".explain", quiz).setAttribute("aria-live", "polite");
    quiz.addEventListener("click", event => {
      if (event.detail > 0) return;
      if (event.target.closest(".opt")) $(".qnext", quiz).focus();
      if (event.target.closest(".qnext")) $(".qtext", quiz).focus();
    });
    // Shared block reading covers visible prose. Register controls, canvas labels and folded text here.
    Lab.readAll(() => {
      const labels = $$(".round-lesson :is(button, .round-range-title, summary) [data-zh], .round-lesson :is(button, summary)[data-zh], .lab-nav .links a, .lab-footer [data-zh]");
      const pairs = labels.map(el => [el.dataset[Lab.lang], Lab.lang]);
      const more = $$(".round-lesson details :is(p, li), #silo-trace p").flatMap(el => {
        const clip = Lab.readUnits(el);
        return clip ? clip.parts.map(text => [text, clip.lang]) : [];
      });
      const diagram = [
        words("The diameter is twice the radius.", "直径是半径的两倍。"),
        words("R marks the radius. Capital H is the cylinder height. Lowercase h is the cone height.", "r 表示半径。大写 H 表示圆柱的高。小写 h 表示圆锥的高。"),
        words("One third, two thirds, full.", "三分之一、三分之二、全满。"),
        ...vessels
      ];
      const states = [...Object.values(fillText), ...Object.values(pourText), speechUnavailable,
        words("Full screen", "全屏"), words("Exit full screen", "退出全屏")];
      return [...pairs, ...more, ...[...states, ...diagram].map(text => [tr(text), Lab.lang])];
    });
    if (Lab.collectAll) {
      Lab.registerPool(() => [...questions.flatMap((q, i) => [
        [tr(q.q), Lab.lang],
        ...q.options.map(option => [tr(option), Lab.lang]),
        [tr(q.explain), Lab.lang],
        [tr(Lab.UI.wrong) + tr(q.options[q.answer]), Lab.lang],
        [Lab.fmt(Lab.UI.q, { n: i + 1, t: questions.length }), Lab.lang]
      ]),
      ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(label => [tr(label), Lab.lang]),
      ...Array.from({ length: questions.length + 1 }, (_, s) =>
        [Lab.fmt(Lab.UI.done, { s, t: questions.length }), Lab.lang])]);
    }
  });
})();
