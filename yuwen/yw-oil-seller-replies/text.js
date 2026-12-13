'use strict';

const oilText = (() => {
  const B = (en, zh) => ({en, zh});
  const lines = [
    ['陈康肃公善射，当世无双，公亦以此自矜。',
      '陈尧咨擅长射箭，当时无人能比。他也以此自夸。',
      'Chen Yaozi excelled at archery. No one of his time could match him. He took pride in his skill.',
      B('Kangsu is a title given to Chen Yaozi after his death. 自矜 means to think highly of oneself.', '“康肃”是陈尧咨的谥号。“自矜”指自夸。')],
    ['尝射于家圃，有卖油翁释担而立，睨之久而不去。',
      '有一回，他在自家园子里射箭。一位卖油的老人放下担子站着，斜眼看了许久，没有离开。',
      'Once, he shot in his garden. An old oil seller put down his load. He stood watching out of the corner of his eye for a long time and did not leave.',
      B('释 means to put down. 睨 describes looking sideways. In 睨之, 之 points to Chen’s shooting.', '“释”是放下。“睨”是斜着眼看。“睨之”的“之”指陈尧咨射箭。')],
    ['见其发矢十中八九，但微颔之。',
      '老人看见他射十箭能中八九箭，只微微点了点头。',
      'Chen hit the mark eight or nine times out of ten. The seller only nodded slightly.',
      B('矢 means “arrow.” 但 limits the response to a small nod. 颔 is a verb here.', '“矢”是箭。“但”是“只”。“颔”在这里作动词，指点头。')],
    ['康肃问曰：“汝亦知射乎？吾射不亦精乎？”',
      '陈尧咨问：“你也懂射箭吗？我的箭术难道不精湛吗？”',
      'Chen asked, “Do you know archery, too? Isn’t my shooting excellent?”',
      B('汝 means “you,” the seller. “Isn’t” keeps the expectation of agreement in 不亦……乎.', '“汝”指卖油翁。“不亦……乎”加强肯定语气，陈尧咨等着对方赞同。')],
    ['翁曰：“无他，但手熟尔。”',
      '卖油翁说：“没别的，只是手法熟练罢了。”',
      'The seller said, “There’s no secret. It’s just practice.”',
      B('手熟 names the skill gained through practice. 尔 closes the sentence with a sense of “that’s all.”', '“手熟”指手法熟练。句末“尔”同“耳”，表示“罢了”。')],
    ['康肃忿然曰：“尔安敢轻吾射！”',
      '陈尧咨气愤地说：“你怎么敢轻视我的箭术！”',
      'Chen said angrily, “How dare you look down on my archery!”',
      B('Here 尔 means “you.” 安 means “how.” The question is a rebuke.', '这里的“尔”是“你”。“安”是“怎么”。这句反问是在责问卖油翁。')],
    ['翁曰：“以我酌油知之。”',
      '卖油翁说：“我凭自己倒油的经验知道这个道理。”',
      'The seller said, “I know this from pouring oil.”',
      B('以 tells how he knows. 之 refers to the idea that practice builds skill.', '“以”是凭借。“之”指手法靠练习变熟这个道理。')],
    ['乃取一葫芦置于地，以钱覆其口，徐以杓酌油沥之，自钱孔入，而钱不湿。',
      '于是，老人拿来一个葫芦放在地上，用铜钱盖住葫芦口。他用勺子舀油，慢慢往里倒。油从钱孔流进去，铜钱没有沾湿。',
      'He put a gourd on the ground and covered its mouth with a coin. He slowly poured oil from a ladle. It went through the hole without wetting the coin.',
      B('覆 means “cover.” 徐 means “slowly.” 杓 (sháo) means “ladle,” and 沥 describes pouring in a thin stream.', '“覆”是盖。“徐”是慢慢地。“杓”（sháo）同“勺”。“沥”指让油细细流下。')],
    ['因曰：“我亦无他，惟手熟尔。”',
      '卖油翁接着说：“我也没别的，只是手法熟练罢了。”',
      'Then he said, “I have no secret, either. It’s just practice.”',
      B('“Either” carries 亦 here. The seller applies his earlier remark about practice to himself.', '“因”是“接着”。“我亦”把先前说陈尧咨的“手熟”用到自己身上。')],
    ['康肃笑而遣之。',
      '陈尧咨笑着让卖油翁离开了。',
      'Chen smiled and sent the seller away.',
      B('遣 means “send away.” 笑 describes what Chen does. Readers can infer different reasons for the smile.', '“遣”是打发离开。“笑”写出了陈尧咨的表情，笑的原因可有不同理解。')]
  ];

  const seller = [
    {quote:'无他，但手熟尔。', meaning:B('There’s no secret. It’s just practice.', '没别的，只是手法熟练罢了。')},
    {quote:'以我酌油知之。', meaning:B('I know this from pouring oil.', '我凭倒油的经验知道这个道理。')},
    {quote:'我亦无他，惟手熟尔。', meaning:B('I have no secret, either. It’s just practice.', '我也没别的，只是手法熟练罢了。')}
  ];

  const rounds = [
    {label:B('1 · Chen seeks agreement', '第一轮 · 陈尧咨求肯定'),
      cue:'吾射不亦精乎？',
      meaning:B('Isn’t my shooting excellent?', '我的箭术难道不精湛吗？'),
      original:B('Chen expects praise. The seller says Chen’s skill comes from practice.', '陈尧咨想听到称赞。卖油翁说他的箭术是练熟的。'),
      swap:B('“I know this” comes before anyone has said what “this” is.', '“知之”提前出现。这时，还没有人提出“手熟”这个道理。'),
      clues:[['微颔', B('A slight nod gives Chen little of the praise he expects.', '卖油翁只微微点头，没有给陈尧咨预想的称赞。')]],
      hearing:'汝亦知射乎？吾射不亦精乎？'},
    {label:B('2 · Chen challenges the seller', '第二轮 · 陈尧咨发怒'),
      cue:'尔安敢轻吾射！',
      meaning:B('How dare you look down on my archery!', '你怎么敢轻视我的箭术！'),
      original:B('The seller draws on his own work. His next action shows what he means.', '卖油翁说到自己的活计。接下来，他用动作说明自己的意思。'),
      swap:B('The seller calls it “just practice” after Chen gets angry. This reply leaves the reason for pouring oil unstated.', '面对陈尧咨的斥责，卖油翁这才说“手熟”。接着倒油的缘由少了一层交代。'),
      clues:[['忿然', B('The narrator names Chen’s anger before quoting him.', '“忿然”写在人物开口前，直接交代他在发怒。')], ['安敢', B('“How dare you” shows that Chen takes the reply as an insult.', '“安敢”是斥责，说明陈尧咨觉得自己受了轻视。')]],
      hearing:'尔安敢轻吾射！'},
    {label:B('3 · Chen ends the exchange', '第三轮 · 陈尧咨结束交谈'),
      cue:'康肃笑而遣之。',
      meaning:B('Chen smiled and sent him away.', '陈尧咨笑着让卖油翁离开。'),
      original:B('After pouring, the seller applies “just practice” to himself. Chen smiles and sends him away.', '倒完油，卖油翁用“手熟”说自己的本领。陈尧咨笑着让他离开。'),
      clues:[['而钱不湿', B('The dry coin gives Chen something he can see for himself.', '钱没有沾湿。陈尧咨亲眼看到了卖油翁的手法。')], ['笑', B('Chen smiles after the demonstration. The text leaves the reason open.', '演示之后，陈尧咨笑了。课文没交代他为什么笑。')]],
      hearing:'康肃笑而遣之。'}
  ];

  const voices = {
    chen:B('Chen Yaozi → Oil seller', '陈尧咨 → 卖油翁'),
    seller:B('Oil seller → Chen Yaozi', '卖油翁 → 陈尧咨'),
    narrator:B('Narrator', '旁白'),
    audioMissing:B('Mandarin speech is unavailable. You can still read the lines on screen.', '当前浏览器无法播放普通话语音。你仍可在屏幕上读原文。')
  };

  const pour = ['narrator', '自钱孔入，而钱不湿。', B('The oil went through the hole. The coin stayed dry.', '油从钱孔流进去，铜钱没有沾湿。'), true];
  const cues = [
    pour,
    ['chen', rounds[0].hearing, B('Do you know archery, too? Isn’t my shooting excellent?', '你也懂射箭吗？我的箭术难道不精湛吗？')],
    ['seller', seller[0].quote, seller[0].meaning],
    ['chen', rounds[1].hearing, rounds[1].meaning],
    ['seller', seller[1].quote, seller[1].meaning],
    pour,
    ['seller', seller[2].quote, seller[2].meaning],
    ['narrator', rounds[2].hearing, rounds[2].meaning]
  ];

  const studio = [
    {title:B('The seller’s first reply', '卖油翁的第一句答话'), parts:['无他，','但手熟尔。'], words:['无他','但手熟'], meaning:seller[0].meaning,
      notes:[B('Stress 无他 to bring out the seller’s refusal to name a secret.', '重读“无他”，突出本领没有别的秘诀。'), B('Stress 手熟 to bring out the seller’s explanation for Chen’s skill.', '重读“手熟”，突出卖油翁对陈尧咨箭术的解释。')]},
    {title:B('Chen asks for agreement', '陈尧咨求肯定'), parts:['汝亦知射乎？','吾射不亦精乎？'], words:['知射','不亦精乎'],
      meaning:cues[1][2],
      notes:[B('Stress 知射 to bring out Chen’s doubt about the seller’s knowledge of archery.', '重读“知射”，表现陈尧咨怀疑卖油翁是否懂箭术。'), B('Stress 精 to show how strongly Chen expects praise.', '重读“精”，表现陈尧咨盼着对方夸他。')]},
    {title:B('Chen’s angry question', '陈尧咨的责问'), parts:['尔安敢','轻吾射！'], words:['安敢','轻吾射'],
      meaning:rounds[1].meaning,
      notes:[B('Stress 安敢 to bring out the rebuke.', '重读“安敢”，突出陈尧咨的责问。'), B('Stress 吾射 to show what Chen takes pride in.', '重读“吾射”，突出陈尧咨拿什么自夸。')]},
    {title:B('The seller after the pour', '卖油翁酌油后的答话'), parts:['我亦无他，','惟手熟尔。'], words:['我亦','惟手熟'], meaning:seller[2].meaning,
      notes:[B('Stress 我亦 to connect the seller’s experience with Chen’s.', '重读“我亦”，把卖油翁的本领和陈尧咨的箭术联系起来。'), B('Stress 手熟 to recall the explanation from the first reply.', '重读“手熟”，呼应第一次答话中的解释。')]}
  ];

  const quiz = [
    {q:B('Who hears Chen say 汝亦知射乎?', '“汝亦知射乎”是对谁说的？'), options:[B('The oil seller', '卖油翁'), B('Ouyang Xiu', '欧阳修'), B('Another archer', '另一位射手')], answer:0,
      explain:B('汝 means “you.” Chen addresses the seller, who has just nodded.', '“汝”是“你”。陈尧咨对刚才点头的卖油翁说话。')},
    {q:B('What does 但 mean in both 但微颔之 and 但手熟尔?', '“但微颔之”和“但手熟尔”中的“但”都是什么意思？'), options:[B('However', '但是'), B('Only', '只'), B('Then', '于是')], answer:1,
      explain:B('The seller only nods slightly. His first reply says Chen’s skill comes from practice alone.', '卖油翁只微微点头。他的第一句答话说陈尧咨只是手法熟练。')},
    {q:B('Where does 尔 mean “you”?', '哪一处的“尔”指“你”？'), options:[B('但手熟尔', '但手熟尔'), B('惟手熟尔', '惟手熟尔'), B('尔安敢轻吾射', '尔安敢轻吾射')], answer:2,
      explain:B('Chen begins his rebuke by addressing the seller. At the ends of the other lines, 尔 means “that’s all.”', '陈尧咨开头用“尔”称呼卖油翁。另两句中的“尔”在句末，相当于“罢了”。')},
    {q:B('What response does Chen seek with 吾射不亦精乎?', '陈尧咨说“吾射不亦精乎”，希望对方怎样回答？'), options:[B('Agree that he shoots well', '肯定他的箭术'), B('Explain where to buy a bow', '说明在哪儿买弓'), B('Tell him how to pour oil', '告诉他怎么倒油')], answer:0,
      explain:B('“Isn’t my shooting excellent?” is a rhetorical question that expects agreement.', '“难道我的箭术不精湛吗？”是反问，陈尧咨期待对方赞同。')},
    {q:B('Which phrase directly names Chen’s anger?', '哪一处直接写出陈尧咨发怒？'), options:[B('微颔', '微颔'), B('忿然', '忿然'), B('笑而遣之', '笑而遣之')], answer:1,
      explain:B('忿然 describes Chen as angry just before he speaks in round two.', '“忿然”写第二轮里陈尧咨气愤的样子。')},
    {q:B('Why does 以我酌油知之 follow the earlier line about practice?', '“以我酌油知之”为什么接在“手熟”的说法之后？'), options:[B('之 refers to the idea that practice builds skill.', '“之”指靠练习而熟练的道理。'), B('之 refers to Chen himself.', '“之”指陈尧咨本人。'), B('之 tells us how many arrows Chen shot.', '“之”交代陈尧咨射了几支箭。')], answer:0,
      explain:B('The earlier reply introduces the idea. Now the seller gives a reason based on his experience.', '前一句提出“手熟”。这里卖油翁用自己的经验说明根据。')},
    {q:B('What does 我亦 add after the pour?', '倒油之后，卖油翁用“我亦”表达什么？'), options:[B('He had a different coin in mind.', '他想到另一枚钱。'), B('He practices archery as well.', '他也练过射箭。'), B('Practice explains his skill, too.', '他的本领也来自练习。')], answer:2,
      explain:B('The seller uses the same explanation for his own work after Chen sees the demonstration.', '陈尧咨看过演示之后，卖油翁用同一个道理说明自己的本领。')},
    {q:B('Which ending keeps the two actions that the original gives Chen?', '哪种说法保留了结尾写陈尧咨的两个动作？'), options:[B('Chen apologized to the seller.', '陈尧咨向卖油翁道歉。'), B('Chen smiled and sent the seller away.', '陈尧咨笑着让卖油翁离开。'), B('Chen silently walked out of the garden.', '陈尧咨默默走出园子。')], answer:1,
      explain:B('笑 gives the smile. 遣之 says that Chen sends the seller away. The sentence gives no reason for the smile.', '“笑”写表情，“遣之”写陈尧咨让卖油翁离开。原文没有交代他为什么笑。')}
  ];

  return {B, lines, seller, rounds, voices, cues, studio, quiz};
})();
