(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const words = (en, zh) => ({en, zh});
  const passages = [];
  const register = (...entries) => passages.push(...entries);

  function setText(element, value) {
    const text = L(value);
    if (element.dataset.renderedText === text) return;
    element.dataset.renderedText = text;
    element.textContent = text;
  }

  function choices(group, key, getValue, select) {
    const buttons = $$('button', $(group));
    buttons.forEach(button => button.addEventListener('click', () => select(button.dataset[key])));
    return () => buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === String(getValue()))));
  }

  function showValue(input, value) {
    setText(document.getElementById(input.id + 'Value'), value);
    input.setAttribute('aria-valuetext', L(value));
  }

  const healthActions = [
    [words('Ride with a friend', '和朋友骑车'), ['physical', 'mental', 'social'], words('Cycling works your muscles. An enjoyable ride can ease stress. Sharing the ride gives you time to connect.', '骑车锻炼肌肉。骑得开心，也能缓解压力。和朋友一起骑车，还能聊聊天。')],
    [words('Get some sleep', '好好睡一觉'), ['physical', 'mental'], words('Sleep gives your body time to recover. It can help you focus the next day.', '睡眠让身体得到休息，也有助于第二天集中注意力。')],
    [words('Exercise', '做运动'), ['physical', 'mental'], words('Moving builds stronger muscles. Doing an activity you enjoy can also help you manage stress.', '运动能增强肌肉力量。做自己喜欢的运动，也有助于缓解压力。')],
    [words('Wear a helmet', '骑车戴头盔'), ['physical'], words('A bike helmet helps protect your head if you fall.', '骑车摔倒时，头盔有助于保护头部。')],
    [words('Name a feeling', '说出感受'), ['mental'], words('Naming a feeling helps you notice it and decide what to do next.', '说出感受能帮助你觉察情绪，想想下一步怎么做。')],
    [words('Split a task', '把任务分成小步'), ['mental'], words('Breaking a task into steps gives you a manageable place to start.', '把任务分成几步，就可以先从容易做的一步开始。')],
    [words('Take a break', '休息一会儿'), ['mental'], words('A short break can give you time to settle before you return to a stressful task.', '做有压力的任务时，短暂休息可以让你平静下来再继续。')],
    [words('Invite someone in', '邀请别人加入'), ['social', 'mental'], words('An invitation helps someone join the group and feel included.', '发出邀请能让别人有机会参与，感受到自己被接纳。')],
    [words('Listen during a disagreement', '有分歧时先倾听'), ['social'], words('Listening helps you understand the other person and work out what to do together.', '倾听能帮助你理解对方，一起商量怎么办。')],
    [words('Share responsibilities', '分工合作'), ['social'], words('Agreeing on who does what helps a group work together.', '商量好谁负责什么，大家就能更顺利地合作。')]
  ];
  register(...healthActions.flatMap(([label, , description]) => [label, description]));
  const healthMap = $('#healthMap');
  let healthPick = 0;
  let draggedAction = null;
  const healthButtons = healthActions.map((_, index) => {
    const button = document.createElement('button');
    button.className = 'btn ghost';
    button.type = 'button';
    button.draggable = true;
    button.addEventListener('click', () => {
      healthPick = index;
      drawHealth();
    });
    button.addEventListener('dragstart', event => {
      draggedAction = index;
      event.dataTransfer.setData('text/plain', healthActions[index][0].en);
      event.dataTransfer.effectAllowed = 'copy';
      healthMap.setAttribute('data-drop', '');
    });
    button.addEventListener('dragend', () => {
      draggedAction = null;
      healthMap.removeAttribute('data-drop');
    });
    return button;
  });
  $('#healthActions').append(...healthButtons);
  healthMap.addEventListener('dragover', event => {
    if (draggedAction !== null) event.preventDefault();
  });
  healthMap.addEventListener('drop', event => {
    if (draggedAction === null) return;
    event.preventDefault();
    healthPick = draggedAction;
    drawHealth();
  });
  function drawHealth() {
    const [label, dimensions, description] = healthActions[healthPick];
    setText($('.health-hub strong'), healthPick === 0 ? words('One action', '一个行动') : label);
    $$('[data-dimension]', healthMap).forEach(node => node.toggleAttribute('data-active', dimensions.includes(node.dataset.dimension)));
    healthButtons.forEach((button, index) => {
      setText(button, healthActions[index][0]);
      button.setAttribute('aria-pressed', String(index === healthPick));
    });
    setText($('#healthExample'), description);
  }

  const labelNotes = {
    ingredient: words('The active ingredient is the substance that produces the medicine’s effect.', '有效成分是药品中起作用的物质。'),
    dose: words('The directions give the age range, amount, time between doses, and daily limit. In this example, three pretend tablets are the 24-hour limit.', '用法用量栏写明年龄范围、每次用量、间隔和每日上限。这个示例的上限是 24 小时内 3 片模拟药片。'),
    expiry: words('This date assumes the medicine was stored as directed. After that date, the medicine may lose strength or become unsafe.', '有效期以按说明贮存为前提。过期后，药效可能降低，安全也可能得不到保证。'),
    warning: words('Warnings say who should avoid the medicine and when to ask for help. This box excludes people allergic to Ingredient A.', '注意事项会写明哪些人不宜使用、何时需要咨询。示例药盒写明，对成分 A 过敏者勿用。')
  };
  register(...Object.values(labelNotes));
  let labelPick = 'ingredient';
  const markLabel = choices('#medLabel', 'field', () => labelPick, field => {
    labelPick = field;
    drawLabel();
  });
  function drawLabel() {
    setText($('#labelFeedback'), labelNotes[labelPick]);
    markLabel();
  }

  const armSites = [
    {x: 23, y: 66, label: words('Upper arm', '上臂')},
    {x: 54, y: 53, label: words('Forearm', '前臂')},
    {x: 79, y: 56, label: words('Wrist', '手腕')}
  ];
  const vessels = {
    artery: {site: 1, note: words('Arterial bleeding may spurt with the heartbeat. It often looks bright red.', '动脉出血可能随心跳一股股喷出，常呈鲜红色。')},
    vein: {site: 0, note: words('Venous bleeding often flows steadily and can look darker red. It can still be severe.', '静脉出血常持续流出，颜色可能较深，也可能很严重。')},
    capillary: {site: 2, note: words('Capillary bleeding usually oozes slowly at the skin surface, as in a scrape.', '毛细血管出血多从皮肤表面慢慢渗出，擦伤时常见。')}
  };
  const armFeedback = [
    words('Blood still escapes at the wound. The dressing is pressing on a different part of the arm.', '敷料压在手臂的另一处，血液仍从伤口流出。'),
    words('The dressing presses on the wound, where blood is leaving the body.', '敷料压在伤口上，也就是血液流出的位置。')
  ];
  register(...armSites.map(site => site.label), ...Object.values(vessels).map(vessel => vessel.note), ...armFeedback);
  const arm = $('#armDiagram');
  const pad = $('.arm-pad', arm);
  const armPosition = $('#armPosition');
  let vesselType = 'artery';
  const markVessel = choices('#vesselChoices', 'vessel', () => vesselType, type => {
    vesselType = type;
    drawArm();
  });
  function drawArm() {
    const vessel = vessels[vesselType];
    const wound = armSites[vessel.site];
    const site = armSites[Number(armPosition.value)];
    const covered = wound === site;
    arm.dataset.vessel = vesselType;
    arm.toggleAttribute('data-covered', covered);
    arm.style.setProperty('--wound-x', wound.x + '%');
    arm.style.setProperty('--wound-y', wound.y + '%');
    if (!arm.hasAttribute('data-drag')) arm.style.setProperty('--pad-x', site.x + '%');
    arm.style.setProperty('--pad-y', site.y + '%');
    showValue(armPosition, site.label);
    setText($('#vesselNote'), vessel.note);
    setText($('#armFeedback'), armFeedback[Number(covered)]);
    markVessel();
  }
  armPosition.addEventListener('input', drawArm);
  function movePad(event) {
    const box = arm.getBoundingClientRect();
    const x = Math.min(armSites[2].x, Math.max(armSites[0].x, (event.clientX - box.left) / box.width * 100));
    arm.style.setProperty('--pad-x', x + '%');
    armPosition.value = armSites.findIndex((site, i) => !armSites[i + 1] || x < (site.x + armSites[i + 1].x) / 2);
    drawArm();
  }
  pad.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pad.setPointerCapture(event.pointerId);
    arm.setAttribute('data-drag', '');
    movePad(event);
  });
  pad.addEventListener('pointermove', event => {
    if (pad.hasPointerCapture(event.pointerId)) movePad(event);
  });
  pad.addEventListener('lostpointercapture', () => {
    arm.removeAttribute('data-drag');
    drawArm();
  });

  const callScripts = {
    us: words('“I’m at [street address], at the gym entrance. One person collapsed. They don’t respond and are only gasping. My number is [callback number].”', '“我在［街道和门牌号］，体育馆入口处。有一个人倒下了，没有反应，只有喘息。我的回拨号码是［电话号码］。”'),
    cn: words('“I’m in [city and district], at [street address], at the gym entrance. One person collapsed. They don’t respond and are only gasping. My number is [callback number].”', '“我在［市、区］的［街道和门牌号］，体育馆入口处。有一个人倒下了，没有反应，只有喘息。我的回拨号码是［电话号码］。”')
  };
  register(...Object.values(callScripts));
  let callPlace = 'us';
  const markPlace = choices('#callPlaces', 'place', () => callPlace, place => {
    callPlace = place;
    drawCall();
  });
  function drawCall() {
    setText($('#callNumber'), callPlace === 'us' ? '911' : '120');
    setText($('#callScript'), callScripts[callPlace]);
    markPlace();
  }

  const cprSteps = [
    {
      key: words('1 · Check breathing, call, and send for an AED.', '1 · 检查呼吸、呼救，并请人取来 AED。'),
      text: words('Check that the scene is safe. Tap the adult’s shoulder and shout. Check for normal breathing for no more than 10 seconds. If they don’t respond and aren’t breathing normally, call emergency services on speaker. Gasping is abnormal breathing. Send someone for an AED.',
        '确认现场安全。轻拍成人的肩膀并大声呼唤。用不超过 10 秒检查呼吸。如果没有反应且呼吸不正常，开免提呼救。濒死喘息属于异常呼吸。请人取来 AED。')
    },
    {
      key: words('2 · Lower half of the breastbone · 5–6 cm deep', '2 · 按压胸骨下半部 · 深度 5 至 6 厘米'),
      text: words('Lay the adult on their back on a firm, flat surface. Put one palm heel on the lower half of the breastbone. Place your other hand on top. Keep your arms straight. Push 100–120 times per minute, 5–6 cm deep. Let the chest rise fully each time.',
        '让伤病员仰卧在坚硬、平坦的表面上。一只手的掌根放在胸骨下半部，另一只手叠在上面。双臂伸直。每分钟按压 100 至 120 次，深度为 5 至 6 厘米。每次按压后让胸廓充分回弹。')
    },
    {
      key: words('3 · If trained and able, give 2 breaths after 30 compressions.', '3 · 受过训练且有能力时，按压 30 次后吹气 2 次。'),
      text: words('If trained and able, give 2 breaths after 30 compressions. Tilt the head back and lift the chin. Pinch the nose and seal your mouth over theirs. Blow for about 1 second so the chest rises. Let it fall before the next breath. Resume compressions promptly.',
        '受过训练且能够做人工呼吸时，每按压 30 次吹气 2 次。仰头抬颏，捏住鼻子，用嘴包严伤病员的嘴。每次吹气约 1 秒，看到胸廓抬起即可。等胸廓回落再吹第二次，随后立即恢复按压。')
    },
    {
      key: words('4 · Pads on the bare chest · Stand clear during analysis', '4 · 将电极片贴在裸露的胸部 · 分析心律时远离'),
      text: words('Use the AED as soon as it arrives. Turn it on and place the pads on the bare chest as shown. Follow the prompts. Keep everyone clear during analysis or shock. Resume CPR immediately after a shock or a no-shock prompt.',
        'AED 一到就使用。开机，按图示把电极片贴在裸露的胸部。听从提示。分析心律或电击时，所有人都要离开伤病员。电击后或提示无需电击后，立即恢复心肺复苏。')
    }
  ];
  register(...cprSteps.flatMap(step => [step.key, step.text]));
  const stepInput = $('#cprStep');
  const getStep = () => Number(stepInput.value) - 1;
  const markCPR = choices('#cprSteps', 'step', getStep, step => {
    stepInput.value = Number(step) + 1;
    drawCPR();
  });
  function drawCPR() {
    const step = getStep();
    showValue(stepInput, words(step + 1 + ' of 4', '第 ' + (step + 1) + ' 步，共 4 步'));
    stepInput.setAttribute('aria-valuetext', L(cprSteps[step].key));
    setText($('#cprKey'), cprSteps[step].key);
    setText($('#cprStepText'), cprSteps[step].text);
    $$('[data-step-art]').forEach(art => art.toggleAttribute('hidden', Number(art.dataset.stepArt) !== step));
    markCPR();
  }
  stepInput.addEventListener('input', drawCPR);
  $('#cprSpeak').addEventListener('click', () => Lab.speak(L(cprSteps[getStep()].text)));

  const planInputs = ['extraScreen', 'walk', 'play'].map(id => document.getElementById(id));
  const minutes = value => words(value + ' min', value + ' 分钟');
  function drawPlan() {
    const [extra, walk, play] = planInputs.map(input => Number(input.value));
    planInputs.forEach(input => showValue(input, minutes(input.value)));
    const sleep = 480 - extra;
    const hours = Math.floor(sleep / 60);
    const remainder = sleep % 60;
    setText($('#sleepTotal'), remainder ? words(hours + ' h ' + remainder + ' min', hours + ' 小时 ' + remainder + ' 分钟') : words(hours + ' h', hours + ' 小时'));
    setText($('#moveTotal'), minutes(walk + play));
    $('#sleepBar').style.setProperty('--fraction', sleep / 600);
    $('#moveBar').style.setProperty('--fraction', (walk + play) / 80);
  }
  planInputs.forEach(input => input.addEventListener('input', drawPlan));

  const habitCases = [
    {name: words('Vape', '电子烟'), scene: words('A friend offers you a vape.', '朋友递给你一支电子烟。'), line: words('“No thanks. Want to go shoot hoops?”', '“不用啦。要不要去投篮？”')},
    {name: words('Alcohol', '酒'), scene: words('Someone keeps offering you alcohol at a party.', '聚会上，有人不断劝你喝酒。'), line: words('“No, I’m heading out.” Contact a trusted adult if you need help getting home.', '“不用了，我先走了。”如果回家有困难，可以联系信任的成年人。')},
    {name: words('Unmarked pill', '无标识药片'), scene: words('Someone offers you an unmarked pill to help you concentrate.', '有人递给你一片没有标识的药片，说能帮你集中注意力。'), line: words('“No thanks. I don’t know what’s in it.” If the pressure continues, tell a trusted adult.', '“不用了，我不知道里面是什么。”如果对方继续施压，就告诉信任的成年人。')}
  ];
  register(...habitCases.flatMap(({name, scene, line}) => [name, scene, line]));
  const habitCase = $('#habitCase');
  function drawHabitCase() {
    const {name, scene, line} = habitCases[Number(habitCase.value)];
    showValue(habitCase, name);
    setText($('#caseSituation'), scene);
    setText($('#caseLine'), line);
  }
  habitCase.addEventListener('input', drawHabitCase);

  const helpLines = {
    family: [
      words('Can we talk tonight?', '今晚能聊一会儿吗？'),
      words('I’m worried about something, and I’ve been having trouble sleeping.', '最近有件事让我担心，我也睡不好。'),
      words('I’d like your help.', '想请你帮帮我。')
    ],
    school: [
      words('Could I talk with you privately?', '我能单独和您聊一聊吗？'),
      words('Stress has been affecting my sleep.', '最近压力大，影响了睡眠。'),
      words('I’d like help figuring out what to do.', '我想请您帮我想想接下来怎么做。')
    ]
  };
  const helpParts = [
    words('Open the conversation', '开口'), words('Describe what’s happening', '说明情况'), words('Ask for support', '请求帮助')
  ];
  register(...Object.values(helpLines).flat(), ...helpParts);
  let helpPerson = 'family';
  const helpInput = $('#helpPart');
  const helpItems = $$('#helpLine li');
  const markHelp = choices('#helpPeople', 'person', () => helpPerson, person => {
    helpPerson = person;
    drawHelp();
  });
  function drawHelp() {
    const part = Number(helpInput.value) - 1;
    helpItems.forEach((item, index) => {
      setText(item, helpLines[helpPerson][index]);
      if (index === part) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    showValue(helpInput, helpParts[part]);
    markHelp();
  }
  helpInput.addEventListener('input', drawHelp);

  const chainLines = {
    full: words('In this example, the infection passes from person 1 through person 4.', '在这个示例中，感染从第 1 人一路传到第 4 人。'),
    short: words('The chain stops at person 2, who has immunity. This route no longer reaches people 3 and 4.', '第 2 人有免疫保护，传播链在这里中断。感染没有沿这条路径传给第 3 人和第 4 人。')
  };
  register(...Object.values(chainLines));
  let chain = 'full';
  const markChain = choices('#chainChoices', 'chain', () => chain, selected => {
    chain = selected;
    drawChain();
  });
  function drawChain() {
    $('#aidChain').dataset.short = String(chain === 'short');
    setText($('#chainCaption'), chainLines[chain]);
    markChain();
  }

  const photos = [
    {
      title: words('A wall-mounted AED at a sports venue', '体育场馆墙上安装的 AED'),
      src: 'https://upload.wikimedia.org/wikipedia/commons/4/41/WallDefib.jpg',
      credit: 'Johnorchard', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:WallDefib.jpg'
    },
    {
      title: words('A manikin used for CPR training', '心肺复苏训练模拟人'),
      src: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Resusci_Anne_-_CPR_dummy.jpg',
      credit: '~aorta~', license: 'CC BY 2.0', page: 'https://commons.wikimedia.org/wiki/File:Resusci_Anne_-_CPR_dummy.jpg'
    }
  ];
  register(...photos.map(photo => photo.title));
  const photoViews = photos.map(photo => {
    const figure = document.createElement('figure');
    figure.className = 'aid-photo';
    const source = document.createElement('a');
    source.href = photo.page;
    source.target = '_blank';
    source.rel = 'noopener';
    const img = document.createElement('img');
    img.src = photo.src;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    const title = document.createElement('figcaption');
    const credit = document.createElement('small');
    credit.setAttribute('data-noread', '');
    credit.textContent = photo.credit + ' · ' + photo.license;
    source.append(img);
    figure.append(source, title, credit);
    $('#aidPhotos').append(figure);
    return {img, title, text: photo.title};
  });

  const staticPassages = $$('header.hero [data-zh], header.hero [data-zh-html], .aid-section [data-zh]').filter(element =>
    !element.closest('[data-noread], output, .speak')
  ).map(element => {
    const translated = document.createElement('template');
    translated.innerHTML = element.dataset.zhHtml ?? element.dataset.zh;
    return words(element.textContent.trim(), translated.content.textContent.trim());
  });
  $$('[data-read]').forEach(button => {
    const paragraph = document.getElementById(button.dataset.read);
    const text = words(paragraph.textContent.trim(), paragraph.dataset.zh);
    button.addEventListener('click', () => Lab.speak(L(text)));
  });
  Lab.readAll(() => [...staticPassages, ...passages].flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]));

  function drawLesson() {
    drawHealth();
    drawLabel();
    drawArm();
    drawCall();
    drawCPR();
    drawPlan();
    drawHabitCase();
    drawHelp();
    drawChain();
    photoViews.forEach(({img, title, text}) => {
      img.alt = L(text);
      setText(title, text);
    });
  }

  Lab.ready(() => {
    const footer = $('.lab-footer > p');
    if (footer) footer.innerHTML = '<span data-zh="课程对应：人教版初中生物学《人体生理与健康》 · 佐治亚州健康教育 HE7.5">Curriculum · PEP middle-school biology, Human Physiology and Health · Georgia Health HE7.5</span>';
  });
  Lab.onLang(drawLesson);
  drawLesson();
})();

