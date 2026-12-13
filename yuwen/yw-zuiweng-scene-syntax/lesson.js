(() => {
  'use strict';
  const B = (en, zh) => ({ en, zh });
  const label = id => document.getElementById(id);
  const L = Lab.L;
  const source = (zh, en) => B(en, zh);
  const text = {
    pauseTour: B('Pause tour', '暂停游览'),
    resumeTour: B('Continue tour', '继续游览'),
    playTour: B('Play tour', '播放游览'),
    replayTour: B('Replay tour', '重播游览'),
    playScene: B('Play this scene', '播放本场景'),
    pauseScene: B('Pause scene', '暂停场景'),
    resumeScene: B('Continue scene', '继续播放'),
    innerCompare: B('Try a short pause', '试试句中短停'),
    closingCompare: B('Restore the scene ending', '恢复场景停顿'),
    listPause: B('Pause within the details', '描写中的短停'),
    labelPause: B('Pause before the scene name', '点明场景前的停顿'),
    closePause: B('Pause after the scene', '场景结束后的停顿'),
    listReason: B('More details follow. Keep the next phrase in the same scene.', '后面还有细节。下一句仍写同一个场景。'),
    labelReason: B('The next phrase names the scene described above.', '下一句点明上面整组描写的场景。'),
    closeReason: B('This phrase completes the scene. Pause here before moving on.', '这句收束了场景。读完稍停，再往下读。'),
    audioUnavailable: B('The reading voice is unavailable. The text and picture will keep moving together.', '当前无法播放朗读。文字和画面仍会同步播放。'),
    readerUnavailable: B('The reading voice is unavailable.', '当前无法播放朗读。'),
    putPause: B('Pause after', '在这句后停顿'),
    placeDivider: B('Mark a scene break after', '把场景分界线放在这句后'),
    pick: B('Tap a detail to show or hide it in the picture and caption.', '点选细节，看看图和说明怎样一起变。'),
    empty: B('Choose a detail to begin.', '先选一处细节。'),
    showEnding: B('Show the author’s ending', '看原文怎样收束'),
    hideEnding: B('Hide the author’s ending', '收起原文的结句'),
    clear: B('Clear details', '清空细节'),
    restoreDetails: B('Restore details', '恢复细节'),
    readOriginal: B('Read the original', '朗读原文'),
    readEnding: B('Read the ending in Chinese', '读结尾原文'),
    stopReading: B('Stop reading', '停止朗读'),
    translation: B('English translation', '现代汉语译文'),
    words: B('Words in this paragraph', '本段词语'),
    particles: B('Particles', '虚词'),
    detailExample: B('Elders and children keep passing by.', '伛偻提携，往来而不绝者，'),
    labelExample: B('Chuzhou’s people are out.', '滁人游也。'),
    photoAlt: B('Raised roof corners above the columns of Zuiweng Pavilion', '醉翁亭的立柱和向上翘起的檐角'),
    photoCredit: B('Photo by Zhou Guanhuai. Wikimedia Commons. CC BY-SA 4.0.', '图片作者 Zhou Guanhuai。维基共享资源。CC BY-SA 4.0。')
  };

  const scenes = [
    {
      title: B('On the path', '滁人游'),
      cues: [B('Singing and resting', '有人唱歌，有人歇脚'), B('A call from the front', '前面的人呼喊'), B('A reply from behind', '后面的人应答'), B('Elders and children', '老少来往')],
      phrases: [
        source('至于负者歌于途，行者休于树，', 'Some sing as they carry loads. Others rest under trees.'),
        source('前者呼，', 'Those in front call.'),
        source('后者应，', 'Those behind answer.'),
        source('伛偻提携，往来而不绝者，', 'Elders and children keep passing by.'),
        source('滁人游也。', 'Chuzhou’s people are out for the day.')
      ]
    },
    {
      title: B('The feast', '太守宴'),
      cues: [B('Fish from the stream', '溪边捕鱼'), B('Wine from the spring', '用泉水酿酒'), B('Food on the table', '野味野菜摆上桌')],
      phrases: [
        source('临溪而渔，溪深而鱼肥，', 'They fish by the stream. The water is deep and the fish are plump.'),
        source('酿泉为酒，泉香而酒洌，', 'They make wine with fragrant spring water. The wine is clear.'),
        source('山肴野蔌，杂然而前陈者，', 'Game and wild greens are laid out before them.'),
        source('太守宴也。', 'This is the governor’s feast.')
      ]
    },
    {
      title: B('The guests', '众宾欢'),
      cues: [B('An arrow lands in the jar', '投箭入壶'), B('A board game', '下棋的人赢了'), B('Cups and voices', '酒杯交错，宾客喧笑')],
      phrases: [
        source('宴酣之乐，非丝非竹，射者中，', 'The fun needs no music. An arrow lands in the jar.'),
        source('弈者胜，', 'A player wins a board game.'),
        source('觥筹交错，起坐而喧哗者，', 'Cups and tally sticks pass around. People stand, sit and talk loudly.'),
        source('众宾欢也。', 'The guests are enjoying themselves.')
      ]
    },
    {
      title: B('The governor', '太守醉'),
      cues: [B('An old face and white hair', '苍老的面容和白发'), B('Tipsy among the guests', '醉醺醺地坐在众人中间')],
      phrases: [
        source('苍颜白发，', 'An old face and white hair.'),
        source('颓然乎其间者，', 'A tipsy man sits among the guests.'),
        source('太守醉也。', 'It is the governor, drunk.')
      ]
    },
    {
      title: B('Sunset', '日暮归'),
      cues: [B('Sun low on the mountain', '夕阳落在山边'), B('People begin to leave', '游人的身影散开'), B('The guests follow', '太守归，宾客从')],
      phrases: [
        source('已而夕阳在山，', 'Soon the sun is low over the mountains.'),
        source('人影散乱，', 'People begin to scatter.'),
        source('太守归而宾客从也。', 'The governor heads home and his guests follow.')
      ]
    },
    {
      title: B('The birds', '禽鸟乐'),
      cues: [B('Shade under the trees', '林中树荫浓密'), B('Birds call from high and low in the trees', '鸟在高处低处鸣叫'), B('The woods after the outing', '游人离去后的树林')],
      phrases: [
        source('树林阴翳，', 'Thick branches shade the woods.'),
        source('鸣声上下，', 'Bird calls come from high and low.'),
        source('游人去而禽鸟乐也。', 'The travelers leave and the birds enjoy the woods.')
      ]
    }
  ];

  const opening = [
    '环滁皆山也。',
    '其西南诸峰，林壑尤美，望之蔚然而深秀者，琅琊也。',
    '山行六七里，渐闻水声潺潺，而泻出于两峰之间者，酿泉也。',
    '峰回路转，有亭翼然临于泉上者，醉翁亭也。',
    '作亭者谁？山之僧智仙也。名之者谁？太守自谓也。',
    '太守与客来饮于此，饮少辄醉，而年又最高，故自号曰醉翁也。',
    '醉翁之意不在酒，在乎山水之间也。山水之乐，得之心而寓之酒也。'
  ];
  const landscape = [
    '若夫日出而林霏开，云归而岩穴暝，晦明变化者，山间之朝暮也。',
    '野芳发而幽香，佳木秀而繁阴，风霜高洁，水落而石出者，山间之四时也。',
    '朝而往，暮而归，四时之景不同，而乐亦无穷也。'
  ];
  const ending = [
    ...scenes.slice(4).map(scene => scene.phrases.map(phrase => phrase.zh).join('')),
    '然而禽鸟知山林之乐，而不知人之乐；人知从太守游而乐，而不知太守之乐其乐也。',
    '醉能同其乐，醒能述以文者，太守也。',
    '太守谓谁？庐陵欧阳修也。'
  ];
  const gloss = (term, pinyin, en, zh) => ({ term, pinyin, meaning: B(en, zh) });
  const passages = [
    {
      title: B('The mountains and the pavilion', '第一段 · 山路与亭名'),
      original: opening,
      translation: [
        B('Mountains ring Chuzhou. The woods and ravines among the southwestern peaks are especially lovely. The peak with the deep, dense woods is Mount Langya.', '滁州城四面环山。西南几座山峰间的树林和山谷尤其秀丽。草木茂盛、幽深秀美的那座山，就是琅琊山。'),
        B('Walk six or seven li into the hills and you begin to hear running water. It gushes out between two peaks. This is Brewing Spring. The mountain path bends. Above the spring stands a pavilion with eaves like spread wings. This is the Old Drunkard’s Pavilion.', '沿山路走六七里，渐渐听见水声。两座山峰间泻出的水是酿泉。山路拐弯，泉水上方有一座亭子，亭角像张开的鸟翅。这就是醉翁亭。'),
        B('Who built it? Zhixian, a monk who lived in the mountains. Who named it? The governor named it after himself. He came here with guests to drink. He grew drunk after a little wine and was the oldest, so he called himself the Old Drunkard.', '建亭的是山中僧人智仙。太守用自己的别号给亭子命名。太守和客人来这里饮酒。他喝一点就醉，年纪又最大，所以自称醉翁。'),
        B('The hills and streams are what interest the Old Drunkard. He takes that joy to heart and expresses it through wine.', '醉翁的心思在山水之间。他把赏景的乐趣领会在心里，借饮酒来寄托。')
      ],
      note: B('The place names follow their descriptions. Ouyang starts with the mountains, then describes a spring and a pavilion.', '地名出现在描写之后。欧阳修先写环城的群山，再写泉水和亭子。'),
      glosses: [
        gloss('林壑', 'lín hè', 'Woods and ravines.', '树林和山谷。'),
        gloss('蔚然', 'wèi rán', 'Thick with growing plants.', '草木茂盛的样子。'),
        gloss('琅琊', 'láng yá', 'The name of a mountain near Chuzhou.', '滁州附近的山名。'),
        gloss('潺潺', 'chán chán', 'The sound of running water.', '水流的声音。'),
        gloss('翼然', 'yì rán', 'Like a bird spreading its wings.', '像鸟张开翅膀的样子。'),
        gloss('辄', 'zhé', 'Then, at once.', '就。这里说喝少量酒就醉。')
      ]
    },
    {
      title: B('Morning, evening and the seasons', '第二段 · 朝暮与四时'),
      original: landscape,
      translation: [
        B('The sun rises and the forest mist lifts. Clouds gather and the ravines grow dark. These shifts of light are the mornings and evenings in the hills.', '太阳出来，林中雾气散开。云雾聚拢，山谷变暗。明暗交替，就是山间的早晚。'),
        B('Wildflowers open with a faint scent. Trees leaf out and cast deep shade. Fall brings clear skies and white frost. In winter, low water exposes the rocks. These are the four seasons in the hills.', '野花开放，散发清香。树木枝叶茂盛，投下浓荫。秋天天高气爽，霜色洁白。冬天水位降低，石头露出。这是山间的四季。'),
        B('We go in the morning and return at dusk. The view changes with the seasons, so there is always more to enjoy.', '早晨前去，傍晚回来。四季的景色各不相同，乐趣也没有穷尽。')
      ],
      note: B('“As for” (若夫) turns to the scenery. Two similar endings group changes within a day and across a year.', '“若夫”引出山间景色。“朝暮”和“四时”用相近的句式收束一天内的变化和一年间的变化。'),
      glosses: [
        gloss('林霏', 'lín fēi', 'Mist among the trees.', '林间弥漫的雾气。'),
        gloss('岩穴暝', 'yán xué míng', 'The mountain ravines grow dark.', '山谷变得昏暗。暝，昏暗。'),
        gloss('晦明', 'huì míng', 'Darkness and light.', '昏暗与明亮。'),
        gloss('佳木秀', 'jiā mù xiù', 'The trees grow thick with leaves.', '树木枝叶繁茂。秀，茂盛。')
      ]
    },
    {
      title: B('Travelers and the feast', '第三段 · 滁人游与太守宴'),
      original: scenes.slice(0, 4).map(scene => scene.phrases.map(phrase => phrase.zh).join('')),
      translation: [
        B('People with loads sing on the path. Other walkers rest under trees. Those in front call, and those behind answer. Elders and children keep passing by. Chuzhou’s people are out for the day.', '背着东西的人在路上唱歌，走路的人在树下休息。前面的人呼喊，后面的人应答。老人和孩子来来往往。这是滁州百姓出游。'),
        B('They fish by the stream. The stream is deep and the fish are plump. They make clear wine from the fragrant spring water. Game and wild greens are laid out before them. This is the governor’s feast.', '来到溪边捕鱼，溪水深，鱼肥。用酿泉的水酿酒，泉水香，酒清冽。野味和野菜错杂地摆在面前。这是太守设宴。'),
        B('The guests make their own fun without music. An arrow lands in the jar. A player wins a board game. Cups and tally sticks pass around. People stand, sit and talk loudly. The guests are enjoying themselves.', '宴席上的乐趣来自游戏和说笑，无须奏乐。有人把箭投进壶里，有人下棋赢了。酒杯和酒筹交错，客人们时起时坐，高声说笑。这是众宾欢聚。'),
        B('An older man with white hair sits tipsy among them. It is the governor, drunk.', '一个容颜苍老、头发花白的人醉醺醺地坐在众人中间。那是太守喝醉了。')
      ],
      note: B('“As for” (至于) shifts our attention to people. Four scene names follow the details that tell us what is happening.', '“至于”把笔转向人物。本段四次在一组细节后点明场景。'),
      glosses: [
        gloss('伛偻提携', 'yǔ lǚ tí xié', 'Bent elders and children led by the hand.', '弯着腰的老人和由大人牵着走的孩子。'),
        gloss('酒洌', 'jiǔ liè', 'The wine is clear.', '酒清澈。洌，清。'),
        gloss('山肴野蔌', 'shān yáo yě sù', 'Game and wild vegetables served at the feast.', '野味和野菜。蔌，菜蔬。'),
        gloss('宴酣', 'yàn hān', 'The guests are enjoying the feast freely.', '宴会上喝得尽兴。'),
        gloss('射者中', 'shè zhě zhòng', 'A player tosses an arrow into a jar.', '投壶的人投中了。这里的“射”指投壶。'),
        gloss('弈者胜', 'yì zhě shèng', 'A player wins a board game.', '下棋的人赢了。弈，下棋。'),
        gloss('觥筹', 'gōng chóu', 'Drinking cups and tally sticks used at the feast.', '酒杯和宴席上用来计数的酒筹。'),
        gloss('颓然', 'tuí rán', 'Tipsy and unsteady.', '原意是精神不振，这里指醉醺醺的样子。')
      ]
    },
    {
      title: B('Going home and sharing joy', '第四段 · 日暮归来与同乐'),
      original: ending,
      translation: [
        B('Soon the sun hangs low over the hills. People scatter. The governor heads home and the guests follow. The woods are thick with shade. Birdsong comes from high and low. The travelers leave and the birds enjoy the woods.', '不久，夕阳落在山边，人影渐渐散开。太守回去，宾客跟在后面。树林枝叶浓密，鸟在高处低处鸣叫。游人离开后，鸟儿自在起来。'),
        B('Yet birds know the pleasure of the woods and know nothing of human pleasures. The people enjoy going out with the governor. They do not know that he takes joy in their joy.', '鸟儿懂得山林里的快乐，却不懂人的快乐。人们懂得跟太守出游的快乐，却不知道太守因他们的快乐而快乐。'),
        B('Drunk, he can share their joy. Sober, he can write about the outing. That is the governor. Who is the governor? Ouyang Xiu of Luling.', '醉了能同大家一起欢乐，醒了能用文章记下游赏的人，就是太守。太守是谁？他是庐陵人欧阳修。')
      ],
      note: B('“Soon” (已而) moves the story to sunset. The final lines explain the governor’s joy and name the writer.', '“已而”把时间推到傍晚。末段写太守因游人快乐而快乐，也点出写文章的人。'),
      glosses: [
        gloss('已而', 'yǐ ér', 'Soon afterward.', '不久，过了一会儿。'),
        gloss('阴翳', 'yīn yì', 'Shaded by thick leaves and branches.', '枝叶茂密成荫。'),
        gloss('乐其乐', 'lè qí lè', 'To take joy in the travelers’ joy.', '以游人的快乐为快乐。前一个“乐”表示“以……为乐”。'),
        gloss('述以文', 'shù yǐ wén', 'Put the outing into writing.', '用文章记述这次游赏。'),
        gloss('庐陵', 'lú líng', 'The historical name of the area now called Ji’an, Jiangxi.', '古郡名，指今江西吉安一带。')
      ]
    }
  ];

  const joys = [
    {
      title: B('Birds', '禽鸟'),
      quote: source('游人去而禽鸟乐也。', 'The travelers leave and the birds enjoy the woods.'),
      note: B('The essay gives the birds the joy of the woods. Their calls come after the people leave.', '文中写鸟儿有山林之乐。游人离开后，上下都是鸟鸣。')
    },
    {
      title: B('Visitors', '游人'),
      quote: source('人知从太守游而乐', 'People know the joy of an outing with the governor.'),
      note: B('The visitors enjoy the outing. They do not know why the governor is happy.', '游人喜欢跟太守出游，却不知道太守为什么快乐。')
    },
    {
      title: B('Governor', '太守'),
      quote: source('醉能同其乐，醒能述以文者，太守也。', 'Drunk, he shares their joy. Sober, he writes about it. This is the governor.'),
      note: B('He takes joy in the visitors’ joy. The closing lines also describe him writing about the outing.', '太守以游人的快乐为乐。文末还写到，他醒后能用文章记述游赏。')
    }
  ];
  const particles = [
    {
      title: B('者 · who or what', '者'),
      examples: [
        [source('负者歌于途', 'People carrying loads sing on the path.'),
          B('Here 者 makes “people who carry loads” from the action “carry.”', '“负”是背着东西。“负者”指背东西的人。')],
        [source('往来而不绝者，滁人游也。', 'People keep passing by. Chuzhou’s people are out for the day.'),
          B('Here 者 gathers the whole description, ready for the scene name.', '这里的“者”收住前面整组描写，后一句点明场景。')]
      ]
    },
    {
      title: B('也 · sentence ending', '也'),
      examples: [
        [source('众宾欢也。', 'The guests are enjoying themselves.'),
          B('Here 也 closes the sentence that names the scene.', '这里的“也”用在判断句末尾，点明“众宾欢”。')],
        [source('四时之景不同，而乐亦无穷也。', 'The view changes with the seasons. The pleasure goes on.'),
          B('Here 也 rounds off a statement about the pleasure of the outing.', '这里的“也”用在陈述句末尾，收住“四时之乐无穷”的意思。')]
      ]
    },
    {
      title: B('而 · connector', '而'),
      examples: [
        [source('日出而林霏开', 'The sun rises and the forest mist lifts.'),
          B('Here 而 links events in order. The mist lifts as the sun comes up.', '这里的“而”连接相承的两件事。太阳出来，雾气随之散开。')],
        [source('而不知人之乐', 'Yet they know nothing of human pleasures.'),
          B('Here 而 means “yet.” The birds know the joy of the woods, yet they do not know human joy.', '这里的“而”表示转折。鸟儿知道山林之乐，却不知道人的乐趣。')]
      ]
    },
    {
      title: B('之 · linking word or pronoun', '之'),
      examples: [
        [source('山水之乐', 'The joy of the hills and streams'),
          B('Here 之 links “hills and streams” to “joy,” like “of” in English.', '“之”连接“山水”和“乐”，可译作“的”。')],
        [source('得之心而寓之酒也。', 'He takes that joy to heart and expresses it over wine.'),
          B('Both uses of 之 stand for the joy of the hills and streams.', '两个“之”都代指前面的“山水之乐”。')]
      ]
    }
  ];

  const question = (q, answer, options, explain) => ({ q, answer, options, explain });
  const quiz = [
    question(B('Where does the text turn from the outing to the feast?', '文章在哪里从滁人出游转到写宴席？'), 2, [
      B('Between the calls and the replies', '“前者呼”与“后者应”之间'),
      B('Before the elders and children appear', '写“伛偻提携”之前'),
      B('After the outing is named, before the fishing', '“滁人游也”之后、“临溪而渔”之前')
    ], B('The outing ends with its name. Fishing starts the description of the food and feast.', '“滁人游也”收束出游场景。“临溪而渔”开始写宴席的食物。')),
    question(B('What does 者 do after “people keep passing by” in 往来而不绝者?', '“往来而不绝者”的“者”在句中有什么作用？'), 0, [
      B('It gathers the description before the scene name.', '它收住前面一组描写。'),
      B('It names the person who built the pavilion.', '它说出造亭人的名字。'),
      B('It says that the next detail contradicts this one.', '它表示下一句与本句意思相反。')
    ], B('The earlier details lead to 者. The phrase after it names the outing.', '前面的行人描写到这里收住，接着用“滁人游也”点明场景。')),
    question(B('Why might a reader pause briefly after “those in front call”?', '为什么读完“前者呼”可以只稍停一下？'), 2, [
      B('That phrase names the feast.', '这句点明了宴席。'),
      B('The next phrase moves to evening.', '下一句转到傍晚。'),
      B('The reply is another detail about the same travelers.', '下句的应答仍在写路上的行人。')
    ], B('The call and reply belong together. The scene name comes after the whole list of details.', '“前者呼”和“后者应”互相照应。整组细节写完后，作者才点明场景。')),
    question(B('How does 而 connect the contrast in 而不知人之乐?', '“而不知人之乐”的“而”怎样连接前后句？'), 2, [
      B('It means “afterward” and marks a later time.', '表示“后来”，交代时间。'),
      B('It stands for the joy of the visitors.', '代指游人的快乐。'),
      B('It means “yet” and marks a turn in meaning.', '可译作“却”，表示转折。')
    ], B('Birds know the joy of the woods. The next phrase turns to the human joy they do not understand.', '前句写禽鸟懂得山林之乐，后句转到它们不懂人的快乐。')),
    question(B('What makes the governor happy in 乐其乐?', '“太守之乐其乐”说太守为什么快乐？'), 1, [
      B('He has finished building the pavilion.', '亭子已经建成了。'),
      B('He sees other people enjoying the outing.', '他看到游人玩得开心。'),
      B('The woods are empty at last.', '树林里终于没有游人了。')
    ], B('The first 乐 means “take joy in.” The second 乐 is the travelers’ joy.', '前一个“乐”表示“以……为乐”，后一个“乐”指游人的快乐。')),
    question(B('Which English version keeps the original pattern of details followed by a scene name?', '哪种英文写法保留了原文先写细节、再点明场景的顺序？'), 0, [
      B('Fish and wild greens cover the table. This is the governor’s feast.', '桌上摆着鱼和野菜。这是太守的宴席。'),
      B('This is the governor’s feast. Fish and wild greens cover the table.', '这是太守的宴席。桌上摆着鱼和野菜。'),
      B('The governor laid out a feast.', '太守摆好了宴席。')
    ], B('The food provides evidence. The final sentence gives those details a shared name.', '鱼和野菜是具体细节。最后一句把它们归到“太守宴”这个场景里。'))
  ];

  const readingPronunciations = [
    { term: '环滁', pinyin: 'huán chú' }, { term: '酿泉', pinyin: 'niàng quán' },
    { term: '僧', pinyin: 'sēng' }, { term: '寓之酒', pinyin: 'yù zhī jiǔ' },
    ...passages.flatMap(passage => passage.glosses)
  ];
  const byWord = new Map(readingPronunciations.map(row => [row.term, row.pinyin]));
  const readingWords = new RegExp([...byWord.keys()].sort((a, b) => b.length - a.length).join('|'), 'g');
  function node(tag, className = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    return element;
  }
  function write(element, value) {
    const next = typeof value === 'string' ? value : L(value);
    if (element.dataset.zwText === next) return;
    element.textContent = next;
    element.dataset.zwText = next;
    if (element.matches('button, summary')) {
      if (next) element.dataset.readPara = JSON.stringify([next]);
      else delete element.dataset.readPara;
    }
  }
  function writeChinese(element, value) {
    if (element.dataset.zwText === value) return;
    element.lang = 'zh-CN';
    element.dataset.nopy = '';
    element.dataset.zwText = value;
    element.replaceChildren();
    let last = 0;
    for (const match of value.matchAll(readingWords)) {
      element.append(value.slice(last, match.index));
      const ruby = node('ruby');
      const rt = node('rt', 'zw-rt');
      rt.textContent = byWord.get(match[0]);
      ruby.append(match[0], rt);
      element.append(ruby);
      last = match.index + match[0].length;
    }
    element.append(value.slice(last));
  }
  function writeSource(element, value) {
    if (Lab.lang === 'zh') writeChinese(element, value.zh);
    else {
      element.removeAttribute('lang');
      element.removeAttribute('data-nopy');
      write(element, value);
    }
  }
  function makeButton(className, label, handle) {
    const button = node('button', className);
    button.type = 'button';
    if (label) write(button, label);
    button.addEventListener('click', handle);
    return button;
  }

  const HOLD_SHORT = 320;
  const HOLD_LONG = 880;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const art = label('zw-art');
  const sceneLayers = [...art.querySelectorAll('[data-layer]')].map(layer => ({
    layer, parts: [...layer.querySelectorAll('[data-part]')].map(part => [part, Number(part.dataset.part)])
  }));
  let sceneIndex = 0;
  let cue = 0;
  let bracket = scenes[0].phrases.length - 2;
  let playing = '';
  let paused = '';
  let voiceOn = false;
  let silentFallback = false;
  let timer;
  let timerEnd = 0;
  let remaining = 0;
  let afterPhrase = false;
  let run = 0;
  let readerRun = 0;
  let readerActive = -1;
  let joyIndex = 0;
  let particleIndex = 0;
  let lastScore = -1;
  let tourHasStarted = false;
  let tourFinished = false;
  const sceneNow = () => scenes[sceneIndex];
  const namedScene = () => sceneIndex < 4;
  const labelGap = () => sceneNow().phrases.length - (namedScene() ? 2 : 1);
  const longGap = () => bracket === labelGap();

  const sceneButtons = scenes.map((scene, index) => {
    const button = makeButton('', null, () => {
      tourHasStarted = true;
      cancelPlayback();
      setScene(index);
      renderStage();
    });
    button.dataset.scene = index;
    const name = node('span');
    button.append(name);
    label('zw-scenes').append(button);
    return { button, name };
  });

  function setScene(index) {
    sceneIndex = index;
    cue = 0;
    bracket = labelGap();
  }
  function cancelPlayback(keep = '') {
    const hadSpeech = playing === 'scene' && voiceOn;
    remaining = keep && timerEnd ? Math.max(0, timerEnd - performance.now()) : 0;
    if (!keep) afterPhrase = false;
    timerEnd = 0;
    playing = '';
    paused = keep;
    ++run;
    clearTimeout(timer);
    if (hadSpeech) Lab.stopSpeech();
  }
  function selectGap(index) {
    tourHasStarted = true;
    cancelPlayback();
    bracket = index;
    cue = index;
    renderStage();
  }
  function stepPhrase(direction) {
    tourHasStarted = true;
    cancelPlayback();
    const next = cue + direction;
    if (next < 0 || next >= sceneNow().phrases.length) {
      setScene(sceneIndex + direction);
      if (direction < 0) cue = sceneNow().phrases.length - 1;
    } else cue = next;
    renderStage();
  }
  function renderScore() {
    const host = label('zw-score');
    if (lastScore !== sceneIndex) {
      host.replaceChildren();
      sceneNow().phrases.forEach((phrase, index) => {
        const row = node('li', index > labelGap() ? 'zw-label-row' : '');
        row.append(node('span', 'zw-phrase'));
        if (index <= labelGap()) {
          const button = makeButton('zw-gap', null, () => selectGap(index));
          button.textContent = '⌟';
          row.append(button);
        }
        host.append(row);
      });
      lastScore = sceneIndex;
    }
    [...host.children].forEach((row, index) => {
      const phrase = sceneNow().phrases[index];
      const value = row.firstElementChild;
      writeSource(value, phrase);
      setSourceRead(value, phrase);
      value.classList.toggle('has-bracket', index <= bracket);
      value.classList.toggle('bracket-end', index === bracket);
      value.classList.toggle('current', index === cue);
      if (index === cue) value.setAttribute('aria-current', 'true');
      else value.removeAttribute('aria-current');
      const gap = row.querySelector('button');
      if (gap) {
        gap.setAttribute('aria-pressed', index === bracket);
        gap.setAttribute('aria-label', L(text.putPause) + (Lab.lang === 'zh' ? '：' : ' ') + L(phrase));
      }
    });
  }
  function renderStage() {
    const scene = sceneNow();
    art.dataset.scene = sceneIndex;
    art.dataset.cue = cue;
    art.dataset.playing = !!playing;
    label('zw-back').disabled = sceneIndex === 0 && cue === 0;
    label('zw-forward').disabled = sceneIndex === scenes.length - 1 && cue === scene.phrases.length - 1;
    sceneLayers.forEach(({ layer, parts }, index) => {
      layer.classList.toggle('on', index === sceneIndex);
      parts.forEach(([part, firstCue]) => part.classList.toggle('on', index === sceneIndex && firstCue <= cue));
    });
    write(label('zw-scene-name'), scene.title);
    const lastLine = scene.phrases.length - 1;
    const artCaption = cue === lastLine && namedScene() ? scene.phrases[lastLine] : scene.cues[cue];
    writeSource(label('zw-cue'), artCaption);
    setSourceRead(label('zw-cue'), artCaption, cue === lastLine && namedScene());
    setReadBlock(label('zw-scene-name'), [scene.title]);
    sceneButtons.forEach(({ button, name }, index) => {
      write(name, scenes[index].title);
      button.setAttribute('aria-pressed', index === sceneIndex);
    });
    renderScore();
    const title = longGap() ? (namedScene() ? text.labelPause : text.closePause) : text.listPause;
    const reason = longGap() ? (namedScene() ? text.labelReason : text.closeReason) : text.listReason;
    write(label('zw-boundary-title'), title);
    write(label('zw-boundary-note'), reason);
    const pause = longGap() ? HOLD_LONG : HOLD_SHORT;
    const seconds = (pause / 1000).toFixed(2);
    const value = B(seconds + ' seconds', seconds + ' 秒');
    write(label('zw-pause-value'), B(seconds + ' s', value.zh));
    setReadBlock(label('zw-pause-value'), [value]);
    const boundary = label('zw-boundary-title').closest('.zw-boundary');
    boundary.style.setProperty('--zw-hold', (pause / HOLD_LONG * 100) + '%');
    boundary.dataset.holding = afterPhrase && cue === bracket;
    setReadBlock(label('zw-boundary-title'), [title]);
    setReadBlock(label('zw-boundary-note'), [reason]);
    write(label('zw-compare'), longGap() ? text.innerCompare : text.closingCompare);
    write(label('zw-tour'), playing === 'tour' ? text.pauseTour : paused === 'tour' ? text.resumeTour : tourFinished ? text.replayTour : text.playTour);
    write(label('zw-play'), playing === 'scene' ? text.pauseScene : paused === 'scene' ? text.resumeScene : text.playScene);
    label('zw-voice').setAttribute('aria-pressed', voiceOn);
  }

  function waitForStep(ms, ticket, callback) {
    timerEnd = performance.now() + ms;
    timer = setTimeout(() => {
      if (ticket !== run || !playing) return;
      timerEnd = 0;
      callback();
    }, ms);
  }
  function speakLine(phrase, lang, valid, finish) {
    let finished = false;
    const done = ok => {
      if (finished || !valid()) return;
      finished = true;
      finish(ok);
    };
    Lab.speak(phrase, { lang, onend: done });
    Lab.whenSpoken(25000).then(() => done(false));
  }
  function advance(ticket) {
    if (ticket !== run || !playing) return;
    afterPhrase = false;
    if (cue < sceneNow().phrases.length - 1) {
      cue++;
    } else if (playing === 'tour' && sceneIndex < scenes.length - 1) {
      setScene(sceneIndex + 1);
    } else {
      if (playing === 'tour') tourFinished = true;
      cancelPlayback();
      renderStage();
      return;
    }
    playStep(ticket);
  }
  function playStep(ticket, resumeTime = 0) {
    renderStage();
    const last = cue === sceneNow().phrases.length - 1;
    const atBracket = cue === bracket;
    const hold = atBracket ? (longGap() ? HOLD_LONG : HOLD_SHORT) : last ? 630 : 150;
    const finishStep = () => advance(ticket);
    const pauseAtBracket = () => {
      afterPhrase = true;
      if (atBracket) label('zw-boundary-title').closest('.zw-boundary').dataset.holding = true;
      waitForStep(hold, ticket, finishStep);
    };
    if (resumeTime) {
      waitForStep(resumeTime, ticket, afterPhrase ? finishStep : pauseAtBracket);
      return;
    }
    afterPhrase = false;
    if (playing === 'scene' && voiceOn && !silentFallback) {
      const phrase = sceneNow().phrases[cue];
      speakLine(L(phrase), Lab.lang, () => ticket === run && playing === 'scene', ok => {
        if (ok) pauseAtBracket();
        else {
          silentFallback = true;
          write(label('zw-audio-status'), text.audioUnavailable);
          waitForStep(1250, ticket, pauseAtBracket);
        }
      });
    } else {
      const letters = L(sceneNow().phrases[cue]).length;
      const readingTime = playing === 'tour' ? 1000 : Math.min(3400, 520 + letters * (Lab.lang === 'zh' ? 110 : 29));
      waitForStep(readingTime, ticket, pauseAtBracket);
    }
  }
  function startPlayback(mode, restart) {
    const resumeTime = restart ? 0 : remaining;
    const resumeHold = !restart && afterPhrase;
    stopReader();
    cancelPlayback();
    write(label('zw-audio-status'), '');
    silentFallback = false;
    if (restart && mode === 'tour') setScene(0);
    if (restart && mode === 'scene') cue = 0;
    afterPhrase = resumeHold;
    playing = mode;
    playStep(run, resumeTime);
  }
  function togglePlayback(mode) {
    tourHasStarted = true;
    if (playing === mode) {
      cancelPlayback(mode);
      renderStage();
    } else startPlayback(mode, paused !== mode);
  }
  label('zw-tour').onclick = () => togglePlayback('tour');
  label('zw-play').onclick = () => togglePlayback('scene');
  label('zw-back').onclick = () => stepPhrase(-1);
  label('zw-forward').onclick = () => stepPhrase(1);
  label('zw-compare').onclick = () => selectGap(longGap() ? (sceneIndex === 0 ? 1 : 0) : labelGap());
  label('zw-reset').onclick = () => {
    tourHasStarted = true;
    cancelPlayback();
    stopReader();
    voiceOn = false;
    tourFinished = false;
    silentFallback = false;
    write(label('zw-audio-status'), '');
    setScene(0);
    renderStage();
  };
  label('zw-voice').onclick = () => {
    tourHasStarted = true;
    if (playing === 'scene') cancelPlayback('scene');
    if (paused === 'scene') {
      remaining = 0;
      afterPhrase = false;
    }
    voiceOn = !voiceOn;
    write(label('zw-audio-status'), '');
    renderStage();
  };
  label('zw-score').addEventListener('focusin', () => {
    if (playing !== 'tour') return;
    cancelPlayback('tour');
    renderStage();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !playing) return;
    cancelPlayback(playing);
    renderStage();
  });

  const builderData = [
    {
      heading: B('The mountain path', '山路上的行人'),
      draft: B('Chuzhou’s people on an outing', '出游的滁州百姓'),
      details: scenes[0].cues,
      background: '<path d="M-80 39Q-36 18 0 37q28-29 44-15 15-19 34 0 9-8 22-4 38-5 80 11v37H-80Z" fill="#7eaa90"/><path d="M-80 61Q-32 70 0 58q26-13 44-12 17 2 29-12 42-15 107-10" fill="none" stroke="#e2be81" stroke-width="5"/>'
    },
    {
      heading: B('The feast table', '摆好的宴席'),
      draft: B('Food at the governor’s feast', '太守宴上的食物'),
      details: scenes[1].cues,
      background: '<path d="M-80 35Q-30 16 0 36q30-20 54-8 21-13 46-7 42-6 80 14v31H-80Z" fill="#759487"/><path d="M84 22q-38 12-20 23t27 21H65Q25 53 42 39t42-17Z" fill="url(#zw-water)"/>'
    }
  ];

  const builderViews = builderData.map((item, index) => {
    const selected = new Set(item.details.keys());
    let showOriginal = false;
    const card = node('article', 'zw-surface zw-builder');
    const head = node('div', 'zw-build-head');
    const vignette = node('div', 'zw-vignette');
    vignette.innerHTML = '<svg viewBox="-80 0 260 66" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + item.background + '</svg>';
    const svg = vignette.firstElementChild;
    const picture = document.createElementNS(svg.namespaceURI, 'g');
    picture.setAttribute('transform', index === 0 ? 'translate(-48 -88) scale(.36)' : 'translate(-139 -91) scale(.40)');
    const artParts = sceneLayers[index].parts.map(([part]) => {
      const copy = part.cloneNode(true);
      copy.removeAttribute('class');
      copy.removeAttribute('data-part');
      picture.append(copy);
      return copy;
    });
    svg.append(picture);
    const title = node('h3');
    head.append(vignette, title);
    const hint = node('p');
    const controls = node('div', 'zw-tools');
    const output = node('div', 'zw-builder-output');
    output.setAttribute('aria-live', 'polite');
    const detailRows = item.details.map((_, detailIndex) => {
      const line = node('p');
      output.append(line);
      return line;
    });
    const empty = node('p');
    const caption = node('p', 'zw-caption-name');
    const author = node('p');
    output.prepend(empty);
    output.append(caption, author);
    const chips = item.details.map((phrase, detailIndex) => makeButton('zw-btn', phrase, () => {
      if (selected.has(detailIndex)) selected.delete(detailIndex);
      else selected.add(detailIndex);
      render();
    }));
    controls.append(...chips);
    const commands = node('div', 'zw-tools');
    const original = makeButton('zw-btn', null, () => {
      showOriginal = !showOriginal;
      render();
    });
    const clear = makeButton('zw-btn', text.clear, () => {
      if (selected.size) selected.clear();
      else item.details.forEach((_, detailIndex) => selected.add(detailIndex));
      render();
    });
    commands.append(original, clear);
    card.append(head, hint, controls, output, commands);
    label('zw-builders').append(card);

    function render() {
      write(title, item.heading);
      write(hint, text.pick);
      chips.forEach((button, detailIndex) => {
        write(button, item.details[detailIndex]);
        button.setAttribute('aria-pressed', selected.has(detailIndex));
        writeSource(detailRows[detailIndex], scenes[index].phrases[detailIndex]);
        setSourceRead(detailRows[detailIndex], scenes[index].phrases[detailIndex]);
        detailRows[detailIndex].hidden = !selected.has(detailIndex);
        artParts[detailIndex].classList.toggle('on', selected.has(detailIndex));
      });
      write(caption, item.draft);
      caption.hidden = selected.size === 0;
      write(empty, text.empty);
      empty.hidden = selected.size > 0;
      writeSource(author, scenes[index].phrases.at(-1));
      setSourceRead(author, scenes[index].phrases.at(-1));
      author.hidden = !showOriginal;
      write(original, showOriginal ? text.hideEnding : text.showEnding);
      original.setAttribute('aria-expanded', showOriginal);
      write(clear, selected.size ? text.clear : text.restoreDetails);
    }
    return { render };
  });

  const transitionPhrases = [
    source('往来而不绝者，', 'People keep passing by.'),
    scenes[0].phrases.at(-1),
    source('临溪而渔，', 'They fish by the stream.')
  ];
  const transitionNotes = [
    B('Both sides still describe the outing. The phrase on the right names the scene on the left.', '两边仍写滁人出游。右边一句点明左边描写的场景。'),
    B('The outing ends at “Chuzhou’s people are out.” Fishing begins the next scene and supplies food for the feast.', '“滁人游也”收住出游场景。“临溪而渔”转入宴席，先写食物的来处。')
  ];
  let divider = 1;
  const transitionView = transitionPhrases.map((_, index) => {
    const phrase = node('span', 'zw-transition-phrase');
    const mark = index < transitionNotes.length ? makeButton('zw-btn zw-transition-mark', null, () => {
      divider = index;
      renderTransition();
    }) : null;
    label('zw-transition').append(phrase);
    if (mark) label('zw-transition').append(mark);
    return { phrase, mark };
  });
  function renderTransition() {
    transitionView.forEach(({ phrase, mark }, index) => {
      writeSource(phrase, transitionPhrases[index]);
      setSourceRead(phrase, transitionPhrases[index]);
      phrase.classList.toggle('zw-after-divider', index > divider);
      if (!mark) return;
      mark.textContent = divider === index ? '┃' : '┆';
      mark.setAttribute('aria-pressed', divider === index);
      mark.setAttribute('aria-label', L(text.placeDivider) + (Lab.lang === 'zh' ? '：' : ' ') + L(transitionPhrases[index]));
    });
    write(label('zw-transition-note'), transitionNotes[divider]);
  }

  const joyArt = document.querySelector('.zw-joy-art');
  const joyButtons = joys.map((joy, index) => makeButton('zw-btn', joy.title, () => {
    joyIndex = index;
    renderJoy();
  }));
  label('zw-joy-controls').append(...joyButtons);
  function renderJoy() {
    joyArt.dataset.joy = joyIndex;
    joyButtons.forEach((button, index) => {
      write(button, joys[index].title);
      button.setAttribute('aria-pressed', index === joyIndex);
    });
    writeSource(label('zw-joy-source'), joys[joyIndex].quote);
    setSourceRead(label('zw-joy-source'), joys[joyIndex].quote);
    write(label('zw-joy-note'), joys[joyIndex].note);
  }

  const particleButtons = particles.map((particle, index) => makeButton('zw-btn', particle.title, () => {
    particleIndex = index;
    renderParticles();
  }));
  label('zw-particle-controls').append(...particleButtons);
  const particleCards = [0, 1].map(() => {
    const card = node('div');
    const excerpt = node('strong');
    const explanation = node('p');
    card.append(excerpt, explanation);
    label('zw-particle-cards').append(card);
    return { excerpt, explanation };
  });
  function renderParticles() {
    label('zw-particle-controls').setAttribute('aria-label', L(text.particles));
    particleButtons.forEach((button, index) => {
      write(button, particles[index].title);
      button.setAttribute('aria-pressed', index === particleIndex);
    });
    particles[particleIndex].examples.forEach(([phrase, note], index) => {
      writeSource(particleCards[index].excerpt, phrase);
      setSourceRead(particleCards[index].excerpt, phrase);
      write(particleCards[index].explanation, note);
    });
  }

  const passageViews = passages.map((passage, index) => {
    const panel = node('details', 'zw-passage zw-surface');
    panel.id = 'zw-paragraph-' + (index + 1);
    panel.open = index === 0;
    panel.addEventListener('toggle', () => {
      if (!panel.open && readerActive === index) stopReader();
    });
    const summary = node('summary');
    const body = node('div', 'zw-reading-body');
    const original = node('p', 'zw-original');
    original.lang = 'zh-CN';
    original.dataset.readPara = JSON.stringify(passage.original);
    original.dataset.readStyle = 'wenyan';
    original.dataset.work = '醉翁亭记';
    const segments = passage.original.map(value => {
      const part = node('span', 'zw-source-segment');
      writeChinese(part, value);
      original.append(part);
      return part;
    });
    const controls = node('div', 'zw-tools');
    const play = makeButton('zw-btn', text.readOriginal, () => toggleReader(index));
    const status = node('p', 'zw-model');
    status.setAttribute('role', 'status');
    controls.append(play, status);
    const translationTitle = node('h3');
    const translation = passage.translation.map(() => node('p'));
    const note = node('p', 'zw-note');
    const glossaryTitle = node('h3');
    const glossary = node('dl', 'zw-glosses');
    const meanings = passage.glosses.map(word => {
      const row = node('div', 'zw-gloss');
      const term = node('dt');
      term.dataset.nopy = '';
      const termText = node('b');
      termText.lang = 'zh-CN';
      termText.textContent = word.term;
      const pinyin = node('span');
      pinyin.textContent = word.pinyin;
      pinyin.dataset.noread = '';
      term.append(termText, pinyin);
      const meaning = node('dd');
      row.append(term, meaning);
      glossary.append(row);
      return meaning;
    });
    const translatedText = node('div');
    translatedText.append(...translation);
    body.append(original, controls, translationTitle, translatedText, note, glossaryTitle, glossary);
    panel.append(summary, body);
    label('zw-reader').append(panel);
    return { panel, summary, segments, play, status, translationTitle, translatedText, translation, note, glossaryTitle, glossary, meanings };
  });

  function renderReader() {
    passageViews.forEach((view, index) => {
      const passage = passages[index];
      write(view.summary, passage.title);
      write(view.play, readerActive === index ? text.stopReading : text.readOriginal);
      write(view.translationTitle, text.translation);
      view.translation.forEach((element, row) => write(element, passage.translation[row]));
      setReadBlock(view.translatedText, passage.translation);
      write(view.note, passage.note);
      write(view.glossaryTitle, text.words);
      view.meanings.forEach((element, row) => write(element, passage.glosses[row].meaning));
      setReadBlock(view.glossary, glossaryText(passage));
    });
    write(label('zw-read-ending'), readerActive === 3 ? text.stopReading : text.readEnding);
  }
  function stopReader() {
    if (readerActive === -1) return;
    ++readerRun;
    Lab.stopSpeech();
    passageViews[readerActive].segments.forEach(segment => segment.classList.remove('zw-read-current'));
    readerActive = -1;
    renderReader();
  }
  function toggleReader(index) {
    if (readerActive === index) {
      stopReader();
      return;
    }
    if (playing) {
      cancelPlayback(playing);
      renderStage();
    }
    stopReader();
    const view = passageViews[index];
    const ticket = ++readerRun;
    readerActive = index;
    view.panel.open = true;
    write(view.status, '');
    write(label('zw-ending-status'), '');
    renderReader();
    function readSegment(position) {
      const phrase = passages[index].original[position];
      if (!phrase) {
        stopReader();
        return;
      }
      view.segments.forEach((segment, i) => segment.classList.toggle('zw-read-current', i === position));
      speakLine(phrase, 'zh', () => readerRun === ticket, ok => {
        if (ok) readSegment(position + 1);
        else {
          stopReader();
          write(view.status, text.readerUnavailable);
          if (index === 3) write(label('zw-ending-status'), text.readerUnavailable);
        }
      });
    }
    readSegment(0);
  }
  label('zw-read-ending').onclick = () => toggleReader(3);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (playing) {
      cancelPlayback(playing);
      renderStage();
    }
    stopReader();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopReader();
  });

  const photo = label('zw-photo');
  const photoFailed = () => {
    photo.hidden = true;
    label('zw-photo-fallback').hidden = false;
  };
  photo.addEventListener('error', photoFailed);
  if (photo.complete && !photo.naturalWidth) photoFailed();

  let renderedLanguage;
  Lab.onLang(() => {
    if (renderedLanguage && renderedLanguage !== Lab.lang) {
      if (playing) cancelPlayback(playing);
      stopReader();
    }
    renderedLanguage = Lab.lang;
    renderStage();
    builderViews.forEach(view => view.render());
    renderTransition();
    renderJoy();
    renderParticles();
    renderReader();
    writeSource(label('zw-detail-example'), text.detailExample);
    writeSource(label('zw-label-example'), text.labelExample);
    setSourceRead(label('zw-detail-example'), text.detailExample);
    setSourceRead(label('zw-label-example'), text.labelExample);
    write(label('zw-audio-status'), '');
    write(label('zw-ending-status'), '');
    passageViews.forEach(view => write(view.status, ''));
    photo.alt = L(text.photoAlt);
    setReadBlock(label('zw-photo-credit'), [text.photoCredit]);
    document.querySelectorAll('.zuiweng :is(main, .hero) [data-zh]').forEach(element => {
      if (element.matches('.zw-sr') || element.closest('#zw-photo-credit')) return;
      setReadBlock(element, [B(element.dataset.en, element.dataset.zh)]);
    });
  });

  const quizHost = label('zw-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const questionNode = quizHost.querySelector('.qtext');
  const nextQuestion = quizHost.querySelector('.qnext');
  questionNode.tabIndex = -1;
  quizHost.querySelector('.feedback').setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    if (event.target === nextQuestion) questionNode.focus({ preventScroll: true });
    else if (event.target.matches('.opt') && event.detail === 0) nextQuestion.focus({ preventScroll: true });
  });

  const pair = value => [[value.en, 'en'], [value.zh, 'zh']];
  const wenyan = value => [value, 'zh', { style: 'wenyan', work: '醉翁亭记' }];
  const sourcePair = value => [[value.en, 'en'], wenyan(value.zh)];
  function clips(parts, lang) {
    return Lab.paragraphClips(parts.map(value => value[lang]).join(lang === 'zh' ? '' : ' '), lang);
  }
  function blocks(parts) {
    return ['en', 'zh'].flatMap(lang => clips(parts, lang).map(clip => [clip, lang]));
  }
  function setReadBlock(element, parts) {
    element.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en';
    element.dataset.readPara = JSON.stringify(clips(parts, Lab.lang));
  }
  function setSourceRead(element, value, classical = true) {
    setReadBlock(element, [value]);
    if (classical && Lab.lang === 'zh') {
      element.dataset.readStyle = 'wenyan';
      element.dataset.work = '醉翁亭记';
    } else {
      delete element.dataset.readStyle;
      delete element.dataset.work;
    }
  }
  function glossaryText(passage) {
    return passage.glosses.map(word => B(word.pinyin + '. ' + word.meaning.en, word.term + '。' + word.meaning.zh));
  }
  const sceneReading = scenes.flatMap(scene => scene.phrases.flatMap(sourcePair));
  Lab.readAll(() => {
    const staticText = [...document.querySelectorAll('.hero [data-zh], main [data-zh]')]
      .filter(element => element.dataset.en && !element.closest('.zw-sr, #zw-photo-credit'))
      .flatMap(element => blocks([B(element.dataset.en, element.dataset.zh)]));
    const readingText = passages.flatMap(passage => [
      ...passage.original.map(wenyan), ...pair(passage.title), ...pair(passage.note),
      ...blocks(passage.translation), ...blocks(glossaryText(passage))
    ]);
    const sceneCues = scenes.flatMap(scene => [scene.title, ...scene.cues]).flatMap(pair);
    const implications = [
      ...joys.map(joy => joy.title),
      ...particles.map(particle => particle.title),
      ...transitionNotes,
      ...builderData.flatMap(item => [item.heading, item.draft, ...item.details])
    ].flatMap(pair);
    const annotatedExamples = [
      ...joys.flatMap(joy => [...sourcePair(joy.quote), ...pair(joy.note)]),
      ...particles.flatMap(particle => particle.examples.flatMap(([quote, note]) => [...sourcePair(quote), ...pair(note)])),
      ...[...transitionPhrases, text.detailExample, text.labelExample].flatMap(sourcePair)
    ];
    const controlsAndCredit = Object.entries(text).filter(([key]) =>
      !['detailExample', 'labelExample'].includes(key)
    ).flatMap(([, value]) => pair(value));
    return [...staticText, ...controlsAndCredit, ...sceneReading, ...sceneCues, ...readingText,
      ...implications, ...annotatedExamples, ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].flatMap(pair)];
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(quiz.flatMap(item => [
      item.q, ...item.options, item.explain,
      B(Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh)
    ].flatMap(pair)));
  }

  Lab.ready(() => {
    if (Lab.collectAll) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !tourHasStarted && !motion.matches) {
        tourHasStarted = true;
        startPlayback('tour', true);
      }
    }, { threshold: 0.15 });
    observer.observe(art);
    const hillside = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && playing === 'tour') {
        cancelPlayback('tour');
        renderStage();
      }
    });
    hillside.observe(label('hillside'));
    motion.addEventListener('change', () => {
      if (motion.matches && playing === 'tour') {
        cancelPlayback('tour');
        renderStage();
      }
    });
  });
})();
