(() => {
  const pair = (en, zh) => ({en, zh});
  const L = Lab.L;
  const $ = id => document.getElementById(id);
  const local = (en, zh) => L(pair(en, zh));
  function annotatePinyin(node) {
    if (document.querySelector('.lab-py')?.getAttribute('aria-pressed') === 'true') {
      window.LabPinyin?.annotate(node);
    }
  }
  const tools = {
    tube: ['Test tube', '试管', 'shìguǎn', 'Holds a small sample for observation or reaction. Heat only a suitable heat-resistant tube.', '盛放少量试样，供观察或进行反应。加热时须选用适合加热的试管。'],
    beaker: ['Beaker', '烧杯', 'shāobēi', 'Holds, mixes, or pours liquids. Its marks give a rough estimate of volume.', '盛放、混合或倾倒液体。杯上的刻度只能用来估测体积。'],
    flask: ['Conical flask', '锥形瓶', 'zhuīxíngpíng', 'Also called an Erlenmeyer flask. The wide base and narrow neck make it useful for swirling a liquid.', '瓶底宽、瓶颈窄，便于轻轻旋转振荡液体。'],
    cylinder: ['Graduated cylinder', '量筒', 'liángtǒng', 'Measures liquid volume. The narrow body and fine scale make the liquid level easier to read.', '量取液体体积。筒身较细、刻度较密，便于读数。'],
    dropper: ['Dropper', '胶头滴管', 'jiāotóu dīguǎn', 'Transfers a small amount of liquid one drop at a time.', '吸取少量液体并逐滴滴加。'],
    lamp: ['Alcohol lamp', '酒精灯', 'jiǔjīngdēng', 'A heat source used in some school labs under adult supervision.', '一些学校实验室使用的热源，须在成人指导下使用。'],
    tongs: ['Crucible tongs', '坩埚钳', 'gānguōqián', 'Grip a hot crucible or an evaporating dish that fits the jaws.', '夹持热坩埚或大小合适的蒸发皿。'],
    funnel: ['Funnel', '漏斗', 'lòudǒu', 'Guides liquid into a narrow opening. With filter paper it can separate an insoluble solid from a liquid.', '把液体引入细口容器。加上滤纸后，可分离不溶性固体和液体。'],
    dish: ['Evaporating dish', '蒸发皿', 'zhēngfāmǐn', 'Holds a solution while the solvent evaporates. Its wide, shallow shape exposes a large surface.', '用于蒸发溶液中的溶剂。皿口宽、皿身浅，可增大液面面积。'],
    balance: ['Balance', '天平', 'tiānpíng', 'Measures mass, usually in grams in a school lab. This model shows a digital balance.', '测量质量，学校实验室常用克作单位。模型中展示的是电子天平。'],
    spatula: ['Lab spatula', '药匙', 'yàoshí', 'Scoops small amounts of powder or fine solid particles.', '取用少量粉末状或细颗粒状固体药品。'],
    forceps: ['Forceps', '镊子', 'nièzi', 'Pick up small pieces of solid reagent.', '夹取小块固体药品。'],
    holder: ['Test-tube holder', '试管夹', 'shìguǎnjiā', 'Grips a test tube while it is being heated.', '给试管加热时用来夹持试管。']
  };
  const name = key => pair(tools[key][0], tools[key][1]);
  const use = key => pair(tools[key][3], tools[key][4]);
  const toolReading = key => pair(name(key).en + '. ' + use(key).en, name(key).zh + '。' + use(key).zh);
  const readingRule = pair('Stand the cylinder upright on a level surface. Line up your eye with the lowest point of the water’s meniscus. Looking down reads high. Looking up reads low.',
    '将量筒直立放在水平台面上。视线与水的凹液面最低点齐平时读数。俯视读数偏大，仰视读数偏小。');
  const toolTasks = [
    [pair('Measure 20 mL of water.', '量取 20 mL 水。'), ['beaker','cylinder','flask']],
    [pair('Add one drop of a liquid.', '滴加一滴液体。'), ['dropper','cylinder','funnel']],
    [pair('Measure a sample’s mass in grams.', '测量样品的质量，单位用克。'), ['dish','beaker','balance']],
    [pair('Support filter paper to separate an insoluble solid from a liquid.', '放置滤纸，分离液体中的不溶性固体。'), ['flask','funnel','dropper']],
    [pair('Move a hot crucible to a heat-safe surface.', '把热坩埚移到耐热台面。'), ['tongs','forceps','holder']],
    [pair('Scoop a small amount of powder.', '取少量粉末状药品。'), ['forceps','dish','spatula']]
  ];
  const toolAnswers = [1, 0, 2, 1, 0, 2];

  const step = (id, primary, notes) => ({id, primary, notes});
  const stations = {
    'transfer-station': [
      step('powder', 1, [
        pair('Powder can stick near the mouth or scatter. Guide it to the bottom with a paper trough.', '粉末容易粘在管口附近或撒落。用纸槽把粉末送到试管底部。'),
        pair('Scoop with the spatula. Slide the loaded trough to the bottom of the nearly horizontal tube, then slowly stand the tube up.', '用药匙取粉末。将试管近乎横放，用纸槽把粉末送到管底，再缓慢竖起试管。')
      ]),
      step('solid', 0, [
        pair('Place the piece at the mouth of the nearly horizontal tube. Raise the mouth slowly so the piece slides down.', '试管近乎横放，用镊子把药品放在管口。慢慢抬高管口，让药品滑到管底。'),
        pair('A falling piece can strike and break the bottom. Let it slide down gently.', '块状药品直接落下可能打破试管底部。让它沿内壁缓慢滑下。')
      ]),
      step('pour', 1, [
        pair('The bench can contaminate the stopper. A drip down the bottle can damage the exposed label.', '瓶塞接触台面可能沾上杂质。沿瓶壁流下的液滴可能损坏露在外面的标签。'),
        pair('Keep the stopper’s clean face off the bench. With the label toward your palm, pour steadily and then recap the bottle.', '瓶塞倒放，干净的一面不碰台面。标签朝向手心，缓缓倾倒，倒完及时盖塞。')
      ]),
      step('drop', 0, [
        pair('Hold the bulb up and release one drop. An untouched tip helps keep the liquids separate.', '胶头朝上，滴加一滴。尖端不接触容器，有助于防止试剂相互污染。'),
        pair('The tip can pick up traces of other chemicals. Keep it clear of both rim and wall.', '尖端可能沾上其他试剂。悬空滴加时，尖端不要碰到容器口或内壁。')
      ]),
      step('amount', 1, [
        pair('Half a tube can be far more than the activity needs. Use the specified amount or the minimum approved by the supervising adult.', '半试管可能远超过实验所需。按规定用量取用，或按现场成人同意的最少用量取用。'),
        pair('For approved textbook work, 1–2 mL is the usual liquid minimum. Use just enough solid to cover the bottom.', '在获准进行的教材实验中，液体一般取 1～2 mL，固体只需盖满试管底部。')
      ])
    ],
    'heat-station': [
      step('light', 0, [
        pair('A match lights the wick while the lamp stays upright. Keep lit lamps upright and apart.', '酒精灯保持平稳，用火柴点燃灯芯。点燃的酒精灯应直立摆放，彼此分开。'),
        pair('Stop here. Tilting a burning lamp can spill burning fuel.', '应立即停止。倾斜燃着的酒精灯可能使燃烧的酒精洒出。')
      ]),
      step('fill', 1, [
        pair('Leave more room above the liquid. Use at most one-third of the tube’s capacity for heating.', '液面上方要留出更多空间。加热时，液体不得超过试管容积的三分之一。'),
        pair('At most one-third leaves room above the liquid and reduces the risk of hot liquid splashing out.', '液体不超过试管容积的三分之一，可留出空间，降低热液飞溅的风险。')
      ]),
      step('angle', 0, [
        pair('Hold it with a test-tube holder and point the opening away from everyone, including yourself.', '用试管夹夹持试管，管口避开所有人，包括自己。'),
        pair('Hot liquid or vapor can leave the tube suddenly. Point the mouth toward a clear area.', '热液或蒸气可能突然从管口喷出。把管口转向无人处。')
      ]),
      step('warm', 1, [
        pair('A sudden temperature difference stresses the glass. Warm the tube evenly first.', '局部骤热容易使玻璃受力。先让试管均匀受热。'),
        pair('Preheat evenly to reduce temperature differences in the glass. Then heat the part that contains liquid.', '均匀预热可减小玻璃各处的温差。之后再加热液体所在部位。')
      ]),
      step('flame', 0, [
        pair('The outer flame is the hottest region in the textbook model. Keep the tube clear of the wick.', '按教材的火焰分层，外焰温度最高。加热时试管不要碰到灯芯。'),
        pair('The region near the wick has less oxygen and is cooler. Use the outer flame.', '灯芯附近的焰心氧气较少，温度较低。应该用外焰加热。')
      ]),
      step('cap', 1, [
        pair('Blowing can spread the flame. Use the lamp cap to cut off the air supply.', '吹气可能使火焰扩散。用灯帽盖灭，隔绝空气。'),
        pair('The cap cuts off the air supply. Let the lamp cool in place and set hot glassware down in the designated heat-safe area.', '灯帽盖住火焰，隔绝空气。让酒精灯原地冷却，把热玻璃仪器放到指定的耐热位置。')
      ])
    ],
    'care-station': [
      step('wash', 0, [
        pair('Move the brush gently. After rinsing again, look for a thin, even layer of water on the inside. Beads or streaks can mean the glass needs more cleaning.', '轻轻转动或上下移动试管刷。再冲洗后，观察水是否在内壁上铺成均匀的薄层。水珠或水流说明可能还没洗净。'),
        pair('Excess force can break the glass. Beads or streaks can show that residue remains.', '用力过猛可能损坏试管。内壁挂水珠或水成股流下，说明可能还有残留。')
      ]),
      step('connect', 1, [
        pair('Force can snap glass. Stop and ask the supervising adult to check the fit.', '硬推可能折断玻璃导管。应停下，请现场成人检查是否配套。'),
        pair('For this school setup, use water to moisten the glass. Support it near the joint and fit it gently with adult guidance.', '在此教材装置中，用水润湿玻璃导管口，在接头附近扶稳，在成人指导下轻轻转动插入。')
      ]),
      step('seal', 0, [
        pair('Choose a fitted stopper and press gently while twisting. This avoids loading the bottom against the bench.', '选大小合适的橡胶塞，轻轻转动着塞入。这样可避免试管底部顶着台面受力。'),
        pair('Hard pressure can break the test tube. Support the tube and use a gentle twist.', '用力下压可能使试管破裂。应扶稳试管，轻轻转动塞入。')
      ]),
      step('leak', null, [
        pair('With a large gap, the warming air escapes at the joint. No bubbles come out of the submerged tip in this model.', '接头缝隙较大时，受热的空气从缝隙逸出。在此模型中，浸在水里的导管口不冒气泡。'),
        pair('As the air warms, some escapes through the submerged tip as bubbles. When you let go, the air cools and water rises in the delivery tube.', '空气受热时，一部分从浸在水里的导管口冒出，形成气泡。松手后空气冷却，水沿导管上升。')
      ])
    ],
    'safe-station': [
      step('sign-flame', 0, [
        pair('The flame can warn of a flammability hazard. Read the full label and follow the supervising adult’s directions.', '火焰图常用来提示易燃危险。阅读完整标签，听从现场成人指导。'),
        pair('A flame or spark could ignite a flammable substance. Keep it away from ignition sources.', '明火或火花可能引燃易燃物。应远离点火源。')
      ]),
      step('sign-corrosion', 1, [
        pair('The symbol warns of corrosion. Read the label and use the protection required for that substance.', '这是腐蚀危险标志。阅读标签，按试剂要求做好防护。'),
        pair('Read the full label to find the specific hazard and the required protection.', '阅读完整标签，确认具体危害及所需防护。')
      ]),
      step('sign-irritant', 0, [
        pair('This pictogram can indicate skin or eye irritation. Read the label for the exact hazard.', '这个象形图可能提示皮肤或眼睛刺激。以标签上的具体说明为准。'),
        pair('This red diamond identifies a chemical hazard. An eyewash sign marks emergency equipment.', '红菱形表示化学品危害。洗眼器标志用于指示应急设备的位置。')
      ]),
      step('goggles', 1, [
        pair('Splashes can happen as work begins or at a nearby bench. Put on goggles before starting.', '刚开始操作时或附近台面都可能出现飞溅。应先戴好护目镜。'),
        pair('Goggles protect your eyes from splashes. Keep them on while the lab requires protection.', '护目镜可防止液体飞溅伤眼。在实验要求防护期间应一直佩戴。')
      ]),
      step('spill', 0, [
        pair('Keep people clear of the spill. The adult checks the label and decides how to clean it up.', '让周围的人远离洒漏处。现场成人查明试剂后决定怎样清理。'),
        pair('An unknown spill may injure you or spread if wiped. Stop and get adult help.', '自行擦拭可能造成伤害或扩大污染。应停止操作，请现场成人处理。')
      ]),
      step('splash', 1, [
        pair('Waiting delays rinsing, and rubbing can worsen injury. Begin flushing immediately.', '等待会耽误冲洗，揉眼睛可能加重伤害。应立即开始冲洗。'),
        pair('Hold the eyelids open and keep rinsing for at least 15 minutes while the adult arranges emergency help.', '撑开眼睑，持续冲洗至少 15 分钟，同时由现场成人安排紧急救助。')
      ]),
      step('burn', 0, [
        pair('Tell the adult immediately. Cool the burn under clean, cool running water for 5–20 minutes while the adult assesses it and arranges further care.', '立即报告现场成人。用清洁的流动凉水给伤处降温 5～20 分钟，同时由成人判断伤情并安排后续处理。'),
        pair('Ice can further injure the skin. Use clean, cool running water and get adult help.', '冰块可能进一步损伤皮肤。应使用清洁的流动凉水，并向现场成人求助。')
      ]),
      step('waste', 1, [
        pair('Even clean-looking leftovers can contaminate the stock. Follow the directions for the designated waste container.', '即使剩余试剂看起来很干净，也可能污染原试剂。按指示放入指定废物容器。'),
        pair('Use the designated container for this reagent. Ask the adult whenever the disposal route is unclear.', '把试剂放入对应的指定容器。若不清楚如何处理，应询问现场成人。')
      ])
    ]
  };
  const question = (en, zh, answers, answer, whyEn, whyZh) => ({
    q:pair(en, zh), options:answers.map(([english, chinese]) => pair(english, chinese)),
    answer, explain:pair(whyEn, whyZh)
  });
  const checkQuestions = {
    'check-tools': [
      question('Which of these instruments is designed to measure liquid volume?', '下列哪种仪器专门用来量取液体体积？',
        [['Beaker','烧杯'],['Digital balance','电子天平'],['Graduated cylinder','量筒'],['Conical flask','锥形瓶']], 2,
        'A graduated cylinder has a narrow body and fine volume marks.', '量筒的筒身较细，体积刻度较密。'),
      question('Which tool holds a test tube during heating?', '给试管加热时用什么夹持？',
        [['Test-tube holder','试管夹'],['Forceps','镊子'],['Lab spatula','药匙'],['Dropper','胶头滴管']], 0,
        'The test-tube holder grips the tube so your hand can stay away from hot glass.', '试管夹能夹稳试管，让手远离热玻璃。')
    ],
    'check-transfer': [
      question('Which action helps keep a dropper tip clean?', '哪种操作有助于保持滴管尖端洁净？',
        [['Touch the rim','碰容器口'],['Hold the tip above the opening','尖端悬在容器口上方'],['Dip it into the receiving liquid','伸入接收容器的液体中'],['Lay it on the bench','放在实验台上']], 1,
        'Keeping the tip clear helps prevent one reagent from contaminating another.', '尖端悬空可减少试剂相互污染。'),
      question('You look up at the bottom of the water meniscus. How does that change the reading?', '仰视水的凹液面最低点，读数会怎样？',
        [['It stays the same.','不变。'],['It is too high.','偏大。'],['The water rises.','液面升高。'],['It is too low.','偏小。']], 3,
        'From below, the line of sight crosses the front scale below the true level.', '仰视时，视线与前侧刻度的交点低于实际液面高度。')
    ],
    'check-heat': [
      question('A test tube is half full. Is it ready to heat?', '试管中液体占容积的一半，可以加热吗？',
        [['Yes, if held upright.','可以，直立夹持即可。'],['Yes, if capped.','可以，塞紧管口即可。'],['Reduce the fill to at most one-third.','应减少液量，使其不超过容积的三分之一。'],['Fill it completely first.','应先加满。']], 2,
        'At most one-third full leaves space above the liquid and reduces splashing risk.', '液体不超过容积的三分之一，可留出空间，降低飞溅风险。'),
      question('What comes just before heating one part of the tube?', '集中加热试管某一部位之前，应先做什么？',
        [['Preheat the tube evenly','先均匀预热试管'],['Seal the tube','塞紧试管口'],['Wet the outside','润湿试管外壁'],['Rest the tube on the wick','把试管放在灯芯上']], 0,
        'Even preheating reduces sudden temperature differences in the glass.', '均匀预热可减小玻璃各处突然出现的温差。')
    ],
    'check-care': [
      question('Which observation suggests a rinsed glass tube is clean?', '哪种现象表明冲洗后的玻璃试管已洗净？',
        [['The wall holds separate beads.','内壁挂有一颗颗水珠。'],['Water forms an even film.','水均匀附着在内壁上。'],['Water runs down in separate streams.','水成股流下。'],['The glass feels warm.','玻璃摸起来温热。']], 1,
        'A thin layer of water should spread across the inside of the clean glass.', '洗净后，水会在玻璃内壁上铺成均匀的薄层。'),
      question('In the hand-warming test, where do you look for bubbles?', '用手握法检查气密性时，应在哪里观察气泡？',
        [['Along the glass wall','玻璃管壁上'],['At the rubber joint in air','空气中的胶皮管接头处'],['At the tip below the water','浸在水中的导管口'],['Inside the empty test tube','空试管内']], 2,
        'In this setup the warmed air escapes through the submerged tip, where it becomes visible as bubbles.', '在这个装置中，受热的空气从浸在水中的导管口排出，形成可见气泡。')
    ],
    'check-safe': [
      question('What is the first response to an unknown bench spill?', '台面洒出不明液体，第一步应做什么？',
        [['Smell it','闻一闻'],['Wipe it up','自己擦掉'],['Rinse it into the sink','冲进水槽'],['Stop, warn people nearby, and report it','停止操作，提醒周围的人并报告']], 3,
        'Keeping people clear limits exposure. The supervising adult decides how to clean up.', '让周围的人远离洒漏处可以减少接触，由现场成人决定怎样清理。'),
      question('What should you do with an unknown leftover reagent?', '实验结束后，怎样处理不明剩余试剂？',
        [['Ask the adult which waste container to use','问现场成人应使用哪个废物容器'],['Mix it with another waste','与另一种废液混合'],['Return it to any open bottle','倒进任意敞口试剂瓶'],['Carry it out of the lab','带出实验室']], 0,
        'The waste route depends on the substance and the lab’s procedure.', '应根据试剂的性质和实验室规定选择处理方式。'),
      question('A chemical splashes into an eye. What should happen right away?', '化学试剂溅入眼睛，应立即做什么？',
        [['Wait for pain','等眼睛疼了再处理'],['Rub the eye','揉眼睛'],['Use the eyewash while someone gets adult help','马上用洗眼器冲洗，请旁人报告现场成人'],['Finish the procedure first','先完成实验操作']], 2,
        'Start rinsing immediately and keep the eyelids open. Have someone alert the supervising adult while you rinse.', '立即撑开眼睑开始冲洗，同时请旁人报告现场成人。')
    ]
  };
  const finalQuestions = [
    question('Which tool measures the mass of a powder sample?', '用什么仪器测量粉末试样的质量？',
      [['Conical flask','锥形瓶'],['Funnel','漏斗'],['Balance','天平'],['Graduated cylinder','量筒']], 2,
      'The balance measures mass, often recorded in grams.', '天平用来测量质量，实验室常用克作单位。'),
    question('For a powdered solid, which pair best guides it to the bottom of a test tube?', '要把粉末状固体送到试管底部，哪组工具最合适？',
      [['Forceps and a cap','镊子和灯帽'],['Spatula and paper trough','药匙和纸槽'],['Dropper and funnel','胶头滴管和漏斗'],['Tongs and test-tube brush','坩埚钳和试管刷']], 1,
      'Scoop with the spatula, then use a folded paper trough to carry the powder down the nearly horizontal tube.', '先用药匙取药，再用纸槽将粉末送到近乎横放的试管底部。'),
    question('How should the stopper rest on the bench while you pour?', '倾倒液体时，瓶塞应怎样放在台面上？',
      [['With its inner face down','接触瓶内的一面朝下'],['On the bottle’s rim','搁在瓶口边缘'],['Inside the receiving vessel','放进接收容器里'],['With its inner face up','接触瓶内的一面朝上']], 3,
      'Setting the stopper upside down keeps its clean face off the bench.', '瓶塞倒放，接触瓶内的一面就不会沾上台面的杂质。'),
    question('The correct water reading is 18 mL. From above, which reading could you get?', '水的正确读数为 18 mL。俯视时可能读到哪个数值？',
      [['19 mL','19 mL'],['17 mL','17 mL'],['16 mL','16 mL'],['15 mL','15 mL']], 0,
      'Looking down makes the apparent reading greater than the true volume. Here only 19 mL is greater than 18 mL.', '俯视时读数偏大。这些选项中只有 19 mL 大于 18 mL。'),
    question('There are five equal intervals from 15 mL to 20 mL. The lowest point of the water meniscus is three intervals above 15 mL. What is the reading?', '从 15 mL 到 20 mL 有 5 个相等的小格。凹液面最低点比 15 mL 高 3 个小格。读数是多少？',
      [['16 mL','16 mL'],['17 mL','17 mL'],['18 mL','18 mL'],['20 mL','20 mL']], 2,
      'The 5 mL span is split into five 1 mL intervals. Add three intervals to 15 mL to get 18 mL.', '5 mL 分成 5 小格，每格 1 mL。15 mL 加上 3 mL，得 18 mL。'),
    question('Which pair represents the school procedure for lighting and extinguishing an alcohol lamp?', '学校实验室里，点燃和熄灭酒精灯的正确方法是哪一组？',
      [['Use another lamp to light it, then use the cap.','用另一盏灯引燃，再用灯帽盖灭。'],['Use a match to light it, then use the cap.','用火柴点燃，再用灯帽盖灭。'],['Use a match to light it, then blow it out.','用火柴点燃，再用嘴吹灭。'],['Use another lamp to light it, then blow it out.','用另一盏灯引燃，再用嘴吹灭。']], 1,
      'A match lets the lamp stay upright during lighting. The cap cuts off the air supply.', '用火柴点燃时酒精灯可以保持直立。灯帽盖住火焰，隔绝空气。'),
    question('Which setup is appropriate for heating liquid in a test tube?', '哪种操作适合给试管里的液体加热？',
      [['Tube half full, held at 45° to the bench','液体占一半，试管与台面成 45°'],['Tube one-third full, pointed at someone','液体占三分之一，管口朝向他人'],['Tube one-third full, stoppered','液体占三分之一，管口塞紧'],['Tube at most one-third full, held at about 45° to the bench, open end pointed away from everyone','液体不超过三分之一，试管与台面约成 45°，敞开的管口避开所有人']], 3,
      'Leave space above the liquid and keep the open mouth pointed away from people.', '液面上方要留出空间，敞开的管口应避开所有人。'),
    question('Which sequence warms the test tube safely?', '怎样安排给试管加热的顺序？',
      [['Preheat evenly, then heat the part holding liquid with the outer flame.','先均匀预热，再用外焰加热液体所在部位。'],['Start at one spot beside the wick.','先在灯芯旁集中加热一处。'],['Focus on the liquid first, then preheat.','先集中加热液体，再预热。'],['Hold wet glass still over the flame.','将外壁有水的试管固定在火焰上。']], 0,
      'Even preheating reduces temperature differences. The outer flame is used for heating in this textbook setup.', '均匀预热能减小温差。教材中的这种装置用酒精灯外焰加热。'),
    question('No bubbles appear in a hand-warming airtightness test. What should you do next?', '用手握法检查气密性时，没有气泡冒出。下一步应做什么？',
      [['Start using the apparatus.','直接开始用这套装置做实验。'],['Push the stopper in as hard as possible.','使劲压紧橡胶塞。'],['Check the joints, whether the tip is submerged and clear, and whether the air warmed enough.','检查接头是否严密、导管口是否浸在水中、导管是否畅通，以及管内空气是否充分升温。'],['Heat the stoppered apparatus with a flame.','用明火加热塞好橡胶塞的装置。']], 2,
      'No bubbles can have several causes. Check the setup with the supervising adult before proceeding.', '不冒气泡可能有多种原因。由现场成人协助检查装置，再继续实验。'),
    question('A red diamond shows drops from test tubes attacking a hand and a metal bar. What does it indicate?', '红色菱形内，试管滴下的液体正在侵蚀手和金属条。它提示什么危险？',
      [['Flammability','易燃'],['Corrosion','腐蚀'],['Compressed gas','高压气体'],['An eyewash location','洗眼器位置']], 1,
      'The corrosion pictogram can warn about skin burns, serious eye damage, or corrosiveness to metals.', '腐蚀象形图可提示皮肤灼伤、严重眼损伤或金属腐蚀等危险。'),
    question('Someone gets a small heat burn from hot glass. Which is the right response?', '有人碰到热玻璃，造成小面积热烧伤。怎样应对？',
      [['Keep it quiet and finish the experiment.','先不说，做完实验再处理。'],['Put ice directly on it.','直接用冰块敷伤处。'],['Apply leftover reagent.','涂上剩余试剂。'],['Get adult help and cool it under clean, cool running water.','立即报告现场成人，用清洁的流动凉水降温。']], 3,
      'Cool running water helps cool the skin. The adult can assess the injury and arrange further care.', '流动凉水可以帮助伤处降温。由现场成人判断伤情并安排后续处理。'),
    question('Why should leftover reagent stay out of the stock bottle?', '为什么不能把剩余试剂倒回原瓶？',
      [['It could contaminate the stock.','可能污染原试剂。'],['It always adds water.','一定会带入水分。'],['The bottle must always be empty.','原瓶必须保持空瓶。'],['A clear liquid never needs disposal.','透明液体不需要处理。']], 0,
      'Even a small, invisible contaminant can affect the stock. Use the designated waste route.', '即使有少量看不见的杂质，也会影响原试剂。应按指定方式处理剩余试剂。')
  ];
  const sortConfig = {
    bins:[
      {id:'before',...pair('Before starting','开始前')},
      {id:'incident',...pair('If an incident occurs','发生意外时')},
      {id:'cleanup',...pair('During cleanup','收尾时')}
    ],
    items:[
      {bin:'before',...pair('Locate the eyewash so you know where it is if you need it.','提前确认洗眼器的位置，以便紧急时使用。')},
      {bin:'before',...pair('Tie back long hair.','扎好长发。')},
      {bin:'before',...pair('Put on splash goggles.','戴好防化学飞溅护目镜。')},
      {bin:'incident',...pair('Keep people clear of a spill.','让周围的人远离洒漏处。')},
      {bin:'incident',...pair('Report a burn immediately.','立即报告烧伤情况。')},
      {bin:'incident',...pair('Start the eyewash after an eye splash.','眼睛被溅到后立即用洗眼器冲洗。')},
      {bin:'cleanup',...pair('Put leftover reagent in the designated container.','把剩余试剂放入指定容器。')},
      {bin:'cleanup',...pair('Wash hands with soap and water at the end.','实验结束后用肥皂和水洗手。')}
    ]
  };
  const photos = [
    {...pair('Graduated cylinders in front of a wide beaker. Compare their shapes and scales.', '几个量筒放在一个宽口烧杯前。比较它们的形状和刻度。'),
      credit:'Horia Varlan', license:'CC BY 2.0',
      src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Graduated_Cylinders_and_Beaker_filled_with_Chemical_Compounds.jpg/960px-Graduated_Cylinders_and_Beaker_filled_with_Chemical_Compounds.jpg?utm_campaign=index&utm_content=thumbnail&utm_source=commons.wikimedia.org',
      page:'https://commons.wikimedia.org/wiki/File:Graduated_Cylinders_and_Beaker_filled_with_Chemical_Compounds.jpg'},
    {...pair('An alcohol lamp used as a laboratory heat source.', '作为实验室热源的酒精灯。'),
      credit:'Kvr.lohith', license:'CC BY-SA 4.0',
      src:'https://upload.wikimedia.org/wikipedia/commons/2/29/Laboratory_spirit_lamp.jpg?utm_campaign=index&utm_content=original&utm_source=commons.wikimedia.org',
      page:'https://commons.wikimedia.org/wiki/File:Laboratory_spirit_lamp.jpg'},
    {...pair('Crucible tongs. Look at the curved jaws and long handles.', '坩埚钳。观察弯曲的钳口和长手柄。'),
      credit:'Lilly_M', license:'CC BY-SA 3.0',
      src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Crucible-tongs-01.jpg/960px-Crucible-tongs-01.jpg?utm_campaign=index&utm_content=thumbnail&utm_source=commons.wikimedia.org',
      page:'https://commons.wikimedia.org/wiki/File:Crucible-tongs-01.jpg'}
  ];
  const drawingColor = {water:'#4caedc', solid:'#b77538', hot:'#fa9d36', flame:'#ffca71', red:'#bc292f'};
  const diagramTerms = {
    scale:pair('Scale','刻度'),
    base:pair('Base','底座'),
    bulb:pair('Rubber bulb','胶头'),
    rim:pair('Rim','容器口'),
    holder:pair('Tube holder','试管夹'),
    outerFlame:pair('Outer flame','外焰')
  };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let colors;
  function readColors() {
    const style = getComputedStyle(document.body);
    colors = Object.fromEntries(['ink','ink-2','surface','surface-2','line'].map(key => [key, style.getPropertyValue('--' + key).trim()]));
    colors.brand = style.getPropertyValue('--exhibit-accent').trim();
    colors.bad = style.getPropertyValue('--exhibit-alert').trim();
  }
  function prepare(canvas) {
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.width * scale);
    canvas.height = Math.round(canvas.height * scale);
    const g = canvas.getContext('2d');
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    return g;
  }
  function shape(g, path, fill, stroke, width = 2) {
    const figure = new Path2D(path);
    if (fill) { g.fillStyle = fill; g.fill(figure); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(figure); }
  }
  function poly(g, points, stroke, width = 2, fill) {
    g.beginPath();
    points.forEach(([x,y], index) => index ? g.lineTo(x,y) : g.moveTo(x,y));
    if (fill) { g.closePath(); g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  }
  function ellipse(g, x, y, rx, ry, fill, stroke, width = 2) {
    g.beginPath();
    g.ellipse(x,y,rx,ry,0,0,Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  }
  function rounded(g, x, y, w, h, radius, fill, stroke) {
    g.beginPath();
    g.roundRect(x,y,w,h,radius);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
  }
  function label(g, value, x, y, color = colors.ink, size = 20) {
    g.fillStyle = color;
    g.font = '700 ' + Math.max(size,g.minimumLabel) + 'px Segoe UI, Microsoft YaHei, sans-serif';
    g.textAlign = 'center';
    g.fillText(value,x,y);
  }
  function board(g, floor = 218) {
    g.minimumLabel = Math.ceil(14 * 520 / (g.canvas.clientWidth || 520));
    g.clearRect(0,0,520,285);
    g.fillStyle = colors.surface;
    g.fillRect(0,floor,520,285 - floor);
    poly(g, [[0,floor],[520,floor]], colors.line);
  }
  function arrow(g, x, y, ex, ey, color = colors.brand) {
    const a = Math.atan2(ey-y,ex-x);
    poly(g, [[x,y],[ex,ey],[ex-10*Math.cos(a-.48),ey-10*Math.sin(a-.48)]], color, 3);
    poly(g, [[ex,ey],[ex-10*Math.cos(a+.48),ey-10*Math.sin(a+.48)]], color, 3);
  }
  function warning(g, x, y, p) {
    const r = 15 + 3*Math.sin(p*Math.PI);
    ellipse(g, x, y, r, r, colors.surface, colors.bad, 3);
    label(g, '!', x, y+7, colors.bad, 21);
  }
  function waterDrop(g, x, y, size = 1) {
    g.save(); g.translate(x,y); g.scale(size,size);
    shape(g, 'M0 -11 C-1 -5 -8 1 -8 6 A8 8 0 0 0 8 6 C8 1 1 -5 0 -11Z', drawingColor.water);
    g.restore();
  }
  function beaker(g, x, y, fill = 0) {
    g.save(); g.translate(x, y);
    if (fill) shape(g, 'M-40 '+(-fill)+' H40 V-5 Q40 0 35 0 H-35 Q-40 0 -40 -5Z', '#4caedc73');
    shape(g, 'M-53 -97 L-41 -86 V-7 Q-41 0 -34 0 H34 Q41 0 41 -7 V-97', null, colors['ink-2'], 3);
    poly(g, [[-53,-97],[41,-97]], colors['ink-2'], 3);
    [-30,-49,-68].forEach(v => poly(g,[[23,v],[40,v]],colors['ink-2']));
    g.restore();
  }
  // The tube extends along local +x. The rounded end is a hemisphere in the model.
  const tubeRadius = 19;
  function uprightFillLength(length, fraction) {
    const r = tubeRadius;
    const volume = fraction*(length-r/3); // volume divided by pi * r^2
    if (volume >= 2*r/3) return volume+r/3;
    let low = 0, high = r;
    for (let i=0;i<16;i++) {
      const h = (low+high)/2;
      if (h*h*(r-h/3)/(r*r)<volume) low = h;
      else high = h;
    }
    return (low+high)/2;
  }
  function tiltedWaterSurface(length, angle, fraction) {
    const r = tubeRadius, dx = length/80;
    const slices = Array.from({length:80}, (_, i) => {
      const x = (i+.5)*dx;
      return { radius:x<r ? Math.sqrt(r*r-(r-x)**2) : r, y:x*Math.sin(angle) };
    });
    const total = slices.reduce((sum, slice) => sum+Math.PI*slice.radius**2, 0);
    let top = -length-r, bottom = r;
    for (let i=0;i<16;i++) {
      const mid = (top+bottom)/2;
      const wet = slices.reduce((sum, {radius,y}) => {
        const d = Math.max(-1,Math.min(1,(mid-y)/(radius*Math.cos(angle))));
        return sum+radius**2*(Math.acos(d)-d*Math.sqrt(1-d*d));
      },0);
      if (wet>total*fraction) top = mid;
      else bottom = mid;
    }
    return (top+bottom)/2;
  }
  function tube(g, x, y, angle, length = 166, waterY = null) {
    g.save(); g.translate(x,y); g.rotate(angle);
    const wall = new Path2D('M'+length+' -19 H19 A19 19 0 0 0 19 19 H'+length);
    if (waterY !== null) {
      g.save();
      g.clip(wall);
      g.rotate(-angle);
      g.fillStyle = '#4caedc95';
      g.fillRect(-length,waterY,length*2+20,length+30);
      g.restore();
    }
    g.strokeStyle = colors['ink-2']; g.lineWidth = 3; g.stroke(wall);
    ellipse(g,length,0,5,19,colors.surface,colors['ink-2'],3);
    g.restore();
  }
  function lamp(g, x, y, flame = 0) {
    g.save(); g.translate(x,y);
    shape(g,'M-15 -55 H15 L19 -45 Q50 -33 51 -8 Q50 0 40 0 H-40 Q-50 0 -51 -8 Q-50 -33 -19 -45Z','#4caedc45',colors['ink-2'],3);
    shape(g,'M-47 -18 Q0 -31 47 -18 Q52 -2 38 -2 H-38 Q-52 -2 -47 -18Z','#4caedc82');
    poly(g,[[0,-54],[0,-62]],colors.ink,5);
    if (flame > 0) {
      g.save(); g.globalAlpha = flame;
      shape(g,'M0 -122 C6 -104 27 -87 17 -69 Q0 -53 -17 -69 C-25 -85 -7 -106 0 -122Z',drawingColor.hot);
      shape(g,'M0 -103 C6 -89 15 -81 9 -69 Q0 -60 -9 -69 C-14 -81 -6 -91 0 -103Z',drawingColor.flame);
      shape(g,'M0 -80 Q13 -63 0 -63 Q-13 -63 0 -80Z','#594d63');
      g.restore();
    }
    g.restore();
  }
  function bottle(g, x, y, angle = 0, covered = false) {
    g.save(); g.translate(x,y); g.rotate(angle);
    shape(g,'M-16 -96 H16 V-80 Q38 -77 38 -61 V-5 Q38 0 33 0 H-33 Q-38 0 -38 -5 V-61 Q-38 -77 -16 -80Z','#bd8c5760',colors['ink-2'],3);
    rounded(g,-31,-51,62,28,4,colors.surface,colors.line);
    if (covered) shape(g,'M-24 -68 Q-12 -81 1 -78 L43 -58 L44 -11 L7 -15 Q-13 -20 -29 -35Z','#d7a279',colors['ink-2']);
    else poly(g,[[-20,-37],[20,-37]],colors['ink-2'],2);
    g.restore();
  }
  function dropper(g, x, y, angle = 0) {
    g.save(); g.translate(x,y); g.rotate(angle);
    shape(g,'M-6 -56 H6 L4 -13 L0 0 L-4 -13Z','#4caedc70',colors['ink-2'],2);
    rounded(g,-13,-88,26,33,11,colors.brand,colors['ink-2']);
    g.restore();
  }
  function person(g, x, y, scale = 1) {
    g.save(); g.translate(x,y); g.scale(scale,scale);
    ellipse(g,0,-52,18,18,colors.surface,colors['ink-2'],3);
    shape(g,'M-33 0 Q-32 -30 0 -30 Q32 -30 33 0',colors.surface,colors['ink-2'],3);
    g.restore();
  }
  function goggles(g, x, y, scale = 1, pale = false) {
    g.save(); g.translate(x,y); g.scale(scale,scale);
    const stroke = pale ? '#fff' : colors['ink-2'];
    shape(g,'M-50 -10 Q-43 -34 -24 -26 L-7 -21 H7 L24 -26 Q43 -34 50 -10 L52 10 Q33 29 16 17 L6 5 H-6 L-16 17 Q-33 29 -52 10Z',null,stroke,4);
    poly(g,[[-53,-2],[-64,-11]],stroke,4); poly(g,[[53,-2],[64,-11]],stroke,4);
    g.restore();
  }
  // Orthographic projection of revolved profiles and raised metal or plastic parts.
  const profiles = {
    tube:[[0,0],[12,4],[20,13],[23,26],[23,151],[25,154]],
    beaker:[[51,0],[56,6],[57,111],[59,116]],
    flask:[[61,0],[69,7],[66,20],[25,96],[19,110],[19,148],[23,151]],
    cylinder:[[49,0],[49,8],[24,12],[24,151],[27,154]],
    dropper:[[2,0],[7,20],[8,102],[13,107],[18,119],[17,143],[11,151],[0,155]],
    lamp:[[47,0],[57,8],[59,22],[51,40],[23,57],[18,67],[20,73]],
    funnel:[[8,0],[8,58],[63,124],[65,127]],
    dish:[[28,0],[45,6],[60,21],[68,37]]
  };
  function drawTool(g, key, turn) {
    board(g,218);
    ellipse(g,260,215,99,10,colors.line);
    const angle = turn*Math.PI/160 + .25;
    const tilt = .22 + (turn + 60)/680;
    const project = (x,y,z = 0) => {
      const depth = z*Math.cos(angle)+x*Math.sin(angle);
      return [260 + x*Math.cos(angle) - z*Math.sin(angle), 202 - y + depth*tilt];
    };
    const ring = (radius, height) => Array.from({length:41}, (_, i) => {
      const a = i*Math.PI/20;
      return project(radius*Math.cos(a),height,radius*Math.sin(a));
    });
    const outline = colors['ink-2'];
    if (profiles[key]) {
      const profile = profiles[key];
      const base = profile[0], rim = profile.at(-1);
      const left = profile.map(([radius,height]) => [260-radius,202-height]);
      const right = profile.map(([radius,height]) => [260+radius,202-height]).reverse();
      poly(g,[...left,...right],outline,3,key === 'dropper' ? '#4caedc60' : '#4caedc26');
      if (base[0]) poly(g,ring(base[0],base[1]),outline,2);
      if (key === 'dropper') {
        const [x,y] = project(0,130);
        rounded(g,x-16,y-28,32,49,15,colors.brand,outline);
      } else poly(g,ring(rim[0],rim[1]),outline,3,colors['surface-2']);
      if (key === 'lamp') {
        poly(g,[project(0,73),project(0,84)],colors.ink,5);
        poly(g,ring(52,21),null,0,'#4caedc50');
      }
      if (key === 'cylinder' || key === 'beaker') {
        const radius = key === 'cylinder' ? 24 : 57;
        const count = key === 'cylinder' ? 12 : 5;
        for (let i = 0; i < count; i++) {
          const y = 35 + i*(key === 'cylinder' ? 9 : 15);
          const from = i % 5 === 0 ? -.54 : -.38;
          poly(g,[project(from*radius,y,radius*Math.sqrt(1-from*from)),project(.15*radius,y,.99*radius)],outline,i%5===0?3:2);
        }
      }
      if (key === 'beaker' || key === 'dish') {
        const [x,y] = project(rim[0],rim[1],0);
        poly(g,[[x-6,y-2],[x+13,y-5],[x+6,y+9]],outline,2,colors.surface);
      }
      if (key === 'cylinder' || key === 'beaker') {
        const radius = key === 'cylinder' ? 24 : 57;
        const [x,y] = project(.15*radius,80,.99*radius);
        label(g,L(diagramTerms.scale),391,103,colors.ink);
        arrow(g,350,112,x+10,y);
      }
      if (key === 'cylinder') {
        label(g,L(diagramTerms.base),120,177,colors.ink);
        arrow(g,146,186,211,201);
      }
      return;
    }
    if (key === 'balance') {
      const box = (y, w, d) => [[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]].map(p => project(...p));
      const top = box(31,90,62), base = box(4,90,62);
      poly(g,[top[1],top[2],base[2],base[1]],outline,2,colors.line);
      poly(g,[top[2],top[3],base[3],base[2]],outline,2,colors['surface-2']);
      poly(g,top,outline,2,colors.surface);
      poly(g,ring(58,48),outline,3,'#4caedc50');
      const [x,y] = project(0,18,63);
      rounded(g,x-30,y-14,60,27,4,colors.ink);
      label(g,'0 g',x,y+6,colors.surface);
      return;
    }
    const metalLine = (points, wide = 7, color = outline) => poly(g,points.map(p => project(...p)),color,wide);
    if (key === 'spatula') {
      metalLine([[-77,70,8],[-51,76,1],[55,89,-9]],8);
      metalLine([[49,89,-9],[79,92,-13]],17,colors.brand);
    } else if (key === 'forceps') {
      metalLine([[-84,65,12],[-30,86,23],[67,109,-11],[79,103,-18],[62,93,-22],[-30,69,-9],[-84,65,5]],5);
    } else if (key === 'holder') {
      metalLine([[-89,67,12],[10,84,18],[40,105,10],[76,105,3]],15,outline);
      metalLine([[-89,61,-14],[10,75,-13],[45,77,-10],[76,100,3]],13,colors.brand);
      const [x,y] = project(15,81,13);
      ellipse(g,x,y,13,9,colors.surface,outline,3);
    } else {
      metalLine([[-62,68,27],[-36,77,21],[40,102,-25],[71,104,-32],[84,102,-21]],6);
      metalLine([[-62,68,-30],[-36,77,-23],[40,102,26],[71,104,33],[84,102,22]],6);
      for (const z of [-30,27]) {
        const [x,y] = project(-72,68,z);
        ellipse(g,x,y,17,11,colors.surface,outline,5);
      }
    }
  }

  function cylinderGeometry(volume, offset) {
    const tickY = n => 126 - (n - 20)*13;
    const eyeX = 63, scaleX = 179, meniscusX = 282;
    const low = tickY(volume), readY = tickY(volume + offset);
    const eyeY = low + (readY-low)*(meniscusX-eyeX)/(meniscusX-scaleX);
    return {tickY,eyeX,scaleX,meniscusX,low,readY,eyeY};
  }
  function drawCylinder(g, volume, offset) {
    board(g,239);
    const {tickY,eyeX,scaleX,meniscusX,low,readY,eyeY} = cylinderGeometry(volume,offset);
    rounded(g,174,29,216,204,13,colors.surface,colors['ink-2']);
    rounded(g,160,230,244,10,4,colors['surface-2'],colors['ink-2']);
    shape(g,'M179 '+(low-11)+' Q282 '+(low+11)+' 385 '+(low-11)+' V221 Q385 227 377 227 H187 Q179 227 179 221Z','#4caedc62');
    shape(g,'M179 '+(low-11)+' Q282 '+(low+11)+' 385 '+(low-11),null,'#247da8',3);
    for (let i=14;i<=26;i++) {
      const y = tickY(i), major = i%5===0;
      poly(g,[[scaleX,y],[scaleX+(major?30:15),y]],colors['ink-2'],major?3:2);
      if (major) label(g,i,152,y+6,colors.ink,18);
    }
    label(g,'mL',152,28,colors.ink,18);
    g.setLineDash([7,6]);
    poly(g,[[eyeX,eyeY],[meniscusX,low]],offset?colors.bad:colors.brand,2.8);
    g.setLineDash([]);
    ellipse(g,meniscusX,low,5,5,'#247da8');
    ellipse(g,scaleX,readY,6,6,colors.surface,offset?colors.bad:colors.brand,3);
    shape(g,'M' +(eyeX-27)+' '+eyeY+' Q'+(eyeX-7)+' '+(eyeY-30)+' '+(eyeX+14)+' '+eyeY+' Q'+(eyeX-7)+' '+(eyeY+25)+' '+(eyeX-27)+' '+eyeY+'Z',colors.surface,colors['ink-2'],3);
    ellipse(g,eyeX,eyeY,7,7,colors.ink);
    label(g,L(cylinderCopy.sight),83,265,colors['ink-2'],20);
    label(g,L(cylinderCopy.water),282,265,colors['ink-2'],20);
    label(g,L(diagramTerms.scale),218,52,colors['ink-2']);
    arrow(g,211,59,187,76);
    label(g,L(cylinderCopy.bottom),443,265,colors['ink-2']);
    poly(g,[[430,246],[430,low],[295,low]],colors.brand,1.5);
  }

  function transferDrawing(g, id, result, p) {
    const right = result === 'right', wrong = result === 'wrong';
    if (id === 'powder' || id === 'solid') {
      const a = right ? -.13 - (Math.PI/2-.13)*Math.max(0,(p-.45)/.55) : wrong ? -1.30 : -.13;
      g.save(); g.translate(144,181); g.rotate(a);
      tube(g,0,0,0);
      if (id === 'powder') {
        const x = right ? 212-178*Math.min(1,p/.45)+178*Math.max(0,(p-.58)/.42) : 205;
        if (!wrong && p < .97) shape(g,'M'+(x-16)+' 8 L'+(x+138)+' 8 L'+(x+134)+' 0 L'+(x-14)+' 0Z','#e8d3a8',colors['ink-2']);
        const grains = right ? Math.min(x,212-178*Math.min(1,p/.45))-5-20*Math.max(0,(p-.58)/.42) : wrong ? 158 : 196;
        for (let i=0;i<7;i++) ellipse(g,grains+i%4*5,wrong ? 3+Math.floor(i/4)*8 : 1+Math.floor(i/4)*5,2.6,2.6,drawingColor.solid);
      } else {
        const x = right ? 162-150*Math.max(0,(p-.43)/.57) : wrong ? 180-166*p*p : 194;
        if (!wrong && (!right || p < .44)) {
          poly(g,[[x+84,-25],[x+16,1],[x+5,6]],colors.ink,3);
          poly(g,[[x+84,-25],[x+17,13],[x+5,14]],colors.ink,3);
        }
        rounded(g,x-7,4,15,13,3,drawingColor.solid);
      }
      if (wrong) warning(g,id==='solid'?16:157,id==='solid'?38:-34,p);
      g.restore();
      label(g,local(id==='powder'?'Powder':'Solid piece',id==='powder'?'粉末状药品':'块状药品'),362,247);
    }
    if (id === 'pour') {
      const tilt = right ? .94*Math.min(1,p/.32,Math.max(0,(.92-p)/.23)) : 0;
      bottle(g,212,164,tilt,right&&p<.94);
      const fill = right ? 36*Math.max(0,Math.min(1,(p-.32)/.41)) : 0;
      beaker(g,331,218,fill);
      if (right && p>=.94) {
        rounded(g,193,59,38,10,3,colors['ink-2']);
        rounded(g,199,69,26,10,3,colors.brand);
      } else {
        rounded(g,104,204,39,11,3,colors['ink-2']);
        rounded(g,111,right?193:213,25,11,3,right?colors.brand:drawingColor.solid);
      }
      if (right && p>.32 && p<.73) {
        const spoutX = 212+96*Math.sin(tilt), spoutY = 164-96*Math.cos(tilt);
        shape(g,'M'+spoutX+' '+spoutY+' Q324 '+spoutY+' 335 '+(218-fill),null,drawingColor.water,4);
      }
      if (wrong) warning(g,151,205,p);
      if (right) label(g,local('Clean face up','瓶塞内面朝上'),125,250,colors.brand,18);
    }
    if (id === 'drop') {
      beaker(g,260,218,right && p>.72 ? 13 : 0);
      if (wrong) dropper(g,293,170,-.22);
      else dropper(g,260,93);
      if (right && p>.18 && p<.78) waterDrop(g,260,94 + 115*(p-.18)/.60,.62);
      if (right) {
        label(g,L(diagramTerms.bulb),380,28);
        arrow(g,302,22,277,22);
        label(g,L(diagramTerms.rim),110,129);
        arrow(g,145,122,203,122);
      }
      if (wrong) warning(g,335,172,p);
    }
    if (id === 'amount') {
      const fill = right ? Math.max(.04,p*.21) : wrong ? Math.max(.04,p*.5) : 0;
      const height = uprightFillLength(157,fill);
      tube(g,266,213,-Math.PI/2,157,fill ? -height : null);
      if (right || wrong) {
        const y = 213-height;
        arrow(g,407,y,291,y,right?colors.brand:colors.bad);
        label(g,right?'1–2 mL':'½',432,y+6,right?colors.brand:colors.bad);
      }
      if (wrong) warning(g,324,96,p);
    }
  }

  const heatingAngle = -Math.PI/4;
  const heatingSurface = tiltedWaterSurface(165,heatingAngle,1/3);
  const modelAngle = progress => Math.round(25 + progress*40);
  function heatDrawing(g, id, result, p) {
    const right = result==='right', wrong = result==='wrong';
    if (id === 'light') {
      lamp(g,304,219,right && p>.56?Math.min(1,(p-.56)*6):0);
      if (right) {
        const x = 155+149*Math.min(1,p/.56)-115*Math.max(0,(p-.59)/.41);
        poly(g,[[x-54,144],[x,157]],drawingColor.solid,6);
        ellipse(g,x,155,7,7,drawingColor.hot);
      } else {
        if (wrong) { lamp(g,111,219,1); warning(g,203,155,p); }
        if (!wrong) {
          poly(g,[[115,206],[164,199]],drawingColor.solid,5);
          ellipse(g,164,199,6,6,drawingColor.red);
        }
      }
      return;
    }
    if (id === 'fill') {
      const fill = right?p/3:wrong?p/2:0;
      tube(g,142,219,-Math.PI/2,171,fill ? -uprightFillLength(171,fill) : null);
      const lineY = 219-uprightFillLength(171,1/3);
      poly(g,[[165,lineY],[213,lineY]],colors.brand,2.5);
      label(g,'⅓',242,lineY+7,colors.brand,25);
      label(g,local('Maximum fill','最大装液量'),350,lineY+7,colors['ink-2'],19);
      if (wrong) warning(g,212,133,p);
      return;
    }
    if (id === 'cap') {
      lamp(g,260,218,right&&p>.90?(1-p)*10:1);
      const x = right ? 366-106*Math.min(1,Math.max(0,(p-.28)/.40)) : 366;
      const cappedY = right ? 211-130*Math.min(1,p/.28)+83*Math.max(0,(p-.68)/.32) : 211;
      rounded(g,x-23,cappedY-33,46,34,6,colors['ink-2'],colors.ink);
      ellipse(g,x,cappedY-32,23,5,colors.line,colors['ink-2']);
      if (wrong) { arrow(g,146,138,202,138,colors.bad); warning(g,198,87,p); }
      return;
    }
    if (id === 'angle') {
      const degrees = modelAngle(p), angle = -degrees*Math.PI/180;
      const x = 185, y = 212;
      const mouthX = x + 165*Math.cos(angle), mouthY = y + 165*Math.sin(angle);
      tube(g,x,y,angle,165,tiltedWaterSurface(165,angle,1/3));
      const holderX = x + 130*Math.cos(angle), holderY = y + 130*Math.sin(angle);
      poly(g,[[holderX-143,holderY-11],[holderX,holderY]],colors['ink-2'],9);
      ellipse(g,holderX,holderY,12,8,null,colors['ink-2'],4);
      poly(g,[[x,y],[x+92,y]],colors['ink-2']);
      g.beginPath();
      g.arc(x,y,49,angle,0);
      g.lineWidth = 2;
      g.strokeStyle = colors.brand;
      g.stroke();
      label(g,degrees+'°',x+76,y-17,colors.brand);
      const endX = mouthX + 32*Math.cos(angle), endY = mouthY + 32*Math.sin(angle);
      arrow(g,mouthX,mouthY,endX,endY,wrong ? colors.bad : colors.brand);
      if (wrong) {
        person(g,endX+30,endY+29,.57);
        warning(g,endX+51,Math.max(27,endY+9),p);
      } else {
        label(g,local('Clear area','无人处'),425,90,colors.brand);
      }
      return;
    }
    const swing = id==='warm' && right ? 22*Math.sin(p*Math.PI*4) : 0;
    const x = id==='warm'?222+swing:244;
    const y = id==='flame'&&wrong?147:340-x;
    lamp(g,245,219,1);
    tube(g,x,y,heatingAngle,165,heatingSurface);
    poly(g,[[x-82,y-50],[x+78,y-76]],colors['ink-2'],10);
    ellipse(g,x+78,y-77,14,9,null,colors['ink-2'],5);
    if (id==='warm' && right) {
      arrow(g,209,97,239,67);
      arrow(g,234,86,204,116);
      label(g,L(diagramTerms.holder),420,91);
      arrow(g,350,83,x+91,y-74);
    }
    if (id==='warm' && wrong) warning(g,212,120,p);
    if (id==='flame' && result) {
      const fy = right?105:151;
      arrow(g,376,fy,right?250:246,fy,right?colors.brand:colors.bad);
      label(g,right ? L(diagramTerms.outerFlame) : local('Near the wick','靠近灯芯'),407,fy-14,right?colors.brand:colors.bad,18);
      if (wrong) warning(g,296,180,p);
    }
  }

  function careDrawing(g, id, result, p) {
    const right = result==='right', wrong = result==='wrong';
    if (id==='wash') {
      tube(g,242,218,-Math.PI/2,162);
      if (right && p>.55) {
        shape(g,'M229 71 V194 Q229 205 240 205 M255 71 V194 Q255 205 246 205',null,drawingColor.water,4);
        label(g,local('Even film','均匀水膜'),389,158,colors.brand,20);
        arrow(g,345,144,269,144);
      } else {
        const y = right?67+40*Math.sin(p*Math.PI*3):wrong?113:43;
        poly(g,[[241,y-49],[241,y+26]],colors['ink-2'],4);
        for (let i=0;i<8;i++) poly(g,[[230,y+i*4],[252,y+i*4]],colors.brand,2.5);
      }
      if (wrong) {
        [[234,154],[250,178],[235,197]].forEach(([x,y])=>waterDrop(g,x,y,.40));
        warning(g,305,184,p);
      }
      return;
    }
    if (id==='connect') {
      poly(g,[[99,132],[247,132]],colors['ink-2'],13);
      poly(g,[[99,132],[247,132]],'#8ac8e1',7);
      const start = right ? 317-99*p : wrong ? 316-43*p : 316;
      shape(g,'M'+start+' 132 H370 Q414 132 420 176',null,colors.ink,20);
      shape(g,'M'+start+' 132 H370 Q414 132 420 176',null,colors.brand,12);
      if (right && p<.52) waterDrop(g,248,105+22*p,.62);
      if (wrong) warning(g,251,157,p);
      if (right) arrow(g,340,98,270,98);
      return;
    }
    const leak = id==='leak', tip = leak?166:77;
    const tight = result==='tight', gap = result==='gap';
    const cooling = tight && p>.72;
    tube(g,175,215,-Math.PI/2,127);
    if (leak) beaker(g,354,218,74);
    const y = leak?(gap?70:88):right?68+20*p:wrong?70:68;
    const path = 'M175 '+y+' V59 Q175 43 191 43 H338 Q354 43 354 63 V'+tip;
    shape(g,path,null,colors['ink-2'],8);
    shape(g,path,null,'#8ac8e1',4);
    rounded(g,156,y-13,38,20,4,colors.brand,colors['ink-2']);
    if (leak) {
      if (cooling) {
        const waterTop = 144-22*(p-.72)/.28;
        poly(g,[[354,tip],[354,waterTop]],drawingColor.water,4);
        label(g,local('Water rises','水柱上升'),437,112,colors.brand,19);
      } else if (tight && p>.18) {
        for (let i=0;i<4;i++) {
          const rise = ((p-.18)*3+i*.24)%1;
          ellipse(g,354+5*Math.sin(rise*8+i)*rise,tip-3-17*rise,2+rise*2,2+rise*2,colors.surface,'#247da8');
        }
        label(g,local('Bubbles','气泡'),436,112,colors.brand,19);
      }
      if (gap) {
        arrow(g,174,83,228,71);
        label(g,local('Air escapes','空气逸出'),287,78,colors.brand,17);
      }
      if (result && !cooling) shape(g,'M141 152 Q122 144 119 157 Q111 166 125 179 Q140 193 153 180 L161 159 Q157 151 150 157Z','#d7a279',colors['ink-2']);
    } else if (wrong) {
      arrow(g,175,24,175,49,colors.bad);
      warning(g,225,194,p);
    }
  }

  function hazard(g, id, x = 260, y = 119) {
    g.save(); g.translate(x,y);
    poly(g,[[0,-76],[76,0],[0,76],[-76,0]],drawingColor.red,7,'#fff');
    if (id==='sign-flame') {
      shape(g,'M-32 29 H32 V34 H-32Z M0 -46 C1 -20 19 -25 16 -10 C24 -14 26 -20 26 -23 C47 16 24 29 5 27 C12 22 4 13 0 6 C-2 16 -11 19 -6 27 C-27 27 -43 9 -25 -12 C-28 5 -17 2 -17 -12 C-10 -19 -3 -30 0 -46Z','#121212');
    } else if (id==='sign-corrosion') {
      shape(g,'M-35 -31 L-14 -19 L-17 -13 L-38 -25Z M7 -34 L29 -22 L26 -16 L4 -28Z M-34 15 H-6 V20 H-34Z M3 16 Q12 13 17 17 L24 15 Q37 10 39 15 L30 23 L20 28 L1 23Z','#121212');
      shape(g,'M-16 -10 Q-10 0 -16 0 Q-22 0 -16 -10Z M24 -14 Q31 -3 24 -3 Q17 -3 24 -14Z','#121212');
    } else {
      rounded(g,-6,-41,12,51,5,'#121212');
      ellipse(g,0,25,7,7,'#121212');
    }
    g.restore();
  }
  function safetyDrawing(g, id, result, p) {
    const right = result==='right', wrong = result==='wrong';
    if (id.startsWith('sign-')) {
      hazard(g,id);
      label(g,L(exhibits[id].title),260,249,colors.brand);
      return;
    }
    if (id==='goggles') {
      rounded(g,99,53,112,112,56,'#255ea2');
      goggles(g,155,110,.72,true);
      person(g,356,206,1.7);
      if (right) goggles(g,237+119*p,116,.46);
      if (wrong) warning(g,410,126,p);
    }
    if (id==='spill') {
      shape(g,'M111 185 Q124 160 170 173 Q199 173 208 187 Q195 207 151 200 Q113 204 111 185Z','#4caedca0',colors['ink-2']);
      bottle(g,112,153,1.32);
      person(g,256+(right?57*p:wrong?-42*p:0),180,1);
      person(g,413,180,1.13);
      if (right) {
        arrow(g,246,80,356,80);
        label(g,local('Alert the adult','报告现场成人'),352,56,colors.brand,20);
      }
      if (wrong) warning(g,199,150,p);
    }
    if (id==='splash' || id==='burn') {
      const eye = id==='splash';
      rounded(g,68,64,115,104,10,eye?'#247448':colors['surface-2'],eye?null:colors.line);
      if (eye) {
        shape(g,'M83 102 Q125 60 167 102 Q125 135 83 102Z',null,'#fff',3);
        ellipse(g,125,101,10,10,'#fff');
        shape(g,'M92 132 L99 123 M112 139 L117 129 M139 139 L134 129 M159 132 L152 123',null,'#fff',3);
        label(g,local('Eyewash','洗眼器'),125,192,colors['ink-2'],18);
        person(g,338,197,1.38);
        shape(g,'M283 149 H391 Q382 177 337 177 Q292 177 283 149Z',colors.surface,colors['ink-2'],3);
        if (right) {
          shape(g,'M302 145 Q310 113 330 126 M373 145 Q365 113 345 126',null,drawingColor.water,3);
          for (const x of [330,345]) waterDrop(g,x,125+6*Math.sin(p*18),.3);
        }
      } else {
        const c = colors['ink-2'];
        shape(g,'M297 148 L327 154 L358 146 Q375 147 369 158 L352 166 L401 172 Q409 186 392 193 L326 194 L293 178Z','#d7a279',c,3);
        ellipse(g,349,173,12,8,'#b25a44');
        shape(g,'M286 135 V85 Q286 70 304 70 H344 Q361 70 361 91 V99',null,c,12);
        if (right) for (let i=0;i<5;i++) waterDrop(g,360-i*2,105+(p*63+i*15)%62,.46);
        if (wrong) {
          rounded(g,321,140,28,25,5,'#b3e6f1',colors['ink-2']);
          poly(g,[[328,147],[339,147],[342,156]],'#fff',2);
        }
        label(g,local(right?'Cool water':'Ice',right?'凉水':'冰块'),125,127,colors['ink-2'],18);
        waterDrop(g,123,96,.69);
      }
      if (wrong) warning(g,412,129,p);
    }
    if (id==='waste') {
      bottle(g,116,210);
      rounded(g,293,145,135,69,10,'#4caedc35',colors['ink-2']);
      if (right) rounded(g,303,138,114,13,5,colors['surface-2'],colors['ink-2']);
      else rounded(g,289,138,143,13,5,colors['ink-2']);
      label(g,local('Lab waste','实验废物'),361,188,colors.ink,19);
      beaker(g,232+(right?129*p:wrong?-112*p:0),132,24);
      if (right && p>.63) arrow(g,451,104,417,153);
      if (wrong) warning(g,170,164,p);
    }
  }
  const drawStation = {
    'transfer-station':transferDrawing, 'heat-station':heatDrawing,
    'care-station':careDrawing, 'safe-station':safetyDrawing
  };
  function button(text, cls = 'tbtn') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = L(text);
    return b;
  }
  function setUpTools() {
    const g = prepare($('tool-view')), turn = $('tool-turn'), container = $('tool-buttons');
    let active = 'cylinder', frame = 0;
    const redraw = () => drawTool(g,active,Number(turn.value));
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    function setTool(key) {
      active = key;
      $('tool-name').textContent = L(name(key));
      const info = tools[key];
      $('tool-translation').textContent = local(info[1] + ' · ' + info[2],info[0]);
      $('tool-use').textContent = L(use(key));
      annotatePinyin($('tool-info'));
      for (const b of container.children) b.setAttribute('aria-pressed',String(b.dataset.tool === key));
      redraw();
    }
    const cancelIntro = playOnView(g.canvas, () => {
      if (reducedMotion.matches) return;
      const start = performance.now();
      const swing = time => {
        const point = Math.min(1,(time-start)/2300);
        drawTool(g,active,Number(turn.value) + 28 * Math.sin(Math.PI*point) ** 2);
        if (point < 1) frame = requestAnimationFrame(swing);
      };
      frame = requestAnimationFrame(swing);
    });
    turn.oninput = () => { cancelIntro?.(); stop(); $('tool-degrees').value = turn.value + '°'; redraw(); };
    $('tool-speak').onclick = () => Lab.speak(L(toolReading(active)));
    reducedMotion.addEventListener('change',() => { stop(); redraw(); });
    Lab.onLang(() => {
      const focus = document.activeElement?.dataset.tool;
      container.setAttribute('aria-label',local('Apparatus gallery','仪器图鉴'));
      container.replaceChildren(...Object.keys(tools).map(key => {
        const b = button(name(key));
        b.dataset.tool = key;
        b.onclick = () => { cancelIntro?.(); stop(); setTool(key); };
        return b;
      }));
      if (focus) container.querySelector('[data-tool="' + focus + '"]')?.focus({preventScroll:true});
      setTool(active);
    });
    return redraw;
  }

  function setUpToolGame() {
    const game = $('tool-game');
    const pick = selector => game.querySelector('[data-game-' + selector + ']');
    let task = 0, selected = null;
    const solved = new Set();
    function renderResult() {
      const [prompt, keys] = toolTasks[task];
      const outcome = selected === null ? '' : selected === toolAnswers[task] ? 'right' : 'wrong';
      const score = solved.size === toolTasks.length ? gameCopy.star : pair(
        'Solved ' + solved.size + ' of ' + toolTasks.length,
        '已解答 ' + solved.size + ' / ' + toolTasks.length + ' 题');
      pick('score').textContent = L(score);
      pick('prompt').textContent = L(prompt);
      const message = selected === null ? '' : L(outcome === 'right' ? gameCopy.correct : gameCopy.retry) + local(' ','') + L(use(keys[selected]));
      pick('feedback').textContent = message;
      for (const [i,b] of Array.from(pick('choices').children).entries()) {
        if (i === selected) b.dataset.result = outcome;
        else delete b.dataset.result;
      }
      pick('next').disabled = !solved.has(task) || task === toolTasks.length - 1;
    }
    function renderTask() {
      pick('choices').replaceChildren(...toolTasks[task][1].map((key, i) => {
        const b = button(name(key));
        b.onclick = () => {
          selected = i;
          if (i === toolAnswers[task]) solved.add(task);
          renderResult();
        };
        return b;
      }));
      renderResult();
    }
    function move(index) {
      task = index;
      selected = null;
      renderTask();
      pick('choices').firstElementChild.focus();
    }
    pick('next').onclick = () => move(task+1);
    pick('reset').onclick = () => { solved.clear(); move(0); };
    Lab.onLang(renderTask);
  }
  const gameCopy = {
    correct:pair('Correct.', '选对了。'),
    retry:pair('Try another tool.', '试试另一种仪器。'),
    star:pair('★ All six tasks solved.', '★ 六项任务全部完成。')
  };

  const cylinderCopy = {
    above:pair('Your sightline crosses a higher mark. The water level stays fixed.', '视线与更高的刻度相交，液面高度不变。'),
    below:pair('Your sightline crosses a lower mark. The water level stays fixed.', '视线与更低的刻度相交，液面高度不变。'),
    level:pair('Your eye lines up with the lowest point. The reading matches the water level.', '视线与凹液面最低点齐平，读数与实际液量一致。'),
    sight:pair('Sightline', '视线'),
    water:pair('Water', '水'),
    bottom:pair('Water curve', '凹液面')
  };


  const heroCopy = {
    closed:pair('Tight joint. Air reaches the submerged tip and forms bubbles.', '接头严密。空气从水下管口排出，形成气泡。'),
    small:pair('Small gap. Some air escapes at the joint.', '缝隙较小。一部分空气从接头逸出。'),
    open:pair('Wide gap. Most air escapes before it reaches the water.', '缝隙较大。大部分空气在到达水面前就已逸出。'),
    pause:pair('Pause motion','暂停动画'),
    resume:pair('Play motion','播放动画'),
    still:pair('Reduced motion','已减少动态效果')
  };

  function drawHero(g, time, gap) {
    const sky = g.createLinearGradient(0,0,640,390);
    sky.addColorStop(0,'#0c2031');
    sky.addColorStop(1,'#08151e');
    g.fillStyle = sky;
    g.fillRect(0,0,640,390);
    const glow = g.createRadialGradient(414,286,15,388,241,290);
    glow.addColorStop(0,'#287f8e55');
    glow.addColorStop(1,'#287f8e00');
    g.fillStyle = glow;
    g.fillRect(0,0,640,390);

    g.strokeStyle = '#74beb219';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 17; x < 640; x += 28) { g.moveTo(x,0); g.lineTo(x,390); }
    for (let y = 13; y < 390; y += 28) { g.moveTo(0,y); g.lineTo(640,y); }
    g.stroke();

    ellipse(g,329,351,273,18,'#010c14a8');
    const glass = g.createLinearGradient(117,0,230,0);
    glass.addColorStop(0,'#80e4e89c');
    glass.addColorStop(.2,'#5ad7da2b');
    glass.addColorStop(.75,'#27485e38');
    glass.addColorStop(1,'#87f3ef94');
    const warmth = g.createRadialGradient(176,276,10,176,276,105);
    warmth.addColorStop(0,'#ffb76758');
    warmth.addColorStop(1,'#ffb76700');
    g.fillStyle = warmth;
    g.fillRect(67,167,218,198);
    shape(g,'M143 167 H212 V306 Q212 343 178 343 Q143 343 143 306Z',glass,'#9ad7df',2);
    shape(g,'M151 180 V304 Q151 326 166 332',null,'#d1f9fc8c',3);
    ellipse(g,177,162,39,8,'#a1d4cb','#d8faf4',2);
    rounded(g,145,139,64,26,6,'#315d61','#8fbbb3');

    // Stretch the joint along the vertical pipe so the gap itself stays visible.
    const collar = 108 - gap * .26;
    const pipe = 'M177 146 V43 Q177 28 194 28 H425 Q450 28 450 52 V279';
    shape(g,pipe,null,'#537a87',21);
    shape(g,pipe,null,'#203b4a',15);
    shape(g,'M171 145 V48 Q171 22 195 22 H425 Q456 22 456 50 V278',null,'#a8ecf2a1',2);
    if (gap > 0) {
      rounded(g,163,collar+11,29,Math.max(2,108-collar),2,'#0d2230');
      poly(g,[[166,collar+11],[189,collar+11]],'#bce2d8',2);
    }
    rounded(g,161,collar,32,13,5,'#355e63','#8abeae');
    rounded(g,160,116,34,11,4,'#315358','#82a3a3');
    poly(g,[[177,134],[177,147]],'#91bed0',3);

    // Fade the hand contact at the point where the glass overlaps it.
    shape(g,'M62 343 L94 292 Q108 267 131 256 L155 244 Q165 244 164 255 L150 267 L177 257 Q192 253 195 262 Q197 270 184 277 L169 284 L191 277 Q206 271 211 282 Q214 290 199 298 L172 312 Q157 333 143 349 L131 361Z',
      '#aa745d','#d6a489',2);
    shape(g,'M94 325 Q121 292 158 286 M128 331 Q142 316 166 310',null,'#7749418c',2);

    const water = g.createLinearGradient(0,212,0,346);
    water.addColorStop(0,'#2ec4ba72');
    water.addColorStop(.95,'#0e6373cf');
    const surface = 215 + Math.sin(time*2) * 1.1;
    shape(g,`M344 ${surface} Q383 ${surface-8} 450 ${surface} T556 ${surface} V325 Q556 342 538 342 H363 Q344 342 344 325Z`,water);
    shape(g,`M344 ${surface} Q383 ${surface-8} 450 ${surface} T556 ${surface}`,null,'#82f2d9b8',2);
    shape(g,'M326 166 L343 180 V326 Q343 347 364 347 H536 Q557 347 557 326 V169',null,'#97ced7',3);
    ellipse(g,442,165,116,13,null,'#a1dbe393',2);
    shape(g,'M352 201 V316 Q354 331 364 334 M547 197 V322',null,'#d2fcf58a',3);
    for (let i=0; i<5; i++) poly(g,[[529,308-i*24],[553,308-i*24]],'#b2dfd880',2);

    const split = 1 - gap/100;
    for (let i=0; i<10; i++) {
      const t = (time * .47 + i / 10) % 1;
      const routesToWater = i < Math.round(split * 10);
      if (routesToWater) {
        const distance = t * 669;
        const x = 177 + Math.max(0,Math.min(273,distance-145)) - 2;
        const y = distance < 145 ? 173-distance : 28+Math.max(0,distance-418);
        ellipse(g,x,y,2.4,2.4,'#d6fff0');
      } else {
        const drift = Math.max(0,(t-.64)/.36);
        const y = t < .64 ? 176-(176-(collar+15))*t/.64 : collar+15 - drift*(38+(i%3)*5);
        const x = 178 + drift*(64+(i%4)*11);
        ellipse(g,x,y,2.6,2.6,`rgba(255,200,135,${1-drift*.9})`);
      }
    }
    const bubbleCount = Math.round(8*split);
    for (let i=0; i<bubbleCount; i++) {
      const t = (time * (.6+i*.035) + i*.23) % 1;
      const x = 450 + Math.sin(t*5+i)*t*(16+i*2);
      const y = 279 - t*62;
      const radius = 3 + 5*t;
      const alpha = Math.min(1,(1-t)*6);
      ellipse(g,x,y,radius,radius,'#163c4c',`rgba(168,255,231,${alpha})`,1.6);
      ellipse(g,x-radius*.3,y-radius*.45,1,1,`rgba(255,255,255,${alpha})`);
    }
    if (bubbleCount) {
      for (let i=0; i<2; i++) {
        const t = (time*.75+i*.5)%1;
        ellipse(g,450,surface+1,5+35*t,1.5+5*t,null,`rgba(174,246,225,${(1-t)*.75*split})`,1.4);
      }
    }
    poly(g,[[129,102],[148,102],[161,113]],'#91c1c8',1.5);
    poly(g,[[479,274],[466,274],[454,280]],'#91c1c8',1.5);
  }

  function setUpHero() {
    const g = prepare($('leak-hero-view'));
    const gap = $('hero-gap'), motion = $('hero-motion');
    const result = $('hero-result');
    let time = .63, previous = null, frame = 0, visible = true, paused = false;
    function draw() { drawHero(g,time,Number(gap.value)); }
    function tick(now) {
      if (previous !== null) time += Math.min(.05,(now-previous)/1000);
      previous = now;
      draw();
      frame = requestAnimationFrame(tick);
    }
    function schedule() {
      cancelAnimationFrame(frame);
      previous = null;
      frame = visible && !document.hidden && !paused && !reducedMotion.matches ? requestAnimationFrame(tick) : 0;
    }
    function updateCopy() {
      const value = Number(gap.value);
      $('hero-gap-value').value = value + '%';
      const text = L(value === 0 ? heroCopy.closed : value < 50 ? heroCopy.small : heroCopy.open);
      if (result.textContent !== text) result.textContent = text;
      motion.textContent = L(reducedMotion.matches ? heroCopy.still : paused ? heroCopy.resume : heroCopy.pause);
      motion.disabled = reducedMotion.matches;
    }
    gap.oninput = () => { updateCopy(); draw(); };
    motion.onclick = () => { paused = !paused; updateCopy(); schedule(); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      }).observe(g.canvas);
    }
    document.addEventListener('visibilitychange',schedule);
    reducedMotion.addEventListener('change',() => { updateCopy(); schedule(); });
    Lab.onLang(updateCopy);
    draw();
    schedule();
  }


  // Each scene opens at a useful point in the demonstrated setup.
  const scene = (title, caption, variants, still = .62) => ({title, caption, variants, still});
  const exhibits = {
    drop: scene(pair('A single drop', '一滴液体'),
      pair('Follow the falling drop. Look for the space between the tip and the rim.', '追踪落下的液滴，留意滴管尖端与容器口的间距。'),
      [pair('Tip above the rim', '滴管悬空'), pair('Tip against the glass', '滴管碰到内壁')], .49),
    powder: scene(pair('Powder on a paper trough', '用纸槽送入粉末'),
      pair('The folded paper carries the grains past the mouth of the tube.', '对折的纸槽载着粉末穿过管口，送到管底。'),
      [pair('Paper trough', '使用纸槽'), pair('Direct pour', '直接倒入')], .38),
    solid: scene(pair('A solid piece on the slide', '让固体沿管壁滑下'),
      pair('Follow the solid piece along the glass. Compare a slide with a fall.', '沿着玻璃看固体的运动，比较滑下和落下。'),
      [pair('Slide along the wall', '沿管壁滑下'), pair('Drop from the mouth', '从管口落下')]),
    pour: scene(pair('Pour from a reagent bottle', '从试剂瓶倒出液体'),
      pair('Find the stopper beside the bottle. Follow the stream into the beaker.', '找到瓶旁的瓶塞，再观察流入烧杯的液流。'),
      [pair('Clean face up', '瓶塞内面朝上'), pair('Clean face down', '瓶塞内面朝下')], .59),
    amount: scene(pair('A small sample', '少量试样'),
      pair('Compare the small sample at the bottom with a half-full tube.', '比较管底的少量试样和半试管液体。'),
      [pair('1–2 mL sample', '取 1～2 mL'), pair('Half a tube', '装半试管')], 1),
    warm: scene(pair('Even preheating', '均匀预热'),
      pair('Follow the arrows as the holder moves the glass past the flame.', '顺着箭头，观察试管夹带动玻璃试管掠过火焰。'),
      [pair('Sweep the tube', '来回移动试管'), pair('Hold one spot still', '停在同一个位置')], .46),
    light: scene(pair('Lighting the lamp', '点燃酒精灯'),
      pair('Watch the match approach the wick. The lamp stays on the bench.', '观察火柴靠近灯芯，酒精灯平稳地放在台面上。'),
      [pair('Match', '火柴'), pair('Another lit lamp', '另一盏燃着的灯')], .75),
    fill: scene(pair('Space above the liquid', '液面上方的空间'),
      pair('Compare the top of the liquid with the one-third mark.', '将液面与三分之一刻度线比较。'),
      [pair('One-third fill', '装三分之一'), pair('Half fill', '装二分之一')], 1),
    angle: scene(pair('The open end at 45°', '斜持试管，管口敞开'),
      pair('The angle is measured up from the bench. Follow the open end.', '从台面向上量取角度，再观察敞开的管口朝向。'),
      [pair('Point into clear space', '朝向无人处'), pair('Point toward a person', '朝向有人处')], .5),
    flame: scene(pair('Layers of the flame', '火焰的各层'),
      pair('Compare the outer flame with the darker area near the wick.', '比较外焰与紧贴灯芯的深色区域。'),
      [pair('Outer flame', '外焰'), pair('Near the wick', '靠近灯芯')], .6),
    cap: scene(pair('Cover the flame', '盖灭酒精灯'),
      pair('Follow the cap as it rises, passes over the wick, and comes down.', '观察灯帽抬起、移到灯芯上方，再落下。'),
      [pair('Lower the cap', '盖上灯帽'), pair('Blow toward the flame', '朝火焰吹气')], .84),
    leak: scene(pair('The hand-warming test', '手握法检查气密性'),
      pair('Warm the air, then let it cool. The joint and the submerged tip show two possible paths.', '先捂暖，再松手冷却。观察接头和水下管口两条路径。'),
      [pair('Tight joint', '严密接头'), pair('Gap in the joint', '接头有缝隙')], .52),
    wash: scene(pair('A film of water', '观察内壁水膜'),
      pair('Watch the inner wall after rinsing. Compare a film with separate beads.', '观察冲洗后的内壁，比较均匀水膜和分散水珠。'),
      [pair('Even water film', '均匀水膜'), pair('Separate beads', '分散水珠')], .78),
    connect: scene(pair('Connect the glass tube to the rubber tubing', '连接玻璃导管与胶皮管'),
      pair('Track the glass end and rubber tubing where they meet.', '观察玻璃导管口与胶皮管相接的位置。'),
      [pair('Moisten and twist gently', '润湿后轻轻转动'), pair('Push hard from far away', '握住远端硬推')], .65),
    seal: scene(pair('Fit a rubber stopper', '装上橡胶塞'),
      pair('Watch the stopper seat at the mouth of the supported tube.', '观察橡胶塞如何装入扶稳的试管口。'),
      [pair('Support and twist', '扶稳后转动塞入'), pair('Push against the bench', '抵住台面硬压')], .76),
    splash: scene(pair('Water at the eyewash', '洗眼器喷水'),
      pair('Look for the eyewash sign beside the two water jets.', '在两股水流旁找到洗眼器标志。'),
      [pair('Start rinsing immediately', '立即冲洗'), pair('Delay rinsing', '延后冲洗')], .6),
    'sign-flame': scene(pair('Flame pictogram', '火焰象形图'),
      pair('A black flame sits inside the red diamond.', '红菱形内是黑色火焰。'), null),
    'sign-corrosion': scene(pair('Corrosion pictogram', '腐蚀象形图'),
      pair('Drops from two tubes attack a hand and a metal bar.', '两根试管滴出的液体正在腐蚀手和金属条。'), null),
    'sign-irritant': scene(pair('Exclamation mark pictogram', '感叹号象形图'),
      pair('Notice the black exclamation mark inside the red diamond.', '观察红菱形内的黑色感叹号。'), null),
    goggles: scene(pair('Splash goggles', '防化学飞溅护目镜'),
      pair('The blue goggles sign reminds you to protect your eyes before work begins.', '蓝色护目镜标志提醒你在实验开始前做好眼部防护。'),
      [pair('Goggles on before work', '开始前戴好护目镜'), pair('Start without goggles', '未戴护目镜就开始')], 1),
    spill: scene(pair('Step away from a spill', '远离洒漏处'),
      pair('Follow the student as they step away and signal the teacher.', '观察学生远离洒漏处，向老师示意。'),
      [pair('Stop and alert the teacher', '停下并报告老师'), pair('Approach the spill', '靠近洒漏处')], .68),
    burn: scene(pair('Cool a small heat burn', '给小面积热烧伤降温'),
      pair('Look for clean, cool running water over the burned area.', '观察清洁的流动凉水如何冲过烧伤处。'),
      [pair('Cool running water', '流动凉水'), pair('Ice on the skin', '直接冰敷')], .61),
    waste: scene(pair('Labeled waste container', '贴有标签的废物容器'),
      pair('Track the leftover liquid toward the designated waste container.', '观察剩余液体被送往指定的废物容器。'),
      [pair('Designated waste container', '指定废物容器'), pair('Stock bottle', '原试剂瓶')], .78)
  };
  const stationOpeners = {
    'transfer-station':'drop', 'heat-station':'warm', 'care-station':'leak', 'safe-station':'splash'
  };
  const stageCopy = {
    scene:pair('Demonstration', '演示内容'),
    variant:pair('Setup', '操作方式'),
    scrub:pair('Move through the action', '拖动滑块查看过程'),
    angle:pair('Tube angle', '试管角度'),
    replay:pair('Replay', '重播'),
    pause:pair('Pause', '暂停'),
    listen:pair('🔊 Listen to this example', '🔊 听本例讲解')
  };

  function playOnView(target, play) {
    if (!('IntersectionObserver' in window)) { play(); return; }
    const watcher = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      watcher.disconnect();
      play();
    }, {threshold:.25});
    watcher.observe(target);
    return () => watcher.disconnect();
  }

  function setUpStation(id, steps) {
    const root = $(id);
    root.innerHTML = `<div class="station card panel">
      <figure class="visual">
        <div class="board"><canvas width="520" height="270" aria-hidden="true"></canvas></div>
        <figcaption id="${id}-caption"></figcaption>
        <div class="timebar station-time">
          <label for="${id}-time"></label>
          <input id="${id}-time" type="range" min="0" max="100" value="0" aria-describedby="${id}-caption">
          <output for="${id}-time" aria-live="off" data-nopy></output>
        </div>
      </figure>
      <div class="explore-controls">
        <div class="station-fields">
          <label for="${id}-scene"></label>
          <select id="${id}-scene"></select>
          <label for="${id}-setup"></label>
          <select id="${id}-setup"></select>
        </div>
        <p class="station-note" aria-live="polite"></p>
        <div class="actions">
          <button class="tbtn" type="button" data-replay></button>
          <button class="tbtn" type="button" data-listen></button>
        </div>
      </div>
    </div>`;
    const g = prepare(root.querySelector('canvas'));
    const startId = stationOpeners[id];
    const scenes = [steps.find(step => step.id === startId), ...steps.filter(step => step.id !== startId)];
    const select = $(id + '-scene'), setup = $(id + '-setup'), time = $(id + '-time');
    const timebar = root.querySelector('.station-time');
    const output = timebar.querySelector('output');
    const replay = root.querySelector('[data-replay]');
    const listen = root.querySelector('[data-listen]');
    let index = 0, variant = 0, progress = exhibits[startId].still, frame = 0;
    const current = () => scenes[index];
    const exhibit = () => exhibits[current().id];
    const optionIndex = () => current().primary === null ? 1 - variant : variant ? 1 - current().primary : current().primary;
    const hint = () => current().notes[optionIndex()];
    const render = () => {
      board(g);
      const state = current().primary === null ? (variant ? 'gap' : 'tight') : variant ? 'wrong' : 'right';
      drawStation[id](g,current().id,state,progress);
    };
    const setProgress = value => {
      progress = value;
      time.value = Math.round(progress * 100);
      const isAngle = current().id === 'angle';
      const text = isAngle ? modelAngle(progress) + '°' : time.value + '%';
      if (isAngle) time.setAttribute('aria-valuetext',text);
      else time.removeAttribute('aria-valuetext');
      if (output.value !== text) output.value = text;
      render();
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      replay.textContent = L(stageCopy.replay);
    };
    const play = () => {
      stop();
      if (reducedMotion.matches) { setProgress(exhibit().still); return; }
      const start = performance.now();
      const tick = now => {
        const t = Math.min(1,(now-start)/3300);
        setProgress(t * t * (3 - 2 * t));
        if (t < 1) frame = requestAnimationFrame(tick);
        else stop();
      };
      setProgress(0);
      replay.textContent = L(stageCopy.pause);
      frame = requestAnimationFrame(tick);
    };
    const fillSelect = (node, options, selected) => {
      node.replaceChildren(...options.map((text, i) => new Option(L(text), i)));
      node.value = selected;
    };
    const updateCopy = () => {
      const {caption, variants} = exhibit();
      $(id+'-caption').textContent = L(caption);
      root.querySelector('.station-note').textContent = L(hint());
      annotatePinyin(root);
      const fixedView = !variants || current().id === 'flame';
      timebar.querySelector('label').textContent = L(current().id === 'angle' ? stageCopy.angle : stageCopy.scrub);
      setup.disabled = !variants;
      fillSelect(setup, variants || [exhibit().title], variant);
      time.disabled = fixedView;
      replay.disabled = fixedView;
      timebar.style.visibility = fixedView ? 'hidden' : '';
      render();
    };
    const cancelIntro = playOnView(g.canvas, () => {
      if (!reducedMotion.matches) play();
    });
    select.onchange = () => {
      cancelIntro?.();
      stop();
      index = Number(select.value);
      variant = 0;
      updateCopy();
      setProgress(exhibit().still);
    };
    setup.onchange = () => {
      cancelIntro?.();
      stop();
      variant = Number(setup.value);
      updateCopy();
      setProgress(exhibit().still);
    };
    time.oninput = () => {
      cancelIntro?.();
      stop();
      setProgress(Number(time.value) / 100);
    };
    replay.onclick = () => { cancelIntro?.(); if (frame) stop(); else play(); };
    listen.onclick = () => Lab.speak(L(hint()));
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        stop();
        setProgress(exhibit().still);
      }
    });
    Lab.onLang(() => {
      fillSelect(select, scenes.map(step => exhibits[step.id].title), index);
      for (const [control, text] of [[select,stageCopy.scene], [setup,stageCopy.variant], [time,stageCopy.scrub]]) {
        root.querySelector('label[for="' + control.id + '"]').textContent = L(text);
      }
      replay.textContent = L(frame ? stageCopy.pause : stageCopy.replay);
      listen.textContent = L(stageCopy.listen);
      updateCopy();
      setProgress(progress);
    });
    return render;
  }


  function setUpCylinder() {
    const g = prepare($('cylinder-view')), eye = $('eye-height'), fill = $('fill-level');
    const levels = [17,19,20,21,22,23];
    const offsets = [-2,-1,0,1,2];
    const rows = $('reading-rows');
    const direction = offset => offset>0 ? local('Above','俯视') : offset<0 ? local('Below','仰视') : local('Level','平视');
    const position = offset => offset === 0 ? direction(offset) : local(direction(offset) + ' (' + Math.abs(offset) + ')', direction(offset) + '（' + Math.abs(offset) + ' 档）');
    const signed = n => n>0 ? '+'+n : n<0 ? '−'+Math.abs(n) : '0';
    const redraw = () => drawCylinder(g,Number(fill.value),Number(eye.value));
    function setText(node, value) {
      if (node.dataset.value === value) return;
      node.dataset.value = value;
      node.textContent = value;
    }
    const render = () => {
      const offset = Number(eye.value), actual = Number(fill.value), shown = actual + offset;
      drawCylinder(g,actual,offset);
      $('eye-position').value = position(offset);
      eye.setAttribute('aria-valuetext',position(offset));
      fill.setAttribute('aria-valuetext',actual+' mL');
      const result = $('cylinder-result');
      setText(result,local('Model reading: '+shown+' mL','模型读数：'+shown+' mL'));
      const note = offset > 0 ? cylinderCopy.above : offset < 0 ? cylinderCopy.below : cylinderCopy.level;
      setText($('cylinder-note'),L(note));
      annotatePinyin($('cylinder-note'));
      setText($('fill-value'),actual+' mL');
      setText($('error-formula'),'ΔV = '+shown+' mL − '+actual+' mL = '+signed(offset)+' mL');
      const tableKey = Lab.lang+'|'+actual;
      if (rows.dataset.value !== tableKey) {
        rows.dataset.value = tableKey;
        rows.innerHTML = offsets.map(value => '<tr><th scope="row">'+position(value)+'</th><td>'+(actual+value)+
          ' mL</td><td>'+signed(value)+' mL</td></tr>').join('');
      }
      for (const [i,row] of [...rows.children].entries()) {
        if (offsets[i] === offset) row.setAttribute('aria-current','true');
        else row.removeAttribute('aria-current');
      }
    };
    eye.oninput = render;
    fill.oninput = render;
    $('eye-level').onclick = () => { eye.value = 0; render(); };
    $('change-fill').onclick = () => {
      fill.value = levels.find(value => value>Number(fill.value)) ?? levels[0];
      render();
    };
    $('cylinder-speak').onclick = () => Lab.speak(L(readingRule));
    for (const control of document.querySelectorAll('[data-fill-example]')) {
      control.onclick = () => {
        fill.value = control.dataset.fillExample;
        eye.value = 0;
        render();
        $('measure-cylinder').scrollIntoView({block:'start'});
      };
    }
    Lab.onLang(render);
    return redraw;
  }

  readColors();
  setUpHero();
  const redrawAll = [setUpTools(), setUpCylinder()];
  setUpToolGame();
  for (const [id,steps] of Object.entries(stations)) redrawAll.push(setUpStation(id,steps));
  const redraw = () => redrawAll.forEach(fn => fn());
  const updateTheme = () => { readColors(); redraw(); };
  new MutationObserver(updateTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',updateTheme);
  // Resize redraws only paint the canvases, since updating the readouts can resize the body.
  new ResizeObserver(redraw).observe(document.body);
  for (const [id,questions] of Object.entries(checkQuestions)) Lab.quiz($(id),questions,{count:questions.length});
  Lab.quiz($('final-quiz'),finalQuestions,{count:finalQuestions.length});
  for (const root of document.querySelectorAll('.skills .qtext + .opts + .feedback')) root.setAttribute('role','status');
  const sort = $('safety-sort');
  Lab.sort(sort,sortConfig);
  function enableSortKeys() {
    sort.querySelector('.result').setAttribute('role','status');
    for (const item of sort.querySelectorAll('.pool .chip')) {
      item.tabIndex = 0;
      item.setAttribute('role','button');
      item.setAttribute('aria-pressed',String(item.classList.contains('sel')));
    }
    for (const bin of sort.querySelectorAll('.bin')) {
      bin.tabIndex = 0;
      bin.setAttribute('role','button');
      bin.setAttribute('aria-label',L(sortConfig.bins.find(entry => entry.id === bin.dataset.bin)));
    }
    for (const item of sort.querySelectorAll('.bin .chip')) {
      item.removeAttribute('role');
      item.removeAttribute('tabindex');
      item.removeAttribute('aria-pressed');
    }
  }
  sort.addEventListener('keydown',event => {
    if (!event.target.matches('.pool .chip,.bin') || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    event.target.click();
  });
  sort.addEventListener('click',enableSortKeys);
  sort.addEventListener('drop',enableSortKeys);
  enableSortKeys();
  let sortLanguage = Lab.lang;
  Lab.onLang(() => {
    enableSortKeys();
    if (sortLanguage === Lab.lang) return;
    const result = sort.querySelector('.result'), message = result.textContent;
    for (const key of ['sortGood','sortBad']) {
      const prefix = Lab.UI[key][sortLanguage] + ' ';
      if (!message.startsWith(prefix)) continue;
      const item = sortConfig.items.find(entry => entry[sortLanguage] === message.slice(prefix.length));
      if (item) result.textContent = L(Lab.UI[key]) + ' ' + L(item);
    }
    const mistakes = message.match(/\d+$/);
    if (mistakes && message.startsWith(Lab.UI.sortDone[sortLanguage].split('{m}')[0])) {
      result.textContent = L(Lab.UI.sortDone).replace('{m}',mistakes[0]);
    }
    sortLanguage = Lab.lang;
  });
  const photoGallery = $('lab-photos');
  LabPhotos.render(photoGallery,photos);
  function preparePhotos() {
    for (const credit of photoGallery.querySelectorAll('.lp-credit')) credit.setAttribute('data-noread','');
    for (const card of photoGallery.querySelectorAll('.lp-card')) {
      card.setAttribute('role','group');
      const image = card.querySelector('.lp-imgwrap');
      image.tabIndex = 0;
      image.setAttribute('role','button');
      image.setAttribute('aria-label',card.querySelector('.lp-cap b').textContent);
      image.onkeydown = event => {
        if (event.target !== image || (event.key !== 'Enter' && event.key !== ' ')) return;
        event.preventDefault();
        image.click();
      };
    }
  }
  preparePhotos();
  new MutationObserver(preparePhotos).observe(photoGallery,{childList:true});
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE || !node.matches('.lp-view')) continue;
        const markCredit = () => node.querySelector('.cap small')?.setAttribute('data-noread','');
        markCredit();
        new MutationObserver(markCredit).observe(node,{subtree:true,childList:true});
      }
    }
  }).observe(document.body,{childList:true});
  const staticClips = Array.from(document.querySelectorAll('body [data-zh]'), node =>
    pair((node.dataset.en ?? node.textContent).trim(),node.dataset.zh));
  Lab.readAll(() => {
    const toolClips = Object.keys(tools).flatMap(key => [name(key),use(key),toolReading(key)]);
    const stationClips = Object.values(stations).flatMap(steps => steps.flatMap(step => step.notes));
    const exhibitClips = Object.values(exhibits).flatMap(({title,caption,variants}) => [title,caption,...(variants || [])]);
    const practiceClips = toolTasks.map(([prompt]) => prompt);
    return [...staticClips,...toolClips,readingRule,...stationClips,...exhibitClips,...practiceClips,...photos,...sortConfig.items,...sortConfig.bins,
      ...Object.values(heroCopy),...Object.values(stageCopy),...Object.values(cylinderCopy),...Object.values(gameCopy),...Object.values(diagramTerms)
    ].flatMap(text => [[text.en,'en'],[text.zh,'zh']]);
  });
  Lab.ready(updateTheme);
  Lab.onLang(() => annotatePinyin(document.body));
})();
