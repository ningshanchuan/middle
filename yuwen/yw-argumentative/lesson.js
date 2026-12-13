const readings = [];
const o = (en, zh) => ({ en, zh });
const L = Lab.L;
const one = Lab.$;
const all = Lab.$$;
const esc = (text) => String(text).replace(/[&<>"]/g, (ch) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[ch]));
const say = (text) => esc(L(text));

function register(...pairs){
  readings.push(...pairs);
}

function renderLanguage(draw){
  draw();
  Lab.onLang(draw);
}

function buttons(items, data){
  return items.map((item, i) => `<button type="button" data-${data}="${i}" aria-pressed="false">${say(item)}</button>`).join('');
}

function selectButton(host, index, data){
  all(`button[data-${data}]`, host).forEach((button, i) => button.setAttribute('aria-pressed', i === index));
}

function showLayer(layers, index){
  layers.forEach((node, i) => {
    node.classList.toggle('is-current', i === index);
    node.inert = i !== index;
  });
}

const research = [
  { value:'2,000+', title:o('Prescriptions collected', '收集药方'), text:o('Tu searched medical texts and asked practitioners about malaria remedies.', '屠呦呦查阅医书，向中医请教治疗疟疾的药方。') },
  { value:'640', title:o('Prescriptions shortlisted', '整理入选药方'), text:o('She shared the most promising leads with other research teams.', '她把筛选出的药方汇编成册，供其他小组参考。') },
  { value:'380+', title:o('Extracts tested', '检验提取物'), text:o('The team tested plant extracts. Early results were often weak.', '团队检验了多种植物提取物。早期结果多不理想。') },
  { value:'191', title:o('The breakthrough sample', '取得突破的样品'), text:o('After a change in approach, sample No. 191 showed a strong effect in animal tests.', '团队调整方法后，191号样品在动物实验中表现出显著效果。') }
];
const playback = { replay:o('Replay', '重播'), pause:o('Pause', '暂停'), resume:o('Resume', '继续播放') };
const stepText = (i) => o(`Record ${i + 1} of 4`, `记录 ${i + 1} / 4`);
register(...research.flatMap((x, i) => [x.title, x.text, stepText(i),
  o(`${x.value} ${x.title.en.toLowerCase()}`, `${x.value}，${x.title.zh}`)]), ...Object.values(playback));

function initResearch(){
  const record = one('#research-record');
  const pages = one('#research-pages');
  const slider = one('#research-step');
  const value = one('#research-value');
  const play = one('#research-play');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 3, seen = false, timer = null;

  function update(){
    slider.value = index;
    slider.setAttribute('aria-valuetext', `${L(stepText(index))}. ${L(research[index].title)}. ${research[index].value}`);
    value.textContent = L(stepText(index));
    showLayer([...pages.children], index);
    play.textContent = L(timer !== null ? playback.pause : index < research.length - 1 ? playback.resume : playback.replay);
    record.toggleAttribute('data-playing', timer !== null);
  }

  function stop(){
    clearTimeout(timer);
    timer = null;
    update();
  }

  function queue(){
    timer = setTimeout(() => {
      index += 1;
      if (index === research.length - 1) stop();
      else { update(); queue(); }
    }, 2600);
    update();
  }

  function start(){
    index = 0;
    if (reduce.matches) { stop(); return; }
    queue();
  }

  renderLanguage(() => {
    pages.innerHTML = research.map((x) => `<div class="yw-record-page"><h2>${x.value}</h2><h3>${say(x.title)}</h3><p>${say(x.text)}</p></div>`).join('');
    play.hidden = reduce.matches;
    update();
  });
  slider.addEventListener('input', () => { seen = true; index = slider.valueAsNumber; stop(); });
  play.addEventListener('click', () => {
    seen = true;
    if (timer !== null) stop();
    else if (index < research.length - 1) queue();
    else start();
  });
  reduce.addEventListener('change', () => { stop(); play.hidden = reduce.matches; });
  if ('IntersectionObserver' in window){
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !seen && !reduce.matches){
        seen = true;
        start();
      } else if (!entry.isIntersecting && timer !== null) stop();
    }, { threshold:.25 });
    observer.observe(record);
  } else if (!reduce.matches) start();
}

const PARTS = {
  '中心论点':o('Main claim', '中心论点'),
  '分论点':o('Sub-claim', '分论点'),
  '事实论据':o('Factual evidence', '事实论据'),
  '道理论据':o('Principle or quotation', '道理论据'),
  '对比':o('Contrast', '对比'),
  '结论':o('Conclusion', '结论')
};
const AM = {
  '举例':o('Example', '举例论证'),
  '道理':o('Quotation or principle', '道理论证'),
  '对比':o('Contrast', '对比论证'),
  '比喻':o('Analogy', '比喻论证')
};
const persistence = [
  { keys:['中心论点'], text:o('Big achievements take steady effort over time.', '做成一件大事，贵在日复一日地坚持。') },
  { keys:['分论点'], text:o('Small efforts add up when we keep going.', '坚持，能让微小的努力积累成成果。') },
  { keys:['道理论据'], text:o('Xunzi writes that if we keep carving, we can engrave even metal and stone.', '荀子在《劝学》中说：“锲而不舍，金石可镂。”') },
  { keys:['事实论据'], text:o('Sima Guang and his assistants spent 19 years compiling a history of China, the Zizhi Tongjian.', '司马光和助手编写史书《资治通鉴》，前后用了十九年。') },
  { keys:['分论点'], text:o('Persistence also helps us find a way through setbacks.', '坚持，还能让人在失败中找到出路。') },
  { keys:['事实论据'], text:o('Tu Youyou’s team revised its approach after setbacks. In 1971, sample No. 191 gave a strong result.', '屠呦呦团队在遇到挫折后改进方法。1971年，191号样品取得了关键进展。') },
  { keys:['对比'], text:o('Someone who studies in short bursts rarely makes steady progress.', '反过来看，学习如果“三天打鱼，两天晒网”，就很难稳步进步。') },
  { keys:['结论'], text:o('Stick with a task over time. If you run into a setback, try adjusting your approach.', '所以，做一件事要坚持，遇到挫折时也可以试着改进方法。') }
];
const partNotes = [
  o('The first sentence announces the idea that holds the whole essay together.', '第一句点明了统领全文的观点。'),
  o('One sub-claim shows how effort adds up. The other shows how it helps us adjust after setbacks.', '一个分论点讲积累，另一个分论点讲遇到挫折后怎样找到出路。'),
  o('The writers’ 19 years show effort adding up. The research team shows how persistence makes room for a new approach.', '十九年编写史书，说明努力可以积累。屠呦呦的故事，说明坚持让人有机会改进办法。'),
  o('Xunzi’s image gives readers a reason to believe that repeated effort can achieve something difficult.', '荀子用雕刻金石说明，反复努力可能做成难事。'),
  o('The essay sets steady work beside on-and-off effort. The difference makes the point about persistence clearer.', '把持之以恒与“三天打鱼，两天晒网”放在一起，就能看出坚持的作用。'),
  o('The ending returns to the main claim and turns it into advice the reader can act on.', '结尾回扣中心论点，再把观点化成一句给读者的建议。')
];
const choosing = [
  { keys:[], tag:o('Claim', '论点'), text:o('Choose books and reading approaches to suit your purpose.', '读书要有选择，读法也要合乎目的。') },
  { keys:['比喻'], text:o('Books are like food. A snack can satisfy a brief hunger. A full meal takes time to digest.', '书就像食物。点心可以解一时之饿，一顿正餐却要慢慢消化。') },
  { keys:['道理'], text:o('Francis Bacon wrote that some books can be sampled. A few deserve to be chewed and digested.', '培根在《论读书》中说，有些书只需浅尝，少数书则要细细咀嚼、消化。') },
  { keys:['举例', '对比'], text:o('Suppose Xiaohua is preparing a report on beetles. She skims a field guide, then reads Fabre’s account closely.', '设想小华要做甲虫报告。她先略读图鉴，再细读法布尔的《昆虫记》。') },
  { keys:['对比'], text:o('Skimming helps her locate the insect. Close reading helps her explain how it behaves.', '略读帮她找到这种昆虫。细读让她能解释它的行为。') },
  { keys:[], tag:o('Conclusion', '结论'), text:o('Pick the book and the reading approach that serve your goal.', '可见，选书和读法都要看目的。') }
];
const hands = [
  { def:o('Present a specific case.', '列出具体的事例。'), effect:o('Xiaohua skims a field guide to find the beetle. She reads Fabre closely to learn its behavior. The two tasks call for different ways of reading.', '小华略读图鉴来找甲虫，细读《昆虫记》来了解它的习性。这个例子说明，两项任务各有合适的读法。') },
  { def:o('Use a principle, proverb or relevant quotation.', '借助原理、俗语或贴切的名言说理。'), effect:o('Bacon’s advice supports changing your reading depth to fit the book. The source can add authority.', '培根的名言支持根据书的内容调整读法。相关名言能增强说服力。') },
  { def:o('Set two cases or approaches side by side.', '把两种情况或做法放在一起比较。'), effect:o('Skimming and close reading do different jobs. The contrast makes that difference stand out.', '略读与细读各有用途。对比让这个差别更鲜明。') },
  { def:o('Use a familiar comparison to explain an idea.', '用熟悉的事物打比方来说明道理。'), effect:o('A meal takes time to digest. That image helps readers picture what it means to read a book closely.', '正餐需要慢慢消化。这样的比喻让“细读一本书”变得形象易懂。') }
];
const work = (selector, passage, labels, notes, options = {}) => {
  const name = o('Highlight a part of the passage', '突出显示文章的一部分');
  const read = o('Read the Chinese passage', '朗读中文范文');
  const stop = o('Stop reading', '停止朗读');
  const entries = Object.entries(labels);
  const lensHost = one(`#${selector}-lenses`);
  const lines = one(`#${selector}-lines`);
  const note = one(`#${selector}-note`);
  let selected = options.initial ?? 0;
  register(name, read, stop, ...Object.values(labels), ...notes, ...passage.flatMap((line) => line.tag ? [line.text, line.tag] : [line.text]));

  function update(){
    selectButton(lensHost, selected, 'lens');
    [...lines.children].forEach((line, i) => line.classList.toggle('is-current', passage[i].keys.includes(entries[selected][0])));
    showLayer([...one('.yw-stack', note).children], selected);
  }

  renderLanguage(() => {
    lensHost.setAttribute('aria-label', L(name));
    lensHost.innerHTML = buttons(entries.map(([, text]) => text), 'lens');
    lines.innerHTML = passage.map(({ keys, tag, text }) => {
      const tags = keys.map((key) => say(labels[key])).join(' · ') || (tag ? say(tag) : '');
      return `<div><span class="yw-line-tag">${tags}</span><p>${say(text)}</p></div>`;
    }).join('');
    note.innerHTML = `<div class="yw-stack">${entries.map(([, label], i) => `<div><h3>${say(label)}</h3><p>${say(notes[i])}</p></div>`).join('')}</div>
      <div class="yw-actions"><button class="yw-control" type="button" data-read-passage>${say(read)}</button><button class="yw-control" type="button" data-stop>${say(stop)}</button></div>`;
    update();
  });

  lensHost.addEventListener('click', (event) => {
    const button = event.target.closest('[data-lens]');
    if (button) { selected = Number(button.dataset.lens); update(); }
  });
  note.addEventListener('click', (event) => {
    if (event.target.closest('[data-read-passage]')) speakPassage(passage, Lab.lang === 'zh' ? lines : null);
    if (event.target.closest('[data-stop]')) stopPassage();
  });
};

function methodKey(){
  register(...hands.flatMap(({def, effect}) => [def, effect]));
  const titles = Object.values(AM);
  renderLanguage(() => {
    one('#method-key').innerHTML = hands.map(({def, effect}, i) => `<article><h3>${say(titles[i])}</h3><p>${say(def)}</p><p>${say(effect)}</p></article>`).join('');
  });
}

let reading = 0;
function stopPassage(){
  reading++;
  Lab.stopSpeech();
  CSS.highlights?.delete('yw-passage-reading');
}
function speakPassage(passage, host){
  stopPassage();
  const token = reading;
  let index = 0;
  function next(ok){
    if (!ok || token !== reading || index === passage.length){
      if (token === reading) CSS.highlights?.delete('yw-passage-reading');
      return;
    }
    const target = host?.children[index];
    if (target && CSS.highlights){
      const range = new Range();
      range.selectNodeContents(target);
      CSS.highlights.set('yw-passage-reading', new Highlight(range));
    }
    const text = passage[index++].text.zh;
    if (!Lab.speak(text, {lang:'zh', rate:.8, inner:true, onend:next})) next(false);
  }
  next(true);
}
Lab.onLang(stopPassage);
document.addEventListener('click', (event) => {
  if (event.target.closest('.lab-player [data-a=st]')) stopPassage();
});

initResearch();
work('parts', persistence, PARTS, partNotes);
work('methods', choosing, AM, hands.map(({effect}) => effect), {initial:3});
methodKey();
const topics = [
  {
    label:o('Honesty', '诚信'), thesis:o('Keeping promises builds trust.', '诚信能赢得信任。'), end:o('We can earn trust by keeping our word.', '说到做到，才能逐步取得别人的信任。'),
    cards:[
      [o('Shang Yang promised a reward for moving a log. When someone moved it, he paid.', '商鞅许诺，搬木头的人有赏。有人搬了，他当场兑现。'), '举例', o('Keeping his promise made the new rules more credible.', '承诺得到兑现，百姓更愿意相信新法。')],
      [o('Confucius asks how a person can get by without trustworthiness.', '孔子说：“人而无信，不知其可也。”'), '道理', o('His observation points to the role of trust in how people live together.', '这句话说明人与人相处离不开信任。')],
      [o('Trust is like a pass that opens doors.', '诚信像一张通行证，能帮人打开一扇扇门。'), '比喻', o('The image makes the benefits of trust easier to picture.', '这个比喻让诚信带来的便利更容易理解。')],
      [o('Many shops close at nine.', '许多商店晚上九点关门。'), null, o('Shop hours tell us nothing about keeping promises.', '营业时间与守信无关。')],
      [o('A lie can bring a quick reward.', '说谎有时能占点便宜。'), null, o('This is a counterclaim that needs a reply about trust over time.', '这是反方观点，可以回应它对长久信任的影响。')],
      [o('The Chinese word for honesty has two characters.', '“诚信”由两个汉字组成。'), null, o('This tells us how a word is written. It gives no evidence about trust.', '这句话说明了词语的写法，却没有说明守信的作用。')]
    ]
  },
  {
    label:o('Innovation', '创新'), thesis:o('New approaches can solve old problems.', '新办法能解决老问题。'), end:o('Try a new approach, then check what it changes.', '可以试试新办法，再检验它带来了什么变化。'),
    cards:[
      [o('Tu’s team changed its approach after weak early results.', '早期效果不佳，屠呦呦团队改进了方法。'), '举例', o('A change in approach was part of the breakthrough.', '改进方法推动了研究取得突破。')],
      [o('The Great Learning urges us to renew ourselves every day.', '《大学》写道：“苟日新，日日新，又日新。”'), '道理', o('The quotation offers a principle of repeated improvement.', '这句话强调要不断更新，不断进步。')],
      [o('Suppose you test two paper bridges with coins. The folded one holds more coins than the flat one.', '设想用硬币测试两座纸桥。折过的纸桥比平纸桥承住更多硬币。'), '对比', o('The imagined comparison shows how a design change could solve the same problem.', '这个设想把两种设计放在一起，说明改变结构可能提高承重。')],
      [o('A bubble-tea shop opened downstairs.', '楼下开了一家奶茶店。'), null, o('The opening alone tells us nothing about solving a problem in a new way.', '新店开张本身不能说明哪种新办法解决了问题。')],
      [o('Copying others is always enough.', '只要照搬别人的办法就够了。'), null, o('This challenges the claim. It needs evidence of its own.', '这与本段观点相反，也需要自己的论据。')],
      [o('The word innovation sounds nice.', '“创新”这个词听起来很好听。'), null, o('A reaction to the word gives no evidence about a solution.', '对词语的感受不能证实办法有效。')]
    ]
  },
  {
    label:o('Cooperation', '合作'), thesis:o('Working together can help us achieve more.', '合作能让大家做成更多事。'), end:o('Share the work and bring different strengths together.', '分工合作，发挥各自的长处。'),
    cards:[
      [o('Sima Guang and his assistants compiled the Zizhi Tongjian together.', '司马光与助手合作编写《资治通鉴》。'), '举例', o('A long project drew on the work of several people.', '这项长期工作凝聚了多人的努力。')],
      [o('Mencius values unity among people even more than favorable terrain.', '孟子说：“天时不如地利，地利不如人和。”'), '道理', o('The quotation gives a reason to value cooperation.', '这句话强调齐心协力的重要。')],
      [o('One chopstick snaps easily. A whole bundle is harder to break.', '一根筷子容易折，一把筷子难折断。'), '比喻', o('The bundle helps us picture the strength people can gain by working together.', '成把的筷子，让人想到大家合力后变得更强。')],
      [o('One football player can win every match alone.', '一名足球运动员单打独斗也能场场获胜。'), null, o('This is an unsupported claim about winning alone.', '这句关于单打独斗的话缺少根据。')],
      [o('Today is a good day to go to the park.', '今天天气好，适合去公园。'), null, o('The weather gives no evidence about cooperation.', '天气与合作没有直接关系。')],
      [o('People who cooperate are usually polite.', '合作的人一般都很有礼貌。'), null, o('This guess tells us little about what a team can achieve.', '这个猜测不能说明团队能取得什么成果。')]
    ]
  }
];

function initWorkbench(){
  const title = o('Live draft', '议论草稿');
  const bank = o('Material cards', '材料卡');
  const hint = o('Swap a card in or out. Watch what it adds to the draft.', '增减一张材料卡，看看它给草稿带来什么。');
  const thesis = o('Claim', '论点');
  const end = o('Conclusion', '结论');
  const aside = o('Set aside or address separately', '可以舍去或另作回应');
  const empty = o('Add a card to connect the claim and conclusion.', '加入一张材料卡，把论点和结论连起来。');
  const star = o('This draft connects three supporting ideas to the claim.', '这份草稿把三条材料与论点连了起来。');
  const restore = o('Restore the worked model', '恢复示范稿');
  const topicLabel = o('Choose a draft', '切换草稿');
  const buildHost = one('#abGame');
  register(title, bank, hint, thesis, end, aside, empty, star, restore, topicLabel,
    ...topics.flatMap((t) => [t.label, t.thesis, t.end, ...t.cards.flatMap(([card, , why]) => [card, why])]));
  let selected = 0;
  const activeCards = topics.map(() => new Set([0, 1, 2]));
  const lastCard = topics.map(() => 0);

  function drawDraft(){
    const t = topics[selected], included = activeCards[selected];
    const current = one('.yw-essay-grid.is-current', buildHost);
    showLayer([...one('.yw-card-note .yw-stack', current).children], lastCard[selected]);
    all('.yw-card-toggle', current).forEach((button, i) => {
      const added = included.has(i);
      button.setAttribute('aria-pressed', added);
      button.firstElementChild.textContent = added ? '−' : '+';
    });
    const cards = [...included].sort().map((i) => {
      const [text, method, why] = t.cards[i];
      const heading = method ? AM[method] : aside;
      return `<li><b>${say(heading)}</b><p>${say(text)}</p><span>${say(why)}</span></li>`;
    });
    one('.yw-draft ol', current).innerHTML = cards.join('') || `<li>${say(empty)}</li>`;
    one('.yw-draft [role="status"]', current).textContent = included.size === 3 && [...included].every((i) => t.cards[i][1]) ? '★ ' + L(star) : '';
  }

  function update(){
    selectButton(buildHost, selected, 'topic');
    showLayer(all('.yw-essay-grid', buildHost), selected);
    drawDraft();
  }

  renderLanguage(() => {
    buildHost.innerHTML = `<div class="yw-lenses" role="group" aria-label="${say(topicLabel)}">${buttons(topics.map((t) => t.label), 'topic')}</div>
      <div class="yw-stack">${topics.map((t) => `<div class="yw-essay-grid">
        <div class="yw-draft"><h3>${say(title)}</h3><h4>${say(thesis)}</h4><p>${say(t.thesis)}</p>
          <ol tabindex="0" aria-label="${say(bank)}" aria-live="polite"></ol><h4>${say(end)}</h4><p>${say(t.end)}</p><p role="status"></p>
        </div>
        <div><h3>${say(bank)}</h3><p class="yw-hint">${say(hint)}</p>
          <div class="yw-card-note"><div class="yw-stack">
            ${t.cards.map(([, method, why]) => `<p><b>${say(method ? AM[method] : aside)}</b> · ${say(why)}</p>`).join('')}
          </div></div>
          <div class="yw-card-bank">${t.cards.map(([card], i) => `<button class="yw-card-toggle" type="button" data-card="${i}"><i aria-hidden="true">+</i><span>${say(card)}</span></button>`).join('')}
          <button type="button" class="yw-control" data-restore>${say(restore)}</button></div>
        </div></div>`).join('')}</div>`;
    update();
  });

  buildHost.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-topic')) { selected = Number(button.dataset.topic); update(); }
    if (button.hasAttribute('data-restore')){
      activeCards[selected] = new Set([0, 1, 2]);
      lastCard[selected] = 0;
      drawDraft();
    }
    if (button.hasAttribute('data-card')){
      const i = Number(button.dataset.card), included = activeCards[selected];
      if (included.has(i)) included.delete(i);
      else included.add(i);
      lastCard[selected] = i;
      drawDraft();
    }
  });
}

const steps = [o('Method', '方法'), o('Content', '内容'), o('Effect', '作用')];
const models = [
  {
    name:o('Shang Yang’s promise', '商鞅兑现承诺'),
    source:topics[0].cards[0][0],
    fragments:[o('This is an argument by example.', '这段运用了举例论证。'), o('Shang Yang paid the person who moved the log, just as he had promised.', '商鞅按照约定，给搬木头的人发了赏金。'), o('His action shows how keeping a promise can earn people’s trust.', '这个事例具体说明，兑现承诺能赢得信任。')],
    why:[o('Name the approach: the writer gives a specific event.', '指出写法：作者列举了一件具体的事。'), o('Name the action that matters here: paying the promised reward.', '找出关键行动：商鞅兑现了赏金。'), o('Connect that action to the point of the paragraph: keeping promises earns trust.', '回到本段观点：兑现承诺能赢得信任。')]
  },
  {
    name:o('Tu Youyou’s breakthrough', '屠呦呦团队的突破'),
    source:persistence[5].text,
    fragments:[o('The paragraph uses a specific example.', '这一段运用了举例论证。'), o('It describes the team changing its approach after early setbacks.', '它列举了团队遭遇挫折后改进方法的事例。'), o('This shows how persistence can help people find a way forward.', '这具体说明，坚持可能让人在失败中找到出路。')],
    why:[o('The writer uses a real case.', '作者列举了真实的事例。'), o('Focus on the team’s response to setbacks.', '抓住团队遇到挫折后采取的行动。'), o('Name the sub-claim about setbacks that this case supports.', '点明这段事例所支持的分论点。')]
  },
  {
    name:o('Two ways to read', '两种读法'),
    source:choosing[4].text,
    fragments:[o('The paragraph argues by contrast.', '这一段运用了对比论证。'), o('It compares skimming to locate an insect with reading closely to explain its behavior.', '文中把略读查找昆虫与细读解释习性作对比。'), o('The comparison shows why you choose how to read based on what you need to find out.', '这说明要按目的选择读法。')],
    why:[o('Name what the author does with the two approaches.', '说出作者怎样处理这两种读法。'), o('Include each approach and what it does.', '交代比较的双方，以及它们各有什么用途。'), o('Link the difference to the essay’s claim about choosing how to read.', '把这个差别和文章关于选择读法的论点连起来。')]
  }
];

function answerModel(){
  const host = one('#answer-model');
  const choose = o('Worked examples', '示范分析');
  const focus = o('Focus on part of the analysis', '突出显示分析的一部分');
  const hint = o('Switch examples or trace one part of the finished answer.', '切换例子，或逐步看清示范答案的三个部分。');
  register(choose, focus, hint, ...steps, ...models.flatMap((m) => [m.name, m.source, ...m.fragments, ...m.why,
    o(m.fragments.map((f) => f.en).join(' '), m.fragments.map((f) => f.zh).join(''))]));
  let example = 0, step = 0;

  function update(){
    selectButton(host, example, 'example');
    selectButton(host, step, 'step');
    showLayer(all('.yw-answer', host), example);
    all('.yw-answer .yw-flow', host).forEach((flow) => [...flow.children].forEach((part, i) => part.classList.toggle('is-current', i === step)));
    all('.yw-answer-model-line', host).forEach((line) => [...line.children].forEach((part, i) => part.classList.toggle('is-current', i === step)));
  }

  renderLanguage(() => {
    host.innerHTML = `<div class="yw-lenses" role="group" aria-label="${say(choose)}">${buttons(models.map((m) => m.name), 'example')}</div>
      <div class="yw-stack">${models.map(({source, fragments, why}) => `<div class="yw-answer">
        <blockquote class="yw-answer-source">${say(source)}</blockquote>
        <div class="yw-flow">${steps.map((item, i) => `<div><h3>${say(item)}</h3><p>${say(why[i])}</p></div>`).join('')}</div>
        <p class="yw-answer-model-line">${fragments.map((fragment) => `<span>${say(fragment)}</span>`).join(Lab.lang === 'en' ? ' ' : '')}</p>
      </div>`).join('')}</div>
      <p class="yw-hint">${say(hint)}</p>
      <div class="yw-lenses" role="group" aria-label="${say(focus)}">${buttons(steps, 'step')}</div>`;
    update();
  });

  host.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-example')) example = Number(button.dataset.example);
    if (button.hasAttribute('data-step')) step = Number(button.dataset.step);
    update();
  });
}

initWorkbench();
answerModel();
function labelPractice(selector, passage, labels, notes){
  const host = one(selector), keys = Object.keys(labels);
  const hint = o('Pick a label and apply it to a line. The worked passage above is your reference.', '先选标签，再标到相应的句子上。可随时查阅上面的范文。');
  const match = o('That label fits this line.', '这个标签适合这句话。');
  const help = o('Compare this line with the labels in the worked passage.', '可以回到上面的范文，对照这句话的标签。');
  const done = o('You labelled the passage.', '这篇文章标注完了。');
  const reset = o('Clear labels', '清除标注');
  const naming = o('Passage labels', '文章标签');
  register(hint, match, help, done, reset, naming, ...notes);
  let selected = 0, feedback = null;
  const marked = new Map();

  function update(){
    selectButton(host, selected, 'label');
    all('[data-line]', host).forEach((button, i) => {
      const key = marked.get(i);
      button.classList.toggle('ok', !!key);
      button.dataset.lab = key ? L(labels[key]) : '';
    });
    one('[role="status"]', host).textContent = feedback ? L(feedback) : '';
  }

  renderLanguage(() => {
    host.innerHTML = `<p class="ywnote">${say(hint)}</p>
      <div class="hl-pal yw-lenses" role="group" aria-label="${say(naming)}">${buttons(Object.values(labels), 'label')}</div>
      <div class="hl-text">${passage.map(({text}, i) => `<button type="button" class="sg" data-line="${i}">${say(text)}</button>`).join(' ')}</div>
      <p class="result" role="status"></p><div class="yw-actions"><button type="button" class="yw-control" data-reset>${say(reset)}</button></div>`;
    update();
  });

  host.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-label')) { selected = Number(button.dataset.label); feedback = null; }
    if (button.hasAttribute('data-line')){
      const i = Number(button.dataset.line), key = keys[selected];
      if (passage[i].keys.includes(key)){
        marked.set(i, key);
        feedback = marked.size === passage.filter((line) => line.keys.length).length ? o('★ ' + done.en, '★ ' + done.zh) : match;
      } else feedback = help;
    }
    if (button.hasAttribute('data-reset')) { marked.clear(); feedback = null; }
    update();
  });
}

const thesisExamples = [
  { line:o('Reading', '读书'), thesis:false, why:o('A topic gives the subject. It leaves the author’s position open.', '这只是话题，还看不出作者的立场。') },
  { line:o('What is reading good for?', '读书有什么用？'), thesis:false, why:o('A question raises an issue for the author to answer.', '这个问题提出了议题，等着作者回答。') },
  { line:o('Reading is worthwhile.', '开卷有益。'), thesis:true, why:o('This statement takes a clear position.', '这个陈述句表明了立场。') },
  { line:o('We should read more good books.', '我们要多读好书。'), thesis:true, why:o('This statement recommends a course of action.', '这是一个明确的主张。') },
  { line:o('Reading may be useful, or it may not.', '读书也许有好处，也许没有。'), thesis:false, why:o('The author’s position remains unclear.', '这句话没有明确的立场。') },
  { line:o('Honesty is a foundation for trust.', '诚信是建立信任的基础。'), thesis:true, why:o('The statement puts forward a position readers can discuss.', '这句话提出了一个可以讨论的观点。') },
  { line:o('Tu Youyou discovered artemisinin.', '屠呦呦发现了青蒿素。'), thesis:false, why:o('In this lesson, the discovery serves as evidence in an argument about persistence.', '在本课中，这项发现用来支持关于坚持的论点。') },
  { line:o('Hard work can make up for a slow start.', '勤能补拙。'), thesis:true, why:o('It gives readers a clear idea to discuss and support.', '它提出了一个可以用论据支撑的观点。') },
  { line:o('Using a phone', '玩手机'), thesis:false, why:o('The phrase names an activity. A claim would say what the author thinks about it.', '这个短语只说了一个活动。论点还要表明作者怎么看。') },
  { line:o('Cooperation helps a group achieve more.', '合作能让团队做成更多事。'), thesis:true, why:o('It is a complete statement that readers can support or challenge.', '这是个完整的句子，观点可以得到支持，也可以受到质疑。') }
];

function thesisPractice(){
  const host = one('#ynGame');
  const title = o('Spot the claim', '辨认论点');
  const hint = o('Look for a full statement that takes a position.', '留意能完整表明立场的句子。');
  const choices = [o('Claim', '是论点'), o('Other', '不是论点')];
  const next = o('Next example', '下一个例子');
  const again = o('Start again', '再试一轮');
  const done = o('You explored all the examples.', '这些例子都看完了。');
  register(title, hint, ...choices, next, again, done, ...thesisExamples.flatMap(({line, why}) => [line, why]));
  let index = 0, pick = null;

  function draw(){
    const ex = thesisExamples[index];
    host.innerHTML = `<h4>${say(title)}</h4>${ex ? `<p class="big" tabindex="-1">${say(ex.line)}</p>
      <div class="yw-lenses">${buttons(choices, 'kind')}</div>
      <p class="result" role="status">${pick === null ? say(hint) : `${say(choices[ex.thesis ? 0 : 1])}. ${say(ex.why)}`}</p>
      <div class="yw-actions"><button type="button" class="yw-control" data-next>${say(next)}</button></div>` :
      `<p class="result good">★ ${say(done)}</p><button type="button" class="yw-control" data-next>${say(again)}</button>`}`;
    if (ex && pick !== null) selectButton(host, pick, 'kind');
  }

  renderLanguage(draw);
  host.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-kind')){
      pick = Number(button.dataset.kind);
      const ex = thesisExamples[index];
      selectButton(host, pick, 'kind');
      one('[role="status"]', host).textContent = L(choices[ex.thesis ? 0 : 1]) + (Lab.lang === 'en' ? '. ' : '。') + L(ex.why);
    }
    if (button.hasAttribute('data-next')){
      index = (index + 1) % (thesisExamples.length + 1);
      pick = null;
      draw();
      (one('.big', host) || one('[data-next]', host)).focus();
    }
  });
}

function answerPractice(rounds){
  const host = one('#builder');
  const hint = o('Add a piece to each slot. Select a slot to take its piece out.', '依次把句块放进格子。点格子可以取出句块。');
  const placeholder = o('Empty', '空着');
  const check = o('Show the model', '对照示范');
  const next = o('Next passage', '下一段');
  const clear = o('Clear', '清空');
  const correct = o('Your explanation follows the model.', '你的分析与示范一致。');
  const compare = o('Compare your wording and order with the model.', '把写法和顺序与示范对照一下。');
  const sample = (r) => o(r.ans.map((a) => a[1]).join(', ') + '.', r.ans.map((a) => a[0]).join('，') + '。');
  register(hint, placeholder, check, next, clear, correct, compare, ...rounds.flatMap((r) => [
    r.q, r.tip, sample(r), ...[...r.ans, ...r.bad].map(([zh,en]) => o(en, zh))
  ]));
  let index = 0, chosen = [], checked = false, pool = [];

  function load(){
    const round = rounds[index];
    pool = Lab.shuffle([...round.ans, ...round.bad].map(([zh,en], i) => ({ text:o(en, zh), i })));
    chosen = [];
    checked = false;
  }

  function draw(){
    const round = rounds[index];
    host.innerHTML = `<p class="bd-q" tabindex="-1">${say(round.q)}</p><p class="ywnote">${say(hint)}</p>
      <div class="bd-slots">${steps.map((s, i) => `<button type="button" class="bd-slot" data-slot="${i}"><em>${say(s)}</em>${say(chosen[i]?.text || placeholder)}</button>`).join('')}</div>
      <div class="bd-pool">${pool.map((item, i) => `<button type="button" data-piece="${i}" aria-pressed="${chosen.includes(item)}">${say(item.text)}</button>`).join('')}</div>
      <div class="yw-actions"><button type="button" class="yw-control" data-check>${say(check)}</button>
      <button type="button" class="yw-control" data-clear>${say(clear)}</button><button type="button" class="yw-control" data-next>${say(next)}</button></div>
      <div class="result" role="status"></div>`;
    if (checked) showModel();
  }

  function showModel(){
    const r = rounds[index], ok = chosen.length === 3 && chosen.every((item, i) => item.i === i);
    one('[role="status"]', host).innerHTML = `<p>${ok ? '★ ' + say(correct) : say(compare)}</p><p class="bd-model">${say(sample(r))}</p><p>${say(r.tip)}</p>`;
  }

  load();
  renderLanguage(draw);
  host.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-check')) { checked = true; showModel(); return; }
    if (button.hasAttribute('data-next')) { index = (index + 1) % rounds.length; load(); draw(); one('.bd-q', host).focus(); return; }
    if (button.hasAttribute('data-clear')) chosen = [];
    if (button.hasAttribute('data-slot')) chosen.splice(Number(button.dataset.slot), 1);
    if (button.hasAttribute('data-piece')){
      const item = pool[Number(button.dataset.piece)];
      if (chosen.includes(item)) chosen = chosen.filter((piece) => piece !== item);
      else if (chosen.length < steps.length) chosen.push(item);
    }
    checked = false;
    const selector = button.hasAttribute('data-piece') ? `[data-piece="${button.dataset.piece}"]` :
      button.hasAttribute('data-slot') ? `[data-slot="${button.dataset.slot}"]` : '[data-clear]';
    draw();
    one(selector, host).focus({ preventScroll:true });
  });
}

labelPractice('#hlS', persistence, PARTS, partNotes);
labelPractice('#hlA', choosing, AM, hands.map(({effect}) => effect));
thesisPractice();


const ROUNDS = [
  { q:o('Shang Yang moving the log: which method, and what effect?', '“商鞅立木取信”的事例运用了什么论证方法？有什么作用？'),
    ans:[['这段用了举例论证', 'The author uses an example'], ['写商鞅兑现了给搬木头的人的赏金', 'describing how Shang Yang paid the promised reward'], ['说明了“诚信能赢得信任”的观点', 'to support the claim “keeping promises builds trust”']],
    bad:[['运用了道理论证', 'argument by reasoning'], ['说明商鞅的力气很大', 'shows Shang Yang was strong'], ['使文章的语言更加优美', 'makes the language prettier']], tip:o('For an example, name the method, describe what happened and explain which claim it supports.', '举例论证：指出方法，说清是哪件事，再解释它支持哪个观点。') },
  { q:o('What does quoting Confucius on trustworthiness do?', '引用孔子“人而无信，不知其可也”有什么作用？'),
    ans:[['运用了道理论证', 'argument by reasoning'], ['引用孔子的名言', 'quotes Confucius'], ['使论证更有权威性和说服力，证明了诚信的重要', 'adds authority and proves honesty matters']],
    bad:[['运用了比喻论证', 'argument by analogy'], ['说明孔子非常有名', 'shows Confucius is famous'], ['交代了事情发生的时间', 'tells when it happened']], tip:o('Reasoning: method + whose words + authority and persuasiveness.', '道理论证：方法＋引用了谁的话＋使论证更有权威性和说服力。') },
  { q:o('What method does “One chopstick snaps easily; a bundle won’t break” use? What does it help explain?', '“一根筷子容易折，一把筷子难折断”运用了什么论证方法？有什么作用？'),
    ans:[['这段用了比喻论证', 'The author uses an analogy'], ['把团结合作比作一把筷子', 'comparing teamwork to a bundle of chopsticks'], ['借成把的筷子不容易折断，说明“合作能让大家做成更多事”', 'to explain how working together can help people achieve more']],
    bad:[['运用了举例论证', 'argument by example'], ['说明筷子很容易折断', 'shows chopsticks break easily'], ['使论证更有权威性', 'adds authority']], tip:o('For an analogy, name the method, state what is being compared and explain the idea the comparison makes clearer.', '比喻论证：指出方法，说清把什么比作什么，再解释这个比喻说明的道理。') },
  { q:o('A flat paper bridge and a folded one carry different loads. Explain the method and effect.', '平纸桥和折纸桥的承重不同。这用了什么方法？有什么作用？'),
    ans:[['运用了对比论证', 'this is an argument by contrast'], ['把平纸桥和折纸桥的承重放在一起比较', 'it compares how much the flat and folded bridges can carry'], ['突出说明改变设计可能解决承重问题', 'the difference shows how a new design could solve a problem']],
    bad:[['运用了比喻论证', 'argument by analogy'], ['说明纸张的颜色不同', 'the paper colors differ'], ['说明硬币的图案', 'it describes designs on the coins']], tip:o('In a contrast, name both sides and the relevant difference.', '答对比论证时，写清比较双方和关键差别。') },
  { q:o('Skimming and close reading serve different goals. Explain the method and effect.', '略读和细读各有用途。这用了什么方法？有什么作用？'),
    ans:[['运用了对比论证', 'this is an argument by contrast'], ['把略读找资料与细读理解习性放在一起比较', 'it compares skimming to locate information with reading closely to explain behavior'], ['鲜明地说明了读法要合乎目的', 'the difference shows why the reading approach should suit the goal']],
    bad:[['运用了举例论证', 'argument by example'], ['介绍了作者的生平', 'introduces the author’s life'], ['使文章结构更加紧凑', 'tightens the structure']], tip:o('Name both approaches and what each achieves.', '写出两种读法，并说清各自的作用。') },
  { q:o('Tu Youyou’s story in 《贵在坚持》 — method and effect?', '《贵在坚持》中屠呦呦的事例运用了什么论证方法？有什么作用？'),
    ans:[['这段用了举例论证', 'The author uses an example'], ['写屠呦呦团队在实验多次受挫后改进方法并取得进展', 'describing how Tu Youyou’s team made progress by changing its approach after repeated setbacks'], ['说明了“坚持能让人在失败中找到出路”', 'to support the claim that persistence helps people work through setbacks']],
    bad:[['运用了道理论证', 'argument by reasoning'], ['说明屠呦呦很喜欢中药', 'shows she likes herbs'], ['使语言生动形象', 'makes the language vivid']], tip:o('A fact example proves the sub-claim it sits under.', '事例证明的是它所在段落的分论点。') }
];
answerPractice(ROUNDS);

const CT = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/', CU = 'https://upload.wikimedia.org/wikipedia/commons/', CP = 'https://commons.wikimedia.org/wiki/File:';
const YT = (yt, en, zh, ch) => ({ type:'youtube', yt, en, zh, kind:o('Video', '视频'), credit:ch + ' (YouTube)', license:'YouTube' });
const PHOTOS = [
  { src:'yw-argumentative/tu-youyou.jpg', original:CT + 'a/aa/Tu_Youyou_5012-1-2015.jpg/960px-Tu_Youyou_5012-1-2015.jpg', en:'Tu Youyou in Stockholm in 2015, the year she shared the Nobel Prize in Physiology or Medicine.', zh:'屠呦呦在斯德哥尔摩。2015年，她获得诺贝尔生理学或医学奖。', kind:o('Scientist', '科学家'), credit:'Bengt Nyman', license:'CC BY-SA 4.0', page:CP + 'Tu_Youyou_5012-1-2015.jpg' },
  { src:'yw-argumentative/sweet-wormwood.jpg', original:CT + '5/58/Artemisia_annua_kz04.jpg/960px-Artemisia_annua_kz04.jpg', en:'Sweet wormwood is the source of artemisinin. This plant grew in a botanical garden in Lublin, Poland.', zh:'青蒿素来自黄花蒿。图中这株黄花蒿生长在波兰卢布林的一座植物园。', kind:o('Plant', '植物'), credit:'Krzysztof Ziarnek, Kenraiz', license:'CC BY-SA 4.0', page:CP + 'Artemisia_annua_kz04.jpg' },
  { src:'yw-argumentative/shang-yang.jpg', original:CT + '2/28/Statue_of_Shang_Yang.jpg/960px-Statue_of_Shang_Yang.jpg', en:'A statue of Shang Yang. Records of the Grand Historian tells how he kept a promise to build trust.', zh:'商鞅像。《史记》记载了他立木取信的故事。', kind:o('Statue', '雕像'), credit:'Fanghong', license:'CC BY 2.5', page:CP + 'Statue_of_Shang_Yang.jpg' },
  { src:'yw-argumentative/zizhi-tongjian.jpg', original:CT + '0/05/Zizhi_Tongjian_by_Sima_Guang.jpg/960px-Zizhi_Tongjian_by_Sima_Guang.jpg', en:'Sima Guang’s working draft, held at the National Library of China. Look at the handwritten lines.', zh:'司马光亲笔书写的《资治通鉴》残稿，由中国国家图书馆收藏。留意纸上的一行行手迹。', kind:o('Manuscript', '手稿'), credit:'Sima Guang', license:'Public domain', page:CP + 'Zizhi_Tongjian_by_Sima_Guang.jpg' },
  { src:'yw-argumentative/liang-qichao.jpg', original:CU + 'f/f0/Liang_Qichao_portrait.jpg', en:'Liang Qichao (梁启超, 1873–1929), thinker and writer, author of the speech-essay 《敬业与乐业》 (“Respect Your Work and Enjoy Your Work”).', zh:'梁启超（1873—1929），思想家、作家，演讲稿《敬业与乐业》的作者。', kind:o('Portrait', '肖像'), credit:'Unknown photographer', license:'Public domain', page:CP + 'Liang_Qichao_portrait.jpg' },
  YT('QtpZr8q8md0', 'Follow the researchers as they test a new approach (Mandarin).', '看看研究团队如何检验新方法。', 'CCTV纪录'),
  YT('3klMM9BkW5o', 'Watch several ways people persuade an audience. Listen for an example backed by reasoning (English).', '看看人们用哪些办法说服听众。留意片中用推理支撑观点的例子（英文）。', 'TED-Ed')
];
const galleryTitle = o('Objects behind the arguments', '论据背后的实物');
LabPhotos.render('#gallery', PHOTOS, { title:galleryTitle, fold:false });
register(galleryTitle, ...PHOTOS.map(({en, zh}) => o(en, zh)));
const mediaOpen = o('Open media', '打开影像');
const imageOriginal = o('Original image', '原图片');
const previews = { QtpZr8q8md0:'cctv-preview.jpg', '3klMM9BkW5o':'ted-ed-preview.jpg' };
register(mediaOpen, ...PHOTOS.map((item) => item.kind));

function prepareGallery(){
  all('.lp-card', one('#gallery')).forEach((card, i) => {
    const item = PHOTOS[i];
    const image = one('.lp-imgwrap', card);
    const caption = one('.lp-cap b', card);
    const text = document.createElement('p');
    text.textContent = caption.textContent;
    caption.replaceWith(text);
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'yw-media-open';
    open.setAttribute('aria-label', L(mediaOpen) + ' · ' + L(item));
    image.replaceWith(open);
    open.append(image);
    const preview = one('img', image);
    preview.alt = '';
    if (item.yt) preview.src = 'yw-argumentative/' + previews[item.yt];
    const credit = one('.lp-credit', card);
    credit.setAttribute('data-noread', '');
    if (item.original){
      const source = document.createElement('a');
      source.href = item.original;
      source.target = '_blank';
      source.rel = 'noopener';
      source.textContent = L(imageOriginal);
      credit.append(' · ', source);
    }
  });
}
new MutationObserver(prepareGallery).observe(one('#gallery'), {childList:true});
prepareGallery();

let lastMediaButton;
one('#gallery').addEventListener('click', (event) => { lastMediaButton = event.target.closest('.yw-media-open'); });
new MutationObserver((changes) => {
  for (const {target, addedNodes, removedNodes} of changes){
    if (target.classList?.contains('lp-view')){
      all('.cap small', target).forEach((credit) => credit.setAttribute('data-noread', ''));
      one('.x', target)?.focus();
    }
    if ([...removedNodes].some((node) => node.classList?.contains('lp-view'))) lastMediaButton?.focus();
  }
}).observe(document.body, {childList:true, subtree:true});

const LINKS = [
  ['https://pubmed.ncbi.nlm.nih.gov/21907397/', o('Discovery of artemisinin', '青蒿素的发现'), o('Tu Youyou’s 2011 research account in Nature Medicine.', '屠呦呦2011年发表于《自然·医学》的研究回顾。'), 'Nature Medicine'],
  ['https://www.jlis.cn/jtlsc/ch/reader/view_abstract.aspx?file_no=20210609&flag=1', o('Sima Guang’s manuscript', '司马光的《资治通鉴》手稿'), o('The National Library’s manuscript and the 19-year project.', '国家图书馆所藏手稿与十九年的编写过程。'), 'Journal of Library Science in China'],
  ['https://www.gutenberg.org/files/575/575-h/575-h.htm#link2H_4_0050', o('Bacon’s Of Studies', '培根《论读书》'), o('Read the English essay about different ways of reading.', '阅读英文原文，看看培根怎样谈不同的读法。'), 'Project Gutenberg'],
  ['https://zh.wikisource.org/wiki/史記/卷068', o('Shang Yang moves the log', '商鞅立木取信'), o('The episode in Records of the Grand Historian.', '《史记·商君列传》中的故事原文。'), 'Wikisource'],
  ['https://ctext.org/analects/wei-zheng', o('The Analects on trust', '《论语·为政》谈守信'), o('Confucius on trustworthiness.', '孔子论为人守信。'), 'Chinese Text Project'],
  ['https://ctext.org/liji/da-xue', o('The Great Learning', '《礼记·大学》'), o('The source for renewing yourself day by day.', '“苟日新，日日新，又日新”的原文。'), 'Chinese Text Project'],
  ['https://ctext.org/mengzi/gong-sun-chou-ii', o('Mencius on unity', '《孟子·公孙丑下》谈人和'), o('The passage about timing, terrain and unity.', '关于天时、地利与人和的原文。'), 'Chinese Text Project'],
  ['https://www.nobelprize.org/prizes/medicine/2015/tu/facts/', o('Nobel Prize: Tu Youyou', '诺贝尔奖官网：屠呦呦'), o('Check details of her award on the Nobel Prize website.', '可在诺贝尔奖官网核对她的获奖信息。'), 'nobelprize.org'],
  ['https://ctext.org/xunzi/quan-xue', o('ctext: Xunzi “Encouraging Learning”', 'ctext：《荀子·劝学》'), o('Read 《劝学》 in Chinese and English, and find the line 锲而不舍，金石可镂.', '对照《劝学》原文和英译，找出“锲而不舍，金石可镂”。'), 'ctext.org'],
  ['https://ctext.org/mengzi/gaozi-i', o('ctext: Mencius, Gaozi I', 'ctext：《孟子·告子上》'), o('Read 鱼我所欲也 from the Grade 9 textbook for an example of argument by analogy.', '含九年级课文《鱼我所欲也》，可读其中的比喻论证。'), 'ctext.org'],
  ['https://basic.smartedu.cn/', o('National Smart Education Platform', '国家中小学智慧教育平台'), o('Official Grade 9 lessons on argumentative essays.', '教育部平台，有九年级议论文单元的名师课。'), 'basic.smartedu.cn'],
  ['https://owl.purdue.edu/owl/general_writing/academic_writing/essay_writing/argumentative_essays.html', o('Purdue OWL: argumentative essays', '普渡写作实验室：议论文写作'), o('Thesis, evidence and counter-arguments in English writing.', '英文议论文的论点、论据和反驳。'), 'owl.purdue.edu'],
  ['https://www.khanacademy.org/ela', o('Khan Academy ELA', '可汗学院英语阅读'), o('Free lessons in English on identifying claims and evidence.', '讲解怎样读出观点和证据的免费英文课。'), 'khanacademy.org']
];
register(...LINKS.flatMap(([, title, description]) => [title, description]));
Lab.$('#links').innerHTML = LINKS.map(([u, t, d, s]) => `<a class="linkcard" href="${u}" target="_blank" rel="noopener"><b data-zh="${t.zh}">${t.en}</b><span data-zh="${d.zh}">${d.en}</span><small data-noread>${s} ↗</small></a>`).join('');

const QUIZ = [
 { q:o('Which is the three-part structure of an argumentative essay?', '议论文的三要素是____。'), options:[o('thesis, evidence, reasoning', '论点、论据、论证'), o('time, place, people', '时间、地点、人物'), o('object, feature, method', '说明对象、特征、方法'), o('beginning, middle, end', '开头、中间、结尾')], answer:0, explain:o('Reasoning connects the evidence to the claim.', '论点、论据、论证。') },
 { q:o('Which sentence can be a thesis?', '下列句子可以作为论点的一项是____。'), options:[o('Hard work can make up for a slow start.', '勤能补拙。'), o('What is reading good for?', '读书有什么用？'), o('Using a phone', '玩手机'), o('Tu Youyou discovered artemisinin.', '屠呦呦发现了青蒿素。')], answer:0, explain:o('A clear, complete judgement.', '观点明确的完整判断句。') },
 { q:o('What type of evidence is Confucius’s quotation about trust?', '用孔子的“人而无信，不知其可也”来证明观点，属于____。'), options:[o('a principle or quotation', '道理论据'), o('factual evidence', '事实论据'), o('the thesis', '中心论点'), o('a description', '描写')], answer:0, explain:o('The writer uses Confucius’s words to support a claim about trust.', '引用孔子的话来说明守信的重要，这里属于道理论据。') },
 { q:o('“Sima Guang spent 19 years on 《资治通鉴》” is…', '“司马光编写《资治通鉴》，前后用了19年”属于____。'), options:[o('fact evidence', '事实论据'), o('reason evidence', '道理论据'), o('a sub-claim', '分论点'), o('a conclusion', '结论')], answer:0, explain:o('A historical fact.', '这是史实，属于事实论据。') },
 { q:o('Which method sets two approaches side by side?', '把正反两方面的事例放在一起论证，这种论证方法是____。'), options:[o('contrast', '对比论证'), o('analogy', '比喻论证'), o('example', '举例论证'), o('reasoning', '道理论证')], answer:0, explain:o('Contrast draws attention to the difference between two sides.', '正反对照是对比论证。') },
 { q:o('The effect of analogy (比喻论证) is mainly…', '比喻论证的作用主要是____。'), options:[o('vivid and easy to understand', '生动形象、通俗易懂'), o('adds authority', '增强权威性'), o('concrete and factual', '具体真实'), o('makes the point stand out by contrast', '鲜明突出')], answer:0, explain:o('An analogy uses something familiar to explain an idea.', '打比方能借熟悉的事物说明道理。') },
 { q:o('Where does a thesis usually NOT appear?', '论点一般不会出现在____。'), options:[o('inside a piece of quoted evidence', '论据的引文里'), o('the title', '标题'), o('the opening', '开头'), o('the ending', '结尾')], answer:0, explain:o('Title, opening, ending (sometimes the middle).', '论点常在标题、开头、结尾（有时在文中）。') },
 { q:o('In 《贵在坚持》, “坚持，还能让人在失败中找到出路” is…', '《贵在坚持》中“坚持，还能让人在失败中找到出路”是____。'), options:[o('a sub-claim', '分论点'), o('the main thesis', '中心论点'), o('fact evidence', '事实论据'), o('the conclusion', '结论')], answer:0, explain:o('It supports the main thesis from one angle.', '它从一个角度支持中心论点。') },
 { q:o('Which is NOT a requirement for good evidence?', '下列不属于论据要求的一项是____。'), options:[o('it should be exciting even if invented', '可以虚构，只要精彩'), o('it must be true', '真实可靠'), o('it must be typical', '典型，有代表性'), o('it must support the thesis', '紧扣论点')], answer:0, explain:o('Evidence must never be made up.', '论据必须真实，不能编造。') },
 { q:o('How many prescriptions did Tu Youyou initially collect?', '屠呦呦最初收集了多少个药方？'), options:[o('over 2,000', '2000多个'), o('640', '640个'), o('380', '380个'), o('191', '191个')], answer:0, explain:o('Tu collected over 2,000 prescriptions. She shortlisted 640.', '屠呦呦收集了两千多个药方，筛选出640个。') },
 { q:o('Bacon’s “some books are to be tasted…” in 《读书要有选择》 is…', '《读书要有选择》引用培根的话，运用的论证方法是____。'), options:[o('reasoning', '道理论证'), o('example', '举例论证'), o('contrast', '对比论证'), o('analogy', '比喻论证')], answer:0, explain:o('The author quotes Bacon to support choosing how closely to read.', '范文引用培根的话，说明读法可以随阅读目的而变。这是道理论证。') },
 { q:o('“三天打鱼，两天晒网” in 《贵在坚持》 is used to…', '《贵在坚持》中提到“三天打鱼，两天晒网”，作用是____。'), options:[o('argue from the opposite side, by contrast', '从反面论证，与坚持者形成对比'), o('describe a fishing trip', '描写打鱼的经过'), o('state the main thesis', '提出中心论点'), o('give a definition', '下定义')], answer:0, explain:o('The writer contrasts steady work with stopping and starting.', '反面事例，形成对比，使论证更有说服力。') }
];
Lab.quiz(Lab.$('#quiz'), QUIZ, { count:12 });
const SORT = { bins:[{ id:'e', en:'Example', zh:'举例论证' }, { id:'r', en:'Reasoning', zh:'道理论证' }, { id:'c', en:'Contrast', zh:'对比论证' }, { id:'a', en:'Analogy', zh:'比喻论证' }],
  items:[ { en:"Legend says Wang Xizhi practiced until washing his brush darkened a pond.", zh:'王羲之苦练书法，传说洗笔把池水都染黑了。', bin:'e' }, { en:"Tu Youyou’s team kept testing after setbacks and discovered artemisinin.", zh:'屠呦呦经过多次失败，终于发现了青蒿素。', bin:'e' },
    { en:"Confucius links study with reflection in the Analects.", zh:'《论语》说：“学而不思则罔，思而不学则殆。”', bin:'r' }, { en:"As the proverb says, “Time is worth its weight in gold.”", zh:'俗话说：“一寸光阴一寸金。”', bin:'r' },
    { en:"One student practices regularly; another rarely practices. Their progress differs.", zh:'一人经常练习，另一人很少练习。两人的进步不同。', bin:'c' }, { en:"One group reads daily; another reads rarely. The groups gain different amounts of practice.", zh:'一组每天读书，另一组很少读书。两组获得的练习量不同。', bin:'c' },
    { en:"Learning a new skill is like learning to ride a bike. At first you think about every move. With practice, it gets easier.", zh:'学一种新本领就像学骑车。刚开始要想每一步，练熟了就能顺着做下去。', bin:'a' }, { en:"Solving a problem with a group is like doing a jigsaw puzzle. Each person notices a different piece. Together they can see the whole picture.", zh:'几个人一起解题就像拼拼图。每个人注意到的部分不同，放在一起才看得到全图。', bin:'a' },
    { en:"Xunzi says that a long journey takes many small steps.", zh:'荀子说：“不积跬步，无以至千里。”', bin:'r' }, { en:"Sima Qian endured setbacks and completed the Records of the Grand Historian.", zh:'司马迁忍辱负重，最终写成了《史记》。', bin:'e' } ] };



const sortHost = one('#sort');
Lab.sort(sortHost, SORT);

// Keep the shared drag and touch behavior and expose the same actions to the keyboard.
function updateSortControls(){
  all('.bin, .chip', sortHost).forEach((control) => {
    const sorted = control.matches('.bin .chip');
    control.tabIndex = sorted ? -1 : 0;
    if (sorted){
      control.removeAttribute('role');
      control.removeAttribute('aria-pressed');
    } else {
      control.setAttribute('role', 'button');
      if (control.matches('.chip')) control.setAttribute('aria-pressed', control.classList.contains('sel'));
    }
  });
  one('.result', sortHost).setAttribute('role', 'status');
}

sortHost.addEventListener('keydown', (event) => {
  const control = event.target;
  if (!control.matches('.bin, .pool .chip') || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  control.click();
  if (control.matches('.bin')){
    (one('.pool .chip', sortHost) || one('.sreset', sortHost)).focus();
  }
});
new MutationObserver(updateSortControls).observe(sortHost, {
  childList:true, subtree:true, attributes:true, attributeFilter:['class']
});
updateSortControls();
register(...QUIZ.flatMap(({q, options, explain}) => [q, ...options, explain]), ...SORT.bins, ...SORT.items);

const vocabulary = [
  ['锲而不舍', 'qiè ér bù shě', o('Keep carving without stopping. It means to persevere.', '不停地刻，比喻坚持到底。')],
  ['镂', 'lòu', o('To engrave.', '雕刻。')],
  ['资治通鉴', 'Zīzhì Tōngjiàn', o('Sima Guang’s history of China.', '司马光主持编写的一部史书。')],
  ['屠呦呦', 'Tú Yōuyōu', o('A Chinese scientist and Nobel laureate.', '中国科学家、诺贝尔奖得主。')],
  ['疟疾', 'nüèjí', o('Malaria, a disease spread by infected mosquitoes.', '一种可由蚊虫传播的疾病。')],
  ['培根', 'Péigēn', o('Francis Bacon, the English author of Of Studies.', '英国作家，《论读书》的作者。')],
  ['咀嚼', 'jǔjué', o('To chew. Bacon uses it as an image for close reading.', '用牙齿嚼碎。培根用它比喻细读。')],
  ['昆虫记', 'Kūnchóng Jì', o('A book about insect life by Jean-Henri Fabre.', '法国昆虫学家法布尔描写昆虫生活的作品。')]
];
register(...vocabulary.map(([, , definition]) => definition));
renderLanguage(() => {
  one('#yw-vocab').innerHTML = vocabulary.map(([term, pinyin, definition]) =>
    `<div><dt lang="zh-CN" data-nopy>${term} <span class="py" data-noread>${pinyin}</span></dt><dd>${say(definition)}</dd></div>`).join('');
  one('#parts-flow').setAttribute('aria-label', L(o('The parts of an argument', '议论文的三要素')));
});

Lab.readAll(() => {
  const entries = readings.slice();
  all('main [data-zh], .yw-hero [data-zh]').forEach((node) => {
    if (!node.closest('[data-noread]')) entries.push(o(node.dataset.en ?? node.textContent, node.dataset.zh));
  });
  const fixed = vocabulary.map(([term]) => [term, 'zh']);
  const readingsByLang = entries.flatMap((entry) => ['en', 'zh'].flatMap((lang) =>
    Lab.paragraphClips(entry[lang], lang).map((clip) => [clip.trim(), lang])));
  return [...new Map([...fixed, ...readingsByLang].map((entry) => [entry.join('|'), entry])).values()];
});
