const YT = (yt, en, zh, credit) => ({ type:'youtube', yt, en, zh, kind:o('Video', '视频'), credit, license:'YouTube' });
const MS = o('Manuscript', '手稿'), ILL = o('Book illustration', '书中插图');
const galleryItems = [
  { src:'https://upload.wikimedia.org/wikipedia/commons/a/a5/FrankensteinDraft.jpg?utm_source=commons.wikimedia.org\&utm_campaign=imageinfo\&utm_content=thumbnail_unscaled', page:'https://commons.wikimedia.org/wiki/File:FrankensteinDraft.jpg', credit:'Mary Shelley', license:'Public domain', kind:MS,
    en:'A handwritten draft of Frankenstein by Mary Shelley. Notice the words she crossed out.', zh:'玛丽·雪莱《弗兰肯斯坦》的手稿。留意她划掉的字。' },
  { src:'https://upload.wikimedia.org/wikipedia/commons/0/02/Percy_Bysshe_Shelley_Frankenstein_Handwriting_Edits.jpg?utm_source=commons.wikimedia.org\&utm_campaign=imageinfo\&utm_content=thumbnail_unscaled', page:'https://commons.wikimedia.org/wiki/File:Percy_Bysshe_Shelley_Frankenstein_Handwriting_Edits.jpg', credit:'Percy Bysshe Shelley', license:'Public domain', kind:MS,
    en:'On this Frankenstein draft, the darker ink shows changes by Percy Bysshe Shelley.', zh:'这页《弗兰肯斯坦》手稿上，颜色较深的墨迹是珀西·比希·雪莱的修改。' },
  { src:'https://upload.wikimedia.org/wikipedia/commons/5/56/Huckleberry-finn-with-rabbit.jpg?utm_source=commons.wikimedia.org\&utm_campaign=imageinfo\&utm_content=thumbnail_unscaled', page:'https://commons.wikimedia.org/wiki/File:Huckleberry-finn-with-rabbit.jpg', credit:'E. W. Kemble', license:'Public domain', kind:ILL,
    en:'E. W. Kemble drew Huck Finn in 1884. Huck tells the story in his own voice.', zh:'E. W. 肯布尔在 1884 年画了这幅哈克画像。哈克用第一人称讲述了自己的经历。' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Underwood_Standard_Typewriter_No._5_%28colored%29.jpg/960px-Underwood_Standard_Typewriter_No._5_%28colored%29.jpg?utm_source=commons.wikimedia.org\&utm_campaign=imageinfo\&utm_content=thumbnail', page:'https://commons.wikimedia.org/wiki/File:Underwood_Standard_Typewriter_No._5_(colored).jpg', credit:'Unknown (old advertisement)', license:'Public domain', kind:o('Advertisement illustration', '广告插图'),
    en:'An old ad for an Underwood No. 5. Writers used typewriters like this before computers.', zh:'一张安德伍德 5 号打字机的老广告。在使用电脑之前，作家常用这样的机器写稿。' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Mark_Twain%27s_study_at_Elmira_College.jpg/960px-Mark_Twain%27s_study_at_Elmira_College.jpg', page:'https://commons.wikimedia.org/wiki/File:Mark_Twain%27s_study_at_Elmira_College.jpg', credit:'Kenneth C. Zirkel', license:'CC BY 4.0', kind:o('Writer’s study', '作家书房'),
    en:'Twain’s eight-sided summer study now stands at Elmira College. He wrote much of Huckleberry Finn here.', zh:'马克·吐温的八角形夏季书房现位于埃尔迈拉学院。他在这里写了《哈克贝利·费恩历险记》的许多内容。' },
  YT('ZQTQSbjecLg', 'Watch how the rules of an imagined world shape the characters’ choices.', '看看虚构世界的规则怎样影响人物的选择（英文）。', 'TED-Ed (YouTube)'),
  YT('RSoRzTtwgP4', 'Notice which sensory detail makes a setting vivid, then try a detail like it in your draft.', '找出让场景有画面感的一处感官细节，再试着在草稿里写一处类似的细节（英文）。', 'TED-Ed (YouTube)'),
  YT('xjKruwAfZWk', 'Watch when the storyteller reveals a clue and what the audience is still left wondering.', '留意故事什么时候透露线索，又留下什么疑问让人继续往下看（英文）。', 'TED-Ed (YouTube)')
];
const gallery = Lab.$('#gallery');
LabPhotos.render(gallery, galleryItems, { fold:false });

// Keep the shared viewer and add a keyboard entry point to each thumbnail.
function prepareGallery() {
  gallery.querySelectorAll('.lp-card').forEach((card, index) => {
    const caption = card.querySelector('.lp-cap b');
    if (caption.hasAttribute('data-read-para')) return;
    const unit = Lab.readUnits(caption);
    if (unit) caption.dataset.readPara = JSON.stringify(unit.parts);
    card.querySelector('.lp-credit').setAttribute('data-noread', '');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'nw-media-open';
    button.setAttribute('aria-label', Lab.L(galleryItems[index]));
    button.addEventListener('click', event => {
      event.stopPropagation();
      LabPhotos.open(galleryItems, index);
      const view = document.querySelector('.lp-view');
      if (!view) return;
      view.querySelector('.x')?.focus();
      const returnFocus = new MutationObserver(() => {
        if (view.isConnected) return;
        returnFocus.disconnect();
        if (button.isConnected) button.focus();
      });
      returnFocus.observe(document.body, { childList:true });
    });
    card.querySelector('.lp-imgwrap').append(button);
  });
}
new MutationObserver(prepareGallery).observe(gallery, { childList:true });
prepareGallery();
Lab.readAll(() => galleryItems.flatMap(item => {
  const caption = document.createElement('p');
  caption.textContent = Lab.L(item);
  const unit = Lab.readUnits(caption);
  return unit ? unit.parts.map(part => [part, unit.lang]) : [];
}));

/* ===================== Quiz & sort ===================== */
Lab.quiz(Lab.$('#quiz'), [
  { q:o('Which opening is the strongest hook?', '哪个开头最能抓住读者？'), options:[o('The rope snapped, and I was suddenly falling.', 'The rope snapped, and I was suddenly falling.（绳子断了，我突然往下掉。）'), o('One day I went rock climbing.', 'One day I went rock climbing.（有一天我去攀岩。）'), o('Hi, my name is Sam.', 'Hi, my name is Sam.（大家好，我叫萨姆。）'), o('This story is about climbing.', 'This story is about climbing.（这个故事是关于攀岩的。）')], answer:0, explain:o('The rope snaps in the first sentence. Readers want to know what happens to the climber.', '第一句就写绳子断了，读者会想知道攀岩的人后来怎么样了。') },
  { q:o('Which sentence is punctuated correctly?', '哪一句标点正确？'), options:[o('“Wait for me,” Kai called.', '“Wait for me,” Kai called.'), o('“Wait for me”, Kai called.', '“Wait for me”, Kai called.'), o('“Wait for me.” Kai called.', '“Wait for me.” Kai called.'), o('Kai called: “Wait for me.”', 'Kai called: “Wait for me.”')], answer:0, explain:o('Comma inside the quotation marks; English doesn’t use a colon before ordinary dialogue.', '逗号在引号里面；英文普通对话前不用冒号。') },
  { q:o('Which sentence is punctuated correctly?', '哪一句标点正确？'), options:[o('“Are you coming?” asked Mia.', '“Are you coming?” asked Mia.'), o('“Are you coming?,” asked Mia.', '“Are you coming?,” asked Mia.'), o('“Are you coming”? asked Mia.', '“Are you coming”? asked Mia.'), o('“Are you coming.” asked Mia?', '“Are you coming.” asked Mia?')], answer:0, explain:o('The question mark replaces the comma and stays inside the quotes.', '问号代替逗号，放在引号里面。') },
  { q:o('When does a new paragraph start in dialogue?', '对话中什么时候要另起一段？'), options:[o('Every time a different character speaks', '每次换一个人物说话时'), o('Every three sentences', '每三句话'), o('Only at the end of the story', '只在故事结尾'), o('Never', '从不')], answer:0 },
  { q:o('Which part of a story should usually be written slowest, moment by moment?', '故事的哪一部分通常应该写得最慢、一刻一刻地写？'), options:[o('The climax', '高潮'), o('A routine bus ride', '平常的坐车过程'), o('Brushing teeth', '刷牙'), o('A week of waiting', '等待的一周')], answer:0 },
  { q:o('“For three weeks, we practiced every afternoon.” This is…', '“For three weeks, we practiced every afternoon.”这是……'), options:[o('summary: a lot of time in a few words', '概括：用很少的字写很长的时间'), o('a slow-motion scene', '慢镜头场景'), o('dialogue', '对话'), o('a flashback', '倒叙')], answer:0 },
  { q:o('Which sentence SHOWS that Ana is cold?', '哪一句“展示”了安娜很冷？'), options:[o('Ana’s teeth chattered as she tucked her hands into her sleeves.', 'Ana’s teeth chattered as she tucked her hands into her sleeves.'), o('Ana was very cold.', 'Ana was very cold.'), o('Ana felt freezing cold.', 'Ana felt freezing cold.'), o('It was cold for Ana.', 'It was cold for Ana.')], answer:0 },
  { q:o('What is conflict in a story?', '故事中的冲突是什么？'), options:[o('A character wants something, and something stands in the way', '人物想要某样东西，却有东西阻碍他'), o('A list of events', '一串事件'), o('The setting', '故事背景'), o('The title', '标题')], answer:0 },
  { q:o('A character is scared to sing at the talent show. This conflict is…', '人物害怕在才艺表演上唱歌。这是哪种冲突？'), options:[o('character vs. self', '人与自己（内心冲突）'), o('character vs. nature', '人与自然'), o('character vs. society', '人与社会'), o('no conflict at all', '没有冲突')], answer:0 },
  { q:o('Why is “Then I woke up. It was all a dream.” a weak ending?', '为什么“然后我醒了，原来是一场梦”是很弱的结尾？'), options:[o('It cancels everything that happened, so nothing mattered', '它把发生的一切都取消了，什么都不重要了'), o('It is too long', '它太长了'), o('Dreams are not allowed in stories', '故事里不许写梦'), o('It uses dialogue', '它用了对话')], answer:0 },
  { q:o('Figure 1: for the final-shot moment, which pacing level reads much slower than real time?', '图 1：在“最后一投”中，哪一级的阅读时间远远超过真实时间？'), options:[o('Level 5 (slow motion)', '第 5 级（慢镜头）'), o('Level 1 (summary)', '第 1 级（概括）'), o('Level 2', '第 2 级'), o('All levels are the same', '每一级都一样')], answer:0, explain:o('Five seconds of story take about half a minute to read at level 5.', '第 5 级用约半分钟的阅读时间写故事里的 5 秒钟。') },
  { q:o('Which transition best jumps forward in time?', '哪个过渡语最适合让时间往前跳？'), options:[o('“Two hours later…”', '“Two hours later…”（两小时后……）'), o('“For example…”', '“For example…”（例如……）'), o('“In contrast…”', '“In contrast…”（相比之下……）'), o('“Therefore…”', '“Therefore…”（因此……）')], answer:0 }
], { count:12 });
const sortHost = Lab.$('#sort');
const sortConfig = {
  bins:[ { id:'s', en:'Showing', zh:'展示' }, { id:'t', en:'Telling', zh:'告诉' } ],
  items:[
    { en:'His knees knocked as he walked to the stage.', zh:'他走向舞台时膝盖直打颤。', bin:'s' },
    { en:'The puppy’s whole back half wagged with its tail.', zh:'小狗摇尾巴，连整个后半身都在摇。', bin:'s' },
    { en:'Rain drummed on the tin roof all night.', zh:'雨整夜敲打着铁皮屋顶。', bin:'s' },
    { en:'She slammed her locker and didn’t look back.', zh:'她砰地关上储物柜，头也不回。', bin:'s' },
    { en:'“Again?” Dad groaned, staring at the broken window.', zh:'“又来？”爸爸盯着破窗户哀叹。', bin:'s' },
    { en:'He was scared.', zh:'他很害怕。', bin:'t' },
    { en:'The puppy was happy.', zh:'小狗很开心。', bin:'t' },
    { en:'It was a stormy night.', zh:'那是一个暴风雨之夜。', bin:'t' },
    { en:'She was really angry.', zh:'她真的很生气。', bin:'t' },
    { en:'Dad was upset about the window.', zh:'爸爸为窗户的事很不高兴。', bin:'t' }
  ]
};
Lab.sort(sortHost, sortConfig);

function prepareSort() {
  sortHost.querySelector('.result').setAttribute('role', 'status');
  sortHost.querySelectorAll('.bin').forEach(bin => {
    bin.tabIndex = 0;
    bin.setAttribute('role', 'button');
    bin.setAttribute('aria-labelledby', 'sort-bin-' + bin.dataset.bin);
    bin.querySelector('h4').id = 'sort-bin-' + bin.dataset.bin;
  });
  sortHost.querySelectorAll('.chip').forEach(chip => {
    const active = chip.parentElement.matches('.pool');
    chip.tabIndex = active ? 0 : -1;
    if (active) {
      chip.setAttribute('role', 'button');
      chip.setAttribute('aria-pressed', String(chip.classList.contains('sel')));
    } else {
      chip.removeAttribute('role');
      chip.removeAttribute('aria-pressed');
    }
    const text = chip.querySelector('span');
    text.removeAttribute('data-read-para');
    const unit = Lab.readUnits(text);
    if (unit) text.dataset.readPara = JSON.stringify(unit.parts);
  });
}
new MutationObserver(prepareSort).observe(sortHost, { childList:true, subtree:true });
prepareSort();
sortHost.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const target = event.target.closest('.pool .chip,.bin');
  if (!target) return;
  event.preventDefault();
  target.click();
  if (target.matches('.chip.sel')) sortHost.querySelector('.bin').focus();
  if (target.matches('.bin')) sortHost.querySelector('.pool .chip, .sreset')?.focus();
});
sortHost.addEventListener('click', () => {
  sortHost.querySelectorAll('.pool .chip').forEach(chip => {
    chip.setAttribute('aria-pressed', String(chip.classList.contains('sel')));
  });
});
Lab.readAll(() => sortConfig.items.flatMap(item => {
  const text = document.createElement('p');
  text.textContent = Lab.L(item);
  const unit = Lab.readUnits(text);
  return unit ? unit.parts.map(part => [part, unit.lang]) : [];
}));

// Finish the initial Chinese annotations before the first paint.
window.LabPinyin?.refresh();

