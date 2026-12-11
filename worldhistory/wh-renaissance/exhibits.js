/* Interactive exhibits for the Renaissance and Reformation lesson. */
(() => {
  const $ = Lab.$, L = Lab.L, reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const text = (id, value) => setPlaybackText(id, L(value));
  const scheme = n => WMap.css(n);

  function canvasSize(canvas, ctx) {
    const {width, height} = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
    if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return [width, height];
  }
  function redraw(canvas, draw) {
    new ResizeObserver(draw).observe(canvas);
    new MutationObserver(draw).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
  }
  function whenSeen(element, start) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); start(); }
    }, {threshold:.24});
    observer.observe(element);
  }
  function register(items) {
    Lab.registerPool(() => items.map(item => [L(item), Lab.lang]));
  }

  // Coordinates follow the visible painted cornices in the 1280px source image.
  {
    const cv = $('#athensCv'), g = cv.getContext('2d'), scrub = $('#athensTrace');
    const lines = [[408,102],[922,87],[470,243],[834,243]];
    const target = [654,457];
    let frame = 0, trace = reduced.matches ? 1 : 0, touched = false;
    function draw() {
      const [w,h] = canvasSize(cv,g);
      const x = v => v * w / 1280, y = v => v * h / 805;
      const progress = Math.round(trace * 100);
      scrub.value = progress; $('#athensTraceO').value = progress + '%';
      g.lineCap = 'round';
      lines.forEach(([sx,sy]) => {
        const ex = sx + (target[0]-sx) * trace, ey = sy + (target[1]-sy) * trace;
        if (trace <= 0) return;
        g.beginPath(); g.moveTo(x(sx),y(sy)); g.lineTo(x(ex),y(ey));
        g.strokeStyle = '#351e18'; g.lineWidth = 4; g.stroke();
        g.strokeStyle = '#ffdda0'; g.lineWidth = 1.75; g.stroke();
      });
      if (trace > .88) {
        g.globalAlpha = (trace - .88) / .12;
        g.beginPath(); g.arc(x(target[0]),y(target[1]),7,0,Math.PI*2);
        g.fillStyle = '#ffdda0'; g.fill(); g.strokeStyle = '#351e18'; g.lineWidth = 2; g.stroke();
        g.globalAlpha = 1;
      }
    }
    function play() {
      cancelAnimationFrame(frame);
      if (reduced.matches) { trace = trace === 1 ? 0 : 1; draw(); return; }
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1,(now-start)/2600);
        trace = t*t*(3-2*t); draw();
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    scrub.oninput = () => { touched = true; cancelAnimationFrame(frame); trace = +scrub.value / 100; draw(); };
    $('#athensReplay').onclick = () => { touched = true; play(); };
    reduced.addEventListener('change', () => { if (reduced.matches) { cancelAnimationFrame(frame); trace = 1; draw(); } });
    redraw(cv,draw);
    whenSeen(cv, () => { if (!touched && !reduced.matches) play(); });
  }

  // Each manual action advances model work, independent of how long the visitor takes.
  {
    const cv = $('#pressCv'), g = cv.getContext('2d'), action = $('#pressAction');
    const nextJob = $('#pgNext'), replay = $('#pgStart');
    const stages = {
      lock:o('Lock the type','锁版'), ink:o('Ink the type','给活字上墨'),
      press:o('Lower the press','压下压板'), peel:o('Lift the print','揭下印好的纸'),
      done:o('Print this job again','重印这份订单')
    };
    const setLetter = ch => o('Set ' + ch,'排入 ' + ch);
    const jobText = r => o(`${r.w} means ${r.g.en}. Print ${r.n} ${r.n === 1 ? 'copy' : 'copies'}.`,
      `${r.w} 的意思是${r.g.zh}。本单要印${r.n}份。`);
    const instruction = o('The type in the tray is mirrored. The printed word reads forward.','排字盘里是反字。印到纸上就变成正字。');
    const helpers = o('A helper supplies the ink for this job.','这份订单由助手负责上墨。');
    const opening = o('One press stroke transfers a whole line to paper.','压板落下一次，整行字就印到纸上。');
    const complete = o('★ Print job complete. The same letters can be reused.','★ 印完了。字模可以再用。');
    const copiesText = (n,total) => o(`${n} of ${total} ${total === 1 ? 'copy' : 'copies'}`, `已完成${n}／${total}份`);
    let round = 0, state, timer = 0, frame = 0, impulse = -Infinity, runningDemo = false, touched = false;
    const job = () => PR[round];
    const scribe = () => Math.min(job().n, Math.floor(state.work / (job().w.length + 1)));
    function reset() { state = {placed:0, copies:0, work:0, step:'set'}; impulse = -Infinity; }
    function render() {
      const r = job(), {placed,step,copies} = state;
      text('pgTask', jobText(r));
      const tray = $('#pgStick');
      tray.replaceChildren();
      const mirrored = document.createElement('div'); mirrored.className = 'mir';
      for (const ch of r.w.slice(0,placed)) {
        const block = document.createElement('span'); block.textContent = ch; mirrored.append(block);
      }
      tray.append(mirrored);
      text('pressAction', runningDemo ? setLetter(r.w[0]) : step === 'set' ? setLetter(r.w[placed]) : stages[step]);
      text('pgMsg', runningDemo ? opening : step === 'done' ? complete : r.crew === 2 ? helpers : instruction);
      $('#pgMsg').setAttribute('aria-live', runningDemo ? 'off' : 'polite');
      $('#pgSteps').querySelectorAll('[data-step]').forEach(el => {
        if (el.dataset.step === step) el.setAttribute('aria-current','step'); else el.removeAttribute('aria-current');
      });
      text('laneP',copiesText(copies,r.n)); text('laneS',copiesText(scribe(),r.n));
      $('#trP').style.width = (copies/r.n*100) + '%'; $('#trS').style.width = (scribe()/r.n*100) + '%';
      draw();
    }
    function advance() {
      const r = job();
      switch (state.step) {
        case 'done': reset(); break;
        case 'set':
          state.work += 1; state.placed += 1;
          if (state.placed === r.w.length) state.step = 'lock';
          break;
        case 'lock': state.work += 2; state.step = r.crew === 2 ? 'press' : 'ink'; break;
        case 'ink': state.work += 1; state.step = 'press'; break;
        case 'press':
          state.work += 1; state.step = 'peel'; impulse = performance.now();
          if (!reduced.matches) { cancelAnimationFrame(frame); frame = requestAnimationFrame(animate); }
          break;
        case 'peel':
          state.work += 1; state.copies += 1;
          state.step = state.copies === r.n ? 'done' : r.crew === 2 ? 'press' : 'ink';
          break;
      }
      render();
    }
    function animate(now) {
      if (!cv.getBoundingClientRect().width) return;
      draw();
      if (now - impulse < 580 && !reduced.matches) frame = requestAnimationFrame(animate);
    }
    function stopDemo() { clearTimeout(timer); cancelAnimationFrame(frame); runningDemo = false; }
    function demo() {
      stopDemo(); reset(); runningDemo = true;
      state.placed = job().w.length;
      state.step = job().crew === 2 ? 'press' : 'ink';
      state.work = state.placed + 2;
      render();
      if (reduced.matches) {
        while (state.copies === 0) advance();
        return;
      }
      const next = () => {
        advance();
        if (state.copies === 0) timer = setTimeout(next, state.step === 'peel' ? 680 : 550);
      };
      timer = setTimeout(next,620);
    }
    function draw() {
      const [w,h] = canvasSize(cv,g);
      if (!w) return;
      const paper = '#fff1ce', wood = '#895734', ink = scheme('--ink'), accent = scheme('--ex-accent') || '#963c30';
      const mid = w * .31, wide = w * .43, base = h - 46, left = mid - wide/2;
      const dt = Math.max(0, performance.now()-impulse);
      const down = dt < 580 && !reduced.matches ? Math.sin(Math.PI*dt/580)**2 : 0;
      const plateY = base-81+down*51;
      g.fillStyle = wood;
      g.fillRect(left,25,12,base-25); g.fillRect(left+wide-12,25,12,base-25);
      g.fillRect(left,25,wide,14); g.fillRect(left-5,base,wide+10,12);
      g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.moveTo(mid,38); g.lineTo(mid,plateY); g.stroke();
      g.beginPath(); g.moveTo(mid-15+down*13,48+down*15); g.lineTo(mid+32-down*10,39+down*20); g.stroke();
      g.fillStyle = '#68717b'; g.fillRect(left+15,plateY,wide-30,12);
      g.fillStyle = state.step === 'press' || state.step === 'peel' ? '#27202a' : '#7d8188';
      g.fillRect(left+19,base-14,wide-38,9);
      if (state.step === 'press' || state.step === 'peel') {
        g.fillStyle = paper; g.fillRect(left+22,base-22,wide-44,8);
      }
      const stack = (x,y,count,width) => {
        for (let i=0; i<Math.min(9,count); i++) {
          const sx=x+i*.8, sy=y-i*3;
          g.fillStyle=paper; g.strokeStyle='#543e30'; g.lineWidth=1;
          g.fillRect(sx,sy,width,26); g.strokeRect(sx,sy,width,26);
        }
      };
      const sheetX = w*.64, sw = Math.min(w*.28,130), sheetY = base-22;
      stack(sheetX,sheetY,state.copies,sw);
      if (state.copies) {
        g.textAlign='center'; g.fillStyle='#49242a'; g.font='700 14px Georgia';
        g.fillText(job().w,sheetX+sw/2+Math.min(8,state.copies-1)*.8,sheetY-Math.min(8,state.copies-1)*3+18,sw-5);
      }
      const quillX = w*.75, quillY=68;
      g.fillStyle=paper; g.fillRect(sheetX,quillY,sw,32);
      g.strokeStyle='#77604e'; g.lineWidth=1;
      for (let i=0;i<scribe();i++) {
        g.beginPath(); g.moveTo(sheetX+6,quillY+6+i*1.4); g.lineTo(sheetX+sw-6,quillY+6+i*1.4); g.stroke();
      }
      g.strokeStyle=ink; g.lineWidth=2; g.beginPath(); g.moveTo(quillX,quillY+13); g.lineTo(quillX+21,quillY-24); g.stroke();
      g.fillStyle=ink; g.font='800 15px Nunito, Microsoft YaHei, sans-serif'; g.textAlign='center';
      g.fillText(L(o('Press','印刷机')),mid,h-11); g.fillText(L(o('Scribe','抄书人')),sheetX+sw/2,quillY+54);
      g.fillStyle=accent; g.fillText(L(o('Printed sheets','印好的纸')),sheetX+sw/2,h-11, Math.max(75,w*.34));
    }
    action.onclick = () => {
      touched = true;
      if (runningDemo) { stopDemo(); reset(); }
      advance();
    };
    replay.onclick = () => { touched = true; demo(); };
    nextJob.onclick = () => { touched = true; stopDemo(); round = (round+1)%PR.length; reset(); render(); };
    reduced.addEventListener('change', () => { if (reduced.matches && runningDemo) demo(); else draw(); });
    reset(); redraw(cv,draw);
    Lab.onLang(() => {
      render();
      reservePlaybackSpace('pgTask',PR.map(r => L(jobText(r))),true);
      reservePlaybackSpace('pgMsg',[opening,instruction,helpers,complete].map(L),true);
      for (const id of ['laneP','laneS']) reservePlaybackSpace(id,PR.map(r => L(copiesText(r.n,r.n))),true);
    });
    whenSeen(cv, () => { if (!reduced.matches && !touched) demo(); });
    register([opening,instruction,helpers,complete,...PR.map(jobText)]);
  }

  {
    const n = new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
    const presses = $('#cPress'), days = $('#cDays');
    function update() {
      const p = +presses.value, d = +days.value, pages = 3600*p*d;
      text('cPressO',p.toString()); text('cDaysO',d.toString());
      for (const [id,value] of Object.entries({cPages:pages,cBibles:Math.floor(pages/1282),cScribes:1200*p,cYears:pages/900})) text(id,n.format(value));
    }
    presses.oninput = days.oninput = update; Lab.onLang(update);
  }
  {
    const host = $('#leoGrid');
    const selected = [INV.find(i => i.k === 'par'), ...INV.filter(i => i.k !== 'par')];
    host.innerHTML = '<div class="ex-switch-panel" id="leoViews"></div><div class="leo-tabs" id="leoTabs"></div>';
    const views = $('#leoViews'), tabs = $('#leoTabs');
    let current = 0;
    function choose(n) {
      current = n;
      Array.from(views.children).forEach((panel,i) => { panel.inert = i !== n; });
      Array.from(tabs.children).forEach((button,i) => button.setAttribute('aria-pressed',i === n));
    }
    Lab.onLang(() => {
      views.innerHTML = selected.map(v => {
        const image = v.img ? `<button type="button" class="leo-picture" aria-label="${L(o('Enlarge the image','放大图片'))}"><img src="${v.img.src}" alt="" loading="lazy"></button>`
          : `<div class="leo-picture" aria-hidden="true">${v.emoji}</div>`;
        const credit = v.img ? `<small class="ex-credit" data-noread>${v.img.credit} · ${v.img.license} · <a href="${v.img.page}" target="_blank" rel="noopener">${L(o('Image source','图片来源'))}</a></small>` : '';
        return `<article class="leo-object"><figure>${image}${credit}</figure><div><h3>${L(v.n)}</h3><p>${L(v.idea)}</p><p class="evidence">${L(v.why)}</p></div></article>`;
      }).join('');
      tabs.innerHTML = selected.map(v => `<button type="button" class="ex-btn">${L(v.n)}</button>`).join('');
      Array.from(tabs.children).forEach((button,i) => button.onclick = () => choose(i));
      Array.from(views.children).forEach((panel,i) => {
        const v = selected[i], button = panel.querySelector('.leo-picture:is(button)');
        if (button) button.onclick = () => LabPhotos.open({...v.img, en:v.idea.en, zh:v.idea.zh});
      });
      choose(current);
    });
    register(selected.flatMap(v => [v.n,v.idea,v.why]));
  }

  {
    const cv = $('#perCv'), g = cv.getContext('2d'), scenes = $('#perScenes');
    const rows = $('#perRows'), x = $('#perX'), y = $('#perY');
    const presets = [
      {name:o('Long room','长廊'), point:[50,40], floor:'#b68167', opening:.32},
      {name:o('City street','城市街道'), point:[63,47], floor:'#a89474', opening:.28},
      {name:o('Open square','开阔广场'), point:[30,72], floor:'#b4885d', opening:.48}
    ];
    let selected = 0, pending = 0;
    function draw() {
      const [w,h] = canvasSize(cv,g);
      if (!w) return;
      const {floor,opening} = presets[selected], vx = +x.value/100*w, vy = +y.value/100*h;
      const ink = scheme('--ink'), surface = scheme('--surface'), muted = scheme('--ink-2');
      const lerp = (a,b,t) => a+(b-a)*t;
      const path = (points,fill,stroke,lineWidth=1) => {
        g.beginPath(); g.moveTo(...points[0]); points.slice(1).forEach(p => g.lineTo(...p));
        if (fill) {g.closePath(); g.fillStyle=fill; g.fill();}
        if (stroke) {g.strokeStyle=stroke; g.lineWidth=lineWidth; g.stroke();}
      };
      const depth = .34, nearTop = selected === 2 ? h*.42 : h*.04;
      const near = [[0,nearTop],[w,nearTop],[w,h],[0,h]];
      const far = near.map(([px,py]) => [lerp(vx,px,depth),lerp(vy,py,depth)]);
      const glaze = g.createLinearGradient(0,0,0,h);
      glaze.addColorStop(0,surface); glaze.addColorStop(1,scheme('--surface-2'));
      g.fillStyle=glaze; g.fillRect(0,0,w,h);
      path([near[0],far[0],far[3],near[3]], '#9b725b', muted);
      path([near[1],near[2],far[2],far[1]], '#b58c6d', muted);
      if (selected === 0) path([near[0],near[1],far[1],far[0]], '#d6b897', muted);
      path([near[3],far[3],far[2],near[2]], floor, muted);
      path(far,'#e4caa2','#5c4331',1.5);
      const tx = lerp(far[0][0],far[1][0],.3), ty = lerp(far[0][1],far[3][1],opening);
      const tw = (far[1][0]-far[0][0])*.4, th = (far[3][1]-ty)*.75;
      g.fillStyle='#72594c'; g.fillRect(tx,ty,tw,th);
      g.fillStyle='#c4dbe1'; g.fillRect(tx+3,ty+3,Math.max(0,tw-6),Math.max(0,th-6));
      for(let i=1;i<12;i++) {
        const px = i*w/12;
        path([[px,h],[lerp(vx,px,depth),lerp(vy,h,depth)]],null,'#6a493b');
      }
      for(let i=1;i<=+rows.value;i++) {
        const t = 1/(1+i*(1/depth-1)/+rows.value);
        const yy = lerp(vy,h,t);
        path([[lerp(vx,0,t),yy],[lerp(vx,w,t),yy]],null,'#6a493b');
      }
      for(let i=1;i<5;i++) {
        const t = 1/(1+i*.35);
        for (const px of [0,w]) {
          const edgeX = lerp(vx,px,t);
          path([[edgeX,lerp(vy,nearTop,t)],[edgeX,lerp(vy,h,t)]],null,'#594636',2);
        }
      }
      for (const [px,py] of near) {
        path([[px,py],[vx,vy]],null,'#493023',3);
        path([[px,py],[vx,vy]],null,'#ffdab0',1.25);
      }
      g.setLineDash([6,5]); path([[0,vy],[w,vy]],null,ink,2); g.setLineDash([]);
      g.beginPath(); g.arc(vx,vy,9,0,Math.PI*2); g.fillStyle='#fece8b'; g.fill();
      g.strokeStyle='#3a211c'; g.lineWidth=2; g.stroke();
      g.font='800 15px Nunito, Microsoft YaHei, sans-serif'; g.textAlign = vx > w/2 ? 'left' : 'right';
      g.lineJoin='round'; g.strokeStyle=surface; g.lineWidth=4; g.fillStyle=ink;
      const label = L(o('Horizon','视平线')), lx = vx > w/2 ? 8 : w-8, ly = vy-7;
      g.strokeText(label,lx,ly); g.fillText(label,lx,ly);
    }
    function refresh() {
      $('#perXO').value = x.value+'%'; $('#perYO').value = y.value+'%'; $('#perRowsO').value = rows.value;
      if (!pending) pending = requestAnimationFrame(() => { pending = 0; draw(); });
    }
    function choose(i) {
      selected = i; [x.value,y.value] = presets[i].point; rows.value = 7;
      Array.from(scenes.children).forEach((button,index) => button.setAttribute('aria-pressed',i === index));
      refresh();
    }
    [x,y,rows].forEach(input => input.oninput = refresh);
    $('#perExample').onclick = () => choose(selected);
    function pointer(event) {
      const rect = cv.getBoundingClientRect();
      const coordinate = (input,v) => Math.max(+input.min,Math.min(+input.max,Math.round(v*100)));
      x.value = coordinate(x,(event.clientX-rect.left)/rect.width);
      y.value = coordinate(y,(event.clientY-rect.top)/rect.height); refresh();
    }
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pointer(e); };
    cv.onpointermove = e => { if (cv.hasPointerCapture(e.pointerId)) pointer(e); };
    redraw(cv,draw);
    Lab.onLang(() => {
      scenes.innerHTML = presets.map((s,i) => `<button type="button" class="ex-btn" aria-pressed="${i===selected}">${L(s.name)}</button>`).join('');
      Array.from(scenes.children).forEach((button,i) => button.onclick = () => choose(i));
      refresh();
    });
  }

  {
    const scrub = $('#bkPeriod'), bars = $('#bkBars');
    const period = b => Lab.lang === 'zh' ? b.p.replace('–','—')+'年' : b.p;
    const amount = b => Lab.lang === 'zh' ? b.v >= 100 ? `约${b.v/100}亿册` : `约${b.v*100}万册` : `≈ ${b.v} million`;
    const comparison = b => o(`${b.p}: ${b.v} million, about ${(b.v/13).toFixed(1)}× the first period.`,
      `${b.p.replace('–','—')}年：${b.v >= 100 ? b.v/100+'亿' : b.v*100+'万'}册，约为第一期的${(b.v/13).toFixed(1)}倍。`);
    function update() {
      const n = +scrub.value, b = BOOKS[n];
      $('#bkPeriodO').value = period(b); scrub.setAttribute('aria-valuetext',period(b));
      Array.from(bars.children).forEach((row,i) => row.setAttribute('aria-current',n===i));
      text('bkMsg',comparison(b));
    }
    scrub.oninput = update;
    Lab.onLang(() => {
      bars.innerHTML = BOOKS.map(b => `<div class="book-row"><span>${period(b)}</span><span class="book-track" aria-hidden="true"><i style="width:${b.v/201*100}%"></i></span><span class="book-value">${amount(b)}</span></div>`).join('');
      update(); reservePlaybackSpace('bkMsg',BOOKS.map(b => L(comparison(b))),true);
    });
    register(BOOKS.map(comparison));
  }

  {
    const columns = [o('Luther’s teaching','路德的主张'),o('Catholic teaching and practice','天主教的教义与实践')];
    const themes = [
      [o('Authority','权威来源'),o('Luther treated the Bible as the final authority for Christian teaching.','路德认为，《圣经》是基督教教义的最高权威。'),o('The Church looked to scripture and Church tradition. It recognized the pope as its head.','天主教会依据《圣经》和教会传统，并承认教皇为教会首领。')],
      [o('Salvation','关于得救'),o('Luther taught justification by faith alone. God puts people right with him through faith.','路德主张“因信称义”：人凭信仰与上帝恢复正当关系。'),o('Catholic teaching emphasized God’s grace, faith and good works. Trent corrected abuses connected to indulgences.','天主教强调上帝的恩典、信仰和善行。特伦托宗教会议纠正了赎罪券相关的弊端。')],
      [o('Worship','礼拜方式'),o('Luther encouraged worship and Bible reading in people’s own language. Lutheran pastors could marry.','路德提倡用当地语言礼拜、阅读《圣经》。路德宗牧师可以结婚。'),o('Latin remained the usual language of Mass in Western Catholic churches. Priests generally remained unmarried.','西欧天主教会通常仍用拉丁语举行弥撒。神父通常不结婚。')],
      [o('Sacraments','圣礼'),o('Lutherans centered on baptism and communion. Sacraments are sacred religious rites.','路德宗以洗礼和圣餐为主。圣礼是神圣的宗教仪式。'),o('The Council of Trent reaffirmed seven sacraments, including baptism and communion.','特伦托宗教会议重申了七件圣礼，其中包括洗礼和圣餐。')]
    ];
    const tabs = $('#rfTabs'), cards = $('#rfViews');
    let current = 0;
    function choose(n) {
      current = n;
      Array.from(cards.children).forEach((card,i) => { card.inert = i!==n; });
      Array.from(tabs.children).forEach((tab,i) => tab.setAttribute('aria-pressed',i===n));
    }
    Lab.onLang(() => {
      tabs.innerHTML = themes.map(([name]) => `<button class="ex-btn" type="button">${L(name)}</button>`).join('');
      cards.innerHTML = themes.map(([,l,c]) => `<article class="compare-card"><div><h3>${L(columns[0])}</h3><p>${L(l)}</p></div><div><h3>${L(columns[1])}</h3><p>${L(c)}</p></div></article>`).join('');
      Array.from(tabs.children).forEach((tab,i) => tab.onclick = () => choose(i));
      choose(current);
    });
    register([...columns,...themes.flat()]);
  }
})();