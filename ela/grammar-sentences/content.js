const bilingual = (en, zh) => ({ en, zh });

const BLOCKS = [
  { k:'I', t:'the storm knocked out the power', zh:'暴风雨把电打断了' }, { k:'I', t:'we lit every candle in the house', zh:'我们点亮了家里所有的蜡烛' },
  { k:'I', t:'my little brother cheered', zh:'我弟弟欢呼起来' }, { k:'I', t:'Dad searched for the flashlight', zh:'爸爸找手电筒' },
  { k:'D', t:'because the Wi-Fi was down', zh:'因为无线网断了' }, { k:'D', t:'when the lights flickered', zh:'当灯闪烁的时候' },
  { k:'D', t:'although it was only 7 p.m.', zh:'虽然才晚上 7 点' }, { k:'D', t:'until the power came back', zh:'直到来电为止' },
  { k:'c', t:'and' }, { k:'c', t:'but' }, { k:'c', t:'so' }, { k:'c', t:'yet' }, { k:'c', t:'or' },
  { k:',', t:',' }, { k:';', t:';' }
];

const CS = [
  { w:'We packed sandwiches apples and juice.', c:[2], opt:[3], rule:bilingual('Series: commas between items. The comma before “and” (the Oxford comma) is accepted either way.', '列举：项目之间用逗号。“and”前的逗号（牛津逗号）加不加都算对。') },
  { w:'After the game ended we celebrated with pizza.', c:[3], rule:bilingual('Introductory clause: comma after “After the game ended”.', '引导性从句：“After the game ended”后面加逗号。') },
  { w:'I wanted to go swimming but the pool was closed.', c:[4], rule:bilingual('Two independent clauses + FANBOYS (“but”): comma before the conjunction.', '两个独立分句用并列连词 but 连接：连词前加逗号。') },
  { w:'My only brother Jaylen plays the trumpet.', c:[2, 3], rule:bilingual('Extra information (an appositive): commas on both sides of “Jaylen”.', '补充信息（同位语）：“Jaylen”前后都要逗号。') },
  { w:'Maria can you hand me the scissors?', c:[0], rule:bilingual('Direct address: comma after the name of the person you are talking to.', '直接称呼：被称呼的人名后面加逗号。') },
  { w:'On July 4 1776 the Declaration of Independence was adopted.', c:[2, 3], rule:bilingual('Dates: comma between the day and the year, and after the year.', '日期：日和年之间加逗号，年份后面也加。') },
  { w:'We moved to Atlanta Georgia last summer.', c:[3, 4], rule:bilingual('Places: comma between city and state, and after the state.', '地名：城市和州之间加逗号，州名后面也加。') },
  { w:'The dog barked because the mail carrier arrived.', c:[], rule:bilingual('No commas! A “because” clause at the end of the sentence usually needs none.', '一个逗号都不用！句尾的 because 从句通常不加逗号。') },
  { w:'The Eiffel Tower which was finished in 1889 is in Paris.', c:[2, 7], rule:bilingual('A “which” clause adds removable information: put commas around it.', 'which 引导的从句是可以删掉的补充信息：前后加逗号。') },
  { w:'The students who finished early read quietly.', c:[], rule:bilingual('No commas: “who finished early” tells WHICH students, so it can’t be removed.', '不加逗号：“who finished early”说明是“哪些”学生，删掉意思就变了。') }
];

const DET = [
  { a:'fragment', en:'Because the bus was late.', fix:'Because the bus was late, we missed the first bell.', why:bilingual('Only a dependent clause: “because” leaves us waiting.', '只有一个从句：because 让人等着下文。') },
  { a:'runon', en:'The bus was late we missed the first bell.', fix:'The bus was late, so we missed the first bell.', why:bilingual('Two independent clauses with nothing between them.', '两个独立分句之间什么都没有。') },
  { a:'splice', en:'The bus was late, we missed the first bell.', fix:'The bus was late; we missed the first bell.', why:bilingual('Two independent clauses joined only by a comma.', '两个独立分句只用逗号连接。') },
  { a:'complete', en:'We missed the first bell because the bus was late.', fix:'', why:bilingual('One independent clause + one dependent clause: a correct complex sentence.', '一个独立分句 + 一个从句：正确的复合句。') },
  { a:'fragment', en:'Running down the hallway with my backpack open.', fix:'I was running down the hallway with my backpack open.', why:bilingual('In formal writing, this group needs a subject and a finite verb.', '在正式写作中，这里需要补上主语和谓语。') },
  { a:'runon', en:'I love tacos I could eat them every day.', fix:'I love tacos. I could eat them every day.', why:bilingual('Two independent clauses run together without punctuation or a conjunction.', '两个独立分句直接连写，中间没用标点或连词。') },
  { a:'splice', en:'I love tacos, I could eat them every day.', fix:'I love tacos, and I could eat them every day.', why:bilingual('A comma alone cannot join two independent clauses.', '不能只用逗号连接两个独立分句。') },
  { a:'fragment', en:'Although I studied for hours.', fix:'Although I studied for hours, the test was still hard.', why:bilingual('“Although” makes this clause dependent. Add an independent clause to finish the thought.', 'although 引导从句。加上一个独立分句，意思才完整。') },
  { a:'complete', en:'Stop!', fix:'', why:bilingual('A command: the subject “you” is understood. One word, complete sentence!', '祈使句：省略了主语 you。一个词也是完整的句子！') },
  { a:'fragment', en:'The puppy that lives next door.', fix:'The puppy that lives next door chewed my shoe.', why:bilingual('A subject with a describing clause, but no main verb for “puppy”.', '有主语和修饰它的从句，但 puppy 没有谓语动词。') }
];

const FIRST = [
  { who:'Charles Dickens, A Tale of Two Cities (1859)', zh:'狄更斯《双城记》', t:'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way – in short, the period was so far like the present period, that some of its noisiest authorities insisted on its being received, for good or for evil, in the superlative degree of comparison only.' },
  { who:'Edgar Allan Poe, “The Tell-Tale Heart” (1843)', zh:'爱伦·坡《泄密的心》', t:'True! — nervous — very, very dreadfully nervous I had been and am; but why will you say that I am mad?' },
  { who:'Mark Twain, Adventures of Huckleberry Finn (1884)', zh:'马克·吐温《哈克贝利·费恩历险记》', t:'You don’t know about me without you have read a book by the name of The Adventures of Tom Sawyer; but that ain’t no matter.' },
  { who:'Mary Shelley, Frankenstein (1818)', zh:'玛丽·雪莱《弗兰肯斯坦》', t:'You will rejoice to hear that no disaster has accompanied the commencement of an enterprise which you have regarded with such evil forebodings.' },
  { who:'Jane Austen, Pride and Prejudice (1813)', zh:'奥斯汀《傲慢与偏见》', t:'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.' },
  { who:'Herman Melville, Moby-Dick (1851)', zh:'梅尔维尔《白鲸》', t:'Call me Ishmael.' }
];

/* ===================== Gallery ===================== */
const video = (yt, en, zh, credit) => ({ type:'youtube', yt, en, zh, kind:bilingual('Video', '视频'), credit, license:'YouTube' });
const GALLERY = [
  { src:'https://upload.wikimedia.org/wikipedia/commons/b/bf/Sentence-diagram1.jpg?utm_source=commons.wikimedia.org\&utm_campaign=imageinfo\&utm_content=thumbnail_unscaled', page:'https://commons.wikimedia.org/wiki/File:Sentence-diagram1.jpg', credit:'Tjo3ya', license:'CC BY-SA 3.0', kind:bilingual('Diagram', '图解'),
    en:'Alonzo Reed and Brainerd Kellogg taught sentence diagramming in the 1870s. The subject and verb sit on the main line.', zh:'19 世纪 70 年代，阿朗佐·里德和布雷纳德·凯洛格用这种图教句子结构。主语和谓语在主线上。' },
  { src:'https://upload.wikimedia.org/wikipedia/commons/a/af/Bodleian_Library_Gutenberg_Bible_Vol2_563.jpg?utm_source=commons.wikimedia.org\&utm_campaign=imageinfo\&utm_content=thumbnail_unscaled', page:'https://commons.wikimedia.org/wiki/File:Bodleian_Library_Gutenberg_Bible_Vol2_563.jpg', credit:'Bodleian Libraries, University of Oxford', license:'CC BY 4.0', kind:bilingual('Book page', '书页'),
    en:'A page of a Gutenberg Bible (Bodleian Library, Oxford): printed Latin text with hand-painted letters. The large painted initials mark divisions in the text.', zh:'古腾堡《圣经》的一页（牛津博德利图书馆）：印刷的拉丁文加上手绘的字母。手绘的大写字母标出正文的分段。' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/De_Aetna_1495_%28cropped%29.jpg/960px-De_Aetna_1495_%28cropped%29.jpg', page:'https://commons.wikimedia.org/wiki/File:De_Aetna_1495_(cropped).jpg', credit:'Pietro Bembo (author); Aldus Manutius (printer)', license:'Public domain', kind:bilingual('Book page · 1496', '书页 · 1496'),
    en:'Pages of De Aetna by Pietro Bembo, printed by Aldus in 1496 (1495 by the Venetian calendar): an early printed example of the modern semicolon.', zh:'彼得罗·本博的《埃特纳火山》书页，由阿尔杜斯于 1496 年（按威尼斯历法为 1495 年）印刷：书上印有早期的现代分号。' },
  video('GHnl1O3NGJk', 'Listen for a case where adding or moving a comma changes how a sentence reads.', '找一个例子，看看加上逗号或换个位置，会怎样改变句子的读法（英文）。', 'TED-Ed (YouTube)'),
  video('th-zyfvwDdI', 'Find a semicolon example and check whether the words on each side can stand as a full sentence.', '找一个用分号的例句，检查分号两边能不能各自成为完整的句子（英文）。', 'TED-Ed (YouTube)'),
  video('Fh45mhVsZrU', 'Pause when a comma splice appears and try correcting it before the instructor does.', '看到只用逗号连接两个独立分句的例子时，先暂停，自己改一改（英文）。', 'Khan Academy (YouTube)')
];

function initAssessment() {
  /* ===================== Quiz & sort ===================== */
  Lab.quiz(Lab.$('#quiz'), [
    { q:bilingual('Which is an independent clause?', '哪一个是独立分句？'), options:[bilingual('the dog chased the ball', 'the dog chased the ball'), bilingual('because the dog was hungry', 'because the dog was hungry'), bilingual('after the long walk', 'after the long walk'), bilingual('chasing the ball', 'chasing the ball')], answer:0, explain:bilingual('It has a subject + verb and makes sense alone.', '它有主语和谓语，能单独表达完整意思。') },
    { q:bilingual('What does a dependent clause need?', '从句（dependent clause）需要什么？'), options:[bilingual('An independent clause to attach to', '一个可以依附的独立分句'), bilingual('A question mark', '一个问号'), bilingual('Two verbs', '两个动词'), bilingual('Nothing; it can stand alone', '什么都不需要，它能单独成句')], answer:0 },
    { q:bilingual('“The lights went out, so we lit candles.” is a…', '“The lights went out, so we lit candles.”是……'), options:[bilingual('compound sentence', '并列句'), bilingual('simple sentence', '简单句'), bilingual('complex sentence', '复合句'), bilingual('fragment', '残缺句')], answer:0 },
    { q:bilingual('“When the lights went out, we lit candles.” is a…', '“When the lights went out, we lit candles.”是……'), options:[bilingual('complex sentence', '复合句'), bilingual('compound sentence', '并列句'), bilingual('run-on', '连写句'), bilingual('simple sentence', '简单句')], answer:0 },
    { q:bilingual('Which sentence is compound-complex?', '哪一句是并列复合句？'), options:[bilingual('Although it rained, we played, and we had fun.', 'Although it rained, we played, and we had fun.'), bilingual('We played in the rain.', 'We played in the rain.'), bilingual('We played, and we had fun.', 'We played, and we had fun.'), bilingual('Although it rained, we played.', 'Although it rained, we played.')], answer:0 },
    { q:bilingual('What do the letters FANBOYS stand for?', 'FANBOYS 代表什么？'), options:[bilingual('for, and, nor, but, or, yet, so', 'for, and, nor, but, or, yet, so'), bilingual('first, also, next, but, only, yes, so', 'first, also, next, but, only, yes, so'), bilingual('Seven kinds of nouns', '七种名词'), bilingual('Seven comma rules', '七条逗号规则')], answer:0 },
    { q:bilingual('“I finished my homework, I went outside.” What is wrong?', '“I finished my homework, I went outside.”哪里错了？'), options:[bilingual('It is a comma splice', '这是逗号粘连句'), bilingual('It is a fragment', '这是残缺句'), bilingual('Nothing', '没有错'), bilingual('It needs a question mark', '需要问号')], answer:0 },
    { q:bilingual('Which is the best fix for “I was tired I went to bed early.”?', '“I was tired I went to bed early.”最好的改法是哪个？'), options:[bilingual('I was tired, so I went to bed early.', 'I was tired, so I went to bed early.'), bilingual('I was tired, I went to bed early.', 'I was tired, I went to bed early.'), bilingual('I was tired I went, to bed early.', 'I was tired I went, to bed early.'), bilingual('Because I was tired.', 'Because I was tired.')], answer:0 },
    { q:bilingual('Where do the commas go? “My cousin Ava who lives in Ohio is visiting.” (I have many cousins.)', '逗号放在哪里？“My cousin Ava who lives in Ohio is visiting.”（我有很多表亲。）'), options:[bilingual('My cousin Ava, who lives in Ohio, is visiting.', 'My cousin Ava, who lives in Ohio, is visiting.'), bilingual('My cousin, Ava who lives in Ohio is visiting.', 'My cousin, Ava who lives in Ohio is visiting.'), bilingual('My cousin Ava who lives in Ohio, is visiting.', 'My cousin Ava who lives in Ohio, is visiting.'), bilingual('No commas at all', '不用逗号')], answer:0, explain:bilingual('“Ava” tells which cousin (needed); “who lives in Ohio” is extra, so it gets commas.', '“Ava”说明是哪个表亲（必要信息）；“who lives in Ohio”是补充信息，要加逗号。') },
    { q:bilingual('A semicolon can join…', '分号（;）可以连接……'), options:[bilingual('two closely related independent clauses', '两个意思紧密相关的独立分句'), bilingual('a dependent clause to an independent clause', '一个从句和一个独立分句'), bilingual('a noun and a verb', '一个名词和一个动词'), bilingual('two words in a list of two', '两个并列的单词')], answer:0 },
    { q:bilingual('In 人教版 English textbooks, a “compound sentence” is called…', '在人教版英语教材中，compound sentence 叫作……'), options:[bilingual('并列句', '并列句'), bilingual('简单句', '简单句'), bilingual('宾语从句', '宾语从句'), bilingual('感叹句', '感叹句')], answer:0 },
    { q:bilingual('Figure 1: which famous first sentence is the longest?', '图 1：哪本名著的第一句最长？'), options:[bilingual('A Tale of Two Cities', '《双城记》'), bilingual('Moby-Dick', '《白鲸》'), bilingual('Pride and Prejudice', '《傲慢与偏见》'), bilingual('Frankenstein', '《弗兰肯斯坦》')], answer:0, explain:bilingual('It runs to more than 100 words.', '它超过了 100 个词。') }
  ], { count:12 });
  Lab.sort(Lab.$('#sort'), {
    bins:[ { id:'s', en:'Simple', zh:'简单句' }, { id:'c', en:'Compound', zh:'并列句' }, { id:'x', en:'Complex', zh:'复合句' }, { id:'cx', en:'Compound-complex', zh:'并列复合句' } ],
    items:[
      { en:'My sister and I baked cookies.', zh:'My sister and I baked cookies.', bin:'s' },
      { en:'The cat stretched and yawned.', zh:'The cat stretched and yawned.', bin:'s' },
      { en:'Thunder boomed outside the window.', zh:'Thunder boomed outside the window.', bin:'s' },
      { en:'I studied hard, but the test was tricky.', zh:'I studied hard, but the test was tricky.', bin:'c' },
      { en:'The bell rang; everyone ran outside.', zh:'The bell rang; everyone ran outside.', bin:'c' },
      { en:'We can walk, or Mom can drive us.', zh:'We can walk, or Mom can drive us.', bin:'c' },
      { en:'Because it snowed, school was canceled.', zh:'Because it snowed, school was canceled.', bin:'x' },
      { en:'I read until my eyes got heavy.', zh:'I read until my eyes got heavy.', bin:'x' },
      { en:'When the game ended, we cheered, and Coach smiled.', zh:'When the game ended, we cheered, and Coach smiled.', bin:'cx' },
      { en:'I wanted pizza, but we had tacos because Dad was cooking.', zh:'I wanted pizza, but we had tacos because Dad was cooking.', bin:'cx' }
    ]
  });
}
