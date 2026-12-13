(() => {
  'use strict';
  const o = (en, zh) => ({ en, zh });
  const structures = [
    {
      name:o('Description', '描述'), goal:o('Picture the bridge', '想象大桥的样子'),
      rule:o('Description gathers features and examples around one subject.', '描述围绕同一事物，列出它的特征和实例。'),
      use:o('A field guide groups features to help readers identify an animal.', '野外图鉴集中介绍动物的特征，方便读者辨认。'),
      labels:[o('Subject', '说明对象'), o('Detail 1', '特征 1'), o('Detail 2', '特征 2'), o('Detail 3', '特征 3')],
      view:o('Stone towers and steel cables', '石砌桥塔和钢缆'),
      clip:o('Four main cables hold up a span of 1,595 feet. Each contains 5,434 steel wires.', '四根主缆托起长 1595 英尺的主跨。每根主缆含 5434 根钢丝。'),
      bridge:[
        o('The Brooklyn Bridge spans New York’s East River.', '布鲁克林大桥横跨纽约东河。'),
        o('Its two stone towers rise about 276 feet above high water.', '两座石砌桥塔高出高潮水位约 276 英尺。'),
        o('Each tower has pointed Gothic arches.', '每座桥塔都有哥特式尖拱。'),
        o('[[In addition]], walkers can use a raised path above the traffic.', '[[此外]]，行人可以走车道上方的高架步道。')
      ],
      map:[o('Brooklyn Bridge', '布鲁克林大桥'), o('276-foot towers', '高 276 英尺的桥塔'), o('Pointed arches', '尖拱'), o('Raised walkway', '高架步道')],
      why:o('“In addition” adds another feature. The height and arches also describe the very same bridge.', '“此外”引出另一个特征。桥塔的高度和尖拱也都在描述同一座桥。')
    },
    {
      name:o('Sequence', '顺序'), goal:o('Follow the build', '顺着时间看建桥过程'),
      rule:o('Sequence arranges events by time or steps in the order you do them.', '顺序结构按时间先后写事件，或按操作先后写步骤。'),
      use:o('Timelines and recipes help readers follow events or instructions in order.', '时间线帮助读者理清事件。食谱帮助读者依次完成操作。'),
      labels:[o('First', '先'), o('Next', '接着'), o('Then', '然后'), o('Last', '最后')],
      view:o('From plans to opening day', '从设计到通车'),
      clip:o('Work began in 1870. On May 24, 1883, the bridge opened to the public.', '工程于 1870 年开工。1883 年 5 月 24 日，大桥正式通车。'),
      bridge:[
        o('[[In 1867]], John Roebling took charge of the design. He died after a site accident in 1869.', '[[1867 年]]，约翰·罗布林负责设计。他在 1869 年因工地事故去世。'),
        o('[[In 1870]], Washington Roebling took over as construction began.', '[[1870 年]]，工程开工，华盛顿·罗布林接手。'),
        o('[[Then]], in 1872, Washington fell seriously ill. Emily carried his instructions to the site.', '[[接着]]，华盛顿于 1872 年病倒。艾米莉把他的指示传到工地。'),
        o('[[Finally]], on May 24, 1883, the bridge opened.', '[[最后]]，1883 年 5 月 24 日，大桥通车。')
      ],
      map:[o('1867 · Design', '1867 年 · 设计'), o('1870 · Work begins', '1870 年 · 开工'), o('1872 · Washington falls ill', '1872 年 · 华盛顿病倒'), o('1883 · Opening', '1883 年 · 通车')],
      why:o('The dates tell you when events happened. “Then” introduces a later event, and “finally” marks the last one.', '日期标明时间。“接着”引出后续事件，“最后”标明最后一件事。')
    },
    {
      name:o('Compare & contrast', '比较与对照'), goal:o('Compare ways across', '比较过河方式'),
      rule:o('Compare and contrast shows similarities and differences using the same criteria for both subjects.', '比较与对照用相同的标准找出两个事物的共同点和不同点。'),
      use:o('A buyer’s guide compares products by the same features, such as price and size.', '选购指南按价格、尺寸等相同的标准比较商品。'),
      labels:[o('Only A', '仅甲有'), o('Both', '共同点'), o('Only B', '仅乙有')],
      view:o('Ferry and footpath', '渡轮与步道'),
      clip:o('A ferry followed a schedule. On the bridge, by contrast, people could walk across at any time.', '渡轮按时刻表开行。相比之下，步行过桥不必等船。'),
      bridge:[
        o('Ferries carried passengers between Manhattan and Brooklyn before the bridge opened.', '大桥通车前，乘客搭渡轮往来于曼哈顿和布鲁克林。'),
        o('[[Both]] routes charged a fare when the bridge first opened.', '大桥刚通车时，[[两种]]过河方式都收费。'),
        o('Ferry passengers waited for a boat. Ice or fog could delay ferries.', '乘客要等船。冰或雾可能使船班延误。'),
        o('[[By contrast]], pedestrians on the bridge could set out on their own schedule.', '[[相比之下]]，过桥的行人可以自行决定何时出发。')
      ],
      map:[o('Ferry · Wait for a boat', '渡轮 · 等船'), o('Both charged a fare', '起初都收费'), o('Bridge · Walk straight across', '大桥 · 直接走过去')],
      why:o('“Both” points to a shared cost. “By contrast” moves to a difference in waiting time.', '“都”指出共同的费用。“相比之下”转向等候时间的差异。')
    },
    {
      name:o('Cause & effect', '因果'), goal:o('Trace what happened', '追踪事情的因果'),
      rule:o('A cause makes something happen. An effect is the change it brings about.', '原因促使事情发生。结果是由此产生的变化。'),
      use:o('Investigators trace causes when they explain a power outage or other unexpected event.', '调查人员会追溯停电等意外事件的原因。'),
      labels:[o('Cause', '原因'), o('Effect', '结果'), o('Further effect', '后续结果')],
      view:o('Beneath the river', '河面以下'),
      clip:o('Workers dug inside pressurized boxes under the river. Returning to normal pressure too quickly made some seriously ill.', '工人在河底的加压木箱中挖掘。回到正常气压过快，使一些工人病重。'),
      bridge:[
        o('Workers dug inside caissons. These huge wooden boxes used compressed air to keep river water out.', '工人在沉箱里挖掘。沉箱是靠压缩空气挡住河水的大木箱。'),
        o('Some workers returned to normal air pressure too quickly.', '有些工人回到正常气压的速度过快。'),
        o('[[As a result]], they got decompression sickness, an illness caused by a rapid drop in pressure.', '[[结果]]，他们患上减压病。这是气压下降太快引起的疾病。'),
        o('Some workers died. The illness kept chief engineer Washington Roebling away from the site.', '有些工人因此丧生。总工程师华盛顿·罗布林也因病无法到场。')
      ],
      map:[o('Air pressure drops quickly', '气压下降过快'), o('Decompression sickness', '减压病'), o('Chief engineer cannot visit', '总工程师无法到场')],
      why:o('“As a result” links the pressure drop to the illness. The illness kept the chief engineer away from the site.', '“结果”把气压下降和患病联系起来。总工程师因病无法到工地。')
    },
    {
      name:o('Problem & solution', '问题与解决'), goal:o('See how the work continued', '看工程如何继续'),
      rule:o('A problem is an obstacle. A solution is an action meant to address it.', '问题是要克服的难题。解决办法是为应对难题采取的行动。'),
      use:o('A community proposal names a problem, suggests a response, and explains how it could help.', '社区提案会指出问题、提出办法，再说明办法可能有什么用。'),
      labels:[o('Problem', '问题'), o('Solution', '解决办法'), o('Result', '结果')],
      view:o('Emily Warren Roebling', '艾米莉·沃伦·罗布林'),
      clip:o('Illness kept the chief engineer off-site. Emily learned the plans and carried his instructions to the team.', '总工程师因病无法到场。艾米莉熟悉图纸，并把他的指示传给工地团队。'),
      bridge:[
        o('Illness kept chief engineer Washington Roebling away from the construction site.', '总工程师华盛顿·罗布林因病无法到工地。'),
        o('The crew still needed him to make decisions, which was a [[problem]].', '工地上仍有些事需要他决定，这成了一个[[难题]]。'),
        o('[[To keep the work going]], Emily studied engineering, relayed his instructions, and answered officials’ questions.', '[[为让工程继续]]，艾米莉学习工程知识，转达他的指示，并回答官员的问题。'),
        o('The crew kept building. Emily was honored with an early crossing before the public opening.', '工人们继续施工。正式通车前，艾米莉获邀率先过桥。')
      ],
      map:[o('Chief engineer is off-site', '总工程师无法到场'), o('Emily relays instructions', '艾米莉转达指示'), o('The work continues', '工程继续')],
      why:o('“To keep the work going” introduces a deliberate response. The last sentence shows the outcome.', '“为让工程继续”引出为解决问题采取的行动。最后一句交代了结果。')
    }
  ];

  const readings = [
    {
      kind:1, title:o('First flight', '第一次飞行'), photo:'wright',
      sentences:[
        o('[[First]], the Wright brothers tested gliders near Kitty Hawk, North Carolina, from 1900 to 1902.', '[[首先]]，莱特兄弟于 1900 至 1902 年在北卡罗来纳州基蒂霍克附近试飞滑翔机。'),
        o('[[Next]], they designed a light engine and their own propellers.', '[[接着]]，他们设计了轻型发动机和螺旋桨。'),
        o('[[On December 17, 1903]], Orville flew 120 feet in 12 seconds.', '[[1903 年 12 月 17 日]]，奥维尔用 12 秒飞了 120 英尺。'),
        o('[[Later that day]], Wilbur flew 852 feet in 59 seconds.', '[[当天晚些时候]]，威尔伯用 59 秒飞了 852 英尺。'),
        o('[[By 1905]], their Flyer III could stay up for more than half an hour.', '[[到 1905 年]]，“飞行者三号”已能在空中停留半个多小时。')
      ],
      map:[o('1900–02 · Glider tests', '1900—1902 年 · 试飞滑翔机'), o('Engine and propellers', '发动机和螺旋桨'), o('1903 · First powered flights', '1903 年 · 首次动力飞行'), o('1905 · Over 30 minutes', '1905 年 · 超过 30 分钟')],
      why:o('“First” starts the timeline. The dates and “later that day” put each flight in order.', '“首先”开启时间线。日期和“当天晚些时候”交代各次飞行的先后。')
    },
    {
      kind:2, title:o('Alligators and crocodiles', '短吻鳄和鳄鱼'), photo:'alligator',
      sentences:[
        o('American alligators and American crocodiles are [[both]] large reptiles with armored skin and powerful jaws.', '美洲短吻鳄和美洲鳄[[都是]]大型爬行动物。它们的皮像铠甲，颌部很有力。'),
        o('An alligator has a broad, U-shaped snout, [[whereas]] an American crocodile has a narrower one.', '短吻鳄的吻部宽，呈 U 形，[[而]]美洲鳄的吻部较窄。'),
        o('[[Unlike]] alligators, crocodiles often show a large lower tooth even with their jaws shut.', '与短吻鳄[[不同]]，鳄鱼闭上嘴时常会露出一颗较大的下颌牙。'),
        o('Alligators usually live in fresh water. Crocodiles, [[on the other hand]], can live in salty water.', '短吻鳄通常生活在淡水中。[[相比之下]]，鳄鱼也能在咸水中生活。'),
        o('South Florida is the only place where [[both]] of these American species live side by side.', '佛罗里达州南部是[[这两种]]美洲鳄类唯一共同生活的地方。')
      ],
      map:[o('Alligator · Broad snout, fresh water', '短吻鳄 · 宽吻部、淡水'), o('Armored skin and strong jaws', '铠甲般的皮和有力的颌'), o('Crocodile · Narrower snout, salt water too', '美洲鳄 · 吻部较窄，也能在咸水中生活')],
      why:o('“Both” groups shared traits. “Whereas” compares the same feature, snout shape, in the two animals.', '“都”指出共同特征。“而”把两种动物的吻部形状放在一起比较。')
    },
    {
      kind:3, title:o('The Dust Bowl', '美国大平原的沙尘暴'), photo:'dust',
      sentences:[
        o('On the Great Plains, farmers plowed up grasses that held soil in place.', '在美国大平原，农民翻耕了原本能固定土壤的草地。'),
        o('[[When]] drought came in the 1930s, the exposed soil dried out.', '20 世纪 30 年代发生干旱[[时]]，裸露的土壤变干了。'),
        o('[[Because]] roots no longer held the soil, strong winds could carry it away.', '[[由于]]失去了草根的固定，大风能卷走土壤。'),
        o('[[As a result]], giant dust storms swept across the plains. One darkened the sky on April 14, 1935.', '[[结果]]，巨大的沙尘暴席卷平原。1935 年 4 月 14 日，沙尘遮蔽了天空。'),
        o('Many families lost their farms and moved away during these years.', '这些年，许多家庭失去了农场，只得迁走。')
      ],
      map:[o('Plowed grassland and drought', '草地翻耕和干旱'), o('Wind lifts dry soil', '风卷起干土'), o('Dust storms and families leaving', '沙尘暴与居民迁离')],
      why:o('The date tells when. “Because” explains why winds could lift the soil. “As a result” traces what followed.', '日期交代时间。“由于”解释风为什么能卷走土壤。“结果”引出后果。')
    },
    {
      kind:4, title:o('The Panama Canal', '巴拿马运河'), photo:'canal',
      sentences:[
        o('When U.S. construction began in 1904, workers faced a deadly [[problem]]: yellow fever and malaria.', '1904 年美国开始施工时，工人面临致命[[威胁]]：黄热病和疟疾。'),
        o('[[To tackle the problem]], Dr. William Gorgas targeted the mosquitoes that spread these diseases.', '[[为解决这个问题]]，威廉·戈加斯医生把重点放在控制传病的蚊子上。'),
        o('Crews drained standing water, fitted screens, and treated pools where mosquitoes could breed.', '工作人员排走积水，安装纱窗，处理蚊虫滋生的水坑。'),
        o('[[The measures helped]]. Yellow fever disappeared from the Canal Zone, and malaria declined.', '[[这些措施见效了]]。黄热病从运河区消失，疟疾病例也减少了。'),
        o('The canal opened in 1914.', '运河于 1914 年通航。')
      ],
      map:[o('Dangerous mosquito-borne diseases', '蚊虫传播的疾病威胁工人'), o('Gorgas’s team controls mosquitoes', '戈加斯团队控制蚊虫'), o('Yellow fever disappears and malaria declines', '黄热病消失，疟疾减少')],
      why:o('The workers face an obstacle. “To tackle the problem” introduces actions taken to address it.', '工人面临难题。“为解决这个问题”引出应对措施。')
    },
    {
      kind:0, title:o('Okefenokee Swamp', '奥克弗诺基沼泽'), photo:'swamp',
      sentences:[
        o('The Okefenokee Swamp in southeast Georgia covers about 438,000 acres.', '佐治亚州东南部的奥克弗诺基沼泽约有 43.8 万英亩。'),
        o('The water is tea-colored, stained by substances from decaying plants.', '植物腐烂时释放的物质，把水染成了茶色。'),
        o('Cypress trees hung with Spanish moss rise from the water.', '挂满松萝的柏树从水中长出。'),
        o('[[In addition]], many animals live there, [[such as]] alligators, sandhill cranes, and black bears.', '[[此外]]，这里还生活着许多动物，[[比如]]短吻鳄、沙丘鹤和黑熊。'),
        o('[[For example]], paddlers may spot an alligator sunning on the bank.', '[[例如]]，划船的人可能看到短吻鳄在岸边晒太阳。')
      ],
      map:[o('Okefenokee Swamp', '奥克弗诺基沼泽'), o('About 438,000 acres', '约 43.8 万英亩'), o('Tea-colored water', '茶色的水'), o('Cypress and wildlife', '柏树和野生动物')],
      why:o('“In addition” adds a feature. “Such as” and “for example” give specific examples of wildlife.', '“此外”补充特征。“比如”和“例如”给出了野生动物的实例。')
    }
  ];

  const rebuilds = [
    {
      kind:1, title:o('The Wright Flyer', '莱特兄弟的飞行者号'),
      sentences:[
        o('[[First]], the brothers studied birds and read about flight.', '[[首先]]，兄弟俩观察鸟类，阅读飞行资料。'),
        o('[[Next]], they tested kites and gliders.', '[[接着]]，他们试飞了风筝和滑翔机。'),
        o('[[After that]], they built a wind tunnel to test wing shapes.', '[[之后]]，他们用自制的风洞测试机翼形状。'),
        o('[[Finally]], in December 1903, their powered Flyer left the ground.', '[[最后]]，1903 年 12 月，他们的动力飞机飞离了地面。')
      ],
      why:o('“After that” connects later testing to the earlier glider work. “Finally” leads to the powered flight.', '“之后”把风洞试验接在滑翔机试飞后。“最后”引出动力飞行。')
    },
    {
      kind:3, title:o('The Dust Bowl', '美国大平原的沙尘暴'),
      sentences:[
        o('Farmers plowed up the prairie grasses that held the soil.', '农民翻耕了原本能固定土壤的草地。'),
        o('[[Then]] years of drought dried the bare soil.', '[[接着]]，连年干旱使裸露的土壤变干。'),
        o('[[Because]] roots no longer held the soil, the wind lifted it into dust clouds.', '[[由于]]失去了草根的固定，大风把土壤卷成尘云。'),
        o('[[As a result]], dust storms forced many families to leave their farms.', '[[结果]]，沙尘暴迫使许多家庭离开农场。')
      ],
      why:o('“Then” shows timing. “Because” links loose soil to dust clouds. “As a result” leads to the families’ departure.', '“接着”交代先后。“由于”连接松土和尘云。“结果”引出居民迁离。')
    }
  ];

  window.TextStructure = { o, structures, readings, rebuilds };
})();
