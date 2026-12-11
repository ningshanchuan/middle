(() => {
  "use strict";

  const byId = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const strips = ["cover", "trees", "catch"];
  const weatherKeys = ["rain", "wind"];
  const areaByStrip = {cover: 8, trees: 5, catch: 7};
  const bare = {cover: 0, trees: 0, catch: 0};
  const initial = {cover: 1, trees: 1, catch: 0};
  const defaultWeather = {rain: 30, wind: 30};
  const description = pair(
    document.querySelector('meta[name="description"]').content,
    "在坡地模型中比较覆盖带、防风林带和拦沙草带，减少土壤流失、入河泥沙和扬尘。"
  );
  const stripSteps = [0, 1, 2, 3];
  const weatherSteps = [0, 10, 20, 30, 40, 50];
  const fields = [
    {key: "soil", name: pair("Soil lost", "流失的土壤"), unit: pair("kilograms", "千克"), digits: 1},
    {key: "water", name: pair("Mud in runoff", "径流含沙量"), unit: pair("grams of sediment per liter", "克泥沙每升"), digits: 2},
    {key: "dust", name: pair("Airborne dust", "飞散的尘土"), unit: pair("kilograms", "千克"), digits: 1},
    {key: "area", name: pair("Croppable area", "可种庄稼的面积"), unit: pair("percent", "百分比"), digits: 0},
    {key: "runoff", name: pair("Runoff out", "流出的径流"), unit: pair("liters", "升"), digits: 0},
    {key: "sediment", name: pair("Sediment out", "入河的泥沙"), unit: pair("kilograms", "千克"), digits: 1},
    {key: "caught", name: pair("Sediment caught", "留下的泥沙"), unit: pair("kilograms", "千克"), digits: 1}
  ];
  const copy = {
    pause: pair("Pause motion", "暂停动态"),
    play: pair("Play motion", "播放动态"),
    noRunoff: pair("No runoff", "无径流"),
    default: pair("Save a design, then change B. Both plots always get the same wind and rain.", "先存下一个方案，再改动 B。两块坡地始终用同样的风雨条件。"),
    pinned: pair("B’s strips are now saved on A. Change B to compare a revision.", "已把 B 的保护带存到 A。改一改 B，就能比较两个方案。"),
    example: pair("Equal-area example loaded. Compare the dust and sediment readings.", "已载入耕地面积相同的两种方案。对比扬尘和径流含沙量。"),
    replay: pair("Restarted both animations with the current weather.", "已用当前风雨条件重放两块坡地的动态。"),
    reset: pair("Both plots are back to their starting layouts.", "两块坡地都已恢复初始设置。"),
    reference: pair("Reference A", "对照坡地 A"),
    design: pair("Design B", "设计坡地 B"),
    curriculum: pair("China geography, grade 8 · Natural resources", "中国地理八年级上册 · 中国的自然资源"),
    voice: pair("Read-aloud voice", "朗读声音"),
    star: pair("★ Your revision keeps enough crop area and cuts both dust and sediment per liter.", "★ 改进后的方案保留了足够的耕地，也减少了扬尘和每升径流的泥沙。"),
    noWeather: pair("Use rain and wind above 10 km/h to compare both kinds of erosion in this model.", "设定降雨，并将风速调到 10 千米/小时以上，就能对比模型中的两种侵蚀。")
  };

  function model(design, weather) {
    // Teaching coefficients for a 1 ha plot. One millimeter of rain on it is 10,000 L.
    const runoff = weather.rain * 800 * (1 - .10 * design.cover) * (1 - .10 * design.catch);
    const washed = weather.rain * 2 * (1 - .18 * design.cover);
    const caught = washed * .25 * design.catch;
    const sediment = washed - caught;
    const dust = Math.max(0, weather.wind - 10) * 2 * (1 - .12 * design.cover) * (1 - .23 * design.trees);
    return {
      runoff, sediment, caught, dust,
      soil: sediment + dust,
      water: runoff > 0 ? 1000 * sediment / runoff : null,
      area: 100 - strips.reduce((used, key) => used + design[key] * areaByStrip[key], 0)
    };
  }

  const rainfall = value => pair(value + " mm", value + " 毫米");
  const windSpeed = value => pair(value + " km/h", value + " 千米/小时");
  const stripValue = value => pair(value === 1 ? "1 strip" : value + " strips", value + " 道");
  const format = (value, digits, lang) => value.toLocaleString(lang === "zh" ? "zh-CN" : "en-US", {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  });
  const displayValue = (value, field, lang) => value === null
    ? copy.noRunoff[lang] : format(value, field.digits, lang) + (field.key === "area" ? "%" : "");
  const dustSummary = value => pair(format(value, 1, "en") + " kg of dust leaves B", "飘出 B 的尘土有 " + format(value, 1, "zh") + " 千克");
  const areaStatus = value => value >= 75
    ? pair("B leaves " + value + "% for crops and meets the land goal.", "设计 B 留下了 " + value + "% 的面积种庄稼，满足用地要求。")
    : pair("B leaves " + value + "% for crops. Free up some land to reach 75%.", "设计 B 留下了 " + value + "% 的面积种庄稼。腾出一些地，才能达到 75%。");

  const quizItem = (prompt, options, explanation) => ({
    q: pair(...prompt), options: options.map(option => pair(...option)), answer: 0, explain: pair(...explanation)
  });
  const quiz = [
    quizItem(["What carries the soil grains that make the stream look muddy?", "是什么把土粒带进小河，让河水变浑？"], [
      ["Runoff", "地表径流"], ["Wind above the field", "田地上方的风"], ["Plant roots", "植物的根"]
    ], ["Runoff is water that flows over the ground. It can carry loose soil as sediment.", "径流沿地面流动，把松散的土粒当作泥沙一起带走。"]),
    quizItem(["What is the main job of the windbreak in this hillside model?", "在坡地模型中，防风林带的主要作用是什么？"], [
      ["Slow wind so it lifts less loose soil", "让风变慢，少卷走一些土"], ["Catch sediment at the stream edge", "在河边拦下泥沙"], ["Increase the amount of rain", "增加降雨量"]
    ], ["The row of trees reduces wind speed downwind. Slower wind can carry less dust away.", "林带让背风一侧的风变慢，尘土也就不容易被卷走。"]),
    quizItem(["What can a catch strip do at the bottom of the slope?", "坡脚的拦沙草带能起什么作用？"], [
      ["Slow runoff so some sediment settles", "减慢径流，让部分泥沙沉下来"], ["Make the rain reach the top of the hill first", "让雨水先落到坡顶"], ["Turn airborne dust into clean water", "把空气中的尘土变成清水"]
    ], ["Dense grass slows the moving water. Some grains settle before the water reaches the stream.", "密草减慢水流。一些泥沙在水流入河前就沉了下来。"]),
    quizItem(["How can you test the effect of adding a strip of ground cover?", "怎样检验多加一道地表覆盖带的效果？"], [
      ["Keep the weather the same and change only the cover", "风雨条件不变，只改覆盖带"], ["Use heavier rain on the new design", "让新方案遇到更大的雨"], ["Add a windbreak and change the wind at the same time", "加上防风林，同时改变风速"]
    ], ["A fair comparison changes one feature and holds the other conditions steady.", "一次只改一个因素，其他条件保持一致，才能判断变化由什么引起。"]),
    quizItem(["Runoff carries 2,000 grams of sediment in 1,000 liters. What is its sediment concentration?", "1,000 升径流带走了 2,000 克泥沙。每升含多少克泥沙？"], [
      ["2 grams per liter", "2 克/升"], ["0.5 grams per liter", "0.5 克/升"], ["2,000 grams per liter", "2,000 克/升"]
    ], ["Divide the sediment mass by the water volume. Here, 2,000 divided by 1,000 is 2.", "用泥沙的质量除以水的体积。2,000 除以 1,000 等于 2。"]),
    quizItem(["A plot loses 30 kg of sediment to water and 12 kg as dust. How much soil leaves?", "一块坡地被水带走 30 千克泥沙，被风吹走 12 千克尘土。一共流失了多少土？"], [
      ["42 kg", "42 千克"], ["18 kg", "18 千克"], ["30 kg", "30 千克"]
    ], ["Both paths carry soil out of the plot. Add the sediment and dust masses.", "水和风都把土带出了坡地。把泥沙和尘土的质量相加。"]),
    quizItem(["A design must keep at least 75% for crops. Which choice meets that goal?", "方案至少要留 75% 的面积种庄稼。哪个方案满足要求？"], [
      ["One cover strip (8%) and two catch strips (14%)", "一道覆盖带（8%）和两道拦沙草带（14%）"],
      ["Three cover strips (24%) and one windbreak (5%)", "三道覆盖带（24%）和一道防风林带（5%）"],
      ["Two cover strips (16%) and two catch strips (14%)", "两道覆盖带（16%）和两道拦沙草带（14%）"]
    ], ["One cover strip and two grass strips use 22% of the plot. That leaves 78% for crops.", "一道覆盖带和两道草带合计占 22%，还剩 78% 的面积可以种庄稼。"]),
    quizItem(["Runoff from B has less sediment per liter. What does this reading support?", "B 的径流中，每升水含的泥沙更少。这能说明什么？"], [
      ["B’s runoff carries fewer grams of sediment in each liter", "B 每升径流带走的泥沙更少"],
      ["The stream water is safe to drink", "河水可以直接喝"],
      ["B always sends out less water", "B 流出的水量一定更少"]
    ], ["Concentration describes one liter. Check runoff volume for the total amount of water. Even clear stream water can carry germs.", "含沙量按每升水计算。要知道一共流出多少水，得看径流量。清澈的溪水也可能含有病菌。"])
  ];

  function clipRows(copies) {
    return copies.flatMap(text => ["en", "zh"].map(lang => [
      text[lang].replace(/[\p{Extended_Pictographic}★▶↺]/gu, "").trim(), lang
    ]));
  }

  const staticCopy = [...document.querySelectorAll(".slope-hero [data-zh], .slope-hero [data-zh-html], main [data-zh]")].map(element => {
    if (!element.dataset.zhHtml) return pair(element.textContent.trim(), element.dataset.zh);
    const template = document.createElement("template");
    template.innerHTML = element.dataset.zhHtml;
    return pair(element.textContent.trim(), template.content.textContent.trim());
  });
  const sections = [...document.querySelectorAll("[data-nav]")].map(element => pair(element.dataset.nav, element.dataset.navZh));
  const localizedAttributes = [
    ["[data-zh-label]", "aria-label", "zhLabel"], ["[data-zh-alt]", "alt", "zhAlt"]
  ].flatMap(([selector, attribute, dataKey]) =>
    [...document.querySelectorAll(selector)].map(element => ({
      element, attribute, text: pair(element.getAttribute(attribute), element.dataset[dataKey])
    }))
  );
  const layouts = stripSteps.flatMap(cover => stripSteps.flatMap(trees => stripSteps.map(caught => ({cover, trees, catch: caught}))));
  const possibleAreas = new Set(layouts.map(layout => model(layout, defaultWeather).area));
  const quizStates = Array.from({length: quiz.length + 1}, (_, count) => pair(
    Lab.UI.done.en.replace("{s}", count).replace("{t}", quiz.length),
    Lab.UI.done.zh.replace("{s}", count).replace("{t}", quiz.length)
  ));
  quiz.forEach((item, index) => {
    quizStates.push(pair(
      Lab.UI.q.en.replace("{n}", index + 1).replace("{t}", quiz.length),
      Lab.UI.q.zh.replace("{n}", index + 1).replace("{t}", quiz.length)
    ));
    quizStates.push(pair(Lab.UI.wrong.en + item.options[0].en, Lab.UI.wrong.zh + item.options[0].zh));
  });
  Lab.readAll(() => clipRows([
    ...staticCopy, ...sections, ...localizedAttributes.map(entry => entry.text), ...Object.values(copy),
    ...fields.flatMap(field => [field.name, field.unit]),
    ...weatherSteps.flatMap(value => [rainfall(value), windSpeed(value)]),
    ...stripSteps.flatMap(value => [stripValue(value), pair(String(value), String(value))]),
    ...Array.from(possibleAreas, areaStatus),
    ...quizStates, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
  ]));
  if (Lab.collectAll) {
    Lab.registerPool(clipRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    Lab.registerPool(() => {
      const texts = new Map();
      const add = (en, zh) => texts.set(en, pair(en, zh));
      for (const layout of layouts) {
        for (const rain of weatherSteps) {
          for (const wind of weatherSteps) {
            const result = model(layout, {rain, wind});
            for (const field of fields) {
              const value = result[field.key];
              add(displayValue(value, field, "en"), displayValue(value, field, "zh"));
            }
            const dust = dustSummary(result.dust);
            add(dust.en, dust.zh);
          }
        }
      }
      return clipRows([...texts.values()]);
    });
  }

  Lab.ready(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const scenes = ["a", "b"].map(key => new HillsideScene(byId("slope-" + key)));
    const inputs = Object.fromEntries([...strips, ...weatherKeys].map(key => [key, byId("slope-" + key)]));
    const setCopy = (id, text) => {
      const element = byId(id);
      const value = Lab.L(text);
      if (read(element) !== value) element.textContent = value;
    };
    const read = element => {
      const clone = element.cloneNode(true);
      clone.querySelectorAll("rt, rp").forEach(node => node.remove());
      return clone.textContent.trim();
    };
    const plots = document.querySelector(".slope-plots");
    const flowButtons = [...document.querySelectorAll("[data-flow]")];
    const plotButtons = [...document.querySelectorAll("[data-plot]")];
    const motion = byId("slope-motion");
    const replay = byId("slope-replay");
    let plotA = {...bare};
    let plotB = {...initial};
    let weather = {...defaultWeather};
    let values = [model(plotA, weather), model(plotB, weather)];
    let message = copy.default;
    let playing = true;
    let visible = false;
    let frameId = 0;
    let previousTime = null;
    let time = 0.8;

    function speechSummary(lang) {
      return values.map((plot, index) => {
        const start = (index === 0 ? copy.reference : copy.design)[lang];
        const delimiter = lang === "zh" ? "。" : ". ";
        const lines = fields.map(field => {
          const value = plot[field.key];
          const number = value === null ? "" : format(value, field.digits, lang);
          const amount = value === null ? copy.noRunoff[lang]
            : lang === "zh" && field.key === "area" ? "百分之" + number
            : [number, field.unit[lang]].join(lang === "zh" ? "" : " ");
          return field.name[lang] + (lang === "zh" ? "，" : ", ") + amount;
        });
        return [start, ...lines].join(delimiter) + delimiter.trim();
      });
    }

    function render() {
      strips.forEach(key => {
        byId("slope-" + key + "-value").textContent = plotB[key];
        inputs[key].setAttribute("aria-valuetext", Lab.L(stripValue(plotB[key])));
      });
      Object.entries({rain: rainfall(weather.rain), wind: windSpeed(weather.wind)}).forEach(([key, text]) => {
        setCopy("slope-" + key + "-value", text);
        inputs[key].setAttribute("aria-valuetext", Lab.L(text));
      });
      values.forEach((plot, i) => {
        const prefix = i === 0 ? "a-" : "b-";
        fields.forEach(field => { byId(prefix + field.key).textContent = displayValue(plot[field.key], field, Lab.lang); });
      });
      const design = values[1];
      const bareResult = model(bare, weather);
      const changed = strips.some(key => plotB[key] !== initial[key]);
      const needsWeather = bareResult.water === null || bareResult.dust === 0;
      const earnsStar = !needsWeather && changed && design.area >= 75 && design.water < bareResult.water && design.dust < bareResult.dust;
      setCopy("slope-area-status", areaStatus(design.area));
      setCopy("slope-star", needsWeather ? copy.noWeather : earnsStar ? copy.star : pair("", ""));
      setCopy("slope-hero-dust", dustSummary(design.dust));
      byId("slope-area-fill").style.width = design.area + "%";
      motion.hidden = replay.hidden = reduced.matches;
      setCopy("slope-motion", playing ? copy.pause : copy.play);
      setCopy("slope-feedback", message);
    }

    function draw() {
      scenes.forEach((scene, i) => scene.draw(time, values[i], weather, plots.dataset.flowView));
    }

    function step(now) {
      frameId = 0;
      const delta = previousTime === null ? 0 : (now - previousTime) * .001;
      previousTime = now;
      time += Math.min(delta, .06);
      draw();
      schedule();
    }

    function schedule() {
      const moving = playing && visible && !document.hidden && !reduced.matches;
      if (moving && !frameId) frameId = requestAnimationFrame(step);
      if (!moving) {
        cancelAnimationFrame(frameId);
        frameId = 0;
        previousTime = null;
      }
    }

    function refresh() {
      values = [model(plotA, weather), model(plotB, weather)];
      render();
      draw();
    }

    function setLayouts(a, b, conditions, next) {
      plotA = {...a};
      plotB = {...b};
      weather = {...conditions};
      Object.entries({...plotB, ...weather}).forEach(([key, value]) => { inputs[key].value = value; });
      scenes[0].update(plotA);
      scenes[1].update(plotB);
      time = .8;
      message = next;
      refresh();
    }

    function selectPlot(key) {
      plots.dataset.activePlot = key;
      plotButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.plot === key)));
      draw();
    }

    function selectFlow(key) {
      plots.dataset.flowView = key;
      flowButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.flow === key)));
      draw();
    }

    flowButtons.forEach(button => button.addEventListener("click", () => selectFlow(button.dataset.flow)));
    plotButtons.forEach(button => button.addEventListener("click", () => selectPlot(button.dataset.plot)));

    strips.forEach(key => inputs[key].addEventListener("input", event => {
      plotB[key] = Number(event.target.value);
      scenes[1].update(plotB);
      refresh();
      if (key === "trees") {
        if (plots.dataset.flowView === "water") selectFlow("air");
        selectPlot("b");
      }
    }));
    weatherKeys.forEach(key => inputs[key].addEventListener("input", event => {
      weather[key] = Number(event.target.value);
      refresh();
    }));
    byId("slope-pin").addEventListener("click", () => {
      plotA = {...plotB};
      scenes[0].update(plotA);
      message = copy.pinned;
      refresh();
    });
    byId("slope-reset").addEventListener("click", () => {
      setLayouts(bare, initial, defaultWeather, copy.reset);
      selectFlow("both");
      selectPlot("b");
    });
    byId("slope-example").addEventListener("click", () => {
      setLayouts({cover: 0, trees: 3, catch: 0}, {cover: 1, trees: 0, catch: 1}, defaultWeather, copy.example);
      selectFlow("both");
      selectPlot("b");
    });
    byId("slope-back").addEventListener("click", () => selectPlot("b"));
    replay.addEventListener("click", () => {
      time = .8;
      previousTime = null;
      playing = true;
      message = copy.replay;
      render();
      draw();
      schedule();
    });
    motion.addEventListener("click", () => {
      playing = !playing;
      render();
      schedule();
    });
    document.querySelectorAll("[data-selection]").forEach(exhibit => {
      const buttons = [...exhibit.querySelectorAll("[data-choice]")];
      const panels = [...exhibit.querySelectorAll("[data-panel]")];
      buttons.forEach(button => button.addEventListener("click", () => {
        const key = button.dataset.choice;
        exhibit.dataset.selection = key;
        buttons.forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
        panels.forEach(panel => { panel.hidden = panel.dataset.panel !== key; });
      }));
    });
    document.querySelectorAll(".slope-photo-toggle").forEach(button => button.addEventListener("click", () => {
      const marked = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(marked));
      button.closest(".slope-photo").toggleAttribute("data-marked", marked);
    }));

    byId("slope-listen").addEventListener("click", () => Lab.speak(speechSummary(Lab.lang).join(" ")));
    Lab.readAll(() => clipRows([
      pair(speechSummary("en").join(" "), speechSummary("zh").join(" ")),
      dustSummary(values[1].dust),
      ...values.flatMap(plot => fields.map(field => pair(
        displayValue(plot[field.key], field, "en"), displayValue(plot[field.key], field, "zh")
      )))
    ]));

    const quizHost = byId("slope-quiz");
    Lab.quiz(quizHost, quiz, {count: quiz.length, pool: quiz});
    const question = quizHost.querySelector(".qtext");
    const next = quizHost.querySelector(".qnext");
    const feedback = quizHost.querySelector(".feedback");
    const explanation = quizHost.querySelector(".explain");
    question.tabIndex = -1;
    feedback.id = "slope-quiz-feedback";
    explanation.id = "slope-quiz-explanation";
    quizHost.addEventListener("click", event => {
      if (event.target.closest(".opt") && !next.style.display) {
        next.setAttribute("aria-describedby", feedback.id + " " + explanation.id);
        next.focus();
      }
      if (event.target === next) {
        next.removeAttribute("aria-describedby");
        question.focus();
      }
    });
    Lab.onLang(() => {
      render();
      document.querySelector('meta[name="description"]').content = Lab.L(description);
      localizedAttributes.forEach(({element, attribute, text}) => element.setAttribute(attribute, Lab.L(text)));
      const voice = document.querySelector(".lab-voice");
      if (voice) {
        voice.title = Lab.L(copy.voice);
        voice.setAttribute("aria-label", voice.title);
      }
      const theme = document.querySelector(".lab-theme");
      if (theme) {
        theme.title = Lab.L(Lab.UI.theme);
        theme.setAttribute("aria-label", theme.title);
      }
      document.querySelectorAll(".lab-lang [data-lang]").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.lang === Lab.lang));
      });
      const footer = document.querySelector(".lab-footer p");
      if (footer) footer.textContent = Lab.L(copy.curriculum);
    });
    setLayouts(bare, initial, defaultWeather, copy.default);

    const sceneObserver = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    });
    sceneObserver.observe(plots);
    const sizeObserver = new ResizeObserver(draw);
    scenes.forEach(scene => sizeObserver.observe(scene.canvas));
    reduced.addEventListener("change", () => {
      render();
      draw();
      schedule();
    });
    document.addEventListener("visibilitychange", schedule);
  });
})();
