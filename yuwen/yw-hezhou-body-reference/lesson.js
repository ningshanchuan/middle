(()=>{'use strict';
const B=(en,zh)=>({en,zh}), L=o=>Lab.L(o), $=s=>document.querySelector(s);
const fixed=[];
function add(o){if(typeof o==='string')fixed.push([o,'zh',{style:'wenyan',work:'核舟记'}]);else if(o&&o.en!==undefined)fixed.push([o.en,'en'],[o.zh,'zh']);}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=(sel,o)=>{$(sel).textContent=L(o);};
const T={
 boat:B('A peach-pit reading model with five figures, a cabin, and eight windows.','桃核舟阅读模型：五个人、一间船舱、八扇窗。'),
 pose:B('A diagram of Su Dongpo, Huang Tingjian, and Foyin, with movable hand and knee handles.','东坡、鲁直和佛印的姿态图，可移动手部与膝部圆点。'),
 inscription:B('Fourteen inscription characters and a four-character seal, on a schematic boat surface.','船面示意图上的十四字题名与四字篆章。'),
 boatCap:B('Five figures: three at the bow, two at the stern. Four windows are visible on this side; four lie opposite.','船头三人，船尾二人。这一侧可见四窗，对面另有四窗。'),
 poseCap:B('Starting view: Huang, Su, Foyin. Drag a gold handle, or use the sliders below.','初始视图为鲁直、东坡、佛印。拖动金色圆点，或用下方滑块调整。'),
 backCap:B('This mirrored diagram compares screen positions. It does not reconstruct the figures’ backs. Body-part names stay unchanged.','这里用镜像图比较画面位置，未重建人物背面。身体部位的名称保持不变。'),
 upperCap:B('Upper-surface reading: the textbook’s first gloss of 船背. The lettering layout is schematic.','船顶读法：教材注释先列的解释。题字排列仅为示意。'),
 underCap:B('Underside reading: an alternative noted in the textbook. Turn the model to inspect this surface.','船底读法：教材注释列出的一说。翻看模型，观察这一面。'),
 camera:B('View from the other side','从另一侧看'),cameraBack:B('Return to the first side','回到初始一侧'),
 reveal:B('Reveal hidden knees','显示被遮住的膝盖'),hide:B('Hide the knee overlay','关闭膝盖透视层'),
 open:B('Open windows','打开舱窗'),close:B('Close windows','关闭舱窗'),
 upper:B('Try the underside reading','切换为船底读法'),under:B('Return to upper-surface reading','切换为船顶读法'),
 pause:B('Pause turntable','暂停转台'),play:B('Resume turntable','继续转台'),
 steady:B('Turntable stopped','转台已停'),reduced:B('Reduced motion: turntable stays still','已减少动态：转台保持静止'),
 drag:B('Move a handle; release to apply the change. Escape cancels.','移动圆点，松开后应用。按 Esc 可取消。'),
 preview:B('Preview: the figure and measurements follow your move. Release to apply. Escape cancels.','正在预览姿态与读数。松开后应用，按 Esc 可取消。'),
 cancelled:B('Move cancelled. The previous pose is unchanged.','移动已取消，保留原姿态。'),
 applied:B('Pose updated. Compare the highlighted clause.','姿态已更新，可对照标出的原句。'),
 supported:B('Within the diagram’s target region.','已进入图中的目标区域。'),
 adjust:B('Outside the target region; the clause guides the next adjustment.','还在目标区域外，可依据原句继续调整。'),
 kneeYes:B('The knees lie close together, beneath the clothing folds.','两膝互相靠近，藏在手卷下的衣褶中。'),
 kneeNo:B('The knees are farther apart. Bring them closer to represent 相比.','两膝距离较大。调近些，可表示“相比”。'),
 blank:B('No view saved yet.','尚未保存视图。'),firstSide:B('Starting side','初始一侧'),otherSide:B('Opposite side','另一侧'),
 HuangLabel:B('Huang','鲁直'),SuLabel:B('Su','东坡'),
 Su:B('Su Dongpo','东坡'),Huang:B('Huang Tingjian','鲁直'),Foyin:B('Foyin','佛印'),
 bow:B('Bow','船头'),cabin:B('Cabin','船舱'),stern:B('Stern','船尾'),
 original:B('Classical Chinese','文言原文'),translation:B('English translation','现代汉语译文'),
 read:B('Read the original','朗读原文'),readTranslation:B('Read the translation','朗读译文'),
 top:B('Upper surface','船顶'),bottom:B('Underside','船底'),
 scroll:B('Handscroll','手卷'),target:B('Target','目标区域'),savedA:B('View A saved. Restore A to compare it.','视图 A 已保存，可恢复 A 进行比较。'),savedB:B('View B saved. Restore B to compare it.','视图 B 已保存，可恢复 B 进行比较。'),restoredA:B('View A restored.','已恢复视图 A。'),restoredB:B('View B restored.','已恢复视图 B。')
};Object.values(T).forEach(add);
const phraseData=[
 {label:B('“左手抚鲁直背” · left hand','“左手抚鲁直背”'),owner:T.Su,part:'su',note:B('The subject remains Dongpo. His left hand touches Huang’s back. “鲁直背” names the object.','主语承接“东坡”。左手属于东坡，抚的是鲁直的背。“鲁直背”是动作的对象。')},
 {label:B('“右手指卷” · right hand','“右手指卷”'),owner:T.Huang,part:'huang',note:B('This sentence starts with Luzhi, Huang Tingjian’s courtesy name. His right hand points toward the scroll.','本句主语是鲁直，即黄庭坚。右手属于鲁直，指向手卷。')},
 {label:B('Su’s left knee · “其两膝”','东坡左膝 · “其两膝”'),owner:T.Su,part:'near',note:B('The close pair consists of Su’s left knee and Huang’s right knee. Su’s right foot is visible.','靠在一起的是东坡左膝和鲁直右膝。东坡露出的是右脚。')},
 {label:B('Huang’s right knee · “各隐”','鲁直右膝 · “各隐”'),owner:T.Huang,part:'near',note:B('Huang’s right knee belongs to the hidden pair. His left foot is visible. Each knee remains under clothing.','鲁直右膝属于被遮住的两膝。鲁直露出的是左脚。两人的膝盖各藏在衣褶中。')},
 {label:B('“竖其左膝” · left knee','“竖其左膝”'),owner:T.Foyin,part:'foyin',note:B('The subject has changed to Foyin. Here 其 means his: the raised left knee belongs to Foyin.','此处主语已换成佛印。“其”指他的，竖起的左膝属于佛印。')}
];phraseData.forEach(p=>[p.label,p.owner,p.note].forEach(add));
const controls=[
 {key:'su',label:B('Su’s left hand toward Huang’s back','东坡左手伸向鲁直背'),tip:B('Slide right to extend the reach.','向右拖动，手臂伸向鲁直。'),quote:'左手抚鲁直背'},
 {key:'huang',label:B('Huang’s right hand toward the scroll','鲁直右手指向手卷'),tip:B('Slide right to bring the fingertip to the scroll.','向右拖动，指尖移向手卷。'),quote:'右手指卷'},
 {key:'near',label:B('Bring the two hidden knees closer','让被遮住的两膝靠近'),tip:B('Slide right to reduce their separation.','向右拖动，两膝间距减小。'),quote:'其两膝相比者，各隐卷底衣褶中'},
 {key:'foyin',label:B('Raise Foyin’s left knee','竖起佛印左膝'),tip:B('Slide right to raise the knee and its resting arm.','向右拖动，左膝与倚着的左臂升高。'),quote:'而竖其左膝，左臂挂念珠倚之'}
];controls.forEach(c=>[c.label,c.tip,c.quote].forEach(add));
const headings=[B('The carver and his subject','雕刻者与题材'),B('Dimensions and cabin','尺寸与船舱'),B('Three figures at the bow','船头三人'),B('Two boatmen at the stern','船尾二舟子'),B('Inscription and seal','题名与篆章'),B('Totals and final comment','总计与赞叹')];
// Every clause is transcribed from the public-domain classical work as selected in the textbook.
// The two modern translations are original; historical quotations within the work stay unchanged.
const paragraphs=[
 [
 ['明有奇巧人曰王叔远，',B('In the Ming dynasty, a skilled carver was called Wang Shuyuan.','明代有位技艺精巧的人，名叫王叔远。')],
 ['能以径寸之木，为宫室、器皿、人物，以至鸟兽、木石，',B('Using inch-wide wood, he carved buildings, vessels, people, and even birds, animals, trees, and rocks.','他能用直径一寸的木头，雕出房屋、器皿、人物，甚至鸟兽、树木与石头。')],
 ['罔不因势象形，各具情态。',B('Each carving followed the material’s shape and had its own expression or posture.','无不顺着材料原有的形状模拟物象，各有神情姿态。')],
 ['尝贻余核舟一，盖大苏泛赤壁云。',B('He once gave me a pit-carved boat showing Su Shi boating at Red Cliff.','他曾送我一枚核舟，刻的是苏轼泛舟赤壁的情景。')]
 ],
 [
 ['舟首尾长约八分有奇，高可二黍许。',B('The boat was a little over eight fen long, about two millet grains high.','船从头到尾约八分多长，高度大约有两个黄米粒那么高。')],
 ['中轩敞者为舱，箬篷覆之。',B('The raised, roomy middle formed a cabin, covered by a bamboo-leaf canopy.','中间高起而宽敞的部分是船舱，上面覆盖着箬竹叶做的船篷。')],
 ['旁开小窗，左右各四，共八扇。',B('Small windows opened along its sides: four on each side, eight in all.','旁边开着小窗，左右各四扇，一共八扇。')],
 ['启窗而观，雕栏相望焉。',B('Opening the windows revealed carved railings facing each other.','打开窗户看，雕花栏杆相对而立。')],
 ['闭之，则右刻“山高月小，水落石出”，左刻“清风徐来，水波不兴”，石青糁之。',B('Closed windows bore “High hills, a small moon; falling water reveals rocks” at right. At left: “A breeze comes gently; the water stays calm.” Blue mineral pigment filled the lettering.','关窗后，右侧刻“山高月小，水落石出”，左侧刻“清风徐来，水波不兴”，刻字处涂着石青。')]
 ],
 [
 ['船头坐三人，中峨冠而多髯者为东坡，佛印居右，鲁直居左。',B('Three sat at the bow. Dongpo, with a tall hat and beard, sat between Foyin and Luzhi. Foyin was at right; Luzhi at left.','船头坐着三人。中间戴高帽、胡须浓密的是东坡，佛印在右，鲁直在左。')],
 ['苏、黄共阅一手卷。',B('Su and Huang read a handscroll together.','苏轼和黄庭坚一起看一幅手卷。')],
 ['东坡右手执卷端，左手抚鲁直背。',B('Dongpo held the scroll’s right end in his right hand. His left hand rested on Luzhi’s back.','东坡右手拿着手卷右端，左手抚着鲁直的背。')],
 ['鲁直左手执卷末，右手指卷，如有所语。',B('Luzhi held the left end in his left hand. He pointed with his right, as if speaking.','鲁直左手拿着手卷左端，右手指着手卷，好像在说什么。')],
 ['东坡现右足，鲁直现左足，各微侧，其两膝相比者，各隐卷底衣褶中。',B('Dongpo’s right foot and Luzhi’s left foot showed. Both leaned slightly. Their close knees lay hidden beneath the scroll, inside clothing folds.','东坡露出右脚，鲁直露出左脚，两人都略微侧身。互相靠近的两膝，各藏在手卷下的衣褶里。')],
 ['佛印绝类弥勒，袒胸露乳，矫首昂视，神情与苏、黄不属。',B('Foyin resembled Maitreya, his chest uncovered and head raised. His expression differed from Su’s and Huang’s.','佛印很像弥勒佛，敞胸露乳，抬头仰望，神情与苏、黄不同。')],
 ['卧右膝，诎右臂支船，而竖其左膝，左臂挂念珠倚之——珠可历历数也。',B('His right knee lay flat; his bent right arm supported him against the boat. His left knee rose. His left arm carried beads and rested on that knee. Each bead could be counted clearly.','佛印平放右膝，弯曲右臂支在船上，竖起左膝。左臂挂着念珠，倚在左膝上，珠子清楚可数。')]
 ],
 [
 ['舟尾横卧一楫。楫左右舟子各一人。',B('An oar lay across the stern, with a boatman on either side.','船尾横放着一支船桨，桨的左右各有一名船夫。')],
 ['居右者椎髻仰面，左手倚一衡木，右手攀右趾，若啸呼状。',B('The right boatman wore a mallet-shaped topknot and tilted his face upward. His left hand rested on a crossbar; his right held his right toes, as if calling.','右边的船夫梳着椎形发髻，仰着脸。左手倚着横木，右手扳着右脚趾，好像在呼喊。')],
 ['居左者右手执蒲葵扇，左手抚炉，炉上有壶，其人视端容寂，若听茶声然。',B('The left boatman held a palm-leaf fan in his right hand. His left touched a stove holding a kettle. He watched the stove calmly, as if listening for the tea to boil.','左边的船夫右手拿蒲葵扇，左手抚着炉子，炉上有壶。他正视茶炉，神色平静，好像在听茶水烧开了没有。')]
 ],
 [
 ['其船背稍夷，则题名其上，文曰“天启壬戌秋日，虞山王毅叔远甫刻”，',B('The boat’s flatter back surface bore: “Autumn, Tianqi renxu; carved by Wang Yi, Shuyuan, of Yushan.” 船背 is glossed as the upper surface, with the underside as another reading.','船背较平，上面题着“天启壬戌秋日，虞山王毅叔远甫刻”。“船背”按教材注释先释为船顶，另有船底一说。')],
 ['细若蚊足，钩画了了，其色墨。',B('The black strokes were as fine as mosquito legs, yet clearly formed.','字细得像蚊子的脚，笔画清楚，颜色是黑的。')],
 ['又用篆章一，文曰“初平山人”，其色丹。',B('A red seal read “Chuping Shanren.”','还有一枚篆字图章，刻着“初平山人”，颜色朱红。')]
 ],
 [
 ['通计一舟，为人五；为窗八；为箬篷，为楫，为炉，为壶，为手卷，为念珠各一；',B('The whole boat had five figures and eight windows. It had one canopy, oar, stove, kettle, handscroll, and bead strand.','总计全船，有五人、八窗；箬篷、船桨、炉子、壶、手卷、念珠各一件。')],
 ['对联、题名并篆文，为字共三十有四。而计其长曾不盈寸。',B('The paired quotations, inscription, and seal totaled thirty-four characters. The boat’s length did not reach one cun.','对联、题名和篆文共三十四字。船的长度竟还不到一寸。')],
 ['盖简桃核修狭者为之。嘻，技亦灵怪矣哉！',B('A long, narrow peach pit had been chosen. Ah, what extraordinary skill!','原来是挑选了长而窄的桃核雕成的。啊，技艺真是奇妙！')]
 ]
];headings.forEach(add);paragraphs.forEach(rows=>{add(rows.map(r=>r[0]).join(''));add(B(rows.map(r=>r[1].en).join(' '),rows.map(r=>r[1].zh).join('')));rows.forEach(([q,t])=>{add(q);add(t);});});
const glosses=[
 ['因势象形',B('Work with the material’s natural shape to represent a form. 因: follow; 象: imitate.','顺着材料原有的形状模拟物象。因：顺着；象：模拟。')],
 ['八分有奇',B('A little over eight fen. 有奇 (yǒu jī) means an extra amount. Ten fen make one cun. In 三十有四, 有 (yòu) means 又: thirty plus four.','八分多一点。有奇（yǒu jī）：有余数。一寸为十分。“三十有四”的有读yòu，同“又”，连接整数和零数。')],
 ['可、许',B('In “高可二黍许,” both mark an approximate amount. No exact modern length follows.','在“高可二黍许”中，都表示约数，不能据此换算成精确的现代长度。')],
 ['苏、黄、鲁直',B('Su is Su Shi, also called Dongpo. Huang is Huang Tingjian, whose courtesy name was Luzhi.','苏指苏轼，号东坡居士；黄指黄庭坚，字鲁直。')],
 ['手卷、卷端、卷末',B('A handscroll is opened horizontally. The textbook glosses 卷端 as its right end, 卷末 as its left.','手卷是横向展开的书画。教材注释中，卷端是右端，卷末是左端。')],
 ['相比、隐',B('比: be close to. 隐: be concealed. Together, the phrases constrain knee spacing and visibility.','比：靠近。隐：隐藏。两处合读，说明膝盖的间距与遮挡关系。')],
 ['诎、倚之',B('诎 means 屈, “bend.” In “左臂挂念珠倚之,” 之 refers to Foyin’s raised left knee.','诎同“屈”，弯曲。“左臂挂念珠倚之”的“之”指佛印竖起的左膝。')],
 ['衡、若……然',B('衡 means 横, “across.” 若……然 means “as if ….” Calling and listening are the observer’s interpretations.','衡同“横”。若……然：好像……的样子。呼喊与听茶，是观察者对姿态的推想。')],
 ['夷、了了、丹',B('夷: flat. 了了: clearly formed. 丹: vermilion red. These describe the surface and lettering.','夷：平。了了：清楚明白。丹：朱红。分别说明船面、笔画与印文颜色。')],
 ['天启壬戌',B('The inscription dates to 1622. Wang Yi’s courtesy name was Shuyuan. 甫 is an honorific for a man.','题款为公元1622年。王毅字叔远；甫是男子美称。')],
 ['曾不盈寸、简',B('曾 here strengthens surprise: “not even.” 盈: fill or reach. 简 means 拣, “choose.”','曾在此加强语气，可译为“竟”。盈：满。简同“拣”，挑选。')]
];glosses.forEach(([w,t])=>{fixed.push([w,'zh']);add(t);});
const quiz=[
 {q:B('Whose left hand touches Luzhi’s back?','“左手抚鲁直背”的左手属于谁？'),options:[T.Su,T.Huang,T.Foyin],answer:0,explain:B('The subject remains Dongpo: “东坡右手执卷端，左手抚鲁直背。” Luzhi’s back receives the action.','主语承接东坡：“东坡右手执卷端，左手抚鲁直背。”鲁直的背是动作对象。')},
 {q:B('Which two knees lie close together beneath the scroll?','手卷下互相靠近的是哪两只膝盖？'),options:[B('Su’s right and Huang’s left','东坡右膝与鲁直左膝'),B('Su’s left and Huang’s right','东坡左膝与鲁直右膝'),B('Foyin’s left and Su’s left','佛印左膝与东坡左膝')],answer:1,explain:B('“其” refers to Su and Huang. The textbook identifies Su’s left knee and Huang’s right knee.','“其”承接苏、黄。教材注释明确为东坡左膝和鲁直右膝。')},
 {q:B('What changes when you view the same pose from the opposite side?','从另一侧看同一姿态，什么发生变化？'),options:[B('Anatomical right becomes anatomical left','人物右手变成左手'),B('The figures’ identities change','人物身份改变'),B('Positions on the viewer’s screen','观察者眼前的画面位置')],answer:2,explain:B('The observer changes position. Body-part names and their owners remain the same.','观察者位置改变。身体部位的名称和主人保持不变。')},
 {q:B('What does “各隐卷底衣褶中” support?','“各隐卷底衣褶中”说明了什么？'),options:[B('Both close knees remain under clothing folds','靠近的两膝各被衣褶遮住'),B('The knees were not carved at all','两膝完全没有雕刻'),B('Both knees belong to Foyin','两膝都属于佛印')],answer:0,explain:B('隐 means hidden. The note explains that folds suggest the knees’ outlines. Concealment does not establish absence.','隐是隐藏。教材注释说明，衣褶可显示相并两膝的轮廓。遮挡不能证明部位不存在。')},
 {q:B('In “左臂挂念珠倚之,” what does 之 refer to?','“左臂挂念珠倚之”的“之”指什么？'),options:[B('The handscroll','手卷'),B('Foyin’s raised left knee','佛印竖起的左膝'),B('Huang’s back','鲁直的背')],answer:1,explain:B('The phrase follows “而竖其左膝.” Foyin’s left arm rests on that raised knee.','上文是“而竖其左膝”。佛印的左臂倚着竖起的左膝。')},
 {q:B('Which statement about 船背 follows the textbook note?','哪一项符合教材对“船背”的注释？'),options:[B('It gives an exact compass bearing','它确定了朝向'),B('It names the canopy’s measured height','它说明船篷高度'),B('Upper surface first; underside is another reading','先释为船顶，另列船底一说')],answer:2,explain:B('The note preserves both interpretations. The diagram must label its chosen reading.','注释保留两种解释。示意图需要标明自己采用的读法。')},
 {q:B('Can the six-figure Du Shiyuan boat be labeled as Wang Shuyuan’s boat in this text?','能把杜士元款六人核舟标作课文中王叔远的核舟吗？'),options:[B('No; its material, figure count, and date differ','不能；材料、人数与年代不同'),B('Yes; both objects are small boats','能；都是小船'),B('Yes; its museum photo proves the identity','能；博物馆照片证明是原物')],answer:0,explain:B('The museum describes a mid-Qing olive-pit boat with six figures. The text names a five-figure peach-pit boat.','馆方记载为清中期橄榄核舟，六人。课文写的是五人桃核舟，不能混为同一件。')},
 {q:B('How does the final total support the description?','结尾的总计怎样帮助说明核舟？'),options:[B('It gives the exact number of beads','确定每一颗念珠的数量'),B('It gathers many details within a length under one cun','把众多细节集中到“不盈寸”的船上'),B('It proves each facing angle','证明人物的精确朝向')],answer:1,explain:B('Five figures, eight windows, and thirty-four characters are totaled. Their small setting emphasizes the carver’s skill.','结尾总计五人、八窗和三十四字。“不盈寸”交代体积小，突出雕刻技艺。')}
];quiz.forEach(q=>[q.q,...q.options,q.explain].forEach(add));
const initial=()=>({scene:'boat',camera:false,xray:false,windows:false,underside:false,su:100,huang:100,near:100,foyin:100,lean:0});
let state=initial(),chosen=0,saved={A:null,B:null},drag=null,paused=false,turning=true,inView=true;
const preference=matchMedia('(prefers-reduced-motion: reduce)');
function geometry(s=state){return {su:{x:440-1.8*s.su,y:220},huang:{x:260+.8*s.huang,y:220+.5*s.huang},near:{x:380+(100-s.near)*.35,y:337},huangKnee:{x:320-(100-s.near)*.35,y:337},foyin:{x:654,y:345-1.1*s.foyin}};}
function values(s=state){const p=geometry(s);return {su:Math.hypot(p.su.x-260,p.su.y-220),huang:Math.hypot(p.huang.x-340,p.huang.y-270),near:p.near.x-p.huangKnee.x,foyin:p.foyin.y};}
function supports(key,v){return key==='near'?v<=66:key==='foyin'?v<=245:v<=12;}
function path(d,stroke,width=3,extra=''){return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;}
function head(x,y,hat=false){return `<g stroke="#5c4435" stroke-width="2"><ellipse cx="${x}" cy="${y}" rx="22" ry="28" fill="#d7ad7e"/>${hat?`<path d="M${x-23} ${y-15}L${x-18} ${y-55}Q${x} ${y-65} ${x+18} ${y-55}L${x+23} ${y-15}Z" fill="#405453"/>`:`<path d="M${x-22} ${y-9}Q${x-23} ${y-41} ${x+18} ${y-19}" fill="#514536"/>`}<path d="M${x+6} ${y+5}l13 4-11 3" fill="none"/><circle cx="${x+10}" cy="${y-3}" r="2" fill="#49392d"/>${hat?`<path d="M${x+1} ${y+18}q6 34 18 5" fill="#544235"/>`:''}</g>`;}
function label(x,y,t,cls=''){return `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle">${escape(L(t))}</text>`;}
function beadLoop(x,y,r=5){let a='';for(let i=0;i<9;i++){const t=.2+Math.PI*i/8;a+=`<circle cx="${x+23*Math.cos(t)}" cy="${y+28*Math.sin(t)}" r="${r}" fill="#a96c43" stroke="#62432d" stroke-width="1.5"/>`;}return a;}
function smallPerson(x,y,color,hat=false){return `<g transform="translate(${x} ${y})"><path d="M-21 3Q-35 27-37 69Q0 89 39 67L22 6Z" fill="${color}" stroke="#674b37" stroke-width="2"/>${head(0,-22,hat)}${path('M-20 17Q-40 40-46 52M20 17Q28 39 45 48','#694f3c',4)}<path d="M-25 67q17-25 25 5M7 69q18-25 27 0" fill="none" stroke="#785b3d" stroke-width="2"/></g>`;}
function boatArt(s=state){let windows='';for(let i=0;i<4;i++){const x=364+i*38;windows+=`<g><path d="M${x} 226h31v48h-31Z" fill="${s.windows?'#304c47':'#b28c61'}" stroke="#644c33" stroke-width="2"/>${s.windows?path(`M${x+2} 255h27M${x+9} 246v20M${x+22} 246v20`,'#cba776',2):path(`M${x+6} 236h18M${x+6} 246h18M${x+6} 256h18`,'#5f7361',2)}</g>`;}
return `<ellipse cx="450" cy="345" rx="425" ry="92" fill="url(#water)"/>${path('M40 341Q220 352 350 341M565 358Q720 366 860 348','#8bb7ac',2)}<g class="boat-drawing"><path d="M72 275Q393 356 836 275Q737 363 457 376Q173 370 72 275Z" fill="url(#wood)" stroke="#68462d" stroke-width="3"/><path d="M72 275Q393 356 836 275Q737 363 457 376Q173 370 72 275Z" fill="url(#grain)"/><path d="M72 275Q397 323 836 275Q400 300 72 275Z" fill="#dfbb86" stroke="#775235" stroke-width="2"/>${smallPerson(160,213,'#789285')}${smallPerson(255,219,'#c49e6b')}${path('M104 292L309 298','#745337',7)}${path('M110 295L78 297','#745337',13)}<path d="M348 275V202Q433 101 527 202V279Z" fill="url(#roof)" stroke="#6b583d" stroke-width="3"/>${Array.from({length:7},(_,i)=>path(`M${355+i*25} 200Q${365+i*22} 159 ${375+i*21} 183`,'#8b734e',2)).join('')}${windows}<path d="M343 205Q437 99 533 205" fill="none" stroke="#765e3e" stroke-width="9"/>${smallPerson(600,216,'#718d80')}${smallPerson(680,192,'#cfaa78',true)}${smallPerson(760,214,'#77798e')}<path d="M574 247Q641 224 703 246L700 268Q643 247 578 269Z" fill="#ede2bd" stroke="#7e6b4b" stroke-width="2"/>${path('M581 258Q617 258 641 250M687 252l-24-4','#665037',3)}${beadLoop(782,259,3)}<ellipse cx="192" cy="290" rx="12" ry="9" fill="#704b35"/><path d="M185 281v-15h17v15" fill="#b18a5c" stroke="#684b35" stroke-width="2"/></g>${label(204,420,T.stern)}${label(439,420,T.cabin)}${label(691,420,T.bow)}`;}
function poseArt(s=state,interactive=true){const p=geometry(s),lean=s.lean;const y=p.foyin.y;const hitRadius=Math.max(22,24/(($('#scene').getBoundingClientRect().width||900)/900));
return `<ellipse cx="450" cy="367" rx="407" ry="25" fill="#c5d7c9" opacity=".6"/><path d="M36 352Q450 397 864 352L839 382Q450 423 61 382Z" fill="url(#wood)" stroke="#745237" stroke-width="2"/><g stroke="#6d5840" stroke-width="2"><path d="M193 192Q160 240 161 325Q223 360 295 325L268 194Z" fill="#8fa996"/><path d="M414 188Q370 236 365 327Q438 365 518 326L481 190Z" fill="#d2b38a"/><path d="M684 184Q657 198 656 248L618 ${y+25}Q631 344 777 345L783 233Q753 191 731 183Z" fill="#8b8998"/></g>${head(229+lean,156,false)}${head(449-lean,146,true)}${head(708,150,false)}<path d="M683 180Q710 194 738 181L751 243Q714 269 671 237Z" fill="#d7ad7e" stroke="#6d5840" stroke-width="2"/>
${path(`M192 211Q173 243 167 273`,'#4f7462',17)}${path(`M484 213Q512 244 511 274`,'#b08e66',17)}
<path d="M164 270Q328 239 514 270L513 302Q332 272 165 303Z" fill="#eee2bd" stroke="#806a47" stroke-width="2"/>${path('M177 280Q330 255 500 280M177 290Q337 267 497 290','#b7ab88',1)}<path d="M162 267v40M516 267v40" fill="none" stroke="#9a7a4f" stroke-width="8"/>
${path(`M${412-lean/2} 208Q359 183 ${p.su.x} ${p.su.y}`,'#b08e66',16)}${path(`M${263+lean/2} 208Q295 227 ${p.huang.x} ${p.huang.y}`,'#4f7462',15)}<circle cx="${p.su.x}" cy="${p.su.y}" r="9" fill="#dab287"/><circle cx="${p.huang.x}" cy="${p.huang.y}" r="8" fill="#dab287"/>
${path(`M178 326q-23 16-30 23M498 327q25 16 39 19`,'#685642',9)}
<path d="M${p.huangKnee.x-30} 350Q${p.huangKnee.x} 296 ${p.huangKnee.x+21} 348M${p.near.x-21} 348Q${p.near.x} 297 ${p.near.x+28} 350" fill="none" stroke="#8c8162" stroke-width="3"/>
${path(`M754 219Q786 257 795 340`,'#b98b61',14)}${path(`M675 217Q624 ${y-40} 654 ${y}`,'#b98b61',14)}<path d="M620 340Q614 ${y-25} 654 ${y-8}Q686 ${y+15} 693 340" fill="#8b8998" stroke="#615c66" stroke-width="3"/>${path('M718 334Q759 317 787 343','#615c66',4)}${beadLoop(640,y+10)}
${s.xray?`<circle class="hidden-knee" cx="${p.huangKnee.x}" cy="337" r="19"/><circle class="hidden-knee" cx="${p.near.x}" cy="337" r="19"/>`:''}
${label(220,65,T.HuangLabel,'figure-name')}${label(450,65,T.SuLabel,'figure-name')}${label(720,65,T.Foyin,'figure-name')}
${interactive?controls.map(c=>{const k=c.key;if(k==='near'&&!s.xray)return '';const pt=p[k];return `<g class="handle" data-joint="${k}" role="slider" tabindex="0" aria-label="${escape(L(c.label))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s[k]}" aria-valuetext="${escape(liveValue(k,s))}" data-read-live><circle class="hit" cx="${pt.x}" cy="${pt.y}" r="${hitRadius}" fill="transparent" stroke="none"/><circle class="knob" cx="${pt.x}" cy="${pt.y}" r="16"/><path d="M${pt.x-5} ${pt.y}h10M${pt.x} ${pt.y-5}v10" stroke="#74542d" stroke-width="2"/></g>`;}).join(''):''}`;
}
function inscriptionArt(s=state){return `<g><ellipse cx="450" cy="355" rx="345" ry="36" fill="#b8cbbd" opacity=".45"/><path d="M95 230Q240 81 451 100Q673 84 811 230Q677 367 449 351Q226 369 95 230Z" fill="url(#wood)" stroke="#705034" stroke-width="3"/><path d="M95 230Q240 81 451 100Q673 84 811 230Q677 367 449 351Q226 369 95 230Z" fill="url(#grain)"/>${!s.underside?'<path d="M136 157Q444 44 766 155" fill="none" stroke="#9d7951" stroke-width="9"/>':''}<rect x="211" y="155" width="472" height="132" rx="30" fill="#ddbc8a" stroke="#785636" stroke-width="2"/><text class="inscription" x="450" y="199" text-anchor="middle">天启壬戌秋日</text><text class="inscription" x="450" y="246" text-anchor="middle">虞山王毅叔远甫刻</text><rect x="700" y="208" width="90" height="96" rx="5" fill="#f0c493" stroke="#a44031" stroke-width="2"/><text class="seal" x="745" y="249" text-anchor="middle">初平</text><text class="seal" x="745" y="290" text-anchor="middle">山人</text>${label(450,405,s.underside?T.bottom:T.top,'figure-name')}</g>`;}
function annotations(s=state){if(s.scene!=='pose')return '';const p=geometry(s),c=phraseData[chosen],pt=p[c.part],target=geometry(initial())[c.part];const x=pt.x,y=pt.y,r=c.part==='near'?3:c.part==='foyin'?10:12;let out=`<circle class="target-ring" cx="${target.x}" cy="${target.y}" r="${r}"/><circle class="halo" cx="${x}" cy="${y}" r="28"/>`;if(Math.hypot(x-target.x,y-target.y)>28)out+=path(`M${x} ${y}L${target.x} ${target.y}`,'#926144',2,'stroke-dasharray="6 5"');if(c.part==='near'){out+=`<circle class="halo" cx="${p.huangKnee.x}" cy="${p.huangKnee.y}" r="25"/>`;}return out;}
function mirrorLabels(s=state){if(!s.camera||s.scene==='inscription')return;$('#art').querySelectorAll('text').forEach(t=>{const x=+t.getAttribute('x');t.setAttribute('transform',`translate(${2*x} 0) scale(-1 1)`);});}
function renderScene(s=state){
 const title=T[s.scene],desc=s.scene==='boat'?T.boatCap:s.scene==='pose'?(s.camera?T.backCap:T.poseCap):(s.underside?T.underCap:T.upperCap);
 text('#sceneTitle',title);text('#sceneDesc',desc);text('#sceneCaption',desc);
 $('#scene').setAttribute('role',s.scene==='pose'?'group':'img');
 const markup=s.scene==='boat'?boatArt(s):s.scene==='pose'?poseArt(s):inscriptionArt(s);
 $('#art').innerHTML=`<g ${s.camera&&s.scene!=='inscription'?'transform="translate(900 0) scale(-1 1)"':''}>${markup}</g>`;
 $('#annotations').innerHTML=`<g ${s.camera&&s.scene!=='inscription'?'transform="translate(900 0) scale(-1 1)"':''}>${annotations(s)}</g>`;
 mirrorLabels(s);
 document.querySelectorAll('[data-scene]').forEach(b=>{const on=b.dataset.scene===s.scene;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});
 text('#camera',s.camera?T.cameraBack:T.camera);$('#camera').hidden=s.scene==='inscription';
 text('#xray',s.xray?T.hide:T.reveal);$('#xray').setAttribute('aria-pressed',String(s.xray));$('#xray').hidden=s.scene==='inscription';
 text('#windows',s.windows?T.close:T.open);$('#windows').setAttribute('aria-pressed',String(s.windows));$('#windows').hidden=s.scene!=='boat';
 $('#location').hidden=s.scene!=='inscription';text('#location',s.underside?T.under:T.upper);
 renderMini(s);sizeLabels();

}
function renderMini(s=state){const defs=$('#scene defs').outerHTML.replace(/id="([^"]+)"/g,'id="$1-mini"');let markup=poseArt(s,false).replace(/url\(#([^\)]+)\)/g,'url(#$1-mini)');if(s.camera){markup=markup.replace(/<text([^>]*?) x="([\d.]+)"/g,(_,attrs,x)=>`<text${attrs} transform="translate(${2*Number(x)} 0) scale(-1 1)" x="${x}"`);markup=`<g transform="translate(900 0) scale(-1 1)">${markup}</g>`;}$('#miniScene').innerHTML=`<svg viewBox="0 0 900 410">${defs}${markup}</svg>`;}
function sizeLabels(){document.querySelectorAll('#scene,#miniScene svg,.saved-image svg').forEach(svg=>{const width=svg.getBoundingClientRect().width;if(width)svg.style.setProperty('--svg-label',Math.ceil(14.5*900/width)+'px');});}
function liveValue(key,s=state){const v=values(s),n=Math.round(v[key]*10)/10,raised=Math.round((345-v.foyin)*10)/10;if(Lab.lang==='zh'){if(key==='near')return `间距 ${n} 图示单位`;if(key==='foyin')return `抬高 ${raised} 图示单位`;return `距目标 ${n} 图示单位`;}if(key==='near')return `Gap: ${n} diagram units`;if(key==='foyin')return `Raised: ${raised} diagram units`;return `To target: ${n} diagram units`;}
function renderNumbers(s=state){const v=values(s);controls.forEach(c=>{const input=$('#range-'+c.key);input.value=s[c.key];input.setAttribute('aria-valuetext',liveValue(c.key,s));$('#value-'+c.key).textContent=liveValue(c.key,s);const node=$('#condition-'+c.key),ok=supports(c.key,v[c.key]);node.classList.toggle('adjust',!ok);node.querySelector('.symbol').textContent=ok?'✓':'↔';node.querySelector('.condition-note').textContent=L(c.key==='near'?(ok?T.kneeYes:T.kneeNo):(ok?T.supported:T.adjust));node.querySelector('[data-read-live]').textContent=liveValue(c.key,s);});}
function ownerPanel(){const p=phraseData[chosen];$('#ownerNote').innerHTML=`<b>${escape(L(p.owner))}</b><p>${escape(L(p.note))}</p>`;$('#phrases').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)));}
function renderSaved(){for(const key of ['A','B']){const slot=$('#saved'+key),entry=saved[key];$('#load'+key).disabled=!entry;if(!entry){slot.innerHTML=`<p>${escape(L(T.blank))}</p>`;continue;}const s=entry.state,defs=$('#scene defs').outerHTML.replace(/id="([^"]+)"/g,`id="$1-${key}"`);let markup=s.scene==='boat'?boatArt(s):s.scene==='pose'?poseArt(s,false):inscriptionArt(s);if(s.camera&&s.scene!=='inscription'){markup=markup.replace(/<text([^>]*?) x="([\d.]+)"/g,(_,attrs,x)=>`<text${attrs} transform="translate(${2*Number(x)} 0) scale(-1 1)" x="${x}"`);markup=`<g transform="translate(900 0) scale(-1 1)">${markup}</g>`;}markup=markup.replace(/url\(#([^\)]+)\)/g,`url(#$1-${key})`);slot.innerHTML=`<svg viewBox="0 0 900 450" aria-hidden="true" data-nopy>${defs}${markup}</svg><p data-read-live>${escape((Lab.lang==='zh'?'视图 '+key+' · ':'View '+key+' · ')+L(s.camera?T.otherSide:T.firstSide)+' · '+liveValue('near',s))}</p>`;}}
function build(){
 $('#phrases').innerHTML=phraseData.map((p,i)=>`<button type="button" data-phrase="${i}" aria-pressed="${i===chosen}">${escape(L(p.label))}</button>`).join('');
 $('#phrases').querySelectorAll('button').forEach(b=>b.onclick=()=>{cancelDrag();chosen=+b.dataset.phrase;state.scene='pose';if(phraseData[chosen].part==='near')state.xray=true;stopTurn();ownerPanel();renderScene();});
 $('#sliders').innerHTML=controls.map(c=>`<div class="range-row"><div class="range-top"><label for="range-${c.key}">${escape(L(c.label))}</label></div><input type="range" id="range-${c.key}" min="0" max="100" value="${state[c.key]}"><output id="value-${c.key}" for="range-${c.key}" data-read-live></output><small>${escape(L(c.tip))}</small></div>`).join('');
 $('#constraints').innerHTML=controls.map(c=>`<div class="constraint" id="condition-${c.key}"><span class="symbol" aria-hidden="true"></span><div><blockquote lang="zh">${escape(c.quote)}</blockquote><p class="condition-note"></p><p data-read-live></p></div></div>`).join('');
 controls.forEach(c=>{$('#range-'+c.key).oninput=e=>{cancelDrag();state[c.key]=+e.target.value;state.scene='pose';chosen=c.key==='su'?0:c.key==='huang'?1:c.key==='near'?2:4;if(c.key==='near')state.xray=true;stopTurn();renderScene();renderNumbers();ownerPanel();text('#dragNote',T.applied);};});
 $('#route').innerHTML=[B('Whole','整体'),T.cabin,T.bow,T.stern,B('Back surface','船背'),B('Totals','总计')].map(t=>`<span>${escape(L(t))}</span>`).join('');
 const open=[...document.querySelectorAll('.passage')].map(d=>d.open);
 $('#paragraphs').innerHTML=paragraphs.map((rows,i)=>`<details class="card passage" ${open.length?open[i]?'open':'':i===0?'open':''}><summary>${i+1}. ${escape(L(headings[i]))}</summary><p class="original" id="original-${i}" lang="zh" data-read-style="wenyan" data-work="核舟记">${escape(rows.map(r=>r[0]).join(''))}</p><div class="passage-tools"><button class="tool" data-read-original="${i}">${escape(L(T.read))}</button><button class="tool" data-read-translation="${i}">${escape(L(T.readTranslation))}</button></div><div class="translation-grid" id="translation-${i}">${rows.map(([q,t])=>`<div class="translation-row"><p class="clause" lang="zh" data-read-style="wenyan" data-work="核舟记">${escape(q)}</p><p>${escape(L(t))}</p></div>`).join('')}</div></details>`).join('');
 document.querySelectorAll('[data-read-original]').forEach(b=>b.onclick=()=>Lab.speak(paragraphs[+b.dataset.readOriginal].map(r=>r[0]).join(''),{lang:'zh',style:'wenyan',work:'核舟记'}));
 document.querySelectorAll('[data-read-translation]').forEach(b=>b.onclick=()=>Lab.speak(paragraphs[+b.dataset.readTranslation].map(r=>L(r[1])).join(Lab.lang==='en'?' ':'')));
 $('#glosses').innerHTML=glosses.map(([w,t])=>`<dt lang="zh">${escape(w)}</dt><dd>${escape(L(t))}</dd>`).join('');
 ownerPanel();renderScene();renderNumbers();renderSaved();sizeLabels();text('#dragNote',T.drag);localPinyin();updateMotion();
}
function stopTurn(){turning=false;$('#sceneWrap').classList.remove('turning');updateMotion();}
function updateMotion(){const still=preference.matches;$('#sceneWrap').classList.toggle('turning',turning&&!still);$('#art').style.animationPlayState=paused||!inView||document.hidden?'paused':'running';text('#motion',still?T.reduced:turning?(paused?T.play:T.pause):T.steady);$('#motion').disabled=still||!turning;$('#motion').setAttribute('aria-pressed',String(paused));}
function reset(replay=false){cancelDrag();state=initial();chosen=0;saved={A:null,B:null};paused=false;turning=replay;$('#sceneWrap').classList.remove('turning');renderScene();renderNumbers();ownerPanel();renderSaved();sizeLabels();text('#dragNote',T.drag);if(replay){void $('#sceneWrap').offsetWidth;}updateMotion();}
function setPose(lean){cancelDrag();state={...state,su:100,huang:100,near:100,foyin:100,lean,scene:'pose'};stopTurn();renderScene();renderNumbers();ownerPanel();text('#dragNote',T.applied);}
function svgPoint(e){const m=$('#scene').getScreenCTM();if(!m)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return {x:state.camera?900-p.x:p.x,y:p.y};}
function candidate(key,p){if(key==='su')return (440-p.x)/1.8;if(key==='huang')return ((p.x-260)*.8+(p.y-220)*.5)/(.8*.8+.5*.5);if(key==='near')return 100-(p.x-380)/.35;return (345-p.y)/1.1;}
function selectJoint(key){chosen=key==='su'?0:key==='huang'?1:key==='near'?2:4;ownerPanel();}
function preview(){const s={...state,[drag.key]:drag.value};renderScene(s);renderNumbers(s);}
function cancelDrag(announce=false){if(!drag)return;const d=drag;drag=null;if(d.el.hasPointerCapture?.(d.pointer))d.el.releasePointerCapture(d.pointer);renderScene();renderNumbers();if(announce)text('#dragNote',T.cancelled);}
function applyJoint(key,value){state[key]=Math.max(0,Math.min(100,Math.round(value)));selectJoint(key);stopTurn();renderScene();renderNumbers();text('#dragNote',T.applied);$('[data-joint="'+key+'"]')?.focus({preventScroll:true});}
// Pointer capture stays on the SVG while its child artwork is replaced during previews.
const scene=$('#scene');
scene.addEventListener('pointerdown',e=>{const handle=e.target.closest('[data-joint]');if(!handle||drag||e.button!==0||!e.isPrimary)return;e.preventDefault();stopTurn();const key=handle.dataset.joint;selectJoint(key);drag={key,el:scene,pointer:e.pointerId,value:state[key]};handle.focus({preventScroll:true});scene.setPointerCapture(e.pointerId);text('#dragNote',T.preview);});
scene.addEventListener('pointermove',e=>{if(!drag||drag.pointer!==e.pointerId)return;const p=svgPoint(e);if(p){drag.value=Math.max(0,Math.min(100,Math.round(candidate(drag.key,p))));preview();}});
scene.addEventListener('pointerup',e=>{if(!drag||drag.pointer!==e.pointerId)return;const d=drag;cancelDrag();applyJoint(d.key,d.value);});
scene.addEventListener('pointercancel',()=>cancelDrag(true));scene.addEventListener('lostpointercapture',()=>cancelDrag(true));
scene.addEventListener('keydown',e=>{const handle=e.target.closest('[data-joint]');if(!handle||!['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();const key=handle.dataset.joint;cancelDrag();applyJoint(key,e.key==='Home'?0:e.key==='End'?100:state[key]+(['ArrowUp','ArrowRight'].includes(e.key)?5:-5));});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){e.preventDefault();const key=drag.key;cancelDrag(true);$('[data-joint="'+key+'"]')?.focus({preventScroll:true});}});
document.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{cancelDrag();state.scene=b.dataset.scene;stopTurn();renderScene();});
document.querySelectorAll('[data-scene-link]').forEach(a=>a.onclick=()=>{cancelDrag();state.scene=a.dataset.sceneLink;stopTurn();renderScene();});
$('#camera').onclick=()=>{cancelDrag();state.camera=!state.camera;stopTurn();renderScene();};
$('#xray').onclick=()=>{cancelDrag();state.xray=!state.xray;state.scene='pose';stopTurn();renderScene();};
$('#windows').onclick=()=>{state.windows=!state.windows;stopTurn();renderScene();};
$('#location').onclick=()=>{state.underside=!state.underside;renderScene();};
$('#reset').onclick=()=>reset();$('#replay').onclick=()=>reset(true);$('#motion').onclick=()=>{paused=!paused;updateMotion();};
$('#poseA').onclick=()=>setPose(0);$('#poseB').onclick=()=>setPose(18);
for(const key of ['A','B']){$('#save'+key).onclick=()=>{cancelDrag();saved[key]={state:{...state},chosen};renderSaved();sizeLabels();text('#dragNote',T['saved'+key]);};$('#load'+key).onclick=()=>{if(!saved[key])return;cancelDrag();state={...saved[key].state};chosen=saved[key].chosen;stopTurn();renderScene();renderNumbers();ownerPanel();text('#dragNote',T['restored'+key]);};}
$('#sceneWrap').addEventListener('animationend',e=>{if(e.animationName==='turntable'){turning=false;updateMotion();}});
addEventListener('blur',()=>cancelDrag(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDrag();updateMotion();});
preference.addEventListener('change',()=>{if(preference.matches)turning=false;updateMotion();});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;updateMotion();}).observe($('#sceneWrap'));
// Local ruby uses the shared pinyin button. It does not change the shared dictionary or its cached regex.
function localPinyin(){const dict={'魏学洢':'Wèi Xuéyī','王叔远':'Wáng Shūyuǎn','核舟':'hézhōu','罔不':'wǎng bù','箬篷':'ruòpéng','二黍':'èr shǔ','八分有奇':'bā fēn yǒu jī','三十有四':'sān shí yòu sì','峨冠':'éguān','多髯':'duōrán','鲁直':'Lǔzhí','佛印':'Fóyìn','衣褶':'yīzhě','诎':'qū','椎髻':'chuíjì','楫':'jí','糁':'sǎn','篆章':'zhuànzhāng','了了':'liǎoliǎo','曾不盈寸':'zēng bù yíng cùn','简桃核':'jiǎn táohé','修狭':'xiūxiá','壬戌':'rénxū','器皿':'qìmǐn','贻':'yí','篆文':'zhuànwén'};const re=new RegExp(Object.keys(dict).sort((a,b)=>b.length-a.length).join('|'),'g');document.querySelectorAll('.original,.clause,#glosses dt').forEach(el=>{const clone=el.cloneNode(true);clone.querySelectorAll('rt,rp,.py').forEach(n=>n.remove());el.innerHTML=escape(clone.textContent).replace(re,w=>`<ruby class="hz-py" data-nopy>${w}<rt>${dict[w]}</rt></ruby>`);});}
Lab.ready(()=>{build();Lab.quiz($('#quiz'),quiz,{count:8});$('#quiz .feedback').setAttribute('role','status');const mark=()=>document.querySelectorAll('#quiz .qtext [data-noread]').forEach(el=>el.setAttribute('data-read-live',''));new MutationObserver(mark).observe($('#quiz'),{childList:true,subtree:true});mark();});
Lab.onLang(()=>{cancelDrag();build();document.title=Lab.lang==='zh'?'《核舟记》中的左右和手脚 | 天才课堂':'Hands and Viewpoints in The Peach-Pit Boat | Genius Classroom';});
if('ResizeObserver' in window)new ResizeObserver(()=>{if(!drag&&state.scene==='pose')renderScene();}).observe(scene);
// Inventory fixed alternates, closed passage text, labels, and every quiz item. Live diagram values are excluded.
[B('Whole','整体'),B('Back surface','船背'),B('Totals','总计')].forEach(add);
document.querySelectorAll('header [data-zh],main [data-zh]').forEach(el=>{if(!el.closest('[data-read-live]'))add(B(el.dataset.en||el.textContent,el.dataset.zh));});
document.querySelectorAll('header [data-zh-html]').forEach(el=>add(B(el.textContent,el.dataset.zhHtml.replace(/<[^>]+>/g,''))));
document.querySelectorAll('section[data-nav]').forEach(el=>add(B(el.dataset.nav,el.dataset.navZh)));
// Source rows are read as complete paragraphs, including both link and explanatory text.
document.querySelectorAll('#sources li').forEach(el=>{const zh=el.cloneNode(true);zh.querySelectorAll('[data-zh]').forEach(n=>n.textContent=n.dataset.zh);add(B(el.textContent,el.dataset.zh||zh.textContent));});
document.querySelectorAll('main .original').forEach(el=>add(el.textContent));
fixed.push(['核舟','zh']);
['天启壬戌秋日','虞山王毅叔远甫刻','初平','山人'].forEach(add);
headings.forEach((h,i)=>add(B(`${i+1}. ${h.en}`,`${i+1}. ${h.zh}`)));
['✅ Correct!','Next question ▶','Play again ↺'].forEach(t=>fixed.push([t,'en']));['✅ 答对了！','下一题 ▶','再来一轮 ↺'].forEach(t=>fixed.push([t,'zh']));
quiz.forEach(q=>{fixed.push(['❌ Not quite. Answer: '+q.options[q.answer].en,'en'],['❌ 不对，正确答案：'+q.options[q.answer].zh,'zh']);});
if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(fixed.flatMap(row=>[row,...Lab.paragraphClips(row[0],row[1]).map(part=>[part,...row.slice(1)])]));
})();
