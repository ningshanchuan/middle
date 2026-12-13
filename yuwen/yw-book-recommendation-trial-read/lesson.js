(() => {
  'use strict';
  const B = (en, zh) => ({en, zh});
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const book = B('This is Flowers in the Mirror by Li Ruzhen.', '这本书是李汝珍写的《镜花缘》。');
  const story = {
    plant: {
      name: B('The seed in the palm', '掌中的种子'),
      chapter: B('Chapter 9 ↗', '第九回 ↗'),
      url: 'https://zh.wikisource.org/zh-hans/鏡花緣/第009回',
      caption: B('Watch the seed in Tang Ao’s palm. The picture shows the last part in your sample.', '留意唐敖掌心的种子。插图显示试读读到的最后一段。'),
      steps: [B('Tang Ao finds a mustard-sized seed.', '唐敖找到一粒芥子大小的种子。'), B('One breath grows a shoot about one chi long.', '吹一口气，种子长出约一尺长的草。'),
        B('After three breaths, the shoot is three chi long.', '吹了三口气，草长到了三尺。'), B('Tang Ao stands in the air.', '唐敖在空中站住了。')],
      lines: [
        {label:B('Pine-like leaves', '形似松叶'), text:B('Tang Ao plucked a green sprig by the path. Its leaves looked like pine needles. A seed on it was the size of a mustard seed.', '只见唐敖忽在路旁折了一枝青草，其叶如松，青翠异常。叶上生著一子，大如芥子。'),
          reason:B('I chose this part for the pine-like leaves on the strange plant.', '我选这段，是因为这株草的叶子像松针。')},
        {gap:true, label:B('First breath', '第一口气'), text:B('He put the mustard-sized seed in his palm and blew. A green shoot sprang out. It had pine-like leaves and grew about one chi long.', '又把那个芥子，放在掌中，吹气一口，登时从那子中生出一枝青草，也如松叶，约长一尺；'),
          reason:B('I chose this part because one breath makes a green shoot spring from the seed.', '我选这段，是因为吹一口气，种子就长出一枝草。')},
        {label:B('Third breath', '第三口气'), text:B('He blew again, and it grew another chi. After three breaths, it was three chi long.', '再吹一口，又长一尺；一连吹气三口，共有三尺之长。'),
          reason:B('I chose this part for the way three breaths grow a seed into a three-chi sprig.', '我选这段，是因为一粒种子只吹三口气，就长出三尺长的草。')},
        {gap:true, bridge:B('Tang Ao ate the shoot and jumped.', '唐敖吃下这枝草，纵身一跳。'), label:B('Outcome', '结果'), text:B('His feet hung in the air. He stood still, as though he were on solid ground.', '果然两脚登空，犹如脚踏实地，将身立住，动也不动。'),
          reason:B('I chose this part for the moment Tang Ao stands still in the air.', '我选这段，是因为唐敖竟能在空中站住。')}
      ],
      glosses: [
        [B('Mustard seed', '芥子'), B('The seed of a mustard plant. It is very small.', '芥菜的种子，很小。')],
        [B('Dengshi', '登时'), B('Right away.', '立刻。')],
        [B('Chi', '尺'), B('A traditional Chinese unit for measuring length.', '中国旧时用来量长度的单位。')]
      ],
      intros: [[], [B('On an overseas journey, Tang Ao puts a tiny seed in his palm.', '唐敖出海游历，把一粒小种子放在了掌心。')], [
        B('Li Ruzhen wrote this novel in the Qing dynasty.', '李汝珍是清代作家。'),
        B('Tang Ao stops along a path during his travels overseas.', '唐敖出海游历，在路边停了下来。'),
        B('He puts a tiny seed in his palm.', '他把一粒小种子放在掌心。')]],
      missed: B('Part 2 shows the first breath. Include it so a new listener can follow the change.', '第 2 段写的是第一口气。把它读进去，听众更容易听懂草的变化。')
    },
    market: {
      name: B('The market bargain', '集市议价'),
      chapter: B('Chapter 11 ↗', '第十一回 ↗'),
      url: 'https://zh.wikisource.org/zh-hans/鏡花緣/第011回',
      caption: B('Watch how the buyer and seller respond. The picture shows the last part in your sample.', '留意买家和卖家的反应。插图显示试读读到的最后一段。'),
      steps: [B('A buyer holds the goods', '买家手里拿着货物'), B('The buyer asks to pay more', '买家提出加价'),
        B('The seller refuses the higher price', '卖家不肯加价'), B('Two passersby settle the bargain', '两位路人评定交易')],
      lines: [
        {label:B('At the market', '集市上'), text:B('As they talked, they came to a busy market. An officer there was holding some goods and spoke.', '说话间，来到闹市。只见有一隶卒在那里买物，手中拿著货物道：'),
          reason:B('I chose the market scene for the officer we meet there.', '我选集市这一段，因为读者在这里遇到一个买东西的隶卒。')},
        {label:B('Buyer’s offer', '买家提议'), text:B('Your goods are so fine, and your price is so low. I’d feel wrong paying so little. Please raise the price. Then I can accept your offer.', '老兄如此高货，却讨恁般贱价，教小弟买去，如何能安心！务求将价加增，方好遵教。'),
          reason:B('I chose this exchange because the buyer asks to pay more for the goods.', '我选这段对话，是因为买家主动要求多付钱。')},
        {gap:true, label:B('Seller’s reply', '卖家回答'), text:B('You ask to raise the price. You’re being too generous. Please try another shop. I cannot accept your offer.', '今老兄不但不减，反要加增，如此克己，只好请到别家交易，小弟实难遵命。'),
          reason:B('I chose this exchange because the seller asks the buyer to shop elsewhere for offering too much.', '我选这段对话，是因为卖家嫌买家出价太高，劝他去别家买。')},
        {gap:true, label:B('Outcome', '结果'), text:B('Two older men passed by and settled the matter. The officer took eight-tenths of the goods at the original price. The deal went through.', '路旁走过两个老翁，作好作歹，从公评定，今隶卒照价拿了八折货物，这才交易而去。'),
          reason:B('I chose this part because two passersby help settle the deal.', '我选这段，是因为两位路人出面评定，买卖才做成。')}
      ],
      glosses: [
        [B('Lizu', '隶卒'), B('A low-ranking officer. Here he is the buyer.', '旧时衙门里当差的人。这里指买家。')],
        [B('Nenban', '恁般'), B('This kind of. Here it means “so low” about the price.', '这么。“恁般贱价”指这么低的价钱。')]
      ],
      endingGloss: [B('Goods at eight-tenths', '八折货物'), B('He paid the original price and took eight-tenths of the goods.', '他照原价付钱，拿走原来货量的八成。')],
      intros: [[], [B('At a market in the Land of Gentlemen, Tang Ao hears a buyer bargaining.', '唐敖在君子国的集市上，听见一位买家正在议价。')], [
        B('Li Ruzhen wrote this novel in the Qing dynasty.', '李汝珍是清代作家。'),
        B('Tang Ao and his companion Duo Jiugong enter a city in the Land of Gentlemen.', '唐敖和多九公来到君子国的一座城。'),
        B('They walk through its market and hear a buyer bargaining.', '两人走过集市，听见有人在议价。')]],
      missed: B('Part 2 gives the buyer’s surprising offer. Try keeping it in the sample.', '第 2 段写买家提出加价。试读时可以保留这句话。')
    }
  };

  const listeners = {
    mei: {name:B('Mei', '小梅'), scene:'plant',
      preference:B('I like stories where something ordinary suddenly changes. Let me find out what happens next.', '我喜欢写寻常事物忽然有了变化的故事。接下来会发生什么，我想自己读。'),
      mismatch:B('I’d like a scene with something impossible. Could you read the one with the seed?', '我想听现实中不会发生的事。可以试读掌中那粒种子的片段吗？'),
      match:B('I can picture the shoot appearing in his palm. I want to find out what he does with it.', '我能想象那枝草从掌心长出来。我想接着看他怎么用这枝草。')},
    leo: {name:B('Leo', '小乐'), scene:'market',
      preference:B('I like dialogue, especially when two people want different things. Leave the ending for me to read.', '我爱看人物对话，尤其是两个人想法不一样的时候。结果留给我自己看。'),
      mismatch:B('I’d like to hear two people disagree. Can we try the market scene?', '我想听两个人各说各的道理。可以试读集市那段吗？'),
      match:B('The buyer wants to pay more. I’d keep reading to see how the deal turns out.', '这个买家居然想多付钱。我想接着看这笔买卖怎么做成。')}
  };

  const ui = {
    next:B('Add the next part', '接着读一段'), reveal:B('Include the outcome', '读到事情的结果'),
    back:B('Return to the opening cut', '回到开场选段'),
    revealed:B('Your sample includes the scene’s outcome. Move the end back to keep it a surprise.', '选段已经读到了结果。把终点往前移，就可以把结果留在书里。'),
    noHook:B('This cut stops before the scene’s main surprise.', '这个选段还没读到场景里最出人意料的一句。'),
    openingDetail:B('The sample reaches the first surprising detail.', '选段已经读到场景中第一处出人意料的细节。'),
    title:B('Introduction', '导语'), passage:B('Sample', '试读片段'), reason:B('Reason for recommending', '推荐理由'),
    bridge:B('Linking sentence', '衔接句'),
    moreContext:B('I lost track of who was there. Could you set the scene in one sentence?', '我没听明白是谁在做这件事。能先用一句话交代眼前的情形吗？'),
    lessContext:B('I could follow the scene. I’d like to get to the reading a little sooner.', '这段我听得懂。我想早点听到原文。'),
    tooLate:B('I heard how the scene ends. Could you stop before that part?', '我已经听到结果了。可以在结果出来前停下吗？'),
    tooSoon:B('I only heard the setup. Could you read one more part?', '我只听到了开头。可以再读一段吗？'),
    tryPlant:B('Try the seed scene', '换成掌中的种子'), tryMarket:B('Try the market scene', '换成集市议价'),
    pinned:B('Draft pinned for comparison.', '已保留当前版本，可以作对照。'),
    restored:B('Pinned draft restored.', '已恢复保留的版本。'),
    unpinned:B('Pinned draft removed.', '已移除保留的版本。'),
    reset:B('The reading desk has been reset.', '试读台已重置。'),
    stopped:B('Stop reading', '停止朗读'), listen:B('Read draft aloud', '朗读试读稿'), listenPin:B('Read pinned draft aloud', '朗读保留的版本'),
    unavailable:B('Audio is unavailable. The full script is on the page.', '暂时无法播放声音，可以直接读页面上的试读稿。')
  };

  const quizIncorrect = B('Not quite. Answer:', '不对，正确答案：');
  const QUIZ = [
    {q:B('What helps you choose a sample for a new listener?', '给一位新听众选试读片段，先了解什么？'),
      options:[B('The cover color they prefer', '对方喜欢哪种封面颜色'), B('The kinds of stories or scenes they enjoy', '对方喜欢哪类故事或情节'), B('The last page number', '全书最后一页的页码')], answer:1,
      explain:B('The listener’s reading taste tells you what part of the book might interest them.', '了解听众平时爱读什么，有助于选出对方感兴趣的片段。')},
    {q:B('Which detail would you share with someone who likes unusual bargains?', '给喜欢听有趣的买卖对话的人荐书，可以读哪个细节？'),
      options:[B('A buyer asks to pay more', '买家要求加价'), B('A seed sprouts pine-like leaves', '一粒种子长出的草叶像松针'), B('Two travelers enter a city', '两位游历者进了一座城')],answer:0,
      explain:B('The buyer’s request is the unusual part of the exchange.', '买家主动要求加价，正是这场议价出人意料的地方。')},
    {q:B('You start with the buyer’s speech. What short introduction gives enough context?', '从买家的话开始读，哪句导语能交代必要的背景？'),
      options:[B('This is a long novel with many chapters.', '这部长篇小说有很多回。'), B('Two passersby will settle the deal.', '等会儿两位路人会评定这笔买卖。'), B('Tang Ao hears a buyer bargaining at a market.', '唐敖在集市上听见一位买家议价。')],answer:2,
      explain:B('That sentence locates the scene and identifies the speaker as a buyer.', '这句交代了地点，也点明说话的人是买家。')},
    {q:B('Where can you stop after showing both sides of the bargain?', '想让听众听到买卖双方的意见，又保留悬念，可以在哪儿停？'),
      options:[B('After the market is introduced', '交代集市后停住'), B('After the seller refuses the offer', '卖家拒绝加价后停住'), B('After the officer takes the goods', '隶卒拿走货物后停住')],answer:1,
      explain:B('At that point, both have spoken. The listener can still read on to find out what they settle on.', '到这里，双方都已说了自己的想法。买卖怎么做成，听众可以接着读。')},
    {q:B('Which recommendation uses a detail from the seed scene?', '哪一句推荐语用到了掌中种子这个片段的细节？'),
      options:[B('Read it. It’s the best book.', '这本书最好看，值得一读。'), B('The novel has some long chapters.', '这部小说有些章节很长。'), B('A green shoot springs from the seed after one breath.', '吹一口气，种子就长出一枝草。')],answer:2,
      explain:B('The breath and the shoot give the listener a specific change to picture.', '“吹一口气”和“长出一枝草”让听众知道种子发生了什么变化。')},
    {q:B('A listener says the opening is too long. What can you change first?', '听众觉得导语太长，可以先怎么改？'),
      options:[B('Keep the book title and the context needed for the scene', '保留书名和听懂这段所需的背景'), B('Replace the sample with a plot summary', '用全书情节梗概替换试读'), B('Add more facts about the author', '再增加一些作者的资料')],answer:0,
      explain:B('A short introduction can name the book and give one piece of context.', '简短的导语可以先报书名，再交代一处必要的背景。')},
    {q:B('Mei heard the market scene and asks for something impossible. What revision addresses her reply?', '小梅听完集市片段，想听现实中不会发生的事。怎样回应她？'),
      options:[B('Retell the whole sale', '把整笔买卖重新讲一遍'), B('Read the seed sprouting and leave the scene’s outcome for later', '试读种子发芽，把事情的结果留到后面'), B('Give more background on the market', '多讲一些集市的背景')],answer:1,
      explain:B('A seed that sprouts in one breath matches her taste for impossible events.', '吹一口气种子就发芽，这样的奇事符合小梅的阅读口味。')},
    {q:B('What does a pair of different samples from the same book help you show?', '给两位听众各选同一本书的一个片段，可以说明什么？'),
      options:[B('Both listeners will like every chapter', '两位听众会喜欢书里的每一回'), B('A recommendation must explain the whole plot', '荐书必须把全书情节说清楚'), B('Different parts can suit different reading tastes', '同一本书里的不同片段，可以选给不同的听众')],answer:2,
      explain:B('The seed scene shows fantasy. The market scene draws readers in through dialogue.', '种子片段写奇事，集市片段用人物对话引起读者的兴趣。')}
  ];

  const pinyin = {'唐敖':'Táng Áo','芥子':'jiè zǐ','隶卒':'lì zú','恁般':'nèn bān','登时':'dēng shí','多九公':'Duō Jiǔgōng','李汝珍':'Lǐ Rǔzhēn'};
  const rareWords = new RegExp(`(${Object.keys(pinyin).join('|')})`, 'g');
  const initial = () => ({scene:'plant', start:1, end:2, context:0, listener:'mei', detail:2});
  let state = initial();
  let pinned = null;
  let replyFor = null;
  let speech = null;
  let studioStatus = null;

  function localized(text, tag = 'p') {
    const node = document.createElement(tag);
    put(node, text);
    return node;
  }

  function put(node, text, withPinyin = true) {
    const translated = Lab.L(text);
    if (!withPinyin || Lab.lang !== 'zh') {
      node.textContent = translated;
      return;
    }
    node.replaceChildren(...translated.split(rareWords).map(part => {
      if (!pinyin[part]) return document.createTextNode(part);
      const ruby = document.createElement('ruby');
      ruby.className = 'trial-ruby';
      const spelling = document.createElement('rt');
      spelling.textContent = pinyin[part];
      spelling.setAttribute('aria-hidden', 'true');
      ruby.append(part, spelling);
      return ruby;
    }));
  }

  function excerpt(draft) {
    return story[draft.scene].lines.slice(draft.start - 1, draft.end);
  }

  function draftParts(draft) {
    const scene = story[draft.scene];
    return [
      [ui.title, [book, ...scene.intros[draft.context]]],
      [ui.passage, excerpt(draft).flatMap(line => line.bridge ? [line.bridge, line.text] : [line.text])],
      [ui.reason, [scene.lines[draft.detail - 1].reason]]
    ];
  }

  function fillSelect(select, options, value) {
    select.replaceChildren(...options.map(([number, label]) => new Option(label, String(number))));
    select.value = String(value);
  }

  function setPressed(selector, key, value) {
    all(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === String(value))));
  }

  function renderExcerpt(area, draft) {
    const rows = [];
    excerpt(draft).forEach((line, index) => {
      if (line.gap && index) {
        const gap = document.createElement('div');
        gap.className = 'omitted';
        gap.setAttribute('aria-hidden', 'true');
        gap.textContent = '⋯';
        rows.push(gap);
      }
      const row = document.createElement('div');
      row.className = 'leaf-line';
      const number = document.createElement('span');
      number.className = 'leaf-number';
      number.textContent = String(draft.start + index);
      const body = document.createElement('div');
      const label = localized(line.label, 'span');
      label.className = 'leaf-kind';
      label.setAttribute('data-read', '');
      if (line.bridge) {
        const bridge = localized(line.bridge);
        bridge.className = 'excerpt-bridge';
        const heading = localized(ui.bridge, 'span');
        heading.className = 'leaf-kind';
        heading.setAttribute('data-read', '');
        body.append(heading, bridge);
      }
      body.append(label, localized(line.text));
      row.append(number, body);
      rows.push(row);
    });
    area.replaceChildren(...rows);
  }

  function renderSample() {
    const scene = story[state.scene];
    $('scene').dataset.scene = state.scene;
    $('scene').dataset.beat = String(state.end);
    setPressed('[data-scene-choice]', 'sceneChoice', state.scene);
    put($('next-line'), state.end < 3 ? ui.next : state.end === 3 ? ui.reveal : ui.back, false);
    const detail = scene.steps[state.end - 1];
    if ($('art-detail').textContent !== Lab.L(detail)) put($('art-detail'), detail, false);
    put($('art-caption'), scene.caption);
    for (const button of all('[data-stop]')) {
      const stop = Number(button.dataset.stop);
      const label = Lab.L(scene.lines[stop - 1].label);
      button.querySelector('.stop-text').textContent = label;
      button.setAttribute('aria-label', Lab.L(B(`Stop at part ${stop}: ${label}`, `读到第 ${stop} 段：${label}`)));
      button.setAttribute('aria-pressed', String(stop === state.end));
      button.dataset.included = String(stop >= state.start && stop <= state.end);
    }
    $('chapter').href = scene.url;
    put($('chapter'), scene.chapter, false);
    renderExcerpt($('excerpt'), state);
    const glosses = state.end === 4 && scene.endingGloss ? [...scene.glosses, scene.endingGloss] : scene.glosses;
    $('word-notes').replaceChildren(...glosses.flatMap(([term, meaning]) => [localized(term, 'dt'), localized(meaning, 'dd')]));
    const positions = [1, 2, 3, 4];
    fillSelect($('cut-start'), positions.filter(n => n <= state.end).map(n => [n, String(n)]), state.start);
    fillSelect($('cut-end'), positions.filter(n => n >= state.start).map(n => [n, `${n} · ${Lab.L(scene.lines[n - 1].label)}`]), state.end);
    const count = state.end - state.start + 1;
    put($('cut-summary'), B(`${count} of 4 parts selected`, `已选 ${count} 段，共 4 段`), false);
    const hookText = state.end === 1 ? ui.noHook : state.start > 2 ? scene.missed : ui.openingDetail;
    put($('cut-note'), state.end === 4 ? ui.revealed : hookText);
  }

  function reply(draft) {
    const listener = listeners[draft.listener];
    if (draft.scene !== listener.scene) return listener.mismatch;
    if (draft.end === 4) return ui.tooLate;
    if (draft.end === 1) return ui.tooSoon;
    if (draft.start > 2) return story[draft.scene].missed;
    if (draft.start > 1 && draft.context === 0) return ui.moreContext;
    if (draft.context === 2) return ui.lessContext;
    return listener.match;
  }

  function renderReply() {
    $('reply-card').hidden = !replyFor;
    if (!replyFor) return;
    const response = reply(replyFor);
    if ($('response').textContent !== Lab.L(response)) put($('response'), response, false);
    $('reply-stale').hidden = ['scene', 'start', 'end', 'context', 'detail'].every(key => state[key] === replyFor[key]);
    const suggested = listeners[replyFor.listener].scene;
    $('try-scene').hidden = replyFor.scene === suggested || state.scene === suggested;
    put($('try-scene'), suggested === 'plant' ? ui.tryPlant : ui.tryMarket, false);
  }

  function renderDraft() {
    setPressed('[data-listener]', 'listener', state.listener);
    put($('reader-name'), listeners[state.listener].name);
    put($('preference'), listeners[state.listener].preference);
    setPressed('[data-context]', 'context', state.context);
    const used = excerpt(state);
    fillSelect($('draft-detail'), used.map((line, index) => [state.start + index, Lab.L(line.label)]), state.detail);
    const bridge = used.find(line => line.bridge)?.bridge;
    const blocks = draftParts(state).map(([label, lines]) => {
      const block = document.createElement('div');
      block.className = 'draft-bit';
      const group = document.createElement('div');
      group.append(...lines.map(line => {
        const para = localized(line);
        if (line === bridge) para.className = 'excerpt-bridge';
        return para;
      }));
      block.append(localized(label, 'h4'), group);
      return block;
    });
    $('draft').replaceChildren(...blocks);
    renderReply();
  }

  function renderComparison() {
    $('comparison').hidden = !pinned;
    if (!pinned) return;
    for (const [prefix, draft] of [['pinned', pinned], ['current', state]]) {
      const context = document.querySelector(`[data-context="${draft.context}"]`);
      const contextLabel = context.dataset[Lab.lang] || context.textContent;
      const range = Lab.L(B(`parts ${draft.start}–${draft.end}`, `第 ${draft.start} 至 ${draft.end} 段`));
      $(`${prefix}-meta`).textContent = [Lab.L(listeners[draft.listener].name), Lab.L(story[draft.scene].name), range, contextLabel].join(' · ');
      const parts = draftParts(draft);
      $(`${prefix}-intro`).replaceChildren(...parts[0][1].map(line => localized(line)));
      put($(`${prefix}-reason`), parts[2][1][0]);
      renderExcerpt($(`${prefix}-excerpt`), draft);
    }
  }

  function render() {
    renderSample();
    renderDraft();
    renderComparison();
    $('portrait').alt = Lab.L(B('Printed portrait of Lin Zhiyang in a long robe from an illustrated edition of Flowers in the Mirror', '《镜花缘》绣像中身穿长袍的林之洋'));
    put($('studio-status'), studioStatus, false);
    syncAudioButtons();
  }

  function syncAudioButtons() {
    put($('listen'), speech?.button === 'listen' ? ui.stopped : ui.listen, false);
    put($('listen-pin'), speech?.button === 'listen-pin' ? ui.stopped : ui.listenPin, false);
  }

  function finishAudio() {
    if (!speech) return;
    if (speech.highlight) speech.highlight.classList.remove('is-spoken');
    speech = null;
    syncAudioButtons();
  }

  function stopAudio() {
    if (!speech) return;
    finishAudio();
    Lab.stopSpeech();
  }

  function play(draft, button) {
    if (speech?.button === button) {
      stopAudio();
      return;
    }
    stopAudio();
    const status = $(button === 'listen' ? 'audio-status' : 'pinned-audio-status');
    status.textContent = '';
    const lines = draftParts(draft).flatMap(([, parts]) => parts);
    const nodes = button === 'listen' ? all('#draft p') : [];
    const session = {button, highlight:null};
    speech = session;
    syncAudioButtons();
    const unavailable = () => {
      finishAudio();
      put(status, ui.unavailable);
    };
    function step(index) {
      if (speech !== session) return;
      if (index === lines.length) {
        finishAudio();
        return;
      }
      const text = Lab.L(lines[index]);
      if (typeof window.speechSynthesis === 'undefined' && !Lab.recordingUrl?.(text, Lab.lang)) {
        unavailable();
        return;
      }
      session.highlight?.classList.remove('is-spoken');
      session.highlight = nodes[index];
      session.highlight?.classList.add('is-spoken');
      Lab.speak(text, {onend: completed => {
        if (speech !== session) return;
        if (completed) step(index + 1);
        else unavailable();
      }});
    }
    step(0);
  }

  function update(change, sampleChanged = true) {
    stopAudio();
    if (change.listener && change.listener !== state.listener) replyFor = null;
    Object.assign(state, change);
    if (state.detail < state.start || state.detail > state.end) state.detail = state.start <= 2 && state.end >= 2 ? 2 : state.start;
    announce(null);
    $('audio-status').textContent = '';
    $('pinned-audio-status').textContent = '';
    if (sampleChanged) {
      $('scene').classList.remove('replaying');
      renderSample();
    }
    renderDraft();
    renderComparison();
  }

  function switchScene(scene) {
    update({scene, start:1, end:2, detail:2});
    replayIllustration();
  }

  function reset() {
    pinned = null;
    replyFor = null;
    update(initial());
    $('gloss').open = false;
    all('#comparison details').forEach(details => { details.open = false; });
    announce(ui.reset);
  }

  function announce(status) {
    studioStatus = status;
    put($('studio-status'), status, false);
  }

  function replayIllustration() {
    const frame = $('scene');
    frame.classList.remove('replaying');
    void frame.offsetWidth;
    frame.classList.add('replaying');
  }

  // Register finite text blocks individually. Numbers and assembled comparison summaries stay live.
  function speechInventory() {
    const fromScenes = Object.values(story).flatMap(scene => [scene.name, scene.chapter, scene.caption, scene.missed,
      ...scene.steps, ...scene.lines.flatMap(line => [line.label, line.text, line.reason, line.bridge]),
      ...scene.glosses.flat(), ...(scene.endingGloss || []), ...scene.intros.flat()]);
    const fromListeners = Object.values(listeners).flatMap(({name, preference, mismatch, match}) => [name, preference, mismatch, match]);
    const controls = all('main [data-read][data-zh], main details [data-zh]').map(el =>
      B(el.dataset.en, el.dataset.zh));
    const quizControls = [B('Correct!', '答对了！'), quizIncorrect, B('Next question', '下一题'), B('Play again', '再来一轮'),
      ...QUIZ.flatMap(item => [item.q, ...item.options, item.explain])];
    return [book, ...fromScenes, ...fromListeners, ...Object.values(ui), ...controls, ...quizControls]
      .filter(Boolean).flatMap(item => ['en', 'zh'].map(lang => [item[lang], lang]));
  }

  Lab.ready(() => {
    const quiz = $('trial-quiz');
    Lab.quiz(quiz, QUIZ, {count:QUIZ.length});
    const feedback = quiz.querySelector('.feedback');
    const explanation = quiz.querySelector('.explain');
    const question = quiz.querySelector('.qtext');
    const nextQuestion = quiz.querySelector('.qnext');
    const updateQuizRead = () => {
      const text = feedback.textContent.replace(/^[✅❌]\s*/u, '');
      const prefix = Lab.L(quizIncorrect);
      const clips = text.startsWith(prefix) ? [prefix, text.slice(prefix.length).trim()] : text ? [text] : [];
      feedback.dataset.readPara = JSON.stringify(clips);
    };
    feedback.setAttribute('role', 'status');
    explanation.id = 'trial-quiz-explanation';
    question.id = 'trial-quiz-question';
    question.tabIndex = -1;
    quiz.querySelector('.opts').setAttribute('role', 'group');
    quiz.querySelector('.opts').setAttribute('aria-labelledby', question.id);
    nextQuestion.setAttribute('aria-describedby', explanation.id);
    nextQuestion.setAttribute('data-read', '');
    quiz.addEventListener('click', event => {
      if (event.target.matches('.opt')) {
        updateQuizRead();
        nextQuestion.focus();
      } else if (event.target === nextQuestion) {
        updateQuizRead();
        question.focus();
      }
    });
    Lab.registerPool(speechInventory);

    all('[data-scene-choice]').forEach(button => button.addEventListener('click', () => {
      if (button.dataset.sceneChoice !== state.scene) switchScene(button.dataset.sceneChoice);
    }));
    all('[data-context]').forEach(button => button.addEventListener('click', () => {
      const context = Number(button.dataset.context);
      if (context !== state.context) update({context}, false);
    }));
    all('[data-listener]').forEach(button => button.addEventListener('click', () => {
      const listener = button.dataset.listener;
      if (listener !== state.listener) update({listener}, false);
    }));
    $('next-line').addEventListener('click', () => {
      if (state.end === 4) switchScene(state.scene);
      else update({end:state.end + 1});
    });
    all('[data-stop]').forEach(button => button.addEventListener('click', () => {
      const end = Number(button.dataset.stop);
      if (end !== state.end) update({start:Math.min(state.start, end), end});
    }));
    $('cut-start').addEventListener('change', event => update({start:Number(event.target.value)}));
    $('cut-end').addEventListener('change', event => update({end:Number(event.target.value)}));
    $('draft-detail').addEventListener('change', event => update({detail:Number(event.target.value)}, false));
    $('try-scene').addEventListener('click', () => {
      switchScene(listeners[state.listener].scene);
      document.querySelector(`[data-scene-choice="${state.scene}"]`).focus();
    });
    $('share').addEventListener('click', () => {
      replyFor = {...state};
      announce(null);
      renderReply();
    });
    $('listen').addEventListener('click', () => play(state, 'listen'));
    $('listen-pin').addEventListener('click', () => play(pinned, 'listen-pin'));
    $('pin').addEventListener('click', () => {
      stopAudio();
      pinned = {...state};
      $('pinned-audio-status').textContent = '';
      renderComparison();
      announce(ui.pinned);
    });
    $('restore').addEventListener('click', () => {
      update(pinned);
      announce(ui.restored);
      $('share').focus();
    });
    $('unpin').addEventListener('click', () => {
      stopAudio();
      pinned = null;
      renderComparison();
      announce(ui.unpinned);
      $('pin').focus();
    });
    $('try-example').addEventListener('click', () => {
      update({scene:'market', start:2, end:2, context:1, listener:'leo', detail:2});
      $('listen').focus();
    });
    $('reset').addEventListener('click', () => {
      reset();
      $('next-line').focus();
    });
    $('replay').addEventListener('click', replayIllustration);
    document.addEventListener('click', event => {
      if (event.target.closest('.lab-player [data-a="st"]')) finishAudio();
    }, true);
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
      entry.target.classList.toggle('offstage', !entry.isIntersecting);
    }).observe($('scene'));
    Lab.onLang(() => {
      stopAudio();
      $('audio-status').textContent = '';
      $('pinned-audio-status').textContent = '';
      updateQuizRead();
      render();
    });
  });
})();
