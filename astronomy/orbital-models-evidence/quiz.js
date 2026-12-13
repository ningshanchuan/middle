(() => {
  'use strict';

  const t = (en, zh) => ({en, zh});
  const quiz = [
    {
      q: t('What did Copernicus place at the center of the planetary system?', '哥白尼把什么放在行星系统的中心？'),
      options: [t('The Sun', '太阳'), t('Earth', '地球'), t('Mars', '火星'), t('The Moon', '月球')],
      answer: 0,
      explain: t('In the heliocentric model, Earth is one of the planets that orbit the Sun.', '在日心模型中，地球也是一颗绕太阳运行的行星。')
    },
    {
      q: t('What moves west against the background stars during Mars’s retrograde stretch?', '火星逆行时，什么在星空背景上向西移动？'),
      options: [
        t('The orbit of Mars around the Sun', '火星绕太阳的轨道'),
        t('Mars’s apparent position as seen from Earth', '从地球看到的火星位置'),
        t('The whole field of background stars', '整片背景恒星'),
        t('The center of the solar system', '太阳系的中心')
      ],
      answer: 1,
      explain: t('The Earth-to-Mars sightline swings west as Earth overtakes Mars. Both planets keep moving forward around the Sun.', '地球赶超火星时，望向火星的视线向西转动。两颗行星仍沿原来的方向绕太阳运行。')
    },
    {
      q: t('Why can Earth overtake Mars?', '地球为什么能赶超火星？'),
      options: [
        t('Mars pauses near Earth', '火星靠近地球时会停下来'),
        t('Mars takes the inner orbit', '火星在内圈运行'),
        t('Earth takes less time to go once around the Sun', '地球绕太阳一周用时更短'),
        t('Earth spins faster on its axis', '地球自转更快')
      ],
      answer: 2,
      explain: t('Earth takes about 365 days per orbit. Mars takes about 687 days. The difference lets Earth gain on Mars.', '地球公转一周约需 365 天，火星约需 687 天。地球转得更快，逐渐赶上火星。')
    },
    {
      q: t('How did Ptolemy’s model account for the Mars loop?', '托勒密的模型怎样解释火星的逆行轨迹？'),
      options: [
        t('Mars orbits the Moon', '火星绕月球运行'),
        t('Earth overtakes Mars', '地球赶超火星'),
        t('Earth jumps between orbits', '地球在不同轨道之间跳转'),
        t('A small circle carries Mars while its center moves around Earth', '火星沿小圆运动，小圆的圆心绕地球移动')
      ],
      answer: 3,
      explain: t('Ptolemy combined two circular motions. The small circle, called an epicycle, could make Mars appear to turn back.', '托勒密把两个圆周运动合在一起。小圆叫本轮，能让火星看起来向后折返。')
    },
    {
      q: t('Why does Venus change from a crescent to a gibbous phase?', '金星为什么会从弯月相变成凸相？'),
      options: [
        t('We see more of its sunlit half', '我们看见了更多受太阳照亮的部分'),
        t('Earth’s shadow moves off Venus', '地球的影子从金星上移开了'),
        t('Venus grows physically bigger', '金星本身变大了'),
        t('Venus starts supplying its own light', '金星开始自己发光了')
      ],
      answer: 0,
      explain: t('The Sun lights one half of Venus. As Venus moves, we see its lit half from different angles.', '太阳照亮金星的一半。随着金星移动，我们从不同角度看到它的亮面。')
    },
    {
      q: t('Which observation conflicts with Ptolemy’s placement of Venus on the near side of the Sun?', '哪项观测与托勒密把金星本轮放在太阳近地球一侧的布置不符？'),
      options: [
        t('Mars sometimes looks reddish', '火星有时看起来呈红色'),
        t('Venus can look small and almost fully lit', '金星有时看起来较小，却接近全亮'),
        t('Venus sometimes looks like a slim crescent', '金星有时像一弯细月'),
        t('Background stars look like points', '背景恒星看起来像光点')
      ],
      answer: 1,
      explain: t('A nearly full disk is possible when Venus is nearly behind the Sun. That position lies outside Ptolemy’s arrangement.', '当金星接近太阳背向地球的一侧时，我们能看到近乎全亮的圆面。托勒密模型中的金星到不了那里。')
    },
    {
      q: t('Why could Tycho’s Earth-centered system also match the Venus phases?', '第谷的地心模型为什么也能解释金星的位相？'),
      options: [
        t('It put Venus on an orbit around the Moon', '它让金星绕月球运行'),
        t('It made Venus change its own brightness', '它让金星改变自身的发光强度'),
        t('It let Venus orbit the Sun even though Earth stayed fixed', '虽然地球静止，但金星仍绕太阳运行'),
        t('It used Earth’s shadow to cover Venus', '它用地球的影子挡住金星')
      ],
      answer: 2,
      explain: t('In Tycho’s arrangement the Sun circles Earth while Venus circles the Sun. The lighting angles can match Copernicus’s model.', '第谷让太阳绕地球运行，同时让金星绕太阳运行。金星的光照角度可以与哥白尼模型相同。')
    },
    {
      q: t('Two models match the Mars loop. What is a good next step?', '两个模型都能解释火星逆行。接下来可以怎么做？'),
      options: [
        t('Pick whichever diagram has fewer objects', '选择天体数量较少的那幅图'),
        t('Accept both as complete explanations', '认定两个模型都能解释所有现象'),
        t('Set aside new observations', '先搁置新的观测结果'),
        t('Compare their predictions with a different observation', '用另一种观测比较它们的预测')
      ],
      answer: 3,
      explain: t('Models can agree on one observation and differ on another. For example, comparing each model’s predicted phases of Venus with telescope observations helps show which model needs revision.', '两个模型可能都符合一项观测，却对另一项观测作出不同预测。例如，把模型预测的金星位相和望远镜里的观测结果对照，就能判断哪种模型需要修正。')
    }
  ];

  const {UI} = Lab;
  const fill = (text, numbers) => Object.entries(numbers).reduce((line, [key, value]) => line.replace(`{${key}}`, value), text);
  Lab.registerPool(['en', 'zh'].flatMap(lang => [
    UI.right[lang], UI.nextQ[lang], UI.again[lang],
    ...quiz.flatMap(({q, options, answer, explain}) => [q[lang], ...options.map(pair => pair[lang]), explain[lang], UI.wrong[lang] + options[answer][lang]]),
    ...quiz.map((_, i) => fill(UI.q[lang], {n: i + 1, t: quiz.length})),
    ...Array.from({length: quiz.length + 1}, (_, s) => fill(UI.done[lang], {s, t: quiz.length}))
  ].map(text => [text, lang])));

  Lab.ready(() => {
    const box = Lab.$('#orbit-quiz');
    Lab.quiz(box, quiz, {count: quiz.length});
    const question = Lab.$('.qtext', box);
    const feedback = Lab.$('.feedback', box);
    const readouts = [question, feedback];
    for (const el of readouts) el.tabIndex = -1;

    function syncReadout() {
      feedback.dataset.readPara = JSON.stringify(feedback.textContent ? [feedback.textContent] : []);
      const finished = question.querySelector('span[data-noread]');
      if (finished) question.dataset.readPara = JSON.stringify([finished.textContent]);
      else delete question.dataset.readPara;
    }

    box.addEventListener('click', event => {
      syncReadout();
      if (event.target.closest('.opt')) feedback.focus({preventScroll: true});
      if (event.target.closest('.qnext')) question.focus();
    });
    Lab.onLang(syncReadout);
  });
})();
