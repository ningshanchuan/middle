(() => {
'use strict';
const {$,$$,L}=Lab;
const bi=(en,zh)=>({en,zh});
const words={
  plus:bi('Add one oxide portion','增加一份氧化铜'),
  minus:bi('Remove one oxide portion','减少一份氧化铜'),
  pause:bi('Pause','暂停'),resume:bi('Resume','继续'),
  start:bi('Both liquids start colorless. Add one black portion to see the first change.','两杯液体起初都无色。加入一份黑色粉末，看看最初的变化。'),
  solo:bi('The dilute acid starts colorless. Add a portion of oxide to begin.','稀硫酸起初无色。加入一份氧化铜，看看变化。'),
  low:bi('All the oxide reacts. Some acid remains in the blue solution.','氧化铜已全部反应。蓝色溶液里还有剩余的硫酸。'),
  match:bi('Four pairs react. Both reactants run out together. No black solid remains.','四对都发生了反应。两种反应物恰好用完，没有黑色固体剩下。'),
  high:bi('Four portions use up the acid. The oxide is in excess. The extra grains stay black and the blue stops deepening.','4 份氧化铜就能用完全部硫酸。氧化铜过量了。多出的粉末仍是黑色，蓝色不再加深。'),
  reveal:bi('Reveal portion 5','看第 5 份的变化'),hide:bi('Hide comparison','收起对比'),
  grains:bi('Solid','固体'), paper:bi('On paper','滤纸上'),bottom:bi('At bottom','杯底'),
  acidOnly:bi('The filter lets the acid solution through. There are no grains to trap.','稀硫酸能穿过滤纸。没有加入粉末，滤纸上也就没有固体。'),
  acidPass:bi('The paper catches no solid. Both the remaining acid and the copper ions pass through.','滤纸上没有粉末。剩余的酸和铜离子都随水通过。'),
  saltPass:bi('All the oxide reacted. Only blue solution passes through, with no solid on the paper.','氧化铜恰好用完。蓝色溶液通过滤纸，纸上没有固体。'),
  excessPass:bi('Black grains stay on the paper. Dissolved copper ions pass through, so the filtrate stays blue.','黑色颗粒留在滤纸上。铜离子随水通过，所以滤液仍是蓝色。'),
  soundOff:bi('Voice unavailable. The results are shown here.','当前无法朗读，结果已显示在这里。'),
  clear:bi('Colorless','无色'), blue:bi('Blue','蓝色'), light:bi('Pale blue','浅蓝色'),
  none:bi('None','无'), residue:bi('Black CuO','黑色氧化铜'),
  acid:bi('Dilute sulfuric acid','稀硫酸'), mixed:bi('Copper sulfate solution with acid left over','含剩余硫酸的硫酸铜溶液'),
  salt:bi('Copper sulfate solution','硫酸铜溶液'),
  blank:bi('In the water test, the filter catches all the oxide. The water below stays colorless.','清水杯中的氧化铜都留在滤纸上。下方的水仍然无色。'),
  empty:bi('With no oxide added, neither filter catches any solid.','没有加入氧化铜，两张滤纸上都没有固体。'),
  before:bi('Before','反应前'),after:bi('After','反应后'),
  split:bi('See products','看生成物'),join:bi('See reactants','看反应物'),
  route:bi('Follow the copper disc. It starts in the oxide. Switch views to find it in the salt.','看看铜原子。反应前它在氧化铜里。切换画面，在盐中找到它。'),
  end:bi('Copper now belongs to the salt. In water, copper ions and sulfate ions move separately.','铜现在是盐的组成元素。溶液中的铜离子和硫酸根离子能各自移动。'),
  first:bi('The ring marks the oxygen in CuO. Follow it to see where it meets two hydrogen atoms.','亮圈标出氧化铜中的氧原子。看看它在哪里遇到两个氢原子。'),
  last:bi('In this model, that oxygen joins two hydrogen atoms from the acid to form water. The sulfate group stays together.','模型中，两个氢原子来自硫酸。它们和这个氧原子组成水分子。硫酸根保持完整。'),
  zoom:bi('＋ Look closer','＋ 放大看'),back:bi('− Whole crystal','− 看全貌'),
  alt:bi('A blue copper sulfate crystal with slanted faces','一枚有倾斜晶面的蓝色胆矾晶体'),
  fail:bi('Crystal photo unavailable. Open the source below.','晶体照片未加载，可打开下方的图片来源。'),
  footer:bi('PEP Chemistry · Grade 9, Volume 2, Unit 10 · Georgia S8P1','人教版化学九年级下册 · 第十单元 · 美国佐治亚州 S8P1')
};
const quiz=[
  [bi('What makes the black grains different from copper metal?','黑色粉末与金属铜有什么区别？'),
   bi('CuO contains copper and oxygen.','氧化铜含铜、氧两种元素。'),bi('CuO is pure copper in small pieces.','氧化铜就是细小的纯铜颗粒。'),bi('CuO is a mixture of copper and air.','氧化铜是铜和空气的混合物。'),
   bi('CuO is a compound. Its formula shows one copper atom for each oxygen atom.','氧化铜是化合物。化学式中铜原子和氧原子的个数比为一比一。')],
  [bi('Why put the same amount of CuO in water?','清水杯为什么要加入等量的氧化铜？'),
   bi('To isolate the effect of the acid','为了看出酸的作用'),bi('To make a second blue solution','为了再制得一杯蓝色溶液'),bi('To remove copper from the water','为了除去水中的铜'),
   bi('Only the liquid differs. Water alone leaves black grains and a colorless liquid.','两组只改变液体。清水中留下黑色粉末，液体仍无色。')],
  [bi('The filtered liquid is blue. What carries the color here?','过滤后的液体呈蓝色。这里的蓝色来自哪里？'),
   bi('Copper ions surrounded by water','周围有水分子的铜离子'),bi('Black oxide grains on the paper','滤纸上的黑色氧化铜'),bi('The sulfuric acid alone','硫酸本身'),
   bi('The salt dissolves. Its copper ions remain in the liquid as it passes through the paper.','硫酸铜溶于水。溶液穿过滤纸时，铜离子随水通过。')],
  [bi('Three oxide portions are mixed with four acid portions. What remains in the filtrate besides water?','把 3 份氧化铜加入 4 份硫酸中。滤液中除了水还有什么？'),
   bi('Copper sulfate and sulfuric acid','硫酸铜和硫酸'),bi('Only copper sulfate','只有硫酸铜'),bi('Copper metal and oxide','金属铜和氧化铜'),
   bi('Three pairs react. One acid portion remains dissolved alongside the salt.','三份氧化铜用去三份硫酸。还有一份硫酸与硫酸铜一起留在溶液里。')],
  [bi('Seven oxide portions are mixed with four acid portions. What stays on the filter paper after the reaction finishes?','7 份氧化铜与 4 份硫酸充分反应。滤纸上留下什么？'),
   bi('Three oxide portions','3 份氧化铜'),bi('Four salt portions','4 份硫酸铜'),bi('Seven oxide portions','7 份氧化铜'),
   bi('Four portions react. The remaining three are solid, so the paper traps them.','4 份氧化铜参加反应。剩余的 3 份是固体，被滤纸截留。')],
  [bi('Which observation alone cannot prove that all the acid reacted?','哪一项单独看不能证明硫酸已用完？'),
   bi('The liquid turned blue.','液体变蓝。'),bi('CuO remained after complete reaction in this model.','模型中充分反应后仍有氧化铜。'),bi('All four original acid portions reacted.','原有 4 份硫酸，参加反应的也有 4 份。'),
   bi('Even one reacting portion gives a blue solution while three acid portions remain.','只反应一份就能看到蓝色。此时还有三份硫酸。')],
  [bi('Which products account for every atom in CuO + H₂SO₄?','CuO 与 H₂SO₄ 反应，哪组生成物能让原子数守恒？'),
   bi('CuSO₄ + H₂O','CuSO₄ + H₂O'),bi('CuSO₄ + H₂','CuSO₄ + H₂'),bi('Cu + H₂O','Cu + H₂O'),
   bi('The salt contains four oxygen atoms per formula unit. Water accounts for the fifth oxygen and both hydrogens.','一个硫酸铜化学式单位含四个氧原子。另一个氧原子和两个氢原子组成水分子。')],
  [bi('Two pairs react. How many oxygen atoms take part on each side of the equation?','两对反应物参加反应。方程式两边各有多少个氧原子？'),
   bi('Ten','十个'),bi('Eight','八个'),bi('Five','五个'),
   bi('Each pair contains one oxygen from the oxide and four from the acid. Twice five gives ten.','每对中，氧化铜提供一个氧原子，硫酸提供四个。两对共有十个氧原子。')]
].map(([q,correct,b,c,explain])=>({q,options:[correct,b,c],explain,answer:0}));
// Shared pinyin inserts ruby nodes. Leave them intact when the wording has not changed.
function plain(node){
  if(!node.querySelector('rt'))return node.textContent;
  const copy=node.cloneNode(true);
  $$('rt,rp',copy).forEach(el=>el.remove());
  return copy.textContent;
}
function text(selector,value){
  const node=$(selector);
  if(plain(node)!==String(value))node.textContent=value;
}
const show=(selector,key)=>text(selector,L(words[key]));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const state={n:6,wipe:0,compare:true,mode:'done',products:false,trace:false};
let timer, atomIntro, reading=false;
const presets={'#three':3,'#four':4,'#six':6};
function stopReading(){
  if(reading)Lab.stopSpeech();
  reading=false;
}
const formulas=['CuO','H₂SO₄','CuSO₄','H₂O'];
const atoms=[
  ['Cu',16,50,9,20], ['O',32,50,76,61],
  ['H',62,29,63,40],['H',90,71,89,40],
  ['S',76,50,24,51],['O',76,21,10,51],['O',90,42,38,51],
  ['O',62,58,24,80],['O',76,79,24,22]
];
const palette={Cu:'#ffae73',O:'#ff919e',H:'#ebfaff',S:'#ffe05d'};
function moveAtoms(){
  const {trace,products}=state;
  $('#particles').classList.toggle('tracing',trace);
  $$('#particles i').forEach((node,i)=>{
    const k=products?3:1;
    node.style.left=atoms[i][k]+'%';
    node.style.top=atoms[i][k+1]+'%';
  });
  $('#pieces').innerHTML=formulas.slice(products?2:0,products?4:2).map(f=>'<b>'+f+'</b>').join('');
  $('#trace').setAttribute('aria-pressed',trace);
  show('#phase',products?'after':'before');
  show('#shift',products?'join':'split');
  show('#route',trace?(products?'last':'first'):(products?'end':'route'));
}
// The wipe is a window onto the same mixture. Moving it never changes the chemistry.
function reveal(wipe){
  state.wipe=wipe;
  $('#filter').value=wipe;
  text('#percent',wipe+'%');
  $('#filter').setAttribute('aria-valuetext',Lab.lang==='zh'?'过滤后画面占 '+wipe+'%':wipe+'% filtered view');
  $('#before').setAttribute('aria-pressed',wipe===0);
  $('#after').setAttribute('aria-pressed',wipe===100);
  $('#stage').style.setProperty('--wipe',wipe+'%');
  $('#edge').hidden=wipe===0 || wipe===100;
  $$('.solidLabel').forEach((el,i)=>{
    const [left,right]=state.compare?[50*i,50*(i+1)]:[0,100];
    const label=L(words[wipe<=left?'bottom':wipe>=right?'paper':'grains']);
    if(el.textContent!==label)el.textContent=label;
  });
}
function render(pour=false){
  const {n,wipe,compare,mode}=state, salt=Math.min(4,n), acid=4-salt, solid=n-salt;
  $('.scene').classList.toggle('solo',!compare);
  $('#compare').setAttribute('aria-pressed',compare);
  $('#amount').value=n;
  reveal(wipe);
  for(const [key,v] of Object.entries({dose:n,added:n,controlSolid:n,acidSolid:solid,solid,acid,salt,pairs:salt}))text('#'+key,v);
  $('#minus').disabled=$('#less').disabled=n===0;
  $('#plus').disabled=$('#more').disabled=n===8;
  const oldButton=document.activeElement;
  $('#pause').hidden=mode==='done';
  $('#replay').hidden=mode!=='done';
  if(oldButton===$('#pause') && oldButton.hidden)$('#replay').focus({preventScroll:true});
  if(oldButton===$('#replay') && oldButton.hidden)$('#pause').focus({preventScroll:true});
  for(const [selector,value] of Object.entries(presets))$(selector).setAttribute('aria-pressed',n===value);
  show('#pause',mode==='paused'?'resume':'pause');
  show('#tint',!salt?'clear':salt<3?'light':'blue');
  show('#reason',!n?(compare?'start':'solo'):acid?'low':solid?'high':'match');
  show('#residue',solid?'residue':'none');
  show('#filtrate',!salt?'acid':acid?'mixed':'salt');
  show('#filterNote',!n?'acidOnly':acid?'acidPass':solid?'excessPass':'saltPass');
  $('#blankNote').hidden=!compare;
  show('#blankNote',n?'blank':'empty');
  $$('#slots span').forEach((s,i)=>{
    s.classList.toggle('made',i<salt);
    s.classList.toggle('reacting',pour && !reduced.matches && i===n-1 && i<salt);
    s.textContent=formulas[i<salt?2:1];
  });
  $$('#counts tr').forEach((row,i)=>{
    const v=salt*[1,2,1,5][i];
    row.children[1].textContent=row.children[2].textContent=v;
  });
  drawGlass(n,salt,wipe,pour && !reduced.matches);
}
function stop(){
  clearTimeout(timer);
  state.mode='done';
  $('#raw').classList.remove('pour');
}
function change(n,wipe=state.wipe){
  stopReading();
  stop();
  const old=state.n;
  state.n=Math.max(0,Math.min(8,n));
  state.wipe=wipe;
  render(state.n>old);
}
function schedule(){
  timer=setTimeout(()=>{
    if(state.mode!=='play')return;
    state.n++;
    if(state.n===6)state.mode='done';
    render(true);
    if(state.mode==='play')schedule();
  },1250);
}
function reset(replay){
  stopReading();
  stop();
  Object.assign(state,{n:replay?0:6,wipe:0,compare:true,products:false,trace:false,mode:replay?'play':'done'});
  $('#answer').hidden=true;
  show('#fifth','reveal');
  $('#fifth').setAttribute('aria-expanded','false');
  $('#zoom').setAttribute('aria-pressed','false');
  zoomLabel();
  render();
  moveAtoms();
  if(replay)schedule();
}
function zoomLabel(){
  show('#zoomLabel',$('#zoom').disabled?'fail':$('#zoom').getAttribute('aria-pressed')==='true'?'back':'zoom');
}

const rows=items=>items.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
const fixed=$$('main [data-zh]').map(el=>bi(el.dataset.en??el.textContent,el.dataset.zh));
const nav=$$('main [data-nav]').map(el=>bi(el.dataset.nav,el.dataset.navZh));
const symbols=[...formulas,...Object.keys(palette)].map(s=>bi(s,s));
Lab.readAll(()=>rows([...fixed,...nav,...Object.values(words),...symbols]));
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(rows(quiz.flatMap(q=>[q.q,...q.options,q.explain,
    bi(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh)])
    .concat([Lab.UI.right,Lab.UI.again,Lab.UI.nextQ])));
}
Lab.ready(()=>{
  $('#slots').innerHTML='<span></span>'.repeat(4);
  $('#particles').innerHTML=atoms.map(([a])=>'<i style="--atom:'+palette[a]+'">'+a+'</i>').join('');
  $('#counts').innerHTML=['Cu','H','S','O'].map(e=>'<tr><th scope="row">'+e+'</th><td></td><td></td></tr>').join('');
  $('#shift').onclick=()=>{atomIntro?.disconnect();state.products=!state.products;moveAtoms()};
  $('#trace').onclick=()=>{atomIntro?.disconnect();state.trace=!state.trace;moveAtoms()};
  $('#reset').onclick=()=>reset(false);
  $('#replay').onclick=()=>reset(true);
  $('#pause').onclick=()=>{
    stopReading();
    if(state.mode==='play'){
      clearTimeout(timer);
      state.mode='paused';
      $('#raw').classList.remove('pour');
    }else if(state.mode==='paused'){
      state.mode='play';
      schedule();
    }
    render();
  };
  $('#compare').onclick=()=>{stopReading();state.compare=!state.compare;render()};
  $('#listen').onclick=()=>{
    if(state.mode==='play')$('#pause').click();
    if(!window.speechSynthesis){
      $('#listen').disabled=true;
      show('#listen','soundOff');
      return;
    }
    const [why,residue,filtrate]=['#reason','#residue','#filtrate'].map(s=>plain($(s)));
    const summary=Lab.lang==='zh'
      ? '加入氧化铜 '+state.n+' 份。'+why+'滤渣，'+residue+'。滤液，'+filtrate+'。'
      : 'Oxide portions added, '+state.n+'. '+why+' Residue, '+residue+'. Filtrate, '+filtrate+'.';
    stopReading();
    reading=true;
    Lab.speak(summary,{onend:()=>{reading=false}});
  };
  for(const [selector,value] of Object.entries(presets))$(selector).onclick=()=>change(value);
  $('#before').onclick=()=>change(state.n,0);
  $('#after').onclick=()=>change(state.n,100);
  $('#fifth').setAttribute('aria-controls','answer');
  $('#fifth').setAttribute('aria-expanded','false');
  $('#fifth').onclick=()=>{
    $('#answer').hidden=!$('#answer').hidden;
    $('#fifth').setAttribute('aria-expanded',!$('#answer').hidden);
    show('#fifth',$('#answer').hidden?'reveal':'hide');
  };
  $$('#minus,#less').forEach(b=>b.onclick=()=>change(state.n-1));
  $$('#plus,#more').forEach(b=>b.onclick=()=>change(state.n+1));
  // Pointer capture keeps a drag local. Native range keys and assistive input still work.
  let drag=null;
  function preview(e){
    if(!drag || e.pointerId!==drag.id)return;
    const {el}=drag, bounds=el.getBoundingClientRect();
    const inset=el.id==='stage'?0:8;
    const ratio=(e.clientX-bounds.left-inset)/Math.max(1,bounds.width-inset*2);
    const v=Math.round(Math.max(0,Math.min(1,ratio))*(el.id==='amount'?8:100));
    if(el.id==='amount'){
      if(state.n!==v)change(v);
    }else reveal(v);
  }
  function finish(cancel){
    if(!drag)return;
    const {el,id,n,wipe,mode}=drag;
    drag=null;
    if(el.hasPointerCapture?.(id))el.releasePointerCapture(id);
    if(cancel){
      stop();
      Object.assign(state,{n,wipe,mode});
      render();
      if(mode==='play')schedule();
    }
  }
  for(const el of $$('#amount,#filter,#stage')){
    el.onpointerdown=e=>{
      if(e.button!==0 || e.isPrimary===false || drag)return;
      e.preventDefault();
      if(el.id!=='stage')el.focus({preventScroll:true});
      drag={el,id:e.pointerId,n:state.n,wipe:state.wipe,mode:state.mode};
      el.setPointerCapture?.(e.pointerId);
      stopReading();
      stop();
      render();
      preview(e);
    };
    el.onpointermove=preview;
    el.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      preview(e);
      finish(false);
    };
    el.onlostpointercapture=el.onpointercancel=e=>{if(drag?.id===e.pointerId)finish(true)};
    if(el.id!=='stage')el.oninput=()=>{
      if(drag)return;
      el.id==='amount'?change(+el.value):change(state.n,+el.value);
    };
  }
  document.addEventListener('keydown',e=>{
    if(!drag)return;
    if(e.key==='Escape'){e.preventDefault();finish(true)}
    else if(e.key==='Tab')finish(true);
    else if(['Home','End','PageUp','PageDown','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.preventDefault();
  });
  document.addEventListener('pointerdown',e=>{
    if(drag && e.pointerId!==drag.id)finish(true);
  },true);
  window.addEventListener('blur',()=>finish(true));
  const photo=$('#zoom img');
  photo.onerror=()=>{photo.hidden=true;$('#photoNote').hidden=true;$('#zoom').disabled=true;zoomLabel()};
  if(photo.complete && !photo.naturalWidth)photo.onerror();
  $('#zoom').onclick=()=>{
    $('#zoom').setAttribute('aria-pressed',$('#zoom').getAttribute('aria-pressed')!=='true');
    zoomLabel();
  };
  // The catalog omits preview topics from its public navigation until publication.
  if(!Lab.topic && $('.lab-nav .crumb') && !$('.lab-nav .crumb .t')){
    const crumb=document.createElement('span');
    crumb.className='t';
    $('.lab-nav .crumb').append(crumb);
  }
  Lab.onLang(()=>{
    finish(true);
    if(!Lab.topic){
      const title=plain($('h1'));
      document.title=title+' · '+L(Lab.UI.home);
      const crumb=$('.lab-nav .crumb .t');
      if(crumb)crumb.textContent='/ '+title;
    }
    $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
    photo.alt=L(words.alt);
    show('#fifth',$('#answer').hidden?'reveal':'hide');
    if($('#listen').disabled)show('#listen','soundOff');
    $$('#plus,#more').forEach(b=>b.setAttribute('aria-label',L(words.plus)));
    $$('#minus,#less').forEach(b=>b.setAttribute('aria-label',L(words.minus)));
    const footer=$('.lab-footer p');
    if(footer)footer.textContent=L(words.footer);
    zoomLabel();moveAtoms();render();
  });
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  for(const el of $$('#quiz .qtext,#quiz .feedback'))el.tabIndex=-1;
  $('#quiz').addEventListener('click',e=>{
    if(e.target.closest('.opt'))$('#quiz .feedback').focus();
    if(e.target.closest('.qnext'))$('#quiz .qtext').focus();
  });
  reduced.addEventListener('change',()=>{
    if(!reduced.matches)return;
    atomIntro?.disconnect();
    if(state.mode==='play')$('#pause').click();
  });
  if(!reduced.matches && window.IntersectionObserver){
    atomIntro=new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting && e.intersectionRatio>=.65))return;
      atomIntro.disconnect();
      if(state.mode==='paused' || reduced.matches)return;
      state.products=true;
      moveAtoms();
    },{threshold:.65});
    atomIntro.observe($('.board'));
  }
  reset(!reduced.matches && (!location.hash || location.hash==='#tray'));
  if(state.mode==='play'){
    state.n=1;render(true);
  }
});
})();

