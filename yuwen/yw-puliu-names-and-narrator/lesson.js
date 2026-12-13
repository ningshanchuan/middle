(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const { $, $$, L } = Lab;
  const passageURL = 'https://rwrx.org/t-q9-puliu/';
  const text = {
    family: B('Family role', '亲属称谓'),
    nickname: B('Nickname', '绰号'),
    personal: B('Personal name', '姓名'),
    reported: B('Narrator reports local usage', '叙述者转述当地人的叫法'),
    observed: B('Narrator describes an action', '叙述者写人物的动作'),
    inner: B('Narrator follows the boy’s experience', '叙述者贴近何满子的感受'),
    pause: B('Pause scene', '暂停场景'),
    resume: B('Resume scene', '继续播放'),
    listen: B('Read the scene summary', '朗读情节概述'),
    noAudio: B('Read-aloud is unavailable. You can still read the note above.', '暂时无法朗读。你可以阅读上面的札记。'),
    formVoice: B('Who uses the name', '谁这样称呼'),
    action: B('Action to cite', '可引用的动作'),
    inference: B('What the action suggests', '动作写出了什么'),
    draft: B('Your sentence', '写下你的句子'),
    draftHint: B('Use the name and the action in one or two sentences.', '用一两句话，把称谓和动作写进去。'),
    noteReset: B('Example evidence restored.', '已恢复示例证据。'),
    photoAlt: B('Three people lean forward as they haul a boat from the bank.', '三名纤夫在岸边向前倾身拉船。'),
    photoMissing: B('The photo could not load. Open the archive record below.', '照片暂时无法加载。可打开下方的馆藏记录。'),
    textbook: B('Grade 9 Chinese, revised Volume 1 (Unit 4) and earlier Volume 2 (Unit 2).', '统编语文九上（修订版，第四单元）和九下（原版，第二单元）。')
  };

  const cast = {
    granny: {
      select: B('Select He Manzi’s grandmother', '选择何满子的奶奶'),
      forms: [
        { type: text.family, label: B('He Manzi’s grandmother', '何满子的奶奶'),
          clue: B('The narrator introduces her through her relationship to the boy.', '叙述者先交代她和何满子的亲属关系。') },
        { type: text.nickname, label: B('Granny Yizhangqing', '一丈青大娘'),
          clue: B('The narrator says people call her this. Hu Sanniang has the same nickname in Water Margin.', '叙述者说人人都这样称呼她。“一丈青”借用了《水浒传》中扈三娘的绰号。') }
      ],
      firstSource: 7,
      sources: [
        { n: 6, kind: text.reported, title: B('Her nickname', '奶奶的绰号'),
          summary: B('People call He Manzi’s grandmother Granny Yizhangqing. The narrator describes her height and strong voice.', '村里人都叫她一丈青大娘。叙述者随后写她个子高、嗓门亮。'),
          note: B('This is the narrator’s report of local usage. The passage gives no single person who first used the nickname.', '这句话交代了大家的叫法。文中没有点明谁最早起了这个绰号。') },
        { n: 7, kind: text.observed, title: B('On the bank', '河岸上'),
          summary: B('Granny calls out to the boat haulers. She rushes down the bank to block their way.', '大娘喝止拉船的纤夫，又冲下河坡拦住他们。'),
          note: B('Her move gives the reader an example of her boldness. Paragraph 6 supplies the nickname.', '她当面拦人的动作写出了她的胆量。绰号在第6段交代。') },
        { n: 9, kind: text.observed, title: B('A patchwork coat', '缝百家衣'),
          summary: B('She asks at homes along the canal for scraps of cloth. She sews her grandson a patchwork coat.', '她沿河挨家讨布头儿，给孙子缝了一件百家衣。'),
          note: B('The work she puts into the coat shows her care for her grandson.', '她费心缝这件衣服，可见她疼爱孙子。') }
      ]
    },
    grandpa: {
      select: B('Select He Manzi’s grandfather', '选择何满子的爷爷'),
      forms: [
        { type: text.family, label: B('He Manzi’s grandfather', '何满子的爷爷'),
          clue: B('The narrator introduces him as the boy’s grandfather. His formal name is unknown.', '叙述者介绍他是何满子的爷爷。他的正式姓名已经无从查考。') },
        { type: text.nickname, label: B('He Daxuewen', '何大学问'),
          clue: B('People call him He the Learned with a mix of teasing and respect.', '人们称他为何大学问，既有打趣，也有敬意。') }
      ],
      firstSource: 19,
      sources: [
        { n: 15, kind: text.reported, title: B('His formal name', '爷爷的姓名'),
          summary: B('The narrator says Grandpa’s formal name is unknown. His nickname is well known along the North Canal.', '叙述者说爷爷的正式姓名无从查考。他的绰号在北运河两岸却很响亮。'),
          note: B('The next paragraph gives the nickname He Daxuewen.', '下一段交代了他的绰号“何大学问”。') },
        { n: 19, kind: text.reported, title: B('The village nickname', '村里的叫法'),
          summary: B('Grandpa has traveled widely. He borrows money for a feast, then entertains his friends with stories.', '爷爷走过许多地方。他借钱摆酒席，给朋友们讲热闹的故事。'),
          note: B('The nickname reflects his wide experience and his taste for lavish gatherings.', '爷爷见多识广，也爱摆排场。两点都和绰号的来由有关。') },
        { n: 20, kind: text.observed, title: B('A book of songs', '揣着唱本'),
          summary: B('After getting the nickname, Grandpa carries a book of songs. He asks for help with unfamiliar characters.', '有了绰号后，爷爷随身带着唱本。遇到生字，他就向人请教。'),
          note: B('He starts studying in earnest after people give him the nickname.', '得了这个绰号后，他开始认真学字。') }
      ]
    },
    boy: {
      select: B('Select He Manzi', '选择何满子'),
      forms: [
        { type: text.personal, label: B('He Manzi', '何满子'),
          clue: B('He Manzi is the boy’s name in the excerpt. He is six when the story opens.', '何满子是课文中这个孩子的姓名。故事开头，他六岁。') },
        { type: text.family, label: B('The grandson', '孙子'),
          clue: B('The narrator uses this family role when describing Grandpa helping the boy learn.', '叙述者写爷爷教何满子读唱本时，用了“孙子”这个称呼。') }
      ],
      firstSource: 23,
      sources: [
        { n: 22, kind: text.observed, title: B('Reading songbooks', '读唱本'),
          summary: B('Grandpa teaches his grandson from his songbooks. He Manzi reads through one in a few days.', '爷爷用唱本教孙子念书。何满子几天就能念完一册。'),
          note: B('The narrator compares the eager reader to a silkworm eating mulberry leaves.', '叙述者把他急着读唱本的样子比作春蚕吃桑叶。') },
        { n: 23, kind: text.inner, title: B('Under the grape arbor', '葡萄架下念书'),
          summary: B('During a lesson, He Manzi hears the haulers singing. He wants to go outside and see the boat.', '念书时，何满子听见过路纤夫的歌声，想跑出去看船。'),
          note: B('The narrator shares what the boy hears and wants. The story uses third person.', '叙述者写出孩子听见了什么、想做什么。这里用的是第三人称。') },
        { n: 24, kind: text.observed, title: B('Out before dawn', '天未亮就出门'),
          summary: B('After Grandpa leaves to drive horses, He Manzi slips out before dawn to avoid his lesson.', '爷爷出门赶马后，何满子天不亮就溜出门，躲开了功课。'),
          note: B('In paragraph 22 he reads a songbook eagerly. Here he avoids the lesson under the arbor.', '第22段写他读唱本读得起劲。这里写他躲开葡萄架下的功课。') }
      ]
    }
  };

  const viewpoints = {
    outside: {
      line: B('He Manzi sits at a low table and reads aloud. Singing comes from the river.', '何满子坐在小桌前念书。河上传来了歌声。'),
      note: B('This version gives details a bystander could see or hear.', '这种写法只交代旁人能看到或听到的事。')
    },
    boy: {
      line: B('He Manzi hears the boat haulers singing. He wants to run out and see the boat.', '何满子听见拉船人的歌声，心里想着跑出去看船。'),
      note: B('In this paraphrase, we follow what He Manzi hears and what he wants to do.', '这段转述保留了何满子的所闻和所想。')
    }
  };

  const notebook = [
    { person: 'granny', voice: B('The villagers use the nickname Granny Yizhangqing.', '村里人称她为一丈青大娘。'),
      choices: [
        { n: 7, idea: B('Her boldness fits the nickname borrowed from Hu Sanniang.', '拦住纤夫的胆量，让人想起扈三娘。') },
        { n: 9, idea: B('Sewing the coat shows how much care she takes with her grandson.', '缝百家衣写出了她对孙子的疼爱。') }
      ]
    },
    { person: 'grandpa', voice: B('People call him He Daxuewen. They tease him and show their respect.', '人们叫他何大学问，既有打趣，也有敬意。'),
      choices: [
        { n: 19, idea: B('The stories show why the nickname carries both admiration and teasing.', '他见多识广，又喜欢摆排场，所以绰号里有敬意，也有玩笑。') },
        { n: 20, idea: B('Asking about unfamiliar characters shows what Grandpa does after earning the nickname.', '他得了绰号后向人请教生字，可见他确实想学。') }
      ]
    }
  ];

  const questions = [
    {
      q: B('Which form is the boy’s personal name?', '哪一项是孩子的姓名？'),
      options: [B('He Manzi', '何满子'), B('Granny Yizhangqing', '一丈青大娘'), B('He Daxuewen', '何大学问'), B('The grandson', '孙子')],
      answer: 0,
      explain: B('He Manzi names the boy. Grandson tells how he is related to someone else.', '“何满子”是姓名。“孙子”说明的是亲属关系。')
    },
    {
      q: B('How do we learn who calls her Granny Yizhangqing?', '课文怎样交代谁叫她“一丈青大娘”？'),
      options: [B('The narrator reports that people call her that.', '叙述者说人人都这样叫她。'), B('A boat hauler invents the name in dialogue.', '一个纤夫当面给她起了这个绰号。'), B('Grandpa reads her formal name aloud.', '爷爷念出了她的正式姓名。'), B('She introduces herself to He Manzi.', '她向何满子介绍自己。')],
      answer: 0,
      explain: B('Paragraph 6 reports a nickname in common use. It gives no single speaker who coins it.', '第6段说这是大家常用的称呼，没有写谁最早起了这个绰号。')
    },
    {
      q: B('Which action best connects Granny with Hu Sanniang?', '哪个动作最容易让人把大娘和扈三娘联系起来？'),
      options: [B('She rushes down the slope and blocks the haulers.', '她冲下河坡拦住纤夫。'), B('She sews a coat for her grandson.', '她给孙子缝百家衣。'), B('Grandpa carries a songbook.', '爷爷带着唱本。'), B('He Manzi hears a song.', '何满子听见歌声。')],
      answer: 0,
      explain: B('Hu Sanniang is a skilled fighter in Water Margin. Granny shows boldness as she confronts the haulers.', '扈三娘是《水浒传》中武艺高强的人物。大娘拦纤夫的动作写出了她的胆量。')
    },
    {
      q: B('What does Granny’s patchwork coat add to her portrait?', '缝百家衣的情节补充了大娘的哪一面？'),
      options: [B('She puts time and care into helping her grandson.', '她疼爱孙子，肯为他花工夫。'), B('She chooses a new nickname for her grandson.', '她给孙子换了个绰号。'), B('She learns to read from a traveler.', '她跟过路人学认字。'), B('She remembers what the haulers called her.', '她记住了纤夫对她的称呼。')],
      answer: 0,
      explain: B('She goes from home to home for pieces of cloth, then does the sewing herself.', '她沿河挨家讨布头儿，又亲手为孙子缝衣。')
    },
    {
      q: B('What is the village’s tone when giving Grandpa his nickname?', '村里人给爷爷起绰号时是什么口气？'),
      options: [B('Partly teasing and partly respectful.', '有打趣，也有敬意。'), B('Formal and distant.', '客气而疏远。'), B('Purely angry.', '满是怒气。'), B('Full of fear.', '充满惧怕。')],
      answer: 0,
      explain: B('Grandpa has seen a lot and tells lively stories. He also likes to show off.', '爷爷见多识广，故事讲得热闹，也爱摆排场。')
    },
    {
      q: B('Which clue places us close to He Manzi’s point of view?', '哪条线索让叙述贴近了何满子的视角？'),
      options: [B('He hears singing and wants to run outside.', '他听见纤歌，就想跑出去。'), B('Grandpa’s formal name is unknown.', '爷爷的正式姓名无从查考。'), B('The village gives Grandpa a nickname.', '村里人给爷爷起绰号。'), B('A lantern slide was made in 1895.', '有一张幻灯片拍于1895年。')],
      answer: 0,
      explain: B('The narrator shares what the boy hears and wants during the lesson.', '这几句写了孩子念书时听到的声音和心里想做的事。')
    },
    {
      q: B('Which detail shows what Grandpa does after getting his nickname?', '哪个细节写出了爷爷得了绰号后的变化？'),
      options: [B('He asks people to explain unfamiliar characters.', '他遇到生字就向人请教。'), B('He is given a formal name at school.', '他在学堂里有了正式姓名。'), B('He sees a sailboat pass Granny.', '他看见帆船从大娘身边经过。'), B('He stops telling stories because the village asks him to.', '村里人劝他别讲故事，他就不讲了。')],
      answer: 0,
      explain: B('Paragraph 20 shows him carrying a songbook and putting effort into reading.', '第20段写他随身带着唱本，开始认真学字。')
    },
    {
      q: B('What can the 1895 image help us understand?', '1895年的老照片能帮助我们了解什么？'),
      options: [B('How boat haulers leaned forward as they pulled.', '纤夫拉船时怎样向前倾身。'), B('What Granny actually looked like.', '一丈青大娘的真实长相。'), B('The exact words spoken in paragraph 7.', '第7段人物所说的原话。'), B('What was going through He Manzi’s mind.', '何满子当时在想什么。')],
      answer: 0,
      explain: B('The photograph shows canal work. The novel gives us the fictional characters’ words and thoughts.', '照片记录了拉纤的情景。小说中人物的语言和想法要从课文里读。')
    }
  ];

  const paragraphLabel = n => B(`Paragraph ${n} ↗`, `原文第${n}段 ↗`);
  const paragraphURL = n => `${passageURL}#p-${String(n).padStart(3, '0')}`;
  const sourceButtonLabel = ({ n, title }) => B(`${n} · ${title.en}`, `${n} · ${title.zh}`);
  const put = (el, pair) => {
    const value = L(pair);
    if (el.dataset.rendered !== value || !el.hasChildNodes()) {
      el.textContent = value;
      el.dataset.rendered = value;
    }
  };
  const findSource = (person, n) => cast[person].sources.find(source => source.n === n);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('#canal-stage');
  const pauseButton = $('#pause-scene');
  const formButtons = $$('[data-form]');
  const personButtons = $$('[data-person-button]');
  const sourceButtons = $('#source-buttons');
  const defaultScene = () => ({ person: 'granny', form: 1, source: cast.granny.firstSource });
  let selection = defaultScene();
  let playing = true;
  const formsByPerson = { granny: 1, grandpa: 1, boy: 0 };

  function syncMotion() {
    stage.classList.toggle('paused', !playing || reduced.matches || document.hidden);
    pauseButton.hidden = reduced.matches;
    put(pauseButton, playing ? text.pause : text.resume);
  }

  function renderSource() {
    const source = findSource(selection.person, selection.source);
    $$('button', sourceButtons).forEach(button => {
      button.setAttribute('aria-pressed', String(+button.dataset.source === source.n));
    });
    put($('#passage-kind'), source.kind);
    put($('#passage-summary'), source.summary);
    put($('#passage-note'), source.note);
    const link = $('#paragraph-link');
    link.href = paragraphURL(source.n);
    put(link, paragraphLabel(source.n));
  }

  function renderForm() {
    const person = cast[selection.person];
    const current = person.forms[selection.form];
    formButtons.forEach((button, index) => {
      put(button, person.forms[index].type);
      button.setAttribute('aria-pressed', String(index === selection.form));
    });
    put($('#stage-name'), current.label);
    put($('#person-name'), current.label);
    put($('#name-clue'), current.clue);
  }

  function renderScene() {
    stage.dataset.person = selection.person;
    personButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.personButton === selection.person));
      if (button.classList.contains('stage-person')) {
        button.setAttribute('aria-label', L(cast[button.dataset.personButton].select));
      }
    });
    const passages = cast[selection.person].sources;
    passages.forEach((source, index) => {
      let button = sourceButtons.children[index];
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-controls', 'source-passage');
        sourceButtons.append(button);
      }
      button.dataset.source = source.n;
      put(button, sourceButtonLabel(source));
    });
    renderForm();
    renderSource();
  }

  function restartScene(play) {
    selection = defaultScene();
    playing = play;
    stage.getAnimations({ subtree: true }).forEach(animation => {
      if (animation.animationName?.startsWith('canal-')) animation.currentTime = 0;
    });
    renderScene();
    syncMotion();
  }

  function installScene() {
    const listenStatus = $('#listen-status');
    $('.scene-skip').addEventListener('click', event => {
      event.preventDefault();
      $('#first-character').focus();
    });
    let readingRequest = 0;
    let readingPassage = false;
    const clearListenStatus = () => {
      readingRequest++;
      if (readingPassage) {
        readingPassage = false;
        Lab.stopSpeech();
      }
      listenStatus.textContent = '';
    };
    personButtons.forEach(button => button.addEventListener('click', () => {
      const person = button.dataset.personButton;
      if (person === selection.person) return;
      clearListenStatus();
      selection = { person, form: formsByPerson[person], source: cast[person].firstSource };
      renderScene();
    }));
    formButtons.forEach((button, index) => button.addEventListener('click', () => {
      selection.form = index;
      renderForm();
    }));
    sourceButtons.addEventListener('click', event => {
      const button = event.target.closest('button[data-source]');
      if (!button) return;
      clearListenStatus();
      selection.source = +button.dataset.source;
      renderSource();
    });
    const listen = document.createElement('button');
    listen.type = 'button';
    listen.className = 'listen-passage';
    listenStatus.before(listen);
    listen.addEventListener('click', () => {
      clearListenStatus();
      const request = readingRequest;
      const source = findSource(selection.person, selection.source);
      const unavailable = () => {
        if (request !== readingRequest) return;
        readingPassage = false;
        listenStatus.textContent = L(text.noAudio);
      };
      if (!window.speechSynthesis && !Lab.recordingUrl(L(source.summary))) {
        unavailable();
        return;
      }
      readingPassage = true;
      const reading = Lab.speak(L(source.summary), {
        onend: success => {
          if (request !== readingRequest) return;
          readingPassage = false;
          if (!success && !Lab.voices(Lab.lang).length) unavailable();
        }
      });
      if (!reading) unavailable();
    });
    pauseButton.addEventListener('click', () => { playing = !playing; syncMotion(); });
    $('#reset-scene').addEventListener('click', () => { clearListenStatus(); restartScene(false); });
    $('#replay-scene').addEventListener('click', () => { clearListenStatus(); restartScene(true); });
    reduced.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncMotion);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => stage.classList.toggle('offstage', !entry.isIntersecting)).observe(stage);
    }
    Lab.onLang(() => {
      renderScene();
      syncMotion();
      put(listen, text.listen);
      if (listenStatus.textContent) listenStatus.textContent = L(text.noAudio);
    });
  }

  function installViewpoint() {
    const illustration = $('#view-illustration');
    const buttons = $$('[data-view-button]');
    const render = () => {
      const view = illustration.dataset.view;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.viewButton === view)));
      put($('#view-line'), viewpoints[view].line);
      put($('#view-note'), viewpoints[view].note);
    };
    buttons.forEach(button => button.addEventListener('click', () => {
      illustration.dataset.view = button.dataset.viewButton;
      render();
    }));
    Lab.onLang(render);
  }

  function installPhoto() {
    const photo = $('#archive-image');
    const guides = $('#photo-guides');
    const toggle = $('#photo-toggle');
    const photoMissing = () => {
      toggle.disabled = true;
      toggle.setAttribute('aria-pressed', 'false');
      guides.setAttribute('hidden', '');
      photo.alt = L(text.photoMissing);
    };
    photo.addEventListener('error', photoMissing);
    if (photo.complete && !photo.naturalWidth) photoMissing();
    toggle.addEventListener('click', () => {
      const show = toggle.getAttribute('aria-pressed') === 'false';
      guides.toggleAttribute('hidden', !show);
      toggle.setAttribute('aria-pressed', String(show));
    });
    Lab.onLang(() => { photo.alt = L(toggle.disabled ? text.photoMissing : text.photoAlt); });
  }

  function installNotebook() {
    const message = $('#note-message');
    const notes = notebook.map(({ person, voice, choices }, index) => {
      const article = document.createElement('article');
      article.className = 'note-card card';
      article.innerHTML = `
        <h3></h3>
        <p class="passage-kind note-voice-key"></p><p class="note-voice"></p>
        <label for="action-${index}"></label><select id="action-${index}"></select>
        <div aria-live="polite" aria-atomic="true">
          <p class="note-action"></p><p><a class="note-link" target="_blank" rel="noopener"></a></p>
          <p class="passage-kind note-idea-key"></p><p class="note-idea"></p>
        </div>
        <label for="draft-${index}"></label><textarea id="draft-${index}" rows="3" maxlength="400" data-read-live></textarea>`;
      $('#notebook-grid').append(article);
      const select = $('select', article);
      const draft = $('textarea', article);
      const renderEvidence = () => {
        const { n, idea } = choices[select.selectedIndex];
        put($('.note-action', article), findSource(person, n).summary);
        const link = $('.note-link', article);
        link.href = paragraphURL(n);
        put(link, paragraphLabel(n));
        put($('.note-idea', article), idea);
      };
      choices.forEach(() => select.add(new Option()));
      select.addEventListener('change', () => {
        message.textContent = '';
        renderEvidence();
      });
      draft.addEventListener('input', () => { message.textContent = ''; });
      Lab.onLang(() => {
        put($('h3', article), cast[person].forms[1].label);
        put($('.note-voice-key', article), text.formVoice);
        put($('.note-voice', article), voice);
        put(select.labels[0], text.action);
        put(draft.labels[0], text.draft);
        draft.placeholder = L(text.draftHint);
        choices.forEach(({ n }, i) => put(select.options[i], sourceButtonLabel(findSource(person, n))));
        put($('.note-idea-key', article), text.inference);
        renderEvidence();
      });
      return { select, renderEvidence };
    });
    $('#reset-notes').addEventListener('click', () => {
      notes.forEach(({ select, renderEvidence }) => {
        select.selectedIndex = 0;
        renderEvidence();
      });
      put(message, text.noteReset);
    });
    Lab.onLang(() => { if (message.textContent) put(message, text.noteReset); });
  }

  function installQuiz() {
    const quiz = $('#quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const question = $('.qtext', quiz);
    question.tabIndex = -1;
    const feedback = $('.feedback', quiz);
    const explanation = $('.explain', quiz);
    const result = document.createElement('div');
    result.setAttribute('role', 'status');
    result.setAttribute('aria-atomic', 'true');
    feedback.before(result);
    result.append(feedback, explanation);
    const next = $('.qnext', quiz);
    quiz.addEventListener('click', event => {
      if (event.target === next) question.focus();
      else if (event.target.closest('.opt')) next.focus({ preventScroll: true });
    });
  }

  function localizeShell() {
    const footer = $('.lab-footer');
    const standard = $(':scope > p', footer);
    const heading = $('.hero h1');
    const title = B(heading.dataset.en, heading.dataset.zh);
    let crumbTitle;
    if (!Lab.topic) {
      // The catalog filters unpublished topics out of the shared breadcrumb.
      const crumb = $('.lab-nav .crumb');
      const entry = document.createElement('span');
      entry.className = 't';
      crumbTitle = document.createElement('span');
      entry.append('/ ', crumbTitle);
      crumb.append(entry);
      const all = document.createElement('a');
      all.href = '../index.html#yuwen';
      all.dataset.labLink = '';
      all.dataset.zh = '全部语文主题';
      all.textContent = 'All Chinese Language Arts topics';
      standard.before(all);
      Lab.translate(footer);
    }
    Lab.onLang(() => {
      if (crumbTitle) {
        put(crumbTitle, title);
        document.title = L(title) + ' · ' + L(Lab.UI.home);
      }
      put(standard, text.textbook);
    });
  }

  function registerReadAloud() {
    const rows = pairs => pairs.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
    const scenePairs = Object.values(cast).flatMap(({ forms, sources }) => [
      ...forms.flatMap(form => [form.type, form.label, form.clue]),
      ...sources.flatMap(source => [
        sourceButtonLabel(source), paragraphLabel(source.n), source.kind, source.summary, source.note
      ])
    ]);
    const notePairs = notebook.flatMap(({ voice, choices }) => [voice, ...choices.map(choice => choice.idea)]);
    const staticPairs = $$('.scene-skip, header.hero [data-zh], main [data-zh], .lab-footer [data-zh], .lab-nav [data-zh]')
      .map(el => B(el.dataset.en ?? el.textContent, el.dataset.zh));
    const accessibleNames = Object.values(cast).map(person => person.select);
    const viewPairs = Object.values(viewpoints).flatMap(view => [view.line, view.note]);
    Lab.readAll(() => rows([
      ...Object.values(text), ...scenePairs, ...notePairs, ...viewPairs, ...accessibleNames, ...staticPairs
    ]));
    Lab.readAll(() => rows([Lab.UI.right, Lab.UI.nextQ, Lab.UI.again]));
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows([
        ...questions.flatMap(({ q, options, answer, explain }) => [
          q, ...options, explain,
          B(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
        ])
      ]));
    }
  }

  Lab.ready(() => {
    installScene();
    installViewpoint();
    installPhoto();
    installNotebook();
    installQuiz();
    localizeShell();
    registerReadAloud();
  });
})();
