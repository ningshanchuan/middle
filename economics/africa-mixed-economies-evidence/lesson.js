(function () {
  'use strict';

  const pair = (en, zh) => ({en, zh});
  const countries = {
    ke: pair('Kenya', '肯尼亚'),
    ng: pair('Nigeria', '尼日利亚'),
    za: pair('South Africa', '南非')
  };
  const roles = {
    generation: pair('Generation', '发电'),
    grid: pair('Transmission', '输电'),
    rules: pair('Regulation', '监管')
  };
  const terms = {
    majority: pair('Government majority ownership', '政府持有多数股权'),
    independent: pair('Independent power producer', '独立发电商'),
    public: pair('State-owned provider', '国有企业'),
    regulator: pair('Public regulator', '公共监管机构')
  };
  const periods = {
    half: pair('July–December 2024', '2024 年 7 至 12 月'),
    quarter: pair('October–December 2024', '2024 年 10 至 12 月'),
    year: pair('2024 snapshot', '2024 年记录'),
    july: pair('From July 2024', '自 2024 年 7 月起')
  };

  const source = (url, en, zh) => ({url, title: pair(en, zh)});
  const epra = 'https://epra.go.ke/sites/default/files/2025-03/Bi-Annual%20Energy%20%26%20Petroleum%20Statistics%20Report%202024_2025.pdf';
  const nerc = 'https://nerc.gov.ng/wp-content/uploads/2025/03/2024_Q4-Report.pdf';
  const epraTable = source(epra + '#page=29', 'EPRA · Table 2.12', '肯尼亚能源监管局 · 表 2.12');
  const csir = source('https://www.csir.co.za/media-hub/media-room/csir-releases-statistics-on-power-generation-in-south-africa-for-2024', 'CSIR · 2024 generation report', '南非科学与工业研究理事会 · 2024 年发电报告');
  const eskomNotice = source('https://www.eskom.co.za/department-of-public-enterprises-eskom-and-the-national-transmission-company-south-africa-announces-commencement-of-trade-by-ntcsa/', 'Eskom · July 2024 transmission notice', '南非国家电力公司 · 2024 年 7 月输电公告');
  const cards = [
    {
      id: 'kengen', country: 'ke', role: 'generation', period: periods.half,
      short: pair('KenGen', '肯尼亚发电公司'),
      action: pair('KenGen supplied electricity to Kenya Power. At Olkaria V, steam from underground spins turbines.',
        '肯尼亚发电公司向肯尼亚电力公司供电。在奥尔卡里亚五号电站，地下蒸汽推动涡轮机。'),
      kind: terms.majority,
      ownership: pair('The Kenyan government held 70% of KenGen’s shares. Private investors held the other 30%.',
        '肯尼亚政府持有这家公司 70% 的股份，其余 30% 由私人投资者持有。'),
      sources: [
        epraTable,
        source('https://www.kengen.co.ke/kengen-pays-ksh-4-3-billion-dividend-to-shareholders-for-2024-promises-strong-growth-in-2025-2/', 'KenGen · ownership disclosure', '肯尼亚发电公司 · 股权公告'),
        source('https://www.kengen.co.ke/our-business/energy-generation/geothermal/', 'KenGen · geothermal plants', '肯尼亚发电公司 · 地热电站')
      ]
    },
    {
      id: 'turkana', country: 'ke', role: 'generation', period: periods.half,
      short: pair('Lake Turkana Wind Power', '图尔卡纳湖风电场'),
      action: pair('Turbines near Lake Turkana generate electricity. Kenya Power buys electricity from the wind farm.',
        '图尔卡纳湖附近的风力机把风能转化为电能。肯尼亚电力公司向这座风电场购电。'),
      kind: terms.independent,
      ownership: pair('The operator describes itself as a private company and an independent power producer.',
        '运营方的资料写明，它是一家私人公司，也是一家独立发电商。'),
      sources: [
        epraTable,
        source('https://ltwp.co.ke/frequently-asked-questions/', 'Wind farm · provider profile', '图尔卡纳湖风电场 · 运营方介绍')
      ]
    },
    {
      id: 'ketraco', country: 'ke', role: 'grid', period: periods.half,
      short: pair('KETRACO', '肯尼亚输电公司'),
      action: pair('KETRACO brought a 120-kilometer high-voltage line into service. Kenya Power also had a transmission role.',
        '肯尼亚输电公司投运了一条 120 公里的高压线路。肯尼亚电力公司也承担部分输电工作。'),
      kind: terms.public,
      ownership: pair('Kenya’s government owns all of KETRACO.', '肯尼亚输电公司由肯尼亚政府全资持有。'),
      sources: [
        source(epra + '#page=18', 'EPRA · transmission section', '肯尼亚能源监管局 · 输电章节'),
        source('https://www.ketraco.co.ke/about-us/our-organization', 'KETRACO · ownership and duties', '肯尼亚输电公司 · 股权和职责')
      ]
    },
    {
      id: 'epra', country: 'ke', role: 'rules', period: periods.year,
      short: pair('EPRA', '肯尼亚能源和石油监管局'),
      action: pair('The Energy and Petroleum Regulatory Authority oversees the sector and licenses electricity providers.',
        '肯尼亚能源和石油监管局监督电力行业，并向电力服务提供者发放许可证。'),
      kind: terms.regulator,
      ownership: pair('A public authority oversees the service.', '监管工作由公共机构承担。'),
      sources: [source('https://www.epra.go.ke/electricity', 'EPRA · electricity and licensing', '肯尼亚能源和石油监管局 · 电力与许可')]
    },
    {
      id: 'azura', country: 'ng', role: 'generation', period: periods.quarter,
      short: pair('Azura-Edo', '阿祖拉—埃多电站'),
      action: pair('Azura-Edo uses gas turbines to generate electricity near Benin City. The regulator’s report lists it as Ihovbor_2.',
        '阿祖拉—埃多电站在贝宁城附近用燃气轮机发电。尼日利亚电力监管报告将它列为 Ihovbor_2。'),
      kind: terms.independent,
      ownership: pair('The World Bank documents this independent project as an example of private investment in power generation.',
        '世界银行的项目资料显示，这座独立电站是私人资本参与发电的一个例子。'),
      sources: [
        source(nerc + '#page=75', 'NERC · Appendix I', '尼日利亚电力监管委员会 · 附录一'),
        source('https://documents1.worldbank.org/curated/en/891271581349536392/pdf/Nigeria-on-the-Move-A-Journey-to-Inclusive-Growth-Moving-Toward-a-Middle-Class-Society.pdf#page=118', 'World Bank · Azura-Edo case', '世界银行 · 阿祖拉—埃多电站案例')
      ]
    },
    {
      id: 'tcn', country: 'ng', role: 'grid', period: periods.quarter,
      short: pair('TCN', '尼日利亚输电公司'),
      action: pair('The Transmission Company of Nigeria carried power from plants to distributors over the national grid.',
        '尼日利亚输电公司通过国家输电网，把发电厂的电力送到配电公司。'),
      kind: terms.public,
      ownership: pair('The federal government owns the Transmission Company of Nigeria.', '尼日利亚输电公司由联邦政府持有。'),
      sources: [
        source(nerc + '#page=29', 'NERC · grid performance', '尼日利亚电力监管委员会 · 电网运行章节'),
        source('https://www.tcn.org.ng/repository/newsletters/Oiplr_15_02_2024-Newsletter.pdf#page=59', 'TCN · ownership in 2024', '尼日利亚输电公司 · 2024 年股权说明')
      ]
    },
    {
      id: 'nerc', country: 'ng', role: 'rules', period: periods.year,
      short: pair('NERC', '尼日利亚电力监管委员会'),
      action: pair('The Nigerian Electricity Regulatory Commission issues licenses in its jurisdiction, including for national transmission.',
        '尼日利亚电力监管委员会在其管辖范围内发放许可证，其中包括国家电网输电许可。'),
      kind: terms.regulator,
      ownership: pair('The public commission regulates the national grid. State regulators can oversee certain activities within their states.',
        '国家电网由这一公共机构监管。各州监管机构可在州内监管部分电力业务。'),
      sources: [source('https://nerc.gov.ng/need-help/services/investor-regulatory-faqs-nigerian-electricity-sector/', 'NERC · licensing duties', '尼日利亚电力监管委员会 · 许可职责')]
    },
    {
      id: 'eskom', country: 'za', role: 'generation', period: periods.year,
      short: pair('Eskom', '南非国家电力公司'),
      action: pair('Eskom operated generating plants in 2024. The CSIR report also tracked contributions from independent renewable producers.',
        '南非国家电力公司在 2024 年经营发电站。南非科学与工业研究理事会也统计了独立可再生能源发电商的贡献。'),
      kind: terms.public,
      ownership: pair('South Africa’s government is the sole shareholder of Eskom.', '南非政府是南非国家电力公司的唯一股东。'),
      sources: [
        csir,
        source('https://www.parliament.gov.za/storage/app/media/Docs/ann_rep/b0de5283-1875-4a8b-a222-2e5b94d418b2.pdf#page=4', 'Eskom · 2024 directors’ report', '南非国家电力公司 · 2024 年董事报告')
      ]
    },
    {
      id: 'jeffreys', country: 'za', role: 'generation', period: periods.year,
      short: pair('Jeffreys Bay Wind Farm', '杰弗里斯湾风电场'),
      action: pair('Sixty turbines at Jeffreys Bay generate electricity. The wind farm supplies the national grid under a contract.',
        '杰弗里斯湾的 60 台风力发电机生产电力。风电场按照合同向国家电网供电。'),
      kind: terms.independent,
      ownership: pair('Globeleq holds the majority stake and operates the wind farm. The project took part in South Africa’s independent producer program.',
        '格洛布莱克公司持有多数股权，并运营风电场。该项目参加了南非的独立发电商计划。'),
      sources: [
        source('https://globeleq.com/power-plants/jeffreys-bay/', 'Globeleq · wind farm profile', '格洛布莱克公司 · 风电场介绍'),
        source('https://globeleq.com/globeleq-inaugurates-south-african-wind-farm/', 'Globeleq · wind farm opening', '格洛布莱克公司 · 风电场落成公告'),
        csir
      ]
    },
    {
      id: 'ntcsa', country: 'za', role: 'grid', period: periods.july,
      short: pair('NTCSA', '南非国家输电公司'),
      action: pair('In July 2024, NTCSA began managing the transmission grid as a separate company within Eskom.',
        '2024 年 7 月，南非国家输电公司开始作为集团内单独运营的公司管理输电网。'),
      kind: terms.public,
      ownership: pair('In this snapshot, Eskom owned all of NTCSA. The government owned Eskom.',
        '在这份记录中，输电公司由南非国家电力公司全资持有，后者由政府持有。'),
      sources: [
        eskomNotice,
        source('https://www.parliament.gov.za/storage/app/media/Docs/ann_rep/b0de5283-1875-4a8b-a222-2e5b94d418b2.pdf#page=4', 'Eskom · 2024 directors’ report', '南非国家电力公司 · 2024 年董事报告')
      ]
    },
    {
      id: 'nersa', country: 'za', role: 'rules', period: periods.july,
      short: pair('NERSA', '南非国家能源监管局'),
      action: pair('The National Energy Regulator of South Africa issued NTCSA’s licenses, including one to manage the transmission grid.',
        '南非国家能源监管局向南非国家输电公司发放许可证，其中一项允许该公司管理输电网。'),
      kind: terms.regulator,
      ownership: pair('NERSA is the public regulator. NTCSA holds the license and operates the grid.',
        '国家能源监管局负责监管。国家输电公司持证运营电网。'),
      sources: [eskomNotice]
    }
  ];

  const previews = {
    ke: {
      generation: pair('KenGen uses geothermal steam at Olkaria. Lake Turkana Wind Power has its own turbines.',
        '肯尼亚发电公司在奥尔卡里亚用地热蒸汽发电。图尔卡纳湖风电场用自己的风力机发电。'),
      grid: pair('KETRACO and Kenya Power both had transmission roles. The lines carry power in bulk.',
        '肯尼亚输电公司和肯尼亚电力公司都承担输电工作。高压线路可以远距离输送大量电力。'),
      rules: pair('Kenya’s EPRA licenses providers. The dotted line shows oversight across the supply chain.',
        '肯尼亚能源监管局向电力服务提供者发放许可证。虚线表示监管涉及供电的各个环节。')
    },
    ng: {
      generation: pair('At Azura-Edo near Benin City, gas turbines generate electricity for the grid.',
        '贝宁城附近的阿祖拉—埃多电站用燃气轮机发电，再把电送入电网。'),
      grid: pair('TCN’s national network carries power from plants to distribution companies.',
        '尼日利亚输电公司的国家输电网把电从发电厂送到配电公司。'),
      rules: pair('Nigeria’s NERC issues licenses for national transmission. The dotted line represents oversight.',
        '尼日利亚电力监管委员会发放国家电网的输电许可。虚线表示监管。')
    },
    za: {
      generation: pair('Eskom generates electricity. Independent producers such as Jeffreys Bay Wind Farm also supply the grid.',
        '南非国家电力公司负责发电。杰弗里斯湾风电场等独立发电商也向电网供电。'),
      grid: pair('NTCSA began operating as a separate transmission company within Eskom’s group in July 2024.',
        '2024 年 7 月起，南非国家输电公司作为南非国家电力公司集团内单独的输电公司运营。'),
      rules: pair('South Africa’s NERSA licensed NTCSA to manage transmission. The dotted line represents oversight.',
        '南非国家能源监管局发放许可，由南非国家输电公司管理输电。虚线表示监管。')
    }
  };

  const deskCopy = {
    pin: pair('Pin to diagram', '放进示意图'),
    unpin: pair('Remove from diagram', '从示意图移除'),
    pinned: {
      generation: pair('Pinned under Generation.', '已收藏到发电一栏。'),
      grid: pair('Pinned under Transmission.', '已收藏到输电一栏。'),
      rules: pair('Pinned under Regulation.', '已收藏到监管一栏。')
    },
    removed: pair('Removed from the diagram. The card is still in the tray.', '已从示意图移除，仍可在资料台查看。'),
    empty: pair('No pinned records for this role yet.', '还没有收藏这项职责的资料。'),
    waiting: pair('To build your own comparison, save a generation and a transmission record for each country.',
      '想整理自己的对照资料，可以为每个国家各收藏一张发电卡和输电卡。'),
    complete: pair('Collection complete. You have both jobs for all three countries.', '收藏完成。三个国家的发电和输电资料都齐了。'),
    varied: pair('You collected independent generators as well as generators with government ownership.', '你收藏的发电资料中，既有独立发电商，也有政府持股的企业。'),
    independent: pair('All your generation records show independent producers. Add KenGen or Eskom to see another ownership arrangement.',
      '你收藏的发电资料都涉及独立发电商。加上肯尼亚发电公司或南非国家电力公司，可以对照另一种股权安排。'),
    pinnedMark: pair('Pinned', '已收藏'),
    hearFailed: pair('Audio is unavailable. The written record and sources are above.', '暂时无法播放。卡片正文和来源都在上方。'),
    hearing: pair('Reading card and sources…', '正在朗读卡片和来源……')
  };

  const decisions = [
    {
      name: pair('Plan-led', '计划主导'),
      route: pair('Public office → local grid → homes and shops', '公共规划部门 → 本地电网 → 家庭和商店'),
      what: pair('The public planning office orders enough solar panels for its supply target.', '公共规划部门确定供电目标，并据此订购太阳能板。'),
      how: pair('The office chooses the site, equipment and public installation team.', '规划部门选定地点、设备和公共施工队。'),
      who: pair('The public plan sets the order in which homes and shops connect.', '公共规划规定家庭和商店接入电网的顺序。'),
      note: pair('In this model, a central office makes the three decisions.', '在这个模型里，三个问题都由中央规划部门决定。')
    },
    {
      name: pair('Mixed', '混合安排'),
      route: pair('Solar company → public utility → homes and shops', '太阳能公司 → 公有电力公司 → 家庭和商店'),
      what: pair('The public utility buys solar electricity under a contract.', '公有电力公司按照合同采购太阳能电力。'),
      how: pair('A company chooses its panels and competes for the contract. The public utility operates the local grid.',
        '企业自行选择太阳能板，并竞争供电合同。公有电力公司运营本地电网。'),
      who: pair('Homes and shops buy electricity under public connection and price rules.', '家庭和商店按照公共接入和定价规则购电。'),
      note: pair('This example combines business decisions, public provision and regulation.', '这个例子里既有企业决策，也有公共供给和监管。')
    },
    {
      name: pair('Market-led', '市场主导'),
      route: pair('Competing suppliers → homes and shops', '相互竞争的供电商 → 家庭和商店'),
      what: pair('Suppliers offer solar electricity where they expect buyers.', '供应商预期哪里有买家，就到哪里出售太阳能电力。'),
      how: pair('Each supplier chooses its equipment and building team.', '各供应商自行选择设备和施工队。'),
      who: pair('Homes and shops choose which offer to buy based on price and service.', '家庭和商店根据价格和服务选择购买哪种供电方案。'),
      note: pair('In this model, offers and prices guide decisions made by buyers and sellers.', '在这个模型里，买卖双方根据供电方案和价格作决定。')
    }
  ];

  const question = (q, options, explain) => ({q, options, answer: 0, explain});
  const questions = [
    question(pair('Steam turns a turbine at Olkaria V. Which job happens there?', '在奥尔卡里亚五号电站，蒸汽推动涡轮机。这属于哪项职责？'),
      [roles.generation, roles.grid, roles.rules, pair('Local distribution', '本地配电')],
      pair('The turbine drives a generator that makes electricity. Transmission lines then carry it over long distances.',
        '涡轮机带动发电机生产电力。之后，高压输电线路把电力送到远处。')),
    question(pair('Which source documents the 120-kilometer line KETRACO brought into service?', '哪份资料记载了肯尼亚输电公司投运的 120 公里线路？'),
      [pair('EPRA’s transmission section', '肯尼亚能源监管报告的输电章节'), pair('CSIR’s South African generation summary', '南非发电报告摘要'),
        pair('NERC’s list of Nigerian power plants', '尼日利亚监管报告的电站名单'), pair('KenGen’s shareholder notice', '肯尼亚发电公司的股权公告')],
      pair('The EPRA transmission section records this line in Kenya. The shareholder notice describes who owns KenGen.',
        '输电章节记载了肯尼亚的这条线路。股权公告说明的是肯尼亚发电公司的股权结构。')),
    question(pair('Which record shows a public body issuing permission to run a grid?', '哪条记录显示公共机构发放了运营电网的许可？'),
      [pair('NERSA issues a license to NTCSA.', '南非国家能源监管局向国家输电公司发放许可证。'),
        pair('KenGen uses steam at Olkaria V.', '肯尼亚发电公司在奥尔卡里亚五号电站利用蒸汽。'),
        pair('TCN carries bulk power.', '尼日利亚输电公司输送大量电力。'),
        pair('Jeffreys Bay turbines supply power.', '杰弗里斯湾的风力发电机供应电力。')],
      pair('Issuing licenses is regulation. The operator named in the license manages transmission.',
        '发放许可证属于监管。许可证上列出的运营公司负责管理输电。')),
    question(pair('How does the Azura-Edo record fit Nigeria’s electricity case?', '阿祖拉—埃多电站的记录说明了尼日利亚电力行业的哪一点？'),
      [pair('Independent generation and public transmission coexist.', '独立发电与公共输电并存。'),
        pair('Every generator is owned by TCN.', '所有发电企业都归尼日利亚输电公司所有。'),
        pair('Azura-Edo writes national licensing rules.', '阿祖拉—埃多电站制定全国的许可规则。'),
        pair('Azura-Edo is a national transmission provider.', '阿祖拉—埃多电站负责国家输电。')],
      pair('Azura-Edo generates electricity as an independent project. The government-owned TCN carried bulk power.',
        '阿祖拉—埃多是一座独立发电站。国有的尼日利亚输电公司承担输电工作。')),
    question(pair('Which pair compares the same role in two countries?', '下面哪一组比较的是两个国家的同一种职责？'),
      [pair('KETRACO and NTCSA carrying bulk power', '肯尼亚输电公司和南非国家输电公司承担输电工作'),
        pair('Lake Turkana Wind Power generating and NERSA licensing', '图尔卡纳湖风电场发电，南非国家能源监管局发放许可'),
        pair('Azura-Edo generating and TCN carrying power', '阿祖拉—埃多电站发电，尼日利亚输电公司送电'),
        pair('EPRA licensing and KenGen generating', '肯尼亚能源监管局发放许可，肯尼亚发电公司发电')],
      pair('KETRACO and NTCSA are transmission providers. Comparing the same job helps us see similarities and differences.',
        '两家公司都承担输电工作。对齐职责，才能更清楚地看出相同点和不同点。')),
    question(pair('Which island decision relies mainly on custom?', '小岛上的哪种决策主要依靠习俗？'),
      [pair('Households share water using rules passed down for generations.', '各户按世代相传的规则分配渠水。'),
        pair('A planning office decides exactly how many panels to install.', '规划部门决定安装多少块太阳能板。'),
        pair('Buyers choose a supplier by comparing prices.', '买家比较价格后选择供电商。'),
        pair('A company wins a solar contract by bidding.', '一家公司通过竞标获得太阳能供电合同。')],
      pair('Custom guides decisions in a traditional economy. Planning offices and competitive bidding use other decision methods.',
        '在传统经济中，习俗是作决定的主要依据。集中规划和竞争投标是另外两种决策方式。')),
    question(pair('A company competes for a contract. A public utility runs the grid. Which model fits?', '企业竞争供电合同，公有电力公司运营电网。这接近哪种安排？'),
      [pair('Mixed', '混合安排'), pair('Pure market', '纯市场模式'), pair('Pure command', '纯计划模式'), pair('Decisions by custom alone', '完全依靠习俗')],
      pair('Businesses take part through competition. The public utility directly provides the grid service.',
        '企业通过竞争参与供电。公有电力公司直接提供电网服务。')),
    question(pair('Which conclusion fits the scope of the evidence?', '哪项结论符合这些资料的范围？'),
      [pair('The records show who did selected electricity jobs in 2024.', '资料说明了 2024 年电力行业的部分职责由谁承担。'),
        pair('The records show who owns every business in each country.', '资料说明了每个国家所有企业的归属。'),
        pair('The records rank the three entire economies.', '资料给三个国家的整体经济排出了名次。'),
        pair('The records describe every household’s electricity supply.', '资料说明了每一个家庭的供电情况。')],
      pair('These records cover selected providers in one sector. Other sectors need their own evidence.',
        '这些资料只涵盖电力行业的一些机构。研究其他行业，需要查阅相应资料。'))
  ];

  const plants = {
    ke: '<path d="M23 64V43h25V32h14v11h11v21zM23 55H13v9M35 39V23m0 0q-9-7-14 0m14 0q4-10 13-8M55 28q-3-8 7-10"/>',
    ng: '<path d="M16 64V48l18-7v8l20-8v23zM61 64V28h9v36M77 64V38h8v26M62 23q-3-8 9-10M23 57h22"/>',
    za: '<path d="M32 65V32m0 0L13 22m19 10l20-17M32 32l3 22M69 65V44m0 0L56 37m13 7l14-10m-14 10l3 14"/>'
  };

  function sceneArt(country) {
    return `<svg viewBox="0 0 350 89" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hill-${country}" x2="0%" y2="100%">
          <stop stop-color="#254a54"/><stop offset="1" stop-color="#142f39"/>
        </linearGradient>
      </defs>
      <path class="stars" d="M22 14h1m45-4h1m20 13h1m16-11h1m16 20h1m31-15h1m44 7h1m37-13h1m10 23h1m47-12h1m21-12h1m25 21h1"/>
      <path class="ridges" d="M0 66L40 47l24 13 31-19 26 25 39-20 31 21 52-16 24 13 27-19 56 8v33H0z"/>
      <path class="terrain" fill="url(#hill-${country})" d="M0 72Q31 57 78 70T157 69T227 72T291 66T350 66v23H0z"/>
      <path class="wire" d="M64 52H307"/>
      <path class="active-wire" d="M68 52H304"/>
      <path class="oversight" d="M27 15V8H315V15M29 9H314" stroke-dasharray="5 6"/>
      <g class="plant">${plants[country]}</g>
      <g class="pylon">
        <path d="M133 73l12-36 13 36m-23-11h20m-14-14h9m-17 4h25M209 73l11-31 11 31m-19-11h16m-18-10h20"/>
      </g>
      <g class="homes"><path d="M238 71V54l6-5 6 5v17zm14 0V50l10-8 10 8v21zm23 0V45h14v26zm17 0V41h15v30zm18 0V49l11-8 11 8v22zm23 0V52h12v19z"/></g>
      <path class="windows" d="M241 57h5v5h-5zm16-3h4v6h-4zm8 0h4v6h-4zm13-4h3v5h-3zm6 0h3v5h-3z"/>
      <path class="windows late" d="M295 47h4v5h-4zm6 0h4v5h-4zm-6 9h4v5h-4zm6 0h4v5h-4zm14-2h4v6h-4zm7 0h4v6h-4zm13 3h4v6h-4z"/>
      <g class="spark"><circle cx="66" cy="52" r="10" opacity=".24"/><circle cx="66" cy="52" r="4"/></g>
    </svg>`;
  }

  const $ = id => document.getElementById(id);
  const countryIds = Object.keys(countries);
  const pins = new Set();
  const selected = {};
  let country = 'ke';
  let layer = 'generation';
  let compareRole = 'grid';
  let deskStatus;
  let hearStatus;
  let speechRequest = 0;
  let dragged = null;

  function addNode(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = Lab.L(text);
    return node;
  }
  function countryCards(code) {
    return cards.filter(card => card.country === code);
  }
  function activeCard() {
    const local = countryCards(country);
    return local.find(card => card.id === selected[country]) || local[0];
  }
  function roleCards(code, role, onlyPinned) {
    return cards.filter(card => card.country === code && card.role === role && (!onlyPinned || pins.has(card.id)));
  }
  function countryComplete(code) {
    return roleCards(code, 'generation', true).length > 0 && roleCards(code, 'grid', true).length > 0;
  }

  function makeCountries() {
    for (const code of countryIds) {
      const scene = addNode('div', 'scene');
      scene.dataset.country = code;
      scene.innerHTML = sceneArt(code);
      const name = addNode('button', 'scene-name', countries[code]);
      name.type = 'button';
      name.dataset.choose = code;
      scene.prepend(name);
      $('grid-scenes').append(scene);
      const tab = addNode('button', '', countries[code]);
      tab.type = 'button';
      tab.dataset.choose = code;
      $('desk-countries').append(tab);
    }
    for (const id of ['grid-scenes', 'desk-countries']) {
      $(id).addEventListener('click', event => {
        const button = event.target.closest('[data-choose]');
        if (!button || button.dataset.choose === country) return;
        selectRecord(button.dataset.choose);
      });
    }
  }
  function renderHero() {
    $('night-stage').dataset.layer = layer;
    $('layer-detail').textContent = Lab.L(previews[country][layer]);
    $('layers').querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.layer === layer);
    });
  }
  function renderCountry() {
    document.querySelectorAll('[data-choose]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.choose === country);
      button.textContent = Lab.L(countries[button.dataset.choose]);
    });
    $('grid-scenes').querySelectorAll('.scene').forEach(scene => {
      scene.classList.toggle('current', scene.dataset.country === country);
    });
    renderHero();
    renderDesk();
  }

  function selectRecord(code, id) {
    country = code;
    if (id) selected[code] = id;
    deskStatus = null;
    clearSpeech();
    renderCountry();
  }

  function recordButton(card, inDiagram = false) {
    const button = addNode('button', inDiagram ? 'diagram-record' : '', card.short);
    button.type = 'button';
    button.dataset.record = card.id;
    button.setAttribute('aria-pressed', card === activeCard());
    if (!inDiagram && pins.has(card.id)) {
      const mark = document.createElement('span');
      mark.className = 'filed-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '✓';
      button.append(mark);
      button.setAttribute('aria-label', Lab.L(pinnedLabel(card)));
    }
    return button;
  }

  function renderDesk() {
    const card = activeCard();
    const focused = document.activeElement;
    const recordId = focused?.dataset.record;
    const group = focused?.closest('#tray-tabs, .slot-records');
    $('tray-tabs').replaceChildren(...countryCards(country).map(item => recordButton(item)));
    $('record-period').textContent = Lab.L(card.period);
    $('record-name').textContent = Lab.L(card.short);
    $('record-role').textContent = Lab.L(roles[card.role]);
    $('record-action').textContent = Lab.L(card.action);
    $('record-owner').textContent = Lab.L(card.ownership);
    $('record').draggable = !pins.has(card.id);
    $('pin-record').textContent = Lab.L(pins.has(card.id) ? deskCopy.unpin : deskCopy.pin);
    $('record-sources').replaceChildren(...card.sources.map(item => {
      const link = addNode('a', '', item.title);
      link.href = item.url;
      link.target = '_blank';
      link.rel = 'noopener';
      return link;
    }));
    document.querySelectorAll('[data-slot]').forEach(slot => {
      const entries = roleCards(country, slot.dataset.slot, true);
      slot.classList.toggle('filled', entries.length > 0);
      slot.querySelector('.slot-records').replaceChildren(...entries.map(item => recordButton(item, true)));
    });
    $('desk-status').textContent = deskStatus ? Lab.L(deskStatus) : '';
    renderSpeech();
    $('file-count').value = countryIds.filter(countryComplete).length + ' / 3';
    if (group && recordId) group.querySelector(`[data-record="${recordId}"]`)?.focus({preventScroll: true});
  }
  function renderCompare() {
    $('compare-layers').querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.compare === compareRole);
    });
    $('comparison').replaceChildren(...countryIds.map(code => {
      const section = addNode('article', 'card compare-case');
      section.append(addNode('h3', '', countries[code]));
      const entries = roleCards(code, compareRole, $('pinned-only').checked);
      if (!entries.length) section.append(addNode('p', 'case-kind', deskCopy.empty));
      for (const card of entries) {
        const item = addNode('div', 'case-record');
        const link = addNode('a', 'source-link case-name', card.short);
        link.href = '#record';
        link.dataset.openRecord = card.id;
        item.append(link, addNode('p', 'case-kind', card.kind), addNode('p', 'case-action', card.action),
          addNode('p', 'case-period', card.period));
        section.append(item);
      }
      return section;
    }));
    const complete = countryIds.every(countryComplete);
    $('brief').classList.toggle('complete', complete);
    $('brief-body').textContent = Lab.L(complete ? deskCopy.complete : deskCopy.waiting);
    const mix = $('brief-mix');
    const publicGenerator = countryIds.some(code => roleCards(code, 'generation', true).some(card => card.kind !== terms.independent));
    mix.hidden = !complete;
    mix.textContent = Lab.L(publicGenerator ? deskCopy.varied : deskCopy.independent);
  }
  function pinRecord(card, pin) {
    if (pin) pins.add(card.id);
    else pins.delete(card.id);
    deskStatus = pin ? deskCopy.pinned[card.role] : deskCopy.removed;
    renderDesk();
    renderCompare();
  }

  function renderDecision() {
    const slider = $('decision-slider');
    const decision = decisions[Number(slider.value)];
    $('island-art').dataset.model = slider.value;
    $('island-route-label').textContent = Lab.L(decision.route);
    $('decision-current').textContent = Lab.L(decision.name);
    slider.setAttribute('aria-valuetext', Lab.L(decision.name));
    for (const field of ['what', 'how', 'who', 'note']) {
      $('decision-' + field).textContent = Lab.L(decision[field]);
    }
  }
  function replay() {
    const scene = $('night-stage');
    scene.classList.remove('lit');
    requestAnimationFrame(() => requestAnimationFrame(() => scene.classList.add('lit')));
  }

  function bind() {
    $('layers').addEventListener('click', event => {
      const button = event.target.closest('button[data-layer]');
      if (!button) return;
      layer = button.dataset.layer;
      renderHero();
    });
    $('replay').addEventListener('click', replay);
    document.querySelector('.evidence-desk').addEventListener('click', event => {
      const button = event.target.closest('button[data-record]');
      if (!button) return;
      selectRecord(country, button.dataset.record);
      if (button.classList.contains('diagram-record')) {
        $('record').focus({preventScroll: true});
        $('record').scrollIntoView({block: 'nearest'});
      }
    });
    $('pin-record').addEventListener('click', () => {
      const card = activeCard();
      pinRecord(card, !pins.has(card.id));
    });
    $('hear').addEventListener('click', speakCard);
    $('record').addEventListener('dragstart', event => {
      dragged = activeCard();
      event.dataTransfer.setData('text/plain', dragged.id);
      event.dataTransfer.effectAllowed = 'move';
      $('record').classList.add('is-dragging');
    });
    $('record').addEventListener('dragend', () => {
      dragged = null;
      $('record').classList.remove('is-dragging');
      $('filing').classList.remove('over');
    });
    const filing = $('filing');
    filing.addEventListener('dragover', event => {
      if (!dragged || dragged.country !== country) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      filing.classList.add('over');
    });
    filing.addEventListener('dragleave', event => {
      if (!filing.contains(event.relatedTarget)) filing.classList.remove('over');
    });
    filing.addEventListener('drop', event => {
      if (!dragged || dragged.country !== country) return;
      event.preventDefault();
      filing.classList.remove('over');
      const card = dragged;
      dragged = null;
      $('record').classList.remove('is-dragging');
      pinRecord(card, true);
    });
    $('compare-layers').addEventListener('click', event => {
      const button = event.target.closest('[data-compare]');
      if (!button) return;
      compareRole = button.dataset.compare;
      renderCompare();
    });
    $('pinned-only').addEventListener('change', renderCompare);
    $('comparison').addEventListener('click', event => {
      const link = event.target.closest('[data-open-record]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const card = cards.find(item => item.id === link.dataset.openRecord);
      selectRecord(card.country, card.id);
      $('record').focus({preventScroll: true});
    });
    $('decision-slider').addEventListener('input', renderDecision);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('seen');
        observer.disconnect();
      }, {threshold: .25});
      observer.observe($('island-art'));
    }
  }

  const accessibleCopy = {
    photo: pair('Steam rising from the Olkaria V geothermal power station in Kenya', '肯尼亚奥尔卡里亚五号地热电站上方升起蒸汽'),
    comparison: pair('Choose the role to compare', '选择要比较的职责'),
    course: pair('Grade 7 Geography · Sub-Saharan Africa (enrichment)', '人教版七年级下册地理 · 撒哈拉以南非洲（拓展）'),
    voice: pair('Read-aloud voice', '朗读声音')
  };
  function pinnedLabel(card) {
    return pair(`${card.short.en} · ${deskCopy.pinnedMark.en}`, `${card.short.zh} · ${deskCopy.pinnedMark.zh}`);
  }

  const speechIntro = pair('Role.', '职责。');
  const speechSources = pair('Sources.', '资料来源。');
  function cardSpeech(card, lang) {
    const stop = lang === 'zh' ? '。' : '. ';
    return [card.short[lang], card.period[lang], speechIntro[lang] + (lang === 'en' ? ' ' : '') + roles[card.role][lang],
      card.action[lang].replace(/[.。]$/, ''), card.ownership[lang].replace(/[.。]$/, ''),
      speechSources[lang] + (lang === 'en' ? ' ' : '') + card.sources.map(item => item.title[lang]).join(stop)
    ].join(stop) + stop.trim();
  }

  function renderSpeech() {
    const copy = hearStatus ? Lab.L(hearStatus) : '';
    if ($('hear-status').textContent !== copy) $('hear-status').textContent = copy;
  }

  function clearSpeech() {
    speechRequest++;
    if (hearStatus === deskCopy.hearing) Lab.stopSpeech();
    hearStatus = null;
    renderSpeech();
  }

  function speakCard() {
    const request = ++speechRequest;
    hearStatus = deskCopy.hearing;
    renderSpeech();
    Lab.unhalt();
    const finish = ok => queueMicrotask(() => {
      if (request !== speechRequest) return;
      hearStatus = ok || Lab.speechHalted() ? null : deskCopy.hearFailed;
      renderSpeech();
    });
    Lab.speak(cardSpeech(activeCard(), Lab.lang), {onend: finish});
    if (!window.speechSynthesis) {
      setTimeout(() => {
        if (hearStatus === deskCopy.hearing && !Lab.speaking()) finish(false);
      }, 2200);
    }
  }

  function prepareQuiz() {
    const quiz = $('grid-quiz');
    Lab.quiz(quiz, questions, {count: questions.length});
    const prompt = quiz.querySelector('.qtext');
    prompt.tabIndex = -1;
    quiz.querySelector('.feedback').setAttribute('role', 'status');
    quiz.addEventListener('click', event => {
      if (event.target.matches('.qnext')) prompt.focus();
      if (event.target.matches('.opt') && event.detail === 0) quiz.querySelector('.qnext').focus();
    });
  }

  function registerReading() {
    const readable = '.grids-hero [data-zh], main [data-zh], .lab-nav .links [data-zh], .lab-footer [data-zh]';
    const staticCopy = Array.from(document.querySelectorAll(readable), node => pair(node.dataset.en ?? node.textContent, node.dataset.zh));
    const title = document.querySelector('.night-intro h1');
    staticCopy.push(pair(title.dataset.enHtml ?? title.innerHTML, title.dataset.zhHtml));
    // Register shared-control labels and hidden details that the crawler may not see.
    const quizControls = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
    const wrongFeedback = questions.map(({options, answer}) =>
      pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh));
    const textPairs = [
      ...staticCopy, pair('CC BY-SA 4.0', 'CC BY-SA 4.0'),
      ...Object.values(countries), ...Object.values(roles), ...Object.values(terms),
      ...Object.values(deskCopy).filter(item => item.en), ...Object.values(deskCopy.pinned), ...Object.values(accessibleCopy),
      ...Object.values(previews).flatMap(Object.values),
      ...decisions.flatMap(({what, how, who, note}) => [what, how, who, note]),
      ...cards.flatMap(card => [card.short, card.action, card.ownership, card.period, ...card.sources.map(item => item.title),
        pair(cardSpeech(card, 'en'), cardSpeech(card, 'zh')),
        pinnedLabel(card)]),
      ...quizControls, ...wrongFeedback
    ];
    const readRows = items => ['en', 'zh'].flatMap(lang =>
      Array.from(new Set(items.map(item => Lab.speechNorm(item[lang])))).map(text => [text, lang]));
    Lab.readAll(() => readRows(textPairs));
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readRows(questions.flatMap(item => [item.q, ...item.options, item.explain])));
    }
  }

  Lab.ready(() => {
    makeCountries();
    bind();
    prepareQuiz();
    registerReading();
    Lab.onLang(() => {
      if (hearStatus === deskCopy.hearing) clearSpeech();
      document.title = `${document.querySelector('.night-intro h1').textContent} · ${Lab.L(Lab.UI.home)}`;
      for (const [selector, copy] of [['.lab-voice', accessibleCopy.voice], ['.lab-theme', Lab.UI.theme]]) {
        const button = document.querySelector(selector);
        if (!button) continue;
        button.title = Lab.L(copy);
        button.setAttribute('aria-label', button.title);
      }
      const course = document.querySelector('.lab-footer > p');
      if (course?.textContent.trim()) course.textContent = Lab.L(accessibleCopy.course);
      $('olkaria-photo').alt = Lab.L(accessibleCopy.photo);
      $('compare-layers').setAttribute('aria-label', Lab.L(accessibleCopy.comparison));
      renderCountry();
      renderCompare();
      renderDecision();
    });
  });
})();
