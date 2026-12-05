(() => {
  'use strict';

  const speech = [];
  const pair = (en, zh) => ({ en, zh });
  const text = (en, zh) => {
    speech.push([en, 'en'], [zh, 'zh']);
    return pair(en, zh);
  };
  const T = {
    steps: [text('Brief', '听需求'), text('Set up', '布置'), text('Sort', '分拣'), text('Adapt', '调整'), text('Hand off', '交接')],
    desk: text('Dispatch desk', '值班台'),
    intro: text('The library opens soon', '图书馆快开门了'),
    ask: text('You have four volunteers and two boxes. Before the first donor arrives, what will you ask the library staff?', '你有四名志愿者和两个纸箱。第一位捐赠者到来之前，你会先问馆员什么？'),
    briefOptions: [
      text('Which books does the reading corner need? Which can we take?', '阅读角缺什么书？我们可以收哪些书？'),
      text('Can we fill every box, whatever comes in?', '不管收到什么书，都把箱子装满，可以吗？'),
      text('Can we count each volunteer’s hours and leave it at that?', '只登记每个人的志愿服务时长，可以吗？')
    ],
    briefHints: [
      text('A full box only helps if its books fit the reading corner’s needs. Confirm the rules with staff.', '箱里装的书适合阅读角，装满才有用。先和馆员确认接收要求。'),
      text('Hours show effort. Ask what books the library can actually use.', '服务时长记录的是投入。先问图书馆用得上哪些书。')
    ],
    brief: text('Note from library staff', '馆员留言'),
    need: text('Aim for at least 14 clean, complete books for readers ages 8–12.', '争取为 8 至 12 岁的读者收集至少 14 本干净、完整的图书。'),
    reviewRule: text('Set aside books for other ages for staff to review.', '给其他年龄段读者看的书先放在一旁，由馆员确认。'),
    returnRule: text('Check condition first. Return books with missing or loose pages and workbooks with writing in them.', '先检查图书状况。缺页或掉页的书，以及写过的练习册，都退还给捐赠者。'),
    supplies: text('The two labeled boxes each hold up to 8 books. Keep suitable books on the holding shelf until they can be packed.', '两个带标签的纸箱每箱最多装 8 本。符合要求但来不及装箱的书先放在暂存架上。'),
    setup: text('Keep the route open', '把通道留出来'),
    setupPrompt: text('Where should the welcome table and donation boxes go? Everyone should be able to reach the desk, including people using mobility aids.', '接待桌和捐赠箱应该摆在哪儿？包括使用轮椅等辅助设备的人在内，大家都应该能顺利到达接待处。'),
    door: text('Put the table and boxes across the entry route', '把桌子和纸箱摆在入口通道上'),
    side: text('Put the table and boxes beside the clear route', '把桌子和纸箱摆在通道旁，留出通行空间'),
    entry: text('Entry route', '入口通道'),
    table: text('Intake', '接待处'),
    blocked: text('That setup blocks the entry. Move the table and boxes to the side so people can reach the desk.', '这样摆会挡住入口。把桌子和纸箱移到通道旁，让大家能顺利到达接待处。'),
    floorOpen: text('Entry route clear', '入口通道畅通'),
    first: text('First delivery', '第一批捐赠已到'),
    firstPrompt: text('The entry route is clear. Assign roles and decide where each batch should go. You can adjust roles until the round starts.', '入口通道已经留出来了。请安排分工，再决定每批书送到哪里。本轮开始前，仍可调整分工。'),
    late: text('The late delivery is here', '晚到的捐赠已送达'),
    latePrompt: text('Alex has to leave just as a late delivery arrives. Pickup is still on schedule. Check the new books and make sure the three remaining volunteers cover all three jobs.', '晚到的图书刚送来，亚历克斯却得先走。取书时间不变。请检查新到的图书，并确保留下的三位志愿者能负责三个岗位。'),
    roles: text('Assign roles', '安排分工'),
    rolesGuide: text('The greeter receives donations. The sorter checks books. Packers box suitable books and count what is ready. Keep all three jobs covered.', '接待员接收捐赠，分拣员检查图书，装箱员把符合要求的书装箱并清点数量。三个岗位都要有人负责。'),
    roleNames: [text('Choose a role', '选择岗位'), text('Welcome', '接待'), text('Sort', '分拣'), text('Pack', '装箱')],
    missingRoles: text('Assign everyone and cover all three jobs before running the round.', '请先给每个人安排岗位，确保接待、分拣、装箱都有志愿者负责。'),
    capacityRule: text('Each packer can box up to 6 books per round.', '每位装箱员每轮最多装 6 本书。'),
    sort: text('Route the donations', '给捐赠图书选去处'),
    tryRoute: text('Try another destination.', '再选一个去处。'),
    routed: text('Correct destination.', '去处选对了。'),
    routes: {
      ready: text('Send to packing', '送去装箱'),
      review: text('Hold for staff', '留给馆员确认'),
      return: text('Return to donor', '退还给捐赠者')
    },
    allRouted: text('Each batch has a destination. Run the round to see how many suitable books the team can pack.', '每批书的去处都已确定。开始本轮工作，看看队员能装箱多少本符合要求的书。'),
    run: text('Run the round', '开始本轮工作'),
    boxes: text('Pickup boxes', '待取纸箱'),
    boxNames: [text('Box A', 'A 箱'), text('Box B', 'B 箱')],
    ready: text('Packed for pickup', '已装箱待取'),
    wait: text('Suitable, still waiting', '符合要求，尚未装箱'),
    review: text('Held for staff', '留给馆员确认'),
    return: text('Returned to donors', '已退还给捐赠者'),
    received: text('Received at the desk', '接待处收到的图书'),
    tally: text('Shift tally', '图书清点表'),
    handoff: text('Prepare the handoff', '准备交接'),
    compare: text('Check that every book is accounted for. The library needs the actual packed count and what remains.', '核对每本书的去处。馆员需要知道实际装箱多少，还有哪些待处理。'),
    privacy: text('A volunteer asks what to put in a public update. What do you share?', '一位志愿者想发一条公开消息。你会分享什么？'),
    shareOptions: [
      text('Post the donor sign-in sheet with the count.', '把捐赠者签到表和数量一起发出去。'),
      text('Share the totals and next step without names or photos of people.', '分享总数和下一步安排，不公开姓名或人物照片。'),
      text('Photograph everyone at the desk and post it without asking.', '给接待处的所有人拍照，直接发出去。')
    ],
    privacyHint: text('Names and identifiable photos are unnecessary for this update. A count and next step are enough.', '这条消息用不上姓名，也不需要能认出身份的照片。写清数量和下一步就够了。'),
    note: text('Choose an improvement for next time', '为下次值班选一项改进'),
    feedbackFull: text('Library staff: The boxes are ready. Next time, could we get an update before a delivery arrives late?', '馆员说：纸箱已经准备好了。下次送书晚到，能不能提前告诉我们一声？'),
    feedbackPartial: text('Library staff: Four suitable books are still waiting even though the boxes have room. Can you give the first round more packing capacity?', '馆员说：纸箱还有空位，却有 4 本符合要求的书没装箱。第一轮能不能提高装箱能力？'),
    noteOptions: [
      text('Ask donors to tell the library desk if a delivery is running late.', '请捐赠者在预计会晚到时，提前通知图书馆接待处。'),
      text('Keep every job covered and assign two packers in the first round.', '三个岗位都留人，第一轮安排两人装箱。'),
      text('Ask everyone to record more volunteer hours.', '请每个人多登记一些志愿服务时长。')
    ],
    noteHint: text('Look back at what staff asked for and choose a change that addresses it.', '再看看馆员提出的问题，选择能解决这个问题的办法。'),
    receipt: text('Shift handed over', '交接完成'),
    nextTime: text('Note for the next shift', '下次值班的改进建议'),
    effect: text('To check the effect of this shift, ask later whether the new books filled the reading corner’s needs.', '要了解这次服务的效果，可以之后再问馆员：这批书有没有补上阅读角缺少的书？'),
    retry: text('Replay both deliveries', '重玩两轮捐赠活动'),
    quiz: text('Try the quiz ↓', '做小测验 ↓'),
    curriculum: text('China’s labor curriculum · Stage 4 · Community service and volunteering', '义务教育劳动课程标准 · 第四学段 · 公益劳动与志愿服务')
  };

  const crew = [text('Maya', '玛雅'), text('Lin', '小林'), text('Sam', '山姆'), text('Alex', '亚历克斯')];
  const waves = [
    [
      { title: text('Comics', '漫画书'), count: 6, art: 'gold', route: 'ready', detail: text('For ages 8–12. Clean, with all pages attached.', '适合 8 至 12 岁阅读，书页干净，没有缺页或掉页。'), why: text('The comics are intact and fit the age range, so they can go to packing.', '这批漫画书完好无缺，也适合目标年龄段，可以送去装箱。') },
      { title: text('Adventure books', '冒险故事书'), count: 4, art: 'teal', route: 'ready', detail: text('For ages 8–12. Clean and complete.', '适合 8 至 12 岁阅读，干净完整。'), why: text('The adventure books meet the library’s age and condition rules.', '这批冒险故事书符合馆员对阅读年龄和图书状况的要求。') },
      { title: text('Used workbooks', '做过的练习册'), count: 3, art: 'plum', route: 'return', detail: text('For ages 8–12. The exercises have already been filled in.', '适合 8 至 12 岁使用，里面的题已经做过了。'), why: text('Staff asked you to return workbooks with writing in them.', '馆员说过，做过的练习册要退还。') }
    ],
    [
      { title: text('Bilingual stories', '双语故事书'), count: 6, art: 'teal', route: 'ready', detail: text('For ages 8–12. Clean and complete.', '适合 8 至 12 岁阅读，干净完整。'), why: text('The bilingual stories fit the reading corner’s needs and can go to packing.', '这批双语故事书符合阅读角的需求，可以送去装箱。') },
      { title: text('Storybooks with loose pages', '有掉页的故事书'), count: 2, art: 'plum', route: 'return', detail: text('For ages 8–12. Several pages have come loose.', '适合 8 至 12 岁阅读，有几页已经脱落。'), why: text('Return the storybooks with loose pages under this drive’s condition rules.', '按本次活动的接收要求，掉页的故事书要退还给捐赠者。') },
      { title: text('Preschool picture books', '学龄前儿童绘本'), count: 2, art: 'gold', route: 'review', detail: text('For ages 3–5. Clean and complete.', '适合 3 至 5 岁阅读，干净完整。'), why: text('The preschool picture books are in good condition. Staff can decide whether to use them elsewhere.', '这批学龄前儿童绘本很完好，可以请馆员看看别处是否用得上。') }
    ]
  ];

  const values = (numbers, format) => new Map(numbers.map(n => {
    const [en, zh] = format(n);
    return [n, text(en, zh)];
  }));
  const items = values([2, 3, 4, 6], n => [`${n} books`, `${n} 本`]);
  const capacity = values([0, 6, 12, 18, 24], n => [`Packing capacity this round: ${n} books.`, `本轮最多可装 ${n} 本。`]);
  const boxFill = values([0, 2, 4, 6, 8], n => [`${n} of 8 books`, `已装 ${n} 本，最多 8 本`]);
  const warmup = new Map([
    [6, text('First round packed 6 books. Four suitable books are still waiting on the shelf.', '第一轮装了 6 本，暂存架上还有 4 本符合要求的书待装。')],
    [10, text('The first round packed all 10 suitable books.', '第一轮把符合要求的 10 本书都装好了。')]
  ]);
  const tallyNumbers = values([0, 2, 4, 5, 6, 10, 12, 13, 16, 23], n => [String(n), String(n)]);
  const outcome = new Map([
    [12, text('12 books are ready, two short of the target of 14. Four suitable books still need packing.', '有 12 本书可以交接，离 14 本的目标还差 2 本。另有 4 本符合要求的书待装。')],
    [16, text('16 books are ready. Both boxes are full, and the library’s target of at least 14 is met.', '有 16 本书可以交接。两个纸箱都装满了，达到了馆员提出的至少 14 本的目标。')]
  ]);

  const list = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    list(pair('A neighborhood center asks for a book drive. What should you confirm first?', '社区活动中心想办图书捐赠活动。你应该先确认什么？'), [pair('The books the center needs and can accept', '活动中心需要哪些书、能收哪些书'), pair('Which volunteer can bring the biggest box', '哪位志愿者能带来最大的纸箱'), pair('The photo to post when it is over', '活动结束后要发哪张照片')], 0, pair('Ask the partner what readers need and what the center can use. That answer shapes the rest of the drive.', '先向合作方了解读者的需要，以及中心用得上哪些书。接下来的安排都要参考这个答案。')),
    list(pair('Which handoff helps a packer do their job?', '怎样交接才能帮装箱员顺利完成工作？'), [pair('The welcome volunteer gives the packer every donation.', '接待员把所有捐赠品都交给装箱员。'), pair('The sorter sends checked books to packing and marks the rest for staff or return.', '分拣员把检查合格的书送去装箱，其余的标明由馆员确认或退还。'), pair('The packer seals the boxes before anyone checks the books.', '还没检查图书，装箱员就把纸箱封好了。')], 1, pair('A clear handoff tells the next person which books are ready and where the other books go.', '交接要说清哪些书已经检查合格，其他书应该送到哪里。')),
    list(pair('A delivery shows up just as a volunteer has to leave. What should the remaining team do?', '捐赠刚送到，一位志愿者却得先走。留下的队员应该怎么做？'), [pair('Skip checking the new books to catch up.', '跳过检查，赶快把新送来的书装箱。'), pair('Ask donors to wait in the doorway while everyone packs.', '全员装箱，请捐赠者在门口等。'), pair('Review who is available, cover essential roles, and tell staff what may need to wait.', '盘点人手，保证关键岗位有人，并告诉馆员哪些工作可能来不及完成。')], 2, pair('Plan around the time and people you actually have while keeping the library’s rules and the route clear.', '按实际人手和时间重新分工，同时遵守接收要求，保持通道畅通。')),
    list(pair('Which table location helps more people take part?', '把接待桌摆在哪里，能让更多人顺利参与？'), [pair('Alongside a clear route, with signs people can find', '摆在畅通的通道旁，标识清楚'), pair('Across the entry route so nobody misses it', '横在入口通道上，让谁都能看见'), pair('Behind the storage boxes so supplies are close', '摆在储物箱后方，方便拿物资')], 0, pair('A clear route and visible signs help people reach the service desk on their own.', '通道畅通、标识清楚，大家就更容易自己找到并到达接待处。')),
    list(pair('You have room for 16 books. Twelve are packed, four are checked and waiting, and two are set aside for staff. What is the packed count?', '纸箱能装 16 本。目前装了 12 本，4 本已检查、等装箱，还有 2 本等馆员确认。已装箱的数量是多少？'), [pair('18', '18 本'), pair('12', '12 本'), pair('16', '16 本')], 1, pair('Count the books actually in boxes. Record checked books still waiting and books for staff separately.', '只数真正装进纸箱的书。检查合格但还没装箱的，以及等馆员确认的，都要另记。')),
    list(pair('Someone wants to post a photo that shows children’s faces. What should the volunteer do?', '有人想发布一张能看清儿童面孔的照片。志愿者应该怎么做？'), [pair('Post it if the children’s names are missing.', '只要没写孩子的姓名，就可以发。'), pair('Assume that attending counts as permission.', '到场就视为同意发布。'), pair('Ask staff to handle permission under the organization’s rules, or share a count instead.', '请工作人员按机构规定征求同意，也可以只分享活动总数。')], 2, pair('A face can identify someone. Permission matters, and a useful update can often be made with totals alone.', '脸也能让人认出身份。发布前要征得同意，很多时候只报告总数就能说明情况。')),
    list(pair('Which observation best shows a result for readers?', '哪项观察最能说明这次服务对读者产生了实际效果？'), [pair('Library staff report that readers are borrowing books that used to be missing from the corner.', '馆员反馈，读者开始借阅阅读角原先缺少的那类书。'), pair('The volunteers spent eight hours in total.', '志愿者共投入了八个小时。'), pair('The team printed two new box labels.', '团队新打印了两张纸箱标签。')], 0, pair('Hours measure effort, and labels are something the team made. Staff feedback about borrowing shows what changed for readers.', '时长记录投入，标签是完成的物品。馆员反馈的借阅情况反映了读者实际得到的帮助。')),
    list(pair('Staff say donations often arrive after the packing team leaves. What response best uses that feedback?', '馆员说，捐赠经常在装箱员离开后才送来。哪种调整最能回应这个反馈？'), [pair('Collect more kinds of donations.', '增加捐赠品的种类。'), pair('Confirm delivery windows with staff and plan backup packing coverage.', '和馆员确认送书时间段，安排能接替装箱的人。'), pair('Count late donations as already packed.', '把晚到的捐赠提前记成已装箱。')], 1, pair('The problem is a timing mismatch. Coordinating the schedule and a backup addresses it directly.', '问题出在时间没对上。对好送书和装箱的时间，再安排替补，就能直接解决这个问题。'))
  ];

  const { $, L } = Lab;
  const roleIds = ['', 'welcome', 'sort', 'pack'];
  const mark = { ready: '↘', review: '◇', return: '↩' };
  const stage = $('#shift-stage');
  const status = $('#shift-status');
  const board = $('#shift-board');
  const progress = $('#shift-progress');
  const emptyTally = () => ({ ready: 0, wait: 0, review: 0, return: 0, received: 0 });
  const initialDelivery = () => ({ wave: 0, routed: 0, roles: crew.map(() => ''), counts: emptyTally(), privateReport: false, note: null });
  let shift = { step: 0, ...initialDelivery() };
  let message = null;

  const btn = (action, label, value, classes = 'shift-option') => `<button type="button" class="${classes}" data-action="${action}" data-value="${value}">${L(label)}</button>`;
  const choices = (action, options) => `<div class="opts shift-choices">${options.map((label, i) => btn(action, label, i)).join('')}</div>`;
  const heading = label => `<h3 id="shift-step-title" tabindex="-1">${L(label)}</h3>`;
  const count = n => L(tallyNumbers.get(n)) || n;

  function drawFeedback() {
    const roleError = message?.detail === T.missingRoles;
    const feedback = $('.shift-feedback', stage);
    if (feedback) {
      const body = !roleError && message ? L(message.detail) : '';
      feedback.classList.toggle('is-correct', message?.lead === T.routed);
      $('strong', feedback).textContent = body && message.lead ? L(message.lead) : '';
      $('span', feedback).textContent = body;
    }
    const roleNotice = $('#shift-role-error');
    if (roleNotice) roleNotice.textContent = roleError ? L(T.missingRoles) : '';
    const announcement = message ? [message.lead, message.detail].filter(Boolean).map(L).join(' ') : '';
    if (status.textContent !== announcement) status.textContent = announcement;
    return roleError ? roleNotice : feedback;
  }

  function showFeedback(detail, lead, reveal = true) {
    message = detail ? { detail, lead } : null;
    const feedback = drawFeedback();
    if (detail && reveal && feedback) {
      const rect = feedback.getBoundingClientRect();
      if (rect.top < 65 || rect.bottom > innerHeight - 8) feedback.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  const feedbackSlot = '<p class="shift-feedback"><strong></strong> <span></span></p>';

  function briefContents() {
    return `<p class="shift-target">${L(T.need)}</p><ul><li>${L(T.returnRule)}</li><li>${L(T.reviewRule)}</li><li>${L(T.supplies)}</li></ul>`;
  }

  function mobileBrief(open = false) {
    return `<details class="shift-brief-mobile"${open ? ' open' : ''}><summary>${L(T.brief)}</summary>${briefContents()}</details>`;
  }

  function drawBoard() {
    const { counts, step } = shift;
    board.innerHTML = step === 0 ? `<div class="shift-sealed">
      <div class="shift-envelope" aria-hidden="true"><span></span></div><h3>${L(T.brief)}</h3>
    </div>` : `<div class="shift-brief"><h3>${L(T.brief)}</h3>${briefContents()}</div>
      ${step >= 2 ? `<div class="shift-boxes"><h3>${L(T.boxes)}</h3>
        <p class="shift-clear"><span aria-hidden="true">✓</span> ${L(T.floorOpen)}</p>
        <div class="shift-cartons">${T.boxNames.map((name, i) => {
          const n = Math.min(8, Math.max(0, counts.ready - i * 8));
          return `<div class="shift-carton"><p>${L(name)}</p><div class="shift-slots" aria-hidden="true">${Array.from({ length: 8 }, (_, j) => `<i${j < n ? ' class="filled"' : ''}></i>`).join('')}</div><p class="shift-box-fill lab-readout">${L(boxFill.get(n))}</p></div>`;
        }).join('')}</div>
      </div>` : ''}`;
  }

  function drawProgress() {
    progress.innerHTML = T.steps.map((label, index) => `<li class="${index < shift.step ? 'past' : ''}"${index === shift.step ? ' aria-current="step"' : ''}><span aria-hidden="true">${index < shift.step ? '✓' : index + 1}</span>${L(label)}</li>`).join('');
  }

  function setup(briefOpen = true) {
    return `${heading(T.setup)}${mobileBrief(briefOpen)}<p>${L(T.setupPrompt)}</p><div class="opts shift-maps">
      ${[T.door, T.side].map((label, i) => `<button type="button" data-action="table" data-value="${i}" class="shift-map ${i ? 'side' : 'door'}">
        <span class="shift-room" aria-hidden="true"><span class="shift-path"><span>↑</span> ${L(T.entry)}</span><span class="shift-table">${L(T.table)}<i></i></span></span>
        <span class="shift-map-caption">${L(label)}</span>
      </button>`).join('')}</div>${feedbackSlot}`;
  }

  function currentCapacity() {
    return shift.roles.filter(r => r === 'pack').length * 6;
  }

  function drawSort() {
    const batch = waves[shift.wave][shift.routed];
    const queue = $('#shift-sort');
    queue.innerHTML = `<h4 id="shift-sort-title" tabindex="-1">${L(T.sort)}</h4>
      <ul class="shift-queue">${waves[shift.wave].map((b, i) => `<li class="${i === shift.routed ? 'active' : ''}"${i === shift.routed ? ' aria-current="true"' : ''}><span>${L(b.title)}</span><span>${i < shift.routed ? L(T.routes[b.route]) : L(items.get(b.count))}</span></li>`).join('')}</ul>
      ${batch ? `<div class="shift-batch ${batch.art}">
        <i class="shift-book" aria-hidden="true"></i><div><h4 id="shift-batch-title" tabindex="-1">${L(batch.title)}</h4><p>${L(batch.detail)}</p></div>
      </div>${feedbackSlot}<div class="opts shift-routes">${Object.entries(T.routes).map(([id, label]) => `<button type="button" class="shift-route" data-action="route" data-value="${id}"><span aria-hidden="true">${mark[id]}</span>${L(label)}</button>`).join('')}</div>` : `${feedbackSlot}<p class="shift-routed">${L(T.allRouted)}</p>${btn('run', T.run, '', 'shift-primary')}`}`;
  }

  function work(briefOpen) {
    return `${heading(shift.wave ? T.late : T.first)}<p>${L(shift.wave ? T.latePrompt : T.firstPrompt)}</p>${mobileBrief(briefOpen)}
      ${shift.wave ? `<p class="shift-notice">${L(warmup.get(shift.counts.ready))}</p>` : ''}
      <div class="shift-crew"><h4>${L(T.roles)}</h4><p>${L(T.rolesGuide)}</p><div class="shift-roles">
        ${crew.slice(0, shift.roles.length).map((name, i) => `<label><span>${L(name)}</span><select data-role="${i}">${roleIds.map((role, j) => `<option value="${role}"${role === shift.roles[i] ? ' selected' : ''}>${L(T.roleNames[j])}</option>`).join('')}</select></label>`).join('')}
      </div><p class="shift-capacity"><span>${L(T.capacityRule)}</span><output id="shift-capacity" class="lab-readout">${L(capacity.get(currentCapacity()))}</output></p>
      <p id="shift-role-error" class="shift-role-error"></p></div>
      <div id="shift-sort" class="shift-sort"></div>`;
  }

  function handoff() {
    const { counts, privateReport, note } = shift;
    const complete = note !== null;
    const feedback = counts.wait ? T.feedbackPartial : T.feedbackFull;
    return `${heading(complete ? T.receipt : T.handoff)}<p class="shift-notice">${L(outcome.get(counts.ready))}</p>${complete ? '' : `<p>${L(T.compare)}</p>`}
      <div class="shift-ledger"><h4>${L(T.tally)}</h4><dl>${Object.entries(counts).map(([key, n]) => `<div><dt>${L(T[key])}</dt><dd class="lab-readout">${count(n)}</dd></div>`).join('')}</dl></div>
      ${complete ? `<h4>${L(T.nextTime)}</h4><p>${L(T.noteOptions[note])}</p><p>${L(T.effect)}</p>
        <div class="btnrow">${btn('retry', T.retry, '', 'shift-primary')}<a class="shift-secondary" href="#knowledge-check">${L(T.quiz)}</a></div>` : privateReport ?
        `<p class="shift-partner">${L(feedback)}</p><h4>${L(T.note)}</h4>${choices('note', T.noteOptions)}${feedbackSlot}` :
        `<h4>${L(T.privacy)}</h4>${choices('privacy', T.shareOptions)}${feedbackSlot}`}`;
  }

  function render(briefOpen) {
    drawProgress();
    drawBoard();
    stage.innerHTML = [() => `${heading(T.intro)}<p>${L(T.ask)}</p>${choices('brief', T.briefOptions)}${feedbackSlot}`, setup, work, work, handoff][shift.step](briefOpen);
    if (shift.step === 2 || shift.step === 3) drawSort();
    drawFeedback();
    if (message?.detail === T.missingRoles) markInvalidRole();
  }

  function focus(target) {
    target.focus({ preventScroll: true });
    const rect = target.getBoundingClientRect();
    if (rect.top < 74 || rect.bottom > innerHeight - 50) target.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function refresh(nextStep = shift.step) {
    shift.step = nextStep;
    message = null;
    status.textContent = '';
    render();
    focus($('#shift-step-title'));
  }

  function markInvalidRole() {
    const blank = shift.roles.indexOf('');
    const i = blank >= 0 ? blank : shift.roles.findIndex((role, index) => shift.roles.indexOf(role) < index);
    const select = $(`[data-role="${i}"]`, stage);
    select.setAttribute('aria-invalid', 'true');
    select.setAttribute('aria-describedby', 'shift-role-error');
    return select;
  }

  function run() {
    if (!roleIds.slice(1).every(role => shift.roles.includes(role)) || shift.roles.includes('')) {
      showFeedback(T.missingRoles, null, false);
      focus(markInvalidRole());
      return;
    }
    const { counts, wave } = shift;
    for (const b of waves[wave]) {
      counts[b.route === 'ready' ? 'wait' : b.route] += b.count;
      counts.received += b.count;
    }
    const packed = Math.min(counts.wait, currentCapacity(), 16 - counts.ready);
    counts.ready += packed;
    counts.wait -= packed;
    if (wave === 0) {
      shift.wave = 1;
      shift.roles.pop();
      shift.routed = 0;
      refresh(3);
    } else refresh(4);
  }

  stage.addEventListener('change', e => {
    if (!e.target.matches('select[data-role]')) return;
    shift.roles[Number(e.target.dataset.role)] = e.target.value;
    $('#shift-capacity').textContent = L(capacity.get(currentCapacity()));
    const invalid = $('[aria-invalid]', stage);
    invalid?.removeAttribute('aria-invalid');
    invalid?.removeAttribute('aria-describedby');
    showFeedback();
  });

  stage.addEventListener('click', e => {
    const button = e.target.closest('button[data-action]');
    if (!button) return;
    Lab.stopSpeech();
    const { action, value } = button.dataset;
    const selection = Number(value);
    switch (action) {
      case 'brief': if (selection === 0) refresh(1); else showFeedback(T.briefHints[selection - 1]); break;
      case 'table': if (selection === 1) refresh(2); else showFeedback(T.blocked); break;
      case 'route': {
        const batch = waves[shift.wave][shift.routed];
        if (value === batch.route) {
          shift.routed += 1;
          drawSort();
          focus($(shift.routed === waves[shift.wave].length ? '#shift-sort-title' : '#shift-batch-title'));
          showFeedback(batch.why, T.routed, false);
        } else showFeedback(batch.why, T.tryRoute);
        break;
      }
      case 'run': run(); break;
      case 'privacy':
        if (selection === 1) { shift.privateReport = true; refresh(); }
        else showFeedback(T.privacyHint);
        break;
      case 'note':
        if (selection === (shift.counts.wait ? 1 : 0)) { shift.note = selection; refresh(); }
        else showFeedback(T.noteHint);
        break;
      case 'retry': shift = { step: 2, ...initialDelivery() }; refresh(); break;
    }
  });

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
  const photo = $('.shift-cover-photo img');
  const alt = text(photo.alt, photo.dataset.shiftAltZh);
  const voiceLabel = text('Read-aloud voice', '朗读声音');
  Lab.readAll(() => [
    ...Array.from(document.querySelectorAll('[data-zh]')).flatMap(el => [[el.dataset.en ?? el.textContent, 'en'], [el.dataset.zh, 'zh']]),
    ...speech
  ]);
  if (Lab.collectAll) {
    if (Lab.registerPool) Lab.registerPool(quizSpeech);
    else Lab.readAll(() => quizSpeech);
  }

  function readVisible(root, selector) {
    const clips = Array.from(root.querySelectorAll(selector)).filter(el =>
      el.getClientRects().length && (el.matches('summary') || !el.closest('details:not([open])'))
    ).map(el => {
      if (el.matches('select')) return el.selectedOptions[0].textContent;
      const copy = el.cloneNode(true);
      copy.querySelectorAll('rt, rp, small, [aria-hidden="true"]').forEach(child => child.remove());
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

  Lab.ready(() => {
    // The catalog filters out coming-soon topics before the shared navigation is built.
    const footer = $('.lab-footer');
    const pending = Lab.subject?.all?.find(topic => topic.id === 'volunteer-shift');
    if (!Lab.topic && pending) {
      Lab.topic = pending;
      $('.lab-nav .crumb').insertAdjacentHTML('beforeend', `<span class="t" aria-current="page">/ <span data-zh="${pending.zh}">${pending.en}</span></span>`);
      footer.insertAdjacentHTML('afterbegin', `<div class="pn"><a class="card prev" data-lab-link href="../index.html#labor"><b data-zh="${Lab.UI.all.zh}">${Lab.UI.all.en}</b></a></div>`);
      Lab.applyLang();
    }
    const quizRoot = $('#shift-quiz');
    Lab.quiz(quizRoot, quiz, { count: quiz.length });
    $('.feedback', quizRoot).setAttribute('aria-describedby', 'shift-quiz-explanation');
    $('.explain', quizRoot).id = 'shift-quiz-explanation';
    quizRoot.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      Lab.stopSpeech();
      const target = $(button.classList.contains('qnext') ? '.qtext' : '.feedback', quizRoot);
      target.tabIndex = -1;
      focus(target);
    });
    $('#quiz-listen').onclick = () => readVisible(quizRoot, '.qtext small, .qtext, .opt, .feedback, .explain, .qnext');
    $('#shift-listen').onclick = () => readVisible($('.shift-desk'), [
      'h3, h4, #shift-stage > p:not(.shift-feedback), .shift-brief p, .shift-brief li, .shift-brief-mobile summary, .shift-brief-mobile p, .shift-brief-mobile li',
      '.shift-crew > p:not(.shift-capacity), .shift-roles label > span, .shift-roles select, .shift-capacity span, .shift-capacity output',
      '.shift-queue span, .shift-batch p, .shift-routed, .shift-ledger dt, .shift-ledger dd, .shift-carton p, .shift-clear',
      '.shift-option, .shift-map-caption, .shift-route, .shift-feedback strong, .shift-feedback span, .shift-primary, .shift-secondary'
    ].join(','));
    const thumbnail = $('.shift-video-frame img');
    const hideThumbnail = () => { thumbnail.hidden = true; };
    thumbnail.addEventListener('error', hideThumbnail, { once: true });
    if (thumbnail.complete && !thumbnail.naturalWidth) hideThumbnail();
    Lab.onLang(() => {
      photo.alt = L(alt);
      progress.setAttribute('aria-label', L(T.desk));
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', voiceLabel]]) {
        const button = $(selector);
        button.title = L(label);
        button.setAttribute('aria-label', L(label));
      }
      document.querySelectorAll('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      $(':scope > p', footer).textContent = L(T.curriculum);
      render($('.shift-brief-mobile', stage)?.open);
    });
  });
})();
