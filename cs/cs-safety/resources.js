(() => {
  const { $, $$, l, o, esc, register } = Safety;
  const QUIZ = [
   {q:o('Which password is strongest?','下面哪个密码最强？'), options:[o('purple tiger eats cold pizza','purple tiger eats cold pizza'),o('Fz9!q','Fz9!q'),o('password1','password1'),o('12345678','12345678')], answer:0, explain:o('Long passphrases work best when their words are randomly drawn. Use a different password for each account.','口令短语里的单词最好随机抽取。每个账号都要用不同的密码。')},
   {q:o('What is phishing?','什么是网络钓鱼？'), options:[o('A fake message that tricks you into giving away passwords or money','用假信息骗你交出密码或钱财'),o('A way to speed up Wi-Fi','一种让 Wi-Fi 变快的方法'),o('A type of computer virus that only attacks fish games','一种只攻击钓鱼游戏的病毒'),o('Backing up your files','备份你的文件')], answer:0},
   {q:o('Which is a red flag in a message?','下列哪一项是信息中的危险信号？'), options:[o('“Act now or your account will be deleted!”','“立即行动，否则你的账号将被删除！”'),o('Your teacher’s usual school address','老师平时用的学校邮箱'),o('No links or attachments','没有链接和附件'),o('It uses your real username','用了你真实的用户名')], answer:0},
   {q:o('Two-factor authentication means…','双重验证是指'), options:[o('a password plus a second proof, like a code on your phone','密码加上第二种证明，比如手机上的验证码'),o('typing your password twice','把密码输入两遍'),o('using two different browsers','用两个不同的浏览器'),o('having two accounts','拥有两个账号')], answer:0},
   {q:o('Each extra bit of entropy makes a password…','密码的熵每增加 1 比特，'), options:[o('twice as hard to guess','猜中的难度翻一倍'),o('one character shorter','少一个字符'),o('easier to remember','更容易记住'),o('1% harder to guess','难度增加 1%')], answer:0},
   {q:o('What does the padlock / “https” in the address bar tell you?','地址栏里的小锁 / “https”说明什么？'), options:[o('Data between you and the site is encrypted — but the site could still be fake','你和网站之间的数据是加密的——但网站本身仍可能是假的'),o('The site is 100% honest','这个网站百分之百可靠'),o('The site is free','这个网站免费'),o('The site has no ads','这个网站没有广告')], answer:0, explain:o('Scam sites can have https too. Check the exact web address.','骗子网站也可能有 https。要仔细核对网址。')},
   {q:o('Someone is bullying you online. What should you do first?','有人在网上欺负你。你首先应该'), options:[o('Don’t reply; screenshot, block, report and tell a trusted adult','不回复；截图、拉黑、举报，并告诉信任的大人'),o('Reply with something meaner','回一句更狠的'),o('Share their address','公开对方的住址'),o('Keep it a secret','藏在心里不说')], answer:0},
   {q:o('Why is a “digital footprint” hard to erase?','为什么“数字足迹”很难抹去？'), options:[o('Posts can be screenshotted, shared and saved by others','帖子会被别人截图、转发和保存'),o('The internet turns off at night','互联网晚上会关闭'),o('Only parents can see posts','只有家长能看到帖子'),o('Posts delete themselves after a day','帖子一天后会自动删除')], answer:0},
   {q:o('A flashlight app asks for your contacts and microphone. The best move:','一个手电筒应用要求访问通讯录和麦克风，最好的做法是'), options:[o('Deny — it doesn’t need them','拒绝——它根本不需要这些权限'),o('Allow all to make it work better','全部允许，让它更好用'),o('Give it your password too','顺便把密码也给它'),o('Turn off your phone forever','永远关机')], answer:0},
   {q:o('An email attachment called “Prize_Claim.exe” is dangerous because…','名为“Prize_Claim.exe”的邮件附件很危险，因为'), options:[o('.exe files are programs that can install malware','.exe 文件是程序，可能安装恶意软件'),o('it is too small','它太小了'),o('pictures can’t be opened','图片打不开'),o('it uses capital letters','它用了大写字母')], answer:0},
   {q:o('Chart reading: which type of complaint did the FBI’s IC3 receive most in 2023?','读图：2023年，FBI 互联网犯罪投诉中心收到最多的是哪一类投诉？'), options:[o('Phishing / spoofing — about 1 in 3 complaints','网络钓鱼/仿冒——约占三分之一'),o('Extortion','勒索'),o('Personal data breach','个人数据泄露'),o('Non-payment / non-delivery','未付款/未发货')], answer:0},
   {q:o('China’s Law on the Protection of Minors requires online games to…','中国《未成年人保护法》要求网络游戏'), options:[o('limit how long minors can play (anti-addiction)','限制未成年人的游戏时长（防沉迷）'),o('give minors free items','给未成年人送免费道具'),o('ban all games','禁止所有游戏'),o('share players’ addresses','公开玩家住址')], answer:0, explain:o('Chapter 5 “Online protection” also covers personal information and cyberbullying.','第五章“网络保护”还涉及个人信息保护和网络欺凌。')}
  ];
  const SORT = {
    bins:[{id:'ok',en:'Usually fine to share',zh:'一般可以分享'},{id:'ask',en:'Ask a trusted adult first',zh:'先问信任的大人'},{id:'no',en:'Keep private',zh:'必须保密'}],
    items:[
      {en:'Your favourite book',zh:'你最喜欢的书',bin:'ok'},{en:'A drawing of a dragon you made',zh:'你画的一条龙',bin:'ok'},{en:'Your opinion of a movie',zh:'你对一部电影的看法',bin:'ok'},
      {en:'Signing up for a new app',zh:'注册一个新应用',bin:'ask'},{en:'Posting a photo of your face',zh:'发布自己的正脸照片',bin:'ask'},{en:'Video-chatting with someone you met online',zh:'和网上认识的人视频聊天',bin:'ask'},{en:'Buying something in a game',zh:'在游戏里买东西',bin:'ask'},
      {en:'Your password',zh:'你的密码',bin:'no'},{en:'Your home address',zh:'你家的住址',bin:'no'},{en:'Your phone number',zh:'你的电话号码',bin:'no'},{en:'Your live location',zh:'你的实时位置',bin:'no'},{en:'Answers to security questions (first pet, street)',zh:'安全问题的答案（第一只宠物、街道）',bin:'no'}
    ]
  };
  const LINKS = [
    { u:'https://beinternetawesome.withgoogle.com/en_us/interland', s:'Google · Be Internet Awesome', t:o('Interland','网络世界“Interland”'), d:o('A free browser game: build a password tower, dodge phishers on Reality River and beat the cyberbully.','免费网页游戏：搭建密码高塔、在“真相之河”上躲开钓鱼者、打败网络恶霸。') },
    { u:'https://www.commonsense.org/education/digital-citizenship', s:'Common Sense Education', t:o('Digital Citizenship lessons','数字公民课程'), d:o('Short lessons and videos on privacy, media balance, cyberbullying and news you can trust.','关于隐私、合理用屏、网络欺凌和可信新闻的短课程与视频。') },
    { u:'https://www.khanacademy.org/computing/computers-and-internet/xcae6f4a7ff015e7d:online-data-security', s:'Khan Academy', t:o('Online data security','在线数据安全'), d:o('Lessons cover how passwords can be guessed, how to spot phishing messages and how encryption protects data. Practice questions are included.','课程讲解密码为什么会被猜中、怎样识别钓鱼消息，以及加密怎样保护数据。配有练习题。') },
    { u:'https://www.missingkids.org/netsmartz', s:'NetSmartz (NCMEC)', t:o('NetSmartz','NetSmartz 网络安全'), d:o('Videos and activities about online friends, sharing photos and what to do if something feels wrong.','关于网友、分享照片，以及感觉不对劲时该怎么办的视频和活动。') },
    { u:'https://beinternetawesome.withgoogle.com/en_us', s:'Google', t:o('Be Internet Awesome','做网络达人'), d:o('The five rules: be Internet Smart, Alert, Strong, Kind and Brave — with family guides.','五条守则：聪明、警觉、坚强、友善、勇敢——附家庭指南。') },
    { u:'https://www.cyber.org/', s:'CYBER.ORG', t:o('CYBER.ORG','CYBER.ORG 网络安全教育'), d:o('Free cybersecurity activities and career ideas for K-12 students.','面向中小学生的免费网络安全活动和职业介绍。') }
  ];
  const PHOTOS = [
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Example_phishing_email.svg/960px-Example_phishing_email.svg.png', en:'This fictional phishing email pressures the recipient to click a link.', zh:'这封虚构的钓鱼邮件催促收件人点击链接。', kind:o('Example','示例'), credit:'Isochrone, Wikimedia Foundation, Philip Metschan', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:Example_phishing_email.svg' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/U2F_Hardware_Authentication_Security_Keys_%28Yubico_Yubikey_4_and_Feitian_MultiPass_FIDO%29_%2842286852310%29.jpg/960px-U2F_Hardware_Authentication_Security_Keys_%28Yubico_Yubikey_4_and_Feitian_MultiPass_FIDO%29_%2842286852310%29.jpg', en:'Hardware security keys: plug one in (or tap it) as the second factor when you log in. A thief with only your password can’t get past it.', zh:'硬件安全密钥：登录时插上（或轻触）它，作为第二重验证。小偷只有你的密码也进不去。', kind:o('Security key','安全密钥'), credit:'Tony Webster from Minneapolis, Minnesota, United States', license:'CC BY 2.0', page:'https://commons.wikimedia.org/wiki/File:U2F_Hardware_Authentication_Security_Keys_(Yubico_Yubikey_4_and_Feitian_MultiPass_FIDO)_(42286852310).jpg' },
    { src:'https://upload.wikimedia.org/wikipedia/commons/2/2e/CAPTCHA_test.png', en:'A CAPTCHA on Wikipedia’s sign-up page: people can read the wavy letters, but simple bots have trouble with them. The test helps stop programs from creating fake accounts in bulk.', zh:'维基百科注册页面上的验证码（CAPTCHA）：真人能认出这些扭曲的字母，简单的自动程序很难认出来。验证码可用来阻止程序批量注册假账号。', kind:o('Screenshot','截图'), credit:'Mover of molehills', license:'CC BY-SA 4.0', page:'https://commons.wikimedia.org/wiki/File:CAPTCHA_test.png' },
    { type:'youtube', yt:'AuYNXgO_f3Y', en:'The Internet: Cybersecurity & Crime. Watch for the clues that an email is trying to get you to share private information.', zh:'互联网：网络安全与网络犯罪。留意哪些线索表明一封邮件可能在套取你的个人信息。', kind:{en:'Video',zh:'视频'}, credit:'Code.org — CodeAI channel (YouTube)', license:'YouTube' },
    { type:'youtube', yt:'BX3y_an89PQ', en:'Tip 4: Avoid Scams. The video shows how to check an unexpected message before acting.', zh:'提示四：防范诈骗。视频示范如何在收到意外消息后先核实，再决定怎样处理。', kind:{en:'Video',zh:'视频'}, credit:'Google (YouTube)', license:'YouTube' },
  ];

  const gallery = $('#gallery');
  LabPhotos.render(gallery, PHOTOS, { fold:false });

  function prepareGallery() {
    $$('.lp-card', gallery).forEach((card, i) => {
      const item = PHOTOS[i];
      const caption = $('.lp-cap b', card);
      const paragraph = document.createElement('p');
      paragraph.textContent = caption.textContent;
      caption.replaceWith(paragraph);
      const credit = $('.lp-credit', card);
      credit.setAttribute('data-noread', '');
      const opener = document.createElement('button');
      opener.className = 'media-open';
      opener.type = 'button';
      opener.setAttribute('aria-label', `${l(o('Open media', '打开媒体'))} · ${l(item)}`);
      $('.lp-imgwrap', card).append(opener);
    });
  }

  const markLightboxCredit = () => $('.lp-view .cap small')?.setAttribute('data-noread', '');
  const lightboxContents = new MutationObserver(markLightboxCredit);
  let mediaTrigger = null;
  let lightbox = null;
  gallery.addEventListener('click', event => {
    const card = event.target.closest('.lp-card');
    if (card && !event.target.closest('a')) mediaTrigger = $('.media-open', card);
  });
  new MutationObserver(() => {
    const view = $('.lp-view');
    if (view && view !== lightbox) {
      view.setAttribute('role', 'dialog');
      view.setAttribute('aria-label', l(o('Media viewer', '媒体查看器')));
      markLightboxCredit();
      lightboxContents.observe(view, { childList:true });
      $('.x', view)?.focus();
    } else if (!view && lightbox) {
      lightboxContents.disconnect();
      mediaTrigger?.focus();
    }
    lightbox = view;
  }).observe(document.body, { childList:true });
  const galleryLanguage = new MutationObserver(prepareGallery);
  galleryLanguage.observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
  prepareGallery();

  function renderLinks() {
    $('#links').innerHTML = LINKS.map(link => `<a class="linkcard" href="${esc(link.u)}" target="_blank" rel="noopener">
      <b>${esc(l(link.t))}</b><p>${esc(l(link.d))}</p><small data-noread>${esc(link.s)} ↗</small></a>`).join('');
  }
  Lab.onLang(renderLinks);
  register([
    ...PHOTOS.map(item => o(item.en, item.zh)),
    ...LINKS.flatMap(link => [link.t, link.d]),
    ...SORT.bins, ...SORT.items
  ]);

  const quiz = $('#quiz');
  Lab.quiz(quiz, QUIZ, { count:QUIZ.length });
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) $('.qnext', quiz).focus();
    if (event.target.closest('.qnext')) $('.qtext', quiz).focus();
  });
  $('.qtext', quiz).tabIndex = -1;

  const sort = $('#sort');
  function labelSort() {
    $$('.pool .chip', sort).forEach(chip => {
      chip.tabIndex = 0;
      chip.setAttribute('role', 'button');
      chip.setAttribute('aria-pressed', String(chip.classList.contains('sel')));
    });
    $$('.bin .chip', sort).forEach(chip => {
      chip.removeAttribute('tabindex');
      chip.removeAttribute('role');
      chip.removeAttribute('aria-pressed');
    });
    $$('.bin', sort).forEach(bin => {
      let button = $('.sort-drop', bin);
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn ghost sort-drop';
        $('h4', bin).after(button);
      }
      button.textContent = l(o('Place here', '放在这里'));
      button.setAttribute('aria-label', `${l(o('Place in', '放入'))} ${l(SORT.bins.find(item => item.id === bin.dataset.bin))}`);
    });
    $('.result', sort).setAttribute('role', 'status');
  }
  Lab.sort(sort, SORT);
  labelSort();
  sort.addEventListener('keydown', event => {
    if (!event.target.matches('.pool .chip') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.target.click();
    if (event.target.classList.contains('sel')) $('.sort-drop', sort).focus();
  });
  sort.addEventListener('click', event => {
    labelSort();
    if (event.target.closest('.sort-drop')) {
      ($('.pool .chip', sort) || $('.sreset', sort)).focus();
    }
  });
  sort.addEventListener('drop', labelSort);
  Lab.onLang(labelSort);

  Lab.registerPool(() => $$('.teacher p[data-zh]').flatMap(paragraph =>
    ['en', 'zh'].flatMap(lang =>
      Lab.paragraphClips(paragraph.dataset[lang], lang).map(clip => [clip, lang]))));

  Lab.registerPool(() => {
    const panels = $$('.safety-section > details');
    const closed = panels.filter(panel => !panel.open);
    try {
      closed.forEach(panel => { panel.open = true; });
      return panels.flatMap(panel => Lab.blockTexts(panel));
    } finally { closed.forEach(panel => { panel.open = false; }); }
  });

})();
