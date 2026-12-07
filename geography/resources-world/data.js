/* Place positions are representative, and arcs are schematic examples. */
const rwData = (() => {
  const pair = (en, zh) => ({en, zh});
  const sources = {
    usgs: {...pair('USGS Mineral Commodity Summaries (2025)', '美国地质调查局《矿产品概要》（2025）'), url:'https://pubs.usgs.gov/publication/mcs2025'},
    iea: {...pair('IEA Global Critical Minerals Outlook (2025)', '国际能源署《全球关键矿产展望》（2025）'), url:'https://www.iea.org/reports/global-critical-minerals-outlook-2025/executive-summary'},
    ev: {...pair('IEA Global EV Outlook (2025)', '国际能源署《全球电动汽车展望》（2025）'), url:'https://www.iea.org/reports/global-ev-outlook-2025/electric-vehicle-batteries'},
    eia: {...pair('U.S. EIA oil data (2023)', '美国能源信息署石油数据（2023）'), url:'https://www.eia.gov/tools/faqs/faq.php?id=709&t=10'},
    energy: {...pair('Energy Institute via Our World in Data', '能源研究所数据，经 Our World in Data 整理'), url:'https://catalog.ourworldindata.org/energy/owid_energy/'},
    gas: {...pair('U.S. EIA: Where our natural gas comes from', '美国能源信息署：美国的天然气从哪里来'), url:'https://www.eia.gov/energyexplained/natural-gas/where-our-natural-gas-comes-from.php'},
    grain: {...pair('USDA wheat data (2023/24)', '美国农业部小麦数据（2023/24 年度）'), url:'https://apps.fas.usda.gov/PSDOnline/Circulars/2024/12/Grain.pdf#page=18'},
    water: {...pair('FAO AQUASTAT via World Bank', '联合国粮农组织 AQUASTAT 数据，世界银行发布'), url:'https://data.worldbank.org/indicator/ER.H2O.INTR.K3?type=points'},
    withdrawals: {...pair('FAO AQUASTAT on water withdrawals (2022)', '联合国粮农组织 AQUASTAT 取水数据（2022）'), url:'https://data.worldbank.org/indicator/ER.H2O.FWTL.K3?locations=EG'},
    naturalEarth: {...pair('Natural Earth coastlines', 'Natural Earth 海岸线数据'), url:'https://www.naturalearthdata.com/downloads/110m-physical-vectors/'},
    nasa: {...pair('NASA Earth Observatory', '美国国家航空航天局地球观测站'), url:'https://science.nasa.gov/earth/earth-observatory/evaporation-ponds-salar-de-atacama-chile-42149/'},
    workers: {...pair('U.S. Department of Labor on cobalt mining', '美国劳工部：钴矿开采'), url:'https://www.dol.gov/sites/dolgov/files/ilab/child_labor_reports/tda2023/2024-tvpra-list-of-goods.pdf#page=32'}
  };
  const spot = (name, lon, lat, role, source, detail) => ({name, coords:[lon, lat], role, source, detail});
  const places = {
    aus: spot(pair('Western Australia', '澳大利亚西部'), 118,-28,'source','usgs',pair(
      'Hard-rock mines supply lithium. USGS estimated Australian mines produced 88,000 metric tons of contained lithium in 2024.',
      '硬岩矿山提供锂原料。美国地质调查局估计，2024 年澳大利亚矿山产出的锂含量为 8.8 万吨。')),
    chile: spot(pair('Northern Chile', '智利北部'),-68,-23.5,'source','nasa',pair(
      'At the Salar de Atacama, ponds concentrate lithium as water evaporates. The ponds hold brine, or very salty groundwater.',
      '阿塔卡马盐湖的蒸发池装着从地下抽出的盐水。水分蒸发后，池里的锂就逐渐富集。')),
    drc: {...spot(pair('DR Congo', '刚果民主共和国'),26,-11,'source','usgs',pair(
      'In 2024, the Democratic Republic of the Congo led cobalt mining. Investigators have found child labor at some small mines. Buyers can check suppliers and support safer work.',
      '2024 年，刚果民主共和国是钴矿产量最高的国家。调查在一些小型矿场发现了童工。采购方可以核查供应商，推动改善劳动条件。')),
      moreSource:'workers'},
    reChina: spot(pair('Northern China', '中国北方'),110,41,'source','usgs',pair(
      'China led rare-earth mine production in the 2024 USGS estimates. Rare earths are a group of elements. One of them, neodymium, helps make strong magnets.',
      '据美国地质调查局估计，2024 年中国稀土矿产量居世界首位。稀土是一组元素，钕就是其中之一，可用来制造强力磁体。')),
    reUS: spot(pair('Western United States', '美国西部'),-115,35.5,'source','usgs',pair(
      'The United States also mined rare earths in 2024. The Mountain Pass mine in California is one example.',
      '2024 年美国也开采了稀土。加利福尼亚州的芒廷帕斯矿就是一个例子。')),
    refinery: spot(pair('Refineries in China', '中国的加工厂'),106,27,'use','iea',pair(
      'Refining turns raw material into forms factories can use. The IEA identified China as a major refiner of lithium, cobalt and rare earths in 2024.',
      '加工提纯能把原料变成工厂可用的材料。国际能源署指出，2024 年中国是锂、钴和稀土的主要加工地。')),
    maker: spot(pair('Factories in East Asia', '东亚工厂'),121,34,'use','iea',pair(
      'Processed materials can come together in battery and electronics factories. A factory may depend on mines and refiners in several countries.',
      '加工后的材料会在电池厂和电子产品工厂汇合。一家工厂可能依赖多个国家的矿山和加工厂。')),
    cell: spot(pair('Battery plants in China', '中国的电池工厂'),117,31,'use','ev',pair(
      'China made about 80% of the world’s battery cells in 2024, according to the IEA. A cell stores energy and delivers electricity.',
      '据国际能源署统计，2024 年中国约占全球电芯产量的 80%。电芯储存能量，并能对外供电。')),
    evUS: spot(pair('U.S. electric-car market', '美国电动汽车市场'),-85,38,'use','ev',pair(
      'The IEA tracked electric-car battery demand in the United States in 2024. Car sales show one place where these materials end up in use.',
      '国际能源署追踪了美国 2024 年的电动汽车电池需求。汽车销售数据可以说明这些材料最终在哪里使用。')),
    oilUS: spot(pair('United States', '美国'),-101,33,'source','eia',pair(
      'The EIA ranked the United States first in both producing and consuming oil in 2023. A country can be a major source and a major user.',
      '据美国能源信息署统计，2023 年美国的石油产量和消费量都居世界首位。一个国家可以既是主要产地，也是主要用户。')),
    oilSaudi: spot(pair('Saudi Arabia', '沙特阿拉伯'),48,26,'source','eia',pair(
      'Saudi Arabia supplied about 11% of world oil production in the EIA’s 2023 snapshot, which includes other petroleum liquids.',
      '按美国能源信息署包含其他石油液体的统计口径，2023 年沙特阿拉伯约占世界石油产量的 11%。')),
    oilIndia: spot(pair('India', '印度'),79,18,'use','eia',pair(
      'India used about 5% of the world’s oil in the EIA’s 2023 snapshot. Refineries turn crude oil into fuels and ingredients for products.',
      '据美国能源信息署统计，2023 年印度约占全球石油消费量的 5%。炼油厂把原油加工成燃料和各种产品的原料。')),
    gasUS: spot(pair('United States', '美国'),-100,32,'source','gas',pair(
      'The United States was a major producer of natural gas in 2023. Gas travels in pipelines or as a cooled liquid on special ships.',
      '2023 年，美国是天然气的主要生产国之一。天然气可经管道输送，也可冷却成液体，用专用船运输。')),
    gasChina: spot(pair('China', '中国'),114,36,'use','energy',pair(
      'Natural gas made up about 9% of China’s primary energy supply in 2023. It can provide heat and generate electricity.',
      '2023 年，天然气约占中国一次能源供应的 9%。天然气可以用来供热、发电。')),
    wheatUS: spot(pair('U.S. Great Plains', '美国大平原'),-99,40,'source','grain',pair(
      'The Great Plains is a wheat-growing region. The United States exported about 20 million metric tons of wheat and wheat products in 2023/24.',
      '美国大平原是小麦产区。2023/24 年度，美国出口约 2000 万吨小麦和小麦制品（折合小麦重量）。')),
    wheatChina: spot(pair('North China Plain', '华北平原'),115,36,'source','grain',pair(
      'The North China Plain is a major wheat-growing region. Flour mills grind the harvested grain for foods such as noodles and bread.',
      '华北平原是小麦的重要产区。面粉厂把收获的小麦磨成面粉，可以用来做面条和面包。')),
    wheatEgypt: spot(pair('Egypt', '埃及'),30,30,'use','grain',pair(
      'In 2023/24 Egypt imported about 12 million metric tons of wheat and wheat products. Imports and local crops can both supply mills and bakeries.',
      '2023/24 年度，埃及进口约 1200 万吨小麦和小麦制品（折合小麦重量）。进口粮和本地粮都能供应面粉厂和面包店。')),
    wheatMill: spot(pair('Egyptian mills and bakeries', '埃及的面粉厂和面包店'),31,30.5,'use','grain',pair(
      'A mill grinds wheat into flour. A bakery adds water and other ingredients. Storage helps mills keep working between harvests.',
      '面粉厂把小麦磨成面粉，面包店再加水等配料。储备可以让面粉厂在两季收成之间继续运转。')),
    amazon: spot(pair('Amazon basin in Brazil', '巴西的亚马孙河流域'),-62,-5,'source','water',pair(
      'Rain replenishes rivers and groundwater. Brazil has large renewable freshwater flows. Local access still depends on season, water quality and pipes.',
      '降雨补给河流和地下水。巴西的可再生淡水资源量很大。各地能用到多少水，还取决于季节、水质和供水管线。')),
    nileUp: spot(pair('Upper Nile basin', '尼罗河上游流域'),32,2,'source','water',pair(
      'Some rain falls upstream of national borders and becomes river flow. That water lies outside a country’s internal freshwater total.',
      '有些雨下在国境上游，汇入河流后跨境流动。这些水不算在下游国家的境内可再生淡水总量里。')),
    nileUse: spot(pair('Nile valley in Egypt', '埃及的尼罗河谷'),31,27,'use','withdrawals',pair(
      'Farms and towns withdraw fresh water. In Egypt, river flow from beyond its borders matters to the water supply.',
      '农田和城镇都需要取用淡水。埃及是一个例子，跨境河流的来水对供水很重要。'))
  };
  const layer = (name, color, points, arcs) => ({name, color, points, arcs});
  const layers = {
    network: layer(pair('Product routes', '物品供应链'),'#a5efd1',[],[]),
    oil: layer(pair('Oil', '石油'),'#fbd28d',['oilUS','oilSaudi','oilIndia'],[['oilSaudi','oilIndia']]),
    gas: layer(pair('Natural gas', '天然气'),'#99ccff',['gasUS','gasChina'],[['gasUS','gasChina']]),
    lithium: layer(pair('Lithium', '锂'),'#a5efd1',['aus','chile','refinery','cell'],[['aus','refinery'],['chile','refinery']]),
    cobalt: layer(pair('Cobalt', '钴'),'#b5c4ff',['drc','refinery','cell'],[['drc','refinery'],['refinery','cell']]),
    rare: layer(pair('Rare earths', '稀土'),'#eeadc9',['reChina','reUS','refinery','maker'],[['reChina','refinery'],['reUS','refinery']]),
    grain: layer(pair('Wheat', '小麦'),'#fbd28d',['wheatUS','wheatChina','wheatEgypt'],[['wheatUS','wheatEgypt']]),
    water: layer(pair('Fresh water', '淡水'),'#8de5fa',['amazon','nileUp','nileUse'],[['nileUp','nileUse']])
  };
  const step = (name, layer, points, arcs, detail) => ({name, layer, points, arcs, detail});
  const products = {
    phone: {name:pair('Phone','手机'), steps:[
      step(pair('Lithium-ion battery','锂离子电池'),'lithium',['aus','chile','refinery','maker'],[['aus','refinery'],['chile','refinery'],['refinery','maker']],
        pair('Add a lithium-ion battery. Lithium helps the battery store and release energy. Brine and hard rock both supply lithium.','装入锂离子电池。锂帮助电池储存、释放能量。含锂盐水和硬岩都能提供锂。')),
      step(pair('Cobalt material','含钴材料'),'cobalt',['drc','refinery','maker'],[['drc','refinery'],['refinery','maker']],
        pair('This phone uses a cobalt-bearing battery material. Concentrated supply makes extra sources and responsible purchasing valuable.','这部手机的电池用到含钴材料。产地集中时，寻找备用来源并核查供应商就更重要。')),
      step(pair('Speaker magnet','扬声器磁体'),'rare',['reChina','reUS','refinery','maker'],[['reChina','refinery'],['reUS','refinery'],['refinery','maker']],
        pair('A tiny rare-earth magnet helps the speaker turn signals into sound. This example uses neodymium.','一块小小的稀土磁体帮助扬声器把信号变成声音。这个例子用到了钕。'))
    ]},
    car: {name:pair('Electric car','电动汽车'), steps:[
      step(pair('Battery cells','电芯'),'lithium',['aus','chile','refinery','cell','evUS'],[['aus','refinery'],['chile','refinery'],['refinery','cell'],['cell','evUS']],
        pair('Connect many cells into a battery pack. A large pack can store enough energy to drive the car.','把许多电芯组合成电池包。大电池包能储存驱动汽车所需的能量。')),
      step(pair('Motor magnet','电机磁体'),'rare',['reChina','reUS','refinery','maker'],[['reChina','refinery'],['reUS','refinery'],['refinery','maker']],
        pair('This motor design uses rare-earth magnets to turn the wheels. Other motor designs use different materials.','这种电机用稀土磁体帮助带动车轮。不同的电机设计可以使用不同的材料。')),
      step(pair('Charge the pack','给电池充电'),'gas',['gasUS','evUS'],[['gasUS','evUS']],
        pair('Plug the car into the grid. Some grids burn natural gas to generate part of their electricity. Other sources can power the same charger.','把车接到电网充电。有些电网用天然气发一部分电。同一个充电桩也能用其他能源发出的电。'))
    ]},
    bread: {name:pair('Loaf of bread','一条面包'), steps:[
      step(pair('Grow the wheat','种植小麦'),'grain',['wheatUS','wheatChina','wheatEgypt'],[['wheatUS','wheatEgypt']],
        pair('Start with wheat. Farms can use rain or irrigation water. When drought cuts a harvest, mills can draw on stores or other suppliers.','从小麦开始。农田可依靠降雨，也可用水灌溉。干旱导致减产时，面粉厂可以动用储备或换个来源采购。')),
      step(pair('Mill and mix','磨粉与和面'),'water',['nileUp','nileUse','wheatMill'],[['nileUp','nileUse']],
        pair('Mills turn grain into flour. Bakers mix it with water. Water matters both in the field and in the bakery.','面粉厂把谷粒磨成粉，面包师加水和面。农田和面包店都需要水。')),
      step(pair('Bake and deliver','烘烤与配送'),'oil',['oilSaudi','oilIndia','wheatEgypt'],[['oilSaudi','oilIndia']],
        pair('An oven needs energy. Delivery trucks may run on a fuel made from oil. The map shows an example of oil supply and use.','烤箱需要能源，送货卡车可能用石油制成的燃料。地图展示了石油供应与使用的例子。'))
    ]}
  };
  const media = {
    photos:[
      {src:'resources-world/atacama.jpg', page:'https://commons.wikimedia.org/wiki/File:Lithium_Ponds_of_Chile%27s_Salar_de_Atacama_%28SVS15006%29.jpg', credit:pair('NASA SVS / SSAI / Ross K. Walter','美国国家航空航天局科学可视化工作室 / SSAI / 罗斯·沃尔特'), license:pair('Public domain','公有领域'), en:'Evaporation ponds in Chile’s Atacama Desert',zh:'智利阿塔卡马沙漠的蒸发池',
        detail:pair('Look for straight edges in the desert. These are ponds where water evaporates from lithium-rich brine.', '找找沙漠中的直线边界。那些是蒸发池，富含锂的盐水在池中蒸发浓缩。')},
      {src:'resources-world/wheat.jpg', page:'https://commons.wikimedia.org/wiki/File:Standing_wheat_in_Kansas.jpg', credit:pair('David F. Warren / USDA','戴维·F·沃伦 / 美国农业部'), license:pair('Public domain','公有领域'), en:'Wheat before harvest in Kansas, United States', zh:'美国堪萨斯州收割前的麦田',
        detail:pair('Look closely at an ear of wheat. Each ear holds many kernels that a mill can grind into flour.', '放大看看麦穗。一根麦穗上有多粒麦粒，面粉厂可以把它们磨成面粉。')}
    ],
    videos:[
      {yt:'dQ9h9Mn2Eic', credit:pair('Argonne National Laboratory','阿贡国家实验室'), en:'Recovering material from used batteries',zh:'从旧电池中回收材料',
        detail:pair('The researchers show how used cathode material can be separated and restored for another battery.', '研究人员展示如何分离并修复旧电池里的正极材料，让它能用于另一块电池。')},
      {yt:'dpUpyq7Ubas', credit:pair('Food and Agriculture Organization of the UN','联合国粮食及农业组织'), en:'Food safety is part of food security',zh:'食品安全是粮食安全的一部分',
        detail:pair('People need reliable access to enough food. That food also needs to be safe to eat and nutritious.', '人们需要持续获得足够的食物，食物还必须安全、有营养。')}
    ]
  };
  return {pair,sources,places,layers,products,media};
})();


/* Primary energy shares, 2000–2024. Energy Institute (2026) via OWID 2026-09-10.
   Order: oil, gas, coal, nuclear, hydro, wind + solar, other renewables. */
const rwEnergy = {
  world: [
    [40.56,22.64,25.9,7.38,2.5,0.03,0.99],
    [40.43,22.66,25.98,7.49,2.4,0.04,0.99],
    [39.84,22.83,26.41,7.44,2.39,0.05,1.03],
    [39.26,22.62,27.66,7.04,2.31,0.06,1.06],
    [38.88,22.43,28.15,7.01,2.36,0.07,1.09],
    [38.01,22.24,29.36,6.8,2.36,0.09,1.13],
    [37.38,22.19,30.05,6.69,2.38,0.11,1.2],
    [36.66,22.41,30.79,6.35,2.35,0.14,1.31],
    [36.01,22.74,30.87,6.28,2.46,0.18,1.47],
    [35.84,22.63,30.9,6.29,2.5,0.23,1.61],
    [35.37,23.19,30.81,6.16,2.52,0.28,1.67],
    [34.9,23.22,31.53,5.77,2.51,0.36,1.71],
    [35,23.57,31.29,5.31,2.6,0.45,1.78],
    [34.84,23.55,31.27,5.27,2.65,0.54,1.88],
    [34.81,23.48,31.07,5.33,2.69,0.63,1.99],
    [35.24,23.85,30.03,5.36,2.67,0.75,2.09],
    [35.57,24.2,29.08,5.39,2.74,0.88,2.14],
    [35.49,24.42,28.8,5.34,2.72,1.06,2.17],
    [34.97,24.92,28.58,5.33,2.73,1.2,2.27],
    [34.77,25.25,28.08,5.48,2.74,1.38,2.36],
    [33.02,26.15,28.29,5.51,2.94,1.66,2.5],
    [33.2,25.86,28.43,5.46,2.76,1.88,2.48],
    [33.81,25.35,28.33,5.14,2.75,2.18,2.51],
    [33.97,24.96,28.28,5.15,2.65,2.49,2.56],
    [33.61,25.11,27.92,5.19,2.72,2.85,2.6]
  ],
  china: [
    [23.11,2.17,72.24,0.45,1.96,0.01,0.07],
    [22.48,2.32,72.36,0.44,2.32,0.01,0.07],
    [22.22,2.26,72.65,0.58,2.21,0.01,0.08],
    [21.16,2.24,73.8,0.86,1.86,0.01,0.09],
    [21.16,2.24,73.68,0.86,1.98,0.01,0.08],
    [18.91,2.31,75.89,0.79,1.96,0.01,0.12],
    [18.5,2.6,76.03,0.75,1.96,0.02,0.16],
    [17.85,2.94,76.22,0.78,2.01,0.02,0.18],
    [17.73,3.3,75.27,0.83,2.56,0.05,0.26],
    [17.6,3.47,75.32,0.82,2.37,0.11,0.32],
    [18.82,3.93,73.41,0.82,2.57,0.18,0.27],
    [17.97,4.51,73.81,0.88,2.29,0.26,0.28],
    [18.27,4.87,72.45,0.96,2.79,0.34,0.31],
    [18.44,5.36,71.47,1.05,2.84,0.46,0.38],
    [18.83,5.78,69.92,1.24,3.25,0.56,0.42],
    [20.1,5.92,67.89,1.58,3.39,0.68,0.45],
    [20.76,6.37,65.94,1.97,3.51,0.94,0.52],
    [21.1,7.09,64.36,2.21,3.42,1.24,0.59],
    [21.15,7.98,62.81,2.51,3.37,1.52,0.65],
    [21.17,8.41,61.9,2.88,3.47,1.72,0.74],
    [20.91,8.95,61.2,2.95,3.51,1.93,0.8],
    [20.55,9.59,60.42,3.11,3.28,2.48,0.86],
    [20.51,9.37,60.21,3.14,3.24,2.95,0.89],
    [21.29,9.43,59.24,3.08,2.88,3.43,0.92],
    [20.8,9.82,58.09,3.1,3.09,4.16,0.94]
  ],
  us: [
    [40.6,23.93,23.94,9.16,1.04,0.02,1.3],
    [41.3,23.32,23.69,9.52,0.82,0.03,1.33],
    [40.83,23.78,23.39,9.54,0.99,0.04,1.42],
    [41.33,23.03,23.77,9.32,1.03,0.05,1.48],
    [41.95,22.64,23.42,9.42,0.98,0.06,1.52],
    [41.99,22.28,23.76,9.34,1,0.07,1.58],
    [41.83,22.16,23.61,9.49,1.08,0.1,1.74],
    [40.87,23.18,23.52,9.55,0.9,0.13,1.85],
    [39.17,23.97,23.75,9.8,0.96,0.22,2.13],
    [39.14,24.82,22.03,10.24,1.09,0.31,2.37],
    [38.44,25.18,22.53,10,1,0.38,2.47],
    [38.21,25.94,21.57,9.93,1.25,0.5,2.61],
    [38.29,27.81,19.56,9.92,1.11,0.61,2.71],
    [37.9,27.83,19.77,9.91,1.05,0.73,2.82],
    [37.76,28.14,19.52,9.91,1,0.83,2.85],
    [38.9,29.25,17.03,10,0.97,0.91,2.94],
    [39.37,29.6,15.65,10.15,1.04,1.12,3.07],
    [39.79,29.25,15.23,10.15,1.17,1.32,3.08],
    [39.3,31.35,14.07,9.82,1.1,1.41,2.94],
    [39.59,32.75,12.12,9.94,1.1,1.57,2.93],
    [37.74,34.89,10.68,10.52,1.18,1.98,3.01],
    [39.14,33.18,11.65,9.86,0.99,2.17,3],
    [38.76,34.37,10.75,9.61,0.98,2.52,3.01],
    [39.36,35.08,8.98,9.76,0.95,2.63,3.23],
    [39.18,35.26,8.62,9.75,0.94,2.99,3.26]
  ]
};
