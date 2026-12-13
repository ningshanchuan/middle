(() => {
  const o = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const $ = Lab.$;
  const $$ = Lab.$$;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const text = (tag, t) => '<' + tag + ' data-zh="' + esc(t.zh) + '">' + esc(t.en) + '</' + tag + '>';
  const readPool = items => Lab.registerPool(items.flatMap(t => [[t.en, 'en'], [t.zh, 'zh']]));
  const show = (host, index) => Array.from(host.children).forEach((el, i) => el.setAttribute('aria-hidden', String(i !== index)));

  // Closed teaching cards still need recordings when the student opens them.
  readPool($$('.ae details [data-zh]')
    .filter(el => !el.closest('[data-noread]'))
    .map(el => o(el.textContent, el.dataset.zh)));

  const EV = [
    { a:'for', w:3, name:o('Seattle study', '西雅图研究'),
      claim:o('After the bell moved to 8:45, median school-night sleep rose by 34 minutes.', '上课推迟到 8:45 后，上学日夜间的睡眠中位数多了 34 分钟。'),
      why:o('The researchers measured sleep at two schools. That directly connects start times and sleep.', '研究团队测量了两所学校学生的睡眠，材料直接涉及上课时间与睡眠。') },
    { a:'against', w:2, name:o('Bus schedules', '校车安排'),
      claim:o('A later bell can affect bus routes, sports practices and after-school jobs.', '晚点上课可能影响校车路线、体育训练和课后工作。'),
      why:o('This is a practical concern. Local route costs and schedules would show how large it is.', '这是实际的顾虑。要判断影响有多大，可以查看本地路线的费用和时间表。') },
    { a:'for', w:1, name:o('One student', '一名学生'),
      claim:o('“My cousin falls asleep in first period.”', '“我表姐第一节课会睡着。”'),
      why:o('An anecdote is one person’s story. This example tells us only about one student who gets tired in class.', '个例说的是一个人的经历。这个例子只说明有一名学生上课会犯困。') },
    { a:'for', w:3, name:o('Doctors’ advice', '医生的建议'),
      claim:o('In 2014, the American Academy of Pediatrics urged schools to start at 8:30 or later.', '2014 年，美国儿科学会建议初中和高中在 8:30 或之后上课。'),
      why:o('The American Academy of Pediatrics uses research to recommend when schools should start.', '美国儿科学会根据研究提出了上课时间的建议。') },
    { a:'for', w:3, name:o('Body clock', '生物钟'),
      claim:o('Sleep timing shifts later during puberty. Many teens have trouble falling asleep before 11 p.m.', '青春期的入睡时间往往后移。许多青少年晚上 11 点前难以入睡。'),
      why:o('Sleep research helps explain why delaying the first bell could give teens more sleep.', '睡眠研究解释了为什么晚点上课可能让青少年多睡一会儿。') },
    { a:'for', w:2, name:o('Sample survey', '假设的调查'),
      claim:o('Suppose 70% of 200 students surveyed say they feel tired in first period.', '假设接受调查的 200 名学生中，有 70% 说第一节课会犯困。'),
      why:o('A local survey could show how common tiredness is. Students report their own feelings.', '本校调查能反映犯困是否普遍。这些数据来自学生的自我报告。') },
    { a:'out', w:0, name:o('Friday pizza', '周五的披萨'),
      claim:o('“The cafeteria serves pizza on Fridays.”', '“食堂星期五供应披萨。”'),
      why:o('A menu could confirm this fact. The fact has no bearing on start times.', '菜单可以核实这个事实，但它跟上课时间无关。') },
    { a:'out', w:0, name:o('Stereotype', '刻板印象'),
      claim:o('“Kids today are just lazy.”', '“现在的小孩就是懒。”'),
      why:o('This makes a sweeping judgment about students and gives no evidence.', '这句话笼统地评价学生，没有给出论据。') },
    { a:'out', w:0, name:o('A feeling', '个人感受'),
      claim:o('“Getting up early feels awful.”', '“早起的感觉糟透了。”'),
      why:o('The sentence expresses a feeling. A school decision needs evidence about the effect on students.', '这句话表达个人感受。学校作决定时，需要了解对学生的实际影响。') }
  ];
  const sides = {
    for:o('Supports the claim', '支持论点'),
    against:o('Raises a concern', '反方理由'),
    out:o('Off the scale', '留在秤外')
  };
  const weights = o('Model weight', '示意分量');
  const getWeight = e => o(sides[e.a].en + ' · ' + weights.en + ' ' + e.w, sides[e.a].zh + ' · ' + weights.zh + ' ' + e.w);
  const evidenceButtons = $('#evidence-buttons');
  evidenceButtons.innerHTML = EV.map(e => '<button type="button" aria-pressed="false"><span class="ae-toggle" aria-hidden="true">+</span>' + text('span', e.name) + '</button>').join('');
  const evidenceNotes = $('#evidence-notes');
  evidenceNotes.innerHTML = EV.map(e => '<article>' + text('h4', getWeight(e)) + text('p', e.claim) + text('p', e.why) + '</article>').join('');
  readPool(EV.flatMap(e => [e.name, getWeight(e), e.claim, e.why]));

  const startCards = [0, 1];
  const selected = new Set(startCards);
  const blocks = ['for', 'against'].map(side => {
    const maxWeight = EV.reduce((total, e) => total + (e.a === side ? e.w : 0), 0);
    const tray = $('#ae-' + side + '-blocks');
    tray.innerHTML = Array.from({length:maxWeight}, (_, i) =>
      '<rect x="' + (-39 + (i % 4) * 20) + '" y="' + (66 - Math.floor(i / 4) * 14) + '" width="18" height="13" rx="3"/>'
    ).join('');
    return Array.from(tray.children);
  });
  const beam = $('#ae-beam');
  let scaleEntered = false;
  function moveScale(support, concern){
    const angle = Math.max(-14, Math.min(14, (concern - support) * 4));
    const rad = angle * Math.PI / 180;
    beam.style.setProperty('--angle', angle + 'deg');
    ['for', 'against'].forEach((side, i) => {
      const sign = i ? 1 : -1;
      const pan = $('#ae-' + side);
      pan.style.setProperty('--x', sign * (180 * Math.cos(rad) - 180) + 'px');
      pan.style.setProperty('--y', sign * 180 * Math.sin(rad) + 'px');
      blocks[i].forEach((block, k) => block.classList.toggle('on', k < (i ? concern : support)));
    });
  }
  function refreshScale(index){
    const totals = { for:0, against:0, out:0 };
    selected.forEach(i => { totals[EV[i].a] += EV[i].w; });
    $('#wFor').textContent = totals.for;
    $('#wAg').textContent = totals.against;
    show(evidenceNotes, index);
    Array.from(evidenceButtons.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(selected.has(i)));
      button.firstElementChild.textContent = selected.has(i) ? '−' : '+';
    });
    if (scaleEntered) moveScale(totals.for, totals.against);
  }
  let cardIndex = 0;
  refreshScale(cardIndex);
  function enterScale(){
    scaleEntered = true;
    refreshScale(cardIndex);
  }
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const scaleObserver = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)){
        enterScale();
        scaleObserver.disconnect();
      }
    }, {threshold:.12});
    scaleObserver.observe($('#scaleSvg'));
  } else enterScale();
  Array.from(evidenceButtons.children).forEach((button, i) => button.onclick = () => {
    if (selected.has(i)) selected.delete(i);
    else selected.add(i);
    cardIndex = i;
    enterScale();
  });
  $('#scale-reset').onclick = () => {
    selected.clear();
    startCards.forEach(i => selected.add(i));
    cardIndex = 0;
    enterScale();
  };

  const OP = [
    { role:o('Claim', '论点'),
      line:o('Turn a patch of schoolyard into a student garden.', '把校园里的一小块空地改成学生菜园吧。'),
      why:o('The writer proposes one clear action. The rest of the article makes a case for it.', '作者提出一个具体建议。后面的文字围绕这个建议展开。') },
    { role:o('Evidence', '论据'),
      line:o('In a Texas study, third through fifth graders in a garden program scored higher on a science test.', '得州一项研究中，参加菜园项目的三至五年级学生在科学测试中得分更高。'),
      why:o('A study gives the claim some support. Its participants were younger than the students in this proposal.', '研究给论点提供了部分支持。被研究的学生比这篇提案所说的中学生年龄小。') },
    { role:o('Reasoning', '推理'),
      line:o('Students can observe seedlings change as they test light, soil and water.', '学生可以改变光照、土壤和水分，再观察幼苗的变化。'),
      why:o('Direct observation explains one way a garden could help students learn science.', '亲眼观察解释了菜园怎样帮助学生学习科学。') },
    { role:o('Evidence', '论据'),
      line:o('Another study found that middle school students were more willing to taste vegetables after a garden program.', '另一项研究发现，中学生参加菜园项目后更愿意尝试蔬菜。'),
      why:o('The study found that students were more willing to taste vegetables. That tells us little about how they ate in the long run.', '研究发现，学生更愿意尝试蔬菜。这很难说明他们长期的饮食习惯。') },
    { role:o('Counterclaim', '反方观点'),
      line:o('A garden could cost too much and take time away from class.', '菜园可能花费太多，还会占用课时。'),
      why:o('The writer voices a fair concern about money and time.', '作者先把对方对经费和课时的合理顾虑说出来。') },
    { role:o('Rebuttal', '反驳'),
      line:o('However, we could start with donated seeds and one bed. A seedling log can be part of science class.', '不过，可以先用捐赠的种子种一小畦。记录幼苗生长也可以成为科学课的一部分。'),
      why:o('A small pilot addresses cost. A class activity addresses the concern about lost lesson time.', '小规模试种回应经费问题。把观察纳入课程，则回应课时问题。') },
    { role:o('Conclusion', '结论'),
      line:o('Start with one garden bed this term and use the results to decide whether to expand.', '这个学期先种一畦，再根据结果决定要不要扩大。'),
      why:o('The writer suggests trying one bed before deciding whether to expand the garden.', '作者建议先种一畦，再决定要不要扩大菜园。') }
  ];
  const oped = $('#oped');
  oped.innerHTML = OP.map((s, i) =>
    '<li><p>' + text('b', s.role) + ' ' + text('span', s.line) + '</p><button type="button" data-row="' + i + '"></button></li>'
  ).join('');
  const opNotes = $('#xray-notes');
  opNotes.innerHTML = OP.map(s => '<div>' + text('h4', s.role) + text('p', s.why) + '</div>').join('');
  readPool(OP.flatMap(s => [s.role, s.line, s.why, o(s.role.en + ' ' + s.line.en, s.role.zh + ' ' + s.line.zh)]));
  const slider = $('#xray-slider');
  function traceLine(){
    const step = +slider.value;
    const line = OP[step - 1];
    $('#xray-value').value = step + ' / ' + OP.length;
    slider.setAttribute('aria-valuetext', step + ' / ' + OP.length + ' · ' + L(line.role));
    $$('button', oped).forEach((b, i) => {
      b.setAttribute('aria-label', L(OP[i].role) + ' · ' + L(OP[i].line));
      b.setAttribute('aria-current', i === step - 1 ? 'step' : 'false');
    });
    show(opNotes, step - 1);
  }
  slider.oninput = traceLine;
  oped.onclick = e => {
    const row = e.target.closest('button[data-row]');
    if (!row) return;
    slider.value = +row.dataset.row + 1;
    traceLine();
  };
  Lab.onLang(traceLine);
  traceLine();

  const FC = [
    { name:o('Lucky socks', '幸运袜'), label:o('False cause', '错误归因'),
      original:o('“I wore lucky socks and we won, so the socks made us win.”', '“我穿了幸运袜，我们就赢了，所以是袜子让我们赢的。”'),
      why:o('The win came after the socks went on. The order alone gives little evidence about the cause.', '比赛在穿袜子之后赢了。光凭先后顺序，很难判断原因。'),
      revision:o('“We won this time. To explain the win, I’d look at our defense and shots.”', '“这次我们赢了。要分析原因，我会看防守和投篮的表现。”') },
    { name:o('Popular phone', '流行手机'), label:o('Bandwagon', '从众'),
      original:o('“Everyone in class has this phone, so it must be the best.”', '“全班都用这款手机，所以它肯定最好。”'),
      why:o('Popularity tells us what sold. Quality depends on how well a phone meets a need.', '流行度说明大家买了什么。质量要看手机能否满足实际需要。'),
      revision:o('“For a phone I can use all day, I’ll compare battery tests.”', '“我需要一部能用一整天的手机，所以要比较续航测试。”') },
    { name:o('Recycling plan', '回收方案'), label:o('Personal attack', '人身攻击'),
      original:o('“Ignore Sam’s recycling plan. His locker is a mess.”', '“别听萨姆的回收方案。他的储物柜乱糟糟的。”'),
      why:o('The sentence judges Sam’s habits. A review of the plan needs facts about the plan.', '这句话评价的是萨姆的习惯。评价方案要看方案本身。'),
      revision:o('“The plan puts all the bins upstairs. Let’s add one by the cafeteria.”', '“方案把回收桶都放在楼上。我们可以在食堂旁再放一个。”') },
    { name:o('Two people', '两个人'), label:o('Hasty generalization', '以偏概全'),
      original:o('“Two people from that town were rude. Everyone there must be rude.”', '“那个镇上有两个人没礼貌，那里的人一定都这样。”'),
      why:o('Two encounters are too few to support a judgment about a whole town.', '两次相遇不足以评价全镇的人。'),
      revision:o('“Two conversations went badly. They tell me about those encounters.”', '“有两次交谈不愉快。这只能说明那两次的情况。”') },
    { name:o('Recess', '课间休息'), label:o('False choice', '非此即彼'),
      original:o('“Either we cancel recess, or test scores will keep falling.”', '“要么取消课间休息，要么考试成绩继续下滑。”'),
      why:o('The argument offers two choices. It leaves out other ways to help students.', '这个说法只给出两个选项，漏掉了其他帮助学生的办法。'),
      revision:o('“Let’s look at several options, including extra help in class and changes to the timetable.”', '“我们可以比较几种办法，比如增加课上辅导，或者调整课表。”') },
    { name:o('Bike lanes', '自行车道'), label:o('Careful inference', '谨慎的推断'),
      original:o('“Crashes fell by 30% after Main Street got bike lanes. Lanes might also help Oak Street.”', '“主街增设自行车道后，事故少了 30%。橡树街也许可以试试。”'),
      why:o('In this imaginary city, the writer uses data and leaves room for other causes.', '在这个假设的城市里，作者用了数据，也留出了其他原因的可能。'),
      revision:o('“I’d check traffic and street designs before asking the city to try a lane on Oak Street.”', '“建议橡树街试设自行车道前，我会先比较车流量和道路设计。”') },
    { name:o('Teen sleep', '青少年睡眠'), label:o('Careful inference', '谨慎的推断'),
      original:o('“Sleep experts recommend 8–10 hours for teens. Getting enough sleep could help students stay alert.”', '“睡眠专家建议青少年每天睡 8–10 小时。睡够了，学生可能更容易保持清醒。”'),
      why:o('The writer draws on expert guidance and gives a modest conclusion.', '作者参考了专家建议，结论也留有余地。'),
      revision:o('“Our school could use attendance and sleep records to study how a schedule change affects students.”', '“本校可以用出勤和睡眠记录，研究调整作息对学生的影响。”') },
    { name:o('Paine’s pamphlet', '潘恩的小册子'), label:o('Reasoned appeal', '讲道理的论证'),
      original:o('Thomas Paine argued in Common Sense (1776) that it made little sense for an island to rule a continent indefinitely.', '托马斯·潘恩在 1776 年的《常识》中主张，由一个岛长期统治一片大陆不合情理。'),
      why:o('Paine asks readers to reason from geographic scale and distance. This is a historical argument about government.', '潘恩请读者从地域大小和距离来推理。这是一篇关于治理的历史论证。'),
      revision:o('To evaluate Paine’s argument, look for historical evidence about communication and decision-making across the Atlantic.', '要评价潘恩的说法，可以查找大西洋两岸通信和决策的历史资料。') },
    { name:o('App downloads', '应用下载量'), label:o('Bandwagon', '从众'),
      original:o('“Ten million people downloaded this app, so it must work.”', '“一千万人下载了这个应用，所以它一定有效。”'),
      why:o('Downloads measure popularity. A claim about results needs a measure of results.', '下载量衡量的是流行程度。要谈效果得有衡量效果的数据。'),
      revision:o('“I’ll look for a study that compared results for people who did and didn’t use the app.”', '“我会找一项研究，比较使用者与未使用者的实际结果。”') }
  ];
  const original = o('Original line', '原说法');
  const revised = o('Revised line or next step', '修改后的说法或下一步');
  const trapButtons = $('#trap-buttons');
  const trapExamples = $('#trap-examples');
  trapButtons.innerHTML = FC.map(c => '<button type="button" aria-pressed="false">' + text('span', c.name) + '</button>').join('');
  trapExamples.innerHTML = FC.map(c => '<ol class="ae-flow"><li>' + text('h3', original) + text('blockquote', c.original) +
    '</li><li>' + text('h3', c.label) + text('p', c.why) + '</li><li>' +
    text('h3', revised) + text('p', c.revision) + '</li></ol>').join('');
  function viewTrap(index){
    show(trapExamples, index);
    Array.from(trapButtons.children).forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  }
  viewTrap(0);
  Array.from(trapButtons.children).forEach((b, i) => b.onclick = () => viewTrap(i));
  readPool([original, revised, ...FC.flatMap(c => [c.name, c.label, c.original, c.why, c.revision])]);

  const snow = $('#snow-map');
  Lab.onLang(() => {
    snow.alt = L(o('John Snow’s map of cholera deaths in Soho, London.', '约翰·斯诺绘制的伦敦苏豪区霍乱死亡病例分布图。'));
  });
  snow.addEventListener('error', () => {
    if (!snow.dataset.retried){
      snow.dataset.retried = 'true';
      snow.src = 'https://upload.wikimedia.org/wikipedia/commons/2/27/Snow-cholera-map-1.jpg';
    }
  });


  const QUIZ = [
    { q:o('A claim is…', '论点（claim）是……'), options:[o('the position the writer wants you to accept', '作者希望你接受的立场'), o('a fact everyone agrees on', '大家都同意的事实'), o('a list of sources', '一串来源'), o('the title', '标题')], answer:0, explain:o('A claim takes a position that others may disagree with.', '论点表明一种立场，别人可能有不同意见。') },
    { q:o('Which is the strongest evidence for how much sleep teens need?', '哪条论据最能说明青少年需要睡多久？'), options:[o('Sleep experts recommend 8–10 hours daily for ages 13–18.', '睡眠专家建议 13–18 岁青少年每天睡 8–10 小时。'), o('My brother is always grumpy.', '我哥哥总是脾气很差。'), o('Sleeping is fun.', '睡觉很有意思。'), o('Everyone knows teens are tired.', '大家都知道青少年很累。')], answer:0, explain:o('The recommendation comes from experts and gives a specific range.', '这项建议来自专家，而且给出了具体的时长范围。') },
    { q:o('Reasoning in an argument…', '论证中的推理……'), options:[o('explains how the evidence supports the claim', '解释论据如何支持论点'), o('repeats the claim louder', '把论点再大声说一遍'), o('lists unrelated facts', '列出无关的事实'), o('attacks the other side', '攻击对方')], answer:0, explain:o('Reasoning tells readers why a fact, example or piece of data supports the claim.', '推理告诉读者，事实、例子或数据为什么能支持论点。') },
    { q:o('A counterclaim is…', '反方观点是……'), options:[o('a position or reason that challenges the claim', '与论点相对立的立场或理由'), o('the writer’s main point', '作者的主要观点'), o('a piece of irrelevant evidence', '一条无关的论据'), o('the conclusion', '结论')], answer:0, explain:o('Giving the other side a fair hearing can add credibility.', '公正地对待反方观点，能让论证更可信。') },
    { q:o('“However, we could start with donated seeds and one bed.” This line is a…', '“不过，可以先用捐赠的种子种一小畦。”这句话起到了什么作用？'), options:[o('rebuttal', '反驳'), o('claim', '论点'), o('counterclaim', '反方观点'), o('hook', '吸引读者的开场白')], answer:0, explain:o('It answers the counterclaim about cost.', '它回应了关于花费的反方观点。') },
    { q:o('“My cousin falls asleep in class” is weak evidence for a school-wide change because…', '“我表姐上课睡着”不足以支持全校调整作息，因为……'), options:[o('one student may not represent the school', '一个学生的经历很难代表全校'), o('it is false', '这件事是假的'), o('it’s about a cousin', '它说的是表姐'), o('it is too long', '句子太长了')], answer:0, explain:o('A story can illustrate a problem. A school-wide change calls for broader evidence.', '个例能说明有人遇到这个问题。全校调整需要更广泛的论据。') },
    { q:o('“Everyone is buying it, so you should too.” This is…', '“大家都在买，所以你也该买。”这是……'), options:[o('bandwagon', '从众'), o('fair reasoning', '合理推理'), o('a rebuttal', '反驳'), o('a statistic', '统计数据')], answer:0, explain:o('How many people buy something tells you how popular it is. To judge its quality, look at how well it works.', '购买的人数能说明它有多受欢迎。要判断质量，还得看它好不好用。') },
    { q:o('“You can’t trust her idea — she’s only in sixth grade.” This attacks…', '“她的想法不可信——她才六年级。”这攻击的是……'), options:[o('the person instead of the idea', '人，而不是观点'), o('the evidence', '论据'), o('the conclusion', '结论'), o('nothing; it’s fair', '没有攻击，很合理')], answer:0, explain:o('Ad hominem: judge the idea, not the age.', '人身攻击：要评价观点，而不是年龄。') },
    { q:o('Evidence is RELEVANT when it…', '论据“相关”是指……'), options:[o('connects directly to the claim', '和论点直接相关'), o('is interesting', '很有趣'), o('is long', '很长'), o('comes first', '放在最前面')], answer:0, explain:o('Evidence is relevant if it helps you judge the claim.', '能帮助你判断论点的材料，才算相关的论据。') },
    { q:o('In the Seattle study, median school-night sleep went from 6 h 50 min to…', '在西雅图的研究中，上学日夜间睡眠中位数从 6 小时 50 分钟变成了……'), options:[o('7 h 24 min', '7 小时 24 分钟'), o('9 h', '9 小时'), o('6 h', '6 小时'), o('10 h', '10 小时')], answer:0, explain:o('Median sleep increased by about 34 minutes. It was still below the recommended 8–10 hours.', '睡眠中位数增加了约 34 分钟，仍低于建议的 8–10 小时。') },
    { q:o('Chinese argumentative essays have 论点, 论据 and 论证. 论证 is closest to CER’s…', '议论文有论点、论据、论证。“论证”最接近 CER 中的……'), options:[o('reasoning', '推理（Reasoning）'), o('claim', '论点（Claim）'), o('evidence', '论据（Evidence）'), o('conclusion', '结论')], answer:0, explain:o('Both show how evidence supports a claim.', '两者都说明论据怎样支持论点。') },
    { q:o('Which makes a source more credible?', '什么能让来源更可信？'), options:[o('Experts, published research and clear data', '专家、发表的研究和清楚的数据'), o('Lots of exclamation marks', '很多感叹号'), o('An anonymous post', '匿名帖子'), o('A catchy title', '吸引人的标题')], answer:0, explain:o('Ask: who says so, and how do they know?', '问问：谁说的？他们怎么知道的？') }
  ];
  const SORT = { bins:[ { id:'c', en:'Claim', zh:'论点' }, { id:'e', en:'Evidence', zh:'论据' }, { id:'r', en:'Reasoning', zh:'推理' } ],
    items:[ { en:'Phones should be put away during class.', zh:'上课时应该把手机收起来。', bin:'c' }, { en:'Schools should let students use phones for learning.', zh:'学校应该允许学生用手机学习。', bin:'c' }, { en:'Our school should try a phone-free week.', zh:'我们学校应该试行一周“无手机周”。', bin:'c' },
      { en:'A teacher survey found students checked phones 10+ times per class. (imaginary)', zh:'一项教师调查发现学生每节课看手机 10 次以上。（假设）', bin:'e' }, { en:'UNESCO reports that several countries restrict phones in schools.', zh:'联合国教科文组织报告说，一些国家限制学生在学校使用手机。', bin:'e' }, { en:'In an experiment, phone notifications disrupted attention.', zh:'一项实验发现，手机通知会让人分心。', bin:'e' },
      { en:'Every buzz pulls attention away, so learning takes longer.', zh:'每一次振动都会分散注意力，所以学习要花更久。', bin:'r' }, { en:'If students can’t see their phones, they are less tempted to check them.', zh:'如果看不到手机，学生就不那么想去看。', bin:'r' }, { en:'Fewer distractions mean more time spent on the lesson itself.', zh:'干扰越少，花在课程本身的时间就越多。', bin:'r' } ] };

  const quiz = $('#quiz');
  const sort = $('#sort');
  Lab.quiz(quiz, QUIZ, { count:12 });
  Lab.sort(sort, SORT);
  readPool([...SORT.items, ...SORT.bins]);

  let quizDone = false;
  let sortDone = false;
  function updateStar(){
    quizDone ||= $('.qnext', quiz).textContent === L(Lab.UI.again);
    sortDone ||= !$('.pool .chip', sort);
    if (quizDone && sortDone) $('#practice-star').hidden = false;
  }
  new MutationObserver(updateStar).observe(quiz, {childList:true, subtree:true});
  function prepareSortControls(){
    $$('.pool .chip, .bin', sort).forEach(el => {
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
    });
    $$('.bin .chip', sort).forEach(el => {
      el.removeAttribute('tabindex');
      el.removeAttribute('role');
    });
    updateStar();
  }
  new MutationObserver(prepareSortControls).observe(sort, {childList:true, subtree:true});
  // The shared sort game accepts drag-and-drop and clicks. Dispatch the same
  // clicks for keyboard users and keep focus on the playing area.
  sort.addEventListener('keydown', e => {
    if (!e.target.matches('[role="button"]') || !['Enter', ' '].includes(e.key)) return;
    e.preventDefault();
    const chip = e.target.matches('.chip');
    e.target.click();
    if (chip && e.target.classList.contains('sel')) $('.bin', sort).focus();
    else if (!chip) ($('.pool .chip', sort) || $('.sreset', sort)).focus();
  });
  prepareSortControls();
  quiz.addEventListener('click', e => {
    if (e.detail !== 0) return;
    if (e.target.closest('.opt')) $('.qnext', quiz).focus();
    else if (e.target.closest('.qnext')) ($('.opt', quiz) || $('.qnext', quiz)).focus();
  });
  readPool([o('★ You completed the quiz and the sort.', '★ 已完成测验和分类练习。')]);

  const PHOTOS = [
    { src:'https://upload.wikimedia.org/wikipedia/commons/4/4a/Commonsense.jpg', en:'The title page of Common Sense (1776), one of the most widely read arguments in American history.', zh:'《常识》（1776）的扉页。这是美国历史上流传最广的论证文章之一。', kind:o('Pamphlet · 1776', '小册子 · 1776'), credit:'Scanned by uploader, originally by Thomas Paine.', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Commonsense.jpg' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Frederick_Douglass_%28circa_1879%29.jpg/960px-Frederick_Douglass_%28circa_1879%29.jpg', en:'Frederick Douglass, about 1879. He escaped slavery and became one of the most powerful speakers and writers against it.', zh:'约 1879 年的弗雷德里克·道格拉斯。他逃离奴隶制，后来成为反对奴隶制最有力的演说家和作家之一。', kind:o('Photo', '照片'), credit:'George Kendall Warren', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Frederick_Douglass_(circa_1879).jpg' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Civil_Rights_March_on_Washington%2C_D.C._%28Dr._Martin_Luther_King%2C_Jr._and_Mathew_Ahmann_in_a_crowd.%29_-_NARA_-_542015_-_Restoration.jpg/960px-Civil_Rights_March_on_Washington%2C_D.C._%28Dr._Martin_Luther_King%2C_Jr._and_Mathew_Ahmann_in_a_crowd.%29_-_NARA_-_542015_-_Restoration.jpg', en:'Dr. Martin Luther King Jr. at the 1963 March on Washington. He called for equal rights in his “I Have a Dream” speech.', zh:'1963 年“向华盛顿进军”中的马丁·路德·金博士。他在《我有一个梦想》的演讲中呼吁平等权利。', kind:o('Photo · 1963', '照片 · 1963'), credit:'Rowland Scherman (US National Archives); restoration by Adam Cuerden', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Civil_Rights_March_on_Washington,_D.C._(Dr._Martin_Luther_King,_Jr._and_Mathew_Ahmann_in_a_crowd.)_-_NARA_-_542015_-_Restoration.jpg' },
    { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Mary_Garrity_-_Ida_B._Wells-Barnett_-_Google_Art_Project_-_restoration_crop.jpg/960px-Mary_Garrity_-_Ida_B._Wells-Barnett_-_Google_Art_Project_-_restoration_crop.jpg', en:'Journalist Ida B. Wells, about 1893. She used facts, dates and newspaper reports to support her argument for justice.', zh:'约 1893 年的记者艾达·B·威尔斯。她收集事实、日期和报纸报道，作为争取公正的论据。', kind:o('Photo', '照片'), credit:'Mary Garrity; restoration by Adam Cuerden', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:Mary_Garrity_-_Ida_B._Wells-Barnett_-_Google_Art_Project_-_restoration_crop.jpg' },
    { type:'youtube', yt:'dItUGF8GdTw', en:'Follow a five-step example of critical thinking from TED-Ed.', zh:'跟着 TED-Ed 的例子，看看批判性思考的五个步骤（英文）。', kind:o('Video', '视频'), credit:'TED-Ed (YouTube)', license:'YouTube' },
    { type:'youtube', yt:'3klMM9BkW5o', en:'TED-Ed follows three ways speakers persuade an audience: reasons, trust and emotion.', zh:'TED-Ed 介绍演讲者说服听众的三种方式：讲道理、建立信任和打动情感（英文）。', kind:o('Video', '视频'), credit:'TED-Ed (YouTube)', license:'YouTube' }
  ];
  const galleryCopy = {
    title:o('Arguments in print and on film', '印刷品、照片与影片中的论证'),
    sub:o('Open a pamphlet, a historical photo or a video.', '打开小册子、历史照片或影片。')
  };
  LabPhotos.render('#gallery', PHOTOS, galleryCopy);
  const gallery = $('#gallery');
  function prepareGallery(){
    $$('.lp-card .lp-imgwrap', gallery).forEach(el => {
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', $('.lp-cap > b', el.parentElement).textContent);
    });
  }
  prepareGallery();
  new MutationObserver(prepareGallery).observe(gallery, { childList:true });
  gallery.addEventListener('keydown', e => {
    if (e.target.matches('.lp-imgwrap[role="button"]') && ['Enter', ' '].includes(e.key)){
      e.preventDefault();
      e.target.click();
    }
  });
  readPool([galleryCopy.title, galleryCopy.sub, ...PHOTOS]);
  const LINKS = [
    { u:'https://owl.purdue.edu/owl/general_writing/academic_writing/logic_in_argumentative_writing/fallacies.html', t:o('Purdue OWL: Logical fallacies', '普渡在线写作实验室：逻辑谬误'), d:o('Examples of common fallacies in arguments.', '常见逻辑谬误的例子。') },
    { u:'https://www.archives.gov/founding-docs', t:o('National Archives: America’s Founding Documents', '美国国家档案馆：建国文献'), d:o('Read the Declaration of Independence as an argument: find its claim and evidence.', '把《独立宣言》当作论证来读：找出它的论点和论据。') },
    { u:'https://www.docsteach.org/', t:o('DocsTeach (National Archives)', 'DocsTeach（美国国家档案馆）'), d:o('Analyze real primary sources as evidence in online activities.', '在线活动中把真实的原始资料当作证据来分析。') },
    { u:'https://www.nps.gov/frdo/index.htm', t:o('Frederick Douglass National Historic Site', '弗雷德里克·道格拉斯国家历史遗址'), d:o('Visit Douglass’s Washington, D.C. home and learn about his speeches.', '参观道格拉斯在华盛顿特区的故居，了解他的演讲。') },
    { u:'https://www.sleepfoundation.org/teens-and-sleep', t:o('Sleep Foundation: Teens and sleep', '睡眠基金会：青少年与睡眠'), d:o('Read about teens’ sleep needs. Check the author and publication date.', '读一读青少年需要睡多久，再查一下作者和发布日期。') },
    { u:'https://www.readworks.org/', t:o('ReadWorks', 'ReadWorks'), d:o('Free paired texts that argue opposite sides of an issue (free account).', '免费的正反方配对文章（需免费账号）。') }
  ];
  $('#links').innerHTML = LINKS.map(l => '<a class="linkcard" href="' + l.u + '" target="_blank" rel="noopener">' +
    text('b', l.t) + text('span', l.d) + '</a>').join('');
  readPool(LINKS.flatMap(l => [l.t, l.d]));
  Lab.onLang(() => {
    window.LabPinyin?.refresh();
    document.documentElement.classList.remove('ae-boot');
  });
})();
