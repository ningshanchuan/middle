(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const pair = (en, zh) => ({ en, zh });
  const shapes = ["sphere", "cylinder", "cone"];
  const names = {
    sphere: pair("Sphere", "球形"),
    cylinder: pair("Cylinder", "圆柱形"),
    cone: pair("Cone", "圆锥形")
  };
  const copy = {
    match: pair("Exact fit", "正好装满"),
    spill: pair("Overflow", "溢出量"),
    room: pair("Spare room", "剩余空间"),
    replay: pair("Pour again", "重新倒水"),
    fill: pair("Fill vessels", "加水"),
    empty: pair("Empty vessels", "清空容器"),
    footerStandard: pair("Grade 8 · Cube roots and round-solid volumes", "八年级 · 立方根与圆柱、圆锥和球的体积"),
    exactNote: pair("The model uses exact formulas. A number marked ≈ is a decimal approximation.",
      "模型用精确公式计算。带 ≈ 的小数是近似值。"),
    roundedNote: pair("Round the calculated radius or height to the nearest millimeter. Then calculate the capacity again.",
      "把算出的半径或高四舍五入到毫米，再算一次容量。"),
    stepVolume: pair("The ten blocks below the vessel represent the target amount.", "容器下方的十格合起来代表目标水量。"),
    stepRadius: pair("The line labeled r runs from the center to the outer edge.", "标着 r 的线从中心连到边缘。"),
    stepBase: pair("The bright disk shows the circular base and its radius r.", "亮色圆盘标出圆形底面和半径 r。"),
    stepTriple: pair("The cone and cylinder share a base radius and height. Each cylinder band holds one cone load.",
      "圆锥和圆柱等底等高。圆柱的每一层都能装下一整个圆锥的水。"),
    stepHeight: pair("The line labeled h spans the vessel’s full inside height.", "标着 h 的线表示容器内部的总高度。"),
    sphereStory: pair("A sphere’s capacity depends on its inside radius. Use the target capacity to find that radius.",
      "球形容器的容量由内半径决定。已知容量，就能求内半径。"),
    cylinderStory: pair("A tall, narrow cylinder can hold as much water as a short, wide one.",
      "又高又窄的圆柱与又矮又宽的圆柱，可以装下同样多的水。"),
    coneStory: pair("With the same base radius, the cone must be three times as tall as the cylinder.",
      "底面半径相同时，圆锥的高必须是圆柱的三倍，才能装下同样多的水。"),
    sphereStep0: pair("Use the volume", "列体积公式"),
    sphereStep1: pair("Isolate the cube", "求半径的立方"),
    sphereStep2: pair("Take the cube root", "开立方"),
    cylinderStep0: pair("Use the volume", "列体积公式"),
    cylinderStep1: pair("Find base area", "求底面积"),
    cylinderStep2: pair("Divide to find height", "相除求高"),
    coneStep0: pair("Use the volume", "列体积公式"),
    coneStep1: pair("Multiply by three", "等式两边乘三"),
    coneStep2: pair("Divide to find height", "相除求高"),
    sphereEquation0: pair("V = 4πr³ ÷ 3", "V = 4πr³ ÷ 3"),
    sphereEquation1: pair("r³ = 3V ÷ (4π)", "r³ = 3V ÷ (4π)"),
    sphereEquation2: pair("r = ∛[3V ÷ (4π)]", "r = ∛[3V ÷ (4π)]"),
    cylinderEquation0: pair("V = πr² × h", "V = πr² × h"),
    cylinderEquation1: pair("A = πr²", "A = πr²"),
    cylinderEquation2: pair("h = V ÷ (πr²)", "h = V ÷ (πr²)"),
    coneEquation0: pair("V = πr²h ÷ 3", "V = πr²h ÷ 3"),
    coneEquation1: pair("3V = πr²h", "3V = πr²h"),
    coneEquation2: pair("h = 3V ÷ (πr²)", "h = 3V ÷ (πr²)"),
    sphereExplain0: pair("Cube the radius. Multiply by π and by four thirds to get the sphere’s volume.",
      "先求半径的立方，再乘 π 和三分之四，就得到球的体积。"),
    sphereExplain1: pair("Multiply both sides by three, then divide by four pi. This leaves the radius cubed.",
      "等式两边先乘 3，再除以 4π，就得到半径的立方。"),
    sphereExplain2: pair("A cube root undoes cubing. Here it gives the positive length whose cube equals the previous result.",
      "开立方是立方的逆运算。这里取一个正数，它的立方等于上一步的结果。"),
    cylinderExplain0: pair("Every horizontal slice has the same area. The volume is base area times height.",
      "水平截面处处同样大。圆柱的体积等于底面积乘高。"),
    cylinderExplain1: pair("Square the base radius, then multiply by pi. This gives the base area A.",
      "用底面半径的平方乘 π，得到圆柱的底面积 A。"),
    cylinderExplain2: pair("Divide the volume by the base area. With the same volume, a wider base needs less height.",
      "用水的体积除以底面积，就得到高。体积固定时，底面越宽，高越小。"),
    coneExplain0: pair("A cone holds one third of a cylinder with the same base and height.",
      "等底等高时，圆锥的体积是圆柱的三分之一。"),
    coneExplain1: pair("Three cone loads fill a cylinder with the same base and height. Multiply both sides by three.",
      "三个圆锥的水恰好装满一个等底等高的圆柱。等式两边都乘 3。"),
    coneExplain2: pair("Divide three times the volume by the base area. Compare this with the cylinder’s height formula.",
      "把体积的三倍除以底面积，就得到高。试着和圆柱的求高公式对照。")
  };

  const questions = [
    {
      q: pair("Three containers of different shapes each hold exactly 600 mL when full. What must be the same?",
        "三种形状不同的容器都恰好装满 600 毫升水。它们一定有什么相同？"),
      options: [pair("Their capacities", "容量"), pair("Their heights", "高度"), pair("Their radii", "半径"), pair("Their outlines", "轮廓")],
      answer: 0,
      explain: pair("Capacity measures how much each vessel can hold. Their shapes and dimensions can differ.",
        "容量表示容器最多能装多少。容量相同，形状和尺寸也可以不同。")
    },
    {
      q: pair("A sphere has volume 36π cm³. What is its radius?", "一个球的体积是 36π 立方厘米。它的半径是多少？"),
      options: [pair("3 cm", "3 厘米"), pair("6 cm", "6 厘米"), pair("9 cm", "9 厘米"), pair("27 cm", "27 厘米")],
      answer: 0,
      explain: pair("Multiply 36π by 3 and divide by 4π to get r³ = 27. The cube root is 3.",
        "36π 乘 3 再除以 4π，得 r³ = 27。27 的立方根是 3。")
    },
    {
      q: pair("A cylinder must hold 80π cm³. Its base radius is 4 cm. Find its height.",
        "一个圆柱形容器要装 80π 立方厘米，底面半径为 4 厘米。它的高是多少？"),
      options: [pair("5 cm", "5 厘米"), pair("20 cm", "20 厘米"), pair("15 cm", "15 厘米"), pair("4 cm", "4 厘米")],
      answer: 0,
      explain: pair("The base area is 16π cm². Dividing 80π cm³ by 16π cm² gives 5 cm.",
        "底面积为 16π 平方厘米。用 80π 立方厘米除以 16π 平方厘米，得 5 厘米。")
    },
    {
      q: pair("A cone and a cylinder share a base radius and capacity. The cylinder is 4 cm tall. How tall is the cone?",
        "圆锥与圆柱的底面半径和容量分别相等。圆柱高 4 厘米，圆锥高多少？"),
      options: [pair("12 cm", "12 厘米"), pair("4 cm", "4 厘米"), pair("8 cm", "8 厘米"), pair("16 cm", "16 厘米")],
      answer: 0,
      explain: pair("At the same height the cone holds one third as much. Triple the height to match the capacity.",
        "等底等高时，圆锥只装圆柱的三分之一。把圆锥的高增至三倍，容量才相同。")
    },
    {
      q: pair("Double the radius of a cylinder while keeping its capacity fixed. What happens to the height?",
        "圆柱的底面半径翻倍，容量保持不变。它的高怎样变化？"),
      options: [pair("It becomes one quarter as tall.", "变为原来的四分之一。"), pair("It becomes half as tall.", "变为原来的一半。"),
        pair("It doubles.", "变为原来的两倍。"), pair("It stays the same.", "保持不变。")],
      answer: 0,
      explain: pair("Doubling the radius gives four times the area. The height must be divided by four.",
        "半径翻倍，底面积变为四倍。要保持容量，原来的高就要除以 4。")
    },
    {
      q: pair("Triple every inside length of a vessel. What happens to its capacity?", "容器的各个内尺寸都变为原来的三倍，容量怎样变化？"),
      options: [pair("27 times as much", "变为 27 倍"), pair("9 times as much", "变为 9 倍"), pair("3 times as much", "变为 3 倍"), pair("6 times as much", "变为 6 倍")],
      answer: 0,
      explain: pair("Scaling in three directions multiplies volume by 3 × 3 × 3 = 27.",
        "三个方向都按三倍放大，体积就乘 3 × 3 × 3 = 27。")
    },
    {
      q: pair("A rounded vessel holds 597 mL. You pour in a 600 mL dose. What happens?",
        "按取整尺寸做出的容器能装 597 毫升。倒入 600 毫升水，会怎样？"),
      options: [pair("3 mL spills out.", "溢出 3 毫升。"), pair("3 mL of room remains.", "还可以再装 3 毫升。"),
        pair("It fits exactly.", "正好装满。"), pair("597 mL spills out.", "溢出 597 毫升。")],
      answer: 0,
      explain: pair("Compare the amount poured with the recalculated capacity. The extra 600 − 597 = 3 mL spills.",
        "将倒入的水量与重新算出的容量相比。多出的 600 − 597 = 3 毫升会溢出。")
    },
    {
      q: pair("In the tip-down cone, water reaches half the inside height. How much of the cone’s capacity is filled?",
        "锥尖朝下的圆锥形容器中，水面升到内部高度的一半。水占总容量的多少？"),
      options: [pair("One eighth", "八分之一"), pair("One half", "二分之一"), pair("One quarter", "四分之一"), pair("Three quarters", "四分之三")],
      answer: 0,
      explain: pair("The water forms a similar cone. Half the height means half the radius, so volume scales by (½)³.",
        "水也形成一个相似的圆锥。高和半径都减半，体积就乘 (½)³。")
    }
  ];

  const target = $("#target");
  const cylinderRadius = $("#cylinder-radius");
  const coneRadius = $("#cone-radius");
  const factor = $("#factor");
  const fillLevel = $("#fill-level");
  const fillValue = $("#fill-value");
  const refillLabel = $("#refill [data-copy]");
  const audioFeedback = $("#speak-feedback");
  const meters = $$(".vessel-meter");
  const tracks = meters.map(meter => $(".batch-track", meter));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mainCanvas = $("#vessels");
  const stepCanvas = $("#step-vessel");
  const scaleCanvas = $("#scale-cubes");
  const mL = "mL";
  const pi = Math.PI;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const formats = [0, 1, 2].map(maximumFractionDigits => new Intl.NumberFormat("en-US", { maximumFractionDigits }));
  const decimal = (value, digits = 1) => formats[digits].format(value);
  const roundMM = value => Math.round(10 * value) / 10;
  const area = radius => pi * radius ** 2;
  const precise = (dose, rc, rk) => ({
    sphere: Math.cbrt(3 * dose / (4 * pi)),
    cylinder: dose / area(rc),
    cone: 3 * dose / area(rk)
  });
  const largest = precise(Number(target.max), Number(cylinderRadius.min), Number(coneRadius.min));
  const maxHeight = Math.max(2 * roundMM(largest.sphere), roundMM(largest.cylinder), roundMM(largest.cone), 2 * largest.sphere, largest.cylinder, largest.cone);
  const maxRadius = Math.max(Number(cylinderRadius.max), Number(coneRadius.max), largest.sphere, roundMM(largest.sphere));
  let mode = "exact";
  let activeShape = "sphere";
  let activeStep = 0;
  let visible = false;
  let hasAutoplayed = false;
  let scene = model();
  let displayed = scene;
  let from = scene;
  let morphStart = null;
  let fillStart = null;
  let fill = reduced.matches ? 1 : 0;
  let frame = 0;
  let spoken = null;

  function model() {
    const dose = target.valueAsNumber;
    const rc = cylinderRadius.valueAsNumber;
    const rk = coneRadius.valueAsNumber;
    const exact = precise(dose, rc, rk);
    const size = Object.fromEntries(shapes.map(shape => [shape, mode === "exact" ? exact[shape] : roundMM(exact[shape])]));
    return geometry(dose, rc, rk, size, exact);
  }

  function geometry(dose, rc, rk, size, exact) {
    return {
      dose, exact,
      sphere: { r: size.sphere, h: 2 * size.sphere, volume: 4 * pi * size.sphere ** 3 / 3 },
      cylinder: { r: rc, h: size.cylinder, volume: area(rc) * size.cylinder },
      cone: { r: rk, h: size.cone, volume: area(rk) * size.cone / 3 }
    };
  }

  function difference(vessel) {
    return Math.abs(vessel.volume - scene.dose) < 1e-7 ? 0 : vessel.volume - scene.dose;
  }

  function status(vessel) {
    const delta = difference(vessel);
    return delta < 0 ? "spill" : delta > 0 ? "room" : "match";
  }

  function setCopy(element, key) {
    const translation = copy[key];
    const text = Lab.L(translation);
    if (element.dataset.copy === key && element.dataset.copyLang === Lab.lang) return;
    element.dataset.copy = key;
    element.dataset.copyLang = Lab.lang;
    element.textContent = text;
  }

  function syncMeasurements() {
    $("#target-value").textContent = `${decimal(scene.dose, 0)} ${mL}`;
    $("#cylinder-value").textContent = `${decimal(scene.cylinder.r)} cm`;
    $("#cone-value").textContent = `${decimal(scene.cone.r)} cm`;
    const spokenUnits = Lab.lang === "zh" ? ["毫升", "厘米"] : ["milliliters", "centimeters"];
    [target, cylinderRadius, coneRadius].forEach((input, index) => {
      input.setAttribute("aria-valuetext", `${decimal(input.valueAsNumber)} ${spokenUnits[index ? 1 : 0]}`);
    });
    const approx = mode === "exact" ? "≈" : "=";
    meters.forEach((meter, index) => {
      const shape = shapes[index];
      const vessel = scene[shape];
      const isSphere = shape === "sphere";
      const dim = isSphere ? vessel.r : vessel.h;
      const state = status(vessel);
      const delta = difference(vessel);
      $(".vessel-dimension", meter).textContent = `${isSphere ? "r" : "h"} ${approx} ${decimal(dim, mode === "exact" ? 2 : 1)} cm`;
      $(".vessel-capacity", meter).textContent = Lab.lang === "zh"
        ? `容量 ${mode === "rounded" ? "≈ " : ""}${decimal(vessel.volume, 2)} mL`
        : `${mode === "rounded" ? "≈ " : ""}${decimal(vessel.volume, 2)} mL total`;
      meter.dataset.state = state;
      setCopy($(".vessel-status", meter), state);
      $(".vessel-difference", meter).textContent = delta === 0 ? "" : `${Math.abs(delta) < .01 ? "< 0.01" : decimal(Math.abs(delta), 2)} ${mL}`;
    });
    setCopy($("#precision-note"), mode === "exact" ? "exactNote" : "roundedNote");
  }

  function syncSteps() {
    setCopy($("#design-story"), activeShape + "Story");
    $$(".design-pick").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.shape === activeShape)));
    $$("button[data-step]").forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === activeStep));
      setCopy(button, activeShape + "Step" + index);
    });
    const diagram = {
      sphere: ["stepVolume", "stepRadius", "stepRadius"],
      cylinder: ["stepVolume", "stepBase", "stepHeight"],
      cone: ["stepVolume", "stepTriple", "stepHeight"]
    };
    setCopy($("#step-caption"), diagram[activeShape][activeStep]);
    setCopy($("#step-formula"), activeShape + "Equation" + activeStep);
    setCopy($("#step-explanation"), activeShape + "Explain" + activeStep);
    const { dose, exact } = scene;
    const r = scene[activeShape].r;
    const exactRadius = decimal(exact.sphere, 2);
    const base = decimal(area(r), 2);
    const examples = {
      sphere: [
        `V = ${decimal(dose)} cm³`,
        `r³ = [3 × ${decimal(dose)} ÷ (4π)] cm³`,
        `r = ∛[3 × ${decimal(dose)} ÷ (4π)] cm ≈ ${exactRadius} cm`
      ],
      cylinder: [
        `${decimal(dose)} = π × ${decimal(r)}² × h`,
        `A = (π × ${decimal(r)}²) cm² ≈ ${base} cm²`,
        `h = [${decimal(dose)} ÷ (π × ${decimal(r)}²)] cm ≈ ${decimal(exact.cylinder, 2)} cm`
      ],
      cone: [
        `${decimal(dose)} = π × ${decimal(r)}² × h ÷ 3`,
        `3V = 3 × ${decimal(dose)} cm³ = ${decimal(3 * dose, 0)} cm³`,
        `h = [${decimal(3 * dose, 0)} ÷ (π × ${decimal(r)}²)] cm ≈ ${decimal(exact.cone, 2)} cm`
      ]
    };
    $("#step-example").textContent = examples[activeShape][activeStep];
    paintStep();
  }

  function useCanvas(canvas) {
    const bounds = canvas.getBoundingClientRect();
    const w = bounds.width, h = bounds.height;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const width = Math.round(w * dpr), height = Math.round(h * dpr);
    if (width === 0 || height === 0) return null;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function line(ctx, coords, stroke, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...coords[0]);
    for (const point of coords.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function ellipse(ctx, x, y, rx, ry, fillColor, edge) {
    if (rx < .1 || ry < .1) return;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 2 * pi);
    if (fillColor) { ctx.fillStyle = fillColor; ctx.fill(); }
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1.1; ctx.stroke(); }
  }

  // Turn a volume fraction into a height fraction. The sphere is a spherical cap.
  function heightAt(shape, fraction) {
    if (shape === "cylinder" || fraction <= 0 || fraction >= 1) return fraction;
    if (shape === "cone") return Math.cbrt(fraction);
    let low = 0, high = 1;
    for (let i = 0; i < 19; i += 1) {
      const u = (low + high) / 2;
      if (u * u * (3 - 2 * u) < fraction) low = u;
      else high = u;
    }
    return (low + high) / 2;
  }

  function glassPath(shape, x, top, floor, r, depth) {
    const path = new Path2D();
    if (shape === "sphere") {
      path.arc(x, (floor + top) / 2, r, 0, 2 * pi);
      return path;
    }
    path.moveTo(x - r, top);
    path.ellipse(x, top, r, depth, 0, pi, 2 * pi);
    if (shape === "cone") {
      path.lineTo(x, floor);
    } else {
      path.lineTo(x + r, floor);
      path.ellipse(x, floor, r, depth, 0, 0, pi);
    }
    path.closePath();
    return path;
  }

  function vesselArt(ctx, shape, x, floor, r, height, fillRatio, highlight = "") {
    const top = floor - height;
    const depth = Math.min(r * .21, height * .22);
    const path = glassPath(shape, x, top, floor, r, depth);
    const glass = ctx.createLinearGradient(x - r, top, x + r, top);
    glass.addColorStop(0, "#487c87");
    glass.addColorStop(.1, "#a5e6ec51");
    glass.addColorStop(.34, "#2a546450");
    glass.addColorStop(.78, "#c5f6f42e");
    glass.addColorStop(1, "#7dd5dc99");
    ellipse(ctx, x, floor + 4, shape === "cone" ? r * .49 : r * 1.05, Math.max(2, depth * .61), "#05192392");
    ctx.fillStyle = glass;
    ctx.fill(path);
    const u = heightAt(shape, clamp(fillRatio, 0, 1));
    const y = floor - height * u;
    const radiusAtSurface = shape === "sphere" ? r * 2 * Math.sqrt(u * (1 - u)) : shape === "cone" ? r * u : r;
    if (fillRatio > 0) {
      ctx.save();
      ctx.clip(path);
      const water = ctx.createLinearGradient(x - r, y, x + r, floor + depth);
      water.addColorStop(0, "#77e4d0");
      water.addColorStop(.27, "#28bdb2");
      water.addColorStop(.72, "#16828d");
      water.addColorStop(1, "#37bdbd");
      ctx.fillStyle = water;
      ctx.fillRect(x - r, y, 2 * r, floor + depth + 2 - y);
      ellipse(ctx, x, y, radiusAtSurface, Math.min(depth, radiusAtSurface * .22), "#94f5df", "#d1fff0");
      const sheen = ctx.createLinearGradient(x - r, top, x - r, floor);
      sheen.addColorStop(0, "#efffff80");
      sheen.addColorStop(1, "#dcfff50a");
      ctx.beginPath();
      ctx.moveTo(x - r * .54, top + height * .15);
      ctx.quadraticCurveTo(x - r * .72, top + height * .44, x - r * .6, top + height * .63);
      ctx.strokeStyle = sheen;
      ctx.lineWidth = Math.max(2, r * .055);
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = "#ace7edb0";
    ctx.lineWidth = 1.4;
    ctx.stroke(path);
    if (shape === "sphere") {
      ellipse(ctx, x, top + height * .5, r, depth, null, "#b4ece95e");
    } else {
      ellipse(ctx, x, top, r, depth, highlight === "base" && shape === "cone" ? "#b0fae779" : null, "#c0f8fa9c");
      if (shape === "cylinder") ellipse(ctx, x, floor, r, depth, highlight === "base" ? "#b0fae779" : null, "#c0f8fa68");
    }
    if (highlight === "radius" || highlight === "base") {
      const guideY = shape === "sphere" ? top + height * .5 : shape === "cone" ? top : floor;
      line(ctx, [[x, guideY], [x + r, guideY]], "#fff6b8", 2);
      ellipse(ctx, x, guideY, 2.5, 2.5, "#fff6b8");
      label(ctx, "r", x + r * .58, guideY - 7);
    }
    if (highlight === "height") {
      const gx = x + r + 13;
      line(ctx, [[gx, top], [gx, floor]], "#fff6b8", 1.5);
      line(ctx, [[gx - 5, top], [gx + 5, top]], "#fff6b8", 1.5);
      line(ctx, [[gx - 5, floor], [gx + 5, floor]], "#fff6b8", 1.5);
      label(ctx, "h", gx + 11, (top + floor) / 2 + 5);
    }
    return { top, y, depth };
  }

  function label(ctx, string, x, y) {
    ctx.textAlign = "center";
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.fillStyle = "#fff6b8";
    ctx.fillText(string, x, y);
  }

  function paintManifold(ctx, w, centers, progress) {
    const middle = w / 2;
    const active = progress > 0 && progress < 1;
    const y = 24;
    const pipe = [[centers[0], y + 10], [centers[0], y], [centers[2], y], [centers[2], y + 10]];
    ctx.lineJoin = "round";
    line(ctx, pipe, "#527d86", 5);
    line(ctx, pipe, active ? "#91efdc" : "#a3dbe3", 1.3);
    line(ctx, [[middle, 8], [middle, y + 10]], "#87bec8", 5);
    for (const x of centers) {
      ellipse(ctx, x, y, 4.4, 4.4, active ? "#c4ffef" : "#77a9b4", "#dafcfa");
      line(ctx, [[x - 6, y + 11], [x + 6, y + 11]], "#8ac6cf", 2);
    }
  }

  function paintMain() {
    const drawing = useCanvas(mainCanvas);
    if (!drawing) return;
    const { ctx, w, h } = drawing;
    const gutter = w < 540 ? 6 : 13;
    const column = (w - 2 * gutter) / 3;
    const centers = shapes.map((_, index) => gutter + column * (index + .5));
    const floor = h - 22;
    const vessels = shapes.map(shape => displayed[shape]);
    // Keep the drawing scale fixed while students resize one vessel.
    const scale = Math.min((floor - 61) / maxHeight, column * .39 / maxRadius);
    for (let y = 51; y <= floor + 12; y += 16) {
      line(ctx, [[gutter + 5, y], [w - gutter - 5, y]], "#ade3ef0e");
    }
    paintManifold(ctx, w, centers, fill);
    // Every gauge uses the same scale, including the headroom for rounded vessels.
    const trackRange = Math.max(1, ...vessels.map(vessel => vessel.volume / displayed.dose));
    shapes.forEach((shape, index) => {
      const vessel = vessels[index];
      const x = centers[index], r = vessel.r * scale, height = vessel.h * scale;
      const ratio = displayed.dose * fill / vessel.volume;
      const { top, y, depth } = vesselArt(ctx, shape, x, floor, r, height, ratio);
      const gx = x + column * .45;
      line(ctx, [[gx, top], [gx, floor]], "#91cdd78c");
      for (const fraction of [0, .25, .5, .75, 1]) {
        const tickY = floor - height * heightAt(shape, fraction);
        line(ctx, [[gx - 4, tickY], [gx + 4, tickY]], fraction === 1 ? "#dcfff8" : "#91cdd799");
      }
      if (ratio > 0) line(ctx, [[gx - 5, y], [gx + 5, y]], "#d8fff3", 2);
      if (fill > 0 && fill < 1) {
        const through = shape === "sphere" ? Math.max(top + 1, y) : y;
        const pipe = ctx.createLinearGradient(x, 37, x, through);
        pipe.addColorStop(0, "#d5fff5dd");
        pipe.addColorStop(1, "#62e0ce99");
        line(ctx, [[x, 38], [x, through]], pipe, 2);
        ellipse(ctx, x, through, Math.min(5, r * .25), 1.5, "#e6fff1");
      }
      if (ratio > 1.0000001) {
        if (shape === "sphere") {
          line(ctx, [[x, top], [x + 6, top - 3], [x + 11, top + 2]], "#ffc5a1", 1.8);
          ellipse(ctx, x + 12, top + 7, 1.9, 2.7, "#ffc5a1");
        } else {
          line(ctx, [[x + r, top], [x + r + 3, top + 3], [x + r + 3, top + Math.max(7, depth + 3)]], "#ffc5a1", 1.8);
        }
      }
      const track = tracks[index];
      const capacityFraction = vessel.volume / displayed.dose;
      track.style.setProperty("--poured", `${100 * Math.min(fill, capacityFraction) / trackRange}%`);
      track.style.setProperty("--rim", `${100 * capacityFraction / trackRange}%`);
      track.style.setProperty("--dose", `${100 / trackRange}%`);
    });
  }

  function paintStep() {
    const drawing = useCanvas(stepCanvas);
    if (!drawing) return;
    const { ctx, w, h } = drawing;
    const shape = activeShape;
    const exact = scene.exact[shape];
    const radius = shape === "sphere" ? exact : scene[shape].r;
    const height = shape === "sphere" ? 2 * radius : exact;
    const triple = shape === "cone" && activeStep === 1;
    if (triple) {
      const r = Math.min(w * .13, 58);
      const inside = Math.min(h * .62, 125);
      const floor = (h + inside) / 2;
      ctx.setLineDash([4, 4]);
      for (const y of [floor - inside, floor]) {
        line(ctx, [[w * .27, y], [w * .73, y]], "#91cdd7");
      }
      ctx.setLineDash([]);
      vesselArt(ctx, "cone", w * .27, floor, r, inside, 1);
      vesselArt(ctx, "cylinder", w * .73, floor, r, inside, 1);
      for (const portion of [1 / 3, 2 / 3]) {
        const y = floor - inside * portion;
        ellipse(ctx, w * .73, y, r, Math.min(r * .21, inside * .22), null, "#fff6b8");
      }
      return;
    }
    const reserve = activeStep === 0 ? 35 : 20;
    const scale = Math.min((h - reserve - 23) / height, (w - 58) / (2 * radius), 7.5);
    const x = w / 2, floor = h - reserve;
    const highlight = activeStep === 0 ? "" : shape === "sphere" ? "radius" : activeStep === 2 ? "height" : "base";
    vesselArt(ctx, shape, x, floor, radius * scale, height * scale, activeStep === 0 ? 1 : .24, highlight);
    if (activeStep === 0) {
      const width = Math.min(w - 26, 130), gap = 2;
      const cell = (width - 9 * gap) / 10;
      ctx.fillStyle = "#53cdbd";
      for (let i = 0; i < 10; i += 1) {
        ctx.fillRect(x - width / 2 + i * (cell + gap), floor + 18, cell, 7);
      }
    }
  }

  let scaleStart = null;
  let scaleShown = false;

  function paintScale(now = performance.now()) {
    const drawing = useCanvas(scaleCanvas);
    if (!drawing) return;
    const { ctx, w, h } = drawing;
    const k = factor.valueAsNumber;
    const edge = Math.min(39, w / 10, (h - 46) / 6);
    const height = edge * .92;
    const slope = edge * .5;
    const origin = [w * .16, h * .58];
    const point = (x, y, z) => [origin[0] + (x - y) * edge, origin[1] + (x + y) * slope - z * height];
    function face(points, color) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const p of points.slice(1)) ctx.lineTo(...p);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "#092831";
      ctx.lineWidth = 1.35;
      ctx.stroke();
    }
    function unit(x, y, z) {
      const a = point(x, y, z + 1), b = point(x + 1, y, z + 1);
      const c = point(x + 1, y + 1, z + 1), d = point(x, y + 1, z + 1);
      face([d, c, point(x + 1, y + 1, z), point(x, y + 1, z)], "#59beb0");
      face([c, b, point(x + 1, y, z), point(x + 1, y + 1, z)], "#2e8a8e");
      face([a, b, c, d], "#adf3df");
    }
    unit(0, 0, 0);
    label(ctx, "1", origin[0], origin[1] + edge + 18);
    origin[0] = w * .67;
    origin[1] = h * .5 - k * edge * .035;
    for (let z = 0; z < k; z += 1) {
      const progress = scaleStart === null ? 1 : clamp((now - scaleStart - z * 70) / 230, 0, 1);
      const ease = 1 - (1 - progress) ** 3;
      ctx.save();
      ctx.globalAlpha = ease;
      ctx.translate(0, -13 * (1 - ease));
      for (let x = 0; x < k; x += 1) {
        for (let y = 0; y < k; y += 1) unit(x, y, z);
      }
      ctx.restore();
    }
    label(ctx, String(k ** 3), origin[0], origin[1] + k * edge + 18);
    if (scaleStart !== null && now - scaleStart >= 230 + (k - 1) * 70) scaleStart = null;
  }

  function animateScale() {
    scaleStart = reduced.matches ? null : performance.now();
    syncScale();
    if (scaleStart !== null) requestFrame();
  }

  function syncScale() {
    const k = factor.valueAsNumber;
    $("#factor-value").textContent = `${k}×`;
    $("#scale-result").textContent = `${k} × ${k} × ${k} = ${k ** 3}`;
    factor.setAttribute("aria-valuetext", Lab.lang === "zh" ? `${k} 倍` : `${k} times`);
    paintScale();
  }

  function requestFrame() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    const mainMoving = morphStart !== null || fillStart !== null;
    const pouring = fillStart !== null;
    if (morphStart !== null) {
      const p = clamp((now - morphStart) / 140, 0, 1);
      const blend = 1 - (1 - p) ** 3;
      const mix = (a, b) => a + (b - a) * blend;
      const dose = mix(from.dose, scene.dose);
      const rc = mix(from.cylinder.r, scene.cylinder.r);
      const rk = mix(from.cone.r, scene.cone.r);
      const exact = precise(dose, rc, rk);
      const size = {};
      for (const shape of shapes) {
        const dimension = shape === "sphere" ? "r" : "h";
        const gap = mix(from[shape][dimension] - from.exact[shape], scene[shape][dimension] - scene.exact[shape]);
        size[shape] = exact[shape] + gap;
      }
      displayed = geometry(dose, rc, rk, size, exact);
      if (p === 1) { morphStart = null; displayed = scene; }
    }
    if (pouring) {
      const p = clamp((now - fillStart) / 2660, 0, 1);
      // All three receive the same volume at every instant of the pour.
      fill = p * (2 - p);
      if (p === 1) { fillStart = null; fill = 1; }
    }
    if (mainMoving) paintMain();
    if (scaleStart !== null) paintScale(now);
    if (pouring) syncFill();
    if ((visible && (morphStart !== null || fillStart !== null)) || scaleStart !== null) requestFrame();
  }

  function syncFill() {
    const percent = Math.round(fill * 100);
    const amount = decimal(scene.dose * fill);
    const text = `${amount} mL · ${percent}%`;
    fillLevel.value = percent;
    if (fillValue.textContent !== text) fillValue.textContent = text;
    fillLevel.setAttribute("aria-valuetext", Lab.lang === "zh"
      ? `${amount} 毫升，百分之 ${percent}`
      : `${amount} milliliters, ${percent} percent`);
    setCopy(refillLabel, reduced.matches ? fill === 1 ? "empty" : "fill" : "replay");
  }

  function refill() {
    fill = reduced.matches ? 1 : 0;
    fillStart = reduced.matches ? null : performance.now();
    syncFill();
    paintMain();
    if (visible && fillStart !== null) requestFrame();
  }

  function changeDesign() {
    from = displayed;
    scene = model();
    morphStart = reduced.matches || !visible ? null : performance.now();
    if (morphStart === null) displayed = scene;
    syncMeasurements();
    syncFill();
    syncSteps();
    if (morphStart === null) paintMain();
    else requestFrame();
  }

  function speakNumbers(text, button) {
    audioFeedback.hidden = true;
    button.after(audioFeedback);
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      audioFeedback.hidden = false;
      return;
    }
    Lab.stopSpeech();
    spoken = new SpeechSynthesisUtterance(text);
    spoken.lang = Lab.lang === "zh" ? "zh-CN" : "en-US";
    const voice = Lab.voiceFor?.(Lab.lang);
    if (voice) spoken.voice = voice;
    spoken.rate = Lab.speakRate();
    spoken.onerror = event => {
      if (event.target === spoken && event.error !== "canceled" && event.error !== "interrupted") audioFeedback.hidden = false;
    };
    speechSynthesis.speak(spoken);
  }

  function speakVessels(event) {
    const zh = Lab.lang === "zh";
    const length = zh ? "厘米" : "centimeters";
    const volume = zh ? "毫升" : "milliliters";
    const amountPoured = decimal(scene.dose * fill);
    const start = zh ? `目标容量 ${decimal(scene.dose)} ${volume}。每个容器已倒入 ${amountPoured} ${volume}。`
      : `Target capacity: ${decimal(scene.dose)} ${volume}. Poured into each: ${amountPoured} ${volume}.`;
    const readings = shapes.map(shape => {
      const vessel = scene[shape];
      const radial = shape === "sphere";
      const dimension = radial ? pair("radius", "半径") : pair("height", "高");
      const dim = decimal(radial ? vessel.r : vessel.h, mode === "exact" ? 2 : 1);
      const delta = difference(vessel);
      const amount = Math.abs(delta) < .01 ? Lab.L(pair("less than 0.01", "不到 0.01")) : decimal(Math.abs(delta), 2);
      const detail = delta === 0 ? "" : ` ${amount} ${volume}`;
      const capacity = decimal(vessel.volume, 2);
      const approximately = mode === "exact" ? Lab.L(pair("about", "约")) : "";
      const capApprox = mode === "rounded" ? Lab.L(pair("about", "约")) : "";
      const totals = zh ? `容量 ${capApprox} ${capacity} ${volume}。倒完时` : `Capacity: ${capApprox} ${capacity} ${volume}. After the full pour:`;
      return `${Lab.L(names[shape])} ${Lab.L(dimension)} ${approximately} ${dim} ${length}. ${totals} ${Lab.L(copy[status(vessel)])}${detail}.`;
    });
    speakNumbers([start, ...readings].join(" "), event.currentTarget);
  }

  function speakStep(event) {
    const { dose, exact } = scene;
    const zh = Lab.lang === "zh";
    const radius = scene[activeShape].r;
    const approx = decimal(exact[activeShape], 2);
    const steps = {
      sphere: [
        pair(`The target is ${dose} cubic centimeters.`, `目标容量是 ${dose} 立方厘米。`),
        pair(`The radius cubed is three times ${dose}, divided by four pi.`, `半径的立方等于 ${dose} 乘 3，再除以 4 倍的圆周率。`),
        pair(`Taking the cube root gives about ${approx} centimeters.`, `求立方根，得半径约为 ${approx} 厘米。`)
      ],
      cylinder: [
        pair(`The target is ${dose} cubic centimeters. The base radius is ${radius} centimeters.`, `目标容量是 ${dose} 立方厘米。底面半径是 ${radius} 厘米。`),
        pair(`The base area is about ${decimal(area(radius), 2)} square centimeters.`, `底面积约为 ${decimal(area(radius), 2)} 平方厘米。`),
        pair(`Dividing volume by base area gives a height of about ${approx} centimeters.`, `体积除以底面积，得高约为 ${approx} 厘米。`)
      ],
      cone: [
        pair(`The target is ${dose} cubic centimeters. The base radius is ${radius} centimeters.`, `目标容量是 ${dose} 立方厘米。底面半径是 ${radius} 厘米。`),
        pair(`Triple the target volume to get ${3 * dose} cubic centimeters.`, `目标容量乘三，得 ${3 * dose} 立方厘米。`),
        pair(`Dividing three times the volume by base area gives a height of about ${approx} centimeters.`, `体积的三倍除以底面积，得高约为 ${approx} 厘米。`)
      ]
    };
    const explanation = Lab.L(copy[activeShape + "Explain" + activeStep]);
    const example = steps[activeShape][activeStep][zh ? "zh" : "en"];
    speakNumbers(`${explanation} ${example}`, event.currentTarget);
  }

  function localize() {
    $$("[data-image-alt-zh]").forEach(image => {
      if (!image.dataset.altEn) image.dataset.altEn = image.alt;
      image.alt = Lab.lang === "zh" ? image.dataset.imageAltZh : image.dataset.altEn;
    });
    const standard = $(".lab-footer > p");
    if (standard) setCopy(standard, "footerStandard");
    syncMeasurements();
    syncFill();
    syncSteps();
    syncScale();
  }

  [target, cylinderRadius, coneRadius].forEach(input => input.addEventListener("input", changeDesign));
  $$("input[name='precision']").forEach(input => input.addEventListener("change", () => {
    mode = input.value;
    changeDesign();
    refill();
  }));
  $("#refill").addEventListener("click", () => {
    if (!reduced.matches || fill < 1) {
      refill();
    } else {
      fill = 0;
      syncFill();
      paintMain();
    }
  });
  const stopPour = () => { fillStart = null; };
  fillLevel.addEventListener("focus", stopPour);
  fillLevel.addEventListener("pointerdown", stopPour);
  fillLevel.addEventListener("input", () => {
    stopPour();
    fill = fillLevel.valueAsNumber / 100;
    syncFill();
    paintMain();
  });
  $("#speak-vessels").addEventListener("click", speakVessels);
  $("#speak-step").addEventListener("click", speakStep);
  $("#speak-scale").addEventListener("click", event => {
    const k = factor.valueAsNumber;
    speakNumbers(Lab.lang === "zh" ? `长度变为 ${k} 倍，容量变为 ${k ** 3} 倍。`
      : `Lengths scale by ${k}. Capacity scales by ${k ** 3}.`, event.currentTarget);
  });
  $$(".design-pick").forEach(button => button.addEventListener("click", () => {
    activeShape = button.dataset.shape;
    activeStep = 0;
    syncSteps();
  }));
  $$("button[data-step]").forEach(button => button.addEventListener("click", () => {
    activeStep = Number(button.dataset.step);
    syncSteps();
  }));
  factor.addEventListener("input", animateScale);
  $("#toggle-tank-guide").addEventListener("click", event => {
    const button = event.currentTarget;
    const open = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(open));
    $("#tank-guide").hidden = !open;
    $("#tank-guide-note").hidden = !open;
  });
  if (window.ResizeObserver) {
    const resize = new ResizeObserver(entries => {
      for (const { target: canvas } of entries) {
        if (canvas === mainCanvas) paintMain();
        if (canvas === stepCanvas) paintStep();
        if (canvas === scaleCanvas) paintScale();
      }
    });
    [mainCanvas, stepCanvas, scaleCanvas].forEach(canvas => resize.observe(canvas));
  } else {
    window.addEventListener("resize", () => { paintMain(); paintStep(); paintScale(); });
  }
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !hasAutoplayed) {
        hasAutoplayed = true;
        refill();
      } else if (visible) requestFrame();
    }, { threshold: .15 }).observe(mainCanvas);
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || scaleShown) return;
      scaleShown = true;
      animateScale();
    }, { threshold: .25 }).observe(scaleCanvas);
  } else {
    visible = true;
    refill();
  }
  reduced.addEventListener("change", () => {
    if (!reduced.matches) { syncFill(); return; }
    morphStart = null;
    displayed = scene;
    refill();
    scaleStart = null;
    paintScale();
  });

  Lab.onLang(localize);
  Lab.ready(() => {
    const quiz = $("#capacity-quiz");
    Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
    paintMain();
    $(".feedback", quiz).setAttribute("aria-live", "polite");
    $(".explain", quiz).id = "capacity-quiz-explanation";
    $(".qnext", quiz).setAttribute("aria-describedby", "capacity-quiz-explanation");
    $$(".capacity output").forEach(output => output.setAttribute("aria-live", "off"));
    quiz.addEventListener("click", event => {
      if (event.target.closest(".opt")) $(".qnext", quiz).focus();
      if (event.target.closest(".qnext")) {
        const text = $(".qtext", quiz);
        text.tabIndex = -1;
        text.focus();
      }
    });
    // The shared block reader covers visible paragraphs. Register text outside
    // those blocks and the finite alternate states by language.
    Lab.readAll(() => {
      const labels = $$(".capacity :is(button, label, summary, legend, a) [data-zh], .capacity :is(button, summary, legend, a)[data-zh], #speak-feedback");
      const direct = labels.map(element => [element.dataset[Lab.lang], Lab.lang]);
      const extra = $$(".capacity details :is(p, li), .field-photo small, #tank-guide-note").flatMap(element => {
        const unit = Lab.readUnits(element);
        return unit ? unit.parts.map(text => [text, unit.lang]) : [];
      });
      return [...direct, ...extra, ...Object.values(copy).map(translation => [Lab.L(translation), Lab.lang])];
    });
    Lab.registerPool(() => {
      const ui = Lab.UI;
      const total = questions.length;
      const clips = questions.flatMap((q, index) => [
        Lab.L(q.q), ...q.options.map(Lab.L), Lab.L(q.explain),
        Lab.L(ui.wrong) + Lab.L(q.options[q.answer]),
        Lab.L(ui.q).replace("{n}", index + 1).replace("{t}", total)
      ]);
      for (let score = 0; score <= total; score += 1) {
        clips.push(Lab.L(ui.done).replace("{s}", score).replace("{t}", total));
      }
      clips.push(...[ui.right, ui.nextQ, ui.again].map(Lab.L));
      return clips.map(text => [text, Lab.lang]);
    });
  });
})();
