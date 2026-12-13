(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const cleanSpeech = value => Lab.speechNorm(value.replace(/[🔊🎉✅❌▶↺]/gu, ''));
  function plain(element) {
    const copy = element.cloneNode(true);
    $$('rt, rp, .py', copy).forEach(note => note.remove());
    return cleanSpeech(copy.textContent);
  }
  const actionNames = {
    plan: text('Make a plan', '列个小计划'),
    sleep: text('Protect sleep', '留足睡觉时间'),
    pause: text('Take a break', '歇一小会儿'),
    move: text('Get moving', '起来活动一下'),
    support: text('Talk to an adult', '找成年人聊聊')
  };
  const action = (key, description, outcome) => ({
    key,
    description,
    outcome: text(`${actionNames[key].en}. ${outcome.en}`, `${actionNames[key].zh}。${outcome.zh}`)
  });
  const days = [
    {
      name: text('Monday', '星期一'), short: text('Mon', '周一'),
      title: text('The night before', '发言前一天'),
      story: text('Lin has a two-minute talk tomorrow. Thinking about standing up in front of everyone makes Lin’s stomach feel tight.', '小林明天要做两分钟的发言。一想到要站在大家面前，小林就觉得肚子发紧。'),
      clue: text('The tight feeling shows up when Lin thinks about the talk. What happens after the talk will tell us more.', '想到发言时，小林才感到肚子发紧。等讲完以后，再看看这种感觉有没有减轻。'),
      choices: [
        action('plan', text('Write the first line and rehearse it once.', '写下开场白，先练一遍。'), text('Lin has a first line ready for tomorrow.', '小林把开场白练熟了一些，明天可以用上。')),
        action('sleep', text('Close the notes at the usual bedtime.', '到了平时睡觉的时间就合上笔记。'), text('Lin leaves time to wind down before bed.', '小林睡前留出了放松的时间。')),
        action('pause', text('Put down the notes and stretch for a few minutes.', '先放下笔记，伸展几分钟。'), text('Lin’s shoulders feel a little looser after the break.', '休息片刻后，小林觉得肩膀没那么紧了。')),
        action('support', text('Ask a parent or caregiver to listen to one practice run.', '请家长听自己练一遍。'), text('The adult listens and helps Lin slow down at the opening.', '家长听完，帮小林练习把开头讲慢一点。'))
      ],
      takeaway: text('Practicing one part can make a task feel more manageable. Rest and support can help, too.', '把任务拆开，先练一小部分，做起来会轻松一些。休息和找人帮忙也有用。')
    },
    {
      name: text('Tuesday', '星期二'), short: text('Tue', '周二'),
      title: text('After the talk', '发言结束以后'),
      story: text('Lin’s heart beats fast just before the talk. By lunchtime, the tight feeling in Lin’s stomach has eased.', '上台前，小林心跳很快。到了午饭时间，肚子已经没那么紧了。'),
      carry: [
        text('Lin used the first line from Monday’s plan to get started.', '小林用上了周一准备好的开场白。'),
        text('Lin remembers what the adult suggested and slows down for the first sentence.', '小林想起家长的建议，放慢语速说出第一句话。'),
        text('Lin paused and started with the talk’s main idea.', '小林先停顿了一下，然后从发言的主题说起。')
      ],
      clue: text('The feeling eased after the challenge passed. That can happen with short-term stress.', '挑战结束后，紧张感减轻了。短期压力常常是这样。'),
      choices: [
        action('move', text('Take a short walk after school.', '放学后走一小段路。'), text('The walk gives Lin a little time to unwind.', '散步给了小林一点放松的时间。')),
        action('sleep', text('Put the phone away before the usual bedtime.', '睡觉前把手机放到一边。'), text('Lin avoids getting pulled into late-night scrolling.', '小林不用担心一刷手机就刷到很晚。')),
        action('plan', text('Write down the first thing to do tomorrow.', '写下明天要先做的一件事。'), text('Lin has one clear task to start with tomorrow.', '小林知道明天可以先从哪件事做起。')),
        action('pause', text('Spend a few quiet minutes away from schoolwork.', '暂时放下功课，安静地休息几分钟。'), text('Lin has a moment to relax after the busy morning.', '忙了一个上午，小林终于有片刻可以放松。'))
      ],
      takeaway: text('A racing heart on its own tells us little. When it happened and whether it eased tell us more.', '仅凭一次心跳加快，很难判断发生了什么。什么时候出现、后来有没有缓解，都是有用的线索。')
    },
    {
      name: text('Wednesday', '星期三'), short: text('Wed', '周三'),
      title: text('Lin often has trouble sleeping', '小林最近常睡不着'),
      story: text('The talk ended yesterday. For the past two weeks, Lin has often been too worried to fall asleep. Today it’s hard to pay attention, even during a favorite activity.', '发言昨天就结束了。可过去两周，小林晚上常常因为担心而睡不着。今天连做平时最喜欢的活动，也很难集中注意力。'),
      carry: [
        text('Putting the phone away helped Lin wind down, but the worries still came back.', '把手机放到一边让小林放松了一些，可烦心事还是会冒出来。'),
        text('This has happened on several nights, including nights with no big event the next day.', '这样的情况出现了好几个晚上。有时第二天没什么大事，小林也睡不着。')
      ],
      clue: text('The worry keeps returning and affects sleep and attention. It’s a good time to tell a trusted adult.', '担心的感觉反复出现，还影响了睡眠和注意力。现在就可以告诉一位信任的成年人。'),
      choices: [
        action('support', text('Tell the school counselor about sleep and focus.', '到学校心理辅导室，说说自己最近常睡不着，也容易走神。'), text('The counselor listens and offers to check in again tomorrow.', '辅导员认真听了，说第二天可以再聊聊。')),
        action('move', text('Ask a friend to go for a short walk.', '约朋友一起走一小段路。'), text('Lin enjoys some time with a friend and still needs help with the recurring worries.', '和朋友走走让小林舒服了一些。反复出现的担心，还需要找人帮忙。')),
        action('sleep', text('Keep the usual bedtime and set aside time to unwind.', '按平时的时间睡觉，睡前留一点放松时间。'), text('Lin has a calmer bedtime routine. The ongoing worry still deserves attention.', '小林睡前没那么匆忙了。反复出现的担心仍然值得重视。'))
      ],
      takeaway: text('Sleep and movement can support Lin while an adult helps with what keeps getting in the way.', '规律作息和适量运动能帮到小林，也可以请成年人一起想办法应对持续的困扰。')
    },
    {
      name: text('Thursday', '星期四'), short: text('Thu', '周四'),
      title: text('Finding the words', '把困扰说清楚'),
      story: text('Lin is worn out after another rough night. Lin can describe what has changed, how long it has been happening, and what kind of help would make a difference.', '又一个晚上没睡好，小林觉得很累。小林可以说清楚最近有什么变化、持续了多久，以及自己希望得到什么帮助。'),
      carry: [
        text('The counselor checks in, as promised. Lin has another chance to explain what’s been happening.', '辅导员如约来问小林的情况。小林可以接着说说最近遇到的困扰。'),
        text('Lin has yet to tell an adult about the repeated sleep problems. There’s a chance to speak up today.', '反复睡不好的事，小林还没告诉成年人。今天就可以找机会开口。')
      ],
      clue: text('One specific detail can start the conversation, such as how sleep is affecting the next day.', '可以从一件具体的事说起，比如晚上睡不好，第二天上课很难集中注意力。'),
      choices: [
        action('support', text('Tell the school counselor what’s been happening and ask what to do next.', '把最近的情况告诉学校的心理辅导人员，请对方帮忙想想下一步怎么做。'), text('The counselor helps Lin plan how to ask a caregiver about seeing a health professional. They agree to check in again.', '辅导员和小林商量了怎么开口请家长帮忙联系专业人员。他们还约好了下次聊的时间。')),
        action('plan', text('Write down what’s been happening to make it easier to explain.', '先把最近的情况记下来，开口时更容易说清楚。'), text('Lin has a few notes to bring to a conversation with an adult.', '小林和成年人谈的时候，可以带上这几条笔记。')),
        action('pause', text('Take a short stretch break before starting homework.', '写作业前先伸展一下，歇几分钟。'), text('Lin gets a break from sitting. The sleep and focus problems still need support.', '小林起来活动了一下。睡眠和注意力的问题仍需要找人帮忙。'))
      ],
      takeaway: text('Lin can start by talking privately, handing over a note, or showing a message.', '小林可以找个安静的地方当面说，也可以递一张纸条，或把写好的消息给对方看。')
    },
    {
      name: text('Friday', '星期五'), short: text('Fri', '周五'),
      title: text('Lin still needs help', '小林还需要帮助'),
      story: text('At the end of the week, Lin is still having trouble sleeping. One evening or one conversation can help, and it can take time and more support to feel better.', '到了周五，小林还是睡不好。一次调整或一次谈话都可能有帮助。要感觉好一些，有时还需要时间和更多支持。'),
      carry: [
        text('Lin already has a counselor to follow up with and can also talk to a caregiver.', '小林可以继续找学校的辅导员聊，也可以和家长说说近况。'),
        text('Lin can tell a trusted adult today, even if the first conversation feels hard.', '即使第一次开口有点难，小林今天就可以找一位信任的成年人。')
      ],
      clue: text('The sleep problem is still affecting daily life. A trusted adult can help Lin decide what to do next.', '睡不好仍然影响着小林的生活。小林可以请一位信任的成年人帮忙想想下一步怎么做。'),
      choices: [
        action('support', text('Tell a trusted adult how things are going and ask for help today.', '今天就把近况告诉一位信任的成年人，请对方帮忙。'), text('Lin and the adult discuss who can help and when they’ll next check in.', '小林和这位成年人商量了可以找谁帮忙，以及什么时候再聊。')),
        action('sleep', text('Choose a regular time to put the phone away.', '定一个固定的时间放下手机。'), text('Lin has a small change to try. It’s also time to get support for the sleep problems.', '小林有了一个可以尝试的小调整。睡眠问题持续到现在，也该找人帮忙了。')),
        action('move', text('Plan a short walk with someone Lin trusts.', '约一个信任的人一起散散步。'), text('The walk gives them time together. Lin can also use that time to ask for help.', '一起散步时可以聊聊天，小林也可以趁这个机会开口求助。'))
      ],
      takeaway: text('If your first attempt to get help falls through, try another trusted adult. You deserve to be heard.', '如果第一次求助没能得到帮助，就再找一位信任的成年人。你的感受值得被认真听见。')
    }
  ];

  const weekText = {
    budget: [
      text('Choose one or two cards.', '选一到两张行动卡。'),
      text('One card selected. You can choose one more.', '已选一张，还可以再选一张。'),
      text('Two cards selected. Select either one again to remove it.', '已选两张。再次选择其中一张，即可取消。')
    ],
    completed: text('completed', '已完成'),
    locked: text('not reached yet', '还没到这一天'),
    advance: text('Continue to the next day', '继续到下一天'),
    resume: text('Return to the current day', '回到还没完成的那一天'),
    finished: text('Week complete. Revisit a day or try another path.', '这一周结束了。可以回看某一天，也可以试试别的选择。'),
    startSupport: text('Lin can tell a trusted adult today about the ongoing trouble sleeping.', '小林今天就可以和一位信任的成年人说说一直睡不好的事。'),
    keepSupport: text('Lin can tell the counselor the sleep problems are still getting in the way and ask about more help.', '小林可以告诉辅导员，睡不好仍在影响生活，并问问接下来还能找谁帮忙。')
  };
  const earlierChoice = (index, key) => played[index]?.some(option => days[index].choices[option].key === key);
  const hasSupportBefore = index => (index > 2 && earlierChoice(2, 'support')) ||
    (index > 3 && earlierChoice(3, 'support'));
  let dayIndex = 0;
  let played = [];
  let selected = new Set();
  const dayButtons = days.map((day, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.step = index;
    const name = document.createElement('span');
    const marker = document.createElement('span');
    marker.className = 'stress-day-marker';
    marker.setAttribute('aria-hidden', 'true');
    button.append(name, marker);
    $('#day-tabs').append(button);
    button.addEventListener('click', () => openDay(index));
    return { button, name, marker, day };
  });

  function openDay(index) {
    Lab.stopSpeech();
    dayIndex = index;
    renderWeek();
    $('#day-heading').focus();
  }

  function showChoices() {
    $('#budget').textContent = L(weekText.budget[selected.size]);
    $$('#action-cards button').forEach((button, index) => {
      const picked = selected.has(index);
      button.setAttribute('aria-pressed', picked);
      button.disabled = !picked && selected.size === 2;
    });
    $('#save-day').disabled = selected.size === 0;
  }

  function currentScene() {
    const day = days[dayIndex];
    const carryIndex = [
      0,
      earlierChoice(0, 'plan') ? 0 : earlierChoice(0, 'support') ? 1 : 2,
      earlierChoice(1, 'sleep') ? 0 : 1,
      hasSupportBefore(3) ? 0 : 1,
      hasSupportBefore(4) ? 0 : 1
    ][dayIndex];
    return { day, carry: day.carry?.[carryIndex] };
  }

  function currentOutcome(day) {
    const effects = played[dayIndex].map(index => day.choices[index].outcome);
    if (dayIndex >= 2 && !earlierChoice(dayIndex, 'support')) {
      effects.push(hasSupportBefore(dayIndex) ? weekText.keepSupport : weekText.startSupport);
    }
    return effects;
  }

  function advanceLabel() {
    return dayIndex + 1 < played.length && played.length < days.length ? weekText.resume : weekText.advance;
  }

  function renderWeek() {
    const { day, carry } = currentScene();
    dayButtons.forEach(({ button, name, marker, day }, index) => {
      name.textContent = L(day.short);
      button.disabled = index > played.length;
      const status = played[index] ? L(weekText.completed) : button.disabled ? L(weekText.locked) : '';
      button.setAttribute('aria-label', [L(day.name), status].filter(Boolean).join(Lab.lang === 'zh' ? '，' : ', '));
      if (index === dayIndex) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      marker.textContent = played[index] ? '✓' : '';
    });
    $('#day-heading').textContent = L(day.title);
    $('#day-story').textContent = L(day.story);
    $('#day-carry').hidden = !carry;
    $('#day-carry').textContent = L(carry);
    $('#day-clue').textContent = L(day.clue);
    const recorded = Boolean(played[dayIndex]);
    $('#choose-actions').hidden = recorded;
    $('#day-outcome').hidden = !recorded;
    $('#reset-week').hidden = !played.length && !selected.size;
    if (recorded) {
      $('#day-effects').replaceChildren(...currentOutcome(day).map(effect => {
        const item = document.createElement('li');
        item.textContent = L(effect);
        return item;
      }));
      $('#day-takeaway').textContent = L(day.takeaway);
      const last = dayIndex === days.length - 1;
      $('#week-finished').hidden = !last;
      $('#week-finished').textContent = L(weekText.finished);
      $('#advance-day').hidden = last;
      $('#advance-day').textContent = L(advanceLabel());
      $('#rehearse-link').hidden = dayIndex < 2;
      return;
    }
    $('#action-cards').replaceChildren(...day.choices.map((choice, index) => {
      const button = document.createElement('button');
      const title = document.createElement('strong');
      const detail = document.createElement('span');
      button.className = 'stress-choice';
      button.type = 'button';
      button.dataset.i = index;
      title.textContent = L(actionNames[choice.key]);
      detail.textContent = L(choice.description);
      button.append(title, detail);
      button.addEventListener('click', () => {
        Lab.stopSpeech();
        if (selected.has(index)) selected.delete(index);
        else if (selected.size < 2) selected.add(index);
        $('#reset-week').hidden = !played.length && !selected.size;
        showChoices();
      });
      return button;
    }));
    showChoices();
  }

  $('#save-day').addEventListener('click', () => {
    if (dayIndex !== played.length || !selected.size) return;
    Lab.stopSpeech();
    played.push([...selected]);
    selected.clear();
    renderWeek();
    $('#outcome-heading').focus();
  });
  $('#advance-day').addEventListener('click', () => {
    openDay(advanceLabel() === weekText.resume ? played.length : dayIndex + 1);
  });
  $('#reset-week').addEventListener('click', () => {
    played = [];
    selected.clear();
    openDay(0);
  });

  function readLines(lines) {
    const spoken = lines.filter(Boolean);
    const lang = Lab.lang;
    Lab.unhalt?.();
    let index = 0;
    function next(ok) {
      if (!ok || index >= spoken.length) return;
      const line = spoken[index++];
      // Let the shared player advance once the whole panel has been read.
      Lab.speak(line, { lang, inner: index < spoken.length, onend: next });
    }
    next(true);
  }
  $('#read-day').addEventListener('click', () => {
    const { day, carry } = currentScene();
    const scene = [L(day.name), L(day.title), L(day.story), L(carry), plain($('#day-clue').previousElementSibling), L(day.clue)];
    const choices = [plain($('#actions-heading')), L(weekText.budget[selected.size]),
      ...day.choices.flatMap(choice => [L(actionNames[choice.key]), L(choice.description)]), plain($('#save-day'))];
    const outcome = played[dayIndex] ? [plain($('#outcome-heading')), ...currentOutcome(day).map(L), L(day.takeaway),
      L(dayIndex === days.length - 1 ? weekText.finished : advanceLabel()),
      dayIndex >= 2 ? plain($('#rehearse-link')) : ''] : choices;
    readLines([...scene, ...outcome]);
  });

  const habits = [
    {
      name: text('Sleep', '睡眠'),
      plan: text('At my usual wind-down time, I’ll put my phone away and get ready for bed.', '到了平时准备睡觉的时间，我就把手机放下，开始洗漱。'),
      backup: text('If I keep forgetting, I’ll set an evening reminder.', '如果总忘记，我就设个晚间提醒。')
    },
    {
      name: text('Movement', '活动'),
      plan: text('After school, I’ll walk with a friend for ten minutes.', '放学以后，我会约朋友一起走十分钟。'),
      backup: text('If we can’t go out, we can stretch somewhere indoors.', '如果出不了门，我们就在室内伸展一下。')
    },
    {
      name: text('Studying', '学习'),
      plan: text('When I sit down to study, I’ll pick one small task to start with.', '坐下来学习时，我会先挑一件容易着手的小任务。'),
      backup: text('If I’m stuck, I’ll write down one question and ask someone for help.', '如果做不下去，我会记下一个具体问题，再请人帮忙。')
    }
  ];
  function makeChips(host, items, choose) {
    return items.map((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'stress-chip';
      button.dataset.i = index;
      button.addEventListener('click', () => {
        Lab.stopSpeech();
        choose(index);
      });
      host.append(button);
      return { button, label: item.name };
    });
  }
  function labelChips(chips, active) {
    chips.forEach(({ button, label }, index) => {
      button.textContent = L(label);
      button.setAttribute('aria-pressed', index === active);
    });
  }
  let habitIndex = 0;
  const habitChips = makeChips($('#habit-options'), habits, index => {
    habitIndex = index;
    renderHabit();
  });
  function renderHabit() {
    labelChips(habitChips, habitIndex);
    $('#habit-plan').textContent = L(habits[habitIndex].plan);
    $('#habit-backup').textContent = L(habits[habitIndex].backup);
  }
  $('#read-habit').addEventListener('click', () => {
    const habit = habits[habitIndex];
    readLines([plain($('#habit-heading')), ...habits.map(option => L(option.name)), L(habit.plan), L(habit.backup)]);
  });

  const messageLabels = [
    text('Choose a trusted adult', '选一位信任的成年人'),
    text('Say what’s been happening', '说说发生了什么'),
    text('Ask for a next step', '说说希望对方怎么帮忙')
  ];
  const adultOptions = [
    text('School counselor', '学校的心理辅导人员'),
    text('Parent or caregiver', '父母或其他照顾我的成年人'),
    text('Relative you trust', '我信任的亲属')
  ];
  const messageModes = [
    {
      name: text('Speak as Lin', '扮演小林'),
      scene: text('Lin is ready to talk about the sleep and focus problems. Build an opening that helps an adult understand what’s changed.', '小林想说说睡眠和注意力的问题。选几句话，让成年人听明白最近发生了什么。'),
      options: [
        adultOptions,
        [
          text('For about two weeks, I’ve been lying awake worrying, and I’m having trouble paying attention during the day.', '这两周我经常因为担心而睡不着，白天也很难集中注意力。'),
          text('Things have been kind of hard lately.', '我最近过得有点难。')
        ],
        [
          text('Could we talk privately today and figure out who can help?', '今天能单独聊一会儿吗？我想和您一起想想还能找谁帮忙。'),
          text('Could we talk sometime?', '有空能聊聊吗？')
        ]
      ],
      strong: text('The adult can hear what changed, how long it’s been going on, and what Lin wants to do today.', '这位成年人能听明白最近有什么变化、持续了多久，以及小林今天想做什么。')
    },
    {
      name: text('Speak as Lin’s friend', '扮演小林的朋友'),
      scene: text('Lin says worry is making it hard to sleep. You listen and say, “That sounds hard. Would it help if I went with you to talk to someone?” Lin says yes. Help Lin take that next step.', '小林说最近担心得睡不着。你听完后说：“听起来挺难熬的。要我陪你找人聊聊吗？”小林点头同意了。试着陪小林开口求助。'),
      options: [
        adultOptions,
        [
          text('Lin told me the worries are making it hard to sleep and pay attention. Lin asked me to come along.', '小林说最近总是担心，睡不好，也容易走神，想让我陪着来。'),
          text('I’ve been worried about Lin lately.', '我最近有点担心小林。')
        ],
        [
          text('Could you talk with Lin privately today? I can stay for the start if Lin wants.', '您今天能单独和小林聊聊吗？如果小林愿意，我可以陪着开个头。'),
          text('Could you maybe check in sometime?', '您什么时候有空，能问问小林的情况吗？')
        ]
      ],
      strong: text('You shared what Lin told you and offered to help start the conversation. The adult can take it from there.', '你说清楚了小林告诉你的情况，也提出可以陪着开头。接下来，就请这位成年人帮忙。')
    }
  ];
  const messageText = {
    recipient: text('To: ', '说给：'),
    initial: text('As you choose cards, your message will appear here.', '选好卡片后，拼出的话会出现在这里。'),
    complete: text('Choose a card in each group.', '每组都选一张卡片。'),
    specific: text('That can get a conversation started. A detail about sleep, focus, or how long it’s been going on can help the adult understand.', '这样也能开口。说说睡眠或注意力有什么变化，或者困扰持续了多久，对方会更容易明白。'),
    request: text('Try asking for a specific next step, such as making time to talk privately today.', '试着提出一个具体请求，比如请对方今天抽空单独聊一会儿。')
  };
  const recipientLine = (adult, lang) => messageText.recipient[lang] + adult[lang];
  const messageLine = (detail, request, lang) => [detail?.[lang], request?.[lang]].filter(Boolean).join(lang === 'zh' ? '' : ' ');
  const rehearsalLines = ({ lines }, lang) => [
    lines[0] ? recipientLine(lines[0], lang) : '',
    messageLine(lines[1], lines[2], lang) || messageText.initial[lang]
  ];
  let messageMode = 0;
  const drafts = messageModes.map(() => []);
  const modeChips = makeChips($('#message-modes'), messageModes, index => {
    messageMode = index;
    renderMessage(true);
  });
  let messageControls;
  function buildParts(mode) {
    const groups = mode.options.map((options, part) => {
      const fieldset = document.createElement('fieldset');
      const legend = document.createElement('legend');
      const cards = document.createElement('div');
      fieldset.className = 'stress-part';
      cards.className = 'stress-choices';
      fieldset.append(legend, cards);
      const chips = makeChips(cards, options.map(name => ({ name })), option => {
        drafts[messageMode][part] = option;
        renderMessage();
      });
      chips.forEach(({ button }) => { button.className = 'stress-choice'; });
      return { fieldset, legend, chips };
    });
    $('#message-parts').replaceChildren(...groups.map(group => group.fieldset));
    return groups;
  }

  function messageDraft() {
    const mode = messageModes[messageMode];
    const draft = drafts[messageMode];
    const lines = mode.options.map((options, part) => options[draft[part]]);
    let tip = messageText.complete;
    if (lines.every(Boolean)) {
      if (draft[1] === 1) tip = messageText.specific;
      else if (draft[2] === 1) tip = messageText.request;
      else tip = mode.strong;
    }
    return { mode, draft, lines, tip };
  }

  function renderMessage(rebuild = false) {
    const { mode, draft, lines, tip } = messageDraft();
    labelChips(modeChips, messageMode);
    if (rebuild || !messageControls) messageControls = buildParts(mode);
    $('#message-scene').textContent = L(mode.scene);
    messageControls.forEach(({ legend, chips }, part) => {
      legend.textContent = L(messageLabels[part]);
      labelChips(chips, draft[part]);
    });
    const [recipient, message] = rehearsalLines({ lines }, Lab.lang);
    $('#message-recipient').hidden = !recipient;
    $('#message-recipient').textContent = recipient;
    $('#message-preview').textContent = message;
    $('#message-tip').textContent = L(tip);
  }
  $('#read-message').addEventListener('click', () => {
    const draft = messageDraft();
    const { mode, tip } = draft;
    const choices = messageLabels.flatMap((label, part) => [label, ...mode.options[part]]);
    readLines([...messageModes.map(item => L(item.name)), ...[mode.scene, ...choices].map(L), plain($('.stress-preview h3')),
      ...rehearsalLines(draft, Lab.lang), L(tip)]);
  });

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    question(
      text('Maya’s palms sweat before a short talk. They dry out and she feels calmer once it’s over. What is the best clue that this may be short-term stress?', '小雨发言前手心出汗，讲完后出汗少了，心里也平静下来。哪个线索最能说明这可能是短期压力？'),
      [
        text('The feeling eased once the challenge passed.', '挑战结束后，紧张感减轻了。'),
        text('It happened in the morning.', '这件事发生在早上。'),
        text('She was standing up.', '她当时站着。'),
        text('Her friends felt relaxed.', '她的朋友当时很放松。')
      ],
      text('Look at when the sign started and what happened after the event. Just one sign, such as sweaty palms, has many possible causes.', '要看信号是什么时候出现的，事情结束后又有什么变化。单凭手心出汗，很难判断原因。')
    ),
    question(
      text('Eli has been sleeping poorly for several nights and can barely focus during the day. What is a good next step?', '小杰好几个晚上都没睡好，白天很难集中注意力。下一步怎么做合适？'),
      [
        text('Tell a trusted adult what has changed and ask for help.', '把最近的变化告诉一位信任的成年人，请对方帮忙。'),
        text('Wait for the next school break.', '等到下次学校放假再说。'),
        text('Keep it to himself and spend more time studying.', '先不告诉任何人，再多花点时间学习。'),
        text('Ask friends to decide what condition he has.', '请朋友判断自己得了什么病。')
      ],
      text('When a problem is getting in the way of daily life, you can get support early. An adult can help you connect with a professional if you need one.', '困扰已经影响日常生活，就可以早点求助。有需要时，成年人可以帮你联系专业人员。')
    ),
    question(
      text('Nora keeps putting off a project because it feels too big. Which plan gives her a clear first move?', '小宁觉得一项任务太难，一直没动手。哪个计划能让她知道先做什么？'),
      [
        text('After dinner, write down one question the project needs to answer.', '晚饭后，先写下这个任务要解决的一个问题。'),
        text('Work until the whole project is done, even past bedtime.', '一直做到全部完成，哪怕过了睡觉时间。'),
        text('Leave the project for tomorrow without deciding where to start.', '先拖到明天再说，也不想从哪儿开始。'),
        text('Make a plan to “have less stress.”', '只告诉自己“要少一点压力”。')
      ],
      text('Writing down one question after dinner gives Nora an easy way to start. Then she can decide what information she needs.', '小宁可以在晚饭后先写下一个问题，这样更容易动手。接着再想需要找哪些信息。')
    ),
    question(
      text('Which message gives a trusted adult enough detail to take a next step?', '哪一句话能让信任的成年人听明白情况，也知道下一步可以怎么帮忙？'),
      [
        text('I’ve been awake worrying most nights this week. Can we talk privately today?', '这周我有好几个晚上因为担心而睡不着。今天能单独聊聊吗？'),
        text('It’s been a strange week.', '这周有点奇怪。'),
        text('Maybe I’ll tell you later.', '我可能晚点再跟您说。'),
        text('Do you think everyone gets stressed?', '您觉得每个人都会有压力吗？')
      ],
      text('A specific change, a time frame, and a request give the adult something to respond to. Writing the first sentence down is an option, too.', '说清楚有什么变化、持续了多久，再提出一个请求，对方就更容易帮忙。也可以先把第一句话写下来。')
    ),
    question(
      text('A friend says worry is keeping them up and asks you to help them talk to someone. What could you say?', '朋友说自己担心得睡不着，请你帮忙找人谈谈。你可以怎么说？'),
      [
        text('That sounds hard. Want me to come with you to talk to an adult you trust?', '听起来挺难熬的。要我陪你去找一位你信任的成年人聊聊吗？'),
        text('Skip mentioning the sleep problem. It’s probably nothing.', '睡不好的事就别提了，应该没什么。'),
        text('Let’s wait until I can solve it for you myself.', '先等等，我自己想办法帮你解决。'),
        text('I’ll tell everyone in the group chat so they know.', '我在群里跟大家说，让他们都知道。')
      ],
      text('Listening and offering to go along can make asking for help easier. Share the details privately with the adult your friend trusts.', '先认真听，再提出陪朋友一起去，可以让求助容易一些。和朋友信任的成年人单独谈谈具体情况。')
    ),
    question(
      text('A friend says they might hurt themselves and begs you to keep it secret. What should you do?', '朋友说自己可能会伤害自己，还求你保密。你该怎么做？'),
      [
        text('Tell a trusted adult right away. If there is immediate danger, call local emergency services.', '马上告诉一位信任的成年人。如果眼下就有危险，立即拨打当地紧急求助电话。'),
        text('Promise to keep it secret so the friend will keep talking.', '答应保密，这样朋友才会继续说。'),
        text('Wait to see whether they say it again tomorrow.', '等明天看看朋友还会不会提起。'),
        text('Send a calming video and leave it at that.', '发一段放松视频，之后就不用管了。')
      ],
      text('Your friend’s safety comes first. Get an adult involved right away, even if your friend asks you to keep it private. If you’re together and it’s safe to stay, stay with your friend until help arrives.', '朋友的安全最重要。即使朋友请你保密，也要马上让成年人知道。如果你们在一起，而且你自己也安全，就陪着朋友等人来帮忙。')
    ),
    question(
      text('Jia asked a trusted adult for help, but they were too busy to listen. What can Jia do today?', '小佳开口向一位信任的成年人求助，可对方太忙，没顾上听。小佳今天还能怎么做？'),
      [
        text('Tell another trusted adult what’s happening and what help is needed.', '换一位信任的成年人，说说最近的情况和需要什么帮助。'),
        text('Wait for the same adult to bring it up.', '等原来那位成年人先提起这件事。'),
        text('Ask a friend to handle the problem alone.', '让朋友独自处理这个问题。'),
        text('Wait until the situation gets worse.', '等情况更严重了再说。')
      ],
      text('One adult being unavailable doesn’t end your options. Another adult can listen and help you find support.', '一位成年人没空，还有别的求助途径。可以找另一位信任的成年人，请对方听听你的情况、帮你找支持。')
    ),
    question(
      text('A post claims one trick will make all stress disappear. Where could you check for trustworthy advice?', '有条帖子说，一个妙招就能消除所有压力。想核实这条建议，可以去哪里查？'),
      [
        text('Guidance from a public health agency, such as the CDC or WHO.', '看看疾控机构或世界卫生组织等公共卫生机构发布的指导。'),
        text('The post with the most likes.', '看点赞最多的帖子。'),
        text('An ad selling a stress cure.', '看推销“彻底消除压力”产品的广告。'),
        text('The first comment that agrees with the post.', '看第一条表示赞同的评论。')
      ],
      text('Check who wrote the advice. Public health agencies explain healthy coping and when someone may need more support.', '先看建议是谁写的。公共卫生机构会介绍健康的应对方式，也会说明什么时候适合进一步求助。')
    )
  ];
  const quizHost = $('#stress-quiz');
  const finishQuiz = text('See your score', '查看得分');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const questionText = $('.qtext', quizHost);
  questionText.tabIndex = -1;
  questionText.setAttribute('role', 'heading');
  questionText.setAttribute('aria-level', '3');
  const feedback = $('.feedback', quizHost);
  feedback.id = 'quiz-feedback';
  feedback.setAttribute('role', 'status');
  const explanation = $('.explain', quizHost);
  explanation.id = 'quiz-explanation';
  const nextQuestion = $('.qnext', quizHost);
  nextQuestion.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
  function labelQuizProgress() {
    const counter = $('small', questionText);
    const total = quiz.length;
    if (counter?.textContent === Lab.fmt(Lab.UI.q, { n: total, t: total }) && feedback.textContent) {
      nextQuestion.textContent = L(finishQuiz);
    }
  }
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt, .qnext')) Lab.stopSpeech();
  }, true);
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      labelQuizProgress();
      nextQuestion.focus();
    }
    if (event.target.closest('.qnext')) questionText.focus();
  });
  $('#read-quiz').addEventListener('click', () => {
    const q = questionText.cloneNode(true);
    const counter = $('small', q);
    counter?.remove();
    const following = $$('.opt, .feedback, .explain, .qnext', quizHost)
      .filter(el => el.getClientRects().length)
      .map(plain);
    readLines([counter ? plain(counter) : '', plain(q), ...following]);
  });

  const rows = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  const staticRows = $$('body [data-zh], body [data-zh-html]').flatMap(el => {
    const translated = document.createElement('span');
    translated.innerHTML = el.dataset.zhHtml || '';
    return [[plain(el), 'en'], [cleanSpeech(el.dataset.zh ?? translated.textContent), 'zh']];
  });
  const standards = text('China’s Level 4 health curriculum · U.S. NHES grades 6–8',
    '体育与健康课程标准水平四 · 美国六至八年级健康教育标准');
  const voiceLabel = text('Read-aloud voice', '朗读声音');
  const topicTitle = text('Stress, Coping & Asking for Help', '心理健康：应对压力与主动求助');
  const lessonNav = text('Lesson navigation', '课程导航');
  let topicCrumb;
  Lab.ready(() => {
    const crumb = $('.lab-nav .crumb');
    if (!Lab.topic && crumb) {
      topicCrumb = document.createElement('span');
      topicCrumb.className = 't';
      crumb.append(topicCrumb);
    }
  });
  const quizRows = rows(quiz.flatMap(({ q, options, explain }) => [q, ...options, explain]));
  const quizUiRows = ['en', 'zh'].flatMap(lang => {
    const format = (item, values) => cleanSpeech(Object.entries(values)
      .reduce((result, [key, value]) => result.replace('{' + key + '}', value), item[lang]));
    return [
      ...quiz.map((_, i) => format(Lab.UI.q, { n: i + 1, t: quiz.length })),
      ...Array.from({ length: quiz.length + 1 }, (_, s) => format(Lab.UI.done, { s, t: quiz.length })),
      ...quiz.map(item => cleanSpeech(Lab.UI.wrong[lang] + item.options[item.answer][lang])),
      cleanSpeech(Lab.UI.right[lang]), cleanSpeech(Lab.UI.nextQ[lang]), cleanSpeech(Lab.UI.again[lang]), finishQuiz[lang]
    ].map(value => [value, lang]);
  });
  const messageRows = ['en', 'zh'].flatMap(lang => {
    const previewLines = messageModes.flatMap(({ options: [, details, requests] }) =>
      details.flatMap(detail => requests.map(request => messageLine(detail, request, lang))));
    return [...adultOptions.map(adult => recipientLine(adult, lang)), ...previewLines]
      .map(value => [value, lang]);
  });
  Lab.readAll(() => [
    ...Lab.blockTexts($('.stress-hero')),
    ...Lab.blockTexts($('main')),
    ...staticRows,
    ...rows($$('[data-nav]').map(section => text(section.dataset.nav, section.dataset.navZh))),
    ...rows([
      standards, voiceLabel, topicTitle, lessonNav, Lab.UI.home, Lab.UI.all, Lab.UI.prev, Lab.UI.next, Lab.UI.theme,
      ...Object.values(actionNames), ...Object.values(weekText).flat(),
      ...days.flatMap(day => [day.name, day.short, day.title, day.story, day.clue, day.takeaway, ...(day.carry || []),
        ...day.choices.flatMap(choice => [choice.description, choice.outcome])]),
      ...habits.flatMap(habit => [habit.name, habit.plan, habit.backup]),
      ...messageLabels, ...Object.values(messageText),
      ...messageModes.flatMap(mode => [mode.name, mode.scene, mode.strong, ...mode.options.flat()])
    ]),
    ...messageRows
  ]);
  if (Lab.collectAll) Lab.registerPool([...quizRows, ...quizUiRows]);
  else Lab.readAll(() => [...quizRows, ...quizUiRows]);

  Lab.onLang(() => {
    document.title = `${L(topicTitle)} · ${L(Lab.UI.home)}`;
    if (topicCrumb) topicCrumb.textContent = `/ ${L(topicTitle)}`;
    $('.lab-footer > p').textContent = L(standards);
    $('.lab-nav').setAttribute('aria-label', L(lessonNav));
    const voice = $('.lab-voice');
    voice.title = L(voiceLabel);
    voice.setAttribute('aria-label', L(voiceLabel));
    const theme = $('.lab-theme');
    theme.title = L(Lab.UI.theme);
    theme.setAttribute('aria-label', theme.title);
    $$('.lab-lang button').forEach(button => {
      button.lang = button.dataset.lang === 'zh' ? 'zh-CN' : 'en';
      button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
    });
    $$('[data-zh-aria-label]').forEach(el => {
      el.dataset.enAriaLabel ??= el.getAttribute('aria-label');
      el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.zhAriaLabel : el.dataset.enAriaLabel);
    });
    renderWeek();
    renderHabit();
    renderMessage();
    labelQuizProgress();
  });
})();
