(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const $ = id => document.getElementById(id);
  const L = Lab.L;
  const put = (element, pair) => { element.textContent = L(pair); };

  const passages = [
    {
      frame: 'face', ref: B('Paragraphs 1–4', '第1至4段'), label: B('Face and beard', '脸庞和胡须'),
      title: B('The first impression', '初读时的印象'),
      detail: B('The long beard covers his lips. Zweig then describes a face that would blend into a crowd.', '长须盖住了嘴唇。接下来，茨威格写这张脸混在人群里并不显眼。')
    },
    {
      frame: 'visitor', ref: B('Paragraph 5', '第5段'), label: B('The visitor', '来访的客人'),
      title: B('The visitor’s expectations', '来客的期待'),
      detail: B('A visitor expects a grand figure. Tolstoy hurries in and smiles at him. The visitor raises his eyes.', '来客期待见到一位威严的大师。托尔斯泰快步走进来，朝他微笑。客人抬眼打量他。')
    },
    {
      frame: 'eyes', ref: B('Paragraph 6', '第6段'), label: B('The gaze', '犀利的目光'),
      title: B('The visitor holds his breath', '来客屏住呼吸'),
      detail: B('The visitor sees gray eyes under thick brows. Zweig compares their gaze to a gleaming steel blade.', '来客看见浓眉下的一双灰眼睛。茨威格把这道目光比作闪亮的钢刀。')
    },
    {
      frame: 'reflection', ref: B('Paragraphs 7–9', '第7至9段'), label: B('Feeling and insight', '情感和洞察力'),
      title: B('What Zweig sees in the gaze', '茨威格对目光的解读'),
      detail: B('The gaze softens. Zweig uses the eyes to describe Tolstoy’s feelings and how well he understands people.', '托尔斯泰的目光变得柔和。茨威格借眼睛来写他的情感，也写他对人心的了解。')
    }
  ];
  const fullPhoto = {
    ref: B('Yasnaya Polyana · May 1908', '亚斯纳亚·波利亚纳 · 1908年5月'),
    title: B('The full photograph', '整张照片'),
    detail: B('Tolstoy sits in a chair under the trees. The wider frame shows his hands and the garden.', '托尔斯泰坐在树下的椅子上。整张照片还拍到了他的双手和园子。')
  };
  const photoAlt = B('Leo Tolstoy seated outdoors, with a long white beard and his head turned toward the camera.', '托尔斯泰坐在户外，留着白色长须，脸转向镜头。');

  const cards = [
    { label: passages[0].label, line: B('A long beard covers Tolstoy’s lips. His face looks ordinary among many others.', '长须盖住了托尔斯泰的嘴唇。他的脸混在人群里并不显眼。') },
    { label: passages[1].label, line: B('The visitor is disappointed by his first sight of the famous writer.', '来客初见这位名作家，感到有些失望。') },
    { label: passages[2].label, line: B('The visitor catches sight of gray eyes. Their gaze is as sharp as a steel blade.', '来客看见一双灰眼睛。那道目光像钢刀一样锐利。') },
    { label: passages[3].label, line: B('The gaze softens. Zweig reads feeling and insight in the same eyes.', '目光变得柔和。茨威格从这双眼睛里读出情感和洞察力。') }
  ];
  const effects = {
    original: B('The visitor’s disappointment sets up the surprise when he meets Tolstoy’s gaze.', '先写来客的失望，再写他遇上托尔斯泰的目光时有多惊讶。'),
    first: B('The sharp gaze sets the first impression. You read about the visitor’s disappointment later.', '犀利的目光成了第一印象。来客的失望要到后面才读到。'),
    last: B('The last thing you read is the sharp gaze. In the textbook the gaze softens after this moment.', '读到末尾才遇见犀利的目光。课文在这里接着写目光变柔和。'),
    beforeVisitor: B('You read about the gaze before the visitor’s disappointment. In the textbook, his disappointment comes first.', '这一版先写目光，再写来客的失望。课文先写的是来客的失望。'),
    afterVisitor: B('You still read about the visitor’s disappointment before the sharp gaze, as in the textbook.', '和课文一样，读者先读到来客的失望，再读到犀利的目光。'),
    softFirst: B('You read that the gaze softens before you know how sharp it was.', '读者先读到目光变柔和，后来才知道它原本有多锐利。')
  };
  const up = B('Move up', '上移');
  const down = B('Move down', '下移');
  const noAudio = B('Audio is unavailable. The cards show the full reading.', '暂时无法播放。可以按顺序读卡片。');
  const readStopped = B('Reading stopped. You can try again or read the cards in order.', '朗读已停止。可以重试，也可以按顺序读卡片。');

  const questions = [
    {
      q: B('Which detail opens Zweig’s portrait?', '茨威格在开头主要写了哪处细节？'),
      options: [B('The heavy beard and the face around it', '浓密的胡须和脸庞'), B('The visitor’s train ride', '来客乘坐的火车'), B('The writer’s desk', '作家的书桌'), B('The garden chair', '花园里的椅子')],
      answer: 0,
      explain: B('Paragraph 1 gives a close view of the face, especially the beard and hair.', '第1段细写脸庞，尤其突出胡须和头发。')
    },
    {
      q: B('Where does the passage begin to focus on the gaze?', '课文从哪一段开始集中写目光？'),
      options: [B('Paragraph 1', '第1段'), B('Paragraph 4', '第4段'), B('Paragraph 6', '第6段'), B('Paragraph 9', '第9段')],
      answer: 2,
      explain: B('In paragraph 6 the visitor holds his breath as he meets Tolstoy’s gaze.', '第6段写来客遇上托尔斯泰的目光，惊得屏住了呼吸。')
    },
    {
      q: B('Which phrase gives a physical detail?', '哪一处写的是可以观察的外貌细节？'),
      options: [B('His face shows talent.', '脸上透出才气。'), B('He grasps hidden truths.', '他看透了隐藏的真相。'), B('He understands people deeply.', '他很懂人的内心。'), B('His eyes are gray.', '他的眼睛是灰色的。')],
      answer: 3,
      explain: B('Eye color is a physical feature. The other statements give judgments about ability.', '眼睛的颜色是外貌特征。其他几项都在评价人物的能力。')
    },
    {
      q: B('What does the steel blade comparison add to the gaze?', '钢刀的比喻写出了目光怎样的特点？'),
      options: [B('Its warmth and friendliness', '温和亲切'), B('Its sharpness and force', '锐利逼人'), B('Its gray color', '颜色灰暗'), B('Its length', '持续时间长')],
      answer: 1,
      explain: B('The blade helps us feel how sharply and directly the gaze strikes the visitor.', '钢刀的比喻让人感到目光的锐利，也写出了来客受到的冲击。')
    },
    {
      q: B('What changes if the gaze card opens the portrait?', '如果把写目光的卡片放在开头，会有什么变化？'),
      options: [B('The face gains new details.', '脸庞多了新的细节。'), B('The narrator changes.', '叙述者换了。'), B('The sharp gaze sets the reader’s first impression.', '犀利的目光成了读者的第一印象。'), B('The visitor becomes the person in the photo.', '来客成了照片里的人。')],
      answer: 2,
      explain: B('The same gaze arrives earlier. The reader encounters it before the ordinary face and the visitor’s disappointment.', '目光提早出现。读者先读到目光，随后才读到平常的脸和来客的失望。')
    },
    {
      q: B('How does paragraph 7 develop the portrait?', '第7段怎样接着写托尔斯泰？'),
      options: [B('The gaze softens, revealing a change in feeling.', '目光转为柔和，表现出情感的变化。'), B('It returns to the visitor’s train ride.', '写回来客坐火车的经过。'), B('It measures the width of his face.', '测量他的脸有多宽。'), B('It tells when the photograph was taken.', '交代照片拍摄的时间。')],
      answer: 0,
      explain: B('The sudden shift makes room for warmth after the visitor feels the force of the gaze.', '来客感到目光的锐利之后，看到的又是温和的眼神。')
    },
    {
      q: B('Which claim can the 1908 photograph support on its own?', '单凭这张1908年的照片，可以支持哪种说法？'),
      options: [B('Tolstoy could see through any disguise.', '托尔斯泰能识破任何伪装。'), B('Every visitor was disappointed at first.', '每一位来客起初都很失望。'), B('Tolstoy felt unhappy while writing.', '托尔斯泰写作时并不快乐。'), B('His long beard reached down onto his chest.', '他的长须垂到了胸前。')],
      answer: 3,
      explain: B('The photograph records how the beard looked. Claims about talent or feelings need other evidence.', '照片记录了胡须的样子。关于才华或情感的说法还需要其他依据。')
    },
    {
      q: B('Which note best connects a textual detail to the change in emphasis?', '哪条札记用课文细节解释了描写重点的变化？'),
      options: [B('The photo proves that Tolstoy was a genius.', '照片证明托尔斯泰是天才。'), B('The visitor holds his breath, drawing our attention to the gaze.', '来客屏住呼吸，读者的注意力随之转向目光。'), B('The garden looks like a quiet place.', '园子看起来很安静。'), B('Paragraph 6 contains several sentences.', '第6段有好几个句子。')],
      answer: 1,
      explain: B('The visitor holding his breath is a specific detail. It signals that the gaze has changed his impression.', '“屏住呼吸”是具体细节，表明这道目光改变了来客的印象。')
    }
  ];

  function installPortrait() {
    const stage = $('viewfinder');
    const photo = $('tolstoy-photo');
    const full = $('full-photo');
    const slider = $('paragraph-range');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const gaze = passages.findIndex(passage => passage.frame === 'eyes');
    let active = 0;
    let wide = false;
    let touched = false;
    let openingTimer;
    let drag;
    const stops = passages.map((passage, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'stop';
      button.setAttribute('aria-controls', 'viewfinder focus-note');
      const ref = document.createElement('span');
      ref.className = 'source-marker';
      button.append(ref, document.createElement('span'));
      button.addEventListener('click', () => {
        stopOpening();
        active = index;
        wide = false;
        render();
      });
      item.append(button);
      $('stops').append(item);
      return button;
    });

    function render() {
      const passage = wide ? fullPhoto : passages[active];
      stage.dataset.frame = wide ? 'full' : passage.frame;
      slider.value = active;
      slider.setAttribute('aria-valuetext', L(passage.ref) + ' · ' + L(wide ? fullPhoto.title : passage.label));
      put($('frame-ref'), wide ? fullPhoto.title : passage.ref);
      stops.forEach((button, index) => button.setAttribute('aria-pressed', String(!wide && index === active)));
      full.setAttribute('aria-pressed', String(wide));
      put($('passage-ref'), passage.ref);
      put($('passage-title'), passage.title);
      put($('passage-detail'), passage.detail);
    }

    function stopOpening() {
      touched = true;
      clearTimeout(openingTimer);
      openingTimer = undefined;
    }

    function replay() {
      clearTimeout(openingTimer);
      wide = false;
      active = !reduced.matches && photo.naturalWidth ? gaze : 0;
      stage.classList.add('snap');
      render();
      // Show the close-up immediately, then ease toward the face.
      photo.getBoundingClientRect();
      stage.classList.remove('snap');
      if (active !== gaze) return;
      openingTimer = setTimeout(() => {
        openingTimer = undefined;
        active = 0;
        render();
      }, 780);
    }

    function missingPhoto() {
      photo.hidden = true;
      $('photo-missing').hidden = false;
    }

    full.addEventListener('click', () => {
      stopOpening();
      wide = !wide;
      render();
    });
    $('replay-portrait').addEventListener('click', () => { stopOpening(); replay(); });
    photo.addEventListener('error', missingPhoto);
    reduced.addEventListener('change', () => { if (openingTimer !== undefined) replay(); });

    slider.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      stopOpening();
      drag = { pointer: event.pointerId, active, wide, cancelled: false };
      if (wide) { wide = false; render(); }
    });
    slider.addEventListener('input', () => {
      if (drag?.cancelled) { render(); return; }
      stopOpening();
      active = slider.valueAsNumber;
      wide = false;
      render();
    });
    function cancelDrag() {
      active = drag.active;
      wide = drag.wide;
      drag.cancelled = true;
      render();
    }
    window.addEventListener('pointerup', event => {
      if (drag?.pointer === event.pointerId) drag = undefined;
    });
    window.addEventListener('pointercancel', event => {
      if (drag?.pointer !== event.pointerId) return;
      cancelDrag();
      drag = undefined;
    });
    slider.addEventListener('keydown', event => {
      if (event.key === 'Escape' && drag) cancelDrag();
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
        stopOpening();
        if (wide) { wide = false; render(); }
      }
    });

    Lab.onLang(() => {
      photo.alt = L(photoAlt);
      stops.forEach((button, index) => {
        put(button.firstElementChild, passages[index].ref);
        put(button.lastElementChild, passages[index].label);
      });
      render();
    });
    const startOpening = () => {
      if (!touched) replay();
    };
    if (photo.complete) {
      if (photo.naturalWidth) startOpening();
      else missingPhoto();
    } else {
      photo.addEventListener('load', startOpening, { once: true });
    }
  }

  function installOrder() {
    const strips = $('strips');
    const listen = $('listen-order');
    const stop = $('stop-order');
    const restore = $('restore-order');
    const first = $('eyes-first');
    const original = [0, 1, 2, 3];
    const gaze = 2;
    const track = [...$('order-track').children];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let order = [...original];
    let playback = null;
    let audioMessage = noAudio;

    function unit(id, direction, glyph, label) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'move';
      button.textContent = glyph;
      button.addEventListener('click', () => {
        const from = order.indexOf(id);
        const to = from + direction;
        if (to < 0 || to >= order.length) return;
        const next = [...order];
        [next[from], next[to]] = [next[to], next[from]];
        setOrder(next);
        button.focus({ preventScroll: true });
      });
      return { button, label };
    }

    const nodes = cards.map((card, index) => {
      const row = document.createElement('li');
      row.className = 'strip';
      row.innerHTML = '<span class="strip-num" aria-hidden="true" data-read-live></span><div><strong></strong><p></p></div><div class="strip-ctrl"></div>';
      row.toggleAttribute('data-eye', index === gaze);
      const units = [unit(index, -1, '↑', up), unit(index, 1, '↓', down)];
      row.lastElementChild.append(...units.map(({ button }) => button));
      return { row, units };
    });

    function positionEffect(position) {
      if (order.every((id, index) => id === original[index])) return effects.original;
      if (position === 0) return effects.first;
      if (position === order.length - 1) return effects.last;
      if (position > order.indexOf(3)) return effects.softFirst;
      return position < order.indexOf(1) ? effects.beforeVisitor : effects.afterVisitor;
    }

    function renderOrder() {
      order.forEach((id, index) => {
        const { row, units } = nodes[id];
        row.firstElementChild.textContent = index + 1;
        units[0].button.setAttribute('aria-disabled', String(index === 0));
        units[1].button.setAttribute('aria-disabled', String(index === order.length - 1));
        if (strips.children[index] !== row) strips.insertBefore(row, strips.children[index] ?? null);
      });
      const position = order.indexOf(gaze);
      // This changing value stays with the browser voice.
      $('gaze-position').textContent = L(B(`Card ${position + 1} of ${order.length}`, `第${position + 1}张，共${order.length}张`));
      track.forEach((step, index) => step.toggleAttribute('data-gaze', index === position));
      put($('order-effect'), positionEffect(position));
    }

    function clearPlayback() {
      playback = null;
      nodes.forEach(({ row }) => { row.classList.remove('reading'); row.removeAttribute('aria-current'); });
      track.forEach(step => step.removeAttribute('data-reading'));
      listen.disabled = false;
      if (document.activeElement === stop) listen.focus({ preventScroll: true });
      stop.disabled = true;
    }

    function stopPlayback() {
      if (!playback) return;
      clearPlayback();
      Lab.stopSpeech();
    }

    function setOrder(next) {
      stopPlayback();
      const animate = !reduced.matches && typeof strips.animate === 'function';
      const origins = animate ? nodes.map(({ row }) => row.getBoundingClientRect().top) : [];
      order = next;
      renderOrder();
      if (animate) {
        nodes.forEach(({ row }, index) => {
          row.getAnimations().forEach(animation => animation.cancel());
          const offset = origins[index] - row.getBoundingClientRect().top;
          if (Math.abs(offset) > 1) {
            row.animate([{ transform: `translateY(${offset}px)` }, { transform: 'translateY(0)' }],
              { duration: 270, easing: 'cubic-bezier(.25,.65,.28,1)' });
          }
        });
      }
    }

    first.addEventListener('click', () => setOrder([gaze, ...order.filter(id => id !== gaze)]));
    restore.addEventListener('click', () => setOrder([...original]));
    stop.addEventListener('click', stopPlayback);
    document.addEventListener('keydown', event => { if (event.key === 'Escape') stopPlayback(); }, true);
    document.addEventListener('click', event => {
      if (playback && event.target.closest('.lab-player [data-a="st"]')) clearPlayback();
    }, true);

    const audioStatus = document.createElement('p');
    audioStatus.className = 'small-print';
    audioStatus.setAttribute('role', 'status');
    audioStatus.hidden = true;
    listen.parentNode.after(audioStatus);

    listen.addEventListener('click', event => {
      if (playback) return;
      audioStatus.hidden = true;
      const run = playback = { sequence: [...order], lang: Lab.lang };
      stop.disabled = false;
      if (event.detail === 0) stop.focus({ preventScroll: true });
      listen.disabled = true;
      const endWithMessage = message => {
        clearPlayback();
        audioMessage = message;
        put(audioStatus, message);
        audioStatus.hidden = false;
      };
      const read = index => {
        const id = run.sequence[index];
        if (id === undefined) { clearPlayback(); return; }
        if (!window.speechSynthesis && Lab.recordings().state === 'ready' && !Lab.recordingUrl(cards[id].line[run.lang], run.lang)) {
          endWithMessage(noAudio);
          return;
        }
        nodes.forEach(({ row }, card) => {
          row.classList.toggle('reading', card === id);
          if (card === id) row.setAttribute('aria-current', 'step');
          else row.removeAttribute('aria-current');
        });
        track.forEach((step, position) => step.toggleAttribute('data-reading', position === index));
        Lab.speak(cards[id].line[run.lang], { lang: run.lang, inner: true, onend: ok => {
          if (playback !== run) return;
          if (ok) read(index + 1);
          else endWithMessage(readStopped);
        } });
      };
      read(0);
      // A shared stop while the recording list loads can discard the callback.
      Lab.whenSpoken().then(() => {
        if (playback !== run) return;
        if (window.speechSynthesis) clearPlayback();
        else endWithMessage(noAudio);
      });
    });

    Lab.onLang(() => {
      stopPlayback();
      cards.forEach((card, index) => {
        const { row, units } = nodes[index];
        put(row.querySelector('strong'), card.label);
        put(row.querySelector('p'), card.line);
        units.forEach(({ button, label }) => {
          const name = Lab.lang === 'zh' ? `${label.zh}「${card.label.zh}」` : `${label.en} ${card.label.en.toLowerCase()}`;
          button.setAttribute('aria-label', name);
        });
      });
      if (!audioStatus.hidden) put(audioStatus, audioMessage);
      renderOrder();
    });
  }

  function installMarks() {
    document.querySelectorAll('[data-mark]').forEach(button => {
      const note = $(button.getAttribute('aria-controls'));
      button.addEventListener('click', () => {
        note.hidden = !note.hidden;
        button.setAttribute('aria-expanded', String(!note.hidden));
      });
    });
  }

  function installQuiz() {
    const quiz = $('quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const question = quiz.querySelector('.qtext');
    const next = quiz.querySelector('.qnext');
    const explanation = quiz.querySelector('.explain');
    question.tabIndex = -1;
    explanation.id = 'quiz-explanation';
    next.setAttribute('aria-describedby', explanation.id);
    quiz.querySelector('.feedback').setAttribute('role', 'status');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.qnext')) question.focus();
      else if (event.detail === 0 && event.target.closest('.opt')) next.focus();
    });
  }

  const footerStandard = B('Revised Chinese textbook · Grade 7 · Second volume · Unit 1', '统编语文修订本 · 七年级下册 · 第一单元');

  function registerReadAloud() {
    const rows = pairs => pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    const plain = html => {
      const node = document.createElement('template');
      node.innerHTML = html;
      node.content.querySelectorAll('rt, rp').forEach(annotation => annotation.remove());
      return node.content.textContent;
    };
    const staticPairs = Array.from(document.querySelectorAll('.portrait-hero [data-zh], .portrait-hero [data-zh-html], main :is([data-zh], [data-zh-html])'), element =>
      element.dataset.zhHtml ? B(plain(element.dataset.enHtml ?? element.innerHTML), plain(element.dataset.zhHtml))
        : B(element.dataset.en ?? element.textContent, element.dataset.zh));
    const passagePairs = passages.flatMap(({ ref, label, title, detail }) => [ref, label, title, detail, B(`${ref.en} ${label.en}`, `${ref.zh} ${label.zh}`)]);
    const quizFeedback = [
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...questions.map(({ options, answer }) => B(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh))
    ];
    Lab.readAll(() => rows([
      ...staticPairs, ...passagePairs, ...Object.values(fullPhoto), ...Object.values(effects), footerStandard,
      ...cards.flatMap(({ label, line }) => [label, line]), photoAlt, up, down, noAudio, readStopped, ...quizFeedback
    ]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows([
        ...quizFeedback, ...questions.flatMap(({ q, options, explain }) => [q, ...options, explain])
      ]));
    }
  }

  Lab.ready(() => {
    installPortrait();
    installOrder();
    installMarks();
    installQuiz();
    const footer = document.querySelector('.lab-footer > p');
    const heading = document.querySelector('.portrait-hero h1');
    const homeLink = document.querySelector('.lab-nav .home');
    const subjectLink = document.querySelector('.lab-nav .crumb a');
    Lab.onLang(() => {
      document.title = heading.textContent + ' · ' + L(Lab.UI.home);
      homeLink?.setAttribute('aria-label', L(Lab.UI.home));
      if (Lab.subject) subjectLink?.setAttribute('aria-label', L(Lab.subject));
      if (footer) put(footer, footerStandard);
    });
    registerReadAloud();
  });
})();
