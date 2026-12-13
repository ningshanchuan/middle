const ScarcityData = (() => {
const o = (en, zh) => ({ en, zh });

const DIL = [
  { t:o('Saturday afternoon. You can only do ONE thing.','星期六下午，你只能做一件事。'), opts:[['⚽',o('Pickup soccer with friends','和朋友踢足球')],['🎮',o('Play the new video game','玩新出的电子游戏')],['🌿',o('Mow a neighbor’s lawn for $20','帮邻居割草，赚 20 美元')],['😴',o('Sleep in','睡个懒觉')]] },
  { t:o('You got $15 for your birthday.','你过生日收到了 15 美元。'), opts:[['🍕',o('Pizza with friends','和朋友吃比萨')],['🎬',o('A movie ticket','一张电影票')],['🚲',o('Save it toward a new bike','存起来买新自行车')]] },
  { t:o('It’s 9 p.m. You have 30 minutes before bed. There’s a test tomorrow.','晚上 9 点，离睡觉还有 30 分钟——明天还要考试。'), opts:[['📚',o('Review for the test','复习备考')],['📺',o('Watch one more episode','再看一集')],['💬',o('Text your friends','和朋友发消息')]] },
  { t:o('Your county has $2 million left this year. Pick one project.','你所在的县今年还剩 200 万美元，只能选一个项目。'), opts:[['🌳',o('Build a new park','建一个新公园')],['🛣️',o('Fix potholes on the roads','修补道路坑洼')],['📖',o('Keep the library open on Sundays','让图书馆周日也开放')]] },
  { t:o('A Georgia farmer has 100 acres and will pick one main crop for the season.','佐治亚州一位农民有 100 英亩地。这一季要选一种主要作物。'), opts:[['🥜',o('Peanuts','花生')],['☁️',o('Cotton','棉花')],['🌰',o('Pecans','山核桃')]] },
  { t:o('A friend offers a free Friday concert ticket. A $40 shift falls at the same time.','朋友送你一张周五晚上的免费门票。同一时间有一份报酬 40 美元的工作。'), opts:[['🎤',o('Go to the free concert','去看免费演唱会')],['💵',o('Work the $40 shift','去打工挣 40 美元')],['🏠',o('Family movie night at home','在家和家人看电影')]] }
];

const ACT = [
  { k:'arc', e:'🕹️', n:o('Arcade with friends','和朋友去游戏厅'), m:-20, h:2, fun:8, fut:0 },
  { k:'piz', e:'🍕', n:o('Pizza lunch','吃比萨午餐'), m:-12, h:1, fun:5, fut:0 },
  { k:'mov', e:'🎬', n:o('Movie at the theater','去电影院看电影'), m:-14, h:3, fun:7, fut:0 },
  { k:'soc', e:'⚽', n:o('Pickup soccer','踢足球'), m:0, h:2, fun:6, fut:1 },
  { k:'game', e:'🎮', n:o('Buy the new game','买新游戏'), m:-60, h:1, fun:9, fut:0 },
  { k:'mow', e:'🌿', n:o('Mow a lawn','割草打工'), m:25, h:2, fun:0, fut:1 },
  { k:'dog', e:'🐶', n:o('Walk the neighbor’s dogs','帮邻居遛狗'), m:15, h:1, fun:2, fut:0 },
  { k:'stu', e:'📚', n:o('Study for Monday’s test','为周一考试复习'), m:0, h:2, fun:1, fut:4 },
  { k:'nap', e:'😴', n:o('Nap','午睡'), m:0, h:1, fun:3, fut:0 },
  { k:'gma', e:'🌻', n:o('Help Grandma in her garden','帮奶奶打理菜园'), m:0, h:2, fun:3, fut:2 }
];

const LAND = { y0:1961,
  WLD:[.359,.353,.348,.341,.335,.328,.322,.319,.314,.306,.299,.294,.289,.283,.278,.274,.270,.268,.265,.261,.257,.254,.251,.250,.248,.244,.240,.235,.231,.227,.224,.249,.244,.240,.236,.232,.230,.226,.223,.219,.216,.213,.210,.208,.206,.203,.200,.198,.196,.194,.193,.192,.190,.188,.187,.185,.183,.181,.179,.177,.176,.175,.173,.172],
  USA:[.983,.949,.949,.927,.911,.894,.878,.902,.934,.920,.906,.894,.883,.872,.863,.855,.847,.848,.839,.831,.823,.811,.803,.796,.789,.782,.767,.760,.752,.744,.734,.717,.703,.691,.683,.664,.652,.641,.629,.622,.616,.601,.588,.576,.563,.550,.537,.528,.518,.510,.501,.493,.491,.489,.486,.484,.482,.476,.470,.464,.460,.454,.450,.446],
  CHN:[.155,.154,.150,.146,.142,.138,.133,.129,.125,.121,.118,.114,.111,.109,.106,.104,.102,.101,.099,.098,.097,.101,.105,.110,.114,.113,.111,.110,.109,.109,.109,.105,.103,.101,.099,.098,.097,.096,.095,.094,.093,.093,.092,.092,.092,.092,.091,.091,.091,.090,.088,.087,.086,.084,.083,.082,.080,.079,.077,.077,.077,.076,.077,.077] };
const QUIZ = [
  { q:o('Scarcity exists because…','稀缺性存在的原因是……'), options:[o('resources are limited but wants are unlimited','资源有限而欲望无限'), o('stores don’t order enough stock','商店进货不够'), o('prices are too high','价格太高'), o('people are greedy','人们太贪心')], answer:0, explain:o('Scarcity is the basic economic problem: limited resources, unlimited wants.','稀缺性是最基本的经济问题：资源有限，欲望无限。') },
  { q:o('Maya can babysit ($30), go to a party, or study. She ranks the party first and babysitting second. Her opportunity cost of the party is…','玛雅可以去照看小孩（30 美元）、去聚会或学习。她把聚会排第一，照看小孩排第二。她去聚会的机会成本是……'), options:[o('the $30 from babysitting','照看小孩能挣的 30 美元'), o('babysitting AND studying','照看小孩加上学习'), o('nothing, the party is free','什么也没有，聚会是免费的'), o('studying','学习')], answer:0, explain:o('Babysitting is Maya’s next-best choice. Its value is her opportunity cost.','玛雅放弃的最佳选项是照看小孩。它的价值就是她的机会成本。') },
  { q:o('Which is a SHORTAGE rather than scarcity?','下面哪一项是“短缺”而不是“稀缺”？'), options:[o('A new game console sells out on launch day','新游戏机在首发日卖光了'), o('There are only 24 hours in a day','一天只有 24 小时'), o('Earth has limited fresh water','地球上的淡水有限'), o('A town has only so much land','一个小镇的土地有限')], answer:0, explain:o('At that price, buyers want more than sellers offer. A shortage can end while scarcity remains.','在这个价格下，需求量大于供应量。短缺可以缓解，稀缺性依然存在。') },
  { q:o('On a PPF, a point INSIDE the curve means…','在 PPF 上，曲线内的点表示……'), options:[o('some resources are idle or poorly used','有资源闲置或没有得到充分利用'), o('the economy is very efficient','经济非常有效率'), o('the point is impossible','这个点不可能达到'), o('the economy is growing fast','经济正在快速增长')], answer:0, explain:o('Inside is feasible but inefficient. On the frontier is efficient. Outside is unattainable for now.','曲线内可以达到，但效率不足。曲线上有效率。曲线外暂时达不到。') },
  { q:o('Table: A (0 🤖, 100 🍕), B (10, 98), C (20, 92), D (30, 80). What is the opportunity cost of going from C to D?','表格：A（0 🤖，100 🍕）、B（10，98）、C（20，92）、D（30，80）。从 C 移到 D 的机会成本是多少？'), options:[o('12 pizzas','12 个比萨'), o('10 robots','10 个机器人'), o('80 pizzas','80 个比萨'), o('6 pizzas','6 个比萨')], answer:0, explain:o('92 − 80 = 12 pizzas given up for 10 more robots.','92 − 80 = 12：多造 10 个机器人要放弃 12 个比萨。') },
  { q:o('Why does the PPF usually bow outward?','为什么 PPF 通常向外凸？'), options:[o('Resources are not equally good at making both goods, so opportunity cost rises','资源并不是生产两种商品都一样好，所以机会成本递增'), o('Robots are more expensive than pizzas','机器人比比萨贵'), o('The government sets it that way','政府规定的'), o('People like pizza more','人们更喜欢比萨')], answer:0, explain:o('The last workers switched are the worst at the new job, so each extra unit costs more.','最后被调走的工人最不擅长新工作，所以每多生产一单位，代价越大。') },
  { q:o('Which event shifts the WHOLE PPF outward?','哪个事件会让整条 PPF 向外移动？'), options:[o('Better training for all workers','所有工人得到更好的培训'), o('A hurricane destroys factories','飓风摧毁工厂'), o('Moving workers from pizza to robots','把工人从做比萨调去造机器人'), o('Some workers lose their jobs','一些工人失业')], answer:0, explain:o('More human capital lets the island make more of everything. Moving workers is a movement ALONG the curve.','更多的人力资本让小岛什么都能多生产。调动工人只是沿着曲线移动。') },
  { q:o('Farmland chart: about how much farmland per person did the world have in 2024?','耕地图：2024 年世界人均耕地大约是多少？'), options:[o('About 0.17 hectares','约 0.17 公顷'), o('About 0.36 hectares','约 0.36 公顷'), o('About 0.45 hectares','约 0.45 公顷'), o('About 0.08 hectares','约 0.08 公顷')], answer:0, explain:o('The World Bank figure is 0.172 ha, less than half of the 1961 figure of 0.359 ha. 0.45 is the US; 0.08 is China.','世界银行的数据是 0.172 公顷，不到 1961 年 0.359 公顷的一半。0.45 是美国，0.08 是中国。') },
  { q:o('Farmland chart: China’s farmland per person compared with the world average is…','耕地图：中国人均耕地与世界平均水平相比……'), options:[o('less than half','不到一半'), o('about the same','差不多'), o('twice as much','是两倍'), o('larger than the US','比美国还多')], answer:0, explain:o('China has about 0.077 ha per person. The world average is about 0.172 ha. “Many people, little farmland” (人多地少).','中国约为 0.077 公顷，全球平均约为 0.172 公顷。“人多地少”。') },
  { q:o('“There’s no such thing as a free lunch” means…','“天下没有免费的午餐”的意思是……'), options:[o('every choice has an opportunity cost, even if no money is paid','每个选择都有机会成本，即使不用花钱'), o('restaurants never give food away','餐馆从不送食物'), o('lunch is always expensive','午餐总是很贵'), o('you should skip lunch to save money','应该不吃午饭来省钱')], answer:0, explain:o('A free lunch still costs your time and what you could have done instead.','免费的午餐也要花你的时间，以及你本可以做的其他事。') },
  { q:o('Which is NOT one of the three basic economic questions?','下面哪一项不是三个基本经济问题之一？'), options:[o('Who should be president?','谁应该当总统？'), o('What should be produced?','生产什么？'), o('How should it be produced?','怎样生产？'), o('For whom should it be produced?','为谁生产？')], answer:0, explain:o('Scarcity forces every society to decide what, how and for whom to produce.','稀缺迫使每个社会决定生产什么、怎样生产、为谁生产。') },
  { q:o('Your county spends $2 million on a park instead of road repairs. The roads are the county’s…','县政府把 200 万美元用来建公园，而不是修路。修路就是县政府的……'), options:[o('opportunity cost','机会成本'), o('profit','利润'), o('shortage','短缺'), o('tax','税收')], answer:0, explain:o('Governments face scarcity too: the next-best project given up is the opportunity cost.','政府也面临稀缺：被放弃的次优项目就是机会成本。') }
];
const SORT = {
  bins:[ { id:'s', en:'Scarcity', zh:'稀缺性' }, { id:'h', en:'Shortage', zh:'短缺' } ],
  items:[
    { en:'Only 24 hours in a day', zh:'一天只有 24 小时', bin:'s' },
    { en:'Earth has limited fresh water', zh:'地球上的淡水有限', bin:'s' },
    { en:'China has little farmland per person', zh:'中国人均耕地少', bin:'s' },
    { en:'Even billionaires can’t buy more time', zh:'亿万富翁也买不到更多时间', bin:'s' },
    { en:'A school budget pays for only so many teachers', zh:'学校预算只能聘请这么多老师', bin:'s' },
    { en:'New console sold out on launch day', zh:'新游戏机首发日卖断货', bin:'h' },
    { en:'Gas stations run dry before a hurricane', zh:'飓风来临前加油站的油被抢光', bin:'h' },
    { en:'Concert tickets gone in 3 minutes', zh:'演唱会门票 3 分钟售罄', bin:'h' },
    { en:'Empty toilet-paper shelves in spring 2020', zh:'2020 年春天卫生纸货架被抢空', bin:'h' },
    { en:'Stores run out of eggs after bird flu', zh:'禽流感后商店的鸡蛋卖光了', bin:'h' }
  ] };
const CQ = '?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', CT = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/', CP = 'https://commons.wikimedia.org/wiki/File:';
const PH = o('Photo','照片'), YT = o('Video','视频');
const PHOTOS = [
  { type:'youtube', yt:'pkEiHZAtoro', en:'Name the best alternative you give up when you make a choice.', zh:'作出一个选择后，说出你放弃的最好选项（英文）。', kind:YT, credit:'Khan Academy (YouTube)', license:'YouTube' },
  { type:'youtube', yt:'_7VHfuWV-Qg', en:'Find what you have to give up to move from one point on the curve to another.', zh:'从曲线上的一点移到另一点时，找出要放弃哪种产品的部分产量（英文）。', kind:YT, credit:'Khan Academy (YouTube)', license:'YouTube' },
  { src:CT + '3/33/A_combine_harvester_at_work_in_a_field_of_wheat_-_geograph.org.uk_-_6246353.jpg/960px-A_combine_harvester_at_work_in_a_field_of_wheat_-_geograph.org.uk_-_6246353.jpg' + CQ, en:'A combine harvests wheat. This capital good lets a crew harvest more land in the same time.', zh:'联合收割机在麦田里作业。有了这种资本品，同一队工人能在相同时间内收割更多田地。', kind:PH, credit:'Ian Calderwood', license:'CC BY-SA 2.0', page:CP + 'A_combine_harvester_at_work_in_a_field_of_wheat_-_geograph.org.uk_-_6246353.jpg' },
  { src:CT + '0/01/Young_Maasai_herder_Kenya%2C_1979.jpg/960px-Young_Maasai_herder_Kenya%2C_1979.jpg' + CQ, en:'A young Maasai herder in Kenya (1979). Herders must choose where scarce grass and water can feed their cattle.', zh:'肯尼亚的一位马赛族少年牧民（1979 年）。牧民必须选择在哪里用稀缺的草和水喂养牛群。', kind:PH, credit:'John Atherton', license:'CC BY-SA 2.0', page:CP + 'Young_Maasai_herder_Kenya,_1979.jpg' },
  { src:CT + 'a/ad/2008-08-28_Black_Friday_shoppers_at_Wal-Mart.jpg/960px-2008-08-28_Black_Friday_shoppers_at_Wal-Mart.jpg' + CQ, en:'Black Friday shoppers at a Wal-Mart in Durham, North Carolina. Shoppers also spend time waiting in line.', zh:'北卡罗来纳州达勒姆一家沃尔玛的“黑色星期五”购物者。购物者也要花时间排队。', kind:PH, credit:'Ildar Sagdejev (Specious)', license:'CC BY-SA 4.0', page:CP + '2008-08-28_Black_Friday_shoppers_at_Wal-Mart.jpg' },
  { src:CT + 'f/f0/Farmer%27s_Market_Produce_%28Unsplash%29.jpg/960px-Farmer%27s_Market_Produce_%28Unsplash%29.jpg' + CQ, en:'Produce at a farmers’ market. Growers have to choose which crops to plant on their limited land.', zh:'农贸市场上的农产品。种植者要决定在有限的土地上种哪些作物。', kind:PH, credit:'Julian Hanslmaier', license:'CC0', page:CP + 'Farmer%27s_Market_Produce_(Unsplash).jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Drought_-_Spain_%28P-058734-00-18%29.jpg/960px-Drought_-_Spain_%28P-058734-00-18%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Sheep walk across the dried-up bed of La Viñuela reservoir in Spain during a drought. When water is scarce, farmers, towns and factories must choose who gets how much.', zh:'干旱期间，羊群走过西班牙比纽埃拉水库干涸的库底。水一旦稀缺，农民、城镇和工厂就必须选择：谁用多少水。', kind:PH, credit:'European Commission (Jorge Guerrero)', license:'CC BY 4.0', page:'https://commons.wikimedia.org/wiki/File:Drought_-_Spain_(P-058734-00-18).jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Mountain_Pass_Rare_Earth_Mine_%26_Processing_Facility.jpg/960px-Mountain_Pass_Rare_Earth_Mine_%26_Processing_Facility.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'The Mountain Pass rare-earth mine in California. Rare-earth magnets are used in speakers and some electric motors. In 2025, China mined about 69% of the world’s rare earths.', zh:'美国加利福尼亚州的芒廷帕斯稀土矿。扬声器和部分电机用到稀土磁铁。2025 年，全球约 69% 的稀土在中国开采。', kind:PH, credit:'Tmy350', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:Mountain_Pass_Rare_Earth_Mine_%26_Processing_Facility.jpg' },
  { type:'youtube', yt:'CxC161GvMPc', en:'Watch what happens to a shared resource when each person takes more of it.', zh:'观察每个人都多取一些时，共用的资源会发生什么变化（英文）。', kind:YT, credit:'TED-Ed (YouTube)', license:'YouTube' }
];
return { o, choices: DIL, activities: ACT, land: LAND, quiz: QUIZ, sort: SORT, media: PHOTOS };
})();
