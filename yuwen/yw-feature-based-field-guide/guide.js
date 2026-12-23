/* All observations are fixed, sourced examples. Counts and student writing are live data. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const P = (en,zh) => ({en,zh});
const T = x => Lab.L(x);
const pool = [];
function text(en,zh){const x=P(en,zh);pool.push(x);return x;}
const names = {house:text('House Finch','家朱雀'),purple:text('Purple Finch','紫朱雀')};
const regions = {
  head:{name:text('Head','头部'),title:text('A pale eyebrow above the eye','眼睛上方的浅色眉纹'),note:text('An eyebrow is a stripe of feathers above the eye. Here, it is stronger on the Purple Finch.','眉纹是眼睛上方的一道羽毛条纹。图中紫朱雀的浅色眉纹较明显。'),point:[315,84],ring:[310,91,58,47]},
  chest:{name:text('Breast','胸部'),title:text('Both birds have streaked underparts','两种鸟的胸腹部都有纵纹'),note:text('Brown streaks appear on both birds. This shared detail describes them, but cannot distinguish this pair.','两种鸟的胸腹部都能看到棕色纵纹。这是共有细节，单凭它还不能区分这两种鸟。'),point:[305,160],ring:[297,161,47,53]},
  back:{name:text('Back','背部'),title:text('Brown feathers on the back','背部的棕色羽毛'),note:text('Both drawings have brown backs. A useful description can include this fact alongside a distinguishing feature.','两幅图的背部都是棕色。说明时可以保留这个事实，并补充能帮助区分的特征。'),point:[230,123],ring:[233,125,49,37]},
  tail:{name:text('Tail','尾部'),title:text('Tail shape depends on the view','尾部形状受观察角度影响'),note:text('A folded tail can hide its notch. The drawings simplify the tail, so use the head pattern for this comparison.','尾羽合拢时，尾端的凹缺可能不明显。图中尾部经过简化，这次比较以头部花纹为主。'),point:[117,207],ring:[119,208,65,24]},
  setting:{name:text('Setting','背景'),title:text('A branch belongs to the setting','枝条属于背景'),note:text('The original Purple Finch photo shows a branch rising toward the right. Another perch can change this detail.','原紫朱雀照片中的枝条向右上方倾斜。换一处栖枝，这个细节就可能改变。'),point:[273,247],ring:[268,246,94,18]}
};
const traits = [
 {id:'brown',label:text('Brown feathers on the back','背部羽毛呈棕色'),kind:text('Shared body detail','共有的身体细节'),sentence:text('The back has brown feathers.','背部的羽毛呈棕色。'),region:'back',matches:['house','purple']},
 {id:'streaks',label:text('Brown streaks on pale underparts','浅色胸腹部有棕色纵纹'),kind:text('Shared body detail','共有的身体细节'),sentence:text('Brown streaks run down the pale breast and belly.','浅色的胸腹部有棕色纵纹。'),region:'chest',matches:['house','purple']},
 {id:'eyebrow',label:text('A broad pale eyebrow above the eye','眼睛上方有较宽的浅色眉纹'),kind:text('Distinguishes this pair','能帮助区分这两种鸟'),sentence:text('A broad pale eyebrow runs above the eye.','眼睛上方有一道较宽的浅色眉纹。'),region:'head',matches:['purple']},
 {id:'cheek',label:text('A pale stripe below the darker cheek','较深的脸颊下缘有浅色条纹'),kind:text('Supports the face-pattern comparison','补充头部花纹的比较'),sentence:text('A pale stripe borders the darker cheek below.','较深的脸颊下缘有一道浅色条纹。'),region:'head',matches:['purple']},
 {id:'bill',label:text('A short, cone-shaped bill (beak)','喙（鸟嘴）较短，呈圆锥状'),kind:text('Shared body detail','共有的身体细节'),sentence:text('The bill is short and cone-shaped.','喙较短，呈圆锥状。'),region:'head',matches:['house','purple']},
 {id:'branch',label:text('The branch rises toward the right','枝条向右上方倾斜'),kind:text('Setting in the original Purple Finch photo','原紫朱雀照片的背景'),sentence:text('The supporting branch rises toward the right.','支撑小鸟的枝条向右上方倾斜。'),region:'setting',matches:null}
];
const copy = {
 pause:text('Pause tour','暂停导览'),resume:text('Resume tour','继续导览'),
 whole:text('Show whole birds','查看全身'),close:text('Compare close-ups','比较局部'),
 caption:text('The dot marks the label’s current position.','圆点标出图注当前指向的位置。'),
 curriculum:text('Textbook unit: Chinese language arts, Grade 8, Book 1, Unit 5: describing distinguishing features.','对应教材：统编语文八年级上册第五单元写作《说明事物要抓住特征》。'),
 emptyWriting:text('Write a sentence first, then choose Read my writing.','先写一句话，再点“朗读我的文字”。'),
 reading:text('Reading your writing. Choose Stop reading to pause.','正在朗读。点“停止朗读”可中止。'),
 readDone:text('Finished reading your writing.','已读完你的文字。'),
 readStopped:text('Reading stopped. Your writing is still here.','朗读已停止，所写文字仍保留。'),
 quizTitle:text('Knowledge check','知识检查'),quizRight:text('✅ Correct!','✅ 答对了！'),quizNext:text('Next question ▶','下一题 ▶'),quizAgain:text('Play again ↺','再来一轮 ↺'),
 labelMatch:text('The label points to the region named in this sentence.','图注指向了句子所写的部位。'),
 labelMismatch:text('The sentence names another region. Follow its location words to move the label.','句子写的是另一个部位。根据位置词，把图注移到对应部位。'),
 empty:text('Select a detail to start a sentence.','点选一个细节，开始写说明。'),
 noSaved:text('No comparison saved yet.','尚未保存对照草稿。'),
 savedTitle:text('Saved draft','已保存的草稿'),
 both:text('The selected body details occur on both drawings. Add a face-pattern detail to narrow the comparison.','所选身体细节在两幅图中都能看到。补充头部花纹细节，可以缩小范围。'),
 one:text('The selected face pattern matches only the Purple Finch drawing. Check the photograph before generalizing.','所选头部花纹仅与紫朱雀示意图相符。概括到更多个体前，还须核对照片和资料。'),
 none:text('No body detail is selected. Both drawings remain possible.','尚未选取身体细节，两幅图都保留为可能对象。'),
 transferYes:text('Visible in the new photo','新照片中可核对'),
 transferBody:text('The view changes, but this body detail remains visible.','朝向发生变化，这一身体细节仍可核对。'),
 transferSetting:text('The setting has changed','背景已经改变'),
 transferBranch:text('This branch slopes down toward the right. Remove its direction from a general identification entry.','这张照片的枝条向右下方倾斜。写辨认指南时，可删去枝条方向。'),
 lineHelp:text('Select this sentence to place its label','点选此句，调整图注位置'),
 video:text('Cornell Lab Bird Cams: Attracting Backyard Birds — Purple Finches','康奈尔鸟类学实验室：紫朱雀视频'),
 fallback:text('The photo could not load. Use the comparison drawings above and the source link.','照片未能加载。可使用上方比较图，并打开原图链接。'),
 audioUnavailable:text('Read-aloud is unavailable in this browser. Your writing remains visible.','当前浏览器无法朗读，仍可直接阅读所写文字。')
};
let state={selected:['brown'],active:'brown',pins:{brown:'back'},region:'head',close:true,saved:null};
let touring=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let timer=null, visible=true;
let writingStatus=null, reading=false, readToken=0, lastLanguage=Lab.lang;
const views={head:'250 30 140 125',chest:'245 110 115 125',back:'155 75 155 140',tail:'40 160 190 115',setting:'155 205 210 80'};
const initial = () => {state.selected=['brown'];state.active='brown';state.pins={brown:'back'};};
const current=()=>traits.find(t=>t.id===state.active);
const selected=()=>traits.filter(t=>state.selected.includes(t.id));
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function bird(species,key,pin=null,activeRegion=null,view='0 0 440 285'){
 const purple=species==='purple';
 let feather='';
 for(let i=0;i<8;i++){const x=198+i*11,y=130+i*2;feather+=`<path d="M${x} ${y}q12 15 22 20m-22-13q17 20 25 19" stroke="${purple?'#dac59d':'#c9bb9b'}" stroke-width="2"/>`;}
 const ring=activeRegion?regions[activeRegion].ring:null;
 const marker=pin?regions[pin].point:null;
 return `<svg class="bird-svg" viewBox="${view}" role="img" aria-label="${escape(T(names[species])+' · '+T(texts.diagram)+(activeRegion?' · '+T(regions[activeRegion].name):'')+(pin?' · '+T(regions[pin].name):''))}">
 <defs><linearGradient id="body-${key}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${purple?'#786248':'#948169'}"/><stop offset=".52" stop-color="${purple?'#9d8867':'#b6a17e'}"/><stop offset="1" stop-color="#d8caae"/></linearGradient><linearGradient id="belly-${key}" x1="0" y1="0" x2="1" y2=".4"><stop stop-color="#b8ad92"/><stop offset="1" stop-color="${purple?'#eee7d4':'#ded3b9'}"/></linearGradient><linearGradient id="wing-${key}" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#a08a68"/><stop offset="1" stop-color="#4d4437"/></linearGradient></defs>
 <ellipse cx="229" cy="262" rx="151" ry="8" fill="#526852" opacity=".08"/>
 <path d="M44 270Q187 257 379 230" stroke="#796c54" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M46 267q154-12 328-40m-260 38-34-18m240-11 24-17" stroke="#b8a886" stroke-width="3" fill="none"/>
 <path d="M202 179 62 233l44-4 12 8 116-51Z" fill="#72634e" stroke="#594d3d" stroke-width="1.3"/><path d="m90 226 120-42m-96 47 105-43" class="feather" stroke="#c2af87" stroke-width="2"/>
 <path d="M248 213 252 241l-17 8m18-8 19 6m-1-37 9 29-16 9m16-9 19 3" stroke="#8f7160" stroke-width="4" fill="none" stroke-linecap="round"/>
 <path d="M165 172Q177 122 240 106L278 81Q298 42 326 59Q352 70 348 103Q347 121 332 137Q347 178 313 207Q273 242 221 211Z" fill="url(#body-${key})" stroke="#75634d" stroke-width="1.2"/>
 <path d="M326 108Q351 142 329 178Q311 211 269 220L223 207Q279 185 282 137Z" fill="url(#belly-${key})"/>
 <path d="M239 112Q264 122 282 145Q264 172 169 200Q173 162 190 140Q209 120 239 112Z" fill="url(#wing-${key})" stroke="#6a583f" stroke-width="1.3"/>
 <g class="feather">${feather}<path d="m181 187q47-11 83-37m-76 30q43-10 70-35m-63 26q39-10 56-32m-48 24q24-10 39-28" stroke="#d8c29b" stroke-width="2"/><path d="m230 122 36 17m-42-8 34 17" stroke="#e1cfaa" stroke-width="4"/></g>
 <g class="feather" stroke="${purple?'#786346':'#8b785b'}" stroke-width="3.2"><path d="m300 133-3 12m19-8-2 12m9 1-4 13m-19-7-4 14m-9-19-4 12m22 12-7 14m-17-9-5 12m35-17-6 13m-13 7-7 12m-15-12-5 10m12-76-3 10"/></g>
 <path d="M342 85 374 92 344 105Z" fill="#b69e80" stroke="#776955" stroke-width="1.3"/><path d="m344 97 27-5" stroke="#7e6b53" stroke-width="1.5"/>
 ${purple?'<path d="M282 95q20-11 46 3l-17 19-30-5Z" fill="#73614a"/><path d="M280 87q21-16 51-10" stroke="#efe7d5" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M277 116q23 8 47 1" stroke="#e4dac0" stroke-width="7" fill="none" stroke-linecap="round"/>':'<path d="M283 92q17-9 34-7m-39 20q18-9 35-4m-27-24 23-8" stroke="#b3a285" stroke-width="3" fill="none"/>'}
 <circle cx="328" cy="89" r="7.5" fill="#e0ceab"/><circle cx="328" cy="89" r="5.6" fill="#282b24"/><circle cx="330" cy="87" r="1.6" fill="#fffbee"/>
 <path d="m302 64 7 5m-18-1 9 6m17-11 7 5m-42 8 6 3" stroke="#c7b38e" stroke-width="2" class="feather"/>
 ${ring?`<ellipse class="region-ring active" cx="${ring[0]}" cy="${ring[1]}" rx="${ring[2]}" ry="${ring[3]}"/>`:''}
 ${marker?`<path class="pin-line" d="M${marker[0]} ${marker[1]} 377 40"/><circle class="marker" cx="${marker[0]}" cy="${marker[1]}" r="8"/><rect x="320" y="3" width="114" height="37" rx="8" fill="#fff9e9" stroke="#355f50"/><text x="377" y="29" text-anchor="middle">${escape(T(regions[pin].name))}</text>`:''}
 </svg>`;
}
const texts={diagram:text('Simplified comparison drawing','简化比较示意图'),place:text('Place label','放置图注'),region:text('Body region','观察部位')};
function setText(id,x){$(id).textContent=T(x);}
function renderTour(){
 $('bird-pair').innerHTML=['house','purple'].map(s=>`<div class="bird-panel"><h2>${T(names[s])}</h2><span class="latin" lang="la">Haemorhous ${s==='house'?'mexicanus':'purpureus'}</span>${bird(s,'hero-'+s,null,state.region,state.close?views[state.region]:'0 0 440 285')}</div>`).join('');
 $('bird-pair').classList.toggle('close-view',state.close);
 document.querySelectorAll('#region-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.region===state.region)));
 setText('region-title',regions[state.region].title);setText('region-note',regions[state.region].note);
 setText('tour',touring?copy.pause:copy.resume);
 $('tour').setAttribute('aria-pressed',String(touring));
 setText('view-mode',state.close?copy.whole:copy.close);
 $('view-mode').setAttribute('aria-pressed',String(state.close));
 $('bird-pair').classList.toggle('touring',touring&&visible&&!document.hidden);
 $('exhibit-caption').setAttribute('aria-live',touring?'off':'polite');
}
function makeControls(){
 for(const id of ['region-tabs','pin-controls']){
  $(id).innerHTML=Object.entries(regions).map(([key,r])=>`<button type="button" data-region="${key}" aria-pressed="false">${T(r.name)}</button>`).join('');
  $(id).setAttribute('aria-label',T(id==='region-tabs'?texts.region:texts.place));
 }
 $('traits').innerHTML=traits.map(t=>`<button type="button" data-trait="${t.id}" aria-pressed="false"><span class="check-mark" aria-hidden="true"></span><span>${T(t.label)}<span class="trait-kind">${T(t.kind)}</span></span></button>`).join('');
}
function renderDraft(){
 const focusId=document.activeElement?.dataset?.line;
 $('traits').querySelectorAll('button').forEach(b=>{const on=state.selected.includes(b.dataset.trait);b.setAttribute('aria-pressed',String(on));b.querySelector('.check-mark').textContent=on?'✓':'+';});
 const rows=selected();
 if(!state.selected.includes(state.active))state.active=rows[0]?.id||null;
 const item=current();
 $('draft-preview').innerHTML=bird('purple','draft',item?state.pins[item.id]:null);
 $('mobile-picture').innerHTML=bird('purple','mobile',null,item?.region||null,item?views[item.region]:'0 0 440 285');
 $('draft-lines').innerHTML=rows.length?rows.map(t=>`<button class="draft-line" type="button" data-line="${t.id}" aria-pressed="${state.active===t.id}">${T(t.sentence)}</button>`).join(''):`<p>${T(copy.empty)}</p>`;
 if(focusId)$('draft-lines').querySelector(`[data-line="${focusId}"]`)?.focus({preventScroll:true});
 const body=rows.filter(t=>t.matches);const matches=['house','purple'].filter(s=>body.every(t=>t.matches.includes(s)));
 $('match-count').textContent=matches.length+' / 2';
 $('mobile-count').textContent=matches.length+' / 2';
 setText('mobile-sentence',item?item.sentence:copy.empty);
 $('match-birds').innerHTML=['house','purple'].map(s=>`<span class="match-tags ${matches.includes(s)?'':'excluded'}">${matches.includes(s)?'✓':'−'} ${T(names[s])}</span>`).join('');
 setText('match-reason',body.length===0?copy.none:matches.length===2?copy.both:copy.one);
 $('pin-controls').querySelectorAll('button').forEach(b=>{b.disabled=!item;b.setAttribute('aria-pressed',String(!!item&&state.pins[item.id]===b.dataset.region));});
 setText('pin-note',!item?copy.empty:state.pins[item.id]===item.region?copy.labelMatch:copy.labelMismatch);
 $('transfer-lines').innerHTML=rows.length?rows.map(t=>`<div class="transfer-item"><strong>${T(t.matches?copy.transferYes:copy.transferSetting)}</strong><span>${T(t.sentence)}</span><p>${T(t.matches?copy.transferBody:copy.transferBranch)}</p></div>`).join(''):`<p>${T(copy.empty)}</p>`;
 $('restore').disabled=!state.saved;
 $('saved-draft').innerHTML=state.saved?`<p><strong>${T(copy.savedTitle)}</strong></p>`+(state.saved.selected.length?traits.filter(t=>state.saved.selected.includes(t.id)).map(t=>`<p class="saved-line">${T(t.sentence)}</p>`).join(''):`<p>${T(copy.empty)}</p>`):`<p class="small">${T(copy.noSaved)}</p>`;
 updateExport();
}
function updateExport(){const rows=selected();$('export-text').value=['Writing a Field Guide Entry / 写一则能辨认对象的说明','','Purple Finch · Female plumage','紫朱雀 · 雌鸟外观','',...rows.map(t=>t.sentence.en),'',...rows.map(t=>t.sentence.zh),'','My writing / 我的文字',$('own-draft').value,'','Sources / 资料来源','https://www.allaboutbirds.org/bbimages/PDFs/tricky_finches.pdf','https://commons.wikimedia.org/wiki/File:Carpodacus_purpureus_CT4.jpg'].join('\n');}
function showWritingStatus(key){writingStatus=key;$('writing-status').textContent=key?T(copy[key]):'';$('stop-own').disabled=!reading;}
function stopReading(key=null){readToken++;reading=false;Lab.stopSpeech();showWritingStatus(key);}
function render(){
 if(lastLanguage!==Lab.lang){lastLanguage=Lab.lang;if(reading)stopReading('readStopped');}
 makeControls();renderTour();renderDraft();
 showWritingStatus(writingStatus);
 $('quiz').setAttribute('aria-label',T(copy.quizTitle));
 const footer=document.querySelector('.lab-footer>p');if(footer)footer.textContent=T(copy.curriculum);
 document.querySelectorAll('img[data-alt-en]').forEach(img=>img.alt=img.dataset[Lab.lang==='zh'?'altZh':'altEn']);
 const iframe=$('video-slot').querySelector('iframe');if(iframe)iframe.title=T(copy.video);
 document.querySelectorAll('.photo-fallback').forEach(p=>p.textContent=T(copy.fallback));
}
function stopTour(){touring=false;schedule();renderTour();}
function schedule(){
 clearInterval(timer);timer=null;
 $('bird-pair').classList.toggle('touring',touring&&visible&&!document.hidden);
 if(touring&&visible&&!document.hidden){
  timer=setInterval(()=>{const sequence=['head','chest','back','tail','setting'];let i=sequence.indexOf(state.region);state.region=sequence[(i+1)%sequence.length];renderTour();},4200);
 }
}
function improve(removeSetting=false){
 state.selected=state.selected.filter(id=>id!=='brown'&&(!removeSetting||id!=='branch'));
 if(!state.selected.includes('eyebrow'))state.selected.push('eyebrow');
 state.active='eyebrow';state.pins.eyebrow='head';renderDraft();
}
const QUIZ=[
 {q:P('Which detail best distinguishes this illustrated pair?','哪个细节最能帮助区分图中这两种鸟？'),options:[P('Brown feathers','棕色羽毛'),P('A broad pale eyebrow above the eye','眼睛上方较宽的浅色眉纹'),P('Standing on a branch','站在枝条上')],answer:1,explain:P('The eyebrow distinguishes this pair. Brown feathers and perching occur in both examples.','浅色眉纹在这组比较中有区分作用。棕色羽毛、栖息枝头都是共有细节。')},
 {q:P('Why keep a shared detail in some descriptions?','为什么有些说明也会保留共有细节？'),options:[P('It always identifies one species','它总能确定一个物种'),P('It proves the bird’s age','它能证明鸟的年龄'),P('It can describe general appearance','它能介绍整体外观')],answer:2,explain:P('Shared details can describe appearance. Add distinguishing details when identification is the purpose.','共有细节能介绍外观。若目的是辨认，还须补充能帮助区分的特点。')},
 {q:P('Which phrase tells readers exactly where to look?','哪个短语能明确引导读者观察位置？'),options:[P('Above the eye','眼睛上方'),P('Very beautiful','非常漂亮'),P('Rather special','相当特别')],answer:0,explain:P('A location phrase names where a detail occurs. “Beautiful” expresses an opinion.','位置词语说明特征所在的部位。“漂亮”表达的是评价。')},
 {q:P('Where should the eyebrow sentence’s pointer end?','说明眉纹的图注，指示线应落在哪里？'),options:[P('On the branch','枝条上'),P('On the tail','尾部'),P('At the head, above the eye','头部的眼睛上方')],answer:2,explain:P('The pointer links the sentence to the feature it describes.','指示线把说明句和它所写的特征对应起来。')},
 {q:P('A new photo shows a different branch angle. What should change?','新照片中的枝条角度不同，应怎样修改辨认指南？'),options:[P('Remove the branch direction from the general entry','从通用条目中删去枝条方向'),P('Remove every body feature','删掉所有身体特征'),P('Say the species always uses one branch angle','说这种鸟总在同一角度的枝条上')],answer:0,explain:P('Branch angle belongs to a photograph’s setting. It does not define the species.','枝条角度属于拍摄背景，不能用来概括物种特征。')},
 {q:P('What does “1 / 2” in the model mean?','模型中“1 / 2”表示什么？'),options:[P('Identification is 50 percent accurate','鉴定准确率为百分之五十'),P('One of two drawings matches the selected body details','两幅示意图中有一幅符合所选身体细节'),P('Half of all birds have this feature','所有鸟中有一半具备这个特点')],answer:1,explain:P('This is a count in a two-drawing comparison. It is not a probability or accuracy estimate.','它只统计这两幅图中的符合数量，不代表概率或准确率。')},
 {q:P('What can these photos establish about all Purple Finches?','这些照片能对所有紫朱雀作出什么判断？'),options:[P('All are brown, including adult males','所有个体都是棕色，成年雄鸟也一样'),P('All have the same age','所有个体年龄相同'),P('A few photos cannot establish every individual’s appearance','少量照片不能确定每个个体的外观')],answer:2,explain:P('Adult males differ from females. Similar plumage can also occur in young males. Check the claim’s scope.','成鸟雄性与雌鸟外观不同，幼年雄鸟也可能有相似羽色。概括时要限定范围。')},
 {q:P('Which revision best follows reader feedback about confusion?','读者说两种鸟容易混淆，哪项修改最有效？'),options:[P('Add a located feature and check it against a new image','补充有位置的特征，并换图核对'),P('Repeat “brown bird” several times','重复几次“棕色小鸟”'),P('Add “always” to every sentence','每句都加上“总是”')],answer:0,explain:P('A specific feature directs observation. Checking another image tests whether the detail transfers.','具体特征能引导观察。换图核对，可以检查这一细节是否仍然适用。')}
];
Lab.ready(()=>{
 $('region-tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-region]');if(b){state.region=b.dataset.region;stopTour();}});
 $('tour').onclick=()=>{touring=!touring;schedule();renderTour();};
 $('view-mode').onclick=()=>{state.close=!state.close;stopTour();};
 $('replay').onclick=()=>{state.region='head';state.close=true;touring=!matchMedia('(prefers-reduced-motion: reduce)').matches;schedule();renderTour();};
 $('traits').addEventListener('click',e=>{const b=e.target.closest('button[data-trait]');if(!b)return;const id=b.dataset.trait;const t=traits.find(t=>t.id===id);if(state.selected.includes(id)){state.selected=state.selected.filter(x=>x!==id);}else{state.selected.push(id);state.active=id;state.pins[id]=t.region;}renderDraft();});
 $('draft-lines').addEventListener('click',e=>{const b=e.target.closest('button[data-line]');if(b){state.active=b.dataset.line;renderDraft();}});
 $('pin-controls').addEventListener('click',e=>{const b=e.target.closest('button[data-region]');if(b&&state.active){state.pins[state.active]=b.dataset.region;renderDraft();}});
 $('revise').onclick=()=>improve();$('transfer-revise').onclick=()=>improve(true);
 $('save').onclick=()=>{state.saved={selected:[...state.selected],active:state.active,pins:{...state.pins}};renderDraft();};
 $('restore').onclick=()=>{if(!state.saved)return;state.selected=[...state.saved.selected];state.active=state.saved.active;state.pins={...state.saved.pins};renderDraft();};
 $('reset').onclick=()=>{initial();state.saved=null;renderDraft();};
 $('load-video').onclick=()=>{if($('video-slot').children.length)return;const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/raSkDYlzY74?rel=0';iframe.title=T(copy.video);iframe.allow='fullscreen; picture-in-picture';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';$('video-slot').appendChild(iframe);$('load-video').hidden=true;};
 $('read-own').onclick=()=>{
  stopReading();const s=$('own-draft').value.trim();
  if(!s){showWritingStatus('emptyWriting');$('own-draft').focus();return;}
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){showWritingStatus('audioUnavailable');return;}
  const token=readToken,u=new SpeechSynthesisUtterance(s);u.lang=Lab.lang==='zh'?'zh-CN':'en-US';
  reading=true;showWritingStatus('reading');
  u.onend=()=>{if(token===readToken){reading=false;showWritingStatus('readDone');}};
  u.onerror=()=>{if(token===readToken){reading=false;showWritingStatus('audioUnavailable');}};
  try{speechSynthesis.speak(u);}catch(e){reading=false;showWritingStatus('audioUnavailable');}
 };
 $('stop-own').onclick=()=>stopReading('readStopped');
 $('read-example').onclick=()=>{stopReading();const token=readToken,units=Lab.blockTexts($('writing-example'));let i=0;function next(ok=true){if(token!==readToken||!ok||i>=units.length)return;const [s,lang]=units[i++];Lab.speak(s,{lang,onend:next});}next();};
 $('show-draft').onclick=()=>{updateExport();$('export-panel').hidden=false;$('export-text').focus();};
 $('select-draft').onclick=()=>{$('export-text').focus();$('export-text').select();};
 $('own-draft').addEventListener('input',()=>{if(reading)stopReading('readStopped');else showWritingStatus(null);updateExport();});
 document.querySelectorAll('.photo-card img').forEach(img=>{const fail=()=>{img.hidden=true;if(!img.parentElement.querySelector('.photo-fallback')){const p=document.createElement('p');p.className='photo-fallback';p.style.padding='20px';p.textContent=T(copy.fallback);img.parentElement.appendChild(p);}};img.addEventListener('error',fail);if(img.complete&&!img.naturalWidth)fail();});
 Lab.quiz($('quiz'),QUIZ,{count:8});
 // The shared quiz uses data-noread for counters. Mark them live locally too.
 const markQuizLive=()=>document.querySelectorAll('#quiz .qtext [data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
 new MutationObserver(markQuizLive).observe($('quiz').querySelector('.qtext'),{childList:true,subtree:true});markQuizLive();
 $('quiz').querySelector('.feedback').setAttribute('role','status');
 $('quiz').addEventListener('click',e=>{
  if(e.target.closest('.opt'))queueMicrotask(()=>$('quiz').querySelector('.qnext')?.focus({preventScroll:true}));
  if(e.target.closest('.qnext'))queueMicrotask(()=>$('quiz').querySelector('.opt,.qnext')?.focus({preventScroll:true}));
 });
 Lab.onLang(render);
 if(window.Lab&&Lab.collectAll&&Lab.registerPool){
  const staticText=[...document.querySelectorAll('main [data-zh]')].filter(el=>!el.closest('[data-read-live]'));
  Lab.registerPool(staticText.flatMap(el=>[[el.dataset.en||el.textContent,'en'],[el.dataset.zh,'zh']]));
  Lab.registerPool(pool.flatMap(x=>[[x.en,'en'],[x.zh,'zh']]));
  // A control is read as its label plus its smaller explanation, using the shared reader's spacing.
  Lab.registerPool(()=>[...$('traits').querySelectorAll('button')].flatMap(el=>{
   const u=Lab.readUnits?.(el);return u?u.parts.map(s=>[s,u.lang]):[];
  }));
  Lab.registerPool(QUIZ.flatMap(q=>[q.q,...q.options,q.explain].flatMap(x=>[[x.en,'en'],[x.zh,'zh']])));
  Lab.registerPool(QUIZ.flatMap(q=>[['❌ Not quite. Answer: '+q.options[q.answer].en,'en'],['❌ 不对，正确答案：'+q.options[q.answer].zh,'zh']]));
  Lab.registerPool(['Haemorhous mexicanus','Haemorhous purpureus','CC BY-SA 3.0'].flatMap(s=>[[s,'en'],[s,'zh']]));
 }
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:.15}).observe($('bird-pair'));
 document.addEventListener('visibilitychange',schedule);
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches){touring=false;schedule();renderTour();}});
 render();schedule();
});
})();
