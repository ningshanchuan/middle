(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const bilingual = (en, zh) => ({en, zh});
  const t = Lab.L;
  const words = {
    pause: bilingual("Pause transition", "暂停切换"),
    play: bilingual("Play transition", "播放切换"),
    ruler: bilingual("Terminus close-up", "放大冰川末端"),
    whole: bilingual("Whole glacier", "显示整条冰川"),
    lost: bilingual("Ice gone", "冰面消失"),
    edge: bilingual("Some ice lost", "部分冰面消失"),
    ice: bilingual("Ice still present", "仍有冰面"),
    rock: bilingual("Outside the ice", "冰川范围之外"),
    lostText: bilingual("The entire square was inside the earlier outline and is outside the later one.", "整格位于早期边界内、晚期边界外。"),
    edgeText: bilingual("The traced outlines show some loss here. Count the square as an edge in the estimate.", "简化边界显示格内有冰面损失。估算时把它算作边缘格。"),
    iceText: bilingual("Ice still covers some or all of this square in the later map.", "在晚期地图上，冰仍覆盖这格的全部或一部分。"),
    rockText: bilingual("Both outlines leave this square outside the glacier.", "在两期地图上，这格都在冰川范围之外。"),
    first: bilingual("Some patches rose. Others lowered. The study estimated little average thinning in this period.", "这段时间有些地方升高，有些地方降低。研究估算的平均减薄量很小。"),
    second: bilingual("The ice surface fell at least 40 meters across a broad patch near the terminus.", "末端附近有一大片区域，冰面降低了至少 40 米。"),
    full: bilingual("The area near the terminus shows more thinning than many places farther uphill.", "末端附近比上坡的许多地方减薄得更多。"),
    cell: bilingual("Grid square", "方格"),
    flagged: bilingual("Edge flagged.", "已标记边缘格。"),
    flagRemoved: bilingual("Flag removed.", "已取消标记。"),
    flagsCleared: bilingual("Flags cleared.", "已清除标记。"),
    flagHelp: bilingual("Select an edge square to add a flag.", "选中边缘格后可添加标记。"),
    image: bilingual("Mapped surface elevation change on Laohugou Glacier No. 12", "老虎沟12号冰川的冰面高程变化图"),
    bars: bilingual("Mean ice thinning", "平均减薄厚度"),
    period: bilingual("Choose an observation period", "选择观测时段")
  };

  // Coordinates use the same plate for both years. The scale in Fig. 1B is
  // 240.8 plate units per 4 km. Small ice-free pockets are simplified here.
  const kmOnMap = 60.2;
  const oldOutline = [
    [321,353],[326,353],[332,357],[341,368],[346,373],[355,378],[362,388],[367,398],[371,411],
    [373,422],[372,430],[377,440],[389,448],[399,451],[407,458],[413,467],[416,481],[416,497],
    [419,508],[428,521],[441,538],[451,544],[456,553],[456,566],[467,582],[476,595],[476,606],
    [482,621],[483,643],[486,657],[488,668],[494,680],[503,681],[509,686],[512,698],[521,702],
    [529,698],[539,707],[540,719],[560,730],[580,721],[582,742],[581,755],[576,768],[567,776],
    [560,776],[567,788],[573,800],[567,813],[558,826],[554,838],[558,854],[561,874],[568,890],
    [556,895],[542,900],[524,904],[505,910],[490,907],[475,895],[465,889],[453,876],[441,867],
    [430,866],[418,872],[401,874],[385,871],[376,859],[369,853],[354,852],[338,853],[324,849],
    [307,849],[294,846],[284,838],[276,825],[268,812],[260,811],[251,805],[244,788],[239,773],
    [234,764],[241,746],[241,733],[248,717],[262,701],[273,686],[287,678],[292,669],[289,657],
    [290,638],[289,632],[301,632],[304,615],[304,591],[307,569],[309,551],[316,531],[322,515],
    [333,506],[346,497],[360,484],[361,480],[351,468],[339,454],[335,445],[334,429],[334,410],
    [331,397],[327,388],[320,377],[316,368],[316,360]
  ];
  const newOutline = [
    [326,371],[331,372],[337,375],[342,380],[346,386],[352,388],[356,392],[359,396],[366,402],
    [369,412],[370,427],[370,435],[377,444],[386,449],[399,450],[407,458],[409,469],[410,482],
    [410,503],[419,515],[429,530],[442,540],[454,549],[456,567],[468,583],[478,605],[481,622],
    [481,643],[485,663],[488,675],[507,686],[510,699],[521,702],[531,701],[539,707],[538,719],
    [556,727],[582,729],[580,743],[581,753],[576,770],[565,774],[560,774],[566,784],[568,800],
    [565,813],[558,827],[553,836],[554,855],[561,875],[565,886],[554,891],[538,898],[518,901],
    [503,908],[489,905],[474,895],[461,887],[452,877],[442,868],[429,866],[417,869],[400,873],
    [385,870],[377,859],[370,852],[352,852],[330,851],[302,847],[291,844],[282,832],[273,817],
    [264,809],[253,807],[248,792],[244,780],[236,768],[240,748],[242,730],[247,715],[261,696],
    [282,681],[294,673],[299,658],[291,645],[292,637],[303,644],[307,623],[306,604],[307,584],
    [311,560],[316,538],[324,517],[333,508],[342,503],[355,494],[365,482],[358,475],[344,460],
    [338,447],[335,430],[336,415],[334,403],[330,395],[329,389],[327,382]
  ];
  const oldRock = [[368,532],[381,529],[395,534],[412,547],[430,573],[445,604],[440,623],[427,635],[414,634],[395,637],[390,649],[405,659],[389,670],[375,661],[369,642],[362,628],[344,605],[346,580],[356,551]];
  const newRock = [[368,530],[380,527],[396,530],[412,544],[429,568],[442,599],[445,622],[440,637],[418,643],[419,655],[403,664],[390,671],[377,660],[367,643],[358,626],[346,612],[345,593],[352,569],[359,546]];
  const polygonPath = points => `M${points.map(p => p.join(" ")).join("L")}Z`;
  $("old-shape").setAttribute("d", polygonPath(oldOutline) + polygonPath(oldRock));
  $("new-shape").setAttribute("d", polygonPath(newOutline) + polygonPath(newRock));
  $("old-shape").setAttribute("fill-rule", "evenodd");
  $("new-shape").setAttribute("fill-rule", "evenodd");

  // Find the first edge crossing on the same straight part of the centerline.
  const lineStart = [309,332];
  const lineEnd = [343,398];
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const minus = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const vector = minus(lineEnd, lineStart);
  function terminus(outline) {
    const hits = outline.flatMap((p, index) => {
      const edge = minus(outline[(index + 1) % outline.length], p);
      const divisor = cross(vector, edge);
      if (!divisor) return [];
      const delta = minus(p, lineStart);
      const along = cross(delta, edge) / divisor;
      const across = cross(delta, vector) / divisor;
      return along >= 0 && along <= 1 && across >= 0 && across <= 1 ? [along] : [];
    });
    const first = Math.min(...hits);
    return lineStart.map((p, axis) => p + first * vector[axis]);
  }
  const earlier = terminus(oldOutline);
  const later = terminus(newOutline);
  const retreat = Math.hypot(...minus(later, earlier)) / kmOnMap;
  for (const [id, point] of [["ruler-old", earlier], ["ruler-new", later]]) {
    $(id).setAttribute("cx", point[0]);
    $(id).setAttribute("cy", point[1]);
  }
  $("ruler-segment").setAttribute("d", `M${earlier.join(" ")}L${later.join(" ")}`);

  const closeView = [240,342,212,151];
  const wideView = [188,342,422,570];
  const dates = [...document.querySelectorAll("[data-date]")];
  const range = $("date-blend");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const opacityLayers = ["old-ice", "new-ice", "old-edge", "new-edge", "old-stripes"].map($);
  const mapWindow = $("map-window");
  const dateLabels = [bilingual("1957 map", "1957 年地图"), bilingual("2015 map", "2015 年地图")];
  let blend = 0;
  let overlay = true;
  let measured = false;
  let wide = false;
  let playing = false;
  let frame = 0;
  let scrub = null;
  let renderKey;

  function renderDate() {
    const fraction = blend / 100;
    const old = 1 - fraction;
    const alphas = [old, fraction, overlay ? 1 : old, overlay ? 1 : fraction, overlay ? fraction : 0];
    opacityLayers.forEach((layer, index) => layer.setAttribute("opacity", alphas[index]));
    const shown = Math.round(blend);
    const key = `${Lab.lang}:${shown}:${overlay}`;
    if (renderKey === key && range.valueAsNumber === shown) return;
    renderKey = key;
    range.value = shown;
    $("date-status").value = `${shown}%`;
    range.setAttribute("aria-valuetext", t(bilingual(`2015 map visibility: ${shown}%`, `2015 年图层显示比例 ${shown}%`)));
    dates.forEach(button => button.setAttribute("aria-pressed", Number(button.dataset.date) === shown));
    $("area-old").classList.toggle("ql-current", shown < 100);
    $("area-new").classList.toggle("ql-current", shown > 0);
  }

  function renderControls() {
    for (const [id, active] of [["measure", measured], ["outline-compare", overlay], ["whole-map", wide]]) {
      $(id).setAttribute("aria-pressed", active);
    }
    $("outline-svg").setAttribute("viewBox", (wide ? wideView : closeView).join(" "));
    $("outline-stage").classList.toggle("whole", wide);
    mapWindow.setAttribute("visibility", wide ? "visible" : "hidden");
    $("map-scale").setAttribute("transform", wide ? "translate(213 876)" : "translate(252 475)");
    $("map-measure").hidden = !measured;
    $("ruler-note").hidden = !measured;
    $("ruler-marks").setAttribute("visibility", measured ? "visible" : "hidden");
    $("map-distance").value = t(bilingual(`≈ ${retreat.toFixed(1)} km`, `约 ${retreat.toFixed(1)} 千米`));
    $("whole-map").textContent = t(wide ? words.ruler : words.whole);
    $("play-label").textContent = t(playing ? words.pause : words.play);
    renderDate();
  }

  function stop() {
    cancelAnimationFrame(frame);
    playing = false;
    renderControls();
  }
  function start(delay = 0) {
    cancelAnimationFrame(frame);
    if (blend >= 100) blend = 0;
    playing = true;
    const startValue = blend;
    const duration = motion.matches ? 1 : 2800 * (1 - startValue / 100);
    const holdUntil = performance.now() + delay;
    function tick(now) {
      const progress = Math.min(1, Math.max(0, (now - holdUntil) / duration));
      const ease = progress * progress * (3 - 2 * progress);
      blend = startValue + (100 - startValue) * ease;
      renderDate();
      if (progress < 1) frame = requestAnimationFrame(tick);
      else stop();
    }
    renderControls();
    frame = requestAnimationFrame(tick);
  }
  function resetMap() {
    blend = 0;
    overlay = true;
    measured = false;
    wide = false;
    stop();
  }
  dates.forEach(button => button.addEventListener("click", () => {
    blend = Number(button.dataset.date);
    stop();
  }));
  function moveScrub(event) {
    const bounds = range.getBoundingClientRect();
    const trackStart = bounds.left + 11;
    const travel = Math.max(1, bounds.width - 22);
    blend = Math.round(Math.min(1, Math.max(0, (event.clientX - trackStart) / travel)) * 100);
    renderDate();
  }
  function cancelScrub() {
    if (!scrub) return;
    const {id, previous} = scrub;
    scrub = null;
    blend = previous;
    if (range.hasPointerCapture(id)) range.releasePointerCapture(id);
    renderDate();
  }
  range.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary || scrub) return;
    // Handle pointer previews here; the native range still handles keyboard and AT input.
    event.preventDefault();
    range.focus({preventScroll: true});
    stop();
    scrub = {id: event.pointerId, previous: blend};
    range.setPointerCapture(event.pointerId);
    moveScrub(event);
  });
  range.addEventListener("pointermove", event => {
    if (scrub?.id === event.pointerId) moveScrub(event);
  });
  range.addEventListener("pointerup", event => {
    if (scrub?.id !== event.pointerId) return;
    moveScrub(event);
    scrub = null;
  });
  for (const type of ["pointercancel", "lostpointercapture"]) {
    range.addEventListener(type, event => {
      if (scrub?.id === event.pointerId) cancelScrub();
    });
  }
  range.addEventListener("keydown", event => {
    if (!scrub) return;
    if (event.key === "Escape" || event.key.startsWith("Arrow") || ["Home", "End", "PageUp", "PageDown"].includes(event.key)) event.preventDefault();
    if (event.key === "Escape") cancelScrub();
  });
  range.addEventListener("blur", cancelScrub);
  range.addEventListener("input", () => {
    blend = range.valueAsNumber;
    stop();
  });
  $("outline-compare").addEventListener("click", () => {
    overlay = !overlay;
    if (!overlay) measured = false;
    stop();
  });
  $("measure").addEventListener("click", () => {
    measured = !measured;
    if (measured) {
      blend = 100;
      overlay = true;
      wide = false;
    }
    stop();
  });
  $("whole-map").addEventListener("click", () => {
    wide = !wide;
    stop();
  });
  $("toggle-play").addEventListener("click", () => playing ? stop() : start(motion.matches ? 400 : 0));
  $("replay").addEventListener("click", () => {
    resetMap();
    start(360);
  });
  $("outline-reset").addEventListener("click", resetMap);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    cancelScrub();
    if (playing) stop();
  });
  motion.addEventListener("change", () => { if (playing) stop(); });

  // Classify small squares only in the terminus window, using both outlines.
  const windowX = 310;
  const windowY = 347;
  const cols = 7;
  const rows = 6;
  const side = kmOnMap / 10;
  const flags = new Set();
  const typeNames = {lost: words.lost, edge: words.edge, ice: words.ice, rock: words.rock};
  const cellNotes = {lost: words.lostText, edge: words.edgeText, ice: words.iceText, rock: words.rockText};
  function clipAt(points, axis, limit, direction) {
    const inside = point => direction * (point[axis] - limit) >= 0;
    const intersection = (a, b) => {
      const fraction = (limit - a[axis]) / (b[axis] - a[axis]);
      return a.map((value, i) => value + fraction * (b[i] - value));
    };
    const clipped = [];
    for (let i = 0; i < points.length; i++) {
      const previous = points[(i + points.length - 1) % points.length];
      const current = points[i];
      if (inside(previous) !== inside(current)) clipped.push(intersection(previous, current));
      if (inside(current)) clipped.push(current);
    }
    return clipped;
  }
  function iceArea(outline, x, y) {
    const west = clipAt(outline, 0, x, 1);
    const east = clipAt(west, 0, x + side, -1);
    const north = clipAt(east, 1, y, 1);
    const cell = clipAt(north, 1, y + side, -1);
    const area = cell.reduce((sum, point, index) => sum + cross(point, cell[(index + 1) % cell.length]), 0);
    return Math.abs(area) / 2;
  }
  function cellType(col, row) {
    const x = windowX + col * side;
    const y = windowY + row * side;
    const before = iceArea(oldOutline, x, y);
    const after = iceArea(newOutline, x, y);
    const rounding = 1e-7;
    // The later mapped ice lies within the earlier ice in this close-up.
    if (before >= side * side - rounding && after <= rounding) return "lost";
    if (before - after > rounding) return "edge";
    return after > rounding ? "ice" : "rock";
  }
  const grid = $("grid-cells");
  const cells = [];
  let selected;
  let flagFeedback;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const name = String.fromCharCode(65 + col) + (row + 1);
      const button = document.createElement("button");
      const label = document.createElement("span");
      button.type = "button";
      button.dataset.readLive = "";
      label.textContent = name;
      button.append(label);
      const cell = {name, type: cellType(col, row), button, row, col};
      cells.push(cell);
      grid.append(button);
      button.addEventListener("click", () => {
        selected = cell;
        flagFeedback = null;
        renderGrid();
      });
      button.addEventListener("keydown", event => {
        const delta = {ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0]}[event.key];
        if (!delta) return;
        event.preventDefault();
        const next = cells.find(other => other.col === col + delta[0] && other.row === row + delta[1]);
        if (next) {
          selected = next;
          flagFeedback = null;
          renderGrid();
          next.button.focus();
        }
      });
    }
  }
  const firstEdge = cells.find(cell => cell.type === "edge") || cells[0];
  selected = firstEdge;
  const wholeLost = cells.filter(cell => cell.type === "lost").length;
  const edgeLost = cells.filter(cell => cell.type === "edge").length;
  const lowerArea = (wholeLost * .01).toFixed(2);
  const upperArea = ((wholeLost + edgeLost) * .01).toFixed(2);
  function renderGrid() {
    for (const cell of cells) {
      const flagged = flags.has(cell);
      cell.button.setAttribute("aria-pressed", cell === selected);
      cell.button.tabIndex = cell === selected ? 0 : -1;
      cell.button.classList.toggle("flagged", flagged);
      cell.button.setAttribute("aria-label", `${t(words.cell)} ${cell.name} · ${t(typeNames[cell.type])}${flagged ? ". " + t(words.flagged) : ""}`);
    }
    $("cell-name").value = selected.name;
    $("cell-name").setAttribute("aria-label", `${t(words.cell)} ${selected.name}`);
    $("cell-type").textContent = t(typeNames[selected.type]);
    $("cell-detail").textContent = t(cellNotes[selected.type]);
    $("mark-cell").disabled = selected.type !== "edge";
    $("mark-cell").setAttribute("aria-pressed", flags.has(selected));
    $("flag-note").textContent = t(flagFeedback || (selected.type !== "edge" ? words.flagHelp : null));
    $("lost-count").value = wholeLost;
    $("edge-count").value = edgeLost;
    $("flag-count").value = flags.size;
    const interval = `${lowerArea}–${upperArea}`;
    $("loss-range").value = t(bilingual(`${interval} km²`, `${interval} 平方千米`));
  }
  $("mark-cell").addEventListener("click", () => {
    if (selected.type !== "edge") return;
    if (flags.delete(selected)) flagFeedback = words.flagRemoved;
    else {
      flags.add(selected);
      flagFeedback = words.flagged;
    }
    renderGrid();
  });
  $("clear-grid").addEventListener("click", () => {
    flags.clear();
    selected = firstEdge;
    flagFeedback = words.flagsCleared;
    renderGrid();
  });

  const periodButtons = [...document.querySelectorAll("[data-period]")];
  const heightImages = [...document.querySelectorAll("[data-height]")];
  const bars = [...document.querySelectorAll(".ql-bar-row")];
  const heightNotes = [words.first, words.second, words.full];
  let period = 2;
  function renderHeight() {
    heightImages.forEach((img, index) => {
      img.hidden = index !== period;
      img.alt = `${t(words.image)} · ${periodButtons[index].textContent}`;
    });
    $("height-bars").setAttribute("aria-label", t(words.bars));
    $("periods").setAttribute("aria-label", t(words.period));
    $("height-note").textContent = t(heightNotes[period]);
    periodButtons.forEach((button, index) => {
      const active = index === period;
      const label = button.textContent;
      button.setAttribute("aria-pressed", active);
      button.setAttribute("aria-label", t(bilingual(label.replace("–", " to "), label.replace("–", " 年至 ") + " 年")));
      bars[index].classList.toggle("ql-current", active);
    });
  }
  periodButtons.forEach(button => button.addEventListener("click", () => {
    period = Number(button.dataset.period);
    renderHeight();
  }));

  const readValues = {
    outlines() {
      const area1957 = $("area-old").querySelector(".ql-area-value > span:last-child").textContent;
      const area2015 = $("area-new").querySelector(".ql-area-value > span:last-child").textContent;
      const loss = $("area-change").lastElementChild.textContent.slice(1);
      const estimate = retreat.toFixed(1);
      const area = bilingual(
        `The glacier covered ${area1957} square kilometers in 1957 and ${area2015} in 2015. It lost ${loss} square kilometers.`,
        `1957 年冰川面积是 ${area1957} 平方千米。2015 年是 ${area2015} 平方千米。面积减少了 ${loss} 平方千米。`
      );
      const distance = bilingual(`The mapped retreat is about ${estimate} kilometers.`, `从图上量得末端后退约 ${estimate} 千米。`);
      const current = t(bilingual(`The 2015 map is shown at ${range.value} percent.`, `2015 年图层显示比例为百分之 ${range.value}。`));
      return [current, t(area), measured ? t(distance) : ""].filter(Boolean).join(" ");
    },
    grid() {
      const squares = flags.size === 1 ? "square is" : "squares are";
      return t(bilingual(
        `Square ${selected.name}. ${wholeLost} squares lost all their ice. ${flags.size} of the ${edgeLost} edge ${squares} flagged. Estimated loss here is ${lowerArea} to ${upperArea} square kilometers.`,
        `当前方格 ${selected.name}。${wholeLost} 格失去了全部冰面。${edgeLost} 个边缘格中已标记 ${flags.size} 格。图中冰面损失约为 ${lowerArea} 至 ${upperArea} 平方千米。`
      ));
    },
    height() {
      const [begin, end] = periodButtons[period].textContent.split("–");
      const meters = parseFloat(bars[period].querySelector("output").textContent);
      return t(bilingual(
        `From ${begin} to ${end}, the estimated average thinning was ${meters} meters.`,
        `${begin} 年到 ${end} 年，冰川平均减薄约 ${meters} 米。`
      ));
    }
  };
  document.querySelectorAll("[data-read-values]").forEach(button => {
    button.hidden = !window.speechSynthesis;
    button.addEventListener("click", () => Lab.speak(readValues[button.dataset.readValues]()));
  });

  const quiz = [
    {
      q: bilingual("Where should you place both ends of a retreat measurement?", "量末端后退距离时，尺的两端应放在哪里？"),
      options: [bilingual("At the widest part of each outline", "两条边界各自最宽处"), bilingual("At the two edge crossings on one centerline", "同一条中心线与两期末端的交点"), bilingual("At the two highest points on the glacier", "冰川上的两个最高点")],
      answer: 1, explain: bilingual("One fixed line lets you compare the terminus positions on the same scale.", "沿同一条线，就能按同一比例尺比较两次末端的位置。")
    },
    {
      q: bilingual("What does a slider position between the two dates show?", "滑块停在两个年份之间时，图上显示的是什么？"),
      options: [bilingual("The glacier in 1989", "1989 年的冰川"), bilingual("A prediction of future ice cover", "未来冰面范围的预测"), bilingual("Two known outlines blended together", "两条已知边界叠加后的图像")],
      answer: 2, explain: bilingual("The slider changes the opacity of the two mapped outlines.", "滑块改变的是两期图层的可见度。")
    },
    {
      q: bilingual("What does 21.91 km² minus 20.37 km² measure?", "21.91 平方千米减去 20.37 平方千米，得到的是什么？"),
      options: [bilingual("The loss of mapped glacier area", "地图上冰川面积的减少量"), bilingual("The retreat distance of the terminus", "冰川末端后退的距离"), bilingual("The drop in average ice height", "冰面平均降低的高度")],
      answer: 0, explain: bilingual("Square kilometers measure the ice-covered area as seen from above.", "平方千米用来表示从上方看到的冰川覆盖面积。")
    },
    {
      q: bilingual("An outline cuts through a 100-meter grid square. How should you count possible ice loss?", "边界穿过一个边长 100 米的格子，怎样估算其中冰面可能减少的面积？"),
      options: [bilingual("Count two full squares", "按两个整格计算"), bilingual("Flag the edge and give a range", "标记边缘格，用范围表示"), bilingual("Record an exact loss of one full square", "记为恰好减少一整格")],
      answer: 1, explain: bilingual("Part of the square may have lost ice. One full square gives an upper bound.", "方格内可能只有一部分失去冰面。一整格可作为上限。")
    },
    {
      q: bilingual("Ice covers a point on both maps. What can still change there?", "同一地点在两期地图上都被冰覆盖。那里仍可能发生什么变化？"),
      options: [bilingual("The two map years", "地图的两个年份"), bilingual("The size of a grid square", "方格的面积"), bilingual("The height of the ice surface", "冰面的高程")],
      answer: 2, explain: bilingual("Ice can thin while it still covers the ground below.", "冰面可以降低，下面的地面仍有冰覆盖。")
    },
    {
      q: bilingual("Which evidence would help check for a change in summer river flow?", "哪项资料有助于检验河流夏季流量是否发生变化？"),
      options: [bilingual("Summer readings from the same river gauge", "同一水文站的夏季流量记录"), bilingual("One glacier photo taken in winter", "一张冬季冰川照片"), bilingual("A single measurement of glacier area", "一次冰川面积测量")],
      answer: 0, explain: bilingual("The gauge measures how much water flows past a point each second. Rain and snowmelt records help explain changes.", "水文站记录每秒流过同一地点的水量。降雨和融雪资料有助于解释变化。")
    },
    {
      q: bilingual("Which group stores most of Earth’s freshwater?", "地球上大部分淡水储存在哪里？"),
      options: [bilingual("Rivers and lakes", "河流和湖泊"), bilingual("Glaciers, ice caps, and permanent snow", "冰川、冰盖和常年积雪"), bilingual("Fresh groundwater", "淡地下水")],
      answer: 1, explain: bilingual("About 68.7% of Earth’s freshwater is stored in ice and permanent snow.", "地球上约 68.7% 的淡水储存在冰体和常年积雪中。")
    }
  ];

  const readPairs = items => items.flatMap(item => [[item.en, "en"], [item.zh, "zh"]]);
  const readGroup = labels => bilingual(labels.map(label => label.en).join(" · "), labels.map(label => label.zh).join(" · "));
  Lab.ready(() => {
    const quizBox = $("quizbox");
    Lab.quiz(quizBox, quiz, {count: quiz.length});
    const quizQuestion = quizBox.querySelector(".qtext");
    const quizFeedback = quizBox.querySelector(".feedback");
    const quizNext = quizBox.querySelector(".qnext");
    quizQuestion.tabIndex = -1;
    quizFeedback.setAttribute("role", "status");
    quizBox.addEventListener("click", event => {
      if (event.target.closest(".opt")) quizNext.focus();
      if (event.target === quizNext) quizQuestion.focus();
    });

    // Visible prose uses Lab.blockTexts. Include controls, hidden copy and states
    // that one visit cannot collect. Slider values and counts use browser speech.
    const pairFor = el => bilingual(el.dataset.en ?? el.textContent, el.dataset.zh);
    const getPairs = selector => [...document.querySelectorAll(selector)].map(pairFor);
    const controlGroups = [
      readGroup(getPairs(".ql-eyebrow, .ql-place [data-zh], #scale-text, .ql-compass [data-zh], #map-measure [data-zh], .ql-height-pin")),
      readGroup([...getPairs(".ql-console :is(button,label)[data-zh]"), words.pause, words.play, words.ruler]),
      readGroup(getPairs(".ql-grid-report button[data-zh]")),
      readGroup([...getPairs("summary[data-zh]"), Lab.UI.right, Lab.UI.wrong, Lab.UI.nextQ, Lab.UI.again])
    ];
    const additional = getPairs("#ruler-note, details p[data-zh], .ql-evidence .ql-credit a[data-zh], .ql-water a[data-zh]");
    const fixedReadings = [
      bilingual("1957, 21.91 square kilometers. 2015, 20.37 square kilometers. Area change, minus 1.54 square kilometers.", "1957 年，21.91 平方千米。2015 年，20.37 平方千米。面积变化，负 1.54 平方千米。"),
      bilingual("1957 to 1989, 0.39 meters. 1989 to 2015, 16.89 meters. 1957 to 2015, 17.23 meters.", "1957 年至 1989 年，0.39 米。1989 年至 2015 年，16.89 米。1957 年至 2015 年，17.23 米。")
    ];
    const cellStates = Object.keys(typeNames).map(key => bilingual(
      `${typeNames[key].en} ${cellNotes[key].en}`,
      `${typeNames[key].zh} ${cellNotes[key].zh}`
    ));
    Lab.readAll(() => readPairs([
      ...additional, ...controlGroups, ...fixedReadings, ...cellStates, ...heightNotes,
      words.flagged, words.flagRemoved, words.flagsCleared, words.flagHelp
    ]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readPairs(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
    Lab.onLang(() => {
      dates.forEach((button, index) => button.setAttribute("aria-label", t(dateLabels[index])));
      renderControls();
      renderGrid();
      renderHeight();
    });
    if (!motion.matches && !Lab.collectAll && !document.hidden) {
      if (!("IntersectionObserver" in window)) {
        start(350);
        return;
      }
      let pendingIntro = true;
      const skipIntro = () => { pendingIntro = false; };
      $("outline-map").closest(".ql-exhibit").addEventListener("click", skipIntro, {capture: true});
      range.addEventListener("pointerdown", skipIntro);
      range.addEventListener("input", skipIntro);
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && pendingIntro && !document.hidden && !motion.matches) {
          skipIntro();
          start(350);
        } else if (!entry.isIntersecting && playing) stop();
      }, {threshold: .15});
      observer.observe($("outline-map"));
    }
  });
})();
