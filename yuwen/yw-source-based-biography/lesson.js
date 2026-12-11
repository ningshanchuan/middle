(() => {
  const T = (en, zh) => ({ en, zh });
  const evidence = {
    magnet: {
      year: 1833,
      name: T('Magnet demonstration', '电磁铁演示'),
      type: T('September 1833 · Archive account', '1833年9月 · 档案馆纪事'),
      fact: T('Henry’s magnet could support 3,600 pounds (about 1,630 kilograms). He demonstrated it at a graduation ceremony in Princeton, New Jersey.', '亨利的电磁铁能托住约1630千克的重物。他在新泽西州普林斯顿的一场毕业典礼上做了演示。'),
      caption: T('1880 illustration of a Henry electromagnet', '1880年发表的亨利电磁铁插图'),
      source: T('Smithsonian Institution Archives · Account of the 1833 demonstration', '史密森学会档案馆 · 1833年演示纪事'),
      action: T('Open Henry’s 1846 notebook entry ↗', '查看亨利1846年的笔记 ↗'),
      url: 'https://ids.si.edu/ids/deliveryService?id=SIA-SIA2012-6712',
      image: 'electromagnet.png'
    },
    notebook: {
      year: 1834,
      name: T('Experiment notebook', '实验笔记'),
      type: T('August 15, 1834 · Notebook entry', '1834年8月15日 · 实验笔记'),
      fact: T('Henry saw no spark with the short wire. With the longer wire, he recorded a faint spark.', '亨利用短导线时没看到火花。换用较长的导线后，他记下出现了微弱的火花。'),
      caption: T('Cover of Henry’s Record of Experiments, Book 1', '亨利《实验记录》第一册的封面'),
      source: T('Joseph Henry · Record of Experiments, Book 1, p. 1 · Smithsonian Institution Archives', '约瑟夫·亨利 ·《实验记录》第一册，第1页 · 史密森学会档案馆'),
      action: T('Read the notebook entry (PDF) ↗', '阅读这一页的转录（PDF）↗'),
      url: 'https://edan.si.edu/transcription/pdf_files/6726.pdf#page=178',
      image: 'notebook.jpg'
    },
    election: {
      year: 1846,
      name: T('Board minutes', '理事会会议记录'),
      type: T('December 3, 1846 · Meeting minutes', '1846年12月3日 · 会议记录'),
      fact: T('The minutes say Henry won a majority of the twelve votes. The archives’ later account gives his exact count as seven.', '会议记录写明，亨利获得了十二票中的过半数。档案馆后来的纪事写明，他得了七票。'),
      caption: T('Vote diagram · seven of twelve votes', '票数图 · 十二票中的七票'),
      source: T('Smithsonian Board of Regents · Minutes, December 3, 1846 · Smithsonian Institution Archives', '史密森学会理事会 · 1846年12月3日会议记录 · 史密森学会档案馆'),
      action: T('Read the printed minutes (PDF) ↗', '查阅刊印的会议记录（PDF）↗'),
      extra: T('Check the exact tally in the archive’s account (PDF) ↗', '在档案馆的纪事中核对票数（PDF）↗'),
      extraUrl: 'https://siarchives.si.edu/sites/default/files/pdfs/jhpp/JHP_First_Smithsonian_Secretary.pdf#page=2',
      url: 'https://www.govinfo.gov/content/pkg/SERIALSET-00495_00_00-112-0211-0000/pdf/SERIALSET-00495_00_00-112-0211-0000.pdf#page=11'
    },
    programme: {
      year: 1847,
      name: T('Plan for the Smithsonian', '史密森学会筹建方案'),
      type: T('December 13, 1847 · Plan adopted', '1847年12月13日 · 方案获通过'),
      fact: T('The board adopted Henry’s plan. It called for supporting original research and publishing the results.', '理事会通过了亨利的方案。方案提出支持原创研究，并发表研究成果。'),
      caption: T('Document symbol · open the PDF to see the original plan', '文件图示 · 打开PDF查看方案原文'),
      source: T('Joseph Henry · Programme of Organization, 1847 · Smithsonian Institution Archives', '约瑟夫·亨利 ·《史密森学会筹建方案》（1847）· 史密森学会档案馆'),
      action: T('Read the plan (PDF) ↗', '阅读方案原文（PDF）↗'),
      url: 'https://www.govinfo.gov/content/pkg/SERIALSET-00544_00_00-049-0048-0000/pdf/SERIALSET-00544_00_00-049-0048-0000.pdf#page=22'
    }
  };

  const copy = {
    drag: T('Drag record', '拖动材料卡'),
    empty: T('Place here', '放在这里'),
    ready: T('Pick a record and follow its date.', '选一份材料，看看它的日期。'),
    compare: T('Compare the dates on the cards with the dates on the timeline. You can move any card.', '对照卡片和时间轴上的日期。每张卡都可以再移动。'),
    newSlot: T('Keep going with another record, or move this one to a different year.', '可以再放一张材料卡，也可以移动这张卡。'),
    complete: T('★ Timeline complete. The 1846 vote marks the start of Henry’s new role.', '★ 时间轴拼好了。1846年的选举是亨利担任新职的起点。'),
    order: T('Story order', '讲述顺序'),
    voice: T('Read-aloud voice', '朗读声音'),
    pause: T('Pause preview', '暂停展览'),
    resume: T('Resume preview', '继续播放'),
    replay: T('Play preview', '播放展览')
  };

  const previews = {
    magnet: {
      number: T('3,600 lb', '3,600 磅'),
      caption: T('In 1833, Henry showed that an electromagnet could support 3,600 pounds (about 1,630 kilograms).', '1833年，亨利展示的电磁铁能托住约1630千克的重物。')
    },
    notebook: {
      number: T('A faint spark', '一丝火花'),
      caption: T('In 1834, Henry’s notebook captured a tiny spark seen in one of his experiments.', '1834年，亨利把实验中看到的一丝火花记在笔记里。')
    },
    election: {
      number: T('7 of 12', '十二票中的七票'),
      caption: T('In 1846, seven votes gave the experimenter a new job leading the Smithsonian.', '1846年，这七票让做实验的亨利当选为史密森学会的首任秘书。')
    }
  };

  const samples = {
    magnet: T('The Smithsonian Archives recounts Henry’s 1833 demonstration. His electromagnet could support up to 3,600 pounds.', '据史密森学会档案馆记载，1833年亨利做了一次电磁铁演示。这块电磁铁能托住约1630千克的重物。'),
    notebook: T('In his 1834 notebook, Henry recorded a faint spark when he used a longer wire.', '1834年，亨利在实验笔记里记下：换用较长的导线后，出现了微弱的火花。'),
    election: T('The Smithsonian board minutes record his election as first Secretary on December 3, 1846.', '史密森学会理事会的会议记录写明，他于1846年12月3日当选首任秘书。'),
    programme: T('His 1847 plan for the Smithsonian called for supporting research and publishing the results.', '1847年，亨利在史密森学会筹建方案中提出支持研究，并发表研究成果。')
  };
  const sampleBridges = {
    magnet: {
      election: T('The physicist who had demonstrated a magnet now led a scientific institution.', '这位曾展示电磁铁的物理学家，如今开始领导一个科学机构。'),
      programme: T('Henry went from demonstrating his own work to helping researchers share their findings in print.', '亨利曾亲自演示实验成果。后来，他又设法让研究者通过出版物分享各自的发现。')
    },
    notebook: {
      election: T('A scientist who had documented his own experiments now led a scientific institution.', '这位曾埋头记录实验的科学家，如今开始领导一个科学机构。'),
      programme: T('Years after recording his own experiments, he planned how to share the work of many scientists.', '多年前，他记录自己的实验。后来，他开始筹划怎样发表更多科学家的研究成果。')
    }
  };

  const stories = {
    scene: {
      years: [1833, 1846, 1847],
      lead: T('At a graduation ceremony in Princeton in 1833, Joseph Henry demonstrated an electromagnet. It could support 3,600 pounds.', '1833年，约瑟夫·亨利在普林斯顿的毕业典礼上展示了一块电磁铁。它能托住约1630千克的重物。'),
      bridge: T('In 1846, the Smithsonian board elected the Princeton scientist as its first Secretary.', '1846年，史密森学会理事会选举这位科学家担任首任秘书。'),
      effect: T('The demonstration gives readers a scene to picture. The election then shows how Henry’s work changed.', '从演示写起，读者先看到具体的场景。再写当选，就能看出亨利的工作发生了怎样的变化。')
    },
    turn: {
      years: [1846, 1833, 1847],
      lead: T('On December 3, 1846, Joseph Henry won seven of twelve votes. He became the Smithsonian’s first Secretary.', '1846年12月3日，约瑟夫·亨利获得十二票中的七票。他当选为史密森学会首任秘书。'),
      bridge: T('Thirteen years earlier, the Princeton scientist had demonstrated an electromagnet that could support 3,600 pounds.', '十三年前，这位普林斯顿的科学家曾展示一块能托住约1630千克重物的电磁铁。'),
      effect: T('The vote brings Henry’s change of role into focus. “Thirteen years earlier” guides readers back in time.', '从选举写起，亨利身份的转变更突出。“十三年前”提醒读者，故事回到了过去。')
    }
  };
  const closing = T('In 1847, the board adopted his plan to support research and publish findings.', '1847年，理事会通过了他提出的支持研究、发表成果的方案。');
  const claims = {
    direct: {
      text: T('Henry won a majority of the twelve votes.', '十二张选票中，亨利获得过半数票。'),
      note: T('Direct evidence is information a source states or shows. The December 3 minutes record a majority for Henry.', '直接证据是材料明确写出或展示的信息。12月3日的会议记录写明，亨利获得过半数票。')
    },
    inference: {
      text: T('The board may have valued Henry’s experience as an experimenter.', '理事会可能看重亨利做实验的经验。'),
      note: T('An inference is an interpretation based on clues. The minutes give the result of the vote. To explore the board’s reasons, look for nomination records or letters.', '推断是根据线索作出的解释。会议记录给出了投票结果。想弄清理事会为何选择亨利，可以查提名记录或当时的书信。')
    }
  };

  const quiz = [
    {
      q: T('A scientist writes about a summer she spent recording bird calls. Which form is this?', '一位科学家回忆自己某年夏天录制鸟鸣的经历。这属于哪种文体？'),
      options: [T('Memoir', '回忆录'), T('Biography by another author', '他人所写的传记'), T('Timeline', '时间轴'), T('Meeting minutes', '会议记录')],
      answer: 0,
      explain: T('A memoir looks back on part of the writer’s own life.', '回忆录回顾的是作者亲身经历的一段往事。')
    },
    {
      q: T('A machine was demonstrated in 1833. A drawing of it appeared in 1880. Which year marks the demonstration?', '一台机器于1833年演示过，描绘它的插图于1880年发表。时间轴上，演示应放在哪一年？'),
      options: [T('1880, when the drawing appeared', '1880年，插图发表的年份'), T('1833, when the demonstration took place', '1833年，演示发生的年份'), T('Both years at the same point', '把两个年份放在同一个节点'), T('Neither, because the dates differ', '两个都不用，因为日期不同')],
      answer: 1,
      explain: T('The demonstration and the publication are different events. Place the demonstration at its own date.', '演示和发表插图是两件事。演示应放在它实际发生的年份。')
    },
    {
      q: T('Which pair best shows how Henry’s work changed after the 1846 election?', '哪两份材料最能看出1846年当选前后，亨利的工作有了怎样的变化？'),
      options: [T('Two reproductions of his portrait', '同一幅肖像的两张复制品'), T('Two accounts of the 1833 demonstration', '两篇关于1833年演示的记述'), T('His 1834 lab notebook and 1847 plan to share research', '1834年的实验笔记与1847年提出发表研究成果的方案'), T('Two entries on one page of the notebook', '同一页实验笔记上的两条记录')],
      answer: 2,
      explain: T('One source shows him recording his own tests. The other shows him planning how an institution would share research.', '一份材料写的是他记录自己的实验，另一份写的是他为机构规划如何发表研究成果。')
    },
    {
      q: T('Which sentence gives readers the clearest way to check a detail?', '哪一句最方便读者核实细节？'),
      options: [T('Henry got seven votes, as most people know.', '大家都知道亨利得了七票。'), T('Some old records say Henry won narrowly.', '有些旧档案说亨利险胜。'), T('A website says Henry got enough votes.', '有个网站说亨利得到了足够的票。'), T('The Smithsonian board minutes for December 3, 1846, record a majority for Henry.', '史密森学会理事会1846年12月3日的会议记录写明，亨利获得过半数票。')],
      answer: 3,
      explain: T('Naming the board, the kind of record, and the date gives readers a trail to follow.', '写清理事会、材料类型和日期，读者就能顺着这些线索查找原件。')
    },
    {
      q: T('The minutes record who won the vote. Which sentence makes an inference?', '会议记录写明了谁当选。哪一句作出了推断？'),
      options: [T('The board voted in December 1846.', '理事会于1846年12月投票。'), T('Henry may have wanted a chance to help other researchers.', '亨利可能想借此机会帮助其他研究者。'), T('Henry won a majority of the twelve votes.', '十二票中，亨利获得了过半数。'), T('The board elected Henry as Secretary.', '理事会选亨利担任秘书。')],
      answer: 1,
      explain: T('“May have wanted” suggests a motive. A vote count alone cannot establish what Henry wanted.', '“可能想”在推测动机。仅凭票数无法确定亨利的想法。')
    },
    {
      q: T('A biography opens with the 1846 vote and then describes the 1833 magnet. Which transition helps readers follow?', '小传从1846年选举写起，接着写1833年的电磁铁演示。哪个过渡最清楚？'),
      options: [T('Thirteen years earlier…', '十三年前……'), T('The following year…', '第二年……'), T('Later that month…', '当月晚些时候……'), T('At the same time…', '与此同时……')],
      answer: 0,
      explain: T('The opening can jump ahead, then look back. The transition shows where readers are in time.', '开头可以先写后来的事，再回到过去。过渡语帮读者跟上时间的变化。')
    },
    {
      q: T('Which source could help verify why Henry accepted the job?', '哪份材料最能帮助核实亨利为什么接受这个职位？'),
      options: [T('A later portrait with no caption', '一幅后来的无说明肖像'), T('A timeline listing only the year he accepted', '只列出他接受职位年份的时间轴'), T('A letter Henry wrote at the time explaining his reasons', '亨利当时写的、说明自己理由的信'), T('A second copy of the board’s vote tally', '同一份投票统计的另一张复制件')],
      answer: 2,
      explain: T('A letter with his reasons provides evidence about his stated motive. It can be checked against other records.', '这封信能说明他自己说出的理由，还可以用其他材料相互印证。')
    },
    {
      q: T('A profile focuses on a botanist’s shift from collecting plants to running a museum. Which detail belongs?', '一篇小传侧重写一位植物学家从采集植物到管理博物馆的转变。该选哪条细节？'),
      options: [T('The color of a frame around a later portrait', '后来一幅肖像的画框颜色'), T('The name of a neighbor’s dog', '邻居家的狗叫什么'), T('The weather on an unrelated holiday', '某个无关假日的天气'), T('The dated letter appointing the botanist as museum director', '注明日期的博物馆馆长任命信')],
      answer: 3,
      explain: T('Select details that help explain the focus. The appointment letter gives a verifiable date for the change in role.', '要选能突出重点的细节。任命信提供了可以核实的日期，说明身份何时发生变化。')
    }
  ];

  const $ = id => document.getElementById(id);
  const show = (id, pair) => { $(id).textContent = Lab.L(pair); };
  const chronological = Object.keys(evidence);
  const track = Array(chronological.length).fill(null);
  const cards = new Map();
  const slots = [];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const previewKeys = Object.keys(previews);
  const previewButtons = [...document.querySelectorAll('[data-preview]')];
  const storyYears = new Map();
  let previewIndex = 0;
  let previewTimer;
  let previewPaused = false;
  let selected = 'magnet';
  let opening = 'scene';
  let lens = 'direct';
  let drag = null;

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function voteDiagram() {
    const votes = element('div', 'vote-diagram');
    for (let index = 0; index < 12; index++) votes.append(element('i'));
    return votes;
  }

  function renderPreview(animate = false) {
    const preview = previews[previewKeys[previewIndex]];
    show('archive-number', preview.number);
    show('archive-caption', preview.caption);
    previewButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(previewIndex === index)));
    show('archive-play', previewTimer ? copy.pause : previewPaused ? copy.resume : copy.replay);
    if (animate && !reduceMotion.matches) {
      $('archive-hook').animate([{ transform: 'translateY(5px)', opacity: .5 }, { transform: 'none', opacity: 1 }],
        { duration: 360, easing: 'ease-out' });
    }
  }

  function stopPreview(paused = false) {
    window.clearTimeout(previewTimer);
    previewTimer = undefined;
    previewPaused = paused;
  }

  function playPreview() {
    $('archive-hook').setAttribute('aria-live', 'off');
    previewTimer = window.setTimeout(() => {
      previewIndex += 1;
      if (previewIndex < previewKeys.length - 1) playPreview();
      else stopPreview();
      renderPreview(true);
    }, 3600);
  }

  function setupPreview() {
    previewButtons.forEach((button, index) => button.addEventListener('click', () => {
      stopPreview();
      $('archive-hook').setAttribute('aria-live', 'polite');
      previewIndex = index;
      renderPreview(true);
    }));
    $('archive-play').addEventListener('click', () => {
      if (previewTimer) stopPreview(true);
      else {
        if (!previewPaused) previewIndex = 0;
        playPreview();
      }
      renderPreview();
    });
    $('archive-open').addEventListener('click', () => {
      stopPreview();
      selected = previewKeys[previewIndex];
      renderPreview();
      renderRecord();
      $('evidence-title').focus({ preventScroll: true });
    });
    reduceMotion.addEventListener('change', event => {
      if (!event.matches || !previewTimer) return;
      stopPreview(true);
      renderPreview();
    });
    if (!reduceMotion.matches) playPreview();
    else stopPreview();
  }

  function renderRecord() {
    const record = evidence[selected];
    const art = $('record-art');
    if (art.dataset.kind !== selected) {
      art.dataset.kind = selected;
      if (record.image) {
        const image = element('img');
        image.src = 'yw-source-based-biography/' + record.image;
        image.alt = '';
        art.replaceChildren(image);
      } else art.replaceChildren(selected === 'election' ? voteDiagram() : element('div', 'archive-sheet'));
    }
    show('record-type', record.type);
    show('record-title', record.name);
    show('record-fact', record.fact);
    show('record-caption', record.caption);
    show('record-source', record.source);
    $('record-link').href = record.url;
    show('record-link', record.action);
    const extra = $('record-extra');
    extra.hidden = !record.extraUrl;
    if (record.extraUrl) extra.href = record.extraUrl;
    else extra.removeAttribute('href');
    show('record-extra', record.extra);
    for (const [key, card] of cards) {
      card.box.dataset.active = String(key === selected);
      card.pick.setAttribute('aria-pressed', String(key === selected));
    }
  }

  function renderTrack() {
    slots.forEach(({ button, name, date }, index) => {
      const key = track[index];
      button.dataset.filled = Boolean(key);
      name.textContent = Lab.L(key ? evidence[key].name : copy.empty);
      date.textContent = key ? evidence[key].year : '';
    });
    const count = track.filter(Boolean).length;
    const misplaced = track.some((key, index) => key && key !== chronological[index]);
    show('desk-status', misplaced ? copy.compare : count === slots.length ? copy.complete : count ? copy.newSlot : copy.ready);
  }

  function place(key, index) {
    const previous = track.indexOf(key);
    if (previous === index) return;
    if (previous >= 0) track[previous] = track[index];
    track[index] = key;
    renderTrack();
    if (!reduceMotion.matches) slots[index].button.animate(
      [{ transform: 'scale(.96)' }, { transform: 'none' }], { duration: 230, easing: 'ease-out' });
  }

  function slotAt(x, y) {
    return document.elementFromPoint(x, y)?.closest('[data-slot]');
  }

  function startDrag(event, key) {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    event.preventDefault();
    selected = key;
    renderRecord();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const ghost = element('div', 'drag-tag', Lab.L(evidence[key].name));
    ghost.setAttribute('aria-hidden', 'true');
    document.body.append(ghost);
    drag = { key, pointer: event.pointerId, ghost, target: null };
    moveDrag(event);
  }

  function moveDrag(event) {
    if (!drag || event.pointerId !== drag.pointer) return;
    const halfWidth = drag.ghost.offsetWidth / 2;
    drag.ghost.style.left = Math.max(halfWidth, Math.min(innerWidth - halfWidth, event.clientX)) + 'px';
    drag.ghost.style.top = Math.max(drag.ghost.offsetHeight + 8, event.clientY) + 'px';
    const target = slotAt(event.clientX, event.clientY);
    if (target === drag.target) return;
    if (drag.target) delete drag.target.dataset.over;
    if (target) target.dataset.over = 'true';
    drag.target = target;
  }

  function endDrag(event) {
    if (!drag || event.pointerId !== drag.pointer) return;
    const target = event.type === 'pointerup' && slotAt(event.clientX, event.clientY);
    if (target) place(drag.key, Number(target.dataset.slot));
    if (drag.target) delete drag.target.dataset.over;
    drag.ghost.remove();
    drag = null;
  }

  function buildDesk() {
    for (const key of ['election', 'magnet', 'programme', 'notebook']) {
      const box = element('div', 'tray-card');
      const pick = element('button');
      const name = element('span', 'tray-name');
      pick.type = 'button';
      pick.dataset.key = key;
      pick.append(name, element('span', 'tray-date', evidence[key].year));
      pick.addEventListener('click', () => { selected = key; renderRecord(); });
      const grip = element('span', 'grip');
      grip.setAttribute('aria-hidden', 'true');
      grip.addEventListener('pointerdown', event => startDrag(event, key));
      grip.addEventListener('pointermove', moveDrag);
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) grip.addEventListener(type, endDrag);
      box.append(pick, grip);
      $('record-tray').append(box);
      cards.set(key, { box, pick, name, grip });
    }
    chronological.forEach((key, index) => {
      const item = element('li');
      const button = element('button');
      const name = element('small');
      const date = element('small', 'placed-date');
      button.type = 'button';
      button.dataset.slot = index;
      button.append(element('b', '', evidence[key].year), name, date);
      button.addEventListener('click', () => place(selected, index));
      item.append(button);
      $('year-track').append(item);
      slots.push({ button, name, date });
    });
    $('clear-track').addEventListener('click', () => { track.fill(null); renderTrack(); });
  }

  function renderStory(animate = false) {
    const story = stories[opening];
    const order = $('story-order');
    order.setAttribute('aria-label', Lab.L(copy.order));
    const positions = new Map();
    for (const year of story.years) {
      if (!storyYears.has(year)) {
        const record = Object.values(evidence).find(item => item.year === year);
        const item = element('li');
        const label = element('span');
        item.append(element('strong', '', year), label);
        storyYears.set(year, { item, label, record });
      }
      const { item, label, record } = storyYears.get(year);
      positions.set(year, item.getBoundingClientRect());
      label.textContent = Lab.L(record.name);
    }
    order.replaceChildren(...story.years.map(year => storyYears.get(year).item));
    if (animate && !reduceMotion.matches) for (const year of story.years) {
      const { item } = storyYears.get(year);
      const before = positions.get(year);
      const after = item.getBoundingClientRect();
      item.animate([{ transform: `translate(${before.left - after.left}px, ${before.top - after.top}px)` },
        { transform: 'none' }], { duration: 330, easing: 'cubic-bezier(.22,.8,.26,1)' });
    }
    show('story-lead', story.lead);
    show('story-bridge', story.bridge);
    show('story-close', closing);
    show('story-effect', story.effect);
    document.querySelectorAll('[data-opening]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.opening === opening)));
  }

  function renderClaim() {
    $('claim-slip').dataset.mode = lens;
    show('claim-text', claims[lens].text);
    show('claim-note', claims[lens].note);
    document.querySelectorAll('[data-lens]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lens === lens)));
  }

  function renderSample() {
    const first = $('sample-first').value;
    const last = $('sample-last').value;
    show('sample-early', samples[first]);
    show('sample-late', samples[last]);
    show('sample-bridge', sampleBridges[first][last]);
  }

  function setupQuiz() {
    const quizElement = $('bio-quiz');
    Lab.quiz(quizElement, quiz, { count: quiz.length });
    const question = quizElement.querySelector('.qtext');
    const feedback = quizElement.querySelector('.feedback');
    const next = quizElement.querySelector('.qnext');
    question.tabIndex = -1;
    feedback.setAttribute('aria-live', 'polite');
    quizElement.querySelector('.explain').setAttribute('aria-live', 'polite');
    quizElement.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus({ preventScroll: true });
      if (event.target === next) question.focus();
    });
  }

  const pairsToRows = pairs => pairs.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
  const staticCopy = [...document.querySelectorAll('main [data-zh], .bio-hero [data-zh]')]
    .map(node => T(node.dataset.en ?? node.textContent, node.dataset.zh));
  const placeholders = [...document.querySelectorAll('[data-zh-placeholder]')]
    .map(node => T(node.dataset.enPh ?? node.placeholder, node.dataset.zhPlaceholder));
  const navLabels = [...document.querySelectorAll('[data-nav]')]
    .map(section => T(section.dataset.nav, section.dataset.navZh));
  const values = objects => Object.values(objects).flatMap(Object.values).filter(value => value?.en && value?.zh);

  function renderSharedLabels() {
    const title = document.querySelector('.bio-hero h1');
    document.title = Lab.L(T(title.dataset.en, title.dataset.zh)) + ' · ' + Lab.L(Lab.UI.home);
    for (const [selector, pair] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', copy.voice]]) {
      const button = document.querySelector(selector);
      button.title = Lab.L(pair);
      button.setAttribute('aria-label', button.title);
    }
    document.querySelectorAll('.lab-lang button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
  }

  Lab.ready(() => {
    setupPreview();
    buildDesk();
    document.querySelectorAll('[data-opening]').forEach(button => button.addEventListener('click', () => {
      opening = button.dataset.opening;
      renderStory(true);
    }));
    document.querySelectorAll('[data-lens]').forEach(button => button.addEventListener('click', () => {
      lens = button.dataset.lens;
      renderClaim();
    }));
    $('sample-first').addEventListener('change', renderSample);
    $('sample-last').addEventListener('change', renderSample);
    Lab.onLang(() => {
      renderSharedLabels();
      for (const [key, card] of cards) {
        card.name.textContent = Lab.L(evidence[key].name);
        card.grip.title = Lab.L(copy.drag);
      }
      if (drag) drag.ghost.textContent = Lab.L(evidence[drag.key].name);
      document.querySelectorAll('[data-zh-alt]').forEach(image => {
        image.dataset.enAlt ??= image.alt;
        image.alt = Lab.L(T(image.dataset.enAlt, image.dataset.zhAlt));
      });
      renderPreview();
      renderRecord();
      renderTrack();
      renderStory();
      renderClaim();
      renderSample();
    });
    setupQuiz();
    Lab.readAll(() => pairsToRows([
      ...staticCopy, ...placeholders, ...navLabels, ...Object.values(copy), Lab.UI.theme, ...values(previews), ...values(evidence),
      ...values(stories), ...values(claims), ...Object.values(samples), ...values(sampleBridges), closing,
      ...[1880, ...chronological.map(key => evidence[key].year)].map(year => T(String(year), String(year))),
      T('1797–1878', '1797–1878'),
      ...[...document.querySelectorAll('[data-zh-alt]')].map(image => T(image.dataset.enAlt, image.dataset.zhAlt))
    ]));
    if (Lab.collectAll) {
      const { q, right, wrong, done, nextQ, again } = Lab.UI;
      const counts = Array.from({ length: quiz.length + 1 }, (_, count) => count);
      const formatted = (pair, first, total) => T(
        pair.en.replace(/\{[ns]\}/, first).replace('{t}', total),
        pair.zh.replace(/\{[ns]\}/, first).replace('{t}', total)
      );
      Lab.registerPool(pairsToRows([
        ...quiz.flatMap(item => [item.q, ...item.options, item.explain,
          T(wrong.en + item.options[item.answer].en, wrong.zh + item.options[item.answer].zh)]),
        right, nextQ, again,
        ...counts.slice(1).map(count => formatted(q, count, quiz.length)),
        ...counts.map(count => formatted(done, count, quiz.length))
      ]));
    }
  });
})();
