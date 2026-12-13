(() => {
  const pair = (en, zh) => ({en, zh});
  const beats = [
    {
      tab: pair('First two camps', '霸上与棘门'),
      place: pair('Bashang and Jimen', '霸上、棘门'),
      title: pair('Straight into camp', '直驰入营'),
      voice: pair('Narrator', '叙述者'),
      quote: '至霸上及棘门军，直驰入，将以下骑送迎。',
      meaning: pair('The emperor rides straight into both camps. The officers ride out to greet and see him off.', '文帝径直驰入两营。将军和属下骑马迎送。'),
      next: pair('Go to Fine Willow', '前往细柳营')
    },
    {
      tab: pair('The gate stays closed', '守军拒绝放行'),
      place: pair('Outside Fine Willow Camp', '细柳营外'),
      title: pair('The guards stop the party', '守军拦住车驾'),
      voice: pair('Gate officer, repeating the general’s order', '军门都尉转述将军的命令'),
      quote: '“军中闻将军令，不闻天子之诏。”',
      meaning: pair('The guards turn away the advance party. Emperor Wen arrives and is also kept outside.', '守军先拦住先驱。文帝亲自到了，也被拦在营外。'),
      next: pair('Send the envoy', '派使者传话')
    },
    {
      tab: pair('The envoy brings the credential', '使者持节传话'),
      place: pair('Outside Fine Willow Camp', '细柳营外'),
      title: pair('The gate opens', '营门打开'),
      voice: pair('Envoy, carrying the emperor’s words', '使者传达文帝的话'),
      quote: '“吾欲入劳军。”',
      meaning: pair('The envoy brings the emperor’s message and credential. The credential shows that the emperor sent him. Zhou Yafu orders the gate opened.', '文帝的使者持节传话。符节是使者奉命而来的凭证。周亚夫这才下令开门。'),
      next: pair('Continue inside', '继续看营中')
    },
    {
      tab: pair('Slow the horses', '按辔徐行'),
      place: pair('Inside the gate', '营门内'),
      title: pair('The emperor slows down', '文帝放慢车马'),
      voice: pair('Guards at the gate', '壁门士吏'),
      quote: '“将军约，军中不得驱驰。”',
      meaning: pair('The guards state the camp rule. The emperor holds the reins and goes slowly.', '守军说出营规，文帝就拉住缰绳，缓缓前行。'),
      next: pair('Meet Zhou Yafu', '去见周亚夫')
    },
    {
      tab: pair('Military salute', '以军礼相见'),
      place: pair('Inside the camp', '细柳营中'),
      title: pair('Zhou Yafu salutes', '周亚夫行军礼'),
      voice: pair('General Zhou Yafu', '将军周亚夫'),
      quote: '“介胄之士不拜，请以军礼见。”',
      meaning: pair('Zhou Yafu asks to give a military salute in armor. Emperor Wen bows over his carriage rail.', '周亚夫披甲戴盔，请求以军礼相见。文帝扶着车前横木俯身致敬。'),
      next: pair('Return to the gate', '回到开门一幕')
    }
  ];

  const edits = [
    {
      label: beats[1].tab,
      fact: pair('Even the emperor had to wait outside.', '连文帝也须在营门外等候。'),
      narration: pair('The guards refused entry to the advance party and then to Emperor Wen himself.', '守军先拦住先驱，接着又拦住文帝。'),
      full: pair('“The emperor is coming!” said a member of the advance party. The gate officer repeated Zhou’s order. “In camp we take orders from the general. We do not take orders from the emperor here.” The guards also kept Emperor Wen outside.', '先驱说：“天子将要到了！”都尉转述将军的命令：“军中听将军的命令，不听天子的诏令。”文帝到了，守军也没让他进去。')
    },
    {
      label: beats[2].tab,
      fact: pair('The envoy brought the credential and message before Zhou ordered the gate opened.', '使者持节传话，周亚夫才令开门。'),
      narration: pair('An envoy brought the emperor’s credential and message. Zhou Yafu then ordered the gate opened.', '文帝命使者持节传话，周亚夫才下令开门。'),
      full: pair('An envoy brought the emperor’s credential. “I wish to visit the troops,” he said for Emperor Wen. Zhou Yafu then ordered the gate opened.', '使者带来文帝的符节，传话说：“我想进营慰劳军队。”周亚夫这才下令开门。')
    },
    {
      label: beats[3].tab,
      fact: pair('The emperor slowed his horses to follow camp rules.', '文帝遵守营规，按辔徐行。'),
      narration: pair('Emperor Wen followed the camp rule. He held the reins and slowed his horses.', '文帝按营规拉住缰绳，缓缓前行。'),
      full: pair('The guards reminded the party, “The general forbids galloping inside the camp.” Emperor Wen held the reins and went slowly.', '守军提醒随从：“将军规定，军营内不得驱驰。”文帝便拉住缰绳，缓缓前行。')
    },
    {
      label: beats[4].tab,
      fact: pair('Zhou used military etiquette, and Emperor Wen showed respect.', '周亚夫以军礼相见，文帝俯身致敬。'),
      narration: pair('Zhou Yafu gave a military salute in armor. Emperor Wen bowed over the carriage rail.', '周亚夫披甲行军礼。文帝扶着车前横木俯身致敬。'),
      full: pair('Holding his weapon, Zhou Yafu asked, “Please let me greet you with a military salute.” Emperor Wen bowed over the carriage rail.', '周亚夫执兵器行礼，说：“请允许我用军礼拜见。”文帝扶着车前横木俯身致敬。')
    }
  ];

  const caoCompare = {
    quote: '既克，公问其故。',
    alternateQuote: '刿曰：“未可。”',
    when: [
      pair('After the victory', '得胜以后'),
      pair('Beside each action', '在每个行动旁')
    ],
    meaning: [
      pair('Cao Gui gives his reasons after the duke asks. The account of the battle shows his choices first.', '鲁庄公在战后追问，曹刿才说明理由。交战一段先写曹刿的做法。'),
      pair('In this edit, the reader learns each reason as soon as Cao Gui acts.', '试排把理由挪到行动旁。每读到一次行动，就能知道曹刿为什么这样做。')
    ],
    actions: [
      pair('Cao Gui waits through Qi’s three drum calls', '曹刿等齐军三次击鼓'),
      pair('Cao Gui checks the wheel tracks', '曹刿查看车辙'),
      pair('The duke asks why', '鲁庄公追问')
    ],
    reasonLabels: [
      pair('Why he waited', '等待的理由'),
      pair('Why he pursued', '追赶的理由')
    ],
    reasons: [
      pair('By the third drum call, Qi’s troops had lost their courage. Lu’s troops were still ready to fight.', '齐军三次击鼓后，士气已尽。鲁军士气正盛。'),
      pair('He feared an ambush. He decided to pursue after seeing jumbled wheel tracks and fallen flags.', '他担心有埋伏。看到车辙杂乱、旗帜倒下，才决定追赶。')
    ],
    moved: pair('Both reasons have already appeared in this edit.', '试排已在前面交代了两处理由。')
  };

  const part = (original, en, zh) => ({original, translation: pair(en, zh)});
  const readings = [
    {
      title: pair('Fine Willow Camp', '《周亚夫军细柳》'),
      work: '周亚夫军细柳',
      byline: pair('Sima Qian, Records of the Grand Historian · Western Han', '西汉司马迁《史记·绛侯周勃世家》'),
      parts: [
        part('文帝之后六年，|匈奴大入边。乃以宗正刘礼为将军，|军霸上；祝兹侯徐厉为将军，|军棘门；以河内守亚夫为将军，|军细柳：以备胡。',
          'In 158 BCE, Xiongnu forces crossed into Han territory in large numbers. Liu Li oversaw affairs of the imperial family. Emperor Wen appointed him to command at Bashang. Xu Li, the Marquis of Zhuzi, took command at Jimen. Zhou Yafu, the governor of Henei, took command at Fine Willow. The three camps guarded against the Xiongnu advance.',
          '汉文帝后元六年，匈奴大举侵入边境。刘礼是宗正，掌管皇族事务。朝廷任命他为将军，驻守霸上。任命祝兹侯徐厉为将军，驻守棘门。又任命河内郡守周亚夫为将军，驻守细柳，以防备匈奴。'),
        part('上自劳军。|至霸上及棘门军，直驰入，将以下骑送迎。已而之细柳军，|军士吏被甲，锐兵刃，彀弓弩，持满。天子先驱至，|不得入。先驱曰：|“天子且至！”军门都尉曰：|“将军令曰‘军中闻将军令，不闻天子之诏。’”居无何，|上至，又不得入。于是上乃使使持节诏将军：|“吾欲入劳军。”亚夫乃传言开壁门。壁门士吏谓从属车骑曰：|“将军约，军中不得驱驰。”于是天子乃按辔徐行。至营，|将军亚夫持兵揖曰：|“介胄之士不拜，请以军礼见。”天子为动，改容式车。使人称谢：|“皇帝敬劳将军。”成礼而去。',
          'The emperor went in person to visit the troops. He rode straight into Bashang and Jimen. Officers of every rank rode out to meet him and see him off. Then he reached Fine Willow. The soldiers wore armor, had drawn their blades and held their bows fully drawn. The emperor’s advance party arrived and was refused entry. “The emperor is coming!” they said. The gate officer replied, “The general’s order is this. In camp we obey the general’s orders. We do not take orders from the emperor here.” Soon the emperor himself arrived and was also refused entry. He sent an envoy with an official credential. “I wish to visit the troops,” he said through the envoy. Only then did Zhou Yafu send word to open the gate. The guards addressed the emperor’s party. “The general forbids galloping inside the camp.” The emperor gathered his reins and went slowly. Inside, Zhou Yafu held his weapon and saluted. “An officer in armor does not kneel. Please let me greet you with a military salute.” The emperor was moved. His face grew solemn, and he bowed over the carriage rail. He sent someone to say, “The emperor respectfully greets the general and his troops.” When the ceremony was over, he left.',
          '皇帝亲自去慰劳军队。他径直驰入霸上、棘门两营，将军和属下骑马迎送。不久，他来到细柳营。官兵身穿铠甲，兵刃出鞘，弓弩已经拉满。皇帝的先驱到了，守军不准他们进营。先驱说：“天子就要到了！”军门都尉说：“将军有令，军营中只听将军的命令，不听天子的诏令。”过了一会儿，皇帝到了，仍然不能进营。于是，皇帝派使者拿着符节传话：“我要进营慰劳军队。”周亚夫这才传令打开营门。守军对跟随皇帝的车骑说：“将军规定，营里不得驱车奔驰。”皇帝便拉住缰绳，缓缓前行。到了营中，周亚夫手执兵器行礼，说：“披甲戴盔的将领不行跪拜礼，请允许我用军礼拜见。”皇帝受到触动，神色庄重，扶着车前的横木俯下身子。他派人致意说：“皇帝谨向将军和军士致以慰问。”行礼完毕，皇帝离开了军营。'),
        part('既出军门，|群臣皆惊。文帝曰：|“嗟乎，此真将军矣！曩者霸上、棘门军，|若儿戏耳，其将固可袭而虏也。至于亚夫，|可得而犯邪！”称善者久之。',
          'After they left the camp gate, the officials were all surprised. Emperor Wen said, “Ah, this is a true general! What we saw at Bashang and Jimen was like children’s play. Someone could easily surprise and capture those generals. Who could take Zhou Yafu by surprise?” He went on praising Zhou for a long time.',
          '出了营门，群臣都很惊讶。文帝说：“啊，这才是真正的将军！刚才看到的霸上、棘门两营，像儿戏一样。那里的将军很容易被人袭击俘虏。至于周亚夫，谁能侵犯他呢！”文帝称赞了他很久。')
      ],
      gloss: [
        ['军霸上', 'jūn', pair('The verb 军 means to station troops.', '军，驻扎。这里是动词。')],
        ['细柳军', 'jūn', pair('Here the noun 军 means the camp.', '军，军营。这里是名词。')],
        ['被甲', 'pī jiǎ', pair('To put on armor. Here 被 has the sound and meaning of 披.', '披着铠甲。“被”同“披”。')],
        ['彀弓弩', 'gòu gōng nǔ', pair('To draw bows and crossbows.', '拉开弓和弩。')],
        ['使使持节', 'shǐ shǐ chí jié', pair('Send an envoy carrying an official credential. The first 使 means “send.” The second means “envoy.”', '派使者持符节。前一个“使”是派遣，后一个“使”是使者。')],
        ['按辔', 'àn pèi', pair('To hold the reins and control the horses.', '拉住缰绳，控制车马。')],
        ['介胄', 'jiè zhòu', pair('Here it means to wear armor and a helmet.', '这里指穿铠甲、戴头盔。')],
        ['改容式车', 'gǎi róng shì chē', pair('He looks solemn and bows over the carriage rail. The character 式 here means to hold the rail, 轼.', '神色变得庄重，扶着车前横木俯身致敬。“式”同“轼”，这里指扶轼。')],
        ['称谢', 'chēng xiè', pair('To give a greeting or show respect.', '致意，表示问候。')],
        ['曩者', 'nǎng zhě', pair('Earlier. Here it points to the first two camps.', '先前。这里指刚才去过的两座营。')]
      ]
    },
    {
      title: pair('Cao Gui Discusses the Battle', '《曹刿论战》'),
      work: '曹刿论战',
      byline: pair('Zuo Tradition · Duke Zhuang’s tenth year (684 BCE)', '《左传·庄公十年》（公元前684年）'),
      parts: [
        part('十年春，|齐师伐我。公将战，曹刿请见。其乡人曰：|“肉食者谋之，又何间焉？”刿曰：|“肉食者鄙，未能远谋。”乃入见。问：|“何以战？”公曰：|“衣食所安，弗敢专也，必以分人。”对曰：|“小惠未遍，民弗从也。”公曰：|“牺牲玉帛，弗敢加也，必以信。”对曰：|“小信未孚，神弗福也。”公曰：|“小大之狱，虽不能察，必以情。”对曰：|“忠之属也，可以一战。战则请从。”',
          'In spring of Duke Zhuang’s tenth year, Qi attacked Lu. The duke prepared for battle. Cao Gui asked to see him. A neighbor said, “The officials can plan it. Why get involved?” Cao Gui said, “The officials think too narrowly. They cannot plan far ahead.” He went to see the duke and asked, “What will you rely on in battle?” The duke said, “I share the food and clothes I need with others.” Cao Gui replied, “That small favor reaches too few. The people will not follow you for it.” The duke said, “When I offer animals, jade or silk, I report exactly what I give.” Cao Gui replied, “That small act of honesty will not win the spirits’ trust or blessing.” The duke said, “I may miss details in court cases. I decide each case on the facts.” Cao Gui said, “That is doing your duty. With that, you can fight. When you go, let me come along.”',
          '鲁庄公十年春，齐军攻打鲁国。庄公准备迎战，曹刿请求拜见他。同乡说：“当权的人会谋划这事，你何必参与？”曹刿说：“当权的人见识短浅，不能长远谋划。”于是进宫拜见庄公，问：“您凭什么迎战？”庄公说：“衣食这些养生的东西，我不敢独享，一定分给别人。”曹刿答道：“小恩惠没有遍及百姓，百姓不会听从您。”庄公说：“祭祀用的牲畜、玉和丝织品，我不虚报，一定如实禀告。”曹刿答道：“这点诚信不能取信于神，神不会赐福。”庄公说：“大大小小的案件，即使不能一一查明，也一定按实情处理。”曹刿答道：“这是尽了本分，可以凭这一点打一仗。开战时请让我跟随您。”'),
        part('公与之乘，|战于长勺。公将鼓之。刿曰：|“未可。”齐人三鼓。刿曰：|“可矣。”齐师败绩。公将驰之。刿曰：|“未可。”下视其辙，|登轼而望之，曰：|“可矣。”遂逐齐师。',
          'The duke shared a chariot with Cao Gui. They fought at Changshao. The duke was about to sound the drums to advance. Cao Gui said, “Wait.” The Qi troops sounded their drums three times. Cao Gui said, “Now.” The Qi troops were defeated. The duke was about to chase them. Cao Gui said, “Wait.” He looked down at their wheel tracks. He climbed onto the chariot rail and looked toward them. “Now,” he said. They pursued the Qi troops.',
          '庄公和曹刿同乘一辆战车，在长勺交战。庄公将要击鼓下令进军，曹刿说：“还不行。”齐军三次击鼓。曹刿说：“可以了。”齐军大败。庄公将要驱车追赶，曹刿说：“还不行。”他低头察看齐军的车辙，又登上车前横木远望，说：“可以了。”于是追击齐军。'),
        part('既克，|公问其故。对曰：|“夫战，勇气也。一鼓作气，|再而衰，三而竭。彼竭我盈，|故克之。夫大国，难测也，|惧有伏焉。吾视其辙乱，|望其旗靡，故逐之。”',
          'After the victory, the duke asked for the reason. Cao Gui replied, “Fighting depends on courage. The first drum call raises it. It fades at the second and is spent by the third. Their courage was spent. Ours was still strong, so we won. A great state is hard to read. I feared an ambush. I saw their wheel tracks were jumbled and their flags had fallen. That is why I pursued them.”',
          '得胜后，庄公问其中的缘故。曹刿答道：“作战靠勇气。第一次击鼓能鼓起士气，第二次士气减弱，第三次就耗尽了。对方士气已尽，我军士气正盛，所以打败了他们。大国的情形难以推测，我担心有埋伏。我看到他们的车辙杂乱，远望旗帜也倒了，所以追了上去。”')
      ],
      gloss: [
        ['曹刿', 'cáo guì', pair('The man from Lu who advises Duke Zhuang.', '鲁国人，向鲁庄公进言。')],
        ['间', 'jiàn', pair('To take part in something.', '参与。')],
        ['何以战', 'hé yǐ zhàn', pair('“What will you rely on in battle?” 何 comes before 以 in the question.', '凭什么作战？疑问词“何”提到“以”前面。')],
        ['牺牲', 'xī shēng', pair('Animals offered in a ritual.', '祭祀用的牲畜。')],
        ['狱', 'yù', pair('A legal case.', '案件。')],
        ['鼓', 'gǔ', pair('To strike the drum to signal the advance.', '击鼓下令进军。')],
        ['辙', 'zhé', pair('A track left by a wheel.', '车轮留下的痕迹。')],
        ['轼', 'shì', pair('The rail at the front of a chariot.', '车前的横木。')],
        ['既克', 'jì kè', pair('After they had won.', '已经战胜敌军。')],
        ['旗靡', 'qí mǐ', pair('The flags had fallen.', '旗帜倒下。')]
      ]
    }
  ];

  const q = (en, zh, options, answer, explain) => ({q: pair(en, zh), options: options.map(fields => pair(...fields)), answer, explain: pair(...explain)});
  const quiz = [
    q('What happens just before Zhou Yafu orders the gate opened?', '周亚夫下令开营门之前发生了什么？',
      [['The emperor’s party goes inside.', '文帝的车马进入军营。'], ['An envoy brings the emperor’s credential.', '使者带着文帝的符节传话。'], ['Zhou Yafu salutes the emperor.', '周亚夫向文帝行礼。'], ['The officials express surprise.', '群臣感到惊讶。']], 1,
      ['The advance party and the emperor both wait. Zhou gives the order after the envoy’s message.', '先驱和文帝先后受阻。使者持节传话后，周亚夫下令开门。']),
    q('Which line comes from the narrator?', '哪一句出自叙述者？',
      [['“The emperor is coming!”', '“天子且至！”'], ['“I wish to visit the troops.”', '“吾欲入劳军。”'], ['“Let me greet you with a military salute.”', '“请以军礼见。”'], ['Zhou Yafu ordered the gate opened.', '亚夫乃传言开壁门。']], 3,
      ['The narrator reports Zhou’s action. The other lines give the speakers’ words.', '这一句交代周亚夫的动作。其余三句是人物的原话。']),
    q('What does 军 mean in the title’s phrase “军细柳”?', '题目“军细柳”中的“军”是什么意思？',
      [['To station troops.', '驻扎。'], ['The camp gate.', '营门。'], ['A military salute.', '军礼。'], ['To visit the soldiers.', '慰劳军队。']], 0,
      ['军 is a verb in the title. In “细柳军,” the same character names the camp.', '“军细柳”的“军”是动词；“细柳军”的“军”是名词，指军营。']),
    q('What does 节 mean in “使使持节”?', '“使使持节”中的“节”指什么？',
      [['A holiday.', '节日。'], ['The rhythm of a drum.', '鼓点。'], ['An official credential carried by the envoy.', '使者携带的符节。'], ['The rail of a carriage.', '车前横木。']], 2,
      ['The credential shows that the envoy carries a message on the emperor’s authority.', '符节表明使者的身份，也表明他奉皇帝之命传话。']),
    q('What does the brief entry at Bashang and Jimen help show?', '略写“直驰入”霸上、棘门两营有什么作用？',
      [['Which camp was largest.', '交代哪座营地最大。'], ['How the rules at Fine Willow stand out.', '衬托细柳营的军纪。'], ['Where Emperor Wen was born.', '交代文帝的出生地。'], ['How the gate was built.', '说明营门的建造方法。']], 1,
      ['The quick entry makes the repeated stops and slow pace at Fine Willow stand out.', '两营可以径直驰入。这样写，细柳的两次受阻和徐行就更醒目。']),
    q('Which summary preserves evidence for Emperor Wen’s praise?', '哪一句复述保留了支持文帝评语的依据？',
      [['Later, the emperor spoke with his officials.', '后来，文帝和群臣说话。'], ['There were three generals that year.', '那年有三位将军。'], ['The visit took place at Fine Willow.', '这次慰问在细柳营举行。'], ['The emperor had to slow his horses inside the gate.', '连文帝进入营门后也得放慢车马。']], 3,
      ['The slower pace shows that Zhou Yafu’s camp rule applied even to the emperor.', '徐行的细节说明军中规矩严格，文帝也遵守。']),
    q('Where does Cao Gui explain his choices during battle?', '曹刿在文中何时解释自己在交战时的做法？',
      [['After the victory, when the duke asks.', '得胜后，鲁庄公追问时。'], ['Before meeting the duke.', '拜见鲁庄公之前。'], ['As soon as the first drum sounds.', '刚听到第一声鼓时。'], ['Before they share a chariot.', '两人同乘战车前。']], 0,
      ['“After the victory, the duke asked why” places the explanation after both decisions.', '“既克，公问其故”表明两次行动之后，才写曹刿的解释。']),
    q('What can a retelling keep when it replaces the guard’s words with narration?', '把守军的原话改成叙述，复述仍可保留什么？',
      [['The exact words the guard used.', '守军当时的原话。'], ['The exact sound of the guard’s voice.', '守军当时的声音。'], ['The fact that the party had to go slowly.', '车驾须缓缓前行这件事。'], ['A new reason that the text never gives.', '原文没写过的新理由。']], 2,
      ['Narration can keep what happened. Direct speech gives the reader the words used in the scene.', '改成叙述可以保留事情的经过。直接引语还能让读者看到人物怎样说。'])
  ];

  window.WillowText = {pair, beats, edits, caoCompare, readings, quiz};
})();
