(() => {
  'use strict';
  const t = (en, zh) => ({ en, zh });
  const countries = {
    ng: {
      name: t('Nigeria', '尼日利亚'),
      region: t('West Africa', '西非'),
      mapDate: t('October 1, 1960 · Lagos', '1960年10月1日 · 拉各斯'),
      mapNote: t('Nigeria’s independence ceremony took place in Lagos, then the capital.', '尼日利亚在当时的首都拉各斯举行独立庆典。'),
      linkTitle: t('Kumasi · December 1953', '库马西 · 1953年12月'),
      linkNote: t('Newspapers reported that Nnamdi Azikiwe joined West African delegates in the Gold Coast, now Ghana.', '据当时的报纸报道，纳姆迪·阿齐克韦在黄金海岸（今加纳）与西非各地代表会面。'),
      events: [
        {
          key: '1944',
          date: t('1944', '1944年'),
          title: t('A national coalition forms', '成立全国性联盟'),
          note: t('Herbert Macaulay and Nnamdi Azikiwe helped found the National Council of Nigeria and the Cameroons (NCNC). It brought groups together to campaign for self-rule.', '麦考莱和阿齐克韦等人创建了尼日利亚和喀麦隆全国委员会（NCNC）。该组织联合多个团体争取自治。')
        },
        {
          key: '1946',
          date: t('1946–1954', '1946—1954年'),
          title: t('A series of constitutions', '相继制定新宪法'),
          note: t('The Richards Constitution created regional assemblies. Later talks and constitutions gave Nigerian leaders a greater role in government.', '《理查兹宪法》设立了地区议会。此后的谈判和宪法让尼日利亚领导人能更多地参与治理。')
        },
        {
          key: '1953-12',
          date: t('Dec 1953', '1953年12月'),
          title: t('West African delegates meet', '西非各地代表会面'),
          note: t('Newspapers reported that Azikiwe joined West African delegates in Kumasi. Delegates proposed a regional congress to help groups work together across borders.', '据当时的报纸报道，阿齐克韦在库马西与西非各地代表会面。代表们提议成立区域性大会，推动跨国合作。')
        },
        {
          key: '1959-12',
          date: t('Dec 1959', '1959年12月'),
          title: t('An election leads to a coalition', '选举后组建联合政府'),
          note: t('After the federal election, the Northern People’s Congress and the NCNC agreed to govern together. This alliance formed a coalition government. Tafawa Balewa led it as prime minister.', '联邦选举后，北方人民大会党与全国委员会共同组建联合政府。塔法瓦·巴莱瓦出任总理。')
        },
        {
          key: '1960-10-01',
          date: t('Oct 1, 1960', '1960年10月1日'),
          title: t('The Independence Act takes effect', '《独立法》生效'),
          note: t('On October 1, Britain’s responsibility for governing Nigeria ended under the Independence Act. Balewa continued as prime minister.', '10月1日，《独立法》生效。英国政府不再负责治理尼日利亚。巴莱瓦继续担任总理。')
        }
      ]
    },
    ke: {
      name: t('Kenya', '肯尼亚'),
      region: t('East Africa', '东非'),
      mapDate: t('December 12, 1963 · Nairobi', '1963年12月12日 · 内罗毕'),
      mapNote: t('Kenya’s independence celebrations took place in Nairobi, the capital.', '肯尼亚在首都内罗毕举行独立庆典。'),
      linkTitle: t('Manchester · October 1945', '曼彻斯特 · 1945年10月'),
      linkNote: t('Kenyan organizer Jomo Kenyatta met delegates from Africa and abroad at the Pan-African Congress in Britain.', '肯尼亚的乔莫·肯雅塔在英国参加泛非大会，与来自非洲和海外的代表交流。'),
      events: [
        {
          key: '1945-10',
          date: t('Oct 1945', '1945年10月'),
          title: t('The Fifth Pan-African Congress', '第五届泛非大会'),
          note: t('Jomo Kenyatta attended the Fifth Pan-African Congress in Manchester in October 1945. Delegates shared ideas about ending colonial rule.', '1945年10月，乔莫·肯雅塔在曼彻斯特参加第五届泛非大会。代表们交流了结束殖民统治的主张。')
        },
        {
          key: '1952-10',
          date: t('1952–1960', '1952—1960年'),
          title: t('The Mau Mau uprising', '茅茅起义'),
          note: t('The Kenya Land and Freedom Army, called Mau Mau by the British, launched an armed revolt. Britain declared a State of Emergency in October 1952. The Kenya Emergency lasted until 1960.', '肯尼亚土地与自由军发动了武装起义。英国人称这支队伍为“茅茅”。英国于1952年10月宣布肯尼亚进入紧急状态，直到1960年才解除。')
        },
        {
          key: '1962',
          date: t('1962', '1962年'),
          title: t('Talks at Lancaster House', '兰开斯特宫谈判'),
          note: t('Kenyan parties and British officials negotiated rules for self-government in London. Kenyan delegates included leaders from the Kenya African National Union (KANU).', '肯尼亚各党派与英国官员在伦敦协商自治安排。肯尼亚非洲民族联盟（KANU）的领导人也参与了谈判。')
        },
        {
          key: '1963-06-01',
          date: t('Jun 1, 1963', '1963年6月1日'),
          title: t('Kenya gains internal self-rule', '肯尼亚实现内部自治'),
          note: t('KANU won the May election. On June 1, Kenya took charge of its domestic affairs and Kenyatta became prime minister. Full independence followed in December.', '肯尼亚非洲民族联盟在5月的选举中获胜。6月1日，肯尼亚开始管理国内事务。肯雅塔出任总理。同年12月，肯尼亚实现完全独立。')
        },
        {
          key: '1963-12-12',
          date: t('Dec 12, 1963', '1963年12月12日'),
          title: t('The Independence Act takes effect', '《独立法》生效'),
          note: t('Section 1 set December 12, 1963, as the day Britain stopped being responsible for governing Kenya. Kenyatta continued as prime minister.', '《独立法》第1条规定，自1963年12月12日起，英国政府不再负责治理肯尼亚。肯雅塔继续担任总理。')
        }
      ]
    }
  };
  const sources = [
    {
      id: 'nigeria-act',
      tab: t('Nigeria’s law', '尼日利亚独立法'),
      title: t('Nigeria Independence Act 1960', '《1960年尼日利亚独立法》'),
      credit: t('UK Parliament · Section 1 · Original printing', '英国议会 · 第1条 · 原版印刷件'),
      date: t('October 1, 1960', '1960年10月1日'),
      poster: t('Scan of section 1 of the Nigeria Independence Act', '尼日利亚独立法第1条扫描件'),
      summary: t('The Act is dated July 29. Section 1 names October 1 as the “appointed day.” Britain’s responsibility for governing Nigeria ended on that day.', '这部法律标注的日期是7月29日。第1条将10月1日定为生效日。从这一天起，英国政府不再负责治理尼日利亚。'),
      insight: t('Use this to establish when the transfer took effect. To trace the coalition that preceded it, look for election records or accounts of negotiations.', '这份史料能确定政权移交的日期。要追溯联合政府的形成，还可以查阅选举记录或谈判纪要。'),
      link: t('Open the original PDF', '打开原版 PDF'),
      url: 'https://www.legislation.gov.uk/ukpga/1960/55/pdfs/ukpga_19600055_en.pdf#page=2',
      scan: true
    },
    {
      id: 'kenya-act',
      tab: t('Kenya’s law', '肯尼亚独立法'),
      title: t('Kenya Independence Act 1963', '《1963年肯尼亚独立法》'),
      credit: t('UK Parliament · Section 1 · Original printing', '英国议会 · 第1条 · 原版印刷件'),
      date: t('December 12, 1963', '1963年12月12日'),
      poster: t('Scan of section 1 of the Kenya Independence Act', '肯尼亚独立法第1条扫描件'),
      summary: t('The Act is dated December 3. Section 1 names December 12 as the “appointed day.” Britain’s responsibility for governing Kenya ended on that day.', '这部法律标注的日期是12月3日。第1条将12月12日定为生效日。从这一天起，英国政府不再负责治理肯尼亚。'),
      insight: t('The Act dates the legal change. Accounts of the Lancaster House talks help explain how people negotiated the rules for self-government.', '这部法律记录了政权移交的日期。兰开斯特宫谈判的记录，可以帮助我们了解各方怎样协商自治安排。'),
      link: t('Open the original PDF', '打开原版 PDF'),
      url: 'https://www.legislation.gov.uk/ukpga/1963/54/pdfs/ukpga_19630054_en.pdf#page=2',
      scan: true
    },
    {
      id: 'manchester',
      tab: t('Manchester records', '曼彻斯特档案'),
      title: t('Records of how the Manchester congress was organized', '曼彻斯特泛非大会的筹办记录'),
      credit: t('People’s History Museum · Membership book and museum account', '人民历史博物馆 · 会员名册与馆方解说'),
      date: t('1945', '1945年'),
      poster: t('Fifth Pan-African Congress', '第五届泛非大会'),
      summary: t('Kenyatta met delegates at the Fifth Pan-African Congress in October 1945. The membership book belonged to a Manchester association involved in organizing the congress.', '1945年10月，肯雅塔在第五届泛非大会上与各地代表会面。曼彻斯特的一个团体参与筹办大会。这份名册记下了该团体的成员。'),
      insight: t('The membership book lists people’s names and addresses, including Kenyatta’s. Historians use those entries to identify who took part in the Manchester association.', '名册记录了成员的姓名和地址，其中有肯雅塔。历史研究者可以据此了解哪些人参与了这个地方组织。'),
      link: t('See the membership book at the museum', '到博物馆网站看会员名册'),
      url: 'https://phm.org.uk/blogposts/africa-speaks-in-manchester-pan-africanism-manchester-and-a-collection-gem/'
    },
    {
      id: 'kumasi',
      tab: t('Kumasi telegram', '库马西会议电报'),
      title: t('A West African meeting in Kumasi', '西非代表在库马西会面'),
      credit: t('U.S. consul in Accra · Telegram of December 8, 1953', '美国驻阿克拉领事 · 1953年12月8日电报'),
      date: t('1953', '1953年'),
      poster: t('Conference of West African nationalists', '西非民族主义者会议'),
      summary: t('A U.S. consul reported on the Kumasi meeting in a telegram, a message sent by wire. He cited local newspapers that listed Azikiwe among those attending.', '美国领事用电报向本国报告了库马西会议的情况。他援引当地报纸，提到阿齐克韦也出席了会议。'),
      insight: t('Delegates proposed a West African congress. The telegram records a proposal, so look for later records to see what happened next.', '代表们提议成立西非大会。电报记录的是当时的提议，后来怎样发展，还要查阅后续史料。'),
      link: t('Read the telegram and its notes', '阅读电报原文与注释'),
      url: 'https://history.state.gov/historicaldocuments/frus1952-54v11p1/d24'
    }
  ];
  const quiz = [
    {
      q: t('Where are Nigeria and Kenya on the map?', '尼日利亚和肯尼亚分别位于哪里？'),
      options: [t('Nigeria in West Africa, Kenya in East Africa', '尼日利亚在西非，肯尼亚在东非'), t('Nigeria in East Africa, Kenya in West Africa', '尼日利亚在东非，肯尼亚在西非'), t('Both in West Africa', '都在西非'), t('Both in East Africa', '都在东非')],
      answer: 0,
      explain: t('Lagos marks Nigeria in West Africa. Nairobi marks Kenya in East Africa.', '拉各斯位于西非的尼日利亚，内罗毕位于东非的肯尼亚。')
    },
    {
      q: t('Which dates mark full independence?', '哪组日期是两国实现完全独立的日期？'),
      options: [t('Both on October 1, 1960', '两国都是1960年10月1日'), t('Nigeria on October 1, 1960, and Kenya on December 12, 1963', '尼日利亚是1960年10月1日，肯尼亚是1963年12月12日'), t('Nigeria in 1959 and Kenya in June 1963', '尼日利亚是1959年，肯尼亚是1963年6月'), t('Kenya in 1960 and Nigeria in 1963', '肯尼亚是1960年，尼日利亚是1963年')],
      answer: 1,
      explain: t('Each Act’s appointed day gives the legal date. Nigeria’s date came first.', '两部独立法各自规定了生效日期。尼日利亚先于肯尼亚独立。')
    },
    {
      q: t('Which sequence fits Nigeria’s timeline?', '哪一项符合尼日利亚的历史顺序？'),
      options: [t('Independence, then the 1959 election', '先独立，后举行1959年选举'), t('The 1959 election, then the founding of the NCNC', '先举行1959年选举，后成立全国委员会'), t('The NCNC forms, parties form a coalition, and Nigeria becomes independent', '成立全国委员会，组建联合政府，尼日利亚独立'), t('Parties form a coalition, then the NCNC is founded', '先组建联合政府，后成立全国委员会')],
      answer: 2,
      explain: t('The NCNC formed in 1944. The coalition followed the 1959 election. Independence came in 1960.', '全国委员会成立于1944年。1959年选举后，两党组建联合政府。尼日利亚于1960年独立。')
    },
    {
      q: t('What happened in Kenya on June 1, 1963?', '1963年6月1日，肯尼亚发生了什么？'),
      options: [t('Kenyatta attended the Manchester congress', '肯雅塔参加曼彻斯特泛非大会'), t('Kenya’s Independence Act took effect', '肯尼亚《独立法》生效'), t('The Lancaster House talks of 1962 began', '1962年兰开斯特宫谈判开始'), t('Kenya gained internal self-rule', '肯尼亚获得内部自治')],
      answer: 3,
      explain: t('Kenyans gained control of internal affairs in June. Full independence followed on December 12.', '肯尼亚在6月开始自行管理内部事务，随后于12月12日实现完全独立。')
    },
    {
      q: t('Which example shows a Pan-African connection across borders?', '哪一例体现了泛非运动中的跨国联系？'),
      options: [t('Kenyatta met delegates from abroad at the Manchester congress', '肯雅塔在曼彻斯特泛非大会与各地代表会面'), t('Nigeria held a federal election in 1959', '尼日利亚在1959年举行联邦选举'), t('Kenya began internal self-rule in June 1963', '肯尼亚于1963年6月开始内部自治'), t('A law named a day for Kenya’s independence', '一部法律规定了肯尼亚的独立日期')],
      answer: 0,
      explain: t('The Congress connected people from Africa and communities abroad who supported self-rule.', '大会把非洲各地和海外社群中支持自治的人们联系起来。')
    },
    {
      q: t('Which source is strongest for dating Nigeria’s legal transfer of power?', '哪份史料最能直接确定尼日利亚政权移交的法定日期？'),
      options: [t('The Manchester membership book', '曼彻斯特的会员名册'), t('Section 1 of the Nigeria Independence Act', '《尼日利亚独立法》第1条'), t('The telegram about Kumasi', '关于库马西会议的电报'), t('A photograph of Balewa in Lagos', '巴莱瓦在拉各斯的照片')],
      answer: 1,
      explain: t('Section 1 names the appointed day and spells out the legal change that began then.', '第1条写明了生效日期，也说明了从这一天起发生的法律变化。')
    },
    {
      q: t('Which claim needs sources beyond Kenya’s Independence Act?', '哪一项需要查阅肯尼亚《独立法》之外的史料？'),
      options: [t('When Britain’s responsibility for governing Kenya ended', '英国政府何时不再负责治理肯尼亚'), t('Which date the Act calls the appointed day', '法律规定哪一天为生效日'), t('How delegates helped shape the rules at the Lancaster House talks', '代表们怎样在兰开斯特宫谈判中参与制定自治规则'), t('Where section 1 appears in the Act', '第1条在这部法律中的位置')],
      answer: 2,
      explain: t('Negotiation records can show what participants proposed. The Act records the formal legal change.', '谈判记录可以说明各方提出了什么主张。《独立法》记录的是正式的法律变化。')
    },
    {
      q: t('Which comparison is supported by the two timelines?', '哪一项比较能从两条时间线中得到支持？'),
      options: [t('The Kumasi meeting took place after both countries became independent', '库马西会议在两国独立之后召开'), t('The two countries became independent on the same day', '两国在同一天独立'), t('Kenya achieved full independence before its Lancaster House talks', '肯尼亚在兰开斯特宫谈判之前就已完全独立'), t('Both paths involved organizing before their legal independence dates', '两国都在法定独立日期之前开展了争取独立的组织活动')],
      answer: 3,
      explain: t('Nigeria’s 1959 coalition and Kenya’s 1962 talks both took place before their respective independence days.', '尼日利亚在1959年选举后组建联合政府，肯尼亚在1962年举行制宪谈判。这些都发生在各自独立之前。')
    },
    {
      q: t('What was a major difference between Kenya’s and Nigeria’s paths to independence?', '肯尼亚与尼日利亚的独立之路有哪项主要区别？'),
      options: [
        t('An armed revolt put pressure on Britain in Kenya, while Nigeria moved toward independence mainly through constitutional talks.', '肯尼亚的武装起义给英国施加了压力，尼日利亚则主要通过制宪谈判走向独立。'),
        t('The Mau Mau uprising took place in Nigeria, while Kenya’s parties focused on elections and talks.', '茅茅起义发生在尼日利亚，而肯尼亚各党派主要通过选举和谈判争取独立。'),
        t('Both countries gained independence after the same armed uprising.', '两国在同一场武装起义后获得独立。'),
        t('Nigeria became independent at the Lancaster House talks on Kenya.', '尼日利亚在有关肯尼亚的兰开斯特宫谈判中获得独立。')
      ],
      answer: 0,
      explain: t('Both countries held talks. In Kenya, the Mau Mau uprising and the Emergency increased pressure on Britain to negotiate.', '两国都举行了谈判。肯尼亚的茅茅起义和紧急状态加大了英国展开谈判的压力。')
    }
  ];
  window.IndependenceArchive = { t, countries, sources, quiz };
})();
