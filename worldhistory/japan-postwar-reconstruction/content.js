(() => {
  'use strict';
  const t = (en, zh) => ({ en, zh });
  const ndl = 'https://www.ndl.go.jp';
  const election = ndl + '/modern/e/cha5/description05.html';
  const law = 'https://hourei.ndl.go.jp/simple/detail?current=-1&lawId=0000037435';
  const constitution = ndl + '/constitution/e/shiryo/04/131shoshi.html';
  const occupation = 'https://history.state.gov/milestones/1945-1952/japan-reconstruction';
  const landPolicy = 'https://ndlsearch.ndl.go.jp/en/rnavi/db/cabinet/s21_22/bib00734';
  const chronology = ndl + '/constitution/e/etc/history.html';
  const constitutionText = ndl + '/constitution/e/etc/c01.html';
  const imageCredits = {
    law: { credit: t('Scan by the National Archives of Japan', '扫描件由日本国立公文书馆提供'), url: 'https://www.digital.archives.go.jp/file/138583' },
    photo: { credit: t('Photo by an unknown photographer', '摄影者不详'), url: 'https://commons.wikimedia.org/wiki/File:First_Japanese_Congresswomen.jpg' },
    tokyo: { credit: t('Photo by the U.S. Army Air Forces', '美国陆军航空队摄'), url: 'https://commons.wikimedia.org/wiki/File:A_view_of_Tokyo_after_an_incendiary_bombing.jpg' },
    constitution: { credit: t('Scan by the National Diet Library', '扫描件由日本国立国会图书馆提供'), url: 'https://commons.wikimedia.org/wiki/File:Nihon-Koku_Kenpo_2.png' }
  };

  const layers = {
    government: { symbol: '◆', name: t('Government', '国家制度') },
    voting: { symbol: '●', name: t('Voting', '选举') },
    land: { symbol: '▰', name: t('Farmland', '农地') },
    economy: { symbol: '▲', name: t('Economy', '经济') }
  };
  const milestone = (year, shortDate, layer, date, title, body, url, label, image) =>
    ({ year, shortDate, layer, date, title, body, url, label, image });
  const milestones = [
    milestone('1945', t('Sep 1945', '1945年9月'), 'government', t('September 2, 1945', '1945年9月2日'),
      t('Japan formally surrenders', '日本正式签署投降书'),
      t('Japan announced its surrender in August and signed the surrender document on September 2. The United States led the Allied occupation. Its authorities supervised Japan’s disarmament.',
        '日本在8月宣布投降，9月2日正式签署投降书。美国主导盟军对日占领，盟军占领当局监督日本解除武装。'),
      chronology, t('National Diet Library timeline', '日本国立国会图书馆年表'), 'tokyo'),
    milestone('1945', t('Dec 1945', '1945年12月'), 'voting', t('December 17, 1945', '1945年12月17日'),
      t('The election law changes', '选举法修订'),
      t('Japan revised its election law. Women gained the right to vote and run for the House of Representatives. The voting age dropped from 25 to 20.',
        '日本修订选举法，女性获得了众议院选举的投票资格和参选资格。最低投票年龄从25岁降到20岁。'),
      law, t('Election law record', '选举法档案'), 'law'),
    milestone('1946', t('Apr 1946', '1946年4月'), 'voting', t('April 10, 1946', '1946年4月10日'),
      t('The first postwar election', '战后第一次大选'),
      t('Women voted and ran for seats in a Japanese national election for the first time. Thirty-nine women won seats in the House of Representatives.',
        '日本女性首次在全国选举中投票和参选。共有39名女性当选众议员。'),
      election, t('Election poster and results', '选举海报与结果'), 'photo'),
    milestone('1946', t('Oct 1946', '1946年10月'), 'land', t('October 21, 1946', '1946年10月21日'),
      t('A new round of land reform', '新一轮农地改革'),
      t('With the occupation authorities pressing for change, Japan published new land reform laws. The government bought land covered by the program. It sold the land to tenant farmers, who had paid rent to work it.',
        '在占领当局推动下，日本公布了新的农地改革法令。政府收购符合条件的农地，再卖给原先租地耕种的佃农。'),
      ndl + '/constitution/e/etc/history04.html', t('National Diet Library timeline', '日本国立国会图书馆年表')),
    milestone('1946', t('Nov 1946', '1946年11月'), 'government', t('November 3, 1946', '1946年11月3日'),
      t('The constitution is published', '新宪法公布'),
      t('Occupation officials prepared a draft. Japan’s government worked from it and submitted a revised bill. The Japanese legislature debated and approved the revision before publication.',
        '占领当局先拟订草案。日本政府以此为基础，提出修订案。日本议会审议并通过修订案，随后新宪法正式公布。'),
      constitution, t('Official Gazette and archive notes', '《官报》与档案说明'), 'constitution'),
    milestone('1947', t('May 1947', '1947年5月'), 'government', t('May 3, 1947', '1947年5月3日'),
      t('The constitution takes effect', '新宪法生效'),
      t('Sovereignty means the highest power to govern. The constitution placed that power with the people. It made the emperor a symbol of the state.',
        '主权指国家的最高权力。新宪法规定主权属于人民，天皇是国家的象征。'),
      constitutionText, t('Read the Constitution of Japan', '阅读《日本国宪法》'), 'constitution'),
    milestone('1950', t('1950', '1950年'), 'economy', t('From 1950', '1950年起'),
      t('Supply orders help factories recover', '物资订单带动工厂复苏'),
      t('After the Korean War began, the U.S. military bought supplies and services from Japanese businesses. These orders helped raise output as Japan recovered.',
        '朝鲜战争爆发后，美军向日本企业采购物资和服务。这些订单推动了生产，促进了日本经济复苏。'),
      occupation, t('U.S. State Department history', '美国国务院历史资料')),
    milestone('1951', t('Sep 1951', '1951年9月'), 'government', t('September 8, 1951', '1951年9月8日'),
      t('The peace treaty is signed', '《旧金山和约》签署'),
      t('Japan and many Allied countries signed a peace treaty in San Francisco. Japan’s legislature later ratified it. The treaty took effect the following year.',
        '日本与许多同盟国在旧金山签署和约。此后，日本国会批准了和约。和约于次年生效。'),
      ndl + '/modern/e/cha5/description14.html', t('Peace treaty archive', '和约档案')),
    milestone('1952', t('Apr 1952', '1952年4月'), 'government', t('April 28, 1952', '1952年4月28日'),
      t('The occupation ends', '盟军占领结束'),
      t('The San Francisco Peace Treaty took effect. The Allied occupation ended, and Japan regained independence. Economic rebuilding continued.',
        '《旧金山和约》生效。盟军占领结束，日本恢复独立，经济重建仍在继续。'),
      ndl + '/modern/e/cha5/description14.html', t('Peace treaty archive', '和约档案'))
  ];

  const sources = [
    {
      key: 'law', type: t('Law', '法令'), date: milestones[1].date, title: t('Revised election law', '修订后的选举法'),
      before: t('Women could not vote in national elections. The voting age for men was 25.', '女性不能在全国选举中投票，男性的最低投票年龄为25岁。'),
      after: t('Women and men aged 20 or older could vote under the revised rules.', '新选举法规定，年满20岁的男女可以投票。'),
      read: t('Use the archive date to place the signed law in time. The revised rules were published about four months before the election.', '根据档案日期确定这份签署原件的时间。新规则在大选约四个月前公布。'),
      url: law, link: t('Election law archive', '选举法档案'),
      image: 'election-law.jpg', alt: t('A scan from the signed original of Japan’s revised election law.', '日本修订后选举法签署原件的扫描图。'),
      credit: t('Scan: National Archives of Japan · Public domain · Cropped', '扫描件：日本国立公文书馆 · 公有领域 · 已裁切'),
      imageUrl: 'https://www.digital.archives.go.jp/file/138583'
    },
    {
      key: 'photo', type: t('Photograph', '照片'), date: t('1946', '1946年'), title: t('Women in the House', '众议院里的女性议员'),
      before: t('The House of Representatives had no women members.', '众议院原先没有女性议员。'),
      after: t('In April 1946, 39 women won seats in the House of Representatives.', '1946年4月，39名女性当选众议员。'),
      read: t('Notice the rows of desks. The photo shows women serving in the legislature. The election record gives the total elected.',
        '留意一排排议员座席。照片记录了女性担任议员的情景。当选人数来自选举记录。'),
      url: election, link: t('Election archive and poster', '选举档案与海报'),
      image: 'elected-women.jpg', alt: t('Women seated in the House of Representatives.', '坐在众议院议事厅里的女性议员。'),
      credit: t('Photo: Unknown photographer · Public domain', '摄影：作者不详 · 公有领域'),
      imageUrl: 'https://commons.wikimedia.org/wiki/File:First_Japanese_Congresswomen.jpg'
    },
    {
      key: 'land', type: t('Cabinet decision', '内阁决定'), date: t('July 25, 1946', '1946年7月25日'), title: t('Farmland reform plan', '农地改革方案'),
      before: t('Many tenant farmers paid rent to cultivate land that belonged to someone else.', '许多佃农缴纳地租，耕种他人所有的土地。'),
      after: t('The state bought and resold eligible farmland. Many tenant farmers became owners of the land they worked.', '政府收购并转卖符合条件的农地，许多佃农拥有了自己耕种的土地。'),
      read: t('The July plan describes how the state would buy and resell land. Revised laws followed in October.',
        '7月的方案说明了政府将如何收购和转卖农地。相关修订法令在10月公布。'),
      url: landPolicy, link: t('Read the Cabinet decision', '阅读内阁决定')
    },
    {
      key: 'constitution', type: t('Official Gazette', '《官报》'), date: milestones[4].date, title: t('New constitution', '新宪法'),
      before: t('Under the previous constitution, the emperor held sovereign authority.', '旧宪法规定天皇掌握统治权。'),
      after: t('The new constitution placed sovereignty with the people and made the emperor a symbol of the state.', '新宪法规定主权属于人民，天皇是国家的象征。'),
      read: t('This copy records publication on November 3, 1946. The new rules took effect on May 3, 1947.',
        '这份《官报》记录了宪法的公布日期：1946年11月3日。新宪法于1947年5月3日生效。'),
      url: constitution, link: t('Read the archive notes', '阅读档案说明'),
      image: 'constitution.jpg', alt: t('The opening pages of the special Official Gazette edition announcing the constitution.', '刊载新宪法的《官报》号外开篇。'),
      credit: t('Scan: National Diet Library · Public domain · Resized', '扫描件：日本国立国会图书馆 · 公有领域 · 已缩小'),
      imageUrl: 'https://commons.wikimedia.org/wiki/File:Nihon-Koku_Kenpo_2.png'
    }
  ];

  const claims = {
    'law+photo': t('The December 1945 law let women vote and run. The 1946 photo shows women serving in the legislature after the election.',
      '1945年12月的选举法让女性获得投票和参选资格。1946年的照片记录了当选女性在议会任职的情景。'),
    'constitution+law': t('Japan changed election rules in December 1945. It published a new framework for government in November 1946.',
      '1945年12月，日本修改了选举规则。1946年11月，日本公布了规定国家制度的新宪法。'),
    'land+law': t('Postwar reforms reached both the ballot box and the farm. The December 1945 law widened voting rights. The July 1946 plan changed how farmers could get land.',
      '战后改革涉及选举和农地。1945年12月的选举法扩大了投票权。1946年7月的方案改变了农民取得土地的途径。'),
    'constitution+photo': t('Women took seats after the April 1946 election. Later that year, the published constitution placed sovereignty with the people.',
      '1946年4月大选后，女性进入众议院。同年公布的新宪法规定主权属于人民。'),
    'land+photo': t('The 1946 election brought women into the legislature. The July reform plan aimed to help tenant farmers own their fields.',
      '1946年大选后，女性进入议会。同年7月的改革方案旨在帮助佃农成为土地所有者。'),
    'constitution+land': t('The July 1946 plan addressed who could own farmland. The constitution published in November set out who held governing authority.',
      '1946年7月的方案涉及农地所有权。11月公布的宪法规定了国家权力的归属。')
  };

  const q = (prompt, options, explain) => ({ q: prompt, options, explain, answer: 0 });
  const quiz = [
    q(t('Which sequence puts the events in order?', '下列事件按时间先后排列，哪一项正确？'), [
      t('Surrender → first postwar election → new constitution takes effect → occupation ends', '日本投降→战后第一次大选→新宪法生效→占领结束'),
      t('First postwar election → surrender → occupation ends → new constitution takes effect', '战后第一次大选→日本投降→占领结束→新宪法生效'),
      t('Surrender → occupation ends → first postwar election → new constitution takes effect', '日本投降→占领结束→战后第一次大选→新宪法生效')
    ], t('The four events occurred in 1945, 1946, 1947 and 1952, in that order.', '这四件事依次发生在1945年、1946年、1947年和1952年。')),
    q(t('What role did the United States play after Japan surrendered?', '日本投降后，美国发挥了什么作用？'), [
      t('It led the Allied occupation and pressed for reforms.', '主导盟军对日占领，推动改革。'),
      t('It took over every local Japanese office.', '接管日本所有地方机构。'),
      t('It joined the occupation after the peace treaty took effect.', '和约生效后才参与占领。')
    ], t('The U.S. led the occupation. Japanese government bodies continued to operate and helped carry out reforms.', '美国主导占领。日本的政府机构继续运作，并参与落实改革。')),
    q(t('Why could women vote in the April 1946 election?', '为什么日本女性能在1946年4月的大选中投票？'), [
      t('Japan revised the election law in December 1945.', '日本于1945年12月修订了选举法。'),
      t('The new constitution took effect before the election.', '新宪法在大选前已经生效。'),
      t('The peace treaty expanded voting rights.', '和约扩大了投票权。')
    ], t('The election law changed in December 1945. The constitution took effect later, in May 1947.', '选举法在1945年12月修订，新宪法直到1947年5月才生效。')),
    q(t('What can the photograph of women in the House show directly?', '众议院里的女性议员照片能直接证明什么？'), [
      t('Women occupied seats in the legislature.', '有女性在议会中担任议员。'),
      t('Exactly how many women voted that day.', '当天投票的女性总人数。'),
      t('The full text of the revised election law.', '修订后的选举法全文。')
    ], t('The image shows women in the legislative chamber. Voting totals and legal wording require other records.', '照片显示女性坐在议事厅里。投票人数和法条原文需要查阅其他资料。')),
    q(t('What did Japan’s postwar land reform change?', '日本战后农地改革改变了什么？'), [
      t('Who could own the land that tenant farmers worked.', '佃农耕种的土地由谁所有。'),
      t('The date of the general election.', '全国大选的日期。'),
      t('The emperor’s constitutional role.', '宪法规定的天皇地位。')
    ], t('Japan’s government bought land covered by the program and sold it to tenant farmers.', '日本政府收购符合条件的农地，再卖给租地耕种的农民。')),
    q(t('Which change came with Japan’s new constitution?', '日本新宪法带来了哪项变化？'), [
      t('Sovereignty belonged to the people, and the emperor became a symbol of the state.', '主权属于人民，天皇成为国家的象征。'),
      t('Every tenant farmer automatically received free land.', '每位佃农都自动获得免费土地。'),
      t('The occupation ended when the constitution was published.', '宪法一公布，盟军占领就结束了。')
    ], t('The constitution set the basic rules of government. It was published in 1946 and took effect in 1947.', '宪法规定国家治理的基本规则。新宪法于1946年公布，1947年生效。')),
    q(t('Why did economic recovery continue after the new constitution took effect?', '为什么新宪法生效后，经济复苏仍在继续？'), [
      t('Restoring production required time, equipment, materials and orders.', '恢复生产需要时间、设备、原材料和订单。'),
      t('All businesses had to wait for the high-speed railway.', '所有企业都必须等到高速铁路开通。'),
      t('The constitution set a future date for factories to reopen.', '宪法规定了工厂重新开工的日期。')
    ], t('A law has an effective date. Reopening factories and building transport links took years.', '法令有明确的生效日期。恢复工厂生产、建设交通设施却要花上多年。')),
    q(t('Which pair best shows both a new voting rule and a result of using it?', '哪两份史料最能共同说明选举规则的变化及其结果？'), [
      t('The 1945 election law and the photo of women elected in 1946.', '1945年选举法与1946年当选女性议员的照片。'),
      t('The 1946 land reform plan and the 1951 peace treaty.', '1946年农地改革方案与1951年和约。'),
      t('The 1945 Tokyo photo and the 1964 train travel times.', '1945年东京照片与1964年列车用时。')
    ], t('The law shows who could vote and run. The photo shows that women won seats in the next election.', '选举法说明谁有资格投票和参选。照片记录了随后那次大选选出的女性议员。'))
  ];

  window.JapanRebuilds = { t, layers, milestones, sources, claims, quiz, imageCredits };
})();
