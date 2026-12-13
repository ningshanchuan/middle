(() => {
'use strict';
const $=id=>document.getElementById(id);
const copy=[];
function t(en,zh){const item={en,zh};copy.push(item);return item}
const put=(id,item)=>$(id).textContent=Lab.L(item);
function buttons(id,items,change){
  const group=$(id);
  items.forEach((label,i)=>{
    const b=document.createElement('button');
    b.className='pline';
    b.onclick=()=>change(i);
    group.append(b);
  });
  return active=>{
    Array.from(group.children).forEach((b,i)=>{
      b.textContent=Lab.L(items[i]);
      b.setAttribute('aria-pressed',i===active);
    });
  };
}
const beats=[
  [t('Old ties','旧相识'),t('Village tutor','村里教书'),t('Newly admitted','刚进学'),
   t('Shen gossips about Zhou. The village lets its tutor go.','申祥甫背后说周进的闲话。村里后来辞了周进。'),
   t('Hu brings wine for his son-in-law Fan but calls him a pauper.','岳父胡屠户带酒来贺范进，嘴里却骂他穷鬼。')],
  [t('In need','困境'),t('Short of funds','无钱应考'),t('Awaiting results','等候放榜'),
   t('Four merchants lend Zhou 200 taels of silver. The loan helps him qualify for the exam.','四位商人借给周进二百两银子，帮他取得应考资格。'),
   t('Fan takes the exam despite Hu’s refusal to lend him money. Now he must sell a hen for rice.','胡屠户不肯借盘缠。范进还是去考了。回来后，他抱鸡上集，想换米吃。')],
  [t('Results','放榜'),t('Provincial pass','乡试中举'),t('Seventh place','乡试第七名'),
   t('People who aren’t relatives come to claim kinship with Zhou.','周进一回来，连没有亲戚关系的人都来认亲。'),
   t('Messengers crowd in. A neighbor runs to fetch Fan from the market.','报喜的人挤进屋。一个邻居飞奔到集上找范进。')],
  [t('Gifts','贺礼'),t('Exam passed','新举人'),t('Exam passed','新举人'),
   t('Shen collects money in the village. He brings four chickens and fifty eggs.','申祥甫在村里凑份子。他亲自送来四只鸡、五十个蛋等贺礼。'),
   t('Neighbors bring food. Zhang claims a family connection and offers fifty taels and a house.','邻居送来吃食。张乡绅来攀交情。他送来五十两银子，还要送房子。')]
];
const labels={
  hide:t('Hide ranks','遮住功名'),show:t('Show ranks','显示功名'),pause:t('Ⅱ Pause','Ⅱ 暂停'),play:t('▶ Play','▶ 播放'),
  next:t('Next scene →','下一幕 →'),return:t('Back to the village','回到薛家集'),
  zoom:t('Magnify the right doorway','放大右边的入口'),full:t('Show the full picture','查看全图'),
  photo:t('A row of narrow doorways at the Nanjing exam compound. Large characters mark the walls.','南京贡院的一排窄门，墙上写着大字。'),
  stamp:t('Reveal the source labels','盖上出处印章'),unstamp:t('Hide the source labels','收起出处印章'),
  mute:t('Hide Hu’s words','隐去胡屠户的话'),unmute:t('Restore Hu’s words','恢复胡屠户的话'),
  hu:t('Hu’s greeting changes from “pauper” to “my worthy son-in-law, sir.”','胡屠户先骂“穷鬼”，后来改口叫“贤婿老爷”。'),
  quiet:t('First Hu struts away, belly out. Later he bows his head to smooth Fan’s robe.','先前，胡屠户腆着肚子走了。后来，他一路低头替范进扯平衣襟。'),
  before:t('Before the provincial result','乡试放榜前'),after:t('After the provincial result','乡试放榜后'),
  then:t('Earlier','先前'),later:t('Later','后来'),
  pin:t('Save this pair','把这组记入笔记'),pinned:t('✓ In the log','✓ 已记入笔记'),
  rewind:t('Rewind','回到开头'),
  reset:t('Log reset. You can undo this.','笔记已重置，可以撤销。'),
  restored:t('Your previous notes are back.','已恢复原来的笔记。'),
  download:t('Download requested. Look for two-scholars.txt in your downloads.','已请求下载。请在下载列表中查看 two-scholars.txt。'),
  fan:t('After Fan passes · Fan','范进中举后 · 范进'),zhang:t('Same visit · Zhang','同一次拜访 · 张乡绅'),
  fanOnly:t('Fan speaks','范进说'),zhangOnly:t('Zhang replies','张乡绅答'),
  ties:t('After Zhou passes · Old ties','周进中举后 · 原来的关系'),claim:t('Same sentence · New claim','同一句话 · 新攀的关系'),
  oldTies:t('Old ties','原来的关系'),newTies:t('New claim','新攀的关系')
};
let beat=0,timer=null,masked=false;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const stops=buttons('stops',beats.map(b=>b[0]),seek);
function draw(){
  const b=beats[beat];
  $('panorama').className='s'+beat+(timer?' playing':'');
  $('roll').value=beat;
  $('roll').setAttribute('aria-valuetext',Lab.L(b[0]));
  stops(beat);
  put('play',timer?labels.pause:beat===3?labels.rewind:labels.play);
  for(let i=0;i<2;i++){
    $('rank'+i).hidden=masked;
    put('rank'+i,b[1+i]);
    put('act'+i,b[3+i]);
  }
  for(const id of ['mask','maskAgain'])put(id,masked?labels.show:labels.hide);
}
function stop(){clearTimeout(timer);timer=null}
function seek(i){stop();beat=i;draw()}
function run(restart,preview=false){
  stop();
  if(preview)beat=1;
  else if(restart||beat===3)beat=0;
  function step(){
    if(beat<3)timer=setTimeout(()=>{beat++;step()},preview&&beat===1?3300:5000);
    else timer=null;
    draw();
  }
  step();
}
$('play').onclick=()=>timer?seek(beat):beat===3?seek(0):run(false);
$('rewind').onclick=()=>run(true);
$('together').onclick=()=>run(true);
$('reset').onclick=()=>{masked=false;seek(0);compare()};
const roll=$('roll');
let drag=null, cancelled=false;
roll.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false || e.button>0)return;
  cancelled=false;
  drag={id:e.pointerId,original:beat};
  seek(beat);
});
function cancelDrag(){
  if(!drag)return;
  const {original}=drag;
  drag=null;cancelled=true;seek(original);
}
roll.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag()});
window.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)drag=null});
window.addEventListener('blur',cancelDrag);
roll.addEventListener('keydown',e=>{
  if(e.key==='Escape')cancelDrag();
  else if(!drag)cancelled=false;
});
roll.oninput=()=>{
  if(cancelled){roll.value=beat;return}
  seek(+roll.value);
};
roll.onchange=()=>{if(cancelled)roll.value=beat;cancelled=false};
$('mask').onclick=$('maskAgain').onclick=()=>{masked=!masked;seek(beat);compare()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelDrag();seek(beat)}});
motion.addEventListener('change',()=>{if(motion.matches)seek(beat)});

const ch2=t('Chapter 2','第二回'),ch3=t('Chapter 3','第三回');
const portraits={
  0:[t('Chapter 2 · Zhou’s sleeve','第二回 · 周进的衣袖'),
     t('The right sleeve and the seat of his gown were both torn.','那右边袖子同后边坐处都破了'),
     t('The holes in Zhou’s gown show his poverty.','衣裳上的破洞写出了周进的穷困。')],
  2:[t('Chapter 3 · At the examiner’s desk','第三回 · 考官席上'),
     t('He looked at his own scarlet robe and gold belt.','看看自己身上绯袍金带'),
     t('A scarlet robe and gold belt show Zhou’s new position. Now it’s Fan whose clothes are torn.','绯袍是红色官服。周进已穿上官服，穿破衣的换成了范进。')]
};
const path=[
 [t('1 · Village','一 · 薛家集'),ch2,t('A teacher in a torn gown','旧衣裳里的教书先生'),
  t('Zhou is over sixty. He teaches in Xuejiaji. His sleeve is torn. Even one of his former pupils has earned student status before him.','周进六十多岁了，在薛家集教书。他的袖子破了。他教过的一个学生已经进学，他自己还没进学。'),
  t('After gossip spreads, Zhou loses his job. He travels with his brother-in-law Jin Youyu to keep accounts. The trip brings him to an exam compound.','闲话传开，周进后来丢了教职。他跟着姐夫金有余出门记账，到了省城，想进贡院看看。')],
 [t('2 · Exam hall','二 · 贡院'),t('Chapters 2–3','第二至三回'),t('Two boards in an exam stall','号房里的两块板'),
  t('Each candidate has a small stall in the exam compound. Zhou sees two boards laid out neatly in one. Years of disappointment catch up with him. He collapses. Four merchants later offer him a loan.','贡院是考场，号房是单人考试的小隔间。周进看见两块号板摆得整整齐齐。多年的委屈一下子涌上来，周进昏倒了。后来，四位商人愿意借钱给他。'),
  t('Zhou pays for a form of student status. This practice was called najian. It opens a path to the provincial exam. He still has to pass it.','这笔钱让他得以纳监，也就是捐钱取得监生资格。乡试是省一级的考试。他这才有了应考的机会。要中举，还得自己考。')],
 [t('3 · Examiner','三 · 做学道'),ch3,t('The candidate becomes an examiner','考生坐上了考官席'),
  t('Zhou passes the provincial exam and becomes a juren. Later he earns the higher jinshi degree in the capital. Eventually he oversees exams in Guangdong.','周进乡试中举，后来又到京城考中了进士。做官几年后，他出任广东学道，负责考试。'),
  t('He remembers his own struggle. He decides to read the papers carefully. At the desk he sees another shivering older candidate in worn clothes.','周进记得自己吃过的苦，决心仔细看卷子。堂下又来了一个年长的考生，穿着破衣，冻得发抖。')],
 [t('4 · Fan’s paper','四 · 阅卷'),ch3,t('Zhou rereads Fan’s exam paper','周进再读范进的考卷'),
  t('Fan Jin hands in his paper early. While Zhou waits for more papers, he gives Fan’s another look. Watch how Zhou’s judgment changes.','范进交卷很早。周进等着别人交卷，有空再读。看看每读一遍，周进的看法怎么变。')],
 [t('5 · The notice','五 · 报帖'),ch3,t('Fan’s results in two exams','范进在两场考试中的名次'),
  t('Zhou admits Fan as a xiucai, a recognized student. Later Fan sits a separate provincial exam. His name appears in seventh place. He is now a juren.','周进取了范进为第一名，范进成了秀才。后来他另去参加乡试，报帖上写着第七名。这时他才是举人。'),
  t('Fan is so overwhelmed that he runs out laughing. The neighbors bring food for the messengers. Then Zhang arrives to offer silver and a house.','范进喜极失常，拍着手笑着跑出门。邻居送来米、酒和鸡蛋，招待报喜的人。后来张乡绅登门，赠银又赠房。')]
];
const readings=[
 [t('First','第一遍'),t('What is this even saying?','都说的是些甚么话'),t('Zhou thinks this to himself and puts the paper aside. No circles yet.','这是周进心里想的话。他把卷子丢到一边，一圈也没画。')],
 [t('Second','第二遍'),t('He sensed some merit in it.','觉得有些意'),t('The narrator reports a small shift. “Some” leaves room for doubt. Zhou still adds no circles.','叙述者写出了细小的变化。“有些”留着余地。这时周进还没有加圈。')],
 [t('Third','第三遍'),t('Truly, every word a pearl!','真乃一字一珠'),t('Now Zhou speaks in praise. He adds three circles and ranks Fan first. The novel shows how Zhou’s opinion changes and leaves out Fan’s full essay.','周进这才开口称赞，加了三圈，取范进为第一名。小说写了周进的态度变化，没有写出范进的整篇文章。')]
];
let scene=3,pass=2,zoom=false;
function visit(i){scene=i;zoom=false;if(i===3)pass=0;story()}
const route=buttons('journey',path.map(p=>p[0]),visit);
const passes=buttons('passes',readings.map(p=>p[0]),i=>{pass=i;story()});
$('back').onclick=()=>visit(Math.max(0,scene-1));
$('forward').onclick=()=>visit((scene+1)%path.length);
$('zoom').onclick=()=>{zoom=!zoom;story()};
$('photo').onerror=()=>{$('frame').hidden=$('zoom').hidden=true};
if($('photo').complete&&!$('photo').naturalWidth)$('photo').onerror();
$('writing').innerHTML=Array.from({length:12},(_,i)=>Array.from({length:9-i%3},(_,j)=>{
  const a=38+i*30,b=28+j*15;
  return '<path opacity=".74" d="M'+a+' '+b+'h13v2h-13z m2 5h'+(7+i*j%7)+'v2h-8z m6 -7l-3 13h2l3 -13Z"/>';
}).join('')).join('');
function story(){
  route(scene);passes(pass);
  const [,source,name,text,gloss]=path[scene], [,line,detail]=readings[pass];
  $('portrait').hidden=!portraits[scene];
  if(portraits[scene]){
    const [title,quote,note]=portraits[scene];
    put('portraitTitle',title);put('portraitNote',note);
    $('portraitQuote').textContent=quote.zh;
    $('portraitEn').textContent=quote.en;
  }
  $('archive').hidden=scene!==1;
  $('exam').hidden=scene!==3;
  $('noticeSheet').hidden=scene!==4;
  $('frame').classList.toggle('zoomed',zoom);
  $('photo').alt=Lab.L(labels.photo);
  put('zoom',zoom?labels.full:labels.zoom);
  $('passLine').textContent=line.zh;
  $('passTranslation').textContent=line.en;
  $('rings').classList.toggle('show',pass===2);
  put('chapter',source);put('episode',name);put('plot',text);put('notice',gloss||detail);
  $('back').disabled=!scene;
  put('forward',scene===4?labels.return:labels.next);
}

const guests=[
 {name:t('Shen','申祥甫'),
  left:[ch2,t('He made up that story to flatter him.','捏造出这话来奉承他'),
    t('Shen claims Zhou invented a story to flatter a pupil’s father. He suspects Zhou wants gifts.','申祥甫在背后说，周进编故事讨好学生家长，想多得些礼物。')],
  right:[ch3,t('He went to the county seat himself to offer congratulations.','亲自上县来贺喜'),
    t('Shen collects contributions. He travels with four chickens, fifty eggs and other gifts.','申祥甫在薛家集凑份子。他带上四只鸡、五十个蛋等贺礼，上县城去了。')],
  insight:t('Notice “himself.” Shen accused Zhou of fishing for gifts. Now Shen carries the gifts himself.','“亲自”点出他跑了这一趟。先疑别人图礼，如今自己送礼。'),
  log:t('Shen accuses Zhou of seeking gifts in Chapter 2. In Chapter 3, he brings gifts himself.','第二回，申祥甫说周进图礼。第三回，他亲自来给周进送礼。')},
 {name:t('Townspeople','汶上人'),
  left:[ch3,t('Those who were no kin…','不是亲的'),
    t('In the same sentence, the narrator first says these people weren’t Zhou’s relatives.','叙述者在同一句话里先交代他们原先没有亲戚关系。')],
  right:[ch3,t('…also came to claim kinship.','也来认亲'),
    t('Even people who had no dealings with Zhou now claim him as a friend.','还有些本来不和周进来往的人，也来认朋友了。')],
  insight:t('“Also” shows that even people with no family ties joined in. “Claim” makes a new tie sound old.','“也”写来认亲的人还包括原本没有亲戚关系的人。“认”字把新攀的关系说成了旧交。'),
  log:t('In Chapter 3, people in Wenshang who were no kin come to claim Zhou as family.','第三回，汶上县原本跟周进没亲戚关系的人，纷纷来认亲。')},
 {name:t('Butcher Hu','胡屠户'),
  left:[ch3,t('He threw his robe over his shoulders and strutted off, belly out.','横披了衣服，腆着肚子去了'),
    t('Hu brings wine and pork intestines to celebrate Fan’s admission. He still struts as he leaves.','胡屠户带着一瓶酒和一副大肠来道贺。走的时候，他还挺着肚子，神气得很。')],
  right:[ch3,t('Head down, he tugged at Fan’s robe dozens of times along the way.','一路低着头替他扯了几十回'),
    t('Fan walks ahead. Hu keeps straightening the wrinkled back of Fan’s robe.','范进走在前面。胡屠户看见女婿的衣裳后襟皱了，就一路替他扯平。')],
  insight:t('Belly out, then head down. “Dozens” exaggerates how often Hu straightens the robe and shows how eager he is to please Fan.','先腆着肚子，后低着头。“几十回”是夸张，写出胡屠户多么急着讨好范进。'),
  log:t('In Chapter 3, Hu struts off after the first celebration. Later he bows his head to smooth Fan’s robe.','第三回，胡屠户头一次道贺后腆着肚子离开。后来，他一路低头替范进扯衣襟。')},
 {name:t('Mr. Zhang','张乡绅'),
  left:[ch3,t('I never had a chance to call on you.','无缘不曾拜会'),
    t('Both lines come from one visit after the results. Fan tells Zhang he has never visited him before.','两句话都出自放榜后的同一次交谈。范进客气地说，从前没去拜会过张乡绅。')],
  right:[ch3,t('You and I are as close as brothers through our families.','我和你是亲切的世弟兄'),
    t('Zhang says one of Fan’s provincial examiners studied under Zhang’s grandfather. He offers Fan silver and a house.','张乡绅说，范进乡试的房师是自家祖父的门生。房师是参与阅卷的考官。他接着就送银子、送房子。')],
  insight:t('As soon as Fan says he has never visited Zhang, Zhang calls him a brother. His private motive remains uncertain.','范进刚说“不曾拜会”，张乡绅就称他为“世弟兄”。单凭这些，还说不准他心里怎么想。'),
  log:t('In Chapter 3, Fan says he has never called on Zhang. Zhang claims close ties and offers a house.','第三回，范进说从未拜会张乡绅。张乡绅却攀起世交，还要送房子。')}
];
// Fan and Zhang speak during a single visit. Wenshang’s two clauses
// also belong to one sentence. Only Shen and Hu appear on both sides of a result.
const cues=[
  [['捏造','made up'],['亲自','himself']],
  [['不是亲的','no kin'],['认亲','claim kinship']],
  [['腆着肚子','belly out'],['低着头','Head down']],
  [['不曾拜会','never had a chance to call'],['世弟兄','brothers']]
];
let guest=0,picks=[0,2],silent=false,stamped=false,backup=null,traced=false,status=null;
function markLine(el,text,word){
  const start=text.indexOf(word);
  if(!traced||start<0){el.textContent=text;return}
  const mark=document.createElement('mark');
  mark.textContent=word;
  el.replaceChildren(text.slice(0,start),mark,text.slice(start+word.length));
}
$('trace').onclick=()=>{traced=!traced;compare()};
const savedLabels=guests.slice(0,2).map(a=>guests.slice(2).map(b=>t('In the log · '+a.name.en+' + '+b.name.en,'笔记中 · '+a.name.zh+'、'+b.name.zh)));
const choose=buttons('guests',guests.map(g=>g.name),i=>{guest=i;compare()});
const select=[0,1].map(k=>buttons('pick'+k,guests.slice(2*k,2*k+2).map(g=>g.name),i=>{
  picks[k]=2*k+i;compare();log();
}));
const sourceLabels=guests.map((g,i)=>{
  const tags=i===1?[['ties','claim'],['oldTies','newTies']]:
    i===3?[['fan','zhang'],['fanOnly','zhangOnly']]:[['before','after'],['then','later']];
  return tags.map(pair=>pair.map((key,side)=>{
    const chapter=(side?g.right:g.left)[0],tag=labels[key];
    return t(chapter.en+' · '+tag.en,chapter.zh+' · '+tag.zh);
  }));
});
function compare(){
  choose(guest);
  $('trace').setAttribute('aria-pressed',traced);
  const g=guests[guest];
  $('spread').replaceChildren(...[g.left,g.right].map(([,line,context],i)=>{
    const leaf=document.createElement('div');
    leaf.className='leaf';
    leaf.innerHTML='<b class="pline"></b><blockquote lang="zh-Hans"></blockquote><p lang="en"></p><p class="context"></p>';
    const [source,cn,en,note]=leaf.children;
    source.textContent=Lab.L(sourceLabels[guest][Number(masked)][i]);
    const [zhWord,enWord]=cues[guest][i];
    markLine(cn,line.zh,zhWord);markLine(en,line.en,enWord);
    note.textContent=Lab.L(context);
    return leaf;
  }));
  put('insight',g.insight);
  const pinned=picks.includes(guest);
  $('pin').disabled=pinned;
  put('pin',pinned?labels.pinned:labels.pin);
  put('saved',savedLabels[picks[0]][picks[1]-2]);
}
$('pin').onclick=()=>{picks[guest<2?0:1]=guest;compare();log()};
function voices(){
  document.querySelectorAll('.stamp').forEach(el=>el.hidden=!stamped);
  $('stamp').setAttribute('aria-expanded',stamped);
  put('stamp',stamped?labels.unstamp:labels.stamp);
}
$('stamp').onclick=()=>{stamped=!stamped;voices()};
function log(){
  put('huWords',silent?labels.quiet:labels.hu);
  put('silence',silent?labels.unmute:labels.mute);
  picks.forEach((i,k)=>{select[k](i-2*k);put('note'+k,guests[i].log)});
  $('undo').hidden=!backup;
  put('logStatus',status);
}
$('silence').onclick=()=>{silent=!silent;log()};
$('clear').onclick=()=>{
  if(backup&&!$('first').value&&!$('revision').value&&!silent&&picks[0]===0&&picks[1]===2)return;
  status=labels.reset;
  backup={picks:[...picks],silent,first:$('first').value,revision:$('revision').value};
  picks=[0,2];silent=false;
  $('first').value=$('revision').value='';
  compare();log();
};
$('undo').onclick=()=>{
  if(!backup)return;
  ({picks,silent}=backup);
  $('first').value=backup.first;$('revision').value=backup.revision;
  status=labels.restored;
  backup=null;compare();log();$('clear').focus();
};
for(const id of ['first','revision'])$(id).oninput=()=>{
  status=null;backup=null;$('undo').hidden=true;put('logStatus',null);
};
$('download').onclick=()=>{
  const text=['吴敬梓《儒林外史》 · Wu Jingzi, The Scholars',
    ...picks.flatMap(i=>[guests[i].log.zh,guests[i].log.en]),
    '初读 · First reading',$('first').value,'再读 · Revision',$('revision').value].join('\r\n\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='two-scholars.txt';
  a.click();status=labels.download;put('logStatus',status);setTimeout(()=>URL.revokeObjectURL(url),5000);
};

const question=(q,a,b,c,explain)=>({q,options:[a,b,c],answer:0,explain});
const quiz=[
 question(t('Which event comes first?','哪件事发生得最早？'),t('Zhou teaches in Xuejiaji.','周进在薛家集教书。'),t('Zhou reads Fan’s paper.','周进阅范进的卷子。'),t('Zhang offers Fan a house.','张乡绅赠房给范进。'),
 t('Chapter 2 shows Zhou teaching. The other two scenes follow in Chapter 3.','第二回先写周进教书。阅卷和赠房都在第三回。')),
 question(t('Where do the two scholars’ stories meet?','两位读书人的故事在哪里交会？'),t('Zhou examines Fan for student status.','周进给童生阅卷，录取范进。'),t('They buy a hen together.','两人一起买鸡。'),t('Fan lends Zhou silver at the exam hall.','范进在贡院借银给周进。'),
 t('Zhou is already an examiner. He reads Fan’s paper three times.','周进已是广东学道。他把范进的卷子看了三遍。')),
 question(t('Why is Fan first in one scene and seventh in another?','范进为什么先是第一名，后来又是第七名？'),t('The results come from different exams.','两次是不同的考试。'),t('The messengers correct a mistake.','报喜的人改正了错误。'),t('Zhou lowers his score on the third reading.','周进第三遍阅卷时给他降了名次。'),
 t('First comes admission as a xiucai. Seventh is his later provincial rank.','进学时取的是第一名。后来乡试，他中了第七名。')),
 question(t('Which word best exposes a sudden claim of closeness?','哪个词最能看出有人突然来攀关系？'),t('Claim kinship','认亲'),t('Keep accounts','记账'),t('Hand in a paper','交卷'),
 t('The narrator first tells us they were no kin. That makes the claim stand out.','叙述者先说“不是亲的”。有了这层铺垫，“认亲”就格外显眼。')),
 question(t('What did Shen do after Zhou passed?','周进中举后，申祥甫做了什么？'),t('He brought chickens and eggs.','带着鸡和鸡蛋去道贺。'),t('He lent Zhou the money to qualify.','借给周进纳监的银子。'),t('He gave Fan a house.','送给范进一所房子。'),
 t('Shen organized a collection. Earlier he had accused Zhou of hoping for gifts.','申祥甫凑份子办贺礼。先前他还说周进贪图人家的礼物。')),
 question(t('Who praises the merchants after the chapter ends in the Shidian edition?','识典古籍本第三回正文结束后，谁在赞叹商人的义举？'),t('A commentator','评点者'),t('Fan’s mother','范进的母亲'),t('A messenger','报录人'),
 t('The praise follows the chapter break. It is a response to the story.','这句赞叹在“且听下回分解”之后，是读完故事的评语。')),
 question(t('Without Hu’s words, which pair still shows his change?','删去胡屠户的话，哪组动作仍能看出他的变化？'),t('Strutting away and smoothing Fan’s robe','腆着肚子走，低头扯衣襟'),t('Borrowing money and sitting an exam','借盘缠，参加乡试'),t('Reading a paper and adding circles','阅卷，加圈'),
 t('The same man goes from swaggering to fussing over his son-in-law’s clothes.','同一个人，从摆架子到替女婿整理衣裳，姿态前后相反。')),
 question(t('Which interpretation fits the merchants’ actions too?','把四位商人也算进去，哪种理解更周全？'),t('Some chase status. Others help before success.','有人趋炎附势，也有人在困境中相助。'),t('Every gift proves selfishness.','送礼的人全都自私。'),t('Nobody notices the results.','没有人在意考试结果。'),
 t('Their loan comes before Zhou passes. That detail limits how far we can take the satire.','他们借钱时，周进还没中举。读懂讽刺，也要看见这个例外。'))
];

function render(){
  draw();story();compare();voices();log();
  // On small screens the shared navigation only shows the icons.
  const home=document.querySelector('.lab-nav .home'),subject=document.querySelector('.lab-nav .crumb a');
  if(home)home.setAttribute('aria-label',Lab.L(Lab.UI.home));
  if(subject&&Lab.subject)subject.setAttribute('aria-label',Lab.L(Lab.subject));
}
Lab.onLang(render);
Lab.ready(()=>{
  // The shared footer otherwise inserts the Chinese catalog string in both languages.
  const footer=document.querySelector('.lab-footer>p');
  if(footer){
    footer.dataset.zh=$('curriculum').dataset.zh;
    footer.textContent=$('curriculum').textContent;
  }
  Lab.quiz($('quiz'),quiz);
  $('quiz').querySelector('.qnext').classList.add('pline');
  $('quiz').querySelector('.feedback').classList.add('pline');
  const quizBox=$('quiz'),prompt=quizBox.querySelector('.qtext');
  prompt.tabIndex=-1;
  quizBox.querySelector('.feedback').setAttribute('role','status');
  quizBox.querySelector('.explain').setAttribute('aria-live','polite');
  quizBox.addEventListener('click',e=>{
    if(e.target.closest('.qnext'))prompt.focus();
    else if(e.target.closest('.opt'))quizBox.querySelector('.qnext').focus();
  });
  // Open on the hen, just before the results arrive. Replay includes the village prologue.
  if(!motion.matches&&!location.hash&&!Lab.collectAll&&!document.hidden)run(false,true);
});

// Include every alternate scene, paired quotation, hidden explanation and control.
// Use the same sentence breaks and language detection as the shared reader.
document.querySelectorAll('[data-zh]').forEach(el=>t(el.dataset.en||el.textContent,el.dataset.zh));
document.querySelectorAll('#voicesPair [lang],#noticeSheet [lang]').forEach(el=>t(el.textContent,el.textContent));
function clips(items){
  const probe=document.createElement('p'),unique=new Map();
  for(const pair of items)for(const code of ['en','zh']){
    probe.textContent=pair[code];
    const unit=Lab.readUnits?.(probe),lang=unit?.lang||code;
    for(const part of unit?.parts||[pair[code]])unique.set(lang+part,[part,lang]);
  }
  return [...unique.values()];
}
Lab.readAll(()=>clips(copy));
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
  const ui=Lab.UI;
  Lab.registerPool(clips([ui.right,ui.again,ui.nextQ,...quiz.flatMap(q=>[
    q.q,...q.options,q.explain,{en:ui.wrong.en+q.options[0].en,zh:ui.wrong.zh+q.options[0].zh}
  ])]));
}
})();
