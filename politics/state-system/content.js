/* Bilingual exhibit content. Source links are next to the corresponding examples. */
const o = (en, zh) => ({en, zh});
const BOX = {
  fund:{ name:o('Fundamental political system','根本政治制度'), clue:o('Only one. It decides how state power is organised.','只有一项：决定国家权力怎样组织和运行。') },
  basic:{ name:o('Basic political systems','基本政治制度'), clue:o('Three: about parties, ethnic regions and local communities.','共三项：分别关于政党、民族地区和基层社区。') },
  econ:{ name:o('Basic economic system','基本经济制度'), clue:o('Three parts: who owns, how income is shared, how the market works.','三个方面：所有制、分配方式、经济体制。') }
};
const ITEMS = {
  npc:{ slot:'fund', short:o('People’s congress system','人民代表大会制度'), tag:o('Fundamental political system','根本政治制度'), name:o('The people’s congress system','人民代表大会制度'), cn:'人民代表大会制度 · Rénmín Dàibiǎo Dàhuì zhìdù', job:o('The people’s congress system is China’s fundamental political system.','人民代表大会制度是我国的根本政治制度。'),
    facts:{ en:['The people elect deputies. Deputies form people’s congresses, the organs of state power.','Congresses form governments, supervisory commissions, courts and procuratorates. These bodies answer to the congresses.','Deputies discuss reports and bills. They can vote, submit motions and raise formal questions.','The textbook links CPC leadership, the people exercising state power, and government under law.'],
            zh:['人民通过民主选举选出代表，组成各级人民代表大会，作为国家权力机关。','国家行政机关、监察机关、审判机关、检察机关都由人民代表大会产生，对它负责，受它监督。','人大代表依法行使审议权、表决权、提案权和质询权。','人民代表大会制度是坚持党的领导、人民当家作主、依法治国有机统一的根本政治制度安排。'] },
    rhyme:o('People → deputies → congress → other state organs.','人民选代表，代表组人大，人大产生其他机关。'),
    mix:o('The NPC is the highest organ of state power. The people’s congress system is the rule that organizes that power.','全国人民代表大会是最高国家权力机关。人民代表大会制度是我国的根本政治制度。') },
  party:{ slot:'basic', short:o('Multi-party cooperation and political consultation led by the CPC','中国共产党领导的多党合作和政治协商制度'), tag:o('Basic political system','基本政治制度'), name:o('Multi-party cooperation and political consultation','中国共产党领导的多党合作和政治协商制度'), cn:'多党合作和政治协商 · duōdǎng hézuò hé zhèngzhì xiéshāng', job:o('Led by the Communist Party of China (CPC); a basic political system of China.','中国共产党领导的多党合作和政治协商制度是我国的一项基本政治制度。'),
    facts:{ en:['The CPC is the governing party. Eight participating parties take part in state affairs.','The textbook calls the participating parties friendly parties. They cooperate with the CPC.','The guiding principles include long-term cooperation, mutual oversight, honesty and sharing in successes and difficulties.','The CPPCC holds consultations, carries out democratic oversight and discusses state affairs.'],
            zh:['中国共产党是执政党，各民主党派是参政党（共八个民主党派）。','中国共产党和各民主党派是通力合作的友党关系，不是反对党、在野党。','基本方针：长期共存、互相监督、肝胆相照、荣辱与共。','中国人民政治协商会议（人民政协）是中国共产党领导的多党合作和政治协商的重要机构，履行政治协商、民主监督、参政议政的职能。'] },
    rhyme:o('The CPC leads and governs; the other parties cooperate and take part.','共产党领导、多党派合作；共产党执政、多党派参政。'),
    mix:o('The CPPCC is an advisory body. The NPC and its Standing Committee exercise state legislative power.','人民政协是协商机构。全国人大及其常委会行使国家立法权。') },
  ethnic:{ slot:'basic', short:o('Regional ethnic autonomy','民族区域自治制度'), tag:o('Basic political system','基本政治制度'), name:o('Regional ethnic autonomy','民族区域自治制度'), cn:'民族区域自治 · mínzú qūyù zìzhì', job:o('Under the unified leadership of the state, areas where minority ethnic groups live in concentrated communities practise regional autonomy.','在国家统一领导下，各少数民族聚居的地方实行区域自治，设立自治机关，行使自治权。'),
    facts:{ en:['China has 56 ethnic groups. The Constitution says all are equal.','Autonomous areas include regions, prefectures and counties. The five regions are Inner Mongolia, Xinjiang, Guangxi, Ningxia and Tibet.','Local congresses and governments exercise autonomy. The congresses can adopt autonomy regulations to fit local conditions.','Every autonomous area is part of the People’s Republic of China.'],
            zh:['我国有56个民族。各民族一律平等。','民族自治地方分自治区、自治州、自治县三级。五个自治区是内蒙古、新疆维吾尔、广西壮族、宁夏回族、西藏自治区。','自治地方的人大和人民政府依法行使自治权。自治地方的人大可以依法制定自治条例和单行条例。','各民族自治地方都是中华人民共和国不可分离的部分。'] },
    rhyme:o('One country, united leadership, local self-rule.','统一领导是前提，聚居地方行自治。'),
    mix:o('Regional autonomy means exercising local powers defined by law, under the state’s unified leadership.','民族区域自治是在国家统一领导下，依法行使自治权。') },
  grass:{ slot:'basic', short:o('Community-level self-governance','基层群众自治制度'), tag:o('Basic political system','基本政治制度'), name:o('Community-level self-governance','基层群众自治制度'), cn:'基层群众自治 · jīcéng qúnzhòng zìzhì', job:o('People in villages and city neighbourhoods run their own community affairs.','人民群众在城乡基层直接行使民主权利，管理基层公共事务和公益事业。'),
    facts:{ en:['Villagers’ committees and urban residents’ committees are community organizations.','Local people elect committee members. Villagers vote directly for their village committee.','Local people manage their affairs, serve their community and oversee the work.','Typical jobs include resolving disputes, improving public hygiene and discussing use of collective funds.'],
            zh:['村民委员会和居民委员会是基层群众性自治组织。','委员会成员由村民或居民依法选举产生。村委会由村民直接选举。','实行自我管理、自我教育、自我服务、自我监督。开展民主选举、民主协商、民主决策、民主管理、民主监督。','例如，调解邻里纠纷、维护公共卫生、讨论集体资金的用途。'] },
    rhyme:o('Our own affairs: we discuss, we decide, we do.','自己的事情自己议、自己定、自己办。'),
    mix:o('A village or residents’ committee is an organization for community self-governance.','村委会、居委会是基层群众性自治组织。') },
  own:{ slot:'econ', short:o('Public ownership as the mainstay, other ownership alongside','公有制为主体、多种所有制经济共同发展'), tag:o('Basic economic system · ownership','基本经济制度 · 所有制'), name:o('Public ownership as the mainstay','公有制为主体、多种所有制经济共同发展'), cn:'公有制为主体 · gōngyǒuzhì wéi zhǔtǐ', job:o('Public ownership is the mainstay, and different kinds of ownership grow side by side.','公有制为主体、多种所有制经济共同发展。'),
    facts:{ en:['Public sector: the state-owned economy, the collective economy, and the state or collective shares in mixed companies.','The state-owned economy is the “leading force” of the national economy.','Non-public sector: individual businesses, private companies, foreign-invested companies — an important part of the socialist market economy.','“Two unswervinglys”: strengthen the public sector; encourage, support and guide the non-public sector.'],
            zh:['公有制经济包括国有经济、集体经济，以及混合所有制经济中的国有成分和集体成分。','国有经济是国民经济的主导力量。','非公有制经济包括个体经济、私营经济、外资经济等，是社会主义市场经济的重要组成部分。','坚持“两个毫不动摇”：毫不动摇巩固和发展公有制经济，毫不动摇鼓励、支持、引导非公有制经济发展。'] },
    rhyme:o('Public: the mainstay. State-owned: the leading force.','公有制是主体，国有经济是主导。'),
    mix:o('“Mainstay” is not “the only one”. Both sectors are protected by the Constitution.','“主体”不是“唯一”；公有制经济和非公有制经济都受宪法保护。') },
  dist:{ slot:'econ', short:o('Pay according to work as the main form, other forms alongside','按劳分配为主体、多种分配方式并存'), tag:o('Basic economic system · distribution','基本经济制度 · 分配'), name:o('Distribution according to work as the main form','按劳分配为主体、多种分配方式并存'), cn:'按劳分配 · àn láo fēnpèi', job:o('Pay according to work is the main form; other forms of distribution exist beside it.','按劳分配为主体、多种分配方式并存。'),
    facts:{ en:['According to work: more work, more pay; less work, less pay.','Other forms: income from the “factors of production” someone contributes — labour, capital, land, knowledge, technology, management, data.','The goal the textbook names: common prosperity for all the people, step by step.'],
            zh:['按劳分配：多劳多得，少劳少得。','多种分配方式：劳动、资本、土地、知识、技术、管理、数据等生产要素按贡献参与分配。','目标：促进社会公平正义，逐步实现全体人民共同富裕。'] },
    rhyme:o('Mostly by work, also by what you contribute.','按劳分配为主体，生产要素也参与。'),
    mix:o('Common prosperity does not mean everyone gets exactly the same, or gets rich at the same moment.','共同富裕不是平均主义，也不是所有人同时、同等富裕。') },
  market:{ slot:'econ', short:o('Socialist market economy','社会主义市场经济体制'), tag:o('Basic economic system · market','基本经济制度 · 经济体制'), name:o('The socialist market economy','社会主义市场经济体制'), cn:'社会主义市场经济 · shèhuìzhǔyì shìchǎng jīngjì', job:o('It joins the socialist system with a market economy.','社会主义市场经济体制把社会主义制度和市场经济有机结合起来。'),
    facts:{ en:['The market plays the decisive role in deciding where resources go.','The government also plays its role — planning, regulating, keeping competition fair.','“The state practises a socialist market economy” has been in the Constitution since 1993.'],
            zh:['使市场在资源配置中起决定性作用。','更好发挥政府作用：科学的宏观调控、有效的政府治理。','1993年宪法修正案写入“国家实行社会主义市场经济”。'] },
    rhyme:o('The market decides; the government guides.','市场起决定性作用，政府更好发挥作用。'),
    mix:o('“Decisive role of the market” does not mean no role for the government — both hands are used.','市场起决定性作用，不等于不要政府；“看不见的手”和“看得见的手”都要用好。') }
};
const FLOW = [
  { name:o('The people','人民'), verb:o('Hold state power','国家权力的来源'),
    text:o('China’s Constitution says that all state power belongs to the people. People exercise it through their elected congresses.','宪法规定，国家的一切权力属于人民。人民通过各级人民代表大会行使国家权力。') },
  { name:o('Deputies','人大代表'), verb:o('Elected to represent the people','依法选举产生'),
    text:o('Voters elect county and township deputies directly. Higher levels generally use indirect elections through the congresses below them. Deputies are answerable to those who elect them.','县、乡两级人大代表由选民直接选举。县级以上一般由下一级人大选举。代表对选民或原选举单位负责，并受其监督。') },
  { name:o('People’s congresses','人民代表大会'), verb:o('Deputies form congresses','人大代表组成各级人大'),
    text:o('Deputies form congresses from township to national level. The NPC is the highest organ of state power. Congresses act within their legal powers, such as deciding major matters.','人大代表组成从乡镇到全国的各级人大。全国人大是最高国家权力机关。各级人大依法行使职权，如决定重大事项。') },
  { name:o('Other state organs','其他国家机关'), verb:o('Congresses form these bodies','人民代表大会产生'),
    text:o('People’s congresses form the government, supervisory commission, court and procuratorate at their level. Each body has duties defined by law. Procuratorates carry out public prosecution and legal supervision.','人大产生本级行政、监察、审判和检察机关。它们依照法律各司其职。检察机关依法提起公诉、开展法律监督。') },
  { name:o('Oversight','人大监督'), verb:o('State organs answer to congresses','国家机关对人大负责'),
    text:o('Other state organs answer to the congresses and are supervised by them. Deputies can review work, vote, submit motions and raise formal questions. The Constitution calls the organizing principle democratic centralism.','这些国家机关对人大负责，受人大监督。代表可以依法审议、表决、提出议案和质询。宪法规定，国家机构实行民主集中制。') }
];

const WORKED = {
  npc:o('In 2015, NPC deputies heard and reviewed the government work report. The NPC then voted to approve it.','2015年，全国人大代表听取和审议政府工作报告。大会随后表决批准报告。'),
  party:o('A member of the Chinese People’s Political Consultative Conference (CPPCC) may study school food safety. The member can then submit a proposal.','中国人民政治协商会议简称人民政协。政协委员可以调研学校食品安全并提出提案。'),
  ethnic:o('Shilin in Yunnan is an autonomous county. Its people’s congress can adopt local autonomy regulations through the legal approval process.','云南石林是自治县。自治县人大可以依法制定自治条例，并按程序报批。'),
  grass:o('Xipu Village has a villagers’ committee. Villagers can discuss a road repair and elect the committee directly.','西浦村设有村民委员会。村民可以商议修路，并直接选举村委会成员。'),
  own:o('State Grid belongs to the state. The owner places it in the public sector.','国家电网归国家所有，因此属于公有制经济。'),
  dist:o('In a collective workshop, pay can reflect the amount and quality of work. Income may also come from contributing technology.','在集体作坊，劳动报酬可以按劳动的数量和质量分配。技术成果也可以带来收入。'),
  market:o('A noodle shop orders ingredients based on demand. Food safety rules still apply to the shop.','面馆根据顾客需求订购食材。政府依法监督食品安全。')
};

const OWNERS = [
  { shape:'⚡', name:o('State Grid','国家电网'), owner:o('The state owns the company.','公司归国家所有。'), sector:1 },
  { shape:'🍜', name:o('A family noodle shop','家庭面馆'), owner:o('A family owns and runs the shop.','面馆由一家人所有并经营。'), sector:0 },
  { shape:'🍃', name:o('A village tea cooperative','村集体茶叶合作社'), owner:o('The village owns the cooperative collectively.','合作社归村集体所有。'), sector:1 },
  { shape:'📱', name:o('A phone maker','手机制造企业'), owner:o('Private entrepreneurs own the company.','公司归民营企业家所有。'), sector:0 },
  { shape:'🚄', name:o('The national railway group','国家铁路集团'), owner:o('The state owns the group that runs the high-speed trains.','运营高铁的国家铁路集团归国家所有。'), sector:1 },
  { shape:'🚗', name:o('A car factory','汽车工厂'), owner:o('A foreign company owns the entire factory.','这家工厂由外国公司独资经营。'), sector:0 },
  { shape:'◐', name:o('The state’s shares in a mixed company','混合所有制企业中的国有股份'), owner:o('The state and private investors hold shares. Follow the state’s share here.','国家和民营投资者分别持股。这里看的是国有股份。'), sector:1 }
];

const STORIES = [
  {
    label:o('Village hall','村民会议'), title:o('A road or a reading room','先修路还是先建阅览室'),
    story:o('Qingshan villagers have money to spend together. They meet, discuss repairs and vote. Next month they elect a villagers’ committee.','青山村有一笔集体资金。村民开会商议，投票决定先修路还是先建阅览室。下个月，他们选举村委会。'),
    path:[o('Villagers','村民'),o('Discuss and vote','讨论并表决'),o('Village affairs','本村公共事务')],
    system:'grass',
    reason:o('The villagers decide a local matter directly. Their elected committee is a self-governing organization. The township is the lowest level of government.','村民直接商议并决定本村事务。村委会是基层群众性自治组织。乡镇人民政府是最基层的人民政府。')
  },
  {
    label:o('School kitchen','学校食堂'), title:o('A doctor’s school-meal proposal','医生提交食堂安全提案'),
    story:o('Before a school-meal safety decision, the CPC invites the other parties to give their views. A doctor in the CPPCC submits a proposal.','在校园食品安全决策出台前，中共听取各民主党派的意见。一位医生政协委员提交了关于食堂安全的提案。'),
    path:[o('CPPCC member','政协委员'),o('Submits a proposal','提交提案'),o('Advice before a decision','决策前建言')],
    system:'party',
    reason:o('The proposal gives advice before a decision. The CPC is the governing party. The eight other parties participate in state affairs and cooperate with it.','委员在决策前提出建议。中国共产党是执政党。八个民主党派是参政党，与中国共产党合作共事。')
  },
  {
    label:o('County congress','县人民代表大会'), title:o('Deputy Zhang brings in local views','张代表反映居民意见'),
    story:o('Local voters elect nurse Zhang to their county congress. She gathers views on hospital waits and joins other deputies in submitting a motion. She votes on the county government’s work report.','选民选举护士张阿姨为县人大代表。她收集医院排队问题的意见，并与其他代表联名提出议案。她还表决县政府工作报告。'),
    path:[o('Voters','选民'),o('Elect Deputy Zhang','选举张代表'),o('County congress','县人民代表大会')],
    system:'npc',
    reason:o('Zhang takes part in the county organ of state power. She is accountable to her voters. The county government answers to the congress.','张代表在县级国家权力机关履职。她对选民负责，受选民监督。县政府对县人大负责。')
  },
  {
    label:o('Autonomous prefecture','自治州'), title:o('A street sign in two scripts','写着两种文字的路牌'),
    story:o('An autonomous prefecture uses two scripts on road signs. Its congress adopts a local rule to protect a traditional festival.','某自治州的路牌用了两种文字。州人大依法制定单行条例，保护当地传统节日。'),
    path:[o('Autonomous prefecture','自治州'),o('Congress adopts a local rule','人大制定单行条例'),o('Traditional festival','传统节日')],
    system:'ethnic',
    reason:o('The local congress makes a rule suited to local customs, subject to approval under law. The area is part of China.','自治州人大可以根据当地民族特点制定条例，并依法报批。民族自治地方是我国的一部分。')
  }
];
/* ===== Real photos (Wikimedia Commons, free licences) ===== */
const PHOTOS = [
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/The_Third_Session_of_the_12th_National_People%27s_Congress_open_20150305.jpg/960px-The_Third_Session_of_the_12th_National_People%27s_Congress_open_20150305.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'The people’s congress system: an NPC session opens in the Great Hall of the People (2015).', zh:'人民代表大会制度：2015年，第十二届全国人大第三次会议在人民大会堂开幕。', kind:{en:'NPC session',zh:'人大会议'}, credit:'Dong Fang', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:The_Third_Session_of_the_12th_National_People%27s_Congress_open_20150305.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/National_Committee_of_CPPCC%2C_north_gate_%2820220217151531%29.jpg/960px-National_Committee_of_CPPCC%2C_north_gate_%2820220217151531%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Political consultation: the offices of the CPPCC National Committee in Beijing.', zh:'政治协商：位于北京的中国人民政治协商会议全国委员会机关。', kind:{en:'CPPCC',zh:'人民政协'}, credit:'N509FZ', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:National_Committee_of_CPPCC,_north_gate_(20220217151531).jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/%E8%A5%BF%E6%B5%A6%E6%9D%91%E6%B0%91%E5%A7%94%E5%91%98%E4%BC%9A.jpg/960px-%E8%A5%BF%E6%B5%A6%E6%9D%91%E6%B0%91%E5%A7%94%E5%91%98%E4%BC%9A.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Community self-governance in the countryside: the villagers’ committee of Xipu Village, Fujian.', zh:'基层群众自治（农村）：福建省寿宁县西浦村村民委员会。', kind:{en:'Villagers’ committee',zh:'村民委员会'}, credit:'FradonStar', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:%E8%A5%BF%E6%B5%A6%E6%9D%91%E6%B0%91%E5%A7%94%E5%91%98%E4%BC%9A.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Potala_Palace_in_Lhasa%2C_Tibet.jpg/960px-Potala_Palace_in_Lhasa%2C_Tibet.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Regional ethnic autonomy: Lhasa, capital of the Tibet Autonomous Region — one of China’s five autonomous regions.', zh:'民族区域自治：西藏自治区首府拉萨。西藏是我国五个自治区之一。', kind:{en:'Autonomous region',zh:'自治区'}, credit:'Jan Kranendonk (https://www.jankranendonk.nl)', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:Potala_Palace_in_Lhasa,_Tibet.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/South_entrance_of_State_Grid_headquarters_%2820230905152018%29.jpg/960px-South_entrance_of_State_Grid_headquarters_%2820230905152018%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Public sector: the headquarters of State Grid, a state-owned power company.', zh:'公有制经济：国有企业国家电网公司总部。', kind:{en:'State-owned company',zh:'国有企业'}, credit:'N509FZ', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:South_entrance_of_State_Grid_headquarters_(20230905152018).jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Skyline_in_Shenzhen_%2820250327%29.jpg/960px-Skyline_in_Shenzhen_%2820250327%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'A market economy at work: Shenzhen, home to many private technology companies.', zh:'社会主义市场经济的活力：深圳，众多民营科技企业在这里成长。', kind:{en:'City',zh:'城市'}, credit:'Fumikas Sagisavas', license:'CC0', page:'https://commons.wikimedia.org/wiki/File:Skyline_in_Shenzhen_(20250327).jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/%E6%98%8C%E5%AE%81%E5%8E%BF%E5%8D%9A%E7%89%A9%E9%A6%86-%E5%85%B1%E5%92%8C%E5%9B%BD-%E4%BA%91%E5%8D%97%E7%9C%81%E4%BA%BA%E5%A4%A7%E4%BB%A3%E8%A1%A8%E5%BD%93%E9%80%89%E8%AF%81%E4%B9%A6.jpg/960px-%E6%98%8C%E5%AE%81%E5%8E%BF%E5%8D%9A%E7%89%A9%E9%A6%86-%E5%85%B1%E5%92%8C%E5%9B%BD-%E4%BA%91%E5%8D%97%E7%9C%81%E4%BA%BA%E5%A4%A7%E4%BB%A3%E8%A1%A8%E5%BD%93%E9%80%89%E8%AF%81%E4%B9%A6.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'A 1954 certificate of election for a deputy to the Yunnan Provincial People’s Congress, now in the Changning County Museum. The people’s congress system was set up across China in 1954.', zh:'昌宁县博物馆收藏的1954年云南省人民代表大会代表当选证书。1954年，人民代表大会制度在全国建立起来。', kind:{en:'Museum object',zh:'馆藏文物'}, credit:'瑞丽江的河水', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:%E6%98%8C%E5%AE%81%E5%8E%BF%E5%8D%9A%E7%89%A9%E9%A6%86-%E5%85%B1%E5%92%8C%E5%9B%BD-%E4%BA%91%E5%8D%97%E7%9C%81%E4%BA%BA%E5%A4%A7%E4%BB%A3%E8%A1%A8%E5%BD%93%E9%80%89%E8%AF%81%E4%B9%A6.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/1956%E5%B9%B4%E8%B7%AF%E5%8D%97%E5%BD%9D%E6%97%8F%E8%87%AA%E6%B2%BB%E5%8E%BF%E6%88%90%E7%AB%8B%E5%A4%A7%E4%BC%9A%E4%BA%BA%E5%A4%A7%E4%BB%A3%E8%A1%A8%E5%90%88%E5%BD%B1.jpg/960px-1956%E5%B9%B4%E8%B7%AF%E5%8D%97%E5%BD%9D%E6%97%8F%E8%87%AA%E6%B2%BB%E5%8E%BF%E6%88%90%E7%AB%8B%E5%A4%A7%E4%BC%9A%E4%BA%BA%E5%A4%A7%E4%BB%A3%E8%A1%A8%E5%90%88%E5%BD%B1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'1956: people’s congress deputies at the founding of the Lunan Yi Autonomous County (today Shilin Yi Autonomous County, Yunnan). Autonomous areas exist at three levels: regions, prefectures and counties.', zh:'1956年路南彝族自治县（今云南石林彝族自治县）成立大会的人大代表合影。民族自治地方分为自治区、自治州、自治县三级。', kind:{en:'Historic photo, 1956',zh:'历史照片 · 1956'}, credit:'Unknown author', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:1956%E5%B9%B4%E8%B7%AF%E5%8D%97%E5%BD%9D%E6%97%8F%E8%87%AA%E6%B2%BB%E5%8E%BF%E6%88%90%E7%AB%8B%E5%A4%A7%E4%BC%9A%E4%BA%BA%E5%A4%A7%E4%BB%A3%E8%A1%A8%E5%90%88%E5%BD%B1.jpg' },
  { type:'youtube', yt:'Hy92EUERAG4', en:'Follow how a suggestion can go from a community to people’s congress deputies (English).', zh:'看看基层群众的建议怎样反映到人大代表那里（英语）。', kind:{en:'Video',zh:'视频'}, credit:'CGTN (YouTube)', license:'YouTube' },
  { type:'youtube', yt:'eQz5R6ighW0', en:'Watch how CPPCC participants exchange views and put forward proposals (English).', zh:'看看政协委员怎样交流意见、提出建议（英语）。', kind:{en:'Video',zh:'视频'}, credit:'CGTN (YouTube)', license:'YouTube' }
];

/* ===== Quiz ===== */
const QUIZ = [
  {q:o('China’s fundamental political system is…','我国的根本政治制度是'), options:[o('the people’s congress system','人民代表大会制度'),o('regional ethnic autonomy','民族区域自治制度'),o('community-level self-governance','基层群众自治制度'),o('multi-party cooperation and political consultation','多党合作和政治协商制度')], answer:0},
  {q:o('In China’s party system, the Communist Party of China and the eight other parties are, in that order…','在我国的政党制度中，中国共产党和各民主党派分别是'), options:[o('the governing party; participating parties','执政党；参政党'),o('the governing party; opposition parties','执政党；反对党'),o('a participating party; governing parties','参政党；执政党'),o('the governing party; out-of-office parties','执政党；在野党')], answer:0},
  {q:o('The main body for multi-party cooperation and political consultation is…','中国共产党领导的多党合作和政治协商的重要机构是'), options:[o('the Chinese People’s Political Consultative Conference (CPPCC)','中国人民政治协商会议'),o('the National People’s Congress','全国人民代表大会'),o('the State Council','国务院'),o('the villagers’ committee','村民委员会')], answer:0, explain:o('The CPPCC consults and advises; it is not a state organ.','人民政协履行政治协商、民主监督、参政议政的职能；它不是国家机关。')},
  {q:o('How many autonomous regions does China have?','我国共有几个自治区？'), options:[o('5','5个'),o('4','4个'),o('23','23个'),o('56','56个')], answer:0, explain:o('Inner Mongolia, Xinjiang, Guangxi, Ningxia and Tibet. (56 is the number of ethnic groups.)','内蒙古、新疆维吾尔、广西壮族、宁夏回族、西藏自治区。（56是民族的数量。）')},
  {q:o('Villagers’ committees and residents’ committees are…','村民委员会和居民委员会是'), options:[o('self-governing organisations of local people','基层群众性自治组织'),o('the lowest level of government','最基层的人民政府'),o('organs of state power','国家权力机关'),o('branches of the courts','人民法院的派出机构')], answer:0},
  {q:o('In China’s economy the “mainstay” is ___ and the “leading force” is ___.','在我国国民经济中，占“主体”地位的是___，起“主导”作用的是___。'), options:[o('public ownership; the state-owned economy','公有制经济；国有经济'),o('the state-owned economy; public ownership','国有经济；公有制经济'),o('the private economy; the foreign-invested economy','私营经济；外资经济'),o('the collective economy; the individual economy','集体经济；个体经济')], answer:0},
  {q:o('Which belongs to the non-public sector?','下列属于非公有制经济的是'), options:[o('A family-run corner shop','个体经营的小卖部'),o('A state-owned bank','国有银行'),o('A village collective farm','村集体农场'),o('The state’s shares in a mixed company','混合所有制企业中的国有成分')], answer:0},
  {q:o('China’s system of distribution is: ___ as the main form, with other forms alongside.','我国的分配制度是：___为主体、多种分配方式并存。'), options:[o('pay according to work','按劳分配'),o('pay according to need','按需分配'),o('pay according to capital','按资分配'),o('equal shares for everyone','平均分配')], answer:0},
  {q:o('Source: Each March, about 3,000 deputies from across China — farmers, workers, teachers, doctors, officials — meet in Beijing to hear and vote on the government’s work report and to pass laws. This shows that…','材料：每年3月，来自全国各地各行各业的近3000名全国人大代表齐聚北京，听取和审议政府工作报告，审议并表决法律草案。这说明'), options:[o('the people exercise state power through the people’s congresses','人民通过人民代表大会行使国家权力'),o('every citizen votes directly on every law','每个公民都直接表决每一部法律'),o('the deputies answer to the government','人大代表对政府负责'),o('the NPC is a consultative body','全国人大是协商机构')], answer:0},
  {q:o('Source: A city’s CPPCC members visit schools, then hand the city leaders a proposal for safer school buses; the leaders study it before deciding. This reflects…','材料：某市政协委员深入学校调研后，向市领导提交了改善校车安全的提案，有关部门在决策前认真研究采纳。这体现了'), options:[o('political consultation and taking part in discussing state affairs','人民政协履行政治协商、参政议政的职能'),o('the CPPCC making laws','人民政协行使立法权'),o('villagers’ self-governance','村民自治'),o('regional ethnic autonomy','民族区域自治')], answer:0},
  {q:o('“The market plays the decisive role in allocating resources, and the government plays its role better.” This describes…','“使市场在资源配置中起决定性作用，更好发挥政府作用。”这描述的是'), options:[o('the socialist market economy','社会主义市场经济体制'),o('the people’s congress system','人民代表大会制度'),o('distribution according to work','按劳分配'),o('regional ethnic autonomy','民族区域自治制度')], answer:0},
  {q:o('Which statement about regional ethnic autonomy is correct?','下列关于民族区域自治制度的说法，正确的是'), options:[o('It is practised under the unified leadership of the state','它在国家统一领导下实行'),o('Autonomous areas are independent countries','民族自治地方是独立的国家'),o('It applies to every province','所有省份都实行'),o('Only one ethnic group may live in an autonomous area','自治地方只能居住一个民族')], answer:0}
];

/* ===== Sort ===== */
const SORT = {
  bins:[{id:'f',en:'Fundamental political system',zh:'根本政治制度'},{id:'b',en:'Basic political systems',zh:'基本政治制度'},{id:'e',en:'Basic economic system',zh:'基本经济制度'}],
  items:[
    {en:'The people’s congress system',zh:'人民代表大会制度',bin:'f'},
    {en:'People elect deputies, who form the organs of state power',zh:'人民选举代表，组成国家权力机关',bin:'f'},
    {en:'Multi-party cooperation and political consultation',zh:'中国共产党领导的多党合作和政治协商制度',bin:'b'},
    {en:'Regional ethnic autonomy',zh:'民族区域自治制度',bin:'b'},
    {en:'Community-level self-governance',zh:'基层群众自治制度',bin:'b'},
    {en:'Villagers elect their villagers’ committee',zh:'村民选举村民委员会',bin:'b'},
    {en:'Public ownership as the mainstay',zh:'公有制为主体、多种所有制经济共同发展',bin:'e'},
    {en:'Pay according to work as the main form',zh:'按劳分配为主体、多种分配方式并存',bin:'e'},
    {en:'The socialist market economy',zh:'社会主义市场经济体制',bin:'e'},
    {en:'Encouraging and guiding the non-public sector',zh:'鼓励、支持、引导非公有制经济发展',bin:'e'}
  ]
};

