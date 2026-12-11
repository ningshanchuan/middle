(() => {
  'use strict';

  const bi = (en, zh) => ({ en, zh });
  const routes = {
    west: {
      name: bi('Rotterdam to Duisburg', '鹿特丹至杜伊斯堡'), hours: 8,
      cargo: bi('A Dutch workshop ships hubs to a German wheel builder.', '荷兰工厂把花鼓送往德国的车轮组装厂。')
    },
    east: {
      name: bi('Duisburg to Poznań', '杜伊斯堡至波兹南'), hours: 12,
      cargo: bi('A German workshop ships assembled wheels to a bicycle shop in Poland.', '德国工厂把组装好的车轮送往波兰的自行车店。')
    }
  };
  const lanes = {
    separate: { sets: 3, story: bi('With separate rules, the seller in this model prepares two extra sets of documents.', '在模拟中，两地规则各不相同时，卖家要多准备两套文件。') },
    shared: { sets: 1, story: bi('With shared rules, the model shipment uses one set of documents for both markets.', '在模拟中，两地共用规则时，这批货只需准备一套文件。') }
  };
  const note = {
    front: {
      alt: bi('Front of a 20 euro specimen banknote with a Gothic window', '20 欧元纸币样张正面，有一扇哥特式窗户'),
      story: bi('The front of the €20 note shows a Gothic-style window. Look for the pointed arches.', '20 欧元纸币正面有一扇哥特式窗户。留意上方的尖拱。')
    },
    back: {
      alt: bi('Back of a 20 euro specimen banknote with a Gothic bridge', '20 欧元纸币样张背面，有一座哥特式桥梁'),
      story: bi('A bridge spans the back of the note. Its arches are drawn in the Gothic style.', '纸币背面有一座桥，桥拱也是哥特式的。')
    }
  };
  const countries = {
    netherlands: bi('Netherlands', '荷兰'), germany: bi('Germany', '德国'), poland: bi('Poland', '波兰')
  };
  const freedoms = {
    goods: {
      title: bi('Wheels reach the shop', '车轮运到店里'), from: countries.germany, to: countries.poland,
      text: bi('The German workshop sells wheels to a Polish shop. Goods are physical products people can buy or sell.', '德国工厂把车轮卖给波兰车店。商品是可以交易的实物。')
    },
    services: {
      title: bi('A repair business takes a job abroad', '维修公司跨境接单'), from: countries.netherlands, to: countries.germany,
      text: bi('A Dutch company maintains the German workshop’s equipment. The work it sells is a service.', '荷兰公司为德国工厂维护设备。它提供的维修工作就是服务。')
    },
    people: {
      title: bi('A mechanic takes a new job', '维修技师跨境就业'), from: countries.poland, to: countries.germany,
      text: bi('A Polish bicycle mechanic takes a job in Germany. EU citizens can generally work in another member country.', '一位波兰自行车维修技师去德国工作。欧盟公民通常可以在其他成员国就业。')
    },
    capital: {
      title: bi('An investor helps buy tools', '跨境投资添置工具'), from: countries.netherlands, to: countries.poland,
      text: bi('A Dutch investor helps a Polish shop buy tools. Capital is money or other assets used to invest.', '荷兰投资者出资帮波兰车店添置工具。用于投资的资金或其他资产叫资本。')
    }
  };
  const steps = {
    rail: bi('The train carries the crate.', '列车载着货箱前行。'),
    shared: bi('Before departure: one set of forms.', '发货前准备一套文件。'),
    separate: bi('Before departure: three sets of forms.', '发货前准备三套文件。'),
    truck: bi('A truck takes the crate.', '卡车接过货箱。'),
    west: bi('In Duisburg, hubs become wheels.', '花鼓在杜伊斯堡装进车轮。'),
    east: bi('The wheels reach the shop.', '车轮运抵波兹南车店。')
  };
  const motionLabels = {
    pause: bi('Pause', '暂停'),
    play: bi('Play', '播放')
  };
  const base = 120;
  const rate = 4;
  const fee = 12;
  const spokenQuizUI = text => text.replace(/[✅❌🎉▶↺]/gu, '').trim();
  const euro = number => bi(`€${number}`, `${number} 欧元`);
  const zloty = number => bi(`${number} zł`, `${number} 兹罗提`);

  function ledgerFor(route, lane, convert) {
    const sets = lanes[lane].sets;
    const hours = routes[route].hours + sets;
    const paper = sets * 6;
    const subtotal = base + paper;
    const needsExchange = route === 'east' && convert;
    const payment = needsExchange ? zloty(subtotal * rate + fee) : euro(subtotal);
    return {
      'receipt-route': routes[route].name,
      sets: bi(`${sets} ${sets === 1 ? 'set' : 'sets'}`, `${sets} 套`),
      hours: bi(`${hours} hours`, `${hours} 小时`),
      base: euro(base),
      paper: euro(paper),
      fee: needsExchange ? zloty(fee) : euro(0),
      total: payment,
      'ledger-math': needsExchange
        ? bi(`€${base} + €${paper} = €${subtotal}. Convert at 4 złoty per euro, then add ${fee} złoty.`, `${base} 欧元加 ${paper} 欧元，共 ${subtotal} 欧元。按 1 欧元兑 ${rate} 兹罗提换算，再加 ${fee} 兹罗提。`)
        : bi(`€${base} for goods and freight + €${paper} for paperwork = €${subtotal}.`, `货款和运费 ${base} 欧元，加上文书费 ${paper} 欧元，共 ${subtotal} 欧元。`),
      'shipment-status': bi(`Delivery in ${hours} hours. The buyer pays ${payment.en}.`, `${hours} 小时后到货。买家实付 ${payment.zh}。`)
    };
  }

  function exchangeFor(amount) {
    return {
      'invoice-value': euro(amount),
      'converted-value': zloty(amount * rate),
      'bank-fee': zloty(fee),
      'shop-total': zloty(amount * rate + fee)
    };
  }

  const quiz = [
    { q: bi('How can shared product rules make a shipment cheaper?', '共用产品规则为什么可能降低运输成本？'),
      options: [bi('They can reduce repeat paperwork.', '可以减少重复办理的文件。'), bi('They make trucks use less fuel.', '可以减少卡车耗油量。'), bi('They set all goods at the same price.', '可以让所有商品同价。')], answer: 0,
      explain: bi('When both markets accept the paperwork, a seller can save time and pay fewer fees.', '两地都接受同一套文件时，卖家就能节省时间，少付审核费。') },
    { q: bi('In the model, wheels go from Duisburg to Poznań. Which part shows specialization?', '在模型里，车轮从杜伊斯堡运到波兹南。哪个环节体现了专业化？'),
      options: [bi('Every workshop makes the entire bicycle.', '每家工厂都独立生产整辆自行车。'), bi('One workshop makes hubs and another builds wheels.', '一家工厂做花鼓，另一家组装车轮。'), bi('The shop pays in złoty.', '车店用兹罗提付款。')], answer: 1,
      explain: bi('Specialization means focusing on a particular job. Trade connects businesses that do different jobs.', '专业化就是集中做好某一项工作。贸易把分工不同的企业联系起来。') },
    { q: bi('Which statement about Poland is true?', '关于波兰，哪种说法正确？'),
      options: [bi('It uses the euro and is outside the EU.', '它使用欧元，但不属于欧盟。'), bi('It uses the euro because it is in the EU.', '它是欧盟成员，所以使用欧元。'), bi('It belongs to the EU and uses the złoty.', '它是欧盟成员，使用兹罗提。')], answer: 2,
      explain: bi('EU membership and euro-area membership are different. Poland belongs to the EU and keeps its own currency.', '欧盟成员资格和欧元区成员资格是两回事。波兰是欧盟成员，仍使用自己的货币。') },
    { q: bi('At 4 złoty per euro, what is a €126 invoice in złoty before fees?', '按 1 欧元兑换 4 兹罗提计算，126 欧元在加手续费前折合多少兹罗提？'),
      options: [bi('130 złoty', '130 兹罗提'), bi('504 złoty', '504 兹罗提'), bi('516 złoty', '516 兹罗提')], answer: 1,
      explain: bi('Multiply 126 by 4 to get 504 złoty. The model adds the 12-złoty bank fee afterward.', '126 乘以 4 得 504 兹罗提。模型随后才加上 12 兹罗提的银行手续费。') },
    { q: bi('The trip takes eight hours. Paperwork falls from three hours to one. What is the new total?', '运输本身要 8 小时，审核从 3 小时减到 1 小时。现在一共要多久？'),
      options: [bi('8 hours', '8 小时'), bi('9 hours', '9 小时'), bi('11 hours', '11 小时')], answer: 1,
      explain: bi('Add eight hours of travel and one hour of paperwork. The model saves two hours.', '8 小时运输加 1 小时审核，共 9 小时，比原来少 2 小时。') },
    { q: bi('A Dutch company repairs equipment at a German workshop. Which freedom does that illustrate?', '荷兰公司为德国工厂维修设备。这个例子体现了哪种自由流动？'),
      options: [bi('Services', '服务'), bi('Goods', '商品'), bi('Capital', '资本')], answer: 0,
      explain: bi('The company sells repair work across a border. Repair work is a service.', '公司跨境提供的是维修工作，所以这是服务的流动。') },
    { q: bi('Which cost is a currency conversion fee?', '哪一项属于货币兑换手续费？'),
      options: [bi('A tax on an imported product', '对进口商品征收的税'), bi('A charge for filing product documents', '提交产品文件的费用'), bi('A charge from a bank for exchanging euros and złoty', '银行兑换欧元和兹罗提时收的费用')], answer: 2,
      explain: bi('The bank charges for exchanging currencies. The paperwork charge comes from documenting the shipment.', '银行因兑换货币收手续费。审核费用则来自准备和审核货运文件。') },
    { q: bi('What could change a real delivery time that this ledger leaves out?', '哪一项会影响实际到货时间，但没有计入这张模拟账单？'),
      options: [bi('The model’s stated travel time', '模型设定的运输时间'), bi('Traffic that delays the final truck', '最后一段卡车运输遇到堵车'), bi('The model’s one hour per set of documents', '模型给每套文件设定的 1 小时')], answer: 1,
      explain: bi('The ledger uses fixed travel and paperwork times. In real life, traffic can add delays.', '账单使用固定的运输和审核时间。现实中，堵车可能使货物晚到。') }
  ];

  Lab.ready(() => {
    const $ = Lab.$;
    const $$ = Lab.$$;
    const stage = $('#route-map');
    const animation = window.MarketScene($('#route-canvas'));
    const slider = $('#journey');
    const journeyValue = $('#journey-value');
    const motion = $('#motion');
    const fullJourney = $('#full-journey');
    const convert = $('#convert');
    const invoice = $('#invoice');
    const crate = $('#crate');
    const board = $('#lane-board');
    const laneButtons = $$('button[data-lane]', board);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const title = bi('How Europe’s Single Market Works', '货物怎样跨境：欧洲单一市场');
    const standards = bi('PEP Grade 7 geography · Georgia SS6E8a–d', '人教版七年级地理 · 美国佐治亚州 SS6E8a–d');
    const staticLabels = $$('[data-market-read]');
    if (!Lab.topic && $('.lab-nav .crumb')) {
      const item = document.createElement('span');
      item.className = 't market-crumb';
      const label = document.createElement('span');
      label.dataset.zh = title.zh;
      label.textContent = title.en;
      item.append('/ ', label);
      $('.lab-nav .crumb').append(item);
    }
    let route = 'west';
    let fullRoute = true;
    let lane = 'shared';
    let freedom = 'goods';
    let side = 'front';
    let progress = .16;
    let playing = !reduced.matches;
    let inView = false;
    let previousTime = null;
    let frame = 0;
    let lastStep;
    let drag = null;

    function readable(node, text) {
      // The shared reader can otherwise skip single words and numeric labels.
      node.lang = Lab.lang;
      node.dataset.readPara = JSON.stringify(text ? [text] : []);
    }

    function set(id, label) {
      const element = document.getElementById(id);
      const value = Lab.L(label);
      if (element.textContent !== value) element.textContent = value;
      if (!element.classList.contains('sr-market')) readable(element, value);
    }
    function select(selector, key, value) {
      $$(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === value)));
    }

    function draw(position = Math.min(progress, 1)) {
      const leg = fullRoute ? (position < .5 ? 'west' : 'east') : route;
      const local = fullRoute
        ? (leg === 'west' ? Math.min(1, position / .45) : (position - .5) / .5)
        : position;
      const phase = animation.render(leg, lane, local, fullRoute);
      const step = phase === 'arrive' ? leg : phase;
      if (stage.dataset.route !== leg) stage.dataset.route = leg;
      const percent = Math.round(position * 100);
      if (slider.valueAsNumber !== percent) slider.valueAsNumber = percent;
      const percentText = `${percent}%`;
      if (journeyValue.value !== percentText || journeyValue.lang !== Lab.lang) set('journey-value', bi(percentText, percentText));
      if (lastStep !== step) {
        set('journey-step', steps[step]);
        lastStep = step;
      }
      const description = `${percentText}. ${Lab.L(steps[step])}`;
      if (slider.getAttribute('aria-valuetext') !== description) slider.setAttribute('aria-valuetext', description);
    }

    function tick(time) {
      frame = 0;
      if (previousTime !== null) {
        const delta = Math.min(50, time - previousTime) / (fullRoute ? 14000 : 7000);
        progress = progress + delta > 1.07 ? 0 : progress + delta;
      }
      previousTime = time;
      draw();
      updateFrame();
    }

    function updateFrame() {
      if (playing && inView && !document.hidden) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = null;
      }
    }

    function setPlaying(value) {
      playing = value;
      set('motion', playing ? motionLabels.pause : motionLabels.play);
      updateFrame();
    }

    function renderDispatch() {
      board.dataset.lane = lane;
      $('#exchange').hidden = route !== 'east';
      set('cargo-story', routes[route].cargo);
      set('lane-story', lanes[lane].story);
      select('button[data-route]', 'route', route);
      select('button[data-lane]', 'lane', lane);
      Object.entries(ledgerFor(route, lane, convert.checked)).forEach(([id, label]) => set(id, label));
    }

    function changeLane(next) {
      lane = next;
      previewLeg();
    }

    function previewLeg() {
      fullRoute = false;
      fullJourney.setAttribute('aria-pressed', 'false');
      progress = 0;
      renderDispatch();
      draw();
    }

    function renderExchange(announce = false) {
      const values = exchangeFor(invoice.valueAsNumber);
      Object.entries(values).forEach(([id, label]) => set(id, label));
      invoice.setAttribute('aria-valuetext', Lab.L(values['invoice-value']));
      if (announce) set('invoice-status', values['shop-total']);
    }

    function renderNote() {
      const image = $('#banknote');
      const source = `european-single-market/euro-${side}.jpg`;
      if (image.getAttribute('src') !== source) image.src = source;
      image.alt = Lab.L(note[side].alt);
      set('note-story', note[side].story);
      select('button[data-side]', 'side', side);
    }

    function renderFreedom(animate = false) {
      const exhibit = freedoms[freedom];
      set('freedom-title', exhibit.title);
      set('freedom-text', exhibit.text);
      set('freedom-from', exhibit.from);
      set('freedom-to', exhibit.to);
      const token = $('#freedom-token');
      token.textContent = $(`button[data-freedom="${freedom}"] i`).textContent;
      token.getAnimations().forEach(animation => animation.cancel());
      if (animate && !reduced.matches) {
        token.animate([{ transform: 'translateX(-65%)' }, { transform: 'translateX(0)' }], { duration: 480, easing: 'ease-out' });
      }
      select('button[data-freedom]', 'freedom', freedom);
    }

    function dropTarget(event) {
      return laneButtons.find(button => {
        const box = button.getBoundingClientRect();
        return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
      });
    }

    crate.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      crate.setPointerCapture(drag.id);
      crate.classList.add('dragging');
    });
    crate.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      crate.style.transform = `translate(${event.clientX - drag.x}px, ${event.clientY - drag.y}px)`;
      const target = dropTarget(event);
      laneButtons.forEach(button => button.classList.toggle('drop-target', button === target));
    });
    // Keep a crate drag from reaching the browser's swipe and tap recognizers.
    crate.addEventListener('touchmove', event => { if (event.cancelable) event.preventDefault(); }, { passive: false });
    function endDrag(event) {
      if (drag?.id !== event.pointerId) return;
      const target = event.type === 'pointerup' && dropTarget(event);
      drag = null;
      crate.classList.remove('dragging');
      crate.style.transform = '';
      laneButtons.forEach(button => button.classList.remove('drop-target'));
      if (target) changeLane(target.dataset.lane);
    }
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => crate.addEventListener(type, endDrag));

    laneButtons.forEach(button => { button.onclick = () => changeLane(button.dataset.lane); });
    $$('button[data-route]').forEach(button => { button.onclick = () => {
      route = button.dataset.route;
      previewLeg();
    }; });
    $$('button[data-side]').forEach(button => { button.onclick = () => { side = button.dataset.side; renderNote(); }; });
    $$('button[data-freedom]').forEach(button => { button.onclick = () => { freedom = button.dataset.freedom; renderFreedom(true); }; });
    convert.addEventListener('change', renderDispatch);
    invoice.addEventListener('input', () => renderExchange());
    invoice.addEventListener('change', () => renderExchange(true));
    fullJourney.onclick = () => {
      fullRoute = true;
      fullJourney.setAttribute('aria-pressed', 'true');
      progress = .16;
      draw();
    };
    motion.onclick = () => {
      if (!playing && progress >= 1) progress = 0;
      setPlaying(!playing);
      draw();
    };
    slider.addEventListener('focus', () => setPlaying(false));
    slider.addEventListener('input', () => {
      setPlaying(false);
      progress = Number(slider.value) / 100;
      draw();
    });
    reduced.addEventListener('change', event => {
      if (event.matches) {
        setPlaying(false);
        $('#freedom-token').getAnimations().forEach(animation => animation.cancel());
      }
    });
    document.addEventListener('visibilitychange', updateFrame);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateFrame();
    }).observe(stage);
    new ResizeObserver(() => {
      animation.resize();
      draw();
    }).observe(stage);

    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const question = $('.qtext', quizHost);
    const feedback = $('.feedback', quizHost);
    const next = $('.qnext', quizHost);
    const explanation = $('.explain', quizHost);
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    explanation.id = 'quiz-explanation';
    next.setAttribute('aria-describedby', explanation.id);
    function readQuizUI() {
      [feedback, next].forEach(node => readable(node, spokenQuizUI(node.textContent)));
      const score = $('span[data-noread]', question);
      if (score) readable(question, spokenQuizUI(score.textContent));
      else question.removeAttribute('data-read-para');
    }
    new MutationObserver(readQuizUI).observe(quizHost, { childList: true, subtree: true });
    quizHost.addEventListener('click', event => {
      if (event.detail !== 0) return;
      if (event.target.closest('.opt')) next.focus();
      else if (event.target === next) question.focus();
    });

    Lab.onLang(lang => {
      if (!Lab.topic) document.title = `${Lab.L(title)} · ${Lab.L(Lab.UI.home)}`;
      lastStep = null;
      renderDispatch();
      renderExchange(true);
      renderNote();
      renderFreedom();
      setPlaying(playing);
      draw();
      staticLabels.forEach(node => {
        const copy = node.cloneNode(true);
        copy.querySelectorAll('rt').forEach(annotation => annotation.remove());
        readable(node, copy.textContent.trim());
      });
      $$('.market-section [data-zh-alt]').forEach(image => {
        image.dataset.enAlt ??= image.alt;
        image.alt = lang === 'zh' ? image.dataset.zhAlt : image.dataset.enAlt;
      });
      $$('.market-section [data-zh-label]').forEach(group => {
        group.dataset.enLabel ??= group.getAttribute('aria-label');
        group.setAttribute('aria-label', lang === 'zh' ? group.dataset.zhLabel : group.dataset.enLabel);
      });
      const voice = $('.lab-nav .lab-voice');
      if (voice) voice.setAttribute('aria-label', Lab.L(bi('Read-aloud voice', '朗读声音')));
      const footer = $('.lab-footer > p');
      if (footer) footer.textContent = Lab.L(standards);
    });

    if (Lab.collectAll) {
      const ledgerPool = Object.keys(routes).flatMap(leg => Object.keys(lanes).flatMap(rule =>
        [false, true].flatMap(exchange => Object.values(ledgerFor(leg, rule, exchange)))));
      const exchangePool = [];
      for (let amount = Number(invoice.min); amount <= Number(invoice.max); amount += Number(invoice.step)) {
        exchangePool.push(...Object.values(exchangeFor(amount)));
      }
      const uiFormat = (label, values) => bi(...['en', 'zh'].map(lang => label[lang].replace(/\{(\w+)\}/g, (_, key) => values[key])));
      const wrong = quiz.map(item => bi(...['en', 'zh'].map(lang => Lab.UI.wrong[lang] + item.options[item.answer][lang])));
      const scores = Array.from({ length: quiz.length + 1 }, (_, s) => uiFormat(Lab.UI.done, { s, t: quiz.length }));
      const counters = quiz.map((_, i) => uiFormat(Lab.UI.q, { n: i + 1, t: quiz.length }));
      const percents = Array.from({ length: 101 }, (_, value) => bi(`${value}%`, `${value}%`));
      const quizUI = [...wrong, ...scores, ...counters, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]
        .map(pair => bi(spokenQuizUI(pair.en), spokenQuizUI(pair.zh)));
      const pairs = [
        ...Object.values(routes).map(leg => leg.cargo), ...Object.values(lanes).map(rule => rule.story),
        ...Object.values(note).flatMap(Object.values), ...Object.values(freedoms).flatMap(Object.values),
        ...Object.values(steps), ...Object.values(motionLabels), ...ledgerPool, ...exchangePool, ...percents,
        ...quiz.flatMap(item => [item.q, ...item.options, item.explain]), ...quizUI, title, standards,
        ...$$('[data-nav]').map(section => bi(section.dataset.nav, section.dataset.navZh)),
        ...staticLabels.filter(node => node.dataset.zh).map(node => bi(node.dataset.en ?? node.textContent, node.dataset.zh))
      ];
      Lab.registerPool(pairs.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]));
      // Folded content and conditional labels still belong in the recording script.
      Lab.registerPool(() => {
        const closed = $$('.market-section details:not([open])');
        const exchange = $('#exchange');
        const wasHidden = exchange.hidden;
        closed.forEach(details => { details.open = true; });
        exchange.hidden = false;
        try {
          return [...closed.flatMap(details => Lab.blockTexts(details)), ...Lab.blockTexts(exchange)];
        } finally {
          closed.forEach(details => { details.open = false; });
          exchange.hidden = wasHidden;
        }
      });
    }
  });
})();
