(() => {
  'use strict';
  const $ = id => document.getElementById('md-' + id);
  const pair = (en, zh) => ({en, zh});
  const wristCopy = {
    hidden: pair('Wrist hidden behind the panel', '手腕被挡板遮住'),
    visible: pair('Wrist visible beside the panel', '挡板旁边露出了手腕'),
  };
  const percent = value => pair(`${value}%`, `${value}%`);
  const distance = value => pair(value === 1 ? '1 meter' : `${value} meters`, `${value} 米`);

  function displayValue(slider, output, text) {
    const value = Lab.L(text);
    $(output).textContent = value;
    slider.setAttribute('aria-valuetext', value);
  }

  function drawVision() {
    const slider = $('vision-angle');
    const position = slider.valueAsNumber / 100;
    const visible = MotionStage.wristVisible(position);
    const note = Lab.L(wristCopy[visible ? 'visible' : 'hidden']);
    if ($('vision-note').textContent !== note) $('vision-note').textContent = note;
    displayValue(slider, 'vision-value', percent(slider.value));
    MotionStage.vision($('vision'), position);
  }

  function drawDepth() {
    const slider = $('depth-distance');
    displayValue(slider, 'depth-value', distance(slider.valueAsNumber));
    MotionStage.depth($('depth-view'), slider.valueAsNumber);
  }

  const quiz = [
    {
      q: pair('The dot on a moving elbow changes. What changes in the data?', '手肘一动，代表它的点也动了。哪项数据变了？'),
      options: [pair('The elbow’s position', '手肘的位置'), pair('The character’s costume', '角色的服装'), pair('The room’s temperature', '房间的温度')],
      answer: 0, explain: pair('The dot stores where the elbow is in each frame.', '每一帧画面里，这个点都记录了手肘的位置。')
    },
    {
      q: pair('What makes the dots into a digital skeleton?', '怎样把这些点组成一副数字骨架？'),
      options: [pair('Put them in a random order', '把这些点随意排列'), pair('Connect points that belong to the same body parts', '把有关联的身体部位连起来'), pair('Give each dot a sound', '给每个点配一种声音')],
      answer: 1, explain: pair('A shoulder links to an elbow, and an elbow links to a wrist.', '肩部连到手肘，手肘再连到手腕。')
    },
    {
      q: pair('The target hand is higher than your puppet’s hand. What helps it match?', '目标舞姿中的手比木偶的手高。怎样让两只手对上？'),
      options: [pair('Speed up the beat', '加快节拍'), pair('Change the robot’s costume', '给机器人换装'), pair('Raise the puppet’s hand', '抬高木偶的手')],
      answer: 2, explain: pair('Pose matching compares the positions of selected joints.', '舞姿匹配会比较指定关节的位置。')
    },
    {
      q: pair('A panel blocks the wrist in one view. What could help?', '一块挡板遮住了手腕。怎样才可能看清？'),
      options: [pair('A camera from another angle', '换个角度拍摄'), pair('A longer video from the same blocked angle', '从被挡住的角度拍得更久'), pair('A brighter costume for the avatar', '给虚拟角色换件亮色衣服')],
      answer: 0, explain: pair('The second camera may see what the first camera misses.', '第一个镜头看不到的部位，第二个镜头也许能拍到。')
    },
    {
      q: pair('A panda replays a robot’s take. What stays the same?', '熊猫回放了机器人的录制片段。什么保持不变？'),
      options: [pair('The size of the head', '头的大小'), pair('The order and timing of the moves', '动作的顺序和节奏'), pair('The character’s shape', '角色的外形')],
      answer: 1, explain: pair('The panda uses the same motion data. Its body has a different shape.', '熊猫用的是同一份动作数据。它的身体形状不同。')
    },
    {
      q: pair('How can a sports team use motion capture?', '运动队可以怎样使用动作捕捉？'),
      options: [pair('Choose jersey colors', '挑选队服颜色'), pair('Count the seats in a stadium', '数一数体育场有多少座位'), pair('Compare how an athlete lands after two jumps', '比较运动员两次跳跃的落地动作')],
      answer: 2, explain: pair('Joint positions over time reveal how an athlete moves.', '关节位置随时间的变化，可以帮助分析运动员的动作。')
    },
    {
      q: pair('What goes into a recorded take in this studio?', '这个实验室的录制片段里存着什么？'),
      options: [pair('Joint positions and their timing', '关节的位置和记录时间'), pair('Camera video and microphone audio', '摄像头视频和麦克风录音'), pair('Photographs of the dancer’s face', '舞者的脸部照片')],
      answer: 0, explain: pair('The take stays in this page’s memory. Clear it or leave to erase it.', '这段动作只留在本页内存里。清除录制或离开本页，就会清空。')
    },
    {
      q: pair('How does the phone camera demo get its joint points?', '手机摄像头模式怎样得到关节点？'),
      options: [pair('It needs reflective markers on the dancer', '必须在舞者身上贴反光标记'), pair('It estimates them from image pixels', '根据画面中的像素估计位置'), pair('It listens for the beat', '听音乐的节拍')],
      answer: 1, explain: pair('Pose estimation uses image pixels to guess where body points are.', '姿态估计根据图像里的像素，推测身体各点的位置。')
    },
  ];
  const bilingual = texts => texts.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  const languageLabel = pair('Lesson language', '课程语言');
  const voiceLabel = pair('Read-aloud voice', '朗读声音');
  const enrichment = pair('Enrichment · Dance and computing', '课外拓展 · 舞蹈与信息科技');
  const substitute = (label, values) => Object.fromEntries(Object.entries(label)
    .map(([lang, text]) => [lang, text.replace(/\{(\w+)\}/g, (_, key) => values[key])]));
  Lab.registerPool(() => {
    const ui = Lab.UI;
    const questions = quiz.flatMap(({q, options, answer, explain}) => [
      q, ...options, explain,
      pair(ui.wrong.en + options[answer].en, ui.wrong.zh + options[answer].zh),
    ]);
    const counts = quiz.map((_, i) => substitute(ui.q, {n: i + 1, t: quiz.length}));
    const scores = Array.from({length: quiz.length + 1}, (_, s) => substitute(ui.done, {s, t: quiz.length}));
    return bilingual([...questions, ...counts, ...scores, ui.right, ui.again, ui.nextQ]);
  });

  Lab.readAll(() => {
    const textPairs = [...Object.values(wristCopy), languageLabel, voiceLabel, Lab.UI.theme, enrichment,
      ...Array.from({length: 11}, (_, i) => percent(i * 10)),
      ...Array.from({length: 7}, (_, i) => distance(1 + i * .5))];
    // Include collapsed notes and the controls of all three studio activities.
    document.querySelectorAll('[data-zh], [data-zh-html], [data-alt-zh], [data-nav-zh]').forEach(node => {
      if (node.closest('[data-noread]')) return;
      if (node.dataset.en) textPairs.push(pair(node.dataset.en.trim(), node.dataset.zh));
      if (node.dataset.enHtml) {
        const plain = html => {
          const span = document.createElement('span');
          span.innerHTML = html;
          return span.textContent.trim();
        };
        textPairs.push(pair(plain(node.dataset.enHtml), plain(node.dataset.zhHtml)));
      }
      if (node.dataset.altEn) textPairs.push(pair(node.dataset.altEn, node.dataset.altZh));
      if (node.dataset.nav) textPairs.push(pair(node.dataset.nav, node.dataset.navZh));
    });
    return bilingual(textPairs);
  });
  Lab.ready(() => {
    for (const [id, input, draw] of [['vision', 'vision-angle', drawVision], ['depth-view', 'depth-distance', drawDepth]]) {
      $(input).addEventListener('input', draw);
      if (window.ResizeObserver) new ResizeObserver(draw).observe($(id));
      else window.addEventListener('resize', draw);
    }
    const quizHost = $('quiz');
    Lab.quiz(quizHost, quiz, {count: quiz.length});
    const question = quizHost.querySelector('.qtext');
    question.tabIndex = -1;
    quizHost.querySelector('.feedback').setAttribute('role', 'status');
    quizHost.querySelector('.explain').id = 'md-quiz-explanation';
    quizHost.querySelector('.qnext').setAttribute('aria-describedby', 'md-quiz-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizHost.querySelector('.qnext').focus({preventScroll: true});
      if (event.target.closest('.qnext')) question.focus();
    });
    Lab.onLang(() => {
      drawVision();
      drawDepth();
      const footerNote = document.querySelector('.lab-footer > p');
      if (footerNote) footerNote.textContent = Lab.L(enrichment);
      const language = document.querySelector('.lab-lang');
      if (language) {
        language.setAttribute('role', 'group');
        language.setAttribute('aria-label', Lab.L(languageLabel));
        language.querySelectorAll('button').forEach(button => {
          button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
        });
      }
      for (const [selector, label] of [['.lab-voice', voiceLabel], ['.lab-theme', Lab.UI.theme]]) {
        const button = document.querySelector(selector);
        if (button) {
          button.title = Lab.L(label);
          button.setAttribute('aria-label', button.title);
        }
      }
      document.querySelectorAll('[data-alt-zh]').forEach(node => {
        node.alt = Lab.L({en: node.dataset.altEn, zh: node.dataset.altZh});
      });
      document.querySelectorAll('[data-related]').forEach(link => {
        link.href = link.getAttribute('href').split('?')[0] + '?lang=' + Lab.lang;
      });
    });
  });
})();
