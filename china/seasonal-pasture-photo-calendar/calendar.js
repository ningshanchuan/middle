(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const inventory = [];
  function pair(en,zh) {
    const text = {en,zh};
    inventory.push(text);
    return text;
  }
  function readable(node,text) {
    const clips = Lab.paragraphClips ? Lab.paragraphClips(text,Lab.lang) : [text];
    const serialized = JSON.stringify(clips);
    if (node.dataset.readPara !== serialized) node.dataset.readPara = serialized;
  }
  function put(el,value) {
    if(typeof el==='string') el=$(el);
    const text=L(value);
    if(el.dataset.copy!==text) {
      el.textContent=text;
      el.dataset.copy=text;
    }
    readable(el,text);
  }
  const seasons=[
    {
      key:'spring', file:'Kuerdening_valley_china.jpg', by:'George Lu', license:'by/2.0',
      place:pair('Kuerdening · Ili','伊犁 · 库尔德宁'),
      date:pair('Taken May 2, 2007','拍摄于2007年5月2日'),
      seen:pair('Sunlight catches snow on the peaks. Look lower for green slopes and dark trees.','阳光照在峰顶的雪上。往下看，有绿色的山坡和深色的树林。'),
      limit:pair('The snow line alone cannot tell us whether a particular trail was open.','仅看山上的积雪，无法判断某条牧道是否通畅。'),
      title:pair('Spring · Grass returns to the valley','春季 · 河谷返青'),
      reason:pair('New shoots appear as the valley warms. Herders may head for spring pasture while snow still lies higher up.','河谷回暖，嫩草冒头。牧民往春牧场走时，高处可能还有积雪。')
    },{
      key:'summer', file:'Moving_the_yurt_for_summer_pastures_in_early_July_in_northwest_China.jpg', by:'Gpwitteveen', license:'by-sa/4.0',
      place:pair('Summer camp · Altay','阿勒泰 · 夏季营地'),
      date:pair('Taken July 5, 2012','拍摄于2012年7月5日'),
      seen:pair('People stand in a line on the grass. The photographer says they are moving a yurt, a portable round home.','几个人在草地上排成一行。摄影者记下了他们搬迁毡房的情景。毡房是便于拆装的圆形住所。'),
      limit:pair('We need the caption to identify the work. The picture gives no final destination.','图注说明了他们在做什么。照片没有告诉我们终点在哪儿。'),
      title:pair('Summer · High meadows','夏季 · 高山草盛'),
      reason:pair('Snow melts and grass grows higher up the mountain. Herders can now graze livestock in these cooler meadows.','高处积雪消融，牧草茂盛。牧民可以到凉爽的高山草甸放牧。')
    },{
      key:'fall', file:'Xinjiang_Near_Hemu_Country_(HDR)_(6930052316).jpg', by:'lwtt93', license:'by/2.0',
      place:pair('Near Hemu · Altay','阿勒泰 · 禾木附近'),
      date:pair('Taken September 29, 2008','拍摄于2008年9月29日'),
      seen:pair('Rust-colored plants surround green trees. The photographer places this scene near Hemu.','绿色的树木旁，草木一片红褐色。摄影者注明地点在禾木附近。'),
      limit:pair('Color alone cannot tell us how much food the animals could find.','只凭颜色，无法判断牲畜能找到多少食物。'),
      title:pair('Autumn · Moving downhill','秋季 · 逐渐下山'),
      reason:pair('Cold slows growth on high slopes. Families may use autumn pasture before moving to winter ground.','山上渐冷，牧草生长变慢。牧民可以先用秋牧场，再转往冬牧场。')
    },{
      key:'winter', file:'Altay_Hemu_village.jpg', by:'Pazakui', license:'by/4.0',
      place:pair('Hemu village · Altay','阿勒泰 · 禾木村'),
      date:pair('Taken December 24, 2025','拍摄于2025年12月24日'),
      seen:pair('Rows of snowy roofs lie between forested slopes. Follow the gaps between buildings.','雪盖着一排排屋顶，两侧山坡上长着树林。看看房屋之间的空隙。'),
      limit:pair('This is Hemu village. Photographer Xu Bang’s winter photo shows a different settlement on the Irtysh River.','彩照拍的是禾木村。摄影记者徐邦拍的冬季居民点在额尔齐斯河畔。两张照片拍的是不同的地方。'),
      title:pair('Winter · Caring for livestock close to home','冬季 · 就近照料牲畜'),
      reason:pair('Deep snow can hide grass. A sheltered winter base helps people stay close to their animals.','厚雪会盖住牧草。冬季在避风处落脚，方便牧民就近照料牲畜。')
    }
  ];
  const ui={
    play:pair('Play','播放'),pause:pair('Pause','暂停'),
    lift:pair('Show caption','展开图注'),hide:pair('Hide caption','收起图注'),
    zoom:pair('Look closer · 2.4×','放大到 2.4 倍'),wide:pair('Whole hillside · 1×','查看全景 · 原大'),
    open:pair('Open','畅通'),blocked:pair('Blocked','封闭'),
    source:pair('Xinhua original ↗','新华社原图 ↗'),
    compare:pair('Sketch after Xu Bang','据徐邦照片绘制'),
    pass:pair('The snow stops the flock at the pass. Even exposed grass beyond it is out of reach.','山口积雪挡住了羊群。对面的草即使露出来，羊也吃不到。'),
    field:pair('The pass is open. Snow hides the bottom row, leaving grass in the top row accessible.','山口通了。积雪盖住下排地块，羊群能吃到上排露出的草。'),
    none:pair('The trail is clear. The flock can reach every patch that has grown grass.','路上没有积雪。长出青草的地块，羊群都能到达。'),
    empty:pair('The pass is open, but grass has yet to grow. The flock stays at the start.','山口通了，草却还没长出来。羊群留在出发地。'),
    both:pair('Snow blocks the pass and no grass has grown. Clearing the trail alone would leave nothing to graze.','山口有积雪，草也没长出来。即使清了雪，羊也没有草吃。'),
    only:pair('All the grass is in the snowy bottom row. The flock stays put until grass appears above the snow.','青草都长在下排，被雪盖住了。路虽然通了，羊群还得等青草露出来。'),
    standards:pair('PEP Geography · Grade 8, volume 2 · Northwest China’s physical geography and agriculture | Georgia SS7G11','人教版地理八年级下册 · 西北地区的自然特征与农业 ｜ 佐治亚州 SS7G11')
  };
  const records=[
    {
      tag:pair('Winter homes','冬季居民点'),
      title:pair('Irtysh River winter pasture','额尔齐斯河冬牧场'),
      detail:pair('Look for a round shelter beside long, low buildings. A herd fills the foreground.','长排矮房边有一座圆形住所。近处是一大群牲畜。'),
      date:pair('Released February 22, 1965','1965年2月22日发'),
      reading:pair('A settlement is a place where people live together. The caption describes several, spaced along the pasture to help herders work nearby. We see just one.','居民点是人们集中居住的地方。图注说，冬牧场每隔一段距离就设一个居民点。这方便牧民就近劳作。镜头里只能看到其中一处。'),
      photo:'202509244c01bb64d03d427c99bc8c4afa4da3a2'
    },{
      tag:pair('Summer grazing','夏季放牧'),
      title:pair('Altai Mountains in summer','夏季的阿尔泰山'),
      detail:pair('Sheep spread across a sloping meadow. Look closely for a rider above them.','羊群散在草坡上。仔细看，坡上还有骑马的人。'),
      date:pair('Released August 12, 1965','1965年8月12日发'),
      reading:pair('The caption describes abundant summer grass. We cannot identify these sheep as the winter herd.','图注说夏季牧场草茂羊肥。我们无法认定这些羊就是冬牧场的那一群。'),
      photo:'20250924623848afa4064f219a5b9bd5123ae4cf'
    },{
      tag:pair('Spring trail','春季牧道'),
      title:pair('Toward the Ili Valley','走向伊犁河谷'),
      detail:pair('A flock winds between snow-covered trees. Its narrow line widens near the camera.','羊群穿过积雪的树林。细长的队伍到了镜头前，铺展开来。'),
      date:pair('Released April 13, 1964','1964年4月13日发'),
      reading:pair('The caption names the valley’s spring pasture as the destination. We see snow along the way. The pasture itself is out of view.','图注说羊群正走向河谷的春牧场。眼前的雪在路上。镜头没有拍到目的地的草地。'),
      photo:'202509248210983f761a4c059ee9fbe3daec5ca8'
    },{
      tag:pair('Clearing snow','清雪开路'),
      title:pair('Guozigou livestock trail','果子沟牧道'),
      detail:pair('A bulldozer stands below the herd. A dark strip cuts across the snow.','推土机在羊群下方。雪地上露出一条深色的路。'),
      date:pair('Released April 17, 1973','1973年4月17日发'),
      reading:pair('The caption credits road workers with clearing the trail for livestock. This photo was issued nine years after the Ili spring scene.','图注说养路工给畜群清雪开路。这张照片的发稿年份比春牧道那张晚了九年。'),
      photo:'2025092413661189208b48c690f886c6a60f4a50'
    }
  ];
  const regions=[pair('Altay','阿勒泰'),pair('Ili','伊犁')];
  const conclusions=[
    pair('In Altay, settlements supported winter work. In Ili, a flock crossed snow on its way to spring grass.','阿勒泰的居民点方便牧民冬季照料牲畜。伊犁的羊群要穿过雪地，才能到达春牧场。'),
    pair('Altay families had winter bases. In Ili, road workers helped herds get through snow. Nearby homes make it easier to care for livestock in winter. Clearing snow lets animals use the trail.','阿勒泰有冬季居民点。伊犁有养路工帮畜群清雪。冬季住得近，照料牲畜方便。清雪后，畜群就能通过牧道。'),
    pair('In summer, herders could graze their animals high in the Altai Mountains. In Ili, reaching spring pasture meant crossing snow.','夏季可以在阿尔泰山的高处放牧。伊犁的羊群去春牧场，途中还要经过雪地。'),
    pair('In summer, pastures in the Altai Mountains had plenty of grass for livestock. At Guozigou in Ili, road workers cleared snow so livestock could use the trail.','夏季，阿尔泰山的牧场有充足的草供牲畜吃。在伊犁果子沟，养路工清了雪，畜群才能走牧道。')
  ];
  const original = id=>'https://www.news.cn/local/20250924/32e8dfc946b8456cbcad0033ec55ba4a/2025092432e8dfc946b8456cbcad0033ec55ba4a_'+id+'.jpg';
  $('#tian').href=original('20250924670c13cc10de4565b054bfb3afb3bd44');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let season=0,angle=0,playing=!motion.matches,timer,view=true,snow='pass',zoom=false;
  const shots=seasons.map(data=>{
    const img=new Image();
    img.src='seasonal-pasture-photo-calendar/'+data.key+'.jpg';
    $('#photos').append(img);
    return img;
  });
  function schedule(){
    clearTimeout(timer);
    const active=playing&&view&&!document.hidden;
    $('.stage').classList.toggle('still',!active);
    put('#play',playing?ui.pause:ui.play);
    if(active) timer=setTimeout(()=>turn((season+1)%4,true),6500);
  }
  function renderYear(){
    const data=seasons[season];
    $('#range').setAttribute('class','s'+season);
    $('.ring').style.transform='rotate('+angle+'deg)';
    $$('[data-season]').forEach((b,i)=>b.setAttribute('aria-pressed',i===season));
    shots.forEach((image,i)=>{
      image.classList.toggle('current',i===season);
      image.setAttribute('aria-hidden',i!==season);
      image.alt=L(seasons[i].seen);
    });
    put('#place',data.place);
    put('#taken',data.date);
    put('#see',data.seen);
    put('#limit',data.limit);
    put('#seasonName',data.title);
    put('#reason',data.reason);
    const [kind,version]=data.license.split('/');
    $('#commons').href='https://commons.wikimedia.org/wiki/File:'+data.file;
    put('#commons',data.by);
    $('#license').href='https://creativecommons.org/licenses/'+data.license+'/';
    put('#license','CC '+kind.toUpperCase()+' '+version);
    put('#lift',$('#caption').hidden?ui.lift:ui.hide);
    $('#lift').setAttribute('aria-expanded',!$('#caption').hidden);
    $('#seasonNote').setAttribute('aria-live',playing?'off':'polite');
    schedule();
  }
  function turn(next,auto=false){
    angle+=((next-season+5)%4-1)*90;
    season=next;
    playing=auto;
    renderYear();
  }
  $$('[data-season]').forEach((b,i)=>b.onclick=()=>turn(i));
  $('#play').onclick=()=>{
    playing=!playing;
    if(playing) $('#caption').hidden=true;
    renderYear();
  };
  $('#lift').onclick=()=>{
    playing=false;
    $('#caption').hidden=!$('#caption').hidden;
    renderYear();
  };
  function restart(auto){
    $('#caption').hidden=true;
    $('.stage').getAnimations?.({subtree:true}).forEach(anim=>{if(anim.animationName)anim.currentTime=0;});
    turn(0,auto);
  }
  $('#reset').onclick=()=>restart(false);
  $('#replay').onclick=()=>restart(true);
  motion.addEventListener('change',()=>{if(motion.matches){playing=false;renderYear();}});
  document.addEventListener('visibilitychange',schedule);
  if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
    view=entry.isIntersecting;
    schedule();
  }).observe($('.stage'));

  function model(){
    const growth=Number($('#growth').value);
    const pass=snow==='pass',field=snow==='field';
    let open=0;
    $$('#plots>g').forEach((g,i)=>{
      // SVG draws the upper row first. The warmer, lower row greens first.
      const green=(i+3)%6<growth, covered=field&&i>=3;
      g.classList.toggle('bare',!green);
      g.classList.toggle('covered',covered);
      if(green&&!covered) open++;
    });
    const reach=pass?0:open;
    $('.diagram').dataset.snow=snow;
    $('#waiting').style.transform=reach?'translate(410px,244px)':pass?'translate(174px,289px)':'translate(115px,291px)';
    $$('button[data-snow]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.snow===snow));
    // Live quantities can be spoken on demand. They stay outside the recording pool.
    for(const [id,count] of [['#grown',growth],['#exposed',open],['#reachable',reach]]){
      const node=$(id);
      node.textContent=count+' / 6';
      readable(node,Lab.lang==='zh'?'六块地中有'+count+'块':count+' of 6 patches');
      node.lang=Lab.lang;
    }
    $('#growth').setAttribute('aria-valuetext',Lab.lang==='zh'? '六块地中有'+growth+'块长草':growth+' of 6 patches with grass');
    $('#exposed').style.setProperty('--count',open);
    $('#reachable').style.setProperty('--count',reach);
    put('#access',pass?ui.blocked:ui.open);
    put('#effect',growth===0?(pass?ui.both:ui.empty):field&&!reach?ui.only:ui[snow]);
  }
  // Drag a preview only. Commit inside the diagram on release, never on cancel.
  const handle=$('.snowHandle'), diagram=$('.diagram');
  let drag=null;
  function endDrag(){
    if(!drag) return;
    const id=drag.id;
    drag=null;
    if(handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
    diagram.classList.remove('dragging');
    handle.style.transform='';
  }
  function chooseSnow(value){
    endDrag();
    snow=value;
    model();
  }
  handle.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||drag) return;
    handle.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  handle.onpointermove=e=>{
    if(e.pointerId!==drag?.id) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>6) diagram.classList.add('dragging');
    handle.style.transform='translate('+dx+'px,'+dy+'px)';
  };
  handle.onpointerup=e=>{
    if(e.pointerId!==drag?.id) return;
    const rect=diagram.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width, y=(e.clientY-rect.top)/rect.height;
    if(x<.24||x>1||y<0||y>1) return endDrag();
    const tap=!diagram.classList.contains('dragging')&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=6;
    chooseSnow(tap?(snow==='pass'?'field':'pass'):(x<.62?'pass':'field'));
  };
  handle.onlostpointercapture=handle.onpointercancel=e=>{if(e.pointerId===drag?.id) endDrag();};
  document.addEventListener('keydown',e=>{if(e.key==='Escape') endDrag();});
  window.addEventListener('blur',endDrag);
  $$('.choices button[data-snow]').forEach(b=>b.onclick=()=>chooseSnow(b.dataset.snow));
  const slider=$('#growth');
  let startValue=null;
  slider.onpointerdown=e=>{if(e.isPrimary&&e.button===0) startValue=slider.value;};
  slider.oninput=model;
  window.addEventListener('pointerup',e=>{if(e.isPrimary) startValue=null;},true);
  function cancelSlider(){
    if(startValue===null) return;
    slider.value=startValue;
    startValue=null;
    model();
  }
  window.addEventListener('pointercancel',cancelSlider,true);
  window.addEventListener('blur',cancelSlider);
  $('#restore').onclick=()=>{startValue=null;slider.value=6;chooseSnow('pass');};

  const chosen=[0,2], lifted=[false,false];
  const tracks=regions.map((region,i)=>{
    const box=document.createElement('article');
    box.className='card track';
    box.innerHTML='<div class="sketch"></div><article><div class="over"></div><div class="choices" role="group"><button></button><button></button></div><small></small><h3></h3><p></p><div class="row"><button class="reveal" aria-controls="details'+i+'"></button><a target="_blank" rel="noopener"></a></div><div class="under" id="details'+i+'" hidden><strong></strong><p></p></div></article>';
    $$('.choices button',box).forEach((b,k)=>b.onclick=()=>{chosen[i]=2*i+k;renderTracks();});
    $('.reveal',box).onclick=()=>{lifted[i]=!lifted[i];renderTracks();};
    $('#tracks').append(box);
    return box;
  });
  function renderTracks(){
    tracks.forEach((box,i)=>{
      const r=records[chosen[i]];
      const find=s=>$(s,box);
      put(find('.over'),regions[i]);
      find('.choices').setAttribute('aria-label',L(regions[i]));
      $$('.choices button',box).forEach((b,k)=>{
        put(b,records[2*i+k].tag);
        b.setAttribute('aria-pressed',2*i+k===chosen[i]);
      });
      if(box.dataset.record!==String(chosen[i])){
        find('.sketch').innerHTML=window.pastureSketch(chosen[i]);
        box.dataset.record=chosen[i];
      }
      put(find('small'),ui.compare);
      put(find('h3'),r.title);
      put(find('p'),r.detail);
      put(find('.reveal'),lifted[i]?ui.hide:ui.lift);
      find('.reveal').setAttribute('aria-expanded',lifted[i]);
      find('.under').hidden=!lifted[i];
      put(find('.under strong'),r.date);
      put(find('.under p'),r.reading);
      put(find('a'),ui.source);
      find('a').href=original(r.photo);
      for(const el of [find('a'),find('.reveal')]) el.setAttribute('aria-label',el.dataset.copy+' · '+L(r.title));
    });
    put('#evidence',conclusions[chosen[0]*2+chosen[1]-2]);
  }
  $('#archiveReset').onclick=()=>{chosen[0]=0;chosen[1]=2;lifted.fill(false);renderTracks();};
  function renderZoom(){
    $('#lens').classList.toggle('close',zoom);
    $('#zoom').setAttribute('aria-pressed',zoom);
    put('#zoom',zoom?ui.wide:ui.zoom);
  }
  $('#zoom').onclick=()=>{zoom=!zoom;renderZoom();};

  const question=(q,a,b,c,explain)=>({q,options:[a,b,c],answer:0,explain});
  const quiz=[
    question(pair('Why might herders wait until summer to use a high meadow?','牧民为什么可能等到夏季才去高山牧场？'),
      pair('High slopes warm later, so grass grows later.','高处回暖较晚，牧草也长得晚。'),
      pair('Grass needs a thick layer of snow for grazing.','草地上要有厚雪才适合放牧。'),
      pair('Valleys always have colder summers than peaks.','山谷夏天总比山顶冷。'),
      pair('Upper slopes often stay cold longer. Summer warmth allows fresh forage to grow.','高处的寒冷期往往更长。夏季气温升高，牧草才旺盛生长。')),
    question(pair('What did the Irtysh winter caption add to the view of buildings?','额尔齐斯河冬牧场的图注补充了什么信息？'),
      pair('Settlements were spaced out to help herders work.','每隔一段距离设居民点，方便牧民劳作。'),
      pair('The exact distance between two settlements.','两个居民点之间的确切距离。'),
      pair('The number of families in every building.','每栋房子里住了几户人家。'),
      pair('One image shows a single settlement. The caption explains a wider pattern and its purpose.','一张照片只能看到一处居民点。图注交代了多处居民点的分布和用途。')),
    question(pair('What does the snow in the Ili spring photograph establish?','伊犁春季转场照片中的雪能说明什么？'),
      pair('The herd passed through snowy terrain.','畜群途经一段雪地。'),
      pair('The entire destination pasture was buried.','目的地的草场全被雪盖住了。'),
      pair('No grass had grown anywhere in the valley.','整个河谷都没长草。'),
      pair('The destination comes from the caption. Only the snowy trail appears in the frame.','目的地由图注交代。镜头里拍到的是积雪的牧道。')),
    question(pair('An Ili caption ends with “April 13, 1964” and the character 发. Which date is certain?','一张伊犁照片标着“1964年4月13日发”。能确定的是哪一天？'),
      pair('The day Xinhua released the photo.','新华社发出照片的日期。'),
      pair('The day the herd arrived.','畜群到达的日期。'),
      pair('The day the photographer took the picture.','摄影者按下快门的日期。'),
      pair('The character 发 marks release. The photographer could have taken the picture earlier.','“发”指发稿。拍摄时间可能更早。')),
    question(pair('All six plots have grass. Snow moves from the pass to the bottom row. What changes?','六块地都有草。把雪从山口移到下排地块，会怎样？'),
      pair('The flock can now reach three grassy plots.','羊群现在能吃到三块地的草。'),
      pair('All six grassy plots become accessible.','六块地的草都能吃到。'),
      pair('The pass stays blocked.','山口仍然封闭。'),
      pair('The open pass lets sheep through. Only the three uncovered plots offer forage in this model.','山口通了，羊群能通过。模型里只有三块地的草露在雪外。')),
    question(pair('What can the Altay and Ili records support together?','把阿勒泰和伊犁的资料放在一起，能说明什么？'),
      pair('Winter settlements make livestock easier to care for, and trails let livestock reach pasture.','冬季居民点方便照料牲畜，牧道让畜群能到达牧场。'),
      pair('The same flock traveled between the two places.','同一群羊在两地之间转场。'),
      pair('The photos record a single year in order.','照片按顺序记录了同一年。'),
      pair('The records describe different places and years. No caption links the animals across both places.','这些记录涉及不同地点和年份。没有图注证明两地拍到的是同一群牲畜。')),
    question(pair('How did the Guozigou road crew help herders?','果子沟的养路工怎样帮助牧民？'),
      pair('They cleared snow so livestock could pass.','清除积雪，让畜群通过。'),
      pair('They increased the growth of mountain grass.','让高山牧草长得更快。'),
      pair('They moved winter houses up the slope.','把冬季住处搬上山坡。'),
      pair('Clearing the trail changed access. It tells us little about how much grass grew at the destination.','清雪改善了通行条件。仅凭清雪场景，很难知道目的地长了多少草。')),
    question(pair('Which observation would best describe a mountain climate?','哪项观察最能说明山地的气候特点？'),
      pair('The timing of snowmelt over many springs.','多年春季积雪消融的时间规律。'),
      pair('A snowdrift beside one flock.','某群羊旁边的一堆雪。'),
      pair('Dark clouds one afternoon.','某天下午的乌云。'),
      pair('Climate is a long-term pattern. A single photo captures conditions at one moment.','气候反映长期规律。单张照片只能记录某个时刻的情况。'))
  ];
  const statics=$$('header.hero [data-zh], main [data-zh]').map(el=>[el,pair(el.textContent,el.dataset.zh)]);
  $$('section[data-nav]').forEach(el=>pair(el.dataset.nav,el.dataset.navZh));
  seasons.forEach(d=>{
    const license='CC '+d.license.toUpperCase().replace('/',' ');
    pair(d.by,d.by);
    pair(license,license);
  });
  const rows=items=>items.flatMap(value=>{
    const t=L(value);
    return (Lab.paragraphClips?Lab.paragraphClips(t,Lab.lang):[t]).map(s=>[s,Lab.lang]);
  });
  const quizStatus=[Lab.UI.nextQ,Lab.UI.again,Lab.UI.right];
  const format=(v,n)=>Object.fromEntries(['en','zh'].map(lang=>[lang,v[lang]
    .replace('{n}',n).replace('{s}',n).replace('{t}',quiz.length)]));
  quiz.forEach(({options,answer},i)=>{
    quizStatus.push(format(Lab.UI.q,i+1),format(Lab.UI.done,i),{
      en:Lab.UI.wrong.en+options[answer].en,zh:Lab.UI.wrong.zh+options[answer].zh
    });
  });
  quizStatus.push(format(Lab.UI.done,quiz.length));
  Lab.readAll(()=>rows([...inventory,...quizStatus]));
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    const bank=quiz.flatMap(item=>[item.q,...item.options,item.explain]);
    Lab.registerPool(()=>rows([...bank,...quizStatus]));
  }
  // The shared speaker normally appears to the right of a label. On the
  // circular dial and button rows that spot can be another control.
  function placeSpeaker(){
    const speaker=$('.lab-hsay');
    if(!speaker) return;
    mount.disconnect();
    const reposition=()=>{
      if(!speaker.offsetWidth) return;
      const x=parseFloat(speaker.style.left)-scrollX,y=parseFloat(speaker.style.top)-scrollY;
      const size=speaker.offsetWidth;
      const obstacles=$$('main button,main a,main input,main summary').filter(el=>el.offsetWidth)
        .map(el=>el.getBoundingClientRect());
      const fits=(dx,dy)=>x+dx>=0&&x+dx+size<=document.documentElement.clientWidth&&
        y+dy>=60&&y+dy+size<=innerHeight&&!obstacles.some(r=>
          x+dx<r.right&&x+dx+size>r.left&&y+dy<r.bottom&&y+dy+size>r.top);
      let shift='none';
      if(!fits(0,0)){
        outer: for(let d=8;d<=112;d+=8){
          for(const [dx,dy] of [[0,-d],[0,d],[-d,0],[d,0],[-d,-d],[-d,d],[d,-d],[d,d]]){
            if(fits(dx,dy)){shift=dx+'px '+dy+'px';break outer;}
          }
        }
      }
      if(speaker.style.translate!==shift){
        speaker.style.translate=shift;
        watch.takeRecords();
      }
    };
    const watch=new MutationObserver(reposition);
    watch.observe(speaker,{attributes:true,attributeFilter:['style','class']});
    reposition();
  }
  const mount=new MutationObserver(placeSpeaker);
  mount.observe(document.body,{childList:true});
  placeSpeaker();
  Lab.ready(()=>{
    // The shared pinyin switch can mount after the lesson.
    const nav=$('.lab-nav .wrap');
    const labelPinyin=()=>{
      const button=$('.lab-py',nav);
      if(button){
        button.setAttribute('aria-label','难字拼音');
        navObserver.disconnect();
      }
    };
    const navObserver=new MutationObserver(labelPinyin);
    navObserver.observe(nav,{childList:true});
    labelPinyin();
    const host=$('#quiz');
    Lab.quiz(host,quiz,{count:quiz.length});
    const feedback=$('.feedback',host),next=$('.qnext',host);
    feedback.setAttribute('role','status');
    $('.qtext',host).tabIndex=-1;
    $('.explain',host).tabIndex=-1;
    host.addEventListener('click',event=>{
      if(event.target.closest('.opt')) $('.explain',host).focus();
      if(event.target.closest('.qnext')) $('.qtext',host).focus();
    });
    const quizLabels=()=>{
      const prompt=$('.qtext',host);
      const counter=$('[data-noread]',prompt);
      // The counter and the shuffled question have separate recording keys.
      if(counter){
        const prefix=Lab.mixText(counter);
        const questionText=Lab.mixText(prompt).slice(prefix.length).trim();
        prompt.dataset.readPara=JSON.stringify([prefix,questionText].filter(Boolean));
      }
      for(const node of [feedback,next,...$$('.opt,.explain',host)]){
        const copy=Lab.mixText(node);
        if(copy) readable(node,copy);
        else delete node.dataset.readPara;
      }
    };
    new MutationObserver(quizLabels).observe(host,{childList:true,subtree:true});
    quizLabels();
  });
  Lab.onLang(()=>{
    endDrag();
    put('.lab-footer p',ui.standards);
    for(const link of $$('.lab-nav .home,.lab-nav .crumb a')){
      link.setAttribute('aria-label',$('span',link).textContent);
    }
    $('.lab-lang [data-lang=en]').setAttribute('aria-label',Lab.lang==='zh'?'英语':'English');
    $('.lab-lang [data-lang=zh]').setAttribute('aria-label',Lab.lang==='zh'?'中文':'Chinese');
    statics.forEach(([el,value])=>readable(el,L(value)));
    renderYear();
    model();
    renderTracks();
    renderZoom();
  });
})();
