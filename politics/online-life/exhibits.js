(() => {
'use strict';

const { $, $$, L } = Lab;
const pair = (en, zh) => ({en, zh});
const escapeHTML = text => String(text).replace(/[&<>"]/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[char]);
const t = value => escapeHTML(L(value));

const life = [
  {benefit:pair('Two students can compare notes in a shared document and revisit an explanation at their own pace.','两名学生可以在共享文档里交流笔记，也可以按自己的节奏回看讲解。'),
   risk:pair('A polished tutorial can still contain mistakes. Check a confusing step against a reliable source.','视频讲得流畅，也可能有错。遇到疑点，可以找可靠资料核对。')},
  {benefit:pair('Coworkers can edit the same plan from different cities. A small shop can reach customers farther away.','不同城市的同事可以共同编辑一份方案，小商店也能服务更远的顾客。'),
   risk:pair('A document link with public access may expose customer details. Check who can open it before sharing.','公开的文档链接可能泄露顾客信息。分享前先检查谁有权打开。')},
  {benefit:pair('At home, you can listen to a recording of an instrument from far away. Captions can give you some background on the music.','在家就能通过录音听到远方乐器的声音。字幕还可以介绍这段音乐的背景。'),
   risk:pair('A short clip can leave out the context or the creator’s name. Look for the full work and find out who made it.','一小段视频可能缺少背景，也可能没有注明作者。可以找一找完整作品，查清是谁创作的。')},
  {benefit:pair('Relatives in Georgia and China can see each other’s faces and celebrate together from far away.','身在佐治亚州和中国的亲人可以隔着屏幕见面，共同庆祝节日。'),
   risk:pair('A public post can reach strangers as well as family. Photos and location tags can reveal where you are.','公开帖子除了亲友，陌生人也能看到。照片和定位标签可能暴露你的位置。')}
];

const sharing = {
  bins:[
    {id:'public', ...pair('Okay to post publicly','可以公开发布')},
    {id:'check', ...pair('Check the photo or ask first','先检查照片或征求同意')},
    {id:'private', ...pair('Keep these details out of public posts','这些信息不公开')}
  ],
  items:[
    {bin:'private', ...pair('Your full name together with your school name','自己的全名和学校名称放在一起')},
    {bin:'private', ...pair('A live location pin for a public group','准备发在公开群里的实时定位')},
    {bin:'private', ...pair('The password to your game account','自己游戏账号的密码')},
    {bin:'private', ...pair('A one-time sign-in code sent to your device','发到自己设备上的一次性登录验证码')},
    {bin:'check', ...pair('A group photo with friends’ faces visible','能看清朋友面孔的合照')},
    {bin:'check', ...pair('Your photo of a public garden with a location tag you haven’t checked','自己拍的公共花园照片，定位标签还没检查过')},
    {bin:'public', ...pair('A link to a library event on its public webpage','图书馆官网上公开活动的链接')},
    {bin:'public', ...pair('Your drawing of a leaf, with no identifying details','自己画的一片树叶，不含身份线索')}
  ]
};

const examples = [
  {text:'sun', note:pair('One short word is easy to guess.','一个很短的单词容易被猜中。')},
  {text:'Sun123!', note:pair('A capital, a number sequence, and punctuation make a predictable pattern here.','大写开头、连续数字和感叹号组成了容易猜到的模式。')},
  {text:'sun-sun-sun-sun-sun', note:pair('Repeating a single word adds length while keeping the pattern predictable.','反复写同一个词虽然拉长了密码，规律依然明显。')},
  {text:'reed quartz lantern otter dune', note:pair('Several separate, unrelated words give a passphrase length without repeating a simple pattern.','几个互不相关的词能拉长密码短语，也能避免简单的重复模式。')}
];

const supported = pair('Supported by the evidence','有证据支持');
const misleading = pair('Evidence shows the post is misleading','证据表明帖子有误导性');
const uncertain = pair('Too little evidence to judge','证据不足，暂无法判断');
const verdicts = [supported, misleading, uncertain];
const rumors = [
  {
    story:pair('“The Reedbank nature trail reopens this Saturday after repairs.”','“芦岸自然步道修缮结束，本周六重新开放。”'),
    notes:[
      pair('The parks department’s current notice gives this Saturday as the reopening date.','公园管理部门的最新公告写明，本周六重新开放。'),
      pair('A local reporter who attended a site inspection separately confirms the reopening date.','一位参加现场检查的本地记者也独立核实了开放日期。')
    ],
    verdict:0,
    explain:pair('The current notice is direct evidence. The independent report backs it up. Keep the date and link if you share.','最新公告是直接证据，独立报道也印证了日期。转发时可以附上日期和原链接。')
  },
  {
    story:pair('“Look what happened at the library yesterday!” The photo shows water covering the library steps.','“快看图书馆昨天发生了什么！”照片里，图书馆门前的台阶被水淹了。'),
    notes:[
      pair('An image search turns up the same photo in an archive from several years ago.','用图片搜索找到一份几年前的档案，里面有同一张照片。'),
      pair('The archive caption identifies a library in a different town.','档案的图片说明显示，那是另一个城镇的图书馆。')
    ],
    verdict:1,
    explain:pair('The archive places the photo in another town several years earlier. The photo is misleading when presented as a record of yesterday’s event.','档案显示照片几年前拍于另一座城镇。把它当成昨天发生的事来展示，会误导读者。')
  },
  {
    story:pair('“The book swap is canceled. Forward this before anyone leaves home!”','“图书交换活动取消了。快转发，免得有人白跑一趟！”'),
    notes:[
      pair('Three accounts share the same screenshot. None includes a link or a named source.','三个账号都转发了同一张截图，没有一个附上链接或注明消息来源。'),
      pair('The organizer’s public page has no update, and there is no independent confirmation.','主办方的公开页面还没有新消息，也没有独立来源证实。')
    ],
    verdict:2,
    explain:pair('Lack of confirmation leaves the claim open. Ask the organizer through a known contact and hold off on forwarding.','消息还没有得到证实。先用已知的联系方式问主办方，暂缓转发。')
  },
  {
    story:pair('“The park is closing every path.” The post includes a cropped notice showing the words “path closed.”','“公园要关闭所有步道。”帖子附了一张裁剪过的通知，只看得出“步道关闭”几个字。'),
    notes:[
      pair('The full parks department notice names only the west path and dates the work to one weekend.','公园管理部门的完整通知只提到西侧步道，施工时间为一个周末。'),
      pair('The current access map shows the east path open during the work.','现行通行地图显示，施工期间东侧步道仍开放。')
    ],
    verdict:1,
    explain:pair('The notice shows a temporary closure of one path. The post takes that line out of context and claims that all paths will close.','通知说的是一条步道临时关闭。帖子断章取义，说成了所有步道都要关闭。')
  }
];

const from = (q, key, distractors, explain) => ({q, options:[key, ...distractors], answer:0, explain});

const finalQuiz = [
  from(pair('A Georgia family makes a video call to relatives in China. What benefit does it illustrate?','佐治亚州的一家人与中国的亲属视频通话。这体现了网络的什么作用？'),
    pair('It makes it easier to stay in touch across distances.','让远隔重洋的人更方便保持联系。'),
    [pair('It guarantees every message is correct.','保证每条消息准确。'),pair('It makes any account secure.','保证任何账号安全。'),pair('It makes online content free to reuse.','使网上的作品都能自由使用。')],
    pair('Video calls let people talk and see each other without traveling.','视频通话让人们不用出远门也能见面交流。')),
  from(pair('Which post gives strangers the strongest clues about a student’s identity?','哪条帖子最容易让陌生人识别一名学生的身份？'),
    pair('A post with the student’s full name and school','包含该生全名和学校名称的帖子'),
    [pair('A photo of a plain notebook cover','一张普通笔记本封面的照片'),pair('A link to a public museum exhibit','一个公开博物馆展览的链接'),pair('An anonymous sketch of a cloud','一幅没有署名的云朵速写')],
    pair('Combining the full name with the school makes it easier to identify the student.','把全名和学校名称放在一起，更容易识别出这名学生。')),
  from(pair('Before posting a photo with friends’ faces visible, what should you do?','想发布一张能看清朋友面孔的照片，应该先做什么？'),
    pair('Get their permission and check what the photo reveals.','先征求他们的同意，再检查照片会透露哪些信息。'),
    [pair('Post publicly because you took the photo.','因为是自己拍的，所以直接公开。'),pair('Tag everyone so they can see it later.','先标记所有人，让他们事后看到。'),pair('Remove the caption and upload right away.','删掉配文就马上上传。')],
    pair('Asking first respects your friends’ privacy. Background details can also reveal a location.','先征求同意，是尊重朋友隐私的做法。照片背景也可能暴露地点。')),
  from(pair('Which strategy is best for protecting several accounts?','怎样做更有利于保护多个账号？'),
    pair('Use a long, hard-to-guess password unique to each account.','给每个账号设置够长、难猜且独一无二的密码。'),
    [pair('Use one long password for every account.','所有账号共用一个长密码。'),pair('Use your birthday with an exclamation point.','用自己的生日加一个感叹号。'),pair('Use an example displayed on a lesson page.','使用教学页面上展示的示例密码。')],
    pair('A longer password with no obvious pattern is harder to guess. If one password leaks, it can’t be used to sign in to your other accounts.','较长且没有明显规律的密码更难猜。如果一个账号的密码泄露，别人也不能用这个密码登录你的其他账号。')),
  from(pair('You see a surprising claim in a post. Which action is lateral reading?','你在网上看到一条令人吃惊的说法。下面哪种做法属于横向阅读？'),
    pair('Open other tabs to check the publisher and trace the evidence.','打开其他网页，核查发布者并追溯证据。'),
    [pair('Read every comment under the post.','读完原帖下面的每条评论。'),pair('Judge the post by the quality of its design.','根据页面设计是否精美来判断。'),pair('Trust it if the headline sounds confident.','标题语气肯定就相信。')],
    pair('Lateral reading takes you beyond the post so you can check who is behind it and what supports it.','横向阅读要跳出原帖，弄清谁在发布，再查证据是否可靠。')),
  from(pair('An unsigned screenshot is the only evidence that an event is canceled. What next?','一张来源不明的截图是活动取消的唯一证据。接下来该怎么办？'),
    pair('Hold off on sharing and contact the organizer through a known channel.','暂不转发，通过已知的渠道联系主办方。'),
    [pair('Share it again if enough accounts repost it.','只要转发的账号够多就跟着转发。'),pair('Declare that the event definitely will happen.','断定活动肯定照常举行。'),pair('Ask others to forward it just in case.','为了以防万一，叫大家都转发。')],
    pair('The cancellation is unverified. The organizer is in a position to confirm whether the schedule changed.','取消的说法尚未证实。主办方能够确认活动安排是否有变化。')),
  from(pair('A humiliating picture of a student keeps spreading. What is the best response as a witness?','一张让某同学难堪的照片不断被转发。作为目击者，怎样做最合适？'),
    pair('Offer private support and help the student tell an adult or report it.','私下支持对方，帮对方告诉成年人或举报。'),
    [pair('Repost the image with a warning to others.','带着提醒文字再转发一次图片。'),pair('Insult the people who shared it.','辱骂转发的人。'),pair('Add a laughing reaction so you blend in.','为了合群也发一个笑脸。')],
    pair('Support and reporting can help stop the harm. Reposting can expose the student to more of it.','支持和举报有助于制止欺凌；转发可能让同学受到更多伤害。')),
  from(pair('You often intend to stop watching but lose sleep several nights each week. What would help address the pattern?','你常常想停止看视频却停不下来，每周有好几晚因此少睡。怎样有助于改变这种情况？'),
    pair('Make a sleep plan with a trusted adult, including a time to put the device away.','和可信任的成年人一起制订睡眠计划，约定收起设备的时间。'),
    [pair('Count only time spent doing homework.','只记录用来做作业的时间。'),pair('Leave autoplay on and hope the feed ends.','让自动播放继续，等视频播完。'),pair('Keep the device beside the pillow so you can see alerts.','把设备放在枕边方便查看提醒。')],
    pair('Put the device away in another spot at the agreed time each day so that watching videos is less likely to cut into your sleep.','每天按约定的时间把设备收起来，放到别处，就不容易因为看视频晚睡。')),
  from(pair('Which statement correctly matches one of the privacy rules in the lesson?','下列哪一项正确对应了本课介绍的个人信息保护规定？'),
    pair('China’s law generally requires parent or guardian consent for online processing of personal information of children under 14.','中国法律一般要求，在网上处理不满十四周岁未成年人的个人信息，应当征得父母或其他监护人同意。'),
    [pair('COPPA requires parental consent for all U.S. internet users under 18.','美国COPPA要求所有未满十八岁的上网用户都取得家长同意。'),pair('China’s internet protection chapter applies only to adults.','中国未成年人保护法的网络保护章只适用于成年人。'),pair('Both rules use exactly the same age cutoff.','两项规定的年龄界线完全相同。')],
    pair('The consent rule in Article 72 of China’s Law on the Protection of Minors applies below age 14, with legal exceptions. The U.S. COPPA Rule covers children under 13 when using services subject to the rule.','中国《未成年人保护法》第七十二条中的这项同意要求针对不满十四周岁的儿童，有法定例外。美国COPPA规则中的这项要求针对使用受约束服务的不满十三岁的儿童。')),
  from(pair('You want a photo for a public book-swap flyer. Which plan respects copyright and helps readers?','你想给公开的图书交换活动传单配一张图。哪种做法既尊重著作权，也方便读者获取信息？'),
    pair('Choose an image licensed for that use, follow the credit terms, and link to the verified event details.','选择允许用于传单的图片，按许可要求署名，并附上已核实的活动信息链接。'),
    [pair('Use any photo online because the flyer is free.','因为传单免费，所以随便使用网上的照片。'),pair('Crop out the signature and skip the event date.','裁掉作者签名，也省略活动日期。'),pair('Copy an image with no credit and a rumor about the venue.','复制未注明来源的图片，再附上关于活动地点的传言。')],
    pair('A license can give permission under specific terms. Accurate event details help readers use the flyer.','许可可以在一定条件下授权使用作品，准确的活动信息则方便读者参考。'))
];

const photos = [
  {
    local:'online-life/edinburgh-library.jpg',
    src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Edinburgh_University_Library_Computers_%2821572874396%29.jpg/960px-Edinburgh_University_Library_Computers_%2821572874396%29.jpg?utm_campaign=index&utm_content=thumbnail&utm_source=commons.wikimedia.org',
    en:'Students use computers at the University of Edinburgh Library in Scotland.',
    zh:'学生在苏格兰爱丁堡大学图书馆使用电脑。',
    credit:'This is Edinburgh (edinburgh.org)', license:'CC BY 2.0',
    page:'https://commons.wikimedia.org/wiki/File:Edinburgh_University_Library_Computers_(21572874396).jpg'
  },
  {
    local:'online-life/racconigi-tree-mapping.jpg',
    src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Wikimedia_Italia_microgrant_Mappatura_delle_specie_arboree_di_Racconigi_con_OpenStreetMap_-_kids_with_computer_screens_01.jpg/960px-Wikimedia_Italia_microgrant_Mappatura_delle_specie_arboree_di_Racconigi_con_OpenStreetMap_-_kids_with_computer_screens_01.jpg?utm_campaign=index&utm_content=thumbnail&utm_source=commons.wikimedia.org',
    en:'Young people in Racconigi, Italy, use computers to help map local trees.',
    zh:'意大利拉科尼吉的青少年借助电脑，把当地的树木标到地图上。',
    credit:'Matteo Fantino', license:'CC BY-SA 4.0',
    page:'https://commons.wikimedia.org/wiki/File:Wikimedia_Italia_microgrant_Mappatura_delle_specie_arboree_di_Racconigi_con_OpenStreetMap_-_kids_with_computer_screens_01.jpg'
  }
];

const lifeNames = [pair('Study','学习'), pair('Work','工作'), pair('Culture','文化交流'), pair('Across borders','跨国交往')];
const claimOrder = [3, 0, 1, 2];
const claimNames = [pair('Park paths','公园步道'), pair('Trail reopening','步道重开'), pair('Old photo','旧照片'), pair('Book swap','图书交换')];
const claimFiles = claimOrder.map(index => rumors[index]);
const photoNames = {
  'photo-school': [pair('School badge','校徽'), pair('Badge covered','校徽已遮住')],
  'photo-pin': [pair('Location tag','定位标签'), pair('Tag removed','定位已移除')]
};
const photoNotes = [
  pair('Two clues are visible in the preview.', '预览里还能看到两条线索。'),
  pair('One clue is still visible in the preview.', '预览里还剩一条线索。'),
  pair('Both clues are gone from this preview.', '预览里的两条线索都已去掉。')
];
const topics = [pair('Gardening','园艺'), pair('Music','音乐'), pair('Astronomy','天文')];
const symbols = ['✿', '♫', '✦'];
const demoLabels = [pair('Play demo','播放演示'), pair('Pause demo','暂停演示')];
const branchNote = pair('Opening a post here replaces the later rounds.', '从这里点开帖子，会改写后面的记录。');
const moveInstructions = pair('Select a card to move, or drag it to a group.', '选中一张卡再移动，也可直接拖到另一组。');
const selectionLabel = pair('Selected card', '已选卡片');
const restoreLabel = pair('Restore example', '恢复示范');
const photoSource = pair('Source and license', '来源与授权');

// Layer the views in one grid so even the longest translation has space on the first paint.
function mountScenes(inputId, columns, names) {
  const input = document.getElementById(inputId);
  const fields = columns.map(([id, variants]) => {
    const field = document.getElementById(id);
    field.classList.add('scenes');
    const nodes = variants.map(() => document.createElement('span'));
    field.replaceChildren(...nodes);
    return {nodes, variants};
  });
  function select() {
    const index = Number(input.value);
    input.setAttribute('aria-valuetext', L(names[index]));
    fields.forEach(({nodes}) => nodes.forEach((node, i) => node.toggleAttribute('data-omitted', i !== index)));
  }
  function translate() {
    fields.forEach(({nodes, variants}) => nodes.forEach((node, i) => { node.textContent = L(variants[i]); }));
    select();
  }
  input.addEventListener('input', select);
  Lab.onLang(translate);
  translate();
}

mountScenes('life-range', [
  ['life-name', lifeNames], ['life-benefit', life.map(scene => scene.benefit)], ['life-risk', life.map(scene => scene.risk)]
], lifeNames);
mountScenes('claim-range', [
  ['claim-name', claimNames], ['claim-story', claimFiles.map(file => file.story)],
  ['claim-source', claimFiles.map(file => file.notes[0])], ['claim-check', claimFiles.map(file => file.notes[1])],
  ['claim-verdict', claimFiles.map(file => verdicts[file.verdict])], ['claim-reason', claimFiles.map(file => file.explain)]
], claimNames);

function renderPhotoPrivacy() {
  const controls = $$('[data-photo-hide]');
  let masked = 0;
  for (const control of controls) {
    const id = control.dataset.photoHide;
    const marker = document.getElementById(id);
    marker.toggleAttribute('data-masked', control.checked);
    marker.textContent = L(photoNames[id][Number(control.checked)]);
    masked += Number(control.checked);
  }
  $('#photo-note').textContent = L(photoNotes[masked]);
}
$$('[data-photo-hide]').forEach(control => control.addEventListener('change', renderPhotoPrivacy));
for (const [selector, dataKey, targetKey] of [
  ['[data-chat-action]', 'chatAction', 'data-chat'],
  ['[data-law-action]', 'lawAction', 'data-law-line'],
  ['[data-notice]', 'notice', 'id']
]) {
  $$(selector).forEach(control => {
    const target = document.querySelector('[' + targetKey + '="' + control.dataset[dataKey] + '"]');
    const update = () => target.toggleAttribute('data-omitted', !control.checked);
    control.addEventListener('change', update);
    update();
  });
}

const shareSort = $('#share-sort');
const exampleArrangement = sharing.items.map(item => item.bin);
let arrangement = [...exampleArrangement];
let selectedCard = null;

function renderSort() {
  const zones = sharing.bins.map(bin => {
    const cards = sharing.items.map((item, index) => arrangement[index] === bin.id
      ? '<button type="button" class="chip" draggable="true" data-card="' + index + '" aria-pressed="' + (selectedCard === index) + '">' + t(item) + '</button>' : '').join('');
    return '<div class="sort-bin" data-zone="' + bin.id + '"><button type="button" class="btn ghost" data-destination="' + bin.id
      + '" aria-disabled="' + (selectedCard === null) + '">' + t(bin) + '</button>' + cards + '</div>';
  });
  shareSort.innerHTML = '<div class="bins">' + zones.join('') + '</div><div class="sort-actions">'
    + '<button type="button" class="btn ghost" id="share-reset">' + t(restoreLabel) + '</button>'
    + '<p class="hint" id="share-note" role="status"></p></div>';
  updateSortSelection();
}
function updateSortSelection() {
  $$('[data-card]', shareSort).forEach(card => card.setAttribute('aria-pressed', Number(card.dataset.card) === selectedCard));
  $$('[data-destination]', shareSort).forEach(zone => zone.setAttribute('aria-disabled', selectedCard === null));
  $('#share-note').textContent = selectedCard === null ? L(moveInstructions)
    : L(selectionLabel) + L(pair(': ', '：')) + L(sharing.items[selectedCard]);
}
function moveCard(index, destination) {
  arrangement[index] = destination;
  selectedCard = null;
  renderSort();
  $('[data-card="' + index + '"]', shareSort).focus({preventScroll:true});
}
shareSort.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-card')) {
    const index = Number(button.dataset.card);
    selectedCard = index === selectedCard ? null : index;
    updateSortSelection();
  } else if (button.hasAttribute('data-destination') && selectedCard !== null) {
    moveCard(selectedCard, button.dataset.destination);
  } else if (button.id === 'share-reset') {
    arrangement = [...exampleArrangement];
    selectedCard = null;
    renderSort();
    $('#share-reset', shareSort).focus({preventScroll:true});
  }
});
shareSort.addEventListener('dragstart', event => {
  const card = event.target.closest('[data-card]');
  if (!card) return;
  selectedCard = Number(card.dataset.card);
  event.dataTransfer.setData('application/x-lesson-card', card.dataset.card);
  event.dataTransfer.effectAllowed = 'move';
  updateSortSelection();
});
shareSort.addEventListener('dragover', event => {
  if (event.target.closest('[data-zone]') && event.dataTransfer.types.includes('application/x-lesson-card')) event.preventDefault();
});
shareSort.addEventListener('drop', event => {
  const zone = event.target.closest('[data-zone]');
  const card = event.dataTransfer.getData('application/x-lesson-card');
  if (!zone || !/^\d+$/.test(card) || !sharing.items[Number(card)]) return;
  event.preventDefault();
  moveCard(Number(card), zone.dataset.zone);
});

let exampleIndex = 0;
function exampleScore(text) {
  // This classroom heuristic compares the supplied examples.
  const words = text.toLowerCase().match(/[a-z]+/g) || [];
  if (text.length >= 20 && new Set(words).size >= 4) return 2;
  return words.length > 1 || /\d/.test(text) ? 1 : 0;
}
const exampleLabels = [
  pair('Easy to guess','容易猜中'),
  pair('Predictable pattern','规律明显'),
  pair('Longer, less predictable pattern','更长，规律更不明显')
];
function exampleText(example) {
  const label = exampleLabels[exampleScore(example.text)];
  return pair(
    example.text.length + ' characters. ' + label.en + '. ' + example.note.en,
    example.text.length + '个字符。' + label.zh + '。' + example.note.zh
  );
}
$('#example-buttons').innerHTML = examples.map(({text}, index) =>
  '<button class="btn ghost" type="button" data-example="' + index + '"><code lang="en">' + escapeHTML(text) + '</code></button>').join('');
function renderExample() {
  const example = examples[exampleIndex];
  $('#example-meter').value = exampleScore(example.text);
  $('#example-result').textContent = L(exampleText(example));
  $$('[data-example]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.example) === exampleIndex));
}
$$('[data-example]').forEach(button => button.addEventListener('click', () => {
  exampleIndex = Number(button.dataset.example);
  renderExample();
}));

const viewSlider = $('#view-minutes');
const totalMinutes = 90;
const choreMinutes = 30;
function renderBalance() {
  const video = Number(viewSlider.value);
  const walk = totalMinutes - choreMinutes - video;
  const value = L(pair(video + ' min', video + ' 分钟'));
  $('#view-value').textContent = value;
  viewSlider.setAttribute('aria-valuetext', value);
  $('#view-bar').style.transform = 'translateX(33.3333%) scaleX(' + video / totalMinutes + ')';
  $('#walk-bar').style.transform = 'translateX(' + (choreMinutes + video) / totalMinutes * 100 + '%) scaleX(' + walk / totalMinutes + ')';
  $('#video-key').textContent = video;
  $('#walk-key').textContent = walk;
  $('#balance-equation').textContent = totalMinutes + ' − ' + choreMinutes + ' − ' + video + ' = ' + walk;
}
viewSlider.addEventListener('input', renderBalance);

const startingSlots = 4;
const feedSize = topics.length * startingSlots;
const feedClicks = [];
let currentRound = 0;
const time = $('#feed-time');
const mix = $('#feed-mix');
const feed = $('#feed-slots');
const demo = $('#feed-demo');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let demoPlaying = !reducedMotion.matches;
let demoTimer = 0;
let boardVisible = false;
let demoHold = false;

feed.innerHTML = '<button class="feed-tile" type="button"><span class="feed-icon" aria-hidden="true"></span><span class="feed-topic"></span></button>'.repeat(feedSize);
const feedButtons = $$('button', feed);

function feedAt(history, floor) {
  const slots = topics.map(() => startingSlots);
  history.forEach(clicked => {
    slots.forEach((count, index) => {
      if (index === clicked || count <= floor) return;
      slots[index] -= 1;
      slots[clicked] += 1;
    });
  });
  return slots;
}
function renderFeed(animate = false) {
  const slots = feedAt(feedClicks.slice(0, currentRound), mix.checked ? 3 : 1);
  let slot = 0;
  slots.forEach((count, topic) => {
    $('#count-' + topic).textContent = count;
    for (let i = 0; i < count; i++) {
      const button = feedButtons[slot++];
      const changed = button.dataset.feedTopic !== String(topic);
      button.dataset.feedTopic = topic;
      $('.feed-icon', button).textContent = symbols[topic];
      $('.feed-topic', button).textContent = L(topics[topic]);
      button.setAttribute('aria-label', L(pair(
        'Open ' + topics[topic].en + ' post, slot ' + slot,
        '点开' + topics[topic].zh + '帖子，第' + slot + '个位置'
      )));
      if (animate && changed && !reducedMotion.matches) {
        button.animate([{transform:'translateY(4px) scale(.91)'}, {transform:'none'}], {duration:260, easing:'cubic-bezier(.2,.7,.3,1)'});
      }
    }
  });
  demo.textContent = L(demoLabels[Number(demoPlaying)]);
  time.max = feedClicks.length;
  time.value = currentRound;
  time.disabled = feedClicks.length === 0;
  time.setAttribute('aria-valuetext', L(pair('Round ' + currentRound, '第 ' + currentRound + ' 轮')));
  $('#feed-round').textContent = currentRound + ' / ' + feedClicks.length;
  $('#feed-note').textContent = currentRound < feedClicks.length ? L(branchNote) : '';
}
function rememberClick(topic) {
  feedClicks.splice(currentRound, feedClicks.length - currentRound, topic);
  currentRound += 1;
}
function demoStep() {
  if (demoHold) {
    demoHold = false;
    return;
  }
  if (currentRound >= 3) {
    feedClicks.length = 0;
    currentRound = 0;
  } else {
    rememberClick(0);
    demoHold = currentRound === 3;
  }
  renderFeed(true);
}
function syncDemo() {
  clearInterval(demoTimer);
  if (demoPlaying && boardVisible && !document.hidden) demoTimer = setInterval(demoStep, 1250);
}
function stopDemo() {
  if (!demoPlaying) return;
  demoPlaying = false;
  syncDemo();
}
demo.onclick = () => {
  if (demoPlaying) {
    stopDemo();
    renderFeed();
    return;
  }
  feedClicks.length = 0;
  currentRound = 0;
  demoHold = false;
  demoPlaying = true;
  syncDemo();
  renderFeed();
};
feed.addEventListener('focusin', () => {
  stopDemo();
  demo.textContent = L(demoLabels[0]);
});
feedButtons.forEach(button => button.addEventListener('click', () => {
  stopDemo();
  const topic = button.dataset.feedTopic;
  rememberClick(Number(topic));
  renderFeed(true);
  if (document.activeElement === button && button.dataset.feedTopic !== topic) {
    feedButtons.find(tile => tile.dataset.feedTopic === topic).focus({preventScroll:true});
  }
}));
time.addEventListener('focus', () => {
  stopDemo();
  demo.textContent = L(demoLabels[0]);
});
time.oninput = () => {
  stopDemo();
  currentRound = Number(time.value);
  renderFeed(true);
};
mix.onchange = () => {
  stopDemo();
  renderFeed(true);
};
$('#feed-reset').onclick = () => {
  stopDemo();
  feedClicks.length = 0;
  currentRound = 0;
  renderFeed();
};
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    stopDemo();
    renderFeed();
  }
});
const boardObserver = new IntersectionObserver(([entry]) => {
  boardVisible = entry.isIntersecting;
  syncDemo();
}, {threshold:.15});
boardObserver.observe(feed);
document.addEventListener('visibilitychange', syncDemo);

const gallery = $('#gallery');
const photoView = photos.map(photo => ({...photo, src:photo.local}));
gallery.innerHTML = '<div class="lp-gallery">' + photoView.map(photo =>
  '<figure class="lp-card"><button class="gallery-photo lp-imgwrap" type="button">'
  + '<img loading="lazy" decoding="async" src="' + escapeHTML(photo.src) + '" alt=""></button>'
  + '<figcaption class="lp-cap"><b class="gallery-caption"></b><span class="lp-credit" data-noread>'
  + escapeHTML(photo.credit + ' · ' + photo.license) + ' · <a href="' + escapeHTML(photo.page) + '" target="_blank" rel="noopener"></a></span></figcaption></figure>'
).join('') + '</div>';
const photosInGallery = $$('figure', gallery);
photosInGallery.forEach((figure, index) => {
  const button = $('button', figure);
  $('img', button).addEventListener('error', event => {
    const image = event.currentTarget;
    if (image.getAttribute('src') !== photos[index].src) image.src = photos[index].src;
  });
  button.onclick = () => {
    LabPhotos.open(photoView, index);
    $('.lp-view .cap small')?.setAttribute('data-noread', '');
  };
});
// The shared viewer can replace its caption when students browse the images.
new MutationObserver(() => {
  $$('.lp-view .cap small:not([data-noread])').forEach(credit => credit.setAttribute('data-noread', ''));
}).observe(document.body, {childList:true, subtree:true});

function translateGallery() {
  photosInGallery.forEach((figure, index) => {
    const caption = L(photos[index]);
    $('button', figure).setAttribute('aria-label', L(pair('Enlarge photo. ', '放大照片。')) + caption);
    $('.gallery-caption', figure).textContent = caption;
    $('.lp-credit a', figure).textContent = L(photoSource);
  });
}

const staticNarration = $$('main [data-zh]').filter(node => !node.closest('[data-noread]')).map(node =>
  pair(node.textContent.trim(), node.dataset.zh));
const dynamicNarration = [
  ...lifeNames, ...life.flatMap(({benefit, risk}) => [benefit, risk]),
  ...claimNames, ...verdicts, ...claimFiles.flatMap(({story, notes, explain}) => [story, ...notes, explain]),
  ...Object.values(photoNames).flat(), ...photoNotes, ...photos,
  ...topics, ...demoLabels, branchNote, moveInstructions, selectionLabel, restoreLabel, ...sharing.bins,
  ...sharing.items, ...sharing.items.map(item => pair(selectionLabel.en + ': ' + item.en, selectionLabel.zh + '：' + item.zh)),
  ...examples.map(exampleText)
];
Lab.readAll(() => [...staticNarration, ...dynamicNarration].flatMap(text =>
  ['en', 'zh'].flatMap(lang => Lab.paragraphClips(text[lang], lang).map(clip => [clip, lang]))
));
function speakParagraphs(button) {
  const units = button.dataset.read.split(' ').flatMap(id => Lab.readUnits(document.getElementById(id))?.parts || []);
  let index = 0;
  const lang = Lab.lang;
  const next = ok => {
    if (ok && Lab.lang === lang && index < units.length) Lab.speak(units[index++], {lang, onend:next});
  };
  next(true);
}

function translateExhibits() {
  document.title = L(pair('Life Online: Digital Citizenship | Genius Classroom 天才课堂', '网络生活新空间 | 天才课堂 Genius Classroom'));
  const footer = $('.lab-footer > p');
  if (footer) footer.textContent = L(pair('Morality and Rule of Law · Grade 8, Volume 1 · Unit 1, Lesson 2','统编《道德与法治》八年级上册 · 第一单元第二课'));
  const theme = $('.lab-theme');
  if (theme) {
    theme.title = L(Lab.UI.theme);
    theme.setAttribute('aria-label', L(Lab.UI.theme));
  }
  $$('[data-label-en]').forEach(node => node.setAttribute('aria-label', L(pair(node.dataset.labelEn, node.dataset.labelZh))));
  renderPhotoPrivacy();
  translateGallery();
  renderSort();
  renderExample();
  renderBalance();
  renderFeed();
}
Lab.onLang(translateExhibits);
translateExhibits();

Lab.ready(() => {
  Lab.quiz($('#quiz'), finalQuiz, {count:finalQuiz.length});
  $('#quiz .feedback').setAttribute('role', 'status');
  $$('[data-read]').forEach(button => button.addEventListener('click', () => speakParagraphs(button)));
  Lab.onLang(() => {
    const root = document.documentElement;
    if ((root.lang === 'zh-CN') !== (Lab.lang === 'zh')) return;
    window.LabPinyin?.refresh();
    root.classList.remove('online-life-loading');
  });
});
})();

