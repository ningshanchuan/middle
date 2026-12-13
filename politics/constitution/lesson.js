(() => {
'use strict';

const o = (en, zh) => ({ en, zh });
const { $, $$, L } = Lab;
Object.assign(Lab.UI.std, o('Chinese textbook unit', '对应教材'));

const layers = [
  {
    id: 'con',
    name: o('Constitution', '宪法'), pinyin: '宪法 · xiànfǎ',
    maker: o('Only the National People’s Congress (NPC) can amend it.', '只有全国人民代表大会有权修改宪法。'),
    text: o('The state’s fundamental law, with the highest legal force.', '国家的根本法，具有最高法律效力。'),
    notes: o([
      'It sets out the most basic questions of national life.',
      'The preamble calls it the fundamental law. Textbooks also call it the “mother law”.'
    ], [
      '宪法规定国家生活中的根本问题。',
      '宪法序言明确宪法是国家的根本法。教材也把宪法称为“母法”。'
    ])
  },
  {
    id: 'law',
    name: o('National laws', '法律'), pinyin: '法律 · fǎlǜ',
    maker: o('The NPC and its Standing Committee make national laws.', '全国人大及其常委会行使国家立法权。'),
    text: o('Each law gives rules for one area of life.', '普通法律规定国家生活中某一方面的问题。'),
    notes: o([
      'Examples include the Civil Code, Criminal Law and Law on the Protection of Minors.',
      'The first article of many laws cites the Constitution as their basis.'
    ], [
      '例如《民法典》《刑法》和《未成年人保护法》。',
      '许多法律第一条写明“根据宪法，制定本法”。'
    ])
  },
  {
    id: 'reg',
    name: o('Administrative regulations', '行政法规'), pinyin: '行政法规 · xíngzhèng fǎguī',
    maker: o('The State Council makes administrative regulations.', '国务院制定行政法规。'),
    text: o('These regulations carry out the Constitution and national laws.', '行政法规依据宪法和法律制定。'),
    notes: o([
      'The State Council is the central government and the highest administrative body.',
      'The Regulations on School Bus Safety are an example.',
      'The Regulations on Protecting Minors Online are another.'
    ], [
      '国务院即中央人民政府，是最高国家行政机关。',
      '例如《校车安全管理条例》和《未成年人网络保护条例》。'
    ])
  },
  {
    id: 'loc',
    name: o('Local regulations', '地方性法规'), pinyin: '地方性法规 · dìfāngxìng fǎguī',
    maker: o('Local people’s congresses with lawmaking authority and their standing committees make them.', '有立法权的地方人大及其常委会制定地方性法规。'),
    text: o('A local regulation applies in the area that makes it.', '地方性法规在本行政区域内有效。'),
    notes: o([
      'Provinces, autonomous regions, municipalities and cities divided into districts can make local regulations within their authority.',
      'A city’s rules for sorting household rubbish are one example.',
      'Local rules must agree with the Constitution, national laws and administrative regulations.'
    ], [
      '省、自治区、直辖市和设区的市等，可以在权限范围内制定地方性法规。',
      '地方生活垃圾管理条例就是一个例子。',
      '地方性法规不得同宪法、法律、行政法规相抵触。'
    ])
  }
];

const ideas = [
  {
    name: o('State power belongs to the people', '国家的一切权力属于人民'), pinyin: '人民 · rénmín',
    notes: o([
      'Article 1 describes China as a socialist state under the people’s democratic dictatorship.',
      'The working class leads the state, which is based on the alliance of workers and peasants.',
      'Under Article 2, people participate in state, economic, cultural and social affairs as provided by law.'
    ], [
      '宪法第一条规定，我国是人民民主专政的社会主义国家。',
      '我国由工人阶级领导，以工农联盟为基础。',
      '宪法第二条规定，人民依照法律管理国家事务、经济和文化事业、社会事务。'
    ])
  },
  {
    name: o('Respecting and protecting human rights', '尊重和保障人权'), pinyin: '人权 · rénquán',
    notes: o([
      'Human rights are the rights people should have as human beings. They support each person’s free and full development.',
      'Examples include equality, political rights, personal freedom and rights in education, culture and economic life.',
      'Women, minors, older people and people with disabilities can receive specific legal protections.'
    ], [
      '人权是人作为人应当享有的权利，目标是人的自由、全面发展。',
      '包括平等权、政治权利、人身自由，以及社会经济、文化教育方面的权利。',
      '妇女、未成年人、老年人、残疾人等群体依法受到特别保护。'
    ])
  },
  {
    name: o('Rules for state power', '规范国家权力运行'), pinyin: '国家权力 · guójiā quánlì',
    notes: o([
      'State bodies must carry out their legal duties. They can act only with legal authority and through lawful procedures.',
      'Regulating state power to protect citizens’ rights is a core aim of the Constitution.'
    ], [
      '法定职责必须为，法无授权不可为。国家机关必须依照法定程序行使权力。',
      '规范国家权力运行以保障公民权利，是宪法的核心价值追求。'
    ])
  },
  {
    name: o('Constitution Day and the oath', '国家宪法日与宪法宣誓'), pinyin: '宪法宣誓 · xiànfǎ xuānshì',
    notes: o([
      'In 2014, the NPC Standing Committee designated 4 December as National Constitution Day. National Day is on 1 October.',
      'Students learn about, identify with and put the Constitution into practice.'
    ], [
      '2014年，全国人大常委会将12月4日设为国家宪法日。10月1日是国庆节。',
      '中学生要学习宪法、认同宪法、践行宪法。'
    ])
  },
  {
    name: o('Constitutional supervision', '宪法监督'), pinyin: '宪法监督 · xiànfǎ jiāndū',
    notes: o([
      'Constitutional review checks whether a rule agrees with the Constitution.',
      'The Constitution gains authority through implementation. Its rules apply to every organisation and individual.',
      'Upholding the rule of law starts with governing in accordance with the Constitution.'
    ], [
      '合宪性审查是查看有关规定是否符合宪法。',
      '宪法的生命和权威在于实施。任何组织或个人都不得超越宪法和法律。',
      '依法治国首先要依宪治国，依法执政首先要依宪执政。'
    ])
  }
];

const timeline = [
  { year:1954, kind:o('First Constitution','第一部宪法'), title:o('The first National People’s Congress','第一届全国人民代表大会'), notes:o([
    'The first session of the NPC adopted the Constitution in September.',
    'It set out that power belongs to the people and established the people’s congress system.',
    'New constitutions followed in 1975 and 1978.'
  ], [
    '1954年9月，第一届全国人大第一次会议通过第一部宪法。',
    '宪法确认国家的一切权力属于人民，确立人民代表大会制度。',
    '此后又先后制定了1975年宪法和1978年宪法。'
  ]) },
  { year:1982, kind:o('Current Constitution','现行宪法'), title:o('Adopted on 4 December','12月4日通过'), notes:o([
    'The fifth session of the Fifth NPC adopted and published the fourth Constitution.',
    'It remains in force and has been amended five times.',
    '4 December later became National Constitution Day.'
  ], [
    '第五届全国人大第五次会议通过并公布施行第四部宪法。',
    '这部宪法沿用至今，先后进行了五次修改。',
    '12月4日后来被设立为国家宪法日。'
  ]) },
  { year:1988, kind:o('First amendment','第一次修改'), title:o('Private business and land use','私营经济与土地使用权'), notes:o([
    'The amendment allowed the private economy to operate within the limits of the law.',
    'It allowed the transfer of land-use rights according to law.'
  ], [
    '允许私营经济在法律规定的范围内存在和发展。',
    '土地使用权可以依照法律规定转让。'
  ]) },
  { year:1993, kind:o('Second amendment','第二次修改'), title:o('A socialist market economy','社会主义市场经济'), notes:o([
    'The amendment stated that the country practises a socialist market economy.',
    'It also affirmed the continuation of multi-party cooperation and political consultation under Communist Party of China leadership.'
  ], [
    '写入“国家实行社会主义市场经济”。',
    '写入中国共产党领导的多党合作和政治协商制度将长期存在和发展。'
  ]) },
  { year:1999, kind:o('Third amendment','第三次修改'), title:o('Governing according to law','依法治国'), notes:o([
    'The amendment set out governing the country according to law and building a socialist country under the rule of law.',
    'It added Deng Xiaoping Theory as a guiding idea.',
    'It affirmed the non-public economy as an important part of the socialist market economy.'
  ], [
    '写入“实行依法治国，建设社会主义法治国家”。',
    '确立邓小平理论的指导思想地位。',
    '明确非公有制经济是社会主义市场经济的重要组成部分。'
  ]) },
  { year:2004, kind:o('Fourth amendment','第四次修改'), title:o('Human rights in the text','人权入宪'), notes:o([
    'The amendment added that the state respects and protects human rights and that citizens’ lawful private property is inviolable.',
    'It named “March of the Volunteers” as the anthem.',
    'It added the Three Represents as a guiding idea.'
  ], [
    '写入“国家尊重和保障人权”和“公民的合法的私有财产不受侵犯”。',
    '写明国歌是《义勇军进行曲》。',
    '确立“三个代表”重要思想的指导思想地位。'
  ]) },
  { year:2018, kind:o('Fifth amendment','第五次修改'), title:o('The oath enters the text','宪法宣誓入宪'), notes:o([
    'It added the public constitutional oath and supervisory commissions as state bodies.',
    'It stated that Communist Party of China leadership defines socialism with Chinese characteristics.',
    'It added the Scientific Outlook on Development and Xi Jinping Thought on Socialism with Chinese Characteristics for a New Era.'
  ], [
    '增加监察委员会一节，写入宪法宣誓制度。',
    '写入中国共产党领导是中国特色社会主义最本质的特征。',
    '确立科学发展观、习近平新时代中国特色社会主义思想的指导地位。'
  ]) }
];

const cases = [
  {
    icon:'§', tab:o('A city rule', '一条地方法规'),
    title:o('A local rule conflicts with a national law', '地方法规与法律相抵触'),
    scene:o('Mr. Chen notices that a city regulation requires the opposite of a national law.', '陈先生发现，某条地方性法规与一条国家法律的要求相反。'),
    steps:[
      [o('Find each rule’s level', '看效力层级'), o('A local regulation must agree with national law. The national law has higher legal force.', '地方性法规不得同国家法律相抵触。国家法律的效力更高。')],
      [o('Use the formal review channel', '走法定审查渠道'), o('Mr. Chen can write to the NPC Standing Committee with a suggestion for review. The review process can lead to a correction.', '陈先生可向全国人大常委会书面提出审查建议。经审查，相关规定可能得到纠正。')]
    ]
  },
  {
    icon:'◇', tab:o('A new mayor', '新市长就职'),
    title:o('A new mayor takes the oath', '新任市长进行宪法宣誓'),
    scene:o('The city’s people’s congress elects a new mayor. She publicly swears loyalty to the Constitution when taking office.', '市人民代表大会选出一位新市长。她就职时公开进行宪法宣誓。'),
    steps:[
      [o('Read the promise', '读懂誓词'), o('The oath includes carrying out legal duties and accepting the people’s supervision. It reminds officials of their responsibilities.', '誓词包括“履行法定职责”和“接受人民监督”。宣誓提醒工作人员依法履职。')],
      [o('Apply the rule to a decision', '把规则用于实际决定'), o('To close a market, the government needs legal authority. It must follow the procedure set by law.', '政府关闭市场须有法律授权，并遵循法定程序。')]
    ]
  },
  {
    icon:'1', tab:o('Article 1', '法律第一条'),
    title:o('Xiao Yu reads Article 1 of the Law on the Protection of Minors', '小雨读《未成年人保护法》第一条'),
    scene:o('Xiao Yu opens the Law on the Protection of Minors. Article 1 says it was enacted in accordance with the Constitution.', '小雨翻开《未成年人保护法》。第一条写明，这部法律根据宪法制定。'),
    steps:[
      [o('Trace the basis', '找到立法依据'), o('The Constitution sets the broad rules. The Law on the Protection of Minors gives detailed protections for children.', '宪法规定根本原则。《未成年人保护法》规定保护未成年人的具体措施。')],
      [o('Check how the Constitution can be amended', '查看宪法怎样修改'), o('To change the Constitution itself, at least two-thirds of all NPC deputies must vote in favour.', '修改宪法，须经全国人大全体代表三分之二以上赞成。')]
    ]
  },
  {
    icon:'↗', tab:o('Ramps and a hotline', '坡道与热线'),
    title:o('Ramps and tactile paving at bus stops', '公交站加装坡道和盲道'),
    scene:o('A city adds ramps and tactile paving at bus stops. It opens a hotline for older people and helps students with fees.', '某市在公交站加装坡道和盲道，还为老年人开通服务热线，为困难学生减免费用。'),
    steps:[
      [o('Connect the changes to a principle', '把措施和宪法原则联系起来'), o('Article 33 says the state respects and protects human rights. These measures improve access to transport, help and schooling.', '宪法第三十三条规定，国家尊重和保障人权。这些措施方便出行、求助和上学。')],
      [o('Look at who can use the services', '看看措施惠及哪些人'), o('Human rights belong to everyone. Specific support helps more people exercise those rights in daily life.', '人人都享有人权。具体的支持能帮助更多人在生活中实现这些权利。')]
    ]
  }
];

const places = [
  { id:'westlake54', ll:[120.146, 30.258], ...o('West Lake, Hangzhou', '杭州西湖'),
    info:o('A drafting group worked here in early 1954. The site is now a museum.', '1954年初，宪法起草小组在这里工作。旧址现为纪念馆。') },
  { id:'greathall', ll:[116.389, 39.904], ...o('Great Hall of the People', '人民大会堂'),
    info:o('The NPC held the 2018 amendment vote in the Great Hall of the People.', '2018年，全国人大在人民大会堂举行修宪表决。') },
  { id:'tiananmen', ll:[116.398, 39.905], ...o('Tiananmen Square', '天安门广场'),
    info:o('The Great Hall of the People stands on the west side of the square.', '人民大会堂位于天安门广场西侧。') }
];

const PHOTOS = [
  { local:'constitution/great-hall.jpg', src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Great_Hall_of_the_People_Beijing_China.jpg/960px-Great_Hall_of_the_People_Beijing_China.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'The Great Hall of the People in Beijing. The National People’s Congress meets and votes on the Constitution here.', zh:'北京人民大会堂。全国人民代表大会在这里举行会议，宪法的表决也在这里进行。', kind:{en:'Building',zh:'建筑'}, credit:'Philip Nalangan', license:'CC BY 4.0', page:'https://commons.wikimedia.org/wiki/File:Great_Hall_of_the_People_Beijing_China.jpg' },
  { local:'constitution/first-congress.jpg', src:'https://upload.wikimedia.org/wikipedia/commons/9/9d/1st_National_People%27s_Congress_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', en:'1954: outside the first session of the First National People’s Congress, which adopted China’s first Constitution.', zh:'1954年，第一届全国人民代表大会第一次会议会场外景。这次会议通过了新中国第一部宪法。', kind:{en:'Historic photo, 1954',zh:'历史照片 · 1954'}, credit:'(China’s Communist Party) 中国共产党', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:1st_National_People%27s_Congress_1.jpg' },
  { local:'constitution/west-lake.jpg', src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/%E4%BA%94%E5%9B%9B%E5%AE%AA%E6%B3%95%E8%B5%B7%E8%8D%89%E5%9C%B0%E6%97%A7%E5%9D%80%2C_2017-02-12_03.jpg/960px-%E4%BA%94%E5%9B%9B%E5%AE%AA%E6%B3%95%E8%B5%B7%E8%8D%89%E5%9C%B0%E6%97%A7%E5%9D%80%2C_2017-02-12_03.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Inside the house by West Lake in Hangzhou where the 1954 Constitution was drafted. The house is now a museum.', zh:'杭州西湖边的“五四宪法”起草地旧址内景，现为纪念馆。', kind:{en:'Historic site',zh:'旧址'}, credit:'Siyuwj', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:%E4%BA%94%E5%9B%9B%E5%AE%AA%E6%B3%95%E8%B5%B7%E8%8D%89%E5%9C%B0%E6%97%A7%E5%9D%80,_2017-02-12_03.jpg' },
  { local:'constitution/congress-2013.jpg', src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/The_1st_Session_of_the_12th_National_People%27s_Congress_open_20130305.jpg/960px-The_1st_Session_of_the_12th_National_People%27s_Congress_open_20130305.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Deputies at the opening of an NPC session in the Great Hall of the People (2013).', zh:'2013年，第十二届全国人民代表大会第一次会议在人民大会堂开幕。', kind:{en:'NPC session',zh:'人大会议'}, credit:'Dong Fang', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:The_1st_Session_of_the_12th_National_People%27s_Congress_open_20130305.jpg' },
  { type:'audio', media:'https://upload.wikimedia.org/wikipedia/commons/b/b9/March_of_the_Volunteers_instrumental.ogg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original', en:'Listen: the “March of the Volunteers”. Since 2004 the Constitution names it as China’s national anthem. (Instrumental recording.)', zh:'听一听：《义勇军进行曲》。2004年宪法修正案写明它是中华人民共和国国歌。（器乐演奏版）', kind:{en:'Audio',zh:'音频'}, credit:'United States Navy Band', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:March_of_the_Volunteers_instrumental.ogg' },
  { local:'constitution/draft-1954.jpg', src:'https://upload.wikimedia.org/wikipedia/commons/6/6a/Draft_of_the_Constitution_of_the_People%27s_Republic_of_China_adopted_in_1954.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', en:'June 1954: the Central People’s Government Committee adopts the draft Constitution. The draft was then published for discussion across the country. More than 150 million people took part.', zh:'1954年6月，中央人民政府委员会通过宪法草案。草案随后公布，交全国人民讨论，参加讨论的有1.5亿多人。', kind:{en:'Historic photo, 1954',zh:'历史照片 · 1954'}, credit:'Unknown author', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Draft_of_the_Constitution_of_the_People%27s_Republic_of_China_adopted_in_1954.jpg' },
  { local:'constitution/vote-1954.jpg', src:'https://upload.wikimedia.org/wikipedia/commons/e/e8/Members_voting_for_the_Constitution_of_the_People%27s_Republic_of_China_in_1954.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', en:'September 1954: deputies to the first National People’s Congress cast their votes on the first Constitution of the People’s Republic of China.', zh:'1954年9月，第一届全国人民代表大会代表投票表决新中国第一部宪法。', kind:{en:'Historic photo, 1954',zh:'历史照片 · 1954'}, credit:'Unknown author', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Members_voting_for_the_Constitution_of_the_People%27s_Republic_of_China_in_1954.jpg' },
  { type:'youtube', yt:'6oiDXXo8c6s', en:'A report follows some changes made to the 1982 Constitution (English).', zh:'报道介绍了1982年宪法修正案中的一些变化（英语）。', kind:{en:'Video',zh:'视频'}, credit:'CGTN (YouTube)', license:'YouTube' },
  { type:'youtube', yt:'bNuuSYb66iw', en:'Watch how the Premier takes the constitutional oath before the NPC (English).', zh:'看看国务院总理在全国人大会议上怎样进行宪法宣誓（英语）。', kind:{en:'Video',zh:'视频'}, credit:'CGTN (YouTube)', license:'YouTube' }
];

const QUIZ = [
  {q:o('Chinese textbooks call the Constitution “the fundamental law of the state”. Looking at its content, that is because it…','宪法是国家的根本法。从内容上看，这是因为宪法'), options:[o('sets out the most basic questions of national life','规定国家生活中的根本问题'),o('covers every question in national life','规定国家生活中的所有问题'),o('covers one particular area of life','规定国家生活中某一方面的问题'),o('lists the punishment for every crime','规定了各种犯罪的刑罚')], answer:0, explain:o('Ordinary laws each deal with one area; the Constitution deals with the most basic questions.','普通法律规定国家生活中某一方面的问题，宪法规定国家生活中的根本问题。')},
  {q:o('“No law, administrative regulation or local regulation may contradict the Constitution.” This shows that the Constitution…','“一切法律、行政法规和地方性法规都不得同宪法相抵触。”这表明宪法'), options:[o('has supreme legal force','具有最高的法律效力'),o('is the hardest law to change','修改程序最为严格'),o('is all the laws added together','是各种法律的总和'),o('is made by the State Council','由国务院制定')], answer:0},
  {q:o('To amend China’s Constitution, the National People’s Congress needs a yes vote from…','宪法的修改，须由全国人民代表大会以全体代表的（ ）通过。'), options:[o('at least two-thirds of all deputies','三分之二以上的多数'),o('more than half of all deputies','过半数'),o('at least one-fifth of all deputies','五分之一以上'),o('every single deputy','全票')], answer:0, explain:o('One-fifth of the deputies can propose an amendment; two-thirds are needed to pass it.','五分之一以上的全国人大代表可以“提议”修改，“通过”需要全体代表的三分之二以上多数。')},
  {q:o('According to the Constitution, the people exercise state power through…','我国宪法规定，人民行使国家权力的机关是'), options:[o('the National People’s Congress and local people’s congresses','全国人民代表大会和地方各级人民代表大会'),o('the State Council and local governments','国务院和地方各级人民政府'),o('the courts and the procuratorates','人民法院和人民检察院'),o('village and neighbourhood committees','村民委员会和居民委员会')], answer:0},
  {q:o('China’s National Constitution Day is…','我国的国家宪法日是每年的'), options:[o('4 December','12月4日'),o('1 October','10月1日'),o('4 May','5月4日'),o('1 December','12月1日')], answer:0, explain:o('The current Constitution was adopted on 4 December 1982. (1 October is National Day.)','现行宪法于1982年12月4日通过并公布施行。（10月1日是国庆节。）')},
  {q:o('In China, who has the power to supervise how the Constitution is carried out?','在我国，行使监督宪法实施职权的是'), options:[o('The NPC and its Standing Committee','全国人民代表大会及其常务委员会'),o('The State Council','国务院'),o('The Supreme People’s Court','最高人民法院'),o('The National Supervisory Commission','国家监察委员会')], answer:0, explain:o('The NPC and its Standing Committee share this constitutional duty.','全国人大及其常委会都行使这项宪法规定的职权。')},
  {q:o('Source: In March 2018 the NPC voted by secret ballot on an amendment to the Constitution: 2,958 in favour, 2 against, 3 abstentions. What does this source show?','材料：2018年3月，十三届全国人大一次会议以无记名投票方式表决通过了宪法修正案，赞成2958票，反对2票，弃权3票。这则材料说明'), options:[o('An amendment requires a formal vote by the full NPC','修改宪法须由全国人大进行正式表决'),o('Any state organ may amend the Constitution','任何国家机关都可以修改宪法'),o('The Constitution can never be changed','宪法一经制定就不能修改'),o('The NPC Standing Committee amends the Constitution','宪法由全国人大常委会修改')], answer:0, explain:o('Only the full NPC can amend the Constitution, with at least two-thirds of all deputies.','只有全国人民代表大会有权修改宪法，且须全体代表的三分之二以上多数通过；宪法也随着时代发展而不断完善。')},
  {q:o('Source: “Duties set by law must be done; without legal authority, nothing may be done.” This rule for state organs means that…','材料：“法定职责必须为，法无授权不可为。”对国家机关的这一要求体现了'), options:[o('state power must be used according to law','国家权力必须依法行使'),o('state organs may refuse any task','国家机关可以拒绝一切工作'),o('citizens must obey any order from any official','公民必须服从任何工作人员的任何指令'),o('state power belongs to the state organs themselves','国家权力属于国家机关')], answer:0, explain:o('Power belongs to the people; state organs may act only within the limits and steps set by the Constitution and the laws.','权力属于人民；国家机关只能在宪法和法律限定的范围内、按照法定程序行使权力。')},
  {q:o('“The state respects and protects human rights” was written into China’s Constitution in…','“国家尊重和保障人权”写入我国宪法是在'), options:[o('2004','2004年'),o('1982','1982年'),o('1999','1999年'),o('2018','2018年')], answer:0, explain:o('1999 added “governing the country according to law”; 2018 added supervisory commissions and the constitutional oath.','1999年写入“依法治国，建设社会主义法治国家”；2018年增加了监察委员会、宪法宣誓制度等内容。')},
  {q:o('Which sentence about the Constitution and ordinary laws is correct?','下列关于宪法与普通法律关系的说法，正确的是'), options:[o('Ordinary laws are written on the basis of the Constitution and fill in its details','普通法律依据宪法制定，是对宪法的具体化'),o('The Constitution is written on the basis of ordinary laws','宪法依据普通法律制定'),o('They are equally strong','二者的法律效力相同'),o('The Constitution is not really law, only a statement','宪法不是法律，只是政治宣言')], answer:0},
  {q:o('Source: Newly elected leaders of a province swear an oath with a hand on the Constitution. The oath helps to… ① build respect for the Constitution among officials ② put officials above the law ③ push them to do their legal duties ④ replace elections','材料：某省新当选的国家机关领导人员就职时，手抚宪法庄严宣誓。实行宪法宣誓制度有利于 ①增强国家工作人员的宪法观念 ②使国家工作人员享有法外特权 ③促使其依法履行职责 ④取代民主选举'), options:[o('① and ③','①③'),o('① and ②','①②'),o('② and ④','②④'),o('③ and ④','③④')], answer:0, explain:o('No organisation or person has the privilege of being above the Constitution and the laws.','任何组织或者个人都不得有超越宪法和法律的特权。')},
  {q:o('Which was China’s first Constitution, and which one is in force today?','新中国第一部宪法和现行宪法分别是哪一年通过的？'), options:[o('1954; 1982','1954年；1982年'),o('1949; 1954','1949年；1954年'),o('1982; 2018','1982年；2018年'),o('1954; 2018','1954年；2018年')], answer:0, explain:o('2018 was the fifth amendment to the 1982 Constitution, not a new constitution.','2018年是对1982年宪法的第五次修改，不是制定新宪法。')}
];

/* ===== Sort ===== */
const SORT = {
  bins:[{id:'c',en:'The Constitution',zh:'宪法'},{id:'l',en:'Ordinary laws',zh:'普通法律'}],
  items:[
    {en:'Sets out the most basic questions of national life',zh:'规定国家生活中的根本问题',bin:'c'},
    {en:'Has supreme legal force',zh:'具有最高的法律效力',bin:'c'},
    {en:'An amendment needs at least 2/3 of all NPC deputies',zh:'修改须全国人大全体代表三分之二以上多数通过',bin:'c'},
    {en:'The basis on which other laws are written',zh:'是其他法律的立法基础和立法依据',bin:'c'},
    {en:'Called the “mother law”',zh:'被称为“母法”',bin:'c'},
    {en:'Each covers one area of national life',zh:'规定国家生活中某一方面的问题',bin:'l'},
    {en:'Passed by more than half of all NPC deputies',zh:'由全国人大全体代表过半数通过',bin:'l'},
    {en:'Fill in the details of the Constitution',zh:'是对宪法的具体化',bin:'l'},
    {en:'Begin with “enacted in accordance with the Constitution”',zh:'开头写明“根据宪法，制定本法”',bin:'l'},
    {en:'Example: the Law on the Protection of Minors',zh:'例如《未成年人保护法》',bin:'l'}
  ]
};

const copy = new Set();
const escapeHtml = text => String(text).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
function localized(tag, text, attributes = ''){
  copy.add(text);
  return '<' + tag + ' ' + attributes + ' data-zh="' + escapeHtml(text.zh) + '">' + escapeHtml(text.en) + '</' + tag + '>';
}

function list(notes){
  return '<ul>' + notes.en.map((en, i) => localized('li', o(en, notes.zh[i]))).join('') + '</ul>';
}

function references(host, items){
  host.innerHTML = items.map(item => '<article class="reference">' + localized('h4', item.name)
    + '<p class="pinyin" lang="en" data-noread>' + escapeHtml(item.pinyin) + '</p>'
    + (item.maker ? localized('p', item.maker) : '')
    + list(item.notes) + '</article>').join('');
}

function setPressed(buttons, index){
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
}

function selector(container, buttons){
  const panels = Array.from(container.children);
  return index => {
    panels.forEach((panel, i) => {
      panel.toggleAttribute('inert', i !== index);
      panel.setAttribute('aria-hidden', String(i !== index));
    });
    setPressed(buttons, index);
  };
}

function pyramid(){
  const stage = $('#tower'), labels = $('#tierLabels'), buttons = $$('#pyr button');
  labels.innerHTML = layers.map(layer => '<div data-view>' + localized('p', layer.maker, 'class="tier-maker"')
    + localized('p', layer.text, 'class="tier-job"') + '</div>').join('');
  const select = selector(labels, buttons);
  select(0);
  buttons.forEach((button, i) => button.onclick = () => select(i));
  if (window.IntersectionObserver){
    new IntersectionObserver(([entry]) => stage.classList.toggle('in-view', entry.isIntersecting)).observe(stage);
  } else stage.classList.add('in-view');
  references($('#layerNotes'), layers);
}

function timelineExplorer(){
  const range = $('#tlR'), year = $('#tlYear'), prev = $('#tlPrev'), next = $('#tlNext');
  const ticks = $('#tlTicks'), card = $('#tlCard');
  ticks.innerHTML = timeline.map(event => '<button type="button">' + event.year + '</button>').join('');
  card.innerHTML = timeline.map(event => '<article data-view>' + localized('p', event.kind, 'class="timeline-kind"')
    + localized('h3', event.title) + list(event.notes) + '</article>').join('');
  const buttons = $$('button', ticks), select = selector(card, buttons);
  const go = index => {
    const event = timeline[index];
    range.value = index;
    range.setAttribute('aria-valuetext', event.year);
    year.value = event.year;
    prev.disabled = index === 0;
    next.disabled = index === timeline.length - 1;
    select(index);
  };
  range.oninput = () => go(+range.value);
  prev.onclick = () => go(+range.value - 1);
  next.onclick = () => go(+range.value + 1);
  buttons.forEach((button, i) => button.onclick = () => go(i));
  go(0);
}

function vote(){
  const range = $('#vR'), result = $('#vN'), fill = $('#vF'), law = $('#vLaw'), amendment = $('#vCon');
  const buttons = $$('#voteMarks button');
  const number = new Intl.NumberFormat('en-US');
  const yes = o('Passes', '通过'), no = o('Falls short', '未达到门槛');
  copy.add(yes);
  copy.add(no);
  const report = (output, passes) => {
    output.textContent = L(passes ? yes : no);
    output.classList.toggle('passed', passes);
  };
  const update = () => {
    const total = +range.value;
    result.value = number.format(total);
    fill.style.transform = 'scaleX(' + (total / +range.max) + ')';
    report(law, total > 1500);
    report(amendment, total >= 2000);
    setPressed(buttons, buttons.findIndex(button => +button.dataset.votes === total));
  };
  buttons.forEach(button => button.onclick = () => { range.value = button.dataset.votes; update(); });
  range.oninput = update;
  Lab.onLang(update);
}

function caseFiles(){
  const scenes = $('#caseScene'), tabs = $('#caseTabs');
  scenes.innerHTML = cases.map(file => '<article class="case-body" data-view>'
    + '<div class="case-title"><span aria-hidden="true">' + file.icon + '</span>' + localized('h3', file.title) + '</div>'
    + localized('p', file.scene) + '<ol class="flow">'
    + file.steps.map(([title, explanation]) => '<li>' + localized('strong', title) + localized('p', explanation) + '</li>').join('')
    + '</ol></article>').join('');
  tabs.innerHTML = cases.map(file => localized('button', file.tab, 'type="button" class="btn ghost"')).join('');
  const buttons = $$('button', tabs), select = selector(scenes, buttons);
  const label = o('Case files', '案例');
  copy.add(label);
  Lab.onLang(() => tabs.setAttribute('aria-label', L(label)));
  buttons.forEach((button, i) => button.onclick = () => select(i));
  select(0);
  references($('#ideas'), ideas);
}

function placesMap(){
  const host = $('#placesMap'), picker = $('#mapPins');
  picker.innerHTML = places.map(place => localized('button', place, 'type="button" class="btn ghost"')).join('');
  const buttons = $$('button', picker);
  const map = LabMap.create(host, {
    base:'china', extent:[[106, 26], [128, 44]], height:360,
    pins:places, regionLabels:false,
    onSelect: pin => setPressed(buttons, places.findIndex(place => place.id === pin.id))
  });
  const text = map.helpers.text;
  map.helpers.text = (label, x, y, options = {}) => text(label, x, y, { ...options, s:Math.max(14, options.s || 14) });
  buttons.forEach((button, i) => button.onclick = () => map.select(places[i].id));
  const accessible = o('Map from Hangzhou to Beijing', '从杭州到北京的地图');
  Lab.onLang(() => {
    $('canvas', host).setAttribute('aria-label', L(accessible));
    $$('.lm-zoom button', host).forEach(button => button.setAttribute('aria-label', button.title));
  });
  $('canvas', host).setAttribute('role', 'img');
  map.select(places[0].id);
  copy.add(accessible);
  places.forEach(place => {
    copy.add(place.info);
    copy.add(o(place.en + '. ' + place.info.en, place.zh + '。' + place.info.zh));
  });
}

function gallery(){
  const host = $('#gallery');
  let opener = null;
  const decorate = () => {
    $$('.lp-credit, .lp-ext, .lp-kind', host).forEach(label => label.setAttribute('data-noread', ''));
    $$('.lp-cap > b', host).forEach(caption => caption.classList.add('pline'));
    $$('.lp-imgwrap:not(.lp-media)', host).forEach(tile => {
      tile.tabIndex = 0;
      tile.setAttribute('role', 'button');
      tile.setAttribute('aria-label', $('img', tile).alt);
    });
  };
  const photo = $('.archive img');
  const archiveAlt = o('Deputies gather around a ballot box during the 1954 vote.', '1954年表决时，代表们在投票箱旁投票。');
  copy.add(archiveAlt);
  Lab.onLang(() => { photo.alt = L(archiveAlt); });
  LabPhotos.render(host, PHOTOS.map(item => item.local ? { ...item, src:item.local, full:item.local } : item));
  decorate();
  new MutationObserver(decorate).observe(host, { childList:true, subtree:true });
  host.addEventListener('click', event => {
    opener = event.target.closest('.lp-imgwrap[role="button"]');
  });
  host.addEventListener('keydown', event => {
    if (event.target.matches('[role="button"]') && ['Enter', ' '].includes(event.key)){
      event.preventDefault();
      event.target.click();
    }
  });
  // The gallery uses the shared photo lightbox. Keep its credits out of read-aloud, too.
  new MutationObserver(changes => {
    if (!changes.some(change => [...change.addedNodes, ...change.removedNodes].some(node => node.matches?.('.lp-view')))) return;
    const modal = $('.lp-view');
    if (!modal){
      opener?.focus({ preventScroll:true });
      opener = null;
      return;
    }
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', $('.lp-view .cap b').textContent);
    $$('.lp-view .cap small, .lp-view .ytlink').forEach(credit => credit.setAttribute('data-noread', ''));
    $('.lp-view .x').focus({ preventScroll:true });
  }).observe(document.body, { childList:true });
  PHOTOS.forEach(photo => copy.add(photo));
}

function practice(){
  const sort = $('#sort');
  function enableKeys(){
    $$('.pool .chip, .bin', sort).forEach(control => {
      control.setAttribute('role', 'button');
      control.tabIndex = 0;
    });
    $$('.bin .chip[role]', sort).forEach(chip => {
      chip.removeAttribute('role');
      chip.removeAttribute('tabindex');
    });
  }
  Lab.sort(sort, SORT);
  enableKeys();
  new MutationObserver(enableKeys).observe(sort, { childList:true, subtree:true });
  sort.addEventListener('keydown', event => {
    if (event.target.matches('[role="button"]') && ['Enter', ' '].includes(event.key)){
      event.preventDefault();
      event.target.click();
    }
  });
  Lab.quiz($('#quiz'), QUIZ, { count:10 });
  SORT.bins.concat(SORT.items).forEach(item => copy.add(item));
}

// Include text from inactive timeline cards, examples, and closed reading panels in the recordings.
Lab.readAll(() => {
  const translations = $$('main [data-zh], .constitution-hero [data-zh]').filter(el => !el.closest('[data-noread], [data-read-control]'));
  return [...copy, ...translations.map(el => o(el.dataset.en ?? el.textContent, el.dataset.zh))]
    .flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
});

Lab.ready(() => {
  pyramid();
  timelineExplorer();
  vote();
  caseFiles();
  placesMap();
  gallery();
  practice();
  requestAnimationFrame(() => {
    window.LabPinyin?.refresh();
    document.documentElement.classList.remove('constitution-loading');
  });
});
})();
