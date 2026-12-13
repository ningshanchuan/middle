(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const bi = (en, zh) => ({ en, zh });
const L = Lab.L;
const controls = {
  pause:bi('Pause','暂停'), resume:bi('Play','播放'),
  fill:bi('Add all','全部加入'), clear:bi('Remove titles','撤下题名'),
  alt:bi('Dickinson’s handwritten opening with marks around Hope','狄金森的手稿，开头的 Hope 两边有小笔画。'),
  home:bi('Genius Classroom home','天才课堂首页'), subject:bi('English language arts','英语语言艺术'),
  en:bi('EN · English','EN · 英语'), zh:bi('中文 · Chinese','中文'),
  standard:bi('Georgia K-12.L.GC.1.41 · Chinese language arts, Grade 7, volume 1, Unit 3','佐治亚州 K-12.L.GC.1.41 · 统编语文七年级上册第三单元')
};
const notes = [
  bi('The marks frame a short poem’s title. They tell us its name without quoting a line.',
     '《暮色中的鸟》是一首短诗。英文双引号标出诗名，这里没有引用诗句。'),
  bi('The book holds many poems. Its title leans to the right. The poem keeps its quotation marks.',
     '《夜花园》是整本诗集。英文书名用斜体，诗名仍加双引号。'),
  bi('The book title gets one underline. The poem keeps its quotation marks.',
     '手写时，在诗集《夜花园》的英文书名下画一条线。诗名仍加双引号。'),
  bi('The episode takes the poem’s name. The series title is in italics because it names the whole show.',
     '这一集和短诗同名。整部剧叫《日落之后》，英文剧名用斜体。'),
  bi('The episode title keeps its quotation marks. Underline the series title by hand.',
     '单集题名仍加双引号。手写整部剧《日落之后》的英文名时，画下划线。'),
  bi('Keep the quotation marks by hand. Try the book next to see where an underline belongs.',
     '手写时，诗名仍加双引号。点一下“诗集”，看看下划线画在哪里。')
];
const rough = [
  bi('Every word starts with a small letter. Tap Show capitals to see which three change.',
     '草稿里每个词都以小写字母开头。点“标出大写”，看哪三个词变了。'),
  bi('“A” comes first. “Bird” and “Dusk” are nouns. The preposition “at” stays lowercase.',
     'A 在开头。Bird 和 Dusk 是名词。这三个词的首字母大写。中间的介词 at 仍小写。')
];
const credits = [
  { role:bi('Poem · 314','短诗 · 314'), name:'“Hope” is the thing with feathers -', plain:'this poem by Emily Dickinson', title:'“‘Hope’ is the thing with feathers -” (314)',
    reason:bi('The poet’s first line supplies the title. Keep the dash inside and the number outside.',
      '首行就是这里的诗名。短横留在引号内，编号放在外面。') },
  { role:bi('Collection','诗集'), name:'The Poems of Emily Dickinson', plain:'a poetry collection',
    reason:bi('The words after “Source:” identify the book. “Edited by” names the editor.',
      '出处说明中 Source 后面是诗集名。edited by 引出的是编者。') },
  { role:bi('Segment','节目选段'), name:'“Hope” is the thing with feathers', plain:'the filmed reading', title:'“‘Hope’ is the thing with feathers”',
    reason:bi('The film credit has no final dash. This selection gets quotation marks within the special.',
      '影片介绍里的选段名末尾没有短横。它是节目的一部分，题名加双引号。') },
  { role:bi('TV special','特别节目'), name:'A Child’s Garden of Poetry', plain:'a TV special',
    reason:bi('This title covers the entire special, including readings of several poems.',
      '这个名称指整部特别节目。节目里有好几首诗的朗诵。') }
];
const feedback = {
  start:bi('The draft mentions four works. Adding their names helps a reader find each one.',
    '草稿提到四个对象。添上各自的题名，读者就能找到它们。'),
  remove:bi('The general wording is back. A reader now has one fewer title to search for.',
    '这里又换成了泛称。读者能用来查找的题名少了一个。'),
  finish:bi('Each work now has a name. Compare the last mark in the poem and segment titles.',
    '四个题名都齐了。对比一下诗名和选段名末尾的标点。'),
  print:bi('Whole works use italics in print. Short selections keep their quotation marks.',
    '印刷时，整部作品的题名用斜体。短篇题名仍加引号。'),
  hand:bi('One underline replaces italics for a whole work. Short selections keep their quotation marks.',
    '手写时，整部作品的题名用一条下划线代替斜体。短篇题名仍加引号。'),
  noWhole:bi('Add the collection or TV special to see how a whole title changes.',
    '加入诗集或特别节目的题名，就能看到整部作品的题名格式如何变化。'),
  boundary:bi('The highlighted words end at “soul.” The dashed line marks the reviewer’s idea. Change that idea and watch the quotation stay fixed.',
    '底纹标出的引文到 soul 为止。虚线标出评论者的理解。换一种解读，原话仍然不变。'),
  quotation:bi('The words inside the marks come from line two. The rest of the sentence gives one reader’s view.',
    '第二句引号里的词出自原诗第二行。句中其余文字表达了读者的感受。')
};
const opinions = [
  ['makes hope feel close enough to touch.', '“栖息在心灵里”让我觉得希望近得仿佛伸手可及。'],
  ['makes me picture a bird resting after a storm.', '“栖息在心灵里”让我想到一只在风雨过后歇脚的鸟。']
];
const draft = { mask:0, opinion:0, trace:false, hand:false, note:'start' };
let stop=0, sceneHand=false, capital=1, view=0, timer=0, playing=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const press=(nodes,key,value)=> $$(nodes).forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset[key])===Number(value))));
const whole=(name,pen)=>pen?'<u>'+name+'</u>':'<i>'+name+'</i>';
function model(at,pen,lang){
  const part='<span class="part">“A Bird at Dusk”</span>';
  const sample=[
    'I read '+part+' at sunset.',
    'I found '+part+' in '+whole('The Night Garden',pen)+'.',
    'I watched the episode '+part+' in '+whole('After Sunset',pen)+'.'
  ][at];
  const gloss=['日落时，我读了《暮色中的鸟》。','我在《夜花园》里读到了《暮色中的鸟》。','我看了《日落之后》里名叫《暮色中的鸟》的一集。'][at];
  return '<p class="example" lang="en">'+sample+'</p>'+(lang==='zh'?'<p>'+gloss+'</p>':'')+
    '<p>'+notes[at===0?(pen?5:0):2*at-1+Number(pen)][lang]+'</p>';
}
function drawScene(){
  $('.scene').dataset.stop=stop;
  $('.scene').classList.toggle('hand',sceneHand);
  press('.stops button','stop',stop);
  press('.hero [data-hand]','hand',sceneHand);
  $('#model').classList.toggle('hand',sceneHand);
  $('#model').setAttribute('aria-live',playing?'off':'polite');
  $('#model').innerHTML=model(stop,sceneHand,Lab.lang);
  $('#pause').textContent=L(playing?controls.pause:controls.resume);
  $('.scene').classList.toggle('paused',!playing);
}
// A direct selection lands the bird immediately. Pause alone freezes the flight.
function land(){
  $('.songbird').getAnimations?.({subtree:true}).forEach(anim=>anim.finish());
}
function play(on){
  window.clearTimeout(timer);
  playing=on;
  drawScene();
  if(on && !document.hidden) timer=window.setTimeout(()=>{
    if (stop===2) play(false);
    else {stop++;play(true);}
  },5600);
}
function replay(){
  stop=0;
  sceneHand=false;
  $('.songbird').getAnimations?.({subtree:true}).forEach(anim=>{anim.currentTime=0;});
  play(true);
}
function drawCase(){
  press('[data-case]','case',capital);
  $('#case-name').innerHTML=capital?'<b>A</b> <b>B</b>ird at <b>D</b>usk':'a bird at dusk';
  $('#case-note').textContent=L(rough[capital]);
}
function magnify(){
  $('#viewer').dataset.view=view;
  press('button[data-view]','view',view);
}
const count=mask=>credits.filter((_,i)=>mask&(1<<i)).length;
function progress(mask,lang){
  const n=count(mask);
  return (n===4?'★ ':'')+ (lang==='zh'?'已加题名 '+n+' / 4':n+' / 4 titles');
}
function sentences({mask,opinion,trace,hand},lang,flash){
  const named=i=>mask&(1<<i);
  const ref=i=>{
    const c=credits[i];
    const style=named(i)?(c.title?'part':'whole'):'generic';
    return '<span class="'+style+(flash===i?' new':'')+'">'+(named(i)?c.title||whole(c.name,hand):c.plain)+'</span>';
  };
  const lines=[
    'I found '+ref(0)+' in '+ref(1)+'.',
    'The phrase <span class="'+(trace?'lit':'')+'">“perches in the soul”</span> <span class="'+(trace?'opinion':'')+'">'+opinions[opinion][0]+'</span>',
    'Rachel signs the poem in '+ref(2)+' from '+ref(3)+'.'
  ];
  const gloss=[
    '我在'+(named(1)?'《艾米莉·狄金森诗集》':'一本诗集')+'里读到了'+(named(0)?'《“希望”是长着羽毛的东西》（编号 314）。':'狄金森的这首诗。'),
    opinions[opinion][1],
    '蕾切尔用手语演绎了'+(named(3)?'《儿童诗园》':'一部电视特别节目')+'中的'+(named(2)?'《“希望”是长着羽毛的东西》片段。':'这段朗诵。')
  ];
  return lines.map((s,i)=>'<p class="sentence" lang="en">'+s+'</p>'+(lang==='zh'?'<p class="gloss">'+gloss[i]+'</p>':''));
}
function drawReview(flash){
  $$('.ticket').forEach((b,i)=>{
    const added=Boolean(draft.mask&(1<<i));
    b.setAttribute('aria-pressed',String(added));
    b.setAttribute('aria-label',L(credits[i].role)+' '+credits[i].name);
    b.querySelector('small').textContent=L(credits[i].role);
    b.querySelector('.symbol').textContent=added?'✓':'+';
    b.draggable=!added;
  });
  press('.proof [data-hand]','hand',draft.hand);
  $('#paper').classList.toggle('hand',draft.hand);
  const lines=sentences(draft,Lab.lang,flash);
  $('#paper').innerHTML=lines.join('');
  const excerpt=$('#excerpt');
  if(excerpt.dataset.state!==[Lab.lang,draft.trace,draft.opinion].join()){
    excerpt.dataset.state=[Lab.lang,draft.trace,draft.opinion].join();
    excerpt.innerHTML=lines[1];
  }
  $('#progress').textContent=progress(draft.mask,Lab.lang);
  $('#all').textContent=L(draft.mask===15?controls.clear:controls.fill);
  $('#cause').textContent=L(typeof draft.note==='number'?credits[draft.note].reason:feedback[draft.note]);
  $('#boundary').setAttribute('aria-pressed',String(draft.trace));
  $('.source-line span').classList.toggle('lit',draft.trace);
  $('#explain').textContent=L(draft.trace?feedback.boundary:feedback.quotation);
}
function change(i){
  draft.mask^=1<<i;
  draft.note=draft.mask===15?'finish':(draft.mask&(1<<i)?i:'remove');
  drawReview(i);
}
function wire(){
  $$('.stops button').forEach((b,i)=>b.onclick=()=>{stop=i;land();play(false);});
  $('#pause').onclick=()=>{if(!playing&&stop===2)replay();else play(!playing);};
  $('#replay').onclick=replay;
  document.addEventListener('visibilitychange',()=>{if(playing)play(true);});
  reduced.addEventListener('change',()=>{if(reduced.matches)play(false);});
  $$('.hero [data-hand]').forEach(b=>b.onclick=()=>{
    sceneHand=b.dataset.hand==='1';
    land();play(false);
  });
  $$('.proof [data-hand]').forEach(b=>b.onclick=()=>{
    draft.hand=b.dataset.hand==='1';
    draft.note=draft.mask&10?(draft.hand?'hand':'print'):'noWhole';
    drawReview();
  });
  $$('[data-case]').forEach((b,i)=>b.onclick=()=>{capital=i;drawCase();});
  $$('button[data-view]').forEach((b,i)=>b.onclick=()=>{view=i;magnify();});
  const paper=$('#paper');
  let moving=null;
  function cancel(){moving=null;paper.classList.remove('over');}
  credits.forEach((c,i)=>{
    const b=document.createElement('button');
    b.className='ticket';
    b.innerHTML='<small></small><strong lang="en">'+c.name+'</strong><span aria-hidden="true" class="symbol"></span>';
    b.onclick=()=>change(i);
    b.ondragstart=e=>{
      if (!e.dataTransfer || draft.mask&(1<<i)){e.preventDefault();return;}
      e.dataTransfer.setData('text/plain',c.name);
      e.dataTransfer.effectAllowed='copy';
      moving=i;
    };
    b.ondragend=cancel;
    $('#cards').append(b);
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cancel();});
  window.addEventListener('blur',cancel);
  paper.ondragover=e=>{if(moving!==null){e.preventDefault();paper.classList.add('over');e.dataTransfer.dropEffect='copy';}};
  paper.ondragleave=e=>{if(!paper.contains(e.relatedTarget))paper.classList.remove('over');};
  paper.ondrop=e=>{
    e.preventDefault();
    if(moving!==null && !(draft.mask&(1<<moving)))change(moving);
    cancel();
  };
  $('#boundary').onclick=()=>{draft.trace=!draft.trace;drawReview();};
  $('#voice').onclick=()=>{draft.opinion=1-draft.opinion;drawReview();};
  $('#all').onclick=()=>{
    draft.mask=draft.mask===15?0:15;
    draft.note=draft.mask?'finish':'start';
    drawReview();
  };
  $('#reset').onclick=()=>{
    cancel();
    Object.assign(draft,{mask:0,opinion:0,trace:false,hand:false,note:'start'});
    drawReview();
  };
  const poster=$('.movie img');
  poster.addEventListener('error',()=>poster.hidden=true);
  if(poster.complete && !poster.naturalWidth)poster.hidden=true;
}

const quiz=[
  {
    q:bi('A short poem called Morning Fog appears in a book. How should you write its title?',
      '短诗 Morning Fog 收在一本书里。英文短评里怎样写诗名？'),
    options:[bi('“Morning Fog”','“Morning Fog”（双引号）'),bi('Morning Fog in italics','Morning Fog 用斜体'),bi('morning fog without marks','morning fog 不加标点')],
    answer:0,explain:bi('Use quotation marks for a short poem. Both words in this title are main words.',
      '短诗题名加双引号。这里两个词都是主要词，首字母都大写。')
  },{
    q:bi('A poetry site says “from The Blue Hill, edited by Ana Ruiz.” Which is the book?',
      '诗歌网站注明“from The Blue Hill, edited by Ana Ruiz”。哪个是书名？'),
    options:[bi('Ana Ruiz','Ana Ruiz'),bi('The Blue Hill','The Blue Hill'),bi('The name of the website','网站名称')],
    answer:1,explain:bi('Here, “from” introduces the collection. Ana Ruiz edited it. The website hosts a copy.',
      '这里 from 引出诗集名。安娜·鲁伊斯是编者。网站刊登了这首诗。')
  },{
    q:bi('You are typing about the whole collection. Which style fits The Blue Hill?',
      '打字介绍整本诗集 The Blue Hill 时，书名用什么格式？'),
    options:[bi('Double quotation marks','双引号'),bi('Italics plus an underline','斜体再加下划线'),bi('Italics alone','只用斜体')],
    answer:2,explain:bi('The collection stands on its own. Italics mark its title in print.',
      '诗集是独立成书的作品。印刷体书名用斜体。')
  },{
    q:bi('You are writing a review by hand. What can replace italics for a book title?',
      '手写英文短评时，书名可以用什么代替斜体？'),
    options:[bi('One underline beneath the title','在整个书名下画一条线'),bi('Marks around every word','给每个词加引号'),bi('All capital letters','全部用大写字母')],
    answer:0,explain:bi('One line under the whole book title does the job. Keep quotation marks around the poem title.',
      '在整个书名下画一条线即可。短诗题名仍保留引号。')
  },{
    q:bi('Choose title case for an invented episode called a walk in the woods.',
      '虚构的单集标题 a walk in the woods 应怎样使用大写字母？'),
    options:[bi('A Walk In The Woods','A Walk In The Woods'),bi('A Walk in the Woods','A Walk in the Woods'),bi('a Walk in the Woods','a Walk in the Woods')],
    answer:1,explain:bi('Capitalize the first word “A” and the nouns “Walk” and “Woods.” Keep “in” and “the” lowercase here.',
      '开头的 A 和名词 Walk、Woods 首字母大写。中间的介词 in 和冠词 the 小写。')
  },{
    q:bi('“First Snow” is one episode of the series City Seasons. Which title takes italics in print?',
      '“First Snow” 是系列剧 City Seasons 中的一集。哪个题名在印刷时用斜体？'),
    options:[bi('First Snow','First Snow'),bi('Both titles','两个都用'),bi('City Seasons','City Seasons')],
    answer:2,explain:bi('City Seasons names the whole series. Use quotation marks around the episode title “First Snow.”',
      'City Seasons 指整部剧。单集题名 First Snow 用双引号。')
  },{
    q:bi('A reviewer writes that “perches in the soul” makes hope feel close. Where do Dickinson’s words end?',
      '短评中写道，“perches in the soul” makes hope feel close（让人觉得希望就在身边）。原诗的引文到哪个词结束？'),
    options:[bi('soul','soul'),bi('close','close'),bi('hope','hope')],
    answer:0,explain:bi('The closing quotation mark follows soul. The feeling of closeness is the reviewer’s interpretation.',
      '后引号紧跟在 soul 后面。“希望很近”是评论者的感受。')
  },{
    q:bi('What should an editor keep when using Dickinson’s opening line as the poem title?',
      '用狄金森的首行作诗名时，编辑应保留什么？'),
    options:[bi('The film title’s ending without the dash','照影片题名去掉短横'),bi('The source’s lowercase words and final dash','原文的小写词和末尾短横'),bi('A capital letter on every word, like a headline','像新闻标题那样每个词都大写开头')],
    answer:1,explain:bi('Follow the printed first line. Keep the marks around Hope, the lowercase words and the final dash.',
      '照录所用版本的第一行。保留 Hope 两边的引号、小写的词和末尾的短横。')
  }
];

// Spoken titles can sound identical when punctuation and case are silent.
const spokenOptions={
  '“Morning Fog”':bi('Morning Fog in double quotation marks','Morning Fog，双引号'),
  'A Walk In The Woods':bi('A Walk In The Woods, every word capitalized','A Walk In The Woods，每个词的首字母都大写'),
  'A Walk in the Woods':bi('A Walk in the Woods, only in and the lowercase','A Walk in the Woods，只有 in 和 the 小写'),
  'a Walk in the Woods':bi('a Walk in the Woods, only Walk and Woods capitalized','a Walk in the Woods，只有 Walk 和 Woods 的首字母大写')
};
function labelOptions(){
  $$('#quiz .opt').forEach(b=>{
    const text=b.textContent;
    if(spokenOptions[text])b.setAttribute('aria-label',L(spokenOptions[text]));
    else if(Lab.lang==='zh' && /^[A-Za-z ]+$/.test(text))b.setAttribute('aria-label','选项 '+text);
  });
}

// Collect authored text in both languages. Keep the English specimens in English.
// The shared reader handles the displayed blocks and the shuffled quiz as well.
function recordings(){
  const rows=new Map();
  function add(str,lang){
    if(!str)return;
    const value=str.replace(/[\p{Extended_Pictographic}\uFE0F▶◀]/gu,' ').replace(/\s+/g,' ').trim();
    if(!value)return;
    // Match the shared reader for bilingual blocks that include a long English title.
    const han=(value.match(/\p{Script=Han}/gu)||[]).length;
    const latin=(value.match(/[a-z]/gi)||[]).length;
    const voice=han && han*3>=latin?'zh':latin?'en':lang;
    rows.set(voice+'|'+value,[value,voice]);
  }
  const box=document.createElement('div');
  function blocks(html,lang){
    box.innerHTML=html;
    box.querySelectorAll('p').forEach(p=>add(p.textContent,lang));
  }
  for(const lang of ['en','zh']){
    for(const pair of [...Object.values(controls),...Object.values(spokenOptions),...notes,...rough,...Object.values(feedback),Lab.UI.right,Lab.UI.again,Lab.UI.nextQ]){
      add(pair[lang],lang);
    }
    for(const c of credits){
      add(c.role[lang],lang);add(c.name,'en');add(c.reason[lang],lang);
      add(c.role[lang]+' '+c.name,lang);
    }
    for(let i=0;i<3;i++)for(const pen of [true,false])blocks(model(i,pen,lang),lang);
    for(let mask=0;mask<16;mask++){
      for(const opinion of [0,1])blocks(sentences({mask,opinion},lang).join(''),lang);
    }
    for(const q of quiz){
      for(const pair of [q.q,...q.options,q.explain])add(pair[lang],lang);
      add(Lab.UI.wrong[lang]+q.options[q.answer][lang],lang);
    }
  }
  add('That perches in the soul -','en');
  add('a bird at dusk','en');
  add('A Bird at Dusk','en');
  $$('[data-zh]').forEach(n=>{
    const copy=n.cloneNode(true);
    copy.querySelectorAll('rt,rp,.py').forEach(el=>el.remove());
    add(n.dataset.en??copy.textContent,'en');add(n.dataset.zh,'zh');
  });
  $$('[data-nav]').forEach(n=>{add(n.dataset.nav,'en');add(n.dataset.navZh,'zh');});
  $$('.specimen,.print strong,.print small,.title-sample').forEach(n=>add(n.textContent,'en'));
  // The reader also treats a caption and its linked credit as combined blocks.
  if(Lab.readUnits) $$('figcaption,.credit').forEach(n=>{
    const u=Lab.readUnits(n);
    if(u)u.parts.forEach(t=>add(t,u.lang));
  });
  return [...rows.values()];
}
Lab.ready(()=>{
  wire();
  const footer=$('.lab-footer p');
  if(footer){
    footer.dataset.zh=controls.standard.zh;
    footer.dataset.en=controls.standard.en;
    footer.textContent=L(controls.standard);
  }
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .qtext').tabIndex=-1;
  $('#quiz .explain').id='why';
  $('#quiz .qnext').setAttribute('aria-describedby','why');
  $('#quiz').addEventListener('click',e=>{
    if(e.target.closest('.opt'))$('#quiz .qnext').focus({preventScroll:e.detail>0});
    if(e.target.closest('.qnext')){
      labelOptions();
      $('#quiz .qtext').focus();
    }
  });
  if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(recordings);
  else if(Lab.readAll) Lab.readAll(recordings);
  Lab.onLang(()=>{
    const label=(selector,pair)=>$(selector)?.setAttribute('aria-label',L(pair));
    label('.lab-nav .home',controls.home);
    label('.lab-nav .crumb a',controls.subject);
    label('.lab-nav [data-lang="en"]',controls.en);
    label('.lab-nav [data-lang="zh"]',controls.zh);
    labelOptions();
    $('#viewer img').alt=L(controls.alt);
    drawScene();drawCase();magnify();drawReview();
  });
  play(!reduced.matches);
});
})();
