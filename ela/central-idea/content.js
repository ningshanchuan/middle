/* Readings, assessment, and credited media for the central idea lesson. */
const o = (en, zh) => ({ en, zh });

const BEES = [
  { main:0, s:[ o('Honeybees do one of the most important jobs on Earth: they help grow our food.', '蜜蜂做着地球上最重要的工作之一：帮助我们种出粮食。'),
    o('Pollen sticks to a bee as it drinks nectar. The bee carries the pollen to the next flower.', '蜜蜂吸花蜜时，花粉会粘在它身上。它再把花粉带到下一朵花上。'),
    o('Moving pollen between flowers is called pollination. It helps plants make fruit and seeds.', '花粉在花朵间传递，这叫传粉。传粉能帮助植物结出果实和种子。'),
    o('Apples, almonds, blueberries and many other crops depend on bee visits.', '苹果、杏仁、蓝莓和许多其他作物都离不开蜜蜂的造访。') ] },
  { main:2, s:[ o('Inside the hive, a single queen can lay more than 1,500 eggs a day.', '蜂巢里，一只蜂王一天能产下 1500 多枚卵。'),
    o('Young workers clean cells and feed larvae, or young bees. Older workers build comb or guard the hive. The oldest often fly out for food.', '年轻工蜂清洁巢房、喂养幼虫。年长一些的筑巢或守门。年龄最大的往往外出采食。'),
    o('A honeybee colony works like a well-organized city, with every bee doing a job.', '一个蜂群就像一座井井有条的城市，每只蜜蜂都有自己的工作。') ] },
  { main:0, s:[ o('Honeybees use a waggle dance to share information about food.', '蜜蜂用摇摆舞交流食物的位置。'),
    o('A bee dances for its nestmates after finding flowers. The dance signals how far to fly and in which direction.', '采集蜂找到花后，会跳舞告诉同伴往哪儿飞、飞多远。'),
    o('Scientist Karl von Frisch decoded the dance and won a Nobel Prize in 1973.', '科学家卡尔·冯·弗里希破解了这种舞蹈，并于 1973 年获得诺贝尔奖。'),
    o('A flying honeybee can beat its wings more than 200 times a second.', '蜜蜂飞行时，每秒能振翅 200 多次。') ] },
  { main:1, s:[ o('Beekeepers have noticed something worrying.', '养蜂人注意到了一件令人担忧的事。'),
    o('Honeybee colonies today face serious threats.', '如今，蜂群正面临严重的威胁。'),
    o('Varroa mites are tiny parasites that live on bees. These mites, pesticides, disease, and fewer wildflowers can weaken colonies.', '瓦螨是寄生在蜜蜂身上的小虫。瓦螨、农药、疾病和野花减少都会削弱蜂群。'),
    o('In some survey years, US beekeepers reported losing a third or more of their colonies.', '有些年份，美国养蜂人报告损失了三分之一或更多的蜂群。') ] },
  { main:1, s:[ o('Farmers are planting strips of wildflowers, and scientists are breeding bees that resist mites.', '农民在田边种上一条条野花带，科学家在培育能抵抗螨虫的蜜蜂。'),
    o('Protecting honeybees means protecting the food on our tables.', '保护蜜蜂，就是保护我们餐桌上的食物。') ] }
];

const MON = [
  o('Each fall, millions of eastern monarchs fly from Canada and the United States to central Mexico. Some travel up to 3,000 miles (4,800 km). That is farther than driving from New York to Los Angeles.', '每年秋天，数以百万计的东部帝王蝶从加拿大和美国飞往墨西哥中部。它们最远飞约 4800 千米。这比从纽约开车到洛杉矶还远。'),
  o('The round trip takes several generations. Summer adults live about two to six weeks. The late-summer generation can live for eight months or more. These butterflies fly south and spend the winter on fir trees. They start north in spring. Their descendants finish the trip.', '往返旅程要靠几代帝王蝶接力。夏天的成蝶能活约两到六周。夏末羽化的成蝶能活八个月或更久。它们南飞，在冷杉树上过冬。春天北返时，由后代飞完旅程。'),
  o('Monarchs find their way using the sun as a compass. A new generation reaches the same small patches of forest each winter.', '帝王蝶把太阳当作指南针来辨认方向。每年冬天，新一代帝王蝶都会飞到相同的几片森林。'),
  o('Scientists estimate the eastern population by measuring the forest area its clusters cover. In 1996–97, they covered about 18 hectares (45 acres). In 2013–14, they covered 0.67 hectares. Monarch caterpillars feed only on milkweed. Loss of milkweed, pesticides, logging, and extreme weather can all harm monarchs. People plant milkweed in gardens and schoolyards to help.', '科学家测量蝶群占据的森林面积，以估计东部种群的数量。1996—97 年约为 18 公顷（45 英亩）。2013—14 年只有 0.67 公顷。帝王蝶幼虫只吃马利筋。马利筋减少、农药、伐木和极端天气都会影响帝王蝶。人们在花园和校园里种植马利筋来帮助它们。')
];
const CARDS = [
  { k:1, t:o('Eastern monarchs migrate to central Mexico each fall.', '每年秋天，东部帝王蝶迁徙到墨西哥中部。') },
  { k:2, t:o('They winter there, then return north over several generations.', '它们在那里过冬，再由几代蝴蝶接力北返。') },
  { k:3, t:o('Their winter population fell sharply after the 1990s. Loss of milkweed is one threat.', '20 世纪 90 年代以后，越冬种群曾大幅缩小。马利筋减少是威胁之一。') },
  { k:4, t:o('People grow milkweed to help protect monarchs.', '人们种植马利筋来保护帝王蝶。') },
  { k:0, t:o('Monarchs are the most beautiful butterflies on Earth.', '帝王蝶是地球上最美的蝴蝶。'), why:o('This is a personal opinion.', '这句话表达了个人喜好。') },
  { k:0, t:o('I saw a monarch in my backyard last summer.', '去年夏天我在后院看到过一只帝王蝶。'), why:o('A personal story belongs in a response to the reading.', '个人经历适合写在读后感里。') },
  { k:0, t:o('That is farther than driving from New York to Los Angeles.', '这比从纽约开车到洛杉矶还要远。'), why:o('The comparison helps readers picture the distance. The migration itself matters more here.', '这个比较让距离更直观。这份概括要突出的是迁徙。') },
  { k:0, t:o('In 2013–14 the butterflies covered just 0.67 hectares.', '2013—14 年，蝴蝶只覆盖了 0.67 公顷。'), why:o('The number supports the trend. Keep it when the amount of change matters to your reader.', '数字可以支撑趋势。需要说明变化幅度时，可以保留它。') },
  { k:0, t:o('Monarchs have orange wings with black veins.', '帝王蝶的翅膀是橙色的，带黑色脉纹。'), why:o('This fact comes from outside the article. The summary draws from the article.', '这条信息来自文章之外。概括应以原文为依据。') },
  { k:0, t:o('Everyone who cuts down trees should be ashamed.', '所有砍树的人都应该感到羞愧。'), why:o('This sentence judges people. An objective draft reports the source’s claims.', '这句话评判他人。客观概括要转述原文的内容。') }
];

const MOL = [
  o('On January 15, 1919, a giant steel tank in Boston’s North End burst open. It held about 2.3 million gallons of molasses. This thick, sticky syrup was used to make industrial alcohol.', '1919 年 1 月 15 日，波士顿北区一个巨大的钢罐突然破裂。罐里装着约 230 万加仑糖浆。这种黏稠的糖浆用来生产工业酒精。'),
  o('The wave reached about 25 feet. It swept through the streets at an estimated 35 miles per hour. It knocked buildings off their foundations. Twenty-one people died and about 150 were injured. The day had been unusually warm for January.', '糖浆浪潮最高约 7.6 米。它以约每小时 56 千米的速度冲过街道，把房屋冲离地基。21 人遇难，约 150 人受伤。那天对一月来说异常暖和。'),
  o('Investigators found the tank had been built quickly and badly. Its steel walls were too thin. Neighbors collected syrup from leaks. The tank had never been properly tested. A court ruled that the company was responsible.', '调查人员发现，储罐仓促建成，钢板太薄。漏得厉害时，邻居会来接糖浆。储罐也没经过正规测试。法院判定公司负有责任。'),
  o('The disaster led to tougher building rules. Qualified engineers had to check and sign plans for big structures. Some people say that on hot days the neighborhood smelled sweet for years.', '灾后，建筑规定更严格了。大型结构的图纸须由合格工程师审核签字。有人说，此后多年，每逢炎热的日子，那一带都会飘着甜味。')
];
const PY_TOP = o('A poorly built tank caused Boston’s deadly 1919 molasses flood. The disaster led to stricter building rules.', '1919 年，质量不合格的储罐引发了波士顿糖浆洪灾。灾后，建筑规定更严格了。');
const PY = [
  { k:'s', t:o('A wave of molasses up to about 25 feet high swept through the streets.', '高达约 25 英尺的糖浆浪潮冲过街道。'), why:o('The wave’s height shows the scale of the flood.', '浪潮的高度说明了洪水的规模。') },
  { k:'s', t:o('The tank had thin walls, leaked and was never properly tested.', '储罐钢板薄、漏液，从未经过正规测试。'), why:o('The leaks and thin walls help explain why the tank failed.', '漏液和罐壁过薄有助于解释储罐为什么破裂。') },
  { k:'s', t:o('Afterward, plans for big structures had to be checked by engineers.', '此后，大型建筑的设计图必须经工程师审核。'), why:o('The new review rule shows what changed after the flood.', '审核图纸的新规定说明了灾后的变化。') },
  { k:'m', t:o('Molasses is a thick, sticky syrup.', '糖浆又稠又黏。'), why:o('The definition helps readers picture molasses.', '这一定义帮助读者理解糖浆是什么。') },
  { k:'m', t:o('Some say the neighborhood smelled sweet for years.', '有人说那一带多年来都有甜味。'), why:o('The smell adds atmosphere. “Some say” signals that this is an account people told.', '甜味增添了现场感。“有人说”表明这是流传下来的说法。') },
  { k:'m', t:o('The day had been unusually warm for January.', '那天对一月来说异常暖和。'), why:o('The weather describes the day. The article identifies construction problems as the cause.', '天气交代了当天的情况。文章把洪灾原因归于储罐的建造问题。') }
];

const QUIZ = [
  { q:o('The central idea of a text is…', '文章的中心思想是……'), options:[o('the most important point the author makes about the topic', '作者关于话题提出的最重要的观点'), o('the most interesting fact', '最有趣的事实'), o('the title', '标题'), o('the reader’s opinion', '读者的看法')], answer:0, explain:o('Topic + the author’s point.', '话题 + 作者的观点。') },
  { q:o('What is the difference between a topic and a central idea?', '话题和中心思想有什么区别？'), options:[o('A topic is a word or phrase; a central idea is a full statement about it', '话题是一个词或短语；中心思想是关于它的完整陈述'), o('They are the same', '它们一样'), o('A topic is always longer', '话题总是更长'), o('A central idea is always a question', '中心思想总是一个问题')], answer:0, explain:o('“Honeybees” vs. “Honeybees are vital but threatened.”', '“蜜蜂”对“蜜蜂很重要，但正受威胁”。') },
  { q:o('An objective summary should NOT include…', '客观概括不应该包含……'), options:[o('your own opinions', '你自己的观点'), o('the central idea', '中心思想'), o('key supporting ideas', '关键支撑内容'), o('the text’s main events in order', '按顺序排列的主要内容')], answer:0, explain:o('Objective = no personal opinions or judgments.', '客观 = 不加个人观点或评判。') },
  { q:o('Which sentence would fit an objective summary of the monarch article?', '哪一句适合放进帝王蝶文章的客观概括？'), options:[o('The eastern monarch population fell sharply after the 1990s.', '20 世纪 90 年代以后，东部帝王蝶的种群曾大幅缩小。'), o('Monarchs are gorgeous.', '帝王蝶真漂亮。'), o('I love butterflies.', '我爱蝴蝶。'), o('Everyone should feel sad about monarchs.', '每个人都应该为帝王蝶感到难过。')], answer:0, explain:o('Only the first states a key idea without opinion.', '只有第一句陈述了关键内容且不带观点。') },
  { q:o('A paragraph’s main idea is NOT always in…', '段落的主旨句不一定在……'), options:[o('the first sentence', '第一句'), o('the paragraph', '这一段里'), o('the text', '文章里'), o('English', '英语里')], answer:0, explain:o('It can come in the middle or at the end (like ¶2 of the bee article).', '它可能在中间或结尾（比如蜜蜂文章第 2 段）。') },
  { q:o('“A bee’s wings beat more than 200 times a second.” In the bee article, this is…', '“蜜蜂的翅膀每秒扇动 200 多次。”在蜜蜂文章中，这是……'), options:[o('a minor detail', '次要细节'), o('the central idea', '中心思想'), o('a key supporting idea', '关键支撑'), o('an opinion', '个人观点')], answer:0, explain:o('The wingbeat count is a minor detail. The paragraph is mainly about how bees give directions through a waggle dance.', '振翅次数是补充细节。这一段主要讲蜜蜂怎样用摇摆舞指路。') },
  { q:o('Which central idea is TOO BROAD for an article about honeybees?', '对一篇讲蜜蜂的文章来说，哪个中心思想“太宽”？'), options:[o('Nature is amazing.', '大自然很神奇。'), o('Honeybees help grow food but face threats.', '蜜蜂帮助种植粮食，却面临威胁。'), o('Bee colonies are organized.', '蜂群很有组织。'), o('Mites harm bees.', '螨虫伤害蜜蜂。')], answer:0, explain:o('“Nature” could describe thousands of articles.', '“大自然”可以形容成千上万篇文章。') },
  { q:o('A good summary is usually…', '一份好的概括通常……'), options:[o('much shorter than the original, in your own words', '比原文短得多，用自己的话写'), o('longer than the original', '比原文长'), o('copied word for word', '逐字照抄'), o('full of quotations', '满是引文')], answer:0, explain:o('State the central idea in your own words and include the details that support it.', '用自己的话写出中心思想，留下能说明它的关键细节。') },
  { q:o('The bar chart of monarch forest area mainly supports which idea?', '帝王蝶森林面积柱状图主要支持哪个观点？'), options:[o('The monarch population has dropped sharply', '帝王蝶数量大幅下降'), o('Monarchs use the sun as a compass', '帝王蝶把太阳当指南针'), o('Monarchs fly 3,000 miles', '帝王蝶飞行 3000 英里'), o('Milkweed is a plant', '马利筋是一种植物')], answer:0, explain:o('Text features like charts are evidence for key ideas.', '图表等文本特征是关键观点的证据。') },
  { q:o('In the Molasses Flood article, which detail is minor?', '在糖浆洪水文章中，哪个细节是次要的？'), options:[o('Some say the neighborhood smelled sweet for years.', '有人说那一带多年都有甜味。'), o('The tank leaked and was never tested.', '储罐漏液，从未测试。'), o('A wave swept through the streets.', '浪潮冲过街道。'), o('New rules required engineers to check plans.', '新规要求工程师审核设计图。')], answer:0, explain:o('It doesn’t support what happened, why, or what changed.', '它不支撑“发生了什么、为什么、带来什么改变”。') },
  { q:o('Which strategy helps you find the central idea?', '哪种方法有助于找出中心思想？'), options:[o('ask what all the paragraphs have in common', '问问各段有什么共同点'), o('pick the longest sentence', '挑最长的句子'), o('read only the last word', '只读最后一个词'), o('choose the most surprising fact', '选最令人惊讶的事实')], answer:0, explain:o('The central idea connects every part of the text.', '中心思想贯穿全文的每一部分。') },
  { q:o('Which is a personal reaction, not part of an objective summary?', '哪一句是个人反应，不属于客观概括？'), options:[o('This article made me want to plant flowers.', '这篇文章让我想去种花。'), o('Farmers plant wildflower strips.', '农民种植野花带。'), o('Colonies face threats.', '蜂群面临威胁。'), o('Bees pollinate crops.', '蜜蜂为作物传粉。')], answer:0, explain:o('How the text made YOU feel belongs in a response, not a summary.', '文章让“你”有什么感受，应写在读后感里，而不是概括里。') }
];

const SORT = { bins:[ { id:'in', en:'✅ Put it in the summary', zh:'✅ 放进概括' }, { id:'out', en:'✂️ Leave it out', zh:'✂️ 删掉' } ],
  items:[ { en:'Honeybees pollinate many food crops.', zh:'蜜蜂为许多粮食作物传粉。', bin:'in' }, { en:'A colony is organized, with every bee doing a job.', zh:'蜂群井井有条，每只蜜蜂都有工作。', bin:'in' },
    { en:'Bees share where food is with a waggle dance.', zh:'蜜蜂用摇摆舞分享食物的位置。', bin:'in' }, { en:'Mites, pesticides and disease threaten colonies.', zh:'螨虫、农药和疾病威胁着蜂群。', bin:'in' },
    { en:'People are planting wildflowers to help.', zh:'人们在种野花来帮助蜜蜂。', bin:'in' }, { en:'Bees are adorable.', zh:'蜜蜂很可爱。', bin:'out' },
    { en:'I got stung at a picnic once.', zh:'我有一次在野餐时被蜇过。', bin:'out' }, { en:'A bee’s wings beat 200+ times a second.', zh:'蜜蜂的翅膀每秒扇动 200 多次。', bin:'out' },
    { en:'Honey tastes better than jam.', zh:'蜂蜜比果酱好吃。', bin:'out' }, { en:'Everyone should become a beekeeper.', zh:'每个人都应该当养蜂人。', bin:'out' } ] };

const PHOTOS = [
  { src:'https://upload.wikimedia.org/wikipedia/commons/2/23/Angangueo_monarchs.jpg', en:'Wintering monarchs cover an entire tree in a preserve near Angangueo, Michoacán, Mexico.', zh:'在墨西哥米却肯州安甘格奥附近的保护区，越冬的帝王蝶覆满了一整棵树。', kind:o('Photo', '照片'), credit:'Bfpage (English Wikipedia)', license:'CC BY 3.0', page:'https://commons.wikimedia.org/wiki/File:Angangueo_monarchs.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/European_honey_bee_extracts_nectar.jpg/960px-European_honey_bee_extracts_nectar.jpg', en:'A honeybee drinks nectar from an aster. Look at the pollen grains caught in the hairs on its body.', zh:'一只蜜蜂在紫菀花上吸花蜜。看看它身上的绒毛粘着的花粉粒。', kind:o('Photo', '照片'), credit:'John Severns', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:European_honey_bee_extracts_nectar.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/BostonMolassesDisaster.jpg/960px-BostonMolassesDisaster.jpg', en:'Commercial Street in the North End after the Great Molasses Flood, January 1919.', zh:'1919 年 1 月糖浆大洪水之后的北区商业街。', kind:o('Historic photo · 1919', '历史照片 · 1919'), credit:'Boston Public Library', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:BostonMolassesDisaster.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Monarch_Caterpillars_on_Butterfly_Milkweed_%2828302737967%29.jpg/960px-Monarch_Caterpillars_on_Butterfly_Milkweed_%2828302737967%29.jpg', en:'Monarch caterpillars eating milkweed in a Minnesota wildlife refuge. Milkweed is the only plant they eat, so losing milkweed is a key detail in the monarch story.', zh:'明尼苏达州一处野生动物保护区里正在吃马利筋的帝王蝶幼虫。马利筋是它们唯一吃的植物，所以马利筋减少是帝王蝶故事里的关键细节。', kind:o('Photo', '照片'), credit:'Courtney Celley / USFWS', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Monarch_Caterpillars_on_Butterfly_Milkweed_(28302737967).jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Frame_from_hive_of_honey_bee_%28apis_mellifera%29.jpg/960px-Frame_from_hive_of_honey_bee_%28apis_mellifera%29.jpg', en:'A frame from a beehive in New Zealand. Baby bees grow in the middle, with pollen and honey stored around them: the hive is organized like a city.', zh:'新西兰一个蜂箱里的巢框。幼蜂在中间生长，花粉和蜂蜜储存在四周：蜂巢就像一座规划整齐的城市。', kind:o('Photo', '照片'), credit:'John Pons', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:Frame_from_hive_of_honey_bee_(apis_mellifera).jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Boston_Elevated_Railway_after_the_Molasses_Flood%2C_January_1919%2C_from_the_City_of_Boston_Archives_-_9800-018-023.jpg/960px-Boston_Elevated_Railway_after_the_Molasses_Flood%2C_January_1919%2C_from_the_City_of_Boston_Archives_-_9800-018-023.jpg', en:'Damage to the elevated railway after the Molasses Flood, January 1919. Photos like this are primary sources: details a summary might leave out.', zh:'1919 年 1 月糖浆大洪水之后被毁坏的高架铁路。这样的照片是原始资料，里面有概括时可能会省略的细节。', kind:o('Historic photo · 1919', '历史照片 · 1919'), credit:'Boston Elevated Railway Company', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Boston_Elevated_Railway_after_the_Molasses_Flood,_January_1919,_from_the_City_of_Boston_Archives_-_9800-018-023.jpg' },
  { type:'youtube', yt:'bZdIyCeahXk', en:'Watch the monarch migration and see how the life cycle carries the journey north.', zh:'欣赏帝王蝶迁徙，看看不同世代怎样接力北返（英文）。', kind:o('Video', '视频'), credit:'National Geographic (YouTube)', license:'YouTube' },
  { type:'youtube', yt:'oz1Cz8ko8iY', en:'Watch the video and identify the threats to honeybee colonies.', zh:'看影片，找出蜂群面临的威胁（英文）。', kind:o('Video', '视频'), credit:'TED-Ed (YouTube)', license:'YouTube' }
];

const LINKS = [
  { u:'https://www.monarchwatch.org/', t:o('Monarch Watch', '帝王蝶观察'), d:o('Track the migration, tag monarchs and see the yearly population reports.', '追踪迁徙、给帝王蝶做标记，查看每年的种群报告。') },
  { u:'https://www.fws.gov/species/monarch-danaus-plexippus', t:o('US Fish & Wildlife: Monarch', '美国鱼类及野生动物管理局：帝王蝶'), d:o('Official facts about monarchs and how to help them.', '关于帝王蝶的官方资料，以及如何帮助它们。') },
  { u:'https://www.nps.gov/subjects/pollinators/index.htm', t:o('National Park Service: Pollinators', '美国国家公园管理局：传粉者'), d:o('Learn how bees, butterflies and bats pollinate plants and how national parks protect them.', '了解蜜蜂、蝴蝶和蝙蝠怎样帮助植物传粉，以及国家公园怎样保护它们。') },
  { u:'https://www.readworks.org/', t:o('ReadWorks', 'ReadWorks'), d:o('Hundreds of free nonfiction articles for practicing main idea and summary.', '数百篇免费非虚构文章，练习找中心思想和写概括。') },
  { u:'https://www.commonlit.org/en/library', t:o('CommonLit library', 'CommonLit 文库'), d:o('Search free informational texts by topic and grade.', '按主题和年级搜索免费的信息类文本。') }
];
