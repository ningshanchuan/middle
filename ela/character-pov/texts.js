const o = (en, zh) => ({ en, zh });
const TTH = [ [
  o('TRUE! — nervous — very, very dreadfully nervous I had been, and am; but why will you say that I am mad?', '没错！——紧张——我一直非常、非常、可怕地紧张，现在也是；可你为什么要说我疯了呢？'),
  o('The disease had sharpened my senses — not destroyed — not dulled them.', '这病让我的感官更敏锐了——没有毁掉它们——也没有让它们迟钝。'),
  o('Above all was the sense of hearing acute.', '尤其是我的听觉，格外灵敏。'),
  o('I heard all things in the heaven and in the earth.', '天上地下的一切声音，我都听得见。'),
  o('I heard many things in hell.', '地狱里的许多声音，我也听得见。'),
  o('How, then, am I mad?', '那么，我怎么会是疯子呢？'),
  o('Harken! and observe how healthily — how calmly I can tell you the whole story.', '听着！看我能多么健康——多么平静地把整个故事讲给你听。') ], [
  o('It is impossible to say how first the idea entered my brain; but, once conceived, it haunted me day and night.', '说不清这个念头最初是怎么钻进我脑子里的；可它一旦出现，就日日夜夜缠着我。'),
  o('Object there was none. Passion there was none.', '没有什么目的，也没有什么怨恨。'),
  o('I loved the old man. He had never wronged me. He had never given me insult. For his gold I had no desire.', '我爱那个老人。他从没亏待过我，也从没侮辱过我。我也不贪图他的金子。'),
  o('I think it was his eye! — yes, it was this!', '我想，是因为他的眼睛！——对，就是它！'),
  o('He had the eye of a vulture — a pale blue eye, with a film over it.', '他长着一只秃鹫般的眼睛——淡蓝色，上面蒙着一层薄膜。'),
  o('Whenever it fell upon me, my blood ran cold; and so, by degrees — very gradually — I made up my mind to take the life of the old man, and thus rid myself of the eye forever.', '每当那只眼睛落到我身上，我的血就发冷；于是，渐渐地——非常缓慢地——我下定决心要除掉这个老人，好永远摆脱那只眼睛。') ], [
  o('Now this is the point. You fancy me mad. Madmen know nothing.', '问题就在这里。你以为我疯了。疯子什么都不懂。'),
  o('But you should have seen me. You should have seen how wisely I proceeded — with what caution — with what foresight — with what dissimulation I went to work!', '可你真该看看我。你真该看看我做得多么聪明——多么小心——多么有远见——多么会伪装！') ] ];
const SENTS = TTH.flat();
const POVS = [
  { n:o('1st person', '第一人称'), d:o('Maya uses “I” to tell what happened to her. Readers know only her thoughts and her account of what happened.', '玛雅用“我”讲述自己的经历。读者只能读到她的想法，听到她对事情的说法。'), minds:[1, 0, 0],
    t:o('[1:I] wiped [1:my] hands on [1:my] shorts for the third time. {[1:My] heart was pounding so hard [1:I] was sure Coach Reyes could hear it.} When the coach called [1:my] name, [1:I] missed [1:my] first shot. {[1:I] wanted to disappear.} Then [1:I] took a breath and sank the next three.',
        '[1:我]第三次在短裤上擦了擦手。{[1:我]的心跳得那么响，[1:我]敢肯定雷耶斯教练都听得见。}教练叫到[1:我]的名字，[1:我]第一投就没进。{[1:我]真想钻到地底下去。}然后[1:我]深吸一口气，接连投进了三个。') },
  { n:o('2nd person', '第二人称'), d:o('The narrator addresses the reader as “you,” making the reader a character in the scene. This is rare in fiction and common in adventure gamebooks and instructions.', '叙述者用“你”称呼读者，让读者成为场景中的人物。这种写法在小说里少见，在冒险游戏书和说明书里常见。'), minds:[1, 0, 0],
    t:o('[2:You] wipe [2:your] hands on [2:your] shorts for the third time. {[2:Your] heart is pounding so hard [2:you] are sure Coach Reyes can hear it.} When the coach calls [2:your] name, [2:you] miss [2:your] first shot. {[2:You] want to disappear.} Then [2:you] take a breath and sink the next three.',
        '[2:你]第三次在短裤上擦了擦手。{[2:你]的心跳得那么响，[2:你]敢肯定雷耶斯教练都听得见。}教练叫到[2:你]的名字，[2:你]第一投就没进。{[2:你]真想钻到地底下去。}然后[2:你]深吸一口气，接连投进了三个。') },
  { n:o('3rd person limited (Maya)', '第三人称有限视角（玛雅）'), d:o('An outside narrator calls Maya “she.” In this version, we read only Maya’s thoughts and feelings.', '叙述者在故事之外，用“她”称呼玛雅。这一版只写了玛雅的想法和感受。'), minds:[1, 0, 0],
    t:o('Maya wiped [3:her] hands on [3:her] shorts for the third time. {[3:Her] heart was pounding so hard [3:she] was sure Coach Reyes could hear it.} When the coach called [3:her] name, [3:she] missed [3:her] first shot. {[3:She] wanted to disappear.} Then [3:she] took a breath and sank the next three.',
        '玛雅第三次在短裤上擦了擦手。{[3:她]的心跳得那么响，[3:她]敢肯定雷耶斯教练都听得见。}教练叫到[3:她]的名字，[3:她]第一投就没进。{[3:她]真想钻到地底下去。}然后[3:她]深吸一口气，接连投进了三个。') },
  { n:o('3rd person limited (the coach)', '第三人称有限视角（教练）'), d:o('This version gives us Coach Reyes’s doubts about Maya. We can only guess how Maya feels from what she does.', '这一版写出了雷耶斯教练对玛雅的疑虑。读者只能从玛雅的动作推测她的感受。'), minds:[0, 1, 0],
    t:o('Coach Reyes watched the new girl wipe [3:her] hands on [3:her] shorts — third time. {Nervous, [3:she] thought.} When Maya missed [3:her] first shot, the coach almost wrote “not ready” on [3:her] clipboard. Then the girl sank three in a row, and {Coach Reyes decided [3:she] had been wrong}. [3:She] put the pen down.',
        '雷耶斯教练看着那个新来的女孩在短裤上擦手——第三次了。{太紧张了，[3:她]想。}玛雅第一投没进，教练差点在记录板上写下“还没准备好”。接着那女孩连进三个，{雷耶斯教练觉得自己看走了眼}。[3:她]放下了笔。') },
  { n:o('3rd person omniscient', '第三人称全知视角'), d:o('An all-knowing narrator can tell us what any character is thinking, including thoughts they keep to themselves.', '全知的叙述者可以写出任何一个人物没说出口的想法。'), minds:[1, 1, 1],
    t:o('Maya wiped [3:her] hands on [3:her] shorts for the third time, {sure that everyone could hear [3:her] heart}. Coach Reyes noticed and {wondered whether the girl was ready}. On the bench, Jordan {secretly hoped Maya would miss — [3:they] were fighting for the last spot}. Maya missed [3:her] first shot, took a breath, and sank the next three.',
        '玛雅第三次在短裤上擦手，{确信每个人都能听见[3:她]的心跳}。雷耶斯教练注意到了，{心想这女孩是不是还没准备好}。替补席上，乔丹{暗暗希望玛雅投不进——[3:他们]在争最后一个名额}。玛雅第一投没进，深吸一口气，接连投进了三个。') },
  { n:o('3rd person objective', '第三人称客观视角'), d:o('Like a camera, the narrator reports only what can be seen and heard. Readers use those clues to infer how characters feel.', '叙述者像摄像机一样，只写看得见、听得到的事。读者根据这些线索推断人物的感受。'), minds:[0, 0, 0],
    t:o('Maya wiped [3:her] hands on [3:her] shorts three times. Coach Reyes called [3:her] name. Maya missed [3:her] first shot. [3:She] stood still for a moment. Then [3:she] made the next three. Coach Reyes put down [3:her] pen.',
        '玛雅在短裤上擦了三次手。雷耶斯教练叫到[3:她]的名字。玛雅第一投没进。[3:她]站着一动不动。接着，[3:她]连进三个。雷耶斯教练放下了笔。') }
];
const POVOPT = [o('1st person', '第一人称'), o('2nd person', '第二人称'), o('3rd person limited', '第三人称有限视角'), o('3rd person omniscient', '第三人称全知视角')];
const WT = [
  { a:0, src:o('Edgar Allan Poe, “The Tell-Tale Heart” (1843)', '爱伦·坡《泄密的心》（1843）'), t:o('“TRUE! — nervous — very, very dreadfully nervous I had been, and am; but why will you say that I am mad?”', '“没错！——紧张——我一直非常、非常、可怕地紧张，现在也是；可你为什么要说我疯了呢？”'), en:'', why:o('“I” is the narrator, a character inside the story.', '“我”就是叙述者，是故事中的人物。') },
  { a:0, src:o('Herman Melville, Moby-Dick (1851)', '梅尔维尔《白鲸》（1851）'), t:o('“Call me Ishmael.”', '“叫我以实玛利吧。”'), why:o('The narrator introduces himself — first person.', '叙述者在介绍自己——第一人称。') },
  { a:0, src:o('Mark Twain, Adventures of Huckleberry Finn (1884)', '马克·吐温《哈克贝利·费恩历险记》（1884）'), t:o('“You don’t know about me without you have read a book by the name of The Adventures of Tom Sawyer; but that ain’t no matter.”', '“你要是没读过一本叫《汤姆·索亚历险记》的书，就不会知道我是谁；不过这也没什么关系。”'), why:o('Trick! Huck says “you”, but he is telling his own story as “me” — first person.', '陷阱！哈克虽然说了“你”，但他是在用“我”讲自己的故事——第一人称。') },
  { a:2, src:o('Lewis Carroll, Alice’s Adventures in Wonderland (1865)', '刘易斯·卡罗尔《爱丽丝漫游奇境》（1865）'), t:o('“Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do.”', '“爱丽丝靠着姐姐坐在河岸上，无事可做，开始觉得很厌烦。”'), why:o('“She”, and we follow only Alice’s feelings.', '用“她”，而且只跟随爱丽丝一个人的感受。') },
  { a:3, src:o('Jack London, “To Build a Fire” (1908)', '杰克·伦敦《生火》（1908）'), t:o('“The trouble with him was that he was without imagination.” … “The animal was depressed by the tremendous cold.”', '“他的问题在于，他没有想象力。”……“那只动物被严寒压得无精打采。”'), why:o('The narrator comments on the traveler and knows how the dog feels in the cold. This is an omniscient narrator.', '叙述者评价旅人，也知道狗觉得冷。这是全知视角。') },
  { a:3, src:o('O. Henry, “The Gift of the Magi” (1905)', '欧·亨利《麦琪的礼物》（1905）'), t:o('The narrator tells us Della’s secret prayer, describes what Jim needs, and comments: “Which is all very good.”', '叙述者告诉我们黛拉的悄悄祈祷，描写吉姆缺什么，还发表评论：“这一切都很好。”'), why:o('An outside narrator who knows more than any one character and comments on them — omniscient.', '叙述者在故事之外，比任何一个人物知道得都多，还评论他们——全知视角。') },
  { a:1, src:o('Original', '原创'), t:o('“You push open the creaking door. Cold air hits your face, and you hear something move in the dark.”', '“你推开吱呀作响的门。冷风扑面而来，你听见黑暗中有东西在动。”'), why:o('The reader is “you” — second person.', '读者就是“你”——第二人称。') },
  { a:2, src:o('Original', '原创'), t:o('“Theo stared at the leaking volcano. If he said something, would Mia laugh at him? He decided to risk it.”', '“西奥盯着漏液的火山。要是他开口，米娅会笑他吗？他决定冒一次险。”'), why:o('“He”, and only Theo’s private thoughts.', '用“他”，只写西奥一个人的心思。') }
];
const ARC = [
  { st:o('Stave 1 · The miser', '第一章 · 守财奴'), g:1, q:'“Oh! But he was a tight-fisted hand at the grindstone, Scrooge! a squeezing, wrenching, grasping, scraping, clutching, covetous, old sinner!”', qz:'“唉，斯克鲁奇真是个一毛不拔的人！一个榨取、拧夺、攫取、刮削、紧抓不放、贪得无厌的老罪人！”', w:o('The narrator uses a series of words about greed to describe Scrooge directly.', '叙述者连用几个表示贪婪的词，直接说明斯克鲁奇的性格。') },
  { st:o('Stave 1 · Christmas Eve', '第一章 · 平安夜'), g:0, q:'“Bah!” said Scrooge, “Humbug!”', qz:'“哼！”斯克鲁奇说，“胡扯！”', w:o('He snaps at his cheerful nephew Fred and refuses to give a penny to men collecting for the poor.', '他冲着快乐的外甥弗雷德发火，还拒绝给为穷人募捐的人一分钱。') },
  { st:o('Stave 1 · Marley’s ghost', '第一章 · 马利的鬼魂'), g:1, q:'“I wear the chain I forged in life.”', qz:'“我戴着的是我生前亲手打造的锁链。”', w:o('His dead partner warns him: a greedy life becomes a heavy chain. Scrooge is frightened, but not yet changed.', '他死去的合伙人警告他：贪婪的一生会变成沉重的锁链。斯克鲁奇吓坏了，但还没有改变。') },
  { st:o('Stave 2 · Christmas Past', '第二章 · 过去之灵'), g:3, q:'“The happiness he gives, is quite as great as if it cost a fortune.”', qz:'“他给人的快乐，就像花了一大笔钱那样珍贵。”', w:o('Watching his kind former boss Fezziwig throw a party, Scrooge praises his generosity and thinks of his own clerk.', '看到善良的老东家费兹威格举办舞会，斯克鲁奇称赞他的慷慨，也想起了自己的伙计。') },
  { st:o('Stave 3 · Christmas Present', '第三章 · 现在之灵'), g:5, q:'“Spirit,” said Scrooge, with an interest he had never felt before, “tell me if Tiny Tim will live.”', qz:'“精灵，”斯克鲁奇带着从未有过的关切问道，“告诉我，小蒂姆能活下去吗？”', w:o('Scrooge sees how poor his clerk Bob Cratchit’s family is and how sick his son is. He asks if Tiny Tim will live.', '斯克鲁奇看到伙计鲍勃·克拉奇特一家生活贫困，儿子又病了，便问小蒂姆能不能活下去。') },
  { st:o('Stave 4 · Christmas Yet to Come', '第四章 · 未来之灵'), g:7, q:'“I am not the man I was.”', qz:'“我已经不是从前的我了。”', w:o('Shown a lonely, unmourned death, Scrooge begs for a chance to change.', '看到自己孤独死去、无人哀悼的结局，斯克鲁奇恳求一次改变的机会。') },
  { st:o('Stave 5 · Christmas morning', '第五章 · 圣诞节早晨'), g:10, q:'“I am as light as a feather, I am as happy as an angel, I am as merry as a school-boy.”', qz:'“我轻得像一根羽毛，快乐得像一个天使，高兴得像一个小学生。”', w:o('He sends the Cratchits a prize turkey, raises Bob’s salary and becomes “as good a man as the good old city knew”.', '他给克拉奇特家送去一只得奖的大火鸡，给鲍勃涨了工资，成了“这座古老城市里最好的人”。') }
];
