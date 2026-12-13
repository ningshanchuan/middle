(() => {
  'use strict';

  const b = (en, zh) => ({ en, zh });
  const $ = Lab.$;
  const text = (node, pair) => { node.textContent = Lab.L(pair); };
  const make = (tag, className = '') => Object.assign(document.createElement(tag), { className });
  const button = className => Object.assign(make('button', className), { type:'button' });
  const combine = (first, second) => b(`${first.en} · ${second.en}`, `${first.zh} · ${second.zh}`);
  const readPairs = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);

  const ui = {
    play:b('Play', '播放'), pause:b('Pause', '暂停'), replay:b('Replay', '重播'),
    pinned:b('Pinned', '已贴上'), pinnedSource:b('Pinned evidence', '已贴上的证据'),
    noSource:b('No evidence pinned', '还没有贴证据'), selected:b('In use', '正在使用'),
    voice:b('Read-aloud voice', '朗读声音'), english:b('English', '英语'), chinese:b('Chinese', '中文'),
    photoAlt:b('A giant panda grips a piece of bamboo in one front paw as it eats.', '一只大熊猫用一只前掌握住竹子，正低头啃食。'),
    videoTitle:b('Qing Bao and Bao Li Play With Puzzle Feeders · Smithsonian’s National Zoo', '青宝和宝力使用取食玩具 · 史密森尼国家动物园'),
    first:b('Working idea', '讨论中的想法'), draft:b('Proposed focus', '建议修改'), revised:b('Revised label', '修改后的展签'),
    pressCard:b('Pin a card to see what it adds to this turn.', '贴一张资料卡，看看它能为这句话补充什么。')
  };
  const speakers = [b('Mei','梅'), b('Noah','诺亚'), b('Lina','莉娜')];
  const zoo = 'https://nationalzoo.si.edu/animals/giant-panda';
  const cards = [
    {
      name:b('Chengdu photo','成都照片'),
      detail:b('A panda holds bamboo in one front paw.', '一只大熊猫用一只前掌握住竹子。'),
      link:b('View the original photo','查看原图'),
      url:'https://commons.wikimedia.org/wiki/File:Giant_Panda_(48341594941).jpg',
      limit:b('The photo shows one moment. It cannot tell us how long feeding takes.', '照片只记录了一个瞬间，无法说明大熊猫花多长时间进食。')
    },
    {
      name:b('Paw grip','前掌抓握'),
      detail:b('An enlarged wrist bone acts like a thumb. It helps the panda grip bamboo.', '一块较大的腕骨起着类似拇指的作用，帮助大熊猫握住竹子。'),
      link:b('Read the Zoo’s animal guide','阅读动物园物种资料'), url:zoo,
      limit:b('The wrist bone explains the grip. It does not measure how long feeding takes.', '腕骨可以解释抓握动作，却无法说明进食用时。')
    },
    {
      name:b('Time spent feeding','觅食和进食用时'),
      detail:b('The Zoo estimates 10 to 16 hours a day for finding food and eating combined.', '动物园估计，大熊猫每天找食物和进食共花十到十六小时。'),
      link:b('Read the Zoo’s time estimate','阅读动物园的时间估计'), url:zoo,
      limit:b('The time estimate covers searching and eating. It does not explain how either action works.', '这个时间范围包括找食和吃食两项，无法解释大熊猫具体怎样找、怎样吃。')
    },
    {
      name:b('Puzzle feeder film','取食玩具视频'),
      detail:b('At the Zoo, Bao Li and Qing Bao move feeders to get food out.', '在动物园，宝力和青宝会拨动取食玩具，让食物从里面掉出来。'),
      link:b('Watch the Zoo’s clip','观看动物园视频'), url:'#observe',
      limit:b('The clip shows one way to find food at the Zoo. It does not show what happens in the wild.', '视频展示了动物园里的一种取食方式，无法说明大熊猫在野外怎样取食。')
    }
  ];
  const fragments = [
    {
      line:b('Your estimate shows that finding and eating food takes much of the day.', '你找到的数字说明，觅食和进食占了一天中的不少时间。'),
      title:b('Restate the point', '准确复述'),
      detail:b('Mei keeps both activities in Noah’s point. Together, they take 10 to 16 hours a day.', '梅保留了诺亚提到的两项活动。觅食和进食合起来，每天要花十到十六小时。')
    },
    {
      line:b('I’d make the label about the panda’s grip.', '我建议把展签的重点放在大熊猫怎样握住竹子。'),
      title:b('Offer a specific change', '提出具体改法'),
      detail:b('Mei narrows the topic to one action. The group has a clear change to discuss.', '梅把主题缩小到一个动作。这样，大家就能围绕一个具体的建议讨论。')
    },
    {
      line:b('Visitors can see the paw holding bamboo in the photo.', '观众从照片上就能看到它用前掌握住竹子。'),
      title:b('Give a reason tied to evidence', '根据证据说明理由'),
      detail:b('Mei points to the paw in the photo. That makes her suggestion easy for the group to check.', '梅指出了照片里的前掌。大家可以对着照片，看看这个建议有没有依据。')
    }
  ];
  const replies = [
    {
      name:b('How pandas hold bamboo','大熊猫怎样握竹子'),
      line:b(fragments.map(part => part.line.en).join(' '), fragments.map(part => part.line.zh).join(''))
    },
    {
      name:b('How pandas find food','大熊猫怎样找食物'),
      line:b('The time estimate includes looking for food. I’d show how pandas search for food in a puzzle feeder.', '这个时间把寻找食物也算进去了。我想展示大熊猫怎样从玩具里找食物。')
    }
  ];
  const turns = [
    { speaker:0, number:b('Turn 1','第一轮'), move:b('Propose','提议'),
      line:b('Look at this photo from Chengdu. Let’s put the panda’s bamboo meal on our exhibit label.', '看这张成都拍的照片。我们就写大熊猫的竹子大餐吧。') },
    { speaker:1, number:b('Turn 2','第二轮'), move:b('Paraphrase','复述'),
      line:b('So your idea is to show a bamboo meal. Let’s choose one detail visitors can spot.', '你的意思是介绍大熊猫吃竹子的情景。那就挑一个观众能看见的细节吧。') },
    { speaker:2, number:b('Turn 3','第三轮'), move:b('Ask for evidence','追问证据'),
      line:b('What does the Zoo say about how the panda holds its food?', '动物园的资料有没有说，大熊猫是怎么握住食物的？') },
    { speaker:1, number:b('Turn 4','第四轮'), move:b('Add a source detail','补充资料'),
      line:b('Here’s a number from the Zoo guide. Finding food and eating take 10 to 16 hours a day altogether.', '我在动物园指南里找到一个数字。找食物和进食加起来，每天要花十到十六小时。') },
    { speaker:0, number:b('Turn 5','第五轮'), move:b('Offer a different focus','提出不同建议') },
    { speaker:2, number:b('Turn 6','第六轮'), move:b('Summarize and look ahead','小结并提出新问题') }
  ];

  const pandaGrip = b('How a panda grips bamboo', '大熊猫怎样握住竹子');
  const findFood = b('How pandas find food at the Zoo','动物园里的大熊猫怎样找食物');
  const gripQuestion = b('How does the grip change with a thicker stalk?', '换一根更粗的竹秆，大熊猫会怎样握？');
  const foodQuestion = b('How do the pandas use a feeder with a different shape?', '换一种形状的玩具，大熊猫会怎样取食？');
  const summaries = {
    first:{
      state:ui.first, title:b('A panda’s bamboo meal','大熊猫的竹子大餐'),
      body:b('Start with a photo of a giant panda eating bamboo.', '先从一张大熊猫吃竹子的照片说起。'),
      source:b('Look for a source detail the group can put on the label.', '找一个可以写进展签的资料细节。'),
      question:b('Which detail about the meal will we show?', '竹子大餐里，哪一个细节最值得介绍？')
    },
    photo:{
      state:ui.first, title:b('A panda’s bamboo meal','大熊猫的竹子大餐'),
      body:b('A giant panda eats bamboo in the Chengdu photo.', '成都的照片里，一只大熊猫正在吃竹子。'),
      source:cards[0].name,
      question:b('Which detail about the meal will we show?', '竹子大餐里，哪一个细节最值得介绍？')
    },
    time:{
      state:ui.first, title:b('Time spent finding and eating food','找食物和进食用时'),
      body:b('Pandas can spend much of the day searching for food and eating.', '大熊猫一天中有不少时间在找食物和吃食物。'),
      source:b('The Zoo’s estimate covers both activities: 10 to 16 hours a day.', '动物园估计，两项活动合计每天要花十到十六小时。'),
      question:b('Which part of feeding could we show visitors?', '觅食和进食的过程中，哪个细节适合展示给观众？')
    },
    gripDraft:{
      state:ui.draft, title:pandaGrip,
      body:b('Show how the front paw holds bamboo.', '展示大熊猫怎样用前掌握住竹子。'),
      source:b('The group still needs a card that shows or explains the grip.', '小组还需要一张能展示或解释抓握动作的卡。'),
      question:gripQuestion,
      closing:b('We have a possible focus: the paw grip. Let’s find a source that shows or explains it.', '我们可以写前掌怎样抓握。还要找一条资料，展示或解释这个动作。')
    },
    gripPhoto:{
      state:ui.revised, title:pandaGrip,
      body:b('In this photo, the panda grips bamboo with one front paw.', '照片中，大熊猫用一只前掌握住竹子。'),
      source:cards[0].name, question:gripQuestion,
      closing:b('We’ll show the grip from the Chengdu photo. We still want to see what happens with thicker bamboo.', '我们就用成都的照片展示抓握动作。至于竹秆更粗时怎么握，还得再看看。')
    },
    gripGuide:{
      state:ui.revised, title:pandaGrip,
      body:b('A wrist bone acts like a thumb. It helps the panda hold bamboo in its front paw.', '一块腕骨起到类似拇指的作用，帮助大熊猫用前掌握住竹子。'),
      source:b('Paw grip · Smithsonian’s National Zoo animal guide','前掌抓握 · 史密森尼国家动物园物种资料'), question:gripQuestion,
      closing:b('We’ll explain the grip using the Zoo guide. We still want to see what happens with thicker bamboo.', '我们就用动物园的资料来解释抓握。至于竹秆更粗时怎么握，还得再看看。')
    },
    gripBoth:{
      state:ui.revised, title:pandaGrip,
      body:b('The photo shows a front paw holding bamboo. The Zoo guide explains how a wrist bone helps.', '照片显示大熊猫用前掌握住竹子。动物园指南解释了腕骨怎样帮它抓牢。'),
      source:b('Chengdu photo and Smithsonian’s National Zoo guide', '成都照片和史密森尼国家动物园指南'), question:gripQuestion,
      closing:b('Let’s show the grip with the photo and explain it with the guide. Next, let’s look at thicker stalks.', '我们用照片展示抓握，再用指南解释这个动作。接下来可以观察更粗的竹秆。')
    },
    foodDraft:{
      state:ui.draft, title:findFood,
      body:b('Show how a panda gets food from a feeder.', '展示大熊猫怎样从取食玩具里找到食物。'),
      source:b('The group still needs a card that shows a feeding toy in use.', '小组还需要一张能展示大熊猫使用取食玩具的卡。'),
      question:foodQuestion,
      closing:b('We could focus on searching for food. Let’s find footage of a panda using a feeder.', '我们可以写大熊猫怎样找食物。先找一段大熊猫使用取食玩具的画面吧。')
    },
    foodVideo:{
      state:ui.revised, title:findFood,
      body:b('In the film, Bao Li and Qing Bao move puzzle feeders to get food out.', '视频中，宝力和青宝拨动取食玩具，让食物从里面掉出来。'),
      source:b('Puzzle feeder film · Smithsonian’s National Zoo','取食玩具视频 · 史密森尼国家动物园'), question:foodQuestion,
      closing:b('We’ll show how the pandas use a feeder in the Zoo’s clip. Let’s investigate another feeder shape next.', '我们就用动物园的视频展示大熊猫怎样使用取食玩具。接下来可以看看换一种形状会怎样。')
    }
  };

  const filmNotes = [
    b('A puzzle feeder is a toy with food hidden inside. The panda has to move it to get the food.', '取食玩具里藏着食物。大熊猫得动一动玩具，才能吃到里面的食物。'),
    b('Watch the panda push the feeder with its front paw to get at the food.', '留意大熊猫怎样用前掌推动玩具，想办法取出食物。'),
    b('As the feeder moves, food can fall out. The film shows this feeding activity at the Zoo.', '玩具动起来时，食物可能从里面掉出来。视频记录的是动物园里的取食活动。')
  ];

  const questions = [
    { q:b('What should Mei bring to make her exhibit idea useful to the group?', '梅事先准备什么，能让自己的展览提议更有用？'),
      options:[b('A proposed focus and a relevant detail with its source','一个建议的主题、一条相关细节及其出处'), b('A photo with its source removed','一张去掉出处的照片'), b('A finished label nobody may change','一块不让别人修改的展签')], answer:0,
      explain:b('A prepared contribution gives the group an idea to discuss and a detail everyone can check.', '带着主题和来源明确的细节，大家既有内容可讨论，也能查证依据。') },
    { q:b('Mei proposes a label about a panda’s bamboo meal. Which reply paraphrases her idea fairly?', '梅提议用展签介绍大熊猫吃竹子的情景。哪句准确复述了她的意思？'),
      options:[b('“You think pandas eat only bamboo.”','“你认为大熊猫只吃竹子。”'), b('“You want the exhibit label to show a bamboo meal.”','“你想用展签介绍大熊猫吃竹子的情景。”'), b('“You want a label about how long pandas sleep.”','“你想介绍大熊猫睡多久。”')], answer:1,
      explain:b('A paraphrase changes the words while keeping the meaning. Mei proposed one topic for the label.', '复述可以换一种说法，但要保留原意。梅只是为展签提议了一个主题。') },
    { q:b('Which follow-up would help the group explain a panda’s grip?', '哪个追问能帮小组解释大熊猫的抓握动作？'),
      options:[b('“Who likes this picture the most?”','“谁最喜欢这张照片？”'), b('“Can we vote now?”','“我们现在能投票吗？”'), b('“What does the Zoo guide say helps the front paw grasp bamboo?”','“动物园的资料有没有说，大熊猫的前掌为什么能抓住竹子？”')], answer:2,
      explain:b('This question names a source and a detail the group can investigate.', '这个问题指出了资料出处，也明确了要查找的细节。') },
    { q:b('Noah says the time range includes finding and eating food. Which reply disagrees fairly about the label’s focus?', '诺亚说这个时间包括找食和进食。哪句回应准确理解了他的话，也提出了不同的主题建议？'),
      options:[b('“The estimate covers both. I’d feature a detail visitors can see, like the paw grip.”','“这个时间包括两项活动。我建议展示观众看得见的细节，比如前掌抓握。”'), b('“You said pandas spend all day chewing. That’s wrong.”','“你说大熊猫整天都在嚼东西。这不对。”'), b('“Time estimates are boring. Pick something else.”','“时间估计太无聊了，换一个。”')], answer:0,
      explain:b('This reply keeps Noah’s meaning and offers a different focus with a reason.', '这句回应保留了诺亚的原意，也提出了不同的主题和理由。') },
    { q:b('Which feedback tells the group exactly how to improve a sentence about the feeding time?', '哪条反馈能让小组知道，介绍用时的句子具体该怎么改？'),
      options:[b('“Make this sound more scientific.”','“把这句写得更科学一些。”'), b('“Say ‘searching for food and eating.’ The Zoo’s range includes both activities.”','“写成‘觅食和进食’吧。动物园的时间范围包括这两项活动。”'), b('“The number looks great on the poster.”','“这个数字放在海报上很好看。”')], answer:1,
      explain:b('Specific feedback identifies the wording to change and gives the source-based reason.', '具体的反馈指出要改的词句，也给出资料中的依据。') },
    { q:b('The Zoo’s guide describes a wrist bone that acts like a thumb. Which revision uses that detail?', '动物园的资料说，一块腕骨起到类似拇指的作用。哪种改法用上了这个细节？'),
      options:[b('“A panda’s front paw holds every size of bamboo in the same way.”','“不论竹子多粗，大熊猫用前掌抓握的方式都一样。”'), b('“The wrist bone tells us how long a panda eats each day.”','“从腕骨可以看出大熊猫每天吃多久。”'), b('“A wrist bone helps the front paw grip bamboo.”','“一块腕骨帮助大熊猫用前掌握住竹子。”')], answer:2,
      explain:b('The guide explains how the panda grips bamboo. Use it for that action and keep other claims open.', '这份资料解释的是抓握动作。用它来支持这一点，其他说法还要另找证据。') },
    { q:b('Which closing records a decision, its evidence, and something to investigate?', '哪句小结写清了共同决定、依据和还可查证的问题？'),
      options:[b('“We’ll show the grip, using the Zoo guide. Next, let’s observe how a panda holds a thicker stalk.”','“我们用动物园资料介绍抓握。接下来观察大熊猫怎样握更粗的竹秆。”'), b('“We talked about pandas and are finished.”','“我们讨论完大熊猫了。”'), b('“Let’s list every fact we found, in the order we found it.”','“把找到的所有资料按先后顺序列出来吧。”')], answer:0,
      explain:b('The closing states the exhibit focus, the source behind it, and a question that remains open.', '这句小结交代了展签主题、支撑它的资料，以及仍待观察的问题。') },
    { q:b('Which group agreement makes it easier to reach a shared decision?', '小组先约定哪件事，更容易达成共同决定？'),
      options:[b('“Whoever speaks first chooses the topic.”','“谁最先发言，谁决定主题。”'), b('“We’ll choose one detail visitors can spot. Each person gets a turn to bring evidence.”','“选一个观众能看见的细节。每个人轮流提供依据。”'), b('“Everyone has to agree before looking at the sources.”','“大家得先统一意见，再看资料。”')], answer:1,
      explain:b('Use the group’s goal to compare suggestions. Take turns so everyone can present evidence.', '按小组约定的目标比较建议。轮流发言，让每个人都有机会拿出证据。') }
  ];

  const fit = {
    photo:b('Everyone in the group can see the front paw holding bamboo in this photo.', '大家可以对照照片，看看大熊猫怎样用前掌握住竹子。'),
    grip:b('This detail explains why the front paw can grip bamboo.', '这条资料解释了前掌为什么能握住竹子。'),
    visibleGrip:b('The photo shows the grip. The Zoo guide can add an explanation.', '照片能展示抓握动作，动物园资料可以进一步解释这个动作。'),
    time:b('The range supports Noah’s point because it includes finding food and eating.', '这个时间范围同时包括觅食和进食，能支撑诺亚的话。'),
    feeder:b('The film shows how the pandas get food out of their feeders at the Zoo.', '视频展示了大熊猫在动物园里怎样从取食玩具中拿到食物。'),
    photoSearch:b('The photo shows a meal already under way. A film can show the search that comes before a bite.', '照片中，大熊猫已经在吃竹子。视频可以展示它吃到食物前怎样找食。'),
    filmGrip:b('The film shows searching at the Zoo. The paw card explains the specific grip used on bamboo.', '视频记录了动物园里的找食过程。前掌卡可以解释大熊猫怎样握竹子。'),
    timeContext:b('The estimate covers time spent finding and eating food. Use the Zoo’s film for an example of how pandas get food out of a feeder.', '这个数字说明找食物和进食的用时。要举例说明大熊猫怎样从取食玩具里取出食物，可以用动物园的视频。'),
    wristSearch:b('The wrist detail explains how a panda grips bamboo. The search idea needs an example of finding food.', '腕骨资料解释的是大熊猫怎样握竹子。找食主题需要一个实际找食的例子。')
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const samplePins = [0, null, 1, 2, 1, 0];
  const pinned = [0, null, null, 2, 1, null];
  const durations = [4800, 4800, 3700, 5700, 7600, 5800];
  let stageTurn = 0;
  let deskTurn = 4;
  let chosenReply = 0;
  let activeFragment = 0;
  let inView = false;
  let ended = false;
  let playing = !motion.matches && !Lab.collectAll;
  let timer;
  let dragCard = null;
  let paintedTurn;
  let paintedSummary;
  let characters, stageSteps, deskSteps, cardNodes, replyNodes, transcript, fragmentNodes, playerIcon, playerText;
  const announcements = new Map();

  function summaryKey(index, pins, reply) {
    if (index >= 4) {
      const finalPins = pins.slice(4, index + 1);
      if (reply === 1) return finalPins.includes(3) ? 'foodVideo' : 'foodDraft';
      if (finalPins.includes(1)) return finalPins.includes(0) ? 'gripBoth' : 'gripGuide';
      return finalPins.includes(0) ? 'gripPhoto' : 'gripDraft';
    }
    if (index === 3 && pins[index] === 2) return 'time';
    return pins.slice(0, index + 1).includes(0) ? 'photo' : 'first';
  }

  function lineAt(index, pins, reply) {
    if (index === 4) return replies[reply].line;
    if (index === 5) return summaries[summaryKey(index, pins, reply)].closing;
    return turns[index].line;
  }

  function feedback() {
    const selected = pinned[deskTurn];
    if (selected == null) return ui.pressCard;
    if (deskTurn === 3) return selected === 2 ? fit.time : cards[selected].limit;
    if (deskTurn >= 4 && chosenReply === 1) {
      return [fit.photoSearch, fit.wristSearch, fit.timeContext, fit.feeder][selected];
    }
    if (deskTurn === 2 || deskTurn >= 4) {
      return [fit.visibleGrip, fit.grip, cards[2].limit, fit.filmGrip][selected];
    }
    return [fit.photo, fit.grip, cards[2].limit, fit.feeder][selected];
  }

  function animate(node) {
    if (motion.matches) return;
    node.classList.remove('is-new');
    requestAnimationFrame(() => requestAnimationFrame(() => node.classList.add('is-new')));
  }

  function updatePlayback() {
    playerIcon.textContent = playing ? 'Ⅱ' : ended ? '↻' : '▶';
    text(playerText, playing ? ui.pause : ended ? ui.replay : ui.play);
  }

  function renderStage() {
    const turn = turns[stageTurn];
    const line = lineAt(stageTurn, samplePins, 0);
    const summary = summaries[summaryKey(stageTurn, samplePins, 0)];
    text($('#ew-turnline'), combine(speakers[turn.speaker], turn.move));
    text($('#ew-quote'), line);
    text($('#ew-stage-state'), summary.state);
    text($('#ew-stage-title'), summary.title);
    text($('#ew-stage-copy'), summary.body);
    $('#ew-paw').classList.toggle('is-highlighted', stageTurn === 2 || stageTurn >= 4);

    $('#ew-cast').style.setProperty('--ew-thread-x', `${turn.speaker * 100}%`);
    characters.forEach(({ node, avatar, name }, index) => {
      const speaker = speakers[index];
      node.classList.toggle('is-speaking', index === turn.speaker);
      avatar.textContent = Lab.L(speaker)[0];
      text(name, speaker);
    });

    renderSteps(stageSteps, stageTurn, samplePins);
    const lineKey = Lab.L(line);
    if (paintedTurn !== lineKey) {
      animate($('#ew-caption'));
      animate($('#ew-stage-label'));
    }
    paintedTurn = lineKey;
    updatePlayback();
  }

  function renderSteps(nodes, active, pins) {
    nodes.forEach((node, index) => {
      const item = turns[index];
      const hasCard = pins[index] != null;
      const label = combine(item.number, item.move);
      node.setAttribute('aria-label', Lab.L(hasCard ? combine(label, ui.pinned) : label));
      node.setAttribute('aria-pressed', String(index === active));
      node.classList.toggle('has-card', hasCard);
    });
  }

  function renderDesk() {
    const turn = turns[deskTurn];
    const attached = pinned[deskTurn];
    const attachment = attached == null ? ui.noSource : combine(ui.pinnedSource, cards[attached].name);
    text($('#ew-target-name'), combine(turn.number, combine(speakers[turn.speaker], turn.move)));
    text($('#ew-target-quote'), lineAt(deskTurn, pinned, chosenReply));
    text($('#ew-target-evidence'), attachment);
    text($('#ew-fit'), feedback());
    renderSteps(deskSteps, deskTurn, pinned);
    cardNodes.forEach(({ control, name, detail, link, marker }, index) => {
      const card = cards[index];
      control.setAttribute('aria-pressed', String(index === attached));
      text(name, card.name);
      text(detail, card.detail);
      text(link, card.link);
      text(marker, index === attached ? ui.pinned : b('', ''));
    });
    replyNodes.forEach(({ control, name, marker }, index) => {
      control.setAttribute('aria-pressed', String(index === chosenReply));
      text(name, replies[index].name);
      text(marker, index === chosenReply ? ui.selected : b('', ''));
    });
    const key = summaryKey(deskTurn, pinned, chosenReply);
    const summary = summaries[key];
    text($('#ew-summary-state'), summary.state);
    text($('#ew-summary-heading'), summary.title);
    text($('#ew-summary-body'), summary.body);
    text($('#ew-summary-source'), summary.source);
    text($('#ew-summary-question'), summary.question);
    text($('#ew-peek-state'), summary.state);
    text($('#ew-peek-title'), summary.title);
    text($('#ew-peek-body'), summary.body);
    if (paintedSummary !== key) {
      animate($('#ew-label-content'));
      animate($('.ew-label-peek'));
    }
    paintedSummary = key;
  }

  function announce(selector, ...messages) {
    announcements.set(selector, messages);
    $(selector).textContent = messages.map(Lab.L).join(' · ');
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || !inView || document.hidden) return;
    timer = setTimeout(() => {
      if (Lab.speaking()) {
        Lab.whenSpoken().then(() => { if (playing && inView && !document.hidden) schedule(); });
        return;
      }
      if (stageTurn === turns.length - 1) {
        ended = true;
        pause();
        return;
      }
      stageTurn += 1;
      renderStage();
      schedule();
    }, durations[stageTurn]);
  }

  function pause() {
    clearTimeout(timer);
    playing = false;
    updatePlayback();
  }

  function chooseStageTurn(index) {
    pause();
    Lab.stopSpeech();
    ended = false;
    stageTurn = index;
    renderStage();
    announce('#ew-stage-announcement', turns[index].number, lineAt(index, samplePins, 0));
  }

  function chooseDeskTurn(index) {
    deskTurn = index;
    renderDesk();
    announce('#ew-announcement', turns[index].number, lineAt(index, pinned, chosenReply));
  }

  function pinCard(index, toggle) {
    pinned[deskTurn] = toggle && pinned[deskTurn] === index ? null : index;
    renderDesk();
    const summary = summaries[summaryKey(deskTurn, pinned, chosenReply)];
    announce('#ew-announcement', feedback(), summary.title, summary.body);
  }

  function createSteps(host, select) {
    const nodes = turns.map((turn, index) => {
      const node = button('ew-step');
      node.textContent = index + 1;
      node.onclick = () => select(index);
      host.append(node);
      return node;
    });
    host.addEventListener('keydown', event => {
      const direction = { ArrowLeft:-1, ArrowRight:1 }[event.key];
      const index = nodes.indexOf(event.target);
      if (!direction || index === -1) return;
      event.preventDefault();
      const next = (index + direction + turns.length) % turns.length;
      select(next);
      nodes[next].focus();
    });
    return nodes;
  }

  function createCard(card, index) {
    const tile = make('article','ew-source-tile');
    const control = button('ew-source');
    const name = make('strong','ew-source-name');
    const detail = make('span','ew-source-detail');
    const marker = make('span','ew-source-state');
    const link = Object.assign(make('a','ew-source-link'), { href:card.url });
    control.draggable = true;
    control.onclick = () => pinCard(index, true);
    control.ondragstart = event => {
      dragCard = index;
      event.dataTransfer.setData('text/plain', Lab.L(card.name));
      event.dataTransfer.effectAllowed = 'copy';
    };
    control.ondragend = clearDrag;
    control.append(name, detail, marker);
    tile.append(control, link);
    $('#ew-sources').append(tile);
    return { control, name, detail, marker, link };
  }

  function clearDrag() {
    dragCard = null;
    $('#ew-target').classList.remove('is-drop');
  }

  function renderFragments() {
    const fragment = fragments[activeFragment];
    fragmentNodes.forEach((node, index) => {
      text(node, fragments[index].line);
      node.setAttribute('aria-pressed', String(index === activeFragment));
    });
    text($('#ew-fragment-title'), fragment.title);
    text($('#ew-fragment-detail'), fragment.detail);
  }

  function renderFilm() {
    const slider = $('#ew-film-step');
    const step = Number(slider.value);
    $('#ew-feeder').dataset.step = step;
    document.querySelectorAll('.ew-film-steps li').forEach((label, index) => {
      if (index === step) {
        label.setAttribute('aria-current', 'step');
        slider.setAttribute('aria-valuetext', Lab.L(b(label.dataset.en, label.dataset.zh)));
      } else label.removeAttribute('aria-current');
    });
    text($('#ew-film-detail'), filmNotes[step]);
  }

  function showVideo(autoplay) {
    const host = $('#ew-video-frame');
    const frame = make('iframe');
    const language = Lab.lang === 'zh' ? 'zh-CN' : 'en';
    frame.src = `https://www.youtube-nocookie.com/embed/hABsY96-LrM?autoplay=${Number(autoplay)}&hl=${language}&cc_lang_pref=${language}`;
    frame.title = Lab.L(ui.videoTitle);
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    host.dataset.lang = Lab.lang;
    host.hidden = false;
    $('#ew-load-video').hidden = true;
    host.replaceChildren(frame);
    if (autoplay) frame.focus();
  }

  function registerReadAloud() {
    const strings = [
      ...Object.values(ui), ...speakers, ...Object.values(fit),
      ...cards.flatMap(({name, detail, link, limit}) => [name, detail, link, limit, combine(ui.pinnedSource, name)]),
      ...replies.flatMap(({name, line}) => [name, line]), ...fragments.flatMap(Object.values), ...filmNotes,
      ...Object.values(summaries).flatMap(Object.values),
      ...turns.flatMap(({number, move, speaker, line}, index) => {
        const heading = combine(speakers[speaker], move);
        const selector = combine(number, move);
        return [number, move, heading, selector, combine(selector, ui.pinned), combine(number, heading), b(String(index + 1), String(index + 1)), line];
      })
    ].filter(Boolean);
    Lab.readAll(() => readPairs(strings));
    Lab.readAll(() => {
      const strip = html => {
        const template = document.createElement('template');
        template.innerHTML = html;
        return template.content.textContent;
      };
      const pageTexts = [...document.querySelectorAll('.ew-hero [data-zh], .ew-hero [data-zh-html], .ew-section [data-zh]')].map(el => {
        return el.dataset.zhHtml ? b(strip(el.dataset.enHtml), strip(el.dataset.zhHtml)) : b(el.dataset.en, el.dataset.zh);
      });
      const navTexts = [...document.querySelectorAll('[data-nav][data-nav-zh]')].map(el => b(el.dataset.nav, el.dataset.navZh));
      return readPairs([...pageTexts, ...navTexts, b('CC BY 2.0', 'CC BY 2.0')]);
    });
    const { right, wrong, nextQ, again } = Lab.UI;
    Lab.registerPool(readPairs([
      right, nextQ, again,
      ...questions.flatMap(({q, options, explain, answer}) => [
        q, ...options, explain, b(wrong.en + options[answer].en, wrong.zh + options[answer].zh)
      ])
    ]));
  }

  Lab.ready(() => {
    const cast = $('#ew-cast');
    const thread = make('i','ew-thread');
    thread.setAttribute('aria-hidden','true');
    cast.append(thread);
    characters = speakers.map(() => {
      const node = make('div','ew-person');
      const avatar = make('span','ew-avatar');
      avatar.setAttribute('aria-hidden','true');
      const name = make('b');
      node.append(avatar, name);
      cast.append(node);
      return { node, avatar, name };
    });
    stageSteps = createSteps($('#ew-turns'), chooseStageTurn);
    deskSteps = createSteps($('#ew-desk-turns'), chooseDeskTurn);
    cardNodes = cards.map(createCard);
    replyNodes = replies.map((reply, index) => {
      const control = button('ew-reply');
      const name = make('span');
      const marker = make('small');
      control.append(name, marker);
      control.onclick = () => {
        chosenReply = index;
        chooseDeskTurn(4);
      };
      $('#ew-replies').append(control);
      return { control, name, marker };
    });
    transcript = turns.map(() => {
      const item = make('li');
      const label = make('b');
      const quote = make('p');
      item.append(label, quote);
      $('#ew-transcript-lines').append(item);
      return { label, quote };
    });
    fragmentNodes = fragments.map((fragment, index) => {
      const node = button('ew-fragment');
      node.onclick = () => {
        activeFragment = index;
        renderFragments();
        announce('#ew-moves-announcement', fragment.title, fragment.detail);
      };
      $('#ew-fragments').append(node);
      return node;
    });

    const target = $('#ew-target');
    target.ondragover = event => {
      if (dragCard == null) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      target.classList.add('is-drop');
    };
    target.ondragleave = event => {
      if (!target.contains(event.relatedTarget)) target.classList.remove('is-drop');
    };
    target.ondrop = event => {
      if (dragCard == null) return;
      event.preventDefault();
      pinCard(dragCard, false);
      clearDrag();
    };

    const play = $('#ew-play');
    playerIcon = make('span');
    playerText = make('span');
    playerIcon.setAttribute('aria-hidden','true');
    play.append(playerIcon, playerText);
    play.onclick = () => {
      if (playing) return pause();
      Lab.stopSpeech();
      if (ended) stageTurn = 0;
      ended = false;
      playing = true;
      renderStage();
      schedule();
    };
    $('#ew-hear').onclick = () => { pause(); Lab.speak(Lab.L(lineAt(stageTurn, samplePins, 0))); };
    $('#ew-to-desk').onclick = pause;
    $('#ew-paw').onclick = () => chooseStageTurn(4);

    $('#ew-load-video').onclick = () => showVideo(true);
    $('#ew-film-step').oninput = renderFilm;

    const quiz = $('#ew-quiz');
    Lab.quiz(quiz, questions, { count:questions.length });
    const quizText = $('.qtext', quiz);
    const quizFeedback = $('.feedback', quiz);
    quizText.tabIndex = -1;
    quizFeedback.tabIndex = -1;
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizFeedback.focus();
      if (event.target.closest('.qnext')) quizText.focus();
    });
    Lab.onLang(() => {
      for (const [selector, label] of [['.lab-voice', ui.voice], ['.lab-theme', Lab.UI.theme], ['.lab-lang [data-lang="en"]', ui.english], ['.lab-lang [data-lang="zh"]', ui.chinese]]) {
        const control = $(selector);
        control.title = Lab.L(label);
        control.setAttribute('aria-label', control.title);
      }
      if (!Lab.topic) {
        const title = Lab.L(b('Using Evidence in a Group Discussion', '小组讨论中怎样用证据'));
        document.title = `${title} · ${Lab.L(Lab.UI.home)}`;
      }
      $('#ew-panda').alt = Lab.L(ui.photoAlt);
      renderStage();
      renderDesk();
      transcript.forEach(({ label, quote }, index) => {
        text(label, combine(speakers[turns[index].speaker], turns[index].move));
        text(quote, lineAt(index, samplePins, 0));
      });
      renderFragments();
      renderFilm();
      const host = $('#ew-video-frame');
      if (!host.hidden && host.dataset.lang !== Lab.lang) showVideo(false);
      announcements.forEach((messages, selector) => announce(selector, ...messages));
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        schedule();
      }, { threshold:.15 }).observe($('#ew-theater'));
    } else {
      inView = true;
      schedule();
    }
    motion.addEventListener('change', () => { if (motion.matches) pause(); });
    document.addEventListener('visibilitychange', schedule);
    registerReadAloud();
  });
})();
