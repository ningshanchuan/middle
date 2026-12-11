Lab.quiz(Lab.$('#quiz'), [
  { q:t('What is lateral reading?', '什么是横向阅读？'), options:[t('Leaving a site to see what other sources say about it', '离开网站，看看其他来源怎么评价它'), t('Reading a page from left to right', '从左往右读一页'), t('Reading only the headline', '只读标题'), t('Reading the site’s About page very carefully', '非常仔细地读网站的“关于我们”')], answer:0 },
  { q:t('Which is the most reliable source for a report on asthma?', '写哮喘的研究报告，哪个来源最可靠？'), options:[t('A hospital page written by a lung doctor, updated last year, with sources', '肺科医生撰写、去年更新、有出处的医院网页'), t('A video by a gamer with 5 million subscribers', '一个有 500 万订阅者的游戏主播的视频'), t('An inhaler company’s ad', '吸入器公司的广告'), t('An anonymous forum post from 2008', '2008 年的匿名论坛帖子')], answer:0 },
  { q:t('“Sponsored content” means…', '“Sponsored content（赞助内容）”的意思是……'), options:[t('someone paid for it: it’s advertising', '有人付了钱：这是广告'), t('it won a journalism prize', '它获得了新闻奖'), t('experts checked it', '专家核查过'), t('it is breaking news', '这是突发新闻')], answer:0 },
  { q:t('Which is a red flag in a headline?', '标题里哪一个是危险信号？'), options:[t('“You won’t BELIEVE what happened next!!!”', '“You won’t BELIEVE what happened next!!!”'), t('A reporter’s name', '记者的姓名'), t('A specific date', '具体的日期'), t('A quote from a named expert', '有名有姓的专家引语')], answer:0 },
  { q:t('For a report on the newest smartphones, an article from 2012 is…', '写最新智能手机的报告，一篇 2012 年的文章……'), options:[t('out of date', '已经过时'), t('perfect', '非常合适'), t('a primary source for today', '是今天的一手资料'), t('more reliable because it is older', '因为更老所以更可靠')], answer:0 },
  { q:t('A website about a product, run by the company that sells it, mainly wants to…', '一个由销售公司自己运营的产品网站，主要目的是……'), options:[t('sell', '推销'), t('entertain', '娱乐'), t('inform both sides fairly', '公正地介绍正反两面'), t('report the news', '报道新闻')], answer:0 },
  { q:t('A news story about a cat elected mayor is labeled “Humor”. It is…', '一篇关于“猫当选市长”的报道标着“幽默”。它是……'), options:[t('satire, not real news', '讽刺文章，不是真新闻'), t('breaking news', '突发新闻'), t('a primary source', '一手资料'), t('a peer-reviewed study', '同行评审的研究')], answer:0 },
  { q:t('What can a reverse image search show you?', '反向图片搜索能告诉你什么？'), options:[t('Where earlier copies appeared and what their captions said', '较早的版本出现在哪里，当时配了什么说明'), t('Who is looking at your photos', '谁在看你的照片'), t('How to draw the image', '怎样画这张图'), t('The camera’s battery level', '相机的电量')], answer:0 },
  { q:t('Several sites repeat a claim, but each one just links to another of them. This is…', '好几个网站都重复同一个说法，但它们只是互相链接。这叫……'), options:[t('circular reporting', '循环报道'), t('strong independent evidence', '有力的独立证据'), t('a primary source', '一手资料'), t('peer review', '同行评审')], answer:0 },
  { q:t('Which is a primary source about the 1848 California Gold Rush?', '关于 1848 年加州淘金热，哪个是一手资料？'), options:[t('A letter written by a miner in 1849', '一位矿工 1849 年写的信'), t('A 2020 textbook chapter', '2020 年的教科书章节'), t('An encyclopedia article', '百科全书条目'), t('A documentary made last year', '去年拍的纪录片')], answer:0 },
  { q:t('Figure 1: about what share of middle schoolers mistook “sponsored content” for real news?', '图 1：约有多大比例的初中生把“赞助内容”当成了真新闻？'), options:[t('More than 80%', '超过 80%'), t('About 10%', '约 10%'), t('About 30%', '约 30%'), t('Almost none', '几乎没有')], answer:0 },
  { q:t('Figure 1: compared with true stories, false stories on Twitter were…', '图 1：和真消息相比，推特上的假消息……'), options:[t('about 70% more likely to be retweeted', '被转发的可能性高约 70%'), t('70% less likely to be retweeted', '被转发的可能性低 70%'), t('equally likely to be retweeted', '被转发的可能性一样'), t('never retweeted', '从不被转发')], answer:0 }
], { count:12 });
const sortExamples = {
  bins:[ { id:'g', en:'👍 Good sign', zh:'👍 好迹象' }, { id:'r', en:'🚩 Red flag', zh:'🚩 危险信号' } ],
  items:[
    { en:'Author is an expert in the field', zh:'作者是该领域的专家', bin:'g' }, { en:'Recent date (for a science topic)', zh:'日期新近（科学话题）', bin:'g' },
    { en:'Links to the original study', zh:'链接到原始研究', bin:'g' }, { en:'Other trusted outlets report the same thing', zh:'其他可靠媒体也有同样的报道', bin:'g' },
    { en:'Clear difference between news and ads', zh:'新闻和广告区分清楚', bin:'g' }, { en:'Corrections are posted when mistakes happen', zh:'出错时会刊登更正', bin:'g' },
    { en:'ALL CAPS and lots of !!!', zh:'全大写和一堆感叹号', bin:'r' }, { en:'No author or date', zh:'没有作者或日期', bin:'r' },
    { en:'An address that imitates a familiar site by adding .co', zh:'模仿熟悉的网站名，末尾多加 .co', bin:'r' }, { en:'“Doctors hate this one trick”', zh:'“医生讨厌这个怪招”', bin:'r' },
    { en:'Only the company selling it says it works', zh:'只有卖这东西的公司说它有效', bin:'r' }, { en:'Makes you very angry, very fast', zh:'让你一下子非常愤怒', bin:'r' }
  ]
};
const sortExhibit = Lab.$('#sort');
Lab.sort(sortExhibit, sortExamples);
Lab.registerPool(() => [...sortExamples.bins, ...sortExamples.items].map(entry => [Lab.L(entry), Lab.lang]));

function syncSortAccess() {
  Lab.$$('.pool .chip', sortExhibit).forEach(chip => {
    chip.tabIndex = 0;
    chip.setAttribute('role', 'button');
    chip.setAttribute('aria-pressed', String(chip.classList.contains('sel')));
  });
  Lab.$$('.bin', sortExhibit).forEach(bin => {
    bin.tabIndex = 0;
    bin.setAttribute('role', 'button');
    const title = bin.querySelector('h4');
    title.id = 'sort-group-' + bin.dataset.bin;
    bin.setAttribute('aria-labelledby', title.id);
  });
  Lab.$$('.bin .chip[role]', sortExhibit).forEach(chip => {
    chip.removeAttribute('tabindex');
    chip.removeAttribute('role');
    chip.removeAttribute('aria-pressed');
  });
  Lab.$('.result', sortExhibit).setAttribute('role', 'status');
}
syncSortAccess();
sortExhibit.addEventListener('click', syncSortAccess);
sortExhibit.addEventListener('drop', syncSortAccess);
sortExhibit.addEventListener('keydown', event => {
  const control = event.target;
  if (!control.matches('.bin, .pool .chip') || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  const selected = Lab.$('.pool .chip.sel', sortExhibit);
  control.click();
  if (control.matches('.bin') && selected && !selected.closest('.pool')) {
    (Lab.$('.pool .chip', sortExhibit) || Lab.$('.sreset', sortExhibit)).focus();
  }
});
