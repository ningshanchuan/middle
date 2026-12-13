(() => {
  const { $, $$, L } = Lab;
  const reading = [];
  const tr = (en, zh) => {
    const text = { en, zh };
    reading.push(text);
    return text;
  };
  const rows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  const t = pair => esc(L(pair));
  const U = {
    scenarios: tr('Scenarios', '演练情境'),
    locations: tr('Emergency number by location', '按所在地选择紧急号码'),
    pickup: tr('The blue dot shows where you’re reporting from.', '蓝点标出了你打电话求助的位置。'),
    first: tr('First decision', '第一步判断'),
    second: tr('The situation changes', '情况有变化'),
    call: tr('Practice call', '模拟报警'),
    done: tr('Call practice complete', '模拟报警完成'),
    doneIntro: tr('Practice saying your report out loud. In a real call, answer follow-up questions and give a callback number when asked.', '试着把下面的内容说出来。真实求助时，要回答接线员的追问，并在对方询问时提供可回拨的号码。'),
    readReportAloud: tr('Read the report aloud', '朗读求助内容'),
    next: tr('See what happens next', '看接下来发生什么'),
    startCall: tr('Practice the call', '开始模拟报警'),
    nextDetail: tr('Next detail', '下一项信息'),
    readReport: tr('Show my report', '查看求助内容'),
    nextCase: tr('Try another scenario', '再试一个情境'),
    goQuiz: tr('Go to the quiz', '开始自测'),
    noCall: tr('Use the scene notes to answer the dispatcher.', '根据现场线索，回答接线员的问题。'),
    place: tr('Where is the emergency?', '紧急情况发生在哪里？'),
    event: tr('What happened?', '发生了什么？'),
    needs: tr('Who needs help, and what should responders know?', '谁需要帮助？救援人员还需要知道什么？'),
    placeOK: tr('That gives responders a place and a landmark to look for.', '这样救援人员就知道要去哪里，也知道该找什么地标。'),
    eventOK: tr('You reported what you actually saw or heard.', '你报告的是自己确实看到或听到的情况。'),
    needsOK: tr('That tells responders what help is needed or what danger is still present.', '这能让救援人员知道需要什么帮助，或现场还有什么危险。'),
    placeRetry: tr('Give the name and a landmark that responders can find on arrival.', '说出地点名称和救援人员到了现场能找到的地标。'),
    eventRetry: tr('Report the event you observed. If you are unsure about a detail, say so.', '说清你亲眼看到或亲耳听到的情况。有些细节不确定，就如实说明。'),
    needsRetry: tr('Share the known injury, number of people at risk or hazard. Avoid guessing.', '说出已知的伤情、遇险人数或现场危险。把不确定的情况如实告诉接线员。'),
    safe: tr('Safe choice', '选择正确'),
    accurate: tr('Accurate report', '信息准确'),
    retry: tr('Try again', '再想一想'),
    cnFire: tr('119 · Fire and rescue', '119 · 消防救援'),
    cnRescue: tr('119 · Fire and rescue (water rescue)', '119 · 消防救援（水域救援）'),
    cnMedical: tr('120 · Medical emergency', '120 · 医疗急救'),
    us: tr('911 · Emergency services', '911 · 紧急求助'),
    progress: Array.from({length:5}, (_, n) => tr(`${n} of 4 drills complete`, `已完成 ${n} / 4 个情境`)),
    callProgress: Array.from({length:3}, (_, n) => tr(`Practice call · ${n + 1} of 3`, `模拟报警 · 第 ${n + 1} 步，共 3 步`))
  };

  const option = (pos, label, feedback, via = []) => ({ pos, label, feedback, via });
  const drills = [
    {
      id:'flood', icon:'≋', title:tr('Flooded riverfront', '河边涨水'), cn:U.cnRescue,
      evidence:tr('Scene notes · Riverbend Park, 24 River Road. One person is in fast water by the dock below the overlook. The low path is underwater.', '现场线索：河滨路 24 号，河湾公园。观景台下方的码头旁，有人在急流里挣扎。低处的小路已经被淹。'),
      stages:[
        {
          origin:[303,222], answer:0,
          prompt:tr('Where can you get above the water?', '走哪条路能到高处？'),
          clue:tr('Water is rising over the low path. You are at a dry junction in Riverbend Park.', '水正漫过低处的小路。你站在河湾公园一处还没被淹的岔路口。'),
          alert:tr('Practice alert: Flash flooding at Riverbend Park. Move to higher ground now. Avoid flooded paths.', '模拟预警：河湾公园有山洪危险。立即向高处转移，避开被水淹没的道路。'),
          map:tr('The dry uphill trail turns left. The low shortcut and dock lead toward the river.', '左边的小路通往高处，路面没有积水。低处的近路和码头都靠近河道。'),
          options:[
            option([124,129], tr('Take the dry uphill trail', '沿没有积水的小路往高处走'), tr('The warning names the hazard and the park, and tells you to move uphill now. This route takes you to higher ground without crossing water.', '预警说清了危险和影响地点，还提醒你立即向高处转移。这条路不用涉水就能到达高处。'), [[227,158],[192,104]]),
            option([446,250], tr('Cross the flooded shortcut', '走被水淹过的近路'), tr('Moving water can sweep you off your feet, and you cannot see how deep it is. Turn back and find a dry route.','流水可能把人冲倒，水下有多深也看不清。掉头，找一条没有积水的路。')),
            option([402,94], tr('Wait on the dock', '到码头上等一等'), tr('The dock is beside rising water. Move away from the river while you still have a dry path.', '码头紧挨着正在上涨的河水。趁还有干燥的路，赶紧离开河边。'), [[306,163],[341,94]])
          ]
        },
        {
          origin:[124,129], answer:2,
          prompt:tr('How can you help from dry ground?', '怎样留在岸上也能帮忙？'),
          clue:tr('From the dry overlook, you see one person struggling near the dock. A life ring is mounted nearby. Another visitor can call for help.', '你在干燥的观景台上看见一个人在码头附近的水里挣扎。旁边挂着救生圈，另一位游客可以帮忙打电话。'),
          map:tr('The life ring is on dry ground. The person is in the water beyond the riverbank.', '救生圈在干燥的地面上，落水者在河岸外的水里。'),
          options:[
            option([416,134], tr('Wade in and grab the person', '下水去拉落水者'), tr('Floodwater can sweep away a rescuer too. Stay on firm, dry ground and get trained help immediately.', '洪水也可能把施救者冲走。留在稳固、干燥的地面上，立即求助，请专业人员救援。'), [[287,129],[337,117]]),
            option([133,303], tr('Walk away without alerting anyone', '先离开，不告诉任何人'), tr('Someone needs help now. Shout for an adult or lifeguard and ask the visitor to call emergency services immediately.', '有人需要马上获救。呼喊，叫大人或救生员来，并请那位游客立即打紧急电话。')),
            option([205,102], tr('Get help now. Throw the ring if you can do so safely.', '立即求助，能安全抛出时就抛救生圈'), tr('Have the visitor call immediately and keep the person in sight from a safe spot. Throw the ring only if you can do it from stable, dry ground without going near the edge.', '请游客立即打电话。你在安全处留意落水者的位置。只有站在稳固干燥的地方、不用靠近水边也能抛到时，才抛救生圈。'))
          ]
        }
      ],
      report:[
        tr('At Riverbend Park, 24 River Road. The person is beside the dock below the overlook.', '在河滨路 24 号的河湾公园。落水者在观景台下方的码头旁。'),
        tr('I see someone struggling in fast-moving floodwater.', '我看到有人在湍急的洪水里挣扎。'),
        tr('One person needs water rescue. The low path by the river is flooded.', '有一人需要水上救援。河边低处的小路已经被水淹了。')
      ],
      distractors:[
        [tr('Somewhere outdoors near water.', '在外面，靠近水边。'), tr('At the park, probably on the other side of the river.', '在公园，可能是在河对岸。')],
        [tr('Someone must have fallen from a boat.', '肯定有人从船上掉下去了。'), tr('The park looks crowded today.', '今天公园里看起来人很多。')],
        [tr('Everyone is out of the water.', '所有人都已经上岸了。'), tr('The low path is clear for responders.', '低处的小路可以通行，救援人员可以从那里进来。')]
      ]
    },
    {
      id:'quake', icon:'◇', title:tr('Indoor earthquake', '室内遇地震'), cn:U.cnMedical,
      evidence:tr('Scene notes · Maple Library sign, 12 Maple Lane. You are in the west courtyard after the shaking. An adult reports one injury inside. You saw broken glass.', '现场线索 · 图书馆门牌上写着「枫树巷 12 号，枫树图书馆」。震动已停，你在西侧院子。有大人说馆里有一人受伤。你看到了碎玻璃。'),
      stages:[
        {
          origin:[300,211], answer:1,
          prompt:tr('The library is shaking. What now?', '图书馆正在摇晃，现在怎么办？'),
          clue:tr('The floor starts to shake. A sturdy table is a step away. The door is farther off, past the shelves.', '地面开始摇晃。身边一步就有一张结实的桌子，门比较远，中间要经过书架。'),
          map:tr('The table is nearby. The courtyard door is to the left, and the window is to the upper right.', '桌子就在身边。通往院子的门在左边，窗户在右上方。'),
          options:[
            option([123,256], tr('Run for the courtyard door', '跑向通往院子的门'), tr('During shaking, crossing the room exposes you to falling objects and glass. Get under nearby cover first.', '震动时穿过房间，可能被掉落的物品或碎玻璃砸到。先就近找掩护。'), [[202,250]]),
            option([303,127], tr('Drop, cover your head and neck, and hold on under the table', '伏地，钻到桌下护住头颈，抓牢桌腿'), tr('The table shields you from falling objects. Hold on until the shaking stops. If you use a wheelchair, lock the wheels, stay seated, bend forward if you can, protect your head and neck, and hold on until it stops.', '桌子可以挡住掉落的物品。抓牢桌腿，直到震动停止。使用轮椅时，锁住轮子，保持坐姿，能俯身就俯身，护住头颈并抓牢轮椅，直到震动停止。')),
            option([495,100], tr('Stand beside the window to look outside', '站到窗边看外面的情况'), tr('Glass can shatter. Stay away from windows and protect your head and neck.', '玻璃可能震碎。远离窗户，护住头颈。'))
          ]
        },
        {
          origin:[303,127], answer:2,
          prompt:tr('The shaking stops. Where should you go?', '震动停了，现在往哪里走？'),
          clue:tr('Staff checked the exit and direct everyone to the open courtyard. There is broken glass by the shelves. An adult says a visitor is hurt inside and asks you to call from outside.', '工作人员确认出口畅通，引导大家撤到开阔的院子里。书架旁有碎玻璃。一位大人说有人在馆内受伤，请你到了室外再打急救电话。'),
          map:tr('The marked courtyard door is clear. The shelves and elevator are inside the building.', '通往院子的指定出口畅通。书架和电梯都在楼里。'),
          options:[
            option([489,300], tr('Take the elevator', '坐电梯下楼'), tr('Elevators may fail after an earthquake. Use the clear exit route staff point out.', '地震后电梯可能发生故障。走工作人员指引的畅通出口。'), [[370,226]]),
            option([437,130], tr('Go back to the shelves for your bag', '去书架旁拿回书包'), tr('Broken glass and another round of shaking could hurt you. Leave your bag and follow the staff.', '碎玻璃或余震可能使你受伤。把书包留在原处，听工作人员指挥。')),
            option([112,296], tr('Follow staff to the open courtyard', '跟着工作人员到开阔的院子里'), tr('You reach the open area and can call safely. If shaking starts again, protect yourself from falling objects.', '你到了开阔地，可以在安全处打电话。如果又开始震动，注意保护自己，避开坠落物。'), [[221,256],[166,256],[123,256]])
          ]
        }
      ],
      report:[
        tr('At Maple Library, 12 Maple Lane. I am in the west courtyard.', '在枫树巷 12 号的枫树图书馆。我在西侧院子里。'),
        tr('The shaking stopped, and an adult told me a visitor was injured inside.', '震动已经停了，有位大人告诉我，一名访客在馆内受伤。'),
        tr('One person is reported hurt. There is broken glass near the shelves. I do not know the extent of the injury.', '据现场人员说，有一人受伤。书架旁有碎玻璃。我不清楚伤得有多重。')
      ],
      distractors:[
        [tr('At the library I usually visit.', '在我平时去的那个图书馆。'), tr('Somewhere near Maple Lane.', '在枫树巷附近的某个地方。')],
        [tr('The building collapsed.', '楼已经倒塌了。'), tr('An elevator broke, and that caused the shaking.', '是一部电梯坏了，才引起震动。')],
        [tr('I am sure it is only a scratch.', '我确定只是擦破了一点皮。'), tr('No one needs medical help.', '没有人需要急救。')]
      ]
    },
    {
      id:'fire', icon:'△', title:tr('School fire', '校园火灾'), cn:U.cnFire,
      evidence:tr('Scene notes · Cedar School, 18 Cedar Lane. You are at the west meeting area. The alarm is sounding. There is smoke in the first-floor east hall. A student was last seen by its door.', '现场线索：雪松巷 18 号，雪松学校。你在西侧集合点。火警正在响，一楼东侧走廊有烟。有人最后一次看到那名学生时，学生就在东侧走廊门边。'),
      stages:[
        {
          origin:[310,170], answer:0,
          prompt:tr('Which clear route works for both of you?', '哪条畅通的路你们两人都能走？'),
          clue:tr('A fire alarm sounds. Smoke blocks the east hall. You and a companion who uses a wheelchair are on the first floor, just above street level. Staff point you to two clear exits, one with a ramp and one with steps.', '火警响了，烟雾挡住了东侧走廊。你和一位使用轮椅的同伴在一楼，室内比外面的地面略高。工作人员指出两个畅通的出口，一个有坡道，一个有台阶。'),
          map:tr('The ramp on the left leads to the outdoor meeting area. The bottom exit has steps. Hatching marks smoke on the right.', '左侧的坡道通往室外集合点，下方的出口有台阶，右侧的斜线区表示有烟。'),
          options:[
            option([107,306], tr('Take the clear ramp to the meeting area', '经畅通的坡道撤到集合点'), tr('The ramp is clear and step-free. Follow staff, leave bags behind and go straight to the meeting area.', '坡道畅通，也没有台阶。听工作人员指引，留下书包，直接去集合点。'), [[189,170],[166,228],[157,274]]),
            option([477,132], tr('Take the shortest route through the smoke', '抄近路穿过烟雾'), tr('Smoke can make it hard to see or breathe. Use the clear ramp. If you’re trapped, close the door to keep out smoke if you can. Call for help right away and give your exact location.', '烟雾会让人看不清路，也会让人呼吸困难。走畅通的坡道。如果被困，尽可能关门挡烟，马上打电话求救，说清自己被困的位置。'), [[385,170],[410,146]]),
            option([316,350], tr('Use the exit with steps as a pair', '两个人一起走有台阶的出口'), tr('Steps can block someone using a wheelchair. Use the clear step-free exit. If the route is blocked, alert staff or responders and follow the building’s assistance plan.', '台阶可能让轮椅无法通行。请选择畅通的无障碍出口。如果这条路被堵，通知工作人员或救援人员，按场所预案寻求协助。'), [[387,170],[387,320]])
          ]
        },
        {
          origin:[107,306], answer:1,
          prompt:tr('Outside, what can you do for someone still inside?', '到了室外，怎样帮助仍在楼里的人？'),
          clue:tr('You reach the meeting area. A student who needs evacuation assistance was last seen by the east hall door. Staff are at the meeting area.', '你到了集合点。一名需要协助撤离的学生最后一次被看到时在东侧走廊门边。工作人员就在集合点。'),
          map:tr('The meeting area is outside, away from the hall. The parking lot is separate from the meeting area.', '集合点在室外，远离走廊。停车场不在集合点内。'),
          options:[
            option([306,179], tr('Go back inside to look for the student', '回楼里找那名学生'), tr('Going back exposes you to smoke and puts another person at risk. Give staff or firefighters the student’s last known location.', '返回楼内可能吸入烟雾，又多一个人面临危险。把最后看到那名学生的位置告诉工作人员或消防员。'), [[157,274],[166,228],[189,170]]),
            option([114,179], tr('Stay outside and report the last known location', '留在室外，报告最后看到学生的位置'), tr('Stay at the meeting area for the headcount. Tell staff immediately and make sure emergency services are called. Report where the student was last seen.', '留在集合点清点人数。马上告诉工作人员，确认已经有人报警。把最后看到那名学生的位置说清楚。')),
            option([466,335], tr('Leave the meeting area for the parking lot', '离开集合点去停车场'), tr('Staff need to count who got out. Stay at the meeting area and share what you know.', '工作人员要清点撤离人数。留在集合点，把你知道的情况告诉他们。'))
          ]
        }
      ],
      report:[
        tr('At Cedar School, 18 Cedar Lane. I am at the west meeting area by the ramp.', '在雪松巷 18 号的雪松学校。我在坡道旁的西侧集合点。'),
        tr('The fire alarm is sounding, and there is smoke in the first-floor east hall.', '火警正在响，一楼东侧走廊有烟。'),
        tr('A student may still need help getting out. Someone last saw them by the east hall door.', '可能还有一名学生需要协助撤离。有人最后一次看到那名学生时，学生就在东侧走廊门边。')
      ],
      distractors:[
        [tr('At the big school building.', '在那栋很大的教学楼。'), tr('In the car park, I think.', '我想是在停车场。')],
        [tr('It is probably a drill.', '大概是在演习。'), tr('The west ramp is full of smoke.', '西侧坡道上都是烟。')],
        [tr('I know exactly where the student is now.', '我确定知道那名学生现在在哪里。'), tr('I can go in and check before I report anything.', '我可以先进去看看，再打电话。')]
      ]
    },
    {
      id:'crowd', icon:'⋮', title:tr('Crowded exit', '拥挤踩踏风险'), cn:U.cnMedical,
      evidence:tr('Scene notes · Harbor Arena sign, 8 Bay Road. A person fell inside the crowded south main gate. You are at the side-gate booth.', '现场线索 · 场馆门牌上写着「海湾路 8 号，港湾体育馆」。有人在拥挤的南侧正门内摔倒。你在侧门岗亭旁。'),
      stages:[
        {
          origin:[295,185], answer:1,
          prompt:tr('Which exit keeps you clear of the bottleneck?', '走哪个出口能避开拥堵？'),
          clue:tr('A sports event has ended. People are pressing together at the main gate. You are still in a clear aisle, and staff are directing people to the open side gate.', '比赛刚结束，正门的人群已经挤在一起。你还在畅通的过道上，工作人员正引导大家走开放的侧门。'),
          map:tr('The aisle to the side gate is clear. The cluster at the bottom shows the crowd at the main gate.', '通往侧门的过道畅通。下方密集的小圆点是挤在正门的人群。'),
          options:[
            option([310,350], tr('Keep going into the crowd at the main gate', '继续往正门的人群里走'), tr('A narrow gate can trap people under pressure. Use the clear side aisle while you can still change direction safely.', '狭窄的门口容易造成挤压。趁还能安全改变方向，走畅通的侧边过道。'), [[302,231]]),
            option([110,245], tr('Walk to the side gate as staff direct', '按工作人员指引走侧门'), tr('You avoid the bottleneck before entering it. Walk steadily, keep space where possible and avoid pushing.', '你在进入拥堵区之前绕开了它。稳步走，尽量和他人留出空间，不要推挤。'), [[236,210],[166,244]]),
            option([485,160], tr('Head back against people coming from the seats', '逆着从看台出来的人流往回走'), tr('Follow staff toward the clear exit. If you’re caught in a tightly packed crowd, keep your forearms in front of your chest for breathing space. Move with the crowd and work toward the edge when you can.', '听从工作人员指引，走畅通的出口。如果已经身处拥挤的人群中，把前臂放在胸前，留出呼吸空间。顺着人流移动，有机会再往边缘靠。'), [[400,185]])
          ]
        },
        {
          origin:[110,245], answer:1,
          prompt:tr('You see someone fall. What can you do?', '你看到有人摔倒，可以怎么帮忙？'),
          clue:tr('You are outside the side gate. You see someone fall just inside the packed main gate. Staff are at a nearby booth.', '你已经到了侧门外。你看到有人在拥挤的正门内侧摔倒。附近岗亭有工作人员。'),
          map:tr('The booth is on the left, outside the side gate. At the bottom of the map, the main gate is still crowded.', '左边的岗亭在侧门外。地图下方的正门仍然很拥挤。'),
          options:[
            option([285,291], tr('Push back in to reach the fallen person', '挤回人群去拉摔倒的人'), tr('Entering the bottleneck could make more people fall. Alert staff who can get help and manage the crowd.', '挤回拥堵区可能让更多人摔倒。马上通知工作人员，他们可以组织疏导并安排救援。'), [[166,244],[236,210],[295,185]]),
            option([100,108], tr('Tell staff where the person fell and call for help', '告诉工作人员有人在哪里摔倒，并打电话求助'), tr('Staff need the exact gate to reach the person and manage the crowd. Call for emergency help from where it is safe.', '工作人员需要知道是哪个门，才能赶到并疏导人群。在安全的地方打紧急电话。')),
            option([469,320], tr('Move closer to film what happened', '走近一点拍视频'), tr('Moving back toward the crowd puts you at risk and delays help. Alert staff from the clear area.', '走回人群附近会让你遇到危险，也耽误救援。留在畅通处，立即通知工作人员。'))
          ]
        }
      ],
      report:[
        tr('At Harbor Arena, 8 Bay Road. The person fell just inside the south main gate.', '在海湾路 8 号的港湾体育馆。有人在南侧正门内侧摔倒。'),
        tr('There is a dense crowd at the main gate. I saw one person fall and stay down.', '正门人群很密。我看到有一人摔倒后没有站起来。'),
        tr('One person needs help. The main gate is still crowded. I am outside near the side-gate booth.', '有一人需要帮助。正门仍然拥挤。我在侧门外的岗亭旁。')
      ],
      distractors:[
        [tr('At the place where the game was.', '在刚才比赛的地方。'), tr('Somewhere outside the arena, near a car.', '在体育馆外，靠近一辆车。')],
        [tr('The side gate has collapsed.', '侧门倒塌了。'), tr('They must have been knocked down on purpose.', '肯定是有人故意把那个人推倒的。')],
        [tr('There is plenty of room at the main gate.', '正门有很大的空地。'), tr('I know the fallen person can get up alone.', '我知道摔倒的人自己能起来。')]
      ]
    }
  ];

  const transfer = [
    {
      title:tr('Coast · Tsunami warning', '海边 · 海啸警报'),
      prompt:tr('You are in a marked coastal evacuation zone. Strong shaking has stopped, and the sea suddenly pulls back. What should you do?', '你在标有海啸疏散指示的沿海区域。强烈的震动刚停，海水突然退去。你该怎么办？'),
      choices:[tr('Follow the marked route inland or to high ground now', '马上沿疏散路线去内陆或高处'), tr('Wait on the beach for a phone alert', '留在沙滩上等手机收到警报')], answer:0,
      yes:tr('Strong or long shaking and sudden sea retreat can be natural warnings. Leave immediately once shaking stops and stay away until officials say it is safe.', '强烈或持续很久的震动、海水突然退去，都可能是自然警讯。震动一停就立即撤离，等官方确认安全后再返回。'),
      no:tr('A natural warning is enough to act. Evacuate inland or uphill without waiting for another alert.', '看到自然警讯就要行动。马上向内陆或高处撤离，不必等下一条警报。')
    },
    {
      title:tr('Air quality · Outdoor practice', '重污染天气 · 户外训练'),
      prompt:tr('A local air-quality alert says to move strenuous outdoor activities indoors. You have a long running session planned. What change fits the alert?', '当地空气质量提示要求把剧烈的户外活动移到室内。原本安排了长时间的跑步训练，该怎样调整？'),
      choices:[tr('Run outside because the sky looks clear', '天空看起来很晴朗，继续在户外跑'), tr('Move indoors if safe or reschedule', '有安全的室内场地就改到室内，否则改期')], answer:1,
      yes:tr('Follow the local alert. Use a suitable indoor space or reschedule. If you start coughing, wheezing or having trouble breathing, stop and tell an adult. If you have asthma, follow your asthma action plan.', '按当地提示行动。找合适的室内场地，或改期。如果开始咳嗽、喘鸣或呼吸困难，立即停下，告诉大人。如果有哮喘，按自己的哮喘行动计划处理。'),
      no:tr('Skies can look clear even when pollution is high. Read the local alert and adjust the activity.', '即使天空看起来很晴朗，空气污染也可能很严重。按当地发布的提示调整活动。')
    },
    {
      title:tr('Sports · A hit to the head', '运动 · 头部受到撞击'),
      prompt:tr('A player feels dizzy after a collision. They say they can finish the game. What should happen next?', '一位队员碰撞后头晕，却说还能打完比赛。接下来该怎么做？'),
      choices:[tr('Stop play for the player and tell a responsible adult', '让这名队员停止比赛，告诉负责的大人'), tr('Let the player finish if they can still walk', '只要还能走，就让队员继续比赛')], answer:0,
      yes:tr('A concussion is possible. Keep the player out for the rest of the day. A healthcare provider should evaluate them and guide their return to sports. Get emergency help for danger signs such as repeated vomiting, seizures or trouble waking.', '可能发生了脑震荡。当天不能再上场，由医务人员评估并指导恢复运动。如果出现反复呕吐、抽搐或难以唤醒等危险信号，立即打急救电话。'),
      no:tr('A player can walk and still have a concussion. Stop play for the player and tell an adult right away.', '能走路也可能有脑震荡。立即让队员停止比赛，并告诉大人。')
    },
    {
      title:tr('Sports · Thunder at the field', '运动 · 球场听见雷声'),
      prompt:tr('You hear thunder during an outdoor game. There is an enclosed gym and an open-sided shelter. Where should you go?', '户外比赛时听到了雷声，附近有一座封闭的体育馆和一处四面敞开的遮棚。应该去哪儿？'),
      choices:[tr('Wait under the open shelter', '到敞开的遮棚下等一等'), tr('Stop play and go inside the gym', '停止比赛，进入体育馆')], answer:1,
      yes:tr('If you hear thunder, go indoors right away. Wait at least 30 minutes after the last thunder before resuming outdoor play.', '听到雷声就立即进入室内。最后一声雷响过后至少等 30 分钟，再恢复户外活动。'),
      no:tr('An open-sided shelter does not protect you from lightning. Go into a substantial enclosed building.', '四面敞开的遮棚不能防雷。到坚固、封闭的建筑物里避险。')
    }
  ];

  const quiz = [];
  const qt = (en, zh) => ({en, zh});
  const question = (q, options, answer, explain) => quiz.push({ q, options, answer, explain });
  question(qt('You are indoors and the ground is still shaking. A sturdy desk is nearby. What comes first?', '你在室内，地面还在摇晃，身边有一张结实的桌子。先做什么？'),
    [qt('Check for damage by the windows', '到窗边查看损坏情况'), qt('Drop, cover your head and neck, and hold on under the desk', '伏地，钻到桌下护住头颈，抓牢桌腿'), qt('Run outside before anyone else', '抢在别人前面跑出楼')], 1,
    qt('Protect yourself from objects that can fall while the ground shakes. Check conditions and follow staff directions after shaking stops.', '震动时先护住自己，防止被坠落物砸伤。震动停止后再留意周围情况，听工作人员指挥。'));
  question(qt('Smoke blocks the main hall. The alternate ramp is clear. What should you do?', '主走廊被烟挡住，备用坡道是畅通的。该怎么做？'),
    [qt('Use the clear ramp and check in at the meeting point', '经畅通的坡道撤离，到集合点报到'), qt('Wait in the main hall until the smoke clears', '留在主走廊等烟散去'), qt('Take an ordinary elevator', '坐普通电梯离开')], 0,
    qt('Take the clear route and stay at the outdoor meeting point. Tell staff or firefighters if someone may still be inside.', '走畅通的路线，到了室外集合点先留在那里。如果可能还有人在楼里，告诉工作人员或消防员。'));
  question(qt('A group’s backup route has stairs. A member uses a wheelchair. What should the group check before a drill?', '备用路线上有台阶，而同行的人中有人使用轮椅。演练前应确认什么？'),
    [qt('Which bag can hold the most supplies', '哪个书包能装最多东西'), qt('Which exit looks closest on the map', '地图上哪个出口看起来最近'), qt('Which backup is step-free and who can provide planned assistance', '哪条备用路线没有台阶，谁能按预案提供协助')], 2,
    qt('Check with staff that the wheelchair can fit through the doors and reach the meeting point without steps. Confirm who can help if needed.', '和工作人员确认门能否让轮椅通过、到集合点的路上有没有台阶，以及需要时由谁协助。'));
  question(qt('An alert reads “Flash flooding at Oak Creek Park. Move to higher ground immediately.” You are at the park. Which route follows the alert?', '预警写着：“橡树溪公园有山洪危险，立即向高处转移。”你就在这个公园里。按预警应该走哪条路？'),
    [qt('The dry route going uphill and away from the stream', '远离河道、通往高处且没有积水的路'), qt('The flooded shortcut if you can see the curb', '只要看得见路缘，就走被淹的近路'), qt('The dock so you can watch the water level', '去码头观察水位')], 0,
    qt('The alert names the hazard, the affected park and what to do now. Take the dry uphill route. Floodwater can be deeper or faster than it looks.', '预警告诉你危险是什么、影响哪里、现在该怎么做。走没有积水的上坡路。洪水可能比看上去更深、流得更快。'));
  question(qt('Someone is struggling in the water. What is a safe way for a bystander to help?', '有人在水中挣扎。岸边的人怎样做更安全？'),
    [qt('Enter the water while a friend holds your hand', '让朋友拉着你的手，你下水去救'), qt('Call for help now. Throw a life ring if you can reach the person from stable, dry ground.', '马上求助。如果站在稳固、干燥的地面上就能抛到落水者身边，可以抛救生圈。'), qt('Wait to see whether the person can swim back', '等等看对方能不能自己游回来')], 1,
    qt('Call for trained help right away. Stay out of the water, and help from a stable spot without putting yourself at risk.', '立即求助，请专业人员救援。不要下水，在稳固、安全的位置尽力帮忙。'));
  question(qt('The main gate is packed, and staff point to an open side gate from a clear aisle. Which action is safer?', '正门挤满了人，你所在的过道还很畅通，工作人员指向开放的侧门。怎样做更安全？'),
    [qt('Squeeze through the main gate before it gets busier', '趁人更多之前挤过正门'), qt('Stand at the main gate to take a photo', '在正门停下来拍照'), qt('Walk along the clear aisle to the side gate as directed', '按指引沿畅通的过道走侧门')], 2,
    qt('Use the clear route before getting caught in the bottleneck. Walk steadily and avoid pushing or going against the flow.', '趁还没被卷入拥堵人群，走畅通的路线。稳步走，不推挤，不逆行。'));
  question(qt('Which first message would help an emergency dispatcher most?', '紧急电话一接通，哪一句最能帮助接线员？'),
    [qt('At Harbor Arena, 8 Bay Road. Someone fell inside the south main gate and is still down.', '海湾路 8 号的港湾体育馆。南侧正门内有人摔倒了，还没站起来。'), qt('I am at a sports place and something is wrong.', '我在一个体育场馆，这里好像出事了。'), qt('Please hurry. My phone usually knows where I am.', '请快一点，我的手机一般能定位。')], 0,
    qt('Give a place responders can find, describe what you observed, and answer follow-up questions.', '说清救援人员能找到的地点，说明你看到的情况，再回答接线员的追问。'));
  question(qt('A warning says to move long, strenuous outdoor activities indoors because of unhealthy air. What is the best response?', '空气质量提示要求把时间长、强度大的户外活动移到室内。怎样应对？'),
    [qt('Keep the outdoor plan if the sun is out', '只要出太阳，照原计划在户外运动'), qt('Move the activity to a suitable indoor space or reschedule', '把活动移到合适的室内场地，或者改期'), qt('Run faster so the session ends sooner', '跑得更快，早点结束训练')], 1,
    qt('Use the instructions in the local alert. Hard exercise can increase how much pollution you breathe in.', '按当地提示调整活动。剧烈运动时呼吸加快，可能吸入更多污染物。'));
  question(qt('You are in a tsunami evacuation zone. Strong shaking has stopped and the sea suddenly retreats. What do you do?', '你在海啸疏散区。强烈的震动已经停了，海水突然退去。该怎么办？'),
    [qt('Wait at the shore to see if a wave arrives', '留在岸边看看会不会来浪'), qt('Go down to the exposed beach', '走到露出来的沙滩上'), qt('Leave now by the marked inland or uphill route', '立即沿标示路线撤到内陆或高处')], 2,
    qt('Natural warning signs are enough to act. Move away from the coast and wait for the official all-clear before returning.', '出现自然警讯就要行动。立即远离海边，等官方解除警报、确认安全后再返回。'));

  const staticTexts = $$('header [data-zh], header [data-zh-html], main [data-zh]').map(el => {
    const html = document.createElement('template');
    const plain = markup => {
      html.innerHTML = markup.replace(/<br\s*\/?>/gi, ' ');
      return html.content.textContent.replace(/\s+/g, ' ').trim();
    };
    return el.hasAttribute('data-zh-html') ? {
      en:plain(el.dataset.enHtml || el.innerHTML), zh:plain(el.dataset.zhHtml)
    } : { en:el.dataset.en || el.textContent, zh:el.dataset.zh };
  });
  $$('main [data-nav]').forEach(el => staticTexts.push(qt(el.dataset.nav, el.dataset.navZh)));
  const photoAlt = tr('Tsunami evacuation route sign in San Francisco', '旧金山的海啸疏散路线标志');
  const voiceLabel = tr('Read-aloud voice', '朗读声音');
  const footerText = tr('Curriculum · China PE and Health Level 4 · U.S. NHES 1.8, 5.8 and 7.8', '课程对应 · 中国体育与健康水平四 · 美国国家健康教育标准 1.8、5.8 和 7.8');
  const quizReading = (...texts) => rows(texts).flatMap(([text, lang]) => {
    const unit = document.createElement('span');
    unit.textContent = text;
    const parts = Lab.readUnits?.(unit)?.parts;
    return parts?.length ? parts.map(part => [part, lang]) : [[text, lang]];
  });
  const quizUi = Lab.UI;
  const quizCounter = (pair, key, n) => qt(...['en', 'zh'].map(lang => pair[lang]
    .replace(`{${key}}`, n).replace('{t}', quiz.length)));
  Lab.readAll(() => [
    ...rows([...staticTexts, ...reading]),
    ...quizReading(quizUi.right, quizUi.nextQ, quizUi.again,
      ...quiz.map((_, i) => quizCounter(quizUi.q, 'n', i + 1)),
      ...Array.from({length:quiz.length + 1}, (_, i) => quizCounter(quizUi.done, 's', i)))
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => quiz.flatMap(({q, options, answer, explain}) => [
      ...rows([q, ...options, explain]),
      ...quizReading(qt(quizUi.wrong.en + options[answer].en, quizUi.wrong.zh + options[answer].zh))
    ]));
  }

  const complete = new Set();
  const transferPicks = transfer.map(() => null);
  const startState = { stage:0, call:null, pick:null };
  const sessions = drills.map((_, drill) => ({ drill, ...startState }));
  let state = sessions[0];
  let regionOverride = null;
  const letters = ['A', 'B', 'C'];
  const caseNav = $('#caseNav');
  const actions = $('#drillActions');
  const points = $('#mapPoints');
  const next = $('#nextDrill');
  const feedback = $('#drillFeedback');
  const result = $('#drillResult');
  const verdict = $('#drillVerdict');
  const report = $('#drillReport');
  const transferHost = $('#transferCards');
  const readButton = $('#readDrill');
  let stepTexts = () => [];

  function scenario() { return drills[state.drill]; }
  function stage() { return scenario().stages[state.stage]; }

  function callOptions() {
    const order = (state.drill + state.call + 1) % 3;
    const options = scenario().distractors[state.call].slice();
    options.splice(order, 0, scenario().report[state.call]);
    return { options, answer:order };
  }

  function currentAnswer() { return state.call === null ? stage().answer : callOptions().answer; }

  function currentFeedback() {
    if (state.pick === null) return null;
    if (state.call === null) return stage().options[state.pick].feedback;
    const callFeedback = state.pick === currentAnswer() ? [U.placeOK, U.eventOK, U.needsOK] : [U.placeRetry, U.eventRetry, U.needsRetry];
    return callFeedback[state.call];
  }

  function paintMap() {
    const s = stage();
    const pickingRoute = state.call === null;
    const selected = pickingRoute && state.pick !== null ? s.options[state.pick] : null;
    const origin = pickingRoute || scenario().id === 'flood' ? s.origin : s.options[s.answer].pos;
    window.drawEmergencyMap(scenario().id, state.stage, origin, selected?.pos,
      state.pick === s.answer ? 'correct' : 'incorrect', selected?.via);
  }

  function paintProgress() {
    $('#caseProgress').textContent = L(U.progress[complete.size]);
    $('#caseMeter').value = complete.size;
    $$('#caseNav button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === state.drill)));
  }

  function currentRegion() { return regionOverride ?? (Lab.lang === 'zh' ? 'cn' : 'us'); }

  function callNumber() { return currentRegion() === 'cn' ? scenario().cn : U.us; }

  function paintRegion() {
    const region = currentRegion();
    $('#callNumber').textContent = L(callNumber());
    $$('#locationNav button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.place === region)));
  }

  function choice(label, value, number) {
    return `<button type="button" class="response-choice pline" data-choice="${value}" aria-pressed="false">${number ? `<span class="choice-letter" aria-hidden="true">${number}</span>` : ''}<span>${t(label)}</span></button>`;
  }

  function paintSelection() {
    const finished = state.call === 3;
    const picked = state.pick !== null;
    const right = picked && state.pick === currentAnswer();
    const tone = picked ? (right ? 'correct' : 'incorrect') : '';
    $$('[data-choice]', actions).concat($$('[data-choice]', points)).forEach(button => {
      const active = Number(button.dataset.choice) === state.pick;
      button.dataset.state = active ? tone : '';
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-disabled', String(right));
      button.tabIndex = right ? -1 : 0;
    });
    result.dataset.state = tone;
    verdict.textContent = L(picked ? (right ? (state.call === null ? U.safe : U.accurate) : U.retry) : null);
    feedback.textContent = L(currentFeedback());
    next.hidden = !(right || finished);
    if (finished) next.textContent = L(complete.size === drills.length ? U.goQuiz : U.nextCase);
    else if (state.call !== null) next.textContent = L(state.call === 2 ? U.readReport : U.nextDetail);
    else next.textContent = L(state.stage === 0 ? U.next : U.startCall);
    paintMap();
  }

  function render() {
    const s = stage();
    const inCall = state.call !== null;
    const done = state.call === 3;
    const phase = inCall ? (done ? U.done : U.callProgress[state.call]) : (state.stage === 0 ? U.first : U.second);
    const prompt = inCall ? (done ? U.done : [U.place, U.event, U.needs][state.call]) : s.prompt;
    const clue = inCall ? (done ? U.doneIntro : U.noCall) : s.clue;
    const alert = inCall ? null : s.alert;
    const description = inCall ? U.pickup : s.map;
    const labels = inCall ? (done ? [] : callOptions().options) : s.options.map(o => o.label);
    paintRegion();
    paintProgress();
    const visiblePhase = done ? U.call : phase;
    $('#drillPhase').textContent = L(visiblePhase);
    $('#drillPrompt').textContent = L(prompt);
    $('#drillClue').textContent = L(clue);
    $('#drillAlert').textContent = L(alert);
    $('#drillAlert').hidden = !alert;
    $('#mapCaption').textContent = L(description);
    $('#callPlace').hidden = !inCall || done;
    $('#callEvidence').hidden = !inCall || done;
    $('#callEvidence').textContent = L(scenario().evidence);
    actions.innerHTML = labels.map((label, i) => choice(label, i, inCall ? '' : letters[i])).join('');
    points.innerHTML = inCall ? '' : s.options.map(({pos, label}, i) =>
      `<button type="button" class="map-marker" style="left:${pos[0] / 6}%;top:${pos[1] / 4.18}%" data-choice="${i}" aria-label="${letters[i]}. ${t(label)}">${letters[i]}</button>`).join('');
    report.hidden = !done;
    report.innerHTML = done ? scenario().report.map(pair => `<p>${t(pair)}</p>`).join('') : '';
    readButton.textContent = done ? L(U.readReportAloud) : (Lab.lang === 'zh' ? readButton.dataset.zh : readButton.dataset.en);
    stepTexts = () => done ? [visiblePhase, prompt, clue, ...scenario().report] : [
      visiblePhase, prompt, clue, alert, description, ...(inCall ? [callNumber(), scenario().evidence] : []), ...labels
    ];
    paintSelection();
  }

  function choose(event) {
    const button = event.target.closest('[data-choice]');
    if (!button || (state.pick !== null && state.pick === currentAnswer())) return;
    Lab.stopSpeech();
    state.pick = Number(button.dataset.choice);
    paintSelection();
    if (event.detail === 0 && !next.hidden) result.focus();
    if (points.contains(button) && event.detail > 0) {
      const bounds = result.getBoundingClientRect();
      if (bounds.bottom > innerHeight) result.scrollIntoView({ block:'nearest' });
    }
  }

  function showDrill(index, focusPrompt = false) {
    Lab.stopSpeech();
    state = sessions[index];
    render();
    if (focusPrompt) $('#drillPrompt').focus();
  }

  function renderTransfer() {
    transferHost.innerHTML = transfer.map((item, i) => `<article class="card transfer-card" data-card="${i}">
      <h3>${t(item.title)}</h3><p>${t(item.prompt)}</p>
      <div class="response-actions">${item.choices.map((label, n) => choice(label, n)).join('')}</div>
      <div class="response-feedback" data-state=""><p class="response-verdict" aria-hidden="true"></p><p role="status"></p></div></article>`).join('');
    transferPicks.forEach((pick, i) => { if (pick !== null) paintTransfer(i, pick); });
  }

  function paintTransfer(i, pick) {
    const card = $(`[data-card="${i}"]`, transferHost);
    const item = transfer[i];
    const right = pick === item.answer;
    const tone = right ? 'correct' : 'incorrect';
    $$('[data-choice]', card).forEach(button => {
      const active = Number(button.dataset.choice) === pick;
      button.dataset.state = active ? tone : '';
      button.setAttribute('aria-pressed', String(active));
    });
    const note = $('.response-feedback', card);
    note.dataset.state = tone;
    $('.response-verdict', note).textContent = L(right ? U.safe : U.retry);
    $('[role=status]', note).textContent = L(right ? item.yes : item.no);
  }

  caseNav.addEventListener('click', event => {
    const button = event.target.closest('[data-scenario]');
    if (button && Number(button.dataset.scenario) !== state.drill) showDrill(Number(button.dataset.scenario), event.detail === 0);
  });
  points.addEventListener('click', choose);
  actions.addEventListener('click', choose);
  $('#replayDrill').addEventListener('click', () => {
    Object.assign(state, startState);
    showDrill(state.drill, true);
  });
  next.addEventListener('click', () => {
    if (next.hidden) return;
    if (state.call === 3) {
      if (complete.size === drills.length) {
        $('#check h2').focus();
        return;
      }
      const order = sessions.slice(state.drill + 1).concat(sessions.slice(0, state.drill));
      showDrill(order.find(session => !complete.has(session.drill)).drill, true);
      return;
    }
    Lab.stopSpeech();
    if (state.call !== null) {
      state.call++;
      if (state.call === 3) complete.add(state.drill);
    } else if (state.stage === 0) state.stage = 1;
    else state.call = 0;
    state.pick = null;
    render();
    $('#drillPrompt').focus();
  });
  $('#locationNav').addEventListener('click', event => {
    const button = event.target.closest('[data-place]');
    if (!button) return;
    Lab.stopSpeech();
    regionOverride = button.dataset.place;
    paintRegion();
  });
  transferHost.addEventListener('click', event => {
    const button = event.target.closest('[data-choice]');
    if (!button) return;
    const i = Number(button.closest('[data-card]').dataset.card);
    transferPicks[i] = Number(button.dataset.choice);
    paintTransfer(i, transferPicks[i]);
  });
  readButton.addEventListener('click', () => {
    Lab.stopSpeech();
    const lang = Lab.lang;
    const inCall = state.call !== null && state.call < 3;
    const parts = stepTexts();
    const message = currentFeedback();
    if (message) {
      const right = state.pick === currentAnswer();
      parts.push(right ? (inCall ? U.accurate : U.safe) : U.retry, message);
    }
    const texts = parts.filter(Boolean).map(L);
    let i = 0;
    const readNext = ok => {
      if (ok === false || i >= texts.length) return;
      const text = texts[i++];
      Lab.speak(text, { lang, inner:i < texts.length, onend:readNext });
    };
    readNext(true);
  });

  const quizHost = $('#exitQuiz');
  Lab.quiz(quizHost, quiz, {count:quiz.length});
  $('.qtext', quizHost).tabIndex = -1;
  $('.feedback', quizHost).classList.add('pline');
  $('.feedback', quizHost).setAttribute('role', 'status');
  $('.feedback', quizHost).tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (event.target.closest('.qnext')) $('.qtext', quizHost).focus();
    else if (event.target.closest('.opt')) $('.feedback', quizHost).focus();
  });
  Lab.ready(() => {
    const upcoming = new Set(Lab.subject?.topics.filter(topic => topic.soon).map(topic => `${topic.id}.html`));
    $$('.lab-footer .pn a').forEach(link => {
      if (upcoming.has(link.getAttribute('href').split(/[?#]/, 1)[0])) link.remove();
    });
  });
  Lab.onLang(() => {
    caseNav.setAttribute('aria-label', L(U.scenarios));
    $('#locationNav').setAttribute('aria-label', L(U.locations));
    $('#tsunamiPhoto').alt = L(photoAlt);
    const voice = $('.lab-voice');
    const theme = $('.lab-theme');
    if (voice) voice.title = L(voiceLabel);
    if (theme) theme.title = L(Lab.UI.theme);
    [voice, theme].forEach(button => button?.setAttribute('aria-label', button.title));
    caseNav.innerHTML = drills.map(({title, icon}, i) => `<button type="button" data-scenario="${i}"><span class="case-icon" aria-hidden="true">${icon}</span>${t(title)}</button>`).join('');
    const footer = $('.lab-footer > p');
    if (footer) footer.textContent = L(footerText);
    renderTransfer();
    render();
  });
  addEventListener('labtheme', paintMap);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintMap);
})();
