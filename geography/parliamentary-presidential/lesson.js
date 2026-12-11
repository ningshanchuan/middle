(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const seatTotal = 12;
  const majority = 7;
  const voteTotal = 100;
  const initialVotes = 46;
  const startsInCoalition = party => party.id === 'pine' || party.id === 'bridge';
  const parties = [
    { id: 'pine', name: pair('Pine Party', '松树党'), symbol: pair('P', '松'), seats: 5 },
    { id: 'wave', name: pair('Wave Party', '海浪党'), symbol: pair('W', '浪'), seats: 4 },
    { id: 'bridge', name: pair('Bridge Party', '石桥党'), symbol: pair('B', '桥'), seats: 3 }
  ];
  const copy = {
    pause: pair('Pause ballots', '暂停选票动画'),
    play: pair('Play ballots', '播放选票动画'),
    pmOpen: pair('No majority for Rowan', '罗文暂未获多数支持'),
    pmFilled: pair('Prime minister · Rowan', '总理 · 罗文'),
    pmChosen: pair('The legislature chooses Rowan in this model.', '在这个模型里，议会推选罗文当总理。'),
    presidentRowan: pair('President · Rowan', '总统 · 罗文'),
    presidentMira: pair('President · Mira', '总统 · 米拉'),
    presidentTie: pair('President · tied vote', '总统 · 票数相同'),
    rowanWins: pair('Rowan wins the separate presidential election.', '罗文赢得单独举行的总统选举。'),
    miraWins: pair('Mira wins the separate presidential election.', '米拉赢得单独举行的总统选举。'),
    tie: pair('The vote is tied. This model leaves the office open.', '两人得票相同，模型中暂不产生总统。'),
    enterFullScreen: pair('Full screen', '全屏'),
    exitFullScreen: pair('Exit full screen', '退出全屏'),
    housePath: pair('Parliamentary path', '议会制路线'),
    presidentPath: pair('Presidential path', '总统制路线'),
    confidencePass: pair('The cabinet keeps the support it needs to stay in office.', '内阁保有多数支持，可以继续执政。'),
    confidenceLost: pair('The cabinet falls below 7 votes and loses the confidence vote.', '支持票不足 7 票，内阁未通过信任表决。'),
    filmError: pair('The film could not load here. Use the video links above.', '本页暂时无法播放短片。可使用上方的视频链接观看。'),
    curriculum: pair('Comparative reading · Grade 8 Morality and Rule of Law · Understanding State Institutions', '比较阅读 · 八年级下册《道德与法治》· 走近国家机构')
  };
  const confidenceTally = n => pair(`${n} of 12 back the cabinet`, `12 席中有 ${n} 席支持内阁`);
  const seatCountText = n => pair(
    `${n} of 12 seats support Rowan.`,
    `12 席中有 ${n} 席支持罗文。`
  );
  const seatsNeededText = n => pair(
    n === 1 ? 'Rowan needs one more seat to reach a majority.' : `Rowan needs ${n} more seats to reach a majority.`,
    `罗文还需要 ${n} 席支持，才能达到多数。`
  );
  const voteText = n => pair(
    `Rowan ${n} · Mira ${voteTotal - n}`,
    `罗文 ${n} 票 · 米拉 ${voteTotal - n} 票`
  );
  const seatName = (party, n) => pair(
    `${party.name.en}, seat ${n}: Support Rowan`,
    `${party.name.zh}第 ${n} 席：支持罗文`
  );
  const partyControl = (party, n) => pair(
    `${party.name.en} · ${n}/${party.seats}`,
    `${party.name.zh} · ${n}/${party.seats}`
  );
  const partyLabel = (party, n) => pair(
    `${partyControl(party, n).en}. Switch the party’s support for Rowan.`,
    `${partyControl(party, n).zh}。切换全党对罗文的支持。`
  );

  const countries = [
    {
      name: pair('Japan', '日本'),
      title: pair('The Diet designates the prime minister', '由国会推选首相人选'),
      steps: [
        [pair('Voters', '选民'), pair('Japanese voters elect members of both houses of the National Diet.', '日本选民选举国会两院的议员。')],
        [pair('National Diet', '国会'), pair('Each house votes to designate a prime minister from among the Diet’s members.', '两院分别投票，从国会议员中推选首相人选。')],
        [pair('Prime minister', '首相'), pair('The Emperor formally appoints the Diet’s choice as prime minister.', '天皇正式任命国会推选的人选为首相。')]
      ],
      note: pair(
        'If the two houses choose different people and cannot agree, the House of Representatives has the final say.',
        '如果两院推选的人选不同，且无法达成一致，就以众议院的决定为准。'
      ),
      clue: pair(
        'In the illustrated guide, find the Speaker’s dais at the front of the chamber.',
        '打开图文指南，找一找众议院议场正前方的议长席。'
      ),
      source: pair('Open the illustrated National Diet guide, page 6', '打开《日本国会》图文指南第 6 页'),
      url: 'https://www.shugiin.go.jp/internet/itdb_english.nsf/html/statics/english/kokkaiannai_e2611.pdf/%24File/kokkaiannai_e2611.pdf#page=6',
      route: 'house'
    },
    {
      name: pair('India', '印度'),
      title: pair('The cabinet answers to the elected lower house', '部长会议对民选的人民院负责'),
      steps: [
        [pair('Voters', '选民'), pair('Voters elect members of Parliament’s lower house, called the Lok Sabha.', '选民选举议会下院，即人民院的议员。')],
        [pair('Lok Sabha', '人民院'), pair('The Council of Ministers relies on support in the Lok Sabha to govern.', '部长会议需要人民院支持，才能继续执政。')],
        [pair('Prime minister', '总理'), pair('The president appoints the prime minister, who leads the Council of Ministers.', '总统任命总理，由总理领导部长会议。')]
      ],
      note: pair(
        'The ministers answer to the Lok Sabha as a group. Article 75 calls this collective responsibility.',
        '部长会议作为一个整体向人民院负责。宪法第 75 条称这项原则为集体责任。'
      ),
      clue: pair(
        'Article 75 covers both the president’s appointment and the Lok Sabha’s role.',
        '宪法第 75 条同时规定了总统的任命权和人民院的职责。'
      ),
      source: pair('Read India’s Constitution, articles 74–75', '阅读《印度宪法》第 74、75 条'),
      url: 'https://indiacode.gov.in/server/api/core/bitstreams/2bd776ff-891e-444c-9344-f63df7b299fc/content#page=65',
      route: 'house'
    },
    {
      name: pair('South Korea', '韩国'),
      title: pair('Voters elect the president directly', '由选民直接选举总统'),
      steps: [
        [pair('Voters', '选民'), pair('Voters elect the National Assembly in one election and the president in another.', '选民分别参加国会议员选举和总统选举。')],
        [pair('Presidential ballot', '总统选票'), pair('Each voter casts a secret ballot directly for a presidential candidate.', '每位选民以无记名方式直接投票选择总统候选人。')],
        [pair('President', '总统'), pair('The winner leads the executive as president.', '当选者担任总统，领导行政机关。')]
      ],
      note: pair(
        'South Korea also has a prime minister. The president appoints the prime minister with the National Assembly’s consent.',
        '韩国也设有国务总理，由总统在国会同意后任命。'
      ),
      clue: pair(
        'Look at Article 67 for the presidential ballot and Article 41 for the legislature.',
        '第 67 条规定总统选举，第 41 条规定国会的组成和议员选举。'
      ),
      source: pair('Read South Korea’s Constitution, articles 41, 67 and 86', '阅读《大韩民国宪法》第 41、67、86 条'),
      url: 'https://www.law.go.kr/LSW/lsInfoP.do?chrClsCd=010203&lsiSeq=61603&urlMode=engLsInfoR&viewCls=engLs',
      route: 'president'
    }
  ];
  const quiz = [
    {
      q: pair('Which group debates and passes laws?', '哪个机关负责审议和制定法律？'),
      options: [pair('The legislature', '立法机关'), pair('The cabinet', '内阁'), pair('The election staff', '选举工作人员')],
      answer: 0,
      explain: pair('Making laws is a job of the legislature. The executive carries them out.', '立法机关制定法律，行政机关执行法律。')
    },
    {
      q: pair('In the parliamentary model, how do voters influence who becomes prime minister?', '在议会制模型中，选民怎样影响总理人选？'),
      options: [pair('They elect the lawmakers who choose the prime minister.', '选民选举议员，再由议员推选总理。'), pair('They cast a separate ballot for prime minister.', '选民另投一张总理选票。'), pair('They vote directly for cabinet ministers.', '选民直接投票选出内阁部长。')],
      answer: 0,
      explain: pair('This is indirect participation. Voters choose representatives, and those representatives choose the prime minister.', '这是间接参与。选民先选出代表，再由代表推选总理。')
    },
    {
      q: pair('Six of 12 lawmakers back the cabinet. How many more votes would it need to pass?', '12 位议员中有 6 位支持内阁。内阁还需要几票才能通过信任表决？'),
      options: [pair('One more', '还需要一票'), pair('Six votes are enough', '六票已经足够'), pair('Three more', '还需要三票')],
      answer: 0,
      explain: pair('Six is exactly half. Passing this confidence vote takes a majority, so the cabinet needs seven.', '6 票正好是一半。这个模型要求过半数，内阁至少需要 7 票。')
    },
    {
      q: pair('Pine and Bridge agree to govern together. What is their agreement an example of?', '松树党和石桥党同意合作执政。这是哪种做法？'),
      options: [pair('A coalition', '联合执政'), pair('A presidential election', '总统选举'), pair('A tied vote', '票数相同')],
      answer: 0,
      explain: pair('A coalition is a group of parties that agree to work together. Here they share responsibility for governing.', '几个政党可以结成联盟，约定共同工作。这里，两党约定共同执政。')
    },
    {
      q: pair('Eight lawmakers back Rowan. Mira leads 54 to 46 in the separate ballot. What happens?', '8 位议员支持罗文。米拉在单独的总统选举中以 54 票对 46 票领先。两条路线各选出谁？'),
      options: [pair('Rowan becomes prime minister. Mira becomes president.', '罗文当总理，米拉当总统。'), pair('Rowan becomes leader in both models.', '两种模型都由罗文担任政府首脑。'), pair('Mira becomes leader in both models.', '两种模型都由米拉担任政府首脑。')],
      answer: 0,
      explain: pair('The prime minister comes from the legislature’s choice. The president comes from a separate vote.', '总理由议会推选，总统由单独举行的选举产生。')
    },
    {
      q: pair('Where do voters directly elect the president?', '在哪个国家，选民直接选举总统？'),
      options: [pair('South Korea', '韩国'), pair('India', '印度'), pair('Japan', '日本')],
      answer: 0,
      explain: pair('South Korea’s constitution describes a direct, secret ballot for president. The National Assembly is elected separately.', '《大韩民国宪法》规定，总统由选民直接、无记名投票选举。国会由另一场选举产生。')
    },
    {
      q: pair('Who is responsible to India’s Lok Sabha as a group?', '在印度，哪个机构作为一个整体对人民院负责？'),
      options: [pair('The Council of Ministers', '部长会议'), pair('The voters', '选民'), pair('The election staff', '选举工作人员')],
      answer: 0,
      explain: pair('Article 75 says the Council of Ministers is collectively responsible to the Lok Sabha.', '《印度宪法》第 75 条规定，部长会议对人民院负集体责任。')
    },
    {
      q: pair('Which country’s National Assembly elects its president from among its members?', '哪个国家由国民议会从本院议员中选举总统？'),
      options: [pair('South Africa', '南非'), pair('Kenya', '肯尼亚'), pair('Nigeria', '尼日利亚')],
      answer: 0,
      explain: pair('In South Africa, voters elect the Assembly and the Assembly elects the president. Kenya and Nigeria hold separate presidential elections.', '在南非，选民选出国民议会，再由国民议会选举总统。肯尼亚和尼日利亚另行举行总统选举。')
    }
  ];

  // UK Parliament narration and Commons cue timing, with a Simplified Chinese translation.
  const filmCaptions = [
    [4.049, 7.910, pair('The Government has been elected to run the country, and Parliament holds the Government', '政府负责治理国家，议会代表公众')],
    [7.910, 11.269, pair('to account for us, the public… but how?!', '监督政府。那么，议会是怎样监督的呢？')],
    [11.269, 15.529, pair('Prime Minister’s Questions and Ministerial Questions give MPs and Lords the opportunity', '在首相答问和部长答问环节，上下两院议员')],
    [15.529, 19.590, pair('to challenge the Government’s policies. It’s in these debates that they can share', '可以质询政府的政策。他们可以在辩论中转达')],
    [19.590, 24.679, pair('the views of their constituents and the public and how new policies may affect them.', '选区居民和公众的意见，说明新政策可能带来的影响。')],
    [24.679, 29.390, pair('Another important way Parliament can scrutinise or look in detail at the work of Government', '议会还有一种重要方式，可以深入审查政府工作，')],
    [29.390, 31.539, pair('is through Select Committees.', '那就是通过专门委员会开展审查。')],
    [31.539, 37.090, pair('Select Committees analyse and scrutinise policy. They are made up of either MPs, Lords or a', '专门委员会分析并审查政策。成员可能来自下议院、上议院，')],
    [37.090, 38.730, pair('mixture of both.', '也可能来自两院。')],
    [38.730, 44.570, pair('Together committee members look at a particular subject and make recommendations on improvements.', '委员会成员共同研究某个议题，并提出改进建议。')],
    [44.570, 48.570, pair('Witnesses with expertise in the area under scrutiny are called to give evidence, which', '委员会邀请相关领域的专家提供证据，')],
    [48.570, 51.500, pair('is used to help shape the committee’s enquiry.', '作为开展调查的依据。')],
    [51.500, 54.030, pair('Members of the public, like you, with a view on the subject', '对这个议题有看法的公众')],
    [54.030, 56.460, pair('can also give evidence for consideration.', '也可以提交材料，供委员会参考。')],
    [56.460, 61.350, pair('At the end of an inquiry, a Committee writes a report with recommendations that the Government', '调查结束后，委员会撰写报告并提出建议。政府')],
    [61.350, 63.639, pair('usually responds to within 60 days.', '通常会在 60 天内答复。')]
  ];

  const setText = (el, phrase) => {
    const text = L(phrase);
    if (el.textContent !== text) el.textContent = text;
  };
  function buildModel(flow) {
    const chamber = $('#chamber');
    const slider = $('#vote');
    const quickSeats = $('#quick-seats');
    const seats = [];
    const groups = parties.map(party => {
      const button = document.createElement('button');
      button.type = 'button';
      $('#party-switches').append(button);
      const members = Array.from({ length: party.seats }, (_, i) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'seat';
        el.dataset.party = party.id;
        el.dataset.index = seats.length;
        el.innerHTML = '<span class="seat-ticket" aria-hidden="true"><span></span><span class="seat-mark">✓</span></span>';
        chamber.append(el);
        const seat = {
          el, symbol: $('.seat-ticket > span', el), party,
          label: seatName(party, i + 1), on: startsInCoalition(party)
        };
        seats.push(seat);
        return seat;
      });
      function toggle() {
        const support = !members.every(seat => seat.on);
        members.forEach(seat => { seat.on = support; });
        render();
      }
      button.addEventListener('click', toggle);
      return { party, button, members, toggle };
    });
    const bridge = groups.find(group => group.party.id === 'bridge');
    quickSeats.addEventListener('click', bridge.toggle);
    $('#quick-votes').addEventListener('click', () => {
      slider.value = voteTotal - Number(slider.value);
      render();
    });

    const view = Object.fromEntries([
      'support-fill', 'house-tally', 'house-status', 'house-slip', 'theatre-pm',
      'rowan-count', 'mira-count', 'president-tally', 'president-status', 'president-slip', 'theatre-president'
    ].map(id => [id, document.getElementById(id)]));
    function render() {
      for (const seat of seats) {
        seat.el.setAttribute('aria-pressed', seat.on);
        seat.el.setAttribute('aria-label', L(seat.label));
        setText(seat.symbol, seat.party.symbol);
      }
      for (const { button, members, party } of groups) {
        const count = members.filter(seat => seat.on).length;
        button.setAttribute('aria-pressed', count === members.length ? 'true' : count ? 'mixed' : 'false');
        button.setAttribute('aria-label', L(partyLabel(party, count)));
        setText(button, partyControl(party, count));
      }
      quickSeats.setAttribute('aria-pressed', bridge.button.getAttribute('aria-pressed'));
      const supporters = seats.filter(seat => seat.on).length;
      const hasMajority = supporters >= majority;
      const votes = Number(slider.value);
      const winner = votes > voteTotal / 2 ? 'rowan' : votes < voteTotal / 2 ? 'mira' : '';
      const house = hasMajority ? copy.pmChosen : seatsNeededText(majority - supporters);
      const president = winner === 'rowan' ? copy.rowanWins : winner === 'mira' ? copy.miraWins : copy.tie;

      view['support-fill'].style.width = `${100 * supporters / seatTotal}%`;
      view['house-slip'].dataset.filled = hasMajority;
      setText(view['house-tally'], seatCountText(supporters));
      setText(view['house-status'], house);
      setText(view['theatre-pm'], hasMajority ? copy.pmFilled : copy.pmOpen);

      view['rowan-count'].value = votes;
      view['mira-count'].value = voteTotal - votes;
      view['president-slip'].dataset.filled = Boolean(winner);
      setText(view['president-tally'], voteText(votes));
      setText(view['president-status'], president);
      setText(view['theatre-president'], winner === 'rowan' ? copy.presidentRowan : winner === 'mira' ? copy.presidentMira : copy.presidentTie);
      slider.setAttribute('aria-valuetext', L(voteText(votes)));
      flow.update(hasMajority, winner);
    }

    let stroke = null;
    let swept = false;
    chamber.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      const target = event.target.closest('.seat');
      if (!target) return;
      const first = seats[Number(target.dataset.index)];
      stroke = { id: event.pointerId, first, on: !first.on, x: event.clientX, y: event.clientY };
      swept = false;
    });
    window.addEventListener('pointermove', event => {
      if (!stroke || stroke.id !== event.pointerId) return;
      const dx = event.clientX - stroke.x;
      const dy = event.clientY - stroke.y;
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 18));
      let changed = false;
      for (let i = 1; i <= steps; i++) {
        const target = document.elementFromPoint(stroke.x + dx * i / steps, stroke.y + dy * i / steps)?.closest('.seat');
        if (!target || !chamber.contains(target)) continue;
        const seat = seats[Number(target.dataset.index)];
        if (!swept && seat === stroke.first) continue;
        swept = true;
        changed ||= seat.on !== stroke.on || stroke.first.on !== stroke.on;
        stroke.first.on = stroke.on;
        seat.on = stroke.on;
      }
      stroke.x = event.clientX;
      stroke.y = event.clientY;
      if (changed) render();
    });
    for (const type of ['pointerup', 'pointercancel']) {
      window.addEventListener(type, event => { if (stroke?.id === event.pointerId) stroke = null; });
    }
    chamber.addEventListener('click', event => {
      const el = event.target.closest('.seat');
      if (!el || (swept && event.detail > 0)) return;
      const seat = seats[Number(el.dataset.index)];
      seat.on = !seat.on;
      render();
    });
    slider.addEventListener('input', render);
    $('#reset').addEventListener('click', () => {
      seats.forEach(seat => { seat.on = startsInCoalition(seat.party); });
      slider.value = initialVotes;
      render();
    });
    Lab.onLang(render);
  }

  function buildFlow() {
    const canvas = $('#ballot-flow');
    const stage = $('.ballot-stage');
    const context = canvas.getContext('2d');
    const toggle = $('#motion');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const routes = [
      { label: $('.house-waypoint'), end: $('.route-house'), color: '#ffd393', ink: '#5d351d' },
      { label: $('.vote-waypoint'), end: $('.route-president'), color: '#a4efe0', ink: '#245452' }
    ];
    let width = 0;
    let height = 0;
    let ratio = 1;
    let paused = reduced.matches;
    let visible = true;
    let frame = 0;
    let last = 0;
    let clock = 1700;
    let endpoints = [true, 'mira'];

    function bezier(a, b, c, t) {
      return (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t ** 2 * c;
    }
    function draw() {
      if (!context || !width || !height) return;
      const ctx = context;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2, height * .86);
      ctx.scale(1, .62);
      for (let i = 1; i <= 5; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(width * .125, 122) * i, Math.PI, 2 * Math.PI);
        ctx.strokeStyle = i % 2 ? '#c2e9ce20' : '#c2e9ce11';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
      for (const [i, route] of routes.entries()) {
        const { x, y, top, bottom } = route;
        const complete = Boolean(endpoints[i]);
        ctx.beginPath();
        ctx.moveTo(width / 2, top);
        ctx.quadraticCurveTo(x, top + 10, x, y);
        ctx.strokeStyle = route.color + 'b3';
        ctx.lineWidth = 2.25;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, bottom);
        ctx.setLineDash(complete ? [] : [4, 7]);
        ctx.strokeStyle = route.color + (complete ? 'bb' : '70');
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(x, bottom, 4.5, 0, 2 * Math.PI);
        ctx.fillStyle = complete ? route.color : '#192e30';
        ctx.fill();
        ctx.strokeStyle = route.color;
        ctx.stroke();

        const travel = complete ? 1 : .61;
        for (let j = 0; j < 4; j++) {
          const t = ((clock / 3900 + i * .13 + j / 4) % 1) * travel;
          const curve = Math.min(t / .61, 1);
          const px = bezier(width / 2, x, x, curve);
          const py = t <= .61 ? bezier(top, top + 10, y, curve) : y + (bottom - y) * (t - .61) / .39;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(Math.sin(t * Math.PI * 2 + i) * .26);
          ctx.shadowColor = route.color;
          ctx.shadowBlur = 22;
          ctx.fillStyle = route.color;
          ctx.beginPath();
          ctx.roundRect(-9, -6.5, 18, 13, 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = route.ink;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-4, 0);
          ctx.lineTo(-1, 2);
          ctx.lineTo(4, -2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    function measure() {
      const area = stage.getBoundingClientRect();
      const origin = $('.ballot-origin').getBoundingClientRect();
      width = area.width;
      height = area.height;
      ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      for (const route of routes) {
        const waypoint = route.label.getBoundingClientRect();
        route.x = waypoint.left + waypoint.width / 2 - area.left;
        route.y = waypoint.top + waypoint.height / 2 - area.top;
        route.top = origin.bottom - area.top;
        route.bottom = route.end.getBoundingClientRect().top - area.top - 12;
      }
      draw();
    }
    function step(now) {
      frame = 0;
      if (last) clock += Math.min(now - last, 48);
      last = now;
      draw();
      schedule();
    }
    function schedule() {
      if (!paused && visible && !document.hidden && context) {
        if (!frame) frame = requestAnimationFrame(step);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
    }
    function setPaused(value) {
      paused = value;
      setText(toggle, paused ? copy.play : copy.pause);
      schedule();
    }
    toggle.addEventListener('click', () => setPaused(!paused));
    reduced.addEventListener('change', event => setPaused(event.matches));
    document.addEventListener('visibilitychange', schedule);
    const viewportObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    viewportObserver.observe(stage);
    const layoutObserver = new ResizeObserver(measure);
    layoutObserver.observe(stage);
    for (const route of routes) {
      layoutObserver.observe(route.label);
      layoutObserver.observe(route.end);
    }
    Lab.onLang(() => { setPaused(paused); measure(); });
    return {
      update(hasMajority, winner) {
        if (endpoints[0] === hasMajority && endpoints[1] === winner) return;
        endpoints = [hasMajority, winner];
        draw();
      }
    };
  }

  function buildCountryFiles() {
    const panel = $('#country-card');
    const status = $('#country-status');
    const photos = $$('#country-photos figure');
    const images = photos.map(photo => $('img', photo));
    images.forEach(img => { img.dataset.enAlt = img.alt; });
    let current = 0;
    let stage = 0;
    panel.innerHTML = '<p class="country-path"></p><h4></h4><ol class="source-steps"></ol><p class="country-step" id="country-step"></p><p class="country-note"></p><p class="country-clue"></p><a target="_blank" rel="noopener"></a>';
    const list = $('.source-steps', panel);
    const stepButtons = countries[0].steps.map((_, i) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-controls', 'country-step');
      button.addEventListener('click', () => {
        stage = i;
        renderStep();
        setText(status, countries[current].steps[i][1]);
      });
      item.append(button);
      list.append(item);
      return button;
    });
    const buttons = countries.map((country, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-controls', 'country-card country-photos');
      button.addEventListener('click', () => {
        current = i;
        stage = 0;
        render();
        setText(status, country.title);
      });
      $('#country-switches').append(button);
      return button;
    });
    function renderStep() {
      const { steps } = countries[current];
      stepButtons.forEach((button, i) => {
        setText(button, steps[i][0]);
        button.setAttribute('aria-pressed', i === stage);
      });
      setText($('#country-step'), steps[stage][1]);
    }
    function render() {
      const country = countries[current];
      status.textContent = '';
      buttons.forEach((button, i) => {
        setText(button, countries[i].name);
        button.setAttribute('aria-pressed', i === current);
      });
      panel.dataset.route = country.route;
      setText($('.country-path', panel), country.route === 'house' ? copy.housePath : copy.presidentPath);
      setText($('h4', panel), country.title);
      renderStep();
      setText($('.country-note', panel), country.note);
      setText($('.country-clue', panel), country.clue);
      const source = $('a', panel);
      source.href = country.url;
      setText(source, country.source);
      photos.forEach((photo, i) => { photo.hidden = i !== current; });
      images.forEach(img => { img.alt = Lab.lang === 'zh' ? img.dataset.zhAlt : img.dataset.enAlt; });
    }
    Lab.onLang(render);
  }

  function buildConfidenceVote() {
    const group = $('#confidence-dots');
    const slider = $('#confidence-slider');
    const votes = Array.from({ length: seatTotal }, (_, i) => {
      const dot = document.createElement('span');
      dot.textContent = '✓';
      group.append(dot);
      return dot;
    });
    function render() {
      const bridge = Number(slider.value);
      const supporters = 5 + bridge;
      const passes = supporters >= majority;
      $('#confidence-count').value = bridge;
      $('#confidence-tally').closest('.confidence-stage').dataset.passes = passes;
      votes.forEach((vote, i) => vote.classList.toggle('lit', i < supporters));
      setText($('#confidence-tally'), confidenceTally(supporters));
      setText($('#confidence-result'), passes ? copy.confidencePass : copy.confidenceLost);
    }
    slider.addEventListener('input', render);
    Lab.onLang(render);
  }

  function buildFilm() {
    const film = $('#scrutiny-film');
    const error = $('#film-error');
    const tracks = {
      en: film.addTextTrack('captions', 'English', 'en'),
      zh: film.addTextTrack('subtitles', '简体中文', 'zh-CN')
    };
    for (const [lang, track] of Object.entries(tracks)) {
      for (const [start, end, cue] of filmCaptions) {
        track.addCue(new VTTCue(start, end, cue[lang]));
      }
    }
    function showError() { setText(error, copy.filmError); }
    $('source', film).addEventListener('error', showError);
    film.addEventListener('error', showError);
    Lab.onLang(lang => {
      for (const [trackLang, track] of Object.entries(tracks)) {
        track.mode = lang === trackLang ? 'showing' : 'disabled';
      }
      if (error.textContent) showError();
    });
  }

  function buildQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    question.tabIndex = -1;
    const feedback = $('.feedback', host);
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    feedback.before(announcement);
    announcement.append(feedback, $('.explain', host));
    const next = $('.qnext', host);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
  }

  function registerSpeech() {
    const rows = phrases => phrases.flatMap(phrase => ['en', 'zh'].map(lang => [phrase[lang], lang]));
    Lab.readAll(() => {
      const statics = $$('[data-zh], [data-zh-html]').map(el => {
        const words = html => {
          const template = document.createElement('template');
          template.innerHTML = html;
          return template.content.textContent;
        };
        return el.dataset.zhHtml == null
          ? pair(el.dataset.en, el.dataset.zh)
          : pair(words(el.dataset.enHtml), words(el.dataset.zhHtml));
      });
      const options = parties.flatMap(party => [
        party.symbol,
        ...Array.from({ length: party.seats }, (_, i) => seatName(party, i + 1)),
        ...Array.from({ length: party.seats + 1 }, (_, i) => partyControl(party, i)),
        ...Array.from({ length: party.seats + 1 }, (_, i) => partyLabel(party, i))
      ]);
      return rows([
        ...statics, ...Object.values(copy), ...options,
        ...$$('img[data-zh-alt]').map(img => pair(img.dataset.enAlt, img.dataset.zhAlt)),
        ...countries.flatMap(c => [c.name, c.title, ...c.steps.flat(), c.note, c.clue, c.source]),
        ...filmCaptions.map(cue => cue[2]),
        ...Array.from({ length: seatTotal + 1 }, (_, n) => seatCountText(n)),
        ...Array.from({ length: 4 }, (_, n) => confidenceTally(5 + n)),
        ...Array.from({ length: majority }, (_, i) => seatsNeededText(i + 1)),
        ...Array.from({ length: voteTotal + 1 }, (_, n) => voteText(n)),
        ...Array.from({ length: voteTotal + 1 }, (_, n) => pair(String(n), String(n))),
        Lab.UI.nextQ, Lab.UI.again, Lab.UI.right,
        ...quiz.map((_, i) => pair(`Question ${i + 1} of ${quiz.length}`, `第 ${i + 1} 题 / 共 ${quiz.length} 题`)),
        ...Array.from({ length: quiz.length + 1 }, (_, n) => pair(
          `🎉 Finished! You got ${n} of ${quiz.length} right.`, `🎉 完成！你答对了 ${n} / ${quiz.length} 题。`
        )),
        ...quiz.map(item => pair(Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh))
      ]);
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
  }

  Lab.ready(() => {
    buildModel(buildFlow());
    buildCountryFiles();
    buildConfidenceVote();
    buildFilm();
    buildQuiz();
    const footer = $('.lab-footer > p');
    if (footer) Lab.onLang(() => setText(footer, copy.curriculum));
    registerSpeech();
  });
})();
