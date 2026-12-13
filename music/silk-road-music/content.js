window.SilkContent = (() => {
  const texts = [];
  const credit = (en, zh) => ({ en, zh });
  const b = (en, zh) => { const pair = { en, zh }; texts.push(pair); return pair; };

  const wiki = file => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file);
  const museum = credit('The Metropolitan Museum of Art · CC0', '纽约大都会艺术博物馆 · CC0');
  const photos = {
    pipa: { file: 'pipa.jpg', page: wiki('Pipa_MET_DP216710.jpg'), caption: b('Ming pipa, around 1600', '明代琵琶，约公元1600年'), alt: b('A pear-shaped body and a long fretted neck', '梨形琴身，长琴颈上排列着品'), credit: museum },
    mural: { file: 'mural.jpg', page: wiki('Dunhuang_Cave_220_Pipa.jpg'), caption: b('Pipa player, Mogao Cave 220', '莫高窟第220窟的琵琶乐伎'), alt: b('A painted musician holds a lute sideways.', '壁画中的乐师横抱琵琶。'), credit: credit('Unknown artist · public domain', '佚名画师 · 公共领域') },
    biwa: { file: 'biwa.jpg', page: wiki('模造螺鈿紫檀五弦琵琶の正面.jpg'), caption: b('Replica of the five-string biwa', '五弦琵琶复原品'), alt: b('Five strings cross a decorated wooden body.', '五根琴弦从带图案的木质琴身上方经过。'), credit: credit('Tokyo National Museum / ColBase · CC BY 4.0', '东京国立博物馆 / ColBase · CC BY 4.0') },
    oud: { file: 'oud.jpg', page: wiki('Ūd_MET_DP346448.jpg'), caption: b('Oud made by Manol, 1916', '1916年马诺尔制作的乌德琴'), alt: b('A round-bodied oud with a smooth neck and bent pegbox', '琴身圆润，琴颈光滑，弦轴箱向后弯'), credit: museum },
    lute: { file: 'lute.jpg', page: wiki('Lute_MET_DP168844.jpg'), caption: b('Italian lute, late 1500s', '意大利鲁特琴，16世纪晚期'), alt: b('A lute with a carved sound hole and frets across its neck', '鲁特琴的琴身上有雕花音孔，琴颈上横着一排品'), credit: museum }
  };

  const instruments = {
    pipa: b('Pipa', '琵琶'), biwa: b('Biwa', '日本琵琶'), barbat: b('Barbat', '巴尔巴特琴'),
    oud: b('Oud', '乌德琴'), lute: b('European lute', '欧洲鲁特琴')
  };
  // The junctions are schematic waypoints rather than additional historic stops.
  const points = {
    changan: [646,173], nara: [748,139], dunhuang: [545,147], central: [376,149],
    persia: [304,177], baghdad: [231,165], italy: [111,135], med: [170,144]
  };
  const roads = [
    ['changan','dunhuang','Q602 163 545 147'], ['dunhuang','central','Q452 127 376 149'],
    ['central','persia','Q337 166 304 177'], ['persia','baghdad','Q274 178 231 165'],
    ['baghdad','med','Q195 150 170 144'], ['med','italy','Q140 135 111 135'],
    ['changan','nara','C696 194 713 165 748 139']
  ];
  const stops = [
    { id: 'changan', pin: 'sr-below', place: b('Chang’an', '长安'), voice: 'pipa', photo: 'pipa',
      story: b('Pear-shaped lutes came to China from Central Asia. The pipa became popular at the Tang court. Today, players usually hold it upright.', '梨形拨弦乐器从中亚传入中国。琵琶在唐代宫廷很受欢迎。今天的乐师多竖抱琵琶。') },
    { id: 'dunhuang', place: b('Dunhuang', '敦煌'), voice: 'pipa', photo: 'mural',
      story: b('Find the sideways pipa in this early Tang painting. Travelling musicians carried tunes and dances between oasis towns.', '找找这幅初唐壁画里横抱的琵琶。来往的乐师把曲调和舞步带到不同的绿洲城镇。') },
    { id: 'persia', pin: 'sr-below', place: b('Persia', '波斯'), voice: 'barbat',
      story: b('Persian musicians played this short-necked lute. Historians link the barbat to the oud.', '波斯乐师弹奏这种短颈拨弦乐器。历史学家认为，巴尔巴特琴与乌德琴有渊源。') },
    { id: 'baghdad', place: b('Baghdad', '巴格达'), voice: 'oud', photo: 'oud',
      story: b('An oud player can slide a finger along its smooth neck. The pitch glides with the finger.', '乌德琴的琴颈光滑。演奏者沿弦滑动手指，音高也跟着变化。') },
    { id: 'italy', pin: 'sr-below', place: b('Italy', '意大利'), voice: 'lute', photo: 'lute',
      story: b('The oud reached Europe through places like medieval Iberia. The raised strips on this Italian lute are called frets.', '乌德琴经由中世纪的伊比利亚半岛等地传入欧洲。这件意大利鲁特琴上凸起的细条叫作“品”。') },
    { id: 'nara', place: b('Nara', '奈良'), voice: 'biwa', photo: 'biwa',
      story: b('This replica shows a lute thought to have reached Japan from Tang China. Nara keeps the eighth-century original. Spot the camel rider.', '这件复原品的原件可能是从唐朝传到日本的。8世纪的原件藏在奈良。找找骑骆驼的人。') }
  ];

  const scales = {
    pentatonic: { name: b('Chinese pentatonic', '中国五声音阶'), notes: [0,2,4,7,9,12],
      fact: b('Listen for the wide jumps from E to G and from A to the higher C.', '留意 E 到 G、A 到高音 C 之间较宽的音程。') },
    bayati: { name: b('Arabic Bayati', '阿拉伯巴亚提'), notes: [0,1.5,3,5,7,8,10,12],
      fact: b('The diamond marks the second pitch. Use the slider below to compare it with the nearest piano keys.', '菱形标出第二个音。用下面的滑块，对照听相邻两个琴键的音。') },
    major: { name: b('Major scale', '大调音阶'), notes: [0,2,4,5,7,9,11,12],
      fact: b('This scale is common in European music. Listen for smaller gaps before notes four and eight.', '欧洲音乐常用这种音阶。听听第四个音和第八个音前面较小的音程。') }
  };

  const rhythms = {
    footsteps: { name: b('Steady footsteps', '均匀脚步'), label: b('Frame drum', '框鼓'), steps: [3,0,1,0,2,0,1,0] },
    dance: { name: b('Offbeat dance', '切分舞步'), label: b('Woodblock', '木块'), steps: [3,0,0,1,0,2,1,0] },
    court: { name: b('Light taps', '轻轻点拍'), label: b('Tambourine', '铃鼓'), steps: [2,0,1,1,2,0,0,1] }
  };
  const tracks = {
    melody: { title: b('Melody', '旋律'), options: {
      pipa: b('Pipa · China', '琵琶 · 中国'), oud: b('Oud · West Asia', '乌德琴 · 西亚'),
      biwa: b('Biwa · Japan', '日本琵琶 · 日本'), lute: b('Lute · Europe', '鲁特琴 · 欧洲'), barbat: b('Barbat · Persia', '巴尔巴特琴 · 波斯') } },
    backing: { title: b('Drone · held note', '持续音'), options: {
      sheng: b('Sheng · China', '笙 · 中国'), duduk: b('Duduk · Armenia', '杜杜克管 · 亚美尼亚'),
      bowed: b('Bowed viol · Europe', '维奥尔琴 · 欧洲'), off: b('No drone', '关闭持续音') } },
    rhythm: { title: b('Rhythm', '节奏'), options: Object.fromEntries(Object.entries(rhythms).map(([key, value]) => [key, value.label])) }
  };

  const videos = [
    { id: 'ksiM1wRcutQ', museum: 'https://www.metmuseum.org/art/collection/search/503651', name: b('Wu Man · White Snow in Spring', '吴蛮 ·《阳春白雪》'),
      clue: b('Watch how she plucks the string rapidly to keep the sound going.', '看她怎样快速拨弦，让声音持续。'), credit: credit('The Metropolitan Museum of Art', '纽约大都会艺术博物馆') },
    { id: '-7wrPXkiV9g', museum: 'https://www.mfa.org/membership/museum-council/news/2017/fall/art-in-tune', name: b('Mal Barsamian · Oud improvisation', '马尔·巴尔萨米安 · 乌德琴即兴演奏'),
      clue: b('Listen for short decorations between the longer notes.', '听听长音之间短小的装饰音。'), credit: credit('Museum of Fine Arts, Boston', '波士顿美术博物馆') },
    { id: 'UTgSm5fuIAA', audio: 'https://agakhanmastermusicians.bandcamp.com/track/teahouse', name: b('Aga Khan Master Musicians', '阿迦汗音乐大师组合'),
      clue: b('Listen for players from different traditions answering each other.', '听听来自不同音乐传统的乐师怎样用乐器彼此回应。'), credit: credit('Smithsonian National Museum of Asian Art', '史密森尼国立亚洲艺术博物馆') }
  ];
  const sources = [
    [b('UNESCO · Land and sea routes', '联合国教科文组织 · 丝绸之路的陆路与海路'), 'https://www.unesco.org/en/silk-roads/about-silk-roads'],
    [b('Smithsonian Folklife · Music and exchange', '史密森尼民俗节 · 丝路音乐与交流'), 'https://festival.si.edu/2002/the-silk-road/music-and-musicians-along-the-silk-road/smithsonian'],
    [b('International Dunhuang Programme · Music and dance', '国际敦煌项目 · 敦煌乐舞'), 'https://idp.bl.uk/discover/learning/dunhuang/dunhuang-articles/dunhuang-at-work/dunhuangs-creative-culture/'],
    [b('The Met · Music in Tang China', '纽约大都会艺术博物馆 · 唐代音乐'), 'https://www.metmuseum.org/essays/music-and-art-of-china'],
    [b('The Met · The Ming pipa', '纽约大都会艺术博物馆 · 明代琵琶'), 'https://www.metmuseum.org/art/collection/search/503651'],
    [b('The Met · The oud and the European lute', '纽约大都会艺术博物馆 · 乌德琴与欧洲鲁特琴'), 'https://www.metmuseum.org/essays/the-lute'],
    [b('Encyclopaedia Iranica · Barbat', '《伊朗百科全书》· 巴尔巴特琴'), 'https://www.iranicaonline.org/articles/barbat/'],
    [b('Tokyo National Museum · Shōsōin treasures', '东京国立博物馆 · 正仓院宝物'), 'https://www.tnm.jp/modules/r_free_page/index.php?id=1968'],
    [b('Suntory Museum of Art · Recreating the five-string biwa', '三得利美术馆 · 复原五弦琵琶'), 'https://www.suntory.com/sma/exhibition/2022_1/display.html?ke=hd'],
    [b('Japan’s Imperial Household Agency · Five-string biwa', '日本宫内厅 · 五弦琵琶'), 'https://www.kunaicho.go.jp/en/kids/shisetsu/shosoin.html'],
    [b('MaqamWorld · Maqam Bayati', 'MaqamWorld · 巴亚提玛卡姆'), 'https://www.maqamworld.com/en/maqam/bayati.php'],
    [b('MusicTheory.net · The major scale', 'MusicTheory.net · 大调音阶'), 'https://www.musictheory.net/lessons/21'],
    [b('World Health Organization · Safe listening', '世界卫生组织 · 安全聆听'), 'https://www.who.int/news-room/questions-and-answers/item/deafness-and-hearing-loss-safe-listening'],
    [b('National Core Arts Standards · MU:Cn11', '美国国家核心艺术标准 · MU:Cn11'), 'https://www.nationalartsstandards.org/content/connect-11-relate-musical-ideas-and-works-varied-context-deepen-understanding'],
    [b('Smithsonian Learning Lab · C3 history standards', '史密森尼学习实验室 · C3 历史标准'), 'https://learninglab.si.edu/standards/D2.His.2.6-8/2954']
  ];

  const q = (question, options, explain) => ({ q: b(...question), options: options.map(pair => b(...pair)), answer: 0, explain: b(...explain) });
  const quiz = [
    q(['Which feature links the pipa, oud and biwa?', '琵琶、乌德琴和日本琵琶有什么共同点？'],
      [['A neck and plucked strings', '有琴颈，靠拨弦发声'], ['A bow and two strings', '有琴弓和两根弦'], ['A skin you strike', '靠敲打鼓皮发声']],
      ['Makers in different regions kept the neck and plucked strings, while details such as frets varied.', '各地的乐器都保留了琴颈和拨弦的设计，是否有品等细节则有所不同。']),
    q(['What can an oud player do on its smooth neck?', '乌德琴没有品，乐师可以怎样演奏？'],
      [['Slide continuously between pitches', '在不同音高之间连续滑动'], ['Make every string sound the same', '让每根弦发出同一个音'], ['Turn plucks into drum hits', '把拨弦声变成鼓声']],
      ['With no raised frets, the player’s finger can slide freely to a new pitch.', '琴颈上没有凸起的品，手指可以顺着琴弦滑到另一个音高。']),
    q(['What does the Cave 220 painting help us see?', '莫高窟第220窟的壁画能让我们看出什么？'],
      [['How a painter showed a lute player', '画师怎样描绘弹琵琶的人'], ['The exact tune the player performed', '画中人弹奏的具体曲调'], ['The route of one specific instrument', '某一件乐器走过的完整路线']],
      ['The mural shows the instrument’s shape and how the player holds it. To learn what was played, historians need other evidence, such as written records.', '壁画画出了乐器的形状和演奏姿势。要了解当时演奏了什么，还得找文字记载等证据。']),
    q(['How many different note names are in this pentatonic scale?', '这个五声音阶里有几个不同的音名？'],
      [['Five', '五个'], ['Six', '六个'], ['Seven', '七个']],
      ['The sixth dot repeats the first note’s name, one octave higher.', '第六个音和第一个音同名，但高了八度。']),
    q(['Where did the second note land in the Bayati demo?', '巴亚提示范里的第二个音落在哪里？'],
      [['Between two piano pitches', '两个钢琴键的音高之间'], ['On the highest key', '最高的琴键上'], ['On the same pitch as the first note', '和第一个音一样高']],
      ['Some music uses pitches between the notes a standard piano can play.', '有些音乐使用的音高，落在标准钢琴的两个琴键之间。']),
    q(['Which part of the jam holds a steady pitch?', '混音中，哪个声部保持一个音高？'],
      [['The drone', '持续音'], ['The drum rhythm', '鼓点'], ['The moving melody', '不断变化的旋律']],
      ['The held note gives the moving tune a steady pitch to play against.', '持续音用固定的音高，衬托不断变化的旋律。']),
    q(['Why are the Silk Roads drawn with several branches?', '丝绸之路为什么画出了好几条分支？'],
      [['People travelled by many land and sea routes.', '人们走过许多不同的陆路和海路。'], ['Everyone took the same road in order.', '所有人都按同一个顺序走同一条路。'], ['The instruments all travelled on the same boat.', '所有乐器都坐同一艘船出发。']],
      ['Trade routes formed a network. Instruments and musical ideas moved in several directions.', '贸易路线连成一张网。乐器和音乐风格会向不同方向传播。']),
    q(['How do the musicians in “Teahouse” share their musical traditions?', '《茶馆》里的乐师怎样交流各自的音乐传统？'],
      [['Play instruments from different traditions together.', '让来自不同传统的乐器一起合奏。'], ['Give every instrument the same sound.', '把所有乐器弹成同一种声音。'], ['Use only one tradition in every piece.', '每首曲子都只使用同一种传统。']],
      ['The musicians make new music together using instruments from their own traditions, such as the pipa and qanun.', '乐师用各自传统中的乐器一起创作，比如让琵琶和卡农琴合奏。'])
  ];

  return { texts, b, photos, instruments, points, roads, stops, scales, tracks, rhythms, videos, sources, quiz };
})();
