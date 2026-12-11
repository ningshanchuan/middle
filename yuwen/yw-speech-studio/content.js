/* Each script card has three independently timed segments. */
window.SpeechLesson = (() => {
  const pair = (en, zh) => ({en, zh});
  const card = (en, zh) => en.map((text, index) => pair(text, zh[index]));
  const roles = {
    hook: pair('Hook', '开头'),
    point: pair('Main point', '要点'),
    example: pair('Example', '例子'),
    close: pair('Close', '结尾'),
  };
  const scripts = {
    familiesHook: card(
      ['Take a look at this little paper bird.', 'It fits in my hand.', 'Keep your eyes on the wall while I move it toward the lamp.'],
      ['请看我手里这只小纸鸟。', '它还没有我的手掌大。', '接下来，我把它往灯那边移。大家看墙上。']
    ),
    guidesHook: card(
      ['Start your tour with a little paper bird.', 'Let visitors see how small it is.', 'Then turn their attention to the wall as you move the bird toward the lamp.'],
      ['带大家参观时，可以先拿出一只小纸鸟。', '先让参观者看看它有多小。', '再把纸鸟移近灯，请大家把目光转向墙面。']
    ),
    point: card(
      ['The bird stays the same size.', 'Its shadow can grow.', 'Changing the bird’s distance from the lamp changes how much of the wall sits in shadow.'],
      ['纸鸟本身还是那么大。', '它的影子却可以变大。', '纸鸟离灯的距离变了，墙上被遮住光的地方也就变了。']
    ),
    dense: card(
      ['Watch the wall as I move the bird.', 'When the distance between the lamp and bird decreases, the part of the wall where the bird blocks light grows larger.', 'The shadow now stretches wider than my arms.'],
      ['我移动纸鸟的时候，大家看墙上。', '光源与纸鸟之间的距离缩短时，墙面上因纸鸟遮挡光线而形成的投影面积会随之增大。', '现在，影子比我张开双臂还宽。']
    ),
    clear: card(
      ['Watch the wall as I move the bird.', 'I move the bird toward the lamp. Its shadow gets bigger.', 'The shadow now stretches wider than my arms.'],
      ['我移动纸鸟的时候，大家看墙上。', '我把纸鸟移近灯。它的影子变大了。', '现在，影子比我张开双臂还宽。']
    ),
    familiesClose: card(
      ['You can try this at the next station.', 'Move the bird a little at a time.', 'Tell the person beside you what you see on the wall.'],
      ['到了下一个体验台，你也可以试一试。', '每次把纸鸟挪一点。', '再和身边的人说说，你在墙上看到了什么。']
    ),
    guidesClose: card(
      ['Now hand the bird to a visitor.', 'Invite them to move it a little at a time.', 'Ask them to describe what changes on the wall. Give them a moment to look.'],
      ['现在，把纸鸟交给一位参观者。', '请他们每次只挪动一点。', '留一点时间让他们观察，再请他们说说墙上发生了什么变化。']
    ),
  };

  const archive = [
    {start: 0, text: pair('We choose to go to the Moon.', '我们选择登月。'), cue: pair('The goal, in one short line', '用一句短句说出目标'), beat: pair('Goal', '目标')},
    {start: 2.17, text: pair('[Applause]', '［掌声］'), cue: pair('The speaker pauses. The audience applauds.', '演讲者停顿。听众鼓掌。'), beat: pair('Pause', '停顿')},
    {start: 8.08, text: pair('We choose to go to the Moon in this decade and do the other things,', '我们选择在这个十年结束前登月，并完成其他任务，'), cue: pair('The goal returns with a deadline', '重复目标，加上期限'), emphasis: pair('in this decade', '这个十年结束前'), beat: pair('Deadline', '期限')},
    {start: 12.64, text: pair('not because they are easy,', '并非因为这些事容易，'), cue: pair('Listen to “easy”', '留意“容易”'), emphasis: pair('easy', '容易'), beat: pair('Easy', '容易')},
    {start: 14.62, text: pair('but because they are hard.', '而是因为这些事难。'), cue: pair('“Hard” lands after “easy”', '“难”和前面的“容易”形成对照'), emphasis: pair('hard', '难'), beat: pair('Hard', '难')},
  ];

  const labels = {
    archiveSilent: pair('Silent preview. Play audio to hear the original English recording.', '正在静音预览。点“播放录音”可听英语原声。'),
    archiveReady: pair('Original English audio. Drag the slider or use the arrow keys.', '英语原声。拖动滑块，或用方向键调整。'),
    archivePlaying: pair('Playing the original English recording.', '正在播放英语原声。'),
    archiveLoading: pair('Opening the original recording…', '正在加载档案录音……'),
    archiveEnd: pair('End of the excerpt. Replay or choose a line below.', '片段结束。可以重播，或选一处跳转。'),
    previewStart: pair('Silent preview', '静音预览'),
    previewPause: pair('Pause silent preview', '暂停静音预览'),
    archiveBeats: pair('Speech beats', '演讲片段'),
    bridgeScript: pair('Example bridge talk', '桥梁导览示例'),
    archiveError: pair('Audio is unavailable. The transcript and archive video are below.', '暂时无法播放录音。下方有文字稿和档案视频。'),
    archivePaused: pair('Audio paused · Use Play to continue.', '录音已暂停。点“播放录音”继续。'),
    archivePlay: pair('▶ Play audio', '▶ 播放录音'),
    archivePause: pair('Ⅱ Pause audio', 'Ⅱ 暂停录音'),
    stagePlay: pair('▶ Rehearse', '▶ 开始试讲'),
    stagePause: pair('Ⅱ Pause', 'Ⅱ 暂停'),
    soundOn: pair('Sound on', '声音已开'),
    soundOff: pair('Sound off', '声音已关'),
    stagePreview: pair('Selected phrase. Start the rehearsal to hear the full talk.', '这是选中的小段。开始试讲就能听到全文。'),
    stageSilent: pair('Silent rehearsal', '静音试讲'),
    stageSpeaking: pair('Speaking', '正在讲述'),
    stagePaused: pair('Paused. Rehearse to continue from here.', '已暂停。点“开始试讲”可从这里继续。'),
    stageHolding: pair('Pause · give the idea time to land.', '停一下，让听众想一想。'),
    stageStressed: pair('Emphasis · give this phrase extra weight.', '重读这一小段，突出意思。'),
    stageDone: pair('★ Take finished. Try one change and listen again.', '★ 试讲结束。改一处，再听一次。'),
    stageLoading: pair('Loading the rehearsal voice…', '正在加载试讲声音……'),
    stageError: pair('Voice audio is unavailable. Captions and timing still play.', '暂时无法播放试讲声音。仍可观看字幕和停顿。'),
    purposeFamilies: pair('Purpose · Help new visitors see how moving the bird changes its shadow.', '目的：让第一次参观的人看懂，纸鸟一动，影子也会变。'),
    purposeGuides: pair('Purpose · Show guides how to lead a hands-on shadow demo.', '目的：给讲解员示范怎样带大家动手看影子。'),
    visualMotion: pair('The model makes the change visible at the moment you explain it.', '讲到变化时，就能在示意图里看见它。'),
    visualPoster: pair('The poster shows what else is on. The shadow change is harder to picture here.', '海报能介绍其他活动。听众得自己想象影子的变化。'),
    visualNone: pair('Give listeners a clear description of what changes on the wall.', '用一句具体的话，让听众想象墙上发生了什么。'),
    shadowCaption: pair('Lamp, paper bird, wall. Move the bird toward the lamp and watch the shadow grow.', '灯、纸鸟、墙。把纸鸟移近灯，看影子渐渐变大。'),
    posterCaption: pair('The museum poster lists other exhibits.', '活动海报介绍博物馆的其他展览。'),
    emptyCaption: pair('The stage is clear. The words carry the demonstration.', '展台上没有配图。请用语言说清演示过程。'),
    shadowFar: pair('Farther · smaller shadow', '离灯较远 · 影子较小'),
    shadowMiddle: pair('Halfway · larger shadow', '移到中间 · 影子变大'),
    shadowNear: pair('Nearer · largest shadow', '离灯最近 · 影子最大'),
    bridgeNoLoad: pair('0 weights · The beam is straight.', '0 块 · 横梁平直。'),
    bridgeOne: pair('1 weight · The middle dips a little.', '1 块 · 横梁中间略向下弯。'),
    bridgeTwo: pair('2 weights · The middle dips farther.', '2 块 · 横梁中间弯得更明显。'),
    bridgeThree: pair('3 weights · The bend is easiest to see.', '3 块 · 此时最容易看出横梁弯曲。'),
    pauseAdd: pair('+ Pause after phrase', '+ 句后加停顿'),
    pauseOn: pair('✓ Pause marked', '✓ 已标停顿'),
    stressAdd: pair('+ Emphasize phrase', '+ 加重音'),
    stressOn: pair('✓ Emphasis marked', '✓ 已标重音'),
    rewriteClear: pair('Split the dense line', '拆开长句'),
    rewriteDense: pair('Restore the dense line', '换回长句'),
    tipClear: pair('The action comes first. The result gets a sentence of its own.', '先说做了什么，再单独用一句说结果。'),
    tipDense: pair('The action and result share a long sentence in the example.', '例子里，动作和结果挤在同一个长句里。'),
    compareSaved: pair('Open saved take', '打开已存的一版'),
    compareCurrent: pair('Back to my edits', '回到正在修改的一版'),
    viewingSaved: pair('Saved take · Play it, then return to your edits.', '正在查看已存的一版。试听后可以回到修改中的讲稿。'),
    viewingCurrent: pair('Edited take · Your saved take is ready to compare.', '正在查看修改中的一版。已存的一版可以随时打开对照。'),
    takeSaved: pair('Take saved. Make a change and hear the difference.', '已存下这一版。改一处，听听有什么变化。'),
    moved: pair('Card moved. Rehearse to hear the new order.', '卡片已挪动。试讲时听听新的顺序。'),
    earlier: pair('Move earlier', '往前移'),
    later: pair('Move later', '往后移'),
    riceAlt: pair('John F. Kennedy smiling at Rice Stadium', '约翰·肯尼迪在莱斯大学体育场面带微笑'),
    copyAlt: pair('Typewritten page with handwritten changes from Kennedy’s reading copy', '肯尼迪朗读用的讲稿，上面有手写改动'),
  };

  function question(en, zh, options, explain) {
    return {q: pair(en, zh), options: options.map(([a, b]) => pair(a, b)), answer: 0, explain: pair(...explain)};
  }
  const questions = [
    question('First-time visitors stop at the shadow exhibit. Which purpose fits that audience?',
      '第一次来的参观者停在影子展台前。哪个演讲目的最适合这些听众？',
      [['Help them see how moving the bird changes its shadow.', '让他们看懂纸鸟一动，影子怎样变。'],
       ['Train them to lead a full museum tour.', '训练他们带领博物馆全程导览。'],
       ['Read out every event on the museum calendar.', '逐条读出博物馆的活动日程。']],
      ['A person new to the exhibit needs one idea they can see right away.', '刚到展台的听众需要一个能当场看懂的要点。']),
    question('Which plan helps listeners follow the exhibit talk?', '哪个顺序能让听众更容易跟上这段导览？',
      [['Show the bird, name the idea, demonstrate, invite a try.', '展示纸鸟，说出要点，现场演示，邀请体验。'],
       ['Invite a try, say goodbye, then introduce the bird.', '先邀请体验，说再见，最后才介绍纸鸟。'],
       ['Read the event calendar, repeat the calendar, then show the bird.', '先读活动日程，重复一遍，再拿出纸鸟。']],
      ['The hook draws attention. The example shows what the main point means, and the close gives a next step.', '开头吸引注意，要点说清意思，例子把意思演出来，结尾给出下一步。']),
    question('Which line is easiest to follow by ear?', '下面哪句话最容易一听就懂？',
      [['I move the bird closer to the lamp. Its shadow grows.', '我把纸鸟移近灯。它的影子变大了。'],
       ['A reduction in source-to-object distance produces an enlargement in the projected figure.', '光源与物体间距的缩减会引起投影图形面积的增大。'],
       ['This thing causes that effect over there.', '这个东西会在那儿引起那种变化。']],
      ['A concrete action comes first. A second sentence names the result.', '先说具体动作，再另起一句说结果。']),
    question('Where could you pause to make the result stand out?', '想让结果更醒目，可以在哪里停一下？',
      [['After “Watch the wall,” just before showing the result.', '说完“看墙上”，展示结果之前。'],
       ['Right between “paper” and “bird” every time.', '每次说“纸鸟”时，都在“纸”和“鸟”之间停。'],
       ['For an equally long time after every word.', '每个词后面都停一样长的时间。']],
      ['A pause at a natural phrase boundary helps listeners anticipate what comes next.', '在一句话或一小段话说完时停一下，听众更容易留意接下来要发生的事。']),
    question('You emphasize “hard” in “not because they are easy, but because they are hard.” What changes?',
      '在“不是因为容易，而是因为难”中重读“难”，有什么效果？',
      [['The contrast becomes easier to hear.', '前后意思的对照更容易听出来。'],
       ['The words change their order.', '词语的顺序变了。'],
       ['The crowd learns the exact date.', '听众知道了确切日期。']],
      ['Emphasis can give a key word extra weight through pace, pitch, or volume.', '重读时可以改变速度、音高或音量，让关键词更醒目。']),
    question('Which visual best supports the claim that distance changes the shadow?', '哪种配图最能说明距离会改变影子？',
      [['Two views of the same bird at different distances from the lamp.', '同一只纸鸟离灯远近不同的两幅图。'],
       ['A map of nearby cafés.', '附近咖啡馆的地图。'],
       ['A colorful poster for next month’s events.', '下个月的彩色活动海报。']],
      ['Keep the bird the same and show what changes as it moves.', '图里用同一只纸鸟，让听众看清它移动时发生了什么。']),
    question('Your listener remembers the bird but misses what changed. What should you revise first?',
      '听众记住了纸鸟，却没听清什么变了。可以先怎么改？',
      [['Say the result in its own sentence and try the talk again.', '把结果单独写成一句，再试讲一次。'],
       ['Add a second list of museum events.', '再加一份博物馆活动清单。'],
       ['Speak faster all the way through.', '把整段话说得更快。']],
      ['Listening back tells you where to revise. Compare two takes after changing one thing.', '听众的反馈能帮你找到该改的地方。改一处，再对比两次试讲。']),
    question('In the archive clip, what does the repeated Moon line add?', '在档案录音里，第二次说到登月时，新加了什么？',
      [['A deadline for the goal.', '实现目标的期限。'], ['Directions to the stadium.', '去体育场的路线。'], ['The names of the astronauts.', '宇航员的姓名。']],
      ['“In this decade” adds a time frame. Repetition brings the shared goal back into focus.', '“在这个十年内”给出了时间范围。重复把听众的注意力拉回到登月目标。']),
  ];
  return {pair, roles, scripts, archive, labels, questions};
})();
