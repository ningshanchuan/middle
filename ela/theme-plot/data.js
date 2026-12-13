(() => {
const o = (en, zh) => ({ en, zh });

const ROUNDS = [
  { n:o('🐢 The Tortoise and the Hare', '🐢 龟兔赛跑'), src:o('Aesop (retold)', '伊索寓言（复述）'), ev:[
    o('A boastful Hare laughs at the slow Tortoise. The Tortoise calmly challenges him to a race.', '骄傲的兔子嘲笑乌龟走得慢。乌龟平静地向他发起赛跑挑战。'),
    o('The race starts. In seconds the Hare is far ahead.', '比赛开始。几秒钟，兔子就遥遥领先。'),
    o('Sure he will win, the Hare lies down for a nap under a tree.', '兔子以为赢定了，在树下睡起觉来。'),
    o('The Hare wakes and sprints for the finish line, but the Tortoise is already crossing it!', '兔子醒来，冲向终点，可乌龟已经冲线了！'),
    o('The animals cheer the Tortoise. The Hare stands there, panting and embarrassed.', '动物们为乌龟欢呼。兔子站在那里，气喘吁吁，满脸羞愧。'),
    o('The Hare has learned the lesson: slow and steady wins the race.', '兔子明白了：稳扎稳打才能赢。') ],
    why:[ o('This is the set-up: who the characters are and what the problem is.', '这是铺垫：介绍人物和问题。'), o('An early step: the race begins.', '前面的一步：比赛才刚开始。'), o('The Hare falls asleep, giving the Tortoise time to catch up.', '兔子睡着了，乌龟有了追上他的机会。'), o('The Tortoise crosses the finish line before the Hare. That is the turning point.', '乌龟比兔子先到终点。这是故事的转折点。'), o('Right after the peak: we see the results.', '紧接高潮：我们看到结果。'), o('At the end, the Hare understands why the Tortoise won.', '故事结尾，兔子明白了乌龟为什么能赢。') ] },
  { n:o('🎁 The Gift of the Magi', '🎁 麦琪的礼物'), src:o('O. Henry, 1905', '欧·亨利，1905 年'), ev:[
    o('It is Christmas Eve. Della has $1.87 to buy Jim a present in their small apartment.|“One dollar and eighty-seven cents. That was all.”', '圣诞前夜，黛拉在小公寓里数钱。她只有 1.87 美元给吉姆买礼物。|“一元八角七分。全都在这里了。”'),
    o('Della sells her long, beautiful hair for twenty dollars.|“Twenty dollars,” said Madame, lifting the mass with a practised hand.', '黛拉把自己美丽的长发卖了二十美元。|“二十块。”夫人用熟练的手托起那堆头发说。'),
    o('She buys a platinum chain for Jim’s gold watch. Then she waits nervously by the door.|“Please God, make him think I am still pretty.”', '她给吉姆的金表买了一条白金表链。她在门边等着，心里害怕。|“上帝啊，让他觉得我还是很漂亮吧。”'),
    o('Jim hands Della a set of combs. She has long wanted them, but her long hair is gone.|“For there lay The Combs …”', '吉姆盯着她的短发，然后递上礼物：她渴望已久的梳子——可她已经没有长发了。|“因为那里放着那套梳子……”'),
    o('Della holds out the chain. Jim smiles: he sold the watch to buy the combs.|“I sold the watch to get the money to buy your combs.”', '黛拉递出表链。吉姆笑了：他卖掉了表，才买了梳子。|“我把表卖了，换钱给你买梳子。”'),
    o('The narrator says these two “foolish children” were the wisest givers of all.|“They are the magi.”', '叙述者说，这两个“傻孩子”才是最聪明的送礼人。|“他们就是麦琪。”') ],
    why:[ o('Set-up: setting (Christmas Eve, a poor flat) and the problem ($1.87).', '铺垫：环境（圣诞前夜、简陋的公寓）和问题（1.87 美元）。'), o('Della sells her long hair so she can afford a gift for Jim.', '黛拉卖掉长发，好给吉姆买礼物。'), o('Della has 87 cents left. She waits, unsure how Jim will react.', '黛拉只剩 87 美分。她还不知道吉姆会怎么想。'), o('The combs are the turning point. Della wanted them, and now she has no long hair to use them in.', '梳子的出现是转折点。黛拉一直想要这套梳子，可现在已经没有长发了。'), o('Jim explains that he sold his watch to buy the combs. Now we know why he can’t use the chain.', '吉姆说，他卖掉手表买了梳子。读者这才知道他为什么也用不上表链。'), o('The narrator’s closing judgment points toward the theme.', '叙述者最后的评价指向故事的主题。') ] },
  { n:o('🌋 The Volcano That Wouldn’t', '🌋 不肯喷发的火山'), src:o('Original story', '原创故事'), ev:[
    o('Mia is new at Pine Hill Middle and knows no one. She signs up for the science fair.', '米娅刚转到松山中学，一个人也不认识。她报名参加科学展览。'),
    o('Her baking-soda volcano fizzles at home. She is partnered with Theo, who barely talks.', '她的小苏打火山在家试验失败了。她被分到和几乎不说话的西奥一组。'),
    o('Fair day. The judges walk up to their table just as the volcano starts to leak.', '展览当天，评委走到他们桌前，火山却开始漏液。'),
    o('Mia freezes. Theo whispers, “Warm water!” They pour it in, and the volcano erupts perfectly.', '米娅僵住了。西奥小声说：“用温水！”他们把温水倒进去，火山顺利喷发。'),
    o('They don’t win first place, but a judge praises how they solved the problem together.', '他们没拿第一名，但一位评委夸他们一起解决了问题。'),
    o('On the bus home, Mia and Theo are already planning next year’s project.', '回家的校车上，米娅和西奥已经在计划明年的项目了。') ],
    why:[ o('Set-up: new girl, new school, and a goal.', '铺垫：新同学、新学校和一个目标。'), o('Complications: the experiment fails and she has a silent partner.', '麻烦来了：实验失败，搭档又不说话。'), o('The volcano starts leaking just as the judges arrive.', '评委刚走到桌前，火山就开始漏液。'), o('The turning point: the problem is solved, together.', '转折点：问题被两人一起解决了。'), o('Results of the climax.', '高潮带来的结果。'), o('By the end, Mia has made a friend.', '故事结尾，米娅交到了朋友。') ] }
];

const CT = [ o('🧍↔🧍 Character vs. character', '🧍↔🧍 人与人'), o('🧠 Character vs. self', '🧠 人与自我'), o('🌨️ Character vs. nature', '🌨️ 人与自然'), o('🏛️ Character vs. society', '🏛️ 人与社会') ];
const CASES = [
  { a:2, src:o('Jack London, “To Build a Fire” (1908)', '杰克·伦敦《生火》（1908）'), t:o('A traveler walks a frozen Yukon trail with a dog. At −75 °F, his fingers grow too numb to strike a match.', '一名旅人带着狗走在育空地区结冰的小路上。气温零下 75 华氏度，他的手指冻得连火柴都划不着。'), why:o('His opponent is the deadly cold.', '他的对手是要命的严寒。') },
  { a:1, src:o('Edgar Allan Poe, “The Tell-Tale Heart” (1843)', '爱伦·坡《泄密的心》（1843）'), t:o('The narrator insists he is calm and sane, but a beating sound he can’t escape grows louder and louder inside his head.', '叙述者一口咬定自己冷静、清醒，可一个摆脱不了的心跳声在他脑子里越来越响。'), why:o('Guilt and fear make it hard for the narrator to hide what he did.', '内疚和恐惧让叙述者难以隐瞒自己的所作所为。') },
  { a:0, src:o('Aesop', '伊索寓言'), t:o('A speedy Hare and a slow Tortoise race each other to the finish line.', '一只飞快的兔子和一只慢吞吞的乌龟比赛谁先到终点。'), why:o('Two characters want the same prize.', '两个人物争同一个目标。') },
  { a:3, src:o('Original', '原创'), t:o('In 1905, Clara wants to study to become a doctor, but her town’s medical school does not admit women.', '1905 年，克拉拉想学医当医生，可镇上的医学院不收女生。'), why:o('She is up against the rules and beliefs of her society.', '她面对的是社会的规则和观念。') },
  { a:1, src:o('Original', '原创'), t:o('Jayden broke a window and his friend got the blame. He wants to confess but fears losing his spot.', '杰登打碎了窗户，朋友却挨了批评。他想承认错误，又怕被教练踢出球队。'), why:o('A hard choice inside his own conscience.', '这是他良心里的艰难选择。') },
  { a:2, src:o('Original', '原创'), t:o('Spring 1935: a wall of dust rolls over the Kansas farm. The family seals the windows with wet sheets to keep breathing.', '1935 年春天，一堵沙尘墙压向堪萨斯的农场。一家人用湿床单封住窗户才能呼吸。'), why:o('The family has to keep dust from the storm out of the house.', '这家人得设法把沙尘暴卷起的沙土挡在屋外。') },
  { a:0, src:o('Original', '原创'), t:o('Two rivals run for class president. Both want to win the most votes and make as many friends as they can.', '两个对手竞选班长，都想争取最多的选票，也想多交些朋友。'), why:o('Person against person.', '人与人之间的较量。') },
  { a:3, src:o('Original', '原创'), t:o('In a future city the government bans all music. Lena keeps playing her violin in secret.', '在未来的一座城市里，政府禁止一切音乐。莉娜偷偷地继续拉小提琴。'), why:o('She defies the laws of her whole society.', '她在违抗整个社会的法律。') }
];

const STORIES = [
  { n:o('The Ant and the Grasshopper', '蚂蚁和蚱蜢'), s:[
    o('All summer long the Grasshopper sang in the sun, while the Ant dragged grain to her nest.', '整个夏天，蚱蜢都在阳光下唱歌，蚂蚁却忙着把谷粒拖回洞里。'),
    o('“Why work so hard?” laughed the Grasshopper. “There is plenty of food.”', '“干吗这么辛苦？”蚱蜢笑道，“吃的东西多得是。”'),
    o('When winter came, the fields were bare and the Grasshopper was starving.', '冬天来了，田野光秃秃的，蚱蜢快饿死了。'),
    o('He begged the Ant for food. “You sang all summer,” she said. “Now you can dance all winter.”', '他向蚂蚁讨吃的。“你唱了一整个夏天，”蚂蚁说，“那冬天就跳舞吧。”') ],
    opts:[ o('It is wise to prepare today for the hard times ahead.', '今天就为将来的困难做好准备，才是明智的。'), o('Grasshoppers like to sing in summer.', '蚱蜢喜欢在夏天唱歌。'), o('Hard work.', '勤劳。'), o('The Ant does not share her food in winter.', '蚂蚁冬天不肯分享食物。') ],
    proof:2 },
  { n:o('The Lion and the Mouse', '狮子和老鼠'), s:[
    o('A Lion caught a tiny Mouse under his paw.', '一只狮子用爪子按住了一只小老鼠。'),
    o('“Let me go,” squeaked the Mouse, “and one day I will help you.” The Lion laughed, but he let her go.', '“放了我吧，”老鼠吱吱地说，“总有一天我会帮你的。”狮子哈哈大笑，但还是放了她。'),
    o('Weeks later, the Lion was trapped in a hunter’s rope net.', '几个星期后，狮子被猎人的绳网困住了。'),
    o('The Mouse heard him roar, ran over and chewed through the ropes until he was free.', '老鼠听见他的吼声，跑过来咬断绳子，直到狮子脱身。') ],
    opts:[ o('Even the smallest friend can make a big difference.', '再弱小的朋友，也可能帮上大忙。'), o('Lions are stronger than mice.', '狮子比老鼠强壮。'), o('Friendship.', '友谊。'), o('It is fine to laugh at those who are smaller than you.', '嘲笑比你弱小的人没什么关系。') ],
    proof:3 },
  { n:o('The Boy Who Cried Wolf', '狼来了'), s:[
    o('A bored shepherd boy shouted, “Wolf! Wolf!” just to watch the villagers run up the hill.', '一个无聊的牧童大喊“狼来了！狼来了！”，只为看村民们往山上跑。'),
    o('He laughed at them, and the next day he played the same trick again.', '他嘲笑他们，第二天又玩了同样的把戏。'),
    o('Then a real wolf came out of the woods.', '后来，一只真的狼从树林里窜了出来。'),
    o('The boy screamed for help, but this time nobody believed him, and the wolf scattered the flock.', '男孩拼命呼救，可这一次谁也不信他了，狼把羊群冲散了。') ],
    opts:[ o('People stop believing liars, even when they tell the truth.', '说谎的人，即使说真话也没人相信。'), o('Wolves are dangerous to sheep.', '狼对羊很危险。'), o('Lying.', '说谎。'), o('The villagers run up the hill twice.', '村民们两次跑上山。') ],
    proof:3 },
  { n:o('The Fox and the Grapes', '狐狸和葡萄'), s:[
    o('A hungry Fox saw a bunch of ripe grapes hanging from a high vine.', '一只饥饿的狐狸看见高高的藤上挂着一串熟透的葡萄。'),
    o('He jumped and jumped, but he could not reach them.', '他跳了又跳，就是够不着。'),
    o('At last he walked away with his nose in the air.', '最后，他昂着头走开了。'),
    o('“They were probably sour anyway,” he said.', '“反正那些葡萄肯定是酸的。”他说。') ],
    opts:[ o('People sometimes pretend not to want what they cannot have.', '人们有时会假装不想要自己得不到的东西。'), o('Grapes are often sour.', '葡萄常常是酸的。'), o('Foxes cannot jump very high.', '狐狸跳不了很高。'), o('Wanting things.', '想要东西。') ],
    proof:3 },
  { n:o('The Gift of the Magi (O. Henry, 1905)', '麦琪的礼物（欧·亨利，1905）'), s:[
    o('Della sold her hair to buy a chain for Jim’s watch.', '黛拉卖掉头发，为吉姆的表买了表链。'),
    o('Jim sold his watch to buy combs for Della’s hair.', '吉姆卖掉表，为黛拉的头发买了梳子。'),
    o('Now neither gift could be used.', '现在，两件礼物都用不上了。'),
    o('“Of all who give gifts these two were the wisest … They are the magi.”', '“在所有送礼物的人当中，这两个人是最聪明的……他们就是麦琪。”') ],
    opts:[ o('Giving up something precious can be a way to show love.', '为别人舍弃珍爱之物，也是一种表达爱的方式。'), o('Money is what matters most at Christmas.', '圣诞节最重要的是钱。'), o('Sacrifice.', '牺牲。'), o('Della and Jim buy each other presents they cannot use.', '黛拉和吉姆给对方买了用不上的礼物。') ],
    proof:3 }
];

const QUIZ = [
  { q:o('Which part of a plot introduces the characters, setting and problem?', '情节的哪一部分介绍人物、环境和问题？'), options:[o('Exposition', '开端'), o('Climax', '高潮'), o('Falling action', '下降情节'), o('Resolution', '结局')], answer:0, explain:o('The exposition sets up the story.', '开端为故事做铺垫。') },
  { q:o('The climax of a story is…', '故事的高潮是……'), options:[o('the turning point, where tension often peaks', '转折点，紧张度往往在这里达到最高'), o('the last sentence', '最后一句话'), o('the longest part', '最长的部分'), o('where the characters are introduced', '介绍人物的地方')], answer:0, explain:o('The climax changes the direction of the central conflict.', '高潮改变了主要冲突的发展方向。') },
  { q:o('Which part is usually the LONGEST in a story?', '故事中通常哪一部分最长？'), options:[o('Rising action', '上升情节（发展）'), o('Climax', '高潮'), o('Resolution', '结局'), o('The title', '标题')], answer:0, explain:o('Rising action holds most of the complications.', '大部分麻烦都发生在上升情节中。') },
  { q:o('In “The Gift of the Magi”, why does Della sell her hair?', '《麦琪的礼物》中，黛拉为什么卖掉头发？'), options:[o('To buy Jim a Christmas present', '为了给吉姆买圣诞礼物'), o('Because Jim asked her to', '因为吉姆让她卖'), o('To pay the rent', '为了交房租'), o('Because short hair was fashionable', '因为短发很时髦')], answer:0, explain:o('She has only $1.87 and wants a gift worthy of Jim.', '她只有 1.87 美元，却想送吉姆一份配得上他的礼物。') },
  { q:o('Jim sells his watch and Della sells her hair. Both gifts end up useless. This twist is an example of…', '吉姆卖了表，黛拉卖了头发。结果两件礼物都用不上了。这个反转是……'), options:[o('situational irony', '情境反讽'), o('a simile', '明喻'), o('character vs. nature', '人与自然的冲突'), o('exposition', '开端')], answer:0, explain:o('Situational irony: the outcome is the opposite of what we expect.', '情境反讽：结果与预期正好相反。') },
  { q:o('Which is a THEME statement (not just a topic)?', '哪一个是主题句（而不只是话题）？'), options:[o('Honesty builds trust that lies can destroy.', '诚实建立信任，谎言会毁掉它。'), o('Honesty', '诚实'), o('The boy lies to the villagers.', '男孩对村民撒谎。'), o('Wolves', '狼')], answer:0, explain:o('A theme is a full sentence about life.', '主题是一句关于人生的完整的话。') },
  { q:o('A girl must choose between telling the truth and protecting her friend. What type of conflict?', '一个女孩必须在说实话和保护朋友之间做选择。这是哪种冲突？'), options:[o('Character vs. self', '人与自我'), o('Character vs. nature', '人与自然'), o('Character vs. society', '人与社会'), o('No conflict', '没有冲突')], answer:0, explain:o('The struggle is inside her mind.', '斗争发生在她的内心。') },
  { q:o('In “To Build a Fire” a man fights the Yukon cold. Main conflict?', '《生火》中一个人与育空的严寒搏斗。主要冲突是？'), options:[o('Character vs. nature', '人与自然'), o('Character vs. character', '人与人'), o('Character vs. society', '人与社会'), o('Character vs. technology', '人与科技')], answer:0, explain:o('The cold is the opponent.', '严寒就是对手。') },
  { q:o('Which part comes right AFTER the climax?', '紧接在高潮之后的是哪一部分？'), options:[o('Falling action', '下降情节'), o('Exposition', '开端'), o('Rising action', '上升情节'), o('Inciting incident', '激发事件')], answer:0, explain:o('Falling action shows the results of the climax.', '下降情节展示高潮的结果。') },
  { q:o('Chinese 语文 classes divide plot into 开端—发展—高潮—结局. Which US part is folded into 结局?', '语文课把情节分为开端—发展—高潮—结局。美国五段式中的哪一部分被并入“结局”？'), options:[o('Falling action', '下降情节'), o('Exposition', '开端'), o('Rising action', '上升情节'), o('Climax', '高潮')], answer:0, explain:o('Four parts vs. five: 结局 covers both falling action and resolution.', '四段对五段：“结局”包括下降情节和结局。') },
  { q:o('Best evidence for the theme “kindness is never wasted” in The Lion and the Mouse?', '在《狮子和老鼠》中，最能证明“善良从不白费”的证据是？'), options:[o('The Mouse chews through the ropes and frees the Lion.', '老鼠咬断绳子，救出了狮子。'), o('The Lion catches the Mouse.', '狮子抓住了老鼠。'), o('The Lion laughs.', '狮子哈哈大笑。'), o('The net is made of rope.', '网是绳子做的。')], answer:0, explain:o('The Mouse’s return shows how the Lion’s earlier kindness mattered.', '老鼠回来救狮子，说明狮子先前的善意有了回报。') },
  { q:o('Where do readers usually find a story’s theme?', '读者通常从哪里找到故事的主题？'), options:[o('By thinking about what the characters learn and how the conflict ends', '思考人物学到了什么、冲突如何结束'), o('Only in the title', '只在标题里'), o('In the first sentence, always', '总是在第一句'), o('In the author’s biography', '在作者的生平里')], answer:0, explain:o('Themes are usually implied. Look at how the characters change and how the story ends.', '故事通常没有明说主题。可以根据人物的变化和故事结局来推断。') }
];

const SORT = { bins:[ { id:'topic', en:'Topic (a word or phrase)', zh:'话题（词或短语）' }, { id:'theme', en:'Theme (a message about life)', zh:'主题（人生道理）' }, { id:'plot', en:'Plot event', zh:'情节事件' } ],
  items:[ { en:'Friendship', zh:'友谊', bin:'topic' }, { en:'Courage', zh:'勇气', bin:'topic' }, { en:'Growing up', zh:'成长', bin:'topic' },
    { en:'Real friends help when it costs them something.', zh:'真正的朋友会付出代价去帮你。', bin:'theme' }, { en:'Pride can make people careless.', zh:'骄傲会让人粗心大意。', bin:'theme' }, { en:'Love is shown through sacrifice.', zh:'爱通过牺牲来体现。', bin:'theme' },
    { en:'The Hare falls asleep under a tree.', zh:'兔子在树下睡着了。', bin:'plot' }, { en:'Della sells her hair.', zh:'黛拉卖掉了头发。', bin:'plot' }, { en:'The Mouse chews the net.', zh:'老鼠咬破了网。', bin:'plot' } ] };

const PHOTOS = [
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Tortoise_and_hare_rackham.jpg/960px-Tortoise_and_hare_rackham.jpg', en:'“The Hare and the Tortoise”, drawn by Arthur Rackham for an edition of Aesop’s Fables (London, 1912).', zh:'阿瑟·拉克姆为《伊索寓言》（伦敦，1912 年）画的《龟兔赛跑》插图。', kind:o('Illustration · 1912', '插图 · 1912'), credit:'Arthur Rackham', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Tortoise_and_hare_rackham.jpg' },
  { src:'https://upload.wikimedia.org/wikipedia/commons/e/e1/The_Fox_and_the_Grapes_-_Project_Gutenberg_etext_19994.jpg', en:'“The Fox and the Grapes” (Milo Winter, 1919). The fox can’t reach the grapes, so he decides they must be sour. Theme: people often pretend not to want what they can’t have.', zh:'《狐狸和葡萄》（米洛·温特，1919）。狐狸够不着葡萄，就说葡萄一定是酸的。主题：人们常常假装不想要自己得不到的东西。', kind:o('Illustration', '插图'), credit:'Milo Winter', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:The_Fox_and_the_Grapes_-_Project_Gutenberg_etext_19994.jpg' },
  { src:'https://upload.wikimedia.org/wikipedia/commons/b/b1/Portrait_of_O._Henry.jpg', en:'O. Henry was William Sydney Porter’s pen name. His stories often end with a surprise.', zh:'欧·亨利（威廉·西德尼·波特的笔名），以“出人意料的结尾”闻名。', kind:o('Portrait', '肖像'), credit:'Unknown author', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Portrait_of_O._Henry.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/FourMillion16.png/960px-FourMillion16.png', en:'The first page of “The Gift of the Magi” in O. Henry’s 1906 collection The Four Million.', zh:'欧·亨利 1906 年的小说集《四百万》中《麦琪的礼物》的第一页。', kind:o('Book page · 1906', '书页 · 1906'), credit:'O. Henry (1906 edition)', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:FourMillion16.png' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Gifts_of_the_Magi_-_O._Henry_Museum_-_Austin%2C_Texas_-_DSC09238.jpg/960px-Gifts_of_the_Magi_-_O._Henry_Museum_-_Austin%2C_Texas_-_DSC09238.jpg', en:'A “Gifts of the Magi” exhibit at the O. Henry Museum in Austin, Texas.', zh:'得克萨斯州奥斯汀欧·亨利博物馆里的“麦琪的礼物”展品。', kind:o('Museum', '博物馆'), credit:'Daderot', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Gifts_of_the_Magi_-_O._Henry_Museum_-_Austin,_Texas_-_DSC09238.jpg' },
  { type:'audio', media:'https://upload.wikimedia.org/wikipedia/commons/3/33/Gift_of_the_magi_henry_rs.ogg', src:'https://upload.wikimedia.org/wikipedia/commons/b/b1/Portrait_of_O._Henry.jpg', en:'Audio: the whole of “The Gift of the Magi” read aloud by Roy Schreiber (14 minutes, in English). Try mapping the plot as you listen!', zh:'音频：罗伊·施赖伯朗读的《麦琪的礼物》全文（14 分钟，英文）。边听边画情节山吧！', kind:o('Audio · 14 min', '音频 · 14 分钟'), credit:'O. Henry, read by Roy Schreiber', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Gift_of_the_magi_henry_rs.ogg' },
  { type:'youtube', yt:'1rMnzNZkIX0', en:'Pixar storytellers introduce their craft and invite you to tell a story of your own.', zh:'皮克斯的创作者介绍怎样讲故事，也邀请你讲一个自己的故事（英文）。', kind:o('Video', '视频'), credit:'Khan Academy Labs (YouTube)', license:'YouTube' },
  { type:'youtube', yt:'tqg6RO8c_W0', en:'Christopher Warner shows how situational irony turns an expectation upside down.', zh:'克里斯托弗·沃纳用动画说明：当结果和预期相反时，怎样形成情境反讽（英文）。', kind:o('Video', '视频'), credit:'TED-Ed (YouTube)', license:'YouTube' }
];

const LINKS = [
  { u:'https://www.commonlit.org/en/texts/the-gift-of-the-magi', t:o('CommonLit: The Gift of the Magi', 'CommonLit：《麦琪的礼物》'), d:o('Read the full story free, with guided questions.', '免费阅读全文，带引导问题。') },
  { u:'https://read.gov/aesop/', t:o('Library of Congress: Aesop for Children', '美国国会图书馆：儿童版伊索寓言'), d:o('Read the interactive book of fables with its original 1919 illustrations. Find the theme of each fable.', '读这本配有 1919 年原版插图的互动寓言书，找出每篇寓言的主题。') },
  { u:'https://www.commonlit.org/en/texts/the-lion-and-the-mouse', t:o('CommonLit: The Lion and the Mouse', 'CommonLit：《狮子和老鼠》'), d:o('Read the fable and test your theme statement.', '读这篇寓言，检验你的主题句。') },
  { u:'https://www.readwritethink.org/classroom-resources/student-interactives/plot-diagram', t:o('ReadWriteThink: Plot Diagram', 'ReadWriteThink：情节图工具'), d:o('Build and print a plot mountain for any book you read.', '为你读的任何一本书画出并打印情节山。') },
  { u:'https://www.readworks.org/', t:o('ReadWorks', 'ReadWorks'), d:o('Free short stories with questions about plot, conflict and theme (free account).', '免费短篇故事，附情节、冲突和主题的问题（需免费账号）。') }
];

window.ThemePlotData = { o, ROUNDS, CT, CASES, STORIES, QUIZ, SORT, PHOTOS, LINKS };
})();
