(() => {
  "use strict";

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const format = (message, values) => pair(...["en", "zh"].map(lang =>
    message[lang].replace(/\{(\w+)\}/g, (_, key) => values[key]?.[lang] ?? values[key])));
  const rows = messages => messages.flatMap(({ en, zh }) => [[en, "en"], [zh, "zh"]]);
  const setText = (node, message) => {
    const key = L(message);
    if (node.dataset.lifeText !== key) {
      node.dataset.lifeText = key;
      node.textContent = key;
    }
  };

  const stories = [
    {
      name: pair("Before the ride", "出发之前"),
      text: pair("Bo notices his bike helmet wobbles when he moves his head. Before riding, he asks an adult to help adjust the fit.",
        "小博一转头，骑行头盔就晃动。他先请成年人帮忙调好头盔，再骑车出发。"),
      kind: "care",
      why: pair("Bo takes action before the ride to reduce an injury risk.", "小博在出发前做好防护，降低了受伤的风险。"),
      hint: pair("When does Bo act, and what is he trying to prevent?", "小博在什么时候采取行动？他想预防什么？")
    },
    {
      name: pair("A place to talk", "找个地方说说话"),
      text: pair("When Mai says she has been feeling overwhelmed, Nia listens in a quiet spot and offers to go with her to talk to a trusted adult.",
        "小麦说自己最近压力很大。小宁陪她到安静的地方，认真听她说，还问她要不要一起找信赖的成年人聊聊。"),
      kind: "care",
      why: pair("Nia listens and helps Mai reach someone who can offer more support.", "小宁认真倾听，也愿意陪小麦去找能提供更多支持的人。"),
      hint: pair("Which choice fits listening and helping someone find support?", "认真倾听、陪人求助，最贴近哪一类？")
    },
    {
      name: pair("The empty tray", "空空的育苗盘"),
      text: pair("Jay’s seeds fail to sprout. He feels disappointed, asks the garden coordinator for advice and tries again with a smaller tray.",
        "阿杰种下的种子没发芽。他有点失望，便向菜园负责人请教，换个小一点的育苗盘再试一次。"),
      kind: "resilience",
      why: pair("Jay asks for help and changes his approach after his first attempt fails.", "第一次没成功，阿杰主动请教，又调整了做法。"),
      hint: pair("What changes after Jay’s first attempt?", "第一次尝试之后，阿杰做了什么调整？")
    },
    {
      name: pair("A rehearsal falls through", "排练临时取消"),
      text: pair("The room for Eli’s rehearsal is unavailable. After a break, he chooses one passage to practice quietly at home.",
        "排练室临时用不了。小力歇了一会儿，挑出一小段，回家轻声练习。"),
      kind: "resilience",
      why: pair("Eli gives himself a break and makes a smaller plan that still moves him toward his goal.", "小力先歇一歇，再把目标拆小，继续向前走了一步。"),
      hint: pair("Look at what Eli does after the room becomes unavailable.", "留意排练室用不了以后，小力是怎么安排的。")
    },
    {
      name: pair("Signs you can read easily", "看得清的标牌"),
      text: pair("A visitor says the tiny letters on the plant signs are hard to read. Lin tests larger lettering with the visitor and shares the revised signs with the garden coordinator.",
        "一位访客说标牌上的字太小，看不清。小林请访客试读大字版，再把改好的标牌交给菜园负责人。"),
      kind: "contribution",
      why: pair("Lin uses her skills and a visitor’s feedback to meet a need in the garden.", "小林用自己的绘画特长，根据访客的反馈做出了更易读的标牌。"),
      hint: pair("Whose need guides Lin’s redesign?", "小林是为了回应谁的需要而改标牌的？")
    },
    {
      name: pair("Room on the table", "桌上留个位置"),
      text: pair("At a seed swap, Ana and a volunteer make space on a lower table so more visitors can reach the seed packets.",
        "种子交换会上，小安和一位志愿者腾出一张较矮的桌子，让更多访客够得着种子包。"),
      kind: "contribution",
      why: pair("Ana and the volunteer change the setup so more people can take part.", "小安和志愿者调整了现场布置，让更多人能参与。"),
      hint: pair("Who can take part because Ana changes the setup?", "小安调整布置之后，哪些人更容易参与了？")
    }
  ];

  const storyText = {
    count: pair("Story {n} of {total}", "第 {n} 张，共 {total} 张"),
    pick: pair("Choose the best fit for this story.", "请选择最贴切的一类。"),
    right: pair("Good fit. {why}", "分对了。{why}"),
    retry: pair("Try another category. {hint}", "再试一类。{hint}"),
    next: pair("Next story", "下一张"),
    finish: pair("Finish sorting", "完成分类"),
    done: pair("All six stories sorted", "六张故事卡已分完"),
    think: pair("A helpful action has a reason. Notice the need, the risk or the setback that led to it.",
      "每个行动都有缘由。回想一下，人物是看到了什么需要、什么风险，或遇到了什么挫折？")
  };
  let storyOrder = Lab.shuffle(stories);
  let storyIndex = 0;
  let storyResult = "";

  function renderStory() {
    const current = storyOrder[storyIndex];
    const choices = $("#story-choices");
    const next = $("#story-next");
    $("#story-count").hidden = choices.hidden = !current;
    $("#story-text").hidden = !current;
    $("#try-week").hidden = !!current;
    next.hidden = !current || storyResult !== "right";
    const feedback = $("#story-feedback");
    feedback.dataset.result = storyResult;
    if (!current) {
      setText($("#story-name"), storyText.done);
      setText(feedback, storyText.think);
      return;
    }

    setText($("#story-count"), format(storyText.count, { n: storyIndex + 1, total: stories.length }));
    setText($("#story-name"), current.name);
    setText($("#story-text"), current.text);
    setText(next, storyIndex + 1 === stories.length ? storyText.finish : storyText.next);
    $$("#story-choices button").forEach(button => {
      button.disabled = storyResult === "right";
      button.classList.toggle("life-selected", storyResult === "right" && button.dataset.kind === current.kind);
    });
    const message = {
      right: format(storyText.right, { why: current.why }),
      retry: format(storyText.retry, { hint: current.hint })
    };
    setText(feedback, message[storyResult] || storyText.pick);
  }

  const actions = [
    {
      id: "rest", cost: 1,
      name: pair("Take a quiet break and check in with a trusted adult.", "安静歇一会儿，再找信赖的成年人聊聊。"),
      reason: pair("It gives Lin time to rest and a chance to ask for support.", "小林可以休息一下，也有机会开口求助。")
    },
    {
      id: "letter", cost: 2,
      name: pair("Test two large-letter designs at home with someone Lin knows.", "在家请熟悉的人帮忙试读两种大字标牌。"),
      reason: pair("Feedback can make the signs easier to read while Lin works from home.", "小林在家就能收集反馈，把标牌做得更易读。")
    },
    {
      id: "install", cost: 3, outdoors: true,
      name: pair("Help the coordinator place signs in the garden.", "和负责人一起到菜园摆放标牌。")
    },
    {
      id: "call", cost: 2,
      name: pair("Call the coordinator to agree on which signs need replacing first.", "打电话和负责人商量，哪些标牌需要优先更换。"),
      reason: pair("Lin can use the coordinator’s feedback to decide what the garden needs first.", "小林可以听取负责人的意见，先解决菜园最急的需要。")
    }
  ];

  const weekText = {
    first: pair("The first plan", "第一次安排"),
    changed: pair("Plans change", "新情况来了"),
    firstEvent: pair("Lin has five blocks of free time this week.", "小林这周有 5 个时间块可以自由安排。"),
    changedEvent: pair("A family commitment leaves Lin with three blocks. The garden is also closed this week, so the on-site task must wait.",
      "家里临时有事，小林只剩 3 个时间块。菜园这周也关闭了，现场摆放标牌的事要往后推。"),
    block: pair("{n} block", "{n} 个时间块"),
    blocks: pair("{n} blocks", "{n} 个时间块"),
    free: pair("{n} of {total} blocks free.", "还剩 {n} / {total} 个时间块。"),
    overOne: pair("Over by 1 block.", "超出 1 个时间块。"),
    over: pair("Over by {n} blocks.", "超出 {n} 个时间块。"),
    closed: pair("Unavailable this week.", "本周无法进行。"),
    tryChange: pair("See what changes", "看看有什么变化"),
    check: pair("Check the revised plan", "检查修改后的计划"),
    start: pair("Choose at least one action that helps the garden.", "至少选一项能帮到菜园的行动。"),
    needsHelp: pair("A break is a good choice for Lin’s well-being. For this plan, add one way to help the garden, too.", "休息有助于小林保持身心健康。这次练习还需要加上一项能帮到菜园的行动。"),
    ready: pair("This plan fits. See what happens when the week changes.", "这份计划可行。接下来看看这一周会发生什么变化。"),
    reduce: pair("Uncheck an action or choose a shorter combination.", "去掉一项，或换成用时更短的组合。"),
    removeOutdoor: pair("The garden is closed. Uncheck the on-site task and consider what Lin can do elsewhere.",
      "菜园关闭了。请去掉现场任务，想一想小林在别处还能做什么。"),
    chooseReason: pair("Choose a reason that explains one of the actions you kept or added.", "选一条理由，解释你保留或新增的一项行动。"),
    readyToCheck: pair("You’ve chosen a reason. Check whether it fits an action in the revised plan.", "你已选好理由，检查它能否说明调整后的一项行动。"),
    mismatch: pair("That reason goes with a different action. Choose one that explains what Lin will actually do.",
      "这条理由对应另一项行动。请选一条能解释小林实际安排的理由。"),
    same: pair("The original actions still fit. Your reason explains why one of them is worth keeping.",
      "原先的行动仍可行。你的理由说明了其中一项为什么值得保留。"),
    revised: pair("The revised plan fits this week, and your reason explains why one of its actions matters.",
      "修改后的计划适合这一周。你的理由也说明了其中一项行动为什么有意义。")
  };

  const initialBudget = 5;
  const changedBudget = 3;
  let original = null;
  let checkedPlan = false;
  let reasonTried = false;
  const taskFields = $("#week-tasks");
  const reasonFields = $("#week-reasons");
  const inputs = new Map();

  function addChoice(host, type, action, message) {
    const label = document.createElement("label");
    label.className = type === "checkbox" ? "life-task" : "life-reason";
    const input = document.createElement("input");
    input.type = type;
    input.name = type === "checkbox" ? "week-task" : "week-reason";
    input.value = action.id;
    const title = document.createElement("span");
    title.className = "life-choice-name";
    label.append(input, title);
    host.append(label);
    return { input, title, message, label };
  }

  const choices = actions.map(action => {
    const choice = addChoice(taskFields, "checkbox", action, action.name);
    inputs.set(action.id, choice.input);
    choice.cost = document.createElement("span");
    choice.cost.className = "life-cost";
    choice.availability = document.createElement("span");
    choice.availability.className = "life-availability";
    choice.label.append(choice.cost, choice.availability);
    return { ...choice, action };
  });
  const reasons = actions.filter(action => action.reason)
    .map(action => addChoice(reasonFields, "radio", action, action.reason));

  const selected = () => actions.filter(action => inputs.get(action.id).checked);
  function showPlan(list, items) {
    while (list.children.length > items.length) list.lastElementChild.remove();
    while (list.children.length < items.length) list.append(document.createElement("li"));
    items.forEach((action, index) => setText(list.children[index], action.name));
  }

  function renderWeek() {
    const changed = !!original;
    const budget = changed ? changedBudget : initialBudget;
    const picked = selected();
    const helpsGarden = picked.some(action => action.id !== "rest");
    const used = picked.reduce((sum, action) => sum + action.cost, 0);
    const remaining = budget - used;
    const outdoor = changed && picked.some(action => action.outdoors);
    const reason = reasons.find(option => option.input.checked);
    const reasonFits = reason && picked.some(action => action.id === reason.input.value);

    setText($("#week-state"), changed ? weekText.changed : weekText.first);
    setText($("#week-event"), changed ? weekText.changedEvent : weekText.firstEvent);
    setText($("#week-budget"), remaining >= 0
      ? format(weekText.free, { n: remaining, total: budget })
      : remaining === -1 ? weekText.overOne : format(weekText.over, { n: -remaining }));
    const tokens = $("#week-tokens");
    while (tokens.children.length < budget) tokens.append(document.createElement("i"));
    while (tokens.children.length > budget) tokens.lastElementChild.remove();
    Array.from(tokens.children).forEach((node, i) => node.classList.toggle("life-spent", i < used));

    choices.forEach(({ input, title, message, cost, availability, action }) => {
      setText(title, message);
      setText(cost, format(action.cost === 1 ? weekText.block : weekText.blocks, { n: action.cost }));
      availability.hidden = !changed || !action.outdoors;
      input.disabled = !availability.hidden && !input.checked;
      if (!availability.hidden) setText(availability, weekText.closed);
    });
    reasons.forEach(({ title, message }) => setText(title, message));
    reasonFields.hidden = $("#before").hidden = !changed;
    $("#after").hidden = !checkedPlan;
    if (original) showPlan($("#before-list"), original);
    if (checkedPlan) {
      showPlan($("#after-list"), picked);
      setText($("#after-reason"), reason.message);
    }
    setText($("#week-check"), changed ? weekText.check : weekText.tryChange);

    let feedback;
    if (outdoor) feedback = weekText.removeOutdoor;
    else if (remaining < 0) feedback = weekText.reduce;
    else if (!picked.length) feedback = weekText.start;
    else if (!helpsGarden) feedback = weekText.needsHelp;
    else if (!changed) feedback = weekText.ready;
    else if (!reason) feedback = weekText.chooseReason;
    else if (!reasonTried) feedback = weekText.readyToCheck;
    else if (!reasonFits) feedback = weekText.mismatch;
    else feedback = picked.length === original.length && picked.every(action => original.includes(action))
      ? weekText.same : weekText.revised;

    const status = $("#week-feedback");
    status.dataset.result = checkedPlan ? "right" : outdoor || remaining < 0 || (reasonTried && !reasonFits) ? "retry" : "";
    setText(status, feedback);

    return { picked, canAdvance: helpsGarden && remaining >= 0 && !outdoor, reasonFits };
  }

  const question = (en, zh, answer, options, explainEn, explainZh) => ({
    q: pair(en, zh), answer, options: options.map(option => pair(...option)), explain: pair(explainEn, explainZh)
  });
  const questions = [
    question("A friend’s bike helmet is loose. What shows care before the ride?", "朋友的骑行头盔有些松。出发前怎样做体现了相互关爱？", 1, [
      ["Ride together and fix it when you get back.", "先一起骑，回来再调。"],
      ["Pause and get help fitting the helmet correctly.", "先停下来，请人帮忙把头盔调好。"],
      ["Tighten only the chin strap as much as possible.", "只把下巴处的系带勒到最紧。"]
    ], "A well-fitting, correctly worn helmet helps lower the risk of head injury. Ask for help with the fit if needed.",
    "正确佩戴合适的头盔，有助于降低头部受伤的风险。自己调不好时，可以请人帮忙。"),
    question("Which situation is a setback that has already happened?", "哪种情况是已经发生的挫折？", 2, [
      ["You plan to bike without a helmet.", "你打算不戴头盔骑车。"],
      ["A backpack is still blocking the exit.", "出口还被一个书包挡着。"],
      ["The seeds you planted last week didn’t sprout.", "你上周种下的种子没发芽。"]
    ], "The seeds failed to grow, so the response is to consider what happened and adjust. The other choices describe risks you can reduce before someone is hurt.",
    "种子没发芽，事情已经发生，可以分析原因、调整做法。另两项是可以事先降低的安全风险。"),
    question("Worry has been keeping a friend awake and interfering with their day. How can you help?", "朋友最近总为一些事烦恼，睡不好，也影响了白天的生活。你可以怎样帮助？", 0, [
      ["Listen and offer to go with them to a trusted adult.", "听朋友说说，问问要不要陪他们去找信赖的成年人。"],
      ["Tell them to handle it alone until it goes away.", "让朋友自己撑过去，等它自然好转。"],
      ["Share their story in a group chat so everyone knows.", "把朋友的经历发到群聊里，让大家都知道。"]
    ], "Listening helps a friend feel heard. A trusted adult can help them find more support, including professional help when needed.",
    "认真倾听能让朋友感到被理解。可信赖的成年人可以帮忙寻找更多支持，必要时也能协助联系专业人士。"),
    question("The rehearsal is canceled. What is a constructive response to the setback?", "排练取消了。怎样应对这个挫折更有帮助？", 2, [
      ["Decide you’ll never improve.", "认定自己永远也练不好。"],
      ["Skip rest and practice until you’re exhausted.", "不休息，一直练到筋疲力尽。"],
      ["Take a break and choose one part you can practice elsewhere.", "先歇一歇，再挑一段可以换个地方练习的内容。"]
    ], "A pause can give you room to think. Practicing one part still helps you prepare for the next rehearsal.",
    "先休息片刻，可以留出思考的时间。先练其中一段，也能为下次排练做准备。"),
    question("Which action best shows that Lin values the people who use the garden signs?", "哪项行动最能体现小林在为使用标牌的人着想？", 1, [
      ["Draw a sign that looks good from her seat.", "从自己的座位看过去好看就行。"],
      ["Ask a visitor to test the new lettering.", "请一位访客试读新版标牌。"],
      ["Make as many signs as she can before asking anyone.", "先尽量多做一些标牌，再问别人意见。"]
    ], "Testing with a visitor gives Lin evidence about whether the new signs work for someone who will use them.",
    "请访客试读，小林就能知道新版标牌对实际使用的人是否更好读。"),
    question("Lin has three blocks, and the garden is closed. Which plan can she carry out this week?", "小林只剩 3 个时间块，菜园这周也关了。哪份计划能在本周完成？", 1, [
      ["Use three blocks to set out signs in the garden.", "花 3 个时间块到菜园摆放标牌。"],
      ["Use one block for a break and two to test lettering at home.", "用 1 个时间块休息，再用 2 个时间块在家试读大字标牌。"],
      ["Use two blocks to test lettering and two to call the coordinator.", "用 2 个时间块试读标牌，再用 2 个时间块和负责人通话。"]
    ], "One plus two makes three. Both actions are possible away from the garden.",
    "1 加 2 正好是 3，而且这两件事都可以在菜园以外完成。"),
    question("Lin likes drawing, while Jay likes growing plants. How can both contribute?", "小林喜欢画画，阿杰喜欢种植。两个人怎样都能为菜园出一份力？", 0, [
      ["Make readable signs and raise seedlings to share.", "一个制作易读的标牌，一个培育可以分给大家的幼苗。"],
      ["Both do the same task, even if there’s no need for two people.", "即使不需要两个人，也都做同一件事。"],
      ["Pick whichever task will get the most attention.", "都选最能引人注意的任务。"]
    ], "Lin can make signs that visitors can read easily. Jay can grow seedlings to share with people who want to plant them.",
    "小林能把标牌上的字写清楚，方便访客阅读。阿杰能培育幼苗，分给来种植的人。"),
    question("Which is a specific goal Lin can check at the end of the week?", "哪项目标具体，而且小林能在周末检查完成情况？", 2, [
      ["Help as much as possible someday.", "以后找机会多帮忙。"],
      ["Make everyone like every garden sign.", "让每个人都喜欢所有菜园标牌。"],
      ["Ask one person to test two designs and note which is easier to read.", "请一人试读两种标牌，记下哪一种更易读。"]
    ], "At the end of the week, Lin can check whether she asked someone to test both signs and wrote down which was easier to read.",
    "周末，小林可以看看自己有没有请人试读两种标牌，并记下哪一种更易读。"),
    question("A garden volunteer needs to leave early to rest. What respects both the person and the group?", "一位菜园志愿者需要早点回去休息。怎么做既尊重对方，也照顾到大家的需要？", 1, [
      ["Tell them that only people who finish the most work deserve respect.", "告诉对方，只有干活最多的人才值得尊重。"],
      ["Agree on a handoff with the coordinator and give the person time to rest.", "和负责人商量怎样交接，让这位志愿者有时间休息。"],
      ["Ask them to keep working until everyone else is done.", "要求对方坚持干到别人都做完。"]
    ], "Everyone deserves respect. A handoff lets the person rest and gives the group a way to continue.",
    "每个人都值得尊重。商量好交接，既能让对方休息，也能让大家继续完成任务。")
  ];

  let readRun = 0;
  function stopReading() {
    readRun++;
    Lab.stopSpeech();
  }
  function readText(node) {
    const copy = node.cloneNode(true);
    $$("rt, rp, .py, [data-noread]", copy).forEach(annotation => annotation.remove());
    return copy.textContent.trim();
  }
  function readNodes(nodes) {
    const parts = nodes.filter(node => node?.getClientRects().length).map(readText).filter(Boolean);
    stopReading();
    const run = readRun;
    const lang = Lab.lang;
    function next(index) {
      if (run !== readRun || index >= parts.length) return;
      Lab.speak(parts[index], { lang, inner: true, onend: ok => { if (ok) next(index + 1); } });
    }
    next(0);
  }
  $$("[data-listen]").forEach(button => button.addEventListener("click", () => {
    readNodes($$(button.dataset.listen));
  }));
  $("#quiz-read").addEventListener("click", () => {
    const prompt = $(".qtext", quiz);
    const feedback = $(".feedback", quiz);
    const counter = $("small", prompt);
    if (feedback.textContent) readNodes([feedback, $(".explain", quiz)]);
    else if (counter) readNodes([counter, prompt, ...$$(".opt", quiz)]);
    else readNodes([$("span", prompt)]);
  });

  $$("#story-choices button").forEach(button => button.addEventListener("click", () => {
    stopReading();
    storyResult = button.dataset.kind === storyOrder[storyIndex].kind ? "right" : "retry";
    renderStory();
    if (storyResult === "right") $("#story-next").focus();
  }));
  $("#story-next").addEventListener("click", () => {
    stopReading();
    storyIndex++;
    storyResult = "";
    renderStory();
    $("#story-name").focus();
  });
  $("#story-reset").addEventListener("click", () => {
    stopReading();
    storyOrder = Lab.shuffle(stories);
    storyIndex = 0;
    storyResult = "";
    renderStory();
    $("#story-name").focus();
  });

  $(".life-week").addEventListener("change", event => {
    stopReading();
    checkedPlan = reasonTried = false;
    const active = document.activeElement === event.target;
    renderWeek();
    if (active && event.target.disabled) inputs.get("call").focus();
  });
  $("#week-check").addEventListener("click", () => {
    stopReading();
    const plan = renderWeek();
    if (!plan.canAdvance) {
      (plan.picked.length ? $("#week-feedback") : choices[0].input).focus();
      return;
    }
    if (!original) {
      original = plan.picked;
      renderWeek();
      $("#week-state").focus();
      return;
    }
    reasonTried = true;
    checkedPlan = !!plan.reasonFits;
    renderWeek();
    $("#week-feedback").focus();
  });
  $("#week-reset").addEventListener("click", () => {
    stopReading();
    [...choices, ...reasons].forEach(option => { option.input.checked = false; });
    $("#before-list").replaceChildren();
    $("#after-list").replaceChildren();
    original = null;
    checkedPlan = reasonTried = false;
    renderWeek();
    $("#week-state").focus();
  });

  const heading = $(".life-hero h1");
  const pageTitle = pair(heading.textContent, heading.dataset.zhHtml.replace("<br>", ""));
  const quiz = $("#lesson-quiz");
  const voiceLabel = pair("Read-aloud voice", "朗读声音");
  const image = $(".life-hero-photo img");
  const imageAlt = pair(image.alt, image.dataset.altZh);
  const description = $('meta[name="description"]');
  const pageDescription = pair(description.content, description.dataset.contentZh);
  const subject = pair("Civics", "道德与法治");

  Lab.ready(() => {
    const footer = $(".lab-footer");
    footer.replaceChildren($("#life-footer").content.cloneNode(true));
    const breadcrumb = $(".lab-nav .crumb");
    if (breadcrumb && !$(".t", breadcrumb)) {
      const current = document.createElement("span");
      current.className = "t";
      current.append("/ ");
      const label = document.createElement("span");
      label.textContent = pageTitle.en;
      label.dataset.zh = pageTitle.zh;
      current.append(label);
      breadcrumb.append(current);
    }
    $(".lab-nav .crumb .t")?.setAttribute("aria-current", "page");
    const crumb = $(".lab-nav .crumb a span");
    if (crumb) {
      crumb.textContent = subject.en;
      crumb.dataset.zh = subject.zh;
    }

    const voice = $(".lab-voice");
    voice.setAttribute("aria-expanded", "false");
    voice.addEventListener("click", event => {
      const panel = $(".lab-vpanel");
      if (panel && event.detail === 0) $("select, input, button", panel)?.focus();
    });
    new MutationObserver(() => {
      const panel = $(".lab-vpanel");
      voice.setAttribute("aria-expanded", String(Boolean(panel)));
      if (panel) {
        panel.id = "life-voice-settings";
        voice.setAttribute("aria-controls", panel.id);
      } else {
        voice.removeAttribute("aria-controls");
      }
    }).observe(document.body, { childList: true });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && $(".lab-vpanel")) {
        Lab.voicePanel();
        voice.focus();
      }
    });

    Lab.quiz(quiz, questions, { count: questions.length });
    const prompt = $(".qtext", quiz);
    prompt.tabIndex = -1;
    prompt.id = "life-question";
    const options = $(".opts", quiz);
    options.setAttribute("role", "group");
    options.setAttribute("aria-labelledby", prompt.id);
    $(".feedback", quiz).setAttribute("role", "status");
    $(".feedback", quiz).id = "life-quiz-feedback";
    $(".explain", quiz).id = "life-quiz-explain";
    $(".qnext", quiz).setAttribute("aria-describedby", "life-quiz-feedback life-quiz-explain");
    quiz.addEventListener("click", event => {
      const target = event.target.closest(".opt, .qnext");
      if (!target) return;
      stopReading();
      if (target.matches(".opt")) $(".qnext", quiz).focus();
      else prompt.focus();
    });
  });

  Lab.onLang(() => {
    readRun++;
    document.title = L(pageTitle) + " · " + L(Lab.UI.home);
    description.content = L(pageDescription);
    image.alt = L(imageAlt);
    for (const [selector, label] of [
      [".lab-nav .home", Lab.UI.home], [".lab-nav .crumb a", subject],
      [".lab-voice", voiceLabel], [".lab-theme", Lab.UI.theme]
    ]) {
      const button = $(selector);
      if (button) button.title = button.ariaLabel = L(label);
    }
    $$(".lab-lang button").forEach(button => {
      button.ariaPressed = String(button.dataset.lang === Lab.lang);
      button.ariaLabel = L(button.dataset.lang === "en" ? pair("English", "英语") : pair("Chinese", "中文"));
    });
    renderStory();
    renderWeek();
  });

  const quizText = [
    ...questions.flatMap(({ q, options, explain, answer }) => [
      q, ...options, explain,
      pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
    ]),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...questions.map((_, i) => format(Lab.UI.q, { n: i + 1, t: questions.length })),
    ...Array.from({ length: questions.length + 1 }, (_, s) => format(Lab.UI.done, { s, t: questions.length }))
  ];
  const storyPool = [
    ...stories.flatMap(({ name, text }) => [name, text]),
    ...stories.map(({ why }) => format(storyText.right, { why })),
    ...stories.map(({ hint }) => format(storyText.retry, { hint })),
    ...stories.map((_, i) => format(storyText.count, { n: i + 1, total: stories.length })),
    storyText.pick, storyText.next, storyText.finish, storyText.done, storyText.think
  ];
  const weekReadings = [
    ...Object.values(weekText).filter(message => !message.en.includes("{")),
    ...actions.flatMap(action => [
      action.name, format(action.cost === 1 ? weekText.block : weekText.blocks, { n: action.cost }),
      ...(action.reason ? [action.reason] : [])
    ]),
    ...[initialBudget, changedBudget].flatMap(total =>
      Array.from({ length: total + 1 }, (_, n) => format(weekText.free, { n, total }))),
    ...Array.from({ length: actions.reduce((sum, action) => sum + action.cost, 0) - changedBudget - 1 },
      (_, i) => format(weekText.over, { n: i + 2 }))
  ];

  Lab.readAll(() => [
    ...rows($$("[data-zh]").map(node => pair(node.dataset.en ?? node.textContent, node.dataset.zh))),
    ...rows([pageTitle, imageAlt, voiceLabel, Lab.UI.theme, pair("EN", "中文"), pair("Pinyin", "拼"),
      ...storyPool, ...weekReadings, ...quizText]),
    ...Lab.blockTexts($(".life-hero")),
    ...Lab.blockTexts($("main"))
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(rows([...storyPool, ...quizText]));
  }
})();
