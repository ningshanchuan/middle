(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const B = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const escape = text => String(text).replace(/[&<>"]/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[char]));
  const tr = value => escape(L(value));
  const translation = B('Chinese study translation', '中文学习译文');
  const listen = B('🔊 Read aloud', '🔊 朗读');
  const languageName = lang => lang === 'zh' ? 'zh-CN' : 'en';
  const verse = (work, lines, lang = 'en') => ({work, lines, lang});
  function verseUnits(stanzas, lang) {
    const whole = stanzas.map(lines => lines.join('\n')).join('\n\n');
    return whole.length <= Lab.readMax(lang) ? [whole] : stanzas.map(lines => lines.join('\n'));
  }

  const original = B('Original for this lesson', '本课原创');
  const poems = {
    swing: {
      title: B('The Swing · first stanza', '《秋千》· 第一节'), work: 'The Swing',
      credit: B('Robert Louis Stevenson · A Child’s Garden of Verses, 1885', '罗伯特·路易斯·史蒂文森 · 《一个孩子的诗园》，1885 年'),
      source: 'https://web.english.upenn.edu/~cavitch/pdf-library/Stevenson_Child_s_Garden_of_Verses_1885.pdf#page=56',
      lines: [['How do you like to go up in a swing,', 'Up in the air so blue?', 'Oh, I do think it the pleasantest thing', 'Ever a child can do!']],
      zh: [['你喜欢荡着秋千飞上去吗，', '飞到那蓝蓝的天空里？', '啊，我觉得荡秋千是', '孩子能做的最开心的事！']]
    },
    gold: {
      title: B('Nothing Gold Can Stay', '《留不住的金色》'), work: 'Nothing Gold Can Stay',
      credit: B('Robert Frost · first published in The Yale Review, October 1923', '罗伯特·弗罗斯特 · 1923 年 10 月首刊于《耶鲁评论》'),
      source: 'https://yalereview.org/article/robert-frost-nothing-gold',
      lines: [["Nature's first green is gold,", 'Her hardest hue to hold.', "Her early leaf's a flower;", 'But only so an hour.',
        'Then leaf subsides to leaf.', 'So Eden sank to grief,', 'So dawn goes down to day.', 'Nothing gold can stay.']],
      zh: [['大自然最初的嫩绿是金色，', '这颜色也最难留住。', '初生的叶子是一朵花，', '却只开了一个钟头。',
        '后来，叶子又成了寻常的叶子。', '伊甸园也这样陷入悲伤，', '黎明也这样沉入白昼。', '金色的事物都留不住。']]
    },
    woods: {
      title: B('Stopping by Woods on a Snowy Evening', '《雪夜林边停留》'), work: 'Stopping by Woods on a Snowy Evening',
      credit: B('Robert Frost · first published in The New Republic, March 1923 · text from New Hampshire, 1923', '罗伯特·弗罗斯特 · 1923 年 3 月首刊于《新共和》 · 此处据同年出版的《新罕布什尔》'),
      source: 'https://en.wikisource.org/wiki/Page:New_Hampshire_(Frost,_1923).djvu/101',
      lines: [
        ['Whose woods these are I think I know.', 'His house is in the village though;', 'He will not see me stopping here', 'To watch his woods fill up with snow.'],
        ['My little horse must think it queer', 'To stop without a farmhouse near', 'Between the woods and frozen lake', 'The darkest evening of the year.'],
        ['He gives his harness bells a shake', 'To ask if there is some mistake.', "The only other sound's the sweep", 'Of easy wind and downy flake.'],
        ['The woods are lovely, dark and deep.', 'But I have promises to keep,', 'And miles to go before I sleep,', 'And miles to go before I sleep.']
      ],
      zh: [
        ['我想我知道这是谁的树林。', '不过他家在村里，', '他看不见我停在这里，', '看雪渐渐落满他的树林。'],
        ['我的小马一定觉得奇怪：', '附近连一座农舍都没有，却在这儿停下，', '停在树林与冰封的湖之间，', '就在一年中最昏暗的傍晚。'],
        ['它摇响挽具上的铃铛，', '仿佛在问是不是弄错了。', '此外只听得见', '轻风和绒毛般的雪花掠过。'],
        ['树林幽暗深邃，令人留恋。', '但我还有诺言要守，', '睡前还有好几英里要走，', '睡前还有好几英里要走。']
      ]
    },
    hope: {
      title: B('Hope (“Hope is the thing with feathers”)', '《希望》（“希望是那长着羽毛的东西”）'), work: 'Hope',
      credit: B('Emily Dickinson · Poems, Second Series, 1891 · first printed version', '艾米莉·狄金森 · 《诗集》第二辑，1891 年 · 初刊本'),
      source: 'https://en.wikisource.org/wiki/Page:Emily_Dickinson_Poems_-_second_series_(1891).djvu/39',
      lines: [
        ['Hope is the thing with feathers', 'That perches in the soul,', 'And sings the tune without the words,', 'And never stops at all,'],
        ['And sweetest in the gale is heard;', 'And sore must be the storm', 'That could abash the little bird', 'That kept so many warm.'],
        ["I've heard it in the chillest land,", 'And on the strangest sea;', 'Yet, never, in extremity,', 'It asked a crumb of me.']
      ],
      zh: [
        ['希望是那长着羽毛的东西，', '栖在心里，', '唱着一支没有词的歌，', '从来没有停歇。'],
        ['它的歌在狂风中最动听。', '风暴一定要猛烈到极点，', '才会让那只给许多人带来温暖的', '小鸟退缩。'],
        ['我在最寒冷的地方听过它的歌，', '也在最陌生的海上听过；', '可即使在最艰难的时候，', '它也从没向我要过一点面包屑。']
      ]
    },
    fog: {
      title: B('Fog', '《雾》'), work: 'Fog',
      credit: B('Carl Sandburg · Chicago Poems, 1916', '卡尔·桑德堡 · 《芝加哥诗篇》，1916 年'),
      source: 'https://en.wikisource.org/wiki/Chicago_Poems/Fog',
      lines: [['The fog comes', 'on little cat feet.'], ['It sits looking', 'over harbor and city', 'on silent haunches', 'and then moves on.']],
      zh: [['雾来了，', '迈着猫儿轻轻的步子。'], ['它望着', '下方的港口和城市，', '无声地蹲坐着，', '然后悄然离去。']]
    },
    wheel: {
      title: B('XXII (The Red Wheelbarrow)', '第二十二首（《红色手推车》）'), work: 'The Red Wheelbarrow',
      credit: B('William Carlos Williams · Spring and All, 1923 · under the number XXII', '威廉·卡洛斯·威廉斯 · 《春天及一切》，1923 年 · 原刊编号 XXII'),
      source: 'https://en.wikisource.org/wiki/Page:Spring_and_all_-_William_Carlos_Williams.djvu/80',
      lines: [['so much depends', 'upon'], ['a red wheel', 'barrow'], ['glazed with rain', 'water'], ['beside the white', 'chickens']],
      zh: [['那么多事', '全靠'], ['一辆红色的', '手推车'], ['雨水把它淋得', '发亮'], ['就在一群白鸡', '旁边']]
    },
    sonnet: {
      title: B('Sonnet 18', '《十四行诗第 18 首》'), work: 'Sonnet 18',
      credit: B('William Shakespeare · 1609 quarto spelling', '威廉·莎士比亚 · 保留 1609 年四开本的拼写'),
      source: 'https://kalliope.org/en/text/shakespeare0018',
      lines: [
        ['Shall I compare thee to a Summers day?', 'Thou art more louely and more temperate:', 'Rough windes do shake the darling buds of Maie,', 'And Sommers lease hath all too short a date:'],
        ['Sometime too hot the eye of heauen shines,', 'And often is his gold complexion dimm’d,', 'And euery faire from faire some-time declines,', 'By chance or natures changing course vntrim’d:'],
        ['But thy eternall Sommer shall not fade,', 'Nor loose possession of that faire thou ow’st,', 'Nor shall death brag thou wandr’st in his shade,', 'When in eternall lines to time thou grow’st:'],
        ['So long as men can breath or eyes can see,', 'So long liues this, and this giues life to thee.']
      ],
      zh: [
        ['要把你比作夏日吗？', '你比夏日更可爱，也更温和。', '劲风摇晃五月娇嫩的花蕾，', '夏日能停留的时光又太短。'],
        ['天空的眼睛有时照得太热，', '它金色的面庞也常常黯淡。', '再美的事物也有褪去光彩的时候，', '或因偶然，或随自然的变迁。'],
        ['但你的长夏不会凋谢，', '你也不会失去自己的美。', '死神无法夸口，说你在它的阴影里徘徊，', '因为你会在长存的诗行里与岁月相伴。'],
        ['只要还有人呼吸，还有人能看见，', '这首诗就会长存，也会让你活下去。']
      ],
      note: B('The 14 lines form three quatrains and a final couplet, with the scheme ABAB / CDCD / EFEF / GG. The page keeps the original spelling, and the read-aloud uses modern pronunciation. “Temperate” could rhyme with “date” in Shakespeare’s English.',
        '全诗十四行，分为三个四行诗节和末尾的两行，韵式为 ABAB／CDCD／EFEF／GG。页面保留原拼写，朗读采用现代发音。在莎士比亚时代，temperate 可以和 date 押韵。'),
      sourceNote: {
        url:'https://assets.cambridge.org/97805210/79037/sample/9780521079037ws.pdf',
        label:B('Historical pronunciation (Shakespeare Survey)', '历史发音（《莎士比亚研究》）')
      }
    },
    haiku: {
      title: B('Old Pond', '《古池》'), work: 'Old Pond',
      credit: B('Matsuo Bashō · 1686 · our English rendering in 5–7–5', '松尾芭蕉 · 1686 年 · 本课自译，英文采用 5—7—5 音节'),
      source: 'https://idemitsu-museum.or.jp/collection/calligraphy/basho/02.php',
      lines: [['An old pond lies still', 'A frog leaps into the pond', 'The sound of water']],
      zh: [['古老的池塘静悄悄，', '一只青蛙跃入池中，', '传来一声水响。']]
    },
    lear: {
      title: B('There was an Old Man with a beard', '《有位长胡子的老人》'), work: 'There was an Old Man with a beard',
      credit: B('Edward Lear · A Book of Nonsense, 1846', '爱德华·利尔 · 《荒诞诗集》，1846 年'),
      source: 'https://en.wikisource.org/wiki/The_Book_of_Nonsense/There_was_an_Old_Man_with_a_beard_(1)',
      lines: [['There was an Old Man with a beard,', 'Who said, "It is just as I feared!—', 'Two Owls and a Hen,', 'Four Larks and a Wren,', 'Have all built their nests in my beard!"']],
      zh: [['有个老头儿留着胡子，', '他说：“我担心的事果然发生了！', '两只猫头鹰、一只母鸡，', '四只云雀、一只鹪鹩，', '全在我的胡子里搭了窝！”']]
    },
    ballad: {
      title: B('The Lantern', '《提灯》'), work: 'The Lantern', credit: original,
      lines: [['The boat was late, the tide was high,', 'I waited by the quay.', 'A lantern swung out through the dark,', 'And led the boat to me.']],
      zh: [['船迟迟未到，潮水涨得很高，', '我在码头边等待。', '一盏提灯在黑暗中摇晃，', '把船引到我跟前。']]
    },
    ode: {
      title: B('To a Library Card', '《致借书证》'), work: 'To a Library Card', credit: original,
      lines: [['Small card, patient keeper of doors,', 'how many lives you lend me!', 'You fit inside one pocket', 'and open onto oceans.']],
      zh: [['小小的卡片，你耐心守着一扇扇门，', '借给我多少种人生啊！', '一个口袋就装得下你，', '你却能打开通向大海的门。']]
    },
    shape: {
      title: B('Puddle', '《水洼》'), work: 'Puddle', credit: original,
      lines: [['drip', 'one drop', 'circles run out', 'the whole sky ripples']],
      zh: [['滴答，', '一滴水落下，', '一圈圈水纹荡开，', '整个天空都起了涟漪。']]
    },
    wind: {
      title: B('Who Has Seen the Wind? · second stanza', '《谁见过风？》· 第二节'), work: 'Who Has Seen the Wind?', indented:true,
      credit: B('Christina Rossetti · Sing-Song, first published 1872', '克里斯蒂娜·罗塞蒂 · 《儿歌集》，初版 1872 年'),
      source: 'https://www.britlit.org/pub/wkpqq2k7/release/1',
      lines: [['Who has seen the wind?', 'Neither you nor I:', 'But when the trees bow down their heads', 'The wind is passing by.']],
      zh: [['谁见过风呢？', '你我都没见过。', '可当树木低下头来，', '风正从这里经过。']]
    },
    tang: {
      title: B('Climbing Stork Tower', '《登鹳雀楼》'), work: '登鹳雀楼', lang: 'zh',
      credit: B('Wang Zhihuan (traditional attribution) · Tang dynasty', '王之涣（通行署名） · 唐代'),
      source: 'https://www.tup.tsinghua.edu.cn/booksCenter/bookcatalog?id=02103501',
      lines: [['白日依山尽，', '黄河入海流。', '欲穷千里目，', '更上一层楼。']],
      en: [['The sun sinks behind the mountains.', 'The Yellow River flows into the sea.', 'To take in the farthest view,', 'Climb one more story.']]
    }
  };

  const formInfo = [
    ['fog', B('Free verse', '自由诗'), B('No fixed meter or rhyme scheme. Sandburg, Whitman, and William Carlos Williams all wrote free verse.',
      '没有固定的格律或韵式。桑德堡、惠特曼和威廉·卡洛斯·威廉斯都写过自由诗。'),
    B('Short and long lines move with the fog. There is no regular beat or end-rhyme pattern.', '长短不一的诗行跟随雾的行动，没有固定的节拍或尾韵。')],
    ['sonnet', B('Sonnet', '十四行诗'), B('A sonnet traditionally has 14 lines. A Shakespearean sonnet has three quatrains and a closing couplet.',
      '十四行诗通常有十四行。莎士比亚式十四行诗有三个四行诗节和一个收尾的二行诗节。'),
    B('This work has 14 lines, with three quatrains and a final couplet that brings the poem’s idea to a close.', '全诗十四行，三个四行诗节之后以两行收束诗意。')],
    ['haiku', B('Haiku', '俳句'), B('A short poem often catching a moment in nature. In English, 5–7–5 syllables is a common teaching convention. Japanese counts sound units called morae, which differ from English syllables.',
      '俳句短小，常捕捉自然中的一瞬。英文写作练习常用三行 5—7—5 音节。日语数的是音拍（mora），与英语音节不同。'),
    B('In this poem about a frog splashing into an old pond, the three lines have 5, 7, and 5 syllables. Count the middle line: A / frog / leaps / in / to / the / pond.', '这首诗写青蛙跳进古池、溅起水响，三行分别有 5、7、5 个音节。数一数中间这行：A／frog／leaps／in／to／the／pond。')],
    ['lear', B('Limerick', '五行打油诗'), B('A playful five-line form with AABBA rhyme. Lines 3 and 4 are usually shorter.',
      '常用来写趣事的五行诗，韵式是 AABBA。第 3、4 行通常较短。'),
    B('Beard / feared / beard frame the shorter Hen / Wren pair.', 'beard／feared／beard 包住中间较短的 Hen／Wren 两行。')],
    ['ballad', B('Ballad', '叙事歌谣'), B('A songlike poem that tells a story. Traditional English ballads often use quatrains, with lines 2 and 4 rhyming.',
      '像歌一样讲故事的诗。传统英语叙事歌谣常用四行一节，第 2、4 行押韵。'),
    B('A late boat, waiting, and a lantern give a sequence of events. Quay (pronounced “key”) rhymes with me in this example.',
      '船迟到、人等候、灯引路，构成连续事件。quay 读作“key”，这里和 me 押韵。')],
    ['ode', B('Ode', '颂诗'), B('A lyric poem that praises or closely considers a subject, sometimes by speaking directly to it.',
      '赞美或细细思索某个对象的抒情诗，有时直接对这个对象说话。'),
    B('The speaker addresses the card and praises the worlds it opens.', '说话者直接对借书证说话，赞美它打开的种种世界。')],
    ['shape', B('Concrete / shape poem', '图形诗'), B('The way words are placed on the page helps make the meaning.',
      '字词在页面上的形状也是诗意的一部分。'),
    B('The lines spread outward like ripples from one drop.', '诗行从短到长铺开，就像一滴水激起的涟漪。')]
  ];
  const samples = [
    [B('End rhyme', '尾韵'), ['We walked beneath the streetlight’s glow.', 'The footprints filled with snow.'], ['我们走在路灯的光下。', '脚印被雪渐渐填满。'],
      B('Glow and snow rhyme across two line endings.', 'glow 和 snow 在两行末尾押韵。')],
    [B('Internal rhyme', '行内韵'), ['A bright kite tugged at my string.'], ['一只明亮的风筝拉扯着我手里的线。'],
      B('Bright and kite rhyme within one line.', 'bright 和 kite 在同一行内押韵。')],
    [B('Slant rhyme', '近似韵'), ['I turned my face toward the sun.', 'The cold had made my fingers numb.'], ['我转过脸朝着太阳。', '寒冷已经冻麻了我的手指。'],
      B('Sun and numb share a vowel and end with similar nasal sounds, /n/ and /m/.', 'sun 和 numb 的元音相同，词尾是相近的鼻音 /n/ 和 /m/。')],
    [B('Alliteration', '头韵'), ['Soft sand slid from my shoes.'], ['细软的沙子从我鞋上滑落。'],
      B('Soft, sand, and slid begin with /s/. Shoes starts with a different sound.', 'soft、sand、slid 都以 /s/ 开头。shoes 的开头发音不同。')],
    [B('Assonance', '元音反复'), ['The green leaves lean east.'], ['绿叶向东倾斜。'],
      B('Listen for the long “ee” vowel in green, leaves, lean, and east.', '听 green、leaves、lean、east 里反复出现的长元音 /iː/。')],
    [B('Consonance', '辅音反复'), ['A black rock stuck in the crack.'], ['一块黑石头卡在裂缝里。'],
      B('The last consonant is /k/ in black, rock, stuck, and crack, even as the vowels change.', 'black、rock、stuck、crack 的末尾辅音都是 /k/，元音却并不都一样。')],
    [B('Onomatopoeia', '拟声'), ['Plop! A pebble fell into the pond.'], ['扑通！一颗石子落进池塘。'],
      B('Plop imitates a short sound of impact in liquid.', 'plop 模仿东西落进液体时短促的一声。')],
    [B('Repetition and refrain', '反复与叠句'), ['The sky turns gray.', 'Keep the lamp on.', 'The last bus leaves.', 'Keep the lamp on.'], ['天空变得灰蒙蒙。', '让灯亮着吧。', '末班车开走了。', '让灯亮着吧。'],
      B('Repetition uses a word or phrase more than once. A refrain is a line or phrase that returns at intervals. Here it ends each pair of lines.',
        '同一个词或短语再次出现，就是反复。叠句是隔一段就重现的词句。这个例子里，每两行就有一次，都出现在第二行。')]
  ];

  const readings = [
    {
      id:'woods',
      intro:B('Listen for the shift from the woods to the road ahead.', '听听说话者的注意力怎样从树林转到前面的路。'),
      steps:[
        [B('Place the speaker', '辨认说话者'), B('A traveler pauses beside snowy woods with a horse. The clues are stopping, little horse, and miles to go.', '一位带着马的行人在雪林边停下。线索是 stopping、little horse 和 miles to go。')],
        [B('The bells and soft snow', '铃声和轻软的雪花'), B('Downy flake describes soft snow. The harness bells break the quiet. The words “dark and deep” describe the woods the speaker stops to watch.', 'downy flake 写出雪花的轻软，harness bells 写马具上的铃声打破了安静。dark and deep 写的是说话者停下来观看的那片幽暗深密的树林。')],
        [B('Follow the turn toward duty', '读出诺言带来的转折'), B('At But, the speaker stops describing the woods and mentions the promises still to keep. The words deep, keep, and sleep link the woods, the promises, and the road ahead by rhyme. Repeating the last line stresses how far the speaker still has to go. One way to read the poem is that it can be worth stopping for a moment even when there’s more to do.', '读到 But，说话者从描写树林转到提起尚未履行的诺言。deep、keep、sleep 押韵，把树林、诺言和接下来的路联系起来。重复末行突出说话者还有很长的路要走。这首诗可以这样理解：即使还有事要做，也值得停下来歇一会儿。')]
      ],
      evidence:[
        [['But I have ', 'promises', ' to keep,'], 1],
        [['And ', 'miles to go', ' before I sleep,'], 1],
        [['And ', 'miles to go', ' before I sleep.'], 1]
      ]
    },
    {
      id:'hope',
      intro:B('Read what happens to the bird’s song in the storm.', '读一读诗里怎样写风暴中的鸟鸣。'),
      steps:[
        [B('Picture the bird', '想象心中的鸟'), B('It perches and sings like a bird inside the soul. The poem describes hope through the sound of the bird’s wordless song.', '希望像鸟一样栖息在心灵中，并在那里歌唱。诗用鸟儿没有歌词的歌声来写希望。')],
        [B('Hear the song through the gale', '在狂风中听见鸟鸣'), B('The gale is harsh, yet the song sounds sweetest in it. Words such as sweetest and warm give the speaker an appreciative tone.', '狂风猛烈，歌声却在风里最动听。sweetest 和 warm 等词流露出说话者的珍爱与感激。')],
        [B('Read the final image', '读结尾的面包屑'), B('The little bird asks for no food even in hardship. One possible theme is that hope can sustain people through difficulty without asking anything in return.', '即使在艰难时，小鸟也不索取食物。诗歌表达了这样一种想法：希望能支撑人渡过难关，又不求回报。')]
      ],
      evidence:[
        [['That ', 'perches', ' in the soul,'], 1],
        [['And ', 'never stops', ' at all,'], 1],
        [['And ', 'sweetest', ' in the gale is heard;'], 1]
      ]
    }
  ];
  const Q = (q, options, explain) => ({q, options, answer:0, explain});
  const checks = {
    lines: [
      Q(B('What do you usually call four lines grouped by blank space?', '四行诗用空白与其他诗行隔开，通常叫什么？'),
        [B('A quatrain', '四行诗节'), B('A couplet', '二行诗节'), B('A tercet', '三行诗节')],
        B('A quatrain is a four-line stanza.', '四行诗节由四个诗行组成。')),
      Q(B('What changes when you break after “drifted”?', '在 drifted 后断行，会改变什么？'),
        [B('Which word gets the emphasis of a line ending', '哪个词落在行末，因而更引人注意'), B('The word order', '词语的顺序'), B('The number of sentences', '句子的数量')],
        B('The words stay in place. The new line ending draws attention to the motion.', '文字顺序没变，新行末突出了漂动这个动作。'))
    ],
    sound: [
      Q(B('In “A bright kite tugged at my string,” where is the rhyme?', 'A bright kite tugged at my string 中，押韵的位置在哪里？'),
        [B('Within one line', '同一行内'), B('Only at line endings', '只在行末'), B('Only at word beginnings', '只在词首')],
        B('Bright and kite rhyme inside the line, so this is internal rhyme.', 'bright 和 kite 在行内押韵，这是行内韵。')),
      Q(B('Which description fits “sun” and “numb”?', 'sun 和 numb 属于哪种情况？'),
        [B('Slant rhyme', '近似韵'), B('Exact rhyme', '完全韵'), B('Alliteration', '头韵')],
        B('The vowel matches, and the two closing nasal sounds are close.', '两个词的元音相同，结尾的鼻音也相近。'))
    ],
    rhythm: [
      Q(B('Which word has a weak–strong pattern?', '哪个词读起来是先轻后重？'),
        [B('a-WAY', 'a-WAY'), B('GAR-den', 'GAR-den'), B('TA-ble', 'TA-ble')],
        B('The second syllable of away gets the stress, giving you an iamb.', 'away 的重音在第二个音节，构成抑扬格音步。')),
      Q(B('Can a free-verse poem have an audible rhythm?', '自由诗可以有听得出来的节奏吗？'),
        [B('Yes, from phrasing and stress', '可以，来自语句分组和重音'), B('Only if every line rhymes', '只有每行都押韵时才可以'), B('Only if every line is the same length', '只有每行一样长时才可以')],
        B('A rhythm can come from speech, pauses, and line breaks.', '语音、停顿和分行都能形成节奏。'))
    ],
    forms: [
      Q(B('Which form characteristically has AABBA and shorter third and fourth lines?', '哪种诗通常用 AABBA 韵式，而且第三、四行较短？'),
        [B('Limerick', '五行打油诗'), B('Sonnet', '十四行诗'), B('Haiku', '俳句')],
        B('Five lines, paired short middle lines, and AABBA are clues to a limerick.', '五行、中间两行较短、韵式 AABBA，都是五行打油诗的线索。')),
      Q(B('The words widen like circles in water. Which feature is doing the work?', '字词排列得越来越宽，像水里的涟漪。起主要作用的是哪一点？'),
        [B('The shape on the page', '纸面上的形状'), B('A repeated end rhyme', '反复出现的尾韵'), B('A repeated meter', '反复出现的格律')],
        B('The widening lines make the ripples visible in a concrete poem.', '图形诗用逐行变宽的排布让涟漪变得可见。'))
    ],
    meaning: [
      Q(B('Which words in “Hope” most directly make the tone appreciative?', '《希望》中，哪两个词最直接流露出赞赏的语气？'),
        [B('Sweetest and warm', 'sweetest 和 warm'), B('Thing and words', 'thing 和 words'), B('Land and sea', 'land 和 sea')],
        B('Sweetest and warm describe the song and the bird’s effect with affection.', 'sweetest 和 warm 分别写歌声动听、小鸟给人温暖，带有喜爱之情。')),
      Q(B('What does “But” do in the second line of Frost’s final stanza?', '弗罗斯特最后一节第二行的 But 有什么作用？'),
        [B('Turns from the woods toward promises', '从树林转向需要履行的诺言'), B('Starts a new description of the horse', '开始描写马的另一种动作'), B('Reveals the name of the owner', '揭晓树林主人的姓名')],
        B('The promise changes the direction of the stanza from stopping to moving on.', '诺言让诗节从停驻转向继续前行。'))
    ],
    comparison: [
      Q(B('Which detail is shared by the two passages?', '两个诗段有什么相同之处？'),
        [B('Lines 2 and 4 rhyme', '第 2、4 行押韵'), B('Each line has five Chinese characters', '每行都有五个汉字'), B('Line 1 repeats as line 4', '第 4 行重复第 1 行')],
        B('The pairs are 流 / 楼 in the Tang poem and I / by in Rossetti.', '唐诗用“流／楼”押韵，罗塞蒂用 I／by 押韵。')),
      Q(B('What change occurs in line 3 of “Climbing Stork Tower”?', '《登鹳雀楼》第三句发生了什么变化？'),
        [B('The scene gives way to a wish to see farther', '从眼前的景色转为想看得更远'), B('The river stops flowing', '河水停止流动'), B('The poem starts describing wind in trees', '诗开始写风吹树木')],
        B('欲 introduces the desire to see farther, and the last line gives the action.', '“欲”引出望得更远的愿望，末句写怎样实现。'))
    ],
    workshop: [
      Q(B('Your haiku estimate shows 5–8–5. What is the best first step?', '你的俳句估算是 5—8—5。最好先做什么？'),
        [B('Say line 2 and count its syllables by ear', '读第二行，亲耳数音节'), B('Add a word to line 1', '给第一行加一个词'), B('Add an end rhyme to every line', '给每一行加上尾韵')],
        B('The tool estimates from spelling. Your spoken count can reveal what to revise.', '工具按拼写估算。读出来才能知道是否需要改。')),
      Q(B('To draft an ABAB stanza, what should match by sound?', '要写 ABAB 四行诗，哪些行的末尾发音应相配？'),
        [B('1 with 3 and 2 with 4', '第 1 行配第 3 行，第 2 行配第 4 行'), B('1 with 2 and 3 with 4', '第 1 行配第 2 行，第 3 行配第 4 行'), B('Only 1 with 4', '只有第 1 行配第 4 行')],
        B('The A endings match each other, and the B endings share a different rhyme.', '两个 A 相押，两个 B 用另一组韵。'))
    ]
  };
  const finalQuestions = [
    Q(B('A sentence runs from line 1 into line 2. Which statement is true?', '一个句子从第 1 行延续到第 2 行。哪句话正确？'),
      [B('Sentence boundaries and line boundaries can differ.', '句子的边界和诗行的边界可以不同。'), B('Each line must have a separate sentence.', '每行必须是一个独立句子。'), B('The lines must rhyme.', '两行一定押韵。'), B('The two lines are two stanzas.', '这两行一定是两个诗节。')],
      B('A verse line is a unit of layout. A sentence is a grammatical unit.', '诗行是排版和节奏的单位，句子是语法单位。')),
    Q(B('What best explains “Soft sand slid” as alliteration?', '为什么 Soft sand slid 是头韵？'),
      [B('The nearby words start with /s/.', '相邻几个词都以 /s/ 开头。'), B('Each word has the same vowel.', '几个词的元音完全相同。'), B('Their endings rhyme exactly.', '它们的词尾完全押韵。'), B('The sounds imitate bells.', '它们的声音模仿铃响。')],
      B('Alliteration repeats the starting consonant sound of nearby words.', '头韵重复相近词语开头的辅音。')),
    Q(B('In “The green leaves lean east,” which repeated sound is an example of assonance?', 'The green leaves lean east 中，哪个反复出现的声音构成元音反复？'),
      [B('The vowel sound in green', 'green 中的元音'), B('The /l/ in leaves', 'leaves 中的 /l/'), B('The /n/ in lean', 'lean 中的 /n/'), B('The /st/ in east', 'east 中的 /st/')],
      B('Green, leaves, lean, and east share the main vowel sound.', 'green、leaves、lean、east 四个词的主要元音相同。')),
    Q(B('Four line endings are “swing,” “blue,” “thing,” and “do.” What is the scheme?', '四行的末词分别是 swing、blue、thing、do。韵式是什么？'),
      [B('ABAB', 'ABAB'), B('AABB', 'AABB'), B('ABBA', 'ABBA'), B('ABCD', 'ABCD')],
      B('Swing rhymes with thing, and blue rhymes with do.', 'swing 与 thing 押韵，blue 与 do 押韵。')),
    Q(B('“Plop!” opens a line about something falling into water. Which device is strongest?', '东西落进水中的诗句以 Plop! 开头。最明显的手法是什么？'),
      [B('Onomatopoeia', '拟声'), B('Refrain', '叠句'), B('End rhyme', '尾韵'), B('Parallelism', '对仗或平行结构')],
      B('Plop imitates the impact sound the line describes.', 'plop 模仿诗句所写的入水声。')),
    Q(B('Which pattern best describes an iamb?', '哪一项是抑扬格音步？'),
      [B('Weak, then strong', '先轻后重'), B('Strong, then weak', '先重后轻'), B('Strong, weak, weak', '重、轻、轻'), B('Weak, weak, strong', '轻、轻、重')],
      B('The stress of an iamb lands on the second of two syllables.', '抑扬格有两个音节，重音落在第二个音节。')),
    Q(B('A poem has 14 lines arranged as three quatrains and a final couplet. Which form fits best?', '一首诗共 14 行，有三个四行诗节和最后的两行。最符合哪种形式？'),
      [B('Shakespearean sonnet', '莎士比亚式十四行诗'), B('Limerick', '五行打油诗'), B('English 5–7–5 haiku', '英语 5—7—5 俳句'), B('Concrete poem', '图形诗')],
      B('Three groups of four and one pair give the 14-line Shakespearean pattern.', '三组四行加最后两行，构成莎士比亚式十四行诗的结构。')),
    Q(B('A short poem tells of a boat lost in fog and rescued at dawn, in songlike stanzas. Which form fits best?', '一首短诗用近似歌谣的诗节，讲了一条船在雾中迷路、黎明获救的故事。最符合哪种形式？'),
      [B('Ballad', '叙事歌谣'), B('Ode', '颂诗'), B('Limerick', '五行打油诗'), B('Haiku', '俳句')],
      B('The sequence of events and the songlike structure point to a ballad.', '连续的事件和歌谣般的结构都指向叙事歌谣。')),
    Q(B('Why call the “I” in Frost’s snowy woods poem a traveler?', '为什么把弗罗斯特雪林诗中的“我”称为行人？'),
      [B('The speaker stops with a horse and still has miles to go.', '说话者和马一起停下，还有几英里路要走。'), B('The author’s name is printed above the poem.', '作者姓名印在诗的上方。'), B('Snow always means travel.', '雪总是表示旅行。'), B('An iamb identifies who is talking.', '抑扬格可以指出谁在说话。')],
      B('An inference about the speaker needs details from the words the speaker says.', '判断说话者的身份，可以从说话者自己说出的细节推断。')),
    Q(B('Which detail most directly creates a quiet mood in “Fog”?', '《雾》中，哪个细节最直接营造安静的氛围？'),
      [B('“on silent haunches”', '“on silent haunches”（无声地蹲坐）'), B('“and then moves on”', '“and then moves on”（然后离去）'), B('“over harbor and city”', '“over harbor and city”（在港口和城市上方）'), B('“It sits looking”', '“It sits looking”（它坐着看）')],
      B('The word silent directly suggests a near-soundless scene.', 'silent 直接写出了几乎没有声音的景象。')),
    Q(B('How does the repeated last line in Frost’s woods poem support a theme?', '雪林诗末行重复，怎样帮助表现主旨？'),
      [B('It keeps the remaining distance in mind, stressing the pull of responsibility.', '它让人记住还有路要走，突出责任催人继续前行。'), B('It proves the traveler stays by the woods.', '它证明行人留在树林边。'), B('It gives each stanza the same last line.', '它让各节的末行都相同。'), B('It changes the setting from winter to summer.', '它把冬天的场景变成了夏天。')],
      B('The line repeats after the speaker mentions promises, adding weight to the duty to go on.', '说话者提到诺言之后，末行重复，强调了继续赶路的责任。')),
    Q(B('How does the storm stanza of “Hope” build on its opening?', '《希望》中的风暴一节怎样承接开头？'),
      [B('It puts the singing bird in hardship, showing how hope can endure.', '它把歌唱的小鸟放进困境，写出希望如何持久。'), B('It switches to a new speaker who dislikes the bird.', '它换成了一个不喜欢鸟的新说话者。'), B('It explains why the bird leaves for a warmer place.', '它解释小鸟为什么飞去温暖的地方。'), B('It shows that hope can last only in good weather.', '它说明希望只能在好天气里持续。')],
      B('The song that begins in the first stanza sounds sweetest in the gale, a test of its persistence.', '第一节里的歌声在狂风中最动听，说明它经得起考验。'))
  ];
  function readControl(clip, label = listen) {
    return '<button type="button" class="speak" data-poetry-read="' + escape(JSON.stringify(clip)) + '">' +
      tr(label) + '</button>';
  }
  document.addEventListener('click', event => {
    const control = event.target.closest('[data-poetry-read]');
    if (control) readClip(JSON.parse(control.dataset.poetryRead), control);
  });
  let readRun = 0;
  async function readClip(clip, control) {
    const run = ++readRun;
    if (control.dataset.reading) {
      Lab.stopSpeech();
      return;
    }
    Lab.unhalt();
    if (clip.lines.length === 1) {
      Lab.speak(clip.lines[0], {lang:clip.lang});
      return;
    }
    const label = control.textContent;
    control.dataset.reading = 'true';
    control.textContent = L(B('⏹ Stop reading', '⏹ 停止朗读'));
    try {
      for (const [index, part] of clip.lines.entries()) {
        if (run !== readRun || Lab.speechHalted() || !control.getClientRects().length) return;
        if (index && Lab.speaking()) return;
        Lab.speak(part, {lang:clip.lang, inner:true});
        await Lab.whenSpoken();
        if (index < clip.lines.length - 1 && run === readRun && !Lab.speechHalted()) {
          await new Promise(resolve => setTimeout(resolve, 2500));
        }
      }
    } finally {
      delete control.dataset.reading;
      control.textContent = label;
    }
  }
  function verseMarkup(stanzas, lang, indented = false) {
    return stanzas.map(lines => '<p lang="' + languageName(lang) + '">' + lines.map((line, index) =>
      '<span class="poetry-line' + (indented && index % 2 ? ' poetry-static-indent' : '') + '">' + escape(line) + '</span>'
    ).join('') + '</p>').join('');
  }
  function studyFold(work, stanzas, lang = 'zh') {
    const label = lang === 'zh' ? translation : B('English study translation', '英文学习译文');
    return '<details class="poetry-fold" data-read-style="verse" data-work="' + escape(work) + '"><summary>' + tr(label) +
      '</summary><div class="poetry-verse">' + verseMarkup(stanzas, lang) + '</div>' +
      readControl(verse(work, verseUnits(stanzas, lang), lang)) + '</details>';
  }
  function poemCredit(poem) {
    const source = B('Text source', '文本来源');
    return '<p class="poetry-credit" data-noread>' + tr(poem.credit) + (poem.source ?
      ' · <a href="' + escape(poem.source) + '">' + tr(source) + '</a>' : '') + '</p>';
  }
  function shapeVerse(lines) {
    return '<p class="poetry-verse poetry-shape" lang="en" data-nopy>' + lines.map(line =>
      '<span>' + escape(line) + '</span>').join('') + '</p>';
  }
  const modernSpellings = {
    Summers:'summer’s', louely:'lovely', windes:'winds', Maie:'May', Sommers:'summer’s', heauen:'heaven',
    'dimm’d':'dimmed', euery:'every', 'some-time':'sometime', natures:'nature’s', 'vntrim’d':'untrimmed',
    eternall:'eternal', Sommer:'summer', loose:'lose', 'wandr’st':'wander’st', breath:'breathe', liues:'lives', giues:'gives'
  };
  const spokenStanzas = poem => poem.work === 'Sonnet 18'
    ? poem.lines.map(lines => lines.map(line => line.replace(/[\w’]+(?:-[\w’]+)*/g, word => modernSpellings[word] || word)))
    : poem.lines;
  function poemMarkup(poem, shape = false) {
    const lang = poem.lang || 'en';
    const reference = poem.sourceNote;
    return '<div data-read-style="verse" data-work="' + escape(poem.work) + '">' + poemCredit(poem) +
      (shape ? shapeVerse(poem.lines[0]) : '<div class="poetry-verse">' + verseMarkup(poem.lines, lang, poem.indented) + '</div>') +
      readControl(verse(poem.work, verseUnits(spokenStanzas(poem), lang), lang)) +
      (poem.note ? '<p class="poetry-help">' + tr(poem.note) + '</p>' : '') +
      (reference ? '<p class="poetry-help"><a href="' + escape(reference.url) + '">' + tr(reference.label) + '</a></p>' : '') +
      (poem.zh ? studyFold(poem.work, poem.zh) : studyFold(poem.work, poem.en, 'en')) + '</div>';
  }

  const words = 'At the bus stop, a paper boat drifted past my shoes. I let it go.'.split(' ');
  const boatTranslation = $('#boat-translation').textContent;
  $('#boat-translation-read').dataset.poetryRead = JSON.stringify(verse('Paper Boat', [boatTranslation], 'zh'));
  const breaks = new Set();
  const slider = $('#break-slider');
  slider.max = words.length - 1;
  const gapButtons = [];
  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.className = 'poetry-gap';
    span.append(word);
    if (index < words.length - 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'poetry-tap';
      button.textContent = '↵';
      const gap = index + 1;
      button.addEventListener('click', () => {
        if (Number(slider.value) === gap) {
          slider.value = 0;
          breaks.delete(gap);
        } else if (!breaks.delete(gap)) breaks.add(gap);
        updateBreaks();
      });
      span.append(button);
      gapButtons.push(button);
    }
    $('#break-tokens').append(span, ' ');
  });
  function updateBreaks() {
    const position = Number(slider.value);
    const active = new Set([...breaks, position].filter(Boolean));
    const lines = [];
    let start = 0;
    words.forEach((_, index) => {
      const end = index + 1;
      if (active.has(end) || end === words.length) {
        lines.push(words.slice(start, end).join(' '));
        start = end;
      }
    });
    gapButtons.forEach((button, index) => {
      button.setAttribute('aria-pressed', active.has(index + 1));
      button.setAttribute('aria-label', L(B('Line break after ' + words[index], '在 ' + words[index] + ' 之后断行')));
    });
    const location = position ? words[position - 1] : L(B('None', '无'));
    slider.setAttribute('aria-valuetext', position ? L(B('After ' + location, '在 ' + location + ' 之后')) : location);
    $('#break-position').textContent = location;
    const preview = $('#break-preview');
    preview.replaceChildren(...lines.map((line, index) => {
      const row = document.createElement('span');
      row.className = 'poetry-line';
      const split = line.lastIndexOf(' ') + 1;
      if (index === lines.length - 1) row.textContent = line;
      else {
        const mark = document.createElement('mark');
        mark.textContent = line.slice(split);
        row.append(line.slice(0, split), mark);
      }
      return row;
    }));
    preview.dataset.readPara = JSON.stringify([lines.join('\n')]);
    $('#break-count').textContent = L(B(lines.length + (lines.length === 1 ? ' line' : ' lines'), lines.length + ' 行'));
    $('#break-read').dataset.poetryRead = JSON.stringify(verse('Paper Boat', [lines.join('\n')]));
    $('.paper-boat').style.setProperty('--boat-travel', position * 100 / Number(slider.max) + '%');
  }
  slider.addEventListener('input', updateBreaks);
  $('#break-reset').addEventListener('click', () => {
    breaks.clear();
    slider.value = 0;
    updateBreaks();
  });

  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const motionScenes = new Map();
  function renderMotion() {
    for (const [scene, state] of motionScenes) {
      const running = !motionPreference.matches && !state.paused;
      scene.classList.toggle('is-moving', running && state.visible && !document.hidden);
      state.button.hidden = motionPreference.matches;
      const label = L(running ? state.pause : state.resume);
      // Replacing an unchanged Chinese label removes its ruby until pinyin runs again.
      if (state.label !== label) {
        state.button.textContent = label;
        state.label = label;
      }
    }
  }
  const motionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => { motionScenes.get(entry.target).visible = entry.isIntersecting; });
    renderMotion();
  }, {threshold:0.1});
  function setupMotion(scene, button, pause, resume) {
    const rect = scene.getBoundingClientRect();
    const state = {button, pause, resume, paused:false, visible:rect.top < innerHeight && rect.bottom > 0};
    motionScenes.set(scene, state);
    motionObserver.observe(scene);
    button.onclick = () => { state.paused = !state.paused; renderMotion(); };
  }
  motionPreference.addEventListener('change', renderMotion);
  document.addEventListener('visibilitychange', renderMotion);
  setupMotion($('.poetry-night'), $('#night-pause'), B('Pause snowfall', '暂停落雪'), B('Resume snowfall', '继续落雪'));
  setupMotion($('#rhythm [data-motion-scene]'), $('#stress-play'), B('Pause beat', '暂停节拍'), B('Resume beat', '继续节拍'));
  setupMotion($('#forms [data-motion-scene]'), $('#ripple-pause'), B('Pause ripples', '暂停涟漪'), B('Resume ripples', '继续涟漪'));

  const pines = $('.night-pines');
  for (let index = 0; index < 30; index++) {
    const tree = document.createElement('i');
    const near = index % 3 === 0;
    const x = (index * 53 % 101);
    tree.style.setProperty('--tree-x', x + '%');
    tree.style.setProperty('--tree-size', (near ? 35 + index * 17 % 43 : 13 + index * 23 % 26) + '%');
    tree.style.setProperty('--tree-base', (near ? 10 + index * 11 % 15 : 25 + index * 7 % 12) + '%');
    tree.classList.toggle('tree-near', near);
    pines.append(tree);
  }
  for (const [layer, host] of $$('.night-snow').entries()) {
    for (let index = 0; index < 37; index++) {
      const flake = document.createElement('i');
      flake.style.setProperty('--snow-x', (index * 41 % 103) + '%');
      flake.style.setProperty('--snow-y', (index * 31 % 99) + '%');
      flake.style.setProperty('--snow-time', (8 + index * 7 % 12 - layer * 3) + 's');
      flake.style.setProperty('--snow-delay', (-index * 2.7) + 's');
      flake.style.setProperty('--snow-size', (1 + layer + index * 13 % 3) + 'px');
      host.append(flake);
    }
  }
  const nightSlider = $('#night-line');
  function updateNight() {
    const step = Number(nightSlider.value);
    $$('#night-verse .poetry-line').forEach((line, index) => {
      const current = index + 1 === step;
      line.classList.toggle('is-current', current);
      line.setAttribute('aria-current', current);
    });
    $('#night-position').textContent = step + ' / 4';
    $('.poetry-night').style.setProperty('--night-turn', (step - 1) / 3);
    nightSlider.setAttribute('aria-valuetext', L(B('Line ' + step + ' of 4', '第 ' + step + ' 行，共 4 行')));
  }
  function renderNight() {
    const {work, lines, zh} = poems.woods;
    const clip = (Lab.lang === 'zh' ? zh : lines)[3].join('\n');
    $('#night-verse').dataset.readPara = JSON.stringify([clip]);
    $('#night-listen').innerHTML = readControl(verse(work, [clip], Lab.lang));
    updateNight();
  }
  nightSlider.addEventListener('input', updateNight);

  function switcher(values, selected, host, choose) {
    host.replaceChildren(...values.map((value, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'poetry-choice';
      button.textContent = L(value);
      button.setAttribute('aria-pressed', index === selected);
      button.addEventListener('click', () => choose(index));
      return button;
    }));
  }

  const rhymeExercises = [
    {poem:poems.gold, scheme:'AABB', sounds:['/oʊld/', '/aʊər/'],
      title:B('Nothing Gold Can Stay · first four lines', '《留不住的金色》· 前四行'),
      why:B('Gold and hold make one pair. Flower and hour make the next.', 'gold／hold 为一组，flower／hour 为下一组。')},
    {poem:poems.swing, scheme:'ABAB', sounds:['/ɪŋ/', '/uː/'],
      why:B('Swing and thing alternate with blue and do.', 'swing／thing 和 blue／do 两组韵交替出现。')}
  ];
  const rhymeLetters = rhymeExercises.map(() => ['', '', '', '']);
  let rhymeIndex = 0;
  let rhymeFocus = 'A';
  function updateRhyme() {
    const choices = rhymeLetters[rhymeIndex];
    $$('#rhyme-editor button').forEach((button, index) => {
      const label = choices[index] || '·';
      button.textContent = (index + 1) + ' → ' + label;
      button.setAttribute('aria-label', L(B('Line ' + (index + 1) + ' rhyme mark ' + label, '第 ' + (index + 1) + ' 行，韵式字母 ' + label)));
    });
    const current = choices.map(letter => letter || '·').join('');
    $('#rhyme-current').textContent = L(B('Your marks ', '你的记号 ')) + current;
    $$('#rhyme-text [data-rhyme]').forEach(row => {
      const on = row.dataset.rhyme === rhymeFocus;
      row.classList.toggle('is-current', on);
      $('.rhyme-ending', row).setAttribute('aria-pressed', on);
    });
  }
  function renderRhyme(focusSwitch = false) {
    const {poem, scheme, sounds, why} = rhymeExercises[rhymeIndex];
    const excerpts = poem.lines[0].slice(0, scheme.length);
    switcher(rhymeExercises.map(exercise => exercise.title || exercise.poem.title), rhymeIndex, $('#rhyme-switch'), index => {
      rhymeIndex = index;
      rhymeFocus = 'A';
      renderRhyme(true);
    });
    const rows = excerpts.map((line, index) => {
      const split = line.lastIndexOf(' ') + 1;
      const ending = line.slice(split);
      const letter = scheme[index];
      const sound = sounds['AB'.indexOf(letter)];
      return '<div class="poetry-rhyme-row" data-rhyme="' + letter + '">' +
        '<p lang="en" data-nopy>' + escape(line.slice(0, split)) +
        '<button type="button" class="poetry-tap rhyme-ending" data-rhyme-line="' + index + '">' + escape(ending) +
        '<span class="poetry-letter"> ' + letter + '</span></button></p>' +
        '<span class="poetry-rhyme-sound" lang="en" data-nopy>' + escape(sound) + '</span></div>';
    });
    $('#rhyme-text').innerHTML = '<div data-read-style="verse" data-work="' + escape(poem.work) + '">' +
      '<div class="poetry-verse" data-read-para="' + escape(JSON.stringify([excerpts.join('\n')])) + '">' + rows.join('') + '</div>' +
      '<p class="poetry-rhyme-key"><b>' + scheme + '</b> <span>' + tr(why) + '</span></p>' +
      readControl(verse(poem.work, [excerpts.join('\n')])) + poemCredit(poem) +
      studyFold(poem.work, [poem.zh[0].slice(0, scheme.length)]) + '</div>';
    $('#rhyme-text .poetry-verse').lang = 'en';
    $$('#rhyme-text .rhyme-ending').forEach((button, index) => {
      button.onclick = () => {
        rhymeFocus = scheme[index];
        updateRhyme();
        readClip(verse(poem.work, [excerpts[index]]), button);
      };
    });
    switcher(excerpts.map(() => B('Change mark', '改韵标')), -1, $('#rhyme-editor'), index => {
      const choices = rhymeLetters[rhymeIndex];
      const options = ['', ...'ABCD'];
      choices[index] = options[(options.indexOf(choices[index]) + 1) % options.length];
      updateRhyme();
    });
    $$('#rhyme-editor button').forEach(button => button.removeAttribute('aria-pressed'));
    updateRhyme();
    if (focusSwitch) $('#rhyme-switch').children[rhymeIndex].focus();
  }
  $('#rhyme-reset').onclick = () => { rhymeLetters[rhymeIndex].fill(''); updateRhyme(); };

  function renderSounds() {
    $('#sound-examples').innerHTML = samples.map(([name, lines, zh, explanation], i) => {
      const display = lines.map(line => '<div class="poetry-rhyme-row"><span lang="en" data-nopy>' + escape(line) +
        '</span>' + readControl(verse(name.en, [line]), B('🔊 Line', '🔊 本行')) + '</div>').join('');
      return '<details' + (!i ? ' open' : '') + ' data-read-style="verse" data-work="' + escape(name.en) + '"><summary>' +
        tr(name) + '</summary><div class="poetry-verse" lang="en" data-read-para="' +
        escape(JSON.stringify([lines.join('\n')])) + '">' + display + '</div>' +
        (lines.length > 1 ? readControl(verse(name.en, [lines.join('\n')]), B('🔊 Hear the lines together', '🔊 连起来听')) : '') +
        '<p>' + tr(explanation) +
        '</p>' + studyFold(name.en, [zh]) + '</details>';
    }).join('');
  }

  const stressLines = [
    {stanza:3, line:2, syllables:['And','miles','to','go','be','fore','I','sleep'], strong:[1,3,5,7]},
    {stanza:0, line:2, syllables:['He','will','not','see','me','stop','ping','here'], strong:[1,3,5,7]},
    {stanza:2, line:0, syllables:['He','gives','his','har','ness','bells','a','shake'], strong:[1,3,5,7]}
  ];
  const stressChoices = stressLines.map(({strong}) => new Set(strong));
  const stressLabels = [
    B('Miles to go', '还要赶路'), B('Watching the snow', '停下观雪'), B('Harness bells', '马具铃响')
  ];
  let stressIndex = 0;
  const stressSpeed = $('#stress-speed');
  function updateSpeed() {
    $('#stress-rate').textContent = L(B(stressSpeed.value + ' bpm', '每分钟 ' + stressSpeed.value + ' 拍'));
    $('#stress-panel').style.setProperty('--beat-cycle', 480 / Number(stressSpeed.value) + 's');
  }
  stressSpeed.oninput = updateSpeed;
  function updateStress() {
    const chosen = stressChoices[stressIndex];
    $$('#stress-panel [data-syllable]').forEach((button, index) => {
      button.setAttribute('aria-pressed', chosen.has(index));
      button.setAttribute('aria-label', L(B(button.textContent + ', ' + (chosen.has(index) ? 'strong' : 'weak'),
        button.textContent + (chosen.has(index) ? '，重拍' : '，轻拍'))));
    });
  }
  function renderStress(focusSwitch = false) {
    const {stanza, line, syllables} = stressLines[stressIndex];
    const poem = poems.woods;
    const text = poem.lines[stanza][line];
    switcher(stressLabels, stressIndex, $('#stress-switch'), index => { stressIndex = index; renderStress(true); });
    $('#stress-panel').innerHTML = '<div data-read-style="verse" data-work="' + escape(poem.work) + '">' +
      '<div class="poetry-beats">' +
      syllables.map((syllable, index) => '<button type="button" lang="en" data-nopy class="poetry-tap poetry-syllable" data-syllable' +
        ' style="--beat-index:' + index + '"><i aria-hidden="true"></i>' + escape(syllable) + '</button>').join('') +
      '</div><p class="poetry-verse" lang="en" data-nopy>' + escape(text) + '</p>' +
      readControl(verse(poem.work, [text])) + studyFold(poem.work, [[poem.zh[stanza][line]]]) + '</div>';
    $$('#stress-panel [data-syllable]').forEach((button, index) => {
      button.onclick = () => {
        const chosen = stressChoices[stressIndex];
        if (!chosen.delete(index)) chosen.add(index);
        updateStress();
      };
    });
    updateSpeed();
    updateStress();
    if (focusSwitch) $('#stress-switch').children[stressIndex].focus();
  }
  $('#stress-reset').onclick = () => {
    stressChoices[stressIndex] = new Set(stressLines[stressIndex].strong);
    updateStress();
  };

  const rippleSlider = $('#ripple-width');
  function updateRipple() {
    $('#ripple-value').textContent = rippleSlider.value + '%';
    $('#ripple-stage').style.setProperty('--spread', rippleSlider.value / 100);
  }
  rippleSlider.oninput = updateRipple;
  function renderRipple() {
    const poem = poems.shape;
    const lines = (Lab.lang === 'zh' ? poem.zh : poem.lines)[0];
    const text = lines.join('\n');
    const host = $('#ripple-poem');
    host.lang = languageName(Lab.lang);
    host.dataset.readStyle = 'verse';
    host.dataset.work = poem.work;
    host.dataset.readPara = JSON.stringify([text]);
    host.innerHTML = '<p>' + lines.map((line, index) =>
      '<span class="ripple-line" style="--line-index:' + index + '">' + escape(line) + '</span>').join('') + '</p>';
    $('#ripple-listen').innerHTML = readControl(verse(poem.work, [text], Lab.lang));
    updateRipple();
  }
  function renderForms() {
    $('#form-guide').innerHTML = formInfo.map(([id, name, definition, explanation]) => {
      const poem = poems[id];
      return '<details class="poetry-fold"><summary>' + tr(name) + ' · ' + tr(poem.title) + '</summary>' +
        poemMarkup(poem, id === 'shape') + '<p>' + tr(definition) + '</p><p>' + tr(explanation) + '</p></details>';
    }).join('');
    $('#forms-library').innerHTML = ['fog','wheel','gold','sonnet','haiku','lear','ballad','ode','shape'].map(id => {
      const poem = poems[id];
      return '<details class="poetry-fold"><summary>' + tr(poem.title) + '</summary>' + poemMarkup(poem, id === 'shape') + '</details>';
    }).join('');
  }

  const closeClues = [
    [
      B('“Promises” turns the speaker toward responsibility.', 'promises（诺言）让说话者想起肩负的责任。'),
      B('“Miles to go” gives the reader a sense of the unfinished journey.', 'miles to go（还有路要走）写出旅程尚未结束。'),
      B('Repeating the line emphasizes how far the speaker still has to go.', '末行重复，强调说话者还有很长的路要走。')
    ],
    [
      B('“Perches” pictures hope as a bird settling inside the soul.', 'perches（栖息）让人想象一只鸟落在心里。'),
      B('“Never stops” makes the bird’s song feel continuous.', 'never stops（从未停歇）让人感到歌声一直在。'),
      B('“Sweetest” shows how warmly the speaker describes the song.', 'sweetest（最动听）写出了说话者对歌声的珍爱。')
    ]
  ];
  const selectedClues = [1, 1];
  function renderCloseReadings() {
    $('#close-readings').innerHTML = readings.map(({id, intro, steps, evidence}, index) => {
      const poem = poems[id];
      const fragments = evidence.map(([parts, selected], lineIndex) => '<li class="poetry-line">' +
        parts.map((part, partIndex) => partIndex === selected ?
          '<button type="button" class="poetry-tap" data-evidence="' + lineIndex + '">' + escape(part) + '</button>' :
          escape(part)).join('') + '</li>').join('');
      const excerpt = evidence.map(([parts]) => parts.join(''));
      return '<article class="card poetry-box poetry-stage" data-close="' + index + '"><h3>' + tr(poem.title) + '</h3>' +
        '<ul class="poetry-verse poetry-evidence" lang="en" data-nopy data-read-style="verse" data-work="' + escape(poem.work) +
        '" data-read-para="' + escape(JSON.stringify([excerpt.join('\n')])) + '">' + fragments + '</ul>' +
        '<p class="clue-note" aria-live="polite"></p>' + readControl(verse(poem.work, [excerpt.join('\n')])) +
        '<p>' + tr(intro) + '</p><p class="poetry-help">' + tr(B('Tap a highlighted phrase to read what it tells you.', '点一下标出的词组，看看它说明了什么。')) + '</p>' +
        '<details class="poetry-fold"><summary>' + tr(B('Read the original and translation', '读原诗和译文')) + '</summary>' +
        poemMarkup(poem) + '</details><dl class="reading-steps">' + steps.map(([name, explanation]) =>
          '<dt>' + tr(name) + '</dt><dd>' + tr(explanation) + '</dd>').join('') + '</dl></article>';
    }).join('');
    readings.forEach((_, index) => {
      const host = $('[data-close="' + index + '"]');
      const buttons = $$('[data-evidence]', host);
      function updateClue() {
        buttons.forEach((button, lineIndex) => button.setAttribute('aria-pressed', lineIndex === selectedClues[index]));
        $('.clue-note', host).textContent = L(closeClues[index][selectedClues[index]]);
      }
      buttons.forEach((button, lineIndex) => button.onclick = () => { selectedClues[index] = lineIndex; updateClue(); });
      updateClue();
    });
  }

  const compareNotes = [
    B('Wang gives us a setting sun. Rossetti introduces the invisible wind.', '王之涣从落日写起。罗塞蒂引出看不见的风。'),
    B('Listen to 流 and “I.” Both sounds will come back in line four.', '听第二行的“流”和 I。第四行会分别回到这两组韵。'),
    B('“欲” brings in a wish. “But” brings in the bending trees.', '“欲”引出愿望。But 把目光转向低头的树。'),
    B('The tower gives a wider view. The bending trees show that the wind is blowing. Listen for 楼 and “by.”', '登楼可以看得更远。树枝弯下来，说明风正在吹。听听“楼”和 by。')
  ];
  const compareSlider = $('#compare-step');
  function updateComparison() {
    const index = Number(compareSlider.value) - 1;
    $$('#compare-poems .compare-original').forEach(verse => {
      $$('.poetry-line', verse).forEach((line, lineIndex) => {
        const current = index === lineIndex;
        line.classList.toggle('is-current', current);
        line.setAttribute('aria-current', current);
      });
    });
    $('#compare-value').textContent = (index + 1) + ' / 4';
    $('#compare-note').textContent = L(compareNotes[index]);
  }
  compareSlider.oninput = updateComparison;
  function renderComparison() {
    $('#compare-poems').innerHTML = [poems.tang, poems.wind].map(poem => {
      const lang = poem.lang || 'en';
      return '<article class="compare-poem" data-read-style="verse" data-work="' + escape(poem.work) + '">' +
        '<h3>' + tr(poem.title) + '</h3><div class="poetry-verse compare-original">' + verseMarkup(poem.lines, lang, poem.indented) + '</div>' +
        readControl(verse(poem.work, verseUnits(poem.lines, lang), lang)) + poemCredit(poem) +
        (poem.zh ? studyFold(poem.work, poem.zh) : studyFold(poem.work, poem.en, 'en')) + '</article>';
    }).join('');
    updateComparison();
  }

  const model = {
    work:'Rain at the Bus Stop', lines:['Rain on the bus stop', 'One drop slips off the bench edge', 'A small splash below'],
    zh:['雨落公交站，', '一滴水滑下长椅边缘，', '下方响起轻轻一声。']
  };
  function renderModel() {
    const lines = Lab.lang === 'zh' ? model.zh : model.lines;
    $('#draft-model').innerHTML = '<div class="poetry-verse" data-read-style="verse" data-work="' + escape(model.work) + '">' +
      verseMarkup([lines], Lab.lang) + '</div>' + readControl(verse(model.work, [lines.join('\n')], Lab.lang)) +
      studyFold(model.work, [Lab.lang === 'zh' ? model.lines : model.zh], Lab.lang === 'zh' ? 'en' : 'zh');
  }


  const checkState = {};
  function renderChecks() {
    const key = reviewTopic;
    const host = $('#review-questions');
    const state = checkState[key] ||= checks[key].map(q => ({order:Lab.shuffle(q.options.map((_, i) => i)), selected:-1}));
    host.replaceChildren();
    checks[key].forEach(({q, options, answer, explain}, index) => {
      const record = state[index];
      const field = document.createElement('fieldset');
      field.innerHTML = '<legend>' + tr(q) + '</legend><div class="poetry-flex"></div>' +
        '<p class="poetry-feedback" aria-live="polite"></p>';
      const choices = $('.poetry-flex', field);
      const feedback = $('.poetry-feedback', field);
      function showAnswer(reveal) {
        [...choices.children].forEach((button, i) => {
          const picked = i === record.selected;
          button.setAttribute('aria-pressed', picked);
          button.dataset.mark = picked ? (record.order[i] === answer ? 'right' : 'wrong') : '';
        });
        feedback.textContent = reveal ? L(record.order[record.selected] === answer ?
          B('Correct. ', '答对了。') : B('Try again. ', '再试一次。')) + L(explain) : '';
      }
      switcher(record.order.map(i => options[i]), record.selected, choices, selected => {
        record.selected = selected;
        showAnswer(true);
      });
      showAnswer(record.selected >= 0);
      host.append(field);
    });
  }

  const writer = $('#writer-form');
  const writerForms = {
    haiku: {length:3, syllables:[5,7,5], prompt:B('Catch a small change in nature. Set the scene, show an action, and leave the reader with one sense detail.',
      '捕捉自然中的一个小变化。先交代场景，再写动作，最后留给读者一个感官细节。')},
    quatrain: {length:4, rhyme:'ABAB', prompt:B('Start with a place and give it one clear image. End lines 1 and 3 with one rhyme and lines 2 and 4 with another.',
      '先写一个地方，用一个清晰的意象写出它。第 1、3 行用一组韵，第 2、4 行用另一组韵。')},
    free: {length:4, prompt:B('Write about an everyday object. Break a line just before or after the word you want the reader to notice. Use as many of the four spaces as you need.',
      '写一件寻常物品。试着在想突出的词前或词后断行。四个空格按需要使用。')},
    limerick: {length:5, rhyme:'AABBA', prompt:B('Introduce a character in lines 1–2, tell what happens in two shorter lines, and bring back the first rhyme for the surprise.',
      '前两行介绍一个人物，中间两短行写发生的事，最后回到第一组韵，写一个出人意料的结尾。')}
  };
  const storageKey = 'lab-poetry-drafts-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (error) {}
  const drafts = {};
  for (const [key, form] of Object.entries(writerForms)) {
    const before = saved[key];
    drafts[key] = {
      lines:Array.from({length:form.length}, (_, i) => typeof before?.lines?.[i] === 'string' ? before.lines[i].slice(0, 130) : ''),
      labels:Array.from({length:form.length}, (_, i) => ['A','B','C','D','E'].includes(before?.labels?.[i]) ? before.labels[i] : '')
    };
  }
  if (Object.hasOwn(writerForms, saved.form)) writer.value = saved.form;
  function saveDrafts() {
    try { localStorage.setItem(storageKey, JSON.stringify({...drafts, form:writer.value})); } catch (error) {}
  }
  function syllableEstimate(line) {
    const known = {a:1, an:1, the:1, every:2, fire:1, hour:1, little:2, people:2, poem:2, quiet:2, rhythm:2, water:2,
      does:1, goes:1, through:1, our:1, beautiful:3, orange:2, idea:3, created:3, naked:2, rugged:2, sacred:2, wicked:2};
    return (line.toLowerCase().match(/[a-z]+(?:['’][a-z]+)*/g) || []).reduce((sum, raw) => {
      const word = raw.replace(/['’]/g, '');
      if (Object.hasOwn(known, word)) return sum + known[word];
      // The -ed in walked is silent as a syllable, while the -ed in wanted is sounded.
      const stem = word.length > 3 && /[^td]ed$/.test(word) ? word.slice(0, -1) : word;
      const pronounced = /[^aeiouy]le$/.test(stem) ? stem : stem.replace(/e$/, '');
      return sum + Math.max(1, (pronounced.match(/[aeiouy]+/g) || []).length);
    }, 0);
  }
  const lastWord = text => text.toLowerCase().match(/[a-z]+(?:['’][a-z]+)*/g)?.at(-1);
  function updateWriter() {
    const form = writerForms[writer.value];
    const draft = drafts[writer.value];
    $$('#writer-lines input').forEach((input, index) => {
      const text = draft.lines[index].trim();
      const label = draft.labels[index];
      input.setAttribute('aria-label', L(B('Line ' + (index + 1), '第 ' + (index + 1) + ' 行')));
      if (form.syllables) {
        const count = syllableEstimate(text);
        $('#writer-note-' + index).textContent = L(B('Estimated: ' + count + ' / ' + form.syllables[index] + ' syllables',
          '音节估算：' + count + '／' + form.syllables[index]));
      }
      const button = $('#writer-label-' + index);
      if (button) {
        button.disabled = !text;
        button.textContent = text && label ? label : '·';
        button.setAttribute('aria-label', L(B('Line ' + (index + 1) + ' rhyme: ' + (label || 'unmarked'),
          '第 ' + (index + 1) + ' 行的韵：' + (label || '未标记'))));
      }
    });
    $('#writer-preview').innerHTML = verseMarkup([draft.lines], 'en');
    const current = draft.labels.map((letter, index) => draft.lines[index].trim() && letter ? letter : '·').join('');
    const scheme = form.rhyme ?
      L(B('Your scheme ' + current + ' · Target ' + form.rhyme, '你的韵式 ' + current + ' · 目标 ' + form.rhyme)) : '';
    const summary = $('#writer-scheme');
    if (summary.textContent !== scheme) summary.textContent = scheme;
  }
  function renderWriter() {
    const key = writer.value;
    const form = writerForms[key];
    const draft = drafts[key];
    $('#writer-prompt').textContent = L(form.prompt);
    const entries = draft.lines.map((line, index) => {
      const rhyme = form.rhyme ? '<button type="button" class="poetry-tap" id="writer-label-' + index + '"></button>' :
        '<span aria-hidden="true">' + (index + 1) + '</span>';
      return rhyme + '<input type="text" id="writer-line-' + index + '" lang="en" maxlength="130" autocomplete="off" spellcheck="false"' +
        (form.syllables ? ' aria-describedby="writer-note-' + index + '"' : '') + '>' +
        (form.syllables ? '<small id="writer-note-' + index + '"></small>' : '');
    });
    $('#writer-lines').innerHTML = entries.join('');
    draft.lines.forEach((line, index) => {
      const input = $('#writer-line-' + index);
      input.value = line;
      input.oninput = () => {
        if (lastWord(draft.lines[index]) !== lastWord(input.value)) draft.labels[index] = '';
        draft.lines[index] = input.value;
        if (!input.value.trim()) draft.labels[index] = '';
        updateWriter();
        saveDrafts();
      };
      const button = $('#writer-label-' + index);
      if (button) button.onclick = () => {
        const letters = ['', ...'ABCDE'.slice(0, form.length)];
        draft.labels[index] = letters[(letters.indexOf(draft.labels[index]) + 1) % letters.length];
        updateWriter();
        saveDrafts();
      };
    });
    updateWriter();
  }
  writer.onchange = () => { renderWriter(); saveDrafts(); };

  const reviewKeys = Object.keys(checks);
  const reviewLabels = [
    B('Lines', '诗行'), B('Sound', '声音手法'), B('Rhythm', '节奏'), B('Forms', '诗歌形式'),
    B('Close reading', '细读'), B('Two traditions', '中英对读'), B('Writing', '写诗')
  ];
  let reviewTopic = reviewKeys[0];
  function renderReview(focus = false) {
    switcher(reviewLabels, reviewKeys.indexOf(reviewTopic), $('#review-topics'), index => {
      reviewTopic = reviewKeys[index];
      renderReview(true);
    });
    renderChecks();
    if (focus) $('#review-topics').children[reviewKeys.indexOf(reviewTopic)].focus();
  }

  const staticCopy = $$('[data-zh], [data-zh-html]').filter(el => !el.closest('[data-noread]')).map(el => {
    const translated = document.createElement('div');
    translated.innerHTML = el.dataset.zhHtml || escape(el.dataset.zh);
    return B(el.textContent.trim(), translated.textContent.trim());
  });
  const playbackLabels = [
    listen, translation, B('English study translation', '英文学习译文'),
    B('🔊 Line', '🔊 本行'), B('🔊 Hear the lines together', '🔊 连起来听'),
    B('⏹ Stop reading', '⏹ 停止朗读'), B('Your marks', '你的记号'),
    B('Read the original and translation', '读原诗和译文'), B('Tap a highlighted phrase to read what it tells you.', '点一下标出的词组，看看它说明了什么。')
  ];
  Lab.readAll(() => {
    const clips = [];
    const add = (work, lang, lines) => {
      const meta = {style:'verse', work};
      lines.forEach(text => clips.push([text, lang, meta]));
    };
    const addPoem = (work, lang, stanzas) => {
      add(work, lang, [...new Set([...verseUnits(stanzas, lang), ...stanzas.flatMap(stanza => [stanza.join('\n'), ...stanza])])]);
    };
    for (const poem of Object.values(poems)) {
      addPoem(poem.work, poem.lang || 'en', spokenStanzas(poem));
      addPoem(poem.work, poem.zh ? 'zh' : 'en', poem.zh || poem.en);
    }
    for (const [name, lines, zh] of samples) {
      addPoem(name.en, 'en', [lines]);
      addPoem(name.en, 'zh', [zh]);
    }
    for (const lang of ['en','zh']) {
      const poem = poems.gold;
      add(poem.work, lang, [(lang === 'zh' ? poem.zh : poem.lines)[0].slice(0, 4).join('\n')]);
    }
    for (const {id, evidence} of readings) {
      add(poems[id].work, 'en', [evidence.map(([parts]) => parts.join('')).join('\n')]);
    }
    addPoem(model.work, 'en', [model.lines]);
    addPoem(model.work, 'zh', [model.zh]);
    add('Paper Boat', 'en', [words.join(' '), ...[7,8].map(i => words.slice(0,i).join(' ') + '\n' + words.slice(i).join(' '))]);
    add('Paper Boat', 'zh', [boatTranslation]);
    const copy = [
      ...staticCopy, ...playbackLabels, ...reviewLabels, ...stressLabels, ...compareNotes, ...closeClues.flat(),
      ...[...motionScenes.values()].flatMap(({pause, resume}) => [pause, resume]),
      ...Object.values(poems).flatMap(({title, note, sourceNote}) => [title, note, sourceNote?.label].filter(Boolean)),
      ...formInfo.flatMap(([, ...details]) => details),
      ...samples.flatMap(([name, , , explanation]) => [name, explanation]),
      ...rhymeExercises.flatMap(({title, why}) => [title, why].filter(Boolean)),
      ...readings.flatMap(({intro, steps}) => [intro, ...steps.flat()]),
      ...Object.values(writerForms).map(({prompt}) => prompt),
      ...Object.values(checks).flatMap(items => items.flatMap(({q, options, explain}) =>
        [q, ...options, B('Correct. ' + explain.en, '答对了。' + explain.zh),
          B('Try again. ' + explain.en, '再试一次。' + explain.zh)]))
    ];
    for (const {en, zh} of copy) {
      if (en) clips.push(...Lab.paragraphClips(en, 'en').map(text => [text, 'en']));
      if (zh) clips.push(...Lab.paragraphClips(zh, 'zh').map(text => [text, 'zh']));
    }
    return clips;
  });

  const dynamicFolds = ['#rhyme-text','#sound-examples','#stress-panel','#form-guide','#forms-library','#close-readings','#compare-poems','#draft-model'];
  let initial = true;
  Lab.onLang(() => {
    const opened = dynamicFolds.map(selector => $$(selector + ' details').map(details => details.open));
    ++readRun;
    updateBreaks();
    renderNight();
    renderMotion();
    renderRhyme();
    renderSounds();
    renderStress();
    renderRipple();
    renderForms();
    renderCloseReadings();
    renderComparison();
    renderModel();
    renderReview();
    if (initial) renderWriter();
    else {
      $('#writer-prompt').textContent = L(writerForms[writer.value].prompt);
      updateWriter();
      dynamicFolds.forEach((selector, index) => $$(selector + ' details').forEach((details, i) => {
        details.open = opened[index][i] ?? details.open;
      }));
    }
    initial = false;
  });
  Lab.quiz($('#poetry-quiz'), finalQuestions, {count:12});
})();
