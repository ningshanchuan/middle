(() => {
  const B = (en, zh) => ({ en, zh });
  const stop = (line, excerpt, context, lin, reader, options, role) => ({ line, excerpt, context, lin, reader, options, role });
  const chapters = [
    {
      n: 8, numeral: '八', place: B('Exile to Cangzhou', '发配沧州'), scenes: ['hall', 'hall', 'road'],
      heading: B('Instructor Lin is exiled to Cangzhou · Lu Zhishen comes to Wild Boar Forest', '林教头刺配沧州道　鲁智深大闹野猪林'),
      summary: B('The chapter opens with Lin defending himself. Its heading tells where his sentence will send him.', '本回开头，林冲为自己辩解。回目先点出他将被发配沧州。'),
      stops: [
        stop(
          B('The chapter heading names the road to Cangzhou.', '回目点明林冲将去沧州。'), null, null,
          B('At the opening, Lin knows he was drawn into the hall.', '本回开头，林冲知道自己是被人引进白虎堂的。'),
          B('The heading gives away the journey to Cangzhou.', '读者从回目先知道林冲将去沧州。'),
          B('He can tell the officials how he came to enter.', '他可以向审问的官员说明经过。'), B('Accused army instructor', '被告发的禁军教头')),
        stop(
          B('Lin Chong tells the authorities how he entered the hall.', '林冲向官员说明自己怎样进了白虎堂。'),
          B('“They tricked me into coming here.”', '“故赚林冲到此。”'),
          B('Lin speaks to Marshal Gao. Here, zuàn (赚) means to trick someone.', '林冲对高太尉说这句话。“赚”在这里指哄骗。'),
          B('He says two men drew him into the hall.', '他说有两个人把自己引进了白虎堂。'),
          B('His reply gives a reason for entering the hall. The heading gives the destination.', '读者听到林冲的辩解，也从回目得知发配的去处。'),
          B('He can give his account while the officials decide the case.', '官员审理此案时，他可以申明自己的说法。'), B('Accused army instructor', '被告发的禁军教头')),
        stop(
          B('After the hearing, two escorts take Lin toward Cangzhou.', '审问过后，两名公人押送林冲去沧州。'),
          B('“The sentence was exile to the Cangzhou prison camp.”', '“该配沧州牢城。”'),
          B('Cìpèi (刺配) meant tattooing a prisoner’s face and sending them into exile under guard.', '“刺配”是古代刑罚。先在犯人脸上刺字，再押送到指定地方。'),
          B('His destination has now been decided.', '林冲此时知道自己被发配到哪里。'),
          B('The sentence in the text explains the words in the heading.', '原文写出判罚，补足了回目中的来由。'),
          B('He travels under guard. Lu Zhishen helps him along the way.', '林冲被押送上路。鲁智深在途中帮了他。'), B('Prisoner under escort', '被押送的配军'))
      ]
    },
    {
      n: 9, numeral: '九', place: B('Chai Jin’s estate', '柴进庄上'), scenes: ['estate', 'estate', 'camp'],
      heading: B('Chai Jin welcomes travelers · Lin Chong contests Instructor Hong', '柴进门招天下客　林冲棒打洪教头'),
      summary: B('Lin stops at Chai Jin’s estate on the way. The chapter follows him into the Cangzhou prison camp.', '林冲途经柴进庄上。读到后段，他才到沧州牢城营。'),
      stops: [
        stop(
          B('Chai Jin welcomes Lin at his estate on the road to Cangzhou.', '去沧州的路上，柴进在庄上接待林冲。'), null, null,
          B('Lin knows that Cangzhou is still his destination.', '林冲知道自己还要继续前往沧州。'),
          B('The heading names Lin’s contest with Instructor Hong.', '本回回目预告了林冲与洪教头的一场比武。'),
          B('He can accept Chai Jin’s hospitality while the escorts stop.', '押送途中停留时，他可以接受柴进的款待。'), B('Guest traveling under guard', '押送途中受款待的客人')),
        stop(
          B('Chai Jin gives Lin two letters before the escorts set off again.', '公人催着上路，柴进交给林冲两封信。'),
          B('“Take these two letters to them. They’ll look after you, Instructor.”', '“可将这两封书去下，必然看觑教头。”'),
          B('Chai Jin is speaking. Kànqù (看觑) here means to look after someone.', '说话人是柴进。“看觑”在这里指照顾。'),
          B('Lin knows whom Chai Jin has asked to help.', '林冲知道柴进想托谁照应自己。'),
          B('Chai Jin says he knows the local officials. His letters ask them to look after Lin.', '柴进说自己与当地官员相熟，便写信请他们照应林冲。'),
          B('He can present the letters on arrival.', '他到牢城营后，可以递交书信。'), B('Prisoner with letters of introduction', '带着托人照顾的书信的配军')),
        stop(
          B('The Cangzhou official sends Lin to the prison camp.', '沧州州官把林冲送进牢城营。'),
          B('“They sent Lin Chong to the prison camp.”', '“只说林冲送到牢城营内来。”'),
          B('The focus returns to Lin after the escorts set off for the capital.', '押送的公人回东京后，叙述重新跟着林冲。'),
          B('He is delivered to the camp and can ask people there for help.', '他已经进营，可以向营中人求助。'),
          B('The arrival is told in the chapter’s final part. It fills a gap in the heading.', '读者读到后段，才从正文找到回目未写的抵达地点。'),
          B('Chai Jin’s letters give Lin a way to seek support at the camp.', '柴进的书信让林冲有了向营中人求助的办法。'), B('Prisoner at Cangzhou camp', '沧州牢城营的配军'))
      ]
    },
    {
      n: 10, numeral: '十', place: B('Mountain temple', '山神庙'), scenes: ['yard', 'temple', 'temple'],
      heading: B('Instructor Lin at the temple in a snowstorm · Officer Lu burns the fodder yard', '林教头风雪山神庙　陆虞候火烧草料场'),
      summary: B('Snow collapses Lin’s shelter at the fodder yard. He spends the night at a nearby temple.', '大雪压倒了草料场的草厅。林冲到附近的山神庙借宿。'),
      stops: [
        stop(
          B('In Cangzhou, Lin is assigned to guard the fodder yard.', '在沧州，林冲被派去看守草料场。'), null, null,
          B('Li Xiao’er has warned him about a suspicious meeting. Lin wonders why he got a good post.', '李小二提醒他留意可疑的会面。林冲不明白为何得了好差使。'),
          B('The heading names Officer Lu and the fire. Li Xiao’er reports a suspicious meeting.', '回目点出了陆虞候与火灾。李小二说起一次可疑的会面。'),
          B('Lin accepts the post. Later he plans to have the shelter repaired.', '林冲领了差使，后来还打算找人修屋。'), B('Fodder-yard keeper', '草料场看守')),
        stop(
          B('Through a crack in the wall, Lin Chong sees the fodder yard burning.', '林冲从壁缝望出去，看见草料场起火了。'),
          B('“He saw the fodder yard on fire.”', '“只见草料场里火起”'),
          B('Lin sees the flames from inside the temple. Fodder is food for farm animals.', '林冲在庙里看到火光。草料是喂牲畜的饲料。'),
          B('He sees the fire. Its cause is still uncertain to him.', '林冲看见了火，还不知道火是怎么起的。'),
          B('The heading points to Officer Lu. The fire is now visible in the scene.', '读者已有回目给出的线索，也读到了眼前的火。'),
          B('He is about to open the door to help. Voices outside make him stop and listen.', '他正要开门救火，听见外面有人说话，便停下来听。'), B('Keeper sheltering at the temple', '在庙里借宿的看守')),
        stop(
          B('From inside the door, Lin hears the men outside discuss their plan.', '隔着庙门，林冲听见几个人谈起他们的安排。'),
          B('“How was that plan?”', '“这条计好么？”'),
          B('A man outside asks about the plan. Another line makes clear that Lin is their target.', '庙外有人问起这条计。接下来的话点明，他们要对付林冲。'),
          B('The talk tells him the fire was deliberate and aimed at him.', '林冲听明白了：有人故意放火，要害他。'),
          B('The men’s words explain why Lin was sent to guard the yard.', '庙外的对话解释了他们为何让林冲看守草料场。'),
          B('Remaining as the yard’s keeper is unsafe. Lin leaves the area.', '继续留在草料场已不安全。林冲离开了这里。'), B('Keeper in danger', '发现危险的看守'))
      ]
    },
    {
      n: 11, numeral: '十一', place: B('Liangshan', '梁山'), scenes: ['lake', 'lake', 'feast'],
      heading: B('Zhu Gui signals from the waterside pavilion · Lin Chong reaches Liangshan on a snowy night', '朱贵水亭施号箭　林冲雪夜上梁山'),
      summary: B('Chai Jin recommends Lin to Liangshan. Zhu Gui helps him cross the water and reach the stronghold.', '柴进推荐林冲去梁山。朱贵帮他渡水，到了山寨。'),
      stops: [
        stop(
          B('Lin comes to the water with Chai Jin’s recommendation.', '林冲受柴进推荐，来到梁山水泊边。'), null, null,
          B('He seeks a place to stay and has a letter from Chai Jin.', '他要找个安身处，手上有柴进的荐书。'),
          B('The heading says Lin will reach Liangshan. Read on to see how Wang Lun receives him.', '回目写明林冲将到梁山。接着读，可以看到王伦怎样接待他。'),
          B('Chai Jin has pointed him toward Liangshan. He can ask for help there.', '柴进给他指了去梁山的路。他可以到那里求助。'), B('Traveler seeking refuge', '寻找安身处的旅人')),
        stop(
          B('Zhu Gui sends a signal from the waterside pavilion. A boat approaches.', '朱贵在水亭发出信号，一条船划了过来。'),
          B('“A boat will come in a moment.”', '“少刻便有船来。”'),
          B('Zhu Gui explains the signal. Shǎokè (少刻) means “in a moment.”', '朱贵解释号箭的用处。“少刻”是“一会儿”的意思。'),
          B('He now knows how he will get across.', '林冲此时明白了怎样过水泊。'),
          B('The exchange explains the signal named in the chapter heading.', '这段对话解释了回目为什么写朱贵发号箭。'),
          B('With Zhu Gui’s help, he can board a boat to the stronghold.', '有朱贵相助，他可以乘船到山寨。'), B('Visitor approaching Liangshan', '前往梁山山寨的来客')),
        stop(
          B('At the stronghold, Lin asks Wang Lun to take him in.', '到了山寨，林冲请求王伦收留他。'),
          B('“I hope you’ll take me in.”', '“望赐收录。”'),
          B('Lin speaks during the meal. Shōulù (收录) here means to accept him into the group.', '林冲在席间说这句话。这里的“收录”指接纳他入伙。'),
          B('Lin has heard Wang Lun’s excuses about the stronghold and his offer of money.', '林冲听见王伦说山寨难以收留他，还提出赠银。'),
          B('The reader has seen Wang Lun’s private thoughts. Wang fears Lin will become more powerful.', '读者先读到了王伦的心里话。王伦怕林冲压过自己。'),
          B('Lin asks to join. Wang Lun will set a condition later.', '林冲请求入伙。王伦随后提出条件。'), B('Visitor asking to join', '请求入伙的来客'))
      ]
    }
  ];

  const steps = [B('Heading', '回目'), B('Scene', '场景'), B('Key line', '细读')];
  const locations = {
    hall: B('White Tiger Hall', '白虎堂'), estate: B('Chai Jin’s estate', '柴进庄上'),
    road: B('Road to Cangzhou', '沧州道'), camp: B('Cangzhou camp', '沧州牢城营'),
    yard: B('Fodder yard', '草料场'), temple: B('Mountain temple', '山神庙'),
    lake: B('Liangshan waterside', '梁山水泊边'), feast: B('Liangshan stronghold', '梁山山寨')
  };
  const editions = [B('Chapter 10', '第十回'), B('Chapter 9', '第九回')];
  const templeEvidence = B('“Lin Chong has fallen into our trap this time.”', '“林冲今番直吃我们对付了”');
  const labels = {
    next: [B('Read the scene', '读这一处场景'), B('Read the key line', '读关键一句'), B('Back to the heading', '回到回目')],
    voices: B('Read the voices', '读庙外对话'),
    previous: B('Reading stops', '书签位置'),
    pins: [B('No views pinned', '已留存 0 条'), B('1 view pinned', '已留存 1 条'), B('2 views pinned', '已留存 2 条')],
    lin: B('Lin Chong', '林冲'), reader: B('The reader', '读者'),
    unpin: B('Remove this pin', '移除这条留存'),
    pinLin: B('Pin Lin’s view', '留存林冲所知'), pinReader: B('Pin the reader’s view', '留存读者所知'),
    pinnedLin: B('Lin’s view pinned', '已留存林冲所知'), pinnedReader: B('Reader’s view pinned', '已留存读者所知'),
    pause: B('Pause the scene', '暂停画面'), resume: B('Resume the scene', '继续播放'),
    pauseStatus: B('The scene is paused.', '画面已暂停。'), resumeStatus: B('The scene is moving again.', '画面已继续播放。'),
    saved: B('Revision kept.', '已保留补记。'),
    reset: B('The exhibit is back at the snowy temple.', '展台已回到雪夜山神庙。'),
    replay: B('Back at the temple before the voices.', '回到林冲听见庙外对话之前。')
  };

  const q = (prompt, options, answer, explain) => ({ q: prompt, options, answer, explain });
  const questions = [
    q(B('What does Chapter 10’s heading tell the reader early?', '第十回的回目提前告诉读者什么？'), [
      B('Who is linked to the fire', '谁与火灾有关'), B('How Lin meets Chai Jin', '林冲怎样遇见柴进'), B('Whether Wang Lun will accept Lin', '王伦是否会接纳林冲'), B('Why the boat comes after dark', '船为什么天黑后才来')
    ], 0, B('The heading names Officer Lu and the fire. The later dialogue reveals the purpose of the fire.', '回目把陆虞候与火灾联系起来。放火的用意由后面的对话交代。')),
    q(B('Just before the voices, what does Lin know at the temple?', '听见庙外谈话之前，林冲在庙里知道什么？'), [
      B('The fire is a plot against him.', '这场火是针对他的计谋。'), B('Wang Lun has offered him silver.', '王伦提出给他银两。'), B('The fodder yard is on fire.', '草料场起火了。'), B('Zhu Gui will send for a boat.', '朱贵将叫船来。')
    ], 2, B('Lin sees flames through a crack. He learns the cause when he hears the men outside.', '林冲从壁缝看见火。听见庙外谈话后，他才知道起火的原因。')),
    q(B('Which earlier detail makes the new fire harder to explain?', '哪个前文细节使后来的火更可疑？'), [
      B('Chai Jin writes two letters.', '柴进写了两封信。'), B('Snowmelt has put out Lin’s coals.', '林冲的盆中火种已被雪水浸灭。'), B('The boat comes to the pavilion.', '船划到了水亭边。'), B('Lin’s nickname is Leopard Head.', '林冲的绰号是豹子头。')
    ], 1, B('The wet coals make Lin’s own fire a less likely cause.', '火炭已灭，草料场失火就更不像是林冲留下的火种引起的。')),
    q(B('How does dialogue delay the answer to a question in Chapter 10?', '第十回怎样用对话延后揭示消息？'), [
      B('The boatman tells Lin the whole story.', '船夫把整件事告诉了林冲。'), B('Lin learns the plan from the heading.', '林冲从回目得知了计谋。'), B('The first speaker explains everything at once.', '第一个说话人立刻讲清了全部经过。'), B('An early warning is clarified by the talk at the temple.', '开头的提醒，到庙外谈话时才得到解释。')
    ], 3, B('Li Xiao’er passes on what his wife overhears. The later exchange reveals the men’s plan.', '李小二转告妻子听见的话。庙外的对话交代了这几个人的计谋。')),
    q(B('Which line best supports the note that Lin wants to stay at Liangshan?', '要说明林冲希望在梁山安身，哪句原文最合适？'), [
      B('“I hope you’ll take me in.”', '“望赐收录。”'), B('“A boat will come in a moment.”', '“少刻便有船来。”'), B('“How was that plan?”', '“这条计好么？”'), B('“I’ll spend the night there.”', '“我且去那里宿一夜。”')
    ], 0, B('Lin asks Wang Lun to admit him. The boat line only explains how Lin crosses the water.', '林冲在席间请王伦接纳他。朱贵说船快来了，交代的是怎样渡水。')),
    q(B('Which role does Lin have when he meets Wang Lun?', '见到王伦时，林冲是什么身份？'), [
      B('The man in charge of Cangzhou camp', '沧州牢城营的管营'), B('The host of the feast', '宴席的主人'), B('A visitor asking to join the group', '请求入伙的来客'), B('An escort returning to the capital', '返回东京的公人')
    ], 2, B('He has reached Liangshan and asks to stay. Wang Lun controls entry to the group.', '林冲已到梁山，请求留下。能否入伙由王伦决定。')),
    q(B('The temple scene is Chapter 10 in your copy and Chapter 9 online. What should you check?', '手中书的山神庙情节在第十回，网上却在第九回。该核对什么？'), [
      B('The length of the chapter', '这一回的篇幅'), B('The heading and edition name', '回目和版本名称'), B('The color of the book cover', '书的封面颜色'), B('The video episode number', '电视剧的集数')
    ], 1, B('The 70-chapter edition puts the opening story in a prologue. The temple heading identifies the same scene.', '七十回本把开篇故事列作楔子。核对回目，仍能找到山神庙一段。')),
    q(B('When is it worth going back from a summary to the passage?', '什么情况下值得从梗概回到原文？'), [
      B('You need only the name of the book.', '只需要知道书名。'), B('You want to count the chapters.', '只想数全书有多少回。'), B('You want to find the cover picture.', '想找书的封面图。'), B('You want to know why Lin doubts the new post.', '想弄清林冲为什么对新差使起疑。')
    ], 3, B('His exchange with Li Xiao’er shows Lin’s doubt. The temple scene later explains his danger.', '林冲与李小二的对话写出了他的疑心。山神庙一段进一步交代了危险。'))
  ];

  Lab.ready(() => {
    const $ = id => document.getElementById(id);
    const l = Lab.L;
    const set = (id, pair) => { $(id).textContent = l(pair); };
    const start = { chapter: 2, step: 1 };
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const exhibit = $('exhibit');
    const range = $('reading-position');
    const editionButtons = [$('edition100'), $('edition70')];
    const clueButtons = [...document.querySelectorAll('.lin-clue')];
    const authoredTexts = [...document.querySelectorAll('main [data-zh]:not(.lin-sr)')].map(node =>
      B(node.dataset.en ?? node.textContent.trim(), node.dataset.zh));
    const roleLabel = B('Lin’s role here', '林冲此时的身份');
    const choiceLabel = B('Lin’s options', '眼前的选择');
    let position = { ...start };
    let comparison = false;
    let edition = 0;
    let drag = null;
    let snowPaused = false;
    let noteError = false;
    let pins = {};
    let drafts = {};
    let saved = {};
    let liveMessage;

    const join = (a, b, separator = ' · ') => B(a.en + separator + b.en, a.zh + separator + b.zh);
    const chapterLabel = index => B('Chapter ' + chapters[index].n, '第' + chapters[index].numeral + '回');
    const sceneAt = ({ chapter, step }) => chapters[chapter].scenes[step];
    const placeLabel = at => join(chapterLabel(at.chapter), locations[sceneAt(at)]);
    const positionLabel = at => l(join(placeLabel(at), steps[at.step]));
    const pageAt = ({ chapter, step }) => chapters[chapter].stops[step];
    const matches = (a, b) => a?.chapter === b.chapter && a?.step === b.step;
    const source = chapter => 'https://zh.wikisource.org/wiki/水滸傳_(100回本)/第0' + String(chapters[chapter].n).padStart(2, '0') + '回';
    const prior = () => position.step > 0 ? { chapter: position.chapter, step: position.step - 1 }
      : position.chapter > 0 ? { chapter: position.chapter - 1, step: 2 } : null;
    const announce = pair => {
      liveMessage = pair;
      $('lin-live').textContent = l(pair);
    };

    function makeButton(parent, className, action) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'lin-btn ' + className;
      button.addEventListener('click', action);
      parent.append(button);
      return button;
    }

    const chapterButtons = chapters.map((chapter, index) => {
      const button = makeButton($('chapter-buttons'), 'lin-chapter-button', () => {
        if (index !== position.chapter) select({ chapter: index, step: 0 });
      });
      button.append(document.createElement('small'), document.createElement('span'));
      return button;
    });
    const stepButtons = steps.map((_, step) => makeButton($('step-buttons'), '', () => select({ chapter: drag?.from.chapter ?? position.chapter, step })));

    function renderPins(updateCards = true) {
      for (const key of ['lin', 'reader']) {
        const active = matches(pins[key], position);
        const button = $('pin-' + key);
        button.textContent = l(key === 'lin'
          ? active ? labels.pinnedLin : labels.pinLin
          : active ? labels.pinnedReader : labels.pinReader);
        button.setAttribute('aria-pressed', String(active));
      }
      const keys = Object.keys(pins);
      set('pin-count', labels.pins[keys.length]);
      $('pin-empty').hidden = keys.length > 0;
      $('view-pins').hidden = keys.length === 0;
      if (!updateCards) return;

      const host = $('pin-cards');
      const focusedPin = document.activeElement?.closest('.lin-pin-card')?.dataset.pin;
      const focusedLocation = document.activeElement?.classList.contains('lin-pin-location');
      host.replaceChildren();
      for (const key of keys) {
        const pinned = pins[key];
        const card = document.createElement('article');
        card.className = 'lin-pin-card';
        card.dataset.pin = key;
        const heading = document.createElement('h4');
        heading.textContent = l(labels[key]);
        const loc = document.createElement('button');
        loc.type = 'button';
        loc.className = 'lin-btn lin-pin-location';
        loc.dataset.readLive = '';
        loc.textContent = positionLabel(pinned);
        loc.addEventListener('click', () => {
          select(pinned);
          focusExhibit();
        });
        const detail = document.createElement('p');
        detail.textContent = l(pageAt(pinned)[key]);
        card.append(heading, loc, detail);
        const remove = makeButton(card, '', () => {
          delete pins[key];
          renderPins();
          const next = host.querySelector('button');
          (next || $('pin-' + key)).focus();
          announce(labels.pins[Object.keys(pins).length]);
        });
        remove.textContent = l(labels.unpin);
        host.append(card);
        if (focusedPin === key) (focusedLocation ? loc : remove).focus({ preventScroll: true });
      }
    }

    function renderNote() {
      $('note-error').hidden = !noteError;
      $('note-text').value = drafts[Lab.lang] || '';
      const revision = saved[Lab.lang];
      $('saved-note').hidden = !revision;
      $('saved-text').textContent = revision || '';
    }

    function renderEdition() {
      editionButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === edition)));
      set('edition-number', editions[edition]);
    }

    function renderMotion() {
      $('snow-motion').hidden = !exhibit.hasAttribute('data-winter') || motion.matches;
      exhibit.classList.toggle('lin-paused', snowPaused);
      set('snow-motion', snowPaused ? labels.resume : labels.pause);
    }

    function renderPosition() {
      const { chapter, step } = position;
      const record = chapters[chapter];
      const data = pageAt(position);
      const scene = sceneAt(position);
      const voices = scene === 'temple' && step === 2;
      exhibit.dataset.scene = scene;
      exhibit.dataset.step = step;
      exhibit.toggleAttribute('data-winter', chapter >= 2);
      set('scene-marker', placeLabel(position));
      set('scene-line', data.line);
      $('scene-quote').hidden = !voices;
      set('scene-quote', voices ? data.excerpt : null);
      $('extra-evidence').hidden = !voices;
      set('extra-evidence', voices ? templeEvidence : null);
      set('scene-next', scene === 'temple' && step === 1 ? labels.voices : labels.next[step]);
      set('mode-label', steps[step]);
      set('chapter-heading', record.heading);
      $('chapter-summary').hidden = step !== 0;
      set('chapter-summary', record.summary);
      $('passage-block').hidden = !data.excerpt;
      set('passage', data.excerpt);
      set('passage-context', data.context);
      $('chapter-source').href = source(chapter);
      set('lin-role', data.role);
      set('lin-knows', data.lin);
      set('reader-knows', data.reader);
      set('lin-choices', data.options);
      $('to-note').hidden = scene !== 'feast';
      $('step-buttons').setAttribute('aria-label', l(labels.previous));

      chapterButtons.forEach((button, index) => {
        button.firstElementChild.textContent = l(chapterLabel(index));
        button.lastElementChild.textContent = l(chapters[index].place);
        button.setAttribute('aria-pressed', String(index === chapter));
      });
      stepButtons.forEach((button, index) => {
        button.textContent = l(steps[index]);
        button.setAttribute('aria-pressed', String(index === step));
      });
      clueButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(chapter === 2 && index === step)));
      $('worked-evidence').hidden = chapter !== 2;
      if (chapter === 2) set('worked-evidence', voices ? templeEvidence : data.excerpt || record.heading);
      range.value = chapter * steps.length + step;
      range.setAttribute('aria-valuetext', positionLabel(position));
      $('reading-value').textContent = l(join(chapterLabel(chapter), steps[step]));

      const before = prior();
      $('compare-toggle').disabled = !before;
      $('compare-toggle').setAttribute('aria-expanded', String(comparison && !!before));
      $('before-panel').hidden = !comparison || !before;
      if (before) {
        const past = pageAt(before);
        $('before-name').textContent = positionLabel(before);
        set('before-lin', past.lin);
        set('before-reader', past.reader);
        set('before-choices', past.options);
      }
      renderPins(false);
      renderMotion();
    }

    function cancelDrag() {
      if (!drag) return;
      position = drag.from;
      drag = null;
      renderPosition();
    }

    function select(to, message = pageAt(to).line) {
      cancelDrag();
      position = to;
      renderPosition();
      announce(message);
    }

    function focusExhibit() {
      $('scene-next').focus({ preventScroll: true });
      exhibit.scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' });
    }

    function returnToSnow(resetAll) {
      cancelDrag();
      comparison = false;
      snowPaused = false;
      if (resetAll) {
        noteError = false;
        pins = {};
        drafts = {};
        saved = {};
        edition = 0;
        document.querySelector('.lin-sample').open = false;
        renderEdition();
        renderNote();
        renderPins();
      }
      position = { ...start };
      renderPosition();
      if (!motion.matches) {
        exhibit.classList.remove('lin-motion');
        requestAnimationFrame(() => requestAnimationFrame(() => exhibit.classList.add('lin-motion')));
      }
      announce(resetAll ? labels.reset : labels.replay);
      focusExhibit();
    }

    range.addEventListener('pointerdown', event => {
      if (!drag && event.isPrimary && event.button === 0) drag = { from: position, pointerId: event.pointerId, cancelled: false };
    });
    range.addEventListener('input', () => {
      if (drag?.cancelled) {
        renderPosition();
        return;
      }
      const index = Number(range.value);
      position = { chapter: Math.floor(index / steps.length), step: index % steps.length };
      renderPosition();
    });
    window.addEventListener('pointerup', event => {
      if (event.pointerId === drag?.pointerId) drag = null;
    }, true);
    for (const eventName of ['pointercancel', 'lostpointercapture']) {
      window.addEventListener(eventName, event => {
        if (event.pointerId === drag?.pointerId) cancelDrag();
      }, true);
    }
    window.addEventListener('blur', cancelDrag);
    range.addEventListener('keydown', event => {
      if (event.key === 'Escape' && drag) {
        drag.cancelled = true;
        position = drag.from;
        renderPosition();
      }
    });
    $('scene-next').addEventListener('click', () => {
      const from = drag?.from ?? position;
      select({ chapter: from.chapter, step: (from.step + 1) % steps.length });
    });
    $('compare-toggle').addEventListener('click', () => {
      cancelDrag();
      comparison = !comparison;
      renderPosition();
    });
    $('replay').addEventListener('click', () => returnToSnow(false));
    $('reset').addEventListener('click', () => returnToSnow(true));
    $('snow-motion').addEventListener('click', () => {
      snowPaused = !snowPaused;
      renderMotion();
      announce(snowPaused ? labels.pauseStatus : labels.resumeStatus);
    });
    motion.addEventListener('change', renderMotion);
    for (const key of ['lin', 'reader']) {
      $('pin-' + key).addEventListener('click', () => {
        cancelDrag();
        if (matches(pins[key], position)) delete pins[key];
        else pins[key] = { ...position };
        renderPins();
        announce(labels.pins[Object.keys(pins).length]);
      });
    }
    $('open-evidence').addEventListener('click', () => {
      select({ chapter: 3, step: 2 });
      focusExhibit();
    });
    clueButtons.forEach((button, step) => button.addEventListener('click', () => {
      const record = chapters[2];
      select({ chapter: 2, step }, step === 2 ? templeEvidence : record.stops[step].excerpt || record.heading);
    }));
    $('note-text').addEventListener('input', event => {
      drafts[Lab.lang] = event.target.value;
      noteError = false;
      $('note-error').hidden = true;
    });
    $('save-note').addEventListener('click', () => {
      const value = (drafts[Lab.lang] || '').trim();
      if (!value) {
        noteError = true;
        $('note-error').hidden = false;
        $('note-text').focus();
        return;
      }
      noteError = false;
      saved[Lab.lang] = value;
      renderNote();
      announce(labels.saved);
    });
    editionButtons.forEach((button, i) => button.addEventListener('click', () => {
      edition = i;
      renderEdition();
    }));

    const portrait = $('lin-portrait');
    function showImageFallback() {
      portrait.hidden = true;
      $('portrait-fallback').hidden = false;
    }
    portrait.addEventListener('error', showImageFallback);
    if (portrait.complete && !portrait.naturalWidth) showImageFallback();

    Lab.onLang(() => {
      portrait.alt = Lab.lang === 'zh' ? portrait.dataset.altZh : 'Qing dynasty painted portrait of Lin Chong';
      renderPosition();
      renderPins();
      renderNote();
      renderEdition();
      if (liveMessage) set('lin-live', liveMessage);
    });

    const quiz = $('lin-quiz');
    Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
    const quizQuestion = quiz.querySelector('.qtext');
    const quizNext = quiz.querySelector('.qnext');
    const quizFeedback = quiz.querySelector('.feedback');
    quizQuestion.tabIndex = -1;
    quizFeedback.setAttribute('role', 'status');
    quizFeedback.classList.add('pline');
    quizNext.addEventListener('click', () => quizQuestion.focus());
    quiz.addEventListener('click', event => {
      if (event.target.closest('button.opt') && document.activeElement !== quizNext) quizNext.focus();
    });

    // The shared quiz registers its full pool. Add the other fixed states and the feedback wrappers.
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => {
        const incorrect = B('Not quite. Answer: ', '不对，正确答案：');
        const pairs = [
          ...authoredTexts, ...steps, ...editions, templeEvidence,
          ...Object.entries(labels).filter(([key]) => key !== 'pins').flatMap(([, value]) => [value].flat()),
          ...chapters.flatMap((chapter, chapterIndex) => [
            chapterLabel(chapterIndex), chapter.place, join(chapterLabel(chapterIndex), chapter.place, ' '),
            chapter.heading, chapter.summary,
            ...chapter.stops.flatMap((data, step) => {
              const place = placeLabel({ chapter: chapterIndex, step });
              return [place, ...Object.values(data).filter(Boolean),
                join(roleLabel, data.role, ' '), join(choiceLabel, data.options, ' ')];
            })
          ]),
          B('Correct!', '答对了！'), B('Next question', '下一题'), B('Play again ↺', '再来一轮 ↺'),
          ...questions.map(question => join(incorrect, question.options[question.answer], ''))
        ];
        const sample = document.createElement('p');
        sample.style.cssText = 'position:absolute;left:-10000px;top:0';
        document.body.append(sample);
        const seen = new Set();
        const rows = [];
        try {
          for (const pair of pairs) {
            const value = pair[Lab.lang];
            if (!value) continue;
            sample.textContent = value;
            const units = Lab.readUnits?.(sample);
            for (const part of units?.parts || [value]) {
              if (seen.has(part)) continue;
              seen.add(part);
              rows.push([part, Lab.lang]);
            }
          }
        } finally {
          sample.remove();
        }
        return rows;
      });
    }

    if ('IntersectionObserver' in window) {
      const watcher = new IntersectionObserver(([entry]) => {
        exhibit.classList.toggle('lin-offscreen', !entry.isIntersecting);
      });
      watcher.observe(exhibit.querySelector('.lin-stage-figure'));
    }
  });
})();
