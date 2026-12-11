(() => {
  'use strict';
  const { o } = window.TextStructure;
  const photo = (file, title, caption, credit, license, page) => ({
    src:'text-structure/' + file + '.jpg', title, ...caption, credit, license, page
  });
  const photos = {
    wright:photo('wright', o('The first powered flight', '第一次动力飞行'),
      o('Orville lifted off at 10:35 a.m. on December 17, 1903. He flew 120 feet in 12 seconds.',
        '1903 年 12 月 17 日上午 10:35，奥维尔驾机起飞。他用 12 秒飞了 120 英尺。'),
      'John T. Daniels', 'Public domain', 'https://commons.wikimedia.org/wiki/File:Wrightflyer.jpg'),
    dust:photo('dust', o('Black Sunday', '黑色星期天'),
      o('A wall of dust approaches Spearman, Texas, on April 14, 1935.', '1935 年 4 月 14 日，沙尘如墙，逼近得克萨斯州斯皮尔曼。'),
      'Unknown photographer', 'Public domain', 'https://commons.wikimedia.org/wiki/File:Dust_storm_in_Spearman,Texas,_1935-04-14.jpg'),
    alligator:photo('alligator', o('American alligator', '美洲短吻鳄'),
      o('A young American alligator suns itself in Georgia. Notice its wide, rounded snout.',
        '一只年幼的美洲短吻鳄在佐治亚州晒太阳。留意它宽而圆的吻部。'),
      'Jolieokefenokee', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Young_American_alligator_basking_in_the_afternoon.jpg'),
    crocodile:photo('crocodile', o('Saltwater crocodile', '湾鳄'),
      o('A saltwater crocodile in India’s Sundarbans National Park. Notice its narrower snout.',
        '印度孙德尔本斯国家公园里的一只湾鳄。留意它较窄的吻部。'),
      'Tisha Mukherjee', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Saltwater_crocodile_in_Sundarbans_National_Park_September_2024_by_Tisha_Mukherjee_01.jpg'),
    canal:photo('canal', o('Panama Canal excavation', '巴拿马运河开挖现场'),
      o('Workers dig the Culebra Cut in 1904, the year U.S. canal construction began.',
        '1904 年，工人开挖库莱布拉段。这一年美国开始修建巴拿马运河。'),
      'Unknown photographer', 'Public domain', 'https://commons.wikimedia.org/wiki/File:Labourers_at_work_on_the_panama_canal_at_Culebra_Cut_1904.jpg'),
    bridge:photo('bridge', o('The Brooklyn Bridge', '布鲁克林大桥'),
      o('Opened in 1883, the bridge still carries cars, cyclists, and pedestrians over the East River.',
        '大桥于 1883 年通车。今天，汽车、骑车人和行人仍从这里跨过东河。'),
      'Suiseiseki', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Brooklyn_Bridge_Manhattan.jpg'),
    swamp:photo('swamp', o('Cypress trees in the Okefenokee', '奥克弗诺基沼泽的柏树'),
      o('Cypress trees line a canoe trail through the dark waters of the Okefenokee Swamp.',
        '独木舟水道穿过奥克弗诺基沼泽。深色水面两旁长着柏树。'),
      'Ryan Hagerty / USFWS', 'Public domain', 'https://www.fws.gov/media/bald-cypress-swamp')
  };
  const videos = [
    { type:'youtube', yt:'J_LZpKSqhPQ', title:o('Introducing The Dust Bowl', '《沙尘暴岁月》开篇'),
      ...o('Listen for how archival footage shows the effects of the dust storms.', '留意历史影像怎样展现沙尘暴的后果。'),
      credit:'Ken Burns (YouTube)', license:'YouTube' },
    { type:'youtube', yt:'8HJEZK5mM0Q', title:o('Learning from Pictures · The Wright Brothers’ First Flight', '从照片中学习：莱特兄弟的第一次飞行'),
      ...o('See how a photograph helps explain what happened during the first flight.', '看看一张照片能怎样帮助我们了解首次飞行的经过。'),
      credit:'Smithsonian National Air and Space Museum (YouTube)', license:'YouTube' }
  ];
  const sources = [
    ['https://www.loc.gov/pictures/item/ny1234/', o('Library of Congress · Brooklyn Bridge', '美国国会图书馆 · 布鲁克林大桥'), o('Opening day, engineering and historic drawings.', '通车日期、工程与历史图纸。')],
    ['https://www.nyc.gov/html/dot/html/infrastructure/brooklyn-bridge.shtml', o('New York City DOT · The bridge today', '纽约市交通局 · 今日的布鲁克林大桥'), o('The roadway, bike lane, and pedestrian promenade.', '车道、自行车道和高架步道。')],
    ['https://npgallery.nps.gov/GetAsset/763eefb2-3e0e-44e3-be5e-c7bdd9608e7b/', o('National Park Service · Bridge specifications', '美国国家公园管理局 · 大桥数据'), o('Tower height, span and wire count.', '桥塔高度、主跨长度和钢丝数量。')],
    ['https://wams.nyhistory.org/life-story/emily-warren-roebling', o('New York Historical · Emily Warren Roebling', '纽约历史协会 · 艾米莉·沃伦·罗布林'), o('Her role in keeping construction moving.', '她怎样推动大桥施工。')],
    ['https://www.bklynlibrary.org/cbh/collections/research-guides/waterfront-ferries', o('Brooklyn Public Library · Waterfront ferries', '布鲁克林公共图书馆 · 渡轮档案'), o('Maps, ferry routes, and toll books.', '地图、渡轮航线和收费记录。')],
    ['https://www.nps.gov/wrbr/learn/historyculture/thefirstflight.htm', o('National Park Service · The First Flight', '美国国家公园管理局 · 首次飞行'), o('An account of the events leading to December 17, 1903.', '按顺序回顾 1903 年 12 月 17 日前的飞行实验。')],
    ['https://airandspace.si.edu/collection-objects/1903-wright-flyer/nasm_A19610048000', o('Smithsonian · The 1903 Wright Flyer', '史密森尼 · 1903 年“飞行者号”'), o('The original aircraft and its history.', '飞机原件及其历史。')],
    ['https://home.nps.gov/articles/wright-brothers.htm', o('National Park Service · The Wright Brothers', '美国国家公园管理局 · 莱特兄弟'), o('From early gliders to the Flyer III.', '从早期滑翔机到“飞行者三号”。')],
    ['https://www.weather.gov/oun/events-19350414', o('National Weather Service · Black Sunday', '美国国家气象局 · 黑色星期天'), o('The great dust storm of April 14, 1935.', '1935 年 4 月 14 日的大沙尘暴。')],
    ['https://www.nps.gov/ever/learn/nature/crocodile.htm', o('National Park Service · American crocodile', '美国国家公园管理局 · 美洲鳄'), o('A comparison with the American alligator.', '把美洲鳄和美洲短吻鳄放在一起比较。')],
    ['https://www.fws.gov/locations/okefenokee-national-wildlife-refuge', o('U.S. Fish & Wildlife Service · Okefenokee', '美国鱼类及野生动物管理局 · 奥克弗诺基'), o('The wildlife refuge and its habitats.', '野生动物保护区和栖息地。')],
    ['https://www.fws.gov/locations/okefenokee-national-wildlife-refuge/about-us', o('U.S. Fish & Wildlife Service · About the swamp', '美国鱼类及野生动物管理局 · 沼泽概况'), o('The area of the swamp and how it formed.', '沼泽的面积和形成经过。')],
    ['https://pancanal.com/en/', o('Panama Canal Authority', '巴拿马运河管理局'), o('How the canal works today.', '今日运河如何运行。')],
    ['https://pancanal.com/en/american-canal-construction/', o('Panama Canal Authority · Canal construction', '巴拿马运河管理局 · 运河修建史'), o('The construction timeline and Gorgas’s campaign.', '施工时间线和戈加斯的防蚊行动。')],
    ['https://www.readworks.org/', o('ReadWorks', 'ReadWorks 阅读平台'), o('More informational texts to explore.', '更多信息类文本。')],
    ['https://gadoe.org/learning/english-language-arts/', o('Georgia Department of Education · ELA standards', '佐治亚州教育部 · 英语语言艺术标准'), o('Georgia’s K–12 English Language Arts standards.', '佐治亚州 K–12 英语语言艺术课程标准。')],
    ['https://v3.ykt.cbern.com.cn/65/document/030cc3fde02044ef992260b739792925/pdf.pdf#page=4', o('Grade 8 Chinese textbook · Vol. 2, Unit 2', '统编语文八年级下册 · 第二单元'), o('Explanatory texts and the order of explanation.', '事理说明文和说明顺序。')]
  ];
  Object.assign(window.TextStructure, { photos, videos, sources });
})();
