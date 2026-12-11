(() => {
  "use strict";

  const width = 600;
  const height = 390;
  const coverStarts = [.32, .56, .08];
  const rillCenters = [.35, .60, .82];
  const project = (u, v, lift = 0) => [103 + 367 * u + 83 * v, 112 - 51 * u + 137 * v + 42 * v * v - lift];
  const noise = seed => {
    const value = Math.sin(seed * 127.1 + 37.4) * 43758.5453;
    return value - Math.floor(value);
  };

  function trace(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
  }

  function shape(ctx, points, fill, stroke, weight = 1) {
    trace(ctx, points);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }

  function line(ctx, points, stroke, weight = 1) {
    trace(ctx, points);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function ellipse(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function fillGradient(ctx, points, colors) {
    const gradient = ctx.createLinearGradient(...points);
    colors.forEach(([offset, color]) => gradient.addColorStop(offset, color));
    return gradient;
  }

  function contour(v, from = 0, to = 1) {
    return Array.from({length: 19}, (_, i) => {
      const u = from + (to - from) * i / 18;
      return project(u, v + Math.sin(u * 12 + v * 9) * .011);
    });
  }

  function bank(v, riverBend = .022) {
    return Array.from({length: 33}, (_, i) => {
      const u = -.5 + i * .052;
      return project(u, v + Math.sin(u * 9) * riverBend);
    });
  }

  function background(ctx) {
    ctx.fillStyle = fillGradient(ctx, [0, 0, 540, 390], [[0, "#1e414b"], [.47, "#36646a"], [1, "#204a4d"]]);
    ctx.fillRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(310, 15, 8, 310, 15, 290);
    glow.addColorStop(0, "rgba(199,222,185,.31)");
    glow.addColorStop(1, "rgba(199,222,185,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    shape(ctx, [[0, 110], [46, 82], [80, 82], [145, 40], [200, 66], [224, 62], [287, 32], [333, 56],
      [378, 50], [449, 33], [529, 70], [600, 55], [600, 213], [0, 211]], "#2c5660");
    shape(ctx, [[0, 154], [68, 126], [113, 133], [191, 96], [237, 108], [277, 86], [330, 100],
      [392, 61], [437, 68], [483, 52], [545, 74], [600, 62], [600, 315], [0, 333]], "#376269");
    shape(ctx, [[0, 203], [77, 167], [170, 170], [239, 148], [319, 153], [433, 106], [504, 112],
      [600, 90], [600, 390], [0, 390]], "#3e6b69");
    for (let n = 0; n < 15; n++) {
      line(ctx, Array.from({length: 25}, (_, i) => {
        const x = i * 25;
        return [x, 174 + n * 12 - x * .14 + Math.sin(x / 58 + n / 4) * 12];
      }), n % 3 === 0 ? "#52807a" : "#477573", .8);
    }
    for (let i = 0; i < 160; i++) {
      const x = 4 + noise(i * 7) * 596;
      const y = 70 + noise(i * 3 + 2) * 320;
      ellipse(ctx, x, y, 1.2 + noise(i * 11), .7, "rgba(179,209,178,.23)");
    }
  }

  function river(ctx) {
    const shore = bank(1.13);
    const far = bank(1.32);
    shape(ctx, [...bank(1.09), ...bank(1.36).reverse()], "#567e73");
    shape(ctx, [...shore, ...far.slice().reverse()],
      fillGradient(ctx, [0, 335, 585, 318], [[0, "#7fb5ac"], [.58, "#638f91"], [1, "#65aba4"]]), "#789d88", 1.5);
    line(ctx, bank(1.17), "rgba(214,241,206,.35)", 2.2);
    line(ctx, bank(1.27), "rgba(214,241,206,.27)", 1.5);
    for (let i = 0; i < 28; i++) {
      const u = -.38 + noise(i + 500) * 1.65;
      const v = 1.16 + noise(i + 520) * .14;
      line(ctx, [project(u, v), project(u + .025 + noise(i + 532) * .06, v)], "#a1c1ac", 1);
    }
  }

  function trees(ctx, u, v, index) {
    const [x, y] = project(u, v);
    const size = 16 + noise(index + 9) * 16;
    const swatch = index % 3 === 0 ? ["#1d503f", "#5c9a65"] : ["#235746", "#74a879"];
    ellipse(ctx, x + 9, y + 3, size * .58, size * .18, "rgba(40,49,32,.40)");
    line(ctx, [[x, y + 1], [x - 1, y - size * .70]], "#65472f", 2.3);
    shape(ctx, [[x - size * .39, y - size * .23], [x - size * .17, y - size * .57], [x, y - size],
      [x + size * .20, y - size * .54], [x + size * .39, y - size * .23], [x, y - size * .14]], swatch[0], "#214b40");
    shape(ctx, [[x - size * .34, y - size * .27], [x, y - size * .95],
      [x - size * .03, y - size * .28]], swatch[1]);
    line(ctx, [[x - size * .14, y - size * .35], [x, y - size * .65], [x + size * .16, y - size * .34]], "#448568");
  }

  function terrain(ctx, design) {
    ctx.clearRect(0, 0, width, height);
    background(ctx);
    river(ctx);
    const corners = [project(0, 0), project(1, 0), project(1, 1), project(0, 1)];
    const lower = corners.map(([x, y]) => [x, y + 31]);
    const left = Array.from({length: 18}, (_, index) => project(0, index / 17));
    const right = Array.from({length: 18}, (_, index) => project(1, index / 17));
    shape(ctx, [corners[3], corners[2], lower[2], lower[3]], "#744d39", "#503d32", 1.4);
    shape(ctx, [...left, ...left.map(([x, y]) => [x, y + 31]).reverse()], "#916444", "#503d32", 1.4);
    for (let i = 1; i <= 3; i++) {
      line(ctx, [project(0, 0, -i * 7), project(0, .50, -i * 7 + 9), project(0, 1, -i * 7),
        project(.27, 1, -i * 7 - 1), project(.64, 1, -i * 7 + 2), project(1, 1, -i * 7)],
        ["#b17d55", "#754834", "#9b694e"][i - 1], 1.4);
    }
    shape(ctx, [...right, ...left.slice().reverse()], fillGradient(ctx, [142, 78, 334, 310], [[0, "#d5ad75"], [.62, "#bf9869"], [1, "#a57a56"]]), "#7e624b", 2);
    for (let i = 0; i < 26; i++) {
      const v = (i + .6) / 27;
      line(ctx, contour(v, .01, .99), i % 4 === 0 ? "#92684a" : "#b18057", i % 4 === 0 ? 1.45 : .85);
      if (i % 4 === 0) line(ctx, contour(v + .009, .01, .99), "#ddaf78", 1.1);
    }
    for (let i = 0; i < 230; i++) {
      const u = .014 + noise(i + 56) * .97;
      const v = .02 + noise(i + 411) * .96;
      const [x, y] = project(u, v);
      ellipse(ctx, x, y, 1 + noise(i + 909) * 2, .6, i % 3 ? "#dbb17a" : "#8f664f");
    }

    // Start the largest cover strip mid-slope so it interrupts the most visible rills.
    for (let j = 0; j < design.cover; j++) {
      const near = coverStarts[j];
      const far = near + 8 / 75;
      shape(ctx, [...contour(near, .23, .98), ...contour(far, .23, .98).reverse()], "#718b50", "#4e6f44", 1.5);
      for (let i = 0; i < 106; i++) {
        const [x, y] = project(.24 + noise(i + 907) * .73, near + noise(i + 182) * .096);
        line(ctx, [[x - 2, y], [x, y - 2 - noise(i + 176) * 4], [x + 2.8, y - 1]],
          i % 3 ? "#9db376" : "#516f47", 1.2);
      }
    }

    for (let j = 0; j < design.catch; j++) {
      const v = .93 - j * .07;
      shape(ctx, [...contour(v, .004, .997), ...contour(v + .062, .004, .997).reverse()], "#73955f", "#4e7153", 1.3);
      for (let i = 0; i < 65; i++) {
        const [x, y] = project(.01 + i * .015, v + noise(i + 32) * .064);
        line(ctx, [[x, y], [x - 2 + noise(i + 78) * 6, y - 4 - noise(i + 10) * 6],
          [x, y], [x - 5, y - 3]], i % 3 ? "#b5c687" : "#4e7752", 1.25);
      }
    }

    for (let row = design.trees - 1; row >= 0; row--) {
      const u = .037 + row * .067;
      line(ctx, [project(u, .02), project(u, .4), project(u, .765)], "#71864f", 12);
      for (let i = 0; i < 8; i++) trees(ctx, u + (noise(i + row * 10) - .5) * .019, .04 + i * .1, i + row * 8);
    }
  }

  function channel(lane, v) {
    const join = Math.max(0, (v - .74) / .44);
    const u = rillCenters[lane] * (1 - join) + .63 * join + Math.sin(v * 13 + lane * 3) * .023 * (1 - join);
    const point = project(u, v);
    point[1] += 20 * Math.min(1, Math.max(0, (v - 1) * 12));
    return point;
  }

  function airPoint(lane, t) {
    const u = -.28 + t * 1.43;
    const v = .13 + lane * .078 + .021 * Math.sin(t * Math.PI * 4 + lane);
    return project(u, v, 18 + lane * 1.1 + Math.sin(t * Math.PI) * 17);
  }

  const waterCourses = rillCenters.map((_, lane) => Array.from({length: 41}, (_, i) => channel(lane, .21 + i * .023)));
  const windCourses = Array.from({length: 7}, (_, lane) => Array.from({length: 30}, (_, i) => airPoint(lane, i / 29)));

  function fallingRain(ctx, time, amount) {
    for (let i = 0; i < amount; i++) {
      const u = .12 + noise(i + 154) * .76;
      const v = .12 + noise(i + 482) * .73;
      const fall = (time * 1.2 + noise(i + 45)) % 1;
      const lift = (1 - fall) * 110;
      const [x, y] = project(u, v, lift);
      line(ctx, [[x + 2, y - 8], [x, y]], "rgba(219,244,251,.44)", 1.5);
    }
  }

  function movingWater(ctx, time, values, catchCount) {
    const flow = Math.min(1, values.runoff / 40000);
    if (flow === 0) return;
    const cloudiness = Math.min(1, values.water / 2.5);
    const waterColor = "rgb(" + [108 + 73 * cloudiness, 202 - 31 * cloudiness, 202 - 61 * cloudiness].map(Math.round).join(",") + ")";
    for (const [lane, course] of waterCourses.entries()) {
      line(ctx, course, "#6c6f55", 2.9 + flow * 6);
      line(ctx, course, waterColor, 1.8 + flow * 5);
      for (let i = 0; i < 10; i++) {
        const t = (noise(i + lane * 16) + time * (.12 + flow * .13)) % 1;
        const v = .21 + t * .91;
        const [x, y] = channel(lane, v);
        const [afterX, afterY] = channel(lane, v + .02);
        line(ctx, [[x, y], [afterX, afterY]], i % 3 === 0 ? "#e4edd4" : "#bfdace", 1.3 + flow * 1.4);
        if (noise(i + lane * 3 + 10) < cloudiness) {
          const [grainX, grainY] = channel(lane, v + .025);
          ellipse(ctx, grainX + 1, grainY, 1.6, 1.3, "#9e7149");
        }
      }
    }
    const [x, y] = channel(2, 1.12);
    const silt = Math.min(1, values.sediment / 75);
    ellipse(ctx, x + 16 + 16 * silt, y - 1, 8 + 25 * silt, 1.5 + 5 * silt,
      "rgba(196,163,116," + (.51 * silt) + ")");
    for (let i = 0; i < 4; i++) {
      const size = (i * .27 + time * .55) % 1;
      ellipse(ctx, x + 5 + size * 32, y - size * 1.5, 3 + size * 18, 1 + size * 5, "rgba(205,233,218,.36)");
    }
    // Fine brown grains linger in the strip after the runoff passes through it.
    for (let i = 0; i < Math.ceil(values.caught); i++) {
      const from = .93 - (Math.floor(i / 3) % catchCount) * .07;
      const [grainX, grainY] = channel(i % 3, from + .05 * noise(i + 462));
      ellipse(ctx, grainX + (noise(i + 718) - .5) * 16, grainY + noise(i + 911) * 7, 1.5, 1, "#856344");
    }
  }

  function movingAir(ctx, time, wind, dust, treesCount) {
    if (wind === 0) return;
    // Air takes longer to travel the sheltered stretch after the first row.
    const shelter = 1 - .17 * treesCount;
    const edge = .25;
    const travel = edge + (1 - edge) / shelter;
    for (const [lane, ribbon] of windCourses.entries()) {
      line(ctx, ribbon.slice(0, 9), "rgba(234,248,230,.26)", 1.5);
      line(ctx, ribbon.slice(8), "rgba(234,248,230," + (.11 + .15 * shelter) + ")", 1.5);
      for (let i = 0; i < 3; i++) {
        const elapsed = (noise(lane * 4 + i) * travel + time * (.08 + wind / 240)) % travel;
        const t = elapsed < edge ? elapsed : edge + (elapsed - edge) * shelter;
        if (t > .94) continue;
        const length = t < edge ? .009 : .009 * shelter;
        const tail = Array.from({length: 7}, (_, j) => airPoint(lane, t + j * length));
        line(ctx, tail, "rgba(244,255,236,.68)", 1.8);
        if (i === 0) {
          const [x, y] = tail[6];
          line(ctx, [[x - 6, y - 3], [x, y], [x - 5, y + 4]], "#e7f4dd", 1.5);
        }
      }
    }
    const count = Math.round(dust * 1.25);
    for (let i = 0; i < count; i++) {
      const lane = i % 7;
      const t = (noise(i + 207) + time * (.069 + wind / 275) * shelter) % 1;
      const [x, y] = airPoint(lane, .30 + t * .67);
      const spread = (noise(i + 609) - .5) * (9 + t * 17);
      const fade = Math.min(1, t * 7, (1 - t) * 8);
      ctx.globalAlpha = fade * (.71 + noise(i + 98) * .28);
      ellipse(ctx, x, y + spread, 1.7 + noise(i + 33) * 2.7, 1 + noise(i + 42) * 1.6,
        i % 3 === 0 ? "#ffe2a2" : "#e9b97b");
    }
    ctx.globalAlpha = 1;
  }

  window.HillsideScene = class HillsideScene {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.base = document.createElement("canvas");
      this.baseCtx = this.base.getContext("2d");
    }

    update(design) {
      this.design = design;
      this.key = "";
    }

    draw(time, values, weather, flowView) {
      if (!this.ctx || !this.baseCtx || !this.design || !this.canvas.clientWidth) return;
      const pixels = Math.round(this.canvas.clientWidth * Math.min(devicePixelRatio, 2));
      const rows = Math.round(pixels * height / width);
      if (this.canvas.width !== pixels) {
        this.canvas.width = this.base.width = pixels;
        this.canvas.height = this.base.height = rows;
        this.key = "";
      } else if (this.base.width !== pixels || this.base.height !== rows) {
        this.base.width = pixels;
        this.base.height = rows;
        this.key = "";
      }
      if (!this.key) {
        this.baseCtx.setTransform(pixels / width, 0, 0, rows / height, 0, 0);
        terrain(this.baseCtx, this.design);
        this.key = true;
      }
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.drawImage(this.base, 0, 0);
      this.ctx.setTransform(pixels / width, 0, 0, rows / height, 0, 0);
      this.ctx.lineCap = "round";
      this.ctx.lineJoin = "round";
      if (flowView !== "air") movingWater(this.ctx, time, values, this.design.catch);
      if (flowView === "water") fallingRain(this.ctx, time, weather.rain);
      if (flowView !== "water") movingAir(this.ctx, time, weather.wind, values.dust, this.design.trees);
    }
  };
})();
