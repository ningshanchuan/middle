(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const bilingual = (en, zh) => ({ en, zh });
  const clips = [];
  const record = words => {
    for (const {en, zh} of words) clips.push([en, 'en'], [zh, 'zh']);
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function setText(element, value) {
    if (element.dataset.displayText === value) return;
    element.dataset.displayText = value;
    element.textContent = value;
  }
  const fill = (id, words) => setText(document.getElementById(id), L(words));

  // Stack the possible captions in one grid cell. Hidden captions reserve the
  // same space at any width, including when readers turn on Chinese pinyin.
  function textLayers(id, variants) {
    const host = document.getElementById(id);
    host.classList.add('layered-copy');
    const layers = variants.map(words => {
      const layer = document.createElement('span');
      layer.setAttribute('aria-hidden', 'true');
      host.append(layer);
      return {layer, words};
    });
    record(variants);
    let visible;
    let renderedLanguage;
    return active => {
      if (visible !== active) {
        layers[visible]?.layer.setAttribute('aria-hidden', 'true');
        layers[active].layer.removeAttribute('aria-hidden');
        visible = active;
      }
      if (renderedLanguage !== Lab.lang) {
        layers.forEach(({layer, words}) => setText(layer, L(words)));
        renderedLanguage = Lab.lang;
      }
    };
  }
  function choiceButtons(host, items, className, choose, label = item => item) {
    record(items.map(label));
    const buttons = items.map((_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = className;
      button.addEventListener('click', () => choose(index));
      host.append(button);
      return button;
    });
    return active => buttons.forEach((button, index) => {
      setText(button, L(label(items[index], index)));
      button.setAttribute('aria-pressed', String(index === active));
    });
  }
  function sliderReadout(slider, id, labels) {
    const show = textLayers(id, labels);
    return index => {
      show(index);
      slider.setAttribute('aria-valuetext', L(labels[index]));
    };
  }
  function numberedSteps(length) {
    return Array.from({length}, (_, i) => bilingual(`${i + 1} of ${length}`, `第${i + 1}步 / 共${length}步`));
  }

  const growth = [
    {
      name: bilingual('Rehearsal', '排练时'),
      caption: bilingual('The costume sleeves feel shorter. The pianist wants to try the opening alone.', '演出服的袖子变短了。这位同学想试试独奏开头。'),
      body: bilingual('A growth spurt made the costume sleeves feel short.', '个子长高了，演出服的袖子显得短了。'),
      mind: bilingual('“I want to try playing the opening alone.”', '“我想试试独奏开头那一段。”'),
      feel: bilingual('Curious and eager to try.', '好奇，跃跃欲试。')
    },
    {
      name: bilingual('Backstage', '候场时'),
      caption: bilingual('The light reaches the curtain. The pianist’s heart speeds up.', '灯光照到幕布上。这位同学的心跳加快了。'),
      body: bilingual('Heart beats faster while waiting to go on.', '等着上场时，心跳加快了。'),
      mind: bilingual('“It’s almost my turn. I can find my starting note.”', '“快到我了。我可以先找准第一个音。”'),
      feel: bilingual('Excited to play and nervous about the audience.', '期待上台，又有点怕台下的人看着。')
    },
    {
      name: bilingual('Onstage', '演出时'),
      caption: bilingual('The outlined note slips out of place. Watch the melody continue.', '空心的那个音弹错了。接着看，旋律还在继续。'),
      body: bilingual('Hands keep moving across the keys.', '双手继续在琴键上移动。'),
      mind: bilingual('“Keep going from the next note.”', '“从下一个音接着弹。”'),
      feel: bilingual('Startled for a moment, then focused.', '先是吃了一惊，接着又专注起来。')
    },
    {
      name: bilingual('After the show', '演出后'),
      caption: bilingual('The last note fades. The pianist smiles, still thinking about that one slip.', '最后一个音渐渐消失。这位同学笑了，还惦记着刚才那个错音。'),
      body: bilingual('Shoulders relax and breathing settles.', '肩膀放松下来，呼吸逐渐平稳。'),
      mind: bilingual('“I played a wrong note and still finished.”', '“我弹错了一个音，不过还是弹完了。”'),
      feel: bilingual('Relieved and proud, with a little disappointment.', '松了一口气，也为自己自豪，还有一点失落。')
    }
  ];
  const recital = $('#recital');
  const slider = $('#growth-slider');
  const showButton = $('#show-play');
  const showTitle = sliderReadout(slider, 'show-title', growth.map(step => step.name));
  const showCaption = textLayers('show-caption', growth.map(step => step.caption));
  const growthClues = ['body', 'mind', 'feel'].map(clue =>
    textLayers('growth-' + clue, growth.map(step => step[clue])));
  const showCommands = [bilingual('Play scene', '播放场景'), bilingual('Pause scene', '暂停播放'), bilingual('Replay scene', '重播场景')];
  const showCommand = textLayers('show-play', showCommands);
  let showTimer;
  let showPlaying = false;
  const showGrowthStops = choiceButtons($('#growth-stops'), growth, 'tbtn', seekGrowth, step => step.name);
  function renderGrowth() {
    const index = slider.valueAsNumber;
    recital.dataset.scene = index;
    recital.classList.toggle('is-playing', showPlaying);
    showTitle(index);
    showCaption(index);
    showGrowthStops(index);
    growthClues.forEach(show => show(index));
    showCommand(showPlaying ? 1 : index === Number(slider.max) ? 2 : 0);
  }
  function seekGrowth(index) {
    stopShow();
    slider.value = index;
    renderGrowth();
  }
  function stopShow() {
    clearTimeout(showTimer);
    showPlaying = false;
    renderGrowth();
  }
  function advanceShow() {
    const index = slider.valueAsNumber;
    if (index === Number(slider.max)) {
      stopShow();
      return;
    }
    showTimer = setTimeout(() => {
      slider.value = index + 1;
      if (slider.valueAsNumber === Number(slider.max)) showPlaying = false;
      renderGrowth();
      if (showPlaying) advanceShow();
    }, index === 2 ? 3600 : 3000);
  }
  function playShow() {
    showPlaying = true;
    renderGrowth();
    advanceShow();
  }
  slider.addEventListener('input', stopShow);
  showButton.addEventListener('click', () => {
    if (showPlaying) stopShow();
    else {
      if (slider.valueAsNumber === Number(slider.max)) slider.value = 0;
      playShow();
    }
  });

  const friend = [
    {
      stage: bilingual('First plan', '最初的分工'),
      sensor: bilingual('Boys only', '只安排男生'),
      present: bilingual('Girls only', '只安排女生'),
      result: bilingual('Assigning jobs by gender can leave someone without a chance to try the sensor.', '只按性别分工，想调传感器的同学可能没机会试。')
    },
    {
      stage: bilingual('First round', '第一轮'),
      sensor: bilingual('Lin shows Qi', '小林教小琪'),
      present: bilingual('Qi prepares the demo', '小琪准备展示'),
      result: bilingual('The team asks about interests. Qi wants to learn to adjust the sensor.', '小组先问大家想做什么。小琪想学调试传感器。')
    },
    {
      stage: bilingual('Trade jobs', '轮换时'),
      sensor: bilingual('Qi adjusts it', '小琪调传感器'),
      present: bilingual('Lin practises with Qi', '小林跟小琪练习'),
      result: bilingual('With a turn at each job, both teammates can learn and share a skill.', '两个人都有机会做不同的工作，也能互相教一项本领。')
    }
  ];
  const friendSlider = $('#friend-slider');
  const showFriendStage = sliderReadout(friendSlider, 'friend-position', friend.map(step => step.stage));
  const friendResults = [
    textLayers('friend-sensor', friend.map(step => step.sensor)),
    textLayers('friend-present', friend.map(step => step.present)),
    textLayers('friend-feedback', friend.map(step => step.result))
  ];
  function renderFriend() {
    const index = friendSlider.valueAsNumber;
    showFriendStage(index);
    friendResults.forEach(show => show(index));
  }
  friendSlider.addEventListener('input', renderFriend);

  const tones = [
    {
      name: bilingual('Tense', '紧绷'),
      shape: [.18,1,.3,.87,.21,.74,.24],
      result: bilingual('“We’re up next.” The strained voice can make a teammate feel more nervous.', '“下一个就是我们。”紧绷的声音可能让队友也紧张起来。')
    },
    {
      name: bilingual('Evening out', '趋于平稳'),
      shape: [.3,.62,.4,.58,.43,.5,.31],
      result: bilingual('“We’re up next.” One teammate relaxes a little. Another is still nervous.', '“下一个就是我们。”一名队友放松了一点，另一名还是紧张。')
    },
    {
      name: bilingual('Steady', '平稳'),
      shape: [.41,.5,.44,.52,.44,.5,.41],
      result: bilingual('“We’re up next.” The steady voice can help a teammate feel calmer.', '“下一个就是我们。”平稳的声音可能让队友心里安定一点。')
    }
  ];
  const toneSlider = $('#tone-slider');
  const showTone = sliderReadout(toneSlider, 'tone-position', tones.map(tone => tone.name));
  const showToneOutcome = textLayers('tone-feedback', tones.map(tone => tone.result));
  const toneBars = $$('.tone-cue i');
  function renderTone() {
    const index = toneSlider.valueAsNumber;
    showTone(index);
    showToneOutcome(index);
    tones[index].shape.forEach((amplitude, bar) => toneBars[bar].style.setProperty('--amplitude', amplitude));
  }
  toneSlider.addEventListener('input', renderTone);

  const perspectives = [
    [bilingual('Onstage', '台上'),
      bilingual('“I smiled because it was over. I’m still thinking about that wrong note.” The pianist feels relief and disappointment.', '“演完了，我松了口气，就笑了。可我还在想那个错音。”这位同学既轻松又有点失落。')],
    [bilingual('In the audience', '台下'),
      bilingual('“I’m glad my friend kept playing. The ending sounded lovely.” The friend feels joy and appreciation.', '“我很高兴朋友坚持弹了下去，结尾真好听。”朋友的笑里有高兴，也有欣赏。')]
  ];
  const perspectiveSlider = $('#perspective-slider');
  const showPerspective = sliderReadout(perspectiveSlider, 'perspective-position', perspectives.map(item => item[0]));
  const showPerspectiveResult = textLayers('perspective-feedback', perspectives.map(item => item[1]));
  function renderPerspective() {
    const index = perspectiveSlider.valueAsNumber;
    showPerspective(index);
    showPerspectiveResult(index);
  }
  perspectiveSlider.addEventListener('input', renderPerspective);

  const sort = {
    bins: [
      { id:'think', ...bilingual('Independent thinking', '独立思考') },
      { id:'defy', ...bilingual('Defiance for its own sake', '为了反对而反对') }
    ],
    items: [
      { ...bilingual('Compare two methods before choosing how to solve a problem.', '比较两种解法，再决定用哪一种。'), bin:'think' },
      { ...bilingual('Question a group rule and explain how a change would help.', '对小组规则提出疑问，并说明怎样改会更好。'), bin:'think' },
      { ...bilingual('Check the source and look for more evidence before sharing a rumor.', '先核实来源、寻找证据，再决定要不要转发一条传言。'), bin:'think' },
      { ...bilingual('Change a plan after hearing a teammate point out a flaw.', '同伴指出漏洞后，调整原先的计划。'), bin:'think' },
      { ...bilingual('Reject a good practice plan just because an adult suggested it.', '只因为建议来自成年人，就拒绝一个可行的练习计划。'), bin:'defy' },
      { ...bilingual('Break an agreement solely to show that nobody is in charge.', '只为表明没人能管自己，故意不遵守约定。'), bin:'defy' },
      { ...bilingual('Criticize every suggestion just to take the opposite side.', '只是为了唱反调，每个建议都挑刺。'), bin:'defy' },
      { ...bilingual('Leave equipment out solely because someone asked you to put it away.', '别人提醒收好器材，就偏要把器材留在外面。'), bin:'defy' }
    ]
  };
  const sortHost = $('#thinking-sort');
  const sortReasons = [
    bilingual('Comparing methods gives you a reason for choosing one.', '比较两种解法，可以为选择其中一种找到理由。'),
    bilingual('The person gives a reason for questioning the rule and suggests an improvement.', '这个人有理由质疑规则，也提出了改进办法。'),
    bilingual('Checking the source and evidence helps you decide whether the claim is credible.', '核实来源和证据，有助于判断传言是否可信。'),
    bilingual('Pointing out a flaw gives the person a reason to revise the plan.', '同伴指出了问题，为调整计划提供了理由。'),
    bilingual('The person rejects the plan because of who suggested it.', '这个人只因为提议者是成年人就否定了方案。'),
    bilingual('The person breaks the agreement to show that others cannot tell them what to do.', '这个人违反约定，只是为了表明自己不受别人约束。'),
    bilingual('The person looks for ways to oppose every suggestion.', '这个人对每个建议都挑刺，目的只是唱反调。'),
    bilingual('The request itself is the only reason the person leaves the equipment out.', '别人请这个人收好器材，这个人就偏要把器材留在外面。')
  ];
  const placements = new WeakMap();
  let sortMistakes = 0;
  let sortMessage = null;
  function prepareSort() {
    $$('.pool .chip, .bin', sortHost).forEach(item => {
      item.setAttribute('role', 'button');
      item.tabIndex = 0;
    });
    $('.result', sortHost).setAttribute('role', 'status');
    sortMistakes = 0;
    sortMessage = null;
    renderSort();
  }
  sortHost.addEventListener('keydown', event => {
    if (!event.target.matches('[role="button"]') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.target.click();
  });
  function renderSort() {
    const remaining = $$('.pool .chip', sortHost);
    const total = sort.items.length;
    const placed = total - remaining.length;
    fill('sort-progress', bilingual(`${placed} of ${total} sorted`, `已分对${placed}个，共${total}个`));
    remaining.forEach(chip => chip.setAttribute('aria-pressed', String(chip.classList.contains('sel'))));
    if (sortMessage) setText($('.result', sortHost), L(sortMessage));
  }
  function rememberSortPlacement(event) {
    const bin = event.target.closest('.bin');
    if (!bin) return;
    const index = event.type === 'drop' ? event.dataTransfer.getData('text/plain') : $('.pool .sel', sortHost)?.dataset.i;
    const chip = /^\d+$/.test(index ?? '') && $('.pool .chip[data-i="' + index + '"]', sortHost);
    if (chip) placements.set(event, {bin, chip, index});
    else if (event.type === 'drop') event.stopPropagation();
  }
  function finishSortPlacement(event) {
    if (event.target.closest('.sreset')) {
      prepareSort();
      $('.sreset', sortHost).focus({preventScroll:true});
      return;
    }
    const placement = placements.get(event);
    if (placement) {
      const {bin, chip, index} = placement;
      const moved = bin.contains(chip);
      if (!moved) sortMistakes++;
      const reason = sortReasons[index];
      const prefix = moved ? bilingual('That fits.', '分对了。') : bilingual('Read the reason again.', '再看看原因。');
      const nextChip = $('.pool .chip', sortHost);
      sortMessage = bilingual(`${prefix.en} ${reason.en}`, `${prefix.zh}${reason.zh}`);
      if (!nextChip) {
        sortMessage.en += ` All sorted. Retries: ${sortMistakes}.`;
        sortMessage.zh += `全部分对了。重试次数：${sortMistakes}。`;
      }
      delete $('.result', sortHost).dataset.displayText;
      if (moved) {
        chip.removeAttribute('role');
        chip.removeAttribute('tabindex');
        chip.removeAttribute('aria-pressed');
      }
      if (event.type === 'click' && event.detail === 0 && document.activeElement === bin) {
        const focusTarget = moved ? nextChip ?? $('.sreset', sortHost) : chip;
        focusTarget.focus({preventScroll:true});
      }
    }
    renderSort();
  }
  // Capture the selected chip, then wait for the shared bin handler through event bubbling.
  for (const type of ['click', 'drop']) {
    sortHost.addEventListener(type, rememberSortPlacement, true);
    sortHost.addEventListener(type, finishSortPlacement);
  }



  const thinkingSlider = $('#thinking-slider');
  const showThinkingStep = sliderReadout(thinkingSlider, 'thinking-position', numberedSteps(sort.items.length));
  const showThinkingType = textLayers('thinking-type', sort.bins);
  const showThinkingAction = textLayers('thinking-action', sort.items);
  const showThinkingReason = textLayers('thinking-reason', sortReasons);
  function renderThinking() {
    const index = thinkingSlider.valueAsNumber;
    showThinkingStep(index);
    showThinkingType(sort.bins.findIndex(bin => bin.id === sort.items[index].bin));
    showThinkingAction(index);
    showThinkingReason(index);
  }
  thinkingSlider.addEventListener('input', renderThinking);

  const wheel = [
    [bilingual('Joy', '喜'), bilingual('Delight · Contentment', '欣喜 · 满足'),
      bilingual('An unexpected visit from a friend might bring delight. An afternoon doing something you enjoy can leave you content.', '朋友突然来访，可能会让你惊喜。做了一下午自己喜欢的事，也可能让你感到满足。')],
    [bilingual('Anger', '怒'), bilingual('Annoyance · Frustration', '恼火 · 挫败感'),
      bilingual('Being interrupted again and again can be annoying. If you keep getting stuck, you might feel frustrated, which can include both anger and disappointment.', '屡次被打断，可能会觉得恼火。试了好几次还是卡住，可能会感到挫败，既生气又失望。')],
    [bilingual('Sadness', '哀'), bilingual('Disappointment · Loneliness', '失落 · 孤单'),
      bilingual('You might feel disappointed when a plan falls through, or lonely when you miss people you feel close to.', '期待的计划落空了，可能会感到失落。想念亲近的人时，也可能会觉得孤单。')],
    [bilingual('Fear', '惧'), bilingual('Worry · Nervousness', '担忧 · 紧张'),
      bilingual('Worry can be about what might happen later. Nervousness can show up as a shaky voice just before you perform.', '担忧常和还没发生的事有关。上台前因为紧张，声音可能有些发抖。')]
  ];
  let feeling = 0;
  const wheelButtons = wheel.map((_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(document.createElement('b'), document.createElement('small'));
    button.addEventListener('click', () => {
      feeling = index;
      renderWheel();
    });
    $('#emotion-wheel').append(button);
    return button;
  });
  const showWheelExamples = textLayers('wheel-feedback', wheel.map(item => item[2]));
  record(wheel.flatMap(item => item.slice(0, 2)));
  function renderWheel() {
    wheelButtons.forEach((button, index) => {
      const [title, words] = wheel[index];
      setText(button.firstElementChild, L(title));
      setText(button.lastElementChild, L(words));
      button.setAttribute('aria-pressed', String(feeling === index));
    });
    showWheelExamples(feeling);
  }



  const cases = [
    {
      name: bilingual('Group chat', '群聊'),
      worked: 1,
      story: bilingual('After rehearsal, someone posts “That ending was rough.” A student feels stung and is about to reply.', '排练结束，有人在群里发了一句“结尾有点乱”。一名同学看了心里不舒服，正要回复。'),
      choices: [
        [bilingual('Reply, “You always ruin rehearsal.”', '马上回一句：“每次都是你搞砸的。”'),
          bilingual('The reply makes the criticism personal. The group may start arguing and still have no plan for the ending.', '这句话把对排练的意见变成了对人的指责。大家可能吵起来，却还没想好怎么改结尾。')],
        [bilingual('Pause, then ask which part of the ending sounded off.', '先停一下，再问结尾哪一段出了问题。'),
          bilingual('A pause gives the student time to choose words. The question may turn a vague comment into something the group can practice.', '停一停能留出斟酌用词的时间。问清楚后，小组可能就知道该练哪一段了。')],
        [bilingual('Put the phone down and return to the message later.', '先放下手机，等会儿再看。'),
          bilingual('Taking space can help lower the pressure. If the comment still bothers the student, they can check what the sender meant later.', '暂时离开群聊可以缓一缓。如果后来心里还是不舒服，可以再问问对方是什么意思。')]
      ]
    },
    {
      name: bilingual('Wrong note', '弹错一个音'),
      worked: 1,
      story: bilingual('A performer plays one wrong note and thinks, “I ruined the whole piece.”', '一名同学弹错了一个音，心想：“整首曲子都被我弹砸了。”'),
      choices: [
        [bilingual('Think, “I should never perform again.”', '想：“我以后再也不上台了。”'),
          bilingual('The student might give up performing over one mistake and miss a chance to practice the tricky part.', '这名同学可能因为一次失误就放弃演出，也错过练好那一小段的机会。')],
        [bilingual('Try, “I played one wrong note and kept going. I can practice that bar.”', '换个想法：“我弹错了一个音，但接着弹完了。我可以再练练那一小节。”'),
          bilingual('The performer played one wrong note and still finished. Keeping both facts in mind makes it easier to choose one part to practice.', '这名同学弹错了一个音，也接着弹完了。看清这两点，就更容易找准要练的那一小节。')],
        [bilingual('Ask a partner what they heard at that point.', '问问同伴刚才听到了什么。'),
          bilingual('A second perspective may help the performer check the thought and work out whether the spot needs more practice.', '同伴的看法可以帮助判断当时的情况，再决定那一小节要不要多练几遍。')]
      ]
    },
    {
      name: bilingual('A hard week', '难熬的一周'),
      worked: 0,
      story: bilingual('A student has been worrying for several days and is finding it hard to sleep.', '一名同学担心了好几天，晚上也很难入睡。'),
      choices: [
        [bilingual('Tell a trusted adult what has been happening and ask them to listen.', '把这几天的情况告诉一位信任的成年人，请对方听自己说一说。'),
          bilingual('Sharing how long it has lasted and how it affects sleep helps the adult understand and offer support.', '说清楚这种情况持续了多久、怎样影响睡眠，能帮助对方了解情况，提供支持。')],
        [bilingual('Keep the worry secret because everyone has hard weeks.', '觉得每个人都有难熬的时候，就一直憋在心里。'),
          bilingual('The worry may keep affecting sleep, and the people who could help may never realize support is needed.', '担心可能继续影响睡眠，身边能帮忙的人也可能一直不知道。')],
        [bilingual('Write down what has been happening and bring the note when asking for help.', '把这几天的情况记下来，求助时带上这张纸条。'),
          bilingual('A written note can make it easier to begin when the words are hard to say out loud.', '如果一时不知道怎么开口，先写下来可以帮助自己把话说出来。')]
      ]
    }
  ];


  let activeCase = 0;
  const caseSlider = $('#case-slider');
  const showCaseTabs = choiceButtons($('#case-tabs'), cases, 'tbtn', index => {
    if (activeCase === index) return;
    activeCase = index;
    caseSlider.value = cases[index].worked;
    renderCase();
  }, item => item.name);
  const showCaseStep = sliderReadout(caseSlider, 'case-step', numberedSteps(cases[0].choices.length));
  const showCaseStory = textLayers('case-story', cases.map(item => item.story));
  const allChoices = cases.flatMap(item => item.choices);
  const showCaseAction = textLayers('case-action', allChoices.map(choice => choice[0]));
  const showCaseOutcome = textLayers('case-feedback', allChoices.map(choice => choice[1]));
  function renderCase() {
    const step = caseSlider.valueAsNumber;
    const overall = activeCase * cases[0].choices.length + step;
    showCaseTabs(activeCase);
    showCaseStep(step);
    showCaseStory(activeCase);
    showCaseAction(overall);
    showCaseOutcome(overall);
  }
  caseSlider.addEventListener('input', renderCase);

  const breathBox = $('#breath-box');
  function stopBreathDemo() {
    breathBox.classList.remove('breath-demo');
  }
  $('#breath-preview').addEventListener('animationend', stopBreathDemo);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        stopBreathDemo();
        return;
      }
      if (!motion.matches && !breathTouched && !breathBox.dataset.previewed) {
        breathBox.classList.add('breath-demo');
        breathBox.dataset.previewed = 'true';
      }
    }, {threshold:.55});
    observer.observe(breathBox);
  }
  motion.addEventListener('change', () => {
    stopShow();
    stopBreathDemo();
    renderBreathing();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopShow();
      stopBreathDemo();
    }
  });

  // This metronome uses silent visual cues. The instructions can be heard separately.
  const phases = [
    bilingual('Breathe in', '吸气'),
    bilingual('Pause after inhaling', '吸气后停一下'),
    bilingual('Breathe out', '呼气'),
    bilingual('Pause after exhaling', '呼气后停一下')
  ];
  const breathPlay = $('#breath-play');
  const breathDot = $('#breath-dot');
  const phaseMs = 4000;
  const sessionMs = phaseMs * phases.length * 2;
  const corners = [[0,0], [100,0], [100,100], [0,100], [0,0]];
  let breathTouched = false;
  let breathElapsed = 0;
  let breathStarted = null;
  let breathFrame;
  let breathWait = null;
  const phasesForDisplay = [
    bilingual('Join when you’re ready', '准备好了就一起试'),
    ...phases,
    bilingual('Waiting for the reading to finish', '朗读结束后开始'),
    bilingual('Return to your usual breathing', '恢复自然呼吸')
  ];
  const breathCommands = [
    bilingual('Start', '开始'),
    bilingual('Pause', '暂停'),
    bilingual('Resume', '继续'),
    bilingual('Start again', '再做一次'),
    bilingual('Cancel start', '取消开始')
  ];
  const showBreathPhase = textLayers('breath-phase', phasesForDisplay);
  const showBreathCommand = textLayers('breath-play', breathCommands);
  function renderBreathing() {
    const finished = breathElapsed >= sessionMs;
    const started = breathElapsed > 0 || breathStarted !== null;
    const step = finished ? 0 : Math.floor(breathElapsed / phaseMs) % phases.length;
    const phaseTime = finished ? 0 : breathElapsed % phaseMs;
    showBreathPhase(breathWait ? 5 : finished ? 6 : started ? step + 1 : 0);
    showBreathCommand(breathWait ? 4 : breathStarted !== null ? 1 : finished ? 3 : started ? 2 : 0);
    const remaining = Math.ceil((phaseMs - phaseTime) / 1000);
    fill('breath-count', started && !finished && !breathWait ? bilingual(remaining + ' s', remaining + ' 秒') : '');
    const fraction = motion.matches ? 0 : phaseTime / phaseMs;
    const [x1, y1] = corners[step];
    const [x2, y2] = corners[step + 1];
    const x = x1 + (x2 - x1) * fraction;
    const y = y1 + (y2 - y1) * fraction;
    breathDot.style.transform = `translate(${x}%, ${y}%)`;
  }
  const elapsedAt = now => Math.max(0, Math.min(sessionMs, now - breathStarted));
  function breathTick(now) {
    breathElapsed = elapsedAt(now);
    if (breathElapsed === sessionMs) breathStarted = null;
    renderBreathing();
    if (breathStarted !== null) breathFrame = requestAnimationFrame(breathTick);
  }
  function pauseBreathing() {
    cancelAnimationFrame(breathFrame);
    if (breathStarted !== null) breathElapsed = elapsedAt(performance.now());
    breathStarted = null;
    breathWait = null;
  }
  breathPlay.addEventListener('click', async () => {
    breathTouched = true;
    stopBreathDemo();
    if (breathStarted !== null || breathWait) {
      pauseBreathing();
      renderBreathing();
      return;
    }
    if (Lab.speaking()) {
      const waiting = breathWait = Symbol();
      renderBreathing();
      do {
        await Lab.whenSpoken();
        if (breathWait !== waiting) return;
        await new Promise(resolve => setTimeout(resolve, 2500));
      } while (breathWait === waiting && Lab.speaking());
      if (breathWait !== waiting) return;
      breathWait = null;
    }
    if (breathElapsed >= sessionMs) breathElapsed = 0;
    breathStarted = performance.now() - breathElapsed;
    renderBreathing();
    breathFrame = requestAnimationFrame(breathTick);
  });
  $('#breath-reset').addEventListener('click', () => {
    breathTouched = true;
    stopBreathDemo();
    pauseBreathing();
    breathElapsed = 0;
    renderBreathing();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (breathStarted !== null || breathWait)) {
      pauseBreathing();
      renderBreathing();
    }
  });



  const stress = [
    {
      name: bilingual('Waiting', '等候时'),
      signal: bilingual('Usual activity', '处于平常水平'),
      heart: bilingual('Usual pace', '心率较平稳'),
      breath: bilingual('Usual rhythm', '呼吸较平稳'),
      explain: bilingual('While the performer waits and feels at ease, heart rate and breathing may be close to their usual resting pace.', '如果等候时比较放松，心率和呼吸频率可能接近平时安静时的水平。')
    },
    {
      name: bilingual('Called onstage', '听到上场提示'),
      signal: bilingual('Sympathetic nerves activate', '交感神经兴奋'),
      heart: bilingual('Can speed up', '可能加快'),
      breath: bilingual('Can speed up', '可能加快'),
      explain: bilingual('The brain can activate sympathetic nerves, and the adrenal glands can quickly release adrenaline. In some situations a second pathway raises cortisol more slowly.', '大脑可以激活交感神经，肾上腺也会迅速释放肾上腺素。在某些情况下，另一条调节途径还会使皮质醇水平较慢地升高。')
    },
    {
      name: bilingual('Afterward', '演出结束后'),
      signal: bilingual('Stress response eases', '压力反应逐渐减弱'),
      heart: bilingual('Trends toward usual', '逐渐接近平常水平'),
      breath: bilingual('Settles over time', '逐渐平稳'),
      explain: bilingual('When the challenge passes, the body can gradually settle. Repeated stress can interfere with sleep and make it harder to concentrate.', '挑战过去后，身体可以慢慢恢复平静。如果反复处于压力中，睡眠可能受到影响，注意力也可能更难集中。')
    }
  ];


  let activeStress = 0;
  const showStressStops = choiceButtons($('#stress-stops'), stress, 'tbtn', index => {
    activeStress = index;
    renderStress();
  }, step => step.name);
  const stressReadouts = ['signal', 'heart', 'breath', 'explain'].map(key =>
    textLayers('stress-' + key, stress.map(step => step[key])));
  function renderStress() {
    showStressStops(activeStress);
    stressReadouts.forEach(show => show(activeStress));
  }
  $('#read-stress').addEventListener('click', () => Lab.speak(L(stress[activeStress].explain)));

  function textFromMarkup(markup) {
    const template = document.createElement('template');
    template.innerHTML = markup.replace(/<br\s*\/?\s*>/gi, ' ');
    return template.content.textContent.trim();
  }
  const staticCopy = $$('.youth-hero [data-zh], .youth-hero [data-zh-html], main [data-zh], main [data-zh-html]')
    .filter(element => !element.closest('[data-noread],[aria-hidden="true"]'));
  record(staticCopy.filter(element => element.id !== 'youth-poem').map(element =>
    element.dataset.zh !== undefined
      ? bilingual(element.textContent.trim(), element.dataset.zh)
      : bilingual(textFromMarkup(element.innerHTML), textFromMarkup(element.dataset.zhHtml))));

  const readers = $$('[data-read]').map(button => ({
    button,
    units: button.dataset.read.split(' ').map(id => {
      const element = document.getElementById(id);
      return bilingual(element.textContent, element.dataset.zh);
    })
  }));
  readers.forEach(({button, units}) => {
    button.addEventListener('click', () => {
      const lang = Lab.lang;
      function read(i) {
        Lab.speak(units[i][lang], {lang, onend: ok => {
          if (ok && i + 1 < units.length && Lab.lang === lang) read(i + 1);
        }});
      }
      if (button.dataset.read === 'breath-read') {
        stopBreathDemo();
        pauseBreathing();
        renderBreathing();
      }
      read(0);
    });
  });
  const poemText = $('#youth-poem');
  const poem = bilingual(
    textFromMarkup(poemText.innerHTML),
    textFromMarkup(poemText.dataset.zhHtml).replaceAll(' ', '')
  );
  $('#read-poem').addEventListener('click', () => Lab.speak(L(poem)));
  Lab.readAll(() => clips.concat([
    [poem.en, 'en'],
    [poem.zh, 'zh', {style:'verse', work:'丑奴儿·书博山道中壁'}]
  ]));

  const painting = $('#homer-image');
  const showPaintingFallback = () => {
    painting.hidden = true;
    $('#homer-fallback').hidden = false;
  };
  painting.addEventListener('error', showPaintingFallback);
  if (painting.complete && !painting.naturalWidth) showPaintingFallback();
  const paintingAlt = bilingual('Children run hand in hand across a field. The chain has broken near one end.', '孩子们手牵着手在草地上奔跑，队伍在一端断开了。');
  record([paintingAlt]);

  Lab.ready(() => {
    Lab.sort(sortHost, sort);
    prepareSort();
    if (!motion.matches && !document.hidden) playShow();
  });
  Lab.onLang(() => {
    renderGrowth();
    renderThinking();
    renderFriend();
    renderWheel();
    renderTone();
    renderCase();
    renderBreathing();
    renderStress();
    renderPerspective();
    renderSort();
    painting.alt = L(paintingAlt);
    if (document.documentElement.classList.contains('youth-loading')) {
      queueMicrotask(() => {
        window.LabPinyin?.refresh();
        document.documentElement.classList.remove('youth-loading');
      });
    }
  });

  const b = bilingual;
  const question = (q, correct, distractors, explain) => ({
    q, options: [correct, ...distractors], answer: 0, explain
  });
  const checks = {
    growth: [
      question(b('Two friends go through growth spurts at different times. What is a reasonable conclusion?', '两位朋友快速长高的时间不同。哪项判断合理？'),
        b('A growth spurt can happen at different times for different people.', '快速长高的时间因人而异。'),
        [b('Both must grow at the same speed from now on.', '从现在起，两人的发育速度一定相同。'), b('The later growth spurt tells us who is less mature emotionally.', '长得晚的人，情绪一定更不成熟。'), b('The earlier growth spurt makes the other one abnormal.', '一个人长得早，就说明另一个人不正常。')],
        b('The timing and pace of puberty vary. A growth spurt tells us about physical development, while thinking and feelings have many influences.', '青春期发育的时间和速度因人而异。快速长高反映的是身体发育，思维和情绪则受到多种因素影响。')),
      question(b('Which is an example of a change in thinking?', '哪一项属于思维方面的变化？'),
        b('Wanting to weigh the choices and make a decision independently.', '更想自己比较几种选择，再作决定。'),
        [b('Voice changing over time.', '嗓音逐渐变化。'), b('Sleeves starting to feel short.', '衣袖显得短了。'), b('Heart racing right before a performance.', '演出前心跳加快。')],
        b('Weighing choices is something the mind does. The other examples describe physical changes or body responses.', '比较选择属于思考活动。其余各项描述的是身体发育或身体反应。'))
    ],
    thinking: [
      question(b('A friend suggests a new route. Which response uses critical thinking?', '朋友提议换一条路线。哪种回应体现了批判性思维？'),
        b('Compare both routes and ask what evidence shows which is safer.', '比较两条路线，并问问有什么依据可以判断哪条更安全。'),
        [b('Agree before hearing the details.', '还没听具体情况就同意。'), b('Reject the route because it was someone else’s idea.', '只因为是别人提的，就拒绝。'), b('Count how many friends agree and end the discussion there.', '只数有多少人同意，就结束讨论。')],
        b('Comparing routes and asking for reasons allows the group to judge the suggestion using evidence.', '比较路线、询问理由，可以帮助大家用证据判断建议是否可行。')),
      question(b('A student changes their mind after seeing better evidence. What does that show?', '看到更有说服力的证据后，一名同学改变了看法。这说明什么？'),
        b('Independent thinking includes revising a judgment.', '独立思考也包括根据证据修正判断。'),
        [b('An independent thinker should keep every first opinion.', '独立思考就要坚持每一个最初的看法。'), b('New evidence matters only if a friend shares it.', '只有朋友提供的新证据才有用。'), b('Breaking a rule is the best sign of independence.', '打破规则最能体现独立。')],
        b('The student weighed the evidence and took responsibility for a new conclusion.', '这名同学权衡了证据，并据此作出了自己的新判断。'))
    ],
    friend: [
      question(b('A teammate wants to present. What is the fairest way to choose a presenter?', '一名队员想做展示。怎样选展示者比较公平？'),
        b('Ask who wants to try and give interested people chances to practice.', '问问谁想试一试，让有兴趣的人都有练习的机会。'),
        [b('Give the role to a boy automatically.', '直接把任务交给男生。'), b('Give the role to a girl automatically.', '直接把任务交给女生。'), b('Exclude anyone who has never presented.', '把从没做过展示的人都排除。')],
        b('Interest and opportunities to learn are relevant. Gender alone tells you little about who wants to present.', '个人意愿和学习机会是分工时应考虑的因素。只看性别，无法知道谁想做展示。')),
      question(b('A friend is happy to take a photo together and asks you to keep it private. What respects their boundary?', '朋友愿意合照，也请你别把照片发出去。怎样做尊重对方的意愿？'),
        b('Keep the photo private as requested.', '按约定保留照片，不公开。'),
        [b('Post it without a caption.', '不加说明，直接发布。'), b('Send it to the whole group because they know the friend.', '因为群里的人都认识这位朋友，就发到群里。'), b('Ask the group to vote on sharing it.', '让群里的其他人投票决定能不能发。')],
        b('Agreeing to take a photo and agreeing to share it are separate choices. Respect what your friend asked.', '同意拍照和同意公开照片是两回事。要尊重朋友的请求。'))
    ],
    emotions: [
      question(b('Someone feels excited about a move and sad about leaving. What is this an example of?', '一个人期待搬家后的新生活，同时也舍不得离开。这个例子说明了什么？'),
        b('Mixed emotions about the same event.', '面对同一件事，几种情绪可以并存。'),
        [b('A change in height affecting mood.', '身高变化影响情绪。'), b('One true feeling and one false one.', '一种感觉是真的，另一种是假的。'), b('An emotion spreading across a group.', '一种情绪在群体中传播。')],
        b('Leaving people behind and looking forward to something new can matter at the same time.', '舍不得离开熟悉的人，也期待新的生活，这两种感受可以同时存在。')),
      question(b('One group member stays calm and speaks steadily. Others hear the tone and begin to feel calmer too. What concept fits?', '一名队员沉着地说话。其他人听到平稳的语气，心情也慢慢平静下来。这最符合哪个概念？'),
        b('Emotional contagion.', '情绪感染。'),
        [b('Independent thinking.', '独立思考。'), b('A growth spurt.', '身高快速增长。'), b('A gender stereotype.', '性别刻板印象。')],
        b('A calm feeling can spread through someone’s tone of voice.', '平静的心情可以通过语气感染周围的人。'))
    ],
    coping: [
      question(b('Which thought is a realistic reframe after getting one answer wrong?', '答错一道题后，哪种想法体现了合理的认知调整？'),
        b('“I got one answer wrong. I can work out which step confused me.”', '“我错了一道题，可以找找哪一步没弄懂。”'),
        [b('“I will never understand any of it.”', '“我永远都学不会。”'), b('“I got everything right, including that one.”', '“那一道我也肯定答对了。”'), b('“I can tell everyone else to stop studying.”', '“我可以叫别人都别学了。”')],
        b('A reframe should fit the facts and help you see a next step.', '调整想法既要符合事实，也要帮助自己找到下一步能做的事。')),
      question(b('A student’s worries keep getting in the way of sleep. Which action brings in support?', '一名同学因为担心一些事，总是睡不好。哪种做法有助于获得支持？'),
        b('Tell a trusted adult how long this has lasted and how it affects sleep.', '把持续了多久、怎样影响睡眠告诉信任的成年人。'),
        [b('Wait for someone to guess what happened.', '等别人自己猜出发生了什么。'), b('Pretend it has stopped affecting sleep.', '假装睡眠已经不受影响了。'), b('Put off asking for help until there is a perfect explanation.', '等想出一套完美的解释再求助。')],
        b('A brief, specific description gives the adult enough information to start helping.', '简短而具体地说明情况，就能帮助对方了解问题、开始提供支持。'))
    ],
    empathy: [
      question(b('A friend smiles after a performance. Which response shows empathy?', '演出后，朋友笑了。哪种回应体现了同理心？'),
        b('“How did it feel for you?” Then give them time to answer.', '问：“你演完有什么感受？”然后留出时间听对方回答。'),
        [b('“I know exactly how you feel because you’re smiling.”', '“你在笑，所以我完全懂你的心情。”'), b('“Tell me everything right now.”', '“现在就把所有想法都告诉我。”'), b('“You felt the same thing I did.”', '“你的感受肯定和我的一样。”')],
        b('An open question leaves room for the friend’s own account of the experience.', '开放式提问给对方留出空间，让对方说出自己的真实感受。')),
      question(b('Which detail in Xin Qiji’s poem lets you hear the speaker hesitate?', '辛弃疾的词中，哪一处特别能让人听出词人想说又停住的语气？'),
        b('The repeated “I start to speak, then stop.”', '反复出现的“欲说还休”。'),
        [b('The name of the tune, “Chou Nu’er.”', '词牌名“丑奴儿”。'), b('The place name Boshan.', '地名“博山”。'), b('The words “a new verse.”', '“新词”二字。')],
        b('Repeating the same halted phrase makes the act of holding back audible.', '同一句话反复出现，像两次想开口又收住，让人听出犹豫。'))
    ]
  };
  const finalQuiz = [
    question(b('A student is growing quickly and cares more about friends’ opinions. Which explanation best fits?', '一名同学个子长得很快，也比以前更在意朋友的看法。哪种解释最合理？'),
      b('Adolescence includes changes in the body and in social life.', '青春期的成长涉及身体发育和人际交往等方面。'),
      [b('Voice changes make everyone more concerned about friends.', '变声会让每个人都更在意朋友。'), b('Growing quickly determines what a person thinks.', '身高增长的速度决定人的想法。'), b('Physical and social changes always start on the same day.', '身体变化和交往变化总是同一天开始。')],
      b('Puberty changes the body. Thinking, relationships and daily experiences also change during adolescence.', '青春期身体会发育，思维、人际关系和生活经历也会发生变化。')),
    question(b('What role do hormones play in puberty?', '激素在青春期发育中起什么作用？'),
      b('They carry chemical signals that help guide physical changes.', '激素传递化学信号，参与调节身体发育。'),
      [b('They make every teen start puberty at the same age.', '让每个青少年都在同一年龄开始发育。'), b('They make the body stop responding to its surroundings.', '使身体停止对周围环境作出反应。'), b('They decide which hobbies a teen will enjoy.', '决定青少年会喜欢什么课余活动。')],
      b('Hormones help regulate development. Interests and feelings are shaped by many factors.', '激素参与调节发育。兴趣和情绪还受到多种因素的影响。')),
    question(b('A group chat says an event moved to Friday. Which response tests the claim?', '群里有人说一项活动改到了星期五。哪种做法能核实这个说法？'),
      b('Check whether the organizer’s latest notice sets the event for Friday.', '查看主办方的最新通知，核实活动是不是改到了星期五。'),
      [b('Believe the message because it has the most reactions.', '这条消息收到的表情回应最多，所以相信它。'), b('Reject it because one friend also doubts it.', '有个朋友也怀疑，就认定这消息是假的。'), b('Forward it first and decide later.', '先转发，以后再判断。')],
      b('A current notice from the organizer gives direct evidence about the date.', '主办方的最新通知可以为活动日期提供直接证据。')),
    question(b('A student challenges a practice schedule and explains how a different time would help more people attend. What does this show?', '一名同学对练习时间提出异议，并说明换一个时间能让更多人参加。这体现了什么？'),
      b('Independent thinking with a reason and a constructive suggestion.', '独立思考，并有理有据地提出改进建议。'),
      [b('Defiance solely to oppose others.', '只为了跟别人唱反调。'), b('Going along with whatever others say.', '别人怎么说，自己就怎么做。'), b('Judging people’s skills by gender.', '根据性别判断别人的能力。')],
      b('The student explains the concern and offers a proposal the group can evaluate.', '这名同学说明了理由，也提出了一个大家可以讨论的方案。')),
    question(b('Someone says, “Boys should build the stage set and girls should paint it.” How could a teammate respond?', '有人说：“男生搭布景，女生来上色。”同伴怎样回应比较合适？'),
      b('“Let’s ask who wants each job and make room for people to try a new one.”', '“先问问大家各自想做什么，也给想尝试新任务的人留个机会。”'),
      [b('“Assign jobs the other way around, still by gender.”', '“反过来安排，还是按性别分工。”'), b('“Anyone who disagrees should sit out.”', '“有不同意见的就别参加了。”'), b('“Keep the rule this time and wait for someone to complain.”', '“这次就这么做，等有人抱怨再说。”')],
      b('Asking about interests and making room to learn respects individual differences.', '了解个人意愿、给大家学习的机会，体现了对个体差异的尊重。')),
    question(b('A friend says, “I like working with you, but I need some quiet time right now.” Which reply respects both parts?', '朋友说：“我喜欢跟你合作，不过我现在想安静一会儿。”怎样回应比较尊重对方？'),
      b('“Okay. We can pick it up later.”', '“好，我们可以晚点再接着做。”'),
      [b('“If we are friends, you have to keep working with me.”', '“既然是朋友，你就得继续陪我做。”'), b('“I’ll keep asking until you say yes.”', '“我会一直问到你答应为止。”'), b('“I’ll tell everybody you refused to help.”', '“我会告诉大家你不肯帮忙。”')],
      b('Giving the friend space respects the stated boundary and leaves the relationship open.', '给朋友留一点空间，既尊重了对方提出的界限，也给之后的合作留有余地。')),
    question(b('A performer is proud of finishing and disappointed about a wrong note. What fits this example?', '一名同学为自己完成演出而自豪，也为弹错一个音而失落。哪项分析符合这个例子？'),
      b('Two emotions can be present at the same time.', '两种情绪可以同时出现。'),
      [b('Pride automatically makes disappointment disappear.', '自豪会自动消除失落。'), b('One person can only feel one emotion per event.', '一件事只能让同一个人产生一种情绪。'), b('The stronger emotion has to be visible to the audience.', '更强烈的情绪一定能被观众看出来。')],
      b('Different parts of the same experience can bring different feelings.', '同一段经历中的不同方面，可以带来不同的感受。')),
    question(b('After one person bursts out laughing, a few others smile and one stays quiet. Which is a possible explanation?', '一个人笑出声后，几个人也笑了，还有一个人保持安静。哪一种解释有可能成立？'),
      b('Laughter may have lifted some people’s moods. People can react differently.', '笑声可能让有些人开心起来。每个人的反应可能不同。'),
      [b('If a mood spreads, everyone must show it the same way.', '如果情绪能传开，大家就一定表现得一样。'), b('The quiet person must be angry.', '安静的人一定在生气。'), b('The smile tells us everything each person was thinking.', '笑容能告诉我们每个人的所有想法。')],
      b('Emotional contagion is possible. Expressions give clues about feelings, and different people can react differently.', '情绪可能相互感染。表情能提供线索，不同的人也可能有不同的反应。')),
    question(b('A student is about to send an angry message. Which first step gives them room to choose a response?', '一名同学气头上正要发消息。哪一步能让自己多一点选择的余地？'),
      b('Set the phone down briefly and breathe at a comfortable pace.', '先把手机放一放，按舒服的节奏呼吸。'),
      [b('Send the first draft before looking at it again.', '不看草稿，立刻发出去。'), b('Add a guess about the other person’s motives.', '顺手加一句对别人动机的猜测。'), b('Send it to more people while still angry.', '趁还在气头上，把消息发给更多人。')],
      b('A pause creates time to settle and decide what to communicate.', '暂停一下能留出时间缓和情绪，想清楚要表达什么。')),
    question(b('“My partner hasn’t answered, so they must be upset with me.” Which reframe fits the evidence?', '“搭档还没回我，肯定是生我的气了。”怎样调整想法更符合现有证据？'),
      b('“I know there’s no reply yet. They might be busy, and I can check in later.”', '“我只知道现在还没收到回复。对方可能在忙，我可以晚点再问问。”'),
      [b('“They are definitely happy with me.”', '“对方肯定对我很满意。”'), b('“Everyone is upset with me now.”', '“现在所有人都在生我的气。”'), b('“The only explanation is that I did something wrong.”', '“这只能说明我做错了什么。”')],
      b('The reframe separates the observable fact from a guess and leaves room for other explanations.', '这种想法把观察到的事实和猜测分开，也考虑了其他可能。')),
    question(b('A friend turns quiet after rehearsal. Which question gives them room to share their perspective?', '排练后，一位朋友变得很安静。哪句话可以给对方留出表达自己感受的空间？'),
      b('“How did rehearsal go for you?”', '“今天排练，你感觉怎么样？”'),
      [b('“You’re angry at the group, right?”', '“你是在生大家的气，对吧？”'), b('“Why can’t you just enjoy it?”', '“你就不能高兴一点吗？”'), b('“I’ll explain what you’re feeling.”', '“我来告诉你，你现在是什么心情。”')],
      b('An open question helps you understand the friend’s experience, which is part of empathy. The friend gets to decide what to share.', '开放式提问有助于理解朋友的感受，这体现了共情。朋友可以自己决定愿意分享什么。')),
    question(b('What do the leaning bodies in Homer’s painting and the repeated phrase in Xin Qiji’s poem show about expressive choices?', '霍默画中倾斜的身姿和辛弃疾词中反复出现的语句，说明了怎样的表达方法？'),
      b('A visual or verbal detail can help an audience sense a feeling.', '画面或语言中的一个细节，可以让人感受到某种情绪。'),
      [b('All viewers and readers will feel exactly the same thing.', '所有观众和读者的感受都一定相同。'), b('Feelings come across only when the artist names them.', '只有作者直接说出情绪的名称，大家才能感受到。'), b('A detail only matters if it gives a date or a place.', '细节只有交代时间或地点才有用。')],
      b('The angles suggest movement and excitement. The repeated pause suggests how hard it is to speak about sorrow.', '倾斜的身姿让人感到动作和兴奋；反复写想说又停住，让人体会到忧愁难以说出口。'))
  ];
  Lab.ready(() => {
    for (const [id, items] of Object.entries(checks)) {
      const host = $('#check-' + id);
      Lab.quiz(host, items, {count:items.length});
      $('.explain', host).setAttribute('role', 'status');
    }
    const host = $('#final-quiz');
    Lab.quiz(host, finalQuiz, {count:finalQuiz.length});
    $('.explain', host).setAttribute('role', 'status');

    const curriculum = $('.lab-footer > p');
    curriculum.textContent = 'Textbook: Grade 7, second semester, Unit 1 in the revised edition (Units 1–2 in the earlier edition).';
    curriculum.dataset.zh = '对应教材：统编《道德与法治》七年级下册，修订版第一单元（旧版第一、二单元）。';

    // The shared footer can point to an unpublished catalog entry.
    const next = Lab.subject?.topics[Lab.subject.topics.indexOf(Lab.topic) + 1];
    const nextLink = $('.lab-footer .pn .next');
    if (next?.soon && nextLink) {
      nextLink.href = '../index.html#politics';
      const label = $('small', nextLink);
      label.textContent = Lab.UI.all.en;
      label.dataset.zh = Lab.UI.all.zh;
      const subject = $('b', nextLink);
      subject.textContent = Lab.subject.en;
      subject.dataset.zh = Lab.subject.zh;
    }
  });
})();
