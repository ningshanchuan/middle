(() => {
  'use strict';
  const t = (en, zh) => ({ en, zh });
  const q = (prompt, options, explain) => ({ q: prompt, options, answer: 0, explain });
  const questions = [
    q(t('Which two records are a good match for the map comparison?', '哪两条记录可以在地图上配对比较？'), [
      t('Wayne County residents in 2020 and Wayne County factory jobs in 2020', '韦恩县 2020 年的居民人数和制造业岗位数'),
      t('Michigan residents in 2020 and Wayne County factory jobs in 2020', '密歇根州 2020 年的居民人数和韦恩县同年的制造业岗位数'),
      t('Wayne County residents in 2020 and its factory jobs in 2010', '韦恩县 2020 年的居民人数和 2010 年的制造业岗位数')
    ], t('Match the geographic unit and year. Here the census counts residents and the jobs data count employment.', '地理范围和年份都要一致。这里的人口普查统计居民，就业资料统计岗位。')),
    q(t('Two counties have similar populations. County A has much less land. What follows?', '两县人口总数相近，甲县陆地面积小得多。这说明什么？'), [
      t('County A has a higher population density.', '甲县的人口密度更高。'),
      t('The two counties have the same density.', '两县的人口密度相同。'),
      t('County A has more manufacturing jobs.', '甲县的制造业岗位更多。')
    ], t('Divide population by land area. A similar number of people spread over less land gives a higher density.', '人口密度等于人口总数除以陆地面积。人口相近时，面积越小，密度越高。')),
    q(t('Of 12,000 private jobs, 6,000 are in manufacturing. What is the manufacturing share?', '某县共有 12,000 个私营岗位，其中 6,000 个在制造业。制造业岗位占比是多少？'), [
      t('50%', '50%'), t('20%', '20%'), t('12%', '12%')
    ], t('6,000 ÷ 12,000 = 0.5. That’s 50 manufacturing jobs out of every 100 private jobs.', '6,000 除以 12,000 等于 0.5。每 100 个私营岗位中，有 50 个是制造业岗位。')),
    q(t('Wayne had about 78,100 factory jobs. Elkhart had about 61,500. How could Elkhart have the larger share?', '韦恩县约有 78,100 个制造业岗位，埃尔克哈特县约有 61,500 个。为什么后者的占比更高？'), [
      t('Elkhart had far fewer private jobs overall.', '埃尔克哈特县的私营岗位总数少得多。'),
      t('A larger share always means a larger count.', '占比越高，岗位数一定越多。'),
      t('The share is the number of factory jobs per square kilometer.', '占比就是每平方千米的制造业岗位数。')
    ], t('Elkhart’s factory jobs made up about 53% of its private jobs. Wayne’s made up about 13%.', '制造业约占埃尔克哈特县私营岗位的 53%，而在韦恩县约占 13%。')),
    q(t('Which place showed both a large population and a high factory job count among the sampled counties?', '在样本县中，哪里既有大量居民，也有大量制造业岗位？'), [
      t('Los Angeles County, California', '加利福尼亚州洛杉矶县'),
      t('Alpine County, California', '加利福尼亚州阿尔派恩县'),
      t('Whitfield County, Georgia', '佐治亚州惠特菲尔德县')
    ], t('Los Angeles County had about 10 million residents and 314,000 private manufacturing jobs in 2020.', '2020 年，洛杉矶县约有 1,000 万居民和 31.4 万个私营制造业岗位。')),
    q(t('The atlas marks Alpine County’s factory jobs with a cross. What does it mean?', '地图上，阿尔派恩县的制造业岗位标着叉号。它表示什么？'), [
      t('The count is withheld, so the share is unknown.', '岗位数未公开，因此占比也未知。'),
      t('The county has zero factory jobs.', '该县没有制造业岗位。'),
      t('Every private job in the county is a factory job.', '该县的私营岗位都是制造业岗位。')
    ], t('BLS can withhold a value to protect employer information. The published data leave the count unknown.', '美国劳工统计局可能为保护企业信息而不公开数值。公开资料没有给出该县的岗位数。')),
    q(t('On the freight map, what helps connect the ore port to the Detroit area?', '在航运图上，什么把铁矿石装运港与底特律一带连起来？'), [
      t('A Great Lakes shipping route through the Soo Locks', '一条经过苏船闸的五大湖航线'),
      t('A highway from Los Angeles to the port of Savannah', '一条从洛杉矶到萨凡纳港的公路'),
      t('A flight from New York to Duluth', '一条从纽约到德卢斯的航空线路')
    ], t('The locks allow ore ships to move between the higher Lake Superior and the lower lakes.', '苏船闸让运矿船在水位较高的苏必利尔湖与下游湖区之间通航。')),
    q(t('A county has many factory jobs near a water route. Which conclusion fits the evidence?', '某县靠近水路，有许多制造业岗位。哪项结论符合现有证据？'), [
      t('Water transport is a possible factor. Factory records could show how it was used.', '水运可能是一个因素。工厂档案可以帮助查明怎样利用了水运。'),
      t('The map proves every factory chose the site because of water transport.', '地图证明每家工厂都因为水运才选在这里。'),
      t('Every county on the route will have the same factory job share.', '航线沿途各县的制造业岗位占比都相同。')
    ], t('The map shows a spatial pattern. Other evidence can help explain why particular factories chose their locations.', '地图显示了空间分布格局。要解释某家工厂的选址，还需要其他证据。'))
  ];
  Lab.ready(() => {
    const quiz = document.querySelector('#cluster-quiz');
    Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
    const prompt = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback');
    const explanation = quiz.querySelector('.explain');
    prompt.tabIndex = -1;
    feedback.tabIndex = -1;
    explanation.id = 'quiz-explanation';
    feedback.setAttribute('aria-describedby', explanation.id);
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) prompt.focus();
    });

    const { q, right, wrong, done, nextQ, again } = Lab.UI;
    Lab.registerPool(() => ['en', 'zh'].flatMap(lang => {
      const size = questions.length;
      const result = Array.from({ length: size + 1 }, (_, score) =>
        done[lang].replace('{s}', score).replace('{t}', size));
      const progress = questions.map((_, i) => q[lang].replace('{n}', i + 1).replace('{t}', size));
      const bank = questions.flatMap(item =>
        [item.q[lang], item.explain[lang], ...item.options.map(option => option[lang]),
          wrong[lang] + item.options[item.answer][lang]]);
      return [...progress, ...bank, ...result, right[lang], nextQ[lang], again[lang]]
        .flatMap(line => Lab.paragraphClips(line, lang).map(clip => [clip, lang]));
    }));
  });
})();
