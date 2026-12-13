(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const text = (en, zh) => ({ en, zh });
  const words = {
    view: text('Can view', '可查看'),
    comment: text('Can comment', '可评论'),
    edit: text('Can edit', '可编辑'),
    open: text('The draft link can be forwarded to people outside the team.', '草稿链接可能被转发给团队以外的人。'),
    invited: text('The owner and invited people can open this draft.', '文档所有者和受邀人员可以打开这份草稿。'),
    writer: text('Editing access lets the writer update the text directly.', '编辑权限让撰稿人可以直接修改正文。'),
    writerLow: text('The writer needs to change the text directly. Give the writer editing access.', '撰稿人需要直接修改正文，请赋予编辑权限。'),
    reviewer: text('Comment access lets the fact-checker flag errors without changing the text.', '评论权限让核对人可以指出问题，又不会直接改动正文。'),
    reviewerLow: text('View access lets the fact-checker read the guide. Use comment access to let them flag errors in the document.', '查看权限只够阅读。要在文档里指出问题，请赋予评论权限。'),
    reviewerHigh: text('The fact-checker only needs to leave comments. Editing access lets them change more than they need.', '核对人只需要留言。编辑权限超出了这项任务的需要。'),
    reader: text('View access lets the preview reader open the guide.', '查看权限足以让试读者打开指南阅读。'),
    readerHigh: text('The preview reader only needs view access. Choose it to limit unnecessary permissions.', '试读者只需要查看权限。选择这一项，就不会授予多余权限。'),
    routeDraft: text('Meet at the welcome desk.', '在服务台集合。'),
    route: text('Use the ramp at the east entrance and meet at the welcome desk.', '从带坡道的东门进入，在服务台集合。'),
    time: text('Meet at the welcome desk at 10 a.m.', '上午 10 点在服务台集合。'),
    both: text('Use the ramp at the east entrance. Meet at the welcome desk at 10 a.m.', '从带坡道的东门进入，上午 10 点在服务台集合。'),
    mergePending: text('Compare the two edits. Which directions help visitors find the place and arrive on time?', '对照两条修改。哪条集合说明既能帮访客找到地点，又能让他们准时到达？'),
    mergeRoute: text('You kept the accessible route. Visitors still need the meeting time.', '你保留了无障碍路线。访客还需要知道集合时间。'),
    mergeTime: text('You kept the meeting time. Visitors still need the route with a ramp.', '你保留了集合时间。访客还需要知道哪条路线有坡道。'),
    mergeBoth: text('You kept the ramp, the meeting point and the time. The preview now shows all three.', '你保留了坡道路线、集合地点和时间。预览中已经更新了这三项信息。'),
    note: text('The gallery is quiet. Set phones to silent before entering.', '展厅需要保持安静，进入前请将手机调至静音。'),
    noteAbsent: text('This version predates the visitor note.', '这一版还没有加入参观提示。'),
    noteDeleted: text('The visitor note was removed in this version.', '参观提示在这一版中被删掉了。'),
    noteMissing: text('The visitor note is missing.', '参观提示缺失。'),
    recoverLater: text('This version is too early. Check the next version for the note.', '这个版本太早了。看看下一个版本有没有参观提示。'),
    recoverEarlier: text('The note is gone in this version. Look at the previous version.', '这个版本里已经没有参观提示了。看看上一个版本。'),
    recoverReady: text('Copy just this paragraph to keep the newer directions and heading.', '只复制这段话，更新后的集合说明和标题都能保留。'),
    recovered: text('The note is back in the current draft. The meeting directions and gallery heading stayed in place.', '提示已经找回，当前草稿的集合说明和展厅标题也都保留了。'),
    versions: [
      text('Version 1 · First draft', '第 1 版 · 初稿'),
      text('Version 2 · Visitor note added', '第 2 版 · 加入参观提示'),
      text('Version 3 · Cleanup removed the note', '第 3 版 · 整理时删掉了提示')
    ],
    current: text('Current draft', '当前草稿'),
    publicCopy: text('Public copy preview', '公开副本预览'),
    draftInvited: text('Invited people only', '仅受邀人员'),
    draftOpen: text('Anyone with the draft link can view', '知道草稿链接的人都可查看'),
    draftNote: text('This draft is where the team works and reviews changes.', '这是团队共同编辑和审阅修改的草稿。'),
    copyNote: text('This separate copy shows selected content. Keep draft comments and history with the working file.', '这份独立副本只展示所选内容。草稿的批注和版本历史留在工作文档里。'),
    privateContact: text('Team member’s personal phone number (practice placeholder).', '队员的私人电话号码（模拟内容）。'),
    publicContact: text('For questions, contact the library’s public help desk.', '如有疑问，请联系图书馆的公共服务台。'),
    exposed: text('The public preview still includes an unnecessary personal contact.', '公开副本预览还含有访客不需要的私人联系方式。'),
    redacted: text('The public preview gives visitors a way to get help without exposing a team member’s number.', '访客能找到求助渠道，队员的私人电话也不会公开。'),
    noBackup: text('Save a separate snapshot of the public copy so it can be recovered if the working file is lost.', '给公开副本保存一份独立的备份。这样即使工作文件丢失，也能找回这份内容。'),
    backupSaved: text('The separate backup matches this public copy.', '独立备份和当前公开副本一致。'),
    backupOld: text('The copy has changed since you saved the backup. Save a fresh snapshot.', '上次备份后副本有改动，请重新保存一份备份。'),
    planChanged: text('Plan updated. Submit again to score the new choices.', '方案已更新。重新提交即可为新方案评分。'),
    reset: text('The simulation returned to its starting draft.', '模拟已恢复到初始草稿。'),
    checks: [
      [text('Draft access is limited to invited people.', '只有受邀人员能访问草稿。'), text('Limit the draft to invited people.', '请把草稿的共享范围设为仅受邀人员。')],
      [text('All three collaborators have just enough access.', '三位协作者的权限都恰好满足任务需要。'), text('Review each collaborator’s permissions and match them to the job.', '请核对三位协作者的任务，为每个人分配合适的权限。')],
      [text('The directions include the ramp and meeting time.', '集合说明同时保留了坡道路线和时间。'), text('Merge the ramp directions and the meeting time.', '请合并坡道路线和集合时间。')],
      [text('The visitor note is back in the draft.', '草稿中已经找回参观提示。'), text('Find and copy the lost visitor note from version history.', '请从版本历史中找回并复制参观提示。')],
      [text('The public copy uses the library’s public contact.', '公开副本使用了图书馆的公共联系方式。'), text('Replace the private contact before sharing the copy.', '共享副本前，请替换私人联系方式。')],
      [text('A separate backup matches the public copy.', '独立备份与当前公开副本一致。'), text('Save a separate backup of the current public copy.', '请为当前公开副本保存一份独立备份。')]
    ]
  };

  const state = { stage: 0, merge: null, recovered: false, backup: null, submitted: false, planChanged: false, reset: false };
  const workspace = $('#wc-studio');
  const stageButtons = $$('[data-stage]', workspace);
  const stages = $$('.wc-stage', workspace);
  const roles = ['writer', 'reviewer', 'reader'];
  const access = ['view', 'comment', 'edit'];
  const mergeChoices = ['route', 'time', 'both'];
  const correctAccess = ['edit', 'comment', 'view'];
  const selects = roles.map(role => $('#wc-' + role));
  const audience = $('#wc-audience'), history = $('#wc-version'), privacy = $('#wc-private');
  const result = $('#wc-result'), score = $('#wc-score');
  const snapshot = $('#wc-snapshot');
  const displayText = new WeakMap();
  function put(el, pair) {
    const value = L(pair);
    if (displayText.get(el) === value) return;
    el.textContent = value;
    displayText.set(el, value);
  }

  const scoreText = (n, total) => text(`${n} of ${total} checks passed`, `${total} 项检查中通过了 ${n} 项`);
  const sharingScore = n => text(`${n} of 3 privacy checks passed.`, `隐私保护检查通过了 ${n} 项，共 3 项。`);
  const recoveryScore = n => text(`${n} of 3 checks passed for keeping and recovering edits.`, `修改保留与恢复检查通过了 ${n} 项，共 3 项。`);
  const documentCopy = isPublic => ({
    route: words[state.merge || 'routeDraft'],
    note: state.recovered ? words.note : words.noteMissing,
    contact: isPublic && privacy.checked ? words.publicContact : words.privateContact
  });
  const backupMatches = () => {
    const current = documentCopy(true);
    return Object.keys(current).every(key => state.backup?.[key] === current[key]);
  };

  const inputChoices = mergeChoices.map(key => {
    const label = document.createElement('label');
    label.className = 'wc-check';
    label.innerHTML = '<input name="wc-merge-choice" type="radio"><span></span>';
    const input = $('input', label);
    input.value = key;
    input.onchange = () => {
      state.merge = key;
      updatePlan();
    };
    $('#wc-merge-options').append(label);
    return { input, label: $('span', label), key };
  });
  const roleOptions = selects.map(select => access.map(value => {
    const option = new Option('', value);
    select.add(option);
    return option;
  }));
  const initialAccess = ['view', 'edit', 'comment'];
  selects.forEach((select, i) => { select.value = initialAccess[i]; });

  function renderAccess() {
    put($('#wc-audience-feedback'), words[audience.value]);
    const [writer, reviewer, reader] = selects.map(select => select.value);
    put($('#wc-writer-feedback'), writer === 'edit' ? words.writer : words.writerLow);
    put($('#wc-reviewer-feedback'), { view: words.reviewerLow, comment: words.reviewer, edit: words.reviewerHigh }[reviewer]);
    put($('#wc-reader-feedback'), reader === 'view' ? words.reader : words.readerHigh);
  }

  function renderHistory() {
    const selected = Number(history.value);
    const version = words.versions[selected];
    const paragraph = [words.noteAbsent, words.note, words.noteDeleted][selected];
    history.setAttribute('aria-valuetext', L(version));
    put($('#wc-version-label'), version);
    put($('#wc-history p'), paragraph);
    $('#wc-restore').disabled = selected !== 1 || state.recovered;
    put($('#wc-recover-feedback'), state.recovered ? words.recovered
      : [words.recoverLater, words.recoverReady, words.recoverEarlier][selected]);
  }

  function renderDocument() {
    const publicView = state.stage === 3;
    put($('#wc-preview-title'), publicView ? words.publicCopy : words.current);
    put($('#wc-preview-access'), publicView ? null : audience.value === 'invited' ? words.draftInvited : words.draftOpen);
    $('#wc-preview-access').hidden = publicView;
    put($('#wc-preview-note'), publicView ? words.copyNote : words.draftNote);
    for (const [key, pair] of Object.entries(documentCopy(publicView))) put($('#wc-doc-' + key), pair);
    $('#wc-doc-note').classList.toggle('wc-missing', !state.recovered);
  }

  function renderScore() {
    const sharing = [audience.value === 'invited', selects.every((select, i) => select.value === correctAccess[i]), privacy.checked];
    const recovery = [state.merge === 'both', state.recovered, backupMatches()];
    const sharingTotal = sharing.filter(Boolean).length;
    const recoveryTotal = recovery.filter(Boolean).length;
    const passed = [sharing[0], sharing[1], recovery[0], recovery[1], sharing[2], recovery[2]];
    put(score, scoreText(sharingTotal + recoveryTotal, passed.length));
    put($('#wc-score-sharing'), sharingScore(sharingTotal));
    put($('#wc-score-recovery'), recoveryScore(recoveryTotal));
    $('#wc-checks').replaceChildren(...passed.map((ok, i) => {
      const li = document.createElement('li');
      li.dataset.passed = String(ok);
      li.textContent = L(words.checks[i][ok ? 0 : 1]);
      return li;
    }));
  }

  function render() {
    stageButtons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === state.stage));
      stages[i].hidden = i !== state.stage;
    });
    $('#wc-next').hidden = state.stage === stages.length - 1;
    roleOptions.forEach(options => options.forEach(option => put(option, words[option.value])));
    renderAccess();
    for (const choice of inputChoices) {
      put(choice.label, words[choice.key]);
      choice.input.checked = choice.key === state.merge;
    }
    put($('#wc-merge-feedback'), {
      route: words.mergeRoute, time: words.mergeTime, both: words.mergeBoth
    }[state.merge] || words.mergePending);
    renderHistory();
    put($('#wc-privacy-note'), privacy.checked ? words.redacted : words.exposed);
    put($('#wc-backup-feedback'), state.backup === null ? words.noBackup
      : backupMatches() ? words.backupSaved : words.backupOld);
    snapshot.hidden = !state.backup;
    if (state.backup) Object.entries(state.backup).forEach(([key, pair]) => put($('#wc-snapshot-' + key), pair));
    $('#wc-plan-feedback').hidden = !state.planChanged;
    put($('#wc-plan-feedback'), state.planChanged ? words.planChanged : null);
    $('#wc-reset-feedback').hidden = !state.reset;
    put($('#wc-reset-feedback'), state.reset ? words.reset : null);
    result.hidden = !state.submitted;
    if (state.submitted) renderScore();
    renderDocument();
  }

  function updatePlan() {
    Lab.stopSpeech();
    state.planChanged ||= state.submitted;
    state.reset = false;
    state.submitted = false;
    render();
  }

  function showStage(index) {
    Lab.stopSpeech();
    state.stage = index;
    render();
    $('h3', stages[index]).focus();
  }

  function readBlocks(container, selector = 'h3,h4,h5,p,li,legend,.wc-choice > b,.wc-choice > span,.wc-time label,.wc-check span,select,summary') {
    Lab.stopSpeech();
    const blocks = $$(selector, container).filter(el => el.getClientRects().length &&
      (el.matches('summary') || !el.closest('details:not([open])')));
    const units = blocks.flatMap(el => {
      if (el.matches('select')) return [[el.selectedOptions[0].textContent, Lab.lang]];
      const unit = Lab.readUnits(el);
      if (unit) return unit.parts.map(part => [part, Lab.lang]);
      const visibleText = el.cloneNode(true);
      $$('rt,rp,select', visibleText).forEach(node => node.remove());
      const plain = Lab.speechNorm(visibleText.textContent);
      return plain ? [[plain, Lab.lang]] : [];
    });
    let index = 0;
    function next(ok) {
      if (ok === false || index >= units.length) return;
      const [part, lang] = units[index++];
      Lab.speak(part, { lang, inner: true, onend: next });
    }
    next();
  }

  stageButtons.forEach((button, i) => { button.onclick = () => showStage(i); });
  $('#wc-next').onclick = () => showStage(state.stage + 1);
  $$('[data-access]', workspace).forEach(select => { select.onchange = updatePlan; });
  history.oninput = () => {
    Lab.stopSpeech();
    renderHistory();
  };
  $('#wc-restore').onclick = () => {
    if (history.value !== '1' || state.recovered) return;
    state.recovered = true;
    updatePlan();
    $('#wc-recover-feedback').focus();
  };
  privacy.onchange = updatePlan;
  $('#wc-backup').onclick = () => {
    state.backup = documentCopy(true);
    snapshot.open = true;
    updatePlan();
  };
  $('#wc-submit').onclick = () => {
    Lab.stopSpeech();
    state.submitted = true;
    state.planChanged = false;
    state.reset = false;
    render();
    score.focus();
  };
  $('#wc-reset').onclick = () => {
    Object.assign(state, { merge: null, recovered: false, backup: null, submitted: false, planChanged: false, reset: true });
    selects.forEach((select, i) => { select.value = initialAccess[i]; });
    audience.value = 'open';
    history.value = '2';
    privacy.checked = false;
    showStage(0);
  };
  $('#wc-listen').onclick = () => readBlocks(stages[state.stage]);
  $('#wc-read-document').onclick = () => readBlocks($('.wc-preview'));

  const quiz = [
    {
      q: text('Three volunteers need to revise the same guide and see each other’s changes. Which service fits best?', '三位志愿者要共同修改同一份指南，并看到彼此的修改。哪种网络服务最合适？'),
      options: [
        text('An online document with shared editing', '支持多人编辑的在线文档'),
        text('A message thread with a separate attachment from each person', '每人在聊天群里发送一份附件'),
        text('A public web page of the finished guide', '展示指南定稿的公开网页'),
        text('A private backup folder on one device', '一台设备上的私人备份文件夹')
      ],
      answer: 0,
      explain: text('A shared document gives the team a common working copy and a place to review changes.', '在线文档让大家在同一份草稿上工作，并在同一处查看修改。')
    },
    {
      q: text('A reader needs to flag mistakes in the document without changing its text. Which access is enough?', '一位读者要在文档里指出错误，但无需改动正文。哪项权限就够了？'),
      options: [
        text('Can view', '可查看'), text('Can comment', '可评论'), text('Can edit', '可编辑'), text('File owner', '文件所有者')
      ],
      answer: 1,
      explain: text('Comment access lets the reader leave feedback on the document while the writers keep control of edits.', '评论权限允许读者留下意见，正文仍由撰稿人修改。')
    },
    {
      q: text('A draft link was forwarded outside the team. Which setting best limits who can open it from now on?', '草稿链接被转发到了团队之外。哪项设置最能限制之后谁可以打开草稿？'),
      options: [
        text('Rename the file “Private”', '给文件改名为“私人文件”'),
        text('Leave link access on and delete the original message', '保留链接访问权限，删除最初发送链接的消息'),
        text('Restrict access to named people and check the access list', '仅允许指定人员访问，并检查访问名单'),
        text('Ask everyone who has the link to switch to view access', '请所有知道链接的人改为查看权限')
      ],
      answer: 2,
      explain: text('Changing the actual access settings stops the old link from granting general access. Copies already made can still exist.', '要阻止他人通过旧链接获得访问权限，就要修改共享设置。别人此前保存的副本仍可能存在。')
    },
    {
      q: text('One confirmed edit gives an accessible entrance. Another gives an updated time. Both change the same sentence. What should the team do?', '两条已核实的修改改到了同一句话。一条补充了无障碍入口，另一条更新了时间。团队应该怎么做？'),
      options: [
        text('Keep only the later edit', '只保留较晚的修改'),
        text('Keep only the shorter edit', '只保留更短的修改'),
        text('Delete the sentence and leave a blank', '删掉这句话并留空'),
        text('Combine the confirmed entrance and time in the new text', '在新文本里写入已核实的入口和时间')
      ],
      answer: 3,
      explain: text('Merging both confirmed details gives visitors the information they need to plan the trip.', '合并两条已核实的信息，访客就能按正确的路线和时间安排行程。')
    },
    {
      q: text('An old version contains a missing paragraph. The current version also has useful new edits. What should you try first?', '旧版有一段丢失的文字，当前版本也有有用的新修改。应该先尝试什么？'),
      options: [
        text('Copy the missing paragraph into the current version', '把缺失的段落复制到当前版本'),
        text('Restore the entire old version and delete the current one', '恢复整份旧稿并删除当前版本'),
        text('Sync to another device and assume the paragraph will return', '同步到另一台设备，等这段文字自动回来'),
        text('Give all viewers edit access', '把所有查看者改为编辑者')
      ],
      answer: 0,
      explain: text('Copying the paragraph brings back the lost text and preserves the current version’s useful changes.', '只复制这一段，就能找回文字，同时保留当前版本中有用的修改。')
    },
    {
      q: text('A folder’s files sync to a second device. What could still help if an accidental deletion syncs to both devices?', '文件夹里的文件会同步到第二台设备。如果误删也同步到了两台设备，什么仍能帮你找回文件？'),
      options: [
        text('A shortcut to the same synced folder', '同一个同步文件夹的快捷方式'),
        text('A separate backup saved before the deletion', '误删前保存在独立位置的备份'),
        text('Another device connected to the same synced folder', '连接到同一同步文件夹的另一台设备'),
        text('A new name for the synced folder', '给同步文件夹换个名字')
      ],
      answer: 1,
      explain: text('Changes to the synced folder leave a separate backup intact. Check that the backup opens and includes the version you need.', '同步文件夹里的改动不会影响独立备份。要确认备份能打开，并且包含所需的版本。')
    },
    {
      q: text('A public guide uses a map image to show the only step-free entrance. What should the guide include?', '公开指南的地图标出了唯一没有台阶的入口。指南应补充什么？'),
      options: [
        text('Alt text that only says “image”', '只写“图片”的替代文字'),
        text('The image’s filename as its description', '用图片文件名作说明'),
        text('A text description that says where the step-free entrance is', '用文字说明无台阶入口的位置'),
        text('An instruction to zoom in until the entrance appears', '提示读者放大地图，直到看见这个入口')
      ],
      answer: 2,
      explain: text('Give readers the location in words so they can find the entrance without depending on the map image.', '用文字写清入口位置，即使读者看不到地图图片，也能找到入口。')
    },
    {
      q: text('You crop a photo licensed under CC BY 4.0 for a public guide. Which credit is appropriate?', '你裁剪了一张采用 CC BY 4.0 许可的照片，准备放入公开指南。怎样标注才合适？'),
      options: [
        text('“Photo from the internet”', '“图片来自网络”'),
        text('“Original image by our team”', '“本团队原创图片”'),
        text('A link to the photo with no license or change information', '只链接原图，不说明许可证或改动'),
        text('Credit the creator and source, link the license and say the photo was cropped', '注明作者和来源，链接许可证，并说明照片经过裁剪')
      ],
      answer: 3,
      explain: text('CC BY 4.0 requires appropriate credit, a license link and an indication of changes such as cropping.', 'CC BY 4.0 要求适当署名、提供许可链接，并注明裁剪等改动。')
    },
    {
      q: text('A guide needs a way for visitors to ask questions. Which detail exposes the least personal information?', '指南需要给访客留一个咨询渠道。哪一项最能减少个人信息的公开？'),
      options: [
        text('A volunteer’s home address', '志愿者的家庭住址'),
        text('The library’s public help desk contact', '图书馆公共服务台的联系方式'),
        text('The team’s private chat invitation', '小队私人聊天群的邀请链接'),
        text('A screenshot with volunteers’ contact details', '含有志愿者联系方式的截图')
      ],
      answer: 1,
      explain: text('The public help desk meets the visitor’s need without sharing a volunteer’s private details.', '公共服务台可以回答访客的问题，也无需公开志愿者的私人信息。')
    }
  ];

  const quizHost = $('#wc-quiz');
  const quizSize = quiz.length;
  Lab.quiz(quizHost, quiz, { count: quizSize, pool: quiz });
  // The shared quiz disables the picked button. Move focus where the reader can review the answer.
  const quizQuestion = $('.qtext', quizHost), quizFeedback = $('.feedback', quizHost);
  quizQuestion.tabIndex = quizFeedback.tabIndex = -1;
  quizFeedback.id = 'wc-quiz-feedback';
  $('.explain', quizHost).id = 'wc-quiz-explanation';
  quizFeedback.setAttribute('aria-describedby', 'wc-quiz-explanation');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt,.qnext')) {
      Lab.stopSpeech();
      (event.target.closest('.opt') ? quizFeedback : quizQuestion).focus();
    }
  });
  $('#wc-read-quiz').onclick = () => readBlocks(quizHost, '.qtext,.opts .opt,.feedback,.explain');

  const captions = {
    home: text('Genius Classroom home', '天才课堂首页'),
    nav: text('Lesson navigation', '课程导航'),
    voice: text('Read-aloud voice settings', '朗读声音设置'),
    standard: text('China’s compulsory education information technology standard, grades 7–9, Internet Applications and Innovation.', '对应课程标准：义务教育信息科技第四学段（7—9 年级）· 互联网应用与创新。')
  };
  const subject = window.LAB_CATALOG.find(entry => entry.id === 'cs');
  const topic = subject.all.find(entry => entry.id === 'web-collaboration');
  const safety = subject.topics.find(entry => entry.id === 'cs-safety');
  Lab.ready(() => {
    // Coming-soon entries are hidden from the public catalog navigation.
    if (Lab.topic) return;
    const crumb = $('.lab-nav .crumb');
    const title = document.createElement('span');
    title.className = 't';
    title.append('/ ', document.createElement('span'));
    crumb.append(title);
    const links = document.createElement('div');
    links.className = 'pn';
    links.innerHTML = '<a class="card prev"><small></small><b></b></a><a class="card next"><small></small><b></b></a>';
    $('.lab-footer').prepend(links);
  });

  function translateControls() {
    $$('[data-zh-alt]').forEach(img => {
      img.dataset.enAlt ??= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.zhAlt : img.dataset.enAlt;
    });
    $$('[data-zh-href]').forEach(link => {
      link.dataset.enHref ??= link.getAttribute('href');
      link.href = Lab.lang === 'zh' ? link.dataset.zhHref : link.dataset.enHref;
    });
    const nav = $('.lab-nav');
    nav.setAttribute('aria-label', L(captions.nav));
    for (const [selector, pair] of [['.home', captions.home], ['.crumb a', Lab.subject],
      ['.lab-voice', captions.voice], ['.lab-theme', Lab.UI.theme]]) {
      const control = $(selector, nav);
      if (!control) continue;
      control.setAttribute('aria-label', L(pair));
      control.title = L(pair);
    }
    $$('.lab-lang button').forEach(button => {
      button.lang = button.dataset.lang === 'zh' ? 'zh-Hans' : 'en';
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    put($('.lab-footer > p'), captions.standard);
    if (Lab.topic) return;
    document.title = L(topic) + ' · ' + L(Lab.UI.home);
    put($('.lab-nav .crumb .t span'), topic);
    const langQuery = Lab.lang === 'zh' ? '?lang=zh' : '';
    for (const [selector, href, label, target] of [
      ['.prev', 'cs-safety.html' + langQuery, Lab.UI.prev, safety],
      ['.next', '../index.html' + langQuery + '#cs', Lab.UI.all, subject]
    ]) {
      const link = $(selector, $('.lab-footer'));
      link.href = href;
      const labels = $$('small,b', link);
      put(labels[0], label);
      put(labels[1], target);
    }
  }
  Lab.onLang(() => {
    translateControls();
    render();
  });

  const pairs = list => list.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
  const translated = el => text(el.dataset.en ?? el.textContent.trim(), el.dataset.zh);
  // Register all text for the deterministic simulation, including controls and every result.
  Lab.readAll(() => {
    const content = $$('[data-zh]', document.body).filter(el => !el.closest('.lab-vpanel')).map(translated);
    const hero = text('Collaborate online without losing work', '网络协作：共享、版本与备份');
    const count = words.checks.length;
    const scores = Array.from({ length: count + 1 }, (_, n) => scoreText(n, count));
    const subtotals = Array.from({ length: 4 }, (_, n) => [sharingScore(n), recoveryScore(n)]).flat();
    const copy = Object.values(words).filter(value => !Array.isArray(value));
    const alt = $('#wc-photo');
    return [...Lab.blockTexts(document.body), ...pairs([...content, hero, text(alt.dataset.enAlt, alt.dataset.zhAlt), ...copy,
      ...words.versions, ...words.checks.flat(), ...scores, ...subtotals, ...Object.values(captions),
      topic, subject, safety, Lab.UI.prev, Lab.UI.all, Lab.UI.theme,
      text('EN', '中文'), text('Show pinyin', '显示难字拼音'), text('Hide pinyin', '隐藏难字拼音')])];
  });
  if (Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => {
      const format = (pair, values) => text(
        pair.en.replace(/\{(\w+)\}/g, (_, key) => values[key]),
        pair.zh.replace(/\{(\w+)\}/g, (_, key) => values[key])
      );
      const feedback = [Lab.UI.right, ...quiz.map(question => {
        const answer = question.options[question.answer];
        return text(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
      })];
      const spokenFeedback = feedback.map(pair => text(pair.en.replace(/^\S+\s+/, ''), pair.zh.replace(/^\S+\s+/, '')));
      const quizCopy = quiz.flatMap(question => [question.q, ...question.options, question.explain]);
      return pairs([...quizCopy, ...feedback, ...spokenFeedback, Lab.UI.nextQ, Lab.UI.again,
        ...Array.from({ length: quizSize }, (_, i) => format(Lab.UI.q, { n: i + 1, t: quizSize })),
        ...Array.from({ length: quizSize + 1 }, (_, s) => format(Lab.UI.done, { s, t: quizSize }))]);
    });
  }
})();
