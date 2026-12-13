(() => {
'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const L = Lab.L;
const clips = new Map();
function remember(text, lang) {
  if (text) clips.set(lang + '|' + text, [text, lang]);
}
function t(en, zh) {
  remember(en, 'en');
  remember(zh, 'zh');
  return {en, zh};
}
const put = (el, copy) => { el.textContent = L(copy); };
function add(parent, tag, copy, cls) {
  const child = document.createElement(tag);
  if (cls) child.className = cls;
  if (copy) put(child, copy);
  parent.append(child);
  return child;
}
const press = (el, state) => el.setAttribute('aria-pressed', String(state));
const silent = t('Audio unavailable. Read the words above aloud.', '暂时没有声音，试着自己读一读上面的文字。');
let speechId = 0;
function stopReading() {
  speechId++;
  Lab.stopSpeech();
  all('.audio-note').forEach(note => { note.hidden = true; });
}
function speak(btn, text) {
  stopReading();
  const id = speechId;
  const finish = ok => {
    if (id !== speechId) return;
    speechId++;
    if (ok) return;
    const note = btn.parentElement.querySelector('.audio-note');
    put(note, silent);
    note.hidden = false;
  };
  Lab.speak(text, {lang:Lab.lang, onend:finish});
  // A missing browser voice and an absent recording leave no utterance to finish.
  if (!window.speechSynthesis) Lab.whenSpoken().then(() => finish(false));
}
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const title = t('Rewrite a Sign for the Tent Areas', '改写搭帐篷的提示牌');
const std = t('Chinese, Grade 7, Book 2 · My Chinese Language Life　/　Georgia 7.T.SS.2',
 '统编语文七年级下册 · 专题学习活动《我的语文生活》　/　美国佐治亚州 7.T.SS.2');
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
  .map((en,i) => t(en, '周'+'一二三四五六日'[i]));
const short = days.map(d => t(d.en.slice(0,3),d.zh));
const zones = [t('Wall lawn','围墙边草坪'),t('Yuejin grove','跃进湖畔林下')];
const schedule = [t('Wed–Sun','周三至周日'),t('Mon–Tue','周一至周二')];
const reasons = [
 t('The notice lists the lawn by the wall for Wednesday through Sunday. Tent hours run from 07:00 to 22:00.', '周三至周日，围墙边草坪可搭帐篷。时段是早上七点到晚上十点。'),
 t('The notice lists the grove beside Yuejin Lake for Monday and Tuesday. Tent hours run from 07:00 to 22:00.', '周一、周二，跃进湖畔林下可搭帐篷。时段是早上七点到晚上十点。')
];
const pause = t('Ⅱ Pause','Ⅱ 暂停'), play = t('▶ Play','▶ 播放');
const zoneFor = day => day < 2 ? 1 : 0;
let day = 1, angle = 1, playing = !motion.matches, onScreen = true, timer, lastZone;
const weeks = ['#week','#trial'].map(id => days.map((name,i) => {
  const b = add($(id),'button',short[i]);
  b.onclick = () => { setPlaying(false); selectDay(i); };
  return b;
}));
function tickLater() {
  clearTimeout(timer);
  const running = playing && onScreen && !document.hidden;
  $('.landscape').classList.toggle('still',!running);
  if (running) timer = setTimeout(() => selectDay((day + 1) % 7), 2700);
}
function setPlaying(value) {
  playing = value;
  put($('#play'),playing ? pause : play);
  $('.now').setAttribute('aria-live', playing ? 'off' : 'polite');
  $('#match').setAttribute('aria-live', playing ? 'off' : 'polite');
  tickLater();
}
function selectDay(i) {
  angle += (i-day+10)%7-3;
  day = i;
  const zone = zoneFor(day);
  weeks.forEach(group => group.forEach((b,j) => press(b,j === day)));
  $('#needle').style.transform = 'rotate(' + angle*360/7 + 'deg)';
  put($('#when'), days[day]);
  put($('#where'), zones[zone]);
  put($('#why'),reasons[zone]);
  all('.place').forEach((el,j) => {
    el.classList.toggle('active',zone === j);
    press(el, zone === j);
  });
  const traveller = $('#traveller'), tent = $('#tent');
  const end = 'translateX('+(zone ? 675 : 225)+'px)';
  if (lastZone !== zone) {
    const start = getComputedStyle(traveller).transform;
    traveller.getAnimations?.().forEach(a => a.cancel());
    tent.getAnimations?.().forEach(a => a.cancel());
    traveller.style.transform = end;
    if (lastZone != null && !motion.matches && traveller.animate) {
      const timing = {duration:850,easing:'ease-in-out'};
      traveller.animate([{transform:start},{transform:start,offset:.24},
        {transform:'translate(450px,-62px)',offset:.5},{transform:end,offset:.76},{transform:end}],timing);
      tent.style.transformOrigin = '0px 377px';
      tent.animate([{transform:'scale(1)'},{transform:'scale(.58,.17)',offset:.24},
        {transform:'scale(.58,.17)',offset:.76},{transform:'scale(1)'}],timing);
    }
  }
  lastZone = zone;
  renderTrial();
  tickLater();
}
function restart(run) {
  lastZone = null;
  angle = 1;
  day = 1;
  setPlaying(run);
  selectDay(1);
}
all('.place').forEach((el,i) => el.onclick = () => {
  setPlaying(false);
  // Tap the same sign again to step through its available days.
  const next = i ? (day === 1 ? 0 : 1) : (day >= 2 && day < 6 ? day + 1 : 2);
  selectDay(next);
});
$('#play').onclick = () => setPlaying(!playing);
$('#replay').onclick = () => restart(true);
$('#reset').onclick = () => restart(false);
motion.addEventListener('change',() => { if (motion.matches) restart(false); });
document.addEventListener('visibilitychange',tickLater);

// A copy retains the Chinese characters and full-width punctuation in both modes.
const originals = ['开放时间，周三至周日7：00—22：00','开放时间为周一至周二7：00—22：00'];
const gloss = [
 t('Lawn beside the wall, right of East Gate. Opening hours, Wednesday through Sunday, 07:00–22:00.', '东大门右侧靠围墙区块草坪'),
 t('Under the trees along Yuejin Lake, right of East Gate. Opening hours are Monday through Tuesday, 07:00–22:00.', '东大门右侧靠跃进湖一线林下空间')
];
const copy = t('Copy to fieldbook','摘录到手账');
const byline = t('Hunan Martyrs Park, Changsha · Huaihua Bureau of Urban Management and Law Enforcement · July 28, 2023 · Source A','长沙湖南烈士公园 · 怀化市城市管理和综合执法局 · 2023 年 7 月 28 日 · 资料 A');
const blank = t('Space for the place, date and source','地点、日期、出处待记');
const same = t('Every character and mark matches the excerpt.','字和标点都与摘录相同。');
const empty = t('Keep the punctuation too.','抄写时也保留标点。');
const checkMark = t('Start with the first difference below.','从下方标出的位置开始核对。');
const space = t('space', '空格'), lineBreak = t('line break', '换行');
const fields = originals.map((text,i) => {
  remember(text,'zh');
  const entry = add($('#fragments'),'div',null,'excerpt');
  const heading = add(entry,'h4');
  const location = add(entry,'p',gloss[i].zh,'meta');
  location.lang = 'zh-CN';
  add(entry,'blockquote',text).lang = 'zh-CN';
  const note = add(entry,'p',null,'meta');
  const b = add(entry,'button');
  const label = add($('#copies'),'label');
  const input = add($('#copies'),'textarea');
  input.lang = 'zh-CN';
  input.rows = 2;
  input.maxLength = 80;
  input.id = label.htmlFor = 'copy-'+i;
  input.spellcheck = false;
  const status = add($('#copies'),'p',null,'meta');
  status.id = 'status-'+i;
  status.setAttribute('role','status');
  label.id = 'place-'+i;
  input.setAttribute('aria-labelledby',label.id);
  const diff = add($('#copies'),'p',null,'meta');
  diff.setAttribute('data-read-live','');
  diff.id = 'difference-'+i;
  diff.setAttribute('aria-live','polite');
  input.setAttribute('aria-describedby',status.id+' '+diff.id);
  const refresh = () => {
    put(heading,zones[i]); put(label,zones[i]); put(b,copy);
    b.setAttribute('aria-label',L(copy)+' · '+L(zones[i]));
    note.hidden = Lab.lang === 'zh';
    if (!note.hidden) put(note,gloss[i]);
    const value = input.value;
    put(status,!value ? empty : value === text ? same : checkMark);
    diff.hidden = !value || value === text;
    diff.textContent = '';
    if (!diff.hidden) {
      let k=0;
      while (k < text.length && text[k] === value[k]) k++;
      const chars = Array.from(value);
      const mark = ch => ch === ' ' ? L(space) : ch === '\n' ? L(lineBreak) : ch;
      diff.textContent = Lab.lang === 'zh'
       ? '第 '+(k+1)+' 个字符 · 原文 '+(text[k] || '已结束')+' / 手账 '+(mark(chars[k]) || '已结束')
       : 'Character '+(k+1)+' · Source '+(text[k] || 'ends')+' / Copy '+(mark(chars[k]) || 'ends');
    }
    put($('#byline'),fields.some(f => f.input.value) ? byline : blank);
  };
  b.onclick = () => { input.value = text; refresh(); input.focus(); };
  input.oninput = refresh;
  return {input,refresh};
});
$('#clear-copy').onclick = () => fields.forEach(f => { f.input.value=''; f.refresh(); });

// Each row stores the index of its printed day strip. A missing strip makes no claim.
const readings = [
 t('“I can put my tent on the lawn Wednesday through Sunday. I can’t find the grove days.”','“周三到周日能在草坪搭帐篷。树下是哪几天，牌上没写。”'),
 t('“It looks like I can pitch a tent in either place from Wednesday through Sunday.”','“看起来周三到周日，两边都能搭帐篷。”'),
 t('“Wednesday through Sunday in the grove. I still need the days for the lawn.”','“周三到周日去树下搭帐篷。草坪能搭的日子还得查。”'),
 t('“We can pitch a tent by the lake on Monday and Tuesday. From Wednesday through Sunday, we use the lawn. We pack up by ten at night.”','“周一、周二在湖边树下搭。周三到周日去围墙边的草坪。晚上十点前收好。”'),
 t('“We can pitch a tent on the lawn on Monday and Tuesday. The other five days, we use the grove.”','“周一、周二去围墙边的草坪，剩下五天去湖边树下搭。”')
];
const effects = [
 t('The strip sits beside the lawn name. Its five days match the source. The grove still needs its two days.', '时间紧挨着草坪，五天都与原文相符。林下那一行还缺两天。'),
 t('A shared heading can make both places look open for tents on the same five days. The notice lists those days for the lawn only.', '标题在两行上方，容易让人以为两处都在这五天开放搭帐篷。按公告，这五天只能在围墙边草坪搭帐篷。'),
 t('The grove now appears to get five days. The source gives it Monday and Tuesday. The lawn has no dates.', '这五天看起来归了林下。原文写的是周一、周二。草坪那行却没了日期。'),
 t('Two separate lines keep all seven days with their places. Slide the five-day strip to compare the reverse arrangement.', '分成两行，七天各有去处，都与公告相符。再移动五天的纸条，看看对调后的效果。'),
 t('The two schedules have traded places. Slide the five-day strip back to the lawn.', '两处的时段对调了。把五天的纸条移回草坪那行试试。')
];
const split = t('Add both schedules','分两行，补全日期');
const unpair = t('Remove Mon–Tue','取下“周一至周二”');
const positions = [t('Lawn line','草坪行'),t('Shared heading','共用标题'),t('Grove line','林下行')];
const destinations = [zones[0],zones[1],t('either place','两处都行'),t('no spot for this day','当天没有标明可去的地点')];
// Keep the second strip in reserve while the first is in the heading.
let position = 1, paired = false;
const parked = t('The heading makes the dates look as if they apply to both places. Move the strip to either line to show Mon–Tue.',
 '标题上的时间看起来适用于两处。把纸条移到任意一行，就会显示“周一至周二”。');
const signPairs = zones.map(z => schedule.map(s => t(z.en+' · '+s.en,z.zh+' · '+s.zh)));
function strips() {
  if (position === 1) return [0,0];
  const other = paired ? 1 : null;
  return position === 0 ? [0,other] : [other,0];
}
function renderTrial() {
  const actual = zoneFor(day);
  const printed = strips();
  const matches = printed.map(s => s === actual);
  const result = matches[0] ? (matches[1] ? 2 : 0) : (matches[1] ? 1 : 3);
  const msg = Lab.lang === 'zh'
    ? L(days[day])+'中午 · 读草稿 → '+L(destinations[result])+'。查公告 → '+L(zones[actual])+'。'
    : L(days[day])+' at noon · Draft → '+L(destinations[result])+'. Notice → '+L(zones[actual])+'.';
  $('#match').textContent = msg;
}
function renderSign(animate = false) {
  const holder = $('#lines');
  const oldRect = holder.querySelector('.strip.primary')?.getBoundingClientRect();
  holder.replaceChildren();
  const printed = strips();
  if (position === 1) add(holder,'p',schedule[0],'strip shared primary');
  zones.forEach((zone,i) => {
    const row = add(holder,'div');
    add(row,'p',zone);
    if (position !== 1 && printed[i] !== null) add(row,'p',schedule[printed[i]],'strip '+(printed[i] ? 'second' : 'primary'));
  });
  if (animate && oldRect && !motion.matches && holder.animate) {
    const el = holder.querySelector('.primary');
    const rect = el.getBoundingClientRect();
    el.animate([{transform:'translate('+(oldRect.x-rect.x)+'px,'+(oldRect.y-rect.y)+'px)'},{transform:'none'}],{duration:330,easing:'ease-out'});
  }
  $('#scope').value = position;
  $('#scope').setAttribute('aria-valuetext',L(positions[position]));
  all('#stops button').forEach((el,i) => press(el,i === position));
  put($('#position'),positions[position]);
  const both = paired && position !== 1;
  put($('#pair'),both ? unpair : split);
  const key = both ? (position === 0 ? 3 : 4) : position;
  put($('#voice-line'),readings[key]);
  put($('#effect'),paired && !both ? parked : effects[key]);
  const other = Lab.lang === 'en' ? 'zh' : 'en';
  const otherSign = $('#other-sign');
  otherSign.lang = $('#other-voice').lang = other === 'zh' ? 'zh-CN' : 'en';
  otherSign.replaceChildren();
  const line = text => add(otherSign,'p',text);
  if (position === 1) line(schedule[0][other]);
  zones.forEach((z,i) => {
    line(position === 1 || printed[i] == null ? z[other] : signPairs[i][printed[i]][other]);
  });
  $('#other-voice').textContent = readings[key][other];
  $('#say').onclick = e => speak(e.currentTarget,L(readings[key]));
  renderTrial();
}
function changeSign(pos, both) {
  stopReading();
  setPlaying(false);
  position = pos;
  paired = both;
  renderSign(true);
}
all('#stops button').forEach((el,i) => el.onclick = () => changeSign(i,paired));
const scope = $('#scope');
let drag;
function cancelDrag(e) {
  if (!drag || (e?.pointerId != null && e.pointerId !== drag.id)) return;
  const before = drag;
  drag = null;
  changeSign(before.position,before.paired);
  setPlaying(before.playing);
}
scope.addEventListener('pointerdown', e => {
  if (!drag && e.button === 0) drag = {id:e.pointerId,position,paired,playing};
});
window.addEventListener('pointerup', e => { if (drag?.id === e.pointerId) drag = null; },true);
window.addEventListener('pointercancel',cancelDrag,true);
window.addEventListener('blur',cancelDrag);
scope.addEventListener('lostpointercapture',cancelDrag);
scope.oninput = () => changeSign(+scope.value,paired);
$('#pair').onclick = () => changeSign(position === 1 ? 0 : position,position === 1 || !paired);
$('#undo').onclick = () => changeSign(1,false);


const scenes = [
 t('Before opening · The west lawn stretches under a pink sky. An empty lawn alone tells us little about access.', '开放前 · 晚霞下，西区大草坪一片开阔。光看草坪上没人，还判断不了能不能进。'),
 t('After opening · Look between the trunks for people walking. The caption tells us the lawn had opened. Read the notice for instructions during mowing.', '开放后 · 树干之间有人走过。图注交代了开放前后。剪草时该怎么走，还要读提示。')
];
const unavailable = t('Photo unavailable. The caption and source link are below.','照片暂时无法显示，可读下方图注和原文。');
const images = all('.photos img');
const fallback = add($('.photos'),'p');
let photo = 0;
function showPhoto(index) {
  photo = index;
  images.forEach((img,i) => { img.hidden = index !== i || !!img.dataset.failed; });
  all('#flip button').forEach((b,i) => press(b,i === index));
  fallback.hidden = !images[index].dataset.failed;
  put(fallback,unavailable);
  put($('#scene'),scenes[index]);
}
images.forEach((img,i) => {
  img.onerror = () => { img.dataset.failed = '1'; showPhoto(photo); };
  if (img.complete && !img.naturalWidth) img.onerror();
  all('#flip button')[i].onclick = () => showPhoto(i);
});
const sample = [
 t('During lawn maintenance','草坪养护期间'),
 t('Please keep clear of the work area and follow staff directions.','请避开作业区，听从工作人员引导。')
];
const advice = [
 t('Try a verb someone can act on, like “follow.”','试试“避开”“听从”这样能照着做的动词。'),
 t('Read the two lines together. Check for a time, a request to keep clear and staff guidance.', '连读两行。核对作业时间、避让提醒和听从引导这三点。'),
 t('The Guangzhou excerpt gives no tent days. Check any weekdays or tent rules against this park’s own words.', '广州这段提示没写哪天能搭帐篷。若写了星期或帐篷规则，请核对本园原文。'),
 t('Add the other line so the reader gets both the situation and the action.', '再补一行，让游客知道什么时候、怎么做。')
];
t(sample.map(line => line.en).join(' '),sample.map(line => line.zh).join(' '));
const inputs = [$('#work'),$('#action')];
const drafts = {en:['',''],zh:['','']};
function preview() {
  const lines = inputs.map(el => el.value.trim().replace(/\s*\n\s*/g,Lab.lang === 'zh' ? '' : ' '));
  const joined = lines.join(' ');
  const hasBoth = lines.every(Boolean);
  const carry = /帐篷|星期|周[一二三四五六日天末]|工作日|\b(tents?|camping|mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:rs|rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?|weekend|weekday)s?\b/i.test(joined);
  const filled = lines.some(Boolean);
  put($('#hint'),advice[carry ? 2 : hasBoth ? 1 : filled ? 3 : 0]);
  $('#first-line').textContent = lines[0];
  $('#second-line').textContent = lines[1];
  $('.preview').hidden = !filled;
  $('#listen').onclick = e => speak(e.currentTarget,joined);
}
function fillDraft(lines) {
  stopReading();
  inputs.forEach((el,i) => { el.value = lines[i]; });
  drafts[Lab.lang] = lines;
  preview();
}
inputs.forEach(el => el.oninput = () => {
  stopReading();
  drafts[Lab.lang] = inputs.map(field => field.value);
  preview();
});
$('#model').onclick = () => fillDraft(sample.map(L));
$('#clear').onclick = () => fillDraft(['','']);
$('#hear-friend').onclick = e => speak(e.currentTarget,$('#friend').dataset[Lab.lang]);

const question = (q,options,explain) => ({q,options,explain,answer:0});
const quiz = [
 question(t('Which copy keeps every mark in the published grove phrase?','哪一项原样抄录了林下时段？'),
  [t('开放时间为周一至周二7：00—22：00 · Opening hours are Mon–Tue, 07:00–22:00.','开放时间为周一至周二7：00—22：00'),
   t('开放时间，周一至周二7：00—22：00 · Opening hours, Mon–Tue, 07:00–22:00.','开放时间，周一至周二7：00—22：00'),
   t('开放时间为周一至周二7：00—20：00 · Opening hours are Mon–Tue, 07:00–20:00.','开放时间为周一至周二7：00—20：00')],
  t('The grove phrase uses 为 (“is”) and ends at 22:00. The comma belongs to the lawn excerpt.', '林下原文用了“为”，结束时间是 22：00。逗号出现在草坪那段。')),
 question(t('Which record helps another reader find the same notice?','哪条记录便于别人查回同一份公告？'),
  [t('Park name, publisher, publication date and link','公园名、发布单位、发布日期和链接'),t('Park name and the day I read it','公园名和我阅读的日期'),t('A photo with my own caption','照片和我自己写的图注')],
  t('The July 28, 2023 repost identifies a specific text. The day you read it may differ.','2023 年 7 月 28 日是转载日期，能帮人定位这篇文字。阅读日期可能不同。')),
 question(t('A visitor wants to rest on Sunshine Lawn at noon. What did the 2023 notice allow?','按 2023 年公告，中午在阳光大草坪能做什么？'),
  [t('Sit down without pitching a tent','坐下歇脚，不搭帐篷'),t('Pitch a tent until 22:00','搭帐篷到晚上十点'),t('Pitch a tent on weekends','周末搭帐篷')],
  t('The notice separately listed Sunshine Lawn as a rest area with a tent ban.','公告把阳光大草坪单列在禁帐篷的休憩区里。')),
 question(t('In the 2023 schedule, where could someone pitch a tent at noon on Tuesday?','按 2023 年时段表，周二中午可在哪里搭帐篷？'),
  [t('Under the trees by Yuejin Lake','跃进湖畔林下'),t('On the lawn by the wall','围墙边草坪'),t('On Sunshine Lawn','阳光大草坪')],
  t('“Monday through Tuesday” includes Tuesday. The lawn by the wall starts on Wednesday.','“周一至周二”包括周二。围墙边草坪要到周三才轮到。')),
 question(t('Why might a reader apply “Wed–Sun” to both places?','读者为什么可能把“周三至周日”理解成两处的共同条件？'),
  [t('It stands above both names like a heading.','它像标题一样，排在两个地名上方。'),t('The grove name is longer.','林下的地名比较长。'),t('The two places share a gate.','两地都靠近同一座门。')],
  t('A heading often covers everything below. Its position gives a clue to the modifier’s scope.','标题往往管到下面各行。位置会提示修饰语的范围。')),
 question(t('Which layout helps a passing visitor find a tent area quickly?','哪种排法方便路过的人迅速找到搭帐篷的地点？'),
  [t('Put each place beside its own days.','一行一处，地名紧挨着对应的星期。'),t('List days at the top and places at the bottom without a key.','上面列星期，下面列地点，不标对应关系。'),t('List only the daily hours.','只写每天的开放钟点。')],
  t('Each line gives one place and the days tents are allowed there.','读一行就能查到一处地点和对应的星期。')),
 question(t('Which spoken version keeps the overnight rule?','哪句口头说明保留了对留宿的限制？'),
  [t('“Pack up by ten tonight. We can’t leave the tent here overnight.”','“晚上十点前得收好，帐篷不能在这儿过夜。”'),t('“As long as we arrive by ten, we can sleep here.”','“十点前到，就能在这儿过夜。”'),t('“Ten is just a suggested time.”','“十点只是建议时间。”')],
  t('The area closed at 22:00. The notice also banned keeping tents there overnight.','晚上十点是结束时间。公告还明说禁止帐篷过夜。')),
 question(t('Which spoken reminder fits the Guangzhou maintenance notice?','哪句口头提醒符合广州的养护提示？'),
  [t('“They’re watering. Let’s go around and follow the staff’s directions.”','“那边在淋水，咱们绕开，听工作人员指引。”'),t('“It’s Monday. Let’s move the tent to the grove.”','“周一了，咱们把帐篷搬到林下。”'),t('“They’re mowing, so the whole park is closed.”','“在剪草，整个公园都关了。”')],
  t('The notice asks visitors to keep clear during work and follow directions. It says nothing about closing the park.','提示要求作业期间避让并听从引导。它没有说全园关闭。'))
];
// These words are specific to the notices and absent from the shared dictionary.
// Keep the same pinyin switch and leave the source text available for copying.
function annotateTerms() {
  if (Lab.lang !== 'zh') return;
  const terms = {'休憩':'xiū qì','避让':'bì ràng','留宿':'liú sù','施肥':'shī féi','复述':'fù shù'};
  for (const el of all('main p[data-zh],main h3[data-zh],#guangzhou .album ~ blockquote')) {
    const original = el.dataset.zh || el.textContent;
    const parts = original.split(/(休憩|避让|留宿|施肥|复述)/);
    if (parts.length === 1 || el.querySelector('ruby')) continue;
    el.replaceChildren();
    for (const part of parts) {
      if (terms[part]) add(add(el,'ruby',part,'park-py'),'rt',terms[part]);
      else el.append(part);
    }
  }
}
Lab.ready(() => {
  // Collect plain text before ruby annotations and use the shared reader for the quiz.
  all('main [data-zh]').forEach(el => {
    const en = el.dataset.en ?? el.textContent;
    el.dataset.en = en;
    t(en,el.dataset.zh);
    if (el.matches('button,a,label,summary,strong,span')) el.setAttribute('data-read-label','');
  });
  all('main :is(p,blockquote)[lang]').forEach(el => remember(el.textContent,el.lang.slice(0,2)));
  all('main img').forEach(el => { el.dataset.altEn = el.alt; t(el.alt,el.dataset.altZh); });
  all('[data-zh-placeholder]').forEach(el => t(el.dataset.enPh ?? el.placeholder, el.dataset.zhPlaceholder));
  all('[data-nav]').forEach(el => t(el.dataset.nav,el.dataset.navZh));
  if (!Lab.topic && $('.crumb')) {
    const part = add($('.crumb'),'span','/ ','t');
    add(part,'span',title).dataset.zh = title.zh;
  }
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .explain').setAttribute('aria-live','polite');
  $('#quiz .qtext').tabIndex = -1;
  $('#quiz').addEventListener('click',e => {
    if (!e.detail && e.target.closest('.qnext')) $('#quiz .qtext').focus();
    if (!e.detail && e.target.closest('.opt')) $('#quiz .qnext').focus();
  });
  Lab.onLang(() => {
    cancelDrag();
    if (!Lab.topic) {
      document.title = L(title) + ' · ' + (Lab.lang === 'zh' ? '天才课堂' : 'Genius Classroom');
      if ($('.crumb .t span')) put($('.crumb .t span'),title);
    }
    put($('.lab-footer>p'),std);
    all('main img').forEach(img => { img.alt = img.dataset[Lab.lang === 'zh' ? 'altZh' : 'altEn']; });
    weeks.forEach(group => group.forEach((el,i) => {
      put(el,short[i]); el.setAttribute('aria-label',L(days[i]));
    }));
    setPlaying(playing);
    selectDay(day);
    fields.forEach(f => f.refresh());
    renderSign();
    showPhoto(photo);
    fillDraft(drafts[Lab.lang]);
    annotateTerms();
  });
  t('Correct!','答对了！');
  t('Next question','下一题');
  t('Play again','再来一轮');
  quiz.forEach(q => {
    const answer = q.options[q.answer];
    t('Not quite. Answer: '+answer.en,'不对，正确答案：'+answer.zh);
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool([...clips.values()]);
  } else {
    Lab.readAll(() => [...clips.values()].filter(row => row[1] === Lab.lang)
      .concat(Lab.blockTexts($('main'))));
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting && entry.intersectionRatio >= .15;
      tickLater();
    },{threshold:.15}).observe($('.exhibit'));
  }
});
})();
