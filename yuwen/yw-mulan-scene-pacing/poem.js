'use strict';

const bilingual = (en, zh) => ({ en, zh });
const verse = (text, pinyin, en, modern) => ({
  parts: text.split(/[|~]/),
  pauses: [...text.matchAll(/[|~]/g)].map(mark => mark[0] === '~'),
  pinyin: pinyin.split('|'),
  en,
  zh: modern
});
const poem = [
  {
    name: bilingual('At the loom', '当户织'),
    lines: [
      verse('唧唧~复唧唧，|木兰~当户织。', 'jī jī|fù jī jī|Mù lán|dāng hù zhī',
        'Sigh follows sigh. Mulan weaves by the door.', '叹息声一声接一声，木兰对着门织布。'),
      verse('不闻~机杼声，|唯闻~女叹息。', 'bù wén|jī zhù shēng|wéi wén|nǚ tàn xī',
        'There is no sound from the loom, only the young woman’s sigh.', '听不到织机的声音，只听见姑娘叹息。')
    ],
    note: bilingual('机杼 means the loom and its shuttle. The next line identifies the opening sound as a sigh.',
      '机杼，织机与梭子。下句点明了开头的“唧唧”是叹息声。')
  },
  {
    name: bilingual('Mulan’s decision', '替父从军'),
    lines: [
      verse('问女~何所思，|问女~何所忆。', 'wèn nǚ|hé suǒ sī|wèn nǚ|hé suǒ yì',
        'They ask what she is thinking. They ask what is on her mind.', '问她在想什么，问她在惦记什么。'),
      verse('女亦~无所思，|女亦~无所忆。', 'nǚ yì|wú suǒ sī|nǚ yì|wú suǒ yì',
        '“Nothing I am thinking about. Nothing I am longing for.”', '“我也没想什么，也没惦记什么。”'),
      verse('昨夜~见军帖，|可汗~大点兵，|军书~十二卷，|卷卷~有爷名。', 'zuó yè|jiàn jūn tiě|kè hán|dà diǎn bīng|jūn shū|shí èr juàn|juàn juàn|yǒu yé míng',
        '“Last night I saw the call to serve. The khan is calling up a great army. My father’s name is on every roll.”',
        '“昨夜我看见征兵文书。可汗大举征兵。名册很多卷，卷卷都有父亲的名字。'),
      verse('阿爷~无大儿，|木兰~无长兄，|愿为~市鞍马，|从此~替爷征。', 'ā yé|wú dà ér|Mù lán|wú zhǎng xiōng|yuàn wèi|shì ān mǎ|cóng cǐ|tì yé zhēng',
        '“Father has no grown son. I have no older brother. I’ll buy a horse and gear and serve in his place.”',
        '父亲没有成年的儿子，我没有哥哥。我愿买马和马具，替父亲出征。”')
    ],
    note: bilingual('Khan was a title used by rulers among some peoples of ancient northwestern China. Here 爷 means father, and 市 means to buy. Twelve rolls suggests a large number.',
      '可汗是我国古代西北地区一些民族对最高统治者的称呼。“爷”指父亲。“市”是买。“十二卷”形容名册多。')
  },
  {
    name: bilingual('Markets and departures', '筹备与启程'),
    lines: [
      verse('东市~买骏马，|西市~买鞍鞯，|南市~买辔头，|北市~买长鞭。', 'dōng shì|mǎi jùn mǎ|xī shì|mǎi ān jiān|nán shì|mǎi pèi tóu|běi shì|mǎi cháng biān',
        'East market, a fine horse. West market, a saddle and pad. South market, a bridle. North market, a long whip.',
        '她到东市买马，到西市买马鞍和鞍垫，到南市买马嚼子和缰绳，到北市买长鞭。'),
      verse('旦辞~爷娘去，|暮宿~黄河边，|不闻~爷娘唤女声，|但闻~黄河流水|鸣溅溅。', 'dàn cí|yé niáng qù|mù sù|Huáng hé biān|bù wén|yé niáng huàn nǚ shēng|dàn wén|Huáng hé liú shuǐ|míng jiān jiān',
        'At dawn she leaves her parents. At dusk she camps beside the Yellow River. She hears no voices calling from home. She hears only the rush of the Yellow River.',
        '早上辞别父母，傍晚住在黄河边。听不见父母叫女儿，只听见黄河水哗哗响。'),
      verse('旦辞~黄河去，|暮至~黑山头，|不闻~爷娘唤女声，|但闻~燕山胡骑|鸣啾啾。', 'dàn cí|Huáng hé qù|mù zhì|Hēi shān tóu|bù wén|yé niáng huàn nǚ shēng|dàn wén|Yān shān hú jì|míng jiū jiū',
        'At dawn she leaves the Yellow River. At dusk she reaches Black Mountain. She hears no voices calling from home. She hears only horses whinny near Mount Yan.',
        '早上离开黄河，傍晚到了黑山。听不见父母叫女儿，只听见燕山一带的战马嘶鸣。')
    ],
    note: bilingual('鞍鞯 is the saddle and pad. 辔头 is the headgear and reins. 旦 means dawn. 溅溅 imitates rushing water. 啾啾 here imitates horses whinnying.',
      '鞍鞯，马鞍和鞍下的垫子。辔头，包括马嚼子和缰绳。“旦”指早晨。“溅溅”写水声，“啾啾”写马鸣。')
  },
  {
    name: bilingual('Years of service', '多年征战'),
    lines: [
      verse('万里~赴戎机，|关山~度若飞。', 'wàn lǐ|fù róng jī|guān shān|dù ruò fēi',
        'She travels far to join the fighting. She crosses mountains and passes as if flying.',
        '她奔赴远方的战场，飞快地越过关口与山岭。'),
      verse('朔气~传金柝，|寒光~照铁衣。', 'shuò qì|chuán jīn tuò|hán guāng|zhào tiě yī',
        'In the cold northern air, the night watch sounds. Cold light falls on iron armor.',
        '北方寒气中传来打更声，冷冷的月光照着铁甲。'),
      verse('将军~百战死，|壮士~十年归。', 'jiāng jūn|bǎi zhàn sǐ|zhuàng shì|shí nián guī',
        'Officers and soldiers fight for years. Some die in battle, and others return.',
        '将士们征战多年，有人战死，有人归来。')
    ],
    note: bilingual('戎机 means warfare. Soldiers used the 金柝 for cooking by day and sounding the night watch. Read the last two phrases together. Both outcomes can apply to officers and soldiers.',
      '戎机，战事。金柝是军中的器具，白天可烧饭，夜里用来报更。末两句用互文，要合起来理解。将军和士兵都有战死者和归来者。')
  },
  {
    name: bilingual('A request to go home', '辞官还乡'),
    lines: [
      verse('归来~见天子，|天子~坐明堂。', 'guī lái|jiàn tiān zǐ|tiān zǐ|zuò míng táng',
        'Back from service, she meets the ruler. He sits in the ceremonial hall.', '归来后，她拜见坐在殿堂上的天子。'),
      verse('策勋~十二转，|赏赐~百千强。', 'cè xūn|shí èr zhuǎn|shǎng cì|bǎi qiān qiáng',
        'She receives high honors and many rewards.', '朝廷给她记了很大的功，赏赐了许多财物。'),
      verse('可汗~问所欲，|木兰~不用尚书郎，|愿驰~千里足，|送儿~还故乡。', 'kè hán|wèn suǒ yù|Mù lán|bù yòng shàng shū láng|yuàn chí|qiān lǐ zú|sòng ér|huán gù xiāng',
        'The khan asks what she wants. Mulan declines a court post. “Give me a swift horse to carry me home.”',
        '可汗问她想要什么。木兰不愿做尚书郎，只愿骑上快马回故乡。')
    ],
    note: bilingual('策勋 means to record merit. 强 means “more than.” 尚书郎 is a court official. 千里足 refers to a swift horse.',
      '策勋，记功。强，有余。尚书郎，朝廷的官职。千里足，指跑得快的马。')
  },
  {
    name: bilingual('The homecoming', '亲人团聚'),
    lines: [
      verse('爷娘~闻女来，|出郭~相扶将；|阿姊~闻妹来，|当户~理红妆；|小弟~闻姊来，|磨刀霍霍~向猪羊。', 'yé niáng|wén nǚ lái|chū guō|xiāng fú jiāng|ā zǐ|wén mèi lái|dāng hù|lǐ hóng zhuāng|xiǎo dì|wén zǐ lái|mó dāo huò huò|xiàng zhū yáng',
        'Her parents hear the news. They support each other as they go outside the city wall. Her sister dresses by the door. Her younger brother sharpens his knife for a feast.',
        '父母听说女儿回来，互相搀扶着出城迎接。姐姐听说妹妹回来，对着门梳妆。弟弟听说姐姐回来，磨刀准备杀猪宰羊。'),
      verse('开我~东阁门，|坐我~西阁床。', 'kāi wǒ|dōng gé mén|zuò wǒ|xī gé chuáng',
        'I open the doors of my rooms and sit on my old bed.', '我打开东屋和西屋的门，坐在自己的床上。'),
      verse('脱我~战时袍，|著我~旧时裳。', 'tuō wǒ|zhàn shí páo|zhuó wǒ|jiù shí cháng',
        'I take off my service robe and put on my old clothes.', '我脱下战袍，穿上从前的衣裳。'),
      verse('当窗~理云鬓，|对镜~帖花黄。', 'dāng chuāng|lǐ yún bìn|duì jìng|tiē huā huáng',
        'At the window I arrange my hair. At the mirror I put on a yellow ornament.',
        '我在窗前梳理鬓发，对着镜子贴上花黄。'),
      verse('出门~看火伴，|火伴~皆惊忙：|同行~十二年，|不知~木兰是女郎。', 'chū mén|kàn huǒ bàn|huǒ bàn|jiē jīng máng|tóng xíng|shí èr nián|bù zhī|Mù lán shì nǚ láng',
        'She goes outside to meet her companions. They are stunned: “We served together all those years. We never knew Mulan was a woman.”',
        '出门见同伍的伙伴，他们都很惊讶：“一起征战这么多年，竟不知道木兰是个姑娘。”')
    ],
    note: bilingual('郭 is the outer city wall. 帖 is read tiē, “to put on.” 花黄 is a yellow face ornament. 火伴 were soldiers who shared a cooking fire.',
      '郭，外城。著，穿。“帖”同“贴”。花黄，黄色面饰。火伴，同灶吃饭的军中伙伴。')
  },
  {
    name: bilingual('The two rabbits', '双兔作比'),
    lines: [
      verse('雄兔~脚扑朔，|雌兔~眼迷离；|双兔~傍地走，|安能辨我~是雄雌？', 'xióng tù|jiǎo pū shuò|cí tù|yǎn mí lí|shuāng tù|bàng dì zǒu|ān néng biàn wǒ|shì xióng cí',
        'A male rabbit kicks its feet. A female narrows its eyes. When both run along the ground, how can you tell which I am?',
        '雄兔的脚动弹，雌兔的眼睛眯着。两只兔子贴着地面跑，怎么能分辨我是雄是雌呢？')
    ],
    note: bilingual('走 means run here. The rabbits recall how the companions could not tell that Mulan was a woman.',
      '“走”在这里指跑。诗用双兔并跑打比方，照应火伴先前认不出木兰是女子。')
  }
];
