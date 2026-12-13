(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const byId = id => document.getElementById(id);
  const tr = Lab.L;
  const fmt = Lab.fmt;
  const dollars = value => `$${value}`;
  const principal = 600;
  const trailScale = 700;
  const lastMonth = 12;
  const offers = {
    A: { term: 6, payment: 104, fee: 6, apr: '17.1' },
    B: { term: 12, payment: 55, fee: 12, apr: '21.9' },
    C: { term: 9, payment: 71, fee: 0, apr: '15.3' }
  };
  // CFPB's published dollar values, with the monthly payments rounded by the source.
  const carTerms = {
    3: { payment: 597, interest: 1498 }, 4: { payment: 458, interest: 1999 },
    5: { payment: 375, interest: 2508 }, 6: { payment: 320, interest: 3024 }
  };
  const total = offer => offer.payment * offer.term + offer.fee;
  const words = {
    term: pair('{n} months', '{n} 个月'),
    years: pair('{n} years', '{n} 年'),
    payment: pair('{pay} per month', '月供 {pay}'),
    fee: pair('Signing fee {fee}', '签约费 {fee}'),
    rate: pair('APR {apr}%', '年化利率 {apr}%'),
    offer: pair('Offer {letter}', '方案 {letter}'),
    paid: pair('Paid so far', '已付'),
    total: pair('Total paid', '总支出'),
    signing: pair('Signing', '签约'),
    month: pair('Month {n}', '第 {n} 月'),
    pause: pair('Ⅱ Pause', 'Ⅱ 暂停'),
    resume: pair('▶ Play', '▶ 播放'),
    replay: pair('↻ Replay', '↻ 重播'),
    slots: [pair('Offer on the upper trail', '上方路线的分期方案'), pair('Offer on the lower trail', '下方路线的分期方案')],
    changed: pair('Upper trail: offer {first}. Lower trail: offer {second}.', '上方路线是方案 {first}。下方路线是方案 {second}。'),
    paymentPlot: pair('Monthly payments and the monthly limit', '月供与每月上限'),
    signingPlot: pair('Upfront fees and the signing-day limit', '签约费用与当天上限'),
    fits: pair('fits both limits', '两项都符合'),
    monthOver: pair('monthly payment exceeds the limit', '月供超出上限'),
    feeOver: pair('upfront fee exceeds available cash', '签约费用超出上限'),
    bothOver: pair('both payments exceed their limits', '两项都超出上限'),
    neither: pair('Neither offer fits. Waiting or choosing a cheaper bike would avoid stretching this budget.', '两份报价都超出预算。可以先等一等，或看看价格更低的自行车。'),
    oneFits: pair('One offer fits both limits.', '只有一份报价符合两项限制。'),
    bothFit: pair('Both offers fit. Compare their full totals.', '两份报价都符合限制。再比较它们的总支出。'),
    best: pair('Lowest total that fits', '符合预算的最低总支出'),
    signingSpeech: pair('Offer {letter}. Fee at signing: {amount} dollars.', '方案 {letter}。签约费用 {amount} 美元。'),
    duringSpeech: pair('Offer {letter}. {amount} dollars due. Paid so far: {paid} dollars.', '方案 {letter}。本月应付 {amount} 美元。累计已付 {paid} 美元。'),
    endedSpeech: pair('Offer {letter}. Payments have ended. Total paid: {paid} dollars.', '方案 {letter}。已经还完。总支出 {paid} 美元。'),
    speechUnavailable: pair('Read-aloud ended early. Select “Read this month” to try again.', '朗读提前结束。可以点“朗读本月”再试一次。'),
    film: pair('Financing a car, a film from the Federal Trade Commission', '美国联邦贸易委员会短片：买车贷款'),
    playFilm: pair('Play the FTC film (English)', '播放联邦贸易委员会短片（英语）'),
    closeFilm: pair('Close the film', '关闭短片'),
    photoAlt: pair('An upright city bicycle with a front rack parked outside a house', '一辆装有前货架的城市自行车停在屋外'),
    voice: pair('Read-aloud voice', '朗读声音')
  };

  const quiz = [
    {
      q: pair('The whole $600 price of the bike is borrowed. What is the principal?', '买车的 600 美元全部靠借款。本金是多少？'),
      options: [pair('$600', '600 美元'), pair('$630', '630 美元'), pair('$6', '6 美元')],
      answer: 0,
      explain: pair('Principal is the amount borrowed. Interest and fees can raise the total paid above it.', '本金是借到的钱。加上利息和费用后，总支出可能高于本金。')
    },
    {
      q: pair('A loan asks for $50 each month for 10 months and $15 at signing. What is the total paid?', '一份报价要求每月付 50 美元，共付 10 个月，签约时再付 15 美元。总支出是多少？'),
      options: [pair('$500', '500 美元'), pair('$515', '515 美元'), pair('$650', '650 美元')],
      answer: 1,
      explain: pair('Ten payments add up to $500. Add the $15 signing fee once to get $515.', '十期月供合计 500 美元。签约费用只加一次，共 515 美元。')
    },
    {
      q: pair('A charges $104 for six months plus a $6 fee. How much does borrowing add to the $600 price?', 'A 每月付 104 美元，共六个月，再加 6 美元费用。借款比直接付 600 美元多花多少？'),
      options: [pair('$6', '6 美元'), pair('$24', '24 美元'), pair('$30', '30 美元')],
      answer: 2,
      explain: pair('A’s total is $630. Subtract the $600 principal. The $30 extra includes interest and the fee.', 'A 的总支出是 630 美元。减去 600 美元本金，多付的 30 美元包含利息和费用。')
    },
    {
      q: pair('A costs $104 per month and $6 at signing. B costs $55 per month and $12 at signing. Which fits $70 per month and $12 at signing?', 'A 月供 104 美元，签约费用 6 美元。B 月供 55 美元，签约费用 12 美元。每月最多付 70 美元，签约时最多付 12 美元。哪份符合预算？'),
      options: [pair('A only', '只有 A'), pair('B only', '只有 B'), pair('Both offers', '两份都符合')],
      answer: 1,
      explain: pair('B stays within $70 per month and exactly meets the signing limit. A’s monthly payment exceeds $70.', 'B 的月供低于 70 美元，签约费用也刚好符合上限。A 的月供超过了 70 美元。')
    },
    {
      q: pair('B has a smaller monthly payment than A. What explains why B still costs more overall?', 'B 的月供比 A 少，为什么总支出却比 A 多？'),
      options: [pair('B starts with a larger principal.', 'B 的本金更高。'), pair('B pays the upfront fee each month.', 'B 每个月都要付一次签约费。'), pair('B has more monthly payments and a higher signing fee.', 'B 的月供期数更多，签约费用也更高。')],
      answer: 2,
      explain: pair('Both borrow $600. B collects twelve $55 payments and a $12 fee. A’s six payments and $6 fee add up to less.', '两份方案都借 600 美元。B 要付十二期，每期 55 美元，再加 12 美元费用。A 的六期月供加 6 美元费用，总和更低。')
    },
    {
      q: pair('What does APR describe?', '年化利率（APR）表示什么？'),
      options: [pair('The yearly cost of borrowing as a percentage, including interest and certain fees', '按年折算的借款成本百分比，计入利息和某些贷款费用'), pair('The number of months left to pay', '剩余的还款月数'), pair('The exact dollar amount due every month', '每个月应付的具体金额')],
      answer: 0,
      explain: pair('APR expresses borrowing costs as an annual percentage. Check the payment schedule and fees to see how much is due.', '年化利率把借款成本按年表示。每期要付多少钱，要看还款安排和费用。')
    },
    {
      q: pair('A costs $630 in total. C has a lower APR and costs $639 in total. Both fit the budget. Which statement is true?', 'A 的总支出是 630 美元。C 的年化利率更低，总支出却是 639 美元。两份都符合预算。哪一句正确？'),
      options: [pair('C costs fewer dollars because its APR is lower.', 'C 的年化利率较低，所以花的钱较少。'), pair('A costs $9 less in total.', 'A 的总支出少 9 美元。'), pair('They cost the same because both fit.', '两份都符合预算，所以总支出相同。')],
      answer: 1,
      explain: pair('C’s lower yearly rate goes with a longer term. The dollar totals show that A saves $9 overall.', 'C 的年化利率较低，但还款时间更长。比较总支出，A 一共少付 9 美元。')
    },
    {
      q: pair('Neither offer fits the monthly budget. Which choice keeps spending within the limit?', '两份报价的月供都超出预算。哪种做法能避免超支？'),
      options: [pair('Choose the smaller payment even though it exceeds the limit.', '选月供较低的一份，即使仍然超出上限。'), pair('Compare APRs and spend above the limit.', '比较年化利率，然后接受超出预算的月供。'), pair('Wait, save more or look for a less expensive bike.', '先等一等、多存点钱，或找一辆更便宜的自行车。')],
      answer: 2,
      explain: pair('A lower price or more savings can make a purchase fit later. Either current offer would exceed the budget.', '价格降低或存够更多的钱，可能让将来的购买符合预算。眼下两份报价都会超支。')
    }
  ];

  const board = byId('credit-board');
  const monthSlider = byId('trail-month');
  const play = byId('trail-play');
  const monthOutput = byId('trail-month-output');
  const limit = byId('monthly-limit');
  const cash = byId('signing-limit');
  const carTerm = byId('car-term');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    lanes: ['A', 'B'], month: reduceMotion.matches ? lastMonth : 0,
    dragged: null, playing: !reduceMotion.matches, inView: false, swapAnnounced: false
  };
  let timer = null;
  let speechRequest = 0;

  function textNode(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function laneTemplate(index) {
    const lane = document.createElement('div');
    lane.className = 'credit-lane';
    lane.innerHTML = `
      <div class="lane-heading">
        <div class="lane-offer"><select class="lane-target"></select><span class="term-label"></span></div>
        <div class="lane-terms"><strong></strong><span></span></div>
      </div>
      <div class="timeline lane-grid" aria-hidden="true"><div class="signing-tile"></div></div>
      <div class="month-axis lane-grid" aria-hidden="true"><span>0</span></div>
      <div class="lane-totals">
        <span><span class="so-far-label"></span> <output class="paid-value" aria-live="off" data-noread></output></span>
        <span><span class="total-label"></span> <strong class="full-value" data-noread></strong></span>
      </div>
      <div class="paid-track" aria-hidden="true"><div class="paid-fill"></div><div class="paid-fee"></div><div class="principal-mark"></div></div>`;
    const timeline = lane.querySelector('.timeline');
    const axis = lane.querySelector('.month-axis');
    const tiles = [];
    for (let n = 1; n <= lastMonth; n++) {
      const tile = textNode('span', '', 'month-tile');
      tiles.push(tile);
      timeline.append(tile);
      axis.append(textNode('span', n));
    }
    const target = lane.querySelector('.lane-target');
    for (const letter of Object.keys(offers)) {
      const option = textNode('option', '');
      option.value = letter;
      target.append(option);
    }
    target.addEventListener('change', () => placeOffer(index, target.value));
    lane.addEventListener('dragover', event => {
      if (!state.dragged) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      lane.classList.add('is-drop');
    });
    lane.addEventListener('dragleave', event => {
      if (!lane.contains(event.relatedTarget)) lane.classList.remove('is-drop');
    });
    lane.addEventListener('drop', event => {
      if (!state.dragged) return;
      event.preventDefault();
      placeOffer(index, state.dragged);
      endDrag();
    });
    byId('credit-lanes').append(lane);
    return {
      lane, target, tiles, term: lane.querySelector('.term-label'),
      payment: lane.querySelector('.lane-terms strong'), fee: lane.querySelector('.lane-terms span'),
      signing: timeline.firstElementChild, totalLabel: lane.querySelector('.total-label'),
      paidLabel: lane.querySelector('.so-far-label'), full: lane.querySelector('.full-value'),
      paid: lane.querySelector('.paid-value'), fill: lane.querySelector('.paid-fill'), feeFill: lane.querySelector('.paid-fee')
    };
  }

  const lanes = state.lanes.map((_, index) => laneTemplate(index));
  const cards = Object.entries(offers).map(([letter, offer]) => {
    const card = document.createElement('div');
    card.className = 'offer-card';
    card.dataset.offer = letter;
    card.draggable = true;
    const name = textNode('span', '', 'offer-letter');
    const term = textNode('strong', '');
    const payment = textNode('span', '');
    const fee = textNode('span', '');
    const rate = textNode('span', '');
    card.append(name, term, payment, fee, rate);
    card.addEventListener('dragstart', event => {
      state.dragged = letter;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', letter);
    });
    card.addEventListener('dragend', endDrag);
    byId('offer-cards').append(card);
    return { offer, letter, labels: [name, term, payment, fee, rate] };
  });

  function endDrag() {
    state.dragged = null;
    lanes.forEach(({ lane }) => lane.classList.remove('is-drop'));
  }

  function placeOffer(index, letter) {
    const other = state.lanes.indexOf(letter);
    if (other !== -1) state.lanes[other] = state.lanes[index];
    state.lanes[index] = letter;
    state.swapAnnounced = true;
    renderLanes();
    renderBudget();
  }

  function renderLanes() {
    lanes.forEach((ui, index) => {
      const letter = state.lanes[index];
      const offer = offers[letter];
      ui.lane.dataset.offer = letter;
      ui.target.setAttribute('aria-label', tr(words.slots[index]));
      for (const option of ui.target.options) option.textContent = fmt(words.offer, { letter: option.value });
      ui.target.value = letter;
      ui.term.textContent = fmt(words.term, { n: offer.term });
      ui.payment.textContent = fmt(words.payment, { pay: dollars(offer.payment) });
      ui.fee.textContent = fmt(words.fee, { fee: dollars(offer.fee) });
      ui.signing.textContent = offer.fee ? dollars(offer.fee) : '–';
      ui.totalLabel.textContent = tr(words.total);
      ui.paidLabel.textContent = tr(words.paid);
      ui.full.textContent = dollars(total(offer));
      ui.tiles.forEach((tile, n) => {
        tile.style.setProperty('--tile-height', `${offer.payment / 104 * 37}px`);
        tile.classList.toggle('no-payment', n >= offer.term);
      });
    });
    if (state.swapAnnounced) {
      byId('swap-status').textContent = fmt(words.changed, { first: state.lanes[0], second: state.lanes[1] });
    }
    renderMonth();
  }

  function paidSoFar(offer) {
    return offer.fee + Math.min(offer.term, state.month) * offer.payment;
  }

  function renderMonth() {
    const month = state.month;
    const label = month === 0 ? tr(words.signing) : fmt(words.month, { n: month });
    monthSlider.value = month;
    monthSlider.setAttribute('aria-valuetext', label);
    monthOutput.textContent = label;
    const playLabel = tr(state.playing ? words.pause : month === lastMonth ? words.replay : words.resume);
    if (play.textContent !== playLabel) play.textContent = playLabel;
    const [first, second] = state.lanes.map(letter => offers[letter]);
    const gap = Math.abs(total(first) - total(second));
    const gapOutput = byId('trail-gap');
    if (gapOutput.textContent !== dollars(gap)) gapOutput.textContent = dollars(gap);
    board.classList.toggle('trails-complete', month >= Math.max(first.term, second.term));
    lanes.forEach((ui, index) => {
      const offer = offers[state.lanes[index]];
      const paid = paidSoFar(offer);
      ui.paid.textContent = dollars(paid);
      ui.fill.style.transform = `scaleX(${paid / trailScale})`;
      ui.feeFill.style.width = `${offer.fee / trailScale * 100}%`;
      ui.signing.classList.toggle('is-current', month === 0);
      ui.tiles.forEach((tile, n) => {
        tile.classList.toggle('is-paid', n < Math.min(offer.term, month));
        tile.classList.toggle('is-current', n + 1 === month);
      });
    });
  }

  function syncPlayback() {
    clearInterval(timer);
    timer = null;
    if (!state.playing || !state.inView || document.hidden) return;
    timer = setInterval(() => {
      state.month++;
      if (state.month === lastMonth) {
        state.playing = false;
        syncPlayback();
      }
      renderMonth();
    }, 500);
  }

  function budgetPlot(label, key, scale) {
    const plot = document.createElement('div');
    plot.className = 'budget-plot';
    const heading = textNode('h3', '');
    const graph = textNode('div', '', 'budget-graph');
    const marker = textNode('span', '', 'cap-marker');
    marker.setAttribute('aria-hidden', 'true');
    graph.append(marker);
    const rows = lanes.map(() => {
      const track = textNode('div', '', 'budget-track');
      const fill = textNode('div', '', 'budget-fill');
      fill.setAttribute('aria-hidden', 'true');
      const output = textNode('output', '');
      output.dataset.noread = '';
      output.setAttribute('aria-live', 'off');
      track.append(fill, output);
      graph.append(track);
      return { track, output };
    });
    plot.append(heading, graph);
    byId('budget-plots').append(plot);
    return { heading, graph, rows, label, key, scale };
  }

  const plots = [budgetPlot(words.paymentPlot, 'payment', 125), budgetPlot(words.signingPlot, 'fee', 21)];

  function renderBudget() {
    const caps = { payment: Number(limit.value), fee: Number(cash.value) };
    for (const [input, value] of [[limit, caps.payment], [cash, caps.fee]]) {
      byId(`${input.id}-output`).textContent = dollars(value);
      input.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${value} 美元` : `${value} US dollars`);
    }

    for (const plot of plots) {
      plot.heading.textContent = tr(plot.label);
      plot.graph.style.setProperty('--cap', `${caps[plot.key] / plot.scale * 100}%`);
      plot.rows.forEach(({ track, output }, index) => {
        const letter = state.lanes[index];
        const amount = offers[letter][plot.key];
        track.dataset.offer = letter;
        track.style.setProperty('--amount', `${amount / plot.scale * 100}%`);
        output.textContent = `${letter} ${dollars(amount)}`;
      });
    }

    const result = byId('budget-result');
    const eligible = [];
    const rows = state.lanes.map(letter => {
      const offer = offers[letter];
      const monthlyFits = offer.payment <= caps.payment;
      const signingFits = offer.fee <= caps.fee;
      if (monthlyFits && signingFits) eligible.push(letter);
      let status = words.fits;
      if (!monthlyFits && !signingFits) status = words.bothOver;
      else if (!monthlyFits) status = words.monthOver;
      else if (!signingFits) status = words.feeOver;
      const p = textNode('p', '', 'fit-status');
      const name = textNode('strong', `${letter} · `);
      name.dataset.noread = '';
      p.append(name, tr(status));
      return p;
    });

    const outcome = [words.neither, words.oneFits, words.bothFit][eligible.length];
    rows.push(textNode('p', tr(outcome), 'fit-outcome'));
    if (eligible.length) {
      const best = eligible.reduce((a, b) => total(offers[a]) < total(offers[b]) ? a : b);
      const summary = textNode('p', `${tr(words.best)} · `);
      const value = textNode('strong', `${best} ${dollars(total(offers[best]))}`);
      value.dataset.noread = '';
      summary.append(value);
      rows.push(summary);
    }
    // Slider movement only changes spoken status when an offer crosses a limit.
    const key = rows.map(row => row.textContent).join('\n');
    if (result.dataset.key !== key) {
      result.replaceChildren(...rows);
      result.dataset.key = key;
    }
  }

  function readActiveMonth() {
    if (!window.speechSynthesis) return;
    state.playing = false;
    syncPlayback();
    renderMonth();
    const speech = state.lanes.map(letter => {
      const offer = offers[letter];
      const month = state.month;
      if (month === 0) return fmt(words.signingSpeech, { letter, amount: offer.fee });
      if (month > offer.term) return fmt(words.endedSpeech, { letter, paid: total(offer) });
      return fmt(words.duringSpeech, { letter, amount: offer.payment, paid: paidSoFar(offer) });
    });
    const intro = monthOutput.textContent + (Lab.lang === 'zh' ? '。' : '.');
    const status = byId('speech-status');
    const request = ++speechRequest;
    status.hidden = true;
    Lab.speak([intro, ...speech].join(' '), { onend: ok => {
      if (!ok && request === speechRequest) status.hidden = false;
    } });
  }

  function renderCar() {
    const years = carTerm.value;
    const comparison = carTerms[years];
    const baseline = carTerms[3];
    const label = fmt(words.years, { n: years });
    const carDollars = value => {
      const amount = value.toLocaleString('en-US');
      return Lab.lang === 'zh' ? `${amount} 美元` : dollars(amount);
    };
    carTerm.setAttribute('aria-valuetext', label);
    byId('car-term-output').textContent = label;
    byId('car-years').textContent = label;
    byId('car-payment').textContent = carDollars(comparison.payment);
    byId('car-interest').textContent = carDollars(comparison.interest);
    byId('car-monthly-difference').textContent = carDollars(baseline.payment - comparison.payment);
    byId('car-interest-difference').textContent = carDollars(comparison.interest - baseline.interest);
    byId('car-interest-bar').style.transform = `scaleX(${comparison.interest / carTerms[6].interest})`;
  }

  play.addEventListener('click', () => {
    if (state.month === lastMonth) state.month = 0;
    state.playing = !state.playing;
    renderMonth();
    syncPlayback();
  });
  monthSlider.addEventListener('input', () => {
    state.month = Number(monthSlider.value);
    state.playing = false;
    byId('speech-status').hidden = true;
    renderMonth();
    syncPlayback();
  });
  const say = byId('trail-say');
  say.hidden = !window.speechSynthesis;
  say.addEventListener('click', readActiveMonth);
  limit.addEventListener('input', renderBudget);
  cash.addEventListener('input', renderBudget);
  carTerm.addEventListener('input', renderCar);
  document.addEventListener('visibilitychange', syncPlayback);
  reduceMotion.addEventListener('change', event => {
    if (!event.matches) return;
    state.playing = false;
    state.month = lastMonth;
    renderMonth();
    syncPlayback();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      state.inView = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0.15 });
    observer.observe(board);
  } else {
    state.inView = true;
    syncPlayback();
  }

  const filmButton = byId('credit-film-open');
  const film = byId('credit-film');
  filmButton.addEventListener('click', () => {
    if (!film.hidden) {
      film.replaceChildren();
      film.hidden = true;
      filmButton.textContent = tr(words.playFilm);
      filmButton.setAttribute('aria-expanded', 'false');
      return;
    }
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/h7BaLd0fdYc?autoplay=1&cc_load_policy=1';
    frame.title = tr(words.film);
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    film.append(frame);
    film.hidden = false;
    filmButton.textContent = tr(words.closeFilm);
    filmButton.setAttribute('aria-expanded', 'true');
  });

  const quizHost = byId('credit-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const next = quizHost.querySelector('.qnext');
  const question = quizHost.querySelector('.qtext');
  question.tabIndex = -1;
  const feedback = quizHost.querySelector('.feedback');
  const explanation = quizHost.querySelector('.explain');
  feedback.id = 'credit-quiz-feedback';
  explanation.id = 'credit-quiz-explanation';
  feedback.setAttribute('role', 'status');
  next.setAttribute('aria-describedby', `${feedback.id} ${explanation.id}`);
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt') && event.detail === 0) next.focus();
    if (event.target.closest('.qnext')) question.focus();
  });

  // Register fixed copy and the full quote and quiz pools. Slider readouts use live speech.
  const rowsFor = entries => entries.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const labelValues = (letter, offer) => [
    [words.offer, 'letter', letter],
    [words.term, 'n', offer.term],
    [words.payment, 'pay', dollars(offer.payment)],
    [words.fee, 'fee', dollars(offer.fee)],
    [words.rate, 'apr', offer.apr]
  ];
  const translationText = (node, attr, fallback) => {
    if (node.dataset[attr] == null) return fallback;
    const template = document.createElement('template');
    template.innerHTML = node.dataset[attr];
    return template.content.textContent.trim();
  };
  const fixedCopy = [...document.querySelectorAll('.credit-lesson [data-zh], .credit-lesson [data-zh-html]')]
    .map(node => pair(
      translationText(node, 'enHtml', node.dataset.en ?? node.textContent.trim()),
      translationText(node, 'zhHtml', node.dataset.zh)
    ));
  const fixedLabels = [
    words.paid, words.total, words.pause, words.resume, words.replay, words.paymentPlot, words.signingPlot,
    words.fits, words.monthOver, words.feeOver, words.bothOver, words.neither, words.oneFits, words.bothFit,
    words.best, words.speechUnavailable, words.playFilm, words.closeFilm, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
  ];
  const quoteLabels = cards.flatMap(({ letter, offer }) => labelValues(letter, offer)
    .map(([text, key, value]) => pair(
      text.en.replace(`{${key}}`, value),
      text.zh.replace(`{${key}}`, value)
    )));
  Lab.readAll(() => [
    ...rowsFor([...fixedCopy, ...fixedLabels, ...quoteLabels]),
    ...Lab.blockTexts(document.querySelector('.credit-lesson'))
  ]);
  Lab.registerPool(() => rowsFor(quiz.flatMap(item => [
    item.q, ...item.options, item.explain,
    pair(Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh)
  ])));

  Lab.onLang(() => {
    cards.forEach(({ letter, offer, labels }) => {
      labelValues(letter, offer).forEach(([text, key, value], index) => {
        labels[index].textContent = fmt(text, { [key]: value });
      });
    });
    speechRequest++;
    const speechStatus = byId('speech-status');
    speechStatus.textContent = tr(words.speechUnavailable);
    speechStatus.hidden = true;
    document.querySelector('.real-bike img').alt = tr(words.photoAlt);
    const frame = film.querySelector('iframe');
    if (frame) frame.title = tr(words.film);
    filmButton.textContent = tr(frame ? words.closeFilm : words.playFilm);
    const voice = document.querySelector('.lab-voice');
    const theme = document.querySelector('.lab-theme');
    for (const [button, label] of [[voice, words.voice], [theme, Lab.UI.theme]]) {
      if (!button) continue;
      button.title = tr(label);
      button.setAttribute('aria-label', tr(label));
    }
    document.querySelector('.lab-nav .home')?.setAttribute('aria-label', tr(Lab.UI.home));
    if (Lab.subject) document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label', tr(Lab.subject));
    renderLanes();
    renderBudget();
    renderCar();
  });

  Lab.ready(() => {
    if (Lab.topic) return;
    const heading = document.querySelector('.credit-hero h1');
    const titleText = pair(heading.dataset.en ?? heading.textContent, heading.dataset.zh);
    const crumb = document.querySelector('.lab-nav .crumb');
    const title = textNode('span', '', 't');
    crumb?.append(title);
    Lab.onLang(() => {
      title.textContent = `/ ${tr(titleText)}`;
      document.title = `${tr(titleText)} · ${tr(Lab.UI.home)}`;
    });
  });
})();
