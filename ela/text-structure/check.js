(() => {
  'use strict';
  const { o } = window.TextStructure;
  const L = Lab.L;
  const QUIZ = [
    { q:o('Signal words like “first”, “next” and “finally” point to which structure?', '“首先”“接着”“最后”这类信号词指向哪种结构？'), options:[o('Sequence', '顺序'), o('Compare & contrast', '比较与对照'), o('Cause & effect', '因果'), o('Description', '描述')], answer:0, explain:o('They show order in time.', '它们表示时间上的先后。') },
    { q:o('“Whereas”, “unlike” and “on the other hand” signal…', '“whereas（而）”“unlike（不同于）”“on the other hand（相反）”表示……'), options:[o('compare & contrast', '比较与对照'), o('sequence', '顺序'), o('problem & solution', '问题与解决'), o('description', '描述')], answer:0, explain:o('They show differences.', '它们表示差异。') },
    { q:o('Which graphic organizer fits compare & contrast best?', '哪种图示最适合比较与对照？'), options:[o('A Venn diagram', '维恩图'), o('A timeline', '时间线'), o('A flow chart of steps', '步骤流程图'), o('A single box', '一个方框')], answer:0, explain:o('Two circles: differences outside, similarities in the overlap.', '两个圆：外侧写不同，重叠处写相同。') },
    { q:o('The Dust Bowl article explains why dust storms happened and what followed. Its structure is…', '大平原的文章解释了沙尘暴为什么发生，又带来了什么后果。它的结构是……'), options:[o('cause & effect', '因果'), o('description', '描述'), o('compare & contrast', '比较与对照'), o('sequence only', '只是顺序')], answer:0, explain:o('“Because” gives a reason. “As a result” and “consequently” lead to an effect.', '“由于”引出原因。“结果”和“因此”引出后果。') },
    { q:o('“Mosquitoes spread disease. To help control them, crews drained standing water.” Structure?', '“蚊子传播疾病。为了控制蚊虫，工作人员排走了积水。”是什么结构？'), options:[o('Problem & solution', '问题与解决'), o('Description', '描述'), o('Compare & contrast', '比较与对照'), o('Sequence', '顺序')], answer:0, explain:o('The first sentence gives the problem. The second tells what people did about it.', '第一句指出难题，第二句交代应对行动。') },
    { q:o('A description text mainly…', '描述类文本主要是……'), options:[o('tells what something is like, with features and examples', '用特征和例子说明某物是什么样的'), o('lists events by date', '按日期列出事件'), o('argues an opinion', '论证一个观点'), o('explains a problem and fix', '解释问题及解决办法')], answer:0, explain:o('“Such as”, “for example”, “in addition” are common signals.', '常见信号词有“比如”“例如”“此外”。') },
    { q:o('Why do authors choose a particular structure?', '作者为什么要选择某种结构？'), options:[o('Because it fits their purpose and helps readers follow the ideas', '因为它符合写作目的，帮助读者理解'), o('To make the text longer', '为了让文章更长'), o('Because every text must use sequence', '因为所有文章都必须用顺序'), o('To hide the main idea', '为了隐藏主要观点')], answer:0, explain:o('For example, if you want to explain why something happened, organize the facts by cause and effect.', '比如，要说明一件事为什么发生，可以按因果关系来安排材料。') },
    { q:o('Which signal word shows an EFFECT?', '哪个信号词表示“结果”？'), options:[o('Consequently', 'Consequently（因此）'), o('Similarly', 'Similarly（同样地）'), o('First', 'First（首先）'), o('For example', 'For example（例如）')], answer:0, explain:o('Consequently = as a result.', 'Consequently = 结果、因此。') },
    { q:o('In the chart of the Wright flights, the longest flight was…', '在莱特兄弟飞行图中，最远的一次是……'), options:[o('the 4th, by Wilbur: 852 feet', '第 4 次，威尔伯：852 英尺'), o('the 1st, by Orville: 120 feet', '第 1 次，奥维尔：120 英尺'), o('the 2nd: 175 feet', '第 2 次：175 英尺'), o('the 3rd: 200 feet', '第 3 次：200 英尺')], answer:0, explain:o('852 ft in 59 seconds.', '59 秒飞了 852 英尺。') },
    { q:o('“Both are reptiles with armored skin.” The word “both” signals…', '“两者都是长着铠甲皮的爬行动物。”这里的“两者都”表示……'), options:[o('a similarity', '相同点'), o('a cause', '原因'), o('a step in time', '时间步骤'), o('a solution', '解决办法')], answer:0, explain:o('Compare = similarities; contrast = differences.', '比较 = 相同点；对照 = 不同点。') },
    { q:o('In Chinese 语文, cause and effect is an example of…', '在语文课上，因果关系属于哪种说明顺序？'), options:[o('logical order (逻辑顺序)', '逻辑顺序'), o('spatial order (空间顺序)', '空间顺序'), o('time order (时间顺序)', '时间顺序'), o('point of view', '叙述视角')], answer:0, explain:o('Logical order follows how ideas relate, including how one thing causes another.', '逻辑顺序按事理安排内容，因果关系就是一个例子。') },
    { q:o('An article tells how a bridge was built, step by step, from 1870 to 1883. Best organizer?', '一篇文章一步步讲大桥从 1870 年到 1883 年如何建成。最适合的图示是？'), options:[o('Timeline', '时间线'), o('Venn diagram', '维恩图'), o('Problem–solution boxes', '问题—解决方框'), o('Web of features', '特征网状图')], answer:0, explain:o('Steps in time → timeline.', '时间步骤 → 时间线。') }
  ];
  const SORT = { bins:[ { id:'seq', en:'Sequence', zh:'顺序' }, { id:'cmp', en:'Compare & contrast', zh:'比较与对照' }, { id:'ce', en:'Cause & effect', zh:'因果' }, { id:'ps', en:'Problem & solution', zh:'问题与解决' } ],
    items:[ { en:'first', zh:'首先', bin:'seq' }, { en:'finally', zh:'最后', bin:'seq' }, { en:'after that', zh:'之后', bin:'seq' },
      { en:'however', zh:'然而', bin:'cmp' }, { en:'similarly', zh:'同样地', bin:'cmp' }, { en:'unlike', zh:'不同于', bin:'cmp' },
      { en:'because', zh:'因为', bin:'ce' }, { en:'as a result', zh:'结果', bin:'ce' }, { en:'therefore', zh:'因此', bin:'ce' },
      { en:'the problem is', zh:'问题是', bin:'ps' }, { en:'one solution', zh:'一个解决办法', bin:'ps' }, { en:'to fix this', zh:'为了解决这个问题', bin:'ps' } ] };
  const quiz = document.querySelector('#quiz');
  const sort = document.querySelector('#sort');
  const star = document.querySelector('#check-star');
  Lab.quiz(quiz, QUIZ, { count:12 });
  Lab.sort(sort, SORT);

  let quizFinished = false;
  let sortFinished = false;
  const updateStar = () => { star.hidden = !(quizFinished && sortFinished); };
  new MutationObserver(() => {
    if (quiz.querySelector('.qnext').textContent === L(Lab.UI.again)) quizFinished = true;
    updateStar();
  }).observe(quiz, { childList:true, subtree:true });
  function enhanceSort() {
    const pool = sort.querySelector('.pool');
    if (!pool) return;
    const selected = pool.querySelector('.sel');
    const active = document.activeElement;
    pool.querySelectorAll('.chip').forEach(chip => {
      chip.tabIndex = 0;
      chip.setAttribute('role', 'button');
      chip.setAttribute('aria-pressed', String(chip === selected));
    });
    sort.querySelectorAll('.bin').forEach(bin => {
      bin.tabIndex = 0;
      bin.setAttribute('role', 'button');
      bin.setAttribute('aria-label', L(SORT.bins.find(item => item.id === bin.dataset.bin)));
      bin.setAttribute('aria-disabled', String(!selected));
    });
    sort.querySelectorAll('.bin .chip').forEach(chip => {
      chip.removeAttribute('tabindex');
      chip.removeAttribute('role');
      chip.removeAttribute('aria-pressed');
    });
    const result = sort.querySelector('.result');
    result.setAttribute('role', 'status');
    if (active?.classList.contains('bin') && !selected) {
      (pool.querySelector('.chip') || sort.querySelector('.sreset')).focus({ preventScroll:true });
    }
    if (!pool.querySelector('.chip')) sortFinished = true;
    updateStar();
  }
  sort.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const control = event.target.closest('[role="button"]');
    if (!control || control.getAttribute('aria-disabled') === 'true') return;
    event.preventDefault();
    control.click();
    if (control.matches('.pool .sel')) sort.querySelector('.bin')?.focus();
  });
  new MutationObserver(enhanceSort).observe(sort, {
    childList:true, subtree:true, attributes:true, attributeFilter:['class']
  });
  enhanceSort();
  Lab.onLang(enhanceSort);
  Lab.registerPool(() => {
    const finish = Lab.L(o(star.dataset.en || star.textContent, star.dataset.zh));
    return [...SORT.bins, ...SORT.items, Lab.UI.reset].map(item => [L(item), Lab.lang]).concat([[finish, Lab.lang]]);
  });
})();
