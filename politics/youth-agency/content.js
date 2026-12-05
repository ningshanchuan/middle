(() => {
  const t = (en, zh) => ({ en, zh });
  const lan = t('Lan', '小岚');
  const yu = t('Yu', '小宇');
  const jia = t('Jia', '小佳');
  const scenes = [
    {
      name: t('Check the claim', '核实消息'),
      title: t('Has the meeting place changed?', '集合地点改了吗？'),
      messages: [
        [jia, t('My cousin sent this screenshot. It says “East Gate.” Should we tell everyone to go there?', '我表哥发来一张截图，上面写着“东门”。要不要通知大家去东门？')],
        [yu, t('It’s already been forwarded three times. It’s probably right, isn’t it?', '都转发三次了，应该是真的吧？')]
      ],
      clues: [
        [t('Forwarded screenshot', '转发的截图'), t('“Meet at the East Gate.” The sender, event name and date are cropped out.', '“请在东门集合。”截图裁掉了发布人、活动名称和日期。')],
        [t('Pinned notice from the trip organizer', '活动负责人置顶的通知'), t('“Saturday’s library trip: meet at the main entrance at 9:00 a.m.” The organizer confirmed this at 4:15 p.m. today.', '“周六图书馆之行：上午九点在正门集合。”活动负责人今天下午四点十五分再次确认了这条通知。')]
      ],
      replies: [
        {
          reply: t('Three people forwarded it. I’ll tell everyone to go to the East Gate.', '三个人都转发了。我这就通知大家去东门。'),
          lan: t('I send the screenshot again. Two people ask which gate to use, so I have to correct my message.', '我又转发了一次截图。两个人来问到底去哪个门，我只好再发消息更正。'),
          yu: t('I nearly change my route. I still don’t know where the screenshot came from.', '我差点改了路线，可还是不知道截图是从哪儿来的。'),
          effect: t('Forwarding spreads a claim without checking it. The organizer’s latest notice can settle where to meet.', '转发会让未经核实的消息传得更远。查看活动负责人最新确认的通知，才能弄清这次去哪儿集合。'),
          next: t('Yu nearly went to the wrong gate before the organizer clarified the plan. At the library, a new question comes up.', '负责人澄清集合地点前，小宇差点走错门。到了图书馆，群里又有了新问题。')
        },
        {
          reply: t('The organizer just confirmed the main entrance. I’ll link to that notice so everyone can check.', '负责人刚确认过是在正门集合。我把原通知发出来，大家可以自己核对。'),
          lan: t('I share the original notice. If a later update comes in, we can check it with the organizer.', '我发出原通知。如果后来有变动，我们可以再向负责人核实。'),
          yu: t('I can see who posted the notice and when. I’ll use the main entrance unless the organizer says it’s changed.', '我看得到是谁发的通知，也看得到时间。负责人没有发新通知的话，我就去正门。'),
          effect: t('The group has a current source it can verify and knows where to check for updates.', '大家有了可以核实的最新消息，也知道该去哪里查后续通知。'),
          next: t('Yu checks the notice and heads straight to the main entrance. At the library, a new question comes up.', '小宇核对通知后，直接去了正门。到了图书馆，群里又有了新问题。')
        },
        {
          reply: t('Forwarded messages are always wrong. I’m going to the main entrance because I remember it.', '转发的消息肯定不对。我记得是在正门，就去正门。'),
          lan: t('I end up at the right gate this time, but I’d miss a real change if I never checked.', '这次我去了正确的门。可要是真有变动，我不核实就会错过。'),
          yu: t('I still have two different answers and no source I can check.', '我还是收到两个不同的说法，也没有可以核实的出处。'),
          effect: t('Rejecting everything by habit can miss a real update. Check the source even if your guess turns out to be right.', '一见转发就否定，也可能错过真的变动。即使猜对了，也要核实消息来源。'),
          next: t('Yu asks the organizer directly because he still has two different answers. The group meets at the library, where a new question comes up.', '小宇听到两种说法，只好直接问负责人。大家在图书馆集合后，群里又有了新问题。')
        }
      ]
    },
    {
      name: t('Ask permission', '征求同意'),
      title: t('Can the club post the photo?', '合照可以公开发吗？'),
      messages: [
        [jia, t('The group photo came out great. Can I put it on the club’s public page?', '合照拍得真好。能发到社团的公开主页上吗？')],
        [yu, t('I said yes to being in the photo. I didn’t know it might go online.', '我同意了拍照，但那时候不知道照片可能会发到网上。')]
      ],
      clues: [
        [t('What was agreed to', '当时同意了什么'), t('At the library, people were asked if they wanted to be in the picture. Nobody was asked about posting it online.', '在图书馆，大家只被问过愿不愿意拍照。没有人问过能不能发到网上。')],
        [t('Who can see it?', '谁能看到？'), t('The club page is public. Anyone can see it, including people outside the club.', '社团主页是公开的，社团以外的人也能看到。')]
      ],
      replies: [
        {
          reply: t('Everyone posed, so it’s fine to post it.', '大家都一起拍了，发出去没问题。'),
          lan: t('I treat posing as permission. When Yu asks to take it down, the photo has already appeared on the public page.', '我把愿意拍照当成了同意公开发。小宇提出撤下时，照片已经出现在公开主页上了。'),
          yu: t('I was fine with the photo being taken. Seeing it on a public page makes me feel exposed.', '拍照本来没问题，可看到照片被发到公开主页，我觉得自己的隐私没有受到尊重。'),
          effect: t('Agreeing to be photographed covers taking the photo. Sharing it with a new audience needs a separate ask.', '同意拍照，只是同意拍下这张照片。要发给其他人看，还得另外征求同意。'),
          next: t('Yu has already had to ask the group to take down the photo. Still at the library, he gets another request he doesn’t want to say yes to.', '小宇刚请大家撤下合照，还在图书馆时，又遇到一个不愿答应的要求。')
        },
        {
          reply: t('Give everyone five minutes. If nobody objects, go ahead.', '等五分钟。要是没人反对，就发吧。'),
          lan: t('I set a deadline instead of asking each person. Someone who’s offline could miss their chance to answer.', '我只给了个时间，没有逐个问。没看群的人可能根本来不及回答。'),
          yu: t('I freeze when the clock starts. I’m still unsure, and I don’t want everyone waiting on me.', '一说要计时，我就愣住了。我还没想好，也不想让大家都等我。'),
          effect: t('Silence leaves permission unclear. Give people time and an easy way to say no.', '没回复，不能算同意。让对方有时间考虑，也能放心说“不”。'),
          next: t('Yu felt rushed to decide about the photo. Before the group leaves the library, someone pressures him again.', '合照的事让小宇觉得自己被催着作决定。离开图书馆前，又有人向他施压。')
        },
        {
          reply: t('Let’s wait. Ask everyone in the photo privately if they’re okay with it going on the public page. We could post a photo of the library instead.', '先等等。私下问问合照里的每个人，愿不愿意发到公开主页。也可以改发一张图书馆的照片。'),
          lan: t('I put the group photo on hold. We can use a photo with no people in it while we wait.', '我先不发合照。等大家回复的时候，可以用一张没有人的照片。'),
          yu: t('I can say no privately and still be part of the group.', '我可以私下说不，也还是社团的一员。'),
          effect: t('Naming the audience and giving a real choice helps people decide freely.', '说清楚谁能看到，并让每个人自由选择，才方便大家按自己的意愿决定。'),
          next: t('Yu was able to make his own choice about the photo. Before the group leaves the library, he has another boundary to set.', '合照的事，小宇可以自己决定。离开图书馆前，他又遇到一件需要说清自己底线的事。')
        }
      ]
    },
    {
      name: t('Handle pressure', '应对压力'),
      title: t('What if someone keeps pushing?', '有人一直起哄怎么办？'),
      messages: [
        [jia, t('Let’s leave the group and get snacks. Don’t tell the organizer. Yu, prove you’re brave!', '咱们离队去买零食吧，别告诉负责人。小宇，有胆量就来！')],
        [yu, t('I already said I’m staying. Can you stop asking?', '我已经说了我要留下。你能别再问了吗？')],
        [jia, t('Come on. A real friend would go.', '来嘛，够朋友就一起去。')]
      ],
      clues: [
        [t('The pressure', '施压的话'), t('Jia questions Yu’s courage and friendship after Yu has already said no.', '小宇已经拒绝了，小佳还拿胆量和友情逼他改变主意。')],
        [t('The trip plan', '出游安排'), t('Stay with the group. The organizer is at the meeting point and can help.', '不要擅自离队。活动负责人就在集合点，可以找他帮忙。')]
      ],
      replies: [
        {
          reply: t('Say “No, I’m staying with the group.” Then privately offer to go with Yu to the organizer.', '先说：“我不去，我会和大家待在一起。”再私下问小宇，要不要自己陪他找负责人。'),
          lan: t('I stay with the group. I tell Yu what I can do and give him room to answer. If the pressure continues, I’ll get adult help.', '我留在队伍里，告诉小宇我能怎么帮他，等他自己回答。如果对方还在施压，我会找成年人帮忙。'),
          yu: t('Someone heard me say no. I can ask Lan to come with me and tell the organizer what happened myself.', '有人注意到我已经拒绝了。我可以请小岚陪我去，由我自己告诉负责人发生了什么。'),
          effect: t('A clear refusal, private support and a trusted adult give Yu a safe next step.', '明确拒绝、私下支持，再加上可信任的成年人，小宇就有了安全的下一步。')
        },
        {
          reply: t('Let’s go for a minute. Then they’ll stop teasing us.', '那就去一会儿吧，这样他们就不会笑话我们了。'),
          lan: t('I’m about to leave, even though I know the organizer expects us to stay together. I can still stop and get help.', '明知道负责人说过不能离队，我还是差点跟着去。现在停下来求助也来得及。'),
          yu: t('Now two people are telling me to go. I can still stay where there’s an adult and ask for help.', '现在有两个人劝我去了。我还是可以留在有成年人的地方，开口求助。'),
          effect: t('Giving in adds pressure and makes it harder for the organizer to keep track of the group.', '顺着起哄会给同伴增加压力，也会让负责人更难掌握队伍的情况。')
        },
        {
          reply: t('I’ll post why Yu is scared, so everyone can defend him.', '我把小宇害怕的原因发到群里，大家就会替他说话。'),
          lan: t('I want to help. Bringing up Yu’s private feelings in the group chat puts him on the spot.', '我是想帮忙，可把小宇私下的感受发到群里，会让他很为难。'),
          yu: t('I wanted the pressure to stop. I’d rather decide for myself what to share and with whom.', '我只想让他们别再逼我。说什么、跟谁说，我想自己决定。'),
          effect: t('Address the behavior and offer help privately. If someone is unsafe, tell a trusted adult even if it feels awkward.', '指出施压的做法，私下提供帮助。如果有人不安全，即使不好开口，也要告诉可信任的成年人。')
        }
      ]
    }
  ];

  const q = (question, options, answer, explain) => ({ q: question, options, answer, explain });
  const quiz = [
    q(t('Two messages give different meeting places. What should you check first?', '两条消息说的集合地点不一样。应该先核对什么？'), [
      t('Which message got more reactions', '哪条消息点赞更多'),
      t('The organizer’s latest dated notice for this trip', '活动负责人为这次出游发布的最新通知和日期'),
      t('Which meeting place sounds more familiar', '哪个集合地点听起来更熟悉')
    ], 1, t('A current notice from the organizer names the event and comes from the person responsible for the plan.', '负责安排这次活动的人发布的最新通知，既能对上活动，也能说明最新安排。')),
    q(t('Which action shows independent judgment?', '哪种做法体现了独立思考？'), [
      t('Disagree immediately so nobody can influence you', '马上反对，免得被别人影响'),
      t('Agree because several friends agree', '几个朋友都同意，自己也跟着同意'),
      t('Check the evidence and update your view if needed', '核对证据，有必要就调整自己的看法')
    ], 2, t('Independent judgment means deciding based on reasons and evidence, even when that changes your first impression.', '独立思考要依据理由和证据作判断，也愿意在有新证据时调整最初的看法。')),
    q(t('A friend posed for a photo. What should happen before it goes on a public page?', '朋友同意拍合照。把照片发到公开主页之前，应该怎么做？'), [
      t('Ask privately and say who will be able to see it', '私下征求同意，并说明谁能看到'),
      t('Post it because posing is enough', '直接发，肯拍照就已经同意了'),
      t('Post it if you leave their name out', '不写对方的名字就可以发')
    ], 0, t('Public posting is a new use with a wider audience. A face can be recognizable without a name.', '公开发布是新的用途，会让更多人看到。即使没有姓名，也可能从脸上认出对方。')),
    q(t('A friend hasn’t answered your request to share their private message. What should you do?', '你想转发朋友的私信，对方还没回复。该怎么做？'), [
      t('Share it and offer to delete it later', '先转发，再说可以删掉'),
      t('Wait for a clear yes given freely', '先不转发，等对方自愿、明确地同意'),
      t('Let the chat vote on whether to share', '让群里投票决定能不能转发')
    ], 1, t('Silence gives you no permission. A group vote cannot give someone else’s permission for them.', '没回复就没有得到同意。群里的投票也不能代替本人同意。')),
    q(t('Which message is using friendship as pressure?', '哪句话是在拿友情施压？'), [
      t('“Want to come with us? It’s okay if you don’t.”', '“想不想和我们一起去？不去也没关系。”'),
      t('“I’ll stay here if you want company.”', '“你想有人陪的话，我就留下。”'),
      t('“If you were really my friend, you’d come.”', '“你要是真把我当朋友，就跟我去。”')
    ], 2, t('Tying friendship to saying yes tries to make saying no feel costly.', '把“答应”当成友情的条件，是想让对方因为害怕失去朋友而不敢拒绝。')),
    q(t('Which is a clear, respectful way to refuse to leave the group?', '哪句话既清楚又有礼貌地拒绝了离队？'), [
      t('“No, I’m staying with the group.”', '“我不去，我会和大家待在一起。”'),
      t('“Maybe, if enough people join.”', '“人够多的话，也许我会去。”'),
      t('“Only an idiot would go.”', '“只有傻瓜才会去。”')
    ], 0, t('A short, calm refusal sets the boundary without insulting anyone or inviting another vote.', '简短、平静地拒绝，就能把边界说清楚，也不会侮辱他人或让别人来表决。')),
    q(t('People keep pressuring you after you say no. What is a safe next step?', '你已经拒绝了，对方还是继续施压。怎样做比较安全？'), [
      t('Keep negotiating until they agree with your decision', '一直跟他们商量，直到他们认同你的决定'),
      t('Get to a safe place if needed and tell a trusted adult promptly', '必要时先到安全的地方，尽快告诉可信任的成年人'),
      t('Give in once so they won’t ask again', '先答应一次，他们以后就不会再问了')
    ], 1, t('You can stop the conversation and get help. If the first adult doesn’t help, tell another trusted adult.', '你可以结束对话、开口求助。如果第一次没有得到帮助，就再找一位可信任的成年人。')),
    q(t('How can you support a friend who is being pressured?', '怎样帮助受到同伴压力的朋友？'), [
      t('Announce how they feel in the group chat', '在群里替对方说出感受'),
      t('Promise to keep it secret even if they’re unsafe', '答应保密，即使对方可能有危险'),
      t('Check in privately and offer to go with them to a trusted adult', '私下问问对方的情况，可以提出陪对方找可信任的成年人')
    ], 2, t('Offering company respects your friend’s choices. If someone is in danger, get help right away.', '主动提出陪伴，能让朋友自己选择怎么做。有人遇到危险时，要立即求助。')),
    q(t('A friend agreed to share a photo yesterday, but asks you to take it down today. What now?', '朋友昨天同意分享照片，今天请你撤下。现在应该怎么做？'), [
      t('Stop sharing and take it down where you can', '停止分享，能撤下就撤下'),
      t('Keep it up because they said yes once', '继续留着，因为对方已经答应过'),
      t('Ask others to vote on whether it stays up', '让其他人投票决定要不要保留')
    ], 0, t('People can change their minds. Taking down a post reduces further sharing, even if copies already exist.', '对方可以改变主意。即使可能已有副本，撤下原帖也能减少进一步传播。'))
  ];

  window.youthAgency = { t, lan, yu, scenes, quiz };
})();
