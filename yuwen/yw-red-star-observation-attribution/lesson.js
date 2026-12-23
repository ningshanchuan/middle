/* All book material below is a short lesson paraphrase. No invented quotation is attributed to Snow. */
(() => {
  'use strict';
  const pool = [];
  const B = (en, zh) => { const text = {en, zh}; pool.push(text); return text; };
  const $ = s => document.querySelector(s);
  const L = text => Lab.L(text);
  const types = {
    direct:B('Direct observation', '亲见亲历'),
    report:B('Attributed report', '注明来源的转述'),
    unknown:B('Unresolved', '待核实')
  };
  const empty = B('Choose a detail above, then file it here.', '点选上方的细节，再放入笔记。');
  const T = {
    pause:B('Ⅱ Pause motion', 'Ⅱ 暂停动画'), play:B('▶ Resume motion', '▶ 继续动画'),
    edit:B('Select this note', '选择此记录'),
    theatreCaption:B('Tap a numbered detail to trace its source. The interview shown here took place the next day.', '点选图中编号，追踪细节来源。图中的采访发生在次日。'),
    tennisCaption:B('Tap a numbered detail from Snow’s tennis account. Positions and player drawings are illustrative.', '点选图中编号，查看斯诺的网球记录。人物和位置均为示意。'),
    sceneTitle:B('A schematic of the outdoor theatre described by Snow', '斯诺笔下露天演出的示意图'),
    tennisTitle:B('A schematic of the tennis activity described by Snow', '斯诺笔下网球活动的示意图'),
    sceneDesc:B('A small stage beside a river, with people sitting on grass. A line leads to a notebook.', '河边的小舞台，观众坐在草地上。一条线连向笔记本。'),
    tennisDesc:B('Two players on a rough court. A line connects the activity to a notebook.', '两位球员在不平整的球场上活动。一条线把活动连到笔记本。'),
    sourceLabel:B('Source clue', '来源线索'),
    nowLabel:B('This lesson', '本页'),
    nowDetail:B('Brief paraphrase', '简要改写'),
    snowLabel:B('Edgar Snow', '埃德加·斯诺'),
    textLabel:B('Book account', '书中记录'),
    sourceNote:B('Evidence note', '查证说明'),
    noSource:B('Source unidentified', '来源未明'),
    practice:B('Practice claim', '练习说法'),
    unknownMiddle:B('No verified passage', '尚无可核对的原文'),
    sceneGroup:B('Scene', '场景'),
    pinGroup:B('Scene details', '场景细节'),
    reduced:B('Reduced motion enabled', '已减少动态效果'),
    replayHint:B('Resume motion to replay the source path.', '继续动画后可重放来源路径。'),
    fileGroup:B('Notebook heading', '笔记栏目'),
    placePhoto:B('A green facade and memorial display at the former residence of Edgar and Helen Snow in Beijing', '北京斯诺夫妇故居旧址的绿色门面与纪念陈设'),
    clear:B('Notebook cleared. Choose a source to begin again.', '笔记已清空。可以重新选择来源。'),
    draftsCleared:B('Both drafts have been cleared.', '两份草稿已清空。'),
    kept:B('The heading matches the source clue. Keep the attribution and chapter when writing.', '栏目与来源线索相符。写作时保留归属和章节。'),
    mismatchDirect:B('This note describes Snow’s own observation or participation. Its evidence note stays attached wherever you file it.', '这条记录写的是斯诺的亲见或亲历。移动栏目后，查证说明仍会保留。'),
    mismatchReport:B('This information comes through an interview. Moving it cannot make Snow a witness to the earlier events.', '这条信息来自采访。移动栏目，不能让斯诺成为往事的目击者。'),
    mismatchUnknown:B('This practice claim lacks a verified passage. A notebook heading cannot supply the missing source.', '这条练习说法缺少可核对的原文。笔记栏目不能补上缺失的出处。'),
    attributionStart:B('According to Wei Kung-chih, as recorded by Snow,', '据斯诺记录的危拱之介绍，'),
    attributionBody:B('the troupes toured villages and the front.', '剧团到各村和前线巡回演出。'),
    hide:B('Hide the attribution', '隐去来源标记'), show:B('Restore the attribution', '补回来源标记'),
    withSource:B('The sentence identifies the interview source. Snow records Wei’s account of the troupes’ work.', '这句话保留了采访来源。斯诺记录的是危拱之对剧团工作的介绍。'),
    withoutSource:B('The speaker has disappeared. A reader can no longer see that this information came through Wei’s account.', '说话人被省去了。读者无法从句中看出，这条信息来自危拱之的介绍。'),
    compareTheatre:B('Theatre only', '只看演出'), compareTennis:B('Tennis only', '只看网球'), compareBoth:B('Side by side', '并排比较'),
    compareA:B('A shared audience space', '共同的观演场地'),
    compareAText:B('Snow describes people sitting on grass. The seating detail makes the performance scene concrete.', '斯诺写观众坐在草地上。座位细节使演出场景具体可见。'),
    compareALocation:B('Chinese: Part III, Red Theatre. English: Part III, chapter 5.', '中文：第三篇《红军剧社》。英文：第三部分第五章。'),
    compareB:B('A game the reporter joined', '记者参加的一场活动'),
    compareBText:B('Snow describes playing tennis and using several languages during the game. His participation identifies the viewpoint.', '斯诺写自己打网球，以及活动中的多种语言。他亲自参加，说明了观察的角度。'),
    compareBLocation:B('Chinese: Part X, Life in Pao An. English: Part XI, chapter 2.', '中文：第十篇《保安的生活》。英文：第十一部分第二章。')
  };
  const sources = [
    {id:'stage', scene:'theatre', type:'direct', label:B('The stage', '舞台'),
      text:B('Snow describes an open-air stage made from an old temple. The audience gathers beside the river.', '斯诺写到一座由旧庙改成的露天舞台。观众在河畔聚集。'),
      reason:B('The chapter opens with his journey to the performance. This is part of the scene he describes seeing.', '本章开头交代他前去观看演出。这属于他描述的现场所见。'),
      origin:B('Theatre setting', '演出现场'), via:B('Observed by Snow', '斯诺的现场观察'), x:277,y:227},
    {id:'seats', scene:'theatre', type:'direct', label:B('The seating', '座位'),
      text:B('Snow records audience members sitting on grass, with no preferred seats.', '斯诺记下观众坐在草地上，没有优待座位。'),
      reason:B('This supports a statement about seating at this performance. It does not reveal every spectator’s thoughts.', '这支持对本次演出座位情况的描述。它无法说明每位观众的想法。'),
      origin:B('Audience area', '观众所在的草地'), via:B('Observed by Snow', '斯诺的现场观察'), x:284,y:357},
    {id:'wei', scene:'theatre', type:'report', label:B('The interview', '采访'),
      text:B('According to Wei Kung-chih, as recorded by Snow, the troupes toured villages and the front.', '据斯诺记录的危拱之介绍，剧团到各村和前线巡回演出。'),
      reason:B('The chapter moves from the performance to a next-day interview with the director. Keep the speaker when paraphrasing.', '本章由演出转到次日对剧社社长的采访。改写时应保留说话人。'),
      origin:B('Wei Kung-chih', '危拱之'), via:B('Interviewed by Snow', '斯诺采访并记录'), x:578,y:328},
    {id:'feelings', scene:'theatre', type:'unknown', label:B('A loose claim', '一条无出处的说法'),
      text:B('Every audience member felt exactly the same about the performance.', '每位观众对演出的感受完全一样。'),
      reason:B('An invented practice claim, not Snow’s words. No passage is supplied. Crowd behavior cannot establish identical feelings.', '这是本页设置的练习说法，并非斯诺原话。未提供出处；群体动作不能证明感受相同。'),
      origin:B('Uncredited note', '未署来源的便条'), via:B('Source still needed', '还需寻找出处'), x:337,y:368},
    {id:'participation', scene:'tennis', type:'direct', label:B('Taking part', '亲自参加'),
      text:B('Snow describes playing tennis in Pao An on a court with stones.', '斯诺写自己在保安打网球，球场上有石子。'),
      reason:B('He places himself in the activity. The rough surface is a concrete detail from his account.', '他交代自己参加了活动。场地不平是记录中的具体细节。'),
      origin:B('Tennis activity', '网球活动'), via:B('Played by Snow', '斯诺亲自参加'), x:321,y:273},
    {id:'languages', scene:'tennis', type:'direct', label:B('The languages', '使用的语言'),
      text:B('Snow describes Chinese, English, and Russian being used during the tennis game.', '斯诺记下网球活动中使用了中文、英文和俄文。'),
      reason:B('This comes from an activity he joined. It supports a detail about communication during that game.', '这来自他亲自参加的活动。它支持对当时交流方式的描述。'),
      origin:B('Conversation at tennis', '网球活动中的交流'), via:B('Heard and joined by Snow', '斯诺听到并参与交流'), x:433,y:349},
    {id:'same-day', scene:'tennis', type:'unknown', label:B('A date to check', '待查的日期'),
      text:B('The tennis game happened on the same day as the theatre performance.', '网球活动与那次演出发生在同一天。'),
      reason:B('An invented practice claim, not a quotation. These selected details provide no shared date. Check time clues in both chapters.', '这是本页设置的练习说法，非引文。所选细节没有共同日期；需查两章的时间线索。'),
      origin:B('Unverified chapter link', '未核实的跨章联系'), via:B('Date evidence needed', '还需日期证据'), x:379,y:283}
  ];
  const questions = [
    {q:B('Snow describes sitting with an audience. What kind of evidence is his description?', '斯诺描述自己与观众一起观看演出。这属于哪类材料？'),options:[B('A firsthand account of that scene', '对该场景的亲历记录'),B('An account of every performance', '对所有演出的记录'),B('A survey of everyone’s feelings', '对所有人感受的调查')],answer:0,explain:B('Being present supports a firsthand scene. Its scope remains that event and what he could observe.', '在场经历支持亲历记录。范围仍限于那次活动及他能够观察的内容。')},
    {q:B('Wei tells Snow about earlier theatre work. Which paraphrase preserves the source?', '危拱之向斯诺介绍此前的剧团工作。哪种改写保留了来源？'),options:[B('Snow personally watched all the tours.', '斯诺亲自看过全部巡演。'),B('According to Wei, as recorded by Snow, the troupes toured villages.', '据斯诺记录的危拱之介绍，剧团到村庄巡演。'),B('Everyone knows the troupes toured villages.', '人人都知道剧团到村庄巡演。')],answer:1,explain:B('The wording identifies Wei as the information source and Snow as the recorder.', '这句话说明信息来自危拱之，斯诺是记录者。')},
    {q:B('A chapter says “I.” What should you check before calling an event Snow’s own experience?', '章中出现“我”。判断是不是斯诺亲历前，还要查什么？'),options:[B('Whether the sentence is long', '句子是否很长'),B('Whether the paragraph contains a picture', '段落是否配图'),B('Who is speaking and whether a quoted account is underway', '是谁在说话，是否正在引用他人的讲述')],answer:2,explain:B('First-person words inside an interview may belong to the interviewee. Read the surrounding attribution.', '采访中的第一人称可能属于受访者。要读前后的归属说明。')},
    {q:B('Where is “Life in Pao An” in the two reference editions on this page?', '本页两种参考版本中，《保安的生活》各在哪里？'),options:[B('Chinese Part X; revised English Part XI', '中文第十篇；英文修订版第十一部分'),B('Part III in both', '两版都在第三篇或第三部分'),B('Every edition uses the same page number', '所有版本页码都一样')],answer:0,explain:B('The contents lists differ. Chapter titles help locate corresponding passages across editions.', '两版目录的篇号不同。章名能帮助跨版本定位对应内容。')},
    {q:B('A note claims that the theatre and tennis scenes share a date. What is the next step?', '便条说演出和网球活动发生在同一天。接着该做什么？'),options:[B('Use the illustration as proof', '用插图证明'),B('Copy the claim without a source', '直接抄写这条说法'),B('Keep it unresolved and check date clues in both chapters', '标为待核实，查两章的日期线索')],answer:2,explain:B('Sharing a setting does not establish a shared date. Look for explicit timing evidence.', '地点相同不能证明日期相同。需要明确的时间证据。')},
    {q:B('What can the description of people sitting on grass support?', '观众坐在草地上的描写，能支持什么？'),options:[B('Every spectator agreed with every scene', '所有观众都赞同每个节目'),B('A detail about the seating at that performance', '该次演出的座位情况'),B('The exact audience count shown in our drawing', '本页示意图中的观众数量')],answer:1,explain:B('The observation supports seating details. Feelings and a measured audience count need additional evidence.', '观察能支持座位细节。内心感受和准确人数需要其他证据。')},
    {q:B('You restate a passage using your own words. What should remain?', '用自己的话概括原文时，应该保留什么？'),options:[B('The source and any important attribution', '出处和重要的归属说明'),B('Quotation marks around the changed wording', '给改动过的措辞加上引号'),B('A page number from any edition', '任意版本的一个页码')],answer:0,explain:B('A paraphrase still uses another author’s information. Cite it and preserve who supplied a reported claim.', '改写仍使用了原作者的信息。应注明出处，保留转述内容的提供者。')},
    {q:B('How can the theatre and tennis scenes be compared responsibly?', '怎样合理比较演出和网球这两处场景？'),options:[B('Treat them as evidence about every person’s daily life', '用它们代表所有人的日常生活'),B('Use them to establish identical feelings', '用它们证明人们感受相同'),B('Describe the recreation recorded in each, with separate locations', '比较各自记录的文娱活动，并分别注明章节')],answer:2,explain:B('Compare specific details and cite both locations. Keep the limits of each observation visible.', '比较具体细节，分别引用两处章节。要说明各自观察的范围。')}
  ];
  let selected = 'stage', scene = 'theatre', filed = {}, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hasAttribution = true, comparison = 'both', feedback = null, replayTimer;
  let pinyinTimer;
  const current = () => sources.find(s => s.id === selected);
  const el = (tag, text, cls) => { const n=document.createElement(tag); if(text) n.textContent=L(text); if(cls) n.className=cls; return n; };
  // Lesson-specific names supplement the shared pinyin dictionary without editing it.
  function localPinyin(){
    document.querySelectorAll('ruby.rs-py').forEach(r=>r.replaceWith(document.createTextNode(r.firstChild.nodeValue)));
    if(Lab.lang!=='zh'||document.querySelector('.lab-py')?.getAttribute('aria-pressed')==='false')return;
    const readings={'危拱之':'Wēi Gǒngzhī','斯诺':'Sīnuò','转述':'zhuǎnshù','归属':'guīshǔ'};
    const re=/危拱之|斯诺|转述|归属/g;
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>{re.lastIndex=0;return n.parentElement&&!n.parentElement.closest('script,style,textarea,input,select,svg,ruby,.lab-nav,[data-read-live]')&&re.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
    const texts=[];while(walker.nextNode()){texts.push(walker.currentNode);re.lastIndex=0;}
    for(const n of texts){re.lastIndex=0;const frag=document.createDocumentFragment();let start=0,m;while((m=re.exec(n.nodeValue))){frag.append(document.createTextNode(n.nodeValue.slice(start,m.index)));const ruby=document.createElement('ruby');ruby.className='rs-py';ruby.append(document.createTextNode(m[0]));const rt=document.createElement('rt');rt.textContent=readings[m[0]];ruby.append(rt);frag.append(ruby);start=m.index+m[0].length;}frag.append(document.createTextNode(n.nodeValue.slice(start)));n.replaceWith(frag);}
  }
  function schedulePinyin(){clearTimeout(pinyinTimer);pinyinTimer=setTimeout(localPinyin,60);}
  function renderDetails() {
    const host=$('#detail-buttons'); host.replaceChildren();
    const pins=$('#scene-pins');pins.replaceChildren();
    sources.filter(s=>s.scene===scene).forEach((s,i)=>{
      const b=el('button',s.label);b.type='button';b.dataset.source=s.id;b.setAttribute('aria-label',L(s.label));b.setAttribute('aria-controls','selected-note source-chain');b.onclick=()=>select(s.id);host.append(b);
      if(s.type==='unknown')return;
      const pin=document.createElement('button');pin.type='button';pin.dataset.pin=s.id;pin.className='scene-pin';pin.style.left=(s.x/760*100)+'%';pin.style.top=(s.y/460*100)+'%';pin.setAttribute('aria-label',L(s.label));pin.title=L(s.label);pin.setAttribute('aria-controls','selected-note source-chain');const n=document.createElement('span');n.setAttribute('aria-hidden','true');n.textContent=String(i+1);pin.append(n);pin.onclick=()=>select(s.id);pins.append(pin);
    });
    pins.setAttribute('aria-label',L(T.pinGroup));
  }
  function replay() {
    clearTimeout(replayTimer); const host=$('#exhibit');host.classList.remove('replaying');
    if(paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    // Replay the selected source path without changing the selected note or notebook.
    void host.offsetWidth; host.classList.add('replaying');
    replayTimer=setTimeout(()=>host.classList.remove('replaying'),850);
  }
  function select(id, focus=false) {
    const s=sources.find(s=>s.id===id);if(!s)return;
    selected=id; if(scene!==s.scene){scene=s.scene;renderDetails();}
    feedback=null;renderSelected();renderFeedback();replay();
    if(focus) $(`[data-source="${id}"]`)?.focus();
  }
  function renderSelected() {
    const s=current();
    document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===scene)));
    document.querySelectorAll('[data-source]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.source===selected)));
    document.querySelectorAll('[data-pin]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pin===selected)));
    $('#theatre-art').toggleAttribute('hidden',scene!=='theatre');$('#tennis-art').toggleAttribute('hidden',scene!=='tennis');
    $('#picture-caption').textContent=L(scene==='theatre'?T.theatreCaption:T.tennisCaption);
    $('#scene-title').textContent=L(scene==='theatre'?T.sceneTitle:T.tennisTitle);
    $('#scene-desc').textContent=L(scene==='theatre'?T.sceneDesc:T.tennisDesc);
    $('#source-kind').textContent=L(types[s.type]);$('#source-text').textContent=L(s.text);$('#source-reason').textContent=L(s.reason);
    $('#detail-ring').setAttribute('cx',s.x);$('#detail-ring').setAttribute('cy',s.y);
    $('#source-path').setAttribute('d',`M${s.x} ${s.y}Q${(s.x+622)/2} ${Math.min(s.y,250)-80} 622 403`);
    const chain=$('#source-chain');chain.replaceChildren();
    const nodes=s.type==='unknown'?[[s.origin,T.noSource],[T.unknownMiddle,s.via],[T.nowLabel,T.practice]]:[[s.origin,s.via],[T.snowLabel,T.textLabel],[T.nowLabel,T.nowDetail]];
    nodes.forEach(([a,b],i)=>{if(i){const arrow=el('span',null,'chain-arrow');arrow.textContent='→';arrow.setAttribute('aria-hidden','true');chain.append(arrow);}const node=el('div',null,'chain-node');node.append(el('b',a),el('span',b));chain.append(node);});
    Object.entries(types).forEach(([id,text])=>{const b=$(`[data-file="${id}"]`);b.textContent=L(text);b.setAttribute('aria-label',L(text));b.setAttribute('aria-pressed',String(filed[selected]===id));});
    $('#scene-switch').setAttribute('aria-label',L(T.sceneGroup));$('#file-buttons').setAttribute('aria-label',L(T.fileGroup));
    schedulePinyin();
  }
  function renderNotebook() {
    Object.keys(types).forEach(type=>{
      const host=$('#bin-'+type);host.replaceChildren();
      const entries=sources.filter(s=>filed[s.id]===type);
      if(!entries.length)host.append(el('p',empty,'small'));
      entries.forEach(s=>{const card=el('article',null,'note-card');card.dataset.note=s.id;card.append(el('small',types[s.type]),el('p',s.text),el('small',T.sourceNote),el('p',s.reason));const b=el('button',T.edit);b.type='button';b.setAttribute('aria-label',L(T.edit)+': '+L(s.label));b.onclick=()=>{select(s.id,true);$('#exhibit').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};card.append(b);host.append(card);});
    });
    const n=Object.keys(filed).length;
    $('#notebook-status').textContent=Lab.lang==='zh'?`已存 ${n} / ${sources.length} 条记录；可随时移动。`:`${n} / ${sources.length} notes filed; move them at any time.`;
    $('#instant-count').textContent=Lab.lang==='zh'?`笔记：${n} / ${sources.length} 条`:`Notebook: ${n} / ${sources.length} notes`;
    schedulePinyin();
  }
  function renderFeedback(){ $('#filing-feedback').textContent=feedback?L(feedback):'';$('#instant-feedback').textContent=feedback?L(feedback):'';schedulePinyin(); }
  function file(type) {
    const s=current();filed[s.id]=type;
    feedback=s.type===type?T.kept:({direct:T.mismatchDirect,report:T.mismatchReport,unknown:T.mismatchUnknown})[s.type];
    renderNotebook();renderSelected();renderFeedback();
  }
  function renderMotion(){const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;$('#motion').textContent=L(reduced?T.reduced:paused?T.play:T.pause);$('#motion').setAttribute('aria-pressed',String(paused));$('#motion').disabled=reduced;$('#replay').disabled=paused||reduced;$('#replay').title=paused||reduced?L(T.replayHint):'';$('#exhibit').classList.toggle('paused',paused||reduced);}
  function renderAttribution(){
    const sentence=$('#attribution-sentence');sentence.replaceChildren();
    if(hasAttribution){sentence.append(el('mark',T.attributionStart),document.createTextNode(Lab.lang==='zh'?'':' '));}
    const body=L(T.attributionBody);sentence.append(document.createTextNode(!hasAttribution&&Lab.lang==='en'?body[0].toUpperCase()+body.slice(1):body));
    $('#attribution-toggle').textContent=L(hasAttribution?T.hide:T.show);$('#attribution-toggle').setAttribute('aria-pressed',String(!hasAttribution));
    $('#attribution-effect').textContent=L(hasAttribution?T.withSource:T.withoutSource);
    $('#attribution-count').textContent=hasAttribution?'1':'0';
    schedulePinyin();
  }
  function renderCompare(){
    $('#compare-controls').replaceChildren();
    [['theatre',T.compareTheatre],['tennis',T.compareTennis],['both',T.compareBoth]].forEach(([id,text])=>{const b=el('button',text);b.type='button';b.dataset.compare=id;b.setAttribute('aria-pressed',String(comparison===id));b.onclick=()=>{comparison=id;renderCompare();$(`[data-compare="${id}"]`).focus();};$('#compare-controls').append(b);});
    const box=$('#comparison-text');box.replaceChildren();
    if(comparison!=='tennis'){const card=el('article');card.append(el('h4',T.compareA),el('p',T.compareAText),el('small',T.compareALocation));box.append(card);}
    if(comparison!=='theatre'){const card=el('article');card.append(el('h4',T.compareB),el('p',T.compareBText),el('small',T.compareBLocation));box.append(card);}
    schedulePinyin();
  }
  function render(){renderDetails();renderSelected();renderNotebook();renderFeedback();renderMotion();renderAttribution();renderCompare();$('#residence-photo').alt=L(T.placePhoto);}
  Lab.ready(()=>{
    $('#file-buttons').setAttribute('role','group');
    Object.keys(types).forEach(type=>{const b=document.createElement('button');b.type='button';b.dataset.file=type;b.onclick=()=>file(type);$('#file-buttons').append(b);});
    document.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{const first=sources.find(s=>s.scene===b.dataset.scene);select(first.id);});
    $('#motion').onclick=()=>{paused=!paused;renderMotion();};$('#replay').onclick=replay;
    $('#reset').onclick=()=>{filed={};selected='stage';scene='theatre';paused=matchMedia('(prefers-reduced-motion: reduce)').matches;hasAttribution=true;comparison='both';feedback=T.clear;clearTimeout(replayTimer);$('#exhibit').classList.remove('replaying');render();};
    $('#attribution-toggle').onclick=()=>{hasAttribution=!hasAttribution;renderAttribution();};$('#attribution-reset').onclick=()=>{hasAttribution=true;renderAttribution();};
    const draftStatus=document.createElement('p');draftStatus.className='small';draftStatus.setAttribute('role','status');$('#draft-clear').after(draftStatus);
    let draftsCleared=false;
    $('#draft-clear').onclick=()=>{$('#report-draft').value='';$('#open-draft').value='';draftsCleared=true;draftStatus.textContent=L(T.draftsCleared);};
    ['#report-draft','#open-draft'].forEach(id=>$(id).addEventListener('input',()=>{draftsCleared=false;draftStatus.textContent='';}));
    Lab.onLang(()=>{draftStatus.textContent=draftsCleared?L(T.draftsCleared):'';});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){paused=true;renderMotion();}});
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches){paused=true;renderMotion();}});
    Lab.onLang(render);
    Lab.quiz($('#quiz'),questions,{count:8});
    // Shared quiz counters are live values, including the final score.
    const liveQuizValues=()=>$('#quiz').querySelectorAll('[data-noread]').forEach(n=>n.setAttribute('data-read-live',''));
    new MutationObserver(liveQuizValues).observe($('#quiz'),{childList:true,subtree:true});liveQuizValues();
    document.addEventListener('click',e=>{if(e.target.closest('.lab-py,#quiz'))schedulePinyin();});
    // Fixed alternatives and the complete shuffled quiz pool. Live counts and user drafts never enter this inventory.
    if(window.Lab && Lab.collectAll && Lab.registerPool){
      const fixed=[...document.querySelectorAll('[data-zh]')].filter(n=>!n.closest('[data-read-live]')).flatMap(n=>[[n.dataset.en||n.textContent,'en'],[n.dataset.zh,'zh']]);
      const assembled=['en','zh'].flatMap(lang=>{
        const join=lang==='zh'?'':' ';
        return [[T.attributionStart[lang]+join+T.attributionBody[lang],lang],[lang==='en'?'The troupes toured villages and the front.':T.attributionBody[lang],lang],...questions.map(q=>[Lab.UI.wrong[lang]+q.options[q.answer][lang],lang])];
      });
      Lab.registerPool([...fixed,...pool.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]),...assembled]);
      // The shared reader speaks the whole caption, including the nested credit line.
      if(Lab.registerPoolBlocks){
        const caption=$('.photograph figcaption').innerHTML;
        Lab.registerPoolBlocks(()=>$('.photograph figcaption'),['en','zh'],(copy,lang)=>{
          copy.innerHTML=caption;
          copy.querySelectorAll('[data-zh]').forEach(n=>{n.textContent=lang==='zh'?n.dataset.zh:(n.dataset.en||n.textContent);});
        });
      }
    }
  });
})();
