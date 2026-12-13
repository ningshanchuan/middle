const o = (en, zh) => ({ en, zh }), L = x => Lab.L(x);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const KV = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k, v){ try { localStorage.setItem(k, v); } catch(e){} } };


const TK = [
  { k:'chrono', ico:'➡️', n:o('Chronological order', '顺叙'), zh:'顺叙 · shùnxù',
    def:o('Events are told in the order they happened: first, next, then, finally.', '按事情发生的先后顺序来写：先、再、然后、最后。'),
    ex:o('I woke up late, missed the bus, and ran the whole two miles to school.', '我起晚了，没赶上校车，一口气跑了两英里（约 3 千米）到学校。'),
    eff:o('Clear and easy to follow; builds tension step by step.', '条理清楚、容易读懂；紧张感一步步积累。'),
    mix:o('“Chronological” is about time order, not about how important events are.', '顺叙讲的是时间先后，不是事件的重要程度。'), see:null },
  { k:'flash', ico:'⏪', n:o('Flashback', '插叙（回忆）'), zh:'插叙 · chāxù',
    def:o('The story jumps back to show an earlier event. In this lesson’s example, it then returns to the main story.', '叙述回到过去，呈现先前发生的事。本课的例子写完这段往事后，又接着讲原来的故事。'),
    ex:o('As the whistle blew, he remembered being seven, sitting under the balance beam and crying.', '哨声一响，他想起自己七岁那年坐在平衡木下哭的情景。'),
    eff:o('Explains WHY a character feels or acts a certain way; slows the pace at a key moment.', '解释人物为什么会这样想、这样做；在关键时刻放慢节奏。'),
    mix:o('A flashback often works as 插叙 when it interrupts the main story. 倒叙 starts with a later event, then goes back to tell the earlier events in order.', '用回忆打断主线、交代往事，再接着讲主线，常属于插叙。倒叙则先写后面发生的事，再回头按时间顺序叙述。'), see:null },
  { k:'medias', ico:'💥', n:o('In medias res', '从中间开始'), zh:'（语文无固定术语）',
    def:o('Latin for “in the middle of things.” The story opens with the action already underway. It may fill in earlier events later.', '拉丁语，意为“在事情进行中”。故事一开头，情节已经展开，前因可以在后文交代。'),
    ex:o('Early in Homer’s Odyssey, Odysseus is stranded on an island, years after the Trojan War. Later, he tells the story of his earlier adventures.', '荷马的《奥德赛》开篇不久便交代，特洛伊战争结束多年后，奥德修斯仍被困在一座岛上。后来，他亲口讲述了先前的历险。'),
    eff:o('Readers see an event right away and can keep reading to find out how it began.', '读者一开篇就看到正在发生的事，可以接着读，弄清它的起因。'),
    mix:o('In medias res describes the opening. If the story then goes back to the beginning and tells earlier events in order, the structure can also be 倒叙.', '“从情节中间开场”说的是开头。如果接下来回到开端，按先后顺序叙述，就也可以属于倒叙。'), see:null },
  { k:'fore', ico:'🌱', n:o('Foreshadowing', '伏笔'), zh:'伏笔 · fúbǐ',
    def:o('A hint or clue early in a story about something that will happen later.', '在前文暗示后面将要发生的事情。'),
    ex:o('Early on, the ice makes a faint cracking sound. Later it breaks under the skater.', '前文写冰面轻轻响了一声。后来，滑冰的人脚下的冰裂开了。'),
    eff:o('Builds suspense and makes a twist feel surprising but fair.', '制造悬念，让结局既出人意料，又在情理之中。'),
    mix:o('Gloomy weather can set the mood. It can also be foreshadowing if it hints at a later event, such as a flood.', '阴沉的天气可以渲染气氛。如果它还暗示了后来发生的事，比如洪水，也可以是伏笔。'), see:'hunt' },
  { k:'susp', ico:'⏳', n:o('Suspense', '悬念'), zh:'悬念 · xuánniàn',
    def:o('A question or uncertainty that keeps readers eager to find out what happens or what really happened.', '暂时没有解开的疑问，让读者急于知道接下来会怎样，或先前究竟发生了什么。'),
    ex:o('She reached for the doorknob. It was already turning.', '她伸手去拧门把手——门把手自己已经在转了。'),
    eff:o('Keeps the reader turning pages. Built with foreshadowing, cliffhangers, short sentences and slow pacing.', '让读者一页页读下去。常用伏笔、断在关键处、短句和放慢节奏来制造。'),
    mix:o('Suspense is the reader’s feeling; foreshadowing is one tool that creates it.', '悬念是读者的感受；伏笔是制造它的工具之一。'), see:null },
  { k:'pace', ico:'🎚️', n:o('Pacing', '节奏'), zh:'节奏 · 详写与略写',
    def:o('How fast the story moves. Summarizing a long span or skipping ahead speeds it up. Showing a scene in detail slows it down.', '故事推进的快慢。略写较长的一段时间或跳过某些事件，可以加快节奏；详写一个场景，可以放慢节奏。'),
    ex:o('Three weeks passed. Then, on the last night, every second stretched like an hour.', '三个星期过去了。到了最后一晚，每一秒都长得像一个小时。'),
    eff:o('Slow pacing at the climax builds tension; fast pacing skips the boring parts.', '高潮处放慢节奏制造紧张；平淡处加快节奏一笔带过。'),
    mix:o('Pacing depends on how much space the writer gives each event and how quickly the story moves from one moment to the next.', '作者给每件事安排多少篇幅、从一件事过渡到下一件事有多快，都会影响节奏。'), see:'narrative-writing.html' },
  { k:'dia', ico:'💬', n:o('Dialogue', '对话（语言描写）'), zh:'语言描写',
    def:o('Words spoken by characters. In English prose, direct speech is usually shown in quotation marks.', '人物说出来的话。在英语散文或小说里，直接引语通常放在引号内。'),
    ex:o('“I’m fine,” she said, staring at her shoes.', '“我没事。”她说，眼睛一直盯着自己的鞋。'),
    eff:o('Reveals personality and relationships, moves the plot, and speeds up the pace.', '展现性格和人物关系，推动情节，还能加快节奏。'),
    mix:o('A character’s actions can tell you how they feel, even when their words suggest something else.', '人物嘴上说的不一定是心里想的，还要看动作。'), see:'narrative-writing.html' },
  { k:'char', ico:'🕵️', n:o('Characterization (STEAL)', '人物塑造（STEAL）'), zh:'外貌·语言·动作·心理·神态',
    def:o('How an author reveals a character: directly (telling) or indirectly through Speech, Thoughts, Effect on others, Actions, Looks.', '作者塑造人物的方法：直接告诉，或通过语言、心理、对他人的影响、动作、外貌间接展现。'),
    ex:o('Indirect: He counted the coins twice, then slid the biggest one back into his pocket.', '间接：他把硬币数了两遍，又把最大的那枚悄悄塞回口袋。'),
    eff:o('Lets readers infer traits themselves, so characters feel real.', '让读者自己推断人物性格，人物更真实。'),
    mix:o('语文 adds 神态 (facial expression) as its own method; in STEAL it falls under Looks or Actions.', '语文把“神态”单列一种；在 STEAL 里它属于外貌或动作。'), see:'character-pov.html' },
  { k:'pov', ico:'👁️', n:o('Point of view', '叙述视角'), zh:'第一人称、第三人称',
    def:o('The perspective a story is told from. Common choices are first person (“I”), third-person limited and third-person omniscient.', '讲故事时采用的视角。常见的有第一人称（“我”）、第三人称有限视角和第三人称全知视角。'),
    ex:o('First person: I never told anyone what I saw that night.', '第一人称：那天晚上看到的事，我从来没告诉过任何人。'),
    eff:o('Point of view determines what readers know. A first-person narrator can build suspense by leaving something out.', '叙述视角决定读者知道多少。第一人称叙述者可以暂时不交代某件事，以此制造悬念。'),
    mix:o('Third person limited sees inside ONE character; omniscient sees inside many.', '第三人称有限视角只进入一个人物的内心；全知视角能进入很多人物的内心。'), see:'character-pov.html' },
  { k:'setting', ico:'🌫️', n:o('Setting & mood', '环境描写与氛围'), zh:'环境描写',
    def:o('Setting is when and where a story takes place. Describing it can create a mood, the atmosphere the reader senses.', '故事的背景包括时间和地点。环境描写能营造氛围，也就是读者从文中感受到的气氛。'),
    ex:o('Gray fog crept between the empty swings.', '灰色的雾悄悄爬过空荡荡的秋千。'),
    eff:o('Sets the mood, mirrors a character’s feelings, and can hint at what is coming.', '渲染气氛、烘托人物心情，还能暗示后面的情节。'),
    mix:o('Mood is the atmosphere readers sense. Tone conveys the author’s or narrator’s attitude.', '氛围是读者感受到的气氛。语气表现作者或叙述者的态度。'), see:'mood' },
  { k:'conn', ico:'🎨', n:o('Connotation', '感情色彩'), zh:'褒义 · 贬义 · 中性',
    def:o('The ideas or feelings a word suggests beyond its literal meaning (denotation).', '词语在字面意义（denotation）之外引起的联想或带有的感情色彩。'),
    ex:o('Thrifty (+) · economical (neutral) · stingy (−): the same habit, three different feelings.', '节俭（褒）· 省钱（中性）· 小气（贬）：同一个习惯，三种感情。'),
    eff:o('Word choice shapes mood and tone, and tells you how the author wants you to feel.', '用词决定氛围和语气，透露作者希望你怎样感受。'),
    mix:o('Connotation is not figurative language — a plain, literal word still has connotation.', '感情色彩不等于修辞——一个普通、字面的词也有感情色彩。'), see:'mood' },
  { k:'irony', ico:'🔄', n:o('Irony & twist', '反讽与情节反转'), zh:'情境反讽 · 情节反转',
    def:o('Situational irony happens when an outcome clashes with what we reasonably expect. A plot twist is a surprising turn in the story.', '情境反讽指事情的结果与合理预期形成反差。情节反转指情节出现出人意料的转折。'),
    ex:o('The fire station burned down.', '消防站着火烧掉了。'),
    eff:o('Surprises the reader; with good foreshadowing the twist feels earned, not random.', '让读者吃惊；有好的伏笔，反转就显得合理而不是随意。'),
    mix:o('A twist changes the direction of the plot. Earlier clues can help readers see why it makes sense.', '反转会改变情节的走向。前文的伏笔能帮助读者理解为什么这个转折合乎情理。'), see:'theme-plot.html' }
];
const TKI = { i:4 };
const toolkitTry = o('Try another passage to see how its technique changes what the reader knows or feels.', '换一段文字，看看技巧怎样改变读者知道的事或感受到的气氛。');
const toolkitSpeech = (t, lang) => [t.n[lang], t.def[lang], t.ex[lang], t.eff[lang]].join(lang === 'zh' ? '。' : '. ');
function tkRender(){
  const current = TK[TKI.i];
  const grid = Lab.$('#tkGrid'), focus = document.activeElement?.dataset.tool;
  grid.innerHTML = TK.map((t, i) => `<button type="button" class="tk ${i === TKI.i ? 'on' : ''}" data-tool="${i}" aria-pressed="${i === TKI.i}"><b>${esc(L(t.n))}</b></button>`).join('');
  Lab.$('#tkExample').textContent = L(current.ex);
  const href = current.see && (current.see.endsWith('.html') ? current.see : '#' + current.see);
  Lab.$('#info').innerHTML = `<h3>${esc(L(current.n))}</h3><p class="job">${esc(L(current.def))}</p><p>${esc(L(current.eff))}</p>
    <p class="mix">${esc(L(current.mix))}</p>
    ${href ? `<a href="${href}" ${href.startsWith('#') ? '' : 'data-lab-link'}>${esc(L(o('Read more about this technique', '了解这种技巧')))}</a>` : ''}
    <button class="speak" id="tkSay">${L(Lab.UI.listen)}</button><p>${esc(L(toolkitTry))}</p>`;
  Lab.translate(Lab.$('#info'));
  Lab.$('#tkSay').onclick = () => Lab.speak(toolkitSpeech(current, Lab.lang));
  if (focus != null) grid.querySelector(`[data-tool="${focus}"]`)?.focus({ preventScroll:true });
}
Lab.$('#tkGrid').onclick = e => {
  const button = e.target.closest('button');
  if (button){ TKI.i = +button.dataset.tool; tkRender(); }
};
Lab.onLang(tkRender);

const CMP = [
  { en:'Chronological order', zh:'顺叙', same:true, note:o('Same idea: events in the order they happened.', '完全对应：按事情发生的先后来写。') },
  { en:'Flashback', zh:'插叙', same:false, note:o('A flashback takes the story back to an earlier time. It works like 插叙 when the writer interrupts the main story to add a past scene and then resumes the main story. 插叙 can also add related background that is not a memory.', 'Flashback 把叙述拉回过去。用往事暂时打断主线、补充情节，再接着讲主线，就是插叙的一种用法。插叙也可以插入相关背景，并不一定写回忆。') },
  { en:'Later event first', zh:'倒叙', same:false, note:o('倒叙 opens with the outcome or a key later event, then returns to an earlier point and tells the events in order. A frame story is an outer story that encloses another story.', '倒叙先写结局或较晚发生的重要事件，再回到较早的时间点，按先后顺序叙述。框架故事则是用一个外层故事包住另一个故事。') },
  { en:'In medias res', zh:'从情节中间开场', same:false, note:o('This describes an opening with the action already underway. Whether it also counts as 倒叙 depends on how the earlier events are told.', '指故事一开场，情节已经展开。是否也属于倒叙，要看后文怎样交代先前的事件。') },
  { en:'Filling in an earlier omission', zh:'补叙', same:false, note:o('补叙 supplies information left out earlier, often to explain a detail or event in the main story. It can appear during the story or at the end.', '补叙补充前文有意省略的内容，常用来解释主线中的某个细节或事件，可以放在叙述过程中，也可以放在结尾。') },
  { en:'Foreshadowing → payoff', zh:'伏笔与照应', same:false, note:o('When the story follows through on an earlier hint, the later detail is a payoff. 照应 is broader. For example, an ending can echo the opening.', '后文写出伏笔暗示的事，就是对伏笔的照应。“照应”的范围更广，例如开头和结尾也可以互相呼应。') },
  { en:'Set-up / build-up', zh:'铺垫', same:false, note:o('铺垫 lays the groundwork for a later development. For example, showing an icy road helps explain why a trip takes longer. The same detail can also foreshadow a later event if it hints at what will happen.', '铺垫为后面的情节作准备。例如，先写路面结冰，可以让后面行程延误显得合理。如果这个细节还暗示某件事将会发生，也可以是伏笔。') },
  { en:'Suspense', zh:'悬念', same:true, note:o('Same idea. 语文 says 设置悬念 (set up suspense).', '对应。语文常说“设置悬念”。') },
  { en:'Characterization (STEAL)', zh:'人物塑造（含人物描写）', same:false, note:o('外貌 Looks · 语言 Speech · 动作 Actions · 心理 Thoughts · 神态 facial expression (its own category in 语文). STEAL’s “Effect on others” is like 侧面描写 (portraying someone through others’ reactions).', '外貌 = Looks，语言 = Speech，动作 = Actions，心理 = Thoughts；神态在语文里单列一类。STEAL 的“对他人的影响”相当于侧面描写。') },
  { en:'Setting / mood', zh:'环境描写与氛围', same:false, note:o('Setting is the story’s time and place. Describing the setting (环境描写) is one way to create mood (氛围).', 'Setting 指故事的时间和地点。环境描写是营造氛围的方法之一。') },
  { en:'Tone', zh:'语气', same:true, note:o('The author’s or narrator’s attitude toward the subject, as expressed in the writing.', '作者或叙述者通过文字表现出的对所写内容的态度。') },
  { en:'Connotation', zh:'联想义与感情色彩', same:false, note:o('A word can bring ideas to mind or carry a positive, negative or neutral feeling. 感情色彩 refers to the feeling a word carries.', '词语可以引起联想，也可能带有褒义、贬义或中性等感情色彩。“感情色彩”指后一方面。') }
];
function cmpRender(){
  Lab.$('#cmp').innerHTML = `<tr><th>English</th><th>语文</th><th>${L(o('How they compare', '异同'))}</th></tr>` +
    CMP.map(r => `<tr class="${r.same ? '' : 'diff'}"><td>${esc(r.en)}</td><td>${esc(r.zh)}</td><td><span class="flag ${r.same ? 'same' : ''}">${r.same ? '✓ ' + L(o('match', '对应')) : '⚠️ ' + L(o('differs', '有差别'))}</span>${esc(L(r.note))}</td></tr>`).join('');
}
Lab.onLang(cmpRender);


const SC = {
  s0:{ t:0, ico:'🌊', lab:o('Age 7: the storm', '七岁：风暴'), tx:o('Years earlier, seven-year-old Ren clings to the side of his uncle’s fishing boat in a storm. “Waves come in sets,” his uncle says. “Count them, and breathe in the gap.”', '很多年前，七岁的阿仁在风暴里死死抓着叔叔渔船的船舷。“浪是一组一组来的，”叔叔说，“数着它们，在空当里喘口气。”') },
  s1:{ t:1, ico:'🌤️', lab:o('Race morning', '比赛早晨'), tx:o('Race morning. The sky over the bay is perfectly blue, but the old harbor master taps his barometer and frowns.', '比赛那天早上，海湾上空蓝得没有一丝云，可老港务员敲了敲气压计，皱起了眉头。') },
  sx:{ t:1.5, ico:'📻', lab:o('The radio call', '无线电呼救'), tx:o('Only later did Ren learn that the harbor master had radioed the rescue boat the moment the barometer dropped, and kept it waiting just around the point.', '后来阿仁才知道，气压计一往下掉，港务员就用无线电叫来了救援船，让它一直守在海角后面。') },
  s2:{ t:2, ico:'📯', lab:o('The start', '出发'), tx:o('The horn blasts. Ren’s kayak shoots ahead of the pack.', '号角一响，阿仁的皮划艇冲出了队伍。') },
  s3:{ t:3, ico:'🌪️', lab:o('The wind turns', '风向突变'), tx:o('Halfway around the island the wind turns. Waves slap over the bow, his paddle slips, and Ren can’t breathe.', '绕岛划到一半，风向突然变了。浪头打上船头，桨一滑，阿仁喘不过气来。') },
  s4:{ t:4, ico:'🔢', lab:o('Counting waves', '数浪'), tx:o('Ren starts to count: one, two, three… In the gap he takes a breath, braces, and rides out the big set.', '阿仁开始数：一、二、三……他在空当里吸了一口气，稳住船身，冲过了那排大浪。') },
  s5:{ t:5, ico:'🛟', lab:o('Helping a rival', '救人'), tx:o('He spots a capsized racer, paddles over and steadies her boat until the rescue boat arrives. He finishes last.', '他看见一条翻了的艇，便划过去扶稳它，一直等到救援船赶来。他得了最后一名。') },
  s6:{ t:6, ico:'🎗️', lab:o('Ribbon & photo', '奖带与照片'), tx:o('That evening, Ren hangs his sportsmanship ribbon beside an old photo of his uncle.', '那天晚上，阿仁把“体育精神奖”的奖带挂在了叔叔的旧照片旁边。') }
};
const ST = [
  { k:'chrono', n:o('Chronological', '顺叙'), sub:o('Chronological order', '顺叙'), ord:['s0','s1','s2','s3','s4','s5','s6'],
    d:o('The scenes follow the order in which they happened. The childhood storm comes first.', '故事按事件发生的先后讲。童年的风暴放在开头。'),
    eff:o('Readers hear the uncle’s advice early. They recognize it when Ren uses it in the race.', '读者先听到叔叔的建议。等阿仁在比赛中用上它，读者就能认出来。') },
  { k:'flash', n:o('Flashback', '插叙'), sub:o('Flashback (≈ 插叙)', '插叙（≈ flashback）'), ord:['s1','s2','s3','s0','s4','s5','s6'],
    d:o('The race pauses when Ren panics. The story jumps back to a storm from his childhood.', '阿仁慌乱时，比赛暂停在最惊险的一刻。故事跳回童年的风暴。'),
    eff:o('The memory delays the outcome. It shows how his uncle’s advice helps him regain control.', '回忆推迟了结果，也写出了叔叔的建议怎样帮他稳住船。') },
  { k:'medias', n:o('In medias res', '从中间开始'), sub:o('In medias res', 'in medias res（从中间开始）'), ord:['s3','s1','s2','s0','s4','s5','s6'],
    d:o('The danger comes first. Earlier scenes show how Ren reached this moment.', '开头就是遇险。之前发生的事随后交代。'),
    eff:o('Readers see Ren struggle in the waves first. They find out how the race began in the scenes that follow.', '读者先看到阿仁在风浪中遇险，接着才读到比赛是怎么开始的。') },
  { k:'frame', n:o('Ending first', '倒叙'), sub:o('Ending first (an example of 倒叙)', '倒叙（≈ 从结局开始）'), ord:['s6','s0','s1','s2','s3','s4','s5'],
    d:o('The ribbon beside the photo opens the story. The earlier scenes then unfold in time order.', '先写照片旁的奖带，再回过头，按先后顺序讲前面的事。'),
    eff:o('Readers know Ren earned a ribbon. They read on to learn what he did to earn it.', '读者先知道阿仁得了奖带，再往下读，了解这条奖带的来历。') },
  { k:'bu', adv:true, n:o('Fill in a gap', '补叙'), sub:o('Filling in an earlier omission (补叙)', '补叙'), ord:['s0','s1','s2','s3','s4','s5','s6','sx'],
    d:o('The story adds a missing detail at the end. The harbor master called for help before the race.', '结尾补上一段省略的事：港务员赛前就呼叫了救援船。'),
    eff:o('The radio call explains the quick rescue. The harbor master’s earlier frown now looks like a warning.', '呼叫救援解释了船为何来得那么快。前文港务员的皱眉，也显出了预警的意味。') },
];


const HS = [
  { tx:o('The week we moved into the old house on Birch Street, it rained every single afternoon.', '搬进桦树街那栋老房子的那个星期，每天下午都下雨。') },
  { tx:o('Mom said the place just needed “a little attention,” but my little brother refused to go upstairs alone.', '妈妈说，这房子“稍微收拾一下就好”，可弟弟说什么也不肯一个人上楼。') },
  { c:1, tx:o('On the first night, I noticed that the chipped bowl someone had left on the back porch was licked clean, and we didn’t have a pet.', '第一天晚上，我发现后门廊上那只缺了口的旧碗被舔得干干净净——可我们家根本没养宠物。') },
  { tx:o('Thunder rolled over the hills while I did my homework at the kitchen table.', '我在厨房的桌子上写作业，群山间传来隆隆雷声。') },
  { c:2, tx:o('Around midnight, something above my ceiling went scritch, scritch, scritch, and then stopped.', '半夜，天花板上面传来“嚓、嚓、嚓”三声，然后就没动静了。') },
  { c:3, tx:o('The next morning, our neighbor leaned over the fence. “The last family never did fix that torn screen on the attic window,” he said.', '第二天早上，隔壁邻居隔着篱笆探过身来说：“上一家人一直没修阁楼窗户上那块破纱窗。”') },
  { tx:o('I told myself it was just the wind.', '我对自己说，那只是风。') },
  { c:4, tx:o('That afternoon, a trail of tiny paw prints crossed the dust on the attic stairs.', '那天下午，阁楼楼梯的灰尘上出现了一串小小的爪印。') },
  { tx:o('We ate pizza off moving boxes because the table was still buried under bubble wrap.', '桌子还埋在一堆气泡膜底下，我们只好把披萨放在搬家纸箱上吃。') },
  { c:5, tx:o('At bedtime my brother swore he heard “a baby crying” inside the wall.', '睡觉前，弟弟发誓说他听见墙里面有“小宝宝在哭”。') },
  { tx:o('On Saturday, I finally climbed the attic ladder with a flashlight, my heart pounding in my ears.', '星期六，我终于拿着手电筒爬上了阁楼的梯子，心跳声咚咚地响在耳朵里。') }
];
const PAY = [
  [o('The beam swept across old trunks and landed on a pile of sweaters in the corner. Two green eyes blinked back at me. ', '手电筒的光扫过几只旧箱子，落在角落里一堆旧毛衣上。一双绿眼睛眨了眨，正看着我。')],
  [o('A thin gray cat', '一只瘦瘦的灰猫'), 4], [o(' lifted her head, and from behind her tumbled four tiny kittens, ', '抬起头，四只小奶猫从它身后跌跌撞撞地钻出来，')],
  [o('mewing like, well, like a baby crying.', '细细地叫着，听起来真像婴儿在哭。'), 5], [o(' She had been ', '原来，它每天夜里都')],
  [o('slipping in through the torn screen', '从那块破纱窗钻进来'), 3], [o(' every night, ', '，')], [o('scratching around up there', '在阁楼里窸窸窣窣地走动'), 2],
  [o(', and ', '，再')], [o('eating from the porch bowl.', '溜到门廊上吃碗里的东西。'), 1], [o(' My brother named her Scritch.', '弟弟给它取名叫“嚓嚓”。')]
];
const LEX = [
  { t:o('🌱 Foreshadowing · 伏笔', '🌱 伏笔 · foreshadowing'), d:o('An early hint at something that happens or is revealed later, such as the bowl licked clean.', '前文暗示后来发生或揭晓的事，例如被舔干净的碗。') },
  { t:o('🌸 Payoff · 照应', '🌸 照应 · payoff'), d:o('The later moment that answers the hint: the cat eating from the bowl.', '后文对伏笔的回应：猫在吃碗里的东西。') },
  { t:o('🧱 Set-up · 铺垫', '🧱 铺垫 · set-up'), d:o('A detail that prepares for later action or an emotional change. The brother’s earlier fear makes it more striking when he gives the cat a name.', '为后面的情节或情感变化作准备。先写弟弟害怕，更能突出他后来主动给那只猫取名时的变化。') },
  { t:o('⏳ Suspense · 悬念', '⏳ 悬念 · suspense'), d:o('The tension of waiting for an answer. We learn what is in the attic in the final paragraph.', '等待揭晓时的紧张感。读到最后一段，我们才知道阁楼里有什么。') }
];


const MD = {
  tpl:{ en:['The ', 0, ' path led to a ', 1, ' house at the edge of the woods. Wind ', 2, ' through the trees, and the windows ', 3, ' in the fading light. Inside, someone was ', 4, '.'],
        zh:['一条', 0, '的小路通向林边一座', 1, '的房子。风', 2, '林间，窗户在暮色中', 3, '。屋里，有人在', 4, '。'] },
  opt:{ en:[ ['sunlit', 'winding', 'gravel', 'narrow', 'thorn-choked'], ['cheerful', 'cozy', 'small', 'sagging', 'crumbling'], ['danced', 'whispered', 'blew', 'moaned', 'howled'], ['sparkled', 'glowed', 'reflected the light', 'stared blankly', 'glared'], ['baking bread', 'humming softly', 'waiting', 'whispering', 'watching us'] ],
        zh:[ ['洒满阳光', '弯弯曲曲', '铺满碎石', '窄窄', '长满荆棘'], ['明亮欢快', '温馨', '不大', '歪歪斜斜', '摇摇欲坠'], ['轻快地掠过', '轻轻吹过', '吹过', '呜咽着穿过', '呼啸着穿过'], ['闪闪发亮', '透出暖暖的光', '反着光', '空洞地瞪着外面', '像一双冷冷的眼睛'], ['烤面包', '轻轻哼着歌', '等着', '窃窃私语', '盯着我们'] ] },
  names:[ o('Joyful', '欢快'), o('Peaceful', '宁静'), o('Neutral', '平淡'), o('Uneasy', '不安'), o('Ominous', '阴森') ],
  tags:[ '+', '+', '0', '−', '−' ],
  lv:[0, 0, 0, 0, 0]
};
const TONEQ = [
  { t:o('“Oh, wonderful. Another charming little shack with no heat. Just what every family dreams of.”', '“哎呀，太棒了。又一间没暖气的‘迷人’小破屋，正是每个家庭梦寐以求的。”'), a:0 },
  { t:o('“I loved that crooked old house from the very first second, creaky stairs and all.”', '“从第一眼起，我就爱上了那栋歪歪扭扭的老房子，连吱呀作响的楼梯都可爱。”'), a:1 },
  { t:o('“The house was built in 1910. It has two floors and an attic.”', '“这栋房子建于 1910 年，两层，带一个阁楼。”'), a:3 }
];
const USES = [ o('交代时间、地点 — shows when and where the story happens.', '交代时间、地点，介绍故事背景。'), o('渲染气氛 — creates the mood (cozy, eerie, tense…).', '渲染气氛：温馨、阴森、紧张……'), o('烘托人物心情 — mirrors a character’s feelings (rain on a sad day).', '烘托人物的心情：伤心的日子下着雨。'), o('推动情节发展 — moves the plot (a storm strands the hikers).', '推动情节发展：一场暴风雨把登山的人困住了。'), o('暗示 / 深化主题 — hints at or deepens the theme (spring after a long winter = hope).', '暗示或深化主题：漫长冬天后的春天象征希望。') ];


/* Encounter the scenes before opening the notes. Playback is silent and runs only in view. */
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function playback(stage, button, interval, advance, rewind){
  let timer, offered = false;
  function label(){
    const name = timer ? o('Pause', '暂停') : o('Play', '播放');
    button.textContent = timer ? '⏸' : '▶';
    button.setAttribute('aria-label', L(name));
  }
  function stop(){
    if (timer) clearInterval(timer);
    timer = null;
    stage.classList.remove('playing');
    label();
  }
  function start(){
    if (document.hidden || timer) return;
    if (rewind) rewind();
    stage.classList.add('playing');
    timer = setInterval(() => { if (!advance()) stop(); }, interval);
    label();
  }
  button.onclick = () => { offered = true; if (timer) stop(); else start(); };
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting){ stop(); return; }
    if (!offered && !reducedMotion.matches && !document.hidden){ offered = true; start(); }
  }, { threshold:.15 });
  observer.observe(stage);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) stop(); });
  Lab.onLang(label);
  return () => { offered = true; stop(); };
}
const opening = Lab.$('#opening'), openingRange = Lab.$('#openingRange');
const openingNames = [o('The storm', '风暴'), o('The memory', '回忆'), o('Back in the race', '回到比赛')];
function openingRender(){
  const beat = +openingRange.value;
  opening.dataset.beat = beat;
  Lab.$$('#opening [data-beat-copy]').forEach((copy, i) => copy.setAttribute('aria-hidden', String(i !== beat)));
  Lab.$('#openingOut').textContent = (beat + 1) + ' / 3';
  openingRange.setAttribute('aria-valuetext', (beat + 1) + ' / 3 · ' + L(openingNames[beat]));
}
const openingStop = playback(opening, Lab.$('#openingPlay'), 5600, () => {
  if (+openingRange.value === 2) return false;
  openingRange.value = +openingRange.value + 1; openingRender(); return true;
}, () => { if (+openingRange.value === 2){ openingRange.value = 0; openingRender(); } });
openingRange.oninput = () => { openingStop(); openingRender(); };
Lab.onLang(openingRender);

/* The two rails share the same scene numbers. The curve connects each read position to event time. */
const TL = { s:1, k:2 };
const sceneId = id => id === 'sx' ? 8 : SC[id].t + 1;
const tlR = Lab.$('#tlR');
const tlRead = Lab.$('#tlRead'), tlTime = Lab.$('#tlTime'), tlSvg = Lab.$('#tlSvg');
function railHTML(order){
  return order.map((id, i) => {
    const scene = SC[id], pos = ST[TL.s].ord.indexOf(id);
    const mark = sceneId(id);
    return `<button type="button" data-pos="${pos}" data-scene="${id}" aria-pressed="false" aria-label="${esc((i+1) + ' · ' + L(scene.lab))}" title="${esc(L(scene.lab))}">
      <span aria-hidden="true">${scene.ico}</span><b aria-hidden="true">${mark}</b></button>`;
  }).join('');
}
function tlDraw(){
  const reading = ST[TL.s].ord, elapsed = reading.slice().sort((a,b) => SC[a].t - SC[b].t);
  const x = i => (i + .5) / reading.length * 1000;
  tlSvg.closest('figure').style.setProperty('--beats', reading.length);
  tlRead.innerHTML = railHTML(reading);
  tlTime.innerHTML = railHTML(elapsed);
  tlSvg.innerHTML = reading.map((id, i) => {
    const a = x(i), b = x(elapsed.indexOf(id));
    return `<path data-pos="${i}" d="M${a} 0 C${a} 54 ${b} 34 ${b} 88" vector-effect="non-scaling-stroke"/>`;
  }).join('');
  for (const rail of [tlRead, tlTime]) rail.onclick = e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    tlStop(); tlR.value = btn.dataset.pos; tlNow();
  };
}
const scText = id => SC[id].tx;
function tlNow(){
  TL.k = +tlR.value;
  const order = ST[TL.s].ord, id = order[TL.k];
  const back = TL.k > 0 && SC[id].t < SC[order[TL.k - 1]].t;
  Lab.$('#tlOut').textContent = (TL.k + 1) + ' / ' + order.length;
  tlR.setAttribute('aria-label', L(o('Reading position', '阅读位置')));
  tlR.setAttribute('aria-valuetext', (TL.k + 1) + ' · ' + L(SC[id].lab));
  Lab.$('#tlNow').innerHTML = `<p class="now-label">${esc(L(SC[id].lab))}${back ? ' · ⏪ ' + esc(L(o('Back in time', '回到过去'))) : ''}</p><p class="prose">${esc(L(scText(id)))}</p>`;
  for (const node of Lab.$$('#tlRead button, #tlTime button, #tlSvg path')){
    const current = +node.dataset.pos === TL.k;
    node.classList.toggle('current', current);
    if (node.tagName === 'BUTTON') node.setAttribute('aria-pressed', String(current));
  }
}
function tlInfo(){
  const s = ST[TL.s];
  Lab.$('#stInfo').innerHTML = `<h3>${esc(L(s.sub))}</h3><p class="job">${esc(L(s.d))}</p><p>${esc(L(s.eff))}</p><p class="memory">${esc(L(o('Try another opening. The story keeps the same events and changes when you meet them.', '试试换个开头。事件不变，读到它们的时机变了。')))}</p>`;
}
function tlRender(){
  if (!Lab.adv() && ST[TL.s].adv){ TL.s = 1; TL.k = 2; }
  const focus = document.activeElement?.dataset.structure;
  Lab.$('#stSeg').innerHTML = ST.map((s,i) => !s.adv || Lab.adv() ? `<button type="button" data-structure="${i}" aria-pressed="${TL.s === i}" class="${TL.s === i ? 'on' : ''}">${esc(L(s.n))}</button>` : '').join('');
  Lab.$('#stSeg').onclick = e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    tlStop(); TL.s = +btn.dataset.structure; TL.k = 0; tlRender();
  };
  if (focus != null) Lab.$(`#stSeg [data-structure="${focus}"]`)?.focus({ preventScroll:true });
  tlR.max = ST[TL.s].ord.length - 1;
  tlR.value = TL.k;
  tlDraw(); tlInfo(); tlNow();
}
const tlStop = playback(Lab.$('.tl'), Lab.$('#tlPlay'), 4600, () => {
  if (+tlR.value >= +tlR.max) return false;
  tlR.value = +tlR.value + 1; tlNow(); return true;
}, () => { if (+tlR.value >= +tlR.max){ tlR.value = 0; tlNow(); } });
tlR.oninput = () => { tlStop(); tlNow(); };
Lab.$('#tlSay').onclick = () => Lab.speak(L(scText(ST[TL.s].ord[TL.k])));
Lab.onLang(() => { Lab.$('#tlSay').textContent = L(Lab.UI.listen); tlRender(); });
Lab.onMode(tlRender);

const memoryRange = Lab.$('#memoryPosition');
const memoryNotes = [
  o('The advice comes first. Readers recognize it when Ren uses it during the storm.','先交代叔叔的建议。比赛遇险时，读者认出了阿仁用的办法。'),
  o('The memory comes during the race-morning scene. Readers know about the advice by the time the race starts.','在写比赛当天早晨时插入回忆。比赛开始前，读者就知道叔叔教过阿仁什么。'),
  o('The advice interrupts the race just after the start. The trouble is still ahead.','比赛刚开始就插入了回忆。困难还在前面。'),
  o('The advice comes at the height of danger. It explains Ren’s next move and delays the outcome.','危险最紧迫时插入回忆。它解释阿仁接下来的行动，也推迟了结果。'),
  o('Readers see Ren count first. The next scene explains where he learned it.','读者先看见阿仁数浪。下一幕才交代他从哪儿学来的。'),
  o('The memory comes after the rescue. Readers can look back on how training shaped Ren’s choice.','救援之后才写回忆。读者可以回头想想，先前的经历怎样影响了阿仁的选择。'),
  o('The memory comes last. It explains what the uncle in the photo taught Ren.','回忆放在最后，交代照片里的叔叔曾经教过阿仁什么。')
];
function memoryRender(){
  const at = +memoryRange.value, order = ST[0].ord.slice(1);
  order.splice(at - 1, 0, 's0');
  Lab.$('#memoryOut').textContent = at + ' / 7';
  Lab.$('#memoryOrder').innerHTML = order.map(id => `<li class="${id === 's0' ? 'is-memory' : ''}"><span aria-hidden="true">${SC[id].ico}</span>${esc(L(SC[id].lab))}</li>`).join('');
  Lab.$('#memoryEffect').textContent = L(memoryNotes[at - 1]);
}
memoryRange.oninput = memoryRender;
Lab.onLang(memoryRender);


/* A model connection is visible before readers touch the clue slider. */
const clues = [...HS.filter(s => s.c), HS[3]];
const clueHeads = [
  o('A bowl on the porch','门廊上的碗'), o('Scratches above the ceiling','天花板上的抓挠声'),
  o('A torn screen','破纱窗'), o('Tracks in the dust','灰尘里的足迹'),
  o('A cry inside the wall','墙里的哭声'), o('Thunder over the hills','群山间的雷声')
];
const clueAfter = [
  o('The gray cat has been eating from the porch bowl.','灰猫一直在门廊上吃碗里的东西。'),
  o('The scratches were the sound of the cat’s claws.','抓挠声是猫爪碰到地板发出的。'),
  o('The cat slips in through the torn screen.','灰猫从破纱窗钻了进来。'),
  o('A cat has been walking on the attic stairs.','一只猫走过阁楼楼梯。'),
  o('Four tiny kittens tumble out, mewing like a baby crying.','四只小猫跌跌撞撞地钻出来，叫声真像婴儿在哭。'),
  o('The ending reveals the cat and kittens. The thunder makes the house feel eerie.','结局揭晓了猫和小猫。雷声让老房子显得阴森。')
];
const clueWhy = [
  o('The clean bowl suggests something has been eating from it. At the end, we learn it was the gray cat.','被舔干净的碗暗示有东西来吃过。到结尾才知道，那是灰猫。'),
  o('Small scratches suggest something moving upstairs. The ending identifies the source.','细小的抓挠声暗示楼上有东西在动。结尾交代了声音的来源。'),
  o('The torn screen gives the visitor a way in. That detail helps explain how the cat got upstairs.','破纱窗给来客留了入口。这个细节解释了猫是怎么进阁楼的。'),
  o('The small paw prints hint that an animal has been there. They prepare readers for the cat’s appearance.','小爪印暗示有动物来过，为后来发现灰猫作了铺垫。'),
  o('The brother mistakes mewing for a baby’s cry. The sound fits both the mystery and the reveal.','弟弟把猫叫听成了哭声。这个声音前面制造谜团，后面得到照应。'),
  o('Thunder sets the mood here. A clue goes further by pointing toward a later event.','这里的雷声用来渲染气氛。伏笔还会指向后面的情节。')
];
const clueRange = Lab.$('#clueRange');
function clueRender(){
  const i = +clueRange.value - 1;
  Lab.$('#clueBeforeTitle').textContent = L(i === 5 ? o('Early detail · thunder','前文细节 · 雷声') : o('Early hint · foreshadowing','前文暗示 · 伏笔'));
  Lab.$('#clueAfterTitle').textContent = L(i === 5 ? o('Effect · mood','作用 · 烘托氛围') : o('Later reveal · payoff','后文揭晓 · 照应'));
  Lab.$('#clueBefore').textContent = L(clues[i].tx);
  Lab.$('#clueAfter').textContent = L(clueAfter[i]);
  Lab.$('#clueWhy').textContent = L(clueWhy[i]);
  Lab.$('#clueOut').textContent = (i + 1) + ' / 6';
  clueRange.setAttribute('aria-valuetext', (i + 1) + ' / 6 · ' + L(clueHeads[i]));
}
const endingText = lang => PAY.map(([text]) => text[lang]).join('');
function atticRead(lang){
  return [o('The Sound in the Attic.', '阁楼里的声音。')[lang], ...HS.map(s=>s.tx[lang]), endingText(lang)];
}
clueRange.oninput = clueRender;
Lab.onLang(() => {
  clueRender();
  Lab.$('#hSay').textContent = L(Lab.UI.listen);
  Lab.$('#hStory').innerHTML = [HS.slice(0,3), HS.slice(3,7), HS.slice(7)].map(lines =>
    `<p>${lines.map(s=>esc(L(s.tx))).join(Lab.lang === 'zh' ? '' : ' ')}</p>`).join('');
  Lab.$('#hPay').innerHTML = `<p>${esc(endingText(Lab.lang))}</p>`;
  Lab.$('#lex').innerHTML = LEX.map(x => `<div><dt>${esc(L(x.t))}</dt><dd>${esc(L(x.d))}</dd></div>`).join('');
});

const moodRange = Lab.$('#mdR'), moodLab = Lab.$('#moodLab');
const moodPresets = [
  {name:o('Warm house, eerie woods','温馨小屋，阴森树林'), levels:[4,1,4,3,0], base:4},
  {name:o('Change only wind and windows','只换风和窗户'), levels:[2,2,4,4,2], base:2}
];
const moodText = (lang, levels) => MD.tpl[lang].map(p => typeof p === 'number' ? MD.opt[lang][p][levels[p]] : p).join('');
function mdRender(){
  const tpl = MD.tpl[Lab.lang], opt = MD.opt[Lab.lang], adv = Lab.adv();
  const focus = document.activeElement?.dataset.word;
  Lab.$('#mdP').innerHTML = tpl.map(p => typeof p === 'number'
    ? `<button type="button" class="w" data-word="${p}">${esc(opt[p][MD.lv[p]])}${adv ? `<span class="word-mark" aria-hidden="true"> (${MD.tags[MD.lv[p]]})</span>` : ''}</button>`
    : esc(p)).join('');
  if (focus != null) Lab.$(`#mdP [data-word="${focus}"]`)?.focus({ preventScroll:true });
  const score = MD.lv.reduce((a,b)=>a+b,0) / MD.lv.length;
  const mood = Math.round(score);
  const mixed = MD.lv.some(level => level !== +moodRange.value);
  moodLab.dataset.outside = Math.round((MD.lv[0] + MD.lv[2] + MD.lv[3]) / 3);
  moodLab.dataset.inside = Math.round((MD.lv[1] + MD.lv[4]) / 2);
  const label = (mixed ? L(mixedMood) : L(MD.names[+moodRange.value])) + ' · ' + (+moodRange.value + 1) + '/5';
  Lab.$('#mdPin').style.setProperty('--mood-meter', (score / 4 * 100) + '%');
  Lab.$('#mdName').textContent = L(o('Mood estimate · ', '氛围示意 · ')) + L(MD.names[mood]) + (adv ? ' (' + score.toFixed(1) + ' / 4)' : '');
  Lab.$('#mdOut').textContent = label;
  moodRange.setAttribute('aria-label', L(o('Change all five details', '一次换五处描写')));
  moodRange.setAttribute('aria-valuetext', label);
}
Lab.$('#mdP').onclick = e => {
  const word = e.target.closest('button');
  if (!word) return;
  mdStop();
  const i = +word.dataset.word;
  MD.lv[i] = (MD.lv[i] + 1) % 5;
  mdRender();
};
function mdSet(level){ moodRange.value = level; MD.lv.fill(level); mdRender(); }
const mdStop = playback(moodLab, Lab.$('#mdPlay'), 3300, () => {
  if (+moodRange.value === 4) return false;
  mdSet(+moodRange.value + 1); return true;
}, () => { if (+moodRange.value === 4) mdSet(0); });
moodRange.oninput = () => { mdStop(); mdSet(+moodRange.value); };
Lab.$('#moodPresets').onclick = e => {
  const button = e.target.closest('button');
  if (!button) return;
  const { levels, base } = moodPresets[+button.dataset.preset];
  mdStop(); MD.lv = levels.slice(); moodRange.value = base; mdRender();
  Lab.$('#moodPresetNote').textContent = L(presetNote);
};
const toneNotes = [
  o('Sarcastic · The enthusiastic words clash with a freezing house.','讽刺 · 热情的夸奖和冷冰冰的房子形成反差。'),
  o('Affectionate · The narrator enjoys even the creaky stairs.','喜爱 · 连吱呀作响的楼梯，叙述者都喜欢。'),
  o('Matter-of-fact · The narrator lists plain facts.','平实 · 叙述者只交代事实。')
];
const mixedMood = o('Mixed', '混合');
const presetNote = o('The mixer above now shows the new wording.', '上方已换成新的描写。');
Lab.onLang(() => {
  Lab.$('#mdSay').textContent = L(Lab.UI.listen);
  Lab.$('#uses').innerHTML = USES.map(u => `<li>${esc(L(u))}</li>`).join('');
  Lab.$('#mdScale').innerHTML = MD.names.map(n=>`<span>${esc(L(n))}</span>`).join('');
  Lab.$('#moodPresets').innerHTML = moodPresets.map(({name},i)=>`<button type="button" data-preset="${i}">${esc(L(name))}</button>`).join('');
  if (Lab.$('#moodPresetNote').textContent) Lab.$('#moodPresetNote').textContent = L(presetNote);
  Lab.$('#mdAdv').innerHTML = TONEQ.map(({t},i)=>`<blockquote class="prose">${esc(L(t))}</blockquote><p>${esc(L(toneNotes[i]))}</p>`).join('');
  mdRender();
});
Lab.onMode(mdRender);

const writingModels = [
  {label:o('Model · RACE','示范 · RACE'), excerpt:HS[5].tx, steps:[
    [o('R · Restate','R · 复述问题'),o('In “The Sound in the Attic,” clues build suspense.','《阁楼里的声音》用伏笔制造悬念。')],
    [o('A · Answer','A · 回答'),o('The author hints that an animal has been inside.','作者暗示有动物进过阁楼。')],
    [o('C · Cite','C · 引用'),o('The text mentions a “torn screen” and “tiny paw prints.”','文中写到“破纱窗”和“小小的爪印”。')],
    [o('E · Explain','E · 解释'),o('The screen explains how an animal could enter. The small prints make us wonder what left them. Finding the cat answers both clues.','破纱窗让动物有了入口。小爪印让人好奇是谁留下的。发现灰猫后，两处伏笔都有了照应。')]
  ]},
  {label:o('Model · Story continuation','示范 · 故事续写'), excerpt:o('The next morning, I heard a soft purr through the floorboards. “She’s hungry,” my brother whispered. I knelt and held out the chipped bowl. The cat’s nose brushed my fingers. My brother’s hands stopped shaking. I didn’t know then why she kept looking at the window.','第二天早上，我隔着地板听到轻轻的呼噜声。“它饿了。”弟弟小声说。我跪下，把缺了口的碗递过去。猫鼻子蹭到了我的手指。弟弟的手不抖了。那时我还不知道，它为什么总盯着窗户。'), steps:[
    [o('Viewpoint','叙述视角'),o('“I heard” keeps the original first-person narrator.','“我听到”延续了原文的第一人称。')],
    [o('Dialogue','对话'),o('The brother’s whisper shows that he is paying attention to the cat.','弟弟轻声说话，说明他在关注那只猫。')],
    [o('Senses and action','感官与动作'),o('The purr and the cat’s nose brushing the narrator’s fingers add sound and touch. The brother’s hands stop shaking as he calms down.','猫的呼噜声和鼻尖蹭过手指的触感，让场景更具体。弟弟的手不抖了，说明他平静下来。')],
    [o('Foreshadowing','伏笔'),o('The cat’s glance sets up a later discovery at the window.','猫频频望向窗户，为后来在窗边的发现埋下伏笔。')]
  ]}
];
let modelIndex = 0;
function modelRender(){
  const model = writingModels[modelIndex];
  Lab.$('#modelPassage').textContent = L(model.excerpt);
  Lab.$('#modelSteps').innerHTML = model.steps.map(([title, detail]) =>
    `<div><h3>${esc(L(title))}</h3><p>${esc(L(detail))}</p></div>`).join('');
  const host = Lab.$('#modelChoices'), focus = document.activeElement?.dataset.model;
  host.innerHTML = writingModels.map(({label}, i) =>
    `<button class="btn ghost" type="button" data-model="${i}" aria-pressed="${i === modelIndex}">${esc(L(label))}</button>`).join('');
  if (focus != null) host.querySelector(`[data-model="${focus}"]`)?.focus({ preventScroll:true });
}
Lab.$('#modelChoices').onclick = e => {
  const button = e.target.closest('button');
  if (button){ modelIndex = +button.dataset.model; modelRender(); }
};
Lab.onLang(modelRender);

const guidedExamples = [
  [o('The clean bowl','干净的碗'), o('The bowl is “licked clean.” Readers suspect a visitor. Later, the cat eating there explains the clue.','碗被舔得“干干净净”。读者猜有东西来过。后来，灰猫来吃东西，这处细节就有了照应。')],
  [o('The torn screen','破纱窗'), o('The neighbor mentions a “torn screen.” Readers see a way in. Later, the cat slips through that opening.','邻居提到“破纱窗”。读者注意到了入口。后来，灰猫就是从那里钻进来的。')]
];
const guidedOptions = Lab.$('#guidedOptions');
let guidedIndex = 0;
function guidedRender(){
  Lab.$('#guidedEvidence').textContent = L(guidedExamples[guidedIndex][1]);
  for (const [i, button] of [...guidedOptions.children].entries()){
    button.classList.toggle('on', i === guidedIndex);
    button.setAttribute('aria-pressed', String(i === guidedIndex));
  }
}
guidedOptions.onclick = e => {
  const button = e.target.closest('button');
  if (button){ guidedIndex = +button.dataset.evidence; guidedRender(); }
};
Lab.onLang(() => {
  guidedOptions.innerHTML = guidedExamples.map(([label], i)=>`<button type="button" data-evidence="${i}">${esc(L(label))}</button>`).join('');
  guidedRender();
});


const racePrompt = o('In “The Sound in the Attic”, how does the author use foreshadowing to build suspense? Support your answer with at least two pieces of evidence from the story.', '在《阁楼里的声音》中，作者怎样运用伏笔来制造悬念？请从故事中至少找出两处证据支持你的回答。');
const contPrompt = o('Continue “The Sound in the Attic.” The next morning, Mom finds five cats in the attic.','续写《阁楼里的声音》。第二天早上，妈妈在阁楼里发现了五只猫。');
const W = { tab:'race', txt:{}, ck:{}, checked:{ race:false, cont:false } };
['r', 'a', 'c', 'e', 'cont'].forEach(k => W.txt[k] = KV.get('ela-nt-w-' + k) || '');
const qCount = s => (s.match(/[“"「][^”"」]{3,}[”"」]/g) || []).length;
const RACE = {
  r:{ h:o('Restate', '复述问题'), hint:o('Turn the question into the start of your answer.', '把问题变成你答案的开头。'), pts:[
      { t:o('Names the technique: foreshadowing', '点明技巧：伏笔'), k:/foreshadow|伏笔/i },
      { t:o('Names the effect asked about: suspense', '点明所问的作用：悬念'), k:/suspense|tension|悬念|紧张/i },
      { t:o('Names the story', '说出故事名称'), k:/attic|阁楼/i } ] },
  a:{ h:o('Answer', '回答'), hint:o('Your claim in one sentence: what does the foreshadowing do?', '用一句话说出你的观点：伏笔起了什么作用？'), pts:[
      { t:o('Says the author plants clues or hints', '说出作者埋下了线索或暗示'), k:/clue|hint|suggest|plant|线索|暗示|埋/i },
      { t:o('Says what it does to the reader', '说出对读者的作用'), k:/reader|we |us |audience|读者|我们/i } ] },
  c:{ h:o('Cite evidence', '引用证据'), hint:o('Quote at least two clues from the story, in quotation marks.', '至少引用故事里的两处伏笔，加上引号。'), pts:[
      { t:o('Uses quotation marks around text evidence', '用引号引用原文'), test:s => qCount(s) >= 1 },
      { t:o('Gives at least two pieces of evidence', '至少给出两处证据'), test:s => qCount(s) >= 2 || (s.match(/bowl|paw|screen|scritch|scratch|cry|碗|脚印|爪印|纱窗|嚓|哭/gi) || []).map(x => x.toLowerCase()).filter((x, i, a) => a.indexOf(x) === i).length >= 2 },
      { t:o('Introduces the evidence (“For example…”, “The text states…”)', '有引出证据的话（“例如……”“文中写道……”）'), k:/for example|for instance|the text|the story|states|according|another|例如|比如|文中|写道|另外/i } ] },
  e:{ h:o('Explain', '解释'), hint:o('How does each clue build suspense? Connect it to the ending.', '每个伏笔怎样制造悬念？把它和结局联系起来。'), pts:[
      { t:o('Explains with a linking phrase (“This shows…”, “because…”)', '用了解释性的连接词（“这说明……”“因为……”）'), k:/this shows|this suggests|because|which|so |makes|this means|说明|表明|因为|所以|让|使/i },
      { t:o('Describes the reader’s feeling (curious, tense, wondering)', '写出读者的感受（好奇、紧张、想知道）'), k:/wonder|curious|tense|nervous|suspense|guess|want to know|keep reading|好奇|紧张|悬念|猜|想知道|读下去/i },
      { t:o('Connects the clues to the ending (the cat and kittens)', '把伏笔和结局（灰猫和小猫）联系起来'), k:/end|later|cat|kitten|payoff|结局|后来|最后|猫|照应/i } ] }
};
const CONT = [
  { t:o('5–8 sentences', '5 至 8 句'), test:s => { const n = (s.match(/[.!?。！？]+/g) || []).length; return n >= 5 && n <= 8; } },
  { t:o('Keeps the first-person “I” narrator', '保持第一人称“我”'), test:s => /\bI\b|\bmy\b|\bwe\b|我/.test(s) },
  { t:o('Stays in the story (the cat, the kittens, the brother or Mom)', '和原故事衔接（灰猫、小猫、弟弟或妈妈）'), test:s => /cat|kitten|scritch|brother|mom|猫|嚓嚓|弟弟|妈妈/i.test(s) },
  { t:o('Includes dialogue in quotation marks', '有放在引号里的对话'), test:s => qCount(s) >= 1 },
  { t:o('Uses a sensory detail (sound, touch, smell…)', '有感官细节（声音、触感、气味……）'), test:s => /smell|sound|soft|warm|cold|purr|fur|heard|felt|rough|squeak|bright|dark|whisker|闻|听|软|暖|冷|呼噜|毛|摸|亮|黑|胡须/i.test(s) },
  { t:o('Uses a flashback or foreshadowing on purpose (“I remembered…”, “I would find out soon enough.”)', '有意使用插叙或伏笔（“我想起……”“我没想到……”）'), test:s => /remember|years ago|last (summer|year|week)|when I was|little did|didn.t know|later|that was before|想起|记得|那年|小时候|没想到|后来|当时还不知道/i.test(s) },
  { t:o('Shows a feeling through action or body (heart, hands, smile…)', '用动作或身体表现情绪（心跳、手、笑……）'), test:s => /heart|hand|breath|smile|grin|tear|shook|shiver|gasp|心|手|笑|眼泪|抖|喘/i.test(s) }
];
function wTabs(){
  Lab.$('#wTabs').innerHTML = [['race', o('✍️ Constructed response (RACE)', '✍️ 简答题（RACE）')], ['cont', o('📖 Story continuation', '📖 故事续写')]].map(([k, n]) => `<button type="button" class="${W.tab === k ? 'on' : ''}" data-t="${k}" aria-pressed="${W.tab === k}">${esc(L(n))}</button>`).join('');
  Lab.$$('#wTabs button').forEach(b => b.onclick = () => { W.tab = b.dataset.t; wTabs(); Lab.$('#wTabs .on').focus({ preventScroll:true }); });
  Lab.$('#wRace').hidden = W.tab !== 'race'; Lab.$('#wCont').hidden = W.tab !== 'cont';
}
function raceRender(){
  Lab.$('#raceQ').textContent = L(racePrompt);
  const ST8 = Lab.lang === 'zh' ? ['在《阁楼里的声音》中，作者通过埋下伏笔来制造悬念。', '例如，文中写道：“', '另一处伏笔是', '这说明', '因此，读者会'] : ['In “The Sound in the Attic,” the author uses foreshadowing to ', 'For example, the text states, “', 'Another clue is ', 'This shows that ', 'As a result, the reader '];
  Lab.$('#raceStart').innerHTML = `<span class="muted" style="font-size:13px;font-weight:800;align-self:center">${L(o('Sentence starters (tap to add):', '句子开头（点击添加）：'))}</span>` + ST8.map((s, i) => `<button data-i="${i}">${esc(s)}…</button>`).join('');
  Lab.$('#race').innerHTML = ['r', 'a', 'c', 'e'].map(k => `<div class="rq"><h4>${k.toUpperCase()} · ${esc(L(RACE[k].h))}</h4><div class="hint">💭 ${esc(L(RACE[k].hint))}</div><textarea data-k="${k}" aria-label="${esc(L(RACE[k].h))}">${esc(W.txt[k])}</textarea></div>`).join('');
  Lab.$$('#race textarea').forEach(t => { t.oninput = () => { W.txt[t.dataset.k] = t.value; KV.set('ela-nt-w-' + t.dataset.k, t.value); }; });
  Lab.$$('#raceStart button').forEach(b => b.onclick = () => { const i = +b.dataset.i, k = i === 0 ? (W.txt.r ? 'a' : 'r') : i <= 2 ? 'c' : 'e', t = Lab.$(`#race textarea[data-k="${k}"]`);
    t.value = (t.value ? t.value.replace(/\s*$/, ' ') : '') + ST8[i]; t.oninput(); t.focus(); });
  raceOut();
}
const writingReview = o('Review the suggestions against your draft. Tick or clear each point as you reread.', '对照草稿检查提示。重读时，按实际情况勾选或取消。');
const contReview = o('Read your draft aloud. Listen for how the details show a feeling or build suspense.', '大声读一遍草稿。留意细节怎样表现心情或制造悬念。');
function ckList(id, items){
  return items.map((p,j) => {
    const key = id + j;
    return `<li><label><input type="checkbox" data-point="${key}" ${W.ck[key] ? 'checked' : ''}>${esc(L(p.t))}</label></li>`;
  }).join('');
}
function autoTick(id, items, text){
  items.forEach((p,j) => { W.ck[id + j] = p.k ? p.k.test(text) : p.test(text); });
}
function raceOut(){
  const box = Lab.$('#raceOut');
  box.innerHTML = W.checked.race ? `<p>${esc(L(writingReview))}</p>` + ['r','a','c','e'].map(k =>
    `<h4>${k.toUpperCase()} · ${esc(L(RACE[k].h))}</h4><ul class="ck">${ckList('race' + k, RACE[k].pts)}</ul>`).join('') : '';
}
function contRender(){
  Lab.$('#contQ').textContent = L(contPrompt);
  const t = Lab.$('#contT'); t.value = W.txt.cont; t.oninput = () => { W.txt.cont = t.value; KV.set('ela-nt-w-cont', t.value); contCount(); };
  contCount(); contOut();
}
function contCount(){ const s = W.txt.cont, n = (s.match(/[.!?。！？]+/g) || []).length; Lab.$('#contCount').textContent = L(o(`${n} sentence${n === 1 ? '' : 's'}`, `${n} 句`)); }
function contOut(){
  Lab.$('#contOut').innerHTML = W.checked.cont ? `<p>${esc(L(contReview))}</p><ul class="ck">${ckList('cont', CONT)}</ul>` : '';
}
for (const box of Lab.$$('#raceOut, #contOut')) box.addEventListener('change', e => {
  if (e.target.dataset.point) W.ck[e.target.dataset.point] = e.target.checked;
});
Lab.$('#raceCheck').onclick = () => { W.checked.race = true; ['r', 'a', 'c', 'e'].forEach(k => autoTick('race' + k, RACE[k].pts, W.txt[k])); raceOut(); };
Lab.$('#contCheck').onclick = () => { W.checked.cont = true; autoTick('cont', CONT, W.txt.cont); contOut(); };
Lab.$('#raceSay').onclick = () => Lab.speak(L(racePrompt));
Lab.onLang(() => { Lab.$('#raceSay').textContent = L(Lab.UI.listen); wTabs(); raceRender(); contRender(); });



/* ===================== 🎬 LabMovie: one story, four ways ===================== */
const movieCaptions = [];
(function(){
  if (!window.LabMovie) return;
  const EV = [ { c:'#4f8fc0', n:o('Start', '开始') }, { c:'#3f9a6b', n:o('Trouble', '麻烦') }, { c:'#d0672f', n:o('Crisis', '危机') }, { c:'#8a6fc0', n:o('Ending', '结局') } ];
  const fs = H => Math.max(16, H * .045);
  function card(g, M, H, x, y, i, a, sepia, big){ const w = Math.min(110, Math.max(76, H * .27)) * (big || 1), h = H * .12 * (big || 1); g.globalAlpha = a; g.fillStyle = sepia ? '#77552c' : ['#235a84','#256049','#934516','#604181'][i]; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 10); g.fill();
    M.text('ABCD'[i] + ' · ' + L(EV[i].n), x, y, { s:Math.max(14, fs(H) * (big || 1) * .8), c:'#fff', halo:false }); g.globalAlpha = 1; }
  function scene(g, M, W, H, p, ord, o2 = {}){
    const ax = H * .82, top = H * .3, tx = i => W * (.16 + i * .227), rx = k => W * (.16 + k * .227);
    g.strokeStyle = M.css('--ink-2'); g.lineWidth = 3; g.beginPath(); g.moveTo(W * .05, ax); g.lineTo(W * .95, ax); g.stroke();
    g.beginPath(); g.moveTo(W * .95, ax); g.lineTo(W * .93, ax - 8); g.lineTo(W * .93, ax + 8); g.closePath(); g.fillStyle = M.css('--ink-2'); g.fill();
    M.text(L(o('time →', '时间 →')), W * .9, ax + fs(H) * 1.3, { s:Math.max(14, fs(H) * .85), c:M.css('--ink-2') });
    M.text(L(o('📖 the order you read it', '📖 读者读到的顺序')), W * .05, top - H * .11, { a:'left', s:Math.max(14, fs(H) * .85), c:M.css('--ink-2') });
    for (let i = 0; i < 4; i++){ g.globalAlpha = .25; g.fillStyle = EV[i].c; g.beginPath(); g.arc(tx(i), ax, H * .025, 0, 6.283); g.fill(); g.globalAlpha = 1; }
    if (!ord) return;
    const shown = Math.min(ord.length, Math.floor(p * (ord.length + .6) + .4));
    for (let k = 0; k < shown; k++){ const i = ord[k], sep = o2.sepia === i, big = o2.burst === i && k === 0 ? 1 + .12 * Math.sin(M.t * 6) : 1;
      card(g, M, H, rx(k), top, i, 1, sep, big);
      g.fillStyle = sep ? '#b08a5a' : EV[i].c; g.beginPath(); g.arc(tx(i), ax, H * .035, 0, 6.283); g.fill();
      if (k){ const a = tx(ord[k - 1]), b = tx(i), back = b < a; g.strokeStyle = back ? '#e8590c' : M.css('--brand'); g.lineWidth = back ? 5 : 3; g.setLineDash(back ? [] : [8, 6]);
        g.beginPath(); g.moveTo(a, ax - H * .04); g.quadraticCurveTo((a + b) / 2, ax - H * .2, b, ax - H * .04); g.stroke(); g.setLineDash([]);
        if (back) M.text('⏪', (a + b) / 2, ax - H * .15, { s:fs(H) * 1.1 }); } }
    if (o2.label) M.text(L(o2.label), W / 2, H * .08, { s:fs(H) * 1.15 });
  }
  const scenes = [
    { dur:8, cap:o('Every story has two orders: the order events HAPPEN in, and the order the author TELLS them.', '每个故事都有两种顺序：事情发生的顺序，和作者讲出来的顺序。'),
      draw:(g, p, W, H, M) => { scene(g, M, W, H, p, null, {}); for (let i = 0; i < 4; i++) if (p > i * .2) card(g, M, H, W * (.16 + i * .227), H * .62, i, Math.min(1, (p - i * .2) * 5)); M.text(L(o('Two orders', '两种顺序')), W / 2, H * .08, { s:fs(H) * 1.15 }); } },
    { dur:8, cap:o('Chronological order, 顺叙 in Chinese, tells A, B, C, D in the order they happened. Clear and easy to follow.', '顺叙：按事情发生的先后，A、B、C、D 依次讲。条理清楚，容易读懂。'),
      draw:(g, p, W, H, M) => scene(g, M, W, H, p, [0, 1, 2, 3], { label:o('Chronological · 顺叙', '顺叙 · chronological') }) },
    { dur:9, cap:o('A flashback interrupts the present to show an earlier moment, then returns. It often explains why a character acts. In Chinese this is close to 插叙.', '插叙打断“现在”，插进一段更早的情节，然后再回来，常用来解释人物为什么这样做。英语里最接近的是 flashback。'),
      draw:(g, p, W, H, M) => scene(g, M, W, H, p, [1, 2, 0, 3], { sepia:0, label:o('Flashback · 插叙', '插叙 · flashback') }) },
    { dur:8, cap:o('In medias res means “in the middle of things.” Open with the action already underway. You can explain what led up to it later.', 'In medias res 意为“在事情进行中”。故事一开头，情节已经展开。前因可以在后文交代。'),
      draw:(g, p, W, H, M) => scene(g, M, W, H, p, [2, 0, 1, 3], { burst:2, label:o('In medias res', 'in medias res · 从中间开始') }) },
    { dur:9, cap:o('倒叙 puts the ending first, then goes back to the start. Now readers ask “why?” instead of “what happens?”.', '倒叙把结局放在最前面，再回到开头讲。读者追问的就从“会怎样”变成了“为什么”。'),
      draw:(g, p, W, H, M) => scene(g, M, W, H, p, [3, 0, 1, 2], { label:o('Ending first · 倒叙', '倒叙 · ending first') }) },
    { dur:9, cap:o('Foreshadowing, 伏笔, plants a small clue early. When it pays off later (照应), the twist feels surprising but fair.', '伏笔在前面埋下一个小线索；后面照应它的时候，结局就既出人意料，又在情理之中。'),
      draw:(g, p, W, H, M) => { scene(g, M, W, H, 1, [0, 1, 2, 3], { label:o('Foreshadowing · 伏笔', '伏笔 · foreshadowing') });
        const x0 = W * .16, x3 = W * (.16 + 3 * .227), y = H * .3 - H * .1, glow = .5 + .5 * Math.sin(M.t * 5);
        g.fillStyle = `rgba(255,200,40,${.4 + .6 * glow})`; g.beginPath(); g.arc(x0 + H * .07, y, H * .03, 0, 6.283); g.fill(); M.text('🌱', x0 + H * .07, y, { s:fs(H), halo:false });
        const e = M.ease(Math.min(1, p * 1.4)); g.strokeStyle = '#e0a800'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath();
        for (let s = 0; s <= 40 * e; s++){ const u = s / 40, X = M.lerp(x0 + H * .07, x3, u), Y = y - Math.sin(u * Math.PI) * H * .12; s ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); g.setLineDash([]);
        if (p > .75) M.text('🌸', x3 + H * .07, y, { s:fs(H) * 1.4, halo:false }); } },
    { dur:8, cap:o('Suspense, 悬念, is the tension of waiting. Authors build it by slowing the pace and holding back the answer.', '悬念就是“等待”的紧张感。作者放慢节奏、迟迟不给答案，悬念就产生了。'),
      draw:(g, p, W, H, M) => { M.text(L(o('Suspense · 悬念', '悬念 · suspense')), W / 2, H * .08, { s:fs(H) * 1.15 });
        const bx = W * .12, bw = W * .5, by = H * .5; g.fillStyle = M.css('--surface-2'); g.fillRect(bx, by, bw, H * .07); g.fillStyle = '#e8590c'; g.fillRect(bx, by, bw * M.ease(Math.min(1, p * 1.1)), H * .07);
        M.text(L(o('tension', '紧张感')), bx, by - H * .05, { a:'left', s:fs(H) * .9, c:M.css('--ink-2') });
        g.fillStyle = M.css('--surface-2'); g.beginPath(); g.roundRect(W * .7, H * .32, W * .2, H * .4, 14); g.fill();
        M.text(p < .92 ? '?' : '!', W * .8, H * .52, { s:H * (.14 + .02 * Math.sin(M.t * 4)), c:p < .92 ? M.css('--ink-2') : '#2f9e44' }); } },
    { dur:9, cap:o('In your answer, name the technique and explain how it affects the reader. For example, a flashback can help readers understand why a character acts.', '答题时，先说用了哪种技巧，再解释它对读者的作用。比如，插叙能帮助读者理解人物为什么这样做。'),
      draw:(g, p, W, H, M) => { M.text(L(o('Technique → effect', '技巧 → 作用')), W / 2, H * .08, { s:fs(H) * 1.15 });
        const rows = [ [o('➡️ chronological', '➡️ 顺叙'), o('clear', '清楚')], [o('⏪ flashback', '⏪ 插叙'), o('understanding', '理解人物')], [o('💥 in medias res', '💥 从中间开始'), o('hooked', '被吸引')], [o('🌱 foreshadowing', '🌱 伏笔'), o('curious', '好奇')], [o('⏳ suspense', '⏳ 悬念'), o('tense', '紧张')] ];
        rows.forEach((r, i) => { if (p < i * .16) return; const y = H * (.24 + i * .14); M.text(L(r[0]), W * .38, y, { a:'right', s:fs(H) }); M.text('→', W * .5, y, { s:fs(H) }); M.text(L(r[1]), W * .58, y, { a:'left', s:fs(H), c:M.css('--ink') }); }); } }
  ];
  movieCaptions.push(...scenes.map(scene => scene.cap));
  LabMovie.create('#movie1', { title:o('Four ways to order the same story', '一个故事的四种叙述顺序'), scenes, poster:o('▶ Watch the 70-second animation', '▶ 看 70 秒动画') });
  const canvas = Lab.$('#movie1 canvas');
  canvas.setAttribute('aria-label','Story order animation / 叙述顺序动画');
  canvas.setAttribute('aria-describedby','movieCaption');
  const markers = Lab.$$('#movie1 .lmv-tl i');
  for (const [i,marker] of markers.entries()){
    marker.tabIndex = 0; marker.setAttribute('role','button');
    marker.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); marker.click(); } });
  }
  Lab.onLang(() => markers.forEach((marker,i)=>marker.setAttribute('aria-label',L(o('Scene ','第 '))+(i+1)+L(o('',' 幕')))));
})();



const filmItems = [
  { type:'youtube', yt:'xjKruwAfZWk', kind:o('Video · about 5 min', '视频 · 约 5 分钟'), en:'TED-Ed: “How to make your writing suspenseful”. Ways authors make readers wait, with Poe’s “The Tell-Tale Heart” among the examples.', zh:'TED-Ed：《怎样让你的文章充满悬念》。作者让读者“等”的几种办法，例子里有爱伦·坡的《泄密的心》（英文）。', credit:'TED-Ed (YouTube)', license:'YouTube' },
  { type:'youtube', yt:'1rMnzNZkIX0', kind:o('Video', '视频'), en:'Pixar in a Box: “Introduction to Storytelling”. Pixar story artists on what makes audiences care about a story.', zh:'Pixar in a Box：《讲故事入门》。皮克斯的故事艺术家讲：怎样让观众在乎一个故事（英文）。', credit:'Khan Academy Labs (YouTube)', license:'YouTube' }
];
LabPhotos.render('#obsVids', filmItems, {});



const QUIZ = [
  { q:o('A flashback is…', '插叙（flashback）是……'), options:[o('a scene from an earlier time inserted into the present story', '插进现在故事里的一段更早时候的情节'), o('a hint about something that will happen later', '对后面情节的暗示'), o('the turning point of the story', '故事的转折点'), o('the narrator’s attitude', '叙述者的态度')], answer:0, explain:o('A flashback shows an earlier event. An inserted flashback is one way to use 插叙.', 'Flashback 回到过去，呈现先前发生的事。用回忆暂时打断主线，是插叙的一种用法。') },
  { q:o('Later, the old bridge collapses. Which earlier sentence foreshadows that event?', '后文写旧桥塌了。前面哪一句是为桥塌埋下的伏笔？'), options:[o('Nobody noticed the frayed rope holding up the old bridge.', '谁也没注意到，吊着那座旧桥的绳子已经磨破了。'), o('“Pass the salt,” Dad said.', '“把盐递给我。”爸爸说。'), o('The kitchen smelled of cinnamon.', '厨房里飘着肉桂的香味。'), o('She remembered her seventh birthday.', '她想起了自己的七岁生日。')], answer:0, explain:o('The worn rope hints that the bridge is weak and may collapse.', '磨破的绳子暗示桥已经不牢固，可能会塌。') },
  { q:o('“In medias res” means a story…', '“in medias res”指故事……'), options:[o('opens in the middle of the action', '从情节中间开场'), o('is told by an all-knowing narrator', '由全知叙述者讲述'), o('has no conflict', '没有冲突'), o('ends with a lesson', '用一个道理结尾')], answer:0, explain:o('Latin: “in the middle of things”. The writer may explain earlier events later.', '拉丁语“在事情中间”，前因可以在后文交代。') },
  { q:o('In the flashback version of “The Island Race”, the memory of the storm comes just as Ren panics. What is the main effect?', '《绕岛赛》插叙版里，风暴的回忆恰好出现在阿仁慌乱的时候。主要作用是什么？'), options:[o('It explains how he calms down and stretches the suspense at the tensest moment.', '解释他怎样冷静下来，并在最紧张的时刻拉长悬念。'), o('It tells the reader who wins the race.', '告诉读者谁赢了比赛。'), o('It describes the setting of the bay.', '描写海湾的环境。'), o('It changes the point of view to third person.', '把叙述人称换成第三人称。')], answer:0, explain:o('The flashback shows how Ren learned to count waves and makes readers wait to see how he gets through the storm.', '插叙交代了阿仁从哪儿学会数浪。读者要接着读，才知道他怎样闯过风浪。') },
  { q:o('In 语文, 倒叙 means…', '语文里的“倒叙”是指……'), options:[o('telling the ending or a striking later moment first, then going back to the beginning', '先写结局或后面最突出的片段，再从头讲起'), o('telling every event in time order', '按时间先后讲每一件事'), o('inserting a short memory and then returning', '插进一小段回忆再回来'), o('adding a missing detail at the very end', '在最后补上一段被省略的内容')], answer:0, explain:o('Careful: 倒叙 is not the same as a flashback (插叙). The last option is 补叙.', '注意：倒叙不等于插叙（flashback）；最后一项是补叙。') },
  { q:o('The author’s or narrator’s ATTITUDE toward a subject is called…', '作者或叙述者对所写内容的“态度”叫……'), options:[o('tone', '语气'), o('mood', '氛围'), o('setting', '环境'), o('plot', '情节')], answer:0, explain:o('Tone conveys the author’s or narrator’s attitude. Mood is the atmosphere the reader senses.', '语气表现作者或叙述者的态度，氛围是读者从文中感受到的气氛。') },
  { q:o('Which word has the most NEGATIVE connotation for someone careful with money?', '形容一个花钱很小心的人，哪个词贬义最强？'), options:[o('stingy', '小气'), o('thrifty', '节俭'), o('economical', '省钱'), o('careful', '谨慎')], answer:0, explain:o('“Stingy” suggests someone is unwilling to spend or share, even when it would be reasonable to do so.', '“小气”带有贬义，暗示一个人连该花的钱也舍不得花，或不愿与人分享。') },
  { q:o('In “The Sound in the Attic”, which sentence is NOT foreshadowing?', '在《阁楼里的声音》中，哪一句不是伏笔？'), options:[o('Thunder rolled over the hills.', '群山间传来隆隆雷声。'), o('The porch bowl was licked clean.', '门廊上的碗被舔得干干净净。'), o('Tiny paw prints crossed the dust.', '灰尘上有一串小小的爪印。'), o('The attic window had a torn screen.', '阁楼窗户上的纱窗破了。')], answer:0, explain:o('Thunder builds mood, but nothing later pays it off.', '雷声营造了氛围，但后面没有照应它。') },
  { q:o('Which choice resolves the suspense around a particular question?', '哪种做法会解开读者心中的一个悬念？'), options:[o('Telling the reader the answer right away', '马上把答案告诉读者'), o('Slowing the pace at the climax', '在高潮处放慢节奏'), o('Ending a chapter on a cliffhanger', '在关键时刻结束一章'), o('Planting a worrying clue', '埋下一个让人担心的伏笔')], answer:0, explain:o('Once readers know the answer, they no longer have to wait for it.', '读者知道了答案，就不用再等这个悬念揭晓。') },
  { q:o('“Rain streamed down the window as she read the letter saying she hadn’t made the team.” What does this setting detail mainly do?', '“她读着那封通知，得知自己没能入选，雨水顺着窗玻璃往下流。”这处环境描写的主要作用是？'), options:[o('It mirrors her disappointment.', '烘托她失落的心情。'), o('It tells us the exact date.', '交代具体日期。'), o('It is a flashback.', '这是插叙。'), o('It shows the author’s sarcastic tone.', '表现作者讽刺的语气。')], answer:0, explain:o('The gloomy weather matches her disappointment: 烘托人物心情.', '阴沉的天气映衬她的失望：烘托人物心情。') },
  { q:o('In a RACE constructed response, the “C” stands for…', 'RACE 简答结构里，“C”代表……'), options:[o('Cite evidence from the text', '引用文中的证据'), o('Conclude the story', '给故事结尾'), o('Compare two authors', '比较两位作者'), o('Count the paragraphs', '数段落')], answer:0, explain:o('Restate, Answer, Cite evidence, Explain.', 'R 复述问题、A 回答、C 引用证据、E 解释。') },
  { q:o('In Jack London’s “To Build a Fire”, an old-timer warned the man never to travel alone in extreme cold. Later, alone, he is in deadly trouble. The warning is…', '杰克·伦敦《生火》中，一位老人告诫主人公极寒天气不要独自赶路。后来他独自一人陷入了致命的困境。这句告诫是……'), options:[o('foreshadowing', '伏笔'), o('a flashback', '插叙'), o('dialogue that slows pacing only', '只是放慢节奏的对话'), o('the resolution', '结局')], answer:0, explain:o('It hints early at the danger that comes true later.', '它提前暗示了后来成真的危险。') }
];
Lab.quiz(Lab.$('#quiz'), QUIZ, { count:12 });
const SORT = { bins:[ { id:'flash', en:'Flashback', zh:'插叙（回忆）' }, { id:'fore', en:'Foreshadowing', zh:'伏笔' }, { id:'dia', en:'Dialogue', zh:'对话' }, { id:'desc', en:'Setting / mood', zh:'环境描写 / 氛围' } ],
  items:[ { en:'Staring at the old bike, she was seven again, wobbling down Grandpa’s driveway.', zh:'看着那辆旧自行车，她仿佛又回到七岁，在爷爷家门前的车道上歪歪扭扭地骑。', bin:'flash' },
    { en:'His mind went back to the day he fell off the balance beam, five years earlier.', zh:'他的思绪回到了五年前从平衡木上摔下来的那一天。', bin:'flash' },
    { en:'Looking at the field, I remembered that summer before the fire, when sunflowers reached above my head.', zh:'望着这片田，我想起大火前的那个夏天。那时，田里的向日葵长得比我还高。', bin:'flash' },
    { en:'Before the skate race, the ice made a faint cracking sound. Later it broke under a skater.', zh:'滑冰比赛前，冰面轻轻响了一声。后来，一名选手脚下的冰裂开了。', bin:'fore' },
    { en:'Nobody noticed the frayed rope on the old bridge. It snapped as the cart crossed.', zh:'谁也没注意到，吊着旧桥的绳子已经磨破了。车过桥时，绳子断了。', bin:'fore' },
    { en:'If only I had known it would be our last ordinary day at Pine Ridge.', zh:'要是我早知道，那是我们在松岭度过的最后一个平常日子就好了。', bin:'fore' },
    { en:'“Are you sure this is the right trail?” she asked.', zh:'“你确定是这条路吗？”她问。', bin:'dia' },
    { en:'“Pass the salt, please,” Dad said without looking up.', zh:'“请把盐递给我。”爸爸头也不抬地说。', bin:'dia' },
    { en:'“I can’t find my shoes!” my sister yelled from upstairs.', zh:'“我的鞋找不到了！”姐姐在楼上大喊。', bin:'dia' },
    { en:'The kitchen smelled of cinnamon, and sunlight spilled across the checkered floor.', zh:'厨房里飘着肉桂的香味，阳光洒满了格子地板。', bin:'desc' },
    { en:'Gray fog crept between the empty swings.', zh:'灰色的雾悄悄爬过空荡荡的秋千。', bin:'desc' },
    { en:'Snow muffled the whole street into silence.', zh:'大雪把整条街捂得静悄悄的。', bin:'desc' } ] };
Lab.sort(Lab.$('#sort'), SORT);


/* Keyboard equivalents for the shared sort widget and a quiet completion star. */
const sortHost = Lab.$('#sort');
let quizDone = false, sortDone = false;
let earned = KV.get('ela-nt-complete') === '1';
try { earned ||= Number(JSON.parse(KV.get('ela-narrative-techniques'))?.final) > 0; } catch {}
const earnedLabel = o('★ Quiz and sorting complete', '★ 测验和分类练习已完成');
function badgeRender(){
  if (quizDone && sortDone){ earned = true; KV.set('ela-nt-complete', '1'); }
  Lab.$('#finalBadge').textContent = earned ? L(earnedLabel) : '';
}
Lab.onLang(badgeRender);
new MutationObserver(() => {
  if (Lab.$('#quiz .qnext')?.textContent === L(Lab.UI.again)){
    quizDone = true; badgeRender();
  }
}).observe(Lab.$('#quiz'), { childList:true, subtree:true });
function sortKeys(){
  for (const chip of Lab.$$('.pool .chip', sortHost)){
    chip.tabIndex = 0; chip.setAttribute('role','button');
    chip.setAttribute('aria-pressed', String(chip.classList.contains('sel')));
  }
  for (const bin of Lab.$$('.bin', sortHost)){
    bin.tabIndex = 0; bin.setAttribute('role','button');
    bin.setAttribute('aria-label', Lab.$('h4', bin).textContent);
  }
  for (const chip of Lab.$$('.bin .chip[tabindex]', sortHost)){
    chip.removeAttribute('tabindex'); chip.removeAttribute('role'); chip.removeAttribute('aria-pressed');
  }
  if (Lab.$('.pool', sortHost) && !Lab.$('.pool .chip', sortHost)){ sortDone = true; badgeRender(); }
}
new MutationObserver(sortKeys).observe(sortHost, { childList:true, subtree:true, attributes:true, attributeFilter:['class'] });
sortHost.addEventListener('keydown', e => {
  const item = e.target.closest('.pool .chip, .bin');
  if (!item || !['Enter', ' '].includes(e.key)) return;
  e.preventDefault(); item.click(); sortKeys();
});
Lab.onLang(sortKeys);

const videoHost = Lab.$('#obsVids');
const muteCredits = root => root.querySelectorAll('.lp-credit, .lp-view .cap > small:first-of-type')
  .forEach(credit => credit.setAttribute('data-noread', ''));
new MutationObserver(() => muteCredits(videoHost)).observe(videoHost, { childList:true });
const lightboxWatch = new MutationObserver((changes) => {
  for (const change of changes){
    for (const node of change.addedNodes){
      if (node.nodeType !== Node.ELEMENT_NODE || !node.matches('.lp-view')) continue;
      muteCredits(node);
      new MutationObserver(() => muteCredits(node)).observe(node, { childList:true });
    }
  }
});
lightboxWatch.observe(document.body, { childList:true });
muteCredits(videoHost);

/* Register every branch, including closed models and both spoken languages. */
const staticText = Lab.$$('header.exhibit-hero [data-zh], section.wrap [data-zh], section.wrap [data-zh-html]')
  .filter(node => !node.closest('#quiz, #sort, .lab-mode, [data-noread]'))
  .map(node => {
    if (!node.hasAttribute('data-zh-html')) return o(node.textContent, node.dataset.zh);
    const box = document.createElement('div');
    box.innerHTML = node.dataset.zhHtml;
    return o(node.textContent, box.textContent);
  });
const moodSentences = (lang, levels) => {
  const text = moodText(lang, levels);
  return text.match(lang === 'zh' ? /[^。]+。/g : /[^.]+\./g).map(part => part.trim());
};
const moodClips = lang => {
  const clips = new Set();
  for (let i = 0; i < 5; i++){
    for (let j = 0; j < 5; j++){
      for (const sentence of moodSentences(lang, [i,j,i,j,i])) clips.add(sentence);
    }
  }
  return [...clips];
};
function speakClips(clips){
  const lang = Lab.lang;
  const next = i => Lab.speak(clips[i], { lang, onend:ok => { if (ok && i + 1 < clips.length) next(i + 1); } });
  next(0);
}
Lab.$('#mdSay').onclick = () => speakClips(moodSentences(Lab.lang, MD.lv));
Lab.$('#hSay').onclick = () => speakClips(atticRead(Lab.lang));
const readVariants = [
  ...openingNames, ...staticText, ...memoryNotes, ...clueHeads, ...clueAfter, ...clueWhy,
  ...Object.values(SC).flatMap(s => [s.lab,s.tx]),
  ...ST.flatMap(s => [s.n,s.sub,s.d,s.eff]),
  ...TK.flatMap(t => [t.n,t.def,t.ex,t.eff,t.mix]),
  ...CMP.map(t=>t.note), ...LEX.flatMap(t=>[t.t,t.d]), ...USES, ...MD.names,
  ...toneNotes, ...TONEQ.map(x=>x.t), ...moodPresets.map(x=>x.name), mixedMood, presetNote,
  ...writingModels.flatMap(x=>[x.label,x.excerpt,...x.steps.flat()]), ...guidedExamples.flat(),
  racePrompt, contPrompt, ...Object.values(RACE).flatMap(x=>[x.h,x.hint,...x.pts.map(p=>p.t)]),
  ...CONT.map(x=>x.t), ...filmItems, ...movieCaptions, earnedLabel, writingReview, contReview, toolkitTry,
  ...SORT.bins, ...SORT.items, ...QUIZ.flatMap(item=>[item.q,item.explain,...item.options]),
  o('Early hint · foreshadowing','前文暗示 · 伏笔'), o('Later reveal · payoff','后文揭晓 · 照应'),
  o('Early detail · thunder','前文细节 · 雷声'), o('Effect · mood','作用 · 烘托氛围'),
  o('Try another opening. The story keeps the same events and changes when you meet them.','试试换个开头。事件不变，读到它们的时机变了。')
];
Lab.readAll(() => ['en','zh'].flatMap(lang => {
  const texts = [
    ...readVariants.map(text => text?.[lang]),
    ...atticRead(lang), ...moodClips(lang), ...MD.opt[lang].flat(),
    ...[HS.slice(0,3), HS.slice(3,7), HS.slice(7)].map(lines=>lines.map(s=>s.tx[lang]).join(lang === 'zh' ? '' : ' ')),
    ...TK.map(t => toolkitSpeech(t,lang)),
    ...CMP.map(t=>lang === 'en' ? t.en : t.zh)
  ];
  return [...new Set(texts)].filter(Boolean).flatMap(text => Lab.paragraphClips(text, lang).map(clip=>[clip,lang]));
}));
