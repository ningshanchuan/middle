(() => {
  'use strict';

  const authoredTexts = [];
  const t = (en, zh) => {
    authoredTexts.push([en, 'en'], [zh, 'zh']);
    return { en, zh };
  };
  const L = text => Lab.L(text);
  const byId = id => document.getElementById(id);
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  const routes = [
    { title: t('School staff', '学校工作人员'),
      detail: t('A trusted staff member, counselor, or the school’s bullying contact.', '可信任的学校工作人员、心理辅导老师或学校公布的欺凌防治联系人。') },
    { title: t('Guardian or other trusted adult', '监护人或其他可信任的成年人'),
      detail: t('Someone who can sit with the student and help them act safely.', '能陪在学生身边，协助安全处理的人。') },
    { title: t('Local legal aid', '当地法律援助机构'),
      detail: t('A service that can explain legal options and who qualifies for help.', '可以说明法律途径，以及申请援助需要满足哪些条件。') }
  ];

  const cases = [
    {
      short: t('The lunch chat', '午餐群里的嘲笑'),
      topic: t('School bullying', '学生欺凌'),
      title: t('Classmates keep mocking Mei in the lunch chat', '午餐群里，同学接连嘲笑小梅'),
      story: t('On Monday and Wednesday, classmates posted mocking messages about Mei in a group chat. On Wednesday, two of them blocked her from sitting at the lunch table. Mei is with a friend now and wants help before lunch tomorrow.', '周一和周三，有同学在群聊里发消息嘲笑小梅。周三午餐时，其中两个人还拦着她，不让她在餐桌旁坐下。小梅现在和朋友在一起，想在明天午餐前得到帮助。'),
      cards: [
        [t('Dated chat messages', '带日期的聊天记录'), t('Two relevant messages with dates and sender names. Other messages are covered.', '保留两条相关消息的日期和发送者姓名，遮住无关消息。'), 'fact'],
        [t('A guess about the motive', '对动机的猜测'), t('“They must be jealous of Mei.” No one said this in the chat.', '“他们肯定是嫉妒小梅。”聊天里没有人这么说。'), 'guess'],
        [t('Mei’s account of lunch', '小梅对午餐经过的描述'), t('Mei says two classmates blocked her seat at Wednesday lunch. She asks for an adult nearby tomorrow.', '小梅说，周三午餐时两名同学拦着她，不让她坐下。她希望明天午餐时有老师在附近。'), 'fact'],
        [t('The entire group chat export', '导出的整份群聊记录'), t('Includes unrelated conversations and other students’ phone numbers.', '包含无关的对话和其他同学的电话号码。'), 'private'],
        [t('The lunch menu', '午餐菜单'), t('A photo shows what the cafeteria served on Wednesday.', '这张照片拍下了食堂周三供应的菜品。'), 'irrelevant']
      ],
      route: [
        t('School staff can act before tomorrow’s lunch. Mei can ask who will be nearby to help and where she can go if it happens again.', '学校工作人员可以在明天午餐前采取措施。小梅可以问清到时谁会在附近帮忙，如果事情再次发生，可以去哪里求助。'),
        t('A trusted adult can support Mei and help her report it. Tell school staff too so they can act before lunch.', '可信任的成年人可以支持小梅，陪她向学校反映。也要让学校工作人员知道，以便午餐前采取保护措施。'),
        t('Legal aid can explain rights if the situation is unresolved. School staff are in a better position to help before tomorrow’s lunch.', '如果问题迟迟没有解决，可以咨询法律援助机构，了解相关权利。现在要赶在明天午餐前提供帮助，先联系学校更合适。')
      ],
      bestRoute: 0,
      missing: t('Include the dated chat messages and Mei’s account of Wednesday lunch. Together they show the online pattern, what happened in person, and what help she needs.', '把带日期的消息和小梅对周三午餐经过的描述都放进去。两条线索合在一起，能说明网上接连发生了什么、线下发生了什么，以及她需要什么帮助。'),
      complete: t('The dated messages show a pattern. Mei’s account adds the link to lunch and the protection she is asking for.', '带日期的消息记录了接连发生的嘲笑。小梅的描述补充了午餐时的情况，也说明了她希望得到怎样的保护。'),
      update: t('Later, Mei tells a school counselor. The counselor receives the report, but the same students block her again the next day. Mei is now with a trusted adult. What could they do?', '后来，小梅向学校辅导老师反映了情况。老师收到了报告，但第二天，那几名同学又拦着她。小梅现在和一位可信任的成年人在一起。他们可以怎么做？'),
      choices: [
        [t('Post the report in the lunch chat.', '把报告发到午餐群里。'), t('A public post can expose private details and make things worse. Take the new facts to a responsible adult at the school.', '在群里公开报告可能泄露隐私，也可能让事态升级。把新情况告诉学校里能负责处理的成年人。')],
        [t('Tell the counselor about the new incident. Ask for a safety plan and a time to check back.', '把再次发生的事告诉辅导老师，问清保护措施和下次联系时间。'), t('Following up gives the school a new fact to act on. Ask who will help at lunch and when Mei can check back. A trusted adult can help contact a school leader if the response stalls.', '把新情况告诉学校，学校就能据此采取措施。问清午餐时谁会来帮忙、什么时候可以再联系。如果问题迟迟没有得到处理，可以请可信任的成年人帮忙联系学校负责人。')],
        [t('Ask Mei to face the group alone.', '让小梅独自去找那几名同学理论。'), t('Mei can ask for protection without confronting the group. A responsible adult can step in.', '小梅可以直接请求保护。请能负责处理的成年人介入，避免让她独自面对那几名同学。')]
      ],
      bestFollow: 1
    },
    {
      short: t('The game chat', '游戏聊天里的隐私'),
      topic: t('Online privacy', '网络隐私'),
      title: t('A player posts Eli’s phone number', '有玩家发出了小易的电话号码'),
      story: t('In a game chat, a player posts Eli’s phone number and tells others to message him. Eli does not recognize the account. He is at home with his aunt, whom he trusts. He wants the post taken down and the messages to stop.', '在游戏聊天区，有玩家发出小易的电话号码，还怂恿别人给他发消息。小易不认识这个账号。他在家里，身边有一位他信任的阿姨。他希望平台删除帖子，也希望不再收到那些消息。'),
      cards: [
        [t('Full friend list', '完整的好友名单'), t('A screenshot shows unrelated account names and private contact details.', '截图显示了无关的账号名和私人联系方式。'), 'private'],
        [t('Post link and time', '帖子链接和发布时间'), t('The link and time help the platform locate the post and the account that shared it.', '链接和发布时间有助于平台找到帖子和发帖账号。'), 'fact'],
        [t('A claim about a classmate', '关于同学的猜测'), t('“It had to be someone from school.” Eli has no evidence about who controls the account.', '“肯定是学校里的人。”小易没有证据判断账号是谁在用。'), 'guess'],
        [t('A brief note about what was shared', '一份简短的情况记录'), t('A note says that the post shared Eli’s phone number and asked people to message him. The note leaves out the number itself.', '记录写明帖子公开了小易的电话号码，还叫别人给他发消息，但没有抄下号码本身。'), 'fact'],
        [t('Game score', '游戏得分'), t('Eli’s team won the previous match by two points.', '小易的队伍上一局赢了两分。'), 'irrelevant']
      ],
      route: [
        t('School staff can help if there is a link to school or if Eli wants support there. A trusted adult can help Eli use the game’s report tools right now.', '如果这件事和学校有关，或者小易希望在学校得到支持，可以找学校工作人员。眼下，可信任的成年人可以陪小易用游戏里的举报功能。'),
        t('Eli’s aunt can help him report the specific post through the game, block unwanted contact, and check his privacy settings.', '阿姨可以陪小易在游戏里举报这条帖子、屏蔽骚扰账号，并检查隐私设置。'),
        t('Legal aid can explain options if harm continues or the problem is serious. Eli’s aunt can help him report the post right away.', '如果伤害持续或情况严重，可以咨询法律援助机构，了解有哪些途径。眼下，阿姨可以陪小易立即举报帖子。')
      ],
      bestRoute: 1,
      missing: t('Include both the post link and time and a short description of what was shared. One helps the game find it. The other explains why it needs attention.', '同时提交帖子链接和时间，并简要说明泄露了什么。前一条能帮助平台找到帖子，后一条能说明为什么需要处理。'),
      complete: t('The link and time help the platform find the post. The note explains the harm without repeating Eli’s phone number.', '链接和时间帮助平台找到帖子，简短的记录说明了伤害，又避免再次泄露小易的电话号码。'),
      update: t('The platform removes the post. A second account puts the number back online. What should Eli and his aunt do?', '平台删除了帖子，但另一个账号又发出了小易的号码。小易和阿姨接下来可以怎么做？'),
      choices: [
        [t('Use the new link to report the repost and include the first report number if available.', '用新链接举报这条帖子，如果有上次的举报编号，也一并提供。'), t('The new link helps the platform find the repost and connect it to the earlier report. Eli’s aunt can also help him limit who can contact him. Get emergency help if there is an immediate threat to his safety.', '新链接能帮助平台找到再次发布的帖子，并把它与上一次举报联系起来。阿姨也可以帮小易限制陌生人联系他。如果人身安全受到紧急威胁，应立即向当地紧急服务求助。')],
        [t('Forward both posts to friends so they can watch for more.', '把两条帖子转给朋友，让大家留意还有没有人发。'), t('Forwarding spreads the private number again. Use the platform’s private reporting channel with help from a trusted adult.', '转发会再次泄露号码。请可信任的成年人帮忙，通过平台的非公开渠道举报。')],
        [t('Message the new account to find out who runs it.', '私信新账号，查查是谁在用。'), t('Trying to investigate the account can lead to more unwanted contact. Report the new post and use the block tools.', '自己追查账号可能招来更多骚扰。可以举报新帖子，并使用屏蔽功能。')]
      ],
      bestFollow: 0
    },
    {
      short: t('The sign-up list', '公开的报名表'),
      topic: t('An unresolved privacy complaint', '尚未解决的隐私问题'),
      title: t('A club leaves addresses online', '俱乐部的网页还公开着住址'),
      story: t('A community sports club posts a sign-up list on a public page with several teens’ home addresses. Sam and a guardian privately ask for removal twice. The list remains up and the club has stopped replying. They want to understand what formal options are available.', '一家社区体育俱乐部把报名表发在公开网页上，上面有几名未成年人的家庭住址。小杉和监护人已经私下两次要求删除，但名单仍在网上，俱乐部也不再回复。他们想了解还有哪些正式处理途径。'),
      cards: [
        [t('The list with every address', '带有全部住址的名单'), t('The download includes personal information about several teens.', '下载的名单里有多名未成年人的个人信息。'), 'private'],
        [t('Page link and a redacted preview', '网页链接和遮住住址的页面截图'), t('The private note names the page and when it was checked. The screenshot shows the type of information without exposing addresses.', '私下留存的记录写明了网页链接和查看时间。截图能说明公开了哪类信息，又不显示具体住址。'), 'fact'],
        [t('A claim about the club’s motives', '对俱乐部动机的猜测'), t('“They must have sold our addresses.” The public list does not show that.', '“他们肯定把我们的住址卖了。”公开的名单无法证明这一点。'), 'guess'],
        [t('Removal request record', '请求删除的记录'), t('A dated note shows both requests, who received them, and that the page was still public afterward.', '记录写明两次请求的日期、接收方，以及之后网页仍然公开的情况。'), 'fact'],
        [t('The club’s match schedule', '俱乐部的比赛日程'), t('A schedule lists the next three matches.', '日程上列着接下来的三场比赛。'), 'irrelevant']
      ],
      route: [
        t('A teacher can listen and help Sam find a referral. The community club is outside the school, so a legal aid provider can better explain formal options.', '老师可以听小杉反映情况，并帮忙找求助途径。这个俱乐部不归学校管理，想了解正式途径，可以咨询法律援助机构。'),
        t('A guardian can help with every step. Here, a guardian has already asked twice, so it is reasonable to seek legal information together.', '监护人可以全程陪同。这个案例里，监护人已经两次请求删除，下一步可以一起咨询法律途径。'),
        t('A local legal aid provider can explain the rules that apply, what help the family qualifies for, and where a formal complaint could go.', '当地法律援助机构可以说明适用的规定、是否符合援助条件，以及可以通过哪些正式途径反映问题。')
      ],
      bestRoute: 2,
      missing: t('Include a private record of the page and the dates and replies, if any, from the removal requests. The helper needs to know both what is public and what has already been tried.', '补上私下留存的网页记录，以及两次请求删除的日期和收到的答复（如果有）。受理人员既需要知道哪些信息被公开，也需要知道已经做过哪些尝试。'),
      complete: t('The page record shows what was public. The dates of the requests show why Sam and the guardian are looking for another route.', '网页记录说明了公开了什么。请求删除的日期说明了小杉和监护人为什么要寻找其他途径。'),
      update: t('The club removes the original page, but a copy is still publicly available on another site. The legal aid provider asks what outcome the family needs. What should Sam and the guardian say?', '俱乐部删掉了原网页，但另一个网站还公开着一份副本。法律援助机构问他们希望解决什么问题。小杉和监护人可以怎么说？'),
      choices: [
        [t('Declare the problem solved because the first page disappeared.', '原网页已经删除，可以说问题解决了。'), t('The copy still exposes private information. Share its location privately with the people who can help.', '副本仍然泄露个人信息。应私下把副本所在的位置告诉能帮助处理的人。')],
        [t('Share the copy publicly to put pressure on the club.', '公开转发副本，给俱乐部施压。'), t('Posting the copy spreads the addresses. Share only the relevant location and dates with the provider or use a formal privacy report.', '公开副本会进一步传播这些住址。只通过私下渠道告诉援助人员相关网页和时间，或使用网站的正式隐私举报渠道。')],
        [t('Ask how to request removal of the copy and when to check back.', '询问怎样申请删除副本，并问清什么时候可以再联系。'), t('This names the result still needed. Give the provider the new link privately and keep a brief record of requests and replies.', '这样说清楚了还需要解决什么问题。可以私下把新链接交给援助人员，简要记下请求和答复。')]
      ],
      bestFollow: 2
    }
  ];

  const msg = {
    chooseRoute: t('Choose who to ask for help before reviewing the report.', '请先选择求助对象，再检查报告。'),
    edited: t('Draft updated. Review it again to see new feedback.', '报告已修改。再次检查，就能看到新的反馈。'),
    reset: t('This case is ready to try again.', '这个案例已重置，可以再试一次。'),
    emptyReport: t('You can ask for help without evidence. Start with what you remember and what support you need.', '即使还没有证据，也可以先求助。说说你记得的经过，以及现在需要怎样的帮助。'),
    privacyGood: t('Use a private channel and share only what helps the recipient act.', '通过私下或正式的非公开渠道，只分享对方处理问题所需的信息。'),
    privacyRevise: t('Remove the card with unrelated private details. Share only the information the recipient needs to help.', '移除含有无关私人信息的卡片，只分享对方处理问题所需的信息。'),
    guess: t('Leave out guesses about someone’s identity or motive, or make clear that they are unconfirmed.', '删掉对身份或动机的猜测，或者明确说明这些只是未经证实的推测。'),
    irrelevant: t('Leave out details that do not help explain what happened or what support is needed.', '删掉与经过和求助需求无关的信息。'),
    nextStep: t('Safer next step', '更安全的做法'),
    tryAgain: t('Try another choice', '再试一个选项')
  };

  const quizStart = authoredTexts.length;
  const quiz = [
    {
      q: t('Friends agree to ask before sharing each other’s photos. What is that agreement?', '朋友约定，发别人的照片前先征求本人同意。这项约定属于什么？'),
      options: [t('An everyday norm', '日常行为规范'), t('A law passed by a public authority', '由有权机关制定的法律'), t('A decision by a court', '法院裁判')],
      answer: 0,
      explain: t('The expectation comes from the friends. A law comes from a public authority with lawmaking power.', '这是朋友之间共同遵守的约定。法律由有权机关依照程序制定。')
    },
    {
      q: t('An event website exposes a teen’s home address. Which issue does that raise most directly?', '活动网站公开了一名未成年人的家庭住址。这最直接涉及什么问题？'),
      options: [t('Voting rights', '选举权'), t('Privacy rights and personal information protection', '隐私权和个人信息保护'), t('Library borrowing rules', '图书借阅规则')],
      answer: 1,
      explain: t('A home address identifies where someone lives. Sharing it without permission can affect their privacy and expose their personal information.', '家庭住址属于个人信息。未经允许公开他人的家庭住址，可能侵犯其隐私权。')
    },
    {
      q: t('Which statement reports an observation?', '哪一句是在报告观察到的事实？'),
      options: [t('“They must have wanted revenge.”', '“他们肯定是想报复。”'), t('“The player is probably someone from school.”', '“这个玩家多半是学校里的人。”'), t('“I saw the post in the game chat at 4:15.”', '“我在四点十五分看到这条消息出现在游戏聊天区。”')],
      answer: 2,
      explain: t('The speaker says where and when they saw the post. Who controls the account and why they posted are separate questions that need evidence.', '说话的人交代了自己在何时何地看到这条消息。判断账号由谁使用、发帖人为什么这么做，还需要更多证据。')
    },
    {
      q: t('What should a school in mainland China do under Article 39 when it finds student bullying?', '根据《未成年人保护法》第三十九条，中国大陆的学校发现学生欺凌后应该怎么做？'),
      options: [t('Wait for a court decision before intervening.', '等法院作出裁判后再介入。'), t('Stop it immediately and notify the students’ parents or other guardians.', '立即制止，并通知相关学生的父母或其他监护人。'), t('Post the students’ details for everyone to see.', '公开相关学生的信息。')],
      answer: 1,
      explain: t('The school must stop bullying immediately and involve parents or other guardians in handling it. Schools must promptly report serious bullying to police and education authorities.', '学校要立即制止欺凌，并通知相关学生的父母或其他监护人参与认定和处理。对严重欺凌，学校还须及时向公安机关和教育行政部门报告。')
    },
    {
      q: t('What can you submit to help the platform find the harmful post while sharing as little private information as possible?', '你该提交什么信息，让平台找到有害帖子，同时尽量少泄露个人信息？'),
      options: [t('The whole chat, including other people’s phone numbers', '整份聊天记录，包括其他人的电话号码'), t('A public repost of the harmful message', '向公众转发有害消息'), t('The specific post link and time, submitted through the report tool', '通过举报功能提交这条帖子的链接和时间')],
      answer: 2,
      explain: t('A direct link and time point to the right post. A private report limits the spread of other people’s information.', '链接和时间可以帮助平台找到具体帖子。通过非公开渠道举报，可以减少他人信息的传播。')
    },
    {
      q: t('A student is in immediate physical danger. What comes first?', '一名学生的人身安全正受到紧急威胁。首先应该做什么？'),
      options: [t('Get to safety if possible and seek immediate help.', '尽可能转移到安全地点，立即求助。'), t('Wait for a trusted adult to read the full report.', '等可信任的成年人读完完整报告。'), t('Record a video of the danger before leaving.', '先拍下危险现场的视频，再离开。')],
      answer: 0,
      explain: t('Getting safe and calling for help take priority. Record details afterward if it is safe.', '先保护自身安全并立即求助。等安全了，再考虑记录经过。')
    },
    {
      q: t('How could a U.S. student find out how their school handles bullying reports?', '美国学生怎样了解本校处理欺凌报告的流程？'),
      options: [t('Assume every state uses the same reporting steps.', '认为美国各州都采用同一套报告流程。'), t('Check the school or district policy and ask a trusted staff member.', '查看学校或学区的规定，并询问可信任的工作人员。'), t('Ask other students to vote on the case in a public chat.', '请同学们在公开群聊里投票决定怎么处理。')],
      answer: 1,
      explain: t('State rules and local procedures can vary. The school or district can explain who takes reports and what happens next.', '各州的规定和各地的流程可能不同。学校或学区可以说明由谁接收报告，之后怎样处理。')
    },
    {
      q: t('A report was received, but the bullying happened again. What is a useful follow-up?', '对方已经收到报告，但欺凌又发生了。接下来怎样跟进比较合适？'),
      options: [t('Drop the issue because a report is already on file.', '既然已经有报告了，就不再追问。'), t('Share private evidence in the biggest group chat.', '把私人证据发到人数最多的群里。'), t('Tell a responsible adult what changed and ask who will act and when to check back.', '把新情况告诉能负责处理的成年人，问清谁来跟进、什么时候可以再联系。')],
      answer: 2,
      explain: t('If the bullying happens again, the school may need to change how it protects the student. Ask who will follow up and when you can check back.', '欺凌再次发生后，学校可能需要调整保护措施。问清哪个人负责处理、什么时候可以再联系。')
    },
    {
      q: t('A club ignores two private requests to remove a teen’s address. Who can explain the family’s formal legal options?', '俱乐部两次收到私下删除未成年人住址的请求，却迟迟没有处理。谁可以向家人说明正式的法律途径？'),
      options: [t('The game platform’s moderators', '游戏平台的管理员'), t('A local legal aid agency', '当地法律援助机构'), t('Other players in a public chat', '公开聊天区里的其他玩家')],
      answer: 1,
      explain: t('A local legal aid agency can explain where to seek removal, what rules may apply, and whether the family qualifies for further help.', '当地法律援助机构可以说明向哪里申请删除、可能适用哪些规定，以及家人是否符合进一步获得援助的条件。')
    },
    {
      q: t('What can make a school’s private reporting process safer?', '学校怎样做，可以让非公开报告渠道更安全？'),
      options: [t('Tell students who may see the report and how to get help if the bullying returns.', '告诉学生谁可能看到报告，以及欺凌再次发生时怎样求助。'), t('Publish every report so others can investigate.', '公开每一份报告，让大家自行调查。'), t('Accept reports only when students have a video.', '只有学生拿出视频才受理报告。')],
      answer: 0,
      explain: t('Students can ask who will see the report and what the school can do to protect them. Schools can share just the details needed by the people handling the report.', '学生可以先问谁会看到报告、学校能采取哪些保护措施。学校可以只把必要的信息告诉参与处理的人。')
    }
  ];
  const quizTexts = authoredTexts.slice(quizStart);
  const boardTexts = authoredTexts.slice(0, quizStart);

  Lab.ready(() => {
    const board = byId('help-board');
    const caseButtons = byId('help-case-buttons');
    const cards = byId('help-evidence-cards');
    const routeList = byId('help-routes');
    const results = byId('help-results');
    const followChoices = byId('help-follow-choices');
    const status = byId('help-status');
    const quizHost = byId('quiz');
    const sectionReaders = [...document.querySelectorAll('[data-read-section]')];
    const standard = document.querySelector('.lab-footer > p');
    const nav = document.querySelector('.lab-nav');
    const fresh = () => ({ pins: new Set(), route: null, reviewed: false, follow: null, message: null });
    const states = cases.map(fresh);
    let active = 0;

    function setText(id, text) {
      byId(id).textContent = text ? L(text) : '';
    }

    function addChoice(parent, label, className, action) {
      const button = el('button', label, className);
      button.type = 'button';
      button.addEventListener('click', action);
      parent.append(button);
      return button;
    }

    function buildCase() {
      const scenario = cases[active];
      const state = states[active];
      setText('help-topic', scenario.topic);
      setText('help-case-title', scenario.title);
      setText('help-story', scenario.story);
      setText('help-update', scenario.update);
      cards.replaceChildren();
      scenario.cards.forEach(([title, detail], i) => {
        const button = addChoice(cards, '', 'help-evidence-card', () => {
          if (state.pins.has(i)) state.pins.delete(i);
          else state.pins.add(i);
          draftChanged();
        });
        const mark = el('span', '', 'help-pinmark');
        mark.setAttribute('aria-hidden', 'true');
        const cardText = el('span');
        cardText.append(el('strong', L(title)), el('small', L(detail)));
        button.append(mark, cardText);
      });
      routeList.replaceChildren();
      routes.forEach(({ title, detail }, i) => {
        const label = el('label', '', 'help-route');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'help-route';
        radio.checked = state.route === i;
        radio.addEventListener('change', () => {
          state.route = i;
          draftChanged();
        });
        const routeText = el('span');
        routeText.append(el('strong', L(title)), el('small', L(detail)));
        label.append(radio, routeText);
        routeList.append(label);
      });
      followChoices.replaceChildren();
      scenario.choices.forEach(([choice], i) => {
        addChoice(followChoices, L(choice), 'help-follow-choice', () => {
          Lab.stopSpeech();
          state.follow = i;
          renderFollow();
        });
      });
      [...caseButtons.children].forEach((button, i) => button.setAttribute('aria-pressed', i === active));
      renderDraft();
      renderReview();
    }

    function renderCaseButtons() {
      caseButtons.replaceChildren();
      cases.forEach(({ short }, i) => {
        const button = addChoice(caseButtons, '', 'help-case-button', () => {
          if (active === i) return;
          Lab.stopSpeech();
          active = i;
          buildCase();
        });
        button.setAttribute('aria-controls', 'help-case-intro help-evidence-cards help-results');
        button.textContent = L(short);
      });
    }

    function renderDraft() {
      const { pins, message } = states[active];
      [...cards.children].forEach((button, i) => {
        const pinned = pins.has(i);
        button.setAttribute('aria-pressed', pinned);
        button.firstChild.textContent = pinned ? '✓' : '+';
      });
      byId('help-empty').hidden = pins.size > 0;
      byId('help-pinned').replaceChildren(...cases[active].cards.flatMap(([title], i) =>
        pins.has(i) ? [el('li', L(title))] : []
      ));
      status.textContent = message ? L(message) : '';
    }

    function draftChanged() {
      const state = states[active];
      if (state.reviewed) Lab.stopSpeech();
      state.message = state.reviewed || state.message === msg.edited ? msg.edited : null;
      state.reviewed = false;
      state.follow = null;
      results.hidden = true;
      renderDraft();
    }

    function reviewNotes() {
      const { pins, route } = states[active];
      const scenario = cases[active];
      const picked = scenario.cards.filter((_, i) => pins.has(i)).map(card => card[2]);
      const allFacts = scenario.cards.every((card, i) => card[2] !== 'fact' || pins.has(i));
      const hasPrivate = picked.includes('private');
      const context = [allFacts ? scenario.complete : scenario.missing];
      if (pins.size === 0) context.unshift(msg.emptyReport);
      if (picked.includes('guess')) context.push(msg.guess);
      if (picked.includes('irrelevant')) context.push(msg.irrelevant);
      return [
        ['help-protection', [scenario.route[route]], route !== scenario.bestRoute],
        ['help-privacy', [hasPrivate ? msg.privacyRevise : msg.privacyGood], hasPrivate],
        ['help-context', context, !allFacts || context.length > 1]
      ];
    }

    function renderReview() {
      const { reviewed } = states[active];
      results.hidden = !reviewed;
      if (!reviewed) return;
      for (const [id, notes, revise] of reviewNotes()) {
        const box = byId(id);
        box.parentElement.dataset.tone = revise ? 'revise' : 'ready';
        box.replaceChildren(...notes.map(note => el('p', L(note))));
      }
      renderFollow();
    }

    function renderFollow() {
      const scenario = cases[active];
      const { follow } = states[active];
      [...followChoices.children].forEach((button, i) => button.setAttribute('aria-pressed', i === follow));
      const feedback = byId('help-follow-feedback');
      const best = follow === scenario.bestFollow;
      feedback.dataset.tone = best ? 'ready' : 'revise';
      const parts = follow === null ? [] : [el('strong', L(best ? msg.nextStep : msg.tryAgain)), el('span', L(scenario.choices[follow][1]))];
      feedback.replaceChildren(...parts);
    }

    function read(parts) {
      const lang = Lab.lang;
      const clips = parts.filter(Boolean);
      let i = 0;
      const next = ok => {
        if (ok !== false && i < clips.length) Lab.speak(clips[i++], { lang, onend: next, inner: true });
      };
      next(true);
    }

    function textForReading(node) {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('rt, rp, .py, [aria-hidden="true"]').forEach(mark => mark.remove());
      copy.querySelectorAll('br').forEach(br => br.replaceWith(' '));
      return cleanQuizText(Lab.speechNorm(copy.textContent));
    }

    function sectionClips(button) {
      const section = document.querySelector(button.dataset.readSection);
      return [...section.querySelectorAll('h1, h2, h3, h4, p, li, figcaption')]
        .flatMap(node => Lab.readUnits(node)?.parts || [textForReading(node)]);
    }

    byId('help-review').addEventListener('click', () => {
      const state = states[active];
      if (state.route === null) {
        state.message = msg.chooseRoute;
        renderDraft();
        routeList.querySelector('input').focus();
        return;
      }
      state.reviewed = true;
      state.message = null;
      Lab.stopSpeech();
      renderDraft();
      renderReview();
      byId('help-review-title').focus();
    });

    byId('help-reset').addEventListener('click', () => {
      Lab.stopSpeech();
      states[active] = fresh();
      states[active].message = msg.reset;
      buildCase();
      cards.firstElementChild.focus();
    });

    byId('help-edit').addEventListener('click', () => {
      Lab.stopSpeech();
      cards.firstElementChild.focus();
    });

    byId('help-back').addEventListener('click', () => {
      Lab.stopSpeech();
      caseButtons.children[active].focus();
    });

    sectionReaders.forEach(button => {
      button.addEventListener('click', () => read(sectionClips(button)));
    });

    board.querySelectorAll('[data-listen]').forEach(button => {
      button.addEventListener('click', () => {
        const scenario = cases[active];
        const { follow, pins } = states[active];
        const mode = button.dataset.listen;
        if (mode === 'case') read([scenario.topic, scenario.title, scenario.story].map(L));
        if (mode === 'options') read([
          textForReading(byId('help-evidence-title')),
          textForReading(byId('help-evidence-note')),
          ...scenario.cards.flatMap(([title, detail]) => [L(title), L(detail)]),
          textForReading(routeList.previousElementSibling),
          ...routes.flatMap(({ title, detail }) => [L(title), L(detail)]),
          textForReading(document.querySelector('.help-pins h4')),
          ...(pins.size
            ? [...byId('help-pinned').children].map(textForReading)
            : [textForReading(byId('help-empty'))]),
          textForReading(status)
        ]);
        if (mode === 'review') read(reviewNotes().flatMap(([id, notes]) =>
          [textForReading(byId(id).previousElementSibling), ...notes.map(L)]
        ));
        if (mode === 'follow') {
          const followText = [scenario.update, ...scenario.choices.map(([choice]) => choice)];
          if (follow !== null) followText.push(follow === scenario.bestFollow ? msg.nextStep : msg.tryAgain, scenario.choices[follow][1]);
          read([textForReading(byId('help-follow-title')), ...followText.map(L)]);
        }
      });
    });

    Lab.onLang(() => {
      renderCaseButtons();
      buildCase();
      const title = document.querySelector('.help-hero h1');
      document.title = `${textForReading(title)} · ${L(Lab.UI.home)}`;
      standard.textContent = Lab.lang === 'zh' ? '对应教材：道德与法治七年级下册第四单元' : 'Textbook unit: Mainland China civics, Grade 7, second semester, Unit 4';
      nav.querySelector('.home').setAttribute('aria-label', L(Lab.UI.home));
      nav.querySelector('.crumb a')?.setAttribute('aria-label', L(Lab.subject));
      nav.querySelector('.lab-theme').setAttribute('aria-label', L(Lab.UI.theme));
      nav.querySelector('.lab-theme').title = L(Lab.UI.theme);
      const voice = nav.querySelector('.lab-voice');
      voice.title = Lab.lang === 'zh' ? '朗读设置' : 'Read-aloud settings';
      voice.setAttribute('aria-label', voice.title);
      nav.querySelectorAll('[data-lang]').forEach(button => {
        button.lang = button.dataset.lang === 'zh' ? 'zh-CN' : 'en';
        button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
      });
    });

    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = quizHost.querySelector('.qtext');
    const feedback = quizHost.querySelector('.feedback');
    const explanation = quizHost.querySelector('.explain');
    const nextQuestion = quizHost.querySelector('.qnext');
    question.tabIndex = -1;
    question.setAttribute('role', 'heading');
    question.setAttribute('aria-level', '3');
    feedback.id = 'help-quiz-feedback';
    explanation.id = 'help-quiz-explanation';
    // The focused Next button announces both the result and its explanation.
    quizHost.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button?.matches('.opt')) {
        Lab.stopSpeech();
        nextQuestion.setAttribute('aria-describedby', `${feedback.id} ${explanation.id}`);
        nextQuestion.focus();
      } else if (button === nextQuestion) {
        Lab.stopSpeech();
        nextQuestion.removeAttribute('aria-describedby');
        question.focus();
      }
    });
    function quizClips() {
      const counter = question.querySelector('small');
      if (!counter) return [textForReading(question), textForReading(nextQuestion)];
      const prompt = Lab.readUnits(question)?.parts || [question.lastChild.textContent];
      return feedback.textContent
        ? [...prompt, ...[feedback, explanation, nextQuestion].map(textForReading)]
        : [textForReading(counter), ...prompt, ...[...quizHost.querySelectorAll('.opt')].map(textForReading)];
    }
    byId('help-quiz-listen').addEventListener('click', () => read(quizClips()));

    Lab.readAll(() => [
      ...boardTexts,
      ...Lab.blockTexts(),
      ...[...sectionReaders.flatMap(sectionClips), ...quizClips()].map(clip => [clip, Lab.lang]),
      ...[...board.querySelectorAll('[data-zh]')].flatMap(node => [
        [node.dataset.en, 'en'], [node.dataset.zh, 'zh']
      ]),
      ...[...document.querySelectorAll('.help-hero :is(a, button), main :is(a, button, legend), .lab-nav :is(a, .crumb .t), .lab-footer :is(b, small, p)')]
        .filter(node => !node.matches('.help-evidence-card') && !node.closest('[hidden]'))
        .map(node => [textForReading(node), Lab.lang])
    ]);

    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => {
        return [...quizTexts, ...['en', 'zh'].flatMap(lang => {
          const { q, done, right, wrong, nextQ, again } = Lab.UI;
          const total = quiz.length;
          return [right[lang], nextQ[lang], again[lang],
            ...quiz.map(item => wrong[lang] + item.options[item.answer][lang]),
            ...quiz.map((_, i) => q[lang].replace('{n}', i + 1).replace('{t}', total)),
            ...Array.from({ length: total + 1 }, (_, score) => done[lang].replace('{s}', score).replace('{t}', total))
          ].map(clip => [cleanQuizText(clip), lang]);
        })];
      });
    }
  });

  function cleanQuizText(text) {
    return text.replace(/[✅❌🎉▶↺]/gu, '').trim();
  }
})();
