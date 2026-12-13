const t = (en, zh) => ({ en, zh });
const sourceFields = [
  t('Author', '作者'),
  t('Date', '日期'),
  t('Purpose', '目的'),
  t('Evidence', '证据')
];

const sources = [
  {
    label: t('University news', '大学新闻'),
    title: t('Study of 1,000 teens tracks caffeine and sleep', '研究追踪 1000 名青少年的咖啡因摄入与睡眠'),
    fields: [
      t('University research team', '大学研究团队'),
      t('2022', '2022 年'),
      t('Share the study’s findings', '分享研究结果'),
      t('The report links to a peer-reviewed study. The study describes its data and methods.', '报道链接到经同行评审的论文。论文介绍了数据和研究方法。')
    ],
    use: t('Follow the link to the study. It addresses the sleep question directly. Check how the researchers measured sleep.', '先打开原始研究。它直接涉及睡眠问题。再看研究者怎样测量睡眠时长。')
  },
  {
    label: t('Hospital website', '医院网站'),
    title: t('Energy drinks and kids: a guide for families', '儿童与能量饮料：家庭指南'),
    fields: [
      t('Written by a pediatrician, a doctor who treats children', '由儿科医生撰写'),
      t('2025', '2025 年'),
      t('Explain a health topic to families', '向家长介绍健康知识'),
      t('References eight studies and pediatric guidance', '引用八项研究和儿科指导意见')
    ],
    use: t('Use it for background. Follow the references to find research that measures teen sleep.', '可用来了解背景。沿着参考文献找测量青少年睡眠的研究。')
  },
  {
    label: t('Company blog', '公司博客'),
    title: t('ZapFuel is totally safe for active kids!', '爱运动的孩子喝 ZapFuel，安全得很！'),
    fields: [
      t('No author listed', '没有署名'),
      t('2024', '2024 年'),
      t('Sell the drink through a Buy Now button', '通过“立即购买”按钮推销饮料'),
      t('The page makes a promise and gives no studies or data', '网页作出保证，却没给研究或数据')
    ],
    use: t('Keep it as an example of advertising. Check what evidence the company gives for its claim, even if the page is recent.', '可作为广告案例。即使网页是最近发布的，也要看公司有没有为这个说法提供证据。')
  },
  {
    label: t('Social video', '短视频'),
    title: t('“I drink four energy drinks a day and I’m fine!”', '“我每天喝四罐能量饮料，照样没事！”'),
    fields: [
      t('Teen creator with 2.3 million followers', '有 230 万粉丝的青少年博主'),
      t('2025', '2025 年'),
      t('Entertain viewers; sponsored by a drink brand', '娱乐观众，节目由饮料品牌赞助'),
      t('One person describes their own experience', '一个人讲述自己的经历')
    ],
    use: t('A large audience shows reach. One person’s experience tells us little about sleep across a group of teens.', '粉丝多说明传播范围广。一个人的经历很难说明一群青少年的睡眠情况。')
  },
  {
    label: t('Newspaper article', '报纸文章'),
    title: t('Teen hospitalized after energy-drink challenge', '一名青少年参加能量饮料挑战后住院'),
    fields: [
      t('A local health reporter', '当地报纸的健康记者'),
      t('2019', '2019 年'),
      t('Report a local event', '报道当地发生的事件'),
      t('Quotes two emergency doctors about one case', '引用两名急诊医生对一个病例的说明')
    ],
    use: t('The named experts help explain one event. Use it as an example alongside research that answers the sleep question.', '有署名的专家解释了这起事件。可把它当个案，再用研究来回答睡眠问题。')
  },
  {
    label: t('Personal blog', '个人博客'),
    title: t('Energy drinks are POISON!!!', '能量饮料有毒！！！'),
    fields: [
      t('An anonymous parent', '一名匿名家长'),
      t('2009', '2009 年'),
      t('Warn readers using an opinion piece', '通过个人评论提醒读者'),
      t('No links, data, or sources', '没有链接、数据或其他出处')
    ],
    use: t('Find stronger evidence before using this claim. Check the source even when you agree with it.', '找到更充分的证据再引用这条说法。即使赞同，也要核实出处。')
  }
];

const headlines = [
  {
    title: t('{SHOCKING}: Chocolate Ends {ALL} Homework Stress{!!!}', '{震惊}！巧克力能消除{所有}作业压力{！！！}'),
    line: t('{dailybuzz-news.co} · {no author}', '{dailybuzz-news.co} · {没有署名}'),
    note: t('The headline promises too much. The missing byline and odd address give the editor two more things to check.', '标题夸大了效果。编辑还会去查缺失的署名和可疑的网址。')
  },
  {
    title: t('City council votes 5–2 to add bike lanes on Main Street', '市议会以 5 比 2 通过在主街增设自行车道的提案'),
    line: t('Springfield Gazette · Dana Lee, city reporter · March 3', '《斯普林菲尔德公报》 · 本地记者达娜·李 · 3 月 3 日'),
    note: t('The editor can check the reporter’s name, the date, and the vote count. Compare the numbers with the council minutes.', '编辑可以核查记者署名、日期和具体票数。编辑可以去对照市议会的会议记录。')
  },
  {
    title: t('Doctors {HATE} This {One Weird Trick} to Grow 3 Inches', '医生{最讨厌}的{长高妙招}，身高增加近 8 厘米'),
    line: t('{health-secrets4u.info} · {Sponsored}', '{health-secrets4u.info} · {赞助内容}'),
    note: t('The sponsor paid for the placement. The pitch sounds like advice and promises an impressive result.', '赞助方付费刊登了这条内容。它看起来像建议，还承诺惊人的效果。')
  },
  {
    title: t('Study: Teens who sleep eight hours or more report better moods', '研究：睡眠达到八小时的青少年自述心情更好'),
    line: t('Metro Daily News · Priya Shah · Links to the journal article', '《都市日报》 · 普丽娅·沙阿 · 附期刊论文链接'),
    note: t('Open the linked study. “Report better moods” describes what teens said. Check what the researchers measured.', '打开论文。“自述心情更好”是青少年自己的描述。再查研究者测量了什么。')
  },
  {
    title: t('{BREAKING}: School canceled {ALL YEAR}, government confirms', '{突发}：官方确认，学校{全年停课}'),
    line: t('{nationalnews.com.co} · posted by {“TruthPatriot88”}', '{nationalnews.com.co} · 发布者为{“TruthPatriot88”}'),
    note: t('The address imitates the name of a news outlet. Go to the school’s own site to verify the notice.', '网址看起来像在模仿新闻机构。到学校官网核实通知。')
  },
  {
    title: t('Webb telescope detects water vapor around a distant planet', '韦布望远镜在一颗遥远行星周围探测到水蒸气'),
    line: t('Space Science Weekly · Tom Alvarez · Includes NASA images and quotes', '《太空科学周刊》 · 汤姆·阿尔瓦雷斯 · 附美国航天局图片和引语'),
    note: t('NASA is named, so the editor can trace the images and quotes to the agency’s release.', '报道注明了图片和引语来自美国航天局，编辑可以去追溯它的原始公告。')
  },
  {
    title: t('Local cat elected mayor, promises nap time for everyone', '本地猫咪当选市长，承诺让大家每天午睡'),
    line: t('{TheSatireTimes.com} · {Humor} section', '{TheSatireTimes.com} · {幽默}栏目'),
    note: t('The Humor label tells us the writer meant it as a joke. Read the label before passing it along.', '“幽默”标签说明作者是在开玩笑。转发前先看栏目标签。')
  },
  {
    title: t('Massive snowstorm shuts down Atlanta highways', '大暴雪导致亚特兰大多条高速公路关闭'),
    line: t('{Shared today} · original story dated {Jan. 28, 2014}', '{今天分享} · 原文发表于 {2014 年 1 月 28 日}'),
    note: t('The date reveals the mismatch. The original report described an earlier storm. Check current local notices for today’s conditions.', '日期揭示了问题。原文说的是以前的暴雪。想知道今天的路况，要看当地最新通知。')
  }
];

const edits = [
  {
    x: .70, y: .77, wipe: 45,
    label: t('Tree shadow', '树影'),
    note: t('The tree’s shadow now points left toward the sun. The other shadows point away from it.', '这棵树的影子现在向左指向太阳。其他影子都背着太阳。')
  },
  {
    x: .62, y: .26, wipe: 24,
    label: t('Copied cloud', '复制的云'),
    note: t('The two middle clouds have the same edges. The second is an exact copy of the first.', '中间两朵云的轮廓一样。第二朵是第一朵的完整复制。')
  },
  {
    x: .32, y: .91, wipe: 14,
    label: t('Swan reflection', '天鹅的倒影'),
    note: t('The edited swan has no reflection. Its reflection appears when you move the divider past the pond.', '修改版里的天鹅没有倒影。把分界线移过池塘，就能看到原始倒影。')
  },
  {
    x: .54, y: .55, wipe: 35,
    label: t('Missing shadow', '消失的人影'),
    note: t('The edited image has no shadow for the person in yellow. Compare the grass under their feet.', '修改版里，穿黄衣服的人没有影子。对照他脚下的草地。')
  }
];

const browserPages = [
  {
    label: t('Original claim', '原始说法'),
    address: 'healthysweetsinstitute.org',
    title: t('Healthy Sweets Institute', '健康甜点研究所'),
    snippets: [
      [t('The claim', '网页说法'), t('“New science: sugar helps kids concentrate! Our experts recommend dessert before homework.”', '“最新科学发现：糖能帮孩子集中注意力！专家建议先吃甜点，再做作业。”')],
      [t('Editor’s note', '编辑笔记'), t('Set the claim aside while checking who made it. A science-sounding name is easy to invent.', '先把说法放一放，去查是谁说的。一个听起来科学的机构名称很容易编出来。')]
    ]
  },
  {
    label: t('About us', '关于我们'),
    address: 'healthysweetsinstitute.org/about',
    title: t('The institute describes itself', '研究所的自我介绍'),
    snippets: [
      [t('About us', '关于我们'), t('“We are an independent group of scientists. Families everywhere trust our research.”', '“我们是一群独立的科学家。各地的家庭都信任我们的研究。”')],
      [t('Editor’s note', '编辑笔记'), t('This page gives the institute’s own account. We still need outside evidence about who funds it.', '这是研究所自己的说法。我们还要从外部证据查清谁为它出资。')]
    ]
  },
  {
    label: t('Outside search', '外部搜索'),
    address: t('Search · Healthy Sweets Institute', '搜索 · 健康甜点研究所'),
    title: t('An independent search names the funder', '外部搜索找到了出资方'),
    snippets: [
      [t('Encyclopedia entry', '百科词条'), t('A candy trade group started the institute and pays for its work.', '一家糖果行业协会创立了这家研究所，并为它提供经费。')],
      [t('Health reporter', '健康记者'), t('The reporter found no journal publication for the institute’s claim.', '记者没有找到在期刊上发表、能支持这条说法的论文。')],
      [t('Fact-checker', '事实核查员'), t('The fact-check points to a research review. The review found no evidence for the claim.', '核查文章链接到一项研究综述。综述没有发现支持这条说法的证据。')]
    ]
  },
  {
    label: t('Trace the study', '追溯研究'),
    address: t('Search · sugar and concentration', '搜索 · 糖与注意力'),
    title: t('Follow each claim to its evidence', '沿着每条说法找证据'),
    snippets: [
      [t('The institute’s source', '研究所引用的来源'), t('The post leads back to the institute’s own press release. The release gives no link to research.', '这条消息只链接到研究所自己的新闻稿。新闻稿没有提供研究链接。')],
      [t('The fact-checker’s source', '核查员引用的来源'), t('The fact-checker names a research review. This lets a reader find the studies and inspect their methods.', '核查员写明了综述名称。读者可以找到相关研究，查看它们用了什么方法。')]
    ]
  }
];
