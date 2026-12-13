/* Bilingual exhibit copy. The lesson links to the primary sources beside each exhibit. */
const pair = (en, zh) => ({ en, zh });

const LAW = [
  {
    label: pair('Draft', '起草'),
    actor: pair('NPC Standing Committee', '全国人大常委会'),
    title: pair('Drafting the Civil Code', '起草《民法典》'),
    text: [
      pair('The Standing Committee organised years of drafting. It is the NPC’s permanent body.', '全国人大常委会组织编纂，历时数年。它是全国人大的常设机关。'),
      pair('It published drafts for public comment. It submitted the full draft to the NPC in May 2020.', '草案多次公开征求意见。2020年5月，草案提请全国人大审议。'),
    ],
  },
  {
    label: pair('Debate', '审议'),
    actor: pair('NPC deputies', '全国人大代表'),
    title: pair('Deputies review the wording', '代表审议草案条文'),
    text: [
      pair('Nearly 3,000 deputies reviewed the draft in their delegations. Deputies are elected representatives.', '近3000名全国人大代表分代表团审议草案。人大代表经选举产生。'),
      pair('Deliberation means examining and discussing a proposal. The text was revised based on deputies’ feedback.', '审议是审查并讨论议案。草案根据代表意见进一步修改。'),
    ],
  },
  {
    label: pair('Vote', '表决'),
    actor: pair('National People’s Congress', '全国人民代表大会'),
    title: pair('28 May 2020 · The Civil Code passes', '2020年5月28日｜民法典通过'),
    text: [
      pair('The Civil Code passed with 2,879 votes in favour, 2 against and 5 abstentions.', '民法典表决通过。2879票赞成，2票反对，5票弃权。'),
      pair('More than half of all NPC deputies must vote in favour for the NPC to pass a law.', '全国人大通过法律，须获全体代表过半数赞成。'),
      pair('Passing laws exercises legislative power. The NPC and its Standing Committee share this lawmaking power.', '表决通过法律是在行使立法权。全国人大及其常委会行使国家立法权。'),
    ],
  },
  {
    label: pair('Publish', '公布'),
    actor: pair('President of China', '中华人民共和国主席'),
    title: pair('Presidential Order No. 45', '第四十五号主席令'),
    text: [
      pair('The President signed the order on 28 May 2020. It gave the date the law would take effect.', '国家主席于2020年5月28日签署主席令。主席令写明法律的施行日期。'),
      pair('Promulgate means officially publish. The President promulgates laws under decisions of the NPC or its Standing Committee.', '公布就是向社会正式发布。国家主席根据全国人大及其常委会的决定公布法律。'),
    ],
  },
  {
    label: pair('In force', '施行'),
    actor: pair('Governments, courts and procuratorates', '人民政府、人民法院、人民检察院'),
    title: pair('1 January 2021 · The law takes effect', '2021年1月1日｜民法典施行'),
    text: [
      pair('Government offices apply the Code when registering marriages or property. Courts use it to resolve contract or privacy disputes.', '政府办理婚姻和不动产登记，法院审理合同或隐私权纠纷，都可以用到民法典。'),
      pair('People’s procuratorates oversee whether civil lawsuits follow the law.', '人民检察院对民事诉讼活动实行法律监督。'),
    ],
  },
];

const ORGANS = {
  npc: {
    name: pair('National People’s Congress', '全国人民代表大会'),
    role: pair('Highest organ of state power', '最高国家权力机关'),
    pinyin: 'Quánguó Rénmín Dàibiǎo Dàhuì',
    facts: [
      pair('Legislation. It amends the Constitution and makes or amends basic laws, such as the Civil Code.', '立法权。修改宪法，制定和修改基本法律，例如民法典。'),
      pair('Major decisions. It approves national plans and budgets.', '决定权。审查和批准国民经济和社会发展计划、国家预算。'),
      pair('Appointments and removals. It chooses top state officials and may remove them.', '任免权。选举、决定和罢免国家机关领导人员。'),
      pair('Oversight. It supervises the Constitution’s implementation and the work of other organs.', '监督权。监督宪法的实施和其他国家机关的工作。'),
      pair('Its term is five years. It meets annually. Its Standing Committee is its permanent body.', '全国人大每届任期五年，每年举行一次会议。全国人大常委会是它的常设机关。'),
      pair('Local people’s congresses exercise state power locally. The Chinese People’s Political Consultative Conference (CPPCC) serves an advisory role.', '地方各级人大是地方国家权力机关。中国人民政治协商会议履行政治协商等职能。'),
    ],
  },
  president: {
    name: pair('President of China', '中华人民共和国主席'),
    role: pair('Represents the state', '对内对外代表国家'),
    pinyin: 'Guójiā Zhǔxí',
    facts: [
      pair('The NPC elects the President and Vice President. The President represents China in state affairs.', '全国人大选举中华人民共和国主席和副主席。国家主席代表中华人民共和国进行国事活动。'),
      pair('Under NPC or Standing Committee decisions, the President promulgates laws and appoints or removes State Council members.', '国家主席根据全国人大及其常委会的决定公布法律，任免国务院组成人员。'),
      pair('These duties also include granting honours and special pardons, declaring emergencies and war, and issuing mobilisation orders.', '这些职权还包括授予勋章和荣誉称号、发布特赦令、宣布紧急状态和战争状态、发布动员令。'),
      pair('The President receives foreign diplomatic envoys and makes state visits.', '国家主席接受外国使节，也代表国家出访。'),
    ],
  },
  council: {
    name: pair('State Council', '国务院'),
    role: pair('Highest administrative organ', '最高国家行政机关'),
    pinyin: 'Guówùyuàn',
    facts: [
      pair('The State Council is the Central People’s Government. It carries out decisions of the highest organ of state power.', '国务院即中央人民政府，是最高国家权力机关的执行机关。'),
      pair('The Premier leads its work. The State Council adopts administrative regulations under the Constitution and laws.', '国务院实行总理负责制。国务院根据宪法和法律制定行政法规。'),
      pair('Administrative organs carry out laws and manage public affairs, such as education, health, science, transport and the environment.', '行政机关执行法律，管理教育、卫生、科技、交通、生态环境等公共事务。'),
      pair('Local people’s governments carry out their congresses’ decisions. All come under the State Council’s unified leadership.', '地方各级人民政府是本级人大的执行机关。各级政府服从国务院统一领导。'),
      pair('Governments must act according to law. This is called lawful administration.', '政府应坚持依法行政，建设法治政府。'),
    ],
  },
  supervision: {
    name: pair('National Supervisory Commission', '国家监察委员会'),
    role: pair('Highest supervisory organ', '最高监察机关'),
    pinyin: 'Guójiā Jiānchá Wěiyuánhuì',
    facts: [
      pair('The Constitution added supervisory commissions in 2018. They oversee all public officials who exercise public power.', '2018年宪法修正案增设监察委员会。监委监察所有行使公权力的公职人员。'),
      pair('They supervise, investigate and handle violations tied to public duties. Bribery is one example.', '监委履行监督、调查、处置职责。受贿是职务违法犯罪案件中的一种情形。'),
      pair('Their work includes preventing corruption.', '监委还开展廉政建设和反腐败工作。'),
      pair('They exercise supervisory power independently under law, free from interference by administrative organs, social organisations and individuals.', '监察委员会依法独立行使监察权，不受行政机关、社会团体和个人干涉。'),
    ],
  },
  court: {
    name: pair('Supreme People’s Court', '最高人民法院'),
    role: pair('Highest trial organ', '最高审判机关'),
    pinyin: 'Zuìgāo Rénmín Fǎyuàn',
    facts: [
      pair('People’s courts hear criminal, civil and administrative cases. They decide cases independently under law.', '人民法院审理刑事、民事和行政案件，依法独立行使审判权。'),
      pair('A court may resolve a contract dispute or decide guilt and sentence in a criminal case.', '法院可以裁判合同纠纷，也可以在刑事案件中定罪量刑。'),
      pair('Judges use the facts as the basis and the law as the standard.', '审判坚持以事实为根据，以法律为准绳。'),
      pair('Higher courts supervise the trial work of lower courts. The Supreme People’s Court also supervises specialised courts.', '上级法院监督下级法院的审判工作。最高人民法院也监督专门人民法院的审判工作。'),
    ],
  },
  procuratorate: {
    name: pair('Supreme People’s Procuratorate', '最高人民检察院'),
    role: pair('Highest procuratorial organ', '最高检察机关'),
    pinyin: 'Zuìgāo Rénmín Jiǎncháyuàn',
    facts: [
      pair('People’s procuratorates are organs of legal supervision. They exercise their powers independently under law.', '人民检察院是国家的法律监督机关，依法独立行使检察权。'),
      pair('They review arrests and prosecute criminal cases in court. They supervise how cases proceed and how judgments are enforced.', '检察院依法审查逮捕、提起公诉。检察院也监督诉讼活动和裁判执行。'),
      pair('They can bring public-interest lawsuits. Examples include pollution and unsafe food.', '检察院可以依法提起公益诉讼，例如环境污染和食品安全案件。'),
      pair('Higher procuratorates lead the work of lower procuratorates.', '上级人民检察院领导下级人民检察院的工作。'),
    ],
  },
};

const RELATIONS = {
  create: {
    direction: '↓', name: pair('Creates', '产生'),
    role: pair('NPC → four kinds of organs', '全国人大 → 四类国家机关'),
    facts: [
      pair('China’s Constitution calls this organisation of state institutions democratic centralism.', '我国宪法规定，国家机构实行民主集中制原则。'),
      pair('The NPC elects the director of the National Supervisory Commission and the heads of the top court and procuratorate.', '全国人大选举国家监察委员会主任、最高人民法院院长和最高人民检察院检察长。'),
      pair('The President nominates the Premier. The NPC decides who takes that post, and the President appoints them.', '国家主席提名国务院总理人选。全国人大决定人选，国家主席任命。'),
      pair('The NPC also elects the President, as shown at the top of the diagram.', '全国人大还选举国家主席，如图上方所示。'),
    ],
  },
  report: {
    direction: '↑', name: pair('Answer to', '负责'),
    role: pair('Four kinds of organs → NPC', '四类国家机关 → 全国人大'),
    facts: [
      pair('The four kinds of organs are accountable to the people’s congress that creates them.', '这四类国家机关由人大产生，对产生它们的人大负责。'),
      pair('At a national session, the State Council and the top court and procuratorate report on their work.', '在全国人大会议上，国务院、最高人民法院和最高人民检察院报告工作。'),
      pair('The National Supervisory Commission is responsible to the NPC and its Standing Committee.', '国家监察委员会对全国人大及其常委会负责。'),
    ],
  },
  oversee: {
    direction: '↓', name: pair('Supervises', '监督'),
    role: pair('NPC → four kinds of organs', '全国人大 → 四类国家机关'),
    facts: [
      pair('The NPC supervises these organs. It can review work and remove officeholders according to law.', '全国人大监督这些国家机关。它可以依法审查工作、罢免有关人员。'),
      pair('Deputies may submit formal inquiries. Each organ carries out its own duties under law.', '人大代表可以依法提出质询。各机关依照法律各司其职。'),
    ],
  },
};

const STORIES = [
  {
    name: pair('School crossing', '校门口'),
    scene: pair('Families want safer roads outside the school gates. In this example, their proposal eventually becomes a national law.', '家长希望校门外的道路更安全。这个案例假设他们的建议最终成为全国性法律。'),
    steps: [
      { label: pair('Pass a law', '通过法律'), actor: pair('NPC or its Standing Committee', '全国人大或其常委会'), reason: pair('They exercise national legislative power. They can pass a law on road safety.', '全国人大及其常委会行使国家立法权，可以制定道路交通安全方面的法律。') },
      { label: pair('Publish it', '公布法律'), actor: pair('President of China', '国家主席'), reason: pair('The President officially publishes the law according to the decision of the NPC or its Standing Committee.', '国家主席根据全国人大及其常委会的决定正式公布法律。') },
      { label: pair('Put it to work', '组织实施'), actor: pair('Local government departments', '地方政府有关部门'), reason: pair('Local departments can mark crossings, manage speed limits and organise traffic patrols under the law.', '地方有关部门依法设置斑马线、管理限速，并安排交警执勤。') },
    ],
  },
  {
    name: pair('School contract', '学校工程'),
    scene: pair('A city official is suspected of taking a bribe over a school building contract.', '某市一名公职人员涉嫌在学校建设项目中收受贿赂。'),
    steps: [
      { label: pair('Investigate', '调查'), actor: pair('Supervisory commission', '监察委员会'), reason: pair('The commission investigates suspected wrongdoing linked to public duties. It can refer suspected crimes for prosecution review.', '监委依法调查涉嫌职务违法或职务犯罪。涉嫌犯罪的案件可移送检察院审查起诉。') },
      { label: pair('Review and prosecute', '审查起诉'), actor: pair('People’s procuratorate', '人民检察院'), reason: pair('The procuratorate reviews the evidence. If the law’s conditions are met, it brings the case to court.', '检察院审查证据。符合法定条件时，依法向法院提起公诉。') },
      { label: pair('Hear and judge', '审理并裁判'), actor: pair('People’s court', '人民法院'), reason: pair('The court hears the case. It decides guilt and any sentence using the facts and the law.', '法院依法审理案件，根据事实和法律决定是否定罪以及如何量刑。') },
    ],
  },
  {
    name: pair('Polluted river', '河道污染'),
    scene: pair('Students notice dead fish near a factory. The government and judicial organs have different parts to play.', '学生发现工厂附近的河里有死鱼。政府和司法机关各有职责。'),
    steps: [
      { label: pair('Enforce the rules', '行政执法'), actor: pair('Ecology and environment department', '生态环境部门'), reason: pair('The local department investigates the pollution. It may order the factory to stop discharging waste.', '当地生态环境部门调查污染情况，可以依法责令工厂停止排污。') },
      { label: pair('Protect public interests', '保护公共利益'), actor: pair('People’s procuratorate', '人民检察院'), reason: pair('If public harm continues, the procuratorate can bring a public-interest lawsuit when legal conditions are met.', '公共利益持续受损时，检察院可在符合法定条件的情况下提起公益诉讼。') },
      { label: pair('Decide the case', '作出裁判'), actor: pair('People’s court', '人民法院'), reason: pair('The court hears the case. It can order the company to pay for the damage if liability is established.', '法院审理案件。如果认定企业应承担责任，可以判令企业赔偿生态环境损失。') },
    ],
  },
  {
    name: pair('Order and handshake', '主席令与会见'),
    scene: pair('The NPC adopts a law. In a separate state event, a new ambassador arrives in Beijing.', '全国人大通过一部法律。另一次国事活动中，一位新任大使抵达北京。'),
    steps: [
      { label: pair('Adopt the law', '通过法律'), actor: pair('National People’s Congress', '全国人民代表大会'), reason: pair('The deputies vote on the text. Passing the law uses the NPC’s legislative power.', '代表表决法律案。全国人大表决通过法律是在行使立法权。') },
      { label: pair('Sign the order', '签署主席令'), actor: pair('President of China', '国家主席'), reason: pair('The President publishes the new law under the NPC decision. The Premier signs orders publishing State Council regulations.', '国家主席根据全国人大的决定公布法律。国务院总理签署国务院令，公布行政法规。') },
      { label: pair('Receive the ambassador', '接受使节'), actor: pair('President of China', '国家主席'), reason: pair('The President receives the ambassador on behalf of China. This is a separate constitutional duty.', '国家主席代表中国接受外国使节。这是宪法规定的另一项职权。') },
    ],
  },
];

const COMPARISON = [
  [pair('Organisation', '机构设置'),
    pair('Democratic centralism. The people’s congress creates the administrative, supervisory, trial and procuratorial organs. They answer to it and it supervises them.', '民主集中制。行政、监察、审判、检察机关由人大产生，对它负责，受它监督。'),
    pair('Separation of powers. The Constitution gives powers to three branches. Checks and balances allow each to limit certain actions of the others.', '三权分立。宪法将权力分配给立法、行政、司法三个部门，各部门之间设有制衡机制。')],
  [pair('Heads of state and government', '国家元首和政府首脑'),
    pair('The NPC elects the President. The NPC decides on the President’s nominee for Premier. The Premier heads the State Council.', '全国人大选举国家主席。国家主席提名总理人选，由全国人大决定。总理领导国务院工作。'),
    pair('Voters choose electors. Together, these electors form the Electoral College and formally elect the President. The President is both head of state and head of government.', '选民选出选举人。这些选举人组成选举人团，正式选举总统。总统兼任国家元首和政府首脑。')],
  [pair('Top court', '最高审判机关'),
    pair('The NPC elects the president of the Supreme People’s Court. The court exercises trial power independently under law. The NPC and its Standing Committee oversee the Constitution’s implementation.', '全国人大选举最高人民法院院长。最高人民法院依法独立行使审判权。全国人大及其常委会监督宪法实施。'),
    pair('The President nominates justices, and the Senate confirms them. Justices serve during good behaviour, typically for life. The Court can review whether laws comply with the Constitution.', '总统提名最高法院大法官，由参议院确认。大法官行为端正即可继续任职，通常为终身任职。最高法院可以审查法律是否符合宪法。')],
  [pair('Prosecution', '检察与公诉'),
    pair('People’s congresses create people’s procuratorates as a separate type of state organ. They prosecute cases and oversee legal proceedings.', '人民检察院是由人大产生的一类专门的国家机关，负责提起公诉和法律监督。'),
    pair('Federal prosecutors work in the Department of Justice, part of the executive branch. Local district attorneys, for example, prosecute state crimes.', '联邦检察官在行政部门的司法部工作。州法律规定的刑事案件可由地方检察官提起公诉。')],
  [pair('Oversight of officials', '公职人员监督'),
    pair('Supervisory commissions are specialised state organs. China added them to the Constitution in 2018.', '监察委员会是国家监察机关。2018年宪法修正案增设这一机构。'),
    pair('Several bodies share oversight. Inspectors general and Congress can investigate government activity. Prosecutors bring criminal cases and courts hear them.', '监督职责由多个机构承担。监察长和国会可以调查政府活动，检察官提起刑事诉讼，法院审理案件。')],
];
/* ===== Real photos (Wikimedia Commons, free licences) ===== */
const PHOTOS = [
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Great_Hall_of_the_People_%2820210619085952%29.jpg/960px-Great_Hall_of_the_People_%2820210619085952%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Organ of state power: the Great Hall of the People, where the National People’s Congress meets.', zh:'国家权力机关：人民大会堂，全国人民代表大会在这里举行会议。', kind:{en:'NPC',zh:'全国人大'}, credit:'N509FZ', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:Great_Hall_of_the_People_(20210619085952).jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Xinhua_Gate.jpg/960px-Xinhua_Gate.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Administrative organ: Xinhua Gate, the main entrance of Zhongnanhai, where the State Council has its offices.', zh:'国家行政机关：新华门——中南海的正门，国务院在这里办公。', kind:{en:'State Council',zh:'国务院'}, credit:'PENG, Yanan (Neo-Jay)', license:'CC BY-SA 3.0', page:'https://commons.wikimedia.org/wiki/File:Xinhua_Gate.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/%E9%BB%91%E9%BE%99%E6%B1%9F%E7%9C%81%E4%BA%BA%E6%B0%91%E6%94%BF%E5%BA%9C%E5%A4%A7%E6%A5%BC2017%E5%A4%8F.jpg/960px-%E9%BB%91%E9%BE%99%E6%B1%9F%E7%9C%81%E4%BA%BA%E6%B0%91%E6%94%BF%E5%BA%9C%E5%A4%A7%E6%A5%BC2017%E5%A4%8F.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'A local government: the building of the Heilongjiang Provincial People’s Government.', zh:'地方人民政府：黑龙江省人民政府大楼。', kind:{en:'Local government',zh:'地方政府'}, credit:'Amarespeco', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:%E9%BB%91%E9%BE%99%E6%B1%9F%E7%9C%81%E4%BA%BA%E6%B0%91%E6%94%BF%E5%BA%9C%E5%A4%A7%E6%A5%BC2017%E5%A4%8F.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/%E5%8C%96%E5%BE%B7%E5%8E%BF%E7%9B%91%E5%AF%9F%E5%A7%94%E5%91%98%E4%BC%9A.jpg/960px-%E5%8C%96%E5%BE%B7%E5%8E%BF%E7%9B%91%E5%AF%9F%E5%A7%94%E5%91%98%E4%BC%9A.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Supervisory organ: the supervisory commission of Huade County, Inner Mongolia.', zh:'国家监察机关：内蒙古自治区化德县监察委员会。', kind:{en:'Supervisory commission',zh:'监察委员会'}, credit:'HCCB3947', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:%E5%8C%96%E5%BE%B7%E5%8E%BF%E7%9B%91%E5%AF%9F%E5%A7%94%E5%91%98%E4%BC%9A.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Supreme_peoples_court_china.jpeg/960px-Supreme_peoples_court_china.jpeg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Trial organ: the entrance of the Supreme People’s Court in Beijing.', zh:'审判机关：位于北京的最高人民法院大门。', kind:{en:'Court',zh:'人民法院'}, credit:'Rneches', license:'CC BY-SA 3.0', page:'https://commons.wikimedia.org/wiki/File:Supreme_peoples_court_china.jpeg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/China_court_room.jpg/960px-China_court_room.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Inside a courtroom in Jiangsu Province. The national emblem hangs above the judges’ bench.', zh:'江苏省某人民法院的法庭内景，审判席上方悬挂着国徽。', kind:{en:'Courtroom',zh:'法庭'}, credit:'Ptrump16', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:China_court_room.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/The_Supreme_People%27s_Procuratorate_of_the_People%27s_Republic_of_China_1.jpg/960px-The_Supreme_People%27s_Procuratorate_of_the_People%27s_Republic_of_China_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Legal supervision organ: the Supreme People’s Procuratorate in Beijing.', zh:'法律监督机关：位于北京的最高人民检察院。', kind:{en:'Procuratorate',zh:'人民检察院'}, credit:'EditQ', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:The_Supreme_People%27s_Procuratorate_of_the_People%27s_Republic_of_China_1.jpg' },
  { type:'youtube', yt:'u1AWzEnY-3k', en:'Listen for one responsibility of the National People’s Congress and one way deputies carry it out (English).', zh:'找出全国人大的一个职权，听一听代表怎样履职（英语）。', kind:{en:'Video',zh:'视频'}, credit:'New China TV (YouTube)', license:'YouTube' },
];

/* ===== Quiz ===== */
const QUIZ = [
  {q:pair('China’s highest organ of state power is…','我国的最高国家权力机关是'), options:[pair('the National People’s Congress','全国人民代表大会'),pair('the State Council','国务院'),pair('the Supreme People’s Court','最高人民法院'),pair('the CPPCC','中国人民政治协商会议')], answer:0},
  {q:pair('The NPC approves the national budget and the plan for economic and social development. Which power is it using?','全国人大审查和批准国民经济和社会发展计划、国家预算，行使的是'), options:[pair('The power to decide major matters','决定权'),pair('Legislative power','立法权'),pair('The power to appoint and remove','任免权'),pair('The power to supervise','监督权')], answer:0},
  {q:pair('The State Council is…','国务院是'), options:[pair('the highest administrative organ of the state','最高国家行政机关'),pair('the highest organ of state power','最高国家权力机关'),pair('the highest trial organ','最高审判机关'),pair('the highest supervisory organ','最高监察机关')], answer:0, explain:pair('It is the Central People’s Government and the executive body of the NPC.','国务院即中央人民政府，是最高国家权力机关的执行机关。')},
  {q:pair('Which organ supervises all public employees who exercise public power?','依法对所有行使公权力的公职人员进行监察的机关是'), options:[pair('The supervisory commission','监察委员会'),pair('The people’s procuratorate','人民检察院'),pair('The people’s court','人民法院'),pair('The people’s government','人民政府')], answer:0, explain:pair('Careful: 监察 (jiānchá) commissions supervise officials; 检察 (jiǎnchá) procuratorates prosecute.','注意区分“监察”与“检察”。')},
  {q:pair('People’s courts are the state’s ___; people’s procuratorates are the state’s ___.','人民法院是国家的___，人民检察院是国家的___。'), options:[pair('trial organs; legal supervision organs','审判机关；法律监督机关'),pair('legal supervision organs; trial organs','法律监督机关；审判机关'),pair('administrative organs; supervisory organs','行政机关；监察机关'),pair('organs of state power; executive organs','权力机关；执行机关')], answer:0},
  {q:pair('The President of China is chosen by…','中华人民共和国主席由（ ）产生。'), options:[pair('election by the National People’s Congress','全国人民代表大会选举'),pair('direct vote of all citizens','全体公民直接选举'),pair('appointment by the State Council','国务院任命'),pair('appointment by the Supreme People’s Court','最高人民法院任命')], answer:0},
  {q:pair('Which relationship between higher and lower levels is “supervise” rather than “lead”？','下列上下级机关之间是“监督”而不是“领导”关系的是'), options:[pair('Courts','人民法院'),pair('Procuratorates','人民检察院'),pair('Supervisory commissions','监察委员会'),pair('Governments','人民政府')], answer:0, explain:pair('A higher court supervises the trial work of lower courts; the other three “lead”.','上级人民法院监督下级人民法院的审判工作；其余三类是领导关系。')},
  {q:pair('Source: Each March the Premier delivers the Government Work Report to the NPC; the presidents of the Supreme People’s Court and the Supreme People’s Procuratorate also report. Deputies discuss the reports and vote on them. This shows that…','材料：每年3月，国务院总理向全国人大作政府工作报告，最高人民法院院长、最高人民检察院检察长也分别作工作报告，由代表审议并表决。这说明'), options:[pair('these organs answer to the NPC and are supervised by it','这些国家机关对全国人大负责，受全国人大监督'),pair('the NPC answers to the State Council','全国人大对国务院负责'),pair('the courts lead the NPC','人民法院领导全国人大'),pair('the three organs supervise one another as equals','三个机关地位平等、相互监督')], answer:0},
  {q:pair('Source: A procuratorate finds that a company’s illegal dumping has damaged farmland, and brings a lawsuit to make the company repair the damage. The court hears the case and rules against the company. In this case… ① the procuratorate brought a public-interest lawsuit ② the procuratorate decided the outcome ③ the court exercised trial power ④ the court investigated officials','材料：某检察院发现一家企业非法倾倒废料、破坏耕地，依法提起诉讼，要求其修复环境；法院审理后判决企业承担责任。在这一案件中 ①检察院提起了公益诉讼 ②检察院决定了案件结果 ③法院行使了审判权 ④法院调查了公职人员'), options:[pair('① and ③','①③'),pair('① and ②','①②'),pair('② and ④','②④'),pair('③ and ④','③④')], answer:0},
  {q:pair('China’s President…','下列关于国家主席的说法，正确的是'), options:[pair('Promulgates laws according to decisions of the NPC and its Standing Committee','根据全国人大及其常委会的决定公布法律'),pair('Writes laws alone','独自制定法律'),pair('Is the highest trial organ','是最高审判机关'),pair('Leads the supervisory commissions','领导各级监察委员会')], answer:0},
  {q:pair('“The administrative, supervisory, trial and procuratorial organs are all created by the people’s congress, answer to it and are supervised by it.” The principle behind this is…','“国家行政机关、监察机关、审判机关、检察机关都由人民代表大会产生，对它负责，受它监督。”这体现了我国国家机构实行'), options:[pair('democratic centralism','民主集中制原则'),pair('separation of three powers','三权分立原则'),pair('community self-governance','基层群众自治'),pair('regional ethnic autonomy','民族区域自治')], answer:0},
  {q:pair('The permanent body of the National People’s Congress is…','全国人民代表大会的常设机关是'), options:[pair('its Standing Committee','全国人民代表大会常务委员会'),pair('the State Council','国务院'),pair('the CPPCC National Committee','政协全国委员会'),pair('the National Supervisory Commission','国家监察委员会')], answer:0}
];

/* ===== Sort ===== */
const SORT = {
  bins:[{id:'p',en:'People’s congress',zh:'人民代表大会'},{id:'g',en:'Government',zh:'人民政府'},{id:'s',en:'Supervisory commission',zh:'监察委员会'},{id:'j',en:'Court or procuratorate',zh:'法院 / 检察院'}],
  items:[
    {en:'Makes and amends laws',zh:'制定和修改法律',bin:'p'},{en:'Elects the President',zh:'选举国家主席',bin:'p'},{en:'Approves the national budget',zh:'审查和批准国家预算',bin:'p'},
    {en:'Runs schools, hospitals and roads day to day',zh:'管理教育、卫生、交通等行政事务',bin:'g'},{en:'Makes administrative regulations',zh:'制定行政法规',bin:'g'},
    {en:'Investigates an official for taking bribes',zh:'调查公职人员受贿问题',bin:'s'},{en:'Supervises everyone who holds public power',zh:'对所有行使公权力的公职人员进行监察',bin:'s'},
    {en:'Judges a contract dispute',zh:'审理合同纠纷案件',bin:'j'},{en:'Prosecutes a crime in court',zh:'对刑事案件提起公诉',bin:'j'},{en:'Approves an arrest',zh:'批准逮捕',bin:'j'}
  ]
};

