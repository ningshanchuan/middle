window.WhaleRecords = (() => {
  const pair = (en, zh) => ({ en, zh });
  const traits = {
    ear: { name: pair('Ear region', '耳部骨骼'), symbol: '◉' },
    pelvis: { name: pair('Pelvis', '骨盆'), symbol: '◇' },
    hind: { name: pair('Hind limbs', '后肢'), symbol: '⌁' }
  };
  const preserved = (en, zh) => ({ status: 'bone', text: pair(en, zh) });
  const comparison = (en, zh) => ({ status: 'living', text: pair(en, zh) });
  const gap = (en, zh) => ({ status: 'gap', text: pair(en, zh) });
  const unlisted = (en, zh) => ({ status: 'unlisted', text: pair(en, zh) });
  const records = [
    {
      id: 'paki', name: pair('Pakicetus', '巴基鲸'), band: [49, 47], anchor: 48,
      observations: {
        ear: preserved('A bone around the middle ear has a thick inner wall. This feature helps identify early whales.', '中耳周围有一块内壁很厚的骨头。这个特征有助于辨认早期鲸类。'),
        pelvis: gap('The original skull find contains no pelvis. This record leaves the shape of the hips unknown.', '最初发现的是头骨，其中没有骨盆。仅凭这份记录，无法知道骨盆的形状。'),
        hind: gap('This skull find preserves no leg bones. Later skeletons provide separate evidence for walking.', '这块头骨没有保存腿骨。后来发现的其他骨架，才提供了能行走的证据。')
      },
      motion: pair('The ear bone helps identify Pakicetus as an early whale relative. To infer that it walked, scientists needed limb bones from other finds.', '耳部骨骼帮助科学家把巴基鲸认作早期鲸类。要推断它能行走，还得看后来发现的四肢骨。')
    },
    {
      id: 'maia', name: pair('Maiacetus', '慈母鲸'), band: [48, 47], anchor: 47,
      observations: {
        ear: unlisted('This record focuses on the adult skeleton’s hips and feet. Use Pakicetus to inspect an ear clue.', '这份记录主要展示成年个体的骨盆和脚骨。耳部线索可以在巴基鲸的记录中查看。'),
        pelvis: preserved('The pelvis connects to fused vertebrae near the back of the spine. Vertebrae are the bones that form the spine.', '骨盆与脊柱后端的几块椎骨相连。这几块椎骨长在了一起。椎骨是组成脊柱的骨头。'),
        hind: preserved('The adult skeleton has well-developed hind limbs with long toe bones.', '成年个体的骨架有发达的后肢，脚趾骨也很长。')
      },
      motion: pair('Long feet could push against water. The firm link between pelvis and spine could carry weight onto the hind legs on land.', '长脚可以划水。骨盆与脊柱牢固相连，在陆地上也能把身体的重量传到后肢。')
    },
    {
      id: 'doru', name: pair('Dorudon', '矛齿鲸'), band: [38, 36], anchor: 37,
      observations: {
        ear: preserved('The skull has a specialized ear region, including an ear canal shaped differently from that of land mammals.', '头骨的耳区有特殊结构，其中耳道的形状与陆生哺乳动物不同。'),
        pelvis: preserved('The small hip bones are separate from the spine.', '骨盆很小，与脊柱分离。'),
        hind: preserved('The hind limbs are tiny compared with the body. They still contain bones of the leg, foot and toes.', '与身体相比，后肢很小，却仍有腿骨、脚骨和趾骨。')
      },
      motion: pair('Tiny hind limbs and a separate pelvis make walking unlikely. Flattened tail bones point to a broad tail fin that pushed against water.', '后肢很小，骨盆又与脊柱分离，它很可能无法行走。扁平的尾椎提示它有宽大的尾鳍，可以推水前进。')
    },
    {
      id: 'basi', name: pair('Basilosaurus', '龙王鲸'), band: [40, 35], anchor: 37,
      observations: {
        ear: unlisted('This record shows evidence from the hips and legs. It leaves the ear region out of the comparison.', '这份记录展示骨盆和后肢的证据，耳部骨骼未列入本次对照。'),
        pelvis: preserved('The hip bones are small relative to the long body and have no bony connection to the spine.', '与修长的身体相比，骨盆很小，而且没有骨骼把它与脊柱连接起来。'),
        hind: preserved('The fossil has very small hind limbs, even though the spine is extremely long.', '化石保留了很长的脊柱，但后肢非常小。')
      },
      motion: pair('The tiny legs could not support the animal on land. Its long spine and tail bones suggest it swam using its body and tail.', '小小的后肢无法在陆地上支撑身体。长脊柱和尾骨提示它靠身体和尾巴摆动来游泳。')
    },
    {
      id: 'pilot', name: pair('Living pilot whale', '现生领航鲸'), band: [0, 0], anchor: 0,
      observations: {
        ear: unlisted('This comparison uses the living whale’s pelvis and body outline. It leaves out the ear.', '现生鲸的对照记录用到骨盆和身体轮廓，未展示耳部。'),
        pelvis: comparison('A pair of small pelvic bones sits inside the body, separate from the spine.', '一对小骨盆骨藏在身体内部，与脊柱分离。'),
        hind: { status: 'absent', text: pair('A living pilot whale has front flippers and no external hind legs.', '现生领航鲸有一对胸鳍，身体外面看不到后腿。') }
      },
      motion: pair('Watch a living pilot whale move its broad tail fin up and down. The two lobes of the fin are called flukes.', '现生领航鲸上下摆动宽大的尾鳍来游泳。尾鳍分成左右两叶。')
    }
  ];
  const photos = [
    {
      file: 'dorudon-skull.jpg', width: 2000, height: 1333,
      commons: 'Dorudon_atrox_skull_and_forelegs_-_Smithsonian.JPG', license: '2.0',
      alt: pair('A long toothed skull and mounted forelimb bones in a Smithsonian case', '史密森尼博物馆展柜里，细长的头骨上有一排牙齿，旁边是前肢骨。'),
      caption: pair('Dorudon’s skull and forelimb at the Smithsonian. Photo by Tim Evanson via Wikimedia Commons.', '史密森尼博物馆展出的矛齿鲸头骨和前肢。图片：Tim Evanson，经 Wikimedia Commons 提供。')
    },
    {
      file: 'dorudon-hindlimbs.jpg', width: 2670, height: 2000,
      commons: 'Dorudon_hindlimbs.jpg', license: '4.0',
      alt: pair('Close-up of Dorudon’s small pelvic and toe bones against much larger vertebrae', '矛齿鲸小小的骨盆和脚趾骨特写，后面是大得多的椎骨。'),
      caption: pair('A Dorudon mount at the Senckenberg Museum. Follow the little bones outward to the toes. Photo by Ghedoghedo via Wikimedia Commons.', '森肯贝格博物馆展出的矛齿鲸骨骼。沿着小骨头向外看，可以找到脚趾。图片：Ghedoghedo，经 Wikimedia Commons 提供。')
    }
  ];
  const question = (prompt, correct, distractors, explain) => ({
    q: pair(...prompt), options: [correct, ...distractors].map(option => pair(...option)), answer: 0, explain: pair(...explain)
  });
  const quiz = [
    question(['A skull preserves a thick bone around the middle ear. What kind of statement is that?', '头骨保留了中耳周围的一块厚骨头。这句话属于哪一类？'],
      ['An observation', '观察记录'], [['An estimate of age', '年代估计'], ['An inference about swimming', '关于游泳的推断']],
      ['You can look at and measure the bony structure itself. Swimming behavior requires an inference from evidence.', '骨骼结构可以直接查看和测量。游泳方式则要根据证据来推断。']),
    question(['The original Pakicetus skull has no leg bones. What can that find tell us about its legs?', '最初发现的巴基鲸头骨没有腿骨。仅凭这件化石能知道它的腿是什么样吗？'],
      ['The skull leaves that unanswered.', '这块头骨无法回答。'], [['It had no legs.', '它没有腿。'], ['Its front and back legs were equal in length.', '它的前肢和后肢一样长。']],
      ['A missing part in one fossil is a gap in the record. Scientists can look for other specimens that preserve it.', '一件化石缺少某个部位，只说明这份记录不完整。科学家可以寻找保留了该部位的其他标本。']),
    question(['The 38–36 and 40–35 million-year bands overlap. Which date lies in both?', '两条年代带分别是距今 3800 万至 3600 万年、4000 万至 3500 万年。哪个年代落在两条带的重叠处？'],
      ['37 million years ago', '距今 3700 万年'], [['39 million years ago', '距今 3900 万年'], ['35 million years ago', '距今 3500 万年']],
      ['The overlapping portion is about 38 to 36 million years ago. Thirty-seven falls inside that shared window.', '重叠部分约为距今 3800 万至 3600 万年。距今 3700 万年落在这个范围内。']),
    question(['Which two observations best support a change in how ancient whales could move?', '哪两项观察最能支持古鲸的运动方式发生过变化？'],
      ['Maiacetus had large hind limbs. Dorudon had tiny hind limbs.', '慈母鲸的后肢发达，矛齿鲸的后肢很小。'], [['Both animals have scientific names.', '两种动物都有学名。'], ['Dorudon is older than a living pilot whale.', '矛齿鲸比现生领航鲸古老。']],
      ['The fossils preserve different hind limbs. In Dorudon, the tiny legs and separate pelvis would have made walking difficult.', '两件化石的后肢不同。矛齿鲸的后肢很小，骨盆也与脊柱分离，因此很难行走。']),
    question(['Dorudon had tiny feet and a pelvis separate from the spine. What inference fits both clues?', '矛齿鲸的脚很小，骨盆又与脊柱分离。哪种推断同时符合这两条线索？'],
      ['Its hind legs probably could not support walking on land.', '它的后肢很可能无法支撑它在陆地上行走。'], [['It probably ran fast on land.', '它可能在陆地上跑得很快。'], ['It probably had no feet while alive.', '它活着时很可能没有脚。']],
      ['The small feet and separate pelvis both make it unlikely that the hind legs could carry the animal’s weight.', '脚很小，骨盆又与脊柱分离，后肢很可能无法承受身体的重量。']),
    question(['Why put a living pilot whale at the present-day end of the display?', '为什么要在时间轴的今天这一端放一条现生领航鲸？'],
      ['Its body gives us a comparison for the fossil body parts.', '它的身体可以与化石保留的部位对照。'], [['It dates every fossil on the chart.', '它能确定图中每件化石的年代。'], ['It shows which exact fossil individual became a modern whale.', '它能指出哪个化石个体变成了现代鲸。']],
      ['We can compare parts such as the pelvis across fossil and living whales. A living whale gives us a view of movement, too.', '我们可以对比化石和现生鲸的骨盆等部位，也能直接观察现生鲸怎么游。']),
    question(['Two different fossil whales lived at about the same time. What does this show?', '两种古鲸生活在大致相同的年代。这说明什么？'],
      ['Different kinds of whales could coexist.', '不同类群的鲸可以同时存在。'], [['One fossil must be the direct parent of the other.', '其中一个化石个体一定是另一个的亲代。'], ['The two whales must have had the same shape.', '这两种鲸的形状一定相同。']],
      ['Animals from different branches can live at the same time. Fossil ages alone do not identify direct ancestors.', '不同演化分支上的动物可以同时存在。仅凭化石的年代无法确定直接祖先。']),
    question(['Scientists date ash layers near a fossil bed. How can this help?', '科学家测定化石层附近火山灰的年代。这有什么用？'],
      ['It can narrow the estimated age of the fossil.', '它可以缩小化石年代的估计范围。'], [['It can show precisely how the animal swam.', '它可以精确说明动物怎样游泳。'], ['It can fill in missing limb bones.', '它可以补全缺失的四肢骨。']],
      ['Dated layers above and below a fossil can bracket its age when the rocks stay in their original order.', '如果地层顺序没有改变，化石上下两层的年代就能限定化石的年龄范围。'])
  ];
  return { pair, traits, records, photos, quiz };
})();
