(() => {
  const pair = (en, zh) => ({en, zh});
  const sources = {
    density: [pair('World Bank / IMF · Ship-position density, January 2015–February 2021 (CC BY 4.0)', '世界银行与国际货币基金组织 · 2015 年 1 月至 2021 年 2 月船位密度（CC BY 4.0）'), 'https://datacatalog.worldbank.org/search/dataset/0037580/global-shipping-traffic-density'],
    portwatch: [pair('UN Global Platform / IMF PortWatch · Daily Chokepoints Data', '联合国全球平台与国际货币基金组织 PortWatch · 咽喉要道每日通行数据'), 'https://portwatch.imf.org/datasets/3da2b9ca97684916b75c4013f95d18ab_0/about'],
    unctad: [pair('UN Trade and Development · Review of Maritime Transport 2024', '联合国贸发会议 ·《2024 年海运述评》'), 'https://unctad.org/publication/review-maritime-transport-2024'],
    canalShares: [pair('UN Trade and Development · Canal trade shares, 2024 review', '联合国贸发会议 · 2024 年报告中的运河贸易占比'), 'https://unctad.org/system/files/official-document/rmt2024_en.pdf#page=50'],
    oil: [pair('US EIA · World Oil Transit Chokepoints, 2023 data', '美国能源信息署 · 全球石油运输咽喉要道（2023 年数据）'), 'https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/'],
    phillips: [pair('US EIA · Malacca–Singapore passage', '美国能源信息署 · 马六甲—新加坡水道'), 'https://www.eia.gov/TodayinEnergy/detail.php?id=32452'],
    arabian: [pair('US EIA · Widths of Hormuz and Bab el-Mandeb', '美国能源信息署 · 霍尔木兹海峡与曼德海峡的宽度'), 'https://www.eia.gov/Todayinenergy/detail.php?id=32352'],
    gibraltar: [pair('CIESM · Gibraltar bathymetry', '地中海科学委员会 · 直布罗陀海峡水深地形'), 'https://www.ciesm.org/online/monographs/CSS-2/CSS_2_1_19.pdf'],
    bosporus: [pair('ISPRS study · Istanbul Strait width', '国际摄影测量与遥感学会论文 · 博斯普鲁斯海峡宽度'), 'https://isprs-archives.copernicus.org/articles/XLI-B4/215/2016/isprs-archives-XLI-B4-215-2016.pdf'],
    suez: [pair('Suez Canal Authority · Canal dimensions', '苏伊士运河管理局 · 运河尺寸'), 'https://www.suezcanal.gov.eg/English/About/SuezCanal/Pages/CanalCharacteristics.aspx'],
    culebra: [pair('Panama Canal Authority · Culebra Cut widening, 2001', '巴拿马运河管理局 · 2001 年库莱布拉水道拓宽工程'), 'https://pancanal.com/en/culebra-cut-widening-completed/'],
    locks: [pair('Panama Canal Authority · How the locks work', '巴拿马运河管理局 · 船闸的工作原理'), 'https://pancanal.com/en/history-of-the-panama-canal/'],
    ice: [pair('NOAA · Arctic sea ice, 2024 Arctic Report Card', '美国国家海洋和大气管理局 · 2024 年北极海冰报告'), 'https://arctic.noaa.gov/report-card/report-card-2024/sea-ice-2024/'],
    polar: [pair('IMO · Polar Code', '国际海事组织 ·《极地规则》'), 'https://www.imo.org/en/ourwork/safety/pages/polar-code.aspx'],
    rail: [pair('State Council of China / Xinhua · Chongqing–Duisburg train, 2024', '中国政府网 / 新华社 · 2024 年重庆至杜伊斯堡中欧班列'), 'https://english.www.gov.cn/news/202501/03/content_WS677743bfc6d0868f4e8ee79e.html'],
    silk: [pair('University of Washington · Early maritime commerce', '华盛顿大学 · 早期海上贸易'), 'https://depts.washington.edu/silkroad/texts/weilue/appendices.html'],
    winds: [pair('National Geographic · Monsoons', '美国国家地理学会 · 季风'), 'https://education.nationalgeographic.org/resource/monsoon/'],
    zheng: [pair('Smithsonian · Expeditions of Zheng He', '史密森学会 · 郑和下西洋'), 'https://asia-archive.si.edu/learn/for-educators/teaching-china-with-the-smithsonian/interactives/timelines/timeline-of-chinese-history-art-and-culture/'],
    gama: [pair('Royal Museums Greenwich · Vasco da Gama', '英国格林尼治皇家博物馆 · 达·伽马'), 'https://www.rmg.co.uk/collections/objects/rmgc-object-14176'],
    gamaMap: [pair('Portuguese Naval Academy · Da Gama’s outward voyage', '葡萄牙海军学院 · 达·伽马赴印度航线'), 'https://academia.marinha.pt/pt/edicoes/Simposios%20Historia%20Maritima/Quinto.pdf#page=197'],
    law: [pair('NOAA · International straits and Law of the Sea, Part III', '美国国家海洋和大气管理局 · 国际海峡与《海洋法公约》第三部分'), 'https://www.noaa.gov/maritime-zones-and-boundaries'],
    lanes: [pair('IMO · Ships’ routeing and traffic separation', '国际海事组织 · 船舶定线与分道通航'), 'https://www.imo.org/en/OurWork/Safety/Pages/ShipsRouteing.aspx'],
    given: [pair('NASA Earth Observatory · Ever Given, March 2021', '美国国家航空航天局地球观测站 · 2021 年 3 月“长赐”号搁浅'), 'https://science.nasa.gov/earth/earth-observatory/traffic-jam-on-the-suez-canal-148114/'],
    earth: [pair('Natural Earth · Public-domain generalized coastlines', 'Natural Earth · 公共领域简化海岸线'), 'https://www.naturalearthdata.com/about/terms-of-use/'],
    c3: [pair('National Council for the Social Studies · C3 Framework', '美国全国社会研究委员会 · C3 框架'), 'https://www.socialstudies.org/sites/default/files/c3/C3-Framework-for-Social-Studies.pdf']
  };

  const places = [
    {id:'suez', name:pair('Suez Canal','苏伊士运河'), point:[32.33,30.43], canal:true, transits:26895,
      width:pair('205–225 m at 11 m depth (2015)','水下 11 米处宽 205–225 米（2015 年数据）'), widthSource:'suez',
      joins:pair('Mediterranean Sea ↔ Red Sea','地中海 ↔ 红海'),
      impact:pair('About 10% of world seaborne trade by volume, according to UNCTAD’s 2024 review. A shortcut between Europe and Asia.','联合国贸发会议 2024 年报告估计，全球海运贸易量约一成经过这里。这是欧洲和亚洲之间的捷径。'), impactSource:'canalShares'},
    {id:'malacca', name:pair('Strait of Malacca','马六甲海峡'), point:[101.25,3.12], transits:80349,
      width:pair('About 2.7 km at Phillips Channel','菲利普水道处约 2.7 千米'), widthSource:'phillips',
      joins:pair('Andaman Sea ↔ Singapore Strait','安达曼海 ↔ 新加坡海峡'),
      impact:pair('This corridor links the Indian and Pacific Oceans. About 30% of world seaborne oil passed here in 2023. Phillips Channel lies in the adjoining Singapore Strait.','这条航线连接印度洋和太平洋。2023 年，全球海运石油约 30% 经过这里。菲利普水道位于相邻的新加坡海峡。'), impactSource:'oil'},
    {id:'hormuz', name:pair('Strait of Hormuz','霍尔木兹海峡'), point:[56.47,26.56], transits:33699,
      width:pair('About 34 km at its narrowest','最窄处约 34 千米'), widthSource:'arabian',
      joins:pair('Persian Gulf ↔ Gulf of Oman','波斯湾 ↔ 阿曼湾'),
      impact:pair('Tankers carried about 27% of the world’s seaborne oil through here in 2023. They follow separate lanes into and out of the gulf.','2023 年，全球海运石油约 27% 经过这里。进出波斯湾的油轮各走一条航道。'), impactSource:'oil'},
    {id:'bab', name:pair('Bab el-Mandeb','曼德海峡'), point:[43.35,12.64], transits:27015,
      width:pair('About 29 km at its narrowest','最窄处约 29 千米'), widthSource:'arabian',
      joins:pair('Red Sea ↔ Gulf of Aden','红海 ↔ 亚丁湾'),
      impact:pair('Many ships heading for Suez pass here first. About 12% of world seaborne oil passed here in 2023.','许多开往苏伊士运河的船会先经过这里。2023 年，全球海运石油约 12% 经过这里。'), impactSource:'oil'},
    {id:'gibraltar', name:pair('Strait of Gibraltar','直布罗陀海峡'), point:[-5.58,35.96], transits:53418,
      width:pair('About 15 km at its narrowest','最窄处约 15 千米'), widthSource:'gibraltar',
      joins:pair('Atlantic Ocean ↔ Mediterranean Sea','大西洋 ↔ 地中海'),
      impact:pair('The strait lies between Europe and Africa. Ships headed from Suez into the Atlantic pass through here.','这条海峡位于欧洲与非洲之间。从苏伊士运河驶向大西洋的船会经过这里。')},
    {id:'bosporus', name:pair('Bosporus','博斯普鲁斯海峡'), point:[29.07,41.11], transits:35289,
      width:pair('About 700 m at its narrowest','最窄处约 700 米'), widthSource:'bosporus',
      joins:pair('Black Sea ↔ Sea of Marmara','黑海 ↔ 马尔马拉海'),
      impact:pair('Black Sea grain ships pass Istanbul, then cross the Dardanelles to reach the Aegean Sea.','黑海运粮船经过伊斯坦布尔，再穿过达达尼尔海峡，进入爱琴海。')},
    {id:'panama', name:pair('Panama Canal','巴拿马运河'), point:[-79.7,9.13], canal:true, transits:11028,
      width:pair('192 m on straight stretches after the 2001 widening','2001 年拓宽后，库莱布拉水道直段宽 192 米'), widthSource:'culebra',
      joins:pair('Caribbean Sea / Atlantic ↔ Pacific Ocean','加勒比海（大西洋）↔ 太平洋'),
      impact:pair('In 2023, about 2% of global seaborne trade by weight used this canal. Ships carry grain, cars and containers through its locks.','按重量计，2023 年全球海运货物约 2% 经过这条运河。船只载着粮食、汽车和集装箱通过船闸。'), impactSource:'canalShares'}
  ];

  const shanghai = [122,31.1];
  const rotterdam = [3.42,52.01];
  const eastAsia = [shanghai,[124,27],[120,22],[113,15],[107,7],[104,1.4],[101.25,3.12],[97,6.7],[91,6],[81.2,5.3]];
  const atlantic = [[-5.58,35.96],[-9.6,36],[-10,43],[-7,47],[-5,49.3],[-0.1,50],[1.45,51],rotterdam];
  const suez = [...eastAsia,[63,11],[49,12],[43.35,12.64],[40,17],[36.7,23],[34.2,27.7],[32.33,30.43],[32.3,32],[27.2,33.5],[19,35],[12,37],[5,37.3],...atlantic];
  const cape = [...eastAsia,[70,-6],[59,-18],[51,-29],[37,-36.5],[24,-36],[18,-35.6],[12,-30],[7,-21],[-1,-7],[-11,6],[-19,16],[-19,27],[-13,38],...atlantic.slice(2)];
  const arctic = [shanghai,[126,30],[130,34],[132,37],[138,43],[142,46],[150,51],[160,53],[166,55],[173,59],[181,65.6],[186,67.4],[178,71],[159,73],[142,75.8],[125,76.6],[110,78.2],[96,78],[84,75],[68,73.5],[55,71],[33,72],[15,70],[4,61],[1,56],rotterdam];
  const routes = [
    {id:'suez', label:pair('Via Suez','经苏伊士运河'), color:'#fad380', dash:[], nm:10600, points:suez,
      risk:pair('Canal queues add waiting time.','运河排队会延长航程。')},
    {id:'cape', label:pair('Around the Cape','绕好望角'), color:'#76e0d1', dash:[9,5], nm:14400, points:cape,
      risk:pair('Rough seas can slow ships near the Cape of Good Hope.','好望角附近风浪大时，船速会下降。')},
    {id:'arctic', label:pair('Arctic summer','夏季北极航线'), color:'#c4b9ff', dash:[2,6], nm:7800, points:arctic,
      risk:pair('Sea ice can slow a ship or close the route.','海冰会迫使船减速，也可能阻断航线。')}
  ];

  const lanes = [suez, cape, arctic,
    [[49.8,27.1],[53.3,26.2],[56.47,26.56],[58.6,24.2],[64,20],[71,15],[76,9],[81.2,5.3]],
    [[32.9,45.7],[31.9,43],[29.07,41.11],[28.2,40.7],[26.3,40],[24.8,37.7],[23,35],[19,35]],
    [[-74,39.9],[-65,42],[-51,44],[-36,46],[-21,48],[-7,48.8],...atlantic.slice(4)],
    [[-73.9,39.9],[-72,33],[-74,24.5],[-73.2,20],[-75,17],[-79.7,9.13],[-80,7.3],[-86,7],[-96,11],[-111,22],[-122,36],[-124.2,37.7]],
    [[-123,36],[-135,38],[-150,39],[-163,40],[-178,41],[-193,41],[-207,39],[-218,36],[-224,33],[-230,33.5],[-237,31.1]],
    [[151.3,-34],[153.5,-29],[155,-22],[151,-14],[146,-9],[142.5,-10.4],[133,-9.5],[122,-11],[116,-9],[115,-7.8],[111,-6],[107,-4],[105,-1],[104,1.4]]
  ];

  const quanzhou = [118.7,24.8], kozhikode = [75.75,11.25], malacca = [102.3,2.15];
  const trading = [quanzhou,[119.8,23],[115,17],[110,11],[106,5],[104,1.4],malacca,[97,6],[89,7],[81.2,5.3],[77,7],kozhikode];
  const history = [
    {label:pair('Maritime Silk Roads','海上丝绸之路'), era:pair('A network across centuries','延续多个世纪的网络'), points:[...trading,[68,10],[60,7],[52,0],[46,-5],[40,-6],[39.2,-6.15]],
      stops:[quanzhou,malacca,kozhikode,[39.2,-6.15]], stopText:pair('Quanzhou → Malacca → Kozhikode → Zanzibar','泉州 → 马六甲 → 科泽科德 → 桑给巴尔'),
      body:pair('Many traders sailed separate legs and passed cargo onward in port. Traders carried spices and ceramics along these routes and exchanged ideas along the way.','商人往往只走其中一段，在港口把货物转运。商人沿这些航线运送香料和瓷器，也在往来中交流思想。'), source:'silk'},
    {label:pair('Zheng He','郑和下西洋'), era:pair('1405–1433 · Ming voyages','1405—1433 年 · 明朝远航'), points:[...trading,[66,15],[52,13],[48,8],[44.8,4],[45.34,2.03]],
      stops:[quanzhou,malacca,kozhikode,[45.34,2.03]], stopText:pair('China → Malacca → Kozhikode → East African ports','中国 → 马六甲 → 科泽科德 → 东非港口'),
      body:pair('Zheng He led seven voyages. His fleets visited Southeast Asia and India and reached ports in East Africa. The map combines selected stops.','郑和率船队七下西洋，到访东南亚和印度，也抵达东非港口。图中汇集了几次航行的部分停靠地。'), source:'zheng'},
    {label:pair('Vasco da Gama','达·伽马远航'), era:pair('1497–1498 · Outward voyage to India','1497—1498 年 · 赴印度航程'), points:[[-9.2,38.68],[-17,29],[-25,14],[-27,-1],[-31,-18],[-29,-29],[-13,-37],[10,-37],[18.42,-34.8],[25,-35],[36,-28],[40.68,-14.9],[41.1,-3.2],[52,1],[66,6],kozhikode],
      stops:[[-9.2,38.68],[18.42,-34.8],[40.68,-14.9],[41.1,-3.2],kozhikode], stopText:pair('Lisbon → Cape of Good Hope → Mozambique Island → Malindi → Kozhikode','里斯本 → 好望角 → 莫桑比克岛 → 马林迪 → 科泽科德'),
      body:pair('In 1498, a pilot from Malindi helped guide Da Gama’s fleet to India. Traders had sailed these Indian Ocean routes for centuries.','1498 年，一位来自马林迪的领航员引导达·伽马的船队驶向印度。当地商人在这些印度洋航线上已航行了数百年。'), source:'gamaMap'}
  ];

  const lockSteps = [
    [pair('Enter at the lower level','从低水位一侧驶入'), pair('The lower gate is open. The water in the chamber matches the water outside.','下游闸门打开。闸室内外的水面齐平，船可以驶入。')],
    [pair('Close both gates','关上两道闸门'), pair('The boat floats inside the sealed chamber. The lower gate holds back the water as the level rises.','船浮在封闭的闸室里。水位升高时，下游闸门挡住水。')],
    [pair('Fill the chamber','向闸室注水'), pair('Water flows in from the higher side. The ship floats up with the rising surface.','高水位一侧的水流进闸室。船随水面一起升高。')],
    [pair('Leave at the higher level','从高水位一侧驶出'), pair('Once the water levels match, the upper gate opens and the ship sails out.','两侧水位齐平后，上游闸门打开，船驶出闸室。')]
  ];

  const quiz = [
    {q:pair('Which waterway is a natural strait?','哪一条是天然形成的海峡？'), options:[pair('Suez Canal','苏伊士运河'),pair('Panama Canal','巴拿马运河'),pair('Strait of Gibraltar','直布罗陀海峡')], answer:2, explain:pair('Gibraltar naturally joins the Atlantic and Mediterranean. People excavated both canals.','直布罗陀海峡天然连接大西洋和地中海。两条运河都是人工开凿的。')},
    {q:pair('Which passage connects the Red Sea to the Gulf of Aden?','哪条水道连接红海和亚丁湾？'), options:[pair('Bab el-Mandeb','曼德海峡'),pair('Bosporus','博斯普鲁斯海峡'),pair('Strait of Hormuz','霍尔木兹海峡')], answer:0, explain:pair('Bab el-Mandeb sits at the southern end of the Red Sea, on the approach to Suez.','曼德海峡位于红海南端，是驶往苏伊士运河的通道之一。')},
    {q:pair('What makes Hormuz important to energy supplies?','霍尔木兹海峡为什么对能源供应很重要？'), options:[pair('It joins two railway lines.','它连接两条铁路。'),pair('Many oil tankers pass through it.','许多油轮从这里经过。'),pair('Its locks lift oil tankers.','它的船闸能抬升油轮。')], answer:1, explain:pair('Tankers carrying oil out of the Persian Gulf use this narrow passage.','从波斯湾运出石油的油轮要经过这道窄水道。')},
    {q:pair('What can happen if a Suez queue grows long enough?','如果苏伊士运河的等待时间足够长，会发生什么？'), options:[pair('The Cape detour may arrive sooner.','绕好望角的船可能先到。'),pair('The Cape moves closer.','好望角离上海更近了。'),pair('Ships always burn more fuel while they wait than while they sail.','船等待时总比航行时耗油多。')], answer:0, explain:pair('Total time includes waiting. Even a route with more sailing miles can arrive sooner.','总航程时间包括等待。航行距离更长的船也有可能先到。')},
    {q:pair('What do Zheng He’s routes and the Maritime Silk Roads have in common?','郑和下西洋的航线与海上丝绸之路有什么共同点？'), options:[pair('They used the Panama Canal.','都经过巴拿马运河。'),pair('They linked Asian and Indian Ocean ports.','都连接了亚洲与印度洋沿岸的港口。'),pair('They started in Portugal.','都从葡萄牙出发。')], answer:1, explain:pair('Ming voyages reached ports already linked by older networks of trade and navigation.','明朝船队到访的许多港口，早已通过往来的商船连在一起。')},
    {q:pair('What actually lifts a ship in a Panama lock?','在巴拿马运河的船闸里，什么让船升高？'), options:[pair('A crane above the chamber','闸室上方的起重机'),pair('The ship’s propeller','船的螺旋桨'),pair('The rising water surface','升高的水面')], answer:2, explain:pair('The ship floats, so it rises as the chamber fills. The gates open when water levels match.','船浮在水面上，注水时随水面升高。两边水面齐平后，闸门打开。')},
    {q:pair('Why might a short Arctic route be a poor choice in summer?','为什么即使在夏季，也不一定适合走北极近路？'), options:[pair('Moving ice can delay or block the ship.','漂移的海冰可能拖慢或拦住船只。'),pair('Summer sea ice is always gone.','夏季的海冰总会完全消失。'),pair('Every ship must go through Panama first.','所有船都得先经过巴拿马。')], answer:0, explain:pair('Summer sea ice varies. Distance alone tells us little about whether a ship can travel safely.','夏季海冰状况会变化。光看距离，无法判断船能否安全通行。')},
    {q:pair('How do traffic separation lanes make a busy passage safer?','分道通航怎样让繁忙水道更安全？'), options:[pair('They raise the sea level.','它们抬高海平面。'),pair('They keep opposing streams of ships apart.','它们把相向航行的船流分开。'),pair('They give all ships the same destination.','它们让所有船驶向同一目的地。')], answer:1, explain:pair('Ships heading opposite ways have separate lanes. Agreed rules help crews anticipate other ships’ movements.','相向航行的船各走一条道。共同遵守规则，有助于船员预判其他船的动向。')}
  ];

  const media = {
    panama: [
      {src:'straits-and-routes/miraflores.jpg', en:'A container ship enters Miraflores Locks in Panama, 2013.', zh:'2013 年，一艘集装箱船驶入巴拿马运河的米拉弗洛雷斯船闸。', credit:pair('Adam Jones · CC BY-SA 2.0','亚当·琼斯（Adam Jones）· CC BY-SA 2.0'), page:'https://commons.wikimedia.org/wiki/File:Container_Ship_Enters_Miraflores_Locks_-_Panama_Canal.jpg'},
      {type:'youtube', yt:'rzac7mQUOzc', en:'From the Atlantic to the Pacific through the Panama Canal', zh:'经巴拿马运河从大西洋到太平洋', guide:pair('Watch the ship climb to Gatún Lake, cross it, then descend to the Pacific. The animation is in Spanish.','看船怎样升到加通湖，横穿湖面，再降到太平洋水位。视频为西班牙语。'), credit:pair('Animation by the Panama Canal Authority','动画制作：巴拿马运河管理局')}
    ],
    suez: [
      {src:'straits-and-routes/ever-given.jpg', en:'Ever Given is the pale ship wedged across the bend. Photographed from the International Space Station in March 2021.', zh:'卡在运河弯道上的浅色船只就是“长赐”号。照片由国际空间站于 2021 年 3 月拍摄。', credit:pair('NASA Johnson Space Center · Public domain','美国国家航空航天局约翰逊航天中心 · 公共领域'), page:'https://commons.wikimedia.org/wiki/File:Ever_Given_in_Suez_Canal_viewed_from_ISS.jpg'}
    ]
  };

  window.Straits = {pair, sources, places, routes, lanes, history, lockSteps, quiz, media};
})();
