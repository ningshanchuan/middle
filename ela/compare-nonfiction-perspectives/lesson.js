(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const sources = ['nasa', 'library'];
  const moments = [
    {
      stop: pair('Before takeoff', '起飞前'),
      number: pair('1903', '1903 年'),
      title: pair('How were the plane and camera prepared?', '试飞前怎样准备飞机和相机？'),
      fact: pair('The Wright brothers prepared to test their Flyer near Kitty Hawk, North Carolina.', '莱特兄弟在美国北卡罗来纳州基蒂霍克附近准备试飞。'),
      nasa: {
        pick: pair('Steering and balance', '转向与平衡'),
        text: pair('The brothers drew on their experience running a bicycle shop. They developed a way to steer and balance the Flyer around three axes.', '兄弟俩把经营自行车店时积累的机械经验用在了飞机上。他们设计出能绕三个轴转动的操纵方法，让飞机可以转向并保持平衡。'),
        focus: pair('Focus · How the Flyer could be controlled', '侧重点 · 飞机怎样实现可控飞行'),
        sentence: pair('NASA highlights the controls that helped the brothers steer and balance the Flyer.', 'NASA 突出飞机的操纵装置，说明兄弟俩怎样控制方向、保持平衡。'),
        reason: pair('The controls help aviation readers understand how the plane could be steered in the air.', '操纵装置的细节能帮助航空爱好者理解飞机在空中怎样转向。')
      },
      library: {
        pick: pair('The camera on a tripod', '三脚架上的相机'),
        text: pair('Orville set up a camera on a tripod before the flight. He showed John T. Daniels when and how to take the picture.', '飞行前，奥维尔把相机架在三脚架上。他告诉约翰·T·丹尼尔斯何时、怎样按下快门。'),
        focus: pair('Focus · How the photo was taken', '侧重点 · 照片怎样拍下来'),
        sentence: pair('The Library of Congress shows how Orville and John T. Daniels prepared to photograph the flight.', '美国国会图书馆介绍奥维尔和约翰·T·丹尼尔斯是怎样准备拍摄首飞的。'),
        reason: pair('The camera setup helps visitors trace how the photo was made.', '相机的摆放和使用方式，帮助访客了解照片的来历。')
      },
      noteTitle: pair('Which preparations does each account describe?', '两篇资料各写了哪项准备？'),
      note: pair('Both accounts describe the same test flight. NASA explains how the plane was steered. The Library of Congress explains how liftoff was photographed.', '两篇写的是同一次试飞。NASA 解释怎样操纵飞机，国会图书馆介绍怎样拍下起飞瞬间。')
    },
    {
      stop: pair('First flight', '首次飞行'),
      number: pair('12 seconds', '12 秒'),
      title: pair('The Flyer leaves the sand', '飞机离开沙地'),
      fact: pair('On December 17, Orville’s first flight covered 120 feet, about 37 meters.', '12 月 17 日，奥维尔的首次飞行飞了 120 英尺，约 37 米。'),
      nasa: {
        pick: pair('A milestone in flight', '飞行史上的突破'),
        text: pair('Orville flew for 12 seconds and covered 120 feet. NASA presents that short flight as a breakthrough: a motor powered the plane, and the pilot could steer.', '奥维尔飞了 12 秒，前进了 120 英尺。NASA 把这短短一程视为突破：飞机靠发动机提供动力，飞行员能操纵飞机。'),
        focus: pair('Focus · Why a short trip mattered', '侧重点 · 短短一程为何重要'),
        sentence: pair('NASA treats the 12-second trip as a turning point in controlled, powered flight.', 'NASA 把这 12 秒写成可控动力飞行史上的一个转折点。'),
        reason: pair('The milestone helps aviation readers see why such a short flight mattered.', '把这次飞行放进航空史，读者就能明白短短 12 秒为什么重要。')
      },
      library: {
        pick: pair('What the photograph shows', '照片里的细节'),
        text: pair('Orville flew for 12 seconds and covered 120 feet. In the photo, he lies on the lower wing at the controls. Wilbur has just let go of a wing support.', '奥维尔飞了 12 秒，前进了 120 英尺。照片里，他趴在下层机翼上操纵飞机。威尔伯刚松开机翼的支柱。'),
        focus: pair('Focus · What readers can see in the photo', '侧重点 · 照片里能看到什么'),
        sentence: pair('The Library of Congress points out Orville at the controls and Wilbur beside the wing.', '美国国会图书馆指出，照片里奥维尔在操纵飞机，威尔伯就在机翼旁。'),
        reason: pair('Those visual clues help archive visitors read the photograph closely.', '这些画面线索帮助馆藏访客仔细读懂照片。')
      },
      noteTitle: pair('What does each account emphasize?', '两篇资料各强调什么？'),
      note: pair('Both report 12 seconds and 120 feet. NASA says the flight “changed the world forever.” A writer’s attitude comes through in the wording, or tone. Here it sounds admiring. The Library focuses on what the camera caught.', '两篇都写了 12 秒、120 英尺。NASA 说首飞“永远改变了世界”。作者的态度会从措辞中流露出来，这就是语气。这里有赞叹之意。图书馆则聚焦镜头拍下的那一刻。')
    },
    {
      stop: pair('Four flights', '四次飞行'),
      number: pair('4 flights', '4 次飞行'),
      title: pair('The day’s four flights', '当天的四次试飞'),
      fact: pair('The brothers made four flights that day, taking turns at the controls.', '那天兄弟俩轮流操纵飞机，共飞了四次。'),
      nasa: {
        pick: pair('The longest flight', '飞得最久的一次'),
        text: pair('The brothers took turns piloting. The fourth flight went 852 feet, about 260 meters, in 59 seconds. NASA compares the day’s results.', '兄弟俩轮流驾驶。第四次持续 59 秒，飞了 852 英尺，约 260 米。NASA 通过数据对照呈现当天的试飞成果。'),
        focus: pair('Focus · How far and how long they flew', '侧重点 · 飞了多远、飞了多久'),
        sentence: pair('NASA reports that the fourth flight covered 852 feet in 59 seconds.', 'NASA 写道，第四次飞行在 59 秒内飞了 852 英尺。'),
        reason: pair('The measurements show aviation readers how much farther the plane flew that day.', '有了测量数据，关心航空史的读者就能看出当天的飞行距离增加了多少。')
      },
      library: {
        pick: pair('Orville’s pocket diary', '奥维尔的袖珍日记'),
        text: pair('Orville recorded all four flights in his pocket diary. The Library points out how closely he paid attention to what happened.', '奥维尔在袖珍日记里记下了四次试飞。图书馆指出，他记得很细，写清了每次试飞的经过。'),
        focus: pair('Focus · How a participant recorded the trials', '侧重点 · 当事人怎样记录试飞'),
        sentence: pair('The Library of Congress features Orville’s pocket diary, where he recorded the four trials.', '美国国会图书馆展示奥维尔的袖珍日记，里面记下了当天的四次试飞。'),
        reason: pair('The diary lets archive visitors see how someone who was there recorded the event.', '馆藏访客可以通过日记看到，当事人怎样记录亲身经历。')
      },
      noteTitle: pair('A result and a record', '试飞成果与试飞记录'),
      note: pair('NASA emphasizes flight measurements. The Library calls the diary matter-of-fact. Its tone is plain and focused on what happened. Readers can check specific details against other records.', 'NASA 突出飞行数据。图书馆指出，日记语气平实，专注于写清经过。读者可以用其他档案核对其中的细节。')
    },
    {
      stop: pair('Afterward', '飞行之后'),
      number: pair('1903 → 1969', '1903 → 1969'),
      title: pair('The telegram home and the Flyer pieces taken to the Moon', '发给父亲的电报和带上月球的飞机材料'),
      fact: pair('When the flights ended that day, Orville sent his father a telegram with the news. Years later, wood and fabric from the Flyer were taken to the Moon.', '当天试飞结束后，奥维尔发电报告诉父亲试飞的消息。后来，飞机上的木料和布料被带到了月球。'),
      nasa: {
        pick: pair('A piece of the Flyer goes to the Moon', '飞机的一部分登上月球'),
        text: pair('NASA notes that in 1969, Neil Armstrong took small pieces of wood and fabric from the Flyer to the Moon.', 'NASA 提到，1969 年，尼尔·阿姆斯特朗把飞机上的一小块木料和一小片布料带到了月球。'),
        focus: pair('Focus · A link between eras of flight', '侧重点 · 两个飞行时代的联系'),
        sentence: pair('NASA notes that Neil Armstrong carried pieces of the Flyer to the Moon in 1969.', 'NASA 提到，1969 年阿姆斯特朗把飞机上的木料和布料带上了月球。'),
        reason: pair('These pieces show how the Wright brothers’ Flyer is connected to the later Apollo 11 Moon landing.', '这两样东西让读者知道，莱特兄弟的飞行器和后来登月的阿波罗 11 号有什么联系。')
      },
      library: {
        pick: pair('A telegram to their father', '发给父亲的一封电报'),
        text: pair('Orville sent his father a telegram, a message sent by wire, with the news. The Library traces a mistake in the flight time it gives.', '试飞当天，奥维尔给父亲发了电报。电报是用电信号传送的消息。图书馆追查了电报中飞行时长的错误。'),
        focus: pair('Focus · How news traveled and changed', '侧重点 · 消息怎样传出，又怎样传错'),
        sentence: pair('The Library of Congress follows the telegram the brothers sent to their father.', '美国国会图书馆追溯了兄弟俩发给父亲的那封电报。'),
        reason: pair('The telegram shows archive visitors how news spread and where an error entered the record.', '馆藏访客能从电报里了解消息怎样传开，错误又是从哪里进入记录的。')
      },
      noteTitle: pair('Where does each account end?', '两篇资料分别讲到什么时候？'),
      note: pair('NASA connects the flight to the Moon. The Library’s account stays with the records from 1903. An omission is a detail a writer leaves out.', 'NASA 把首飞和登月联系起来。图书馆的文章聚焦 1903 年的记录，没有提到登月。取舍就是决定写进哪些细节、略去哪些细节。')
    }
  ];

  const copy = {
    flightAlt: pair('The Wright Flyer lifts off as Wilbur runs alongside.', '莱特飞行器刚离开地面，威尔伯在机翼旁跑。'),
    diaryAlt: pair('An open pocket diary with handwritten entries, including December 17.', '摊开的袖珍日记，内有 12 月 17 日的手写记录。'),
    telegramAlt: pair('The telegram sent to the Wright brothers’ father on December 17, 1903.', '1903 年 12 月 17 日莱特兄弟发给父亲的电报。'),
    viewLabel: pair('Accounts to show', '选择显示的资料'),
    recordLabel: pair('Flight records', '飞行记录'),
    photoCoverage: pair('Photo: {n}%', '照片占 {n}%'),
    elapsed: pair('{n} seconds', '{n} 秒'),
    artifactSwitch: pair('Switch artifact', '切换展品'),
    themeLabel: pair('Toggle dark mode', '切换深色模式'),
    voiceLabel: pair('Read-aloud voice', '朗读声音'),
    videoTitle: pair('Inventing the Airplane, Changing the World · Smithsonian', '发明飞机，改变世界 · 史密森学会'),
    videoReady: pair('If the player is unavailable, open the Smithsonian page or watch on YouTube.', '如果播放器无法打开，可以前往史密森学会页面或在 YouTube 观看。'),
    closeVideo: pair('Close video', '关闭视频'),
    pin: pair('Use this detail', '选用这条细节'),
    selected: pair('View in the comparison', '在对读稿中查看'),
    nasaPinned: pair('NASA detail added to the comparison.', '已把 NASA 的细节放进对读稿。'),
    libraryPinned: pair('Library detail added to the comparison.', '已把国会图书馆的细节放进对读稿。'),
    stopSpeech: pair('Stop reading', '停止朗读'),
    speechEnded: pair('Reading finished.', '朗读结束。'),
    speechStopped: pair('Reading stopped.', '已停止朗读。'),
    speechUnavailable: pair('Audio is unavailable. You can still read the text on this page.', '暂时无法播放语音。你可以继续阅读页面上的文字。'),
    quizStar: pair('★ Reading check complete', '★ 已完成阅读小测'),
    shared: pair('Both accounts report that Orville’s first flight lasted 12 seconds and covered 120 feet.', '两篇资料都写到：奥维尔的首次飞行持续 12 秒，飞了 120 英尺。'),
    draftReady: pair('Model inserted. Edit it to make the comparison your own.', '已填入示例。可以改写成你自己的对读稿。'),
    draftExists: pair('Your draft is here. Clear the box to start from the model.', '草稿还在。清空输入框后，就能填入示例。')
  };

  const records = {
    telegram: {
      time: pair('57 seconds', '57 秒'),
      context: pair('As received in Orville Wright’s telegram', '收报人收到的时长')
    },
    history: {
      time: pair('59 seconds', '59 秒'),
      context: pair('Fourth flight, as documented by NASA and the Library of Congress', 'NASA 和美国国会图书馆核实的第四次飞行时长')
    }
  };

  const quiz = [
    {
      q: pair('Which fact do both accounts report about Orville’s first flight?', '关于奥维尔的首次飞行，两篇资料都写了哪条事实？'),
      options: [pair('It lasted 12 seconds and covered 120 feet.', '飞行持续 12 秒，飞了 120 英尺。'), pair('It lasted 59 seconds and covered 852 feet.', '飞行持续 59 秒，飞了 852 英尺。'), pair('It took place on the Moon in 1969.', '飞行发生在 1969 年的月球上。'), pair('It was the last flight that day.', '这是当天最后一次飞行。')],
      answer: 0,
      explain: pair('Both sources give 12 seconds and 120 feet for the first flight. The longer measurements describe the fourth flight.', '两篇都用 12 秒、120 英尺记录首次飞行。59 秒、852 英尺说的是第四次飞行。')
    },
    {
      q: pair('Which phrase best describes NASA’s perspective?', '哪一项最能概括 NASA 的说明视角？'),
      options: [pair('How a photographer set up a camera', '摄影者怎样架好相机'), pair('A brief flight as a turning point in the history of flight', '把短短一次飞行放在整个飞行史里看作转折点'), pair('An inventory of every item in the Wright collection', '把莱特文献馆藏逐件列成清单'), pair('A set of directions for sending telegrams', '介绍发电报的步骤')],
      answer: 1,
      explain: pair('NASA describes the first flight as a breakthrough in controlled, powered flight. It also notes that Armstrong later took pieces of the plane to the Moon.', 'NASA 把首飞写成可控动力飞行的突破，还提到阿姆斯特朗后来把飞机的材料带上了月球。')
    },
    {
      q: pair('Why does the Library’s account describe the camera setup?', '国会图书馆为什么介绍相机是怎样架起来的？'),
      options: [pair('To show how the plane’s engine worked', '解释飞机的发动机怎样工作'), pair('To calculate the distance flown', '算出飞行距离'), pair('To help visitors trace how the photograph was made', '帮助访客弄清这张照片的来历'), pair('To explain why Apollo astronauts went to the Moon', '解释阿波罗宇航员为什么登月')],
      answer: 2,
      explain: pair('Knowing who set up the camera and who took the picture tells readers how this evidence was created.', '知道谁架起相机、谁按下快门，读者就能明白这份影像证据是怎样留下来的。')
    },
    {
      q: pair('NASA explains the plane’s controls. The Library explains who took the photograph. What does that difference show?', 'NASA 介绍操纵装置，图书馆介绍谁拍了照片。这种不同说明了什么？'),
      options: [pair('The two accounts describe different flights.', '两篇写的是不同的飞行。'), pair('The photograph disproves NASA’s account.', '照片推翻了 NASA 的说法。'), pair('One account has to be wrong.', '其中一篇一定有错。'), pair('The writers select details for different purposes.', '作者根据不同的写作目的选取了不同的细节。')],
      answer: 3,
      explain: pair('The camera and controls can both be part of the same story. The difference is in what each source emphasizes.', '相机和操纵装置都可以出现在同一个故事里。不同的是两篇各自突出了什么。')
    },
    {
      q: pair('Which pair of claims conflicts about the same flight?', '哪一组说法对同一次飞行给出了矛盾的记录？'),
      options: [pair('The first flight lasted 12 seconds. The fourth lasted 59.', '第一次持续 12 秒，第四次持续 59 秒。'), pair('The fourth flight lasted 57 seconds. The fourth flight lasted 59 seconds.', '第四次持续 57 秒。第四次持续 59 秒。'), pair('The Flyer flew near Kitty Hawk. Daniels photographed the Flyer.', '飞机在基蒂霍克附近飞行。丹尼尔斯拍下了飞机。'), pair('Orville kept a diary. The brothers sent a telegram.', '奥维尔写了日记。兄弟俩发了电报。')],
      answer: 1,
      explain: pair('The times measure the same flight in the same units. The Library traces 57 seconds to an error in telegraph transmission.', '两个数字用同一单位记录同一次飞行。图书馆指出，57 秒是电报传递过程中出现的错误。')
    },
    {
      q: pair('Which comparison uses evidence from both sources?', '哪一段比较用到了两份资料里的证据？'),
      options: [pair('NASA mentions the Moon. The Library is different.', 'NASA 提到月球。图书馆的写法不同。'), pair('The Library has old documents. Both accounts are interesting.', '图书馆有历史文献。两篇都很有意思。'), pair('NASA uses the Moon connection to show a legacy. The Library uses Orville’s diary to show how the flights were recorded.', 'NASA 借登月说明首飞的长远影响。图书馆借奥维尔的日记说明试飞是怎样记录下来的。'), pair('NASA and the Library tell the story in the same way.', 'NASA 和图书馆用了相同的方式讲述这件事。')],
      answer: 2,
      explain: pair('The comparison names both sources, gives a specific detail from each, and explains what each detail does.', '这一段点明了两份资料的出处，各举一个具体细节，还解释了每个细节有什么作用。')
    },
    {
      q: pair('Why does the Library point out the matter-of-fact tone of Orville’s diary?', '图书馆为什么指出奥维尔的日记语气平实？'),
      options: [pair('It shows his attention to recording what happened.', '这体现了他重视如实记录经过。'), pair('It shows that the diary was a speech.', '这说明日记是一篇演讲稿。'), pair('It proves that every number in every record is correct.', '这证明所有记录里的数字都准确。'), pair('It shows he wrote the diary many years later.', '这说明他是多年以后才写的日记。')],
      answer: 0,
      explain: pair('The tone helps readers understand Orville’s approach to the record. Readers can still check the details against other evidence.', '语气能帮助读者理解奥维尔怎样记录这件事。具体细节还可以用其他证据来核对。')
    },
    {
      q: pair('Two accounts describe the opening of a new bridge. One gives load-test numbers. The other shares a worker’s diary. What comparison fits?', '两篇资料都写一座新桥通车。一篇给出载重测试数据，另一篇展示一位工人的日记。哪一项比较贴切？'),
      options: [pair('They must be talking about different bridges.', '两篇说的一定是不同的桥。'), pair('A diary cancels out measured data.', '有了日记，测量数据就作废了。'), pair('Their topic is different because they use different evidence.', '用的证据不同，话题也就不同。'), pair('They share a topic. One emphasizes engineering, and the other emphasizes a participant’s experience.', '话题相同。一篇突出工程如何验证，另一篇突出参与者的经历。')],
      answer: 3,
      explain: pair('Both accounts cover the opening. The evidence each author chooses directs readers’ attention to a different part of the story.', '两篇都写新桥通车。各自选取的证据，把读者的注意力引向了同一件事的不同方面。')
    }
  ];

  let momentIndex = 1;
  let view = 'both';
  let record = 'telegram';
  const choices = { nasa: 3, library: 3 };
  const drafts = { en: '', zh: '' };
  const stops = [];
  let videoFrame;
  const set = (target, words) => { $(target).textContent = L(words); };
  const sentenceJoin = words => words.map(L).join(Lab.lang === 'zh' ? '' : ' ');

  const comparisonWords = () => {
    const nasa = moments[choices.nasa].nasa;
    const library = moments[choices.library].library;
    return { nasa, library, why: [nasa.reason, library.reason] };
  };
  function modelWords() {
    const { nasa, library, why } = comparisonWords();
    return [copy.shared, nasa.sentence, library.sentence, ...why];
  }

  function renderComparison() {
    const { nasa, library, why } = comparisonWords();
    sources.forEach(source => { $('#' + source + '-choice').value = choices[source]; });
    set('#strip-fact', copy.shared);
    set('#strip-nasa', nasa.sentence);
    set('#strip-library', library.sentence);
    set('#strip-why', sentenceJoin(why));
    $('#strip-why').dataset.readPara = JSON.stringify(why.map(L));
    const model = $('#model-paragraph');
    const words = modelWords();
    model.textContent = sentenceJoin(words);
    model.dataset.readPara = JSON.stringify(words.map(L));
  }

  function renderPins() {
    for (const source of sources) {
      const selected = choices[source] === momentIndex;
      const button = $('#' + source + '-pin');
      button.dataset.selected = String(selected);
      set('#' + source + '-pin', selected ? copy.selected : copy.pin);
    }
  }

  function renderMoment() {
    const moment = moments[momentIndex];
    const range = $('#time-range');
    range.value = momentIndex;
    range.setAttribute('aria-valuetext', L(moment.stop));
    stops.forEach((button, index) => {
      if (index === momentIndex) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    set('#moment-number', moment.number);
    set('#moment-title', moment.title);
    set('#moment-fact', moment.fact);
    for (const source of sources) {
      set('#' + source + '-passage', moment[source].text);
      set('#' + source + '-emphasis', moment[source].focus);
    }
    set('#compare-title', moment.noteTitle);
    set('#compare-text', moment.note);
    renderPins();
  }

  function updateView(value) {
    view = value;
    $('#accounts').dataset.view = view;
    $$('[data-view]', $('.view-controls')).forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    });
    sources.forEach(source => { $('#' + source + '-account').hidden = view !== 'both' && view !== source; });
  }

  function renderRecord() {
    const item = records[record];
    $('.telegram-scan').dataset.record = record;
    $$('[data-record]', $('.record-controls')).forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.record === record));
    });
    set('#record-time', item.time);
    set('#record-context', item.context);
  }

  const coverage = n => L(copy.photoCoverage).replace('{n}', n);
  const elapsed = n => L(copy.elapsed).replace('{n}', n);
  let split = 44;
  function renderReveal() {
    const viewer = $('#reveal');
    const percentage = Math.round(split);
    const range = $('#reveal-range');
    viewer.style.setProperty('--split', split + '%');
    viewer.dataset.edge = percentage > 68 ? 'photo' : percentage < 28 ? 'diary' : 'middle';
    const label = coverage(percentage);
    if (range.valueAsNumber !== percentage) range.value = percentage;
    if (range.getAttribute('aria-valuetext') !== label) range.setAttribute('aria-valuetext', label);
    const output = $('#reveal-value');
    if (output.textContent !== label) output.textContent = label;
  }

  function connectViewer() {
    const range = $('#reveal-range');
    const viewer = $('#reveal');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let frame;
    const cancelIntro = () => cancelAnimationFrame(frame);
    function playReveal() {
      cancelIntro();
      if (reduce.matches) {
        split = split > 50 ? 0 : 100;
        renderReveal();
        return;
      }
      split = 100;
      renderReveal();
      const start = performance.now();
      function revealDiary(now) {
        const progress = Math.min(1, Math.max(0, (now - start - 700) / 1700));
        split = 100 - 56 * (1 - (1 - progress) ** 3);
        renderReveal();
        if (progress < 1) frame = requestAnimationFrame(revealDiary);
      }
      frame = requestAnimationFrame(revealDiary);
    }

    const replay = $('#reveal-replay');
    const updateReplay = () => {
      replay.textContent = reduce.matches ? L(copy.artifactSwitch) : replay.dataset[Lab.lang];
    };
    replay.addEventListener('click', playReveal);
    range.addEventListener('focus', cancelIntro);
    range.addEventListener('pointerdown', cancelIntro);
    range.addEventListener('input', () => { split = Number(range.value); renderReveal(); });
    let startingX = 0;
    function followPointer(event) {
      const box = viewer.getBoundingClientRect();
      split = Math.min(100, Math.max(0, (event.clientX - box.left) / box.width * 100));
      renderReveal();
    }
    viewer.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      cancelIntro();
      startingX = event.clientX;
      viewer.setPointerCapture(event.pointerId);
    });
    viewer.addEventListener('pointermove', event => {
      if (viewer.hasPointerCapture(event.pointerId) && Math.abs(event.clientX - startingX) > 4) followPointer(event);
    });
    viewer.addEventListener('pointerup', event => {
      if (viewer.hasPointerCapture(event.pointerId)) followPointer(event);
    });
    reduce.addEventListener('change', event => {
      if (event.matches) cancelIntro();
      updateReplay();
    });
    Lab.onLang(() => {
      if (replay.dataset.en) updateReplay();
    });
    if (!reduce.matches) playReveal();
  }

  Lab.ready(() => {
    const draft = $('#draft-text');
    const status = $('#pin-status');
    const duration = $('#duration-range');
    function renderDuration() {
      const time = duration.valueAsNumber;
      $('.duration-chart').style.setProperty('--elapsed', time / 59);
      $('.first-track').style.setProperty('--first-elapsed', Math.min(1, time / 12));
      duration.setAttribute('aria-valuetext', elapsed(time));
      set('#duration-value', elapsed(time));
    }
    duration.addEventListener('input', renderDuration);
    const readers = [
      { button: $('#read-pair'), status: $('#pair-speech-status') },
      { button: $('#read-model'), status: $('#speech-status') }
    ];
    let reading;
    function finishReading(text) {
      if (!reading) return;
      const { button, status } = reading.reader;
      reading = null;
      button.textContent = button.dataset[Lab.lang];
      status.textContent = L(text);
    }
    function stopReading() {
      if (!reading) return;
      finishReading(copy.speechStopped);
      Lab.stopSpeech();
    }
    function say(reader, words) {
      if (reading?.reader === reader) {
        stopReading();
        return;
      }
      stopReading();
      const current = { reader };
      reading = current;
      reader.button.textContent = L(copy.stopSpeech);
      reader.status.textContent = '';
      const lang = Lab.lang;
      const clips = words.map(L);
      let index = 0;
      function next(ok) {
        if (reading !== current) return;
        if (ok === false) finishReading(copy.speechUnavailable);
        else if (index === clips.length) finishReading(copy.speechEnded);
        else if (!Lab.speak(clips[index++], { lang, inner: true, onend: next })) finishReading(copy.speechUnavailable);
      }
      next(true);
    }
    const setMoment = index => {
      if (reading?.reader === readers[0]) stopReading();
      momentIndex = index;
      renderMoment();
    };

    moments.forEach((moment, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.addEventListener('click', () => setMoment(index));
      $('#time-stops').append(button);
      stops.push(button);
    });
    $('#time-range').addEventListener('input', event => setMoment(event.target.valueAsNumber));
    $$('button[data-view]').forEach(button => {
      button.addEventListener('click', () => {
        if (reading?.reader === readers[0]) stopReading();
        updateView(button.dataset.view);
      });
    });
    $$('button[data-record]').forEach(button => {
      button.addEventListener('click', () => {
        record = button.dataset.record;
        renderRecord();
      });
    });
    const comparisonHeading = $('#comparison-heading');
    function viewComparison() {
      comparisonHeading.focus({ preventScroll: true });
      $('#comparison').scrollIntoView();
    }
    $('#see-comparison').addEventListener('click', event => {
      event.preventDefault();
      viewComparison();
    });
    let pinnedSource;
    for (const source of sources) {
      const select = $('#' + source + '-choice');
      moments.forEach((moment, index) => select.add(new Option(L(moment[source].pick), index)));
      select.addEventListener('change', () => {
        if (reading?.reader === readers[1]) stopReading();
        choices[source] = Number(select.value);
        renderComparison();
        renderPins();
        pinnedSource = undefined;
        status.textContent = '';
        $('#see-comparison').hidden = true;
      });
      $('#' + source + '-pin').addEventListener('click', () => {
        if (choices[source] === momentIndex) {
          viewComparison();
          return;
        }
        if (reading?.reader === readers[1]) stopReading();
        choices[source] = momentIndex;
        renderComparison();
        renderPins();
        pinnedSource = source;
        status.textContent = L(copy[pinnedSource + 'Pinned']);
        $('#see-comparison').hidden = false;
      });
    }
    $('#read-pair').addEventListener('click', () => {
      const moment = moments[momentIndex];
      const chosenSources = view === 'both' ? sources : [view];
      const passages = chosenSources.flatMap(source => [
        pair($('#' + source + '-title').dataset.en, $('#' + source + '-title').dataset.zh),
        moment[source].text, moment[source].focus
      ]);
      say(readers[0], [moment.fact, ...passages, moment.note]);
    });
    $('#read-model').addEventListener('click', () => say(readers[1], modelWords()));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') stopReading();
    });
    draft.addEventListener('input', () => {
      drafts[Lab.lang] = draft.value;
      set('#draft-message', '');
    });
    $('#start-draft').addEventListener('click', () => {
      if (draft.value.trim()) {
        set('#draft-message', copy.draftExists);
      } else {
        drafts[Lab.lang] = sentenceJoin(modelWords());
        draft.value = drafts[Lab.lang];
        set('#draft-message', copy.draftReady);
      }
      draft.focus();
    });
    const launch = $('#video-launch');
    const player = $('#video-player');
    const closeVideo = document.createElement('button');
    closeVideo.type = 'button';
    closeVideo.className = 'flight-button';
    closeVideo.addEventListener('click', () => {
      player.replaceChildren();
      player.hidden = true;
      videoFrame = undefined;
      launch.hidden = false;
      set('#video-status', '');
      launch.focus();
    });
    launch.addEventListener('click', () => {
      videoFrame = document.createElement('iframe');
      videoFrame.title = L(copy.videoTitle);
      videoFrame.src = 'https://www.youtube-nocookie.com/embed/oBnjeBEsvtA?autoplay=1&rel=0&cc_load_policy=1&cc_lang_pref=en&hl=' + (Lab.lang === 'zh' ? 'zh-CN' : 'en');
      videoFrame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      videoFrame.allowFullscreen = true;
      closeVideo.textContent = L(copy.closeVideo);
      launch.hidden = true;
      player.replaceChildren(closeVideo, videoFrame);
      player.hidden = false;
      set('#video-status', copy.videoReady);
      closeVideo.focus();
    });

    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const question = $('.qtext', quizHost);
    const nextQuestion = $('.qnext', quizHost);
    question.tabIndex = -1;
    $('.feedback', quizHost).setAttribute('role', 'status');
    const star = document.createElement('p');
    star.className = 'quiz-star';
    star.hidden = true;
    quizHost.append(star);
    // The lesson’s bilingual curriculum note already covers the catalog’s textbook reference.
    $('.lab-footer > p')?.remove();
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt')) nextQuestion.focus();
      if (event.target === nextQuestion) {
        star.hidden = Boolean($('.opt', quizHost));
        question.focus();
      }
    });
    Lab.onLang(() => {
      reading = null;
      readers.forEach(reader => { reader.status.textContent = ''; });
      const momentLabels = moments.map(moment => L(moment.stop));
      stops.forEach((button, index) => { button.textContent = momentLabels[index]; });
      sources.forEach(source => {
        const options = $('#' + source + '-choice').options;
        moments.forEach((moment, index) => { options[index].text = L(moment[source].pick); });
      });
      $('.view-controls').setAttribute('aria-label', L(copy.viewLabel));
      $('.record-controls').setAttribute('aria-label', L(copy.recordLabel));
      for (const [selector, label] of [['.lab-voice', copy.voiceLabel], ['.lab-theme', copy.themeLabel]]) {
        const control = $(selector);
        control.title = L(label);
        control.setAttribute('aria-label', L(label));
      }
      for (const link of $$('.lab-nav :is(.home, .crumb > a)')) {
        link.setAttribute('aria-label', $('span', link).textContent);
      }
      $('#flight-photo').alt = L(copy.flightAlt);
      $('#diary-photo').alt = L(copy.diaryAlt);
      $('#telegram-photo').alt = L(copy.telegramAlt);
      if (videoFrame) {
        videoFrame.title = L(copy.videoTitle);
        closeVideo.textContent = L(copy.closeVideo);
        set('#video-status', copy.videoReady);
      }
      star.textContent = L(copy.quizStar);
      draft.value = drafts[Lab.lang];
      set('#draft-message', '');
      status.textContent = pinnedSource ? L(copy[pinnedSource + 'Pinned']) : '';
      renderReveal();
      renderMoment();
      renderRecord();
      renderComparison();
      renderDuration();
    });
    connectViewer();
  });

  const momentTexts = moments.flatMap(moment => [
    moment.stop, moment.number, moment.title, moment.fact, moment.noteTitle, moment.note,
    ...sources.flatMap(source => Object.values(moment[source]))
  ]);
  Lab.readAll(() => {
    // The shared block reader skips controls and content inside closed panels.
    const staticText = $$(':is(.flight-hero, main) :is([data-zh], [data-zh-html], [data-zh-placeholder])').map(node => {
      const { zh, zhHtml, zhPlaceholder, en, enHtml, enPh } = node.dataset;
      return Lab.lang === 'zh' ? zh ?? zhHtml ?? zhPlaceholder : en ?? enHtml ?? enPh;
    });
    const recordTexts = Object.values(records).flatMap(Object.values);
    const dynamic = [...Object.values(copy).filter(item => item !== copy.photoCoverage && item !== copy.elapsed), ...momentTexts, ...recordTexts];
    const percentages = Array.from({ length: 101 }, (_, value) => coverage(value));
    const durations = Array.from({ length: 60 }, (_, value) => elapsed(value));
    const sectionLinks = $$('main [data-nav]').map(node => Lab.lang === 'zh' ? node.dataset.navZh : node.dataset.nav);
    return [...staticText, ...dynamic.map(L), ...percentages, ...durations, ...sectionLinks]
      .map(value => [Lab.speechNorm(value), Lab.lang]);
  });
  Lab.registerPool(() => {
    // Lab.quiz registers question blocks. The changing counters and feedback are outside those blocks.
    const lang = Lab.lang;
    const total = quiz.length;
    const texts = [L(pair('Correct!', '答对了！')), L(pair('Next question', '下一题')), L(pair('Play again', '再来一轮'))];
    quiz.forEach((question, index) => {
      texts.push(L(pair(`Question ${index + 1} of ${total}`, `第 ${index + 1} 题 / 共 ${total} 题`)));
      texts.push(L(pair('Not quite. Answer: ', '不对，正确答案：')) + L(question.options[question.answer]));
    });
    for (let score = 0; score <= total; score++) {
      texts.push(L(pair(`Finished! You got ${score} of ${total} right.`, `完成！你答对了 ${score} / ${total} 题。`)));
    }
    return texts.map(value => [value, lang]);
  });
})();
