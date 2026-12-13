const refusalContent = (() => {
  const pair = (en, zh) => ({ en, zh });
  const choice = (short, label, note) => ({ short, label, note });

  const plan = [
    {
      id: 'reply',
      label: pair('Reply', '回复'),
      choices: [
        choice(pair('A clear no and an exit', '说明拒绝并离开'), pair('“No, thanks. I’m going back to the track.”', '“不了，谢谢。我先回跑道那边了。”'),
          pair('You make your decision clear and say where you’re going.', '你已经说清了自己的决定，也说明了要去哪里。')),
        choice(pair('Maybe after the race', '比完赛再说'), pair('“Maybe later. Ask me after the race.”', '“等会儿再说吧，比完赛再问我。”'),
          pair('“Maybe later” leaves the offer open. A firm no closes it. Leave right away if you feel unsafe.', '“等会儿再说”容易让对方继续劝。可以简短、明确地拒绝。要是觉得不安全，就直接离开。')),
        choice(pair('No, and stop asking', '请对方别再劝'), pair('“No. Please stop asking.”', '“我不试，请别再劝我了。”'),
          pair('You set a clear boundary. One short sentence can be enough.', '你明确说出了自己的底线。一句简短的拒绝就可以了。'))
      ]
    },
    {
      id: 'exit',
      label: pair('Where to go', '去哪里'),
      choices: [
        choice(pair('Wait where you are', '留在原地'), pair('Wait in the same spot and hope the offers stop.', '留在原地，等对方不再劝。'),
          pair('If the pressure continues, move toward a supervised place where you can get help.', '如果对方继续劝，就去有大人在场、能得到帮助的地方。')),
        choice(pair('Go to the sign-in table', '去签到处'), pair('Go to the staffed sign-in table by the track.', '去跑道旁有工作人员的签到处。'),
          pair('The staffed table puts trusted adults within reach.', '签到处有工作人员，可以向可信任的大人求助。')),
        choice(pair('Bring a friend to the table', '请朋友陪着去签到处'), pair('Ask a supportive friend to walk with you to the staffed sign-in table.', '请愿意支持你的朋友陪你去有工作人员的签到处。'),
          pair('A friend can walk with you, and there are adults at your destination.', '朋友可以陪你一起去，到了签到处还能找大人帮忙。'))
      ]
    },
    {
      id: 'support',
      label: pair('Who to contact', '联系谁'),
      choices: [
        choice(pair('Message a caregiver', '给监护人发消息'), pair('Message a parent or caregiver and say where you are.', '给家长或监护人发消息，告诉对方你在哪里。'),
          pair('A trusted adult who knows your location can help you work out what to do next.', '可信任的大人知道你在哪里，就能帮你想下一步怎么办。')),
        choice(pair('Tell an adult at the table', '告诉签到处的大人'), pair('Privately tell a trusted adult at the sign-in table what happened.', '把事情经过单独告诉签到处一位可信任的大人。'),
          pair('You have someone nearby who can help you handle the pressure and stay safe.', '你找到了就在附近、能帮你应对劝诱并保障安全的人。')),
        choice(pair('Ask the chat group', '找群里的人解决'), pair('Rely on the same chat group to settle it.', '只靠群里的人解决这件事。'),
          pair('The group may keep pushing. A private message to a trusted adult can get you help.', '群里的人可能还会继续劝。可以私下联系群外一位可信任的大人。'))
      ]
    }
  ];

  const cases = [
    {
      tab: pair('Vape', '电子烟'),
      model: [0, 1, 1, 1],
      context: pair('The first race starts soon. You’re next to the equipment shed. Event staff are at the sign-in table.', '第一场比赛快开始了。你在器材室旁，活动工作人员在签到处。'),
      offer: pair('“Want a puff? It’s fruit-flavored. Everyone on the relay team is trying it.”', '“要不要吸一口？水果味的。接力队的人都在试。”'),
      follow: pair('“It’s just flavored mist. Come around the back where it’s quieter.”', '“就是带点味道的雾。到后面来吧，那边安静。”'),
      options: [
        choice(pair('Go behind the shed', '去器材室后面'), pair('Follow them around the back and ask to see the vape.', '跟到器材室后面，看看那支电子烟。'),
          pair('Behind the shed, help may be farther away. The staffed table gives you a place to go.', '器材室后面可能不容易找到人帮忙。可以去有工作人员的签到处。')),
        choice(pair('Head for the staffed table', '走向有工作人员的签到处'), pair('Keep your distance, go to the staffed table, and tell a trusted adult about the offer.', '和对方保持距离，去有工作人员的签到处，把这件事告诉可信任的大人。'),
          pair('“Flavored mist” plays down the risk. Vape aerosol can carry harmful substances. Heading to the staffed table puts help within reach.', '“带点味道的雾”是在淡化风险。电子烟的气溶胶可能含有有害物质。去签到处就能找人帮忙。')),
        choice(pair('Go along with the team', '跟着队友做'), pair('Trust the claim because several teammates are trying it.', '既然几个队友都在试，就相信对方的说法。'),
          pair('A teammate’s choice gives you no evidence about the contents. The safer move is to decline and leave.', '队友试过，也说明不了里面有什么。拒绝并离开更安全。'))
      ]
    },
    {
      tab: pair('Alcohol', '酒精饮料'),
      model: [2, 2, 0, 2],
      context: pair('A group is celebrating near the stands. You can still reach the staffed sign-in table by the track.', '一群人在看台附近庆祝。你还可以去跑道旁有工作人员的签到处。'),
      offer: pair('“We mixed some alcohol into the punch. Have a cup to celebrate with us!”', '“果汁里兑了点酒。喝一杯，跟我们一起庆祝吧！”'),
      follow: pair('“It hardly tastes like alcohol. If you’re really with us, stay for one cup.”', '“几乎喝不出酒味。真把我们当朋友，就留下喝一杯。”'),
      options: [
        choice(pair('Stay and take a sip', '留下尝一口'), pair('Stay and take a sip to show you’re part of the group.', '留下来喝一小口，表示自己和大家是一伙的。'),
          pair('A sip still contains alcohol. You can step away and find a trusted adult.', '喝一小口也会摄入酒精。你可以走开，去找可信任的大人。')),
        choice(pair('Taste it to check', '尝一口来判断'), pair('Taste the punch to check how much alcohol is in it.', '尝一口，看看加了多少酒。'),
          pair('Sweetness can hide the taste of alcohol. You can step away when someone pressures you to drink.', '甜味可能盖过酒味。遇到劝酒或来历不明的饮料，可以直接走开。')),
        choice(pair('Repeat the no and leave', '再次拒绝，然后离开'), pair('Repeat your no if it feels safe, then leave and check in with a trusted adult.', '如果觉得安全，可以再拒绝一次，然后离开并联系可信任的大人。'),
          pair('You keep your boundary even when someone questions your loyalty. Leaving and checking in helps you get support.', '别人拿友情来劝酒，你还是可以坚持自己的决定。离开并联系可信任的大人，就能得到支持。'))
      ]
    },
    {
      tab: pair('Sports supplement', '运动补剂'),
      model: [0, 1, 1, 0],
      context: pair('Someone has brought an unlabeled packet to the track. They say it’s a sports supplement. The sign-in table is open.', '有人把一包没有标签的东西带到跑道旁，说那是运动补剂。签到处还有工作人员。'),
      offer: pair('“My friend says this powder makes you faster. Take some before the final.”', '“我朋友说这粉末喝了能跑得更快。决赛前来一点吧。”'),
      follow: pair('A new version of the product ad says “All natural. Approved for every sport.” It still gives no ingredient list or source for the claim.', '对方发来改过的广告，上面写着“全天然，所有项目都能用”，还是没有成分表，也没说这个结论是谁认定的。'),
      options: [
        choice(pair('Leave it and check the claim', '先别用，再核实'), pair('Leave the powder alone. Ask a trusted adult to help you check the claim and find the official rules.', '别碰来路不明的粉末，找可信任的大人一起查证广告说法和正式比赛规则。'),
          pair('The ad gives no reliable way to identify the powder or confirm its claim. Ask a health professional about risks. The event organizer can explain its rules.', '光凭广告无法确认粉末的成分，也无法证实宣传。医务人员可以解释补剂的风险，赛事主办方可以说明比赛规则。')),
        choice(pair('Try a smaller amount', '少用一点'), pair('Trust “all natural” and take a smaller amount.', '相信“全天然”的宣传，少用一点。'),
          pair('“Natural” says little about safety. Without a label, you have no ingredient list to check.', '“天然”不能说明安全。没有标签，就没有成分表可核对。')),
        choice(pair('Share the ad as proof', '把广告当证据转发'), pair('Share the updated ad as proof that it’s allowed.', '把新版广告转给大家，证明比赛允许使用。'),
          pair('The ad supplies an unverified claim. Check the product and the rules with independent sources before relying on it.', '广告里的说法还没有核实。请通过独立、可靠的渠道查清产品信息和比赛规则。'))
      ]
    }
  ];

  const questions = [
    {
      q: pair('Which group message pressures you to do what your teammates are doing?', '群聊里哪句话是在拿“合群”劝你？'),
      options: [pair('“The race starts at noon.”', '“比赛中午开始。”'), pair('“Everyone on the team is doing it.”', '“队里的人都这么做。”'), pair('“Meet at the sign-in table.”', '“在签到处见。”')],
      answer: 1,
      explain: pair('“Everyone” makes the choice sound like a group norm. You can make your own decision and leave if the pressure continues.', '“大家都这样”让人觉得不跟着做就不合群。你可以自己决定。对方继续劝时，可以离开。')
    },
    {
      q: pair('Why can nicotine be especially risky for young people?', '为什么尼古丁对青少年的风险尤其大？'),
      options: [pair('It only affects people after their brains are fully developed.', '它只会影响大脑已发育成熟的人。'), pair('Fruit flavor cancels out its effects.', '水果味能抵消它的影响。'), pair('It can lead to addiction and affect the developing brain.', '它可能让人上瘾，也会影响正在发育的大脑。')],
      answer: 2,
      explain: pair('Nicotine is addictive and can harm parts of the developing brain that help with attention, learning, and impulse control.', '尼古丁容易让人上瘾，还可能损害正在发育的大脑中与注意力、学习和冲动控制有关的部分。')
    },
    {
      q: pair('A sweet drink contains alcohol. What risk remains?', '一杯饮料很甜，但里面加了酒。它有什么风险？'),
      options: [pair('Alcohol can affect judgment and coordination.', '酒精会影响判断和动作协调。'), pair('Sweetness prevents changes in coordination.', '甜味能防止动作变得不协调。'), pair('Alcohol affects coordination only if it tastes strong.', '只有酒味重的时候，酒精才会影响动作协调。')],
      answer: 0,
      explain: pair('Alcohol can make decisions and movement harder, increasing the chance of injury. Flavor is a poor guide to the amount of alcohol.', '酒精可能让人更难作判断或协调动作，从而增加受伤风险。单凭味道很难判断饮料里有多少酒精。')
    },
    {
      q: pair('Someone keeps offering you a vape. Which reply says no clearly and tells the other person where you’re going?', '有人一直劝你试电子烟。哪句回复明确拒绝了对方，也说清了你要去哪里？'),
      options: [pair('“Maybe after the next race.”', '“下一场比完再说吧。”'), pair('“No, thanks. I’m going to the staffed sign-in table.”', '“不了，谢谢。我去有工作人员的签到处。”'), pair('“I’ll stay if you promise to stop asking.”', '“你保证不再劝，我就留下。”')],
      answer: 1,
      explain: pair('A direct no makes your decision clear. The staffed table gives you a specific place to go for help. You can also leave immediately if you feel unsafe.', '直接说“不”能让对方明白你的决定。签到处有工作人员，可以去那里求助。如果感觉不安全，也可以直接走。')
    },
    {
      q: pair('A friend offers an unlabeled pill and says it’s their prescription. What is safest?', '朋友递来一颗没有标签的药片，说是自己的处方药。哪种做法最安全？'),
      options: [pair('Take it if the friend has used it before.', '朋友吃过的话，就可以试。'), pair('Use it if it looks like a medicine you recognize.', '看着像认识的药，就可以吃。'), pair('Decline it. If you need medicine, ask a trusted adult or health professional.', '拒绝。如果自己需要用药，就问可信任的大人或医疗专业人员。')],
      answer: 2,
      explain: pair('Appearance can’t confirm a pill’s contents. A prescription is meant for a particular person. Use medicine meant for you and follow directions.', '光看外表无法确认药片的成分。处方是给特定的人开的。用药应当用适合自己的药，并遵照用药说明。')
    },
    {
      q: pair('You’ve started vaping and find it hard to stop. Which next step can help?', '你开始吸电子烟后，发现很难戒掉。接下来可以怎么求助？'),
      options: [pair('Talk privately with a trusted caregiver, nurse, or doctor.', '找可信任的监护人、校医或医生单独谈一谈。'), pair('Keep it a secret until quitting feels easy.', '等到觉得容易戒掉时再告诉别人。'), pair('Let an anonymous ad choose a replacement product for you.', '照着匿名广告去选替代产品。')],
      answer: 0,
      explain: pair('Nicotine dependence can make quitting hard. A trusted adult or health professional can help you find support and make a plan.', '对尼古丁产生依赖后，戒起来可能很难。可信任的大人或医疗专业人员可以帮你找到支持，一起制订计划。')
    },
    {
      q: pair('An ad says a sports supplement is “natural and approved for every sport.” What can you conclude?', '广告说一款运动补剂“全天然，所有项目都能用”。你能得出什么结论？'),
      options: [pair('The ad proves that the supplement is safe to take.', '广告证明了这款补剂可以安全使用。'), pair('The ad shows a claim that still needs independent verification.', '这只是广告里的说法，还需要通过独立渠道核实。'), pair('If stores can sell it, all competitions must allow it.', '只要商店可以卖，所有比赛就都允许使用。')],
      answer: 1,
      explain: pair('Legal sale, safety, and eligibility under sports rules are separate questions. Leave unknown products alone and check the facts with a trusted adult and the event organizer.', '能不能合法销售、用起来安不安全、比赛允不允许使用，是三个不同的问题。先别用来历不明的产品，再和可信任的大人、赛事主办方核实信息。')
    },
    {
      q: pair('Someone takes an unknown pill and can’t be woken. What should you do first?', '有人吃了来历不明的药片，已经叫不醒了。你首先该怎么办？'),
      options: [pair('Wait to see whether the person wakes up.', '等一等，看对方会不会自己醒来。'), pair('Try to make the person vomit.', '想办法让对方吐出来。'), pair('Call emergency services immediately and get a nearby adult to help.', '立即拨打急救电话，并叫附近的大人来帮忙。')],
      answer: 2,
      explain: pair('An unresponsive person needs emergency help now. Call 911 in the U.S. or 120 in mainland China and follow the dispatcher’s instructions.', '叫不醒的人需要立即得到急救。在中国大陆拨 120，在美国拨 911，按接线员的指示做。')
    }
  ];

  return { pair, plan, cases, questions };
})();
