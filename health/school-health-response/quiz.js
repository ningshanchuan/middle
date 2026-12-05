const schoolHealthQuestions = [
  {
    q: { en: 'The science fair is indoors, and respiratory infections are a concern. What can help lower the risk?', zh: '科学展在室内举行，近期需要关注呼吸道传染病。哪种做法有助于降低传播风险？' },
    options: [
      { en: 'Keep the room closed to stop outside air from coming in.', zh: '关紧门窗，挡住室外空气。' },
      { en: 'Ask staff to run the ventilation system and keep handwashing available.', zh: '请工作人员运行通风系统，并保持洗手设施可用。' },
      { en: 'Assume people who look well cannot spread an infection.', zh: '认为看起来健康的人就不会传播感染。' },
      { en: 'Use a scented spray to make the room smell clean.', zh: '喷香氛，让室内闻起来清新。' }
    ],
    answer: 1,
    explain: { en: 'Cleaner indoor air can reduce the spread of some respiratory infections, and handwashing is a separate layer of protection.', zh: '让室内空气更清洁，有助于减少某些呼吸道感染的传播。洗手还能多提供一层防护。' }
  },
  {
    q: { en: 'The nurse says norovirus is one possible cause of vomiting and diarrhea. Which action should be easy for everyone to take before eating?', zh: '校医说，呕吐和腹泻可能与诺如病毒有关。吃东西前，应该让大家方便地做什么？' },
    options: [
      { en: 'Rinse hands quickly with water only.', zh: '只用清水快速冲一下手。' },
      { en: 'Wipe hands on a clean-looking cloth.', zh: '用一块看起来干净的布擦手。' },
      { en: 'Use hand sanitizer only.', zh: '只用免洗洗手液。' },
      { en: 'Wash with soap and running water, scrubbing for at least 20 seconds.', zh: '用肥皂和流动水洗手，搓洗至少 20 秒。' }
    ],
    answer: 3,
    explain: { en: 'Soap and running water help remove norovirus from hands. Hand sanitizer alone works poorly against it.', zh: '用肥皂和流动水洗手，有助于去除手上的诺如病毒。只用免洗洗手液对它效果不好。' }
  },
  {
    q: { en: 'A forwarded screenshot says the fair is canceled. What should you check first?', zh: '一张转发的截图说科学展取消了。首先应该查什么？' },
    options: [
      { en: 'The school’s official channel for a current notice about this event.', zh: '学校的官方渠道上，有没有针对这次活动的最新通知。' },
      { en: 'How many times the screenshot was shared.', zh: '这张截图被转发了多少次。' },
      { en: 'Whether the screenshot has an official-looking logo.', zh: '截图上的标志看起来像不像官方标志。' },
      { en: 'Whether a friend thinks it sounds right.', zh: '朋友觉得这条消息像不像真的。' }
    ],
    answer: 0,
    explain: { en: 'Go to the original source and check the time and the event it applies to. A forwarded image can be old or missing context.', zh: '到原始发布渠道核实发布时间和适用的活动。转发截图可能已经过时，也可能缺少上下文。' }
  },
  {
    q: { en: 'Which message protects privacy and still helps families take action?', zh: '哪条通知既保护隐私，又能帮助家长和学生采取行动？' },
    options: [
      { en: 'A list of absent students and what they reported.', zh: '公布缺席学生的名单和他们报告的症状。' },
      { en: 'A message asking people to guess who got sick first.', zh: '发消息请大家猜猜谁先病倒。' },
      { en: 'A notice pointing to open sinks and the school health office for help.', zh: '告诉大家哪里有可用的洗手池，有需要时怎样联系学校卫生室。' },
      { en: 'A warning that names a student without including their symptoms.', zh: '在提醒里写出一名学生的姓名，但省略症状。' }
    ],
    answer: 2,
    explain: { en: 'People need usable instructions and a private way to ask for help. A name can identify someone even when symptoms are left out.', zh: '大家需要的是能照着做的安排和私下求助的渠道。即使省略症状，姓名也会暴露个人身份。' }
  },
  {
    q: { en: 'A student vomits near the snack table. What is a safe first step for a bystander?', zh: '有学生在零食桌旁呕吐。旁边的同学可以先怎样做？' },
    options: [
      { en: 'Move away from the area and tell a staff member promptly.', zh: '避开受污染的区域，立即告诉工作人员。' },
      { en: 'Wipe it up with napkins and keep serving food.', zh: '用餐巾纸擦干净，继续分发食物。' },
      { en: 'Wait until the fair is over to tell someone.', zh: '等科学展结束后再告诉别人。' },
      { en: 'Take a close-up picture for the group chat.', zh: '走近拍照，把照片发到群里。' }
    ],
    answer: 0,
    explain: { en: 'Staff can keep others away, help the student, and arrange safe cleanup by trained personnel.', zh: '工作人员可以提醒大家避开该处，照顾不舒服的学生，并安排受过培训的人员处理污染。' }
  },
  {
    q: { en: 'The only sink on the first plan closes. Two stocked sinks are still open. How should the plan change?', zh: '原方案中唯一的洗手池停用了。另有两个备好用品的洗手池。该怎样修改方案？' },
    options: [
      { en: 'Keep the old message because it was accurate when written.', zh: '保留旧通知，因为写的时候那条消息是准确的。' },
      { en: 'Tell people to check the closed sink one by one.', zh: '让大家逐个去查看已经停用的洗手池。' },
      { en: 'Stop reminding people to wash.', zh: '停止提醒大家洗手。' },
      { en: 'Ask staff to signpost the open sinks and replace the old directions.', zh: '请工作人员标出可用的洗手池，并更新旧的指引。' }
    ],
    answer: 3,
    explain: { en: 'An update has to reach the people who saw the first notice. Signs to working sinks turn the advice into something people can do.', zh: '还要让看过旧通知的人收到更新。标出可用的洗手池，大家才能照着提醒去做。' }
  },
  {
    q: { en: 'What can a single report of more student absences tell you?', zh: '一份报告显示学生缺席人数增加。这能说明什么？' },
    options: [
      { en: 'Everyone who is absent has the same illness.', zh: '所有缺席的学生都得了同一种病。' },
      { en: 'The increase deserves a closer look from school health staff.', zh: '人数增加值得学校卫生人员进一步了解。' },
      { en: 'The last student to arrive started an outbreak.', zh: '最后到校的学生引起了疫情。' },
      { en: 'The number shows exactly how the illness spread.', zh: '这个数字能准确说明疾病是怎样传播的。' }
    ],
    answer: 1,
    explain: { en: 'An absence count can flag a change. Health staff need more evidence to identify what’s happening.', zh: '缺席人数能提示情况有变化。卫生人员还需要更多信息，才能判断发生了什么。' }
  },
  {
    q: { en: 'Which sign is easiest to act on near a snack station?', zh: '贴在领零食的地方，哪条提醒最容易照做？' },
    options: [
      { en: 'Please be responsible.', zh: '请对自己的行为负责。' },
      { en: 'Healthy choices matter.', zh: '健康的选择很重要。' },
      { en: 'Before you eat, wash with soap at the sinks next to this table.', zh: '吃东西前，请到这张桌子旁的洗手池用肥皂洗手。' },
      { en: 'Remember what the announcement said.', zh: '请记住通知上说的话。' }
    ],
    answer: 2,
    explain: { en: 'The sign gives a moment, a specific action, and a place. Readers can follow it right away.', zh: '这条提醒说清了什么时候洗、怎么洗、到哪里洗。看到的人马上就能照做。' }
  },
  {
    q: { en: 'At home after an illness, how can a student find out when it’s okay to return?', zh: '学生因病在家休息，怎样确认什么时候可以返校？' },
    options: [
      { en: 'Ask a parent or caregiver to check the school’s current guidance.', zh: '请父母或监护人查看学校当前的返校指引。' },
      { en: 'Choose the shortest time mentioned in a group chat.', zh: '选群聊里提到的最短时间。' },
      { en: 'Use the rule from a different school’s old notice.', zh: '照另一所学校以前的通知做。' },
      { en: 'Return as soon as someone asks for help at the fair.', zh: '只要有人请自己去科学展帮忙，就马上返校。' }
    ],
    answer: 0,
    explain: { en: 'Return guidance can depend on symptoms, the illness, and local requirements. Families can ask school health staff about their situation.', zh: '返校要求可能因症状、疾病和当地规定而不同。家长可以向学校卫生人员询问具体情况。' }
  },
  {
    q: { en: 'You start to feel sick at the fair but want to keep the details private. What can you do?', zh: '在科学展上感到不舒服，又想保护自己的隐私，可以怎么办？' },
    options: [
      { en: 'Keep helping at the snack table and hope it passes.', zh: '继续在零食桌帮忙，等不舒服的感觉自己过去。' },
      { en: 'Ask people nearby to guess what illness you have.', zh: '请身边的人猜自己得了什么病。' },
      { en: 'Post your symptoms in the public event chat.', zh: '把症状公布在活动群里。' },
      { en: 'Tell the nurse or another trusted staff member privately.', zh: '私下告诉校医或其他可信任的工作人员。' }
    ],
    answer: 3,
    explain: { en: 'A private report lets an adult help you and contact a caregiver while limiting who hears your health information.', zh: '私下报告，既能让成年人及时帮助你、联系监护人，也能保护你的健康信息。' }
  }
];
