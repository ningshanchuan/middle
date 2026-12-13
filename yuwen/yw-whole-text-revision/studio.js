(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const readPairs = [];
  const pair = (en, zh) => {
    readPairs.push([en, 'en'], [zh, 'zh']);
    return { en, zh };
  };
  const text = item => Lab.L(item);
  const show = (selector, item) => { $(selector).textContent = text(item); };
  const plain = value => value.replace(/<[^>]+>/g, '');
  const initialOrder = ['launch', 'finish', 'shop', 'rescue'];
  const revisedOrder = ['launch', 'rescue', 'finish'];

  const paragraphs = {
    launch: {
      name: pair('The launch', '纸船下水'),
      copy: pair('Rainwater trickled along the courtyard tiles. Xiaoyu set a paper boat in the water. It sailed two tiles before its nose caught under a wet leaf.', '雨水沿着院子的砖缝流。小雨把纸船放进细流里。纸船刚漂过两块砖，船头就卡在湿叶子下面。'),
      note: pair('The launch introduces Xiaoyu and gives the boat a problem.', '这一段写小雨放船，也交代了纸船遇到的麻烦。')
    },
    finish: {
      name: pair('Sailing again', '纸船再出发'),
      copy: pair('The boat floated past the last tile. Its white sail shone in the puddle’s reflection. Xiaoyu followed it to the edge of the courtyard.', '纸船漂过最后一块砖。水洼里映着亮亮的白帆。小雨跟着它，一直走到院子边上。'),
      note: pair('The white sail reflected in the puddle helps readers picture the boat floating away.', '结尾写水洼里映着白帆，让读者想象纸船漂走的样子。')
    },
    shop: {
      name: pair('The shop umbrellas', '小店门口的伞'),
      copy: pair('Across the lane, the shopkeeper propped three umbrellas by the door. One had yellow stripes as wide as ribbons.', '巷子对面，店主把三把伞靠在门边。其中一把的黄色条纹有缎带那么宽。'),
      note: pair('The umbrellas could enrich a story about the street after rain. Here they take attention away from the rescue.', '雨后的街巷可以写这几把伞。放在这里，读者的注意力会从救船转到小店。')
    },
    rescue: {
      name: pair('The rescue', '救出纸船'),
      copy: pair('Xiaoyu found a twig beside a flowerpot.', '小雨在花盆边找到一根细树枝。'),
      note: pair('The twig explains how the boat gets moving again.', '树枝交代了纸船怎样重新漂起来。')
    }
  };

  const bridge = pair('The wet leaf still pinned the boat.', '湿叶子还压着船头。');
  const longSentence = pair('She slowly and carefully used the twig to very gently lift up the leaf a little bit.', '她用树枝慢慢地、小心地把叶子轻轻地往上抬起了一点点。');
  const shortSentence = pair('She slipped the twig under the leaf and lifted it.', '她把树枝探到叶子底下，轻轻一挑。');
  const purposeExample = pair('Show how Xiaoyu frees a stuck paper boat.', '写清楚小雨怎样救出被卡住的纸船。');
  const join = (parts, lang) => parts.join(lang === 'zh' ? '' : ' ');
  const rescueCopy = (addBridge, polish, lang) => join([
    ...(addBridge ? [bridge[lang]] : []), paragraphs.rescue.copy[lang],
    (polish ? shortSentence : longSentence)[lang]
  ], lang);

  const roles = {
    unset: pair('Mark the paragraph’s job', '标记段落的作用'),
    set: pair('Sets up the problem', '交代起因'),
    action: pair('Shows the action', '推进故事'),
    end: pair('Closes the story', '收束全文'),
    aside: pair('Shifts attention elsewhere', '转到别的话题')
  };

  const passes = {
    focus: {
      example: pair('A white sail. A trapped boat. Three umbrellas across the lane.', '一面白帆，一只被卡住的船，巷子对面还有三把伞。'),
      title: pair('Choose details that fit the story’s purpose', '围绕中心选材料'),
      tip: pair('Try setting the umbrella paragraph aside. Mark the jobs of the remaining paragraphs as you read.', '试着暂存小店门口的伞那一段。再读剩下的段落，标出每段的作用。'),
      explanation: pair('Purpose is what you want readers to understand or feel. Focus means choosing details that serve it. The white sail helps readers picture the boat’s escape. The umbrellas could suit a story about the whole street. A reverse outline lists each paragraph’s job after you write your draft.', '写作目的，是你想让读者明白什么、感受到什么。选材要围绕中心。白帆让读者看见纸船脱困的样子。那三把伞更适合写进一篇描写雨后街巷的文章。写完初稿后，再逐段概括各段的作用，就是列反向提纲。')
    },
    structure: {
      example: pair('The leaf traps the boat. The twig lifts the leaf. The boat sails on.', '湿叶子卡住船头。树枝挑开叶子。纸船继续漂向前。'),
      title: pair('Show what happened and why', '让读者看清前因后果'),
      tip: pair('Drag a paragraph by its grip, or use its up and down arrows. Try putting the rescue before the ending.', '按住把手拖动整段，也可以点上下箭头。试着把救船移到结尾前。'),
      explanation: pair('Structure is how the parts are arranged. A coherent story makes their connections clear. Moving the rescue puts the cause before its effect. A transition links two parts. Mentioning the wet leaf again shows why Xiaoyu looks for a twig.', '结构是文章各部分的安排。前后关联清楚，文章就连贯。移好救船段，就能先写原因，再写结果。衔接把前后两部分连起来。这里再提到卡住纸船的湿叶子，读者就明白小雨为什么要找树枝。')
    },
    expression: {
      example: pair('“Very gently lift up” becomes “slipped the twig under the leaf and lifted it.”', '改稿用了“把树枝探到叶子底下，轻轻一挑”。'),
      title: pair('Make the action visible', '把动作写清楚'),
      tip: pair('Try the two rescue sentences in the panel below. Listen for what each one lets you picture.', '试换下面救船段的两个句子。读一读，留意每句能让你想象出怎样的动作。'),
      explanation: pair('Precise wording names the action so readers can picture it. Keep a useful detail even if it adds a few words. Check punctuation after the larger changes.', '准确的用词能让读者看见动作。能说明动作的细节，哪怕多几个字，也值得保留。大处改完，再检查标点。')
    }
  };

  const ui = {
    heroDraft: pair('Four paragraphs lie loose. The boat sails away before readers see it get free.', '四个段落散开着。读者先看见船漂走，后来才看到它怎样脱困。'),
    heroFold: pair('Three slips fold into a boat. In the revised story, the rescue comes before the boat sails away. The umbrella paragraph stays on shore to show it was set aside.', '改稿的三个段落叠成一只船。故事先写救船，再写纸船漂走。写伞的一段留在岸边，表示暂存。'),
    heroFolding: pair('Watch the rescue move ahead of the ending. The umbrella paragraph slips onto the shore.', '留意救船段怎样移到结尾前。写伞的那段滑到了岸边。'),
    pause: pair('Pause fold', '暂停折叠'),
    resume: pair('Play fold', '播放折叠'),
    replay: pair('Replay fold', '重播折叠'),
    aside: pair('Set aside', '暂存本段'),
    restore: pair('Restore to draft', '放回稿件'),
    up: pair('Move paragraph up', '上移本段'),
    down: pair('Move paragraph down', '下移本段'),
    last: pair('Keep one paragraph on the page to compare.', '稿件里留一段，方便前后对照。'),
    addBridge: pair('Add a sentence about the wet leaf', '加一句写湿叶子的衔接'),
    removeBridge: pair('Remove the leaf reminder', '去掉这句衔接'),
    shorten: pair('Use the shorter sentence', '换成更精练的句子'),
    restoreWords: pair('Bring back the first sentence', '换回初稿的句子'),
    rescueBefore: pair('Readers see how the boat gets free before they see it sail away.', '读者先看见纸船怎样脱困，再看见它漂走。'),
    rescueAfter: pair('Readers see the boat sail away before they learn how it got free.', '读者先看见纸船漂走，后来才知道它怎样脱困。'),
    launchLate: pair('The rescue comes before the boat gets stuck. A time cue could signal a jump back.', '故事先写救船，再写船被卡住。可以用时间提示交代这里回到了过去。'),
    noChain: pair('A boat scene is off the route. Read the remaining draft for any missing event.', '有一段写纸船的情节暂存了。试读剩下的稿件，留意有没有少交代一件事。'),
    launchAfter: pair('The reminder comes before the boat gets stuck. Move the rescue after the launch to link them.', '衔接句出现时，纸船还没被卡住。把救船段移到放船段之后，两段就能接上。'),
    beside: pair('The launch is set aside. Restore it to connect the reminder to the trapped boat.', '放船段暂存了。把它放回来，衔接句才能接住前面的情节。'),
    leafNear: pair('The launch and rescue now meet at the wet leaf. The added sentence reminds readers that the wet leaf is still trapping the boat.', '放船段和救船段都写到湿叶子。衔接句提醒读者，湿叶子还卡着纸船。'),
    leafFar: pair('The added sentence repeats the wet leaf from the launch. Read the paragraphs in between and see if you still remember where the boat got stuck.', '衔接句提到放船段里的湿叶子。读一读中间的段落，看看还能不能记起纸船在哪里卡住了。'),
    rescueParked: pair('Restore the rescue to see this edit in the current draft.', '把救船段放回稿件，就能在当前稿里看到这处改动。'),
    moved: pair('Paragraph moved. The story route shows the new order.', '段落已移动。故事路线显示了新的顺序。'),
    restored: pair('The paragraph is back in the draft.', '这段已经放回稿件。'),
    polishDone: pair('The shorter sentence shows where the twig goes and what Xiaoyu does next.', '改句交代了树枝伸到哪里，也写清了小雨接下来的动作。'),
    polishStart: pair('The first sentence repeats how careful she was. Try using one verb that shows the action.', '初稿反复写动作很轻、很小心。试着用一个具体动词来写。'),
    reset: pair('The first draft is back.', '已恢复初稿。'),
    applied: pair('The sample revision is on the desk.', '示例改稿已放到编辑台。'),
    reading: pair('Reading the draft aloud.', '正在试读稿件。'),
    complete: pair('Finished reading.', '试读结束。'),
    stopped: pair('Reading stopped.', '已停止试读。'),
    speechUnavailable: pair('Reading ended early. Try again or check the browser’s voice settings.', '试读中途停止了。可以重试，或检查浏览器的语音设置。'),
    saved: pair('Draft saved in this browser.', '草稿已保存在当前浏览器。'),
    local: pair('Drafts stay in this browser.', '草稿只保存在当前浏览器。'),
    memory: pair('Storage is unavailable. Download a copy before leaving.', '浏览器暂时无法保存。离开前请下载一份。'),
    copied: pair('First draft copied. Your revision is ready to edit.', '已复制初稿，可以开始修改。'),
    exported: pair('Text file ready.', '文本文件已生成。'),
    originalLabel: pair('My first draft', '我的初稿'),
    revisionLabel: pair('My revised draft', '我的改稿'),
    noteLabel: pair('My revision note', '我的修改说明'),
    voiceSettings: pair('Read-aloud voice', '朗读声音'),
    imageAlt: pair('Handwritten page of Frankenstein with crossings-out and additions.', '《弗兰肯斯坦》手稿的一页，有划掉和补写的字。')
  };

  const quiz = [
    {
      q: pair('Which purpose would help you revise the paper-boat story?', '哪一句写作目的最能指导你修改纸船故事？'),
      options: [pair('Use some long words.', '多用几个长词。'), purposeExample, pair('Describe every object in the courtyard.', '把院子里的每样东西都写进去。')],
      answer: 1, explain: pair('A clear purpose helps you decide which actions and details belong.', '写清救船这件事，就有了取舍动作和细节的依据。')
    },
    {
      q: pair('A lost-key story pauses for a full paragraph about a bakery menu. Which edit keeps the story focused on the search?', '找钥匙的故事中间插了一整段面包店菜单。怎样修改能突出中心？'),
      options: [pair('Set the menu aside and reread the key search.', '先暂存菜单段，再读一遍找钥匙的经过。'), pair('Add two more pastries to the menu.', '在菜单里再加两种点心。'), pair('Correct the menu’s commas first.', '先改菜单里的逗号。')],
      answer: 0, explain: pair('Setting aside the menu lets you hear whether the search holds together on its own.', '暂存菜单段，再试读找钥匙的经过，就能看出主线是否连贯。')
    },
    {
      q: pair('You want to show a repair in time order. Where does “I tightened the screw” fit?', '你想按时间顺序写修理经过。“我拧紧了螺丝”放在哪里合适？'),
      options: [pair('After the wheel runs quietly.', '放在车轮不再响之后。'), pair('Before the narrator notices a problem.', '放在发现问题之前。'), pair('Between finding the loose screw and testing the wheel.', '放在发现螺丝松动之后、试转车轮之前。')],
      answer: 2, explain: pair('The repair follows the discovery. The test shows what happened because of the repair.', '先发现问题，再动手修理，最后检验修理的结果。')
    },
    {
      q: pair('One paragraph ends with a wet leaf trapping the boat. Which opening carries that detail forward?', '上一段结尾写湿叶子卡住了船。哪一句开头接住了这条线索？'),
      options: [pair('The shop door was blue.', '小店的门是蓝色的。'), pair('To lift the leaf, Xiaoyu looked for a twig.', '为了拨开叶子，小雨开始找树枝。'), pair('Another thing happened.', '又发生了一件事。')],
      answer: 1, explain: pair('“The leaf” recalls the problem. Looking for a twig introduces the next action.', '“叶子”接住前文的麻烦，找树枝引出了接下来的行动。')
    },
    {
      q: pair('Which edit makes “I fixed the crooked sign” easier to picture?', '哪一种改法能让读者想象出“我修好了歪掉的牌子”的过程？'),
      options: [pair('I straightened the sign and wedged a stone under its left foot.', '我扶正牌子，在左脚下垫了一块石头。'), pair('I really fixed the very crooked sign.', '我确实把那块特别歪的牌子修好了。'), pair('I did something to it.', '我对它做了一点处理。')],
      answer: 0, explain: pair('The verbs “straightened” and “wedged” show what the writer did and where.', '“扶正”和“垫”写出了动作，还交代了石头垫在哪里。')
    },
    {
      q: pair('The ending arrives too early, and one sentence repeats a word. Which change should come first?', '结尾出现得太早，还有一句话用了重复的词。先改哪一处？'),
      options: [pair('Replace the repeated word.', '换掉重复的词。'), pair('Rewrite the title with a fancier word.', '给标题换一个更华丽的词。'), pair('Move the ending to where its events make sense.', '把结尾移到符合事件发展的地方。')],
      answer: 2, explain: pair('Paragraph order shapes the whole reading. Polish the wording once the reader can follow the story.', '段落顺序影响整篇文章。先让读者跟上事情的经过，再推敲字句。')
    },
    {
      q: pair('Which revision note gives evidence of what changed and why it helps?', '哪一则修改说明具体写出了改动，也说清了它的作用？'),
      options: [pair('I made everything better.', '我把全文改好了。'), pair('I moved the rescue ahead of the ending so the reader sees what freed the boat.', '我把救船段移到结尾前，让读者先明白船是怎样脱困的。'), pair('The second version seems longer.', '第二稿好像更长了。')],
      answer: 1, explain: pair('The note tells where the rescue paragraph moved and what readers learn before the boat sails away.', '便签说明救船段移到了哪里，也指出读者会在纸船漂走前知道它是怎样脱困的。')
    },
    {
      q: pair('You open with the boat already free to create suspense. What helps readers follow the flashback?', '你想制造悬念，开头就写纸船已经脱困。怎样让读者看懂接下来的倒叙？'),
      options: [pair('Start the earlier scene with a clear time cue like “A minute earlier.”', '用“一分钟前”这样的时间提示引出之前的场景。'), pair('Remove every clue about time.', '删掉所有时间线索。'), pair('Describe the shop awning in detail.', '详细描写店铺的遮雨棚。')],
      answer: 0, explain: pair('A time cue makes the jump clear. The rescue can still unfold with suspense.', '时间提示让读者知道叙述回到了过去，接下来仍然可以带着悬念读救船的经过。')
    }
  ];

  const state = { order: [...initialOrder], parked: [], role: {}, pass: 'focus', bridge: false, polish: false, notice: null };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let foldProgress = reduced.matches ? 1 : 0;
  let foldFrame = 0;
  let foldTimer = 0;
  let foldPieces;
  let drag;
  let readingToken = 0;
  let isReading = false;
  let readingStatus = null;

  function renderHeroLabels() {
    $('#show-draft').setAttribute('aria-pressed', String(foldProgress === 0));
    $('#show-fold').setAttribute('aria-pressed', String(foldProgress === 1));
    $('#motion').hidden = reduced.matches;
    show('#motion', foldFrame ? ui.pause : foldProgress === 1 ? ui.replay : ui.resume);
    show('#river-caption', foldProgress === 0 ? ui.heroDraft : foldProgress === 1 ? ui.heroFold : ui.heroFolding);
  }

  function drawFold(progress) {
    foldProgress = progress;
    const percent = Math.round(progress * 100);
    $('#fold-progress').value = percent;
    $('#fold-value').textContent = `${percent}%`;
    const eased = progress * progress * (3 - 2 * progress);
    for (const { piece, loose, joined } of foldPieces) {
      const coords = loose.map((start, i) => `${start + (joined[i] - start) * eased}%`);
      const vertices = [];
      for (let i = 0; i < coords.length; i += 2) vertices.push(`${coords[i]} ${coords[i + 1]}`);
      piece.style.clipPath = `polygon(${vertices.join(', ')})`;
    }
    $('#river-scene').style.setProperty('--leaf-offset', String(eased));
  }

  function stopFold() {
    clearTimeout(foldTimer);
    cancelAnimationFrame(foldFrame);
    foldFrame = 0;
  }

  function seekFold(progress) {
    stopFold();
    drawFold(progress);
    renderHeroLabels();
  }

  function playFold() {
    if (reduced.matches) return;
    if (foldProgress === 1) drawFold(0);
    const start = performance.now() - foldProgress * 1450;
    function step(now) {
      const progress = Math.min(1, Math.max(0, (now - start) / 1450));
      const wasAtStart = foldProgress === 0;
      drawFold(progress);
      foldFrame = progress < 1 ? requestAnimationFrame(step) : 0;
      if (wasAtStart || !foldFrame) renderHeroLabels();
    }
    foldFrame = requestAnimationFrame(step);
    renderHeroLabels();
  }

  function renderCopy(id, current = true) {
    if (id !== 'rescue') return text(paragraphs[id].copy);
    const revised = current && state.polish;
    return join([
      ...(current && state.bridge ? [`<mark>${text(bridge)}</mark>`] : []),
      text(paragraphs.rescue.copy),
      revised ? `<mark>${text(shortSentence)}</mark>` : text(longSentence)
    ], Lab.lang);
  }

  function renderCard(id, index, parked = false) {
    const p = paragraphs[id];
    const marking = state.pass === 'focus' && !parked;
    const moving = state.pass === 'structure' && !parked;
    const selectedRole = state.role[id] || 'unset';
    const button = (action, label, glyph) => `<button class="rev-button" type="button" data-action="${action}" aria-label="${text(label)}" title="${text(label)}">${glyph}</button>`;
    const tag = parked ? 'article' : 'li';
    return `<${tag} class="paragraph-card" data-id="${id}">
      <h3 tabindex="-1">${text(p.name)}</h3>
      <p class="story-copy">${renderCopy(id)}</p>
      <div class="card-foot">
        ${marking ? `<label class="role"><span class="sr">${text(roles.unset)}</span><select data-action="role">${Object.entries(roles).map(([key, label]) => `<option value="${key}"${key === selectedRole ? ' selected' : ''}>${text(label)}</option>`).join('')}</select></label>` : ''}
        ${moving && state.order.length > 1 ? `<span class="rev-button handle" aria-hidden="true">⠿</span>${index === 0 ? '' : button('up', ui.up, '↑')}${index === state.order.length - 1 ? '' : button('down', ui.down, '↓')}` : ''}
        ${marking || parked ? `<button class="rev-button" type="button" data-action="${parked ? 'restore' : 'aside'}">${text(parked ? ui.restore : ui.aside)}</button>` : ''}
      </div>
      ${!marking && selectedRole !== 'unset' ? `<p class="role-note">${text(roles[selectedRole])}</p>` : ''}
      ${marking && selectedRole !== 'unset' ? `<p class="role-note">${text(p.note)}</p>` : ''}
    </${tag}>`;
  }

  function renderCards(focus) {
    const list = $('#paragraphs');
    if (drag) endDrag({ pointerId: drag.pointer });
    const animate = focus && focus.action !== 'role' && !reduced.matches;
    const pageTop = el => el.getBoundingClientRect().top + window.scrollY;
    const previous = animate ? new Map([...list.children].map(el => [el.dataset.id, pageTop(el)])) : null;
    list.innerHTML = state.order.map((id, i) => renderCard(id, i)).join('');
    $('#parked').hidden = !state.parked.length;
    $('#parked-cards').innerHTML = state.parked.map(({ id }) => renderCard(id, 0, true)).join('');
    if (focus) {
      const card = $(`.paragraph-card[data-id="${focus.id}"]`);
      const target = card?.querySelector(`[data-action="${focus.action}"]`) || card?.querySelector('[data-action]') || card?.querySelector('h3');
      target?.focus({ preventScroll: focus.action === 'role' });
    }
    if (previous) {
      for (const el of list.children) {
        const change = previous.get(el.dataset.id) - pageTop(el);
        if (Number.isFinite(change) && change) el.animate?.([{ transform: `translateY(${change}px)` }, { transform: 'none' }], { duration: 310, easing: 'cubic-bezier(.2,.8,.25,1)' });
      }
    }
  }

  function renderPanel() {
    const data = passes[state.pass];
    for (const button of $$('[data-pass]')) button.setAttribute('aria-pressed', String(state.pass === button.dataset.pass));
    for (const key of Object.keys(passes)) $(`#${key}-tools`).hidden = key !== state.pass;
    show('#pass-example', data.example);
    show('#pass-title', data.title);
    show('#pass-tip', data.tip);
    show('#pass-explanation', data.explanation);
    show('#purpose-example', purposeExample);
    const rescue = state.order.indexOf('rescue');
    const finish = state.order.indexOf('finish');
    const launch = state.order.indexOf('launch');
    let route = ui.rescueBefore;
    if ([launch, rescue, finish].includes(-1)) route = ui.noChain;
    else if (launch > rescue) route = ui.launchLate;
    else if (rescue > finish) route = ui.rescueAfter;
    const connection = launch < 0 ? ui.beside : launch > rescue ? ui.launchAfter : launch + 1 === rescue ? ui.leafNear : ui.leafFar;
    $('#sequence').innerHTML = state.order.map(id => `<li data-scene="${id}"><span>${text(paragraphs[id].name)}</span></li>`).join('');
    if ($('#route-note').textContent !== text(route)) show('#route-note', route);
    $('#bridge').disabled = rescue < 0;
    $('#bridge').setAttribute('aria-pressed', String(state.bridge));
    show('#bridge', state.bridge ? ui.removeBridge : ui.addBridge);
    $('#polish').setAttribute('aria-pressed', String(state.polish));
    $('#polish').disabled = rescue < 0;
    show('#polish', state.polish ? ui.restoreWords : ui.shorten);
    $('#sentence-preview').innerHTML = state.polish
      ? `<p><s>${text(longSentence)}</s></p><p><mark>${text(shortSentence)}</mark></p>` : `<p>${text(longSentence)}</p>`;
    let context = state.notice;
    if (!context && state.pass === 'structure') context = rescue < 0 ? ui.rescueParked : state.bridge ? connection : null;
    if (!context && state.pass === 'expression') context = rescue < 0 ? ui.rescueParked : state.polish ? ui.polishDone : ui.polishStart;
    $('#context-note').textContent = context ? text(context) : '';
  }

  function renderProof() {
    $('#before-text').innerHTML = initialOrder.map(id => `<p>${renderCopy(id, false)}</p>`).join('');
    $('#after-text').innerHTML = state.order.map(id => `<p>${renderCopy(id)}</p>`).join('');
    $('#proof-key').hidden = !(state.bridge || state.polish) || !state.order.includes('rescue');
  }

  function showReadingStatus() {
    $('#reading-status').textContent = readingStatus ? text(readingStatus) : '';
    $('#stop-reading').setAttribute('aria-disabled', String(!isReading));
  }

  function stopReading(status) {
    readingToken += 1;
    if (isReading) Lab.stopSpeech();
    isReading = false;
    $$('.proof-page .reading').forEach(el => el.classList.remove('reading'));
    readingStatus = status;
    showReadingStatus();
  }

  function readDraft(selector) {
    stopReading();
    const token = readingToken;
    const lines = [...$(selector).querySelectorAll('p:not(.sr)')];
    const lang = Lab.lang;
    let i = 0;
    isReading = true;
    readingStatus = ui.reading;
    showReadingStatus();
    function next(ok = true) {
      if (token !== readingToken) return;
      if (!ok || i === lines.length) {
        stopReading(ok ? ui.complete : lang === Lab.lang ? ui.speechUnavailable : ui.stopped);
        return;
      }
      lines[i - 1]?.classList.remove('reading');
      const line = lines[i++];
      line.classList.add('reading');
      const copy = line.cloneNode(true);
      copy.querySelectorAll('rt,rp,[aria-hidden="true"]').forEach(el => el.remove());
      Lab.speak(copy.textContent, { lang, inner: true, onend: next });
    }
    next();
  }

  function render(focus) {
    if (isReading) stopReading(ui.stopped);
    renderCards(focus);
    renderPanel();
    renderProof();
  }

  function move(id, index, action) {
    const from = state.order.indexOf(id);
    if (index < 0 || index >= state.order.length || index === from) return;
    state.order.splice(from, 1);
    state.order.splice(index, 0, id);
    state.notice = state.bridge ? null : ui.moved;
    render({ id, action });
  }

  function handleCardClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const card = button.closest('.paragraph-card');
    const { id } = card.dataset;
    const { action } = button.dataset;
    const at = state.order.indexOf(id);
    state.notice = null;
    if (action === 'up' || action === 'down') {
      move(id, at + (action === 'up' ? -1 : 1), action);
    } else if (action === 'aside') {
      if (state.order.length === 1) {
        state.notice = ui.last;
        renderPanel();
        return;
      }
      state.parked.push({ id, before: state.order[at + 1], after: state.order[at - 1] });
      state.order.splice(at, 1);
      state.notice = paragraphs[id].note;
      render({ id, action: 'restore' });
    } else if (action === 'restore') {
      const [item] = state.parked.splice(state.parked.findIndex(item => item.id === id), 1);
      const before = state.order.indexOf(item.before);
      const after = state.order.indexOf(item.after);
      const index = before >= 0 ? before : after >= 0 ? after + 1 : state.order.length;
      state.order.splice(index, 0, id);
      state.notice = ui.restored;
      render({ id, action: 'aside' });
    }
  }

  function startDrag(event) {
    const grip = event.target.closest('.handle');
    if (!grip || !event.isPrimary || event.button !== 0) return;
    const card = grip.closest('li');
    const box = card.getBoundingClientRect();
    drag = { card, grip, start: event.clientY, center: box.top + box.height / 2, pointer: event.pointerId, index: state.order.indexOf(card.dataset.id) };
    grip.setPointerCapture(event.pointerId);
  }

  function dragOver(event) {
    if (drag?.pointer !== event.pointerId) return;
    const distance = event.clientY - drag.start;
    if (Math.abs(distance) < 5 && !drag.active) return;
    drag.active = true;
    drag.card.classList.add('dragging');
    const others = [...$('#paragraphs').children].filter(el => el !== drag.card);
    drag.index = others.filter(el => {
      const rect = el.getBoundingClientRect();
      return drag.center + distance > rect.top + rect.height / 2;
    }).length;
    for (const el of others) el.classList.toggle('target', el === others[drag.index]);
    others.at(-1)?.classList.toggle('target-end', drag.index === others.length);
    drag.card.style.transform = `translateY(${distance}px)`;
  }

  function endDrag(event, commit = false) {
    if (drag?.pointer !== event.pointerId) return;
    const { card, grip, index, active } = drag;
    drag = null;
    if (grip.hasPointerCapture(event.pointerId)) grip.releasePointerCapture(event.pointerId);
    card.classList.remove('dragging');
    card.style.transform = '';
    $$('.paragraph-card:is(.target,.target-end)').forEach(el => el.classList.remove('target', 'target-end'));
    if (commit && active) move(card.dataset.id, index, 'up');
  }

  const storageKey = 'yw-whole-text-revision:draft:v1';
  const fields = ['own-original', 'own-revision', 'own-note'];
  const field = id => document.getElementById(id);
  let storageStatus = ui.local;

  function syncDraft() {
    $('#start-revision').disabled = !field(fields[0]).value.trim() || !!field(fields[1]).value.trim();
    $('#export').disabled = !fields.some(id => field(id).value.trim());
    show('#storage-status', storageStatus);
  }

  function saveDraft(status = ui.saved) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(fields.map(id => field(id).value)));
      storageStatus = status;
    } catch {
      storageStatus = ui.memory;
    }
    syncDraft();
  }

  function exportDraft() {
    const labels = [ui.originalLabel, ui.revisionLabel, ui.noteLabel];
    const contents = fields.map((id, i) => `${text(labels[i])}\r\n${field(id).value}`).join('\r\n\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', contents], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = Lab.lang === 'zh' ? '修改记录.txt' : 'revision-notebook.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    storageStatus = ui.exported;
    syncDraft();
  }

  // The catalog hides upcoming topics from Lab.topic until release.
  function renderBreadcrumb() {
    const crumb = $('.lab-nav .crumb');
    const entry = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    if (Lab.topic || !crumb || !entry) return;
    let item = crumb.querySelector('.t');
    if (!item) {
      item = document.createElement('span');
      item.className = 't';
      item.setAttribute('aria-current', 'page');
      crumb.append(item);
    }
    item.textContent = `/ ${text(entry)}`;
    document.title = `${text(entry)} · ${text(Lab.UI.home)}`;
  }

  // Include controls and closed notes, which the shared block reader may skip.
  const staticRows = $$('main [data-zh], main [data-zh-html]').flatMap(el => [
    [el.dataset.en || plain((el.dataset.enHtml || el.innerHTML).replace(/<br\s*\/?\s*>/gi, ' ')).replace(/\s+/g, ' ').trim(), 'en'],
    [el.dataset.zh || plain(el.dataset.zhHtml), 'zh']
  ]);
  const rescueRows = ['en', 'zh'].flatMap(lang => [
    [rescueCopy(false, false, lang), lang], [rescueCopy(false, true, lang), lang],
    [rescueCopy(true, false, lang), lang], [rescueCopy(true, true, lang), lang]
  ]);
  const quizRows = new Set(quiz.flatMap(q => [q.q, ...q.options, q.explain]));
  const pool = [...quizRows].flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  const quizKeys = new Set(pool.map(([copy, lang]) => `${lang}|${copy}`));
  for (const lang of ['en', 'zh']) {
    // Shared quiz feedback joins the prefix to the correct answer on a missed question.
    for (const q of quiz) pool.push([Lab.UI.wrong[lang] + q.options[q.answer][lang], lang]);
    for (const key of ['right', 'nextQ', 'again']) pool.push([Lab.UI[key][lang], lang]);
  }
  const navRows = $$('main [data-nav]').flatMap(el => [[el.dataset.nav, 'en'], [el.dataset.navZh, 'zh']]);
  const storyRows = readPairs.filter(([copy, lang]) => !quizKeys.has(`${lang}|${copy}`) || copy === purposeExample[lang]);
  Lab.readAll(() => [...staticRows, ...navRows, ...rescueRows, ...storyRows, [Lab.UI.theme.en, 'en'], [Lab.UI.theme.zh, 'zh']]);
  Lab.registerPool(pool);

  Lab.ready(() => {
    const list = $('#paragraphs');
    foldPieces = $$('.paper-fleet .fold').map(piece => {
      const style = getComputedStyle(piece);
      const points = name => style.getPropertyValue(name).match(/\d+(?:\.\d+)?/g).map(Number);
      return { piece, loose: points('--loose'), joined: points('--joined') };
    });
    drawFold(foldProgress);
    $('#show-draft').onclick = () => seekFold(0);
    $('#show-fold').onclick = () => seekFold(1);
    $('#fold-progress').oninput = event => seekFold(event.target.valueAsNumber / 100);
    $('#motion').onclick = () => {
      const playing = foldFrame;
      stopFold();
      if (!playing) playFold();
      else renderHeroLabels();
    };
    reduced.addEventListener('change', () => seekFold(reduced.matches ? 1 : foldProgress));
    if (!reduced.matches) foldTimer = setTimeout(playFold, 420);

    for (const btn of $$('[data-pass]')) btn.onclick = () => {
      state.pass = btn.dataset.pass;
      state.notice = null;
      render();
    };
    $('#sample-purpose').onclick = () => { $('#purpose').value = text(purposeExample); $('#purpose').focus(); };
    $('#reset').onclick = () => {
      Object.assign(state, { order: [...initialOrder], parked: [], role: {}, bridge: false, polish: false, notice: ui.reset });
      $('#purpose').value = '';
      render();
    };
    $('#load-example').onclick = () => {
      Object.assign(state, { order: [...revisedOrder], parked: [{ id: 'shop', after: 'finish' }], role: { launch: 'set', rescue: 'action', finish: 'end', shop: 'aside' }, bridge: true, polish: true, notice: ui.applied });
      $('#purpose').value = text(purposeExample);
      render();
      $('#workshop').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
      $('[data-pass][aria-pressed="true"]').focus({ preventScroll: true });
    };
    for (const key of ['bridge', 'polish']) $(`#${key}`).onclick = () => {
      state[key] = !state[key];
      state.notice = null;
      render();
    };
    list.addEventListener('click', handleCardClick);
    $('#parked-cards').addEventListener('click', handleCardClick);
    list.addEventListener('change', event => {
      const select = event.target;
      if (select.dataset.action !== 'role') return;
      const { id } = select.closest('li').dataset;
      state.role[id] = select.value;
      state.notice = null;
      render({ id, action: 'role' });
    });
    list.addEventListener('pointerdown', startDrag);
    list.addEventListener('pointermove', dragOver);
    list.addEventListener('pointerup', event => endDrag(event, true));
    list.addEventListener('pointercancel', event => endDrag(event));
    list.addEventListener('lostpointercapture', event => endDrag(event));
    $('#read-before').onclick = () => readDraft('#before-text');
    $('#read-after').onclick = () => readDraft('#after-text');
    $('#stop-reading').onclick = () => { if (isReading) stopReading(ui.stopped); };
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (isReading) stopReading(ui.stopped);
      if (drag) endDrag({ pointerId: drag.pointer });
    }, true);
    $('#ink-toggle').onclick = event => {
      const visible = $('.manuscript-page').classList.toggle('show-ink');
      event.currentTarget.setAttribute('aria-pressed', String(visible));
      $('#ink-key').hidden = !visible;
    };
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (Array.isArray(saved)) fields.forEach((id, i) => {
        if (typeof saved[i] === 'string') field(id).value = saved[i].slice(0, field(id).maxLength);
      });
    } catch {
      storageStatus = ui.memory;
    }
    for (const id of fields) field(id).addEventListener('input', () => saveDraft());
    $('#start-revision').onclick = () => {
      field(fields[1]).value = field(fields[0]).value;
      saveDraft(ui.copied);
      field(fields[1]).focus();
    };
    $('#export').onclick = exportDraft;
    const quizBox = $('#quiz');
    Lab.quiz(quizBox, quiz, { count: quiz.length });
    const question = $('.qtext');
    const next = $('.qnext');
    question.tabIndex = -1;
    $('.feedback').id = 'quiz-feedback';
    $('.explain').id = 'quiz-explanation';
    next.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    quizBox.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
  });

  Lab.onLang(() => {
    renderBreadcrumb();
    if ($('#purpose').value === purposeExample.en || $('#purpose').value === purposeExample.zh) $('#purpose').value = text(purposeExample);
    renderHeroLabels();
    render();
    showReadingStatus();
    syncDraft();
    $('.archive-photo img').alt = text(ui.imageAlt);
    for (const [selector, label] of [['.lab-voice', ui.voiceSettings], ['.lab-theme', Lab.UI.theme]]) {
      const button = $(selector);
      if (button) {
        button.title = text(label);
        button.setAttribute('aria-label', text(label));
      }
    }
  });
})();
