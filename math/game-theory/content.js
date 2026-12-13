window.GameTheory = (() => {
  const text = (en, zh) => ({ en, zh });
  const horses = [text('Fast', '上等马'), text('Medium', '中等马'), text('Slow', '下等马')];
  const you = text('You', '你');
  const partner = text('Partner', '搭档');
  const chores = [[3, 3], [0, 5], [5, 0], [1, 1]];
  const scenes = {
    beach: {
      name: text('Beach carts', '海滩餐车'),
      story: text('Two ice cream carts draw a crowd when they park together. The pier is busier.', '两辆冰淇淋车停在一起更能招揽客人。码头比木栈道热闹。'),
      choices: [text('Pier', '码头'), text('Boardwalk', '木栈道')],
      scores: [[4, 4], [2, 1], [1, 2], [3, 3]],
      insight: text('Either spot works if both agree. The pier gives each cart more points.', '只要两辆车约好停在同一处，两种选法都稳定。停在码头各自得分更高。')
    },
    chores: {
      name: text('Cleanup', '收拾场地'),
      story: text('After practice, each player decides whether to help clean up. Each score depends on both choices.', '练球后，两个人各自决定要不要出力收拾。各自的得分取决于两人的选择。'),
      choices: [text('Help', '出力'), text('Skip', '不出力')],
      scores: chores,
      insight: text('Both skipping is stable. If both helped, each would get 3 points instead of 1.', '两人都不出力是稳定的。一起出力各得 3 分，一起不出力却只各得 1 分。')
    },
    road: {
      name: text('Narrow road', '狭窄道路'),
      story: text('Two drivers reach one narrow lane. They can wait or try to go first.', '两位司机在一段窄路两头相遇。两人都可以等一等，也可以抢先通行。'),
      choices: [text('Wait', '等一等'), text('Go first', '抢先走')],
      scores: [[2, 2], [1, 4], [4, 1], [0, 0]],
      insight: text('Either driver can go first if the other waits. Both going gives the lowest scores.', '一方先走，另一方等待，两种安排都稳定。两人都抢先时，得分最低。')
    }
  };
  const partners = {
    echo: { name: text('Echo', '回声'), rule: text('Copies your last move. Starts by helping.', '第一轮先出力，以后照着你上一轮的做法。'), move: history => history.at(-1)?.[0] ?? 0 },
    helper: { name: text('Helper', '帮帮'), rule: text('Helps every round.', '每轮都出力。'), move: () => 0 },
    skipper: { name: text('Skipper', '溜溜'), rule: text('Skips every round.', '每轮都不出力。'), move: () => 1 },
    keeper: { name: text('Long Memory', '长记性'), rule: text('Helps until you skip once. Then skips for the rest of the match.', '先出力。只要你不出力一次，接下来的轮次就都不出力。'), move: history => +history.some(([move]) => move === 1) }
  };
  const throws = [text('Rock', '石头'), text('Paper', '布'), text('Scissors', '剪刀')];
  const fishing = {
    open: { name: text('Open fishing', '自由捕捞'), rule: text('The other two households each try to catch 2 fish per season.', '另外两户每季各想捕 2 条鱼。') },
    quota: { name: text('Catch limit', '限额捕捞'), rule: text('Each household can take 1 fish per season.', '每户每季最多捕 1 条。') },
    turns: { name: text('Take turns', '轮流捕捞'), rule: text('Only one household fishes per season and can take 3 fish.', '每季只让一户捕鱼，最多捕 3 条。') }
  };

  const quiz = [
    {
      q: text('Against the king’s fixed order, which lineup wins two races for Tian Ji?', '齐王顺序不变，田忌按哪种顺序能赢两场？'),
      options: [text('Slow, fast, medium', '下、上、中'), text('Fast, medium, slow', '上、中、下'), text('Medium, fast, slow', '中、上、下')], answer: 0,
      explain: text('The slow horse loses first. Tian Ji’s faster horses beat the king’s remaining horses.', '下等马先输一场。田忌的上等马赢齐王的中等马，中等马赢齐王的下等马。')
    },
    {
      q: text('The payoff box shows (2, 4). Your number comes first. Who earns 4 points?', '收益格显示（2，4），你的分数在前。谁得 4 分？'),
      options: [text('Your partner', '搭档'), text('You', '你'), text('Both players', '两人都得 4 分')], answer: 0,
      explain: text('You earn 2 points. The second number is your partner’s score.', '你得 2 分。第二个数是搭档的得分。')
    },
    {
      q: text('Your partner waits. Going first gives you 4 points and waiting gives 2. Which is your best reply?', '对方等待。你先走得 4 分，等待得 2 分。你的最佳回应是什么？'),
      options: [text('Go first', '先走'), text('Wait', '等待'), text('Both give the same score', '两种选择得分相同')], answer: 0,
      explain: text('Keep their move fixed. Going first gives you the higher score.', '对方的做法保持不变。你先走，得分更高。')
    },
    {
      q: text('What makes a box a Nash equilibrium?', '哪种情况下，一个格子代表纳什均衡？'),
      options: [text('Neither player gains by switching alone', '谁单独改变选择都不能多得分'), text('The two scores always match', '两人得分总是相等'), text('The scores have the largest sum', '两人分数之和最大')], answer: 0,
      explain: text('Check each player’s score with the other move fixed. A solo switch can’t help either player.', '分别固定对方的选择来比较。两人都无法通过单独改变选择来提高得分。')
    },
    {
      q: text('Why can both players miss out in the one-round cleanup game?', '只玩一轮收拾场地游戏，两人为什么可能都吃亏？'),
      options: [text('Skipping pays more either way, but both helping beats both skipping', '自己不出力总能多得分，可一起出力比一起不出力更好'), text('Helping always pays more for one player', '对一个人来说，出力总能多得分'), text('Both earn the most if they skip', '一起不出力时，两人都得最高分')], answer: 0,
      explain: text('Both skipping earns 1 point each. Both helping earns 3 points each.', '两人都不出力，各得 1 分。两人都出力，各得 3 分。')
    },
    {
      q: text('Echo helped in round one, and you skipped. What will Echo do in round two?', '第一轮，回声出力而你不出力。第二轮回声会怎么做？'),
      options: [text('Skip', '不出力'), text('Help', '出力'), text('Pick randomly', '随机选')], answer: 0,
      explain: text('Echo copies your last move. Repeating a game lets earlier choices affect later ones.', '回声会照着你上一轮的做法。反复玩时，先前的选择会影响之后的选择。')
    },
    {
      q: text('Which plan keeps a rock-paper-scissors opponent from getting a lasting edge?', '猜拳时，哪种做法能让对手无法长期占上风？'),
      options: [text('Draw each throw independently with equal chances', '每次独立随机抽取，三种手势机会相同'), text('Cycle through the three throws in order', '按固定顺序轮着出三种手势'), text('Always throw scissors', '一直出剪刀')], answer: 0,
      explain: text('When each throw is independent and equally likely to be rock, paper, or scissors, any move by the opponent has a one-third chance of winning, losing, or tying.', '每次都是独立的等概率抽取。对手出任何手势，赢、输、平的概率都各为三分之一。')
    },
    {
      q: text('In a two-side traffic model, what matters most when everyone needs to pass safely?', '在只能选左侧或右侧通行的模型里，大家怎样才能安全通行？'),
      options: [text('Everyone follows the same side rule', '大家遵守同一条靠边通行规则'), text('Everyone chooses a side at random', '大家随机选边'), text('Every driver uses their favorite side', '每位司机走自己喜欢的一侧')], answer: 0,
      explain: text('People coordinate by following one shared rule. Either side can work in the model.', '大家遵守同一条规则，就能协调行动。在模型里，统一靠左或统一靠右都可行。')
    },
    {
      q: text('Why can a catch limit help the pond last?', '捕鱼限额为什么能让鱼塘撑得更久？'),
      options: [text('More fish remained to produce new fish', '留下更多鱼来繁殖'), text('Each household caught more fish every season', '每户每季捕到的鱼更多了'), text('The pond could hold more than 12 fish', '鱼塘能容纳超过 12 条鱼了')], answer: 0,
      explain: text('The limit leaves fish in the pond. With zero fish left, this model has no regrowth.', '限额让鱼塘里有鱼留下来。这个模型里，一条鱼都不剩就无法繁殖。')
    }
  ];

  const videos = [
    {
      type: 'youtube', yt: 'PCcVODWm-oY',
      ...text('Crash Course Economics · Spot the dilemma when two companies each choose a price.', 'Crash Course 经济学：两家公司各自定价，找找其中的困境。'),
      credit: 'Crash Course', page: 'https://thecrashcourse.com/courses/game-theory-and-oligopoly-crash-course-economics-26/', license: 'YouTube'
    },
    {
      type: 'youtube', yt: 'nM3rTU927io',
      ...text('Open Yale Courses · Watch how a game can lead both players to a worse outcome.', '耶鲁大学公开课：看看为什么两位玩家都会落到较差的结果。'),
      credit: 'Open Yale Courses', page: 'https://oyc.yale.edu/economics/econ-159/lecture-1', license: 'YouTube'
    }
  ];

  return { text, horses, you, partner, chores, scenes, partners, throws, fishing, quiz, videos };
})();
