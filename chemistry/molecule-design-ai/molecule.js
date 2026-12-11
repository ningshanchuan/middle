(() => {
  'use strict';
  const $ = Lab.$;
  const o = (en, zh) => ({en, zh});
  const L = Lab.L;
  const messages = {
    opening: o('Water has two bonds and a bend.', '水分子有两根键，呈弯曲形。'),
    vacant: o('Add a hydrogen at the dotted slot.', '在虚线圈处接上一颗氢原子。'),
    water: o('Water is back together. Turn it to see the bend.', '水分子搭好了。转一转，看看它的弯曲形状。'),
    removeHydrogen: o('Lift off a hydrogen', '取下一颗氢原子'),
    addHydrogen: o('Add the hydrogen', '接上氢原子'),
    showWater: o('Return to water', '回到水分子'),
    pause: o('Pause rotation', '暂停转动'),
    play: o('Start rotation', '开始转动'),
    full: o('That bond needs more open slots. Try a lower bond order or another anchor.', '空位不够。试试少用几根棍，或换一个连接点。'),
    limit: o('The model holds up to 12 atoms. Undo an addition or choose another starting point.', '模型最多容纳 12 个原子。撤销一步，或换一个起点。'),
    complete: o('Every slot is filled! Turn the model to see its shape.', '空位都填满了！转动模型，看看它的形状。'),
    carbonDioxide: o('You built carbon dioxide! Its two bond pulls balance along a straight line.', '搭出了二氧化碳！两边的键沿同一直线向外拉，正好抵消。'),
    added: o('Atom attached. Dotted circles show open slots on the selected atom.', '原子接上了。虚线圈标出所选原子的空位。'),
    removed: o('Last addition undone. Check the slots before you rebuild.', '已撤销上一次添加。再搭之前看看空位。'),
    start: o('Tap or drag an atom to fill a dotted slot.', '点选或拖动一种原子，把它接到虚线圈上。'),
    filled: o('This anchor is full. Choose another starting point to keep building.', '这个连接点没有空位了。试试换一个起点继续搭。'),
    challenge: o('Try forming two double bonds, one to each oxygen.', '试试用两根双键，分别接上两个氧原子。'),
    waterCaption: o('Tap the dotted slot or drag hydrogen onto it.', '点一下虚线圈，或把氢原子拖进去。'),
    doneCaption: o('Drag or use the arrow keys. Watch the angle between the hydrogen atoms.', '拖动模型或按方向键。留意两个氢原子之间的夹角。'),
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
  let atoms, anchor, waterMissing, building, feedback, history, yaw, pitch, geometry, screenAtoms, waterSlot;
  let drag = null;
  let frame = 0, orbitFrame = 0, lastTick = 0, wasInView = false;
  let orbiting = !reduced.matches;
  const orbitButton = $('#orbit');
  const waterPiece = $('#water-piece');
  const workbench = $('#workbench');

  function renderOrbit() {
    orbitButton.setAttribute('aria-pressed',String(orbiting));
    orbitButton.querySelector('span').textContent = orbiting ? 'Ⅱ' : '▶';
    const label = L(orbiting ? messages.pause : messages.play);
    orbitButton.setAttribute('aria-label',label);
    orbitButton.title = label;
  }
  function stopOrbitFrame() {
    cancelAnimationFrame(orbitFrame);
    orbitFrame = lastTick = 0;
  }
  function orbit(now) {
    if (lastTick) yaw += Math.min(now-lastTick,35)*.00048;
    lastTick = now;
    draw();
    orbitFrame = requestAnimationFrame(orbit);
  }
  function updateOrbit() {
    renderOrbit();
    if (orbiting && wasInView && !document.hidden) {
      if (!orbitFrame) orbitFrame = requestAnimationFrame(orbit);
    } else stopOrbitFrame();
  }
  function pauseOrbit() {
    orbiting = false;
    updateOrbit();
  }
  orbitButton.onclick = () => {
    cancelAnimationFrame(frame);
    orbiting = !orbiting;
    updateOrbit();
  };
  const orbitObserver = new IntersectionObserver(([entry]) => {
    wasInView = entry.isIntersecting;
    updateOrbit();
  });
  orbitObserver.observe(canvas);
  reduced.addEventListener('change', () => { if (reduced.matches) pauseOrbit(); });
  document.addEventListener('visibilitychange',updateOrbit);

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
    const marks = waterMissing || (building && workbench.open) ? anchorMarks : [];
    const fit = [...points, ...anchorMarks.map(v => v.point)];
    const center = [0,1,2].map(k => (Math.min(...fit.map(p => p[k])) + Math.max(...fit.map(p => p[k])))/2);
    const radius = Math.max(1.12,...fit.map(p => Math.hypot(...delta(p,center))));
    const unit = Math.min(width*.51,(height-48)*.56)/(radius+.38);
    const centerY = height*.52;
    const yawX = [Math.cos(yaw),0,-Math.sin(yaw)], yawZ = [Math.sin(yaw),0,Math.cos(yaw)];
    function project(point) {
      const p = delta(point,center), z = dot(p,yawZ), y = p[1];
      return [width*.5+dot(p,yawX)*unit,centerY+(y*Math.cos(pitch)-z*Math.sin(pitch))*unit,y*Math.sin(pitch)+z*Math.cos(pitch)];
    }
    const ballRadius = i => atoms[i][0] === 'H' ? Math.max(13,unit*.227) : Math.max(16,unit*.326);
    screenAtoms = points.map((point,i) => [...project(point),ballRadius(i)]);
    waterSlot = waterMissing && marks.length ? project(marks[0].point) : null;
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
      if (i === anchor && building && workbench.open) {
        ctx.beginPath(); ctx.arc(x,y,r+5,0,2*Math.PI); ctx.lineWidth = 2; ctx.strokeStyle = '#a3efc5'; ctx.stroke();
      }
      const fill = ctx.createRadialGradient(x-r*.33,y-r*.39,0,x,y,r);
      fill.addColorStop(0,shine); fill.addColorStop(.52,middle); fill.addColorStop(1,edge);
      ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI);
      ctx.fillStyle = fill;
      ctx.shadowColor = symbol === 'O' ? '#ff845b55' : '#b9ffe14d';
      ctx.shadowBlur = 21;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#f1fff545'; ctx.lineWidth = 1; ctx.stroke();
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
    $('#formula').textContent = formula;
    $('#mass').textContent = L(massLabel(mass));
    $('#polarity').textContent = polarity();
    $('#build-feedback').textContent = L(feedback);
    $('#build-feedback').toggleAttribute('data-badge',[messages.water,messages.complete,messages.carbonDioxide].includes(feedback));
    const descriptions = atoms.map(([symbol],i) => L(atomDescription(symbol,i,openSlots(i))));
    const editing = building && workbench.open;
    $('#scope-anchor').hidden = !editing;
    $('#scope-anchor').textContent = editing ? descriptions[anchor] : '';
    $('#molecule-caption').textContent = L(editing ? messages.benchCaption : waterMissing ? messages.waterCaption : messages.doneCaption);
    waterPiece.querySelector('[data-read]').textContent = L(building ? messages.showWater : waterMissing ? messages.addHydrogen : messages.removeHydrogen);
    waterPiece.draggable = waterMissing;
    $('#anchor').replaceChildren(...descriptions.map((label,i) => new Option(label,i)));
    $('#anchor').value = anchor;
    $('#undo').disabled = !history.length;
    canvas.setAttribute('aria-label', L(messages.view));
    renderOrbit();
    draw();
  }

  function reset() {
    atoms = startingPoints.water.atoms.map(atom => [...atom]);
    yaw = -.35; pitch = -.28; anchor = 0; history = []; waterMissing = false; building = false;
    feedback = messages.opening;
    workbench.open = false;
    $('#bond-tools').open = false;
    $('#preset').value = 'water';
    $('#order').value = '1';
    render();
  }

  function append(symbol) {
    if (!building || !workbench.open) return;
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
    if (!building || !workbench.open) return;
    anchor = i; feedback = openSlots(i) ? messages.selected : messages.noSlots; render();
  }

  function turn(amount, vertical = false) {
    pauseOrbit();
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

  function addHydrogen() {
    atoms.push(['H',0,1]);
    waterMissing = false;
    feedback = messages.water;
    render();
  }
  waterPiece.onclick = () => {
    pauseOrbit();
    cancelAnimationFrame(frame);
    if (building) { reset(); return; }
    if (waterMissing) { addHydrogen(); return; }
    atoms.pop();
    waterMissing = true;
    feedback = messages.vacant;
    render();
  };
  waterPiece.ondragstart = e => {
    if (!waterMissing) return;
    e.dataTransfer.setData('text/plain','H');
    e.dataTransfer.effectAllowed = 'copy';
  };
  $('#turn-left').onclick = () => turn(-Math.PI/4);
  $('#turn-right').onclick = () => turn(Math.PI/4);
  canvas.onkeydown = e => {
    const steps = {ArrowLeft:[-Math.PI/4], ArrowRight:[Math.PI/4], ArrowUp:[-Math.PI/9,true], ArrowDown:[Math.PI/9,true]};
    if (!Object.hasOwn(steps,e.key)) return;
    e.preventDefault();
    turn(...steps[e.key]);
  };
  function startFrom(value, introduction) {
    atoms = startingPoints[value].atoms.map(atom => [...atom]);
    anchor = 0; history = []; $('#preset').value = value;
    feedback = introduction ?? (openSlots(anchor) ? messages.start : messages.filled);
    render();
  }
  workbench.ontoggle = () => {
    if (workbench.open && !building) {
      pauseOrbit();
      cancelAnimationFrame(frame);
      waterMissing = false;
      building = true;
      startFrom('carbon');
      return;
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
  function hitSlot(x,y) {
    if (!waterSlot) return false;
    const rect = canvas.getBoundingClientRect();
    return Math.hypot(x-rect.left-waterSlot[0],y-rect.top-waterSlot[1]) <= 24;
  }
  canvas.ondragover = e => {
    if (waterMissing || (building && workbench.open)) {
      e.preventDefault();
      canvas.classList.add('drag-over');
    }
  };
  canvas.ondragleave = () => canvas.classList.remove('drag-over');
  canvas.ondrop = e => {
    e.preventDefault(); canvas.classList.remove('drag-over');
    const symbol = e.dataTransfer.getData('text/plain');
    const hit = hitAtom(e.clientX,e.clientY);
    if (waterMissing && symbol === 'H' && (hit?.i === 0 || hitSlot(e.clientX,e.clientY))) addHydrogen();
    if (building && workbench.open && Object.hasOwn(elements,symbol)) {
      if (hit) anchor = hit.i;
      append(symbol);
    }
  };
  canvas.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) return;
    pauseOrbit();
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
      if (waterMissing && hitSlot(e.clientX,e.clientY)) addHydrogen();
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
