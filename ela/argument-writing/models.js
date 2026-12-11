window.ArgumentModels = (() => {
  const o = (en, zh) => ({en, zh});
  const source = (en, zh, url) => ({en, zh, url});
  const seattle = source('Seattle study · 2018', '西雅图研究 · 2018', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6291308/');
  const aap = source('American Academy of Pediatrics · 2014', '美国儿科学会 · 2014', 'https://pubmed.ncbi.nlm.nih.gov/25156998/');
  const activity = source('CDC · Youth physical activity', '美国疾控中心 · 青少年身体活动', 'https://www.cdc.gov/physical-activity-basics/adding-children-adolescents/what-counts.html');
  const recess = source('CDC and SHAPE America · Recess guide', '美国疾控中心和 SHAPE America · 课间活动指南', 'https://www.cdc.gov/physical-activity-education/media/pdfs/2019_04_25_SchoolRecess_strategies_508tagged.pdf');
  const pew = source('Pew Research Center · 2024', '皮尤研究中心 · 2024', 'https://www.pewresearch.org/short-reads/2024/06/12/72-percent-of-us-high-school-teachers-say-cellphone-distraction-is-a-major-problem-in-the-classroom/');
  const unesco = source('UNESCO · 2023', '联合国教科文组织 · 2023', 'https://www.unesco.org/en/articles/smartphones-school-only-when-they-clearly-support-learning');
  const cdcStart = source('CDC · School start times', '美国疾控中心 · 学校上课时间', 'https://www.cdc.gov/mmwr/preview/mmwrhtml/mm6430a1.htm');
  const cdcSleep = source('CDC · Student sleep', '美国疾控中心 · 学生睡眠', 'https://www.cdc.gov/mmwr/volumes/67/wr/mm6703a1.htm');
  const roles = [
    o('Claim', '论点'), o('Evidence', '论据'), o('Reasoning', '推理'),
    o('Counterclaim', '反方观点'), o('Rebuttal', '反驳'), o('Conclusion', '结论')
  ];
  const garden = [
    {
      sentence:o('Our school should turn the empty lot behind the gym into a garden.', '学校应该把体育馆后面的空地改成菜园。'),
      definition:o('A claim states the position you want readers to accept.', '论点是你希望读者接受的主张。'),
      note:o('This writer names who should act, where and what to build. A reader could reasonably disagree.', '作者说清了谁来做、在哪里做、要做什么。读者可以有不同意见。')
    },
    {
      sentence:o('Last spring, Ms. Ortiz’s class grew 40 pounds of tomatoes and beans in four beds.', '去年春天，奥尔蒂斯老师的班用四个种植箱收获了约 18 千克番茄和豆子。'),
      definition:o('Evidence gives readers something concrete to check.', '论据提供可以核实的材料。'),
      note:o('In this fictional example, a class record could show what was grown, where and how much.', '在这个虚构例子中，可以查班级记录，核实种植地点、作物种类和产量。')
    },
    {
      sentence:o('The beds can be an outdoor lab where classes measure growth and test growing conditions.', '种植箱可以当户外实验室，用来测量作物生长情况，比较种植条件。'),
      definition:o('Reasoning explains how the evidence supports the claim.', '推理说明论据怎样支持论点。'),
      note:o('Growing crops gives science classes a place to run experiments. That explains why the harvest matters.', '有了正在生长的作物，科学课就有了做实验的地方。这就是这次收获的意义。')
    },
    {
      sentence:o('Some people argue that building and caring for a garden would cost too much.', '有人认为，建菜园和日常照料的花费太高。'),
      definition:o('A counterclaim states a fair objection or an opposing position.', '反方观点是合理的异议或相反的立场。'),
      note:o('Cost and upkeep are concerns a school can take seriously. “Some people argue” signals the change of viewpoint.', '花费和维护都是学校要考虑的问题。“Some people argue”提示下文转到反方观点。')
    },
    {
      sentence:o('However, four beds cost under $300, and the garden club offered to water them over summer.', '不过，四个种植箱不到 300 美元，园艺社也愿意在暑假浇水。'),
      definition:o('A rebuttal answers an objection with evidence, reasoning or a practical solution.', '反驳用论据、推理或可行的方案来回应异议。'),
      note:o('The price answers the cost concern. The club’s offer answers the question of who will water.', '报价回应了费用问题。园艺社的承诺说明了谁来负责浇水。')
    },
    {
      sentence:o('A small garden can become a whole new classroom. Let’s start digging this spring.', '小小的菜园也能成为新课堂。今年春天就动手吧。'),
      definition:o('A conclusion draws the argument together and can suggest a next step.', '结论收束全文，也可以提出下一步行动。'),
      note:o('The writer brings back the benefit of the garden and names a time to begin.', '作者回到菜园能带来的好处，并提出开工的时间。')
    }
  ];
  const fallacies = [
    {name:o('Bandwagon', '从众谬误'), note:o('Treating popularity as proof. “Everyone buys these shoes, so they must be the best.”', '把受欢迎当成证据。“大家都买这款鞋，所以它一定最好。”')},
    {name:o('Ad hominem', '人身攻击'), note:o('Attacking a person to dismiss an idea. “Ignore her plan. She’s bad at basketball.”', '攻击提出观点的人，以此否定观点。“别听她的方案，她篮球打得差。”')},
    {name:o('Either-or', '非此即彼'), note:o('Presenting only two choices when others exist. “Cancel homework or students will never have free time.”', '明明还有别的办法，却只摆出两个选项。“要么取消作业，要么学生永远没有空闲。”')},
    {name:o('Slippery slope', '滑坡谬误'), note:o('Predicting a chain of events without support. “Choose one book today and soon students will run the school.”', '没有证据就认定事情会一路发展下去。“今天让学生选一本书，很快学校就由学生说了算。”')},
    {name:o('Hasty generalization', '以偏概全'), note:o('Drawing a broad conclusion from too few cases. “One bus was late, so buses are always late.”', '凭太少的例子下普遍结论。“有一班车迟到了，所以校车总是迟到。”')}
  ];
  const chart = [
    { value:82, label:o('Public middle and high schools starting before 8:30 a.m. · 2011–12', '8:30 前上课的公立初中和高中 · 2011—2012 学年'),
      quote:o('In 2011–12, about 82% of U.S. public middle and high schools started before 8:30 a.m.', '2011—2012 学年，美国约 82% 的公立初中和高中在早上 8:30 前上课。'),
      source:cdcStart },
    { value:58, label:o('Middle school students with short sleep · 2015, nine states', '睡眠不足的初中生 · 2015 年，9 个州'),
      quote:o('In a 2015 survey across nine states, about 58% of middle school students reported short sleep.', '2015 年，9 个州的调查显示，约 58% 的初中生自报睡眠不足。'),
      source:cdcSleep },
    { value:73, label:o('High school students with short sleep · 2015, national survey', '睡眠不足的高中生 · 2015 年，全国调查'),
      quote:o('In a 2015 national survey, about 73% of U.S. high school students reported short sleep.', '2015 年的全国调查显示，约 73% 的美国高中生自报睡眠不足。'),
      source:cdcSleep }
  ];

  const card = (label, fact, reason, ref) => ({label, fact, reason, ref});
  const topics = [
    {
      label:o('School start', '上课时间'),
      positions:[
        {
          label:o('Try a later bell', '试行晚点上课'),
          claim:o('Our district should test an 8:45 a.m. start at one school.', '本学区应该先在一所学校试行早上 8:45 上课。'),
          cards:[
            card(o('Seattle sleep study', '西雅图睡眠研究'),
              o('In two Seattle high schools, median sleep rose by 34 minutes after a later start.', '西雅图两所高中推迟上课后，学生的睡眠时长中位数增加了 34 分钟。'),
              o('The Seattle result gives our district a reason to test whether local students gain sleep too.', '西雅图的结果支持本地先试行，再看这里的学生能否也多睡一会儿。'), seattle),
            card(o('Pediatricians’ advice', '儿科专家建议'),
              o('In 2014, the American Academy of Pediatrics recommended starts of 8:30 a.m. or later.', '2014 年，美国儿科学会建议学校不早于 8:30 上课。'),
              o('The recommendation gives our district a starting point for choosing a trial schedule.', '这项建议为本学区拟定试行时间提供了参考。'), aap)
          ],
          counter:o('Some families worry that a later bell could push sports practice into the evening.', '有些家庭担心，推迟上课会让体育训练拖到晚上。'),
          rebuttal:o('That could be a problem. However, the school could move some practices to lunch during the trial.', '这个顾虑有道理。不过，试行期间，学校可以把部分训练改到午间。'),
          conclusion:o('Therefore, run a short trial and record changes in sleep and practice schedules.', '因此，可以短期试行，记录睡眠和训练安排的变化。')
        },
        {
          label:o('Keep the current bell', '保留现有时间'),
          claim:o('Our district should keep the current bell while it checks how a delay would affect families.', '本学区应该先保留现有时间，同时调查推迟上课会怎样影响家庭。'),
          cards:[
            card(o('Sample bus plan', '校车安排示例'),
              o('Imagine the same bus serves two schools. The current schedule gives it 15 minutes between routes.', '假设两所学校共用一辆校车，目前两条线路间只留了 15 分钟。'),
              o('If routes then overlap, the district would need another bus or a different timetable.', '如果两条线路的时间发生重叠，学区就需要另派校车或重排时间。')),
            card(o('Sample practice schedule', '训练时间示例'),
              o('Suppose practice now ends at 4:30. A 55-minute delay would move the end to 5:25.', '假设训练现在 4:30 结束。若整体推迟 55 分钟，就会改到 5:25。'),
              o('That change could affect rides home, so a proposal should include a pickup plan.', '这个变化可能影响接送，因此提案要包括放学后的接送安排。'))
          ],
          counter:o('Supporters of a later bell point to the extra sleep measured in Seattle.', '支持晚点上课的人指出，西雅图研究测到了睡眠时间的增加。'),
          rebuttal:o('The sleep gain is worth considering. However, we should check which local schedules would need to change.', '多睡一会儿值得考虑。不过，应先弄清本地有哪些安排需要调整。'),
          conclusion:o('Therefore, collect local travel and activity schedules before setting a new bell time.', '因此，确定新的上课时间前，先收集本地交通和活动时间表。')
        }
      ]
    },
    {
      label:o('Daily recess', '课间活动'),
      positions:[
        {
          label:o('Add a 20-minute recess', '增加 20 分钟课间活动'),
          claim:o('Our middle school should try a 20-minute activity break each day.', '我们学校应该试行每天 20 分钟的课间活动。'),
          cards:[
            card(o('Recess guidance', '课间活动指南'),
              o('CDC and SHAPE America suggest a daily activity period for middle and high school students.', '美国疾控中心和 SHAPE America 建议初高中每天安排一段身体活动时间。'),
              o('A scheduled break would give students time to move during the school day.', '把这段时间排进课表，学生在校就有机会活动。'), recess),
            card(o('Daily activity target', '每日活动建议'),
              o('CDC guidance calls for 60 minutes of daily physical activity for ages 6–17.', '美国疾控中心建议 6—17 岁学生每天至少进行 60 分钟身体活动。'),
              o('An active recess can help students reach that daily target.', '安排能活动身体的课间休息，可以帮助学生达到每天的活动目标。'), activity)
          ],
          counter:o('Some teachers worry that recess would take time away from lessons.', '有老师担心，课间活动会占用上课时间。'),
          rebuttal:o('However, the school could try a break after lunch and track its effect on class time.', '不过，学校可以先在午饭后试行，记录它对上课时间的影响。'),
          conclusion:o('Start with a short trial before changing the timetable for the whole year.', '先短期试行，再决定是否调整全年的课表。')
        },
        {
          label:o('Keep the timetable', '保留现有课表'),
          claim:o('Our school should add movement within the current timetable.', '学校应该在现有课表内增加活动机会。'),
          cards:[
            card(o('Time-budget calculation', '课时计算'),
              o('Twenty minutes a day adds up to 60 hours in a 180-day school year.', '按一学年 180 天算，每天 20 分钟累计是 60 小时。'),
              o('Those hours matter if the school would take all the time from existing classes.', '如果这些时间全从现有课程里调出，就要考虑课时减少的影响。')),
            card(o('Sample lesson plan', '课堂安排示例'),
              o('A sample vocabulary lesson gives students five minutes to walk between word stations.', '一份词汇课示例安排学生用 5 分钟走到不同站点认读单词。'),
              o('An activity like this can fit movement into time already set aside for learning.', '这种设计能把活动融入已有的学习时间。'))
          ],
          counter:o('Supporters of recess want time for free play and longer stretches of movement.', '支持增设课间活动的人希望有自由玩耍和连续活动的时间。'),
          rebuttal:o('That is a benefit. However, teachers can add movement now while the school plans longer breaks.', '这是个好处。不过，在学校筹划更长的活动时间时，教师现在就能把活动融入课堂。'),
          conclusion:o('Try movement breaks in class and record how much activity time they add.', '先在课堂上试行短时活动，并记录增加了多少活动时间。')
        }
      ]
    },
    {
      label:o('Phones at school', '在校使用手机'),
      positions:[
        {
          label:o('Put phones away', '在校收起手机'),
          claim:o('Our school should ask students to keep personal phones away during the school day.', '学校应该要求学生在校期间收起个人手机。'),
          cards:[
            card(o('Pew teacher survey', '皮尤教师调查'),
              o('In a 2024 Pew survey, 72% of U.S. public high school teachers called phone distraction a major problem.', '皮尤 2024 年的调查中，72% 的美国公立高中教师认为手机分心是严重问题。'),
              o('The answers identify a classroom concern the school can check in its own survey.', '这项调查指出了一个课堂问题，学校可以调查本地是否也有类似情况。'), pew),
            card(o('UNESCO report', '联合国教科文组织报告'),
              o('UNESCO’s 2023 education report describes how phones can distract students during class.', '联合国教科文组织 2023 年的教育报告指出，手机可能分散学生的课堂注意力。'),
              o('Putting phones away during class can reduce chances to check messages mid-lesson.', '上课时收起手机，可以减少学生中途查看消息的机会。'), unesco)
          ],
          counter:o('Some families want a quick way to reach their children in emergencies.', '有些家庭希望遇到紧急情况时能很快联系到孩子。'),
          rebuttal:o('However, the school can set up an office contact and arrange exceptions for individual needs.', '不过，学校可以设立办公室联络方式，也可以为个别需要作出例外安排。'),
          conclusion:o('Test the rule and ask teachers and families how well it works.', '先试行这项规定，再请教师和家庭反馈效果。')
        },
        {
          label:o('Allow guided use', '允许在指导下使用'),
          claim:o('Our school should allow students to use phones for tasks a teacher approves.', '学生应该可以用手机完成教师批准的学习任务。'),
          cards:[
            card(o('UNESCO guidance', '联合国教科文组织指导意见'),
              o('UNESCO recommends using technology in class when it clearly supports learning.', '联合国教科文组织建议在技术确实有助于学习时使用它。'),
              o('A teacher can approve a tool when it serves a clear task, such as looking up a word.', '当工具能完成明确的任务，比如查单词时，教师可以批准使用。'), unesco),
            card(o('Sample lab activity', '实验课示例'),
              o('In a sample science lesson, students photograph their plants and compare growth over time.', '在一节科学示例课上，学生给植物拍照，比较它们一段时间内的生长变化。'),
              o('In this lesson, the phone’s camera lets students record evidence they can compare later.', '这节课中，手机相机可以记录材料，供学生之后对照。'))
          ],
          counter:o('Other teachers worry that messages and games will interrupt instruction.', '也有老师担心消息和游戏会打断教学。'),
          rebuttal:o('However, teachers can set a short window for the task and then have students put phones away.', '不过，教师可以规定任务的使用时段，完成后请学生收起手机。'),
          conclusion:o('Try a few guided tasks and record how students use the phones.', '先试行几个有指导的任务，记录学生怎样使用手机。')
        }
      ]
    }
  ];
  return {roles, garden, fallacies, chart, topics, activity, aap};
})();
