(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const chinese = () => Lab.lang === 'zh';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const copy = [];
  const pair = (en, zh) => {
    const value = {en, zh};
    copy.push(value);
    return value;
  };
  const write = (selector, value) => { $(selector).textContent = L(value); };
  const name = (el, value) => el.setAttribute('aria-label', L(value));
  const texts = {
    add: pair('Add hyphen', '加连字符'),
    remove: pair('Remove hyphen', '去掉连字符'),
    play: pair('Replay', '重播'),
    pause: pair('Pause', '暂停'),
    outside: pair('three foot-long ribbons. Include three in the length.', '三条缎带，每条长一英尺。点按把 three 移入长度词组。'),
    inside: pair('three-foot-long ribbons. Move three outside the length.', '缎带每条长三英尺。点按把 three 移出长度词组。'),
    count: pair('Three ribbons, one foot each.', '三条缎带，每条长一英尺。'),
    length: pair('Three feet each. The exact count is unknown.', '每条长三英尺，具体条数不详。'),
    separate: pair('A space separates “three” from “foot-long.” “Three” counts the ribbons, and “foot-long” gives their length.', '空格把 three 和 foot-long 分开。three 表示条数，foot-long 表示长度。'),
    joined: pair('The extra hyphen joins “three” to “foot-long.” The whole phrase gives the length of each ribbon.', '加一个连字符，把 three 和 foot-long 连起来。整个词组表示每条缎带的长度。'),
    hide: pair('Hide the length words','隐藏表示长度的词'),
    reveal: pair('Show the length words','显示表示长度的词'),
    visible: pair('The shading marks the length. The underline marks the object.', '底色标出长度，下划线标出所说的事物。'),
    hidden: pair('Only the first caption still says “three.” There it counts the ribbons.', '第一条还剩 three ribbons，第二条只剩 ribbons。只有第一条的 three 表示条数。'),
    front: pair('Move before noun','移到名词前'),
    after: pair('Move after noun','移到名词后'),
    minus: pair('Remove one ribbon','减少一条缎带'),
    plus: pair('Add one ribbon','增加一条缎带'),
    shorten: pair('Shorten each ribbon by one foot','每条缩短一英尺'),
    extend: pair('Lengthen each ribbon by one foot','每条加长一英尺'),
    beforeRule: pair('Before “ribbons,” join the length words with hyphens. Use “foot” even for a length greater than one foot.', '长度写在 ribbons 前，用连字符连接。即使超过一英尺，单位也用 foot。'),
    footRule: pair('“Foot-long” means one foot long. The number before it counts the ribbons.', 'foot-long 表示一英尺长。它前面的数词表示缎带的条数。'),
    oneRule: pair('After “are,” the measurement uses spaces. One takes the singular “foot.”','长度写在 are 后，用空格分开。一英尺用单数 foot。'),
    manyRule: pair('After “are,” the measurement uses spaces. More than one foot takes the plural “feet.”','长度写在 are 后，用空格分开。超过一英尺，用复数 feet。'),
    zoom: pair('Magnify weave ×3','放大纹路至 3 倍'),
    wide: pair('Show full photo','查看全图'),
    alt: pair('Stacked rolls of satin ribbon in green, silver, gold and pink.', '绿色、银色、金色和粉色的缎带卷叠在一起。'),
    dash: pair('Show an em dash','看破折号'),
    hyphen: pair('Show a hyphen','看连字符'),
    shortMark: pair('A hyphen (-) joins “gold” and “colored.” Together they describe the ribbon’s color.', '短短的连字符（-）把 gold 和 colored 连起来。两个词一起说明缎带的颜色。'),
    longMark: pair('An em dash (—) introduces a detail. The words after it tell us which roll shines.', '较长的破折号（—）引出补充说明。后面的词点明是哪一卷在发亮。'),
    posted: pair('Your caption strip is on display!', '展签做好了！'),
    print: pair('Preview strip','生成展签'),
    edit: pair('Edit strip','继续编辑'),
    keep: pair('Both the count and the length stay clear.', '条数和每条的长度都交代清楚了。'),
    leave: pair('The length is clear. The caption leaves the exact count open.', '每条的长度写清楚了，具体条数仍然未知。'),
    shortRecord: pair('A · Three ribbons, each one foot long.','甲 · 缎带三条，各长一英尺。'),
    longRecord: pair('B · Each ribbon is three feet long. We show two samples. The total count is unknown.', '乙 · 每条长三英尺。图中仅画两条样品，总条数不详。')
  };

  // The caption, interval lengths and known count all come from this one bit.
  const stage = $('#theater'), group = $('#group');
  let long = false, running = false, timer, drag = null, suppressClick = false;
  function showReading() {
    stage.classList.toggle('long', long);
    stage.classList.toggle('running', running);
    $('.join').textContent = long ? '-' : ' ';
    $('.words').dataset.readPara = JSON.stringify([long ? 'three-foot-long ribbons' : 'three foot-long ribbons']);
    name(group, long ? texts.inside : texts.outside);
    write('#howMany', long ? '?' : '3');
    write('#howLong', (long ? '3' : '1') + (chinese() ? ' 英尺' : ' ft'));
    write('#reading', long ? texts.length : texts.count);
    write('#because', long ? texts.joined : texts.separate);
    write('#switch', long ? texts.remove : texts.add);
    write('#play', running ? texts.pause : texts.play);
  }
  function stop() {
    clearTimeout(timer);
    running = false;
    stage.classList.remove('running');
    write('#play', texts.play);
  }
  function setReading(next) {
    cancelDrag();
    stop();
    long = next;
    showReading();
  }
  function replay() {
    setReading(false);
    running = true;
    showReading();
    timer = setTimeout(() => {
      long = true;
      showReading();
      timer = setTimeout(() => setReading(false), 4700);
    }, 3300);
  }
  $('#play').onclick = () => running ? stop() : replay();
  $('#switch').onclick = () => setReading(!long);
  $('#reset').onclick = () => setReading(false);
  reduced.addEventListener('change', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelDrag(); stop(); }
  });
  function alignArc() {
    const words = $('.words');
    words.style.removeProperty('font-size');
    if (group.clientWidth && words.offsetWidth > group.clientWidth) {
      const size = parseFloat(getComputedStyle(words).fontSize);
      words.style.fontSize = Math.floor(size * group.clientWidth / words.offsetWidth) + 'px';
    }
    const offset = $('#number').offsetWidth + $('.join').offsetWidth;
    if (offset) group.style.setProperty('--start', offset + 'px');
  }
  window.addEventListener('resize', alignArc);
  document.fonts?.ready.then(alignArc);
  function cancelDrag() {
    if (!drag) return;
    const id = drag.id;
    drag = null;
    group.classList.remove('dragging');
    $('.arc').style.removeProperty('left');
    suppressClick = true;
    if (group.hasPointerCapture(id)) group.releasePointerCapture(id);
  }
  group.onpointerdown = e => {
    if (e.button !== 0 || e.isPrimary === false || drag) return;
    stop();
    suppressClick = false;
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY, started:e.timeStamp,
      span:$('#number').offsetWidth + $('.join').offsetWidth};
    group.setPointerCapture(e.pointerId);
  };
  group.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const preview = Math.max(0,Math.min(drag.span, (long ? 0 : drag.span) + dx));
    group.classList.add('dragging');
    $('.arc').style.left = preview + 'px';
  };
  group.onpointerup = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    const bounds = group.getBoundingClientRect();
    // A stationary long press on the caption opens the shared read-aloud control.
    const reading = e.pointerType === 'touch' && e.timeStamp - drag.started >= 550;
    cancelDrag();
    if (e.clientY < bounds.top || e.clientY > bounds.bottom || e.clientX < bounds.left || e.clientX > bounds.right) return;
    if (Math.abs(dx) >= 12 && Math.abs(dx) > Math.abs(dy)) setReading(dx < 0);
    else if (!reading && Math.hypot(dx,dy) < 12) setReading(!long);
  };
  group.onpointercancel = group.onlostpointercapture = e => {
    if (drag?.id === e.pointerId) cancelDrag();
  };
  window.addEventListener('blur',cancelDrag);
  window.addEventListener('keydown',e => { if (e.key === 'Escape') cancelDrag(); });
  group.onclick = e => {
    if (!e.detail || (!suppressClick && !drag)) setReading(!long);
  };
  group.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      setReading(e.key === 'ArrowLeft');
    }
  };

  let folded = false;
  function compare() {
    $$('.readings .sample b').forEach(el => {
      el.hidden = folded;
      el.toggleAttribute('data-noread', folded);
    });
    $$('.readings .sample').forEach((el,i) => {
      const full = i ? 'three-foot-long ribbons' : 'three foot-long ribbons';
      el.dataset.readPara = JSON.stringify([folded ? (i ? 'ribbons' : 'three ribbons') : full]);
    });
    write('#fold',folded ? texts.reveal : texts.hide);
    write('#leftover',folded ? texts.hidden : texts.visible);
  }
  $('#fold').onclick = () => { folded = !folded; compare(); };

  // Shared diagram. A null count is a sample view, never a count of two.
  function drawMini(el, count, feet, intervals) {
    el.style.setProperty('--unit', 100 / intervals + '%');
    el.style.setProperty('--measure', 100 * feet / intervals + '%');
    const colors = ['rose','jade','honey','blue'];
    if (el.dataset.rows === String(count)) return;
    el.dataset.rows = String(count);
    const ticks = Array.from({length:intervals+1},(_,i) => '<span>'+i+'</span>');
    const rows = colors.slice(0,count ?? 2).map(color => '<div class="silk '+color+'"></div>');
    if (count === null) rows.push('<div class="moreSilk">? · · ·</div>');
    el.innerHTML = '<div class="miniTicks">'+ticks.join('')+'</div><div class="miniRows">'+rows.join('')+'</div>';
  }
  const words = ['','one','two','three','four'];
  let count = 2, feet = 3, after = false;
  const tile = $('#lengthWords'), noun = $('#noun');
  function bench(animate = false) {
    const pos = tile.getBoundingClientRect();
    drawMini($('#workArt'),count,feet,4);
    const amount = words[count][0].toUpperCase() + words[count].slice(1);
    const length = words[feet] + (feet === 1 ? ' foot long' : ' feet long');
    const attribute = (feet === 1 ? '' : words[feet]+'-')+'foot-long';
    write('#qty', amount);
    tile.textContent = after ? length : attribute;
    noun.textContent = after ? 'ribbons are each' : 'ribbons';
    // Move the noun around the button so focus stays on the measurement.
    if (after && tile.nextElementSibling === noun) tile.before(noun);
    if (!after && tile.previousElementSibling === noun) tile.after(noun);
    $('#sentence').classList.toggle('after',after);
    const sentence = after ? amount+' ribbons are each '+length+'.' : amount+' '+attribute+' ribbons';
    $('#sentence').dataset.readPara = JSON.stringify([sentence]);
    const gloss = '共 '+count+' 条缎带，每条长 '+feet+' 英尺。';
    write('#rewrite', chinese() ? gloss : count+' ribbons · '+feet+(feet === 1 ? ' foot' : ' feet')+' each');
    $('#rewrite').dataset.readPara = JSON.stringify([chinese() ? gloss : sentence]);
    const action = after ? texts.front : texts.after;
    name(tile, L(action)+' · '+tile.textContent);
    write('#moveWords', action);
    const rule = after ? (feet === 1 ? texts.oneRule : texts.manyRule)
                       : (feet === 1 ? texts.footRule : texts.beforeRule);
    write('#rule',rule);
    for (const [selector,label,limit] of [['#less',texts.minus,count === 2],['#more',texts.plus,count === 4],
      ['#shorter',texts.shorten,feet === 1],['#longer',texts.extend,feet === 4]]) {
      name($(selector),label);
      $(selector).setAttribute('aria-disabled', String(limit));
    }
    write('#amount',String(count));
    write('#feet',String(feet));
    tile.getAnimations?.().forEach(a => a.cancel());
    if (animate && !reduced.matches && tile.animate) {
      const next = tile.getBoundingClientRect();
      tile.animate([{transform:'translate('+(pos.left-next.left)+'px,'+(pos.top-next.top)+'px)'},{transform:'none'}],{duration:390,easing:'ease-out'});
    }
  }
  tile.onclick = $('#moveWords').onclick = () => {after = !after; bench(true);};
  $('#less').onclick = () => {if (count > 2) {count--; bench();}};
  $('#more').onclick = () => {if (count < 4) {count++; bench();}};
  $('#shorter').onclick = () => {if (feet > 1) {feet--; bench();}};
  $('#longer').onclick = () => {if (feet < 4) {feet++; bench();}};
  $('#restore').onclick = () => {count = 2; feet = 3; after = false; bench();};

  const picture = $('.photo img');
  const missing = () => {
    picture.hidden = $('#zoom').hidden = true;
    $('#fallback').hidden = false;
  };
  picture.onerror = missing;
  if (picture.complete && !picture.naturalWidth) missing();
  let zoom = false, dash = false;
  const examples = [
    pair('A gold<b>-</b>colored ribbon catches the light.', '一条金色的缎带映着光。'),
    pair('One roll catches the light<b>—</b>the gold one.', '有一卷缎带映着光——金色的那卷。')
  ];
  function photo() {
    picture.alt = L(texts.alt);
    $('.photo').classList.toggle('zoomed',zoom);
    write('#zoom',zoom ? texts.wide : texts.zoom);
    const example = examples[+dash];
    $('#example').innerHTML = example.en;
    $('#translation').hidden = !chinese();
    write('#translation',example.zh);
    write('#mark',dash ? texts.hyphen : texts.dash);
    write('#meaning',dash ? texts.longMark : texts.shortMark);
  }
  $('#zoom').onclick = () => {zoom = !zoom; photo();};
  $('#mark').onclick = () => {dash = !dash; photo();};

  // The same display supplies the drawing, wordings and published quantity notes.
  const rowNames = [pair('Label','展品标签'),pair('Caption','图片说明'),pair('Guide','参观导览')];
  const displays = [
    {
      count:3, feet:1, record:texts.shortRecord, summary:texts.keep,
      note:pair('Three pieces. One foot each.','共三条，每条一英尺。'),
      rows:[
        [
          pair('Three foot-long ribbons','三条一英尺长的缎带'),
          pair('Three ribbons, one foot each','三条缎带，每条一英尺'),
          pair('A trio of foot-long ribbons','三条一组，每条长一英尺')
        ],[
          pair('The three ribbons are each one foot long.','这三条缎带每条长一英尺。'),
          pair('Three foot-long ribbons lie side by side.','三条一英尺长的缎带并排摆放。'),
          pair('Each of the three ribbons measures one foot.','三条缎带，每条量起来都是一英尺。')
        ],[
          pair('Follow all three ribbons to the one-foot mark.','沿着三条缎带看过去，末端都在一英尺刻度处。'),
          pair('Count three ribbons. Trace one foot along each.','数出三条缎带。沿着每条各量一英尺。'),
          pair('Compare the three ribbons. Each spans one foot.','比一比这三条缎带。每条都长一英尺。')
        ]
      ]
    },
    {
      count:null, feet:3, record:texts.longRecord, summary:texts.leave,
      note:pair('Count unstated. Three feet each.','总条数不详，每条三英尺。'),
      rows:[
        [
          pair('Three-foot-long ribbons','每条长三英尺的缎带'),
          pair('Ribbons, three feet each','缎带，每条三英尺'),
          pair('Samples of three-foot-long ribbons','缎带样品，每条长三英尺')
        ],[
          pair('Each ribbon is three feet long.','缎带每条长三英尺。'),
          pair('These three-foot-long ribbons lie side by side.','这些缎带并排摆放，每条长三英尺。'),
          pair('Both samples are three feet long.','两条样品各长三英尺。')
        ],[
          pair('Follow each ribbon to the three-foot mark.','沿着每条缎带看过去，末端都在三英尺刻度处。'),
          pair('Trace the length of each ribbon. It spans three feet.','沿着每条缎带量一量。每条都长三英尺。'),
          pair('Compare the two samples. Each ribbon measures three feet.','比一比这两条样品。每条缎带都长三英尺。')
        ]
      ]
    }
  ];
  const tips = [
    [pair('The label fits the length before the noun.','标签把长度放在名词前。'),
     pair('A comma separates the objects from their length.','逗号把缎带和长度分开。'),
     pair('A trio means a group of three.','trio 表示三个一组。')],
    [pair('“Each” gives the length of one ribbon.','each 表示每一条。'),
     pair('Hyphens keep the length words together.','连字符把表示长度的词连在一起。'),
     pair('“Measures” introduces the length.','measures 引出长度。')],
    [pair('The hyphen links the number to the unit before “mark.”','在 mark 前，用连字符连接数字和单位。'),
     pair('“Trace” invites readers to follow the ribbon.','trace 请读者沿着缎带看。'),
     pair('“Compare” invites readers to look at the pieces together.','compare 请读者把缎带放在一起比较。')]
  ];
  const sampleTip = pair('Two counts the samples. The total remains unknown.','two 表示样品有两条。总条数仍然未知。');
  const previous = rowNames.map(r => pair('Previous '+r.en.toLowerCase(),'上一版'+r.zh));
  const next = rowNames.map(r => pair('Next '+r.en.toLowerCase(),'下一版'+r.zh));
  const positions = tips[0].map((_,i) => (i+1)+' / '+tips[0].length);
  let display = 0, posted = false;
  const drafts = displays.map(() => [0,0,0]);
  const cards = rowNames.map((_,i) => {
    const card = document.createElement('article');
    card.className = 'proofCard';
    card.innerHTML = '<h3 class="kicker"></h3><div class="row"><button class="turn">‹</button><span></span><button class="turn">›</button></div>'+
      '<div aria-live="polite" aria-atomic="true"><p class="lineText" lang="en"></p><p class="gloss"></p></div><p class="feedbackLine"></p>';
    $$('.turn',card).forEach((button,j) => button.onclick = () => {
      const choices = drafts[display], size = displays[display].rows[i].length;
      choices[i] = (choices[i] + (j ? 1 : -1) + size) % size;
      renderCard(card,i);
    });
    $('#strip').append(card);
    return card;
  });
  function renderCard(card,i) {
    const source = displays[display], k = drafts[display][i], phrase = source.rows[i][k];
    $('.kicker',card).textContent = L(rowNames[i]);
    $('.lineText',card).textContent = phrase.en;
    $('.gloss',card).hidden = !chinese();
    $('.gloss',card).textContent = phrase.zh;
    $('.row span',card).textContent = positions[k];
    const buttons = $$('.turn',card);
    name(buttons[0],previous[i]);
    name(buttons[1],next[i]);
    const tip = display && k === 2 ? (i === 0 ? tips[0][0] : sampleTip) : tips[i][k];
    $('.feedbackLine',card).textContent = L(posted ? source.note : tip);
  }
  function gallery() {
    const source = displays[display];
    drawMini($('#proofArt'),source.count,source.feet,3);
    $('#shortSet').setAttribute('aria-pressed',String(!display));
    $('#longSet').setAttribute('aria-pressed',String(!!display));
    write('#record',source.record);
    cards.forEach(renderCard);
    $('#strip').classList.toggle('finished',posted);
    $('#message').hidden = !posted;
    write('#message',texts.posted);
    write('#proof',source.summary);
    write('#print',posted ? texts.edit : texts.print);
  }
  function selectDisplay(index) {
    if (display === index) return;
    display = index;
    posted = false;
    gallery();
  }
  $('#shortSet').onclick = () => selectDisplay(0);
  $('#longSet').onclick = () => selectDisplay(1);
  $('#draft').onclick = () => {
    drafts[display] = [0,0,0];
    posted = false;
    gallery();
  };
  $('#print').onclick = () => {
    posted = !posted;
    gallery();
    const target = posted ? $('#strip') : $('#strip .turn');
    target.focus({preventScroll:true});
    (posted ? $('#message') : target).scrollIntoView({block:posted ? 'start' : 'nearest',behavior:'instant'});
  };

  const question = (en,zh,options,answer,why,reason) =>
    ({q:pair(en,zh),options:options.map(o => pair(...o)),answer,explain:pair(why,reason)});
  const questions = [
    question('Which word is the head noun in “three foot-long ribbons”?','在 three foot-long ribbons 中，哪个词是中心名词？',
      [['three','three（三）'],['foot','foot（英尺）'],['ribbons','ribbons（缎带）']],2,
      'The word “ribbons” names the objects. The other words tell us how many and how long.','ribbons 点明了事物。其余的词说明条数和长度。'),
    question('A label says “three foot-long ribbons.” What should you picture?','标签写着 three foot-long ribbons。它描述的是哪幅图？',
      [['Three pieces, one foot each','三条，每条一英尺'],['Three pieces, three feet each','三条，每条三英尺'],['One piece, three feet long','一条，长三英尺']],0,
      'The space separates “three” from “foot-long.” Three counts the ribbons.','空格把 three 和 foot-long 分开。three 表示缎带的条数。'),
    question('What does “three-foot-long ribbons” leave unstated?','three-foot-long ribbons 没有说明什么？',
      [['The length of each ribbon','每条的长度'],['The exact number of ribbons','缎带的确切条数'],['The unit of length','长度单位']],1,
      'Both hyphens put three inside the measurement. The plural tells us there is more than one ribbon.','两个连字符把 three 连进长度词组。复数只说明不止一条。'),
    question('Which label describes one plank that measures four feet?','哪条英文标签表示一块长四英尺的木板？',
      [['a four-feet-long plank','a four-feet-long plank（一块木板）'],['a four-foot-long plank','a four-foot-long plank（一块木板）'],['four foot-long planks','four foot-long planks（四块木板）']],1,
      'Before “plank,” the measurement forms a single modifier. Its unit stays singular.','放在 plank 前，长度词组合起来修饰木板。单位用单数 foot。'),
    question('Rewrite “two three-foot-long scarves” with the length after the noun.','把 two three-foot-long scarves 的长度移到名词后，哪句意思不变？',
      [['Three scarves are each two feet long.','Three scarves are each two feet long.（三条，各长两英尺。）'],
       ['Two scarves are three feet long in total.','Two scarves are three feet long in total.（两条合计三英尺。）'],
       ['Two scarves are each three feet long.','Two scarves are each three feet long.（两条，各长三英尺。）']],2,
      'Two is the count. “Each” keeps three feet as the length of one scarf.','two 说明有两条。each 强调三英尺是一条围巾的长度。'),
    question('What does the long mark do in “I picked one ribbon—the blue one”?','I picked one ribbon—the blue one. 句中的长横线有什么用？',
      [['It introduces a detail.','引出补充说明。'],['It joins a measurement.','连接表示长度的词。'],['It changes the count.','改变数量。']],0,
      'The em dash introduces “the blue one.” A hyphen can join words inside a modifier.','破折号引出补充说明，点明是蓝色那条。连字符可以连接修饰语中的词。'),
    question('A photo shows two samples labeled “four-inch-wide bands.” Which claim has support?','照片只展示两条样品。标签是 four-inch-wide bands。哪种说法有依据？',
      [['There are exactly two bands in stock.','库存恰好两条。'],['Each band is four inches wide.','每条宽四英寸。'],['There are four bands.','一共有四条。']],1,
      'The measurement gives the width of each band. A sample photo cannot establish the total stock.','four-inch-wide 说明每条宽四英寸。样品照片无法证明库存总数。'),
    question('A guide lists two stops. Each lasts five minutes. Which label keeps both facts?','导览有两次停留，每次五分钟。哪个标签保留了两条信息？',
      [['two five-minute stops','two five-minute stops（两次，各五分钟）'],['five two-minute stops','five two-minute stops（五次，各两分钟）'],['two-minute stops','two-minute stops（每次两分钟）']],0,
      'Two counts the stops. “Five-minute” tells how long each stop lasts.','two 表示次数。five-minute 说明每次停留的时长。')
  ];

  Lab.ready(() => {
    const footer = $('.lab-footer > p');
    footer.dataset.zh = '美国佐治亚州 7.L.GC.1 · 统编语文七年级下册（2016 年版）第六单元《语言简明》';
    footer.textContent = 'Georgia 7.L.GC.1 · Chinese Language Arts, Grade 7, Vol. 2 (2016), Unit 6 · Concise writing';
    Lab.quiz($('#quiz'),questions,{count:questions.length});
    $('#quiz .qtext').tabIndex = -1;
    $('#quiz .feedback').id = 'result';
    $('#quiz .explain').id = 'why';
    $('#quiz .qnext').setAttribute('aria-describedby','result why');
    $('#quiz').addEventListener('click',e => {
      if (e.target.closest('.opt')) $('#quiz .qnext').focus();
      if (e.target.closest('.qnext')) $('#quiz .qtext').focus();
    });
    alignArc();
    if (!reduced.matches && !document.hidden && !Lab.collectAll) replay();
  });
  Lab.onLang(() => {
    cancelDrag();
    name($('.lab-nav .home'),Lab.UI.home);
    name($('.lab-nav .crumb a'),Lab.subject);
    name($('.lab-lang [data-lang=en]'),chinese() ? '切换到英文' : 'English');
    name($('.lab-lang [data-lang=zh]'),chinese() ? '中文' : 'Switch to Chinese');
    showReading();
    compare();
    bench();
    photo();
    gallery();
    alignArc();
  });

  // Register fixed states and closed reference panels. Stepper values stay live.
  const clip = (t,lang=Lab.lang) => [Lab.speechNorm(t),lang];
  Lab.readAll(() => {
    const fixed = $$('[data-zh],[data-zh-html]').map(el => clip(chinese()
      ? el.dataset.zh ?? el.dataset.zhHtml : el.dataset.en ?? el.dataset.enHtml));
    const english = ['three foot-long ribbons','three-foot-long ribbons','three ribbons','ribbons',
      ...displays.flatMap(d => d.rows.flat()),...examples].map(v => clip(v.en || v,'en'));
    return [...fixed,...copy.map(v => clip(L(v))),...english,...positions.map(v => clip(v)),clip('CC BY-SA 4.0','en'),
      ...Lab.blockTexts($('.hero')),...Lab.blockTexts($('main'))];
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => [
      ...questions.flatMap(q => [q.q,...q.options,q.explain].map(v => clip(L(v))).concat([clip(L(Lab.UI.wrong)+L(q.options[q.answer]))])),
      ...[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again].map(v => clip(L(v))),
      ...questions.map((_,i) => clip(Lab.fmt(Lab.UI.q,{n:i+1,t:questions.length}))),
      ...Array.from({length:questions.length+1},(_,i) => clip(Lab.fmt(Lab.UI.done,{s:i,t:questions.length})))
    ]);
  }
})();
