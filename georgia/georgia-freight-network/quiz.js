(() => {
  'use strict';
  const t = (en,zh) => ({ en,zh });
  const questions = [
    {
      q:t('A ship from the Atlantic needs to unload containers in Georgia. Which stop fits?', '一艘从大西洋驶来的货船要在佐治亚州卸下集装箱。应该停在哪一站？'),
      options:[t('Macon', '梅肯'),t('Savannah port', '萨凡纳港'),t('ATL airport', '亚特兰大机场'),t('Atlanta rail yard', '亚特兰大铁路货场')],
      answer:1,
      explain:t('The Savannah River connects the Port of Savannah to the Atlantic. Cranes unload ships at the port.', '萨凡纳河把萨凡纳港和大西洋连起来。船靠岸后，吊机把集装箱卸下。')
    },
    {
      q:t('Which example shows intermodal container shipping?', '哪个例子体现了集装箱多式联运？'),
      options:[t('The same sealed box moves from ship to train to truck.', '同一个密封货箱先用船运，再用火车和卡车运。'),t('A truck follows two interstate highways.', '一辆卡车先后经过两条州际公路。'),t('A ship stops at two Atlantic ports.', '一艘船先后停靠两个大西洋港口。'),t('A train picks up more railcars at a yard.', '一列火车在货场加挂了几节车厢。')],
      answer:0,
      explain:t('The box travels by water, rail and road. Each transfer moves the box as one unit.', '同一个箱子先后用水运、铁路和公路运送。每次换装都是整箱搬运。')
    },
    {
      q:t('Which highways connect the coast to Macon and then toward Atlanta?', '从佐治亚州沿海到梅肯，再去亚特兰大，要经过哪两条州际公路？'),
      options:[t('I‑75, then I‑95', '先走 I‑75，再走 I‑95'),t('I‑95, then I‑85', '先走 I‑95，再走 I‑85'),t('I‑16, then I‑75', '先走 I‑16，再走 I‑75'),t('I‑85, then I‑16', '先走 I‑85，再走 I‑16')],
      answer:2,
      explain:t('I‑16 runs inland toward Macon. From there, I‑75 leads north toward Atlanta.', 'I‑16 从沿海通往内陆的梅肯。从梅肯出发，沿 I‑75 北上就能去亚特兰大。')
    },
    {
      q:t('A few urgent machine parts land at ATL. Which plan completes their delivery?', '几件急用的机器零件已运抵亚特兰大机场。怎样把它们送到仓库？'),
      options:[t('A cargo plane taxis to the warehouse.', '货机滑行到仓库。'),t('A ship picks them up outside the terminal.', '货船到航站楼外提货。'),t('The crates wait at a distant rail yard.', '货箱在远处的铁路货场等候。'),t('A truck collects them at the cargo terminal.', '卡车到航空货站接货。')],
      answer:3,
      explain:t('Air can bring small, urgent cargo over long distances quickly. A truck takes it from the airport to the delivery address.', '航空适合远距离运送小件急货。卡车再沿公路把货从机场送到收货点。')
    },
    {
      q:t('In the model, four containers cost $2,760 by road or $1,840 with rail. What is the saving?', '模型中，4 箱货走公路要 2,760 美元，接铁路要 1,840 美元。接铁路能省多少？'),
      options:[t('$920', '920 美元'),t('$740', '740 美元'),t('$1,840', '1,840 美元'),t('$4,600', '4,600 美元')],
      answer:0,
      explain:t('Subtract $1,840 from $2,760. The rail route saves $920 and takes six extra hours in the model.', '用 2,760 减去 1,840，得到 920 美元。模型中，铁路方案多花 6 小时。')
    },
    {
      q:t('A truck carries one box. A train has twelve slots. Compare how many trucks or trains can move six boxes.', '卡车一辆装 1 箱。一列火车预留 12 个货位。运 6 箱货，走公路或铁路各要几辆车？'),
      options:[t('One truck or six trains', '1 辆卡车，或 6 列火车'),t('Six trucks or one train', '6 辆卡车，或 1 列火车'),t('Six trucks or six trains', '6 辆卡车，或 6 列火车'),t('One truck or one train', '1 辆卡车，或 1 列火车')],
      answer:1,
      explain:t('Each truck has one slot. All six boxes fit in the twelve slots reserved on one train.', '每辆卡车只有 1 个货位。一列火车预留了 12 个货位，装得下全部 6 箱。')
    },
    {
      q:t('At the rail yard, which job prepares a sealed container for its last mile?', '在铁路货场，哪个岗位的工作能让密封集装箱接着完成末端配送？'),
      options:[t('A pilot taxis a plane to a gate.', '飞行员把飞机滑行到登机口。'),t('A ship crew steers into Savannah.', '船员驾驶货船驶入萨凡纳港。'),t('A lift operator sets the container onto a truck chassis.', '吊机司机把集装箱放到卡车底盘上。'),t('A passenger checks a suitcase at the airport.', '旅客在机场托运行李。')],
      answer:2,
      explain:t('The lift operator makes the rail-to-road handoff. The truck driver then takes the box to the delivery address.', '吊机司机负责铁路到公路的换装，卡车司机再把箱子送到收货地址。')
    },
    {
      q:t('A train moves quickly once it leaves. Why might the rail route still take longer?', '列车出发后开得很快，为什么整条铁路方案仍可能更慢？'),
      options:[t('Speed always decides the route time.', '途中速度总是决定全程用时。'),t('An interstate highway adds a flight.', '走州际公路会多出一段航程。'),t('Sealed containers always travel more slowly.', '密封集装箱总是运得更慢。'),t('Loading and waiting add time at the handoffs.', '交接时装卸和等待也需要时间。')],
      answer:3,
      explain:t('Total time includes travel and time spent at hubs. A fast leg can still be part of a slower route.', '全程用时包括路上行驶和在节点停留。某一段跑得快，整条路线仍可能更慢。')
    }
  ];
  Lab.ready(() => {
    const quiz = document.getElementById('freightQuiz');
    const count = questions.length;
    Lab.quiz(quiz,questions,{ count, pool:questions });
    const question = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback');
    const next = quiz.querySelector('.qnext');
    question.tabIndex = -1;
    question.setAttribute('role','heading');
    question.setAttribute('aria-level','3');
    feedback.classList.add('pline');
    feedback.setAttribute('role','status');
    next.classList.add('pline');
    const spoken = value => value.replace(/^[✅❌🎉]\s*/u,'').trim();
    function syncFeedback() {
      const text = spoken(feedback.textContent);
      if (text) feedback.dataset.readPara = JSON.stringify([text]);
      else delete feedback.dataset.readPara;
    }
    quiz.addEventListener('click',event => {
      syncFeedback();
      if (event.target.closest('.opt') && next.style.display !== 'none' && event.detail === 0) next.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    Lab.onLang(syncFeedback);
    Lab.readAll(() => [
      spoken(Lab.L(Lab.UI.right)), Lab.L(Lab.UI.nextQ), Lab.L(Lab.UI.again),
      ...Array.from({length:count},(_,i) => Lab.fmt(Lab.UI.q,{n:i+1,t:count})),
      ...Array.from({length:count+1},(_,s) => spoken(Lab.fmt(Lab.UI.done,{s,t:count})))
    ].map(value => [value,Lab.lang]));
    Lab.registerPool(() => questions.flatMap(({q,options,answer,explain}) =>
      ['en','zh'].flatMap(lang => [q[lang],...options.map(option => option[lang]),explain[lang],
        spoken(Lab.UI.wrong[lang] + options[answer][lang])].map(value => [value,lang]))));
  });
})();
