(() => {
  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const quizSpeech = value => value.replace(/^[✅❌🎉]\s*|\s*[▶↺]$/gu, "");
  const title = text("Dignity, Confidence & Perseverance", "焕发青春活力：自尊、自信、自强");
  const descriptionNode = $('meta[name="description"]');
  const description = text(descriptionNode.content, descriptionNode.dataset.contentZh);
  const copy = {
    startOver: text("Start over", "从头开始"),
    replay: text("Rehearse with the same cards", "用相同的证据卡再排练"),
    next: text("Go to the next round", "进入下一轮"),
    finish: text("Review the three rounds", "回看三轮排练"),
    speak: text("Stop reading", "停止朗读"),
    voice: text("Read-aloud settings", "朗读设置"),
    language: text("Language", "语言"),
    reply: text("Your reply", "你选的回应"),
    drawnCard: text("Evidence you drew", "你抽到的证据"),
    assertiveness: text("Speaking up", "表达立场"),
    evidence: text("Use of evidence", "运用证据"),
    effort: text("Practice effort", "练习投入"),
    nextEffect: text("What changed next", "下一轮有什么变化"),
    clear: text("Clear and respectful", "清楚而尊重他人"),
    withdrawn: text("Concern left unstated", "没有说出顾虑"),
    dismissive: text("Dismisses the other person", "轻视对方的意见"),
    overconfident: text("Overstates what the team knows", "说得比团队知道的更肯定"),
    usesCard: text("Uses the card directly", "直接用到证据卡"),
    asksForFact: text("Asks for something to check", "追问可以核实的细节"),
    noEvidence: text("Leaves the information unused", "没有用到手头的信息"),
    finalEffort: text("Practice time was set in rounds 1 and 2.", "练习时间在前两轮安排。"),
    footer: text("Grade 7 Civics · Unit 2 · Dignity, Confidence & Perseverance", "统编《道德与法治》七年级下册 · 第二单元 · 焕发青春活力")
  };
  const names = [
    text("First run-through", "第一次试讲"),
    text("Fix the unclear part", "改进讲不清楚的地方"),
    text("The presentation", "正式展示")
  ];
  const cost = [
    text("Save the time for later", "把这段时间留着"),
    text("1 block · 5 minutes", "1 个时间块 · 5 分钟"),
    text("2 blocks · 10 minutes", "2 个时间块 · 10 分钟")
  ];
  const totalBudget = 3;
  const sequence = names.map((_, i) => text(`Round ${i + 1} of ${names.length}`, `第 ${i + 1} 轮，共 ${names.length} 轮`));
  const remaining = [
    text("No practice blocks left", "已用完练习时间"),
    text("1 practice block left", "还剩 1 个练习时间块"),
    text("2 practice blocks left", "还剩 2 个练习时间块"),
    text("3 practice blocks left", "还剩 3 个练习时间块")
  ];
  const spent = remaining.map((_, n) => text(`You used ${n * 5} of the 15 practice minutes.`, `用了 ${n * 5} 分钟练习，共有 15 分钟。`));
  const reply = (en, zh, whyEn, whyZh, assertiveness, evidence) => ({
    line: text(en, zh), why: text(whyEn, whyZh), assertiveness, evidence
  });
  const practice = (en, zh, nextEn, nextZh, blocks) => ({
    label: text(en, zh), effect: text(nextEn, nextZh), blocks
  });

  const rounds = [
    {
      scene: text(
          "You pause during the opening. A teammate says, “You’re just bad at presenting.”",
          "你试讲开场时卡了一下。一位队友说：“你就是不会做展示。”"
      ),
      cards: [
        text("On your first try, a partner found the library using your map after you pointed to the starting point.", "第一次试讲时，你指出起点后，一位伙伴就照着地图找到了图书馆。"),
        text("A practice note shows that you finished the opening clearly once after marking its first few words.", "排练记录显示，你标出开场白最前面的几个词后，有一次顺利讲完了开场。"),
        text("A teammate could repeat the route’s first turn, even though you paused before saying it.", "你说到第一个拐弯处之前停顿了一下，但一位队友还是能把这个拐弯处复述出来。")
      ],
      replies: [
        reply("Tell someone else to do the opening.", "请别人来讲开场。", "Sharing roles can help. Here, the team still needs to find the line that needs work. If speaking up feels unsafe, you can step away and get help.", "分工有时能帮上忙。团队还需要弄清开场的哪一句要改。如果当面说不安全，可以先离开，再找人帮忙。", copy.withdrawn, copy.noEvidence),
        reply("“Please tell me which line was unclear. This card shows something that already worked.”", "“请告诉我哪一句没讲清楚。你看，这张卡上记录了一处有效的讲法。”", "You ask for feedback on the work, share something that worked, and give the team a useful next step.", "你把话题拉回讲解本身，指出一处做得好的地方，也让团队有了可以着手改进的方向。", copy.clear, copy.usesCard),
        reply("“You’re bad at presenting too.”", "“你自己不也讲得不好？”", "A personal remark in return can escalate the exchange. A specific request can help the team get back to the work.", "回一句人身攻击可能让争执升级。提出具体请求，有助于大家回到要做的事上。", copy.dismissive, copy.noEvidence)
      ],
      practice: [
        practice("Rehearse the opening with the map", "对着地图练习开场", "You now have a short opening that points to the starting place.", "你准备好了一句简短的开场白，可以边说边指起点。", 1),
        practice("Ask a teammate to repeat the first turn", "请队友听完后复述第一个拐弯处", "The teammate’s repeat-back helped you choose a clearer landmark for the first turn.", "队友的复述帮你为第一个拐弯处选了一个更清楚的地标。", 2),
        practice("Keep the current opening", "暂时保留原来的开场白", "You bring the original opening into round 2 and keep the practice time free.", "第二轮仍用原来的开场白，练习时间留到后面再用。", 0)
      ]
    },
    {
      scene: text(
        "A listener says, “I lost track of the route after the bridge.” The team has time to change one part.",
        "一位听众说：“过桥以后，我就不知道该往哪儿走了。”团队还有时间改一个地方。"
      ),
      cards: [
        text("On the map, two arrows near the bridge point in different directions. The library route follows the arrow toward the park.", "地图上桥边有两个方向不同的箭头。去图书馆要顺着指向公园的那一个。"),
        text("The printed map shows a bus stop right after the bridge. The current talk skips that landmark.", "纸质地图上，过桥后就有一个公交站。现在的讲稿还没提到这个地标。"),
        text("A listener could trace the whole route when you pointed to each turn in order.", "你按顺序指过每个转弯处后，一位听众就能沿着地图指出整条路线。")
      ],
      revisions: [
        text("“Let’s make the arrow toward the park stand out, then ask someone to trace the route again.”", "“我们把指向公园的箭头标清楚，再请人沿着地图找一遍路线。”"),
        text("“Let’s name the bus stop just after the bridge, then ask someone to trace the route again.”", "“我们加上过桥后公交站这个地标，再请人沿着地图找一遍路线。”"),
        text("“Let’s point to each turn in order, then ask someone to trace the route again.”", "“我们按顺序指出每个转弯处，再请人沿着地图找一遍路线。”")
      ],
      replies: [
        reply("“Thanks. Which direction did you expect to go after the bridge?”", "“谢谢。过桥以后，你原来以为该往哪边走？”", "You turn a general reaction into a question the team can check. The card also gives you a clue to test.", "你把一句笼统的反馈变成了可以核实的问题，证据卡也提供了一个可以验证的线索。", copy.clear, copy.asksForFact),
        reply("“Everyone else got it. Let’s leave it.”", "“别人都听懂了，就这样吧。”", "You miss a chance to learn where the map or the explanation could be clearer.", "这会错过一次改进地图或讲法的机会。", copy.dismissive, copy.noEvidence),
        reply("“Let’s use this card to make one change, then ask someone to trace the route again.”", "“我们根据这张卡改一个地方，再请人顺着地图走一遍。”", "You use a particular clue, choose a manageable revision, and plan a way to check whether it helps.", "你根据一条具体线索做一处能完成的修改，还想好了怎么检验修改是否有用。", copy.clear, copy.usesCard)
      ],
      practice: [
        practice("Write one clear direction for after the bridge", "写清楚过桥后的一个方向", "You bring a shorter instruction for the turn after the bridge.", "正式展示时，你有了一句更简短的话来说明过桥后怎么转弯。", 1),
        practice("Try the revision on a listener and adjust it", "请人试走修改后的路线，再做调整", "A listener tried the revision, and you adjusted the part where they hesitated.", "有人按新讲法试走了一遍，你修改了对方犹豫的地方。", 2),
        practice("Keep the current directions", "暂时保留原来的指路说明", "You bring the current directions to the showcase. The question after the bridge may still come up.", "正式展示仍用原来的指路说明，听众可能还会问过桥后怎么走。", 0)
      ]
    },
    {
      scene: text(
        "During the presentation, a visitor asks whether this is the quickest route. The team checked that the route works but hasn’t timed it against alternatives.",
        "正式展示时，一位来访者问这是不是最快的路线。团队确认过这条路能走通，但还没和别的路线比过用时。"
      ),
      cards: [
        text("Two people followed the route from start to finish. Neither recorded how long it took.", "两个人都沿这条路线从起点走到了终点，但都没有记录用时。"),
        text("A practice reader reached the library using the map. That reader didn’t try any other route.", "一位试用者按地图找到了图书馆，但没有试走其他路线。"),
        text("The team’s route check confirms there’s a crossing at the bridge. It contains no comparison of travel times.", "核查记录确认桥边有过街通道，但没有比较各条路线的用时。")
      ],
      replies: [
        reply("“Yes, we’re sure it’s the fastest.”", "“是的，我们肯定这条路最快。”", "Successful route checks show the map can guide someone. A fastest-route claim needs timed comparisons.", "路线测试成功，说明地图能指路。要说它最快，还需要计时比较。", copy.overconfident, copy.noEvidence),
        reply("“We checked that this route works. We’d need to time other routes before calling it the fastest.”", "“我们确认这条路能走通。要判断它是不是最快，还得计时比较其他路线。”", "You give a confident answer supported by the card and explain what evidence is still missing.", "你用证据卡支持自己的回答，也说明了还缺什么证据。", copy.clear, copy.usesCard),
        reply("Pass the question to someone else without sharing what the team found.", "把问题交给别人回答，不说团队已经查到了什么。", "A teammate can help answer. You can also contribute one useful fact from the team’s checks.", "队友可以帮忙回答，你也可以补充一条团队已经核实的事实。", copy.withdrawn, copy.noEvidence)
      ]
    }
  ];

  const question = (en, zh, options, answer, whyEn, whyZh) => ({
    q: text(en, zh), options: options.map(([en, zh]) => text(en, zh)), answer, explain: text(whyEn, whyZh)
  });
  const questions = [
    question("A speaker gets little applause. Which thought shows self-respect?", "一位展示者得到的掌声很少。哪种想法体现了自尊？", [
      ["My worth depends on how many people clap.", "有多少人鼓掌，就说明我有多少价值。"],
      ["I deserve respect, and I can find out what to improve.", "我值得被尊重，也可以找出下次能改进的地方。"],
      ["I should criticize the people who stayed quiet.", "我应该指责没鼓掌的人。"],
      ["I should ignore everything the audience says.", "我不该听观众说的任何话。"]
    ], 1, "Respect for yourself and openness to specific feedback can go together. The audience’s reaction doesn’t set your worth.", "尊重自己和听取具体意见可以同时做到。观众的反应不能决定你的价值。"),
    question("Which comment gives the team something concrete to fix?", "哪句意见能让团队知道具体改哪里？", [
      ["You’re hopeless at this.", "你根本不是做这个的料。"],
      ["You always get it wrong.", "你总是弄错。"],
      ["Other teams are better.", "别的团队更好。"],
      ["The map key is too small to read from the back.", "从后排看不清地图的图例，字太小了。"]
    ], 3, "It names the problem and where it happens. The team can enlarge the key and check visibility from the back again.", "这句意见说清了问题，以及从哪里看不清。团队可以放大图例，再到后排检查。"),
    question("Which is the strongest reason to feel ready to explain a route?", "哪一点最能说明你已经准备好讲解一条路线？", [
      ["A listener followed the map and repeated the turns after practice.", "排练后，一位听众能按地图走通，还能复述怎么转弯。"],
      ["The display board has a neat border.", "展板的边框很整齐。"],
      ["The team has more followers than another team.", "我们团队的关注人数比另一个团队多。"],
      ["I’ve decided I can’t make a mistake.", "我认定自己绝不会出错。"]
    ], 0, "If the listener can follow the route and repeat the turns, your directions are clear. You can be prepared and still feel nervous.", "听众能按地图走通，也能复述怎么转弯，说明你讲清楚了。准备好了，也可能还有一点紧张。"),
    question("The team has five minutes and keeps stumbling on the opening. Which practice fits best?", "团队只有五分钟，却总在开场时卡壳。怎样练最合适？", [
      ["Redesign the whole presentation.", "重新设计整个展示。"],
      ["Spend all five minutes choosing a new title.", "用这五分钟想一个新题目。"],
      ["Practice the first two lines, then ask a teammate if the start is clear.", "练开头两句，再问队友有没有听明白。"],
      ["Run through the whole talk as fast as possible.", "尽量快地把整场展示讲一遍。"]
    ], 2, "Five minutes gives you time to practice the first two lines and ask a teammate whether any part of the opening is still unclear.", "五分钟够练开头两句，再问队友有没有哪一句还没讲清楚。"),
    question("Which plan breaks a confusing explanation into manageable steps?", "哪种计划把一段难懂的说明拆成了做得到的小步骤？", [
      ["Practice until everyone likes it.", "一直练到所有人都喜欢为止。"],
      ["Find the confusing turn, rewrite one line, then ask a listener to test it.", "找出容易走错的转弯处，改一句话，再请人试走。"],
      ["Write every possible detail into the opening.", "把能想到的细节都加进开场白。"],
      ["Wait until the whole map feels easy.", "等到自己觉得整张地图都好讲了再说。"]
    ], 1, "After you rewrite the line, ask a listener to follow the new directions and see whether they take the right turn.", "改完那一句后，请人按新讲法试走，看看对方能不能在那个地方转对。"),
    question("Someone keeps mocking a speaker, and the speaker feels unsafe. What is a good next step?", "有人一直嘲弄展示者，展示者感到不安全。接下来怎样做比较好？", [
      ["Move away if you can do so safely and tell a trusted adult. A friend can go with you.", "能安全离开就先离开，并告诉可信任的成年人。也可以请同伴陪你去求助。"],
      ["Stay until the person apologizes.", "一直留在那里，等对方道歉。"],
      ["Mock the other person back.", "也嘲弄对方几句。"],
      ["Handle it alone to prove you can persevere.", "独自处理，证明自己能坚持。"]
    ], 0, "Getting to safety and asking for support are appropriate. Nobody has to stay in an unsafe situation to prove perseverance.", "先离开不安全的地方，再求助，是合适的做法。自强不要求一个人留在不安全的处境中。"),
    question("Which claim about perseverance is best supported?", "关于自强，哪种说法最有道理？", [
      ["The method should stay the same every time.", "每次都应该坚持用同一个办法。"],
      ["You can record progress only after you win.", "只有最后赢了，才能算有进步。"],
      ["Working alone always builds more skill.", "独自练习总能学到更多本领。"],
      ["You can work toward the same goal while changing your method or asking for help.", "可以继续朝同一个目标努力，同时调整方法或向别人求助。"]
    ], 3, "If a method isn’t working, you can change it or ask for help while continuing to work toward the same goal.", "一个办法行不通时，可以换个办法或请人帮忙，继续朝原来的目标努力。"),
    question("The team has confirmed a route works. What can it responsibly tell visitors?", "团队确认一条路线能走通。怎样向来访者介绍才稳妥？", [
      ["“It’s the fastest route because the signs look clear.”", "“标志很清楚，所以这是最快的走法。”"],
      ["“We shouldn’t tell you anything about the route.”", "“关于这条路，我们什么都不该说。”"],
      ["“We tested that it works. We haven’t compared travel times.”", "“我们试过，这条路能走通，还没比较过各种走法的用时。”"],
      ["“Every visitor will find this route easy.”", "“每一位来访者都会觉得这条路好走。”"]
    ], 2, "A successful route check supports a claim that the route works. A timing comparison could answer a different question about speed.", "路线测试成功，可以说明这条路能走通。哪条路更快，需要另外做计时比较。")
  ];

  const nodes = {};
  for (const id of [
    "dignity-play", "round-number", "round-title", "round-scene", "round-preparation", "practice-left",
    "deck-instruction", "draw-card", "card-text", "round-choices", "reply-options", "reply-feedback",
    "practice-plan", "practice-options", "practice-feedback", "round-next", "replay", "replay-title",
    "replay-rounds", "practice-spent", "rehearsal-reset", "round-reset", "round-redraw", "dignity-quiz"
  ]) nodes[id] = document.getElementById(id);
  const put = (node, message) => {
    const value = L(message);
    if (node.dataset.displayed !== value) {
      node.dataset.displayed = value;
      node.textContent = value;
    }
  };

  let history = [];
  let deck = drawDeck();
  let current = freshRound();
  let reading = null;
  function freshRound() {
    return { card: null, reply: null, practice: null };
  }
  function drawDeck(prior = []) {
    return rounds.map((round, i) => Lab.shuffle(round.cards.filter(card => card !== prior[i]))[0]);
  }
  function activeReplies(round, card) {
    if (!round.revisions) return round.replies;
    return round.replies.map((option, i) => i === 2
      ? { ...option, line: round.revisions[round.cards.indexOf(card)] }
      : option);
  }
  const used = () => history.reduce((total, line) => total + (line.practice?.blocks ?? 0), 0);
  const choices = (host, items, selected, select, locked = false) => {
    host.replaceChildren(...items.map(({ label, disabled, detail }, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn ghost";
      button.setAttribute("aria-pressed", String(selected === i));
      button.dataset.read = "";
      button.textContent = L(label);
      if (detail) button.append(document.createTextNode(" · " + L(detail)));
      button.disabled = Boolean(disabled);
      if (locked) button.setAttribute("aria-disabled", "true");
      else button.addEventListener("click", () => select(i));
      return button;
    }));
  };
  function append(parent, tag, message) {
    const node = document.createElement(tag);
    node.dataset.read = "";
    put(node, message);
    parent.append(node);
    return node;
  }

  function renderReplay() {
    const entries = history.map((line, i) => {
      const item = document.createElement("li");
      append(item, "h4", names[i]);
      const list = document.createElement("dl");
      for (const [label, value] of [
        [copy.drawnCard, line.card],
        [copy.reply, line.reply.line], [copy.assertiveness, line.reply.assertiveness],
        [copy.evidence, line.reply.evidence], [copy.effort, line.practice?.label ?? copy.finalEffort],
        [copy.nextEffect, line.practice?.effect]
      ]) {
        if (!value) continue;
        append(list, "dt", label);
        append(list, "dd", value);
        if (label === copy.effort && line.practice?.blocks) append(list, "dd", cost[line.practice.blocks]);
      }
      item.append(list);
      return item;
    });
    nodes["replay-rounds"].replaceChildren(...entries);
    put(nodes["practice-spent"], spent[used()]);
  }

  function render() {
    const i = history.length;
    const round = rounds[i];
    nodes["dignity-play"].hidden = !round;
    nodes.replay.hidden = Boolean(round);
    nodes["rehearsal-reset"].hidden = false;
    nodes["round-redraw"].hidden = Boolean(round);
    put(nodes["round-reset"], round ? copy.startOver : copy.replay);
    if (!round) {
      renderReplay();
      return;
    }

    const hasCard = current.card !== null;
    const hasReply = current.reply !== null;
    const planAvailable = Boolean(round.practice) && hasReply;
    const available = totalBudget - used();
    const preview = available - (round.practice?.[current.practice]?.blocks ?? 0);
    const previous = history.at(-1);
    put(nodes["round-number"], sequence[i]);
    put(nodes["round-title"], names[i]);
    put(nodes["round-scene"], round.scene);
    put(nodes["round-preparation"], previous?.practice.effect);
    nodes["round-preparation"].hidden = !previous;
    put(nodes["practice-left"], remaining[preview]);
    $$(".dignity-pips i").forEach((pip, index) => pip.classList.toggle("available", index < preview));
    nodes["deck-instruction"].hidden = hasCard;
    nodes["draw-card"].hidden = hasCard;
    put(nodes["card-text"], current.card);
    nodes["card-text"].hidden = !hasCard;
    nodes["round-choices"].hidden = !hasCard;
    if (hasCard) {
      choices(nodes["reply-options"], activeReplies(round, current.card).map(option => ({ label: option.line })), current.reply, index => {
        stopReading();
        current.reply = index;
        render();
        nodes["reply-feedback"].focus();
      }, hasReply);
    }
    put(nodes["reply-feedback"], round.replies[current.reply]?.why);
    nodes["reply-feedback"].hidden = !hasReply;
    nodes["practice-plan"].hidden = !planAvailable;
    if (planAvailable) {
      choices(nodes["practice-options"], round.practice.map(option => ({
        label: option.label,
        detail: option.blocks ? cost[option.blocks] : null,
        disabled: option.blocks > available
      })), current.practice, index => {
        stopReading();
        current.practice = index;
        render();
        nodes["practice-options"].children[index].focus();
      });
      put(nodes["practice-feedback"], round.practice[current.practice]?.effect);
      nodes["practice-feedback"].hidden = current.practice === null;
      nodes["practice-options"].children[current.practice]?.setAttribute("aria-describedby", "practice-feedback");
    }
    nodes["round-next"].hidden = !hasReply || (planAvailable && current.practice === null);
    put(nodes["round-next"], round.practice ? copy.next : copy.finish);
  }

  function readingParts(node) {
    const quizState = node.matches(".feedback, .qnext, .qtext:has(> span[data-noread])");
    if (!quizState) {
      const units = Lab.readUnits(node);
      if (units) return units.parts.map(value => [value, units.lang]);
    }
    const clone = node.cloneNode(true);
    clone.querySelectorAll("rt, rp, .py").forEach(part => part.remove());
    const value = clone.textContent.trim();
    const plain = quizState ? quizSpeech(value) : value;
    return plain ? [[plain, Lab.lang]] : [];
  }
  function stopReading() {
    if (!reading) return;
    const { button, label } = reading;
    reading = null;
    button.textContent = label;
    Lab.stopSpeech();
  }
  function read(button) {
    const restart = reading?.button !== button;
    stopReading();
    if (!restart) return;
    const parts = $$(button.dataset.listen)
      .filter(node => node.getClientRects().length)
      .flatMap(readingParts);
    if (!parts.length) return;
    const run = { button, label: button.textContent };
    reading = run;
    button.textContent = L(copy.speak);
    let index = 0;
    const next = ok => {
      if (reading !== run) return;
      if (ok === false || index === parts.length) {
        reading = null;
        button.textContent = run.label;
        return;
      }
      const [value, lang] = parts[index++];
      Lab.speak(value, { lang, inner: true, onend: next });
    };
    next(true);
  }

  Lab.ready(() => {
    const crumb = $(".lab-nav .crumb");
    const subject = crumb?.querySelector("a span");
    if (subject) subject.textContent = "Civics";
    if (crumb && !$(".t", crumb)) {
      const suffix = document.createElement("span");
      suffix.className = "t";
      const label = document.createElement("span");
      label.textContent = title.en;
      label.dataset.zh = title.zh;
      suffix.append("/ ", label);
      crumb.append(suffix);
    }
    $(".lab-nav .crumb .t")?.setAttribute("aria-current", "page");
    const subjectLabel = $(".lab-nav .crumb a span");
    if (subjectLabel) {
      subjectLabel.dataset.en = subjectLabel.textContent = "Civics";
      subjectLabel.dataset.zh = "道德与法治";
    }
    const footer = $(".lab-footer");
    footer.replaceChildren($("#dignity-footer").content.cloneNode(true));
    const footerNote = document.createElement("p");
    footerNote.textContent = copy.footer.en;
    footerNote.dataset.zh = copy.footer.zh;
    footer.append(footerNote);
    const quiz = nodes["dignity-quiz"];
    Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
    const q = $(".qtext", quiz);
    q.tabIndex = -1;
    q.id = "dignity-question";
    $(".opts", quiz).setAttribute("role", "group");
    $(".opts", quiz).setAttribute("aria-labelledby", q.id);
    $(".feedback", quiz).setAttribute("role", "status");
    $(".feedback", quiz).id = "dignity-quiz-feedback";
    $(".explain", quiz).id = "dignity-quiz-explanation";
    $(".qnext", quiz).setAttribute("aria-describedby", "dignity-quiz-feedback dignity-quiz-explanation");
    quiz.addEventListener("click", event => {
      if (event.target.closest(".opt")) {
        stopReading();
        $(".qnext", quiz).focus();
      } else if (event.target.closest(".qnext")) {
        stopReading();
        q.focus();
      }
    });
    nodes["reply-feedback"].tabIndex = -1;
    nodes["draw-card"].addEventListener("click", () => {
      stopReading();
      current.card = deck[history.length];
      render();
      nodes["card-text"].focus();
    });
    nodes["round-next"].addEventListener("click", () => {
      stopReading();
      const round = rounds[history.length];
      history.push({
        card: current.card,
        reply: activeReplies(round, current.card)[current.reply],
        practice: round.practice?.[current.practice]
      });
      current = freshRound();
      render();
      (history.length < rounds.length ? nodes["round-title"] : nodes["replay-title"]).focus();
    });
    function restart(newDeck) {
      stopReading();
      if (newDeck) deck = drawDeck(deck);
      history = [];
      current = freshRound();
      render();
      nodes["round-title"].focus();
    }
    nodes["round-reset"].addEventListener("click", () => restart(history.length < rounds.length));
    nodes["round-redraw"].addEventListener("click", () => restart(true));
    $$("[data-listen]").forEach(button => button.addEventListener("click", () => read(button)));

    const voice = $(".lab-voice");
    voice.addEventListener("click", event => {
      if (event.detail === 0) $(".lab-vpanel :is(select, input, button)")?.focus();
    });
    const voiceState = () => {
      const panel = $(".lab-vpanel");
      voice.setAttribute("aria-expanded", String(Boolean(panel)));
      if (panel) {
        panel.id = "dignity-voice-panel";
        voice.setAttribute("aria-controls", panel.id);
      } else voice.removeAttribute("aria-controls");
    };
    voiceState();
    new MutationObserver(voiceState).observe(document.body, { childList: true });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && $(".lab-vpanel")) {
        Lab.voicePanel();
        voice.focus();
      }
    });
  });

  Lab.onLang(() => {
    // Lab stops speech before translating; drop a pending run without restoring its previous-language button.
    reading = null;
    document.title = L(title) + " · " + L(Lab.UI.home);
    descriptionNode.content = L(description);
    const photo = $(".dignity-photo img");
    if (!photo.dataset.altEn) photo.dataset.altEn = photo.alt;
    photo.alt = Lab.lang === "zh" ? photo.dataset.altZh : photo.dataset.altEn;
    for (const [selector, label] of [
      [".lab-nav .home", Lab.UI.home], [".lab-nav .crumb a", text("Civics", "道德与法治")],
      [".lab-voice", copy.voice], [".lab-theme", Lab.UI.theme]
    ]) {
      const control = $(selector);
      control.title = L(label);
      control.setAttribute("aria-label", L(label));
    }
    $(".lab-lang").setAttribute("aria-label", L(copy.language));
    $$(".lab-lang button").forEach(button => {
      const en = button.dataset.lang === "en";
      button.setAttribute("aria-label", L(en ? text("English", "英语") : text("Chinese", "中文")));
      button.setAttribute("aria-pressed", String(button.dataset.lang === Lab.lang));
    });
    if ($(".lab-vpanel")) {
      Lab.voicePanel();
      Lab.voicePanel();
    }
    render();
  });

  const format = (template, values) => Object.fromEntries(["en", "zh"].map(lang => [
    lang, template[lang].replace(/\{(\w+)\}/g, (_, key) => values[key])
  ]));
  const quizParts = [
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...questions.map((_, i) => format(Lab.UI.q, { n: i + 1, t: questions.length })),
    ...Array.from({ length: questions.length + 1 }, (_, s) => format(Lab.UI.done, { s, t: questions.length })),
    ...questions.flatMap(({ q, options, answer, explain }) => [
      q, ...options, explain, text(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
    ])
  ];
  const quizReadings = quizParts.flatMap(({ en, zh }) => {
    const spoken = text(quizSpeech(en), quizSpeech(zh));
    return spoken.en === en && spoken.zh === zh ? [] : [spoken];
  });
  const practiceParts = rounds.flatMap(round => (round.practice ?? []).flatMap(({ label, effect, blocks }) => [
    label, effect,
    ...(blocks ? [text(label.en + " · " + cost[blocks].en, label.zh + " · " + cost[blocks].zh)] : [])
  ]));
  const cardPool = rounds.flatMap(round => [...round.cards, ...(round.revisions ?? [])]);
  const roundParts = rounds.flatMap(round => [round.scene, ...round.replies.flatMap(option => [option.line, option.why])]);
  const rows = pairs => pairs.flatMap(pair => [[pair.en, "en"], [pair.zh, "zh"]]);
  const photo = $(".dignity-photo img");
  const staticParts = $$("[data-zh]").map(node => text(node.textContent.trim(), node.dataset.zh));
  const caption = $$(".dignity-photo figcaption [data-zh]");
  staticParts.push(text(
    caption.map(node => node.textContent).join(" "),
    caption.map(node => node.dataset.zh).join(" ")
  ));
  Lab.readAll(() => [
    ...rows([
      title, text(photo.dataset.altEn, photo.dataset.altZh), ...staticParts, ...Object.values(copy),
      ...Object.values(Lab.UI).filter(message => !message.en.includes("{")),
      ...names, ...sequence, ...cost, ...remaining, ...spent, ...cardPool, ...roundParts, ...practiceParts, ...quizParts, ...quizReadings,
      text("EN", "中文"), text("Pinyin", "拼")
    ]),
    ...rows($$(".lab-nav [data-zh], .lab-footer [data-zh]").map(node => text(node.dataset.en, node.dataset.zh))),
    ...Lab.blockTexts($(".dignity-hero")), ...Lab.blockTexts($("main"))
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(rows([...cardPool, ...quizParts, ...quizReadings]));
  }
})();
