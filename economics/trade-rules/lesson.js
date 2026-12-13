(() => {
  'use strict';

  const t = (en, zh) => ({ en, zh });
  const $ = id => document.getElementById(id);
  const many = selector => [...document.querySelectorAll(selector)];
  const show = (id, pair) => { $(id).textContent = Lab.L(pair); };
  const both = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const number = n => n.toLocaleString('en-US');
  const money = cents => (cents / 100).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: cents % 100 ? 2 : 0 });
  const amount = cents => t('$' + money(cents), money(cents) + ' 美元');
  const percent = n => t(n + '%', n + '%');

  const pauseText = t('Pause ships', '暂停货船');
  const playText = t('Play ships', '播放货船动画');
  const curriculum = t('Curriculum enrichment · International trade', '课外拓展 · 国际贸易');

  function harborModel(rate, share) {
    const paid = rate * 100;
    const family = paid * share / 100;
    const shop = Math.round((paid - family) / 2);
    const exporter = paid - family - shop;
    const imports = Math.round(80 - (8 * family + 2 * (shop + exporter)) / 100);
    const local = 20 + Math.floor((80 - imports) / 2);
    const designs = imports >= 70 ? 5 : imports >= 50 ? 4 : 3;
    return { paid, family, shop, exporter, imports, local, designs };
  }

  function harborWords(model, share) {
    const { paid, family, shop, exporter, imports, local, designs } = model;
    return {
      'duty-value': amount(paid),
      'share-value': percent(share),
      'gate-duty': t('$' + money(paid) + ' / toy', '每件 ' + money(paid) + ' 美元'),
      'shelf-price': amount(1200 + family),
      'customs-sentence': t(
        'The importer sends $' + money(paid) + ' to customs for each toy.',
        '进口商每件向海关缴纳 ' + money(paid) + ' 美元。'
      ),
      'family-extra': amount(family),
      'shop-extra': amount(shop),
      'export-extra': amount(exporter),
      imports: t(String(imports), String(imports)),
      local: t(String(local), String(local)),
      designs: t(String(designs), String(designs)),
      revenue: amount(paid * imports),
      'pine-shifts': t(String(Math.floor(imports / 5)), String(Math.floor(imports / 5))),
      'shell-shifts': t(String(Math.floor(local / 5)), String(Math.floor(local / 5)))
    };
  }

  const rcepStep = (en, zh, china, japan, detail) => ({
    year: t(en, zh), number: t('Product categories scheduled for zero duty', '计划实行零关税的税目占比'),
    bars: [china, japan], detail
  });
  const step = (year, en, zh, eventEn, eventZh) => ({
    year: t(String(year), String(year)), number: t(en, zh), detail: t(eventEn, eventZh)
  });

  const agreements = {
    rcep: {
      name: t('Regional Comprehensive Economic Partnership', '区域全面经济伙伴关系协定'),
      intro: t('RCEP began taking effect in 2022. Its tariff cuts vary by product and trading partner.', 'RCEP 从 2022 年起陆续生效。关税怎么降，要看商品和贸易伙伴。'),
      caption: t('The dots mark RCEP’s 15 participating countries.', '圆点标出 RCEP 的 15 个参与国。'),
      members: t('Australia, Brunei, Cambodia, China, Indonesia, Japan, Laos, Malaysia, Myanmar, New Zealand, the Philippines, Singapore, South Korea, Thailand and Vietnam.', '澳大利亚、文莱、柬埔寨、中国、印度尼西亚、日本、老挝、马来西亚、缅甸、新西兰、菲律宾、新加坡、韩国、泰国和越南。'),
      points: [[134,-25],[114.7,4.5],[104.9,12.5],[104,34],[118,-4],[138,37],[102.5,19],[102,4],[96,22],[172,-42],[122,12],[103.85,1.3],[128,36],[100,15],[108,15]],
      steps: [
        rcepStep('2022 · starts', '2022 年 · 开始生效', 25, 57, t('Each bar counts categories in the importing country’s tariff list. One category is called a tariff line.', '每根条形都按进口国关税表里的商品类别计数。一类商品就是一个税目。')),
        rcepStep('By year 11', '到第 11 年', 72, 75, t('Each country’s schedule brings more categories of qualifying imports from its partner to zero duty.', '按各自的减让表，双方从对方进口且符合条件的商品将有更多税目适用零关税。')),
        rcepStep('By year 16', '到第 16 年', 83, 87, t('The share continues to rise as more scheduled cuts take effect.', '更多分期降税措施生效，零关税税目的占比继续上升。')),
        rcepStep('By year 21', '到第 21 年', 86, 88, t('The schedule still leaves some product lines with tariffs. These percentages count categories of goods, regardless of how much is traded.', '减让表仍对部分商品保留关税。这些百分比按税目数计算，与各类货物的贸易额无关。'))
      ]
    },
    usmca: {
      name: t('United States–Mexico–Canada Agreement', '《美国—墨西哥—加拿大协定》'),
      intro: t('USMCA replaced NAFTA in 2020. It carried forward many earlier tariff cuts.', '《美墨加协定》于 2020 年取代《北美自由贸易协定》，延续了先前的许多降税安排。'),
      caption: t('The markers connect Canada, the United States and Mexico.', '标记连起加拿大、美国和墨西哥。'),
      members: t('Canada, Mexico and the United States.', '加拿大、墨西哥、美国。'),
      points: [[-109,57],[-99,39],[-102,23]],
      steps: [
        step(1994, 'Tariffs phase down', '关税分阶段下调', 'NAFTA begins. Members phase out many tariffs over time.', '《北美自由贸易协定》生效，成员逐步取消许多关税。'),
        step(2008, '0% for most qualifying goods', '多数符合条件的商品实行零关税', 'Most NAFTA tariff cuts are complete. Some agricultural exceptions remain in trade with Canada.', '《北美自由贸易协定》的大部分降税已经完成。与加拿大的部分农产品贸易仍有例外。'),
        step(2020, 'Earlier zero rates continue', '延续原有零关税安排', 'USMCA keeps many zero rates and updates rules for products such as cars.', '《美墨加协定》延续了许多零关税安排，并更新了汽车等产品的规则。')
      ]
    },
    eu: {
      name: t('European Union single market', '欧盟单一市场'),
      intro: t('The single market began in 1993. It builds on a customs union and covers more than goods.', '欧洲单一市场于 1993 年启动。它以关税同盟为基础，范围也超出了货物贸易。'),
      caption: t('The cluster marks today’s EU member countries. Several joined after 1993.', '这一簇标记对应现在的欧盟成员国，其中一些在 1993 年之后加入。'),
      members: t('Austria, Belgium, Bulgaria, Croatia, Cyprus, Czechia, Denmark, Estonia, Finland, France, Germany, Greece, Hungary, Ireland, Italy, Latvia, Lithuania, Luxembourg, Malta, the Netherlands, Poland, Portugal, Romania, Slovakia, Slovenia, Spain and Sweden.', '奥地利、比利时、保加利亚、克罗地亚、塞浦路斯、捷克、丹麦、爱沙尼亚、芬兰、法国、德国、希腊、匈牙利、爱尔兰、意大利、拉脱维亚、立陶宛、卢森堡、马耳他、荷兰、波兰、葡萄牙、罗马尼亚、斯洛伐克、斯洛文尼亚、西班牙和瑞典。'),
      points: [[14,47.5],[4.5,50.6],[25,42.8],[16,45.5],[33.2,35],[15.4,49.8],[10,56],[25.5,58.7],[26,64],[2,46],[10,51],[22,39],[19,47],[-8,53],[12.4,43],[25,57],[24,55.4],[6.1,49.8],[14.4,35.9],[5.3,52.2],[19.5,52],[-8,39.5],[25,46],[19.5,48.7],[15,46],[-3.4,40],[16,62]],
      steps: [
        step(1958, 'A plan to remove internal duties', '开始筹划取消内部关税', 'The Treaty of Rome takes effect and sets a path toward a customs union.', '《罗马条约》生效，为建立关税同盟设定了步骤。'),
        step(1968, '0% customs duties within the union', '同盟内部货物贸易实行零关税', 'The original six members remove customs duties between them and share an external tariff.', '最初的六个成员国取消彼此之间的关税，并统一对外关税。'),
        step(1993, 'The single market opens', '单一市场启动', 'Goods, services, people and capital can move more freely within the single market.', '在单一市场内，商品、服务、人员和资本可以更自由地流动。')
      ]
    }
  };

  const evidence = {
    promise: t('The schedule records Shell Island’s promise: its toy tariff will stay at or below 10%.', '承诺表写明：贝壳岛的玩具关税不得超过 10%。'),
    receipt: t('The receipt records what customs actually charged: 18%. Pine Island can bring that evidence to talks.', '完税单上实际征收的税率是 18%。松木岛可以拿着这份证据去磋商。')
  };
  const filed = t('★ Report filed. It records the trial rate and how it compares with the promise.', '★ 报告已归档。报告记录了试行税率以及它与承诺上限的比较结果。');
  function caseReport(rate) {
    const gap = rate - 10;
    if (gap > 0) return t(
      rate + '% exceeds the 10% promise by ' + gap + ' percentage ' + (gap === 1 ? 'point.' : 'points.'),
      rate + '% 高于承诺上限 ' + gap + ' 个百分点。'
    );
    if (gap === 0) return t('10% is exactly at the promised ceiling.', '10% 正好等于承诺上限。');
    return t(rate + '% fits the promise. It’s below the 10% ceiling.', rate + '% 低于 10% 的上限，符合承诺。');
  }

  // Billion current US dollars, both sides combined. WTO Accessions report, 2021, Table 7-1, “World”.
  const world = [10453,10953,11331,11186,11646,13102,12603,13157,15362,18596,21296,24500,28301,31447,25280,
    30742,36781,37176,37938,38074,33297,32259,35734,39398,38309,35447];
  const stories = {
    1995: t('The WTO begins operating. Total recorded goods trade is over $10 trillion.', '世贸组织开始运行。全球记录在案的货物进出口总额已超过 10 万亿美元。'),
    2001: t('China joins the WTO on December 11. It exports about $266 billion in goods that year.', '12 月 11 日，中国加入世贸组织。当年中国货物出口约 2660 亿美元。'),
    2009: t('Goods trade drops sharply around the global financial crisis.', '全球金融危机期间，货物贸易额大幅下降。'),
    2018: t('Goods trade reaches the highest point shown here, at over $39 trillion.', '全球货物贸易额超过 39 万亿美元，达到图中最高点。'),
    2020: t('Trade falls during the first year of the COVID-19 pandemic.', '新冠疫情暴发的第一年，货物贸易额下降。')
  };
  const defaultStory = t('Move the slider one year in either direction to compare nearby values.', '把滑块往前或往后移一年，比较相邻两年的贸易额。');

  function worldValue(year) {
    const total = (world[year - 1995] / 1000).toFixed(2);
    return t('$' + total + ' trillion', total + ' 万亿美元');
  }

  // WTO World Trade Statistical Review 2021, Table A6, goods only.
  const trade = { china: [2591,2056], us: [1432,2408] };
  function tradeWords([exports, imports]) {
    const balance = exports - imports;
    const equation = number(exports) + ' − ' + number(imports) + ' = ' + (balance > 0 ? '+' : '−') + number(Math.abs(balance));
    return {
      'goods-exports': t(number(exports),number(exports)),
      'goods-imports': t(number(imports),number(imports)),
      'balance-equation': t(equation + (balance > 0 ? ' · goods surplus' : ' · goods deficit'), equation + (balance > 0 ? ' · 货物贸易顺差' : ' · 货物贸易逆差'))
    };
  }

  const movies = [
    {
      id: 'HF7wbKXCyxM',
      name: t('Let’s Talk Tariffs', '来聊聊关税'),
      prompt: t('Two experts pass a soccer ball across a line on a road. The line stands in for a border.', '两位专家隔着路面上的一条线传足球。这条线就像一道国境线。'),
      source: 'https://www.wto.org/english/res_e/webcas_e/ltt_e/ltt2_e.htm',
      stream: 'https://www.wto.org/video/2019_letstalk_tariff_e_med.mp4'
    },
    {
      id: 'nuuFfECMt0E',
      name: t('WTO explained', '认识世界贸易组织'),
      prompt: t('Hear Ngozi Okonjo-Iweala, Zhang Xiangchen and other WTO leaders describe their work.', '听恩戈齐·奥孔乔-伊韦阿拉、张向晨等世贸组织负责人介绍组织的工作。'),
      source: 'https://www.wto.org/english/res_e/webcas_e/webcas_grid_e.htm?bookmark=intro&video_type=subject',
      stream: 'https://www.wto.org/video/2024_09_27_wto_explainer_e_hd.mp4'
    }
  ];
  const videoCredit = t('World Trade Organization · English audio', '世界贸易组织 · 英语原声');
  const playVideo = t('Play video', '播放视频');
  const openVideo = t('Watch on YouTube', '在 YouTube 上观看');
  const officialVideo = t('WTO video page', '世贸组织视频页面');
  const videoError = t('The player could not load this video. Open the WTO video page or YouTube below.', '播放器无法加载这段视频。可以打开下方的世贸组织视频页面或 YouTube 链接。');

  const q = (q, options, explain, answer = 0) => ({ q, options, answer, explain });
  const quiz = [
    q(t('Which policy limits imports to 60 toys a week?', '哪项政策把进口玩具限制在每周最多 60 件？'),
      [t('An import quota','进口配额'),t('A tariff on each toy','按件征收的关税'),t('A subsidy for local factories','给本地工厂的补贴')],
      t('A quota sets a maximum quantity. A tariff changes the cost of importing each toy.', '配额直接限制数量。关税则改变每件玩具的进口成本。')),
    q(t('The store asks families for $2 more after a $4 tariff. Who sends the $4 to customs?', '每件玩具征收 4 美元关税，商店把售价提高了 2 美元。谁向海关缴纳这 4 美元？'),
      [t('The family','顾客'),t('The importer','进口商'),t('The local factory','本地工厂')],
      t('The importer pays customs. Families bear part of the cost through a higher shelf price.', '进口商向海关缴税。顾客通过更高的售价承担了一部分成本。'),1),
    q(t('Shell Island pays its factory $2 for every local toy. What is that payment?', '贝壳岛每生产一件本地玩具，政府就给工厂 2 美元。这笔钱叫什么？'),
      [t('Tariff revenue','关税收入'),t('A quota','配额'),t('A subsidy','补贴')],
      t('A subsidy supports a producer or buyer using public resources. Here it helps cover the factory’s costs.', '补贴用公共资源支持生产者或消费者。这里用来分担工厂的生产成本。'),2),
    q(t('A part travels through a member’s port. What decides if it qualifies for the agreement’s lower tariff?', '一个零件途经成员国的港口。什么决定它能否享受协定里的较低税率？'),
      [t('How long the ship waited','货船等了多久'),t('The agreement’s rules of origin','协定的原产地规则'),t('How much the part weighs','零件有多重')],
      t('Rules of origin say where and how goods must be made to qualify. A stop at a port usually isn’t enough.', '原产地规则规定了商品须在哪里、怎样生产才符合条件。光在一个港口停靠通常不够。'),1),
    q(t('The promised tariff ceiling is 10%. Customs charges 18%. How many percentage points above the ceiling is that?', '承诺的关税上限是 10%，海关实际征收 18%。实际税率高出多少？'),
      [t('8 percentage points','8 个百分点'),t('10 percentage points','10 个百分点'),t('28 percentage points','28 个百分点')],
      t('Subtract the promised ceiling from the applied rate: 18 − 10 = 8 percentage points.', '实际税率减去承诺的最高税率：18 − 10 = 8 个百分点。')),
    q(t('What usually happens first in a WTO dispute?', '世贸组织处理争端时，通常先做什么？'),
      [t('A family files a complaint directly','顾客直接提出申诉'),t('Members try to settle it through talks','成员先通过磋商尝试解决'),t('All tariffs immediately fall to zero','所有关税马上降为零')],
      t('Member governments first consult. If talks stall, a panel can review the case.', '成员政府先磋商。谈不拢时，可以请专家组审查争端。'),1),
    q(t('A country exports $90 billion in goods and imports $110 billion. What is its goods balance?', '一国的货物出口额为 900 亿美元，进口额为 1100 亿美元。它的货物贸易差额是多少？'),
      [t('A $200 billion surplus','顺差 2000 亿美元'),t('A $20 billion surplus','顺差 200 亿美元'),t('A $20 billion deficit','逆差 200 亿美元')],
      t('Exports minus imports is 90 − 110 = −20 billion dollars. A negative balance is a deficit.', '出口额减去进口额得到 −200 亿美元。差额为负，就是逆差。'),2),
    q(t('Which trade-off can follow a higher toy tariff in the model?', '模型中的玩具关税提高后，可能出现哪种情况？'),
      [t('More local shifts and a higher price for imported toys','本地工厂班次增加，进口玩具涨价'),t('More imported designs and no cost to anyone','进口款式变多，大家都不用承担成本'),t('Every worker in both countries gains shifts','两国的每位工人都增加班次')],
      t('Local factories can gain orders while families pay more. The results depend on who bears the tariff and how buyers respond.', '本地工厂可能接到更多订单，顾客也可能多付钱。结果取决于谁承担关税以及买家怎么选择。')),
    q(t('World goods trade grew after China joined the WTO. What does the chart establish?', '中国加入世贸组织后，全球货物贸易额总体增长。这张图能说明什么？'),
      [t('Every year set a record','每年都创了新高'),t('Trade value generally rose, with some dips','贸易额总体上升，中间有过回落'),t('One event explains every change','所有变化都能用一个事件解释')],
      t('The chart shows when trade value rose or fell. Explaining why takes more evidence.', '图表显示贸易额何时上升或回落。要解释原因，还需要更多证据。'),1)
  ];

  function canvasChart(canvas, draw) {
    const ctx = canvas.getContext('2d');
    const resize = () => {
      if (!ctx) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(devicePixelRatio || 1,2);
      const pixels = [Math.round(w*scale), Math.round(h*scale)];
      if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
        canvas.width = pixels[0];
        canvas.height = pixels[1];
      }
      ctx.setTransform(scale,0,0,scale,0,0);
      ctx.clearRect(0,0,w,h);
      draw(ctx,w,h);
    };
    new ResizeObserver(resize).observe(canvas);
    return resize;
  }

  const mapRanges = {
    rcep: { lon: 123, lat: 1, span: 135 },
    usmca: { lon: -103, lat: 39, span: 126 },
    eu: { lon: 13, lat: 50, span: 61 }
  };
  const geometry = new Path2D(window.TradeLand);
  function paintMap(ctx, w, h, selected) {
    const { lon, lat, span } = mapRanges[selected];
    const sx = w/span;
    const sy = Math.min(sx,h/(selected === 'rcep' ? 99 : selected === 'usmca' ? 75 : 45));
    const x = value => w/2 + (value-lon)*sx;
    const y = value => h/2 - (value-lat)*sy;
    const texture = ctx.createRadialGradient(w*.56,h*.4,8,w*.56,h*.4,w*.68);
    texture.addColorStop(0,'#285768');
    texture.addColorStop(1,'#112b3d');
    ctx.fillStyle = texture;
    ctx.fillRect(0,0,w,h);
    ctx.save();
    ctx.translate(x(0),y(0));
    ctx.scale(sx,sy);
    ctx.fillStyle = '#507a79';
    ctx.fill(geometry);
    ctx.strokeStyle = '#81a899';
    ctx.lineWidth = .35;
    ctx.stroke(geometry);
    ctx.restore();
    ctx.strokeStyle = '#a5cfc42f';
    ctx.lineWidth = 1;
    ctx.setLineDash([2,5]);
    ctx.beginPath();
    for(let i=-180;i<=180;i+=10) { ctx.moveTo(x(i),0); ctx.lineTo(x(i),h); }
    for(let i=-80;i<=80;i+=10) { ctx.moveTo(0,y(i)); ctx.lineTo(w,y(i)); }
    ctx.stroke();
    const points = agreements[selected].points;
    const [anchorLon,anchorLat] = points[selected === 'rcep' ? 3 : selected === 'usmca' ? 1 : 0];
    ctx.strokeStyle = '#fdd29090';
    ctx.beginPath();
    points.forEach(([px,py]) => {
      ctx.moveTo(x(anchorLon),y(anchorLat));
      ctx.quadraticCurveTo((x(anchorLon)+x(px))/2, (y(anchorLat)+y(py))/2-9, x(px),y(py));
    });
    ctx.stroke();
    ctx.setLineDash([]);
    for(const [px,py] of points) {
      ctx.beginPath();
      ctx.arc(x(px),y(py), selected === 'eu' ? 3.1 : 4.1,0,Math.PI*2);
      ctx.fillStyle = '#ffd48c';
      ctx.fill();
      ctx.strokeStyle = '#192d35';
      ctx.stroke();
    }
  }

  const plotInset = { left: 39, right: 17, top: 14, bottom: 28 };
  function paintTrend(ctx, w, h, year) {
    const x = i => plotInset.left + i * (w-plotInset.left-plotInset.right)/(world.length-1);
    const y = v => h-plotInset.bottom - (v/40000)*(h-plotInset.top-plotInset.bottom);
    const style = getComputedStyle($('trade-trend'));
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = style.getPropertyValue('--ink-2').trim() || '#56757e';
    ctx.strokeStyle = style.getPropertyValue('--line').trim() || '#7b9c9d';
    ctx.textAlign = 'right';
    for (let mark=0; mark<=40000; mark+=10000) {
      const row = y(mark);
      ctx.fillText(String(mark/1000),plotInset.left-8,row);
      ctx.beginPath();
      ctx.moveTo(plotInset.left,row);
      ctx.lineTo(w-plotInset.right,row);
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    for (const date of [1995,2001,2009,2018,2020]) {
      if (date === 2018 && w < 650) continue;
      const tick = x(date-1995);
      ctx.fillText(String(date),Math.min(w-19,tick),h-11);
    }
    ctx.beginPath();
    world.forEach((value,index) => index ? ctx.lineTo(x(index),y(value)) : ctx.moveTo(x(index),y(value)));
    const route = new Path2D();
    world.forEach((value,index) => index ? route.lineTo(x(index),y(value)) : route.moveTo(x(index),y(value)));
    ctx.lineTo(x(world.length-1),y(0));
    ctx.lineTo(x(0),y(0));
    ctx.closePath();
    const fill = ctx.createLinearGradient(0,plotInset.top,0,y(0));
    fill.addColorStop(0,'#3fafa373');
    fill.addColorStop(1,'#3fafa305');
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = style.getPropertyValue('--trade-accent').trim() || '#277d70';
    ctx.lineWidth = 2.7;
    ctx.lineJoin = 'round';
    ctx.stroke(route);
    const idx = year-1995;
    const px = x(idx);
    const py = y(world[idx]);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4,4]);
    ctx.beginPath();
    ctx.moveTo(px,py+6);
    ctx.lineTo(px,y(0));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(px,py,5.5,0,Math.PI*2);
    ctx.fillStyle = '#ffd38b';
    ctx.fill();
    ctx.stroke();
  }

  function createVideo({ id, name, prompt, source, stream }) {
    const card = document.createElement('article');
    card.className = 'trade-video exhibit';
    card.innerHTML = '<button type="button" class="video-cover"><span aria-hidden="true" class="video-icon"></span><span></span></button><h3></h3><p class="video-prompt"></p><small></small><p class="hint" role="status" hidden></p><div class="video-actions"><a></a><a></a></div>';
    const cover = card.querySelector('button');
    const caption = cover.lastElementChild;
    const [link, sourceLink] = card.querySelectorAll('a');
    const player = document.createElement('video');
    player.controls = true;
    player.playsInline = true;
    player.preload = 'none';
    player.tabIndex = 0;
    const status = card.querySelector('[role="status"]');
    link.href = 'https://www.youtube.com/watch?v=' + id;
    sourceLink.href = source;
    player.addEventListener('error', () => {
      status.hidden = false;
      status.textContent = Lab.L(videoError);
    });
    cover.addEventListener('click', () => {
      player.src = stream;
      cover.replaceWith(player);
      player.focus();
      player.play().catch(() => { /* Native controls remain available when autoplay is blocked. */ });
    });
    $('trade-videos').append(card);
    return () => {
      caption.textContent = Lab.L(playVideo);
      cover.setAttribute('aria-label', Lab.L(t('Play ' + name.en, '播放《' + name.zh + '》')));
      card.querySelector('h3').textContent = Lab.L(name);
      card.querySelector('.video-prompt').textContent = Lab.L(prompt);
      card.querySelector('small').textContent = Lab.L(videoCredit);
      link.textContent = Lab.L(openVideo);
      sourceLink.textContent = Lab.L(officialVideo);
      player.setAttribute('aria-label',Lab.L(name));
      status.textContent = status.hidden ? '' : Lab.L(videoError);
    };
  }

  Lab.ready(() => {
    const harbor = TradeHarbor($('harbor-art'));
    const duty = $('duty');
    const share = $('share');
    const agreementTime = $('agreement-time');
    const caseRate = $('case-rate');
    const worldYear = $('trade-year');
    let agreement = 'rcep';
    let documentName = 'promise';
    let economy = 'china';
    let reportFiled = false;
    const savedSteps = { rcep: 0, usmca: 0, eu: 0 };
    const drawMap = canvasChart($('agreement-map'), (ctx,w,h) => paintMap(ctx,w,h,agreement));
    const drawTrend = canvasChart($('trade-trend'), (ctx,w,h) => paintTrend(ctx,w,h,+worldYear.value));
    const videos = movies.map(createVideo);
    const groupLabels = many('[data-zh-label]').map(el => [el, t(el.getAttribute('aria-label'), el.dataset.zhLabel)]);
    const imageDescriptions = many('[data-zh-alt]').map(el => [el, t(el.alt, el.dataset.zhAlt)]);

    function setPressed(selector, key, value) {
      many(selector).forEach(el => el.setAttribute('aria-pressed', String(el.dataset[key] === String(value))));
    }
    function renderHarbor() {
      const model = harborModel(+duty.value,+share.value);
      harbor.setModel(model.imports,+duty.value);
      const words = harborWords(model,+share.value);
      Object.entries(words).forEach(([id,pair]) => show(id,pair));
      duty.setAttribute('aria-valuetext', Lab.L(words['duty-value']));
      share.setAttribute('aria-valuetext', Lab.L(words['share-value']));
      ['family','shop','export'].forEach((name,index) => {
        const value = [model.family,model.shop,model.exporter][index];
        $('split-'+name).style.width = (model.paid ? value / model.paid * 100 : 0) + '%';
      });
    }
    function renderMotion() { show('harbor-motion', harbor.paused ? playText : pauseText); }
    function renderAgreement() {
      const group = agreements[agreement];
      const point = group.steps[savedSteps[agreement]];
      agreementTime.max = group.steps.length-1;
      agreementTime.value = savedSteps[agreement];
      agreementTime.setAttribute('aria-valuetext',Lab.L(point.year));
      setPressed('[data-agreement]','agreement',agreement);
      show('agreement-name',group.name);
      show('agreement-intro',group.intro);
      show('agreement-members',group.members);
      show('map-caption',group.caption);
      show('agreement-year',point.year);
      show('agreement-number',point.number);
      show('agreement-event',point.detail);
      const track = $('agreement-track');
      track.hidden = !point.bars;
      if (point.bars) {
        show('rcep-china',percent(point.bars[0]));
        show('rcep-japan',percent(point.bars[1]));
        track.querySelectorAll('i').forEach((bar, i) => { bar.style.width = point.bars[i] + '%'; });
      }
      drawMap();
    }
    function renderCase() {
      const rate = +caseRate.value;
      setPressed('[data-evidence]','evidence',documentName);
      show('evidence-note',evidence[documentName]);
      show('case-value',percent(rate));
      caseRate.setAttribute('aria-valuetext',Lab.L(percent(rate)));
      show('case-report',caseReport(rate));
      $('case-needle').style.left = rate / +caseRate.max * 100 + '%';
      $('case-report').dataset.over = rate > 10;
      $('case-stamped').textContent = reportFiled ? Lab.L(filed) : '';
    }
    function renderTimeline() {
      const year = +worldYear.value;
      show('trade-year-value',t(String(year),String(year)));
      worldYear.setAttribute('aria-valuetext', year + ' · ' + Lab.L(worldValue(year)));
      show('world-value',worldValue(year));
      show('year-story',stories[year] || defaultStory);
      setPressed('[data-year]','year',year);
      drawTrend();
    }
    function renderBalance() {
      const values = trade[economy];
      setPressed('[data-economy]','economy',economy);
      Object.entries(tradeWords(values)).forEach(([id,pair]) => show(id,pair));
      $('exports-bar').style.width = values[0]/27 + '%';
      $('imports-bar').style.width = values[1]/27 + '%';
    }

    duty.addEventListener('input',renderHarbor);
    share.addEventListener('input',renderHarbor);
    $('harbor-motion').addEventListener('click', () => { harbor.setPaused(!harbor.paused); renderMotion(); });
    harbor.motion.addEventListener('change', () => { harbor.setPaused(harbor.motion.matches); renderMotion(); });
    many('[data-agreement]').forEach(el => el.addEventListener('click', () => { agreement = el.dataset.agreement; renderAgreement(); }));
    agreementTime.addEventListener('input', () => { savedSteps[agreement] = +agreementTime.value; renderAgreement(); });
    many('[data-evidence]').forEach(el => el.addEventListener('click', () => { documentName = el.dataset.evidence; renderCase(); }));
    caseRate.addEventListener('input', () => { reportFiled = false; renderCase(); });
    $('case-stamp').addEventListener('click', () => { reportFiled = true; renderCase(); });
    worldYear.addEventListener('input',renderTimeline);
    many('[data-year]').forEach(el => el.addEventListener('click', () => { worldYear.value = el.dataset.year; renderTimeline(); }));
    $('trade-trend').addEventListener('click', event => {
      const width = event.currentTarget.clientWidth-plotInset.left-plotInset.right;
      const i = Math.round((event.offsetX-plotInset.left)/width*(world.length-1));
      worldYear.value = Math.max(1995,Math.min(2020,1995+i));
      renderTimeline();
    });
    many('[data-economy]').forEach(el => el.addEventListener('click', () => { economy = el.dataset.economy; renderBalance(); }));
    new MutationObserver(drawTrend).observe(document.documentElement,{ attributes:true, attributeFilter:['data-theme'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change',drawTrend);

    Lab.onLang(() => {
      groupLabels.forEach(([el,label]) => el.setAttribute('aria-label',Lab.L(label)));
      imageDescriptions.forEach(([el,label]) => { el.alt = Lab.L(label); });
      document.querySelector('.lab-footer > p').textContent = Lab.L(curriculum);
      renderHarbor();
      renderMotion();
      renderAgreement();
      renderCase();
      renderTimeline();
      renderBalance();
      videos.forEach(render => render());
    });
    const quizHost = $('trade-quiz');
    Lab.quiz(quizHost,quiz,{ count:quiz.length });
    const quizQuestion = quizHost.querySelector('.qtext');
    const quizNext = quizHost.querySelector('.qnext');
    quizQuestion.tabIndex = -1;
    quizHost.querySelector('.feedback').setAttribute('role','status');
    quizHost.querySelector('.explain').id = 'trade-quiz-explanation';
    quizNext.setAttribute('aria-describedby','trade-quiz-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt:disabled')) quizNext.focus();
      if (event.target === quizNext) quizQuestion.focus();
    });

    const plain = text => {
      const scratch = document.createElement('template');
      scratch.innerHTML = text;
      return scratch.content.textContent;
    };
    const staticPairs = many('.trade-hero [data-zh], #trade-lesson [data-zh], #trade-lesson [data-zh-html]').map(el =>
      el.dataset.zhHtml ? t(plain(el.dataset.enHtml ?? el.innerHTML),plain(el.dataset.zhHtml)) : t(el.dataset.en ?? el.textContent,el.dataset.zh)
    );
    const staticNumbers = many('[data-year], .case-document strong, .segmented [data-agreement]:not([data-zh]), .photo small a:not([data-zh])')
      .map(el => t(el.textContent,el.textContent));
    const statePairs = [];
    for (let rate=0; rate<=5; rate++) {
      for (let part=0; part<=100; part+=25) statePairs.push(...Object.values(harborWords(harborModel(rate,part),part)));
    }
    for (let rate=0; rate<=24; rate++) statePairs.push(percent(rate),caseReport(rate));
    for (let year=1995; year<=2020; year++) statePairs.push(t(String(year),String(year)),worldValue(year));
    const axisNumbers = ['0','10','20','30','40'].map(label => t(label,label));
    const readPairs = [
      ...staticPairs, ...staticNumbers, ...axisNumbers, ...statePairs, pauseText, playText, filed, ...Object.values(evidence), ...Object.values(stories), defaultStory,
      ...Object.values(agreements).flatMap(group => [
        group.name, group.intro, group.caption, group.members,
        ...group.steps.flatMap(point => [point.year,point.number,point.detail,...(point.bars || []).map(percent)])
      ]),
      ...Object.values(trade).flatMap(values => Object.values(tradeWords(values))),
      ...movies.flatMap(video => [video.name,video.prompt]), videoCredit, playVideo, openVideo, officialVideo, videoError, curriculum
    ];
    Lab.readAll(() => both(readPairs));
    if (Lab.collectAll) {
      const quizUI = Lab.UI;
      const fill = (pair, key, value) => t(pair.en.replace(key,value),pair.zh.replace(key,value));
      const count = quiz.length;
      const quizLabels = [quizUI.right, quizUI.nextQ, quizUI.again, ...Array.from({length:count+1}, (_,i) => (
        fill(fill(quizUI.done,'{s}',i),'{t}',count)
      )), ...Array.from({length:count}, (_,i) => fill(fill(quizUI.q,'{n}',i+1),'{t}',count))];
      Lab.registerPool(both([...quizLabels, ...quiz.flatMap(item => {
        const answer = item.options[item.answer];
        const feedback = t(quizUI.wrong.en + answer.en, quizUI.wrong.zh + answer.zh);
        return [item.q,...item.options,item.explain,feedback];
      })]));
    }
  });
})();
