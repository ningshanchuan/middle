(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const $ = id => document.getElementById(id);
  const lin = B('Lin', '小林');
  const qiao = B('Qiao', '阿乔');
  const hostName = B('Qiao, the host', '阿乔（活动负责人）');
  const speakers = [lin, qiao, lin, qiao, lin];
  const greetings = {
    peer: B('Hi, I’m Lin.', '嗨，我叫小林。'),
    host: B('Hello, I’m Lin.', '您好，我叫小林。')
  };
  const browsing = B('I came to look around.', '我是来逛一逛的。');
  const topics = {
    seeds: {
      item: B('Bean seeds', '菜豆种子'),
      brought: B('I brought bean seeds.', '我带了菜豆种子。'),
      object: {
        opening: B('I’m Qiao. I brought bean seeds too. Mine have purple pods.', '我叫阿乔。我也带了菜豆种子。我种的菜豆结紫色的豆荚。'),
        subject: B('when the pods turn purple', '豆荚什么时候变紫'),
        anchor: B('pods turn purple', '豆荚什么时候变紫'),
        question: B('When do the pods turn purple?', '豆荚什么时候变紫？'),
        answer: B('On my plants, they turn purple while they’re still small.', '我种的菜豆，豆荚还很小的时候就变紫了。'),
        newInfo: B('while they’re still small', '还很小的时候'),
        label: B('Pods turn purple while still small', '豆荚还很小就变紫')
      },
      browse: {
        opening: B('I’m Qiao. These bean seeds came from my balcony.', '我叫阿乔。这些菜豆种子是我在阳台上种出来的。'),
        subject: B('how much sun they got on your balcony', '阳台上的菜豆每天晒多久的太阳'),
        anchor: B('on your balcony', '阳台上'),
        question: B('How much sun did they get on your balcony?', '阳台上的菜豆每天晒多久的太阳？'),
        answer: B('My plants got sun all morning.', '我种的菜豆整个上午都能晒到太阳。'),
        newInfo: B('all morning', '整个上午'),
        label: B('Grown in morning sun', '上午有阳光')
      }
    },
    books: {
      item: B('Leaf bookmarks', '树叶书签'),
      brought: B('I brought leaf bookmarks.', '我带了几张树叶书签。'),
      object: {
        opening: B('I’m Qiao. I made leaf bookmarks too. I used fallen ginkgo leaves.', '我叫阿乔。我也做了树叶书签，用的是银杏落叶。'),
        subject: B('how you flattened the ginkgo leaves', '银杏叶是怎么压平的'),
        anchor: B('ginkgo leaves', '银杏叶'),
        question: B('How did you flatten the ginkgo leaves?', '你是怎么压平银杏叶的？'),
        answer: B('I pressed them in a book for a week.', '我把叶子夹在书里压了一个星期。'),
        newInfo: B('in a book for a week', '夹在书里压了一个星期'),
        label: B('Leaves pressed in a book for one week', '叶子在书里压了一星期')
      },
      browse: {
        opening: B('I’m Qiao. I made these leaf bookmarks with a paper backing.', '我叫阿乔。我做的这些树叶书签，背面都贴了纸。'),
        subject: B('what kind of paper is on the back', '背面贴的是什么纸'),
        anchor: B('paper is on the back', '背面贴的是什么纸'),
        question: B('What kind of paper is on the back?', '背面贴的是什么纸？'),
        answer: B('I used cardstock from an old folder.', '我用的是旧文件夹上的卡纸。'),
        newInfo: B('cardstock from an old folder', '旧文件夹上的卡纸'),
        label: B('Backed with reused cardstock', '背面贴了旧卡纸')
      }
    }
  };
  const broad = {
    peer: B('What else can you tell me?', '你能再说一点吗？'),
    host: B('Could you tell me a little more?', '您能再多说一点吗？'),
    answer: B('I brought a few to swap today.', '我今天带了几个来交换。'),
    newInfo: B('to swap today', '来交换')
  };
  const responses = {
    write: B('I’ll add that to the label.', '我把这个细节写在标签上。'),
    writeHost: B('May I add that to the label?', '我可以把这个细节写在标签上吗？'),
    ask: B('Shall we write a label together?', '我们一起写张标签吧？'),
    askHost: B('Could we write a label together?', '我可以和您一起写张标签吗？'),
    thanks: B('Thanks for telling me.', '谢谢你告诉我。'),
    thanksHost: B('Thank you for telling me.', '谢谢您告诉我。')
  };
  const T = {
    blank: B('Space for a detail', '留空等补充'),
    focusedReason: B('Qiao’s answer supplies the detail on the label.', '标签上的细节来自阿乔的回答。'),
    broadReason: B('Qiao mentions the swap. The answer adds no detail about the item.', '阿乔说了来意，回答没有补充物品的细节。'),
    writeEffect: B('Lin offers to put the detail on the label.', '小林提出把这个细节写到标签上。'),
    askEffect: B('Lin invites Qiao to help write the label.', '小林邀请阿乔一起写标签。'),
    thanksEffect: B('Lin thanks Qiao. They can decide later who will write the label.', '小林向阿乔道谢。谁来写标签可以稍后再商量。'),
    askNote: B('This part refers to a detail Qiao just mentioned.', '这部分接着问阿乔刚提到的细节。'),
    broadNote: B('This question leaves Qiao free to pick a subject.', '这个问题没有限定要说哪件事。'),
    pause: B('Pause', '暂停'),
    start: B('Play', '播放'),
    saved: B('Script downloaded.', '对话稿已下载。'),
    audioUnavailable: B('Audio is unavailable. You can still read the line above.', '暂时无法播放朗读。台词仍可在上方阅读。')
  };

  const join = (first, next) => B(`${first.en} ${next.en}`, first.zh + next.zh);
  const politeQuestion = branch => B(`Could you tell me ${branch.subject.en}?`, `请问，${branch.subject.zh}？`);
  const initial = { topic: 'seeds', intro: 'object', ask: 'focused', reply: 'help', register: 'peer' };
  let state = { ...initial };
  let annotations = { ask: false, answer: false };
  const photoAlt = B('Small seed packets and jars on a table surrounded by visitors', '来访者围在交换桌旁，桌上摆着小种子袋和玻璃瓶');
  const nameFor = index => speakers[index] === qiao && state.register === 'host' ? hostName : speakers[index];

  function script(s) {
    const topic = topics[s.topic];
    const branch = topic[s.intro];
    const focused = s.ask === 'focused';
    const host = s.register === 'host';
    const greeting = join(greetings[s.register], s.intro === 'object' ? topic.brought : browsing);
    const question = focused ? (host ? politeQuestion(branch) : branch.question) : broad[s.register];
    const answer = focused ? branch.answer : broad.answer;
    const reply = s.reply === 'thanks' ? 'thanks' : focused ? 'write' : 'ask';
    return {
      lines: [greeting, branch.opening, question, answer, responses[reply + (host ? 'Host' : '')]],
      item: topic.item,
      detail: focused ? branch.label : T.blank,
      detailCount: Number(focused),
      reason: focused ? T.focusedReason : T.broadReason,
      effect: T[`${reply}Effect`],
      askMark: focused ? branch.anchor : null,
      answerMark: focused ? branch.newInfo : broad.newInfo,
      askNote: focused ? T.askNote : T.broadNote,
      answerNote: focused ? T.focusedReason : T.broadReason
    };
  }

  const scene = $('scene');
  const choices = Array.from(document.querySelectorAll('[data-choice]'));
  const editors = Array.from(document.querySelectorAll('select[data-edit]'));
  const noteButtons = Array.from(document.querySelectorAll('[data-note]'));
  const playButton = $('play');
  const controlGroups = Array.from(document.querySelectorAll('[data-control-reading]'));
  const playback = playButton.parentElement;
  const standaloneReading = Array.from(document.querySelectorAll('#reset, button[data-note], .language-note summary'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const detailCount = $('detail-count');
  const editTurn = { intro: 1, ask: 3, reply: 4, register: 2 };
  let model = script(state);
  let turn = 0;
  let playing = !reduced.matches;
  let inView = !('IntersectionObserver' in window);
  let timer;
  let previewTurn = 0;
  let speechRequest = 0;

  function controlReading(group, playState) {
    const labels = Array.from(group.querySelectorAll('[data-zh], #play-label'), el =>
      el.id === 'play-label' ? playState : B(el.dataset.en || el.textContent, el.dataset.zh));
    const joinLabels = (lang, mark) => labels.map(label => label[lang].trim().replace(/\s*↗$/, '')).join(mark + (lang === 'en' ? ' ' : '')) + mark;
    return B(joinLabels('en', '.'), joinLabels('zh', '。'));
  }

  function putLine(node, text, lang) {
    if (lang !== 'zh') {
      node.textContent = text;
      return;
    }
    const words = { 豆荚: 'dòujiá', 银杏: 'yínxìng', 菜豆: 'càidòu', 卡纸: 'kǎzhǐ' };
    const parts = text.split(/(豆荚|银杏|菜豆|卡纸)/u).map(part => {
      if (!words[part]) return part;
      const ruby = document.createElement('ruby');
      ruby.className = 'nf-py';
      ruby.setAttribute('data-nopy', '');
      ruby.textContent = part;
      const rt = document.createElement('rt');
      rt.textContent = words[part];
      ruby.append(rt);
      return ruby;
    });
    node.replaceChildren(...parts);
  }

  function markLine(id, text, phrase) {
    const p = $(id);
    const at = phrase ? text.indexOf(phrase) : -1;
    if (at < 0) {
      putLine(p, text, Lab.lang);
      return;
    }
    const mark = document.createElement('mark');
    putLine(mark, phrase, Lab.lang);
    p.replaceChildren(text.slice(0, at), mark, text.slice(at + phrase.length));
  }

  function renderNotes() {
    markLine('ask-evidence', L(model.lines[2]), annotations.ask && model.askMark ? L(model.askMark) : null);
    markLine('answer-evidence', L(model.lines[3]), annotations.answer ? L(model.answerMark) : null);
    noteButtons.forEach(button => {
      const side = button.dataset.note;
      const note = $(`${side}-note`);
      button.setAttribute('aria-pressed', String(annotations[side]));
      note.textContent = L(model[`${side}Note`]);
      note.hidden = !annotations[side];
    });
  }

  function render() {
    model = script(state);
    scene.dataset.topic = state.topic;
    scene.dataset.register = state.register;
    // Reserve the height of the longest line so playback never pushes the controls down.
    $('line-sizer').replaceChildren(...model.lines.map(line => {
      const sample = document.createElement('span');
      putLine(sample, L(line), Lab.lang);
      return sample;
    }));
    $('chinese-script').replaceChildren(...model.lines.map((line, i) => {
      const li = document.createElement('li');
      const name = document.createElement('strong');
      name.setAttribute('data-noread', '');
      name.textContent = `${nameFor(i).zh}：`;
      const utterance = document.createElement('span');
      putLine(utterance, line.zh, 'zh');
      li.append(name, utterance);
      return li;
    }));
    choices.forEach(button => button.setAttribute('aria-pressed', String(state[button.dataset.choice] === button.dataset.value)));
    editors.forEach(editor => { editor.value = state[editor.dataset.edit]; });
    putLine($('item-label'), L(model.item), Lab.lang);
    putLine($('evidence-detail'), L(model.detail), Lab.lang);
    putLine($('opening-evidence'), L(model.lines[1]), Lab.lang);
    $('edit-speaker').textContent = L(nameFor(previewTurn));
    putLine($('edit-preview'), L(model.lines[previewTurn]), Lab.lang);
    $('swap-photo').alt = L(photoAlt);
    if (!$('save-status').hidden) $('save-status').textContent = L(T.saved);
    if (!$('audio-status').hidden) $('audio-status').textContent = L(T.audioUnavailable);
    standaloneReading.forEach(control => {
      control.dataset.readPara = JSON.stringify([control.textContent]);
    });
    controlGroups.filter(group => group !== playback).forEach(group => {
      group.dataset.readPara = JSON.stringify([L(controlReading(group))]);
    });
    renderNotes();
    paintPlayback();
  }

  function paintPlayback() {
    const heardAnswer = turn >= 3;
    const count = heardAnswer ? model.detailCount : 0;
    scene.dataset.stage = turn;
    scene.dataset.speaker = turn % 2 === 0 ? 'lin' : 'qiao';
    scene.dataset.label = count ? 'ready' : 'draft';
    $('dialogue').setAttribute('aria-live', playing ? 'off' : 'polite');
    $('speaker').textContent = L(nameFor(turn));
    putLine($('utterance'), L(model.lines[turn]), Lab.lang);
    detailCount.value = count;
    detailCount.parentElement.dataset.readPara = JSON.stringify([`${$('detail-caption').textContent}${Lab.lang === 'zh' ? '：' : ': '}${count}`]);
    putLine($('detail-label'), L(heardAnswer ? model.detail : T.blank), Lab.lang);
    $('label-reason').textContent = L(model.reason);
    $('label-reason').hidden = !heardAnswer;
    $('reply-effect').textContent = L(model.effect);
    $('reply-effect').hidden = turn !== 4;
    $('prev-line').setAttribute('aria-disabled', String(turn === 0));
    $('next-line').setAttribute('aria-disabled', String(turn === 4));
    $('play-icon').textContent = playing ? 'Ⅱ' : '▶';
    const playState = playing ? T.pause : T.start;
    $('play-label').textContent = L(playState);
    playback.dataset.readPara = JSON.stringify([L(controlReading(playback, playState))]);
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || !inView || document.hidden) return;
    timer = setTimeout(() => {
      turn += 1;
      if (turn === 4) playing = false;
      paintPlayback();
      schedule();
    }, Math.max(2400, L(model.lines[turn]).length * (Lab.lang === 'zh' ? 170 : 68)));
  }

  function restart(autoplay) {
    stopLineAudio();
    turn = 0;
    playing = autoplay;
    paintPlayback();
    schedule();
  }

  function select(key, value) {
    if (state[key] === value) return;
    stopLineAudio();
    state[key] = value;
    const changedTopic = key === 'topic';
    turn = previewTurn = changedTopic ? 0 : editTurn[key];
    playing = changedTopic && !reduced.matches;
    $('save-status').hidden = true;
    render();
    schedule();
  }

  function stopLineAudio() {
    speechRequest += 1;
    $('audio-status').hidden = true;
    Lab.stopSpeech();
  }

  function showAudioStatus(unavailable) {
    $('audio-status').hidden = !unavailable;
    if (unavailable) $('audio-status').textContent = L(T.audioUnavailable);
  }

  function step(delta) {
    const target = turn + delta;
    if (target < 0 || target >= model.lines.length) return;
    stopLineAudio();
    playing = false;
    turn = target;
    paintPlayback();
    schedule();
  }

  function save(lang) {
    const label = B('Draft swap label', '交换标签草稿');
    const lines = model.lines.map((line, i) => `${nameFor(i)[lang]}${lang === 'zh' ? '：' : ': '}${line[lang]}`);
    lines.push('', label[lang], model.item[lang], model.detail[lang]);
    if (annotations.ask || annotations.answer) {
      lines.push('');
      for (const side of ['ask', 'answer']) {
        if (!annotations[side]) continue;
        const phrase = model[`${side}Mark`];
        const note = model[`${side}Note`][lang];
        lines.push(phrase ? `${phrase[lang]} · ${note}` : note);
      }
    }
    const url = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `hobby-swap-${lang}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('save-status').hidden = false;
    $('save-status').textContent = L(T.saved);
  }

  const QUIZ = [
    {
      q: B('Which introduction gives someone at a seed swap a detail to ask about?', '在种子交换会上，哪句自我介绍给了对方一个可接着问的细节？'),
      options: [join(greetings.peer, topics.seeds.brought), join(greetings.peer, browsing), B('Hi, I’m Lin. Nice to meet you.', '嗨，我叫小林。很高兴认识你。')],
      answer: 0,
      explain: B('Naming the seeds gives the listener a topic that fits the event.', '说出带来的种子，对方就有了一个和交换会相关的话题。')
    },
    {
      q: B('Qiao says she used fallen ginkgo leaves. Which follow-up asks about her method?', '阿乔说她用的是银杏落叶。哪句追问想了解她的做法？'),
      options: [B('Did you see the other table?', '你看到另一张桌子了吗？'), topics.books.object.question, broad.peer],
      answer: 1,
      explain: B('The question picks up “ginkgo leaves” and asks how she prepared them.', '这句接住了“银杏叶”这个细节，追问她是怎么处理叶子的。')
    },
    {
      q: B('Qiao says, “I pressed them in a book for a week.” Which label follows her answer?', '阿乔说：“我把叶子夹在书里压了一个星期。”哪张标签符合她的回答？'),
      options: [topics.books.browse.label, B('Leaves pressed overnight', '叶子压了一夜'), topics.books.object.label],
      answer: 2,
      explain: B('Qiao tells you where she pressed the leaves and for how long.', '阿乔说出了压叶子用的东西和所花的时间。')
    },
    {
      q: B('Lin asks when the pods turn purple. What supports turn-taking next?', '小林问豆荚什么时候变紫。接下来怎样做，能让双方轮流说话？'),
      options: [B('Wait for Qiao’s answer.', '等阿乔说完。'), B('Ask a new question right away.', '马上再问另一个问题。'), B('Guess the answer out loud.', '把自己猜的答案直接说出来。')],
      answer: 0,
      explain: B('Giving Qiao time to finish lets Lin respond to what Qiao actually says.', '等阿乔说完，小林就能根据听到的内容接话。')
    },
    {
      q: B('How can Lin ask the host the same question in a more formal way?', '小林想问负责人豆荚什么时候变紫，哪种说法更客气？'),
      options: [broad.host, politeQuestion(topics.seeds.object), B('Could you tell me where the pods came from?', '请问，豆荚是从哪儿来的？')],
      answer: 1,
      explain: B('The phrasing is more formal, and the question still asks about timing.', '加上“请问”更客气，问的依然是变紫的时间。')
    },
    {
      q: B('Which response offers to put Qiao’s detail on the shared label?', '哪句回应提出把阿乔补充的细节写进标签？'),
      options: [responses.thanks, responses.ask, responses.write],
      answer: 2,
      explain: T.writeEffect
    }
  ];

  function registerTexts() {
    if (!(window.Lab && Lab.collectAll && Lab.registerPool)) return;
    const pool = new Map();
    const add = (text, lang) => pool.set(`${lang}|${text}`, [text, lang]);
    const bilingual = pair => { add(pair.en, 'en'); add(pair.zh, 'zh'); };
    for (const topic of Object.keys(topics)) {
      for (const intro of ['object', 'browse']) {
        for (const register of ['peer', 'host']) {
          for (const ask of ['focused', 'general']) {
            for (const reply of ['help', 'thanks']) {
              const result = script({ topic, intro, register, ask, reply });
              result.lines.forEach(bilingual);
              [result.item, result.detail, result.reason, result.effect, result.askNote, result.answerNote].forEach(bilingual);
            }
          }
        }
      }
    }
    [lin, qiao, hostName, T.saved, T.audioUnavailable].forEach(bilingual);
    QUIZ.forEach(item => [item.q, ...item.options, item.explain].forEach(bilingual));
    [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].forEach(bilingual);
    bilingual(B('Not quite. Answer:', '不对，正确答案：'));
    controlGroups.forEach(group => {
      bilingual(controlReading(group, T.pause));
      if (group === playback) bilingual(controlReading(group, T.start));
    });
    const controls = '#reset, button[data-note], summary[data-zh], .language-grid p, #detail-caption';
    document.querySelectorAll(`.swap :is(${controls})`).forEach(el => bilingual(B(el.dataset.en || el.textContent, el.dataset.zh)));
    bilingual(B('The photo is unavailable.', '照片暂时无法显示。'));
    Lab.registerPool([...pool.values()]);
  }

  Lab.ready(() => {
    choices.forEach(button => button.addEventListener('click', () => select(button.dataset.choice, button.dataset.value)));
    editors.forEach(editor => editor.addEventListener('change', () => select(editor.dataset.edit, editor.value)));
    noteButtons.forEach(button => button.addEventListener('click', () => {
      const side = button.dataset.note;
      annotations[side] = !annotations[side];
      renderNotes();
    }));
    $('compare').onclick = () => select('ask', state.ask === 'focused' ? 'general' : 'focused');
    $('replay').onclick = () => restart(!reduced.matches);
    $('reset').onclick = () => {
      state = { ...initial };
      annotations = { ask: false, answer: false };
      previewTurn = 0;
      $('save-status').hidden = true;
      stopLineAudio();
      turn = 0;
      playing = !reduced.matches;
      render();
      schedule();
    };
    playButton.onclick = () => {
      if (turn === 4) return restart(true);
      stopLineAudio();
      playing = !playing;
      paintPlayback();
      schedule();
    };
    $('prev-line').onclick = () => step(-1);
    $('next-line').onclick = () => step(1);
    $('speak-line').onclick = () => {
      stopLineAudio();
      playing = false;
      paintPlayback();
      schedule();
      const request = speechRequest;
      const text = L(model.lines[turn]);
      if (!window.speechSynthesis && !Lab.recordingUrl(text)) showAudioStatus(true);
      Lab.unhalt();
      Lab.speak(text, { onend: ok => {
        if (request === speechRequest) showAudioStatus(!ok);
      } });
    };
    document.querySelectorAll('[data-save]').forEach(button => button.addEventListener('click', () => save(button.dataset.save)));
    $('swap-photo').onerror = () => {
      $('swap-photo').hidden = true;
      $('photo-fallback').hidden = false;
    };
    if ($('swap-photo').complete && !$('swap-photo').naturalWidth) $('swap-photo').onerror();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        schedule();
      }).observe($('dialogue'));
    }
    reduced.addEventListener('change', () => {
      if (reduced.matches) playing = false;
      paintPlayback();
      schedule();
    });
    document.addEventListener('visibilitychange', schedule);
    const quiz = $('quiz');
    Lab.quiz(quiz, QUIZ, { count: QUIZ.length });
    const feedback = quiz.querySelector('.feedback');
    feedback.setAttribute('role', 'status');
    new MutationObserver(() => {
      const prefix = L(Lab.UI.wrong);
      const text = feedback.textContent;
      const parts = text.startsWith(prefix) ? [prefix.replace('❌', '').trim(), text.slice(prefix.length)] : [text];
      feedback.dataset.readPara = JSON.stringify(parts.filter(Boolean));
    }).observe(feedback, { childList: true });
    quiz.querySelector('.explain').id = 'quiz-explanation';
    quiz.querySelector('.qnext').setAttribute('aria-describedby', 'quiz-explanation');
    const question = quiz.querySelector('.qtext');
    question.tabIndex = -1;
    new MutationObserver(() => {
      const score = question.querySelector('span[data-noread]');
      question.toggleAttribute('data-read-live', !!score);
      if (score) question.dataset.readPara = JSON.stringify([score.textContent.replace('🎉', '').trim()]);
      else delete question.dataset.readPara;
    }).observe(question, { childList: true });
    quiz.addEventListener('click', event => {
      if (event.target.matches('.opt')) quiz.querySelector('.qnext').focus();
      if (event.target.matches('.qnext')) question.focus();
    });
    registerTexts();
    Lab.onLang(() => {
      render();
      document.title = `${document.querySelector('.swap h1').textContent} · ${L(Lab.UI.home)}`;
      schedule();
    });
  });
})();
