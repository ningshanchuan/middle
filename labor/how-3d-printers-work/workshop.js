(() => {
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const {rect, edges, shape, slice, overhang} = window.PrintGeometry;
  const translations = [];
  function words(en,zh) {
    const pair = {en,zh};
    translations.push(pair);
    return pair;
  }
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const put = (id, pair) => setText($(id),Lab.L(pair));
  const note = {
    models: {
      cup:words('Pencil cup','笔筒'), gear:words('Toy gear','玩具齿轮'),
      bridge:words('Mini bridge','小桥'), blocks:words('Block sculpture','方块雕塑')
    },
    before:words('Miniature model','微缩模型'),
    cupTitle:words('What’s inside the cup?','切开笔筒会看到什么？'),
    otherTitle:words('What changes as you slice?','换个高度，切面会变吗？'),
    cupQuestion:words('Imagine a cut halfway up. What would you see from above?','从中间横切一刀。俯看切面，你会看到什么？'),
    otherQuestion:words('Guess first. Will a cut near the top match a cut near the base?','先猜猜：靠近顶部的切面和靠近底部的一样吗？'),
    beforeCaption:words('Picture a cut through the middle of the cup.','想象从笔筒的中间横切一刀。'),
    shapeBefore:words('Picture two cuts, one low and one high.','想象横切两刀，一刀低，一刀高。'),
    sliced:words('Slice preview','切片预览'),
    sliceCaption:words('The plane marks a horizontal cut. The small view looks straight down onto it.','平面标出横切的位置。小图显示从正上方看到的切面。'),
    topView:words('Slice from above','俯看切面'),
    toolView:words('Nozzle path from above','俯看喷嘴走线'),
    ring:words('★ The wall makes a ring! Slide down to find the solid base.','★ 筒壁围成了圆环！往下拖，找找实心底。'),
    disk:words('That’s the shape at the base. Halfway up, the hollow center leaves a ring.','实心圆在底部。切到一半高度时，中间是空的，只剩一个圆环。'),
    same:words('Both cuts match. Slide down to check the bottom slice.','两个切面一样。往下拖，看看底部的切面。'),
    different:words('The cuts differ. Slide down to see what reaches the bottom.','两个切面不一样。往下拖，看看底部有什么。'),
    cupBase:words('Here’s the solid base. Slide higher until a hole opens.','这里切到实心底。往上拖，看看小孔什么时候出现。'),
    cupHigh:words('The center is empty here. Compare the ring near the rim and near the base.','这一层的中间是空的。比比筒口和筒底附近的圆环。'),
    gear:words('The teeth and the hole for the axle appear in every slice.','每一层都能看到轮齿和装转轴的孔。'),
    bridgeFoot:words('Two separate feet appear. Keep sliding until they meet the deck.','现在只看到分开的两只桥脚。往上拖，找到桥面。'),
    bridgeDeck:words('One strip now spans both feet. A real slicer must plan for that gap.','桥面连起了两只桥脚。实际打印还得考虑桥下的空隙。'),
    block:words('Only blocks tall enough to reach the plane appear in the slice.','只有够得着切面的方块才会出现在这一层。'),
    print:words('Play print','播放打印'), pause:words('Pause','暂停'), resume:words('Resume','继续打印'), replay:words('Print again','再打印一次'),
    ready:words('Ready to print','准备打印'), running:words('Printing','正在打印'), paused:words('Paused','已暂停'), finished:words('★ Print complete','★ 打印完成'),
    readyNote:words('The build plate holds the first layer.','打印平台托住第一层。'),
    pauseNote:words('Orange shows the plastic just laid down. Dashed white marks travel.','橙色是刚挤出的塑料。白色虚线表示空走。'),
    raised:words('The nozzle rose to the next layer height.','喷嘴升到了这一层的高度。'),
    fed:words('The nozzle moved and laid down a thread of plastic.','喷嘴一边移动，一边挤出一条塑料。'),
    traveled:words('The nozzle moved without feeding plastic.','喷嘴只移动，没有挤出塑料。'),
    runNote:words('Watch the nozzle lay down a line, then move to the next one.','看喷嘴画完一条线，再移向下一条。'),
    stepNote:words('One more layer is down. The next one starts slightly higher.','又叠好了一层。下一层会从高一点的位置开始。'),
    doneNote:words('★ The last layer is down. All those flat paths made a solid shape.','★ 最后一层叠好了。一条条平面走线变成了立体形状。'),
    printCaption:words('Follow the orange nozzle as it builds from the plate upward. Playback is sped up.','留意橙色喷嘴怎样从平台向上叠层。播放已加速。'),
    tune:words('Inside one layer','一层的内部'),
    tuneCaption:words('Compare the inner lines. The thick outlines are walls.','比比内部的细线。粗轮廓是外壁。'),
    tuneCupCaption:words('Look inside the miniature cup’s base. Thick outlines are walls.','看看微缩笔筒底座的内部。粗轮廓是外壁。'),
    tuneGuessStart:words('Starting pattern','起始网纹'),
    tuneCurrent:words('Current pattern','当前网纹'),
    tuneMore:words('★ Tighter spacing adds more lines inside. Now slide to test another fill.','★ 网纹排得越密，内部的线就越多。拖动滑块再试一种。'),
    tuneClose:words('Look how many more lines fit! Slide to see them spread apart again.','看，里面多了不少线！往回拖，看看线条怎样再分开。'),
    baseline:words('Starting point saved. Change one setting and compare the two marks.','起点已记下。改一项设置，再比较两个标记。'),
    faster:words('Less time than the baseline. Check what happened to strength and finish.','比起始设置更快了。再看看抗压指数和表面台阶有什么变化。'),
    slower:words('More time than the baseline. Compare the strength score and the surface steps.','比起始设置耗时更长。比比抗压指数和表面台阶。'),
    tied:words('The estimates round to the same time. Compare the paths or surface steps.','估算用时四舍五入后相同。比比走线或斜面台阶。'),
    tuneWin:words('★ Higher score and less time in this model.','★ 这次模拟得分更高，用时还更短。'),
    finishCaption:words('Magnified slope. The dashed line shows a perfectly smooth slope.','放大的斜面。虚线表示完全平滑的斜面。'),
    finishMore:words('★ More steps fit in the same height. Each step is smaller.','★ 同样的高度能排下更多台阶，每级都更矮。'),
    finishFewer:words('Look again. Each step is smaller, so more fit in the same height.','再仔细看：每级台阶变矮了，同样的高度能排下更多级。'),
    paper:words('0.10 mm is about as thick as a sheet of paper.','0.10 毫米约是一张纸的厚度。'),
    saved:words('✓ Starting point updated','✓ 已更新起点'),
    layerLabel:words('Current layer','当前层'),
    layerTotal:words('Total layers','总层数'),
    chartCurrent:words('Current','当前'),
    chartSaved:words('Saved','起点'),
    hangNear:words('Close. Fresh plastic can droop when there’s empty air underneath.','再想想：刚挤出的塑料下面是空的，容易下垂。'),
    hangYes:words('You spotted the ledge! Fresh plastic may sag over empty air.','你找到了伸出去的那一段！刚挤出的塑料悬空容易下垂。'),
    hangRisk:words('The striped edge is an overhang. It sticks out past the layer below.','带条纹的边就是悬垂。它伸到了下一层的边缘之外。'),
    hangSafe:words('No flagged edges at this angle in the model. Keep turning to check the back.','模型在这个角度没有标出风险边。接着转，看看背面。'),
    hangDone:words('★ It lies on its back. The build plate now supports the long edge.','★ 挂钩翻到背面了。长边现在由打印平台托住。'),
    hangPlate:words('Look for stripes under the ledge. Turn the hook to see when they disappear.','找找伸出部分下方的条纹。转动挂钩，看看它们何时消失。'),
    hangSupported:words('Dashed columns are temporary supports. Think of them as scaffolding.','虚线柱是临时支撑，就像脚手架。'),
    oneTry:words('Try another material','换种材料试试'), matched:words('✓ Good match','✓ 配对成功'),
    allJobs:words('★ All four jobs matched','★ 四个任务全部配对成功'),
    tile:words('Block','方块'),
    meta:words('Slice a model, trace the nozzle, and test printing settings.','给模型切片，跟着喷嘴走，再动手试试不同的打印设置。')
  };

  const methods = [words('Filament (FDM)','线材挤出（FDM）'),words('Resin (SLA)','树脂光固化（SLA）'),
    words('Metal powder (SLM)','金属粉末熔融（SLM）'),words('Concrete extrusion','混凝土挤出')];
  const jobs = [
    {name:words('A wrist-powered hand','靠手腕带动的辅助手'),
      caption:words('Look for the separate fingers and palm. They’re printed as parts.','找找分开的手指和手掌。它们是分开打印的零件。'),
      clue:words('This design uses a spool of plastic to make lightweight parts. Pick a printer.','这个设计用一卷塑料做轻便的零件。该选哪种打印机？'),
      why:words('A hot nozzle melts filament and lays it down. e-NABLE uses printed parts in assistive hands.','热喷嘴熔化线材，再一层层挤出。e-NABLE 的辅助手就用到了打印零件。'),
      hint:words('Look for the machine that takes a solid plastic strand.','找用固态塑料线材的那台机器。'),
      url:'https://enablingthefuture.org/wrist-powered/', source:words('See e-NABLE’s printed hands ↗','看看 e-NABLE 的打印辅助手 ↗')},
    {name:words('A tiny game figure','一枚迷你棋子'),
      caption:words('Notice the little ridges on the crown.','留意王冠上细小的凸棱。'),
      clue:words('A bath of liquid and a spot of light can make those tiny ridges.','一槽液体加上一束光，就能做出这些细纹。'),
      why:words('A laser hardens selected spots in liquid resin. SLA can capture fine details.','激光让液态树脂的指定位置变硬。光固化能做出细小的纹路。'),
      hint:words('Find the method that starts with a liquid resin bath.','找从一槽液态树脂开始的那种方法。'),
      url:'https://www.nist.gov/additive-manufacturing/research-areas/technologies',source:words('See how NIST describes resin printing ↗','看看 NIST 怎样介绍树脂打印 ↗')},
    {name:words('A rocket engine part','火箭发动机部件'),
      caption:words('The holes in the injector feed propellants into the engine.','喷注器上的孔把推进剂送进发动机。'),
      clue:words('This part must handle rocket-engine heat. A laser melts a bed of powder.','这个部件要能承受火箭发动机的高温。激光熔化粉床上的材料。'),
      why:words('A laser melts each metal layer onto the last. NASA tested injectors made this way.','激光把每层金属熔到上一层上。美国航天局测试过这样制造的喷注器。'),
      hint:words('Look for a metal powder bed and a laser.','找同时用金属粉末和激光的那台机器。'),
      url:'https://www.nasa.gov/news-release/sparks-fly-as-nasa-pushes-the-limits-of-3-d-printing-technology/',source:words('Read about NASA’s injector test ↗','了解美国航天局的喷注器试验 ↗')},
    {name:words('Walls for a house','房屋墙体'),
      caption:words('The horizontal lines show stacked ribbons of concrete.','一条条横纹是叠起来的混凝土。'),
      clue:words('A big nozzle pipes wet building mix, like piping frosting onto a cake.','大喷嘴挤出湿的建筑材料，就像往蛋糕上挤奶油。'),
      why:words('A large nozzle lays ribbons of concrete. A Tsinghua team printed walls for a farmhouse in Hebei.','大喷嘴挤出一条条混凝土。清华大学的团队用它打印了河北一栋农宅的墙体。'),
      hint:words('Think about the material walls are built from.','想想建墙用的是什么材料。'),
      url:{en:'https://www.arch.tsinghua.edu.cn/info/NEWS/2316',zh:'https://www.tsinghua.edu.cn/info/1182/101633.htm'},
      source:words('See the farmhouse at Tsinghua University ↗','到清华大学看看这栋农宅 ↗')}
  ];

  const originalBlocks = [0,0,0,0, 0,8,4,0, 2,6,4,2, 0,2,0,0];
  const defaults = {height:.2,infill:20,walls:2,pattern:'lines'};
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {step:'slice', model:'cup', blocks:[...originalBlocks], guess:null, movedCut:false,
    layer:29, done:0, progress:-1, raf:0, supportGuess:null, supports:false, job:0, choice:null,
    baseline:null, tuneGuess:null, finishGuess:null, compareNote:null, printNote:null, codeNote:null,
    ...defaults};
  let body, plan, printOptions, stageImage, previewChart;

  const modelCtx = canvasContext('model-art');
  const cutCtx = canvasContext('slice-art');
  const supportCtx = canvasContext('overhang-art');
  const jobCtx = canvasContext('job-art');
  const backing = document.createElement('canvas');
  backing.width = modelCtx.canvas.width;
  backing.height = modelCtx.canvas.height;
  const bg = backing.getContext('2d');
  bg.scale(2,2);

  function canvasContext(id) {
    const ctx = $(id).getContext('2d');
    ctx.scale(2,2);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return ctx;
  }

  function path(ctx, points, close = false) {
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(p => ctx.lineTo(...p));
    if (close) ctx.closePath();
  }

  function polygon(ctx, points, fill, stroke, width = 1) {
    ctx.beginPath();
    path(ctx,points,true);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function line(ctx, a, b, color, width = 1) {
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b);
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }

  function dot(ctx,x,y,r,fill,stroke) {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.4; ctx.stroke(); }
  }

  const iso = ([x,y], z = 0) => [270 + (x-y)*6.08, 235 + (x+y)*2.29 - z*9.6];
  const topView = ([x,y]) => [52+x*2.85,52-y*2.85];
  const paintColors = {wall:'#d8b4ff',fill:'#8ce5c6'};

  function drawMachine(ctx) {
    ctx.clearRect(0,0,550,350);
    const frame = [[65,252],[65,71],[253,6],[468,72],[468,250]];
    ctx.beginPath(); path(ctx,frame);
    ctx.strokeStyle = '#1c142e'; ctx.lineWidth = 18; ctx.stroke();
    ctx.strokeStyle = '#53416f'; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = '#8c77ae'; ctx.lineWidth = 1; ctx.stroke();
    const plate = rect(-22,-20,44,40);
    polygon(ctx, plate.map(p => iso(p,-1.35)), '#171127','#7960a8');
    polygon(ctx, plate.map(p => iso(p)), '#32254b','#9c81c7',1.2);
    for (let x = -20; x <= 20; x += 4) {
      line(ctx,iso([x,-20]),iso([x,20]),'#604f80',.75);
    }
    for (let y = -20; y <= 20; y += 4) line(ctx,iso([-22,y]),iso([22,y]),'#604f80',.75);
    line(ctx,iso([-22,20],-.65),iso([22,20],-.65),'#8568ab');
    line(ctx,iso([22,-20],-.65),iso([22,20],-.65),'#8568ab');
    for (const p of plate) dot(ctx,...iso(p.map(v => v*.92)),2.7,'#d2b9fd','#51416b');
    ctx.fillStyle = '#110b2177';
    ctx.beginPath(); ctx.ellipse(270,237,112,32,0,0,Math.PI*2); ctx.fill();
  }

  function drawSolid(ctx, ceiling, ghost = false) {
    if (ceiling <= 0) return;
    const count = Math.max(1,Math.ceil(ceiling / state.height - 1e-8));
    for (let i = 0; i < count; i++) {
      const z = Math.min(ceiling,(i+1)*state.height), low = i*state.height;
      const contours = body.contours((z+low)/2);
      const top = contours.map(poly => poly.map(p => iso(p,z)));
      top.forEach((outline,n) => edges(outline).forEach(([a,b],j) => {
        if (b[0] >= a[0]) return;
        const poly = contours[n], p = poly[j], q = poly[(j+1) % poly.length];
        const hue = 254 + 12 * (Math.atan2(q[1]-p[1],q[0]-p[0]) / Math.PI);
        const light = 43 + 15 * (p[1]-q[1]) / Math.hypot(p[1]-q[1],p[0]-q[0]);
        polygon(ctx,[a,b,iso(q,low),iso(p,low)],ghost ? `hsla(${hue},58%,66%,.25)` : `hsl(${hue},59%,${light}%)`);
        if (!ghost) line(ctx,a,b,'#e4cbff26',.7);
      }));
      if (i < count - 1) continue;
      ctx.beginPath();
      top.forEach(points => path(ctx,points,true));
      ctx.fillStyle = ghost ? '#a693e836' : '#9273d9'; ctx.fill('evenodd');
      ctx.strokeStyle = ghost ? '#d2b5ff57' : '#ddc5ff'; ctx.lineWidth = 1.1; ctx.stroke();
    }
  }

  function drawPlane(ctx, layer) {
    const z = (layer.z + layer.low) / 2;
    polygon(ctx,rect(-17,-15,34,30).map(p => iso(p,z)), '#9ef0d13a','#8ce5c6',1.2);
    ctx.beginPath(); layer.contours.forEach(poly => path(ctx,poly.map(p => iso(p,z)),true));
    ctx.fillStyle = '#96ead36e'; ctx.fill('evenodd');
    ctx.strokeStyle = '#b5f9df'; ctx.lineWidth = 1.75; ctx.stroke();
  }

  function nozzle(ctx, location, z, active) {
    const [x,y] = iso(location,z);
    const railY = y-34;
    line(ctx,[71,railY],[463,railY],'#241938',10);
    line(ctx,[71,railY-2],[463,railY-2],'#8b7dab',2);
    ctx.beginPath(); ctx.moveTo(x,y-48); ctx.bezierCurveTo(x-15,y-97,x+90,y-127,401,23);
    ctx.strokeStyle = '#f6a965'; ctx.lineWidth = 2.6; ctx.stroke();
    const shade = ctx.createLinearGradient(x-20,y-52,x+23,y-23);
    shade.addColorStop(0,'#ffe2aa'); shade.addColorStop(.5,'#f8ad64'); shade.addColorStop(1,'#b75a49');
    ctx.beginPath(); ctx.roundRect(x-20,y-49,40,29,6);
    ctx.fillStyle = shade; ctx.fill(); ctx.strokeStyle = '#ffcf89'; ctx.lineWidth = 1; ctx.stroke();
    dot(ctx,x,y-35,8,'#3a2548','#fce5bd'); dot(ctx,x,y-35,3,'#ddb19c');
    polygon(ctx,[[x-7,y-20],[x+7,y-20],[x+5,y-8],[x,y],[x-5,y-8]],'#ffd08a','#fff0cb');
    if (active) dot(ctx,x,y,3.2,'#fff5c5');
  }

  function drawPath(ctx, move, project, color, width, fraction = 1) {
    const end = move.to.map((v,i) => move.from[i]+(v-move.from[i])*fraction);
    line(ctx,project(move.from),project(end),color,width);
  }

  function drawSlice(layer, active = -1, fraction = 0) {
    cutCtx.clearRect(0,0,104,104);
    cutCtx.beginPath(); layer.contours.forEach(poly => path(cutCtx,poly.map(topView),true));
    cutCtx.fillStyle = '#8ce5c660'; cutCtx.fill('evenodd');
    cutCtx.strokeStyle = '#a4eddb'; cutCtx.lineWidth = 1.15; cutCtx.stroke();
    if (state.step === 'slice') return;
    for (let i = 0; i < active; i++) {
      const move = layer.paths[i];
      if (move.kind !== 'travel') drawPath(cutCtx,move,topView,'#f6b172',1.1);
    }
    const move = layer.paths[active];
    if (!move) return;
    if (move.kind === 'travel') cutCtx.setLineDash([2,2]);
    drawPath(cutCtx,move,topView,move.kind === 'travel' ? '#fff6f3' : '#ffac68',1.5,fraction);
    cutCtx.setLineDash([]);
  }

  function drawInfill(layer) {
    const ctx = modelCtx;
    const points = layer.contours.flat();
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
    const scale = Math.min(12, 422 / (Math.max(...xs) - Math.min(...xs)), 265 / (Math.max(...ys) - Math.min(...ys)));
    const project = ([x,y]) => [275+(x-midX)*scale,175-(y-midY)*scale];
    ctx.clearRect(0,0,550,350);
    for (let x = 37; x <= 513; x += 17) {
      for (let y = 22; y <= 328; y += 17) dot(ctx,x,y,1,'#a28bc64a');
    }
    ctx.beginPath();
    layer.contours.forEach(poly => path(ctx,poly.map(project),true));
    ctx.fillStyle = '#513b73'; ctx.fill('evenodd');
    ctx.strokeStyle = '#9079bd'; ctx.lineWidth = 1.4; ctx.stroke();
    layer.paths.forEach(move => {
      if (move.kind !== 'travel') drawPath(ctx,move,project,paintColors[move.kind],scale * (move.kind === 'wall' ? .31 : .19));
    });
  }

  function drawModel() {
    const {layers} = plan;
    const preview = state.step === 'slice' && state.guess;
    const tuning = state.step === 'tune';
    const printing = state.step === 'print';
    const finished = state.done === layers.length;
    const index = tuning ? Math.min(layers.length-1,state.model === 'cup' ? Math.floor(.8/state.height) : Math.floor(layers.length/2)) :
      printing ? Math.min(state.done,layers.length-1) : state.layer;
    const layer = layers[index];
    $('slice-window').hidden = !(preview || printing);
    if (tuning) { drawInfill(layer); return; }
    const base = printing ? (state.done ? layers[state.done-1].z : 0) : body.top;
    const key = [state.step,base,index,preview];
    // Cache the bed and stack. Only the current traces and nozzle move within a layer.
    if (!stageImage || !key.every((value,i) => value === stageImage[i])) {
      drawMachine(bg);
      drawSolid(bg,base,Boolean(preview));
      if (preview) drawPlane(bg,layer);
      stageImage = key;
    }
    modelCtx.clearRect(0,0,550,350);
    modelCtx.drawImage(backing,0,0,550,350);
    if (!printing || finished) {
      if (preview || printing) drawSlice(layer,printing && finished ? layer.paths.length : -1);
      return;
    }
    const active = Math.min(layer.paths.length-1, Math.floor(state.progress));
    const fraction = state.progress - active;
    if (active < 0) {
      nozzle(modelCtx,layer.paths[0].from,layer.low + (layer.z-layer.low)*fraction,false);
      drawSlice(layer);
      if ($('code-peek').open) showCode(layer,-1);
      return;
    }
    const project = p => iso(p,layer.z);
    const move = layer.paths[active];
    for (let i = 0; i < active; i++) {
      const previous = layer.paths[i];
      if (previous.kind !== 'travel') drawPath(modelCtx,previous,project,'#b994ee',2.05);
    }
    if (move.kind === 'travel') modelCtx.setLineDash([5,5]);
    drawPath(modelCtx,move,project,move.kind === 'travel' ? '#fff4ed' : '#ffb977',2.5,fraction);
    modelCtx.setLineDash([]);
    const position = move.to.map((v,i) => move.from[i]+(v-move.from[i])*fraction);
    nozzle(modelCtx,position,layer.z,move.kind !== 'travel');
    drawSlice(layer,active,fraction);
    if ($('code-peek').open) showCode(layer,active);
  }

  const zh = () => Lab.lang === 'zh';
  const mm = value => `${value}${zh() ? ' 毫米' : ' mm'}`;
  const min = value => `${value.toFixed(1)}${zh() ? ' 分钟' : ' min'}`;
  const layerCount = (n,count) => zh() ? `第 ${n} 层，共 ${count} 层` : `Layer ${n} of ${count}`;
  const options = () => ({height:state.height,infill:state.infill,walls:state.walls,pattern:state.pattern});
  const score = ({infill,walls}) => Math.round(16 + 13*walls + 42*Math.sqrt(infill/100));
  const current = () => ({...options(),minutes:plan.minutes,strength:score(options())});
  const symbol = () => state.done === plan.layers.length ? note.finished : state.raf ? note.running :
    state.done || state.progress > -1 ? note.paused : note.ready;

  function refreshPlan(resetChart = true) {
    cancelPrint();
    body = shape(state.model,state.blocks);
    printOptions = options();
    plan = slice(body,printOptions);
    state.done = 0;
    state.progress = -1;
    state.printNote = null;
    state.codeNote = null;
    state.layer = Math.floor((plan.layers.length-1)/2);
    stageImage = null;
    if (resetChart) previewChart = null;
    $('cut').max = plan.layers.length;
    $('cut').value = state.layer+1;
    $('infill').value = state.infill;
    $('height').value = state.height;
    $('walls').value = state.walls;
    $('pattern').value = state.pattern;
    renderBench();
  }

  function sliceFeedback() {
    if (state.model === 'cup') {
      if (!state.movedCut) return note[state.guess];
      const l = plan.layers[state.layer];
      return l.contours.length === 1 ? note.cupBase : note.cupHigh;
    }
    const low = plan.layers[0].contours, high = plan.layers.at(-1).contours;
    if (!state.movedCut) return JSON.stringify(low) === JSON.stringify(high) ? note.same : note.different;
    if (state.model === 'bridge') return plan.layers[state.layer].contours.length === 2 ? note.bridgeFoot : note.bridgeDeck;
    return state.model === 'gear' ? note.gear : note.block;
  }

  function renderPrintStats() {
    const finished = state.done === plan.layers.length;
    put('stage-state',symbol());
    put('play-print',finished ? note.replay : state.raf ? note.pause : state.done || state.progress > -1 ? note.resume : note.print);
    put('print-feedback',finished ? note.doneNote : state.raf ? note.runNote : state.printNote ||
      (state.done || state.progress > -1 ? note.pauseNote : note.readyNote));
    $('code-feedback').hidden = !state.codeNote;
    if (state.codeNote) put('code-feedback',state.codeNote);
    $('next-layer').setAttribute('aria-disabled',String(finished));
    $('next-code').setAttribute('aria-disabled',String(finished));
    $('layer-stat').textContent = layerCount(Math.min(state.done+1,plan.layers.length),plan.layers.length);
  }

  function renderBench() {
    const {step,model} = state;
    const inSlice = step === 'slice', inPrint = step === 'print', tuning = step === 'tune';
    const canSlice = Boolean(state.guess);
    const tuned = tuning && Boolean(state.tuneGuess);
    all('[data-step]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.step === step)));
    for (const name of ['slice','print','tune']) $(`step-${name}`).hidden = name !== step;
    all('[data-guess], [data-shape-guess]').forEach(button => button.setAttribute('aria-pressed',String(
      (button.dataset.guess || button.dataset.shapeGuess) === state.guess)));
    all('[data-tune-guess]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.tuneGuess === state.tuneGuess)));
    all('[data-model]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.model === model)));
    $('slice-choices').hidden = model !== 'cup';
    $('shape-choices').hidden = model === 'cup';
    $('slice-why').hidden = !canSlice;
    $('slice-controls').hidden = !canSlice;
    put('slice-title',model === 'cup' ? note.cupTitle : note.otherTitle);
    put('slice-intro',model === 'cup' ? note.cupQuestion : note.otherQuestion);
    if (canSlice) put('slice-why',sliceFeedback());
    const {low,z:top} = plan.layers[state.layer];
    const z = (low+top)/2;
    $('cut-value').textContent = mm(z.toFixed(2));
    $('cut').setAttribute('aria-valuetext',`${mm(z.toFixed(2))} · ${layerCount(state.layer+1,plan.layers.length)}`);
    $('infill-value').textContent = `${state.infill}%`;
    $('infill').setAttribute('aria-valuetext',`${state.infill}%`);
    put('model-name',note.models[model]);
    put('stage-state',inSlice ? canSlice ? note.sliced : note.before : tuning ? tuned ? note.tuneCurrent : note.tuneGuessStart : symbol());
    put('model-caption',inSlice ? canSlice ? note.sliceCaption : model === 'cup' ? note.beforeCaption : note.shapeBefore :
      tuning ? model === 'cup' ? note.tuneCupCaption : note.tuneCaption : note.printCaption);
    put('slice-window-label',inPrint ? note.toolView : note.topView);
    $('builder').hidden = model !== 'blocks';
    if (model === 'blocks') renderBlocks();
    $('tune-controls').hidden = !tuned;
    $('tune-more').hidden = !tuned;
    $('print-metrics').hidden = !inPrint && !tuned;
    $('tradeoff').hidden = !tuned;
    $('strength-metric').hidden = !tuned;
    $('finish-metric').hidden = !tuned;
    put('layer-stat-label',tuned ? note.layerTotal : note.layerLabel);
    $('time-stat').textContent = min(plan.minutes);
    if (inPrint) renderPrintStats();
    if (inPrint && state.done === plan.layers.length && $('code-peek').open) {
      const last = plan.layers.at(-1);
      showCode(last,last.paths.length);
    }
    if (tuned) {
      $('layer-stat').textContent = plan.layers.length;
      $('strength-stat').textContent = `${score(printOptions)} / 100`;
      $('finish-stat').textContent = mm(state.height.toFixed(2));
      renderChart();
    }
    drawModel();
  }

  function setStep(step, focusHeading = false) {
    cancelPrint();
    state.step = step;
    renderBench();
    if (focusHeading) {
      const heading = $(`step-${step}`).querySelector('h2');
      heading.tabIndex = -1;
      heading.focus();
    }
  }

  function renderBlocks() {
    all('#tiles button').forEach((button,i) => {
      const value = state.blocks[i];
      button.textContent = value ? mm(value) : '＋';
      button.setAttribute('aria-label',`${Lab.L(note.tile)} ${i+1}, ${mm(value)}`);
      button.toggleAttribute('data-height',value > 0);
      button.style.setProperty('--block-shade',`${value*8}%`);
    });
  }

  function cancelPrint() {
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
  }

  function resetPrint() {
    cancelPrint();
    state.done = 0;
    state.progress = -1;
    state.printNote = null;
    state.codeNote = null;
    renderBench();
  }

  function playPrint() {
    if (state.raf) { cancelPrint(); renderPrintStats(); return; }
    if (state.done === plan.layers.length) resetPrint();
    if (motion.matches) { nextLayer(); return; }
    state.printNote = null;
    state.codeNote = null;
    let last = 0;
    function frame(now) {
      const layer = plan.layers[state.done];
      const dt = last ? Math.min(40,now-last) : 0;
      last = now;
      const slowLead = state.done === 0 && state.progress < 5;
      const duration = Math.max(110, 10600/plan.layers.length);
      state.progress += dt * (slowLead ? 1/310 : (layer.paths.length+1)/duration);
      if (state.progress >= layer.paths.length) {
        state.done++;
        state.progress = -1;
        if (state.done === plan.layers.length) {
          state.raf = 0;
          renderBench();
          return;
        }
        $('layer-stat').textContent = layerCount(state.done+1,plan.layers.length);
        drawModel();
      } else drawModel();
      state.raf = requestAnimationFrame(frame);
    }
    state.raf = requestAnimationFrame(frame);
    renderPrintStats();
  }

  function nextLayer() {
    if (state.done >= plan.layers.length) return;
    cancelPrint();
    state.done++;
    state.progress = -1;
    state.printNote = note.stepNote;
    state.codeNote = null;
    renderBench();
  }

  function nextCommand() {
    if (state.done >= plan.layers.length) return;
    cancelPrint();
    const active = Math.floor(state.progress);
    const layer = plan.layers[state.done];
    const feedback = active < 0 ? note.raised : layer.paths[active].kind === 'travel' ? note.traveled : note.fed;
    state.progress = active+1;
    if (state.progress === layer.paths.length) {
      state.done++;
      state.progress = -1;
    }
    state.printNote = null;
    state.codeNote = feedback;
    renderBench();
  }

  function codeFor(move) {
    const [x,y] = move.to.map(v => (v+55).toFixed(2));
    const coords = `X${x} Y${y}`;
    return move.kind === 'travel' ? `G0 ${coords} F${move.feed*60}` :
      `G1 ${coords} E${move.e.toFixed(4)} F${move.feed*60}`;
  }

  function showCode(layer,i) {
    const root = $('code-lines');
    const start = Math.max(0, Math.min(i-1,layer.paths.length-3));
    const lines = ['G21', 'G90', 'M83', `G0 Z${layer.z.toFixed(2)} F450`, ...layer.paths.slice(start,start+3).map(codeFor)];
    const selected = i < 0 ? 3 : i < layer.paths.length ? i-start+4 : -1;
    const signature = [selected,...lines].join('|');
    if (root.dataset.signature === signature) return;
    root.dataset.signature = signature;
    root.replaceChildren(...lines.map((text,j) => {
      const code = document.createElement('code');
      code.textContent = text;
      if (j === selected) { code.className = 'active'; code.setAttribute('aria-current','step'); }
      return code;
    }));
  }

  function renderChart() {
    const active = current(), saved = state.baseline;
    put('compare',state.compareNote || (active.minutes < saved.minutes && active.strength > saved.strength ? note.tuneWin :
      active.minutes < saved.minutes ? note.faster : active.minutes > saved.minutes ? note.slower : note.tied));
    $('saved-feedback').hidden = state.compareNote !== note.baseline;
    put('saved-feedback',note.saved);
    $('finish-controls').hidden = !state.finishGuess;
    $('finish-why').hidden = !state.finishGuess;
    all('[data-finish-guess]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.finishGuess === state.finishGuess)));
    put('finish-why',state.finishGuess === 'more' ? note.finishMore : note.finishFewer);
    put('finish-caption',state.finishGuess && state.height === .1 ? note.paper : note.finishCaption);
    if (!previewChart) {
      const walls = state.walls === 3 ? 2 : state.walls+1;
      previewChart = [state.walls,walls].map(w => [10,20,30,40,50,60].map(infill => {
        const settings = {...printOptions,infill,walls:w};
        return {...settings,minutes:slice(body,settings).minutes,strength:score(settings)};
      }));
    }
    const series = previewChart;
    const legend = ({walls}) => zh() ? `${walls} 圈外壁` : `${walls} ${walls === 1 ? 'wall' : 'walls'}`;
    $('chart-solid').textContent = legend(series[0][0]);
    $('chart-dashed').textContent = legend(series[1][0]);
    const steps = Math.round(1.2/state.height);
    const stair = Array.from({length:steps},() =>
      `h${282/steps}v${-53/steps}`).join(' ');
    $('finish-art').innerHTML = `<path d="M9 63 ${stair} V68H9Z" fill="var(--surface)"/><path d="M9 63 ${stair}" fill="none" stroke="var(--print-accent)" stroke-width="2.5"/><path d="M9 63L291 10" fill="none" stroke="var(--ink-2)" stroke-dasharray="4 5"/>`;
    const maxTime = Math.max(5,Math.ceil(Math.max(active.minutes,saved?.minutes || 0,...series.flat().map(row => row.minutes))/5)*5);
    const points = ({minutes,strength}) => [40 + minutes/maxTime*310, 140-strength/100*126];
    let graphic = '';
    for (const tick of [0,25,50,75,100]) {
      const y = points({minutes:0,strength:tick})[1];
      graphic += `<path d="M40 ${y}H350" stroke="var(--line)"/><text x="34" y="${y+5}" text-anchor="end">${tick}</text>`;
    }
    for (const tick of [0, maxTime/5, maxTime*2/5, maxTime*3/5, maxTime*4/5, maxTime]) {
      const x = points({minutes:tick,strength:0})[0];
      graphic += `<path d="M${x} 14V140" stroke="var(--line)"/><text x="${x}" y="159" text-anchor="middle">${tick}</text>`;
    }
    series.forEach((group,i) => {
      const color = i ? 'var(--ink-2)' : 'var(--print-accent)';
      graphic += `<polyline points="${group.map(row => points(row).join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" ${i ? 'stroke-dasharray="5 4"' : ''}/>`;
      graphic += group.map(row => {
        const [x,y] = points(row);
        return `<circle cx="${x}" cy="${y}" r="3.8" fill="${color}"/>`;
      }).join('');
    });
    if (saved) {
      const [x,y] = points(saved);
      graphic += `<rect x="${x-5}" y="${y-5}" width="10" height="10" rx="1" fill="var(--ink)"/>`;
    }
    const [x,y] = points(active);
    graphic += `<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="var(--surface)" stroke-width="5"/><circle cx="${x}" cy="${y}" r="8" fill="none" stroke="var(--print-accent)" stroke-width="2.5"/>`;
    $('chart-art').innerHTML = `<g fill="var(--ink-2)" font-family="Nunito, sans-serif" font-size="19" font-weight="800">${graphic}</g>`;
    const tableRow = (row, label = '') =>
      `<tr><td>${label}</td><td>${row.infill}%</td><td>${row.walls}</td><td>${row.minutes.toFixed(1)}</td><td>${row.strength}</td></tr>`;
    $('chart-rows').innerHTML = tableRow(active,Lab.L(note.chartCurrent)) + tableRow(saved,Lab.L(note.chartSaved)) +
      series.flat().map(row => tableRow(row)).join('');
  }

  function renderSupport() {
    const degrees = +$('tilt').value, view = overhang(degrees), guessed = Boolean(state.supportGuess);
    const ctx = supportCtx;
    const mid = (Math.min(...view.points.map(p => p[0]))+Math.max(...view.points.map(p => p[0])))/2;
    const project = ([x,z]) => [275 + (x-mid)*18.2, 246-z*12];
    ctx.clearRect(0,0,550,276);
    for (let x = 52; x < 508; x += 18) line(ctx,[x,37],[x,246],'#75619b43',.65);
    for (let y = 48; y < 246; y += 18) line(ctx,[47,y],[503,y],'#75619b43',.65);
    polygon(ctx,[[57,246],[493,246],[508,258],[42,258]],'#554674','#aa94d1',1.4);
    line(ctx,[42,261],[508,261],'#271a42',5);
    if (guessed && state.supports) {
      ctx.setLineDash([5,5]);
      view.columns.forEach(([a,b]) => line(ctx,project(a),project(b),'#8ce5c6',2.4));
      ctx.setLineDash([]);
    }
    const gradient = ctx.createLinearGradient(120,236,385,60);
    gradient.addColorStop(0,'#7153b0'); gradient.addColorStop(1,'#b596ed');
    polygon(ctx,view.points.map(project),gradient,'#e2c9ff',2.3);
    ctx.save(); ctx.beginPath(); path(ctx,view.points.map(project),true); ctx.clip();
    for (let y = 51; y < 246; y += 5) line(ctx,[100,y],[450,y],'#3922664a',1.3);
    ctx.restore();
    if (guessed) {
      view.risky.forEach(([a,b]) => line(ctx,project(a),project(b),'#522c4c',8));
      ctx.setLineDash([5,5]);
      view.risky.forEach(([a,b]) => line(ctx,project(a),project(b),'#ff979b',5));
      ctx.setLineDash([]);
    }
    $('support-why').hidden = !guessed;
    $('support-controls').hidden = !guessed;
    all('[data-support-guess]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.supportGuess === state.supportGuess)));
    $('support-toggle').setAttribute('aria-pressed',String(state.supports));
    $('tilt-value').textContent = `${degrees}°`;
    $('tilt').setAttribute('aria-valuetext',zh() ? `${degrees} 度` : `${degrees} degrees`);
    if (guessed) {
      put('support-why',state.supportGuess === 'base' ? note.hangYes : note.hangNear);
      put('support-result',degrees === 90 ? note.hangDone : view.risky.length ? note.hangRisk : note.hangSafe);
    }
    $('overhang-caption').textContent = guessed ? Lab.L(state.supports && view.risky.length ? note.hangSupported : note.hangPlate) :
      zh() ? $('overhang-caption').dataset.zh : $('overhang-caption').dataset.en;
  }

  function drawJob(index) {
    const ctx = jobCtx;
    ctx.clearRect(0,0,450,260);
    const pale = '#f3dfff', core = '#a385dc', shade = '#674f9f', gold = '#ffbb77', green = '#85debb';
    function poly(points,fill,stroke = pale) { polygon(ctx,points,fill,stroke,1.3); }
    function beam(x,y,w,h,fill = core) {
      ctx.beginPath(); ctx.roundRect(x,y,w,h,Math.min(w,h)*.26);
      ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = pale; ctx.lineWidth = 1.5; ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(225,214,117+i*17,19+i*4,0,0,Math.PI*2);
      ctx.strokeStyle = '#a294c634'; ctx.lineWidth = 1; ctx.stroke();
    }
    dot(ctx,100,83,3,green); dot(ctx,344,114,2,pale); dot(ctx,331,64,3,gold); dot(ctx,122,155,2,pale);
    if (index === 0) {
      ctx.save(); ctx.translate(221,142); ctx.rotate(.21);
      [[-48,-60,21,44],[-23,-82,23,56],[4,-101,24,69],[33,-77,22,54]].forEach(([x,y,w,h],i) => {
        beam(x,y,w,h,i%2 ? core : shade); beam(x+1,y+h+4,w-2,23,core);
        dot(ctx,x+w/2,y+h-5,3,gold);
      });
      poly([[-48,-9],[55,-10],[43,59],[-26,65]],core);
      poly([[-43,8],[-62,-15],[-84,-7],[-78,14],[-44,32]],shade);
      beam(-28,68,70,20,shade);
      for (const x of [-32,-8,15,39]) line(ctx,[x,3],[x*.7,53],gold,1.8);
      ctx.restore();
    } else if (index === 1) {
      const glow = ctx.createLinearGradient(135,192,290,79);
      glow.addColorStop(0,'#704aad'); glow.addColorStop(1,'#dfb3f7');
      poly([[152,200],[159,184],[175,181],[182,166],[191,117],[180,106],[177,72],[195,88],[207,58],[224,85],[241,53],[254,86],[274,70],[270,106],[260,116],[265,166],[274,180],[289,184],[298,200]],glow);
      for (const y of [111,121,160,174,186,195]) line(ctx,[y < 174 ? 190 : 169,y],[y < 174 ? 262 : 281,y],pale,1.2);
      poly([[225,125],[238,143],[224,158],[210,142]],'#e9c3fd');
      for (const [x,y] of [[177,72],[207,58],[241,53],[274,70]]) dot(ctx,x,y,5,gold);
    } else if (index === 2) {
      const metal = ctx.createLinearGradient(113,108,333,182);
      metal.addColorStop(0,'#cebbec'); metal.addColorStop(.54,'#a48dbc'); metal.addColorStop(1,'#514166');
      ctx.fillStyle = '#66527f'; ctx.beginPath(); ctx.ellipse(222,176,107,35,0,0,Math.PI*2); ctx.fill();
      ctx.fillRect(115,133,214,43);
      ctx.beginPath(); ctx.ellipse(222,132,107,45,0,0,Math.PI*2);
      ctx.fillStyle = metal; ctx.fill(); ctx.strokeStyle = pale; ctx.lineWidth = 1.8; ctx.stroke();
      const holes = [0,1,2].flatMap(r => Array.from({length: r ? r*8 : 1}, (_,i) => {
        const a = i/(r*8 || 1)*Math.PI*2; return [222+Math.cos(a)*r*38,132+Math.sin(a)*r*16];
      }));
      holes.forEach(([x,y]) => dot(ctx,x,y,4.4,'#402e57','#ebd7f5'));
      for (const y of [155,163,170,177]) {
        ctx.beginPath(); ctx.ellipse(222,y,105,34,0,0,Math.PI); ctx.strokeStyle = '#dfc8f25c'; ctx.lineWidth = 1.3; ctx.stroke();
      }
    } else {
      poly([[112,181],[228,223],[342,178],[342,108],[230,147],[112,110]],shade);
      poly([[112,110],[221,47],[342,108],[230,148]],core);
      poly([[142,108],[221,64],[311,107],[228,132]],'#33274e','#d7bcf3');
      poly([[230,148],[342,108],[342,178],[230,222]],'#9675c7');
      for (let k = 1; k < 8; k++) {
        const y = k*8.5;
        line(ctx,[112,110+y],[230,148+y],'#debfee',1.4);
        line(ctx,[230,148+y],[342,108+y],'#f2d5ff',1.4);
      }
      poly([[153,157],[185,168],[185,207],[153,196]],'#34284e');
      poly([[266,156],[316,138],[316,165],[266,183]],'#3f365b');
      line(ctx,[291,147],[291,173],gold,1.5);
    }
  }

  function renderJob() {
    const job = jobs[state.job], answered = state.choice !== null, correct = state.job === state.choice;
    const last = correct && state.job === jobs.length-1;
    $('job-count').textContent = zh() ? `任务 ${state.job+1} / ${jobs.length}` : `Job ${state.job+1} of ${jobs.length}`;
    put('job-name',job.name); put('job-clue',job.clue); put('job-caption',job.caption);
    all('#job-choices button').forEach(button => {
      const i = Number(button.dataset.method);
      setText(button,Lab.L(methods[i]));
      button.setAttribute('aria-pressed',String(i === state.choice));
      button.setAttribute('aria-disabled',String(correct));
    });
    $('job-feedback').hidden = !answered;
    $('job-source').hidden = !correct;
    $('another-job').hidden = !correct || last;
    $('reset-jobs').hidden = !state.job && !answered;
    if (answered) {
      put('job-result',last ? note.allJobs : correct ? note.matched : note.oneTry);
      put('job-why',correct ? job.why : job.hint);
      put('job-source',job.source);
      $('job-source').href = typeof job.url === 'string' ? job.url : Lab.L(job.url);
    }
    drawJob(state.job);
    if (correct) {
      const ctx = jobCtx;
      dot(ctx,371,53,17,'#96ead3');
      line(ctx,[364,53],[369,58],'#211a3d',2.8);
      line(ctx,[369,58],[379,47],'#211a3d',2.8);
    }
  }

  const B = (en,zh) => ({en,zh});
  const quiz = [
    {q:B('You cut a hollow pencil cup halfway up. What does that slice look like?','在空心笔筒的中间横切一刀，切面是什么形状？'),
      options:[B('A ring','圆环'),B('A solid disk','实心圆'),B('A straight line','一条直线'),B('A pair of dots','两个点')],answer:0,
      explain:B('The wall surrounds an empty center. Near the bottom, the slice can be solid.','筒壁围着空心。切到靠近底部时，切面可以是实心的。')},
    {q:B('What does a slicer do first with a digital model?','切片软件拿到数字模型后，先做什么？'),
      options:[B('Splits it into thin cross-sections','把它分成许多薄层'),B('Measures the hardness of the plastic','测量塑料硬度'),B('Sends a picture to the motor','给电机发图片'),B('Turns it into a single thick layer','把它变成一层厚厚的材料')],answer:0,
      explain:B('The slicer plans a route for each thin cross-section and writes movement instructions.','切片软件为每层规划路线，再写成移动指令。')},
    {q:B('What does E control in this lab’s G1 commands?','本实验的 G1 指令里，E 控制什么？'),
      options:[B('How much filament is fed','送入多少线材'),B('How far the nozzle rises','喷嘴升高多少'),B('How long the fan has run','风扇已经转了多久'),B('How many walls the part has','零件有几圈外壁')],answer:0,
      explain:B('X and Y give the destination. In relative mode, E gives the filament length for that move.','X 和 Y 给出终点。在相对挤出模式下，E 是这一步送入的线材长度。')},
    {q:B('Same shape, thinner layers. What usually happens?','形状相同，改用更薄的层，通常会怎样？'),
      options:[B('Smoother curves and more layers to print','曲面更平滑，要打印的层数更多'),B('Bigger steps and fewer layers','台阶更大，要打印的层数更少'),B('Exactly the same layer count','层数完全一样'),B('The nozzle stops moving sideways','喷嘴不再水平移动')],answer:0,
      explain:B('Think of shallow stairs. You need more steps to reach the same height.','想象台阶变矮了。要到同样的高度，就得多走几级。')},
    {q:B('What changes when you raise infill but keep the same wall count?','外壁圈数不变，提高填充率会怎样？'),
      options:[B('More material goes inside','内部材料增多'),B('The outside grows wider','外形变宽'),B('Each wall disappears','外壁消失'),B('The nozzle stops feeding plastic','喷嘴停止送料')],answer:0,
      explain:B('More infill adds internal lines and often takes longer. Wall count is a separate setting.','提高填充率会增加内部走线，通常也更耗时。外壁圈数可以单独调整。')},
    {q:B('Why did the hook need fewer supports after turning onto its back?','挂钩翻到背面后，为什么需要的支撑变少了？'),
      options:[B('The long edge now rests on the plate','长边现在贴着打印平台'),B('Tilting makes the plastic colder','旋转会使塑料变冷'),B('The printer skips the shelf','打印机会跳过伸出去的部分'),B('The layer height doubles','层高变成了两倍')],answer:0,
      explain:B('Orientation changes which faces point down and what fresh plastic can rest on.','摆放方向改变了哪些面朝下，也改变了下方哪里能托住刚挤出的塑料。')},
    {q:B('Which method uses a laser to harden liquid resin?','哪种方法用激光让液态树脂变硬？'),
      options:[B('SLA','树脂光固化（SLA）'),B('Filament extrusion','塑料线材挤出'),B('Concrete extrusion','混凝土挤出'),B('Laser melting of metal powder','金属粉末激光熔融')],answer:0,
      explain:B('SLA cures a liquid. Metal powder printing instead melts selected spots in dry powder.','光固化让液体变硬。金属粉末打印则熔化干粉中的指定位置。')},
    {q:B('How can you test the effect of adding one wall?','怎样检验多打一圈外壁的影响？'),
      options:[B('Save a baseline and change only the wall count','记下起始设置，只改外壁圈数'),B('Change walls, infill, and layer height together','同时改外壁、填充率和层高'),B('Switch to a different shape and a different printer','换形状，也换打印机'),B('Compare two prints with identical settings','比较两次设置完全相同的打印')],answer:0,
      explain:B('Changing one setting helps you tell what caused the difference.','一次只改一项，才容易判断变化是由什么引起的。')}
  ];

  const readSelector = 'h1,h2,h3,p,figcaption,summary,small,button,label,output,code,th,td,.print-stage-top b,.print-stage-top span,.print-slice-window span,.print-metrics span,.print-metrics strong,.chart-x,.chart-y,.print-chart-key span,.qtext,.feedback,.explain,a,select';
  function readText(node) {
    if (node.matches('select')) return node.selectedOptions[0].textContent;
    const clone = node.cloneNode(true);
    clone.querySelectorAll('rt,rp,.py,[aria-hidden="true"],output,.qtext small').forEach(el => el.remove());
    return clone.textContent.replace(/[\p{Extended_Pictographic}\uFE0F★✓▶↗]/gu,' ').replace(/\s+/g,' ').trim();
  }

  function visibleRows(root) {
    return [...root.querySelectorAll(readSelector)].filter(node => {
      if (node.matches('.speak') || !node.getClientRects().length) return false;
      const closed = node.closest('details:not([open])');
      return !closed || node.closest('summary') === closed.firstElementChild;
    }).map(node => [readText(node) || node.getAttribute('aria-label'),Lab.lang]);
  }

  let reading = 0;
  function readPanel(root) {
    const batch = ++reading;
    const lang = Lab.lang;
    const parts = [...new Set(visibleRows($(root)).map(([value]) => value).filter(Boolean))];
    function next(i) {
      if (i < parts.length && reading === batch && lang === Lab.lang) {
        Lab.speak(parts[i],{lang,onend:ok => { if (ok) next(i+1); }});
      }
    }
    next(0);
  }

  function registerReading() {
    // Fixed state messages, captions, control labels and collapsed teaching text are available to the recording crawler.
    function flatten(html) {
      const node = document.createElement('div');
      node.innerHTML = html.replace(/<br\s*\/?>/gi,' ');
      return readText(node);
    }
    const statics = all('.print-skip, main [data-zh], main [data-zh-html], .print-hero [data-zh], .print-hero [data-zh-html]').map(el =>
      B(el.dataset.en ?? flatten(el.dataset.enHtml || el.innerHTML), el.dataset.zh ?? flatten(el.dataset.zhHtml)));
    const rows = pairs => pairs.flatMap(pair => [[flatten(pair.en),'en'],[flatten(pair.zh),'zh']]);
    const {right,wrong,nextQ,again,q,done} = Lab.UI;
    const format = (pair, key, value) => B(pair.en.replace(key,value),pair.zh.replace(key,value));
    const quizStates = [];
    for (let i = 1; i <= quiz.length; i++) quizStates.push(format(format(q,'{n}',i),'{t}',quiz.length));
    for (let i = 0; i <= quiz.length; i++) quizStates.push(format(format(done,'{s}',i),'{t}',quiz.length));
    const jobCounts = jobs.map((_,i) => B(`Job ${i+1} of ${jobs.length}`,`任务 ${i+1} / ${jobs.length}`));
    const fixedValues = [right,nextQ,again,...quizStates,...jobCounts];
    Lab.readAll(() => [...rows([...translations,...statics,...fixedValues]), ...visibleRows($('lesson'))]);
    Lab.registerPool(() => rows(quiz.flatMap(item => [item.q,...item.options,item.explain,
      B(wrong.en+item.options[item.answer].en,wrong.zh+item.options[item.answer].zh)])));
  }

  all('[data-step]').forEach(b => b.onclick = () => setStep(b.dataset.step));
  all('[data-jump]').forEach(b => b.onclick = () => setStep(b.dataset.jump,true));
  function resetSlice(guess) {
    state.guess = guess;
    state.movedCut = false;
    state.layer = guess && state.model !== 'cup' ? plan.layers.length-1 : Math.floor((plan.layers.length-1)/2);
    $('cut').value = state.layer+1;
    renderBench();
  }
  all('[data-guess]').forEach(b => b.onclick = () => resetSlice(b.dataset.guess));
  all('[data-shape-guess]').forEach(b => b.onclick = () => resetSlice(b.dataset.shapeGuess));
  $('reset-slice').onclick = () => {
    resetSlice(null);
    (state.model === 'cup' ? $('slice-choices') : $('shape-choices')).firstElementChild.focus();
  };
  $('cut').oninput = () => { state.layer = +$('cut').value-1; state.movedCut = true; renderBench(); };
  function changeModel() {
    state.guess = null;
    state.tuneGuess = null;
    state.baseline = null;
    state.infill = defaults.infill;
    state.movedCut = false;
    refreshPlan();
  }
  all('[data-model]').forEach(b => b.onclick = () => {
    if (state.model === b.dataset.model) return;
    state.model = b.dataset.model;
    $('build-feedback').hidden = true;
    changeModel();
  });
  for (let i = 0; i < state.blocks.length; i++) {
    const button = document.createElement('button'); button.type = 'button';
    button.onclick = () => {
      const height = (state.blocks[i]+2)%10;
      const last = height === 0 && state.blocks.filter(Boolean).length === 1;
      $('build-feedback').hidden = !last;
      if (last) return;
      state.blocks[i] = height;
      changeModel();
    };
    $('tiles').append(button);
  }
  $('reset-blocks').onclick = () => {
    $('build-feedback').hidden = true;
    state.blocks = [...originalBlocks];
    changeModel();
  };
  $('play-print').onclick = playPrint;
  $('reset-print').onclick = resetPrint;
  $('next-layer').onclick = nextLayer;
  $('next-code').onclick = nextCommand;
  $('code-peek').ontoggle = () => { if ($('code-peek').open && state.step === 'print') renderBench(); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.raf) { cancelPrint(); renderPrintStats(); }
  });
  motion.addEventListener('change', () => {
    if (state.raf) cancelPrint();
    if (state.step === 'print') renderBench();
  });
  all('[data-tune-guess]').forEach(button => button.onclick = () => {
    if (state.tuneGuess) return;
    state.tuneGuess = button.dataset.tuneGuess;
    state.baseline = current();
    state.infill = Math.min(60,state.infill+20);
    state.compareNote = state.tuneGuess === 'longer' ? note.tuneMore : note.tuneClose;
    refreshPlan(false);
    $('infill').focus();
  });
  all('[data-finish-guess]').forEach(button => button.onclick = () => {
    if (state.finishGuess) return;
    state.finishGuess = button.dataset.finishGuess;
    state.height = .1;
    state.compareNote = null;
    refreshPlan();
    $('height').focus();
  });
  for (const key of Object.keys(defaults)) {
    $(key).oninput = () => {
      state[key] = key === 'pattern' ? $(key).value : +$(key).value;
      state.compareNote = null;
      refreshPlan(key !== 'infill');
    };
  }
  $('save-baseline').onclick = () => { state.baseline = current(); state.compareNote = note.baseline; renderChart(); };
  $('reset-tune').onclick = () => {
    Object.assign(state,defaults,{baseline:null,tuneGuess:null,finishGuess:null,compareNote:null});
    $('tune-more').open = false;
    $('tune-more').querySelector('details').open = false;
    refreshPlan();
    $('tune-choices').firstElementChild.focus();
  };
  all('[data-support-guess]').forEach(b => b.onclick = () => {
    state.supportGuess = b.dataset.supportGuess;
    $('tilt').value = 0;
    state.supports = false;
    renderSupport();
  });
  $('tilt').oninput = renderSupport;
  $('support-toggle').onclick = () => { state.supports = !state.supports; renderSupport(); };
  $('support-reset').onclick = () => {
    state.supportGuess = null; state.supports = false; $('tilt').value = 0; renderSupport();
    all('[data-support-guess]')[0].focus();
  };
  for (const i of [2,0,3,1]) {
    const button = document.createElement('button');
    button.className = 'btn ghost'; button.type = 'button';
    button.dataset.method = i;
    button.onclick = () => {
      if (state.choice === state.job) return;
      state.choice = i;
      renderJob();
    };
    $('job-choices').append(button);
  }
  function goToJob(index) {
    state.job = index;
    state.choice = null;
    renderJob();
    if (!motion.matches) $('job-art').animate([{opacity:.72,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});
    $('job-name').tabIndex = -1;
    $('job-name').focus();
  }
  $('another-job').onclick = () => goToJob(state.job+1);
  $('reset-jobs').onclick = () => goToJob(0);
  $('bench-read').onclick = () => readPanel('slicer');
  $('support-read').onclick = () => readPanel('overhang');
  $('job-read').onclick = () => readPanel('job-card');
  $('quiz-read').onclick = () => readPanel('print-quiz');

  Lab.quiz($('print-quiz'),quiz,{count:quiz.length});
  const quizBox = $('print-quiz');
  const quizQuestion = quizBox.querySelector('.qtext');
  const nextQuestion = quizBox.querySelector('.qnext');
  quizQuestion.tabIndex = -1;
  quizBox.querySelector('.feedback').setAttribute('role','status');
  quizBox.querySelector('.opts').addEventListener('click',event => {
    if (event.target.closest('button.opt')) nextQuestion.focus();
  });
  nextQuestion.addEventListener('click',() => quizQuestion.focus());
  registerReading();
  refreshPlan();
  const translatedAttrs = all('[data-zh-alt], [data-zh-aria-label]').map(el => {
    const attr = el.hasAttribute('data-zh-alt') ? 'alt' : 'aria-label';
    return {el,attr,en:el.getAttribute(attr),zh:el.getAttribute(`data-zh-${attr}`)};
  });
  Lab.onLang(() => {
    reading++;
    document.querySelector('meta[name="description"]').content = Lab.L(note.meta);
    translatedAttrs.forEach(entry => entry.el.setAttribute(entry.attr,zh() ? entry.zh : entry.en));
    renderBench(); renderSupport(); renderJob();
  });
})();
