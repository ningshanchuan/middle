const o = (en, zh) => ({ en, zh });

const BUD = [
  { k:'lunch', e:'🥪', n:o('School lunch top-up','学校午餐充值'), a:18, cat:'need' },
  { k:'bus', e:'🚌', n:o('Bus fare to practice','去训练的车费'), a:10, cat:'need' },
  { k:'phone', e:'📱', n:o('Your share of the family phone plan','家庭话费中你的一份'), a:15, cat:'need' },
  { k:'sup', e:'✏️', n:o('School supplies','学习用品'), a:7, cat:'need' },
  { k:'movie', e:'🎬', n:o('Movie with friends','和朋友看电影'), a:14, cat:'want' },
  { k:'skin', e:'🎮', n:o('Game skin','游戏皮肤'), a:10, cat:'want' },
  { k:'tea', e:'🧋', n:o('Bubble tea ×4','奶茶 ×4'), a:20, cat:'want' },
  { k:'shoe', e:'👟', n:o('New sneakers','新球鞋'), a:90, cat:'want' },
  { k:'snack', e:'🍫', n:o('Snacks','零食'), a:8, cat:'want' },
  { k:'emer', e:'🛟', n:o('Emergency fund','应急基金'), a:10, cat:'save' },
  { k:'bike', e:'🚲', n:o('Bike fund','自行车基金'), a:15, cat:'save' },
  { k:'college', e:'🎓', n:o('College jar','大学储蓄罐'), a:5, cat:'save' }
];

const G19 = { y0:1995, v:[15.92,15.66,15.80,15.82,15.07,15.98,14.59,13.36,12.47,13.02,12.48,13.06,13.59,11.94,13.71,13.59,12.28,11.95,11.88,11.82,12.10,12.51,13.08,14.38,15.10,14.58,14.54,16.27,21.19,21.76,21.39,21.19] };
function payoff(bal, apr, mode){
  const r = apr / 100 / 12, path = [bal]; let b = bal, months = 0, interest = 0;
  if (mode === 'full') return { months:1, interest:0, path:[bal, 0], never:false };
  while (b > 0.005 && months < 600){
    const it = b * r; b += it; interest += it;
    let pay = mode === 'min' ? Math.max(0.02 * b, 25) : +mode; pay = Math.min(pay, b); b -= pay; months++; path.push(b);
    if (months > 2 && mode !== 'min' && pay <= it + 1e-9) return { months:Infinity, interest:Infinity, path, never:true };
  }
  return { months: b > 0.005 ? Infinity : months, interest, path, never: b > 0.005 };
}

function rkSeries(start, daily, rate){
  const dep = daily * 365 / 12, i = rate / 100 / 12, out = []; let bal = 0, put = 0;
  for (let age = 12; age <= 65; age++){
    if (age > start) for (let m = 0; m < 12; m++){ bal = bal * (1 + i) + dep; put += dep; }
    out.push({ age, bal, put });
  }
  return out;
}

const SCAM = [
  { scam:true, f:o('Text · unknown number','短信 · 陌生号码'), m:o('Congrats!! You’ve [[won a $1,000 gift card]]! To claim it, [[pay a $4.99 shipping fee]] here: [[bit.ly/prize-claim7]]','恭喜！！您[[获得 1000 元购物卡]]！领取请先[[支付 4.99 元运费]]：[[bit.ly/prize-claim7]]'), x:o('Unexpected prize + a fee to claim it + a short mystery link.','意外中奖 + 领奖要先交钱 + 来路不明的短链接。') },
  { scam:true, f:o('Text · “AMAZ0N Security”','短信 · “AMAZ0N 安全中心”'), m:o('Your account is locked. [[Verify within 30 minutes]] or it will be deleted: [[amaz0n-help.co/login]]','您的账户已被锁定。请[[在 30 分钟内验证]]，否则将被删除：[[amaz0n-help.co/login]]'), x:o('Fake urgency, and the link spells the company with a zero.','制造紧迫感，链接里的公司名用数字 0 冒充字母 o。') },
  { scam:false, f:o('Notification inside your bank’s official app','你银行官方 App 里的通知'), m:o('Your debit card was used for $12.50 at Corner Cafe. Not you? Open the app or call the number on the back of your card.','您的借记卡在街角咖啡店消费 12.50 元。不是本人操作？请打开 App 或拨打卡片背面的电话。'), x:o('No link, no request for money or codes — and it tells you to use contact info you already trust.','没有链接，不要钱也不要验证码——还让你用自己本来就信得过的联系方式。') },
  { scam:true, f:o('Text · “Tax Office”','短信 · “税务局”'), m:o('You owe back taxes. [[Pay today with gift cards]] or [[police will arrest you]].','您欠缴税款。请[[今天用礼品卡付款]]，否则[[警察将逮捕您]]。'), x:o('Government agencies never demand gift cards, and threats are a pressure trick.','政府机关从不要求用礼品卡付款；威胁恐吓是施压手段。') },
  { scam:true, f:o('Game chat · stranger','游戏私信 · 陌生人'), m:o('Free 10,000 coins for your account! Just [[send me your username and password]] and I’ll load them.','免费送你 10000 金币！只要[[把账号和密码发给我]]，我帮你充。'), x:o('Never share a password. “Free” coins are bait to steal your account.','永远不要分享密码。“免费”金币是偷号的诱饵。') },
  { scam:false, f:o('Email · your school office','邮件 · 学校办公室'), m:o('Reminder: field-trip permission slips are due Friday. Please bring them to the front office.','提醒：春游家长同意书周五前交，请交到学校前台。'), x:o('Expected, no link, no money, no secret info.','是预料之中的事，没有链接，不要钱，也不要秘密信息。') },
  { scam:true, f:o('Social media · “crypto expert”','社交媒体 · “加密货币专家”'), m:o('[[Send $50 in crypto, get $100 back]] in an hour — [[guaranteed]]! [[Only 3 spots left]]!','[[转 50 元加密货币，一小时返 100 元]]——[[稳赚不赔]]！[[只剩 3 个名额]]！'), x:o('Nobody can guarantee doubling money. Crypto payment + “only 3 spots” = pressure.','没人能保证钱翻倍。加密货币付款 +“只剩 3 个名额”= 施压。') },
  { scam:true, f:o('Email · job offer','邮件 · 招聘'), m:o('Work from home, [[$500 a day, no experience]]! We’ll mail you a check — [[deposit it and send back the extra in gift cards]].','在家工作，[[日赚 500 元，无需经验]]！我们给你寄支票——[[存进去后把多出的钱用礼品卡退回]]。'), x:o('Fake-check scam: the check bounces later and the gift-card money is gone.','假支票骗局：支票过几天会被退回，你寄出的礼品卡钱就没了。') },
  { scam:true, f:o('Text · “Package delivery”','短信 · “快递通知”'), m:o('Your package can’t be delivered. [[Update your address and pay $1.25]]: [[parcel-redeliver.info]]','您的包裹无法派送。请[[更新地址并支付 1.25 元]]：[[parcel-redeliver.info]]'), x:o('A tiny fee is how they get your card number. Track packages in the real carrier’s app.','小额费用只是为了骗你的银行卡号。查快递请用正规快递公司的 App。') },
  { scam:false, f:o('Text · right after YOU tried to log in','短信 · 就在你自己登录之后'), m:o('Your verification code is 482913. We will never ask you for this code.','您的验证码是 482913。我们绝不会向您索要此验证码。'), x:o('You asked for it, and it warns you not to share it. (If anyone then asks you for the code — that’s the scam.)','这是你自己申请的，而且提醒你不要外传。（如果接着有人向你要这个验证码——那才是诈骗。）') }
];

const QUIZ = [
  { q:o('Why is a basic rule of money management “live within your income”?','为什么理财的基本原则是“量入为出”？'), options:[o('Income is limited, so extra spending can use up savings or lead to debt','收入有限，超支可能耗尽储蓄或带来债务'), o('Banks require it by law','法律规定银行必须这样'), o('Prices never change','价格永远不变'), o('Saving is always more fun than spending','储蓄总是比花钱好玩')], answer:0, explain:o('A budget helps you match spending and saving to the money coming in.','预算帮你根据收入安排支出和储蓄。') },
  { q:o('A budget is best described as…','预算最好的描述是……'), options:[o('a plan for spending and saving','支出和储蓄的计划'), o('a list of things you bought last year','去年买过的东西清单'), o('a type of bank loan','一种银行贷款'), o('a rule that you can’t buy wants','不许买“想要”的东西的规定')], answer:0, explain:o('A budget plans where money will go before it’s spent — wants included, within limits.','预算是在花钱之前计划钱的去向——“想要”也可以有，但要有限度。') },
  { q:o('Which is a NEED rather than a want?','下面哪一项是“需要”而不是“想要”？'), options:[o('Bus fare to get to school','上学的车费'), o('A new game skin','新的游戏皮肤'), o('Bubble tea','奶茶'), o('Limited-edition sneakers','限量版球鞋')], answer:0, explain:o('Needs are things you must have to live, learn and get around.','“需要”是生活、学习和出行离不开的东西。') },
  { q:o('Why keep an emergency fund?','为什么要有应急基金？'), options:[o('So a surprise bill doesn’t turn into debt','让意外账单不至于变成债务'), o('To get a better credit card','为了办更好的信用卡'), o('Because interest rates are always 8%','因为利率总是 8%'), o('To spend it on wants each month','每个月拿来买“想要”的东西')], answer:0, explain:o('Emergencies happen; savings set aside for them protect you from borrowing.','意外总会发生；专门存下的钱让你不用去借钱。') },
  { q:o('Rocket chart: saving $5 a day from 12 to 65 at 6% ends near $695,000. You put in about $96,700. The rest is…','火箭图：6% 利率下从 12 岁到 65 岁每天存 5 美元，最后约 695,000 美元，存入约 96,700 美元。其余部分是……'), options:[o('compound interest','复利产生的利息'), o('a gift from the government','政府送的钱'), o('your paycheck','你的工资'), o('a loan','一笔贷款')], answer:0, explain:o('About 86% of the final amount is interest earned on earlier money and earlier interest.','最后金额约 86% 是本金和以前的利息继续生出的利息。') },
  { q:o('Using the rule of 72, at 6% a year money doubles in about…','用 72 法则，年利率 6% 时钱大约多少年翻一倍？'), options:[o('12 years','12 年'), o('6 years','6 年'), o('72 years','72 年'), o('36 years','36 年')], answer:0, explain:o('72 ÷ 6 = 12 years.','72 ÷ 6 = 12 年。') },
  { q:o('Starting to save at 12 instead of 22 makes a big difference mainly because…','12 岁开始存钱而不是 22 岁，差别很大，主要是因为……'), options:[o('the money has more years to compound','钱有更多年去“利滚利”'), o('kids get higher interest rates','孩子能拿到更高的利率'), o('you put in 10 times more money','你存进去的钱多了 10 倍'), o('banks charge adults fees','银行向成年人收费')], answer:0, explain:o('Time is the engine of compound interest — the early years keep growing the longest.','时间是复利的发动机——最早存的钱增长的时间最长。') },
  { q:o('APR on a credit card means…','信用卡的 APR 指的是……'), options:[o('the yearly interest rate charged on unpaid balances','未还清欠款的年利率'), o('the card’s spending limit','信用卡的额度'), o('the minimum payment','最低还款额'), o('a reward for spending','消费奖励')], answer:0, explain:o('Annual percentage rate: the yearly cost of borrowing on the card.','年化利率：用信用卡借钱一年的成本。') },
  { q:o('Rate chart: the average US credit card rate in August 2026 was about…','利率图：2026 年 8 月，美国信用卡平均年利率大约是……'), options:[o('21%','21%'), o('5%','5%'), o('12%','12%'), o('40%','40%')], answer:0, explain:o('21.19% in August 2026 (Federal Reserve G.19). It was about 12% in August 2014 and 2015.','美联储 G.19 数据显示，2026 年 8 月是 21.19%。2014 年和 2015 年 8 月约为 12%。') },
  { q:o('For $1,000 at 21.19% APR, how long does $25 per month take in the model?','模型中欠款 1,000 美元，年化利率 21.19%。每月还 25 美元，要还多久？'), options:[o('6 years, with about $750 in interest','6 年，利息约 750 美元'), o('2 months, no interest','2 个月，没有利息'), o('1 year, $20 in interest','1 年，利息 20 美元'), o('it is paid off right away','马上就还清了')], answer:0, explain:o('The model shows 71 months and $750 in interest. The laptop ends up costing $1,750.','模型算出需还 71 个月，利息约 750 美元。电脑的总花费是 1,750 美元。') },
  { q:o('Which message is MOST likely a scam?','哪条信息最可能是诈骗？'), options:[o('“Pay your tax bill today with gift cards or be arrested.”','“今天用礼品卡交税，否则将被逮捕。”'), o('Your school reminds you about a field-trip form.','学校提醒你交春游同意书。'), o('A code arrives right after you log in yourself.','你自己登录后马上收到一个验证码。'), o('Your bank app shows a purchase you made.','银行 App 显示你自己的一笔消费。')], answer:0, explain:o('Government agencies never demand gift cards; threats and rush are classic scam signs.','政府机关从不要求用礼品卡付款；威胁和催促是典型的诈骗信号。') },
  { q:o('A text says your bank account is locked and gives a link. The safest move is…','一条短信说你的银行账户被锁，还附了链接。最安全的做法是……'), options:[o('ignore the link and open the bank’s official app or call the number on your card','不点链接，自己打开银行官方 App 或拨打卡背面的电话'), o('click the link quickly before it expires','趁没过期赶快点链接'), o('reply with your password','回复你的密码'), o('forward it to friends','转发给朋友')], answer:0, explain:o('Contact the company using information you already trust — never the link in the message.','用你本来就信得过的方式联系公司——永远不要用信息里的链接。') }
];
const SORT = {
  bins:[ { id:'r', en:'🚩 Red flag', zh:'🚩 危险信号' }, { id:'s', en:'✅ Safe habit', zh:'✅ 好习惯' } ],
  items:[
    { en:'“Pay with a gift card”', zh:'“用礼品卡付款”', bin:'r' },
    { en:'“Act now or your account is deleted”', zh:'“马上处理，否则删除账户”', bin:'r' },
    { en:'Asks for your password or login code', zh:'索要你的密码或登录验证码', bin:'r' },
    { en:'You won a prize — pay a fee to get it', zh:'你中奖了——先交手续费', bin:'r' },
    { en:'Link with a misspelled company name', zh:'链接里的公司名拼错了', bin:'r' },
    { en:'“Guaranteed” to double your money', zh:'“保证”让你的钱翻倍', bin:'r' },
    { en:'Call the number on the back of your card', zh:'拨打银行卡背面的电话', bin:'s' },
    { en:'Check in the official app yourself', zh:'自己打开官方 App 查看', bin:'s' },
    { en:'Ask a parent before paying online', zh:'网上付款前先问家长', bin:'s' },
    { en:'Pay the full card balance each month', zh:'每月全额还清信用卡', bin:'s' },
    { en:'Keep an emergency fund', zh:'留一笔应急基金', bin:'s' }
  ] };
const CQ = '?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', CT = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/', CP = 'https://commons.wikimedia.org/wiki/File:';
const PH = o('Photo','照片'), YT = o('Video','视频');
const PHOTOS = [
  { type:'youtube', yt:'av3zdxYvCp8', en:'Listen for a habit that keeps credit card interest from building up.', zh:'听听哪种用卡习惯能避免利息越积越多（英文）。', kind:YT, credit:'TED-Ed (YouTube)', license:'YouTube' },
  { src:CT + 'd/d6/19th_century_money_box.jpg/960px-19th_century_money_box.jpg' + CQ, en:'A 19th-century Dutch money box — people have been saving coins for a long time.', zh:'一个 19 世纪的荷兰储钱罐——人们攒硬币已经有很长的历史。', kind:PH, credit:'Prolete', license:'CC0', page:CP + '19th_century_money_box.jpg' },
  { src:'https://upload.wikimedia.org/wikipedia/commons/3/3a/Credit_Cards_In_Wallet_1.jpg', en:'Credit cards in a wallet. Each one is a way to borrow — not extra money.', zh:'钱包里的信用卡。每一张都是借钱的工具——不是多出来的钱。', kind:PH, credit:'Chris Potter', license:'CC BY 2.0', page:CP + 'Credit_Cards_In_Wallet_1.jpg' },
  { src:CT + 'c/c3/QR_codes_for_mobile_pay_in_China.jpg/960px-QR_codes_for_mobile_pay_in_China.jpg' + CQ, en:'QR codes for mobile payment (WeChat and Alipay) in China. Check who you are paying before you scan.', zh:'中国的移动支付二维码（微信和支付宝）。扫码前先看清收款方。', kind:PH, credit:'Harald Groven', license:'CC BY-SA 2.0', page:CP + 'QR_codes_for_mobile_pay_in_China.jpg' },
  { src:CT + '3/36/Cash_machine_-_ATM_-_panoramio.jpg/960px-Cash_machine_-_ATM_-_panoramio.jpg' + CQ, en:'A cash machine (ATM). Never share your PIN — not even with someone who says they work for the bank.', zh:'自动取款机（ATM）。永远不要告诉别人你的密码——哪怕对方说自己是银行员工。', kind:PH, credit:'Bjarne Henning Kvaal', license:'CC BY-SA 3.0', page:CP + 'Cash_machine_-_ATM_-_panoramio.jpg' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Monetaria_moneta_01.JPG/960px-Monetaria_moneta_01.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Money cowry shells (about 2.6 cm long). Long before coins, people in China, Africa and India used shells like these as money — the Chinese characters for money words such as 财, 货 and 贵 still contain 贝, “shell”.', zh:'货贝（约 2.6 厘米长）。在硬币出现以前，中国、非洲和印度的人们都用这样的贝壳当钱——汉字里“财”“货”“贵”等和钱有关的字，至今还带着“贝”字旁。', kind:PH, credit:'H. Zell', license:'CC BY-SA 3.0', page:'https://commons.wikimedia.org/wiki/File:Monetaria_moneta_01.JPG' },
  { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/NYSE127.jpg/960px-NYSE127.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Inside the New York Stock Exchange, seen from the members’ gallery. Buying a share means owning a tiny piece of a company; its price goes up and down every day.', zh:'从会员看台俯瞰纽约证券交易所内部。买一股股票，就是拥有一家公司的一小部分；股价每天都会上下波动。', kind:PH, credit:'Ryan Lawler', license:'Public domain', page:'https://commons.wikimedia.org/wiki/File:NYSE127.jpg' },
  { type:'youtube', yt:'p7HKvqRI_Bo', en:'Watch how buying a share gives someone part ownership in a company.', zh:'看看买入一股股票怎样让人拥有一家公司的部分股权（英文）。', kind:YT, credit:'TED-Ed (YouTube)', license:'YouTube' }
];
