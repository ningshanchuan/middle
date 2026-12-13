(() => {
'use strict';
const {$, $$, L} = Lab;
const phrases = [];
function t(en, zh) {
  const pair = {en, zh};
  phrases.push(pair);
  return pair;
}
const cues = [
  [t('Inside the crop','只见一角'),t('Small red rectangles fit together like tiles. This crop hides most of the landscape.','红色小方块紧密相连，像拼花砖。裁剪后，大部分地貌都留在了框外。')],
  [t('Beyond the white edge','越过白框'),t('A red strip bends away from the patch. Follow it toward the upper left.','沿着红色斑块往左上方看。它渐渐收成一条弯曲的细带。')],
  [t('Ridges come into view','山脊渐渐显露'),t('Long pale ridges cross the view. The crop hid most of their length.','浅色山脊横贯画面。只看局部，很难看出这些纹路延伸了多远。')],
  [t('Full satellite image of Kashgar','喀什卫星影像全图'),t('The red strip winds between ridges. Even the full frame gives no date or tree species.','红带在山脊之间蜿蜒。即使看全图，也读不出日期，认不出树种。')]
];
const clues = [
  [t('The red blocks form a feather shape. A thin line trails off to the upper left.','红色方块连成羽毛状。一道细线向左上方延伸。'),
   t('NASA identifies irrigated farmland here. Farmers bring water to the fields to help crops grow.','在这幅图上，灌溉农田呈红色。人们把水引到田里，供作物生长。'),
   t('The red alone cannot tell us which plants grow here or what color they are.','单凭图中的红色，无法确定作物种类或它本来的颜色。')],
  [t('Fine branching grooves run across a pale band.','浅色条带上，细密的沟纹像树枝一样散开。'),
   t('NASA calls this southern ridge the Kashi Fold. A fold forms when layers of rock bend.','原图注称南面这道山脊为喀什褶皱。岩层弯曲，就形成褶皱。'),
   t('One image cannot measure how fast the ridge is rising.','只有一个时刻的影像，测不出山脊抬升的速度。')],
  [t('A broad gray ribbon curves between patches of red.','一条宽宽的灰带在红色斑块间弯过。'),
   t('The caption identifies the Kezilesu River. Its name means “red river.”','图注指出，这是克孜勒苏河。它的名字意为“红河”。'),
   t('Neither the name nor the gray pixels tell us the water’s color today.','河名和图上的灰色都不能告诉我们今天的水色。')]
];
const events = [
  [t('1999 · Photographed','1999年 · 拍摄'),t('Find “Taken on” in the Commons summary. The camera recorded Terra leaving California on December 18.','在文件摘要中找“拍摄于”（Taken on）。12月18日，Terra 卫星从加利福尼亚州升空。相机记录了这一刻。')],
  [t('2020 · Uploaded to Commons','2020年 · 上传到维基共享资源'),t('On December 14, someone copied the photo from Flickr to Commons. File history records that transfer. The rocket had flown almost 21 years earlier.','文件历史显示，12月14日有人从 Flickr 转存了照片。这是照片传到维基共享资源的日期。火箭早在近21年前就升空了。')],
  [t('2014 · Acquired by ASTER','2014年 · ASTER 采集'),t('NASA uses “acquired” for July 23. That is when the instrument on Terra recorded the scene near Kashgar.','NASA 原文在7月23日前用了 acquired（采集）。这一天，卫星仪器记录了喀什一带的地表。')],
  [t('2017 · Published by NASA','2017年 · NASA 发表'),t('NASA featured the image on January 14. This date belongs to the article. The page gives no exact file upload time.','网页将这幅影像选为1月14日的“每日一图”。这是文章发表日期。仅凭这条记录，无法确定文件上传的具体时间。')]
];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const slider = $('#pull');
const scope = $('.scope');
const playLabels = [t('↻ Replay','↻ 重播'),t('Ⅱ Pause','Ⅱ 暂停'),t('Step','分步看')];
let frame = 0, lastCue = -1, drag = null, currentWidth = 16;
let point = 0, eventIndex = 1, post = 0;
const drafts = [[false,false,false],[false,false,false]];
function put(id, pair) { $(id).textContent = L(pair); }
function press(selector, key, active) {
  $$(selector).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset[key] === active)));
}
// The shared square starts at (44%,38%) and spans 16% of each source axis.
// Interpolate both margins in source pixels so the white outline never drifts.
function view(value) {
  const width = Math.min(100,Math.max(16,value));
  currentWidth = width;
  const zoom = 100 / width;
  const hidden = (100 - width) / 84;
  const x = 44 * hidden * zoom, y = 38 * hidden * zoom;
  const percent = Math.round(width);
  if (slider.value !== String(percent)) slider.value = percent;
  const display = percent + '% · ' + Math.round(width*40) + (Lab.lang==='zh'?' 像素':' px');
  if ($('#width').textContent !== display) $('#width').textContent = display;
  slider.setAttribute('aria-valuetext',display);
  $('#earth').style.transform = 'translate(-'+x+'%,-'+y+'%) scale('+zoom+')';
  Object.assign($('#outline').style, {
    left:(44*zoom-x)+'%', top:(38*zoom-y)+'%', width:16*zoom+'%', height:16*zoom+'%'
  });
  $('#near').setAttribute('aria-pressed',width===16);
  $('#far').setAttribute('aria-pressed',width===100);
  const k = width === 100 ? 3 : percent >= 54 ? 2 : percent >= 28 ? 1 : 0;
  if (lastCue !== k) {
    lastCue = k;
    put('#cue', cues[k][0]);
    put('#change', cues[k][1]);
  }
}
function playLabel() { put('#replay',playLabels[reduce.matches ? 2 : frame ? 1 : 0]); }
function stop() {
  if (!frame) return;
  cancelAnimationFrame(frame);
  frame = 0;
  playLabel();
}
function jump(width) { stop(); view(width); }
function replay() {
  if (reduce.matches) {
    jump([36,64,100].find(step => step > +slider.value) || 16);
    return;
  }
  jump(16);
  let start;
  function tick(now) {
    if (start === undefined) start = now;
    const f = Math.min(1,Math.max(0,(now-start-500)/3700));
    if (f > 0) view(16*Math.pow(6.25, f*f*(3-2*f)));
    if (f < 1) frame = requestAnimationFrame(tick);
    else { frame = 0; playLabel(); }
  }
  frame = requestAnimationFrame(tick);
  playLabel();
}
$('#near').onclick = $('#reset').onclick = () => jump(16);
$('#far').onclick = () => jump(100);
$('#replay').onclick = () => frame ? stop() : replay();
// A native range can keep firing input after Escape until the pointer is released.
let cancelledValue = null;
slider.oninput = () => jump(cancelledValue ?? +slider.value);
slider.onkeydown = () => { cancelledValue = null; };
window.addEventListener('pointerup',() => { cancelledValue = null; });

// Pan anywhere on the photograph. Keep native range input for keyboard and assistive tech.
function finishDrag(cancel) {
  if (!drag) return;
  const {start,target,id} = drag;
  drag = null;
  if (target.hasPointerCapture?.(id)) target.releasePointerCapture(id);
  if (cancel) {
    if (target === slider) cancelledValue = Math.round(start);
    jump(start);
  }
}
for (const target of [scope,slider]) {
  target.addEventListener('pointerdown', e => {
    if (drag || !e.isPrimary || e.button !== 0) return;
    stop();
    cancelledValue = null;
    drag = {start:currentWidth,x:e.clientX,target,id:e.pointerId};
    if (target.setPointerCapture && e.isTrusted) target.setPointerCapture(e.pointerId);
    if (target === scope) e.preventDefault();
  });
  target.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId || drag.target !== scope) return;
    const delta = (e.clientX-drag.x)/scope.clientWidth;
    view(Math.round(drag.start + 120*delta));
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    target.addEventListener(type,e => {
      if (drag && drag.id === e.pointerId) finishDrag(type !== 'pointerup');
    });
  }
}
window.addEventListener('keydown',e => {
  if (e.key === 'Escape' && drag) finishDrag(true);
});
window.addEventListener('blur',() => finishDrag(true));
reduce.addEventListener('change',() => { stop(); playLabel(); });
function markers(show) {
  $('.map').classList.toggle('bare',!show);
  $('#labels').setAttribute('aria-pressed',String(show));
}
$('#labels').onclick = () => markers($('.map').classList.contains('bare'));
function inspect(){
  $$('.pointers g').forEach((g,i) => g.classList.toggle('active',i===point));
  press('[data-point]','point',point);
  ['#see','#says','#limit'].forEach((id,i) => put(id,clues[point][i]));
}
function dateNote() {
  $('#launch').hidden = eventIndex >= 2;
  $('#satellite').hidden = eventIndex < 2;
  press('[data-date]','date',eventIndex);
  put('#action',events[eventIndex][0]);
  put('#proof',events[eventIndex][1]);
}
$$('[data-point]').forEach(b => b.onclick = () => { point = +b.dataset.point; markers(true); inspect(); });
$$('[data-date]').forEach(b => b.onclick = () => { eventIndex = +b.dataset.date; dateNote(); });

const originals = [
  t('Fictional A · “Every maple in Kashgar turned red today!”','虚构配文甲　“今天，喀什的枫叶全红了！”'),
  t('Fictional B · “Red roofs covered Kashgar in 2017.”','虚构配文乙　“2017年，喀什铺满了红色屋顶。”')
];
const draft = [
  [t('This is Kashgar today.','这是今天的喀什。'),t('The red patches are maple leaves.','红色斑块是枫叶。'),t('Every maple has turned red.','所有枫叶都红了。')],
  [t('This shows Kashgar in 2017.','这是2017年的喀什。'),t('The red patches are roofs.','红色斑块是屋顶。'),t('They cover the entire city.','全城到处都是红屋顶。')]
];
const fixes = [
  t('On July 23, 2014, ASTER recorded this view near Kashgar, China.','2014年7月23日，ASTER 记录了中国喀什一带的景象。'),
  t('In the full image, the red blocks form a feather shape. NASA’s caption identifies irrigated farmland. The fields appear red in this false-color image.','在全图中，红色方块连成羽毛状。NASA 图注指出，这里有灌溉农田。农田在这幅伪彩色影像中呈红色。')
];
const limits = [
  t('The image alone cannot identify tree species or show today’s leaf colors.','单凭这幅影像，无法辨认树种，也无法判断今天的叶色。'),
  t('This crop cannot establish roof colors across the city.','这张局部图无法说明全城屋顶的颜色。')
];
const reasons = [
  t('Use the date of the scene','改用影像采集日期'),
  t('Describe the shape and cite NASA','写出形状，注明解释的出处'),
  t('State what still needs evidence','写出还不能确定的事')
];
const hints = [
  [t('“Today” can change with each repost.','每次转发，“今天”指的日期都可能变。'),t('Red pixels cannot identify maples.','红色像素不足以辨认枫树。'),t('“Every” goes far beyond one small crop.','只看一小块，就说“全”，范围太大了。')],
  [t('2017 dates the article.','2017年是文章发表的年份。'),t('A rectangle alone cannot identify a roof.','仅凭长方形，认不出屋顶。'),t('This crop shows only a small part of Kashgar, so it cannot tell us the color of roofs across the city.','这张局部图只显示喀什的一小块区域，无法据此判断全城屋顶的颜色。')]
];
const byline = [
  t('Kashgar, China · NASA Earth Observatory · Published January 14, 2017','《喀什，中国》· NASA 地球观测站 · 2017年1月14日发表'),
  t('Terra / ASTER · Image by Jesse Allen · Caption by Kathryn Hansen','Terra 卫星 / ASTER · 制图：杰西·艾伦 · 图注：凯瑟琳·汉森'),
  t('Find the crop in the 4000 × 4000 JPEG. Start 1760 pixels from the left and 1520 from the top. Take a 640 × 640 square.','在4000 × 4000原图中找回局部。起点距左边1760像素，距上边1520像素。向右下方截取640 × 640的正方形。')
];
const states = [
  t('Fictional draft · Unverified','虚构草稿 · 待核实'),
  t('Draft · Still editing','草稿 · 修改中'),
  t('Correction ready','更正卡已完成')
];
const guidance = [
  t('Replace all three lines to save. Dashed lines still contain fictional claims.','替换三行后即可下载。虚线标出的句子还含有虚构说法。'),
  t('The file includes both languages and the source link. Nothing is posted online.','文本文件含中英两版和原文链接。不会在网上发布。'),
  t('Download requested. Look for the text file in your downloads.','已请求下载。可在下载列表中查找文本文件。')
];
const why = [
  t('Correction · We withdraw the claim about today’s maples. The colors represent satellite measurements from 2014.','更正　撤回“今天枫叶全红”的说法。图中颜色表示2014年的卫星观测数据。'),
  t('Correction · We withdraw the claim about red roofs. We also confused publication with capture.','更正　撤回“红色屋顶”的说法。原配文还把发表年份当成了采集年份。')
];
const rows = reasons.map((_,i) => {
  const b = document.createElement('button');
  b.innerHTML = '<span></span><small></small>';
  b.onclick = () => { drafts[post][i] = !drafts[post][i]; edit(); };
  $('#edits').append(b);
  return b;
});
function edit() {
  const edits = drafts[post];
  const n = edits.filter(Boolean).length;
  const ready = n === 3;
  press('[data-post]','post',post);
  put('#before',originals[post]);
  put('#state',states[ready?2:n?1:0]);
  $('#count').textContent = n+' / 3';
  const copy = $('#copy');
  copy.replaceChildren();
  rows.forEach((b,i) => {
    b.setAttribute('aria-pressed',edits[i]);
    b.firstChild.textContent = L(reasons[i]);
    const line = edits[i] ? fixes[i] || limits[post] : draft[post][i];
    b.lastChild.textContent = L(edits[i] ? line : hints[post][i]);
    const p = document.createElement('p');
    p.classList.toggle('pending',!edits[i]);
    p.textContent = L(line);
    copy.append(p);
  });
  if (ready) {
    const correction = document.createElement('p');
    correction.textContent = L(why[post]);
    copy.append(correction);
  }
  byline.forEach((line,i) => put('#line'+(i+1),line));
  $('#save').disabled = !ready;
  put('#help',guidance[+ready]);
}
$$('[data-post]').forEach(b => b.onclick = () => {
  if (post === +b.dataset.post) return;
  post = +b.dataset.post;
  edit();
});
$('#sample').onclick = () => { drafts[post].fill(true); edit(); };
$('#undo').onclick = () => { drafts[post].fill(false); edit(); };
$('#save').onclick = () => {
  if (!drafts[post].every(Boolean)) return;
  const lines = [why[post],...fixes,limits[post],...byline];
  const text = ['zh','en'].map(lang => lines.map(line => line[lang]).join('\r\n')).join('\r\n\r\n')
    + '\r\n\r\nNASA Earth Observatory · Kashgar, China · 89449\r\n' + $('#original').href;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));
  a.download = 'Kashgar-89449-'+(post?'B':'A')+'.txt';
  document.body.append(a); a.click(); a.remove();
  put('#help',guidance[2]);
  setTimeout(() => URL.revokeObjectURL(a.href),30000);
};
function translate() {
  $$('[data-alt-zh]').forEach(el => {
    const key = el.matches('img')?'alt':'aria-label';
    if (!el.dataset.altEn) el.dataset.altEn = el.getAttribute(key);
    el.setAttribute(key, Lab.lang==='zh'?el.dataset.altZh:el.dataset.altEn);
  });
  $$('.pin').forEach((b,i) => b.setAttribute('aria-label',L($$('#features button')[i].dataset)));
  document.title = $('h1').dataset[Lab.lang] + ' · ' + L(Lab.UI.home);
  const home = $('.lab-nav .home'), subject = $('.lab-nav .crumb a');
  if (home) home.setAttribute('aria-label',L(Lab.UI.home));
  if (subject && Lab.subject) subject.setAttribute('aria-label',L(Lab.subject));
  playLabel();
  lastCue = -1;
  view(currentWidth); inspect(); dateNote(); edit();
}
Lab.onLang(translate);
if (!reduce.matches && !location.hash) {
  const begin = () => { if (!touched && !reduce.matches) replay(); };
  let touched = false;
  for (const name of ['pointerdown','keydown','click']) {
    $('.optics').addEventListener(name,() => { touched = true; },{once:true});
  }
  if ($('#earth').complete) begin();
  else $('#earth').addEventListener('load',begin,{once:true});
}
const questions = [
  {
    q:t('Which detail can you report from the Kashgar pixels alone?','只看喀什影像的像素，能写下哪一项？'),
    options:[t('The fields grow wheat.','田里种的是小麦。'),t('Red blocks form a narrow strip.','红色方块连成一道细带。'),t('The scene dates to July 2014.','影像采集于2014年7月。')],
    answer:1, explain:t('You can point to the shape. A date needs a record. Identifying the plants takes more evidence.','形状可以直接指出。日期要查记录，作物种类还需其他证据。')
  },{
    q:t('A repost calls this a January 2017 view of Kashgar. Which detail settles the date?','转发者说影像拍于2017年1月。哪条记录能核对拍摄日期？'),
    options:[t('The feature’s publication date','NASA 文章的发表日期'),t('The day the repost appeared','这条转发出现的日期'),t('The sentence about ASTER acquiring the image on July 23, 2014','正文说 ASTER 于2014年7月23日采集影像')],
    answer:2, explain:t('“Acquired” dates the observation. The 2017 date belongs to the article.','“采集”对应观测时间。2017年是文章发表的年份。')
  },{
    q:t('A caption calls the red fields “autumn leaves.” What should you check first?','有人把红色田块写成“秋叶”。先核对什么？'),
    options:[t('How the image assigns colors to the recorded light','制图时怎样给记录到的光分配颜色'),t('How many readers shared it','有多少人转发'),t('Whether the crop looks brighter on a phone','手机上局部图是否更亮')],
    answer:0, explain:t('This image displays near-infrared light in red. Leaf color on the ground remains uncertain.','这幅图把近红外信号显示为红色。地面上叶子的实际颜色仍无法确定。')
  },{
    q:t('Which credit line preserves the two roles on NASA’s page?','哪条署名准确区分了 NASA 原文中的两项工作？'),
    options:[t('Image by Kathryn Hansen, caption by Jesse Allen','凯瑟琳·汉森制图，杰西·艾伦撰写图注'),t('Image by Jesse Allen, caption by Kathryn Hansen','杰西·艾伦制图，凯瑟琳·汉森撰写图注'),t('Image and caption by Terra','Terra 制图并撰写图注')],
    answer:1, explain:t('Allen made the image from sensor data. Hansen wrote the explanation using expert analysis.','艾伦用传感器数据制图。汉森根据专家分析撰写图注。')
  },{
    q:t('A crop shows empty seats. The full photo shows a crowd at the opposite end. What changed?','局部图里座位空着，全图另一头却坐满了人。裁剪改变了什么？'),
    options:[t('The number of people who came','实际到场的人数'),t('The moment the camera recorded','相机记录的时刻'),t('How much of the seating readers can judge','读者能看到并判断的座位范围')],
    answer:2, explain:t('The crop supports “these seats were empty.” It cannot support “the stadium was empty.”','局部图支持“这些座位空着”。不能据此写成“整个场馆空无一人”。')
  },{
    q:t('The Terra launch file history shows December 14, 2020. What happened then?','Terra 发射照片的文件历史标出2020年12月14日。当天发生了什么？'),
    options:[t('The photo reached Wikimedia Commons.','照片传到了维基共享资源。'),t('The rocket lifted off.','火箭升空。'),t('NASA first published the photo.','NASA 首次发表这张照片。')],
    answer:0, explain:t('The entry records a transfer from Flickr. The photo was taken in 1999.','这条记录说的是从 Flickr 转存文件。照片拍摄于1999年。')
  },{
    q:t('A photo shows puddles on a path. The time and cause are unknown. Which caption fits?','照片里的小路上有积水，时间和原因不明。怎样写才稳妥？'),
    options:[t('Yesterday’s storm flooded the path.','昨天暴雨淹了小路。'),t('A broken pipe may have flooded the whole park.','水管可能破裂，淹了整个公园。'),t('Water sits on the path. The date and cause are unconfirmed.','小路上有积水。拍摄日期和积水原因待核实。')],
    answer:2, explain:t('Name the visible detail. Adding “may” cannot supply evidence for a broken pipe.','先写眼前能看到的细节。加上“可能”，也没有为水管破裂提供证据。')
  },{
    q:t('Which note best helps another reader retrace a photo?','哪份笔记最方便别人重新核查图片？'),
    options:[t('The latest repost and its likes','最新转发和点赞数'),t('Source link, title, credit, labeled dates and crop location','原文链接、标题、署名、标明用途的日期和裁剪位置'),t('A screenshot of the caption without the site name','一张没有网站名称的配文截图')],
    answer:1, explain:t('Readers can reopen the record, match the same detail and check each date.','读者能重新打开原始记录，找到同一处细节，逐项核对日期。')
  }
];
Lab.quiz($('#quiz'),questions,{count:questions.length});
// Give the shared quiz a stable keyboard destination after it replaces the options.
const quiz = $('#quiz');
$('.qtext',quiz).tabIndex = -1;
$('.feedback',quiz).setAttribute('role','status');
$('.explain',quiz).setAttribute('aria-live','polite');
quiz.addEventListener('click', e => {
  if (e.target.closest('.opt')) $('.qnext',quiz).focus();
  else if (e.target.closest('.qnext')) $('.qtext',quiz).focus();
});

// Use the shared reader's language detection and punctuation cleanup for hidden states too.
// Percentages, pixel counts and the edit counter are live data.
Lab.readAll(() => {
  const labels = $$('header [data-zh],main [data-zh],.lab-nav .links [data-zh]')
    .map(el => L(el.dataset));
  const descriptions = $$('[data-alt-zh]').map(el => Lab.lang==='zh'?el.dataset.altZh:el.dataset.altEn);
  const feedback = questions.map(q => L(Lab.UI.wrong) + L(q.options[q.answer]));
  const entries = [...labels,...descriptions,...phrases.map(L),...feedback,
    L(Lab.UI.right),L(Lab.UI.nextQ),L(Lab.UI.again)];
  const sample = document.createElement('p');
  return [...new Set(entries.filter(Boolean))].flatMap(text => {
    sample.textContent = text;
    const units = Lab.readUnits?.(sample);
    return units ? units.parts.map(part => [part,units.lang]) : [[Lab.speechNorm(text),Lab.lang]];
  });
});
if (window.Lab && Lab.collectAll && Lab.registerPool) {
  Lab.registerPool(() => questions.flatMap(q => [q.q,...q.options,q.explain].map(p => [L(p),Lab.lang])));
}
})();
