(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const byId = id => document.getElementById(id);
  const local = text => Lab.L(text);
  const yen = amount => `¥${amount}`;
  const readMoney = amount => pair(yen(amount), `${amount} 元`);
  const put = (id, text) => { byId(id).textContent = local(text); };
  const show = (id, on) => { byId(id).hidden = !on; };

  const BUDGET = 36;
  const DELIVERY = 6;
  const THRESHOLD = 30;
  const STICKERS = 8;
  const STARTING_COINS = 20;
  const LOSS = 10;
  const PRODUCTS = {
    small: { price: 12, name: pair('small popcorn', '小桶爆米花') },
    medium: { price: 22, name: pair('medium popcorn', '中桶爆米花') },
    large: { price: 22, name: pair('large popcorn', '大桶爆米花') },
  };

  const COPY = {
    motionPause: pair('Pause animation', '暂停动画'),
    motionPlay: pair('Play animation', '播放动画'),
    empty: pair('Your cart is empty.', '购物篮是空的。'),
    peek: pair('Try hiding the original price, then compare the bill with and without stickers.', '先把原价牌藏起来，再对比加不加贴纸的账单。'),
    free: pair('Delivery is free for this cart.', '这单包邮。'),
    flat: pair('The delivery fee is ¥6 per order.', '每单配送费 6 元。'),
    anchorOn: pair('The ¥40 tag is back. The large tub still costs ¥22.', '40 元的原价牌回来了。大桶依然卖 22 元。'),
    anchorOff: pair('The ¥40 tag is gone. The large tub still costs ¥22.', '40 元的原价牌移除了。大桶依然卖 22 元。'),
    decoyOn: pair('Medium is back. Compare its three cups with the five-cup tub.', '中桶回来了。对比一下同价的 3 杯和 5 杯。'),
    decoyOff: pair('Medium is off the shelf. The other tubs cost the same as before.', '中桶下架了。小桶和大桶还是原来的价格。'),
    decoyCleared: pair('Medium is off the shelf and out of your cart. Try another tub.', '中桶下架，也从购物篮里移除了。试试别的规格。'),
    shippingOn: pair('The ¥30 delivery deal is back. Compare the totals with and without stickers.', '满 30 元包邮恢复了。对比加贴纸前后的总价。'),
    shippingOff: pair('The delivery deal is off. Every nonempty order now has a ¥6 fee.', '包邮活动关掉了。只要下单，就收 6 元配送费。'),
    timerOn: pair('The sign is back. It stays at 59 seconds and the price stays put.', '倒计时牌回来了。它一直停在 59 秒，价格也没变。'),
    timerOff: pair('The sign is gone. You still have as long as you like.', '倒计时牌移除了。你依然可以慢慢选。'),
    coinStart: pair('Flip once to see one possible outcome.', '抛一次硬币，看看其中一种可能的结果。'),
    fun: pair('¥10 for fun. That label can make the money feel easier to spend.', '娱乐信封里有 10 元。贴上这个标签，花起来可能没那么心疼。'),
    saving: pair('¥10 in savings. The label sets the money aside for later.', '储蓄信封里有 10 元。这个标签提醒你把钱留到以后用。'),
    stayPath: pair('45 minutes in the cinema', '用 45 分钟看电影'),
    leavePath: pair('45 minutes outside', '用 45 分钟散步'),
    stay: pair('You see the ending. The ticket still costs ¥25.', '你看到了结局。花掉的票钱还是 25 元。'),
    leave: pair('You get a walk. The ticket still costs ¥25.', '你去散了步。花掉的票钱还是 25 元。'),
    refunded: pair('You get a walk and ¥10 back. You spent ¥15 overall.', '你去散步，还拿回了 10 元。最后一共花了 15 元。'),
    quizStar: pair('Exhibit complete!', '展览探索完成！'),
    voiceLabel: pair('Read-aloud voice', '朗读声音'),
    enrichment: pair('Enrichment: consumer decisions and percentages', '课外拓展：消费选择和百分数'),
    photoCredit: pair('Richard Thaler in Stockholm, 2017. Photo: Bengt Nyman (cropped) · Wikimedia Commons · CC BY 2.0', '理查德·塞勒，斯德哥尔摩，2017 年。 摄影：Bengt Nyman（画面有裁切） · 维基共享资源 · CC BY 2.0 许可'),
    frontFruit: pair('Fruit · front', '水果在前'),
    backFruit: pair('Fruit · back', '水果在后'),
    frontCrackers: pair('Crackers · front', '饼干在前'),
    backCrackers: pair('Crackers · back', '饼干在后'),
    fruitResult: pair('9 of 12 take fruit. 3 take crackers.', '12 人中，9 人拿水果，3 人拿饼干。'),
    crackerResult: pair('5 of 12 take fruit. 7 take crackers.', '12 人中，5 人拿水果，7 人拿饼干。'),
    originalPrice: pair('Original price ¥40', '原价 40 元'),
  };

  function estimate(size, stickers, deal) {
    const itemPrice = PRODUCTS[size]?.price || 0;
    const subtotal = itemPrice + (stickers ? STICKERS : 0);
    const fee = subtotal && !(deal && subtotal >= THRESHOLD) ? DELIVERY : 0;
    return { subtotal, fee, total: subtotal + fee };
  }

  function receiptNote({ subtotal, fee }, deal) {
    if (!subtotal) return COPY.empty;
    if (!deal) return COPY.flat;
    if (!fee) return COPY.free;
    return pair('Free delivery starts at ¥30 in items.', '商品满 30 元包邮。');
  }

  function printReceipt({ size, stickers, total }) {
    const popcorn = PRODUCTS[size]?.name;
    const items = popcorn && stickers ? pair(`${popcorn.en} and stickers`, `${popcorn.zh}和贴纸`)
      : popcorn || pair('stickers', '贴纸');
    return pair(`Play receipt: ${items.en}. With delivery, you spent ¥${total} and kept ¥${BUDGET - total}.`,
      `虚拟小票：${items.zh}。算上配送费，共花 ${total} 元，还剩 ${BUDGET - total} 元。`);
  }

  const coinGain = gain => pair(`Gain ¥${gain}`, `获得 ${gain} 元`);
  function coinAverage(gain) {
    const average = (gain - LOSS) / 2;
    if (average === 0) return pair('Long-run average: ¥0 per flip.', '长期来看，平均每次增减 0 元。');
    const amount = Math.abs(average);
    return average > 0 ? pair(`Long-run average: gain ¥${amount} per flip.`, `长期来看，平均每次多 ${amount} 元。`)
      : pair(`Long-run average: lose ¥${amount} per flip.`, `长期来看，平均每次少 ${amount} 元。`);
  }

  function coinText(heads, gain) {
    return heads
      ? pair(`Heads. You gain ¥${gain} and finish with ¥${STARTING_COINS + gain}.`, `正面。你获得 ${gain} 元，最后有 ${STARTING_COINS + gain} 元。`)
      : pair('Tails. You lose ¥10 and finish with ¥10.', '反面。你损失 10 元，最后有 10 元。');
  }

  const quizItem = (question, options, answer, explain) => ({ q: question, options, answer, explain });
  const QUIZ = [
    quizItem(pair('The same ¥22 tub looks cheaper under a ¥40 tag. Which idea fits?', '同样是 22 元的爆米花，标上原价 40 元就显得更便宜。这是什么效应？'),
      [pair('Anchoring', '锚定效应'), pair('Sunk cost', '沉没成本'), pair('Mental accounting', '心理账户')], 0,
      pair('The ¥40 reference changes how the actual ¥22 price feels.', '把 40 元当作参照，会改变你对实际价格 22 元的感受。')),
    quizItem(pair('Small holds 2 cups for ¥12. Medium holds 3 for ¥22. Large holds 5 for ¥22. Which is the decoy?', '小桶 2 杯卖 12 元，中桶 3 杯卖 22 元，大桶 5 杯也卖 22 元。哪个是诱饵选项？'),
      [pair('Small', '小桶'), pair('Medium', '中桶'), pair('Large', '大桶')], 1,
      pair('Medium costs the same as large and holds less, making large look better by comparison.', '中桶和大桶同价，但量更少。两者一比，大桶就更有吸引力。')),
    quizItem(pair('A ¥22 tub has ¥6 delivery. Adding ¥8 stickers makes delivery free. How does the total change?', '大桶 22 元，配送费 6 元。再买 8 元的贴纸就包邮。总价怎么变？'),
      [pair('It falls by ¥6.', '少花 6 元。'), pair('It stays at ¥28.', '仍然是 28 元。'), pair('It rises by ¥2.', '多花 2 元。')], 2,
      pair('The totals are ¥22 + ¥6 = ¥28 and ¥22 + ¥8 = ¥30. Compare the whole bill.', '两种方案分别是 22 加 6 等于 28 元，22 加 8 等于 30 元。要比较总价。')),
    quizItem(pair('A sale clock resets each time you open the page. What’s a useful next step?', '每次打开网页，特惠倒计时都会重置。接下来怎么做更稳妥？'),
      [pair('Buy before it reaches zero.', '在倒计时归零前购买。'), pair('Pause and compare the full price elsewhere.', '先等等，去别家对比总价。'), pair('Assume the clock proves the item is scarce.', '相信倒计时说明商品快卖完了。')], 1,
      pair('The countdown may be there to rush you. Check the total price and whether you need the item.', '倒计时可能只是为了催你下单。先看看总价，再想想自己需不需要这件商品。')),
    quizItem(pair('For Jun, losing ¥10 feels worse than finding ¥10 feels good. Which idea fits?', '对小军来说，丢 10 元的难受比捡到 10 元的开心更强烈。这符合哪个概念？'),
      [pair('A free-delivery threshold', '包邮门槛'), pair('Loss aversion', '损失厌恶'), pair('A decoy', '诱饵选项')], 1,
      pair('Loss aversion describes a stronger reaction to a loss than to an equal gain.', '同样的金额，损失引发的感受可能比获得更强烈，这叫损失厌恶。')),
    quizItem(pair('Mina spends a ¥10 gift freely and saves a ¥10 allowance. Which idea explains the labels?', '小敏舍得花掉 10 元礼金，却把 10 元零花钱存了起来。哪个概念能解释这种分类？'),
      [pair('Loss aversion', '损失厌恶'), pair('A refund', '退款'), pair('Mental accounting', '心理账户')], 2,
      pair('She has labelled each ¥10 differently, so the same amount feels available for different uses.', '她给两笔同样多的钱贴了不同的心理标签，于是觉得它们适合不同用途。')),
    quizItem(pair('A movie ticket cannot be refunded. What matters when deciding to stay?', '电影票不能退。决定要不要留下看完时，该考虑什么？'),
      [pair('How you want to spend the time left.', '你想怎样度过剩下的时间。'), pair('How much the ticket already cost.', '已经花掉了多少票钱。'), pair('How high the original ticket price was.', '电影票标出的原价有多高。')], 0,
      pair('The ticket price is a sunk cost. Decide how you want to spend the time left.', '票钱已经收不回来了，是沉没成本。决定是否留下时，想想剩下的时间怎么用。')),
    quizItem(pair('Which change nudges people toward fruit while keeping both choices easy to get?', '哪种办法能引导大家选水果，同时让两种食物都容易拿到？'),
      [pair('Remove all crackers.', '撤掉全部饼干。'), pair('Put fruit first and keep crackers within reach.', '把水果放在前面，饼干也放在够得着的地方。'), pair('Double the price of crackers.', '把饼干的价格翻倍。')], 1,
      pair('The counter makes fruit easier to spot. People can still take crackers at the same price.', '水果更显眼了。想拿饼干的人仍然可以按原价拿到。')),
    quizItem(pair('A 300-coin game bundle costs ¥27. Two 100-coin packs cost ¥20. You need 150 coins. What can you compare?', '游戏里 300 枚币卖 27 元，两份 100 枚币的小包共 20 元。你只需要 150 枚。可以比较什么？'),
      [pair('Only the price per coin.', '只比较每枚币的价格。'), pair('Only the number on the biggest pack.', '只看最大礼包里有多少币。'), pair('The real-money total and whether you’ll use the leftover coins.', '实际要花的钱，以及剩下的币用不用得上。')], 2,
      pair('The bundle is cheaper per coin. You pay ¥7 more overall for coins you may never use.', '礼包单价更低，但总共多花 7 元，换来的额外游戏币可能用不上。')),
  ];

  const rows = texts => texts.flatMap(text => text ? [[text.en, 'en'], [text.zh, 'zh']] : []);

  function registerReadings() {
    const clean = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent.trim();
    };
    const bilingualMarkup = [...document.querySelectorAll(':is(main, .cinema-header, dialog) :is([data-zh], [data-zh-html])')].map(node => {
      const data = node.dataset;
      return data.zhHtml !== undefined ? pair(clean(data.enHtml || node.innerHTML), clean(data.zhHtml))
        : pair((data.en ?? node.textContent).trim(), data.zh.trim());
    });
    const scenarios = [];
    for (const size of [null, ...Object.keys(PRODUCTS)]) {
      for (const stickers of [false, true]) {
        for (const deal of [false, true]) {
          const totals = estimate(size, stickers, deal);
          scenarios.push(receiptNote(totals, deal));
          if (totals.total) scenarios.push(printReceipt({ size, stickers, total: totals.total }));
          scenarios.push(...[totals.subtotal, totals.fee, totals.total, BUDGET - totals.total].map(readMoney));
        }
      }
    }
    const allGains = Array.from({ length: 26 }, (_, gain) => [readMoney(gain), coinGain(gain), coinAverage(gain)]).flat();
    Lab.readAll(() => {
      const readings = rows([...bilingualMarkup, ...Object.values(COPY), ...scenarios, ...allGains]);
      const unique = new Map(readings.map(row => [`${row[1]}|${row[0]}`, row]));
      return [...unique.values()];
    });
    if (Lab.collectAll) {
      const flips = [coinText(false, 0), ...Array.from({ length: 26 }, (_, gain) => coinText(true, gain))];
      const questions = QUIZ.flatMap(({ q, options, answer, explain }) => [q, ...options, explain,
        pair(`${Lab.UI.wrong.en}${options[answer].en}`, `${Lab.UI.wrong.zh}${options[answer].zh}`)]);
      const fill = (template, field, count) => {
        const render = text => text.replace(field, count).replace('{t}', QUIZ.length);
        return pair(render(template.en), render(template.zh));
      };
      const progress = QUIZ.map((_, index) => fill(Lab.UI.q, '{n}', index + 1));
      const scores = Array.from({ length: QUIZ.length + 1 }, (_, score) => fill(Lab.UI.done, '{s}', score));
      Lab.registerPool(rows([...flips, ...questions, ...progress, ...scores, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]));
    }
  }

  Lab.ready(() => {
    const $ = selector => document.querySelector(selector);
    const $$ = selector => [...document.querySelectorAll(selector)];
    const radios = name => $$(`input[name="${name}"]`);
    const selection = name => $(`input[name="${name}"]:checked`)?.value || null;
    const switches = ['anchor', 'decoy', 'shipping', 'timer'];
    const enabled = name => byId(`${name}-switch`).checked;
    const store = byId('store');
    const reveal = byId('reveal');
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    let receipt = null;
    let lens = COPY.peek;
    let motion = !motionPreference.matches;
    let lastFlip = null;

    const topicList = Lab.subject?.topics || [];
    const previousReady = topicList.slice(0, topicList.indexOf(Lab.topic)).findLast(topic => !topic.soon);
    for (const link of $$('.lab-footer .pn a')) {
      const topic = topicList.find(item => item.id === new URL(link.href).pathname.split('/').pop().replace(/\.html$/, ''));
      if (!topic?.soon) continue;
      const candidate = link.classList.contains('prev') ? previousReady : null;
      const name = candidate ? pair(candidate.en, candidate.zh) : pair(Lab.subject.en, Lab.subject.zh);
      const label = candidate ? Lab.UI.prev : Lab.UI.all;
      link.setAttribute('href', candidate ? `${candidate.id}.html` : '../index.html#economics');
      for (const [selector, copy] of [['small', label], ['b', name]]) {
        const node = $(selector, link);
        node.dataset.en = copy.en;
        node.dataset.zh = copy.zh;
      }
    }
    const footerStandard = $('.lab-footer > p');

    function renderShop() {
      const size = selection('popcorn');
      const totals = estimate(size, byId('stickers').checked, enabled('shipping'));
      for (const [id, amount] of Object.entries({ subtotal: totals.subtotal, delivery: totals.fee, total: totals.total, remaining: BUDGET - totals.total })) {
        put(id, readMoney(amount));
      }
      put('without-stickers', readMoney(estimate(size, false, enabled('shipping')).total));
      put('with-stickers', readMoney(estimate(size, true, enabled('shipping')).total));
      put('shop-status', receiptNote(totals, enabled('shipping')));
      show('old-price', enabled('anchor'));
      $('[data-size="medium"]').hidden = !enabled('decoy');
      show('shipping-display', enabled('shipping'));
      show('promo-display', enabled('timer'));
      byId('checkout').disabled = totals.total === 0 || totals.total > BUDGET;
      byId('old-price').setAttribute('aria-label', local(COPY.originalPrice));
      store.dataset.motion = motion ? 'on' : 'off';
      $('[data-copy="motionPause"]').textContent = local(motion ? COPY.motionPause : COPY.motionPlay);
      show('saved-receipt', !!receipt);
      if (receipt) put('saved-receipt', printReceipt(receipt));
      put('shop-lens', lens);
    }

    function emptyCart() {
      radios('popcorn').forEach(input => { input.checked = false; });
      byId('stickers').checked = false;
    }

    function finishVisit() {
      const size = selection('popcorn');
      const stickers = byId('stickers').checked;
      receipt = { size, stickers, total: estimate(size, stickers, enabled('shipping')).total };
      reveal.open = true;
      renderShop();
      byId('reveal-heading').focus();
    }

    radios('popcorn').forEach(input => input.addEventListener('change', renderShop));
    byId('stickers').addEventListener('change', renderShop);
    byId('checkout').addEventListener('click', finishVisit);
    byId('walk').addEventListener('click', () => {
      emptyCart();
      receipt = null;
      renderShop();
    });
    byId('shop-reset').addEventListener('click', () => {
      emptyCart();
      $('[data-size="large"] input').checked = true;
      switches.forEach(name => { byId(`${name}-switch`).checked = true; });
      receipt = null;
      lens = COPY.peek;
      renderShop();
      $('[data-size="large"] input').focus();
    });
    switches.forEach(name => byId(`${name}-switch`).addEventListener('change', () => {
      const clearMedium = name === 'decoy' && !enabled('decoy') && selection('popcorn') === 'medium';
      if (clearMedium) $('[data-size="medium"] input').checked = false;
      lens = clearMedium ? COPY.decoyCleared : COPY[`${name}${enabled(name) ? 'On' : 'Off'}`];
      renderShop();
    }));
    byId('back-to-shelf').addEventListener('click', () => {
      ($('input[name="popcorn"]:checked') || radios('popcorn')[0]).focus();
    });
    byId('motion-toggle').addEventListener('click', () => {
      motion = !motion;
      renderShop();
    });
    motionPreference.addEventListener('change', () => {
      motion = !motionPreference.matches;
      renderShop();
    });
    if ('IntersectionObserver' in window) {
      const wall = $('.store-wall');
      const observer = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (target === wall) store.dataset.inView = String(isIntersecting);
          else if (isIntersecting) {
            target.classList.add('arrived');
            observer.unobserve(target);
          }
        }
      }, { threshold: 0.16 });
      [wall, ...$$('.station-stage > :first-child, .study-chart')].forEach(exhibit => observer.observe(exhibit));
    }

    const slider = byId('gain-slider');
    const coin = byId('flip-coin');
    function renderCoin() {
      const gain = Number(slider.value);
      byId('coin-stage').style.setProperty('--tilt', `${(gain - LOSS) * 0.85}deg`);
      put('coin-gain', coinGain(gain));
      put('gain-value', readMoney(gain));
      put('coin-average', coinAverage(gain));
      slider.setAttribute('aria-valuetext', local(readMoney(gain)));
      $('.loss-outcome').classList.toggle('active', lastFlip?.heads === false);
      $('.gain-outcome').classList.toggle('active', lastFlip?.heads === true);
      put('coin-result', lastFlip ? coinText(lastFlip.heads, lastFlip.gain) : COPY.coinStart);
    }
    slider.addEventListener('input', () => {
      lastFlip = null;
      renderCoin();
    });
    byId('flip').addEventListener('click', () => {
      lastFlip = { heads: Math.random() < 0.5, gain: Number(slider.value) };
      coin.classList.remove('flip');
      void coin.offsetWidth;
      coin.classList.add('flip');
      renderCoin();
    });

    function renderPocket() {
      const mode = selection('pocket');
      byId('pocket-show').dataset.pocket = mode;
      put('pocket-result', COPY[mode]);
    }

    const bill = $('.pocket-pair strong');
    const pockets = $('.pocket-pair');
    let dragStart = 0;
    bill.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      dragStart = event.clientX;
      bill.setPointerCapture(event.pointerId);
    });
    bill.addEventListener('pointermove', event => {
      if (!bill.hasPointerCapture(event.pointerId)) return;
      bill.style.setProperty('--drag-offset', `${event.clientX - dragStart}px`);
    });
    bill.addEventListener('lostpointercapture', () => bill.style.removeProperty('--drag-offset'));
    bill.addEventListener('pointerup', event => {
      if (!bill.hasPointerCapture(event.pointerId)) return;
      const { left, width } = pockets.getBoundingClientRect();
      if (Math.abs(event.clientX - dragStart) < 8 || event.clientX < left || event.clientX > left + width) return;
      const [fun, saving] = radios('pocket');
      (event.clientX < left + width / 2 ? fun : saving).checked = true;
      renderPocket();
    });

    function renderMovie() {
      const mode = selection('movie');
      byId('movie-show').dataset.path = mode;
      put('movie-path', COPY[`${mode}Path`]);
      put('movie-result', mode === 'leave' && byId('movie-refund').checked ? COPY.refunded : COPY[mode]);
    }
    byId('movie-refund').addEventListener('change', renderMovie);

    function renderLunch() {
      const fruitFirst = selection('lunch') === 'fruit';
      byId('lunch-show').dataset.front = fruitFirst ? 'fruit' : 'crackers';
      put('lunch-front', fruitFirst ? COPY.frontFruit : COPY.frontCrackers);
      put('lunch-back', fruitFirst ? COPY.backCrackers : COPY.backFruit);
      // The first five always choose fruit. The last four take whichever bowl comes first.
      $$('.trays i').forEach((tray, index) => tray.classList.toggle('has-fruit', index < 5 || (index >= 8 && fruitFirst)));
      put('lunch-result', fruitFirst ? COPY.fruitResult : COPY.crackerResult);
    }

    for (const [name, render] of [['pocket', renderPocket], ['movie', renderMovie], ['lunch', renderLunch]]) {
      radios(name).forEach(input => input.addEventListener('change', render));
    }

    const dialog = byId('exhibit-video');
    let openVideo = null;
    function titleVideo() {
      if (!openVideo) return;
      const title = openVideo.closest('article').querySelector('h3').textContent;
      byId('video-title').textContent = title;
      byId('video-frame').firstElementChild.title = title;
    }
    $$('[data-video]').forEach(link => link.addEventListener('click', event => {
      if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openVideo = link;
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${link.dataset.video}?hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
      frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      byId('video-frame').replaceChildren(frame);
      byId('video-watch').href = link.href;
      titleVideo();
      dialog.showModal();
    }));
    dialog.addEventListener('close', () => {
      byId('video-frame').replaceChildren();
      openVideo?.focus({ preventScroll: true });
      openVideo = null;
    });

    const quiz = byId('quiz');
    Lab.quiz(quiz, QUIZ, { count: QUIZ.length });
    const quizAnnouncement = byId('quiz-announcement');
    const quizQuestion = $('.qtext', quiz);
    const quizNext = $('.qnext', quiz);
    const renderQuizStar = () => show('quiz-star', !!quizQuestion.querySelector(':scope > span[data-noread]'));
    quizQuestion.tabIndex = -1;
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        quizAnnouncement.textContent = `${$('.feedback', quiz).textContent} ${$('.explain', quiz).textContent}`;
        quizNext.focus({ preventScroll: true });
      } else if (event.target.closest('.qnext')) {
        quizAnnouncement.textContent = '';
        renderQuizStar();
        quizQuestion.focus();
      }
    });
    registerReadings();
    const photo = $('[data-alt-zh]');
    const englishAlt = photo.alt;
    Lab.onLang(() => {
      const footer = $('.lab-footer');
      if (footer) Lab.translate(footer);
      if (footerStandard) footerStandard.textContent = local(COPY.enrichment);
      for (const [selector, copy] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', COPY.voiceLabel]]) {
        const button = $(selector);
        button.title = local(copy);
        button.setAttribute('aria-label', local(copy));
      }
      photo.alt = Lab.lang === 'zh' ? photo.dataset.altZh : englishAlt;
      put('quiz-star-text', COPY.quizStar);
      quizAnnouncement.textContent = '';
      renderShop();
      renderCoin();
      renderPocket();
      renderMovie();
      renderLunch();
      titleVideo();
    });
  });
})();
