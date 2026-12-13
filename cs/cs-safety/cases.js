(() => {
  const { $, $$, l, o, esc, register, options } = Safety;
  const H = (en, zh, warning, whyEn, whyZh) => ({
    text:o(en, zh), warning:Boolean(warning), note:whyEn ? o(whyEn, whyZh) : null
  });

  const MSGS = [
   { ty:'email', phish:1, head:o('📧 Email · Inbox','📧 电子邮件 · 收件箱'), rows:[
     { k:o('From','发件人'), s:[H('Blockverse Security <security@blockverse-alert.example>','Blockverse 安全中心 <security@blockverse-alert.example>',1,'The sender uses blockverse-alert.example. The game uses blockverse.example in this demo.','示例中，发件人用 blockverse-alert.example，游戏用 blockverse.example。')] },
     { k:o('Subject','主题'), s:[H('URGENT!!! Your account will be DELETED in 1 hour','紧急！！！你的账号将在 1 小时后被删除',1,'Urgency and threats rush you so you don’t stop to think.','制造紧迫感和威胁，催你来不及思考。')] },
     { k:null, s:[H('Dear user,','亲爱的用户：',1,'A vague greeting is a weak clue. Compare it with the sender and the request.','称呼模糊只是弱线索。也要核对发件人和对方提出的要求。'), H(' We noticed unusual activity on your account.',' 我们发现你的账号有异常活动。',0), H(' Reply with your password and birthday to keep your items.',' 请回复你的密码和生日，以保住你的道具。',1,'No real company ever asks for your password by email or chat.','正规公司绝不会通过邮件或聊天索要你的密码。')] },
     { k:null, s:[H('[ Verify my account ]','[ 验证我的账号 ]',1,'The link’s label says “verify”. Its destination is verify-login.example, a different domain.','按钮写着“验证”，指向的却是另一个域名 verify-login.example。'), H(' Thanks, the Blockverse Team',' 谢谢！Blockverse 团队',0)] } ] },
   { ty:'sms', phish:1, head:o('💬 Text message','💬 短信'), rows:[
     { k:o('From','来自'), s:[H('+1 202-555-0142','+1 202-555-0142',1,'An unfamiliar number gives you a reason to verify the sender independently.','号码陌生，可以通过熟悉的渠道核实发件人。')] },
     { k:null, bub:1, s:[H('PackGo: your parcel is on hold.','PackGo 快递：你的包裹被扣留了。',1,'An unexpected delivery notice is a reason to check your order history.','收到意外的快递通知，可以打开购物应用核对订单。'), H(' Pay a $1.99 redelivery fee within 12 hours',' 请在 12 小时内支付 1.99 美元的重新派送费',1,'The sender uses a small fee to get your card number and a deadline to rush you.','对方用小额费用骗你输入银行卡号，还设了付款期限催你。'), H(' at packgo-fee.example/pay',' 网址：packgo-fee.example/pay',1,'A strange web address, not the delivery company’s own site.','奇怪的网址，不是快递公司自己的网站。'), H(' Reply STOP to opt out.',' 回复 STOP 退订。',0)] } ] },
   { ty:'email', phish:0, head:o('📧 Email · Inbox','📧 电子邮件 · 收件箱'), rows:[
     { k:o('From','发件人'), s:[H('Ms. Rivera (Science) <a.rivera@maplegrove-ms.example>','里维拉老师（科学课）<a.rivera@maplegrove-ms.example>',0,'Your teacher’s usual school address.','这是老师平时用的学校邮箱。')] },
     { k:o('Subject','主题'), s:[H('Field trip form due Friday','郊游回执周五交',0)] },
     { k:null, s:[H('Hi class,','同学们好：',0), H(' please bring the signed paper form to class on Friday.',' 请在周五把家长签好字的纸质回执带到课堂上。',0), H(' No need to reply or click anything.',' 不需要回复，也不用点击任何东西。',0,'It asks for nothing secret and has no links.','它没有索要任何秘密，也没有链接。'), H(' See you in the lab! — Ms. Rivera',' 实验室见！——里维拉老师',0)] } ] },
   { ty:'web', phish:1, head:o('🌐 Web page','🌐 网页'), rows:[
     { k:null, s:[H('https://pixelpaIs-login.example','https://pixelpaIs-login.example',1,'The name replaces lowercase l with capital I and adds “-login”. HTTPS can still encrypt this imitation site.','域名用大写 I 替换小写 l，还加了“-login”。仿冒网站也可以使用 HTTPS。')], addr:1 },
     { k:null, s:[H('Log in to PixelPals','登录 PixelPals',0), H('  🎁 Claim 10,000 FREE gems — today only!','  🎁 今天限时领取 10000 颗免费宝石！',1,'An offer of 10,000 free gems is unusual. “Today only” pressures you to click.','免费送 10000 颗宝石的承诺不寻常，“今天限时”是在催你点击。')] },
     { k:o('Field','输入框'), s:[H('Username','用户名',0), H('  ·  Password','  ·  密码',0,'A login page usually asks for a password. Check the domain to make sure you are on the site you meant to visit.','登录页通常会要求输入密码。先检查域名，确认是你要访问的网站。'), H('  ·  Parent’s credit card number (for verification)','  ·  家长的信用卡号（用于验证）',1,'A game never needs a card number to give you free stuff.','游戏送免费道具，根本不需要信用卡号。')] } ] },
   { ty:'chat', phish:1, head:o('🎮 Game chat · new message','🎮 游戏聊天 · 新消息'), rows:[
     { k:o('From','来自'), s:[H('mod_0fficial_99 (account created today)','mod_0fficial_99（今天刚注册的账号）',1,'A zero instead of an O in “official”, and a brand-new account.','“official”里的 O 换成了数字 0，而且是新注册的账号。')] },
     { k:null, bub:1, s:[H('Hi! I’m a Blockverse moderator 👋','嗨！我是 Blockverse 的管理员 👋',0,'Anyone can claim to be a moderator — check the other clues.','谁都可以自称管理员——看看其他线索。'), H(' Send me your login so I can give you free admin powers.',' 把你的账号密码发给我，我送你免费的管理员权限。',1,'Real moderators never need your password. “Free powers” is bait.','真正的管理员从不需要你的密码。“免费权限”是诱饵。'), H(' Don’t tell your parents — it’s a secret surprise 🤫',' 别告诉你爸妈哦，这是个秘密惊喜 🤫',1,'Being asked to keep secrets from your parents is a big warning sign. Tell a trusted adult.','要你对父母保密，是一个很严重的危险信号。告诉信任的大人。')] } ] },
   { ty:'app', phish:0, head:o('🔔 Notification from the Blockverse app','🔔 Blockverse 应用通知'), rows:[
     { k:null, s:[H('New sign-in to your account from a Windows PC near Atlanta, GA.','你的账号在美国佐治亚州亚特兰大附近的一台 Windows 电脑上登录。',0), H(' Check this from your usual app.',' 请从常用应用查看登录记录。',0)] },
     { k:null, s:[H('If not, open the app and change your password in Settings.','如果不是，请打开应用，在“设置”里修改密码。',0,'Good sign: it tells you to go to the app yourself instead of clicking a link.','好迹象：它让你自己打开应用，而不是点链接。'), H('  (no links, no attachments)','  （没有链接，没有附件）',0)] } ] },
   { ty:'email', phish:1, head:o('📧 Email · Inbox','📧 电子邮件 · 收件箱'), rows:[
     { k:o('From','发件人'), s:[H('Prize Team <winner@giveaway-prizes.example>','大奖团队 <winner@giveaway-prizes.example>',1,'A sender you’ve never heard of.','你从没听说过的发件人。')] },
     { k:o('Subject','主题'), s:[H('Congratulation! You has won a new phone!!!','恭喜！你中了一部新手机！！！',1,'Spelling and grammar mistakes are common in scams (in English: “Congratulation”, “You has”).','骗局里常有拼写和语法错误（英文原文写成了 “Congratulation”“You has”）。')] },
     { k:null, s:[H('You were randomly chosen from millions of users.','你是从数百万用户中随机抽中的。',1,'A surprise prize is a reason to verify the contest independently.','突然收到中奖通知，先从熟悉的渠道核实活动。'), H(' Open the attached file to claim your prize:',' 打开附件领取奖品：',0)] },
     { k:o('Attachment','附件'), s:[H('📎 Prize_Claim.exe','📎 Prize_Claim.exe',1,'An .exe file is a program — opening it could install malware (恶意软件).','.exe 文件是一个程序——打开它可能会安装恶意软件。')] } ] }
  ];

  const inbox = $('#phMock');
  const notes = $('#phFbk');
  const caseSlider = $('#phCase');
  const kinds = [
    o('Fictional routine message. Verify through the channel you already know.', '虚构的普通通知。请用自己熟悉的渠道核实。'),
    o('Fictional phishing example. The numbered clues show how it tries to gain your trust.', '虚构的网络钓鱼示例。编号指出它试图骗取信任的地方。')
  ];
  const clueType = [o('Context', '背景'), o('Warning sign', '危险信号')];
  let selectedClue = 0;

  function inspectClue(index) {
    selectedClue = index;
    const messageIndex = Number(caseSlider.value) - 1;
    $$('[data-clue]', inbox.children[messageIndex]).forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.clue) === index));
    });
    [...notes.children[messageIndex].children].forEach((row, i) => row.classList.toggle('current', i === index));
  }

  function showMessage() {
    const index = Number(caseSlider.value) - 1;
    const message = MSGS[index];
    [inbox, notes].forEach(deck => {
      [...deck.children].forEach((card, i) => {
        card.inert = i !== index;
        card.setAttribute('aria-hidden', String(card.inert));
      });
    });
    $('#phNum').textContent = `${index + 1} / ${MSGS.length}`;
    $('#phKind').textContent = l(kinds[message.phish]);
    caseSlider.setAttribute('aria-valuetext', `${index + 1} / ${MSGS.length} · ${l(message.head)}`);
    inspectClue(selectedClue);
  }

  function renderInbox() {
    const entries = MSGS.map((message, index) => {
      const clues = [];
      const renderSegment = segment => {
        const label = esc(l(segment.text));
        if (!segment.note) return label;
        const number = clues.push(segment);
        return ` <button type="button" data-clue="${number - 1}" aria-describedby="phNote-${index}-${number}">
          <span class="clue-index">${number}</span>${label.trim()}</button> `;
      };
      const mock = `<div class="mock"><header>${esc(l(message.head))}</header>${message.rows.map(row =>
        `<div class="row">${row.k ? `<span class="k">${esc(l(row.k))}</span>` : ''}${row.s.map(renderSegment).join('')}</div>`).join('')}</div>`;
      const annotations = `<dl>${clues.map((segment, i) => {
        const prefix = esc(l(clueType[Number(segment.warning)]));
        return `<div><dt>${i + 1}. ${prefix} · ${esc(l(segment.text).trim())}</dt>
          <dd id="phNote-${index}-${i + 1}">${esc(l(segment.note))}</dd></div>`;
      }).join('')}</dl>`;
      return { mock, annotations };
    });
    inbox.innerHTML = entries.map(entry => entry.mock).join('');
    notes.innerHTML = entries.map(entry => entry.annotations).join('');
    showMessage();
  }

  caseSlider.oninput = () => { selectedClue = 0; showMessage(); };
  inbox.addEventListener('click', event => {
    const clue = event.target.closest('[data-clue]');
    if (!clue) return;
    inspectClue(Number(clue.dataset.clue));
    const note = document.getElementById(clue.getAttribute('aria-describedby'));
    note.scrollIntoView({ block:'nearest', behavior:'instant' });
  });
  Lab.onLang(renderInbox);
  register([...kinds, ...MSGS.flatMap(message => {
    let index = 0;
    return [message.head, ...message.rows.flatMap(row => row.s.flatMap(segment => {
      if (!segment.note) return [segment.text];
      index++;
      const type = clueType[Number(segment.warning)];
      return [segment.note, o(`${index}. ${type.en} · ${segment.text.en.trim()}`,
        `${index}. ${type.zh} · ${segment.text.zh.trim()}`)];
    }))];
  })]);

  const SC = [
   { q:o('A selfie shows your school hoodie and the number on your front door.','这张自拍照拍进了校服卫衣和家门口的门牌号。'),
     opts:[ { t:o('Post it publicly with the location tag on','公开发布，并打开定位标签'), p:-25, k:0, fp:o('Selfie: school name + house number + location','自拍：校名 + 门牌号 + 位置') },
            { t:o('Crop out the house number and logo, turn location off, share with friends only','裁掉门牌号和校徽，关闭定位，只给好友看'), p:10, k:5, fp:o('Selfie (no location, friends only)','自拍（无定位，仅好友可见）') },
            { t:o('Keep it for yourself','留着自己看'), p:5, k:0 } ],
     note:o('A photo can show where you live and go to school. Many phones also hide the GPS location inside the photo file (its metadata). Strangers can piece clues together.','一张照片就可能暴露你住在哪里、在哪上学。很多手机还会把 GPS 位置藏在照片文件里（元数据）。陌生人可以把这些线索拼起来。') },
   { q:o('A free flashlight app asks for access to your contacts, location and microphone.','一个免费手电筒应用要求访问你的通讯录、位置和麦克风。'),
     opts:[ { t:o('Allow everything — it’s free!','全部允许——反正免费！'), p:-20, k:0 }, { t:o('Deny — a flashlight only needs the light. Ask a parent about a better app','拒绝——手电筒只需要闪光灯。问问家长有没有更好的应用'), p:15, k:0 }, { t:o('Allow just location','只允许位置'), p:-5, k:0 } ],
     note:o('Check why an app asks for access. Some apps collect data for advertising.','先看应用为什么要这些权限。有些应用会收集数据用于广告。') },
   { q:o('Someone friendly you’ve gamed with for weeks asks for a photo of you and which school you go to.','一个和你一起玩了几周游戏、很友好的网友，想要你的照片，还问你在哪所学校。'),
     opts:[ { t:o('Send them — they’re basically a friend','发给他——反正算是朋友了'), p:-30, k:0, fp:o('Photo + school sent to an online stranger','照片 + 学校发给了网友') }, { t:o('Say no, stop chatting, block and report, and tell a trusted adult','拒绝，停止聊天，拉黑并举报，告诉信任的大人'), p:20, k:5 }, { t:o('Tell them your city but not your school','告诉他城市，但不说学校'), p:-10, k:0, fp:o('City told to an online stranger','把城市告诉了网友') } ],
     note:o('You can’t see who is really behind a screen name. Adults who try to get photos or meet-ups from kids often start by being very friendly. Tell a trusted adult if a request feels uncomfortable.','网名背后的人可能和你想的不一样。遇到让你不舒服的请求，可以告诉信任的大人。') },
   { q:o('Your group chat is laughing at a classmate’s video and wants you to add a 😂.','群聊里大家在嘲笑一个同学的视频，还叫你也发个 😂。'),
     opts:[ { t:o('Add the 😂 — everyone else did','发个 😂——大家都发了'), p:0, k:-25, fp:o('😂 on a post mocking a classmate','在嘲笑同学的帖子下发了 😂') }, { t:o('Stay quiet and scroll on','不说话，继续刷'), p:0, k:-5 }, { t:o('Don’t join in, send the classmate something kind, and tell an adult or report it','不参与，私下给那位同学发句暖心的话，并告诉大人或举报'), p:0, k:20 } ],
     note:o('Joining in, even with one emoji, makes cyberbullying (网络欺凌) bigger. If you see this happening, you can send a private message to support the classmate being mocked.','哪怕只发一个表情，也会让网络欺凌（cyberbullying）变得更严重。看到这类消息时，可以私下发消息安慰被嘲笑的同学。') },
   { q:o('Someone posts a mean comment about you.','有人发了一条针对你的恶意评论。'),
     opts:[ { t:o('Write something even meaner back','回一条更狠的'), p:0, k:-20, fp:o('Angry comeback in a public thread','在公开讨论里回骂') }, { t:o('Don’t reply. Screenshot it, block, report, and tell a trusted adult','不回复。截图保存证据，拉黑、举报，并告诉信任的大人'), p:5, k:15 }, { t:o('Delete all your accounts forever','永远注销所有账号'), p:0, k:-5 } ],
     note:o('Fighting back usually makes it worse. Saving evidence and reporting gets help. You can keep using the internet and ask a trusted adult for help.','回击通常会让事情更糟。保存证据并举报，才能得到帮助。你可以继续上网，也可以请信任的大人帮忙。') },
   { q:o('Your best friend asks for your game password “just to help you level up”.','你最好的朋友想要你的游戏密码，说“只是帮你升级”。'),
     opts:[ { t:o('Share it — they’re your best friend','给他——他是我最好的朋友'), p:-20, k:0 }, { t:o('Say no kindly and keep the password private','友好地拒绝，密码自己保管'), p:15, k:5 }, { t:o('Share it and change it later','先给他，以后再改'), p:-10, k:0 } ],
     note:o('Even a close friend can make a mistake or pass on the password by accident. Someone who knows the password may be able to sign in to your account.','即使是好朋友，也可能误操作，或者不小心把密码告诉别人。知道密码的人就可能登录你的账号。') },
   { q:o('A fun quiz says “Find your superhero name!” — just enter your first pet’s name and the street you live on.','一个有趣的小测试：“测测你的超级英雄名字！”——只要输入你第一只宠物的名字和你住的街道。'),
     opts:[ { t:o('Fill it in and share your result','填好并分享结果'), p:-15, k:0, fp:o('Pet name + street posted in a quiz','在小测试里公开了宠物名 + 街道') }, { t:o('Skip it — those are common security-question answers','跳过——这些常是账号“安全问题”的答案'), p:10, k:0 }, { t:o('Play with made-up answers','用编造的答案玩'), p:5, k:0 } ],
     note:o('“What was your first pet’s name?” is a classic password-reset question. Quizzes like this can collect the answers.','“你的第一只宠物叫什么？”是常见的找回密码问题。这类小测试可能正是在收集答案。') },
   { q:o('It’s 11:30 pm on a school night. Friends invite you to “one more game”.','上学日的晚上 11:30，朋友们叫你“再来一局”。'),
     opts:[ { t:o('Play until 2 am','玩到凌晨 2 点'), p:0, k:-20 }, { t:o('Say goodnight — the phone charges outside your bedroom','说晚安——手机放在卧室外充电'), p:0, k:15 }, { t:o('Just 10 more minutes in bed with the screen','躺在床上再玩 10 分钟'), p:0, k:-5 } ],
     note:o('Staying up for a game can cut into sleep. Set a time to say goodnight.','熬夜玩游戏会占用睡眠时间。可以提前和朋友约好下线时间。') }
  ];

  const scenario = $('#scSelect');
  const actions = $('#scOpts');
  const guided = [1, 1, 1, 2, 1, 1, 1, 1];
  const footprintPrefix = o('Footprint in this scene', '本场景留下的足迹');
  const noPost = o('Nothing from this action was posted or sent.', '这个做法没有发布或发送内容。');
  const visited = new Set();
  const complete = o('★ All eight scenes explored.', '★ 已浏览全部八个场景。');
  let actionIndex = guided[0];

  function sceneFootprint(action) {
    return action.fp ? o(`${footprintPrefix.en}: ${action.fp.en}`, `${footprintPrefix.zh}：${action.fp.zh}`) : noPost;
  }

  function updateAction() {
    const scene = SC[Number(scenario.value) - 1];
    const action = scene.opts[actionIndex];
    const [privacy, kindness] = [50 + action.p, 50 + action.k];
    $('#mPriv').style.width = `${privacy}%`;
    $('#mKind').style.width = `${kindness}%`;
    $('#privacyValue').textContent = `${privacy} / 100`;
    $('#kindnessValue').textContent = `${kindness} / 100`;
    $('#fp').textContent = l(sceneFootprint(action));
    $$('button', actions).forEach((button, i) => button.setAttribute('aria-pressed', String(i === actionIndex)));
  }

  function renderScene() {
    const i = Number(scenario.value) - 1;
    const scene = SC[i];
    visited.add(i);
    $('#scNum').textContent = `${i + 1} / ${SC.length}`;
    scenario.setAttribute('aria-valuetext', `${i + 1} / ${SC.length} · ${l(scene.q)}`);
    $('#scQ').textContent = l(scene.q);
    actions.innerHTML = scene.opts.map((action, j) =>
      `<button type="button" class="btn ghost" data-action="${j}">${esc(l(action.t))}</button>`).join('');
    $('#scNote').textContent = l(scene.note);
    $('#scComplete').textContent = visited.size === SC.length ? l(complete) : '';
    updateAction();
  }

  actions.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    actionIndex = Number(button.dataset.action);
    updateAction();
  });
  scenario.oninput = () => { actionIndex = guided[Number(scenario.value) - 1]; renderScene(); };
  Lab.onLang(renderScene);
  register([complete, ...SC.flatMap(scene => [scene.q, scene.note,
    ...scene.opts.flatMap(action => [action.t, sceneFootprint(action)])])]);

})();
