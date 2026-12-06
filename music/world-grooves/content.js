const wgText = (en, zh) => ({ en, zh });
const wgStops = [
  {
    id: 'samba', color: '#ffbe8f', x: 38.0, y: 73.9, steps: 16, sub: 4, bpm: 100,
    place: wgText('Brazil', '巴西'), location: wgText('Rio de Janeiro, Brazil', '巴西 · 里约热内卢'),
    name: wgText('Samba', '桑巴'),
    listen: wgText('Follow the deep drum. Can you tap along as the bright sounds weave around it?', '跟住低沉的鼓声。其他声音穿插进来时，你还能打稳拍子吗？'),
    answer: wgText('The surdo sets the pulse. Notice how every second bass hit is stronger.', '苏尔多鼓稳住拍子。留意两拍里总有一拍更响。'),
    layers: [
      [wgText('Surdo bass drum', '苏尔多低音鼓'), 'bass', [0, 4, 8, 12], [1, 3]],
      [wgText('Tamborim drum', '坦博林小鼓'), 'rim', [0, 3, 6, 7, 10, 13, 15]],
      [wgText('Shaker', '沙锤'), 'shake', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]]
    ],
    photo: ['Samba_surdo1.jpg', 'Jon Nicholls', 'CC BY 2.0', 'by/2.0'],
    caption: wgText('A surdo, the large drum heard in Rio samba.', '苏尔多鼓是里约桑巴常用的大鼓。'),
    video: ['lIN-EIs4VzE', wgText('UNESCO · Samba de roda', '联合国教科文组织 · 圆圈桑巴'), wgText('UNESCO', '联合国教科文组织')],
    story: wgText('Samba de roda grew in Afro-Brazilian communities in Bahia. It helped shape Rio’s samba.', '圆圈桑巴源自巴伊亚的非裔巴西社群。它后来影响了里约桑巴。'),
    cue: wgText('Watch the circle in Bahia. Who keeps the groove going when someone steps inside?', '看巴伊亚的舞圈。有人走到圈中央时，是谁在继续打节奏？'),
    source: 'https://ich.unesco.org/en/RL/samba-de-roda-of-reconcavo-of-bahia-00101'
  },
  {
    id: 'ghana', color: '#92e6cf', x: 49.9, y: 54.4, steps: 12, sub: 3, bpm: 96,
    place: wgText('Ghana', '加纳'), location: wgText('Ewe communities, Ghana', '加纳 · 埃维族社群'),
    name: wgText('Ewe drumming', '埃维族鼓乐'),
    listen: wgText('Listen for a bright bell. Can you tell when its pattern starts again?', '听清亮的铃声。你能听出哪一下回到了起点吗？'),
    answer: wgText('The low drum marks the pulse here. The bell’s repeating pattern helps players stay together.', '在这段循环里，低音鼓打稳拍子。反复出现的铃声帮大家合拍。'),
    layers: [
      [wgText('Low drum', '低音鼓'), 'bass', [0, 3, 6, 9]],
      [wgText('Double bell', '双头铁铃'), 'bell', [0, 2, 4, 5, 7, 9, 11]],
      [wgText('Answering drum', '应答鼓'), 'high', [2, 5, 8, 10]]
    ],
    photo: ['An_Ghanaian_Ewe_Dancer.jpg', 'Prempy', 'CC0 1.0', 'publicdomain/zero/1.0'],
    caption: wgText('An Ewe dancer in Ghana.', '加纳的一位埃维族舞者。'),
    video: ['RlfR6qanaXM', wgText('Africana Fefeworwor Dance Ensemble · Agbadza', 'Africana Fefeworwor 舞团 · 阿格巴扎'), wgText('Africana Fefeworwor Dance Ensemble', 'Africana Fefeworwor 舞团')],
    story: wgText('Agbadza is an Ewe music and dance tradition. A repeating bell part helps players stay together.', '阿格巴扎是埃维族的乐舞传统。反复响起的铃声帮大家合在一起。'),
    cue: wgText('Find a sound that repeats while the other drum parts change.', '找找看，其他鼓声在变化时，哪种声音一直反复出现？'),
    source: 'https://journal.iftawm.org/wp-content/uploads/2022/02/Locke_AAWM_Vol_3_1.pdf'
  },
  {
    id: 'clave', color: '#ffb79a', x: 27.33, y: 45, steps: 16, sub: 2, bpm: 106,
    place: wgText('Cuba', '古巴'), location: wgText('Havana, Cuba', '古巴 · 哈瓦那'),
    name: wgText('Son clave', '古巴颂乐的克拉维节奏'),
    listen: wgText('Tap with the low drum. Can you catch the wood click that lands between taps?', '跟着低音打拍子。你能听出哪一下木棒声落在两拍之间吗？'),
    answer: wgText('The low drum keeps the pulse. The wood accents a space between beats. That’s syncopation.', '低音鼓打稳拍子。木棒在两拍之间打出重音，这就叫切分。'),
    layers: [
      [wgText('Bass pulse', '低音拍子'), 'bass', [0, 2, 4, 6, 8, 10, 12, 14]],
      [wgText('Claves', '克拉维木棒'), 'wood', [0, 3, 6, 10, 12]],
      [wgText('Shaker', '沙锤'), 'shake', [1, 3, 5, 7, 9, 11, 13, 15]]
    ],
    photo: ['Claves.jpg', 'っ', 'CC BY-SA 3.0', 'by-sa/3.0'],
    caption: wgText('Claves are two wooden sticks struck together.', '克拉维木棒是两根相互敲击发声的木棒。'),
    video: ['tGbRZ73NvlY', wgText('Buena Vista Social Club · Chan Chan', '美景俱乐部 ·《Chan Chan》'), wgText('World Circuit Records', 'World Circuit 唱片公司')],
    story: wgText('Clave helps organize son, a Cuban music and dance style. Hear three clicks, then two.', '颂乐是古巴的一种乐舞风格。克拉维节奏把各声部串起来，先敲三下，再敲两下。'),
    cue: wgText('Follow a steady beat in “Chan Chan.” Which sounds land between your taps?', '跟着《Chan Chan》打稳拍子。哪些声音落在你两次拍击之间？'),
    source: 'https://www.worldcircuit.co.uk/artists/buena-vista-social-club/'
  },
  {
    id: 'tabla', color: '#f5d586', x: 70, y: 47.2, steps: 16, sub: 1, bpm: 104,
    place: wgText('India', '印度'), location: wgText('North India', '印度北部'),
    name: wgText('Teentaal', '丁塔尔节奏'),
    listen: wgText('Count four groups of four. Can you hear the change when group three starts?', '每组数四拍，一共四组。第三组一开始，声音有什么变化？'),
    answer: wgText('The high drum continues on beat nine. Wave there, and clap on beats one, five, and thirteen.', '第九拍还有高音。数到这里挥手，在第一、五、十三拍拍手。'),
    layers: [
      [wgText('Low tabla sound', '塔布拉低音'), 'bass', [0, 1, 2, 3, 4, 5, 6, 7, 13, 14, 15]],
      [wgText('High tabla sound', '塔布拉高音'), 'high', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]],
      [wgText('Clap guide', '拍手提示'), 'clap', [0, 4, 12]]
    ],
    photo: ['Tabla.jpg', 'Lestat', 'CC BY-SA 3.0', 'by-sa/3.0'],
    caption: wgText('The tabla pair uses two drums with different pitches.', '一套塔布拉鼓有两面音高不同的鼓。'),
    video: ['As-ClXicqdY', wgText('Supreet Deshpande · Tabla solo', '苏普里特·德什潘德 · 塔布拉鼓独奏'), wgText('Darbar Festival', '达尔巴音乐节')],
    story: wgText('A tala is a repeating beat cycle in Indian classical music. Teentaal has sixteen beats.', '塔拉是印度古典音乐中反复循环的拍子。丁塔尔一轮有十六拍。'),
    cue: wgText('Listen to the tabla solo. Can you hear the return to beat one?', '听塔布拉鼓独奏。你能听出回到第一拍的那一下吗？'),
    source: 'https://player.darbar.org/videos/darbarfestival2017-supreet-deshpande-full-concert'
  },
  {
    id: 'opera', color: '#ffa7b3', x: 84.56, y: 29.72, steps: 8, sub: 2, bpm: 96,
    place: wgText('China', '中国'), location: wgText('Beijing, China', '中国 · 北京'),
    name: wgText('Peking opera percussion', '京剧锣鼓'),
    listen: wgText('Hear the drum call, then the gong answer. Strike a pose with the gong.', '听鼓声发令、锣声应答。锣一响，你也来亮个相。'),
    answer: wgText('In this invented cue, the gong answers twice. The drum gives the first signal.', '在这段自编的示范里，鼓先发令，锣接着应答两次。'),
    layers: [
      [wgText('Bangu drum', '板鼓'), 'high', [0, 1, 3, 4]],
      [wgText('Large gong', '大锣'), 'gong', [2, 6]],
      [wgText('Cymbals', '铙钹'), 'shake', [2, 5, 6, 7]]
    ],
    photo: ['Bangu_(8625251866).jpg', 'Xavier Serra', 'CC BY-SA 2.0', 'by-sa/2.0'],
    caption: wgText('A bangu drummer in Peking opera.', '京剧中的板鼓演奏者。'),
    video: ['8-stTzpNxns', wgText('The Rats Having Fun', '《子鼠闹天》'), wgText('China Oriental Performing Arts Group', '中国东方演艺集团')],
    story: wgText('Peking opera percussion can cue an entrance or punctuate a pose. The drummer leads the ensemble.', '京剧锣鼓能提示上场，也能突出亮相。鼓师领着大家一起演奏。'),
    cue: wgText('Watch this percussion piece. How do the players make the rats sound lively?', '看这段打击乐表演。演奏者怎样用锣鼓表现活泼的小老鼠？'),
    source: 'https://www.cnpoc.cn/cnpoc/gjkt/200807/b63fed6376d540a896bae558765d2d82.shtml'
  },
  {
    id: 'hiphop', color: '#c6baff', x: 24, y: 20, steps: 16, sub: 4, bpm: 88,
    place: wgText('New York', '纽约'), location: wgText('The Bronx, New York', '美国纽约 · 布朗克斯'),
    name: wgText('Hip-hop breakbeat', '嘻哈鼓段'),
    listen: wgText('Count to four like you’re warming up for a dance. Which counts get the snare?', '像跳舞热身那样数到四。军鼓在哪几拍响？'),
    answer: wgText('The snare stresses beats two and four. That’s a backbeat.', '军鼓加重第二拍和第四拍，这叫反拍重音。'),
    layers: [
      [wgText('Kick drum', '底鼓'), 'bass', [0, 6, 8, 11]],
      [wgText('Snare drum', '军鼓'), 'clap', [4, 12]],
      [wgText('Hi-hat', '踩镲'), 'shake', [0, 2, 4, 6, 8, 10, 12, 14, 15]]
    ],
    photo: ['Grandmaster_Flash_(872341618).jpg', 'stu_spivack', 'CC BY-SA 2.0', 'by-sa/2.0'],
    caption: wgText('Grandmaster Flash at the Ingenuity Festival.', 'Grandmaster Flash 在创意节上的演出。'),
    video: ['eaDF0BSKguI', wgText('Grandmaster Flash demonstrates Quick Mix', 'Grandmaster Flash 示范快速混音'), wgText('Sway’s Universe', 'Sway’s Universe')],
    story: wgText('Hip-hop grew in Bronx communities. DJs used two turntables to repeat drum breaks.', '嘻哈在布朗克斯的社区中兴起。DJ 用两台唱机反复播放鼓段。'),
    cue: wgText('Watch the DJ’s hands. How does he bring the same drum break back?', '看 DJ 的双手。他怎样让同一段鼓声再次响起？'),
    source: 'https://www.thehenryford.org/collections/explore/articles/the-early-history-of-hip-hop-in-three-flyers'
  }
];

const wgQuestions = [
  {
    q: wgText('Your foot taps evenly as the drum plays a pattern. What are you following?', '鼓声有疏有密，脚却一直均匀地打拍子。脚跟着什么走？'),
    options: [wgText('The beat', '稳定的拍子'), wgText('Every drum hit', '每一次击鼓'), wgText('The loudest sound', '最响的声音')],
    answer: 0, explain: wgText('The beat is the steady pulse. A rhythm can skip beats or fit sounds between them.', '拍子是稳定的脉动。节奏可以跳过某些拍，也可以在两拍之间加声音。')
  },
  {
    q: wgText('At 60 beats per minute, how far apart are the beats?', '速度是每分钟 60 拍时，相邻两拍隔多久？'),
    options: [wgText('One second', '一秒'), wgText('Two seconds', '两秒'), wgText('One minute', '一分钟')],
    answer: 0, explain: wgText('Sixty beats in sixty seconds gives one beat each second, like a clock.', '一分钟有六十秒，所以每秒一拍，就像秒针每秒走一格。')
  },
  {
    q: wgText('Which change could create syncopation over a steady beat?', '拍子保持不变，哪种变化会产生切分？'),
    options: [wgText('Accent a hit between two beats.', '加重两拍之间的一下。'), wgText('Speed up every sound together.', '让所有声音一起加快。'), wgText('Repeat only the steady beats.', '只重复稳定的拍子。')],
    answer: 0, explain: wgText('Syncopation puts emphasis where you expect it less, such as between beats.', '切分把重音移到意料之外的位置，比如两拍之间。')
  },
  {
    q: wgText('The rings finish together. One claps three times, one knocks twice. What differs?', '两圈同时转完。外圈拍三下，内圈敲两下。两圈哪里不同？'),
    options: [wgText('How many sounds each ring fits into a lap', '每圈里响的次数'), wgText('How long a lap lasts', '转完一圈的时间'), wgText('Where each lap starts', '每圈的起点')],
    answer: 0, explain: wgText('Both rings share a lap. In this polyrhythm, they divide that time differently.', '两圈同时转完，但各自用不同的方式划分同一段时间。这就是这里的复节奏。')
  },
  {
    q: wgText('Spread three hits as evenly as possible across eight spots. How wide are the gaps?', '在八格里尽量均匀地放三颗响珠。它们各隔几格？'),
    options: [wgText('Three, three, two', '三格、三格、两格'), wgText('One, one, six', '一格、一格、六格'), wgText('Four, three, one', '四格、三格、一格')],
    answer: 0, explain: wgText('Eight cannot split into three equal whole gaps. The tresillo gaps differ by just one step.', '八格不能分成三个相等的整数间隔。三击型的间隔最多只差一格。')
  },
  {
    q: wgText('What happens after the last spot of a rhythm necklace?', '节奏项链走完最后一个位置之后，会发生什么？'),
    options: [wgText('The next step is the first spot again.', '下一步回到第一个位置。'), wgText('The necklace plays backward.', '项链倒着播放。'), wgText('All the hits sound together.', '所有珠子同时响。')],
    answer: 0, explain: wgText('The final gap crosses the top of the ring. A cycle keeps coming back around.', '最后一段间隔跨过顶端，接回起点。循环会一圈接一圈地重复。')
  },
  {
    q: wgText('Why might a Peking opera drummer play a sharp cue?', '京剧鼓师为什么可能突然打出一个清脆的提示？'),
    options: [wgText('To mark an actor’s move or entrance', '给演员的动作或上场打信号'), wgText('To restart a turntable', '让唱机重新播放'), wgText('To count sixteen beats every time', '每次都数满十六拍')],
    answer: 0, explain: wgText('The percussion works with the action. A sharp sound can mark an entrance or pose.', '打击乐配合舞台动作。清脆的一声可以提示上场，也可以突出亮相。')
  },
  {
    q: wgText('You borrow an idea from Agbadza for a beat. How could you credit it?', '你从阿格巴扎借了一个点子来编节奏。怎样注明来源比较合适？'),
    options: [wgText('Name the Ewe tradition and the musicians you heard.', '写出埃维族乐舞传统和你听过的演奏者。'), wgText('Call it “the rhythm of Africa.”', '叫它“非洲的节奏”。'), wgText('Say a computer invented the tradition.', '说这个传统是电脑发明的。')],
    answer: 0, explain: wgText('Name the tradition and the players. It shows respect for the people who keep it alive.', '说出乐舞传统和演奏者的名字，就是在尊重传承这些音乐的人。')
  }
];
