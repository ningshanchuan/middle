(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const both = (en, zh) => ({en, zh});

  function write(element, text) {
    const next = L(text);
    if (element.dataset.rendered === next) return;
    element.textContent = next;
    element.dataset.rendered = next;
  }

  function localized(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text.en;
    element.dataset.zh = text.zh;
    if (className) element.className = className;
    return element;
  }

  function addFrame(host, title, text, date) {
    const frame = document.createElement('article');
    frame.className = 'rr-frame';
    if (date) frame.append(localized('p', date, 'rr-date'));
    frame.append(localized('h3', title), localized('p', text));
    host.append(frame);
    return frame;
  }

  function focusFrame(frames, selected) {
    frames.forEach((frame, index) => {
      const active = index === selected;
      frame.classList.toggle('is-active', active);
      frame.inert = !active;
      if (active) frame.removeAttribute('aria-hidden');
      else frame.setAttribute('aria-hidden', 'true');
    });
  }

  function setRangeText(input, text) {
    input.setAttribute('aria-valuetext', L(text));
  }

  let narration = 0;
  const speechRows = [];
  function startReading(lines) {
    const run = ++narration;
    const language = Lab.lang;
    return (async () => {
      for (const line of lines) {
        if (run !== narration || language !== Lab.lang) break;
        Lab.speak(L(line));
        await Lab.whenSpoken();
      }
    })();
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const cause = $('#cause-slider');
  const causeStops = $$('#cause-stops button');
  const causeFrames = $$('#cause-frames .rr-frame');
  const playButton = $('#cause-play');
  const play = both('Play', '播放');
  const pause = both('Pause', '暂停');
  let playing = !motion.matches;
  let inView = false;
  let causeTimer;

  function showCause() {
    const step = Number(cause.value);
    focusFrame(causeFrames, step);
    causeStops.forEach((stop, index) => {
      if (index === step) stop.setAttribute('aria-current', 'step');
      else stop.removeAttribute('aria-current');
    });
    const stop = causeStops[step];
    setRangeText(cause, both(stop.dataset.en || stop.textContent, stop.dataset.zh));
    write($('#cause-value'), `${step + 1} / ${causeFrames.length}`);
    // Lab reapplies data-zh before the language callback, so keep both versions in sync.
    const caption = playing ? pause : play;
    playButton.dataset.en = caption.en;
    playButton.dataset.zh = caption.zh;
    playButton.textContent = L(caption);
    $('#cause-stops').setAttribute('aria-label', L(both('Steps of the February Revolution', '二月革命的经过')));
  }

  function scheduleCause() {
    clearTimeout(causeTimer);
    if (!playing || !inView || document.hidden) return;
    causeTimer = setTimeout(() => {
      cause.stepUp();
      if (cause.value === cause.max) playing = false;
      showCause();
      scheduleCause();
    }, 2900);
  }

  function seekCause() {
    playing = false;
    showCause();
    scheduleCause();
  }

  cause.addEventListener('input', seekCause);
  causeStops.forEach((stop, index) => stop.addEventListener('click', () => {
    cause.value = index;
    seekCause();
  }));
  playButton.addEventListener('click', () => {
    playing = !playing;
    if (playing && cause.value === cause.max) cause.value = cause.min;
    showCause();
    scheduleCause();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) seekCause();
  });
  document.addEventListener('visibilitychange', scheduleCause);
  if ('IntersectionObserver' in window) {
    const opening = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      scheduleCause();
    }, {threshold:0.25});
    opening.observe($('#cause-exhibit'));
  } else {
    inView = true;
    scheduleCause();
  }

  const timeline = [
    {
      year:'1917', date:both('March 1917 · began in February on Russia’s old calendar', '1917年3月（按俄国旧历在2月爆发）'),
      title:both('February Revolution', '二月革命'),
      text:both('Protests and strikes spread in Petrograd. Troops joined protesters, and political support for the tsar fell away. Nicholas II abdicated on March 15. The Provisional Government took office. The Petrograd Soviet also held influence.', '彼得格勒的抗议和罢工不断扩大。部分士兵倒向示威者，沙皇失去了政治支持，于3月15日退位。临时政府接掌政权，彼得格勒苏维埃也有很大影响力。'),
      source:{
        credit:both('League of Nations, Report on Economic Conditions in Russia, 1922, p. 13', '国际联盟，《俄国经济状况报告》，1922年，第13页（本课译文）'),
        quote:both('“… long bread queues were to be seen daily in both cities.”', '“……这两座城市每天都能看到购买面包的长队。”'),
        answer:both('The report says residents in both cities faced long lines day after day. To find out why, compare harvest records with railway shipping records. Even when a country grows enough grain, its cities can struggle to get it.', '报告说，两地居民每天都要排长队。要查明原因，可以把收成记录和铁路货运记录放在一起看。即使全国粮食产量足够，城市的供应仍可能跟不上。'),
        url:'https://deriv.nls.uk/dcn23/1903/4834/190348340.23.pdf'
      }
    },
    {
      year:'1917', date:both('November 6–8, 1917 · October 24–26 on Russia’s old calendar', '1917年11月6—8日（俄国旧历10月24—26日）'),
      title:both('October Revolution', '十月革命'),
      text:both('The Bolsheviks seized key sites in Petrograd. They overthrew the Provisional Government. The Congress of Soviets adopted decrees on peace and land. The land decree abolished private ownership of landlords’ estates without paying the owners.', '布尔什维克控制了彼得格勒的要地，推翻了临时政府。苏维埃代表大会通过《和平法令》和《土地法令》。《土地法令》规定废除地主的土地所有权，地主不获补偿。'),
      source:{
        credit:both('Second Congress of Soviets, Decree on Peace, November 8, 1917 (translated for this lesson)', '全俄苏维埃第二次代表大会，《和平法令》，1917年11月8日（本课据俄文节译）'),
        quote:both('“[The government] proposes that all warring peoples and their governments begin negotiations immediately for a just, democratic peace.”', '“［政府］建议一切交战国的人民及其政府立即开始谈判，缔结公正、民主的和平。”'),
        answer:both('The decree appealed to the peoples and governments of countries at war. The signed Treaty of Brest-Litovsk, in March 1918, shows when Soviet Russia formally left World War I.', '法令向交战国的人民和政府发出呼吁。1918年3月签订的《布列斯特和约》可用来查证苏维埃俄国何时正式退出一战。'),
        url:'https://www.marxists.org/russkij/trotsky/works/trotl404.html'
      }
    },
    {
      year:'1918', date:both('March 3, 1918', '1918年3月3日'),
      title:both('Soviet Russia leaves World War I', '苏维埃俄国退出一战'),
      text:both('Soviet Russia signed the Treaty of Brest-Litovsk, accepting major territorial losses to leave World War I. Civil war intensified. The new government collected grain from farms for the army and cities.', '苏维埃俄国签订《布列斯特和约》，以失去大片领土为代价退出一战。俄国内战日益激烈，新政权向农民征粮，供应军队和城市。')
    },
    {
      year:'1919', date:both('May 4, 1919', '1919年5月4日'),
      title:both('May Fourth Movement in China', '中国五四运动'),
      text:both('Students in Beijing protested the Paris Peace Conference decision over Germany’s rights in Shandong. More people read about Marxism during the political debates and activism of the period. The Communist Party of China was founded in 1921.', '北京学生抗议巴黎和会把德国在山东的权益转交日本。当时有不少思想论争和社会运动，接触马克思主义的人也多了。1921年，中国共产党成立。')
    },
    {
      year:'1921', date:both('March 1921', '1921年3月'),
      title:both('New Economic Policy', '新经济政策'),
      text:both('After years of war, Soviet Russia ended forced grain collection. It introduced a tax paid in produce. Families could keep the rest or trade it locally.', '多年战争和动荡过后，苏维埃俄国改用实物缴纳的粮食税代替余粮收集制。农户交税后，剩余的农产品可以自留或在当地交易。'),
      source:{
        credit:both('All-Russian Central Executive Committee, tax-in-kind decree, March 21, 1921, §8 (translated for this lesson)', '全俄中央执行委员会，关于以实物税代替征收制的法令，1921年3月21日，第8条（本课据俄文节译）'),
        quote:both('“Farmers have full control over the food, raw materials, and animal feed they have left after paying the tax …”', '“交税后剩下的食品、原料和饲料，完全由农户自行支配……”'),
        answer:both('Keeping or trading a surplus can give families a reason to grow more. Harvest and market records could test the prediction. Weather, transport, and prices also matter.', '能留下或出售余粮，可能提高农户增产的积极性。可以用收成和市场记录核对预测，还应考虑天气、运输和价格。'),
        url:'https://e-ecolog.ru/docs/lHtpdayv_WbBWjaitiXWI'
      }
    },
    {
      year:'1922', date:both('December 30, 1922', '1922年12月30日'),
      title:both('The Soviet Union is formed', '苏联成立'),
      text:both('Four Soviet republics formed the USSR. Soviet Russia, created in 1917, was the largest founding republic.', '四个苏维埃共和国组成苏联。1917年建立的苏维埃俄国，是其中最大的加盟共和国。')
    },
    {
      year:'1928', date:both('1928–32', '1928—1932年'),
      title:both('The first Five-Year Plan', '第一个五年计划'),
      text:both('The plan directed resources toward heavy industry. Output of coal, pig iron, and machinery rose rapidly. Everyday goods received less investment. Forced collectivization spread from 1929.', '第一个五年计划把资源优先投向重工业。煤炭、生铁和机械产量快速增长，日用消费品生产得到的投入相对较少。1929年起，强制农业集体化大规模推行。')
    },
    {
      year:'1932', date:both('1932–33', '1932—1933年'),
      title:both('Famine in the Soviet countryside', '苏联农村发生大饥荒'),
      text:both('Famine struck Ukraine and parts of Russia in 1932–33. In Kazakhstan it began in 1930. Millions died. Forced collectivization and state procurement policies helped drive the disaster. Local conditions varied.', '1932—1933年，乌克兰和俄罗斯部分地区发生大饥荒，哈萨克斯坦的饥荒早在1930年就已开始。大饥荒造成数百万人死亡，强制集体化和国家征购政策是重要因素，各地情况有所不同。')
    },
    {
      year:'1937', date:both('1937–38', '1937—1938年'),
      title:both('Industrial growth and the Great Purge', '工业增长与大清洗'),
      text:both('The second plan ended in 1937 with much higher heavy-industry output. During the Great Purge, many people were arrested, jailed, sent to labor camps, or executed. Many families suffered.', '第二个五年计划于1937年结束，重工业产量显著上升。大清洗期间，许多人被捕、被关押或送进劳改营，有人被处决，许多家庭因此受到冲击。')
    }
  ];

  const sourceNames = [
    both('Bread lines before the revolution', '革命前的面包长队'),
    both('A call for peace', '呼吁和谈'),
    null, null,
    both('The grain tax decree', '粮食税法令')
  ];
  const sourceNote = both('Open the original document', '查看原始材料');
  const sourceJump = both('Read the source below', '阅读下方史料');
  const timeSlider = $('#time-slider');
  const timePrev = $('#time-prev');
  const timeNext = $('#time-next');
  const timeFrames = timeline.map((event, index) => {
    const frame = addFrame($('#time-frames'), event.title, event.text, event.date);
    if (!event.source) return frame;

    const anchor = localized('a', sourceJump, 'rr-time-link');
    anchor.href = `#rr-source-${index}`;
    frame.append(anchor);

    const documentCard = document.createElement('article');
    documentCard.className = 'rr-panel';
    documentCard.id = `rr-source-${index}`;
    documentCard.dataset.reading = '';
    const source = event.source;
    const credit = localized('small', source.credit, 'rr-note');
    credit.dataset.noread = '';
    const sourceLink = localized('a', sourceNote);
    sourceLink.href = source.url;
    const controls = document.createElement('div');
    controls.className = 'rr-links';
    const listen = localized('button', both('🔊 Read aloud', '🔊 朗读'), 'btn ghost');
    listen.type = 'button';
    listen.dataset.speak = '';
    controls.append(listen, sourceLink);
    documentCard.append(
      localized('h4', sourceNames[index]),
      localized('blockquote', source.quote),
      localized('p', source.answer),
      controls, credit
    );
    $('#rr-sources').append(documentCard);
    return frame;
  });

  timeSlider.max = timeline.length - 1;
  const eventAt = () => timeline[Number(timeSlider.value)];
  function showTime() {
    const event = eventAt();
    focusFrame(timeFrames, Number(timeSlider.value));
    write($('#time-year'), event.year);
    setRangeText(timeSlider, both(
      `${event.date.en} · ${event.title.en}`, `${event.date.zh} · ${event.title.zh}`
    ));
    timePrev.setAttribute('aria-label', L(both('Previous event', '上一事件')));
    timeNext.setAttribute('aria-label', L(both('Next event', '下一事件')));
    timePrev.disabled = timeSlider.value === timeSlider.min;
    timeNext.disabled = timeSlider.value === timeSlider.max;
  }

  timeSlider.addEventListener('input', showTime);
  timePrev.addEventListener('click', () => { timeSlider.stepDown(); showTime(); });
  timeNext.addEventListener('click', () => { timeSlider.stepUp(); showTime(); });
  $('#time-read').addEventListener('click', () => {
    const event = eventAt();
    startReading([event.date, event.title, event.text]);
  });

  const harvestInput = $('#harvest');
  const grainKeys = [
    {id:'state', title:both('To the state', '交给国家')},
    {id:'home', title:both('For the household', '家庭留粮')},
    {id:'market', title:both('Available to sell', '可以出售')}
  ];
  const sackCount = count => both(`${count} ${count === 1 ? 'sack' : 'sacks'}`, `${count}袋`);
  const equationFor = (harvest, state, home, market) => both(
    `${harvest} − ${state} − ${home} = ${sackCount(market).en} to sell`,
    `${harvest} − ${state} − ${home} = ${market}袋可售`
  );
  function buildLedger(host) {
    const track = document.createElement('div');
    track.className = 'rr-sacks';
    track.setAttribute('aria-hidden', 'true');
    const sacks = Array.from({length:Number(harvestInput.max)}, () => track.appendChild(document.createElement('span')));
    const ledger = document.createElement('dl');
    ledger.className = 'rr-ledger-values';
    const amounts = grainKeys.map(({title}) => {
      const row = document.createElement('div');
      const amount = document.createElement('dd');
      row.append(localized('dt', title), amount);
      ledger.append(row);
      return amount;
    });
    const equation = document.createElement('p');
    equation.className = 'rr-sum';
    host.append(track, ledger, equation);
    return {sacks, amounts, equation};
  }

  const requisition = buildLedger($('#flow-requisition'));
  const tax = buildLedger($('#flow-tax'));
  function fillLedger(ledger, [harvest, state, home]) {
    const market = harvest - state - home;
    [state, home, market].forEach((count, index) => write(ledger.amounts[index], sackCount(count)));
    write(ledger.equation, equationFor(harvest, state, home, market));
    ledger.sacks.forEach((sack, index) => {
      const bin = index < state ? 'state' : index < state + home ? 'home' : index < harvest ? 'market' : '';
      if (bin && sack.dataset.bin !== bin) sack.dataset.bin = bin;
      else if (!bin) delete sack.dataset.bin;
    });
  }

  function allocations(harvest) {
    return [[harvest, harvest - 6, 6], [harvest, 2, Math.min(6, harvest - 2)]];
  }

  function showGrain() {
    const harvest = Number(harvestInput.value);
    const [requisitionRule, taxRule] = allocations(harvest);
    write($('#harvest-value'), String(harvest));
    setRangeText(harvestInput, sackCount(harvest));
    fillLedger(requisition, requisitionRule);
    fillLedger(tax, taxRule);
  }

  harvestInput.addEventListener('input', showGrain);
  for (let harvest = Number(harvestInput.min); harvest <= Number(harvestInput.max); harvest++) {
    speechRows.push(sackCount(harvest));
    for (const [, state, home] of allocations(harvest)) {
      speechRows.push(equationFor(harvest, state, home, harvest - state - home));
    }
  }

  // Physical output from Table 27 in Davies, Harrison and Wheatcroft.
  const years = [1928, 1932, 1937];
  const series = [
    {id:'coal', title:both('Coal', '煤炭'), unit:both('million metric tons', '百万吨'), values:[35.5, 64.4, 128.0]},
    {id:'iron', title:both('Pig iron', '生铁'), unit:both('million metric tons', '百万吨'), values:[3.3, 6.2, 14.5]},
    {id:'cotton', title:both('Cotton cloth', '棉布'), unit:both('million linear meters', '百万米（按长度计）'), values:[2678, 2694, 3448]}
  ];
  const periods = [
    both('1928 · First plan begins', '1928年 · 第一个五年计划开始'),
    both('1932 · First plan ends', '1932年 · 第一个五年计划结束'),
    both('1937 · Second plan ends', '1937年 · 第二个五年计划结束')
  ];
  const indexOf = (value, baseline) => Math.round(value / baseline * 100);
  const chartFrames = years.map((year, index) => {
    const coal = series[0].values;
    const result = indexOf(coal[index], coal[0]);
    const equation = `${coal[index]} ÷ ${coal[0]} × 100 ${index === 0 ? '=' : '≈'} ${result}`;
    return addFrame($('#chart-frames'), periods[index], both(`Coal: ${equation}.`, `煤炭：${equation}。`));
  });
  const barRows = series.map(seriesItem => {
    const row = document.createElement('div');
    const heading = document.createElement('div');
    heading.className = 'rr-bar-heading';
    const index = document.createElement('strong');
    heading.append(localized('b', seriesItem.title), index);
    const meter = document.createElement('div');
    meter.className = 'rr-meter';
    meter.dataset.series = seriesItem.id;
    meter.setAttribute('aria-hidden', 'true');
    const fill = meter.appendChild(document.createElement('span'));
    const raw = document.createElement('p');
    raw.className = 'rr-bar-raw';
    row.append(heading, meter, raw);
    $('#industry-bars').append(row);
    const values = seriesItem.values.map(value => {
      const rounded = indexOf(value, seriesItem.values[0]);
      const quantity = both(
        `${value.toLocaleString('en-US')} ${seriesItem.unit.en}`,
        `${value.toLocaleString('zh-CN')}${seriesItem.unit.zh}`
      );
      const reading = both(`Index ${rounded}`, `指数${rounded}`);
      speechRows.push(quantity, reading);
      return {quantity, reading, rounded};
    });
    return {values, index, raw, fill};
  });
  const chartSlider = $('#chart-slider');
  function showChart() {
    const position = Number(chartSlider.value);
    focusFrame(chartFrames, position);
    write($('#chart-year'), String(years[position]));
    setRangeText(chartSlider, periods[position]);
    barRows.forEach(({values, index, raw, fill}) => {
      const value = values[position];
      write(index, value.reading);
      write(raw, value.quantity);
      fill.style.transform = `scaleX(${value.rounded / 500})`;
    });
  }
  chartSlider.addEventListener('input', showChart);

  const evidence = [
    {
      title:both('Food · ration lists and prices', '粮食 · 配给记录与物价'),
      text:both('Compare a ration list with a family diary. A ration list records the assigned amount. A diary can describe what a family actually got.', '把口粮配给表和家庭日记放在一起看。配给表记载规定数量，日记可说明一家人实际拿到了多少。')
    },
    {
      title:both('Work · payrolls, prices, and letters', '工作 · 工资单、物价和书信'),
      text:both('A factory payroll records jobs and pay. Shop prices show what those wages could buy. Letters can describe working conditions.', '工厂工资单记录岗位和工资。结合商店物价，可以算出工资能买到什么。书信可以反映劳动条件。')
    },
    {
      title:both('Safety · court records and diaries', '生活安全 · 司法记录与日记'),
      text:both('Arrest and sentencing records document punishments. Compare them with letters or diaries to see how families were affected.', '逮捕和判决记录说明人们受到怎样的处罚。结合书信或日记，可以了解他们的家人受到什么影响。')
    }
  ];
  const evidenceSlider = $('#evidence-slider');
  const evidenceFrames = evidence.map(({title, text}) => addFrame($('#evidence-frames'), title, text));
  function showEvidence() {
    const index = Number(evidenceSlider.value);
    focusFrame(evidenceFrames, index);
    setRangeText(evidenceSlider, evidence[index].title);
    write($('#evidence-value'), `${index + 1} / ${evidence.length}`);
  }
  evidenceSlider.addEventListener('input', showEvidence);

  const showExhibits = () => {
    showCause();
    showTime();
    showGrain();
    showChart();
    showEvidence();
  };
  Lab.translate($('main'));
  Lab.onLang(() => {
    narration++;
    showExhibits();
    $$('[data-rr-alt]').forEach(photo => {
      photo.dataset.enAlt ??= photo.alt;
      photo.alt = L(both(photo.dataset.enAlt, photo.dataset.rrAlt));
    });
  });

  function plainText(element) {
    const copy = element.cloneNode(true);
    $$('rt,rp,[data-noread]', copy).forEach(child => child.remove());
    return copy.textContent.trim();
  }

  const readable = element => both(element.dataset.en ?? plainText(element), element.dataset.zh);
  $$('[data-reading]').forEach(block => {
    const button = $('[data-speak]', block);
    if (!button) return;
    button.addEventListener('click', () => {
      const lines = $$('h3,h4,p,blockquote', block).filter(line => !line.closest('[data-noread],[aria-hidden="true"]'));
      startReading(lines.map(readable));
    });
  });

  // Include every scrubber state and closed reading panel in the recording crawl.
  Lab.registerPool(() => {
    const texts = [...speechRows, play, pause];
    $$('main [data-zh]').forEach(element => {
      if (!element.closest('[data-noread]')) texts.push(readable(element));
    });
    texts.push(both('The Russian Revolution & the Soviet Union', '俄国十月革命与苏联的建设'));
    $$('[data-rr-alt]').forEach(photo => texts.push(both(photo.dataset.enAlt, photo.dataset.rrAlt)));
    return texts.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  });

  const question = (q, explain, ...options) => ({q, options, answer:0, explain});
  const finalQuiz = [
    question(
      both('Which sequence best explains how World War I helped bring about the February Revolution?', '哪一条因果链最能说明第一次世界大战怎样推动了二月革命？'),
      both('Wartime losses and disrupted supplies contributed to unrest. Strikes and soldiers’ defections weakened the tsar’s hold on power.', '战争伤亡和供应受阻加剧了不满，罢工和士兵倒戈削弱了沙皇对政权的控制。'),
      both('Losses and shortages → strikes → soldiers join protests → abdication', '伤亡和短缺 → 罢工 → 士兵加入示威 → 沙皇退位'),
      both('Strikes → abdication → Russia enters World War I → shortages', '罢工 → 沙皇退位 → 俄国参加一战 → 物资短缺'),
      both('Food tax → strikes → Bolsheviks depose the tsar → peace', '征收粮食税 → 罢工 → 布尔什维克推翻沙皇 → 和平'),
      both('Formation of the USSR → war losses → creation of the Provisional Government', '苏联成立 → 战争损失 → 临时政府成立')),
    question(
      both('Which change belonged to the October Revolution?', '哪项变化发生在十月革命中？'),
      both('In February the tsar abdicated. In October Lenin’s Bolsheviks overthrew the Provisional Government.', '二月革命推翻沙皇统治。十月革命中，列宁领导的布尔什维克推翻了临时政府。'),
      both('The Bolsheviks overthrew the Provisional Government.', '布尔什维克推翻临时政府。'),
      both('Nicholas II abdicated and the Provisional Government took office.', '尼古拉二世退位，临时政府接掌政权。'),
      both('The Soviet Union launched the first Five-Year Plan.', '苏联开始实施第一个五年计划。'),
      both('Four Soviet republics formed the USSR.', '四个苏维埃共和国组成苏联。')),
    question(
      both('Why do textbooks call the November 1917 uprising the October Revolution?', '为什么公历1917年11月发生的起义叫“十月革命”？'),
      both('Russia used the Julian calendar at the time. The Bolsheviks took power on October 25 in the old calendar, or November 7 on today’s calendar.', '当时俄国使用儒略历。布尔什维克掌权的日子是旧历10月25日，也就是公历11月7日。'),
      both('It was October on the calendar Russia then used.', '按当时俄国使用的历法，起义发生在10月。'),
      both('October and November refer to two different uprisings.', '10月和11月指的是两次不同的起义。'),
      both('The name commemorates the signing of the 1918 peace treaty.', '这个名称是为了纪念1918年和约的签订。'),
      both('It marks the day the Provisional Government was formed.', '这个名称纪念临时政府成立的日子。')),
    question(
      both('What can you conclude directly from the Decree on Peace excerpt?', '从《和平法令》的节选中，可以直接得出什么结论？'),
      both('The decree records a call for talks. A signed treaty would be evidence that an agreement was reached.', '法令记录了发起谈判的呼吁。要证明达成了协议，还要查签署的条约。'),
      both('The new government called for immediate peace negotiations.', '新政府呼吁立即进行和平谈判。'),
      both('Every government invited to negotiate accepted.', '所有受到邀请的政府都同意谈判。'),
      both('The fighting ended the day the decree was passed.', '法令通过当天，战斗就停止了。'),
      both('Soldiers in every Russian unit approved of the decree.', '俄国各部队的士兵全都赞成这项法令。')),
    question(
      both('How did the October Revolution influence events in China in the May Fourth era?', '十月革命对五四运动前后中国的思想和社会活动产生了什么影响？'),
      both('Li Dazhao and others discussed the Russian example and spread Marxism. The Shandong issue directly sparked the May Fourth protest, and Chinese organizers founded the CPC in 1921.', '李大钊等人介绍俄国革命并传播马克思主义。山东问题直接引发五四抗议，中国共产党由中国的革命者于1921年创建。'),
      both('It encouraged the spread of Marxism as Chinese organizers pursued their own goals.', '十月革命推动马克思主义传播，中国的革命者也在探索本国的发展道路。'),
      both('It directly caused the Shandong decision at the Paris Peace Conference.', '十月革命直接造成巴黎和会对山东问题的决定。'),
      both('It led the Provisional Government to found the CPC in 1917.', '十月革命使俄国临时政府在1917年成立中国共产党。'),
      both('Its influence began after the May Fourth generation had left public life.', '十月革命的影响直到五四一代退出公共生活后才开始。')),
    question(
      both('Which statement describes how grain policy changed in 1921?', '哪一项正确描述了1921年的粮食政策变化？'),
      both('The New Economic Policy replaced requisition with tax in kind and allowed peasants to use or trade what remained.', '新经济政策用粮食税代替余粮收集制，农民可以自用或交易交税后的余粮。'),
      both('The state replaced requisition with a tax in kind and allowed trade in the surplus.', '国家以粮食税代替余粮收集制，允许买卖余粮。'),
      both('The state replaced the tax with requisitions and closed local markets.', '国家改征余粮并关闭地方市场。'),
      both('The state redistributed all industry to farm households.', '国家把所有工业企业分给农户。'),
      both('A new treaty ended the need for state grain collection.', '一份新条约结束了国家征粮的需要。')),
    question(
      both('Under the model’s tax rule, what changes when the harvest rises from 12 to 14 sacks?', '按模型的粮食税规则，收获从12袋增加到14袋，会发生什么变化？'),
      both('With two sacks of tax and six for the household, the amount available to sell goes from four to six sacks.', '粮食税仍为2袋，家庭留粮仍为6袋，可以出售的粮食从4袋增加到6袋。'),
      both('The family can sell two more sacks.', '农户可以多卖2袋。'),
      both('The family pays two more sacks in tax.', '农户要多交2袋粮食税。'),
      both('The amount the family can sell stays the same.', '农户可以卖出的粮食数量不变。'),
      both('All 14 sacks become available to sell.', '14袋粮食全部可以出售。')),
    question(
      both('According to the timeline, what was established in 1917 and in 1922?', '根据时间轴，1917年和1922年各成立了什么？'),
      both('The Bolsheviks established Soviet Russia in 1917. Four Soviet republics formed the larger union in 1922.', '1917年布尔什维克建立苏维埃俄国。1922年四个苏维埃共和国组成苏联。'),
      both('Soviet Russia began in 1917, and the USSR was formed in 1922.', '1917年建立苏维埃俄国，1922年成立苏联。'),
      both('The USSR was formed in 1917, and the tsar abdicated in 1922.', '1917年成立苏联，1922年沙皇退位。'),
      both('The NEP began in 1917, and Soviet Russia left World War I in 1922.', '1917年开始实行新经济政策，1922年苏维埃俄国退出一战。'),
      both('The first plan began in 1917, and the second plan began in 1922.', '1917年开始第一个五年计划，1922年开始第二个五年计划。')),
    question(
      both('The 1932 coal index is about 181 with 1928 set to 100. What does that tell you?', '以1928年为100，1932年的煤炭产量指数约为181。这说明什么？'),
      both('Output was about 181% of the starting value. Subtracting the starting 100% gives an increase of about 81%.', '1932年产量约为基准产量的181％，减去基准的100％，就是约81％的增幅。'),
      both('Coal output was about 81% higher than in 1928.', '煤炭产量比1928年增长约81％。'),
      both('Coal output was about 181% higher than in 1928.', '煤炭产量比1928年增长约181％。'),
      both('The USSR produced 181 million metric tons of coal in 1932.', '1932年苏联出产了1.81亿吨煤炭。'),
      both('Coal output was about 19% lower than in 1928.', '煤炭产量比1928年下降约19％。')),
    question(
      both('What connects forced collectivization and the famine?', '强制农业集体化与大饥荒有什么联系？'),
      both('Forced changes disrupted farming. Heavy state grain collections made food harder to obtain in several affected regions.', '强制改变农业组织方式扰乱了生产，高额的国家征购使多个受灾地区更难获得粮食。'),
      both('Forced reorganization and harsh grain collection made the crisis worse.', '强制重组农业和严厉征粮加剧了危机。'),
      both('Collectivization began after the famine as a relief program.', '农业集体化是在饥荒后开始的救灾措施。'),
      both('Collectivization restored the market rules of the NEP.', '农业集体化恢复了新经济政策的市场规则。'),
      both('Rising coal output identifies the main cause of rural hunger.', '煤炭产量的上升说明了农村饥饿的主要原因。')),
    question(
      both('Which statement fits both the industrial data and records of people’s lives in the 1930s?', '哪一项既符合20世纪30年代的工业数据，也符合有关人民生活的记录？'),
      both('The chart shows uneven growth. Famine and repression are documented with other evidence, and occurred during the period of industrial expansion.', '图表显示工业增长不均衡。其他史料记录了工业扩张时期发生的饥荒和镇压。'),
      both('Heavy industry expanded rapidly while some industries lagged and many families suffered.', '重工业快速发展，同时一些行业发展较慢，许多家庭遭受苦难。'),
      both('Heavy and light industry grew equally and food supplies improved everywhere.', '轻重工业增长幅度相同，各地粮食供应都有所改善。'),
      both('Consumer goods grew fastest, leaving machinery production at its 1928 level.', '消费品产量增长最快，机械产量维持1928年的水平。'),
      both('The second plan stopped industrial growth because of the Great Purge.', '大清洗导致第二个五年计划期间工业增长停止。')),
    question(
      both('What best tests whether rapid industrial growth improved daily life?', '要检验工业快速增长是否改善了日常生活，哪种办法最合适？'),
      both('Use output figures for industrial capacity and household records for access to food, work, goods, and safety.', '用产量数据了解工业能力，再用家庭生活记录考察食物、工作、物资和生活安全。'),
      both('Compare industrial output with evidence about food access, wages, and family experiences.', '把工业产量与粮食供应、工资和家庭经历的证据相比较。'),
      both('Compare coal tonnage with pig-iron tonnage.', '只比较煤炭和生铁的吨数。'),
      both('Read the output targets as a record of what households received.', '把计划的生产指标当成家庭实际得到物资的记录。'),
      both('Use the date of the first plan as a measure of wages.', '用第一个五年计划的开始日期来衡量工资。'))
  ];
  Lab.quiz($('#rr-quiz'), finalQuiz, {count:12});
  $$('#rr-quiz .feedback').forEach(el => el.setAttribute('role', 'status'));

  // The catalog marker remains pending review. The page cites its own verified standards.
  Lab.ready(() => {
    const footerStandard = $('.lab-footer > p');
    if (!footerStandard) return;
    footerStandard.textContent = 'China Grade 9, Vol. 2, Unit 3 · Georgia GSE SS6H3a, SSWH17 (context), SSWH18a';
    footerStandard.dataset.zh = '统编版九年级下册第三单元 · 佐治亚州 GSE SS6H3a、SSWH17（背景）、SSWH18a';
    Lab.translate(footerStandard.parentElement);
  });
  window.LabPinyin?.refresh();
  document.documentElement.classList.remove('rr-loading');
})();

