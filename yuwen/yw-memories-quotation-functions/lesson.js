(() => {
'use strict';
const fixed = [];
const T = (en,zh) => { const p={en,zh}; fixed.push(p); return p; };
const $ = s => document.querySelector(s);
const labels = {
 pageTitle:T('Quoted Poetry in Lingering Memories','《往事依依》中引用的诗句有什么作用'),
 textbook:T('Textbook: PEP Chinese, Grade 7, Volume 1, Unit 3, pages 53–55; revised for the 2022 curriculum standards.','教材：人教版统编语文七年级上册第三单元，第53—55页。据2022年版课程标准修订。'),
 versions:[T('Quotation','原引文'),T('Paraphrase','换成白话'),T('Omit','删去引文')],
 samples:T('Poem samples','选择诗句'), version:T('Quotation version','选择引文版本'),
 garden:T('Illustrated garden showing details retained by this version','花园示意图：显示当前版本保留的细节'),
 phrases:T('Phrases from the original poem','原诗词语'), episodes:T('Select two memories; a third replaces the earlier selection','选择两件往事；第三件会替换较早选中的一件'),
 quoted:T('Quoted classical line','古诗原句'), invented:T('Lesson paraphrase · Invented replacement','本页白话改写 · 拟写替换句'), omitted:T('Quotation omitted','引文已删去'),
 quoteNote:T('Exact classical wording retained','古诗措辞原样保留'),
 blank:T('〔Line omitted〕','〔已删去〕'), noSource:T('No quoted line in this version','这一版没有引文'),
 translation:T('Teaching translation','本页教学直译'), replaceSource:T('Written for this comparison','为本次比较拟写'),
 pause:T('Pause motion','暂停动效'), play:T('Play motion','播放动效'),
 reduced:T('Reduced motion enabled','已启用减少动态效果'),
 read:T('Read this version','朗读这一版'), stop:T('Stop reading','停止朗读'),
 unavailable:T('Read-aloud is unavailable. The full text remains visible.','当前无法朗读，仍可阅读全部文字。'),
 literal:T('Exact wording','原诗措辞'), meaning:T('Selected scene detail','所选景物细节'), source:T('Attribution on the book page','书页上的出处'),
 exactYes:T('Seven characters quoted unchanged.','七个汉字原样引用。'), exactNo:T('No direct quotation.','没有直接引用原诗。'),
 authorYes:T('Poet and title are shown.','显示诗人和篇名。'), authorNo:T('Marked as lesson writing.','标为本页拟写。'), authorGone:T('No quotation to attribute.','已没有需要署名的引文。'),
 noDetail:T('This inserted example is absent. The surrounding summary remains.','这一处具体例证已删去，周围概述仍保留。'),
 pairHint:T('Choose another episode to replace the earlier selection.','点选另一件往事，替换较早选中的一件。'),
 pairSelected:T('This episode is already shown. Choose an unselected episode to change the pair.','这件往事已显示。点选未选中的往事，就能更换组合。')
};
const lines = [
 { tab:T('Spring colors','春天的颜色'), quote:T('Ten thousand purples, a thousand reds: all are spring.','万紫千红总是春'),
   poet:T('Zhu Xi · “Spring Day” · Song dynasty','朱熹《春日》· 宋'),
   paraphrase:T('The spring flowers looked lovely.','春天的花很好看。'),
   before:T('Reading the Thousand Poets anthology, young Yu Yi encountered spring scenes. One remembered line is:','少年于漪读《千家诗》，接触到春景。其中一句是：'),
   after:T('Years later, she includes it in her recollection of reading.','多年后，她把它写进读诗的回忆。'),
   feedback:[T('The colors remain specific. The preserved line is an example of language she remembered.','花色仍然具体。保留下来的原句，也是她记住的语言的例证。'),T('Spring flowers remain. The named colors and the original phrasing have gone.','春花的意思还在。具体花色与原诗措辞已经省去。'),T('The summary still names spring scenes. This example of the remembered poetry has disappeared.','概述仍提到春景。这条记忆中诗句的例证已删去。')],
   detail:[T('Purple and red flowers; the season is spring.','紫、红的花色；季节是春天。'),T('Spring flowers, without named colors.','保留春花，未写明颜色。')],
   phrases:[{term:T('“Ten thousand purples, a thousand reds”','“万紫千红”'),word:'万紫千红',note:T('The paired colors suggest abundant flowers. The numbers express variety, not a counted total.','两种颜色写出花色繁多。“万”“千”表示数量多，不能据此数花。')},{term:T('“All are spring”','“总是春”'),word:'总是春',note:T('The line gathers the colors into a spring scene. Its wording carries delight.','这几个字把花色归入春景，措辞中含有欣喜。')}],
   work:'春日'
 },
 { tab:T('Flying petals','飞舞的花瓣'), quote:T('Nowhere in the spring city are flowers not flying.','春城无处不飞花'),
   poet:T('Han Hong · “Cold Food Festival” · Tang dynasty','韩翃《寒食》· 唐'),
   paraphrase:T('The city was beautiful in spring.','春天的城里景色很好。'),
   before:T('The anthology gave young Yu Yi many ways to picture spring. One remembered line is:','《千家诗》使少年于漪接触到多种春景。其中一句是：'),
   after:T('She selects this line when recalling the pleasure of reading poems.','回忆读诗的乐趣时，她选入了这句诗。'),
   feedback:[T('“Flying” keeps the movement. “Nowhere…not” makes the flowers seem widespread.','“飞”保留了动感。“无处不”写出飞花遍布城中的景象。'),T('The city and season remain. The moving flowers and their spread are missing.','城市与季节还在。飞花的动感和分布范围已省去。'),T('The reading episode remains in summary. The reader loses this particular image of spring.','概述仍保留读诗的经历，读者却看不到这幅具体春景了。')],
   detail:[T('Flying flowers throughout the spring city.','春日城中处处飞花。'),T('A spring city, without flying flowers.','保留春天的城市，未写飞花。')],
   phrases:[{term:T('“Flying flowers”','“飞花”'),word:'飞花',note:T('“Flying” adds movement. The moving petals illustrate that verb, without reconstructing the actual city.','“飞”写出动感。飘动的花瓣只示意这个动词，不能还原真实城景。')},{term:T('“Nowhere…not”','“无处不”'),word:'无处不',note:T('This expression means everywhere. The whole poem has a festival setting; this excerpt alone cannot explain every part.','“无处不”就是处处。全诗还写寒食节情景，仅凭这一句不能解释全诗。')}],
   work:'寒食'
 },
 { tab:T('Summer shade','夏日的树荫'), quote:T('Green trees, deep shade; the summer day is long.','绿树阴浓夏日长'),
   poet:T('Gao Pian · “Summer Day at a Mountain Pavilion” · Tang dynasty','高骈《山亭夏日》· 唐'),
   paraphrase:T('The summer scenery was pleasant.','夏天的景色很宜人。'),
   before:T('Yu Yi also recalls summer lines from the anthology. One remembered line is:','于漪也回忆了《千家诗》中的夏景。其中一句是：'),
   after:T('It helps explain the scenes that reading brought into her childhood.','它使少年读诗时接触的景象更加具体。'),
   feedback:[T('Green trees, dense shade and a long day give the summer scene specific features.','绿树、浓荫和长日，使夏景有了具体特征。'),T('The pleasant summer remains. The trees, shade and length of day have gone.','仍说夏景宜人，绿树、浓荫与长日却省去了。'),T('Summer remains in the surrounding summary. This concrete poetic example is missing.','前后概述仍提到夏天，具体的诗句例证已删去。')],
   detail:[T('Green trees, deep shade and a long summer day.','绿树、浓荫和夏日长昼。'),T('Pleasant summer, without named features.','保留夏景宜人，未写具体景物。')],
   phrases:[{term:T('“Deep shade”','“阴浓”'),word:'阴浓',note:T('Dense shade makes the summer scene visible. The darker patch illustrates the phrase, not measured light levels.','浓密的树荫使夏景可感。深色区域只示意词义，不表示实测光照。')},{term:T('“The summer day is long”','“夏日长”'),word:'夏日长',note:T('The phrase adds a sense of time. The illustration cannot tell us a date or a day length.','这几个字增添了时间感。不能从插图推算具体日期或昼长。')}],
   work:'山亭夏日'
 }
];
const episodes = [
 {icon:'▧',title:T('Looking at pictures','看画与插图'),body:T('She imagines entering a landscape painting. Familiar scenery also helps her picture scenes in Water Margin.','她凝视山水画，也借熟悉的风景想象《水浒传》中的场景。'),effect:T('Pictures and reading encourage visual imagination.','画面和阅读带来形象的想象。')},
 {icon:'❀',title:T('Reading the anthology','读《千家诗》'),body:T('Remembered lines describe seasons and colors. She recalls the pleasure they gave her.','记得的诗句写出四时风光和颜色，她回忆读诗带来的乐趣。'),effect:T('Quoted examples make that pleasure concrete.','引用诗句，使读诗的乐趣有了具体例证。')},
 {icon:'◌',title:T('Hearing Xin Qiji’s ci','听老师诵辛词'),body:T('A teacher recites Xin Qiji’s “Nanxiangzi: Thoughts at Beigu Pavilion, Jingkou” with strong feeling. Ci is a poetic form written to established tune patterns.','老师满怀感情地朗诵辛弃疾《南乡子·登京口北固亭有怀》。词是依照词牌格律填写的诗歌体裁。'),effect:T('The recitation stirs the students’ love of their country.','老师的朗诵引起学生的爱国情感。')},
 {icon:'▤',title:T('Hearing “Returning South”','听老师诵《南归》'),body:T('A substitute teacher reads verse from Tian Han’s play Returning South. Yu Yi remembers being moved.','代课老师朗诵田汉剧作《南归》中的诗句。于漪记得自己深受感动。'),effect:T('The episode encourages her interest in new literature.','这次听课促使她对新文学更有兴趣。')}
];
const quiz = [
 {q:T('Who wrote the memoir Lingering Memories?','《往事依依》的作者是谁？'),options:[T('Zhu Xi','朱熹'),T('Yu Yi','于漪'),T('Gao Pian','高骈')],answer:1,explain:T('Yu Yi wrote the memoir. The quoted classical lines belong to other writers.','于漪写下回忆性文章。引用的古诗出自其他作者。')},
 {q:T('Who wrote the line “万紫千红总是春”?','“万紫千红总是春”出自谁的作品？'),options:[T('Yu Yi’s own childhood poem','于漪自己写的童年诗'),T('Tian Han’s play Returning South','田汉的剧作《南归》'),T('Zhu Xi’s “Spring Day”','朱熹《春日》')],answer:2,explain:T('Yu Yi quotes a line from Zhu Xi. Quoting it does not change its authorship.','于漪引用了朱熹的诗。引用不会改变原诗的作者。')},
 {q:T('What does this desk’s spring paraphrase lose?','编辑台的春花白话版省去了什么？'),options:[T('The specific purple and red colors','紫、红的具体花色'),T('Every mention of spring','所有春天的信息'),T('The entire surrounding episode','前后整段读诗经历')],answer:0,explain:T('“Spring flowers” remains. The specific colors and exact poetic wording disappear.','白话版保留“春天的花”，省去了具体颜色和原诗措辞。')},
 {q:T('Which note explains a function with textual evidence?','哪条批注用具体词语解释了引文作用？'),options:[T('The quotation is wonderful.','引用非常精彩。'),T('The writer likes poetry very much.','作者很喜欢诗。'),T('“Flying” adds movement to the spring scene she remembers reading.','“飞”给她读过的春景增添动感。')],answer:2,explain:T('It names a word, describes its effect and connects it to the reading memory.','这条批注指出词语、表达效果，并联系读诗的回忆。')},
 {q:T('Which detail connects anthology reading with the recalled poetry lesson?','读《千家诗》与听老师诵词，有什么联系？'),options:[T('Both occurred on the same recorded day.','都有记载为同一天。'),T('Literature leaves lasting impressions on young Yu Yi.','文学给少年于漪留下长久印象。'),T('Every quoted line describes flowers.','所有引文都写花。')],answer:1,explain:T('Different episodes support the influence of literature and teaching. Their exact dates are not given here.','不同往事共同表现文学与老师的影响。本页没有给出它们的准确日期。')},
 {q:T('How should an invented paraphrase be presented?','本页拟写的白话替换句应该怎样标示？'),options:[T('Label it as a lesson paraphrase.','标为本页白话改写。'),T('Call it Yu Yi’s exact sentence.','称为于漪的原话。'),T('Attribute it to the original poet.','署上原诗作者的名字。')],answer:0,explain:T('A paraphrase uses new wording. A clear label prevents confusion with the quoted source.','转述用了新措辞。清楚标示，才能避免和原引文混淆。')},
 {q:T('What can the garden illustration establish?','花园插图能说明什么？'),options:[T('The exact view outside Yu Yi’s window','于漪窗外的准确景色'),T('A counted total of flowers in the poem','诗中花朵的实测数量'),T('Selected details suggested by the words','词语提示的部分景物细节')],answer:2,explain:T('It is an original word-based diagram. It gives no historical reconstruction or measurements.','插图根据词语绘制，不能还原历史场景，也不提供测量数据。')},
 {q:T('What should follow a short translated quotation in an English explanation?','用英语分析中文短引文，引用和翻译之后应接着写什么？'),options:[T('A claim that all sounds are preserved','声称译文保留了全部声音效果'),T('Its specific effect in the remembered reading episode','它在读诗回忆中的具体作用'),T('An unrelated summary of the poet’s life','与此无关的诗人生平概述')],answer:1,explain:T('Explain how the wording supports the memoir’s purpose. Translation alone does not explain function.','要说明具体措辞怎样支持文章中心。仅有翻译，还没有解释引用的作用。')}
];
// Build every fixed comparison text once; numerical readouts never enter this pool.
const surrounds = lines.map(d => labels.versions.map((_,v) => T(
 d.before.en+' '+(v===0?'“'+d.quote.en+'”':v===1?d.paraphrase.en:labels.blank.en)+' '+d.after.en,
 d.before.zh+' '+(v===0?'“'+d.quote.zh+'”':v===1?d.paraphrase.zh:labels.blank.zh)+' '+d.after.zh)));
let sample=0, mode=0, phrase=0, pair=[1,2], compare=false;
let moving=!matchMedia('(prefers-reduced-motion: reduce)').matches, speaking=false, speechRun=0, inView=true;
const L = p => Lab.L(p);
const set = (selector,p) => { const el=$(selector); el.textContent=L(p); el.dataset.en=p.en; el.dataset.zh=p.zh; };
function makeButton(label,fn){const b=document.createElement('button');b.type='button';b.textContent=L(label);b.addEventListener('click',fn);return b;}
function stopSpeech(){speechRun++;speaking=false;Lab.stopSpeech();set('#listen',labels.read);set('#audioStatus',{en:'',zh:''});}
function markPhrase(el,text,word){
 const i=text.indexOf(word);el.replaceChildren();
 if(i<0){el.textContent=text;return;}
 const mark=document.createElement('mark');mark.textContent=word;
 el.append(document.createTextNode(text.slice(0,i)),mark,document.createTextNode(text.slice(i+word.length)));
}
function render(){
 const d=lines[sample];
 $('#samples').replaceChildren(...lines.map((item,i)=>{const b=makeButton(item.tab,()=>{stopSpeech();sample=i;phrase=0;render();$('#samples').children[i].focus({preventScroll:true});});b.setAttribute('aria-pressed',String(i===sample));return b;}));
 [...$('#versions').children].forEach((b,i)=>{b.textContent=L(labels.versions[i]);b.setAttribute('aria-pressed',String(i===mode));});
 set('#before',d.before);set('#after',d.after);
 const insert=$('#insert');
 insert.replaceChildren();
 const text=mode===0?'“'+L(d.quote)+'”':mode===1?L(d.paraphrase):L(labels.blank);
 if(mode===0&&Lab.lang==='zh'){
   markPhrase(insert,text,d.phrases[phrase].word);
 }else insert.textContent=text;
 delete insert.dataset.en;delete insert.dataset.zh;
 set('#bookLabel',mode===0?labels.quoted:mode===1?labels.invented:labels.omitted);
 set('#bookLine',mode===0?d.quote:mode===1?d.paraphrase:labels.blank);
 // In English mode, the Chinese original remains available beside its teaching translation.
 if(mode===0) {
   markPhrase($('#bookLine'),d.quote.zh,d.phrases[phrase].word);$('#bookLine').lang='zh-CN';
   $('#bookLine').dataset.readStyle='verse';$('#bookLine').dataset.work=d.work;
   delete $('#bookLine').dataset.en;delete $('#bookLine').dataset.zh;
 }else {$('#bookLine').removeAttribute('lang');delete $('#bookLine').dataset.readStyle;delete $('#bookLine').dataset.work;}
 set('#bookSource',mode===0?d.poet:mode===1?labels.replaceSource:labels.noSource);
 set('#translation',mode===0?translations[sample]:mode===1?labels.invented:labels.omitted);
 set('#versionLabel',mode===0?labels.quoteNote:mode===1?labels.invented:labels.omitted);
 set('#consequence',d.feedback[mode]);
 const scene=mode<2?d.detail[mode]:labels.noDetail;
 set('#sceneNote',scene);
 $('.book-figure figcaption').dataset.readPara=JSON.stringify([L(scene),L(sceneCaption)]);
 $('.paragraph').dataset.readPara=JSON.stringify([L(surrounds[sample][mode])]);
 $('#charCount').textContent=(mode===0?'7':'0')+' / 7';
 set('#reference',surrounds[sample][0]);
 $('#comparison').hidden=!compare;$('#compare').setAttribute('aria-expanded',String(compare));
 $('#book').dataset.mode=String(mode);
 $('#flowers').style.opacity=sample===0&&mode<2?'1':'0';$('#petals').style.opacity=sample===1&&mode===0?'1':'0';$('#shade').style.opacity=sample===2&&mode===0?'1':'0';
 $('#tree').style.opacity=sample===2&&mode===0?'1':'0';
 $('#detail-mark').style.opacity=mode===0?'1':'0';
 const outlines=[
   ['<ellipse cx="121" cy="349" rx="103" ry="48"/><ellipse cx="408" cy="346" rx="77" ry="48"/>','<rect x="17" y="18" width="466" height="384" rx="26"/>'],
   ['<ellipse cx="297" cy="165" rx="133" ry="80"/>','<rect x="17" y="18" width="466" height="384" rx="26"/>'],
   ['<ellipse cx="122" cy="293" rx="103" ry="29"/>','<circle cx="376" cy="87" r="48"/>']
 ];
 $('#detail-mark').innerHTML=outlines[sample][phrase];
 $('#phrases').replaceChildren(...d.phrases.map((p,i)=>{const b=makeButton(p.term,()=>{phrase=i;render();$('#phrases').children[i].focus({preventScroll:true});});b.setAttribute('aria-pressed',String(i===phrase));return b;}));
 set('#phraseNote',d.phrases[phrase].note);
 const values=[mode===0?labels.exactYes:labels.exactNo,mode<2?d.detail[mode]:labels.noDetail,mode===0?labels.authorYes:mode===1?labels.authorNo:labels.authorGone];
 $('#evidenceRows').replaceChildren(...[labels.literal,labels.meaning,labels.source].map((p,i)=>{const tr=document.createElement('tr');const th=document.createElement('th');th.scope='row';th.textContent=L(p);const td=document.createElement('td');td.textContent=L(values[i]);tr.append(th,td);return tr;}));
 renderMotion();
 for(const [s,p] of [['#samples',labels.samples],['#versions',labels.version],['#garden',labels.garden],['#phrases',labels.phrases],['#episodeButtons',labels.episodes]])$(s).setAttribute('aria-label',L(p));
}
// These translations are fixed teaching text, registered below, not live numerical data.
const translations=lines.map((d,i)=>T('Teaching translation: '+d.quote.en,['句意：万紫千红的花，都是春天的景色。','句意：春日城中，到处都有飞舞的花。','句意：绿树浓荫，夏日白昼悠长。'][i]));
const sceneCaption=T('The background is decorative; outlines follow the selected phrase. This cannot reconstruct the scene Yu Yi pictured.','底景为装饰；标记随所选词语变化。插图不能还原于漪眼中的景色。');
// Register the complete visible captions as well as their reusable teaching sentences.
lines.forEach(d=>[...d.detail,labels.noDetail].forEach(p=>T(p.en+' '+sceneCaption.en,p.zh+' '+sceneCaption.zh)));
function renderMotion(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced)moving=false;
 $('#book').classList.toggle('paused',!moving||!inView||document.hidden);
 $('#motion').disabled=reduced;
 set('#motion',reduced?labels.reduced:moving?labels.pause:labels.play);
 $('#motion').setAttribute('aria-pressed',String(moving));
}
function renderPair(){
 $('#episodeButtons').replaceChildren(...episodes.map((e,i)=>{const b=makeButton(e.title,()=>{if(pair.includes(i)){set('#pairStatus',labels.pairSelected);return;}pair=[pair[1],i];renderPair();$('#episodeButtons').children[i].focus({preventScroll:true});});const icon=document.createElement('span');icon.className='episode-icon';icon.setAttribute('aria-hidden','true');icon.textContent=e.icon;b.prepend(icon);b.setAttribute('aria-pressed',String(pair.includes(i)));return b;}));
 $('#memoryPair').replaceChildren(...pair.map(i=>{const e=episodes[i],a=document.createElement('article');a.className='memory-card';const h=document.createElement('h3');h.textContent=L(e.title);const p=document.createElement('p');p.textContent=L(e.body);const effect=document.createElement('p');effect.className='effect';effect.textContent=L(e.effect);a.append(h,p,effect);return a;}));
 set('#pairStatus',labels.pairHint);
}
function openBook(){const b=$('#book');b.classList.remove('opening');void b.offsetWidth;b.classList.add('opening');}
Lab.ready(()=>{
 // The shared catalog may still mark this page as forthcoming during review.
 // Keep this direct page's title, breadcrumb and citation usable without changing that catalog.
 if(!Lab.topic){
   const crumb=$('.lab-nav .crumb');
   if(crumb&&!crumb.querySelector('.t')){const tail=document.createElement('span');tail.className='t';const name=document.createElement('span');name.dataset.en=labels.pageTitle.en;name.dataset.zh=labels.pageTitle.zh;name.textContent=L(labels.pageTitle);tail.append(' / ',name);crumb.append(tail);}
   const citation=$('.lab-footer p');if(citation){citation.dataset.en=labels.textbook.en;citation.dataset.zh=labels.textbook.zh;citation.textContent=L(labels.textbook);}
 }
 const staticCopy=[...document.querySelectorAll('[data-zh]')].map(el=>({en:el.dataset.en||el.textContent.trim(),zh:el.dataset.zh}));
 const navCopy=[...document.querySelectorAll('[data-nav]')].map(el=>({en:el.dataset.nav,zh:el.dataset.navZh}));
 $('#versions').replaceChildren(...labels.versions.map((p,i)=>makeButton(p,()=>{stopSpeech();mode=i;render();})));
 $('#compare').addEventListener('click',()=>{compare=!compare;render();});
 $('#reset').addEventListener('click',()=>{stopSpeech();sample=0;mode=0;phrase=0;compare=false;moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;render();openBook();});
 $('#resetPair').addEventListener('click',()=>{pair=[1,2];renderPair();});
 $('#motion').addEventListener('click',()=>{moving=!moving;renderMotion();});
 $('#replay').addEventListener('click',()=>{stopSpeech();sample=0;mode=0;phrase=0;compare=false;moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;render();openBook();});
 $('#listen').addEventListener('click',()=>{
   if(speaking){stopSpeech();return;}
   set('#audioStatus',{en:'',zh:''});
   if(!window.speechSynthesis){set('#audioStatus',labels.unavailable);return;}
   speaking=true;set('#listen',labels.stop);const run=++speechRun;
   Lab.speak(L(surrounds[sample][mode]),{onend:ok=>{if(run!==speechRun)return;speaking=false;set('#listen',labels.read);if(ok===false)set('#audioStatus',labels.unavailable);}});
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape')stopSpeech();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech();renderMotion();});
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;renderMotion();}).observe($('#exhibit'));
 const media=matchMedia('(prefers-reduced-motion: reduce)');media.addEventListener('change',()=>{if(media.matches)moving=false;renderMotion();});
 Lab.onLang(()=>{stopSpeech();set('#audioStatus',{en:'',zh:''});render();renderPair();if(!Lab.topic)document.title=L(labels.pageTitle)+' · '+L(Lab.UI.home);});
 render();renderPair();openBook();
 Lab.quiz($('#quiz'),quiz,{count:quiz.length});
 $('#quiz').setAttribute('aria-live','polite');
 $('#quiz').addEventListener('click',e=>{
   if(e.target.closest('.opt'))$('#quiz .qnext').focus({preventScroll:true});
   else if(e.target.closest('.qnext'))$('#quiz .opt')?.focus({preventScroll:true});
 });
 const markQuizLive=()=>$('#quiz').querySelectorAll('.qtext small,.qtext>span[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
 markQuizLive();new MutationObserver(markQuizLive).observe($('#quiz'),{subtree:true,childList:true});
 // Feedback is fixed copy. Quiz progress and score use the live path instead.
 if(Lab.UI){fixed.push(Lab.UI.right,Lab.UI.nextQ,Lab.UI.again);quiz.forEach(q=>q.options.forEach(o=>fixed.push({en:Lab.UI.wrong.en+o.en,zh:Lab.UI.wrong.zh+o.zh})));}
 const inventory=()=>{
   const rows=[...staticCopy,...navCopy,...fixed].map(p=>[L(p),Lab.lang]);
   // Use the shared reader's punctuation and clipping for on-demand recording keys too.
   const text=document.createElement('p'), spoken=[];
   if(Lab.readUnits)for(const [value] of rows){text.textContent=value;const u=Lab.readUnits(text);if(u)u.parts.forEach(part=>spoken.push([part,u.lang]));}
   return lines.map(d=>[d.quote.zh,'zh',{style:'verse',work:d.work}]).concat(rows,spoken);
 };
 Lab.readAll(inventory);
 // The shared quiz shuffles its full pool. Register every fixed question, option and explanation.
 if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(()=>quiz.flatMap(q=>[q.q,...q.options,q.explain]).map(p=>[L(p),Lab.lang]));
});
})();
