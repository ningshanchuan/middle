(() => {
  'use strict';

  const { $, L } = Lab;
  const speech = [];
  const pair = (en, zh) => ({ en, zh });
  const text = (en, zh) => {
    const label = pair(en, zh);
    speech.push([en, 'en'], [zh, 'zh']);
    return label;
  };
  const textByNumber = (max, format) =>
    Array.from({ length: max + 1 }, (_, n) => pair(...format(n)));

  const boxSize = 8;
  const packingRate = 6;
  const goal = 14;
  const boxCounts = textByNumber(boxSize, n => [n + ' / 8', n + ' / 8']);
  const positionLabels = new Map(Array.from({ length: 21 }, (_, i) => {
    const n = i * 5;
    return [n, pair(n + '%', n + '%')];
  }));
  const routeLabels = {
    ready: text('To packing', '送去装箱'),
    review: text('Staff review', '馆员确认'),
    return: text('Return to donor', '退还捐赠者')
  };
  const routeOptions = Object.entries(routeLabels);
  const roleLabels = {
    welcome: text('Welcome', '接待'),
    sort: text('Sort', '分拣'),
    pack: text('Pack', '装箱')
  };
  const roleOptions = Object.entries(roleLabels);
  const crew = [text('Maya', '玛雅'), text('Lin', '小林'), text('Sam', '山姆'), text('Alex', '亚历克斯')];
  const boxNames = [text('Box A', 'A 箱'), text('Box B', 'B 箱')];
  const roundNames = [text('First delivery', '第一批捐赠'), text('Late delivery', '晚到的一批')];
  const audienceLabels = [
    ['staff', text('Library staff', '馆员')],
    ['public', text('Public update', '公开消息')]
  ];
  const frames = [
    text('13 books arrive at the intake desk.', '接待处收到第一批 13 本书。'),
    text('The sorter returns three filled-in workbooks.', '分拣员退还 3 本写过的练习册。'),
    text('Ten checked books go into the two boxes.', '10 本检查合格的书装进两个纸箱。'),
    text('Another ten books arrive. Alex has to leave.', '又送来 10 本书。亚历克斯得先走。'),
    text('Staff will review two books. Two more go back.', '2 本留给馆员确认，另有 2 本退回。'),
    text('Six more books go in. Both boxes are full!', '又装好 6 本。两个纸箱都满了！')
  ];
  const T = {
    pause: text('Pause', '暂停'),
    play: text('Play', '播放'),
    replay: text('Replay', '重播'),
    clear: text('Route clear. Donors can reach the desk.', '通道畅通，捐赠者可以到达接待处。'),
    blocked: text('The table overlaps the route. Donors have to stop.', '接待桌占了通道，捐赠者得停下来。'),
    sortLabel: text('Move batch to', '移动到'),
    diverted: text('Held for staff before packing.', '装箱前先留给馆员确认。'),
    example: text('The shelves start with the staff’s plan. Move a batch with its destination menu.', '书架上已经按馆员的要求摆好。可用每批书的菜单改换去处。'),
    drag: text('You can also drag a book icon onto a shelf.', '也可以把书本图标拖到书架上。'),
    first: text('Four volunteers are here. Try moving one packer to another job.', '四名志愿者都在场。试着给一名装箱员换个岗位。'),
    late: text('Alex has left. Pickup is on schedule, and three volunteers remain.', '亚历克斯先走了。取书时间不变，还剩三名志愿者。'),
    capacity: text('Packing capacity', '装箱能力'),
    packed: text('Packed this round', '本轮已装箱'),
    waiting: text('Waiting after this round', '本轮结束后待装'),
    covered: text('All three jobs are covered.', '三个岗位都有人。'),
    uncovered: text('A job is uncovered. Packed books stay in place while work pauses.', '有岗位空缺，本轮暂停装箱。已装好的书保留。'),
    reached: text('Pickup target reached', '已达到装箱目标'),
    progress: text('Working toward the pickup target', '装箱数仍未达到目标'),
    staffReport: text('Please check the separate hold shelf and collect the packed boxes at pickup.', '取书时请核对暂存架上的待查图书，并带走装好的纸箱。'),
    staffWaiting: text('Please check the hold shelf. Some suitable books still need packing.', '请核对待查图书。还有符合要求的书等着装箱。'),
    staffFollowUp: text('Please review the tally and confirm the next steps with the volunteers.', '请核对清点表，再和志愿者确认下一步安排。'),
    publicReport: text('Thanks to everyone who donated. Staff will take the packed books to the reading corner.', '感谢大家捐书。馆员会把装好的书送往阅读角。'),
    publicWaiting: text('Thanks to everyone who donated. The library team will finish preparing the books.', '感谢大家捐书。图书馆会继续整理这批书。'),
    publicFollowUp: text('Thanks to everyone who donated. We’ll follow up with the library.', '感谢大家捐书。我们会和图书馆确认后续安排。'),
    lateNotice: text('Staff can ask donors to call ahead if a delivery will be late.', '馆员可以请捐赠者在送书晚到时提前打电话。'),
    addPacker: text('Keep each job covered. Give the first round a second packer or schedule backup help.', '保证三个岗位都有人。第一轮多安排一名装箱员，或提前找好替补。'),
    checkRoutes: text('Review the sorting plan with staff so suitable books reach packing.', '和馆员一起核对分拣安排，让合适的书送去装箱。'),
    coverCrew: text('Assign someone to each job. Name a backup before a volunteer has to leave.', '给每个岗位安排人。在队员离开前定好替补。'),
    reset: text('The example shift is restored.', '已恢复示范值班。'),
    curriculum: text('China’s labor curriculum · Stage 4 · Community service and volunteering', '义务教育劳动课程标准 · 第四学段 · 公益劳动与志愿服务'),
    voice: text('Read-aloud voice', '朗读声音')
  };

  const waves = [
    [
      { title: text('Comics', '漫画书'), count: 6, art: 'gold', route: 'ready', detail: text('Ages 8–12. All pages clean and attached.', '适合 8 至 12 岁。书页干净，没有缺页或掉页。') },
      { title: text('Adventure books', '冒险故事书'), count: 4, art: 'teal', route: 'ready', detail: text('Ages 8–12. Clean and complete.', '适合 8 至 12 岁。干净完整。') },
      { title: text('Used workbooks', '做过的练习册'), count: 3, art: 'plum', route: 'return', detail: text('Ages 8–12. The exercises are filled in.', '适合 8 至 12 岁。里面的题已经做过了。') }
    ],
    [
      { title: text('Bilingual stories', '双语故事书'), count: 6, art: 'teal', route: 'ready', detail: text('Ages 8–12. Clean and complete.', '适合 8 至 12 岁。干净完整。') },
      { title: text('Storybooks with loose pages', '有掉页的故事书'), count: 2, art: 'plum', route: 'return', detail: text('Ages 8–12. Several pages have come loose.', '适合 8 至 12 岁。有几页已经掉了。') },
      { title: text('Preschool picture books', '学龄前儿童绘本'), count: 2, art: 'gold', route: 'review', detail: text('Ages 3–5. Clean and complete.', '适合 3 至 5 岁。干净完整。') }
    ]
  ];
  const batches = waves.flat();
  const donationCount = batches.reduce((sum, batch) => sum + batch.count, 0);
  const amounts = textByNumber(Math.max(donationCount, crew.length * packingRate), n => [String(n), String(n)]);
  const bookCounts = textByNumber(donationCount, n => [n === 1 ? '1 book' : n + ' books', n + ' 本']);
  const defaultRoles = [['welcome', 'sort', 'pack', 'pack'], ['welcome', 'sort', 'pack']];
  const defaultRoutes = batches.map(batch => batch.route);
  const routeIcons = { ready: '↘', review: '◇', return: '↩' };
  const sorted = $('#shift-routes');
  const rolesDesk = $('#shift-crew');
  const batchesDesk = $('#shift-batches');
  const timeline = $('#shift-timeline');
  const theater = $('.shift-theater');
  const play = $('#shift-play');
  const position = $('#shift-position');
  const audience = $('#shift-audience');
  const pickup = $('#shift-pickup-boxes');
  const photo = $('.shift-photo img');
  const photoAlt = text(photo.alt, photo.dataset.shiftAltZh);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = motion.matches ? frames.length - 1 : 0;
  let playing = !motion.matches;
  let visible = false;
  let timer = 0;

  const books = (size, className = 'shift-spine') => Array.from({ length: size }, (_, i) =>
    '<i class="' + className + '" style="--slot:' + i + '"></i>').join('');

  // The side-by-side models share the actual routes and staffing choices.
  function measure(routes, roles) {
    const tally = { ready: 0, wait: 0, review: 0, return: 0, received: 0 };
    const shelves = { ready: 0, review: 0, return: 0 };
    const diverted = [];
    let index = 0;
    const rounds = waves.map((wave, round) => {
      for (const batch of wave) {
        const route = routes[index];
        // The receiving desk checks batches before they can enter the packing queue.
        const hold = route === 'ready' && batch.route !== 'ready';
        diverted.push(hold);
        const destination = hold ? 'review' : route;
        shelves[destination] += batch.count;
        tally[destination === 'ready' ? 'wait' : destination] += batch.count;
        tally.received += batch.count;
        index += 1;
      }
      const jobs = roles[round];
      const covered = roleOptions.every(([role]) => jobs.includes(role));
      const capacity = jobs.filter(role => role === 'pack').length * packingRate;
      const packed = covered ? Math.min(tally.wait, capacity, 2 * boxSize - tally.ready) : 0;
      tally.ready += packed;
      tally.wait -= packed;
      return { covered, capacity, packed, waiting: tally.wait };
    });
    return { tally, shelves, rounds, diverted };
  }

  const worked = measure(defaultRoutes, defaultRoles);
  const firstPacked = worked.rounds[0].packed;
  const packedFrames = [0, 0, firstPacked, firstPacked, firstPacked, worked.tally.ready];
  const incomingFrames = [13, 10, 0, 10, 6, 0];

  function fillBoxes(root, total) {
    [...root.children].forEach((box, i) => {
      const count = Math.max(0, Math.min(boxSize, total - i * boxSize));
      box.querySelectorAll('.shift-spine').forEach((slot, j) => slot.classList.toggle('filled', j < count));
      const output = $('output', box);
      if (output) put(output, boxCounts[count]);
    });
  }

  function put(element, label) {
    const value = L(label);
    // Checking the source text also preserves any pinyin annotations already added to it.
    if (element.dataset.shiftText === value) return;
    element.dataset.shiftText = value;
    element.textContent = value;
  }

  function drawScene() {
    const packed = packedFrames[frame];
    theater.dataset.frame = frame;
    timeline.value = frame;
    timeline.setAttribute('aria-valuetext', L(frames[frame]));
    put($('#shift-frame'), frames[frame]);
    put($('#shift-packed'), amounts[packed]);
    const control = playing ? T.pause : frame === frames.length - 1 ? T.replay : T.play;
    put(play, control);
    fillBoxes($('.shift-crates'), packed);
    $('.shift-incoming').querySelectorAll('i').forEach((spine, i) => {
      spine.classList.toggle('filled', i < incomingFrames[frame]);
    });
  }

  function scheduleScene() {
    clearTimeout(timer);
    if (!playing || !visible || document.hidden) return;
    timer = setTimeout(() => {
      frame += 1;
      playing = frame < frames.length - 1;
      drawScene();
      scheduleScene();
    }, 1650);
  }

  function drawPlan() {
    const value = Number(position.value);
    const plan = $('#shift-plan');
    const clear = value >= 75;
    plan.style.setProperty('--table-position', value / 100);
    plan.dataset.clear = String(clear);
    put($('#shift-position-value'), positionLabels.get(value));
    put($('#shift-path-state'), clear ? T.clear : T.blocked);
  }

  const options = labels => labels.map(([id, label]) =>
    '<option value="' + id + '" data-zh="' + label.zh + '">' + label.en + '</option>').join('');
  const bilingual = (tag, label, attributes = '') =>
    '<' + tag + ' ' + attributes + ' data-zh="' + label.zh + '">' + label.en + '</' + tag + '>';

  function makeShelves() {
    sorted.innerHTML = routeOptions.map(([id, label]) =>
      '<div class="shift-shelf" data-destination="' + id + '">' +
        '<div class="shift-shelf-head"><span aria-hidden="true">' + routeIcons[id] + '</span>' +
          bilingual('h3', label) + '<output class="lab-readout" data-read-live></output></div>' +
        '<div class="shift-shelf-spines" aria-hidden="true">' + books(donationCount) + '</div></div>'
    ).join('');
    let index = 0;
    batchesDesk.innerHTML = '<p>' + bilingual('span', T.example) + ' ' +
      bilingual('span', T.drag, 'class="shift-drag-tip"') + '</p>' + waves.map((wave, round) =>
      '<div class="shift-delivery">' + bilingual('h3', roundNames[round]) + '<div class="shift-batch-grid">' +
      wave.map(batch => {
        const i = index++;
        return '<article class="shift-batch ' + batch.art + '">' +
          '<div class="shift-batch-head"><i class="shift-book" draggable="true" data-book="' + i + '" aria-hidden="true"></i>' +
          '<div>' + bilingual('h4', batch.title, 'id="shift-batch-' + i + '"') +
          bilingual('span', bookCounts[batch.count]) + '</div></div>' + bilingual('p', batch.detail) +
          '<label for="shift-route-' + i + '" id="shift-route-label-' + i + '">' +
          bilingual('span', T.sortLabel) + '</label><select id="shift-route-' + i + '" aria-labelledby="shift-batch-' + i +
          ' shift-route-label-' + i + '" data-route="' + i + '">' +
          options(routeOptions) + '</select>' + bilingual('p', T.diverted, 'class="shift-check" id="shift-check-' + i + '"') + '</article>';
      }).join('') + '</div></div>'
    ).join('');
  }

  function makeCrew() {
    rolesDesk.innerHTML = defaultRoles.map((roles, round) =>
      '<div class="shift-round">' + bilingual('h3', roundNames[round], 'id="shift-round-' + round + '"') +
        bilingual('p', round === 0 ? T.first : T.late) +
        '<div class="shift-roles">' + roles.map((_, i) =>
          '<label for="shift-role-' + round + '-' + i + '">' + bilingual('span', crew[i], 'id="shift-volunteer-' + round + '-' + i + '"') +
          '<select id="shift-role-' + round + '-' + i + '" data-round="' + round + '" aria-labelledby="shift-round-' + round +
          ' shift-volunteer-' + round + '-' + i + '">' + options(roleOptions) + '</select></label>'
        ).join('') + '</div><dl class="shift-round-metrics">' +
        ['capacity', 'packed', 'waiting'].map(key =>
          '<div>' + bilingual('dt', T[key]) + '<dd class="lab-readout" data-read-live data-metric="' + key + '"></dd></div>'
        ).join('') + '</dl><p class="shift-coverage"></p></div>'
    ).join('');
    pickup.innerHTML = boxNames.map(label => '<div class="shift-pickup-box">' +
      bilingual('h4', label) + '<output class="lab-readout" data-read-live></output>' +
      '<div class="shift-pickup-spines" aria-hidden="true">' + books(boxSize) + '</div></div>'
    ).join('');
  }

  function drawShift() {
    const routes = [...batchesDesk.querySelectorAll('select')].map(select => select.value);
    const roles = defaultRoles.map((_, i) =>
      [...rolesDesk.querySelectorAll('[data-round="' + i + '"]')].map(select => select.value));
    const { tally, shelves, rounds, diverted } = measure(routes, roles);
    sorted.querySelectorAll('.shift-shelf').forEach(shelf => {
      const n = shelves[shelf.dataset.destination];
      put($('output', shelf), bookCounts[n]);
      shelf.querySelectorAll('.shift-spine').forEach((slot, i) => slot.classList.toggle('filled', i < n));
    });
    for (const [key, n] of Object.entries(tally)) put($('#shift-total-' + key), amounts[n]);
    put($('#shift-report-ready'), amounts[tally.ready]);
    batchesDesk.querySelectorAll('.shift-batch').forEach((card, i) => {
      card.dataset.checked = diverted[i];
      const control = $('select', card);
      if (diverted[i]) control.setAttribute('aria-describedby', 'shift-check-' + i);
      else control.removeAttribute('aria-describedby');
    });
    rounds.forEach((round, i) => {
      const panel = rolesDesk.children[i];
      for (const key of ['capacity', 'packed', 'waiting']) {
        put($('[data-metric="' + key + '"]', panel), amounts[round[key]]);
      }
      put($('.shift-coverage', panel), round.covered ? T.covered : T.uncovered);
      panel.dataset.covered = round.covered;
    });
    fillBoxes(pickup, tally.ready);
    const complete = tally.ready >= goal;
    const goalLine = $('#shift-goal');
    goalLine.dataset.complete = complete;
    put(goalLine, complete ? T.reached : T.progress);
    const reports = audience.value === 'staff'
      ? { waiting: T.staffWaiting, packed: T.staffReport, followUp: T.staffFollowUp }
      : { waiting: T.publicWaiting, packed: T.publicReport, followUp: T.publicFollowUp };
    const reportState = tally.wait ? 'waiting' : tally.ready ? 'packed' : 'followUp';
    put($('#shift-report-text'), reports[reportState]);
    let suggestion = T.lateNotice;
    if (rounds.some(round => !round.covered)) suggestion = T.coverCrew;
    else if (tally.wait) suggestion = T.addPacker;
    else if (!complete || diverted.includes(true)) suggestion = T.checkRoutes;
    put($('#shift-improvement'), suggestion);
    return diverted;
  }

  function restoreShift() {
    batchesDesk.querySelectorAll('select').forEach((select, i) => { select.value = defaultRoutes[i]; });
    rolesDesk.querySelectorAll('.shift-round').forEach((panel, i) => {
      panel.querySelectorAll('select').forEach((select, j) => { select.value = defaultRoles[i][j]; });
    });
    drawShift();
  }

  function enableSorting() {
    const selects = [...batchesDesk.querySelectorAll('select')];
    const status = $('#shift-sort-status');
    status.textContent = '';
    function routeBatch(select) {
      const index = Number(select.dataset.route);
      const diverted = drawShift()[index];
      const lines = [L(batches[index].title), L(routeLabels[diverted ? 'review' : select.value])];
      if (diverted) lines.push(L(T.diverted));
      status.textContent = lines.join('. ');
    }
    batchesDesk.addEventListener('change', event => {
      if (event.target.matches('select')) routeBatch(event.target);
    });

    // The menus offer the same destinations for keyboard and touch as the shelf drop targets.
    let moving = null;
    batchesDesk.addEventListener('dragstart', event => {
      if (!event.target.matches('[data-book]')) return;
      moving = Number(event.target.dataset.book);
      event.dataTransfer.setData('text/plain', String(moving));
      event.dataTransfer.effectAllowed = 'move';
    });
    for (const shelf of sorted.children) {
      shelf.addEventListener('dragover', event => {
        if (moving === null) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        shelf.classList.add('over');
      });
      shelf.addEventListener('dragleave', () => shelf.classList.remove('over'));
      shelf.addEventListener('drop', event => {
        if (moving === null) return;
        event.preventDefault();
        const select = selects[moving];
        select.value = shelf.dataset.destination;
        routeBatch(select);
      });
    }
    batchesDesk.addEventListener('dragend', () => {
      moving = null;
      for (const shelf of sorted.children) shelf.classList.remove('over');
    });
    $('#shift-reset').addEventListener('click', () => {
      restoreShift();
      status.textContent = '';
      put($('#shift-reset-status'), T.reset);
    });
  }

  function readVisible(root, selector) {
    const clips = [...root.querySelectorAll(selector)].filter(el => el.getClientRects().length && !el.closest('[data-noread]'))
      .map(el => {
        if (el.matches('select')) return el.selectedOptions[0].textContent;
        const copy = el.cloneNode(true);
        copy.querySelectorAll('rt, rp, small, [aria-hidden="true"], [data-noread]').forEach(child => child.remove());
        return Lab.speechNorm(copy.textContent);
      }).filter(Boolean);
    const lang = Lab.lang;
    Lab.unhalt();
    let i = 0;
    const next = ok => {
      if (ok && i < clips.length && Lab.lang === lang) Lab.speak(clips[i++], { lang, inner: true, onend: next });
    };
    next(true);
  }


  const list = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    list(pair('A neighborhood center asks for a book drive. What should you confirm first?', '社区活动中心想办图书捐赠活动。你应该先确认什么？'), [pair('The books the center needs and can accept', '活动中心需要哪些书、能收哪些书'), pair('Which volunteer can bring the biggest box', '哪位志愿者能带来最大的纸箱'), pair('The photo to post when it is over', '活动结束后要发哪张照片')], 0, pair('Ask the partner what readers need and what the center can use. That answer shapes the rest of the drive.', '先向合作方了解读者的需要，以及中心用得上哪些书。接下来的安排都要参考这个答案。')),
    list(pair('Which handoff helps a packer do their job?', '怎样交接才能帮装箱员顺利完成工作？'), [pair('The welcome volunteer gives the packer every donation.', '接待员把所有捐赠品都交给装箱员。'), pair('The sorter sends checked books to packing and marks the rest for staff or return.', '分拣员把检查合格的书送去装箱，其余的标明由馆员确认或退还。'), pair('The packer seals the boxes before anyone checks the books.', '还没检查图书，装箱员就把纸箱封好了。')], 1, pair('A clear handoff tells the next person which books are ready and where the other books go.', '交接要说清哪些书已经检查合格，其他书应该送到哪里。')),
    list(pair('A delivery shows up just as a volunteer has to leave. What should the remaining team do?', '捐赠刚送到，一位志愿者却得先走。留下的队员应该怎么做？'), [pair('Skip checking the new books to catch up.', '跳过检查，赶快把新送来的书装箱。'), pair('Ask donors to wait in the doorway while everyone packs.', '全员装箱，请捐赠者在门口等。'), pair('Review who is available, cover essential roles, and tell staff what may need to wait.', '盘点人手，保证关键岗位有人，并告诉馆员哪些工作可能来不及完成。')], 2, pair('Plan around the time and people you actually have while keeping the library’s rules and the route clear.', '按实际人手和时间重新分工，同时遵守接收要求，保持通道畅通。')),
    list(pair('Which table location helps more people take part?', '把接待桌摆在哪里，能让更多人顺利参与？'), [pair('Alongside a clear route, with signs people can find', '摆在畅通的通道旁，标识清楚'), pair('Across the entry route so nobody misses it', '横在入口通道上，让谁都能看见'), pair('Behind the storage boxes so supplies are close', '摆在储物箱后方，方便拿物资')], 0, pair('A clear route and visible signs help people reach the service desk on their own.', '通道畅通、标识清楚，大家就更容易自己找到并到达接待处。')),
    list(pair('You have room for 16 books. Twelve are packed, four are checked and waiting, and two are set aside for staff. What is the packed count?', '纸箱能装 16 本。目前装了 12 本，4 本已检查、等装箱，还有 2 本等馆员确认。已装箱的数量是多少？'), [pair('18', '18 本'), pair('12', '12 本'), pair('16', '16 本')], 1, pair('Count the books actually in boxes. Record checked books still waiting and books for staff separately.', '只数真正装进纸箱的书。检查合格但还没装箱的，以及等馆员确认的，都要另记。')),
    list(pair('Someone wants to post a photo that shows children’s faces. What should the volunteer do?', '有人想发布一张能看清儿童面孔的照片。志愿者应该怎么做？'), [pair('Post it if the children’s names are missing.', '只要没写孩子的姓名，就可以发。'), pair('Assume that attending counts as permission.', '到场就视为同意发布。'), pair('Ask staff to handle permission under the organization’s rules, or share a count instead.', '请工作人员按机构规定征求同意，也可以只分享活动总数。')], 2, pair('A face can identify someone. Permission matters, and a useful update can often be made with totals alone.', '脸也能让人认出身份。发布前要征得同意，很多时候只报告总数就能说明情况。')),
    list(pair('Which observation best shows a result for readers?', '哪项观察最能说明这次服务对读者产生了实际效果？'), [pair('Library staff report that readers are borrowing books that used to be missing from the corner.', '馆员反馈，读者开始借阅阅读角原先缺少的那类书。'), pair('The volunteers spent eight hours in total.', '志愿者共投入了八个小时。'), pair('The team printed two new box labels.', '团队新打印了两张纸箱标签。')], 0, pair('Hours measure effort, and labels are something the team made. Staff feedback about borrowing shows what changed for readers.', '时长记录投入，标签是完成的物品。馆员反馈的借阅情况反映了读者实际得到的帮助。')),
    list(pair('Staff say donations often arrive after the packing team leaves. What response best uses that feedback?', '馆员说，捐赠经常在装箱员离开后才送来。哪种调整最能回应这个反馈？'), [pair('Collect more kinds of donations.', '增加捐赠品的种类。'), pair('Confirm delivery windows with staff and plan backup packing coverage.', '和馆员确认送书时间段，安排能接替装箱的人。'), pair('Count late donations as already packed.', '把晚到的捐赠提前记成已装箱。')], 1, pair('Check delivery times with the library staff and arrange a backup to pack late donations.', '和馆员核对送书时间，安排替补给晚到的书装箱。'))
  ];

  const quizSpeech = ['en', 'zh'].flatMap(lang => {
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const clips = [right[lang], nextQ[lang], again[lang]];
    quiz.forEach((item, i) => clips.push(
      q[lang].replace('{n}', i + 1).replace('{t}', quiz.length),
      done[lang].replace('{s}', i).replace('{t}', quiz.length),
      ...[item.q, ...item.options, item.explain].map(p => p[lang]),
      wrong[lang] + item.options[item.answer][lang]
    ));
    clips.push(done[lang].replace('{s}', quiz.length).replace('{t}', quiz.length));
    return clips.map(line => [line, lang]);
  });
const lesson = document.querySelector('body[data-topic="volunteer-shift"]');
  Lab.readAll(() => [
    ...[...lesson.querySelectorAll('.shift-hero [data-zh], main [data-zh]')]
      .filter(el => !el.closest('[data-noread]'))
      .flatMap(el => [[el.dataset.en ?? el.textContent, 'en'], [el.dataset.zh, 'zh']]),
    ...speech,
    ...batches.flatMap(batch => [[bookCounts[batch.count].en, 'en'], [bookCounts[batch.count].zh, 'zh']])
  ]);
  if (Lab.collectAll) Lab.registerPool(quizSpeech);

  Lab.ready(() => {
    $('.shift-incoming').innerHTML = books(13);
    $('.shift-crates').innerHTML = boxNames.map(() => '<div class="shift-crate">' + books(boxSize) + '</div>').join('');
    $('.shift-flying').innerHTML = books(8, 'shift-air-book');
    makeShelves();
    makeCrew();
    audience.innerHTML = options(audienceLabels);
    restoreShift();
    enableSorting();

    position.addEventListener('input', drawPlan);
    rolesDesk.addEventListener('change', drawShift);
    audience.addEventListener('change', drawShift);
    timeline.addEventListener('input', () => {
      playing = false;
      frame = Number(timeline.value);
      drawScene();
      scheduleScene();
    });
    play.addEventListener('click', () => {
      playing = !playing;
      if (playing && frame === frames.length - 1) frame = 0;
      drawScene();
      scheduleScene();
    });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      scheduleScene();
    }, { threshold: .4 }).observe(theater);
    document.addEventListener('visibilitychange', scheduleScene);
    motion.addEventListener('change', () => {
      if (motion.matches) playing = false;
      drawScene();
      scheduleScene();
    });

    const footer = $('.lab-footer');
    const pending = Lab.subject?.all?.find(topic => topic.id === 'volunteer-shift');
    if (!Lab.topic && pending) {
      Lab.topic = pending;
      $('.lab-nav .crumb').insertAdjacentHTML('beforeend', '<span class="t" aria-current="page">/ <span data-zh="' +
        pending.zh + '">' + pending.en + '</span></span>');
      footer.insertAdjacentHTML('afterbegin', '<div class="pn"><a class="card prev" data-lab-link href="../index.html#labor"><b data-zh="' +
        Lab.UI.all.zh + '">' + Lab.UI.all.en + '</b></a></div>');
    }

    const quizRoot = $('#shift-quiz');
    Lab.quiz(quizRoot, quiz, { count: quiz.length });
    $('.feedback', quizRoot).setAttribute('aria-describedby', 'shift-quiz-explanation');
    $('.explain', quizRoot).id = 'shift-quiz-explanation';
    quizRoot.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      Lab.stopSpeech();
      const target = $(button.classList.contains('qnext') ? '.qtext' : '.feedback', quizRoot);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      const rect = target.getBoundingClientRect();
      if (rect.top < 74 || rect.bottom > innerHeight - 50) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    $('#quiz-listen').onclick = () => readVisible(quizRoot, '.qtext small, .qtext, .opt, .feedback, .explain, .qnext');
    document.querySelectorAll('[data-shift-read]').forEach(button => {
      button.addEventListener('click', () => {
        Lab.stopSpeech();
        readVisible($(button.dataset.shiftRead), 'h3, h4, label, select, p, li, dt, dd, output');
      });
    });

    Lab.onLang(() => {
      photo.alt = L(photoAlt);
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', T.voice]]) {
        const button = $(selector);
        if (button) {
          button.title = L(label);
          button.setAttribute('aria-label', L(label));
        }
      }
      document.querySelectorAll('.lab-lang button').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      });
      $(':scope > p', footer).textContent = L(T.curriculum);
      drawScene();
      drawPlan();
      drawShift();
      window.LabPinyin?.refresh();
    });
    Lab.applyLang();
    document.documentElement.classList.remove('shift-booting');
    scheduleScene();
  });
})();
