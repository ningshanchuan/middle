/* ================= Animated lesson ================= */
const C = MathAnim.C;
const S = MathAnim.scene('#stage', { onDemand:true, x:[-8, 8], y:[-4.5, 4.5] });
const K = (c, t) => `\\textcolor{${c}}{${t}}`;
const F = (c, n, d) => `\\frac{${K(c, n)}}{${K(c, d)}}`;          // a coloured fraction
const fillB = 'rgba(88,196,221,.3)', fillY = 'rgba(255,209,102,.38)', fillGd = 'rgba(240,180,76,.38)', fillPk = 'rgba(246,127,179,.5)';
const st = {};
const fadeAll = (d = .5, keep = []) => S.all(S.objects.slice().filter(o => !keep.includes(o)).map(o => S.fadeOut(o, d)));
const title = o => T(o, 0, 3.75, C.white, .46);
const T = (o, x, y, col, size = .34, align = 'center') => S.text(o, x, y, {
  color:col, size:Math.max(size,14/S.k), originalSize:size, align
});
// Preserve the position on the number line when the canvas changes size.
new ResizeObserver(()=>{
  for(const item of S.objects){
    if(item.originalSize)item.size=Math.max(item.originalSize,14/S.k);
  }
  S.invalidate();
}).observe(S.el);
const show = (...obs) => S.all(obs.map(o => S.fadeIn(o, .5)));
const BY = 1.4, BH = .8, AY = 1.0, PY = -.5, PH = .8;              // dividend bar, number line, row of pieces

function axis(x0, u, n, sub){                                      // number line under the bar, whole numbers labelled
  const out = [S.line(x0, AY, x0 + n * u, AY, { color:C.grey, width:2 })];
  for (let k = 0; k <= Math.round(n * sub); k++){
    const whole = k % sub === 0, x = x0 + k * u / sub;
    out.push(S.line(x, AY - (whole ? .16 : .09), x, AY + (whole ? .16 : .09), { color:whole ? C.white : C.grey, width:whole ? 2.2 : 1.5 }));
    if (whole) out.push(T(String(k / sub), x, AY - .4, C.white, .32));
  }
  return out;
}
const dividend = (x0, u, len) => S.rect(x0, BY, len * u, BH, { color:C.blue, fill:fillB, width:3 });
const cuts = (x0, u, n, sub) => Array.from({ length:Math.round(n * sub) - 1 }, (_, k) => S.line(x0 + (k + 1) * u / sub, BY, x0 + (k + 1) * u / sub, BY + BH, { color:C.blue, width:1.3, opacity:.8 }));
const pieces = (x0, u, w, count) => Array.from({ length:count }, (_, i) => S.rect(x0 + i * w * u, PY, w * u, PH, { color:i % 2 ? C.gold : C.yellow, fill:i % 2 ? fillGd : fillY, width:2.5 }));
async function lay(ps, x0, u, w, dur = .4){                         // slide pieces in one by one and count them
  const labels = [];
  for (let i = 0; i < ps.length; i++){
    const p = ps[i]; p.x = -1.2; p.opacity = 0;
    await S.to(p, { x:0, opacity:1 }, dur);
    const l = T(String(i + 1), x0 + (i + .5) * w * u, PY + PH / 2, C.green, .42); labels.push(l); await S.pop(l, .22);
  }
  return labels;
}
async function setup(t, x0, u, len, sub, axLen = len){                          // title + bar + number line (+ cuts)
  st.title = title(t); await S.fadeIn(st.title, .4);
  st.bar = dividend(x0, u, len); st.ax = axis(x0, u, axLen, sub);
  await S.create(st.bar, .7); await S.all(st.ax.map(o => S.fadeIn(o, .4)));
}

const STEPS = [
  { en:'Lay strips of length 2 along a bar of length 6. Three fit. Six divided by two equals three.',
    zh:'沿着长 6 的蓝条摆长 2 的黄条。正好摆下 3 段。6 除以 2 等于 3。',
    run: async S => {
      const x0 = -4.8, u = 1.6;
      await setup({ en:'How many 2s fit in 6?', zh:'6 里面有几个 2?' }, x0, u, 6, 1);
      st.ps = pieces(x0, u, 2, 3); st.cnt = await lay(st.ps, x0, u, 2, .5);
      st.eq = S.tex(`${K(C.blue, '6')} \\div ${K(C.yellow, '2')} = ${K(C.green, '3')}`, 0, -2.3, { size:46 }); await S.fadeIn(st.eq, .6);
      st.note = T({ en:'3 pieces of size 2 fit in 6', zh:'6 里面能放下 3 个 2' }, 0, -3.5, C.grey, .38); await S.fadeIn(st.note, .5);
    } },
  { en:'Each whole holds two halves. Four wholes hold eight halves. Dividing four by a half gives eight.',
    zh:'每个整体里有两个二分之一。四个整体里有八个二分之一。4 除以二分之一等于 8。',
    run: async S => {
      await fadeAll(.5);
      const x0 = -5.2, u = 2.6;
      await setup({ en:'How many halves fit in 4?', zh:'4 里面有几个 ½?' }, x0, u, 4, 2);
      st.ps = pieces(x0, u, .5, 8); st.cnt = await lay(st.ps, x0, u, .5, .28);
      st.eq = S.tex(`${K(C.blue, '4')} \\div ${K(C.yellow, '\\tfrac{1}{2}')} = ${K(C.green, '8')}`, 0, -2.3, { size:46 }); await S.fadeIn(st.eq, .6);
      st.note = S.tex({ en:'two halves in every whole: $4 \\times 2 = 8$', zh:'每个 1 里有两个 ½:$4 \\times 2 = 8$' }, 0, -3.5, { html:true, size:26, color:C.grey }); await S.fadeIn(st.note, .5);
    } },
  { en:'Cut four metres into twelve thirds. Pair the thirds to make strips. Six strips of two thirds of a metre fit.',
    zh:'把 4 米分成 12 个三分之一米。每两小格拼成一段。每段三分之二米，正好有 6 段。',
    run: async S => {
      await fadeAll(.5);
      const x0 = -5.2, u = 2.6;
      await setup({ en:'How many 2/3 pieces fit in 4?', zh:'4 里面有几个 2/3?' }, x0, u, 4, 3);
      st.cuts = cuts(x0, u, 4, 3); await S.all(st.cuts.map((c, i) => S.wait(i * .05).then(() => S.create(c, .3))));
      st.n12 = T({ en:'12 × ⅓', zh:'12 格' }, x0 + 4 * u + .25, BY + BH / 2, C.blue, .34, 'left'); await S.fadeIn(st.n12, .4);
      st.ps = pieces(x0, u, 2 / 3, 6); st.cnt = await lay(st.ps, x0, u, 2 / 3, .4);
      st.eq = S.tex(`${K(C.blue, '4')} \\div ${K(C.yellow, '\\tfrac{2}{3}')} = ${K(C.green, '6')}`, 0, -2.3, { size:46 }); await S.fadeIn(st.eq, .6);
      st.note = S.tex({ en:'12 thirds ÷ 2 thirds: $12 \\div 2 = 6$', zh:'12 个 ⅓ ÷ 2 个 ⅓:$12 \\div 2 = 6$' }, 0, -3.5, { html:true, size:26, color:C.grey }); await S.fadeIn(st.note, .5);
    } },
  { en:'Four strips fit in three metres. The last third of a metre fills half of the dashed strip. That makes four and a half strips.',
    zh:'3 米可以剪出 4 整段。剩下的三分之一米正好填满虚线框的一半。一共是四段半。',
    run: async S => {
      await fadeAll(.5);
      const x0 = -4.8, u = 3.2; st.x0 = x0; st.u = u;
      await setup({ en:'Four strips and a scrap   3 ÷ 2/3', zh:'四整段和一块余料   3 ÷ 2/3' }, x0, u, 3, 3);
      st.cuts = cuts(x0, u, 3, 3); await S.all(st.cuts.map((c, i) => S.wait(i * .05).then(() => S.create(c, .3))));
      st.ps = pieces(x0, u, 2 / 3, 4); st.cnt = await lay(st.ps, x0, u, 2 / 3, .4);
      const L0 = x0 + 8 / 3 * u;
      st.left = S.rect(L0, BY, u / 3, BH, { color:C.pink, fill:fillPk, width:3 }); await S.fadeIn(st.left, .4);
      st.leftL = T({ en:'⅓ left', zh:'剩 ⅓' }, L0 + u / 6, BY + BH + .35, C.pink, .34); await S.fadeIn(st.leftL, .4);
      st.ghost = S.rect(L0, PY, 2 / 3 * u, PH, { color:C.pink, width:2.5, dash:[6, 5] }); await S.create(st.ghost, .6);
      st.half = S.rect(L0, PY, u / 3, PH, { color:C.pink, fill:fillPk, width:2 }); await S.fadeIn(st.half, .4);
      st.halfL = T('½', L0 + u / 6, PY + PH / 2, C.pink, .46); await S.pop(st.halfL, .4);
      st.eq = S.tex(`${K(C.blue, '3')} \\div ${K(C.yellow, '\\tfrac{2}{3}')} = ${K(C.green, '4')}${K(C.pink, '\\tfrac{1}{2}')}`, 0, -2.3, { size:46 }); await S.fadeIn(st.eq, .6);
      st.note = T({ en:'⅓ m fills ½ of a strip', zh:'剩下的是整体的 ⅓，却是一份的 ½' }, 0, -3.5, C.pink, .38); await S.fadeIn(st.note, .5);
    } },
  { en:'Count in thirds of a metre. The ribbon spans nine ticks and each strip spans two. Nine divided by two gives four and a half.',
    zh:'每格是三分之一米。彩带占 9 格，每段占 2 格。9 除以 2 等于四又二分之一。',
    run: async S => {
      await S.all([S.fadeOut(st.eq, .4), S.fadeOut(st.note, .4)]);
      const x0 = st.x0, u = st.u;
      st.title.txt = { en:"Why? Measure everything in thirds", zh:"为什么？统一用 ⅓ 来量" };
      st.nums = Array.from({ length:9 }, (_, k) => T(String(k + 1), x0 + (k + .5) * u / 3, BY + BH / 2, C.white, .32));
      await S.all(st.nums.map((t, i) => S.wait(i * .08).then(() => S.pop(t, .3))));
      st.n9 = T({ en:'9 × ⅓', zh:'9 格' }, x0 + 3 * u + .25, BY + BH / 2, C.blue, .34, 'left'); await S.fadeIn(st.n9, .4);
      st.eq = S.tex(`\\frac{${K(C.blue, '9')}}{3} \\div \\frac{${K(C.yellow, '2')}}{3} = ${K(C.blue, '9')} \\div ${K(C.yellow, '2')} = ${K(C.green, '4')}${K(C.pink, '\\tfrac{1}{2}')}`, 0, -2.3, { size:42 }); await S.fadeIn(st.eq, .7);
      st.note = T({ en:'Count thirds in pairs', zh:'单位相同（都是 ⅓）→ 分子相除' }, 0, -3.5, C.grey, .38); await S.fadeIn(st.note, .5);
    } },
  { en:'Multiply three by three to count thirds. Divide by two to count pairs. Together these moves multiply by three halves, the reciprocal of two thirds.',
    zh:'3 乘 3，数出有几个三分之一。再除以 2，看能配成几对。合起来就是乘二分之三。它是三分之二的倒数。',
    run: async S => {
      await S.all([S.fadeOut(st.eq, .4), S.fadeOut(st.note, .4)]);
      st.title.txt = { en:'Two moves: ×3, then ÷2', zh:'分两步：先 ×3，再 ÷2' };
      st.flow =S.tex({ en:`$${K(C.blue, '3')} \\xrightarrow{\\ \\times 3\\ } ${K(C.blue, '9')}\\text{ thirds} \\xrightarrow{\\ \\div 2\\ } ${K(C.green, '4')}${K(C.pink, '\\tfrac12')}\\text{ pieces}$`,
                        zh:`$${K(C.blue, '3')} \\xrightarrow{\\ \\times 3\\ } ${K(C.blue, '9')}\\text{ 个 }\\tfrac13 \\xrightarrow{\\ \\div 2\\ } ${K(C.green, '4')}${K(C.pink, '\\tfrac12')}\\text{ 份}$` }, 0, -2.0, { html:true, size:34 });
      await S.fadeIn(st.flow, .7);
      await S.all(st.nums.map(t => S.to(t, { size:.42, color:C.yellow }, .4))); await S.all(st.nums.map(t => S.to(t, { size:Math.max(.32,14/S.k), color:C.white }, .4)));
      await S.all(st.ps.map(p => S.flash(p, C.green, .7)));
      st.eq = S.tex(`${K(C.blue, '3')} \\div ${K(C.yellow, '\\frac{2}{3}')} = ${K(C.blue, '3')} \\times ${K(C.pink, '\\frac{3}{2}')} = ${K(C.green, '4\\tfrac{1}{2}')}`, 0, -3.5, { size:40 });
      await S.fadeIn(st.eq, .7); await S.to(st.eq, { scale:1.1 }, .3); await S.to(st.eq, { scale:1 }, .3);
    } },
  { en:'Give both fractions a common denominator. Divide the numerators because the units match. This gives the same result as multiplying by the reciprocal of the divisor.',
    zh:'先通分，两边的计量单位就一样了。把分子相除，结果等于被除数乘除数的倒数。',
    run: async S => {
      await fadeAll(.5);
      st.title = title({ en:'The general rule', zh:'一般规律' }); await S.fadeIn(st.title, .4);
      const X = -4.6, lines = [
        [`${F(C.blue, 'a', 'b')} \\div ${F(C.yellow, 'c', 'd')}`, null, C.grey],
        [`= ${F(C.blue, 'ad', 'bd')} \\div ${F(C.yellow, 'bc', 'bd')}`, { en:'common unit', zh:'通分：分母都是 bd' }, C.grey],
        [`= ${K(C.blue, 'ad')} \\div ${K(C.yellow, 'bc')} = \\frac{${K(C.blue, 'ad')}}{${K(C.yellow, 'bc')}}`, { en:'divide counts', zh:'分子相除' }, C.grey],
        [`= ${F(C.blue, 'a', 'b')} \\times ${F(C.pink, 'd', 'c')}`, { en:'use the reciprocal', zh:'乘除数的倒数！' }, C.pink]];
      st.lines = [];
      for (let i = 0; i < lines.length; i++){
        const [tx, note, col] = lines[i], y = 2.4 - i * 1.35;
        const L = S.tex(tx, X, y, { size:38, anchor:'left' }); st.lines.push(L); await S.fadeIn(L, .7);
        if (note){ const n = T(note, 1.6, y, col, .36, 'left'); st.lines.push(n); await S.fadeIn(n, .4); }
        await S.wait(.25);
      }
      st.ex = S.tex(`\\text{e.g. } \\frac{3}{4} \\div \\frac{2}{5} = \\frac{3}{4} \\times \\frac{5}{2} = \\frac{15}{8} = 1\\tfrac{7}{8}`, 0, -3.4, { size:30, color:C.white });
      await S.fadeIn(st.ex, .6);
    } },
  { en:'Half a metre covers two quarters. One strip needs three quarters. The ribbon fills two thirds of one strip.',
    zh:'半米占两格，每格四分之一米。整段需要三格。彩带只够一段的三分之二。',
    run: async S => {
      await fadeAll(.5);
      const x0 = -6, u = 8;
      await setup({ en:'Less than one piece fits:  ½ ÷ ¾', zh:'连一份都放不满： ½ ÷ ¾' }, x0, u, .5, 4, 1);
      st.ghost = S.rect(x0, PY, 6, PH, { color:C.yellow, width:2.5, dash:[7, 5] }); await S.create(st.ghost, .7);
      st.gc = [2, 4].map(d => S.line(x0 + d, PY, x0 + d, PY + PH, { color:C.yellow, width:1.5, dash:[4, 4] })); await S.all(st.gc.map(l => S.create(l, .3)));
      st.gl = T({ en:'¾ m', zh:'一份 = ¾' }, x0 + 6.25, PY + PH / 2, C.yellow, .32, 'left'); await S.fadeIn(st.gl, .4);
      st.link = S.line(x0 + 4, BY, x0 + 4, PY + PH, { color:C.blue, width:2, dash:[4, 4] }); await S.create(st.link, .4);
      st.fill = S.rect(x0, PY, .01, PH, { color:C.green, fill:'rgba(131,193,103,.45)', width:2.5 }); await S.to(st.fill, { pts:[[x0, PY], [x0 + 4, PY], [x0 + 4, PY + PH], [x0, PY + PH]] }, 1.1);
      st.fl = T({ en:'⅔ of a piece', zh:'⅔ 份' }, x0 + 2, PY - .45, C.green, .4); await S.pop(st.fl, .4);
      st.e1 = S.tex(`${F(C.blue, '1', '2')} \\div ${F(C.yellow, '3', '4')}`, 5.2, 2.1, { size:34 });
      st.e2 = S.tex(`= \\frac{1}{2} \\times ${F(C.pink, '4', '3')}`, 5.2, .7, { size:34 });
      st.e3 = S.tex(`= \\frac{4}{6} = ${K(C.green, '\\frac{2}{3}')}`, 5.2, -.7, { size:34 });
      for (const e of [st.e1, st.e2, st.e3]){ await S.fadeIn(e, .5); await S.wait(.2); }
      st.note = T({ en:'Less than one strip fits', zh:'总量比一份小 → 商小于 1' }, 0, -2.8, C.grey, .38); await S.fadeIn(st.note, .5);
    } },
  { en:'Share two and a half cups of rice in servings of three quarters of a cup. Three full servings leave a quarter cup. That makes one third of another serving.',
    zh:'把两杯半米按每份四分之三杯来分。分出 3 整份后还剩四分之一杯。余下的米够三分之一份。',
    run: async S => {
      await fadeAll(.5);
      const x0 = -4.5, u = 3.6;
      await setup({ en:'Worked example: servings of rice', zh:'例题：米饭能盛几份？' }, x0, u, 2.5, 4);
      st.end = T('2½', x0 + 2.5 * u, AY - .4, C.white, .32); st.bl = T({ en:'2½ cups of rice', zh:'2½ 杯米' }, x0, BY + BH + .38, C.blue, .36, 'left');
      st.cuts = cuts(x0, u, 2.5, 4); await S.all([show(st.end, st.bl), ...st.cuts.map(c => S.create(c, .4))]);
      st.pl = T({ en:'one serving = ¾ cup', zh:'每份 ¾ 杯' }, x0, PY - .45, C.yellow, .32, 'left'); await S.fadeIn(st.pl, .4);
      st.ps = pieces(x0, u, .75, 3); st.cnt = await lay(st.ps, x0, u, .75, .45);
      const L0 = x0 + 2.25 * u;
      st.left = S.rect(L0, BY, u / 4, BH, { color:C.pink, fill:fillPk, width:3 }); await S.fadeIn(st.left, .4);
      st.ghost = S.rect(L0, PY, .75 * u, PH, { color:C.pink, width:2.5, dash:[6, 5] }); await S.create(st.ghost, .6);
      st.part = S.rect(L0, PY, u / 4, PH, { color:C.pink, fill:fillPk, width:2 }); st.partL = T('⅓', L0 + u / 8, PY + PH / 2, C.pink, .44);
      await S.fadeIn(st.part, .4); await S.pop(st.partL, .4);
      st.eq = S.tex(`${F(C.blue, '5', '2')} \\div ${F(C.yellow, '3', '4')} = \\frac{5}{2} \\times ${F(C.pink, '4', '3')} = \\frac{20}{6} = ${K(C.green, '3')}${K(C.pink, '\\tfrac{1}{3}')}`, 0, -2.3, { size:38 });
      await S.fadeIn(st.eq, .7);
      st.note = T({ en:'3 full servings, plus ⅓ of a serving', zh:'盛满 3 份，还能再盛 ⅓ 份' }, 0, -3.6, C.grey, .38); await S.fadeIn(st.note, .5);
    } }
];

const intro = {en:'The dashed box holds one strip. Follow the pink half in step 4.',zh:'虚线框表示一整段。看第 4 步中粉色的半段。'};
const player = MathAnim.lesson({ el:'#player', scene:S, steps:STEPS, intro,
  preview: async scene => STEPS[3].run(scene) });
const narration=document.querySelector('#player .ma-narration');
new MutationObserver(()=>{
  S.cv.setAttribute('aria-label',Lab.L(STEPS[player.index<0?3:player.index]));
}).observe(narration,{childList:true});
document.getElementById('half').onclick = () => player.go(3);
const dots = [...document.querySelectorAll('.ma-dots i')];
dots.forEach((dot,i)=>{
  dot.tabIndex=0;
  dot.setAttribute('role','button');
  dot.textContent=i+1;
  dot.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){ e.preventDefault(); dot.click(); }
  };
});
Lab.onLang(()=>{
  dots.forEach((dot,i)=>dot.setAttribute('aria-label',Lab.lang==='zh'?'第'+(i+1)+'步':'Step '+(i+1)));
  S.cv.setAttribute('aria-label',Lab.L(STEPS[player.index<0?3:player.index]));
});
Lab.readAll(()=>[intro,...STEPS].map(t=>[MathAnim.spoken(Lab.L(t),Lab.lang==='zh'),Lab.lang]));
new IntersectionObserver(([e])=>{S.paused=!e.isIntersecting;}).observe(S.el);
