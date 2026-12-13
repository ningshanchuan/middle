const o = (en, zh) => ({ en, zh });

const HOOKS = [
  { a: "dialogue", en: "“Tom!” No answer. “TOM!” No answer.", zh: "“汤姆！”没人答应。“汤姆！”还是没人答应。", src: "Mark Twain, The Adventures of Tom Sawyer (1876)" },
  { a: "question", en: "True!—nervous—very, very dreadfully nervous I had been and am; but why will you say that I am mad?", zh: "真的！我紧张，一直非常非常紧张；可你为什么要说我疯了呢？", src: "Edgar Allan Poe, “The Tell-Tale Heart” (1843)" },
  { a: "surprise", en: "This is the story of the great war that Rikki-tikki-tavi fought single-handed, through the bath-rooms of the big bungalow in Segowlee cantonment.", zh: "这是里基-蒂基-塔维单枪匹马、在一座大平房的浴室里打的一场“大战”的故事。（主角是一只獴！）", src: "Rudyard Kipling, “Rikki-Tikki-Tavi” (1894)" },
  { a: "setting", en: "Day had broken cold and grey, exceedingly cold and grey, when the man turned aside from the main Yukon trail…", zh: "天亮了，又冷又灰，冷得出奇，灰得出奇，这时那个人离开了育空主路。", src: "Jack London, “To Build a Fire” (1908), excerpt" },
  { a: "action", en: "The ball slammed into the window, and glass rained onto Mrs. Pratt’s prize roses.", zh: "球砰地砸进窗户，玻璃像雨点一样落在普拉特太太得过奖的玫瑰上。", src: "Original example" },
  { a: "question", en: "Have you ever watched your own kitchen disappear in a cloud of flour?", zh: "你见过自家厨房消失在一团面粉里吗？", src: "Original example" },
  { a: "surprise", en: "The day I turned twelve, our goat ate my birthday cake, the candles and most of the tablecloth.", zh: "我满十二岁那天，我家的山羊吃掉了我的生日蛋糕、蜡烛，还有大半块桌布。", src: "Original example" },
  { a: "setting", en: "The cafeteria smelled like burnt toast and floor cleaner, and three hundred voices bounced off the tiles.", zh: "食堂里一股烤焦面包和地板清洁剂的味道，三百个人的说话声在瓷砖上来回反弹。", src: "Original example" }
];

const SEEDS = [
  {
    name: o("Power outage", "暴风雨停电"),
    hook: [
      { t: "dialogue", en: "“Nobody move,” Dad whispered, as the lights died and the fridge went silent.", zh: "“谁都别动。”灯灭了，冰箱也不响了，爸爸低声说。" },
      { t: "setting", en: "Rain hammered the roof like a drumroll. Then every light on our street blinked out.", zh: "雨点像鼓槌一样敲打屋顶。接着，整条街的灯一下子全灭了。" },
      { t: "question", en: "What would you do if the whole town went dark in the middle of your science project?", zh: "如果你的科学作业做到一半，整个镇子突然一片漆黑，你会怎么办？" },
      { t: "weak", en: "One day, there was a storm and the power went out.", zh: "有一天，下了一场暴风雨，停电了。" }
    ],
    conflict: [
      { en: "My model volcano was due at eight. I had one flashlight, and its battery was dying.", zh: "早上八点就要交火山模型了。我唯一的光源，是一只快没电的手电筒。" },
      { en: "We decided to play cards for a while.", zh: "我们决定玩一会儿牌。" },
      { en: "It was dark, and that was it.", zh: "天黑了，就这样。" }
    ],
    climax: [
      { en: "I pressed the last strip of paper onto the crater. The flashlight blinked twice and died.", zh: "我把最后一层纸浆按在火山口上。手电筒闪了两下，灭了。" },
      { en: "I finished it.", zh: "我做完了。" }
    ],
    ending: [
      { k: "resolution", en: "By morning the volcano leaned sideways. Then it spat a ribbon of red foam. I finally breathed out.", zh: "到了早上，火山歪歪斜斜，却还是喷出了一股红色泡沫。我这才松了口气。" },
      { k: "reflection", en: "I didn’t win, but I learned I could finish something hard with almost nothing but stubbornness.", zh: "我没有获奖，但我发现，凭着一股倔劲，几乎什么都没有我也能完成一件难事。" },
      { k: "dream", en: "Then I woke up. It was all a dream.", zh: "然后我醒了，原来是一场梦。" }
    ]
  },
  {
    name: o("A stray dog", "一只流浪狗"),
    hook: [
      { t: "action", en: "The muddy dog shot through the open door, skidded across the kitchen and crashed into the trash can.", zh: "那只满身泥的狗从敞开的门冲进来，滑过厨房，一头撞翻了垃圾桶。" },
      { t: "surprise", en: "The dog that followed me home had a name tag, and the name on it was mine.", zh: "跟我回家的那只狗戴着名牌，上面写的竟然是我的名字。" },
      { t: "question", en: "How do you hide a seventy-pound dog from a mom who hates dogs?", zh: "你怎样才能在讨厌狗的妈妈眼皮底下藏起一条七十磅重的狗？" },
      { t: "weak", en: "Hi, my name is Leo, and this story is about a dog.", zh: "大家好，我叫利奥，这个故事是关于一条狗的。" }
    ],
    conflict: [
      { en: "I wanted to keep him. Mom said he’d go to the shelter if nobody claimed him by Friday.", zh: "我无论如何都想留下它，但妈妈说，如果到周五还没人认领，它就得送去收容所。" },
      { en: "He was kind of hungry, so we fed him.", zh: "它有点饿，我们就喂了它。" },
      { en: "The dog was brown.", zh: "那条狗是棕色的。" }
    ],
    climax: [
      { en: "On Friday, a man rang the doorbell. He held a leash. The dog trembled against my legs.", zh: "周五，门铃响了。一个高个子男人拿着狗绳站在门廊上，狗紧紧贴着我的腿，浑身发抖。" },
      { en: "Then the owner came and it was over.", zh: "后来主人来了，事情就结束了。" }
    ],
    ending: [
      { k: "resolution", en: "The man knelt, scratched the dog’s ears and said, “Looks like he picked you.” He left the leash on our steps.", zh: "男人蹲下来挠了挠狗的耳朵，说：“看来它选了你。”他把狗绳留在了台阶上。" },
      { k: "twist", en: "The man was from the shelter. He handed Mom the adoption papers she had asked for.", zh: "那个男人根本不是主人，而是收容所的人，他来送妈妈偷偷填好的领养文件。" },
      { k: "dream", en: "Then I woke up. It was all a dream.", zh: "然后我醒了，原来是一场梦。" }
    ]
  }
];

const DLG = [
  {
    w: ["When","the","lights","come","back","Dad","whispered","we’ll","finish","the","model"],
    g: ["“","","","","",",”","",",“","","","",".”"],
    rule: o("The tag splits one sentence. Put a comma inside the first quotation and another after the tag. Continue with lowercase.", "标签把同一句原话分成两段。前一段的逗号在后引号内，标签后再用逗号。后一段接着原句，用小写。"),
    translation: "“等灯亮了，”爸爸低声说，“我们再把模型做完。”"
  },
  {
    w: ["Where","are","my","shoes","asked","Leo"],
    g: ["“","","","","?”","","."],
    rule: o("A question mark replaces the comma, and it goes inside the quotes. The sentence ends after the tag.", "问号代替逗号，而且放在引号里面。整个句子在说话人后面结束。"),
    translation: "“我的鞋在哪儿？”利奥问。"
  },
  {
    w: ["Grandma","whispered","Don’t","open","that","door"],
    g: ["","",",“","","","",".”"],
    rule: o("Tag first: comma after the tag, then the quote starts with a capital letter.", "说话人在前：说话人后面用逗号，引语以大写字母开头。（中文这里用冒号！）"),
    translation: "奶奶小声说：“别开那扇门。”"
  },
  {
    w: ["I","can’t","believe","it","said","Ava","We","actually","won"],
    g: ["“","","","",",”","",".“","","",".”"],
    rule: o("The first spoken sentence ends at the tag. Use a period after the tag. Start the next quotation with a capital letter.", "第一句原话收在标签处。标签后用句号。下一句原话用大写字母开头。"),
    translation: "“真不敢相信，”艾娃说，“我们居然赢了。”"
  },
  {
    w: ["Is","anyone","there","I","called","Nobody","answered"],
    g: ["“","","","?”","",".","","."],
    rule: o("Question inside the quotes, then normal sentences outside them.", "问句在引号内，引号外是普通句子。"),
    translation: "“有人吗？”我喊了一声。没人回答。"
  }
];

const MOMENTS = [
  {
    name: o("The final shot", "最后一投"),
    secs: 5,
    storyTime: o("5 seconds", "5 秒"),
    why: o("The shot decides the game. The longer versions describe what happens second by second.", "这一球决定胜负。详写的版本逐秒交代场上发生了什么。"),
    v: [
      "We won the game at the buzzer.",
      "With five seconds left, I caught the pass, shot and scored just as the buzzer went off.",
      "Five seconds. I caught the pass at the top of the key, squared my feet and let it fly. The ball dropped through the net as the buzzer blared, and the gym exploded.",
      "Five seconds left. The pass smacked into my hands. Four. I heard Coach yelling but not the words. Three. I squared my feet the way we practiced a thousand times. Two. The ball rolled off my fingertips. One. It hung in the air, spinning. Swish. The buzzer blared and the bleachers shook.",
      "The clock said 0:05 in red numbers. The pass smacked into my palms, stinging. Four. My sneakers squeaked as I squared up, and the gym went strangely quiet, as if someone had pressed mute. Three. I could smell floor wax and my own sweat. Two. I bent my knees, just like in the driveway every night since third grade, and pushed. One. The ball rose, spinning slowly, slower than any ball has ever spun. It kissed the back of the rim. It rolled once around the edge. Then it dropped. The buzzer blared, and three hundred people screamed my name."
    ],
    zhVersions: [
      "我们在终场哨响时赢了比赛。",
      "还剩五秒。我接球出手，终场哨响时球刚好投进。",
      "还剩五秒。我在罚球弧顶接球，站稳脚，出手。球穿网而过，哨声响起，体育馆顿时沸腾了。",
      "还剩五秒。传球啪地撞进我手里。四秒。我听见教练在喊，听不清喊什么。三秒。我像练了上千次那样站稳。两秒。球从指尖滚出。一秒。球在空中旋转。唰。哨声响了，看台都震了起来。",
      "计时器上亮着红色的 0:05。传球啪地撞进手心，有点疼。四秒。我站稳脚，球鞋吱地一响。体育馆突然静了，仿佛有人按下了静音键。三秒。我闻到地板蜡和汗味。两秒。我屈膝发力。那动作从三年级起，我每晚都在家门口练。一秒。球旋转着升起，仿佛从来没有这么慢过。它轻碰篮筐后沿，绕了一圈，终于落下。哨声一响，三百个人齐声喊我的名字。"
    ]
  },
  {
    name: o("The bus ride", "坐校车"),
    secs: 2400,
    storyTime: o("40 minutes", "40 分钟"),
    why: o("A brief version gets the reader to the museum quickly. A longer one makes the ride itself a scene.", "概括能让读者很快来到博物馆。详写则把车程本身变成一个场景。"),
    v: [
      "After a forty-minute bus ride, we reached the museum.",
      "The bus ride took forty minutes, most of it stuck in traffic while Dev told the same joke four times.",
      "The bus pulled out at 8:10. We passed the gas station, the library and the new car wash. Dev told a joke. Traffic slowed near the bridge. Somebody opened a bag of chips.",
      "The bus pulled out at 8:10. I sat by the window. We passed the gas station, which was red. Then the library. Then the car wash, which had a giant inflatable gorilla. Dev told a joke about a penguin. I laughed a little. Traffic slowed near the bridge and stayed slow for a long time.",
      "The bus pulled out at 8:10 and I sat on the third seat on the left, which had a small tear in the green vinyl. We passed the gas station. Its sign said $3.19. Then the library, whose lawn had just been mowed. Then the car wash with its inflatable gorilla, which waved its arms in the wind. Dev told a joke about a penguin, then the same joke again. Traffic slowed near the bridge. A truck beside us was carrying lumber. I counted the boards: twenty-six. Then we kept going for another half hour."
    ],
    zhVersions: [
      "坐了四十分钟的校车，我们到了博物馆。",
      "校车开了四十分钟。大半时间堵在路上，德夫把同一个笑话讲了四遍。",
      "校车八点十分开出。我们经过加油站、图书馆和新开的洗车店。德夫讲了个笑话。快到桥边，车流慢下来。有人拆开一袋薯片。",
      "校车八点十分开出。我坐在窗边。我们经过红色的加油站，然后是图书馆。洗车店门口立着一只充气大猩猩。德夫讲了个企鹅的笑话，我笑了一下。快到桥边，车流慢了下来，好久都没快起来。",
      "校车八点十分开出。我坐在左边第三个座位上。绿色塑料椅面有一道小裂口。我们经过加油站，牌子上写着 3.19 美元。图书馆草坪刚剪过。洗车店门口的充气大猩猩在风里挥着胳膊。德夫把企鹅的笑话讲了两遍。桥边堵了车。一辆卡车停在旁边，装着木板。我数了数，二十六块。后来车又开了半小时。"
    ]
  },
  {
    name: o("First look at the canyon", "第一次看到大峡谷"),
    secs: 60,
    storyTime: o("about 1 minute", "约 1 分钟"),
    why: o("The thin-looking river shows how deep the canyon is. Longer versions add details like the cold railing.", "谷底的河看起来细得像一根线，让人知道峡谷有多深。详写的版本还写到冰凉的栏杆等细节。"),
    v: [
      "Then we saw the Grand Canyon.",
      "We walked to the rim and saw the Grand Canyon. It was huge.",
      "I stepped up to the railing and the ground just stopped. Below me, red and orange cliffs dropped away in layers, and far down at the bottom, the river looked as thin as a thread.",
      "I stepped up to the railing and the ground just stopped. Red and orange cliffs fell away in stripes, like a giant cake sliced open. A hawk floated below my feet. Below my feet! Far, far down, the river glinted like a silver thread. Mom squeezed my shoulder, and for once neither of us said anything.",
      "I stepped up to the cold metal railing and the ground just stopped. My stomach dropped with it. Red and orange cliffs fell away in stripes, like a giant layer cake sliced open by a knife the size of a state. The wind smelled like dust and pine. A hawk floated in slow circles below my feet, which felt wrong, like the sky was upside down. Far, far down, the Colorado River glinted like a silver thread someone had dropped. Mom squeezed my shoulder. A tourist behind us stopped talking mid-sentence. For a long, long minute, the only sound was the wind."
    ],
    zhVersions: [
      "后来，我们看见了大峡谷。",
      "我们走到崖边，看见了大峡谷。它大极了。",
      "我走到栏杆旁，脚下的大地戛然而止。红色和橙色的峭壁一层层落下去。谷底的河细得像一根线。",
      "我走到栏杆旁，脚下的大地戛然而止。红橙色峭壁像被切开的巨大蛋糕。一只鹰在我脚下盘旋。就在脚下！很远的地方，河水亮得像一根银线。妈妈捏了捏我的肩，这次谁都没有说话。",
      "我走到冰凉的铁栏杆旁。脚下的大地戛然而止，我的心也跟着一沉。红橙色峭壁一层层落下去，像被一把巨刀切开的蛋糕。风里有尘土和松树的味道。一只鹰在我脚下慢慢盘旋，天空仿佛倒了过来。很远的谷底，科罗拉多河亮得像遗落的银线。妈妈捏了捏我的肩。身后有位游客说到一半，忽然停住了。长长的一分钟里，我只听见风。"
    ]
  }
];

const SHOWS = [
  {
    tell: "Jamal was nervous.",
    tellZh: "贾马尔很紧张。",
    cards: [
      { k: "action", en: "Jamal wiped his palms on his jeans for the third time.", zh: "贾马尔第三次在牛仔裤上擦手心。" },
      { k: "sense", en: "The microphone squealed, and the stage lights made the back of his neck prickle with sweat.", zh: "麦克风尖叫了一声，舞台灯照得他后颈直冒汗。" },
      { k: "dialogue", en: "“Is it hot in here?” he asked nobody in particular.", zh: "“这里是不是很热？”他也不知道在问谁。" },
      { k: "thought", en: "What if I forget the second verse again?", zh: "要是我又忘了第二段歌词怎么办？" },
      { k: "tell", en: "He felt very, very nervous.", zh: "他感到非常非常紧张。" },
      { k: "cliche", en: "He had butterflies in his stomach.", zh: "他心里像揣了只小兔子。" }
    ]
  },
  {
    tell: "The kitchen was a mess.",
    tellZh: "厨房一团糟。",
    cards: [
      { k: "sense", en: "Smoke from burnt pancakes hung by the ceiling. Spilled cereal crunched underfoot.", zh: "煎饼烤焦了，烟飘在天花板下。地上的麦片踩上去嘎吱响。" },
      { k: "action", en: "The dog was licking syrup off the dishwasher door.", zh: "狗正在舔洗碗机门上的糖浆。" },
      { k: "dialogue", en: "“What happened in here?” Mom said, holding up a sock covered in flour.", zh: "“这里发生了什么？”妈妈举起一只沾满面粉的袜子说。" },
      { k: "thought", en: "I wondered if we could just move to a new house.", zh: "我在想，我们干脆搬家算了。" },
      { k: "tell", en: "It was super messy and dirty.", zh: "这里超级乱、超级脏。" },
      { k: "cliche", en: "It looked like a tornado had hit it.", zh: "看起来像被龙卷风扫过一样。" }
    ]
  },
  {
    tell: "Lena was really happy.",
    tellZh: "莉娜真的很开心。",
    cards: [
      { k: "action", en: "Lena read the email twice, then spun her desk chair in three full circles.", zh: "莉娜把邮件读了两遍，然后把转椅整整转了三圈。" },
      { k: "dialogue", en: "“I made the team!” she shouted down the stairs. “Mom! I made the team!”", zh: "“我进队了！”她冲着楼下大喊，“妈妈！我进队了！”" },
      { k: "sense", en: "Her cheeks ached from grinning.", zh: "她笑得脸颊都酸了。" },
      { k: "thought", en: "All those mornings at 6 a.m. in the cold pool were worth it.", zh: "那些早上六点泡在冷水泳池里的日子，都值了。" },
      { k: "tell", en: "She was so happy and excited.", zh: "她非常开心、非常兴奋。" },
      { k: "cliche", en: "She was on cloud nine.", zh: "她高兴得像飞上了九重天。（老套说法）" }
    ]
  }
];
