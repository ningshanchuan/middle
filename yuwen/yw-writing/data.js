const o = (en, zh) => ({ en, zh });

const SCENE = [
  [o('The summary', '概括'), o('Mom was tired.', '妈妈很累。')],
  [o('The setting', '环境'), o('The north wind howled. Two bowls of noodles steamed under the kitchen light.', '窗外的北风呼呼地刮着。灯下，两碗面冒着热气。')],
  [o('Watch what she does', '看她的动作'), o('Mom lowers her head and takes a big bite of the tangled noodles.', '妈妈低下头，吃了一大口糊成一团的面。')],
  [o('Listen to what she says', '听她说的话'), o('“A little salty,” Mom says. “But these are the best noodles I’ve ever had.”', '“有点咸，可这是妈妈吃过最好吃的面。”')]
];

const PROMPT_EN = [
  ['That moment', ',', ' I', ' grew up'],
  ['____', ' makes', ' life', ' better'],
  ['This', ' too', ' is a kind of', ' happiness'],
  ['It turns out', ',', ' I', ' too', ' can be ____'],
  ['A different kind of', ' scenery']
];

const PLAN_NAMES = [o('Focused scene', '聚焦场景'), o('Wider view', '放宽范围'), o('Different direction', '换个方向')];

const ES_EN = [
  ['It was a winter evening last year. ', 'Outside, the north wind howled. ', 'I had finished my homework. My stomach growled, and Mom still wasn’t home. I looked at the clock. It was already half past eight. ', 'I had no idea how long I would remember that night.'],
  ['Mom was a nurse and had worked late all week. She had called that afternoon. “There are dumplings in the fridge. Cook some for yourself.” The dumplings were gone. All I found was a handful of noodles, two eggs, and some scallions. ', 'She’ll be hungry when she gets home, I thought. I could make two bowls of noodles.'],
  ['I poured water into the pot and turned on the stove, just like Mom. ', 'I tossed in the noodles before the water boiled. They stuck in a lump. An eggshell dropped into the bowl. I fished for it with my chopsticks. ', 'At last the water boiled. ', 'Foam bubbled up and spilled across the stove with a hiss. ', 'I hurried to turn off the heat. By the time the bowls reached the table, a small burn reddened the back of my hand.'],
  ['After nine, the lock clicked and Mom came in. ', 'She froze in the doorway. She looked at the two bowls of clumped noodles, then at me. ', 'She sat down, lowered her head, and took a big bite. I watched her nervously. “Is it… too salty?” ', 'Her eyes reddened. She nodded, then shook her head. “A little salty, but these are the best noodles I’ve ever had.”'],
  ['After dinner I hurried to wash the dishes. Mom sat under the light, rubbing her feet. That was when I noticed her hands. ', 'Thin cracks lined the backs of her hands. Skin curled at the edges of her nails. ', 'I took one hand gently. It felt like sandpaper. Those were the hands that made three hot meals a day.'],
  ['I used to take Mom’s cooking for granted. That moment, I felt a little more grown up. ', 'Growing up means noticing what others do for you and wanting to do something for them in return. ', 'Outside, the north wind still blew. Inside, I felt warm.']
];

const ORDER = [
  [o('Chronological (顺叙)', '顺叙'), [0, 1, 2, 3, 4, 5], o('The main events build from cooking to Mom’s first bite and the narrator’s discovery.', '故事沿着做面、吃面、洗碗推进，最后写出“我”的发现。')],
  [o('Flashback opening (倒叙)', '倒叙'), [3, 0, 1, 2, 4, 5], o('Mom tastes the noodles first. After a transition back in time, the reader learns how dinner happened.', '先写妈妈尝面，再用过渡回到开头，交代这碗面是怎么做的。')],
  [o('Inserted flashback (插叙)', '插叙'), [0, 2, 1, 3, 4, 5], o('Pause the cooking scene to recall Mom’s phone call. Then return to the evening when the door opens.', '煮面时插入下午的那通电话，再接回当晚妈妈开门的场景。')],
  [o('Custom order', '自排顺序'), null, o('Try reading in this order. Add time clues or transitions wherever a reader might lose the thread.', '按这个顺序读一遍。在容易跳脱的地方补上时间提示或过渡句。')]
];

const SIX = [
  [o('Time', '时间'), o('A winter evening', '去年冬天的一个晚上')],
  [o('Place', '地点'), o('The family kitchen', '家里的厨房')],
  [o('People', '人物'), o('Mom and the narrator', '妈妈和“我”')],
  [o('Cause', '起因'), o('Mom works late, so the narrator makes dinner.', '妈妈加班，“我”决定煮面。')],
  [o('Events', '经过'), o('The noodles clump. Mom takes a bite.', '面条煮糊了，妈妈吃下第一口。')],
  [o('Result', '结果'), o('The narrator sees Mom’s cracked hands and begins to understand her care.', '“我”看到妈妈手上的裂口，体会到她的辛劳。')]
];

const STORY_LABELS = [
  o('Setting', '开头'), o('Cause', '起因'), o('Cooking', '做面'),
  o('First bite', '吃面'), o('Discovery', '发现'), o('Reflection', '结尾')
];

const TQ_EN = [
  ['Behind our house was a large garden. People said it was called the Hundred-Plant Garden.', 'Lu Xun names the place immediately, so the reader can follow him into it.'],
  ['It has been over two years since I last saw my father. His back is what I remember most.', 'The opening gives the reader the image that will hold the essay together.'],
  ['Through glistening tears, I see his broad back again, in its cotton gown and black jacket.', 'The image returns late in the essay. It now carries the son’s longing.'],
  ['There were no roads at first. When enough people walk the same ground, a road appears.', 'The road becomes a metaphor. The scene leads to a wider thought about hope and what people do.'],
  ['Kind, dark Earth Mother, may her soul rest forever in your arms!', 'The narrator addresses the earth directly and expresses grief and affection.'],
  ['“Mom, I’ll cook tonight!” I surprised even myself when I said it.', 'Speech puts the reader in the scene and reveals the narrator’s decision.'],
  ['I still remember the taste of those noodles. It was a winter evening last year…', 'A memory from the end leads back into the events that made it matter.'],
  ['I turned off the light. Outside the window, snow fell silently.', 'The quiet image leaves the reader with a feeling after the action has stopped.'],
  ['“How can a blade of grass repay the spring sun?” I never really understood that line by Meng Jiao.', 'The quotation introduces an idea about care. The story can show how the narrator comes to understand it.'],
  ['I had no idea how long I would remember that night.', 'A hint of change gives the reader a reason to keep reading.'],
  ['That moment, I felt as if I had grown up.', 'The last line names the change the story has shown.']
];

const TQ_WHY_ZH = [
  '鲁迅开头就点明地点，带读者走进百草园。',
  '开头点出父亲的背影，为全文定下了线索。',
  '父亲的背影再次出现，寄托了儿子的思念。',
  '把希望比作人走出来的路，由眼前的事写到更深的道理。',
  '用呼告直接表达对阿长的怀念。',
  '人物一开口，读者就听见了“我”做饭的决定。',
  '先写记忆中的面，再回到当晚，从头叙述。',
  '动作结束了。窗外的雪留下安静的余韵。',
  '引用孟郊的诗，引出对亲情的体会。',
  '先写这晚让人难忘，引起读者的期待。',
  '最后一句点出全文所写的成长。'
];

const SORT_MODEL = [
  [o('Action', '动作'), o('She snapped the umbrella open.', '她“啪”地撑开了伞。')],
  [o('Speech', '语言'), o('“Come under my umbrella!” she called.', '“快到伞下！”她喊道。')],
  [o('Thoughts', '心理'), o('I hoped we could still catch the bus.', '我想：但愿还能赶上公交车。')],
  [o('Setting', '环境'), o('Water ran in silver ribbons down the street.', '雨水顺着街面流淌，泛着银光。')]
];

const PROMPTS = [
  { type:o("Full-title prompt (命题作文)", "命题作文"), tk:[["那一刻",1],["，",0],["我",0],["长大了",1]],
    plans:[
      o("Cooking noodles for my exhausted mom — the moment she tasted them, I understood what taking responsibility means.", "给加班回来的妈妈煮面，她吃下第一口的那一刻，我懂得了承担。"),
      o("From primary school to middle school I grew 20 cm taller.", "从小学到初中，我长高了20厘米。"),
      o("The whole spring outing from start to finish — we had lots of fun.", "写一次春游的全过程，大家玩得很开心。")
    ] },
  { type:o("Fill-in-the-blank prompt (半命题作文)", "半命题作文"), tk:[["____",1],["让",0],["生活",0],["更美好",1]],
    plans:[
      o("Reading — after reading The Insect World I started watching the ants in our courtyard, and ordinary days became interesting.", "阅读让生活更美好——读了《昆虫记》，我开始观察小区里的蚂蚁，平凡的日子多了乐趣。"),
      o("Technology — list the benefits of phones, high-speed trains and online shopping.", "科技让生活更美好——列举手机、高铁、网购的好处。"),
      o("Write about a failure that made me very sad.", "写自己一次失败的经历，心里很难过。")
    ] },
  { type:o("Full-title prompt (命题作文)", "命题作文"), tk:[["这",0],["也",1],["是一种",0],["幸福",1]],
    plans:[
      o("Mom’s nagging drove me crazy — until a week at camp without it. Being nagged is also a kind of happiness.", "妈妈的唠叨让我心烦，直到去夏令营一周没人唠叨，我才明白被唠叨也是一种幸福。"),
      o("I got lots of presents on my birthday and felt happy.", "过生日收到很多礼物，我很幸福。"),
      o("Explain what happiness is, quoting many famous sayings.", "论述幸福是什么，引用很多名言。")
    ] },
  { type:o("Fill-in-the-blank prompt (半命题作文)", "半命题作文"), tk:[["原来",1],["，",0],["我",0],["也",1],["很____",1]],
    plans:[
      o("I was always shy — but when the host froze on stage, I stepped up and saved the show. So I can be brave too.", "一向胆小的我，在主持人忘词时站出来救场——原来，我也很勇敢。"),
      o("I have always been great at everything.", "我一直很棒，各方面都很优秀。"),
      o("My classmate Li is very brave.", "写同学小李很勇敢。")
    ] },
  { type:o("Full-title prompt (命题作文)", "命题作文"), tk:[["不一样的",1],["风景",1]],
    plans:[
      o("A night in hospital with Grandpa: nurses and patients cheering each other on — a different kind of scenery.", "陪爷爷住院的一夜，看到护士和病人互相鼓励——这是一道不一样的风景。"),
      o("The scenery I saw on a trip to Mount Huang.", "写去黄山旅游看到的风景。"),
      o("Introduce a scenic spot: tickets, transport, opening hours.", "介绍一个景点的门票、交通和开放时间。")
    ] }
];

const TN = { env:o('Setting (环境描写)','环境描写'), look:o('Appearance (外貌描写)','外貌描写'), act:o('Action (动作描写)','动作描写'), face:o('Expression (神态描写)','神态描写'), talk:o('Speech (语言描写)','语言描写'), mind:o('Thoughts (心理描写)','心理描写'), fig:o('Figure of speech (修辞：比喻)','修辞：比喻'),
  see:o('Sight & colour (视觉)','视觉·色彩'), hear:o('Sound (听觉)','听觉'), smell:o('Smell (嗅觉)','嗅觉'), touch:o('Touch (触觉)','触觉'), move:o('Movement (动态)','动态描写') };
const UP = [
  { t:o('Mom is tired','妈妈很累'), tell:'妈妈很累。', tellEn:'Mom is tired.', f:[
    ['env','墙上的钟已经指向十一点，厨房里只亮着一盏昏黄的灯。','The clock on the wall already points to eleven; one dim yellow lamp is on in the kitchen.'],
    ['look','妈妈的头发散下来几缕，围裙上沾着油点，眼睛下面有两片淡淡的青色。','A few strands of Mom’s hair have come loose, her apron is spotted with oil, and there are faint shadows under her eyes.'],
    ['act','她把最后一个碗放进柜子，一只手扶着腰，慢慢直起身，又顺手擦了擦灶台。','She puts the last bowl in the cupboard, one hand on her lower back, slowly straightens up — and wipes the stove once more.'],
    ['face','她揉了揉发红的眼睛，嘴角却还挂着一点笑。','She rubs her red eyes, yet a small smile stays at the corner of her mouth.'],
    ['talk','“作业写完了吗？早点睡。”她的声音有点哑。','“Finished your homework? Go to bed early.” Her voice is a little hoarse.'],
    ['mind','我站在门口，心里像被什么东西轻轻揪了一下。','Standing in the doorway, I feel something give my heart a small tug.'],
    ['fig','她弯着的背，像一张拉了一整天的弓。','Her bent back is like a bow that has been drawn all day long.'] ] },
  { t:o('I am nervous','我很紧张'), tell:'上台演讲前，我很紧张。', tellEn:'Before my speech, I was nervous.', f:[
    ['env','礼堂里黑压压地坐满了人，聚光灯白得刺眼。','The hall is packed with a dark sea of people; the spotlight is blinding white.'],
    ['look','我的脸烫得像发烧，校服领子被汗贴在了脖子上。','My face burns as if I had a fever; my uniform collar is stuck to my neck with sweat.'],
    ['act','我把演讲稿折了又打开，打开又折上，纸边被捏得皱巴巴的。','I fold my speech, unfold it, fold it again — the edges are crumpled from my grip.'],
    ['face','我咬着嘴唇，眼睛一直盯着自己的鞋尖。','I bite my lip and stare at the toes of my shoes.'],
    ['talk','“下一位，七年级三班……”主持人的声音一响，我差点跳起来。','“Next, Class 3, Grade 7…” At the host’s voice I almost jump.'],
    ['mind','万一忘词怎么办？万一大家笑我怎么办？我在心里一遍遍默念第一句。','What if I forget my words? What if everyone laughs? I repeat my first line over and over in my head.'],
    ['fig','我的心怦怦直跳，像揣着一只乱撞的小兔子。','My heart thumps as if a frightened little rabbit were bouncing around inside me.'] ] },
  { t:o('Autumn is here','秋天来了'), tell:'秋天来了。', tellEn:'Autumn has come.', f:[
    ['see','校门口的银杏一夜之间全黄了，金色的叶子铺满了小路。','The ginkgo trees at the school gate turned yellow overnight; golden leaves cover the path.'],
    ['hear','踩上去沙沙作响，远处传来几声大雁的叫声。','They rustle underfoot, and wild geese call in the distance.'],
    ['smell','风里飘来桂花甜甜的香气，还混着烤红薯的味道。','The wind carries the sweet scent of osmanthus, mixed with roasted sweet potato.'],
    ['touch','早上出门，凉丝丝的风钻进袖口，我忍不住缩了缩脖子。','Leaving home in the morning, a chilly breeze slips up my sleeves and I hunch my shoulders.'],
    ['move','一阵风吹过，叶子打着旋儿落下来，一个小男孩追着它们跑。','A gust blows; leaves spin down, and a little boy chases after them.'],
    ['fig','那些叶子像一只只金色的蝴蝶，在空中跳着最后一支舞。','The leaves are like golden butterflies dancing their last dance in the air.'],
    ['mind','我忽然觉得，秋天一点也不萧瑟，它是一年里最温柔的季节。','Suddenly I feel autumn isn’t bleak at all — it’s the gentlest season of the year.'] ] }
];

const TRY = [
  [o('characters','字数'), s => [...s].filter(ch => /[㐀-鿿]/.test(ch)).length, true],
  [o('speech “ ”','语言描写“ ”'), s => /[“"「].+?[”"」]/.test(s)],
  [o('simile 像/仿佛/好像','比喻：像/仿佛/好像'), s => /像|仿佛|好像|似的|如同/.test(s)],
  [o('senses 听/闻/看/摸/香','感官：听/闻/看/摸/香'), s => /听|闻|看见|看到|摸|尝|香|声|甜|凉|暖|亮/.test(s)],
  [o('action verbs','动作动词'), s => (s.match(/抱|跳|拍|抓|拉|推|跑|蹦|挥|举|搂|笑|喊|叫|转|拿|递|握|扑|冲|甩|捧|竖/g) || []).length >= 2],
  [o('face 眼/嘴/眉/脸','神态：眼/嘴/眉/脸'), s => /眼|嘴|眉|脸/.test(s)],
  [o('feelings 心/想/觉得','心理：心/想/觉得'), s => /心里|心想|觉得|想着|心中|暗暗/.test(s)]
];

const ES = [
  { r:o('Opening: setting + suspense','开头·环境＋悬念'), p:[['那是去年冬天的一个晚上，'], ['窗外的北风呼呼地刮着。', 0], ['我做完作业，肚子饿得咕咕叫，可是妈妈还没有回来。我看了看墙上的钟——八点半了。'], ['我不知道，那个晚上会让我记很久。', 1]] },
  { r:o('Cause','起因'), p:[['妈妈是医院的护士，这个星期一直在加班。下午她打电话来说：“冰箱里有饺子，你自己煮点吃。”可是我打开冰箱，饺子早就吃完了，只剩下一把面条、两个鸡蛋和几根葱。'], ['我想：她回来一定也饿了，不如我来做两碗面吧！', 2]] },
  { r:o('Events ①: chaos in the kitchen','经过①·手忙脚乱'), p:[['我学着妈妈的样子，往锅里倒水，拧开火。'], ['水还没开，我就急着把面条丢了进去，结果面条粘成了一团。打鸡蛋时，蛋壳掉进碗里，我用筷子捞了半天。', 3], ['好不容易水开了，'], ['白沫“噗”地冒出来，溢了一灶台，', 4], ['吓得我赶紧关火。等两碗面终于端上桌，我的手背上已经被烫红了一小块。']] },
  { r:o('Events ②: the climax','经过②·高潮'), p:[['九点多，门锁“咔嗒”一响，妈妈回来了。'], ['她站在门口愣了一下，看看桌上那两碗糊成一团的面，又看看我。', 5], ['她没说话，坐下来，低头吃了一大口。我紧张地盯着她：“是不是……太咸了？”'], ['妈妈的眼圈慢慢红了，她点点头，又摇摇头：“有点咸，可这是妈妈吃过最好吃的面。”', 6]] },
  { r:o('Result: a discovery','结果·发现'), p:[['吃完饭，我抢着去洗碗。妈妈坐在灯下揉着脚。我这才发现，'], ['她的手背上有好几道细细的裂口，指甲边上的皮都翘了起来。', 7], ['我轻轻握了握她的手，那双手粗糙得像砂纸。原来，每天三顿热饭，是用这样一双手做出来的。']] },
  { r:o('Ending: name the theme, lift it up','结尾·点题升华'), p:[['以前，我总觉得妈妈做饭是天经地义的事。那一刻，我好像突然长大了。'], ['长大不是个子变高，也不是年龄变大，而是开始看见别人为你做的事，并且想为他们做点什么。', 8], ['窗外的北风还在刮，可我的心里，暖暖的。', 9]] }
];
const NOTES = [
  o('Setting (环境描写): the cold north wind sets the mood — and prepares the contrast with the warm ending.','环境描写：渲染寒冷的气氛，为结尾“心里暖暖的”作铺垫，形成对比。'),
  o('Suspense (设置悬念): the reader wants to know what happened that night.','设置悬念：读者忍不住想知道那个晚上发生了什么。'),
  o('Thoughts (心理描写): explains WHY he cooks — the cause of the whole story.','心理描写：交代“我”做面的原因，是故事的起因。'),
  o('Action chain (动作描写): 丢、粘、掉、捞 — a string of verbs shows the chaos. Funny details make it real.','动作描写：“丢、粘、掉、捞”一连串动词，写出手忙脚乱，真实又有趣。'),
  o('Sound word (拟声词): “噗” — you can hear the pot boil over.','拟声词“噗”：有声有色，仿佛听到锅溢出来了。'),
  o('Expression + action (神态动作): 愣 shows Mom’s surprise without saying “she was surprised”.','神态、动作描写：一个“愣”字写出妈妈的意外，不用说“她很吃惊”。'),
  o('The climax (高潮): nodding AND shaking her head — both “yes, salty” and “no, it doesn’t matter”. A detail that shows mixed feelings of love and being moved.','高潮：“点点头，又摇摇头”，既承认咸，又表示不在乎——一个细节写出心疼与感动交织的复杂心情。'),
  o('Detail (细节描写): Mom’s cracked hands echo the narrator’s burned hand — and lead to the insight.','细节描写：妈妈手上的裂口与“我”被烫红的手背相呼应，引出感悟。'),
  o('Comment & theme (议论点题): “not… but…” turns the story into an idea — this lifts the essay (升华).','议论点题：“不是……而是……”由事入理，深化中心，这就是“升华”。'),
  o('Echo + ending on a scene (首尾呼应、以景结情): the north wind from the first paragraph returns, now against a warm heart.','首尾呼应、以景结情：开头的北风再次出现，与心里的“暖”形成对比，余味无穷。')
];

const TECH = [
  [o('Opening: straight in (开门见山)','开头·开门见山'), o('Say who/what/when in the first line. “It was a winter evening last year, and Mom still wasn’t home.”','第一句就交代人物事件：“去年冬天的一个晚上，妈妈还没有回家。”')],
  [o('Opening: setting (环境描写)','开头·环境描写'), o('Paint the scene to set the mood. “The north wind howled outside the window.”','描写景物，渲染气氛：“窗外的北风呼呼地刮着。”')],
  [o('Opening: suspense (设置悬念)','开头·设置悬念'), o('Hint that something will happen. “I didn’t know that night would stay with me for so long.”','先留一个疑问：“我不知道，那个晚上会让我记很久。”')],
  [o('Opening: dialogue (对话开头)','开头·对话'), o('Jump in with a line of speech. “‘Mom, I’ll cook tonight!’”','用一句话把读者拉进现场：“妈，今晚我来做饭！”')],
  [o('Opening: quote a poem (引用诗句)','开头·引用'), o('Start from a famous line and connect it to your story.','引用名言诗句，引出自己的故事。')],
  [o('Opening: flashback-first (倒叙)','开头·倒叙'), o('Show the end or the strongest moment first, then go back.','先写结局或最难忘的片段，再回头讲起。')],
  [o('Ending: echo the opening (首尾呼应)','结尾·首尾呼应'), o('Bring back an image from the start — the wind, the clock, the bowl.','结尾再写开头出现过的事物，让文章浑然一体。')],
  [o('Ending: name the theme (卒章显志)','结尾·点题'), o('Say the title’s idea clearly at the end: “That moment, I grew up.”','在结尾点明中心：“那一刻，我长大了。”')],
  [o('Ending: lift it up (议论/抒情升华)','结尾·升华'), o('Turn the event into a bigger truth or a strong feeling.','由事入理或直接抒情，深化主题。')],
  [o('Ending: end on a scene (以景结情)','结尾·以景结情'), o('Stop on an image and let the reader feel the rest.','用一幅画面收尾，含蓄而有余味。')]
];

const TQ = [
  { title:o("Opening of Lu Xun, 《从百草园到三味书屋》 (1926)", "鲁迅《从百草园到三味书屋》开头"), zh:"我家的后面有一个很大的园，相传叫作百草园。", technique:o("straight in", "开门见山") },
  { title:o("Opening of Zhu Ziqing, 《背影》 (1925)", "朱自清《背影》开头"), zh:"我与父亲不相见已二年余了，我最不能忘记的是他的背影。", technique:o("names the theme at once (开篇点题)", "开篇点题") },
  { title:o("Ending of Zhu Ziqing, 《背影》", "朱自清《背影》结尾"), zh:"……在晶莹的泪光中，又看见那肥胖的、青布棉袍黑布马褂的背影。", technique:o("echoes the opening", "首尾呼应") },
  { title:o("Ending of Lu Xun, 《故乡》 (1921)", "鲁迅《故乡》结尾"), zh:"其实地上本没有路，走的人多了，也便成了路。", technique:o("lifts it into a big idea (议论升华)", "议论升华") },
  { title:o("Ending of Lu Xun, 《阿长与〈山海经〉》", "鲁迅《阿长与〈山海经〉》结尾"), zh:"仁厚黑暗的地母呵，愿在你怀里永安她的魂灵！", technique:o("direct expression of feeling (直接抒情)", "直接抒情") },
  { title:o("Model opening (ours)", "范文开头"), zh:"“妈，今晚我来做饭！”这句话说出口的时候，连我自己都吓了一跳。", technique:o("dialogue", "对话开头") },
  { title:o("Model opening (ours)", "范文开头"), zh:"直到今天，我还记得那碗面的味道。那是去年冬天的一个晚上……", technique:o("flashback-first (倒叙)", "倒叙") },
  { title:o("Model ending (ours)", "范文结尾"), zh:"我关上灯，窗外，雪静静地下着。", technique:o("end on a scene (以景结情)", "以景结情") },
  { title:o("Model opening (ours)", "范文开头"), zh:"“谁言寸草心，报得三春晖。”以前读孟郊的这句诗，我并不真的懂。", technique:o("quote a poem", "引用诗句") },
  { title:o("Model opening (ours)", "范文开头"), zh:"我不知道，那个晚上会让我记很久。", technique:o("suspense", "设置悬念") },
  { title:o("Model ending (ours)", "范文结尾"), zh:"那一刻，我好像突然长大了。", technique:o("name the theme (卒章显志)", "卒章显志（点题）") }
];

const CT = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/', CP = 'https://commons.wikimedia.org/wiki/File:';
const YT = (yt, kind, en, zh, ch) => ({ yt, en, zh, kind, credit:ch + ' (YouTube)' });
const PHOTOS = [
  { src:CT + '1/16/Manuscript_of_The_True_Story_of_Ah_Q_-_Beijing_Lu_Xun_Museum.jpg/960px-Manuscript_of_The_True_Story_of_Ah_Q_-_Beijing_Lu_Xun_Museum.jpg', en:'Lu Xun’s handwritten manuscript of The True Story of Ah Q, Beijing Lu Xun Museum — look for crossings-out and changes: even great writers revise.', zh:'北京鲁迅博物馆藏《阿Q正传》手稿——找找涂改的地方：大作家也要反复修改。', kind:o('Manuscript','手稿'), credit:'維基小霸王', license:'CC BY-SA 4.0', page:CP + 'Manuscript_of_The_True_Story_of_Ah_Q_-_Beijing_Lu_Xun_Museum.jpg' },
  { src:CT + '6/6f/%E6%96%87%E6%88%BF%E5%9B%9B%E5%AE%9D_Four_treasures_of_the_Study_%D0%A7%D0%B5%D1%82%D1%8B%D1%80%D0%B5_%D0%B4%D1%80%D0%B0%D0%B3%D0%BE%D1%86%D0%B5%D0%BD%D0%BD%D0%BE%D1%81%D1%82%D0%B8_%D1%80%D0%B0%D0%B1%D0%BE%D1%87%D0%B5%D0%B3%D0%BE_%D0%BA%D0%B0%D0%B1%D0%B8%D0%BD%D0%B5%D1%82%D0%B0_%287970300782%29.jpg/960px-%E6%96%87%E6%88%BF%E5%9B%9B%E5%AE%9D_Four_treasures_of_the_Study_%D0%A7%D0%B5%D1%82%D1%8B%D1%80%D0%B5_%D0%B4%D1%80%D0%B0%D0%B3%D0%BE%D1%86%D0%B5%D0%BD%D0%BD%D0%BE%D1%81%D1%82%D0%B8_%D1%80%D0%B0%D0%B1%D0%BE%D1%87%D0%B5%D0%B3%D0%BE_%D0%BA%D0%B0%D0%B1%D0%B8%D0%BD%D0%B5%D1%82%D0%B0_%287970300782%29.jpg', en:'The “Four Treasures of the Study” (文房四宝): brush, ink, paper and inkstone — the writer’s tools for 2,000 years.', zh:'文房四宝：笔、墨、纸、砚——两千年来读书人的写作工具。', kind:o('Tools','文房四宝'), credit:'Nikolaj Potanin', license:'CC BY-SA 2.0', page:CP + '%E6%96%87%E6%88%BF%E5%9B%9B%E5%AE%9D_Four_treasures_of_the_Study_%D0%A7%D0%B5%D1%82%D1%8B%D1%80%D0%B5_%D0%B4%D1%80%D0%B0%D0%B3%D0%BE%D1%86%D0%B5%D0%BD%D0%BD%D0%BE%D1%81%D1%82%D0%B8_%D1%80%D0%B0%D0%B1%D0%BE%D1%87%D0%B5%D0%B3%D0%BE_%D0%BA%D0%B0%D0%B1%D0%B8%D0%BD%D0%B5%D1%82%D0%B0_(7970300782).jpg' },
  { src:CT + '4/47/%E7%99%BE%E8%8D%89%E5%9B%AD.JPG/960px-%E7%99%BE%E8%8D%89%E5%9B%AD.JPG', en:'The Hundred-Plant Garden in Shaoxing. Compare the real place with Lu Xun’s description: “碧绿的菜畦，光滑的石井栏……”', zh:'绍兴百草园。把真实的园子和鲁迅的描写“碧绿的菜畦，光滑的石井栏……”比一比。', kind:o('Setting','写作素材'), credit:'Gisling', license:'CC BY-SA 3.0', page:CP + '%E7%99%BE%E8%8D%89%E5%9B%AD.JPG' },
  { src:CT + 'a/a3/Making_Xuan_Paper_%289974380895%29.jpg/960px-Making_Xuan_Paper_%289974380895%29.jpg', en:'A museum display on making Xuan paper (宣纸), the soft, long-lasting paper from Anhui used for writing and painting. It takes more than 100 steps!', zh:'博物馆里介绍宣纸制作的展览。宣纸产自安徽，柔软耐久，用来写字作画，制作要经过一百多道工序！', kind:o('Paper','纸'), credit:'Gary Todd', license:'CC0', page:CP + 'Making_Xuan_Paper_(9974380895).jpg' },
  YT('Nygy1jN0Ob8', o('Making Xuan paper', '宣纸制作'), 'Watch a papermaker at work. Pick a precise verb for one action you see.', '看看工匠怎样做宣纸。选一个动作，用准确的动词写下来。视频为英文。', 'CGTN'),
  YT('RSoRzTtwgP4', o('Writing with the senses', '用感官描写'), 'Notice one sensory detail. Try the same technique in a sentence about a place you know.', '留意一处感官细节。用同样的方法写一句话，描写熟悉的地方。视频为英文。', 'TED-Ed')
];

const LINKS = [
  ['https://zh.wikisource.org/wiki/%E8%83%8C%E5%BD%B1', o('Wikisource: Zhu Ziqing, 《背影》','维基文库：朱自清《背影》'), o('Read the whole essay and find the four times the “back” appears.','读全文，找找“背影”一共出现了几次。'), 'zh.wikisource.org'],
  ['https://zh.wikisource.org/wiki/%E6%9C%9D%E8%8A%B1%E5%A4%95%E6%8B%BE', o('Wikisource: Lu Xun, 《朝花夕拾》','维基文库：鲁迅《朝花夕拾》'), o('Model narrative essays — try the opening of 《从百草园到三味书屋》.','记叙文的范本，读读《从百草园到三味书屋》的开头。'), 'zh.wikisource.org'],
  ['https://basic.smartedu.cn/', o('National Smart Education Platform','国家中小学智慧教育平台'), o('Find official middle-school Chinese lessons and writing units.','查找初中语文课程和写作单元。'), 'basic.smartedu.cn'],
  ['https://owl.purdue.edu/owl/general_writing/academic_writing/essay_writing/narrative_essays.html', o('Purdue OWL: narrative essays','普渡大学写作实验室：叙事文'), o('The English-class version of 记叙文 — compare the advice.','英语课里的“记叙文”写法，和中文的要求比一比。'), 'owl.purdue.edu'],
  ['https://www.readwritethink.org/', o('ReadWriteThink','ReadWriteThink 读写平台'), o('Free interactive planners for stories and personal narratives (English).','免费的英文故事、个人叙事写作规划工具。'), 'readwritethink.org'],
  ['https://www.zdic.net/', o('汉典 zdic','汉典'), o('Check a word or idiom before you use it in your essay.','写作文时查字词、查成语，用得准确。'), 'zdic.net']
];

const QUIZ = [
  { q:o("What are the key words in “That Moment, I Grew Up”?", "作文题《那一刻，我长大了》的题眼是____。"),
    options:[o("“that moment” and “grew up”", "“那一刻”和“长大了”"), o("“I” only", "只有“我”"), o("“that” only", "只有“那”"), o("There are none.", "没有题眼")],
    answer:0, explain:o("Focus on one moment and show how the narrator grows.", "要写一个瞬间，并写出成长。") },
  { q:o("Which sentence describes an action?", "下列句子运用了动作描写的一项是____。"),
    options:[o("He slung his bag over his shoulder and charged out of the classroom.", "他把书包往肩上一甩，三步并作两步冲出了教室。"), o("What will Dad think of me if I fail?", "万一考砸了，爸爸会怎么看我呢？"), o("Rain kept pattering outside the window.", "窗外的雨淅淅沥沥地下个不停。"), o("“Hurry up, we’ll be late!” he said.", "“快走吧，要迟到了！”他说。")],
    answer:0, explain:o("“Slung” and “charged” are actions. The other lines show thoughts, setting, and speech.", "“甩”“冲”是动作；其余分别是心理、环境、语言描写。") },
  { q:o("Which sentence lets us hear a character’s thoughts?", "下列句子运用了心理描写的一项是____。"),
    options:[o("What will Dad think of me if I fail?", "万一考砸了，爸爸会怎么看我呢？"), o("His face went red.", "他的脸涨得通红。"), o("She gently pushed the door open.", "她轻轻推开了门。"), o("The playground was empty.", "操场上空荡荡的。")],
    answer:0, explain:o("We hear the character’s worried inner voice.", "写出了内心的担忧。") },
  { q:o("The six elements of a narrative are…", "记叙文的六要素是____。"),
    options:[o("time, place, people, cause, events, result", "时间、地点、人物、起因、经过、结果"), o("claim, evidence, reasoning…", "论点、论据、论证……"), o("topic, order, method of explanation…", "说明对象、说明顺序、说明方法"), o("title, opening, ending…", "题目、开头、结尾……")],
    answer:0, explain:o("The first three ground the story. The last three tell how events unfold.", "前三个要素交代背景和人物。后三个写事情是怎么发生和发展的。") },
  { q:o("Showing the ending first, then telling the story from the start, is…", "先写结局，再从头叙述经过，这种叙述方式是____。"),
    options:[o("倒叙 (flashback-first)", "倒叙"), o("顺叙 (chronological)", "顺叙"), o("插叙 (inserted flashback)", "插叙"), o("补叙 (added explanation)", "补叙")],
    answer:0, explain:o("倒叙 creates suspense.", "倒叙能制造悬念，吸引读者。") },
  { q:o("In the model essay, the north wind blows at the start and returns at the end. This creates…", "范文开头“窗外的北风呼呼地刮着”与结尾“窗外的北风还在刮”构成了____。"),
    options:[o("an echo between beginning and end (首尾呼应)", "首尾呼应"), o("suspense", "设置悬念"), o("a flashback", "倒叙"), o("a quotation", "引用")],
    answer:0, explain:o("The same image frames the whole essay.", "同一事物出现在开头和结尾，结构完整。") },
  { q:o("“详略得当” means you should write in most detail…", "“详略得当”要求详写的是____。"),
    options:[o("the parts that best show the main idea", "最能表现中心的部分"), o("the opening", "开头"), o("every part equally", "每部分都一样"), o("the weather", "天气")],
    answer:0, explain:o("Detail where the meaning is.", "与中心关系密切的详写，关系不大的略写。") },
  { q:o("Read the word-count chart: which part of the model essay is longest?", "读“字数花在哪里”图：范文中字数最多的一段是____。"),
    options:[o("Events ① (chaos in the kitchen)", "经过①（手忙脚乱）"), o("the opening", "开头"), o("the ending", "结尾"), o("the result", "结果")],
    answer:0, explain:o("The events get the most words — 详写.", "经过部分字数最多，是详写的部分。") },
  { q:o("In “The Sight of Father’s Back”, what does the opening image do?", "《背影》开头“我最不能忘记的是他的背影”的主要作用是____。"),
    options:[o("Names the central image and leads into the story.", "开篇点题，引出下文"), o("Describes the weather.", "描写天气"), o("Creates humour.", "制造幽默"), o("Introduces a quote.", "引用名言")],
    answer:0, explain:o("The title image appears at once and guides the reader.", "开篇点题，统领全文。") },
  { q:o("Which topic best completes “____ Makes Life Better”?", "半命题作文《____让生活更美好》，下列补题最好的一项是____。"),
    options:[o("A potted pothos", "一盆绿萝"), o("All human progress", "全人类的进步"), o("Everything in the world", "世界上所有的东西"), o("The universe", "宇宙")],
    answer:0, explain:o("A concrete subject gives you a scene and a change to write about.", "选一件具体的小事，更容易写出场景和变化。") },
  { q:o("Which line lets the reader picture a specific action?", "下列句子中，属于“细节描写”的一项是____。"),
    options:[o("She put the last bowl away and slowly straightened, one hand on her back.", "她把最后一个碗放进柜子，扶着腰慢慢直起身。"), o("Mom was tired.", "妈妈很累。"), o("I was touched.", "我很感动。"), o("It was cold that day.", "那天很冷。")],
    answer:0, explain:o("Her hand and slow movement suggest how tired she feels.", "扶腰和慢慢直起身的动作表现了疲惫。") },
  { q:o("The 2022 curriculum standard expects grade 7–9 students to write at least ___ characters in 45 minutes.", "课标要求第四学段学生45分钟能完成不少于____字的习作。"),
    options:[o("500", "500"), o("200", "200"), o("1,000", "1000"), o("3,000", "3000")],
    answer:0, explain:o("At least 500 characters in 45 minutes.", "45分钟不少于500字。") }
];

const SORT = {
  bins: [
    {"id":"a","en":"Action","zh":"动作描写"},
    {"id":"t","en":"Speech","zh":"语言描写"},
    {"id":"m","en":"Thoughts","zh":"心理描写"},
    {"id":"e","en":"Setting","zh":"环境描写"}
  ],
  items: [
    {"en":"He grabbed his backpack and rushed out the door.","zh":"他一把抓起书包，冲出了门。","bin":"a"},
    {"en":"Grandma pinched the thread and tried again and again to slip it through the needle.","zh":"奶奶捏着线头，对着针眼穿了一次又一次。","bin":"a"},
    {"en":"My brother stood on tiptoe and reached for the cookies on top of the cupboard.","zh":"弟弟踮起脚，伸长胳膊去够柜子顶上的饼干。","bin":"a"},
    {"en":"“Think it through again. You can solve it,” said the teacher.","zh":"“这道题，你再想想，一定能做出来。”老师说。","bin":"t"},
    {"en":"“Who took my eraser?” my classmate shouted.","zh":"“谁把我的橡皮拿走了？”同桌嚷道。","bin":"t"},
    {"en":"“See you tomorrow!” she called to me.","zh":"“明天见！”她朝我喊了一声。","bin":"t"},
    {"en":"I’m in trouble now, I thought. The teacher will surely scold me.","zh":"我心想：这下完了，老师一定会批评我。","bin":"m"},
    {"en":"I was so surprised and happy that I could hardly believe my ears.","zh":"那一刻，我又惊又喜，简直不敢相信自己的耳朵。","bin":"m"},
    {"en":"Part of me wanted to give up. Another part wanted to keep trying.","zh":"我一会儿想放弃，一会儿又觉得不甘心。","bin":"m"},
    {"en":"The rain grew heavier. The streetlamp was a blur through the downpour.","zh":"雨越下越大，路灯在雨幕里只剩下一团模糊的光。","bin":"e"},
    {"en":"The playground was empty. A few fallen leaves spun in the wind.","zh":"操场上空荡荡的，只有几片落叶在风里打转。","bin":"e"},
    {"en":"The osmanthus outside the window bloomed. Its sweet scent filled the courtyard.","zh":"窗外的桂花开了，整个院子都是甜甜的香味。","bin":"e"}
  ]
};
