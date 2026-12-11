(() => {
  'use strict';
  const { words: w } = PlantNotes;
  const quiz = [
    {
      q: w('A pond sample is a thread of cells with spiral chloroplasts. Which specimen matches it?', '池塘样本的细胞排成丝，细胞里有螺旋形叶绿体。它最像哪份标本？'),
      options: [w('Pine', '松'), w('Spirogyra', '水绵'), w('Moss', '苔藓'), w('Fern', '蕨')],
      answer: 1,
      explain: w('Spirogyra is a freshwater green alga. Its joined cells contain spiral chloroplasts.', '水绵是一种淡水绿藻。它的细胞连成丝，细胞里有螺旋形叶绿体。')
    },
    {
      q: w('What do the brown capsules on the moss stalks hold?', '苔藓细柄顶端的褐色孢蒴里有什么？'),
      options: [w('Seeds', '种子'), w('Pollen', '花粉'), w('Sugar', '糖'), w('Spores', '孢子')],
      answer: 3,
      explain: w('The capsules produce and release spores. Mosses have no seeds.', '孢蒴产生并释放孢子。苔藓没有种子。')
    },
    {
      q: w('Both a moss and a fern release spores. Which clue separates them?', '苔藓和蕨都会释放孢子。哪条线索能把它们区分开？'),
      options: [w('The fern has xylem and phloem.', '蕨有木质部和韧皮部。'), w('The moss has true roots.', '苔藓有真正的根。'), w('The fern has seeds.', '蕨有种子。'), w('The moss has flowers.', '苔藓有花。')],
      answer: 0,
      explain: w('Ferns have vascular tissue, including xylem and phloem. Mosses lack both.', '蕨有输导组织，包括木质部和韧皮部。苔藓没有这两种组织。')
    },
    {
      q: w('A dark dot under a fern leaf contains many spore cases. What is the dot?', '蕨叶背面的一个斑点里有许多孢子囊。这个斑点叫什么？'),
      options: [w('An ovule', '胚珠'), w('A cone scale', '球果鳞片'), w('A sorus', '孢子囊群'), w('A spore', '孢子')],
      answer: 2,
      explain: w('A sorus is a cluster of spore cases. Each case can release many spores.', '孢子囊群由许多孢子囊组成。每个孢子囊可以释放许多孢子。')
    },
    {
      q: w('Which clue identifies a seed when you compare it with a fern spore?', '把种子和蕨的孢子放在一起比较。哪条线索能认出种子？'),
      options: [w('A single cell', '单个细胞'), w('An embryo inside a protective coat', '种皮包着的胚'), w('A spiral chloroplast', '螺旋形叶绿体'), w('A row of spore cases', '一排孢子囊')],
      answer: 1,
      explain: w('A seed has a protective coat, an embryo and stored food. A fern spore is one cell.', '种子有保护胚的种皮，还有供胚生长的养分。蕨的孢子只有一个细胞。')
    },
    {
      q: w('A plant’s seeds develop on the surface of woody cone scales. Which group fits?', '某植物的种子在木质球果鳞片的表面发育。它属于哪一类？'),
      options: [w('Flowering plants', '被子植物'), w('Ferns', '蕨类植物'), w('Mosses', '苔藓植物'), w('Gymnosperms', '裸子植物')],
      answer: 3,
      explain: w('Pines are gymnosperms. Their ovules and seeds develop on cone scales without an ovary or fruit.', '松是裸子植物。它的胚珠和种子在球果鳞片上发育，没有子房或果实包着。')
    },
    {
      q: w('A cucumber has seeds inside its fruit. Which specimen takes the same route through the key?', '黄瓜的种子包在果实里。它和哪份标本在检索表中走同一条路线？'),
      options: [w('Apple', '苹果'), w('Pine', '松'), w('Fern', '蕨'), w('Moss', '苔藓')],
      answer: 0,
      explain: w('Cucumbers and apples are fruits of flowering plants. The seeds are enclosed in the fruit.', '黄瓜和苹果都是开花植物的果实。它们的种子都包在果实里。')
    },
    {
      q: w('A sample has vascular tissue. Which observation best separates a fern from the seed plants?', '某标本有输导组织。哪项观察最能把蕨类植物和种子植物区分开？'),
      options: [w('Its stem is green.', '它的茎是绿色的。'), w('It grows near a tree.', '它长在树旁边。'), w('Its leaf has sori that release spores.', '它的叶片有孢子囊群，会释放孢子。'), w('It has true roots.', '它有真正的根。')],
      answer: 2,
      explain: w('The fern, pine and apple tree all have true roots and vascular tissue. Look for sori to identify the fern.', '这株蕨、松和苹果树都有真正的根和输导组织。叶背的孢子囊群可以帮你认出蕨。')
    }
  ];
  const { UI, $ } = Lab;
  const total = quiz.length;
  const rows = quiz.flatMap(({ q, options, explain, answer }) => [
    q, ...options, explain, w(UI.wrong.en + options[answer].en, UI.wrong.zh + options[answer].zh)
  ]);
  for (let score = 0; score <= total; score++) {
    rows.push(w(
      UI.done.en.replace('{s}', score).replace('{t}', total),
      UI.done.zh.replace('{s}', score).replace('{t}', total)
    ));
    if (score < total) rows.push(w(
      UI.q.en.replace('{n}', score + 1).replace('{t}', total),
      UI.q.zh.replace('{n}', score + 1).replace('{t}', total)
    ));
  }
  rows.push(UI.right, UI.nextQ, UI.again);
  Lab.registerPool(rows.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]));

  Lab.ready(() => {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: total });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explain = $('.explain', host);
    const next = $('.qnext', host);
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    feedback.before(announcement);
    announcement.append(feedback, explain);
    question.tabIndex = -1;
    host.addEventListener('click', event => {
      if (event.target.closest('.opt') && event.detail === 0) next.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
  });
})();
