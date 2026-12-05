(() => {
  "use strict";

  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const words = {
    title: text("Living Heritage", "传承中华优秀传统文化"),
    civics: text("Civics", "道德与法治"),
    language: text("Page language", "页面语言"),
    voice: text("Read-aloud voice", "朗读声音"),
    find: text("Which source supports a label for this exhibit?", "哪条资料可以为这件展品的说明提供证据？"),
    check: text("Check the source", "核对证据"),
    compare: text("Which label does the evidence support?", "哪份展签的说法有证据支持？"),
    test: text("Test this label", "让参观者试读"),
    visitor: text("Simulated visitor", "模拟参观者"),
    revise: text("Revise the label", "修改展签"),
    mount: text("Put the label on display", "展出这份展签"),
    continue: text("Work on the next exhibit", "布置下一件展品"),
    view: text("View the completed museum", "查看完整展览"),
    installed: text("On display", "已展出"),
    chooseSource: text("Select a source card first.", "请先选一张证据卡。"),
    chooseLabel: text("Select a label first.", "请先选一份展签。"),
    mismatch: text("This source belongs to a different exhibit.", "这条资料适合另一件展品。"),
    matched: text("Source matched", "证据匹配成功"),
    listen: text("Listen to this exhibit", "朗读当前展品"),
    listenQuiz: text("Listen to the quiz", "朗读当前测验"),
    stop: text("Stop listening", "停止朗读")
  };
  const progress = [
    text("0 of 3 exhibits ready", "已完成 0 件，共 3 件展品"),
    text("1 of 3 exhibits ready", "已完成 1 件，共 3 件展品"),
    text("2 of 3 exhibits ready", "已完成 2 件，共 3 件展品"),
    text("3 of 3 exhibits ready", "已完成 3 件，共 3 件展品")
  ];
  const exhibits = [
    {
      name: text("A classic saying", "一句古语"),
      object: text("In Book 2 of the Analects, Confucius asks how a person can get along without being trustworthy. He compares it to trying to move a cart that is missing essential fittings.", "《论语·为政》记载，孔子说：“人而无信，不知其可也。”接着他用车作比喻：人不讲信用，就像车缺少关键零件，难以行进。"),
      evidence: text("Analects, 2.22. The passage compares being trustworthy to having the fittings a cart needs to move.", "《论语·为政》第二十二章用车上的关键零件作比喻，说明做人讲信用的重要性。"),
      clue: text("Look for a source that contains the cart comparison.", "找一找哪条资料里有关于车的比喻。"),
      weak: text("This passage proves that everyone in ancient China always kept their promises.", "这段话证明古代中国人从来都信守承诺。"),
      strong: text("In the Analects, Confucius uses a cart to explain why people need to be trustworthy. One way to put the idea into practice today is to return something when you promised.", "《论语》记载，孔子用车作比喻，说明做人要讲信用。今天，借东西后按约归还，就是践行这一理念的一种方式。"),
      weakResponse: text("Did everyone really keep every promise? The passage gives advice. I’d need other evidence to find out how people actually behaved.", "大家真的每次都说到做到吗？这段话讲的是做人应有的态度。要知道当时人们实际上怎么做，还需要别的证据。"),
      strongResponse: text("Now I can tell which idea comes from the book and which example shows how I could use it today.", "我能分清哪一部分是书里的道理，哪一部分是今天可以实践的例子了。")
    },
    {
      name: text("Chinese paper-cutting", "中国剪纸"),
      object: text("The red paper-cut in the photo combines four characters into a single design. It expresses a wish for good fortune.", "照片中的红色剪纸把“招财进宝”四个字合成一个图案，表达对生活富足的愿望。"),
      evidence: text("UNESCO’s entry on Chinese paper-cutting describes designs that vary by place and purpose, including paper-cuts used as window decorations.", "联合国教科文组织的中国剪纸条目介绍了不同地区、不同用途的剪纸，其中有些用来装饰窗户。"),
      clue: text("Look for a source explaining how paper-cut designs and uses vary.", "找一找哪条资料介绍了剪纸的纹样和用途。"),
      weak: text("All Chinese paper-cuts use this same design, and every family puts it in a window.", "中国剪纸都用这种图案，每家都会把它贴在窗上。"),
      strong: text("This paper-cut expresses a wish for prosperity. UNESCO’s entry describes different designs and uses, including decorating windows. A 2024 photo by Auongkinghe shows Shen Songbai’s paper-cutting workshop in Wuhan.", "这件剪纸寄托了对生活富足的愿望。联合国教科文组织的条目介绍了剪纸的多种纹样和用途，包括装饰窗户。Auongkinghe 于 2024 年拍摄的照片记录了沈松柏在武汉开设的剪纸课。"),
      weakResponse: text("Would a paper-cut for a wedding look just like this one? One photo only shows me one design.", "婚礼上的剪纸也长这样吗？一张照片只能让我看到这一种图案。"),
      strongResponse: text("I can point out what this piece shows and explain why I might see other designs in different places.", "我能说出这件剪纸表达了什么，也明白了为什么别处可能会看到不同的图案。")
    },
    {
      name: text("A farmers’ dance", "朝鲜族农乐舞"),
      object: text("Korean communities in northeast China pass on a dance with movements inspired by farm work, such as walking along the ridges between fields.", "中国东北一些朝鲜族社区传承着农乐舞。有些舞步取自农事活动，比如在田埂上行走。"),
      evidence: text("UNESCO’s farmers’ dance entry describes farm-inspired gestures and changes over time, including wind instruments added to the ensemble.", "联合国教科文组织的农乐舞条目介绍了取自农事的舞步，也记载了伴奏中后来加入管乐器的变化。"),
      clue: text("Look for a source that describes both farm gestures and a change in the music.", "找一找哪条资料既介绍了农事舞步，也记载了伴奏的变化。"),
      weak: text("Every farmers’ dance performance uses the same steps and instruments as the earliest performances.", "如今每场农乐舞使用的舞步和乐器都与最早的演出完全一样。"),
      strong: text("UNESCO documents how Korean communities in northeast China perform a dance with farm-inspired movements. It also records changes, such as adding wind instruments to the ensemble.", "联合国教科文组织记载，中国东北一些朝鲜族社区的农乐舞保留了取自农事的动作，伴奏等方面也在发展，比如后来加入了管乐器。"),
      weakResponse: text("A performance can show me the instruments its musicians play. What source would tell me how the instruments changed over time?", "一场表演能让我看到那场演出用了哪些乐器。哪条资料能告诉我伴奏乐器后来有什么变化呢？"),
      strongResponse: text("I can name one feature that continues, the farm-inspired steps. I can also give an example of change, the addition of wind instruments.", "我能举出延续下来的一个特点，比如模仿农事的舞步。也能说出一处变化，比如伴奏加入了管乐器。")
    }
  ];

  const questions = [
    {
      q: text("Which example shows the idea of trustworthiness being put into practice?", "哪种做法体现了对诚实守信理念的践行？"),
      options: [
        text("Return a borrowed book on the day you promised.", "按约定的日期归还借来的书。"),
        text("Name the author of a story you read.", "说出读过的一篇故事的作者。"),
        text("Recognize the pattern on a window decoration.", "认出窗花上的纹样。"),
        text("Identify the drum in a dance film.", "辨认舞蹈影片中使用的鼓。")
      ],
      answer: 0,
      explain: text("Returning the book when you said you would turns a principle into an action others can rely on.", "按约归还借来的书，把守信的理念变成了别人可以信赖的行动。")
    },
    {
      q: text("Which example most directly shows humanistic spirit through an artwork?", "哪个例子最直接体现了艺术作品中的中华人文精神？"),
      options: [
        text("A museum lists the dimensions of a paper-cut.", "博物馆列出了剪纸的尺寸。"),
        text("A visitor records the opening hours of a museum.", "参观者记下了博物馆的开放时间。"),
        text("A paper-cut maker uses a design to express a wish for well-being.", "剪纸艺人用图案表达对美好生活的愿望。"),
        text("A dancer lists the materials used to make a drum.", "舞者列出了制作鼓所需的材料。")
      ],
      answer: 2,
      explain: text("Art is one way to express how people understand life and what they hope for.", "艺术能表达人们对生活的理解和对美好生活的向往。")
    },
    {
      q: text("What can the cart passage in the Analects directly support?", "《论语》中关于车的比喻，可以直接支持哪种说法？"),
      options: [
        text("Most people in that period had carts.", "当时大多数人都有车。"),
        text("The text presents trustworthiness as important.", "这段话强调了讲信用的重要性。"),
        text("People at that time rarely broke promises.", "当时的人很少违约。"),
        text("Everyone heard the saying in the same setting.", "所有人都是在同一种场合听到这句话的。")
      ],
      answer: 1,
      explain: text("The passage records a teaching. To find out how people actually behaved, a historian would need other sources.", "这段话记载的是一条教诲。要了解当时人们实际上怎么做，还需要其他史料。")
    },
    {
      q: text("What is the best example of continuity and change in the farmers’ dance?", "哪个例子最能同时说明农乐舞的延续和变化？"),
      options: [
        text("It kept exactly the same instruments and steps.", "乐器和舞步完全保留原样。"),
        text("A video of one performance explains the dance’s entire history.", "一场演出的影片讲清了这支舞的全部历史。"),
        text("It moved to new places, so its links to farming vanished.", "它传到了新的地方，因此不再保留任何农事元素。"),
        text("Movements still recall farm work, and wind instruments joined the ensemble over time.", "舞步仍能让人联想到农事，伴奏中后来又加入了管乐器。")
      ],
      answer: 3,
      explain: text("The farm-inspired gestures show continuity. The changing mix of instruments shows how a living tradition can develop.", "取自农事的动作体现了延续，伴奏乐器的变化则体现了传统在传承中不断发展。")
    },
    {
      q: text("What does the Wuhan photo, together with its caption, support?", "武汉剪纸课的照片和图注能支持哪一种说法？"),
      options: [
        text("Paper-cutting was taught at this event.", "这场活动中有人教授剪纸。"),
        text("Every participant learned paper-cutting at home first.", "每位参加者最初都是在家学会剪纸的。"),
        text("Workshops are now the most common way to learn paper-cutting.", "如今参加工作坊是最常见的剪纸学习方式。"),
        text("Paper-cut artists in other cities teach exactly the same way.", "其他城市的剪纸艺人也用完全相同的方法教学。")
      ],
      answer: 0,
      explain: text("The documented photo shows one event. To compare regions or learn what participants did earlier, you need more evidence.", "这张有出处的照片只记录了一次活动。要比较不同地区，或了解参加者以前的经历，就需要更多资料。")
    },
    {
      q: text("A craftsperson describes a design they learned at home. A heritage researcher describes several regions. Why might their accounts emphasize different details?", "一位艺人介绍自己在家学的纹样，一位非遗研究者介绍多个地区的剪纸。两份资料为什么可能各有侧重？"),
      options: [
        text("The details are different, so one account must be false.", "细节不同，说明其中一份一定是假的。"),
        text("Their experiences, roles, and reasons for recording the craft differ.", "他们的经历、身份和记录这门手艺的目的不同。"),
        text("Only a written account can contain useful information.", "只有文字记录才能提供有用的信息。"),
        text("The wider survey tells us what every maker thought.", "调查的范围更广，所以能告诉我们每位艺人的想法。")
      ],
      answer: 1,
      explain: text("A maker can describe personal experience, while a researcher may emphasize comparisons. Each creator’s purpose shapes what you can learn from the source.", "艺人可以描述亲身经历，研究者可能更重视比较。记录的目的会影响资料里有哪些信息。")
    },
    {
      q: text("Which credit for a still from the UNESCO farmers’ dance film identifies both the community and the source?", "为教科文组织发布的农乐舞影片截图写出处，哪一项既指出了传承群体，又注明了影片来源？"),
      options: [
        text("An old dance, found on the internet.", "一种古老的舞蹈，图片来自网络。"),
        text("All of Chinese dance, from a documentary.", "中国所有舞蹈的代表，出自一部纪录片。"),
        text("Farmers’ dance of China’s Korean ethnic group. Film by the Yanbian Culture & Art Research Center, published by UNESCO.", "中国朝鲜族农乐舞。影片由延边文化艺术研究中心制作，联合国教科文组织发布。"),
        text("An unnamed dance. Screen image by the museum visitor.", "舞蹈名称不详，参观者截图。")
      ],
      answer: 2,
      explain: text("The credit names the community, identifies who made the film, and says where to find it.", "这条说明写明了传承群体、影片制作方和发布方。")
    },
    {
      q: text("A community group wants to keep a local paper-cut tradition alive. Which idea best supports that goal?", "一个社区团体希望传承本地剪纸。哪种做法最能实现这个目标？"),
      options: [
        text("Hold a festival where the finished designs are displayed with no information about the makers.", "举办节庆活动，只展出作品，不介绍创作者。"),
        text("Require every maker to produce the same design.", "要求每位艺人制作同一种图案。"),
        text("Show people the pattern while keeping its source a secret.", "给大家看纹样，但不告诉他们出处。"),
        text("Invite local makers to teach their skills and explain which designs learners can adapt and how to credit them.", "请当地艺人传授技艺，并介绍哪些纹样可以改编、怎样注明出处。")
      ],
      answer: 3,
      explain: text("Learning from practitioners passes on skills and context. Adapting a design with permission where needed and crediting its source can bring it into daily life.", "向传承者学习，可以了解技法和文化背景。改编纹样时注明出处，需要许可的先征得同意，也能让传统融入今天的生活。")
    }
  ];

  const getNodes = ids => Object.fromEntries(ids.map(id => [id, document.getElementById(id)]));
  const nodes = getNodes([
    "exhibit-select", "exhibit-work", "exhibit-title", "exhibit-object", "exhibit-stage",
    "exhibit-feedback", "exhibit-action", "exhibit-listen", "museum-progress", "museum-meter",
    "museum-finished", "museum-display", "display-title", "museum-reset", "heritage-quiz",
    "matched-source", "quiz-listen"
  ]);
  const make = (tag, content = "") => {
    const node = document.createElement(tag);
    node.textContent = content;
    return node;
  };
  const freshStates = () => exhibits.map(() => ({ phase: "evidence", selection: null, feedback: null }));
  let states = freshStates();
  let active = 0;
  let reading = null;

  const selected = () => states[active];
  const finished = () => states.filter(state => state.phase === "display").length;
  const evidenceOrder = [[1, 0, 2], [2, 0, 1], [2, 1, 0]];
  const showFeedback = (heading, body, success = false) => {
    selected().feedback = { heading, body, success };
    renderFeedback();
    nodes["exhibit-feedback"].focus();
  };

  function renderFeedback() {
    const host = nodes["exhibit-feedback"];
    const feedback = selected().feedback;
    host.hidden = !feedback;
    host.replaceChildren();
    if (!feedback) return;
    host.dataset.tone = feedback.success ? "success" : "retry";
    host.append(make("h4", L(feedback.heading)));
    if (feedback.body) host.append(make("p", L(feedback.body)));
  }

  function renderChoices(prompt, values, isLabel) {
    const current = selected();
    const group = make("fieldset");
    group.className = "exhibit-choices";
    group.append(make("legend", L(prompt)));
    const choices = make("div");
    choices.className = isLabel ? "exhibit-choice-grid labels" : "exhibit-choice-grid";
    values.forEach(({ value, label }) => {
      const option = make("label");
      option.className = "exhibit-choice";
      const radio = make("input");
      radio.type = "radio";
      radio.name = "heritage-choice";
      radio.checked = current.selection === value;
      radio.addEventListener("change", () => {
        stopReading();
        current.selection = value;
        current.feedback = null;
        renderFeedback();
      });
      option.append(radio, make("span", L(label)));
      choices.append(option);
    });
    group.append(choices);
    nodes["exhibit-stage"].replaceChildren(group);
  }

  function renderStage() {
    const exhibit = exhibits[active];
    const current = selected();
    const stage = nodes["exhibit-stage"];
    nodes["exhibit-title"].textContent = L(exhibit.name);
    nodes["exhibit-object"].textContent = L(exhibit.object);
    nodes["matched-source"].textContent = L(exhibit.evidence);
    nodes["matched-source"].hidden = current.phase === "evidence";
    let action;
    if (current.phase === "evidence") {
      renderChoices(words.find, evidenceOrder[active].map(value => ({ value, label: exhibits[value].evidence })), false);
      action = words.check;
    } else if (current.phase === "label") {
      const order = active === 1 ? ["strong", "weak"] : ["weak", "strong"];
      renderChoices(words.compare, order.map(value => ({ value, label: exhibit[value] })), true);
      action = words.test;
    } else {
      const label = make("p", L(exhibit[current.phase === "revise" ? "weak" : "strong"]));
      label.className = "mounted-label";
      label.dataset.tone = current.phase === "revise" ? "retry" : "success";
      stage.replaceChildren(label);
      if (current.phase === "revise") action = words.revise;
      if (current.phase === "passed") action = words.mount;
      if (current.phase === "display") action = finished() === exhibits.length ? words.view : words.continue;
    }
    nodes["exhibit-action"].textContent = L(action);
    renderFeedback();
  }

  function renderList() {
    const count = finished();
    nodes["museum-progress"].textContent = L(progress[count]);
    nodes["museum-meter"].value = count;
    $$("#exhibit-select button").forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === active));
      button.firstElementChild.textContent = L(exhibits[index].name);
      button.lastElementChild.textContent = L(words.installed);
      button.lastElementChild.hidden = states[index].phase !== "display";
    });
    nodes["museum-finished"].hidden = count !== exhibits.length;
    if (count !== exhibits.length) return;
    const labels = exhibits.map(exhibit => {
      const panel = make("article");
      panel.append(make("h4", L(exhibit.name)), make("p", L(exhibit.strong)));
      return panel;
    });
    nodes["museum-display"].replaceChildren(...labels);
  }

  function showExhibit(index) {
    stopReading();
    active = index;
    renderList();
    renderStage();
    nodes["exhibit-title"].focus();
  }

  function advance() {
    stopReading();
    const current = selected();
    const exhibit = exhibits[active];
    if (current.phase === "evidence") {
      if (current.selection === null) return showFeedback(words.chooseSource);
      if (current.selection !== active) return showFeedback(words.mismatch, exhibit.clue);
      current.phase = "label";
      current.selection = null;
      current.feedback = null;
      renderStage();
      showFeedback(words.matched, null, true);
    } else if (current.phase === "label") {
      if (current.selection === null) return showFeedback(words.chooseLabel);
      current.phase = current.selection === "strong" ? "passed" : "revise";
      renderStage();
      showFeedback(words.visitor, current.phase === "passed" ? exhibit.strongResponse : exhibit.weakResponse, current.phase === "passed");
    } else if (current.phase === "revise") {
      current.phase = "label";
      current.selection = null;
      current.feedback = null;
      renderStage();
      $(".exhibit-choice input", nodes["exhibit-stage"]).focus();
    } else if (current.phase === "passed") {
      current.phase = "display";
      current.feedback = null;
      renderList();
      renderStage();
      (finished() === exhibits.length ? nodes["display-title"] : nodes["exhibit-title"]).focus();
    } else if (finished() === exhibits.length) {
      nodes["display-title"].focus();
    } else {
      const next = exhibits.map((_, index) => (active + index + 1) % exhibits.length)
        .find(index => states[index].phase !== "display");
      showExhibit(next);
    }
  }

  function updateListenButtons() {
    for (const [button, label] of [[nodes["exhibit-listen"], words.listen], [nodes["quiz-listen"], words.listenQuiz]]) {
      const playing = reading?.button === button;
      button.textContent = L(playing ? words.stop : label);
      button.setAttribute("aria-pressed", String(playing));
    }
  }

  function stopReading() {
    if (reading) {
      reading = null;
      Lab.stopSpeech();
    }
    updateListenButtons();
  }

  function playReadings(button, clips) {
    const wasPlaying = reading?.button === button;
    stopReading();
    if (wasPlaying) return;
    const run = { button, lang: Lab.lang };
    reading = run;
    updateListenButtons();
    let index = 0;
    const next = ok => {
      if (reading !== run) return;
      if (ok === false || index === clips.length) {
        reading = null;
        updateListenButtons();
        return;
      }
      Lab.speak(clips[index++], { lang: run.lang, inner: true, onend: next });
    };
    next();
  }

  function listen() {
    const exhibit = exhibits[active];
    const current = selected();
    const feedback = current.feedback;
    const lines = [exhibit.name, exhibit.object];
    if (current.phase === "evidence") {
      lines.push(words.find, ...evidenceOrder[active].map(index => exhibits[index].evidence));
    } else if (current.phase === "label") {
      lines.push(exhibit.evidence, words.compare, ...(active === 1 ? [exhibit.strong, exhibit.weak] : [exhibit.weak, exhibit.strong]));
    } else {
      lines.push(exhibit.evidence, current.phase === "revise" ? exhibit.weak : exhibit.strong);
    }
    if (feedback) lines.push(feedback.heading, feedback.body);
    playReadings(nodes["exhibit-listen"], lines.filter(Boolean).map(L));
  }

  const quiz = nodes["heritage-quiz"];
  Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
  const quizQuestion = $(".qtext", quiz);
  quizQuestion.tabIndex = -1;
  quizQuestion.id = "heritage-question";
  $(".opts", quiz).setAttribute("role", "group");
  $(".opts", quiz).setAttribute("aria-labelledby", quizQuestion.id);
  const quizFeedback = $(".feedback", quiz);
  quizFeedback.tabIndex = -1;
  $(".explain", quiz).id = "heritage-explanation";
  quizFeedback.setAttribute("aria-describedby", "heritage-explanation");
  quiz.addEventListener("click", event => {
    if (event.target.closest(".opt, .qnext")) {
      stopReading();
      (event.target.closest(".opt") ? quizFeedback : quizQuestion).focus();
    }
  });
  const quizListen = nodes["quiz-listen"];
  quizListen.hidden = false;
  quizListen.addEventListener("click", () => {
    const state = quizFeedback.textContent
      ? [quizFeedback, $(".explain", quiz), $(".qnext", quiz)]
      : [$(".qtext small", quiz), quizQuestion, ...$$(".opt", quiz), $(".qnext", quiz)];
    const clips = state.filter(node => node?.getClientRects().length).flatMap(node => {
      if (node.matches(".qtext") && $("small", node)) return Lab.readUnits(node)?.parts || [];
      const copy = node.cloneNode(true);
      $$("rt, rp", copy).forEach(annotation => annotation.remove());
      return [copy.textContent.trim()].filter(Boolean);
    });
    playReadings(quizListen, clips);
  });

  exhibits.forEach((_, index) => {
    const button = make("button");
    button.type = "button";
    button.setAttribute("aria-controls", "exhibit-work");
    button.append(make("span"), make("small"));
    button.addEventListener("click", () => showExhibit(index));
    nodes["exhibit-select"].append(button);
  });
  nodes["exhibit-action"].addEventListener("click", advance);
  nodes["exhibit-listen"].addEventListener("click", listen);
  nodes["museum-reset"].addEventListener("click", () => {
    states = freshStates();
    showExhibit(0);
  });

  const footer = $(".lab-footer");
  footer.replaceChildren($("#heritage-footer").content.cloneNode(true));
  const crumb = $(".lab-nav .crumb");
  const subjectLabel = crumb?.querySelector("a span");
  if (subjectLabel) {
    subjectLabel.dataset.en = words.civics.en;
    subjectLabel.dataset.zh = words.civics.zh;
  }
  if (crumb && !crumb.querySelector(".t")) {
    const current = make("span");
    const label = make("span", words.title.en);
    label.dataset.zh = words.title.zh;
    current.className = "t";
    current.append("/ ", label);
    crumb.append(current);
  }
  crumb?.querySelector(".t")?.setAttribute("aria-current", "page");
  const languageGroup = $(".lab-lang");
  languageGroup.setAttribute("role", "group");
  for (const [selector, name] of [["a span", words.civics], [".t span", words.title]]) {
    const label = crumb?.querySelector(selector);
    if (label) {
      label.dataset.en = name.en;
      label.dataset.zh = name.zh;
      label.textContent = L(name);
    }
  }
  const voice = $(".lab-voice");
  voice.setAttribute("aria-expanded", "false");
  voice.addEventListener("click", event => {
    stopReading();
    if (event.detail === 0) $(".lab-vpanel :is(select, input, button)")?.focus();
  });
  new MutationObserver(() => {
    const panel = $(".lab-vpanel");
    voice.setAttribute("aria-expanded", String(Boolean(panel)));
    if (panel) {
      panel.id = "heritage-voice-panel";
      voice.setAttribute("aria-controls", panel.id);
    } else {
      voice.removeAttribute("aria-controls");
    }
  }).observe(document.body, { childList: true });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      stopReading();
      if ($(".lab-vpanel")) {
        Lab.voicePanel();
        voice.focus();
      }
    }
  });

  const localizedImages = $$("img[data-alt-zh]").map(node => ({ node, label: text(node.alt, node.dataset.altZh) }));
  const description = $('meta[name="description"]');
  const localizedDescription = text(description.content, description.dataset.contentZh);
  Lab.onLang(() => {
    reading = null;
    Lab.translate(footer);
    if (crumb) Lab.translate(crumb);
    document.title = L(words.title) + " · " + L(Lab.UI.home);
    description.content = L(localizedDescription);
    localizedImages.forEach(({ node, label }) => { node.alt = L(label); });
    $(".lab-nav .home").setAttribute("aria-label", L(Lab.UI.home));
    voice.setAttribute("aria-label", L(words.voice));
    voice.title = L(words.voice);
    $(".lab-theme").setAttribute("aria-label", L(Lab.UI.theme));
    $(".lab-theme").title = L(Lab.UI.theme);
    languageGroup.setAttribute("aria-label", L(words.language));
    $$(".lab-lang button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.lang === Lab.lang));
    });
    if ($(".lab-vpanel")) {
      Lab.voicePanel();
      Lab.voicePanel();
    }
    renderList();
    renderStage();
    updateListenButtons();
  });

  // Register each exhibit state and the entire shuffled quiz, including feedback the crawler need not visit.
  const rows = pairs => pairs.flatMap(({ en, zh }) => [[en, "en"], [zh, "zh"]]);
  const ui = Lab.UI;
  const numQuestions = questions.length;
  const quizCopy = [
    ui.right, ui.nextQ, ui.again,
    ...questions.flatMap(({ q, options, answer, explain }) => [
      q, ...options, explain, text(ui.wrong.en + options[answer].en, ui.wrong.zh + options[answer].zh)
    ]),
    ...questions.map((_, i) => text(
      ui.q.en.replace("{n}", i + 1).replace("{t}", numQuestions),
      ui.q.zh.replace("{n}", i + 1).replace("{t}", numQuestions)
    )),
    ...Array.from({ length: numQuestions + 1 }, (_, score) => text(
      ui.done.en.replace("{s}", score).replace("{t}", numQuestions),
      ui.done.zh.replace("{s}", score).replace("{t}", numQuestions)
    ))
  ];
  Lab.readAll(() => [
    ...rows([
      ...$$("[data-zh]").map(node => text(node.dataset.en ?? node.textContent, node.dataset.zh)),
      ...$$("[data-zh-html]").map(node => text(node.dataset.enHtml, node.dataset.zhHtml)),
      ...Object.values(words), ...progress, ...exhibits.flatMap(Object.values), ...quizCopy,
      ...localizedImages.map(({ label }) => label)
    ]),
    ...Lab.blockTexts(document.body)
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(quizCopy));
})();
