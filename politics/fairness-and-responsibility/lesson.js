(() => {
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const seats = 3;
  const firstPlan = { signup: "online", rule: "arrival", room: "stairs" };
  const people = [
    { id: "maya", name: pair("Maya", "玛雅"), web: true, first: false, order: 1, slots: ["morning", "afternoon"],
      story: pair("I’ve been before. I can send the online form as soon as sign-up opens, and I’m free for either shift.", "我以前参加过。报名一开放，我就能在网上提交表格。两个服务时段我都有空。") },
    { id: "leo", name: pair("Leo", "利奥"), web: true, first: false, order: 3, slots: ["afternoon"],
      story: pair("I’ve been before. I can register online early. I can volunteer in the afternoon.", "我以前参加过。我可以早一点在网上报名，下午能来做志愿服务。") },
    { id: "chen", name: pair("Chen", "小陈"), web: true, first: true, order: 4, stepFree: true, slots: ["morning"],
      story: pair("It’s my first time. I can sign up online. I use a wheelchair and need a step-free route. I’m free in the morning.", "我第一次参加，可以在网上报名。我使用轮椅，需要无台阶通道。上午有空。") },
    { id: "ines", name: pair("Inés", "伊内丝"), web: false, first: true, order: 2, slots: ["afternoon"],
      story: pair("It’s my first time. I can turn in a paper form when sign-up opens. I don’t have internet access during sign-up and can help in the afternoon.", "我第一次参加。报名一开放，我就能交纸质表格。报名这段时间我没法上网，下午可以帮忙。") },
    { id: "sam", name: pair("Sam", "萨姆"), web: true, first: true, order: 5, slots: ["morning"],
      story: pair("It’s my first time. I share a device and can only sign up online near the deadline. I can help in the morning.", "我第一次参加。设备要和别人共用，快截止时我才能在网上报名。上午我可以帮忙。") }
  ];
  // Use the same sample draw for each comparison so changing the room or form has a visible effect.
  const drawOrder = ["chen", "ines", "leo", "sam", "maya"];
  const slotIds = ["morning", "afternoon"];
  const outcomes = {
    join: pair("Can take part", "能参加"),
    stairs: pair("Offered a place, but blocked by stairs", "有名额，但楼梯挡住了去路"),
    noForm: pair("Could not sign up", "没法报名"),
    wait: pair("On the waitlist", "列入候补名单")
  };
  const notes = {
    arrival: pair("Signing up first can reward fast access to a form. The table counts who can enter the room after places are offered.", "先到先得可能有利于能迅速报名的人。表格列出了拿到名额后实际能进入活动室的人。"),
    lottery: pair("A draw gives everyone who could submit a form an equal chance. The simulation uses one sample draw so you can compare the rules.", "能交上表格的人有同样的中签机会。模拟使用同一组抽签顺序，方便你比较规则。"),
    newcomers: pair("Giving first-time participants priority opens places for new people. Returning participants may have fewer chances. The sample draw breaks ties within each group.", "让首次参加的人优先，可以给新参加者机会。参加过的人机会可能少一些。同一组内按模拟抽签顺序分配。")
  };
  const notice = {
    online: pair("Submit one online form by Friday at 4 p.m.", "每人请在周五下午 4 点前提交一份网上报名表。"),
    both: pair("By Friday at 4 p.m., submit the online form or hand in a paper form. Each person applies once.", "周五下午 4 点前，可在网上报名，也可交纸质表格。每人报名一次。"),
    arrival: pair("Three places go to the earliest applications. If two forms arrive at the same time, draw names. Keep a waitlist in the same order.", "按表格送达时间分配三个名额，同一时间送达的用抽签决定先后。剩余申请者按这个顺序候补。"),
    lottery: pair("After sign-up closes, draw names for three places. The rest join the waitlist in draw order.", "报名截止后抽签分配三个名额，剩余申请者按抽签顺序候补。"),
    newcomers: pair("After sign-up closes, offer three places to first-time participants before returning participants. Draw names to decide the order within each group and put the remaining applicants on a waitlist in that order.", "报名截止后，先给首次参加者分配名额，有剩余再分给参加过的人，最多分配三个。同一组内抽签排定先后，剩余申请者按分配顺序候补。"),
    stairs: pair("The workshop and both shifts are upstairs. The only route is by stairs.", "交流活动和两个服务时段都在楼上，只能走楼梯。"),
    stepfree: pair("The workshop and both shifts are on the ground floor. Follow the signs for the step-free route.", "交流活动和两个服务时段都在一楼，请按指示牌走无台阶通道。")
  };
  const shiftText = {
    choose: pair("Choose a volunteer", "选择志愿者"),
    empty: pair("This shift still needs a volunteer.", "这个时段还需要一位志愿者。"),
    unavailable: pair("This person is unavailable at that time. Try another volunteer.", "这位志愿者那个时段没空，请另选一位。"),
    stairs: pair("This volunteer needs a step-free route. Change the room or choose another volunteer.", "这位志愿者需要无台阶通道。请更换场地或另选一位。"),
    duplicate: pair("This person already has the first shift. Choose someone else for the second.", "这个人已经领了第一个时段，请另找一位负责第二个时段。"),
    covered: pair("This volunteer can cover the shift.", "这位志愿者能负责这个时段。"),
    coverage: [
      pair("Neither shift is covered yet.", "两个服务时段目前都没有安排好。"),
      pair("One of the two shifts is covered.", "两个服务时段已安排好一个。"),
      pair("Both shifts are covered. Confirm the tasks and the handover before the event.", "两个时段都已安排好。活动开始前，再确认各自的任务和交接办法。")
    ]
  };
  const questions = [
    {
      q: pair("Which action respects freedom in a shared space?", "哪种做法体现了在公共空间中珍视自由？"),
      options: [
        pair("Choose whether to join and share feedback while respecting other people’s rights.", "自己决定是否参加，表达意见时尊重他人的权利。"),
        pair("Move to the front of the line whenever you want.", "想排到前面时就插队。"),
        pair("Make everyone attend even when the event is voluntary.", "即使活动自愿参加，也要求人人到场。")
      ],
      answer: 0,
      explain: pair("People can choose how to participate and speak up for change. They also need to leave others room to exercise their rights.", "每个人都可以选择参与方式，也可以提出改进意见，同时要尊重他人行使权利。")
    },
    {
      q: pair("Why might an online-only form be unfair to some applicants?", "为什么只接受网上报名可能对一些申请者不公平？"),
      options: [
        pair("Everyone who applies online is a returning participant.", "网上报名的人以前都参加过。"),
        pair("People with unreliable internet may have no practical way to apply.", "有些人上网不方便，实际上很难报名。"),
        pair("Online forms automatically pick people at random.", "网上报名表会自动抽签。")
      ],
      answer: 1,
      explain: pair("With online-only sign-up, people without internet access can’t submit a form. Accepting paper forms by the same deadline lets more people apply.", "只接受网上报名时，上不了网的人就交不了表。在同一个截止时间前也收纸质表格，可以让更多人报名。")
    },
    {
      q: pair("Chen receives a place and the only way into the room is by stairs. What would let Chen use the place?", "小陈拿到了名额，活动室却只能走楼梯到达。怎样才能让小陈参加？"),
      options: [
        pair("Give Chen a second offer for the same upstairs room.", "给小陈再发一份同一间楼上活动室的通知。"),
        pair("Move the workshop to a room with a step-free route.", "把活动移到设有无台阶通道的活动室。"),
        pair("Hold another draw with the same applicants.", "让同一批申请者再抽一次签。")
      ],
      answer: 1,
      explain: pair("Chen already has a place. Moving the workshop to a room with a step-free route lets Chen take part.", "小陈已经有名额。把活动移到有无台阶通道的活动室，小陈就能参加。")
    },
    {
      q: pair("The group wants everyone who can apply to have the same chance at a place. Which rule fits that goal?", "组织者希望凡是能报名的人都有同样的机会获得名额。哪种规则符合这个目的？"),
      options: [
        pair("Give the first place to the organizer’s friend.", "第一个名额留给负责人的朋友。"),
        pair("Change the criteria after seeing who applied.", "看过报名名单再改分配规则。"),
        pair("After a common deadline, put every applicant’s name in the draw once.", "统一截止时间，报名结束后让每位申请者参加一次抽签。")
      ],
      answer: 2,
      explain: pair("A draw with one entry per applicant gives those who could apply an equal chance. Organizers should still check who could submit a form.", "每位申请者只参加一次抽签，就有同样的中签机会。组织者也要留意，是否有人因报名方式受限而没法参加。")
    },
    {
      q: pair("What shows that the organizers can explain their decision fairly?", "什么做法表明组织者能公平、清楚地解释决定？"),
      options: [
        pair("They announce the same criteria in advance and describe how to request a review.", "他们提前公布统一规则，并说明怎样申请复核。"),
        pair("They only tell the winner what the rules were.", "他们只把规则告诉拿到名额的人。"),
        pair("They publish applicants’ private circumstances.", "他们把申请者的个人情况公开。")
      ],
      answer: 0,
      explain: pair("Advance notice lets everyone understand the process. A review can check mistakes while personal details stay private.", "提前公布规则，大家才能了解分配过程。复核可以纠正错误，也要保护个人隐私。")
    },
    {
      q: pair("The event accepts paper forms. Inés handed hers in on time, but she is missing from the list of applications. What should happen first?", "活动接受纸质报名。伊内丝按时交了表，收件名单却漏掉了她。第一步该怎么做？"),
      options: [
        pair("Promise a place to Inés before checking what happened.", "还没核对就保证给伊内丝一个名额。"),
        pair("Ask an organizer to check the receipt record privately.", "私下请负责人核对收件记录。"),
        pair("Ignore the concern because a list already exists.", "名单已经有了，不用理会。")
      ],
      answer: 1,
      explain: pair("Check the facts first. If an application was missed, correct the list using the announced criteria and tell the people affected.", "先核实情况。如果确实漏记，应按已公布的规则更正名单，并通知受影响的人。")
    },
    {
      q: pair("A morning volunteer finds out they can’t make the shift. What is the responsible action?", "一位志愿者发现上午不能按时到岗，怎样做才负责任？"),
      options: [
        pair("Say nothing and hope the shift takes care of itself.", "什么也不说，希望到时自然有人顶上。"),
        pair("Tell visitors the entire event is canceled.", "直接告诉来访者整个活动取消。"),
        pair("Contact the organizer early and explain what needs handing over.", "尽早联系负责人，说明有哪些任务需要交接。")
      ],
      answer: 2,
      explain: pair("Early notice gives the organizer time to find cover. A clear handover lets the next volunteer carry out the task.", "尽早告知，负责人就有时间协调替补。交接清楚，接手的人才能把任务完成。")
    },
    {
      q: pair("The room is accessible and all five people could apply. Two are still waiting. What should organizers do?", "场地可以无障碍到达，五个人也都能报名，但仍有两人候补。组织者适合怎么做？"),
      options: [
        pair("Follow the announced waitlist procedure if a place opens, and ask people how to improve next time.", "有名额空出时，按事先公布的候补办法递补，并征求大家对下次活动的建议。"),
        pair("Cancel the event because there can be no fair process with fewer places than people.", "因为名额比人数少，不可能公平，所以取消活动。"),
        pair("Give any open place to whoever is friends with an organizer.", "把空出的名额给和负责人关系好的人。")
      ],
      answer: 0,
      explain: pair("With only three places, two people have to wait. If a place opens, offer it in the announced waitlist order. Ask people what could work better next time.", "只有三个名额，就会有两人候补。有空位时按公布的顺序递补，再问问大家下次可以怎么改。")
    }
  ];

  const form = $("#planning");
  const quiz = $("#quiz-game");
  const workspace = $("#plan-workspace");
  const startPanel = $("#start-panel");
  const photo = $(".fair-photo img");
  const video = $("#volunteer-video");
  const reference = $("#access-reference");
  const videoEn = video.getAttribute("href");
  const referenceEn = reference.getAttribute("href");
  const description = $("meta[name=description]");
  const title = pair("Freedom, Fairness & Taking Responsibility", "勇担社会责任：自由平等与公平正义");
  const curriculum = pair("Grade 8 · Taking Social Responsibility", "八年级上册第三单元 · 勇担社会责任");
  const subject = pair("Civics", "道德与法治");
  const photoAlt = pair(photo.alt, photo.dataset.altZh);
  const voiceLabel = pair("Read-aloud voice", "朗读声音");
  const descriptionText = pair(description.content, description.dataset.contentZh);

  function simulate({ signup, rule, room }) {
    const eligible = people.filter(person => person.web || signup === "both");
    const ordered = eligible.sort((a, b) => {
      if (rule === "arrival") return a.order - b.order;
      if (rule === "newcomers" && a.first !== b.first) return Number(b.first) - Number(a.first);
      return drawOrder.indexOf(a.id) - drawOrder.indexOf(b.id);
    });
    return people.map(person => {
      const place = ordered.indexOf(person);
      if (place === -1) return "noForm";
      if (place >= seats) return "wait";
      return person.stepFree && room === "stairs" ? "stairs" : "join";
    });
  }

  const baseline = simulate(firstPlan);
  const usable = result => result.filter(outcome => outcome === "join").length;
  const comparison = (before, after) => pair(
    "Places people can use: " + before + " of " + seats + " before, " + after + " of " + seats + " now.",
    "实际能使用的名额：原方案 " + before + " 个，当前方案 " + after + " 个，共 " + seats + " 个名额。"
  );

  function currentPlan() {
    return Object.fromEntries(new FormData(form));
  }

  function renderProfiles() {
    $("#profiles").replaceChildren(...people.map(person => {
      const card = document.createElement("li");
      card.className = "card";
      card.append(textElement("h4", L(person.name)), textElement("p", L(person.story)));
      return card;
    }));
  }

  function textElement(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }

  function renderComparison({ signup, rule, room }) {
    const current = simulate({ signup, rule, room });
    writeStatus($("#comparison-status"), comparison(usable(baseline), usable(current)));
    $("#tradeoff").textContent = L(notes[rule]);
    $("#outcomes").replaceChildren(...people.map((person, index) => {
      const row = document.createElement("tr");
      const name = textElement("th", L(person.name));
      name.scope = "row";
      row.append(name, ...[baseline[index], current[index]].map(outcome => {
        const cell = textElement("td", L(outcomes[outcome]));
        cell.dataset.outcome = outcome;
        return cell;
      }));
      return row;
    }));
    $("#notice-signup").textContent = L(notice[signup]);
    $("#notice-rule").textContent = L(notice[rule]);
    $("#notice-room").textContent = L(notice[room]);
  }

  function renderShifts(room) {
    let filled = 0;
    let morningVolunteer = "";
    for (const slot of slotIds) {
      const person = people.find(candidate => candidate.id === $("#" + slot).value);
      let status = "empty";
      if (person) {
        if (!person.slots.includes(slot)) status = "unavailable";
        else if (person.stepFree && room === "stairs") status = "stairs";
        else if (person.id === morningVolunteer) status = "duplicate";
        else {
          status = "covered";
          if (slot === "morning") morningVolunteer = person.id;
          filled++;
        }
      }
      const message = $("#" + slot + "-status");
      writeStatus(message, shiftText[status]);
      message.dataset.conflict = String(status !== "empty" && status !== "covered");
    }
    writeStatus($("#coverage"), shiftText.coverage[filled]);
  }

  function writeStatus(node, message) {
    const value = L(message);
    if (node.textContent !== value) node.textContent = value;
  }

  function renderPlan() {
    const plan = currentPlan();
    renderComparison(plan);
    renderShifts(plan.room);
  }

  for (const slot of slotIds) {
    const select = $("#" + slot);
    select.append(new Option("", ""), ...people.map(person => new Option("", person.id)));
    select.addEventListener("change", () => {
      stopReading();
      renderShifts(currentPlan().room);
    });
  }
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("change", () => {
    stopReading();
    renderPlan();
  });
  $("#start-plan").addEventListener("click", () => {
    startPanel.hidden = true;
    workspace.hidden = false;
    renderPlan();
    $("#profiles-title").focus();
  });
  $("#reset-plan").addEventListener("click", () => {
    stopReading();
    form.reset();
    slotIds.forEach(slot => { $("#" + slot).value = ""; });
    $(".fair-notice details").open = false;
    workspace.hidden = true;
    startPanel.hidden = false;
    $("#start-plan").focus();
    renderPlan();
  });

  const plain = value => value.replace(/[\p{Extended_Pictographic}️‍▶↺]/gu, "").replace(/\s+/g, " ").trim();
  const text = node => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("rt,rp,.py,[data-noread]").forEach(element => element.remove());
    return plain(copy.textContent);
  };
  let reading = 0;
  function stopReading() {
    reading++;
    Lab.stopSpeech();
  }
  function read(nodes) {
    stopReading();
    const run = reading;
    const lang = Lab.lang;
    const parts = nodes.map(node => typeof node === "string" ? plain(node) : text(node)).filter(Boolean);
    const next = index => {
      if (run === reading && index < parts.length) {
        Lab.speak(parts[index], { lang, inner: true, onend: ok => { if (ok) next(index + 1); } });
      }
    };
    next(0);
  }
  $("#read-results").addEventListener("click", () => {
    const [first, current] = $$(".fair-table thead th").slice(1);
    const details = $$("#outcomes tr").flatMap(row => {
      const [name, before, after] = row.cells;
      return [name, first, before, current, after];
    });
    read([$("#comparison-status"), ...details, $("#tradeoff")]);
  });
  $("#read-shifts").addEventListener("click", () => {
    read([...slotIds.flatMap(slot => [
      $("label[for=" + slot + "]"), $("#" + slot).selectedOptions[0], $("#" + slot + "-status")
    ]), $("#coverage")]);
  });
  $("#read-quiz").addEventListener("click", () => {
    const prompt = $(".qtext", quiz);
    const feedback = $(".feedback", quiz);
    const counter = $("small", prompt);
    read(feedback.textContent ? [feedback, $(".explain", quiz)] : counter ? [
      counter, prompt,
      ...$$(".opt", quiz)
    ] : [$("span", prompt)]);
  });

  Lab.ready(() => {
    const crumb = $(".lab-nav .crumb");
    if (crumb && !$(".t", crumb)) {
      const current = document.createElement("span");
      current.className = "t";
      current.setAttribute("aria-current", "page");
      const label = textElement("span", title.en);
      label.dataset.zh = title.zh;
      current.append("/ ", label);
      crumb.append(current);
    }
    const topicName = $(".lab-nav .crumb a span");
    if (topicName) {
      topicName.textContent = subject.en;
      topicName.dataset.zh = subject.zh;
    }
    const footer = $(".lab-footer");
    if (!$(".pn", footer)) footer.prepend($("#civics-footer").content.cloneNode(true));
    const footerText = textElement("span", curriculum.en);
    footerText.dataset.zh = curriculum.zh;
    $("p", footer).replaceChildren(footerText);

    Lab.quiz(quiz, questions, { count: questions.length });
    const prompt = $(".qtext", quiz);
    const explanation = $(".explain", quiz);
    const feedback = $(".feedback", quiz);
    prompt.tabIndex = -1;
    prompt.id = "quiz-question";
    const options = $(".opts", quiz);
    options.setAttribute("role", "group");
    options.setAttribute("aria-labelledby", prompt.id);
    feedback.setAttribute("role", "status");
    feedback.id = "answer-feedback";
    explanation.id = "answer-explanation";
    $(".qnext", quiz).setAttribute("aria-describedby", feedback.id + " " + explanation.id);
    quiz.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (button?.matches(".opt")) {
        stopReading();
        $(".qnext", quiz).focus();
      }
      if (button?.matches(".qnext")) {
        stopReading();
        prompt.focus();
      }
    });
  });

  Lab.onLang(() => {
    reading++;
    document.title = L(title) + " · " + L(Lab.UI.home);
    description.content = L(descriptionText);
    photo.alt = L(photoAlt);
    video.href = L(pair(videoEn, video.dataset.hrefZh));
    reference.href = L(pair(referenceEn, reference.dataset.hrefZh));
    for (const [selector, label] of [
      [".lab-nav .home", Lab.UI.home], [".lab-nav .crumb a", subject],
      [".lab-voice", voiceLabel], [".lab-theme", Lab.UI.theme]
    ]) {
      const control = $(selector);
      if (control) {
        control.setAttribute("aria-label", L(label));
        control.title = L(label);
      }
    }
    $$(".lab-lang button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.lang === Lab.lang));
    });
    for (const slot of slotIds) {
      const options = $("#" + slot).options;
      options[0].textContent = L(shiftText.choose);
      people.forEach((person, index) => { options[index + 1].textContent = L(person.name); });
    }
    renderProfiles();
    renderPlan();
  });

  const rows = pairs => pairs.flatMap(({ en, zh }) => [[plain(en), "en"], [plain(zh), "zh"]]);
  const format = (message, values) => pair(...["en", "zh"].map(lang => message[lang]
    .replace(/\{(\w+)\}/g, (_, key) => values[key])));
  const quizTexts = [
    ...questions.flatMap(({ q, options, answer, explain }) => [
      q, ...options, explain, pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
    ]),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...questions.map((_, index) => format(Lab.UI.q, { n: index + 1, t: questions.length })),
    ...Array.from({ length: questions.length + 1 }, (_, s) => format(Lab.UI.done, { s, t: questions.length }))
  ];
  const captions = [
    pair("3 workshop places", "3 个活动名额"), pair("2 volunteer shifts", "2 个志愿服务时段")
  ];
  Lab.readAll(() => [
    ...rows([
      ...$$("[data-zh]").map(node => pair(node.dataset.en ?? node.textContent, node.dataset.zh)),
      ...captions, photoAlt, title, curriculum, subject, voiceLabel, Lab.UI.home, Lab.UI.theme,
      ...people.flatMap(person => [person.name, person.story]),
      ...Object.values(outcomes), ...Object.values(notes), ...Object.values(notice),
      ...Object.values(shiftText).flat(),
      ...Array.from({ length: seats + 1 }, (_, after) => comparison(usable(baseline), after)),
      ...quizTexts
    ]),
    ...Lab.blockTexts($(".fair-hero")),
    ...Lab.blockTexts($("main"))
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(quizTexts));
})();
