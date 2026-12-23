(function () {
  'use strict';

  const { $, $$ } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const format = (text, values = {}, lang = Lab.lang) =>
    text[lang].replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const width = 6;
  const total = width * width;
  const indexes = Array.from({ length: total }, (_, index) => index);
  const patternTypes = {
    plain: {
      run: 1,
      name: pair('Plain weave', '平纹'),
      rule: pair('Go over one and under one. Start the next row on the opposite side.', '一上一下，交替穿编。下一行从相反的一面开始。')
    },
    basket: {
      run: 2,
      name: pair('Basket weave', '篮纹'),
      rule: pair('Go over two and under two. Repeat the same sequence for two rows, then reverse it for the next pair.', '两上两下，交替穿编。相邻两行用同样的顺序，下一对行再把上下顺序反过来。')
    }
  };
  const position = index => ({ row: Math.floor(index / width) + 1, col: index % width + 1 });
  const reference = run => indexes.map(index => {
    const { row, col } = position(index);
    const blocks = Math.floor((row - 1) / run) + Math.floor((col - 1) / run);
    return blocks % 2 === 0 ? 'weft' : 'warp';
  });
  const states = {
    weft: pair('weft on top', '纬条在上'),
    warp: pair('warp on top', '经条在上'),
    blank: pair('blank', '未编')
  };
  const copy = {
    progress: pair('{count} of 36 placed', '已编 {count} / 36 格'),
    location: pair('Row {row}, column {col}, {top}.', '第 {row} 行第 {col} 列，{top}。'),
    issue: pair('Check row {row}, column {col}. The guide shows {top}.', '请检查第 {row} 行第 {col} 列。对照图上这一格是{top}。'),
    row: pair('Row {row} from left to right. {sequence}.', '第 {row} 行从左往右：{sequence}。'),
    ready: pair('Start at the top left and work across the first row.', '从左上角开始，向右编完第一行。'),
    switched: pair('Pattern changed. Each pattern keeps its own draft.', '已切换纹样。两种纹样的草稿会各自保留。'),
    clear: pair('The grid is clear. Undo brings back your previous draft.', '编织板已清空。撤销后可恢复先前的草稿。'),
    alreadyClear: pair('These squares are already blank.', '编织板上的格子都是空的。'),
    sample: pair('The repair sample is ready. Find the blank square and check what goes on top.', '样片已载入。找出空的一格，再看看该让哪根纸条在上面。'),
    undo: pair('Last change undone.', '已撤销上一步。'),
    match: pair('All 36 crossings match the guide. Try the other pattern or compare your paper samples.', '36 个交点都与纹样图一致。试试另一种纹样，或者比较你用纸条编出的样片。')
  };
  const drafts = Object.fromEntries(Object.entries(patternTypes).map(([key, data]) => [key, {
    ...data, guide: reference(data.run), cells: indexes.map(() => 'blank'), history: [], cursor: 0
  }]));

  const questions = [
    {
      q: pair('You lay six vertical strips down first. What are those strips called in this loom?', '你先摆好六根竖着的纸条。在这个编织板上，它们叫什么？'),
      options: [pair('Warp', '经条'), pair('Weft', '纬条'), pair('Floats', '浮长'), pair('Rims', '篮口')],
      answer: 0,
      explain: pair('The warp runs vertically in this view. The weft goes across it from side to side.', '在这张图上，经条竖着排，纬条横着从经条之间穿过。')
    },
    {
      q: pair('The first row of a plain weave starts with the weft on top. What goes on top at the start of the second row?', '在平纹里，第一行开头是纬条在上。第二行开头应是哪根纸条在上？'),
      options: [pair('Weft', '纬条'), pair('Warp', '经条'), pair('Both strips', '经条和纬条同时在上'), pair('Leave the crossing blank', '空着这一格')],
      answer: 1,
      explain: pair('In plain weave each new row starts on the opposite side. That makes the crossings alternate down the columns as well as across the rows.', '平纹每行的第一格与上一行相反，所以横着看、竖着看，都是一上一下交替。')
    },
    {
      q: pair('Basket weave starts with two weft-over crossings. What goes on top at the third crossing in that row?', '篮纹某行开头两格是纬条在上。这一行第三格应是哪根纸条在上？'),
      options: [pair('Weft for two more squares', '接下来两格仍是纬条在上'), pair('Leave the third square blank', '第三格空着'), pair('Warp for the next two squares', '接下来两格是经条在上'), pair('Either strip gives the same pattern', '哪根纸条在上都一样')],
      answer: 2,
      explain: pair('Basket weave goes over two and then under two. When the weft goes under, the warp is on top.', '篮纹的纬条是两上两下。纬条穿到下面时，经条就在上面。')
    },
    {
      q: pair('One square is blank at the end of a row. What should you do first?', '一行末尾有一格没编。第一步该怎么做？'),
      options: [pair('Start the whole thing over', '全部拆掉重编'), pair('Tape over the gap', '用胶带盖住空格'), pair('Pull the nearest strip tighter', '拉紧最近的纸条'), pair('Check that position on the guide', '对照纹样图，查看同一格')],
      answer: 3,
      explain: pair('Match the row and column on the guide to see which strip belongs on top. Repair the crossing, then check the row again.', '先找纹样图上同行同列的那一格，看哪根纸条该在上面。补好后，再检查这一行。')
    },
    {
      q: pair('Which material would you test first for an ornament that needs to bend again and again?', '要做一件需要反复弯折的装饰物，你会先试哪种材料？'),
      options: [pair('Soft fabric strips', '柔软的布条'), pair('Thick, stiff card', '厚而硬的卡纸'), pair('Brittle dried leaves', '易碎的干叶'), pair('Thin strips of rigid foam board', '硬质泡沫板裁成的细条')],
      answer: 0,
      explain: pair('Soft fabric strips usually bend easily. Weave and bend a small sample to see whether the strips fray or slip.', '柔软的布条通常容易弯折。先编一小块试样，反复弯一弯，看看布条会不会脱线或滑动。')
    },
    {
      q: pair('You want to know whether weave order affects edge movement. Which comparison is fairest?', '想知道编织顺序会不会影响边缘松动，哪种比较最公平？'),
      options: [pair('Tug harder on the thicker sample', '对较厚的样片拉得更用力'), pair('Use the same paper, size, and tug, and change the weave order', '用相同的纸、尺寸和拉力，只改变编织顺序'), pair('Use paper for one and cloth for the other', '一块用纸条，一块用布条'), pair('Tape the side edges of only one sample', '只给其中一块样片的侧边贴胶带')],
      answer: 1,
      explain: pair('Keep the material, dimensions, edge finish, and test alike. Then a difference is more likely to come from the crossing order.', '让材料、尺寸、收边方式和测试方法相同，出现的差异才更可能是编织顺序造成的。')
    },
    {
      q: pair('The second sample slipped less after you taped its edge. What record will help you repeat the change?', '给第二块样片的侧边贴上胶带后，纸条滑动得少了。哪项记录能帮你重做这次改动？'),
      options: [pair('Just your favorite color', '只记最喜欢的颜色'), pair('A note saying “better”', '只写「更好了」'), pair('A sketch showing where the tape went and how far the strip moved before and after', '画出胶带贴在哪里，记下贴之前和之后纸条各移动了多远'), pair('Only the name of the pattern', '只记纹样的名字')],
      answer: 2,
      explain: pair('A sketch locates the change. The before-and-after observations show what happened when you tested it.', '草图标清改动的位置，前后两次的观察记录则说明改动带来了什么变化。')
    },
    {
      q: pair('You sketch an idea from a bamboo basket in a museum photo essay. What belongs with the sketch?', '你从博物馆图文中的竹篮得到灵感，画了一张草图。旁边应该记些什么？'),
      options: [pair('Only the colors', '只记颜色'), pair('The shop price, even if you have to guess', '记下售价，不知道就猜一个'), pair('Only your own name', '只记自己的名字'), pair('The basket’s place and use, the maker if known, and the photo source', '篮子的地点和用途、制作者（如有记载）以及照片来源')],
      answer: 3,
      explain: pair('Those details record where the idea came from and give people enough information to find the original example.', '这些信息说明灵感来自哪里，也能让别人找到原来的工艺实例。')
    }
  ];

  const make = (tag, className) => {
    const element = document.createElement(tag);
    element.className = className;
    return element;
  };

  function coordinateGrid(host, makeCell) {
    const axis = (text = '') => {
      const label = make('span', 'weave-axis');
      label.textContent = text;
      label.setAttribute('aria-hidden', 'true');
      host.append(label);
    };
    axis();
    for (let col = 1; col <= width; col++) axis(col);
    return indexes.map(index => {
      const { row, col } = position(index);
      if (col === 1) axis(row);
      const cell = makeCell();
      host.append(cell);
      return cell;
    });
  }

  Lab.ready(() => {
    const board = $('#weave-board');
    const status = $('#weave-status');
    const progress = $('#weave-progress');
    const undo = $('#weave-undo');
    const topTool = () => $('input[name="weave-tool"]:checked').value;
    const quiz = $('#weave-quiz');
    const printSheet = $('#weave-print-sheet');
    const printPattern = $('#weave-print-pattern');
    const selected = () => drafts[$('input[name="weave-pattern"]:checked').value];
    let messageText = () => format(copy.ready);
    let flagged = -1;

    const cellLabel = (text, index, top, lang = Lab.lang) => format(text, {
      ...position(index), top: states[top][lang]
    }, lang);
    const rowLabel = (guide, row, lang = Lab.lang) => format(copy.row, {
      row: row + 1,
      sequence: guide.slice(row * width, (row + 1) * width).map(top => states[top][lang]).join(lang === 'zh' ? '、' : ', ')
    }, lang);

    const cells = coordinateGrid(board, () => {
      const button = make('button', 'weave-cell');
      button.type = 'button';
      return button;
    });
    const graphicCell = () => make('span', 'weave-cell');
    const guideCells = coordinateGrid($('#weave-reference'), graphicCell);
    const printGuide = coordinateGrid($('#weave-print-reference'), graphicCell);
    const printDraft = coordinateGrid($('#weave-print-draft'), graphicCell);
    const symbols = { weft: '↔', warp: '↕', blank: '·' };
    for (const [pattern, data] of Object.entries(drafts)) {
      const swatch = $(`#weave-${pattern}-swatch`);
      swatch.append(...data.guide.map(top => {
        const square = graphicCell();
        square.dataset.top = top;
        return square;
      }));
    }
    const rows = indexes.slice(0, width).map(() => make('li', 'weave-row'));
    $('#weave-row-list').append(...rows);

    function setCursor(index, focus = false) {
      const draft = selected();
      cells[draft.cursor].tabIndex = -1;
      draft.cursor = index;
      cells[index].tabIndex = 0;
      if (focus) cells[index].focus();
    }

    function render() {
      const draft = selected();
      printPattern.textContent = Lab.L(draft.name);
      $('#weave-rule').textContent = Lab.L(draft.rule);
      const count = draft.cells.filter(top => top !== 'blank').length;
      progress.textContent = format(copy.progress, { count });
      undo.setAttribute('aria-disabled', String(draft.history.length === 0));
      rows.forEach((row, index) => { row.textContent = rowLabel(draft.guide, index); });
      cells.forEach((cell, index) => {
        const top = draft.cells[index];
        cell.dataset.top = top;
        cell.setAttribute('aria-label', cellLabel(copy.location, index, top));
        cell.toggleAttribute('data-inspect', index === flagged);
        cell.tabIndex = index === draft.cursor ? 0 : -1;
        guideCells[index].dataset.top = draft.guide[index];
        printGuide[index].textContent = symbols[draft.guide[index]];
        printDraft[index].textContent = symbols[top];
      });
      const message = messageText();
      if (status.textContent !== message) status.textContent = message;
      status.dataset.message = flagged >= 0 ? 'issue' : '';
    }

    function change(text, { index = -1, top = 'blank', highlight = false } = {}) {
      messageText = () => index < 0 ? format(text) : cellLabel(text, index, top);
      status.toggleAttribute('data-read-live', index >= 0);
      flagged = highlight ? index : -1;
      render();
    }

    function save(nextCells, text, detail) {
      const draft = selected();
      if (draft.cells.some((top, index) => top !== nextCells[index])) {
        draft.history.push(draft.cells);
        draft.cells = nextCells;
      }
      change(text, detail);
    }

    cells.forEach((cell, index) => {
      cell.addEventListener('focus', () => setCursor(index));
      cell.addEventListener('click', () => {
        setCursor(index);
        const top = topTool();
        const next = selected().cells.slice();
        next[index] = top;
        save(next, copy.location, { index, top });
      });
      cell.addEventListener('keydown', event => {
        const { row, col } = position(index);
        const moves = {
          ArrowLeft: col > 1 ? index - 1 : index,
          ArrowRight: col < width ? index + 1 : index,
          ArrowUp: row > 1 ? index - width : index,
          ArrowDown: row < width ? index + width : index,
          Home: event.ctrlKey ? 0 : index - col + 1,
          End: event.ctrlKey ? total - 1 : index - col + width
        };
        if (!Object.hasOwn(moves, event.key)) return;
        event.preventDefault();
        setCursor(moves[event.key], true);
      });
    });

    $('.weave-patterns').addEventListener('change', () => change(copy.switched));
    $('#weave-clear').addEventListener('click', () => {
      if (selected().cells.every(top => top === 'blank')) return change(copy.alreadyClear);
      save(indexes.map(() => 'blank'), copy.clear);
    });
    $('#weave-sample').addEventListener('click', () => {
      const sample = selected().guide.slice();
      sample[width] = 'blank';
      save(sample, copy.sample);
      setCursor(0, true);
    });
    undo.addEventListener('click', () => {
      const draft = selected();
      if (!draft.history.length) return;
      draft.cells = draft.history.pop();
      change(copy.undo);
    });
    $('#weave-check').addEventListener('click', () => {
      const draft = selected();
      const index = draft.cells.findIndex((top, i) => top !== draft.guide[i]);
      if (index === -1) return change(copy.match);
      change(copy.issue, { index, top: draft.guide[index], highlight: true });
      setCursor(index, true);
    });
    $('#weave-print').addEventListener('click', () => window.print());
    $('#weave-speak').addEventListener('click', event => {
      (status.hasAttribute('data-read-live') ? speakLiveValue : Lab.speak)(messageText());
    });

    Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
    $('.qtext', quiz).tabIndex = -1;
    const feedback = $('.feedback', quiz);
    feedback.setAttribute('role', 'status');
    feedback.classList.add('pline');
    $('.explain', quiz).id = 'weave-explanation';
    $('.qnext', quiz).setAttribute('aria-describedby', 'weave-explanation');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', quiz).focus();
      if (event.target.closest('.qnext')) $('.qtext', quiz).focus();
    });

    // Staged entries are hidden from the hub. A direct visit still gets the lesson title.
    if (!Lab.topic) {
      const topic = Lab.subject?.all?.find(item => item.id === document.body.dataset.topic);
      if (topic) {
        Lab.topic = topic;
        const crumbTitle = make('span', 't');
        const name = document.createElement('span');
        name.textContent = topic.en;
        name.dataset.zh = topic.zh;
        crumbTitle.append('/ ', name);
        $('.lab-nav .crumb').append(crumbTitle);
      }
    }
    if (Lab.topic?.soon && window.LAB_AUDIO_SOURCES) {
      // The shared recordings are available during staging. Lesson manifests are published separately.
      const lessonId = Lab.lessonId;
      Lab.lessonId = '';
      try { Lab.recordings(); } finally { Lab.lessonId = lessonId; }
    }
    const footer = $('.lab-footer');
    const footerLinks = $('#weave-footer-links').content.cloneNode(true);
    $('.pn', footer)?.remove();
    footer.prepend(footerLinks);
    const footerText = $('p', footer);
    const footerPair = pair('Traditional Crafts · Labor education', '传统工艺制作 · 劳动教育');
    Lab.onLang(() => {
      const photo = $('[data-weave-alt]');
      photo.dataset.enAlt ??= photo.alt;
      photo.alt = Lab.lang === 'zh' ? photo.dataset.weaveAlt : photo.dataset.enAlt;
      footerText.textContent = Lab.L(footerPair);
      $('.lab-theme').title = Lab.L(Lab.UI.theme);
      $('.lab-theme').setAttribute('aria-label', Lab.L(Lab.UI.theme));
      const voice = pair('Read-aloud voice', '朗读声音');
      $('.lab-voice').title = Lab.L(voice);
      $('.lab-voice').setAttribute('aria-label', Lab.L(voice));
      $('.lab-nav .home').setAttribute('aria-label', Lab.L(Lab.UI.home));
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      render();
    });

    function registerLoomText() {
      return ['en', 'zh'].flatMap(lang => {
        const simple = [copy.ready, copy.switched, copy.clear, copy.alreadyClear, copy.sample, copy.undo, copy.match, footerPair];
        const text = simple.map(item => item[lang]);
        for (const label of Object.values(states)) text.push(label[lang]);
        for (const draft of Object.values(drafts)) {
          text.push(draft.name[lang], draft.rule[lang]);
          for (let row = 0; row < width; row++) text.push(rowLabel(draft.guide, row, lang));
        }
        return [...new Set(text)].map(line => [line, lang]);
      });
    }
    Lab.readAll(registerLoomText);
    Lab.readAll(() => {
      const extras = $$('a, button, legend, label span, label b, summary, .lab-footer b, .lab-footer small, .weave-print-sheet [data-zh]', document.body);
      return extras.filter(element => element.dataset.zh && element.dataset.en)
        .flatMap(element => [[element.dataset.en, 'en'], [element.dataset.zh, 'zh']]);
    });
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(() => ['en', 'zh'].flatMap(lang => {
      const { right, wrong, nextQ, again, q, done } = Lab.UI;
      const text = [right[lang], nextQ[lang], again[lang]];
      const t = questions.length;
      for (let i = 0; i <= t; i++) {
        if (i < t) text.push(format(q, { n: i + 1, t }, lang));
        text.push(format(done, { s: i, t }, lang));
      }
      for (const item of questions) text.push(item.q[lang], item.explain[lang], ...item.options.map(option => option[lang]), wrong[lang] + item.options[item.answer][lang]);
      return text.map(line => [line, lang]);
    }));

    printSheet.classList.add('is-ready');
    $('#weave-app').hidden = false;
    Lab.applyLang();
  });
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
