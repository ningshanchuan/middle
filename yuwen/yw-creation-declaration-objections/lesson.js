/* Page-local data and interaction. No shared files are changed. */
(() => {
  'use strict';
  const pool = [];
  const B = (en, zh) => { pool.push([en, 'en'], [zh, 'zh']); return {en, zh}; };
  const L = x => Lab.L(x);
  const $ = id => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = L(value); };
  const T = {
    empty:B('Tap an example below to place it here.', '点下方事例，放到这里。'),
    noExample:B('No example is attached to this objection yet.', '这条异议还没有连接事例。'),
    noBridge:B('Attach an example, then examine the link.', '先放入事例，再看两者的联系。'),
    noFit:B('Waiting for an example', '尚未放入事例'),
    direct:B('Directly addresses this objection', '直接回应这条异议'),
    partial:B('A partial link needs explanation', '联系不够直接，需要解释'),
    missing:B('A needed detail is missing', '缺少回应所需的细节'),
    objection:B('Reported objection', '转述的异议'),
    example:B('Example from the passage', '课文中的事例'),
    bridge:B('Explanation of the link', '两者之间的解释'),
    play:B('▶ Replay this arrangement', '▶ 重放当前组合'),
    pause:B('Ⅱ Pause replay', 'Ⅱ 暂停重放'),
    resume:B('▶ Resume replay', '▶ 继续重放'),
    compare:B('Compare with text order', '对照原文组合'),
    back:B('Return to my arrangement', '返回我的组合'),
    movePaper:B('Move paper to group II ↓', '把白纸事例移到第二组 ↓'),
    returnPaper:B('Return paper to group I ↑', '把白纸事例移回第一组 ↑'),
    compareNote:B('Showing the passage’s first three pairings.', '正在显示原文前三组的对应关系。'),
    ready:B('Replay follows each objection, example, and explanation.', '重放会依次显示每组异议、事例和解释。'),
    paused:B('Replay paused.', '重放已暂停。'),
    running:B('Following the current arrangement.', '正在按当前组合重放。'),
    done:B('Replay complete. You can move a card and replay again.', '重放结束。可以移一张卡，再放一遍。'),
    sceneNote:B('Original illustration for this lesson.', '本站自绘示意图。'),
    sceneEmpty:B('Choose an example to see its scene.', '放入事例后，这里显示相应示意图。'),
    draftPlaceholder:B('Name the example’s detail. Explain how it answers the stated reason.', '指出事例中的细节，再说明它怎样回应这条理由。'),
    draftEmpty:B('Your explanation will appear here.', '你的解释会显示在这里。'),
    imageFailure:B('The image could not load. The source record and description remain available.', '图片未能载入。仍可阅读描述或打开来源记录。')
  };
  const objections = [
    {title:B('The surroundings are too ordinary.', '环境太平凡，无法创造。'),
      claim:B('Someone claims that ordinary surroundings make creativity impossible.', '有人认为，普通的环境使创造成为不可能。'),
      loc:B('First “Some people say” group · ordinary surroundings', '第一处“有人说”·环境平凡')},
    {title:B('Daily life is too monotonous.', '生活太单调，无法创造。'),
      claim:B('Someone claims that a repetitive or monotonous life prevents creativity.', '有人认为，重复、单调的生活让人无法创造。'),
      loc:B('Second “Some people say” group · monotonous life', '第二处“有人说”·生活单调')},
    {title:B('Young people are too young to create.', '年纪太小，无法创造。'),
      claim:B('Someone claims that young age makes creativity impossible.', '有人认为，年纪小就不可能创造。'),
      loc:B('Third “Some people say” group · young age', '第三处“有人说”·年纪太小')}
  ];
  const examples = [
    {title:B('Painting on plain paper', '在白纸上作画'),
      body:B('Tao describes Bada Shanren turning plain paper into a painting.', '陶行知写八大山人在白纸上作画，使它成为作品。'),
      loc:B('First group · Bada Shanren and plain paper', '第一组·八大山人与白纸'),symbol:'✎'},
    {title:B('A canal in the desert', '沙漠中开凿运河'),
      body:B('Tao cites the Suez Canal crossing a desert as an example of creation in monotonous surroundings.', '陶行知以沙漠中的苏伊士运河为例，说明单调环境中也能有所创造。'),
      loc:B('Second group · Suez Canal', '第二组·苏伊士运河'),symbol:'≈'},
    {title:B('Mozart’s childhood', '莫扎特的幼年经历'),
      body:B('Tao includes Mozart among examples of creative work during childhood.', '陶行知把莫扎特列入幼年就有创造活动的人物之中。'),
      loc:B('Third group · Mozart, Edison, and Pascal', '第三组·莫扎特、爱迪生、帕斯加尔'),symbol:'♫'}
  ];
  // Matrix: objection row × example column. These describe only the supplied summaries.
  const links = [
    [
      {fit:'direct',why:B('The paper is ordinary. The artist’s work makes it a painting, directly addressing the stated barrier.', '白纸很普通，画家的创作使它成为作品。这直接回应了“平凡就无法创造”的理由。'),bridge:B('Plain paper is an ordinary material. Bada Shanren makes art with it, so ordinary materials alone do not prevent creation.', '白纸是普通材料。八大山人用它作画，说明材料平凡本身不能成为无法创造的充分理由。')},
      {fit:'partial',why:B('The canal changes its surroundings. Explain how Tao treats the desert as ordinary; his original placement stresses monotony.', '运河改变了环境。但要解释沙漠为何可算“平凡”；原文此处着重回应的是“单调”。'),bridge:B('Tao presents the desert as monotonous surroundings. If “ordinary” means such surroundings here, the canal shows that they can be changed through work.', '陶行知把沙漠作为单调环境来写。若这里的“平凡”指这类环境，运河就说明人可以通过劳动改变它。')},
      {fit:'missing',why:B('The summary gives Mozart’s age, but does not describe his surroundings as ordinary.', '摘要提供了莫扎特的年龄信息，却没有说明他的环境是否平凡。'),bridge:B('Mozart’s childhood supports a claim about age. To answer the surroundings objection, I would need details showing what his surroundings were like.', '莫扎特的幼年经历能说明年龄问题。要回应环境平凡的异议，还需补充他所处环境的具体情况。')}
    ],
    [
      {fit:'partial',why:B('Ordinary paper is named, but a monotonous daily life is not described. Explain the connection without inventing a biography.', '事例写了普通的白纸，没有交代画家生活是否单调。需要说明联系，不能编造他的经历。'),bridge:B('Painting changes an ordinary material. It could illustrate variety in an activity, but this summary alone does not establish a monotonous daily life.', '作画改变了普通材料，可以用来说明活动中能有变化。但这条摘要不足以证明画家的日常生活单调。')},
      {fit:'direct',why:B('Tao calls the desert monotonous and then describes a canal there. The example addresses that exact feature.', '陶行知先说沙漠单调，再写在那里开凿运河。这个事例针对的正是“单调”。'),bridge:B('In Tao’s description, the desert is monotonous. The canal shows a change made there, so monotony alone does not rule out creation.', '在陶行知的叙述中，沙漠是单调的。运河的建成说明那里能够发生改变，单调本身不能排除创造的可能。')},
      {fit:'missing',why:B('Young age and repetitive daily life are different conditions. This summary supplies only the age detail.', '年纪小与日常生活单调是不同条件。这条摘要只提供了年龄信息。'),bridge:B('Mozart’s childhood gives an age-related example. To answer the monotony objection, I would need relevant details about his daily activities.', '莫扎特的幼年经历是有关年龄的事例。要回应生活单调，还需要关于他日常活动的相关细节。')}
    ],
    [
      {fit:'missing',why:B('The painting summary supplies no childhood detail. It cannot answer an age objection from this information alone.', '作画摘要没有提供幼年信息。仅凭这条材料，不能回应年龄方面的异议。'),bridge:B('This example describes a painting on paper. I need evidence of work during childhood to answer the claim about young age.', '这个事例说的是在白纸上作画。要回应年纪小的说法，我还需要幼年开展创造活动的证据。')},
      {fit:'missing',why:B('The summary describes a place and a project, not the creators’ ages.', '摘要说明了地点与工程，没有提供创造者的年龄。'),bridge:B('The canal example concerns a monotonous environment. Without age details, it does not answer the claim about children.', '运河事例针对的是单调环境。缺少年龄细节时，它不能直接回应关于儿童的说法。')},
      {fit:'direct',why:B('The example supplies creative activity during childhood. It challenges the absolute claim about young people.', '事例提供了幼年就有创造活动的情况，能够反驳对年幼者的一概否定。'),bridge:B('Tao gives Mozart’s childhood as an example of early creative activity. Young age alone therefore cannot make creation impossible.', '陶行知列举莫扎特幼年就有创造活动的经历。因此，年纪小本身不能使创造成为不可能。')}
    ]
  ];
  const route = [
    {head:B('Ordinary surroundings', '环境平凡'),loc:objections[0].loc,body:B('Paper and stone become artworks. The examples connect ordinary materials with creative work.', '白纸与石头成为艺术作品。事例把平凡材料与创造活动联系起来。')},
    {head:B('Monotonous life', '生活单调'),loc:objections[1].loc,body:B('Tao moves across several settings, including a desert. He argues that monotony does not end creative possibilities.', '作者列举多种处境，包括沙漠，说明单调之中仍可能有所创造。')},
    {head:B('Young age', '年纪太小'),loc:objections[2].loc,body:B('Mozart, Edison, and Pascal supply childhood examples. Their age is the relevant detail.', '莫扎特、爱迪生、帕斯加尔提供了幼年事例。此处与异议相连的细节是年龄。')},
    {head:B('Supposed lack of ability', '自认无能'),loc:B('Fourth “Some people say” group · ability', '第四处“有人说”·自认无能'),body:B('Tao invokes traditional accounts of Zeng Shen and Huineng. He challenges giving up based on a label of inability.', '作者援引曾参与慧能的传统叙述，回应因自认无能而放弃的说法。')},
    {head:B('Severe hardship', '陷入困境'),loc:B('Fifth “Some people say” group · hardship', '第五处“有人说”·陷入困境'),body:B('Accounts of Xuanzang, Columbus, and Mozart lead to a call for courage, wisdom, and resolve. Mozart appears here in a different role.', '玄奘、哥伦布和莫扎特的事例引出对勇气、智慧与意志的强调。莫扎特在这里回应的是困境。')}
  ];
  const scopes = [
    {title:B('Some young people have done creative work.', '有些年幼者已有创造活动。'),tag:B('A limited claim', '范围较小的结论'),body:B('This stays close to the example. If the account is accurate, it supports the existence of young creators.', '这个结论贴近事例。如果叙述可靠，它能支持“年幼的创造者确实存在”。')},
    {title:B('Young age alone does not rule out creative work.', '年纪小本身不能排除创造的可能。'),tag:B('A focused response to the objection', '针对异议的回应'),body:B('This answers the absolute claim. One genuine counterexample defeats “No young person can create.” It does not predict every child’s results.', '这回应了绝对说法。一个确切反例就能反驳“所有年幼者都不能创造”，却不能预测每个孩子的结果。')},
    {title:B('Every young person will succeed at every project.', '每个年幼者做任何项目都会成功。'),tag:B('The conclusion exceeds the example', '结论超出了事例'),body:B('The example cannot establish success for every person and project. Learning, support, and project difficulty still matter.', '这个事例不能证明所有人做所有项目都会成功。学习、支持条件和任务难度仍有影响。')}
  ];
  const quiz = [
    {q:B('What do the “Some people say” passages introduce?', '文中几处“有人说”引出了什么？'),options:[B('Objections that Tao then answers.', '作者随后要回应的异议。'),B('Tao’s final conclusions.', '作者最后的结论。'),B('A list of the essay’s sources.', '文章的参考资料目录。'),B('Instructions for making a painting.', '作画的操作步骤。')],answer:0,explain:B('Tao presents a reason for not creating, then answers it with examples and explanation.', '作者先转述不能创造的理由，再用事例和分析作出回应。')},
    {q:B('Which detail makes the paper example relevant to ordinary surroundings?', '白纸作画的事例中，哪一点回应了“环境平凡”？'),options:[B('An ordinary material becomes a work of art.', '普通材料能成为艺术作品。'),B('The painter is necessarily a child.', '画家一定是儿童。'),B('Every painting wins a prize.', '每幅画都会获奖。'),B('Paper proves that daily life is repetitive.', '白纸证明日常生活重复。')],answer:0,explain:B('The example connects ordinary material with creation. It gives no childhood or prize information.', '事例建立了普通材料与创造的联系，并未提供幼年或获奖信息。')},
    {q:B('Where does the Suez Canal example appear in these groups?', '苏伊士运河事例出现在这几组异议中的哪一组？'),options:[B('The second group, about monotony.', '第二组，生活单调。'),B('The third group, about age.', '第三组，年纪太小。'),B('The fourth group, about ability.', '第四组，自认无能。'),B('Only in the final appeal.', '只出现在最后的号召中。')],answer:0,explain:B('Tao describes the desert as monotonous, then cites the canal. That context gives the example its purpose.', '作者在“生活单调”一组先写沙漠的单调，再举运河事例，语境说明了它的作用。')},
    {q:B('Move the paper example under “Young people cannot create.” What is missing?', '把白纸作画放到“年纪太小”下，缺少哪类信息？'),options:[B('Evidence of creative work during childhood.', '幼年开展创造活动的证据。'),B('The price of the paper.', '纸张的价格。'),B('The painting’s frame size.', '画框的尺寸。'),B('A longer list of painting colors.', '更多绘画颜色的名称。')],answer:0,explain:B('A response about age requires age-related evidence. Ordinary paper supplies a different detail.', '年龄异议需要与年龄相关的证据。普通白纸提供的是另一种细节。')},
    {q:B('What does an explanation of the link do?', '事例与异议之间的解释有什么作用？'),options:[B('Shows how a relevant detail answers the stated reason.', '说明相关细节怎样回应那条理由。'),B('Replaces the need for relevant evidence.', '使文章不再需要相关证据。'),B('Makes every example fit every objection.', '让任何事例都能回应任何异议。'),B('Repeats the author’s name.', '重复作者的名字。')],answer:0,explain:B('An explanation connects evidence with a claim. It cannot supply facts that the example does not contain.', '解释连接论据与观点，但不能凭空补出事例中没有的事实。')},
    {q:B('Why place each objection before its examples?', '每组先写异议，再写事例，有什么作用？'),options:[B('Readers know which reason the examples address.', '让读者知道事例在回应哪条理由。'),B('Any later example becomes automatically true.', '使后面任何事例都自动变真。'),B('No explanation is needed after that.', '从此不需要任何分析。'),B('All examples must follow time order.', '所有事例都必须按年代排序。')],answer:0,explain:B('The objection sets the task for that group. The examples and explanation still need to meet it.', '异议明确了这组论证要解决的问题，事例与分析仍须切合它。')},
    {q:B('Which conclusion fits a reliable example of a young creator?', '一个可靠的幼年创造事例，能支持哪条结论？'),options:[B('Young age alone does not make creativity impossible.', '年纪小本身不能使创造成为不可能。'),B('Every child succeeds immediately.', '每个孩子都会立刻成功。'),B('Learning and help are unnecessary.', '学习和帮助都没有必要。'),B('Adults cannot create.', '成年人不能创造。')],answer:0,explain:B('A counterexample challenges an absolute exclusion. It does not guarantee universal success.', '反例能反驳一概排除的说法，不能保证所有人成功。')},
    {q:B('Mozart appears in the childhood and hardship groups. What should readers examine?', '莫扎特出现在年龄组和困境组，阅读时应注意什么？'),options:[B('Which detail answers the objection in each location.', '每一处用哪个细节回应哪条异议。'),B('A famous name always proves any claim.', '名人姓名总能证明任何观点。'),B('The second mention must have the same role.', '第二次出现的作用必定相同。'),B('One mention should be ignored.', '应该忽略其中一次。')],answer:0,explain:B('Age matters in one location; hardship matters in another. A name alone does not determine an example’s role.', '一处着重年龄，另一处着重困境。事例的作用要结合细节与上下文判断。')}
  ];

  const drawings = [
    `<svg viewBox="0 0 340 210" xmlns="http://www.w3.org/2000/svg"><path d="M37 19L291 27 305 186 30 179Z" fill="var(--surface)" stroke="var(--desk-line)"/><path class="ink-stroke" d="M203 50Q175 100 196 155M195 89Q148 70 117 91M197 110Q245 88 261 105" fill="none" stroke="var(--desk-ink)" stroke-width="4" stroke-linecap="round"/><path class="ink-wash" d="M124 67Q169 49 192 86Q151 105 105 90Q100 78 124 67M218 85Q255 68 274 99Q244 119 202 106Z" fill="var(--desk-ink)" opacity=".65"/><path class="ink-stroke ink-delay" d="M92 150Q89 120 116 124Q135 134 113 154L92 150M115 127L134 120M103 154L103 166 117 170" fill="none" stroke="var(--desk-ink)" stroke-width="3"/><circle class="ink-wash" cx="116" cy="131" r="2.5" fill="var(--desk-ink)"/><path class="ink-stroke ink-delay2" d="M66 170Q175 163 265 178" fill="none" stroke="var(--teal)" stroke-width="1.5"/><rect x="272" y="142" width="15" height="21" rx="1" fill="none" stroke="var(--rose)" stroke-width="2"/></svg>`,
    `<svg viewBox="0 0 340 210" xmlns="http://www.w3.org/2000/svg"><path d="M15 116Q78 46 157 104Q210 42 326 97L326 187H15Z" fill="var(--ochre)" opacity=".16"/><path class="ink-stroke" d="M20 108Q70 65 136 111M183 100Q237 65 321 95" fill="none" stroke="var(--ochre)" stroke-width="2"/><path class="ink-stroke ink-delay" d="M175 30Q132 62 180 103Q229 143 155 193" fill="none" stroke="var(--teal)" stroke-width="22" opacity=".32"/><path class="ink-stroke ink-delay2" d="M175 30Q132 62 180 103Q229 143 155 193" fill="none" stroke="var(--teal)" stroke-width="2"/><g class="ink-wash" fill="var(--desk-ink)"><path d="M170 108L198 108 191 115 178 115Z"/><path d="M182 91L182 106 195 106Z"/></g><path d="M27 174L47 174M37 164L37 184" stroke="var(--desk-muted)" stroke-width="1.5"/></svg>`,
    `<svg viewBox="0 0 340 210" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--desk-line)" stroke-width="1.5"><path d="M30 68H310M30 84H310M30 100H310M30 116H310M30 132H310"/></g><g fill="var(--desk-ink)" class="ink-wash"><ellipse cx="90" cy="116" rx="12" ry="8" transform="rotate(-20 90 116)"/><ellipse cx="151" cy="100" rx="12" ry="8" transform="rotate(-20 151 100)"/><ellipse cx="213" cy="84" rx="12" ry="8" transform="rotate(-20 213 84)"/><ellipse cx="270" cy="116" rx="12" ry="8" transform="rotate(-20 270 116)"/></g><path class="ink-stroke" d="M101 114V58M162 98V45M224 82V30M281 114V58" fill="none" stroke="var(--desk-ink)" stroke-width="3"/><path class="ink-stroke ink-delay" d="M39 171Q123 150 173 163T305 165" fill="none" stroke="var(--teal)" stroke-width="2"/></svg>`
  ];
  // Include static controls, captions, and the closed source summary as well as paragraphs.
  document.querySelectorAll('[data-zh]').forEach(n=>{
    const en=(n.dataset.en||n.textContent).trim();
    if(en)pool.push([en,'en']);
    if(n.dataset.zh)pool.push([n.dataset.zh,'zh']);
  });
  const state = {map:[0,null,null],active:0,compare:false,frame:-1,playing:false,scope:1,detail:false};
  const drafts = new Map();
  let timer = null, graphic = null, draftKey = '';
  const map = () => state.compare ? [0,1,2] : state.map;
  const selected = () => map()[state.active];
  const currentLink = () => selected() === null ? null : links[state.active][selected()];
  const el = (tag, cls, value) => {const n=document.createElement(tag);if(cls)n.className=cls;if(value)n.textContent=L(value);return n;};
  function annotate(host){
    if(Lab.lang==='zh'&&document.querySelector('.lab-py')?.getAttribute('aria-pressed')!=='false')window.LabPinyin?.annotate(host);
  }
  function stop(){clearInterval(timer);timer=null;state.playing=false;$('drawing').classList.add('hold');}
  function writeDraft(){if(draftKey)drafts.set(draftKey,$('draft').value);}
  function setActive(index){writeDraft();stop();state.frame=-1;state.active=index;render();}
  function place(index){
    if(state.compare)return;
    writeDraft();stop();state.frame=-1;
    // Moving a card removes it from its previous position. No drag state is needed.
    state.map=state.map.map(x=>x===index?null:x);
    state.map[state.active]=index;
    render();
  }
  function renderStrips(){
    const host=$('strips');host.replaceChildren();
    objections.forEach((o,i)=>{
      const b=el('button','strip');b.type='button';b.setAttribute('aria-pressed',String(i===state.active));b.dataset.objection=i;
      const num=el('span','num');num.textContent=['I','II','III'][i];num.setAttribute('aria-hidden','true');
      const body=el('span');body.append(el('span','locator',o.loc),el('b','',o.title),el('span','attachment',map()[i]===null?T.empty:examples[map()[i]].title));
      const pin=el('span','pin');pin.textContent=i===state.active?'●':'○';pin.setAttribute('aria-hidden','true');
      b.append(num,body,pin);b.onclick=()=>setActive(i);host.append(b);
    });
    const cards=$('examples');cards.replaceChildren();examples.forEach((e,i)=>{
      const b=el('button','example'+(selected()===i?' selected':''));b.type='button';b.dataset.example=i;b.disabled=state.compare;b.setAttribute('aria-pressed',String(selected()===i));
      const symbol=el('span','symbol');symbol.textContent=e.symbol;symbol.setAttribute('aria-hidden','true');b.append(symbol,el('b','',e.title),el('span','locator',e.loc));b.onclick=()=>place(i);cards.append(b);
    });
    annotate(host);annotate(cards);
  }
  function renderChain(){
    const o=objections[state.active],e=selected()===null?null:examples[selected()],link=currentLink();
    const parts=[{label:T.objection,body:o.claim,loc:o.loc},{label:T.example,body:e?e.body:T.noExample,loc:e?e.loc:null},{label:T.bridge,body:link?link.bridge:T.noBridge,loc:null}];
    const host=$('chain');host.replaceChildren();
    parts.forEach((p,i)=>{const box=el('div','chain-part'+(state.frame>=0&&state.frame%3===i?' active':''));box.append(el('p','label',p.label),el('p','',p.body));if(p.loc)box.append(el('small','',p.loc));host.append(box);});
    $('fit').textContent=L(link?T[link.fit]:T.noFit);$('reason').textContent=L(link?link.why:T.noBridge);$('fit').parentElement.dataset.fit=link?link.fit:'empty';
    const n=map().filter(x=>x!==null).length;
    $('placed').textContent=Lab.lang==='zh'?`已连接 ${n} / 3 组`:`${n} / 3 pairs attached`;
    const g=selected();
    if(graphic!==g){$('drawing').innerHTML=g===null?'':drawings[g];$('drawing').classList.toggle('settled',g===null);$('drawing').classList.toggle('hold',state.frame>=0&&!state.playing);graphic=g;}
    text('sceneTitle',e?e.title:T.sceneEmpty);text('sceneCaption',e?T.sceneNote:T.noBridge);
    text('play',state.playing?T.pause:state.frame>=0&&state.frame<8?T.resume:T.play);
    text('compare',state.compare?T.back:T.compare);$('compare').setAttribute('aria-pressed',String(state.compare));
    text('tryMove',state.map[1]===0?T.returnPaper:T.movePaper);$('tryMove').disabled=state.compare;
    $('redraw').disabled=g===null;
    text('playLabel',state.compare&&state.frame<0?T.compareNote:state.playing?T.running:state.frame===8?T.done:state.frame<0?T.ready:T.paused);
    $('playPosition').textContent=state.frame<0?'':`${state.frame+1} / 9`;
    annotate(host);annotate($('fit').parentElement);annotate($('sceneTitle').parentElement);
  }
  function updatePreview(){
    const host=$('preview');host.replaceChildren();host.append(el('p','',objections[state.active].claim));
    if(selected()!==null)host.append(el('p','',examples[selected()].body));
    const p=el('p','your-words');
    if($('draft').value.trim()){p.textContent=$('draft').value;p.setAttribute('data-read-live','');}else p.textContent=L(T.draftEmpty);
    host.append(p);
  }
  function renderWriting(){
    const e=selected()===null?null:examples[selected()];const host=$('writingPair');host.replaceChildren();
    host.append(el('p','locator',objections[state.active].loc),el('p','',objections[state.active].claim));
    if(e)host.append(el('p','locator',e.loc),el('p','',e.body));else host.append(el('p','',T.noExample));
    draftKey=[Lab.lang,state.active,selected()===null?'none':selected()].join(':');$('draft').value=drafts.get(draftKey)||'';
    $('draft').placeholder=L(T.draftPlaceholder);$('model').disabled=selected()===null;
    updatePreview();annotate(host);annotate($('preview'));
  }
  function render(){
    const focus=document.activeElement;
    const target=focus?.matches('#strips button')?`[data-objection="${focus.dataset.objection}"]`:focus?.matches('#examples button')?`[data-example="${focus.dataset.example}"]`:null;
    renderStrips();renderChain();renderWriting();
    if(target)document.querySelector(target)?.focus({preventScroll:true});
  }
  function advance(){
    writeDraft();state.frame=state.frame<0||state.frame>=8?0:state.frame+1;state.active=Math.floor(state.frame/3);
    if(state.frame===8)stop();render();
  }
  $('play').onclick=()=>{
    if(state.playing){stop();renderChain();return;}
    if(state.frame<0||state.frame>=8){writeDraft();state.frame=0;state.active=0;graphic=null;}
    state.playing=true;render();$('drawing').classList.remove('hold');timer=setInterval(advance,2400);
  };
  $('step').onclick=()=>{stop();advance();};
  $('tryMove').onclick=()=>{if(state.compare)return;writeDraft();state.active=state.map[1]===0?0:1;place(0);};
  $('compare').onclick=()=>{writeDraft();stop();state.compare=!state.compare;state.frame=-1;render();};
  $('reset').onclick=()=>{writeDraft();stop();Object.assign(state,{map:[0,null,null],active:0,compare:false,frame:-1});graphic=null;render();};
  $('draft').oninput=()=>{writeDraft();updatePreview();};
  $('draft').onfocus=()=>{if(state.playing){stop();renderChain();}};
  $('model').onclick=()=>{const link=currentLink();if(!link)return;$('draft').value=L(link.bridge);writeDraft();updatePreview();$('draft').focus();};
  $('clearDraft').onclick=()=>{$('draft').value='';writeDraft();updatePreview();$('draft').focus();};
  $('redraw').onclick=()=>{if(selected()===null)return;stop();graphic=null;renderChain();$('drawing').classList.remove('hold');};
  function renderScope(){const host=$('scopeOptions'),focused=document.activeElement?.matches('#scopeOptions button');host.replaceChildren();scopes.forEach((s,i)=>{const b=el('button','',s.title);b.type='button';b.dataset.scope=i;b.setAttribute('aria-pressed',String(state.scope===i));b.onclick=()=>{state.scope=i;renderScope();};host.append(b);});$('scopeResult').replaceChildren(el('b','',scopes[state.scope].tag),el('p','',scopes[state.scope].body));annotate(host);annotate($('scopeResult'));if(focused)host.querySelector(`[data-scope="${state.scope}"]`)?.focus({preventScroll:true});}
  function renderRoute(){const host=$('route');host.replaceChildren();route.forEach(r=>{const li=el('li'),head=el('div');head.append(el('b','',r.head),el('span','locator',r.loc));li.append(head,el('p','',r.body));host.append(li);});annotate(host);}
  function viewArt(detail){state.detail=detail;$('artWindow').classList.toggle('detail',detail);$('whole').setAttribute('aria-pressed',String(!detail));$('detail').setAttribute('aria-pressed',String(detail));}
  $('whole').onclick=()=>viewArt(false);$('detail').onclick=()=>viewArt(true);
  function imageFailure(){if(!$('artWindow').querySelector('p'))$('artWindow').append(el('p','image-failure',T.imageFailure));}
  $('artImage').onerror=imageFailure;
  function accessibleLabels(){document.querySelectorAll('[data-aria-en]').forEach(n=>n.setAttribute('aria-label',n.dataset[Lab.lang==='zh'?'ariaZh':'ariaEn']));document.querySelectorAll('[data-alt-en]').forEach(n=>n.alt=n.dataset[Lab.lang==='zh'?'altZh':'altEn']);const failure=$('artWindow').querySelector('.image-failure');if(failure)failure.textContent=L(T.imageFailure);}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();renderChain();}});
  // Drawing and argument share the same pause path when the desk leaves the viewport.
  const deskObserver=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting){stop();renderChain();}},{threshold:0});
  Lab.onLang(()=>{writeDraft();accessibleLabels();render();renderRoute();renderScope();});
  Lab.quiz($('quiz'),quiz,{count:8});
  ['right','nextQ','again'].forEach(key=>{for(const lang of ['en','zh'])pool.push([Lab.UI[key][lang],lang]);});
  quiz.forEach(q=>{for(const lang of ['en','zh'])pool.push([Lab.UI.wrong[lang]+q.options[q.answer][lang],lang]);});
  const quizFeedback=$('quiz').querySelector('.feedback');
  quizFeedback.setAttribute('role','status');quizFeedback.setAttribute('aria-live','polite');
  // Shared quiz counters remain live even though the shared helper omits them from recording.
  const markQuizLive=()=>$('quiz').querySelectorAll('.qtext [data-noread]').forEach(n=>n.setAttribute('data-read-live',''));
  new MutationObserver(markQuizLive).observe($('quiz').querySelector('.qtext'),{childList:true,subtree:true});markQuizLive();
  // The fixed pool includes every card, matrix explanation, scope option, and replay label.
  // Counts and learner-authored drafts are deliberately absent.
  if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(pool);
  else if(Lab.readAll)Lab.readAll(()=>pool);
  if(Lab.collectAll&&Lab.registerPool)Lab.registerPool(()=>{
    // Record composite blocks exactly as the shared reader speaks them. Only fixed
    // source notes, route text and every scene caption enter this detached inventory.
    const host=document.createElement('div');host.style.cssText='position:absolute;left:-10000px;top:0;width:600px';
    document.querySelectorAll('#route,.credit,.sources-body').forEach(n=>host.append(n.cloneNode(true)));
    [...examples,null].forEach(e=>{const figure=el('figure','scene'),caption=el('figcaption');caption.append(el('b','',e?e.title:T.sceneEmpty),el('span','',e?T.sceneNote:T.noBridge));figure.append(caption);host.append(figure);});
    document.body.append(host);try{return Lab.blockTexts(host);}finally{host.remove();}
  });
  Lab.ready(()=>{accessibleLabels();render();renderRoute();renderScope();deskObserver.observe($('workbench'));if($('artImage').complete&&!$('artImage').naturalWidth)imageFailure();});
})();
