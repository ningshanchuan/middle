(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const format = (pair, ...values) => Object.fromEntries(['en', 'zh'].map(lang =>
    [lang, pair[lang].replace(/\{(\d+)\}/g, (_, index) => values[index])]
  ));
  const T = {
    average: text('Avg. wait (min)', '平均等候时间（分钟）'),
    errors: text('Queue errors', '排队差错'),
    completed: text('Completed visits', '办成人数'),
    total: text('{0} of 6', '{0}/6 人'),
    original: text('Original', '原方案'),
    replay: text('Replay', '本次方案'),
    initial: text('Change a setting and replay to compare it with the original.', '改动任意一项设置，再运行一次，对照原方案看结果。'),
    pending: text('Settings changed. Replay to see their effect.', '设置已修改。再运行一次，看看有什么变化。'),
    reset: text('The original setup has been restored.', '已恢复原方案。'),
    summary: text('Replay complete. The average wait was {0} minutes, with {1} queue errors and {2} of 6 completed visits.', '本轮结束。平均等候 {0} 分钟，排队差错 {1} 次，6 人中有 {2} 人办成。'),
    arrival: text('Arrival minute {0}', '第 {0} 分钟到馆'),
    wait: text('Waited {0} min', '等候 {0} 分钟'),
    served: text('Completed', '已办成'),
    left: text('Left before service', '未办成，已离开'),
    readCase: text('Read this card aloud', '朗读这张读者卡'),
    backToCards: text('Back to patron cards', '返回读者卡列表'),
    curriculum: text('Labor education · Modern service-sector work', '劳动教育 · 现代服务业劳动')
  };

  const patrons = [
    {
      name: text('Ava', '艾娃'), task: text('Return a book', '还一本书'),
      need: text('Ava only needs to return one book.', '艾娃只需要还一本书。'),
      done: text('The worker scans the book and confirms the return.', '工作人员扫描图书，确认还书成功。'),
      arrival: 0, minutes: 2, returns: true
    },
    {
      name: text('Bo', '小博'), task: text('Check out books', '借书'),
      need: text('Bo can read large print and wants to check out two books.', '小博能看清大字，想借两本书。'),
      done: text('Bo checks out both books and gets the due date in large print.', '小博借到了两本书，也拿到了大字版归还日期。'),
      error: text('The sign is hard to read. Bo goes to the pickup point first and takes two extra minutes to find the correct queue.', '指示牌字太小。小博先走到预约取书处，多花了两分钟才排对队。'),
      arrival: 1, minutes: 3
    },
    {
      name: text('Mei', '小梅'), task: text('Pick up a held book', '取预约书'),
      need: text('Mei is hard of hearing and asks to see the numbers as they’re called.', '小梅听力较弱，希望叫号时能显示号码。'),
      done: text('Mei picks up and checks out her held book. The worker writes down the due date.', '小梅取到预约书并办了借阅。工作人员写下了归还日期。'),
      error: text('Mei misses a spoken call. It takes two extra minutes before staff show her a written direction to the right queue.', '小梅没听到口头叫号。两分钟后，工作人员用文字告诉她该去哪儿排队。'),
      arrival: 2, minutes: 3
    },
    {
      name: text('Sam', '小山'), task: text('Check out a book', '借一本书'),
      need: text('Sam uses a wheelchair and needs room to approach a counter they can reach.', '小山使用轮椅，需要有足够的空间靠近服务台，台面也要够得着。'),
      done: text('Sam uses the clear approach and lower counter to check out a book.', '小山沿着顺畅的通道到达较低的服务台，借到了书。'),
      blocked: text('Sam can’t use this counter and leaves as soon as they see it. The desk needs a usable approach and service point.', '小山发现无法使用这个服务台，当即离开。这里需要可通行的路线和够得着的服务台。'),
      arrival: 3, minutes: 3
    },
    {
      name: text('Lina', '莉娜'), task: text('Return a book before the bus', '赶公交车前还书'),
      need: text('Lina can wait up to three minutes for the return to start before she has to leave for her bus.', '莉娜最多能等三分钟开始办理还书，再久就得先去赶公交车。'),
      done: text('The worker starts the return in time. Lina gets confirmation before leaving.', '工作人员及时开始办理，莉娜离开前确认书已归还。'),
      timeout: text('The worker can’t start the return within three minutes. Lina leaves to catch her bus before returning the book.', '工作人员没能在三分钟内开始办理。莉娜还没还书，就先去赶公交车了。'),
      arrival: 4, minutes: 2, returns: true, maxWait: 3
    },
    {
      name: text('Grace', '格蕾丝'), task: text('Find an audiobook', '找一本有声书'),
      need: text('Grace asks for the audio edition of a novel.', '格蕾丝想找一本小说的有声版。'),
      done: text('The worker searches the catalog with Grace and shows her how to borrow the available audio edition.', '工作人员和格蕾丝一起查目录，告诉她怎样借到馆里现有的有声版。'),
      arrival: 5, minutes: 4
    }
  ];

  function simulate({ signs, staff, layout }) {
    // Patrons queue when they reach the correct service point. Resolve ties by arrival.
    const queue = patrons.map((patron, index) => {
      const error = Boolean(patron.error && !signs);
      return { patron, index, error, ready: patron.arrival + (error ? 2 : 0) };
    }).sort((a, b) => a.ready - b.ready || a.index - b.index);
    const available = { main: 0, returns: 0 };
    const visits = [];
    for (const { patron, index, error, ready } of queue) {
      const line = staff && patron.returns ? 'returns' : 'main';
      const start = Math.max(ready, available[line]);
      let wait = start - patron.arrival;
      let outcome = patron.done;
      if (patron.blocked && !layout) {
        wait = 0;
        outcome = patron.blocked;
      } else if (patron.maxWait != null && wait > patron.maxWait) {
        wait = patron.maxWait;
        outcome = patron.timeout;
      } else {
        available[line] = start + patron.minutes;
      }
      visits[index] = { wait, error, outcome, completed: outcome === patron.done };
    }
    return {
      visits,
      average: (visits.reduce((sum, visit) => sum + visit.wait, 0) / patrons.length).toFixed(1),
      errors: visits.filter(visit => visit.error).length,
      completed: visits.filter(visit => visit.completed).length
    };
  }

  const quiz = [
    {
      q: text('A patron asks for written directions. What should the worker do first?', '一位读者请工作人员把路线写下来。工作人员首先该怎么做？'),
      options: [text('Confirm what would help and offer clear written directions.', '确认对方需要什么，再提供清楚的文字指引。'), text('Repeat the same directions more loudly.', '把刚才的指引更大声地说一遍。'), text('Give directions only to the person standing beside the patron.', '只把路线告诉站在读者旁边的人。')],
      answer: 0, explain: text('Speak directly to the patron and use a format that works for them. Written directions can be enough for a short exchange.', '应直接与读者沟通，选用对方方便接收的方式。简单的路线指引可以用文字说明。')
    },
    {
      q: text('Which step belongs in the return workflow?', '哪一步属于还书流程？'),
      options: [text('Record the return before sorting the book for a hold or for reshelving.', '先登记归还，再把书放到预约留存区或待上架区。'), text('Put the book back on the shelf before recording the return.', '先把书放回书架，再登记归还。'), text('Create a new library account for every returned book.', '每还一本书就新建一个借阅账户。')],
      answer: 0, explain: text('Recording the return updates the account and tells staff whether the book is needed for a hold or can go back on the shelf.', '登记归还能更新借阅记录，也能让工作人员知道这本书该留给预约者，还是可以放回书架。')
    },
    {
      q: text('Returns and long catalog searches are backing up at the same desk. What change could you test to see if it cuts the wait?', '还书和耗时较长的目录查询都在同一个服务台积压。可以试行哪项改动，看看能不能缩短等候时间？'),
      options: [text('Have an available worker handle returns during the rush and compare waits.', '高峰时增派一位有空的工作人员办理还书，再比较等候时间。'), text('Ask everyone to stand closer together.', '请所有读者站得更近一些。'), text('Print longer instructions for finding the building.', '印一份更长的图书馆位置说明。')],
      answer: 0, explain: text('When two types of work compete for one worker’s time, a separate returns role can free the main desk to help with longer requests.', '两类业务都要等同一个人时，安排专人办理还书，可以让主服务台腾出时间处理较复杂的问题。')
    },
    {
      q: text('A patron can’t reach the counter from their wheelchair. Which change addresses the barrier?', '一位使用轮椅的读者够不到服务台。哪项改动能解决这个障碍？'),
      options: [text('Provide a usable lower counter with a clear approach.', '提供台面较低的服务台，并让通道保持畅通。'), text('Label the existing counter with a larger sign.', '给现有服务台加一块更大的指示牌。'), text('Ask the patron to wait until the line gets shorter.', '请读者等到队伍短一些再来。')],
      answer: 0, explain: text('The patron needs both a route they can use and a surface they can reach. Extra signs alone leave both access problems in place.', '读者既需要能通行的路线，也需要够得着的台面。只增设指示牌无法解决这两个问题。')
    },
    {
      q: text('The wait gets shorter, but fewer people finish their visits. What can you conclude?', '等候时间缩短了，办成的人却变少了。根据这两项结果，可以得出什么结论？'),
      options: [text('Waiting fell, but you need completion data and feedback to judge the service.', '等候时间减少了，还要结合办成情况和读者反馈评价服务。'), text('Service improved for every patron.', '每位读者的体验都改善了。'), text('The people who left must have finished sooner.', '离开的读者肯定办得更快。')],
      answer: 0, explain: text('People can leave quickly because they can’t get served. Check which needs were met and ask what got in the way.', '有人很快离开，可能是因为没能获得服务。要了解哪些需求得到了满足，还要问清障碍在哪里。')
    },
    {
      q: text('Two patrons followed the same sign to the wrong place. How can you test a revision?', '两位读者看了同一块指示牌后都走错了。怎样检验改版有没有效果？'),
      options: [text('Try a clearer sign and count wrong arrivals again during a similar period.', '换一块更清楚的指示牌，在相近时段再次统计走错的人次。'), text('Change the signs and the staffing together, then give the sign all the credit.', '同时改指示牌和人员分工，再把变化全归功于指示牌。'), text('Measure how much paper the new sign uses.', '测量新指示牌用了多少纸。')],
      answer: 0, explain: text('Changing one thing and measuring the same outcome makes the comparison easier to interpret.', '一次只改一项，并用同一个指标比较，更容易判断这项改动可能带来的影响。')
    },
    {
      q: text('Staff let you observe the desk. Which note is useful and respects privacy?', '馆员同意你观察服务台。哪一条记录既有用又保护隐私？'),
      options: [text('Three patrons joined the wrong queue in five minutes.', '五分钟内有三位读者排错了队。'), text('A photo of the checkout screen with account numbers.', '一张能看清借阅账户号码的屏幕照片。'), text('A list of names paired with the items each person borrowed.', '一份把读者姓名与借阅书目一一对应的清单。')],
      answer: 0, explain: text('A total can reveal a service problem without identifying anyone or showing what they borrowed.', '总人数能反映服务问题，同时不会泄露读者身份或借阅内容。')
    },
    {
      q: text('A patron wants an audiobook. What is a useful next step?', '一位读者想借有声书。接下来怎样做合适？'),
      options: [text('Confirm the title and preferred format, then help search the catalog.', '确认书名和需要的版本，再帮忙查找目录。'), text('Hand over a print copy without asking what the patron needs.', '不问对方需要什么，直接递一本纸质书。'), text('Promise that every book has an audiobook edition.', '保证所有图书都有有声版。')],
      answer: 0, explain: text('Start from the request and check what is available. Library staff can help find alternatives if that title isn’t available in the requested format.', '先弄清读者的需求，再查馆藏。如果没有对方需要的版本，馆员还可以协助寻找其他选择。')
    }
  ];

  const form = $('#desk-form');
  const measures = $('#desk-measures');
  const status = $('#desk-status');
  const cards = $('#desk-patrons');
  const story = $('#desk-case');
  const quizHost = $('#desk-quiz');
  const original = simulate({ signs: false, staff: false, layout: false });
  const alt = text($('#desk-photo').alt, $('#desk-photo').dataset.altZh);
  let selected = 0;
  let replay = original;
  let applied = '000';
  let notice = T.initial;

  const options = () => new FormData(form);
  const signature = settings => ['signs', 'staff', 'layout'].map(key => settings.get(key)).join('');
  const summary = run => format(T.summary, run.average, run.errors, run.completed);
  const waitText = visit => format(T.wait, visit.wait);
  const completion = run => format(T.total, run.completed);

  function showNotice() {
    status.textContent = L(signature(options()) !== applied ? T.pending : notice);
  }

  function renderResults() {
    const rows = [
      [T.average, original.average, replay.average],
      [T.errors, String(original.errors), String(replay.errors)],
      [T.completed, completion(original), completion(replay)]
    ];
    measures.innerHTML = rows.map(([label, before, after]) => `
      <tr><th scope="row">${L(label)}</th><td class="lab-readout">${L(before)}</td><td class="lab-readout">${L(after)}</td></tr>`
    ).join('');
    showNotice();
  }

  function renderCase() {
    const patron = patrons[selected];
    const runs = [[T.original, original.visits[selected]], [T.replay, replay.visits[selected]]];
    story.querySelector('h4').textContent = L(patron.name);
    $('#desk-arrival').textContent = L(format(T.arrival, patron.arrival));
    $('#desk-need').textContent = L(patron.need);
    $('#desk-outcomes').innerHTML = runs.map(([label, visit]) => `
      <div class="desk-outcome">
        <h5>${L(label)}</h5>
        <p class="desk-outcome-meta"><span class="lab-readout">${L(waitText(visit))}</span>
          <span class="desk-tag" data-completed="${visit.completed}">${L(visit.completed ? T.served : T.left)}</span></p>
        ${visit.error ? `<p>${L(patron.error)}</p>` : ''}
        <p>${L(visit.outcome)}</p>
      </div>`
    ).join('');
  }

  function renderLanguage() {
    cards.querySelectorAll('button').forEach((button, index) => {
      const { name, task } = patrons[index];
      button.querySelector('b').textContent = L(name);
      button.querySelector('span').textContent = L(task);
    });
    $('#desk-photo').alt = L(alt);
    $('.lab-footer > p').textContent = L(T.curriculum);
    const voice = $('.lab-voice');
    voice.setAttribute('aria-label', L(text('Read-aloud voice', '朗读声音')));
    voice.title = voice.getAttribute('aria-label');
    const theme = $('.lab-theme');
    theme.setAttribute('aria-label', L(Lab.UI.theme));
    theme.title = L(Lab.UI.theme);
    $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    renderResults();
    renderCase();
  }

  form.addEventListener('change', showNotice);
  form.addEventListener('submit', event => {
    event.preventDefault();
    Lab.stopSpeech();
    const settings = options();
    applied = signature(settings);
    replay = simulate({ signs: settings.get('signs') === '1', staff: settings.get('staff') === '1', layout: settings.get('layout') === '1' });
    notice = summary(replay);
    renderResults();
    renderCase();
  });
  form.addEventListener('reset', event => {
    event.preventDefault();
    Lab.stopSpeech();
    $$('input[type="radio"]', form).forEach(input => { input.checked = input.defaultChecked; });
    applied = '000';
    replay = original;
    notice = T.reset;
    renderResults();
    renderCase();
  });
  cards.addEventListener('click', event => {
    const button = event.target.closest('button[data-patron]');
    if (!button) return;
    Lab.stopSpeech();
    selected = Number(button.dataset.patron);
    $$('button', cards).forEach(card => card.setAttribute('aria-pressed', String(card === button)));
    renderCase();
    // Land at the details so keyboard and narrow-screen readers can find the outcome.
    $('#desk-case-title').focus();
  });
  story.addEventListener('click', event => {
    const action = event.target.closest('button')?.dataset.action;
    if (action === 'back') {
      $(`[data-patron="${selected}"]`, cards).focus();
      return;
    }
    if (action !== 'read') return;
    const patron = patrons[selected];
    const lines = [patron.name, format(T.arrival, patron.arrival), patron.need];
    for (const [label, run] of [[T.original, original], [T.replay, replay]]) {
      const visit = run.visits[selected];
      lines.push(label, waitText(visit), visit.completed ? T.served : T.left);
      if (visit.error) lines.push(patron.error);
      lines.push(visit.outcome);
    }
    const read = index => {
      if (index < lines.length) Lab.speak(L(lines[index]), { onend: completed => { if (completed) read(index + 1); } });
    };
    read(0);
  });

  function speechRows(pairs) {
    return pairs.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
  }

  const staticSpeech = $$('main [data-zh], .desk-skip').flatMap(element =>
    [[element.dataset.en ?? element.textContent, 'en'], [element.dataset.zh, 'zh']]
  );
  const allRuns = [false, true].flatMap(signs => [false, true].flatMap(staff =>
    [false, true].map(layout => simulate({ signs, staff, layout }))
  ));
  const deskSpeech = [
    ...Object.values(T).filter(pair => !pair.en.includes('{')), alt,
    ...patrons.flatMap(patron => [
      patron.name, patron.task, format(T.arrival, patron.arrival), patron.need, patron.done, patron.error, patron.blocked, patron.timeout
    ].filter(Boolean)),
    ...allRuns.flatMap(run => [summary(run), completion(run), text(run.average, run.average), text(String(run.errors), String(run.errors)), ...run.visits.map(waitText)])
  ];
  const quizFeedback = ['en', 'zh'].flatMap(lang => {
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const lines = [right[lang], nextQ[lang], again[lang]];
    quiz.forEach((item, index) => lines.push(
      q[lang].replace('{n}', index + 1).replace('{t}', quiz.length),
      wrong[lang] + item.options[item.answer][lang]
    ));
    for (let score = 0; score <= quiz.length; score++) lines.push(done[lang].replace('{s}', score).replace('{t}', quiz.length));
    return lines.map(line => [line, lang]);
  });
  Lab.readAll(() => [...staticSpeech, ...speechRows(deskSpeech), ...quizFeedback]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(speechRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
  }

  Lab.ready(() => {
    const pending = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    if (!Lab.topic && pending) {
      // Coming-soon catalog entries are filtered out of the shared breadcrumb.
      Lab.topic = pending;
      $('.lab-nav .crumb').insertAdjacentHTML('beforeend', `<span class="t" aria-current="page">/ <span data-zh="${pending.zh}">${pending.en}</span></span>`);
      $('.lab-footer').insertAdjacentHTML('afterbegin', `<div class="pn"><a class="card prev" data-lab-link href="../index.html#labor"><b data-zh="${Lab.UI.all.zh}">${Lab.UI.all.en}</b></a></div>`);
      Lab.applyLang();
    }
    cards.innerHTML = patrons.map((_, index) =>
      `<button type="button" data-patron="${index}" aria-pressed="${index === selected}" aria-controls="desk-case"><b></b><span></span></button>`
    ).join('');
    story.innerHTML = `<div class="desk-case-head"><div><p id="desk-arrival" class="desk-arrival"></p><h4 id="desk-case-title" tabindex="-1"></h4><p id="desk-need"></p></div>
      <div class="desk-case-actions">
        <button type="button" class="desk-button desk-quiet" data-action="read" data-zh="${T.readCase.zh}">${T.readCase.en}</button>
        <button type="button" class="desk-button desk-quiet" data-action="back" data-zh="${T.backToCards.zh}">${T.backToCards.en}</button>
      </div></div><div id="desk-outcomes" class="desk-outcomes"></div>`;
    Lab.translate(story);
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = $('.qtext', quizHost);
    const next = $('.qnext', quizHost);
    question.tabIndex = -1;
    $('.feedback', quizHost).id = 'desk-quiz-feedback';
    $('.explain', quizHost).id = 'desk-quiz-explanation';
    next.setAttribute('aria-describedby', 'desk-quiz-feedback desk-quiz-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    [form, $('#desk-results'), $('#desk-visits')].forEach(element => { element.hidden = false; });
    Lab.onLang(renderLanguage);
  });
})();
