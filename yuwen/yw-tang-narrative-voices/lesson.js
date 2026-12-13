(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)), L=Lab.L;
const say=(s,b)=>$(s).textContent=L(b);
const pressed=(b,p)=>b.setAttribute('aria-pressed',String(p));
const clips=[];
function B(en,zh){clips.push([en,'en'],[zh,'zh']);return {en,zh}}
const works=[B('The Officer at Shíháo','石壕吏'),B('The Charcoal Seller','卖炭翁')];
const poets=[B('Du Fu','杜甫'),B('Bai Juyi','白居易')];
function verse(t,w){clips.push([t,'zh',{style:'verse',work:works[w].zh}]);return t}
// Slashes mark one possible reading. Removing them recovers the print text.
// 0 narrative, 1 direct speech, 2 reported action or sound.
function line(t,py,r,en,zh,ge,gz){return {t:t.replaceAll('/',''),beats:t,py:py.split(' '),r,m:B(en,zh),g:B(ge,gz)}}
const books=[[
line('暮投/石壕村，','mù tóu shí háo cūn',0,'At dusk I seek lodging in Shíháo Village.','傍晚我到石壕村投宿。','投 means to seek a place to stay. A visitor tells this story.','投，投宿。“暮”点出旅人到村的时间。'),
line('有吏/夜捉人。','yǒu lì yè zhuō rén',2,'An officer comes at night to seize men for service.','有差役夜里来抓人服役。','吏 is a local officer. 夜 tells us when he comes.','吏，这里指差役。“夜”写出捉人的时间。'),
line('老翁/逾墙走，','lǎo wēng yú qiáng zǒu',2,'The old man climbs over the wall and runs away.','老翁翻过墙跑了。','逾 means to cross. Here 走 means to run.','逾，越过。走，在这里指跑。'),
line('老妇/出门看。','lǎo fù chū mén kàn',2,'The old woman steps outside to look.','老妇出门察看。','Two quick movements take the couple in different directions.','“逾墙”和“出门”写出老两口不同的去向。'),
line('吏呼/一何怒！','lì hū yī hé nù',2,'How angrily the officer shouts!','差役吼得多么凶啊！','呼 gives the sound. We get no words to quote.','呼，大声喊。能听出语气，听不到具体话语。'),
line('妇啼/一何苦！','fù tí yī hé kǔ',2,'How bitterly the woman cries!','老妇哭得多么悲苦啊！','一何 means “how very.” The repeated beat sets anger against grief.','一何，多么。两次“一何”，一怒一苦，对比鲜明。'),
line('听妇/前致词：','tīng fù qián zhì cí',0,'I hear the woman step forward and speak.','我听到老妇上前诉说。','前 means to step forward. The colon marks a change of voice.','前，上前。致词，说话。“听”点明旅人的位置。'),
line('三男/邺城戍。','sān nán yè chéng shù',1,'My three sons guarded the city of Ye.','我的三个儿子都去守邺城了。','戍 means to guard. She starts by counting her sons.','男，儿子。戍，防守。老妇开口先说三个儿子。'),
line('一男/附书至，','yī nán fù shū zhì',1,'One sent a letter home.','一个儿子托人捎来信。','附书 means to send a letter through someone.','附书，托人捎信。“书”在这里是信。'),
line('二男/新战死。','èr nán xīn zhàn sǐ',1,'Two have just died in battle.','另外两个儿子刚刚战死。','新 means recently. The letter brings fresh grief.','新，最近。噩耗刚刚传到家里。'),
line('存者/且偷生，','cún zhě qiě tōu shēng',1,'The living cling to life for now.','活着的人暂且勉强过活。','且 means “for now.” Her words leave the future uncertain.','且，暂且。偷生，勉强活下去。'),
line('死者/长已矣！','sǐ zhě cháng yǐ yǐ',1,'The dead are gone forever!','死去的人永远回不来了！','长 means forever. Hear how it answers the brief 且.','已，结束。“长”与上句的“且”相对。'),
line('室中/更无人，','shì zhōng gèng wú rén',1,'No other men are left in the house.','屋里再没有别的男丁了。','更 means “any more.” Her next words narrow what “no one” means.','更，再。下文还有孙子和儿媳，可见这里说的是男丁。'),
line('惟有/乳下孙。','wéi yǒu rǔ xià sūn',1,'Only a grandson still nursing.','只有一个还在吃奶的小孙子。','乳下 puts the child’s age into two characters.','惟，只有。乳下，正在吃奶。'),
line('有孙/母未去，','yǒu sūn mǔ wèi qù',1,'His mother has stayed because of him.','因为有孙子在，他母亲还没离开。','母 is the baby’s mother. The repeated 孙 connects the lines.','母，孙子的母亲。去，离开。“孙”字把两句连起来。'),
line('出入/无完裙。','chū rù wú wán qún',1,'She has no whole garment to wear.','她进出连件完整的衣服都没有。','裙 stands for clothing here. She does not have a single whole garment, which shows how poor the family is.','完，完整。裙，这里泛指衣服。连一件完整的衣服都没有，可见一家人的日子很难。'),
line('老妪/力虽衰，','lǎo yù lì suī shuāi',1,'Old woman that I am, my strength is fading.','我这老妇人虽然年老力衰，','老妪 is how she refers to herself. The focus shifts again.','老妪，老妇人。她从儿孙说到自己。'),
line('请从/吏夜归，','qǐng cóng lì yè guī',1,'Please let me go back with you tonight.','请让我今晚就跟您回去，','从 means to follow. The officer shouts angrily, and the woman uses 请 to ask his permission to go serve.','从，跟随。差役怒喝，老妇仍用“请”来求他准许自己去服役。'),
line('急应/河阳役，','jí yìng hé yáng yì',1,'I can hurry to serve at Heyang.','赶紧去河阳服役，','应 means to answer a call for service. Heyang was a military post.','应，应征。河阳，当时唐军驻守的地方。'),
line('犹得/备晨炊。','yóu dé bèi chén chuī',1,'I can still cook the morning meal.','还能赶得上做早饭。','犹得 means “still able.” Her speech ends on breakfast.','犹得，还能够。晨炊，早饭。老妇的话到这里为止。'),
line('夜久/语声绝，','yè jiǔ yǔ shēng jué',0,'Late at night the voices die away.','夜深了，说话声消失了。','绝 means to cease. The traveler takes over again.','绝，消失。旅人重新接过叙述。'),
line('如闻/泣幽咽。','rú wén qì yōu yè',0,'I seem to hear faint, broken sobs.','我仿佛听见低微、断续的哭声。','如 means “as if.” 幽咽 describes the sound. The person remains unnamed.','如，仿佛。幽咽，哭声低微断续。诗里没有点明是谁。'),
line('天明/登前途，','tiān míng dēng qián tú',0,'At dawn I set out again.','天亮了，我继续赶路。','前途 is the road ahead. Dawn answers the opening dusk.','前途，前面的路。“天明”照应开头的“暮”。'),
line('独与/老翁别。','dú yǔ lǎo wēng bié',0,'I say goodbye only to the old man.','我只同老翁一人告别。','独 means “only.” The woman’s absence suggests she went with the officer.','独，只。告别时不见老妇，可推想她已随差役离开。')
],[
line('卖炭翁，','mài tàn wēng',0,'An old charcoal seller.','有个卖炭的老人。','翁 means old man. Three syllables introduce him.','翁，老人。短短三个字，人物就出场了。'),
line('伐薪/烧炭/南山中。','fá xīn shāo tàn nán shān zhōng',2,'He cuts wood and makes charcoal in the southern mountains.','他在终南山里砍柴烧炭。','薪 is firewood. Mount Zhongnan lies south of Chang’an.','薪，木柴。南山，长安城南的终南山。'),
line('满面/尘灰/烟火色，','mǎn miàn chén huī yān huǒ sè',0,'Ash covers his face, darkened by smoke and fire.','他满脸灰尘，肤色被烟火熏黑。','满面 covers the whole face. We can see his work on his skin.','满面，满脸。烟火色，烟熏火燎的颜色。'),
line('两鬓/苍苍/十指黑。','liǎng bìn cāng cāng shí zhǐ hēi',0,'Gray at both temples, black on all ten fingers.','两鬓灰白，十根手指漆黑。','苍苍 means gray here. Light and dark bring age and work together.','苍苍，灰白。鬓发和手指的颜色写出年迈与辛劳。'),
line('卖炭/得钱/何所营？','mài tàn dé qián hé suǒ yíng',0,'What will the money from his charcoal buy?','卖炭换来的钱要做什么用？','营 means to seek. The narrator asks about his needs.','营，谋求。叙述者用设问引出老人的需要。'),
line('身上/衣裳/口中食。','shēn shàng yī shang kǒu zhōng shí',0,'Clothes for his body, food for his mouth.','用来买身上穿的衣服、嘴里吃的饭。','Body and mouth make two basic needs concrete.','“身上”对“口中”。两个部位点明穿衣吃饭的需要。'),
line('可怜/身上/衣正单，','kě lián shēn shàng yī zhèng dān',0,'Poor man, his clothes are so thin.','可怜他身上的衣服正单薄，','可怜 lets us hear the narrator’s sympathy.','可怜，值得怜悯。叙述者在这里流露出同情。'),
line('心忧/炭贱/愿天寒。','xīn yōu tàn jiàn yuàn tiān hán',0,'Afraid his charcoal will sell cheaply, he wishes for cold.','他担心炭价低，反而盼着天冷。','贱 means low in price. Cold hurts him but might bring buyers.','贱，价钱低。天寒会挨冻，炭却可能好卖。'),
line('夜来/城外/一尺雪，','yè lái chéng wài yī chǐ xuě',0,'A chi of snow fell outside the city overnight.','夜里城外下了一尺厚的雪。','尺 is a traditional length unit. His wish seems to come true.','尺，传统长度单位。一夜大雪，似乎如愿了。'),
line('晓驾/炭车/辗冰辙。','xiǎo jià tàn chē niǎn bīng zhé',2,'At dawn he drives his cart through frozen ruts.','清早他赶着炭车碾过结冰的车辙。','辗 means to roll over. 辙 is the track a wheel leaves.','晓，天亮时。辗，碾过。辙，车轮留下的印子。'),
line('牛困/人饥/日已高，','niú kùn rén jī rì yǐ gāo',0,'The ox is weary, the man hungry, the sun already high.','牛累了，人饿了，太阳已经升得很高。','困 means tired. The three short phrases tell us that the ox is tired, the man is hungry and the sun is high.','困，疲倦。三小节分别写牛累、人饿和太阳升得高。'),
line('市南门外/泥中歇。','shì nán mén wài ní zhōng xiē',2,'They rest in mud outside the market’s south gate.','他们在集市南门外的泥地里歇脚。','市 is the marketplace. They stop just outside it.','市，集市。到了门外，还没来得及卖炭。'),
line('翩翩/两骑/来是谁？','piān piān liǎng qí lái shì shuí',0,'Who are those two riders approaching so lightly?','那轻快地骑马过来的两人是谁？','骑 refers to a rider. 翩翩 suggests an easy, graceful pace.','骑，骑马的人。翩翩，轻快的样子。'),
line('黄衣/使者/白衫儿。','huáng yī shǐ zhě bái shān ér',0,'A palace messenger in yellow and his aide in white.','是穿黄衣的宫使和穿白衫的随从。','The narrator answers with two colors and two roles.','黄衣使者，宫中派来的太监。白衫儿，他的随从。'),
line('手把/文书/口称敕，','shǒu bǎ wén shū kǒu chēng chì',2,'Holding an official document, they claim to be acting on the emperor’s orders.','他们手拿公文，嘴里说是皇帝的命令。','把 means to hold. 敕 is an imperial order. Its wording is left out.','把，拿着。敕，皇帝的命令。只写“称”，没有引出命令原文。'),
line('回车/叱牛/牵向北。','huí chē chì niú qiān xiàng běi',2,'They turn the cart, shout at the ox and lead it north.','他们掉转车头，吆喝着牛往北走。','叱 means to shout. The palace lay north of the markets.','回，掉转。叱，吆喝。宫廷在集市北面。'),
line('一车炭，','yī chē tàn',0,'One cartload of charcoal.','这满满一车炭，','The three syllables echo the opening’s short rhythm.','三个字，呼应开头“卖炭翁”的短节奏。'),
line('千余斤，','qiān yú jīn',0,'Over a thousand jin in weight.','重一千多斤，','斤 is a traditional unit of weight. 余 means “over.”','斤，传统重量单位。余，多。'),
line('宫使/驱将/惜不得。','gōng shǐ qū jiāng xī bù dé',2,'The agents drive the cart away. The old man has no choice but to let it go.','宫使把车赶走，老人再舍不得也没办法。','将 follows the verb here. 惜不得 shows the seller has to let the charcoal go.','将，用在动词后面的助词。惜不得，吝惜不得，指再舍不得也得让人拉走。'),
line('半匹/红纱/一丈绫，','bàn pǐ hóng shā yī zhàng líng',0,'Half a bolt of red gauze, one zhang of patterned silk.','半匹红纱和一丈绫，','纱 and 绫 are silk fabrics. The cloth was worth far less than the load.','纱和绫都是丝织品。这里给的布帛远不值一车炭。'),
line('系向/牛头/充炭直。','xì xiàng niú tóu chōng tàn zhí',2,'They hang it on the ox’s head as payment.','他们把布帛挂在牛头上，充作炭钱。','直 means price, like 值. The last action belongs to the agents.','系，挂。充，充作。直，同“值”，价钱。最后写的还是宫使的动作。')
]];
books.forEach((book,w)=>book.forEach(l=>verse(l.t,w)));

const scenes=[
 [0,5,B('Shíháo · At the door','石壕吏 · 门前'),B('Du Fu repeats 一何 to stress how angrily the officer shouts and how bitterly the woman cries. Du Fu tells us how the officer shouts. His words stay off the page.','两个“一何”分别写差役喊得凶、老妇哭得苦。诗里听得出差役的语气，却没有他喊的原话。'),B('Wide rings spread from the officer. Smaller rings rise beside the woman in the doorway.','差役身边荡开大圈，门边老妇身旁浮出小圈。')],
 [0,7,B('Shíháo · Her turn','石壕吏 · 倾诉'),B('The woman’s speech starts after the colon and runs for 65 characters.','冒号后是老妇的原话，共六十五个字。'),B('Rings spread from the old woman in the doorway.','光圈从门口的老妇身边传出。')],
 [0,21,B('Shíháo · Late at night','石壕吏 · 夜深'),B('Listen for 如, “seem.” The traveler can barely hear. He never names the person crying.','读轻一点，留意“如”。连听都听不真切，更说不准是谁在哭。'),B('A small ripple fades near the house.','屋边一圈微光渐渐散去。')],
 [0,23,B('Shíháo · Farewell','石壕吏 · 清晨'),B('The word 独 tells us that the traveler says goodbye only to the old man. The poem skips the woman’s departure.','“独”说明旅人只向老翁告别。老妇怎么走的，诗里没有正面写。'),B('Dawn lights the old man and the traveler.','晨光照着老翁和旅人。')],
 [1,9,B('The Charcoal Seller · Snowy road','卖炭翁 · 雪路'),B('In thin clothes, he wished for cold so his charcoal might sell. Now his wheels meet ice.','衣衫单薄的老人盼着天寒，指望炭能卖个好价钱。如今车轮碾上了冰。'),B('An ox pulls a loaded cart across the snow.','牛拉着一车炭走在雪地上。')],
 [1,20,B('The Charcoal Seller · Payment','卖炭翁 · 红纱'),B('The last thing we see is silk on the ox. The seller gets no final line.','最后入眼的是牛头上的丝织品。诗到这里收住，没有写卖炭翁说了什么。'),B('Red silk hangs from the ox’s head.','牛头上挂着红纱。')]
];
for(const s of scenes){
 const [w,n]=s,[a,b]=books[w].slice(n-1,n+1);
 s.push(verse(a.t+b.t,w),B(a.m.en+' '+b.m.en,a.m.zh+b.m.zh));
}
const motionLabels=[B('Play scenes','播放画卷'),B('Pause scenes','暂停画卷')];
const hearLabels=[B('Hear these lines','听这两句'),B('Stop this reading','停止本段朗读')];
const featureLabels=[B('Hear this line','听这一句'),hearLabels[1]];
const silent=B('Audio unavailable. Follow the highlighted lines.','声音暂时无法播放，请跟着高亮诗句读。');
const soundFail=B('Sound unavailable','环境音不可用');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let running=!reduce.matches, inView=false, sceneTimer, scene=0, ctx, master, noise, sounding=false, soundUnavailable=false;
const painting=$('#painting');
// Quiet filtered wind, two wooden knocks or the pulse of a wheel.
function hush(){
 if(master){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(0,t,.045);
 const old=master;setTimeout(()=>old.disconnect(),360); master=null}
}
function sound(){
 hush();
 if(!sounding)return;
 const t=ctx.currentTime;
 master=ctx.createGain();master.connect(ctx.destination);
 master.gain.setValueAtTime(0,t);master.gain.linearRampToValueAtTime(1,t+.34);master.gain.setTargetAtTime(0,t+5.3,.45);
 if(!noise){
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 }
 const wind=ctx.createBufferSource(), filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 wind.buffer=noise;wind.loop=true;filter.type='lowpass';filter.frequency.value=[440,310,140,520,830,380][scene];
 gain.gain.value=.21;wind.connect(filter).connect(gain).connect(master);wind.start();wind.stop(t+7);
 function tone(delay,f,to,vol,length){
  const o=ctx.createOscillator(),a=ctx.createGain(),start=t+delay;
  o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(to,start+length);
  a.gain.setValueAtTime(0,start);a.gain.linearRampToValueAtTime(vol,start+.015);a.gain.exponentialRampToValueAtTime(.0001,start+length);
  o.connect(a).connect(master);o.start(start);o.stop(start+length);
 }
 if(!scene)[.44,.76].forEach(x=>tone(x,320,95,.13,.29));
 if(scene===3)[1,1.16,3.1].forEach(x=>tone(x,1300,2100,.024,.28));
 if(scene===4)for(let j=0;j<9;j++)tone(.35+j*.56,210,80,.08,.33);
}
function quiet(){hush();sounding=false;pressed($('#wind'),false)}
function picture(n){
 scene=n;const [w,,place,discovery,alt,t,m]=scenes[n];
 painting.dataset.view=n;painting.setAttribute('aria-label',L(alt));
 say('#place',place);say('#discovery',discovery);say('#rendering',m);
 $('#couplet').textContent=t;$('#couplet').dataset.work=works[w].zh;
 all('#stops button').forEach((b,i)=>pressed(b,n===i));
}
function syncMotion(){
 clearTimeout(sceneTimer);
 sceneTimer=undefined;
 const moving=running&&inView&&!document.hidden;
 painting.classList.toggle('still',!moving);
 say('#motion',motionLabels[+running]);
 if(!moving){hush();return}
 sound();
 async function advance(){
  if(Lab.speaking()){
   const pending=sceneTimer;
   await Lab.whenSpoken();
   if(sceneTimer===pending)sceneTimer=setTimeout(advance,2500);
   return;
  }
  if(scene===scenes.length-1){motion(false);return}
  picture(scene+1);
  syncMotion();
 }
 sceneTimer=setTimeout(advance,8000);
}
function motion(playScenes){running=playScenes;syncMotion()}
$('#motion').onclick=()=>{if(!running){endAudio();if(scene===scenes.length-1)picture(0)}motion(!running)};
$('#replay').onclick=()=>{
 endAudio();picture(0);motion(!reduce.matches);
 for(const a of painting.getAnimations({subtree:true}))if(a.animationName)a.currentTime=0;
};
$('#wind').onclick=()=>{
 if(sounding)return quiet();
 endAudio();
 function failed(){quiet();soundUnavailable=true;say('#wind',soundFail);$('#wind').disabled=true}
 try{
  ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
  ctx.resume().catch(failed);
  sounding=true;pressed($('#wind'),true);sound();
 }catch{failed()}
};
all('#stops button').forEach((b,i)=>b.onclick=()=>{endAudio();motion(false);picture(i);sound()});
reduce.addEventListener('change',()=>{if(reduce.matches)motion(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)endAudio();syncMotion()});
new IntersectionObserver(([e])=>{
 inView=e.isIntersecting;
 if(!inView&&activeControl===$('#hear'))endAudio();
 syncMotion();
}).observe($('.window'));

const roles=[B('Narrator','叙述者'),B('Character voice','人物读法'),B('Report of speech or action','转述言行')];
const actionRole=B('Reader A · Report','甲 · 转述'), narrator=B('Reader A · Narrator','甲 · 叙述者');
const character=[B('Reader B · Woman','乙 · 老妇'),B('Reader B · Seller','乙 · 卖炭翁')];
const actor=B('Reader B · Imagined voice','乙 · 想象的人声');
const officer=B('Reader A · Imagined officer','甲 · 想象的差役');
const prompts=[B('Where are your sons?','你家的儿子呢？'),B('Who else is inside?','屋里还有谁？'),B('Who can go serve?','谁能去服役？')];
const slots=[[8,13,17],[5,13,15]];
const experiments=[B('An officer’s missing questions','差役没写出来的问话'),B('The seller reads the questions','让卖炭翁读问句')];
const instructions=[B('Add an imagined prompt beside her reply. Tap again to remove it.','给老妇的答话补一句想象的追问。再点一次就能去掉。'),B('Give a question to the seller. Then try the reported order in a character’s voice.','把一个问句交给卖炭翁。再试试让人物读转述传令的诗句。')];
const insert=B('＋ Imagine a question','＋ 补一句追问'), invented=B('Imagined · Tap to remove','想象 · 点按移除');
const toSeller=B('Give to seller','交给卖炭翁'), restore=B('Restore narrator','交还叙述者'), toOrder=B('Try a character’s voice','试用人物的声音'), toReport=B('Restore report','恢复转述');
const staging=B('Recast','改编'), plain=B('Source reading','按原诗读');
const playLabels=[B('Read from here','从这句读'),hearLabels[1]];
const nav=[B('Previous line','上一句'),B('Next line','下一句'),B('Line in poem','选择诗句')];
const rules=[
 B('We count each five-character unit once. The bracket in the poem below spans lines 8–20. Added questions stay outside the count.','每五字算一句。下方原诗用括线标出第八至二十句。补问不计入原诗。'),
 B('Each punctuation mark ends one unit here. Both printed questions start on the narrator’s track. Reports are also read by the narrator.','这里按标点分句。两处设问起初都归叙述者。转述动作也由叙述者读。')
];
const swapNotes=[
 B('In the seller’s voice, the first question sounds like a private calculation. The next line lists basic needs.','让老人发问，像是自己盘算钱的用处。下句列出的都是生活必需品。'),
 B('If the seller asks the second question, he can sound surprised to see the two riders approaching.','让老人读第二问，可以读出他看见两骑时的惊讶。'),
 B('A character now reads the report. We still hear only that an order was claimed. No decree is quoted.','现在由人物来读转述句。“口称敕”仍只交代声称有皇命，没有写出诏令原话。')];
const promptEffect=[
 B('Her count of three sounds like a direct reply. The officer’s exact question is our invention.','“三男”听起来像在回答人数。差役到底怎样问，是我们想象的。'),
 B('The question shifts attention indoors. 室中 gives us the clue for inventing it.','追问把注意力引到屋里。我们是根据“室中”补出这句话的。'),
 B('Now her offer sounds pressed out of her. The poem gives us 请, her request.','加上催问，她的请求就更像是被逼出来的。原诗留下的是她的“请”。')];
const initialNote=[B('The poem gives the woman thirteen lines in a row. It leaves out the officer’s questions.','原诗连写了老妇的十三句原话，没写差役的追问。'),B('The narrator asks twice and answers twice. The agents’ words are summarized in 口称敕.','叙述者两问两答。“口称敕”只概述了宫使传令。')];
const diffNotes=[B('The narrator takes this line in your reading.','你的排演把这句交给了叙述者。'),B('A character now reads this line. The printed words stay the same.','现在由人物来读这句。原诗的字词没有变。'),B('Your staging treats this as a report.','排演时，你把这句当作转述来读。')];
const ruleNote=B('The report track gathers others’ actions and sounds. Some lines also show what the narrator notices.','转述这条声轨收录他人的言行和声音。有的诗句也写了叙述者所见所闻。');
const inserted=B('Added before the highlighted line. No new line enters the original.','这句想象的问话放在标记的诗句之前。原诗句数不变。');
const resetNote=B('The original reading is restored.','已恢复原诗读法。');
const reportChoice=B('With a different reader, 口称敕 still reports an order without quoting it.','即使换人读，“口称敕”也只是转述，没有引用诏令。');
let w=0,n=8,adds=[false,false,false],prompt=-1;
let tracks=books.map(book=>book.map(l=>l.r));
const positions=[8,5];
const book=()=>books[w], at=()=>book()[n-1];
const role=(i)=>tracks[w][i-1];
function voice(i){
 const r=role(i);
 if(r!==1)return r===0?narrator:actionRole;
 return (!w&&book()[i-1].r===1)||(w&&[5,13].includes(i))?character[w]:actor;
}
function source(w,i){return {w,i,l:books[w][i-1],file:w+'-'+i+'-'+Number(books[w][i-1].r===1)}}
function staged(i){
 let out=[],k=slots[w].indexOf(i);
 if(!w&&adds[k])out.push({i,k,t:prompts[k].zh,m:prompts[k],file:'q'+k});
 out.push({i,k:-1,t:book()[i-1].t,m:book()[i-1].m,file:w+'-'+i+'-'+Number(role(i)===1)});
 return out;
}
const player=new Audio();
const notice=document.createElement('div');notice.className='notice';notice.setAttribute('role','status');notice.hidden=true;document.body.append(notice);
const audioLabels={'#play':playLabels,'#hear':hearLabels,'#featureHear':featureLabels};
let ticket=0,activeControl=null,timer,noticeTimer;
function showPlayback(){
 for(const [selector,labels] of Object.entries(audioLabels))say(selector,labels[+($(selector)===activeControl)]);
 all('.full-poem').forEach(b=>b.textContent=L(b===activeControl?hearLabels[1]:readBook));
}
function endAudio(){
 ticket++;clearTimeout(timer);clearTimeout(noticeTimer);notice.hidden=true;
 player.onended=player.onerror=null;player.pause();activeControl=null;
 showPlayback();all('.reading').forEach(el=>el.classList.remove('reading'));
}
function play(items,show,control){
 endAudio();motion(false);Lab.stopSpeech();
 const g=ticket;
 activeControl=control;showPlayback();
 function next(){
  if(g!==ticket)return;
  const item=items.shift();
  if(!item){endAudio();return}
  show(item);
  let finished=false;
  function done(fail){
   if(finished||ticket!==g)return;
   finished=true;
   if(fail){
    notice.textContent=L(silent);notice.hidden=false;
    clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.hidden=true,3200);
   }
   timer=setTimeout(next,fail?2450:90);
  }
  player.onended=()=>done(false);player.onerror=()=>done(true);
  player.src='yw-tang-narrative-voices/readings/'+item.file+'.mp3';
  player.play().catch(()=>done(true));
 }
 next();
}
$('#hear').onclick=()=>{
 if(activeControl===$('#hear'))return endAudio();
 const [a,i]=scenes[scene];
 play([source(a,i),source(a,i+1)],()=>$('#couplet').classList.add('reading'),$('#hear'));
};
$('#featureHear').onclick=()=>{
 if(activeControl===$('#featureHear'))return endAudio();
 play([source(0,22)],()=>$('.reading-feature blockquote').classList.add('reading'),$('#featureHear'));
};
function run(){
 const items=book().flatMap((_,i)=>i+1<n?[]:staged(i+1));
 play(items,item=>{n=item.i;prompt=item.k;paint()},$('#play'));
}
function current(){
 const t=prompt>=0?prompts[prompt].zh:at().t;
 $('#liveLine').textContent=t;
 $('#liveLine').classList.toggle('added',prompt>=0);
 if(prompt>=0){
  $('#liveLine').removeAttribute('data-work');$('#liveLine').removeAttribute('data-read-style');
 }else{
  $('#liveLine').dataset.work=works[w].zh;$('#liveLine').dataset.readStyle='verse';
 }
 $('#liveRole').textContent=prompt>=0?L(officer):L(voice(n))+(role(n)!==at().r?' · '+L(staging):'');
 say('#liveMeaning',prompt>=0?prompts[prompt]:at().m);
 $('#seek').max=book().length;$('#seek').value=n;
 $('#number').textContent=(prompt>=0?'+ ':'')+n+' / '+book().length;
 $('#seek').setAttribute('aria-valuetext',n+' · '+(Lab.lang==='en'?at().m.en:at().t));
}
function paint(){
 current();
 all('#works button').forEach((b,i)=>pressed(b,w===i));
 say('#experiment',experiments[w]);say('#instructions',instructions[w]);
 const host=$('#moments');
 slots[w].forEach((i,k)=>{
  let b=host.children[k];
  if(!b){b=document.createElement('button');host.append(b);b.onclick=()=>{
   endAudio();prompt=-1;n=slots[w][k];
   if(!w){adds[k]=!adds[k];if(adds[k])prompt=k}
   else tracks[w][n-1]=role(n)===1?at().r:1;
   paint();
  }}
  const changed=w?role(i)!==book()[i-1].r:adds[k];
  const swap=role(i)===1?(k===2?toReport:restore):(k===2?toOrder:toSeller);
  b.innerHTML=`<span>${w?L(swap):L(changed?invented:insert)}</span>${!w&&changed?`<em lang="zh">${prompts[k].zh}</em>${Lab.lang==='en'?`<em>${prompts[k].en}</em>`:''}`:''}<strong class="verse" lang="zh">${book()[i-1].t}</strong><small>${L(book()[i-1].m)}</small>`;
  pressed(b,changed);b.classList.toggle('selected',n===i);
 });
 const j=slots[w].indexOf(n);
 let effect=initialNote[w];
 if(!w&&adds[j])effect=promptEffect[j];
 if(w&&j>=0&&role(n)===1)effect=swapNotes[j];
 if(w&&j===2&&role(n)===0)effect=reportChoice;
 say('#effect',effect);
 roles.forEach((label,k)=>{
  let b=$('#tracks').children[k];
  if(!b){b=document.createElement('button');$('#tracks').append(b);b.onclick=()=>{endAudio();prompt=-1;tracks[w][n-1]=k;paint()}}
  const group=tracks[w];
  b.innerHTML=`<span>${L(label)}</span><b data-noread>${group.filter(v=>v===k).length}</b><span class="bars" aria-hidden="true">${group.map((r,i)=>`<i class="${r===k?'ink ':''}${i===n-1?'cursor ':''}${r!==book()[i].r&&r===k?'edit':''}"></i>`).join('')}</span>`;
  pressed(b,role(n)===k);
 });
 const changed=role(n)!==at().r;
 $('#casting').hidden=!changed||prompt>=0;
 if(changed)say('#casting',diffNotes[role(n)]);
 $('#sourceTrack').hidden=$('#casting').hidden;
 say('#sourceTrack strong',roles[at().r]);
 say('#clue',prompt>=0?inserted:at().g);
 $('#undo').disabled=!changed&&!(!w&&adds[j]);
 $('#rule').textContent=L(rules[w])+' '+L(ruleNote);
 if($('#script').open)script();
}
function goto(i){endAudio();n=i;prompt=-1;paint()}
all('#works button').forEach((b,i)=>b.onclick=()=>{
 if(i===w)return;
 positions[w]=n;
 w=i;$('#note').value=notes[w];
 goto(positions[w]);
});
$('#prev').onclick=()=>goto(n===1?book().length:n-1);
$('#next').onclick=()=>goto(n%book().length+1);
const seek=$('#seek');
let seekStart;
seek.onpointerdown=()=>{seekStart=[n,prompt]};
seek.onpointerup=()=>{seekStart=null};
seek.onpointercancel=()=>{
 if(!seekStart)return;
 [n,prompt]=seekStart;
 seekStart=null;paint();
};
seek.oninput=e=>goto(+e.target.value);
$('#play').onclick=()=>activeControl===$('#play')?endAudio():run();
function restorePoem(i){tracks[w]=book().map(l=>l.r);if(!w)adds.fill(false);goto(i)}
$('#reset').onclick=()=>{restorePoem(w?5:8);say('#effect',resetNote)};
$('#original').onclick=()=>{restorePoem(1);run()};
$('#undo').onclick=()=>{
 const slot=slots[w].indexOf(n);
 if(!w&&slot>=0)adds[slot]=false;
 tracks[w][n-1]=at().r;
 goto(n);
};
const noteLabel=B('Keep outside the poem','不能当作原诗');
const example=[B('“Who else is inside?” is an imagined question based on 室中.','“屋里还有谁？”是根据“室中”想象的问句。'),B('“Take this cart!” invents wording for an order the poem only reports.','“把车拉走！”是想象的命令。原诗只写“口称敕”。')];
const notes=['',''];
function script(){
 const rows=[L(works[w])+' · '+L(poets[w]),L(noteLabel),L(example[w]),$('#note').value,''];
 book().forEach((l,i)=>{
  const k=slots[0].indexOf(i+1);
  if(!w&&adds[k]){
   rows.push(L(officer)+'    '+prompts[k].zh);
   if(Lab.lang==='en')rows.push(prompts[k].en);
  }
  rows.push((i+1)+'  '+L(voice(i+1))+(role(i+1)!==l.r?' · '+L(staging):'')+'    '+l.t);
  if(Lab.lang==='en')rows.push(l.m.en);
 });
 rows.push('',L(plain),book().map(l=>l.t).join(''));
 $('#preview').textContent=rows.join('\n');
}
$('#script').ontoggle=script;
$('#note').oninput=()=>{notes[w]=$('#note').value;script()};
$('#save').onclick=()=>{
 script();
 const a=document.createElement('a');
 const file=URL.createObjectURL(new Blob(['\uFEFF',$('#preview').textContent],{type:'text/plain;charset=utf-8'}));
 a.href=file;
 a.download=L(works[w])+'.txt';
 a.hidden=true;
 document.body.append(a);
 a.click();
 a.remove();
 setTimeout(()=>URL.revokeObjectURL(file),30000);
};

const flags={pauseMarks:false,ruby:false,meaning:true,parallel:false,gloss:false};
const readBook=B('Hear the poem','听全诗'),bracket=B('The woman · Lines 8–20','老妇的话 · 第 8 至 20 句');
const fullText=B('Open the full text','展开全文');
const bookEls=[];
function library(){
 const open=all('#poems details').map(el=>el.open);
 $('#poems').replaceChildren();
 books.forEach((book,a)=>{
  const page=document.createElement('article');page.className='card page';
  page.innerHTML=`<div class="row"><h3>${L(works[a])}</h3><span>${L(poets[a])}</span><button class="full-poem" data-speak>${L(readBook)}</button></div><details class="poem-text"><summary>${L(fullText)}</summary></details>`;
  bookEls[a]=[];
  const full=page.querySelector('button');
  const text=page.querySelector('details');
  text.open=!!open[a];
  full.onclick=()=>{
   if(activeControl===full)return endAudio();
   text.open=true;
   play(book.map((_,i)=>source(a,i+1)),mark,full);
  };
  text.ontoggle=()=>{if(!text.open&&(activeControl===full||text.contains(activeControl)))endAudio()};
  for(const [i,l] of book.entries()){
   const quote=!a&&i>=7&&i<20;
   if(quote&&i===7){const label=document.createElement('div');label.className='bracket';label.textContent=L(bracket);text.append(label)}
   const b=document.createElement('button');b.className='poemline'+(quote?' quoteLine':'')+(!a&&i===19?' bracketEnd':'');
   b.dataset.speak='';b.dataset.nopy='';
   let j=0;
   const glyphs=Array.from(l.beats,c=>c==='/'?'<i class="stopmark" aria-hidden="true"></i>':/[\u4e00-\u9fff]/.test(c)?`<ruby>${c}<rt>${l.py[j++]}</rt></ruby>`:c).join('');
   b.innerHTML=`<span class="verse pline" data-read-style="verse" data-work="${works[a].zh}" lang="zh">${glyphs}</span><span class="translated pline" lang="${Lab.lang}">${L(l.m)}</span><span class="parallel pline" lang="${Lab.lang==='en'?'zh':'en'}">${l.m[Lab.lang==='en'?'zh':'en']}</span><span class="gloss pline">${L(l.g)}</span>`;
   b.onclick=()=>activeControl===b?endAudio():play([source(a,i+1)],mark,b);
   bookEls[a].push(b);text.append(b);
  }
  $('#poems').append(page);
 });
 function mark(item){all('.reading').forEach(e=>e.classList.remove('reading'));bookEls[item.w][item.i-1].classList.add('reading')}
 options();
}
function options(){
 for(const key in flags){
  pressed($('#'+key),flags[key]);
  $('#poems').classList.toggle('show-'+key,flags[key]);
 }
}
for(const key in flags)$('#'+key).onclick=()=>{
 flags[key]=!flags[key];
 if(key==='parallel'&&flags.parallel)flags.meaning=true;
 if(key==='meaning'&&!flags.meaning)flags.parallel=false;
 options();
 if(key!=='meaning'||flags.meaning){
  const readers=all('#poems details');
  if(!readers.some(reader=>reader.open))readers[0].open=true;
 }
};
$('#silence').onclick=()=>{endAudio();Lab.stopSpeech();quiet()};
const zoomLabels=[B('See the grain · 2×','放大看纹路 · 2 倍'),B('Full view · 1×','恢复全图 · 1 倍')];
const photo=B('Fine ridges cross a piece of charcoal. Deep cracks divide it into small blocks.','炭块表面横着细纹，深深的裂缝把它分成一小格一小格。');
function failed(){$('#coal').hidden=true;$('#zoom').hidden=true;$('#fallback').hidden=false}
$('#coal').onerror=failed;if($('#coal').complete&&!$('#coal').naturalWidth)failed();
$('#zoom').onclick=()=>{
 const zoomed=$('#coal').classList.toggle('close');
 say('#zoom',zoomLabels[+zoomed]);pressed($('#zoom'),zoomed);
};
const comparison=[
 B('独 brings the missing woman to mind. 充 tells us that the agents use silk worth far less than the charcoal as payment. We don’t hear the woman speak as she leaves or the seller reply when he receives the cloth.','“独”让人想起缺席的老妇。“充”说明宫使把远不值一车炭的丝织品当作炭钱。诗里没写老妇临走时说了什么，也没写卖炭翁收到布帛时怎么回答。'),
 B('Read the lines with the two words covered. Can you still tell that the traveler says goodbye only to the old man and that the silk is payment for the charcoal?','读读遮掉两个字后的诗句。还能看出旅人只向老翁告别、丝织品是用来付炭钱的吗？')
];
const endings=[B('He says goodbye only to the old man.','旅人只与老翁告别。'),B('The agents hang the silk as payment.','宫使把布帛挂上去充作炭钱。')];
const missing=[B('He says goodbye … to the old man.','旅人……与老翁告别。'),B('They hang the silk … the price of charcoal.','布帛挂上牛头……炭钱。')];
const covers=[B('Cover 独 and 充','遮住“独”和“充”'),B('Bring the two words back','放回这两个字')];
let covered=false;
function reveal(){
 $('#last').innerHTML=books.map((b,i)=>{
 const t=b.at(-1).t.replace(/[独充]/,c=>'<mark>'+ (covered?'□':c)+'</mark>');
  return `<article><div class="rubric">${L(works[i])}</div><h3 class="verse" lang="zh" data-read-style="verse" data-work="${works[i].zh}" data-nopy>${t}</h3><p>${L((covered?missing:endings)[i])}</p></article>`;
 }).join('');
 say('#contrast',comparison[+covered]);say('#veil',covers[+covered]);pressed($('#veil'),covered);
}
$('#veil').onclick=()=>{covered=!covered;reveal()};
const quiz=[
 {q:B('Whose words begin with 三男, “three sons”?','“三男邺城戍”是谁说的？'),options:[B('The traveler’s','旅人'),B('The old woman’s','老妇'),B('The officer’s','差役')],answer:1,explain:B('听妇前致词 introduces her speech. She goes on speaking through 晨炊, the morning meal.','“听妇前致词”引出老妇的话。她一直说到“犹得备晨炊”。')},
 {q:B('How should a reader label “Who else is inside?”','怎样标注“屋里还有谁？”最合适？'),options:[B('An imagined question suggested by 室中','由“室中”推想的问话'),B('A quotation from Du Fu','杜甫的原句'),B('A line from the son’s letter','儿子信中的原话')],answer:0,explain:B('The woman turns to the people in the house. We can imagine a prompt, but its wording is ours.','老妇转而讲屋里的人。可以推想有人追问，具体问法是我们补的。')},
 {q:B('Which detail limits what the traveler can tell us about the sobs?','哪处用词写出旅人听得不真切？'),options:[B('夜久 · late at night','夜久'),B('天明 · at dawn','天明'),B('如闻 · seem to hear','如闻')],answer:2,explain:B('如 signals uncertainty. Even the identity of the person crying stays open.','“如”是仿佛，带有不确定的意味。诗中也没有指明谁在哭。')},
 {q:B('Who asks what the charcoal money will buy in the source reading?','按原诗的通常读法，谁在问“卖炭得钱何所营”？'),options:[B('The palace messenger','宫使'),B('The narrator','叙述者'),B('A customer at the gate','门口的买主')],answer:1,explain:B('The narrator asks, then immediately supplies the answer. Clothes and food explain why the sale matters.','叙述者设问，紧接着用衣食作答。卖炭关系着老人的生计。')},
 {q:B('What does 口称敕 let us report?','从“口称敕”可以确定什么？'),options:[B('The agents claim an imperial order.','宫使声称有皇命。'),B('We know every word of the order.','我们知道命令的每个字。'),B('The seller reads the order aloud.','卖炭翁读出了命令。')],answer:0,explain:B('称 tells us what the agents claim. The narrator does not quote the document.','“称”交代宫使说有皇命。叙述者没有引用文书原话。')},
 {q:B('Why might a man in thin clothes wish for cold?','老人衣服单薄，为什么还“愿天寒”？'),options:[B('Frozen roads might make the cart easier to pull.','路一结冰，炭车就容易拉动。'),B('Frost might keep his charcoal dry.','天气寒冷，炭就不容易受潮。'),B('Cold could help his charcoal fetch a better price.','天冷，炭可能卖个好价钱。')],answer:2,explain:B('心忧炭贱 tells us he fears a low price. His need for income outweighs his comfort.','“心忧炭贱”点明他担心炭价低。为了换取衣食，他宁可自己挨冻。')},
 {q:B('What does 翩翩, “lightly,” add after the tired ox and hungry man?','“牛困人饥”之后写两骑“翩翩”，有什么效果？'),options:[B('It shows how relieved the seller feels at the gate.','写出卖炭翁到了市门后的轻松。'),B('The riders’ ease makes the seller’s struggle stand out.','来人的轻快衬出老人的艰辛。'),B('It shows that both groups are tired after traveling.','写出两拨人赶路后同样疲惫。')],answer:1,explain:B('The seller has just stopped in the mud. The new arrivals ride easily into view.','老人刚在泥中歇脚，来人却骑马轻快而至。前后形成对比。')},
 {q:B('Which comparison stays closest to both endings?','哪一项比较最贴近两诗结尾？'),options:[B('Both end with a spoken promise.','都用一句许诺收尾。'),B('Both explain what happens the next day.','都交代了第二天的后续。'),B('One shows a farewell. One shows silk. Both leave someone’s response unheard.','一首写告别，一首写布帛。都留下了没听到的回应。')],answer:2,explain:B('We miss the woman at dawn. We never hear the seller react to the cloth.','天明告别时不见老妇。牛头挂上布帛时听不到老人的回应。')}
];
const standard=B('Chinese Language Arts · Grade 8, volume 2, unit 6 · Georgia 7.T.T.4','统编语文八年级下册第六单元 · 佐治亚州 7.T.T.4');
for(const el of all('main [data-zh],header [data-zh]'))B(el.textContent,el.dataset.zh);
for(const el of all('[data-nav]'))B(el.dataset.nav,el.dataset.navZh);
const groupNames=all('[data-zh-aria-label]').map(el=>[el,B(el.getAttribute('aria-label'),el.dataset.zhAriaLabel)]);
B($('#note').placeholder,$('#note').dataset.zhPlaceholder);
B('Charcoal · 2011 · Annelieke B · Wikimedia Commons · CC BY-SA 2.0','木炭 · 2011 年 · Annelieke B · 维基共享资源 · CC BY-SA 2.0');
B('Annelieke B','Annelieke B');B('CC BY-SA 2.0','CC BY-SA 2.0');
verse('满面尘灰烟火色，两鬓苍苍十指黑。',1);
books.forEach((b,i)=>{
 verse(b.at(-1).t.replace(/[独充]/,' ').trim(),i);
 verse(b.map(l=>l.t).join(''),i);
});
for(const lang of ['en','zh']){
 for(const label of roles)clips.push([(lang==='en'?'Source reading: ':'原诗读法：')+label[lang],lang]);
 clips.push([rules[0][lang]+' '+ruleNote[lang],lang],[rules[1][lang]+' '+ruleNote[lang],lang]);
 for(const key of ['right','nextQ','again'])clips.push([Lab.UI[key][lang],lang]);
 for(const q of quiz)clips.push([Lab.UI.wrong[lang]+q.options[q.answer][lang],lang]);
 for(const r of [actionRole,narrator,actor,...character])clips.push([r[lang]+' · '+staging[lang],lang]);
}
Lab.readAll(()=>clips);
if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain].flatMap(b=>[[b.en,'en'],[b.zh,'zh']])));
Lab.quiz($('#quiz'),quiz,{count:8});
$('#quiz .feedback').setAttribute('role','status');
$('#quiz .explain').setAttribute('aria-live','polite');
$('#quiz .qtext').tabIndex=-1;
$('#quiz .qnext').addEventListener('click',()=>$('#quiz .qtext').focus());
$('#quiz .opts').addEventListener('click',event=>{
 if(event.target.matches('button:disabled'))$('#quiz .qnext').focus();
});
let first=true;
Lab.onLang(()=>{
 if(!first){endAudio();quiet()}
 for(const a of all('.lab-nav .home,.lab-nav .crumb a'))a.setAttribute('aria-label',a.querySelector('span').textContent);
 ['#prev','#next','#seek'].forEach((id,i)=>$(id).setAttribute('aria-label',L(nav[i])));
 for(const [el,label] of groupNames)el.setAttribute('aria-label',L(label));
 showPlayback();
 if(soundUnavailable)say('#wind',soundFail);
 say('#fallback',photo);$('#coal').alt=L(photo);say('#zoom',zoomLabels[+$('#coal').classList.contains('close')]);
 notice.textContent=L(silent);
 picture(scene);syncMotion();first=false;
 library();paint();reveal();say('.lab-footer p',standard);
});
})();
