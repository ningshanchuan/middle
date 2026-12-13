(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const put = (selector, value) => { $(selector).textContent = L(value); };
  const amount = dollars => pair('$' + dollars, dollars + ' 美元');

  const conditions = [
    {
      name: pair('Original plan', '原定计划'), budget: 6, cold: true,
      detail: pair('Lin has an insulated bag and two frozen ice packs. The budget is $6.',
        '小林有一个保温袋和两个冻硬的冰袋，预算是 6 美元。')
    },
    {
      name: pair('Smaller budget', '预算减少'), budget: 4, cold: true,
      detail: pair('Lin still has the insulated bag and both ice packs. The new budget is $4.',
        '保温袋和两个冰袋都在，但预算只剩 4 美元。')
    },
    {
      name: pair('No ice packs', '没带冰袋'), budget: 6, cold: false,
      detail: pair('Lin forgot the ice packs. There’s no fridge at the wetlands. The budget is $6.',
        '小林忘带冰袋，湿地也没有冰箱。预算仍是 6 美元。')
    }
  ];

  const shelves = [
    {
      name: pair('Main', '主餐'),
      items: [
        {
          name: pair('Rice crackers & roasted chickpeas', '米饼和烤鹰嘴豆'), price: 3,
          detail: pair('Sealed, shelf-stable packs. Lin’s caregiver checked the labels for this trip.',
            '两包都未开封，可常温保存。小林的家人已经核对过这次买的包装。')
        },
        {
          name: pair('Rice & edamame box', '米饭毛豆便当'), price: 4, cold: true,
          detail: pair('Keep chilled. Lin’s caregiver checked the ingredients.',
            '需要冷藏。小林的家人已核对配料。')
        },
        {
          name: pair('Peanut butter wrap', '花生酱卷饼'), price: 2, containsPeanut: true,
          detail: pair('The ingredient list includes peanut butter.', '配料表里有花生酱。')
        },
        {
          name: pair('Crunchy oat bar', '脆燕麦棒'), price: 3, mayContainPeanut: true,
          detail: pair('The package says “may contain peanuts.”', '包装注明“可能含有花生”。')
        }
      ]
    },
    {
      name: pair('Fruit', '水果'),
      items: [
        {
          name: pair('Whole banana', '整根香蕉'), price: 1,
          detail: pair('Peel at lunch. Travels at room temperature.', '午餐时再剥皮，可常温携带。')
        },
        {
          name: pair('Refrigerated fruit cup', '冷藏水果杯'), price: 2, cold: true,
          detail: pair('Cut melon and berries. The package says to keep chilled.', '切好的瓜果和浆果，包装注明需冷藏。')
        }
      ]
    },
    {
      name: pair('Drink', '饮品'),
      items: [
        {
          name: pair('Water from home', '自带白水'), price: 0,
          detail: pair('250 mL of drinking water. 0 g added sugars.', '250 毫升饮用水，添加糖 0 克。')
        },
        {
          name: pair('Sweetened berry drink', '加糖莓果饮料'), price: 2,
          detail: pair('250 mL bottle. One serving contains 12 g of added sugars.', '整瓶 250 毫升，共一份，含 12 克添加糖。')
        }
      ]
    }
  ];

  const messages = {
    choose: pair('Choose a main, a fruit and a drink.', '请选择一份主餐、一种水果和一杯饮品。'),
    swap: pair('Try a swap before packing.', '先换一换，再打包。'),
    ready: pair('This bag works for the trip.', '这样搭配可以带去湿地。'),
    peanut: pair('The wrap contains peanuts. Choose a different main for Lin.',
      '卷饼含花生。给小林换一份主餐。'),
    mayContain: pair('The oat bar could contain peanuts. Set it aside and choose another main for Lin.',
      '燕麦棒可能含有花生。先把它放回去，给小林选另一份主餐。'),
    coldMain: pair('The rice box needs to stay cold. Choose a main that can travel at room temperature.',
      '米饭便当需要保冷。换一份可以常温携带的主餐。'),
    coldFruit: pair('The fruit cup needs to stay cold. Swap it for the whole banana.',
      '水果杯需要保冷。把它换成整根香蕉。'),
    over: pair('The total is over budget. Try a lower-priced item.',
      '总价超出预算。试着换一样价格更低的食物或饮品。'),
    readyCold: pair('Keep the chilled choices in the insulated bag with both frozen ice packs.',
      '把需要冷藏的食物放进保温袋，两个冻硬的冰袋都要放进去。'),
    readyShelf: pair('The foods you picked can travel at room temperature in this scenario.',
      '在这次出行的条件下，选好的食物可以常温携带。'),
    water: pair('The water costs nothing in this scenario and has 0 g of added sugars.',
      '在这个情境中，自带白水不用花钱，添加糖是 0 克。'),
    berry: pair('For the same 250 mL, the berry drink has 12 g more added sugars than the water.',
      '同样是 250 毫升，莓果饮料比白水多 12 克添加糖。'),
    lunchPending: pair('Build a lunch that fits the trip conditions to add it here.',
      '搭配好符合出行条件的午餐，就会显示在这里。'),
    dayPending: pair('Choose breakfast and dinner and finish the packed lunch to see the full day.',
      '选好早餐、晚餐，再搭配好便当，就能看见完整的一日饮食。'),
    dayReady: pair('You have a full day to compare. Find a grain or starchy food, a fruit or vegetable, and a protein-rich food. Which could you swap for a similar food you enjoy?',
      '三餐搭配好了。找一找谷薯类、蔬菜或水果，以及富含蛋白质的食物。哪一样可以换成你喜欢的同类食物？')
  };

  const comparisons = [
    {
      name: pair('Same 30 g', '同样 30 克'),
      oat: pair('120 mg (one serving)', '120 毫克（1 份）'),
      rice: pair('300 mg × 30 ÷ 100 = 90 mg', '300 毫克 × 30 ÷ 100 = 90 毫克'),
      takeaway: pair('At the same weight, the brown rice crackers have 30 mg less sodium.',
        '份量相同时，糙米饼干少 30 毫克钠。')
    },
    {
      name: pair('Same 100 g', '同样 100 克'),
      oat: pair('120 mg × 100 ÷ 30 = 400 mg', '120 毫克 × 100 ÷ 30 = 400 毫克'),
      rice: pair('300 mg (as listed)', '300 毫克（标签标示值）'),
      takeaway: pair('Scaling both samples to 100 g gives the same result: the brown rice crackers have less sodium at equal weight.',
        '都换算成 100 克，比较结果一样：份量相同时，糙米饼干的钠更少。')
    },
    {
      name: pair('Each whole bag', '各吃完整袋'),
      oat: pair('120 mg × 2 servings = 240 mg', '120 毫克 × 2 份 = 240 毫克'),
      rice: pair('300 mg × 40 ÷ 100 = 120 mg', '300 毫克 × 40 ÷ 100 = 120 毫克'),
      takeaway: pair('A whole oat cracker bag gives 240 mg of sodium. A whole brown rice cracker bag gives 120 mg. The bags hold different amounts.',
        '整袋燕麦饼干含钠 240 毫克，整袋糙米饼干含钠 120 毫克。两袋的净含量不同。')
    }
  ];

  const meals = [
    {
      name: pair('Breakfast', '早餐'),
      items: [
        { name: pair('Millet porridge, egg & pear', '小米粥、水煮蛋和梨') },
        { name: pair('Oats, plain yogurt & berries', '燕麦片、原味酸奶和浆果') }
      ]
    },
    {
      name: pair('Dinner', '晚餐'),
      items: [
        { name: pair('Brown rice, tofu & bok choy', '糙米饭、豆腐和小白菜') },
        { name: pair('Corn tortillas, black beans & cabbage', '玉米饼、黑豆和卷心菜') }
      ]
    }
  ];

  const groups = (host, data, change) => data.map(({ name, items }, group) => {
    const divider = document.createElement('div');
    divider.className = 'food-choice-group';
    const heading = document.createElement('h3');
    heading.id = host.id + '-' + group;
    heading.dataset.zh = name.zh;
    heading.textContent = name.en;
    divider.append(heading);
    const choices = document.createElement('div');
    choices.className = 'food-card-choices';
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-labelledby', heading.id);
    divider.append(choices);
    host.append(divider);
    return items.map((item, index) => {
      const button = makeChoice(item.name, () => change(group, index));
      button.className = 'food-item';
      if (item.detail) {
        const detail = document.createElement('span');
        detail.dataset.zh = item.detail.zh;
        detail.textContent = item.detail.en;
        detail.className = 'food-item-detail';
        button.append(detail);
      }
      if (item.price !== undefined) {
        const price = document.createElement('span');
        const cost = amount(item.price);
        price.dataset.zh = cost.zh;
        price.textContent = cost.en;
        price.className = 'food-price';
        button.append(price);
      }
      choices.append(button);
      return button;
    });
  });

  function makeChoice(name, change) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'food-chip';
    const label = document.createElement('span');
    label.className = 'food-item-name';
    label.dataset.zh = name.zh;
    label.textContent = name.en;
    button.append(label);
    button.addEventListener('click', change);
    return button;
  }

  function makeChips(host, data, change) {
    return data.map(({ name }, index) => host.appendChild(makeChoice(name, () => change(index))));
  }

  const setPressed = (buttons, selected) =>
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected)));
  const lunch = Array(shelves.length).fill(null);
  const day = Array(meals.length).fill(null);
  let scenario = 0;
  let basis = 0;
  const scenarioButtons = makeChips($('#food-scenarios'), conditions, index => {
    scenario = index;
    renderTrip();
  });
  const shelfButtons = groups($('#food-shelves'), shelves, (group, index) => {
    lunch[group] = lunch[group] === index ? null : index;
    renderTrip();
  });
  const compareButtons = makeChips($('#food-bases'), comparisons, index => {
    basis = index;
    renderComparison();
  });
  const mealButtons = groups($('#food-day-choices'), meals, (group, index) => {
    day[group] = day[group] === index ? null : index;
    renderDay();
  });

  function renderTrip() {
    setPressed(scenarioButtons, scenario);
    shelfButtons.forEach((buttons, group) => setPressed(buttons, lunch[group]));
    const condition = conditions[scenario];
    const [main, fruit, drink] = lunch.map((index, group) => shelves[group].items[index]);
    const chosen = [main, fruit, drink].filter(Boolean);
    const total = chosen.reduce((sum, item) => sum + item.price, 0);
    put('#food-condition', condition.detail);
    put('#food-total', amount(total));
    put('#food-budget', amount(condition.budget));

    const issues = [];
    if (main?.containsPeanut) issues.push(messages.peanut);
    if (main?.mayContainPeanut) issues.push(messages.mayContain);
    if (!condition.cold && main?.cold) issues.push(messages.coldMain);
    if (!condition.cold && fruit?.cold) issues.push(messages.coldFruit);
    if (total > condition.budget) issues.push(messages.over);

    const ready = issues.length === 0 && chosen.length === shelves.length;
    const state = issues.length ? 'swap' : ready ? 'ready' : 'choose';
    $('#food-trip-feedback').dataset.outcome = state;
    put('#food-trip-outcome', messages[state]);
    const reasons = issues.slice();
    if (ready) reasons.push(chosen.some(item => item.cold) ? messages.readyCold : messages.readyShelf);
    if (drink) reasons.push(drink.price === 0 ? messages.water : messages.berry);
    const list = $('#food-trip-reasons');
    list.hidden = !reasons.length;
    list.replaceChildren(...reasons.map(reason => {
      const item = document.createElement('li');
      item.textContent = L(reason);
      return item;
    }));
    renderDay(ready ? chosen : null);
  }

  function renderComparison() {
    setPressed(compareButtons, basis);
    const { oat, rice, takeaway } = comparisons[basis];
    put('#food-oat-math', oat);
    put('#food-rice-math', rice);
    put('#food-comparison', takeaway);
  }

  let lastReadyLunch = null;
  function renderDay(readyLunch = lastReadyLunch) {
    lastReadyLunch = readyLunch;
    mealButtons.forEach((buttons, group) => setPressed(buttons, day[group]));
    const preview = $('#food-day-lunch');
    if (readyLunch) {
      const list = document.createElement('ul');
      readyLunch.forEach(item => {
        const li = document.createElement('li');
        li.textContent = L(item.name);
        list.append(li);
      });
      preview.replaceChildren(list);
    } else {
      const message = document.createElement('p');
      message.textContent = L(messages.lunchPending);
      preview.replaceChildren(message);
    }
    put('#food-day-feedback', readyLunch && day.every(index => index !== null) ? messages.dayReady : messages.dayPending);
  }

  $('#food-reset').addEventListener('click', () => {
    lunch.fill(null);
    renderTrip();
    shelfButtons[0][0].focus();
  });

  const question = (q, options, explain) => ({ q, options, explain, answer: 0 });
  const questions = [
    question(pair('A bag has two servings. One serving has 120 mg of sodium. How much is in the whole bag?',
      '一袋饼干有两份，每份含钠 120 毫克。整袋含多少钠？'),
    [pair('240 mg', '240 毫克'), pair('120 mg', '120 毫克'), pair('60 mg', '60 毫克'), pair('2 mg', '2 毫克')],
    pair('Multiply 120 mg per serving by 2 servings. The label’s serving is the amount used to report the numbers.',
      '把每份 120 毫克乘以 2，得到 240 毫克。标签上的“每份”是计算营养成分含量的基准。')),
    question(pair('Two labels show 120 mg of sodium per 30 g and 300 mg per 100 g. Which has less sodium at equal weight?',
      '两种饼干分别标明每 30 克含钠 120 毫克、每 100 克含钠 300 毫克。同样重量下，哪种钠更少？'),
    [pair('The second one: 90 mg per 30 g', '第二种：每 30 克含钠 90 毫克'),
      pair('The first one: 120 is smaller than 300', '第一种：120 比 300 小'),
      pair('Both have the same amount', '两种一样多'),
      pair('There is no way to compare them', '没有办法比较')],
    pair('The second label gives 300 mg for 100 g. Thirty grams is 30% of that amount, with 90 mg of sodium.',
      '第二种每 100 克含钠 300 毫克。30 克是 100 克的 30%，含钠量也取 30%，就是 90 毫克。')),
    question(pair('A cracker bag says “made with whole grains.” Where can you find how much sodium is in a serving?',
      '饼干袋上写着“用全谷物制作”。到哪里查一份饼干含多少钠？'),
    [pair('The sodium row on the nutrition label, using the listed amount of food', '看营养成分表的钠这一行，并核对标示的份量'),
      pair('The “made with whole grains” claim', '看“用全谷物制作”这句话'),
      pair('The picture of the crackers', '看饼干的图片'),
      pair('The expiration or date label', '看日期标签或保质期')],
    pair('The front claim tells you something about the ingredients. The sodium row gives an amount for the weight or serving listed.',
      '包装正面的说法只介绍了配料的一项特点。营养成分表的钠这一行才会告诉你标示份量含多少钠。')),
    question(pair('Lin’s berry drink has 12 g of added sugars in 250 mL. The same volume of water has 0 g. Which everyday choice gives Lin less added sugar?',
      '250 毫升莓果饮料含 12 克添加糖，同样多的白水含 0 克。平时选哪种饮品，添加糖摄入量会更少？'),
    [pair('Water', '白水'), pair('The berry drink', '莓果饮料'), pair('Both give the same amount', '两种一样多'),
      pair('You need to know the sodium first', '必须先知道钠含量')],
    pair('The two amounts are both for 250 mL. Water gives Lin 0 g of added sugars for that same volume.',
      '两项数据都按 250 毫升比较。喝同样多，白水带来的添加糖是 0 克。')),
    question(pair('A bar says “may contain peanuts.” Lin is allergic to peanuts. What should Lin do?',
      '包装上写着“可能含有花生”。小林对花生过敏，该怎么做？'),
    [pair('Set it aside. Ask a trusted adult and follow the allergy plan.', '先别吃，请信任的成年人帮忙，并按过敏应对计划处理。'),
      pair('Try a bite to check.', '先尝一小口试试。'),
      pair('Pick out any visible nuts and eat the rest.', '挑出看得见的坚果，剩下的可以吃。'),
      pair('Read only the sodium line.', '只看钠含量。')],
    pair('Shared equipment can transfer tiny amounts of an allergen. Keep the food aside when the label warns of possible contact.',
      '共用设备可能让少量过敏原混入食物。看到“可能含有”的提示，这件食品应先放一边。')),
    question(pair('The trip has no fridge or ice packs. Which lunch choice fits that condition?',
      '这次出行没有冰箱，也没有冰袋。以下哪样食物适合带去？'),
    [pair('An unopened pack labeled for room-temperature storage', '标明未开封可常温保存的独立包装食品'),
      pair('A chilled rice box kept in a regular bag', '装在普通袋子里的冷藏米饭便当'),
      pair('A fruit cup that says “keep refrigerated”', '注明“需冷藏”的水果杯'),
      pair('A chilled meal wrapped in a towel', '用毛巾包裹的冷藏餐食')],
    pair('Choose items that can be stored at room temperature before opening when chilled foods can’t be kept cold.',
      '冷藏食品没法保冷时，可以选未开封可常温保存的食品。')),
    question(pair('Dinner is rice and tofu. Which addition brings another food group to the meal?',
      '晚餐有米饭和豆腐。加哪样可以多搭配一个食物类别？'),
    [pair('Stir-fried greens', '炒青菜'), pair('A second bowl of rice', '再来一碗米饭'),
      pair('Another piece of tofu', '再来一块豆腐'), pair('A spoonful of salt', '一勺盐')],
    pair('The greens add vegetables to the grain and protein-rich foods. Many kinds of vegetables could fill that role.',
      '米饭是谷类，豆腐富含蛋白质，再配上青菜，就多了一类蔬菜。换成其他蔬菜也可以。')),
    question(pair('Which source is most reliable for checking what the numbers on a nutrition label mean?',
      '想查清营养标签上的数字是什么意思，哪个来源最可靠？'),
    [pair('A food safety or public health agency’s guide that explains the label', '食品监管机构或公共卫生机构发布的标签指南'),
      pair('A snack company ad without label details', '没给出标签详情的零食广告'),
      pair('A popular comment with no source', '没有注明来源的热门评论'),
      pair('A friend’s guess based on the packaging color', '朋友根据包装颜色做的猜测')],
    pair('Check who published the advice and look for an explanation that you can compare with the actual package.',
      '先看建议是谁发布的，再看有没有清楚解释，能不能和实际包装对照。'))
  ];

  const quizHost = $('#food-quiz');
  Lab.quiz(quizHost, questions, { count: questions.length });
  const prompt = $('.qtext', quizHost);
  const next = $('.qnext', quizHost);
  const feedback = $('.feedback', quizHost);
  const explain = $('.explain', quizHost);
  const finish = pair('See your score', '查看得分');
  prompt.tabIndex = -1;
  prompt.setAttribute('role', 'heading');
  prompt.setAttribute('aria-level', '3');
  feedback.id = 'food-quiz-feedback';
  feedback.setAttribute('role', 'status');
  explain.id = 'food-quiz-explain';
  next.setAttribute('aria-describedby', 'food-quiz-feedback food-quiz-explain');

  function updateQuizNext() {
    if (feedback.textContent && $('small', prompt)?.textContent === Lab.fmt(Lab.UI.q, {
      n: questions.length, t: questions.length
    })) next.textContent = L(finish);
  }

  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt, .qnext')) Lab.stopSpeech();
  }, true);
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      updateQuizNext();
      next.focus();
    }
    if (event.target.closest('.qnext')) prompt.focus();
  });

  const clean = element => {
    const copy = element.cloneNode(true);
    copy.querySelectorAll('rt, rp, .py').forEach(node => node.remove());
    return Lab.speechNorm(copy.textContent);
  };
  $('#food-read-quiz').addEventListener('click', () => {
    if (Lab.speaking()) {
      Lab.stopSpeech();
      return;
    }
    const lang = Lab.lang;
    const counter = $('small', prompt);
    const lines = counter ? [
      clean(counter), ...(Lab.readUnits(prompt)?.parts || []),
      ...$$('.opt', quizHost).flatMap(button => Lab.readUnits(button)?.parts || [clean(button)])
    ] : [clean(prompt)];
    if (feedback.textContent) lines.push(clean(feedback), clean(explain));
    const wasVisible = next.style.display !== 'none';
    if (wasVisible) lines.push(clean(next));
    const text = lines.filter(Boolean);
    const play = index => {
      if (index < text.length && lang === Lab.lang) {
        Lab.speak(text[index], { lang, onend: ok => { if (ok) play(index + 1); } });
      }
    };
    play(0);
  });

  const standards = pair('China’s Level 4 health curriculum · U.S. NHES grades 6–8',
    '中国体育与健康课程标准水平四 · 美国六至八年级国家健康教育标准');
  const voiceLabel = pair('Read-aloud voice', '朗读声音');
  const navLabel = pair('Lesson navigation', '课程导航');
  const photo = $('.food-hero-photo img');
  const photoAlt = pair(photo.alt, photo.dataset.zhAlt);

  const title = pair('Meals, Drinks & Food Labels', '读懂食品标签，规划一日饮食');
  let breadcrumb;
  Lab.ready(() => {
    if (!Lab.topic) {
      breadcrumb = document.createElement('span');
      breadcrumb.className = 't';
      $('.lab-nav .crumb')?.append(breadcrumb);

      const topicsLink = document.createElement('a');
      topicsLink.href = '../index.html?lang=' + Lab.lang + '#health';
      topicsLink.dataset.labLink = '';
      topicsLink.dataset.zh = Lab.UI.all.zh;
      topicsLink.textContent = Lab.UI.all.en;
      const footerNav = document.createElement('div');
      footerNav.className = 'food-footer-nav';
      footerNav.append(topicsLink);
      $('.lab-footer').prepend(footerNav);
    }
    const footer = $('.lab-footer > p');
    footer.dataset.zh = standards.zh;
    footer.textContent = standards.en;
    $('#food-cook-link').hidden = !window.LAB_CATALOG.some(subject =>
      subject.id === 'labor' && subject.topics.some(topic => topic.id === 'cook-a-meal' && !topic.soon));
  });

  Lab.onLang(() => {
    document.title = L(title) + ' · ' + L(Lab.UI.home);
    if (breadcrumb) breadcrumb.textContent = '/ ' + L(title);
    $('.lab-nav').setAttribute('aria-label', L(navLabel));
    const voice = $('.lab-voice');
    voice.title = L(voiceLabel);
    voice.setAttribute('aria-label', voice.title);
    const theme = $('.lab-theme');
    theme.title = L(Lab.UI.theme);
    theme.setAttribute('aria-label', theme.title);
    $$('.lab-lang button').forEach(button => {
      button.lang = button.dataset.lang === 'zh' ? 'zh-CN' : 'en';
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    photo.alt = L(photoAlt);
    renderTrip();
    renderComparison();
    updateQuizNext();
  });

  const rows = values => values.flatMap(value => [[value.en, 'en'], [value.zh, 'zh']]);
  const staticRows = $$('header [data-zh], main [data-zh], header [data-zh-html]').map(node => {
    const translated = document.createElement('span');
    translated.innerHTML = node.dataset.zhHtml || '';
    return pair(clean(node), node.dataset.zh ?? clean(translated));
  });
  const quizRows = rows(questions.flatMap(({ q, options, explain: why }) => [q, ...options, why]));
  const quizUIRows = ['en', 'zh'].flatMap(lang => {
    const format = (value, replacements) => Object.entries(replacements)
      .reduce((text, [key, replacement]) => text.replace('{' + key + '}', replacement), value[lang]);
    return [
      ...questions.map((_, i) => format(Lab.UI.q, { n: i + 1, t: questions.length })),
      ...Array.from({ length: questions.length + 1 }, (_, s) => format(Lab.UI.done, { s, t: questions.length })),
      ...questions.map(({ answer, options }) => Lab.UI.wrong[lang] + options[answer][lang]),
      Lab.UI.right[lang], Lab.UI.nextQ[lang], Lab.UI.again[lang], finish[lang]
    ].map(value => [value, lang]);
  });

  const maxTotal = shelves.reduce((sum, shelf) => sum + Math.max(...shelf.items.map(item => item.price)), 0);
  Lab.readAll(() => [
    ...Lab.blockTexts($('.food-hero')), ...Lab.blockTexts($('main')),
    ...rows([
      ...staticRows,
      ...$$('[data-nav]').map(section => pair(section.dataset.nav, section.dataset.navZh)),
      ...conditions.flatMap(({ name, detail, budget }) => [name, detail, amount(budget)]),
      ...comparisons.flatMap(({ name, oat, rice, takeaway }) => [name, oat, rice, takeaway]),
      ...Object.values(messages),
      ...Array.from({ length: maxTotal + 1 }, (_, i) => amount(i)),
      pair('5%', '5%'), pair('15%', '15%'),
      standards, voiceLabel, navLabel, title, photoAlt, Lab.UI.home, Lab.UI.all, Lab.UI.theme, Lab.subject
    ]),
    ...quizUIRows
  ]);

  if (Lab.collectAll && Lab.registerPool) Lab.registerPool([...quizRows, ...quizUIRows]);
})();
