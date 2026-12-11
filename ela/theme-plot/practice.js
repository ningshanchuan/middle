(() => {
  const { o, ROUNDS, CT, CASES, STORIES, QUIZ, SORT } = ThemePlotData;
  const { $, $$, L } = Lab;
  const stages = [
    o('Exposition', '开端'), o('Rising action · first beat', '发展 · 第一幕'),
    o('Rising action · second beat', '发展 · 第二幕'), o('Climax', '高潮'),
    o('Falling action', '下降情节'), o('Resolution', '结局')
  ];
  const plotSort = $('#plot-sort');
  const sorter = $('#sort');
  const quiz = $('#quiz');
  const plotStories = $('#practice-stories');
  let selectedStory = 0;
  const completed = new Set();

  // Shared sort uses click and drag. Add keyboard activation to the same targets.
  function enableKeyboard(host) {
    function prepare() {
      $$('.pool .chip, .bin', host).forEach(el => {
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
      });
      $$('.bin .chip', host).forEach(el => {
        el.removeAttribute('tabindex');
        el.removeAttribute('role');
        el.removeAttribute('aria-pressed');
      });
      const result = $('.result', host);
      if (result) result.setAttribute('role', 'status');
    }
    new MutationObserver(prepare).observe(host, { childList:true, subtree:true });
    host.addEventListener('click', () => {
      $$('.pool .chip', host).forEach(chip => chip.setAttribute('aria-pressed', String(chip.classList.contains('sel'))));
    });
    host.addEventListener('keydown', event => {
      const el = event.target;
      if (!el.matches('.pool .chip, .bin') || !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      el.click();
      if (!el.matches('.bin')) return;
      const next = $('.pool .chip', host) || $('.sreset', host);
      next?.focus({ preventScroll:true });
    });
    prepare();
  }

  function plotConfig(story) {
    return {
      bins: stages.map((stage, i) => ({ ...stage, id:String(i) })),
      items: story.ev.map((event, i) => ({
        en:event.en.split('|')[0], zh:event.zh.split('|')[0], bin:String(i)
      }))
    };
  }
  function renderStars() {
    $('#plot-stars').textContent = completed.size ? '★ '.repeat(completed.size) +
      L(o('Stories completed', '已完成的故事')) + ' · ' + completed.size + ' / 3' : '';
  }
  function chooseStory(index) {
    selectedStory = index;
    [...plotStories.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    Lab.sort(plotSort, plotConfig(ROUNDS[index]));
  }
  function renderStoryChoices() {
    plotStories.setAttribute('aria-label', L(o('Story', '故事')));
    const buttons = ROUNDS.map((story, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = L(story.n);
      button.setAttribute('aria-pressed', String(i === selectedStory));
      button.onclick = () => chooseStory(i);
      return button;
    });
    plotStories.replaceChildren(...buttons);
    renderStars();
  }
  new MutationObserver(() => {
    if (!$('.pool', plotSort) || $('.pool .chip', plotSort)) return;
    completed.add(selectedStory);
    renderStars();
  }).observe(plotSort, { childList:true, subtree:true });

  const conflictQuestions = CASES.map(example => ({
    q:example.t, options:CT, answer:example.a, explain:example.why
  }));
  const themeQuestions = STORIES.flatMap(story => [{
    q:o(
      story.n.en + '. ' + story.s.map(line => line.en).join(' ') + ' Choose a theme.',
      '《' + story.n.zh + '》' + story.s.map(line => line.zh).join('') + '选出一个主题。'
    ),
    options:story.opts, answer:0,
    explain:o('A theme is a statement about life. Look for what the character’s choices lead to.', '主题是故事对生活表达的看法。留意人物的选择带来了什么结果。')
  }, {
    q:o('Which line best supports this theme? ' + story.opts[0].en, '哪句话最能支持这个主题？' + story.opts[0].zh),
    options:story.s, answer:story.proof,
    explain:o('Connect the line to the character’s choice or what happens as a result.', '把这句话和人物的选择或选择带来的结果联系起来。')
  }]);
  Lab.quiz($('#conflict-quiz'), conflictQuestions, { count:conflictQuestions.length });
  Lab.quiz($('#theme-quiz'), themeQuestions, { count:themeQuestions.length });
  Lab.quiz(quiz, QUIZ, { count:12 });
  chooseStory(0);
  Lab.sort(sorter, SORT);
  enableKeyboard(plotSort);
  enableKeyboard(sorter);
  function renderQuizStar() {
    const next = $('.qnext', quiz);
    $('#quiz-star').textContent = next.textContent === L(Lab.UI.again) ?
      L(o('★ Quiz complete', '★ 测验完成')) : '';
  }
  new MutationObserver(renderQuizStar).observe(quiz, { childList:true, subtree:true });
  Lab.onLang(() => { renderStoryChoices(); renderQuizStar(); });

  Lab.registerPool(() => [
    ...ROUNDS.map(plotConfig).flatMap(config => [...config.bins, ...config.items]),
    ...SORT.bins, ...SORT.items
  ].map(value => [L(value), Lab.lang]));
  Lab.onLang(() => {
    if (document.body.classList.contains('story-ready')) return;
    window.LabPinyin?.refresh();
    document.body.classList.add('story-ready');
  });
})();
