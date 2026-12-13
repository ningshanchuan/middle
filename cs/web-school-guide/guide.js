(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const local = Lab.L;
  const photo = 'web-school-guide/library-field-trip.jpg';
  const source = 'https://commons.wikimedia.org/wiki/File:Middle_and_high_school_students_tour_the_Library_with_docent_Rod_Woodford_as_part_of_a_field_trip_sponsored_by_America_250,_July_25,_2024.jpg';
  const pageTitle = pair('Build an Accessible School Club Guide', '制作无障碍校园社团指南');
  const navigation = pair('Lesson navigation', '本页导航');
  const voiceSettings = pair('Read-aloud voice settings', '朗读声音设置');
  const words = {
    title: pair('Campus Club Guide', '校园社团指南'),
    book: pair('Book Club', '读书社'),
    bookText: pair('Swap book recommendations and bring a favorite passage to read aloud.', '交换书单，也可以带一段喜欢的文字和大家分享。'),
    art: pair('Art Club', '美术社'),
    artText: pair('Sketch everyday objects and make posters together.', '一起画身边的物品、做海报。'),
    vague: pair('Click here', '点这里'),
    link: pair('See Book Club meeting details', '查看读书社集合信息'),
    details: pair('The Book Club meets on Wednesdays at 4 p.m. in the library reading room.', '读书社每周三下午 4 点在图书馆阅览室集合。'),
    alt: pair('At the Library of Congress, students gather as a guide points to a large photograph on display.', '在美国国会图书馆，讲解员指着展出的一张大照片，学生们围在他身旁。'),
    caption: pair('From a real Library of Congress visit.', '照片拍摄于一次美国国会图书馆参观活动。'),
    credit: pair('Photo: Shawn Miller / Library of Congress · CC0 1.0 · Wikimedia Commons', '摄影：肖恩·米勒／美国国会图书馆 · CC0 1.0 · 维基共享资源'),
    headings: pair('Headings', '标题'),
    links: pair('Link labels', '链接文字'),
    images: pair('Image description', '图片描述'),
    noAlt: pair('The photo has an empty alt attribute, so a screen reader normally skips it.', '这张照片的 alt 属性为空，屏幕阅读器通常会跳过它。'),
    missing: pair('This simulation hides the photo and shows any alt text. Compare what each version tells the reader.', '这里隐藏照片来模拟加载失败。如果有替代文字，就会显示出来。对照两个版本，看看读者能获取哪些信息。'),
    missingLabel: pair('Photo didn’t load', '图片未能加载'),
    missingAlt: pair('No description provided.', '没有提供图片描述。'),
    wide: pair('The preview uses the space available. Choose Narrow to check the guide at phone width.', '预览会使用当前可用的空间。点击“窄屏”检查手机宽度下的效果。'),
    phone: pair('The preview is at most 320 pixels wide. Check whether you need to scroll sideways.', '预览区域最多 320 像素宽。看看是否需要左右滑动才能读完。'),
    outline: pair('This simplified outline shows headings, link labels, and the image description in the example.', '这个简化的大纲显示示例网页的标题、链接文字和图片描述。'),
    fits: pair('The guide fits at this width.', '网页内容能放进当前宽度。'),
    overflow: pair('Scroll sideways inside this preview to see the full guide.', '在这个预览框内左右滚动，就能看到网页的全部内容。'),
    addressed: pair('Reader request addressed.', '已回应这项读者需求。'),
    needsWork: pair('Reader request still open.', '尚未回应这项读者需求。')
  };

  const blocks = [
    {
      id: 'heading', name: pair('Heading', '标题'), view: 'outline',
      voice: pair('Maya · screen reader', '玛雅 · 使用屏幕阅读器'),
      quote: pair('I jumped through the headings and found Art Club. Where’s Book Club?', '我按标题跳读，找到了美术社。读书社在哪儿？'),
      choices: [pair('Bold text · Book Club', '加粗文字 · 读书社'), pair('Level 2 heading · Book Club', '二级标题 · 读书社')],
      tips: [pair('Check the outline. Bold text looks like a heading, but it doesn’t appear in the heading list.', '看看大纲。加粗文字看起来像标题，却没有出现在标题列表里。'), pair('Both clubs now appear under the page title at level 2.', '两个社团现在都列在页名下方，同为二级标题。')]
    },
    {
      id: 'link', name: pair('Link', '链接'), view: 'outline',
      voice: pair('Jun · browsing by links', '小峻 · 按链接浏览'),
      quote: pair('The link list says “Click here.” What will open if I follow it?', '链接列表只写着“点这里”。点开会看到什么？'),
      choices: [words.vague, words.link],
      tips: [pair('Read the label on its own. It gives the reader no clue about the destination.', '单独读一遍链接文字。光看“点这里”，读者猜不到它通向哪里。'), pair('The link now tells the reader exactly what opens. Try following it.', '现在光看链接文字，就知道点开能看到什么。点一下试试。')]
    },
    {
      id: 'image', name: pair('Image', '图片'), view: 'missing',
      voice: pair('Sam · photo unavailable', '小萨 · 图片加载不出来'),
      quote: pair('The photo hasn’t loaded. What’s happening in it?', '照片没加载出来。里面的人在做什么？'),
      choices: [pair('Leave the alt text empty', '替代文字留空'), words.alt],
      tips: [pair('This photo shows an activity the page text doesn’t describe. Switch to Wide to see the photo, then choose a description.', '这张照片展示的活动，正文里没有交代。切到宽屏看看原图，再选择一条描述。'), pair('Try Missing photo again. The description gives readers the main action and setting.', '再用“图片失效”检查一下。这段描述能告诉读者照片中发生了什么、地点在哪里。')]
    },
    {
      id: 'credit', name: pair('Credit', '署名'), view: 'wide',
      voice: pair('Lina · checking the source', '莉娜 · 核对图片出处'),
      quote: pair('I’d like to reuse this photo. Who made it, and where can I check its reuse terms?', '我也想用这张照片。是谁拍的？到哪里查看使用条件？'),
      choices: [pair('Show the caption only', '只显示照片说明'), pair('Show the caption, creator, license, and source link', '显示照片说明、作者、许可和出处链接')],
      tips: [pair('A caption introduces a photo. A credit gives readers a trail back to the source and reuse terms.', '照片说明介绍照片内容。署名和出处能帮读者找到原图、核对使用条件。'), pair('The credit names the photographer and CC0, and links to the file page so readers can verify both.', '现在有摄影者的姓名、CC0 许可和原图页链接，读者可以自行核对。')]
    },
    {
      id: 'layout', name: pair('Layout', '布局'), view: 'phone',
      voice: pair('Ari · using a phone', '小艾 · 用手机浏览'),
      quote: pair('I have to swipe sideways to read a line. Can you make the text fit my screen?', '我得左右滑动才能读完一行。能让文字在我的手机屏幕上完整显示吗？'),
      choices: [pair('Keep a fixed-width row', '保留固定宽度的横排'), pair('Let cards wrap and the photo shrink to fit', '让卡片自动换行、图片随宽度缩放')],
      tips: [pair('Test Narrow. A fixed-width layout forces the reader to scroll sideways when it is wider than the screen.', '切到窄屏试试。固定宽度的布局一旦比屏幕宽，读者就得左右滚动。'), pair('The cards stack when space is tight. The photo and text can stay inside the preview.', '空间不足时，卡片会排成一列，图片和文字都能放进预览框。')]
    }
  ];

  const steps = [
    { name: pair('Request', '发送请求'), text: pair('The browser asks the web server for the club guide at its address. This message is a request.', '浏览器根据网址向网页服务器索取社团指南。这条消息叫请求。') },
    { name: pair('Response', '收到响应'), text: pair('The server sends a response with the guide’s HTML. The browser may then request the photo or stylesheet separately.', '服务器在响应里发回指南的 HTML。接着，浏览器可能再单独请求照片或样式表。') },
    { name: pair('Render', '呈现网页'), text: pair('The browser reads the HTML and displays the page on your device. It also makes information such as heading levels and link labels available to assistive technology.', '浏览器读取 HTML，在设备上呈现网页。它还会把标题层级、链接文字等信息提供给辅助技术。') }
  ];

  const quiz = [
    {
      q: pair('A sports guide has a page title and two main sections. How should you mark them up?', '一份体育社团指南有一个页名和两个主要部分。该怎样标记这些标题？'),
      options: [pair('Use a level 1 heading for the title and level 2 headings for both sections.', '用一级标题写页名，两个主要部分都用二级标题。'), pair('Make every heading level 1.', '所有标题都用一级。'), pair('Use bold paragraphs for all titles.', '所有标题都用加粗的段落。')], answer: 0,
      explain: pair('Readers can use the heading hierarchy like an outline. Two sections at the same level belong under the page title.', '读者可以把标题层级当作大纲。同属一个网页的两个主要部分，都列在页名下面。')
    },
    {
      q: pair('In a link list, which label tells you the most about what will open?', '单独看链接列表时，哪条链接最能让你知道点开会看到什么？'),
      options: [pair('More', '更多'), pair('See the chess club schedule', '查看国际象棋社活动时间表'), pair('Click here', '点这里')], answer: 1,
      explain: pair('A name for the destination helps even when you hear the link separately from the surrounding paragraph.', '说清链接通向哪里，即使读者单独听到这条链接，也知道它有什么用。')
    },
    {
      q: pair('A photo shows that the library ramp is left of the stairs. The page doesn’t mention this. Which alt text is most useful?', '照片显示图书馆的坡道在台阶左侧，正文里没提到。哪条替代文字最有用？'),
      options: [pair('Library photo', '图书馆照片'), pair('Ramp to the left of the library entrance stairs', '图书馆入口的坡道位于台阶左侧'), pair('Leave alt empty.', '替代文字留空。')], answer: 1,
      explain: pair('The ramp’s location is the useful information. A reader should get it even without seeing the photo.', '照片里有用的信息是坡道的位置。即使看不到照片，读者也应该能知道它在哪里。')
    },
    {
      q: pair('A small swirl next to the heading is purely decorative. What alt text works here?', '标题旁有一个纯装饰用的小花纹。这个图案的替代文字该怎么写？'),
      options: [pair('Describe the color and every curve.', '描述颜色和每一道曲线。'), pair('Use the filename.', '用图片的文件名。'), pair('Use empty alt text.', '用空替代文字。')], answer: 2,
      explain: pair('An empty alt attribute tells assistive technology it can skip the decorative image and keep reading.', '空的 alt 属性会告诉辅助技术可以跳过这张装饰图，继续读正文。')
    },
    {
      q: pair('You find a photograph in an image search. What should you do before reusing it?', '你在图片搜索里找到一张照片。使用前该做什么？'),
      options: [pair('Use it if there’s no watermark.', '只要没水印就能用。'), pair('Find the source, check permission or license terms, and give appropriate credit.', '找到原始出处，核对授权或许可条件，并恰当标注出处。'), pair('Credit the search engine and use it.', '注明搜索引擎，然后直接使用。')], answer: 1,
      explain: pair('The original source helps you check who made the photo and what reuse is allowed. A credit lets readers check the source and the reuse terms for themselves.', '原始出处能帮你核实摄影者和许可范围。注明出处，也方便读者查证。')
    },
    {
      q: pair('When you open a club page, which program requests the HTML and displays the page on your device?', '打开社团网页时，哪个程序发出 HTML 请求，并在你的设备上呈现网页？'),
      options: [pair('The web server', '网页服务器'), pair('The router', '路由器'), pair('The web browser', '网页浏览器')], answer: 2,
      explain: pair('The browser is the client. It requests the file and builds the view. The server responds with page data.', '浏览器是客户端，负责请求文件并将其呈现为网页。服务器负责返回网页数据。')
    },
    {
      q: pair('In the phone preview, a reader must scroll sideways to read each line. Which change should you test?', '在手机预览里，每一行都得左右滑动才能读完。应该试试哪种改动？'),
      options: [pair('Let the columns stack and the text wrap.', '让多列内容可以叠成一列，让文字自动换行。'), pair('Use tiny type to keep both columns side by side.', '把字缩得很小，让两列继续并排。'), pair('Keep the wide layout and test only on a laptop.', '保留宽布局，只在笔记本电脑上测试。')], answer: 0,
      explain: pair('A flexible layout can keep the text readable within the available width. Try the narrow preview again to check.', '可调整的布局能在有限宽度内保留易读的字号。改完再用窄屏预览检查一次。')
    },
    {
      q: pair('Someone can see Book Club in the mock page, but it is missing from the heading list. Which revision addresses the feedback?', '有人能在预览里看到“读书社”，但标题列表里找不到它。哪项改动能解决这个问题？'),
      options: [pair('Use a darker color for the text.', '把这几个字改成更深的颜色。'), pair('Make Book Club a real heading at the same level as Art Club, then retest the outline.', '把“读书社”标为与“美术社”同级的标题，再检查大纲。'), pair('Move the photo above Book Club.', '把照片移到“读书社”上面。')], answer: 1,
      explain: pair('Changing the HTML role fixes what the heading list receives. Checking again shows whether the fix reached the reader.', '改动 HTML 标记可以让“读书社”出现在标题列表里。改完再检查，才能确认读者能找到它。')
    }
  ];

  const draft = { heading: 0, link: 0, image: 0, credit: 0, layout: 0 };
  const state = { active: 0, view: blocks[0].view, compare: false, step: 0, choices: { ...draft }, meeting: new Set() };
  const meterText = count => pair(`${count} of ${blocks.length} reader requests addressed`, `已回应 ${count} 项读者需求，共 ${blocks.length} 项`);
  const outlineHeading = (level, title, lang) => lang === 'zh'
    ? `${level === 1 ? '一级标题' : '二级标题'} · ${title}`
    : `Level ${level} · ${title}`;
  const headingCopy = (level, { en, zh }) => pair(outlineHeading(level, en, 'en'), outlineHeading(level, zh, 'zh'));
  const rows = phrases => phrases.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const setText = (id, value) => { $(id).textContent = local(value); };
  const translatedCopy = el => pair((el.dataset.en ?? el.textContent).trim(), el.dataset.zh);
  const localizedLinks = [...document.querySelectorAll('[data-zh-href]')].map(link => ({
    link, href: pair(link.getAttribute('href'), link.dataset.zhHref)
  }));
  const formatPair = (template, values) => {
    const format = text => Object.entries(values).reduce((result, [key, value]) => result.replace(`{${key}}`, value), text);
    return pair(format(template.en), format(template.zh));
  };

  function node(tag, content, className) {
    const el = document.createElement(tag);
    if (content) el.textContent = local(content);
    if (className) el.className = className;
    return el;
  }

  function control(label, press) {
    const button = node('button', label, 'wg-button');
    button.type = 'button';
    button.addEventListener('click', press);
    return button;
  }

  function meetingLink(choices, version) {
    const link = node('a', choices.link ? words.link : words.vague, 'wg-meeting');
    link.href = `#wg-${version}-meeting`;
    link.addEventListener('click', event => {
      event.preventDefault();
      const target = $(`wg-${version}-meeting`);
      state.meeting.add(version);
      target.hidden = false;
      target.focus();
    });
    return link;
  }

  function meetingDetails(version) {
    const text = node('p', words.details, 'wg-meeting-details');
    text.id = `wg-${version}-meeting`;
    text.hidden = !state.meeting.has(version);
    text.tabIndex = -1;
    return text;
  }

  function outline(page) {
    const card = node('div', null, 'wg-outline');
    const headingList = node('ul');
    // The headings are nested within the lesson. Show their relative levels in the example guide.
    for (const heading of page.querySelectorAll('h5, h6')) {
      const level = Number(heading.tagName[1]) - 4;
      headingList.append(node('li', outlineHeading(level, heading.textContent, Lab.lang), level === 2 ? 'wg-child-heading' : ''));
    }
    const links = node('ul', null, 'wg-outline-links');
    for (const link of page.querySelectorAll('a')) {
      const item = node('li');
      const details = link.nextElementSibling;
      item.append(link);
      if (details) item.append(details);
      links.append(item);
    }
    const alt = page.querySelector('img').alt;
    card.append(node('h5', words.headings), headingList, node('h5', words.links), links,
      node('h5', words.images), node('p', alt || words.noAlt));
    return card;
  }

  function withoutPhoto(page) {
    const image = page.querySelector('img');
    const fallback = node('div', null, 'wg-photo-fallback');
    fallback.append(node('b', words.missingLabel), node('p', image.alt || words.missingAlt));
    image.replaceWith(fallback);
  }

  function mockPage(choices, version) {
    const page = node('article', null, 'wg-mock');
    page.classList.toggle('wg-fixed', !choices.layout && state.view !== 'missing');
    page.append(node('h5', words.title, 'wg-mock-title'));
    const clubs = node('div', null, 'wg-clubs');
    const book = node('div', null, 'wg-club');
    book.append(node(choices.heading ? 'h6' : 'p', words.book, 'wg-club-title'),
      node('p', words.bookText), meetingLink(choices, version), meetingDetails(version));
    const art = node('div', null, 'wg-club');
    art.append(node('h6', words.art, 'wg-club-title'), node('p', words.artText));
    clubs.append(book, art);
    const figure = node('figure', null, 'wg-mock-photo');
    const image = node('img');
    if (state.view === 'wide' || state.view === 'phone') image.src = photo;
    image.alt = choices.image ? local(words.alt) : '';
    image.width = 960;
    image.height = 640;
    const caption = node('figcaption', words.caption);
    if (choices.credit) {
      const credit = node('a', words.credit, 'wg-mock-credit');
      credit.href = source;
      caption.append(credit);
    }
    figure.append(image, caption);
    page.append(clubs, figure);
    return page;
  }

  function updateWidths() {
    for (const version of ['before', 'after']) {
      const preview = $(`wg-${version}-preview`);
      const message = $(`wg-${version}-result`);
      const measured = (state.view === 'wide' || state.view === 'phone') && preview.clientWidth > 0;
      const overflow = measured && preview.scrollWidth > preview.clientWidth + 1;
      if (overflow) {
        preview.tabIndex = 0;
        preview.setAttribute('role', 'region');
        preview.setAttribute('aria-labelledby', `wg-${version}-label`);
        preview.setAttribute('aria-describedby', `wg-${version}-result`);
      } else {
        for (const attr of ['tabindex', 'role', 'aria-labelledby', 'aria-describedby']) preview.removeAttribute(attr);
      }
      const text = measured ? local(overflow ? words.overflow : words.fits) : '';
      if (message.textContent !== text) message.textContent = text;
      message.dataset.overflow = String(overflow);
    }
  }

  function renderPreview() {
    $('wg-before').hidden = !state.compare;
    $('wg-compare').checked = state.compare;
    $('wg-versions').dataset.view = state.view;
    $('wg-versions').classList.toggle('wg-comparing', state.compare);
    $('wg-view').querySelectorAll('[data-view]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.view === state.view));
    });
    setText('wg-view-note', words[state.view]);
    for (const [version, selection] of [['before', draft], ['after', state.choices]]) {
      const host = $(`wg-${version}-preview`);
      const page = mockPage(selection, version);
      if (state.view === 'missing') withoutPhoto(page);
      host.replaceChildren(state.view === 'outline' ? outline(page) : page);
      host.scrollLeft = 0;
    }
    updateWidths();
  }

  function renderMeter() {
    const count = Object.values(state.choices).reduce((total, value) => total + value, 0);
    setText('wg-meter-text', meterText(count));
    $('wg-meter-fill').style.width = `${100 * count / blocks.length}%`;
    $('wg-meter-fill').classList.toggle('wg-done', count === blocks.length);
    $('wg-blocks').querySelectorAll('button').forEach((button, i) => {
      const fixed = Boolean(state.choices[blocks[i].id]);
      button.dataset.fixed = String(fixed);
      button.setAttribute('aria-label', `${local(blocks[i].name)}. ${local(fixed ? words.addressed : words.needsWork)}`);
    });
  }

  function renderEditor() {
    const block = blocks[state.active];
    setText('wg-voice', block.voice);
    setText('wg-quote', block.quote);
    $('wg-blocks').querySelectorAll('button').forEach((button, i) => {
      button.textContent = local(blocks[i].name);
      button.setAttribute('aria-pressed', String(state.active === i));
    });
    $('wg-alternatives').replaceChildren(...block.choices.map((choice, i) => {
      const label = node('label', null, 'wg-choice');
      const radio = node('input');
      radio.type = 'radio';
      radio.name = 'wg-block';
      radio.value = String(i);
      radio.checked = state.choices[block.id] === i;
      radio.addEventListener('change', () => {
        state.choices[block.id] = i;
        setText('wg-tip', block.tips[i]);
        renderMeter();
        renderPreview();
      });
      label.append(radio, node('span', choice));
      return label;
    }));
    setText('wg-tip', block.tips[state.choices[block.id]]);
    renderMeter();
  }

  function renderStep() {
    $('wg-journey').dataset.step = String(state.step);
    $('wg-steps').querySelectorAll('button').forEach((button, i) => {
      button.textContent = `${i + 1}. ${local(steps[i].name)}`;
      button.setAttribute('aria-pressed', String(state.step === i));
    });
    setText('wg-step-text', steps[state.step].text);
  }

  function readPreview(version, choices) {
    const phrases = [translatedCopy($(`wg-${version}-label`)), words[state.view]];
    if (state.view === 'outline') {
      phrases.push(words.headings, headingCopy(1, words.title));
      if (choices.heading) phrases.push(headingCopy(2, words.book));
      phrases.push(headingCopy(2, words.art), words.links);
    } else {
      phrases.push(words.title, words.book, words.bookText);
    }
    phrases.push(choices.link ? words.link : words.vague);
    if (state.meeting.has(version)) phrases.push(words.details);
    if (state.view === 'outline') {
      if (choices.credit) phrases.push(words.credit);
      phrases.push(words.images, choices.image ? words.alt : words.noAlt);
    } else {
      phrases.push(words.art, words.artText);
      if (state.view === 'missing') phrases.push(words.missingLabel, choices.image ? words.alt : words.missingAlt);
      else if (choices.image) phrases.push(words.alt);
      phrases.push(words.caption);
      if (choices.credit) phrases.push(words.credit);
      if (state.view !== 'missing') {
        phrases.push($(`wg-${version}-result`).dataset.overflow === 'true' ? words.overflow : words.fits);
      }
    }
    readSequence(phrases);
  }

  function readSequence(phrases) {
    const lang = Lab.lang;
    const next = i => {
      if (i < phrases.length && Lab.lang === lang) {
        Lab.speak(phrases[i][lang], { lang, onend: ok => { if (ok) next(i + 1); } });
      }
    };
    next(0);
  }

  function enableQuiz() {
    const host = $('wg-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const prompt = host.querySelector('.qtext');
    const next = host.querySelector('.qnext');
    prompt.tabIndex = -1;
    prompt.setAttribute('role', 'heading');
    prompt.setAttribute('aria-level', '3');
    host.querySelector('.feedback').id = 'wg-quiz-feedback';
    host.querySelector('.explain').id = 'wg-quiz-explanation';
    next.setAttribute('aria-describedby', 'wg-quiz-feedback wg-quiz-explanation');

    // The shared quiz disables the answers and hides Next while a question is open.
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target.closest('.qnext')) prompt.focus();
    });
  }

  // Capture both languages before Lab applies translations, including closed source notes.
  const staticCopy = [...document.querySelectorAll('.wg-skip, .wg-hero [data-zh], .wg-main [data-zh]')].map(translatedCopy);
  const title = document.querySelector('.wg-hero h1');
  staticCopy.push(pair(title.textContent.trim(), new DOMParser().parseFromString(title.dataset.zhHtml, 'text/html').body.textContent));
  const dynamicCopy = [
    ...Object.values(words), ...blocks.flatMap(block => [block.name, block.voice, block.quote, ...block.choices, ...block.tips]),
    headingCopy(1, words.title), headingCopy(2, words.book), headingCopy(2, words.art),
    ...steps.flatMap((step, i) => [step.name, step.text, pair(`${i + 1}. ${step.name.en}`, `${i + 1}. ${step.name.zh}`)]),
    ...Array.from({ length: blocks.length + 1 }, (_, i) => meterText(i))
  ];
  const sectionNames = [...document.querySelectorAll('.wg-main [data-nav]')]
    .map(({ dataset }) => pair(dataset.nav, dataset.navZh));
  const { q: questionCount, done, right, wrong, nextQ, again, home, all, theme, listen } = Lab.UI;
  Lab.readAll(() => rows([
    ...staticCopy, ...sectionNames, ...dynamicCopy, right, nextQ, again, home, all, theme, listen, navigation, voiceSettings,
    pair('EN', '中文'), ...[...document.querySelectorAll('.lab-nav .crumb [data-zh], .lab-footer [data-zh]')].map(translatedCopy)
  ]));
  if (Lab.collectAll) {
    Lab.registerPool(() => rows([
      ...quiz.flatMap(({ q, options, answer, explain }, i) => [
        q, ...options, explain, pair(wrong.en + options[answer].en, wrong.zh + options[answer].zh),
        formatPair(questionCount, { n: i + 1, t: quiz.length })
      ]),
      ...Array.from({ length: quiz.length + 1 }, (_, s) => formatPair(done, { s, t: quiz.length }))
    ]));
  }

  Lab.ready(() => {
    $('wg-blocks').append(...blocks.map((block, i) => control(block.name, () => {
      state.active = i;
      state.view = block.view;
      renderEditor();
      renderPreview();
    })));
    $('wg-steps').append(...steps.map((step, i) => control(step.name, () => {
      state.step = i;
      renderStep();
    })));
    $('wg-view').addEventListener('click', event => {
      const button = event.target.closest('[data-view]');
      if (!button) return;
      state.view = button.dataset.view;
      renderPreview();
    });
    $('wg-compare').addEventListener('change', event => {
      state.compare = event.target.checked;
      renderPreview();
    });
    $('wg-reset').addEventListener('click', () => {
      state.choices = { ...draft };
      state.active = 0;
      state.view = blocks[0].view;
      state.compare = false;
      state.meeting.clear();
      renderEditor();
      renderPreview();
    });
    $('wg-speak').addEventListener('click', () => {
      const block = blocks[state.active];
      readSequence([block.voice, block.quote, ...block.choices, block.tips[state.choices[block.id]]]);
    });
    $('wg-read-draft').addEventListener('click', () => readPreview('before', draft));
    $('wg-read-preview').addEventListener('click', () => readPreview('after', state.choices));
    $('wg-read-step').addEventListener('click', () => {
      const step = steps[state.step];
      readSequence([step.name, step.text]);
    });
    if ('ResizeObserver' in window) {
      const resized = new ResizeObserver(updateWidths);
      resized.observe($('wg-before-preview'));
      resized.observe($('wg-after-preview'));
    }
    enableQuiz();
    Lab.onLang(() => {
      document.title = `${local(pageTitle)} · ${local(home)}`;
      for (const { link, href } of localizedLinks) link.href = local(href);
      const nav = document.querySelector('.lab-nav');
      nav.setAttribute('aria-label', local(navigation));
      nav.querySelector('.home').setAttribute('aria-label', local(home));
      if (Lab.subject) nav.querySelector('.crumb a').setAttribute('aria-label', local(Lab.subject));
      for (const [selector, label] of [['.lab-voice', voiceSettings], ['.lab-theme', theme]]) {
        const button = nav.querySelector(selector);
        button.title = local(label);
        button.setAttribute('aria-label', button.title);
      }
      nav.querySelectorAll('.lab-lang button[data-lang]').forEach(button => {
        button.lang = button.dataset.lang === 'zh' ? 'zh-Hans' : 'en';
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      });
      $('wg-hero-photo').alt = local(words.alt);
      renderEditor();
      renderPreview();
      renderStep();
    });
  });
})();
