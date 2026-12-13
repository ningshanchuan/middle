'use strict';

const YouthFutures = (() => {
  const pair = (en, zh) => ({ en, zh });
  const step = (hours, bus, action, milestone) => ({ hours, bus, action, milestone });
  const routes = {
    assistant: [
      step(3, true, pair('Observe the checkout desk with staff permission.', '征得工作人员同意后，到借还台观察。'),
        pair('By Friday, note two ways staff make borrowing easier.', '到周五为止，记下工作人员方便读者借书的两种做法。')),
      step(1, false, pair('Practice explaining how to borrow a book using the library’s public guide.', '参考图书馆公开的借阅指南，练习讲解怎么借书。'),
        pair('By Friday, explain the steps to someone at home and revise one unclear step.', '到周五为止，给家人讲一遍借书步骤，改清楚一个没讲明白的地方。'))
    ],
    technician: [
      step(4, true, pair('Visit a library to see how staff label and catalog books.', '到图书馆了解工作人员怎样给书贴标签、编目录。'),
        pair('By Friday, explain how two pieces of information in a catalog help people find a book.', '到周五为止，选出目录中的两项信息，说明它们怎么帮助读者找书。')),
      step(2, false, pair('Make a mini catalog using five books or public book descriptions.', '用五本书或公开的图书简介编一份小目录。'),
        pair('By Friday, catalog five titles and test whether someone at home can find one by topic.', '到周五为止，把五本书编进目录，请家人按主题试找其中一本。'))
    ],
    librarian: [
      step(3, true, pair('Take a prearranged tour of a reference desk.', '按事先约好的时间，参观图书馆咨询台。'),
        pair('By Friday, write down one question a librarian asks to narrow a search.', '到周五为止，记下图书馆员为缩小查找范围所问的一个问题。')),
      step(2, false, pair('Use a public library guide to find two sources on a topic you care about.', '借助图书馆的公开检索指南，为自己感兴趣的话题找两份资料。'),
        pair('By Friday, choose the stronger source and explain how you checked it.', '到周五为止，选出更可靠的一份资料，说明自己是怎么查证的。'))
    ]
  };

  const scenarios = {
    usual: { hours: 4, bus: true, description: pair('Lin Yu has four hours to explore. The bus is running.', '林雨本周有四个小时可以探索职业，公交正常运行。') },
    family: { hours: 2, bus: true, description: pair('Family duties leave Lin Yu two hours. The bus is running.', '林雨本周要多做些家务，只剩两个小时可以探索职业。公交正常运行。') },
    bus: { hours: 4, bus: false, description: pair('Lin Yu has four hours, but the bus is suspended. There’s no other ride this week.', '林雨本周有四个小时，但公交停运了，这周也没有别的车可搭。') }
  };

  const copy = {
    planNames: [pair('Plan A', '方案 A'), pair('Plan B', '方案 B')],
    cost: pair('{hours} {unit} · bus needed', '{hours} 小时 · 需要坐公交'),
    homeCost: pair('{hours} {unit} · can do at home', '{hours} 小时 · 在家可做'),
    fit: pair('Fits this week, with {hours} {unit} left.', '这周做得了，还剩 {hours} 小时。'),
    over: pair('Over budget by {hours} {unit}. Try a shorter first step.', '超出 {hours} 小时。试试更省时的第一步。'),
    blocked: pair('The bus is unavailable. Try a step you can do at home.', '公交停运了。试试在家就能做的活动。'),
    neitherFits: pair('Both plans need changes. Can you find a first step that works for each route?', '两份方案都需要调整。能为每条路线选出这周做得了的第一步吗？'),
    oneFits: pair('One plan fits. Revise the other so Lin Yu has two options to compare.', '有一份方案可行。再调整另一份，林雨就有两个可行的选择可以比较。'),
    bothFit: pair('Both plans fit. Compare what Lin Yu could learn from each first step.', '两份方案都可行。比较一下，林雨分别可以从第一步中学到什么。'),
    choose: pair('Choose a plan and a reason. Then try changing the situation to test your choice.', '选一份方案，再选一个理由。然后改变情境，检验你的选择。'),
    revise: pair('This plan needs a change before Lin Yu can start. Use the feedback above to revise its first step.', '林雨现在还不能按这份方案行动。参考上面的提示，调整第一步。'),
    time: pair('This plan leaves {hours} {unit} free. Check whether that is enough for Lin Yu’s other responsibilities.', '这份方案还剩 {hours} 小时。想想这些时间够不够林雨处理其他事务。'),
    access: pair('This step works without a bus. If transport changes again, Lin Yu can keep working toward the same milestone.', '这一步不用坐公交。即使交通情况再变，林雨也能继续朝着本周的目标努力。'),
    accessConflict: pair('This step still needs a bus. Try a home-based step if getting there is your main concern.', '这一步还需要坐公交。如果最担心交通，就试试在家能做的活动。'),
    skill: pair('The milestone above gives Lin Yu evidence of what she tried. Which skill could she use again in a different setting?', '上面的本周目标能帮林雨留下实际体验的记录。哪项技能还能用到别的地方？'),
    image: pair('Middle and high school students listen to a guide at the Library of Congress.', '中学生在美国国会图书馆听导览员讲解。'),
    language: pair('Lesson language', '课程语言'),
    voice: pair('Read-aloud settings', '朗读设置')
  };

  const quizItem = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    quizItem(
      pair('Which source can tell Lin Yu what a particular local training program requires?', '林雨想知道当地某个培训项目的报名要求，该查什么资料？'),
      [pair('The program’s current official admissions page', '该项目最新的官方招生页面'),
        pair('An old post by someone who went to another school', '别的学校一位学生多年前发的帖子'),
        pair('A photo of a busy library', '图书馆里人来人往的一张照片'),
        pair('A national summary of typical training alone', '一份只介绍全国常见培训情况的资料')],
      pair('A national profile is a starting point. Use the provider’s current official material for its own deadlines, prerequisites, and costs.', '全国性的职业介绍可以帮你入门。要确认报名时间、条件和费用，请查该项目最新的官方资料。')
    ),
    quizItem(
      pair('Which pair matches the typical U.S. pathways described by BLS?', '哪一组符合美国劳工统计局介绍的典型入职路径？'),
      [pair('Assistants usually need a high school diploma or equivalent plus short training. Technicians usually need a certificate after high school.', '助理通常需要高中毕业或同等学历，再接受短期培训。技术员通常需要在高中毕业后取得相关证书。'),
        pair('Both roles always require a master’s degree.', '两个岗位都必须拥有硕士学位。'),
        pair('Technicians only need short training. Assistants need a master’s degree.', '技术员只需短期培训。助理需要硕士学位。'),
        pair('Both roles require a teaching license.', '两个岗位都需要教师资格证。')],
      pair('The U.S. profiles distinguish these roles. A typical route gives you a starting point for checking a specific job or program.', '美国的职业资料区分了这两个岗位。了解典型路径后，还要核对具体岗位或项目的要求。')
    ),
    quizItem(
      pair('Family duties leave Lin Yu two hours. Which activity can she do this week to learn about a library technician’s job?', '家务做完后只剩两个小时。林雨本周可以做哪项活动，了解图书馆技术员的工作？'),
      [pair('Make and test a five-book catalog at home in two hours.', '用两个小时在家给五本书编目录，再试试好不好用。'),
        pair('Keep the four-hour visit and hope for extra time.', '保留四小时的参观安排，希望到时多出一点时间。'),
        pair('Plan two separate three-hour visits.', '安排两次参观，每次三个小时。'),
        pair('Spend this week waiting for a job offer.', '这周只等用人单位发来录用通知。')],
      pair('The mini catalog fits the available time and gives Lin Yu a way to practice organizing information.', '编小目录不超过两个小时，还能让林雨练习整理信息。')
    ),
    quizItem(
      pair('Which milestone can Lin Yu check off by a clear deadline?', '哪个阶段目标有明确的期限，而且能检查是否完成？'),
      [pair('By Friday, catalog five books and test whether someone can find one by topic.', '到周五为止，给五本书编目录，并请人按主题试找其中一本。'),
        pair('Find a perfect job someday.', '有一天找到一份完美的工作。'),
        pair('Spend more time learning whenever possible.', '有空就多学一点。'),
        pair('Get better at everything by next year.', '到明年，所有事情都比现在做得好。')],
      pair('A milestone names a deadline, an action, and a result you can check.', '一个清楚的阶段目标会说明什么时候完成、做什么，以及怎样检查结果。')
    ),
    quizItem(
      pair('Which is the strongest evidence that a library role might suit Lin Yu?', '哪条证据最能说明某个图书馆岗位可能适合林雨？'),
      [pair('She enjoyed testing a catalog and fixed entries that a reader could not find.', '她喜欢测试目录，还把读者找不到的条目改清楚了。'),
        pair('Someone said the role suits people of her gender.', '有人说，这个岗位适合她这个性别的人。'),
        pair('Her friend likes how the uniform looks.', '朋友觉得这个岗位的制服好看。'),
        pair('The job title sounded impressive.', '这个岗位的名称听起来很厉害。')],
      pair('After testing a catalog, Lin Yu can ask herself whether she liked the work and wants to learn more about it.', '试用目录以后，林雨可以想想自己喜不喜欢这项工作，还想不想多了解一些。')
    ),
    quizItem(
      pair('Which example shows a transferable skill?', '哪个例子体现了可迁移技能？'),
      [pair('Lin Yu uses what she learned about cataloging to organize a community group’s supplies.', '林雨用学到的编目方法给社区小组整理物资。'),
        pair('Lin Yu remembers the address of one library.', '林雨记住了一家图书馆的地址。'),
        pair('Lin Yu keeps a bus ticket from her visit.', '林雨保留了参观那天的车票。'),
        pair('Lin Yu saves the name of one library employee.', '林雨保存了一位图书馆工作人员的姓名。')],
      pair('Organizing information helps in both settings. That is what makes the skill transferable.', '整理信息的本领在两种情境中都能用得上，因此它是可迁移技能。')
    ),
    quizItem(
      pair('Lin Yu can finish both draft plans. What’s a good reason to choose one first?', '两份备选方案都能完成，先选哪一份，可以看什么？'),
      [pair('It lets her test the skill she most wants to learn about this week.', '它能让她体验这周最想了解的那项技能。'),
        pair('Someone says everyone should choose that route.', '有人说人人都应该选这条路线。'),
        pair('It has the longest trip.', '它要花最多的时间在路上。'),
        pair('It would settle her entire future today.', '它能让她今天就把一辈子的事定下来。')],
      pair('If both plans fit, Lin Yu can start with the one that lets her try the skill she most wants to learn about. After the activity, she can review her choice.', '两份方案都可行时，可以先试试自己最想了解的那项技能。做完活动后，再想想这个选择是否合适。')
    ),
    quizItem(
      pair('The library introduces a new catalog. Which response puts lifelong learning into practice?', '图书馆换了新的目录系统。哪种做法体现了终身学习？'),
      [pair('Try the new tools with a guide, ask questions, then practice with a real search.', '跟着指南试用新工具，遇到问题就请教，再实际查一次资料。'),
        pair('Keep using the retired system forever.', '一直用已经停用的旧系统。'),
        pair('Wait for someone else to do every search.', '每次查资料都等别人来做。'),
        pair('Memorize the name of the system and stop there.', '只记住系统的名字就算学会了。')],
      pair('Learning continues as tools and needs change. Practice and feedback help turn new information into a skill.', '工具和需求会变，学习也要继续。通过实践和反馈，可以把新知识变成自己的本领。')
    ),
    quizItem(
      pair('Which step makes a bilingual library guide more useful to the community?', '怎样做，才能让双语图书馆指南更好地服务社区？'),
      [pair('Ask readers where they get stuck, test the guide with them, and revise it.', '问读者在哪里遇到困难，请他们试用指南，再根据反馈修改。'),
        pair('Publish every reader’s name and contact information.', '公开所有参与读者的姓名和联系方式。'),
        pair('Choose the most decorative cover before asking what readers need.', '先选最花哨的封面，再考虑读者需要什么。'),
        pair('Count how many copies were printed and stop there.', '只统计印了多少份。')],
      pair('Ask readers which places in the library were hard to find. Then see whether they can find those places using the guide.', '先问读者在馆里什么地方最难找，再请他们用指南找一找。')
    )
  ];

  return { pair, routes, scenarios, copy, quiz };
})();
