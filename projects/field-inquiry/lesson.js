(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const lessonTitle = text('Investigate a Question in the Field', '考察探究：从问题到证据');
  const breadcrumb = text('Field Inquiry', '考察探究');
  const times = {
    morning: text('9:00 AM', '上午 9:00'),
    afternoon: text('2:00 PM', '下午 2:00')
  };
  const sites = {
    A: { exposure:'sun', surface:'asphalt', description:text('Sunny asphalt', '阳光下的沥青'), morning:[25,26,27], afternoon:[37,38,39] },
    B: { exposure:'shade', surface:'asphalt', description:text('Shaded asphalt', '树荫下的沥青'), morning:[22,23,24], afternoon:[29,30,31] },
    C: { exposure:'shade', surface:'grass', description:text('Shaded grass', '树荫下的草地'), morning:[20,21,22], afternoon:[25,26,27] },
    D: { exposure:'sun', surface:'concrete', description:text('Sunny concrete', '阳光下的混凝土'), morning:[23,24,25], afternoon:[32,33,34] }
  };
  const exposures = ['shade', 'sun'];
  const draftTimes = { shade:'morning', sun:'afternoon' };
  const mapText = {
    firstPlan:text('Start with the draft schedule. The shaded site is measured in the morning and the sunny site in the afternoon.', '先按原计划测量：上午测树荫下的测点，下午测阳光下的测点。'),
    revisePlan:text('Move a sensor or change a time, then collect another round. The results show the last round you collected.', '换测点或改时间后，再采一轮。结果区显示的是上一次采样的数据。'),
    shadeSlot:text('Choose a shaded site', '选择树荫下的测点'),
    sunSlot:text('Choose a sunny site', '选择阳光下的测点'),
    ready:text('Both sensors are in place.', '两个测点都布置好了。'),
    needBoth:text('Choose a site in the sun and one in the shade to start sampling.', '先选一处阳光下的测点和一处树荫下的测点。'),
    planChanged:text('Collect again to see the results for this plan.', '再采一轮，就能看到新方案的结果。'),
    reset:text('Notebook reset. Choose two sites for a new investigation.', '现场记录已清空。请选择两处测点，开始新的考察。'),
    collect:text('Collect readings', '采集读数'),
    resample:text('Collect again', '重新采样'),
    firstResult:text('First round', '第一轮读数'),
    laterResult:text('Latest round', '最新一轮读数'),
    bothIssues:text('Time and surface material could both affect the temperature. They changed along with the shade, so both are confounding factors. Compare the two asphalt sites at matching times.', '测量时间和地面材料都可能影响温度，而且它们随光照条件一起变化，因此都是混杂因素。试试在同一时段比较两个沥青测点。'),
    timeIssue:text('The sun and shade readings come from different times of day. Some of the gap could be due to time. This is called a confounding factor. Sample both sites at the same time to check.', '阳光下和树荫下的读数来自不同时间，温差可能有一部分是时间造成的。时间在这里是混杂因素。把两个测点安排在同一时间测量，再比较一次。'),
    surfaceIssue:text('The times now match, but the surface materials differ. A difference in temperature could be due to the material. Try the two asphalt sites.', '时间已经对齐了，可地面材料不同，温差可能与材料有关。试试两个沥青测点。'),
    comparable:text('You matched the time and the pavement. The shaded asphalt was cooler in this round. Other differences between the sites, such as wind or how long each spot had been in the sun, could still affect the readings.', '两处的测量时间和路面材料一致。这一轮，树荫下的沥青更凉。两处的风力、地面被阳光照射的时长等差异，仍可能影响读数。'),
    continueReport:text('Open the field report →', '打开考察报告 →'),
    replaceReport:text('Start a new report with these readings →', '用这组读数开始一份新报告 →')
  };
  const mapKey = key => text(key + ' · ' + sites[key].description.en, key + ' · ' + sites[key].description.zh);
  const timeLabel = key => text(
    mapKey(key).en + ' sample time',
    mapKey(key).zh + '的采样时间'
  );
  const plotLabel = row => text(
    mapKey(row.key).en + ' · ' + times[row.time].en,
    mapKey(row.key).zh + ' · ' + times[row.time].zh
  );
  const reportSource = round => text(
    'Report readings: sites A and B at ' + times[round.rows[0].time].en + '.',
    '报告采用测点 A 和 B 在' + times[round.rows[0].time].zh + '的读数。'
  );
  function gapLabel({ rows:[shade, sun], gap }) {
    if (!gap) return text('Both sites had the same mean', '两处的平均温度相同');
    if (sun.mean > shade.mean) return text('Sunny site averaged ' + gap + ' °C warmer', '阳光下的测点平均高 ' + gap + ' ℃');
    return text('Shaded site averaged ' + gap + ' °C warmer', '树荫下的测点平均高 ' + gap + ' ℃');
  }

  function draftSummary(round) {
    const [shade, sun] = round.rows;
    return text(
      'In the first round, site ' + shade.key + ' averaged ' + shade.mean + ' °C at ' + times[shade.time].en +
        ' and site ' + sun.key + ' averaged ' + sun.mean + ' °C at ' + times[sun.time].en + '. The means were ' + round.gap + ' °C apart.',
      '第一轮中，测点 ' + shade.key + ' 在' + times[shade.time].zh + '的平均温度为 ' + shade.mean + ' ℃，测点 ' + sun.key +
        ' 在' + times[sun.time].zh + '的平均温度为 ' + sun.mean + ' ℃，两处相差 ' + round.gap + ' ℃。'
    );
  }

  function compare(shade, sun, schedule) {
    const rows = [shade, sun].map(key => {
      const site = sites[key];
      const time = schedule[site.exposure];
      const values = site[time];
      return { key, time, values, mean:values.reduce((a, b) => a + b, 0) / values.length };
    });
    const sameTime = rows[0].time === rows[1].time;
    const sameSurface = sites[shade].surface === sites[sun].surface;
    const note = sameTime
      ? sameSurface ? mapText.comparable : mapText.surfaceIssue
      : sameSurface ? mapText.timeIssue : mapText.bothIssues;
    return { rows, note, comparable:sameTime && sameSurface, gap:Math.abs(rows[1].mean - rows[0].mean) };
  }

  const reportNames = [
    text('Question', '问题'), text('Method', '方法'), text('Graph', '图表'), text('Claim', '结论')
  ];
  const option = (en, zh, feedbackEn, feedbackZh) => ({ label:text(en, zh), feedback:text(feedbackEn, feedbackZh) });
  const reportDone = {
    title:text('Report complete', '考察报告完成'),
    note:text('Check the limits before sharing: the findings describe surface temperatures at two sites on one simulated day. To see whether the pattern holds, measure more matched sites on other days.', '分享前检查结论的范围：结果只描述模拟当天两个测点的地表温度。想知道这个规律是否稳定，可以换几天，再测几组条件相近的地点。')
  };

  function reportSteps(round) {
    const [shade, sun] = round.rows;
    const when = times[shade.time];
    return [
      {
        prompt:text('Which question can these measurements answer?', '这些测量可以回答哪个问题？'),
        answer:1,
        options:[
          option('Which part of the schoolyard feels nicest?', '校园里哪里待着最舒服？',
            'Comfort is about people’s experiences. Interviews could help, and surface temperature alone gives only part of the picture.', '舒适是人的感受，可以用访谈来了解。地表温度只能提供一部分信息。'),
          option('How does the surface temperature of shaded asphalt compare with sunny asphalt at the same time?',
            '同一时间，树荫下和阳光下的沥青地表温度有什么不同？',
            'That question names what you measure and the two conditions you compare.', '这个问题说清了测量对象和要比较的两种条件。'),
          option('Are all shady places cooler at every time of day?', '所有有树荫的地方一整天都更凉吗？',
            'Two sites on one day are too few to answer a question about every shady place and time.', '一天里两个测点的数据，回答不了关于所有地点和时间的问题。')
        ]
      },
      {
        prompt:text('Which field note matches this round?', '哪条记录符合这一轮采样？'),
        answer:0,
        options:[
          option('On a clear day at ' + when.en + ', use the same infrared thermometer to take three surface readings on dry asphalt at site A and three at site B.',
            '找一个晴天，在' + when.zh + '用同一支红外测温仪，在测点 A 和 B 干燥的沥青地面各测 3 次地表温度。',
            'That records when, where, what, and how you measured.', '这条记录交代了时间、地点、测量对象和测量方法。'),
          option('Take one air reading at each site when you walk past.', '经过每个测点时，各测一次气温。',
            'The notebook records ground surface temperatures, three readings per site, and a matched time.', '记录的是地表温度，每处有 3 个读数，而且测量时间一致。'),
          option('Take three readings in the shade in the morning and three in the sun in the afternoon.', '上午在树荫下测 3 次，下午在阳光下测 3 次。',
            'Repeating a measurement cannot fix the fact that time and shade changed together.', '多测几次依然解决不了时间和光照同时变化的问题。')
        ]
      },
      {
        prompt:text('Which graph lets a reader check the comparison?', '哪种图表能让读者核对这次比较？'),
        answer:2,
        options:[
          option('A pie chart that treats the two means as slices of a whole.', '用饼图把两个平均温度画成整体的两部分。',
            'These temperatures are separate measurements. They do not represent fractions of a total.', '这两个温度是各自测得的量，并不是某个总量的两部分。'),
          option('One dot for the mean of all six readings, with no site labels.', '把 6 个读数合成一个平均值，只画一个点，不标测点。',
            'Combining all six readings hides the site difference that the question asks about.', '把 6 个读数合在一起，会掩盖问题要比较的测点差异。'),
          option('A dot plot with both sites on the same °C scale, showing all readings and each site’s mean.',
            '两组读数用同一个摄氏温标画成点图，标出每个读数和两处的平均值。',
            'On a shared scale you can see the difference and the spread of readings at each site.', '用同一个刻度，既能看出两处的温差，也能看出各处读数的分布。')
        ]
      },
      {
        prompt:text('Which claim fits the graph and its limits?', '哪条结论既符合图表，又交代了适用范围？'),
        answer:1,
        options:[
          option('Shade always lowers the air temperature by ' + round.gap + ' °C.', '有树荫的地方，气温总会低 ' + round.gap + ' ℃。',
            'The graph shows surface temperatures at two sites and one time. “Always” and “air temperature” both go beyond the data.', '图表只记录了两个测点在同一时段的地表温度。“总会”和“气温”都超出了数据能说明的范围。'),
          option(
            'In this round at ' + when.en + ', shaded asphalt averaged ' + shade.mean + ' °C, ' + round.gap + ' °C cooler than sunny asphalt (' + sun.mean + ' °C).',
            '这一轮在' + when.zh + '测得树荫下的沥青地表平均温度为 ' + shade.mean + ' ℃，比阳光下的沥青（' + sun.mean + ' ℃）低 ' + round.gap + ' ℃。',
            'You supported a local claim with two means, a unit, and the measurement time.', '你用两处的平均值、单位和测量时间，说明了这次比较的结果。'),
          option('The difference must still be due to one site being measured later.', '温差一定还是因为有一个测点测得更晚。',
            'That was a reasonable concern about the first round. The new readings were taken at the same time, which addresses that concern.', '第一轮确实有这个疑问。这一轮两处在同一时段测量，解决了这个问题。')
        ]
      }
    ];
  }

  const noiseSteps = [
    {
      prompt:text('Choose a source of evidence', '选择证据来源'),
      answer:1,
      options:[
        option('Ask one person which place seems louder.', '问一个人哪里听起来更吵。',
          'An interview tells you what that person noticed. Use a meter to compare sound levels. To study how people feel, invite several people who use both places to answer the same question voluntarily, and record no names.',
          '访谈能了解这个人的感受。要比较实际声级，可以用声级计。如果研究的是人的感受，可以请几位在两处都活动过的人自愿回答同一个问题，记录时省去姓名。'),
        option('Measure both places with the same sound level meter.', '用同一台声级计测量两个地点。',
          'The meter measures sound levels. To find out how the places feel to people, invite willing participants to answer the same interview question and leave names out of your notes.',
          '声级计测量声级。如果想了解大家在两处的感受，可以请人自愿回答同一个访谈问题，记录时省去姓名。'),
        option('Use a photo of each place at lunch.', '各找一张午休时间的现场照片。',
          'A photo shows what was happening, such as a crowd gathering. To compare sound levels, you also need meter readings.',
          '照片能记录现场情况，比如是否有人聚集。要比较声级，还需要声级计的读数。')
      ]
    },
    {
      prompt:text('Choose a sampling plan', '选择采样方案'),
      answer:2,
      options:[
        option('Check the gate in the morning and the courtyard at lunch.', '上午测校门口，午休时测庭院。',
          'Time and place would change together, just as in the first temperature comparison.', '地点和时段会同时变化，和第一轮测温遇到的问题一样。'),
        option('Take a single reading at the gate when a bus goes by.', '公交车经过时，只在校门口测一次。',
          'One passing bus captures a brief event. To compare the places, sample several times at both sites.', '一辆公交车经过，只代表短暂的情况。要比较两个地点，需要两处都测几次。'),
        option('Alternate between the two sites during one lunch break. At each site, hold the meter at the same height and measure the average sound level over 30 seconds.',
          '在同一次午休中交替测量两处。声级计保持同一高度，每次记录 30 秒内的平均声级。',
          'Alternating keeps the sampling times close. Use the same A-weighted setting (dBA) at both sites. It gives more weight to sounds our ears hear more easily. Record the times and make a note of events such as a passing bus.',
          '交替测量可以让两处的采样时间接近。两处都用 A 计权（dBA），这种设置会给人耳更容易听到的声音较大的权重。记下采样时间和公交车经过等情况。')
      ]
    },
    {
      prompt:text('The model records 64, 68, 66 dBA at the gate and 58, 61, 60 dBA in the courtyard. What can you say?',
        '模拟记录中，校门口的读数为 64、68、66 dBA，庭院的读数为 58、61、60 dBA。可以得出什么结论？'),
      answer:0,
      options:[
        option('The gate readings were higher during this lunch break.', '这次午休采样中，校门口的读数更高。',
          'Even the lowest gate reading (64 dBA) was higher than the highest courtyard reading (61 dBA). The result applies to the times sampled.',
          '校门口的最低读数（64 dBA）也高于庭院的最高读数（61 dBA）。这个结论适用于实际采样的时段。'),
        option('The gate is the loudest place on the whole campus all day.', '校门口一整天都是全校最吵的地方。',
          'The readings cover just two places and one lunch break. A wider claim would need wider sampling.',
          '数据只来自两个地点和一次午休。要把结论扩大到全校和全天，就要扩大采样范围。'),
        option('The readings prove that buses caused the entire difference.', '这些读数证明声级差全是公交车造成的。',
          'Record when a bus passes and compare more readings with and without buses. The current readings show a difference in sound level.',
          '可以记下公交车经过的时间，再比较有车和无车时的读数。现在的数据只说明声级有差别。')
      ]
    }
  ];
  const noiseDone = {
    title:text('Noise study complete', '噪声调查完成'),
    note:text('To see if the result holds on other days, repeat the schedule from safe spots away from traffic. To study where people prefer to spend lunch, ask permission before interviewing them and leave names and recordings out of your notes.',
      '想知道其他日子是否也这样，可以换几天，在远离车流的安全位置按同样的办法测量。想了解大家午休时更愿意待在哪里，要先征得对方同意，访谈时不录音，记录中不留姓名。')
  };
  const stepText = {
    next:text('Continue', '继续'),
    finishReport:text('Finish the report', '完成报告'),
    finishNoise:text('Finish the study', '完成调查'),
    replay:text('Try again', '再试一次'),
    reportReplay:text('Rebuild the report', '重新整理报告')
  };
  const speechText = {
    start:text('Read this section', '朗读本节'),
    stop:text('Stop reading', '停止朗读'),
    settings:text('Read-aloud settings', '朗读设置'),
    voice:text('Voice', '声音')
  };
  const navLabels = [
    ['.lab-voice', speechText.settings],
    ['.lab-theme', Lab.UI.theme],
    ['.lab-lang [data-lang="en"]', text('English', '英语')],
    ['.lab-lang [data-lang="zh"]', text('Simplified Chinese', '简体中文')]
  ];

  function choiceFeedback(step, index) {
    const feedback = step.options[index].feedback;
    return index === step.answer ? text('Correct! ' + feedback.en, '答对了！' + feedback.zh)
      : text('Try again. ' + feedback.en, '再想一想。' + feedback.zh);
  }

  function makeSteps(name, done, finish, onChange) {
    const title = $('#' + name + '-prompt');
    const choices = $('#' + name + '-options');
    const feedback = $('#' + name + '-feedback');
    const next = $('#' + name + '-next');
    let steps = [];
    let index = 0;
    let picked = null;

    function reflectChoice() {
      const step = steps[index];
      const correct = picked === step.answer;
      Array.from(choices.children).forEach((button, i) => {
        button.classList.toggle('is-right', correct && i === picked);
        button.classList.toggle('is-retry', !correct && i === picked);
        button.setAttribute('aria-disabled', String(correct));
        button.tabIndex = correct && i !== picked ? -1 : 0;
        if (i === picked) button.setAttribute('aria-describedby', feedback.id);
        else button.removeAttribute('aria-describedby');
      });
      feedback.textContent = picked === null ? '' : L(choiceFeedback(step, picked));
      next.hidden = !correct;
      next.textContent = L(index === steps.length - 1 ? finish : stepText.next);
      onChange?.(index, correct, steps);
    }

    function render() {
      if (!steps.length) return;
      const step = steps[index];
      choices.replaceChildren();
      if (!step) {
        title.textContent = L(done.title);
        feedback.textContent = L(done.note);
        next.hidden = false;
        next.textContent = L(name === 'report' ? stepText.reportReplay : stepText.replay);
        onChange?.(index, false, steps);
        return;
      }
      title.textContent = L(step.prompt);
      step.options.forEach(({label}, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'fi-choice';
        button.textContent = L(label);
        button.onclick = () => {
          if (picked === step.answer) return;
          picked = i;
          reflectChoice();
        };
        choices.append(button);
      });
      reflectChoice();
    }

    next.onclick = () => {
      if (index === steps.length) index = 0;
      else if (picked === steps[index]?.answer) index++;
      else return;
      picked = null;
      render();
      title.focus();
    };
    return {
      start(newSteps) {
        steps = newSteps;
        index = 0;
        picked = null;
        render();
      },
      render
    };
  }

  const quiz = [
    {
      q:text('Which question can you answer with a thermometer and two matched sites?', '有一支测温仪和两个条件相近的测点，能回答哪个问题？'),
      options:[text('Which site has the warmer ground at 2:00 PM?', '下午 2:00 哪个测点的地表温度更高？'), text('Which site feels more welcoming?', '哪个地方更让人想去？'), text('Which site gets stronger wind at 2:00 PM?', '下午 2:00 哪个测点的风更大？')],
      answer:0,
      explain:text('A testable question tells you what to measure and where or when to compare it.', '可检验的问题说清了要测量什么，以及要比较哪些地点或时间。')
    },
    {
      q:text('Which comparison best controls for time and surface material?', '哪组比较最能排除时间和地面材料的影响？'),
      options:[text('Morning shade and afternoon sun on asphalt', '比较上午树荫下和下午阳光下的沥青'), text('Shaded grass and sunny asphalt at the same time', '同一时间比较树荫下的草地和阳光下的沥青'), text('Shaded asphalt and sunny asphalt at the same time', '同一时间比较树荫下和阳光下的沥青')],
      answer:2,
      explain:text('Matching the surface and time makes the difference in sunlight easier to study.', '让材料和时间保持一致，就更容易考察光照条件的影响。')
    },
    {
      q:text('Why is time a confounding factor in the first schoolyard round?', '为什么时间是第一轮校园采样的混杂因素？'),
      options:[text('The clock showed the wrong time.', '时钟显示的时间不对。'), text('Time changed along with shade and could also affect temperature.', '时间和光照同时变化，时间也可能影响温度。'), text('The measurements were in Celsius.', '测量用的是摄氏度。')],
      answer:1,
      explain:text('Shaded sites were sampled in the morning, while sunny sites were sampled in the afternoon. The gap could reflect both shade and time of day.', '树荫下的读数取自上午，阳光下的读数取自下午。温差可能同时受光照和时段影响。')
    },
    {
      q:text('Which entry would help someone repeat a measurement?', '哪条记录最有助于别人重复测量？'),
      options:[text('It was cool there.', '那里挺凉的。'), text('29, 30, 31', '29、30、31'), text('Site B, 2:00 PM, clear sky, shaded dry asphalt, infrared thermometer, 29, 30, and 31 °C', '测点 B，下午 2:00，晴天，树荫下干燥的沥青，用红外测温仪测得 29、30、31 ℃')],
      answer:2,
      explain:text('The site, time, conditions, instrument, and units make the readings understandable and easier to reproduce.', '记录地点、时间、条件、仪器和单位，别人才能看懂这些读数，也更容易重复测量。')
    },
    {
      q:text('What can a shared-scale dot plot show that the two means alone cannot?', '用同一刻度画出的点图，比只列两个平均值多显示了什么？'),
      options:[text('How much the readings vary within each site', '每个测点的读数相差多少'), text('Why every reading has its exact value', '每个读数为什么恰好是那个数值'), text('What the temperature was the next day', '第二天的温度是多少')],
      answer:0,
      explain:text('The dots show individual readings. The mean summarizes them in one number and hides some of their variation.', '每个圆点代表一个读数。平均值把一组读数概括成一个数，看不出其中有多大波动。')
    },
    {
      q:text('The two asphalt means were 30 °C in shade and 38 °C in sun at 2:00 PM. Which claim is supported?', '下午 2:00，树荫下的沥青平均为 30 ℃，阳光下为 38 ℃。哪条结论有证据支持？'),
      options:[text('The entire schoolyard was 8 °C cooler in the shade all day.', '整个校园一整天里，树荫下都低 8 ℃。'), text('At the two sites and time sampled, the shaded surface averaged 8 °C cooler.', '在本次测量的两处沥青测点，树荫下的地表温度平均低 8 ℃。'), text('The air at the sunny site was exactly 38 °C.', '阳光下测点的气温恰好是 38 ℃。')],
      answer:1,
      explain:text('Subtract the two surface means to get 8 °C, and keep the claim within the places and time measured.', '两个地表温度的平均值相减得到 8 ℃，结论要限定在实际测过的地点和时间。')
    },
    {
      q:text('Which method best answers “Where do people feel more comfortable spending lunch?”', '想知道“大家在哪里度过午休更舒服”，最适合采用哪种方法？'),
      options:[text('Take one surface-temperature reading.', '只测一个地表温度读数。'), text('Measure wind speed at the gate.', '在校门口测风速。'), text('Invite people who use both places to answer the same question voluntarily, without collecting names.', '请在两处都活动过的人自愿回答同一个问题，无需记录姓名。')],
      answer:2,
      explain:text('This question asks about people’s experiences. Interviews can provide evidence about comfort, and instrument readings can give extra context.', '这个问题问的是人的感受。访谈能提供关于舒适度的证据，仪器读数可以作为补充。')
    },
    {
      q:text('A weather station reports an air temperature of 28 °C. How can you use it in the schoolyard study?', '气象站报告气温为 28 ℃。这条资料在校园考察中有什么用？'),
      options:[text('Use it as weather context alongside local surface readings.', '把它当作天气背景，同时参考校园里的地表温度读数。'), text('Enter it as the ground temperature at both sites.', '把它记成两个测点的地表温度。'), text('Use it to decide that the sunny surface must be cooler.', '据此断定阳光下的地面一定更凉。')],
      answer:0,
      explain:text('The station’s instrument measured air at another site. It gives context, while the schoolyard question needs local surface measurements.', '气象站测的是另一个地点的气温，可以作为背景。回答校园里的问题，需要用本地的地表温度读数。')
    }
  ];

  function setupSectionReading() {
    let active = null;
    function clear() {
      if (!active) return;
      active.textContent = L(speechText.start);
      active = null;
    }
    function stop() {
      clear();
      Lab.stopSpeech();
    }
    const controls = $$('[data-fi-read]');
    controls.forEach(control => {
      control.onclick = () => {
        const wasActive = active === control;
        stop();
        if (wasActive) return;
        Lab.unhalt();
        const section = control.closest('section, header');
        const rows = $$('[data-zh], [data-alt-zh], p, h3, th, td, #map-key li, .fi-slot label, .fi-slot time, .fi-slot select, #sample-label, .fi-choice, #report-outline strong, #report-link, #report-next, #noise-next, .qtext > small, .qtext, .qnext, .opt, .feedback, .explain', section)
          .filter(el => el.getClientRects().length && !el.closest('[hidden], [data-fi-read]') &&
            (el.matches('.qtext') || !el.querySelector('[data-zh]')))
          .map(el => {
            if (el.matches('img')) return el.alt;
            if (el.matches('select')) return el.selectedOptions[0].textContent;
            const copy = el.cloneNode(true);
            copy.querySelectorAll('rt, rp, .py, .qtext small').forEach(node => node.remove());
            return Lab.speechNorm(copy.textContent);
          })
          .filter(Boolean);
        active = control;
        active.textContent = L(speechText.stop);
        let i = 0;
        function advance(ok) {
          if (active !== control) return;
          if (!ok || Lab.speechHalted() || i >= rows.length) {
            clear();
            return;
          }
          Lab.speak(rows[i++], { lang:Lab.lang, inner:true, onend:advance });
        }
        advance(true);
      };
    });
    document.addEventListener('click', event => {
      if (active && !event.target.closest('[data-fi-read], .lab-player, .lab-vpanel')) stop();
    }, true);
    document.addEventListener('change', () => { if (active) stop(); }, true);
    document.addEventListener('keydown', event => { if (active && event.key === 'Escape') stop(); });
    Lab.onLang(() => {
      clear();
      controls.forEach(control => { control.textContent = L(speechText.start); });
    });
  }

  function setupQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count:quiz.length });
    const prompt = $('.qtext', host);
    const next = $('.qnext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    prompt.tabIndex = -1;
    prompt.setAttribute('role', 'heading');
    prompt.setAttribute('aria-level', '3');
    feedback.id = 'fi-quiz-feedback';
    explanation.id = 'fi-quiz-explanation';
    next.setAttribute('aria-describedby', feedback.id + ' ' + explanation.id);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target.closest('.qnext')) prompt.focus();
    });
  }

  function setupVoiceKeyboard() {
    const button = $('.lab-voice');
    if (!button) return;
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => {
      const panel = $('.lab-vpanel');
      if (!panel) return;
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', L(speechText.settings));
      $('.lab-vsel', panel)?.setAttribute('aria-label', L(speechText.voice));
      $('select, input', panel)?.focus();
      panel.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        Lab.stopSpeech();
        panel.remove();
        button.focus();
      });
    });
  }

  Lab.ready(() => {
    const pins = $$('.fi-pin');
    const sampleButton = $('#sample-btn');
    const samplePlan = $('#sample-plan');
    const mapStatus = $('#map-status');
    const plotRows = $('#plot-rows');
    const sampleTable = $('#sample-table');
    const selected = { shade:null, sun:null };
    const schedule = { ...draftTimes };
    let firstRound = null;
    let lastRound = null;
    let reportRound = null;
    const reportLink = $('#report-link');
    let roundCount = 0;
    let status = null;
    const altLabels = $$('[data-alt-zh]').map(img => [img, img.alt]);
    const voiceButton = $('.lab-voice');
    if (voiceButton) {
      voiceButton.addEventListener('click', event => {
        if (event.detail === 0) $('.lab-vpanel :is(select, input, button)')?.focus();
      });
      document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !$('.lab-vpanel')) return;
        voiceButton.click();
        voiceButton.focus();
      });
    }
    const crumb = $('.lab-nav .crumb');
    if (crumb && !Lab.topic) {
      // The catalog omits coming-soon topics from shared navigation until publication.
      const topic = document.createElement('span');
      topic.className = 't';
      const label = document.createElement('span');
      label.textContent = breadcrumb.en;
      label.dataset.zh = breadcrumb.zh;
      topic.append('/ ', label);
      crumb.append(topic);
    }

    const report = makeSteps('report', reportDone, stepText.finishReport, (index, correct, steps) => {
      const outlined = $('#report-outline');
      outlined.replaceChildren();
      reportNames.forEach((name, i) => {
        const li = document.createElement('li');
        const title = document.createElement('strong');
        title.textContent = L(name);
        li.append(title);
        if (i === index && !correct) li.setAttribute('aria-current', 'step');
        if (i < index || (i === index && correct)) {
          li.classList.add('is-filed');
          const filed = document.createElement('p');
          const step = steps[i];
          filed.textContent = L(step.options[step.answer].label);
          li.append(filed);
        }
        outlined.append(li);
      });
      const graphFiled = index > 2 || (index === 2 && correct);
      $('#report-evidence').hidden = !graphFiled;
      if (graphFiled) renderEvidence(reportRound, $('#report-plot-rows'), $('#report-sample-table'));
    });
    const noise = makeSteps('noise', noiseDone, stepText.finishNoise);

    function renderPlan() {
      pins.forEach(btn => {
        const key = btn.dataset.site;
        btn.setAttribute('aria-label', L(mapKey(key)));
        btn.setAttribute('aria-pressed', String(selected[sites[key].exposure] === key));
      });
      $('#map-key').replaceChildren(...pins.map(btn => {
        const item = document.createElement('li');
        const letter = document.createElement('b');
        letter.textContent = btn.dataset.site;
        item.append(letter, document.createTextNode(' · ' + L(sites[btn.dataset.site].description)));
        return item;
      }));
      $('#round-instruction').textContent = L(roundCount ? mapText.revisePlan : mapText.firstPlan);
      samplePlan.replaceChildren();
      exposures.forEach(exposure => {
        const slot = document.createElement('div');
        const key = selected[exposure];
        slot.className = 'fi-slot';
        if (!key) {
          slot.classList.add('fi-empty');
          const placeholder = document.createElement('p');
          placeholder.textContent = L(mapText[exposure + 'Slot']);
          slot.append(placeholder);
        } else if (!roundCount) {
          const name = document.createElement('p');
          name.className = 'fi-slot-name';
          name.textContent = L(mapKey(key));
          const time = document.createElement('time');
          time.dateTime = schedule[exposure] === 'morning' ? '09:00' : '14:00';
          time.textContent = L(times[schedule[exposure]]);
          slot.append(name, time);
        } else {
          const label = document.createElement('label');
          const select = document.createElement('select');
          select.id = 'fi-time-' + exposure;
          label.htmlFor = select.id;
          label.textContent = L(mapKey(key));
          for (const [value, name] of Object.entries(times)) {
            select.add(new Option(L(name), value));
          }
          select.value = schedule[exposure];
          select.setAttribute('aria-label', L(timeLabel(key)));
          select.onchange = () => {
            schedule[exposure] = select.value;
            status = mapText.planChanged;
            mapStatus.textContent = L(status);
          };
          slot.append(label, select);
        }
        samplePlan.append(slot);
      });
      sampleButton.disabled = exposures.some(exposure => !selected[exposure]);
      $('#sample-label').textContent = L(roundCount ? mapText.resample : mapText.collect);
      mapStatus.textContent = L(status || (sampleButton.disabled ? mapText.needBoth : mapText.ready));
    }

    function renderRound(animate = false) {
      $('#field-results').hidden = !lastRound;
      $('#report-wait').hidden = Boolean(reportRound);
      $('#report-body').hidden = !reportRound;
      if (reportRound) $('#report-source').textContent = L(reportSource(reportRound));
      if (!lastRound) return;
      $('#round-title').textContent = L(roundCount === 1 ? mapText.firstResult : mapText.laterResult);
      $('#round-note').textContent = L(lastRound.note);
      $('#mean-gap').textContent = L(gapLabel(lastRound));
      const draft = $('#draft-gap');
      draft.hidden = roundCount < 2;
      draft.textContent = draft.hidden ? '' : L(draftSummary(firstRound));
      const newReport = lastRound.comparable && lastRound.rows[0].time !== reportRound?.rows[0].time;
      reportLink.hidden = !reportRound;
      reportLink.textContent = L(newReport ? mapText.replaceReport : mapText.continueReport);
      renderEvidence(lastRound, plotRows, sampleTable, animate);
    }

    function renderEvidence(round, chart, table, animate = false) {
      chart.replaceChildren();
      table.replaceChildren();
      round.rows.forEach(row => {
        const plot = document.createElement('div');
        plot.className = 'fi-plot-row';
        plot.classList.toggle('is-shade', sites[row.key].exposure === 'shade');
        plot.classList.toggle('is-new', animate);
        const name = document.createElement('p');
        name.textContent = L(plotLabel(row));
        const track = document.createElement('div');
        track.className = 'fi-track';
        track.setAttribute('aria-hidden', 'true');
        const mark = (value, className) => {
          const dot = document.createElement('span');
          dot.className = className;
          dot.style.setProperty('--position', (value - 20) / 25 * 100 + '%');
          track.append(dot);
        };
        row.values.forEach(value => mark(value, 'fi-point'));
        mark(row.mean, 'fi-mean');
        plot.append(name, track);
        chart.append(plot);

        const record = table.insertRow();
        const heading = document.createElement('th');
        heading.scope = 'row';
        heading.textContent = L(plotLabel(row));
        record.append(heading);
        record.insertCell().textContent = row.values.join(L(text(', ', '、')));
        record.insertCell().textContent = row.mean;
      });
    }

    function useReport(round) {
      if (round.rows[0].time === reportRound?.rows[0].time) return;
      reportRound = round;
      report.start(reportSteps(round));
    }

    reportLink.addEventListener('click', event => {
      event.preventDefault();
      if (!reportRound) return;
      if (lastRound?.comparable) {
        useReport(lastRound);
        renderRound();
      }
      $('#report-prompt').focus();
    });

    pins.forEach(btn => {
      btn.onclick = () => {
        const key = btn.dataset.site;
        const exposure = sites[key].exposure;
        selected[exposure] = selected[exposure] === key ? null : key;
        status = roundCount && selected.shade && selected.sun ? mapText.planChanged : null;
        renderPlan();
      };
    });

    sampleButton.onclick = () => {
      if (!selected.shade || !selected.sun) return;
      const reading = compare(selected.shade, selected.sun, schedule);
      if (!firstRound) firstRound = reading;
      lastRound = reading;
      if (reading.comparable && !reportRound) useReport(reading);
      roundCount++;
      status = null;
      renderPlan();
      renderRound(true);
      $('#round-title').focus();
    };

    $('#restart').onclick = () => {
      exposures.forEach(exposure => {
        selected[exposure] = null;
        schedule[exposure] = draftTimes[exposure];
      });
      firstRound = null;
      lastRound = null;
      reportRound = null;
      roundCount = 0;
      status = mapText.reset;
      renderPlan();
      renderRound();
      pins[0].focus();
    };

    Lab.onLang(() => {
      if (!Lab.topic) document.title = L(lessonTitle) + ' · ' + L(Lab.UI.home);
      $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
      if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      for (const [selector, label] of navLabels) {
        const button = $(selector);
        if (!button) continue;
        button.setAttribute('aria-label', L(label));
        button.title = L(label);
        if (button.dataset.lang) button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      }
      altLabels.forEach(([img, en]) => { img.alt = L(text(en, img.dataset.altZh)); });
      renderPlan();
      renderRound();
      if (reportRound) report.render();
      noise.render();
    });
    noise.start(noiseSteps);
    setupQuiz();
    setupSectionReading();
    setupVoiceKeyboard();
  });

  // Register every fixed simulation branch, including the steps and feedback that are hidden at startup.
  const pairs = localized => Object.entries(localized).map(([lang, value]) => [value, lang]);
  const stepCopy = steps => steps.flatMap(step => [step.prompt, ...step.options.flatMap((choice, i) => [choice.label, choiceFeedback(step, i)])]);
  const rounds = ['B','C'].flatMap(shade => ['A','D'].flatMap(sun => Object.keys(times).flatMap(shadeTime =>
    Object.keys(times).map(sunTime => compare(shade, sun, { shade:shadeTime, sun:sunTime }))
  )));
  const staticCopy = $$('[data-zh], [data-alt-zh]')
    .map(el => el.dataset.altZh ? text(el.alt, el.dataset.altZh) : text(el.textContent.trim(), el.dataset.zh));
  const allCopy = [
    ...staticCopy, lessonTitle, breadcrumb, Lab.UI.home, ...Object.values(speechText), ...navLabels.map(([, label]) => label),
    ...Object.values(mapText), ...Object.values(times), ...Object.values(stepText), ...reportNames,
    ...Object.values(reportDone), ...Object.values(noiseDone), ...stepCopy(noiseSteps),
    ...$$('[data-nav]').map(el => text(el.dataset.nav, el.dataset.navZh)),
    ...Object.keys(sites).map(key => text(key, key)),
    ...Object.keys(sites).map(mapKey),
    ...Object.keys(sites).map(timeLabel),
    ...rounds.flatMap(round => [
      gapLabel(round),
      ...(round.rows[0].time === draftTimes.shade && round.rows[1].time === draftTimes.sun ? [draftSummary(round)] : []),
      ...round.rows.flatMap(row => [plotLabel(row), text(row.values.join(', '), row.values.join('、')), text(String(row.mean), String(row.mean))]),
      ...(round.comparable ? [reportSource(round), ...stepCopy(reportSteps(round))] : [])
    ]),
    ...['20','25','30','35','40','45'].map(value => text(value, value))
  ];
  const inventory = copy => Array.from(new Map(copy.flatMap(pairs).map(row => [row[1] + '|' + row[0], row])).values());
  Lab.readAll(() => inventory(allCopy));

  const quizFeedback = quiz.map(item => {
    const answer = item.options[item.answer];
    return text(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
  });
  const fill = (copy, values) => text(
    copy.en.replace(/\{(\w+)\}/g, (_, key) => values[key]),
    copy.zh.replace(/\{(\w+)\}/g, (_, key) => values[key])
  );
  const progressCopy = quiz.map((_, i) => fill(Lab.UI.q, { n:i + 1, t:quiz.length }));
  const scoreCopy = Array.from({ length:quiz.length + 1 }, (_, i) => fill(Lab.UI.done, { s:i, t:quiz.length }));
  const quizControls = [...quizFeedback, ...progressCopy, ...scoreCopy, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
  Lab.readAll(() => inventory(quizControls));
  if (Lab.collectAll) {
    const quizCopy = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
    Lab.registerPool(inventory([...quizCopy, ...quizControls]));
  }
})();
