(() => {
  "use strict";

  const pair = (en, zh) => ({ en, zh });
  const byId = id => document.getElementById(id);
  const local = value => Lab.L(value);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const money = (value, digits = 0) => "$" + value.toLocaleString("en-US", {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  });

  const ui = {
    unused: pair("The stand runs on the founder’s money.", "小摊暂时只靠创始人出资。"),
    supplies: pair("The stand can buy more lemons and cups.", "小摊可以买更多柠檬和杯子了。"),
    expanded: pair("A second stand opens down the street.", "街那头开起了第二家小摊。"),
    replay: pair("Same headlines, same price moves.", "新闻和价格变化与上一轮相同。"),
    fresh: pair("A new run is ready.", "新一轮市场开始了。"),
    advance: pair("A year passes. Compare the three paths.", "又过了一年。对比三条曲线。"),
    bought: pair("Bought one share at the displayed price.", "已按显示的价格买入一股。"),
    sold: pair("Sold one share at the displayed price.", "已按显示的价格卖出一股。"),
    complete: pair("★ Twelve years explored. Replay to try a different approach.", "★ 已走完 12 年。可以重跑一轮，试试不同做法。"),
    expensive: pair("This share costs more than your cash balance.", "现金余额不足以买入一股。"),
    noShares: pair("You have no shares in this company to sell.", "你没有这家公司的股票可卖。"),
    playOffer: pair("Replay the opening", "重播开张过程"),
    pauseOffer: pair("Pause the opening", "暂停开张动画"),
    resumeOffer: pair("Resume the opening", "继续开张动画"),
    play: pair("Fly 40 years", "飞过 40 年"),
    pause: pair("Pause flight", "暂停飞行"),
    resume: pair("Resume flight", "继续飞行"),
    playBubble: pair("Replay the price surge", "重播股价热潮"),
    pauseBubble: pair("Pause the timeline", "暂停时间线"),
    resumeBubble: pair("Resume the timeline", "继续播放时间线"),
    yearAxis: pair("Year", "年份"),
    startAxis: pair("Start", "起点"),
    endAxis: pair("After the rush", "热潮过后"),
    subject: pair("Economics", "经济学"),
    curriculum: pair("Curriculum connections · Percentages, statistical graphs and economic life.", "课程拓展 · 百分数、统计图与经济生活。"),
    unmatched: pair("Orders waiting · The offer is below the asking price.", "等待成交 · 买家出价低于卖家要价。")
  };

  const companies = [
    pair("Sunny Lemonade", "晴天柠檬水"),
    pair("Kite Bicycle Works", "风筝自行车"),
    pair("River Water Filters", "河湾净水器"),
    pair("Pocket Games", "口袋游戏")
  ];

  const exhibit = [
    [pair("A modest start", "平静的开端"), pair("Buyers look at what the company earns today.", "买家先看公司现在能赚多少钱。")],
    [pair("Good news", "好消息来了"), pair("Orders rise. People start to expect higher profits.", "订单增加，人们开始期待更高的利润。")],
    [pair("Buying takes off", "买入热潮"), pair("Prices jump as buyers expect someone else to pay even more.", "买家相信还会有人出更高的价，成交价大涨。")],
    [pair("The rush ends", "热潮退去"), pair("Sales disappoint. Buyers pull back and the price drops.", "销量低于预期。买家退场，价格下跌。")]
  ];

  const verified = pair("Confirmed news", "已证实的消息");
  const unverified = pair("Unverified rumor", "未经证实的传闻");
  const broad = pair("Market news", "市场消息");

  const headlines = [
    {
      kind: verified, title: pair("A drink sells out", "新饮品卖断货"),
      story: pair("Sunny Lemonade’s new ginger fizz sells out at the summer fair.", "晴天柠檬水的新品姜汁气泡饮在夏日集市卖断了货。"),
      impact: pair("Stronger sales raise hopes for higher profits.", "销量走强，人们对未来利润的预期提高。"),
      effect: [.32, .02, .01, 0]
    }, {
      kind: verified, title: pair("A factory fire closes the bottling line", "工厂失火，灌装线停产"),
      story: pair("Sunny Lemonade cannot bottle its drinks while repairs are underway.", "工厂维修期间，晴天柠檬水没法灌装饮料。"),
      impact: pair("Lost sales and repairs squeeze the company’s expected profit.", "销量损失和维修开支挤压了预期利润。"),
      effect: [-.43, .04, .02, .03]
    }, {
      kind: unverified, title: pair("A rumor spreads before the game launches", "新游戏上线前的传闻"),
      story: pair("A group chat says Pocket Games has a hit. Nobody can verify the claim.", "群聊里有人说口袋游戏要出爆款。这一说法还无法核实。"),
      impact: pair("Excited buyers push the price up before sales figures arrive.", "销售数据还没出来，兴奋的买家就把价格推高了。"),
      effect: [.01, .03, 0, .37]
    }, {
      kind: broad, title: pair("Families put off extra purchases", "许多家庭推迟非必要消费"),
      story: pair("Business slows across town. People buy fewer drinks, bikes and games.", "全城生意变淡。饮品、自行车和游戏的销量都下降了。"),
      impact: pair("Several companies can fall together when the economy slows.", "经济放缓时，好几家公司的股价可能一起下跌。"),
      effect: [-.23, -.21, -.13, -.25]
    }, {
      kind: verified, title: pair("More families ride to school", "更多家庭骑车上学"),
      story: pair("Kite Bicycle Works gets more orders after new bike paths open.", "新自行车道开通后，风筝自行车接到了更多订单。"),
      impact: pair("More orders can lift expected bike profits.", "订单变多，自行车公司的预期利润可能上升。"),
      effect: [.03, .30, .04, .01]
    }, {
      kind: verified, title: pair("Filters get cheaper to make", "净水器生产成本下降"),
      story: pair("River Water Filters figures out how to make its filters at lower cost.", "河湾净水器找到一种降低生产成本的方法。"),
      impact: pair("With lower costs, the same sales can leave more profit.", "成本更低，同样的销量可能带来更多利润。"),
      effect: [.02, .03, .27, .02]
    }, {
      kind: verified, title: pair("The game sells slowly", "游戏销量低于预期"),
      story: pair("Pocket Games releases its sales numbers. The launch falls short of expectations.", "口袋游戏公布了销量。新游戏上市后的表现低于预期。"),
      impact: pair("Some buyers lower what they are willing to pay.", "有些买家愿意出的价变低了。"),
      effect: [.03, .07, .02, -.31]
    }, {
      kind: verified, title: pair("Bottling starts again", "灌装线重新开工"),
      story: pair("Sunny Lemonade repairs its bottling line. Drinks return to shop shelves.", "晴天柠檬水修好了灌装线，饮料重新摆上货架。"),
      impact: pair("Being able to fill orders again raises hopes for future sales.", "公司又能按时交货了，大家对未来销量更有信心。"),
      effect: [.36, .04, .07, .02]
    }, {
      kind: broad, title: pair("A busy year across town", "全城生意忙起来"),
      story: pair("Shops have a busy year, and several companies report higher sales.", "商店今年客流旺，好几家公司都报告销量增加。"),
      impact: pair("A broad lift in demand can move many prices at once.", "需求普遍增加时，许多股价可能同时上涨。"),
      effect: [.17, .22, .16, .19]
    }, {
      kind: verified, title: pair("Bicycle parts get more expensive", "自行车零件涨价"),
      story: pair("Kite Bicycle Works pays more for parts. It still sells each bike for the old price.", "风筝自行车采购零件更贵了，成车却仍按原价卖。"),
      impact: pair("Higher costs can leave less profit from each sale.", "成本增加，每卖出一辆车剩下的利润可能就少了。"),
      effect: [.05, -.26, .04, .04]
    }, {
      kind: verified, title: pair("A city orders filters", "一座城市订购了净水器"),
      story: pair("River Water Filters wins a large order to supply public buildings.", "河湾净水器接到一笔为公共建筑供应设备的大订单。"),
      impact: pair("The order improves sales prospects for one business.", "订单改善了这家公司的销售前景。"),
      effect: [.06, .05, .25, .04]
    }, {
      kind: broad, title: pair("The companies find steadier demand", "几家公司的需求趋于稳定"),
      story: pair("The four businesses end the year with more regular orders.", "到了年末，四家公司的订单都比以前稳定。"),
      impact: pair("Even with similar news, prices need not move by the same amount.", "即使消息相近，各家股价的涨跌幅也可能不同。"),
      effect: [.11, .05, .10, .13]
    }, {
      kind: verified, title: pair("A co-op buys a fleet of bikes", "合作社采购一批自行车"),
      story: pair("A delivery co-op orders sturdy bikes from Kite Bicycle Works.", "一家配送合作社向风筝自行车订购了一批耐用的车。"),
      impact: pair("Big orders may matter more to a small company.", "对小公司来说，大订单的影响可能更明显。"),
      effect: [.02, .26, .06, .05]
    }, {
      kind: verified, title: pair("Games go on sale", "游戏降价促销"),
      story: pair("Pocket Games cuts prices. Downloads rise, but each sale brings in less money.", "口袋游戏降了价。下载量上升，可每卖一份收到的钱更少了。"),
      impact: pair("Selling more units can still leave a business with lower profits.", "卖出的份数变多，利润也可能减少。"),
      effect: [.02, .03, .07, -.18]
    }
  ];

  const question = (q, explain, ...options) => ({ q, explain, options, answer: 0 });
  const quiz = [
    question(pair("The lemonade company has ten equal shares. What does one share give you?", "柠檬水公司有 10 股，每股代表相同份额。买一股会得到什么？"),
      pair("One out of ten equal shares represents one-tenth of the company.", "10 股平分公司的所有权，所以一股代表十分之一。"),
      pair("One-tenth of the ownership", "十分之一的所有权"), pair("All the company’s profits", "公司的全部利润"), pair("A guaranteed yearly payment", "每年固定收到一笔钱")),
    question(pair("The company sells four new shares at $10 each. Where does the $40 go?", "公司以每股 10 游戏币发行 4 股新股。40 游戏币流向哪里？"),
      pair("The company receives money from its new shares. In later trades, the seller receives the price.", "新股的款项流入公司。之后股东之间交易时，款项归卖家。"),
      pair("To the company", "流入公司"), pair("To the buyer", "回到买家手里"), pair("To the market index", "流入股票指数")),
    question(pair("A rumor sends a stock price up. What changed for sure?", "一条传闻让一只股票涨价。可以确定发生了什么？"),
      pair("The higher trade price shows what buyers paid and sellers accepted. The rumor still needs checking.", "成交价更高，说明有买家出了更高价，也有卖家接受。传闻仍需核实。"),
      pair("Some trades happened at a higher price", "有些交易以更高的价格成交"), pair("The company earned more profit", "公司的利润增加了"), pair("The rumor was confirmed", "传闻被证实了")),
    question(pair("You put $25 in each of four stocks. One falls 40%. The others hold steady. How much do you lose?", "你给 4 只股票各投了 25 游戏币。一只跌 40%，其余不变。亏了多少？"),
      pair("Only one $25 slice falls. Forty percent of $25 is $10.", "只有一份 25 游戏币的投资下跌。25 的 40% 是 10。"),
      pair("$10", "10 游戏币"), pair("$40", "40 游戏币"), pair("$25", "25 游戏币")),
    question(pair("What does an index fund try to do?", "指数基金的目标是什么？"),
      pair("A fund pools investors’ money and tries to follow the group of investments measured by its index.", "基金汇集投资者的资金，力求跟踪一个指数所衡量的一组投资。"),
      pair("Follow the performance of an index", "跟踪某个指数的表现"), pair("Erase every investment risk", "消除所有投资风险"), pair("Pick the single biggest winner each year", "每年选中涨幅最大的一只股票")),
    question(pair("At a steady 10%, $100 becomes $110. How much does it gain in year two if you keep it invested?", "100 游戏币以固定 10% 的年回报率长到 110。全额留着继续投，第二年赚多少？"),
      pair("The second gain is 10% of $110. The first year’s gain also earns a return.", "第二年赚的是 110 的 10%。第一年赚的钱也带来了收益。"),
      pair("$11", "11 游戏币"), pair("$10", "10 游戏币"), pair("$20", "20 游戏币")),
    question(pair("Which pattern is a clue that a bubble may be forming?", "哪种现象可能是泡沫正在形成的线索？"),
      pair("Prices can run far ahead of a reasonable value when buyers mostly count on reselling at higher prices.", "如果买家主要指望有人出更高的价接手，成交价就可能远超合理估值。"),
      pair("Buyers rush in mainly to sell later for more", "买家蜂拥而入，主要想以后高价转卖"), pair("Costs and sales stay roughly even", "成本和销售额大致相当"), pair("A business buys a new machine", "公司买了一台新机器")),
    question(pair("A message promises fast, risk-free profits and asks for money now. What is a safer response?", "一条消息保证快速赚钱、毫无风险，还催你立刻转账。怎样做更安全？"),
      pair("High returns with no risk and time pressure are red flags. Verify independently with a trusted adult.", "高回报、零风险和催促转账都是危险信号。请可信的大人帮忙独立核实。"),
      pair("Pause and check with a trusted adult", "先停下来，请可信的大人帮忙核实"), pair("Send a small payment to test it", "先转一点钱试试"), pair("Share the link with friends", "把链接分享给朋友"))
  ];

  const video = {
    stocks: { id: "SNJduzbAzdY", title: pair("What exactly are stocks?", "股票到底是什么？") },
    tulip: { id: "kbr971h2piE", title: pair("Tulip mania in the archives", "档案里的郁金香热潮") }
  };

  const lastText = new WeakMap();
  function setText(id, value) {
    const el = byId(id);
    const text = typeof value === "object" ? local(value) : String(value);
    if (lastText.get(el) !== text) {
      el.textContent = text;
      lastText.set(el, text);
    }
  }

  function renderOffer() {
    const n = +byId("offer").value;
    const stage = n >= 4 ? 2 : n > 0 ? 1 : 0;
    const art = byId("lemon-art");
    if (art.dataset.shares !== String(n)) {
      const pieces = Array.from({ length: 10 }, (_, i) => {
        const angle = i * 36;
        const color = i < n ? "#ffc94d" : "#eef0be";
        return `#fff1af ${angle}deg ${angle + 2}deg, ${color} ${angle + 2}deg ${angle + 36}deg`;
      });
      art.style.setProperty("--wedges", `conic-gradient(from -36deg,${pieces.join(",")})`);
      if (n > +(art.dataset.shares || 0) && !reducedMotion.matches) {
        art.querySelectorAll(".sm-transfer i").forEach((coin, index) => {
          coin.getAnimations().forEach(animation => animation.cancel());
          coin.animate([
            { opacity: 0, transform: "translate(-4cqw, -7cqw) scale(.6)" },
            { opacity: 1, offset: .23 },
            { opacity: .95, offset: .75 },
            { opacity: 0, transform: `translate(${stage === 2 ? 16 : -16}cqw, 15cqw) scale(.6)` }
          ], { duration: 620, delay: index * 95, easing: "cubic-bezier(.3,.2,.65,1)" });
        });
      }
      art.dataset.shares = n;
    }
    art.dataset.stage = stage;
    setText("offer-out", n + " / 10");
    byId("offer").setAttribute("aria-valuetext", local(pair(`${n} of 10 shares`, `10 股中卖出 ${n} 股`)));
    setText("raised", money(n * 10));
    setText("public-share", n * 10 + "%");
    setText("founder-share", 100 - n * 10 + "%");
    setText("stand-status", [ui.unused, ui.supplies, ui.expanded][stage]);
  }

  function playback({ range, button, last, duration, labels, render }) {
    const slider = byId(range);
    let position = +slider.value;
    let frame = 0, paused = false, touched = false;

    function sync() {
      slider.value = Math.floor(position);
      setText(button, labels[frame ? 1 : paused ? 2 : 0]);
      render(position);
    }

    function stop(resume = false) {
      cancelAnimationFrame(frame);
      frame = 0;
      paused = resume;
      sync();
    }

    function play() {
      touched = true;
      if (reducedMotion.matches) {
        position = last;
        stop();
        return;
      }
      const from = paused ? position : 0;
      position = from;
      const start = performance.now();
      function tick(now) {
        position = Math.min(last, from + Math.max(0, now - start) * last / duration);
        if (position >= last) stop();
        else {
          frame = requestAnimationFrame(tick);
          sync();
        }
      }
      frame = requestAnimationFrame(tick);
      sync();
    }

    function seek() {
      touched = true;
      position = +slider.value;
      stop();
    }

    slider.addEventListener("input", seek);
    byId(button).addEventListener("click", () => frame ? stop(true) : play());
    return {
      sync, seek,
      auto: () => { if (!touched && !reducedMotion.matches) play(); },
      suspend: () => { if (frame) stop(true); }
    };
  }

  const START_PRICE = 1000; // Store money in integer cents.
  const YEARS = 12;
  const theme = {
    grid: "#e3f4e333", text: "#d9ece1", player: "#f7d774", one: "#ffad9e", mix: "#82e0ba"
  };

  function newRun() {
    const first = headlines.slice(0, 3);
    const ending = headlines[11];
    const middle = Lab.shuffle(headlines.slice(3).filter(item => item !== ending)).slice(0, YEARS - 4);
    return [...first, ...middle, ending].map(item => ({
      item,
      returns: item.effect.map(change => change + (Math.random() - .5) * .12)
    }));
  }

  let rounds = newRun();
  let market;
  let marketAmount = 1;
  let marketAnimation = 0;

  function snapshot() {
    const account = market.prices.reduce((total, price, i) => total + price * market.holdings[i], market.cash);
    const lemonade = market.prices[0] * 10;
    const basket = market.prices.reduce((total, price) => total + price * 2.5, 0);
    return [account / 100, lemonade / 100, basket / 100];
  }

  function applyYear() {
    const next = rounds[market.year];
    market.prior = market.prices;
    market.prices = market.prices.map((price, i) => Math.max(1, Math.round(price * (1 + next.returns[i]))));
    market.year += 1;
    market.history.push(snapshot());
  }

  function resetMarket(status) {
    cancelAnimationFrame(marketAnimation);
    marketAmount = 1;
    market = {
      year: 0, cash: 6000, holdings: [4, 0, 0, 0],
      prices: companies.map(() => START_PRICE),
      status, history: [[100, 100, 100]]
    };
    applyYear();
    renderMarket();
  }

  function selectedCompany() {
    return +byId("company").value;
  }

  function changeHolding(quantity) {
    const company = selectedCompany();
    const cost = market.prices[company] * quantity;
    if (market.year >= YEARS) return;
    if (market.cash < cost || market.holdings[company] + quantity < 0) {
      market.status = quantity > 0 ? ui.expensive : ui.noShares;
      renderTrade();
      return;
    }
    market.cash -= cost;
    market.holdings[company] += quantity;
    market.status = quantity > 0 ? ui.bought : ui.sold;
    renderTrade();
  }

  function renderTrade() {
    const i = selectedCompany();
    const finished = market.year === YEARS;
    const price = market.prices[i];
    setText("trade-price", money(price / 100, 2));
    const delta = (price / market.prior[i] - 1) * 100;
    setText("trade-delta", (delta > 0 ? "+" : delta < 0 ? "−" : "") + Math.abs(delta).toFixed(1) + "%");
    setText("trade-cash", money(market.cash / 100, 2));
    setText("trade-holding", market.holdings[i]);
    byId("buy").setAttribute("aria-disabled", finished || market.cash < price);
    byId("sell").setAttribute("aria-disabled", finished || market.holdings[i] === 0);
    byId("next-year").setAttribute("aria-disabled", finished);
    setText("trade-status", market.status || (market.cash < price ? ui.expensive : market.holdings[i] === 0 ? ui.noShares : ""));
  }

  function yearLabel(year) {
    return pair(`Year ${year} of ${YEARS}`, `第 ${year} 年 / 共 ${YEARS} 年`);
  }

  function renderMarket() {
    const headline = rounds[market.year - 1].item;
    setText("market-year", yearLabel(market.year));
    setText("news-type", headline.kind);
    setText("news-title", headline.title);
    setText("news-story", headline.story);
    setText("news-impact", headline.impact);
    const values = snapshot();
    ["portfolio-value", "one-value", "mix-value"].forEach((id, i) => setText(id, money(values[i], 2)));
    renderTrade();
    drawMarket();
  }

  function advanceMarket() {
    if (market.year >= YEARS) return;
    cancelAnimationFrame(marketAnimation);
    applyYear();
    market.status = market.year === YEARS ? ui.complete : ui.advance;
    animateMarket();
    renderMarket();
  }

  function animateMarket() {
    if (reducedMotion.matches) {
      marketAmount = 1;
      return;
    }
    marketAmount = 0;
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / 420);
      marketAmount = 1 - (1 - t) ** 3;
      drawMarket();
      if (t < 1) marketAnimation = requestAnimationFrame(frame);
    }
    marketAnimation = requestAnimationFrame(frame);
  }

  function plot(canvas, { end, max, ticks, labels, format, xCaption }) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return null;
    const pixelRatio = Math.min(2, devicePixelRatio || 1);
    const pixelWidth = Math.round(width * pixelRatio), pixelHeight = Math.round(height * pixelRatio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = "14px system-ui, sans-serif";
    const left = Math.max(17, ...ticks.map(tick => ctx.measureText(format(tick)).width + 10));
    const right = width - 17;
    const top = 22;
    const bottom = height - 39;
    const x = index => left + (right - left) * index / end;
    const y = value => bottom - (bottom - top) * value / max;
    ctx.strokeStyle = theme.grid;
    ctx.fillStyle = theme.text;
    ctx.lineWidth = 1;
    ctx.textBaseline = "middle";
    ticks.forEach(tick => {
      ctx.beginPath();
      ctx.moveTo(left, y(tick));
      ctx.lineTo(right, y(tick));
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(format(tick), left - 7, y(tick));
    });
    labels.forEach(([index, label]) => {
      ctx.textAlign = index === 0 ? "left" : index === end ? "right" : "center";
      ctx.fillText(label, x(index), bottom + 16);
    });
    if (xCaption) {
      ctx.textAlign = "center";
      ctx.fillText(local(xCaption), (left + right) / 2, height - 8);
    }
    return { ctx, x, y, bottom };
  }

  function shapeLine({ ctx, x, y, bottom }, points, color, dash, marker, area = false) {
    if (!points.length) return;
    const last = points[points.length - 1];
    const trace = () => {
      ctx.beginPath();
      points.forEach(([year, value], i) => {
        if (i === 0) ctx.moveTo(x(year), y(value));
        else ctx.lineTo(x(year), y(value));
      });
    };
    if (area) {
      trace();
      ctx.lineTo(x(last[0]), bottom);
      ctx.lineTo(x(points[0][0]), bottom);
      ctx.closePath();
      const gradient = ctx.createLinearGradient(0, 12, 0, bottom);
      gradient.addColorStop(0, color + "60");
      gradient.addColorStop(1, color + "02");
      ctx.fillStyle = gradient;
      ctx.fill();
    }
    trace();
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.setLineDash([]);
    if (marker) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x(last[0]), y(last[1]), 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMarket() {
    const peak = Math.max(150, ...market.history.flat());
    const step = Math.ceil(peak / 150) * 50;
    const max = step * 3;
    const end = Math.ceil(market.year / 3) * 3;
    const labels = Array.from({ length: end / 3 + 1 }, (_, i) => [3 * i, String(3 * i)]);
    const graph = plot(byId("market-chart"), {
      end, max, ticks: [0, step, 2 * step, max], format: moneyTick, labels, xCaption: ui.yearAxis
    });
    if (!graph) return;
    const lines = [[theme.one, [2, 5]], [theme.mix, [8, 5]], [theme.player, []]];
    [1, 2, 0].forEach((series, index) => {
      const points = market.history.slice(0, -1).map((row, year) => [year, row[series]]);
      const before = market.history[market.year - 1][series];
      const target = market.history[market.year][series];
      points.push([market.year - 1 + marketAmount, before + (target - before) * marketAmount]);
      shapeLine(graph, points, ...lines[index], true, series === 0);
    });
  }

  const moneyTick = value => money(Math.round(value));

  function renderRisk() {
    const localDrop = +byId("local-drop").value;
    const marketDrop = +byId("market-drop").value;
    const commonValue = 100 - marketDrop;
    const lemonadeValue = Math.round(commonValue * (100 - localDrop)) / 100;
    const holdings = [lemonadeValue, commonValue, commonValue, commonValue].map(value => Math.round(value * 25) / 100);
    const results = [lemonadeValue, holdings.reduce((total, value) => total + value, 0)];
    const display = value => money(value, Number.isInteger(value) ? 0 : 2);
    ["one", "mix"].forEach((key, i) => {
      const value = results[i];
      byId(`shock-${key}-bar`).style.width = results[i] + "%";
      const loss = Math.round((100 - value) * 100) / 100;
      setText(`shock-${key}`, display(value) + (loss ? " (−" + display(loss) + ")" : ""));
    });
    ["risk-lemon", "risk-bike", "risk-filter", "risk-game"].forEach((id, i) => {
      setText(id, display(holdings[i]));
      byId(id).parentElement.style.setProperty("--remaining", holdings[i] * 4 + "%");
    });
    setPercent("local-drop", localDrop + "%");
    setPercent("market-drop", marketDrop + "%");
  }

  function setPercent(id, percent) {
    setText(id + "-out", percent);
    byId(id).setAttribute("aria-valuetext", percent);
  }

  const horizon = 40;
  const historicalRate = 9.9;

  function renderGrowth(position) {
    const year = Math.floor(position);
    const ratePercent = +byId("rate").value;
    const rate = ratePercent / 100;
    const compound = n => 100 * (1 + rate) ** n;
    const linear = n => 100 * (1 + rate * n);
    setText("years-out", year);
    setPercent("rate", ratePercent.toFixed(1) + "%");
    setText("compound-value", money(compound(year), 2));
    setText("linear-value", money(linear(year), 2));
    const step = Math.ceil(compound(horizon) / 300) * 100;
    const max = step * 3;
    const graph = plot(byId("growth-chart"), {
      end: horizon, max, ticks: [0, step, step * 2, max], format: moneyTick,
      labels: [[0, "0"], [10, "10"], [20, "20"], [30, "30"], [40, "40"]], xCaption: ui.yearAxis
    });
    if (!graph) return;
    const points = Array.from({ length: year + 1 }, (_, i) => i);
    if (year !== position) points.push(position);
    shapeLine(graph, points.map(i => [i, compound(i)]), theme.player, [], true, true);
    shapeLine(graph, [[0, 100], [position, linear(position)]], theme.mix, [8, 5], true);
    if (position > 0) {
      const previous = Math.max(0, position - 1);
      const angle = Math.atan2(graph.y(compound(position)) - graph.y(compound(previous)), graph.x(position) - graph.x(previous));
      drawRocket(graph.ctx, graph.x(position), graph.y(compound(position)), angle);
    }
  }

  function drawRocket(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = "#ec9b6c";
    ctx.beginPath();
    ctx.moveTo(-7, -3);
    ctx.lineTo(-22, 0);
    ctx.lineTo(-7, 3);
    ctx.fill();
    ctx.fillStyle = "#fcf1c3";
    ctx.beginPath();
    ctx.moveTo(-8, -5);
    ctx.quadraticCurveTo(4, -8, 11, 0);
    ctx.quadraticCurveTo(4, 8, -8, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#3c8073";
    ctx.beginPath();
    ctx.arc(2, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const bubblePrices = [20, 36, 89, 29];
  const bubbleValues = [20, 30, 34, 30];

  function renderBubble(position) {
    const step = Math.floor(position);
    const [title, story] = exhibit[step];
    setText("bubble-title", title);
    setText("bubble-story", story);
    setText("bubble-out", step + 1 + " / 4");
    setText("bubble-price", money(bubblePrices[step]));
    setText("bubble-value", money(bubbleValues[step]));
    byId("bubble-step").setAttribute("aria-valuetext", local(title));
    const graph = plot(byId("bubble-chart"), {
      end: 3, max: 100, ticks: [0, 25, 50, 75, 100], format: moneyTick,
      labels: [[0, local(ui.startAxis)], [3, local(ui.endAxis)]]
    });
    if (!graph) return;
    const points = values => {
      const path = values.slice(0, step + 1).map((value, i) => [i, value]);
      if (position > step) {
        const progress = position - step;
        const amount = progress * progress * (3 - 2 * progress);
        path.push([step + amount, values[step] + (values[step + 1] - values[step]) * amount]);
      }
      return path;
    };
    shapeLine(graph, points(bubbleValues), theme.mix, [8, 5], true);
    shapeLine(graph, points(bubblePrices), theme.player, [], true, true);
  }

  const matchedOrder = price => pair(`Order matched · One share trades for ${money(price)}.`,
    `订单成交 · 一股以 ${price} 游戏币成交。`);

  function renderOrder() {
    const bid = +byId("bid").value, ask = +byId("ask").value;
    const matched = bid >= ask;
    for (const [id, price] of [["bid", bid], ["ask", ask]]) {
      setText(id + "-price", money(price));
      setText(id + "-out", money(price));
      byId(id).setAttribute("aria-valuetext", local(pair(`${price} play dollars`, `${price} 游戏币`)));
    }
    byId("order-display").dataset.matched = matched;
    setText("order-result", matched ? matchedOrder(ask) : ui.unmatched);
  }

  function syncCompanies() {
    [...byId("company").options].forEach((option, i) => { option.textContent = local(companies[i]); });
  }

  let activeVideo;
  let videoTrigger;

  function syncVideo() {
    if (!activeVideo) return;
    setText("video-title", activeVideo.title);
    byId("video-frame").firstElementChild.title = local(activeVideo.title);
  }

  function openVideo(button) {
    activeVideo = video[button.dataset.video];
    videoTrigger = button;
    const frame = document.createElement("iframe");
    const language = Lab.lang === "zh" ? "zh-CN" : "en";
    frame.src = `https://www.youtube-nocookie.com/embed/${activeVideo.id}?hl=${language}&playsinline=1`;
    frame.allow = "encrypted-media; picture-in-picture";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    byId("video-frame").replaceChildren(frame);
    byId("video-watch").href = "https://www.youtube.com/watch?v=" + activeVideo.id;
    syncVideo();
    byId("stock-video").showModal();
  }

  function textRows(pairs) {
    return pairs.flatMap(({ en, zh }) => [[en, "en"], [zh, "zh"]]);
  }

  function registerReadings() {
    const filled = (template, values) => pair(
      template.en.replace(/\{(\w+)\}/g, (_, key) => values[key]),
      template.zh.replace(/\{(\w+)\}/g, (_, key) => values[key]));
    const staticText = [...document.querySelectorAll("main [data-zh]")].map(el =>
      pair(el.dataset.en ?? el.textContent, el.dataset.zh));
    const nav = [...document.querySelectorAll(".sm-section[data-nav]")].map(el =>
      pair(el.dataset.nav, el.dataset.navZh));
    const fixed = [
      ...staticText, ...nav, ...Object.values(ui), ...companies, ...exhibit.flat(),
      ...Object.values(video).map(item => item.title),
      ...Array.from({ length: YEARS }, (_, i) => yearLabel(i + 1)),
      ...Array.from({ length: 9 }, (_, i) => matchedOrder(i + 8)),
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
    ];
    const readouts = [
      "offer-out", "raised", "public-share", "founder-share", "portfolio-value", "one-value", "mix-value",
      "trade-price", "trade-delta", "trade-holding", "trade-cash", "shock-one", "shock-mix",
      "risk-lemon", "risk-bike", "risk-filter", "risk-game", "local-drop-out", "market-drop-out",
      "years-out", "rate-out", "compound-value", "linear-value", "bubble-out", "bubble-price", "bubble-value",
      "bid-price", "ask-price", "bid-out", "ask-out"
    ];
    const modelNumbers = new Set([
      ...Array.from({ length: 41 }, (_, i) => String(i)),
      ...Array.from({ length: 7 }, (_, i) => i + " / 10"),
      ...Array.from({ length: 4 }, (_, i) => i + 1 + " / 4"),
      ...Array.from({ length: 121 }, (_, i) => (i / 10).toFixed(1) + "%"),
      ...Array.from({ length: 21 }, (_, i) => i * 5 + "%"),
      ...[...bubblePrices, ...bubbleValues, 0, 25, 50, 75, 100].map(value => money(value))
    ]);
    const cards = headlines.flatMap(item => [item.kind, item.title, item.story, item.impact]);
    Lab.readAll(() => textRows(fixed));
    Lab.readAll(() => textRows([...modelNumbers, ...readouts.map(id => byId(id).textContent)]
      .map(value => pair(value, value))));
    if (Lab.collectAll) {
      const answers = quiz.flatMap(item => {
        const answer = item.options[item.answer];
        return [item.q, ...item.options, item.explain,
          pair(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh)];
      });
      const quizResults = Array.from({ length: quiz.length + 1 }, (_, score) =>
        filled(Lab.UI.done, { s: score, t: quiz.length }));
      const quizCounters = quiz.map((_, i) =>
        filled(Lab.UI.q, { n: i + 1, t: quiz.length }));
      Lab.registerPool(textRows([...cards, ...answers, ...quizResults, ...quizCounters]));
    }
  }

  Lab.ready(() => {
    registerReadings();
    for (const [selector, label] of [
      [".lab-nav .crumb a span", ui.subject], [".lab-footer > p", ui.curriculum]
    ]) {
      const element = document.querySelector(selector);
      if (!element) continue;
      Object.assign(element.dataset, label);
      element.textContent = local(label);
    }
    companies.forEach((name, i) => byId("company").add(new Option(local(name), i)));
    resetMarket();
    const opening = playback({
      range: "offer", button: "play-offer", last: 4, duration: 3500,
      labels: [ui.playOffer, ui.pauseOffer, ui.resumeOffer], render: renderOffer
    });
    const flight = playback({
      range: "years", button: "launch", last: horizon, duration: 6300,
      labels: [ui.play, ui.pause, ui.resume], render: renderGrowth
    });
    const timeline = playback({
      range: "bubble-step", button: "play-bubble", last: 3, duration: 6100,
      labels: [ui.playBubble, ui.pauseBubble, ui.resumeBubble], render: renderBubble
    });
    byId("company").addEventListener("change", () => {
      market.status = market.year === YEARS ? ui.complete : null;
      renderTrade();
    });
    byId("buy").addEventListener("click", () => changeHolding(1));
    byId("sell").addEventListener("click", () => changeHolding(-1));
    byId("next-year").addEventListener("click", advanceMarket);
    byId("reset-market").addEventListener("click", () => resetMarket(ui.replay));
    byId("new-market").addEventListener("click", () => {
      rounds = newRun();
      resetMarket(ui.fresh);
    });
    for (const id of ["local-drop", "market-drop"]) byId(id).addEventListener("input", renderRisk);
    for (const id of ["bid", "ask"]) byId(id).addEventListener("input", renderOrder);
    byId("rate").addEventListener("input", flight.seek);
    byId("history-rate").addEventListener("click", () => {
      byId("rate").value = historicalRate;
      flight.seek();
    });
    reducedMotion.addEventListener("change", () => {
      if (!reducedMotion.matches) return;
      [opening, flight, timeline].forEach(exhibit => exhibit.suspend());
      cancelAnimationFrame(marketAnimation);
      marketAmount = 1;
      drawMarket();
      byId("lemon-art").getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    });
    document.querySelectorAll("[data-video]").forEach(button =>
      button.addEventListener("click", () => openVideo(button)));
    byId("stock-video").addEventListener("close", () => {
      byId("video-frame").replaceChildren();
      activeVideo = null;
      videoTrigger?.focus({ preventScroll: true });
    });
    const observer = new ResizeObserver(() => {
      drawMarket();
      flight.sync();
      timeline.sync();
    });
    for (const id of ["market-chart", "growth-chart", "bubble-chart"]) observer.observe(byId(id));
    const animated = { "lemon-art": opening, "growth-chart": flight, "bubble-chart": timeline };
    const entry = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
      if (animated[target.id]) {
        if (isIntersecting) animated[target.id].auto();
        else animated[target.id].suspend();
      } else if (isIntersecting) {
        entry.unobserve(target);
        if (target.id === "market-chart" && market.year === 1) animateMarket();
        if (target.id === "risk") target.classList.add("sm-risk-visible");
      }
    }), { threshold: .15 });
    for (const id of [...Object.keys(animated), "market-chart", "risk"]) entry.observe(byId(id));
    Lab.quiz(byId("quiz"), quiz, { count: quiz.length });
    const quizHost = byId("quiz");
    const currentQuestion = quizHost.querySelector(".qtext");
    const nextQuestion = quizHost.querySelector(".qnext");
    currentQuestion.tabIndex = -1;
    quizHost.querySelector(".feedback").setAttribute("role", "status");
    quizHost.querySelector(".explain").setAttribute("aria-live", "polite");
    quizHost.addEventListener("click", event => {
      if (event.target.closest(".opt")) nextQuestion.focus({ preventScroll: true });
      if (event.target.closest(".qnext")) currentQuestion.focus({ preventScroll: true });
    });
    Lab.onLang(() => {
      syncCompanies();
      opening.sync();
      renderMarket();
      renderRisk();
      flight.sync();
      timeline.sync();
      renderOrder();
      syncVideo();
    });
  });
})();
