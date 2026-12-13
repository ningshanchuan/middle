window.ArgumentWriting = (() => {
  const o = (en, zh) => ({en, zh});
  const ETYPES = { strong:o('Strong evidence', '有力论据'), weak:o('Weak evidence', '薄弱论据'), fallacy:o('Fallacy', '逻辑谬误'), opinion:o('Opinion', '个人观点') };
  const EITEMS = [
    { a:'strong', en:'CDC guidance calls for at least 60 minutes of daily physical activity for ages 6–17.', zh:'美国疾控中心建议 6—17 岁儿童和青少年每天至少活动 60 分钟。', why:o('A named expert source gives a specific number for a clear age group.', '这项建议写明了出处、时长和适用年龄。') },
    { a:'weak', en:'A website I found said most kids want longer lunch breaks.', zh:'我看到一个网站说，大多数学生希望午休更长。', why:o('The sentence leaves out the website and who ran the survey.', '这句话没有写明网站，也没有说明谁做了调查。') },
    { a:'fallacy', en:'Millions of people buy this sneaker, so it must be the best one.', zh:'几百万人都买这款运动鞋，所以它一定是最好的。', why:o('Bandwagon: popular doesn’t mean best.', '从众谬误：受欢迎不等于最好。') },
    { a:'fallacy', en:'We shouldn’t listen to Jordan’s field-trip idea; he can’t even tie his shoes right.', zh:'我们不该听乔丹的郊游建议，他连鞋带都系不好。', why:o('Ad hominem: attacks Jordan, not his idea.', '人身攻击：攻击乔丹本人，而不是他的建议。') },
    { a:'fallacy', en:'Either we cancel all homework or students will never have free time.', zh:'要么取消所有作业，要么学生永远没有空闲时间。', why:o('Either-or: there are many options in between (less homework, no weekend homework…).', '非此即彼：中间还有很多选择（少留作业、周末不留作业……）。') },
    { a:'opinion', en:'Pizza is the most delicious lunch ever invented.', zh:'比萨是人类发明的最好吃的午餐。', why:o('A personal taste. Nothing to check.', '个人口味，没有办法核实。') },
    { a:'strong', en:'Twenty minutes of recess a day adds up to about 60 hours over a 180-day school year.', zh:'每天 20 分钟课间休息，180 天的学年累计约 60 小时。', why:o('Specific and anyone can check the math: 20 × 180 = 3,600 minutes = 60 hours.', '具体，而且谁都能验算：20 × 180 = 3600 分钟 = 60 小时。') },
    { a:'weak', en:'Imagine a 1985 survey found few students owned computers. Schools today must have no need for laptops.', zh:'假设 1985 年的调查发现，很少有学生拥有电脑。所以今天学校也用不着笔记本电脑。', why:o('The age of that survey makes it a poor guide to what students need today.', '调查年代太早，难以说明今天的学生需要什么。') },
    { a:'strong', en:'In 2014, U.S. pediatricians recommended that middle and high schools start at 8:30 a.m. or later.', zh:'2014 年，美国儿科学会建议初中和高中不早于 8:30 上课。', why:o('The sentence names the American Academy of Pediatrics and gives the start time it recommends.', '论据写明了美国儿科学会的建议和具体的上课时间。') },
    { a:'opinion', en:'Science fairs are boring.', zh:'科学展览很无聊。', why:o('A feeling, not a fact anyone can test.', '这是感受，不是能检验的事实。') },
    { a:'fallacy', en:'If we let students choose one book, next they will choose all their classes, and soon nobody will teach anything.', zh:'如果让学生自己选一本书，接下来他们就会选所有的课，很快就没人教书了。', why:o('Slippery slope: each step is assumed, not proven.', '滑坡谬误：每一步都是猜测，没有证据。') },
    { a:'weak', en:'One student in my class said the new schedule made her more tired.', zh:'我们班一个同学说新课表让她更累了。', why:o('One person’s story: maybe true, but too small to prove much.', '只是一个人的经历：也许是真的，但太少，证明不了什么。') }
  ];

  const YT = (yt, en, zh, credit) => ({ type:'youtube', yt, en, zh, kind:o('Video', '视频'), credit, license:'YouTube' });
  const PH = o('Historical photo', '历史照片'), DOC = o('Historical document', '历史文献');
  const photos = [
    { src:'https://upload.wikimedia.org/wikipedia/commons/4/4a/Commonsense.jpg?utm_source=commons.wikimedia.org\&utm_campaign=imageinfo\&utm_content=thumbnail_unscaled', page:'https://commons.wikimedia.org/wiki/File:Commonsense.jpg', credit:'Scanned by uploader, originally by Thomas Paine.', license:'Public domain', kind:DOC,
      en:'Thomas Paine put his case for American independence into a pamphlet, Common Sense (1776).', zh:'托马斯·潘恩在小册子《常识》（1776 年）中论证了北美殖民地为何应该独立。' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Lincoln_Douglas.jpg/960px-Lincoln_Douglas.jpg?utm_source=commons.wikimedia.org\&utm_campaign=imageinfo\&utm_content=thumbnail', page:'https://commons.wikimedia.org/wiki/File:Lincoln_Douglas.jpg', credit:'William Marsh; Julian Vannerson', license:'Public domain', kind:PH,
      en:'Abraham Lincoln and Stephen Douglas debated seven times in Illinois in 1858. Each answered the other in public.', zh:'1858 年，亚伯拉罕·林肯和斯蒂芬·道格拉斯在伊利诺伊州进行了七场公开辩论。' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Gettysburg_Address_Bliss_copy.jpg/960px-Gettysburg_Address_Bliss_copy.jpg', page:'https://commons.wikimedia.org/wiki/File:Gettysburg_Address_Bliss_copy.jpg', credit:'Abraham Lincoln (Bliss copy)', license:'Public domain', kind:DOC,
      en:'Lincoln’s handwritten Gettysburg Address (Bliss copy, 1864). Its final lines ask listeners to carry on a shared task.', zh:'林肯亲笔写下的《葛底斯堡演说》（布利斯抄本，1864 年）。结尾呼吁听众继续共同的事业。' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Suffragists_picket_the_White_House._Photo_shows_suffragists%2C_carrying_banner%2C_on_picket_duty_._._._-_NARA_-_533771.tif/lossy-page1-960px-Suffragists_picket_the_White_House._Photo_shows_suffragists%2C_carrying_banner%2C_on_picket_duty_._._._-_NARA_-_533771.tif.jpg', page:'https://commons.wikimedia.org/wiki/File:Suffragists_picket_the_White_House._Photo_shows_suffragists,_carrying_banner,_on_picket_duty_._._._-_NARA_-_533771.tif', credit:'Harris & Ewing (U.S. National Archives)', license:'Public domain', kind:PH,
      en:'Suffragists outside the White House in 1917 used banners to state their case in public.', zh:'1917 年，妇女选举权倡导者在白宫外用横幅向公众表达主张。' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Kennedy_Nixon_Debate_%281960%29.jpg/960px-Kennedy_Nixon_Debate_%281960%29.jpg', page:'https://commons.wikimedia.org/wiki/File:Kennedy_Nixon_Debate_(1960).jpg', credit:'United Press International', license:'Public domain', kind:PH,
      en:'John F. Kennedy and Richard Nixon in a televised debate in 1960. Each had time to answer the other.', zh:'1960 年，约翰·肯尼迪和理查德·尼克松举行电视辩论，双方都有时间回应对方。' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/We_Can_Do_It%21.jpg/960px-We_Can_Do_It%21.jpg', page:'https://commons.wikimedia.org/wiki/File:We_Can_Do_It!.jpg', credit:'J. Howard Miller (Westinghouse)', license:'Public domain', kind:o('Poster · 1943', '海报 · 1943'),
      en:'“We Can Do It!” was a wartime poster for factory workers. Its image and slogan appeal to emotion.', zh:'《我们能做到！》（1943 年）是给战时工厂工人看的海报。画面和口号用情感感染读者。' },
    YT('j0_u-lourd0', 'Watch how a writer gets the reader’s attention and introduces the main point.', '看视频，留意作者怎样吸引读者，再提出自己的观点（英文）。', 'TED-Ed (YouTube)'),
    YT('3klMM9BkW5o', 'See how speakers use trust, emotion and reasoning to persuade.', '看看演讲者怎样用可信度、情感和推理来说服听众（英文）。', 'TED-Ed (YouTube)')
  ];

  const questions = [
    { q:o('Which sentence is an arguable claim?', '哪一句是可以争论的论点（claim）？'), options:[o('Our school should replace soda machines with water fountains.', 'Our school should replace soda machines with water fountains.（学校应该用饮水机替换汽水售卖机。）'), o('Water boils at 212°F at sea level.', 'Water boils at 212°F at sea level.（海平面上水在 212°F 沸腾。）'), o('Soda comes in cans and bottles.', 'Soda comes in cans and bottles.（汽水有罐装和瓶装。）'), o('Our school has two soda machines.', 'Our school has two soda machines.（我们学校有两台汽水机。）')], answer:0, explain:o('Only the first takes a side that someone could disagree with. The others are facts.', '只有第一句表明了别人可能反对的立场，其他都是事实。') },
    { q:o('What is the job of evidence?', '论据（evidence）的作用是什么？'), options:[o('To support the claim with facts, data, examples or expert opinion', '用事实、数据、例子或专家意见支持论点'), o('To state the topic', '说明话题'), o('To attack the other side', '攻击对方'), o('To end the essay', '结束文章')], answer:0 },
    { q:o('Reasoning in an argument…', '论证中的推理（reasoning）……'), options:[o('explains how the evidence supports the claim', '解释论据怎样支持论点'), o('repeats the claim in the same words', '用同样的话重复论点'), o('lists more evidence', '列出更多论据'), o('names the author', '写出作者的名字')], answer:0 },
    { q:o('A counterclaim is…', '反方观点（counterclaim）是……'), options:[o('an opposing view that a reasonable person might hold', '讲道理的人可能持有的相反观点'), o('a second claim on your side', '你这一方的第二个论点'), o('a summary of your evidence', '你的论据总结'), o('a fact with no side', '没有立场的事实')], answer:0 },
    { q:o('Which is the best rebuttal to “Later start times would make sports end late”?', '针对“推迟上课会让体育训练结束得很晚”，哪一句是最好的反驳？'), options:[o('However, schools can shift practice times, and extra sleep is worth the change.', '不过，学校可以调整训练时间；多睡一会儿值得做这样的尝试。'), o('That might be a problem.', '那可能是个问题。'), o('People who say that hate students.', '这么说的人讨厌学生。'), o('Sports are fun.', '体育运动很好玩。')], answer:0, explain:o('The first option suggests changing practice times and explains why the change is worth trying.', '第一项提出调整训练时间，还解释了为什么值得调整。') },
    { q:o('“Everyone has this game, so you should buy it too.” This is…', '“大家都有这款游戏，所以你也该买。”这是……'), options:[o('a bandwagon fallacy', '从众谬误'), o('strong evidence', '有力论据'), o('a rebuttal', '反驳'), o('a counterclaim', '反方观点')], answer:0 },
    { q:o('“Don’t trust her science project; she’s bad at basketball.” This is…', '“别信她的科学项目，她篮球打得很烂。”这是……'), options:[o('ad hominem (attacking the person)', '人身攻击'), o('either-or', '非此即彼'), o('reasoning', '推理'), o('a statistic', '统计数据')], answer:0 },
    { q:o('Which evidence is strongest for “Students need daily recess”?', '对“学生每天需要课间休息”来说，哪条论据最有力？'), options:[o('CDC and SHAPE America recommend a daily activity period for middle school students.', '美国疾控中心和 SHAPE America 建议初中每天安排一段身体活动时间。'), o('My friend loves recess.', '我朋友很喜欢课间休息。'), o('Recess has been around forever.', '课间休息自古就有。'), o('Pizza is great.', '比萨很好吃。')], answer:0 },
    { q:o('Why should an argument include a counterclaim?', '为什么议论文要写反方观点？'), options:[o('It shows you have considered the other side, which makes your case more convincing', '说明你考虑过对方的看法，让你的论证更有说服力'), o('To make the essay longer', '让文章更长'), o('To switch to the other side', '换到对方立场'), o('Teachers like confusion', '老师喜欢让人看不懂')], answer:0 },
    { q:o('Figure 1: about what share of U.S. public middle and high schools started before 8:30 a.m. in 2011–12?', '图 1：2011—2012 学年，美国约有多大比例的公立初中和高中在 8:30 前开始上课？'), options:[o('About 82%', '约 82%'), o('About 18%', '约 18%'), o('About 50%', '约 50%'), o('About 5%', '约 5%')], answer:0 },
    { q:o('Figure 1: which 2015 survey showed a higher share of students reporting short sleep?', '图 1：2015 年，哪项调查中自报睡眠不足的学生比例更高？'), options:[o('The national high school survey (about 73%)', '全国高中生调查（约 73%）'), o('The nine-state middle school survey (about 58%)', '9 个州的初中生调查（约 58%）'), o('They were equal', '两组一样'), o('The figure doesn’t say', '图中没有说明')], answer:0 },
    { q:o('Which transition best introduces a counterclaim?', '哪个过渡语最适合引出反方观点？'), options:[o('“Some people argue that…”', '“Some people argue that…”（有人认为……）'), o('“For example…”', '“For example…”（例如……）'), o('“In conclusion…”', '“In conclusion…”（总之……）'), o('“First of all…”', '“First of all…”（首先……）')], answer:0 }
  ];
  const sort = {
    bins:[ { id:'c', en:'Claim', zh:'论点' }, { id:'e', en:'Evidence', zh:'论据' }, { id:'k', en:'Counterclaim', zh:'反方观点' }, { id:'r', en:'Rebuttal', zh:'反驳' } ],
    items:[
      { en:'Our town should build a skate park.', zh:'我们镇应该建一个滑板公园。', bin:'c' },
      { en:'Students should choose their own reading books.', zh:'学生应该自己选择阅读的书。', bin:'c' },
      { en:'Every middle school needs a daily recess.', zh:'每所初中都需要每天的课间休息。', bin:'c' },
      { en:'CDC and SHAPE America recommend a daily activity period for middle school students.', zh:'美国疾控中心和 SHAPE America 建议初中每天安排一段身体活动时间。', bin:'e' },
      { en:'A 2018 Seattle study measured 34 more minutes of median sleep after a later start.', zh:'2018 年的西雅图研究发现，推迟上课后睡眠时长中位数增加了 34 分钟。', bin:'e' },
      { en:'In a sample survey, 140 of 200 students said they read more when they choose books.', zh:'在一份调查示例中，200 人里有 140 人说自己选书时读得更多。', bin:'e' },
      { en:'Some people say a skate park would be too noisy.', zh:'有人说滑板公园太吵了。', bin:'k' },
      { en:'Critics argue that students might pick books that are too easy.', zh:'批评者认为学生可能会挑太简单的书。', bin:'k' },
      { en:'Others believe recess takes time away from learning.', zh:'也有人认为课间休息会占用学习时间。', bin:'k' },
      { en:'However, the park would be built by the highway, far from homes.', zh:'然而，公园会建在公路旁，离住宅区很远。', bin:'r' },
      { en:'Yet teachers can guide choices with a reading list at every level.', zh:'但是老师可以用分级书单来引导学生选择。', bin:'r' },
      { en:'However, the school can place a short break after lunch and protect class time.', zh:'不过，学校可以把短暂的休息安排在午饭后，保留课堂时间。', bin:'r' }
    ]
  };
  return {evidence:EITEMS, evidenceTypes:ETYPES, photos, questions, sort};
})();
