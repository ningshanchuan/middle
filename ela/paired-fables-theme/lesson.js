(() => {
  'use strict';
  const b = (en, zh) => ({ en, zh });
  const $ = (selector, root = document) => root.querySelector(selector);
  const makeButton = className => Object.assign(document.createElement('button'), { type:'button', className });
  const label = (node, text) => {
    const line = Lab.L(text);
    if (node.dataset.fableText === line) return;
    node.dataset.fableText = line;
    node.textContent = line;
  };
  const stories = [
    {
      id:'ant',
      title:b('The Ant and the Dove', '《蚂蚁和鸽子》'),
      caption:b('Follow the leaf downstream, then watch the dove lift off.', '先看叶子顺水漂流，再留意鸽子怎样飞走。'),
      start:1.12,
      scenes:[
        { name:b('Fall', '落水'), line:b('An ant falls into a stream. It struggles to reach the bank.', '蚂蚁掉进小溪，怎么挣扎也够不到岸。') },
        { name:b('Rescue', '相救'), line:b('A dove drops a leaf. The ant climbs aboard and floats to shore.', '鸽子丢下一片叶子。蚂蚁爬上去，漂到了岸边。'), pin:0 },
        { name:b('Danger', '遇险'), line:b('Later, the ant sees a man take aim at the dove with a stone.', '后来，蚂蚁看见有人举起石头，瞄准了鸽子。') },
        { name:b('Escape', '脱险'), line:b('The ant stings the man’s heel. His stone misses, and the dove flies away.', '蚂蚁蜇了那人的脚后跟。石头扔偏了，鸽子飞走了。'), pin:1 }
      ],
      rails:[
        [
          { name:b('The leaf', '丢下叶子'), line:b('The dove drops a leaf beside the ant.', '鸽子把叶子丢到蚂蚁身旁。') },
          { name:b('A way to shore', '漂到岸边'), line:b('The ant reaches shore on the leaf the dove dropped.', '蚂蚁乘着鸽子丢下的叶子漂到岸边。') }
        ],
        [
          { name:b('The sting', '蜇中脚后跟'), line:b('The ant stings the man’s heel and makes him miss.', '蚂蚁蜇了那人的脚后跟，让他扔偏了石头。') },
          { name:b('The escape', '鸽子脱险'), line:b('The ant helps the dove escape by making the man miss.', '蚂蚁让那人扔偏了石头，鸽子得以飞走。') }
        ]
      ],
      connect:b('Later, ', '后来，')
    },
    {
      id:'wolf',
      title:b('The Wolf and the Crane', '《狼和鹤》'),
      caption:b('Watch the crane straighten up as the wolf starts to leave.', '留意狼转身时，鹤怎样直起脖子等他。'),
      start:2.72,
      scenes:[
        { name:b('Trouble', '遇险'), line:b('A bone sticks in a wolf’s throat. He hurries to find the crane.', '一根骨头卡住了狼的喉咙。狼赶紧去找鹤。') },
        { name:b('Promise', '许诺'), line:b('The wolf promises a big reward if the crane pulls out the bone.', '狼许诺，只要鹤把骨头取出来，就给她丰厚的报酬。') },
        { name:b('Help', '相助'), line:b('The crane pulls the bone out. She waits for the promised reward.', '鹤取出了骨头，等着狼兑现承诺。'), pin:0 },
        { name:b('Refusal', '食言'), line:b('The crane asks for her reward. The wolf says letting her go is reward enough.', '鹤开口讨报酬。狼说，肯放她走就算报酬了。'), pin:1 }
      ],
      rails:[
        [
          { name:b('The bone', '取出骨头'), line:b('The crane pulls the bone out of the wolf’s throat.', '鹤把狼喉咙里的骨头取了出来。') },
          { name:b('The promise', '答应报酬后相助'), line:b('The crane helps after the wolf promises a reward.', '狼答应给报酬，鹤这才出手帮忙。') }
        ],
        [
          { name:b('The wolf’s excuse', '狼的借口'), line:b('The wolf claims that letting the crane go is reward enough.', '狼声称，肯放鹤走就算给了报酬。') },
          { name:b('No reward', '狼不给报酬'), line:b('The wolf starts to leave without paying the crane.', '狼没给鹤报酬，就转身要走。') }
        ]
      ],
      connect:b('But ', '可是，')
    }
  ];

  const ui = {
    play:b('Play', '播放'),
    pause:b('Pause', '暂停'),
    replay:b('Replay', '重播'),
    nextScene:b('Next scene', '下一幕'),
    firstScene:b('First scene', '回到第一幕'),
    listen:b('Listen', '朗读'),
    hearScene:b('Listen to this scene', '朗读这一幕'),
    hearDetail:b('Listen to this detail', '朗读这条细节'),
    path:b('Story progress', '故事进度'),
    pin:b('Pin to board', '钉到证据板'),
    pinned:b('Pinned to board', '已钉到证据板'),
    saved:[b('The act of help is pinned to the evidence board.', '已把相助的细节钉到证据板。'), b('The response is pinned to the evidence board.', '已把回应的细节钉到证据板。')],
    slots:[b('First · the act of help', '起因 · 出手相助'), b('Later · the response', '后来 · 受助者的回应')],
    opening:b('Both fables show how a character responds after receiving help.', '两则寓言都写了角色受助后的回应。'),
    modelAdded:b('The model was added to your draft.', '已把示例加入草稿。'),
    voiceNotice:b('Read-aloud was interrupted. Try again or choose a voice in the sound menu.', '朗读已中断。可以重试，也可以在声音菜单中选择朗读声音。'),
    voiceMenu:b('Read-aloud voice', '朗读声音')
  };
  const lenses = [
    {
      name:b('Returning a kindness', '怎样回报善意'),
      theme:b('Someone who gets help may choose to help in return.', '受过别人帮助的人也可能主动帮对方。'),
      close:b('The ant returns a kindness without being asked. The wolf’s refusal shows that kindness does not guarantee a return.', '蚂蚁主动报恩，狼却拒绝兑现承诺。善意可以带来善意，但并非每次都会得到回报。')
    },
    {
      name:b('Trusting a promise', '怎样看待承诺'),
      theme:b('Actions show whether someone deserves our trust.', '一个人是否值得信任，要看他怎么做。'),
      close:b('The ant helps the dove escape. The wolf refuses to pay the reward he promised. Their actions show who can be trusted.', '蚂蚁帮鸽子脱险。狼答应给鹤报酬，后来却不肯给。看他们怎么做，就知道谁靠得住。')
    }
  ];
  const editions = [
    { name:b('Animation · leaf', '动画版 · 叶子'), line:b('In the MagicBox animation, the ant climbs onto a leaf.', '在 MagicBox 动画版里，蚂蚁爬上了一片叶子。') },
    { name:b('1919 book · straw', '1919 年版 · 草茎'), line:b('In the 1919 edition, the ant clings to a blade of straw.', '在 1919 年出版的书中，蚂蚁紧紧抓住一根草茎。') }
  ];
  const questions = [
    {
      q:b('Which phrase names the shared topic of the fables?', '哪一项概括了两则寓言的共同话题？'),
      options:[b('Responding to help', '如何回应他人的帮助'), b('Life in a stream', '小溪里的生活'), b('Finding food', '寻找食物'), b('How birds fly', '鸟怎样飞行')],
      answer:0, explain:b('Both plots focus on what a character does after receiving help. A topic names that subject.', '两篇都写到角色受助后的表现。“如何回应他人的帮助”概括了它们谈论的内容。')
    },
    {
      q:b('Which statement gives a theme supported by the ant’s decision?', '哪句话是根据蚂蚁的选择读出的寓意？'),
      options:[b('Kindness can inspire another act of help.', '一次相助可以带来另一次相助。'), b('The ant and the dove live near water.', '蚂蚁和鸽子住在水边。'), b('The dove drops a leaf.', '鸽子丢下一片叶子。'), b('An act of help always earns a prize.', '帮助别人总能得到奖赏。')],
      answer:0, explain:b('After the dove saves the ant, the ant saves the dove. Together, the actions show how help can be returned.', '鸽子先救蚂蚁，蚂蚁后来又救鸽子。两次行动连在一起，就能看出善意可以得到回应。')
    },
    {
      q:b('Which detail shows the ant returning the dove’s help?', '哪个细节写出了蚂蚁对鸽子的回报？'),
      options:[b('The ant struggles in the stream.', '蚂蚁在溪水里挣扎。'), b('The dove drops a leaf into the stream.', '鸽子把叶子丢进溪水。'), b('The ant stings the man and makes him miss.', '蚂蚁蜇了那人，让他扔偏了石头。'), b('The wolf promises the crane a reward.', '狼许诺给鹤报酬。')],
      answer:2, explain:b('The sting makes the stone miss. That gives the dove time to fly away.', '蚂蚁这一蜇，让那人扔偏了石头，鸽子得以飞走。')
    },
    {
      q:b('Why does the wolf’s promise matter to the ending?', '狼先许诺，这对结尾有什么作用？'),
      options:[b('It tells the reader how the bone got stuck.', '交代骨头为什么会卡住。'), b('It sets up a reward that the wolf later refuses to give.', '先让读者期待狼给报酬，再写狼食言。'), b('It shows that the crane has already been paid.', '说明鹤已经拿到了报酬。'), b('It tells the reader where the crane lives.', '交代鹤住在哪里。')],
      answer:1, explain:b('Readers expect the crane to get the reward. When the wolf refuses to pay, his promise looks like a way to get her help.', '读者以为鹤会拿到报酬。狼拒绝兑现时，读者才看出，他许诺可能只是为了让鹤帮忙。')
    },
    {
      q:b('Which pair best supports a contrast in the characters’ responses?', '哪一组细节最能对比两个受助者的回应？'),
      options:[b('The ant floats, and the crane has a long bill.', '蚂蚁漂在水上，鹤有一张长嘴。'), b('The dove drops a leaf, and the crane removes a bone.', '鸽子丢下叶子，鹤取出骨头。'), b('The ant saves the dove, while the wolf withholds the reward.', '蚂蚁救了鸽子，而狼没有给鹤报酬。'), b('The ant falls in, and the wolf gets a bone stuck.', '蚂蚁落水，狼被骨头卡住。')],
      answer:2, explain:b('Each detail shows what the helped character does later. The ant saves its helper. The wolf breaks his word.', '这两处细节都写了受助者后来的做法。蚂蚁救了帮过自己的鸽子，狼却对鹤食言了。')
    },
    {
      q:b('Which sentence is an inference about the wolf?', '哪一句是根据情节对狼作出的推断？'),
      options:[b('A bone gets stuck in the wolf’s throat.', '一根骨头卡住了狼的喉咙。'), b('The wolf asks the crane to pull out the bone.', '狼请鹤把骨头取出来。'), b('Getting help matters more to the wolf than keeping his word.', '对狼来说，得到帮助比信守承诺更重要。'), b('The crane asks for her reward.', '鹤向狼讨报酬。')],
      answer:2, explain:b('The promise gets the crane to help. The wolf’s refusal suggests he cared more about the help than his promise.', '狼用许诺换来了鹤的帮助，事后却反悔。把这两处联系起来，可以推断狼更看重得到帮助。')
    },
    {
      q:b('You record “the ant grabs a blade of straw.” Which source fits the note?', '你的笔记写着“蚂蚁抓住一根草茎”。它对应哪个来源？'),
      options:[b('The Wolf and the Crane', '《狼和鹤》'), b('The MagicBox animation', 'MagicBox 动画版'), b('The 1919 edition of The Ant and the Dove', '1919 年书版《蚂蚁和鸽子》'), b('Tale of the Zhongshan Wolf', '《中山狼传》')],
      answer:2, explain:b('The 1919 book uses straw. The animation uses a leaf. Naming the source lets a reader check the detail.', '1919 年书版写的是草茎，动画用的是叶子。记下版本，读者就能核对细节。')
    },
    {
      q:b('In a new fable, a crow lends a fox a tool. Which detail would show the fox returning the kindness?', '在另一则寓言里，乌鸦借给狐狸一件工具。哪个细节能表现狐狸在回报乌鸦？'),
      options:[b('The fox puts the borrowed tool in a bag.', '狐狸把借来的工具装进袋里。'), b('Later, the fox offers to help fix the crow’s cart.', '后来，狐狸主动帮乌鸦修车。'), b('The crow keeps the tool in a shed.', '乌鸦把工具放在棚子里。'), b('The fox recognizes the tool.', '狐狸认出了这件工具。')],
      answer:1, explain:b('The loan is the crow’s act of help. The offer to fix the cart is the fox’s act of help in return.', '乌鸦先把工具借给狐狸。狐狸后来主动帮乌鸦修车，用行动回报了乌鸦。')
    }
  ];

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 4.25;
  const railChoices = stories.map(() => [1, 1]);
  const pins = stories.map(() => [false, false]);
  let lensIndex = 0, editionIndex = 0, frameId = 0, lastFrame = 0;
  let comparison = [];
  const drafts = { en:'', zh:'' };
  let draftLang = Lab.lang;
  let readingId = 0;

  function readLines(lines, after) {
    const id = ++readingId, lang = Lab.lang;
    const notice = $('#voice-notice');
    label(notice, '');
    after.after(notice);
    const next = index => {
      if (id !== readingId || lang !== Lab.lang || index >= lines.length) return;
      const failed = () => queueMicrotask(() => {
        if (id === readingId && lang === Lab.lang && !Lab.speechHalted() && !Lab.speaking()) label(notice, ui.voiceNotice);
      });
      let completed = false;
      Lab.speak(lines[index], { lang, onend: ok => {
        completed = true;
        if (ok) next(index + 1);
        else failed();
      } });
      if (!window.speechSynthesis) {
        Lab.whenSpoken(2500).then(() => { if (!completed) failed(); });
      }
    };
    next(0);
  }

  function modelDetail(story, first, last) {
    const early = story.rails[0][first].line, later = story.rails[1][last].line;
    return b(early.en + ' ' + story.connect.en + later.en[0].toLowerCase() + later.en.slice(1), early.zh + story.connect.zh + later.zh);
  }

  function createStory(story, index) {
    const card = document.createElement('article');
    card.className = 'story-card ' + story.id;
    card.innerHTML = `
      <figure class="story-picture">
        <canvas width="1120" height="576" aria-hidden="true"></canvas>
        <output class="scene-counter" data-noread aria-hidden="true"></output>
        <figcaption></figcaption>
      </figure>
      <div class="story-text">
        <h2></h2>
        <p class="scene-line"></p>
        <div class="story-tools">
          <button type="button" class="fable-button story-play"></button>
          <button type="button" class="fable-button story-listen" data-speak></button>
          <button type="button" class="fable-button story-pin"></button>
        </div>
      </div>
      <div class="scrub-box">
        <input type="range" min="0" max="${story.scenes.length * 100 - 1}" step="1" aria-describedby="${story.id}-scene">
        <div class="scene-tabs" role="group"></div>
      </div>
      <p class="pin-status" role="status"></p>`;
    $('#story-spread').append(card);
    const caption = $('figcaption', card), title = $('h2', card);
    const line = $('.scene-line', card), counter = $('.scene-counter', card);
    const canvas = $('canvas', card), range = $('input', card);
    const play = $('.story-play', card), listen = $('.story-listen', card), pin = $('.story-pin', card);
    const tabs = $('.scene-tabs', card);
    const pinStatus = $('.pin-status', card);
    const sceneStatus = document.createElement('span');
    sceneStatus.className = 'fable-sr';
    sceneStatus.setAttribute('role', 'status');
    card.append(sceneStatus);
    line.id = story.id + '-scene';
    const end = story.scenes.length - .001;
    let cursor = story.start, sceneIndex = -1, playing = !motion.matches, visible = false, shownPin = null;
    const current = () => story.scenes[Math.floor(cursor)];
    const buttons = story.scenes.map((scene, step) => {
      const button = makeButton('fable-button');
      button.onclick = () => seek(step + .46);
      tabs.append(button);
      return button;
    });

    function refreshScene() {
      const scene = current();
      sceneIndex = Math.floor(cursor);
      label(line, scene.line);
      counter.textContent = `${sceneIndex + 1} / ${story.scenes.length}`;
      range.setAttribute('aria-valuetext', Lab.L(scene.name));
      buttons.forEach((button, step) => button.setAttribute('aria-pressed', String(step === sceneIndex)));
      refreshPin();
    }
    function refreshPin() {
      const slot = current().pin;
      pin.hidden = slot === undefined;
      const pinned = slot !== undefined && pins[index][slot];
      pin.classList.toggle('is-pinned', pinned);
      label(pin, pinned ? ui.pinned : ui.pin);
      if (shownPin !== null && !pins[index][shownPin]) shownPin = null;
      label(pinStatus, shownPin === null ? '' : ui.saved[shownPin]);
    }
    function refreshPlay() {
      const still = sceneIndex === story.scenes.length - 1 ? ui.firstScene : ui.nextScene;
      label(play, motion.matches ? still : playing ? ui.pause : cursor >= end ? ui.replay : ui.play);
    }
    function paint() {
      const position = String(Math.floor(cursor * 100));
      if (range.value !== position) range.value = position;
      const t = motion.matches ? 0 : cursor * duration;
      FableArt.draw(canvas, story.id, Math.floor(cursor), cursor % 1, t);
    }
    function seek(position) {
      playing = false;
      cursor = position;
      if (sceneIndex !== Math.floor(cursor)) {
        shownPin = null;
        refreshScene();
        label(sceneStatus, current().line);
      }
      refreshPlay();
      paint();
    }
    function tick(dt) {
      if (!visible || !playing || motion.matches) return;
      cursor = Math.min(end, cursor + dt / duration);
      if (Math.floor(cursor) !== sceneIndex) {
        shownPin = null;
        refreshScene();
      }
      paint();
      if (cursor >= end) {
        playing = false;
        refreshPlay();
      }
    }
    play.onclick = () => {
      if (motion.matches) {
        seek((sceneIndex + 1) % story.scenes.length + .65);
        return;
      }
      if (playing) playing = false;
      else {
        if (cursor >= end) {
          cursor = 0;
          shownPin = null;
          refreshScene();
          paint();
        }
        playing = true;
        schedule();
      }
      refreshPlay();
    };
    listen.onclick = () => {
      playing = false;
      refreshPlay();
      readLines([Lab.L(current().line)], $('.story-tools', card));
    };
    range.oninput = () => seek(range.value === range.max ? end : Number(range.value) / 100);
    range.onkeydown = event => {
      const advance = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1 }[event.key];
      if (!advance) return;
      event.preventDefault();
      const target = Math.max(0, Math.min(story.scenes.length - 1, sceneIndex + advance));
      seek(target + .46);
    };
    card.addEventListener('focusin', event => {
      if (event.target === pin || event.target === range || tabs.contains(event.target)) {
        playing = false;
        refreshPlay();
      }
    });
    pin.onclick = () => {
      const { pin:slot } = current();
      if (slot === undefined) return;
      playing = false;
      shownPin = slot;
      pins[index][slot] = true;
      railChoices[index][slot] = 0;
      updateEvidence();
      const target = $(`#${story.id}-rail-${slot}`);
      if (!motion.matches && target.animate) {
        target.getAnimations().forEach(animation => animation.cancel());
        target.animate([{ opacity:.55 }, { opacity:1 }], { duration:350, easing:'ease-out' });
      }
      refreshPlay();
    };
    paint();
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && playing) schedule();
    }, { threshold:.14 });
    watch.observe(card);
    return {
      tick, refreshPin, active:() => visible && playing && !motion.matches,
      pause() {
        playing = false;
        refreshPlay();
        paint();
      },
      translate() {
        label(caption, story.caption);
        label(title, story.title);
        label(listen, ui.listen);
        listen.setAttribute('aria-label', Lab.L(ui.hearScene) + ' · ' + Lab.L(story.title));
        range.setAttribute('aria-label', Lab.L(ui.path) + ' · ' + Lab.L(story.title));
        tabs.setAttribute('aria-label', Lab.L(story.title));
        buttons.forEach((button, step) => label(button, story.scenes[step].name));
        refreshScene();
        refreshPlay();
        sceneStatus.textContent = '';
      }
    };
  }

  function createRail(story, index) {
    const rail = document.createElement('article');
    rail.className = 'rail ' + story.id;
    const title = document.createElement('h3');
    rail.append(title);
    $('#rails').append(rail);
    const slots = story.rails.map((choices, slot) => {
      const box = document.createElement('div');
      box.className = 'rail-slot';
      box.id = `${story.id}-rail-${slot}`;
      box.innerHTML = `
        <label for="${box.id}-choice"></label>
        <select class="fable-select" id="${box.id}-choice"></select>
        <button class="fable-button" type="button" data-speak></button>
        <p></p>`;
      const input = $('select', box), text = $('p', box), listen = $('button', box);
      const options = choices.map((_, value) => new Option('', value));
      options.forEach(option => input.add(option));
      text.setAttribute('aria-live', 'polite');
      text.id = box.id + '-detail';
      input.setAttribute('aria-describedby', text.id);
      input.onchange = () => {
        pins[index][slot] = false;
        railChoices[index][slot] = Number(input.value);
        updateEvidence();
      };
      listen.onclick = () => readLines([Lab.L(choices[railChoices[index][slot]].line)], box);
      if (slot === 1) {
        const arrow = document.createElement('div');
        arrow.className = 'rail-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '↓';
        rail.append(arrow);
      }
      rail.append(box);
      return { box, input, text, listen, options, choices, heading:$('label', box) };
    });
    return { title, slots, story };
  }

  function buttonGroup(root, options, onSelect) {
    return options.map((option, index) => {
      const button = makeButton('fable-button');
      button.onclick = () => onSelect(index);
      root.append(button);
      return button;
    });
  }
  function updateGroup(buttons, options, selected) {
    buttons.forEach((button, index) => {
      label(button, options[index].name);
      button.setAttribute('aria-pressed', String(index === selected));
    });
  }
  function updateEvidence() {
    comparison = [ui.opening];
    rails.forEach(({ story, slots }, storyIndex) => {
      slots.forEach(({ box, input, text, choices }, slotIndex) => {
        const index = railChoices[storyIndex][slotIndex];
        input.value = index;
        box.classList.toggle('is-pinned', pins[storyIndex][slotIndex]);
        label(text, choices[index].line);
      });
      comparison.push(modelDetail(story, ...railChoices[storyIndex]));
    });
    players.forEach(player => player.refreshPin());
    const lens = lenses[lensIndex];
    updateGroup(lensButtons, lenses, lensIndex);
    label($('#theme-statement'), lens.theme);
    comparison.push(lens.close);
    modelLines.forEach((node, index) => {
      label(node, comparison[index]);
      node.dataset.readPara = JSON.stringify([Lab.L(comparison[index])]);
    });
  }
  function updateEdition() {
    updateGroup(editionButtons, editions, editionIndex);
    label($('#edition-line'), editions[editionIndex].line);
    FableArt.draw($('#edition-canvas'), 'ant', 1, .5, 0, { straw:editionIndex === 1, closeup:true });
  }
  function step(now) {
    frameId = 0;
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, .05) : 0;
    lastFrame = now;
    players.forEach(player => player.tick(dt));
    schedule();
  }
  function schedule() {
    if (!players.some(player => player.active()) || document.hidden) {
      lastFrame = 0;
      return;
    }
    if (!frameId) frameId = requestAnimationFrame(step);
  }
  function allReadPairs(pairs) {
    return pairs.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  }

  function staticReadPairs() {
    const markup = document.createElement('template');
    const plain = html => {
      markup.innerHTML = html;
      return markup.content.textContent;
    };
    return [...document.querySelectorAll('main [data-zh], main [data-zh-html], main [data-zh-alt], main [data-zh-placeholder], .lab-nav [data-zh]')]
      .flatMap(el => [
        [el.dataset.en ?? (el.dataset.enHtml && plain(el.dataset.enHtml)) ?? el.dataset.enAlt ?? el.dataset.enPh, 'en'],
        [el.dataset.zh ?? (el.dataset.zhHtml && plain(el.dataset.zhHtml)) ?? el.dataset.zhAlt ?? el.dataset.zhPlaceholder, 'zh']
      ]).filter(([line]) => line);
  }

  function setupQuiz() {
    const quiz = $('#quiz');
    Lab.quiz(quiz, questions, { count:questions.length });
    const question = $('.qtext', quiz), feedback = $('.feedback', quiz);
    const explanation = $('.explain', quiz), next = $('.qnext', quiz);
    question.tabIndex = -1;
    feedback.id = 'quiz-feedback';
    explanation.id = 'quiz-explanation';
    next.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt') && next.style.display !== 'none') next.focus();
      if (event.target === next) question.focus();
    });
  }

  let players, rails, lensButtons, editionButtons, modelLines;
  Lab.ready(() => {
    players = stories.map(createStory);
    rails = stories.map(createRail);
    lensButtons = buttonGroup($('#lenses'), lenses, index => {
      lensIndex = index;
      updateEvidence();
    });
    editionButtons = buttonGroup($('#edition-choices'), editions, index => {
      editionIndex = index;
      updateEdition();
    });
    modelLines = [...document.querySelectorAll('#model-text p')];

    const draft = $('#draft');
    const draftStatus = $('#draft-status');
    draft.oninput = () => {
      drafts[draftLang] = draft.value;
      label(draftStatus, '');
    };
    $('#use-model').onclick = () => {
      const example = comparison.map(Lab.L).join(Lab.lang === 'zh' ? '' : ' ');
      draft.value = draft.value.trim() ? draft.value + '\n\n' + example : example;
      drafts[draftLang] = draft.value;
      draft.focus();
      draft.setSelectionRange(draft.value.length, draft.value.length);
      label(draftStatus, ui.modelAdded);
    };
    const readModel = $('#read-model');
    readModel.onclick = () => readLines(comparison.map(Lab.L), readModel);

    const images = [...document.querySelectorAll('[data-zh-alt]')];
    images.forEach(img => { img.dataset.enAlt = img.alt; });
    setupQuiz();
    Lab.onLang(() => {
      document.title = $('#lesson-title').textContent + ' · ' + Lab.L(Lab.UI.home);
      const voice = $('.lab-voice');
      const theme = $('.lab-theme');
      $('.lab-nav .home').setAttribute('aria-label', Lab.L(Lab.UI.home));
      $('.lab-nav .crumb a').setAttribute('aria-label', Lab.lang === 'zh' ? Lab.subject.zh : Lab.subject.en);
      [ [voice, ui.voiceMenu], [theme, Lab.UI.theme] ].forEach(([button, text]) => {
        button.title = Lab.L(text);
        button.setAttribute('aria-label', Lab.L(text));
      });
      document.querySelectorAll('.lab-lang button').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
        button.lang = button.dataset.lang === 'zh' ? 'zh-CN' : 'en';
      });
      images.forEach(img => { img.alt = Lab.lang === 'zh' ? img.dataset.zhAlt : img.dataset.enAlt; });
      players.forEach(player => player.translate());
      rails.forEach(({ title, slots, story }) => {
        label(title, story.title);
        slots.forEach(({ heading, listen, options, choices }, index) => {
          label(heading, ui.slots[index]);
          label(listen, ui.listen);
          listen.setAttribute('aria-label', Lab.L(ui.hearDetail) + ' · ' + Lab.L(story.title) + ' · ' + Lab.L(ui.slots[index]));
          options.forEach((option, value) => label(option, choices[value].name));
        });
      });
      updateEvidence();
      updateEdition();
      draftLang = Lab.lang;
      draft.value = drafts[draftLang];
      label(draftStatus, '');
      label($('#voice-notice'), '');
    });
    motion.addEventListener('change', () => players.forEach(player => player.pause()));
    document.addEventListener('visibilitychange', schedule);
    schedule();

    Lab.readAll(staticReadPairs);
    Lab.readAll(() => allReadPairs([
      ...Object.values(ui).flat(),
      Lab.UI.theme, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...stories.flatMap(story => [
        story.title, story.caption,
        ...story.scenes.flatMap(scene => [scene.name, scene.line]),
        ...story.rails.flat().flatMap(detail => [detail.name, detail.line]),
        ...story.rails[0].flatMap((_, first) => story.rails[1].map((_, last) => modelDetail(story, first, last)))
      ]),
      ...lenses.flatMap(lens => [lens.name, lens.theme, lens.close]),
      ...editions.flatMap(edition => [edition.name, edition.line])
    ]));
    if (Lab.collectAll) {
      Lab.registerPool(allReadPairs(questions.flatMap(item => {
        const answer = item.options[item.answer];
        const correction = b(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
        return [item.q, ...item.options, item.explain, correction];
      })));
    }
  });
})();
