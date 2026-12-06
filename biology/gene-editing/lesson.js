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
    const text = Lab.L(label);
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

  function drawHelix() {
    const bars = Array.from({ length: 35 }, (_, i) => {
      const bar = document.createElement("i");
      const turn = i * .29 + .65;
      const front = Math.sin(turn);
      bar.style.setProperty("--x", `${4 + i * 2.75}%`);
      bar.style.setProperty("--span", `${Math.max(2, Math.abs(Math.cos(turn)) * 55)}%`);
      bar.style.setProperty("--bead", `${9 + 9 * Math.abs(front)}px`);
      bar.style.setProperty("--opacity", .63 + .36 * Math.abs(front));
      bar.style.setProperty("--a", Math.cos(turn) > 0 ? "#a0f6cc" : "#76ccdb");
      bar.style.setProperty("--b", Math.cos(turn) > 0 ? "#76ccdb" : "#a0f6cc");
      if (i === 18) {
        bar.style.setProperty("--a", "#ffd58a");
        bar.style.setProperty("--b", "#ffd58a");
      }
      return bar;
    });
    $("helix").replaceChildren(...bars);
  }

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
    yes: words("Guess saved: it will cut.", "已选：会剪开。"),
    no: words("Guess saved: it will skip.", "已选：会跳过。"),
    miss: words("The dashed tiles show where the shapes differ. Scan another window.", "虚线框标出了不同的图形。换一格找找。"),
    noPam: words("The shapes match. Keep looking for a match with a flag.", "图形配上了。接着找，看看哪里既匹配又有小旗。"),
    cut: words("Both clues match! Cas9, the molecular scissors, cuts the model strand.", "两条线索都对上了！分子剪刀 Cas9 剪开了模型链。"),
    challenge: words("New guide! Its last shape changed. Find the new target.", "换向导了！最后一个图形变了。找找新的目标。"),
    flag: words("PAM flag present", "有 PAM 小旗"),
    noFlag: words("PAM flag absent", "没有 PAM 小旗")
  };
  const fit = words("You called it!", "猜对了！");
  const compare = words("Look closely.", "仔细看。");
  const results = Object.fromEntries(["miss", "noPam", "cut"].map(key => [key,
    [fit, compare].map(prefix => words(`${prefix.en} ${huntCopy[key].en}`, prefix.zh + huntCopy[key].zh))
  ]));
  const repairs = {
    idle: {
      lamp: words("Strand cut · repair pending", "链已剪开 · 等待修复")
    },
    join: {
      lamp: words("A tile is lost · lamp off", "少了一块 · 灯没亮"),
      feedback: words("A tile went missing. The protein that powers the toy lamp stopped working.", "少了一块。给玩具灯供电的模型蛋白质失去了功能。")
    },
    copy: {
      lamp: words("A patch is copied · lamp on", "照样补好 · 灯亮了"),
      feedback: words("The cell copied a patch. The working protein lights the toy lamp.", "细胞照着样板补好缺口。恢复功能的模型蛋白质点亮了玩具灯。")
    }
  };
  const repairGuesses = {
    join: words("Your guess: joining the ends lights the lamp.", "你的猜想：接合断口会点亮灯。"),
    copy: words("Your guess: copying a patch lights the lamp.", "你的猜想：照样补一块会点亮灯。")
  };
  const repairAfterPrediction = [fit, compare].map(prefix =>
    words(`${prefix.en} ${repairs.copy.feedback.en}`, prefix.zh + repairs.copy.feedback.zh));
  const completedHunt = words("Target found and lamp lit!", "找到了目标，也点亮了玩具灯！");
  const initialHunt = { guide: 0, site: 0, guess: null, result: null, cut: false, repair: null, repairGuess: null, challenge: false };
  const hunt = { ...initialHunt };

  function mismatches() {
    return sites[hunt.site].pattern.flatMap((shape, index) => shape === guides[hunt.guide][index] ? [] : [index]);
  }
  function renderHunt(moving = false) {
    const site = sites[hunt.site];
    const location = locations[hunt.site];
    renderTiles("guide-strip", guides[hunt.guide]);
    renderTiles("dna-strip", site.pattern, hunt.result ? mismatches() : [], true, moving);
    describePattern("guide-strip", guides[hunt.guide]);
    describePattern("dna-strip", site.pattern);
    $("pam").className = `pam ${site.pam ? "flag" : "no-flag"}`;
    $("pam").setAttribute("role", "img");
    $("pam").setAttribute("aria-label", Lab.L(site.pam ? huntCopy.flag : huntCopy.noFlag));
    $("scope").classList.toggle("snipped", hunt.cut);
    $("hunt-position").value = hunt.site + 1;
    $("hunt-position").setAttribute("aria-valuetext", Lab.L(location));
    $("hunt-position").disabled = hunt.cut;
    $("hunt-pick").hidden = hunt.cut;
    selectButton("hunt-pick", "cut", hunt.guess);
    $("test-cut").hidden = !hunt.guess || Boolean(hunt.result);
    setText("hunt-window", location);
    const result = hunt.result && results[hunt.result][Number((hunt.guess === "yes") !== hunt.cut)];
    setText("hunt-feedback", result || huntCopy[hunt.guess] || (hunt.challenge ? huntCopy.challenge : null));
    $("repair-stage").hidden = !hunt.cut;
    $("repair-prediction").hidden = Boolean(hunt.repairGuess);
    $("repair-choices").hidden = !hunt.repairGuess;
    $("repair-display").dataset.result = hunt.repair || "idle";
    selectButton("repair-choices", "repair", hunt.repair);
    setText("lamp-status", repairs[hunt.repair || "idle"].lamp);
    const repairFeedback = hunt.repair === "copy"
      ? repairAfterPrediction[Number(hunt.repairGuess !== "copy")]
      : repairs[hunt.repair]?.feedback || repairGuesses[hunt.repairGuess];
    setText("repair-feedback", repairFeedback);
    setText("hunt-award", hunt.repair === "copy" ? completedHunt : null);
    $("next-guide").hidden = hunt.guide !== 0 || !hunt.repair;
  }
  function resetHunt(guide = 0) {
    Object.assign(hunt, initialHunt, { guide, challenge: guide === 1 });
    renderHunt();
  }
  $("hunt-position").addEventListener("input", event => {
    const next = Number(event.target.value) - 1;
    $("dna-strip").style.setProperty("--scan-from", next > hunt.site ? "12px" : "-12px");
    Object.assign(hunt, { site: next, guess: null, result: null, challenge: false });
    renderHunt(true);
  });
  followButtons("hunt-pick", "cut", guess => {
    Object.assign(hunt, { guess, result: null, challenge: false });
    renderHunt();
  });
  $("test-cut").addEventListener("click", () => {
    hunt.result = mismatches().length ? "miss" : sites[hunt.site].pam ? "cut" : "noPam";
    hunt.cut = hunt.result === "cut";
    renderHunt();
    if (hunt.cut) {
      $("repair-title").focus();
    } else {
      $("hunt-position").focus();
    }
  });
  $("hunt-reset").addEventListener("click", () => {
    resetHunt();
    $("hunt-position").focus({ preventScroll: true });
  });
  $("next-guide").addEventListener("click", () => {
    resetHunt(1);
    $("hunt-position").focus();
  });
  followButtons("repair-prediction", "repair-guess", guess => {
    hunt.repairGuess = guess;
    renderHunt();
    $("repair-choices").querySelector(`[data-repair="${guess}"]`).focus();
  });
  followButtons("repair-choices", "repair", repair => {
    hunt.repair = repair;
    renderHunt();
  });

  const bloodLabels = {
    guessApart: words("Your guess: the molecules stay apart.", "你的猜想：分子会保持分散。"),
    guessBundle: words("Your guess: the molecules form fibers.", "你的猜想：分子会聚成纤维。"),
    apart: words("Watch the molecules bunch up first. Sickle hemoglobin can form fibers that bend the cell.", "先看分子聚在一起。镰状血红蛋白可能聚成纤维，让红细胞变弯。"),
    bundle: words("You spotted it! Sickle hemoglobin can form fibers. Those fibers can bend the cell.", "猜对了！镰状血红蛋白可能聚成纤维。这些纤维可能让红细胞变弯。"),
    usual: words("The molecules stay separate in this model. The cell keeps its rounded shape.", "模型里的分子保持分散，红细胞仍然是圆盘状。"),
    variant: words("One DNA letter differs. At low oxygen, the altered protein can form fibers and bend the cell.", "DNA 有一个字母不同。氧气少时，变异蛋白可能形成纤维，让红细胞变弯。"),
    usualLabel: words("Low oxygen · usual DNA letter · round cell", "低氧 · 常见 DNA 字母 · 圆盘状红细胞"),
    variantLabel: words("Low oxygen · changed DNA letter · sickle-shaped cell", "低氧 · 一个 DNA 字母改变 · 镰刀形红细胞"),
    startLabel: words("One changed DNA letter · oxygen available", "一个 DNA 字母改变 · 氧气充足")
  };
  const blood = { revealed: false, version: "variant", guess: null, feedback: null };
  function renderBlood() {
    $("blood-scene").dataset.blood = blood.revealed ? blood.version : "start";
    $("blood-guess").hidden = blood.revealed;
    $("blood-question").hidden = blood.revealed;
    $("blood-test").hidden = !blood.guess || blood.revealed;
    selectButton("blood-guess", "guess", blood.guess);
    $("blood-compare").hidden = !blood.revealed;
    $("variant-tile").textContent = blood.version === "variant" ? "◆" : "●";
    setText("variant-label", blood.revealed ? bloodLabels[`${blood.version}Label`] : bloodLabels.startLabel);
    setText("blood-feedback", bloodLabels[blood.feedback]);
    $("blood-scene").removeAttribute("aria-hidden");
    $("blood-scene").querySelectorAll(":scope > *").forEach(el => el.setAttribute("aria-hidden", "true"));
    $("blood-scene").setAttribute("role", "img");
    $("blood-scene").setAttribute("aria-label", Lab.L(blood.revealed ? bloodLabels[`${blood.version}Label`] : bloodLabels.startLabel));
    selectButton("blood-compare", "blood", blood.version);
  }
  followButtons("blood-guess", "guess", guess => {
    Object.assign(blood, { guess, feedback: guess === "apart" ? "guessApart" : "guessBundle" });
    renderBlood();
  });
  $("blood-test").addEventListener("click", () => {
    Object.assign(blood, { revealed: true, version: "variant", feedback: blood.guess });
    renderBlood();
    $("blood-compare").querySelector("button").focus();
  });
  followButtons("blood-compare", "blood", version => {
    Object.assign(blood, { version, feedback: version });
    renderBlood();
  });
  $("blood-reset").addEventListener("click", () => {
    Object.assign(blood, { revealed: false, version: "variant", guess: null, feedback: null });
    renderBlood();
    $("blood-guess").querySelector("button").focus({ preventScroll: true });
  });

  const original = [0, 1, 2, 3];
  const tools = {
    cut: {
      pattern: [0, "empty", 2, 3], edited: [1],
      caption: words("One piece is missing in this example.", "这次的修复结果少了一块。"),
      feedback: words("The cell repaired the cut. This time, a piece went missing.", "细胞修复了断口。这次修复少了一块。")
    },
    base: {
      pattern: [0, 4, 2, 3], edited: [1],
      caption: words("A diamond became a square.", "一个菱形换成了正方形。"),
      feedback: words("One tile changed. That’s like base editing, which can swap certain DNA letters.", "有一块变了。这就像碱基编辑，可以更换某些 DNA 字母。")
    },
    prime: {
      pattern: [0, 1, 4, 0, 2, 3], edited: [2, 3],
      caption: words("A square and a circle were added.", "中间加进了一个正方形和一个圆形。"),
      feedback: words("You added two tiles! This models prime editing, which can write a short DNA patch.", "你加进了两块！这就像引导编辑，可以写入一小段 DNA。")
    }
  };
  const chooseTool = words("Start with four tiles. Watch the right side change.", "先看这四块图形。留意右边的变化。");
  const toolQuestion = words("Can you add two tiles? Guess which tool can do it.", "想加进两块图形？猜猜哪把工具能做到。");
  const otherTool = words("Now try another tool. What might it change?", "再试一把。它会怎么改？");
  const toolGuesses = {
    base: words("Pen selected. Try it to see what it edits.", "选了笔形工具。试试看，它会改哪里？"),
    prime: words("Roller selected. Try it to see what it edits.", "选了滚轮工具。试试看，它会改哪里？"),
    cut: words("Scissors selected. Try them to see what they change.", "选了剪刀。试试看，它会留下什么？")
  };
  let selectedTool = null;
  let appliedTool = null;
  let triedTool = false;
  let extraTool = false;
  function renderTool() {
    const tool = tools[appliedTool];
    selectButton("tool-choices", "tool", selectedTool);
    renderTiles("tool-before", original);
    renderTiles("tool-after", tool?.pattern || original, tool?.edited, false, Boolean(tool));
    describePattern("tool-before", original);
    describePattern("tool-after", tool?.pattern || original);
    setText("tool-prompt", triedTool ? otherTool : toolQuestion);
    setText("tool-caption", tool?.caption || chooseTool);
    setText("tool-feedback", tool?.feedback || toolGuesses[selectedTool]);
    $("tool-board").classList.toggle("armed", Boolean(selectedTool && !tool));
    $("tool-test").hidden = !selectedTool || Boolean(tool);
    $("tool-cut").hidden = !extraTool;
    $("tool-more").hidden = !triedTool || extraTool;
  }
  followButtons("tool-choices", "tool", tool => {
    selectedTool = tool;
    appliedTool = null;
    renderTool();
  });
  $("tool-test").addEventListener("click", () => {
    appliedTool = selectedTool;
    triedTool = true;
    renderTool();
    $("tool-feedback").focus();
  });
  $("tool-more").addEventListener("click", () => {
    extraTool = true;
    renderTool();
    $("tool-cut").focus();
  });
  $("tool-reset").addEventListener("click", () => {
    selectedTool = null;
    appliedTool = null;
    triedTool = false;
    extraTool = false;
    renderTool();
  });

  const caseFiles = {
    medicine: {
      before: words("Model · Many cells are crescent-shaped.", "模型 · 许多红细胞是镰刀形的。"),
      after: words("Model · Fewer cells take a crescent shape.", "模型 · 镰刀形的红细胞变少了。"),
      question: words("Casgevy helps some people with sickle cell disease. What does it change?", "Casgevy 能帮助部分镰状细胞病患者。它改变了什么？"),
      options: [words("It boosts a different hemoglobin", "让另一种血红蛋白增多"), words("It replaces the sickle DNA letter", "换掉致病的 DNA 字母")],
      answer: 0,
      right: words("Yes. This edit boosts fetal hemoglobin, a kind people make before birth.", "对。这次编辑让胎儿血红蛋白增多。人在出生前就会制造这种血红蛋白。"),
      retry: words("Here’s the surprise. The edit helps the patient’s cells make more fetal hemoglobin.", "答案有点出人意料。编辑让患者的细胞制造更多胎儿血红蛋白。"),
      fact: words("Fetal hemoglobin makes sickling less likely. Casgevy edits stem cells that make new blood cells.", "胎儿血红蛋白能减少红细胞变成镰刀形。Casgevy 编辑的是能生成新血细胞的造血干细胞。"),
      ask: words("The U.S. FDA first approved Casgevy on December 8, 2023. On July 1, 2026, it expanded the approval to ages 2 and up.", "美国食品药品监督管理局于 2023 年 12 月 8 日首次批准 Casgevy。2026 年 7 月 1 日，适用年龄扩大到 2 岁及以上。"),
      safety: words("Approval covers sickle cell disease with repeated blood vessel blockages. Specialist teams give the treatment. It can cause serious side effects.", "获批治疗适用于反复出现血管阻塞的镰状细胞病患者。治疗由专科团队实施，可能引发严重副作用。"),
      label: words("Read the FDA approval announcement", "查看美国食品药品监督管理局的批准公告"),
      url: "https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease",
      more: words("FDA · July 2026 approval and safety", "美国食品药品监督管理局 · 2026 年批准公告与安全信息"),
      moreUrl: "https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapy-young-children-sickle-cell-disease"
    },
    wheat: {
      before: words("Model · Look for white spots on the leaves.", "模型 · 找找叶片上的白斑。"),
      after: words("Model · The resistant leaves show fewer spots.", "模型 · 抗病小麦叶片上的白斑变少了。"),
      question: words("Researchers in China edited wheat. What did they show?", "中国科学家用基因编辑研究小麦。他们发现了什么？"),
      options: [words("It could resist many kinds of disease", "小麦能抵抗多种病害"), words("It could resist powdery mildew", "小麦能抵抗白粉病")],
      answer: 1,
      right: words("Yes. The edited wheat resisted powdery mildew in the study.", "对。研究中的编辑小麦能抵抗白粉病。"),
      retry: words("The white spots stand for powdery mildew. That’s the disease the team tested.", "白斑代表白粉病。这就是研究团队测试的病害。"),
      fact: words("The edited wheat resisted mildew. It produced as much grain as the comparison plants.", "编辑后的小麦能抵抗白粉病，产量和用来比较的小麦相当。"),
      ask: words("What would you measure on a different farm? Could the plants pass this trait to their seeds?", "如果换一块田，你会测量什么？小麦能把这种抗病性传给后代吗？"),
      label: words("Read the Chinese Academy of Sciences report", "查看中国科学院的研究报道"),
      url: "https://english.cas.cn/newsroom/news--archives/2022/headlines/202202/t20220210_1124410.shtml"
    },
    research: {
      before: words("Model · Both dishes start with matching cells.", "模型 · 两碟一开始装的是条件相同的细胞。"),
      after: words("Model · Compare the edited dish with the matching cells on the left.", "模型 · 把编辑过的细胞和左边条件相同的细胞作比较。"),
      question: words("Imagine two dishes of cells. What’s a fair way to test one edit?", "想象桌上有两碟细胞。怎样比较，才能看出一次编辑的影响？"),
      options: [words("Keep a matching unedited group", "留一组条件相同的未编辑细胞"), words("Compare them with a different species", "和另一种生物的细胞比较")],
      answer: 0,
      right: words("Exactly. The unedited cells show what happens without the edit.", "对。未编辑的细胞能告诉我们，没有这次编辑会怎样。"),
      retry: words("Different species bring many differences. Start with matching cells to see the edit’s effect.", "物种不同，差别就多了。用条件相同的细胞，更容易看出编辑的影响。"),
      fact: words("Researchers use edits to test what a gene does.", "研究人员可以借助基因编辑来检验一个基因的作用。"),
      ask: words("Think further. What results would make you repeat the test?", "再想一想：看到怎样的结果，你会想重做实验？"),
      label: words("Read how NHGRI describes genome editing", "查看美国国家人类基因组研究所的介绍"),
      url: "https://www.genome.gov/about-genomics/policy-issues/Genome-Editing/How-genome-editing-works"
    }
  };
  const caseGuessSaved = words("Guess saved. Reveal the result to compare.", "已选好猜想。揭晓结果，比一比。");
  let caseKey = "medicine";
  let caseAnswer = null;
  let caseRevealed = false;
  const caseButtons = [0, 1].map(i => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gene-btn choice";
    button.dataset.answer = i;
    return button;
  });
  $("case-answers").append(...caseButtons);
  function renderCase() {
    const card = caseFiles[caseKey];
    selectButton("case-choices", "case", caseKey);
    setText("case-heading", card.question);
    caseButtons.forEach((button, index) => {
      const name = Lab.L(card.options[index]);
      if (button.textContent !== name) button.textContent = name;
      button.setAttribute("aria-pressed", String(caseAnswer === index));
      button.disabled = caseRevealed;
    });
    $("case-reveal").hidden = !caseRevealed;
    $("case-test").hidden = caseAnswer === null || caseRevealed;
    $("case-reset").hidden = caseAnswer === null;
    $("case-exhibit").dataset.caseScene = caseKey;
    $("case-exhibit").dataset.revealed = String(caseRevealed);
    setText("case-caption", caseRevealed ? card.after : card.before);
    let feedback = null;
    if (caseAnswer !== null) feedback = caseGuessSaved;
    if (caseRevealed) feedback = caseAnswer === card.answer ? card.right : card.retry;
    setText("case-feedback", feedback);
    setText("case-fact", card.fact);
    setText("case-question", card.ask);
    setText("case-safety", card.safety);
    $("case-safety").hidden = !card.safety;
    setText("case-source", card.label);
    $("case-source").href = card.url;
    $("case-more-source").hidden = !card.more;
    if (card.more) {
      setText("case-more-source", card.more);
      $("case-more-source").href = card.moreUrl;
    }
    if (!caseRevealed) $("case-reveal").querySelector("details").open = false;
  }
  function resetCase(key = caseKey) {
    caseKey = key;
    caseAnswer = null;
    caseRevealed = false;
    renderCase();
  }
  followButtons("case-choices", "case", key => {
    resetCase(key);
    $("case-picker").open = false;
    $("case-heading").focus();
  });
  followButtons("case-answers", "answer", answer => {
    caseAnswer = Number(answer);
    renderCase();
  });
  $("case-test").addEventListener("click", () => {
    caseRevealed = true;
    renderCase();
    $("case-feedback").focus();
  });
  $("case-reset").addEventListener("click", () => {
    resetCase();
    caseButtons[0].focus();
  });

  const ethicsCases = [
    {
      title: words("A patient chooses treatment", "一位患者选择接受治疗"),
      prompt: words("An eligible adult understands the risks. They agree to an approved treatment. How would you sort it?", "一位符合条件的成年人了解风险，同意接受已获批的治疗。你会怎么归类？"),
      answer: "accepted",
      clue: words("The adult can weigh the risks and decide. Has this treatment already passed review?", "这位成年人能衡量风险并作出决定。治疗已经通过审查了吗？"),
      reason: words("Understanding the risks before agreeing is informed consent. Edits to blood stem cells affect that patient.", "了解风险后再决定，就是知情同意。造血干细胞中的编辑只影响接受治疗的患者。")
    },
    {
      title: words("Only a few hospitals can offer it", "只有少数医院能提供治疗"),
      prompt: words("Some families cannot afford the treatment. How settled is the question of who gets help?", "有些家庭负担不起治疗费用。谁该得到帮助，这个问题有定论了吗？"),
      answer: "debated",
      clue: words("The question is who can get treatment. Who should have a say?", "这里问的是谁能获得治疗。哪些人应该参与讨论？"),
      reason: words("An approved treatment can still be hard to get. How to share costs fairly takes public discussion.", "治疗即使获批，也可能难以获得。怎样公平地分担费用，需要社会共同讨论。")
    },
    {
      title: words("An edit that could be inherited", "可能遗传给后代的改变"),
      prompt: words("A clinic in China proposes starting a pregnancy with an edited human embryo.", "中国一家医疗机构提议用编辑过的人类胚胎开始妊娠。"),
      answer: "restricted",
      clue: words("Think about whose DNA could change. Check China’s guidelines in the timeline.", "想想哪些人的 DNA 可能改变。可以查看时间线里的中国伦理指引。"),
      reason: words("China’s ethics guidance prohibits this use. The edit could be inherited by future generations.", "中国伦理指引禁止这种用途。编辑造成的改变可能传给后代。")
    }
  ];
  const ethicsLabels = {
    progress: ethicsCases.map((_, i) => words(`Case ${i + 1} of ${ethicsCases.length}`, `第 ${i + 1} 张，共 ${ethicsCases.length} 张`)),
    yes: words("That fits.", "判断得有道理。"),
    retry: words("Consider this clue, then try again.", "先看看这条线索，再试一次。"),
    finished: words("★ All cases reviewed", "★ 所有案例已审议"),
    summary: words("You weighed safety, consent, and access. Which question mattered most in each case?", "你考虑了安全、知情同意和能否用得上。每个案例里，哪个问题最重要？")
  };
  let ethicsIndex = 0;
  let ethicsAnswer = null;
  const ethicsReplies = ethicsCases.map(card => ({
    yes: words(`${ethicsLabels.yes.en} ${card.reason.en}`, ethicsLabels.yes.zh + card.reason.zh),
    retry: words(`${ethicsLabels.retry.en} ${card.clue.en}`, ethicsLabels.retry.zh + card.clue.zh)
  }));
  function renderEthics() {
    const card = ethicsCases[ethicsIndex];
    const complete = !card;
    const solved = !complete && ethicsAnswer === card.answer;
    setText("ethics-progress", complete ? ethicsLabels.finished : ethicsLabels.progress[ethicsIndex]);
    setText("ethics-case", card?.title || ethicsLabels.summary);
    setText("ethics-prompt", card?.prompt);
    $("ethics-prompt").hidden = complete;
    $("ethics-choices").hidden = complete;
    $("ethics-seal").dataset.state = complete ? "complete" : String(ethicsIndex);
    $("ethics-seal").dataset.solved = String(solved);
    selectButton("ethics-choices", "ethics", ethicsAnswer);
    setText("ethics-feedback", !complete && ethicsAnswer ? ethicsReplies[ethicsIndex][solved ? "yes" : "retry"] : null);
    $("ethics-next").hidden = !solved;
  }
  followButtons("ethics-choices", "ethics", answer => {
    ethicsAnswer = answer;
    renderEthics();
  });
  $("ethics-next").addEventListener("click", () => {
    ethicsIndex++;
    ethicsAnswer = null;
    renderEthics();
    $("ethics-case").focus();
  });
  $("ethics-reset").addEventListener("click", () => {
    ethicsIndex = 0;
    ethicsAnswer = null;
    renderEthics();
    $("ethics-case").focus();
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
      note: words("Resized by Wikimedia Commons", "由维基共享资源缩放"),
      page: "https://commons.wikimedia.org/wiki/File:Cas9_5AXW_plain.png"
    }
  ];
  const photoOpen = words("Enlarge image", "放大图片");
  const photoSource = words("Wikimedia Commons", "维基共享资源");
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
          <p class="image-credit"></p>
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
      options: [pair("Prime editing", "引导编辑"), pair("A base editor that swaps one letter", "只更换单个字母的碱基编辑器"), pair("The two-strand cut in the first game", "第一个游戏里的双链切割")],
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
      q: pair("Why is using an edited embryo to start a pregnancy especially sensitive?", "为什么用编辑过的胚胎开始妊娠尤其需要慎重？"),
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
    const staticLabels = [...document.querySelectorAll(selector)].map(staticLabel);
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
      pair(image.credit, image.credit),
      pair("CC BY-SA 4.0", "CC BY-SA 4.0"),
      pair(`${image.credit} · CC BY-SA 4.0 · ${photoSource.en}${image.note ? " · " + image.note.en : ""}`,
        `${image.credit} · CC BY-SA 4.0 · ${photoSource.zh}${image.note ? " · " + image.note.zh : ""}`),
      pair(`${photoOpen.en} · ${image.kind.en}`, `${photoOpen.zh} · ${image.kind.zh}`)
    ]))]);
  if (Lab.collectAll) Lab.registerPool(rows(quiz.flatMap(item => {
    const correct = item.options[item.answer];
    return [item.q, ...item.options, item.explain,
      pair(Lab.UI.wrong.en + correct.en, Lab.UI.wrong.zh + correct.zh)];
  })));

  drawHelix();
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
    renderHunt();
    renderBlood();
    renderTool();
    renderCase();
    renderEthics();
    renderImages();
  });
})();
