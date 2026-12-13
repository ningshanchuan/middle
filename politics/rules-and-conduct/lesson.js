(function () {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const choice = (label, outcome, scores) => ({ label, outcome, scores });
  const measures = [
    pair('Order', '秩序'),
    pair('Fairness', '公平'),
    pair('Trust', '信任')
  ];
  const scenes = [
    {
      tab: pair('Queue', '借阅队伍'),
      title: pair('Where should the checkout line go?', '借书的队伍排在哪里？'),
      story: pair('Five visitors are waiting to check out books. Another reader needs to get past them.', '五位读者正在排队借书。还有一位读者要从这里经过。'),
      control: pair('Guide the checkout line', '调整借阅队伍'),
      settings: [pair('No markings', '不设标识'), pair('Desk sign', '服务台提示牌'), pair('Marked lane', '地面排队线')],
      hint: pair('Try the desk sign and watch where readers stand.', '试试只设提示牌，留意读者会站在哪里。'),
      labels: [pair('Checkout', '借阅台'), pair('Bookshelves', '书架'), pair('Walkway', '过道')],
      caption: pair('Follow the wheelchair user along the dashed walkway.', '沿虚线过道，留意使用轮椅的读者怎样通行。'),
      model: pair('Mark one place to join the line, beside the aisle. Five readers can wait in order. The sixth can pass without waiting to borrow a book.', '把排队起点标在过道旁。五位借书的读者能按顺序等候。第六位读者可以直接通过。'),
      transfer: pair('A school cafeteria can mark its lunch line the same way so students can wait for food and others can walk past.', '学校食堂也可以标出排队的位置，让买饭的人有地方等候，其他人能从一旁走过。'),
      order: [0, 2, 1],
      options: [
        choice(pair('Serve whoever reaches the desk first.', '谁先挤到服务台，就先给谁办理。'), pair('Readers crowd the desk. Turns are unclear and the aisle stays blocked.', '读者挤到服务台前。排队的先后不清楚，过道也还是堵着。'), [0, 0, 0]),
        choice(pair('Mark a line beside the aisle.', '在过道旁标出排队区。'), pair('Readers know where to wait. Staff can serve them in order while others pass.', '读者知道在哪里排队。工作人员能按顺序办理，其他人也能从一旁通过。'), [2, 2, 2]),
        choice(pair('Put a “Wait your turn” sign at the desk.', '在服务台摆出“请按顺序等候”的提示牌。'), pair('The sign tells visitors to wait. They still have to work out where the line begins.', '提示牌告诉读者要排队。读者还得自己弄清队伍从哪里开始。'), [1, 1, 1])
      ]
    },
    {
      tab: pair('Study spaces', '阅读区'),
      title: pair('Where can groups talk?', '小组可以在哪里讨论？'),
      story: pair('A reader opens a book. At the next table, three visitors discuss a project.', '一位读者翻开书。隔壁桌的三位读者正在讨论项目。'),
      control: pair('Set up the study rooms', '调整学习空间'),
      settings: [pair('Shared room', '共用大厅'), pair('Silent floor', '全层安静'), pair('Separate spaces', '分开使用')],
      hint: pair('Slide between setups to move the discussion group.', '滑动滑块，看看讨论小组会移到哪里。'),
      labels: [pair('Help desk', '服务台'), pair('Reading table', '阅读桌'), pair('Side room', '小房间')],
      caption: pair('Watch the group and see how far its conversation carries.', '留意讨论小组的位置，再看声音传到了哪里。'),
      model: pair('Keep the reading table quiet. Give the three project partners the small room. Each activity now has a place.', '让阅读桌旁保持安静，再把小房间留给三位讨论者。两种学习活动就都有了合适的空间。'),
      transfer: pair('The library at California State University, Northridge, also has separate areas for quiet study and group work.', '加州州立大学北岭分校图书馆也把安静自习区与小组学习区分开。'),
      order: [1, 0, 2],
      options: [
        choice(pair('Require silence everywhere.', '全馆一律禁止交谈。'), pair('Readers get quiet. Group work and conversations with helpers need a place, too.', '阅读环境安静了。小组合作和与协助者交流的读者也需要合适的空间。'), [2, 0, 1]),
        choice(pair('Allow quiet talk throughout the hall.', '允许在大厅各处轻声交谈。'), pair('Groups can talk. Even soft voices carry when several tables share one room.', '小组可以交流。几桌人同处一室，即使轻声交谈，声音也会传开。'), [0, 1, 1]),
        choice(pair('Set aside the small room for groups.', '把小房间留作小组讨论区。'), pair('Readers and groups each have a space. Staff can direct visitors to either area.', '独自阅读和小组讨论各有去处。工作人员可以指引读者前往合适的区域。'), [2, 2, 2])
      ]
    },
    {
      tab: pair('Access', '通行'),
      title: pair('The step-free route', '留出无台阶通道'),
      story: pair('A display cart blocks the only step-free route. There is space for it by the wall.', '展示车挡住了唯一一条无台阶通道。墙边还有地方可以停放。'),
      control: pair('Move the display cart', '移动展示车'),
      settings: [pair('Leave it in place', '停在原地'), pair('Move on request', '有人提出再挪'), pair('Park by the wall', '停到墙边')],
      hint: pair('Slide the cart and watch how far the visitor can go.', '移动展示车，留意读者能走多远。'),
      labels: [pair('Help desk', '服务台'), pair('Display space', '展示区'), pair('Step-free path', '无台阶通道')],
      caption: pair('The dashed path shows the step-free route to the desk.', '虚线标出通往服务台的无台阶通道。'),
      model: pair('Park the cart at the wall and mark the path. The next visitor can reach the desk without waiting for help.', '把展示车停到墙边，并标出通道。下一位读者不用等待帮助，就能到达服务台。'),
      transfer: pair('Accessibility means people with different needs can use a space. San Francisco’s libraries keep aisles and ramps clear.', '无障碍环境让有不同需要的人都能使用公共空间。旧金山公共图书馆要求保持过道和坡道畅通。'),
      order: [2, 1, 0],
      options: [
        choice(pair('Move the cart and mark the route.', '移开展示车，标出通道。'), pair('Visitors can reach the desk on their own. The display is still easy to find.', '读者可以自主到达服务台，展示车也仍然容易找到。'), [2, 2, 2]),
        choice(pair('Move the cart when a visitor asks.', '有读者提出需要时，再移开展示车。'), pair('This visitor gets through. The next person still has to ask staff and wait.', '眼前这位读者能过去。下一位读者还得找工作人员，并等通道腾出来。'), [1, 1, 1]),
        choice(pair('Have visitors who cannot pass wait by the door.', '请不能通行的读者在门口等候办理。'), pair('The barrier stays. Some visitors still cannot reach the desk or browse nearby shelves.', '通道依然被挡着。有些读者还是到不了服务台，也无法浏览附近的书架。'), [0, 0, 0])
      ]
    },
    {
      tab: pair('Lost wallet', '失物'),
      title: pair('A wallet on a chair', '椅子上落了一个钱包'),
      story: pair('At 3 p.m., a reader finds a wallet on a chair beside the shelves.', '下午 3 点，一位读者在书架旁的椅子上发现了一个钱包。'),
      control: pair('What should the finder do with the wallet?', '怎么处理捡到的钱包？'),
      settings: [pair('Chair', '留在椅子上'), pair('Public post', '发到网上'), pair('Help desk', '交到服务台')],
      hint: pair('Slide the wallet between the chair and the desk.', '移动滑块，看看钱包在椅子和服务台之间的不同去向。'),
      labels: [pair('Lost and found', '失物招领'), pair('Chair by shelves', '书架旁的椅子'), pair('Public post', '公开发帖')],
      caption: pair('Watch where the wallet goes and whether staff can log it.', '留意钱包去了哪里，以及工作人员能不能登记。'),
      model: pair('Tell staff you found it by the shelves at 3 p.m. They can log it and check a claim privately.', '告诉工作人员，下午 3 点在书架旁捡到钱包。工作人员可以登记，再私下核实认领信息。'),
      transfer: pair('Tell staff exactly how you found the wallet. Keep card details private so staff can use them to spot a false claim.', '如实告诉工作人员捡到钱包的经过，把证件上的信息留给工作人员核实，免得有人冒领。'),
      order: [1, 0, 2],
      options: [
        choice(pair('Post a photo of the wallet’s contents.', '拍下钱包里的物品并发到网上。'), pair('A photo can expose personal details and help someone make a false claim.', '照片可能泄露个人信息，给别人冒领的机会。'), [0, 0, 0]),
        choice(pair('Leave the wallet on the chair.', '把钱包留在椅子上。'), pair('Anyone can pick it up. If the owner asks staff, there is no report to check.', '任何人都能拿走钱包。失主来问时，工作人员也没有记录可查。'), [1, 0, 1]),
        choice(pair('Follow the library’s lost-and-found procedure.', '按图书馆的失物招领流程处理。'), pair('Staff can log the facts privately and check a claim before returning the wallet.', '工作人员可以在保护隐私的同时登记失物，归还前再核实认领情况。'), [2, 2, 2])
      ]
    },
    {
      tab: pair('Dispute', '争执'),
      title: pair('Whose turn is it to check out books?', '该轮到谁借书？'),
      story: pair('Two readers claim the next turn. You missed who arrived first.', '两位读者都说该轮到自己。你看见他们站在队伍旁，但没看见谁先到。'),
      control: pair('Handle the dispute', '调整争执的处理方式'),
      settings: [pair('Louder voice', '声音大者先办'), pair('Guess as fact', '把猜测当事实'), pair('Hear both sides', '听取双方说法')],
      hint: pair('Slide to change who gets to speak to staff.', '滑动滑块，看看谁能向工作人员说明情况。'),
      labels: [pair('Staff desk', '服务台'), pair('Waiting area', '等候区'), pair('Checkout line', '借阅队伍')],
      caption: pair('Watch who staff hear from before deciding whose turn it is.', '留意工作人员在判断先后顺序之前听取了谁的说法。'),
      model: pair('Report who you saw and where. Say what you missed. Staff hear both visitors, then use the same rule for each.', '说清看见了谁、在哪里看见的，再说明自己没看到什么。工作人员听取双方的说法，再按同一规则处理。'),
      transfer: pair('Staff check who arrived first before deciding whose turn it is. When you feel unsafe, go to a staffed area for help.', '工作人员核实谁先到，再决定该轮到谁。感到不安全时，到有工作人员的地方求助。'),
      order: [1, 2, 0],
      options: [
        choice(pair('Report what you saw. Staff hear both sides.', '如实说明亲眼所见。工作人员听取双方说法。'), pair('Staff check the facts and apply the same procedure to both visitors.', '工作人员核实情况，按同一流程对待双方。'), [2, 2, 2]),
        choice(pair('Let the louder visitor go first.', '让声音更大的读者先办理。'), pair('The line may move briefly. Letting volume decide whose turn it is undermines trust.', '队伍也许暂时能往前走。靠嗓门决定先后，会让大家更难信任排队规则。'), [1, 0, 0]),
        choice(pair('Claim you know who arrived first.', '告诉工作人员，你知道谁先到。'), pair('A guess passed off as fact can lead to an unfair decision.', '把猜测当成事实，可能导致不公平的决定。'), [0, 0, 0])
      ]
    }
  ];

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(pair('Why does the library mark a checkout line away from the aisle?', '为什么图书馆把排队区标在过道旁边？'), [
      pair('To make more visitors use the desk at once.', '让更多读者同时到服务台办理。'),
      pair('To help people wait in order while others can pass.', '让读者有序等候，同时方便其他人通行。'),
      pair('To let staff serve their friends first.', '方便工作人员先给熟人办理。'),
      pair('To keep visitors near the door.', '让读者都待在门口。')
    ], 1, pair('A good queue makes turns predictable and keeps an aisle open for other visitors.', '好的排队规则既让读者知道先后顺序，又为其他读者留出通道。')),
    question(pair('Which example is a library rule for a particular place?', '哪一项属于图书馆这个场所的具体规定？'), [
      pair('Asking someone before helping them.', '帮助别人之前先征求对方的意见。'),
      pair('A national law on returning lost property.', '国家关于返还遗失物的法律。'),
      pair('Telling the truth when asked what happened.', '有人询问时如实说明经过。'),
      pair('A posted instruction to take calls in the lobby.', '图书馆告示要求在大厅接打电话。')
    ], 3, pair('The library sets that instruction for its own space. Asking before helping and telling the truth are examples of courtesy and integrity.', '图书馆可以为本馆空间作出这样的规定。先询问再帮忙体现礼貌，如实说明情况体现诚信。')),
    question(pair('What is the strongest reason to revise a rule?', '哪一种情况最能说明规则需要完善？'), [
      pair('A sign is hard to see, so several visitors miss the accessible route.', '标识不醒目，几位读者没找到无障碍通道。'),
      pair('Someone likes the color of the old sign.', '有人喜欢旧标识的颜色。'),
      pair('A visitor wants to skip the line.', '一位读者想插队。'),
      pair('A visitor saw a different sign at another branch.', '有读者在另一家分馆见到了不同的标识。')
    ], 0, pair('A specific, repeated barrier gives staff a reason to review the procedure. Ask the visitors what made the route hard to find.', '反复出现的具体障碍是改进规则的依据。可以问问受影响的读者，是什么让通道难以找到。')),
    question(pair('How could visitors help improve an unclear queue rule?', '读者怎样帮助改进不清楚的排队规则？'), [
      pair('Ask everyone to ignore the posted sign.', '请大家都不理会现有标识。'),
      pair('Move library furniture without asking.', '不打招呼就搬动馆内家具。'),
      pair('Show staff where people get confused and propose a trial change.', '告诉工作人员哪里容易让人弄混，并建议试行改进办法。'),
      pair('Give priority to whoever makes the most complaints.', '谁抱怨最多，就让谁优先。')
    ], 2, pair('Staff can use a specific observation to test a change. They can then check whether the new rule makes turns clearer and keeps the aisle open.', '具体的观察能帮助工作人员试行改进办法，再检查新规则能否让排队顺序更清楚、过道更畅通。')),
    question(pair('You find a wallet in the library. Which action shows integrity and protects privacy?', '你在图书馆捡到钱包。怎样做既体现诚信，又能保护失主的隐私？'), [
      pair('Ask other visitors to look through it for an address.', '请其他读者翻找钱包里的地址。'),
      pair('Tell staff where you found it and follow their lost-and-found procedure.', '如实告诉工作人员在哪里捡到，再按失物招领流程处理。'),
      pair('Share a photo of the owner’s cards in a public group chat.', '把钱包里的证件照片发到公开群聊。'),
      pair('Keep it until someone offers a reward.', '先把钱包留着，等有人悬赏。')
    ], 1, pair('Reporting the facts helps staff record the find and verify the owner. Keeping personal information private also makes false claims harder.', '如实报告有助于工作人员记录失物、核实失主身份。保护个人信息也能减少冒领的机会。')),
    question(pair('You only saw two visitors standing near a queue. What could you report as a fact?', '你只看见两位读者站在队伍旁。你可以把哪一项作为事实告诉工作人员？'), [
      pair('“One visitor was definitely trying to cut in.”', '“其中一位肯定想插队。”'),
      pair('“The person who spoke first must have arrived first.”', '“先说话的人一定先到。”'),
      pair('“Both visitors knew they were breaking a rule.”', '“两个人都知道自己违反了规则。”'),
      pair('“I saw them by the line. I did not see who arrived first.”', '“我看到他们站在队伍旁，但没看到谁先到。”')
    ], 3, pair('This account identifies what you saw and the limit of your evidence. Staff can hear both people before making a decision.', '这个说法交代了你亲眼所见，也说明了你不知道的部分。工作人员可以听取双方的说法再作判断。')),
    question(pair('Someone in the dispute threatens you. What should you do first?', '争执中有人威胁你，你应当先怎么做？'), [
      pair('Step away to a staffed area and ask for help.', '离开争执现场，到有工作人员的地方求助。'),
      pair('Stand between the people to stop the argument.', '站到争执双方中间，阻止他们争吵。'),
      pair('Get closer so you can gather more evidence.', '靠近一点，多收集一些证据。'),
      pair('Raise your voice so everyone listens to you.', '提高声音，让所有人听你的。')
    ], 0, pair('Getting to safety comes first. Staff or a trusted adult can help with the next step.', '先保证自身安全。工作人员或可信赖的成年人可以帮助你处理接下来的情况。')),
    question(pair('Which example comes from China’s national law?', '哪一项是中国国家法律中的规定？'), [
      pair('The library puts the discussion room next to the foyer.', '图书馆把讨论室设在门厅旁。'),
      pair('A visitor asks politely before offering help.', '一位读者在帮忙前先礼貌地询问。'),
      pair('Libraries are to be open to minors free of charge under Article 44 of the Law on the Protection of Minors.', '《未成年人保护法》第四十四条规定，图书馆应当对未成年人免费开放。'),
      pair('A library places its lost-and-found box at the help desk.', '一家图书馆把失物招领箱放在服务台。')
    ], 2, pair('Article 44 is part of a national law in China. Where a library puts a room or a box is a local decision.', '第四十四条属于中国的国家法律。讨论室或失物招领箱放在哪里，则由图书馆具体安排。')),
    question(pair('Visitors keep missing the quiet-area sign even after polite reminders. What is the best next step?', '礼貌提醒后，还是有读者没注意到安静阅读区的标识。接下来怎么做最合适？'), [
      pair('Ask staff how to submit a suggestion and explain where people miss the sign.', '询问怎样向图书馆提交建议，并说明读者在哪里容易错过标识。'),
      pair('Keep reminding each new visitor and assume the sign is clear.', '继续提醒每位新来的读者，认定标识已经很清楚。'),
      pair('Tell staff that every visitor saw the sign and chose to ignore it.', '告诉工作人员，每位读者都看到了标识，却故意不理会。'),
      pair('Print a new sign and put it up without asking.', '自己印一张新标识，不经同意就贴上去。')
    ], 0, pair('A reminder can help one person. A suggestion through the library’s process gives staff evidence they can use to improve the sign for everyone.', '礼貌提醒能帮助眼前的读者。按图书馆的流程提出建议，并说明观察到的情况，工作人员就有依据为大家改进标识。'))
  ];

  const words = {
    sceneGroup: pair('Library scenes', '图书馆场景'),
    saved: pair('Plan saved. Change a setting to compare it with the saved plan.', '方案已保存。调整场景设置，就能和保存的方案对比。'),
    reset: pair('The worked setups are back in place.', '已恢复示范方案。'),
    current: pair('Current plan · {n} / 10', '当前方案 · {n} / 10 分'),
    first: pair('Saved plan · {n} / 10', '保存的方案 · {n} / 10 分'),
    voice: pair('Read-aloud voice', '朗读声音'),
    title: pair('Rules, Integrity & Lawful Action', '维护社会秩序：规则、道德与法治素养'),
    photoAlt: pair('Students gather around a guide in the Library of Congress.', '学生们围在美国国会图书馆的导览员身边。'),
    description: pair('Watch a busy library come to order. Move the queue, clear a route, and explore how rules help people share a space.', '看看繁忙的图书馆如何变得井然有序。调整队伍，疏通过道，了解规则怎样帮助大家共用空间。')
  };
  const format = (message, values) => {
    const fill = text => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
    return pair(fill(message.en), fill(message.zh));
  };
  const amounts = Array.from({ length: 11 }, (_, n) => n);

  Lab.ready(() => {
    const $ = Lab.$;
    const make = (tag, parent, className) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      parent.append(node);
      return node;
    };
    const renderedWords = new WeakMap();
    function write(node, text) {
      const value = Lab.L(text);
      if (renderedWords.get(node) === value) return;
      node.textContent = value;
      renderedWords.set(node, value);
    }
    const sceneButtonHost = $('#scene-buttons');
    const floor = $('#library-floor');
    const setting = $('#scene-setting');
    const sceneTitle = $('#scene-title');
    const replay = $('#replay-scene');
    const quizHost = $('#conduct-quiz');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const initialPlan = scenes.map(scene => scene.order.length - 1);
    const sceneText = {
      story: $('#scene-story'), control: $('#scene-label'), hint: $('#scene-hint'),
      caption: $('#floor-caption'), model: $('#scene-model'), transfer: $('#scene-transfer')
    };
    const labels = ['#floor-top', '#floor-side', '#floor-bottom'].map(selector => $(selector));
    const low = $('#scene-low');
    const high = $('#scene-high');
    const settingValue = $('#scene-value');
    const action = $('#scene-action');
    const outcome = $('#scene-outcome');
    const progress = $('#plan-progress');
    let active = 0;
    let picks = initialPlan.slice();
    let firstPlan = null;
    let demoTimer = 0;

    function stopDemo() {
      clearTimeout(demoTimer);
      floor.removeAttribute('data-demo');
    }
    function playDemo() {
      stopDemo();
      if (reducedMotion.matches) return;
      floor.dataset.demo = '';
      demoTimer = setTimeout(stopDemo, 1050);
    }
    reducedMotion.addEventListener('change', stopDemo);
    const sceneButtons = scenes.map((_, index) => {
      const button = make('button', sceneButtonHost);
      button.type = 'button';
      button.addEventListener('click', () => {
        if (active === index) return;
        stopDemo();
        Lab.stopSpeech();
        active = index;
        render();
      });
      return button;
    });
    const metricCards = measures.map(measure => {
      const card = make('div', $('#plan-metrics'), 'conduct-metric');
      const heading = make('h4', card);
      const track = make('div', card, 'conduct-track');
      track.setAttribute('aria-hidden', 'true');
      const fill = make('span', track);
      const current = make('p', card);
      const previous = make('p', card);
      return { measure, heading, fill, current, previous };
    });
    function totals(plan) {
      return plan.reduce((scores, selection, index) => {
        const scene = scenes[index];
        return scores.map((value, i) => value + scene.options[scene.order[selection]].scores[i]);
      }, [0, 0, 0]);
    }
    function render() {
      const scene = scenes[active];
      const value = picks[active];
      const selected = scene.options[scene.order[value]];
      floor.dataset.scene = String(active);
      floor.dataset.setting = String(value);
      write(sceneTitle, scene.title);
      for (const [key, node] of Object.entries(sceneText)) write(node, scene[key]);
      labels.forEach((node, i) => write(node, scene.labels[i]));
      write(low, scene.settings[0]);
      write(high, scene.settings.at(-1));
      sceneButtonHost.setAttribute('aria-label', Lab.L(words.sceneGroup));
      sceneButtons.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(active === i));
        write(button, scenes[i].tab);
      });
      setting.value = value;
      setting.setAttribute('aria-valuetext', Lab.L(scene.settings[value]));
      write(settingValue, scene.settings[value]);
      write(action, selected.label);
      write(outcome, selected.outcome);
      replay.style.visibility = active === 0 ? '' : 'hidden';
      renderTotals();
      write(progress, reportMessage);
    }
    function renderTotals() {
      const current = totals(picks);
      const previous = firstPlan && totals(firstPlan);
      metricCards.forEach((card, i) => {
        write(card.heading, card.measure);
        write(card.current, format(words.current, { n: current[i] }));
        card.fill.style.width = current[i] * 10 + '%';
        write(card.previous, previous ? format(words.first, { n: previous[i] }) : pair('', ''));
      });
    }
    let reportMessage = pair('', '');
    setting.addEventListener('pointerdown', stopDemo);
    setting.addEventListener('input', () => {
      stopDemo();
      Lab.stopSpeech();
      picks[active] = setting.valueAsNumber;
      render();
    });
    replay.addEventListener('click', () => {
      Lab.stopSpeech();
      picks[0] = initialPlan[0];
      render();
      playDemo();
    });
    $('#save-plan').addEventListener('click', () => {
      firstPlan = picks.slice();
      reportMessage = words.saved;
      render();
    });
    $('#reset-plan').addEventListener('click', () => {
      Lab.stopSpeech();
      stopDemo();
      picks = initialPlan.slice();
      firstPlan = null;
      reportMessage = words.reset;
      render();
    });
    if (!reducedMotion.matches) floor.dataset.demo = '';
    const watchStage = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watchStage.disconnect();
      if (active === 0 && picks[0] === initialPlan[0]) playDemo();
    }, { threshold: 0.25 });
    watchStage.observe(floor);

    const readParts = node => Lab.readUnits(node)?.parts || [node.textContent.trim()];
    function read(elements) {
      Lab.stopSpeech();
      const clips = elements.filter(node => node && !node.hidden && node.textContent.trim()).flatMap(readParts);
      const lang = Lab.lang;
      function advance(ok) {
        if (ok === false || Lab.lang !== lang || !clips.length) return;
        Lab.speak(clips.shift(), { lang, inner: true, onend: advance });
      }
      advance(true);
    }
    $('#read-scene').addEventListener('click', () => {
      read([sceneTitle, sceneText.story, sceneText.caption, action, outcome, sceneText.model, sceneText.transfer]);
    });

    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const questionNode = $('.qtext', quizHost);
    const feedbackNode = $('.feedback', quizHost);
    const explanation = $('.explain', quizHost);
    const nextQuestion = $('.qnext', quizHost);
    questionNode.tabIndex = -1;
    questionNode.id = 'quiz-question';
    $('.opts', quizHost).setAttribute('role', 'group');
    $('.opts', quizHost).setAttribute('aria-labelledby', questionNode.id);
    feedbackNode.setAttribute('role', 'status');
    feedbackNode.id = 'quiz-feedback';
    explanation.id = 'quiz-explanation';
    nextQuestion.setAttribute('aria-describedby', `${feedbackNode.id} ${explanation.id}`);
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        Lab.stopSpeech();
        nextQuestion.focus();
      }
      if (event.target === nextQuestion) {
        Lab.stopSpeech();
        questionNode.focus();
      }
    });
    $('#read-quiz').addEventListener('click', () => {
      read([$('small', questionNode), questionNode, ...Lab.$$('.opt', quizHost), feedbackNode, explanation]);
    });

    const footer = $('.lab-footer');
    $('p', footer).innerHTML = '<span data-zh="统编版《道德与法治》八年级上册第二单元《维护社会秩序》">China Grade 8 Civics · Unit 2 · Maintaining Social Order</span>';
    // The catalog omits upcoming topics from shared previous/next navigation.
    if (!$('.pn', footer)) {
      footer.insertAdjacentHTML('afterbegin', '<div class="pn conduct-index"><a class="card" href="../index.html#politics" data-lab-link><small data-zh="全部主题">All topics</small><b data-zh="道德与法治">Civics</b></a></div>');
      Lab.translate(footer);
    }
    const nav = $('.lab-nav');
    const home = $('.home', nav);
    const subject = $('.crumb a', nav);
    const crumb = $('.crumb', nav);
    if (crumb && !$('.t', crumb)) {
      crumb.insertAdjacentHTML('beforeend', '<span class="t">/ <span id="conduct-crumb-title"></span></span>');
    }
    const crumbTitle = $('#conduct-crumb-title', nav);
    Lab.onLang(() => {
      render();
      $('.conduct-photo img').alt = Lab.L(words.photoAlt);
      $('meta[name="description"]').content = Lab.L(words.description);
      document.title = Lab.L(words.title) + ' · ' + Lab.L(Lab.UI.home);
      if (crumbTitle) write(crumbTitle, words.title);
      home.setAttribute('aria-label', Lab.L(Lab.UI.home));
      if (subject) subject.setAttribute('aria-label', Lab.L(Lab.subject));
      for (const [selector, label] of [['.lab-voice', words.voice], ['.lab-theme', Lab.UI.theme]]) {
        const button = $(selector, nav);
        button.title = Lab.L(label);
        button.setAttribute('aria-label', Lab.L(label));
      }
      Lab.$$('.lab-lang button', nav).forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      });
      $('.lab-vpanel')?.remove();
      window.LabPinyin?.refresh();
    });

    // Include the live results that the crawler cannot reach by stepping through one run.
    const toRows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    const quizContent = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
    const quizFeedback = quiz.map(item => pair(
      Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh
    ));
    const spokenRows = texts => {
      const node = document.createElement('div');
      return toRows(texts).flatMap(([text, lang]) => {
        node.textContent = text;
        return readParts(node).map(part => [part, lang]);
      });
    };
    const quizStatus = [
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...quizFeedback,
      ...quiz.map((_, i) => format(Lab.UI.q, { n: i + 1, t: quiz.length })),
      ...Array.from({ length: quiz.length + 1 }, (_, s) => format(Lab.UI.done, { s, t: quiz.length }))
    ];
    const simulationContent = [
      ...scenes.flatMap(scene => [scene.tab, scene.title, scene.story, scene.control, scene.hint,
        scene.caption, scene.model, scene.transfer, ...scene.labels, ...scene.settings,
        ...scene.options.flatMap(option => [option.label, option.outcome])]),
      ...measures, words.sceneGroup, words.saved, words.reset,
      ...amounts.flatMap(n => [format(words.current, { n }), format(words.first, { n })])
    ];
    Lab.readAll(() => {
      const staticRows = Lab.$$('[data-zh]').filter(node => !node.closest('[data-noread]'))
        .map(node => pair(node.dataset.en ?? node.textContent, node.dataset.zh));
      const template = document.createElement('template');
      const plainText = html => {
        template.innerHTML = html;
        template.content.querySelectorAll('rt, rp').forEach(node => node.remove());
        return template.content.textContent;
      };
      const htmlRows = Lab.$$('[data-zh-html]').filter(node => !node.closest('[data-noread]'))
        .map(node => pair(plainText(node.dataset.enHtml), plainText(node.dataset.zhHtml)));
      const rows = [
        ...toRows([...staticRows, ...htmlRows, ...simulationContent, ...quizContent, ...quizStatus,
          words.title, words.photoAlt, words.voice, Lab.UI.theme]),
        ...spokenRows([...staticRows, ...htmlRows, ...simulationContent, ...quizContent, Lab.UI.right, ...quizFeedback])
      ];
      return [...new Map(rows.map(row => [row.join('\n'), row])).values()];
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => [...toRows([...quizContent, ...quizStatus]), ...spokenRows([Lab.UI.right, ...quizFeedback])]);
    }
  });
})();
