const o = (en, zh) => ({en, zh});

const roomRecording = { embed:'https://player.bilibili.com/player.html?bvid=BV18w411W7DG&autoplay=0' };

const DEV = {
 比喻:{ py:'bǐyù', en:'Simile & metaphor',
   x:[['红的',0,'本体'],['像',1,'喻词'],['火',2,'喻体'],['，'],['粉的',0,'本体'],['像',1,'喻词'],['霞',2,'喻体']], src:'朱自清《春》（节选）',
   enx:'“Her smile was like sunshine.” (simile) · “Time is a thief.” (metaphor)', tpl:o('Name the two things being compared and explain which feature the comparison brings out. If it tells you how the writer feels, point to the words that show it.','写出作者把什么比作什么，再指出原句突出了哪个特点。如果能读出作者的感情，也说说依据。') },
 拟人:{ py:'nǐrén', en:'Personification',
   x:[['油蛉',0,'物'],['在这里'],['低唱',1,'人的动作'],['，'],['蟋蟀们',0,'物'],['在这里'],['弹琴',1,'人的动作']], src:'鲁迅《从百草园到三味书屋》',
   enx:'“The wind howled.” · “The flowers danced in the breeze.”', tpl:o('Find the words for a human action or feeling. Explain what they describe and what effect they have.','找出写人的动作或感情的词，说说作者用它们写什么，以及这样写的效果。') },
 排比:{ py:'páibǐ', en:'Parallelism (3 or more)',
   x:[['东市买骏马',0,'①'],['，'],['西市买鞍鞯',1,'②'],['，'],['南市买辔头',2,'③'],['，'],['北市买长鞭',0,'④']], src:'《木兰诗》',
   enx:'Lincoln: “government of the people, by the people, for the people.”', tpl:o('Find the pattern the phrases share. Explain what repeating it emphasizes.','找出几项共用的句式，说明反复使用这个句式强调了什么。') },
 夸张:{ py:'kuāzhāng', en:'Hyperbole',
   x:[['飞流直下'],['三千尺',1,'夸大的数字']], src:'李白《望庐山瀑布》',
   enx:'“I’ve told you a million times!” · “This bag weighs a ton.”', tpl:o('Point out which feature the writer exaggerates. Quote the words that show how far the writer goes.','指出作者把哪个特点说得比实际更突出，并引用原词说明程度。') },
 对偶:{ py:'duì’ǒu', en:'Balanced couplet',
   x:[['谈笑',0,'上句'],['有'],['鸿儒',0,'上句'],['，'],['往来',2,'下句'],['无'],['白丁',2,'下句']], src:'刘禹锡《陋室铭》',
   enx:'Dickens: “It was the best of times, it was the worst of times.”', tpl:o('Match the corresponding words in the two lines. Explain the effect of pairing the lines.','找出两句相对应的词，再说说把这两句放在一起写，有什么作用。') },
 设问:{ py:'shèwèn', en:'Hypophora (ask, then answer)',
   x:[['问渠那得清如许？',0,'问'],['为有源头活水来。',2,'答']], src:'朱熹《观书有感》',
   enx:'“What makes a hero? Courage when nobody is watching.”', tpl:o('Point out the writer’s question and answer. Explain what topic the question introduces.','指出作者问了什么、怎样回答，再说明这个问题引出了什么内容。') },
 反问:{ py:'fǎnwèn', en:'Rhetorical question',
   x:[['孔子云：',0,'引用'],['何陋之有？',1,'反问＝一点也不陋']], src:'刘禹锡《陋室铭》',
   enx:'“Who doesn’t love summer?” (= everybody loves summer)', tpl:o('Restate the question as a statement. Explain what the original wording emphasizes.','把反问改成陈述句，再说说原来的问句强调了什么。') },
 引用:{ py:'yǐnyòng', en:'Quotation',
   x:[['“一年之计在于春”',1,'引用的俗语'],['，刚起头儿，有的是工夫，有的是希望。']], src:'朱自清《春》（节选）',
   enx:'“As Benjamin Franklin said, ‘Well done is better than well said.’”', tpl:o('Identify the words the writer quotes. Explain what they do in this paragraph. For example, how do they support the writer’s point?','指出作者引用的话，再说明它在这一段里有什么作用。比如，它怎样支持作者的观点？') }
};

const roomWork = '陋室铭';
const LSM = [
  ['山不在高，有仙则名。水不在深，有龙则灵。', ['对偶'], o('Two sentences, same shape: 山不在高 ↔ 水不在深 (it also compares the room to famous mountains and waters).','山不在高↔水不在深，句式相同、字数相等（同时也是类比、起兴）。')],
  ['斯是陋室，惟吾德馨。', [], o('The key line of the text states the point directly: “This is a humble room, but my virtue makes it fragrant.”','点题句，直接说出了主旨：“这是简陋的屋子，只是我的品德高尚。”')],
  ['苔痕上阶绿，草色入帘青。', ['对偶', '拟人'], o('The two lines form a balanced pair. 上 and 入 can also suggest personification by making the moss and grass seem like visitors.','两句是对偶。“上”“入”也可以读成拟人，因为它们把苔痕和草色写得像来客一样。')],
  ['谈笑有鸿儒，往来无白丁。', ['对偶'], o('谈笑 ↔ 往来, 有 ↔ 无, 鸿儒 (great scholars) ↔ 白丁 (uneducated people).','谈笑↔往来，有↔无，鸿儒↔白丁，对仗工整。')],
  ['可以调素琴，阅金经。', [], o('Playing a plain zither and reading Buddhist scriptures give a picture of life inside the room.','弹琴和读经两件事，写出室内生活的清静。')],
  ['无丝竹之乱耳，无案牍之劳形。', ['对偶'], o('No music to disturb my ears ↔ no official papers to tire my body: a perfect pair.','“无丝竹之乱耳”↔“无案牍之劳形”，字数相等、结构相同。')],
  ['南阳诸葛庐，西蜀子云亭。', ['对偶'], o('Two famous humble homes as a pair: Zhuge Liang’s cottage ↔ Yang Xiong’s pavilion (also a comparison: my room is like theirs).','南阳诸葛庐↔西蜀子云亭（也是类比：自己的陋室可以和名人的居所相比）。')],
  ['孔子云：何陋之有？', ['引用', '反问'], o('The writer quotes Confucius from the Analects. The rhetorical question “What shabbiness is there?” means there is none.','引用孔子的话（出自《论语》），又是反问：“有什么简陋的呢？”＝一点也不简陋。')]
];

const NONE = '无修辞';
const EX = o('Example sentence (written for this page)', '示例句（本站编写）');
const CASES = [
  ['忽如一夜春风来，千树万树梨花开。','岑参《白雪歌送武判官归京》','比喻','如','Snow on the branches is compared to pear blossoms; 如 is the “like” word.','把枝头的积雪比作盛开的梨花，“如”是比喻词。'],
  ['浮光跃金，静影沉璧。','范仲淹《岳阳楼记》','比喻','跃金','Moonlight on the ripples is compared to leaping gold; the reflection to a jade disc.','把水面浮动的月光比作跳跃的金子，把月亮的倒影比作沉在水里的玉璧。'],
  ['潭西南而望，斗折蛇行，明灭可见。','柳宗元《小石潭记》','比喻','斗折蛇行','The stream zigzags like the Big Dipper and winds like a snake.','把溪流比作北斗七星和爬行的蛇，写出溪身的曲折蜿蜒。'],
  ['床前明月光，疑是地上霜。','李白《静夜思》','比喻','疑是地上霜','Moonlight on the floor is compared to frost.','把地上的月光比作秋霜，写出月光的皎洁清冷。'],
  ['油蛉在这里低唱，蟋蟀们在这里弹琴。','鲁迅《从百草园到三味书屋》','拟人','低唱','The writer gives the insects two human actions: they “sing softly” and “play the qin”.','“低唱”“弹琴”是人的动作，把昆虫当作人来写。'],
  ['往来翕忽，似与游者相乐。','柳宗元《小石潭记》','拟人','似与游者相乐','The writer gives the fish a human feeling by describing them as though they enjoyed playing with the visitors.','赋予鱼人的情感，好像在和游人互相逗乐。'],
  ['桃树、杏树、梨树，你不让我，我不让你，都开满了花赶趟儿。','朱自清《春》','拟人','你不让我，我不让你','The trees compete like children, none giving way to the others.','把桃树、杏树、梨树当作人来写，争着开花，热闹极了。'],
  ['东市买骏马，西市买鞍鞯，南市买辔头，北市买长鞭。','《木兰诗》','排比','东市买骏马','Four lines with the same pattern (X market buy Y).','四个结构相同的句子排列在一起。'],
  ['读书使人明智，读书使人充实，读书使人快乐。',null,'排比','读书使人','Three parts with the same structure: 读书使人…','三个“读书使人……”结构相同，是排比。'],
  ['飞流直下三千尺……','李白《望庐山瀑布》','夸张','三千尺','Three thousand chi magnifies the drop and makes the waterfall feel immense.','“三千尺”夸大了瀑布的高度，突出它的雄伟。'],
  ['白发三千丈，缘愁似个长。','李白《秋浦歌》','夸张','三千丈','White hair 3,000 zhang long! (似个 here means “so”, not a simile.)','“白发三千丈”是夸张（“似个”是“如此”的意思，不是比喻）。'],
  ['桃花潭水深千尺，不及汪伦送我情。','李白《赠汪伦》','夸张','深千尺','A pond “a thousand chi deep” stresses how deep the friendship is.','“深千尺”夸大了潭水的深度，衬托友情之深。'],
  ['谈笑有鸿儒，往来无白丁。','刘禹锡《陋室铭》','对偶','谈笑有鸿儒','Two five-character lines that match word for word.','两句字数相等、结构相同，是对偶。'],
  ['不以物喜，不以己悲。','范仲淹《岳阳楼记》','对偶','不以物喜','Two four-character halves: 物 ↔ 己, 喜 ↔ 悲.','“物”对“己”，“喜”对“悲”，是对偶。'],
  ['居庙堂之高则忧其民，处江湖之远则忧其君。','范仲淹《岳阳楼记》','对偶','居庙堂之高','Two nine-character halves with the same structure.','前后两句字数相等、结构相同。'],
  ['问渠那得清如许？为有源头活水来。','朱熹《观书有感》','设问','问渠那得清如许？','A question, then its own answer.','先问“为什么这么清”，再自己回答，是设问。'],
  ['作亭者谁？山之僧智仙也。','欧阳修《醉翁亭记》','设问','作亭者谁？','“Who built it?” The writer answers right away by naming the builder.','作者问是谁建了亭子，随即写出建亭人的名字。'],
  ['何陋之有？','刘禹锡《陋室铭》','反问','何陋之有','= It is not shabby at all. No answer needed.','意思是“一点也不简陋”，答案在问句中。'],
  ['王侯将相宁有种乎？','司马迁《陈涉世家》','反问','宁有种乎','= Kings and generals are NOT born to it.','意思是“王侯将相不是天生的”，加强了语气。'],
  ['学而时习之，不亦说乎？','《论语》','反问','不亦说乎','= It IS a pleasure. A negative question means yes.','“不也很愉快吗？”＝很愉快，否定形式表示肯定。'],
  ['“一年之计在于春”，刚起头儿，有的是工夫，有的是希望。','朱自清《春》','引用','一年之计在于春','A well-known saying is quoted.','引用俗语“一年之计在于春”。'],
  ['古人说“三人行，必有我师焉”，我们要虚心向身边的人学习。',null,'引用','三人行，必有我师焉','A line from the Analects is quoted.','引用《论语》中的名言。'],
  ['他长得很像他的爸爸。',null,NONE,'像','The sentence describes a literal resemblance between two people.','同类事物相比，不是比喻。'],
  ['天阴沉沉的，好像要下雨了。',null,NONE,'好像','好像 means “it seems” here. The speaker is guessing that it will rain.','“好像”表示推测，不是比喻。'],
  ['你明天去图书馆吗？',null,NONE,'吗','This is an ordinary question that asks the listener for an answer.','这是一般疑问句，真的要对方回答，既不是设问也不是反问。']
].map(([s, src, d, k, en, zh]) => ({ s, src, d, k, ex:o(en, zh) }));

const upc = (text, en, zh, work) => ({ text, why:o(en, zh), work });
const UP = [
  { plain:'公园里的桃花开了。', d:{
    比喻:{ tpl:'公园里的桃花开了，远远望去，像{}。', ch:[upc('一片粉红的云霞','Pink clouds suggest how the blossoms look from a distance, spread out in one mass.','颜色、形态都相似，写出了桃花成片的样子。'), upc('一团燃烧的火','Fire emphasizes intense colour and energy. The blossoms in this scene are a softer pink.','火是红的、炽热的，和粉色的桃花不太像。'), upc('一块红砖头','A red brick suggests a solid block of colour. It can make soft petals feel rigid.','红砖有成块的颜色，也容易让人联想到坚硬的质感。'), upc('公园里的桃花','Comparing a thing to itself is not a simile.','自己比自己，不是比喻。')] },
    拟人:{ tpl:'公园里的桃花{}。', ch:[upc('张开了笑脸，向游人点头','Smiling and nodding are human actions. They make the blossoms seem to welcome visitors on a spring day.','“张开笑脸”“点头”是人的动作，又符合春天欢快的气氛。'), upc('害羞地躲在叶子后面','Personification, but blossoms in full bloom aren’t hiding.','是拟人，但盛开的桃花并不“躲”，不太贴切。'), upc('像一群粉色的蝴蝶','That uses 像 — it’s a simile, not personification.','用了“像”，是比喻，不是拟人。'), upc('开得很多很多','Repeating 很多 stretches the feeling of abundance.','反复用“很多”，强调花开得多。')] },
    排比:{ tpl:'公园里的花开了：{}。', ch:[upc('红的热烈，粉的温柔，白的纯洁','Three parts, same structure, each with its own feeling.','三项结构相同，各有特点，是排比。'), upc('红的热烈，粉的温柔','Only two parts — parallelism needs at least three.','只有两项，排比至少要三项。'), upc('有红的、粉的和白的','A plain list, not three parallel clauses.','只是简单列举，不是排比。'), upc('红的花，花是红的，红红的','Repeats the same idea — not parallel parts.','意思重复，不是排比。')] } } },
  { plain:'雨下得很大。', d:{
    夸张:{ tpl:'雨大得{}。', ch:[upc('好像要把整座城市冲进大海','Saying the rain can wash an entire city into the sea exaggerates how hard it is raining.','把雨写成能把整座城市冲进大海，夸大了雨势。'), upc('让人睁不开眼','Strong description, but almost literally true — weak hyperbole.','写得生动，但基本是真实情况，夸张不明显。'), upc('很大很大','Repeating 很大 emphasizes the amount of rain.','反复用“很大”，强调雨量。'), upc('像下雨一样','Comparing rain to itself tells the reader nothing about how hard it is raining.','把雨和雨相比，读者还是不知道雨有多大。')] },
    比喻:{ tpl:'雨点{}，砸在窗户上。', ch:[upc('像一颗颗小石子','Hard and heavy, hitting the glass — a fitting likeness.','“砸”和小石子都写出雨点又大又重。'), upc('像一颗颗子弹','“Bullets” makes the drops seem to hit the window with great force.','“子弹”让雨点打在玻璃上的力道显得很大。'), upc('像一团团棉花','Cotton is soft — the opposite of heavy rain.','棉花是软的，和“砸”相反。'), upc('像雨滴','Same thing — not a simile.','同一种东西，不是比喻。')] },
    拟人:{ tpl:'狂风暴雨{}。', ch:[upc('怒吼着，拼命拍打着窗户','Roaring and pounding — human anger fits a storm.','“怒吼”“拍打”是人的动作，符合暴雨的气势。'), upc('轻轻地唱着摇篮曲','Personification, but a lullaby doesn’t fit a storm.','是拟人，但和暴雨的气氛不符。'), upc('像一头发怒的狮子','That uses 像 — a simile.','用了“像”，是比喻。'), upc('下了一整夜','No device.','没有修辞。')] } } },
  { plain:'我很想念家乡。', d:{
    设问:{ tpl:'{}', ch:[upc('我最想念什么？是家乡门前那条小河。','A question and its own answer — hypophora.','先问后答，是设问。'), upc('难道我不想念家乡吗？','No answer follows — that’s a rhetorical question (反问).','只问不答，是反问，不是设问。'), upc('我想念家乡吗？','Just a question with no answer.','只是一个问句，没有回答。'), upc('家乡啊，我想你。','No question at all.','没有问句。')] },
    反问:{ tpl:'{}', ch:[upc('我怎么能不想念家乡呢？','A negative question meaning “I certainly miss it” — strong feeling.','用否定形式表示肯定，语气强烈。'), upc('我能不想吗？','“It” relies on the previous sentence for the reader to know what is missed.','这句要接在前文后面，读者才知道想念的是什么。'), upc('我为什么想念家乡？因为那里有亲人。','Answered right away — hypophora.','有问有答，是设问。'), upc('我想念家乡。','A plain statement.','普通陈述句。')] },
    引用:{ tpl:'“{}”，每到中秋，我就格外想念家乡。', ch:[upc('举头望明月，低头思故乡','Li Bai’s lines describe looking at the moon and thinking of home, which fits the Mid-Autumn setting.','李白这两句写的是望月时想起家乡，和中秋思乡的意思相合。'), upc('海内存知己，天涯若比邻','A famous line, but it’s about friendship, not home.','是名句，但写的是友情，不切题。'), upc('春眠不觉晓','Famous, but unrelated.','和思乡无关。'), upc('我好想家','Your own words, not a quotation.','自己的话，不是引用。')] } } },
  { plain:'他跑得很快。', d:{
    比喻:{ tpl:'发令枪一响，他{}。', ch:[upc('像一支离弦的箭冲了出去','An arrow leaves the bow in one quick, straight motion. The image focuses on the runner’s start.','箭离弦又快又直，比喻贴切。'), upc('像一头猎豹','The comparison to a cheetah emphasizes speed.','猎豹跑得快，这里取的是速度的相似处。'), upc('像一只蜗牛','A snail is slow — wrong shared feature.','蜗牛很慢，相似点错了。'), upc('像他哥哥一样快','Two people — a comparison, not a simile.','同类相比，不是比喻。')] },
    夸张:{ tpl:'他跑得{}。', ch:[upc('比风还快，一眨眼就没影儿了','“Faster than the wind” deliberately exaggerates the runner’s speed.','“比风还快”把跑步的速度故意说得很快，是夸张。'), upc('像一阵风','That uses 像 — a simile, not hyperbole.','用了“像”，是比喻。'), upc('比我快一点','True and small — no exaggeration.','真实情况，没有夸张。'), upc('很快很快','Repeating 很快 emphasizes speed.','反复用“很快”，强调速度。')] } } },
  { plain:'秋天的树叶落了。', d:{
    拟人:{ tpl:'秋风一吹，树叶{}。', ch:[upc('恋恋不舍地离开了妈妈的怀抱','“Reluctantly” gives the leaves a human feeling. The line describes them as children who hate to leave their mother.','“恋恋不舍”写的是人的感情。这里把落叶写成舍不得离开妈妈的孩子。'), upc('跳着舞旋转着落下','“Dance” gives the leaves a human action and makes their movement seem light.','“跳着舞”把落叶当作人来写，显得轻快。'), upc('像一只只蝴蝶飞舞','像 = simile.','用了“像”，是比喻。'), upc('纷纷落下','No device.','没有修辞。')] },
    比喻:{ tpl:'落叶{}。', ch:[upc('像一只只金色的蝴蝶在空中飞舞','Golden colour and fluttering movement — two likenesses!','颜色、动态都相似。'), upc('像一只只小船','A curled leaf can look like a little boat.','叶片弯起时，形状像小船。'), upc('像一块块铁板','Heavy and hard — no likeness.','又重又硬，不相似。'), upc('像树叶','Same thing.','自己比自己。')] },
    排比:{ tpl:'秋天来了：{}。', ch:[upc('树叶黄了，稻谷熟了，果子红了','Three short clauses with the same shape.','三项结构相同，节奏明快。'), upc('树叶黄了，稻谷熟了','Only two parts.','只有两项。'), upc('树叶是黄的，天是蓝的，我很高兴','Three parts, but the last one breaks the pattern.','第三项结构不同，不是标准排比。'), upc('树叶黄了','Only one.','只有一项。')] } } },
  { plain:'读书很重要。', d:{
    引用:{ tpl:'古人说“{}”，读书要多读、熟读。', ch:[upc('书读百遍，其义自见','An old saying exactly about re-reading.','古语，正好说明要反复读书。'), upc('学而不思则罔，思而不学则殆','The quotation shifts the focus from rereading to thinking about what you read.','和学习有关，但没说“多读”。'), upc('床前明月光','Unrelated.','无关。'), upc('读书很重要','Your own words.','自己的话，不是引用。')] },
    排比:{ tpl:'{}。', ch:[upc('读书能开阔眼界，读书能丰富知识，读书能陶冶性情','Three “读书能…” clauses — strong rhythm.','三个“读书能……”，结构相同，气势强。'), upc('读书能开阔眼界，读书能丰富知识','Only two parts.','只有两项。'), upc('读书好，好读书','Not three parts.','不是排比。'), upc('读书很重要，非常重要','Repeating 重要 emphasizes the value of reading.','反复用“重要”，强调读书的价值。')] },
    对偶:{ tpl:'{}。', ch:[upc('书山有路勤为径，学海无涯苦作舟','Two seven-character lines matching word for word (a famous couplet).','两句七字，对仗工整，是有名的对联。', '书山学海'), upc('读书好，读书很好','Different lengths.','字数不等。'), upc('多读书，读好书，好读书','Three parts — that would be parallelism.','三项，不是对偶。'), upc('书是好东西','No device.','没有修辞。')] } } }
];

const AB = [
  { steps: ['比喻', '把枝头的积雪比作盛开的梨花', '“一夜”写雪来得突然，“千树万树”写出枝头积雪多，梨花让人想到雪的白色。', '表达了诗人对塞外奇丽雪景的惊喜和赞美'],
    note:o('Snow is the subject, 本体. Pear blossoms are the image, 喻体. The comparison runs from snow to blossom.','本体是雪，喻体是梨花。赏析时，把描写对象放在前面。') },
  { steps: ['拟人', '赋予油蛉、蟋蟀人的动作（低唱、弹琴）', '“低唱”和“弹琴”让人把虫鸣听成歌声和琴声，写出百草园里的热闹。', '表达了作者对百草园的喜爱和对童年乐趣的怀念'],
    note:o('Start with the two actions, “sing softly” and “play the qin”. This is where the personification happens.','赏析从“低唱”和“弹琴”入手：昆虫有了人的动作。') },
  { steps: ['引用和反问', '引用孔子的话，以问代答（意思是“有什么简陋的呢？”）', '加强了语气，强调陋室“不陋”', '表达了作者安贫乐道、高洁傲岸的情操'],
    note:o('Two devices share one line. 惟吾德馨 earlier in the text explains why the room has worth.','一句两种修辞；“陋室不陋”，是因为“惟吾德馨”。') },
  { steps: ['排比', '四个结构相同的句子排列在一起', '增强语势，节奏明快，写出了木兰出征前准备的忙碌', '表现了木兰替父从军的决心和急切心情'],
    note:o('The four lines also illustrate 互文. Read the markets and purchases as one round of shopping.','四句还用了互文。合起来读，写的是木兰跑遍集市置办装备。') }
];

const CT = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/', CP = 'https://commons.wikimedia.org/wiki/File:';
const YT = (yt, en, zh, ch) => ({ type:'youtube', yt, en, zh, kind:o('Video','视频'), credit:ch + ' (YouTube)', license:'YouTube' });
const PHOTOS = [
  { src:CT + 'c/ce/Sandiequan_Waterfall%2C_Lushan.jpg/960px-Sandiequan_Waterfall%2C_Lushan.jpg', en:'Sandiequan, a real waterfall on Mount Lu. Watch the water break into spray.', zh:'庐山三叠泉瀑布。可以看到水流在岩壁上溅成飞沫。', kind:o('Mount Lu','庐山'), credit:'钉钉', license:'CC BY-SA 4.0', page:CP + 'Sandiequan_Waterfall,_Lushan.jpg' },
  { src:CT + 'f/ff/Pyrus_communis_flowers_2019_G1.jpg/960px-Pyrus_communis_flowers_2019_G1.jpg', en:'Pear blossoms. Cen Shen compared snow on winter branches to these: 千树万树梨花开 (simile).', zh:'梨花。岑参把枝头的积雪比作梨花：“千树万树梨花开”（比喻）。', kind:o('Pear blossom','梨花'), credit:'George Chernilevsky', license:'Public domain', page:CP + 'Pyrus_communis_flowers_2019_G1.jpg' },
  { src:CT + '4/47/%E7%99%BE%E8%8D%89%E5%9B%AD.JPG/960px-%E7%99%BE%E8%8D%89%E5%9B%AD.JPG', en:'Baicao Garden (百草园) in Shaoxing — the garden of Lu Xun’s childhood.', zh:'绍兴百草园——鲁迅童年的乐园。', kind:o('Baicao Garden','百草园'), credit:'Gisling', license:'CC BY-SA 3.0', page:CP + '%E7%99%BE%E8%8D%89%E5%9B%AD.JPG' },
  { src:CT + 'b/b5/%E6%9C%89%E4%BA%AD%E7%BF%BC%E7%84%B6.jpg/960px-%E6%9C%89%E4%BA%AD%E7%BF%BC%E7%84%B6.jpg', en:'The Old Drunkard’s Pavilion, Chuzhou. Ouyang Xiu asks and answers: 作亭者谁？山之僧智仙也 (hypophora).', zh:'滁州醉翁亭。“作亭者谁？山之僧智仙也。”——设问。', kind:o('Zuiweng Pavilion','醉翁亭'), credit:'橙子木', license:'CC BY-SA 4.0', page:CP + '%E6%9C%89%E4%BA%AD%E7%BF%BC%E7%84%B6.jpg' },
  { src:CT + 'c/cb/%E9%99%88%E6%B7%B3%E8%A1%8C%E4%B9%A6%E5%B2%B3%E9%98%B3%E6%A5%BC%E8%AE%B0%E5%8D%B7.png/960px-%E9%99%88%E6%B7%B3%E8%A1%8C%E4%B9%A6%E5%B2%B3%E9%98%B3%E6%A5%BC%E8%AE%B0%E5%8D%B7.png', en:'《岳阳楼记》 in running-script calligraphy by Chen Chun (Ming) — full of balanced pairs like 不以物喜，不以己悲 (antithesis).', zh:'明代陈淳行书《岳阳楼记》卷。“不以物喜，不以己悲”是对偶。', kind:o('Calligraphy','书法'), credit:'Chen Chun (Ming)', license:'Public domain', page:CP + '%E9%99%88%E6%B7%B3%E8%A1%8C%E4%B9%A6%E5%B2%B3%E9%98%B3%E6%A5%BC%E8%AE%B0%E5%8D%B7.png' },
  YT('OSgOW8oRNOs', 'The Ballad of Mulan in Mandarin. Listen for the repeated market phrases.', '《木兰诗》诵读。留意写木兰去各个集市采购的几句。', 'CCTV中国中央电视台'),
  YT('YXunhkj8Nek', 'The Humble Room Inscription sung in Mandarin. The final question affirms the room’s worth.', '《陋室铭》演唱。结尾的反问强调居室并不简陋。', 'CCTV中国中央电视台'),
  YT('4yrfoThlBGw', 'Quiet Night Thoughts in English. Moonlight looks like frost and leads the poet to think of home.', '《静夜思》英文朗诵。月光像霜，诗人由此想到故乡。', 'CGTN')
];

const LINKS = [
  ['https://basic.smartedu.cn/', o('National Smart Education Platform','国家中小学智慧教育平台'), o('National platform for school resources and textbook lessons.','国家平台提供教材与课程资源。'), 'basic.smartedu.cn'],
  ['https://apps.apple.com/cn/app/id1619584903', o('中华经典资源库 (app)','中华经典资源库（App）'), o('Ministry of Education recitation and explanation videos of the classics.','教育部、国家语委的经典诵读与讲解视频。'), 'apps.apple.com'],
  ['https://www.zdic.net/hans/%E6%AF%94%E5%96%BB', o('汉典: 比喻','汉典：查“比喻”'), o('The dictionary definition of 比喻, with examples.','“比喻”的词典释义和例句。'), 'zdic.net'],
  ['https://so.gushiwen.cn/mingjus/', o('古诗文网: famous lines','古诗文网：名句'), o('Hunt for similes, hyperbole and couplets in thousands of famous lines.','在海量名句里找比喻、夸张和对偶。'), 'gushiwen.cn'],
  ['https://so.gushiwen.cn/wenyan/chuzhong.aspx', o('古诗文网: middle-school classical prose','古诗文网：初中文言文'), o('Read classic middle-school texts including the Humble Room inscription.','读《陋室铭》《岳阳楼记》等初中文言文。'), 'gushiwen.cn'],
  ['https://ctext.org/wiki.pl?chapter=399229&if=gb', o('Cen Shen’s collected poems','《岑嘉州诗》'), o('Read the original poem about the snow and the pear blossoms.','读积雪如梨花的原诗《白雪歌送武判官归京》。'), 'ctext.org'],
  ['https://wwws.loc.gov/exhibits/gettysburg-address/ext/trans-nicolay-copy.html', o('The Gettysburg Address','《葛底斯堡演说》'), o('Read Lincoln’s three matching phrases in the Library of Congress transcript.','在美国国会图书馆的抄本中读林肯连用的三个短语。'), 'loc.gov']
];

const QUIZ = [
 { q:o('Which sentence makes an ordinary, literal comparison?','下列哪一句是普通比较？'), options:[o('他长得很像他的爸爸。 · He looks much like his father.','他长得很像他的爸爸。'),o('忽如一夜春风来，千树万树梨花开。 · As if spring wind came overnight and pear trees burst into bloom.','忽如一夜春风来，千树万树梨花开。'),o('浮光跃金，静影沉璧。 · Rippling light leaps like gold. The still reflection rests like jade.','浮光跃金，静影沉璧。'),o('床前明月光，疑是地上霜。 · Moonlight before my bed. I take it for frost on the ground.','床前明月光，疑是地上霜。')], answer:0, explain:o('The sentence describes a real resemblance between a child and his father.','这句话直接说孩子与父亲长得相像，属于普通比较。') },
 { q:o('Which device makes the insects sing softly and play the qin in Lu Xun’s garden?','“油蛉在这里低唱，蟋蟀们在这里弹琴”运用的修辞是____。'), options:[o('personification (拟人)','拟人'),o('simile (比喻)','比喻'),o('parallelism (排比)','排比'),o('hyperbole (夸张)','夸张')], answer:0, explain:o('Singing and playing the qin are human actions.','“低唱”“弹琴”是人的动作。') },
 { q:o('“How does the pond stay so clear? Fresh water flows into it.” Which device appears here?','“问渠那得清如许？为有源头活水来。”运用的修辞是____。'), options:[o('hypophora (设问)','设问'),o('rhetorical question (反问)','反问'),o('quotation (引用)','引用'),o('antithesis (对偶)','对偶')], answer:0, explain:o('Question first, answer after.','有问有答，是设问。') },
 { q:o('The final question of the Humble Room inscription, 何陋之有？, means…','“何陋之有？”的意思是____。'), options:[o('What shabbiness is there? (= not shabby at all)','有什么简陋的呢？（一点也不简陋）'),o('Where is it shabby? Very shabby.','哪里简陋呢？很简陋。'),o('Is there a humble room?','有简陋的屋子吗？'),o('Where is the humble room?','陋室在哪里？')], answer:0, explain:o('A rhetorical question: the answer is “not at all”.','反问句，答案就在问句中：不简陋。') },
 { q:o('Antithesis (对偶) means…','对偶的特点是____。'), options:[o('two lines, same length, same structure, related meaning','两句字数相等、结构相同、意义相关'),o('three or more lines with the same structure','三句以上结构相同'),o('asking and answering yourself','自问自答'),o('exaggerating on purpose','故意言过其实')], answer:0, explain:o('Like a pair of chopsticks.','像一双筷子：两根，一样长。') },
 { q:o('Parallelism (排比) needs at least how many matching parts?','排比至少要有几个结构相同的部分？'), options:[o('three','三个'),o('two','两个'),o('four','四个'),o('five','五个')], answer:0, explain:o('Two equal lines may be antithesis instead.','两项的可能是对偶。') },
 { q:o('What does “the torrent plunges three thousand chi” do?','“飞流直下三千尺”运用夸张，作用是____。'), options:[o('stresses how high and powerful the waterfall is','突出了瀑布的高和水势的磅礴'),o('tells us the waterfall is exactly 3,000 chi high','说明瀑布正好高三千尺'),o('shows that the poet is tired','写出了诗人很累'),o('compares the waterfall to the Milky Way','把瀑布比作银河')], answer:0, explain:o('The number magnifies the drop. The next line supplies the Milky Way comparison.','不是测量数据，而是突出印象。（把瀑布比作银河是下一句“疑是银河落九天”。）') },
 { q:o('In a simile, the thing being described is called…','比喻句中被比喻的事物叫____。'), options:[o('本体 (the subject)','本体'),o('喻体 (the image)','喻体'),o('喻词 (the “like” word)','喻词'),o('相似点 (the shared feature)','相似点')], answer:0, explain:o('本体 is described; 喻体 is what it’s compared to.','本体是被比的事物，喻体是用来作比的事物。') },
 { q:o('The usual order for an exam answer about a device is…','赏析修辞句，答题的一般顺序是____。'), options:[o('device → what it shows → feeling/effect','手法→写出了什么特点→表达了什么情感（作用）'),o('feeling first, then copy the sentence','先写情感，再抄原句'),o('just name the device','只写修辞名称'),o('start with the author’s life','先写作者生平')], answer:0, explain:o('Name the device and cite its wording. Then explain the feature and the effect.','先点明手法和用词，再写特点与表达效果。') },
 { q:o('In the snow poem, pear trees seem to bloom overnight. Which explanation is incorrect?','赏析“忽如一夜春风来，千树万树梨花开”，下列说法错误的一项是____。'), options:[o('It compares pear blossoms to snow.','把梨花比作雪'),o('It uses a simile.','运用了比喻'),o('It shows the snow is white and heavy.','写出了雪的洁白和大'),o('It shows the poet’s delight at the snow.','表达了诗人对雪景的惊喜')], answer:0, explain:o('The line describes snow on the branches. It uses pear blossoms to show what the snow looks like.','这句写的是枝头的雪，梨花用来说明雪的样子。') },
 { q:o('“Learned friends laugh and talk here. Ignorant visitors never come and go.” Which device shapes the Chinese lines?','“谈笑有鸿儒，往来无白丁”运用的修辞是____。'), options:[o('antithesis (对偶)','对偶'),o('parallelism (排比)','排比'),o('hypophora (设问)','设问'),o('personification (拟人)','拟人')], answer:0, explain:o('Two five-character lines matching word for word.','两句五字，对仗工整。') },
 { q:o('Chart “Devices in 《陋室铭》”: which device appears most?','读“《陋室铭》用了哪些修辞”图：用得最多的修辞是____。'), options:[o('antithesis (对偶)','对偶'),o('personification (拟人)','拟人'),o('quotation (引用)','引用'),o('rhetorical question (反问)','反问')], answer:0, explain:o('Five of the eight passages in this exhibit contain balanced pairs.','本页分成八段，其中五段有对偶。') }
];

const SORT = { bins:[{ id:'b', en:'Figurative comparison', zh:'比喻' }, { id:'n', en:'Personification 拟人', zh:'拟人' }, { id:'k', en:'Hyperbole 夸张', zh:'夸张' }, { id:'d', en:'Antithesis 对偶', zh:'对偶' }],
  items:[ { en:'疑是地上霜 · I take it for frost', zh:'疑是地上霜', bin:'b' }, { en:'浮光跃金，静影沉璧 · Rippling light leaps like gold', zh:'浮光跃金，静影沉璧', bin:'b' }, { en:'斗折蛇行 · It winds like a snake', zh:'斗折蛇行', bin:'b' },
    { en:'似与游者相乐 · The fish seem to enjoy the visitors', zh:'似与游者相乐', bin:'n' }, { en:'油蛉在这里低唱 · The little crickets sing softly', zh:'油蛉在这里低唱', bin:'n' }, { en:'春天的脚步近了 · Spring’s footsteps draw near', zh:'春天的脚步近了', bin:'n' },
    { en:'白发三千丈 · White hair three thousand zhang long', zh:'白发三千丈', bin:'k' }, { en:'飞流直下三千尺 · The torrent plunges three thousand chi', zh:'飞流直下三千尺', bin:'k' }, { en:'桃花潭水深千尺 · The pool is a thousand chi deep', zh:'桃花潭水深千尺', bin:'k' },
    { en:'谈笑有鸿儒，往来无白丁 · Learned friends come and talk', zh:'谈笑有鸿儒，往来无白丁', bin:'d' }, { en:'不以物喜，不以己悲 · No joy from outward gains, no grief from personal losses', zh:'不以物喜，不以己悲', bin:'d' }, { en:'无丝竹之乱耳，无案牍之劳形 · No music disturbs me, no paperwork tires me', zh:'无丝竹之乱耳，无案牍之劳形', bin:'d' } ] };

const DEVICE_DETAILS = {
  比喻: {
    translation:'The red blossoms are like fire, the pink ones like sunset clouds.',
    effect:o('Fire suggests a bright red. Sunset clouds suggest a broad wash of pink.', '“火”突出红得鲜亮。“霞”写出粉色花朵连成一片。'),
    use:o('Use a shared colour, shape or motion when you describe a scene.', '写景时，可以抓住颜色、形状或动作的相似之处。')
  },
  拟人: {
    translation:'The little crickets sing softly here, and the other crickets play the qin, a string instrument.',
    effect:o('Lu Xun makes insect calls sound like a tiny concert. The garden feels lively.', '鲁迅把虫鸣写成一场小小的演奏，百草园顿时有了生气。'),
    use:o('Writers give animals, weather and objects human actions or feelings to set a mood.', '故事常给动物、天气或物件加上人的动作或感情，用来营造气氛。')
  },
  排比: {
    translation:'East market for a fine horse, west for a saddle and pad, south for a bridle, north for a whip.',
    effect:o('Four market phrases share one pattern. The quick beats suggest Mulan’s busy preparations.', '四句都按“某市买某物”来写。紧凑的节奏表现木兰出征前的忙碌。'),
    use:o('In the Gettysburg Address, Abraham Lincoln uses three matching phrases to give a speech momentum.', '林肯在《葛底斯堡演说》中连用三个结构相近的短语，让演说更有力量。')
  },
  夸张: {
    translation:'The torrent plunges three thousand chi.',
    effect:o('The huge number makes the drop feel immense. It expresses awe at the power of the water.', '“三千尺”把落差写得极大，表现诗人对水势的惊叹。'),
    use:o('“This bag weighs a ton” stresses how heavy it feels. Chinese classes also distinguish shrinking and exaggerating timing.', '“这书包有一吨重”强调书包沉。夸张也可以故意缩小程度，或把后发生的事提前写。')
  },
  对偶: {
    translation:'Learned friends laugh and talk here. Ignorant visitors never come and go.',
    effect:o('Two five-character lines match. 有 and 无 sit in the same position and sharpen the contrast.', '两句各五字。“有”和“无”位置相对，意思相反，反差鲜明。'),
    use:o('Look for equal-length halves on Spring Festival door couplets.', '贴在门边的春联，常用字数相等、结构相称的上下联。')
  },
  设问: {
    translation:'How does the pond stay so clear? Fresh water flows in from its source.',
    effect:o('Zhu Xi asks, then gives the reason. The question directs attention to the source.', '朱熹先问池水为什么清，再指出源头活水。问句把注意力引到原因上。'),
    use:o('Exhibits and talks use this pattern to open an explanation.', '展板和讲解常先提出一个问题，接着说明原因。')
  },
  反问: {
    translation:'Confucius said, “What shabbiness is there?” In other words, the room is far from shabby.',
    effect:o('The question implies a firm statement. Liu Yuxi ends his piece with quiet confidence.', '问句中包含肯定的判断：居室并不简陋。这样的结尾语气坚定。'),
    use:o('In conversation or a speech, a question can underline a point you already know.', '交谈或演讲时，可以用反问强调自己已经明确的观点。')
  },
  引用: {
    translation:'“A year’s plans begin in spring.” It is only the start, with time and hope to spare.',
    effect:o('Zhu Ziqing borrows a familiar saying. It links spring with beginnings and possibility.', '朱自清借用大家熟悉的俗语，把春天与新的开始和希望联系起来。'),
    use:o('An essay can quote a writer or a proverb. Explain how the borrowed words support your point.', '写文章时，可以引用名言或俗语，再说明它怎样支持自己的观点。')
  }
};

const ROOM_EN = [
  'A mountain gains fame from an immortal. A river gains wonder from a dragon.',
  'This is a simple room. My virtue lends it fragrance.',
  'Moss greens the steps. The colour of the grass reaches through the curtain.',
  DEVICE_DETAILS.对偶.translation,
  'I can play a plain qin and read Buddhist scriptures.',
  'No music disturbs my hearing. No official papers weary me.',
  'Think of Zhuge Liang’s cottage in Nanyang and Yang Xiong’s pavilion in western Shu.',
  DEVICE_DETAILS.反问.translation
];

const CASE_EN = [
  'It is as though a spring wind came overnight, opening pear blossoms on thousands of trees.',
  'Rippling moonlight leaps like gold. Its still reflection rests like a jade disc.',
  'Looking southwest, the stream bends like the Big Dipper and winds like a snake.',
  'Moonlight falls before my bed. I take it for frost on the ground.',
  DEVICE_DETAILS.拟人.translation,
  'The fish dart back and forth, as if enjoying themselves with the visitors.',
  'Peach, apricot and pear trees refuse to yield to one another. All rush into bloom.',
  DEVICE_DETAILS.排比.translation,
  'Reading makes us wise. Reading enriches us. Reading brings us joy.',
  DEVICE_DETAILS.夸张.translation,
  'My white hair stretches three thousand zhang, as long as my sorrow.',
  'Peach Blossom Pool is a thousand chi deep. Wang Lun’s friendship runs deeper.',
  ROOM_EN[3],
  'They rejoice over no outward gains and grieve over no personal losses.',
  'High at court, they worry for the people. Far away, they worry for the ruler.',
  DEVICE_DETAILS.设问.translation,
  'Who built the pavilion? A monk of the mountain named Zhixian.',
  'What shabbiness is there?',
  'Are nobles and generals born to their rank?',
  'Is it not a joy to learn and practice what you have learned?',
  DEVICE_DETAILS.引用.translation,
  '“When three walk together, one can be my teacher.” We can learn from those around us.',
  'He looks very much like his father.',
  'The sky has darkened. It looks like rain.',
  'Are you going to the library tomorrow?'
];

const CASE_NOTES = {
  '比喻':o('A comparison brings a shared feature into focus.', '比较两种事物时，借相似之处突出描写对象的特点。'),
  '拟人':o('A human action or feeling gives the scene a mood.', '人的动作或感情让景物有了情态。'),
  '夸张':o('A deliberate change of scale makes a feeling or feature stand out.', '故意改变程度，让特点或感情更突出。'),
  '排比':o('A repeated pattern links at least three ideas and gives them rhythm.', '三个以上的相近句式把意思串起来，形成节奏。'),
  '对偶':o('Two equal-length halves align related words or ideas.', '字数相等的两部分，让词语和意思彼此呼应。'),
  '设问':o('The writer poses a question and then supplies the answer.', '作者先发问，接着自己回答。'),
  '反问':o('Read the question as a statement to hear the point it stresses.', '把反问改成陈述句，就能读出它强调的观点。'),
  '引用':o('Borrowed words connect a new point to a familiar source.', '借来的话把眼前的观点和熟悉的原句联系起来。'),
  '无修辞':o('Pay attention to what the wording does in this context.', '结合上下文看，这些词在这里起什么作用。')
};

const REWRITE_SCENES = [
  o('Peach blossoms', '公园桃花'), o('A rainstorm', '一场暴雨'), o('Missing home', '思念家乡'),
  o('A sprint', '短跑起步'), o('Autumn leaves', '秋天落叶'), o('Reading', '谈读书')
];
const PLAIN_EN = [
  'Peach trees are blooming in the park.', 'It is raining hard.', 'I miss my hometown.',
  'He runs fast.', 'The autumn leaves fell.', 'Reading matters.'
];
const REWRITE_EN = [
  {
    比喻:['From afar, the park’s peach blossoms look like pink clouds.', 'From afar, the blossoms look like a blaze of fire.', 'From afar, the blossoms look like a red brick.', 'From afar, the blossoms look like the peach blossoms in the park.'],
    拟人:['The blossoms smile and nod to visitors.', 'The blossoms shyly hide behind their leaves.', 'The blossoms look like a flock of pink butterflies.', 'Lots and lots of peach blossoms have opened.'],
    排比:['The park flowers bloom: the reds are bold, the pinks are gentle, and the whites are pure.', 'The park flowers bloom: the reds are bold and the pinks are gentle.', 'The park flowers bloom in red, pink and white.', 'The flowers are red, red are the flowers, red all over.']
  },
  {
    夸张:['It rains hard enough to wash the whole city into the sea.', 'It rains so hard you can hardly open your eyes.', 'It rains very, very hard.', 'It rains as if it were raining.'],
    比喻:['Raindrops hit the window like little pebbles.', 'Raindrops hit the window like bullets.', 'Raindrops hit the window like cotton balls.', 'Raindrops hit the window like drops of rain.'],
    拟人:['The storm roars and pounds angrily on the window.', 'The storm softly sings a lullaby.', 'The storm is like an angry lion.', 'The storm goes on all night.']
  },
  {
    设问:['What do I miss most? The stream outside my old home.', 'Surely I miss my hometown?', 'Do I miss my hometown?', 'Oh, hometown, I miss you.'],
    反问:['How could I possibly help missing my hometown?', 'How could I help missing it?', 'Why do I miss home? My family lives there.', 'I miss my hometown.'],
    引用:['“I look at the moon, then lower my head and think of home.” At Mid-Autumn, I especially miss home.', '“True friends are neighbours even far apart.” At Mid-Autumn, I especially miss home.', '“In spring sleep, I miss the dawn.” At Mid-Autumn, I especially miss home.', '“I miss home so much.” At Mid-Autumn, I especially miss home.']
  },
  {
    比喻:['At the starting gun, he shoots out like an arrow.', 'At the starting gun, he moves like a cheetah.', 'At the starting gun, he moves like a snail.', 'At the starting gun, he runs as fast as his brother.'],
    夸张:['He runs faster than the wind and disappears in the blink of an eye.', 'He runs like the wind.', 'He runs a bit faster than I do.', 'He runs very, very fast.']
  },
  {
    拟人:['The autumn wind blows. The leaves reluctantly leave their mother’s arms.', 'The autumn wind blows. The leaves dance and spin down.', 'In the autumn wind, leaves flutter like butterflies.', 'The autumn wind blows and leaves fall.'],
    比喻:['The falling leaves flutter like golden butterflies.', 'The falling leaves look like little boats.', 'The falling leaves look like slabs of iron.', 'The falling leaves look like leaves.'],
    排比:['Autumn comes: the leaves turn yellow, the rice ripens, and the fruit reddens.', 'Autumn comes: the leaves turn yellow and the rice ripens.', 'Autumn comes: leaves are yellow, the sky is blue, and I am happy.', 'Autumn comes: the leaves turn yellow.']
  },
  {
    引用:['“Read a book a hundred times and its meaning emerges.” Read widely and reread closely.', '“Learning without thinking perplexes. Thinking without learning is perilous.” Read widely and reread closely.', '“Moonlight shines before my bed.” Read widely and reread closely.', '“Reading matters.” Read widely and reread closely.'],
    排比:['Reading broadens horizons. Reading builds knowledge. Reading nourishes character.', 'Reading broadens horizons. Reading builds knowledge.', 'Reading is good. Enjoy reading.', 'Reading matters. It matters a lot.'],
    对偶:['Diligence is the path up the mountain of books. Effort is the boat on the boundless sea of learning.', 'Reading is good. Reading is very good.', 'Read more books. Read good books. Enjoy reading.', 'Books are good things.']
  }
];

const ANSWER_TITLES = [
  o('Snow and pear blossoms', '白雪与梨花'), o('Insects in Baicao Garden', '百草园的虫鸣'),
  o('The Humble Room’s last line', '《陋室铭》的结尾'), o('Mulan at the markets', '木兰赶集')
];
const ANSWER_CASES = [0, 4, 17, 7];
const ANSWER_EN = [
  ['Simile.', 'The snow on the branches is compared to pear blossoms.', '“Overnight” suggests a sudden snowfall, “thousands of trees” shows how much snow fell, and pear blossoms suggest its whiteness.', 'The image conveys Cen Shen’s wonder and delight at the frontier snow.'],
  ['Personification.', 'Lu Xun gives insects human actions: singing and playing a qin.', '“Sing softly” and “play the qin” make the insect calls sound like music, giving a sense of how lively the garden is.', 'The scene conveys affection for the garden and fond memories of childhood.'],
  ['Quotation and rhetorical question.', 'The writer borrows Confucius’s words and uses a question with an implied answer.', 'The question stresses that the humble room has worth.', 'The confident ending reflects pride in character and contentment with a simple home.'],
  ['Parallelism.', 'Four market lines share the same pattern.', 'The quick rhythm conveys the rush to gather supplies.', 'The busy preparations suggest Mulan’s resolve to take her father’s place.']
];
const ANSWER_FOCUS = [
  ['忽如', '千树万树梨花开', '千树万树', '一夜春风来'],
  ['低唱', '弹琴', '在这里', '低唱'],
  ['孔子云', '何陋之有', '何陋', '何陋之有'],
  ['东市买骏马', '西市买鞍鞯', '南市买辔头', '北市买长鞭']
];
