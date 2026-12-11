(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const put = (id, words) => { $(id).textContent = Lab.L(words); };
  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const cc = 'https://creativecommons.org/licenses/';
  const labels = {
    pause: pair('Pause drawing', '暂停绘制'),
    resume: pair('Resume drawing', '继续绘制'),
    replay: pair('Draw the streets again', '重新绘制街道'),
    zoom: pair('Look closer', '放大细看'),
    unzoom: pair('Show whole object', '查看全图'),
    pin: pair('Pin evidence', '收藏证据'),
    pinned: pair('Pinned to the timeline', '已收藏到时间轴'),
    open: pair('Explore this stop', '查看这一站'),
    star: pair('All four pieces collected', '四件证据已集齐'),
    voice: pair('Read-aloud voice', '朗读声音'),
    textbook: pair('China’s Grade 9 world history · The Taika Reform and shogunate', '统编九年级上册世界历史 · 大化改新与幕府统治')
  };
  const features = {
    avenue: pair('Find Zhuque Avenue in Chang’an and Suzaku Avenue in Heijō-kyō. Zhuque and Suzaku both mean “Vermilion Bird.”', '长安的中轴大道叫朱雀大街，平城京的叫朱雀大路。两条路都以朱雀命名。'),
    palace: pair('The bright rectangles show palace grounds. Both sit at the north end of the central axis.', '亮色方框标出宫城。两城的宫城都位于中轴北端。'),
    edges: pair('The solid line marks Chang’an’s outer wall. The dotted line follows Heijō-kyō’s outline and its eastern extension.', '实线标出长安的外郭城墙。虚线沿平城京城区边缘延伸，经过东侧凸出的外京。')
  };
  const appointments = [
    {
      date: pair('1192', '1192年'),
      issuer: 'court',
      action: pair('Named shogun', '获任征夷大将军'),
      recipient: pair('Minamoto no Yoritomo', '源赖朝'),
      story: pair('The court gave Yoritomo the title of shogun in 1192. He was already leading a warrior government in Kamakura.', '1192年，朝廷任命源赖朝为征夷大将军。此前，他已在镰仓领导武家政权。')
    },
    {
      date: pair('1199', '1199年'),
      issuer: 'warrior',
      action: pair('Named a provincial official', '获任一国守护'),
      recipient: pair('Koyama Tomomasa', '小山朝政'),
      story: pair('The shogunate named Tomomasa to keep order in Harima Province. The order limited which cases he could handle.', '幕府任命小山朝政为播磨国守护，负责维持治安。文书限定了他可以处理的案件。')
    },
    {
      date: pair('1215', '1215年'),
      issuer: 'warrior',
      action: pair('Named an estate steward', '获任庄园地头'),
      recipient: pair('Yoshikane’s widow', '义兼的遗孀'),
      story: pair('The shogunate confirmed a widow as steward of three communities in Nitta Estate. The existing yearly tax stayed in place.', '幕府确认义兼的遗孀担任新田庄三处村落的地头。原有的年度赋税照常缴纳。')
    }
  ];

  const eras = [
    {
      year: '646', name: pair('Asuka', '飞鸟时代'), date: pair('646 · Asuka period', '646年 · 飞鸟时代'),
      object: pair('Wooden shipping tags', '木制货签'),
      objectDate: pair('Replicas of seventh- and eighth-century tags', '复制品 · 原件为7至8世纪木简'),
      clue: pair('Narrow wooden slips with writing in ink are called mokkan. These copies show tags that were tied to goods.', '写有墨字的窄木片叫木简。图中是系在货物上的木简复制品。'),
      inference: pair('A tag could record a shipment’s origin, like a return address. That helped officials track supplies.', '木简能记下物资的来源，就像包裹上的寄件地址。官员凭它追查物资。'),
      alt: pair('Replica wooden tags with ink inscriptions in a museum case', '展柜里写有墨字的木制货签复制品'),
      credit: pair('Photo: さぱしあ · Resized', '摄影：さぱしあ · 已缩小尺寸'),
      file: 'Wooden_tablets_(copy)_in_7-8th_c.jpg', license: 'by-sa/3.0', image: 'tablets', focus: '43% 45%',
      source: 'https://www.nabunken.go.jp/english/historical-material/79.html',
      event: pair('Taika Reform', '大化改新'),
      story: pair('The Taika era began in 645. The 646 reform edict called for household registers, farmland allotments and taxes. For example, an official could use a household register to work out who should receive fields. These measures aimed to strengthen central control. The Taihō Code of 701 later set out government offices and laws, drawing on Chinese models.', '645年开始使用大化年号。646年的改新诏令提出编制户籍、定期授田和征收赋税。比如，官员可以按户籍确定授田对象。措施旨在建立以天皇为中心的中央集权制度。701年的《大宝律令》借鉴中国制度，规定了官署和法律。'),
      card: pair('Land and tax records', '土地与赋税登记')
    },
    {
      year: '710', name: pair('Nara', '奈良时代'), date: pair('710 · Nara period', '710年 · 奈良时代'),
      object: pair('Roof tiles from Nara Palace', '平城宫的屋瓦'),
      objectDate: pair('Excavated tiles from the Nara period', '出土瓦件 · 奈良时代'),
      clue: pair('The round patterns decorated the ends of roof tiles. Archaeologists found these examples at the First Great Hall site.', '圆形花纹装饰着屋瓦的末端。考古学家在第一次大极殿遗址发现了这些瓦件。'),
      inference: pair('Archaeologists match a tile’s findspot with building remains. A city plan places the building in the wider capital.', '考古学家把瓦件的出土地点与建筑遗迹对照。都城图能标出建筑在整座城市中的位置。'),
      alt: pair('Circular and curved decorated roof tiles displayed in the Nara Palace Site Museum', '平城宫遗址资料馆展出的圆形与弧形装饰瓦件'),
      credit: pair('Photo: Saigen Jiro · Public domain · Resized', '摄影：Saigen Jiro · 公有领域 · 已缩小尺寸'),
      file: '平城宮第一次大極殿出土_軒瓦.JPG', image: 'tiles', focus: '33% 51%',
      source: 'https://www.nabunken.go.jp/english/monograph/84.html',
      event: pair('A capital laid out on a grid', '棋盘式都城'),
      story: pair('In 710, the court moved to Heijō-kyō in present-day Nara. It placed its palace near the north end. A wide avenue linked the palace gate and the southern city entrance.', '710年，朝廷迁到今天奈良一带的平城京。宫城靠近都城北端，一条宽阔的大道从宫城南门直通都城南面的入口。'),
      card: pair('Court buildings', '宫城建筑')
    },
    {
      year: '794', name: pair('Heian', '平安时代'), date: pair('794 · Heian period', '794年 · 平安时代'),
      object: pair('The Tale of Genji handscroll', '《源氏物语绘卷》'),
      objectDate: pair('Painted in the twelfth century', '绘于12世纪'),
      clue: pair('The artist lets you look down into the rooms as if the roof were lifted away. Find the painted doors and curtain.', '画家略去了屋顶，让人能从上方看到房间里。细看带画的推拉门和帘屏。'),
      inference: pair('Artists pictured the spaces used by court families. A story can show court culture without recording a real event.', '画家描绘了贵族的生活空间。虚构故事也能反映宫廷文化。'),
      alt: pair('An illustrated scene from The Tale of Genji with sliding doors, curtains and court figures', '《源氏物语绘卷》中绘有推拉门、帘屏和宫廷人物的一幕'),
      credit: pair('Image: Tokugawa Art Museum · Public domain · Resized', '图像：德川美术馆 · 公有领域 · 已缩小尺寸'),
      file: 'Genji_emaki_azumaya.jpg', image: 'genji', focus: '57% 63%',
      source: 'https://www.tokugawa-art-museum.jp/collections/%E6%BA%90%E6%B0%8F%E7%89%A9%E8%AA%9E%E7%B5%B5%E5%B7%BB/',
      event: pair('The court moves to Heian', '迁都平安京'),
      story: pair('In 794, the court moved to Heian-kyō, now Kyoto. Its streets also formed a grid. There, Murasaki Shikibu wrote The Tale of Genji in the early 1000s.', '794年，朝廷迁都平安京，也就是今天的京都。那里的街道也呈棋盘式排列。11世纪初，紫式部在那里写下《源氏物语》。'),
      card: pair('Court culture', '宫廷文化')
    },
    {
      year: '1185', name: pair('Kamakura', '镰仓时代'), date: pair('1185 · Early Kamakura period', '1185年 · 镰仓时代初期'),
      object: pair('A portrait said to be Yoritomo', '传为源赖朝的坐像'),
      objectDate: pair('Carved in the late thirteenth or early fourteenth century', '雕于13世纪末至14世纪初'),
      clue: pair('The seated figure wears stiff robes and a tall cap of the kind worn by court nobles.', '坐像头戴高帽，身穿挺括的袍服，衣着与朝廷贵族相似。'),
      inference: pair('The robes suggest high rank. The carving came later, so the face cannot confirm his identity.', '礼服表现出人物的地位。这是后人雕刻的，单凭面容无法确认他的身份。'),
      alt: pair('Wooden seated figure in formal robes and a tall black cap', '身穿礼服、头戴高帽的木雕坐像'),
      credit: pair('Photo: ColBase / Tokyo National Museum · Resized', '摄影：ColBase / 东京国立博物馆 · 已缩小尺寸'),
      file: 'Seated_Portrait_of_Minamoto_no_Yoritomo_Tokyo_National_Museum_7.jpg', license: 'by/4.0', image: 'yoritomo', focus: '50% 29%',
      source: 'https://jpsearch.go.jp/en/item/cobas-59025',
      event: pair('Warrior government at Kamakura', '镰仓的武家政权'),
      story: pair('The Minamoto defeated the Taira in 1185. Minamoto no Yoritomo expanded his warrior government from Kamakura. The imperial court remained in Kyoto.', '1185年，源氏击败平氏。源赖朝以镰仓为基地扩大武家政权。天皇的朝廷仍设在京都。'),
      card: pair('Warrior government', '幕府统治')
    }
  ];

  const quiz = [
    {
      q: pair('Which sequence puts these periods in order?', '下列哪个选项按时间先后排列？'),
      options: [pair('Asuka → Nara → Heian → Kamakura', '飞鸟 → 奈良 → 平安 → 镰仓'), pair('Heian → Nara → Asuka → Kamakura', '平安 → 奈良 → 飞鸟 → 镰仓'), pair('Nara → Kamakura → Asuka → Heian', '奈良 → 镰仓 → 飞鸟 → 平安')],
      answer: 0,
      explain: pair('The Taika reforms came first. The court moved to Nara in 710 and to Heian in 794. Kamakura’s military government grew in the late 1100s.', '大化改新最早。朝廷于710年迁入平城京，794年迁入平安京。12世纪末，镰仓武家政权兴起。')
    },
    {
      q: pair('What did the Taika Reform aim to do?', '大化改新的主要目的是什么？'),
      options: [pair('Make districts independent', '使各地独立'), pair('Strengthen the central government', '加强中央集权'), pair('Give power to the Kamakura shogunate', '把权力交给镰仓幕府')],
      answer: 1,
      explain: pair('The court aimed to govern land and people more directly through records, land allotment and taxes.', '朝廷想通过登记户籍、分配田地和征税，更直接地管理土地和人口。')
    },
    {
      q: pair('Which is an example of Japan adapting Chinese practices in government?', '哪一项体现了日本对中国制度的借鉴？'),
      options: [pair('Painting a scene from The Tale of Genji', '绘制《源氏物语》中的场景'), pair('Carving a portrait of a warrior', '雕刻一尊武士坐像'), pair('Organizing offices and laws under the Taihō Code', '用《大宝律令》规定官署和法律')],
      answer: 2,
      explain: pair('The Taihō Code of 701 used Chinese models to organize Japanese government offices and laws.', '701年的《大宝律令》借鉴中国制度，规定日本的官署和法律。')
    },
    {
      q: pair('Which detail in the plans shows that Nara adapted Chang’an’s layout?', '图中哪个细节表明，平城京在借鉴长安时也做了调整？'),
      options: [pair('Nara’s blocks extended east beyond the main rectangle', '平城京的主城区向东多出一片街区'), pair('Both capitals had streets', '两座都城都有街道'), pair('Both main avenues ran north to south', '两城的主干道都是南北走向')],
      answer: 0,
      explain: pair('Heijō-kyō added an eastern extension. It also lacked a wall around the whole city like Chang’an’s.', '平城京主城区向东伸出一片街区，也没有长安那样围合全城的外城墙。')
    },
    {
      q: pair('What can a wooden shipping tag help a historian trace?', '木制货签可以帮助历史学家追查什么？'),
      options: [pair('Who painted a handscroll', '谁画了一幅绘卷'), pair('Where a delivery came from', '一批物资来自哪里'), pair('The entire boundary of a city', '一座城市的完整边界')],
      answer: 1,
      explain: pair('Tags traveled with goods and could record their place of origin. They help show how officials tracked supplies.', '货签随货物一起运送，可以注明产地。它们帮助我们了解官员怎样登记物资。')
    },
    {
      q: pair('Which evidence best locates a hall within the capital?', '哪组证据最能帮助确定大殿在都城里的位置？'),
      options: [pair('A warrior portrait and a poem', '武士坐像和一首诗'), pair('A text naming a shogun', '一份任命将军的文书'), pair('The roof tiles’ findspot and a city plan', '屋瓦的出土地点和都城图')],
      answer: 2,
      explain: pair('The tiles’ findspot helps connect them to the hall’s remains. The plan places the hall within the city.', '瓦件的出土地点有助于把它们和大殿遗迹联系起来。都城图能显示大殿在全城的位置。')
    },
    {
      q: pair('What happened in 1192?', '1192年发生了什么？'),
      options: [pair('The court granted Yoritomo the title of shogun', '朝廷任命源赖朝为征夷大将军'), pair('The court first moved to Nara', '朝廷第一次迁到平城京'), pair('The Taika reforms began', '大化改新开始')],
      answer: 0,
      explain: pair('By 1192, Yoritomo already led a warrior government based in Kamakura. The court then gave him the title.', '1192年，源赖朝已经领导着以镰仓为基地的武家政权。朝廷随后正式授予他将军称号。')
    },
    {
      q: pair('Where were the two centers of power in the early Kamakura period?', '镰仓时代初期，两处权力中心分别在哪里？'),
      options: [pair('Both moved their governments to Nara', '两者都把政权迁到奈良'), pair('Kyoto kept the court. Kamakura had the warrior government.', '京都保留天皇的朝廷，镰仓设有武家政权。'), pair('Kamakura became the new home of the imperial court', '朝廷迁到了镰仓')],
      answer: 1,
      explain: pair('The emperor and court remained in Kyoto. The shogunate in Kamakura gained power over warriors and estates.', '天皇与朝廷仍在京都。镰仓幕府逐渐掌握了管理武士和庄园的权力。')
    }
  ];

  // Each plan is normalized around its main axis. The diagrams omit secondary roads and buildings.
  const maps = [
    {
      canvas: $('tang-plan'), ink: '#f8c499', light: '#ffc693', fill: '#815a40', label: '#fcebd2',
      outline: [[42,38],[318,38],[318,226],[42,226],[42,38]],
      palace: [123,38,114,39], offices: [123,77,114,30],
      columns: [67,94,123,151,210,237,265,292], rows: [72,103,131,158,185,207],
      x0: 42, x1: 318, y0: 38, y1: 226, start: 107
    },
    {
      canvas: $('nara-plan'), ink: '#b8e3c8', light: '#baffdb', fill: '#456b58', label: '#e5ffe5',
      outline: [[55,53],[304,53],[304,100],[328,100],[328,170],[304,170],[304,220],[55,220],[55,53]],
      palace: [139,53,82,51],
      columns: [80,109,139,159,201,221,249,278,304], rows: [78,104,128,151,173,197],
      x0: 55, x1: 304, y0: 53, y1: 220, start: 104
    }
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let progress = reduced.matches ? 1 : 0;
  let drawing = false;
  let lastFrame;
  let animation;
  let feature = 'avenue';
  let blend = 50;
  let overlay = false;
  const clamp = value => Math.min(1, Math.max(0, value));

  function path(ctx, points, amount = 1) {
    if (amount <= 0) return;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    if (amount === 1) {
      for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
      ctx.stroke();
      return;
    }
    const lengths = points.slice(1).map(([x,y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
    let left = lengths.reduce((sum, length) => sum + length, 0) * amount;
    for (const [i, length] of lengths.entries()) {
      const a = points[i];
      const b = points[i + 1];
      const fraction = clamp(left / length);
      ctx.lineTo(a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction);
      left -= length;
      if (left <= 0) break;
    }
    ctx.stroke();
  }

  function drawCity(ctx, map, alpha, dashed = false) {
    if (!alpha) return;
    const { outline, palace, offices, x0, x1, y0, y1, start } = map;
    const [px, py, pw, ph] = palace;
    ctx.save();
    ctx.globalAlpha = alpha * (.22 + .54 * clamp(progress * 4));
    ctx.fillStyle = map.fill;
    ctx.beginPath();
    outline.forEach(([x, y], i) => { if (i) ctx.lineTo(x,y); else ctx.moveTo(x,y); });
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = alpha * .34 * clamp(progress * 3);
    ctx.strokeStyle = '#142c26';
    ctx.lineWidth = 1;
    // Fine hatching fills the blocks without adding fictitious buildings.
    ctx.beginPath();
    for (let d = -230; d < 340; d += 7) {
      ctx.moveTo(d,235);
      ctx.lineTo(d+206,29);
    }
    ctx.stroke();
    ctx.restore();

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = map.ink;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = feature === 'edges' ? 3.2 : 1.7;
    ctx.setLineDash(dashed || !offices ? [4,4] : []);
    ctx.globalAlpha = alpha * .32;
    path(ctx, outline);
    ctx.globalAlpha = alpha;
    const border = clamp(progress * 2.08);
    path(ctx, outline, border * (2 - border));
    ctx.lineWidth = 1.12;
    ctx.setLineDash(dashed ? [3,3] : []);
    const bottomOfComplex = offices ? offices[1] + offices[3] : py + ph;
    map.columns.forEach((x, i) => {
      const top = x > px && x < px + pw ? bottomOfComplex : y0;
      path(ctx, [[x,top],[x,y1]], clamp(progress * 2.5 - i * .095 - .27));
    });
    map.rows.forEach((y, i) => {
      const amount = clamp(progress * 2.5 - i * .105 - .25);
      const end = !offices && y > 100 && y < 170 ? 328 : x1;
      if (y < bottomOfComplex) {
        path(ctx, [[x0,y],[px,y]], amount);
        path(ctx, [[px+pw,y],[end,y]], amount);
      } else {
        path(ctx, [[x0,y],[end,y]], amount);
      }
    });
    if (!offices) path(ctx, [[304,100],[304,170]], clamp(progress * 2 - .5));

    ctx.setLineDash(dashed ? [5,3] : []);
    ctx.globalAlpha = alpha * clamp(progress * 2.1 - .55);
    ctx.fillStyle = feature === 'palace' ? map.light : '#274738';
    ctx.strokeStyle = map.light;
    ctx.lineWidth = feature === 'palace' ? 3 : 1.9;
    ctx.fillRect(...palace);
    ctx.strokeRect(...palace);
    if (offices) ctx.strokeRect(...offices);
    ctx.strokeStyle = feature === 'palace' ? '#375e4e' : map.ink;
    ctx.lineWidth = 1.3;
    ctx.strokeRect(px+pw*.26, py+ph*.29, pw*.48, ph*.43);
    ctx.strokeStyle = map.light;
    ctx.lineWidth = feature === 'avenue' ? 5 : 2;
    if (feature === 'avenue') {
      ctx.shadowColor = map.light;
      ctx.shadowBlur = 10;
    }
    const avenue = clamp(progress * 1.8 - .25);
    const leadingEdge = start + (y1 - start) * (avenue * (2 - avenue));
    path(ctx, [[180,start],[180,leadingEdge]], avenue > 0 ? 1 : 0);
    ctx.shadowBlur = 0;
    ctx.setLineDash([]);
    ctx.fillStyle = map.label;
    for (const y of [start, leadingEdge]) {
      ctx.beginPath();
      ctx.arc(180,y,feature === 'avenue' ? 3.8 : 2.5,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  }

  const wipe = $('overlap-plan');
  function drawPlan(canvas, cities) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const glow = ctx.createRadialGradient(width*.51,height*.46,0,width*.51,height*.46,Math.max(width*.62,height*.65));
    glow.addColorStop(0, '#244a3c');
    glow.addColorStop(1, '#142f2b');
    ctx.fillStyle = glow;
    ctx.fillRect(0,0,width,height);
    const scale = Math.min(width/340,height/250);
    ctx.translate((width-360*scale)/2,(height-250*scale)/2);
    ctx.scale(scale,scale);
    ctx.strokeStyle = '#b2c8a54a';
    ctx.lineWidth = .7;
    ctx.setLineDash([1,5]);
    for (let y=31; y<240; y+=13) path(ctx,[[20,y],[340,y]]);
    ctx.setLineDash([]);
    ctx.strokeStyle = '#e8d5ad';
    ctx.lineWidth = 1.6;
    path(ctx, [[25,64],[25,43],[20,51]]);
    path(ctx, [[25,43],[30,51]]);
    cities.forEach(([map, alpha, dashed]) => drawCity(ctx, map, alpha, dashed));
  }

  function paint() {
    if (overlay) drawPlan(wipe, [[maps[0], Math.sqrt(1 - blend / 100), false], [maps[1], Math.sqrt(blend / 100), true]]);
    else maps.forEach(map => drawPlan(map.canvas, [[map,1,false]]));
  }

  function traceLabel() {
    put('trace-label', drawing ? labels.pause : progress < 1 ? labels.resume : labels.replay);
  }

  function frame(time) {
    if (lastFrame !== undefined) progress = clamp(progress + (time - lastFrame) / 2700);
    lastFrame = time;
    paint();
    if (progress < 1) animation = requestAnimationFrame(frame);
    else {
      drawing = false;
      traceLabel();
    }
  }

  function stopDrawing() {
    cancelAnimationFrame(animation);
    drawing = false;
    traceLabel();
  }

  function startDrawing() {
    lastFrame = undefined;
    drawing = true;
    traceLabel();
    animation = requestAnimationFrame(frame);
  }

  $('trace').addEventListener('click', () => {
    if (drawing) return stopDrawing();
    if (progress >= 1) progress = 0;
    startDrawing();
  });
  reduced.addEventListener('change', () => {
    $('trace').hidden = reduced.matches;
    if (!reduced.matches) return;
    progress = 1;
    stopDrawing();
    paint();
  });

  const blendText = ratio => pair(`Heijō-kyō ${ratio}%`, `平城京 ${ratio}%`);
  function renderAtlasLabels() {
    traceLabel();
    put('feature-note', features[feature]);
    put('blend-value', blendText(blend));
    $('blend').setAttribute('aria-valuetext', Lab.L(blendText(blend)));
  }

  $('compare').addEventListener('click', () => {
    overlay = !overlay;
    $('compare').setAttribute('aria-pressed', overlay);
    $('overlap').hidden = !overlay;
    $('blend-control').hidden = !overlay;
    $('side-by-side').hidden = overlay;
    paint();
  });
  $('blend').addEventListener('input', event => {
    blend = Number(event.target.value);
    put('blend-value', blendText(blend));
    event.target.setAttribute('aria-valuetext', Lab.L(blendText(blend)));
    paint();
  });
  document.querySelectorAll('[data-feature]').forEach(button => {
    button.addEventListener('click', () => {
      feature = button.dataset.feature;
      document.querySelectorAll('[data-feature]').forEach(item => item.setAttribute('aria-pressed', item === button));
      put('feature-note', features[feature]);
      paint();
    });
  });

  let active = 0;
  let zoomed = false;
  let dragged = null;
  const pinned = new Set();
  const pin = $('pin');
  const ledger = $('ledger');
  const range = $('period');
  const forward = path => 'medieval-japan/' + path + '.webp';
  const countText = count => pair(`${count} of 4 collected`, `已收藏 ${count} / 4 件`);
  const stopLabel = era => pair(`${era.name.en}, ${era.year}`, `${era.name.zh}，${era.year}年`);

  function buildStops(parent) {
    return eras.map((era, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'exhibit-button';
      const title = document.createElement('strong');
      const small = document.createElement('small');
      button.append(title, small);
      button.addEventListener('click', () => changeEra(i));
      parent.append(button);
      return { button, title, small, era };
    });
  }

  const dates = buildStops($('period-stops'));
  const cards = buildStops($('ledger-stops'));

  function renderStops() {
    dates.forEach(({button,title,small,era}, i) => {
      button.setAttribute('aria-pressed', i === active);
      title.textContent = Lab.L(era.name);
      small.textContent = era.year;
    });
    cards.forEach(({button,title,small,era}, i) => {
      const collected = pinned.has(i);
      button.dataset.pinned = collected;
      button.dataset.current = i === active;
      title.textContent = collected ? '✓ ' + Lab.L(era.card) : era.year;
      small.textContent = Lab.L(collected ? stopLabel(era) : labels.open);
      button.setAttribute('aria-current', i === active ? 'step' : 'false');
    });
    const collected = pinned.has(active);
    pin.setAttribute('aria-disabled', collected);
    pin.draggable = !collected;
    put('pin-label', collected ? labels.pinned : labels.pin);
    put('pin-title', eras[active].card);
    $('collection-status').classList.toggle('is-complete', pinned.size === eras.length);
    put('collection-status', pinned.size === eras.length ? labels.star : countText(pinned.size));
  }

  function renderZoom() {
    $('object-zoom').setAttribute('aria-pressed', zoomed);
    $('object-frame').classList.toggle('is-zoomed', zoomed);
    put('zoom-label', zoomed ? labels.unzoom : labels.zoom);
  }

  function renderEra() {
    const era = eras[active];
    range.value = active;
    range.setAttribute('aria-valuetext', Lab.L(era.date));
    put('period-value', era.date);
    put('era-label', era.date);
    put('object-title', era.object);
    put('object-date', era.objectDate);
    put('object-clue', era.clue);
    put('object-inference', era.inference);
    put('object-credit', era.credit);
    put('event-title', era.event);
    put('event-story', era.story);
    const image = $('object-image');
    const src = forward(era.image);
    if (image.getAttribute('src') !== src) image.src = src;
    image.alt = Lab.L(era.alt);
    $('object-frame').style.setProperty('--detail-origin', era.focus);
    $('object-commons').href = commons + encodeURIComponent(era.file);
    $('object-source').href = era.source;
    $('object-license').hidden = $('object-license-sep').hidden = !era.license;
    if (era.license) {
      $('object-license').href = cc + era.license + '/';
      $('object-license').textContent = era.license === 'by/4.0' ? 'CC BY 4.0' : 'CC BY-SA 3.0';
    }
    renderZoom();
    renderStops();
  }

  function changeEra(i) {
    if (active === i) return;
    active = i;
    zoomed = false;
    renderEra();
  }

  function capture(i) {
    if (pinned.has(i)) return;
    pinned.add(i);
    renderStops();
  }

  range.addEventListener('input', () => changeEra(Number(range.value)));
  $('object-zoom').addEventListener('click', () => { zoomed = !zoomed; renderZoom(); });
  pin.addEventListener('click', () => capture(active));
  pin.addEventListener('dragstart', event => {
    if (pinned.has(active)) { event.preventDefault(); return; }
    dragged = active;
    event.dataTransfer.setData('text/plain', Lab.L(eras[active].card));
    event.dataTransfer.effectAllowed = 'copy';
  });
  pin.addEventListener('dragend', () => { dragged = null; ledger.classList.remove('is-drop'); });
  ledger.addEventListener('dragover', event => {
    if (dragged === null) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    ledger.classList.add('is-drop');
  });
  ledger.addEventListener('dragleave', event => {
    if (!ledger.contains(event.relatedTarget)) ledger.classList.remove('is-drop');
  });
  ledger.addEventListener('drop', event => {
    if (dragged === null) return;
    event.preventDefault();
    capture(dragged);
    dragged = null;
    ledger.classList.remove('is-drop');
  });

  const dispatch = $('dispatch');
  const dispatchButtons = appointments.map((appointment, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'exhibit-button';
    button.addEventListener('click', () => {
      dispatch.value = index;
      renderRole();
    });
    $('dispatch-stops').append(button);
    return button;
  });
  function renderRole() {
    const selected = Number(dispatch.value);
    const appointment = appointments[selected];
    $('power-diagram').dataset.issuer = appointment.issuer;
    $('warrior-node').classList.toggle('is-active', appointment.issuer === 'warrior');
    $('court-node').classList.toggle('is-active', appointment.issuer === 'court');
    dispatchButtons.forEach((button, index) => {
      button.setAttribute('aria-pressed', selected === index);
      button.textContent = Lab.L(appointments[index].date);
    });
    dispatch.setAttribute('aria-valuetext', Lab.L(appointment.date));
    put('dispatch-value', appointment.date);
    put('power-action', appointment.action);
    put('power-recipient', appointment.recipient);
    put('power-story', appointment.story);
  }
  dispatch.addEventListener('input', renderRole);

  const gateZoom = $('gate-zoom');
  const zoomText = value => pair(`${value}% zoom`, `缩放至 ${value}%`);
  function renderGate() {
    const value = Number(gateZoom.value);
    $('gate-image').style.setProperty('--gate-zoom', value / 100);
    gateZoom.setAttribute('aria-valuetext', Lab.L(zoomText(value)));
    put('gate-value', zoomText(value));
  }
  gateZoom.addEventListener('input', renderGate);

  const htmlText = html => {
    const label = document.createElement('div');
    label.innerHTML = html;
    return label.textContent;
  };
  const staticLabels = [...document.querySelectorAll('header [data-zh], header [data-zh-html], main [data-zh], main [data-zh-alt]')]
    .map(el => pair(
      el.dataset.en ?? el.getAttribute('alt') ?? el.textContent,
      el.dataset.zh ?? el.dataset.zhAlt ?? htmlText(el.dataset.zhHtml)
    ));
  const localized = values => values.flatMap(words => ['en','zh'].flatMap(lang =>
    Lab.paragraphClips(words[lang], lang).map(clip => [clip, lang])));
  const exhibitReadings = [
    ...staticLabels,
    ...[...document.querySelectorAll('[data-nav]')].map(el => pair(el.dataset.nav, el.dataset.navZh)),
    ...Object.values(labels), ...Object.values(features),
    ...appointments.flatMap(({date, action, recipient, story}) => [date, action, recipient, story]),
    ...eras.flatMap(era => [era.name, era.date, stopLabel(era), era.object, era.clue,
      era.objectDate, era.inference, era.alt, era.credit, era.event, era.story, era.card]),
    ...Array.from({length:eras.length}, (_, i) => countText(i)),
    ...Array.from({length:101}, (_, i) => blendText(i)),
    ...[100, 125, 150, 175, 200].map(zoomText),
    pair('CC BY 4.0', 'CC BY 4.0'), pair('CC BY-SA 3.0', 'CC BY-SA 3.0'),
    ...eras.map(era => pair(era.year, era.year))
  ];
  Lab.readAll(() => localized(exhibitReadings));
  const quizText = (entry, values) => Object.fromEntries(['en', 'zh'].map(lang =>
    [lang, entry[lang].replace(/\{(\w+)\}/g, (_, key) => values[key])]));
  if (Lab.collectAll) {
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const spoken = text => text.replace(/[\p{Extended_Pictographic}\uFE0F▶]/gu, '').trim();
    Lab.registerPool(() => localized([
      right, nextQ, again,
      ...quiz.flatMap((item, i) => {
        const correct = item.options[item.answer];
        return [item.q, ...item.options, item.explain,
          pair(wrong.en + correct.en, wrong.zh + correct.zh),
          quizText(q, { n: i + 1, t: quiz.length })];
      }),
      ...Array.from({ length: quiz.length + 1 }, (_, s) => quizText(done, { s, t: quiz.length }))
    ].map(({ en, zh }) => pair(spoken(en), spoken(zh)))));
  }

  const quizHost = $('quiz');
  Lab.quiz(quizHost, quiz, { count:quiz.length });
  const question = quizHost.querySelector('.qtext');
  const feedback = quizHost.querySelector('.feedback');
  question.tabIndex = feedback.tabIndex = -1;
  quizHost.querySelector('.explain').id = 'quiz-explanation';
  feedback.setAttribute('aria-describedby', 'quiz-explanation');
  quizHost.addEventListener('click', event => {
    // The shared quiz disables the answer that held focus. Keep keyboard focus in the quiz.
    if (event.target.closest('.opt')) feedback.focus();
    if (event.target.closest('.qnext')) question.focus();
  });

  Lab.onLang(() => {
    renderAtlasLabels();
    renderEra();
    renderRole();
    renderGate();
    const gate = $('gate-image');
    gate.alt = Lab.lang === 'zh' ? gate.dataset.zhAlt : 'The reconstructed red Suzaku Gate at Heijō Palace';
    const footerNote = document.querySelector('.lab-footer > p');
    if (footerNote) footerNote.textContent = Lab.L(labels.textbook);
    for (const [selector, text] of [['.lab-voice', labels.voice], ['.lab-theme', Lab.UI.theme]]) {
      const button = document.querySelector(selector);
      if (button) button.title = Lab.L(text);
      button?.setAttribute('aria-label', Lab.L(text));
    }
  });
  Lab.ready(() => {
    $('trace').hidden = reduced.matches;
    paint();
    new ResizeObserver(paint).observe($('city-plans'));
    if (!reduced.matches) startDrawing();
  });
})();
