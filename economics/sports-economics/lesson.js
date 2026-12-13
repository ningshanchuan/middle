(() => {
  'use strict';
  const { $, $$ } = Lab;
  const o = (en, zh) => ({ en, zh });
  const num = new Intl.NumberFormat('en-US');
  const number = n => num.format(n);
  const money = n => `$${number(n)}`;
  const usd = (n, lang = Lab.lang) => lang === 'zh' ? `${number(n)} 美元` : money(n);
  const write = (selector, value) => {
    const element = $(selector);
    const text = String(typeof value === 'object' ? Lab.L(value) : value);
    if (element.textContent !== text) element.textContent = text;
  };
  const fill = (pair, values) => Lab.fmt(pair, values);
  const formattedPair = (pair, values) => Object.fromEntries(['en', 'zh'].map(lang => {
    const replacements = values(lang);
    return [lang, pair[lang].replace(/\{(\w+)\}/g, (_, key) => replacements[key])];
  }));

  const attendance = o('{sold} / {cap} sold', '已售 {sold} / {cap} 张');
  const targetOpen = o('Both goals count. Keep an eye on the two totals above.', '两项目标都要达成。留意上方的上座率和低价票数。');
  const targetDone = o('★ Both goals reached!', '★ 两项目标都达成了！');
  const pinEmpty = o('Pin one result, then move a slider to compare.', '先记下一个结果，再拉动滑杆作比较。');
  const pinOther = o('Pinned for a different opponent. Pin again to compare this match.', '记下的是另一场比赛。重新记录即可比较本场数据。');
  const pinCompare = o('Pinned at {prices}. Seats filled: {fill}%. Revenue: {revenue}. Budget tickets: {access}.', '已记录票价 {prices}。上座率 {fill}%。门票收入 {revenue}。已售低价票 {access} 张。');
  const currentMatch = o('{fill}% full. Ticket revenue {revenue}. {access} budget tickets sold.', '上座率 {fill}%。门票收入 {revenue}。已售 {access} 张低价票。');
  const resetNotice = o('Opening prices restored.', '已恢复开场票价。');
  const topNotice = o('Top-earning prices applied for this opponent.', '已应用对阵这支球队时收入最高的票价。');
  const pausePitch = o('Pause match', '暂停动画');
  const playPitch = o('Play match', '播放动画');
  const fixtures = [
    { label: o('Harbor FC', '海港队'), boost: 0 },
    { label: o('Northside FC', '城北队'), boost: 13 },
    { label: o('League champions', '联赛冠军队'), boost: 25 }
  ];
  const tiers = [
    { id: 'upper', groups: 48, min: 5, max: 55, starting: 35, interested: 60, low: 8, swing: 32, rx: 325, ry: 165, color: '#9aebca' },
    { id: 'middle', groups: 36, min: 10, max: 85, starting: 45, interested: 46, low: 16, swing: 52, rx: 281, ry: 139, color: '#ffd680' },
    { id: 'lower', groups: 24, min: 15, max: 120, starting: 85, interested: 31, low: 21, swing: 82, rx: 237, ry: 111, color: '#99c6ff' }
  ];
  const capacity = tiers.reduce((sum, tier) => sum + tier.groups * 10, 0);
  const match = { fixture: 1, prices: tiers.map(tier => tier.starting), pinned: null, notice: null };

  function soldAt(tier, price, boost) {
    let willing = 0;
    for (let i = 0; i < tier.interested; i++) {
      const ceiling = tier.low + boost + tier.swing * i / (tier.interested - 1);
      if (ceiling >= price) willing++;
    }
    return Math.min(tier.groups, willing) * 10;
  }

  function gameResults() {
    const boost = fixtures[match.fixture].boost;
    const sold = tiers.map((tier, i) => soldAt(tier, match.prices[i], boost));
    const total = sold.reduce((sum, seats) => sum + seats, 0);
    return {
      sold, total,
      fill: Math.round(100 * total / capacity),
      revenue: sold.reduce((sum, seats, i) => sum + seats * match.prices[i], 0),
      access: sold.reduce((sum, seats, i) => sum + (match.prices[i] <= 25 ? seats : 0), 0)
    };
  }

  function bestPrice(tier, boost) {
    let best = tier.min;
    let bestRevenue = 0;
    for (let price = tier.min; price <= tier.max; price += 5) {
      const revenue = price * soldAt(tier, price, boost);
      if (revenue > bestRevenue) { best = price; bestRevenue = revenue; }
    }
    return best;
  }

  function stadium(canvas) {
    const ctx = canvas.getContext('2d');
    const backdrop = document.createElement('canvas');
    const base = backdrop.getContext('2d');
    if (!ctx || !base) return { set() {}, renderMotionControl() {} };
    const width = 800, height = 502;
    const centerX = 400, centerY = 250;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const seats = tiers.map((tier, row) => Array.from({ length: tier.groups }, (_, i) => {
      const half = tier.groups / 2;
      const ring = i >= half ? -12 : 7;
      const position = (i % half) / half;
      const angle = position * Math.PI * 2 + (i >= half ? .058 : 0);
      return {
        x: centerX + (tier.rx + ring) * Math.cos(angle),
        y: centerY + (tier.ry + ring * .55) * Math.sin(angle) - (2 - row) * 4,
        rank: (i * 5 + row * 3) % tier.groups,
        level: 0, target: 0
      };
    }));
    const motionToggle = $('#stadium-motion');
    let frame = 0, scale = 1, visible = true, previous = 0, paused = false, playtime = 0;
    const still = () => reduceMotion.matches || paused;
    function renderMotionControl() {
      motionToggle.hidden = reduceMotion.matches;
      motionToggle.textContent = Lab.L(paused ? playPitch : pausePitch);
    }

    function ellipse(context, x, y, rx, ry, color, ring = 0) {
      context.beginPath();
      context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      if (ring) { context.strokeStyle = color; context.lineWidth = ring; context.stroke(); }
      else { context.fillStyle = color; context.fill(); }
    }

    function floodlight(x, y, direction) {
      const glow = base.createRadialGradient(x, y, 3, x, y, 145);
      glow.addColorStop(0, '#d2ffe14f');
      glow.addColorStop(1, '#d2ffe100');
      ellipse(base, x, y, 145, 145, glow);
      const beam = base.createLinearGradient(x, y, x + direction * 180, y + 115);
      beam.addColorStop(0, '#edffe336');
      beam.addColorStop(1, '#edffe300');
      base.beginPath();
      base.moveTo(x, y);
      base.lineTo(x + direction * 259, y + 94);
      base.lineTo(x + direction * 105, y + 214);
      base.closePath();
      base.fillStyle = beam;
      base.fill();
      base.fillStyle = '#7aa49e';
      base.fillRect(x - 2, y + 2, 4, 67);
      base.fillStyle = '#254b53';
      base.fillRect(x - 32, y - 9, 64, 19);
      for (let i = -3; i <= 3; i++) {
        base.fillStyle = '#e6ffde';
        base.fillRect(x + i * 8 - 2, y - 4, 5, 7);
      }
    }

    function pitch(transform) {
      transform.translate(centerX, centerY + 4);
      transform.rotate(-.09);
      transform.transform(1, 0, -.25, .69, 0, 0);
    }

    function stands() {
      base.clearRect(0, 0, width, height);
      const shadow = base.createRadialGradient(centerX, centerY + 40, 125, centerX, centerY + 50, 347);
      shadow.addColorStop(0, '#040f19');
      shadow.addColorStop(1, '#04172100');
      ellipse(base, centerX, centerY + 46, 365, 199, shadow);
      ellipse(base, centerX, centerY + 21, 355, 180, '#0a202a');
      for (let i = 20; i > 0; i -= 5) ellipse(base, centerX, centerY + i, 350, 176, '#305057', 1);
      ellipse(base, centerX, centerY, 350, 176, '#385d62');
      ellipse(base, centerX, centerY, 345, 172, '#223f4b');
      tiers.forEach((tier, i) => {
        const y = centerY - (2 - i) * 4;
        ellipse(base, centerX, y, tier.rx + 18, tier.ry + 11, ['#214852', '#213d47', '#1c4049'][i]);
        ellipse(base, centerX, y, tier.rx + 17, tier.ry + 10, '#5b8385', 2);
        ellipse(base, centerX, y, tier.rx + 2, tier.ry - 1, '#122d37', 2);
      });
      for (let i = 0; i < 12; i++) {
        const a = (i + .5) * Math.PI / 6;
        base.strokeStyle = '#517179';
        base.lineWidth = 2;
        base.beginPath();
        base.moveTo(centerX + 205 * Math.cos(a), centerY + 94 * Math.sin(a));
        base.lineTo(centerX + 345 * Math.cos(a), centerY + 171 * Math.sin(a));
        base.stroke();
      }
      ellipse(base, centerX, centerY, 211, 95, '#122d34');
      ellipse(base, centerX, centerY, 207, 92, '#42746c', 2);
      base.save();
      pitch(base);
      for (let x = -171, i = 0; i < 12; i++, x += 28.5) {
        base.fillStyle = i % 2 ? '#3c9a66' : '#34845b';
        base.fillRect(x, -77, 28.5, 154);
      }
      base.strokeStyle = '#ceface';
      base.lineWidth = 2;
      base.strokeRect(-171, -77, 342, 154);
      base.strokeRect(-171, -43, 57, 86);
      base.strokeRect(114, -43, 57, 86);
      base.strokeRect(-171, -20, 21, 40);
      base.strokeRect(150, -20, 21, 40);
      base.strokeRect(-182, -13, 11, 26);
      base.strokeRect(171, -13, 11, 26);
      base.fillStyle = '#ceface';
      base.fillRect(-1, -77, 2, 154);
      ellipse(base, 0, 0, 25, 25, '#ceface', 2);
      ellipse(base, 0, 0, 2.5, 2.5, '#ceface');
      base.restore();
      floodlight(143, 93, 1);
      floodlight(657, 93, -1);
    }

    function drawSeat(seat, row, elapsed, firstFrame) {
      const blend = still() ? 1 : 1 - Math.exp(-elapsed / (firstFrame ? 290 + seat.rank * 12 : 130));
      seat.level += (seat.target - seat.level) * blend;
      if (Math.abs(seat.target - seat.level) < .002) seat.level = seat.target;
      const color = tiers[row].color;
      const r = 5.1;
      ctx.globalAlpha = .75;
      ctx.fillStyle = '#28424e';
      ctx.strokeStyle = '#8aa4a7';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      if (row === 0) ctx.arc(seat.x, seat.y, r, 0, Math.PI * 2);
      if (row === 1) ctx.rect(seat.x - r, seat.y - r, 2 * r, 2 * r);
      if (row === 2) {
        ctx.moveTo(seat.x, seat.y - r - 1);
        ctx.lineTo(seat.x + r + 1, seat.y);
        ctx.lineTo(seat.x, seat.y + r + 1);
        ctx.lineTo(seat.x - r - 1, seat.y);
        ctx.closePath();
      }
      ctx.fill();
      ctx.stroke();
      if (seat.level > .01) {
        ctx.globalAlpha = seat.level;
        ctx.fillStyle = color;
        ctx.fill();
        ctx.globalAlpha = seat.level * .15;
        ellipse(ctx, seat.x, seat.y, 9, 9, color);
      }
      ctx.globalAlpha = 1;
    }

    function players(time) {
      ctx.save();
      pitch(ctx);
      const positions = [[-122, 0], [-77, -43], [-62, 29], [-26, -19], [28, 35], [11, -35], [63, 26], [70, -32], [128, 2], [30, -15]];
      const route = [[-83, -37], [-39, 17], [37, 31], [83, -19], [153, 0], [67, 35], [-31, 34], [-113, 5]];
      const leg = time / 1.4;
      const index = Math.floor(leg) % route.length;
      const [ax, ay] = route[index];
      const [bx, by] = route[(index + 1) % route.length];
      const progress = leg % 1;
      const ease = progress * progress * (3 - 2 * progress);
      const x = ax + (bx - ax) * ease;
      const y = ay + (by - ay) * ease;
      positions.forEach(([px, py], i) => {
        const shift = Math.sin(time * 1.2 + i * 1.2);
        const dx = px + x * .17 + shift * 8;
        const dy = py + y * .24 + shift * 5;
        ellipse(ctx, dx + 2, dy + 4, 6, 5, '#163f3a');
        ellipse(ctx, dx, dy, 4.5, 6, i % 2 ? '#ffd680' : '#edf9fc');
      });
      ellipse(ctx, x, y, 8, 10, '#f4ffda48');
      ellipse(ctx, x, y, 3.1, 4.2, '#f2ffec');
      ctx.restore();
    }

    function refresh() {
      const displayWidth = Math.max(1, canvas.getBoundingClientRect().width);
      scale = displayWidth * Math.min(2, window.devicePixelRatio || 1) / width;
      canvas.width = backdrop.width = Math.round(width * scale);
      canvas.height = backdrop.height = Math.round(height * scale);
      base.setTransform(scale, 0, 0, scale, 0, 0);
      stands();
      schedule();
    }

    let start;
    function draw(now) {
      frame = 0;
      start ??= now;
      const delta = Math.min(60, now - previous || 16);
      previous = now;
      if (!still()) playtime += delta / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(backdrop, 0, 0);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      seats.forEach((tier, row) => tier.forEach(seat => drawSeat(seat, row, delta, now - start < 1800)));
      players(playtime);
      if (visible && !still()) schedule();
    }

    function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
    if (window.ResizeObserver) new ResizeObserver(refresh).observe(canvas);
    else addEventListener('resize', refresh);
    if (window.IntersectionObserver) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        previous = 0;
        if (visible) schedule();
      }).observe(canvas);
    }
    motionToggle.onclick = () => { paused = !paused; renderMotionControl(); schedule(); };
    reduceMotion.addEventListener?.('change', () => { renderMotionControl(); schedule(); });
    refresh();
    return {
      set(sold) {
        seats.forEach((tier, i) => tier.forEach(seat => { seat.target = Number(seat.rank < sold[i] / 10); }));
        schedule();
      },
      renderMotionControl
    };
  }

  function renderMatch(announce = false) {
    const result = gameResults();
    $('#fixture').value = match.fixture;
    tiers.forEach((tier, i) => {
      const input = $(`#${tier.id}-price`);
      input.value = match.prices[i];
      input.setAttribute('aria-valuetext', usd(match.prices[i]));
      write(`#${tier.id}-value`, usd(match.prices[i]));
      write(`#${tier.id}-sold`, fill(attendance, { sold: number(result.sold[i]), cap: number(tier.groups * 10) }));
    });
    write('#stadium-fixture', fixtures[match.fixture].label);
    write('#stadium-fill', `${result.fill}%`);
    write('#stadium-revenue', money(result.revenue));
    write('#stadium-access', number(result.access));
    const values = { fill: result.fill, access: number(result.access), revenue: usd(result.revenue) };
    const challenge = result.total >= .75 * capacity && result.access >= 400 ? targetDone : targetOpen;
    write('#challenge', challenge);
    if (announce) {
      write('#stadium-status', [fill(currentMatch, values), challenge === targetDone ? Lab.L(targetDone) : ''].filter(Boolean).join(' '));
    }
    $('#price-notice').hidden = !match.notice;
    write('#price-notice', match.notice || '');
    const pinned = match.pinned;
    write('#price-comparison', !pinned ? pinEmpty : pinned.fixture !== match.fixture ? pinOther : fill(pinCompare, {
      prices: pinned.prices.map(price => usd(price)).join(Lab.lang === 'zh' ? '、' : ', '),
      fill: pinned.fill, access: number(pinned.access), revenue: usd(pinned.revenue)
    }));
    crowd.set(result.sold);
    renderClub(result.revenue);
  }

  function renderClub(tickets = gameResults().revenue) {
    const slider = $('#audience');
    const viewers = +slider.value * 1000;
    const media = viewers * .55;
    const sponsor = 4500 + viewers * .12;
    const gear = 3600;
    const values = [tickets, media, sponsor, gear];
    const total = values.reduce((sum, value) => sum + value, 0);
    slider.setAttribute('aria-valuetext', number(viewers));
    write('#audience-value', number(viewers));
    write('#club-total', usd(total));
    $('.broadcast-art').style.setProperty('--signal', .84 + viewers / 320000);
    ['tickets', 'media', 'sponsor', 'gear'].forEach((key, i) => write(`#club-${key}`, usd(values[i])));
    $$('#revenue-bar span').forEach((bar, i) => { bar.style.flexBasis = `${100 * values[i] / total}%`; });
  }

  const choiceMark = '<span aria-hidden="true">✓ </span>';
  const contractTotal = o('$700 million over ten years', '10 年合约，总额 7 亿美元');
  const yearlyPayment = o('{year} · ${pay} million paid', '{year} 年 · 支付 {pay} 万美元');

  function paymentText(year) {
    const millions = year <= 2033 ? 2 : 68;
    return formattedPair(yearlyPayment, lang => ({
      year, pay: millions * (lang === 'zh' ? 100 : 1)
    }));
  }

  function renderContract() {
    const slider = $('#contract-year');
    const year = +slider.value;
    write('#contract-total', contractTotal);
    write('#contract-year-value', year);
    write('#contract-year-pay', paymentText(year));
    slider.setAttribute('aria-valuetext', Lab.L(paymentText(year)));
    $$('#contract-bars span').forEach((bar, i) => bar.classList.toggle('current', i === year - 2024));
  }

  function renderVenue() {
    const slider = $('#venue-split');
    const value = `${slider.value}%`;
    $('#venue-photos').style.setProperty('--split', `${100 - Number(slider.value)}%`);
    slider.setAttribute('aria-valuetext', value);
    write('#venue-split-value', value);
  }

  function choices(host, entries, cls, render, onPick) {
    entries.forEach(({ label }, i) => {
      const button = document.createElement('button');
      button.className = cls;
      button.type = 'button';
      button.onclick = () => onPick(i);
      host.append(button);
    });
    return selected => [...host.children].forEach((button, i) => {
      const active = i === selected;
      button.setAttribute('aria-pressed', String(active));
      button.innerHTML = `${active ? choiceMark : ''}${Lab.L(entries[i].label)}`;
      if (active) render(entries[i]);
    });
  }

  const pay = [
    { label: o('Star contract', '球星合约'), entries: [
      { value: o('$700 million over 10 years', '10 年合约，总额 7 亿美元'), title: o('Shohei Ohtani · US baseball · signed 2023', '大谷翔平 · 美国职棒 · 2023 年签约'),
        detail: o('The Japanese star’s Dodgers deal schedules most payments after the ten playing years.', '日本球星大谷翔平与道奇队签约。大部分款项在十年效力期结束后支付。'),
        source: o('MLB contract breakdown (2023)', '美国职棒大联盟合约解读（2023）'), url: 'https://www.mlb.com/news/shohei-ohtani-dodgers-deal-deferrals-explained' }
    ] },
    { label: o('A typical year', '典型年薪'), entries: [
      { value: o('About ¥19 million a year', '年薪约 1,900 万日元'), title: o('Japanese pro baseball · 2025 survey median', '日本职业棒球 · 2025 年调查中位数'),
        detail: o('The players’ association surveyed eligible rostered members. Line up the salaries from lowest to highest to find the middle, or median.', '日本职业棒球选手会调查了列入正式名单的合资格会员。把年薪按从低到高排列，就能找出正中间的数，也就是中位数。'),
        source: o('Japanese baseball players’ union (2026 report)', '日本职业棒球选手会（2026 年报告）'), url: 'https://jpbpa.net/wp-content/uploads/jpbpa-pdf/26nenpou3.pdf#page=1' },
      { value: o('About ¥49 million a year', '年薪约 4,900 万日元'), title: o('Japanese pro baseball · 2025 survey mean', '日本职业棒球 · 2025 年调查平均数'),
        detail: o('In the same survey, total salary divided by the number of players gives a much higher figure.', '同一份调查中，把薪水总额除以人数，得到的平均数比中位数高得多。'),
        source: o('Japanese baseball players’ union (2025 table)', '日本职业棒球选手会（2025 年表格）'), url: 'https://jpbpa.net/wp-content/uploads/jpbpa-pdf/25nenpou1.pdf#page=1' }
    ] },
    { label: o('League minimums', '联赛底薪'), entries: [
      { value: o('About $66,000 a year', '年薪约 6.6 万美元'), title: o('WNBA · 2025 standard minimum for 0–2 years of service', '美国女子职业篮球联赛 · 2025 年球龄 0 至 2 年的标准底薪'),
        detail: o('The league and the players’ union agreed on a minimum base salary. Some rookie deals used separate rules.', '联赛与球员工会约定了基本工资的下限，也就是底薪。部分新秀合同另有规定。'),
        source: o('WNBA–WNBPA agreement, Article V', 'WNBA 劳资协议第五条'), url: 'https://naaevents.memberclicks.net/assets/Boston/Materials/WNBA-WNBPA-CBA-2020-2027.pdf#page=44' },
      { value: o('$760,000 a year', '年薪 76 万美元'), title: o('MLB · 2025 major-league minimum', '美国职棒大联盟 · 2025 年大联盟底薪'),
        detail: o('This minimum applied to major-league play. The salary rules change across leagues and seasons.', '这是大联盟球员的底薪。不同联赛、不同赛季的工资规则会变化。'),
        source: o('MLB–MLBPA agreement summary (2022)', '美国职棒大联盟劳资协议摘要（2022）'), url: 'https://www.mlb.com/rockies/news/mlb-mlbpa-agree-to-cba' }
    ] }
  ];

  function renderPay(tier) {
    $('#pay-panel').innerHTML = tier.entries.map(entry => `<article class="salary-entry">
      <strong class="salary-amount">${Lab.L(entry.value)}</strong><h3>${Lab.L(entry.title)}</h3>
      <p>${Lab.L(entry.detail)}</p><a href="${entry.url}">${Lab.L(entry.source)}</a></article>`).join('');
  }

  const scope = o('Scope of the figure', '统计口径');
  const ledger = o('What the books show', '账本上的数字');
  const hosts = [
    { label: o('Beijing 2008', '北京 2008'), account: o('Committee’s Olympic account · 2009 audit', '组委会奥运会部分 · 2009 年审计'),
      figure: o('Expected: CN¥20.5 billion in · CN¥19.34 billion out', '预计收入约 205 亿元 · 支出约 193.4 亿元'),
      context: o('The audit also tracked building projects. Competition and training venues accounted for about 19.5 billion yuan in investment.', '审计也跟踪了建设项目。比赛和训练场馆项目总投资约 195 亿元。'),
      legacy: o('The Water Cube first hosted swimming. After its conversion, Beijing could hold indoor curling events there.', '水立方最初举办游泳比赛。改造后，北京可以在这座室内场馆举办冰壶比赛。'),
      source: o('China’s 2009 audit summary', '中国 2009 年审计结果公告'), url: 'https://www.ciia.com.cn/home/download/cndetail.html?id=64375' },
    { label: o('Beijing 2022', '北京 2022'), account: o('Winter Olympics and Paralympics committee · 2023 audit', '冬奥会和冬残奥会组委会决算 · 2023 年审计'),
      figure: o('CN¥15.39 billion in · CN¥15.04 billion out', '收入 153.9 亿元 · 支出 150.4 亿元'),
      context: o('The accounts include temporary venue facilities and event services. Converting the pool still took work and money.', '决算包括临时场馆设施和赛时服务。把泳池改成冰场也要投入人力和资金。'),
      legacy: o('Hou Bencai’s team built a removable structure over the pool. The venue can switch between swimming and ice sports.', '侯本才带领团队在泳池上搭建了可拆卸结构。场馆可以在水上和冰上项目之间切换。'),
      source: o('China’s 2023 audit notice', '中国 2023 年审计公告'), url: 'https://www.audit.gov.cn/n5/n25/c10330599/content.html',
      extra: o('China’s report on the conversion', '国家体育总局场馆改造报道'), extraUrl: 'https://www.sport.gov.cn/n20001280/n20745751/n20767297/c21125629/content.html' },
    { label: o('Los Angeles 1984', '洛杉矶 1984'), account: o('Organizing committee operating result', '组委会运营结余'),
      figure: o('About $233 million surplus', '结余约 2.33 亿美元'),
      context: o('The Games relied on existing venues and sponsorship. The operating surplus is the committee’s result.', '赛事利用现有场馆和商业赞助。这笔结余来自组委会的运营账目。'),
      legacy: o('About 40% of that surplus helped start the LA84 Foundation, which supports youth sports.', '其中约四成用于创立洛杉矶奥运遗产基金会，支持青少年体育。'),
      source: o('LA84 archive on sponsorship and finances', '洛杉矶奥运档案：赞助与收支'), url: 'https://digital.la84.org/digital/api/collection/p17103coll10/id/13584/download#page=2',
      extra: o('LA84 Foundation and youth sports', '洛杉矶奥运遗产基金会与青少年体育'), extraUrl: 'https://www.la84.org/about' },
    { label: o('Los Angeles 2028', '洛杉矶 2028'), account: o('Projected Games budget · 2026 report', '赛事预算预测 · 2026 年报告'),
      figure: o('About $7.26 billion planned', '预算约 72.6 亿美元'),
      context: o('A forecast can change. Existing competition venues still need temporary equipment, staffing, and transport.', '预算预测可能调整。已有场馆仍需临时设备、人员和交通服务。'),
      legacy: o('The venue plan calls for reuse. Its financial result and long-term benefits can be measured after the Games.', '场馆方案重视再利用。赛后才能检验实际收支和长远收益。'),
      source: o('City of Los Angeles annual report filing (2026)', '洛杉矶市政府公布的年报材料（2026）'), url: 'https://cityclerk.lacity.org/onlinedocs/2015/15-0989-S77_misc_09-25-26.pdf',
      extra: o('LA28 venue plan', '洛杉矶奥组委场馆方案'), extraUrl: 'https://la28.org/en/newsroom/la28-updates-venue-plan.html' },
    { label: o('Paris 2024', '巴黎 2024'), account: o('Organizing committee · 2026 French audit update', '组委会账目 · 法国 2026 年审计更新'),
      figure: o('€4.42 billion in expenses · €71 million estimated surplus', '支出约 44.2 亿欧元 · 预计结余 7,100 万欧元'),
      context: o('France’s auditors separately estimated €3.69 billion in public infrastructure spending. The public authorities’ accounts have a wider scope.', '法国审计机构另核算出约 36.9 亿欧元公共基础设施支出。公共部门的账目范围更广。'),
      legacy: o('The former athletes’ village is becoming a neighborhood with homes, schools, and green spaces.', '原奥运村正改建为居民区，设有住宅、学校和绿地。'),
      source: o('French Court of Accounts (2026)', '法国审计法院（2026）'), url: 'https://www.ccomptes.fr/fr/publications/les-jeux-olympiques-et-paralympiques-de-paris-2024-bilan-financier-et-heritage',
      extra: o('French government’s village profile', '法国政府奥运村介绍'), extraUrl: 'https://www.ecologie.gouv.fr/actualites/jop-2024-inauguration-du-village-athletes' }
  ];

  function renderHost(host) {
    $('#host-panel').innerHTML = `<dl class="host-ledger">
      <div><dt>${Lab.L(scope)}</dt><dd>${Lab.L(host.account)}</dd></div>
      <div><dt>${Lab.L(ledger)}</dt><dd>${Lab.L(host.figure)}</dd></div></dl>
      <p>${Lab.L(host.context)}</p><p>${Lab.L(host.legacy)}</p>
      <p><a href="${host.url}">${Lab.L(host.source)}</a>${host.extra ? ` · <a href="${host.extraUrl}">${Lab.L(host.extra)}</a>` : ''}</p>`;
  }

  const roster = [
    { name: o('Maya', '玛雅'), price: 7, long: 84, short: 3 },
    { name: o('Lin', '小林'), price: 4, long: 78, short: 4 },
    { name: o('Noah', '诺亚'), price: 5, long: 62, short: 5 },
    { name: o('Sofia', '索菲娅'), price: 3, long: 68, short: 2 },
    { name: o('Kai', '小凯'), price: 6, long: 80, short: 3 },
    { name: o('Amira', '阿米拉'), price: 2, long: 58, short: 4 }
  ];
  const lineupSpot = o('Spot {spot} · {name}', '第 {spot} 位 · {name}');
  const onLineup = o('In lineup', '已在阵容中');
  const playerStats = o('{cost} credits · {made}/{chances} on base', '{cost} 点 · 上垒 {made}/{chances} 次');
  const lineCost = o('{spent} / {budget} credits', '{spent} / {budget} 点');
  const activeSpot = o('Editing spot {spot}.', '正在调整第 {spot} 位打者。');
  const scoutSwap = o('{name} takes spot {spot}.', '{name}换到第 {spot} 位。');
  const scoutBudget = o('That swap would exceed the budget. Try a cheaper hitter or another spot.', '这个换法会超预算。试试花费更低的球员，或换一个位置。');
  const scoutUndo = o('Previous lineup restored.', '已恢复上一次的阵容。');
  const scoutStar = o('★ Under budget with a season rate of at least 37%.', '★ 花费低于预算，赛季上垒率达到 37%。');
  const team = { players: [0, 2, 5], spot: 0, sample: 'long', message: null, previous: null };
  const budget = 14;
  let playerButtons, slotButtons, choosePay, chooseHost, crowd;
  let selectedPay = 0, selectedHost = 0;

  const playerCost = (players = team.players) => players.reduce((sum, id) => sum + roster[id].price, 0);
  const chancesFor = sample => sample === 'long' ? 200 : 10;
  const projected = (players, sample) => (
    100 * players.reduce((sum, id) => sum + roster[id][sample], 0) / (players.length * chancesFor(sample))
  );
  const playerStatText = (player, sample) => formattedPair(playerStats, () => ({
    cost: player.price, made: player[sample], chances: chancesFor(sample)
  }));

  function renderScout() {
    const cost = playerCost();
    const rate = projected(team.players, team.sample);
    const star = cost < budget && projected(team.players, 'long') >= 37;
    $$('[data-sample]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sample === team.sample)));
    roster.forEach((player, i) => {
      const label = Lab.L(player.name);
      const active = team.players.includes(i);
      playerButtons[i].classList.toggle('in-lineup', active);
      playerButtons[i].innerHTML = `<b>${active ? choiceMark : ''}${label}</b><small>${Lab.L(playerStatText(player, team.sample))}</small>${active ? `<span class="sport-sr">${Lab.L(onLineup)}</span>` : ''}`;
    });
    slotButtons.forEach((button, i) => {
      const player = roster[team.players[i]];
      const spot = fill(lineupSpot, { spot: i + 1, name: Lab.L(player.name) });
      const playerRate = 100 * player[team.sample] / chancesFor(team.sample);
      button.setAttribute('aria-pressed', String(i === team.spot));
      button.innerHTML = `<span>${i === team.spot ? choiceMark : ''}${spot}</span><small>${playerRate}%</small>`;
    });
    write('#scout-cost', fill(lineCost, { spent: cost, budget }));
    write('#scout-rate', `${rate.toFixed(1)}%`);
    $('#scout-meter').style.setProperty('--rate', `${rate}%`);
    $('#scout-undo').setAttribute('aria-disabled', String(!team.previous));
    write('#scout-message', [team.message ? Lab.L(team.message) : fill(activeSpot, { spot: team.spot + 1 }), star ? Lab.L(scoutStar) : ''].filter(Boolean).join(' '));
  }

  function swap(id) {
    team.message = null;
    const currentSpot = team.players.indexOf(id);
    if (currentSpot !== -1) {
      team.spot = currentSpot;
    } else {
      const players = team.players.slice();
      players[team.spot] = id;
      if (playerCost(players) > budget) {
        team.message = scoutBudget;
      } else {
        team.previous = team.players;
        team.players = players;
        team.message = formattedPair(scoutSwap, lang => ({ name: roster[id].name[lang], spot: team.spot + 1 }));
      }
    }
    renderScout();
  }

  function buttonFor(host, cls, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = cls;
    button.onclick = handler;
    host.appendChild(button);
    return button;
  }

  const quiz = [
    { q: o('At the same ticket price, more people want to see the local derby. What changed?', '票价不变，同城对决却让更多人想买票。什么变了？'),
      options: [o('Demand for tickets rose.', '门票需求上升。'), o('The stadium gained seats.', '球场座位增加。'), o('Player salaries fell.', '球员薪水下降。')], answer: 0,
      explain: o('More buyers want tickets at the same price. That is an increase in demand.', '同样的票价有更多人愿意买，说明需求上升。') },
    { q: o('Which price earns more: 100 tickets at $20 or 70 tickets at $35?', '哪种卖法门票收入更高：100 张 20 美元，还是 70 张 35 美元？'),
      options: [o('100 at $20', '100 张，每张 20 美元'), o('70 at $35', '70 张，每张 35 美元'), o('Both earn the same.', '收入相同。')], answer: 1,
      explain: o('Seventy times $35 is $2,450. A hundred times $20 is $2,000.', '70 × 35 = 2,450 美元；100 × 20 = 2,000 美元。') },
    { q: o('A streaming platform pays a league to carry its games. What did it buy?', '视频平台付钱给联赛，取得播出比赛的许可。它买的是什么？'),
      options: [o('Merchandise', '周边商品'), o('Sponsorship', '赞助'), o('Media rights', '转播权')], answer: 2,
      explain: o('Media rights give a broadcaster permission to show the games.', '转播权允许电视台或网络平台播出比赛。') },
    { q: o('Why might several teams offer a rare, world-famous player very high pay?', '为什么多支球队愿意给一位拥有稀缺技能的知名球员开高薪？'),
      options: [o('Rare skills and a large audience can raise the player’s value to teams.', '稀缺技能和大量观众能提高球员对球队的价值。'), o('Adding a star automatically gives the stadium more seats.', '引进球星会自动增加球场座位。'), o('Leagues require all players to earn the same amount.', '联赛要求所有球员工资相同。')], answer: 0,
      explain: o('Few athletes have those skills. Teams can compete for the player using ticket and media income.', '能做到这些的球员很少。球队可以用门票和转播收入争取这位球员。') },
    { q: o('The organizing committee reports a surplus. What would help measure the city’s costs?', '组委会公布了结余。要了解城市的成本，还要看什么？'),
      options: [o('Only how many medals were won.', '只看获得多少枚奖牌。'), o('Public spending on items such as security and transport.', '安保、交通等方面的公共支出。'), o('The highest salary on one team.', '某支球队的最高工资。')], answer: 1,
      explain: o('A host can pay for services and construction outside the organizing committee’s accounts.', '主办城市可能承担未列入组委会账目的服务和建设支出。') },
    { q: o('A city spends money on a venue instead of upgrading its bus network. What is the opportunity cost if buses were its best alternative?', '一座城市把钱花在场馆上。若升级公交是最好的备选方案，机会成本是什么？'),
      options: [o('The tickets that fans buy.', '球迷买的门票。'), o('The number of games played.', '举办的比赛场次。'), o('The benefits of the bus upgrade it gave up.', '放弃升级公交所失去的好处。')], answer: 2,
      explain: o('Opportunity cost is the value of the best alternative forgone.', '机会成本是放弃的最佳备选方案的价值。') },
    { q: o('Noah gets on base 5 in 10 recently and 62 in 200 for the season. What does the larger sample help with?', '诺亚近期 10 次上垒 5 次，整个赛季 200 次上垒 62 次。较大的样本有什么好处？'),
      options: [o('One lucky play has less effect on the rate.', '一次运气好的表现对比率影响更小。'), o('His future rate is guaranteed.', '能保证他未来的上垒率。'), o('Five successes are worth more than 62.', '5 次上垒比 62 次更有价值。')], answer: 0,
      explain: o('One extra success adds 10 percentage points in 10 tries, but only half a point in 200.', '同样多上垒一次，10 次机会时比率提高 10 个百分点，200 次时只提高 0.5 个百分点。') },
    { q: o('In the scout lab, three hitters get equal chances. Their rates are 30%, 36%, and 42%. What is the lineup rate?', '球探实验室里，三人机会相同，上垒率分别是 30%、36%、42%。阵容的预计上垒率是多少？'),
      options: [o('30 percent', '百分之三十'), o('36 percent', '百分之三十六'), o('42 percent', '百分之四十二')], answer: 1,
      explain: o('With equal chances, the average is (30 + 36 + 42) ÷ 3 = 36 percent.', '机会数相同时，平均值是（30 + 36 + 42）÷ 3 = 36%。') }
  ];

  function setLanguage() {
    $$('.host-photo img').forEach(img => {
      img.dataset.altEn ??= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
    renderMatch();
    crowd.renderMotionControl();
    choosePay(selectedPay);
    chooseHost(selectedHost);
    renderScout();
  }

  // Include controls and closed explainers in the recording inventory, alongside Lab's block reader.
  function staticReadPairs() {
    const plain = html => {
      const node = document.createElement('div');
      node.innerHTML = html.replace(/<\/?em>/g, '. ');
      return node.textContent.replace(/🔊/gu, '').trim();
    };
    return $$('.sport [data-zh], .sport [data-zh-html]').map(el => o(
      el.dataset.en ?? (el.dataset.zhHtml ? plain(el.dataset.enHtml ?? el.innerHTML) : el.textContent.trim()),
      el.dataset.zh ?? plain(el.dataset.zhHtml)
    ));
  }

  const readRows = pairs => pairs.flatMap(pair => ['en', 'zh'].map(lang => [pair[lang], lang]));
  const strings = entries => entries.flatMap(entry => Object.values(entry).filter(value => value && value.en && value.zh));
  function readInventory() {
    const matchLines = [attendance, targetOpen, targetDone, pinCompare, currentMatch].map(pair => o(
      pair.en.replace('{fill}', '80').replace('{access}', '480').replace('{revenue}', '$30,000').replace('{sold}', '360').replace('{cap}', '480'),
      pair.zh.replace('{fill}', '80').replace('{access}', '480').replace('{revenue}', '30,000 美元').replace('{sold}', '360').replace('{cap}', '480')
    ));
    const scoutLines = roster.flatMap(player => ['long', 'short'].map(sample => {
      const chances = sample === 'long' ? 200 : 10;
      return o(`${player.name.en}. ${player.price} credits. ${player[sample]} out of ${chances} on base.`,
        `${player.name.zh}。${player.price} 点。${chances} 次机会中上垒 ${player[sample]} 次。`);
    }));
    return readRows([
      ...staticReadPairs(), ...matchLines, ...scoutLines, ...strings(fixtures), ...strings(pay),
      ...pay.flatMap(tier => strings(tier.entries)), ...strings(hosts), scope, ledger,
      pinEmpty, pinOther, pausePitch, playPitch, emptySlot, noProjection, scoutSwap, scoutBudget, scoutSlots, scoutTeam, scoutStar
    ]);
  }

  function listen(section) {
    const host = document.getElementById(section);
    const lang = Lab.lang;
    const parts = $$('h1,h2,h3,figcaption,p:not(.sport-sr),dt,dd,summary,label,output,small,a,select,strong.salary-amount,.revenue-total strong,.scout-score strong', host)
      .filter(el => el.getClientRects().length && !el.closest('[aria-hidden="true"]') && !el.closest('p a,figcaption a'))
      .flatMap(el => {
        if (el.matches('select')) return [el.selectedOptions[0].textContent];
        const units = Lab.readUnits?.(el);
        if (units?.parts.length) return units.parts;
        const copy = el.cloneNode(true);
        copy.querySelectorAll('rt,rp,.py,[aria-hidden="true"]').forEach(node => node.remove());
        return [copy.textContent.replace(/\s+/g, ' ').trim()];
      }).filter(Boolean);
    const read = i => {
      if (i < parts.length) Lab.speak(parts[i], { lang, onend: ok => { if (ok) read(i + 1); } });
    };
    read(0);
  }

  Lab.ready(() => {
    crowd = stadium($('#stadium-art'));
    $('#fixture').onchange = event => { match.fixture = +event.target.value; renderMatch(true); };
    tiers.forEach((tier, i) => {
      const input = $(`#${tier.id}-price`);
      input.oninput = event => { match.prices[i] = +event.target.value; renderMatch(); };
      input.onchange = () => renderMatch(true);
    });
    $('#save-prices').onclick = () => { match.pinned = { ...gameResults(), fixture: match.fixture }; renderMatch(); };
    $('#reset-prices').onclick = () => { match.prices = tiers.map(tier => tier.starting); renderMatch(true); };
    $('#find-peak').onclick = () => {
      match.prices = tiers.map(tier => bestPrice(tier, fixtures[match.fixture].boost));
      renderMatch(true);
      const firstPrice = $('#upper-price');
      firstPrice.focus({ preventScroll: true });
      $('#stadium-art').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    };
    $('#audience').oninput = () => renderClub();
    const signal = $('.broadcast-art');
    const broadcast = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        signal.classList.add('in-view');
        broadcast.disconnect();
      }
    });
    broadcast.observe(signal);
    choosePay = choices($('#pay-tiers'), pay, 'pay-tier', renderPay, i => { selectedPay = i; choosePay(i); });
    chooseHost = choices($('#host-buttons'), hosts, 'sport-button', renderHost, i => { selectedHost = i; chooseHost(i); });
    playerButtons = roster.map((_, i) => buttonFor($('#scout-cards'), 'sport-button scout-card', () => swap(i)));
    slotButtons = [0, 1, 2].map(i => buttonFor($('#lineup'), 'lineup-slot', () => {
      const id = team.players[i];
      swap(id);
      playerButtons[id].focus();
    }));
    $$('[data-sample]').forEach(button => {
      button.onclick = () => { team.sample = button.dataset.sample; team.message = null; renderScout(); };
    });
    $$('[data-listen]').forEach(button => { button.onclick = () => listen(button.dataset.listen); });
    Lab.onLang(setLanguage);
    Lab.quiz($('#sports-quiz'), quiz, { count: quiz.length });
    Lab.readAll?.(readInventory);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
  });
})();
