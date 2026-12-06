(() => {
  'use strict';
  const { pair, bank, rows, readouts, say, el } = NeuralLesson;
  const copy = bank({
    footer: pair('Enrichment for middle school information technology', '初中信息科技课外拓展'),
    voice: pair('Read-aloud voice', '朗读声音')
  });
  const quiz = [
    {
      q: pair('When does the arcade neuron light its target?', '街机神经元在什么情况下会点亮靶心？'),
      options: [pair('The weighted total plus bias reaches zero or higher.', '加权总分再加上偏置，结果达到零或更高。'),
        pair('Both clues have identical scores.', '两条线索的分数相同。'), pair('One clue has a score of exactly ten.', '有一条线索的分数正好是十分。')],
      answer: 0,
      explain: pair('Zero is the threshold in this arcade. The neuron checks its final score against that cutoff.', '这台街机的阈值是零。神经元把最后的分数与这个门槛比较。')
    }, {
      q: pair('Which change adds the same number of points to every shot?', '调哪一项，会让每次射击都加上相同的分数？'),
      options: [pair('Change the power weight.', '改变力度的权重。'), pair('Turn up the power on some shots.', '只把部分射击的力度调高。'),
        pair('Change the bias.', '改变偏置。')],
      answer: 2,
      explain: pair('A bias adds the same number every time. A weight multiplies a clue’s value.', '偏置每次都加同一个数。权重则要乘上那条线索的数值。')
    }, {
      q: pair('Diamonds sit inside a ring of dots. What can help the network separate them?', '菱形被一圈圆点围住。怎样能帮助网络把两类分开？'),
      options: [pair('Draw the same straight border twice.', '把同一条直线边界画两遍。'),
        pair('Use hidden neurons that reshape their signals.', '加入能改变信号的隐藏神经元。'),
        pair('Move every training point the same distance to the right.', '把所有训练样本都向右平移同样远。')],
      answer: 1,
      explain: pair('Hidden neurons reshape signals. Combining these signals lets the border curve.', '隐藏层的神经元会改变信号。组合这些信号，就能画出曲线。')
    }, {
      q: pair('What does walking downhill stand for during training?', '在训练中，往坡下走代表什么？'),
      options: [pair('Changing weights and biases to lower loss.', '调整权重和偏置，让损失减小。'),
        pair('Moving drawings lower on the screen.', '把图形移到屏幕下方。'), pair('Giving every example a smaller label.', '给每张图换个更小的标签。')],
      answer: 0,
      explain: pair('Height stands for loss. Each downhill step aims to reduce the model’s prediction error.', '高度代表损失。每次往下走，都是为了减少模型的预测误差。')
    }, {
      q: pair('The ball crosses the valley, climbs higher, and repeats. What should you try?', '小球反复冲过谷底，每次都爬得更高。应该试试什么？'),
      options: [pair('Take longer steps.', '把步子迈得更大。'), pair('Turn the bowl upside down.', '把碗倒过来。'),
        pair('Lower the learning rate.', '降低学习率。')],
      answer: 2,
      explain: pair('A smaller learning rate shortens each step. The ball can then land closer to the valley floor.', '降低学习率，每一步都会缩短。小球就有机会落在离谷底更近的地方。')
    }, {
      q: pair('Which drawing checks whether the sketchbot learned a reusable pattern?', '哪张图能检验机器有没有学到可用在新图上的规律？'),
      options: [pair('The first triangle it practiced on.', '它练过的第一张三角形。'),
        pair('A triangle it has never seen.', '它从没见过的一个三角形。'), pair('An exact copy of a practice triangle.', '和练过的三角形一模一样的图。')],
      answer: 1,
      explain: pair('Test on drawings held back from training. See how the bot handles a new example.', '测试用的是训练时留出来的图。这样才能看出机器会不会认新图。')
    }, {
      q: pair('The bot gets every practice sketch right and misses many fresh ones. What may help?', '机器认对了所有练习图，却认错很多新图。怎样可能帮到它？'),
      options: [pair('Practice only the drawings it already gets right.', '只练已经认对的图。'),
        pair('Add the test drawings to training and reuse them for testing.', '把测试图加入训练，再用这些图测试。'),
        pair('Train with more varied drawings and test on a fresh set.', '用更多样的画法训练，再用一批没见过的图测试。')],
      answer: 2,
      explain: pair('The bot may be overfitting. Seeing varied examples can help it learn patterns that transfer.', '机器可能过拟合了。多样的例子能帮它学到适用于新图的规律。')
    }, {
      q: pair('The bot gives a new drawing a 95% circle score. What does that tell you?', '机器给新图打了 95% 的圆形分数。这说明什么？'),
      options: [pair('It strongly favors circle. It could still be wrong.', '它很倾向于猜圆形，但仍可能猜错。'),
        pair('Exactly 95% of the pixels are round.', '恰好 95% 的像素是圆的。'), pair('It will get 95 of its next 100 drawings right.', '接下来的 100 张图里，它一定会认对 95 张。')],
      answer: 0,
      explain: pair('The bars compare the model’s scores for shapes. Fresh tests show how often it is right.', '分数条比较机器给三种图形打的分。用新图测试，才能看出它认对的比例。')
    }
  ];

  // Include collapsed explanations and changing labels in the site’s audio export.
  // Visible paragraphs, captions and data readouts also use the shared hover reader.
  const plain = html => {
    const chunk = document.createElement('div');
    chunk.innerHTML = html.replace(/<br\s*\/?>/gi, ' ');
    chunk.querySelectorAll('rt, rp').forEach(node => node.remove());
    return chunk.textContent.replace(/\s+/g, ' ').trim();
  };
  function registerStatic(node) {
    const en = node.hasAttribute('data-zh-html') ? plain(node.innerHTML) : node.textContent.trim();
    const zh = node.hasAttribute('data-zh-html') ? plain(node.dataset.zhHtml) : node.dataset.zh;
    for (const [value, lang] of [[en, 'en'], [zh, 'zh']]) rows.set(lang + '|' + value, [value, lang]);
  }
  document.querySelectorAll('.nn-hero :is([data-zh], [data-zh-html]), main :is([data-zh], [data-zh-html])').forEach(registerStatic);
  Lab.readAll(() => [...rows.values(), ...readouts.values()]);
  const quizHost = el('nn-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const question = quizHost.querySelector('.qtext');
  const next = quizHost.querySelector('.qnext');
  const feedback = quizHost.querySelector('.feedback');
  const explanation = quizHost.querySelector('.explain');
  question.tabIndex = -1;
  feedback.setAttribute('role', 'status');
  explanation.setAttribute('aria-live', 'polite');
  let focusedOption = null;
  quizHost.addEventListener('click', event => {
    focusedOption = event.target.matches('.opt') && document.activeElement === event.target ? event.target : null;
  }, true);
  quizHost.addEventListener('click', event => {
    if (event.target === next) question.focus({ preventScroll: true });
    else if (event.target === focusedOption) next.focus({ preventScroll: true });
  });
  const fillQuiz = (template, lang, values) => template[lang].replace(/\{(\w+)\}/g, (_, name) => values[name]);
  const quizPool = ['en', 'zh'].flatMap(lang => {
    const { right, wrong, again, nextQ, q, done } = Lab.UI;
    return [
      right[lang], again[lang], nextQ[lang],
      ...quiz.flatMap(item => [item.q[lang], ...item.options.map(line => line[lang]), item.explain[lang], wrong[lang] + item.options[item.answer][lang]]),
      ...quiz.map((_, index) => fillQuiz(q, lang, { n: index + 1, t: quiz.length })),
      ...Array.from({ length: quiz.length + 1 }, (_, score) => fillQuiz(done, lang, { s: score, t: quiz.length }))
    ].map(value => [value, lang]);
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(quizPool);

  Lab.ready(() => {
    const footer = document.querySelector('.lab-footer > p');
    const voice = document.querySelector('.lab-voice');
    const theme = document.querySelector('.lab-theme');
    const home = document.querySelector('.lab-nav .home');
    const subject = document.querySelector('.lab-nav .crumb a');
    document.querySelectorAll('.lab-nav [data-zh], .lab-footer .pn [data-zh]').forEach(registerStatic);
    bank({ theme: Lab.UI.theme });
    if (footer) footer.id = 'nn-footer-note';
    Lab.onLang(() => {
      if (footer) say(footer.id, copy.footer);
      if (voice) {
        voice.title = Lab.L(copy.voice);
        voice.setAttribute('aria-label', voice.title);
      }
      if (theme) {
        theme.title = Lab.L(Lab.UI.theme);
        theme.setAttribute('aria-label', theme.title);
      }
      if (home) home.setAttribute('aria-label', Lab.L(Lab.UI.home));
      if (subject) subject.setAttribute('aria-label', Lab.L(Lab.subject));
    });
  });
})();
