(() => {
'use strict';
const $ = s=>document.querySelector(s), all = s=>Array.from(document.querySelectorAll(s));
const clips = [];
const B = (en,zh) => {
  clips.push([en,'en'],[zh,'zh']);
  return {en,zh};
};
const L=Lab.L;
const title=['十五从军征','逢入京使'];
function verse(s, work=0){
  clips.push([s,'zh',{style:'verse',work:title[work]}]);
  return s;
}
const txt=(sel,label)=>{$(sel).textContent=L(label)};
const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
const highlight=s=>s.replace(/阿谁|传语/g,'<em>$&</em>');
const stop=B('Stop','停止'), hear=B('Hear Mandarin','听原句');
const unavailable=B('Audio unavailable. Follow the words on screen.','暂时无法播放声音，请跟着屏幕上的文字读。');
const works=[
 {name:B('I Went to War at Fifteen','十五从军征'),by:B('Anonymous · A Yuefu ballad from Yuefu Shiji (Collection of Yuefu Poetry)','佚名 · 古乐府，选自《乐府诗集》'),
 rows:[
 ['十五从军征，八十始得归。','shí wǔ cóng jūn zhēng bā shí shǐ dé guī',
 B('At fifteen I went to war. Only at eighty could I come home.','十五岁出征，直到八十岁才得以回家。'),
 B('始 means “only then.” 得 means “be able to.” Two ages compress 65 years into ten characters.','始，才。得，能够。两个年龄相隔六十五年，诗里只用了十个字。'),
 B('The opening gives the veteran’s age when he left and when he came home. The phrase “my clothes” at the end supports reading the opening in the veteran’s voice.','开头两句写老兵离家和归来的年龄。结尾说“我衣”，开头也可以读成老兵自述。')],
 ['道逢乡里人：“家中有阿谁？”','dào féng xiāng lǐ rén jiā zhōng yǒu ā shuí',
 B('On the road I meet a fellow villager. “Who is at home?”','路上碰到同乡，我问：“家里还有谁？”'),
 B('道 means “on the road.” 乡里人 is someone from the same village. 阿谁 means “who.”','道，在路上。乡里人，同乡。阿谁，谁。“阿”是前缀。'),
 B('The narrator sets the scene. The veteran speaks directly to someone who might know the answer.','前半句交代相遇，后半句是老兵直接发问。同乡可能知道家里的消息。')],
 ['“遥看是君家，松柏冢累累。”','yáo kàn shì jūn jiā sōng bǎi zhǒng lěi lěi',
 B('“There’s your home in the distance. Grave upon grave among pines and cypresses.”','“远远望去，那就是你家。松柏间，一座坟挨着一座坟。”'),
 B('君 is a respectful “you.” 冢 means a grave mound. 累累 here means many together.','君，对人的尊称。冢，坟墓。累累，众多的样子。'),
 B('The neighbor answers without naming anyone. “Your home” changes our view from the road to the graves.','乡里人接话。“君家”把目光引到远处。说的是坟墓，没有点出一个亲人的名字。')],
 ['兔从狗窦入，雉从梁上飞。','tù cóng gǒu dòu rù zhì cóng liáng shàng fēi',
 B('A hare slips through a hole meant for a dog. A pheasant flies from a roof beam.','野兔从狗洞钻进来，野鸡从房梁上飞起。'),
 B('狗窦 is an opening in a wall for a dog. 雉 is a pheasant.','狗窦，墙上供狗出入的洞。雉，野鸡。'),
 B('The dialogue ends. When the veteran gets home, he sees a hare and a pheasant. The poem mentions nobody coming out to greet him.','对话结束了。老兵回到家，看到野兔和野鸡。诗中没有写谁出来迎他。')],
 ['中庭生旅谷，井上生旅葵。','zhōng tíng shēng lǚ gǔ jǐng shàng shēng lǚ kuí',
 B('Grain grows wild in the courtyard. Mallow grows wild beside the well.','院子里长着野生的谷子，井台上长着野生的葵菜。'),
 B('旅 describes plants that grow without sowing. 葵 is an edible green called mallow.','中庭，院中。井上，井台上。旅，未经播种而生。葵，能吃的葵菜。'),
 B('Listen to the repeated “grows wild.” It suggests how long human hands have been absent.','叙述者连用两个“生旅”。院子和井台似乎很久没人打理了。')],
 ['舂谷持作饭，采葵持作羹。','chōng gǔ chí zuò fàn cǎi kuí chí zuò gēng',
 B('I pound grain to cook a meal. I gather mallow to make soup.','我把谷子舂去壳做饭，采来葵菜煮羹。'),
 B('舂 means pounding grain in a mortar to loosen its husks. 持 means “take.” 羹 here is vegetable soup.','舂，用杵在臼里捣去谷壳。持，拿。羹，这里指菜汤。'),
 B('The veteran cooks the grain and makes soup with the mallow. In the next line, he wonders who he can give it to.','老兵用谷子做饭，用葵菜煮羹。下一句才写他不知道能把饭给谁。')],
 ['羹饭一时熟，不知饴阿谁。','gēng fàn yī shí shú bù zhī yí ā shuí',
 B('Soon the soup and grain are ready. I don’t know who to give it to.','不一会儿羹和饭就熟了，我却不知道能送给谁吃。'),
 B('一时 means “in a little while.” 饴 has the sense of 贻, “give.”','一时，一会儿。饴，同“贻”，送给。'),
 B('No quotation marks introduce a listener. “I don’t know” carries the question inside it.','这里没有引号，也没写谁在听。“不知”里藏着疑问，可以读得像在心里说。')],
 ['出门东向看，泪落沾我衣。','chū mén dōng xiàng kàn lèi luò zhān wǒ yī',
 B('I step outside and look east. Tears fall and soak my clothes.','我走出门向东望，眼泪落下来，沾湿了衣裳。'),
 B('东向 means facing east. 沾 means “wet.”','东向，面向东方。沾，沾湿。'),
 B('“My” finally appears. A gesture and tears close the poem. We never learn what he sees.','“我”字到这里才出现。出门、东望、落泪，诗就停了。眼前有什么，诗没明说。')]
 ]},
 {name:B('Meeting a Messenger Bound for the Capital','逢入京使'),by:B('Cen Shen · Tang dynasty · Four lines of seven characters','唐 · 岑参 · 七言绝句（四句，每句七字）'),
 rows:[
 ['故园东望路漫漫，','gù yuán dōng wàng lù màn màn',
 B('I look east toward home. The road stretches on and on.','向东望故乡，路是那么远。'),
 B('故园 is home. 漫漫 stretches the road out in sound as well as meaning.','故园，故乡。漫漫，路途遥远。两个“漫”读来绵长。'),
 B('The poet faces home. We share his view before another person enters.','诗人朝故乡望去。先写远路，此刻使者还没有出场。')],
 ['双袖龙钟泪不干。','shuāng xiù lóng zhōng lèi bù gān',
 B('Both sleeves are soaked. My tears won’t dry.','两只衣袖都湿透了，眼泪还没干。'),
 B('龙钟 describes wet sleeves here. It can describe old age in other settings.','龙钟，这里是沾湿的样子。别把它读成“老态龙钟”的意思。'),
 B('The poet lets us see his sleeves. Remember this detail when he asks to send good news.','这是诗人给读者看的细节。等读到“报平安”，再回想这双湿袖。')],
 ['马上相逢无纸笔，','mǎ shàng xiāng féng wú zhǐ bǐ',
 B('We meet on horseback. I have no paper or brush.','在马背上相遇，手头没有纸笔。'),
 B('马上 means “on horseback.” 入京使 in the title identifies the traveler heading to the capital.','马上，在马背上。题目中的“入京使”，就是要到京城去的使者。'),
 B('Without paper or a brush, Cen Shen asks the messenger to carry a spoken message to his family.','岑参手头没有纸笔，便请使者给家人捎口信。')],
 ['凭君传语报平安。','píng jūn chuán yǔ bào píng ān',
 B('Please tell my family I’m safe.','拜托你捎个口信，向家里报个平安。'),
 B('凭 asks someone for a favor. 君 means “you.” 传语 means “pass along a spoken message.”','凭，烦请。君，你，指入京使。传语，捎口信。'),
 B('The messenger hears the request first. Cen Shen asks him to tell the family he is safe and leaves his tears out of the message.','使者先听到托付。岑参请他给家人报平安，没有请他提起眼泪。')]
 ]}
];
works.forEach((w,k)=>w.rows.forEach(r=>verse(r[0],k)));
const scenes=[
 [B('02 · Village road','二 · 村口'), '家中有阿谁？',B('“Who is at home?”','“家里还有谁？”'),B('Veteran → Neighbor','老兵 → 乡里人'),B('He meets a man from his village. 阿谁 means “who.” For now, he has someone to ask.','“阿谁”就是“谁”。老兵碰见了同乡，家里的事总算有人可问。')],
 [B('03 · A hand points home','三 · 遥指家门'),'遥看是君家，松柏冢累累。',B('“There’s your home. Grave upon grave among pines and cypresses.”','“远处是你家，松柏间坟墓成群。”'),B('Neighbor → Veteran','乡里人 → 老兵'),B('“Your” refers to the veteran. The neighbor describes graves among pines and cypresses without naming any relatives.','“君”是乡里人对老兵的称呼。乡里人说松柏间坟墓成群，没有提到哪个亲人。')],
 [B('04 · The meal is ready','四 · 羹饭初熟'),'不知饴阿谁。',B('I don’t know who to give it to.','不知道能送给谁吃。'),B('Veteran ↶ A thought','老兵 ↶ 心声'),B('The first “who” asked about family. Now he wants to share a meal. Nobody answers.','刚才问家里有谁，如今饭熟了，却不知给谁吃。诗里没再写谁在听。')],
 [B('05 · Cen Shen on the road','五 · 岑参途中逢使'),'凭君传语报平安。',B('Please tell my family I’m safe.','拜托你捎个口信，向家里报平安。'),B('Poet → Messenger ⇢ Family','诗人 → 入京使 ⇢ 家人'),B('In Cen Shen’s poem, “you” is the messenger. The thread shows where the poet hopes his words will go.','换到《逢入京使》，“君”是眼前的使者。金线指向诗人想捎话给的家人。')]
];
scenes.forEach((s,i)=>verse(s[1],i===3?1:0));
// The prologue traces the journey. The other four paths represent speech.
const opening=[B('01 · The long return','一 · 归来'),works[0].rows[0][0],works[0].rows[0][2],
 B('15 → 80 · 65 years in ten characters','十五岁 → 八十岁 · 十个字，六十五年'),
 B('The opening covers two events 65 years apart in ten characters. 始 means “only then.” Follow the gold line to the village.','诗的开头用十个字交代了相隔六十五年的两件事。“始”是“才”。跟着金线看老兵走到村口。')];
const story=[opening,...scenes];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const duration=7200;
let index=0,playing=false,clock,started,remaining=duration,ended=false;
const pause=B('Pause','暂停'), resume=B('Play','播放');
function turn(i, restart=true){
 index=i;
 if(restart){remaining=duration;ended=false}
 const [name,line,translated,route,detail]=story[i];
 txt('#sceneTitle',name);
 $('#quote').innerHTML=highlight(line).split(/(?<=，)/).map(s=>'<span>'+s+'</span>').join('');
 $('#quote').dataset.work=title[i===4?1:0];
 txt('#meaning',translated); txt('#route',route); txt('#clue',detail);
 all('#stops button').forEach((b,j)=>press(b,j===i));
 $('#picture').setAttribute('aria-label',L(name)+' · '+L(route));
 if(restart)placeScene(i);
}
function motion(go){
 clearTimeout(clock);
 if(playing&&!go)remaining=Math.max(0,remaining-(performance.now()-started));
 playing=go;
 if(go)started=performance.now();
 txt('#motion',go?pause:resume);
 $('#picture').classList.toggle('still',!go);
 if(go) clock=setTimeout(()=>{
   if(index===story.length-1){ended=true;motion(false);return}
   turn(index+1); motion(true);
 },remaining);
}
all('#stops button').forEach((b,i)=>b.onclick=()=>{stopAll();turn(i);motion(false)});
$('#again').onclick=()=>{stopAll();turn(0);motion(true)};
$('#motion').onclick=()=>{const go=!playing;stopAll();if(go&&ended) turn(0);motion(go)};
$('#reset').onclick=()=>{stopAll();turn(0);motion(false)};
reduced.addEventListener('change',()=>{if(reduced.matches) motion(false)});
if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting && playing) motion(false);
}).observe($('#scroll'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll()});

// One cancellable score drives silent rehearsal, the highlighted line and optional speech.
let generation=0, timer=0, current=null, speaking=false;
function setPlayback(owner){
 current=owner;
 for(const b of all('.halt,.end')){
   const local=b.closest('.desk,.score,.book');
   const enabled=owner==='roles'?local.matches('.desk'):owner==='score'?local.matches('.score'):
     (owner==='book'||owner==='line')&&!!local.querySelector('.line.active');
   b.disabled=!enabled;
 }
}
function stopAll(){
 generation++;clearTimeout(timer);
 if(speaking)Lab.stopSpeech();
 speaking=false;setPlayback(null);
 all('main .lit,main .active').forEach(n=>n.classList.remove('lit','active'));
 $('#cue').textContent='';
 txt('#hear',hear);
 $('#soundNote').hidden=true;
 motion(false);
}
function perform(steps,sound,owner){
 stopAll();speaking=sound;
 if(sound) Lab.unhalt?.();
 const id=generation;
 if(owner==='scene')txt('#hear',stop);
 let n=0;
 function play(){
   if(id!==generation) return;
   all('main .lit,main .active').forEach(n=>n.classList.remove('lit','active'));
   if(n===steps.length){speaking=false;setPlayback(null);txt('#hear',hear);return}
   const s=steps[n++];
   s.show?.();
   setPlayback(owner);
   let finished=false;
   function done(ok){
     if(id!==generation||finished)return;
     if(sound&&Lab.speechHalted?.()){stopAll();return}
     if(Lab.speechPaused?.()){timer=setTimeout(()=>done(ok),200);return}
     finished=true;clearTimeout(timer);
     if(!ok){
       sound=false;
       speaking=false;
       showNotice();
     }
     timer=setTimeout(play,ok?90:s.ms);
   }
   if(!sound||!s.say){timer=setTimeout(play,s.ms);return}
   // A paused recording uses no timeout budget. A missing voice can also
   // return a pending handle while the shared manifests are loading.
   let ticks=0;
   function check(){
    if(id!==generation||finished)return;
    if(Lab.speechHalted?.()){stopAll();return}
    if(!Lab.speechPaused?.()){
     ticks++;
     if(ticks>=80){done(false);Lab.stopSpeech();return}
     if(ticks>2&&!window.speechSynthesis&&!Lab.speaking()){done(false);return}
    }
    timer=setTimeout(check,200);
   }
   timer=setTimeout(check,200);
   try{
    const result=Lab.speak(s.say,{lang:s.lang||'zh',rate:.85,onend:done});
    if(!result)done(false);
   }catch{done(false)}
 }
 play();
}
const notice=document.createElement('div');
notice.id='soundNote';notice.hidden=true;notice.setAttribute('role','status');
document.body.append(notice);
let noticeTimer;
function showNotice(){
 clearTimeout(noticeTimer);notice.hidden=false;
 noticeTimer=setTimeout(()=>notice.hidden=true,3600);
}
$('#hear').onclick=()=>current==='scene'?stopAll():perform([{say:story[index][1],ms:1600}],true,'scene');
all('.halt').forEach(b=>b.onclick=stopAll);
document.addEventListener('keydown',e=>{if(e.key==='Escape')stopAll()});
document.addEventListener('click',e=>{
 if(speaking && e.target.closest('.lab-player [data-a="st"],.lab-hsay,.lab-vtest'))stopAll();
},true);

const roles=[
 [B('Spoken question','当面发问'),scenes[0][3],B('The veteran asks his neighbor.','老兵问乡里人。')],
 [B('Reply','开口回答'),scenes[1][3],B('The neighbor speaks to the veteran.','乡里人对老兵说。')],
 [B('Inward thought','心里想'),scenes[2][3],B('The veteran thinks to himself.','老兵心想。')]
];
const reasons=[
 [B('“Who’s at home?” fits a meeting on the road. The next speaker says “your home.”','“家中有阿谁”接在“道逢乡里人”之后。下句的“君家”正好接住这一问。'),
 B('The neighbor now asks the question and answers it himself. We lose the veteran’s eagerness for news.','让乡里人先问，接着又由他自己说“君家”。这样读，老兵打听亲人的急切就听不见了。'),
 B('A private thought makes the reply puzzling. The neighbor seems to answer words he never heard.','若第一声只在心里，乡里人怎么接得上话？“遥看”这一答就显得突然了。')],
 [B('This puts the neighbor at the meal. The last meeting we read about was on the road.','这样读，仿佛同乡还在饭桌旁。诗里只写了路上相逢，没写他跟进家门。'),
 B('Now the neighbor wonders who might share the meal. Yet it was the veteran who gathered greens and cooked.','这样读，倒像是乡里人发愁把饭给谁。可刚才采葵做饭的是老兵。'),
 B('“I don’t know” fits an inward turn. No one answers. The next line follows his steps outside.','“不知”把话收回心里。下文没有应答，只写他出门东望。')]
];
const trialNames=[B('A reading supported by the poem','顺着诗句读'),B('Trial reading · roles changed','换个角色试读')];
const tagNames=[B('① who','① 阿谁'),B('② who','② 阿谁')];
let rolesNow=[0,2], chosen=0;
function staging(){
 const target=all('#lanes button').indexOf(document.activeElement);
 all('#tags button').forEach((btn,i)=>press(btn,chosen===i));
 $('#lanes').innerHTML=roles.map(([role,path],i)=>{
   const chips=rolesNow.map((r,k)=>r===i?'<span class="'+(chosen===k?'selected':'')+'">'+L(tagNames[k])+'</span>':'').join('');
   return '<button aria-pressed="'+(i===rolesNow[chosen])+'"><b>'+L(role)+'</b><small>'+L(path)+'</small><span class="chips">'+(chips||'—')+'</span></button>';
 }).join('');
 all('#lanes button').forEach((btn,i)=>{
   btn.onclick=()=>{stopAll();rolesNow[chosen]=i;staging()};
   if(target===i)btn.focus({preventScroll:true});
 });
 txt('#trial',trialNames[+(rolesNow[0]!==0||rolesNow[1]!==2)]);
 txt('#reason',reasons[chosen][rolesNow[chosen]]);
}
all('#tags button').forEach((b,i)=>b.onclick=()=>{stopAll();chosen=i;staging()});
$('#restore').onclick=()=>{stopAll();chosen=0;rolesNow=[0,2];staging()};
function rehearsal(sound){
 const steps=[];
 [0,1,2].forEach((i)=>{
   const r=i===1?1:rolesNow[i/2], label=roles[r][2], line=scenes[i][1];
   const show=content=>{
    (i===1?$('.fixed'):all('#lanes button')[r]).classList.add('active');
    $('#cue').innerHTML=content;
   };
   steps.push({say:L(label),lang:Lab.lang,ms:1200,show:()=>show(L(label))});
   steps.push({say:line,ms:2600,show:()=>show('<b>'+L(label)+'</b><span lang="zh" class="verse" data-nopy>'+line+'</span>'+L(scenes[i][2]))});
 });
 perform(steps,sound,'roles');
}
$('#listen').onclick=()=>rehearsal(true);
$('#run').onclick=()=>rehearsal(false);

const bird=B('A male pheasant with a white collar and patterned copper feathers.','一只雄雉，颈边围着白色羽环，身上是带斑纹的铜色羽毛。');
const zoom=[B('Feather detail · 2×','看羽纹 · 2 倍'),B('Full photo · 1×','看全图 · 1 倍')];
$('#zoom').onclick=()=>txt('#zoom',zoom[+$('#bird').classList.toggle('zoomed')]);
$('#bird').onerror=()=>{
 $('#zoom').hidden=$('#bird').hidden=true;
 $('#birdFallback').hidden=false;
 txt('#birdFallback',bird);
};
if($('#bird').complete&&!$('#bird').naturalWidth)$('#bird').onerror();

const bookButtons=[B('Hear whole poem','听全诗'),B('Hear this line','听本句')];
const expanded=new Set(['0-3','1-3']);
const mode={py:true,translation:true,parallel:false};
function ruby(text,syllables){
 let i=0;const tones=syllables.split(' ');
 return text.split(/(?<=[，：])/).map(s=>'<span>'+[...s].map(c=>/[\u3400-\u9fff]/.test(c)?'<ruby>'+c+'<rt aria-hidden="true">'+tones[i++]+'</rt></ruby>':c).join('')+'</span>').join('');
}
function bookState(){
 for(const key in mode)press($('#'+key),mode[key]);
 $('#books').classList.toggle('no-pinyin',!mode.py);
 all('.gloss').forEach(n=>n.hidden=!mode.translation);
 all('.other').forEach(n=>n.hidden=!mode.parallel);
}
for(const key in mode)$('#'+key).onclick=()=>{
 mode[key]=!mode[key];
 if(key==='parallel'&&mode.parallel)mode.translation=true;
 if(!mode.translation)mode.parallel=false;
 bookState();
};
function printBooks(){
 const other=Lab.lang==='en'?'zh':'en';
 $('#books').innerHTML=works.map((w,k)=>`<article class="book card">
  <div class="booktop"><div><h3>${L(w.name)}</h3>
  ${Lab.lang==='en'?'<b lang="zh" data-nopy>'+title[k]+'</b> · ':''}<span class="caption" data-nopy>${L(w.by)}</span></div>
  <div class="tools"><button data-speak class="whole">${L(bookButtons[0])}</button><button class="end">${L(stop)}</button></div></div>
  ${w.rows.map(([s,py,t,words,voice],j)=>{
   const id=k+'-'+j, open=expanded.has(id);
   return `<div class="line ${open?'open':''}" id="row${id}">
    <button class="fold" aria-expanded="${open}" aria-controls="more${id}">
     <span class="original" data-nopy lang="zh" data-read-style="verse" data-work="${title[k]}">${ruby(s,py)}</span>
     <span class="gloss"><span>${L(t)}</span><span class="other" lang="${other}">${t[other]}</span></span><span class="sign" aria-hidden="true">${open?'−':'+'}</span>
    </button>
    <div class="detail" id="more${id}" ${open?'':'hidden'}><p>${L(words)}</p><p>${L(voice)}</p>
    <div class="tools"><button data-speak class="single">${L(bookButtons[1])}</button><button class="end">${L(stop)}</button></div></div></div>`;
  }).join('')}</article>`).join('');
 all('.book').forEach((book,k)=>{
   const steps=works[k].rows.map(([say],j)=>{
    const id=k+'-'+j,row=$('#row'+id);
    row.querySelector('.fold').onclick=e=>{
     if(current==='line'&&row.matches('.active.open'))stopAll();
     const open=row.classList.toggle('open');
     e.currentTarget.setAttribute('aria-expanded',open);
     row.querySelector('.sign').textContent=open?'−':'+';
     row.querySelector('.detail').hidden=!open;
     if(open)expanded.add(id);else expanded.delete(id);
    };
    return {say,ms:2300,show:()=>row.classList.add('active')};
   });
   book.querySelector('.whole').onclick=()=>perform(steps,true,'book');
   book.querySelectorAll('.single').forEach((b,j)=>b.onclick=()=>perform([steps[j]],true,'line'));
   book.querySelectorAll('.end').forEach(b=>b.onclick=stopAll);
 });
 bookState();
}
const parts=[['不知','饴','阿谁'],['凭君','传语','报平安']];
const notes=[
 [B('Read through to 阿谁, “who,” in one breath to keep “I don’t know” together with what he wonders about.','一气读到“阿谁”，把“不知”和他想知道的事连起来。'),
 B('Hold after “I don’t know.” For a beat, we wait with him.','在“不知”后停一拍。听的人也跟着他等了等。'),
 B('Pause after “give” so 阿谁, “who,” stands on its own. This emphasizes that he does not know who can take the meal.','停在“饴”后面，单独读“阿谁”，突出老兵不知道把饭给谁。'),
 B('Two breaks isolate “give.” They can sound hesitant, but may split the thought too much.','两处都停，单留下一个“饴”。能读出迟疑，也可能把意思读散。')],
 [B('One quick request suits a brief meeting on horseback.','一口气说完，像是两马相逢，赶紧托人捎信。'),
 B('Hold after “you.” The poet catches the messenger’s attention before making his request.','在“凭君”后略停，像先叫住使者，再说托付的事。'),
 B('A break before “I’m safe” sets the message apart from the request.','停在“传语”后面，让家人要听的“报平安”更清楚。'),
 B('Two breaks separate the listener, the task and the news. This slows a hurried meeting.','两处都停，听众、托付、消息分明。匆匆相逢也就读得从容了些。')]
];
const edits=[
 [B('Pause after “I don’t know”','在“不知”后停一拍'),B('Pause after “give”','在“饴”后停一拍')],
 [B('Pause after “you”','在“凭君”后停一拍'),B('Pause after “pass along”','在“传语”后停一拍')]
];
parts.forEach((words,k)=>words.forEach((_,i)=>{for(let j=i+1;j<=3;j++)verse(words.slice(i,j).join(''),k)}));
const pauses=[1,2];
function drawMusic(){
 $('#music').innerHTML=parts.map((row,k)=>`<div class="song"><div><b>${L(scenes[k+2][3])}</b>
 <div class="phrases" data-nopy>${row.map((s,j)=>'<span lang="zh">'+s+'</span>'+(j===2?'':'<button aria-label="'+L(edits[k][j])+'"></button>')).join('')}</div>
 <p class="caption">${L(scenes[k+2][2])}</p></div><p class="effect" aria-live="polite"></p></div>`).join('');
 all('.song').forEach((song,k)=>song.querySelectorAll('button').forEach((btn,j)=>{
  btn.onclick=()=>{stopAll();pauses[k]^=(1<<j);markMusic()};
 }));
 markMusic();
}
function markMusic(){
 all('.song').forEach((song,k)=>{
  song.querySelectorAll('button').forEach((btn,j)=>{
   const on=!!(pauses[k]&(1<<j));
   press(btn,on);btn.textContent=on?'│':'·';
  });
  song.querySelector('.effect').textContent=L(notes[k][pauses[k]]);
 });
}
function beat(sound){
 const steps=[];
 all('.song').forEach((song,k)=>{
   const words=Array.from(song.querySelectorAll('.phrases span'));
   let group=[];
   words.forEach((word,j)=>{
    group.push(word);
    if(j!==2&&!(pauses[k]&(1<<j)))return;
    const nodes=group; group=[];
    steps.push({say:nodes.map(n=>n.textContent).join(''),ms:450*nodes.length+350,
     show:()=>nodes.forEach(n=>n.classList.add('lit'))});
    if(j<2)steps.push({ms:700,show:()=>song.querySelectorAll('button')[j].classList.add('lit')});
   });
   if(!k)steps.push({ms:950});
 });
 perform(steps,sound,'score');
}
$('#watchBeat').onclick=()=>beat(false);
$('#hearBeat').onclick=()=>beat(true);
$('#resetBeat').onclick=()=>{stopAll();pauses[0]=1;pauses[1]=2;markMusic()};
$('#clearBeat').onclick=()=>{stopAll();pauses.fill(0);markMusic()};

const standard=B('Chinese language arts · Grade 9, volume 2, Unit 6 · Grade 7, volume 2, poetry recitation · Georgia 7.T.T.4','统编语文九年级下册第六单元 · 七年级下册课外古诗词诵读 · 佐治亚州 7.T.T.4');
const questions=[
 {q:B('Which word makes the wait from fifteen to eighty feel especially long?','哪一个字格外写出了从十五岁等到八十岁的漫长？'),
 options:[B('始 · only then','始，才'),B('军 · army','军，军队'),B('归 · return','归，回来')],
 answer:0,explain:B('始 means “only then.” The veteran could only return home at eighty.','“始”是“才”的意思，说明老兵到八十岁才得以回家。')},
 {q:B('Who hears the first “who” on the road?','路上第一声“阿谁”说给谁听？'),
 options:[B('The messenger','入京使'),B('A fellow villager','乡里人'),B('A relative at the table','桌旁的亲人')],
 answer:1,explain:B('The veteran meets a villager. The reply addresses the veteran as “you.”','“道逢乡里人”点明相遇。对方又用“君家”接过老兵的话。')},
 {q:B('Which detail does the work of an indirect answer?','哪一处细节在间接回答老兵的问题？'),
 options:[B('The age when he left','十五从军征'),B('The lack of paper and brush','马上相逢无纸笔'),B('Graves among pines and cypresses','松柏冢累累')],
 answer:2,explain:B('The neighbor describes graves. The listener has to infer what that may mean for the family.','乡里人没说家人的下落，只说坟墓成群。老兵得自己听出话里的意思。')},
 {q:B('What do 旅 and 舂 tell us about the meal?','“旅”和“舂”让我们看出这顿饭是怎么来的？'),
 options:[B('The grain grew wild. He pounded it to remove the husks.','谷子自己长出来，他捣去谷壳。'),B('A traveler brought the grain. He planted it.','旅人送来谷子，他把谷子种下。'),B('He bought grain and boiled it into soup.','他买来谷子，煮成了羹。')],
 answer:0,explain:B('旅 describes unsown plants. 舂 is the work of pounding grain. He uses mallow for soup.','“旅”是未经播种而生。“舂”是捣去谷壳。用来做羹的是葵菜。')},
 {q:B('How does the second “who” change the sentence?','第二声“阿谁”所在的句子有什么变化？'),
 options:[B('It begins a new direct question to the neighbor.','又向乡里人直接提问。'),B('It puts a question inside “I don’t know.”','把疑问放在“不知”里面。'),B('It names the person who receives the meal.','说出了接饭人的姓名。')],
 answer:1,explain:B('The statement leaves the recipient unknown. Nobody replies before the veteran steps outside.','不知道把饭送给谁。下句就写出门，没有人回答。')},
 {q:B('How does “you” change between “your home” and “please tell them”?','“君家”和“凭君”里的“君”分别指谁？'),
 options:[B('Neighbor, then family','乡里人、家人'),B('Messenger, then poet','入京使、诗人'),B('Veteran, then messenger','老兵、入京使')],
 answer:2,explain:B('The neighbor addresses the veteran. Cen Shen asks the messenger to carry news to his family.','乡里人对老兵说“君家”。岑参用“凭君”请使者向家里捎话。')},
 {q:B('Which pause gives the news for the family a phrase of its own?','怎样停顿，更能单独突出家人要听到的消息？'),
 options:[B('Please tell them | I’m safe.','凭君传语｜报平安。'),B('Please | tell them I’m safe.','凭君｜传语报平安。'),B('We meet on horseback | without paper or brush.','马上｜相逢无纸笔。')],
 answer:0,explain:B('Pausing before “I’m safe” gives the news its own beat. A pause after “please” highlights the appeal.','“报平安”单独成一组，消息就突出了。停在“凭君”后，更突出托付的语气。')},
 {q:B('Which comparison matches both poems?','哪种比较有两首诗的原文作依据？'),
 options:[B('Both families send a reply.','两家人都回了话。'),B('One has food to share but sees nobody. The other has a messenger.','一人饭熟无人可赠，一人有使者可托。'),B('Both men know their news arrived.','两人都知道消息送到了。')],
 answer:1,explain:B('The veteran wonders who might share his food. The poet asks for help. Neither ending shows a family reply.','“不知饴阿谁”写无人可赠。“凭君传语”写有人可托。两首都没写家人的回音。')}
];
B('Male pheasant · Oxfordshire, England, 2014 · Charles J. Sharp · Wikimedia Commons · CC BY-SA 4.0','雄雉 · 英国牛津郡，2014 年 · Charles J. Sharp · 维基共享资源 · CC BY-SA 4.0');
verse('“遥看是君家，松柏冢累累。”');
const staticText=all('header [data-zh],main [data-zh]').flatMap(n=>[[n.textContent,'en'],[n.dataset.zh,'zh']]);
const allText=[...staticText,...clips,...title.map(t=>[t,'zh']),['家中有阿谁？','zh'],['不知饴阿谁。','zh'],['Charles J. Sharp','en'],['CC BY-SA 4.0','en'],[$('#note').placeholder,'en'],[$('#note').dataset.zhPlaceholder,'zh']];
for(const section of all('main [data-nav]'))allText.push([section.dataset.nav,'en'],[section.dataset.navZh,'zh']);
for(const item of all('.trace li')){
 const parts=Array.from(item.children);
 allText.push([parts.map(n=>n.textContent).join(' '),'en'],[parts.map(n=>n.dataset.zh).join(''),'zh']);
}
for(const lang of ['en','zh']){
 for(const key of ['right','nextQ','again'])allText.push([Lab.UI[key][lang],lang]);
 for(const q of questions)allText.push([Lab.UI.wrong[lang]+q.options[q.answer][lang],lang]);
}
Lab.readAll(()=>allText);
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(questions.flatMap(q=>[q.q,...q.options,q.explain].flatMap(s=>[[s.en,'en'],[s.zh,'zh']])));
}
const quiz=$('#quiz');
Lab.quiz(quiz,questions,{count:8});
const question=quiz.querySelector('.qtext');
question.tabIndex=-1;
quiz.querySelector('.feedback').setAttribute('role','status');
quiz.querySelector('.explain').setAttribute('aria-live','polite');
quiz.addEventListener('click',e=>{
 if(e.target.closest('.qnext'))question.focus();
});
let first=true;
Lab.onLang(()=>{
 const initial=first,run=first?!reduced.matches:playing;
 if(!first)stopAll();
 first=false;
 // The shared nav shows only icons on phones. Keep both destinations named.
 for(const link of all('.lab-nav .home,.lab-nav .crumb a')){
   link.setAttribute('aria-label',link.querySelector('span').textContent);
 }
 if(!Lab.topic)document.title=$('h1').textContent+' · '+L(Lab.UI.home);
 notice.textContent=L(unavailable);
 $('#bird').alt=L(bird);
 txt('#birdFallback',bird);
 txt('#zoom',zoom[+$('#bird').classList.contains('zoomed')]);
 turn(index,initial);motion(run);staging();printBooks();drawMusic();setPlayback(null);
 const footer=$('.lab-footer p');
 if(footer)footer.textContent=L(standard);
});
})();
