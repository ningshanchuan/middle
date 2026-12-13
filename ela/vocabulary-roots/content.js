window.VocabularyRoots = (() => {
  'use strict';
  const o = (en, zh) => ({ en, zh });

  const PARTS = {
    tele:{ t:'pre', s:'tele', g:'G', m:o('far', '远') }, micro:{ t:'pre', s:'micro', g:'G', m:o('small', '小') }, auto:{ t:'pre', s:'auto', g:'G', m:o('self', '自己') },
    trans:{ t:'pre', s:'trans', g:'L', m:o('across', '穿过') }, re:{ t:'pre', s:'re', g:'L', m:o('again, back', '再、回') }, in:{ t:'pre', s:'in', g:'L', m:o('in / not', '进入 / 不') },
    ex:{ t:'pre', s:'ex', g:'L', m:o('out', '出') }, pre:{ t:'pre', s:'pre', g:'L', m:o('before', '之前') }, inter:{ t:'pre', s:'inter', g:'L', m:o('between', '之间') },
    sub:{ t:'pre', s:'sub', g:'L', m:o('under', '下面') }, dis:{ t:'pre', s:'dis', g:'L', m:o('apart, not', '分开、不') }, con:{ t:'pre', s:'con', g:'L', m:o('together', '一起') },
    port:{ t:'root', s:'port', g:'L', m:o('carry', '携带') }, dict:{ t:'root', s:'dict', g:'L', m:o('say', '说') }, spect:{ t:'root', s:'spect', g:'L', m:o('look', '看') },
    rupt:{ t:'root', s:'rupt', g:'L', m:o('break', '破裂') }, struct:{ t:'root', s:'struct', g:'L', m:o('build', '建造') }, ject:{ t:'root', s:'ject', g:'L', m:o('throw', '扔') },
    tract:{ t:'root', s:'tract', g:'L', m:o('pull', '拉') }, vis:{ t:'root', s:'vis', g:'L', m:o('see', '看见') }, aud:{ t:'root', s:'aud', g:'L', m:o('hear', '听') },
    graph:{ t:'root', s:'graph', g:'G', m:o('write', '写') }, phon:{ t:'root', s:'phon(e)', g:'G', m:o('sound', '声音') }, scope:{ t:'root', s:'scope', g:'G', m:o('look at', '观看') },
    bio:{ t:'root', s:'bio', g:'G', m:o('life', '生命') }, geo:{ t:'root', s:'geo', g:'G', m:o('earth', '地球') }, chron:{ t:'root', s:'chron', g:'G', m:o('time', '时间') },
    photo:{ t:'root', s:'photo', g:'G', m:o('light', '光') }, therm:{ t:'root', s:'therm', g:'G', m:o('heat', '热') }, meter:{ t:'root', s:'meter', g:'G', m:o('measure', '测量') },
    able:{ t:'suf', s:'-able', m:o('can be', '能被……的') }, ible:{ t:'suf', s:'-ible', m:o('can be', '能被……的') }, ion:{ t:'suf', s:'-ion', m:o('act, result', '行为、结果') },
    or:{ t:'suf', s:'-or', m:o('thing / person that', '……的东西或人') }, er:{ t:'suf', s:'-er', m:o('person who', '……的人') }, logy:{ t:'suf', s:'-logy', m:o('study of', '……学') },
    ic:{ t:'suf', s:'-ic', m:o('relating to', '与……有关的') }, ure:{ t:'suf', s:'-ure', m:o('act, result', '行为、结果') }, y:{ t:'suf', s:'-y', m:o('state, field', '状态、学科') }, ence:{ t:'suf', s:'-ence', m:o('state, group', '状态、群体') }
  };
  const W = (p, w, en, zh) => ({ p:p.split(' '), w, m:o(en, zh) });
  const WORDS = [
    W('tele phon', 'telephone', 'a device that carries sound far away', '电话'), W('micro phon', 'microphone', 'a device that turns sound into an electrical signal', '麦克风'),
    W('phon ic', 'phonic', 'relating to speech sounds', '语音的'), W('tele scope', 'telescope', 'a tool for looking at far-away things', '望远镜'),
    W('micro scope', 'microscope', 'a tool for looking at tiny things', '显微镜'), W('tele graph', 'telegraph', 'a system for sending messages over a distance', '电报系统'),
    W('auto graph', 'autograph', 'a person’s own signature', '亲笔签名'), W('photo graph', 'photograph', 'a picture made with light', '照片'),
    W('photo graph er', 'photographer', 'a person who takes photographs', '摄影师'), W('bio graph y', 'biography', 'the written story of someone’s life', '传记'),
    W('auto bio graph y', 'autobiography', 'the story of your life, written by yourself', '自传'), W('geo graph y', 'geography', 'the study of the earth’s surface and places', '地理'),
    W('graph ic', 'graphic', 'relating to drawing or pictures; very vivid', '图形的；生动的'), W('bio logy', 'biology', 'the study of living things', '生物学'),
    W('geo logy', 'geology', 'the study of rocks and the earth', '地质学'), W('chron logy', 'chronology', 'the order in which events happened', '年代顺序'),
    W('chron ic', 'chronic', 'lasting a long time', '长期的；慢性的'), W('therm meter', 'thermometer', 'a tool that measures temperature', '温度计'),
    W('geo meter y', 'geometry', 'the mathematics of shapes, size, and space', '几何'), W('trans port', 'transport', 'to carry across from one place to another', '运输'),
    W('port able', 'portable', 'able to be carried', '便携的'), W('re port', 'report', 'to carry news back; an account', '报告'),
    W('re port er', 'reporter', 'a person who carries back the news', '记者'), W('ex port', 'export', 'to carry goods out of a country', '出口'),
    W('in port', 'import', 'to carry goods into a country', '进口'), W('pre dict', 'predict', 'to say what will happen before it happens', '预测'),
    W('dict ion', 'diction', 'the way someone chooses and says words', '措辞；吐字'), W('in spect', 'inspect', 'to look into something closely', '检查'),
    W('re spect', 'respect', 'to admire someone; admiration', '尊敬'), W('inter rupt', 'interrupt', 'to break in between', '打断'),
    W('dis rupt', 'disrupt', 'to break apart; to throw into disorder', '扰乱'), W('rupt ure', 'rupture', 'a break or burst', '破裂'),
    W('con struct', 'construct', 'to build by putting parts together', '建造'), W('con struct ion', 'construction', 'the act of building', '建设；建筑'),
    W('struct ure', 'structure', 'something built; how parts are arranged', '结构'), W('in struct', 'instruct', 'to teach or give directions', '指导'),
    W('re ject', 'reject', 'to throw back; to refuse', '拒绝'), W('in ject', 'inject', 'to throw or force into', '注射'),
    W('sub ject', 'subject', 'a topic; a person under someone’s rule', '主题；科目'), W('inter ject', 'interject', 'to throw a remark in between', '插话'),
    W('sub tract', 'subtract', 'to pull away from; to take away', '减去'), W('tract or', 'tractor', 'a machine that pulls', '拖拉机'),
    W('dis tract', 'distract', 'to pull attention away', '使分心'), W('ex tract', 'extract', 'to pull out', '提取；拔出'),
    W('con tract', 'contract', 'a formal agreement', '合同'), W('vis ion', 'vision', 'the ability to see', '视力；远见'),
    W('vis ible', 'visible', 'able to be seen', '看得见的'), W('in vis ible', 'invisible', 'not able to be seen', '看不见的；隐形的'),
    W('tele vis ion', 'television', 'a machine for seeing far-away things', '电视'), W('aud ible', 'audible', 'loud enough to be heard', '听得见的'),
    W('in aud ible', 'inaudible', 'too quiet to be heard', '听不见的'), W('aud ence', 'audience', 'a group of people who listen or watch', '观众；听众')
  ];

  const SOUND = [
    { word:'telephone', left:'tele', right:'e', label:o('A distant call','远处的来电'), form:o('tele- means “far.” Phon means “sound.”','tele- 是“远”。phon 是“声音”。'), scene:o('A telephone carries voices across a distance.','电话把声音传到远处。') },
    { word:'microphone', left:'micro', right:'e', label:o('A quiet voice','轻声低语'), form:o('Micro- means “small.” The same phon root means “sound.”','micro- 是“小”。这里的 phon 仍是“声音”。'), scene:o('A microphone turns sound into a signal you can record or amplify.','麦克风把声音变成可以录制或放大的信号。') },
    { word:'symphony', left:'sym', right:'y', label:o('An orchestra','乐团齐奏'), form:o('Sym- means “together.” Phon still means “sound.”','sym- 是“一起”。phon 仍是“声音”。'), scene:o('The name of this kind of orchestral piece comes from words meaning “sounding together.”','这种管弦乐作品的名称来自表示“一起发声”的词。') }
  ];

  const CARRY = [
    { word:'transport', parts:[['trans-', 'prefix', o('across','穿过')], ['port', 'root', o('carry','携带')]], meaning:o('Carry from place to place.','从一处搬运到另一处。'), scene:o('Trucks transport books to the library.','卡车把书运到图书馆。') },
    { word:'export', parts:[['ex-', 'prefix', o('out','向外')], ['port', 'root', o('carry','携带')]], meaning:o('Send goods out of a country for sale.','把货物销往国外。'), scene:o('A business can export tea.','商家可以把茶叶出口到国外。') },
    { word:'portable', parts:[['port', 'root', o('carry','携带')], ['-able', 'suffix', o('can be','能被……的')]], meaning:o('Easy to carry.','便于携带的。'), scene:o('You can carry a portable speaker to the park.','你可以带着便携音箱去公园。') }
  ];

  const DECODER = [
    { word:'geothermal', pieces:[['geo',o('Earth','地球')],['therm',o('heat','热')],['al',o('relating to','与……有关')]], meaning:o('Relating to heat inside Earth.','与地球内部的热有关。'), context:o('A geothermal power plant uses heat from underground.','地热电厂利用地下的热能。') },
    { word:'chronometer', pieces:[['chrono',o('time','时间')],['meter',o('measure','测量')]], meaning:o('A very accurate timekeeper.','非常精确的计时器。'), context:o('Sailors used marine chronometers to help find longitude.','过去，水手借助航海天文钟来确定经度。') },
    { word:'benefactor', pieces:[['bene',o('well','好')],['fact',o('do, make','做')],['or',o('one who','……的人')]], meaning:o('Someone who gives help, often money.','提供帮助的人，常指出资的人。'), context:o('A benefactor paid for the new library books.','一位捐助者出钱购买了图书馆的新书。') },
    { word:'malfunction', pieces:[['mal',o('badly','不好')],['function',o('work','运转')]], meaning:o('A failure to work properly.','运转失灵。'), context:o('A sensor malfunction stopped the elevator.','传感器故障使电梯停了下来。') },
    { word:'circumspect', pieces:[['circum',o('around','周围')],['spect',o('look','看')]], meaning:o('Careful to consider possible problems before acting.','行动前考虑周全的。'), context:o('The circumspect driver checked for cyclists before turning.','谨慎的司机转弯前先留意有没有骑车的人。') },
    { word:'retrospect', pieces:[['retro',o('back','向后')],['spect',o('look','看')]], meaning:o('A look back at the past.','回顾过去。'), context:o('In retrospect, we left too late.','回头想想，我们出发得太晚了。') },
    { word:'biodegradable', pieces:[['bio',o('life','生命')],['degrad',o('break down','分解')],['able',o('can be','能被……的')]], meaning:o('Able to be broken down by living things such as bacteria.','能被细菌等生物分解的。'), context:o('A label might describe a material as biodegradable.','标签上可能会注明某种材料可生物降解。') },
    { word:'pedestrian', pieces:[['ped',o('foot','脚')],['estrian',o('rest of the word','单词的其余部分')]], meaning:o('A person traveling on foot.','步行的人。'), context:o('A pedestrian waited at the crosswalk.','一位行人在斑马线旁等候。') }
  ];

  const CASES = [
    { label:o('The dry desert','干旱的沙漠'), before:'The desert is ', word:'arid', middle:', ', clues:['which means it gets very little rain'], after:'.', translation:'这片沙漠很干旱，也就是说，这里很少下雨。', type:o('Definition','定义'), meaning:o('Very dry.','非常干旱。'), reason:o('“Which means” introduces the explanation. Very little rain tells you the desert is dry.','which means 引出直接解释。雨下得很少，所以这里很干旱。') },
    { label:o('Lunch after a hike','徒步后的午餐'), before:'After the six-hour hike, Maya was ', word:'famished', middle:', ', clues:['or starving', 'ate three sandwiches'], joins:[', and '], after:'.', translation:'徒步六小时后，玛雅饿极了，一连吃了三个三明治。', type:o('Synonym','近义词'), meaning:o('Extremely hungry.','饿极了。'), reason:o('“Or starving” gives a synonym for famished. Maya eats three sandwiches, another sign that she is very hungry.','or 后面的 starving 是 famished 的近义词。玛雅一连吃了三个三明治，也说明她饿极了。') },
    { label:o('A big party','热闹的聚会'), lead:'Unlike his ', word:'gregarious', middle:' sister, who ', clues:['loves big parties','quiet and shy'], joins:[', Leo is '], after:'.', translation:'利奥的姐姐很合群，喜欢热闹的聚会。利奥却安静又害羞。', type:o('Antonym or contrast','反义词与对比'), meaning:o('Sociable and outgoing.','合群、外向。'), reason:o('“Unlike” signals contrast. The sister likes company, while Leo is quiet and shy.','unlike 提示对比。姐姐喜欢热闹，利奥却安静又害羞。') },
    { label:o('Animals after dark','夜间出没的动物'), word:'Nocturnal', middle:' animals, ', clues:['such as owls, bats and raccoons','sleep during the day'], joins:[', '], after:'.', translation:'猫头鹰、蝙蝠和浣熊等夜行动物，白天往往在休息。', type:o('Example','举例'), meaning:o('Active at night.','夜间活动的。'), reason:o('The animals after “such as” are examples. They sleep during the day, a clue that they are active at night.','such as 后面列出几种动物。它们白天睡觉，这提示它们在夜间活动。') },
    { label:o('Soaked sneakers','湿透的运动鞋'), prefixClue:'After three hours in the rain without an umbrella', before:', Sam’s sneakers were ', word:'saturated', middle:' and ', clues:['squished with every step'], after:'.', translation:'没带伞的萨姆淋了三个小时的雨。鞋里吸饱了水，每走一步都咯吱响。', type:o('Inference','推断'), meaning:o('Completely soaked.','完全湿透。'), reason:o('Link the long rain with the squish. Together they suggest that the shoes are full of water.','把长时间淋雨和鞋子踩出的水声连起来，就能推断鞋已经湿透。') },
    { label:o('Two trails','两条山路'), before:'The first climb was ', word:'arduous', middle:', ', clues:['but','short and easy'], joins:[' the second trail was '], after:'.', translation:'第一段爬坡很吃力，第二条步道却又短又好走。', type:o('Antonym or contrast','反义词与对比'), meaning:o('Very difficult and tiring.','很艰难，也很累人。'), reason:o('“But” links two walks with different qualities. The easy trail helps explain the difficult climb.','but 把两段路对比起来。第二段很好走，第一段则很吃力。') },
    { label:o('Walking on two legs','用两条腿走路'), before:'Humans are ', word:'bipeds', middle:', ', clues:['animals that walk on two legs'], after:'.', translation:'人类是两足动物，也就是用两条腿走路的动物。', type:o('Definition','定义'), meaning:o('Animals that walk on two legs.','用两条腿走路的动物。'), reason:o('The phrase after the comma defines the word. The pieces bi- and ped reinforce it.','逗号后的短语直接给出定义。bi- 和 ped 两个词块也支持这个理解。') }
  ];

  const ORIGINS = [
    { label:o('French','法语'), value:28.30, examples:'castle · beef', note:o('This group includes Old French and Anglo-French. Many words arrived after 1066.','这里包括古法语和盎格鲁法语。许多词在 1066 年之后进入英语。') },
    { label:o('Latin','拉丁语'), value:28.24, examples:'formula · radius', note:o('This category includes modern words built with Latin pieces for science and technology.','这一类还包括用拉丁语词块造出的现代科技术语。') },
    { label:o('Germanic','日耳曼语'), value:25, examples:'house · water', note:o('Old English, Old Norse and Dutch are among the sources in this group.','这一类来源包括古英语、古诺尔斯语和荷兰语。') },
    { label:o('Greek','希腊语'), value:5.32, examples:'biology · thermometer', note:o('Greek pieces still help name ideas and instruments in science.','今天，科学概念和仪器仍常用希腊语词块来命名。') },
    { label:o('Remaining entries','其余词条'), value:13.14, examples:'wok · algebra', note:o('The remainder includes other languages, names, and entries with no stated origin. Wok comes from Cantonese.','其余词条包括来自其他语言、人名地名，以及未标明词源的词。wok 来自粤语。') }
  ];

  const GUIDE = [
    { title:o('Root','词根'), points:[o('Spect means “look”: inspect, respect, spectator, spectacles.','spect 表示“看”：inspect、respect、spectator、spectacles。'),o('Port means “carry” in portable, transport, export, and report.','portable、transport、export、report 里的 port 与“携带”有关。'),o('A root can sit inside a word. In inspect, spect follows in-.','词根也会出现在词的中间或末尾。inspect 里的 spect 就跟在 in- 后面。')] },
    { title:o('Prefix','前缀'), points:[o('Un-, in-, im-, and dis- can signal “not.” See unhappy, invisible, impossible, and dislike.','un-、in-、im-、dis- 可以表示否定，例如 unhappy、invisible、impossible、dislike。'),o('Re- can mean “again” or “back.” Pre- means “before,” trans- “across,” and sub- “under.”','re- 可表示“再”或“回”。pre- 表示“之前”，trans- 表示“穿过”，sub- 表示“下面”。'),o('In- means “not” in invisible and “into” in inject. In import it takes the form im-.','in- 在 invisible 里是“不”，在 inject 里是“进入”。这个前缀在 import 里变成 im-。')] },
    { title:o('Suffix','后缀'), points:[o('-Able and -ible can make describing words, or adjectives: portable and visible.','-able 和 -ible 可以构成形容词，比如 portable 和 visible。'),o('-Ion can name an act or result: vision, construction. -Or and -er can name doers: tractor, reporter.','-ion 可以表示行为或结果，比如 vision、construction。-or 和 -er 可以指做事的人或物，比如 tractor、reporter。'),o('-Logy names a field of study. Biology studies life, and geology studies Earth.','-logy 表示一个研究领域。biology 研究生物，geology 研究地球。')] },
    { title:o('Greek roots','希腊语词根'), points:[o('Bio means “life,” geo “Earth,” and chron “time.” Compare biology, geology, and chronology.','bio 是“生命”，geo 是“地球”，chron 是“时间”。对比 biology、geology、chronology。'),o('Photo means “light,” graph “write,” therm “heat,” and meter “measure.”','photo 是“光”，graph 是“写”，therm 是“热”，meter 是“测量”。'),o('A photograph is a picture made with light. In phone and symphony, ph spells the f sound.','photograph 是用光形成的图像。phone 和 symphony 里的 ph 发 f 的音。')] },
    { title:o('Latin roots','拉丁语词根'), points:[o('Dict means “say,” aud “hear,” and spect and vis both connect to seeing.','dict 是“说”，aud 是“听”，spect 和 vis 都与“看”有关。'),o('Rupt means “break,” struct “build,” ject “throw,” and tract “pull.”','rupt 是“破裂”，struct 是“建造”，ject 是“扔”，tract 是“拉”。'),o('Interrupt is like breaking in between. Eject means to throw out.','interrupt 像是在中间打断。eject 是“抛出”。'),o('Spanish, French, and Italian grew from Latin. You may spot familiar pieces in words across those languages.','西班牙语、法语和意大利语都源自拉丁语。你可能在不同语言里看到熟悉的词块。')] },
    { title:o('Context clues','上下文线索'), points:[o('Read the whole sentence. The clues may lie in the sentence before or after it.','读完整句。线索也可能在前一句或后一句。'),o('Watch for phrases like “which means,” “or,” “unlike,” “but,” and “such as.”','留意 which means、or、unlike、but、such as 等提示词。'),o('Use the sentence to check the meaning you built from the word parts.','把用词块推得的意思放回句子里核对。')] }
  ];

  const ROLES = { pre:o('Prefix','前缀'), root:o('Root','词根'), suf:o('Suffix','后缀') };
  const BENCH_COPY = {
    empty:o('Add a word part.','选一个词块放上来。'),
    partial:o('This is the start of a word. Try adding another piece.','这是一个词的开头。可以再加一块。'),
    outside:o('The collection has no entry for this build. Swap a piece or open a worked build.','收藏里还没有这个组合。可以换一块，或打开一个示范。'),
    ready:o('Ready to build','开始拼词'),
    pieces:o('Pieces on the bench','拼词台上的词块'),
    complete:o('★ Collection complete','★ 已集齐所有单词')
  };

  const YT = (yt, en, zh, credit) => ({ type:'youtube', yt, en, zh, kind:o('Video', '视频'), credit, license:'YouTube' });
  const MEDIA = [
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Rosetta_Stone%2C_British_Museum.jpg/960px-Rosetta_Stone%2C_British_Museum.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', page:'https://commons.wikimedia.org/wiki/File:Rosetta_Stone,_British_Museum.jpg', credit:'APK', license:'CC BY 4.0', kind:o('Museum photo', '博物馆照片'),
      en:'The Rosetta Stone in the British Museum. The same decree appears in hieroglyphs, Demotic, and ancient Greek. Greek helped scholars read the hieroglyphs.', zh:'大英博物馆的罗塞塔石碑。同一份诏书用埃及象形文字、世俗体和古希腊文刻写；学者借助读得懂的希腊文，破解了象形文字。' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Close_up_Samuel_Johnson_Folio_and_Abridged_dictionaries_%E2%80%93_letter_M.JPG/960px-Close_up_Samuel_Johnson_Folio_and_Abridged_dictionaries_%E2%80%93_letter_M.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', page:'https://commons.wikimedia.org/wiki/File:Close_up_Samuel_Johnson_Folio_and_Abridged_dictionaries_%E2%80%93_letter_M.JPG', credit:'Jkarjalainen', license:'CC BY-SA 3.0', kind:o('Photo', '照片'),
      en:'Pages of “M” words in the full (folio) and shorter (abridged) editions of Johnson’s dictionary, from 1755 and 1756.', zh:'约翰逊词典中以 M 开头的词条。两页分别来自 1755 年完整版和 1756 年缩编本。' },
    { src:'https://upload.wikimedia.org/wikipedia/commons/3/3a/Webster%27s_American_Dictionary_of_the_English_Language_Title_Page.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', page:'https://commons.wikimedia.org/wiki/File:Webster%27s_American_Dictionary_of_the_English_Language_Title_Page.jpg', credit:'Noah Webster', license:'Public domain', kind:o('Title page', '扉页'),
      en:'Title page of Webster’s An American Dictionary of the English Language (1828).', zh:'韦伯斯特《美国英语词典》（1828）的扉页。' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/OED2_volumes.jpg/960px-OED2_volumes.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', page:'https://commons.wikimedia.org/wiki/File:OED2_volumes.jpg', credit:'Dan (mrpolyonymous on Flickr)', license:'CC BY 2.0', kind:o('Photo', '照片'),
      en:'The second edition of the Oxford English Dictionary. It traces word origins and records the earliest uses its editors have found.', zh:'《牛津英语词典》第二版的全套书。它追溯词源，也记录编者找到的最早用例。' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Beowulf_Cotton_MS_Vitellius_A_XV_f._132r.jpg/960px-Beowulf_Cotton_MS_Vitellius_A_XV_f._132r.jpg', page:'https://commons.wikimedia.org/wiki/File:Beowulf_Cotton_MS_Vitellius_A_XV_f._132r.jpg', credit:'Anglo-Saxon scribe (British Library)', license:'Public domain', kind:o('Manuscript', '手稿'),
      en:'The first page of Beowulf, copied around the year 1000 in Old English. It begins “Hwæt!” Many everyday words, including house, water, and eat, come from Old English.', zh:'《贝奥武夫》手稿第一页，约公元 1000 年用古英语抄写，开头是“Hwæt!”。很多日常词（house、water、eat）来自古英语。' },
    YT('fiaPqgwJFo4', 'Split one example into its root and affix, then use the two parts to predict the meaning.', '把片中的一个词拆成词根和词缀，再根据这两个部分猜词义（英文）。', 'Khan Academy (YouTube)'),
    YT('YEaSxhcns7Y', 'Listen for when English absorbed words from another language and name one example.', '留意英语在哪个时期吸收了别的语言的词，再找出一个借词例子（英文）。', 'TED-Ed (YouTube)')
  ];

  const QUIZ = [
    { q:o('The root spect means…', '词根 spect 的意思是……'), options:[o('look', '看'), o('carry', '携带'), o('break', '破裂'), o('write', '写')], answer:0, explain:o('inspect, respect, spectator', 'inspect, respect, spectator') },
    { q:o('The root port means…', '词根 port 的意思是……'), options:[o('carry', '携带'), o('hear', '听'), o('time', '时间'), o('light', '光')], answer:0 },
    { q:o('What does “invisible” mean?', '“invisible”是什么意思？'), options:[o('not able to be seen', '看不见的'), o('very large', '非常大的'), o('seen twice', '看了两次'), o('easy to hear', '容易听见的')], answer:0, explain:o('in (not) + vis (see) + ible (can be)', 'in（不）+ vis（看）+ ible（能被……的）') },
    { q:o('Biology is the study of…', 'biology 研究的是……'), options:[o('living things', '生物'), o('rocks', '岩石'), o('stars', '星星'), o('numbers', '数字')], answer:0 },
    { q:o('Which root means “time”?', '哪个词根表示“时间”？'), options:[o('chron', 'chron'), o('geo', 'geo'), o('aud', 'aud'), o('tract', 'tract')], answer:0 },
    { q:o('The prefix pre- means…', '前缀 pre- 的意思是……'), options:[o('before', '在……之前'), o('after', '在……之后'), o('again', '再'), o('not', '不')], answer:0, explain:o('preview, predict, prehistoric', 'preview（预览）、predict（预测）、prehistoric（史前的）') },
    { q:o('Which word means “a machine that pulls”?', '哪个词表示“拉东西的机器”？'), options:[o('tractor', 'tractor'), o('reporter', 'reporter'), o('telescope', 'telescope'), o('audience', 'audience')], answer:0 },
    { q:o('“The trail was steep, but the view was serene: calm and peaceful.” Which clue type helps with “serene”?', '“The trail was steep, but the view was serene: calm and peaceful.”哪种线索能帮你理解 serene？'), options:[o('Definition', '定义'), o('Example', '举例'), o('Inference', '推断'), o('No clue at all', '没有线索')], answer:0, explain:o('The words after the colon define it.', '冒号后面的词直接解释了它。') },
    { q:o('“Unlike the timid kitten, the puppy ran straight up to us.” “Timid” probably means…', '“Unlike the timid kitten, the puppy ran straight up to us.” timid 很可能的意思是……'), options:[o('shy and easily scared', '胆小、容易受惊'), o('very fast', '非常快'), o('hungry', '饿'), o('tiny', '很小')], answer:0, explain:o('“Unlike” signals a contrast with a puppy that runs right up.', 'unlike 表示和“直接跑过来”的小狗形成对比。') },
    { q:o('Which root is Greek?', '哪个词根来自希腊语？'), options:[o('phon (sound)', 'phon（声音）'), o('port (carry)', 'port（携带）'), o('dict (say)', 'dict（说）'), o('rupt (break)', 'rupt（破裂）')], answer:0 },
    { q:o('What does “interrupt” literally mean?', '“interrupt”字面上是什么意思？'), options:[o('to break in between', '在中间打断'), o('to carry across', '运过去'), o('to look again', '再看一次'), o('to build together', '一起建造')], answer:0 },
    { q:o('In Figure 1, which two sources together account for more than half of the entries?', '图 1 中，哪两个来源合计占这部词典词条的一半以上？'), options:[o('Latin and French', '拉丁语和法语'), o('Greek and Chinese', '希腊语和汉语'), o('Old Norse and Dutch', '古诺尔斯语和荷兰语'), o('Greek and Germanic', '希腊语和日耳曼语')], answer:0, explain:o('28.24% + 28.30% = 56.54%.', '28.24% + 28.30% = 56.54%。') }
  ];

  const SORT = {
    bins:[ { id:'see', en:'See / look', zh:'看' }, { id:'write', en:'Write', zh:'写' }, { id:'hear', en:'Hear / sound', zh:'听 / 声音' }, { id:'carry', en:'Carry', zh:'携带' } ],
    items:[
      { en:'inspect', zh:'inspect（检查）', bin:'see' }, { en:'vision', zh:'vision（视力）', bin:'see' }, { en:'telescope', zh:'telescope（望远镜）', bin:'see' },
      { en:'autograph', zh:'autograph（签名）', bin:'write' }, { en:'paragraph', zh:'paragraph（段落）', bin:'write' }, { en:'manuscript', zh:'manuscript（手稿）', bin:'write' },
      { en:'audience', zh:'audience（观众）', bin:'hear' }, { en:'symphony', zh:'symphony（交响乐）', bin:'hear' }, { en:'audible', zh:'audible（听得见的）', bin:'hear' },
      { en:'portable', zh:'portable（便携的）', bin:'carry' }, { en:'export', zh:'export（出口）', bin:'carry' }, { en:'transport', zh:'transport（运输）', bin:'carry' }
    ]
  };

  return { o, PARTS, WORDS, SOUND, CARRY, DECODER, CASES, ORIGINS, GUIDE, ROLES, BENCH_COPY, MEDIA, QUIZ, SORT };
})();
