(() => {
  const t = (en, zh) => ({ en, zh });
  const works = [
    {
      id: 'farm',
      name: t('Farmers’ dance', '朝鲜族农乐舞'),
      source: 'https://www.unesco.org/archives/multimedia/document-340',
      video: 'https://srvarcstream3a.unesco.org/arcstream/video/clt_00960-EN_x264.mp4',
      contextUrl: 'https://www.ihchina.cn/directory_details/11791',
      contextName: t('China’s intangible heritage archive', '中国非物质文化遗产网'),
      before: t('At 2:38, performers carry banners and instruments along a path between fields.', '2 分 38 秒时，表演者举着旗帜、带着乐器，沿田间小路行进。'),
      context: t('The heritage archive describes the dance as part of seasonal gatherings in Korean communities in northeast China. Music and dance express hopes for a good harvest and mark celebrations. This film records selected moments from a living tradition.',
        '中国非物质文化遗产网介绍，农乐舞是中国东北朝鲜族岁时节庆活动中的表演艺术。人们用音乐和舞蹈祈盼丰收、欢庆佳节。这部影片记录了这一传统的若干表演片段。'),
      answer: 1,
      captions: [
        { text: t('The path through the field shows that the performers are planting crops.', '表演者沿田间小路前进，说明他们正在播种。'),
          feedback: t('Look at what they carry. Banners and instruments provide evidence of a procession. The archive explains how this tradition relates to farming and harvest celebrations.', '看看他们带的东西。旗帜和乐器是行进表演的证据。档案介绍了这个传统与农耕和丰收庆典的联系。') },
        { text: t('At 2:38, the banner leads a procession through a field. The heritage archive connects the dance to harvest and seasonal gatherings.', '2 分 38 秒时，旗手带领队伍走过田间。非遗档案介绍了这种舞蹈与丰收和岁时节庆的联系。'),
          feedback: t('This connects the visible procession with the setting described in the archive. The timestamp helps another viewer check the observation.', '这条说明把看得见的田间队列和档案里的节庆背景联系起来。时间标记方便别人核对。') },
        { text: t('The musical instruments show that the event had the same purpose as Ailey’s stage performance.', '表演中有乐器，说明这场活动与艾利的舞台演出有相同的目的。'),
          feedback: t('Music is a useful point of comparison. To describe the purpose of each performance, look up the context for each work.', '乐器是可以比较的线索。要判断两段表演各有什么目的，还要分别查找它们的背景资料。') }
      ]
    },
    {
      id: 'ailey',
      name: t('Wade in the Water', '《涉水而行》'),
      source: 'https://danceinteractive.jacobspillow.org/ailey-ii/wade-in-the-water-from-revelations/',
      video: 'https://player.vimeo.com/external/19148199.sd.mp4?s=3c83c91a5ab939fa76a01e2813a7b79bb5050ddc&profile_id=112',
      contextUrl: 'https://pressroom.ailey.org/internal_redirect/cms.ipressroom.com.s3.amazonaws.com/292/files/20179/Revelations%20Info%20Sheet_FINAL.pdf#page=2',
      contextName: t('Alvin Ailey on Revelations', '阿尔文·艾利谈《启示录》'),
      before: t('At 0:46, long strips of fabric cross the stage behind the dancers.', '0 分 46 秒时，几条长布在舞者身后横贯舞台。'),
      context: t('Alvin Ailey drew on Black American spirituals and his memories of church in Texas. He recalled hearing “Wade in the Water” sung at baptisms, Christian ceremonies that use water. His 1960 concert work Revelations brings those memories to the stage.',
        '阿尔文·艾利从美国黑人灵歌和在得克萨斯州参加教会活动的童年记忆中汲取灵感。他记得在用水举行的基督教洗礼中听到过《涉水而行》这首歌。1960 年创作的舞台作品《启示录》把这些记忆带到了舞台上。'),
      answer: 2,
      captions: [
        { text: t('The cloth proves the performers are taking part in a baptism.', '长布证明舞者正在举行洗礼。'),
          feedback: t('The archive identifies this as a performance of Ailey’s choreography. Ailey’s memories support a reading of the cloth as staged water imagery.', '档案记载，这是按艾利的编舞演出的作品。结合艾利的回忆，可以把长布解读为舞台上的水的意象。') },
        { text: t('The cloth shows that the dance is about a storm, like a weather report acted out onstage.', '长布表现的是一场暴风雨，就像把天气预报搬上了舞台。'),
          feedback: t('The cloth can look like waves. Ailey’s memories of hearing the spiritual at baptisms give stronger support to a scene about water and baptism.', '长布可以让人想到波浪。艾利回忆曾在洗礼中听到这首灵歌，这更能支持作品表现水与洗礼的解读。') },
        { text: t('At 0:46, the long bands suggest water. Ailey’s memories of hearing the song at baptisms support that reading.', '0 分 46 秒时，舞台上的长布让人联想到水。艾利曾在洗礼中听到这首歌的回忆，也支持这一解读。'),
          feedback: t('This reading names a time, a visible detail, and a source that helps explain the image.', '这条解读写明了时间、看得见的细节，还用背景资料解释了这个意象。') }
      ]
    }
  ];

  const marker = (x, y, en, zh) => [x, y, t(en, zh)];
  const pairs = [
    {
      name: t('Positions and focus', '站位与焦点'),
      moments: [
        {
          seconds: 158,
          prompt: t('The performers follow a narrow path through the field. Pin the front of the procession.', '表演者沿狭窄的田间小路前进。请标出队伍最前方。'),
          dancers: [[49, 77], [59, 67], [65, 55], [69, 46], [74, 36], [76, 29]], guide: [48, 81, 45, -34],
          markers: [marker(24, 51, 'The field beside the procession.', '队伍旁的田地。'),
            marker(49, 77, 'The flag bearer closest to the camera.', '离镜头最近的旗手。'),
            marker(76, 29, 'The performers following farther back.', '较远处跟随的表演者。')],
          answer: 1,
          hint: t('Trace the line toward the camera. The large red banner marks its front.', '沿着队列往靠近镜头的方向看。大红旗在队伍前方。'),
          confirm: t('Pinned. The banner leads the group and gives the viewer a point to follow along the path.', '已标记。旗手走在队伍前面，醒目的旗帜引导观众沿小路看过去。')
        },
        {
          seconds: 10,
          prompt: t('One dancer stands in front and lifts a parasol overhead. Pin the position of that dancer.', '一位舞者站在前方，把伞举过头顶。请标出这位舞者的位置。'),
          dancers: [[49, 76], [28, 34], [75, 36], [79, 31]], guide: [9, 56, 82, 0],
          markers: [marker(49, 76, 'The dancer in front with the parasol.', '前方举伞的舞者。'),
            marker(28, 34, 'The performer farther back on the left.', '左边较靠后的表演者。'),
            marker(76, 34, 'The performers farther back on the right.', '右边较靠后的表演者。')],
          answer: 0,
          hint: t('Follow the handle down to the dancer. Her position is nearer the camera than the others.', '顺着伞柄往下看。举伞的人比其他舞者更靠近镜头。'),
          confirm: t('Pinned. A raised prop and a position in front draw attention to one dancer.', '已标记。靠前的站位与举高的道具一起把视线引向这位舞者。')
        }
      ]
    },
    {
      name: t('Movement and objects', '动作与道具'),
      moments: [
        {
          seconds: 288,
          prompt: t('In this close-up, watch the hands near the drums. Pin the drum that fills the middle of the shot.', '在这个特写里，留意鼓旁的手部动作。请标出占据画面中央的鼓。'),
          dancers: [[19, 45], [51, 65], [80, 36]],
          markers: [marker(19, 45, 'The pale drumhead at the left edge.', '左侧浅色的鼓面。'),
            marker(80, 36, 'The drum partly visible on the right.', '右侧露出一部分的鼓。'),
            marker(51, 65, 'The large drum in the center foreground.', '画面中央、靠近镜头的大鼓。')],
          answer: 2,
          hint: t('Look for the drum whose side and lacing fill the center of the shot.', '找一找哪面鼓的鼓身和鼓绳占据了画面中央。'),
          confirm: t('Pinned. Replay the close-up to see arms move back toward the strapped drums. Playing an instrument can be part of the movement you describe.', '已标记。回放特写，可以看到手臂反复朝身前的鼓运动。击鼓动作也可以作为观察的证据。')
        },
        {
          seconds: 20,
          prompt: t('Compare the three dancers’ arms. Pin the dancer who spreads her skirt with both hands.', '比较三位舞者的手臂动作。请标出双手展开裙摆的舞者。'),
          dancers: [[25, 55], [49, 53], [76, 61]], guide: [13, 69, 76, 0],
          markers: [marker(25, 55, 'The dancer with both arms bent.', '双臂弯曲的舞者。'),
            marker(76, 61, 'The dancer with the skirt spread wide.', '把裙摆展开的舞者。'),
            marker(49, 53, 'The dancer holding the parasol aloft.', '把伞举在高处的舞者。')],
          answer: 1,
          hint: t('Look to the right of the parasol. Follow both hands toward the outer edges of the skirt.', '看伞的右边，顺着双手往外看裙摆的两端。'),
          confirm: t('Pinned. The outstretched arms make the costume fan out, adding width to the shape on the right.', '已标记。双臂把裙摆带成扇形，让右侧的造型向两边展开。')
        }
      ]
    },
    {
      name: t('Shapes made with cloth', '布带与长布的形状'),
      moments: [
        {
          seconds: 326,
          prompt: t('Thin ribbons sweep above the field as performers turn their heads. Pin the ribbon-hat dancer nearest the camera.', '表演者转动头部，象帽上的细长飘带扫过田野上方。请标出靠近镜头的象帽舞者。'),
          dancers: [[24, 73], [57, 68], [77, 65], [87, 56], [21, 43], [37, 39], [43, 43], [67, 44]], guide: [18, 72, 72, -10],
          markers: [marker(24, 73, 'The ribbon-hat dancer closest to the camera.', '离镜头最近的象帽舞者。'),
            marker(42, 39, 'Performers farther back across the field.', '田间较远处的表演者。'),
            marker(82, 24, 'The far side of the field.', '田野的远端。')],
          answer: 0,
          hint: t('Follow a thin ribbon down from the sky to the hat that carries it.', '从空中顺着一条飘带往下看，找到与它相连的帽子。'),
          confirm: t('Pinned. A turn of the head can send the ribbon on the hat through an arc. Ribbon-hat dancing is one form within the broader farmers’ dance tradition.', '已标记。舞者转头时，象帽上的飘带能在空中划出弧线。象帽舞是农乐舞的一种表演形式。')
        },
        {
          seconds: 46,
          prompt: t('Beyond the dancers, fabric makes a long line across the stage. Pin the fabric behind them.', '舞者身后有长布在舞台上拉出一道长线。请标出他们身后的长布。'),
          dancers: [[57, 75], [63, 61], [79, 63]], guide: [9, 55, 83, -12],
          markers: [marker(57, 75, 'The pale skirt in the group of dancers.', '舞者中间的浅色裙摆。'),
            marker(81, 64, 'The dancer on the right of the group.', '队伍右侧的舞者。'),
            marker(22, 49, 'The long strips of fabric behind the group.', '舞者身后的长布条。')],
          answer: 2,
          hint: t('Look beyond the dancers’ bodies. The fabric stretches across much more of the stage than a costume.', '把视线移到舞者身后。长布横过舞台，比单件服装宽得多。'),
          confirm: t('Pinned. The strips of fabric stretch across the background and change height, creating a moving line behind the dancers.', '已标记。长布在舞台后方上下起伏，形成舞者身后流动的线条。')
        }
      ]
    }
  ];

  const question = (prompt, options, answer, explain) => ({ q: prompt, options, answer, explain });
  const questions = [
    question(t('Which statement is an observation you could check by replaying the video?', '哪一句是可以通过回放影像核实的观察？'), [
      t('The parasol dancer remembers a baptism.', '举伞的舞者在回想一场洗礼。'),
      t('At 0:10, one dancer holds a parasol overhead.', '0 分 10 秒时，一位舞者把伞举过头顶。'),
      t('The parasol stands for hope.', '伞象征希望。'),
      t('The choreographer wants the audience to feel calm.', '编舞者想让观众平静下来。')
    ], 1, t('You can pause at 0:10 and see the parasol and where it is held. The other options propose meanings, feelings, or intentions.', '你可以在 0 分 10 秒暂停，看到伞的位置。其他选项表达的是对含义、感受或创作意图的推测。')),
    question(t('What does “formation” mean when you describe a dance?', '描述舞蹈时，“队形”指什么？'), [
      t('How loud the instruments are.', '乐器声音的大小。'),
      t('Which body part starts a movement.', '身体的哪个部位先动。'),
      t('How the dancers are arranged in space.', '舞者在空间中怎样排列。'),
      t('How quickly the music repeats.', '音乐重复的快慢。')
    ], 2, t('A line, a cluster, and a circle are formations. The positions of the dancers make each shape recognizable.', '直线、聚集队形和圆圈都是队形。舞者的位置决定了观众能看出的形状。')),
    question(t('What makes the long cloth in “Wade in the Water” a prop?', '为什么《涉水而行》里的长布是道具？'), [
      t('The performers use it as an object in the stage action.', '表演者在舞台表演中使用这件物品。'),
      t('It gives the dancers a musical beat.', '它为舞者提供音乐节拍。'),
      t('It records the dancers’ positions for the audience.', '它为观众记录舞者的站位。'),
      t('It is a movement repeated by two dancers.', '它是两位舞者重复做的动作。')
    ], 0, t('A prop is an object used in a performance. Here the cloth helps shape what the audience sees as it stretches and moves across the stage.', '道具是表演中使用的物品。这里的长布在舞台上伸展、移动，形成观众看到的画面。')),
    question(t('Which source best supports connecting Ailey’s water imagery to baptism?', '哪条资料最能支持把艾利舞蹈中的水的意象和洗礼联系起来？'), [
      t('A map showing where Jacob’s Pillow is located.', '一张标出雅各布枕舞蹈节地点的地图。'),
      t('A list of dates when the company toured.', '一张舞团巡演日期表。'),
      t('A photograph showing pale costumes in another production.', '另一场演出中舞者身穿浅色服装的照片。'),
      t('Ailey’s account of hearing the spiritual during baptisms.', '艾利回忆在洗礼时听到这首灵歌的记述。')
    ], 3, t('Ailey’s account connects the song with an experience that informed his work. The moving cloth then gives you a detail to test against that context.', '艾利的回忆把这首歌和启发他创作的经历联系起来。再回到影像，就能用长布的动作来检验这一解读。')),
    question(t('Which claim stays close to the evidence in the farmers’ dance film and heritage record?', '哪条说法既符合农乐舞影像，也有非遗档案支持？'), [
      t('The flags show that the group is performing a military drill.', '旗帜说明大家正在进行军事操练。'),
      t('The banners and instruments suggest a procession, and the heritage record describes seasonal celebrations.', '旗帜和乐器让人想到列队表演，非遗档案也介绍了岁时庆典。'),
      t('The line shows exactly how everyone in the community celebrates today.', '这条队列准确表现了今天当地每个人的庆祝方式。'),
      t('Both recordings show the same ceremony because both use cloth.', '两段影像都使用了布，所以记录的是同一种仪式。')
    ], 1, t('The film shows the procession. The heritage record helps explain a social setting for the dance. Keep the claim tied to this footage and source.', '影片里的队伍提供画面证据，非遗档案帮助说明农乐舞的社会背景。写解读时要联系具体影像和资料。')),
    question(t('What is the fairest way to compare how the two performances use objects?', '怎样比较两段表演使用物品的方式最恰当？'), [
      t('Decide which tradition is more important based on how many objects it uses.', '根据使用物品的数量，判断哪种传统更重要。'),
      t('Assume bright fabric expresses the same idea in every performance.', '认为色彩鲜明的布在所有表演里都表达同一个意思。'),
      t('Describe how an object draws attention in each recording and check its context in each source.', '分别描述物品怎样吸引注意，再查阅各自的背景资料。'),
      t('Compare only how alike the costumes look.', '只比较服装看起来有多相似。')
    ], 2, t('Ask the same question of both recordings. Use each source to explain the object in the setting where it appears.', '用同一个问题观察两段影像，再用各自的资料解释物品在该表演中的作用。')),
    question(t('Which note makes movement evidence easiest for someone else to check?', '哪条记录最方便别人核对动作证据？'), [
      t('“Wade in the Water,” Jacob’s Pillow, 0:20: the dancer on the right spreads her skirt with both arms.', '雅各布枕档案《涉水而行》，0 分 20 秒：右边的舞者双臂展开裙摆。'),
      t('“The dancers move well.”', '“舞者的动作很好看。”'),
      t('“A dancer does something around the middle.”', '“大概到中间的时候，有一位舞者做了个动作。”'),
      t('“I think the whole dance is about water.”', '“我觉得整支舞都在讲水。”')
    ], 0, t('A recording title, source, time, and visible action let another viewer find the moment and decide whether they agree.', '片名、来源、时间和具体动作可以帮助别人找到同一刻，再判断是否同意你的描述。')),
    question(t('How does the dancer with the parasol stand out at 0:10?', '0 分 10 秒时，举伞舞者怎样吸引观众的注意？'), [
      t('All dancers carry the same object.', '所有舞者拿着相同的道具。'),
      t('The dancers hold their props close to the floor.', '舞者把道具放在靠近地面的位置。'),
      t('The dancer behind her lifts a banner.', '她身后的舞者举起一面旗。'),
      t('She stands in front with the parasol held high.', '她站在前方，把伞高高举起。')
    ], 3, t('The front position and the height of the parasol make a visible focus. You can identify that choice before interpreting it.', '靠前的位置和伞的高度形成了显眼的视觉焦点。你可以先描述这种安排，再解读它的含义。')),
    question(t('One shot cuts to a new camera angle. What can you conclude about the dancers’ movement between shots?', '影片切换到了新的拍摄角度。对于两个镜头之间舞者的动作，可以得出什么结论？'), [
      t('They must have moved exactly along a straight line.', '他们一定沿着一条直线移动。'),
      t('Each shot shows positions. The cut leaves part of the movement unseen.', '每个镜头都能提供站位线索。剪辑切掉的那段动作还需要其他证据。'),
      t('The two shots must show a different dance tradition.', '两个镜头一定拍的是不同的舞蹈传统。'),
      t('Their positions stayed the same through the cut.', '镜头切换时，他们的站位没有变。')
    ], 1, t('A map can show what is visible at each moment. A continuous shot would give stronger evidence about how they moved between positions.', '示意图可以标出各个时刻看得见的站位。要判断舞者怎样从一处到另一处，连续镜头能提供更充分的证据。')),
    question(t('What should a source note change about your first caption?', '背景资料能怎样帮助你改写最初的说明？'), [
      t('Replace the visible movement with a summary of the source.', '把画面里的动作换成档案摘要。'),
      t('Turn every possible meaning into a fact.', '把你想到的每一种意思都写成事实。'),
      t('Keep the visible detail and add a meaning the source can support.', '保留看得见的细节，并补充有资料支持的解读。'),
      t('Give the same caption to both recordings.', '给两段影像写同一条说明。')
    ], 2, t('A grounded caption connects an observation and a plausible reading. Naming the source gives readers a way to check that connection.', '有根据的说明能把观察到的动作与合理的解读联系起来。写出资料来源，别人就能核查这种联系。'))
  ];

  window.DanceContextEvidence = { pairs, works, questions };
})();
