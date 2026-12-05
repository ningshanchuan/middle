(() => {
  'use strict';
  const { $, $$, L, UI } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const setText = (el, text) => {
    if (el.dataset.rendered !== text) {
      el.dataset.rendered = text;
      el.textContent = text;
    }
  };
  const write = (id, copy) => setText($(`#ca-${id}`), L(copy));
  const choose = (button, selected) => button.setAttribute('aria-pressed', String(selected));

  const records = [
    {
      title: pair('Three heights over one year', '一年内的三次身高测量'),
      note: pair('The first six months show a gain of 3 cm. The next six show a gain of 1 cm. What could help explain the difference?', '前半年长高了 3 厘米，后半年长高了 1 厘米。怎样才能弄清变化的原因？'),
      options: [
        pair('Which height should I aim for by my next birthday?', '到下次生日，我应该长到多高？'),
        pair('Can we check how I was measured and review my growth chart?', '能核对一下测量方法，再一起看看我的生长曲线吗？')
      ],
      answer: 1,
      feedback: [
        pair('Try again. Growth rates vary. Ask how these measurements fit the longer record before setting any target.', '再想一想。每个人的生长速度都会变化。先了解这几次测量与长期记录是否一致。'),
        pair('Good question. The clinician can check measurement technique, look at earlier visits and consider pubertal development. The trend is a clue for that conversation.', '这个问题有助于找到下一步。医生可以核对测量方法、查看以前的记录，并结合青春期发育情况判断。这段变化提供了一个可以讨论的线索。')
      ]
    },
    {
      title: pair('A spine screening flags a follow-up', '脊柱筛查提示需要复查'),
      note: pair('During a routine screening, one side of the back looked higher when the person bent forward. The note says “Follow-up recommended.”', '常规筛查时，这个人向前弯腰，检查人员发现背部一侧较高。记录上写着“建议复查”。'),
      options: [
        pair('What does this finding mean, and who should check it next?', '这条记录说明什么？接下来应该找谁检查？'),
        pair('Can I confirm scoliosis from the screening note alone?', '仅凭这条筛查记录就能确诊脊柱侧弯吗？')
      ],
      answer: 0,
      feedback: [
        pair('Good question. A health professional can assess the finding and decide if another exam or imaging is needed. Follow-up helps clarify what the screening picked up.', '这个问题有助于找到下一步。医生可以评估筛查发现的异常，并判断是否需要进一步检查或影像检查。'),
        pair('Try again. A screening result is a clue. Ask what follow-up the clinician recommends to find out more.', '再想一想。筛查结果只是一个线索。可以问医生接下来需要做哪些检查。')
      ]
    }
  ];
  const recordPrompt = pair('Choose a question to see why it helps.', '选一个问题，看看它能帮你了解什么。');
  let record = 0;
  const recordPicks = [null, null];

  function renderRecord() {
    const data = records[record];
    const pick = recordPicks[record];
    write('record-title', data.title);
    write('record-note', data.note);
    $('#ca-growth').hidden = record !== 0;
    $$('[data-record]').forEach(button => choose(button, Number(button.dataset.record) === record));
    $$('[data-record-answer]').forEach((button, index) => {
      setText(button, L(data.options[index]));
      choose(button, index === pick);
      button.dataset.outcome = index === data.answer ? 'correct' : 'retry';
    });
    write('record-feedback', pick === null ? recordPrompt : data.feedback[pick]);
    $('#ca-record-feedback').dataset.outcome = pick !== null && pick !== data.answer ? 'retry' : '';
  }

  const desk = { screen: 0, feet: 0, breaks: 0 };
  const deskTips = {
    screen: [
      pair('A low screen can keep your head tipped down for a long time.', '屏幕太低，头容易长时间向下低着。'),
      pair('With the top of the screen at or just below eye level, your head can face forward more comfortably.', '屏幕上沿与视线平齐或略低时，头朝前看会更轻松。')
    ],
    feet: [
      pair('If your feet dangle, try a stable footrest or a chair that lets them reach the floor.', '如果双脚够不到地，可以用稳固的脚踏，或换把高度合适的椅子。'),
      pair('The floor or a stable footrest gives both feet a place to rest.', '双脚可以平放在地面上，也可以放在稳固的脚踏上。')
    ],
    breaks: [
      pair('Staying in one position for a long time can feel stiff or tiring.', '同一个姿势保持太久，身体容易感到僵硬或疲劳。'),
      pair('Change position periodically. Try a short stand, stretch or walk if you can.', '隔一段时间就换个姿势。方便时可以站一会儿、伸伸懒腰或走几步。')
    ]
  };
  const deskSummary = [
    pair('Three adjustments to try.', '有三处可以调整。'),
    pair('One comfort habit in place. Try two more.', '已经做到一项，还可以再调整两处。'),
    pair('Two comfort habits in place. Try one more.', '已经做到两项，还可以再调整一处。'),
    pair('All three comfort habits in place. Try them together next time you settle in to study.', '三项都做到了。下次伏案学习时，可以把这些做法用起来。')
  ];

  function drawDesk() {
    const g = $('#ca-desk-drawing').getContext('2d');
    if (!g) return;
    const rect = (x, y, w, h, r, color) => {
      g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = color; g.fill();
    };
    const line = (points, color, width) => {
      g.beginPath(); g.moveTo(...points[0]); points.slice(1).forEach(point => g.lineTo(...point));
      g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = color; g.lineWidth = width; g.stroke();
    };
    const dot = (x, y, r, color) => {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = color; g.fill();
    };
    const drawPerson = () => {
      const head = desk.screen ? [199, 130] : [223, 150];
      const torso = desk.screen ? [193, 187] : [211, 199];
      line([[177, 252], torso, [head[0] - 5, head[1] + 25]], '#256d61', 38);
      line([torso, [228, 219], [289, 208]], '#256d61', 18);
      dot(289, 208, 9, '#b66b46');
      dot(...head, 31, '#bd754e');
      g.beginPath(); g.arc(head[0] - 3, head[1] - 2, 31, .93 * Math.PI, 1.99 * Math.PI);
      g.lineTo(head[0] + 25, head[1] - 4); g.closePath(); g.fillStyle = '#272f3b'; g.fill();
      dot(head[0] + 19, head[1] + 6, 2.5, '#272f3b');
      const foot = desk.feet ? [245, 327] : [228, 304];
      line([[181, 252], [247, 257], foot], '#303e5b', 23);
      line([foot, [foot[0] + 24, foot[1]]], '#433858', 13);
    };
    const wall = g.createLinearGradient(0, 0, 600, 350);
    wall.addColorStop(0, '#edf4df'); wall.addColorStop(1, '#c1ded8');
    g.fillStyle = wall; g.fillRect(0, 0, 600, 390);
    rect(28, 34, 121, 119, 8, '#fcf5d4');
    line([[38, 91], [139, 91]], '#e4ca91', 3);
    line([[88, 45], [88, 142]], '#e4ca91', 3);
    rect(0, 346, 600, 44, 0, '#9abea9');
    rect(110, 345, 416, 25, 13, '#83ad9d');
    line([[136, 191], [148, 263], [218, 263]], '#49687b', 14);
    line([[175, 266], [175, 344]], '#49687b', 10);
    line([[150, 346], [201, 346]], '#49687b', 9);
    if (desk.feet) rect(228, 332, 64, 14, 5, '#6b4d48');
    rect(326, 224, 12, 122, 3, '#6b4d48');
    rect(487, 224, 12, 122, 3, '#6b4d48');
    const screenTop = desk.screen ? 130 : 158;
    rect(340, screenTop, 104, 56, 6, '#283a53');
    rect(347, screenTop + 7, 90, 42, 4, '#e6f1ee');
    rect(358, screenTop + 16, 49, 4, 2, '#78a69c');
    rect(358, screenTop + 26, 64, 4, 2, '#9cbfb5');
    line([[393, screenTop + 56], [393, 214]], '#283a53', 7);
    rect(376, 210, 34, 7, 3, '#283a53');
    rect(277, 214, 47, 5, 2, '#5c7085');
    rect(264, 219, 254, 14, 5, '#a56a45');
    drawPerson();
    if (desk.breaks) {
      dot(515, 95, 29, '#f7e1a4');
      dot(516, 81, 4, '#5c4a2a');
      line([[516, 89], [511, 100], [501, 111]], '#5c4a2a', 4);
      line([[511, 100], [521, 103], [527, 112]], '#5c4a2a', 4);
      line([[505, 96], [513, 91], [522, 94], [529, 89]], '#5c4a2a', 4);
    }
  }

  function renderDesk() {
    $$('[data-desk]').forEach(button => choose(button, desk[button.dataset.desk] === Number(button.dataset.value)));
    Object.keys(desk).forEach(key => write(`${key}-tip`, deskTips[key][desk[key]]));
    write('desk-result', deskSummary[desk.screen + desk.feet + desk.breaks]);
    drawDesk();
  }

  const stages = [
    {
      title: pair('Warm-up', '热身'),
      scene: pair('It is mild outside. You start with a relaxed walk around the track.', '天气温和，你先沿着跑道轻松走一圈。'),
      pulse: pair('A little faster than at rest', '比安静时稍快'), heat: pair('Mild air, comfortable body', '气温温和，体感舒适'),
      effort: pair('Easy to talk', '说话轻松'), symptom: pair('No discomfort', '没有不适'), answer: 0,
      next: pair('A slightly faster pulse fits an easy warm-up. Keep the pace gentle and notice how your breathing and effort change.', '轻松热身时，脉搏稍快很常见。保持轻松的步速，留意呼吸和用力感的变化。'),
      clue: pair('The weather is mild and the walk feels easy. A small rise in pulse is expected as you start moving.', '天气温和，走起来也很轻松。刚开始活动时，脉搏稍快是常见的反应。')
    },
    {
      title: pair('Steady jog', '匀速慢跑'),
      scene: pair('After warming up, you jog at a steady pace. You can answer a friend in a full sentence, but singing would be hard.', '热身后，你开始匀速慢跑。你能用完整的句子回答朋友，但要唱歌就吃力了。'),
      pulse: pair('Faster than during the walk', '比走路时快'), heat: pair('Mild air, body feels warmer', '气温温和，身体更暖'),
      effort: pair('Can talk, hard to sing', '能说话，唱歌吃力'), symptom: pair('No discomfort', '没有不适'), answer: 0,
      next: pair('These clues fit moderate effort in this situation. Keep checking how you feel and take breaks as needed.', '这些线索符合这次慢跑的中等强度。继续留意身体感受，需要时就休息。'),
      clue: pair('Look at the clues together. You can still talk, the air is mild and you feel well.', '把线索放在一起看：你还能说话，天气温和，身体也没有不适。')
    },
    {
      title: pair('Hot afternoon', '炎热的午后'),
      scene: pair('On another day the track is hot and sunny. The usual easy pace feels harder. You feel well and an adult can help change the plan.', '另一天，跑道上又晒又热。平时轻松的速度现在跑起来更费力。你没有不适，身边有成年人可以帮你调整安排。'),
      pulse: pair('Quicker at the same pace', '同样的速度下脉搏更快'), heat: pair('Hot air, body feels hot', '气温高，身体感觉热'),
      effort: pair('Harder than usual', '比平时更费力'), symptom: pair('No dizziness or weakness', '没有头晕或乏力'), answer: 1,
      next: pair('Tell the adult and choose a cooler time or place. If you stay active, ease the pace and plan water and cool breaks.', '告诉身边的成年人，把运动改到凉快的时段或地点。如果继续活动，就放慢速度，安排喝水和到凉快处休息。'),
      clue: pair('The same pace feels harder in the heat. You feel well, and a cooler or easier plan is available.', '天热时，同样的速度会让你更吃力。你现在没有不适，可以换到凉快的环境，或降低运动强度。')
    },
    {
      title: pair('Dizziness in the heat', '高温下感到头晕'),
      scene: pair('Imagine the hot-day session continues. You start feeling dizzy and weak while jogging.', '想象一下，如果当天继续在高温下训练，慢跑时突然感到头晕、乏力。'),
      pulse: pair('Racing', '很快'), heat: pair('Hot air, body feels very hot', '气温高，身体感觉很热'),
      effort: pair('The jog feels much harder', '慢跑明显更吃力'), symptom: pair('Dizzy and weak', '头晕、乏力'), answer: 2,
      next: pair('Stop, tell an adult immediately and get to a cool place with help. Get medical help promptly for signs of heat illness. Confusion or collapse calls for emergency help.', '停止运动，马上告诉成年人，请人帮你到凉快的地方。出现热相关疾病的症状时，应尽快就医。如果有人意识混乱或倒下，应立即呼叫急救。'),
      clue: pair('Dizziness and weakness during activity in the heat are warning signs. Stop and get help right away.', '高温下运动时出现头晕和乏力是警示信号。立即停止运动并求助。')
    },
    {
      title: pair('Thunder at the track', '跑道上传来雷声'),
      scene: pair('On a different day, you hear thunder during an easy jog. A sturdy building is nearby. There is also an open-sided shelter beside the track.', '又一天，你正在轻松慢跑，突然听到了雷声。附近有一栋坚固的建筑，跑道边还有一个四面敞开的雨棚。'),
      pulse: pair('A little faster than at rest', '比安静时稍快'), heat: pair('Mild air, comfortable body', '气温温和，体感舒适'),
      effort: pair('Easy to talk', '说话轻松'), symptom: pair('No discomfort', '没有不适'), answer: 2,
      next: pair('Stop and go into the sturdy building. An open shelter offers no safe lightning protection. Wait at least 30 minutes after the last thunder before going back out.', '停止运动，进入坚固的建筑物内。四面敞开的雨棚无法安全避雷。最后一次雷声过后，至少等 30 分钟再到户外活动。'),
      clue: pair('Thunder means lightning is close enough to be dangerous, even if you feel fine and it has not started raining.', '听到雷声就说明附近的雷电可能带来危险，即使你感觉良好，或者还没下雨。')
    }
  ];
  const actionPrompt = pair('Check the four clues before you decide.', '先看四条线索，再作判断。');
  const retry = pair('Try again. ', '再想一想。');
  const momentCopy = number => pair(`Moment ${number} of ${stages.length}`, `第 ${number} 幕，共 ${stages.length} 幕`);
  const progressCopy = number => number === stages.length
    ? pair('All five situations solved. Revisit any of them or try the quiz.', '五个情境都答对了。你可以回看任意一幕，也可以去做测验。')
    : pair(`${number} of ${stages.length} situations solved`, `已答对 ${number} 个情境，共 ${stages.length} 个`);
  const time = $('#ca-time');
  const prev = $('#ca-prev');
  const next = $('#ca-next');
  let stage = 0;
  const actionPicks = Array(stages.length).fill(null);

  function renderStage() {
    const data = stages[stage];
    const picked = actionPicks[stage];
    time.value = stage;
    const moment = momentCopy(stage + 1);
    write('moment', moment);
    time.setAttribute('aria-valuetext', `${L(moment)} · ${L(data.title)}`);
    prev.disabled = stage === 0;
    next.disabled = stage === stages.length - 1;
    ['stage', 'scene', 'pulse', 'heat', 'effort', 'symptom'].forEach(key => write(key, data[key === 'stage' ? 'title' : key]));
    $$('[data-action]').forEach((button, index) => {
      choose(button, index === picked);
      button.dataset.outcome = index === data.answer ? 'correct' : 'retry';
    });
    const feedback = $('#ca-action-feedback');
    const incorrect = picked !== null && picked !== data.answer;
    feedback.dataset.outcome = incorrect ? 'retry' : '';
    setText(feedback, picked === null ? L(actionPrompt) : incorrect ? L(retry) + L(data.clue) : L(data.next));
    write('progress', progressCopy(actionPicks.filter((pick, index) => pick === stages[index].answer).length));
  }

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const questions = [
    question(pair('Why go for a routine checkup when you feel well?', '身体感觉良好时，为什么还要参加常规体检？'), [
      pair('To compare my body with my friends’ bodies', '把自己的身体与朋友的身体作比较'),
      pair('To track development, ask questions and check for possible concerns', '了解生长发育情况、提出疑问，并筛查可能的健康问题'),
      pair('To find out how fast I can run', '了解自己能跑多快')
    ], 1, pair('A checkup is a chance to look at changes over time and get preventive care, even when you feel well.', '即使身体没有不适，也可以通过常规体检了解一段时间内的变化，并获得预防保健方面的指导。')),
    question(pair('A screening report says “Follow-up recommended.” What does that mean?', '筛查报告写着“建议复查”，这是什么意思？'), [
      pair('A health professional should look more closely at a finding.', '筛查看到了一条线索，需要由医生进一步评估。'),
      pair('The screening has already found the exact cause.', '筛查已经查明了确切病因。'),
      pair('No further questions are needed if there is no pain.', '只要没有疼痛，就不用再了解情况。')
    ], 0, pair('A screening result flags a possible concern. A clinician uses more information to decide whether a condition is present.', '筛查提示可能有需要关注的问题。医生会结合更多信息，判断是否存在某种疾病。')),
    question(pair('A height record rises less between the last two visits. What is a helpful next step?', '最近两次体检之间长高得少了一些，下一步怎么做比较好？'), [
      pair('Use a friend’s height as a target.', '把朋友的身高当作自己的目标。'),
      pair('Assume the same growth rate will continue from now on.', '认定以后都会按这个速度长高。'),
      pair('Review the measurements and earlier growth with a clinician.', '请医生一起核对测量值，并回顾过去的生长记录。')
    ], 2, pair('A clinician can check the measurements and consider the longer pattern and stage of development.', '医生可以核对测量结果，再结合更长时间的变化和发育阶段来判断。')),
    question(pair('Which is a good starting point for a more comfortable study setup?', '想让伏案学习更舒服，可以先怎么调整？'), [
      pair('Set the screen near eye level, support both feet and change posture periodically.', '让屏幕上沿接近视线高度，双脚有支撑，并适时换换姿势。'),
      pair('Hold one position for the whole study session.', '整个学习过程都保持同一个姿势。'),
      pair('Raise the chair until both feet dangle.', '把椅子升高到双脚悬空。')
    ], 0, pair('A well-placed screen and supported feet can ease strain. Movement breaks give you a chance to change position.', '屏幕位置合适、双脚有支撑，都有助于减轻不适。起来活动一会儿，也给了身体换姿势的机会。')),
    question(pair('What can a comfortable desk setup do?', '舒适的书桌设置有什么作用？'), [
      pair('Diagnose scoliosis by showing how someone sits.', '通过观察一个人的坐姿来诊断脊柱侧弯。'),
      pair('Make studying more comfortable.', '让伏案学习更舒适。'),
      pair('Prevent adolescent idiopathic scoliosis.', '预防青少年特发性脊柱侧弯。')
    ], 1, pair('Desk changes can ease strain. Suspected scoliosis calls for assessment by a health professional.', '调整书桌可以减轻不适。如果怀疑有脊柱侧弯，应请医生评估。')),
    question(pair('Your pulse speeds up on a mild day. You can talk but singing is hard, and you feel well. What fits these clues?', '天气温和，慢跑时脉搏加快，能说话但唱歌有点吃力，身体没有不适。这些线索符合什么情况？'), [
      pair('A faster pulse tells me exactly how hot my body is.', '脉搏加快能告诉我准确的体温。'),
      pair('The talk test shows the air temperature.', '能不能说话可以用来判断气温。'),
      pair('The clues fit moderate effort.', '这些线索符合中等运动强度。')
    ], 2, pair('A faster pulse is common during exercise. The talk test gives an effort clue, and symptoms and conditions help you decide what to do.', '运动时脉搏加快很常见。能否轻松说话能提示运动强度，接下来怎么做还要结合症状和环境。')),
    question(pair('A friend feels dizzy and weak during a hot run. What should happen first?', '天气炎热，朋友跑步时感到头晕、乏力。首先应该怎么做？'), [
      pair('Stop, get an adult right away and help the friend get somewhere cool.', '停止运动，马上找成年人帮忙，并协助朋友到凉快的地方。'),
      pair('Slow the pace and finish the run together.', '放慢速度，一起把这一程跑完。'),
      pair('Have the friend check their pulse before telling anyone.', '先让朋友测脉搏，再告诉别人。')
    ], 0, pair('Dizziness and weakness can signal heat illness. Stop and get help right away.', '头晕和乏力可能是热相关疾病的信号。立即停止运动并求助。')),
    question(pair('Thunder begins during outdoor practice. Which plan is safest?', '在户外训练时听到了雷声，哪个方案最安全？'), [
      pair('Wait under the open-sided shelter until it stops raining.', '在四面敞开的雨棚下等到雨停。'),
      pair('Go into a sturdy building and wait at least 30 minutes after the last thunder.', '进入坚固的建筑物，最后一次雷声过后至少等 30 分钟。'),
      pair('Stay on the track until you see a flash.', '留在跑道上，看到闪电再离开。')
    ], 1, pair('Hearing thunder is enough to head for safe shelter. Lightning can still be a danger after the rain stops.', '一听到雷声就应到安全的地方避险。即使雨停了，雷电仍可能带来危险。'))
  ];

  const quiz = $('#ca-quiz');
  Lab.quiz(quiz, questions, { count: questions.length });
  quiz.querySelector('.feedback').setAttribute('role', 'status');
  quiz.querySelector('.explain').setAttribute('aria-live', 'polite');
  quiz.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.matches('.opt')) $('.qnext', quiz).focus();
    if (button?.matches('.qnext')) {
      const prompt = $('.qtext', quiz);
      prompt.tabIndex = -1;
      prompt.focus();
    }
  });

  $$('[data-record]').forEach(button => button.addEventListener('click', () => {
    record = Number(button.dataset.record);
    renderRecord();
  }));
  $$('[data-record-answer]').forEach(button => button.addEventListener('click', () => {
    recordPicks[record] = Number(button.dataset.recordAnswer);
    renderRecord();
  }));
  $$('[data-desk]').forEach(button => button.addEventListener('click', () => {
    desk[button.dataset.desk] = Number(button.dataset.value);
    renderDesk();
  }));
  function setStage(index) {
    stage = index;
    renderStage();
  }
  time.addEventListener('input', () => setStage(Number(time.value)));
  prev.addEventListener('click', () => { setStage(stage - 1); if (prev.disabled) time.focus(); });
  next.addEventListener('click', () => { setStage(stage + 1); if (next.disabled) time.focus(); });
  $('#ca-restart').addEventListener('click', () => {
    actionPicks.fill(null);
    setStage(0);
    time.focus();
  });
  $$('[data-action]').forEach(button => button.addEventListener('click', () => {
    const pick = Number(button.dataset.action);
    actionPicks[stage] = pick;
    renderStage();
  }));

  const title = pair('Checkups, Posture & Safer Activity', '体检、姿势与运动自我监测');
  const footer = pair('Explore more health lessons', '浏览更多健康课程');
  const voice = pair('Read-aloud voice', '朗读声音');
  Lab.ready(() => {
    if (!Lab.topic) {
      const crumb = $('.lab-nav .crumb');
      if (crumb) {
        const topic = document.createElement('span');
        topic.className = 't';
        topic.textContent = `/ ${title.en}`;
        topic.dataset.zh = `/ ${title.zh}`;
        crumb.append(topic);
      }
      const footerHost = $('.lab-footer p');
      if (footerHost) {
        const link = document.createElement('a');
        link.className = 'ca-footer-home';
        link.href = '../index.html#health';
        link.dataset.labLink = '';
        link.textContent = footer.en;
        link.dataset.zh = footer.zh;
        footerHost.append(link);
      }
    }
    Lab.onLang(() => {
      document.title = `${L(title)} · ${L(UI.home)}`;
      $('.lab-nav .home')?.setAttribute('aria-label', L(UI.home));
      $('.lab-nav .crumb .t')?.setAttribute('title', L(title));
      $$('.lab-lang button').forEach(button => choose(button, button.dataset.lang === Lab.lang));
      [['.lab-theme', UI.theme], ['.lab-voice', voice]].forEach(([selector, label]) => {
        const button = $(selector);
        if (button) {
          button.title = L(label);
          button.setAttribute('aria-label', L(label));
        }
      });
    });
  });
  Lab.onLang(() => {
    $$('[data-zh-alt]').forEach(el => {
      el.dataset.enAlt ??= el.alt;
      el.alt = Lab.lang === 'zh' ? el.dataset.zhAlt : el.dataset.enAlt;
    });
    $$('[data-zh-label]').forEach(el => {
      el.dataset.enLabel ??= el.getAttribute('aria-label');
      el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.zhLabel : el.dataset.enLabel);
    });
    renderRecord();
    renderDesk();
    renderStage();
  });

  // The same units are spoken by the section buttons and made available to the recording crawler.
  const readSelection = {
    checkup: '#ca-record-title,#ca-record-note,#ca-growth figcaption,#ca-growth span,#ca-question-label,[data-record-answer],#ca-record-feedback',
    desk: '#ca-desk-result,legend,button[aria-pressed="true"],fieldset p',
    practice: '#ca-moment,#ca-stage,#ca-scene,dt,dd,#ca-action-label,[data-action],#ca-action-feedback,#ca-progress',
    review: '.qtext small,.qtext,.opt,.feedback,.explain,.qnext'
  };
  const clean = text => text.replace(/[✅❌🎉▶↺🔊⏹]/gu, '').trim();
  const units = el => {
    const shared = Lab.readUnits(el);
    if (shared) return shared.parts.map(clean).filter(Boolean).map(text => [text, shared.lang]);
    const text = clean(el.innerText || el.textContent);
    return text ? [[text, Lab.lang]] : [];
  };
  const visibleUnits = (root, selectors) => $$(selectors, root)
    .filter(el => el.getClientRects().length)
    .flatMap(units);
  const stopLabel = pair('Stop reading', '停止朗读');
  let reading = null;
  function stopReading() {
    if (!reading) return;
    const button = reading;
    reading = null;
    button.textContent = Lab.lang === 'zh' ? button.dataset.zh : button.dataset.en;
    Lab.stopSpeech();
  }

  $$('.ca-listen').forEach(button => button.addEventListener('click', () => {
    const same = button === reading;
    stopReading();
    if (same) return;
    const list = visibleUnits($(`#${button.dataset.listen}`), readSelection[button.dataset.listen]);
    let index = 0;
    reading = button;
    button.textContent = L(stopLabel);
    const speakNext = (ok = true) => {
      if (reading !== button) return;
      if (ok === false || index >= list.length) { stopReading(); return; }
      const [text, lang] = list[index++];
      Lab.speak(text, { lang, inner: true, onend: speakNext });
    };
    speakNext();
  }));
  Lab.onLang(stopReading);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') stopReading(); });
  $('main').addEventListener('click', event => {
    if (event.target.closest('button:not(.ca-listen),a,summary')) stopReading();
  });
  time.addEventListener('input', stopReading);

  const rows = copies => copies.flatMap(copy => ['en', 'zh'].map(lang => [clean(copy[lang]), lang]));
  const combine = (a, b) => pair(a.en + b.en, a.zh + b.zh);
  const quizChrome = [UI.right, UI.nextQ, UI.again];
  for (let number = 0; number <= questions.length; number++) {
    quizChrome.push(pair(...['en', 'zh'].map(lang => UI.done[lang].replace('{s}', number).replace('{t}', questions.length))));
    if (number) quizChrome.push(pair(...['en', 'zh'].map(lang => UI.q[lang].replace('{n}', number).replace('{t}', questions.length))));
  }
  const quizRows = () => rows([
    ...quizChrome,
    ...questions.flatMap(({ q, options, answer, explain }) => [q, ...options, explain, combine(UI.wrong, options[answer])])
  ]);
  Lab.readAll(() => [
    ...rows($$('[data-zh]').map(el => pair(el.dataset.en ?? el.textContent, el.dataset.zh))),
    ...rows($$('[data-zh-alt]').map(el => pair(el.dataset.enAlt, el.dataset.zhAlt))),
    ...rows($$('[data-zh-label]').map(el => pair(el.dataset.enLabel, el.dataset.zhLabel))),
    ...rows([title, footer, voice, UI.theme, stopLabel, recordPrompt, actionPrompt]),
    ...rows(records.flatMap(({ title, note, options, feedback }) => [title, note, ...options, ...feedback])),
    ...rows([...Object.values(deskTips).flat(), ...deskSummary]),
    ...rows(stages.flatMap(({ title, scene, pulse, heat, effort, symptom, next, clue }, index) => [
      title, scene, pulse, heat, effort, symptom, next, combine(retry, clue), momentCopy(index + 1), progressCopy(index)
    ])),
    ...rows([progressCopy(stages.length)]),
    ...quizRows(),
    ...Lab.blockTexts(document.body)
  ]);
  if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizRows);
})();
