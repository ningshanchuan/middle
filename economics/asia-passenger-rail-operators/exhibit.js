(() => {
  'use strict';

  const $ = Lab.$, $$ = Lab.$$, L = Lab.L;
  const pair = (en, zh) => ({en, zh});
  const routes = ['india', 'japan'];
  const defaultDeparture = 12;
  const platformArrival = 7;
  const backupDeparture = 20;
  const tripLength = 6;
  const end = backupDeparture + tripLength;
  const millisPerMinute = 390;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const watch = {route: 'india', departures: {india: defaultDeparture, japan: defaultDeparture}, time: 0, playing: !reduce.matches};
  const clock = minute => '08:' + String(minute).padStart(2, '0');
  const position = minute => (100 * minute / end) + '%';

  const copy = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    beforeArrival: pair('Passenger reaches the platform at 08:07.', '旅客在 08:07 到站台。'),
    waiting: pair('Passenger waiting at the platform.', '旅客正在站台等车。'),
    aboard: pair('Passenger on board.', '旅客已上车。'),
    arrived: pair('Passenger at the destination.', '旅客已到达终点。'),
    ready: pair('The second train leaves five minutes after the passenger reaches the platform.', '旅客到站台五分钟后，第二班车发车。'),
    catches: pair('The second train leaves sooner. The passenger still has time to catch it.', '第二班车提前了。旅客仍然赶得上。'),
    misses: pair('The second train leaves before the passenger arrives. The next train is at 08:20.', '第二班车发车时，旅客还没到站台，只能坐 08:20 的车。'),
    indiaDraft: pair('Indian Railways runs this Vande Bharat service.', '印度铁路开行这趟“致敬印度”特快列车。'),
    indiaCheck: pair('Start with the operating team. Check which railway zones would need to coordinate the change.', '先找运营团队，查清这次调整需要哪些铁路分区配合。'),
    japanDraft: pair('JR Central runs the Tokaido Shinkansen.', 'JR 东海运营东海道新干线。'),
    japanCheck: pair('Start with JR Central. Japanese railway law requires advance notice of operating plan changes.', '先找 JR 东海。日本铁路法规要求运营计划变更须提前报备。'),
    report: pair('The Indian figure covers a network. The Japanese figure covers one line run by JR Central.', '印度这项数据涵盖印度铁路全网。日本这项数据只涵盖 JR 东海运营的一条线路。'),
    train: pair('Neither figure gives the number aboard the individual train shown above.', '这两项数据都无法说明上方画出的那趟车载了多少人。'),
    photoMissing: pair('Open the photo record below to see the image.', '可点击下方的照片来源查看原图。')
  };

  const source = {
    indiaTrains: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2242000&lang=1&reg=3',
    indiaOrg: 'https://indianrailways.gov.in/ministry/our-organisation?items=10&orgparentId=&page=0',
    indiaReport: 'https://www.indiabudget.gov.in/budget2025-26/economicsurvey/doc/stat/tab1.26.pdf',
    japanOp: 'https://global.jr-central.co.jp/en/company/about_shinkansen/',
    japanReport: 'https://global.jr-central.co.jp/en/company/ir/annualreport/_pdf/annualreport2024.pdf#page=22',
    japanLaw: 'https://www.cas.go.jp/jp/seisaku/hourei/data/RBA_2.pdf#page=15'
  };

  const roles = [
    {
      label: pair('Runs the trains', '开行列车'),
      india: {
        who: pair('Indian Railways', '印度铁路'),
        evidence: pair('The ministry lists trains 22435 and 22436 on the Indian Railways network.', '铁道部把 22435 次和 22436 次列入印度铁路网的运营车次。'),
        link: pair('Ministry’s service list', '铁道部车次清单'),
        href: source.indiaTrains
      },
      japan: {
        who: pair('JR Central', 'JR 东海'),
        evidence: pair('JR Central names the Tokaido Shinkansen as a line it operates.', 'JR 东海在公司资料中注明，东海道新干线由该公司运营。'),
        link: pair('JR Central’s line profile', 'JR 东海线路简介'),
        href: source.japanOp
      }
    },
    {
      label: pair('Oversees operations', '监督运营'),
      india: {
        who: pair('Railway Board', '铁路委员会'),
        evidence: pair('Zonal managers report to the Railway Board, which is part of the Ministry of Railways.', '各铁路分区的总经理向铁路委员会汇报。委员会隶属铁道部。'),
        link: pair('Ministry’s organization page', '铁道部机构说明'),
        href: source.indiaOrg
      },
      japan: {
        who: pair('Japan’s transport ministry', '日本国土交通省'),
        evidence: pair('Article 17 requires operators to notify the transport minister before changing an operating plan.', '《铁道事业法》第 17 条规定，运营单位变更运行计划前须向国土交通大臣报备。'),
        link: pair('Railway Business Act, Article 17', '《铁道事业法》第 17 条'),
        href: source.japanLaw
      }
    },
    {
      label: pair('Reports passenger figures', '公布客运数据'),
      india: {
        who: pair('Indian Railways', '印度铁路'),
        evidence: pair('The railway’s annual report counts journeys across its network. The Economic Survey uses the same figures.', '印度铁路年报统计全网的客运人次。《经济调查》采用了同一组数据。'),
        link: pair('India’s Economic Survey · Railway statistics', '印度政府《经济调查》· 铁路统计表'),
        href: source.indiaReport
      },
      japan: {
        who: pair('JR Central', 'JR 东海'),
        evidence: pair('The company publishes figures for the Tokaido line in its integrated report.', 'JR 东海在综合报告里公布了东海道新干线的客运数据。'),
        link: pair('Tokaido Shinkansen figures', '东海道新干线客运数据'),
        href: source.japanReport
      }
    }
  ];

  const coverage = {
    india: [
      pair('Train 22436', '22436 次'),
      pair('New Delhi to Varanasi', '新德里至瓦拉纳西'),
      pair('Indian Railways network', '印度铁路全网')
    ],
    japan: [
      pair('One Nozomi train', '一班希望号'),
      pair('Tokaido Shinkansen line', '东海道新干线全线'),
      pair('Japan’s rail network', '日本铁路网')
    ]
  };

  const quiz = [
    {
      q: pair('Which operator runs the New Delhi–Varanasi service shown here?', '本课的新德里至瓦拉纳西列车由谁开行？'),
      options: [pair('Indian Railways', '印度铁路'), pair('JR Central', 'JR 东海'), pair('Japan’s transport ministry', '日本国土交通省')],
      answer: 0,
      explain: pair('The ministry’s list places trains 22435 and 22436 on the Indian Railways network.', '铁道部清单把 22435 次和 22436 次列入印度铁路网。')
    },
    {
      q: pair('Which service does JR Central operate between Tokyo and Shin-Osaka?', 'JR 东海在东京至新大阪之间运营哪条线路？'),
      options: [pair('The entire Japanese rail network', '日本全国铁路网'), pair('The Tokaido Shinkansen', '东海道新干线'), pair('The Vande Bharat Express', '“致敬印度”特快列车')],
      answer: 1,
      explain: pair('The Tokaido Shinkansen is a line in JR Central’s own operating area.', '东海道新干线是 JR 东海运营范围内的一条线路。')
    },
    {
      q: pair('Which task shows government oversight in the Tokaido case?', '在东海道新干线一例中，哪项工作属于政府监督？'),
      options: [pair('Driving a train', '驾驶列车'), pair('Assigning seats on a train', '给旅客安排座位'), pair('Receiving notice of a change to the operating plan', '接收运行计划变更的报备')],
      answer: 2,
      explain: pair('Japanese law requires the operator to notify the transport minister in advance of a plan change.', '按日本铁路法规，运营单位变更运行计划前须向国土交通大臣报备。')
    },
    {
      q: pair('To whom do Indian Railways’ zonal managers report?', '印度铁路各分区的总经理向谁汇报？'),
      options: [pair('The Railway Board', '铁路委员会'), pair('JR Central', 'JR 东海'), pair('The passenger', '旅客')],
      answer: 0,
      explain: pair('The Railway Board sits within India’s Ministry of Railways and oversees the zones.', '铁路委员会隶属印度铁道部，负责管理各铁路分区。')
    },
    {
      q: pair('A passenger reaches the platform at 08:07. The second train leaves at 08:06. When can they board?', '模型中，旅客 08:07 到站台。第二班车 08:06 发车。旅客能坐几点的车？'),
      options: [pair('08:06', '08:06'), pair('08:20', '08:20'), pair('08:12', '08:12')],
      answer: 1,
      explain: pair('The passenger misses the 08:06 departure. The next train in the model leaves at 08:20.', '旅客赶不上 08:06 的车。模型中的下一班车是 08:20。')
    },
    {
      q: pair('What does JR Central’s figure of 432,000 passengers per day cover?', 'JR 东海公布的日均 43.2 万人次涵盖什么范围？'),
      options: [pair('All railways in Japan', '日本所有铁路'), pair('One Nozomi train', '一班希望号'), pair('The Tokaido Shinkansen line', '东海道新干线全线')],
      answer: 2,
      explain: pair('JR Central reports that figure for the whole Tokaido Shinkansen line in fiscal year 2023.', 'JR 东海统计的是东海道新干线全线在 2023 财年的日均客流。')
    },
    {
      q: pair('Which comparison can the two case studies support?', '这两个案例能支持哪项比较？'),
      options: [pair('Who runs the two rail services shown', '本课两项铁路服务各由谁运营'), pair('Which country has more rail passengers per day', '哪国的铁路日均客运量更大'), pair('Which country has more railway companies', '哪国的铁路公司更多')],
      answer: 0,
      explain: pair('Both sources identify an operator. The passenger totals use different units and cover different areas.', '两份资料都能指明运营单位。客运数字的单位和统计范围不同。')
    }
  ];

  function connect(departure) {
    const boarding = departure >= platformArrival ? departure : backupDeparture;
    return {boarding, wait: boarding - platformArrival};
  }

  function buildTimelines() {
    return Object.fromEntries(routes.map(route => {
      const scene = $('#rail-' + route);
      const timeline = $('.chart-row.' + route + ' .chart-track');
      timeline.innerHTML = '<span class="rail-wait"></span><span class="rail-mark"></span><span class="rail-mark"></span><span class="rail-mark"></span><span class="rail-mark rail-arrival"></span><span class="rail-cursor"></span>';
      return [route, {
        trains: $$('.rail-train', scene),
        passenger: $('.rail-passenger', scene),
        status: $('.passenger-status', scene),
        waitBadge: $('[data-train-wait]', scene),
        marks: $$('.rail-mark', timeline),
        bar: $('.rail-wait', timeline),
        cursor: $('.rail-cursor', timeline),
        result: $('.result-row.' + route)
      }];
    }));
  }

  function setupDispatch() {
    const panels = buildTimelines();
    const pause = $('#pause-play');
    const step = $('#step-time');
    const seek = $('#seek-time');
    const seekOutput = $('output[for="seek-time"]');
    let requested = 0;
    let previous = null;
    let shownMinute = -1;
    let inView = true;
    const departure = route => watch.departures[route];

    function buttons() {
      pause.textContent = L(watch.playing ? copy.pause : copy.play);
      step.setAttribute('aria-disabled', String(watch.time >= end));
    }

    function plan() {
      for (const route of routes) {
        const {marks, bar, result, waitBadge} = panels[route];
        const second = departure(route);
        const {boarding, wait} = connect(second);
        [0, second, backupDeparture, platformArrival].forEach((minute, index) => {
          marks[index].style.setProperty('--x', position(minute));
        });
        bar.style.setProperty('--x', position(platformArrival));
        bar.style.setProperty('--w', position(wait));
        $('[data-board]', result).textContent = clock(boarding);
        const waiting = Lab.lang === 'zh' ? wait + ' 分钟' : wait + ' min';
        $('[data-wait]', result).textContent = waiting;
        waitBadge.textContent = waiting;
      }
      const selected = departure(watch.route);
      $('#plan-why').textContent = L(selected < platformArrival ? copy.misses :
        selected === defaultDeparture ? copy.ready : copy.catches);
      const isIndia = watch.route === 'india';
      $('#plan-actor').textContent = L(isIndia ? copy.indiaDraft : copy.japanDraft);
      $('#plan-check').textContent = L(isIndia ? copy.indiaCheck : copy.japanCheck);
      $$('[data-route]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.route === watch.route)));
      $$('[data-minute]').forEach(button => {
        button.setAttribute('aria-pressed', String(Number(button.dataset.minute) === selected));
        const value = clock(Number(button.dataset.minute));
        button.setAttribute('aria-label', Lab.lang === 'zh' ? value + ' 发车' : 'Depart at ' + value);
      });
      buttons();
      draw();
    }

    function draw() {
      const minute = Math.floor(watch.time);
      const displayTime = reduce.matches ? minute : watch.time;
      for (const route of routes) {
        const {trains, cursor, passenger, status} = panels[route];
        const {boarding} = connect(departure(route));
        const progress = Math.max(0, Math.min(1, (displayTime - boarding) / tripLength));
        const eased = progress * progress * (3 - 2 * progress);
        passenger.setAttribute('visibility', displayTime >= platformArrival ? 'visible' : 'hidden');
        passenger.setAttribute('transform', 'translate(' + (eased * 398) + ' 0)');
        const phase = displayTime < platformArrival ? 'beforeArrival' : displayTime < boarding ? 'waiting' :
          displayTime < boarding + tripLength ? 'aboard' : 'arrived';
        const message = L(copy[phase]);
        if (status.textContent !== message) status.textContent = message;
        [0, departure(route), backupDeparture].forEach((start, index) => {
          const progress = (displayTime - start) / tripLength;
          const train = trains[index];
          const visible = progress >= 0 && progress < 1;
          train.setAttribute('visibility', visible ? 'visible' : 'hidden');
          if (visible) {
            const eased = progress * progress * (3 - 2 * progress);
            train.setAttribute('transform', 'translate(' + (eased * 398) + ' 0)');
          }
        });
        cursor.style.setProperty('--x', position(displayTime));
      }
      if (shownMinute !== minute) {
        const value = clock(minute);
        const readout = $('#model-clock');
        readout.textContent = value;
        readout.dateTime = value;
        seek.value = minute;
        seekOutput.textContent = value;
        shownMinute = minute;
      }
      seek.setAttribute('aria-valuetext', clock(minute));
    }

    function schedule() {
      if (watch.playing && inView && !document.hidden && !requested) {
        requested = requestAnimationFrame(tick);
      }
    }

    function pauseFrame() {
      cancelAnimationFrame(requested);
      requested = 0;
      previous = null;
    }

    function tick(now) {
      requested = 0;
      if (previous !== null) watch.time = Math.min(end, watch.time + (now - previous) / millisPerMinute);
      previous = now;
      draw();
      if (watch.time >= end) {
        watch.playing = false;
        pauseFrame();
        buttons();
      } else {
        schedule();
      }
    }

    function rewind(playing) {
      pauseFrame();
      watch.time = 0;
      watch.playing = playing;
      plan();
      draw();
      schedule();
    }

    $$('[data-route]').forEach(button => button.addEventListener('click', () => {
      if (watch.route === button.dataset.route) return;
      watch.route = button.dataset.route;
      plan();
    }));

    $$('[data-minute]').forEach(button => button.addEventListener('click', () => {
      const minute = Number(button.dataset.minute);
      if (departure(watch.route) === minute) return;
      watch.departures[watch.route] = minute;
      plan();
    }));

    // Native range input supports mouse, touch and arrow keys. Cancel restores the whole preview.
    let scrub = null;
    let cancelled = false;
    seek.addEventListener('pointerdown', () => {
      scrub = {time: watch.time, playing: watch.playing};
      cancelled = false;
      watch.playing = false;
      pauseFrame();
      buttons();
    });
    function cancelScrub() {
      if (!scrub) return;
      Object.assign(watch, scrub);
      scrub = null;
      cancelled = true;
      shownMinute = -1;
      draw();
      buttons();
      schedule();
    }
    seek.addEventListener('pointercancel', cancelScrub);
    seek.addEventListener('pointerup', () => { scrub = null; });
    seek.addEventListener('keydown', event => {
      if (event.key === 'Escape') { cancelScrub(); return; }
      cancelled = false;
    });
    seek.addEventListener('input', () => {
      if (cancelled) { shownMinute = -1; draw(); return; }
      watch.playing = false;
      pauseFrame();
      watch.time = Number(seek.value);
      draw();
      buttons();
    });

    pause.addEventListener('click', () => {
      if (watch.time >= end) {
        rewind(true);
        return;
      }
      watch.playing = !watch.playing;
      if (watch.playing) schedule();
      else pauseFrame();
      buttons();
    });

    step.addEventListener('click', () => {
      if (watch.time >= end) return;
      watch.playing = false;
      pauseFrame();
      watch.time = Math.min(end, Math.floor(watch.time) + 1);
      draw();
      buttons();
    });

    $('#replay-time').addEventListener('click', () => rewind(true));
    $('#reset-time').addEventListener('click', () => {
      watch.route = 'india';
      watch.departures = {india: defaultDeparture, japan: defaultDeparture};
      rewind(false);
    });

    if (window.IntersectionObserver) {
      const observer = new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting;
        if (inView) schedule();
        else pauseFrame();
      });
      observer.observe($('.rail-exhibit'));
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseFrame();
      else schedule();
    });
    reduce.addEventListener('change', () => {
      if (reduce.matches) {
        watch.playing = false;
        pauseFrame();
      }
      buttons();
      draw();
    });

    Lab.onLang(plan);
    rewind(watch.playing);
  }

  function setupRoles() {
    const grid = $('#role-grid');
    const evidence = $('#role-evidence');
    let choice = 0;
    const controls = roles.flatMap((role, index) => routes.map(route => {
      const button = document.createElement('button');
      button.className = 'role-button ' + route;
      button.type = 'button';
      button.innerHTML = '<span class="role-name"></span><span class="role-actor"></span>';
      button.addEventListener('click', () => {
        choice = index;
        render();
      });
      grid.append(button);
      return {button, role, index, route};
    }));
    const cards = routes.map(route => {
      const card = document.createElement('article');
      card.className = route;
      card.innerHTML = '<h4></h4><p></p><a></a>';
      evidence.append(card);
      return card;
    });
    function render() {
      controls.forEach(({button, role, index, route}) => {
        const label = L(role.label), actor = L(role[route].who);
        $('.role-name', button).textContent = label;
        $('.role-actor', button).textContent = actor;
        button.setAttribute('aria-pressed', String(index === choice));
      });
      routes.forEach((route, index) => {
        const info = roles[choice][route];
        const card = cards[index];
        $('h4', card).textContent = L(route === 'india' ? pair('India', '印度') : pair('Japan', '日本'));
        $('p', card).textContent = L(info.evidence);
        const link = $('a', card);
        link.href = info.href;
        link.textContent = L(info.link);
      });
    }
    Lab.onLang(render);
  }

  function setupScope() {
    let mode = 'report';
    const rows = routes.map(route => {
      const row = document.createElement('div');
      row.className = 'scope-row ' + route;
      const nodes = coverage[route].map(() => {
        const node = document.createElement('span');
        node.className = 'scope-node';
        row.append(node);
        return node;
      });
      $('#scope-rows').append(row);
      return {route, nodes};
    });
    const buttons = $$('[data-scope]');
    function render() {
      for (const {route, nodes} of rows) {
        const selected = mode === 'train' ? 0 : route === 'india' ? 2 : 1;
        nodes.forEach((node, index) => {
          node.textContent = L(coverage[route][index]);
          node.setAttribute('aria-current', String(index === selected));
        });
      }
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.scope === mode)));
      $('#scope-note').textContent = L(copy[mode]);
    }
    buttons.forEach(button => button.addEventListener('click', () => {
      mode = button.dataset.scope;
      render();
    }));
    Lab.onLang(render);
  }

  function setupMedia() {
    const images = $$('[data-rail-alt]');
    const films = $$('[data-video]');
    images.forEach(img => {
      const fallback = () => {
        const note = document.createElement('p');
        note.className = 'photo-missing';
        note.textContent = L(copy.photoMissing);
        img.replaceWith(note);
      };
      img.addEventListener('error', fallback, {once:true});
      if (img.complete && !img.naturalWidth) fallback();
    });
    films.forEach(film => {
      const button = $('.film-start', film);
      const player = $('.film-player', film);
      button.addEventListener('click', () => {
        const frame = document.createElement('iframe');
        frame.title = $('summary', film).textContent;
        frame.allow = 'autoplay; encrypted-media; picture-in-picture';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.src = 'https://www.youtube-nocookie.com/embed/' + film.dataset.video + '?autoplay=1';
        player.replaceChildren(frame);
        button.hidden = true;
        frame.focus();
      });
      film.addEventListener('toggle', () => {
        if (!film.open) {
          player.replaceChildren();
          button.hidden = false;
        }
      });
    });
    Lab.onLang(() => {
      images.forEach(img => { img.alt = Lab.lang === 'zh' ? img.dataset.railAlt : img.dataset.railAltEn; });
      $$('.photo-missing').forEach(note => { note.textContent = L(copy.photoMissing); });
      films.forEach(film => {
        const frame = $('iframe', film);
        if (frame) frame.title = $('summary', film).textContent;
      });
    });
  }

  function registerReadAloud() {
    const fixed = $$('header [data-zh], main [data-zh]').map(el => pair((el.dataset.en ?? el.textContent).trim(), el.dataset.zh));
    const extras = [
      ...Object.values(copy), ...Object.values(coverage).flat(),
      ...roles.flatMap(role => [role.label, ...routes.map(route => role[route].who)]),
      ...roles.flatMap(role => routes.flatMap(route => {
        const row = role[route];
        return [row.evidence, row.link,
          pair(role.label.en + ' ' + row.who.en, role.label.zh + row.who.zh)];
      })),
      pair('CC BY-SA 4.0', 'CC BY-SA 4.0'),
      ...[0,6,9,10,12,20].map(value => pair(clock(value), clock(value))),
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...quiz.map(item => pair(Lab.UI.wrong.en + item.options[item.answer].en,
        Lab.UI.wrong.zh + item.options[item.answer].zh))
    ];
    const rows = pairs => pairs.flatMap(item => ['en', 'zh'].map(lang => [item[lang], lang]));
    Lab.readAll(() => rows([...fixed, ...extras]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
  }

  Lab.ready(() => {
    $$('[data-rail-alt]').forEach(img => { img.dataset.railAltEn = img.alt; });
    registerReadAloud();
    setupDispatch();
    setupRoles();
    setupScope();
    setupMedia();
    Lab.quiz($('#quiz'), quiz, {count:quiz.length});
    const markQuizValues = () => {
      const host = $('#quiz .qtext');
      // The shared block reader skips live roots, but does not skip live descendants.
      // Keep its counter exclusion and mark the entire completion sentence as live.
      const completion = $(':scope > span[data-noread], :scope > span[data-read-live]', host);
      host.toggleAttribute('data-read-live', !!completion);
      const counter = $(':scope > small', host);
      if (counter) counter.setAttribute('data-read-live', '');
      if (completion) {
        completion.setAttribute('data-read-live', '');
        completion.removeAttribute('data-noread');
      }
    };
    new MutationObserver(markQuizValues).observe($('#quiz .qtext'), {childList:true});
    markQuizValues();
    $('#quiz .feedback').setAttribute('role', 'status');
    $('#quiz .explain').setAttribute('aria-live', 'polite');
    const question = $('#quiz .qtext');
    question.tabIndex = -1;
    $('#quiz .qnext').addEventListener('click', () => question.focus());
    const footerStandards = $('.lab-footer > p');
    if (footerStandards) footerStandards.remove();
    Lab.onLang(() => {
      if (Lab.lang === 'zh') $$('[data-rail-pinyin]').forEach(el => {
        const ruby = document.createElement('ruby');
        const reading = document.createElement('rt');
        ruby.className = 'rail-pinyin';
        reading.textContent = el.dataset.railPinyin;
        reading.setAttribute('aria-hidden', 'true');
        ruby.append(el.dataset.zh, reading);
        el.replaceChildren(ruby);
      });
      $('[data-lang=en]').setAttribute('aria-label', L(pair('English', '英语')));
      $('[data-lang=zh]').setAttribute('aria-label', L(pair('Chinese', '中文')));
    });
  });
})();



