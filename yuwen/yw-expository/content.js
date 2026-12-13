/* Bilingual models and practice data for Reading Expository Texts. */
const o = (en, zh) => ({ en, zh });

const METHODS = {
  下定义: [o('Definition', '下定义'), o('Names the group and the essential features.', '指出所属类别和本质特征。')],
  举例子: [o('Example', '举例子'), o('Gives a real case that makes an idea concrete.', '用具体事例把抽象的意思讲清楚。')],
  列数字: [o('Numbers', '列数字'), o('Uses measurements or counts to give a precise sense of scale.', '用测量的数据或数量说明特点。')],
  作比较: [o('Comparison', '作比较'), o('Compares the same feature in two things.', '把两种事物的同一特征放在一起比较。')],
  打比方: [o('Analogy', '打比方'), o('Uses a familiar image to make a feature vivid.', '借熟悉的形象，把一个特征说得生动易懂。')],
  分类别: [o('Classification', '分类别'), o('Groups things using a clear rule.', '按同一个标准把事物归类。')],
  引资料: [o('Citing a source', '引资料'), o('Uses a published source to support a claim.', '引用有出处的资料来支持说法。')],
  摹状貌: [o('Describing shape', '摹状貌'), o('Uses specific details to describe how something looks.', '用具体的词语描写事物的样子。')]
};

const PASSAGES = [
  {
    title: o('Zhaozhou Bridge', '千年赵州桥'),
    features: o('Its age and the design of its arches.', '建桥年代和桥拱的构造。'),
    focus: 2,
    words: [
      ['洨河','Xiáo Hé',o('Xiao River', '赵州桥下的河流')],
      ['砌','qì',o('lay stones', '把砖石垒起来')],
      ['跨度','kuàdù',o('distance across an opening', '拱洞两端之间的水平距离')],
      ['隋朝','Suí cháo',o('Sui dynasty', '中国古代的一个朝代')]
    ],
    lines: [
      [o('A stone arch bridge has an arched opening built of stone blocks.', '石拱桥是用石块砌成拱形桥洞的桥。'), ['下定义'], o('The sentence names the structure and the material.', '说明了桥洞的形状和建桥的材料。')],
      [o('Li Chun built the Zhaozhou Bridge in Hebei during the Sui dynasty, about 1,400 years ago.', '河北洨河上的赵州桥建于隋朝，由匠师李春设计建造，距今约1400年。'), ['列数字'], o('The rounded age shows how long the bridge has stood.', '用约数说明桥建成多久了。')],
      [o('The entire bridge is 50.82 metres long. That is a little shorter than two 28-metre basketball courts.', '桥长50.82米，比两个长28米的篮球场首尾相接还短一点。'), ['列数字','作比较'], o('The measurement gives its length. Two familiar courts help the reader picture it.', '数字给出长度。两个熟悉的球场让人想象出桥有多长。')],
      [o('Its main arch spans 37.02 metres.', '主拱跨度达37.02米。'), ['列数字'], o('This measurement gives the clear width under the main arch.', '这个数字说明主拱两端之间的净宽。')],
      [o('Two small arches sit on each shoulder. From a distance, the bridge looks like a rainbow over the river.', '主拱两肩各有两个小拱。远远望去，整座桥像一道彩虹卧在河上。'), ['打比方'], o('The shape of a rainbow helps you picture the curve of the bridge.', '用彩虹的形状，帮助读者想象桥身的弧线。')],
      [o('During floods, some water can pass through the small arches. The openings also make the bridge lighter.', '涨水时，一部分水可以从小拱流过。小拱还减轻了桥身重量，节省了石料。'), [], o('This sentence explains the design’s purpose directly.', '这句话直接说明小拱的作用。')],
      [o('In 1991, the American Society of Civil Engineers recognized the bridge as a historic engineering landmark.', '1991年，美国土木工程师学会将赵州桥列为国际土木工程历史古迹。'), ['引资料'], o('Naming the engineering society lets readers check the recognition.', '写出评定机构，读者就能查证这项认定。')]
    ]
  },
  {
    title: o('Suzhou gardens', '苏州园林'),
    features: o('Suzhou has several well-known gardens. In some small gardens, the view changes every few steps.', '苏州有多座名园。有的园子不大，走几步就能看到不同的景色。'),
    focus: 3,
    words: [
      ['拙政园','Zhuōzhèng Yuán',o('Humble Administrator’s Garden', '苏州的一座古典园林')],
      ['亩','mǔ',o('about 667 square metres', '面积单位，约667平方米')],
      ['漏窗','lòuchuāng',o('a patterned opening you can see through', '有镂空图案、能透出景色的窗')],
      ['计成','Jì Chéng',o('Ming garden designer', '明代造园家')],
      ['宛','wǎn',o('as if', '仿佛，好像')]
    ],
    lines: [
      [o('Famous Suzhou gardens include the Humble Administrator’s Garden, Lingering Garden, Net Master’s Garden and Lion Grove.', '苏州园林有许多名园，如拙政园、留园、网师园和狮子林。'), ['举例子'], o('The names give specific examples that readers can visit.', '举出能实地游览的例子。')],
      [o('We can group gardens by who built them, such as imperial and private gardens. Most Suzhou gardens were private.', '按建造者的身份，可以分出皇家园林和私家园林等类型。苏州园林大多属于私家园林。'), ['分类别'], o('Who built each garden is the rule used to group it.', '用建造者的身份作为分类标准。')],
      [o('The Humble Administrator’s Garden covers about 5.2 hectares. Beijing’s Summer Palace covers about 290 hectares, over fifty times as much.', '拙政园占地约78亩。北京颐和园约4350亩，是它的五十多倍。'), ['列数字','作比较'], o('Comparing areas highlights how much scenery fits into the smaller garden.', '比较面积，突出拙政园虽小却有丰富的景致。')],
      [o('A lattice window is like a picture frame. Each step reveals a new view.', '园中的漏窗就像一个个画框。每走一步，框里的风景就换一幅。'), ['打比方'], o('A familiar frame helps readers picture how the window selects one view.', '用熟悉的画框说明漏窗怎样框出一幅景。')],
      [o('Clear pools sit beside layered rockeries. Winding paths disappear and reappear among them.', '池水清清，假山层层叠叠，曲折的小路时隐时现。'), ['摹状貌'], o('“Layered” describes the rockeries. “Winding” describes the paths.', '“层层叠叠”写出假山的样子，“曲折”写出小路的走向。')],
      [o('The Ming garden designer Ji Cheng wrote in Yuanye, “Though made by people, it seems shaped by nature.”', '明代造园家计成在《园冶》中写道：“虽由人作，宛自天开。”'), ['引资料'], o('Ji Cheng’s book shows the design ideal behind the gardens.', '引用计成的著作，说明营造园林的理念。')]
    ]
  },
  {
    title: o('China’s Sky Eye (FAST)', '中国天眼'),
    features: o('A huge dish gathers faint signals from space.', '反射面巨大，能汇聚微弱信号。'),
    focus: 4,
    words: [
      ['射电','shèdiàn',o('radio waves from space', '天体发出的无线电波')],
      ['喀斯特','kāsītè',o('land shaped by dissolving rock', '可溶岩被水溶蚀后形成的地貌')],
      ['洼地','wādì',o('hollow or basin', '比周围低的地方')],
      ['脉冲星','màichōngxīng',o('a star remnant that sends regular pulses', '能发出规律脉冲信号的恒星遗迹')]
    ],
    lines: [
      [o('A radio telescope is a telescope that receives radio waves from objects in space.', '射电望远镜是一种接收天体发出的无线电波的望远镜。'), ['下定义'], o('Receiving radio waves is the feature that defines this type of telescope.', '接收无线电波，是这类望远镜的本质特征。')],
      [o('FAST sits in a natural hollow in Pingtang, Guizhou. Its dish is 500 metres across.', 'FAST建在贵州平塘的天然喀斯特洼地里。它的反射面口径为500米。'), ['列数字'], o('The diameter tells readers how wide the whole dish is.', '口径说明整个反射面有多宽。')],
      [o('Seen from above, the dish covers about 30 football pitches.', '从上方看，反射面占地约相当于30个足球场。'), ['作比较'], o('The comparison uses area. It is based on a 105 by 68 metre pitch.', '用面积作比较，球场按105米乘68米估算。')],
      [o('The dish has about 4,450 panels. A section changes shape to focus radio waves.', '反射面由约4450块反射单元拼成。观测时，其中一部分会调整形状，聚集无线电波。'), ['列数字'], o('The panel count gives a sense of how the structure is built.', '单元块数让读者了解反射面的构造规模。')],
      [o('Like a giant wok, it gathers faint signals from deep space.', '它像一口巨大的锅，汇聚来自宇宙深处的微弱信号。'), ['打比方'], o('The wok helps you picture the dish’s curve.', '用锅的形状，帮助读者想象反射面的曲面。')],
      [o('Arecibo’s reflector was 305 metres across. FAST’s whole dish is nearly 200 metres wider.', '阿雷西博的反射面口径为305米。FAST整个反射面比它宽近200米。'), ['作比较','列数字'], o('The dishes differ in width by 195 metres: 500 minus 305.', '用500减去305，算出两块反射面相差195米。')],
      [o('For example, by July 2023 FAST had found more than 800 new pulsars.', '例如，截至2023年7月，FAST已发现800多颗新脉冲星。'), ['举例子','列数字'], o('The count, tied to a date, shows one result of using the telescope.', '把数量和日期写清楚，说明望远镜取得的一项成果。')]
    ]
  }
];

const SCALE = [
  [o('FAST dish', 'FAST反射面'), 500],
  [o('Arecibo (1963–2020)', '阿雷西博（1963—2020）'), 305],
  [o('Football pitch length', '足球场长度'), 105],
  [o('Green Bank Telescope', '绿岸望远镜'), 100],
  [o('Zhaozhou Bridge length', '赵州桥全长'), 50.82]
];

const ORDQ = [
  { t:o('The life of a silkworm', '蚕的一生'), ty:'时间', why:o('Stages follow each other in time.', '按生长发育的先后，是时间顺序。'),
    c:[['蚕卵在春天孵化，钻出黑色的小蚕。', 'In spring the eggs hatch into tiny black silkworms.'], ['小蚕不停地吃桑叶，一般要蜕四次皮才长大。', 'They eat mulberry leaves non-stop and usually moult four times.'], ['长大的蚕吐丝结茧，在茧里变成蛹。', 'Grown silkworms spin a cocoon and become pupae inside.'], ['蚕蛾破茧而出。交配后，雌蛾会产卵。', 'The moth emerges from the cocoon. After mating, the female lays eggs.']] },
  { t:o('The Forbidden City’s central axis', '故宫中轴线'), ty:'空间', why:o('From south to north along the axis — space order.', '沿中轴线由南向北介绍，是空间顺序。'),
    c:[['从南面的午门进入故宫，', 'Enter through the Meridian Gate in the south,'], ['穿过太和门，眼前就是高大的太和殿；', 'pass the Gate of Supreme Harmony to the great Hall of Supreme Harmony;'], ['太和殿后面是方形的中和殿；', 'behind it stands the square Hall of Central Harmony;'], ['再往北，是保和殿。', 'further north, the Hall of Preserving Harmony.']] },
  { t:o('The blue sky', '蓝色的天空'), ty:'逻辑', why:o('Phenomenon → cause → conclusion: logical order.', '从现象到原因再到结论，是逻辑顺序。'),
    c:[['晴天时，我们抬头看到的天空是蓝色的。', 'On a clear day the sky looks blue.'], ['太阳光是由红、橙、黄、绿、蓝、靛、紫等多种颜色的光混合而成的。', 'Sunlight is a mix of many colours.'], ['蓝光的波长比红光短，空气分子更容易把蓝光向四面八方散射。', 'Air molecules scatter blue light more strongly than red light.'], ['所以，从各个方向射进我们眼睛的蓝光最多，天空就显得蓝了。', 'Scattered blue light reaches our eyes from many directions, making the sky appear blue.']] },
  { t:o('How the Zhaozhou Bridge is built', '赵州桥的构造'), ty:'空间', why:o('Whole → parts, big arch → small arches → railings: space order.', '从整体到局部、从下到上介绍，是空间顺序。'),
    c:[['赵州桥横跨在洨河上，是一座单孔石拱桥。', 'The bridge crosses the Xiao River with a single great arch.'], ['桥身下面的大拱由28道拱圈并列组成。', 'The big arch is made of 28 arch rings side by side.'], ['大拱的两肩上，各有两个小拱。', 'On each shoulder of the big arch are two small arches.'], ['桥面两侧是雕刻精美的石栏板。', 'Along both edges of the deck run carved stone railings.']] }
];


const PRECISION = [
  {
    topic: o('Bridge age', '建桥年代'), word: o('about', '约'),
    kept: o('The Zhaozhou Bridge is about 1,400 years old.', '赵州桥距今已有约1400年。'),
    cut: o('The Zhaozhou Bridge is 1,400 years old.', '赵州桥距今已有1400年。'),
    withWord: o('An estimated age', '表示估计的年龄'), withoutWord: o('Sounds like an exact age', '听起来像确切的年龄'),
    reason: o('Even with a known construction period, 1,400 is a rounded age. Keep “about” to show the estimate.', '建桥年代有史料依据，但1400年是约数。保留“约”，才能表明这是一种估计。'),
    cue: '≈'
  },
  {
    topic: o('Surviving bridges', '现存石拱桥'), word: o('surviving', '现存'),
    kept: o('Zhaozhou is among the earliest surviving open-spandrel stone arch bridges.', '赵州桥是现存最早的一批敞肩石拱桥之一。'),
    cut: o('Zhaozhou is among the earliest open-spandrel stone arch bridges.', '赵州桥是最早的一批敞肩石拱桥之一。'),
    withWord: o('Bridges still standing', '只说今天还在的桥'), withoutWord: o('Every bridge ever built', '范围扩大到曾经建过的桥'),
    reason: o('“Surviving” limits the comparison to bridges still standing. Zhaozhou’s open spandrels are the holes above the main arch.', '“现存”把比较范围限定为今天还在的桥。敞肩式石拱桥的主拱两侧留有小拱洞。'),
    cue: '⊂'
  },
  {
    topic: o('Suzhou gardens', '园林类型'), word: o('Most', '大多'),
    kept: o('Most Suzhou gardens were private gardens.', '苏州园林大多属于私家园林。'),
    cut: o('Suzhou gardens were private gardens.', '苏州园林属于私家园林。'),
    withWord: o('A majority', '只说大部分'), withoutWord: o('Reads as a blanket claim', '像是在说所有园林'),
    reason: o('“Most” allows for exceptions. Keep it unless you have evidence for the whole group.', '“大多”允许有例外。如果证据只适用于大部分，就要保留这个词。'),
    cue: '%'
  },
  {
    topic: o('Silkworms', '蚕的生长'), word: o('usually', '一般'),
    kept: o('A silkworm usually moults four times before spinning a cocoon.', '小蚕一般蜕四次皮，之后吐丝结茧。'),
    cut: o('A silkworm moults four times before spinning a cocoon.', '小蚕蜕四次皮，之后吐丝结茧。'),
    withWord: o('The typical pattern', '说明通常的规律'), withoutWord: o('Sounds like a fixed rule', '像是一条没有例外的规律'),
    reason: o('Some silkworm varieties have a different number of moults. “Usually” marks the common pattern.', '有些蚕的品种蜕皮次数不同。“一般”表明这里只说常见情况。'),
    cue: '≈'
  },
  {
    topic: o('Life beyond Earth', '地外生命'), word: o('So far, ', '目前'),
    kept: o('So far, scientists have found no confirmed life beyond Earth.', '科学家目前尚未确认在地球以外发现生命。'),
    cut: o('Scientists have found no confirmed life beyond Earth.', '科学家尚未确认在地球以外发现生命。'),
    withWord: o('Evidence up to now', '明确说的是到现在为止'), withoutWord: o('Time limit is less explicit', '时间范围不再那么明确'),
    reason: o('“So far” makes the time limit explicit. Future evidence may change the conclusion.', '“目前”明确限定时间。将来如果有新证据，结论还可能改变。'),
    cue: '→'
  }
];

const WORKSHOP = [
  {
    title: o('Garden window', '园林漏窗'), keys: ['打比方'],
    plain: o('A lattice window surrounds part of the view.', '漏窗框住了窗外的一小片景色。'),
    model: o('A lattice window is like a picture frame. Each step reveals a new view.', '园中的漏窗像一个画框。每走一步，框里的风景就换一幅。'),
    feature: o('The window frames one view at a time.', '漏窗每次框出一幅景。'),
    effect: o('A familiar picture frame helps the reader imagine looking through the window.', '用熟悉的画框，帮助读者想象透过窗看到的景色。')
  },
  {
    title: o('Panda cub', '熊猫幼崽'), keys: ['列数字','作比较'], display: o('1 : 900', '1∶900'),
    plain: o('A newborn panda is very small.', '刚出生的大熊猫很小。'),
    model: o('A newborn panda weighs roughly one nine-hundredth as much as its mother.', '大熊猫初生时的体重约为母体的九百分之一。'),
    feature: o('The cub is tiny beside its mother.', '与母亲相比，幼崽非常小。'),
    effect: o('The ratio gives the reader a concrete sense of the contrast.', '用数字和比较，把幼崽有多小说得具体。'),
    url: 'https://nationalzoo.si.edu/animals/giant-panda'
  },
  {
    title: o('The Moon', '月球'), keys: ['作比较','列数字'], display: o('3,475 km', '3475 千米'),
    plain: o('The Moon is smaller than Earth.', '月球比地球小。'),
    model: o('The Moon is about 3,475 kilometres across. That is a little over one-quarter of Earth’s diameter.', '月球直径约3475千米，略大于地球直径的四分之一。'),
    feature: o('The Moon’s diameter is much smaller than Earth’s.', '月球直径比地球小得多。'),
    effect: o('A number gives the diameter. Comparing two diameters makes it easier to picture.', '数字给出直径。比较两个直径，就能想象月球有多大。'),
    url: 'https://science.nasa.gov/moon/facts/'
  },
  {
    title: o('Honeycomb', '蜂巢'), keys: ['打比方'], display: o('Six sides', '六条边'),
    plain: o('Honeycomb cells fit tightly together.', '蜂巢的巢房紧挨着排列。'),
    model: o('The six-sided cells fit together like tiles.', '六边形的巢房像一块块地砖，紧挨着排列。'),
    feature: o('The cells have a repeating shape and fit tightly.', '巢房形状相同，排列紧密。'),
    effect: o('Tiles help the reader picture the pattern.', '用地砖打比方，让读者想象出巢房的排列。'),
    url: 'https://animaldiversity.org/accounts/Apis_mellifera/'
  },
  {
    title: o('Rock groups', '岩石类别'), keys: ['分类别'], display: o('Three groups', '三大类'),
    plain: o('Rocks form in different ways.', '岩石的形成方式各不相同。'),
    model: o('By how they form, rocks fall into three groups: igneous, sedimentary and metamorphic.', '按成因，岩石可以分为岩浆岩、沉积岩和变质岩。'),
    feature: o('Rocks can be grouped by how they form.', '岩石可以按成因归类。'),
    effect: o('One rule organizes three groups.', '用同一个标准归出三类，条理清楚。'),
    url: 'https://www.usgs.gov/faqs/what-are-types-rocks'
  },
  {
    title: o('Fossils', '化石'), keys: ['下定义'], display: o('Remains or traces', '遗体或遗迹'),
    plain: o('Fossils can tell us about past life.', '化石能帮助我们了解古代生物。'),
    model: o('A fossil is a preserved remain or trace of past life.', '化石是保存下来的古代生物遗体或遗迹。'),
    feature: o('Fossils are preserved remains or traces.', '化石是保存下来的遗体或遗迹。'),
    effect: o('The definition gives the essential traits. A footprint can count as a trace.', '这个定义点明了本质特征。古生物留下的足迹也属于遗迹。'),
    url: 'https://www.nps.gov/subjects/fossils/what-is-a-fossil.htm'
  },
  {
    title: o('Hibernation', '动物冬眠'), keys: ['举例子'], display: o('Hedgehogs', '刺猬'),
    plain: o('Some mammals hibernate.', '有些哺乳动物会冬眠。'),
    model: o('Some mammals hibernate. Hedgehogs and ground squirrels are two examples.', '有些哺乳动物会冬眠，例如刺猬和地松鼠。'),
    feature: o('Hibernation occurs in different mammals.', '不同种类的哺乳动物都可能冬眠。'),
    effect: o('Naming animals makes the claim concrete.', '举出具体动物，让读者明白这句话指的是什么。'),
    url: 'https://www.open.edu/openlearn/nature-environment/natural-history/surviving-the-winter/content-section-0/?printable=1'
  },
  {
    title: o('Magnetic needle', '指南针'), keys: ['引资料'], display: o('Dream Pool Essays', '《梦溪笔谈》'),
    plain: o('People in China used a magnetic needle centuries ago.', '几百年前，中国人就会用磁针辨别方向。'),
    model: o('Shen Kuo wrote in Dream Pool Essays that rubbing a needle on lodestone made it point south.', '北宋沈括在《梦溪笔谈》中记载：“方家以磁石磨针锋，则能指南。”'),
    feature: o('The magnetic compass has a long recorded history in China.', '中国使用指南针的历史有文献记载。'),
    effect: o('Naming the author and book lets readers check the historical record.', '写清作者和书名，方便读者查证史料。'),
    url: 'https://www.quanxue.cn/ct_baijia/mengxi/mengxi179.html'
  },
  {
    title: o('Mount Qomolangma', '珠穆朗玛峰'), keys: ['列数字'], display: o('8,848.86 m', '8848.86 米'),
    plain: o('Mount Qomolangma, or Everest, is the world’s highest mountain above sea level.', '珠穆朗玛峰是世界上海拔最高的山峰。'),
    model: o('Mount Qomolangma rises 8,848.86 metres above sea level.', '珠穆朗玛峰的海拔是8848.86米。'),
    feature: o('The mountain has a very high elevation.', '山峰的海拔很高。'),
    effect: o('The measured elevation states exactly what “high” means here.', '实测海拔把“高”说明得具体、准确。'),
    url: 'https://www.mfa.gov.cn/zyxw/202012/t20201208_348872.shtml'
  },
  {
    title: o('The Great Wall', '长城'), keys: ['打比方'], display: o('Like a dragon', '像一条长龙'),
    plain: o('A section of the Great Wall winds through the mountains.', '一段长城在山岭间蜿蜒。'),
    model: o('The Great Wall winds along the ridges like a dragon.', '长城像一条长龙，沿着山脊蜿蜒伸展。'),
    feature: o('The wall is long and winding.', '城墙绵长而曲折。'),
    effect: o('A dragon gives the reader an image of its shape.', '用长龙的形象，帮助读者想象长城的走向。')
  },
  {
    title: o('Cicadas', '十七年蝉'), keys: ['举例子'], display: o('17 years', '17 年'),
    plain: o('Some cicadas spend years underground.', '有些蝉的若虫在地下生活许多年。'),
    model: o('Some cicadas spend years underground. In the eastern US, 17-year cicadas are one example.', '有些蝉的若虫在地下生活多年。美国东部的十七年蝉就是一例。'),
    feature: o('Some young cicadas live underground for a long time.', '有些蝉的若虫在地下生活的时间很长。'),
    effect: o('The example anchors the general claim in one real life cycle.', '用一种蝉的生长周期说明这个特点，让说法更具体。'),
    url: 'https://home.nps.gov/articles/000/cicadas-brood-x.htm'
  },
  {
    title: o('Chrysanthemum', '菊花'), keys: ['摹状貌'], display: o('Curling petals', '卷曲的花瓣'),
    plain: o('This chrysanthemum has many petals.', '这朵菊花有很多花瓣。'),
    model: o('Long, curling petals lie in layers around a golden centre.', '细长卷曲的花瓣层层叠叠，围着一簇金黄的花蕊。'),
    feature: o('This flower has layered, curled petals.', '这朵花的花瓣卷曲，层层叠叠。'),
    effect: o('Specific shape words make this flower easy to picture.', '描写形状的词语让花朵的样子生动可感。')
  },
  {
    title: o('Dinosaurs', '恐龙'), keys: ['举例子'], display: o('Living dinosaurs', '现存的恐龙'),
    plain: o('A branch of dinosaurs still lives today.', '恐龙的一个分支延续到了今天。'),
    model: o('Birds are living dinosaurs. A sparrow is one familiar example.', '鸟类是现存的恐龙。常见的麻雀就是一例。'),
    feature: o('Living birds belong to the dinosaur group.', '现存的鸟类属于恐龙类群。'),
    effect: o('A familiar bird makes an unexpected scientific fact concrete.', '用熟悉的鸟来举例，让意想不到的科学事实变得具体。'),
    url: 'https://www.nhm.ac.uk/discover/how-dinosaurs-evolved-into-birds.html'
  },
  {
    title: o('Tempered glass', '钢化玻璃'), keys: ['作比较','列数字'], display: o('About 4×', '约4倍'),
    plain: o('Tempered glass can resist greater stress.', '钢化玻璃能承受更大的应力。'),
    model: o('Fully tempered glass is about four times as strong as untreated glass of the same thickness.', '同样厚度的全钢化玻璃，强度约为未经强化的玻璃的四倍。'),
    feature: o('Tempering increases the glass’s strength.', '钢化处理能提高玻璃的强度。'),
    effect: o('Using the same thickness makes the strength comparison meaningful.', '在同样厚度下比较，能突出钢化处理带来的差异。'),
    url: 'https://en.wikipedia.org/wiki/Tempered_glass'
  }
];

const CT = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/', CP = 'https://commons.wikimedia.org/wiki/File:';
const YT = (yt, en, zh, ch) => ({ type:'youtube', yt, en, zh, kind:o('Video', '视频'), credit:ch + ' (YouTube)', license:'YouTube' });
const PHOTOS = [
  { src:CT + '1/14/Anji_%28Zhaozhou%29_Bridge_2011.jpg/960px-Anji_%28Zhaozhou%29_Bridge_2011.jpg', en:'The arch of Zhaozhou Bridge curves over the river.', zh:'2011年的赵州桥，主拱弯成一道弧线，横跨洨河。', kind:o('Bridge', '石拱桥'), credit:'crazlei', license:'CC BY 2.0', page:CP + 'Anji_(Zhaozhou)_Bridge_2011.jpg' },
  { src:CT + '8/81/Humble_Administrator%27s_Garden_Suzhou_November_2017_001.jpg/960px-Humble_Administrator%27s_Garden_Suzhou_November_2017_001.jpg', en:'The Humble Administrator’s Garden (拙政园), Suzhou.', zh:'苏州拙政园。', kind:o('Garden', '园林'), credit:'King of Hearts', license:'CC BY-SA 4.0', page:CP + 'Humble_Administrator%27s_Garden_Suzhou_November_2017_001.jpg' },
  { src:CT + '2/2c/Through_the_octagonal_window_%286508372507%29.jpg/960px-Through_the_octagonal_window_%286508372507%29.jpg', en:'Through an octagonal window in the Lingering Garden (留园) — the window frames the view like a picture.', zh:'透过留园的八角窗看风景——窗就像画框。', kind:o('Window', '窗景'), credit:'kevinmcgill', license:'CC BY-SA 2.0', page:CP + 'Through_the_octagonal_window_(6508372507).jpg' },
  { src:CT + 'd/d1/202508_FAST_%28Five-hundred-meter_Aperture_Spherical_radio_Telescope%29.jpg/960px-202508_FAST_%28Five-hundred-meter_Aperture_Spherical_radio_Telescope%29.jpg', en:'FAST, the 500 m radio telescope in Guizhou (photo 2025).', zh:'贵州的500米口径球面射电望远镜FAST（2025年摄）。', kind:o('Telescope', '射电望远镜'), scale:o('500 m across', '口径500米'), credit:'SCJiang', license:'CC BY-SA 4.0', page:CP + '202508_FAST_(Five-hundred-meter_Aperture_Spherical_radio_Telescope).jpg' },
  { src:CT + '5/5b/Lugou-Bridge-lions-3593.jpg/960px-Lugou-Bridge-lions-3593.jpg', en:'Some of the stone lions on the Lugou Bridge railings. Each lion is different, and small lions hide on the big ones, so people joke they are “impossible to count” (卢沟桥的狮子——数不清).', zh:'卢沟桥栏杆上的石狮子。每只都不一样，大狮子身上还藏着小狮子，所以有歇后语“卢沟桥的狮子——数不清”。', kind:o('Bridge', '石拱桥'), credit:'Vmenkov', license:'CC BY-SA 3.0', page:CP + 'Lugou-Bridge-lions-3593.jpg' },
  YT('Ch1ijUTA5Ig', 'Follow the tour’s route across Lugou Bridge.', '跟着镜头，沿卢沟桥一路前行。', 'Visit Beijing'),
  YT('xsPOs-yCJ3g', 'Follow the camera through a Suzhou garden and watch the view change as it moves.', '跟着镜头游览苏州园林。留意每一步，景色怎样变化。', 'UNESCO'),
  YT('eG8BkiXaoko', 'This English-language clip uses numbers and aerial views to show how big FAST is.', '看看视频怎样用数字和航拍镜头说明“中国天眼”的大小（英文）。', 'CGTN')
];
const LINKS = [
  ['https://www.asce.org/about-civil-engineering/history-and-heritage/historic-landmarks/zhaozhou-bridge', o('ASCE: the Zhaozhou Bridge landmark', '美国土木工程师学会：赵州桥'), o('Why American engineers call it a world landmark of civil engineering.', '看看美国工程师为什么把它评为国际土木工程历史古迹。'), 'asce.org'],
  ['https://fast.bao.ac.cn/', o('FAST official site', 'FAST官方网站'), o('Facts, news and pulsar discoveries from the National Astronomical Observatories.', '国家天文台FAST的介绍、新闻和脉冲星成果。'), 'fast.bao.ac.cn'],
  ['https://www.dpm.org.cn/', o('The Palace Museum', '故宫博物院'), o('Follow the central axis and see the buildings in the order you pass them.', '沿中轴线游览故宫，看看建筑依次怎样排列。'), 'dpm.org.cn'],
  ['https://basic.smartedu.cn/', o('National Smart Education Platform', '国家中小学智慧教育平台'), o('Official lessons on Grade 8 expository texts (《中国石拱桥》《苏州园林》).', '教育部平台，有八年级说明文单元（《中国石拱桥》《苏州园林》）的名师课。'), 'basic.smartedu.cn'],
  ['https://owl.purdue.edu/owl/general_writing/academic_writing/essay_writing/expository_essays.html', o('Purdue OWL: expository essays', '普渡写作实验室：说明文写作'), o('How English expository writing is organised — compare with 说明顺序.', '英文说明文怎样组织结构，和说明顺序比一比。'), 'owl.purdue.edu']
];


const QUIZ = [
 { q:o('Which sentence uses NUMBERS (列数字)?', '下列句子运用了列数字的说明方法的一项是____。'), options:[o('The main arch spans 37.02 metres.', '大拱的跨度达37.02米。'), o('It looks like a rainbow over the river.', '像一道彩虹卧在河上。'), o('Most Suzhou gardens were private gardens.', '苏州园林大多属于私家园林。'), o('The pools are clear and the rockeries rise in layers.', '池水清清，假山层层叠叠。')], answer:0, explain:o('37.02 m is a measured figure.', '“37.02米”是确切的数字。') },
 { q:o('Can you delete “about” from “The Zhaozhou Bridge is about 1,400 years old”?', '“赵州桥距今已有约1400年”中的“约”能否删去？'), options:[o('No. “About” shows that the age is an estimate.', '不能。“约”表示估计，删去后变成确切数字，与实际不符'), o('Yes. The word adds no meaning.', '能。“约”没有实际意义'), o('Yes. The sentence becomes shorter.', '能。删去后更简洁'), o('No. The sentence would stop rhyming.', '不能。删去后不押韵')], answer:0, explain:o('Keep “about” so the claim matches the evidence.', '保留“约”，说法才和证据相配。') },
 { q:o('What is the object (说明对象) of “The Zhaozhou Bridge” text?', '短文《千年赵州桥》的说明对象是____。'), options:[o('the Zhaozhou Bridge', '赵州桥'), o('Li Chun', '李春'), o('the Xiao River', '洨河'), o('the Sui dynasty', '隋朝')], answer:0, explain:o('Everything in it describes the bridge.', '全文都在介绍赵州桥。') },
 { q:o('Which method does “A lattice window is like a picture frame” use?', '“园中的漏窗就像一个个画框”运用的说明方法是____。'), options:[o('analogy (打比方)', '打比方'), o('comparison (作比较)', '作比较'), o('definition (下定义)', '下定义'), o('describing shape (摹状貌)', '摹状貌')], answer:0, explain:o('“Like” introduces a familiar image, a picture frame.', '用“像”把漏窗比作画框。') },
 { q:o('Which statement about analogy (打比方) is right?', '关于说明文中的“打比方”，下列说法正确的是____。'), options:[o('It helps readers picture a feature.', '它是说明方法，目的是把事物特征说得通俗易懂、生动形象'), o('Call it figurative language (比喻) when you name the method.', '它就是比喻，答题时应写“运用了比喻”'), o('It makes the text more precise with numbers.', '它用数字使说明更准确'), o('It is only used in narratives.', '它只用在记叙文中')], answer:0, explain:o('In a method analysis, call it an analogy (打比方).', '分析说明方法时，要写“打比方”。') },
 { q:o('Describing the Forbidden City from the Meridian Gate northwards follows…', '从午门往北依次介绍故宫中轴线上的建筑，用的是____。'), options:[o('space order', '空间顺序'), o('time order', '时间顺序'), o('logical order', '逻辑顺序'), o('no order', '没有顺序')], answer:0, explain:o('A route through a place.', '按方位由南向北，是空间顺序。') },
 { q:o('“Why is the sky blue?” (phenomenon → cause → conclusion) uses…', '《天空为什么是蓝色的》按“现象—原因—结论”来写，用的是____。'), options:[o('logical order', '逻辑顺序'), o('space order', '空间顺序'), o('time order', '时间顺序'), o('flashback', '倒叙')], answer:0, explain:o('Cause and effect = logic.', '因果关系属于逻辑顺序。') },
 { q:o('Which sentence CITES A SOURCE?', '下列句子运用了引资料的说明方法的一项是____。'), options:[o('Ji Cheng wrote in Yuanye that a garden should look as if nature shaped it.', '计成在《园冶》中说：“虽由人作，宛自天开。”'), o('The Humble Administrator’s Garden covers about 78 mu.', '拙政园占地约78亩。'), o('Suzhou has famous gardens such as Humble Administrator’s Garden and Lingering Garden.', '苏州园林像拙政园、留园都很有名。'), o('A radio telescope is a type of telescope.', '射电望远镜是一种……望远镜。')], answer:0, explain:o('A quotation from a Ming-dynasty book.', '引用了明代《园冶》的话。') },
 { q:o('Bar chart: How much wider is FAST’s whole dish than Arecibo’s former dish?', '读“500米有多大”图：FAST的口径比阿雷西博大约多____。'), options:[o('about 200 m (195 m)', '约200米（195米）'), o('about 50 m', '约50米'), o('about 400 m', '约400米'), o('they are the same', '一样大')], answer:0, explain:o('500 − 305 = 195 m.', '500－305＝195（米）。') },
 { q:o('Which statement about expository texts is WRONG?', '下列关于说明文的说法，错误的一项是____。'), options:[o('It may invent a plot to be more exciting.', '说明文可以虚构情节，使文章更吸引人'), o('Its language must be accurate.', '说明文的语言要准确'), o('It explains an object’s features or a principle.', '说明文说明事物的特征或事理'), o('It may use several methods together.', '说明文可以综合运用多种说明方法')], answer:0, explain:o('Expository texts must be factual.', '说明文要真实、科学，不能虚构。') },
 { q:o('What does comparison (作比较) mainly do?', '“作比较”这种说明方法的作用主要是____。'), options:[o('make a feature clearer by comparing two things', '把两样事物放在一起比，让特点更清楚'), o('divide things into groups', '使说明条理清楚'), o('reveal the essence', '揭示事物的本质'), o('add a story', '增加故事情节')], answer:0, explain:o('Comparison makes the feature stand out.', '通过比较，突出特征。') },
 { q:o('“A radio telescope is a telescope that receives radio waves from objects in space.” Which method is this?', '“射电望远镜是一种接收天体发出的无线电波的望远镜。”运用的说明方法是____。'), options:[o('definition', '下定义'), o('example', '举例子'), o('analogy', '打比方'), o('classification', '分类别')], answer:0, explain:o('The sentence names the group and the essential feature.', '这句话指出所属类别和本质特征，是下定义。') }
];


const ORDER_SORT = { bins:[{ id:'t', en:'Time order', zh:'时间顺序' }, { id:'s', en:'Space order', zh:'空间顺序' }, { id:'l', en:'Logical order', zh:'逻辑顺序' }],
  items:[ { en:'How papermaking spread from Cai Lun to Europe', zh:'介绍造纸术从蔡伦改进到传入欧洲的经过', bin:'t' }, { en:'A seed sprouts, grows leaves, flowers, fruits', zh:'介绍一粒种子发芽、长叶、开花、结果的过程', bin:'t' }, { en:'The Great Wall built from the Warring States to the Ming', zh:'介绍长城从战国到明朝的修筑历史', bin:'t' },
    { en:'A pagoda floor by floor, bottom to top', zh:'从下往上介绍一座宝塔的各层', bin:'s' }, { en:'A garden’s scenery from far to near', zh:'由远及近介绍园林的景物', bin:'s' }, { en:'The Forbidden City from south to north', zh:'由南到北介绍故宫中轴线上的建筑', bin:'s' },
    { en:'First the rainbow, then why it forms', zh:'先讲现象，再分析彩虹形成的原因', bin:'l' }, { en:'A panda’s habits, most important first', zh:'从主要到次要介绍大熊猫的生活习性', bin:'l' }, { en:'Why earthquakes happen, simple to complex', zh:'由浅入深解释地震发生的原因', bin:'l' } ] };

