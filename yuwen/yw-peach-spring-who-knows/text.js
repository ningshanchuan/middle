'use strict';

const PeachText = (() => {
  const b = (en, zh) => ({ en, zh });

  const people = {
    fisher: b('Fisherman', '渔人'),
    village: b('Villagers', '村民'),
    governor: b('Governor', '太守'),
    liu: b('Liu Ziji', '刘子骥')
  };
  const kinds = {
    seen: b('Observation', '亲见'),
    heard: b('Heard', '听闻'),
    told: b('Tells', '讲述'),
    asked: b('Request', '嘱咐'),
    did: b('Action', '行动')
  };

  // Paragraph numbers follow the textbook. Several scenes occur inside the third paragraph.
  const scenes = [
    ['river', 1, b('The peach grove', '溪边桃林'), b('Peach trees line both banks of the stream.', '小溪两岸长满桃树。')],
    ['valley', 2, b('The village beyond the cave', '洞口外的村落'), b('The passage opens into a bright valley.', '眼前一下子开阔明亮。')],
    ['valley', 3, b('A visitor in the village', '村里来了客人'), b('Villagers gather to ask where the fisherman came from.', '村民围过来，打听渔人从哪里来。')],
    ['valley', 3, b('News from both sides', '渔人与村民互通消息'), b('The villagers tell their history. The fisherman shares news from outside.', '村民讲起先世的来历。渔人讲述外界的消息。')],
    ['valley', 3, b('The parting request', '临别的嘱咐'), b('As he leaves, the villagers ask him to keep the visit to himself.', '渔人告辞时，村民嘱咐他别把这里的事说出去。')],
    ['town', 4, b('The report in town', '渔人到郡城报告'), b('The fisherman brings his account to the governor.', '渔人把这番经历告诉了太守。')],
    ['mist', 4, b('The search for the route', '沿记号再寻桃花源'), b('The searchers look for the old marks and lose their way.', '寻路的人找先前的记号，结果迷了路。')],
    ['mist', 5, b('Liu Ziji hears the story', '刘子骥听说桃花源'), b('Liu Ziji plans to go. He never makes the trip.', '刘子骥打算前往，最终未能成行。')]
  ];

  const sources = {
    grove: b('He suddenly came upon a peach grove that lined both banks for hundreds of paces.', '忽逢桃花林，夹岸数百步'),
    valley: b('The land was flat and open, with houses in neat rows.', '土地平旷，屋舍俨然'),
    visitor: b('They were startled to see the fisherman and asked where he was from. He answered them in detail.', '见渔人，乃大惊，问所从来。具答之。'),
    ancestors: b('They said their ancestors had fled the unrest of Qin times.', '自云先世避秦时乱'),
    outside: b('The man told them, one detail at a time, what he had heard.', '此人一一为具言所闻'),
    request: b('Someone in the village said, “There is no need to tell outsiders about this.”', '此中人语云：“不足为外人道也。”'),
    marks: b('He followed the old route and left marks along the way.', '便扶向路，处处志之'),
    report: b('He went to the governor and told him what had happened.', '诣太守，说如此。'),
    search: b('The governor immediately sent people with him.', '太守即遣人随其往'),
    failed: b('They lost their way and could not find the route again.', '遂迷，不复得路'),
    ending: b('He heard about it and gladly planned to go.', '闻之，欣然规往')
  };

  // A clue appears only after its beat and only in the notebooks listed here.
  // These are claims recorded in this story, with the speaker and audience kept explicit.
  const clues = [
    [0, ['fisher'], 'seen', 'grove', b('Peach trees on both banks', '两岸的桃树'),
      b('The narrator follows the fisherman along the stream. This is a sight from his trip.', '叙事跟着渔人沿溪而行。两岸的桃树是他一路所见。')],
    [1, ['fisher'], 'seen', 'valley', b('Open land and neat rows of houses', '平旷的土地与整齐的屋舍'),
      b('The fisherman sees this when he comes through the passage.', '渔人穿过山洞后亲眼见到了这些景物。')],
    [2, ['village'], 'seen', 'visitor', b('A stranger has arrived', '村里来了陌生人'),
      b('The villagers see the fisherman. Their surprise leads to the first question.', '村民亲眼见到渔人，惊讶之下问起他的来处。')],
    [2, ['village'], 'heard', 'visitor', b('Where the visitor came from', '客人的来处'),
      b('The fisherman answers the villagers. Here 之 means “them.”', '渔人回答村民。“具答之”的“之”就是他们。')],
    [3, ['fisher'], 'heard', 'ancestors', b('Why the ancestors came', '村民先世的来历'),
      b('The villagers tell the fisherman their family history. 自云 means “they themselves said.”', '村民把先世的来历告诉渔人。“自云”是他们自己讲述。')],
    [3, ['village'], 'told', 'ancestors', b('Their account of their ancestors', '村民自述先世来历'),
      b('The villagers tell how their ancestors fled Qin unrest.', '村民讲述自己的祖先怎样躲避秦时的战乱。')],
    [3, ['village'], 'heard', 'outside', b('News about the outside world', '外界的消息'),
      b('The villagers hear the fisherman’s account. The text leaves his exact words unstated.', '村民听渔人讲起外界的消息。课文省去了他所讲的具体内容。')],
    [3, ['fisher'], 'told', 'outside', b('News he had heard outside', '渔人在外面听来的消息'),
      b('“This man” points to the fisherman. He shares what he had heard outside with the villagers.', '“此人”指渔人。他把从外界听来的消息告诉村民。')],
    [4, ['fisher'], 'heard', 'request', b('Keep the story within the village', '别向村外的人提起'),
      b('The words are spoken to the fisherman. Outsiders are the people the villagers mention.', '村民在对渔人说话。“外人”是他们提到的人。')],
    [4, ['village'], 'asked', 'request', b('A request to the fisherman', '村民嘱咐渔人'),
      b('The narrator quotes the request directly.', '课文直接引用村民的嘱咐。')],
    [5, ['fisher'], 'did', 'marks', b('Marks along the way back', '归途中留下的记号'),
      b('The fisherman marks the route after leaving the village.', '渔人离开村子后，沿着原路留下记号。')],
    [5, ['fisher'], 'told', 'report', b('An account for the governor', '向太守讲述经历'),
      b('如此 refers to the visit. The narrator summarizes the report.', '“如此”指前面的经历。课文用这两个字概括了渔人的报告。')],
    [5, ['governor'], 'heard', 'report', b('The fisherman’s account of his visit', '渔人讲述的经历'),
      b('The governor hears from the fisherman. For village events, his source is a visitor’s report.', '太守从渔人口中听到这段经历。村中的事来自渔人的转述。')],
    [6, ['governor'], 'did', 'search', b('People sent to look for the route', '派人寻找桃花源'),
      b('The governor hears the report and sends people to look for the village.', '太守听完报告便派人寻找村落。')],
    [6, ['fisher'], 'did', 'failed', b('They lose the route', '没有再找到那条路'),
      b('The fisherman goes with the search party. They cannot find the route again.', '渔人与受派的人一同去找。他们没能再找到那条路。')],
    [7, ['liu'], 'heard', 'ending', b('Word of the affair', '桃花源的消息'),
      b('Liu Ziji hears about the visit. The text leaves the source and details of his news unstated.', '刘子骥听说了这件事。原文没有交代消息的来源和细节。')]
  ];
  const empty = {
    village: b('The villagers have yet to meet the fisherman.', '村民还没有见到渔人。'),
    governor: b('The fisherman has yet to report to the governor.', '渔人还没有向太守报告。'),
    liu: b('The text has yet to say what Liu Ziji hears.', '原文还没有写到刘子骥听到消息。')
  };

  const receipts = {
    governor: {
      route: b('The fisherman tells the governor.', '渔人把消息告诉太守。'),
      effect: b('The governor hears the account. In the next scene he sends people to follow the fisherman.', '太守听了渔人的讲述。下一幕，他派人跟随渔人去寻路。')
    },
    village: {
      route: b('The fisherman tells the villagers.', '渔人把消息告诉村民。'),
      effect: b('The fisherman tells the villagers about his visit. In this version, the governor misses the report.', '渔人把这次来访的经历告诉村民。在这个设想中，太守没有收到报告。')
    },
    liu: {
      route: b('The fisherman tells Liu Ziji.', '渔人把消息告诉刘子骥。'),
      effect: b('Liu Ziji hears directly from the fisherman here. In paragraph five, the source of his news is unnamed.', '在这条设想的路线里，刘子骥直接听渔人讲。原文第五段未交代他听谁说。')
    }
  };

  const paragraphs = [
    {
      heading: b('Paragraph 1 · The peach grove', '第一段 · 溪边桃林'),
      original: '晋太元中，武陵人捕鱼为业。缘溪行，忘路之远近。忽逢桃花林，夹岸数百步，中无杂树，芳草鲜美，落英缤纷。渔人甚异之。复前行，欲穷其林。',
      pauses: ['晋太元中，', '武陵人', '缘溪行，', '忽逢桃花林，', '渔人'],
      translation: b(
        'In the Taiyuan era of the Jin, a man from Wuling made his living by fishing. He followed a stream and lost track of how far he had gone. Suddenly he came upon a peach grove that lined both banks for hundreds of paces. No other trees grew there. Fresh grass grew thick, and fallen petals lay scattered. The sight surprised him. He went on to see where the grove ended.',
        '东晋太元年间，武陵有个人靠捕鱼为生。他沿着溪水行船，忘了走过多远。忽然遇到一片桃林，沿溪两岸绵延数百步，中间没有别的树。芳草鲜嫩，落花纷纷。渔人对此感到惊异，继续向前，想走到桃林尽头。'),
      notes: [
        ['缘溪行', b('缘 means “follow along.” The stream gives the fisherman his route.', '缘，沿着。渔人沿溪行船。')],
        ['鲜美、落英', b('鲜美 describes the fresh grass. 落英 commonly means fallen blossoms here.', '鲜美，鲜嫩美好。落英，这里通常解为落花。')],
        ['欲穷其林', b('穷 means “reach the end.” He wants to see where the grove ends.', '穷，尽。这里指走到桃林的尽头。')]
      ]
    },
    {
      heading: b('Paragraph 2 · Into the village', '第二段 · 走进村落'),
      original: '林尽水源，便得一山，山有小口，仿佛若有光。便舍船，从口入。初极狭，才通人。复行数十步，豁然开朗。土地平旷，屋舍俨然，有良田、美池、桑竹之属。阡陌交通，鸡犬相闻。其中往来种作，男女衣着，悉如外人。黄发垂髫，并怡然自乐。',
      pauses: ['林尽水源，', '山有小口，', '复行数十步，', '土地平旷，', '黄发垂髫，'],
      translation: b(
        'The grove ended at the stream’s source. The fisherman saw a small opening in a hill. A little light seemed to come through it. He left his boat and went in. At first, the passage was barely wide enough for one person. After a few dozen paces, the view suddenly opened up. The land was flat and wide. Houses stood in neat rows. There were good fields, ponds, mulberry trees, and bamboo. Paths between fields linked up. Chickens and dogs could be heard from one place to the next. People went about their farm work. Their clothes looked like those worn outside the village. Old people and children seemed happy and at ease.',
        '桃林到溪水源头就尽了。那里有座山，山上有个小洞口，隐约透着光。渔人离开船，从洞口进去。起初很狭窄，只容一人通过。又走了几十步，眼前突然开阔明亮。土地平坦宽阔，房屋整齐，有肥沃的田地、美丽的池塘和桑树、竹子之类的景物。田间小路交错相通，各处能听到鸡鸣狗叫。村里人来往耕作，男女穿戴都像村外的人。老人和小孩都安闲快乐。'),
      notes: [
        ['才通人、豁然开朗', b('才 means “only.” 豁然 marks the sudden change into open space.', '才，只。豁然开朗，指眼前突然变得开阔明亮。')],
        ['屋舍俨然、阡陌交通', b('俨然 means orderly. 阡陌 are paths between fields. 交通 here means they cross and connect.', '俨然，整齐的样子。阡陌是田间小路。“交通”在此指交错相通。')],
        ['黄发垂髫', b('The hair descriptions stand for elders and young children.', '“黄发”指老人，“垂髫”指小孩。')]
      ]
    },
    {
      heading: b('Paragraph 3 · Stories shared in the village', '第三段 · 村里互通消息'),
      original: '见渔人，乃大惊，问所从来。具答之。便要还家，设酒杀鸡作食。村中闻有此人，咸来问讯。自云先世避秦时乱，率妻子邑人来此绝境，不复出焉，遂与外人间隔。问今是何世，乃不知有汉，无论魏晋。此人一一为具言所闻，皆叹惋。余人各复延至其家，皆出酒食。停数日，辞去。此中人语云：“不足为外人道也。”',
      pauses: ['见渔人，', '问所从来。', '村中闻有此人，', '自云', '问今是何世，', '此人', '此中人语云：'],
      translation: b(
        'The villagers were startled to see the fisherman and asked where he was from. He answered them in detail. Someone invited him home, served wine, and killed a chicken for the meal. Word of the visitor spread, and everyone came to ask for news. The villagers said their ancestors had fled the unrest of Qin times. Their ancestors brought their families and others from their home village to this isolated place. They stayed there and lost contact with the outside world. The villagers asked which dynasty it was now. They had never heard of the Han, much less the Wei or Jin. The fisherman told them all he had heard. They sighed at the news. Other families also invited him home and served food and wine. After a few days, he said goodbye. Someone from the village told him, “There is no need to tell outsiders about this.”',
        '村民见到渔人，很惊讶，问他从哪里来。渔人详细地回答了他们。有人邀请渔人到家里，摆酒、杀鸡做饭。村里人听说来了客人，都来打听消息。他们说，祖先为躲避秦时的战乱，带着妻子儿女和同乡来到这与外界隔绝的地方。从此他们再没出去，就和外界断了往来。村民问如今是什么朝代，竟连汉朝也不知道，更不用说魏、晋了。渔人把听说的外界消息一件件讲给他们听，村民听了都感慨叹息。其他人也各自请渔人到家中，拿出酒饭招待。他住了几天，便告辞离开。村中有人嘱咐他说：“这里的事不必对外人说。”'),
      notes: [
        ['具答之、要还家', b('具 means “in detail.” 之 refers to the villagers. 要 (yāo) means “invite.”', '具，详细。之，指村民。要（yāo），通“邀”，邀请。')],
        ['自云、妻子邑人、绝境', b('自云 introduces the villagers’ account. 妻子 means wives and children. 邑人 are people from the same hometown. 绝境 is an isolated place.', '自云，自己说。妻子指妻子儿女，邑人指同乡。绝境指与外界隔绝的地方。')],
        ['无论、为具言所闻', b('无论 means “much less.” In 为具言所闻, the fisherman tells what he heard. 为 implies “to the villagers.”', '无论，更不用说。为具言所闻，指渔人把听到的事细说给村民听。')],
        ['语云、不足为外人道也', b('语 (yù) means “tell.” The fisherman is the listener. 外人 names the people outside the village.', '语（yù），告诉。渔人是听这句话的人。“外人”指村外的人。')]
      ]
    },
    {
      heading: b('Paragraph 4 · The report and the search', '第四段 · 报告太守与再寻'),
      original: '既出，得其船，便扶向路，处处志之。及郡下，诣太守，说如此。太守即遣人随其往，寻向所志，遂迷，不复得路。',
      pauses: ['既出，', '及郡下，', '诣太守，', '太守', '寻向所志，'],
      translation: b(
        'Once outside, the fisherman found his boat. He followed his old route and left marks along the way. He reached the town where the district governor was based. He went to the governor and told him what had happened. The governor immediately sent people with him. They looked for his earlier marks, lost their way, and could not find the route again.',
        '渔人出来后，找到自己的船，就沿着原路回去，一路做下记号。他到了郡城，拜见太守，讲了自己的经历。太守马上派人跟着他去寻找先前做的记号。他们迷了路，再也找不到通往桃花源的路。'),
      notes: [
        ['扶向路、处处志之', b('扶 means “follow.” 向 means “earlier.” 志 is a verb here and means “make a mark.”', '扶，沿着。向，先前。志，在这里作动词，指做记号。')],
        ['诣太守、说如此', b('诣 means “go to see.” 太守 is the official in charge of a district. 如此 refers to what happened.', '诣，拜见。太守是执掌一郡的官员。如此指前面写到的经历。')],
        ['随其往、寻向所志', b('其 refers to the fisherman. 所志 means “the marks he had made.”', '其，指渔人。所志，指他做下的记号。')]
      ]
    },
    {
      heading: b('Paragraph 5 · The last plan to visit', '第五段 · 刘子骥打算寻访'),
      original: '南阳刘子骥，高尚士也，闻之，欣然规往。未果，寻病终。后遂无问津者。',
      pauses: ['南阳刘子骥，', '闻之，', '未果，', '寻病终。'],
      translation: b(
        'Liu Ziji was a respected scholar from Nanyang. He heard about the visit and gladly made plans to go. The plan came to nothing. He soon died of illness. After that, no one went looking for it again.',
        '南阳人刘子骥是一位品行高洁的士人。他听说这件事，高兴地打算前往。这件事未能实现，他不久就因病去世了。此后就再也没有探访桃花源的人了。'),
      notes: [
        ['闻之、规往', b('之 points to the whole affair. 规往 means “plan to go.” The speaker Liu heard is unnamed.', '之，指这件事。规往，计划前往。课文未写是谁告诉刘子骥的。')],
        ['未果、寻病终', b('The plan did not work out. Here 寻 means “soon.”', '未果，没有实现。寻，在这里指不久。')],
        ['问津', b('津 is a ferry crossing. 问津 literally means “ask the way”; here it means “go looking for the place.”', '津是渡口。“问津”本指问路，这里是探访、寻求的意思。')]
      ]
    }
  ];

  const quiz = [
    {
      q: b('Which detail does the fisherman see himself?', '下面哪一项是渔人亲眼看见的？'),
      options: [b('The houses stand in neat rows.', '村中屋舍排列整齐。'), b('The ancestors flee Qin unrest.', '村民先世躲避秦时战乱。'), b('Liu Ziji makes a plan to visit.', '刘子骥打算寻访。'), b('News spreads to Liu Ziji.', '消息传给了刘子骥。')],
      answer: 0, explain: b('“The land was flat and open, with houses in neat rows” describes the fisherman’s view.', '“土地平旷，屋舍俨然”写渔人入洞后亲眼所见。')
    },
    {
      q: b('Who tells about the ancestors who escaped the unrest?', '躲避战乱的先世来历是谁讲的？'),
      options: [b('The governor', '太守'), b('The villagers', '村民'), b('Liu Ziji', '刘子骥'), b('The search party', '寻路的人')],
      answer: 1, explain: b('自云 means the villagers themselves give the account. They tell it to the fisherman.', '“自云”领起村民的自述。他们把先世的来历告诉渔人。')
    },
    {
      q: b('Who does 之 refer to in 具答之?', '“具答之”中的“之”指谁？'),
      options: [b('The ancestors', '村民的先世'), b('The governor', '太守'), b('The villagers who asked him', '问他来处的村民'), b('The fisherman himself', '渔人自己')],
      answer: 2, explain: b('The villagers ask where he came from. 具答之 means that he answers them in detail.', '村民先问渔人从哪里来。“具答之”就是渔人详细地回答他们。')
    },
    {
      q: b('Who hears “There is no need to tell outsiders about this”?', '“不足为外人道也”这句话是说给谁听的？'),
      options: [b('The governor', '太守'), b('Liu Ziji', '刘子骥'), b('Other people in the district', '郡城里的其他人'), b('The fisherman', '渔人')],
      answer: 3, explain: b('Someone in the village speaks to the departing fisherman. “Outsiders” are the people mentioned in the request.', '渔人正要告辞。村民向他提出嘱咐，话里的“外人”是提到的人。')
    },
    {
      q: b('What does 如此 point back to in the governor scene?', '“诣太守，说如此”的“如此”指什么？'),
      options: [b('The fisherman’s experiences just told in the story', '前文写到的渔人的经历'), b('Only the name of the district', '仅指郡城的名称'), b('The future search by the governor’s party', '后文太守派人寻找的经过'), b('Liu Ziji’s plan to go', '刘子骥的寻访计划')],
      answer: 0, explain: b('The narrator points back to events the reader already knows. The fisherman’s exact report is left unstated.', '“如此”概括读者已经读过的经历。渔人报告时的具体措辞没有写出。')
    },
    {
      q: b('Which sentence fits the governor’s point of view?', '哪一句符合太守所知的情况？'),
      options: [b('I saw the village houses myself.', '我亲眼看见了村里的屋舍。'), b('The fisherman came and told me what had happened.', '渔人来告诉我事情的经过。'), b('The villagers told me about their ancestors.', '村民把先世的来历告诉了我。'), b('Liu Ziji showed me the way.', '刘子骥给我指了路。')],
      answer: 1, explain: b('The governor hears the account from the fisherman and sends people to search.', '太守从渔人口中听到报告，随后派人寻找桃花源。')
    },
    {
      q: b('What can a reader say about Liu Ziji’s source?', '关于刘子骥的消息来源，原文交代了什么？'),
      options: [b('A villager told him directly.', '有位村民直接告诉了他。'), b('The governor passed on every detail.', '太守把详情都告诉了他。'), b('He heard about it. The text gives no speaker.', '他听说了这件事，原文没有写是谁说的。'), b('He visited the village first.', '他先到桃花源看过。')],
      answer: 2, explain: b('闻之 tells us he heard about it. The sentence leaves out who told him.', '“闻之”只交代他听说了这件事，讲述者没有出现。')
    },
    {
      q: b('Who shares what he had heard about the outside world?', '“此人一一为具言所闻”写谁在讲？'),
      options: [b('A villager speaks to the other villagers.', '一位村民给其他村民讲。'), b('The governor speaks to the fisherman.', '太守给渔人讲。'), b('The narrator speaks to the governor.', '叙述者给太守讲。'), b('The fisherman speaks to the villagers.', '渔人给村民讲。')],
      answer: 3, explain: b('“This man” is the visitor. The villagers hear news about the outside and sigh.', '“此人”指渔人。村民听到他讲外界的消息，发出叹息。')
    }
  ];

  const painting = {
    boat: {
      file: 'scroll-boat.jpg', section: 'sec01.jpg', height: 494,
      alt: b('Detail of a small boat beneath steep slopes in Zhang Hong’s handscroll', '张宏长卷局部，陡峭的山坡下有一叶小船'),
      note: b('Look near the foot of the hills for a boat. Its small size makes the rocks look taller.', '看山脚下的小船。它画得很小，衬出两边山石的高大。')
    },
    village: {
      file: 'scroll-village.jpg', section: 'sec02.jpg', height: 459,
      alt: b('Detail of village rooftops, field paths, and people in Zhang Hong’s handscroll', '张宏长卷局部，可见村中屋顶、田间小路和人物'),
      note: b('Find the pale strip between the rooftops and fields. Follow it to trace a path through the village.', '找到屋舍和田地之间的浅色小路，沿着它看小路通向哪里。')
    }
  };

  return { b, people, kinds, scenes, sources, clues, empty, receipts, paragraphs, quiz, painting };
})();
