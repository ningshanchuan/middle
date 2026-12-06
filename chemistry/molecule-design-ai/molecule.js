(() => {
  'use strict';
  const $ = Lab.$;
  const o = (en, zh) => ({en, zh});
  const L = Lab.L;
  const messages = {
    opening: o('', ''),
    hydrogen: o('Hydrogen already has its one bond. Can you spot the open slot?', '氢已经有一根键了。你能找到空位吗？'),
    water: o('You made water! Oxygen has two bonds. Each hydrogen has one.', '拼出水分子了！氧有两根键，每颗氢各有一根。'),
    full: o('That bond needs more open slots. Try a lower bond order or another anchor.', '空位不够。试试少用几根棍，或换一个连接点。'),
    limit: o('The model holds up to 12 atoms. Undo an addition or choose another starting point.', '模型最多容纳 12 个原子。撤销一步，或换一个起点。'),
    complete: o('Every slot is filled! Turn the model to see its shape.', '空位都填满了！转动模型，看看它的形状。'),
    carbonDioxide: o('You built carbon dioxide! Its two bond pulls balance along a straight line.', '搭出了二氧化碳！两边的键沿同一直线向外拉，正好抵消。'),
    added: o('Atom attached. Dotted circles show open slots on the selected atom.', '原子接上了。虚线圈标出所选原子的空位。'),
    removed: o('Last addition undone. Check the slots before you rebuild.', '已撤销上一次添加。再搭之前看看空位。'),
    start: o('Tap or drag an atom to fill a dotted slot.', '点选或拖动一种原子，把它接到虚线圈上。'),
    filled: o('This anchor is full. Choose another starting point to keep building.', '这个连接点没有空位了。试试换一个起点继续搭。'),
    challenge: o('Can you fill all four carbon slots with just two oxygens? Pick a bond and try.', '只用两颗氧原子，能填满碳的四个空位吗？选一种化学键试试看。'),
    waterCaption: o('Which ball can take another stick? Rotate the model with a drag or the arrow keys.', '哪颗球还能接上一根棍？拖动模型或按方向键转一转。'),
    doneCaption: o('Drag or press the arrow keys to see the molecule from another side.', '拖动模型或按方向键，从不同角度看看分子。'),
    benchCaption: o('Tap a ball to choose where new atoms attach. Dotted circles mark its open slots.', '点一颗球来选择连接点。虚线圈标出它的空位。'),
    selected: o('Anchor selected. Add an atom where a dotted spot appears.', '连接点已选好。有虚线圈的地方可以接原子。'),
    noSlots: o('This atom is full. Try another anchor.', '这颗原子没有空位了。换个连接点试试。'),
    pending: o('Finish the bonds', '请先接满化学键'),
    uneven: o('Uneven charge', '电荷分布不均'),
    balanced: o('Little or no net pull', '拉力大致抵消'),
    left: o('Turn molecule left', '向左转动分子'),
    right: o('Turn molecule right', '向右转动分子'),
    view: o('Rotatable ball-and-stick molecule', '可转动的分子球棍模型')
  };
  const elements = {
    H: {name:o('Hydrogen','氢'), slots:1, mass:1.008, pull:2.20, colors:['#ffffff','#d5ebdf','#8daaa4']},
    O: {name:o('Oxygen','氧'), slots:2, mass:15.999, pull:3.44, colors:['#ffddc7','#f49181','#b63e43']},
    C: {name:o('Carbon','碳'), slots:4, mass:12.011, pull:2.55, colors:['#9faea8','#617a75','#253c3b']},
    N: {name:o('Nitrogen','氮'), slots:3, mass:14.007, pull:3.04, colors:['#cee1ff','#8bbafe','#4161aa']}
  };
  const startingPoints = {
    water: {name:o('Water','水'), atoms:[['O'],['H',0,1],['H',0,1]]},
    carbon: {name:o('One carbon','一颗碳原子'), atoms:[['C']]},
    nitrogen: {name:o('One nitrogen','一颗氮原子'), atoms:[['N']]},
    oxygen: {name:o('One oxygen','一颗氧原子'), atoms:[['O']]},
    methane: {name:o('Methane','甲烷'), atoms:[['C'],['H',0,1],['H',0,1],['H',0,1],['H',0,1]]},
    ammonia: {name:o('Ammonia','氨'), atoms:[['N'],['H',0,1],['H',0,1],['H',0,1]]}
  };
  const subscript = '₀₁₂₃₄₅₆₇₈₉';
  const canvas = $('#molecule');
  const context = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let atoms, anchor, goalDone, building, feedback, history, yaw, pitch, geometry, screenAtoms;
  let drag = null;
  let frame = 0;

  const dot = (a,b) => a.reduce((sum,n,i) => sum + n*b[i],0);
  const scale = (v,n) => v.map(c => c*n);
  const add = (a,b) => a.map((n,i) => n+b[i]);
  const norm = v => scale(v,1/(Math.hypot(...v) || 1));
  const delta = (a,b) => add(a,scale(b,-1));
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  const usedSlots = i => atoms[i][2] || 0;
  function openSlots(i) {
    const used = atoms.reduce((sum, atom) => sum + (atom[1] === i ? atom[2] : 0), usedSlots(i));
    return elements[atoms[i][0]].slots - used;
  }

  // Place an acyclic graph in 3D using idealized local bond directions.
  function layout() {
    const points = [[0,0,0]], vacancies = [];
    for (let i = 0; i < atoms.length; i++) {
      const [element, parent] = atoms[i];
      const children = atoms.flatMap((atom,j) => atom[1] === i ? [j] : []);
      const existing = children.length + Number(i > 0);
      const count = existing + openSlots(i);
      const axis = i ? norm(delta(points[parent],points[i])) : [-1,.46,0].map(n => n / Math.hypot(1,.46));
      const across = norm(cross(Math.abs(axis[2]) < .85 ? [0,0,1] : [0,1,0],axis));
      const up = cross(axis,across);
      const cos = count === 2 ? (element === 'O' ? Math.cos(104.5*Math.PI/180) : element === 'N' ? -.5 : -1)
        : count === 3 ? (element === 'N' ? Math.cos(107*Math.PI/180) : -.5) : -1/3;
      const spread = count === 3 && element === 'N' ? Math.acos(cos/(1+cos)) : 2*Math.PI/Math.max(1,count-1);
      for (let k = Number(i > 0); k < count; k++) {
        const phase = (k-1)*spread + (count > 2 ? .3 : 0);
        const radial = add(scale(across,Math.cos(phase)),scale(up,Math.sin(phase)));
        const direction = k === 0 ? axis : add(scale(axis,cos),scale(radial,Math.sqrt(1-cos*cos)));
        const child = children[k-Number(i > 0)];
        if (child === undefined) vacancies.push({i, point:add(points[i],scale(direction,.82))});
        else points[child] = add(points[i],scale(direction,atoms[child][0] === 'H' ? .9 : 1.17));
      }
    }
    return {points, vacancies};
  }

  function composition(counts) {
    const order = counts.N === 1 && counts.H === 3 && !counts.C && !counts.O ? ['N','H'] : Object.keys(counts);
    const formula = order.filter(symbol => counts[symbol]).map(symbol => symbol + (counts[symbol] === 1 ? '' : String(counts[symbol]).replace(/\d/g,n => subscript[n]))).join('');
    const mass = Object.keys(counts).reduce((sum,symbol) => sum + counts[symbol]*elements[symbol].mass,0);
    return {formula, mass};
  }
  const massLabel = mass => o(`${mass.toFixed(2)} Da`, `${mass.toFixed(2)} 道尔顿`);
  const paletteLabel = (symbol, name) => o(`${symbol} · ${name.en}`, `${symbol} · ${name.zh}`);

  function polarity() {
    if (atoms.some((_,i) => openSlots(i))) return L(messages.pending);
    let pull = [0,0,0];
    for (let i = 1; i < atoms.length; i++) {
      const [name,parent,order] = atoms[i];
      const difference = elements[name].pull - elements[atoms[parent][0]].pull;
      pull = add(pull,scale(norm(delta(geometry.points[i],geometry.points[parent])),difference*order));
    }
    return L(Math.hypot(...pull) >= .45 ? messages.uneven : messages.balanced);
  }

  function atomDescription(symbol, i, slots) {
    const name = elements[symbol].name;
    const label = slots === 1 ? 'slot' : 'slots';
    return o(`${i+1}. ${name.en} · ${slots} open ${label}`, `第 ${i+1} 颗 · ${name.zh} · ${slots} 个空位`);
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    if (canvas.width !== Math.round(width*dpr) || canvas.height !== Math.round(height*dpr)) {
      canvas.width = Math.round(width*dpr);
      canvas.height = Math.round(height*dpr);
    }
    context.setTransform(dpr,0,0,dpr,0,0);
    return [width,height];
  }

  function draw() {
    const size = resize();
    if (!size) return;
    const [width,height] = size;
    const ctx = context;
    ctx.clearRect(0,0,width,height);
    const {points,vacancies} = geometry;
    const anchorMarks = vacancies.filter(v => v.i === anchor);
    const marks = goalDone || feedback === messages.hydrogen ? anchorMarks : [];
    const fit = [...points, ...anchorMarks.map(v => v.point)];
    const center = [0,1,2].map(k => (Math.min(...fit.map(p => p[k])) + Math.max(...fit.map(p => p[k])))/2);
    const radius = Math.max(1.12,...fit.map(p => Math.hypot(...delta(p,center))));
    const unit = Math.min(width*.41,(height-(building ? 126 : goalDone ? 104 : 74))/2)/(radius+.38);
    const centerY = (height + (building ? 30 : goalDone ? 20 : 0))/2;
    const yawX = [Math.cos(yaw),0,-Math.sin(yaw)], yawZ = [Math.sin(yaw),0,Math.cos(yaw)];
    function project(point) {
      const p = delta(point,center), z = dot(p,yawZ), y = p[1];
      return [width*.5+dot(p,yawX)*unit,centerY+(y*Math.cos(pitch)-z*Math.sin(pitch))*unit,y*Math.sin(pitch)+z*Math.cos(pitch)];
    }
    const ballRadius = i => atoms[i][0] === 'H' ? Math.max(13,unit*.227) : Math.max(16,unit*.326);
    screenAtoms = points.map((point,i) => [...project(point),ballRadius(i)]);
    const drawables = [];
    function line(a,b,w,color,offset=0) {
      const dx = b[0]-a[0], dy = b[1]-a[1], length = Math.hypot(dx,dy) || 1;
      const x = -dy/length*offset, y = dx/length*offset;
      ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.strokeStyle = color;
      ctx.beginPath(); ctx.moveTo(a[0]+x,a[1]+y); ctx.lineTo(b[0]+x,b[1]+y); ctx.stroke();
    }
    for (let i = 1; i < atoms.length; i++) {
      const [,parent,order] = atoms[i], a = screenAtoms[parent], b = screenAtoms[i];
      drawables.push({z:(a[2]+b[2])/2, paint() {
        const distance = Math.hypot(b[0]-a[0],b[1]-a[1]);
        const start = ballRadius(parent)*.78, end = ballRadius(i)*.78;
        if (distance <= start+end) return;
        const inset = (from,to,n) => [from[0]+(to[0]-from[0])*n/distance,from[1]+(to[1]-from[1])*n/distance];
        const stem = inset(a,b,start), tip = inset(b,a,end);
        const w = Math.max(3,Math.min(11,unit*.16)/(order > 1 ? 1.4 : 1));
        for (let k = 0; k < order; k++) {
          const offset = (k-(order-1)/2)*(w+2);
          line(stem,tip,w+2,'#24483f',offset);
          line(stem,tip,w,'#a6bdb0',offset);
          line(stem,tip,w*.26,'#e1f4db',offset-w*.19);
        }
      }});
    }
    marks.forEach(v => {
      const p = project(v.point), a = screenAtoms[v.i];
      drawables.push({z:(p[2]+a[2])/2, paint() {
        ctx.setLineDash([3,6]); line(a,p,2,'#afffd3a0'); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(p[0],p[1],Math.max(10,unit*.18),0,2*Math.PI);
        ctx.strokeStyle = '#b8ffdc'; ctx.lineWidth = 2; ctx.stroke();
      }});
    });
    screenAtoms.forEach(([x,y,z],i) => drawables.push({z,paint() {
      const [symbol] = atoms[i], [shine,middle,edge] = elements[symbol].colors;
      const r = ballRadius(i);
      if (i === anchor && building) {
        ctx.beginPath(); ctx.arc(x,y,r+5,0,2*Math.PI); ctx.lineWidth = 2; ctx.strokeStyle = '#a3efc5'; ctx.stroke();
      }
      if (!goalDone && feedback === messages.hydrogen && symbol === 'H') {
        ctx.beginPath(); ctx.arc(x,y,r+5,0,2*Math.PI); ctx.lineWidth = 2; ctx.strokeStyle = '#ffd8a5'; ctx.stroke();
        ctx.setLineDash([3,4]); ctx.beginPath(); ctx.arc(x,y,r+9,0,2*Math.PI); ctx.stroke(); ctx.setLineDash([]);
      }
      const fill = ctx.createRadialGradient(x-r*.33,y-r*.39,0,x,y,r);
      fill.addColorStop(0,shine); fill.addColorStop(.59,middle); fill.addColorStop(1,edge);
      ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI); ctx.fillStyle = fill; ctx.fill();
      ctx.fillStyle = symbol === 'C' ? '#f1fff2' : '#172b23';
      ctx.font = `800 ${Math.max(14,Math.round(r*.76))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (symbol === 'C') { ctx.strokeStyle = '#172b23'; ctx.lineWidth = 2.6; ctx.strokeText(symbol,x,y+1); }
      ctx.fillText(symbol,x,y+1);
    }}));
    drawables.sort((a,b) => a.z-b.z).forEach(item => item.paint());
  }

  function render() {
    geometry = layout();
    const counts = {C:0,H:0,N:0,O:0};
    for (const [symbol] of atoms) counts[symbol]++;
    const {formula,mass} = composition(counts);
    $('#formula').textContent = goalDone ? formula : '';
    $('#mass').textContent = L(massLabel(mass));
    $('#polarity').textContent = polarity();
    $('#build-feedback').textContent = L(feedback);
    $('#build-feedback').toggleAttribute('data-badge',[messages.water,messages.complete,messages.carbonDioxide].includes(feedback));
    $('#metrics').hidden = !goalDone;
    $('#water-step').hidden = goalDone;
    $('#workbench').hidden = !goalDone;
    $('#shape-note').hidden = !goalDone;
    const descriptions = atoms.map(([symbol],i) => L(atomDescription(symbol,i,openSlots(i))));
    const editing = building && $('#workbench').open;
    $('#scope-anchor').hidden = !editing;
    $('#scope-anchor').textContent = editing ? descriptions[anchor] : '';
    $('#molecule-caption').textContent = L(editing ? messages.benchCaption : goalDone ? messages.doneCaption : messages.waterCaption);
    $('#anchor').replaceChildren(...descriptions.map((label,i) => new Option(label,i)));
    $('#anchor').value = anchor;
    $('#undo').disabled = !history.length;
    canvas.setAttribute('aria-label',goalDone ? `${L(messages.view)}. ${formula}.` : L(messages.view));
    draw();
  }

  function reset() {
    atoms = [['O'],['H',0,1]];
    yaw = -.29; pitch = -.21; anchor = 0; history = []; goalDone = false; building = false;
    feedback = messages.opening;
    $('#workbench').open = false;
    $('#shape-note').open = false;
    $('#bond-tools').open = false;
    $('#water-feedback-slot').append($('#build-feedback'));
    $('#preset').value = 'water';
    $('#order').value = '1';
    render();
  }

  function append(symbol) {
    if (!building || !$('#workbench').open) return;
    const order = $('#bond-tools').open ? Number($('#order').value) : 1;
    if (atoms.length >= 12) feedback = messages.limit;
    else if (order > openSlots(anchor) || order > elements[symbol].slots) feedback = messages.full;
    else {
      history.push(anchor);
      atoms.push([symbol,anchor,order]);
      const full = atoms.every((_,i) => openSlots(i) === 0);
      const co2 = full && atoms.length === 3 && atoms[0][0] === 'C' && atoms.slice(1).every(([part,parent,bond]) => part === 'O' && parent === 0 && bond === 2);
      feedback = co2 ? messages.carbonDioxide : full ? messages.complete : messages.added;
    }
    render();
  }

  function pick(i) {
    if (!building || !$('#workbench').open) return;
    anchor = i; feedback = openSlots(i) ? messages.selected : messages.noSlots; render();
  }

  function turn(amount, vertical = false) {
    cancelAnimationFrame(frame);
    const origin = vertical ? pitch : yaw;
    const target = vertical ? Math.max(-1.5,Math.min(1.5,origin+amount)) : origin+amount;
    function setAngle(angle) {
      if (vertical) pitch = angle;
      else yaw = angle;
      draw();
    }
    if (reduced.matches) { setAngle(target); return; }
    const start = performance.now();
    function animate(now) {
      const progress = Math.min(1,(now-start)/280);
      setAngle(origin+(target-origin)*(1-(1-progress)**3));
      if (progress < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  function tryWater(symbol, moveFocus = true) {
    if (goalDone) return;
    if (symbol === 'H') feedback = messages.hydrogen;
    else { atoms.push(['H',0,1]); goalDone = true; feedback = messages.water; }
    render();
    if (goalDone && moveFocus) $('#workbench summary').focus({preventScroll:true});
  }
  document.querySelectorAll('[data-water]').forEach(button => button.onclick = () => tryWater(button.dataset.water));
  $('#turn-left').onclick = () => turn(-Math.PI/4);
  $('#turn-right').onclick = () => turn(Math.PI/4);
  canvas.onkeydown = e => {
    const steps = {ArrowLeft:[-Math.PI/4], ArrowRight:[Math.PI/4], ArrowUp:[-Math.PI/9,true], ArrowDown:[Math.PI/9,true]};
    if (!Object.hasOwn(steps,e.key)) return;
    e.preventDefault();
    turn(...steps[e.key]);
  };
  $('#reset-build').onclick = () => { cancelAnimationFrame(frame); reset(); $('[data-water="O"]').focus({preventScroll:true}); };
  function startFrom(value, introduction) {
    atoms = startingPoints[value].atoms.map(atom => [...atom]);
    anchor = 0; history = []; $('#preset').value = value;
    feedback = introduction ?? (openSlots(anchor) ? messages.start : messages.filled);
    render();
  }
  $('#workbench').ontoggle = () => {
    if ($('#workbench').open && goalDone) {
      $('#bench-feedback-slot').append($('#build-feedback'));
      if (!building) {
        building = true;
        startFrom('carbon');
        return;
      }
    }
    render();
  };
  $('#reset-workbench').onclick = () => { $('#order').value = '1'; startFrom('carbon'); };
  $('#co2-challenge').onclick = () => {
    $('#order').value = '1'; startFrom('carbon',messages.challenge);
    $('#order').focus();
  };
  $('#anchor').onchange = e => pick(Number(e.target.value));
  $('#preset').onchange = e => { $('#order').value = '1'; startFrom(e.target.value); };
  $('#undo').onclick = () => {
    if (!history.length) return;
    atoms.pop(); anchor = history.pop(); feedback = messages.removed; render();
    if (!history.length) $('#starter-atoms button').focus();
  };

  for (const [symbol, element] of Object.entries(elements)) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'studio-btn secondary'; button.draggable = true;
    button.onclick = () => append(symbol);
    button.ondragstart = e => { e.dataTransfer.setData('text/plain',symbol); e.dataTransfer.effectAllowed = 'copy'; };
    $(symbol === 'H' || symbol === 'O' ? '#starter-atoms' : '#extra-atoms').append(button);
    Lab.onLang(() => { button.textContent = L(paletteLabel(symbol,element.name)); });
  }
  function hitAtom(x,y) {
    if (!screenAtoms) return;
    const rect = canvas.getBoundingClientRect();
    const hits = screenAtoms.map(([cx,cy,z,r],i) => ({i,z,r,d:Math.hypot(cx-x+rect.left,cy-y+rect.top)}));
    return hits.filter(h => h.d <= h.r).sort((a,b) => b.z-a.z)[0]
      ?? hits.filter(h => h.d <= 22).sort((a,b) => a.d-b.d)[0];
  }
  canvas.ondragover = e => { if (building && $('#workbench').open) { e.preventDefault(); canvas.classList.add('drag-over'); } };
  canvas.ondragleave = () => canvas.classList.remove('drag-over');
  canvas.ondrop = e => {
    e.preventDefault(); canvas.classList.remove('drag-over');
    const symbol = e.dataTransfer.getData('text/plain');
    if (building && $('#workbench').open && Object.hasOwn(elements,symbol)) {
      const hit = hitAtom(e.clientX,e.clientY);
      if (hit) anchor = hit.i;
      append(symbol);
    }
  };
  canvas.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) return;
    cancelAnimationFrame(frame);
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy) < 5) return;
    yaw += dx*.014; pitch = Math.max(-1.5,Math.min(1.5,pitch + dy*.012));
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,moved:true};
    draw();
  };
  canvas.onpointerup = e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) {
      const hit = hitAtom(e.clientX,e.clientY);
      if (hit && !goalDone) tryWater(atoms[hit.i][0], false);
      else if (hit) pick(hit.i);
    }
    drag = null;
  };
  canvas.onpointercancel = () => { drag = null; };
  canvas.onlostpointercapture = () => { drag = null; };

  reset();
  new ResizeObserver(draw).observe(canvas);
  Lab.onLang(() => {
    $('#turn-left').setAttribute('aria-label',L(messages.left));
    $('#turn-right').setAttribute('aria-label',L(messages.right));
    const value = $('#preset').value || 'water';
    $('#preset').replaceChildren(...Object.entries(startingPoints).map(([key,preset]) => new Option(L(preset.name),key)));
    $('#preset').value = value;
    render();
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const labels = Object.entries(elements).flatMap(([symbol,{name,slots}]) => [
      paletteLabel(symbol,name),
      ...Array.from({length:12},(_,i) => Array.from({length:slots+1},(_,n) => atomDescription(symbol,i,n))).flat()
    ]);
    for (let c = 0; c <= 12; c++) for (let h = 0; h <= 12-c; h++)
      for (let n = 0; n <= 12-c-h; n++) for (let oxygen = 0; oxygen <= 12-c-h-n; oxygen++) {
        const total = c+h+n+oxygen;
        if (!total || (total === 1 && h) || 4*c+h+3*n+2*oxygen < 2*(total-1)) continue;
        const {formula,mass} = composition({C:c,H:h,N:n,O:oxygen});
        labels.push(o(formula,formula),massLabel(mass));
      }
    Lab.registerPool([...Object.values(messages),...Object.values(startingPoints).map(p => p.name),...labels]
      .flatMap(t => [[t.en,'en'],[t.zh,'zh']]));
  }
})();
