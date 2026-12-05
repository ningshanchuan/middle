(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const bi = (en, zh) => ({ en, zh });
  const manualHeadings = [bi('Safety', '安全注意事项'), bi('Operation', '使用方法'), bi('Cleaning and care', '清洁与保养')];
  const roles = [bi('Choose who handles it', '请选择由谁来做'), bi('You, with an adult’s guidance', '在成人指导下自己做'),
    bi('An adult handles it first', '先请成人处理'), bi('Qualified repair service', '由专业维修人员处理')];
  const copy = {
    checked: bi('Correct. These are the two checks in this model’s instructions.', '答对了。这两项都是这台家电说明书要求的使用前检查。'),
    unchecked: bi('Use the Safety and Operation sections to find the two checks. You can change your choices.', '请对照「安全注意事项」和「使用方法」找出两项检查。你可以修改选择。'),
    careGood: bi('Correct.', '选对了。'),
    careRetry: bi('Try another choice.', '换一个选项试试。'),
    faultGood: bi('Safe choice.', '这是安全的做法。'),
    faultRetry: bi('That is unsafe.', '这样做有危险。'),
    noPower: bi('Leave it unplugged and tell an adult.', '不要插电，告诉成人。'),
    standClear: bi('Keep clear and alert an adult.', '离远一点，立即告诉成人。'),
    leave: bi('Get out, alert others and call for help from safety.', '撤到安全地点，提醒他人并报警。'),
    retest: bi('Try it once more to see whether it still works.', '再试一次，看看还能不能用。'),
    keepUsing: bi('Keep using it and report the problem later.', '继续使用，过一会儿再报告。'),
    brightness: bi('Brightness', '亮度（光输出）'),
    power: bi('Power', '电功率'),
    energy: bi('Yearly energy', '年用电量'),
    voice: bi('Read-aloud voice', '朗读声音'),
    readingStopped: bi('Reading stopped before the end. Check the voice settings and try again.', '朗读未完成。请检查朗读声音设置后再试一次。')
  };

  const stations = {
    lamp: {
      name: bi('Desk lamp', '台灯'),
      purpose: bi('Use a desk lamp to light a reading or work surface.', '台灯照亮书本和桌面，方便阅读或做事。'),
      manual: [
        bi('Look at the unplugged cord and plug for damage. Keep paper and cloth away from the shade.', '在插头未接电时，查看电线和插头是否完好。灯罩附近不要放纸或布。'),
        bi('This model’s switch uses I for on and O for off. Check that the bulb type and wattage match the fixture’s markings.', '本型号的开关以 I 表示开、O 表示关。确认灯泡类型和瓦数符合灯具标注的要求。'),
        bi('Switch off, unplug and let the lamp cool. Wipe its base with a soft, dry cloth.', '关掉台灯，拔下插头，等它冷却，再用柔软的干布擦拭底座。')
      ],
      checks: [bi('Look for damage to the unplugged cord or plug.', '查看未接电的电线和插头是否破损。'), bi('Cover the shade with paper.', '用纸盖住灯罩。'),
        bi('Check the bulb type and wattage against the fixture’s markings.', '核对灯泡类型和瓦数是否符合灯具的标注。')],
      care: [
        [bi('Dust the cool, unplugged lamp’s base.', '擦去已断电并冷却的台灯底座上的灰尘。'), 1, bi('This is routine exterior cleaning after the lamp is unplugged and cool.', '台灯拔掉插头并冷却后，擦底座属于日常外部清洁。')],
        [bi('Set aside a lamp with a cracked plug and arrange a safety check.', '把插头开裂的台灯停用，并安排检查。'), 2, bi('An adult keeps the lamp out of use and decides whether to arrange service or replace it.', '先请成人停用这盏灯，再决定送修还是更换。')],
        [bi('Repair wiring inside a faulty lamp.', '修理故障台灯内部的线路。'), 3, bi('Internal wiring requires qualified repair service.', '内部线路应交给专业维修人员处理。')]
      ],
      faults: [
        [bi('The lamp is unplugged. You spot a split in its cord insulation.', '台灯没有插电。你发现电线的绝缘外皮裂开了。'), 'noPower',
          bi('A split can expose live wires when plugged in. An adult can arrange service or replacement.', '通电后，裂口里露出的电线可能带电。请成人安排送修或更换。')],
        [bi('The lamp flickers and you notice a burning smell at the wall outlet.', '台灯忽明忽暗，墙上插座附近还有焦味。'), 'standClear',
          bi('A burning smell at an outlet can mean overheating. Keep away and tell an adult, who can arrange an electrician’s inspection.', '插座附近的焦味可能是过热的信号。请远离插座并告诉成人，由成人联系专业电工检查。')]
      ]
    },
    cooker: {
      name: bi('Rice cooker', '电饭煲'),
      purpose: bi('Use a rice cooker to cook rice. Hot steam can escape from the vent and lid.', '电饭煲可以煮饭。蒸汽口和锅盖边缘可能冒出热蒸汽。'),
      manual: [
        bi('Set the cooker on a stable, heat-resistant surface. Keep the steam vent clear and keep hands and face away from it.', '把电饭煲放在平稳、耐热的台面上。保持蒸汽口通畅，手和脸不要靠近。'),
        bi('Check that the outside of the inner pot is dry before seating it. Follow the model’s measuring and cooking instructions.', '放入内锅前，确认内锅外壁干燥。按对应型号的说明书量米、加水和煮饭。'),
        bi('Unplug and let the cooker cool. Wash the removable inner pot as directed. Keep the main body out of water.', '拔掉插头，等电饭煲冷却。按说明清洗可取出的内锅，机身不能浸水。')
      ],
      checks: [bi('Keep the steam vent clear.', '确认蒸汽口通畅。'), bi('Put a towel over the steam vent.', '用毛巾盖住蒸汽口。'),
        bi('Check that the outside of the inner pot is dry before putting it in.', '放入内锅前，确认内锅外壁干燥。')],
      care: [
        [bi('Inspect a rice cooker that was knocked off the counter.', '检查一台从台面摔下来的电饭煲。'), 2, bi('Tell an adult and leave it off. The adult can arrange a check for damage.', '让电饭煲保持停用，告诉成人，由成人安排检查是否受损。')],
        [bi('Wash the removable inner pot after the unplugged cooker cools.', '拔掉插头并等电饭煲冷却后，清洗取出的内锅。'), 1, bi('The manual describes how to wash the removable inner pot.', '说明书会告诉你怎样清洗可取出的内锅。')],
        [bi('Diagnose a fault inside the heating base.', '检查底座内部的加热故障。'), 3, bi('A repair technician can diagnose an internal electrical fault.', '电气部件的内部故障应交给专业维修人员检查。')]
      ],
      faults: [
        [bi('The cooker is unplugged, but water spilled into its electrical base.', '电饭煲没有插电，但水洒进了有电气部件的底座。'), 'noPower',
          bi('Moisture inside can create a shock or fire hazard. An adult can ask the manufacturer or a qualified technician what to do.', '内部进水可能引发触电或火灾。请成人向厂家或专业维修人员咨询。')],
        [bi('You see smoke coming from the cooker’s electrical base.', '你看见电饭煲的底座冒烟了。'), 'leave',
          bi('Smoke at the electrical base can mean fire. Leave by a safe route and call emergency services from a safe place.', '底座冒烟可能意味着起火。沿安全路线撤离，到安全地点打电话报警。')]
      ]
    },
    fan: {
      name: bi('Desk fan', '台式电风扇'),
      purpose: bi('Use a desk fan to move air around a nearby space.', '台式电风扇让附近的空气流动起来。'),
      manual: [
        bi('Check that the blade guard is firmly in place. Keep fingers, hair and loose objects away from it.', '确认防护网罩牢固。手指、头发和松散物品要远离网罩。'),
        bi('Stand the fan on a flat, stable surface with its air openings clear.', '把电风扇放在平整稳固的台面上，保持进风口和出风口通畅。'),
        bi('Switch off, unplug and wait for the blades to stop. Remove dust from the outside with a dry, soft cloth. Leave the guard in place.', '关掉电风扇，拔下插头，等扇叶停稳。用柔软的干布擦去外面的灰尘，保留防护网罩。')
      ],
      checks: [bi('Make sure the blade guard is secure.', '确认防护网罩牢固。'), bi('Remove the guard so air can move more freely.', '拆下网罩，让风吹得更顺畅。'),
        bi('Put the fan on a stable surface and clear its air openings.', '把电风扇放在稳固的台面上，清开挡住进出风口的物品。')],
      care: [
        [bi('Ask for a safety check when the guard is loose.', '发现防护网罩松动时，请人检查。'), 2, bi('Tell an adult and keep the fan off until the guard is secure and the fan is safe to use.', '立即告诉成人，让电风扇保持停用，等网罩固定牢靠且确认可安全使用后再用。')],
        [bi('Repair a fan motor that has failed.', '修理已经损坏的电风扇电动机。'), 3, bi('A failed motor needs qualified service or replacement.', '电动机损坏，应请专业人员维修或更换。')],
        [bi('Dust the outside after unplugging and waiting for the blades to stop.', '拔掉插头并等扇叶停稳后，擦去外壳上的灰尘。'), 1, bi('The manual allows exterior dusting after the blades stop and the plug is out.', '按说明书，拔掉插头并等扇叶停稳后，可以擦去外壳上的灰尘。')]
      ],
      faults: [
        [bi('The fan is unplugged. Its cord has frayed and you can see a wire.', '电风扇没有插电。电线外皮已经磨破，里面的线露了出来。'), 'noPower',
          bi('An exposed wire can cause a shock or start a fire if energized. Tell an adult so it stays out of use.', '露出的电线通电后可能引发触电或火灾。告诉成人，让电风扇保持停用。')],
        [bi('The fan makes a loud scraping noise and its guard wobbles.', '电风扇发出响亮的摩擦声，防护网罩也在晃动。'), 'standClear',
          bi('Moving blades may hit the loose guard. Keep clear, tell an adult and leave the fan out of use until checked.', '转动的扇叶可能碰到松动的网罩。请远离电风扇并告诉成人，在检查前不要再用。')]
      ]
    }
  };

  const question = (q, correct, distractors, explain) => ({ q, options: [correct, ...distractors], answer: 0, explain });
  const questions = [
    question(bi('Which appliance is designed to cook a pot of rice?', '哪种家电是用来煮饭的？'), stations.cooker.name,
      [stations.fan.name, stations.lamp.name], bi('A rice cooker heats the inner pot to cook rice. A lamp lights a surface and a fan moves air.', '电饭煲加热内锅来煮饭。台灯用来照明，电风扇用来送风。')),
    question(bi('On the sample lamp’s rocker switch, what does O mean?', '模拟说明书中的台灯用的是翘板开关。开关上的 O 表示什么？'), bi('Off', '关'),
      [bi('On', '开'), bi('Ready to open the housing', '可以打开外壳')], bi('O means off, and I means on. Unplugging is a separate step before cleaning.', 'O 表示关，I 表示开。清洁前，关掉开关后还要拔掉插头。')),
    question(bi('Where should you look to find which parts a user may wash?', '想知道哪些部件可以由使用者取下清洗，应该查哪里？'), manualHeadings[2],
      [bi('Only the cover photo', '只看封面图片'), bi('The store receipt', '购物小票')], bi('Find the cleaning and care section of the exact model’s manual. It tells you which parts can be removed and how to clean them.', '查阅对应型号说明书的「清洁与保养」部分，确认哪些部件能取下、应该怎样清洁。')),
    question(bi('What should happen before routine exterior cleaning of an undamaged desk fan?', '电风扇完好无损。日常擦拭外壳前，应该先做什么？'), bi('Switch off, unplug and wait for the blades to stop.', '关机、拔掉插头，并等扇叶停稳。'),
      [bi('Leave it plugged in at the lowest speed.', '保持通电，调到最低挡。'), bi('Spray water through the grille while it spins.', '扇叶转动时，隔着网罩喷水。')], bi('Disconnecting power helps prevent unexpected movement and shock. Waiting lets the moving blades come to a stop.', '拔掉插头有助于防止意外启动和触电。等到扇叶完全停稳后，再开始清洁。')),
    question(bi('Two bulbs each give 800 lumens. One uses 9 watts and the other 60 watts. Which uses less electricity over the same time?', '两个灯泡的光输出都是 800 流明，功率分别是 9 瓦和 60 瓦。点亮时间相同，哪个用电更少？'), bi('The 9-watt bulb', '9 瓦灯泡'),
      [bi('The 60-watt bulb', '60 瓦灯泡'), bi('They use the same electricity.', '两个用电量相同。')], bi('Equal lumens means equal light output on these labels. Over equal time, the lower-power bulb uses less energy.', '标签上的流明值相同，表示光输出相同。使用时间相同，功率越小，用电量越少。')),
    question(bi('The plug on an unplugged fan is cracked. What is the safest response?', '一台还没插电的电风扇，插头上有裂纹。怎么处理最安全？'), copy.noPower,
      [bi('Plug it in for one quick test.', '插上电，快速试一次。'), bi('Use it with an extension cord.', '接上延长线继续用。')], bi('A damaged plug may expose live parts when connected. An adult can arrange qualified service or replace the fan.', '破损的插头接上电后，可能露出带电部件。请成人安排专业维修或更换电风扇。')),
    question(bi('Who should open a faulty rice cooker’s housing to repair the wiring?', '电饭煲内部线路出了故障，应该由谁打开机壳维修？'), roles[3],
      [bi('Anyone who has washed the inner pot before', '任何清洗过内锅的人'), bi('Anyone following the cooker’s rice recipe', '任何会按说明煮饭的人')], bi('Washing a removable pot is routine care. Opening the housing to work on wiring requires a qualified technician.', '清洗可取出的内锅属于日常维护。打开机壳处理内部线路，应交给专业维修人员。')),
    question(bi('What belongs on an everyday care checklist?', '日常维护清单应该包括哪些内容？'), bi('A before-use check, an after-use care step and a sign to stop and report', '一项使用前检查、一项用后保养和一种要停用报告的异常'),
      [bi('Only the price and color', '只有价格和颜色'), bi('Only the names of tools for taking it apart', '只有拆机要用的工具名称')], bi('A useful list tells you what to check, what care the manual allows and when to stop and get help.', '一份实用的清单会提醒你检查什么、说明书允许怎样维护，以及什么时候要停用并求助。'))
  ];

  const state = Object.fromEntries(Object.entries(stations).map(([id, station]) => [id, {
    checks: [false, false, false], checked: null, care: ['', '', ''],
    faults: Lab.shuffle(station.faults).map(fault => ({ fault, order: Lab.shuffle([fault[1], 'retest', 'keepUsing']), picked: '' })),
    currentFault: 0, solvedFault: false
  }]));
  let active = 'lamp';
  const goodChecks = [true, false, true];
  const careText = (good, explain) => bi(`${copy[good ? 'careGood' : 'careRetry'].en} ${explain.en}`, `${copy[good ? 'careGood' : 'careRetry'].zh}${explain.zh}`);
  const faultText = (good, explain) => bi(`${copy[good ? 'faultGood' : 'faultRetry'].en} ${explain.en}`, `${copy[good ? 'faultGood' : 'faultRetry'].zh}${explain.zh}`);
  const progressText = n => bi(`${n} of 3 tasks complete`, `已完成 ${n} / 3 项任务`);
  const setText = (el, value) => { const next = L(value); if (el.textContent !== next) el.textContent = next; };
  const showFeedback = (el, value, good) => {
    setText(el, value);
    el.dataset.tone = value ? (good ? 'good' : 'retry') : '';
  };

  function updateProgress() {
    const s = state[active];
    const sorted = s.care.every((role, i) => Number(role) === stations[active].care[i][1]);
    setText($('#bench-progress'), progressText(Number(s.checked === true) + Number(sorted) + Number(s.solvedFault)));
  }

  function renderChecks() {
    $('#check-options').innerHTML = stations[active].checks.map((label, i) =>
      `<label><input type="checkbox" data-check="${i}" ${state[active].checks[i] ? 'checked' : ''}><span>${L(label)}</span></label>`).join('');
    updateCheckFeedback();
  }

  function updateCheckFeedback() {
    const result = state[active].checked;
    showFeedback($('#check-feedback'), result === null ? null : copy[result ? 'checked' : 'unchecked'], result);
  }

  function renderCare() {
    $('#care-options').innerHTML = stations[active].care.map(([action], i) =>
      `<div class="appliance-sort-row"><label for="care-role-${i}">${L(action)}</label>
      <select id="care-role-${i}" data-care="${i}" aria-describedby="care-result-${i}">${roles.map((role, k) =>
        `<option value="${k || ''}">${L(role)}</option>`).join('')}</select>
      <p class="appliance-feedback" role="status" aria-atomic="true" id="care-result-${i}"></p></div>`).join('');
    $$('#care-options select').forEach((select, i) => {
      select.value = state[active].care[i];
      updateCareFeedback(i);
    });
  }

  function updateCareFeedback(i) {
    const [, role, explain] = stations[active].care[i];
    const choice = state[active].care[i];
    const good = Number(choice) === role;
    showFeedback($(`#care-result-${i}`), choice ? careText(good, explain) : null, good);
  }

  const currentFault = () => state[active].faults[state[active].currentFault];

  function renderFault() {
    const { fault, order } = currentFault();
    setText($('#fault-prompt'), fault[0]);
    $('#fault-options').innerHTML = order.map(key =>
      `<button class="appliance-choice" type="button" data-fault="${key}" aria-pressed="false">${L(copy[key])}</button>`).join('');
    updateFaultFeedback();
  }

  function updateFaultFeedback() {
    const { fault: [, answer, explain], picked } = currentFault();
    const good = picked === answer;
    $$('#fault-options button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.fault === picked)));
    showFeedback($('#fault-feedback'), picked ? faultText(good, explain) : null, good);
  }

  function renderStation() {
    const station = stations[active];
    $$('[data-station]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.station === active)));
    setText($('#manual-purpose'), station.purpose);
    $('#manual-sections').innerHTML = station.manual.map((text, i) => `<div><dt>${L(manualHeadings[i])}</dt><dd>${L(text)}</dd></div>`).join('');
    renderChecks();
    renderCare();
    renderFault();
    updateProgress();
  }

  $$('[data-station]').forEach(button => button.addEventListener('click', () => {
    if (active === button.dataset.station) return;
    active = button.dataset.station;
    renderStation();
  }));
  $('#check-options').addEventListener('change', ({ target }) => {
    state[active].checks[Number(target.dataset.check)] = target.checked;
    state[active].checked = null;
    updateCheckFeedback();
    updateProgress();
  });
  $('#check-form').addEventListener('submit', event => {
    event.preventDefault();
    const s = state[active];
    s.checked = s.checks.every((value, i) => value === goodChecks[i]);
    updateCheckFeedback();
    updateProgress();
  });
  $('#care-options').addEventListener('change', ({ target }) => {
    const i = Number(target.dataset.care);
    state[active].care[i] = target.value;
    updateCareFeedback(i);
    updateProgress();
  });
  $('#fault-options').addEventListener('click', ({ target }) => {
    const button = target.closest('button[data-fault]');
    if (!button) return;
    const card = currentFault();
    card.picked = button.dataset.fault;
    state[active].solvedFault ||= card.picked === card.fault[1];
    updateFaultFeedback();
    updateProgress();
  });
  $('#fault-next').addEventListener('click', () => {
    const s = state[active];
    s.currentFault = (s.currentFault + 1) % s.faults.length;
    renderFault();
    $('#fault-prompt').focus();
  });

  const bulbs = [[bi('LED example', 'LED 灯泡示例'), 9], [bi('Incandescent example', '白炽灯泡示例'), 60]];
  const lumens = bi('800 lumens', '800 流明');
  const hoursLabel = n => bi(`${n} ${n === 1 ? 'hour' : 'hours'}`, `${n} 小时`);
  const wattsLabel = n => bi(`${n} watts`, `${n} 瓦`);
  const yearly = (watts, hours) => {
    const n = (watts * hours * 365 / 1000).toFixed(1);
    return bi(`${n} kilowatt-hours`, `${n} 千瓦时`);
  };
  const energyLabel = (label, value) => bi(`${label.en}: ${value.en}`, `${label.zh}：${value.zh}`);
  const hours = $('#bulb-hours');

  function renderEnergy() {
    const time = hours.valueAsNumber;
    const heard = hoursLabel(time);
    setText($('#bulb-hours-label'), heard);
    hours.setAttribute('aria-valuetext', L(heard));
    $('#bulb-labels').innerHTML = bulbs.map(([name, watts]) => {
      const stat = (label, value) => `<div data-read-unit><dt>${L(label)}</dt><dd>${L(value)}</dd></div>`;
      return `<article class="appliance-label"><h4>${L(name)}</h4><dl>
        ${stat(copy.brightness, lumens)}${stat(copy.power, wattsLabel(watts))}${stat(copy.energy, yearly(watts, time))}
        </dl><div class="appliance-meter" aria-hidden="true"><div style="width:${watts * time / 3.6}%"></div></div></article>`;
    }).join('');
  }
  hours.addEventListener('input', renderEnergy);

  const quiz = $('#appliance-quiz');
  Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
  $('.feedback', quiz).setAttribute('role', 'status');
  $('.qtext', quiz).tabIndex = -1;
  quiz.addEventListener('click', ({ target }) => {
    if (target.closest('.opt')) $('.qnext', quiz).focus();
    if (target.closest('.qnext')) $('.qtext', quiz).focus();
  });

  const clean = text => text.replace(/[\p{Extended_Pictographic}\uFE0F▶↺]/gu, '').trim();
  const pairs = list => list.flatMap(({ en, zh }) => [[clean(en), 'en'], [clean(zh), 'zh']]);
  const plain = node => {
    const clone = node.cloneNode(true);
    $$('rt,rp,.py,[aria-hidden="true"]', clone).forEach(el => el.remove());
    return clean(clone.textContent).replace(/\s+/g, ' ');
  };
  const selectors = {
    'appliance-manual': 'h3,p,dt,dd',
    'check-task': 'legend,p,#check-options label,button[type="submit"]',
    'care-task': 'h3,p,label,select',
    'fault-task': 'h3,legend,#fault-options button,#fault-feedback',
    'energy-model': 'h3,h4,p,label,output,[data-read-unit]',
    'appliance-quiz': '.qtext small,.qtext,.opt,.feedback,.explain,.qnext'
  };
  function narration(id) {
    return $$(selectors[id], document.getElementById(id)).filter(el => el.getClientRects().length).map(el => {
      if (el.matches('[data-read-unit]')) return `${plain(el.firstElementChild)}${Lab.lang === 'zh' ? '：' : ': '}${plain(el.lastElementChild)}`;
      if (el.matches('select')) return plain(el.selectedOptions[0]);
      if (el.matches('.qtext') && el.firstElementChild?.matches('small')) return clean(el.lastChild.textContent);
      return plain(el);
    }).filter(Boolean);
  }
  const speechNotice = document.createElement('p');
  speechNotice.className = 'appliance-speech-notice';
  speechNotice.setAttribute('role', 'status');
  let speechRequest = 0;
  $$('[data-listen]').forEach(button => button.addEventListener('click', () => {
    const request = ++speechRequest;
    speechNotice.textContent = '';
    button.after(speechNotice);
    const texts = narration(button.dataset.listen);
    const next = (index, finished = true) => {
      if (request !== speechRequest) return;
      if (!finished) setText(speechNotice, copy.readingStopped);
      if (finished && index < texts.length) Lab.speak(texts[index], {
        inner: index < texts.length - 1, onend: ok => next(index + 1, ok)
      });
    };
    next(0);
  }));

  const fixedText = () => $$('main [data-zh],.appliance-hero [data-zh],.lab-footer [data-zh]').map(el => bi(el.dataset.en || el.textContent, el.dataset.zh));
  const accessibleText = () => $$('[data-alt-zh],[data-aria-zh]').map(el => bi(el.dataset.accessibleEn, el.dataset.altZh || el.dataset.ariaZh));
  const finiteEnergy = Array.from({ length: 6 }, (_, i) => i + 1).flatMap(time => [hoursLabel(time), ...bulbs.map(([, watts]) => energyLabel(copy.energy, yearly(watts, time)))]);
  Lab.readAll(() => pairs([
    ...fixedText(), ...accessibleText(), ...manualHeadings, ...roles, ...Object.values(copy),
    ...Object.values(stations).flatMap(station => [station.purpose, ...station.manual, ...station.checks,
      ...station.care.flatMap(([action, , explain]) => [action, careText(true, explain), careText(false, explain)])]),
    ...Array.from({ length: 4 }, (_, i) => progressText(i)),
    ...bulbs.flatMap(([name, watts]) => [name, energyLabel(copy.brightness, lumens), energyLabel(copy.power, wattsLabel(watts))]),
    ...finiteEnergy, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
  ]));
  const faultPool = Object.values(stations).flatMap(station => station.faults.flatMap(([prompt, answer, explain]) =>
    [prompt, copy[answer], copy.retest, copy.keepUsing, faultText(true, explain), faultText(false, explain)]));
  const quizPool = questions.flatMap(({ q, options, answer, explain }) => [q, ...options, explain,
    bi(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)]);
  const quizCounts = Array.from({ length: questions.length + 1 }, (_, i) => {
    const text = (label, lang) => label[lang].replace('{n}', i).replace('{s}', i).replace('{t}', questions.length);
    const score = bi(text(Lab.UI.done, 'en'), text(Lab.UI.done, 'zh'));
    return i ? [score, bi(text(Lab.UI.q, 'en'), text(Lab.UI.q, 'zh'))] : [score];
  }).flat();
  if (Lab.collectAll && Lab.registerPool) Lab.registerPool(pairs([...faultPool, ...quizPool, ...quizCounts]));

  // The hub filters upcoming lessons out of its published topic list. Restore the current page's metadata locally.
  const preview = !Lab.topic && Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
  if (preview) {
    Lab.topic = preview;
    const crumb = document.createElement('span');
    crumb.className = 't';
    const title = document.createElement('span');
    title.dataset.en = preview.en;
    title.dataset.zh = preview.zh;
    crumb.append('/ ', title);
    $('.lab-nav .crumb')?.append(crumb);
  }
  const footerStandard = $('.lab-footer > p');
  const footerText = bi('China labor curriculum · Stage 4, Task Group 3, Use and Care of Household Appliances', '中国劳动课程标准 · 第四学段，任务群 3「家用器具使用与维护」');
  footerStandard.dataset.en = footerText.en;
  footerStandard.dataset.zh = footerText.zh;

  Lab.onLang(() => {
    speechRequest++;
    if (speechNotice.textContent) setText(speechNotice, copy.readingStopped);
    renderStation();
    renderEnergy();
    setText(footerStandard, footerText);
    $$('[data-alt-zh],[data-aria-zh]').forEach(el => {
      const attribute = el.dataset.altZh ? 'alt' : 'aria-label';
      el.dataset.accessibleEn ??= el.getAttribute(attribute);
      el.setAttribute(attribute, L(bi(el.dataset.accessibleEn, el.dataset.altZh || el.dataset.ariaZh)));
    });
    const voice = $('.lab-voice');
    voice.setAttribute('aria-label', L(copy.voice));
    voice.title = L(copy.voice);
    $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
  });
  if (preview) Lab.applyLang();
})();
