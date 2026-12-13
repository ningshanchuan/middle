(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const mei = text('Mei', '小雨');
  const labels = {
    scenes: text('Chat scenes', '聊天情境'),
    choose: text('Choose Mei’s reply', '替小雨选一句回复'),
    revise: text('Try a different reply', '试着换一句回复'),
    replay: text('Replay the exchange', '回放这段对话'),
    trust: text('Trust', '信任'),
    participation: text('Participation', '参与'),
    next: text('Next scene', '下一个情境'),
    compare: text('Compare decisions', '比较三次决定'),
    reset: text('Start over', '从头再来'),
    read: text('Read this scene aloud', '朗读这一情境'),
    readComparison: text('Read the comparison aloud', '朗读比较结果'),
    compareNote: text(
      'These outcomes are possible reactions in this story. Compare what each reply could change.',
      '这些是故事中可能出现的反应。比较一下，每种回复可能带来什么变化。'
    ),
    reflect: text(
      'Which reply makes room for both a person’s needs and the group’s work? Use one change in trust or participation to explain your choice.',
      '哪句回复既考虑了个人需要，又照顾到集体的任务？选一个信任或参与方面的变化，说说你的理由。'
    ),
    first: text('First reply', '最初的回复'),
    current: text('Revised reply', '修改后的回复'),
    chosen: text('Chosen reply', '选定的回复'),
    locked: text('Choose a reply in the current scene to open the next one.', '在当前情境中选一句回复，就能打开下一个情境。'),
    view: text('Whose viewpoint?', '站在谁的角度看？'),
    voice: text('Read-aloud settings', '朗读设置'),
    standard: text('Mainland China civics textbook · Grade 7, first semester, Unit 2', '统编道德与法治七年级上册第二单元'),
    score: text('See result', '查看结果')
  };

  function reply(en, zh, meiView, otherView, trust, participation) {
    return { line: text(en, zh), views: [text(...meiView), text(...otherView)], trust: text(...trust), participation: text(...participation) };
  }

  const scenes = [
    {
      tab: text('At home', '家庭沟通'),
      title: text('A plan for Saturday morning', '周六上午怎么安排？'),
      other: text('Grandma', '奶奶'),
      context: text(
        'The exhibition is Saturday morning. Mei wants to help set up and has promised to run an errand with her family later.',
        '展示活动在周六上午。小雨想去帮忙布置，也答应了家里人，晚一点要一起出门办事。'
      ),
      message: text('Please be home by eleven. We need time to catch the bus together.', '十一点前要到家啊，我们得留点时间一起去坐公交。'),
      replies: [
        reply('You need me home by eleven so we can catch the bus. Can I ask for a nine-to-ten shift and check back with you?',
          '你的意思是，我得在十一点前到家，才赶得上公交。那我问问能不能排九点到十点，再回来跟你确认，好吗？',
          ['I can ask the team about an early shift and leave enough time to get home.', '我可以先问问小组，能不能排早一点，也给回家留够时间。'],
          ['That’s what I meant. Tell me what the team says, and we’ll check the travel time together.', '对，就是这个意思。你问完了告诉我，咱们一起算算路上要多久。'],
          ['Grandma hears Mei check that she understood the concern.', '小雨复述了奶奶的顾虑，并请奶奶确认。'],
          ['An early shift could work if the schedule and travel time fit.', '如果排班和路程都合适，小雨可以参加较早的时段。']),
        reply('I’ll be back sometime before lunch. Let’s leave it at that.',
          '午饭前我会回来的，就这么定吧。',
          ['I still haven’t worked out when I’ll leave the display.', '我还没想好要几点离开展台。'],
          ['Before lunch might be too late. Can we agree on a time?', '午饭前可能就来不及了。咱们能定个具体时间吗？'],
          ['Grandma still needs an answer about eleven.', '奶奶还不知道小雨能不能在十一点前回来。'],
          ['Mei can’t give the team a reliable time yet.', '小雨还给不出一个确定能参加的时段。']),
        reply('Fine. I’ll tell the group I can’t help at all.',
          '那好吧，我就跟大家说我一点忙也帮不上。',
          ['I gave up my whole shift even though Grandma only asked me to be home by eleven.', '奶奶只是让我十一点前回来，我却把整个值班时段都推掉了。'],
          ['I thought an early shift might still work. We can talk about it.', '我觉得早点去也许行，咱们还可以商量。'],
          ['Mei’s disappointment comes through. Grandma’s request still needs clarification.', '奶奶听得出小雨很失落，但两人还需要把具体要求说清楚。'],
          ['Mei rules out contributing before checking for another option.', '小雨还没看看有没有别的办法，就放弃了参与。'])
      ]
    },
    {
      tab: text('With a friend', '朋友相处'),
      title: text('A private message', '一条不该转发的私信'),
      other: text('Lele', '乐乐'),
      context: text(
        'Later, Lele wants the team to drop Riley from the welcome shift. Riley once told Mei privately that talking to strangers can be nerve-racking.',
        '后来，乐乐想让小组把瑞瑞从接待名单上划掉。瑞瑞曾私下告诉小雨，自己跟陌生人说话会紧张。'
      ),
      message: text('Forward Riley’s message to the group so they see why Riley shouldn’t greet visitors. Come on, we’re friends.',
        '把瑞瑞那条私信发到群里吧，让大家看看为什么不该让瑞瑞接待。咱俩可是朋友啊。'),
      replies: [
        reply('If you think it’ll help, I’ll send it.',
          '你觉得有用的话，我就发。',
          ['I’m trying to keep Lele happy, but Riley gave that information to me in private.', '我想顺着乐乐，可那是瑞瑞私下告诉我的。'],
          ['I pushed Mei to agree. I still haven’t heard which role Riley wants.', '我催着小雨答应，却还没听过瑞瑞自己想做什么。'],
          ['Riley’s private information would be shared without permission.', '瑞瑞的私信会在未经同意的情况下被公开。'],
          ['The team might exclude Riley without hearing what Riley can do.', '小组可能在不了解瑞瑞能做什么的情况下，把瑞瑞排除在外。']),
        reply('I won’t share their private message. We can ask Riley privately which role they’d like to try.',
          '我不会转发瑞瑞的私信。我们可以私下问问瑞瑞想试试哪个岗位。',
          ['I can set a boundary and stay open to talking with Lele.', '我可以守住边界，也可以继续听乐乐说。'],
          ['Mei heard my concern. I can ask Riley what kind of shift would feel manageable.', '小雨听到了我的担心。我可以问问瑞瑞觉得怎样值班比较合适。'],
          ['Mei protects Riley’s privacy and responds calmly to Lele.', '小雨既保护了瑞瑞的隐私，也平静地回应了乐乐。'],
          ['Riley can describe what they want to try and ask for support.', '瑞瑞可以说说自己想试什么，也可以提出需要哪些帮助。']),
        reply('No. You never think about anyone else.',
          '不行。你从来都不替别人着想。',
          ['I kept the message private, but I insulted Lele.', '我没有泄露私信，可我说了伤害乐乐的话。'],
          ['Now I’m upset about the insult. I still don’t know what to say to Riley.', '那句话让我很不舒服。我还是不知道该怎么跟瑞瑞说。'],
          ['Riley’s privacy is protected, but the insult may strain the friendship.', '瑞瑞的隐私保住了，但责怪的话可能伤害小雨和乐乐的友谊。'],
          ['The team still needs a way to hear Riley’s preferences.', '小组还需要找个办法听听瑞瑞自己的想法。'])
      ]
    },
    {
      tab: text('On the team', '集体分工'),
      title: text('Who does what?', '怎么排班才合适？'),
      other: text('Riley', '瑞瑞'),
      context: text(
        'The team needs a greeter for each shift, a poster guide and someone to check supplies. A teacher can help confirm the schedule.',
        '小组每个时段都需要有人接待，还需要有人讲解海报、有人清点材料。负责活动的老师可以帮忙确认时间安排。'
      ),
      availability: [
        text('Mei can offer an early shift if she confirms the travel time with Grandma.', '小雨和奶奶确认路上要多久后，就可以提出参加较早的时段。'),
        text('Mei still needs to work out when to leave before she can commit to a shift.', '小雨还得算清自己几点要离开，才能答应参加某个时段。'),
        text('The team is planning a roster without Mei for now. She can still ask about an early slot.', '小组暂时没有给小雨排班。她还可以问问有没有较早的时段。')
      ],
      message: text('I’d like to try greeting with a partner. I can also check supplies before the event.', '我想和搭档一起试试接待，也可以在活动开始前清点材料。'),
      replies: [
        reply('Let’s give the greeting shifts to people who’ve done it before. Riley can check supplies.',
          '让有经验的人负责接待吧，瑞瑞清点材料就行。',
          ['I filled a shift quickly. I didn’t consider how someone could learn with a partner.', '我很快就定下了接待的人，却没想过新手也能跟搭档一起练习。'],
          ['I can help with supplies, but I’d still like a chance to greet visitors.', '我愿意清点材料，但也想有机会试试接待。'],
          ['Riley’s first preference goes unanswered.', '小组没有回应瑞瑞最想尝试的岗位。'],
          ['The work gets assigned, but fewer people get a chance to learn new roles.', '任务分下去了，但尝试新岗位的机会少了。']),
        reply('To keep it fair, let’s give everyone a solo greeting shift of the same length.',
          '为了公平，每个人都单独负责接待，值班时间一样长。',
          ['One rule for everyone sounds simple, but people have different schedules and needs.', '同一条规则听着简单，可大家的时间和需要不一样。'],
          ['I offered to help. A partner would make it easier for me to try greeting.', '我愿意帮忙。如果有搭档，我会更愿意试试接待。'],
          ['Team members may feel that their needs were overlooked.', '组员可能觉得自己的实际情况没有被考虑。'],
          ['Some people might miss out even though they could help at a different time or with a partner.', '有人本来能换个时段或和搭档一起帮忙，却可能因此无法参加。']),
        reply('Let’s list everyone’s available times and first choices. We can pair up for greeting and ask the teacher which shifts need coverage.',
          '先把大家有空的时间和想做的事列出来吧。接待可以两人搭档，再请老师确认哪些时段一定要有人。',
          ['I can tell the group when I’m free and help make sure every shift is covered.', '我可以说清自己什么时候有空，再和大家一起确认每个时段都有人。'],
          ['I can try greeting with someone, and we can still find a person to check supplies.', '我能和搭档试试接待，清点材料也可以请有空的人负责。'],
          ['People can see how the plan takes their needs and the group’s needs into account.', '大家能看出，这个安排既考虑了个人情况，也照顾到了集体的需要。'],
          ['Paired roles, different shifts and prep give more people workable ways to help.', '有了搭档、不同值班时段和准备工作，更多人能找到适合自己的参与方式。'])
      ]
    }
  ];

  const question = (prompt, answer, explanation, options) => ({
    q: text(...prompt), answer, explain: text(...explanation), options: options.map(pair => text(...pair))
  });
  const quiz = [
    question(['Grandma says, “Please be home by eleven so we can catch the bus.” Which reply checks what she means?',
      '奶奶说：“十一点前要回来，我们还得去坐公交。”哪句回复在确认自己有没有听对？'], 0,
    ['This reply puts the timing and the reason in Mei’s own words and gives Grandma a chance to correct her.',
      '这句回复用小雨自己的话复述了时间和原因，也给奶奶机会纠正她的理解。'], [
      ['“So I need to get home by eleven to catch the bus with you. Did I get that right?”', '“你的意思是，我得十一点前到家，才能跟你一起赶公交，对吗？”'],
      ['“Okay. I’ll be back before lunch.”', '“好啊，我午饭前回来。”'],
      ['“Can we just cancel the errand?”', '“我们能不能干脆不去了？”']
    ]),
    question(['A friend asks for a classmate’s private message to be forwarded to the group. What is the best reply?',
      '朋友想让你把同学的私信转发到群里。怎样回复最合适？'], 1,
    ['A clear refusal protects privacy. Asking privately gives the classmate a chance to speak for themself.',
      '明确拒绝可以保护隐私。私下询问能让同学有机会说出自己的想法。'], [
      ['“I’ll send it if the group promises to keep it quiet.”', '“只要群里的人保证不外传，我就发。”'],
      ['“I won’t forward it. We can ask what they want to share.”', '“我不会转发。我们可以问问对方愿意分享什么。”'],
      ['“I’ll only send it to two friends.”', '“我只发给两个朋友。”']
    ]),
    question(['Mei gave the wrong event time. Grandma rearranged her morning based on it. Which reply helps repair the misunderstanding?',
      '小雨说错了活动时间，奶奶照这个时间重新安排了上午的事。哪句回复有助于化解误会？'], 2,
    ['Mei admits she gave the wrong time. She’ll check with the organizer and send the correct schedule so Grandma can plan her morning.',
      '小雨承认自己说错了时间。她会向负责人核对，再把正确的安排发给奶奶，好让奶奶重新安排上午的事。'], [
      ['“That was confusing. Let’s forget it.”', '“这事太乱了，算了吧。”'],
      ['“Sorry you got upset. Just use the old schedule.”', '“让你生气了，算我错吧。还是按原来的安排来。”'],
      ['“I’m sorry I gave you the wrong time. I’ll check it with the organizer and send you the right schedule.”', '“对不起，我把时间说错了。我去找负责人核对，再把正确的安排发给你。”']
    ]),
    question(['Team members are free at different times, and one person wants to try greeting with a partner. What should the team do first to divide the work fairly?',
      '组员有空的时间不同，还有人想和搭档一起试试接待。要公平分工，小组应该先做什么？'], 1,
    ['Ask when people are free and what they’d like to do, then check which jobs need filling. The team can use those answers to plan the shifts and find a partner for someone who wants to try greeting.',
      '问清大家什么时候有空、想做什么，再看哪些岗位需要人。这样小组就能排班，也能给想试试接待的人安排搭档。'], [
      ['Give the visible roles to the most experienced people.', '把需要出面的岗位都交给最有经验的人。'],
      ['Ask everyone what times and roles would work, then check which jobs need coverage.', '先问清每个人什么时间有空、适合哪些岗位，再确认哪些任务必须有人做。'],
      ['Vote on the first proposed schedule before checking who can attend.', '还没确认谁能参加，就对第一个排班方案投票。']
    ]),
    question(['The group has asked about availability but still doesn’t know which shifts the event requires. How can Mei ask for help?',
      '小组已经问过每个人有空的时间，却还不清楚活动有哪些时段必须有人值守。小雨可以怎样求助？'], 0,
    ['Mei tells the teacher that the team has listed when everyone is free. She asks the teacher which shifts need a greeter.',
      '小雨告诉老师，小组已经列出了大家有空的时间，现在需要老师帮忙确认哪些时段要安排接待人员。'], [
      ['“We’ve listed everyone’s free times. Could you tell us which shifts need a greeter?”', '“我们已经列出了大家有空的时间。请问哪些时段需要安排接待人员？”'],
      ['“Could you give all the roles to the people who asked first?”', '“能不能把所有岗位都给最先报名的人？”'],
      ['“This is confusing. You’ll have to work it all out.”', '“这太乱了，您来替我们把所有事都安排好吧。”']
    ]),
    question(['A student keeps threatening a teammate. What is a safer response?',
      '有人一再威胁一位组员。哪种应对方式更安全？'], 2,
    ['Move away if staying is unsafe and tell a trusted adult promptly. If the first adult doesn’t help, tell another.',
      '如果继续待在那里不安全，就先离开，尽快告诉可信任的成年人。第一次求助没有得到帮助，就再找一位可信任的成年人。'], [
      ['Ask the teammate to confront the person alone first.', '让组员先独自去找威胁自己的人对质。'],
      ['Post the threat publicly and ask people to get even.', '把威胁内容公开，叫大家去报复。'],
      ['Help the teammate move somewhere safer if you can, and tell a trusted adult promptly.', '在安全的情况下陪组员离开，尽快告诉可信任的成年人。']
    ]),
    question(['The team can either vote on a schedule now or first hear who can cover each shift. The team is still unsure who is free. What should it do?',
      '小组可以马上投票选排班方案，也可以先听听谁能在哪个时段值班。现在还不清楚组员什么时候有空，该怎么做？'], 1,
    ['Listening first helps the group develop workable proposals. A vote can then choose among plans people can actually carry out.',
      '先听大家的情况，有助于拟出能实行的方案。如果有多个可行方案，再投票选出合适的一个。'], [
      ['Vote first. The most popular schedule will automatically work.', '先投票。得票最多的方案自然就能实行。'],
      ['Check availability first, then use an agreed voting rule if several workable plans remain.', '先确认大家有空的时间。如果还有多个可行方案，再按大家商定的规则表决。'],
      ['Let the person with the loudest voice choose for everyone.', '让说话声音最大的人替大家决定。']
    ])
  ];

  const freshState = () => ({
    stage: 0, unlocked: 0, picks: scenes.map(() => null), first: scenes.map(() => null), views: scenes.map(() => 0)
  });
  let state = freshState();
  const comparison = scenes.length;

  // All markup is built from the authored strings above. Quote and ampersand
  // escaping keeps data usable as both text and accessible control names.
  const html = value => L(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const button = (action, name, options = '') =>
    `<button type="button" class="grow-button${action === 'advance' ? ' grow-primary' : ''}" data-action="${action}" ${options}>${html(name)}</button>`;
  const message = (name, line, mine = false) =>
    `<div class="grow-message${mine ? ' grow-mine' : ''}"><b>${html(name)}</b><p>${html(line)}</p></div>`;
  const metrics = pick => `<dl class="grow-metrics">
    <div><dt>${html(labels.trust)}</dt><dd>${html(pick.trust)}</dd></div>
    <div><dt>${html(labels.participation)}</dt><dd>${html(pick.participation)}</dd></div>
  </dl>`;

  function renderSteps() {
    $('#grow-steps').innerHTML = scenes.map((scene, index) => `
      <button class="grow-step" type="button" data-step="${index}"
        aria-label="${html(stepName(scene, index))}" ${index > state.unlocked ? 'disabled' : ''}
        ${index === state.stage ? 'aria-current="step"' : ''}>
        <b aria-hidden="true">${index + 1}</b><span>${html(scene.tab)}</span>
      </button>`).join('');
  }

  function stepName(scene, index) {
    return text(`${index + 1}. ${scene.tab.en}`, `${index + 1}．${scene.tab.zh}`);
  }

  function renderReplay(scene, pick, view) {
    return `<div class="grow-replay">
      <h4>${html(labels.replay)}</h4>
      <div class="grow-views" role="group" aria-label="${html(labels.view)}">
        ${[mei, scene.other].map((name, index) =>
          button('view', name, `data-view="${index}" aria-pressed="${index === view}"`)).join('')}
      </div>
      ${message(view ? scene.other : mei, pick.views[view], !view)}
      ${metrics(pick)}
    </div>`;
  }

  function renderScene() {
    const stage = state.stage;
    const scene = scenes[stage];
    const index = state.picks[stage];
    const pick = scene.replies[index];
    const view = state.views[stage];
    const availability = scene.availability?.[state.picks[0]];
    // The shared scroll observers stay attached to these columns as scenes change.
    $('#grow-scene-title').innerHTML = html(scene.title);
    $('.grow-chat').innerHTML = `<p class="grow-context">${html(scene.context)}</p>
      ${availability ? `<p class="grow-context">${html(availability)}</p>` : ''}
      ${message(scene.other, scene.message)}
      ${pick ? message(mei, pick.line, true) : ''}`;
    $('#grow-scene [data-lab-scroll-panel]').innerHTML = `<div class="grow-replies" role="group" aria-labelledby="grow-replies-title">
        <h4 id="grow-replies-title">${html(pick ? labels.revise : labels.choose)}</h4>
        ${scene.replies.map((item, i) => `<button class="grow-option" type="button" data-choice="${i}"
          aria-pressed="${i === index}">${html(item.line)}</button>`).join('')}
      </div>
      ${pick ? renderReplay(scene, pick, view) : ''}`;
    $('.grow-scene-tail').innerHTML = `<div class="grow-actions">
        ${pick ? button('advance', stage === comparison - 1 ? labels.compare : labels.next) : ''}
        ${button('read', labels.read)}
      </div>
      ${!pick && stage < comparison - 1 ? `<p class="grow-note grow-unlock">${html(labels.locked)}</p>` : ''}`;
  }

  function renderComparison() {
    const card = (pick, label) => `<div class="grow-summary-reply">
      <h5>${html(label)}</h5><p>${html(pick.line)}</p>${metrics(pick)}
    </div>`;
    return `<div class="grow-summary">
      <h3 id="grow-comparison-title" tabindex="-1">${html(labels.compare)}</h3>
      <p class="grow-note">${html(labels.compareNote)}</p>
      ${scenes.map((scene, index) => {
        const changed = state.first[index] !== state.picks[index];
        return `<div class="grow-summary-card">
          <h4>${html(scene.title)}</h4>
          <div class="grow-summary-replies">
            ${changed ? card(scene.replies[state.first[index]], labels.first) : ''}
            ${card(scene.replies[state.picks[index]], changed ? labels.current : labels.chosen)}
          </div>
        </div>`;
      }).join('')}
      <p class="grow-note">${html(labels.reflect)}</p>
    </div>
    <div class="grow-actions">${button('reset', labels.reset)}${button('read', labels.readComparison)}</div>`;
  }

  function render(focus) {
    renderSteps();
    const comparing = state.stage === comparison;
    $('#grow-scene-title').hidden = comparing;
    $('.grow-scene-grid').hidden = comparing;
    if (comparing) $('.grow-scene-tail').innerHTML = renderComparison();
    else renderScene();
    if (focus === '#grow-scene-title') {
      $('#grow-scene [data-lab-scroll-panel]').scrollTop = 0;
      $(comparing ? '#grow-comparison-title' : focus).focus();
    } else if (focus) {
      const control = $(focus);
      control?.focus({ preventScroll: true });
      if (control?.closest('[data-lab-scroll-active]')) control.scrollIntoView({ block: 'nearest' });
    }
  }

  function plain(node) {
    const clone = node.cloneNode(true);
    $$('rt, rp, .py, [aria-hidden="true"]', clone).forEach(annotation => annotation.remove());
    return clone.textContent.replace(/\s+/g, ' ').trim();
  }

  function visible(node) {
    return node.getClientRects().length && getComputedStyle(node).visibility === 'visible';
  }

  function readRows(root) {
    const selector = 'h1, h2, h3, h4, h5, p, figcaption, dt, dd, .grow-message > b, .grow-option, .qtext, .opts button, .feedback, .explain, .qnext';
    return $$(selector, root).filter(visible).flatMap(node => {
      const units = Lab.readUnits?.(node);
      const rows = units ? units.parts.map(part => [part, units.lang]) : [[plain(node), Lab.lang]];
      const counter = node.matches('.qtext') && $('small', node);
      if (counter && units) rows.unshift([plain(counter), Lab.lang]);
      return rows;
    }).filter(([part]) => part);
  }

  function speak(rows) {
    Lab.stopSpeech();
    let index = 0;
    const next = ok => {
      if (ok === false || index >= rows.length) return;
      const [clip, lang] = rows[index++];
      Lab.speak(clip, { lang, inner: true, onend: next });
    };
    next(true);
  }

  const bilingualRows = entries => entries.flatMap(entry => [[entry.en, 'en'], [entry.zh, 'zh']]);
  const interpolate = (entry, values) => Object.fromEntries(['en', 'zh'].map(lang => [
    lang, entry[lang].replace(/\{(\w+)\}/g, (_, name) => values[name])
  ]));
  // All scenes are deterministic. Register each branch and both voices, even
  // when a learner has only opened the first scene.
  const sceneRows = bilingualRows([mei, ...Object.values(labels), ...scenes.flatMap((scene, index) => [
    stepName(scene, index), scene.tab, scene.title, scene.other, scene.context, scene.message, ...(scene.availability || []),
    ...scene.replies.flatMap(item => [item.line, ...item.views, item.trust, item.participation])
  ])]);

  function setupQuiz() {
    const host = $('#grow-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const next = $('.qnext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    question.tabIndex = -1;
    question.setAttribute('role', 'heading');
    question.setAttribute('aria-level', '3');
    feedback.id = 'grow-quiz-feedback';
    explanation.id = 'grow-quiz-explanation';

    function markNext() {
      if (feedback.textContent) {
        next.setAttribute('aria-describedby', 'grow-quiz-feedback grow-quiz-explanation');
        const last = $('.qtext small', host)?.textContent === Lab.fmt(Lab.UI.q, { n: quiz.length, t: quiz.length });
        if (last) next.textContent = L(labels.score);
      } else {
        next.removeAttribute('aria-describedby');
      }
    }

    host.addEventListener('click', event => {
      const target = event.target.closest('button');
      if (!target) return;
      Lab.stopSpeech();
      markNext();
      if (target.matches('.opt')) next.focus();
      if (target === next) question.focus();
    });
    Lab.onLang(markNext);

    const { q, done, right, wrong, nextQ, again } = Lab.UI;
    const quizStatusRows = bilingualRows([
      right, nextQ, labels.score, again,
      ...quiz.map((item, i) => interpolate(q, { n: i + 1, t: quiz.length })),
      ...quiz.map(item => text(wrong.en + item.options[item.answer].en, wrong.zh + item.options[item.answer].zh)),
      ...Array.from({ length: quiz.length + 1 }, (_, score) => interpolate(done, { s: score, t: quiz.length }))
    ]);
    Lab.readAll(() => quizStatusRows);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(bilingualRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
  }

  function setupNavigation() {
    const home = $('.lab-nav .home');
    const subject = $('.lab-nav .crumb a');
    const voice = $('.lab-voice');
    const theme = $('.lab-theme');
    const next = $('.lab-footer a.next');
    if (next && Lab.subject?.topics.find(topic => topic.id === next.getAttribute('href').split('.')[0])?.soon) {
      const name = $('b', next);
      // The generated next lesson is a catalog placeholder. Route this slot
      // to the live subject index until the adjacent lesson is published.
      next.setAttribute('href', '../index.html#politics');
      name.dataset.en = Lab.subject.en;
      name.dataset.zh = Lab.subject.zh;
      const caption = $('small', next);
      caption.dataset.en = Lab.UI.all.en;
      caption.dataset.zh = Lab.UI.all.zh;
      Lab.translate($('.lab-footer'));
    }
    const photo = $('.grow-photo img');
    const photoAlt = text(photo.alt, photo.dataset.altZh);
    Lab.onLang(() => {
      $('#grow-steps').setAttribute('aria-label', L(labels.scenes));
      photo.alt = L(photoAlt);
      $('.lab-footer > p').textContent = L(labels.standard);
      home.setAttribute('aria-label', L(Lab.UI.home));
      if (subject) subject.setAttribute('aria-label', L(Lab.subject));
      [[voice, labels.voice], [theme, Lab.UI.theme]].forEach(([element, label]) => {
        element.setAttribute('aria-label', L(label));
        element.title = L(label);
      });
      $$('.lab-lang button').forEach(control => {
        control.lang = control.dataset.lang === 'zh' ? 'zh-CN' : 'en';
        control.setAttribute('aria-pressed', String(control.dataset.lang === Lab.lang));
      });
      render();
    });
    Lab.readAll(() => bilingualRows([photoAlt, Lab.UI.home, Lab.UI.theme, Lab.subject]));
  }

  Lab.ready(() => {
    const board = $('#grow-scene');
    const status = $('#grow-status');
    $('#grow-steps').addEventListener('click', event => {
      const step = event.target.closest('[data-step]');
      if (!step || step.disabled) return;
      const index = Number(step.dataset.step);
      Lab.stopSpeech();
      status.textContent = '';
      state.stage = index;
      render('#grow-scene-title');
    });
    board.addEventListener('click', event => {
      const target = event.target.closest('button');
      if (!target) return;
      const stage = state.stage;
      const { choice, action, view } = target.dataset;
      if (choice !== undefined) {
        Lab.stopSpeech();
        const index = Number(choice);
        state.picks[stage] = index;
        state.first[stage] ??= index;
        state.unlocked = Math.max(state.unlocked, Math.min(stage + 1, comparison - 1));
        render(`[data-choice="${index}"]`);
        status.textContent = L(scenes[stage].replies[index].views[state.views[stage]]);
      } else if (action === 'view') {
        Lab.stopSpeech();
        state.views[stage] = Number(view);
        render(`[data-view="${view}"]`);
        status.textContent = L(scenes[stage].replies[state.picks[stage]].views[Number(view)]);
      } else if (action === 'read') {
        speak(readRows(board));
      } else if (action === 'advance' || action === 'reset') {
        Lab.stopSpeech();
        status.textContent = '';
        if (action === 'reset') state = freshState();
        else state.stage++;
        render('#grow-scene-title');
      }
    });

    $$('[data-grow-read]').forEach(control => {
      control.addEventListener('click', () => speak(readRows($(control.dataset.growRead))));
    });
    setupQuiz();
    setupNavigation();
    Lab.onLang(() => { status.textContent = ''; });
    Lab.readAll(() => [
      ...sceneRows, ...Lab.blockTexts(), ...readRows(document),
      ...$$('main a, main button, main summary, .grow-hero :is(a, button), .lab-nav :is(a span, .links a, .crumb .t span, .lab-py, button[data-lang]), .lab-footer :is(b, small, p)')
        .filter(visible).map(node => [plain(node), node.lang ? node.lang.slice(0, 2) : Lab.lang])
    ]);
    const details = $('#grow-decisions');
    // Closed by default, so its paragraph is not in the normal DOM text scan.
    const detailText = $('p', details);
    Lab.readAll(() => bilingualRows([text(detailText.dataset.en || detailText.textContent, detailText.dataset.zh)]));
  });
})();
