(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const L = Lab.L;
  const texts = [];
  function t(en, zh) {
    const pair = {en, zh};
    texts.push(pair);
    return pair;
  }
  const staticText = all('header [data-zh],main [data-zh]').map(el =>
    [el, t(el.textContent, el.dataset.zh)]);
  const clips = s => s.length > Lab.readMax(Lab.lang) ? Lab.paragraphClips(s, Lab.lang) : [s];
  function mark(el, s) {
    el.dataset.readPara = JSON.stringify(clips(s));
  }
  function write(id, pair) {
    const el = $('#' + id);
    const s = L(pair);
    if (el.dataset.written !== s) {
      el.textContent = s;
      el.dataset.written = s;
      mark(el, s);
    }
  }
  function press(el, on) {
    el.setAttribute('aria-pressed', String(on));
  }
  // Keep the topic visible during the catalog's "soon" period.
  Lab.ready(() => {
    if (Lab.topic || !$('.crumb')) return;
    const crumb = document.createElement('span');
    crumb.className = 't';
    crumb.dataset.zh = '/ 从一船瓷器读南宋海贸';
    crumb.textContent = '/ Dating a Cargo of Song Ceramics';
    $('.crumb').append(crumb);
  });

  const words = {
    diagram:t('Hull plan only','只看船体平面图'),
    wreck:t('Wreck drawing only','只看泥中船体图'),
    retry:t('Reload drawing','重新载入图'),
    loading:t('Loading drawing','正在载入图'),
    field:t('The drawing shows the hull in mud. The pale line follows its outline. About 21.91 m of the hull survived.','图中是埋在泥里的船体。浅色线标出船体轮廓，残长约 21.91 米。'),
    split:t('The wreck drawing is on the left. The hull plan is on the right. About 21.91 m of the hull survived.','左边是泥中船体图，右边是船体平面图。船体残长约 21.91 米。'),
    percent:t('Wreck drawing','泥中船体图占比'),
    fieldAlt:t('Rows of pale ceramics and dark blocks of cargo sit inside the hull in the mud.','船体埋在泥里，舱内有成排的浅色瓷器和深色的成块货物。'),
    sketchAlt:t('Overhead drawing of compartments with stacks of bowls and crates.','俯视示意图中，隔板把成摞的碗和货箱分隔开。'),
    plan:t('Overhead sketch · The surviving hull measured about 21.91 m. Look for the dividers between holds.','俯视示意图。船体残长约 21.91 米。留意分隔船舱的隔板。'),
    missing:t('The wreck drawing did not load. The hull plan shows the hull and dividers. The surviving length was about 21.91 m.','泥中船体图未载入。船体平面图画出了船体和隔板。船体残长约 21.91 米。'),
    pause:t('Pause','暂停'), resume:t('Resume','继续'), replay:t('Replay','重播'),
    add:t('Add the second jar · Chunxi year ten','加上另一只罐的“淳熙十年”印文'),
    remove:t('Remove the year-ten stamp','取下“淳熙十年”印文'),
    open:t('Undetermined','尚不能确定'), coin:t('1174 or later','不早于 1174 年'), stamp:t('1183 or later','不早于 1183 年'),
    start:t('Choose an object to begin','选一件器物开始'),
    empty:t('Each track shows one kind of evidence. Try the square-holed coin.','每行显示一类证据。试试中间有方孔的铜钱。'),
    pottery:t('Southern Song · 1127–1279','南宋 · 1127 至 1279 年'),
    pots:t('Similar wares point to the middle or late Southern Song. Add the coin to find an earliest possible year.','同类瓷器指向南宋中晚期。加上铜钱，找出最早可能出航的年份。'),
    first:t('The coin reads Chunxi Yuanbao. The era began in 1174. An old coin could travel much later.','钱上有“淳熙元宝”四字。淳熙年号始于 1174 年。旧钱也可能多年后才上船。'),
    repeat:t('The timeline shows three Guimao years','图中有三个癸卯年'),
    repeatWhy:t('The jar’s ink reads Guimao. This year name repeats every 60 years. Add the coin to compare.','罐底的墨书中有“癸卯”二字。这个年名每六十年重复一次。加上铜钱比一比。'),
    two:t('Two Guimao years within the dynasty','南宋有两个癸卯年'),
    twoWhy:t('Both 1183 and 1243 fall inside the band. The jar could also have been kept for years.','1183 年和 1243 年都落在南宋这一段。罐子写上年份后，也可能存放了多年。'),
    best:t('1183 stands out','1183 年最吻合'),
    bestWhy:t('Only 1183 matches both Guimao and the coin’s era. The ink might refer to a different cycle. Add the second jar to check.','只有 1183 年既是癸卯年，又在淳熙年间。墨书也可能指另一轮的癸卯年。加上第二只罐子核对一下。'),
    sealWhy:t('The brown jar says Chunxi year ten. Year one was 1174, so year ten was 1183. The ship could sail later.','酱釉罐印着“淳熙十年”。从 1174 年算起，第十年是 1183 年。船也可能晚些才出发。'),
    bothWhy:t('The second jar says Chunxi year ten. That was 1183, a Guimao year. Neither inscription records the sinking.','另一只罐印着“淳熙十年”，正是癸卯年，即 1183 年。两件器物都没记下沉船日期。'),
    year:t('Departure year','试选出航年份'),
    intersection:t('Guimao in the Chunxi era','淳熙年间的癸卯年'),
    intersectionWhy:t('This is a Guimao year within the Chunxi era. We still need evidence that points to a specific year.','这一年既是癸卯年，又在淳熙年间。还要找一条能指向具体年份的证据。'),
    beforeInk:t('An older mark would be needed','墨书得指更早的癸卯年'),
    beforeInkWhy:t('The ship could carry an older jar. The last Guimao year before 1123 was 1063, outside this chart.','船上也可能装了旧罐。1123 年之前的癸卯年是 1063 年，在图外。'),
    early:t('Too early for this object','这一年早于器物上的年代'),
    beforeCoin:t('The Chunxi era had yet to begin. Its coins could not have been aboard.','淳熙年号还没启用。船上不可能已有淳熙元宝。'),
    beforeStamp:t('Chunxi year ten was still ahead. The stamped jar could not sail yet.','还没到淳熙十年。带这个印文的罐子还不能上船。'),
    outside:t('Outside the reference period','在参照时期之外'),
    outsideWhy:t('The ceramics suggest the Southern Song. A style by itself sets no exact sailing date.','瓷器样式指向南宋。样式本身不能定出确切的出航年份。'),
    echo:t('The calendar name fits','年名吻合'),
    echoWhy:t('This is a Guimao year. The ink dates a mark on a jar. The voyage could follow later.','这一年是癸卯年。墨书记录了罐上的年份，出航可能更晚。'),
    later:t('A later sailing remains possible','仍可能更晚出航'),
    laterWhy:t('An object can stay in use for years. Its date alone cannot tell us how late the ship sailed.','器物可能一直在使用。器物上的年份无法限定最晚的出航时间。'),
    laterGuimao:t('Guimao returns 60 years later','六十年后又逢癸卯'),
    laterGWhy:t('This matches the ink too. A voyage this late would leave a long gap after the latest coin era.','这一年也与墨书吻合。不过，它离船上铜钱最晚的年号已有好几十年。'),
    same:t('Both date marks match this year','两个年款都符合这一年'),
    sameWhy:t('It is both Guimao and Chunxi year ten. The ship could have sailed that year or later.','这一年既是癸卯年，也是淳熙十年。船可能当年出航，也可能更晚。'),
    stamped:t('The stamp matches this year','印文与这一年吻合'),
    stampedWhy:t('The stamped jar could now be aboard. It might also have waited before shipment.','带印文的罐子这时可能已经上船，也可能又放了一段时间。'),
    during:t('Within the coin’s era','在铜钱的年号范围内'),
    duringWhy:t('This passes the coin’s earliest limit. We do not know the individual coin’s minting year.','这一年不早于淳熙元年。我们并不知道这枚钱具体在哪一年铸成。'),
    mismatch:t('Before the likely ink date','早于墨书最可能指的年份'),
    mismatchWhy:t('The coin fits this year. The ink would have to refer to an earlier Guimao, such as 1123.','从铜钱看，这一年有可能出航。墨书就得指更早的癸卯年，比如 1123 年。'),
    broad:t('Inside the Southern Song band','在南宋时间段内'),
    broadWhy:t('The band covers the whole dynasty. The ceramics resemble later styles within it.','色带标出整个南宋。船上瓷器的样式更接近南宋中晚期。'),
    any:t('No firm limit yet','还没有明确的时间界限'),
    anyWhy:t('This year is between two Guimao years. A jar can travel years after someone writes on it.','这一年落在两个癸卯年之间。写上年份后，罐子可能过了多年才上船。'),
    pack:t('Nest the bowls','把碗套进罐里'), unpack:t('Lift the bowls out','取出小碗'),
    inside:t('Cutaway sketch · Bowls inside the jar take up no extra space on the floor. Try lifting them out.','剖面示意图 · 小碗套进罐里，不另占舱底的位置。试着取出来。'),
    beside:t('Side by side, the bowls need extra floor space. The number of bowls here is illustrative.','并排摆放时，小碗要另占一块地方。图中的碗数只作示意。'),
    inspect:t('Zoom in','放大细看'), shrink:t('Full view','看全图'),
    failed:t('Photo unavailable. Open the original at Wikimedia Commons.','照片未能载入。可到维基共享资源查看原图。')
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const field = $('.frame .field'), frame = $('#frame');
  let loaded = field.complete && field.naturalWidth > 0;
  let failed = field.complete && !loaded;
  const wipe = $('#wipe');
  let intro = 0, introElapsed = 0, introActive = false;
  function haltIntro() {
    cancelAnimationFrame(intro);
    intro = 0;
    introActive = false;
  }
  function runIntro() {
    if (!introActive || intro || paused) return;
    const start = performance.now() - introElapsed;
    const tick = now => {
      introElapsed = Math.max(0,now-start);
      const t = motion.matches ? 1 : Math.min(1,introElapsed/2900);
      const value = Math.round(50 + 49*Math.cos(t*Math.PI*1.5));
      if (+wipe.value !== value) reveal(value);
      introActive = t < 1;
      intro = introActive ? requestAnimationFrame(tick) : 0;
    };
    tick(performance.now());
  }
  // Keep the moving percentage out of the caption and its recording key.
  function reveal(value) {
    wipe.value = value;
    frame.style.setProperty('--share', value + '%');
    const share = L(words.percent) + ' ' + value + '%';
    wipe.setAttribute('aria-valuetext', share);
    field.alt = loaded && value ? L(words.fieldAlt) : '';
    $('.plan').alt = !loaded || value < 100 ? L(words.sketchAlt) : '';
    $('#share').textContent = share;
    mark($('#share'),share);
    write('viewCaption', failed ? words.missing : !loaded || !value ? words.plan : value === 100 ? words.field : words.split);
    write('reveal', failed ? words.retry : !loaded ? words.loading : value >= 100 ? words.diagram : words.wreck);
  }
  function drawField(animate = false) {
    frame.classList.toggle('has-field', loaded);
    wipe.hidden = $('.wipeRow').hidden = !loaded;
    $('#reveal').disabled = !loaded && !failed;
    $('#share').setAttribute('aria-live','off');
    reveal(+wipe.value);
    if (!animate) return;
    haltIntro();
    if (!motion.matches && !Lab.collectAll) {
      frame.classList.remove('run');
      void frame.offsetWidth;
      frame.classList.add('run');
      if (loaded) {
        introElapsed = 0;
        introActive = true;
        runIntro();
      }
    }
  }
  field.onload = () => {loaded = true; failed = false; drawField(true);};
  field.onerror = () => {haltIntro(); loaded = false; failed = true; drawField();};
  $('#reveal').onclick = () => {
    haltIntro();
    if (failed) {
      failed = false;
      field.src = field.getAttribute('src');
      drawField();
    } else reveal(+wipe.value === 100 ? 0 : 100);
  };

  const initial = () => ({ware:true, coin:false, ink:false, stamp:false, year:1183});
  let state = initial();
  const range = $('#year');
  const jumps = all('[data-year]');
  const yearName = y => L(words.year)+' '+y+(Lab.lang === 'zh' ? ' 年' : '');
  function compare() {
    const {ware, coin, ink, stamp, year:y} = state;
    if (stamp && y < 1183) return ['early','beforeStamp'];
    if (coin && y < 1174) return ['early','beforeCoin'];
    if (ware && (y < 1127 || y > 1279)) return ['outside','outsideWhy'];
    if (ink && stamp && y === 1183) return ['same','sameWhy'];
    if (ink && coin && y === 1183) return ['intersection','intersectionWhy'];
    if (ink && y < 1123) return ['beforeInk','beforeInkWhy'];
    if (ink && coin && y === 1243) return ['laterGuimao','laterGWhy'];
    if (ink && (y - 1183) % 60 === 0) return ['echo','echoWhy'];
    if (stamp && y === 1183) return ['stamped','stampedWhy'];
    if (coin && ink && y < 1183) return ['mismatch','mismatchWhy'];
    if (stamp || (coin && y > 1189) || (coin && ink && y > 1183)) return ['later','laterWhy'];
    if (coin) return ['during','duringWhy'];
    if (ink) return ['any','anyWhy'];
    return ware ? ['broad','broadWhy'] : ['any','empty'];
  }
  function moveYear() {
    range.value = state.year;
    range.setAttribute('aria-valuetext',yearName(state.year));
    $('#readYear').textContent = state.year;
    mark($('#readYear'),yearName(state.year));
    $('.chart').style.setProperty('--pos', ((state.year-1100)/180*100)+'%');
    jumps.forEach(b => press(b, Number(b.dataset.year) === state.year));
    const [title, reason] = compare();
    write('fit', words[title]);
    write('why', words[reason]);
  }
  function conclusion() {
    const {ware, coin, ink, stamp} = state;
    if (stamp) return ['stamp',ink ? 'bothWhy' : 'sealWhy'];
    if (coin && ink) return ['best','bestWhy'];
    if (coin) return ['coin','first'];
    if (ink) return ware ? ['two','twoWhy'] : ['repeat','repeatWhy'];
    return ware ? ['pottery','pots'] : ['start','empty'];
  }
  function draw() {
    const {stamp, coin, ink} = state;
    all('[data-find]').forEach(b => {
      const key = b.dataset.find;
      press(b, state[key]);
      press($('[data-track="'+key+'"]'),state[key]);
      $('#'+key+'Track').classList.toggle('on',state[key]);
    });
    $('.dates').setAttribute('aria-hidden',String(!ink));
    const limit = stamp ? 1183 : coin ? 1174 : null;
    $('.chart').classList.toggle('match', ink && (stamp || coin));
    $('#rangeTrack').classList.toggle('on', !!limit);
    $('.window').style.left = limit ? ((limit-1100)/180*100)+'%' : '0';
    write('bound',stamp ? words.stamp : coin ? words.coin : words.open);
    const [title, reason] = conclusion();
    write('verdict',words[title]);
    write('pocket',words[title]);
    write('reason',words[reason]);
    write('sealText',stamp ? words.remove : words.add);
    write('stampTrack',stamp ? words.remove : words.add);
    press($('#stampTrack'),stamp);
    press($('#seal'),stamp);
    moveYear();
  }
  // A finite demonstration. Manual exploration immediately takes over.
  const steps = ['coin','ink','stamp'];
  let timer = null, step = 0, paused = false;
  function lift(key) {
    if (motion.matches || Lab.collectAll || key === 'stamp' || !Element.prototype.animate) return;
    const source = $('[data-find="'+key+'"] img');
    const box = $('.exhibit');
    const rect = source.getBoundingClientRect();
    const parent = box.getBoundingClientRect();
    const rail = $('#'+key+'Track .rail').getBoundingClientRect();
    const dx = rail.left+rail.width*(key === 'ware' ? .57 : .46)-rect.left-rect.width/2;
    const dy = rail.top-rect.top-rect.height/2;
    const token = source.cloneNode();
    token.className = 'lifted';
    token.style.cssText = 'width:'+rect.width+'px;left:'+(rect.left-parent.left)+'px;top:'+(rect.top-parent.top)+'px';
    box.append(token);
    const flight = token.animate([
      {transform:'translateY(0) scale(1)',opacity:1},
      {transform:'translate('+dx*.4+'px,'+(dy*.4-45)+'px) scale(.86)',opacity:.93},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.25)',opacity:0}
    ],{duration:520,easing:'ease-in-out'});
    flight.onfinish = flight.oncancel = () => token.remove();
  }
  function replayLabel() {
    frame.classList.toggle('paused',paused);
    write('replay', timer !== null ? words.pause : paused ? words.resume : words.replay);
  }
  function stop() {
    clearTimeout(timer);
    all('.lifted').forEach(token => token.remove());
    if (paused) haltIntro();
    timer = null;
    paused = false;
    replayLabel();
  }
  function reset() {
    stop();
    step = 0;
    state = initial();
    wipe.value = 50;
    drawField(true);
    draw();
  }
  function schedule() {
    if (step === steps.length) return stop();
    timer = setTimeout(() => {
      const key = steps[step++];
      state[key] = true;
      draw();
      lift(key);
      schedule();
    },2600);
    replayLabel();
  }
  $('#reset').onclick = reset;
  $('#replay').onclick = () => {
    if (timer !== null) {
      cancelAnimationFrame(intro);
      intro = 0;
      stop();
      paused = true;
      replayLabel();
    } else {
      if (!paused) reset();
      paused = false;
      runIntro();
      schedule();
    }
  };
  function toggle(key) {
    stop();
    state[key] = !state[key];
    draw();
    if (state[key]) lift(key);
  }
  all('[data-find]').forEach(b => b.onclick = () => toggle(b.dataset.find));
  all('[data-track]').forEach(b => b.onclick = () => toggle(b.dataset.track));
  $('#seal').onclick = () => toggle('stamp');
  $('#stampTrack').onclick = () => toggle('stamp');
  function setYear(value) {
    stop();
    state.year = +value;
    moveYear();
  }
  // Native ranges keep their keyboard behavior. Cancelled gestures restore the
  // pre-drag value, including the picture, year marker and spoken feedback.
  function reversibleRange(control, update, takeOver) {
    let drag = null;
    control.addEventListener('pointerdown', e => {
      if (e.isPrimary === false || e.button > 0) return;
      takeOver();
      drag = {id:e.pointerId, value:+control.value, cancelled:false};
    });
    function cancel() {
      if (!drag) return;
      drag.cancelled = true;
      update(drag.value);
    }
    control.oninput = () => update(drag?.cancelled ? drag.value : +control.value);
    control.addEventListener('lostpointercapture', e => {
      if (drag && drag.id === e.pointerId) { cancel(); drag = null; }
    });
    window.addEventListener('pointercancel', e => {
      if (drag?.id === e.pointerId) { cancel(); drag = null; }
    },true);
    window.addEventListener('pointerup', e => {
      if (drag?.id === e.pointerId) drag = null;
    },true);
    window.addEventListener('keydown', e => { if (e.key === 'Escape') cancel(); });
    window.addEventListener('blur', () => { cancel(); drag = null; });
  }
  reversibleRange(range,setYear,stop);
  reversibleRange(wipe,value => {haltIntro(); reveal(value);},haltIntro);
  wipe.addEventListener('focus',haltIntro);
  jumps.forEach(b => b.onclick = () => setYear(b.dataset.year));

  const photos = [
    {
      name:'nested',
      file:'20251011_Concretion_of_large_jar_nested_small_ceramics_in_the_Maritime_Silk_Road_Museum_of_Guangdong.jpg',
      caption:t('A large jar and smaller ceramics stuck together.','大罐和套在里面的小瓷器凝结在一起。'),
      title:t('Look just above the pale base','看浅色罐底上方'),
      note:t('A rough crust hides much of the pottery. The museum identifies smaller pieces inside the jar. Nesting means fitting one vessel inside another.','粗糙的凝结物遮住了大部分器物。展品说明提到，罐内还有小瓷器。把小件放进大件里，就叫套放。')
    },
    {
      name:'dehua',
      file:'20251011_Bluish-white_glazed_boxes_with_stamped_floral_design%2C_Dehua_Kiln_in_the_Maritime_Silk_Road_Museum_of_Guangdong.jpg',
      caption:t('Rows of bluish-white glazed boxes from the Dehua kilns.','一排排德化窑青白釉印花瓷盒。'),
      title:t('How are the boxes shaped alike?','这些瓷盒的外形有什么共同点？'),
      note:t('Follow one row of pale boxes. Repeated shapes suggest goods made in batches. Museum staff arranged these shelves. The display cannot show the original packing order.','沿着展柜数一排浅色瓷盒。相似的外形提示它们可能成批生产。展柜由今天的工作人员布置，不能据此还原装船顺序。')
    }
  ];
  const events = [
    t('In 1987, Chinese and British crews were looking for an 18th-century ship. They stumbled across Nanhai I off Taishan and Yangjiang in Guangdong.','1987 年，中英两国人员在寻找一艘 18 世纪的沉船。他们在广东台山、阳江交界海域意外发现了南海Ⅰ号。'),
    t('In 2007, a steel container lifted the wreck with its surrounding mud. Keeping them together helped preserve the positions of objects.','2007 年，考古人员用钢沉箱把沉船和周围海泥一起打捞上来。这样有助于保留物件之间的位置关系。'),
    t('In late 2013, full protective excavation began inside the museum. Researchers recorded the layers as they removed sediment.','2013 年底，馆内保护发掘全面启动。考古人员一边清理泥沙，一边记录地层。'),
    t('By late 2015 the team had exposed the hull and cargo. A late-2015 photo records this stage, centuries after the voyage.','到 2015 年底，船体和船货已经显露。2015 年底的发掘照记录了这个阶段，距离出航已有数百年。')
  ];
  const labels = [
    t('The inked Guimao year and the Chunxi year-ten stamp point to departure around 1183 or shortly afterward.','“癸卯”墨书和“淳熙十年”印文相互印证。船可能在 1183 年或稍后出航。'),
    t('This porcelain jar came from the Dehua kilns in Fujian. We need more evidence to identify the departure port.','这只瓷罐产自福建德化窑。要确定这艘船从哪个港口出发，还需要其他证据。')
  ];
  const museum = $('#museum');
  let photo = 0, zoomed = false, missing = false, eventIndex = 1, label = 0, nested = true;
  function select(group, index) {
    all('[data-'+group+']').forEach((button,i) => press(button, i === index));
  }
  function gallery() {
    const info = photos[photo];
    select('photo',photo);
    $('#commons').href = 'https://commons.wikimedia.org/wiki/File:'+info.file;
    write('photoCaption',missing ? words.failed : info.caption);
    write('look',info.title);
    write('observe',info.note);
    museum.alt = L(info.caption);
    museum.hidden = missing;
    $('#zoom').disabled = missing;
    $('.photobox').classList.toggle('zoomed',zoomed);
    $('.photobox').classList.toggle('boxes',photo === 1);
    press($('#zoom'),zoomed);
    write('zoom',zoomed ? words.shrink : words.inspect);
    $('.packing').hidden = photo !== 0;
    $('.packing').classList.toggle('apart',!nested);
    write('pack',nested ? words.unpack : words.pack);
    write('packingNote',nested ? words.inside : words.beside);
  }
  $('#pack').onclick = () => {nested = !nested; gallery();};
  museum.onload = () => { if (missing) {missing = false; gallery();} };
  museum.onerror = () => { missing = true; zoomed = false; gallery(); };
  if (museum.complete && !museum.naturalWidth) missing = true;
  $('#zoom').onclick = () => { zoomed = !zoomed; gallery(); };
  all('[data-photo]').forEach((b,i) => b.onclick = () => {
    photo = i;
    zoomed = missing = false;
    museum.src = 'song-cargo-dating-clues/'+photos[i].name+'.jpg';
    gallery();
  });
  function notes() {
    select('event',eventIndex);
    select('label',label);
    write('eventNote',events[eventIndex]);
    write('labelLine',labels[label]);
  }
  all('[data-event]').forEach((b,i) => b.onclick = () => {eventIndex = i; notes();});
  all('[data-label]').forEach((b,i) => b.onclick = () => {label = i; notes();});

  const q = (question,options,answer,explain) => ({q:question,options,answer,explain});
  const quiz = [
    q(t('What makes a coin useful for dating this ship?','什么情况下，铜钱可以用来推断这艘船的年代？'),[
      t('It was in the original cargo layer.','它出自原来的船货层。'),
      t('It was on a nearby beach.','它来自附近的沙滩。'),
      t('It was in a modern display case.','它摆在现代展柜里。')
    ],0,t('Where the coin was found helps show whether it was part of the original cargo. Objects can also land nearby after a ship sinks.','出土位置能帮助判断铜钱是不是原来的船货。沉船后也会有别的物件落到附近。')),
    q(t('What does 2015 date in the excavation record?','考古记录中的 2015 年指什么？'),[
      t('When the jar was marked','罐子写上墨书的时间'),
      t('When the hull was visible during excavation','发掘中船体显露的时间'),
      t('When the ship sailed','商船出航的时间')
    ],1,t('The wreck was found in 1987 and raised in 2007. The photograph shows a later excavation stage.','沉船于 1987 年被发现，2007 年整体打捞。照片记录了后来的发掘阶段。')),
    q(t('A coin bears the era name Chunxi. What is the safest conclusion from that coin alone?','仅凭船上的“淳熙元宝”，怎样判断出航时间最稳妥？'),[
      t('Exactly 1174','一定是 1174 年'),
      t('By the end of 1189','最晚是 1189 年'),
      t('No earlier than 1174','不早于 1174 年')
    ],2,t('Chunxi began in 1174. An older coin could remain in use after the era ended.','淳熙年号始于 1174 年。年号结束后，旧钱仍可能流通。')),
    q(t('Why can 1183 and 1243 both be Guimao?','为什么 1183 年和 1243 年都是癸卯年？'),[
      t('The name repeats every 60 years.','干支纪年每六十年循环一次。'),
      t('Each emperor took the same name.','每位皇帝都用同一个年号。'),
      t('The jar was marked twice.','罐子被写了两次。')
    ],0,t('The two sets of calendar signs return to the same pair after sixty years.','天干和地支依次配对，六十年后回到同一组合。')),
    q(t('Which find independently points to 1183?','哪条线索可以独立指向 1183 年？'),[
      t('The shape of a bowl','碗的形状'),
      t('The stamp for Chunxi year ten','“淳熙十年”印文'),
      t('The number of cargo holds','船舱数量')
    ],1,t('Chunxi year one was 1174. Add nine years to reach year ten.','淳熙元年是 1174 年。加九年就是淳熙十年。')),
    q(t('What does identifying a jar as Dehua ware tell us most directly?','认出一件罐子是德化窑产品，最直接说明什么？'),[
      t('Where the ship sank','船在哪里沉没'),
      t('Which port the ship left','船从哪个港口出发'),
      t('Where potters made the jar','工匠在哪里烧制这只罐子')
    ],2,t('A kiln identifies production. Merchants could transport goods to a different place for loading.','窑址提供产地线索。商人可以把货物运到别处装船。')),
    q(t('Which observation best supports packing to save space?','哪项观察最能支持“装货时节省空间”的推断？'),[
      t('A coin has a square hole.','铜钱中间有方孔。'),
      t('Smaller ceramics fit inside a large jar.','大罐里套着小瓷器。'),
      t('A jar bears an ink mark.','罐子上有墨书。')
    ],1,t('Nesting uses space inside a container. The photograph cannot identify the person who packed it.','套放利用了罐内的空间。照片无法说明是谁装的货。')),
    q(t('Which museum label stays within the evidence?','哪条展签的说法有足够证据支持？'),[
      t('Song merchants shipped ceramics by sea. The destination remains uncertain.','宋代商人用海船运瓷器。目的地仍待考。'),
      t('The ship reached a known foreign port in 1183.','这艘船在 1183 年抵达了某个已知的海外港口。'),
      t('Every Song merchant ship carried the same cargo.','宋代每艘商船都运送同样的货物。')
    ],0,t('This cargo shows that Song merchants shipped ceramics by sea. Goods from one ship cannot establish its route or show what other ships carried.','这批船货说明宋代商人用海船运瓷器。仅凭这一艘船的货物，无法确定航线，也不能判断其他商船都运了什么。'))
  ];

  const host = $('#quiz');
  Lab.quiz(host,quiz,{count:quiz.length,pool:quiz});
  const {right,wrong,nextQ,again,done,q:counter} = Lab.UI;
  const quizText = [right,nextQ,again];
  function formatted(pattern,n) {
    const fill = s => s.replace('{s}',n).replace('{n}',n).replace('{t}',quiz.length);
    return {en:fill(pattern.en),zh:fill(pattern.zh)};
  }
  quiz.forEach((item,i) => {
    const answer = item.options[item.answer];
    quizText.push(item.q,...item.options,item.explain,formatted(counter,i+1),
      {en:wrong.en+answer.en,zh:wrong.zh+answer.zh},formatted(done,i));
  });
  quizText.push(formatted(done,quiz.length));
  const quizPrompt = host.querySelector('.qtext');
  const feedback = host.querySelector('.feedback');
  const next = host.querySelector('.qnext');
  quizPrompt.tabIndex = -1;
  feedback.setAttribute('role','status');
  host.addEventListener('click',e => {
    if (e.target === next) quizPrompt.focus();
    else if (e.target.closest('.opt')) next.focus({preventScroll:true});
  });
  function markQuiz() {
    if (!host.isConnected) return;
    for (const el of [feedback,next,quizPrompt.querySelector('[data-noread]')]) {
      if (el && el.textContent) mark(el, Lab.mixText(el));
    }
  }
  new MutationObserver(markQuiz).observe(host,{childList:true,subtree:true});
  const rows = list => list.flatMap(pair => clips(L(pair)).map(s => [s,Lab.lang]));
  const dates = all('.axis span,.dates b,.legend span:not([id]),.moments b');
  const fixedDates = dates.filter(el => !el.dataset.zh).map(el => {
    const s = el.textContent;
    return [el,{en:s.replace('–',' to '),zh:s.replace('–',' 至 ')+' 年'}];
  });
  const yearClips = () => jumps.map(b => [yearName(b.dataset.year),Lab.lang]);
  // In line mode the shared reader also reads each figcaption as a whole.
  function captionClips() {
    const combined = (selector,variants) => {
      const caption = $(selector).closest('figcaption');
      const suffix = Array.from(caption.querySelectorAll('a'),a => Lab.mixText(a)).join(' · ');
      return variants.map(pair => [L(pair)+' '+suffix,Lab.lang]);
    };
    return [...combined('#viewCaption',[words.field,words.split,words.plan,words.missing]),
      ...combined('#photoCaption',[...photos.map(p=>p.caption),words.failed])];
  }
  Lab.readAll(() => [...rows([...texts,...quizText,...fixedDates.map(([,pair]) => pair)]),...yearClips(),...captionClips()]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(() => rows(quizText));
  Lab.onLang(() => {
    staticText.forEach(([el,pair]) => mark(el,L(pair)));
    fixedDates.forEach(([el,pair]) => mark(el,L(pair)));
    jumps.forEach(b => {
      b.setAttribute('aria-label',yearName(b.dataset.year));
      mark(b,yearName(b.dataset.year));
    });
    $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    if (Lab.subject) $('.crumb a')?.setAttribute('aria-label', L(Lab.subject));
    if (Lab.lang === 'zh') {
      $('#coinTrack strong').innerHTML = '铜钱 · <ruby>淳熙<rt>chún xī</rt></ruby>年间';
      $('#inkTrack strong').innerHTML = '墨书 · <ruby>癸卯<rt>guǐ mǎo</rt></ruby>年';
    }
    if (!Lab.topic) document.title = $('h1').textContent+' · '+L(Lab.UI.home);
    drawField();
    draw();
    replayLabel();
    gallery();
    notes();
    markQuiz();
  });
  Lab.ready(() => drawField(true));
})();
