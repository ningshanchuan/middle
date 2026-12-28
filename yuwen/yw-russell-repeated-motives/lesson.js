(() => {
'use strict';
const B=(en,zh)=>({en,zh}), $=s=>document.querySelector(s);
const reasons=[
 {title:B('Intense joy','带来强烈的喜悦'),label:B('Reason 1 · first','理由一 · 首先'),detail:B('The first reason concerns joy. Repeating the pursuit before this reason makes the personal motive explicit.','第一个理由着重写喜悦。先重复追求的对象，再说明理由，个人的动机因此十分明确。'),read:B('Russell seeks love because it brings intense joy.','罗素寻求爱情，因为爱情能带来强烈的喜悦。')},
 {title:B('Relief from loneliness','减轻孤独的感受'),label:B('Reason 2 · second','理由二 · 其次'),detail:B('The second reason concerns loneliness. The repeated opening stays the same; the explanation shifts to relief from isolation.','第二个理由着重写孤独。共同开头保持不变，后面的解释转向减轻孤独的作用。'),read:B('Russell seeks love because it eases loneliness.','罗素寻求爱情，因为爱情能减轻孤独。')},
 {title:B('A glimpse of an ideal life','瞥见理想生活的形象'),label:B('Reason 3 · finally','理由三 · 最后'),detail:B('The third reason concerns an imagined ideal. Love gives him a glimpse of the life described by poets.','第三个理由涉及想象中的理想生活。爱情让他瞥见诗人描绘的生活形象。'),read:B('Russell seeks love because it offers a glimpse of an ideal life.','罗素寻求爱情，因为爱情让他瞥见理想生活的形象。')}
];
const paragraphs=[
 {short:B('Three motives','总说动机'),role:B('Overview','总说'),title:B('Paragraph 1 names the pursuits','第1段列出人生追求'),text:B('Russell introduces love, knowledge, and compassion for suffering. Together they provide the essay’s organizing frame.','罗素先列出对爱情、知识的追求，以及对苦难的同情。全文随后依次展开这三个方面。'),evidence:B('Structure detail: each opening motive receives a paragraph, in the same order.','结构依据：开篇的每个动机，后面各用一段展开，次序一致。')},
 {short:B('Love','爱情'),role:B('Motive → reasons','动机→理由'),title:B('Paragraph 2 explains one motive','第2段解释一个动机'),text:B('Seeking love is the broad motive. Joy, relief from loneliness, and a glimpse of an ideal explain it. Three similar openings make each addition audible.','追求爱情是这一段的动机。喜悦、减轻孤独和理想生活的形象解释这个动机。三个相近的开头，让每次新增的理由都受到强调。'),evidence:B('Source detail: the same Chinese opening occurs three times before the three reasons.','文本依据：三个理由之前，同一个中文开头出现三次。')},
 {short:B('Knowledge','知识'),role:B('Pursuit → examples → limit','追求→举例→限度'),title:B('Paragraph 3 gives fields of inquiry','第3段列举求知的方向'),text:B('Russell mentions understanding the mind, stars, and mathematical ideas. He also acknowledges that his achievements are limited.','罗素列举了解人的心灵、星辰和数学思想等方向。他也承认，自己取得的成就有限。'),evidence:B('Reading detail: examples of inquiry develop knowledge, the second opening motive.','阅读依据：这些求知的例子，展开开篇的第二个动机。')},
 {short:B('Compassion','同情心'),role:B('Turn → examples → limit','转折→举例→限度'),title:B('Paragraph 4 returns to human suffering','第4段转向人类苦难'),text:B('Compassion directs attention to people who suffer. Concrete examples develop that concern. Russell wants to help, while acknowledging his inability to remove the suffering.','同情心让作者关注受苦的人。具体例子展开这份关切。他想帮助他人，也承认自己无法消除这些苦难。'),evidence:B('Language detail: the turning word 但是 marks a shift from ideal pursuits to suffering.','语言依据：“但是”标示注意力从理想追求转向现实苦难。')},
 {short:B('Life judgment','评价一生'),role:B('Closure','收束'),title:B('Paragraph 5 evaluates the whole life','第5段评价整个人生'),text:B('The final paragraph judges his life positively. This returns to the opening account of what drove him. The ending includes his acknowledged limitations.','末段肯定自己的一生，回应开篇的人生追求。这份肯定也包含前文承认的限度。'),evidence:B('Structure detail: the opening names motives; the ending evaluates the life shaped by them.','结构依据：开篇列出动机，结尾评价这些动机推动的一生。')}
];
const fragments=[
 {role:B('Broad statement','概括'),text:B('His compassion brings his attention back to people experiencing suffering.','同情心让他重新关注正在承受苦难的人。'),feedback:B('The statement connects compassion with a change in attention. It develops the third opening motive.','概括把同情心与注意力的转向联系起来，展开开篇的第三个动机。')},
 {role:B('Examples','例子'),text:B('He mentions hungry children and older people who need help.','他提到饥饿的孩子和需要帮助的老人。'),feedback:B('These people illustrate suffering. They are examples within the compassion paragraph, not new opening motives.','这些形象具体说明苦难，属于同情心段落中的例子，没有增加开篇的动机。')},
 {role:B('Concession','让步'),text:B('He wishes to ease suffering and acknowledges the limits of his ability.','他想减轻苦难，也承认自己的能力有限。'),feedback:B('The concession keeps both the wish and the limit. The ending’s positive judgment does not erase this difficulty.','让步同时保留愿望与限度。结尾的肯定评价没有抹去这个困难。')}
];
const labels={
 fold:B('Fold shared openings','合并共同开头'),unfold:B('Unfold repeated openings','展开反复句式'),pause:B('Pause replay','暂停回放'),play:B('Play replay','播放回放'),foldHint:B('I seek love · tap to fold','点一下合并'),unfoldHint:B('I seek love · tap to unfold','点一下展开'),
 copied:B('Outline copied.','提纲已复制。'),copyFail:B('Copy is unavailable. Select the text in each box to copy it.','暂时无法自动复制。可选中各文本框的文字进行复制。'),restored:B('The sample outline is restored for this language.','已恢复当前语言的示例提纲。'),empty:B('This sentence is empty.','这句尚未填写。'),
 mapLabel:B('Select a paragraph','选择段落'),lensLabel:B('Reading focus','阅读重点'),photoAlt:B('Bertrand Russell in a suit, photographed in 1924.','1924年拍摄的罗素肖像，他身穿西装。'),foldName:B('Fold the three repeated openings','合并三处反复的开头'),unfoldName:B('Unfold the three repeated openings','展开三处反复的开头'),
 outlineLabels:[B('1 · Opening motives','1 · 开篇动机'),B('2 · Reasons for love','2 · 爱情的理由'),B('3 · Seeking knowledge','3 · 知识的追求'),B('4 · Compassion and limits','4 · 同情心与限度'),B('5 · Evaluation of life','5 · 对一生的评价')]
};
const sample=[B('Russell names love, knowledge, and compassion as the motives of his life.','罗素把爱情、知识和同情心列为人生的动机。'),B('He explains love through joy, relief from loneliness, and an image of ideal life.','他以喜悦、减轻孤独和理想生活的形象解释爱情的意义。'),B('He describes his pursuit of knowledge and acknowledges limited achievement.','他列举求知的方向，也承认成就有限。'),B('Compassion directs him toward suffering, which he wishes to ease despite his limited ability.','同情心使他关注苦难，他想减轻苦难，也承认能力有限。'),B('He judges the life shaped by these motives to have been worthwhile.','他肯定这些动机推动的一生具有价值。')];
const quiz=[
 {q:B('Which set gives the three opening motives?','哪一组是开篇的三个动机？'),options:[B('Love, knowledge, and compassion','爱情、知识和同情心'),B('Joy, loneliness, and an ideal life','喜悦、孤独和理想生活'),B('Children, stars, and older people','孩子、星辰和老人')],answer:0,explain:B('The opening names three broad pursuits. The reasons for love belong inside the second paragraph.','开篇列出三个总的追求。爱情的三个理由属于第2段的内部层次。')},
 {q:B('What stays the same across the three main sentences in paragraph 2?','第2段三个主要句子中，什么保持相同？'),options:[B('Every detail of each reason','每个理由的全部细节'),B('The opening that names seeking love','表明寻求爱情的开头'),B('The people in the examples','例子中的人物')],answer:1,explain:B('The repeated opening restates the pursuit. Each sentence then supplies a different reason.','反复的开头重提追求的对象，后面分别接上不同的理由。')},
 {q:B('How does easing loneliness relate to seeking love?','减轻孤独与寻求爱情有怎样的关系？'),options:[B('It is the essay’s final evaluation.','它是全文的最后评价。'),B('It replaces compassion.','它取代了同情心。'),B('It is one reason explaining that motive.','它是解释这个动机的一个理由。')],answer:2,explain:B('Seeking love is the motive. Relief from loneliness explains why he pursues it.','寻求爱情是动机；减轻孤独解释了他为什么追求爱情。')},
 {q:B('What does folding the repeated openings help reveal?','合并反复的开头，有助于看清什么？'),options:[B('Three reasons supporting one pursuit','一个追求之下的三个理由'),B('Which reason is scientifically strongest','哪个理由在科学上最有力'),B('The exact intensity of Russell’s feelings','罗素感情强度的精确数值')],answer:0,explain:B('Folding makes the hierarchy easier to see. It removes some emphasis from the repeated beginnings.','合并让层次更清楚，也省去了反复起句的一部分强调效果。')},
 {q:B('What shift does 但是 signal in paragraph 4?','第4段的“但是”标示什么转向？'),options:[B('From compassion to a new fourth motive','从同情心转向第四个动机'),B('From ideal pursuits toward human suffering','从理想追求转向人类苦难'),B('From a conclusion to the title','从结论转向标题')],answer:1,explain:B('The turn connects love and knowledge with compassion’s attention to suffering.','转折把爱情、知识的追求，同关注现实苦难的同情心联系起来。')},
 {q:B('What role do hungry children play in paragraph 4?','第4段中，饥饿的孩子起什么作用？'),options:[B('A fourth opening motive','开篇的第四个动机'),B('Proof that all suffering has ended','证明所有苦难已经结束'),B('A concrete example of suffering','说明苦难的具体例子')],answer:2,explain:B('The example gives a concrete form to the paragraph’s broad concern with suffering.','这个例子让对苦难的概括有了具体的形象。')},
 {q:B('Which note preserves a concession?','哪条笔记保留了让步？'),options:[B('He wants to help and recognizes his limited ability.','他想帮助他人，也承认能力有限。'),B('He solves every difficulty.','他解决了所有困难。'),B('He abandons every pursuit.','他放弃了所有追求。')],answer:0,explain:B('A concession acknowledges a limit while keeping the wish or position.','让步承认限度，同时保留愿望或主张。')},
 {q:B('How does the ending respond to the opening?','结尾怎样回应开篇？'),options:[B('It adds an unrelated story.','它增加了一则无关故事。'),B('It evaluates the life driven by those motives.','它评价这些动机推动的一生。'),B('It ranks the three reasons for love.','它给爱情的三个理由排名。')],answer:1,explain:B('The opening sets out motives. The ending judges his life, giving the essay closure.','开篇交代动机，结尾评价自己的一生，使全文收束并首尾照应。')}
];
Lab.ready(()=>{
 const L=o=>Lab.L(o), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let selected=0,folded=false,playing=!reduced.matches,visible=false,last=performance.now(),para=0,lens=0,readToken=0,language=Lab.lang;
 const drafts={en:sample.map(x=>x.en),zh:sample.map(x=>x.zh)}, reflections={en:'',zh:''};
 function text(sel,value){$(sel).textContent=L(value);}
 function stopRead(){readToken++;Lab.stopSpeech();}
 function pause(){playing=false;last=performance.now();}
 function renderDiagram(){
  $('#lattice').classList.toggle('folded',folded);
  $('#stem').setAttribute('aria-expanded',String(!folded));
  $('#stem').setAttribute('aria-label',L(folded?labels.unfoldName:labels.foldName));
  text('#stem .literal',folded?labels.unfoldHint:labels.foldHint);
  text('#fold',folded?labels.unfold:labels.fold);text('#play',playing?labels.pause:labels.play);
  $('#fold').setAttribute('aria-expanded',String(!folded));$('#play').setAttribute('aria-pressed',String(playing));
  document.querySelectorAll('.reason-row').forEach((row,i)=>{row.classList.toggle('active',selected===i);row.querySelector('.reason').setAttribute('aria-pressed',String(selected===i));});
  $('#position').value=selected;
  $('#position').setAttribute('aria-valuetext',L(reasons[selected].label)+': '+L(reasons[selected].title));
  $('#positionValue').textContent=`${selected+1} / 3`;
  $('#foldCount').textContent=Lab.lang==='zh'?`可见开头 ${folded?1:3} 处 · 理由 3 条`:`${folded?1:3} visible opening${folded?'':'s'} · 3 reasons`;
  text('#reasonLabel',reasons[selected].label);text('#reasonTitle',reasons[selected].title);text('#reasonDetail',reasons[selected].detail);
 }
 function chooseReason(i){stopRead();pause();selected=i;renderDiagram();}
 function toggleFold(){stopRead();pause();folded=!folded;renderDiagram();}
 $('#stem').onclick=toggleFold;$('#fold').onclick=toggleFold;
 document.querySelectorAll('[data-fold]').forEach(b=>b.onclick=toggleFold);
 document.querySelectorAll('[data-reason]').forEach(b=>b.onclick=()=>chooseReason(Number(b.dataset.reason)));
 let dragStart=null;
 $('#position').onpointerdown=()=>{dragStart={selected,playing};};
 $('#position').onpointerup=()=>{dragStart=null;};
 $('#position').onpointercancel=()=>{if(dragStart){selected=dragStart.selected;playing=dragStart.playing;dragStart=null;last=performance.now();renderDiagram();}};
 $('#position').oninput=e=>chooseReason(Number(e.target.value));
 $('#play').onclick=()=>{stopRead();playing=!playing;if(playing&&selected===2)selected=0;last=performance.now();renderDiagram();};
 $('#replay').onclick=()=>{stopRead();selected=0;folded=false;playing=true;last=performance.now();renderDiagram();};
 $('#reset').onclick=()=>{stopRead();selected=0;folded=false;pause();renderDiagram();};
 $('#readReasons').onclick=()=>{
  stopRead();pause();folded=false;selected=0;const token=readToken;renderDiagram();
  const read=i=>{if(token!==readToken||i>2)return;selected=i;renderDiagram();Lab.speak(L(reasons[i].read),{lang:Lab.lang,onend:ok=>{if(ok!==false&&token===readToken)read(i+1);}});};read(0);
 };
 $('#stopRead').onclick=stopRead;
 const mapButtons=paragraphs.map((p,i)=>{const b=document.createElement('button');b.className='paragraph-node';b.innerHTML='<small></small><strong></strong><span aria-hidden="true">↳</span>';b.onclick=()=>{para=i;renderParagraph();};$('#paragraphMap').append(b);return b;});
 function renderParagraph(){
  mapButtons.forEach((b,i)=>{b.querySelector('small').textContent=Lab.lang==='zh'?`第${i+1}段`:`Paragraph ${i+1}`;b.querySelector('strong').textContent=L(paragraphs[i].short);b.setAttribute('aria-pressed',String(para===i));});
  const p=paragraphs[para];text('#paraRole',p.role);text('#paraTitle',p.title);text('#paraText',p.text);text('#paraEvidence',p.evidence);
 }
 const lensButtons=fragments.map((f,i)=>{const b=document.createElement('button');b.className='lesson-btn';b.onclick=()=>{lens=i;renderLens();};$('#lenses').append(b);return b;});
 const fragmentElements=fragments.map(()=>{const d=document.createElement('div');d.className='turn-fragment';d.innerHTML='<span class="fragment-role"></span><p></p>';$('#turnPassage').append(d);return d;});
 function renderLens(){fragments.forEach((f,i)=>{lensButtons[i].textContent=L(f.role);lensButtons[i].setAttribute('aria-pressed',String(lens===i));fragmentElements[i].querySelector('span').textContent=L(f.role);fragmentElements[i].querySelector('p').textContent=L(f.text);fragmentElements[i].classList.toggle('active',lens===i);});text('#lensFeedback',fragments[lens].feedback);}
 const editors=sample.map((_,i)=>{const row=document.createElement('div');row.className='outline-row';const label=document.createElement('label');label.htmlFor=`sentence${i}`;const area=document.createElement('textarea');area.id=`sentence${i}`;area.rows=2;area.setAttribute('data-read-live','');area.oninput=()=>{drafts[language][i]=area.value;$('#outlineStatus').textContent='';renderLast();};row.append(label,area);$('#outlineRows').append(row);return {label,area};});
 function renderLast(){$('#lastSentence').textContent=drafts[language][4].trim()||L(labels.empty);}
 function renderEditors(){editors.forEach(({label,area},i)=>{label.textContent=L(labels.outlineLabels[i]);area.value=drafts[language][i];});$('#reflection').value=reflections[language];renderLast();}
 $('#reflection').oninput=e=>{reflections[language]=e.target.value;};
 $('#outlineReset').onclick=()=>{drafts[language]=sample.map(x=>x[language]);reflections[language]='';renderEditors();text('#outlineStatus',labels.restored);};
 $('#compareEnding').onclick=()=>{const open=$('#endingComparison').hidden;$('#endingComparison').hidden=!open;$('#compareEnding').setAttribute('aria-expanded',String(open));renderLast();};
 $('#copyOutline').onclick=async()=>{const copyLanguage=language;try{await navigator.clipboard.writeText(drafts[copyLanguage].join('\n'));if(language===copyLanguage)text('#outlineStatus',labels.copied);}catch{if(language===copyLanguage)text('#outlineStatus',labels.copyFail);}};
 $('#portrait').onerror=()=>{$('#portrait').hidden=true;$('#photoFallback').hidden=false;};if($('#portrait').complete&&!$('#portrait').naturalWidth)$('#portrait').onerror();
 function renderLanguage(){if(language!==Lab.lang){stopRead();language=Lab.lang;$('#outlineStatus').textContent='';}document.title=Lab.lang==='zh'?'《我为什么而活着》的反复语句 · 天才课堂':'Repeated phrases in What I Have Lived For · Genius Classroom';$('#portrait').alt=L(labels.photoAlt);$('#lenses').setAttribute('aria-label',L(labels.lensLabel));$('#paragraphMap').setAttribute('aria-label',L(labels.mapLabel));renderDiagram();renderParagraph();renderLens();renderEditors();}
 Lab.quiz($('#quiz'),quiz,{count:8});
 const markLive=()=>$('#quiz').querySelectorAll('[data-noread],.qprog').forEach(el=>el.setAttribute('data-read-live',''));
 markLive();new MutationObserver(markLive).observe($('#quiz'),{childList:true,subtree:true});
 const status=document.createElement('div');status.setAttribute('role','status');status.setAttribute('aria-atomic','true');const feedback=$('#quiz .feedback');feedback.before(status);status.append(feedback,$('#quiz .explain'));
 $('#quiz').addEventListener('click',e=>{if(e.target.closest('.opt'))$('#quiz .qnext').focus({preventScroll:true});else if(e.target.closest('.qnext'))($('#quiz .opt')||$('#quiz .qnext')).focus({preventScroll:true});});
 // Fixed teaching strings only. Slider positions, drafts, and counters stay on the live reading path.
 const pool=[];function inventory(v){if(!v)return;if(Array.isArray(v)){v.forEach(inventory);return;}if(typeof v==='object'){if(typeof v.en==='string'&&typeof v.zh==='string'){pool.push([v.en,'en'],[v.zh,'zh']);return;}Object.values(v).forEach(inventory);}}
 inventory([reasons,paragraphs,fragments,labels,sample,quiz]);
 document.querySelectorAll('header [data-zh],main [data-zh]').forEach(el=>{if(!el.closest('[data-read-live]'))pool.push([el.dataset.en??el.textContent,'en'],[el.dataset.zh,'zh']);});
 document.querySelectorAll('header [lang="zh-CN"],main [lang="zh-CN"]').forEach(el=>{if(!el.querySelector('[lang]'))pool.push([el.textContent,'zh',{style:'prose',work:'我为什么而活着'}]);});
 paragraphs.forEach((p,i)=>{pool.push([`Paragraph ${i+1}`,'en'],[`第${i+1}段`,'zh']);});
 if(Lab.UI){inventory([Lab.UI.right,Lab.UI.nextQ,Lab.UI.again]);quiz.forEach(q=>{pool.push([Lab.UI.wrong.en+q.options[q.answer].en,'en'],[Lab.UI.wrong.zh+q.options[q.answer].zh,'zh']);});}
 const unique=[...new Map(pool.map(row=>[row[1]+'|'+row[0],row])).values()];
 if(Lab.collectAll&&Lab.registerPool){
  Lab.registerPool(unique);
  // Capture composite captions and citations through the same reader learners use.
  // Include both languages even when the crawler opens only one language.
  document.querySelectorAll('main figcaption,main .sources li,main .worked-example blockquote').forEach(host=>{
   Lab.registerPoolBlocks(()=>host,['en','zh'],(box,lang)=>{
    box.innerHTML=host.innerHTML;
    box.querySelectorAll('[data-zh]').forEach(el=>{el.textContent=lang==='zh'?el.dataset.zh:(el.dataset.en??el.textContent);});
   });
  });
 }
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=performance.now();},{threshold:.1}).observe($('#exhibit'));
 document.addEventListener('visibilitychange',()=>{last=performance.now();});
 reduced.addEventListener('change',e=>{if(e.matches){pause();renderDiagram();}});
 let timer=setInterval(()=>{if(!playing||!visible||document.hidden)return;const now=performance.now();if(now-last<3900)return;last=now;if(selected<2)selected++;else playing=false;renderDiagram();},150);
 addEventListener('pagehide',()=>{clearInterval(timer);stopRead();},{once:true});
 Lab.onLang(renderLanguage);
});
})();
