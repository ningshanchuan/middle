(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const $ = id => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const lakes = [
    {
      origin: pair('Volcanic collapse', '火山塌陷'),
      title: pair('A steep rim around a deep bowl', '一圈陡壁围住深盆'),
      body: pair('About 7,700 years ago, Mount Mazama erupted. Magma drained from its underground chamber. The summit lost support and collapsed. The large hollow it left is called a caldera.',
        '约 7700 年前，马扎马山喷发。地下岩浆房里的岩浆大量涌出。山顶失去支撑，向下塌陷。塌陷形成的大型洼地叫破火山口。'),
      evidence: pair('Move the line away from the middle. The cut gets narrower. Near the middle, the steep walls face each other across a broad floor.',
        '把切线移离湖心，切到的水面会变窄。回到中间，能看到两侧陡壁夹着较宽的湖底。'),
      scale: pair('The model is 12 km wide. The profile depth scale runs from 0 to 650 m.', '模型横向范围为 12 千米，剖面水深刻度为 0 到 650 米。'),
      regions: pair('The slider moves from the north rim (top) toward the south rim (bottom).', '滑块从北侧湖缘（图上方）移向南侧湖缘（图下方）。'),
      width: 12, depth: 594, max: 650,
      // At equal intervals along the lake: left bank, right bank, relative depth.
      bands: [[.46,.49,.05],[.31,.66,.29],[.20,.76,.64],[.14,.83,.92],[.12,.86,.99],[.15,.88,1],[.19,.83,.90],[.25,.76,.68],[.33,.65,.37],[.48,.51,.05]],
      floor: [[0,0],[.08,.24],[.21,.77],[.35,.92],[.47,1],[.61,.93],[.77,.97],[.91,.54],[1,0]],
      land: '#b8a073', rock: '#6f4b36', water: '#62cee2', deep: '#155b8c',
      routes: [
        { button: pair('↓ Rain and snow', '↓ 雨雪补给'), title: pair('Rain and snow feed the lake', '雨雪为湖泊补水'),
          detail: pair('Rain falls into the caldera. Snow on the slopes melts and runs toward the lake. No river brings water in from beyond the rim.', '雨落入破火山口。山坡上的积雪融化，融水流进湖里。没有河流从湖缘外流入。'),
          points: [[.34,.21],[.385,.375],[.455,.435],[.53,.52]] },
        { button: pair('⇢ Seepage', '⇢ 渗漏'), title: pair('Some water seeps through rock', '部分湖水渗入岩层'),
          detail: pair('Some water likely seeps through porous rock below the north shore. Some also evaporates. Crater Lake has no river outlet.', '部分湖水可能从北岸下方有孔隙的岩层渗走。还有一部分湖水会蒸发。火山口湖没有河流出口。'),
          points: [[.53,.53],[.55,.36],[.58,.265],[.66,.15],[.72,.125]] }
      ]
    },
    {
      origin: pair('Tectonic rifting', '地壳拉伸与断陷'),
      title: pair('A long, deep basin with a steeper side', '一侧较陡的狭长湖盆'),
      body: pair('Earth’s outer rock layer, the crust, slowly stretched. Rock blocks moved along fractures called faults. Some blocks dropped, creating a long low area called a rift.',
        '这里的地壳，也就是地球外层的岩石，缓慢拉伸。岩块沿着称为断层的裂面移动。部分岩块下沉，形成狭长的低地，也就是裂谷。'),
      evidence: pair('Look for the steep side and the gentler side. Faults mapped along the shore and under the lake help explain that uneven shape.',
        '比较湖底两侧的坡度，一侧陡，一侧缓。科学家在湖岸和湖底测出了断层，有助于解释这种形状。'),
      scale: pair('The model is 100 km wide. The profile depth scale runs from 0 to 1,800 m.', '模型横向范围为 100 千米，剖面水深刻度为 0 到 1800 米。'),
      regions: pair('The slider moves from the southwest end (top) toward the northeast end (bottom).', '滑块从西南端（图上方）移向东北端（图下方）。'),
      width: 100, depth: 1642, max: 1800,
      bands: [[.265,.29,.07],[.18,.55,.42],[.14,.67,.81],[.20,.88,.59],[.26,.81,.86],[.31,.98,1],[.37,.91,.88],[.44,.97,.64],[.48,.85,.56],[.62,.65,.07]],
      floor: [[0,0],[.09,.54],[.22,.93],[.36,1],[.52,.96],[.66,.72],[.82,.38],[.94,.10],[1,0]],
      land: '#ae9b82', rock: '#574b49', water: '#8de0df', deep: '#17657e',
      routes: [
        { button: pair('↓ Selenga River', '↓ 色楞格河'), title: pair('The Selenga flows into Baikal', '色楞格河流入贝加尔湖'),
          detail: pair('Water from slopes feeds the Selenga. It splits into channels at the lake. Sand and mud build up there, forming a low area called a delta.', '坡面流下的水汇入色楞格河。河流在入湖口分成多条水道。泥沙在这里堆积，形成低平的三角洲。'),
          points: [[.77,.83],[.755,.74],[.67,.72],[.61,.63],[.57,.56],[.505,.56]] },
        { button: pair('⇢ Angara River', '⇢ 安加拉河'), title: pair('The Angara flows out of Baikal', '安加拉河流出贝加尔湖'),
          detail: pair('Many rivers feed Baikal. The Angara is its only river outlet. It carries lake water away toward the Yenisei River.', '多条河流汇入贝加尔湖，安加拉河是唯一流出湖泊的河流，湖水沿它流向叶尼塞河。'),
          points: [[.38,.63],[.32,.66],[.275,.62],[.25,.47],[.163,.405],[.08,.29]] }
      ]
    },
    {
      origin: pair('Glacial erosion', '冰川侵蚀'),
      title: pair('A lowland widened by ice', '冰川拓宽的低地'),
      body: pair('A thick sheet of ice moved over this land. Rocks dragged beneath it scraped the ground. The ice widened and deepened older river valleys. Water collected as the ice retreated.',
        '厚厚的冰盖从陆地上移过。冰底拖着的石块刮擦地面，使原有的河谷变宽、变深。冰盖退去，水留在低地里，汇集成湖。'),
      evidence: pair('Slide the cut from west to east. The western basin is much shallower. On Kelleys Island, deep grooves in solid rock record the movement of the ice.',
        '把切线从西向东移。西部湖盆浅得多。凯利斯岛基岩上有深深的刻痕，记录了冰川的移动。'),
      scale: pair('The model is 110 km wide. The profile depth scale runs from 0 to 75 m.', '模型横向范围为 110 千米，剖面水深刻度为 0 到 75 米。'),
      regions: pair('The slider moves from the western end (top) toward the eastern end (bottom).', '滑块从西端（图上方）移向东端（图下方）。'),
      width: 110, depth: 64, max: 75,
      bands: [[.41,.44,.045],[.16,.70,.13],[.14,.75,.16],[.16,.91,.32],[.095,.87,.40],[.13,.82,.40],[.21,.91,.55],[.26,.84,1],[.29,.78,.58],[.53,.56,.05]],
      floor: [[0,0],[.13,.20],[.27,.64],[.45,.91],[.60,1],[.80,.78],[.91,.38],[1,0]],
      land: '#bfab75', rock: '#6c5944', water: '#94e1d8', deep: '#297b8b',
      routes: [
        { button: pair('↓ Detroit River', '↓ 底特律河'), title: pair('The Detroit River feeds the west end', '底特律河从西端汇入'),
          detail: pair('About 80% of Lake Erie’s inflow comes through the Detroit River. That water drains from the upper Great Lakes.', '伊利湖约八成的流入水量来自底特律河。这些水来自上游的几个大湖。'),
          points: [[.10,.31],[.13,.39],[.17,.42],[.202,.50],[.28,.55],[.38,.57]] },
        { button: pair('⇢ Niagara River', '⇢ 尼亚加拉河'), title: pair('The Niagara carries water toward Ontario', '尼亚加拉河把湖水带向安大略湖'),
          detail: pair('The Niagara River drains Erie at the eastern end. It flows over Niagara Falls on its way to Lake Ontario.', '尼亚加拉河从伊利湖东端带走湖水，经过尼亚加拉瀑布流入安大略湖。'),
          points: [[.58,.51],[.69,.46],[.765,.415],[.81,.385],[.818,.29],[.88,.225],[.94,.204]] }
      ]
    }
  ];

  const questions = [
    {
      q: pair('On a cross-section, which feature marks the lake floor?', '在剖面图上，哪里表示湖底？'),
      options: [pair('The boundary between the water and the rock below it', '湖水与下方岩土的交界'), pair('The top of the water', '湖水的上边缘'), pair('The drainage divide', '分水岭')],
      answer: 0, explain: pair('The lake floor lies where water meets the ground below it. The top edge is the water surface.', '湖水和下方岩土的交界就是湖底。湖水的上边缘是湖面。')
    },
    {
      q: pair('Which process created the hollow at Crater Lake?', '哪种过程形成了火山口湖的洼地？'),
      options: [pair('A river cut through a ridge', '河流切穿山脊'), pair('A volcanic summit collapsed during an eruption', '火山喷发时山顶塌陷'), pair('A glacier melted in a valley', '冰川在山谷里融化')],
      answer: 1, explain: pair('Magma escaped during Mount Mazama’s eruption. The summit collapsed and formed a caldera.', '马扎马山喷发时大量岩浆涌出，山顶塌陷，形成了破火山口。')
    },
    {
      q: pair('Which clue best supports a rift origin for Baikal?', '哪条线索最能说明贝加尔湖由地壳断陷形成？'),
      options: [pair('A river enters the lake', '有河流汇入湖里'), pair('The lake freezes in winter', '湖面冬天结冰'), pair('Rock layers are offset along faults beside the basin', '湖盆边缘的岩层沿断层错开')],
      answer: 2, explain: pair('Displaced layers show that blocks of crust moved. Downward movement between faults helped make space for the lake.', '错开的岩层说明地壳岩块移动过。沿断层下沉的岩块为湖水留下了空间。')
    },
    {
      q: pair('Which observation shows the direct action of moving ice near Lake Erie?', '伊利湖附近的哪种现象直接记录了冰的移动？'),
      options: [pair('Parallel glacial grooves in bedrock', '基岩上平行的冰川擦痕'), pair('Water flowing over Niagara Falls today', '今天流过尼亚加拉瀑布的水'), pair('A long shoreline in a satellite image', '卫星图像上的狭长湖岸')],
      answer: 0, explain: pair('Rock dragged by moving ice cut grooves into the bedrock. The grooves run along the line of ice movement.', '冰川拖着石块，在基岩上划出刻痕。刻痕的走向和冰川移动的路线一致。')
    },
    {
      q: pair('Two raindrops fall on opposite sides of a drainage divide. Where can they go?', '两滴雨分别落在分水岭两侧。它们可能流向哪里？'),
      options: [pair('Both must flow into the same lake', '一定会流入同一座湖'), pair('They can drain to different rivers or lakes', '可能流向不同的河流或湖泊'), pair('Both must flow uphill to the divide', '一定会向上流到分水岭')],
      answer: 1, explain: pair('A divide separates neighboring catchments. Surface water flows downhill on each side.', '分水岭隔开相邻的流域。两侧的地表水分别顺着各自的坡面向低处流。')
    },
    {
      q: pair('Where does Crater Lake’s water come from and how does it leave?', '火山口湖的水从哪里来？又怎样离开？'),
      options: [pair('In through the Angara River, out through the Selenga', '从安加拉河流入，从色楞格河流出'), pair('In through the Detroit River, out over Niagara Falls', '从底特律河流入，经尼亚加拉瀑布流出'), pair('In as rain and snow, out by seepage and evaporation', '雨雪补给，经渗漏和蒸发离开')],
      answer: 2, explain: pair('Water enters the old volcanic hollow as rain and snow. It can leave through rock pores or as vapor.', '雨雪为早已形成的火山洼地补水。湖水可以渗入岩石孔隙，也可以变成水汽离开。')
    },
    {
      q: pair('You move the cut and the width reading gets smaller. What does that mean?', '移动切线后，显示的宽度变小了。这说明什么？'),
      options: [pair('The lake level fell while you moved the line', '移动切线时湖面下降了'), pair('The new cut crosses a narrower part of the lake', '新切线穿过的那段湖面较窄'), pair('The whole lake has shrunk', '整座湖缩小了')],
      answer: 1, explain: pair('Each line crosses the same lake in a different place. Width is the distance between the two banks on that cut.', '切线在同一座湖的不同位置通过。剖切宽度是这条切线上两侧湖岸之间的距离。')
    },
    {
      q: pair('A photo shows a long, narrow lake. What could help explain how its basin formed?', '航拍图上有一座狭长的湖。怎样判断它的湖盆成因？'),
      options: [pair('Compare a depth profile with clues in nearby rocks', '把水深剖面与附近岩石中的线索对照'), pair('Classify every long lake as glacial', '把所有狭长湖泊都归为冰川湖'), pair('Use the color of the lake to find its age', '根据湖水颜色判断湖泊年龄')],
      answer: 0, explain: pair('Baikal and Erie are both long. They differ in depth and geology. Profiles and rock evidence distinguish their histories.', '贝加尔湖和伊利湖都很狭长，水深和地质条件却相差很大。剖面和岩石能提供成因线索。')
    },
    {
      q: pair('The depth marker is at 100 meters. Which lake floor is entirely above the marker?', '把标线移到 100 米。哪座湖的整个湖底都比标线浅？'),
      options: [pair('Crater Lake', '火山口湖'), pair('Lake Baikal', '贝加尔湖'), pair('Lake Erie', '伊利湖')],
      answer: 2, explain: pair('Erie reaches only 64 meters. Both Crater Lake and Baikal have areas deeper than 100 meters.', '伊利湖最深处只有 64 米。火山口湖和贝加尔湖都有深于 100 米的地方。')
    },
    {
      q: pair('The Buha River flows into Qinghai Lake. What does this tell us?', '布哈河流入青海湖。这说明了什么？'),
      options: [pair('One way water enters the lake today', '今天湖水的一种来源'), pair('How the basin first formed', '湖盆最初是怎样形成的'), pair('The maximum depth of the lake', '全湖的最大水深')],
      answer: 0, explain: pair('The river explains an inflow. Fault movement helped shape the hollow that holds the water.', '布哈河给青海湖补水。断层运动参与塑造了容纳湖水的洼地。')
    }
  ];

  const pause = pair('Pause the drop', '暂停水滴');
  const play = pair('Play the drop', '播放水滴');
  const replay = pair('Replay the drop', '重放水滴');
  const showStart = pair('Show route start', '查看水路起点');
  const showEnd = pair('Show route end', '查看水路终点');
  const sweep = pair('Play the sweep', '播放剖切演示');
  const pauseSweep = pair('Pause the sweep', '暂停剖切演示');
  const fullscreenText = [pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏')];
  const reachText = [
    pair('All three lakes reach this depth.', '三座湖都能达到这个深度。'),
    pair('Crater Lake and Lake Baikal reach this depth.', '火山口湖和贝加尔湖能达到这个深度。'),
    pair('Only Lake Baikal reaches this depth.', '只有贝加尔湖能达到这个深度。'),
    pair('This marker is deeper than all three lakes.', '三座湖都达不到这个深度。')
  ];
  const labels = {
    'lake-gallery': pair('Choose a lake to explore', '选择一座湖泊'),
    'slice-lakes': pair('Lake for terrain profile', '选择湖盆剖面'),
    'water-lakes': pair('Lake for water routes', '选择湖泊水路'),
    'route-options': pair('Water route', '选择水路'),
    'profile-key': pair('Map and profile legend', '俯视图和剖面图的图例'),
    'chart-link': pair('Open full NOAA bathymetry chart', '打开 NOAA 完整水深图')
  };
  const chartAlt = pair('NOAA map of Lake Erie showing the broad shallow west and the darker deep east.',
    'NOAA 的伊利湖水深图显示，西部浅水区宽广，东部较深、颜色较深。');
  const gallery = $('lake-gallery');
  const heroInput = $('hero-position');
  const cutInput = $('slice-position');
  const dropInput = $('drop-progress');
  const depthMarker = $('depth-marker');
  const depthBars = $('depth-bars');
  const map = $('lake-map');
  const profile = $('lake-profile');
  const waterMap = $('water-map');
  const waterButtons = [$('in-route'), $('out-route')];
  const thumbnailCanvases = Array.from(gallery.querySelectorAll('canvas'));
  const cuts = [54, 56, 79];
  const sweepDuration = 4400;
  let cutFrame = 0, sweepStart = 0, sweepElapsed = 0, sweepVisible = false;
  let sweepActive = !motion.matches, sweepOrigin = cuts[0];
  let lakeIndex = 0, waterIndex = 0, routeIndex = 0;
  let progress = 0, playing = !motion.matches, waterVisible = false, lastFrame = 0, frame = 0;

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const depthText = (number) => pair(number.toLocaleString('en-US') + ' m', number.toLocaleString('zh-CN') + ' 米');
  const widthText = (number) => pair(number + ' km', number + ' 千米');
  const cutMetrics = (lake, position) => {
    const [left, right, depth] = bandAt(lake, position / 100);
    return [
      widthText(Number(((right - left) * lake.width).toFixed(1))),
      depthText(Math.round(depth * lake.depth))
    ];
  };
  function bandAt(lake, t) {
    const u = clamp(t, 0, 1) * (lake.bands.length - 1);
    const i = Math.min(Math.floor(u), lake.bands.length - 2);
    const blend = (1 - Math.cos((u - i) * Math.PI)) / 2;
    return lake.bands[i].map((v, k) => mix(v, lake.bands[i + 1][k], blend));
  }

  function canvasContext(canvas, width, height) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const actualWidth = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const actualHeight = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== actualWidth || canvas.height !== actualHeight) {
      canvas.width = actualWidth;
      canvas.height = actualHeight;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(actualWidth / width, 0, 0, actualHeight / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return ctx;
  }

  function line(ctx, points, color, width = 1, dash = []) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function polygon(ctx, points, fill, edge, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function gradient(ctx, y0, y1, first, last) {
    const color = ctx.createLinearGradient(0, y0, 0, y1);
    color.addColorStop(0, first);
    color.addColorStop(1, last);
    return color;
  }

  function landscape(ctx, width, height) {
    ctx.fillStyle = gradient(ctx, 0, height, '#294c3e', '#102a28');
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 11; i++) {
      const points = Array.from({length: 27}, (_, k) => {
        const x = k * width / 26;
        const y = i * height / 9 + 10 * Math.sin(k * .4 + i * .38) + 5 * Math.sin(k * .76);
        return [x, y];
      });
      line(ctx, points, '#c6d9a32b');
    }
  }

  function outline(lake, x0, y0, width, height) {
    const left = [], right = [];
    for (let i = 0; i <= 72; i++) {
      const t = i / 72;
      const [a, b] = bandAt(lake, t);
      const y = y0 + t * height;
      left.push([x0 + a * width, y]);
      right.push([x0 + b * width, y]);
    }
    return left.concat(right.reverse());
  }

  function drawMap(lake, t) {
    const ctx = canvasContext(map, 300, 200);
    if (!ctx) return;
    landscape(ctx, 300, 200);
    const width = [255, 76, 115][lakeIndex];
    const left = (300 - width) / 2;
    polygon(ctx, outline(lake, left, 18, width, 164), gradient(ctx, 32, 181, lake.water, lake.deep), '#caf0d5', 1.5);
    const y = 18 + t * 164;
    line(ctx, [[10,y],[290,y]], '#0a2523', 5);
    line(ctx, [[10,y],[290,y]], '#fff3b6', 2.5, [7,5]);
    for (const x of [13,287]) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.fillStyle = '#fff3b6';
      ctx.fill();
    }
  }

  function drawProfile(canvas, lake, t, mini = false) {
    const w = mini ? 330 : 300;
    const h = mini ? 110 : 200;
    const ctx = canvasContext(canvas, w, h);
    if (!ctx) return;
    const surface = mini ? 29 : 66;
    const x0 = mini ? 6 : 8;
    const span = mini ? 318 : 218;
    const base = mini ? 102 : 198;
    const [left, right, relativeDepth] = bandAt(lake, t);
    const first = x0 + left * span, last = x0 + right * span;
    const depth = (mini ? 58 : 102) * relativeDepth * lake.depth / lake.max;
    const high = lake.width === 12 ? 40 : lake.width === 100 ? 28 : 11;
    const bank = mini ? high * .33 : high;
    const bed = lake.floor.map(([x, y]) => [mix(first, last, x), surface + y * depth]);
    const terrain = [
      [x0, surface - bank * .16], [mix(x0, first, .37), surface - bank * .63],
      [mix(x0, first, .67), surface - bank], [mix(x0, first, .83), surface - bank * .72],
      ...bed, [mix(last, x0 + span, .29), surface - bank * .67],
      [mix(last, x0 + span, .65), surface - bank * .83], [x0 + span, surface - bank * .42]
    ];
    if (!mini) {
      landscape(ctx, w, h);
      for (const y of [surface, surface + 51, surface + 102]) line(ctx, [[10,y],[w-12,y]], '#bbd6c982', 1, [3,5]);
    }
    const block = terrain.concat([[x0 + span,base],[x0,base]]);
    polygon(ctx, block, gradient(ctx, surface - bank, base, lake.land, lake.rock), '#ead5a6b0', 1.3);
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 6; i++) {
      const y = surface + (i - 1) * (mini ? 12 : 21);
      const points = Array.from({length: 26}, (_, j) => {
        const x = x0 + j * span / 25;
        return [x, y + 4 * Math.sin(j * .35 + i) + (lake.width === 100 ? j * 1.2 : 0)];
      });
      line(ctx, points, '#f9dbb057', mini ? 1.2 : 1.5);
    }
    ctx.restore();
    polygon(ctx, bed, gradient(ctx, surface, surface + Math.max(depth, 1), lake.water, lake.deep), '#dfefe0bb');
    line(ctx, [[first,surface],[last,surface]], '#eafff5', 1.5);
    if (!mini) {
      line(ctx, [[last,surface],[w-11,surface]], '#fff1be', 1.4, [4,4]);
    }
  }

  function routePoint(points, t) {
    const lengths = points.slice(1).map(([x,y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
    let distance = t * lengths.reduce((sum, value) => sum + value, 0);
    const i = lengths.findIndex(length => {
      if (distance <= length) return true;
      distance -= length;
      return false;
    });
    if (i < 0) return points.at(-1);
    return points[i].map((v, axis) => mix(v, points[i + 1][axis], distance / lengths[i]));
  }

  const waterShapes = [
    [[.28,.48],[.31,.34],[.43,.28],[.58,.29],[.68,.38],[.72,.53],[.67,.67],[.54,.73],[.398,.705],[.31,.62]],
    [[.24,.701],[.29,.625],[.37,.585],[.44,.568],[.50,.49],[.56,.402],[.625,.34],[.73,.23],[.79,.235],[.752,.32],[.665,.398],[.608,.499],[.568,.586],[.47,.628],[.353,.716],[.28,.738]],
    [[.19,.503],[.266,.477],[.33,.509],[.41,.46],[.52,.44],[.62,.403],[.73,.383],[.811,.375],[.777,.443],[.69,.482],[.595,.53],[.492,.58],[.367,.599],[.285,.62],[.224,.594]]
  ];

  function drawWater() {
    const w = 540, h = 320;
    const ctx = canvasContext(waterMap, w, h);
    if (!ctx) return;
    const lake = lakes[waterIndex];
    const scale = points => points.map(([x,y]) => [x*w,y*h]);
    const shape = waterShapes[waterIndex];
    const divides = [
      [[.2,.46],[.24,.27],[.40,.19],[.61,.19],[.74,.27],[.8,.49],[.77,.69],[.62,.82],[.41,.84],[.25,.72]],
      [[.09,.5],[.12,.27],[.32,.21],[.56,.14],[.82,.13],[.9,.29],[.91,.57],[.84,.76],[.8,.89],[.63,.91],[.38,.9],[.18,.79]],
      [[.05,.43],[.07,.23],[.32,.21],[.56,.14],[.73,.16],[.85,.28],[.88,.48],[.79,.69],[.63,.83],[.38,.9],[.18,.79]]
    ];
    const divide = divides[waterIndex];
    landscape(ctx, w, h);
    polygon(ctx, scale(divide), '#a9c57f24');
    line(ctx, scale(divide.concat([divide[0]])), '#def0b3', 2.3, [1,6]);
    if (waterIndex === 2) {
      polygon(ctx, scale([[.84,.193],[.88,.14],[.95,.13],[.99,.158],[.995,.221],[.92,.245]]), '#5eb3ad99', '#c5f1d9');
    }
    polygon(ctx, scale(shape), gradient(ctx, 70, 240, lake.water, lake.deep), '#c9f2dc', 2);
    lake.routes.forEach((route, i) => {
      const pts = scale(route.points);
      const active = routeIndex === i;
      const color = active ? '#fff1ac' : '#c2e9dd';
      const [endX, endY] = pts.at(-1);
      const [prevX, prevY] = pts.at(-2);
      const angle = Math.atan2(endY - prevY, endX - prevX);
      const ear = side => [endX - Math.cos(angle + side * .52) * 14, endY - Math.sin(angle + side * .52) * 14];
      line(ctx, pts, '#102a28', 7, i ? [9,7] : []);
      line(ctx, pts, color, active ? 3.4 : 2, i ? [9,7] : []);
      line(ctx, [ear(1), [endX,endY], ear(-1)], color, active ? 3.5 : 2.5);
    });
    const [x, y] = scale([routePoint(lake.routes[routeIndex].points, progress / 100)])[0];
    ctx.shadowColor = '#fcffcb';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(x, y, 6.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffde';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#173e38';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function put(element, text) {
    if (element.textContent !== text) element.textContent = text;
  }

  function place(id, value) { put($(id), L(value)); }

  function setRange(input, outputId, percent) {
    input.value = percent;
    input.setAttribute('aria-valuetext', percent + '%');
    put($(outputId), percent + '%');
  }

  function updateCut() {
    const lake = lakes[lakeIndex];
    const position = cuts[lakeIndex];
    const rounded = Math.round(position);
    setRange(heroInput, 'hero-value', rounded);
    setRange(cutInput, 'slice-value', rounded);
    const [width, depth] = cutMetrics(lake, rounded);
    place('cut-width', width);
    place('cut-depth', depth);
    drawProfile(thumbnailCanvases[lakeIndex], lake, position / 100, true);
    drawMap(lake, rounded / 100);
    drawProfile(profile, lake, rounded / 100);
  }

  function setSweep(active) {
    sweepActive = active;
    place('cut-play', active ? pauseSweep : sweep);
    if (active && sweepVisible && !cutFrame) cutFrame = requestAnimationFrame(tickSweep);
    if ((!active || !sweepVisible) && cutFrame) {
      cancelAnimationFrame(cutFrame);
      cutFrame = 0;
      sweepStart = 0;
    }
  }

  function tickSweep(now) {
    cutFrame = 0;
    if (!sweepStart) sweepStart = now - sweepElapsed;
    sweepElapsed = Math.min(sweepDuration, now - sweepStart);
    const phase = sweepElapsed / sweepDuration;
    const limit = sweepOrigin < 60 ? 88 : 14;
    cuts[lakeIndex] = mix(sweepOrigin, limit, (1 - Math.cos(phase * 2 * Math.PI)) / 2);
    updateCut();
    if (phase === 1) {
      sweepStart = 0;
      setSweep(false);
    } else cutFrame = requestAnimationFrame(tickSweep);
  }

  function moveCut(value) {
    setSweep(false);
    cuts[lakeIndex] = value;
    updateCut();
  }

  function updateDepthMarker() {
    const value = +depthMarker.value;
    depthBars.style.setProperty('--marker', value / +depthMarker.max * 100 + '%');
    const reading = depthText(value);
    place('marker-value', reading);
    depthMarker.setAttribute('aria-valuetext', L(reading));
    const missed = lakes.filter(lake => value > lake.depth).length;
    place('marker-reach', reachText[missed]);
  }

  const pickButtons = Array.from(document.querySelectorAll('[data-pick]'));
  const waterLakeButtons = Array.from(document.querySelectorAll('[data-water]'));
  function updateLake() {
    const lake = lakes[lakeIndex];
    pickButtons.forEach(button => button.setAttribute('aria-pressed', String(+button.dataset.pick === lakeIndex)));
    place('origin', lake.origin);
    place('clue-title', lake.title);
    place('clue-body', lake.body);
    place('clue-evidence', lake.evidence);
    place('model-scale', lake.scale);
    place('cut-regions', lake.regions);
    place('observed-depth', depthText(lake.depth));
    place('depth-limit', depthText(lake.max));
    updateCut();
  }

  function showDrop() {
    const percent = Math.round(progress);
    setRange(dropInput, 'drop-value', percent);
    drawWater();
  }

  function tick(now) {
    frame = 0;
    if (!playing || !waterVisible) {
      lastFrame = 0;
      return;
    }
    if (lastFrame) progress = Math.min(100, progress + Math.min(64, now - lastFrame) / 48);
    lastFrame = now;
    showDrop();
    if (progress >= 100) setPlaying(false);
    else frame = requestAnimationFrame(tick);
  }

  function dropLabel() {
    if (motion.matches) return progress >= 100 ? showStart : showEnd;
    if (playing) return pause;
    return progress >= 100 ? replay : play;
  }

  function setPlaying(active) {
    playing = active;
    place('drop-play', dropLabel());
    if (playing && waterVisible && !frame) frame = requestAnimationFrame(tick);
    if (!playing && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (!playing) lastFrame = 0;
  }

  function updateWater() {
    const lake = lakes[waterIndex];
    waterLakeButtons.forEach(button => button.setAttribute('aria-pressed', String(+button.dataset.water === waterIndex)));
    waterButtons.forEach((button,i) => {
      button.setAttribute('aria-pressed', String(i === routeIndex));
      button.textContent = L(lake.routes[i].button);
    });
    place('route-title', lake.routes[routeIndex].title);
    place('route-detail', lake.routes[routeIndex].detail);
    showDrop();
  }

  pickButtons.forEach(button => button.addEventListener('click', () => {
    setSweep(false);
    lakeIndex = +button.dataset.pick;
    updateLake();
  }));

  function cutFromPointer(event) {
    const bounds = map.getBoundingClientRect();
    const point = ((event.clientY - bounds.top) / bounds.height * 200 - 18) / 164;
    moveCut(Math.round(clamp(point * 100, 5, 95)));
  }

  function dropFromPointer(event) {
    const box = waterMap.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    const points = lakes[waterIndex].routes[routeIndex].points;
    let nearestDistance = Infinity;
    for (let step = 0; step <= 100; step++) {
      const [px, py] = routePoint(points, step / 100);
      const distance = ((x - px) * box.width) ** 2 + ((y - py) * box.height) ** 2;
      if (distance < nearestDistance) {
        nearestDistance = distance;
        progress = step;
      }
    }
    setPlaying(false);
    showDrop();
  }

  function bindDrag(canvas, move) {
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      move(event);
    });
    canvas.addEventListener('pointermove', event => {
      if (canvas.hasPointerCapture(event.pointerId)) move(event);
    });
  }

  bindDrag(map, cutFromPointer);
  bindDrag(waterMap, dropFromPointer);
  [heroInput, cutInput].forEach(input => input.addEventListener('input', () => moveCut(+input.value)));
  $('cut-play').addEventListener('click', () => {
    if (sweepActive) {
      setSweep(false);
    } else {
      sweepOrigin = cuts[lakeIndex];
      sweepElapsed = 0;
      setSweep(true);
    }
  });
  depthMarker.addEventListener('input', updateDepthMarker);

  waterLakeButtons.forEach(button => button.addEventListener('click', () => {
    waterIndex = +button.dataset.water;
    progress = 0;
    lastFrame = 0;
    updateWater();
    setPlaying(!motion.matches);
  }));
  waterButtons.forEach((button, i) => button.addEventListener('click', () => {
    routeIndex = i;
    progress = 0;
    lastFrame = 0;
    updateWater();
    setPlaying(!motion.matches);
  }));
  dropInput.addEventListener('input', () => {
    progress = +dropInput.value;
    setPlaying(false);
    showDrop();
  });
  $('drop-play').addEventListener('click', () => {
    if (motion.matches) {
      progress = progress >= 100 ? 0 : 100;
      setPlaying(false);
    } else {
      if (!playing && progress >= 100) progress = 0;
      setPlaying(!playing);
    }
    showDrop();
  });

  function renderCanvases() {
    lakes.forEach((lake, i) => {
      if (i !== lakeIndex) drawProfile(thumbnailCanvases[i], lake, cuts[i] / 100, true);
    });
    updateCut();
    showDrop();
  }

  Lab.ready(() => {
    Lab.onLang(() => {
      Object.entries(labels).forEach(([id, text]) => $(id).setAttribute('aria-label', L(text)));
      $('chart-link').querySelector('img').alt = L(chartAlt);
      updateLake();
      updateWater();
      place('drop-play', dropLabel());
      place('cut-play', sweepActive ? pauseSweep : sweep);
      ['bar-crater', 'bar-baikal', 'bar-erie'].forEach((id, index) => place(id, depthText(lakes[index].depth)));
      updateDepthMarker();
    });
    depthBars.querySelectorAll('.depth-track').forEach((track, index) => {
      track.style.setProperty('--fraction', lakes[index].depth / +depthMarker.max * 100 + '%');
    });
    const quizHost = $('lake-quiz');
    Lab.quiz(quizHost, questions, { count: 8 });
    const quizPrompt = quizHost.querySelector('.qtext');
    const quizFeedback = quizHost.querySelector('.feedback');
    quizPrompt.tabIndex = quizFeedback.tabIndex = -1;
    quizFeedback.setAttribute('aria-describedby', 'lake-quiz-explain');
    quizHost.querySelector('.explain').id = 'lake-quiz-explain';
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizFeedback.focus();
      if (event.target.closest('.qnext')) quizPrompt.focus();
    });

    let resizeFrame = 0;
    const observer = new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        renderCanvases();
      });
    });
    [map, profile, waterMap, ...thumbnailCanvases].forEach(canvas => observer.observe(canvas));
    gallery.dataset.unfold = '';
    new IntersectionObserver(([entry]) => {
      sweepVisible = entry.isIntersecting;
      setSweep(sweepActive);
    }, { threshold: .25 }).observe(gallery);
    new IntersectionObserver(([entry]) => {
      waterVisible = entry.isIntersecting;
      if (!waterVisible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
      }
      if (waterVisible) setPlaying(playing);
    }, { threshold: .4 }).observe(waterMap);
    motion.addEventListener('change', () => {
      if (motion.matches) setSweep(false);
      setPlaying(!motion.matches && playing);
    });

    const rows = texts => texts.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
    const staticText = Array.from(document.querySelectorAll(
      '.lake-hero [data-zh], .lake-section [data-zh]'
    )).map(element => pair(element.dataset.en || element.textContent.trim(), element.dataset.zh));
    const navText = Array.from(document.querySelectorAll('.lake-section[data-nav]'))
      .map(section => pair(section.dataset.nav, section.dataset.navZh));
    const lakeText = lakes.flatMap(lake => [
      lake.origin, lake.title, lake.body, lake.evidence, lake.scale, lake.regions,
      depthText(lake.max), depthText(lake.depth),
      ...lake.routes.flatMap(route => [route.button, route.title, route.detail])
    ]);
    const quizUI = Lab.UI;
    const formatBoth = (value, token, replacement) =>
      pair(value.en.replace(token, replacement), value.zh.replace(token, replacement));
    const roundSize = 8;
    const counts = Array.from({length: roundSize}, (_, i) =>
      formatBoth(formatBoth(quizUI.q, '{n}', i + 1), '{t}', roundSize));
    const results = Array.from({length: roundSize + 1}, (_, i) =>
      formatBoth(formatBoth(quizUI.done, '{s}', i), '{t}', roundSize));
    Lab.readAll(() => rows([
      ...staticText, ...navText, ...lakeText, ...reachText, ...Object.values(labels), chartAlt,
      play, pause, replay, showStart, showEnd, sweep, pauseSweep, ...fullscreenText,
      quizUI.right, quizUI.nextQ, quizUI.again, ...counts, ...results
    ]));
    if (Lab.collectAll) {
      const measurements = lakes.flatMap(lake => Array.from({length: 91}, (_, i) =>
        cutMetrics(lake, i + 5)).flat());
      const depthMarks = Array.from({length: 181}, (_, i) => depthText(i * 10));
      const percents = Array.from({length: 101}, (_, i) => pair(i + '%', i + '%'));
      const quiz = questions.flatMap(item => {
        const correct = item.options[item.answer];
        const feedback = pair(quizUI.wrong.en + correct.en, quizUI.wrong.zh + correct.zh);
        return [item.q, ...item.options, item.explain, feedback];
      });
      Lab.registerPool(rows([...quiz, ...measurements, ...depthMarks, ...percents]));
    }
  });
})();
