(() => {
'use strict';
Lab.ready(() => requestAnimationFrame(() => {
  try { window.LabPinyin?.refresh(); }
  finally { document.documentElement.classList.remove('nr-booting'); }
}));
const o = (en, zh) => ({ en, zh });

const passageWork = passage => passage.t.zh.match(/《([^》]+)》/)?.[1] || passage.t.zh.replace(/（原创）$/, '');
function passageSpeech(passage){
  const text = passage.segs.map(segment => segment[0]).join('').replace(/<[^>]+>/g, '');
  const limit = Lab.readMax('zh'), length = [...text].length;
  if (length <= limit) return [text];
  const sentences = text.match(/[^。！？；]+[。！？；]+(?:[”’」』》）]+[。！？；]*)*|[^。！？；]+$/gu);
  const targetLength = Math.ceil(length / Math.ceil(length / limit));
  const units = [];
  let unit = '';
  for (const sentence of sentences){
    if (unit && ([...unit].length >= targetLength || [...(unit + sentence)].length > limit)){
      units.push(unit);
      unit = '';
    }
    unit += sentence;
  }
  if (unit) units.push(unit);
  return units;
}

let clearPassageReading;
Lab.onLang(() => clearPassageReading?.());
document.addEventListener('click', event => {
  if (event.target.closest('.lab-player [data-a=st]')) clearPassageReading?.();
}, true);
async function playPassage(passage, target){
  stopReading();
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, {
    acceptNode: node => node.parentElement.closest('.lp-jin') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  let node = walker.nextNode(), offset = 0;
  const highlights = CSS.highlights;
  let finishClip;
  const clear = () => {
    highlights?.delete('yw-passage-reading');
    clearPassageReading = null;
    finishClip?.(false);
  };
  clearPassageReading = clear;
  for (const text of passageSpeech(passage)){
    while (clearPassageReading === clear && Lab.speechPaused()){
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    if (clearPassageReading !== clear || !target.isConnected) break;
    if (highlights && node){
      const range = new Range();
      range.setStart(node, offset);
      offset += text.length;
      while (node && offset > node.length){
        offset -= node.length;
        node = walker.nextNode();
      }
      if (node){
        range.setEnd(node, offset);
        highlights.set('yw-passage-reading', new Highlight(range));
      }
    }
    const ok = await new Promise(resolve => {
      finishClip = resolve;
      if (!Lab.speak(text, {lang:'zh', rate:.8, inner:true, onend:resolve})) resolve(false);
    });
    if (!ok) break;
  }
  if (clearPassageReading === clear) clear();
}

const SIX = {
  时间:{ en:'When (时间)', zh:'时间', def:o('when the story happens, such as a particular season or day.', '事情发生在什么时候。') },
  地点:{ en:'Where (地点)', zh:'地点', def:o('where it happens.', '事情发生在什么地方。') },
  人物:{ en:'Who (人物)', zh:'人物', def:o('the people in the story.', '故事里有谁。') },
  起因:{ en:'Cause (起因)', zh:'起因', def:o('the problem or reason that starts the event.', '事情为什么会发生——引出故事的问题或原因。') },
  经过:{ en:'Development (经过)', zh:'经过', def:o('what happens as the story unfolds. This is usually the longest part.', '事情是怎样一步步发展的，一般篇幅最长。') },
  结果:{ en:'Result (结果)', zh:'结果', def:o('how it ends.', '事情最后怎么样了。') }
};
const elements = { labels:SIX,
  passages:[
    { t:o('The old umbrella', '一把旧伞'), src:o('Original passage written for this site', '本站原创短文'),
      segs:[['去年冬天的一个傍晚，', '时间'], ['我和刚转学来的同桌小林', '人物'], ['在学校门口的公交站', '地点'],
        ['被一场突如其来的大雨困住了。我没带伞，最后一班车还要二十分钟才到。', '起因', o('The story starts when the narrator has to wait for the bus without an umbrella.', '故事从“我”没带伞又得等车写起。')],
        ['小林从书包里翻出一把旧伞，伞骨还断了一根。他把伞几乎全撑在我头顶，自己的半边肩膀却淋得透湿。我想把伞推回去，他笑着说：“我家近，跑两步就到。”', '经过', o('The longest part: what Xiao Lin does, step by step.', '篇幅最长，写小林一步步怎样做。')],
        ['车来了，我上了车，回头看见他抱着书包冲进了雨里。从那以后，我们成了最好的朋友。', '结果']],
      words:[['突如其来', 'tūrú-qílái', 'sudden'], ['伞骨', 'sǎngǔ', 'umbrella rib'], ['透湿', 'tòushī', 'soaked through']],
      en:'One winter evening last year, my new deskmate Xiao Lin and I got stuck at the school bus stop in a sudden downpour. I had no umbrella. The last bus was twenty minutes away. Xiao Lin dug an old umbrella out of his bag. One rib was broken. He held almost all of it over my head while one of his shoulders got soaked. When I tried to push it back, he grinned: “I live close — I’ll just run.” My bus came. As I got on, he hugged his bag and dashed into the rain. From then on we were best friends.',
      after:o('Model summary: Xiao Lin shared his umbrella with me after school in a downpour. He got soaked, and we became best friends.', '概括示范（谁＋什么情况＋做了什么＋结果）：放学遇雨，同桌小林把唯一的旧伞让给“我”，自己淋湿了，从此我们成了最好的朋友。') },
    { t:o('Grandma’s dumplings', '奶奶的饺子'), src:o('Original passage written for this site', '本站原创短文'),
      segs:[['今年除夕，', '时间', o('除夕 chúxī = Chinese New Year’s Eve.', '除夕是农历一年的最后一天。')], ['奶奶和我', '人物'], ['待在她家的小厨房里。', '地点'],
        ['我总嫌自己包的饺子又扁又丑，赌气说再也不包了。', '起因'],
        ['奶奶没有笑我。她拿起一张饺子皮，放馅、对折、一点点捏紧花边，慢慢做给我看。我一遍遍地学，手上、脸上都沾满了面粉。', '经过'],
        ['饺子出锅时，我包的那几个一个也没破。奶奶笑着说：“你看，慢慢来，就成了。”', '结果']],
      words:[['除夕', 'chúxī', 'New Year’s Eve'], ['赌气', 'dǔqì', 'in a huff'], ['馅', 'xiàn', 'filling'], ['捏', 'niē', 'to pinch']],
      en:'This Chinese New Year’s Eve, Grandma and I were in her little kitchen. My dumplings looked flat and ugly. In a huff, I said I would never make another. Grandma didn’t laugh. She took a wrapper and showed me how to fill it, fold it and pinch the edge. I copied her again and again until my hands and face were covered in flour. When the dumplings came out of the pot, not one of mine had burst. Grandma smiled: “See? Take it slowly, and it works.”',
      after:o('Model summary: I nearly gave up making dumplings. Grandma showed me what to do, and I learned that patience helps.', '概括示范：除夕，“我”嫌自己包的饺子丑想放弃，奶奶耐心示范，“我”终于包好了饺子，懂得了“慢慢来就成了”。') }
  ] };

const DESC = {
  外貌:{ en:'Appearance (外貌)', zh:'外貌', def:o('what a person looks like, including their build and clothing.', '人物的容貌、衣着、体形。') },
  动作:{ en:'Action (动作)', zh:'动作', def:o('what a person does. Look for verbs as you read.', '人物做了什么。读的时候可以留意动词。') },
  语言:{ en:'Speech (语言)', zh:'语言', def:o('what someone says, usually in quotation marks.', '人物说的话，一般有引号。') },
  心理:{ en:'Thoughts (心理)', zh:'心理', def:o('what someone thinks, worries or feels inside.', '人物心里想什么、担心什么、感受如何。') },
  神态:{ en:'Expression (神态)', zh:'神态', def:o('the face and manner: smiling, frowning, staring.', '人物脸上的表情和神情：笑、皱眉、发愣。') },
  环境:{ en:'Setting (环境)', zh:'环境', def:o('nature or surroundings: weather, plants, sounds, a room.', '自然景物或社会环境：天气、草木、声音、房间。') }
};
const descriptions = { labels:DESC,
  plain:o('Narration moves events along. Reflection gives the narrator’s response.', '叙述交代事情的发展，抒情写出叙述者的感受。'),
  passages:[
    { t:o('《背影》 Zhu Ziqing', '《背影》朱自清'), src:o('Zhu Ziqing, 《背影》 (1925), the orange-buying scene — public domain', '朱自清《背影》（1925）买橘子片段（公版）'),
      segs:[['我说道，“爸爸，你走吧。”', '语言'], ['他望车外看了看，', '动作'], ['说，“我买几个橘子去。你就在此地，不要走动。”', '语言', o('Few words, but every one is about the son.', '话很简单，却处处为儿子着想。')],
        ['我看见他戴着黑布小帽，穿着黑布大马褂，深青布棉袍，', '外貌', o('Plain, dark clothes — the family has fallen on hard times.', '朴素的衣着暗示家境的艰难。')],
        ['蹒跚地走到铁道边，慢慢探身下去，尚不大难。', '动作', o('蹒跚 pánshān = hobbling.', '“蹒跚”写出父亲步履艰难。')], ['可是他穿过铁道，要爬上那边月台，就不容易了。', '', o('Plain narration that links the two actions.', '这是叙述，承上启下。')],
        ['他用两手攀着上面，两脚再向上缩；他肥胖的身子向左微倾，显出努力的样子。', '动作', o('攀 means climb, 缩 means pull up, and 倾 means lean. These actions show how hard Father works to buy oranges for his son.', '“攀、缩、倾”写出父亲爬月台的动作。为了给儿子买橘子，他得费很大力气。')],
        ['这时我看见他的背影，我的泪很快地流下来了。', '', o('The boy’s tears let us feel how deeply he is moved.', '儿子落泪，写出了他此刻的感动。')],
        ['我赶紧拭干了泪，怕他看见，也怕别人看见。', '心理|动作', o('怕他看见 shows his thoughts: he doesn’t want his father to worry.', '“怕他看见”是心理：不想让父亲难过，体贴父亲。')]],
      words:[['蹒跚', 'pánshān', 'hobble'], ['马褂', 'mǎguà', 'jacket worn over a gown'], ['月台', 'yuètái', 'platform'], ['攀', 'pān', 'climb'], ['缩', 'suō', 'pull up'], ['倾', 'qīng', 'lean'], ['拭', 'shì', 'wipe']],
      en:'I said, “Father, you can go.” He looked out of the train and said, “I’ll buy a few oranges. You stay here — don’t move.” I watched him in his little black cloth cap, black cloth jacket and dark-blue cotton gown, hobbling to the tracks and slowly lowering himself down — not too hard yet. But to cross the tracks and climb up the far platform was not easy. He gripped the top with both hands and drew his feet up; his heavy body leaned a little to the left, straining. Then I saw his back, and my tears flowed at once. I quickly wiped them away, afraid he would see, afraid others would see.' },
    { t:o('《从百草园到三味书屋》 Lu Xun', '《从百草园到三味书屋》鲁迅'), src:o('Lu Xun, 1926, in 《朝花夕拾》 — public domain', '鲁迅（1926），选自《朝花夕拾》（公版）'),
      segs:[['不必说碧绿的菜畦，光滑的石井栏，高大的皂荚树，紫红的桑椹；', '环境', o('Still scenery: colour (碧绿, 紫红), shape and size.', '从颜色、形状写静景。')],
        ['也不必说鸣蝉在树叶里长吟，肥胖的黄蜂伏在菜花上，轻捷的叫天子（云雀）忽然从草间直窜向云霄里去了。', '环境', o('Moving scenery with sound: cicadas, bees, a skylark.', '有声有动的动景：鸣蝉、黄蜂、云雀。')],
        ['单是周围的短短的泥墙根一带，就有无限趣味。', '', o('A transition: it leads into the fun by the mud wall.', '过渡句，引出下文泥墙根一带的乐趣。')], ['……', ''],
        ['他是一个高而瘦的老人，须发都花白了，还戴着大眼镜。', '外貌', o('The teacher at the Three-Flavour Study.', '写三味书屋的先生。')],
        ['……', ''], ['读到这里，他总是微笑起来，而且将头仰起，摇着，向后面拗过去，拗过去。', '神态|动作', o('Smiling = expression; head back, swaying = action: he is lost in his reading.', '“微笑”是神态，“仰起、摇着、拗过去”是动作，写出先生读书入迷的样子。')]],
      words:[['菜畦', 'càiqí', 'vegetable bed'], ['皂荚', 'zàojiá', 'honey-locust'], ['桑椹', 'sāngshèn', 'mulberry'], ['叫天子', 'jiàotiānzi', 'skylark'], ['云霄', 'yúnxiāo', 'the high sky'], ['拗', 'ǎo', 'bend (back)']],
      en:'Not to mention the green vegetable beds, the smooth stone rim of the well, the tall honey-locust tree and the purple mulberries; nor the cicadas singing long in the leaves, the fat wasps resting on the cabbage flowers, or the nimble skylark suddenly shooting up from the grass into the clouds — just the short mud wall around it held endless fun. … He was a tall, thin old man, his hair and beard grey, wearing big glasses. … Reading here, he would always smile, tilt his head back and sway, bending it backwards, backwards.' },
    { t:o('The exam (original)', '考场（原创）'), src:o('Original passage written for this site', '本站原创短文'),
      segs:[['考试铃声一响，我的心就像揣了只小兔子，怦怦直跳：万一最后一道题又不会做怎么办？', '心理'], ['监考老师走过我身边，眉头微微一皱，又很快舒展开来。', '神态'],
        ['我深吸一口气，握紧笔，一笔一画地写了下去。', '动作'], ['窗外，梧桐叶沙沙作响，阳光斜斜地洒在课桌上。', '环境', o('The breeze and light help the scene feel calmer.', '安静的环境烘托“我”渐渐平静的心情。')],
        ['交卷后，同桌凑过来小声问：“最后一题你做出来了吗？”', '语言|动作'], ['我咧开嘴笑了，用力点了点头。', '神态|动作']],
      words:[['揣', 'chuāi', 'tuck (in one’s clothes)'], ['怦怦', 'pēngpēng', 'thump-thump'], ['梧桐', 'wútóng', 'parasol tree'], ['咧嘴', 'liězuǐ', 'grin']],
      en:'The moment the exam bell rang, my heart thumped like a rabbit tucked in my shirt: what if I couldn’t do the last question again? The invigilator walked past me, frowned slightly, then relaxed. I took a deep breath, gripped my pen and wrote it out stroke by stroke. Outside, the parasol-tree leaves rustled and sunlight slanted across the desks. After we handed in, my deskmate leaned over and whispered, “Did you get the last one?” I grinned and nodded hard.' }
  ] };

const backWork = '背影';
const CLUE = [
  { i:'💭', n:o('Remember', '思背影'), q:'我与父亲不相见已二年余了，我最不能忘记的是他的背影。', where:o('Opening line', '开头'),
    role:o('The son begins by saying he can’t forget Father’s back. The rest of the essay explains why.', '开头点明“我”忘不了父亲的背影，接下来写为什么忘不了。'), en:'I have not seen Father for over two years. The one thing I can’t forget is his back.' },
  { i:'🍊', n:o('Watch', '望背影'), q:'这时我看见他的背影，我的泪很快地流下来了。', where:o('The climb for oranges', '车站买橘子'),
    role:o('Father strains to climb the platform. The son sees the effort it takes to buy a few oranges.', '详写父亲穿过铁道、爬上月台买橘子的背影，是全文的重点和情感高潮。'), en:'Then I saw his back, and my tears flowed at once.' },
  { i:'👋', n:o('Part', '别背影'), q:'等他的背影混入来来往往的人里，再找不着了，我便进来坐下，我的眼泪又来了。', where:o('Saying goodbye', '分别'),
    role:o('Father vanishes into the crowd. The same sight now carries the sadness of parting.', '父亲的背影消失在人群中，表达依依惜别之情。'), en:'His back disappeared among the people coming and going. I sat down, and the tears came again.' },
  { i:'✉️', n:o('Miss', '念背影'), q:'在晶莹的泪光中，又看见那肥胖的、青布棉袍黑布马褂的背影。唉！我不知何时再能与他相见！', where:o('Closing lines, years later', '结尾'),
    role:o('Father’s letter brings back the image. The ending echoes the opening and carries the son’s longing.', '读父亲来信时，泪光中再现背影，与开头呼应（首尾呼应），表达对父亲深切的思念。'), en:'Through my tears I saw that broad back again, in its dark-blue gown and black jacket. When will I see him again?' }
];

const EV = {
  a:['那天放学，我和小林在公交站被大雨困住了。', 'That day after school, Xiao Lin and I were stuck at the bus stop in the rain.', o('past', '过去')],
  b:['小林把旧伞撑在我头顶，自己淋湿了半边肩膀。', 'Xiao Lin held his old umbrella over me and got half soaked.', o('past', '过去')],
  x:['（我想起他刚转学时，班上没人愿意和他说话，只有我借给过他一支笔。）', '(I remembered: when he first arrived, nobody would talk to him — only I had lent him a pen.)', o('even earlier', '更早')],
  c:['车来了，我回头看见他冲进了雨里。', 'The bus came; I looked back and saw him dash into the rain.', o('past', '过去')],
  d:['从那以后，我们成了最好的朋友。', 'From then on we were best friends.', o('past', '过去')],
  n:['十年后搬家，我在箱底又翻出了那把断了一根伞骨的旧伞。', 'Ten years later, moving house, I found that old umbrella with the broken rib at the bottom of a box.', o('now', '现在')]
};

const SL3 = [o('Method', '方法'), o('Content', '内容'), o('Effect / feeling', '作用、情感')];
const ROUNDS = [
  { q:o('What description do 攀, 缩 and 倾 in 《背影》 use, and what is the effect?', '《背影》中“攀”“缩”“倾”等词运用了什么描写？有什么作用？'),
    ans:[['运用了动作描写', 'uses action description'], ['细致地写出了父亲爬上月台的艰难', 'shows in detail how hard the climb is'], ['表现了父亲对儿子深沉的爱', 'shows the father’s deep love']],
    bad:[['运用了外貌描写', 'uses appearance description'], ['写出了父亲身手敏捷', 'shows the father is nimble'], ['表现了父亲很爱吃橘子', 'shows the father loves oranges']], tip:o('Action: method + what it shows + what it reveals about the person.', '动作描写题：方法＋写出了什么＋表现了人物怎样的性格、情感。') },
  { q:o('Why is 《背影》 a good title?', '文章以“背影”为题有什么好处？'), slots:[o('Structure', '结构'), o('Content', '内容'), o('Feeling', '情感')],
    ans:[['“背影”是贯穿全文的线索', '背影 is the thread through the whole essay'], ['集中体现了父亲对儿子深沉的爱', 'it sums up the father’s love'], ['寄托了作者对父亲的思念与愧疚', 'it carries the writer’s longing and regret']],
    bad:[['交代了故事发生的时间', 'it tells us when it happened'], ['父亲的背影比正面更好看', 'his back looks better than his face'], ['说明父亲不愿面对儿子', 'the father avoids his son']], tip:o('Title: structure (thread) + content (character, theme) + feeling (+ hooks the reader).', '标题作用：结构（线索）＋内容（形象、主旨）＋情感（＋吸引读者）。') },
  { q:o('“The old umbrella” opens with finding the umbrella ten years later. Which order is this, and why?', '《一把旧伞》开头先写十年后翻出旧伞，用了什么顺序？有什么作用？'),
    ans:[['运用了倒叙', 'flashback'], ['先写十年后翻出旧伞，再回忆雨中的往事', 'first the umbrella ten years on, then the memory'], ['让读者想知道这把旧伞为什么留了十年', 'makes readers wonder why the umbrella was kept for ten years']],
    bad:[['运用了插叙', 'insertion'], ['按事情发展的先后顺序来写', 'tells events in time order'], ['补充交代了小林转学的原因', 'explains why Xiao Lin changed school']], tip:o('What question might readers ask at the start? See how the later events answer it.', '先读开头找一找读者会问什么，再看看后面怎样回答。') },
  { q:o('What does the “不必说……也不必说……” setting passage in Lu Xun’s essay do?', '《从百草园到三味书屋》“不必说……也不必说……”一段环境描写有什么作用？'),
    ans:[['运用了环境（景物）描写', 'setting description'], ['从颜色、声音、动静等方面描绘了百草园生机勃勃的景象', 'paints the lively garden in colour, sound and motion'], ['表现了“我”童年的乐趣，与下文三味书屋的生活形成对比', 'shows childhood joy, contrasting with the Study later']],
    bad:[['运用了外貌描写', 'appearance description'], ['写出了百草园荒凉冷清', 'shows the garden is bleak'], ['表现了“我”讨厌三味书屋的先生', 'shows I hate the teacher']], tip:o('Setting: paints a scene, sets a mood, reflects feelings, prepares what follows.', '环境描写作用：描绘……的景象，渲染……的气氛，烘托人物心情，为下文作铺垫。') },
  { q:o('Why tell “The exam” in the 1st person?', '《考场》用第一人称“我”来叙述有什么好处？'), slots:[o('Narrator', '人称'), o('Effect', '效果'), o('Feeling', '抒情')],
    ans:[['以第一人称“我”的亲身经历来叙述', 'told as “my” own experience'], ['使文章真实可信、亲切自然', 'feels real and close'], ['便于直接写出“我”紧张的心理活动', 'lets us show my nerves directly']],
    bad:[['以第三人称来叙述', 'told in the 3rd person'], ['使叙述不受时间和空间的限制', 'free of time and place (that’s 3rd person!)'], ['说明作者一定参加过这场考试', 'proves the author sat this exam']], tip:o('1st person: real and close; easy to show thoughts and feelings directly.', '第一人称：真实可信、亲切自然；便于直接抒情、展示心理。') },
  { q:o('Why does “The Old Umbrella” include a memory of Xiao Lin’s first days at school?', '《一把旧伞》插叙小林刚转学时没人理他的经历，有什么作用？'),
    ans:[['运用了插叙', 'insertion'], ['补充交代了“我”和小林友谊的由来', 'explains where our friendship began'], ['丰富了人物形象，使情节更完整', 'enriches the character and completes the plot']],
    bad:[['运用了倒叙', 'flashback'], ['把结局提到开头，设置悬念', 'moves the ending to the start for suspense'], ['说明小林的学习成绩很差', 'shows Xiao Lin has bad grades']], tip:o('Insertion: fills in background, enriches characters, prepares what follows.', '插叙作用：补充交代……；丰富人物形象；为下文作铺垫；使情节更完整。') },
  { q:o('What does 我赶紧拭干了泪，怕他看见，也怕别人看见 show?', '“我赶紧拭干了泪，怕他看见，也怕别人看见。”表现了什么？'),
    ans:[['运用了动作和心理描写', 'action + thought description'], ['写出“我”怕父亲看见自己流泪而难过', 'I don’t want Father to see me cry and be upset'], ['表现了“我”对父亲的体贴和深深的感动', 'shows my care for him and how moved I am']],
    bad:[['运用了语言描写', 'speech description'], ['写出“我”觉得流泪很丢脸', 'I think crying is shameful'], ['表现了“我”对父亲的不满', 'shows I’m annoyed with Father']], tip:o('Thought description: method + what the person thinks + character / feeling.', '心理描写：方法＋人物想什么＋表现人物性格、情感。') },
  { q:o('What does Grandma’s last line, “你看，慢慢来，就成了”, add to the story?', '《奶奶的饺子》结尾奶奶说“你看，慢慢来，就成了。”有什么作用？'),
    ans:[['运用了语言描写', 'speech description'], ['写出了奶奶对“我”的鼓励', 'shows Grandma encouraging me'], ['点明了做事要有耐心的道理，深化主题', 'states the lesson (be patient), deepens the theme']],
    bad:[['运用了神态描写', 'expression description'], ['写出了奶奶在批评“我”', 'shows Grandma scolding me'], ['交代了故事发生的地点', 'tells us the place']], tip:o('A closing line of speech: method + content + states / deepens the theme.', '结尾语言描写：方法＋内容＋点明中心、深化主题。') }
];

const CT = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/', CU = 'https://upload.wikimedia.org/wikipedia/commons/', CP = 'https://commons.wikimedia.org/wiki/File:';
const YT = (yt, en, zh, ch) => ({ type:'youtube', yt, en, zh, kind:o('Video', '视频'), credit:ch + ' (YouTube)', license:'YouTube' });
const PHOTOS = [
  { src:CU + 'd/d9/ZhuZiqing.jpg', en:'Zhu Ziqing (朱自清, 1898–1948) in 1929 — four years after he wrote 《背影》.', zh:'1929年的朱自清（1898—1948），此时距他写《背影》已有四年。', kind:o('Writer', '作家'), credit:'Unknown', license:'Public domain', page:CP + 'ZhuZiqing.jpg' },
  { src:CT + '4/4d/Pukou_Railway_Station.jpg/960px-Pukou_Railway_Station.jpg', en:'Pukou Railway Station, Nanjing — the station where the father in 《背影》 sees his son off and climbs the platform for oranges.', zh:'南京浦口火车站——《背影》中父亲送别儿子、爬月台买橘子的车站。', kind:o('The setting', '故事发生地'), credit:'Zhou Guanhuai', license:'CC BY-SA 4.0', page:CP + 'Pukou_Railway_Station.jpg' },
  { src:CU + 'd/d3/%E9%93%81%E8%BD%A8%28Railway%2C_NanJing_Pukou_Station%29_-_panoramio.jpg', en:'Tracks at Pukou Station. In 《背影》 Father, a heavy man in a long cotton gown, climbs down, crosses the tracks, and climbs up the far platform.', zh:'浦口站的铁轨。《背影》里，身材胖胖的父亲穿着棉袍下月台、过铁轨，再爬上对面的月台。', kind:o('Railway', '铁轨'), credit:'GongKai_tommy', license:'CC BY 3.0', page:CP + '%E9%93%81%E8%BD%A8(Railway,_NanJing_Pukou_Station)_-_panoramio.jpg' },
  { src:CT + '3/36/Sanwei_Study_Room.jpg/960px-Sanwei_Study_Room.jpg', en:'The Three-Flavour Study (三味书屋), the old-style private school where young Lu Xun studied.', zh:'三味书屋，少年鲁迅读书的私塾。', kind:o('School', '私塾'), credit:'Yiwen122', license:'CC BY-SA 4.0', page:CP + 'Sanwei_Study_Room.jpg' },
  { src:CT + 'f/f2/Citrus_reticulata.jpg/960px-Citrus_reticulata.jpg', en:'Mandarin oranges (橘子). In 《背影》 the father climbs over the station platform to buy “朱红的橘子” for his son.', zh:'橘子。《背影》里，父亲爬过月台去给儿子买“朱红的橘子”。', kind:o('《背影》', '《背影》'), credit:'ZooFari', license:'Public domain', page:CP + 'Citrus_reticulata.jpg' },
  { src:CT + 'f/f0/Morus_alba_%28white_mulberry%29%2C_fruit_%28SaatPilot%29.jpg/960px-Morus_alba_%28white_mulberry%29%2C_fruit_%28SaatPilot%29.jpg', en:'Mulberries ripening on the branch. Lu Xun remembers “紫红的桑椹” (purple-red mulberries) in the Hundred-Plant Garden.', zh:'枝头渐渐成熟的桑椹。鲁迅回忆百草园时写到了“紫红的桑椹”。', kind:o('百草园', '百草园'), credit:'Steffen Bauer (saatpilot.de)', license:'CC BY 4.0', page:CP + 'Morus_alba_(white_mulberry),_fruit_(SaatPilot).jpg' },
  YT('RGKPwP9uAq0', 'Listen for the recurring image of the father’s back and how it connects moments across the essay (Mandarin).', '听朗读时留意反复出现的“背影”，看看它怎样把文章中的几件事串联起来。', 'CCTV中国中央电视台'),
  YT('RSoRzTtwgP4', 'Pick a sensory detail from the clip and compare its effect with a detail from Lu Xun’s garden scene.', '选一个感官细节，和鲁迅描写百草园的一处细节比较，看看各有什么效果（英文）。', 'TED-Ed')
];
const LINKS = [
  ['https://zh.wikisource.org/wiki/%E8%83%8C%E5%BD%B1', o('Wikisource: 《背影》 full text', '维基文库：《背影》全文'), o('Read the whole essay and count the four 背影 and the four tears yourself.', '读完全文，自己数一数四次“背影”和四次流泪。'), 'zh.wikisource.org'],
  ['https://zh.wikisource.org/wiki/%E5%BE%9E%E7%99%BE%E8%8D%89%E5%9C%92%E5%88%B0%E4%B8%89%E5%91%B3%E6%9B%B8%E5%B1%8B', o('Wikisource: 《从百草园到三味书屋》', '维基文库：《从百草园到三味书屋》'), o('The full text (traditional characters) — find more setting descriptions.', '全文（繁体），找找更多的环境描写。'), 'zh.wikisource.org'],
  ['http://www.luxunmuseum.com.cn/', o('Lu Xun Museum, Beijing', '北京鲁迅博物馆'), o('Manuscripts, photos and exhibitions about Lu Xun’s life.', '鲁迅的手稿、照片和生平展览。'), 'luxunmuseum.com.cn'],
  ['https://basic.smartedu.cn/', o('National Smart Education Platform', '国家中小学智慧教育平台'), o('Official video lessons on 《背影》 (Grade 8) and 《从百草园到三味书屋》 (Grade 7).', '教育部平台，有《背影》《从百草园到三味书屋》的名师课。'), 'basic.smartedu.cn'],
  ['https://owl.purdue.edu/owl/general_writing/academic_writing/essay_writing/narrative_essays.html', o('Purdue OWL: narrative essays', '普渡写作实验室：叙事文写作'), o('The same ideas in English: point of view, clear sequence, vivid detail.', '用英文学叙事：视角、清楚的顺序、生动的细节。'), 'owl.purdue.edu'],
  ['https://www.commonlit.org/', o('CommonLit', 'CommonLit（英文阅读）'), o('Free short stories with questions — practise plot, point of view and description in English.', '免费英文短篇和阅读题，用英文练习情节、视角和描写。'), 'commonlit.org']
];

const QUIZ = [
 { q:o('Which is NOT one of the six elements of a narrative?', '下列不属于记叙文六要素的一项是____。'), options:[o('thesis (论点)', '论点'), o('time', '时间'), o('cause', '起因'), o('characters', '人物')], answer:0, explain:o('论点 belongs to argumentative essays.', '论点是议论文的要素。') },
 { q:o('The clue thread (线索) of 《背影》 is…', '《背影》一文的线索是____。'), options:[o('the father’s back', '背影'), o('the oranges', '橘子'), o('the train', '火车'), o('the letter', '来信')], answer:0, explain:o('背影 appears four times and ties the essay together.', '“背影”出现四次，贯穿全文。') },
 { q:o('Putting the ending or most striking moment first is called…', '把事情的结局或最突出的片段提到前面来写，这种叙述顺序是____。'), options:[o('倒叙 flashback', '倒叙'), o('顺叙 chronological', '顺叙'), o('插叙 insertion', '插叙'), o('补叙 afterthought', '补叙')], answer:0, explain:o('Flashback creates suspense.', '倒叙，能设置悬念。') },
 { q:o('“He gripped the edge with both hands and drew his feet up.” Which method is this?', '“他用两手攀着上面，两脚再向上缩”主要运用了____描写。'), options:[o('action', '动作'), o('appearance', '外貌'), o('speech', '语言'), o('setting', '环境')], answer:0, explain:o('“Gripped” and “drew up” are verbs of movement.', '“攀”“缩”是动作。') },
 { q:o('《从百草园到三味书屋》 is by…', '《从百草园到三味书屋》的作者和出处是____。'), options:[o('Lu Xun, from 《朝花夕拾》', '鲁迅，选自《朝花夕拾》'), o('Zhu Ziqing, from 《背影》', '朱自清，选自《背影》'), o('Lu Xun, from 《呐喊》', '鲁迅，选自《呐喊》'), o('Bing Xin, from 《繁星》', '冰心，选自《繁星》')], answer:0, explain:o('《朝花夕拾》 is Lu Xun’s memoir collection.', '《朝花夕拾》是鲁迅的回忆性散文集。') },
 { q:o('The main advantage of 1st-person narration is…', '第一人称叙述的主要好处是____。'), options:[o('it feels real and close', '真实可信，亲切自然'), o('it is free of time and place', '不受时间、空间限制'), o('it is cold and distant', '冷静客观'), o('it makes the text shorter', '使文章更简短')], answer:0, explain:o('Third person can move among times, places and characters when the chosen viewpoint allows it.', '第三人称较灵活，可以随视角安排切换时间、地点和人物。') },
 { q:o('How many times does the writer cry in 《背影》?', '《背影》中作者一共写了自己几次流泪？'), options:[o('four', '四次'), o('two', '两次'), o('one', '一次'), o('six', '六次')], answer:0, explain:o('Family news, oranges, parting, the letter.', '想起家中光景、看父亲买橘子、父亲背影消失、读父亲来信。') },
 { q:o('Which sentence uses thought (心理) description?', '下列句子中运用心理描写的一项是____。'), options:[o('What if I get stuck on the last question again?', '万一最后一道题又不会做怎么办？'), o('Sunlight slanted across the desk.', '阳光斜斜地洒在课桌上。'), o('He wore a small black cloth cap.', '他戴着黑布小帽。'), o('My deskmate whispered, “Did you get it?”', '同桌小声问：“你做出来了吗？”')], answer:0, explain:o('A worried question in the narrator’s head.', '写出“我”心里的担心。') },
 { q:o('Best summary of “The Old Umbrella”?', '概括《一把旧伞》的主要内容，最恰当的一项是____。'), options:[o('Xiao Lin shared his umbrella with me in a downpour. He got wet, and we became best friends.', '放学遇雨，小林把旧伞撑在“我”头顶，自己淋湿了，两人成了好朋友。'), o('Xiao Lin had an old umbrella with a broken rib.', '小林有一把旧伞，伞骨断了一根。'), o('The rain was heavy and the bus took 20 minutes.', '那天雨很大，车二十分钟才来。'), o('I took the bus home one winter evening.', '冬天的一个傍晚“我”坐车回家。')], answer:0, explain:o('Who + situation + did what + result.', '谁＋什么情况＋做了什么＋结果。') },
 { q:o('Which is NOT an effect of insertion (插叙)?', '下列不属于插叙作用的一项是____。'), options:[o('telling everything strictly in time order', '按事情发展的先后顺序叙述，条理清楚'), o('filling in background', '补充交代相关情况'), o('enriching the character', '丰富人物形象'), o('preparing for what follows', '为下文作铺垫')], answer:0, explain:o('That describes 顺叙.', '这是顺叙的作用。') },
 { q:o('Bar chart “Description methods in the three texts”: which is most common?', '读“上面三段文字中各种描写出现的次数”图：次数最多的是____描写。'), options:[o('action', '动作'), o('appearance', '外貌'), o('setting', '环境'), o('thoughts', '心理')], answer:0, explain:o('Action appears 4 times.', '动作描写出现4次。') },
 { q:o('The ending of 《背影》 sees the back again “in glistening tears”, echoing line 1. This structure is…', '《背影》结尾“在晶莹的泪光中，又看见那……背影”，与开头“我最不能忘记的是他的背影”构成____。'), options:[o('首尾呼应 opening and ending echo', '首尾呼应'), o('设置悬念 suspense', '设置悬念'), o('欲扬先抑 criticise before praising', '欲扬先抑'), o('托物言志 object stands for an ideal', '托物言志')], answer:0, explain:o('At the start the son says he can’t forget Father’s back. At the end he pictures it again after reading Father’s letter.', '开头说这个背影忘不了，结尾又写读信时想起它。这就是首尾呼应。') }
];

const SORT = { bins:[{ id:'a', en:'Appearance 外貌', zh:'外貌描写' }, { id:'d', en:'Action 动作', zh:'动作描写' }, { id:'s', en:'Speech 语言', zh:'语言描写' }, { id:'t', en:'Thoughts 心理', zh:'心理描写' }],
  items:[ { en:'She wore two pigtails and had rosy cheeks.', zh:'她扎着两根羊角辫，脸蛋红扑扑的。', bin:'a' }, { en:'Grandpa’s hands were rough, hard and full of cracks.', zh:'爷爷的手又粗又硬，布满了裂口。', bin:'a' },
    { en:'He grabbed his bag and rushed out the door in two strides.', zh:'他一把抓起书包，三步并作两步冲出了门。', bin:'d' }, { en:'Mum stood on tiptoe and gently took down the drying pole.', zh:'妈妈踮起脚，把晾衣竿轻轻挑了下来。', bin:'d' },
    { en:'“Don’t be afraid. I’m here!” my brother called.', zh:'“别怕，有我呢！”哥哥大声说。', bin:'s' }, { en:'The teacher said, “You can hand in today’s homework tomorrow.”', zh:'老师说：“今天的作业，明天交也行。”', bin:'s' },
    { en:'I felt on edge. Would Mum find out the vase had broken?', zh:'我心里七上八下的：妈妈会不会发现花瓶碎了？', bin:'t' }, { en:'He thought to himself, I’ll finish in the top three this time.', zh:'他暗暗想：这次一定要跑进前三名。', bin:'t' },
    { en:'I felt terrible. I wished I’d never said that to her.', zh:'我后悔极了，真不该对她说那样的话。', bin:'t' }, { en:'He bent down, picked up the crumpled paper and threw it in the bin.', zh:'他弯下腰，捡起地上的纸团，扔进了垃圾桶。', bin:'d' } ] };

const { $: one, $$: all, L } = Lab;
const esc = text => String(text).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const recordings = new Map();
function register(pair){
  for (const lang of ['en', 'zh']) {
    if (pair?.[lang]) recordings.set(`${lang}:${pair[lang]}`, [pair[lang], lang]);
  }
}
function T(pair){
  register(pair);
  return esc(L(pair));
}
const plainText = html => {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  return tpl.content.textContent.trim();
};
all('.narrative [data-zh],.narrative [data-zh-html]').forEach(node => {
  if (!node.closest('[data-noread]')) register(o(node.textContent.trim(), node.dataset.zh || plainText(node.dataset.zhHtml)));
});
Lab.readAll(() => [...recordings.values()].flatMap(([text, lang]) => Lab.paragraphClips(text, lang).map(part => [part, lang])));

function stopReading(){
  clearPassageReading?.();
  Lab.stopSpeech();
}
const textBlock = pair => `<p>${T(pair)}</p>`;
const buttons = (items, label, extra = '') => `<div class="nr-chips ${extra}" role="group" aria-label="${T(label)}">${items.map(({ name, icon }, i) => `<button class="tbtn" type="button" data-choice="${i}" aria-pressed="false">${icon ? `<span aria-hidden="true">${icon}</span>` : ''}${T(name)}</button>`).join('')}</div>`;
function bindChoices(host, select){
  all('button[data-choice]', host).forEach(button => button.onclick = () => select(Number(button.dataset.choice)));
}
function selectChoice(host, index){
  all('button[data-choice]', host).forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.choice) === index)));
}
function showVariant(host, index){
  [...host.children].forEach((node, i) => {
    node.classList.toggle('current', i === index);
    node.inert = i !== index;
  });
}
function slider(id, label, count){
  return `<div class="nr-range"><label for="${id}">${T(label)}</label><output for="${id}" aria-hidden="true"></output><input id="${id}" type="range" min="1" max="${count}" step="1"></div>`;
}
function setSlider(input, index, count, name){
  input.value = index + 1;
  input.previousElementSibling.textContent = `${index + 1} / ${count}`;
  input.setAttribute('aria-valuetext', `${index + 1} / ${count} · ${L(name)}`);
}
const hear = o('Hear the original', '听原文');
const stop = o('Stop reading', '停止朗读');
const mnemonic = o('Time, place, characters, cause, development, result. To sum up: who, in what situation, did what, with what result.', '记叙文六要素：时间、地点、人物、起因、经过、结果。概括主要内容：谁，在什么情况下，做了什么，结果怎样。');
register(mnemonic);
one('#sixSay').onclick = () => Lab.speak(L(mnemonic));

const clueNames = CLUE.map(c => ({ name: c.n, icon: c.i }));
const clueLabel = o('Scenes in essay order', '背影出现的顺序');
const clueOriginal = c => `<blockquote lang="zh-Hans" class="kai pline" data-read-style="prose" data-work="${backWork}">${esc(c.q).replace('背影', '<mark>背影</mark>')}</blockquote>`;
const translation = pair => Lab.lang === 'en' ? `<p class="nr-translation" lang="en">${T(pair)}</p>` : '';
Lab.readAll(() => CLUE.map(c => [c.q, 'zh', { style: 'prose', work: backWork }]));

function backPlayer(){
  const film = one('#backFilm'), host = one('#backPlayer');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = o('Pause', '暂停'), play = o('Play', '播放');
  const help = o('Slide through four appearances of the same image.', '拖动滑块，看看同一个背影怎样四次出现。');
  let frame = 1, visible = false, running = !motion.matches, timer;

  function sync(){
    clearInterval(timer);
    film.toggleAttribute('data-moving', running && visible);
    if (running && visible) timer = setInterval(() => setFrame((frame + 1) % CLUE.length), 7200);
    one('#frameToggle', host).setAttribute('aria-label', L(running ? pause : play));
    one('#frameToggle', host).textContent = T(running ? pause : play);
  }
  function setFrame(index){
    frame = index;
    film.dataset.frame = index;
    showVariant(one('.nr-stack', host), index);
    setSlider(one('#backScrubber'), index, CLUE.length, CLUE[index].where);
  }
  function render(){
    host.innerHTML = `<div class="nr-stack">${CLUE.map(c => `<article><p class="nr-locator">${T(c.where)}</p>${clueOriginal(c)}${translation(o(c.en, ''))}</article>`).join('')}</div>
      ${slider('backScrubber', clueLabel, CLUE.length)}
      <p class="nr-gloss">${T(help)}</p>
      <div class="nr-chips"><button id="frameToggle" class="tbtn" type="button"></button><button id="frameHear" class="tbtn" type="button">${T(hear)}</button></div>`;
    one('#backScrubber').oninput = event => { running = false; setFrame(Number(event.target.value) - 1); sync(); };
    one('#frameToggle').onclick = () => { running = !running; sync(); };
    one('#frameHear').onclick = () => { running = false; sync(); Lab.speak(CLUE[frame].q, { lang: 'zh' }); };
    setFrame(frame);
    sync();
  }
  register(pause);
  register(play);
  render();
  Lab.onLang(render);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(film);
  motion.addEventListener('change', () => { running = !motion.matches; sync(); });
}
backPlayer();

function clueExplorer(){
  const bar = one('#clueBar'), cards = one('#clueCard');
  let index = 1;
  function select(i){
    index = i;
    selectChoice(bar, i);
    showVariant(cards, i);
  }
  function render(){
    bar.innerHTML = buttons(clueNames, clueLabel, 'nr-clue-track');
    cards.innerHTML = CLUE.map(c => `<article>
      ${clueOriginal(c)}${translation(o(c.en, ''))}${textBlock(c.role)}
      <div><button class="tbtn" type="button" data-clue-hear>${T(hear)}</button></div></article>`).join('');
    bindChoices(bar, select);
    all('[data-clue-hear]', cards).forEach((button, i) => button.onclick = () => Lab.speak(CLUE[i].q, { lang: 'zh' }));
    select(index);
  }
  render();
  Lab.onLang(render);
}
clueExplorer();

// The passages stay mounted while the slider follows the reader’s attention.
function passageExplorer(id, data, start, hints){
  const host = one(id), key = id.slice(1), passages = data.passages;
  const passageLabel = o('Read another passage', '切换选段');
  const evidenceLabel = o('Highlighted text', '标亮文句');
  const narration = o('Narration or reflection', '叙述或抒情');
  const showAll = o('Show each annotation in turn', '逐处查看批注');
  const choices = passages.map(p => p.t);
  let passageIndex = 0;
  const current = passages.map((p, i) => i === 0 ? start : 0);
  const explain = (p, i) => {
    const [, tags, reason] = p.segs[i];
    const labels = tags ? tags.split('|').map(k => data.labels[k]) : [narration];
    return { label: o(labels.map(t => t.en).join(' + '), labels.map(t => t.zh).join('＋')), reason: reason || (tags ? labels[0].def : data.plain) };
  };
  function selectPassage(i){
    passageIndex = i;
    selectChoice(one('.nr-passage-tab', host), i);
    showVariant(one('.nr-passage-stack', host), i);
  }
  function selectExcerpt(i, part){
    current[i] = part;
    const active = one(`.nr-passage-stack > article:nth-child(${i + 1})`, host);
    all('.nr-excerpt', active).forEach((span, j) => span.classList.toggle('selected', part === j));
    showVariant(one('.nr-annotations', active), part);
    setSlider(one('input', active), part, passages[i].segs.length, explain(passages[i], part).label);
  }
  function render(){
    host.innerHTML = `<div class="nr-passage-stack nr-stack">${passages.map((p, i) => `<article>
      <h3>${T(p.t)}</h3>
      <p class="nr-gloss">${T(p.src)}</p>
      <div class="hl-text kai pline" lang="zh-Hans" data-nopy data-read-style="prose" data-work="${esc(passageWork(p))}">${p.segs.map(([text]) => `<span class="nr-excerpt">${esc(text)}</span>`).join('')}</div>
      ${translation(o(p.en, ''))}
      <div class="nr-stack nr-annotations" aria-live="polite">${p.segs.map((_, j) => {
        const { label, reason } = explain(p, j);
        return `<div class="nr-model"><p><b class="nr-evidence">${T(label)}</b></p>${textBlock(reason)}</div>`;
      }).join('')}</div>
      ${slider(`${key}Part${i}`, evidenceLabel, p.segs.length)}
      ${textBlock(hints[i] || showAll)}
      ${p.after ? `<p class="nr-model">${T(p.after)}</p>` : ''}
      <div class="nr-chips"><button class="tbtn" type="button" data-hear>${T(hear)}</button><button class="tbtn" type="button" data-stop>${T(stop)}</button></div>
      <details class="peek"><summary>${T(o('Words from the passage', '选段词语'))}</summary><p class="nr-gloss" data-nopy>${p.words.map(([zh, py, en]) => `${T(o(`${zh} · ${en}`, zh))} <span data-noread>(${esc(py)})</span>`).join(' · ')}</p></details>
      </article>`).join('')}</div>
      <div class="nr-passage-tab">${buttons(choices.map(name => ({ name })), passageLabel)}</div>`;
    all('.nr-passage-stack > article', host).forEach((article, i) => {
      one('input', article).oninput = event => selectExcerpt(i, Number(event.target.value) - 1);
      one('[data-hear]', article).onclick = () => playPassage(passages[i], one('.hl-text', article));
      one('[data-stop]', article).onclick = stopReading;
      selectExcerpt(i, current[i]);
    });
    bindChoices(one('.nr-passage-tab', host), i => { stopReading(); selectPassage(i); });
    selectPassage(passageIndex);
  }
  render();
  Lab.onLang(render);
  Lab.readAll(() => passages.flatMap(p => passageSpeech(p).map(text => [text, 'zh', { style: 'prose', work: passageWork(p) }])));
}
passageExplorer('#hlSix', elements, 3, [
  o('Move the slider from the downpour to Xiao Lin’s choice.', '拖动滑块，从突然下雨看到小林怎样做。'),
  o('Follow the dumplings from the first fold to the finished batch.', '拖动滑块，从第一次包饺子看到最后出锅。')
]);
passageExplorer('#hlDesc', descriptions, 6, [
  o('Slide from Father’s words to the way he moves.', '拖动滑块，看看父亲说了什么，又怎样行动。'),
  o('Slide from the still garden to its sounds and movement.', '拖动滑块，从百草园的静景看到动景，听到声音。'),
  o('Follow the student’s thoughts and the clues in the room.', '拖动滑块，留意考生的想法和考场里的细节。')
]);

const orders = [
  { name: o('Chronological', '顺叙'), list: 'abcdn', note: o('Chronological order follows events as they happened. The storm comes first. Finding the umbrella comes ten years later.', '顺叙按事情发生的先后讲。先写遇雨，再写十年后找到旧伞。这样讲，故事脉络清楚。') },
  { name: o('Later event first', '倒叙'), list: 'nabcd', note: o('Here, flashback puts the discovery first, then returns to the storm. The umbrella’s importance gives readers a reason to keep going.', '倒叙把结局或突出的片段提到开头。这里先写十年后发现旧伞，再回头讲遇雨的事。旧伞的来历给读者留下悬念。') },
  { name: o('Insert a memory', '插叙'), list: 'abxcdn', note: o('An inserted scene pauses the main story. The borrowed pen explains how the friendship began. Then we return to the bus stop.', '插叙暂时停下主线，补进一段相关的往事。借笔一幕交代友谊的由来，然后故事回到公交站。') }
];
const viewpoints = [
  { name: o('First person · I', '第一人称 · 我'), words: ['我', '我的', '我'], en: 'I stood onstage, my palms wet. My legs shook. I took a breath and sang the first line.', note: o('First person uses “I.” We hear the singer’s experience directly. It feels close, within what the narrator has seen, felt or learned.', '第一人称用“我”讲。读者直接体会歌唱者的紧张，感觉亲切。故事限于“我”的所见、所感、所知。') },
  { name: o('Second person · You', '第二人称 · 你'), words: ['你', '你的', '你'], en: 'You stood onstage, your palms wet. Your legs shook. You took a breath and sang the first line.', note: o('Second person uses “you.” It puts the reader on the stage. This viewpoint is less common in stories.', '第二人称用“你”讲，像把读者带上舞台，也可以像面对面说话。故事里用得较少。') },
  { name: o('Third person · She', '第三人称 · 她'), words: ['小雨', '她的', '她'], en: 'Xiaoyu stood onstage, her palms wet. Her legs shook. She took a breath and sang the first line.', note: o('Third person uses “she,” “he,” “they” or a name. Here it follows Xiaoyu. It can also follow several characters across time and place.', '第三人称用“他”“她”或人物姓名讲。这里跟着小雨写，也可以灵活地切换到别的人、别的时间或地点。') }
];
function compare(items, control, stage, aside, group, draw){
  const box = one(control), layers = one(stage), notes = one(aside);
  let current = 0;
  function select(i){
    current = i;
    selectChoice(box, i);
    showVariant(layers, i);
    showVariant(notes, i);
  }
  function render(){
    layers.innerHTML = items.map(draw).join('');
    notes.innerHTML = items.map(item => textBlock(item.note)).join('');
    box.innerHTML = buttons(items, group);
    bindChoices(box, select);
    select(current);
  }
  render();
  Lab.onLang(render);
}
compare(orders, '#ordBtns', '#ordList', '#ordNote', o('Move the events into a different telling order', '切换讲述顺序'), order => `<ol class="ord">${[...order.list].map((key, i) => {
  const [zh, en, time] = EV[key];
  return `<li class="ev ${key === 'n' ? 'now' : key === 'x' ? 'ins' : ''}"><b>${i + 1} · ${T(time)}</b><span>${T(o(en, zh))}</span></li>`;
}).join('')}</ol>`);
compare(viewpoints, '#pvBtns', '#pvText', '#pvNote', o('Change the point of view', '切换叙述人称'), item => {
  const zh = `${item.words[0]}站在台上，手心全是汗。${item.words[1]}腿不停地发抖。${item.words[2]}深吸一口气，开口唱出了第一句。`;
  const re = new RegExp(Lab.lang === 'en' ? '\\b(I|my|you|your|Xiaoyu|her|she)\\b' : item.words.join('|'), 'gi');
  return `<blockquote class="nr-quote">${T(o(item.en, zh)).replace(re, '<mark>$&</mark>')}</blockquote>`;
});

const counts = new Map(Object.keys(DESC).map(k => [k, 0]));
for (const passage of descriptions.passages) {
  for (const [, roles] of passage.segs) {
    if (roles) {
      const main = roles.split('|')[0];
      counts.set(main, counts.get(main) + 1);
    }
  }
}
function drawCounts(){
  const rows = [...counts].sort((a, b) => b[1] - a[1]);
  const chartTitle = o('Description methods in the three passages', '三段选文中的描写方法');
  one('#figDesc').innerHTML = `<h3 id="nrChartTitle">${T(chartTitle)}</h3><ul class="nr-bars nr-diagram" aria-labelledby="nrChartTitle">${rows.map(([key, count]) => `<li class="nr-bar"><span>${T(DESC[key])}</span><i style="--fill:${count / rows[0][1] * 100}%" aria-hidden="true"></i><b>${count}</b></li>`).join('')}</ul>
    ${textBlock(o('Each marked excerpt counts once, under its main method. Action leads with four examples.', '每处已标注的选段按主要描写方法计一次。动作描写最多，共四处。'))}`;
}
drawCounts();
Lab.onLang(drawCounts);

const modelParts = [
  { label: o('Method', '方法'), words: o('He gripped the edge', '两手攀着上面'), reason: o('Gripped and drew up describe movement. This is action description.', '“攀”和“缩”写身体怎样动。这是动作描写。') },
  { label: o('Content', '内容'), words: o('and drew his feet up', '两脚再向上缩'), reason: o('Hands and feet show how hard Father works to climb up.', '手脚并用，写出父亲爬月台的吃力。') },
  { label: o('Effect', '作用'), words: o('to buy his son oranges', '为儿子买橘子'), reason: o('Buying a few oranges takes real effort. That effort shows his care.', '只为买几个橘子，父亲却费了这么大的劲。这个细节写出他对儿子的疼爱。') }
];
function answerModel(){
  const host = one('#answerModel');
  const modelTitle = o('A worked example from 《背影》', '《背影》答题示范');
  const answer = o('The action verbs show how hard Father climbs to buy oranges. His effort shows how much he cares for his son.', '作者用动作描写，写出父亲爬月台买橘子的吃力，表现了他对儿子的疼爱。');
  const quoteLine = o('He gripped the edge with both hands and drew his feet up.', '他用两手攀着上面，两脚再向上缩。');
  const context = o('Father does this to buy oranges for his son.', '父亲这样做，是为了给儿子买橘子。');
  let current = 0;
  function select(i){
    current = i;
    all('.nr-reasons > div', host).forEach((node, j) => {
      node.classList.toggle('current', i === j);
      one('button', node).setAttribute('aria-pressed', String(i === j));
    });
    const quote = one('blockquote', host);
    const explain = one('.nr-answer-context', host);
    const detail = L(modelParts[i].words);
    quote.innerHTML = T(quoteLine).replace(esc(detail), `<mark>${esc(detail)}</mark>`);
    explain.innerHTML = i === 2 ? `<strong>${T(context)}</strong>` : T(context);
  }
  function render(){
    host.innerHTML = `<h3>${T(modelTitle)}</h3><blockquote class="nr-quote nr-answer-quote"></blockquote><p class="nr-answer-context"></p>
      <div class="nr-reasons">${modelParts.map((part, i) => `<div><button class="tbtn" type="button" data-model="${i}">${T(part.label)}</button>${textBlock(part.reason)}</div>`).join('')}</div>
      <p class="nr-model"><b>${T(o('Model answer', '参考答案'))}</b> ${T(answer)}</p>
      ${textBlock(o('Tap a step to see the evidence. In essays and discussions, use a specific detail to support your reading.', '点一下步骤，看看它对应的证据。写短评或参加讨论时，也可以用具体细节说明自己的理解。'))}`;
    all('[data-model]', host).forEach((button, i) => button.onclick = () => select(i));
    select(current);
  }
  render();
  Lab.onLang(render);
}
answerModel();

const mediaFiles = ['zhu.jpg', 'pukou.jpg', 'tracks.jpg', 'study.jpg', 'oranges.jpg', 'mulberries.jpg', 'cctv.jpg', 'ted.jpg'];
const mediaURL = item => item.yt ? `https://www.youtube.com/watch?v=${item.yt}` : item.page;
const galleryItems = PHOTOS.map((item, i) => ({ ...item, src: `yw-narrative/${mediaFiles[i]}` }));
let mediaTrigger;
function silenceCredits(){
  all('.lp-credit,.pl-cr,.lp-view .cap small:first-of-type').forEach(credit => credit.setAttribute('data-noread', ''));
}
function renderGallery(){
  one('#gallery').innerHTML = `<div class="lp-gallery">${galleryItems.map((item, i) => {
    const open = item.yt ? o('Play video', '播放视频') : o('Enlarge photo', '放大照片');
    const visit = item.yt ? o('Watch on YouTube', '在 YouTube 观看') : o('Photo source', '照片来源');
    return `<article class="lp-card"><button class="nr-media-button lp-imgwrap" type="button" aria-label="${T(open)}" data-media="${i}">
      <img src="${item.src}" alt="" loading="lazy" decoding="async"><span class="lp-kind" aria-hidden="true">${T(item.kind)}</span>${item.yt ? '<span class="lp-play" aria-hidden="true">▶</span>' : ''}</button>
      <div class="lp-cap"><p>${T(item)}</p><small class="lp-credit" data-noread>${esc(item.credit)} · ${esc(item.license)}</small><a class="lp-ext" href="${mediaURL(item)}" target="_blank" rel="noopener">${T(visit)} ↗</a></div></article>`;
  }).join('')}</div>`;
  all('[data-media]').forEach((button, i) => {
    button.setAttribute('aria-describedby', `nrMediaCaption${i}`);
    one('p', button.parentElement).id = `nrMediaCaption${i}`;
    button.onclick = () => {
      mediaTrigger = button;
      LabPhotos.open(galleryItems, i);
      silenceCredits();
      one('.lp-view .x')?.focus();
    };
  });
  silenceCredits();
}
const watchViewer = new MutationObserver(() => {
  silenceCredits();
  if (mediaTrigger && !one('.lp-view')) {
    mediaTrigger.focus({ preventScroll: true });
    mediaTrigger = null;
  }
});
watchViewer.observe(document.body, { childList: true, subtree: true });
renderGallery();
Lab.onLang(renderGallery);

function renderLinks(){
  one('#links').innerHTML = LINKS.map(([url, title, desc, domain]) => `<a class="linkcard" href="${url}" target="_blank" rel="noopener"><b>${T(title)}</b><span>${T(desc)}</span><small data-noread>${domain} ↗</small></a>`).join('');
}
renderLinks();
Lab.onLang(renderLinks);

for (const round of ROUNDS) {
  [round.q, round.src, round.tip, ...(round.slots || SL3), ...[...round.ans, ...round.bad].map(([zh, en]) => o(en, zh))].forEach(register);
  register(o(round.ans.map(a => a[1]).join('. ') + '.', round.ans.map(a => a[0]).join('，') + '。'));
}
QUIZ.flatMap(({ q, options, explain }) => [q, ...options, explain]).forEach(register);
[...SORT.bins, ...SORT.items].forEach(register);


function answerPractice(){
  const host = one('#builder');
  const empty = o('Choose a piece below', '从下方选一个句块');
  const revise = o('Revise', '修改');
  const check = o('Check', '检查'), clear = o('Clear', '清空'), next = o('Next', '下一题');
  const finish = o('Practice complete ★', '练习完成 ★'), again = o('Try again', '再练一轮');
  const hint = o('Remove a piece marked “Revise” and try another.', '点一下标有“修改”的句块，把它移出，再试一次。');
  [empty, revise, check, clear, next, finish, again, hint].forEach(register);
  let rounds, index, pool, picked, checked;

  function start(){
    rounds = Lab.shuffle(ROUNDS);
    index = 0;
    load();
  }
  function load(){
    const round = rounds[index];
    picked = [];
    checked = false;
    pool = round ? Lab.shuffle([...round.ans.map((text, slot) => ({ text, slot })), ...round.bad.map(text => ({ text, slot: -1 }))]) : [];
    draw();
  }
  function chip([zh, en]){
    return `<span class="kai" lang="zh-Hans">${esc(zh)}</span>${Lab.lang === 'en' ? `<small lang="en">${esc(en)}</small>` : ''}`;
  }
  function focus(selector){ one(selector, host)?.focus({ preventScroll: true }); }
  function draw(){
    const round = rounds[index];
    if (!round) {
      host.innerHTML = `<p class="bd-q">${T(finish)}</p><div><button class="btn bd-again" type="button">${T(again)}</button></div>`;
      one('.bd-again', host).onclick = () => { start(); focus('.bd-pool button'); };
      return;
    }
    const slots = round.slots || SL3;
    const solved = checked && picked.every((piece, i) => piece.slot === i);
    const modelText = o(round.ans.map(piece => piece[1]).join('. ') + '.', round.ans.map(piece => piece[0]).join('，') + '。');
    host.innerHTML = `<div class="bd-q"><p>${T(round.q)}</p>${round.src ? textBlock(round.src) : ''}</div>
      <div class="bd-slots">${slots.map((slot, i) => {
        const piece = picked[i];
        const state = checked ? (piece.slot === i ? 'ok' : 'no') : '';
        return `<button type="button" class="bd-slot ${piece ? 'full' : ''} ${state}" ${piece ? '' : 'disabled'}>
          <em>${T(slot)}</em>${piece ? chip(piece.text) : `<span>${T(empty)}</span>`}${state === 'no' ? `<small>${T(revise)}</small>` : ''}</button>`;
      }).join('')}</div>
      <div class="bd-pool">${pool.map(piece => `<button type="button" ${picked.length === slots.length || picked.includes(piece) ? 'disabled' : ''}>${chip(piece.text)}</button>`).join('')}</div>
      <div class="btnrow"><button type="button" class="btn bd-check" ${picked.length < slots.length ? 'disabled' : ''}>${T(check)}</button>
        <button type="button" class="btn ghost bd-clear">${T(clear)}</button><button type="button" class="btn bd-next">${T(next)}</button></div>
      <div class="bd-msg" role="status">${checked ? (solved ? `<p class="bd-model">${T(modelText)}</p>${textBlock(round.tip)}` : textBlock(hint)) : ''}</div>`;
    all('.bd-pool button', host).forEach((button, i) => button.onclick = () => {
      picked.push(pool[i]); checked = false; draw();
      focus(picked.length === slots.length ? '.bd-check' : '.bd-pool button:not(:disabled)');
    });
    all('.bd-slot', host).forEach((button, i) => button.onclick = () => {
      picked.splice(i, 1); checked = false; draw(); focus('.bd-pool button:not(:disabled)');
    });
    one('.bd-clear', host).onclick = () => { picked = []; checked = false; draw(); focus('.bd-pool button'); };
    one('.bd-next', host).onclick = () => { index++; load(); focus('.bd-pool button,.bd-again'); };
    one('.bd-check', host).onclick = () => { checked = true; draw(); focus('.bd-next'); };
  }
  start();
  Lab.onLang(draw);
}

function accessibleSort(){
  const host = one('#sort');
  Lab.sort(host, SORT);
  function labelControls(){
    all('.chip,.bin', host).forEach((element, i) => {
      const placed = element.matches('.bin .chip');
      element.tabIndex = placed ? -1 : 0;
      if (placed) { element.removeAttribute('role'); element.removeAttribute('aria-pressed'); return; }
      element.setAttribute('role', 'button');
      if (element.matches('.chip')) element.setAttribute('aria-pressed', String(element.classList.contains('sel')));
      if (element.matches('.bin')) {
        const label = one('h4', element);
        label.id = `nrSortBin${i}`;
        element.setAttribute('aria-labelledby', label.id);
      }
    });
    one('.result', host).setAttribute('role', 'status');
  }
  host.addEventListener('keydown', event => {
    if (!event.target.matches('[role="button"]') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.target.click();
  });
  host.addEventListener('click', labelControls);
  host.addEventListener('drop', labelControls);
  labelControls();
}

answerPractice();
Lab.quiz(one('#quiz'), QUIZ, { count: 12 });
accessibleSort();
Lab.onLang(() => window.LabPinyin?.refresh());
})();
