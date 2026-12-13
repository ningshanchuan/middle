// One row per sense group. Keep punctuation when joining rows for the Mandarin reader.
const fuchunText = [
  ['风烟俱净，天山共色。','fēng yān jù jìng tiān shān gòng sè',
   'The mist clears. Sky and mountains share one color.','烟雾全散了，天空和群山融成一色。',
   '俱 means “all.” 共色 means “share a color.” Here the sky and mountains are the same color.','俱，全。共色，颜色相同。这里说天空和群山是同一种颜色。'],
  ['从流飘荡，任意东西。','cóng liú piāo dàng rèn yì dōng xī',
   'I drift with the current, letting the boat go east or west.','我乘船顺水漂荡，任凭船向东或向西漂去。',
   '从 means “follow.” 东 and 西 tell us which way the boat goes.','从，跟随。东、西本指方向，这里指向东、向西漂。'],
  ['自富阳至桐庐一百许里，奇山异水，天下独绝。','zì fù yáng zhì tóng lú yī bǎi xǔ lǐ qí shān yì shuǐ tiān xià dú jué',
   'From Fuyang to Tonglu, about a hundred li, the wondrous hills and waters have no equal.','从富阳到桐庐约一百里。奇异的山水，天下独一无二。',
   '许 signals an estimate. The li was a unit of distance. The rest of the letter unfolds this claim.','许，表示约数。“奇山异水”总领下文。下文先写水，再写山。'],
  ['水皆缥碧，千丈见底。','shuǐ jiē piǎo bì qiān zhàng jiàn dǐ',
   'The water is pale blue-green. Even a thousand zhang down, I can see the bottom.','江水一片浅青。水这么深，仍然看得见底。',
   '缥碧 names a color. A zhang was a unit of length. “A thousand” exaggerates the depth to show the water’s clarity.','缥碧，浅青色。丈是长度单位。“千丈”用夸张写水深，更显水清。'],
  ['游鱼细石，直视无碍。','yóu yú xì shí zhí shì wú ài',
   'Swimming fish and tiny stones lie in clear view.','游动的鱼，细小的石头，都能一眼看清。',
   '碍 means “obstacle.” The water is so clear that you can see fish and tiny stones at the bottom.','碍，阻碍。连水底的游鱼和细石都能看清，说明江水很清。'],
  ['急湍甚箭，猛浪若奔。','jí tuān shèn jiàn měng làng ruò bēn',
   'Rapids outrun an arrow. Fierce waves charge like galloping horses.','急流比箭还快。汹涌的浪头像飞奔的马。',
   '甚 means “surpass.” 若 means “like.” 奔 means a galloping horse. The arrow suggests speed. The horse suggests power.','湍，急流。甚，超过。若，像。奔，指飞奔的马。一句写速度，一句写气势。'],
  ['夹岸高山，皆生寒树，','jiā àn gāo shān jiē shēng hán shù',
   'High mountains flank both banks. Dense green trees lend them a chill.','两岸高山上都长着浓密的绿树，让人感到凉意。',
   '寒 conveys how the trees make someone feel. It doesn’t name a season.','“寒”写树木密而绿，让人心生寒意。单凭这个字定不了季节。'],
  ['负势竞上，互相轩邈，','fù shì jìng shàng hù xiāng xuān miǎo',
   'Riding the steep slopes, the peaks race upward. Each reaches higher and farther.','山峦凭借高峻的地势争着向上，竞相向高处、远处伸展。',
   '负 means “rely on.” The verbs 轩 and 邈 make height and distance into actions.','负，凭借。轩，高。邈，远。轩、邈都用作动词。'],
  ['争高直指，千百成峰。','zhēng gāo zhí zhǐ qiān bǎi chéng fēng',
   'Vying for height, they point straight up, forming countless peaks.','群山争着比高，直插云天，形成千百座山峰。',
   'Like 竞 in the previous line, 争 means “compete.” 直指 means “point straight up.”','争，争着。和前面的“竞”呼应。直指，笔直地向上。'],
  ['泉水激石，泠泠作响；好鸟相鸣，嘤嘤成韵。','quán shuǐ jī shí líng líng zuò xiǎng hǎo niǎo xiāng míng yīng yīng chéng yùn',
   'Spring water strikes stone, ringing clear. Lovely birds answer one another, chirping in harmony.','泉水撞上石头，发出清越的声响。美丽的鸟儿相互应和，叫声和谐动听。',
   '激 means “strike.” 泠泠 and 嘤嘤 let us hear the spring and birds in turn.','激，冲击。好，美丽。泠泠，清越的水声。嘤嘤，鸟鸣声。'],
  ['蝉则千转不穷，猿则百叫无绝。','chán zé qiān zhuàn bù qióng yuán zé bǎi jiào wú jué',
   'Cicadas trill on and on. Gibbons call without end.','蝉儿叫个不停，猿声也连绵不绝。',
   '转 stands for 啭, here referring to a cicada’s call. The two six-character lines use 千 and 百 to show how often the calls repeat.','转，同“啭”，这里指蝉鸣。两句各六字，用“千”和“百”写鸣叫的次数多。'],
  ['鸢飞戾天者，望峰息心；','yuān fēi lì tiān zhě wàng fēng xī xīn',
   'Some chase fame like kites soaring into the sky. One look at the peaks stills their ambition.','有人追逐名利，就像鸢鸟飞向高天。一望见山峰，争名逐利的心便平静下来。',
   'A kite here is a bird. 戾 means “reach.” 息心 quiets a particular desire, the hunger for fame.','鸢，一种猛禽。戾，到达。息心，平息追逐名利的心。'],
  ['经纶世务者，窥谷忘反。','jīng lún shì wù zhě kuī gǔ wàng fǎn',
   'Those busy managing public affairs glimpse the valleys and forget to return.','忙于治理国家大事的人，看到山谷，就忘了回去。',
   '经纶 means “plan and manage.” 反 stands for 返, “return.” A visitor’s lingering shows the valley’s pull.','经纶，筹划、治理。窥，看。反，同“返”。借游人的留恋，写山谷的吸引力。'],
  ['横柯上蔽，在昼犹昏；疏条交映，有时见日。','héng kē shàng bì zài zhòu yóu hūn shū tiáo jiāo yìng yǒu shí jiàn rì',
   'Branches form a canopy. Even in daylight it seems like dusk. Scattered branches cross. Now and then the sun appears.','横斜的枝干从上面遮住天空，白天也像黄昏。稀疏的枝条互相掩映，偶尔能看见太阳。',
   '柯 is a branch. Compare 上 here, “overhead,” with the upward motion of 竞上.','柯，树枝。这里的“上”是“在上面”。“竞上”的“上”却写向上伸展。']
];
function fuchunReader($,pair,press,register){
  const text=fuchunText, whole=text.map(r=>r[0]).join('');
  const headings=[pair('The open river','总览山水'),pair('Through the water','异水'),pair('Up the slopes and into the trees','奇山')];
  const listen=pair('Play this line in Mandarin','朗读这一组');
  let both=true, pinyin=Lab.lang==='en';
  const playing=pair('Reading in Mandarin…','正在朗读原文……');
  const stopped=pair('Reading stopped.','已停止朗读。');
  const stopLine=pair('Stop reading this line','停止朗读这一组');
  const unavailable=pair('No audio? Try the Mandarin recording linked below the text.','如果没有听到声音，可用正文下方的朗读链接。');
  register(playing,stopped,stopLine,unavailable);
  let current=0,poll;
  function setPlayback(row,on){
    row.classList.toggle('playing',on);
    const b=row.querySelector('button');
    b.textContent=on?'■':'▶';
    b.setAttribute('aria-label',Lab.L(on?stopLine:listen)+' · '+row.dataset.words);
  }
  function finish(message){
    current++;
    clearInterval(poll);
    const active=$('pages').querySelector('.playing');
    if(active)setPlayback(active,false);
    $('pages').querySelectorAll('.notice:not(:empty)').forEach(n=>n.textContent='');
    $('reading').textContent=active?'':Lab.L(message);
    if(active&&message===unavailable)active.querySelector('.notice').textContent=Lab.L(message);
  }
  function speak(s,row){
    finish(null);
    if(row){setPlayback(row,true);$('reading').textContent=''}
    else $('reading').textContent=Lab.L(playing);
    const id=current;
    const report=ok=>{if(id===current)finish(ok?null:unavailable)};
    if(!Lab.speak(s,{lang:'zh',onend:report})){report(false);return}
    if(id===current)poll=setInterval(()=>{if(!Lab.speaking())report(false)},500);
  }
  const entries=[];
  text.forEach(([words,py],i)=>{
    const h=[0,3,6].indexOf(i);
    if(h>=0) $('pages').insertAdjacentHTML('beforeend','<h3></h3><div class="leaf card"></div>');
    const row=document.createElement('div');
    row.className='line';row.dataset.words=words;
    row.innerHTML='<div class="verse no-places"><button data-speak>▶</button><p lang="zh" data-nopy></p></div><div class="annotation"><p lang="zh"></p><p lang="en"></p><p class="note"></p><p class="notice" role="status"></p></div>';
    const control=row.querySelector('button');
    control.onclick=()=>row.classList.contains('playing')?$('stop').click():speak(words,row);
    $('pages').lastElementChild.append(row);
    const syllables=py.split(' ');
    const groups=words.match(/[^，。；]+[，。；]/g);
    const form=show=>groups.map(s=>{
      const clause=[...s.slice(0,-1)].map(ch=>show?'<ruby>'+ch+'<rt>'+syllables.shift()+'</rt></ruby>':ch);
      // Long clauses may wrap only between meaningful phrases.
      const cut=clause.length===10?6:clause.length===6?2:0;
      if(cut)clause.splice(cut,0,'</span><span>');
      return '<span>'+clause.join('')+s.slice(-1)+'</span>';
    }).join('');
    entries.push({row,plain:form(false),ruby:form(true)});
  });
  function render(){
    press('roman',pinyin);press('parallel',both);
    $('pages').querySelectorAll('h3').forEach((h,i)=>h.textContent=Lab.L(headings[i]));
    entries.forEach(({row,plain,ruby},i)=>{
      const [,,en,zh,note,cn]=text[i];
      setPlayback(row,row.classList.contains('playing'));
      row.querySelector('.verse p').innerHTML=pinyin?ruby:plain;
      const [z,e,n]=row.querySelectorAll('.annotation p');
      z.textContent=zh;e.textContent=en;
      z.hidden=!both && Lab.lang==='en';e.hidden=!both && Lab.lang==='zh';
      n.textContent=Lab.lang==='zh'?cn:note;
    });
  }
  $('whole').onclick=()=>speak(whole);
  $('stop').onclick=()=>{finish(stopped);Lab.stopSpeech()};
  $('roman').onclick=()=>{pinyin=!pinyin;render()};
  $('parallel').onclick=()=>{both=!both;render()};
  register(...headings,listen);
  Lab.readAll(()=>[[whole,'zh'],...text.flatMap(([w,,e,z,n,c])=>[[w,'zh'],[z,'zh'],[e,'en'],[n,'en'],[c,'zh']])]);
  Lab.onLang(()=>{finish(null);render()});
}
