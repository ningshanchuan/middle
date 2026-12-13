(() => {
  'use strict';
  const { $, L } = Lab;
  const textBank = [];
  function copy(en, zh) {
    const pair = { en, zh };
    textBank.push(pair);
    return pair;
  }
  document.querySelectorAll('header [data-zh], main [data-zh], header [data-zh-html]').forEach(el => {
    const zh = document.createElement('span');
    zh.innerHTML = el.dataset.zhHtml || el.dataset.zh;
    copy(el.firstChild.textContent.trim(), zh.firstChild.textContent.trim());
    if (el.matches('[data-zh-html]')) copy(el.querySelector('em').textContent, zh.querySelector('em').textContent);
  });
  const photos = [...document.querySelectorAll('[data-alt-zh]')].map(img => [img, copy(img.alt, img.dataset.altZh)]);
  const titlePair = copy('Auctions and Voting: How Rules Change the Winner · Genius Classroom', '拍卖与投票：规则怎样决定赢家 · 天才课堂');
  const description = copy('Count the same 15 ballots under three voting rules to see why each picks a different winner. Try different auction rules on a signed soccer ball and a candy jar.',
    '用三种规则给同样的 15 张选票计票，看看为什么会选出三位不同的赢家。再用签名足球和糖果罐试试几种拍卖规则。');
  const escape = str => String(str).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch]);
  const t = pair => escape(L(pair));
  const lines = (...pairs) => pairs.map(pair => '<p>' + t(pair) + '</p>').join('');
  const reset = copy('Reset', '重置');
  const listen = copy('🔊 Read aloud', '🔊 朗读');
  const valueLabel = copy('Private value', '个人估价');
  const paidLabel = copy('Paid', '支付');
  const gainLabel = copy('Net benefit', '净收益');
  const winnerLabel = copy('Winner', '赢家');
  const roundLabel = copy('Round', '轮次');
  const token = n => ({ en:n + (Math.abs(n) === 1 ? ' token' : ' tokens'), zh:n + ' 枚代币' });
  const votes = n => ({ en:n + (n === 1 ? ' vote' : ' votes'), zh:n + ' 票' });
  const candies = n => ({ en:n + ' candies', zh:n + ' 颗糖' });
  const metric = (label, pair) => '<p><strong>' + t(label) + '</strong> · ' + t(pair) + '</p>';
  const action = (id, pair, { primary = false, pressed } = {}) =>
    '<button type="button" class="btn ' + (primary ? '' : 'ghost') + '" data-action="' + id + '"' +
      (pressed == null ? '' : ' aria-pressed="' + pressed + '"') + '>' + t(pair) + '</button>';
  const actions = (...buttons) => '<div class="av-actions">' + buttons.join('') + '</div>';
  const tools = (canReset = true) => '<div class="av-tools">' + action('listen', listen) + (canReset ? action('reset', reset) : '') + '</div>';
  const stage = (visual, caption) => '<div class="av-stage">' + visual + '<p class="av-caption">' + t(caption) + '</p></div>';
  const panel = (id, title, content) => '<div class="av-panel"><h3 id="' + id + '">' + t(title) + '</h3>' + content + '</div>';
  const result = content => '<div class="av-result">' + content + '</div>';
  const details = (name, title, content) =>
    '<details data-detail="' + name + '"><summary>' + t(title) + '</summary>' + content + '</details>';
  const switcher = (key, choices, selected) =>
    actions(...choices.map((choice, i) => action(key + i, choice.title || choice, { pressed:selected === i })));
  const plain = el => {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('rt,rp,.py,[aria-hidden=true]').forEach(node => node.remove());
    return clone.textContent.trim();
  };
  function render(root, markup, fallback) {
    const focused = root.contains(document.activeElement) ? document.activeElement : null;
    const open = [...root.querySelectorAll('details[open]')].map(el => el.dataset.detail);
    root.innerHTML = markup;
    open.forEach(name => { const detail = root.querySelector('[data-detail="' + name + '"]'); if (detail) detail.open = true; });
    if (!focused) return;
    const target = (focused.id && document.getElementById(focused.id)) ||
      (focused.dataset.action && root.querySelector('[data-action="' + focused.dataset.action + '"]')) ||
      (focused.matches('summary') && root.querySelector('[data-detail="' + focused.parentElement.dataset.detail + '"] summary')) ||
      root.querySelector('[data-action="' + fallback + '"]');
    target?.focus({ preventScroll:true });
  }
  function bind(root, paint, handle, passage) {
    const live = document.createElement('div');
    live.className = 'av-sr';
    live.setAttribute('role', 'status');
    root.after(live);
    const announce = () => {
      const update = root.querySelector('.av-result');
      const price = root.querySelector('.av-readout');
      live.textContent = update ? [...update.querySelectorAll('p')].map(plain).join(' ') : price ? plain(price) : '';
    };
    root.addEventListener('click', event => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      if (button.dataset.action === 'listen') {
        if (Lab.speaking?.()) Lab.stopSpeech();
        else Lab.speak(L(passage()));
        return;
      }
      Lab.stopSpeech();
      handle(button.dataset.action);
      announce();
    });
    root.addEventListener('change', announce);
    Lab.onLang(() => { live.textContent = ''; paint(); });
  }
  const range = (id, title, value, min, max, step = 1) =>
    '<div class="av-range"><label for="' + id + '">' + t(title) + '</label><span id="' + id + 'Out" class="av-range-value">' +
    t(token(value)) + '</span><input id="' + id + '" type="range" min="' + min + '" max="' + max +
    '" step="' + step + '" value="' + value + '" aria-valuetext="' + t(token(value)) + '"></div>';
  function updateRange(input) {
    const value = L(token(+input.value));
    document.getElementById(input.id + 'Out').textContent = value;
    input.setAttribute('aria-valuetext', value);
  }
  function sweep(root, callback) {
    root.addEventListener('input', event => {
      if (!event.target.matches('input[type=range]')) return;
      updateRange(event.target);
      callback(event.target);
    });
  }

  const people = [copy('You', '你'), copy('Maya', '玛雅'), copy('Xiaoyu', '小雨')];
  const lots = [
    { title:copy('Signed soccer ball', '签名足球'), art:'ball', values:[14, 8, 16] },
    { title:copy('Rare panda stamp', '珍藏版熊猫邮票'), art:'stamp', values:[12, 16, 10], icon:'🐼' },
    { title:copy('Science camp pass', '科学营入场券'), art:'seat', values:[16, 10, 14], icon:'🔭' }
  ];
  const modes = [
    { title:copy('English', '英式拍卖'), heading:copy('The price climbs', '价格往上走'),
      rule:copy('Each raise sets a new price. When nobody raises again, the last bidder wins and pays their bid.', '每次加价都会抬高价格。无人再加价时，最后出价的人按自己的出价付款。'),
      caption:copy('The lit marks show the price climbing with each new bid.', '每次加价，亮起的刻度就往上移。') },
    { title:copy('Dutch', '荷兰式拍卖'), heading:copy('The price falls', '价格往下降'),
      rule:copy('The price falls. The first bidder to accept pays that price. Here, each wait lowers it by two tokens.', '价格逐步下降。最先接受报价的人按当时的价格付款。这里每等一轮，价格降两枚。'),
      caption:copy('Watch the marker sweep back as the price drops.', '价格下降时，留意刻度怎样往回走。') },
    { title:copy('First-price sealed bid', '第一价格密封拍卖'), heading:copy('Three sealed offers', '三份密封出价'),
      rule:copy('Bids open together. The highest bidder wins and pays their own bid.', '所有出价同时揭晓。出价最高的人胜出，按自己的出价付款。'),
      caption:copy('The three envelopes open together when you submit your bid.', '提交出价后三个信封同时打开。') }
  ];
  const aText = {
    demo:copy('Play tokens · Maya and Xiaoyu are computer bidders.', '使用游戏代币。玛雅和小雨由电脑模拟。'),
    raise:copy('Raise by 2', '加价 2 枚'), pass:copy('Bow out', '退出竞价'),
    take:copy('Buy at this price', '按此价格拍下'), wait:copy('Lower by 2', '等价格降 2 枚'),
    seal:copy('Submit and open bids', '提交并揭晓出价'), bid:copy('Your sealed bid', '你的密封出价'),
    price:copy('Current price', '当前价格'), sale:copy('Sale price', '成交价'), lead:copy('Leading bidder', '当前领先'),
    hidden:copy('Sealed', '已密封'),
    format:copy('Auction format', '拍卖规则'), item:copy('Item', '拍品'),
    replay:copy('Auction replay', '拍卖回放'), bidAt:copy('Last bid', '最后出价'),
    buyAt:copy('Computer accepts at', '电脑接受的报价'),
    tie:copy('In this game, Maya wins sealed ties first, then Xiaoyu, then you.', '这场游戏中，密封出价相同时，依次优先玛雅、小雨、你。'),
    unpaid:copy('Only the winning bidder pays in these rounds.', '这几种规则中，只有赢家付款。'),
    compare:copy('Your results for this item', '这件拍品的各场结果'),
    again:copy('Replay this format', '重玩这种规则'),
    over:copy('You paid more than your private value. Try a lower limit.', '成交价超过了你的估价。试着把出价上限调低。'),
    star:copy('★ You tried all three formats on the same item.', '★ 你用三种规则拍过同一件物品。')
  };
  const auction = { lot:0, mode:0, outcomes:lots.map(() => new Map()) };
  const auctionRoot = $('#auctionGame');
  function startAuction() {
    Object.assign(auction, { price:auction.mode === 1 ? 22 : 2, bid:10, winner:null, leader:1,
      history:auction.mode === 0 ? [{ bidder:1, price:2 }] : [] });
  }
  function recordBid(bidder, price) {
    Object.assign(auction, { price, leader:bidder });
    auction.history.push({ bidder, price });
  }
  function sellTo(bidder) {
    auction.winner = bidder;
    auction.outcomes[auction.lot].set(auction.mode, { winner:bidder, price:auction.price });
  }
  function nextEnglishBid() {
    return [1, 2].find(i => i !== auction.leader && lots[auction.lot].values[i] >= auction.price + 2);
  }
  const rivalsAt = () => lots[auction.lot].values.slice(1).map(value => value - 4);
  function auctionControls() {
    if (auction.mode === 0) return actions(action('raise', aText.raise, { primary:true }), action('pass', aText.pass));
    if (auction.mode === 1) return actions(action('take', aText.take, { primary:true }), action('wait', aText.wait));
    return range('auctionBid', aText.bid, auction.bid, 2, 22, 2) + actions(action('seal', aText.seal, { primary:true }));
  }
  const ledger = items => '<div class="av-ledger">' + items.join('') + '</div>';
  function auctionReplay() {
    const { winner, price, history, mode, lot } = auction;
    const values = lots[lot].values;
    const lastBids = values.map((_, i) => history.findLast(entry => entry.bidder === i)?.price);
    const table = ledger(people.map((name, i) => {
      const computer = mode === 1 && i > 0;
      const offer = computer ? rivalsAt()[i - 1] : lastBids[i];
      return '<div class="' + (i === winner ? 'av-win' : '') + '">' + lines(name) +
        (i === winner ? '<small>★ ' + t(winnerLabel) + '</small>' : '') +
        metric(valueLabel, token(values[i])) +
        (offer == null ? '' : metric(computer ? aText.buyAt : aText.bidAt, token(offer))) +
        metric(paidLabel, token(i === winner ? price : 0)) + metric(gainLabel, token(i === winner ? values[i] - price : 0)) + '</div>';
    }));
    const steps = mode === 0 ? '<ol class="av-history av-small">' +
      history.map(({ bidder, price }) => '<li>' + t(people[bidder]) + ' · ' + t(token(price)) + '</li>').join('') + '</ol>' : '';
    return result(metric(winnerLabel, people[winner]) + metric(paidLabel, token(price)) +
      metric(gainLabel, token(values[winner] - price)) + (winner === 0 && price > values[0] ? lines(aText.over) : '')) +
      details('auction-ledger', aText.replay, table + steps + lines(aText.unpaid)) +
      actions(action('replay', aText.again, { primary:true }));
  }
  function paintAuction() {
    const { lot, mode, price, winner } = auction;
    const item = lots[lot];
    const oldPrice = +(auctionRoot.querySelector('.av-price-gauge')?.dataset.price ?? price);
    const art = '<div class="av-plinth" aria-hidden="true"><div class="av-object" data-art="' + item.art +
      '"><i></i>' + (item.icon || '') + '</div></div>';
    const offers = mode === 2 ? '<div class="av-offers">' + people.map((name, i) => '<div><span aria-hidden="true">✉</span><b>' + t(name) +
      '</b><span>' + (winner === null ? t(aText.hidden) : t(token(auction.history[i].price))) + '</span></div>').join('') + '</div>' : '';
    const gauge = '<div class="av-price-gauge" aria-hidden="true" style="--last:' + oldPrice / 22 +
      ';--price:' + price / 22 + '" data-price="' + price + '"><i></i></div>';
    const visual = '<h3>' + t(item.title) + '</h3>' + art +
      (mode === 2 ? offers : '<p>' + t(winner === null ? aText.price : aText.sale) + '</p><p class="av-readout">' + t(token(price)) + '</p>' + gauge) +
      (winner !== null ? metric(winnerLabel, people[winner]) : mode === 0 ? metric(aText.lead, people[auction.leader]) : '');
    const rounds = auction.outcomes[lot];
    const compare = rounds.size > 1 ? details('auction-compare', aText.compare, ledger(modes.flatMap((entry, i) => {
      const round = rounds.get(i);
      return round ? ['<div>' + lines(entry.title) + metric(winnerLabel, people[round.winner]) + metric(paidLabel, token(round.price)) + '</div>'] : [];
    }))) : '';
    const selection = '<div class="av-pick"><b>' + t(aText.format) + '</b>' + switcher('mode-', modes, mode) +
      '<b>' + t(aText.item) + '</b>' + switcher('lot-', lots, lot) + '</div>';
    const content = metric(valueLabel, token(item.values[0])) +
      (winner === null ? auctionControls() : auctionReplay()) +
      '<p class="av-small">' + t(modes[mode].rule) + '</p>' + selection +
      (mode === 2 ? '<p class="av-small">' + t(aText.tie) + '</p>' : '') +
      (rounds.size === 3 ? lines(aText.star) : '') + compare + lines(aText.demo) + tools();
    render(auctionRoot, stage(visual, modes[mode].caption) + panel('auctionTitle', modes[mode].heading, content),
      winner === null ? ['raise', 'take', 'seal'][mode] : 'replay');
  }
  function auctionAction(id) {
    if (id.startsWith('mode-') || id.startsWith('lot-')) {
      const [key, index] = id.split('-');
      auction[key] = +index;
      startAuction();
    } else if (id === 'reset' || id === 'replay') startAuction();
    else if (id === 'raise') {
      recordBid(0, auction.price + 2);
      const counter = nextEnglishBid();
      if (counter == null) sellTo(0);
      else recordBid(counter, auction.price + 2);
    } else if (id === 'pass') {
      let counter = nextEnglishBid();
      while (counter != null) {
        recordBid(counter, auction.price + 2);
        counter = nextEnglishBid();
      }
      sellTo(auction.leader);
    } else if (id === 'take') {
      recordBid(0, auction.price);
      sellTo(0);
    } else if (id === 'wait') {
      auction.price -= 2;
      const rival = rivalsAt().findIndex(cutoff => cutoff >= auction.price);
      if (rival !== -1) {
        recordBid(rival + 1, auction.price);
        sellTo(rival + 1);
      }
    } else if (id === 'seal') {
      const bids = [auction.bid, ...rivalsAt()];
      const winner = [1, 2, 0].reduce((best, i) => bids[i] > bids[best] ? i : best);
      auction.history = bids.map((price, bidder) => ({ bidder, price }));
      auction.price = bids[winner];
      sellTo(winner);
    }
    paintAuction();
  }
  sweep(auctionRoot, input => { auction.bid = +input.value; });

  const trueValue = 12;
  const truthText = {
    title:copy('Try a bid in a second-price auction', '试试第二价格拍卖中的出价'),
    caption:copy('The center line is zero. The bars show what you gain or lose.', '中线是零。看条形向哪边伸，判断是赚还是亏。'),
    art:copy('This panda stamp is worth 12 tokens to you.', '这张熊猫邮票在你心里值 12 枚代币。'),
    rival:copy('Highest rival bid', '对手的最高出价'), bid:copy('Your test bid', '你的试验出价'),
    try:copy('Try raising the rival’s bid to 14, then change your own.', '试试把对手出价调到 14 枚，再改变自己的出价。'),
    win:copy('Your test bid wins.', '按试验出价，你赢了。'), lost:copy('Your test bid loses.', '按试验出价，你输了。'),
    tie:copy('The rival wins ties here.', '这里出价相同就由对手胜出。'),
    honest:copy('Bidding 12', '按估价出 12 枚'), tested:copy('With your bid', '按试验出价'),
    low:copy('A low bid missed a stamp you could have bought for less than your value.', '出价低了，错过了本来能以低于估价的价格买到的邮票。'),
    high:copy('A high bid won at a price above your value.', '出价高了。虽然拍到了邮票，成交价却超过了你的估价。'),
    equal:copy('Both bids give the same net benefit at this price.', '在这次试验中，两种出价的净收益相同。'),
    passage:copy('In a second-price auction, the highest bidder wins and pays the second-highest bid. Test your bid against what the stamp is worth to you.',
      '第二价格拍卖中，出价最高的人获胜，按第二高的出价付款。比较试验出价和按估价出价的净收益。')
  };
  const truth = { bid:16, rival:10 };
  const truthRoot = $('#truthGame');
  const benefit = (bid, rival) => bid > rival ? trueValue - rival : 0;
  const sign = n => n > 0 ? '+' : '';
  const signedTokens = n => ({ en:sign(n) + token(n).en, zh:sign(n) + token(n).zh });
  function payoff(title, n) {
    return '<div class="av-payoff"><p><b>' + t(title) + '</b> · ' + t(signedTokens(n)) + '</p>' +
      '<div class="av-balance' + (n < 0 ? ' av-negative' : '') + '" aria-hidden="true"><i style="--gain:' +
      Math.abs(n) / 8 * 50 + '%"></i></div></div>';
  }
  function truthResult() {
    const { bid, rival } = truth;
    const tested = benefit(bid, rival);
    const honest = benefit(trueValue, rival);
    const win = bid > rival;
    return lines(win ? truthText.win : truthText.lost) + metric(paidLabel, token(win ? rival : 0)) +
      (bid === rival ? lines(truthText.tie) : '') + lines(tested === honest ? truthText.equal : win ? truthText.high : truthText.low);
  }
  function paintTruth() {
    const visual = '<div class="av-plinth" aria-hidden="true"><div class="av-object" data-art="stamp">🐼</div></div>' +
      lines(truthText.art) + '<div class="av-thresholds">' +
      payoff(truthText.tested, benefit(truth.bid, truth.rival)) + payoff(truthText.honest, benefit(trueValue, truth.rival)) + '</div>';
    const controls = lines(truthText.try) + range('truthBid', truthText.bid, truth.bid, 4, 20) +
      range('truthRival', truthText.rival, truth.rival, 4, 20) + result(truthResult()) + tools();
    render(truthRoot, stage(visual, truthText.caption) + panel('truthTitle', truthText.title, controls), 'reset');
  }
  sweep(truthRoot, input => {
    truth[input.id === 'truthBid' ? 'bid' : 'rival'] = +input.value;
    const values = [benefit(truth.bid, truth.rival), benefit(trueValue, truth.rival)];
    truthRoot.querySelectorAll('.av-payoff').forEach((box, i) => {
      const n = values[i];
      const bar = box.querySelector('.av-balance');
      box.querySelector('p').innerHTML = '<b>' + t(i === 0 ? truthText.tested : truthText.honest) + '</b> · ' + t(signedTokens(n));
      bar.classList.toggle('av-negative', n < 0);
      bar.firstElementChild.style.setProperty('--gain', Math.abs(n) / 8 * 50 + '%');
    });
    truthRoot.querySelector('.av-result').innerHTML = truthResult();
  });

  const candyCount = 48;
  const jarBids = [48, 42, 54, 48, 36, 48, 54, 42, 60, 48, 54, 42];
  const jarText = {
    title:copy('Adjust the bids for the candy jar', '调整糖果罐拍卖的出价'),
    caption:copy('Each dot is one candy. The strips show which estimate sets the price.', '每个圆点是一颗糖。看出价条找出决定价格的估计。'),
    covered:copy('The label hides the exact candy count.', '罐上的标签挡住了部分糖果。'),
    close:copy('Cover the jar', '遮住糖果罐'), open:copy('Uncover the jar', '揭开糖果罐'),
    try:copy('Add rivals to see a higher bid. Then lower their estimates and your own.', '先增加对手，看看最高出价。再调低对手的估计和自己的出价。'),
    bid:copy('Your bid', '你的出价'), estimate:copy('Change each rival’s bid by', '每位对手的出价变化'),
    high:copy('Highest bid', '最高出价'),
    you:copy('Your bid wins.', '你拍到了糖果罐。'), other:copy('A rival wins.', '一位对手拍到了糖果罐。'),
    tie:copy('Rivals win ties with you.', '你和对手出价相同时，对手赢。'),
    few:copy('3 rivals', '3 位对手'), many:copy('12 rivals', '12 位对手'),
    loss:copy('The winner overpays by', '赢家多付了'),
    gain:copy('The winner gains', '赢家的净收益是'),
    even:copy('The winner pays exactly what the jar is worth.', '成交价恰好等于糖果罐的价值。'),
    rival:copy('Rival', '对手'),
    passage:copy('Each candy is worth one token. The highest guess sets the price. When that guess is too high, the winner overpays.',
      '一颗糖值一枚代币。最高的猜测决定成交价。如果这个猜测偏高，赢家就会多付。')
  };
  const jar = { bid:52, open:true, size:3, shift:0 };
  const jarRoot = $('#jarGame');
  const rivalName = n => ({ en:'Rival ' + n, zh:'对手 ' + n });
  function jarRound() {
    const bids = [jar.bid, ...jarBids.slice(0, jar.size).map(n => n + jar.shift)];
    const price = Math.max(...bids);
    const won = jar.bid > Math.max(...bids.slice(1));
    const verdict = jar.open && (price === candyCount ? lines(jarText.even) :
      metric(price > candyCount ? jarText.loss : jarText.gain, token(Math.abs(price - candyCount))));
    return { bids, price, markup:lines(won ? jarText.you : jarText.other) + metric(jarText.high, token(price)) + (verdict || '') };
  }
  function jarBars({ bids, price }) {
    return bids.map((n, i) => '<div class="av-guess' + (n === price ? ' av-top' : '') + '">' +
      '<span class="av-guess-fill" aria-hidden="true" style="transform:scaleX(' + n / 72 + ')"></span>' +
      '<b>' + t(i ? rivalName(i) : people[0]) + '</b><span>' + n + '</span>' +
      (n === price ? '<span class="av-sr">' + t(jarText.high) + '</span>' : '') + '</div>').join('');
  }
  function paintJar() {
    const round = jarRound();
    const visual = '<div class="av-jar' + (jar.open ? ' open' : '') + '" aria-hidden="true"><div class="av-candies">' +
      '<i></i>'.repeat(candyCount) + '</div><div class="av-jar-mask">?</div></div>' +
      (jar.open ? '<p class="av-readout">' + t(candies(candyCount)) + '</p>' : lines(jarText.covered));
    const content = lines(jarText.try) + switcher('crowd-', [jarText.few, jarText.many], jar.size === 3 ? 0 : 1) +
      range('jarBid', jarText.bid, jar.bid, 30, 70) + range('jarShift', jarText.estimate, jar.shift, -12, 12) +
      result(round.markup) + '<div class="av-guess-grid">' + jarBars(round) + '</div>' + lines(jarText.tie) +
      actions(action('lid', jar.open ? jarText.close : jarText.open)) + tools();
    render(jarRoot, stage(visual, jarText.caption) + panel('jarTitle', jarText.title, content), 'lid');
  }
  sweep(jarRoot, input => {
    jar[input.id === 'jarBid' ? 'bid' : 'shift'] = +input.value;
    const round = jarRound();
    jarRoot.querySelector('.av-result').innerHTML = round.markup;
    jarRoot.querySelectorAll('.av-guess').forEach((box, i) => {
      const n = round.bids[i];
      box.classList.toggle('av-top', n === round.price);
      box.firstElementChild.style.transform = 'scaleX(' + n / 72 + ')';
      box.children[2].textContent = n;
      box.querySelector('.av-sr')?.remove();
      if (n === round.price) box.insertAdjacentHTML('beforeend', '<span class="av-sr">' + t(jarText.high) + '</span>');
    });
  });

  const destinations = [
    { title:copy('Zoo', '动物园'), icon:'🐾' },
    { title:copy('Museum', '博物馆'), icon:'🏛️' },
    { title:copy('Beach', '海滩'), icon:'🏖️' },
    { title:copy('Science center', '科技馆'), icon:'🔬' }
  ];
  const groups = [
    [6, [0, 1, 2, 3]], [4, [1, 2, 0, 3]], [3, [2, 1, 3, 0]], [2, [3, 2, 1, 0]]
  ];
  const ballots = groups.flatMap(([size, ranking]) => Array.from({ length:size }, () => ranking));
  const symbol = id => '<span aria-hidden="true">' + destinations[id].icon + '</span> ' + t(destinations[id].title);
  const voteText = {
    plural:copy('Most first choices', '首选票最多者胜'),
    runoff:copy('Top-two runoff', '前两名决选'),
    instant:copy('Instant runoff', '即时决选'),
    head:copy('A group outing', '一起去哪里玩'),
    title:copy('Follow every ballot', '跟踪每张选票'),
    caption:copy('Each tile is one ballot. A dashed edge shows one that moved this round.', '每格是一张选票。虚线标出这一轮转移的票。'),
    try:copy('Pick a rule, then move through its rounds. The original rankings stay the same.', '切换计票规则，逐轮看选票怎么走。原来的排序始终一样。'),
    rank:copy('See the original rankings', '查看原始排序'),
    rankFrom:copy('From first choice to last', '从首选到末选'),
    r1:copy('The zoo leads with six. Eight votes are needed for a majority.', '动物园以 6 票领先，至少要拿到 8 票才算过半。'),
    r2:copy('Nobody has eight votes. The zoo and museum go to the final.', '没有地点拿到 8 票，动物园和博物馆进入决选。'),
    r3:copy('In a new vote, five ballots go to the museum based on their original rankings.', '模拟重投时，按原排序有 5 张票改投博物馆。'),
    r4:copy('The science center is last. Its two ballots will move to the beach.', '科技馆排最后。它的两张票将转给海滩。'),
    r5:copy('The beach gets two more votes. The museum is now last.', '海滩多了两票。现在博物馆排最后。'),
    r6:copy('Four museum ballots move to the beach. The beach now has nine votes.', '博物馆的四张票转给海滩。海滩现在有 9 票。'),
    done:copy('★ You followed the same votes to three different winners.', '★ 你用同一批选票数出了三位不同的赢家。'),
    passage:copy('The same 15 ballots give three winners. In instant runoff, a ballot moves to its highest-ranked choice still in the race.',
      '同样的 15 张选票能数出三个赢家。即时决选中，选票会转给还没淘汰、且在该选票上排得最靠前的选项。')
  };
  const votingRules = [
    { title:voteText.plural, notes:[voteText.r1] },
    { title:voteText.runoff, notes:[voteText.r2, voteText.r3] },
    { title:voteText.instant, notes:[voteText.r4, voteText.r5, voteText.r6] }
  ];
  function countRounds(mode) {
    let active = destinations.map((_, i) => i);
    const rounds = [];
    for (;;) {
      const choices = ballots.map(ranking => ranking.find(id => active.includes(id)));
      const totals = destinations.map((_, id) => choices.filter(choice => choice === id).length);
      rounds.push({ choices, totals });
      const ordered = [...active].sort((a, b) => totals[b] - totals[a]);
      if (mode === 0 || totals[ordered[0]] > ballots.length / 2) return { rounds, winner:ordered[0] };
      active = mode === 1 ? ordered.slice(0, 2) : ordered.slice(0, -1);
    }
  }
  const comparisons = votingRules.map((_, i) => countRounds(i));
  const vote = { mode:0, frame:0, seen:new Set([0]) };
  const voteRoot = $('#voteGame');
  const roundName = n => ({ en:'Round ' + n, zh:'第 ' + n + ' 轮' });
  const rankingRows = data => '<ol class="av-history av-small">' + data.map(([size, ranking]) =>
    '<li><strong>' + t(votes(size)) + '</strong> · ' + ranking.map(id => t(destinations[id].title)).join(' → ') + '</li>').join('') + '</ol>';
  function paintVote() {
    const { mode, frame } = vote;
    const { rounds, winner } = comparisons[mode];
    const current = rounds[frame];
    const previous = rounds[frame - 1];
    const finished = frame === rounds.length - 1;
    const crowd = '<div class="av-people" aria-hidden="true">' + current.choices.map((choice, i) =>
      '<span class="av-person' + (previous && previous.choices[i] !== choice ? ' av-moved' : '') + '" data-choice="' +
      choice + '">' + destinations[choice].icon + '</span>').join('') + '</div>';
    const stageVisual = '<h3>' + t(voteText.head) + '</h3>' + crowd + '<p class="av-ballot-key">' +
      destinations.map((_, i) => '<span>' + symbol(i) + '</span>').join(' ') + '</p>';
    const bars = '<div class="av-bars">' + current.totals.map((n, i) =>
      '<p class="av-bar" data-id="' + i + '"><strong>' + symbol(i) + '</strong>' +
      '<span class="av-bar-rail" aria-hidden="true"><i style="width:' + n / ballots.length * 100 + '%"></i></span>' +
      '<span>' + t(votes(n)) + '</span></p>').join('') + '</div>';
    const findings = result(lines(votingRules[mode].notes[frame]) + (finished ? metric(winnerLabel, destinations[winner].title) : ''));
    const controls = lines(voteText.try) + switcher('rule-', votingRules, mode) +
      (rounds.length > 1 ? switcher('round-', rounds.map((_, i) => roundName(i + 1)), frame) : '') +
      bars + findings + details('vote-ranking', voteText.rank, lines(voteText.rankFrom) + rankingRows(groups)) +
      (vote.seen.size === 3 ? lines(voteText.done) : '') + tools();
    render(voteRoot, stage(stageVisual, voteText.caption) + panel('voteTitle', voteText.title, controls), 'rule-0');
  }
  function voteAction(id) {
    if (id === 'reset') Object.assign(vote, { mode:0, frame:0, seen:new Set([0]) });
    else {
      const [key, index] = id.split('-');
      if (key === 'rule') Object.assign(vote, { mode:+index, frame:0 });
      else vote.frame = +index;
      if (vote.frame === comparisons[vote.mode].rounds.length - 1) vote.seen.add(vote.mode);
    }
    paintVote();
  }

  const hero = $('#heroVote');
  const heroText = {
    caption:copy('Each slip is one ballot. Switch rules to see how the same 15 ballots are counted.',
      '每张小纸片是一张选票。切换规则，看看同样的 15 张票分别计给谁。'),
    play:copy('Play demo', '播放演示'), pause:copy('Pause demo', '暂停演示')
  };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const heroState = { mode:0, playing:!reduceMotion.matches, visible:false, clock:null };
  const heroPiles = document.createElement('div');
  heroPiles.className = 'av-piles';
  heroPiles.setAttribute('aria-hidden','true');
  heroPiles.innerHTML = destinations.map(() => '<div class="av-pile"><div class="av-stack"></div></div>').join('');
  const stacks = [...heroPiles.querySelectorAll('.av-stack')];
  const slips = ballots.map(() => {
    const node = document.createElement('i');
    node.className = 'av-slip';
    return node;
  });
  const heroRead = document.createElement('div');
  const heroControls = document.createElement('div');
  const heroStatus = document.createElement('div');
  heroStatus.className = 'av-sr';
  heroStatus.setAttribute('role', 'status');
  hero.append(heroPiles, heroRead, heroControls, heroStatus);
  function paintHero(move = false, arrive = false) {
    const { mode, playing } = heroState;
    const { rounds, winner } = comparisons[mode];
    const { choices, totals } = rounds.at(-1);
    const animate = move && !reduceMotion.matches && heroState.visible;
    const before = animate && slips.map(node => node.getBoundingClientRect());
    slips.forEach((node, i) => {
      node.dataset.choice = choices[i];
      stacks[choices[i]].append(node);
    });
    heroPiles.querySelectorAll('.av-pile').forEach((col, i) => { col.dataset.winner = i === winner; });
    if (animate) slips.forEach((node, i) => {
      node.getAnimations().forEach(animation => animation.cancel());
      const end = node.getBoundingClientRect();
      const x = arrive ? heroPiles.getBoundingClientRect().left + heroPiles.offsetWidth / 2 - end.left : before[i].left - end.left;
      const y = arrive ? -44 : before[i].top - end.top;
      if (x || y) node.animate([{ transform:'translate(' + x + 'px,' + y + 'px) rotate(-8deg)' },
        { transform:'none' }], { duration:650, delay:i * 17, easing:'cubic-bezier(.2,.7,.25,1)', fill:'backwards' });
    });
    heroRead.innerHTML = '<div class="av-pile-labels">' + totals.map((n, i) => '<p>' + symbol(i) +
      '<b>' + t(votes(n)) + '</b></p>').join('') + '</div><div class="av-hero-readout">' + metric(winnerLabel, destinations[winner].title) +
      '</div><p class="av-caption">' + t(heroText.caption) + '</p>';
    if (heroControls.dataset.lang !== Lab.lang) {
      render(heroControls, switcher('hero-', votingRules, mode) + action('hero-play', playing ? heroText.pause : heroText.play), 'hero-0');
      heroControls.dataset.lang = Lab.lang;
    }
    heroControls.querySelectorAll('[aria-pressed]').forEach((button, i) => button.setAttribute('aria-pressed', i === mode));
    const play = heroControls.querySelector('[data-action="hero-play"]');
    if (plain(play) !== L(playing ? heroText.pause : heroText.play)) play.textContent = L(playing ? heroText.pause : heroText.play);
  }
  function scheduleHero() {
    clearInterval(heroState.clock);
    if (heroState.playing && heroState.visible && !document.hidden) {
      heroState.clock = setInterval(() => {
        heroState.mode = (heroState.mode + 1) % votingRules.length;
        paintHero(true);
      }, 4800);
    }
  }
  function stopHero() {
    heroState.playing = false;
    slips.forEach(node => node.getAnimations().forEach(animation => animation.cancel()));
    scheduleHero();
  }
  heroControls.addEventListener('click', event => {
    const id = event.target.closest('button')?.dataset.action;
    if (!id) return;
    if (id === 'hero-play') {
      if (heroState.playing) stopHero();
      else {
        heroState.playing = true;
        heroState.mode = (heroState.mode + 1) % votingRules.length;
      }
    } else {
      stopHero();
      heroState.mode = +id.slice(5);
    }
    paintHero(id !== 'hero-play' || heroState.playing);
    heroStatus.textContent = plain(heroRead.querySelector('.av-hero-readout'));
    scheduleHero();
  });
  reduceMotion.addEventListener('change', event => {
    if (event.matches) { stopHero(); paintHero(); }
  });
  document.addEventListener('visibilitychange', scheduleHero);
  let heroEntered = false;

  const cycleGroups = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const matchups = [[0, 1], [1, 2], [2, 0]];
  const matches = matchups.map(([left, right]) => {
    const majority = cycleGroups.flatMap((ranking, i) => ranking.indexOf(left) < ranking.indexOf(right) ? [i] : []);
    return { left, right, majority };
  });
  const cycleText = {
    title:copy('Follow the majority around the loop', '跟着多数票绕一圈'),
    caption:copy('Every arrow points from the winner to the loser. Each matchup has a 10–5 result.', '箭头从赢家指向输家。每场都是 10 比 5。'),
    try:copy('Select a matchup to see which two groups make its majority.', '选一场对决，看看哪两组凑成多数。'),
    majority:copy('Groups in the majority', '组成多数的两组'),
    passage:copy('Zoo beats museum. Museum beats beach. Beach beats zoo. The groups making up the majority change each time.',
      '动物园胜过博物馆，博物馆胜过海滩，海滩又胜过动物园。每场组成多数的两组都不同。')
  };
  function duelName(left, right) {
    return { en:destinations[left].title.en + ' vs. ' + destinations[right].title.en,
      zh:destinations[left].title.zh + ' 对 ' + destinations[right].title.zh };
  }
  const groupName = i => ({ en:'Group ' + (i + 1), zh:'第 ' + (i + 1) + ' 组' });
  const duelTitles = matches.map(({ left, right }) => duelName(left, right));
  const cycleRoot = $('#cycleGame');
  let cycleIndex = 0;
  function paintCycle() {
    const selected = matches[cycleIndex];
    const cycleDiagram = '<div class="av-cycle-map">' + [0, 1, 2].map(i => '<p class="av-node av-node-' + i + '">' +
      symbol(i) + '</p>').join('') + matches.map(({ majority }, i) =>
      '<div class="av-arrow av-arrow-' + i + (i === cycleIndex ? ' av-active' : '') + '" aria-hidden="true"><i></i><b>' +
      majority.length * 5 + '–' + (3 - majority.length) * 5 + '</b></div>').join('') + '</div>';
    const supporters = '<div class="av-cycle-groups">' + cycleGroups.map((ranking, i) =>
      '<div class="' + (selected.majority.includes(i) ? 'av-support' : '') + '"><p><b>' + t(groupName(i)) + '</b> · ' +
      t(votes(5)) + '</p><p>' + ranking.map(id => t(destinations[id].title)).join(' → ') + '</p></div>').join('') + '</div>';
    const enabled = selected.majority.map(groupName);
    const summary = { en:enabled.map(group => group.en).join(' and '), zh:enabled.map(group => group.zh).join('和') };
    const content = lines(cycleText.try) + switcher('pair-', duelTitles, cycleIndex) +
      result(metric(winnerLabel, destinations[selected.left].title) + metric(cycleText.majority, summary)) + supporters + tools();
    render(cycleRoot, stage(cycleDiagram, cycleText.caption) + panel('cycleTitle', cycleText.title, content), 'pair-0');
  }

  const realWorld = [
    { title:copy('Phone signals', '手机信号'),
      text:copy('The U.S. auctions some licenses for radio frequencies. Phone networks use these frequencies to connect calls.', '美国通过拍卖发放部分无线电频率使用许可。手机网络用这些频率传送通话。'),
      source:copy('U.S. Federal Communications Commission', '美国联邦通信委员会'),
      url:'https://docs.fcc.gov/public/attachments/DOC-411718A1.pdf#page=30' },
    { title:copy('Car plates · Shanghai', '上海的车牌'),
      text:copy('Shanghai uses auctions to allocate some passenger-car license plate quotas. A quota is permission to get a plate.', '上海通过拍卖分配部分客车额度。取得额度后，才能为这辆车申领相应的牌照。'),
      source:copy('City of Shanghai', '上海市人民政府英文网站'),
      url:'https://english.shanghai.gov.cn/en-Transportation/20250703/869716584349445fab91b3baf9655db3.html' },
    { title:copy('Search ads', '搜索广告'),
      text:copy('Google runs auctions to place ads. Bids, ad quality, and other factors decide which ads appear.', '谷歌通过拍卖安排广告。出价、广告质量等因素会影响展示结果。'),
      source:copy('Google Ads Help', '谷歌广告帮助中心'),
      url:'https://support.google.com/google-ads/answer/6366577' },
    { title:copy('Basketball draft', '篮球选秀'),
      text:copy('NBA teams take turns picking players. A lottery helps decide which teams get to choose first.', 'NBA 球队轮流选人。抽签规则影响哪些球队先选。'),
      source:copy('NBA draft rules', 'NBA 选秀规则'),
      url:'https://www.nba.com/news/nba-draft-lottery-explainer' },
    { title:copy('Most votes · UK', '最多票胜出 · 英国'),
      text:copy('In UK House of Commons elections, the candidate with the most votes in each constituency wins.', '在英国议会下院选举中，每个选区票数最多的候选人当选。'),
      source:copy('UK Cabinet Office', '英国内阁办公室'),
      url:'https://www.gov.uk/government/publications/first-past-the-post-and-alternative-vote-explained' },
    { title:copy('Runoff · France', '第二轮决选 · 法国'),
      text:copy('The top two can advance in France’s presidential election if nobody wins over half of valid votes.', '法国总统选举首轮无人获得超过半数的有效票时，得票最多的两位候选人可以进入第二轮。'),
      source:copy('France’s Constitution, Article 7', '法国宪法第 7 条'),
      url:'https://www.elysee.fr/en/french-presidency/constitution-of-4-october-1958#:~:text=Article%207' },
    { title:copy('Ranked ballots · Australia', '排序选票 · 澳大利亚'),
      text:copy('Australian House voters rank candidates. A ballot for an eliminated candidate goes to its next remaining choice.', '澳大利亚众议院选民给候选人排序。候选人被淘汰时，选票转给排序最靠前、仍未出局的人。'),
      source:copy('Australian Electoral Commission', '澳大利亚选举委员会'),
      url:'https://www.aec.gov.au/learn/preferential-voting.htm' }
  ];
  const worldTitle = copy('Auctions, drafts and elections', '现实中的拍卖、选秀和选举');
  const worldRoot = $('#worldGame');
  let worldChoice = 0;
  function paintWorld() {
    const selected = realWorld[worldChoice];
    render(worldRoot, '<h3 id="worldTitle">' + t(worldTitle) + '</h3>' + switcher('world-', realWorld, worldChoice) +
      result(lines(selected.text) + '<a class="av-source" href="' + escape(selected.url) + '" target="_blank" rel="noopener">' +
      t(selected.source) + ' ↗</a>') + tools(false), 'world-0');
  }

  const quiz = [
    {
      q:copy('A flower seller starts high and lowers the price. The first buyer to accept wins. Which auction is this?', '花商先报高价，再逐步降价。先接受报价的人拍下花。这是哪种拍卖？'),
      options:[copy('Dutch auction', '荷兰式拍卖'), copy('English auction', '英式拍卖'), copy('Second-price sealed bid', '第二价格密封拍卖')],
      answer:0, explain:copy('In a Dutch auction, waiting can save tokens. Another buyer can also accept first.', '荷兰式拍卖中，多等一会儿可能省钱，也可能被别人抢先拍下。')
    },
    {
      q:copy('Three shoppers secretly bid 8, 10, and 14 in a first-price auction. Who wins and what do they pay?', '三位买家各自偷偷出价 8、10 和 14 枚。按第一价格密封规则，谁赢？付多少？'),
      options:[copy('The 14-token bidder wins and pays 10.', '出价 14 枚的人赢，付 10 枚。'), copy('The 14-token bidder wins and pays 14.', '出价 14 枚的人赢，付 14 枚。'), copy('The 8-token bidder wins and pays 8.', '出价 8 枚的人赢，付 8 枚。')],
      answer:1, explain:copy('The highest bid wins. First price means that winner pays their own bid of 14.', '出价最高的人获胜。第一价格规则下，赢家按自己报出的 14 枚付款。')
    },
    {
      q:copy('A signed ball is worth 14 tokens to you. You pay 10. What’s your net benefit?', '你觉得签名足球值 14 枚代币，最后花了 10 枚。你的净收益是多少？'),
      options:[copy('4 tokens', '4 枚代币'), copy('10 tokens', '10 枚代币'), copy('14 tokens', '14 枚代币')],
      answer:0, explain:copy('Take the price away from your private value. Four tokens of value remain.', '用你的个人估价减去成交价，净收益就是 4 枚代币。')
    },
    {
      q:copy('Three sealed bids are 16, 12, and 8 tokens. What does the second-price winner pay?', '三份密封出价是 16、12 和 8 枚代币。第二价格拍卖的赢家付多少？'),
      options:[copy('16 tokens', '16 枚代币'), copy('12 tokens', '12 枚代币'), copy('8 tokens', '8 枚代币')],
      answer:1, explain:copy('The 16-token bid wins. The winner pays the second-highest bid, 12.', '出价 16 枚的人胜出，按第二高的出价付 12 枚。')
    },
    {
      q:copy('A stamp is worth 12 tokens to you. A rival bids 14. What happens if you bid 16 in a second-price auction?', '邮票对你值 12 枚代币，对手出价 14 枚。第二价格拍卖中，你出 16 枚会怎样？'),
      options:[copy('Win with a gain of 2', '赢了，净赚 2 枚'), copy('Lose and pay nothing', '输了，不用付钱'), copy('Win but lose 2 tokens in value', '赢了，但净亏 2 枚')],
      answer:2, explain:copy('You win and pay 14. The stamp is worth 12 to you, so you lose two tokens in value.', '你拍到邮票，付了 14 枚。它在你心里只值 12 枚，所以净收益为负 2 枚。')
    },
    {
      q:copy('Bidders guess the number of sweets and bid their guess. What can winning tell you?', '竞买人各自猜糖果数，猜多少就出价多少。拍到糖果罐可能意味着什么？'),
      options:[copy('Your guess was closest to the true count.', '你的猜测最接近实际数量。'), copy('Your guess was highest, so you might have overpaid.', '你猜的数量最高，所以可能多付了。'), copy('Everyone valued each sweet differently.', '每个人对单颗糖的估价不同。')],
      answer:1, explain:copy('When people guess one shared value, the highest guess can be too high. That’s the winner’s curse.', '大家猜同一个价值时，最高的猜测可能偏高，这就是赢家的诅咒。')
    },
    {
      q:copy('First choices total 6, 4, 3, and 2. Which number is a majority?', '四个选项的首选票分别是 6、4、3、2。哪个票数过半？'),
      options:[copy('6 votes', '6 票'), copy('4 votes', '4 票'), copy('None of these', '都没有过半')],
      answer:2, explain:copy('Six is the most. With 15 votes, a majority needs at least eight.', '6 票是最多的。总票数为 15 时，至少要 8 票才过半。')
    },
    {
      q:copy('In ranked choice, your first pick is eliminated. Where does your ballot go next?', '排序选择投票中，你的首选被淘汰。你的票接下来转给谁？'),
      options:[copy('Your highest-ranked choice still in the race', '你排在最前、仍未淘汰的选项'), copy('Whoever is winning so far', '当前领先的选项'), copy('Whoever received the fewest votes', '当前得票最少的选项')],
      answer:0, explain:copy('Counters follow the ranking on your ballot. They skip any choice already eliminated.', '计票时按你填的顺序往下找，跳过已经淘汰的选项。')
    },
    {
      q:copy('Zoo beats Museum. Museum beats Beach. Beach beats Zoo. Does one place beat both others?', '动物园胜过博物馆，博物馆胜过海滩，海滩又胜过动物园。有地点能胜过另外两个吗？'),
      options:[copy('Yes, Zoo wins overall.', '有，动物园总胜出。'), copy('Yes, Beach wins overall.', '有，海滩总胜出。'), copy('No, each place wins once and loses once.', '没有，三个地点都是一胜一负。')],
      answer:2, explain:copy('The matchups form a Condorcet cycle. A different majority can win each matchup.', '对决结果形成孔多塞循环。每场占多数的选民组合可能不同。')
    },
    {
      q:copy('A group wants a fair trip vote. When should it agree on the counting rule?', '一群人想公平地选出旅行地点。什么时候应该商定计票规则？'),
      options:[copy('Before people vote', '大家投票前'), copy('After seeing which place each rule picks', '看完每种规则会选出哪个地点后'), copy('After the trip', '旅行结束后')],
      answer:0, explain:copy('Agreeing up front lets voters know how choices count. Groups can still debate which rule serves them best.', '提前商定能让大家知道选票怎样计算。大家仍可讨论哪种规则最适合这个群体。')
    }
  ];
  const rows = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const join = (left, right, separator = ' · ') => ({ en:left.en + separator + right.en, zh:left.zh + separator + right.zh });
  const numbers = (min, max) => Array.from({ length:max - min + 1 }, (_, i) => i + min);
  const quizCorrect = copy('✅ Correct!', '✅ 答对了！');
  const quizWrong = copy('❌ Not quite. Answer: ', '❌ 不对，正确答案：');
  copy('Next question ▶', '下一题 ▶');
  copy('Play again ↺', '再来一轮 ↺');
  const quizBank = quiz.flatMap(q => [q.q, ...q.options, q.explain, quizCorrect, join(quizWrong, q.options[q.answer], '')]);
  const labelsAndValues = (labels, values) => labels.flatMap(label => values.map(value => join(label, value)));
  const auctionValues = numbers(0, 11).map(n => token(n * 2));
  const auctionNames = labelsAndValues([winnerLabel, aText.lead], people);
  const auctionLedger = labelsAndValues([valueLabel, paidLabel, aText.bidAt, aText.buyAt, ...people], auctionValues);
  const auctionGains = labelsAndValues([gainLabel], numbers(-5, 8).map(n => token(n * 2)));
  const electionTally = comparisons.flatMap(({ rounds }) => rounds.flatMap(({ totals }) =>
    totals.map((n, i) => join(destinations[i].title, votes(n), ' '))));
  const electionWinners = labelsAndValues([winnerLabel], destinations.map(dest => dest.title));
  const rankingText = (lead, order) => join(lead, order.map(id => destinations[id].title).reduce((a, b) => join(a, b, ' → ')));
  const spokenRankings = groups.map(([size, ranking]) => rankingText(votes(size), ranking));
  const matchGroups = matches.map(({ majority }) => {
    const [a, b] = majority.map(groupName);
    return join(cycleText.majority, { en:a.en + ' and ' + b.en, zh:a.zh + '和' + b.zh });
  });
  const truthValues = labelsAndValues([truthText.tested, truthText.honest], numbers(-8, 8).map(signedTokens));
  const counts = numbers(0, 15).map(votes);
  const prices = numbers(-12, 72).map(token);
  const currentMetrics = [
    ...counts, ...prices, ...numbers(1, 3).map(roundName), ...numbers(1, 12).map(rivalName), ...duelTitles,
    ...numbers(0, 2).map(groupName), candies(candyCount), ...auctionNames, ...auctionLedger, ...auctionGains, ...truthValues,
    ...labelsAndValues([paidLabel], numbers(0, 20).map(token)),
    ...labelsAndValues([jarText.high], numbers(42, 72).map(token)),
    ...labelsAndValues([jarText.gain, jarText.loss], numbers(1, 24).map(token)),
    ...electionTally, ...electionWinners, ...spokenRankings, ...matchGroups,
    ...cycleGroups.flatMap((ranking, i) => [join(groupName(i), votes(5)),
      ranking.map(id => destinations[id].title).reduce((a, b) => join(a, b, ' → '))]),
    ...numbers(1, quiz.length).map(n => ({ en:'Question ' + n + ' of ' + quiz.length, zh:'第 ' + n + ' 题 / 共 ' + quiz.length + ' 题' })),
    ...numbers(0, quiz.length).map(n => ({
      en:'Finished! You got ' + n + ' of ' + quiz.length + ' right.', zh:'完成！你答对了 ' + n + ' / ' + quiz.length + ' 题。'
    }))
  ];
  Lab.readAll(() => rows([...textBank, ...currentMetrics]));
  Lab.readAll(() => [...Lab.blockTexts($('.av-hero')), ...Lab.blockTexts($('.av-main'))]);
  if (Lab.collectAll) Lab.registerPool(rows(quizBank));

  const exhibits = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      target.classList.toggle('av-in-view', isIntersecting);
      if (target !== hero) return;
      heroState.visible = isIntersecting;
      if (isIntersecting && !heroEntered) {
        heroEntered = true;
        paintHero(true, true);
      }
      scheduleHero();
    });
  }, { threshold:0.18 });
  Lab.ready(() => {
    Lab.onLang(() => {
      photos.forEach(([img, alt]) => { img.alt = L(alt); });
      document.title = L(titlePair);
      $('meta[name="description"]').content = L(description);
      paintHero();
      heroStatus.textContent = '';
    });
    startAuction();
    bind(auctionRoot, paintAuction, auctionAction, () => modes[auction.mode].rule);
    bind(truthRoot, paintTruth, () => { Object.assign(truth, { bid:16, rival:10 }); paintTruth(); }, () => truthText.passage);
    bind(jarRoot, paintJar, id => {
      if (id === 'reset') Object.assign(jar, { bid:52, open:true, size:3, shift:0 });
      else if (id === 'lid') jar.open = !jar.open;
      else jar.size = id === 'crowd-0' ? 3 : 12;
      paintJar();
    }, () => jarText.passage);
    bind(voteRoot, paintVote, voteAction, () => voteText.passage);
    bind(cycleRoot, paintCycle, id => { cycleIndex = id === 'reset' ? 0 : +id.slice(5); paintCycle(); }, () => cycleText.passage);
    bind(worldRoot, paintWorld, id => { worldChoice = +id.slice(6); paintWorld(); }, () => realWorld[worldChoice].text);
    [hero, auctionRoot, truthRoot, jarRoot, voteRoot, cycleRoot].forEach(el => exhibits.observe(el));

    const quizRoot = $('#quiz');
    Lab.quiz(quizRoot, quiz, { count:quiz.length, pool:quiz });
    $('.feedback', quizRoot).setAttribute('role', 'status');
    $('.qtext', quizRoot).tabIndex = -1;
    quizRoot.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', quizRoot).focus({ preventScroll:true });
      if (event.target.closest('.qnext')) $('.qtext', quizRoot).focus();
    });
  });
})();

