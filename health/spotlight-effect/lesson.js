/* G04: all students and outcomes are fictional; no activity storage or network requests. */
(() => {
 'use strict';
 const $=s=>document.querySelector(s), pool=new Map();
 const B=(en,zh)=>{const o={en,zh};pool.set(en+'\0'+zh,o);return o;};
 const L=o=>Lab.L(o), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const put=(s,o)=>{ $(s).textContent=L(o); };
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const people=[
  {name:B('Ari','小安'),skin:'#dfae89',hair:'#443d46',shirt:'#e5b976',pants:'#626c86',style:0,icon:'stain',worry:B('Everyone can see this enormous stain.','这么大一块污渍，大家都看到了吧。'),actual:B('Please let my seat be nearby.','希望座位就在旁边。')},
  {name:B('Mei','小梅'),skin:'#edc29c',hair:'#3e3945',shirt:'#89b2b0',pants:'#697c89',style:1,icon:'hair',worry:B('That one bit of hair will not stay down.','这撮头发怎么也压不平。'),actual:B('Will this bit of hair stay down?','这撮头发能压平吗？')},
  {name:B('Sam','山姆'),skin:'#b97f61',hair:'#322f39',shirt:'#b09cbf',pants:'#566e83',style:2,icon:'book',worry:B('Did I miss a whole homework page?','我是不是漏写了一整页作业？'),actual:B('Was there homework on the back?','背面是不是也有作业？')},
  {name:B('Jo','小乔'),skin:'#ecc6a5',hair:'#9c7253',shirt:'#d28f84',pants:'#6a7284',style:3,icon:'lunch',worry:B('My shoes squeaked when I walked in.','刚才走进来，鞋子吱了一声。'),actual:B('What is for lunch?','午饭吃什么呢？')},
  {name:B('Noor','努尔'),skin:'#c68c68',hair:'#433740',shirt:'#92a48b',pants:'#746c8e',style:1,icon:'pencil',worry:B('Everyone saw me drop my pencil.','大家都看到我掉铅笔了吧。'),actual:B('Where did my pencil roll?','铅笔滚到哪里去了？')},
  {name:B('Leo','小乐'),skin:'#efc3a2',hair:'#5a4650',shirt:'#8ba6c8',pants:'#676578',style:0,icon:'lunch',worry:B('Was my stomach loud enough to hear?','肚子刚才咕噜响，别人听到了吗？'),actual:B('I hope there are noodles today.','希望今天有面条。')},
  {name:B('Lin','小林'),skin:'#dca585',hair:'#353843',shirt:'#c9ad73',pants:'#576d7f',style:3,icon:'glasses',worry:B('My glasses keep slipping down.','眼镜怎么又滑下来了。'),actual:B('I need to push my glasses up.','得把眼镜往上推一推。')}
 ];
 const U={
  play:B('Play','播放'),pause:B('Pause','暂停'),
  phases:[B('A late arrival','迟到的那一刻'),B('Inside one head','一位同学的心里'),B('The room has other things on its mind','全班还在想别的事')],
  captions:[B('Ari comes through the door. The stain feels impossible to miss.','小安走进门。那块污渍让人觉得，谁都会看见。'),B('The light follows the selected student. Tap another person to move it.','灯光跟着选中的同学。点另一个人，灯光就会移过去。'),B('Lunch, homework, a pencil: the other minds are busy too.','午饭、作业、铅笔：别人的心里也有自己的事。')],
  other:B('Others have thoughts of their own. Select a seat to see another imagined spotlight.','别人也有自己的心事。选个座位，看看另一位同学心里的聚光灯。'),
  roomTitle:B('Seven invented students in a sunlit classroom','阳光下的教室，七位虚构同学'),roomDesc:B('Ari enters with a stained shirt. Other students sit at desks. Select a student to move the imagined spotlight.','小安穿着有污渍的衣服进门，其他同学坐在课桌前。选择一位同学，可以移动想象中的聚光灯。'),
  seats:B('Choose an invented student','选择一位虚构同学'),nav:B('Lesson sections','课程章节'),
  pollTitle:B('Ten invented observers waiting to recall a shirt picture','十位虚构旁观者，等待回忆衣服上的图案'),
  pollReady:B('Ask the room, or move the estimate first. Each round uses ten scripted replies.','可以先询问，也可以先改动估计人数。每轮有十个预先编好的回答。'),
  pollWaiting:B('The room replies one person at a time. A check means they named the duck.','房间里的人依次回答。勾号表示说出了小鸭图案。'),
  pollLower:B('The estimate exceeds the recall count. Moving this dot cannot change the room’s scripted replies.','估计人数高于回忆人数。移动这个点，不会改变预先编好的回答。'),
  pollEqual:B('The two counts match in this round. One round cannot establish a general pattern.','这一轮两个数字相同。一轮结果还不能说明一般规律。'),
  pollHigher:B('More observers recalled the picture than estimated. Overestimation does not happen every time.','说出图案的人数比估计的多。人并不会每次都高估。'),
  chartTitle:B('Paired dot chart: published averages and invented rounds','配对点图：已发表的平均值与虚构轮次'),published:B('Study 1','研究1'),
  chartEmpty:B('Each completed round adds two dots. Their separation shows the gap between estimate and recall.','每完成一轮就增加两个点。点间的距离表示估计与回忆的差距。'),
  tableEmpty:B('No completed rounds yet.','还没有完成的轮次。'),
  pollDone:B('All 12 rounds are complete. Compare the dots or reset the experiment.','12 轮都已完成。可以比较点图，或重置实验。'),
  current:B('Current','当前轮'),pollPause:B('Pause replies','暂停回答'),pollResume:B('Continue replies','继续回答'),
  pollPaused:B('Replies are paused. The room and chart will stay still until you continue.','回答已暂停。继续之前，人物和点图都不会更新。'),
  photoAlts:{theatre:B('Empty red seats at the Semperoper in Dresden','德累斯顿森珀歌剧院的空红座椅'),classroom:B('An empty classroom with desks, chairs, and windows','有课桌、椅子和窗户的空教室')},
  storyTime:[B('Today: the awkward moment','今天：尴尬的那一刻'),B('Today: what happens next','今天：接下来发生的事'),B('Tomorrow: one possible class','第二天：一种可能的情形')],
  storyGroup:B('Choose an everyday story','选择日常故事'),storyTitle:B('An invented school scene','虚构的校园情景'),
  tomorrowNote:B('This next day is invented. The thought bubbles show that memories can differ. They cannot predict anyone’s memory.','这个第二天是编写的。气泡表示人们的记忆可能不同，不能预测真实记忆。'),
  storyIntro:B('A glance cannot tell Mei what the classmate thinks. Play an ending to see what changes.','只凭抬头一看，小梅无法知道同学怎么想。播放一种后续，看看接下来发生什么。'),
  voiceIntro:B('A brief voice crack can happen during puberty. The next step can help Leo return to the sentence.','青春期可能偶尔破音。接下来的一步，可以帮助小乐接着读。'),
  lunchIntro:B('Sitting alone does not show whether Noor wants company. Play both joining and choosing a quiet lunch.','独自坐着，不能说明努尔是否想有人陪。试试加入谈话，也试试安静吃饭。')
 };
 function person(i,opts={}){
  const p=people[i%7],seated=opts.seated,raised=opts.raised||opts.pointing,smile=opts.smile!==false;
  const h=[
   '<path d="M-25-72Q-34-112-3-109 30-113 27-72L15-94Q-2-81-25-85Z"/>',
   '<path d="M-27-66Q-40-110-4-112 33-113 29-66L20-89Q-3-86-16-99L-21-62Z"/><path d="M1-111q10-13 17-5l-5 7" fill="none" stroke-width="4"/>',
   '<path d="M-27-77q-10-12 1-20-4-13 10-12 7-14 18-5 13-9 20 3 16 1 12 14 11 10 0 22l-9-16q-20 10-46 5Z"/>',
   '<path d="M-28-69Q-39-111-4-110 33-114 30-71l-12-21q-21 15-44 11Z"/><path d="M-27-88q-16 21-7 36l15-5m47-32q18 22 8 39l-15-7"/>'
  ][p.style];
  return `<g stroke="#514955" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
   <ellipse cy="84" rx="42" ry="8" fill="#384b50" opacity=".16" stroke="none"/>
   ${seated?'<path d="M-32-10h65v53h-65Z" fill="#c2a382" stroke="#9a7f6b"/><path d="M-31 40l-7 42m66-42 8 42" stroke="#746e70" stroke-width="5"/>':''}
   <path d="${seated?'M-23 23l-8 31 6 27h15l1-26 9-17 11 17-1 26h16l5-36-12-23':'M-24 17l4 63h18l4-41 9 41h18l-5-63'}" fill="${p.pants}"/>
   <path d="M-25 82h21m15 0h21" stroke="#3d4652" stroke-width="9"/>
   <path d="${raised?'M-13-47q-13-3-15 10l5 18-2 43':'M-13-47q-17-2-23 12l-9 28 14 6 8-18-2 43'}q26 9 51 0l-3-43 9 18 14-8-13-30q-5-10-21-8" fill="${p.shirt}"/>
   <path d="${raised?'M34-3l5 11q5 10 12 3 4-5-3-16':'M-32-2l-5 10q-4 10-11 4-5-4 1-17m81 2 5 11q5 10 12 3 4-5-3-16'}" fill="${p.skin}"/>
   ${raised?opts.pointing?`<path d="M-31-23l-24-4-39 6" fill="none" stroke="${p.shirt}" stroke-width="15"/><path d="M-94-21l-12 1" stroke="${p.skin}" stroke-width="7"/>`:`<path d="M-31-23l-20-26 1-23" fill="none" stroke="${p.shirt}" stroke-width="15"/><path d="M-50-72v-10m0 7-6-7m6 7 6-9" stroke="${p.skin}" stroke-width="7"/>`:''}
   <path d="M-10-61v17q11 10 21 0v-17" fill="${p.skin}"/>
   <path d="M-11-43q10 9 22 0" stroke="#fff4df" stroke-opacity=".6" fill="none"/>
   ${i===0&&!opts.noStain?'<path d="M-6-23q-10-4-11 5-8 5 0 10-2 8 7 6 8 9 13 0 12 1 9-8 8-9-5-10Z" fill="#956340" stroke="none"/>':''}
   <g class="sp-head" ${opts.reading?'transform="translate(0 4) rotate(5 0 -65)"':''}><ellipse cy="-79" rx="27" ry="33" fill="${p.skin}"/><ellipse cx="-27" cy="-73" rx="5" ry="8" fill="${p.skin}"/><ellipse cx="27" cy="-73" rx="5" ry="8" fill="${p.skin}"/>
    <g fill="${p.hair}" stroke="${p.hair}">${h}</g>
    <path d="M-14-82l5-1m18 0 5 1" stroke-width="2" fill="none"/><circle cx="-11" cy="${opts.reading?-72:-76}" r="1.9" fill="#403b46" stroke="none"/><circle cx="11" cy="${opts.reading?-72:-76}" r="1.9" fill="#403b46" stroke="none"/>
    <path class="sp-face-line" d="M0-74l-2 9h5m-10 7q7 ${smile?'6':'-3'} 14 0" fill="none" stroke-width="1.8"/>
    <ellipse cx="-18" cy="-64" rx="6" ry="3" fill="#c66e68" opacity=".4" stroke="none"/><ellipse cx="18" cy="-64" rx="6" ry="3" fill="#c66e68" opacity=".4" stroke="none"/>
    ${i===6?'<g fill="none" stroke="#42586a" stroke-width="2"><rect x="-23" y="-82" width="19" height="15" rx="5"/><rect x="4" y="-82" width="19" height="15" rx="5"/><path d="M-4-77h8"/></g>':''}
   </g>
   ${seated&&!opts.noDesk?'<path d="M-59 5h118l9 13H-67Z" fill="#dab48c" stroke="#a18670"/><path d="M-57 18l-5 66m119-66 5 66" stroke="#7f7c7b" stroke-width="5"/><path d="M-26 5l24-3 25 3v7L0 10l-26 2Z" fill="#f5f0df" stroke="#acb5b5" stroke-width="1.5"/>':''}
  </g>`;
 }
 function icon(type){
  const a={stain:'<path d="M-27-13l17-10h20l17 10-8 14-8-4v26h-42V-3l-8 4Z" fill="#e5b976"/><path d="M-5-5q-14-3-12 8-8 10 6 12 6 8 13-3 10-6-7-17Z" fill="#956340" stroke="none"/>',hair:'<ellipse cy="4" rx="21" ry="25" fill="#edc29c"/><path d="M-23-1q-7-35 23-30 28-3 24 31L10-17Q-3-8-23-13M2-29q10-22 19-10" fill="#403b46" stroke="#403b46"/><path d="M-9 5h2m13 0h2"/>',book:'<path d="M-30-20Q-10-24 0-16q12-9 30-4v44Q10 17 0 24q-12-8-30 0Z" fill="#f8f2df"/><path d="M0-16v40m-23-31h14m-14 9h14m18-9h14m-14 9h14"/>',lunch:'<path d="M-29 6l29-31 29 31Z" fill="#e9c28d"/><path d="M-29 6l29-25L29 6v10H-29Z" fill="#fae4b2"/><path d="M-27 9h54" stroke="#80a77f" stroke-width="7"/>',pencil:'<path d="M-28 18L14-25l12 12-43 43Z" fill="#e7bd67"/><path d="M-28 18l-4 15 15-3m-3-9 40-40" fill="#eee0c4"/>',glasses:'<g fill="none" stroke="#42586a" stroke-width="4"><rect x="-33" y="-12" width="27" height="24" rx="8"/><rect x="6" y="-12" width="27" height="24" rx="8"/><path d="M-6-5H6"/></g>',cloud:'<path d="M-26 10q-16-21 7-23 0-24 23-14 22-13 28 10 23 8 7 27Z" fill="#c2d6d7"/>'};
  a.shoe='<path d="M-28-10l22 5 7 12 25 4q8 2 6 12h-61Z" fill="#79939c"/><path d="M-8-4l11-3m-5 9 12-3m-39 17h58m-64-28-6-8m12 5 1-9" fill="none"/>';
  a.model='<path d="M-30 20L0-22 30 20Z" fill="#deb574"/><path d="M-16 20L0-3 16 20Z" fill="#8bb6b1"/>';
  a.ruler='<path d="M-32-12h64v24h-64Z" fill="#e9c880"/><path d="M-24-12v12m8-12v7m8-7v12m8-12v7m8-7v12m8-12v7m8-7v12" fill="none"/>';
  a.wave='<path d="M-31 0l10-6 8 20 10-40 9 48 10-26 14 4" stroke="#ad7866" fill="none" stroke-width="4"/>';
  a.stomach='<path d="M-11-24v20q-15-3-18 9-2 20 22 20 31-3 30-27 0-17-15-17V-24" fill="#e5b7a1"/><path d="M-37-4l-5-6m10-4-3-9m69 21 7-6m-7 19 9 2" fill="none"/>';
  return `<g stroke="#6d6970" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${a[type]||a.cloud}</g>`;
 }
 const seatXY=[[115,340],[315,260],[515,260],[715,260],[315,450],[515,450],[715,450]];
 function roomMarkup(){
  return `<svg viewBox="0 0 900 570" role="group" aria-labelledby="room-title room-desc"><title id="room-title"></title><desc id="room-desc"></desc><defs><linearGradient id="sp-wall" x2="0" y2="1"><stop stop-color="#eadbc4"/><stop offset="1" stop-color="#d2c7b5"/></linearGradient><linearGradient id="sp-beam" x2="0" y2="1"><stop stop-color="#ffe9a9" stop-opacity=".1"/><stop offset="1" stop-color="#ffdf8c" stop-opacity=".55"/></linearGradient></defs>
   <rect width="900" height="570" fill="url(#sp-wall)"/><path d="M0 345L900 333V570H0Z" fill="#c7b8a4"/><path d="M0 345l900-12M165 342L70 570m280-230-25 230m195-232 33 232m125-233 115 233" stroke="#b8aa97" stroke-width="2"/>
   <g stroke="#aa9077" stroke-width="8"><path d="M20 360V95h133v265" fill="#a6c4c5"/><path d="M31 343V106h110v237" fill="#7e9fa8" stroke-width="2"/><path d="M123 221v25" stroke="#efd391" stroke-width="5"/><rect x="222" y="43" width="373" height="124" rx="9" fill="#557b76"/><path d="M236 150h345" stroke="#e3c8a1" stroke-width="5"/></g>
   <g stroke="#d8dfc9" stroke-width="3" opacity=".65" fill="none"><path d="M263 82h114m-114 17h160m-160 17h79m128-40 22 21 39-39"/><path d="M506 113h40" stroke-width="5"/></g>
   <g stroke="#ab9479" stroke-width="7"><rect x="660" y="38" width="180" height="116" rx="7" fill="#a8cad0"/><path d="M750 39v115m-89-58h178"/></g><path d="M667 100l-80 232 246-18 1-210Z" fill="#f7e6b4" opacity=".19"/>
   <g transform="translate(627 53)" fill="#ece3ce" stroke="#8c877a" stroke-width="3"><circle r="23"/><path d="M0-16v4m16 12h-4M0 16v-4m-16-12h4M0 0l-7-9m7 9h12"/></g>
   <g transform="translate(855 276)"><path d="M-20 0q-15-29-10-49 27 7 28 38Q-1-67 24-64q8 40-22 64" fill="#779b79" stroke="#587e67" stroke-width="3"/><path d="M-26 0h50l-8 48h-33Z" fill="#bb907a" stroke="#926f66" stroke-width="3"/></g>
   <path class="sp-cone" id="spot-cone" d="M90 0L20 400Q120 450 220 400Z" fill="url(#sp-beam)" pointer-events="none"/>
   ${people.map((p,i)=>`<g class="sp-room-person ${i===0?'sp-door-student':''}" id="room-p-${i}" transform="translate(${seatXY[i].join(' ')})" tabindex="0" role="button"><title>${esc(L(p.name))}</title><rect x="-75" y="-120" width="150" height="215" rx="25" fill="transparent" stroke="none"/><ellipse class="seat-ring" cy="88" rx="65" ry="12" fill="none" stroke="#fff0b3" stroke-width="4"/>${person(i,{seated:i>0})}</g>`).join('')}
   <path d="M251 492l33-4" stroke="#e6b964" stroke-width="5" stroke-linecap="round"/>
   ${people.map((p,i)=>`<g class="sp-bubble" id="bubble-${i}" transform="translate(${seatXY[i][0]+(i===0?28:20)} ${seatXY[i][1]-154})"><circle cx="-15" cy="40" r="5" fill="#fbf6e8"/><circle cx="-24" cy="49" r="3" fill="#fbf6e8"/><rect x="-46" y="-38" width="92" height="75" rx="28" fill="#fbf6e8" stroke="#b5b3a8" stroke-width="2"/>${icon(p.icon)}</g>`).join('')}
  </svg>`;
 }
 let selected=0,phase=0,heroPlaying=!reduced.matches,heroClock=0;
 $('#room').innerHTML=roomMarkup();
 $('#seats').innerHTML=people.map((p,i)=>`<button class="sp-btn sp-light" data-seat="${i}"></button>`).join('');
 function renderHero(){
  $('#student-thought').setAttribute('aria-live',heroPlaying?'off':'polite');
  put('#hero-play',heroPlaying?U.pause:U.play);put('#phase-label',U.phases[phase]);put('#room-caption',U.captions[phase]);put('#student-name',people[selected].name);
  put('#student-thought',phase===2?people[selected].actual:people[selected].worry);
  $('#portrait').innerHTML=`<svg viewBox="-65 -125 130 130">${person(selected,{smile:phase===2})}</svg>`;
  $('#opening').classList.toggle('sp-paused',!heroPlaying);
  $('#inside').setAttribute('aria-pressed',String(phase!==2));$('#outside').setAttribute('aria-pressed',String(phase===2));
  people.forEach((p,i)=>{const g=$('#room-p-'+i);g.classList.toggle('selected',i===selected);g.setAttribute('aria-label',L(p.name)+': '+L(phase===2?p.actual:p.worry));g.setAttribute('aria-pressed',String(i===selected));g.querySelector('title').textContent=L(p.name);$('#bubble-'+i).classList.toggle('visible',phase===2||phase===1&&i===selected);const b=$(`[data-seat="${i}"]`);b.textContent=L(p.name);b.setAttribute('aria-pressed',String(selected===i));});
  people.forEach((p,i)=>$('#room-p-'+i+' .sp-face-line').setAttribute('d',`M0-74l-2 9h5m-10 7q7 ${i===selected&&phase!==2?'-3':'6'} 14 0`));
  // Jo worries about a squeaky shoe, then returns to thinking about lunch.
  $('#bubble-3').innerHTML=`<circle cx="-15" cy="40" r="5" fill="#fbf6e8"/><circle cx="-24" cy="49" r="3" fill="#fbf6e8"/><rect x="-46" y="-38" width="92" height="75" rx="28" fill="#fbf6e8" stroke="#b5b3a8" stroke-width="2"/>${icon(phase===2?'lunch':'shoe')}`;
  $('#bubble-5').innerHTML=`<circle cx="-15" cy="40" r="5" fill="#fbf6e8"/><circle cx="-24" cy="49" r="3" fill="#fbf6e8"/><rect x="-46" y="-38" width="92" height="75" rx="28" fill="#fbf6e8" stroke="#b5b3a8" stroke-width="2"/>${icon(phase===2?'lunch':'stomach')}`;
  const [x,y]=seatXY[selected];$('#spot-cone').setAttribute('d',`M${x-25} 0L${x-82} ${y+74}Q${x} ${y+111} ${x+82} ${y+74}Z`);$('#spot-cone').style.opacity=phase===2?'0':'1';
  $('#room-p-0').style.transform=phase===0?'translate(78px, 340px)':'translate(115px, 340px)';
 }
 function chooseSeat(i){selected=i;phase=1;heroClock=0;heroPlaying=false;renderHero();}
 $('#seats').onclick=e=>{const b=e.target.closest('[data-seat]');if(b)chooseSeat(+b.dataset.seat);};
 people.forEach((p,i)=>{const g=$('#room-p-'+i);g.onclick=()=>chooseSeat(i);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();chooseSeat(i);}};});
 $('#hero-play').onclick=()=>{heroPlaying=!heroPlaying;heroClock=0;renderHero();};
 $('#hero-replay').onclick=()=>{phase=selected===0?0:1;heroClock=0;heroPlaying=!reduced.matches;renderHero();};
 $('#inside').onclick=()=>{phase=1;heroPlaying=false;heroClock=0;renderHero();};$('#outside').onclick=()=>{phase=2;heroPlaying=false;heroClock=0;renderHero();};
 // A low-frequency clock changes only three scene states; no continuous drawing loop.
 setInterval(()=>{if(!heroPlaying||document.hidden||!$('#opening').getBoundingClientRect().height)return;const r=$('#opening').getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;heroClock+=.5;if(heroClock>=3.5){heroClock=0;phase=selected===0?(phase+1)%3:phase===1?2:1;renderHero();}},500);

 const outcomes=[2,3,1,4,0,2,3,2,5,1,2,3];
 let round=0,guess=5,polled=0,polling=false,pollPaused=false,revealed=false,pollTimer=null,rounds=[];
 function pollRoom(){
  $('#poll-room').innerHTML=`<svg viewBox="0 0 520 235" role="img"><title>${esc(L(U.pollTitle))}</title><rect width="520" height="235" rx="16" fill="#dce3d9"/><path d="M0 139h520v96H0Z" fill="#c7b9a1"/>${Array.from({length:10},(_,i)=>{const yes=((i*3+round)%10)<outcomes[round],done=i<polled,x=34+(i%5)*112,y=i<5?82:195;return `<g transform="translate(${x} ${y}) scale(.47)">${person((i+round)%7,{seated:true,noStain:true})}</g>${done?`<g transform="translate(${x+24} ${y-42})"><circle r="12" fill="${yes?'#287e7b':'#f5ecda'}" stroke="#627a74"/><path d="${yes?'M-6 0l4 4 8-8':'M-5 0H5'}" fill="none" stroke="${yes?'#fff':'#6b716b'}" stroke-width="2.5" stroke-linecap="round"/></g>`:''}`;}).join('')}</svg>`;
 }
 function chart(){
  const track=(g,a)=>`<span class="sp-link" style="left:${Math.min(g,a)}%;width:${Math.abs(g-a)}%"></span><i class="sp-dot guess" style="left:${g}%"></i><i class="sp-dot observed" style="left:${a}%"></i>`;
  $('#chart').setAttribute('aria-label',L(U.chartTitle));
  $('#chart').innerHTML=`<div class="sp-chart-axis" data-read-live><span>0%</span><span>50%</span><span>100%</span></div><div class="sp-chart-row published"><span>${esc(L(U.published))}</span><div class="sp-track">${track(46,23)}<b style="left:46%">46%</b><b style="left:23%">23%</b></div></div>${rounds.map((r,i)=>`<div class="sp-chart-row"><span data-read-live>${Lab.lang==='zh'?'第 '+(i+1)+' 轮':'Round '+(i+1)}</span><div class="sp-track" data-read-live>${track(r.g*10,r.a*10)}</div></div>`).join('')}${!revealed?`<div class="sp-chart-row"><span>${esc(L(U.current))}</span><div class="sp-track" data-read-live><i class="sp-dot guess" style="left:${guess*10}%"></i></div></div>`:''}${!rounds.length?`<p class="sp-chart-empty">${esc(L(U.chartEmpty))}</p>`:''}`;
  $('#round-table').innerHTML=rounds.length?rounds.map((r,i)=>`<tr><td>${i+1}</td><td>${r.g} / 10</td><td>${r.a} / 10</td></tr>`).join(''):`<tr><td colspan="3">${esc(L(U.tableEmpty))}</td></tr>`;
  const n=rounds.length,g=n?rounds.reduce((a,r)=>a+r.g,0)*10/n:0,a=n?rounds.reduce((a,r)=>a+r.a,0)*10/n:0;
  $('#round-summary').textContent=Lab.lang==='zh'?`已完成 ${n} / 12 轮。${n?`平均估计 ${g.toFixed(1)}%，平均说出图案 ${a.toFixed(1)}%。`:''}`:`${n} / 12 rounds complete.${n?` Mean estimate ${g.toFixed(1)}%; mean recall ${a.toFixed(1)}%.`:''}`;
 }
 function renderPoll(){
  $('#guess').value=guess;$('#guess-value').textContent=guess+' / 10';$('#guess').disabled=polling;
  $('#guess-minus').disabled=polling||guess===0;$('#guess-plus').disabled=polling||guess===10;
  $('#poll').disabled=polling||revealed;$('#next-round').disabled=!revealed||round===11;
  $('#poll-pause').disabled=!polling;put('#poll-pause',pollPaused?U.pollResume:U.pollPause);
  if(revealed){const a=outcomes[round];$('#poll-status').textContent=Lab.lang==='zh'?`第 ${round+1} 轮：估计 ${guess} / 10；说出图案 ${a} / 10。`:`Round ${round+1}: estimated ${guess} / 10; named it ${a} / 10.`;put('#poll-explanation',guess>a?U.pollLower:guess<a?U.pollHigher:U.pollEqual);}
  else if(polling){$('#poll-status').textContent=Lab.lang==='zh'?`正在询问 ${polled} / 10 人……`:`Asking ${polled} / 10 observers…`;put('#poll-explanation',pollPaused?U.pollPaused:U.pollWaiting);}
  else{$('#poll-status').textContent=Lab.lang==='zh'?`第 ${round+1} / 12 轮，等待调查。`:`Round ${round+1} / 12, waiting to ask.`;put('#poll-explanation',U.pollReady);}
  pollRoom();chart();
 }
 function finishPoll(){const keepFocus=[$('#poll'),$('#poll-pause')].includes(document.activeElement);clearInterval(pollTimer);pollTimer=null;polling=false;pollPaused=false;revealed=true;polled=10;rounds.push({g:guess,a:outcomes[round]});renderPoll();if(keepFocus)($(round===11?'#reset-rounds':'#next-round')).focus({preventScroll:true});}
 function startPoll(){if(polling||revealed)return;polling=true;pollPaused=false;polled=0;if(reduced.matches){finishPoll();return;}renderPoll();pollTimer=setInterval(()=>{const r=$('.sp-lab').getBoundingClientRect();if(document.hidden||pollPaused||r.bottom<0||r.top>innerHeight)return;polled++;if(polled===10)finishPoll();else renderPoll();},170);}
 $('#poll').onclick=()=>{startPoll();if(polling)$('#poll-pause').focus({preventScroll:true});};
 $('#poll-pause').onclick=()=>{if(!polling)return;pollPaused=!pollPaused;renderPoll();};
 $('#next-round').onclick=()=>{if(!revealed||round===11)return;round++;polled=0;revealed=false;renderPoll();$('#poll').focus({preventScroll:true});};
 $('#reset-rounds').onclick=()=>{clearInterval(pollTimer);pollTimer=null;round=0;guess=5;polled=0;polling=false;pollPaused=false;revealed=false;rounds=[];renderPoll();};
 function setGuess(v){guess=Math.max(0,Math.min(10,v));if(revealed)rounds[round].g=guess;renderPoll();}
 $('#guess-minus').onclick=()=>setGuess(guess-1);$('#guess-plus').onclick=()=>setGuess(guess+1);
 let beforeGuess=null;
 $('#guess').addEventListener('pointerdown',()=>{beforeGuess=guess;});$('#guess').addEventListener('input',e=>setGuess(+e.target.value));
 const cancelGuess=()=>{if(beforeGuess!==null){const v=beforeGuess;beforeGuess=null;setGuess(v);}};
 $('#guess').addEventListener('pointerup',()=>{beforeGuess=null;});$('#guess').addEventListener('pointercancel',cancelGuess);
 window.addEventListener('pointerup',()=>{beforeGuess=null;});
 $('#guess').addEventListener('keydown',e=>{if(e.key==='Escape')cancelGuess();});
 window.addEventListener('blur',cancelGuess);
 // One demonstration plays on entry. Every later round is learner-controlled.
 const demoObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){demoObserver.disconnect();if(!polling&&!revealed&&!rounds.length){if(reduced.matches){polling=true;finishPoll();}else startPoll();}}},{threshold:.25});
 demoObserver.observe($('.sp-lab'));

 const stories=[
  {title:B('A wrong answer','回答错了'),start:B('Mei says 6 × 4 = 20. A classmate glances up.','小梅说“6 乘 4 等于 20”。一位同学抬头看了一下。'),caption:B('Watch the answer on the board and what the classmates do next.','看看白板上的答案，也看看同学接下来做什么。'),choices:[
   {label:B('Mei checks the multiplication and corrects it.','小梅检查乘法，改正答案。'),line:B('Mei writes 24. The classmate turns back to a book.','小梅写下 24。那位同学又低头看书了。'),tomorrow:B('Sam remembers Mei fixing the answer. Jo is thinking about the science project.','山姆记得小梅改正了答案。小乔在想科学小组的任务。'),explain:B('A glance showed attention at that moment. It did not reveal a lasting opinion. Fixing the answer lets learning continue.','抬头看说明当时注意到了，不能说明长期评价。改正答案后，学习可以继续。')},
   {label:B('Mei asks a friend to work through it together.','小梅请朋友一起算一遍。'),line:B('Sam points to four groups of six. Mei counts and writes 24.','山姆指着四组数，每组有六个。小梅数完，写下 24。'),tomorrow:B('Sam remembers working together. Jo remembers the project due today.','山姆记得一起算题的事。小乔记得今天要交小组作品。'),explain:B('Four groups of six give 6 + 6 + 6 + 6 = 24. Asking for help gives a classmate something useful to do.','四组各六个，6＋6＋6＋6＝24。求助让同学有具体的事情可以帮忙。')},
   {label:B('Mei watches faces to see who noticed.','小梅看看谁注意到了。'),line:B('Mei looks around. The board still says 20. Sam keeps a book open.','小梅环顾四周。白板上还是 20。山姆翻开书等着。'),tomorrow:B('Mei and Sam check the answer: 24. Jo is thinking about the project.','小梅和山姆核对了答案：24。小乔在想小组作品。'),explain:B('Watching faces cannot check the multiplication or reveal anyone’s opinion. Mei can ask Sam to check four groups of six.','看表情不能检查乘法，也不能读出别人的想法。小梅可以请山姆核对四组数，每组六个。')}
  ]},
  {title:B('A voice crack','读书时破音了'),start:B('Leo’s voice cracks during a sentence. Leo stops reading for a moment.','小乐读到半句，声音突然劈了一下。他停了片刻。'),caption:B('Watch the speech line settle and the reading continue.','看看说话的线条怎样平稳下来，再接着读。'),choices:[
   {label:B('Leo pauses, then starts the sentence again.','小乐停一下，从这句话重新开始。'),line:B('Leo starts again. Mei follows the next line in the book.','小乐重新读起来。小梅顺着书里的下一行往下看。'),tomorrow:B('Mei remembers the story’s ending. Sam remembers a brief voice crack, without minding it.','小梅记得故事的结尾。山姆还记得那一下破音，但并没放在心上。'),explain:B('Voices can change during puberty. A pause can help someone continue. Remembering a sound does not mean judging a person.','青春期声音可能发生变化。停一下可以帮助继续。记得一个声音，并不等于在评价一个人。')},
   {label:B('Leo follows the line Mei points to.','小乐顺着小梅指出的位置读。'),line:B('Mei points to the next line. Leo finds the place and carries on.','小梅指向下一行。小乐找到位置，继续读了下去。'),tomorrow:B('Mei remembers helping Leo find the line. Jo wonders which book comes next.','小梅记得帮小乐找位置。小乔在想接下来会读哪本书。'),explain:B('A small practical kindness helps the reader return to the task. Nobody has to turn an awkward moment into a joke.','一个具体的小帮忙，能让朗读者回到任务中。不必把尴尬变成笑话。')},
   {label:B('Leo checks the listeners’ faces.','小乐看看听众的表情。'),line:B('Leo looks away from the page and loses the line. Mei keeps the book open.','小乐看向别处，找不到读到哪一行。小梅把书翻开等着。'),tomorrow:B('Leo and Mei read on together. Jo is thinking about the next book.','小乐和小梅一起接着读。小乔在想接下来的书。'),explain:B('Checking listeners can make the sentence harder to follow. Returning to the next word gives attention a clear task.','留意听众可能让人更难跟上句子。回到下一个词，注意力就有了具体的任务。')}
  ]},
  {title:B('Lunch at a table alone','一个人吃午饭'),start:B('Noor sits at a table alone. Nearby students are talking about a project.','努尔一个人坐下吃午饭。旁边的同学在讨论小组作品。'),caption:B('Watch where the chairs move and which table holds the conversation.','看看椅子怎样挪动，谈话又在哪张桌子边进行。'),choices:[
   {label:B('Noor asks whether there is room to join.','努尔问问旁边能不能一起坐。'),line:B('Jo moves a chair over. Noor joins the project conversation.','小乔挪出一张椅子。努尔加入了关于作品的讨论。'),tomorrow:B('Jo remembers Noor’s idea for the model. Sam is looking for a missing ruler.','小乔记得努尔给模型出的主意。山姆在找弄丢的尺子。'),explain:B('In this version, asking opens a conversation. Real answers vary. One empty seat cannot tell us whether someone is disliked.','这个版本里，开口带来了交流。真实回应会不同。一个空座位不能说明一个人是否受欢迎。')},
   {label:B('Noor chooses a quiet lunch with a book.','努尔想安静吃饭，拿出一本书。'),line:B('Noor opens a book. The nearby group keeps working on its project.','努尔翻开书。旁边的小组继续讨论作品。'),tomorrow:B('Noor talks about the book with Mei. Jo mostly remembers the project.','第二天，努尔和小梅聊起那本书。小乔主要记得小组作品。'),explain:B('Eating alone can be a choice. If someone wants company, an invitation may help. Repeated deliberate exclusion needs adult attention.','独自吃饭也可能是自己的选择。想有人陪时，一句邀请能帮上忙。反复故意排挤需要大人介入。')},
   {label:B('Noor waits for someone to offer a seat.','努尔等着别人邀请。'),line:B('Noor looks toward the group. Jo and Sam keep discussing their model.','努尔看向旁边。小乔和山姆还在讨论模型。'),tomorrow:B('Jo offers a seat after hearing Noor wants company. Sam brings the model.','听说努尔想一起坐，小乔留了个座位。山姆带来了模型。'),explain:B('In this version, the group has not understood what Noor wants. Waiting does not prove rejection. A clear invitation can help; nobody is required to join.','这个版本里，小组还不知道努尔想一起坐。等不到邀请，不能证明被拒绝。明确邀请能帮忙，也要尊重独处的选择。')}
  ]}
 ];
 let story=0,choice=null,storyDay=0;
 $('#story-tabs').innerHTML=stories.map((s,i)=>`<button class="sp-btn" data-story="${i}"></button>`).join('');
 function storyArt(){
  const next=choice!==null,tomorrow=storyDay===2,help=choice===1,checking=choice===2;
  const lead=story===0?1:story===1?5:4;
  const companion=story===0?2:story===1?1:3;
  const personAt=(i,x,y,opts={})=>`<g transform="translate(${x} ${y}) scale(.78)">${person(i,{noStain:true,...opts})}</g>`;
  const nameAt=(i,x)=>`<text x="${x}" y="333" text-anchor="middle" fill="#403d49" font-family="system-ui,sans-serif" font-size="28">${esc(L(people[i].name))}</text>`;
  const bubble=(x,y,type)=>`<g transform="translate(${x} ${y})"><path d="M-42-32h84v64H4l-16 12 3-12h-33Z" fill="#fff8e8" stroke="#a9aaa0" stroke-width="2"/>${icon(type)}</g>`;
  const book=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-29-17q18-6 29 1 12-7 29-1v34q-18-5-29 1-12-6-29-1Z" fill="#fff5df" stroke="#628c88" stroke-width="2"/><path d="M0-16v34m-22-23h15m-15 8h15m14-8h15m-15 8h15" stroke="#628c88" stroke-width="2"/></g>`;
  const table=(x,width)=>`<g stroke="#8f7b68" stroke-width="3"><path d="M${x} 261h${width}l10 13H${x-10}Z" fill="#d9b58b"/><path d="M${x+3} 275v42m${x+width-3}-42v42" fill="none" stroke-width="5"/></g>`;
  let board=story===2?'<rect x="82" y="25" width="375" height="95" rx="8" fill="#adcccf" stroke="#b49a80" stroke-width="6"/><path d="M207 25v95m125-95v95" stroke="#e9d6b7" stroke-width="5"/>':`<rect x="100" y="24" width="340" height="117" rx="8" fill="#567d77" stroke="#ab9175" stroke-width="7"/>`;
  if(story===0){const answer=tomorrow||next&&!checking?'24':'20';board+=`<text x="132" y="73" fill="#fff4db" font-family="system-ui,sans-serif" font-size="31">6 × 4 = ${answer}</text>`;if(next&&help&&!tomorrow)board+=Array.from({length:24},(_,i)=>`<circle cx="${160+i%6*24}" cy="${91+Math.floor(i/6)*12}" r="4" fill="#ffe4a2"/>`).join('');}
  if(story===1)board+='<path d="M126 57h175m-175 22h265m-265 22h215" stroke="#e3e7d1" stroke-width="4"/>';
  let scene='';
  if(tomorrow){
   const other=story===0?3:story===1?(choice===0?2:3):(choice===1?1:2);
   scene=personAt(lead,100,232,{seated:true})+personAt(companion,275,232,{seated:true})+personAt(other,445,232,{seated:true});
   scene+=bubble(275,109,story===2?'model':story===1?'book':'pencil')+bubble(445,109,story===1?(choice===0?'wave':'book'):story===2?(choice===0?'ruler':choice===1?'book':'model'):'model');
   if(story===1&&checking)scene+=book(100,231);
   if(story===2&&choice===1)scene+=book(100,231);
   if(story===2&&choice!==1)scene+='<path d="M408 254l25-30 25 30Z" fill="#deb574" stroke="#716a63" stroke-width="3"/>';
   scene+=nameAt(lead,100)+nameAt(companion,275)+nameAt(other,445);
  }else if(story===2){
   const join=next&&choice===0;
   scene=personAt(lead,join?255:105,232,{seated:true,noDesk:true,smile:!checking,reading:next&&choice===1});
   scene+=personAt(3,365,232,{seated:true,noDesk:true})+personAt(2,470,232,{seated:true,noDesk:true});
   scene+=table(42,join?115:128)+table(join?216:310,join?290:196);
   scene+='<ellipse cx="97" cy="257" rx="25" ry="7" fill="#f6f0de" stroke="#8f9990" stroke-width="2"/><path d="M382 254l25-30 25 30Z" fill="#deb574" stroke="#716a63" stroke-width="3"/>';
   if(next&&choice===1)scene+=book(105,231);
   if(join)scene+='<path d="M218 283v-39h39v39" fill="none" stroke="#817b70" stroke-width="5"/>';
   if(next&&checking)scene+='<path d="M136 170q70-38 155 0" fill="none" stroke="#b07e65" stroke-width="3" stroke-dasharray="6 7"/>';
   scene+=bubble(418,90,'pencil')+nameAt(lead,join?255:105)+nameAt(3,365)+nameAt(2,470);
  }else{
   const helpingVoice=story===1&&next&&help;
   scene=personAt(lead,155,232,{smile:next&&!checking,reading:story===1&&next&&!checking})+personAt(companion,helpingVoice?265:385,232,{seated:true,smile:true,pointing:helpingVoice,raised:story===0&&next&&help,reading:next&&choice===0});
   if(story===1){scene+=book(155,231);scene+=`<path d="${next&&!checking?'M78 178q10-8 20 0t20 0':'M78 178l9-5 8 22 9-43 10 52 9-25'}" fill="none" stroke="#ad7866" stroke-width="4"/>`;}
   if(story===0&&next&&help)scene+='<path d="M346 168l-60-49" fill="none" stroke="#8a6e50" stroke-width="4" stroke-linecap="round"/>';
   if(checking)scene+='<path d="M170 169q75-45 170 0" fill="none" stroke="#b07e65" stroke-width="3" stroke-dasharray="6 7"/>';
   scene+=nameAt(lead,155)+nameAt(companion,helpingVoice?265:385);
  }
  return `<svg viewBox="0 0 540 345" role="img" aria-label="${esc(L(stories[story].title)+'. '+L(choice===null?stories[story].start:tomorrow?stories[story].choices[choice].tomorrow:stories[story].choices[choice].line))}"><rect width="540" height="345" fill="#e6dbc8"/><path d="M0 237h540v108H0Z" fill="#c1b39e"/>${board}<g class="sp-story-enter">${scene}</g></svg>`;
 }

 function renderStory(){
  stories.forEach((s,i)=>{const b=$(`[data-story="${i}"]`);b.textContent=L(s.title);b.setAttribute('aria-pressed',String(story===i));});
  const s=stories[story],c=choice===null?null:s.choices[choice];
  put('#story-time',U.storyTime[storyDay]);put('#story-title',s.title);put('#story-caption',storyDay===2?U.tomorrowNote:s.caption);
  put('#story-line',c?(storyDay===2?c.tomorrow:c.line):s.start);
  $('#story-art').innerHTML=storyArt();
  // Keep focus on the choice while its visible picture and explanation update.
  const host=$('#story-choices');if(host.dataset.activeStory!==String(story)){host.dataset.activeStory=story;host.innerHTML=s.choices.map((c,i)=>`<button class="sp-btn" data-choice="${i}"></button>`).join('');}
  s.choices.forEach((c,i)=>{const b=$(`[data-choice="${i}"]`);b.textContent=L(c.label);b.setAttribute('aria-pressed',String(choice===i));});
  $('#tomorrow').disabled=choice===null||storyDay===2;
  put('#story-explanation',c?c.explain:[U.storyIntro,U.voiceIntro,U.lunchIntro][story]);
 }
 $('#story-tabs').onclick=e=>{const b=e.target.closest('[data-story]');if(!b)return;story=+b.dataset.story;choice=null;storyDay=0;renderStory();};
 $('#story-choices').onclick=e=>{const b=e.target.closest('[data-choice]');if(!b)return;choice=+b.dataset.choice;storyDay=1;renderStory();};
 $('#tomorrow').onclick=()=>{if(choice===null)return;storyDay=2;renderStory();$('#story-replay').focus({preventScroll:true});};$('#story-replay').onclick=()=>{choice=null;storyDay=0;renderStory();};
 let storyTouched=false,storyPreviewTimer=null;
 $('#stories').addEventListener('click',()=>{storyTouched=true;clearTimeout(storyPreviewTimer);});
 $('#stories').addEventListener('keydown',()=>{storyTouched=true;clearTimeout(storyPreviewTimer);});
 const storyObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){storyObserver.disconnect();if(!storyTouched&&!reduced.matches)storyPreviewTimer=setTimeout(()=>{if(storyTouched)return;choice=0;storyDay=1;renderStory();},1800);}},{threshold:.3});
 storyObserver.observe($('.sp-story'));

 const quiz=[
  {q:B('What does the spotlight effect mean?','聚光灯效应指什么？'),options:[B('Overestimating how much others notice us','高估别人对自己的注意'),B('Knowing exactly what others think','准确知道别人怎么想'),B('Being watched by everyone at all times','所有人一直都在看自己')],answer:0,explain:B('Our own view is vivid. We may give it too much weight when estimating others’ attention.','自己的体验很鲜明。估计别人注意多少时，容易把自己的感觉看得太重。')},
  {q:B('What were the Study 1 averages?','第一项 T 恤实验的平均值是多少？'),options:[B('46% predicted; 23% identified the face','预测 46%；认出头像 23%'),B('23% predicted; 46% identified the face','预测 23%；认出头像 46%'),B('Everyone predicted and noticed everything','每个人都预测并注意到了一切')],answer:0,explain:B('These were averages from a small college study. The observers were asked to identify the shirt’s face.','这是小样本大学生研究的平均值。旁观者要说出衣服上的头像是谁。')},
  {q:B('Someone remembers the stained shirt. What follows?','有人记得衣服上的污渍。这说明什么？'),options:[B('They may remember it without judging the wearer','可能记得，却不一定评价穿衣者'),B('They must dislike the wearer','一定不喜欢穿衣者'),B('They will remember it forever','会永远记住')],answer:0,explain:B('Attention, memory, and judgment are different. Remembering a detail does not reveal a person’s opinion.','注意、记忆和评价是不同的。记住一个细节，不能说明对方的看法。')},
  {q:B('Why can the scripted classroom not prove the effect?','为什么虚构教室不能证明这种效应？'),options:[B('Its outcomes were written in advance','结果是预先编写的'),B('Ten people can never notice a shirt','十个人绝不可能注意到衣服'),B('A chart automatically proves any claim','画出图就能证明任何说法')],answer:0,explain:B('A model illustrates an idea. Testing a claim requires observations of real participants and careful methods.','模型用来演示一个想法。检验说法需要真实观察和严谨的方法。')},
  {q:B('What is the “imaginary audience” in this lesson?','本课里的“想象的观众”是什么？'),options:[B('Feeling that others keep watching and evaluating you','觉得别人一直关注和评价自己'),B('Seeing people who are absent','看见了不在场的人'),B('An audience hired for a school play','为校园剧请来的观众')],answer:0,explain:B('Elkind used the term for a form of self-consciousness. It is a theory, with limits and later revisions.','埃尔金德用这个词描述一种自我意识。这是有局限、后来也有修正的理论。')},
  {q:B('A group repeatedly humiliates someone who cannot safely stop them. What helps?','一群人反复羞辱一位同学，对方难以安全制止。该怎么办？'),options:[B('Take it seriously and get a trusted adult’s help','认真对待，请信任的大人帮忙'),B('Say it is only an imagined spotlight','说这只是想象的聚光灯'),B('Blame the person for being sensitive','责怪当事人太敏感')],answer:0,explain:B('Repeated aggression with unequal power can be bullying. The target deserves protection and support.','反复攻击加上力量不对等，可能构成欺凌。当事人应得到保护和支持。')},
  {q:B('What can a classmate do after a voice crack?','同学朗读破音后，旁边的人可以怎么做？'),options:[B('Point to the next line and let reading continue','指一下下一行，让朗读继续'),B('Replay the moment to the whole room','向全班反复模仿那一下'),B('Demand a joke from the reader','要求朗读者讲个笑话')],answer:0,explain:B('A practical kindness helps the person rejoin. They do not owe anyone a joke about themselves.','具体的小帮忙能让人继续参与。当事人没有义务拿自己逗笑别人。')},
  {q:B('Fear of being watched interferes with school or speaking. What is a useful step?','害怕被看着，已经影响上学或说话。可以怎么做？'),options:[B('Tell a trusted adult and seek professional support','告诉信任的大人，寻求专业支持'),B('Wait until it becomes much worse','等到严重得多再说'),B('Use this page to diagnose a disorder','用本页自行诊断疾病')],answer:0,explain:B('Help can start before things worsen. There is no need to wait weeks. A professional assesses the cause and needs.','可以及早求助，不必等满几周。专业人员会评估原因和需要。')}
 ];
 function renderFixed(){
  put('#room-title',U.roomTitle);put('#room-desc',U.roomDesc);$('#seats').setAttribute('aria-label',L(U.seats));$('[data-sp-nav]').setAttribute('aria-label',L(U.nav));$('#story-tabs').setAttribute('aria-label',L(U.storyGroup));$('#guess').setAttribute('aria-label',L(B('The wearer’s estimated count, out of ten','穿衣者估计的人数，最多十人')));
  document.querySelectorAll('[data-zh-aria]').forEach(e=>{if(!e.dataset.enAria)e.dataset.enAria=e.getAttribute('aria-label');e.setAttribute('aria-label',Lab.lang==='zh'?e.dataset.zhAria:e.dataset.enAria);});
  document.querySelectorAll('[data-sp-alt]').forEach(e=>{e.alt=L(U.photoAlts[e.dataset.spAlt]);});
  renderHero();renderPoll();renderStory();
 }
 if(window.Lab){
  // Every fixed teaching line, including hidden branches and thought pools, is registered in both languages.
  document.querySelectorAll('.sp-hero [data-zh],.sp-main [data-zh]').forEach(e=>{if(!e.closest('[data-read-live]'))B(e.dataset.en??e.textContent,e.dataset.zh);});
  ['−','+','6 × 4 = 20','6 × 4 = 24','0%','50%','100%','46%','23%','1967','2013','Thomas Quine','Bart Everson','CC BY 2.0','12356'].forEach(s=>B(s,s));
  Lab.quiz($('#quiz'),quiz,{count:8});
  B('✅ Correct!','✅ 答对了！');B('Next question ▶','下一题 ▶');B('Play again ↺','再来一轮 ↺');
  quiz.forEach(q=>B('❌ Not quite. Answer: '+q.options[q.answer].en,'❌ 不对，正确答案：'+q.options[q.answer].zh));
  const liveQuiz=()=>{$('#quiz').querySelectorAll('[data-noread]').forEach(e=>e.setAttribute('data-read-live',''));$('#quiz .feedback').setAttribute('role','status');};liveQuiz();new MutationObserver(liveQuiz).observe($('#quiz'),{childList:true,subtree:true});
  $('#quiz .explain').id='quiz-explanation';$('#quiz .qnext').setAttribute('aria-describedby','quiz-explanation');
  $('#quiz').addEventListener('click',e=>{if(e.target.closest('.opt'))$('#quiz .qnext').focus({preventScroll:true});else if(e.target.closest('.qnext'))($('#quiz .opt:not(:disabled)')||$('#quiz .qnext')).focus({preventScroll:true});});
  Lab.onLang(renderFixed);
  const all=()=>Array.from(pool.values()).flatMap(x=>[[x.en,'en'],[x.zh,'zh']]);
  if(Lab.collectAll&&Lab.registerPool)Lab.registerPool(all);else if(Lab.readAll)Lab.readAll(all);
 }
 reduced.addEventListener('change',()=>{if(reduced.matches){clearTimeout(storyPreviewTimer);heroPlaying=false;renderHero();if(polling){pollPaused=true;renderPoll();}}});
 renderFixed();
})();
