(() => {
  'use strict';
  const { L } = Lab;
  const byId = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const people = {
    lin: pair('Lin', '小林'),
    alex: pair('Alex', '小安')
  };
  const opening = {
    lin: pair('I’d like to walk near the bus stop.', '我想在校车站附近走走。'),
    alex: pair('I’d rather walk along the covered path.', '我更想走有顶的那条步道。')
  };
  const moves = {
    ask: pair('Ask about the reason', '问问原因'),
    reflect: pair('Reflect back', '复述确认'),
    compare: pair('Compare two options', '比较两种方案'),
    confirm: pair('Agree and set a review', '商定下一步和回顾时间')
  };
  const copy = {
    opening: pair('Opening', '对话开始'),
    moveUp: pair('Move earlier', '向前移'),
    moveDown: pair('Move later', '向后移'),
    orderReset: pair('Starting order restored.', '已恢复原来的顺序。'),
    pause: pair('Stop playback', '停止播放'),
    replay: pair('Replay from start', '从头重播'),
    later: pair('Alex is 5 min late', '小安晚到 5 分钟'),
    fits: pair('The walk fits inside their shared time.', '两人的共同空闲时间够走这一趟。'),
    tight: pair('The walk would end after Lin needs to be at the bus stop.', '这段散步结束时，已经过了小林必须到站的时间。'),
    nowTrade: pair('The covered path is quiet. They can meet today and still reach the bus stop by 3:35.', '有顶步道很安静。两人今天就能见面，最晚 3:35 到站。'),
    shorterTrade: pair('Lin needs to be at the stop by 3:35. Try a shorter walk or switch to lunch.', '小林最晚 3:35 得到站。可以缩短散步时间，或改到午休。'),
    lunchTrade: pair('They wait until Thursday, when they have ten minutes in the quiet garden.', '要等到周四，但两人能在安静的花园里走 10 分钟。'),
    nowStep: pair('Walk the covered path together', '一起走有顶步道'),
    lunchStep: pair('Walk the garden loop together', '一起走一圈花园小径'),
    nowPlace: pair('Meet at the path entrance.', '在步道入口会合。'),
    lunchPlace: pair('Meet at the garden entrance.', '在花园入口会合。'),
    lunchTime: pair('Thursday, 12:20–12:30 p.m.', '周四中午 12:20–12:30'),
    voice: pair('Read-aloud settings', '朗读设置')
  };
  const turn = (speaker, en, zh, noteEn, noteZh) => ({ speaker, line: pair(en, zh), note: pair(noteEn, noteZh) });
  const script = {
    start: turn('lin', 'We’ve got a little time. A walk would be nice.', '还有一点时间，出去走走吧。',
      'They both want to move and catch up. They start with different routes.', '两人都想活动一下、聊聊天，一开始想到的路线却不同。'),
    askAlex: turn('lin', 'What do you like about the covered path?', '有顶步道哪里吸引你？',
      'Lin asks a question that leaves room for a reason.', '小林问了一个能让对方解释原因的问题。'),
    alexReason: turn('alex', 'It’s quiet there. I need to put away the art supplies before I can meet you.', '那边安静。我得先收好美术用品，才能跟你会合。',
      'Alex prefers the path because it’s quiet. Finishing cleanup limits when Alex can start.', '小安想走那条步道，因为那里安静。收拾完用品才能出发。'),
    askLin: turn('alex', 'What makes the bus stop a good spot for you?', '你为什么想在校车站附近走呢？',
      'Now Alex makes room for Lin’s reason.', '接着，小安也请小林说说自己的原因。'),
    linReason: turn('lin', 'I need to stay near the bus stop. I have to be there by 3:35.', '我想在校车站附近走。最晚 3:35 我就得到站。',
      'The bus deadline is a barrier, a limit the plan has to work around.', '校车时间是一项限制，安排时得把它考虑进去。'),
    reflectEarly: turn('lin', 'You prefer the covered path. Did I get that right?', '你更想走有顶步道，我理解得对吗？',
      'Lin can repeat Alex’s preference. Alex’s reason is still missing at this point.', '小林能复述小安的想法，这时还没听到背后的原因。'),
    replyEarly: turn('alex', 'Yes, that’s the path I had in mind.', '对，我想的就是那条路。',
      'The route is clear. There is still more to learn about what works for them.', '想走哪条路已经清楚了。两人还得弄清各自有哪些限制。'),
    reflect: turn('lin', 'You want somewhere quiet. You also need to finish cleanup first. Did I get that right?', '你想找个安静的地方。你还得先收拾完用品。我听对了吗？',
      'A paraphrase keeps the meaning. Lin leaves space for a correction.', '复述要保留原意。小林也给小安留出了纠正的机会。'),
    reply: turn('alex', 'Yes. And you need to be at the stop by 3:35.', '对。你最晚 3:35 得到校车站。',
      'Now each friend has checked what they heard from the other.', '现在，两个人都确认了自己听到的意思。'),
    compareEarly: turn('lin', 'Let’s do a long walk after school. We could also go at lunch.', '我们放学后多走一会儿吧，也可以午休时走。',
      'There are two ideas, but the plan still depends on unspoken schedules and needs.', '已经有了两个点子，但两人还没说清各自的时间和需要。'),
    compareReply: turn('alex', 'Before we pick, let’s find out when we can both go.', '先看看咱俩什么时候都有空，再选吧。',
      'After an open question, they can compare actual options.', '先问清情况，再比较真正可行的安排。'),
    compare: turn('lin', 'We can walk the covered path today, or take the quiet garden loop at lunch tomorrow.', '今天可以走有顶步道，也可以明天午休走一圈安静的花园小径。',
      'The two options use what both friends shared. Each has a trade-off.', '两个方案都考虑了双方的情况，各有方便和不便的地方。'),
    compareCheck: turn('alex', 'Both could suit us. Let’s check how long we actually have today.', '两个地方都行。先看看咱们今天到底有多久吧。',
      'Try changing the walk length or Alex’s arrival in the plan below.', '到下方试着改一改散步时长，或小安到达的时间。'),
    compareUnreflected: turn('alex', 'Before we decide, let me check. You need to be at the stop by 3:35, right?', '定下来前，我确认一下。你最晚 3:35 得到车站，对吧？',
      'A quick check can still help here. Try moving Reflect earlier to see how that changes the exchange.', '现在确认也来得及。试试把“复述确认”往前移，看看对话怎么变。'),
    confirmEarly: turn('alex', 'I’m not ready to choose yet. Let’s hear both sides and compare the options first.', '我还没想好。先听听两个人的情况，再比较一下吧。',
      'The plan stays open. Try comparing options after the reasons come out.', '计划暂时还没定。试着先听完原因，再比较方案。'),
    confirmTight: turn('lin', 'That walk would get me to the stop too late. Can we shorten it or go at lunch tomorrow?', '走这么久我就来不及到站了。能少走一会儿，或者改到明天午休吗？',
      'Lin can say what needs to change before agreeing.', '小林可以先说清哪里需要改，再决定是否同意。'),
    confirmNow: turn('lin', 'Let’s take the covered path today and finish at the bus stop. We’ll check in Friday at lunch.', '今天走有顶步道，最后到校车站。周五午休再聊聊走得怎么样。',
      'Here is the next step. The check-in gives them a chance to change it later.', '下一步已经说清。约好回顾时间，之后还可以调整。'),
    confirmLunch: turn('alex', 'Let’s take the garden loop tomorrow at lunch. We can check in at lunch on Friday.', '明天午休就走花园小径吧。周五午休，我们再聊聊走得怎么样。',
      'They keep the shared goal and move the walk to a time that fits.', '两人还是想一起散步，只是换到了都方便的时间。'),
    agreeNow: turn('alex', 'That works for me. I’ll meet you at the path entrance. Friday lunch works, too.', '我可以。步道入口见。周五午休我也有空。',
      'Both have agreed. Make a new plan if the schedule changes.', '两人都同意了。如果时间有变，可以重新商量。'),
    agreeLunch: turn('lin', 'I’m in. Let’s meet at the garden entrance. Friday lunch works for me, too.', '好呀，花园入口见。周五午休我也有空。',
      'Both have agreed. At the review, they can say what worked for each of them.', '两人都同意了。回顾时，他们可以说说哪些地方适合自己。')
  };

  const quizQuestion = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    quizQuestion(pair('Jo prefers a quieter path because they want to talk. Which part is the preference?', '小周想找条安静的小路，因为想聊天。哪一部分是小周更想选的办法？'),
      [pair('Wanting to talk', '想聊天'), pair('Choosing a quieter path', '选一条安静的小路'), pair('A bus leaving soon', '校车快开了')], 1,
      pair('The preference is the path. Wanting to talk is the reason behind it.', '小周更想选安静的小路。想聊天是背后的原因。')),
    quizQuestion(pair('Sam keeps turning down Friday walks. Which question lets Sam explain why?', '小山几次婉拒了周五散步。怎么问能让小山说说原因？'),
      [pair('You can come, right?', '你能来，对吧？'), pair('You don’t like walking, do you?', '你不喜欢散步，对吧？'), pair('What are Fridays like for you?', '你周五通常是怎么安排的？')], 2,
      pair('This open question invites Sam to tell you about a barrier in their own words.', '这个开放式问题让小山有机会用自己的话说明遇到的困难。')),
    quizQuestion(pair('Mei says, “I’m free after 4:10, when I finish putting things away.” Which paraphrase keeps her meaning?', '小梅说：“我收拾完东西，4:10 以后有空。”哪句复述保留了原意？'),
      [pair('“You can meet after cleanup, from 4:10 on. Is that right?”', '“你收拾完东西，4:10 以后就能见面，对吗？”'), pair('“You can meet at 4:00.”', '“你 4:00 就能见面。”'), pair('“You think cleanup is boring.”', '“你觉得收拾东西很无聊。”')], 0,
      pair('A good paraphrase keeps the time and the reason, then lets Mei check it.', '准确的复述保留了时间和原因，还请小梅确认。')),
    quizQuestion(pair('One friend is free until 3:35. The other arrives at 3:30. How much time can they spend together?', '一位朋友 3:35 得走，另一位 3:30 到。两人有多少共同空闲时间？'),
      [pair('Ten minutes', '10 分钟'), pair('Fifteen minutes', '15 分钟'), pair('Five minutes', '5 分钟')], 2,
      pair('Their free time overlaps from 3:30 to 3:35.', '两人的空闲时间从 3:30 到 3:35 重合。')),
    quizQuestion(pair('Two friends can walk for five minutes today or ten tomorrow. Both routes are quiet. What is the trade-off?', '两位朋友今天能走 5 分钟，明天能走 10 分钟。两条路都安静。怎么取舍？'),
      [pair('They have to pick the same day every week.', '以后每周都得选同一天。'), pair('They can meet sooner or have a longer walk.', '今天能早点见面，明天能走得久一些。'), pair('They have to give up a quiet route.', '他们必须放弃安静的路线。')], 1,
      pair('Both choices fit. Today saves waiting time, and tomorrow gives them more time to talk.', '两个办法都可行。今天不用等到明天，明天则能多聊一会儿。')),
    quizQuestion(pair('Which plan gives both people a next step and a review time?', '哪个计划说清了两人的下一步，也定好了回顾时间？'),
      [pair('“We’ll meet at the garden gate at lunch Thursday. Let’s check in Friday at lunch.” Both agree.', '“周四午休在花园门口见。周五午休再聊聊效果。”两人都同意。'), pair('“Let’s do something next week.”', '“下周找点事一起做吧。”'), pair('“I picked the path. See you there.”', '“路线我选好了，到时候见。”')], 0,
      pair('They know where and when to meet. Both agreed and know when to review the plan.', '两人知道何时在哪里见面，都同意了，也知道什么时候回顾。')),
    quizQuestion(pair('A peer threatens to hurt you if you don’t agree. What should you do?', '有个同伴威胁说，如果你不答应就要伤害你。你该怎么办？'),
      [pair('Keep trying to find a compromise.', '继续想办法折中。'), pair('Get somewhere safe and tell a trusted adult.', '去安全的地方，再告诉可信赖的大人。'), pair('Agree and keep the threat a secret.', '先同意，再把威胁的事藏在心里。')], 1,
      pair('Get to safety and tell an adult who can help. You can leave the discussion.', '先到安全的地方，再找能帮助你的大人。你可以结束这场谈话。')),
    quizQuestion(pair('On Friday both friends say the walk was too short. What is a helpful next move?', '周五回顾时，两人都觉得散步时间太短。接下来可以怎么做？'),
      [pair('Blame whoever suggested the walk.', '责怪提议散步的人。'), pair('Keep it exactly the same.', '照原来的安排，一点也不改。'), pair('Look for a longer shared time and agree to try it.', '找一段双方都有空的更长时间，一起试试。')], 2,
      pair('Since both friends thought the walk was too short, they can find a time when both can walk longer.', '两人都觉得散步太短，下次就可以找个都能多走一会儿的时间。'))
  ];
  const feedbackText = (prefix, answer) => prefix.replace(/^\p{Extended_Pictographic}\s*/u, '') + answer;

  const speaker = byId('turn-screen');
  const list = byId('move-list');
  const clock = { linStart: 20, linEnd: 35, alexEnd: 40, usualStart: 25, lateStart: 30 };
  const defaultOrder = Object.keys(moves);
  let order = [...defaultOrder];
  let late = false;
  let duration = Number(byId('duration').value);
  let plan = 'now';
  let openingPerson = 'lin';
  let active = { move: 'start', sub: 0 };
  let confirmed = false;
  let receiptSpeaker = null;
  let replay = 0;
  let audioToken = null;
  let preview = true;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const confirmButton = byId('confirm-plan');
  const receipt = byId('plan-receipt');
  const arrivalButtons = document.querySelectorAll('[data-late]');
  const agreementButtons = document.querySelectorAll('[data-agreement]');

  const minutes = () => clock.linEnd - alexStart();
  const alexStart = () => late ? clock.lateStart : clock.usualStart;
  const fits = () => duration <= minutes();
  const timeSpan = (start, end) => Lab.lang === 'zh' ? `下午 3:${start}–3:${end}` : `3:${start}–3:${end} p.m.`;
  const timeValue = value => Lab.lang === 'zh' ? `${value} 分钟` : `${value} min`;
  const moved = (key, position) => pair(`${moves[key].en} is now step ${position}.`, `“${moves[key].zh}”已移到第 ${position} 步。`);
  const when = () => plan === 'now' ? timeSpan(alexStart(), alexStart() + duration) : L(copy.lunchTime);
  const agreement = () => plan === 'now' ? [script.confirmNow, script.agreeNow] : [script.confirmLunch, script.agreeLunch];
  const set = (id, text) => { byId(id).textContent = L(text); };
  const live = (id, text) => { byId(id).textContent = text; };

  function timeline() {
    let heard = false;
    let checked = false;
    let compared = false;
    const sequence = [{ move: 'start', sub: 0, ...script.start }];
    for (const move of order) {
      let turns;
      switch (move) {
        case 'ask':
          turns = [script.askAlex, script.alexReason, script.askLin, script.linReason];
          heard = true;
          break;
        case 'reflect':
          turns = heard ? [script.reflect, script.reply] : [script.reflectEarly, script.replyEarly];
          checked = heard;
          break;
        case 'compare':
          turns = heard
            ? [script.compare, checked ? script.compareCheck : script.compareUnreflected]
            : [script.compareEarly, script.compareReply];
          compared = heard;
          break;
        case 'confirm':
          if (!compared) turns = [script.confirmEarly];
          else if (plan === 'now' && !fits()) turns = [script.confirmTight];
          else turns = agreement();
          break;
      }
      sequence.push(...turns.map((content, sub) => ({ move, sub, ...content, workable: move === 'confirm' && turns.length === 2 })));
    }
    return sequence;
  }

  function getCurrent(sequence) {
    return sequence.findIndex(item => item.move === active.move && item.sub === active.sub);
  }

  function updateTurn() {
    const sequence = timeline();
    if (getCurrent(sequence) < 0) active.sub = 0;
    const index = getCurrent(sequence);
    const entry = sequence[index];
    speaker.dataset.speaker = entry.speaker;
    set('turn-phase', moves[entry.move] || copy.opening);
    set('turn-speaker', people[entry.speaker]);
    set('turn-quote', entry.line);
    set('turn-note', entry.note);
    byId('turn-time').hidden = !entry.workable;
    live('turn-time', entry.workable ? when() : '');
    byId('previous-turn').setAttribute('aria-disabled', String(index === 0));
    byId('next-turn').setAttribute('aria-disabled', String(index === sequence.length - 1));
    for (const jump of list.querySelectorAll('[data-jump]')) {
      if (jump.dataset.jump === entry.move) jump.setAttribute('aria-current', 'step');
      else jump.removeAttribute('aria-current');
    }
  }

  function stopAudio() {
    const activeAudio = audioToken;
    audioToken = null;
    if (activeAudio) Lab.stopSpeech();
    speaker.classList.remove('is-speaking');
  }

  function speak(text, showWave = false) {
    stopAudio();
    const token = audioToken = {};
    speaker.classList.toggle('is-speaking', showWave);
    const playback = Lab.speak(text, {
      lang: Lab.lang,
      onend() {
        if (audioToken !== token) return;
        audioToken = null;
        speaker.classList.remove('is-speaking');
      }
    });
    if (!playback) stopAudio();
  }

  function hearCurrent() {
    haltReplay();
    const sequence = timeline();
    speak(L(sequence[getCurrent(sequence)].line), true);
  }

  function beginTurn(entry) {
    stopAudio();
    active = { move: entry.move, sub: entry.sub };
    updateTurn();
  }

  function step(delta) {
    haltReplay();
    const sequence = timeline();
    const next = sequence[getCurrent(sequence) + delta];
    if (next) beginTurn(next);
  }

  function haltReplay() {
    preview = false;
    window.clearTimeout(replay);
    replay = 0;
    byId('turn-text').setAttribute('aria-live', 'polite');
    set('replay-turns', copy.replay);
  }

  function advanceReplay(previewOnly = false) {
    const sequence = timeline();
    const index = getCurrent(sequence);
    if (index === (previewOnly ? 2 : sequence.length - 1)) {
      haltReplay();
      return;
    }
    const delay = Math.max(4400, L(sequence[index].line).length * (Lab.lang === 'zh' ? 145 : 58));
    replay = window.setTimeout(() => {
      if (document.hidden) return haltReplay();
      beginTurn(sequence[index + 1]);
      advanceReplay(previewOnly);
    }, delay);
  }

  function startReplay(previewOnly = false) {
    byId('turn-text').setAttribute('aria-live', 'off');
    beginTurn({ move: 'start', sub: 0 });
    set('replay-turns', copy.pause);
    advanceReplay(previewOnly);
  }

  function updateOpening() {
    byId('opening-turn').dataset.speaker = openingPerson;
    set('opening-name', people[openingPerson]);
    set('opening-line', opening[openingPerson]);
    for (const button of document.querySelectorAll('[data-person]')) {
      button.setAttribute('aria-pressed', String(button.dataset.person === openingPerson));
    }
  }

  function updateSchedule() {
    byId('schedule-graphic').style.setProperty('--alex-start', `${(alexStart() - clock.linStart) / (clock.alexEnd - clock.linStart) * 100}%`);
    live('lin-hours', timeSpan(clock.linStart, clock.linEnd));
    live('alex-hours', timeSpan(alexStart(), clock.alexEnd));
    live('shared-minutes', timeValue(minutes()));
  }

  function speakSchedule() {
    const en = `Lin is free from 3:${clock.linStart} to 3:${clock.linEnd}. Alex is free from 3:${alexStart()} to 3:${clock.alexEnd}. They share ${minutes()} minutes.`;
    const zh = `小林下午三点${clock.linStart}分到三点${clock.linEnd}分有空。小安下午三点${alexStart()}分到三点${clock.alexEnd}分有空。两人共同空闲${minutes()}分钟。`;
    haltReplay();
    speak(Lab.lang === 'zh' ? zh : en);
  }

  function speakPlanTimes() {
    const en = `Today, they share ${minutes()} minutes. The proposed walk is ${duration} minutes, from 3:${alexStart()} to 3:${alexStart() + duration}. Tomorrow, they can walk from 12:20 to 12:30 at lunch.`;
    const zh = `今天两人共同空闲${minutes()}分钟。计划走${duration}分钟，下午三点${alexStart()}分到三点${alexStart() + duration}分。明天可以在中午十二点二十分到十二点半散步。`;
    haltReplay();
    speak(Lab.lang === 'zh' ? zh : en);
  }

  function updatePlan() {
    for (const button of document.querySelectorAll('[data-plan]')) {
      button.setAttribute('aria-pressed', String(button.dataset.plan === plan));
    }
    for (const button of arrivalButtons) {
      button.setAttribute('aria-pressed', String(late));
      button.textContent = L(copy.later);
    }
    const [shared, requested] = byId('window-track').children;
    shared.style.width = `${minutes() / 15 * 100}%`;
    requested.style.width = `${duration / 15 * 100}%`;
    live('duration-value', timeValue(duration));
    byId('duration').setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${duration} 分钟` : `${duration} minutes`);
    live('now-hours', timeSpan(alexStart(), alexStart() + duration));
    set('fit-status', fits() ? copy.fits : copy.tight);
    byId('window-model').classList.toggle('extends-window', !fits());
    set('plan-tradeoff', plan === 'lunch' ? copy.lunchTrade : fits() ? copy.nowTrade : copy.shorterTrade);
    confirmButton.setAttribute('aria-disabled', String(plan === 'now' && !fits()));
    renderReceipt();
    updateTurn();
  }

  function renderReceipt() {
    receipt.hidden = !confirmed;
    confirmButton.setAttribute('aria-expanded', String(confirmed));
    if (!confirmed) return;
    set('receipt-step', plan === 'now' ? copy.nowStep : copy.lunchStep);
    set('receipt-place', plan === 'now' ? copy.nowPlace : copy.lunchPlace);
    live('receipt-time', when());
    const line = agreement().find(item => item.speaker === receiptSpeaker);
    byId('receipt-quote').textContent = line ? L(line.line) : '';
  }

  function changePlan() {
    haltReplay();
    stopAudio();
    confirmed = false;
    receiptSpeaker = null;
    if (active.move === 'confirm') active.sub = 0;
    updateSchedule();
    updatePlan();
  }

  function moveRow(key) {
    const row = document.createElement('li');
    row.dataset.move = key;
    const jump = document.createElement('button');
    jump.type = 'button';
    jump.className = 'listen-button move-jump';
    jump.dataset.jump = key;
    row.append(jump);
    for (const delta of [-1, 1]) {
      const arrow = document.createElement('button');
      arrow.type = 'button';
      arrow.className = 'listen-button move-arrow';
      arrow.dataset.shift = delta;
      arrow.textContent = delta < 0 ? '↑' : '↓';
      row.append(arrow);
    }
    return row;
  }

  const rows = Object.fromEntries(defaultOrder.map(key => [key, moveRow(key)]));
  function updateMoves(focus = null) {
    order.forEach((key, i) => {
      const row = rows[key];
      const [jump, up, down] = row.children;
      jump.textContent = L(moves[key]);
      up.setAttribute('aria-label', `${L(copy.moveUp)} · ${L(moves[key])}`);
      down.setAttribute('aria-label', `${L(copy.moveDown)} · ${L(moves[key])}`);
      up.setAttribute('aria-disabled', String(i === 0));
      down.setAttribute('aria-disabled', String(i === order.length - 1));
      if (list.children[i] !== row) list.insertBefore(row, list.children[i] || null);
    });
    focus?.focus({ preventScroll: true });
    updateTurn();
  }

  list.addEventListener('click', event => {
    const shift = event.target.closest('[data-shift]');
    const jump = event.target.closest('[data-jump]');
    if (!shift && !jump) return;
    haltReplay();
    if (jump) {
      beginTurn({ move: jump.dataset.jump, sub: 0 });
      return;
    }
    const key = shift.closest('li').dataset.move;
    const from = order.indexOf(key);
    const to = from + Number(shift.dataset.shift);
    if (to < 0 || to >= order.length) return;
    stopAudio();
    [order[from], order[to]] = [order[to], order[from]];
    active = { move: key, sub: 0 };
    updateMoves(shift);
    set('move-status', moved(key, to + 1));
  });

  document.querySelectorAll('[data-person]').forEach(button => {
    button.addEventListener('click', () => {
      haltReplay();
      openingPerson = button.dataset.person;
      updateOpening();
      speak(L(opening[openingPerson]));
    });
  });
  byId('hear-hours').addEventListener('click', speakSchedule);
  byId('hear-plan-times').addEventListener('click', speakPlanTimes);
  byId('hear-turn').addEventListener('click', hearCurrent);
  byId('previous-turn').addEventListener('click', () => step(-1));
  byId('next-turn').addEventListener('click', () => step(1));
  byId('replay-turns').addEventListener('click', () => {
    if (replay) return haltReplay();
    preview = false;
    startReplay();
  });
  byId('reset-moves').addEventListener('click', () => {
    haltReplay();
    stopAudio();
    order = [...defaultOrder];
    active = { move: 'start', sub: 0 };
    updateMoves();
    set('move-status', copy.orderReset);
  });
  byId('duration').addEventListener('input', event => {
    duration = Number(event.target.value);
    changePlan();
  });
  arrivalButtons.forEach(button => {
    button.addEventListener('click', () => {
      late = !late;
      changePlan();
    });
  });
  document.querySelectorAll('[data-plan]').forEach(button => {
    button.addEventListener('click', () => {
      if (plan === button.dataset.plan) return;
      plan = button.dataset.plan;
      changePlan();
    });
  });
  confirmButton.addEventListener('click', () => {
    if (plan === 'now' && !fits()) return;
    haltReplay();
    stopAudio();
    confirmed = !confirmed;
    receiptSpeaker = null;
    renderReceipt();
    if (confirmed) receipt.focus();
  });
  agreementButtons.forEach(button => {
    button.addEventListener('click', () => {
      receiptSpeaker = button.dataset.agreement;
      renderReceipt();
      speak(L(agreement().find(item => item.speaker === receiptSpeaker).line));
    });
  });

  const courtyard = document.querySelector('.courtyard');
  const windowModel = byId('window-model');
  if (window.IntersectionObserver) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-entering');
        reveal.unobserve(entry.target);
      }
    }, { threshold: .2 });
    reveal.observe(courtyard);
    reveal.observe(windowModel);

    const theater = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && preview && !motion.matches && !speaker.contains(document.activeElement)) {
        startReplay(true);
      } else if (!entry.isIntersecting && replay) haltReplay();
    }, { threshold: .45 });
    theater.observe(speaker);
  }
  motion.addEventListener('change', () => { if (motion.matches && preview && replay) haltReplay(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && replay) haltReplay(); });

  const quizHost = byId('listening-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const feedback = quizHost.querySelector('.feedback');
  const explanation = quizHost.querySelector('.explain');
  if (feedback && explanation) {
    const status = document.createElement('div');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    feedback.before(status);
    status.append(feedback, explanation);
  }
  const quizPrompt = quizHost.querySelector('.qtext');
  const quizNext = quizHost.querySelector('.qnext');
  quizPrompt.tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')?.disabled) quizNext.focus({ preventScroll: true });
    if (event.target === quizNext) quizPrompt.focus();
  });

  const speechRows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const staticText = [...document.querySelectorAll('main [data-zh]')]
    .map(el => pair(el.dataset.en ?? el.textContent.trim(), el.dataset.zh));
  const combinedText = [...document.querySelectorAll('.media-credit, #lesson-sources li')].map(el => {
    const words = lang => [...el.childNodes].map(node =>
      node.nodeType === Node.ELEMENT_NODE ? (node.dataset[lang] ?? node.textContent) : node.textContent
    ).join('');
    return pair(words('en'), words('zh'));
  });
  const staticLabels = [...document.querySelectorAll('main [data-label-zh], main [data-alt-zh]')].map(el => {
    const attr = el.hasAttribute('data-alt-zh') ? 'alt' : 'aria-label';
    return { el, attr, text: pair(el.getAttribute(attr), el.dataset.altZh ?? el.dataset.labelZh) };
  });
  Lab.readAll(() => speechRows([
    ...staticText, ...combinedText, ...staticLabels.map(({ text }) => text), ...Object.values(people), ...Object.values(opening),
    ...Object.values(moves), ...Object.values(copy), ...Object.values(script).flatMap(({ line, note }) => [line, note]),
    ...defaultOrder.flatMap(move => defaultOrder.map((_, index) => moved(move, index + 1))),
    ...defaultOrder.flatMap(move => [copy.moveUp, copy.moveDown].map(label =>
      pair(`${label.en} · ${moves[move].en}`, `${label.zh} · ${moves[move].zh}`))),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, Lab.UI.theme, pair('Correct!', '答对了！'),
    pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏')
  ]));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(speechRows(quiz.flatMap(({ q, options, answer, explain }) => [
      q, ...options, explain,
      pair(feedbackText(Lab.UI.wrong.en, options[answer].en), feedbackText(Lab.UI.wrong.zh, options[answer].zh))
    ])));
  }

  let language = Lab.lang;
  Lab.onLang(() => {
    if (Lab.lang !== language) {
      language = Lab.lang;
      haltReplay();
      byId('move-status').textContent = '';
    }
    stopAudio();
    updateOpening();
    updateSchedule();
    updateMoves();
    updatePlan();
    for (const { el, attr, text } of staticLabels) el.setAttribute(attr, L(text));
    document.title = `${byId('courtyard-title').dataset[Lab.lang]} · ${L(Lab.UI.home)}`;
    const voice = document.querySelector('.lab-voice');
    voice?.setAttribute('aria-label', L(copy.voice));
    voice?.setAttribute('title', L(copy.voice));
    const theme = document.querySelector('.lab-theme');
    theme?.setAttribute('aria-label', L(Lab.UI.theme));
    theme?.setAttribute('title', L(Lab.UI.theme));
    const footerStandard = document.querySelector('.lab-footer > p');
    if (footerStandard) footerStandard.hidden = true;
  });
})();
