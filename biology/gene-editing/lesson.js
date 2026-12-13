(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const strings = [];
  const words = (en, zh) => {
    const label = pair(en, zh);
    strings.push(label);
    return label;
  };
  const setText = (id, label) => {
    const el = $(id);
    const text = label ? Lab.L(label) : "";
    if (el.textContent !== text) el.textContent = text;
  };
  const selectButton = (host, key, value) => {
    $(host).querySelectorAll(`button[data-${key}]`).forEach(button => {
      button.setAttribute("aria-pressed", String(button.getAttribute(`data-${key}`) === value));
    });
  };
  const followButtons = (host, key, choose) => {
    $(host).addEventListener("click", event => {
      const button = event.target.closest(`button[data-${key}]`);
      if (button) choose(button.getAttribute(`data-${key}`));
    });
  };

  const hero = {
    phase: 0,
    playing: !matchMedia("(prefers-reduced-motion: reduce)").matches
  };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const phases = [
    {
      title: words("1 / 3 · Match", "1 / 3 · 配对"),
      note: words("Guide RNA pairs with the target. Watch the glowing spot on DNA.", "向导 RNA 与目标配对。留意 DNA 上发亮的一处。")
    },
    {
      title: words("2 / 3 · Cut", "2 / 3 · 剪开"),
      note: words("Cas9 cuts both strands. Watch the two ends pull apart.", "Cas9 切断 DNA 双链。看看两边的断口怎样分开。")
    },
    {
      title: words("3 / 3 · Repair", "3 / 3 · 修复"),
      note: words("The cell joins the DNA again. The gold patch shows a model edit.", "细胞重新接好 DNA。金色的一段表示模型中的编辑。")
    }
  ];
  const pauseLabel = words("Pause", "暂停");
  const playLabel = words("Play", "播放");
  let heroVisible = true;
  let heroTimer;

  function drawStrand() {
    for (let side = 0; side < 2; side++) {
      const half = document.createElement("div");
      half.className = "strand-half";
      for (let i = 0; i < 18; i++) {
        const turn = (side * 18 + i - 17.5) * .38;
        const depth = Math.cos(turn);
        const bar = document.createElement("i");
        bar.style.setProperty("--x", `${(i + .5) / 18 * 100}%`);
        bar.style.setProperty("--span", `${10 + Math.abs(Math.sin(turn)) * 60}%`);
        bar.style.setProperty("--dot", `${6 + Math.abs(depth) * 6}px`);
        bar.style.setProperty("--opacity", .48 + .5 * Math.abs(depth));
        if (Math.sin(turn) < 0) bar.classList.add("strand-flipped");
        if ((side === 0 && i >= 15) || (side === 1 && i <= 2)) bar.classList.add("strand-target");
        half.append(bar);
      }
      $("molecular-strand").append(half);
    }
  }

  function renderHero() {
    const phase = phases[hero.phase];
    $("molecular-stage").dataset.phase = hero.phase;
    $("hero-step").value = hero.phase;
    $("hero-step").setAttribute("aria-valuetext", Lab.L(phase.title));
    setText("hero-readout", phase.title);
    setText("hero-note", phase.note);
    setText("hero-toggle", hero.playing ? pauseLabel : playLabel);
  }

  function syncHeroTimer() {
    clearInterval(heroTimer);
    if (hero.playing && heroVisible && !document.hidden) {
      heroTimer = setInterval(() => {
        // A focused slider stays still while a student reads or uses it.
        if (document.activeElement === $("hero-step")) return;
        hero.phase = (hero.phase + 1) % phases.length;
        renderHero();
      }, 2300);
    }
  }

  drawStrand();
  $("hero-step").addEventListener("input", event => {
    hero.phase = Number(event.target.value);
    hero.playing = false;
    renderHero();
    syncHeroTimer();
  });
  $("hero-toggle").addEventListener("click", () => {
    hero.playing = !hero.playing;
    if (hero.playing) hero.phase = (hero.phase + 1) % phases.length;
    renderHero();
    syncHeroTimer();
  });
  reducedMotion.addEventListener("change", event => {
    if (event.matches) hero.playing = false;
    renderHero();
    syncHeroTimer();
  });
  if ("IntersectionObserver" in window) {
    const watcher = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      syncHeroTimer();
    });
    watcher.observe($("molecular-stage"));
  }
  document.addEventListener("visibilitychange", syncHeroTimer);
  syncHeroTimer();

  const shapeNames = [
    words("circle", "圆形"), words("diamond", "菱形"), words("triangle", "三角形"),
    words("cross", "十字形"), words("square", "正方形")
  ];
  function renderTiles(host, pattern, mark = [], warning = false, moving = false) {
    const tiles = pattern.map((shape, index) => {
      const tile = document.createElement("span");
      tile.className = "tile";
      tile.dataset.shape = shape;
      tile.setAttribute("aria-hidden", "true");
      tile.classList.toggle(warning ? "off" : "edited", mark.includes(index));
      tile.classList.toggle("changed", moving);
      return tile;
    });
    $(host).replaceChildren(...tiles);
  }
  function describePattern(host, pattern) {
    const el = $(host);
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", pattern.map(shape => Lab.L(shapeNames[shape] || emptyTile)).join(Lab.lang === "zh" ? "、" : ", "));
  }
  const emptyTile = words("gap", "空位");

  const guides = [[0, 1, 2, 3, 0], [0, 1, 2, 3, 4]];
  const sites = [
    { pattern: [0, 2, 2, 3, 0], pam: true },
    { pattern: guides[0], pam: false },
    { pattern: guides[0], pam: true },
    { pattern: guides[1], pam: true }
  ];
  const locations = sites.map((_, i) => words(`Window ${i + 1} of ${sites.length}`, `第 ${i + 1} 窗，共 ${sites.length} 窗`));
  const huntCopy = {
    miss: words("A dashed tile marks a mismatch. Slide to the next window.", "虚线框标出一处不同。滑到下一窗看看。"),
    noPam: words("The shapes pair up here. This spot has no PAM flag.", "图形配上了。这里没有 PAM 小旗。"),
    cut: words("The pattern and flag match. Cas9 cuts here. Try a repair below.", "图形配上了，也有小旗。Cas9 在这里剪开。接下来试试修补。"),
    flag: words("PAM flag present", "有 PAM 小旗"),
    noFlag: words("PAM flag absent", "没有 PAM 小旗"),
    award: words("Both repairs explored", "两种修复都探索过了")
  };
  const repairs = {
    waiting: words("Slide to a matching window with a flag to start repairing.", "滑到图形匹配且有小旗的一窗，再开始修补。"),
    idle: words("DNA cut · Choose how the model cell repairs it.", "DNA 已剪开 · 试试让模型细胞修补。"),
    join: words("One tile is lost. The toy lamp stays off.", "少了一块，玩具灯没亮。"),
    copy: words("The copied patch restores the missing tile. The toy lamp lights up.", "照样板补回缺的一块，玩具灯亮了。")
  };
  const hunt = { guide: 0, site: 0, repair: null, tried: new Set() };

  function renderHunt(moving = false) {
    const site = sites[hunt.site];
    const guide = guides[hunt.guide];
    const mismatches = site.pattern.flatMap((shape, i) => shape === guide[i] ? [] : [i]);
    const cut = !mismatches.length && site.pam;
    const location = locations[hunt.site];
    renderTiles("guide-strip", guide);
    renderTiles("dna-strip", site.pattern, mismatches, true, moving);
    describePattern("guide-strip", guide);
    describePattern("dna-strip", site.pattern);
    $("pam").className = `pam ${site.pam ? "flag" : "no-flag"}`;
    $("pam").setAttribute("role", "img");
    $("pam").setAttribute("aria-label", Lab.L(site.pam ? huntCopy.flag : huntCopy.noFlag));
    $("scope").classList.toggle("snipped", cut);
    $("hunt-position").value = hunt.site + 1;
    $("hunt-position").setAttribute("aria-valuetext", Lab.L(location));
    $("next-guide").setAttribute("aria-pressed", String(hunt.guide === 1));
    setText("hunt-window", location);
    setText("hunt-feedback", mismatches.length ? huntCopy.miss : cut ? huntCopy.cut : huntCopy.noPam);
    const repair = cut ? hunt.repair || "idle" : "waiting";
    $("repair-display").dataset.result = repair;
    for (const button of $("repair-choices").querySelectorAll("button")) {
      button.setAttribute("aria-disabled", String(!cut));
    }
    selectButton("repair-choices", "repair", hunt.repair);
    setText("lamp-status", repairs[repair]);
    setText("hunt-award", hunt.tried.size === 2 ? huntCopy.award : null);
  }

  $("hunt-position").addEventListener("input", event => {
    const next = Number(event.target.value) - 1;
    $("dna-strip").style.setProperty("--scan-from", next > hunt.site ? "12px" : "-12px");
    Object.assign(hunt, { site: next, repair: null });
    renderHunt(true);
  });
  $("hunt-reset").addEventListener("click", () => {
    Object.assign(hunt, { guide: 0, site: 0, repair: null });
    hunt.tried.clear();
    renderHunt();
  });
  $("next-guide").addEventListener("click", () => {
    hunt.guide = 1 - hunt.guide;
    hunt.repair = null;
    renderHunt(true);
  });
  followButtons("repair-choices", "repair", repair => {
    if (!$("scope").classList.contains("snipped")) return;
    hunt.repair = repair;
    hunt.tried.add(repair);
    renderHunt();
  });

  const oxygenLevels = Array.from({ length: 21 }, (_, i) => words(`${i * 5}%`, `${i * 5}%`));
  const bloodLabels = {
    fibers: words("Fibers form in the model. The red cell bends into a crescent.", "模型中的分子聚成纤维，红细胞弯成镰刀形。"),
    apart: words("The molecules stay apart at this oxygen level. The cell stays rounded.", "在这个氧气水平下，分子保持分散，细胞仍是圆盘状。"),
    usual: words("With the usual letter, molecules stay apart and the cell stays rounded.", "换成常见字母后，分子保持分散，红细胞仍是圆盘状。")
  };
  const blood = { version: "variant", oxygen: 25 };
  function renderBlood() {
    const strength = blood.version === "variant" ? Math.max(0, (60 - blood.oxygen) / 60) : 0;
    const readout = blood.version === "usual" ? bloodLabels.usual : strength > .12 ? bloodLabels.fibers : bloodLabels.apart;
    $("blood-scene").style.setProperty("--fiber", strength);
    $("blood-scene").setAttribute("aria-label", Lab.L(readout));
    $("blood-oxygen").value = blood.oxygen;
    setText("blood-level", oxygenLevels[blood.oxygen / 5]);
    setText("blood-feedback", readout);
    selectButton("blood-compare", "blood", blood.version);
  }
  $("blood-oxygen").addEventListener("input", event => {
    blood.oxygen = Number(event.target.value);
    renderBlood();
  });
  followButtons("blood-compare", "blood", version => {
    blood.version = version;
    renderBlood();
  });
  $("blood-reset").addEventListener("click", () => {
    Object.assign(blood, { version: "variant", oxygen: 25 });
    renderBlood();
  });

  const original = [0, 1, 2, 3];
  const tools = {
    original: {
      pattern: original, edited: [],
      caption: words("Each row starts with the same four tiles.", "左右两组各有四块相同的图形。")
    },
    cut: {
      pattern: [0, "empty", 2, 3], edited: [1],
      caption: words("A gap shows where one tile went missing during repair.", "虚线框里的空位表示修复时少了一块。")
    },
    base: {
      pattern: [0, 4, 2, 3], edited: [1],
      caption: words("The pen swaps one tile. The diamond becomes a square.", "笔换掉一块图形：菱形变成了正方形。")
    },
    prime: {
      pattern: [0, 1, 4, 0, 2, 3], edited: [2, 3],
      caption: words("The roller adds two tiles, a square and a circle.", "滚轮加进两块：一个正方形和一个圆形。")
    }
  };
  let appliedTool = "prime";
  function renderTool(moving = false) {
    const tool = tools[appliedTool];
    selectButton("tool-choices", "tool", appliedTool);
    renderTiles("tool-before", original);
    renderTiles("tool-after", tool.pattern, tool.edited, false, moving);
    describePattern("tool-before", original);
    describePattern("tool-after", tool.pattern);
    setText("tool-caption", tool.caption);
  }
  followButtons("tool-choices", "tool", tool => {
    appliedTool = tool;
    renderTool(true);
  });
  $("tool-reset").addEventListener("click", () => {
    appliedTool = "original";
    renderTool();
  });

  const caseCaptions = {
    medicine: [
      words("Model before treatment · Many cells are curved.", "治疗前的模型 · 很多细胞呈镰刀形。"),
      words("Model after treatment · Fewer cells are curved.", "治疗后的模型 · 镰刀形的细胞变少了。")
    ],
    wheat: [
      words("Model before editing · White spots mark mildew on the leaves.", "编辑前的模型 · 叶片上的白斑表示白粉病。"),
      words("Model after editing · The resistant leaves show fewer spots.", "编辑后的模型 · 抗病小麦叶片上的白斑少了。")
    ],
    research: [
      words("Model before editing · Both dishes start under the same conditions.", "编辑前的模型 · 两碟细胞起初条件相同。"),
      words("Model after editing · Spots change in the edited dish on the right.", "编辑后的模型 · 右碟做过编辑，里面的斑点变了。")
    ]
  };
  let caseKey = "medicine";
  let caseEdited = true;
  let ethicsKey = "patient";

  function selectView(id, value) {
    for (const panel of $(id).children) {
      const current = panel.dataset.view === value;
      panel.inert = !current;
      panel.setAttribute("aria-hidden", String(!current));
    }
  }

  function renderCase() {
    $("case-exhibit").dataset.caseScene = caseKey;
    $("case-exhibit").dataset.revealed = String(caseEdited);
    setText("case-caption", caseCaptions[caseKey][Number(caseEdited)]);
    selectButton("case-choices", "case", caseKey);
    selectButton("case-compare", "edited", String(caseEdited));
    selectView("case-notes", caseKey);
  }

  function renderEthics() {
    $("impact-chart").dataset.impact = ethicsKey;
    selectButton("ethics-choices", "ethics", ethicsKey);
    selectView("ethics-notes", ethicsKey);
  }

  followButtons("case-choices", "case", key => {
    caseKey = key;
    renderCase();
  });
  followButtons("case-compare", "edited", value => {
    caseEdited = value === "true";
    renderCase();
  });
  followButtons("ethics-choices", "ethics", key => {
    ethicsKey = key;
    renderEthics();
  });

  const images = [
    {
      host: "blood-photo", file: "red-blood-cells.jpg",
      caption: words("Find a crescent among the round red cells.", "在圆盘状红细胞之间找找镰刀形的红细胞。"),
      kind: words("Blood under a microscope", "显微镜下的血细胞"),
      alt: words("Pink round cells surround long, crescent-shaped cells.", "粉红色圆盘状细胞之间有细长的镰刀形细胞。"),
      credit: "Gregory Kato",
      page: "https://commons.wikimedia.org/wiki/File:Red_Blood_Cells_in_Sickle_Cell_Disease.jpg"
    },
    {
      host: "cas9-photo", file: "cas9.png",
      caption: words("Spot the orange guide and gold DNA beside the white Cas9 protein.", "在白色 Cas9 蛋白质旁找找橙色向导和金色 DNA。"),
      kind: words("Molecular structure model", "分子结构模型"),
      alt: words("Orange guide RNA and gold DNA run through the large white Cas9 structure.", "橙色向导 RNA 和金色 DNA 穿过白色的 Cas9 蛋白质。"),
      credit: "Thomas Splettstoesser",
      note: pair("Resized by Wikimedia Commons", "由维基共享资源缩放"),
      page: "https://commons.wikimedia.org/wiki/File:Cas9_5AXW_plain.png"
    }
  ];
  const photoOpen = words("Enlarge image", "放大图片");
  const photoSource = pair("Wikimedia Commons", "维基共享资源");
  const description = words("Find a target, compare DNA repairs, and explore real uses of gene editing.", "寻找目标，比较 DNA 修复结果，再探索基因编辑的真实应用。");
  const voiceLabel = words("Read-aloud voice", "朗读声音");
  const curriculumLabel = words("Biology enrichment · DNA, heredity, and biotechnology", "生物学拓展 · DNA、遗传与生物技术");
  const imageUnavailable = words("Image unavailable. Open the source to see it.", "图片暂时无法加载。可以打开来源页面查看。");
  const licenseUrl = "https://creativecommons.org/licenses/by-sa/4.0/";
  const dialog = $("specimen-dialog");
  let currentImage = null;
  let opener = null;

  function renderCredit(host, image) {
    host.replaceChildren(image.credit, " · ");
    for (const [href, label, join] of [[licenseUrl, "CC BY-SA 4.0", " · "], [image.page, Lab.L(photoSource), ""]]) {
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      host.append(link, join);
    }
    if (image.note) {
      host.append(" · ");
      const note = document.createElement("span");
      note.className = "credit-note";
      note.textContent = Lab.L(image.note);
      host.append(note);
    }
  }
  function showImage(image, button) {
    if (button.getAttribute("aria-disabled") === "true") return;
    currentImage = image;
    opener = button;
    renderImageDialog();
    dialog.showModal();
  }
  function renderImageDialog() {
    if (!currentImage) return;
    const image = $("specimen-image");
    const src = `gene-editing/${currentImage.file}`;
    if (image.getAttribute("src") !== src) {
      image.hidden = false;
      image.src = src;
    }
    image.alt = Lab.L(currentImage.alt);
    setText("specimen-title", currentImage.kind);
    setText("specimen-caption", image.hidden ? imageUnavailable : currentImage.caption);
    renderCredit($("specimen-credit"), currentImage);
  }
  $("specimen-close").addEventListener("click", () => dialog.close());
  $("specimen-image").addEventListener("error", event => {
    event.target.hidden = true;
    setText("specimen-caption", imageUnavailable);
  });
  dialog.addEventListener("close", () => {
    opener?.focus({ preventScroll: true });
    currentImage = null;
    opener = null;
  });
  function renderImages() {
    images.forEach(image => {
      const host = $(image.host);
      if (!host.firstElementChild) {
        host.innerHTML = `<div class="specimen-view">
          <h3></h3>
          <figure class="specimen-figure">
            <button class="specimen-preview" type="button"><img alt="" loading="lazy"><span aria-hidden="true">＋</span></button>
            <figcaption></figcaption>
          </figure>
          <p class="image-credit" data-noread></p>
        </div>`;
        const preview = host.querySelector("button");
        const img = host.querySelector("img");
        preview.addEventListener("click", () => showImage(image, preview));
        img.addEventListener("error", () => {
          preview.setAttribute("aria-disabled", "true");
          renderImages();
        });
        img.src = `gene-editing/${image.file}`;
      }
      const button = host.querySelector("button");
      const unavailable = button.getAttribute("aria-disabled") === "true";
      button.setAttribute("aria-label", unavailable ? Lab.L(imageUnavailable) : `${Lab.L(photoOpen)} · ${Lab.L(image.kind)}`);
      host.querySelector("img").alt = Lab.L(image.alt);
      host.querySelector("h3").textContent = Lab.L(image.kind);
      host.querySelector("figcaption").textContent = Lab.L(unavailable ? imageUnavailable : image.caption);
      renderCredit(host.querySelector(".image-credit"), image);
    });
    renderImageDialog();
  }

  const quiz = [
    {
      q: pair("In the book model, what does a gene represent?", "把 DNA 比作一本书时，基因对应什么？"),
      options: [pair("One stretch of DNA with useful instructions", "带有遗传信息的一段 DNA"), pair("A whole cell", "一个完整的细胞"), pair("A protein floating outside a cell", "细胞外漂浮的蛋白质")],
      answer: 0,
      explain: pair("The DNA is the long text. Many genes carry instructions for making proteins.", "DNA 像长长的文字。许多基因带有制造蛋白质的指令。")
    },
    {
      q: pair("In the model, the guide matches but the flag is missing. What happens?", "模型里，向导配上了，旁边却没有小旗。会发生什么？"),
      options: [pair("Cas9 skips this spot", "Cas9 跳过这一处"), pair("The flag appears automatically", "小旗会自动出现"), pair("The guide RNA cuts the DNA", "向导 RNA 会剪开 DNA")],
      answer: 0,
      explain: pair("The flag represents a nearby DNA marker called PAM. Cas9 needs a suitable marker.", "小旗代表附近的 PAM 识别标记。Cas9 需要识别合适的标记。")
    },
    {
      q: pair("What determines the lasting change after Cas9 cuts?", "Cas9 切开 DNA 以后，什么会影响最终留下的变化？"),
      options: [pair("How the cell repairs the cut", "细胞怎样修复断口"), pair("The color of the guide", "向导的颜色"), pair("The total number of genes in the cell", "细胞的基因总数")],
      answer: 0,
      explain: pair("Repair can rejoin ends or copy from a template. The resulting DNA can differ.", "修复时，细胞可能接合断口，也可能照样板补一段。留下的 DNA 可能不同。")
    },
    {
      q: pair("What happens when sickle hemoglobin forms fibers?", "镰状血红蛋白聚成纤维时，可能发生什么？"),
      options: [pair("The fibers can bend the red cell", "纤维可能让红细胞变弯"), pair("The red cell turns into a nerve cell", "红细胞变成神经细胞"), pair("Every protein in the body changes shape", "体内所有蛋白质都变形")],
      answer: 0,
      explain: pair("Sickle hemoglobin can stick together at low oxygen. Fibers can distort the cell.", "低氧时，镰状血红蛋白可能聚成纤维，使红细胞变形。")
    },
    {
      q: pair("Which tool can write a short patch without cutting both DNA strands?", "哪种工具能写入一小段 DNA，同时不切断双链？"),
      options: [pair("Prime editing", "引导编辑"), pair("A base editor that swaps one letter", "只更换单个字母的碱基编辑器"), pair("The two-strand cut in the scanner model", "扫描模型里的双链切割")],
      answer: 0,
      explain: pair("Prime editing can add, remove, or replace short stretches without making a two-strand cut.", "引导编辑能增加、删去或替换一小段。这个过程无需造成 DNA 双链断裂。")
    },
    {
      q: pair("How does Casgevy help with sickle cell disease?", "Casgevy 怎样帮助治疗镰状细胞病？"),
      options: [pair("It raises fetal hemoglobin", "让胎儿血红蛋白增多"), pair("It replaces every red blood cell permanently", "永久换掉所有红细胞"), pair("It changes all the DNA a patient can pass on", "改变患者能传给后代的全部 DNA")],
      answer: 0,
      explain: pair("The edit helps a person’s blood-forming cells make more fetal hemoglobin.", "这项编辑能让患者的造血细胞制造更多胎儿血红蛋白。")
    },
    {
      q: pair("Which claim matches the Chinese wheat study?", "哪种说法符合中国研究团队的小麦研究结果？"),
      options: [pair("The edited wheat resisted powdery mildew in the tests", "在试验中，编辑小麦能抵抗白粉病"), pair("The wheat never needs water", "小麦再也不需要水"), pair("The study proved protection from every crop disease", "研究证明小麦能抵抗所有病害")],
      answer: 0,
      explain: pair("The evidence is about a specific disease and the conditions tested.", "证据只支持试验条件下对这一种病害的结论。")
    },
    {
      q: pair("What could happen in later generations if an edited embryo is used to start a pregnancy?", "用编辑过的胚胎开始妊娠，可能对后代产生什么影响？"),
      options: [pair("The edit could reach future generations", "编辑造成的改变可能传给后代"), pair("The edit always vanishes at birth", "编辑造成的改变一定会在出生时消失"), pair("The edit only affects an adult’s blood cells", "这种编辑只影响成年人的血细胞")],
      answer: 0,
      explain: pair("An embryo edit may be inherited. Future generations cannot agree to the change in advance.", "胚胎编辑造成的变化可能遗传给后代，而后代无法事先同意。")
    }
  ];

  // Shared read-aloud sees the current screen. These rows also cover unopened steps and alternate choices.
  const rows = labels => labels.flatMap(label => [[label.en, "en"], [label.zh, "zh"]]);
  const stripMarkup = text => text.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").trim();
  const staticLabel = el => pair(
    stripMarkup(el.dataset.en ?? el.dataset.enHtml ?? el.textContent),
    stripMarkup(el.dataset.zh ?? el.dataset.zhHtml)
  );
  const staticRows = () => {
    const selector = "[data-zh], [data-zh-html]";
    const staticLabels = [...document.querySelectorAll(selector)]
      .filter(el => !el.closest("[data-noread]"))
      .map(staticLabel);
    for (const el of document.querySelectorAll("[data-aria-en]")) {
      staticLabels.push(pair(el.dataset.ariaEn, el.dataset.ariaZh));
    }
    for (const block of document.querySelectorAll(".gene-timeline li, .diagram-key")) {
      const labels = [...block.querySelectorAll(selector)].map(staticLabel);
      staticLabels.push(pair(labels.map(label => label.en).join(" "), labels.map(label => label.zh).join(" ")));
    }
    return rows(staticLabels);
  };
  const counts = Array.from({ length: quiz.length }, (_, i) => pair(
    Lab.UI.q.en.replace("{n}", i + 1).replace("{t}", quiz.length),
    Lab.UI.q.zh.replace("{n}", i + 1).replace("{t}", quiz.length)));
  const scores = Array.from({ length: quiz.length + 1 }, (_, i) => pair(
    Lab.UI.done.en.replace("{s}", i).replace("{t}", quiz.length),
    Lab.UI.done.zh.replace("{s}", i).replace("{t}", quiz.length)));
  Lab.UI.wrong = pair("Here’s the match: ", "来看看正确答案：");
  Lab.readAll(() => [...rows([...strings, ...counts, ...scores, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, Lab.UI.theme]),
    ...staticRows(), ...images.flatMap(image => rows([
      pair(`${photoOpen.en} · ${image.kind.en}`, `${photoOpen.zh} · ${image.kind.zh}`)
    ]))]);
  if (Lab.collectAll) Lab.registerPool(rows(quiz.flatMap(item => {
    const correct = item.options[item.answer];
    return [item.q, ...item.options, item.explain,
      pair(Lab.UI.wrong.en + correct.en, Lab.UI.wrong.zh + correct.zh)];
  })));

  const quizHost = $("quiz");
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizText = quizHost.querySelector(".qtext");
  const quizNext = quizHost.querySelector(".qnext");
  quizText.tabIndex = -1;
  quizHost.querySelector(".feedback").setAttribute("role", "status");
  quizHost.addEventListener("click", event => {
    if (event.target.closest(".opt")) quizNext.focus({ preventScroll: true });
    if (event.target.closest(".qnext")) quizText.focus();
  });
  Lab.onLang(() => {
    document.querySelector('meta[name="description"]').content = Lab.L(description);
    document.querySelector('meta[property="og:description"]').content = Lab.L(description);
    for (const [selector, label] of [[".lab-theme", Lab.UI.theme], [".lab-voice", voiceLabel]]) {
      const button = document.querySelector(selector);
      if (button) {
        button.title = Lab.L(label);
        button.setAttribute("aria-label", button.title);
      }
    }
    for (const el of document.querySelectorAll("[data-aria-en]")) {
      el.setAttribute("aria-label", Lab.L(pair(el.dataset.ariaEn, el.dataset.ariaZh)));
    }
    for (const [selector, label] of [[".lab-nav .home", Lab.UI.home], [".lab-nav .crumb a", Lab.subject]]) {
      document.querySelector(selector)?.setAttribute("aria-label", Lab.L(label));
    }
    for (const button of document.querySelectorAll(".lab-lang button")) {
      button.setAttribute("aria-pressed", String(button.dataset.lang === Lab.lang));
    }
    const footerNote = document.querySelector(".lab-footer > p");
    if (footerNote) footerNote.textContent = Lab.L(curriculumLabel);
    renderHero();
    renderHunt();
    renderBlood();
    renderTool();
    renderCase();
    renderEthics();
    renderImages();
  });
})();
