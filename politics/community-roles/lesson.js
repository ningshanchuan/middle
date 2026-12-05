(() => {
  "use strict";

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const places = [
    { icon: "🏠", name: pair("Homes", "住宅区") },
    { icon: "📚", name: pair("Library", "图书馆") },
    { icon: "🚌", name: pair("Bus office", "公交调度室") },
    { icon: "🧺", name: pair("Market", "社区集市") }
  ];
  const people = [
    {
      place: 1, name: pair("Library worker", "图书馆工作人员"),
      story: pair("At work, this person helps visitors find what they need. After work, they are also a bus rider.",
        "上班时，这位工作人员帮来访者查找资料。下班后，这个人也是一名公交乘客。"),
      limit: pair("The worker can put a notice on the library board once the agency confirms the detour.",
        "改线信息经公交公司确认后，图书馆工作人员可以把通知贴在馆内公告栏上。")
    },
    {
      place: 2, name: pair("Bus dispatcher", "公交调度员"),
      story: pair("The dispatcher coordinates the buses. On weekends, they shop at the market like other neighbors.",
        "公交调度员负责协调车辆运行，周末也和其他居民一样到集市买东西。"),
      limit: pair("The dispatcher can confirm the pickup points. Running a shuttle still takes a vehicle and a driver.",
        "调度员可以确认上车点。开行接驳车还需要车辆和驾驶员。")
    },
    {
      place: 3, name: pair("Market organizer", "集市组织者"),
      story: pair("This person organizes the market and also borrows books for their family.",
        "这位居民负责组织集市，平时也会到图书馆给家人借书。"),
      limit: pair("The organizer hears where shoppers are having trouble and can pass those concerns to the bus agency.",
        "集市组织者能听到顾客遇到的出行困难，并把这些情况转达给公交公司。")
    },
    {
      place: 0, name: pair("Young neighbor", "少年居民"),
      story: pair("This student lives in the neighborhood and volunteers at library events.",
        "这名学生住在社区里，也会到图书馆的活动中做志愿者。"),
      limit: pair("They can ask neighbors what would help and work with library staff to share verified information.",
        "这名学生可以询问邻居需要什么，再和图书馆工作人员一起分享核实过的信息。")
    }
  ];

  const mapText = {
    title: pair("Who does what today?", "今天，谁在哪里做什么？"),
    intro: pair("Choose a person to see their clue. The map uses one place for each person’s role in this story.",
      "选一位人物，看看卡片上的线索。地图上的位置对应的是这个人在故事中承担的一种角色。"),
    choose: pair("Select a person first, then choose a place.", "先选人物，再选地点。"),
    place: pair("Choose the place that matches the role described on the card.", "根据人物卡上的线索，选择对应的地点。"),
    retry: pair("Try another place. Check what the person does in the story and where that happens.",
      "换一个地点试试。看看这个人在故事中做什么，这件事又发生在哪里。"),
    matched: pair("Match made. Select another person or review this card.", "放对了。可以选下一位人物，也可以再读读这张卡。"),
    done: pair("All four roles are on the map. Try the bus detour below and see how they can work together.",
      "四位人物都已放到地图上。接下来试试公交改线，看看大家怎样合作。"),
    reset: pair("The map has been cleared. Choose any person to start again.", "地图已清空。任选一位人物重新开始。"),
    placed: pair("On map", "已放到地图上")
  };
  const mapProgress = count => pair(`${count} of ${people.length} roles placed`, `已放置 ${count} 人，共 ${people.length} 人。`);

  let activePerson = null;
  const matched = new Set();
  let mapStatus = mapText.choose;

  function addButton(parent, onClick, icon = "") {
    const button = document.createElement("button");
    button.type = "button";
    if (icon) {
      const art = document.createElement("span");
      art.className = "place-icon";
      art.setAttribute("aria-hidden", "true");
      art.textContent = icon;
      button.append(art);
    }
    const label = document.createElement("span");
    const detail = document.createElement("span");
    detail.className = icon ? "occupant" : "on-map";
    button.append(label, detail);
    button.addEventListener("click", onClick);
    parent.append(button);
    return { button, label, detail };
  }

  const peopleButtons = people.map((person, index) => addButton($("#people"), () => {
    activePerson = index;
    mapStatus = matched.has(index) ? mapText.matched : mapText.place;
    renderMap();
  }));
  const placeButtons = places.map((place, index) => addButton($("#places"), () => {
    const occupant = people.findIndex((person, i) => person.place === index && matched.has(i));
    if (activePerson === null || matched.has(activePerson)) {
      if (occupant !== -1) activePerson = occupant;
      mapStatus = occupant !== -1 ? mapText.matched : mapText.choose;
    } else if (people[activePerson].place === index) {
      matched.add(activePerson);
      mapStatus = matched.size === people.length ? mapText.done : mapText.matched;
    } else {
      mapStatus = mapText.retry;
    }
    renderMap();
  }, place.icon));

  function setText(element, text) {
    const value = L(text);
    // Preserve pinyin annotations when the underlying string is unchanged.
    if (element.dataset.rolesText === value) return;
    element.dataset.rolesText = value;
    element.textContent = value;
  }

  function renderMap() {
    peopleButtons.forEach(({ button, label, detail }, index) => {
      setText(label, people[index].name);
      button.setAttribute("aria-pressed", String(activePerson === index));
      setText(detail, matched.has(index) ? mapText.placed : "");
    });
    placeButtons.forEach(({ label, detail }, index) => {
      setText(label, places[index].name);
      const occupant = people.find((person, i) => person.place === index && matched.has(i));
      setText(detail, occupant ? occupant.name : "");
    });
    const selected = people[activePerson];
    setText($("#role-title"), selected ? selected.name : mapText.title);
    setText($("#role-story"), selected ? selected.story : mapText.intro);
    setText($("#role-limit"), selected ? selected.limit : "");
    setText($("#map-progress"), mapProgress(matched.size));
    setText($("#map-status"), mapStatus);
  }

  $("#map-reset").addEventListener("click", () => {
    activePerson = null;
    matched.clear();
    mapStatus = mapText.reset;
    renderMap();
    peopleButtons[0].button.focus();
  });

  const costs = { web: 1, paper: 1, shuttle: 2 };
  const budget = 3;
  const riders = [
    { needs: "web", steps: true, name: pair("Checks online and can use stairs", "会上网查消息，也能走台阶") },
    { needs: "paper", steps: true, name: pair("Reads the noticeboard and can use stairs", "会看公告栏，也能走台阶") },
    { needs: "web", steps: false, name: pair("Checks online and needs a step-free route", "会上网查消息，需要无台阶路线") }
  ];
  const caseText = {
    first: pair("First run: Test your plan with two riders. Both can use the stairs, but they get their news in different ways.",
      "第一次测试：两位乘客都能走台阶，但获取消息的方式不同。"),
    second: pair("Second run: A third rider checks updates online and needs a step-free route. Revise the plan, then compare both plans for all three riders.",
      "第二次测试：第三位乘客会上网查消息，但需要无台阶路线。调整方案，再比较两个方案对三位乘客的效果。"),
    run: pair("Test the plan", "测试方案"),
    retest: pair("Test the revised plan", "测试调整后的方案"),
    funds: pair("This plan is over budget. Remove an action, then test it again.", "方案超出了预算。取消一项行动，再试一次。"),
    check: pair("Add the third rider to find out who else can use this plan.", "加入第三位乘客，看看这个方案还能帮到谁。"),
    revisit: pair("Check what each rider still needs. Can you reach more people with the same budget?",
      "看看每位乘客还缺什么。用同样的资源，能让更多人顺利乘车吗？"),
    access: pair("The third rider can board now. With one more point, a printed notice would also reach the rider who visits the noticeboard.",
      "第三位乘客现在能乘车了。如果再有 1 个资源点，就能用纸质通知把消息也告诉看公告栏的乘客。"),
    noAccess: pair("Both notice channels are covered. The third rider still needs a step-free route. Which action would address that?",
      "两种通知渠道都用上了，但第三位乘客仍需要无台阶路线。哪项行动能解决这个问题？"),
    original: pair("Original plan", "原方案"),
    revised: pair("Revised plan", "调整后的方案"),
    noNews: pair("Misses the notice.", "没收到通知。"),
    stairs: pair("Gets the notice, but the stairs block the route.", "收到了通知，但台阶挡住了去路。"),
    detour: pair("Gets the notice and reaches the temporary stop.", "收到了通知，也能到达临时站。"),
    shuttle: pair("Gets the notice and can board the shuttle.", "收到了通知，也能搭乘接驳车。")
  };
  const spending = points => pair(`${points} of ${budget} resource points used`, `已用 ${points} 点，共 ${budget} 点资源。`);
  const reach = (count, total) => pair(`${count} of ${total} riders can make the trip`, `${total} 位乘客中有 ${count} 位能顺利乘车。`);
  const riderResult = (rider, outcome) => pair(`${rider.name.en}. ${outcome.en}`, `${rider.name.zh}。${outcome.zh}`);

  const actionInputs = $$("#actions input");
  const readActions = () => new Set(actionInputs.filter(input => input.checked).map(input => input.name));
  const costOf = actions => [...actions].reduce((total, name) => total + costs[name], 0);
  let original = null;
  let revised = null;
  let auditing = false;
  let feedback = "";

  function evaluate(actions, rider) {
    if (!actions.has(rider.needs)) return caseText.noNews;
    if (actions.has("shuttle")) return caseText.shuttle;
    return rider.steps ? caseText.detour : caseText.stairs;
  }

  function resultMarkup(title, actions, cohort) {
    const rows = cohort.map(rider => ({ rider, outcome: evaluate(actions, rider) }));
    const count = rows.filter(({ outcome }) => outcome === caseText.detour || outcome === caseText.shuttle).length;
    const card = document.createElement("article");
    const heading = document.createElement("h4");
    const total = document.createElement("p");
    const list = document.createElement("ul");
    card.className = "plan-result";
    total.className = "reach";
    setText(heading, title);
    setText(total, reach(count, cohort.length));
    for (const { rider, outcome } of rows) {
      const item = document.createElement("li");
      setText(item, riderResult(rider, outcome));
      list.append(item);
    }
    card.append(heading, total, list);
    return card;
  }

  function renderBudget() {
    setText($("#budget"), spending(costOf(readActions())));
  }

  function renderCase() {
    setText($("#run-plan"), auditing ? caseText.retest : caseText.run);
    setText($("#case-context"), auditing ? caseText.second : caseText.first);
    setText($("#case-feedback"), feedback);
    $("#audit").hidden = auditing || !original;
    const cohort = auditing ? riders : riders.slice(0, 2);
    const cards = [];
    if (original) cards.push(resultMarkup(caseText.original, original, cohort));
    if (revised) cards.push(resultMarkup(caseText.revised, revised, cohort));
    $("#plan-results").replaceChildren(...cards);
    renderBudget();
  }

  $("#actions").addEventListener("change", () => {
    renderBudget();
    if (feedback === caseText.funds && costOf(readActions()) <= budget) {
      feedback = "";
      setText($("#case-feedback"), feedback);
    }
  });

  $("#run-plan").addEventListener("click", () => {
    const actions = readActions();
    if (costOf(actions) > budget) {
      feedback = caseText.funds;
      setText($("#case-feedback"), feedback);
      return;
    }
    if (auditing) {
      revised = actions;
      if (evaluate(actions, riders[2]) === caseText.shuttle) feedback = caseText.access;
      else if (actions.has("web") && actions.has("paper")) feedback = caseText.noAccess;
      else feedback = caseText.revisit;
    } else {
      original = actions;
      feedback = caseText.check;
    }
    renderCase();
    $("#case-title").focus();
  });

  $("#audit").addEventListener("click", () => {
    auditing = true;
    feedback = "";
    renderCase();
    $("#case-title").focus();
  });

  $("#reset-plan").addEventListener("click", () => {
    actionInputs.forEach(input => { input.checked = false; });
    original = null;
    revised = null;
    auditing = false;
    feedback = "";
    renderCase();
    actionInputs[0].focus();
  });

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const questions = [
    question(pair("A library worker takes the bus home after work. What does this show?",
      "一位图书馆工作人员下班后坐公交车回家。这说明了什么？"), [
      pair("People can have different roles in different settings.", "同一个人在不同情境中可以有不同的社会角色。"),
      pair("A person has one role at a time, even across settings.", "一个人在不同场合也只有一种角色。"),
      pair("A person’s job determines every social responsibility.", "一个人的职业决定了其承担的所有社会责任。"),
      pair("People have a role only when someone pays them.", "只有获得报酬时，人才有社会角色。")
    ], pair("At work the person helps library visitors. On the bus they share the responsibilities of a rider.",
      "在图书馆，这个人为来访者提供帮助。坐公交车时，这个人又以乘客的身份遵守乘车规则。")),
    question(pair("Which example best shows that people and services depend on one another?",
      "哪一项最能体现社区成员和服务之间相互依存？"), [
      pair("The bus agency confirms a detour and the library tells visitors.", "公交公司确认改线，图书馆把消息告诉来访者。"),
      pair("Two people read the same book on different days.", "两个人在不同的日子读了同一本书。"),
      pair("Two stops have signs in the same color.", "两个车站的标志颜色一样。"),
      pair("Several riders prefer the same seat.", "几位乘客喜欢同一个座位。")
    ], pair("The agency supplies accurate route information. The library helps get it to people who need it.",
      "公交公司提供准确的改线信息，图书馆把消息传给需要它的人。")),
    question(pair("Which example shows socialization?", "哪一项体现了人的社会化？"), [
      pair("A volunteer learns how to listen and take turns by working with others.", "志愿者通过和他人合作，学会倾听和轮流发言。"),
      pair("A person grows taller over the summer.", "一个人在夏天长高了。"),
      pair("The bus company replaces a worn tire.", "公交公司更换了磨损的轮胎。"),
      pair("A library gets a faster internet connection.", "图书馆提高了网速。")
    ], pair("Socialization includes learning rules, skills and ways to interact through everyday social life.",
      "人通过参与社会生活，逐渐学习规则、技能和与人相处的方式，这是人的社会化。")),
    question(pair("All riders who use stairs get their news either online or from the library noticeboard. How can the team reach both groups?",
      "能走台阶的乘客，有人上网查消息，有人只看图书馆公告栏。怎样让两组人都收到消息？"), [
      pair("Share a confirmed notice online and at the library.", "在线上和图书馆公告栏发布经核实的通知。"),
      pair("Post the online notice twice.", "把线上通知发两遍。"),
      pair("Repeat a neighbor’s guess in both places.", "把邻居的猜测发到两个地方。"),
      pair("Put up an extra notice in the same online group.", "在同一个线上群里再发一条通知。")
    ], pair("Each group has a channel it uses. Sharing the same verified information in both channels reaches both groups.",
      "两组人获取信息的渠道不同。通过两个渠道发布同一条经过核实的消息，才能让两组人都看到。")),
    question(pair("A rider has seen the update and the walking route has stairs. The rider needs step-free access. Which action removes the barrier in the simulation?",
      "乘客已看到通知，但走到临时站要经过台阶，而这位乘客需要无台阶路线。在模拟中，哪项行动能解决这一困难？"), [
      pair("Ask the agency to run a step-free shuttle and include its pickup point in the update.", "请公交公司开行无台阶接驳车，并在通知上注明上车点。"),
      pair("Print the same update in a larger font.", "把同一份通知用更大的字印出来。"),
      pair("Ask more neighbors to repost the original update.", "请更多邻居转发原通知。"),
      pair("Add a picture showing where the stairs are.", "加一张标出台阶位置的图片。")
    ], pair("The rider already knows about the detour. The shuttle and its pickup information provide a usable route.",
      "这位乘客已经知道公交改线。无台阶接驳车和明确的上车点提供了可行的路线。")),
    question(pair("What is a helpful first step for a young person who hears an unconfirmed change to a bus route?",
      "一名少年听到了未经证实的公交改线消息。怎样做比较合适？"), [
      pair("Check with the bus agency and share a confirmed update without personal details.", "向公交公司核实，再分享确认过的消息，并保护个人信息。"),
      pair("Post it quickly so more people can guess whether it is true.", "赶紧发出去，让大家猜猜是不是真的。"),
      pair("Publish riders’ phone numbers so they can coordinate.", "公布乘客的电话号码，让他们互相联系。"),
      pair("Put up a homemade stop sign next to the road.", "在马路边立一块自制的公交站牌。")
    ], pair("The agency is responsible for route information. A young person can help share accurate information in safe, approved places.",
      "公交公司负责发布线路信息。少年可以在安全且获准的地方协助分享准确信息。")),
    question(pair("A public library closes a side entrance. Which action is prosocial and practical?",
      "公共图书馆关闭了侧门。哪种做法既是亲社会行为，又切实可行？"), [
      pair("Ask staff about the step-free entrance and offer to help share checked directions.", "向工作人员询问无台阶入口，并主动帮忙分享核实过的路线。"),
      pair("Lead visitors through a staff-only door.", "带来访者从员工专用门进去。"),
      pair("Block the side path with a heavy bench.", "搬长椅挡住侧门通道。"),
      pair("Share a photo of a visitor who struggled at the door.", "发布一张来访者在侧门遇到困难的照片。")
    ], pair("Checking with staff and sharing usable directions helps visitors while respecting safety and privacy.",
      "先向工作人员核实，再分享可行的路线，既能帮助来访者，也能兼顾安全和隐私。")),
    question(pair("Neighbors sign a joint request asking the local bus agency to improve access. What civic role are they taking?",
      "居民联名向当地公交机构提出改善无障碍通行的请求。这体现了怎样的公共参与？"), [
      pair("They are petitioning a public agency for a change.", "他们在向公共机构联名提出建议。"),
      pair("They are voting in an election.", "他们在参加选举投票。"),
      pair("They are approving a new transit budget.", "他们在审批新的公交预算。"),
      pair("They are hired to manage the bus route.", "他们受雇管理这条公交线路。")
    ], pair("A petition is a request to an institution or authority. The bus agency can review the request and decide how to respond.",
      "联名请求是向有关机构表达诉求的一种方式。公交机构可以研究问题，再决定怎样回应。"))
  ];

  const quiz = $("#quiz-game");
  const quizRead = $("#read-quiz");
  const titlePrefix = pair("Textbook unit", "对应教材");
  const textbook = pair("Grade 8, Book 1, Unit 1, Lessons 1–2", "八年级上册第一单元第 1—2 课");
  const lessonTitle = pair($("h1").textContent, $("h1").dataset.zh);
  const homeLabel = pair("Genius Classroom", "天才课堂");
  const subjectLabel = pair("Civics: Morality and Rule of Law (China)", "道德与法治");
  const read = (nodes, button) => {
    const texts = nodes.flatMap(node => Lab.readUnits(node)?.parts || [node.dataset.rolesText || node.textContent.trim()]).filter(Boolean);
    Lab.stopSpeech();
    const lang = Lab.lang;
    let index = 0;
    const next = ok => {
      if (ok === false || index >= texts.length || Lab.lang !== lang) return;
      Lab.speak(texts[index++], { lang, inner: true, onend: next });
    };
    next(true);
    if (document.activeElement !== button) button.focus({ preventScroll: true });
  };

  $("#read-map").addEventListener("click", event => read(
    ["#role-title", "#role-story", "#role-limit", "#map-progress", "#map-status"].map(id => $(id)), event.currentTarget));
  $("#read-plan").addEventListener("click", event => read(
    $$("#case-context,#case-feedback,#plan-results h4,#plan-results p,#plan-results li"), event.currentTarget));
  quizRead.addEventListener("click", () => {
    const explain = $(".explain", quiz);
    const items = explain.textContent.trim() ? $$(".feedback,.explain", quiz) : $$(".qtext,.opt", quiz);
    read(items, quizRead);
  });

  function configureSharedPage() {
    const footer = $(".lab-footer");
    const reference = $("p", footer);
    const prefix = document.createElement("span");
    const citation = document.createElement("span");
    prefix.dataset.zh = titlePrefix.zh + "：";
    prefix.textContent = titlePrefix.en + ": ";
    citation.dataset.zh = textbook.zh;
    citation.textContent = textbook.en;
    reference.replaceChildren(prefix, citation);
    const links = [
      ["prev", "youth-emotions.html", pair("Growing Up: Adolescence & Emotions", "青春时光与情绪")],
      ["next", "online-life.html", pair("Life Online: Digital Citizenship", "网络生活新空间")]
    ];
    const nav = document.createElement("div");
    nav.className = "pn";
    for (const [direction, href, label] of links) {
      const link = document.createElement("a");
      link.className = "card " + direction;
      link.href = href;
      link.dataset.labLink = "";
      const hint = document.createElement("small");
      hint.textContent = Lab.UI[direction].en;
      hint.dataset.zh = Lab.UI[direction].zh;
      const title = document.createElement("b");
      title.textContent = label.en;
      title.dataset.zh = label.zh;
      link.append(hint, title);
      nav.append(link);
    }
    $(".pn", footer)?.remove();
    footer.prepend(nav);
    const crumb = $(".lab-nav .crumb");
    const subjectName = $(".lab-nav .crumb a span");
    subjectName.textContent = "Civics";
    subjectName.dataset.zh = subjectLabel.zh;
    if (crumb && !$(".t", crumb)) {
      const current = document.createElement("span");
      current.className = "t";
      current.setAttribute("aria-current", "page");
      const label = document.createElement("span");
      label.dataset.zh = lessonTitle.zh;
      label.textContent = lessonTitle.en;
      current.append("/ ", label);
      crumb.append(current);
    }
  }

  Lab.ready(() => {
    configureSharedPage();
    Lab.quiz(quiz, questions, { count: questions.length });
    const prompt = $(".qtext", quiz);
    const feedbackNode = $(".feedback", quiz);
    const explanation = $(".explain", quiz);
    prompt.tabIndex = -1;
    feedbackNode.setAttribute("role", "status");
    explanation.id = "quiz-answer-details";
    $(".qnext", quiz).setAttribute("aria-describedby", explanation.id);
    quiz.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (button?.matches(".opt")) $(".qnext", quiz).focus();
      if (button?.matches(".qnext")) prompt.focus();
    });
  });

  const description = $("meta[name=description]");
  const descriptionEn = description.content;
  const photo = $(".hero-photo img");
  const altEn = photo.alt;
  Lab.onLang(() => {
    document.title = L(lessonTitle) + " · " + L(homeLabel);
    description.content = L(pair(descriptionEn, description.dataset.contentZh));
    photo.alt = L(pair(altEn, photo.dataset.altZh));
    $(".lab-nav .home").setAttribute("aria-label", L(homeLabel));
    $(".lab-nav .crumb a").setAttribute("aria-label", L(subjectLabel));
    for (const [selector, label] of [
      [".lab-voice", pair("Read-aloud voice", "朗读声音")], [".lab-theme", Lab.UI.theme]
    ]) {
      const control = $(selector);
      control.setAttribute("aria-label", L(label));
      control.title = L(label);
    }
    $$(".lab-lang button").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.lang === Lab.lang)));
    renderMap();
    renderCase();
  });

  const rows = pairs => pairs.flatMap(({ en, zh }) => [[en, "en"], [zh, "zh"]]);
  const questionTexts = questions.flatMap(({ q, options, explain, answer }) => [
    q, ...options, explain, pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
  ]);
  const formatBoth = (template, values) => pair(
    template.en.replace(/\{(\w+)\}/g, (_, key) => values[key]),
    template.zh.replace(/\{(\w+)\}/g, (_, key) => values[key])
  );
  Lab.readAll(() => [
    ...$$("[data-zh]").flatMap(element => rows([pair(element.dataset.en ?? element.textContent, element.dataset.zh)])),
    ...Lab.blockTexts($(".hero")),
    ...rows([
      ...places.map(place => place.name), ...people.flatMap(({ name, story, limit }) => [name, story, limit]),
      ...Object.values(mapText), ...Object.values(caseText), pair(altEn, photo.dataset.altZh), homeLabel, subjectLabel,
      ...Array.from({ length: people.length + 1 }, (_, count) => mapProgress(count)),
      ...Array.from({ length: 5 }, (_, points) => spending(points)),
      ...[2, 3].flatMap(total => Array.from({ length: total + 1 }, (_, count) => reach(count, total))),
      ...riders.flatMap(rider => [caseText.noNews, caseText.shuttle, rider.steps ? caseText.detour : caseText.stairs]
        .map(outcome => riderResult(rider, outcome))),
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...Array.from({ length: questions.length }, (_, i) => formatBoth(Lab.UI.q, { n: i + 1, t: questions.length })),
      ...Array.from({ length: questions.length + 1 }, (_, s) => formatBoth(Lab.UI.done, { s, t: questions.length })),
      ...questionTexts
    ])
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(questionTexts));
})();
