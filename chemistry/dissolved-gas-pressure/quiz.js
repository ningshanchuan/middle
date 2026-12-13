(() => {
  const pair = (en, zh) => ({ en, zh });
  const questions = [
    {
      q: pair('Where is the CO₂ in a fresh, sealed bottle of soda?', '一瓶刚拿出来的密封汽水，二氧化碳在哪里？'),
      options: [
        pair('In the liquid and in the gas above it', '液体里和液面上方的气体里都有'),
        pair('Only in the gas above the liquid', '只在液面上方的气体里'),
        pair('Only in bubbles big enough to see', '只在肉眼可见的气泡里')
      ],
      answer: 0,
      explain: pair('Dissolved CO₂ is spread through the drink. CO₂ gas also occupies the headspace.', '溶解的二氧化碳分散在汽水里。液面上方的顶空中也有气态二氧化碳。')
    },
    {
      q: pair('Why does CO₂ leave the drink after you lift the cap?', '为什么一开盖，二氧化碳就会从汽水中逸出？'),
      options: [
        pair('The CO₂ pressure over the drink drops.', '液面上方的二氧化碳分压下降了。'),
        pair('The drink instantly gets much warmer.', '汽水立刻变热了很多。'),
        pair('Light entering the bottle makes more gas.', '光照进瓶里，生成了更多气体。')
      ],
      answer: 0,
      explain: pair('The headspace vents to the room. At the lower CO₂ pressure, less can stay dissolved.', '顶空里的气体逸入瓶外空气。分压降低后，能稳定溶在汽水里的二氧化碳变少了。')
    },
    {
      q: pair('Which pair of sealed settings shows the effect of temperature alone?', '比较哪两组密封条件，可以单独看出温度的影响？'),
      options: [
        pair('5 °C at 3× and 35 °C at 3×', '5 °C、3 倍参照分压；35 °C、3 倍参照分压'),
        pair('20 °C at 2× and 20 °C at 4×', '20 °C、2 倍参照分压；20 °C、4 倍参照分压'),
        pair('5 °C at 4× and 35 °C at 2×', '5 °C、4 倍参照分压；35 °C、2 倍参照分压')
      ],
      answer: 0,
      explain: pair('Pressure stays at 3× in that pair. At the same CO₂ pressure, cold soda can hold more dissolved CO₂.', '这两次的分压都保持在参照值的 3 倍。分压相同，温度较低的汽水能溶解更多二氧化碳。')
    },
    {
      q: pair('A sealed model has 60 particles inside. At 20 °C, pressure drops from 4× to 2×. Where do the 22 particles that leave the liquid go?', '密封模型里有 60 个粒子。在 20 °C，分压从参照值的 4 倍降到 2 倍。离开液体的 22 个粒子去了哪里？'),
      options: [
        pair('Into the headspace, still inside the bottle', '进入顶空，仍然在瓶里'),
        pair('Into the room through the seal', '穿过瓶盖，到了瓶外'),
        pair('They disappear when the pressure drops.', '分压一降低，它们就消失了。')
      ],
      answer: 0,
      explain: pair('The dissolved count falls from 44 to 22. The headspace gains those 22. The sealed bottle still contains 60.', '溶解量从 44 个降到 22 个，顶空增加了 22 个。密封瓶里仍有 60 个粒子。')
    },
    {
      q: pair('Eighteen of the original 60 tracked particles have escaped. You reseal the bottle. How many are still inside?', '最初追踪的 60 个粒子中，有 18 个跑到了瓶外。这时盖回瓶盖，瓶里还有多少个？'),
      options: [
        pair('42', '42 个'), pair('60', '60 个'), pair('18', '18 个')
      ],
      answer: 0,
      explain: pair('Subtract the 18 outside from the original 60. Resealing keeps the remaining 42 in the bottle.', '用最初的 60 个减去瓶外的 18 个。盖回瓶盖，能留住瓶里剩下的 42 个。')
    },
    {
      q: pair('Two glasses of soda start at the same temperature, partial pressure and amount of dissolved CO₂. One glass has more bubble sites. What difference do you see in the model as the soda fizzes?', '两杯汽水起初的温度、分压和二氧化碳溶解量都相同。一杯有更多起泡点。模型里，两杯汽水在起泡过程中有什么不同？'),
      options: [
        pair('How quickly CO₂ leaves at first', '开始时二氧化碳逸出的快慢'),
        pair('The amount that was dissolved before opening', '开盖前的二氧化碳溶解量'),
        pair('The final dissolved amount under the same conditions', '相同条件下最终的二氧化碳溶解量')
      ],
      answer: 0,
      explain: pair('Extra bubble sites speed up early release. Both traces approach the same final amount.', '起泡点更多，开始逸出得更快。两条曲线最终达到相同的溶解量。')
    },
    {
      q: pair('What makes CO₂ escaping from soda a physical change?', '为什么二氧化碳从汽水中逸出是物理变化？'),
      options: [
        pair('Existing CO₂ molecules move from the liquid into the gas.', '原有的二氧化碳分子从液体中进入气相。'),
        pair('CO₂ molecules are made by a reaction as each bubble grows.', '每个气泡在长大时都发生反应，生成二氧化碳分子。'),
        pair('A liquid makes a new substance whenever it fizzes.', '只要液体冒泡，就有新物质生成。')
      ],
      answer: 0,
      explain: pair('The escaping molecules keep their identity. Vinegar and baking soda, by contrast, react to make CO₂.', '逸出的分子仍是原来的二氧化碳分子。醋和小苏打则会发生反应，生成二氧化碳。')
    },
    {
      q: pair('The amount of dissolved gas in a sealed bottle has settled. What can the molecules still do?', '密封瓶里的溶解量已经稳定。这时二氧化碳分子还会怎样运动？'),
      options: [
        pair('Enter and leave the liquid at equal rates', '以相同的速率溶入液体和离开液体'),
        pair('Stay completely still in both spaces', '在液体和气体中都完全静止'),
        pair('Leave the liquid with none ever going back in', '一直离开液体，再也不溶进去')
      ],
      answer: 0,
      explain: pair('At equilibrium, the two directions balance. The dissolved amount stays steady while molecules still move.', '达到平衡时，两个方向的速率相等。分子仍在运动，溶解量保持稳定。')
    }
  ];

  Lab.ready(() => {
    const quiz = document.getElementById('fizz-quiz');
    Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
    const feedback = quiz.querySelector('.feedback');
    const question = quiz.querySelector('.qtext');
    feedback.tabIndex = -1;
    question.tabIndex = -1;
    feedback.addEventListener('dblclick', () => Lab.speak(feedback.textContent));
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) question.focus();
    });

    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => {
        const ui = Lab.UI;
        const t = questions.length;
        const displayText = [
          ...[ui.right, ui.nextQ, ui.again].map(Lab.L),
          ...questions.flatMap((item, i) => [
            ...[item.q, ...item.options, item.explain].map(Lab.L),
            Lab.L(ui.wrong) + Lab.L(item.options[item.answer]),
            Lab.fmt(ui.q, { n: i + 1, t }),
            Lab.fmt(ui.done, { s: i + 1, t })
          ]),
          Lab.fmt(ui.done, { s: 0, t })
        ];
        return displayText.map(text => [text.replace(/^(?:\p{Extended_Pictographic}|[️\s])+|\s*[▶↺]$/gu, ''), Lab.lang]);
      });
    }
  });
})();
