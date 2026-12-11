(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const authored = [];
  function text(en, zh) {
    const pair = { en, zh };
    authored.push(pair);
    return pair;
  }
  const T = {
    pause: text('Pause', '暂停'),
    play: text('Play', '播放'),
    replay: text('Replay', '重播'),
    nextPart: text('Next part', '下一部分'),
    parts: [text('Headline', '标题'), text('Lead', '导语'), text('Body', '主体')],
    field: text('At the lantern walk', '纸灯夜游现场'),
    notes: text('Notebook', '记者笔记'),
    message: text('Organizer’s message', '主办方简讯'),
    photos: text('Photo records', '照片档案'),
    observation: text('Direct observation', '现场观察'),
    fieldNote: text('On October 12, the walk left Riverside Park’s plaza at 6:30 p.m. Volunteers led the group.', '10月12日18:30，队伍从河畔公园的广场出发。志愿者走在前面。'),
    fieldNote2: text('The visitors carried LED paper lanterns.', '来访者手里提着LED纸灯。'),
    fieldExplain: text('A direct observation records what the reporter saw or heard firsthand. The note supports the time, place and action.', '现场观察记录记者亲眼看见或亲耳听见的事。这条笔记提供了时间、地点和现场经过。'),
    messageTime: text('7:05 p.m. · Message from organizer Lin Qiao', '19:05 · 主办方林乔发来的简讯'),
    messageNote: text('Lin Qiao’s first message listed 180 check-ins at the welcome table.', '林乔发来的第一条简讯写着，签到台记录了180次签到。'),
    claimExplain: text('A claim is something a source says is true. Name the source. Ask for the record behind the number.', '说法是消息来源提供的信息。写明出处，再找原始记录核对数字。'),
    simulated: text('Simulated photo · ImageGen', '模拟照片 · ImageGen生成'),
    photoExplain: text('Compare the two frames. At 6:10, lanterns are on the table. At 6:35, visitors are already walking.', '对照两个画面。18:10，纸灯还在桌上。18:35，来访者已经走上步道。'),
    preview: text('View the front page ↓', '查看头版 ↓'),
    toInterview: text('Open the interview →', '进入采访 →'),
    toCompose: text('Build the story →', '开始组稿 →'),
    toCorrect: text('Open the correction desk →', '核对与更正 →'),
    interview: text('Interview Lin Qiao', '采访林乔'),
    questionHelp: text('Try asking Lin about the walk or the sign-in sheet. The transcript changes as you build your question.', '试着问林乔夜游或签到表的事。变换问法，采访实录会随之更新。'),
    opening: text('Question opening', '问法'),
    topic: text('Topic', '采访话题'),
    openStem: text('Invite an explanation', '请对方说具体些'),
    closedStem: text('Confirm a detail', '确认一条信息'),
    purpose: text('About the walk', '活动本身'),
    count: text('Check-in count', '签到次数'),
    transcript: text('Interview transcript · Lin Qiao, event organizer', '采访实录 · 活动主办方林乔'),
    quoteHelp: text('Select a line to quote it on the front page.', '选一句话，头版就会引用这句原话。'),
    removeQuote: text('Remove quotation', '移出引语'),
    quotePreview: text('Quotation on the proof', '版面上的引语'),
    openExplain: text('An open question invites an explanation. A yes-or-no question helps confirm a detail, such as which record exists.', '开放式问题请对方展开说。需要确认有没有签到表，可以用“是”或“否”就能回答的问题。'),
    attribution: text('Attribution names the speaker and their role. A direct quotation keeps the speaker’s words inside quotation marks.', '注明出处要写清说话人及其身份。直接引语用引号标出原话。'),
    compose: text('Set the front page', '编排头版'),
    composeHelp: text('Send a fact to the lead or body. On a computer, you can also drag a fact onto the proof.', '用按钮把事实条放入导语或主体。用电脑时，也可以把事实条拖到校样上。'),
    headline: text('Choose a headline', '选择标题'),
    inLead: text('In the lead', '已放入导语'),
    inBody: text('In the body', '已放入主体'),
    toLead: text('To lead', '放入导语'),
    toBody: text('To body', '放入主体'),
    up: text('Move up ↑', '上移 ↑'),
    remove: text('Remove', '移出'),
    rewrite: text('Write a lead in your own words', '用自己的话写导语'),
    customLead: text('Your English lead', '你的中文导语'),
    useSlips: text('Use the fact slip', '使用事实条'),
    useOwn: text('Use my wording', '使用自写导语'),
    ownHelp: text('Keep a separate lead for each language. Your writing stays here when you use the fact slip.', '两种语言可分别写导语。切回事实条时，自写内容仍保留在这里。'),
    leadPreview: text('Lead on the proof', '版面上的导语'),
    correct: text('Check the photo and the count', '核对照片和签到次数'),
    captionDesk: text('Photo record and caption', '照片档案与图片说明'),
    captionCurrent: text('Draft caption to check', '待核对的图片说明'),
    unverifiedCaption: text('Unverified draft caption', '待核实图注'),
    captionRecord: text('Photo record', '照片原始记录'),
    useCaption: text('Use the photo record as the caption', '按照片记录更新图片说明'),
    captionSet: text('The caption matches the selected photo record.', '图片说明已与所选档案一致。'),
    sourceTitle: text('Incoming message · 7:25 p.m.', '新到简讯 · 19:25'),
    priorEdition: text('An earlier brief used Lin Qiao’s first count.', '此前的简讯采用了林乔最初给出的数字。'),
    sourceExplain: text('Lin Qiao checked the sign-in sheet. The last two digits were in the wrong order.', '林乔核对了签到表。原数字的末两位写反了。'),
    sourceFirst: text('First message: 180 check-ins.', '第一条简讯：签到180次。'),
    sourceFinal: text('Sign-in sheet: 108 check-ins.', '签到表：签到108次。'),
    sourceLimit: text('A person could sign twice or skip the sheet. Report the total as check-ins.', '有人可能重复签到，也有人可能没有签到。因此报道应写“签到次数”。'),
    applySource: text('Update the source record', '更新来源记录'),
    sourceSet: text('Source record updated. The count card now uses the sign-in sheet.', '来源记录已更新。签到次数卡片现在以签到表为准。'),
    ownLeadCheck: text('Review your lead. Use 108 check-ins if you include the count, and name the sign-in sheet.', '核对自写导语。若提到数字，应写“签到108次”，并注明数字来自签到表。'),
    confirmOwn: text('I checked my lead', '我已核对自写导语'),
    correctionExplain: text('After publication, a correction tells readers what was wrong and gives the verified figure.', '消息发布后，如果发现错误，应说明错在哪里，并给出核实后的数字。'),
    correctionNote: text('Correction to our earlier brief: It listed 180 check-ins. The organizer’s sign-in sheet shows 108.', '更正：此前的简讯写成签到180次。经核对主办方的签到表，实际记录为108次。'),
    publish: text('Finish the practice edition', '完成练习版面'),
    published: text('★ Practice edition complete', '★ 练习版面已完成'),
    printed: text('★ Finished practice edition', '★ 已完成的练习版'),
    draft: text('Editing proof', '排版校样'),
    needLead: text('Add a lead in Build the story to finish the edition.', '到“组稿”补上导语，就能完成版面。'),
    needChecks: text('Update the count and match the caption to its record before finishing.', '完成版面前，先更新数字，再按照片档案核对图片说明。'),
    needOwn: text('Confirm you checked the wording in this edition’s lead.', '请确认已核对本版导语的措辞。'),
    noLead: text('Add the main fact to the lead.', '把主要事实放进导语。'),
    body: text('Supporting details', '主体细节'),
    bodyEmpty: text('Send a verified detail to the body.', '把已核实的细节放进主体。'),
    startStatus: text('The proof changes as you edit.', '每次编辑都会更新这张校样。'),
    quoteStatus: text('Quotation set on the front page.', '引语已放入头版。'),
    quoteRemoved: text('Quotation removed from the front page.', '引语已从头版移出。'),
    factStatus: text('Story order updated.', '版面顺序已调整。'),
    captionStatus: text('Caption checked against the photo record.', '图注已按照片档案核对。'),
    sourceStatus: text('Count corrected from 180 to 108 check-ins.', '签到次数已从180次更正为108次。'),
    satelliteLabel: text('A view from orbit', '轨道视角'),
    satelliteNote: text('GOES-16 mapped clouds at 18:40 UTC, about an hour before the shadow passed over the study area.', '世界协调时18:40，GOES-16卫星记录了云层分布。约一小时后，月影才掠过研究区域。'),
    satelliteLimit: text('A satellite captures cloud patterns across a region. The image here is a separate view from lunar orbit.', '卫星能看清大片区域的云层分布。这里的月影图是另一份记录，拍摄于月球轨道。'),
    groundLabel: text('A view from the ground', '地面视角'),
    groundNote: text('Over 7,000 volunteers took photos of clouds on eclipse day. Many also recorded temperatures.', '日食当天，七千多名志愿者拍摄了云层。许多人还记录了气温。'),
    groundLimit: text('Project scientist Marilé Colón Robles described a result the team was still checking. The records were still being analyzed.', '项目科学家玛丽莱·科隆·罗夫莱斯谈到一个尚待证实的结果。当时团队仍在分析观测记录。')
  };

  const headlines = [
    text('Paper lanterns light the river path', '纸灯点亮河畔步道'),
    text('Riverside Park holds a lantern walk', '河畔公园举行纸灯夜游')
  ];
  const facts = {
    event: text('Volunteers led a lantern walk at Riverside Park on October 12 at 6:30 p.m.', '10月12日18:30，志愿者带领来访者在河畔公园夜游。'),
    route: text('Visitors carried LED paper lanterns from the plaza along the river path.', '来访者提着LED纸灯，从广场出发，沿河畔步道行走。'),
    earlyCount: text('Organizer Lin Qiao’s first message listed 180 check-ins.', '主办方林乔的第一条简讯写着，现场记录了180次签到。'),
    checkedCount: text('The organizer’s sign-in sheet recorded 108 check-ins.', '主办方的签到表记录了108次签到。')
  };
  const photos = {
    setup: {
      button: text('6:10 p.m. · Plaza', '18:10 · 广场'),
      alt: text('Glowing paper lanterns line a table as volunteers get them ready.', '发光的纸灯摆在桌上，志愿者正在做准备。'),
      correct: text('Volunteers prepare paper lanterns in the plaza at 6:10 p.m. on October 12.', '10月12日18:10，志愿者在广场准备纸灯。'),
      draft: text('The lantern walk begins in the plaza at 6:10 p.m. on October 12.', '10月12日18:10，纸灯夜游在广场开始。')
    },
    walk: {
      button: text('6:35 p.m. · River path', '18:35 · 河畔步道'),
      alt: text('Visitors carrying glowing paper lanterns walk along the river at dusk.', '暮色中，来访者提着发光的纸灯沿河行走。'),
      correct: text('Visitors carry paper lanterns along the river path at 6:35 p.m. on October 12.', '10月12日18:35，来访者提着纸灯沿河畔步道行走。'),
      draft: text('Volunteers set out paper lanterns in the plaza at 6:35 p.m. on October 12.', '10月12日18:35，志愿者在广场摆放纸灯。')
    }
  };
  const interviews = {
    'open-purpose': {
      question: text('Why did the park organize a lantern walk?', '公园为什么要组织纸灯夜游？'),
      replies: [
        text('We wanted neighbors to enjoy the riverside after dark.', '我们想请附近的居民来看看夜晚的河边。'),
        text('Volunteers led the group along the river path.', '志愿者带着大家沿河畔步道走。')
      ],
      quotes: [
        text('“We wanted neighbors to enjoy the riverside after dark,” said organizer Lin Qiao.', '活动主办方林乔说：“我们想请附近的居民来看看夜晚的河边。”'),
        text('“Volunteers led the group along the river path,” said organizer Lin Qiao.', '活动主办方林乔说：“志愿者带着大家沿河畔步道走。”')
      ]
    },
    'closed-purpose': {
      question: text('Was the walk open to the public?', '这次夜游向公众开放吗？'),
      replies: [text('Yes. It was open to the public.', '是的，这次活动向公众开放。')],
      quotes: [text('“Yes. It was open to the public,” said organizer Lin Qiao.', '活动主办方林乔说：“是的，这次活动向公众开放。”')]
    },
    'open-count': {
      question: text('How did you count check-ins?', '你们是怎么统计签到次数的？'),
      replies: [text('We tallied the entries on the welcome table’s sign-in sheet.', '我们数了签到台那张签到表上的记录。')],
      quotes: [text('“We tallied the entries on the welcome table’s sign-in sheet,” said organizer Lin Qiao.', '活动主办方林乔说：“我们数了签到台那张签到表上的记录。”')]
    },
    'closed-count': {
      question: text('Did the welcome table use a sign-in sheet?', '签到台用了签到表吗？'),
      replies: [text('Yes. We used one sheet at the entrance.', '是的，我们在入口处用了一张签到表。')],
      quotes: [text('“Yes. We used one sheet at the entrance,” said organizer Lin Qiao.', '活动主办方林乔说：“是的，我们在入口处用了一张签到表。”')]
    }
  };

  const state = {
    step: 'field', record: 'photos', fieldPhoto: 'setup', photo: 'walk', headline: 0, lead: 'event',
    body: ['route', 'count'], stem: 'open', topic: 'purpose', quote: null, checkedPhotos: new Set(),
    corrected: false, published: new Set(), ownLead: { en: '', zh: '' }, useOwn: new Set(),
    checkedLeads: new Set(), rewriteOpen: false, status: T.startStatus, real: 'satellite'
  };
  const panel = $('#desk-panel');
  const proof = $('.proof');
  const subject = $('.news-lesson');
  const escape = value => value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const copy = pair => escape(L(pair));
  const button = (action, value, label, options = {}) =>
    `<button type="button" class="news-btn${options.primary ? ' primary' : ''}" data-action="${action}" data-value="${value}" ` +
    `${options.pressed === undefined ? '' : `aria-pressed="${options.pressed}"`} ${options.disabled ? 'disabled' : ''}>${copy(label)}</button>`;
  const toggles = (action, entries, value) => entries.map(([key, label]) =>
    button(action, key, label, { pressed: value === key })).join('');
  const p = (value, cls = '') => `<p${cls ? ` class="${cls}"` : ''}>${copy(value)}</p>`;
  const end = (next, label) => `<div class="tool-row tool-end"><a class="news-btn" href="#proof">${copy(T.preview)}</a>` +
    (next ? button('step', next, label, { primary: true }) : '') + '</div>';
  const fact = key => key === 'count' ? facts[state.corrected ? 'checkedCount' : 'earlyCount'] : facts[key];
  const photoMarkup = key => `<div class="photo-frame" data-photo="${key}"><img src="yw-news-workshop/field-photos.jpg" alt="${copy(photos[key].alt)}" draggable="false"></div>`;

  function photoPicker(action, selected) {
    return `<div class="tool-row">${toggles(action, Object.entries(photos).map(([key, entry]) => [key, entry.button]), selected)}</div>`;
  }

  function fieldPanel() {
    const entry = photos[state.fieldPhoto];
    const records = {
      notes: () => p(T.observation, 'news-kicker') + p(T.fieldNote) + p(T.fieldNote2) + p(T.fieldExplain),
      message: () => p(T.messageTime, 'news-kicker') + p(T.messageNote) + p(T.claimExplain),
      photos: () => `<figure class="field-photo">${photoMarkup(state.fieldPhoto)}<figcaption>${copy(entry.correct)} · ${copy(T.simulated)}</figcaption></figure>` +
        photoPicker('fieldPhoto', state.fieldPhoto) + p(T.photoExplain)
    };
    return `<h3>${copy(T.field)}</h3><div class="tool-row">${toggles('record',
      [['photos', T.photos], ['notes', T.notes], ['message', T.message]], state.record)}</div>
      <div class="tool-card">${records[state.record]()}</div>` + end('interview', T.toInterview);
  }

  function interviewPanel() {
    const key = `${state.stem}-${state.topic}`;
    const transcript = interviews[key];
    return `<h3>${copy(T.interview)}</h3>
      ${p(interviews['open-purpose'].quotes[0], 'live-slip')}
      ${p(T.questionHelp)}<div class="question-builder">
      <fieldset><legend>${copy(T.opening)}</legend><div class="tool-row">
        ${toggles('stem', [['open', T.openStem], ['closed', T.closedStem]], state.stem)}</div></fieldset>
      <fieldset><legend>${copy(T.topic)}</legend><div class="tool-row">
        ${toggles('topic', [['purpose', T.purpose], ['count', T.count]], state.topic)}</div></fieldset>
      </div>
      <div class="transcript"><h4>${copy(T.transcript)}</h4>${p(transcript.question, 'question-slip')}
        ${p(T.quoteHelp)}<fieldset class="quote-picker" aria-label="${copy(T.quoteHelp)}">
        ${transcript.replies.map((reply, index) => `<label class="quote"><input type="radio" name="news-quote" value="${index}"
          ${state.quote?.transcript === key && state.quote.index === index ? 'checked' : ''}>
          <q>${copy(reply)}</q></label>`).join('')}</fieldset>
        <div id="interview-preview">${quotePreview()}</div>
      </div>${p(T.openExplain)}${p(T.attribution)}` + end('compose', T.toCompose);
  }

  function currentQuote() {
    return state.quote && interviews[state.quote.transcript].quotes[state.quote.index];
  }

  function quotePreview() {
    const quote = currentQuote();
    return quote ? `<div class="live-slip">${p(T.quotePreview, 'news-kicker')}${p(quote)}
      ${button('removeQuote', '', T.removeQuote)}</div>` : '';
  }

  function factSlip(key) {
    const lead = state.lead === key && !usingOwnLead();
    const index = state.body.indexOf(key);
    const labelId = 'news-fact-' + key;
    return `<div class="fact-slip" draggable="true" data-fact="${key}" role="group" aria-labelledby="${labelId}">
      <p id="${labelId}">${copy(fact(key))}</p>
      <div class="tool-row">
        ${button('lead', key, lead ? T.inLead : T.toLead, { pressed: lead })}
        ${button('body', key, index >= 0 ? T.inBody : T.toBody, { pressed: index >= 0 })}
        ${index > 0 ? button('up', key, T.up) : ''}
        ${lead || index >= 0 ? button('remove', key, T.remove) : ''}
      </div>
      </div>`;
  }

  function factSlips() {
    const keys = [...state.body, ...['event', 'route', 'count'].filter(key => !state.body.includes(key))];
    return keys.map(factSlip).join('');
  }

  function composePanel() {
    return `<h3>${copy(T.compose)}</h3>${p(T.composeHelp)}
      <h4>${copy(T.headline)}</h4>
      <div class="tool-row">${toggles('headline', headlines.map((entry, i) => [String(i), entry]), String(state.headline))}</div>
      <div class="live-slip">${p(T.leadPreview, 'news-kicker')}<p id="mini-lead">${escape(writtenLead() || L(T.noLead))}</p></div>
      <div class="fact-list">${factSlips()}</div>
      <details class="compose-draft" ${state.rewriteOpen ? 'open' : ''}>
        <summary>${copy(T.rewrite)}</summary>
        <label for="own-lead">${copy(T.customLead)}</label>
        <textarea id="own-lead" maxlength="180" rows="3" aria-describedby="lead-help">${escape(state.ownLead[Lab.lang])}</textarea>
        <p id="lead-help">${copy(T.ownHelp)}</p>
        <div class="tool-row">
          ${button('leadMode', 'own', T.useOwn, { pressed: usingOwnLead(), disabled: !state.ownLead[Lab.lang].trim() })}
          ${button('leadMode', 'slip', T.useSlips, { pressed: !usingOwnLead() })}
        </div>
      </details>` + end('correct', T.toCorrect);
  }

  function correctPanel() {
    const photo = photos[state.photo];
    const captionChecked = state.checkedPhotos.has(state.photo);
    const reviewingOwn = usingOwnLead();
    const ownChecked = state.checkedLeads.has(Lab.lang);
    const canPrint = readyToFinish();
    const printed = state.published.has(Lab.lang);
    return `<h3>${copy(T.correct)}</h3>
      <div class="tool-card caption-desk">
        <h4>${copy(T.captionDesk)}</h4>${photoMarkup(state.photo)}${p(T.simulated, 'photo-credit')}${photoPicker('photo', state.photo)}
        ${captionChecked ? '' : p(T.captionCurrent, 'news-kicker') + p(photo.draft)}
        ${p(T.captionRecord, 'news-kicker')}${p(photo.correct)}
        ${captionChecked ? p(T.captionSet, 'caption-result') : button('caption', '', T.useCaption)}
      </div>
      <div class="tool-card source-slip">
        <h4>${copy(T.sourceTitle)}</h4>${p(T.priorEdition)}${p(T.sourceExplain)}
        <p><del>${copy(T.sourceFirst)}</del></p><p><strong>${copy(T.sourceFinal)}</strong></p>
        ${p(T.sourceLimit)}${state.corrected ? p(T.sourceSet, 'source-result') : button('source', '', T.applySource)}
        ${p(T.correctionExplain)}
      </div>
      ${reviewingOwn ? `<div class="live-slip">${p(T.leadPreview, 'news-kicker')}<p>${escape(writtenLead())}</p>
        ${p(T.ownLeadCheck)}<label class="lead-check"><input type="checkbox" id="confirm-own" ${ownChecked ? 'checked' : ''}>
        ${copy(T.confirmOwn)}</label></div>` : ''}
      <div class="tool-row">
      ${button('publish', '', printed ? T.published : T.publish, { primary: true, disabled: !canPrint || printed })}</div>
      ${canPrint ? '' : p(!writtenLead() ? T.needLead : captionChecked && state.corrected ? T.needOwn : T.needChecks)}
      ${end()}`;
  }

  function updateToggles(action, selected) {
    const group = action === 'step' ? $('.desk-tabs', subject) : subject;
    $$('button[data-action="' + action + '"]', group).forEach(control =>
      control.setAttribute('aria-pressed', String(control.dataset.value === selected)));
  }

  function renderPanel() {
    const render = { field: fieldPanel, interview: interviewPanel, compose: composePanel, correct: correctPanel };
    panel.innerHTML = render[state.step]();
    updateToggles('step', state.step);
  }

  function writtenLead() {
    return usingOwnLead() ? state.ownLead[Lab.lang].trim() : state.lead ? L(fact(state.lead)) : '';
  }

  function usingOwnLead() {
    return state.useOwn.has(Lab.lang) && !!state.ownLead[Lab.lang].trim();
  }

  function readyToFinish() {
    return !!writtenLead() && state.corrected && state.checkedPhotos.has(state.photo) &&
      (!usingOwnLead() || state.checkedLeads.has(Lab.lang));
  }

  function renderProof() {
    const printed = state.published.has(Lab.lang);
    $('#proof-edition').textContent = L(printed ? T.printed : T.draft);
    $('#proof-headline').textContent = L(headlines[state.headline]);
    const lead = $('#proof-lead');
    lead.textContent = writtenLead() || L(T.noLead);
    lead.dataset.drop = 'lead';
    const quote = currentQuote();
    const body = $('#proof-body');
    body.dataset.drop = 'body';
    body.innerHTML = p(T.body, 'proof-body-label') +
      (state.body.length || quote ? state.body.map(key => p(fact(key))).join('') + (quote ? p(quote) : '') : p(T.bodyEmpty));
    const photo = photos[state.photo];
    const photoHost = $('#proof-photo');
    if (photoHost.dataset.photo !== state.photo) {
      photoHost.innerHTML = photoMarkup(state.photo);
      photoHost.dataset.photo = state.photo;
    }
    $('img', photoHost).alt = L(photo.alt);
    const checked = state.checkedPhotos.has(state.photo);
    $('#proof-caption').textContent = [checked ? '' : L(T.unverifiedCaption), L(checked ? photo.correct : photo.draft), L(T.simulated)].filter(Boolean).join(' · ');
    const correction = $('#proof-correction');
    correction.hidden = !state.corrected;
    correction.textContent = L(T.correctionNote);
    $('#desk-status').textContent = L(printed ? T.published : state.status);
  }

  function renderReal() {
    const satellite = state.real === 'satellite';
    updateToggles('real', state.real);
    $('#real-note').innerHTML = p(satellite ? T.satelliteLabel : T.groundLabel, 'news-kicker') +
      p(satellite ? T.satelliteNote : T.groundNote) + p(satellite ? T.satelliteLimit : T.groundLimit);
  }

  function editProof(status) {
    state.status = status;
    state.published.clear();
    renderProof();
    proof.classList.remove('proof-edited');
    requestAnimationFrame(() => proof.classList.add('proof-edited'));
  }

  function placeFact(key, slot) {
    if (!['event', 'route', 'count'].includes(key)) return;
    if (slot === 'lead') {
      if (state.lead === key && !state.useOwn.has(Lab.lang)) return;
      state.lead = key;
      state.body = state.body.filter(item => item !== key);
      state.useOwn.delete(Lab.lang);
    } else {
      if (state.body.includes(key)) return;
      if (state.lead === key) state.lead = null;
      state.body.push(key);
    }
    editProof(T.factStatus);
  }

  const actions = {
    step: value => { state.step = value; },
    record: value => { state.record = value; },
    fieldPhoto: value => { state.fieldPhoto = value; },
    photo: value => {
      if (state.photo === value) return;
      state.photo = value;
      editProof(T.startStatus);
    },
    stem: value => { state.stem = value; },
    topic: value => { state.topic = value; },
    removeQuote: () => { state.quote = null; editProof(T.quoteRemoved); },
    headline: value => {
      if (state.headline === Number(value)) return;
      state.headline = Number(value);
      editProof(T.factStatus);
    },
    leadMode: value => {
      const own = value === 'own';
      if (own === state.useOwn.has(Lab.lang)) return;
      if (own) state.useOwn.add(Lab.lang);
      else state.useOwn.delete(Lab.lang);
      state.published.delete(Lab.lang);
      state.status = T.factStatus;
      renderProof();
    },
    lead: value => placeFact(value, 'lead'),
    body: value => placeFact(value, 'body'),
    up: value => {
      const index = state.body.indexOf(value);
      if (index > 0) [state.body[index - 1], state.body[index]] = [state.body[index], state.body[index - 1]];
      editProof(T.factStatus);
    },
    remove: value => {
      if (state.lead === value) state.lead = null;
      state.body = state.body.filter(key => key !== value);
      editProof(T.factStatus);
    },
    caption: () => { state.checkedPhotos.add(state.photo); editProof(T.captionStatus); },
    source: () => { state.corrected = true; state.checkedLeads.clear(); editProof(T.sourceStatus); },
    publish: () => {
      if (!readyToFinish()) return;
      state.published.add(Lab.lang);
      renderProof();
    },
    real: value => { state.real = value; renderReal(); }
  };

  subject.addEventListener('click', event => {
    const control = event.target.closest('button[data-action]');
    if (!control || !Object.hasOwn(actions, control.dataset.action)) return;
    const { action, value } = control.dataset;
    const fromPanel = panel.contains(control);
    actions[action](value);
    if (action === 'real') return;
    renderPanel();
    if (!fromPanel) return;
    const replacement = $$('button[data-action]', panel).find(item =>
      item.dataset.action === action && item.dataset.value === value && !item.disabled);
    if (replacement) replacement.focus({ preventScroll: true });
    else {
      const target = ({
        step: $('h3', panel),
        remove: $('[data-fact="' + value + '"] button', panel),
        up: $('[data-fact="' + value + '"] button', panel),
        removeQuote: $('[name="news-quote"]', panel),
        caption: $('.caption-result', panel),
        source: $('.source-result', panel),
        publish: $('#proof-headline')
      })[action];
      if (!target) return;
      if (!target.matches('button,input')) target.tabIndex = -1;
      target.focus({ preventScroll: ['remove', 'up', 'removeQuote', 'caption', 'source'].includes(action) });
    }
  });

  panel.addEventListener('change', event => {
    const input = event.target;
    if (input.id === 'confirm-own') {
      if (input.checked) state.checkedLeads.add(Lab.lang);
      else {
        state.checkedLeads.delete(Lab.lang);
        state.published.delete(Lab.lang);
      }
      renderPanel();
      renderProof();
      $('#confirm-own', panel).focus({ preventScroll: true });
    }
    if (input.name === 'news-quote') {
      state.quote = { transcript: `${state.stem}-${state.topic}`, index: Number(input.value) };
      $('#interview-preview').innerHTML = quotePreview();
      editProof(T.quoteStatus);
    }
  });
  panel.addEventListener('input', event => {
    if (event.target.id !== 'own-lead') return;
    const wasUsingOwnLead = usingOwnLead();
    state.ownLead[Lab.lang] = event.target.value;
    const hasWording = !!event.target.value.trim();
    if (hasWording) state.useOwn.add(Lab.lang);
    else state.useOwn.delete(Lab.lang);
    state.checkedLeads.delete(Lab.lang);
    state.published.delete(Lab.lang);
    state.status = T.startStatus;
    updateToggles('leadMode', hasWording ? 'own' : 'slip');
    $('[data-action="leadMode"][data-value="own"]', panel).disabled = !hasWording;
    if (wasUsingOwnLead !== hasWording) $('.fact-list', panel).innerHTML = factSlips();
    $('#proof-edition').textContent = L(T.draft);
    $('#proof-lead').textContent = $('#mini-lead').textContent = writtenLead() || L(T.noLead);
    $('#desk-status').textContent = L(T.startStatus);
  });
  panel.addEventListener('toggle', event => {
    if (event.target.matches('.compose-draft')) state.rewriteOpen = event.target.open;
  }, true);

  let draggedFact = null;
  panel.addEventListener('dragstart', event => {
    const slip = event.target.closest('[data-fact]');
    if (!slip) return;
    draggedFact = slip.dataset.fact;
    event.dataTransfer.setData('text/plain', draggedFact);
    event.dataTransfer.effectAllowed = 'move';
  });
  panel.addEventListener('dragend', () => {
    draggedFact = null;
    $$('.drop-active', proof).forEach(zone => zone.classList.remove('drop-active'));
  });
  proof.addEventListener('dragover', event => {
    const zone = event.target.closest('[data-drop]');
    if (!draggedFact || !zone) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    zone.classList.add('drop-active');
  });
  proof.addEventListener('dragleave', event => {
    const zone = event.target.closest('[data-drop]');
    if (zone && !zone.contains(event.relatedTarget)) zone.classList.remove('drop-active');
  });
  proof.addEventListener('drop', event => {
    const zone = event.target.closest('[data-drop]');
    if (!draggedFact || !zone) return;
    event.preventDefault();
    zone.classList.remove('drop-active');
    placeFact(draggedFact, zone.dataset.drop);
    draggedFact = null;
    renderPanel();
  });

  const reel = $('#hero-reel');
  const slider = $('#reel-slider');
  const play = $('#reel-play');
  const value = $('#reel-value');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 700px)');
  const lastPart = T.parts.length - 1;
  let part = 0;
  let timer = null;
  let wantsPlayback = !motion.matches;
  let reelVisible = false;

  function renderReel() {
    reel.parentElement.dataset.phase = String(part);
    slider.value = part;
    const label = L(T.parts[part]);
    slider.setAttribute('aria-valuetext', label);
    value.textContent = label;
    [...reel.children].forEach((sheet, index) => {
      sheet.setAttribute('aria-hidden', String(narrow.matches ? index !== part : index > part));
    });
    if (timer !== null) play.textContent = L(T.pause);
    else if (part === lastPart) play.textContent = L(T.replay);
    else play.textContent = L(motion.matches ? T.nextPart : T.play);
  }

  function syncReel() {
    clearTimeout(timer);
    timer = null;
    if (wantsPlayback && reelVisible && !document.hidden && !motion.matches && part < lastPart) {
      timer = setTimeout(() => {
        part++;
        if (part === lastPart) wantsPlayback = false;
        syncReel();
      }, 3000);
    }
    renderReel();
  }

  play.addEventListener('click', () => {
    if (motion.matches) part = (part + 1) % T.parts.length;
    else {
      wantsPlayback = timer === null;
      if (wantsPlayback && part === lastPart) part = 0;
    }
    syncReel();
  });
  slider.addEventListener('input', () => {
    wantsPlayback = false;
    part = slider.valueAsNumber;
    syncReel();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) wantsPlayback = false;
    syncReel();
  });
  narrow.addEventListener('change', renderReel);
  document.addEventListener('visibilitychange', syncReel);
  const reelObserver = new IntersectionObserver(([entry]) => {
    reelVisible = entry.isIntersecting;
    syncReel();
  }, { threshold: 0.25 });
  reelObserver.observe($('.hero-reader'));

  const quiz = [
    {
      q: text('Which lead gives readers the main news first?', '哪条导语把最重要的消息放在了开头？'),
      options: [
        text('Volunteers opened a book exchange at Harbor Library on Saturday.', '周六，志愿者在港湾图书馆开办了图书交换活动。'),
        text('Books can be thick, thin or colorful.', '书有厚有薄，有的颜色鲜艳。'),
        text('Saturday is my favorite day.', '我最喜欢星期六。')
      ],
      answer:0,
      explain:text('The opening identifies who did what, where and when.', '这条导语交代了何人、何事、何地和何时。')
    },
    {
      q: text('Which notebook entry describes a direct observation?', '哪条笔记属于记者的现场观察？'),
      options: [
        text('A visitor said this was the biggest market ever.', '一位来访者说，这是规模最大的一次集市。'),
        text('I saw volunteers put six crates beside the entrance.', '我看见志愿者在入口旁放了六个箱子。'),
        text('A post said the market opened at eight.', '一条帖子说集市八点开门。')
      ],
      answer:1,
      explain:text('The reporter saw the crates being placed. The other entries record claims from another source.', '记者亲眼看见了摆放箱子的过程。另两条笔记记录的是其他来源的说法。')
    },
    {
      q: text('Which question invites an organizer to explain a decision?', '哪个问题能请主办方解释作出决定的原因？'),
      options: [
        text('Did the event start at noon?', '活动是中午开始的吗？'),
        text('Is this your table?', '这是你们的桌子吗？'),
        text('Why did you move the event indoors?', '你们为什么把活动移到室内？')
      ],
      answer:2,
      explain:text('A why question invites the organizer to give a reason in their own words.', '用“为什么”提问，可以请对方用自己的话说出原因。')
    },
    {
      q: text('The organizer said, “We ran out of maps at noon.” Which sentence credits the quote?', '主办方说：“地图中午就发完了。”哪句引语注明了出处？'),
      options: [
        text('“We ran out of maps at noon,” said the event organizer.', '活动主办方说：“地图中午就发完了。”'),
        text('Everyone thought the maps were gone by noon.', '大家都认为地图中午就没了。'),
        text('“All the maps vanished before lunch.”', '“午饭前，所有地图都不翼而飞了。”')
      ],
      answer:0,
      explain:text('Use the speaker’s exact words and tell readers who spoke.', '直接引用时，要保留原话，并让读者知道是谁说的。')
    },
    {
      q: text('A caption calls a 6:10 setup photo the start of a walk. What should the editor do?', '图片说明把18:10的准备照片写成了夜游开始。编辑该怎么处理？'),
      options: [
        text('Keep the caption because the photo looks lively.', '照片很热闹，所以保留说明。'),
        text('Check the photo record and describe what is shown.', '核对照片档案，按画面内容写图注。'),
        text('Change the photo’s timestamp to the start time.', '把照片的拍摄时间改成活动开始时间。')
      ],
      answer:1,
      explain:text('A caption identifies the moment in the image. Check both the scene and the timestamp.', '图注说明照片记录的是哪个瞬间。既要核对画面，也要核对时间。')
    },
    {
      q: text('A sign-in sheet logs 108 check-ins. Which sentence fits the evidence?', '签到表上有108条记录。哪句符合证据？'),
      options: [
        text('Exactly 108 different people came.', '恰好有108位不同的人到场。'),
        text('The event set a park attendance record.', '活动刷新了公园的到场人数纪录。'),
        text('The sign-in sheet recorded 108 check-ins.', '签到表记录了108次签到。')
      ],
      answer:2,
      explain:text('The sheet supports a count of entries. A person could sign twice or skip the sheet.', '签到表只支持统计签到次数。有人可能重复签到，也有人可能没有签到。')
    },
    {
      q: text('A published story gives the wrong count. What should the correction include?', '已经发布的消息写错了数字。更正应包含什么？'),
      options: [
        text('The original error, the verified count and its source.', '原来的错误、核实后的数字和数字出处。'),
        text('Only the new number, with no mention of the error.', '只写新数字，略去原来的错误。'),
        text('A guess at a number between the two counts.', '在两个数字之间猜一个数。')
      ],
      answer:0,
      explain:text('Readers need to see what changed and where the verified figure came from.', '读者需要知道改了什么，也需要知道新数字来自哪里。')
    },
    {
      q: text('The key event is already in the lead. Where does a relevant quote usually go?', '导语已交代主要事件。相关引语通常放在哪里？'),
      options: [
        text('In place of the headline.', '用来代替标题。'),
        text('In the supporting body of the story.', '放在主体里补充细节。'),
        text('Inside the photo credit.', '放在图片署名里。')
      ],
      answer:1,
      explain:text('The body adds evidence and detail after the most important facts.', '消息先写最重要的事实，再在主体中补充证据和细节。')
    }
  ];

  const quizHost = $('#news-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizQuestion = $('.qtext', quizHost);
  const quizFeedback = $('.feedback', quizHost);
  quizQuestion.tabIndex = -1;
  quizFeedback.tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizFeedback.focus();
    if (event.target.closest('.qnext')) quizQuestion.focus();
  });

  function readingRows(pairs) {
    return pairs.flatMap(pair => [['en', pair.en], ['zh', pair.zh]].flatMap(([lang, value]) => {
      const spoken = value.replace(/^[★✅❌🎉]\s*|\s*[↗↓↑→▶↺]$/gu, '').trim();
      return spoken ? Lab.paragraphClips(spoken, lang).map(clip => [clip, lang]) : [];
    }));
  }

  const quizPairs = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
  // Capture authored blocks as well as labels. The image captions are read as whole blocks.
  const staticPairs = $$('[data-zh], [data-alt-zh], [data-label-zh]', subject).map(el => ({
    en: el.dataset.en ?? el.dataset.altEn ?? el.dataset.labelEn ?? el.alt ?? el.getAttribute('aria-label') ?? el.textContent.trim(),
    zh: el.dataset.zh ?? el.dataset.altZh ?? el.dataset.labelZh
  }));
  const mediaCaptions = $$('.hero-photo figcaption, .real-image figcaption').map(caption => {
    const [description, ...credits] = $$('[data-zh]', caption);
    return {
      en: `${description.dataset.en || description.textContent.trim()} ${credits.map(el => el.dataset.en || el.textContent.trim()).join(' · ')}`,
      zh: `${description.dataset.zh} ${credits.map(el => el.dataset.zh).join(' · ')}`
    };
  });
  const fullCaptions = Object.values(photos).flatMap(photo => [
    { en: `${photo.correct.en} · ${T.simulated.en}`, zh: `${photo.correct.zh} · ${T.simulated.zh}` },
    { en: `${T.unverifiedCaption.en} · ${photo.draft.en} · ${T.simulated.en}`,
      zh: `${T.unverifiedCaption.zh} · ${photo.draft.zh} · ${T.simulated.zh}` }
  ]);
  const diagramRows = $$('.news-stack li', subject).map(row => {
    const [term, definition] = row.children;
    return {
      en: `${term.dataset.en} ${definition.dataset.en}`,
      zh: term.dataset.zh + definition.dataset.zh
    };
  });
  const workshopPairs = authored.filter(pair => !quizPairs.includes(pair));
  Lab.readAll(() => readingRows([...workshopPairs, ...staticPairs, ...mediaCaptions, ...fullCaptions, ...diagramRows, state.ownLead]));
  const quizFeedbackPairs = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...quiz.map(item => ({
    en: Lab.UI.wrong.en + item.options[item.answer].en,
    zh: Lab.UI.wrong.zh + item.options[item.answer].zh
  }))];
  if (Lab.collectAll) {
    const quizCounters = Array.from({ length: quiz.length }, (_, index) => ({
      en: Lab.UI.q.en.replace('{n}', index + 1).replace('{t}', quiz.length),
      zh: Lab.UI.q.zh.replace('{n}', index + 1).replace('{t}', quiz.length)
    }));
    const quizScores = Array.from({ length: quiz.length + 1 }, (_, score) => ({
      en: Lab.UI.done.en.replace('{s}', score).replace('{t}', quiz.length),
      zh: Lab.UI.done.zh.replace('{s}', score).replace('{t}', quiz.length)
    }));
    Lab.registerPool(readingRows([...quizPairs, ...quizFeedbackPairs, ...quizCounters, ...quizScores]));
  }

  Lab.ready(() => {
    const crumb = $('.lab-nav .crumb');
    const pending = Lab.subject?.soon?.find(topic => topic.id === subject.dataset.topic);
    if (Lab.topic || !crumb || !pending) return;
    const item = document.createElement('span');
    const title = document.createElement('span');
    item.className = 't';
    item.setAttribute('aria-current', 'page');
    title.textContent = pending.en;
    title.dataset.zh = pending.zh;
    item.append('/ ', title);
    crumb.append(item);
    Lab.translate(item);
  });

  Lab.onLang(() => {
    document.title = L({ en: 'Publish a Short News Story', zh: '把现场写成一则消息' }) + ' · ' + L(Lab.UI.home);
    $$('[data-alt-zh]', subject).forEach(image => {
      image.dataset.altEn ??= image.alt;
      image.alt = Lab.lang === 'zh' ? image.dataset.altZh : image.dataset.altEn;
    });
    $$('[data-label-zh]', subject).forEach(group => {
      group.dataset.labelEn ??= group.getAttribute('aria-label');
      group.setAttribute('aria-label', Lab.lang === 'zh' ? group.dataset.labelZh : group.dataset.labelEn);
    });
    renderPanel();
    renderProof();
    renderReal();
    renderReel();
  });
})();
