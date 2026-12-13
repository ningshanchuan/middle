(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const T = (en, zh) => ({en, zh});
  const original = text => T(text, text);
  const L = text => Lab.L(text);

  const photoURL = 'https://www.loc.gov/exhibits/treasures/tr22c.html#obj66';
  const issueURL = 'https://www.loc.gov/item/sn88085187/1903-12-26/ed-1/';
  const newsURL = 'https://www.loc.gov/resource/sn88085187/1903-12-26/ed-1/?sp=3';
  const scanURL = 'https://tile.loc.gov/image-services/iiif/service:ndnp:wa:batch_wa_dogwood_ver01:data:sn88085187:00211108149:1903122601:0028/full/pct:25/0/default.jpg';
  const frontURL = scanURL.replace('0028/full/pct:25', '0026/full/pct:12.5');
  const shortVideo = 'https://tile.loc.gov/storage-services/media/webcasts/2025/25-044sgp0000_09/25-044sgp0000_09';
  const shortCaptions = 'https://tile.loc.gov/streaming-services/iiif/media:webcasts:2025:25-044sgp0000_09:25-044sgp0000_09-1920x1080_6000/full/full/0/full/default.vtt';
  const sources = {
    photo: {
      title: T('First Flight, December 17, 1903', '《首飞，1903 年 12 月 17 日》'),
      creator: T('John T. Daniels', '约翰·T·丹尼尔斯'),
      date: T('17 December 1903', '1903 年 12 月 17 日'),
      archive: T('Library of Congress', '美国国会图书馆'),
      url: photoURL,
      locator: T('loc.gov · photo exhibit', 'loc.gov · 照片展品'),
      creditURL: 'https://commons.wikimedia.org/wiki/File:First_flight2.jpg',
      credit: T('John T. Daniels · Wikimedia Commons · Public domain', '约翰·T·丹尼尔斯 · 维基共享资源 · 公有领域'),
      alt: T('Orville Wright flies just above the sand while Wilbur runs beside the plane.', '飞机刚离开沙地，奥维尔操纵飞机，威尔伯在旁边奔跑。'),
      caption: T('Wilbur runs beside the Flyer as Orville lifts off near Kitty Hawk, North Carolina.', '在北卡罗来纳州基蒂霍克附近，奥维尔驾驶飞行者号起飞，威尔伯在旁边奔跑。'),
      artifact: T('The photo shows Orville taking off. He flew 120 feet (about 37 meters) in 12 seconds.', '照片上，奥维尔刚刚起飞。他用 12 秒飞了 120 英尺（约 37 米）。'),
      record: T('Orville set up the camera. John T. Daniels released the shutter. The library preserves the glass negative.', '奥维尔架好相机，约翰·T·丹尼尔斯按下快门。玻璃底片由美国国会图书馆保存。'),
      claim: T('Wilbur runs beside the Flyer as it lifts off', '飞行者号离地时，威尔伯还在旁边奔跑'),
      follow: T('Daniels is the name to look for in Works Cited.', '在文末引用文献表中，找以 Daniels 开头的条目。'),
      key: 'Daniels',
      keyField: 'creator',
      mla: {creator: 'Daniels, John T.', title: 'First Flight, December 17, 1903', date: '17 Dec. 1903', archive: 'Library of Congress'}
    },
    news: {
      title: T('Ohio Boys Who Have Invented a Flying Machine Which Flies', '《俄亥俄州小伙发明了一台能飞的机器》'),
      creator: null,
      date: T('26 December 1903', '1903 年 12 月 26 日'),
      paper: T('The Tacoma Times', '《塔科马时报》'),
      page: T('Page 3', '第 3 版'),
      archive: T('Chronicling America', '美国历史报纸档案 Chronicling America'),
      url: scanURL,
      locator: T('tile.loc.gov · page 3 scan', 'tile.loc.gov · 第 3 版扫描件'),
      creditURL: 'https://commons.wikimedia.org/wiki/File:Early_media_coverage_of_the_Wright_Brothers.jpg',
      credit: T('The Tacoma Times · Wikimedia Commons · Public domain', '《塔科马时报》 · 维基共享资源 · 公有领域'),
      alt: T('A headline about an invention that flies, above portraits of the Wright brothers.', '一则关于发明飞行机器的标题，下方画着莱特兄弟的肖像。'),
      caption: T('Nine days after the flight, The Tacoma Times published this illustrated article about the Wright brothers.', '首飞九天后，《塔科马时报》刊登了这篇图文报道，介绍莱特兄弟。'),
      artifact: T('A Tacoma newspaper printed these portraits nine days after the flight.', '首飞九天后，塔科马的一份报纸刊登了这两幅肖像。'),
      record: T('The article ran on page 3 of The Tacoma Times. There is no byline.', '报道刊登在《塔科马时报》第 3 版。文章上没有作者署名。'),
      claim: T('The Tacoma Times reported that the brothers’ machine had flown', '《塔科马时报》报道，莱特兄弟的机器已经飞了起来'),
      follow: T('Look for “Ohio Boys” at the start of the full headline in Works Cited.', '在文末引用文献表中，找以 “Ohio Boys” 开头的完整标题。'),
      key: '“Ohio Boys”',
      keyField: 'title',
      mla: {title: 'Ohio Boys Who Have Invented a Flying Machine Which Flies', date: '26 Dec. 1903', paper: 'The Tacoma Times', page: 'p. 3', archive: 'Chronicling America'}
    }
  };

  const labels = {
    source: T('Archive item', '档案资料'),
    depth: T('Layers of the source trail', '追溯出处的三个层次'),
    newspaper: T('Newspaper view', '报纸显示方式'),
    wording: T('Ways to use a source', '使用资料的方式'),
    locator: T('How precise the link is', '链接定位的范围'),
    openPhoto: T('See the library’s exhibit ↗', '查看图书馆展品 ↗'),
    openScan: T('Open the page scan ↗', '打开整版扫描件 ↗'),
    creator: T('Creator', '创作者'), title: T('Title', '题名'), date: T('Date', '日期'),
    paper: T('Newspaper', '报纸名称'), page: T('Page', '页码'), archive: T('Online archive', '数字档案库'),
    stable: T('Stable link', '固定链接'),
    noByline: T('No byline printed', '原文无署名'),
    leaveOut: T('Omit the author', '作者项省略'),
    waiting: T('Waiting for a detail', '待填'),
    emptyEntry: T('Add details to see the full entry take shape.', '加入信息，看看完整条目怎样写成。'),
    draft: T('Citation in progress', '引用条目尚未写全'),
    emptyKey: T('Add the name or title to connect the citation.', '填入姓名或题名，接通引用线索。'),
    needsAuthor: T('Save the creator to add the citation key.', '保存创作者信息，就会出现正文里的标注。'),
    needsTitle: T('Save the headline to add the citation key.', '保存报道标题，就会出现正文里的标注。'),
    titleFirst: T('The full entry starts with the headline.', '文末条目以完整标题开头。'),
    creatorFirst: T('The full entry starts with the photographer’s surname.', '文末条目以摄影者的姓氏开头。'),
    addPage: T('Add the page number to finish the in-text citation.', '补上页码，正文标注就完整了。'),
    completed: T('Source slip complete.', '出处卡已填全。'),
    saved: T('Saved {detail}.', '已加入{detail}。'),
    removed: T('Removed {detail}.', '已移除{detail}。'),
    progress: T('{n} of {total} details saved.', '已填 {n} 项，共 {total} 项。'),
    remove: T('Remove {detail}', '移除{detail}'),
    save: T('Save {detail}', '保存{detail}'),
    scanAlt: T('Page 3 of The Tacoma Times. An outline surrounds the Wright brothers’ article near the top center.', '《塔科马时报》第 3 版。虚线框标出上方中间的莱特兄弟报道。'),
    clipAlt: T('The headline and portraits in The Tacoma Times. Two columns of text follow.', '《塔科马时报》的标题和肖像，下方是两栏报道文字。'),
    detailAlt: T('Enlarged newspaper text. An underline marks the exact quoted words across two lines.', '放大的报纸原文。下划线标出了跨两行的原话。'),
    frontAlt: T('Front page of The Tacoma Times for December 26, 1903.', '1903 年 12 月 26 日《塔科马时报》的头版。'),
    videoTitle: T('Library of Congress demonstration of the citation tool', '美国国会图书馆的引用工具演示'),
    captions: T('English captions', '英语字幕'),
    videoError: T('The video could not load. You can still read the transcript below.', '视频暂时无法加载。你仍可打开下方的文字稿。'),
    excerptTranslation: T('', '译文：一台确实能飞的机器。'),
    footer: T('China · 2022 Chinese language arts, Stage 4, cross-media reading and communication', '中国 · 2022 年版义务教育语文课程标准，第四学段跨媒介阅读与交流')
  };
  const replay = T('Replay trail', '重播出处线索');
  const pause = T('Pause trail', '暂停播放');
  const resume = T('Resume trail', '继续播放');
  const viewCaptions = {
    clip: T('The quoted phrase appears in the left column below the portraits.', '原话在两幅肖像下方的左栏。'),
    detail: T('The underline follows the exact words across two lines of print.', '顺着两行下方的标记读，就能找到被引用的原话。'),
    page: T('The dashed frame locates the clipping near the top of page 3.', '虚线框标出了剪报在第 3 版上方的位置。')
  };
  const addresses = {
    archive: {
      url: 'https://www.loc.gov/collections/chronicling-america/',
      target: 'https://guides.loc.gov/chronicling-america',
      label: T('Open the archive guide ↗', '打开档案库指南 ↗'),
      caption: T('A collection brings many newspapers together. You would still need to find the title, date and page.', '档案库汇集了多种报纸。还要继续找报纸名、出版日期和版面。')
    },
    issue: {
      url: issueURL,
      target: frontURL,
      label: T('Open the front-page scan ↗', '打开头版扫描件 ↗'),
      caption: T('The title and date identify one issue. Readers still need to turn to page 3.', '报纸名和日期能确定是哪一期。读者还要翻到第 3 版。')
    },
    page: {
      url: newsURL,
      target: scanURL,
      label: labels.openScan,
      caption: T('This address points to page 3 of the December 26, 1903 issue of The Tacoma Times.', '这个地址定位到 1903 年 12 月 26 日《塔科马时报》的第 3 版。')
    }
  };
  const writing = {
    quote: {
      title: T('Direct quotation', '直接引用'),
      model: T('The article called the invention “a flying machine that really flies” (“Ohio Boys” 3).', '报道把这项发明称作“一台确实能飞的机器”（“Ohio Boys” 3）。'),
      reason: T('A direct quotation keeps the exact words in quotation marks. The parentheses give the short title and page.', '直接引用用引号标出原话。括号里是短标题和版号。')
    },
    paraphrase: {
      title: T('Paraphrase', '转述'),
      model: T('The paper reported a successful flight for the Wright brothers’ airplane near Kitty Hawk (“Ohio Boys” 3).', '据报道，莱特兄弟的飞机在基蒂霍克附近完成了飞行（“Ohio Boys” 3）。'),
      reason: T('A paraphrase keeps the meaning and uses new words and a new sentence structure. It still credits the article.', '转述保留原意，用自己的词语和句式表达。转述也要注明出处。')
    }
  };

  const quiz = [
    {q: T('A library page shows a 1903 newspaper scan. Which item first carried the report?', '一个图书馆网页展示了 1903 年的报纸扫描件。报道最初刊登在哪里？'),
      options: [T('The printed newspaper', '当年印刷的报纸'), T('The library homepage', '图书馆主页'), T('The search result', '搜索结果'), T('The download button', '下载按钮')], answer: 0,
      explain: T('The newspaper carried the original report. The archive gives readers access to a scan.', '当年的报纸刊登了原始报道。档案网站让读者看到它的扫描件。')},
    {q: T('Which four details give a reader a good starting point for finding an online photograph?', '要让读者在网上找回一张照片，先记下哪四项信息？'),
      options: [T('Crop, color, file size and screen brightness', '裁切、颜色、文件大小和屏幕亮度'), T('Creator, title, date and stable link', '创作者、题名、日期和固定链接'), T('Search terms, device, time and browser', '关键词、设备、时间和浏览器'), T('Image caption, screen size, folder and font', '图注、屏幕大小、文件夹和字体')], answer: 1,
      explain: T('Those details identify the item and tell the next reader where to find it.', '这些信息既能说明是哪一张照片，也能帮助读者找回它。')},
    {q: T('Which link should you save to return to page 3 of a specific newspaper issue?', '要找回某期报纸的第 3 版，最适合保留哪个链接？'),
      options: [T('The archive’s homepage', '档案网站的首页'), T('The results for the word “flight”', '搜索“飞行”的结果页'), T('The archive link that opens that issue at page 3', '打开该期第 3 版的档案链接'), T('The browser’s new-tab page', '浏览器的新标签页')], answer: 2,
      explain: T('The page link takes readers straight to the scan you used.', '这个链接能让读者直接打开你使用过的那一版扫描件。')},
    {q: T('The archive names the photographer Rivera. Which Works Cited opening matches (Rivera)?', '档案注明摄影者姓 Rivera。正文标注 (Rivera) 对应哪一个文末条目开头？'),
      options: [T('Library Photo Archive.', 'Library Photo Archive.（图书馆照片档案）'), T('Bridge in Fog.', 'Bridge in Fog.（雾中的桥）'), T('10 May 1931.', '10 May 1931.（1931 年 5 月 10 日）'), original('Rivera, Elena.')], answer: 3,
      explain: T('The surname in the text matches the first name element in the Works Cited entry.', '正文标注里的姓氏，对应文末条目开头的姓氏。')},
    {q: T('An unsigned article is titled “Storm Closes the Old Bridge.” What starts the MLA entry?', '一篇文章没有署名，标题是《暴风雨让老桥封闭》。MLA 条目从哪一项写起？'),
      options: [T('The article’s title', '文章标题'), T('The archive’s director', '档案馆负责人'), T('The reporter’s guessed name', '猜出的记者姓名'), T('The word Anonymous', '“匿名”一词')], answer: 0,
      explain: T('When the author is missing, MLA starts the entry with the title.', '没有作者署名时，MLA 条目以标题开头。')},
    {q: T('You reuse the words “a flying machine that really flies.” How should you show that?', '你原样用了 “a flying machine that really flies” 这几个词。应该怎么标注？'),
      options: [T('Put them in italics and leave out the source', '设成斜体，省略出处'), T('Put the exact words in quotation marks and cite the article', '用引号标出原话，并注明文章出处'), T('Remove the quotation marks and cite the article', '不用引号，只注明文章出处'), T('Change one word and keep the quotation marks', '改动一个词，仍用引号')], answer: 1,
      explain: T('A direct quote preserves the source’s exact words. The citation tells readers where they came from.', '直接引用要保留原文用词。引用标注告诉读者这些话出自哪里。')},
    {q: T('You rewrite the report’s main idea in your own words. What should you keep?', '你用自己的话转述了报道的主要意思。还需要保留什么？'),
      options: [T('All the original wording', '所有原文用词'), T('Quotation marks around your own sentence', '在自己的句子两边加引号'), T('The original meaning and a citation', '原意和出处标注'), T('Every sentence in the article', '文章里的每一句话')], answer: 2,
      explain: T('A paraphrase changes the wording and structure. The idea still comes from the source.', '转述会改写用词和句式，但这层意思仍然来自原资料。')},
    {q: T('An article has no byline. Its title starts with “Ohio Boys” and the quote appears on page 3. Which note fits?', '一篇文章没有署名，标题以 “Ohio Boys” 开头。原话在第 3 版。哪条正文标注合适？'),
      options: [original('(Daniels 3)'), original('(1903)'), original('(Chronicling America)'), original('(“Ohio Boys” 3)')], answer: 3,
      explain: T('The short title matches the entry’s opening. The number sends readers to the page with the quote.', '短标题对应文末条目的开头。数字指明原话所在的版面。')}
  ];

  const fields = source => source.paper ? ['creator', 'title', 'paper', 'date', 'page', 'archive', 'stable'] : ['creator', 'title', 'date', 'archive', 'stable'];
  const available = source => fields(source).filter(key => key !== 'creator' || source.creator);
  const state = {
    trailSource: 'photo', deskSource: 'photo', depth: 0, writing: 'quote', pageView: 'detail', address: 'page',
    saved: Object.fromEntries(Object.entries(sources).map(([id, source]) => [id, new Set(available(source))])),
    slipAction: null
  };
  const current = () => sources[state.deskSource];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let trailTimer = 0;
  let trailPaused = false;
  const quizHost = $('#quiz');
  const valueFor = (source, key) => key === 'stable' ? source.locator : source[key] || labels.noByline;
  const text = (selector, value) => { $(selector).textContent = L(value); };

  function readable(el, value) {
    el.dataset.readPara = JSON.stringify([value]);
    return el;
  }

  function node(tag, value, className) {
    const el = document.createElement(tag);
    if (value) el.textContent = L(value);
    if (className) el.className = className;
    return el;
  }

  function setPressed(selector, attribute, value) {
    $$(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[attribute] === String(value))));
  }

  function link(value, href) {
    const anchor = node('a', value);
    anchor.href = href;
    return anchor;
  }

  function inText(source, selected) {
    if (!selected.has(source.keyField)) return '';
    return `(${source.key}${source.page && selected.has('page') ? ' 3' : ''})`;
  }

  function sentence(source, selected, lang) {
    const key = inText(source, selected);
    return `${source.claim[lang]}${key ? (lang === 'zh' ? `（${key.slice(1, -1)}）` : ` ${key}`) : ''}${lang === 'zh' ? '。' : '.'}`;
  }

  function replayLight() {
    const stage = $('#lightbox-body');
    stage.classList.remove('is-developing');
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('is-developing')));
  }

  function renderPlaybackControl() {
    const control = $('#trail-action');
    control.textContent = L(trailTimer ? pause : trailPaused ? resume : replay);
    readable(control, control.textContent);
  }

  function renderTrail() {
    const source = sources[state.trailSource];
    const isNews = state.trailSource === 'news';
    const stage = $('#lightbox-body');
    const image = $(isNews ? '#hero-news' : '#hero-photo');
    stage.dataset.depth = state.depth;
    stage.dataset.item = state.trailSource;
    $('#hero-photo').hidden = isNews;
    $('#hero-news').hidden = !isNews;
    image.alt = L(source.alt);
    text('#trail-date', source.date);
    text('#trail-caption', source.caption);
    text('#hero-credit', source.credit);
    $('#hero-credit').href = source.creditURL;
    renderPlaybackControl();
    setPressed('.depth-step', 'depth', state.depth);
    const selected = new Set(available(source));
    const note = $('#trail-note');
    let next;
    if (state.depth === 0) {
      next = [node('p', source.artifact, 'trail-artifact')];
    } else if (state.depth === 1) {
      const reference = node('p');
      reference.append(link(isNews ? labels.openScan : labels.openPhoto, source.url));
      next = [node('p', source.title, 'trail-artifact'), node('p', source.record), reference];
    } else {
      next = [node('p', original(sentence(source, selected, Lab.lang)), 'trail-artifact'), node('p', source.follow)];
    }
    const focusedLink = note.contains(document.activeElement);
    note.replaceChildren(...next);
    if (focusedLink) $('a', note)?.focus({preventScroll: true});
  }

  function fieldButton(source, key, selected) {
    const held = selected.has(key);
    const value = valueFor(source, key);
    const name = labels[key];
    const missing = key === 'creator' && !source.creator;
    const tile = readable(node(missing ? 'div' : 'button', null, 'record-tile'), `${L(name)}. ${L(value)}`);
    tile.append(node('span', name, 'field-label'), node('span', value));
    if (missing) return tile;
    tile.type = 'button';
    tile.draggable = true;
    tile.dataset.field = key;
    tile.setAttribute('aria-pressed', String(held));
    tile.setAttribute('aria-label', Lab.fmt(held ? labels.remove : labels.save, {detail: `${L(name)} · ${L(value)}`}));
    const icon = node('span', original(held ? '✓' : '+'), 'record-icon');
    icon.setAttribute('aria-hidden', 'true');
    tile.append(icon);
    return tile;
  }

  function slipSlot(source, key, selected) {
    const entry = node('li');
    const filled = selected.has(key);
    const slot = node(filled ? 'button' : 'div', null, 'slip-slot');
    const value = key === 'creator' && !source.creator ? labels.leaveOut : filled ? valueFor(source, key) : labels.waiting;
    readable(slot, `${L(labels[key])}. ${L(value)}`);
    slot.append(node('span', labels[key], 'field-label'), node('span', value));
    if (filled) {
      slot.type = 'button';
      slot.dataset.remove = key;
      slot.setAttribute('aria-label', Lab.fmt(labels.remove, {detail: L(labels[key])}));
      const cross = node('span', original('×'));
      cross.setAttribute('aria-hidden', 'true');
      slot.append(cross);
    }
    entry.append(slot);
    return entry;
  }

  function citationParts(source, selected) {
    const {mla} = source;
    const parts = [];
    const add = (key, tag, value, punctuation) => {
      if (selected.has(key)) parts.push({key, tag, value, punctuation});
    };
    add('creator', 'span', mla.creator, '');
    add('title', source.paper ? 'span' : 'cite', source.paper ? `“${mla.title}.”` : mla.title, source.paper ? '' : '.');
    add('paper', 'cite', mla.paper, selected.has('date') || selected.has('page') ? ',' : '.');
    add('date', 'span', mla.date, selected.has(source.paper ? 'page' : 'archive') ? ',' : '.');
    add('page', 'span', mla.page, '.');
    add('archive', 'cite', mla.archive, selected.has('stable') ? ',' : '.');
    add('stable', 'a', source.url.replace(/^https:\/\//, ''), '.');
    return parts;
  }

  function renderCitation(source, selected) {
    const paragraph = $('#live-paragraph');
    const key = inText(source, selected);
    paragraph.replaceChildren(document.createTextNode(L(source.claim)));
    if (key) {
      const mark = node('mark', original(Lab.lang === 'zh' ? `（${key.slice(1, -1)}）` : key));
      mark.lang = 'en';
      if (Lab.lang === 'en') paragraph.append(' ');
      paragraph.append(mark);
    }
    paragraph.append(Lab.lang === 'zh' ? '。' : '.');
    const entry = $('#live-entry');
    const parts = citationParts(source, selected);
    entry.replaceChildren();
    entry.lang = parts.length ? 'en' : Lab.lang;
    if (!parts.length) entry.textContent = L(labels.emptyEntry);
    parts.forEach(({key: field, tag, value, punctuation}, index) => {
      if (index) entry.append(' ');
      const piece = tag === 'a' ? link(original(value), source.url) : node(tag, original(value));
      if (field === source.keyField && index === 0) {
        const start = field === 'creator' ? source.key : source.key.slice(0, -1);
        piece.replaceChildren(node('mark', original(start)), document.createTextNode(value.slice(start.length)));
      }
      entry.append(piece, punctuation);
    });
    const linked = parts[0]?.key === source.keyField;
    $('#citation-seam').classList.toggle('is-linked', linked);
    text('#match-label', linked ? source.paper ? labels.titleFirst : labels.creatorFirst : labels.emptyKey);
    const draft = $('#citation-draft');
    draft.hidden = selected.size === available(source).length;
    draft.textContent = L(labels.draft);
  }

  function slipStatus(source, selected) {
    if (selected.size === available(source).length) return labels.completed;
    if (!selected.size) return source.paper ? labels.needsTitle : labels.needsAuthor;
    if (source.paper && selected.has('title') && !selected.has('page')) return labels.addPage;
    const count = {n: selected.size, total: available(source).length};
    return T(...['en', 'zh'].map(lang => labels.progress[lang].replace('{n}', count.n).replace('{total}', count.total)));
  }

  function renderDesk() {
    const source = current();
    const selected = state.saved[state.deskSource];
    const keys = fields(source);
    const oldFocus = document.activeElement?.dataset;
    const record = $('#record-tiles');
    const slip = $('#slip-fields');
    record.replaceChildren(...keys.map(key => fieldButton(source, key, selected)));
    slip.replaceChildren(...keys.map(key => slipSlot(source, key, selected)));
    if (oldFocus?.field) $(`[data-field="${oldFocus.field}"]`, record)?.focus({preventScroll: true});
    if (oldFocus?.remove) {
      const next = $(`[data-remove="${oldFocus.remove}"]`, slip) || $('[data-remove]', slip) || $('#clear-slip');
      next.focus({preventScroll: true});
    }
    const status = $('#slip-status');
    const message = `${selected.size === available(source).length ? '★ ' : ''}${L(slipStatus(source, selected))}`;
    const action = state.slipAction;
    const announcement = action ? `${Lab.fmt(action.added ? labels.saved : labels.removed, {detail: L(labels[action.key])})} ${message}` : message;
    if (status.textContent !== announcement) status.textContent = announcement;
    renderCitation(source, selected);
  }

  function renderWording() {
    const example = writing[state.writing];
    setPressed('[data-writing]', 'writing', state.writing);
    setPressed('[data-view]', 'view', state.pageView);
    $('#full-scan').hidden = state.pageView !== 'page';
    $('#clip-view').hidden = state.pageView === 'page';
    $('#clip-view').classList.toggle('is-detail', state.pageView === 'detail');
    $('#reading-page').alt = L(labels.scanAlt);
    $('#reading-clip').alt = L(state.pageView === 'detail' ? labels.detailAlt : labels.clipAlt);
    text('#reading-caption', viewCaptions[state.pageView]);
    const translation = $('#excerpt-translation');
    translation.hidden = Lab.lang !== 'zh';
    translation.textContent = L(labels.excerptTranslation);
    $('#worked-writing').replaceChildren(node('h3', example.title), node('p', example.model, 'worked-sentence'), node('p', example.reason));
  }

  function renderLocator() {
    const address = addresses[state.address];
    const preview = $('.locator-preview');
    preview.dataset.address = state.address;
    $('#locator-front').hidden = state.address === 'page';
    $('#locator-front').alt = state.address === 'issue' ? L(labels.frontAlt) : '';
    $('#locator-scan').hidden = state.address !== 'page';
    $('#locator-scan').alt = state.address === 'page' ? L(labels.scanAlt) : '';
    $('#locator-address').textContent = address.url.replace('https://www.', '');
    text('#locator-caption', address.caption);
    text('#locator-link', address.label);
    $('#locator-link').href = address.target;
    setPressed('[data-address]', 'address', state.address);
  }

  function stopTrail(paused = false) {
    clearTimeout(trailTimer);
    trailTimer = 0;
    trailPaused = paused;
  }

  function queueTrail() {
    trailTimer = window.setTimeout(() => {
      state.depth++;
      if (state.depth === 2) stopTrail();
      else queueTrail();
      renderTrail();
    }, 2100);
  }

  function playTrail() {
    if (!trailPaused) {
      state.depth = 0;
      replayLight();
    }
    if (reduceMotion.matches) {
      state.depth = 2;
      stopTrail();
    } else {
      trailPaused = false;
      queueTrail();
    }
    renderTrail();
  }

  function selectDepth(depth) {
    stopTrail();
    state.depth = depth;
    renderTrail();
    if (depth === 0) replayLight();
  }

  function changeSource(id, exhibit) {
    setPressed(`[data-exhibit="${exhibit}"]`, 'source', id);
    if (exhibit === 'trail') {
      if (id === state.trailSource) return;
      state.trailSource = id;
      stopTrail();
      state.depth = 0;
      renderTrail();
      replayLight();
    } else if (id !== state.deskSource) {
      state.deskSource = id;
      state.slipAction = null;
      renderDesk();
    }
  }

  function saveField(key, added) {
    const selected = state.saved[state.deskSource];
    if (added) selected.add(key);
    else selected.delete(key);
    state.slipAction = {key, added};
    renderDesk();
  }

  function wireDesk() {
    const record = $('#record-tiles');
    const slip = $('#slip');
    let dragging = null;
    record.addEventListener('click', event => {
      const tile = event.target.closest('[data-field]');
      if (!tile) return;
      const key = tile.dataset.field;
      saveField(key, !state.saved[state.deskSource].has(key));
    });
    slip.addEventListener('click', event => {
      const slot = event.target.closest('[data-remove]');
      if (!slot) return;
      saveField(slot.dataset.remove, false);
    });
    record.addEventListener('dragstart', event => {
      const tile = event.target.closest('[data-field]');
      if (!tile) return;
      dragging = {key: tile.dataset.field, source: state.deskSource};
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData('text/plain', L(valueFor(current(), dragging.key)));
    });
    record.addEventListener('dragend', () => {
      dragging = null;
      slip.classList.remove('is-over');
    });
    slip.addEventListener('dragover', event => {
      if (dragging?.source !== state.deskSource) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      slip.classList.add('is-over');
    });
    slip.addEventListener('dragleave', event => {
      if (!(event.relatedTarget instanceof Node) || !slip.contains(event.relatedTarget)) slip.classList.remove('is-over');
    });
    slip.addEventListener('drop', event => {
      if (dragging?.source !== state.deskSource) return;
      event.preventDefault();
      const {key} = dragging;
      dragging = null;
      slip.classList.remove('is-over');
      saveField(key, true);
    });
    $('#show-model').addEventListener('click', () => {
      state.slipAction = null;
      state.saved[state.deskSource] = new Set(available(current()));
      renderDesk();
    });
    $('#clear-slip').addEventListener('click', () => {
      state.slipAction = null;
      state.saved[state.deskSource].clear();
      renderDesk();
    });
  }

  function readArchiveStates() {
    const rows = [];
    const languages = ['en', 'zh'];
    const add = value => { for (const lang of languages) if (value[lang]) rows.push([value[lang], lang]); };
    [...Object.values(labels).filter(value => !value.en.includes('{')), replay, pause, resume, ...Object.values(viewCaptions)].forEach(add);
    for (const address of Object.values(addresses)) {
      [address.caption, address.label, original(address.url.replace('https://www.', ''))].forEach(add);
    }
    for (const source of Object.values(sources)) {
      [source.date, source.credit, source.alt, source.caption, source.artifact, source.record, source.title, source.follow].forEach(add);
      for (const key of fields(source)) {
        const value = valueFor(source, key);
        for (const lang of languages) {
          const empty = key === 'creator' && !source.creator ? labels.leaveOut : labels.waiting;
          rows.push([`${labels[key][lang]}. ${value[lang]}`, lang], [`${labels[key][lang]}. ${empty[lang]}`, lang]);
        }
      }
      const keys = available(source);
      for (let mask = 0; mask < 2 ** keys.length; mask++) {
        const selected = new Set(keys.filter((_, index) => mask & 2 ** index));
        const status = slipStatus(source, selected);
        add(status);
        for (const key of keys) {
          const action = selected.has(key) ? labels.saved : labels.removed;
          for (const lang of languages) rows.push([`${action[lang].replace('{detail}', labels[key][lang])} ${status[lang]}`, lang]);
        }
        add(T(sentence(source, selected, 'en'), sentence(source, selected, 'zh')));
        const entry = citationParts(source, selected).map(({value, punctuation}) => value + punctuation).join(' ');
        if (entry) rows.push([entry, 'en']);
      }
    }
    for (const example of Object.values(writing)) {
      [example.title, example.reason, example.model].forEach(add);
    }
    for (const el of $$('main [data-zh]')) add(T(el.dataset.en || el.textContent, el.dataset.zh));
    return [...new Map(rows.map(row => [JSON.stringify(row), row])).values()];
  }

  function readQuizFeedback() {
    // Lab.quiz supplies these localized strings but its block collector only visits questions and explanations.
    const rows = [
      ['✅ Correct!', 'en'], ['✅ 答对了！', 'zh'],
      ['Next question ▶', 'en'], ['下一题 ▶', 'zh'],
      ['Play again ↺', 'en'], ['再来一轮 ↺', 'zh']
    ];
    for (const {options, answer} of quiz) {
      rows.push([`❌ Not quite. Answer: ${options[answer].en}`, 'en'], [`❌ 不对，正确答案：${options[answer].zh}`, 'zh']);
    }
    for (let score = 0; score <= quiz.length; score++) {
      rows.push([`🎉 Finished! You got ${score} of ${quiz.length} right.`, 'en'],
        [`🎉 完成！你答对了 ${score} / ${quiz.length} 题。`, 'zh']);
    }
    for (let index = 1; index <= quiz.length; index++) {
      rows.push([`Question ${index} of ${quiz.length}`, 'en'], [`第 ${index} 题 / 共 ${quiz.length} 题`, 'zh']);
    }
    return rows;
  }

  function wireQuiz() {
    Lab.quiz(quizHost, quiz, {count: quiz.length});
    Lab.registerPool(quiz.flatMap(({q, options, explain}) =>
      [q, ...options, explain].flatMap(item => [[item.en, 'en'], [item.zh, 'zh']])));
    Lab.readAll(readQuizFeedback);
    const feedback = $('.feedback', quizHost);
    const explanation = $('.explain', quizHost);
    const question = $('.qtext', quizHost);
    const next = $('.qnext', quizHost);
    feedback.setAttribute('role', 'status');
    question.tabIndex = -1;
    const updateReadTargets = () => {
      [feedback, next].forEach(el => readable(el, el.textContent));
      const finished = question.firstElementChild?.tagName === 'SPAN';
      if (finished) readable(question, question.textContent);
      else delete question.dataset.readPara;
    };
    const observer = new MutationObserver(updateReadTargets);
    for (const el of [question, feedback, next]) observer.observe(el, {childList: true});
    quizHost.addEventListener('click', event => {
      if (event.detail !== 0) return;
      if (event.target.closest('.opt')) {
        next.setAttribute('aria-describedby', 'quiz-explanation');
        next.focus({preventScroll: true});
      } else if (event.target === next) {
        question.focus();
      }
    });
    explanation.id = 'quiz-explanation';
    updateReadTargets();
  }

  Lab.ready(() => {
    $$('[data-source]').forEach(button => button.addEventListener('click', () => changeSource(button.dataset.source, button.dataset.exhibit)));
    $$('.depth-step').forEach(button => button.addEventListener('click', () => selectDepth(Number(button.dataset.depth))));
    $('#trail-action').addEventListener('click', () => {
      if (trailTimer) {
        stopTrail(true);
        renderPlaybackControl();
      } else playTrail();
    });
    $('#trail-note').addEventListener('focusin', () => {
      if (!trailTimer) return;
      stopTrail(true);
      renderPlaybackControl();
    });
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) {
        stopTrail();
        renderTrail();
      }
    });
    $$('[data-writing]').forEach(button => button.addEventListener('click', () => {
      state.writing = button.dataset.writing;
      renderWording();
    }));
    $$('[data-view]').forEach(button => button.addEventListener('click', () => {
      state.pageView = button.dataset.view;
      renderWording();
    }));
    $$('[data-address]').forEach(button => button.addEventListener('click', () => {
      state.address = button.dataset.address;
      renderLocator();
    }));
    $('.media-drawer').addEventListener('toggle', event => {
      if (!event.currentTarget.open || $('#video-host video')) return;
      const video = document.createElement('video');
      video.setAttribute('aria-label', L(labels.videoTitle));
      video.crossOrigin = 'anonymous';
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.poster = `${shortVideo}_background_00000515.jpg`;
      video.src = `${shortVideo}-1280x720_2000.mp4`;
      video.addEventListener('error', () => { $('#video-error').hidden = false; });
      const track = document.createElement('track');
      track.kind = 'captions';
      track.label = L(labels.captions);
      track.srclang = 'en';
      track.src = shortCaptions;
      track.default = true;
      video.append(track);
      $('#video-host').append(video);
    });
    wireDesk();
    wireQuiz();
    Lab.readAll(readArchiveStates);
    if (!reduceMotion.matches && !Lab.collectAll) playTrail();
  });

  Lab.onLang(() => {
    $$('[data-label]').forEach(el => el.setAttribute('aria-label', L(labels[el.dataset.label])));
    for (const el of $$('main :is(button, summary, a)[data-zh]')) {
      readable(el, Lab.lang === 'zh' ? el.dataset.zh : el.dataset.en || el.textContent);
    }
    text('#video-error', labels.videoError);
    const video = $('#video-host video');
    if (video) {
      video.setAttribute('aria-label', L(labels.videoTitle));
      $('track', video).label = L(labels.captions);
    }
    const crumb = $('.lab-nav .crumb .t');
    if (crumb && Lab.topic) crumb.title = L(Lab.topic);
    const footer = $('.lab-footer > p');
    if (footer) footer.textContent = L(labels.footer);
    renderTrail();
    renderDesk();
    renderWording();
    renderLocator();
  });
})();
