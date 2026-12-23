(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const readings = [];
  const pair = (en, zh) => {
    const words = {en, zh};
    readings.push(words);
    return words;
  };
  const tr = words => Lab.L(words);
  const put = (id, words) => { $(id).textContent = tr(words); };
  const series = limit => Array.from({length: limit + 1}, (_, i) => i);
  const table = (limit, en, zh) => series(limit).map(i => ({en: en(i), zh: zh(i)}));
  const coinCount = n => `${n} ${n === 1 ? 'coin' : 'coins'}`;
  const coins = table(30, coinCount, n => `${n} 枚硬币`);
  const tokens = table(4, n => `${n} ${n === 1 ? 'token' : 'tokens'}`, n => `${n} 枚筹码`);
  const plants = table(16, n => `${n} ${n === 1 ? 'seedling' : 'seedlings'}`, n => `${n} 株苗`);
  const points = table(18, n => `${n / 2} ${n === 2 ? 'point' : 'points'} for you`, n => `你得 ${n / 2} 分`);
  const keep = table(30, n => `You finish with ${coinCount(n)}.`, n => `你最后有 ${n} 枚硬币。`);
  const partnerKeep = table(30, n => `Your partner keeps ${coinCount(n)} from the delivery.`, n => `搭档从收到的硬币中留下 ${n} 枚。`);
  const percentages = table(100, n => `${n}%`, n => `${n}%`);
  const fractions = series(10).map(total => table(total, n => `${n} of ${total}`, n => `${total} 次中 ${n} 次`));

  const T = {
    preview: pair('Offer on the table', '报价预览'),
    deal: pair('Deal accepted', '成交'),
    noDeal: pair('Deal rejected', '未成交'),
    dealWhy: pair('Both players keep their share.', '两人各自拿走分到的硬币。'),
    noDealWhy: pair('The trays are empty. Both players get zero.', '两个盘子都空了。两人都拿不到硬币。'),
    offerTip: pair('Move the coins freely. Make the offer when you like.', '自由移动硬币，准备好后就提出分法。'),
    receiveTip: pair('Your partner proposed this split. Accept it or give up both shares.', '搭档提出了这个分法。你可以接受，也可以拒绝，让两人都拿不到硬币。'),
    offerCaption: pair('Move the slider to redistribute the coins.', '移动滑块，看硬币在两盘间重新分配。'),
    receiveCaption: pair('Accept to keep the shares. Refuse and both trays empty.', '接受就拿走各自那份。拒绝就清空两盘。'),
    offer: pair('Make the offer', '提出分法'),
    give: pair('Propose a split', '我来分'),
    take: pair('Switch roles', '交换角色'),
    accept: pair('Accept', '接受'),
    refuse: pair('Refuse', '拒绝'),
    another: pair('See another offer', '看下一个报价'),
    mean: pair('Average offer', '平均报价'),
    low: pair('Low offers refused', '小额报价被拒'),
    meanTitle: pair('Average share offered to the other player', '平均分给对方的份额'),
    lowTitle: pair('Refusals of offers worth 20% or less', '占总额 20% 或更少的报价被拒情况'),
    chartSelf: pair('Your exhibit rounds', '你的实验记录'),
    emptyOffers: pair('Make an offer to add a result.', '提出分法后，这里会添加结果。'),
    emptyLow: pair('Answer a low offer to add a result.', '回应一次小额报价后，这里会添加结果。'),
    meanNote: pair('Your bar shows up to ten recent offers you made.', '你的条形图最多记录最近十次由你提出的报价。'),
    lowNote: pair('Your bar shows up to ten recent low offers you answered.', '你的条形图最多记录最近十次由你回应的小额报价。'),
    launch: pair('Send the ferry', '开船'),
    pending: pair('Before sailing', '尚未开船'),
    noBoat: pair('Nothing sailed. You kept all ten coins.', '小船没有出发。十枚硬币都留在你手里。'),
    you: pair('You', '你'),
    ami: pair('Ami', '小米'),
    li: pair('Li', '小李'),
    sam: pair('Sam', '小山'),
    save: pair('Save this round', '记录本轮'),
    updateSaved: pair('Update saved round', '更新本轮记录'),
    nextRound: pair('Start next round', '开始下一轮'),
    saved: pair('Round saved. Your teammates can use it next round.', '本轮已记录。下一轮，队友可以参考这次的表现。'),
    draft: pair('You’re previewing changes. Update the saved round to carry them forward.', '你在预览新设定。更新本轮记录后，下一轮才会用到这些设定。'),
    newRound: pair('New round. The model now uses your saved round.', '新一轮开始。队友现在可以参考你记录的上一轮。'),
    baseline: pair('Same round · Private contributions', '同一轮 · 不公开投入'),
    comparison: pair('Same round · Your selected rule', '同一轮 · 你选择的规则'),
    feeOnly: pair('Includes the 1-point monitoring fee.', '已扣除 1 分核查费。'),
    withFine: pair('Includes the 1-point fee and the 2-point fine.', '已扣除 1 分核查费和 2 分罚分。'),
    videoLanguage: pair('English audio', '英语原声'),
    transcript: pair('Publisher transcript', '发布方的英文文字稿')
  };

  const PROGRAMMED_OFFERS = [1, 4, 2, 6, 5, 0, 3, 8, 7, 9, 10];
  const PUBLISHED = [
    {label: pair('Machiguenga · Peru', '马奇根加人 · 秘鲁'), mean: 26, rejected: 1, total: 10},
    {label: pair('Hadza · large camp, Tanzania', '哈扎人大营地 · 坦桑尼亚'), mean: 40, rejected: 4, total: 5},
    {label: pair('Tsimané · Bolivia', '蒂斯曼人 · 玻利维亚'), mean: 37, rejected: 0, total: 5}
  ];
  const PARTNERS = [
    {name: pair('Lin', '小林'), rule: pair('Lin returns two coins for each one you send.', '你每送出一枚，小林就还两枚。'), rate: 2},
    {name: pair('Jo', '小乔'), rule: pair('Jo returns the amount you sent.', '你送出几枚，小乔就还几枚。'), rate: 1},
    {name: pair('Kai', '小凯'), rule: pair('Kai keeps every coin delivered.', '小凯把收到的硬币全留下了。'), rate: 0}
  ];
  for (const partner of PARTNERS) {
    partner.log = table(10, n => `${partner.name.en}. Sent ${coinCount(n)}. Got back ${coinCount(n * partner.rate)}.`,
      n => `${partner.name.zh}。送出 ${n} 枚硬币，收回 ${n * partner.rate} 枚。`);
  }
  const RULES = [
    {name: pair('Private contributions', '不公开投入'), description: pair('One teammate responds to last round’s total. Another gives zero.', '一位队友参考上一轮的小组总投入。另一位队友总是投入零枚。')},
    {name: pair('Public contributions', '公开投入'), description: pair('One teammate looks at your past contribution. Giving more can raise their next contribution.', '一位队友参考你上一轮的投入。你投得多，对方下一轮可能也会多投。')},
    {name: pair('Peer check-in', '同伴互评'), description: pair('The team shares feedback and plans tasks. One teammate gives more after a larger group effort.', '队友交流感受、分配任务。上一轮全队投得多，一位队友这一轮就会多投。')},
    {name: pair('Fee and fine', '核查费与罚分'), description: pair('Monitoring costs everyone a point. A player who gives zero loses two more points.', '每人扣一分作为核查费。投入为零的玩家再扣两分。')}
  ];

  const freshSplit = () => ({offer: 2, role: 'give', result: null, index: 0, offered: [], low: [], view: 'mean', done: false});
  const freshTrust = () => ({amount: 3, partner: 0, history: [], result: null, done: false});
  const freshProject = () => ({give: 3, rule: 0, earlier: null, saved: null, notice: null, done: false});
  let split = freshSplit();
  let trust = freshTrust();
  let project = freshProject();

  function node(tag, words, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (words) el.textContent = tr(words);
    return el;
  }

  function buttons(id, items) {
    const box = $(id);
    const focused = box.contains(document.activeElement);
    const existing = new Map(Array.from(box.children, child => [child.dataset.choice, child]));
    const ordered = items.map(([key, words, action, style]) => {
      const button = existing.get(key) || node('button');
      button.type = 'button';
      button.dataset.choice = key;
      if (button.textContent !== tr(words)) button.textContent = tr(words);
      button.toggleAttribute('data-primary', style === 'primary');
      if (typeof style === 'boolean') button.setAttribute('aria-pressed', style);
      else button.removeAttribute('aria-pressed');
      button.onclick = action;
      return button;
    });
    if (ordered.length !== box.children.length || ordered.some((button, i) => button !== box.children[i])) {
      const focus = ordered.find(button => button === document.activeElement) || ordered[0];
      box.replaceChildren(...ordered);
      if (focused) focus?.focus({preventScroll: true});
    }
  }

  function progress() {
    $('badge').hidden = !(split.done && trust.done && project.done);
  }

  function range(id, number, label) {
    const input = $(`${id}-range`);
    input.value = number;
    input.setAttribute('aria-valuetext', tr(label));
    put(`${id}-range-value`, label);
  }

  function splitBoard() {
    const proposed = split.role === 'give' ? split.offer : 10 - PROGRAMMED_OFFERS[split.index];
    const refused = split.result === false;
    const you = refused ? 0 : 10 - proposed;
    const them = refused ? 0 : proposed;
    for (const [id, count] of [['split-left', you], ['split-right', them]]) {
      Array.from($(id).children, (coin, i) => coin.classList.toggle('full', i < count));
    }
    put('split-you', coins[you]);
    put('split-them', coins[them]);
    put('split-status', refused ? T.noDeal : split.result ? T.deal : T.preview);
    $('split-scene').dataset.result = refused ? 'refused' : split.result ? 'accepted' : 'open';
    range('split', split.offer, coins[split.offer]);
  }

  function moveCoin(previous, next) {
    const scene = $('split-scene');
    if (previous === next || matchMedia('(prefers-reduced-motion: reduce)').matches || !scene.animate) return;
    const towardPartner = next > previous;
    const from = $(towardPartner ? 'split-left' : 'split-right').children[towardPartner ? 9 - previous : previous - 1];
    const to = $(towardPartner ? 'split-right' : 'split-left').children[towardPartner ? next - 1 : 10 - next - 1];
    const start = from.getBoundingClientRect();
    const end = to.getBoundingClientRect();
    const stage = scene.getBoundingClientRect();
    const coin = node('span', null, 'coin full flying-coin');
    coin.style.cssText = `left:${start.left - stage.left}px;top:${start.top - stage.top}px;width:${start.width}px`;
    coin.setAttribute('aria-hidden', 'true');
    scene.append(coin);
    const dx = end.left - start.left;
    const dy = end.top - start.top;
    const flight = coin.animate([
      {transform: 'translate(0, 0)', opacity: .85},
      {transform: `translate(${dx * .48}px, ${dy * .48 - 24}px)`, opacity: 1},
      {transform: `translate(${dx}px, ${dy}px)`, opacity: 0}
    ], {duration: 310, easing: 'ease-out'});
    flight.onfinish = () => coin.remove();
  }

  function finishSplit(accepted) {
    if (split.role === 'give') split.offered = [...split.offered.slice(-9), split.offer];
    else if (PROGRAMMED_OFFERS[split.index] <= 2) split.low = [...split.low.slice(-9), !accepted];
    split.result = accepted;
    split.done = true;
    renderSplit();
  }

  function renderSplit() {
    const giving = split.role === 'give';
    const newRole = () => {
      split.role = giving ? 'take' : 'give';
      split.result = null;
      renderSplit();
      if (!giving) $('split-range').focus({preventScroll: true});
    };
    put('split-tip', giving ? T.offerTip : T.receiveTip);
    put('split-caption', giving ? T.offerCaption : T.receiveCaption);
    $('split-range-row').hidden = !giving;
    splitBoard();
    let actions;
    if (giving) {
      actions = [['offer', T.offer, () => finishSplit(Math.random() >= ([1, .5, .5, .2, .2][split.offer] ?? 0)), 'primary'],
        ['roles', T.take, newRole]];
    } else if (split.result === null) {
      actions = [['accept', T.accept, () => finishSplit(true), 'primary'], ['refuse', T.refuse, () => finishSplit(false)], ['roles', T.give, newRole]];
    } else {
      actions = [['another', T.another, () => {
        split.index = (split.index + 1) % PROGRAMMED_OFFERS.length;
        split.result = null;
        renderSplit();
      }, 'primary'], ['roles', T.give, newRole]];
    }
    buttons('split-actions', actions);
    put('split-feedback', split.result === null ? null : split.result ? T.dealWhy : T.noDealWhy);
    renderChart();
    progress();
  }

  function renderChart() {
    const mean = split.view === 'mean';
    buttons('chart-modes', [['mean', T.mean], ['low', T.low]].map(([key, label]) => [key, label, () => {
      split.view = key;
      renderChart();
    }, split.view === key]));
    put('chart-title', mean ? T.meanTitle : T.lowTitle);
    put('chart-note', mean ? T.meanNote : T.lowNote);
    const total = split.low.length;
    const refused = split.low.filter(Boolean).length;
    const avg = split.offered.length ? Math.round(split.offered.reduce((sum, n) => sum + n, 0) * 10 / split.offered.length) : null;
    const rows = [[T.chartSelf, mean ? avg : total && Math.round(100 * refused / total),
      mean ? percentages[avg] || T.emptyOffers : total ? fractions[total][refused] : T.emptyLow]];
    for (const sample of PUBLISHED) {
      rows.push([sample.label, mean ? sample.mean : Math.round(100 * sample.rejected / sample.total),
        mean ? percentages[sample.mean] : fractions[sample.total][sample.rejected]]);
    }
    $('chart-rows').replaceChildren(...rows.map(([label, value, caption], index) => {
      const row = node('div', null, 'chart-row');
      const track = node('span', null, 'chart-track');
      track.setAttribute('aria-hidden', 'true');
      track.style.setProperty('--bar', `${value || 0}%`);
      track.append(node('i'));
      const reading = node('strong', caption);
      if (index === 0) reading.setAttribute('data-read-live', '');
      row.append(node('span', label), track, reading);
      return row;
    }));
  }

  const ferry = () => $('river-scene').querySelector('.boat');
  let crossing;
  function sail(returns) {
    crossing?.cancel();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ferry().animate) return;
    const shore = getComputedStyle(ferry().parentElement).getPropertyValue('--crossing').trim();
    const frames = [{transform: 'translateX(0)'}, {transform: `translateX(${shore})`, offset: returns ? .48 : .85}];
    frames.push({transform: 'translateX(0)'});
    crossing = ferry().animate(frames, {duration: returns ? 1450 : 1900, easing: 'ease-in-out'});
  }

  function renderTrust() {
    const {amount, result, history, partner} = trust;
    put('river-sent', coins[amount]);
    put('river-grown', coins[3 * amount]);
    put('river-return', result ? coins[result.back] : T.pending);
    range('trust', amount, coins[amount]);
    buttons('trust-partners', PARTNERS.map(({name}, i) => [String(i), name, () => {
      trust.partner = i;
      resetCrossing();
    }, partner === i]));
    buttons('trust-actions', [['send', T.launch, () => {
      const current = PARTNERS[trust.partner];
      trust.result = {back: trust.amount * current.rate};
      if (trust.amount) {
        trust.done = true;
        trust.history = [current.log[trust.amount], ...trust.history].slice(0, 3);
        sail(trust.result.back > 0);
      }
      renderTrust();
    }, 'primary']]);
    const messages = !result ? [] : amount ? [PARTNERS[partner].rule, keep[10 - amount + result.back], partnerKeep[3 * amount - result.back]] : [T.noBoat];
    $('trust-feedback').replaceChildren(...messages.map((words, index) => {
      const line = node('p', words);
      if (index > 0) line.setAttribute('data-read-live', '');
      return line;
    }));
    $('trust-history').hidden = history.length === 0;
    $('trust-log').replaceChildren(...history.map(words => node('li', words)));
    progress();
  }

  function resetCrossing() {
    trust.result = null;
    crossing?.cancel();
    renderTrust();
  }

  function gardenRound(rule, give, earlier) {
    const privateResponse = earlier ? (earlier.total >= 8 ? 3 : 1) : 2;
    const visibleResponse = earlier ? (earlier.give >= 3 ? 3 : earlier.give === 0 ? 1 : 2) : 2;
    const checkInResponse = earlier?.total >= 8 ? 3 : 2;
    const others = [[3, privateResponse, 0], [3, 3, visibleResponse], [4, 3, checkInResponse], [4, 3, 3]][rule];
    const shares = [give, ...others];
    const total = shares.reduce((sum, n) => sum + n, 0);
    const fined = rule === 3 && give === 0;
    const score = 2 * (4 - give) + total - (rule === 3 ? 2 : 0) - (fined ? 4 : 0);
    return {rule, give, shares, total, score, fined};
  }

  function renderProject() {
    const {rule, give, earlier, saved, notice} = project;
    const current = gardenRound(rule, give, earlier);
    const changed = saved && (saved.give !== give || saved.rule !== rule);
    Array.from($('garden-board').children, (row, i) => {
      const count = current.shares[i];
      row.querySelector('output').textContent = tr(plants[count]);
      row.querySelectorAll('.plot').forEach((plot, j) => plot.classList.toggle('sprout', j < count));
    });
    $('garden-score').replaceChildren(node('strong', plants[current.total]), node('span', points[current.score]));
    range('project', give, tokens[give]);
    buttons('rule-options', RULES.map(({name}, i) => [String(i), name, () => {
      project.rule = i;
      project.notice = null;
      renderProject();
    }, rule === i]));
    put('rule-info', RULES[rule].description);
    const save = () => {
      project.saved = current;
      project.done = true;
      project.notice = T.saved;
      renderProject();
    };
    const next = () => {
      project.earlier = project.saved;
      project.saved = null;
      project.notice = T.newRound;
      renderProject();
    };
    const actions = [];
    if (!saved || changed) actions.push(['save', saved ? T.updateSaved : T.save, save, 'primary']);
    if (saved) actions.push(['next', T.nextRound, next, changed ? undefined : 'primary']);
    buttons('project-actions', actions);
    put('project-feedback', changed ? T.draft : saved ? T.saved : notice);
    const comparison = [[T.baseline, rule ? gardenRound(0, give, earlier) : current]];
    if (rule) comparison.push([T.comparison, current]);
    $('project-compare').replaceChildren(...comparison.map(([title, round], i) => {
      const card = node('div', null, 'fair-compare-card');
      card.append(node('h3', title), node('strong', plants[round.total]), node('p', points[round.score]));
      if (i && rule === 3) card.append(node('p', round.fined ? T.withFine : T.feeOnly));
      return card;
    }));
    progress();
  }

  const REFLECTIONS = [
    {
      topic: pair('Fairness', '公平'),
      scene: pair('Two friends win ten tokens. One did more of the work.', '两位朋友赢了十枚筹码，其中一位付出更多。'),
      lines: [
        pair('An even split gives each friend the same share for taking part.', '两位朋友都参与了这项工作，可以各拿一半。'),
        pair('A larger share can recognize extra work. Talking early lets both people say what feels fair.', '多分一些可以体现额外的付出。事先商量，两人都能说说怎样分才公平。'),
        pair('The bargaining studies recorded different splits and responses under the same basic rules.', '在基本规则相同的分币实验里，研究者记录到了不同的报价和回应。')
      ]
    },
    {
      topic: pair('Honesty', '诚实守信'),
      scene: pair('A friend loans you a game controller. You need it for one more day.', '朋友借给你一个游戏手柄。你想再多用一天。'),
      lines: [
        pair('You can return it on time or ask for another day. Asking leaves your friend a choice.', '你可以按时归还，也可以问能否多借一天。先问一声，朋友就有选择。'),
        pair('In the trust experiment, some partners sent money back even without a promise.', '在信任实验中，即使没有承诺，有些搭档也会把钱还回去一部分。')
      ]
    },
    {
      topic: pair('Kindness', '善意'),
      scene: pair('A neighbor’s garden plot is empty. The board only shows zero seedlings.', '邻居负责的花圃空着。记录上只显示零株苗。'),
      lines: [
        pair('Supplies or time may have run short. A smaller task could help someone join in.', '也许是材料不够，或是时间不够。从一项小任务做起，可能更容易参与。'),
        pair('Researchers have tested fines and reputation. A seedling count alone may miss other work a neighbor has done.', '研究者用实验检验过罚分和声誉的作用。只数种了多少株苗，可能会漏掉邻居做的其他事。')
      ]
    }
  ];
  let reflectIndex = 0;
  function renderReflection() {
    buttons('reflect-options', REFLECTIONS.map(({topic}, i) => [String(i), topic, () => {
      reflectIndex = i;
      renderReflection();
    }, i === reflectIndex]));
    const card = REFLECTIONS[reflectIndex];
    $('reflect-response').replaceChildren(node('h3', card.scene), ...card.lines.map(line => node('p', line)));
  }

  const VIDEOS = [
    {
      id: 'KINixFUIflI',
      title: pair('The Ultimatum Game', '最后通牒博弈'),
      credit: pair('Oxford Mathematics', '牛津大学数学研究所'),
      summary: pair('One player sets the split. A refusal leaves both players empty-handed.', '一人提出分法。另一人一旦拒绝，两人都空手而归。')
    },
    {
      id: 'hA2z-X31IvI',
      title: pair('A Deeper Look at Public Goods', '进一步认识公共物品'),
      credit: pair('Marginal Revolution University', '边际革命大学'),
      summary: pair('Public goods are hard to withhold. One person’s use leaves just as much for others.', '公共物品很难限制他人享用。一个人使用，也不会减少留给他人的部分。'),
      transcript: 'https://learn.mru.org/lessons/public-goods-definition-nonexcludable-nonrival'
    }
  ];
  let videoOpen;
  let videoTrigger;
  const watchUrl = video => `https://www.youtube.com/watch?v=${video.id}`;

  function videoLabels(video) {
    put('video-title', video.title);
    put('video-summary', video.summary);
    const frame = $('video-frame').querySelector('iframe');
    if (frame) frame.title = tr(video.title);
  }

  function openVideo(video, trigger) {
    videoOpen = video;
    videoTrigger = trigger;
    $('video-watch').href = watchUrl(video);
    if (location.protocol !== 'file:') {
      const frame = node('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${video.id}?hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
      frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
      $('video-frame').replaceChildren(frame);
    }
    videoLabels(video);
    $('fair-video').showModal();
  }

  function setupMedia() {
    return VIDEOS.map(video => {
      const article = node('article', null, 'fair-video-card card');
      const button = node('button', null, 'fair-video-button');
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      const image = node('img');
      image.src = `fairness-games/${video.id}.jpg`;
      image.alt = '';
      image.loading = 'lazy';
      image.width = 480;
      image.height = 360;
      const icon = node('span', null, 'fair-play');
      icon.textContent = '▶';
      icon.setAttribute('aria-hidden', 'true');
      const title = node('span', video.title, 'fair-video-title');
      const credit = node('p', video.credit);
      const language = node('p', T.videoLanguage);
      const summary = node('p', video.summary);
      const caption = node('div', null, 'fair-video-copy');
      caption.append(credit, language, summary);
      if (video.transcript) {
        const link = node('a', T.transcript);
        link.href = video.transcript;
        caption.append(link);
      }
      button.append(image, icon, title);
      button.onclick = () => openVideo(video, button);
      article.append(button, caption);
      $('fair-media').append(article);
      return () => {
        title.textContent = tr(video.title);
        credit.textContent = tr(video.credit);
        language.textContent = tr(T.videoLanguage);
        summary.textContent = tr(video.summary);
        if (video.transcript) caption.querySelector('a').textContent = tr(T.transcript);
      };
    });
  }

  const quiz = (q, right, a, b, c, explain) => ({q, options:[right, a, b, c], answer:0, explain});
  const QUIZ = [
    quiz(pair('You turn down 1 of the 10 coins. What happens?', '你拒绝了 10 枚硬币中只分给你 1 枚的方案。结果怎样？'),
      pair('Both players get zero', '两人都拿不到硬币'), pair('You still get 1 coin', '你还是拿到 1 枚'),
      pair('Your partner gets all 10 coins', '搭档拿到全部 10 枚'), pair('The pot doubles', '硬币变成两倍'),
      pair('In the ultimatum game, a refusal clears both trays.', '在最后通牒博弈中，一旦拒绝，两盘硬币都收走。')),
    quiz(pair('Why might someone give up 1 coin by rejecting a deal?', '为什么有人宁愿放弃 1 枚硬币，也要拒绝交易？'),
      pair('They care about how the coins are split', '他们在意硬币分得是否公平'), pair('Refusing earns 2 coins', '拒绝能赚到 2 枚硬币'),
      pair('A rule forces them to refuse', '规则要求他们拒绝'), pair('The offer was already accepted', '这笔交易已经成交了'),
      pair('People can value fairness enough to give up some money.', '有些人很在意公平，为此愿意放弃一些钱。')),
    quiz(pair('A player cares only about their own coins. Which response earns more?', '一名玩家只想让自己的硬币最多。哪种回应拿得更多？'),
      pair('Accept 1 coin', '接受 1 枚硬币'), pair('Reject 1 coin', '拒绝 1 枚硬币'),
      pair('Both responses earn 1 coin', '两种回应都能拿 1 枚'), pair('Both responses earn 0 coins', '两种回应都拿不到硬币'),
      pair('Accepting gets 1 coin. Rejecting gets 0.', '接受能拿到 1 枚，拒绝则一枚也拿不到。')),
    quiz(pair('You send 3 coins. Your partner returns 6. You started with 10. What do you finish with?', '你原有 10 枚硬币，送出 3 枚，收回 6 枚。最后有几枚？'),
      pair('13 coins', '13 枚硬币'), pair('7 coins', '7 枚硬币'), pair('9 coins', '9 枚硬币'), pair('19 coins', '19 枚硬币'),
      pair('You kept 7 coins when the boat left. Add the 6 that came back.', '开船时你留下了 7 枚，再加上收回的 6 枚。')),
    quiz(pair('Which action shows reciprocity in the boat game?', '送币游戏中，哪个行动体现了互惠？'),
      pair('Return some coins to someone who sent you coins', '有人给你送硬币，你还给对方一些'), pair('Triple the coins using the game rule', '按规则让硬币变成三倍'),
      pair('Keep every coin you receive', '把收到的硬币全留下'), pair('Clear both trays after a refusal', '有人拒绝后，收走两盘硬币'),
      pair('Reciprocity means giving something back after someone helps you.', '别人帮了你，你也回报对方，这叫互惠。')),
    quiz(pair('Which action shows free riding in the garden game?', '建花园游戏中，哪种做法是搭便车？'),
      pair('Give zero and enjoy the shared view', '一枚筹码都不投，却照样欣赏花园'), pair('Give two tokens to plant seedlings', '投入 2 枚筹码种苗'),
      pair('Give four and invite others to enjoy the view', '投入 4 枚筹码，邀请大家来看花园'), pair('Check how many seedlings were planted', '数数一共种了多少株苗'),
      pair('A free rider gets a shared benefit without helping produce it.', '搭便车的人没有帮忙创造公共利益，却也享受了好处。')),
    quiz(pair('What makes the shared view act like a public good?', '花园景色为什么像一种公共物品？'),
      pair('Everyone can see it. One person looking leaves the same view for others.', '人人都能看。一人看了，别人看到的景色不会变少。'),
      pair('Each visitor takes one tomato.', '每位来访者摘走一个番茄。'),
      pair('A gate lets only token holders enter.', '只有持筹码的人才能进门。'),
      pair('Visitors must take turns looking.', '来访者得轮流看。'),
      pair('The view is hard to withhold, and one person can enjoy it without using it up.', '很难阻止别人欣赏花园景色。一个人欣赏，也不会减少别人能欣赏的景色。')),
    quiz(pair('Why could visible scores change what teammates do next round?', '为什么公开投入可能改变队友下一轮的做法？'),
      pair('People can build a reputation from their past actions', '过去的行动会影响别人对自己的印象'), pair('The garden suddenly needs zero tokens', '花园突然不需要筹码了'),
      pair('The team loses one player', '小组少了一名玩家'), pair('Each person starts with extra tokens', '每个人开局都多拿筹码'),
      pair('Visible actions give teammates clues about who follows through.', '公开行动记录后，队友更容易知道谁会履行承诺。')),
    quiz(pair('One study group refused 4 of 5 low offers. What does that show?', '某组的 5 次小额报价中，有 4 次被拒绝。这说明什么？'),
      pair('Most low offers in that sample were refused', '这个样本中，大多数小额报价被拒绝'), pair('Everyone in the country refuses low offers', '这个国家的人都会拒绝小额报价'),
      pair('All five offers were exactly the same size', '这 5 次报价金额完全相同'), pair('Low offers are always refused everywhere', '所有地方的小额报价都会被拒绝'),
      pair('Experiments record what participants did under set rules. Other samples can turn out differently.', '实验记录了参与者在特定规则下的选择。换一个样本，结果可能不同。')),
    quiz(pair('How can you test the effect of public scores on the garden?', '怎么检验公开投入会怎样影响花园？'),
      pair('Keep the team and your contribution fixed. Change who sees the scores.', '保持成员和自己的投入不变，只改变是否公开记录'), pair('Change your contribution and the rule at once', '同时改变自己的投入和规则'),
      pair('Check only the boat game', '只看送币游戏'), pair('Switch to a different team and stop recording', '换个小组，然后停止记录'),
      pair('Changing one rule at a time helps you see which change affected the result.', '每次只改变一条规则，更容易看出是什么影响了结果。'))
  ];


  function prepareReadAloud() {
    const plain = html => {
      const template = node('template');
      template.innerHTML = html;
      return template.content.textContent.trim();
    };
    const staticText = Array.from(document.querySelectorAll('.fair-hero [data-zh], main [data-zh], .fair-hero [data-zh-html], main [data-zh-html]'), el => ({
      en: el.dataset.enHtml ? plain(el.dataset.enHtml) : el.dataset.en || el.textContent.trim(),
      zh: el.dataset.zhHtml ? plain(el.dataset.zhHtml) : el.dataset.zh
    }));
    const rows = texts => texts.flatMap(({en, zh}) => [[en.trim(), 'en'], [zh.trim(), 'zh']]);
    const publishedValues = PUBLISHED.flatMap(({mean, total, rejected}) => [percentages[mean], fractions[total][rejected]]);
    Lab.readAll(() => rows([...staticText, ...readings, ...publishedValues]));
    if (Lab.collectAll) {
      const ui = Lab.UI;
      const counters = QUIZ.map((_, i) => ({
        en: ui.q.en.replace('{n}', i + 1).replace('{t}', QUIZ.length),
        zh: ui.q.zh.replace('{n}', i + 1).replace('{t}', QUIZ.length)
      }));
      const scores = series(QUIZ.length).map(n => ({
        en: ui.done.en.replace('{s}', n).replace('{t}', QUIZ.length),
        zh: ui.done.zh.replace('{s}', n).replace('{t}', QUIZ.length)
      }));
      const pool = QUIZ.flatMap(({q, options, explain, answer}) => [q, ...options, explain, {
        en: ui.wrong.en + options[answer].en,
        zh: ui.wrong.zh + options[answer].zh
      }]);
      Lab.registerPool(rows([...pool, ...counters, ...scores, ui.right, ui.nextQ, ui.again]));
    }
  }

  function readStation(id, readLive) {
    const selector = '.fair-scene p, .split-status, figcaption, .garden-row b, .garden-row output, .garden-score > *, .fair-controls h2, .fair-controls p, .fair-controls label, .fair-controls output';
    const excerpts = [...$(id).querySelector('.fair-station').querySelectorAll(selector)].filter(el => !el.closest('[hidden]') && (readLive || !el.closest('[data-read-live]'))).map(el => {
      const copy = el.cloneNode(true);
      copy.querySelectorAll('rt, rp, [aria-hidden="true"]').forEach(item => item.remove());
      return { text: copy.textContent.trim(), live: !!el.closest('[data-read-live]') };
    }).filter(part => part.text);
    let next = 0;
    function speak(ok) {
      if (ok && next < excerpts.length) {
        const part = excerpts[next++];
        (part.live ? speakLiveValue : Lab.speak)(part.text, {onend: speak});
      }
    }
    speak(true);
  }

  Lab.ready(() => {
    const title = pair('Fairness Experiments: Why People Share', '公平与信任的实验：人为什么愿意分享');
    const crumb = document.querySelector('.lab-nav .crumb');
    let crumbTitle;
    if (crumb && !Lab.topic) {
      const tail = node('span', null, 't');
      crumbTitle = node('span', title);
      tail.append('/ ', crumbTitle);
      crumb.append(tail);
    }
    for (const id of ['split-left', 'split-right']) {
      $(id).append(...series(9).map(i => {
        const coin = node('span', null, 'coin');
        coin.style.setProperty('--order', i);
        return coin;
      }));
    }
    const nameLabels = [T.you, T.ami, T.li, T.sam].map((name, i) => {
      const row = node('div', null, 'garden-row');
      const label = node('b', name);
      const bed = node('div', null, 'garden-bed');
      bed.setAttribute('aria-hidden', 'true');
      bed.append(...series(3).map(j => {
        const plot = node('span', null, 'plot');
        plot.style.setProperty('--order', 4 * i + j);
        return plot;
      }));
      row.append(label, bed, node('output'));
      $('garden-board').append(row);
      return label;
    });
    $('split-range').oninput = event => {
      const previous = split.offer;
      const wasPreview = split.result === null;
      split.offer = event.target.valueAsNumber;
      split.result = null;
      splitBoard();
      if (wasPreview) moveCoin(previous, split.offer);
      put('split-feedback', null);
    };
    $('trust-range').oninput = event => {
      trust.amount = event.target.valueAsNumber;
      resetCrossing();
    };
    $('project-range').oninput = event => {
      project.give = event.target.valueAsNumber;
      project.notice = null;
      renderProject();
    };
    document.querySelectorAll('[data-listen]').forEach(button => {
      button.onclick = () => readStation(button.dataset.listen, true);
    });
    $('split-reset').onclick = () => { split = freshSplit(); renderSplit(); };
    $('trust-reset').onclick = () => {
      trust = freshTrust();
      $('trust-history').open = false;
      resetCrossing();
    };
    $('project-reset').onclick = () => { project = freshProject(); renderProject(); };

    const footer = document.querySelector('.lab-footer > p');
    const footerText = pair('Economics · C3 Economics and CASEL social awareness', '经济学 · 联系《道德与法治》中的维护公平正义与诚实守信');
    const voice = document.querySelector('.lab-voice');
    const theme = document.querySelector('.lab-theme');
    const voiceLabel = pair('Read-aloud voice', '朗读声音');
    const themeLabel = pair(Lab.UI.theme.en, Lab.UI.theme.zh);
    if (/(^|\.)shanchuan\.org$/.test(location.hostname)) {
      document.querySelectorAll('.fair-links a, .lab-footer .pn a').forEach(link => {
        const [, subject, topic] = new URL(link.href).pathname.match(/\/([^/]+)\/([^/]+)\.html$/) || [];
        if (window.LAB_CATALOG?.find(entry => entry.id === subject)?.topics.find(entry => entry.id === topic)?.soon) link.hidden = true;
      });
    }
    const mediaLabels = setupMedia();
    $('fair-video').addEventListener('close', () => {
      $('video-frame').replaceChildren();
      videoOpen = null;
      videoTrigger?.focus({preventScroll: true});
    });
    prepareReadAloud();
    Lab.quiz($('quiz'), QUIZ, {count: QUIZ.length});
    const quizRoot = $('quiz');
    const quizQuestion = quizRoot.querySelector('.qtext');
    const quizNext = quizRoot.querySelector('.qnext');
    quizQuestion.tabIndex = -1;
    quizRoot.querySelector('.feedback').setAttribute('role', 'status');
    quizRoot.querySelector('.explain').setAttribute('aria-live', 'polite');
    quizRoot.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizNext.focus({preventScroll: true});
      if (event.target.closest('.qnext')) quizQuestion.focus({preventScroll: true});
    });
    Lab.onLang(() => {
      if (crumbTitle) crumbTitle.textContent = tr(title);
      document.title = `${tr(title)} · ${tr(Lab.UI.home)}`;
      if (footer) footer.textContent = tr(footerText);
      for (const [button, label] of [[voice, voiceLabel], [theme, themeLabel]]) {
        if (!button) continue;
        button.title = tr(label);
        button.setAttribute('aria-label', tr(label));
      }
      if (document.querySelector('.lab-vpanel')) Lab.voicePanel();
      nameLabels.forEach((label, i) => { label.textContent = tr([T.you, T.ami, T.li, T.sam][i]); });
      renderSplit();
      renderTrust();
      renderProject();
      renderReflection();
      mediaLabels.forEach(update => update());
      if (videoOpen) videoLabels(videoOpen);
    });

    if ('IntersectionObserver' in window) {
      const entrance = new IntersectionObserver((entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('arrived');
          if (entry.target.id === 'river-scene' && !trust.result) sail(false);
          observer.unobserve(entry.target);
        }
      }, {threshold: 0.3});
      ['split-scene', 'river-scene', 'garden-scene'].forEach(id => entrance.observe($(id)));
    }
  });
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
