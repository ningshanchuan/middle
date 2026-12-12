(() => {
  const {by,say,put,clips}=Waves;
  const challenges=[
    [
      ['Make the bead 12 m away rise in step with the hand.','让 12 米外的红珠与手同步上升。'],
      ['A whole number of wavelengths fits between them. At 4 m, three wavelengths fit.','两者相距整数个波长。波长为 4 米时，正好相距三个波长。'],
      ['Divide 12 m by the wavelength. Aim for a whole number.','用 12 米除以波长。试着让结果为整数。']
    ],[
      ['Put the bead at a trough when the hand is at a crest.','手在波峰时，让红珠位于波谷。'],
      ['They are half a cycle apart. At 4.8 m, the distance spans 2.5 wavelengths.','两者相差半个周期。波长为 4.8 米时，间距是波长的 2.5 倍。'],
      ['Aim for whole wavelengths plus half a wavelength.','试着让间距比整数个波长多半个波长。']
    ],[
      ['Adjust only tension to reach 5 m/s within 0.05 m/s. The string has 0.4 kg per metre.','只调拉力，让波速达到每秒 5 米。允许误差为每秒 0.05 米。每米绳的质量为 0.4 千克。'],
      ['A tension of 10 N gives 5 m/s. Four times the tension doubles wave speed.','拉力为 10 牛时，波速为每秒 5 米。拉力变为四倍，波速加倍。'],
      ['Try more tension to increase speed or less tension to reduce it.','增大拉力可以提高波速，减小拉力可以降低波速。']
    ]
  ];
  clips.push(...challenges.flat());
  const L=by('trialL'),F=by('trialF');
  let i=0,result=0;
  function render(){
    put('aChQ',say(...challenges[i][0]));
    put('trialLv',L.value+' m · 12/λ ≈ '+(12/L.value).toFixed(3));
    put('trialFv',F.value+' N · v ≈ '+Math.sqrt(F.value/.4).toFixed(2)+' m/s');
    put('aCh',result?(result===1?'✓ ':'↻ ')+say(...challenges[i][result]):'');
    by('aCh').className='result '+(result===1?'good':result?'bad':'');
    F.disabled=i!==2;L.disabled=i===2;
  }
  function reset(){result=0;L.value=5;F.value=2.5;render()}
  L.oninput=F.oninput=()=>{result=0;render()};
  by('aCheck').onclick=()=>{
    const n=12/L.value-i*.5;
    result=(i===2?Math.abs(Math.sqrt(F.value/.4)-5)<=.05:Math.abs(n-Math.round(n))<1e-6)?1:2;
    render();
  };
  by('aChNew').onclick=()=>{i=(i+1)%3;reset()};
  by('aRetry').onclick=reset;
  Lab.onLang(render);reset();
})();

// Use the same text segmentation as the hover reader, including closed details,
// alternate story cards, model states and gallery captions. Never read credits.
(() => {
  const markGallery=()=>{
    document.querySelectorAll('.lp-credit,.lp-ext,.lp-kind,.lp-fig figcaption>b').forEach(el=>el.setAttribute('data-noread',''));
    document.querySelectorAll('.lp-cap>b').forEach(el=>el.classList.add('pline'));
  };
  Lab.onLang(markGallery);
  const observer=new MutationObserver(markGallery);
  for(const id of ['info','movie','gallery'])observer.observe(document.getElementById(id),{childList:true});
  Lab.readAll(()=>{
    const rows=new Map();
    function add(el){
      const u=Lab.readUnits(el);
      if(u)for(const t of u.parts)rows.set(u.lang+'|'+t,[t,u.lang]);
    }
    for(const el of document.querySelectorAll('header h1,section :is(h2,h3,h4,p,li,td,th,.mix,.memory,.pline,figcaption)')){
      if(!el.closest('#quiz,#sort,[data-noread],.lp-credit,#info,.lab-caption'))add(el);
    }
    const p=document.createElement('p');
    const read=t=>{p.textContent=t;add(p)};
    for(const pair of Waves.clips)read(Lab.L({en:pair[0],zh:pair[1]}));
    for(const item of [...STORY,...PHOTOS])read(Lab.L(item));
    for(const part of Object.values(PARTS)){
      const fields=[Lab.L(part.name),Lab.L(part.job),...Lab.L(part.facts)];
      fields.forEach(read);read(partSpeech(part));
      const extra=(label,t)=>read(Lab.lang==='zh'?label[1]+'：'+t:label[0]+': '+t);
      extra(['Memory hint','记忆小窍门'],Lab.L(part.hint));
      if(part.mix)extra(['Common mix-up','容易混淆'],Lab.L(part.mix));
    }
    return [...rows.values()];
  });
})();
