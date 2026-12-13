(() => {
  'use strict';
  const t = (en,zh) => ({ en,zh });
  const L = Lab.L;
  const $ = id => document.getElementById(id);
  const modes = {
    ship:t('Water','水运'), rail:t('Rail','铁路'), road:t('Road','公路'), air:t('Air','航空')
  };
  const nodes = {
    ocean:{ x:.84,y:.865,icon:'≈',name:t('At sea','近海') },
    port:{ x:.72,y:.72,icon:'⚓︎',name:t('Savannah port','萨凡纳港') },
    rail:{ x:.31,y:.15,icon:'Ⅱ',name:t('Atlanta rail yard','亚特兰大铁路货场') },
    atl:{ x:.29,y:.32,icon:'⌂',name:t('Atlanta warehouse','亚特兰大仓库') },
    airport:{ x:.39,y:.435,icon:'✈︎',name:t('Atlanta airport (ATL)','亚特兰大机场（ATL）') },
    macon:{ x:.49,y:.575,icon:'⌂',name:t('Macon','梅肯') },
    flight:{ x:.76,y:.17,icon:'✈︎',name:t('Inbound flight','进港航班') }
  };
  const crew = {
    ship:{
      title:t('Dock crane operator','岸桥司机'),
      story:t('The operator grips four box corners and lifts the box onto a trailer. A yard truck pulls the trailer into the terminal.', '岸桥司机用吊具锁住箱顶四角，把箱子吊到拖车上。场内牵引车再把箱子运进堆场。')
    },
    rail:{
      title:t('Rail yard lift operator','铁路货场吊机司机'),
      story:t('The operator lifts the sealed container onto a railcar or a truck chassis. The chassis is the wheeled frame that carries the box.', '吊机司机把整箱货吊到铁路货车或卡车底盘上。底盘就是托住箱子的带轮车架。')
    },
    road:{
      title:t('Truck driver','卡车司机'),
      story:t('The driver checks that the load is secured and brings it to the warehouse. Trucks can reach delivery addresses that have no rail service.', '司机检查货物是否固定牢靠，再把货送到仓库。铁路到不了的收货点，可以接着走公路。')
    },
    air:{
      title:t('Air cargo handler','航空货运装卸员'),
      story:t('At Hartsfield–Jackson Atlanta International Airport, handlers unload the crates. Then they sort the crates for truck pickup.', '在哈茨菲尔德－杰克逊亚特兰大国际机场，装卸员先卸货。再把货箱分好，等卡车来提货。')
    }
  };
  const loads = {
    bikes:{
      start:'ocean', amount:4, max:12,
      name:t('Boxed bicycles','装箱的自行车'),
      note:t('Sealed containers of bicycles arrive by ship. Choose road or rail for the inland trip.', '装自行车的集装箱随货船抵达。内陆这一程可以走公路，也可以接铁路。'),
      startText:t('The containers are still aboard the ship. The port is their first handoff.', '集装箱还在船上，进港后才进行第一次换装。'),
      units:n => t(n === 1 ? '1 container' : n + ' containers', n + ' 个集装箱')
    },
    parts:{
      start:'flight', amount:2, max:6,
      name:t('Urgent parts','急用零件'),
      note:t('A factory needs small replacement parts. They arrive by air, and a truck takes them to the factory.', '工厂急需一批小零件来维修机器。飞机运来零件，卡车负责送到工厂。'),
      startText:t('The crates are aboard a cargo flight. The airport is the first handoff.', '装零件的货箱还在飞机上，落地后在机场交接。'),
      units:n => t(n === 1 ? '1 crate' : n + ' crates', n + ' 个货箱')
    }
  };
  const edges = {
    sea:{ from:'ocean',to:'port',mode:'ship', control:[.89,.78], hours:12,cost:800,slots:12,
      name:t('Savannah River approach','沿萨凡纳河进港'),
      story:t('The ship enters from the Atlantic. At Garden City Terminal, the crane lifts the box ashore.', '货船从大西洋驶来。在花园城码头，岸桥把箱子吊上岸。') },
    interstate16:{ from:'port',to:'macon',mode:'road', control:[.565,.72], hours:3,cost:280,slots:1,
      name:t('I‑16 to Macon','沿 I‑16 到梅肯'),
      story:t('A truck carries the sealed box west to Macon. It can stop here or continue toward Atlanta.', '卡车载着封好的集装箱向西开往梅肯。货物可以在这里交付，也可以继续运往亚特兰大。') },
    interstate75:{ from:'macon',to:'atl',mode:'road', control:[.28,.52], hours:2,cost:210,slots:1,
      name:t('I‑75 toward Atlanta','沿 I‑75 去亚特兰大'),
      story:t('The truck continues from Macon and uses local roads to reach the Atlanta warehouse.', '卡车从梅肯继续北上，最后经市区公路抵达亚特兰大仓库。') },
    train:{ from:'port',to:'rail',mode:'rail', control:[.59,.32], hours:10,cost:600,slots:12,
      name:t('Mason Mega Rail connection','经梅森铁路货场换装'),
      story:t('A yard truck takes the box to Mason Mega Rail. A crane loads it onto a train for metro Atlanta.', '场内牵引车把箱子送到梅森铁路货场。吊机把箱子装上开往亚特兰大地区的列车。') },
    lastmile:{ from:'rail',to:'atl',mode:'road', control:[.18,.19], hours:1,cost:110,slots:1,
      name:t('Short truck delivery','卡车短途配送'),
      story:t('A lift sets the same sealed box onto a truck chassis. A driver takes it to the warehouse.', '吊机把同一个密封集装箱放到卡车底盘上，司机把它送到仓库。') },
    flight:{ from:'flight',to:'airport',mode:'air', control:[.48,.08], hours:3,cost:420,slots:6,
      name:t('Flight to Atlanta','飞抵亚特兰大'),
      story:t('A cargo flight brings the small, urgent shipment into Georgia. Ground crews unload it at ATL.', '货机把体积小、时效要求高的货物送进佐治亚州。地面人员在亚特兰大机场卸货。') },
    airportAtl:{ from:'airport',to:'atl',mode:'road', control:[.23,.45], hours:1,cost:95,slots:6,
      name:t('Airport to Atlanta warehouse','从机场到亚特兰大仓库'),
      story:t('A truck picks up the crates at the air cargo terminal and brings them to the warehouse.', '卡车到航空货站接货，再把货箱送到亚特兰大仓库。') },
    airportMacon:{ from:'airport',to:'macon',mode:'road', control:[.49,.43], hours:2,cost:155,slots:6,
      name:t('Airport to Macon','从机场到梅肯'),
      story:t('A truck takes the crates south from the airport to a recipient in Macon.', '卡车从机场向南，把货箱交给梅肯的收货方。') }
  };
  const roadRoute = [edges.sea,edges.interstate16,edges.interstate75];
  const railRoute = [edges.sea,edges.train,edges.lastmile];
  const routes = {
    bikes:{ atl:[roadRoute,railRoute], macon:[roadRoute.slice(0,2)] },
    parts:{ atl:[[edges.flight,edges.airportAtl]], macon:[[edges.flight,edges.airportMacon]] }
  };
  const words = {
    choose:t('Connect the next highlighted stop.','接上亮起的下一站。'),
    miss:t('Try dropping on a stop marked with an arrow.','试着把货物拖到带箭头的站点。'),
    ready:t('Route ready. Replay it to follow the handoffs.','路线已接通。播放一遍，看看沿途怎样交接。'),
    moving:t('Shipment on the move.','货物正在途中。'),
    paused:t('Route paused.','路线播放已暂停。'),
    partial:t('The shipment reached its last planned stop. Add a leg to continue.','货物已到达目前规划的最后一站。接上下一段就能继续。'),
    arrived:t('Shipment delivered.','货物已送达。'),
    replay:t('Replay route','播放路线'),
    replayPause:t('Pause route','暂停路线'),
    replayResume:t('Resume route','继续播放路线'),
    showExample:t('Play example','播放示例'),
    hideExample:t('Pause example','暂停示例'),
    showStill:t('Show example','显示示例'),
    hideStill:t('Hide example','隐藏示例'),
    preview:t('Start of shipment','货运起点'),
    noLegs:t('Add a leg on the map to see its numbers here.','在地图上加一段路线，这里就会显示数据。'),
    modelTime:t('Model time','模型用时'), modelCost:t('Model cost','模型费用'),
    road:t('Ship + road','海运接公路'), rail:t('Ship + rail + road','海运接铁路再接公路'),
    roadBy:t('Via Macon on I‑16 and I‑75','沿 I‑16 和 I‑75，经梅肯'),
    railBy:t('Via the Atlanta rail yard','经亚特兰大铁路货场'),
    photo:t('Rows of containers and quayside cranes at the Port of Savannah','萨凡纳港的集装箱堆场和岸桥')
  };

  const hoursText = n => t(n === 1 ? '1 hour' : n + ' hours', n + ' 小时');
  const moneyText = n => {
    const number = n.toLocaleString('en-US');
    return t('$' + number, number + ' 美元');
  };
  const departureCount = (edge,n) => Math.ceil(n/edge.slots);
  const tripCost = (edge,n) => edge.cost * departureCount(edge,n);
  const routeHours = route => route.reduce((sum,edge) => sum+edge.hours,0);
  const routeCost = (route,n) => route.reduce((sum,edge) => sum+tripCost(edge,n),0);
  const comparisonSlots = (id,n) => id === 'road'
    ? t(n === 1 ? '1 truck · 1 box' : n + ' trucks · 1 box each', n + ' 辆卡车，每辆 1 箱')
    : t('1 train · ' + n + ' of 12 reserved slots used','1 列火车，使用 ' + n + ' 个预留货位（共 12 个）');
  function compareText(road,rail) {
    const diff = moneyText(Math.abs(road-rail));
    return road < rail
      ? t('Road saves ' + diff.en + ' and arrives six hours sooner.','走公路省 ' + diff.zh + '，还能早到 6 小时。')
      : t('Rail saves ' + diff.en + '. Road still arrives six hours sooner.','接铁路省 ' + diff.zh + '，走公路仍能早到 6 小时。');
  }
  function capacityText(edge,n,load) {
    const slots = load.units(edge.slots);
    const departures = departureCount(edge,n);
    return t(slots.en + ' per departure · ' + departures + (departures === 1 ? ' departure needed' : ' departures needed'),
      '每批可运 ' + slots.zh + '，需发 ' + departures + ' 批');
  }
  const metricsText = (time,cost) => t(hoursText(time).en + ' · ' + moneyText(cost).en,
    hoursText(time).zh + ' · ' + moneyText(cost).zh);
  function modeLabel(mode) {
    const text = L(modes[mode]);
    return '<span class="mode-tag pline" data-mode="' + mode + '" data-read-para=\'' +
      JSON.stringify([text]) + '\'>' + text + '</span>';
  }
  function choiceLabel(edge) {
    return t(modes[edge.mode].en + ' → ' + nodes[edge.to].name.en, modes[edge.mode].zh + ' → ' + nodes[edge.to].name.zh);
  }

  Lab.ready(() => {
    const canvas = $('routeCanvas');
    const context = canvas.getContext('2d');
    const map = $('routeMap');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const state = {
      cargo:'bikes', destination:'atl', load:4, compare:4,
      route:[], step:0, replay:null, reachedEnd:false, message:null, capacity:false, crew:'ship'
    };
    const example = { shown:true, playing:!motion.matches, index:0, position:.35, elapsed:500, previous:0 };
    const legDuration = 1500;
    let width = 1, height = 1, dpr = 1, colors;
    let frame = 0, drag = null, mapVisible = false;
    const buttons = {};
    const cargo = () => loads[state.cargo];
    const at = () => state.route.at(-1)?.to || cargo().start;
    const finished = () => at() === state.destination;
    const possible = () => [...new Set(routes[state.cargo][state.destination]
      .filter(route => state.route.every((edge,i) => edge === route[i]))
      .map(route => route[state.route.length]).filter(Boolean))];

    function readColors() {
      const css = getComputedStyle(document.body);
      colors = Object.fromEntries(['map-water','map-land','map-state','map-outline','map-paper','map-ink',...Object.keys(modes)]
        .map(key => [key,css.getPropertyValue('--'+key).trim()]));
    }
    function point(node) {
      return [nodes[node].x*width,nodes[node].y*height];
    }
    function ctrl(edge) { return [edge.control[0]*width,edge.control[1]*height]; }
    function lineOnMap(edge,alpha,ink,size,dash) {
      const [x,y] = point(edge.from);
      context.beginPath();
      context.moveTo(x,y);
      context.quadraticCurveTo(...ctrl(edge),...point(edge.to));
      context.globalAlpha = alpha;
      context.strokeStyle = ink;
      context.lineWidth = size;
      context.setLineDash(dash);
      context.stroke();
      context.setLineDash([]);
      context.globalAlpha = 1;
    }
    function shape(points,fill,stroke) {
      context.beginPath();
      points.forEach(([x,y],i) => i ? context.lineTo(x*width,y*height) : context.moveTo(x*width,y*height));
      context.closePath();
      context.fillStyle = fill;
      context.fill();
      if (stroke) {
        context.lineWidth = 1.6;
        context.strokeStyle = stroke;
        context.stroke();
      }
    }
    function markerPoint(edge,n) {
      const [x,y] = point(edge.from), [u,v] = ctrl(edge), [a,b] = point(edge.to);
      const remain = 1-n;
      return [remain*remain*x + 2*remain*n*u + n*n*a,remain*remain*y + 2*remain*n*v + n*n*b];
    }
    function drawBox(x,y) {
      context.save();
      context.translate(x,y);
      context.strokeStyle = '#352a20';
      context.lineWidth = 2;
      context.fillStyle = '#ffd375';
      context.fillRect(-11,-7,22,14);
      context.strokeRect(-11,-7,22,14);
      context.beginPath();
      context.moveTo(-4,-3); context.lineTo(-4,3);
      context.moveTo(3,-3); context.lineTo(3,3);
      context.stroke();
      context.restore();
    }
    function draw() {
      if (!colors) return;
      context.setTransform(dpr,0,0,dpr,0,0);
      context.fillStyle = colors['map-water'];
      context.fillRect(0,0,width,height);
      shape([[0,0],[1,0],[1,.28],[.94,.33],[.91,.42],[.855,.49],[.83,.55],[.78,.6],[.765,.67],[.73,.71],
        [.715,.75],[.69,.79],[.68,.84],[.63,.89],[.72,.96],[1,.99],[1,1],[0,1]], colors['map-land']);
      shape([[.19,.055],[.54,.055],[.548,.115],[.59,.172],[.625,.21],[.622,.27],[.66,.32],[.675,.39],
        [.708,.43],[.722,.51],[.753,.55],[.752,.606],[.782,.655],[.75,.696],[.718,.724],[.701,.761],
        [.679,.79],[.675,.839],[.642,.883],[.63,.927],[.534,.928],[.528,.877],[.223,.88],[.221,.83],
        [.197,.76],[.201,.70],[.189,.65],[.208,.58],[.199,.523],[.202,.461],[.187,.375],[.194,.303]],
        colors['map-state'],colors['map-outline']);
      context.lineWidth = 1;
      context.strokeStyle = colors['map-outline'];
      context.globalAlpha = .32;
      context.beginPath();
      for (let i=0;i<21;i++) {
        const x = width*(.805+(i*37%19)/100), y = height*(.47+(i*13%49)/100);
        context.moveTo(x,y);
        context.lineTo(x+9+i%4*3,y);
      }
      for (let i=0;i<13;i++) {
        const x = width*(.21+(i*17%29)/100), y = height*(.095+(i%3)*.017);
        context.moveTo(x,y+8);
        context.lineTo(x+7,y);
        context.lineTo(x+13,y+6);
      }
      context.stroke();
      context.globalAlpha = 1;
      context.lineCap = 'round';
      const dash = { road:[], rail:[11,4,2,4], ship:[2,8], air:[10,7] };
      const available = new Set(possible());
      for (const edge of Object.values(edges)) {
        lineOnMap(edge,available.has(edge) ? .92 : .39,colors[edge.mode],available.has(edge) ? 3.5 : 2,dash[edge.mode]);
      }
      if (example.shown) {
        for (const edge of railRoute) {
          lineOnMap(edge,1,colors['map-paper'],7,[]);
          lineOnMap(edge,1,colors[edge.mode],3,dash[edge.mode]);
        }
      }
      for (const edge of state.route) {
        lineOnMap(edge,1,colors['map-paper'],8,[]);
        lineOnMap(edge,1,colors[edge.mode],4,dash[edge.mode]);
      }
      if (drag?.active && available.size) {
        context.beginPath();
        context.moveTo(...point(at()));
        context.lineTo(drag.x,drag.y);
        context.strokeStyle = colors['map-ink'];
        context.lineWidth = 2;
        context.setLineDash([4,5]);
        context.stroke();
        context.setLineDash([]);
      }
      if (state.replay) {
        drawBox(...markerPoint(state.route[state.replay.index],state.replay.position));
      } else if (example.shown) {
        const edge = motion.matches ? edges.train : railRoute[example.index];
        drawBox(...markerPoint(edge,motion.matches ? .55 : example.position));
      } else if (state.reachedEnd) {
        const [x,y] = point(at());
        drawBox(x+22,y-14);
      }
    }

    function renderNodes() {
      const available = new Set(possible().map(edge => edge.to));
      const visited = new Set([cargo().start,...state.route.map(edge => edge.to)]);
      const current = at();
      for (const [id,button] of Object.entries(buttons)) {
        const isCurrent = id === current;
        const isNext = available.has(id);
        button.classList.toggle('is-current',isCurrent);
        button.classList.toggle('is-draggable',isCurrent && available.size > 0);
        button.classList.toggle('is-next',isNext);
        button.classList.toggle('is-visited',visited.has(id));
        button.classList.toggle('is-drag-target',drag?.target === id);
        if (isCurrent) button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
        button.setAttribute('aria-disabled',String(!isNext));
        button.tabIndex = isNext ? 0 : -1;
        button.firstElementChild.textContent = isNext ? '↗' : nodes[id].icon;
        const label = button.lastElementChild;
        label.textContent = L(nodes[id].name);
        label.dataset.readPara = JSON.stringify([label.textContent]);
      }
    }
    function renderManifest() {
      const route = state.route;
      $('timeView').setAttribute('aria-pressed',String(!state.capacity));
      $('capacityView').setAttribute('aria-pressed',String(state.capacity));
      if (!route.length) {
        $('manifestBody').innerHTML = '<p>' + L(words.noLegs) + '</p>';
        return;
      }
      const head = state.capacity
        ? '<div class="manifest-metrics"><span class="pline">' + L(cargo().units(state.load)) + '</span></div>'
        : '<div class="manifest-metrics"><span class="pline">' + L(words.modelTime) + ' · ' + L(hoursText(routeHours(route))) +
          '</span><span class="pline">' + L(words.modelCost) + ' · ' + L(moneyText(routeCost(route,state.load))) + '</span></div>';
      $('manifestBody').innerHTML = head + '<ul class="manifest-rows">' + route.map(edge =>
        '<li><div>' + modeLabel(edge.mode) + '<span class="pline manifest-leg">' + L(edge.name) +
          '</span></div><span class="pline">' + L(state.capacity ? capacityText(edge,state.load,cargo()) :
          metricsText(edge.hours,tripCost(edge,state.load))) + '</span></li>').join('') + '</ul>';
    }
    function renderCompare() {
      $('compareValue').textContent = L(loads.bikes.units(state.compare));
      $('compareSize').setAttribute('aria-valuetext',L(loads.bikes.units(state.compare)));
      const road = routeCost(roadRoute,state.compare), rail = routeCost(railRoute,state.compare);
      const limit = Math.max(routeCost(roadRoute,12),routeCost(railRoute,12));
      for (const [id,cost,route] of [['road',road,roadRoute],['rail',rail,railRoute]]) {
        const card = $('compareRoutes').querySelector('[data-comparison="'+id+'"]');
        card.querySelector('h3').textContent = L(words[id]);
        card.querySelector('small').textContent = L(words[id+'By']);
        card.querySelector('p').textContent = L(metricsText(routeHours(route),cost));
        card.querySelector('.compare-slots').textContent = L(comparisonSlots(id,state.compare));
        card.querySelectorAll('.cargo-cells span').forEach((cell,j) => {
          cell.classList.toggle('is-loaded',j < state.compare);
          cell.hidden = id === 'road' && j >= state.compare;
        });
        card.querySelector('.compare-track span').style.width = (cost/limit*100) + '%';
      }
      $('compareSummary').textContent = L(compareText(road,rail));
    }
    function renderStep() {
      const edge = state.route[state.step-1];
      $('stepTitle').textContent = L(edge ? edge.name : words.preview);
      $('stepStory').textContent = L(edge ? edge.story : cargo().startText);
      const job = edge === edges.lastmile ? crew.rail : edge ? crew[edge.mode] : crew[state.cargo === 'bikes' ? 'ship' : 'air'];
      $('stepJob').textContent = L(job.title);
      $('routeSteps').querySelectorAll('button').forEach((node,i) => node.setAttribute('aria-pressed',String(i === state.step)));
      const inspected = edge?.to || cargo().start;
      Object.entries(buttons).forEach(([id,button]) => button.classList.toggle('is-inspected',id === inspected));
    }
    function renderStatus() {
      const text = state.reachedEnd
        ? finished() ? L(words.arrived) : L(words.partial)
        : L(state.message || (state.replay ? state.replay.playing ? words.moving : words.paused : finished() ? words.ready : words.choose));
      $('routeStatus').classList.toggle('is-delivered',state.reachedEnd && finished());
      if ($('routeStatus').textContent !== text) $('routeStatus').textContent = text;
      const replay = state.replay ? state.replay.playing ? words.replayPause : words.replayResume : words.replay;
      $('replayRoute').textContent = L(replay);
      renderExampleButton();
    }
    function renderExampleButton() {
      $('mapPreview').textContent = L(motion.matches
        ? example.shown ? words.hideStill : words.showStill
        : example.playing ? words.hideExample : words.showExample);
    }
    function renderRoute() {
      renderNodes();
      $('cargoNote').textContent = L(cargo().note);
      renderStatus();
      $('nextStops').innerHTML = possible().map(edge => '<button type="button" class="freight-button" data-route-to="' +
        edge.to + '"><span class="pline">' + L(choiceLabel(edge)) + '</span></button>').join('');
      const steps = [cargo().start,...state.route.map(edge => edge.to)];
      $('routeSteps').innerHTML = steps.map((node,i) => '<li><button type="button" class="freight-button" data-stop="' + i +
        '"><span class="pline">' + L(nodes[node].name) + '</span></button></li>').join('');
      $('undoRoute').disabled = $('resetRoute').disabled = $('replayRoute').disabled = !state.route.length;
      $('manifestLink').hidden = !state.route.length;
      renderStep();
      renderManifest();
      draw();
    }
    function renderCrew() {
      $('crewButtons').querySelectorAll('button').forEach(node => {
        const mode = node.dataset.crew;
        node.firstElementChild.textContent = L(modes[mode]);
        node.firstElementChild.dataset.readPara = JSON.stringify([L(modes[mode])]);
        node.setAttribute('aria-pressed',String(mode === state.crew));
      });
      const person = crew[state.crew];
      $('crewStory').innerHTML = '<h3>' + L(person.title) + '</h3><p>' + L(person.story) + '</p>';
    }
    function sizeChanged() {
      $('loadValue').textContent = L(cargo().units(state.load));
      $('loadSize').setAttribute('aria-valuetext',L(cargo().units(state.load)));
      renderManifest();
    }
    function options(select,items,selected) {
      select.replaceChildren(...Object.entries(items).map(([key,name]) => new Option(L(name),key)));
      select.value = selected;
    }
    function translate() {
      const crumb = document.querySelector('.lab-nav .crumb');
      if (crumb && !Lab.topic) {
        const name = L(t('Route a Shipment Across Georgia','一批货怎样穿过佐治亚州：公铁水空联运'));
        let topic = crumb.querySelector('.t');
        if (!topic) {
          topic = document.createElement('span');
          topic.className = 't';
          crumb.append(topic);
        }
        topic.textContent = '/ ' + name;
        document.title = name + ' · ' + L(Lab.UI.home);
      }
      $('handoffFlow').setAttribute('aria-label',L(t('Ship to train handoff','从货船到列车的交接过程')));
      const theme = document.querySelector('.lab-theme');
      theme?.setAttribute('aria-label',L(Lab.UI.theme));
      if (theme) theme.title = L(Lab.UI.theme);
      const voice = document.querySelector('.lab-voice');
      const voiceName = L(t('Read-aloud voice','朗读声音'));
      if (voice) {
        voice.setAttribute('aria-label',voiceName);
        voice.title = voiceName;
      }
      document.querySelector('.lab-footer p')?.replaceChildren(L(t(
        'Georgia Grade 8 Social Studies · SS8E1a–b', '佐治亚州八年级社会学科 · SS8E1a–b')));
      document.querySelectorAll('[data-freight-read]').forEach(element => {
        const spoken = L(t(element.dataset.freightRead,element.dataset.freightReadZh)) || element.textContent;
        element.lang = Lab.lang;
        element.dataset.readPara = JSON.stringify([spoken]);
      });
      options($('cargoSelect'),Object.fromEntries(Object.entries(loads).map(([key,load]) => [key,load.name])),state.cargo);
      options($('destinationSelect'),{ atl:t('Atlanta','亚特兰大'), macon:nodes.macon.name },state.destination);
      $('terminalPhoto').alt = L(words.photo);
      $('modeLegend').innerHTML = Object.entries(modes).map(([key,mode]) => '<li class="pline" data-mode="' + key +
        '"><span class="pline" data-read-para=\'' + JSON.stringify([L(mode)]) + '\'>' + L(mode) + '</span></li>').join('');
      sizeChanged();
      renderRoute();
      renderCompare();
      renderCrew();
    }
    function stopReplay() { state.replay = null; }
    function stopExample() {
      example.shown = example.playing = false;
      example.previous = 0;
    }
    function schedule() {
      if (!frame && !document.hidden && ((mapVisible && example.playing) || state.replay?.playing)) {
        frame = requestAnimationFrame(tick);
      }
    }
    function addStop(id) {
      const edge = possible().find(option => option.to === id);
      if (!edge) return false;
      stopReplay();
      stopExample();
      state.route.push(edge);
      state.step = state.route.length;
      state.reachedEnd = false;
      state.message = null;
      renderRoute();
      return true;
    }
    function clearRoute() {
      stopReplay();
      stopExample();
      state.route = [];
      state.step = 0;
      state.reachedEnd = false;
      state.message = null;
      renderRoute();
    }
    function finishReplay() {
      stopReplay();
      state.step = state.route.length;
      state.reachedEnd = true;
      renderStep();
      renderStatus();
      draw();
    }
    function advance(playback,now) {
      if (playback.previous) playback.elapsed += Math.min(now-playback.previous,100);
      playback.previous = now;
      playback.index = Math.floor(playback.elapsed/legDuration);
      const fraction = Math.min(1,(playback.elapsed%legDuration)/(legDuration-260));
      playback.position = fraction*fraction*(3-2*fraction);
    }
    function tick(now) {
      frame = 0;
      if (example.playing && mapVisible) {
        advance(example,now);
        if (example.index >= railRoute.length) {
          example.index = 0;
          example.elapsed = 0;
          example.position = 0;
        }
      }
      const replay = state.replay;
      if (replay?.playing) {
        advance(replay,now);
        if (replay.index >= state.route.length) finishReplay();
        else if (state.step !== replay.index+1) {
          state.step = replay.index+1;
          renderStep();
        }
      }
      draw();
      schedule();
    }
    function toggleReplay() {
      if (!state.route.length) return;
      stopExample();
      state.message = null;
      if (motion.matches) { finishReplay(); return; }
      state.reachedEnd = false;
      if (state.replay) {
        state.replay.playing = !state.replay.playing;
        state.replay.previous = 0;
      } else {
        state.replay = { index:0,position:0,elapsed:0,previous:0,playing:true };
      }
      renderStatus();
      schedule();
    }
    function followFocus() {
      ($('nextStops').querySelector('button') || $('replayRoute')).focus();
    }

    for (const [id,node] of Object.entries(nodes)) {
      const button = document.createElement('button');
      button.className = 'map-node';
      button.type = 'button';
      button.dataset.node = id;
      button.style.left = node.x*100+'%';
      button.style.top = node.y*100+'%';
      button.innerHTML = '<span class="map-node-mark" aria-hidden="true"></span><span class="map-node-label pline"></span>';
      $('mapNodes').append(button);
      buttons[id] = button;
      // A browser can suppress the first synthetic click after a drag. Handle short touch taps directly.
      let tap = null;
      button.addEventListener('pointerdown',event => {
        if (event.pointerType === 'touch' && event.isPrimary && button.classList.contains('is-next')) {
          tap = { pointer:event.pointerId,x:event.clientX,y:event.clientY };
        }
      });
      button.addEventListener('pointercancel',() => { tap = null; });
      button.addEventListener('pointerup',event => {
        if (tap?.pointer !== event.pointerId) return;
        const distance = Math.hypot(event.clientX-tap.x,event.clientY-tap.y);
        tap = null;
        if (distance < 10) addStop(id);
      });
      button.addEventListener('click',event => {
        if (addStop(id) && event.detail === 0) {
          const next = Object.values(buttons).find(nodeButton => nodeButton.classList.contains('is-next'));
          (next || $('replayRoute')).focus();
        }
      });
    }
    function pointerMove(event) {
      if (drag?.pointer !== event.pointerId) return;
      const rect = map.getBoundingClientRect();
      drag.x = event.clientX-rect.left;
      drag.y = event.clientY-rect.top;
      drag.active ||= Math.hypot(drag.x-drag.startX,drag.y-drag.startY)>8;
      if (!drag.active) return;
      const target = possible().find(edge => {
        const [x,y] = point(edge.to);
        return Math.abs(x-drag.x) <= 24 && Math.abs(y-drag.y) <= 24;
      })?.to;
      if (target !== drag.target) {
        buttons[drag.target]?.classList.remove('is-drag-target');
        buttons[target]?.classList.add('is-drag-target');
        drag.target = target;
      }
      draw();
    }
    map.addEventListener('pointerdown',event => {
      if (!event.isPrimary || event.button !== 0 || !possible().length || event.target.closest('[data-node]')?.dataset.node !== at()) return;
      const rect = map.getBoundingClientRect();
      stopExample();
      renderStatus();
      draw();
      drag = { pointer:event.pointerId,startX:event.clientX-rect.left,startY:event.clientY-rect.top,active:false };
      map.setPointerCapture(event.pointerId);
    });
    map.addEventListener('pointermove',pointerMove);
    map.addEventListener('pointerup',event => {
      if (drag?.pointer !== event.pointerId) return;
      pointerMove(event);
      const { target,active } = drag;
      drag = null;
      if (target && addStop(target)) return;
      if (active) {
        state.message = words.miss;
        renderStatus();
      }
      renderNodes();
      draw();
    });
    map.addEventListener('lostpointercapture',() => {
      if (!drag) return;
      drag = null;
      renderNodes();
      draw();
    });

    $('nextStops').addEventListener('click',event => {
      const button = event.target.closest('[data-route-to]');
      if (button && addStop(button.dataset.routeTo) && event.detail === 0) followFocus();
    });
    $('routeSteps').addEventListener('click',event => {
      const button = event.target.closest('[data-stop]');
      if (!button) return;
      stopReplay();
      state.step = Number(button.dataset.stop);
      state.reachedEnd = false;
      state.message = null;
      renderStep();
      renderStatus();
      draw();
    });
    $('replayRoute').addEventListener('click',toggleReplay);
    $('mapPreview').addEventListener('click',() => {
      if (motion.matches) example.shown = !example.shown;
      else {
        example.playing = !example.playing;
        example.shown = true;
        example.previous = 0;
      }
      if (example.shown) {
        stopReplay();
        state.reachedEnd = false;
        state.message = null;
      }
      renderStatus();
      draw();
      schedule();
    });
    $('resetRoute').addEventListener('click',event => { clearRoute(); if (event.detail === 0) followFocus(); });
    $('undoRoute').addEventListener('click',event => {
      stopReplay();
      stopExample();
      state.route.pop();
      state.step = state.route.length;
      state.reachedEnd = false;
      state.message = null;
      renderRoute();
      if (event.detail === 0 && !state.route.length) followFocus();
    });
    $('cargoSelect').addEventListener('change',event => {
      state.cargo = event.target.value;
      state.load = cargo().amount;
      $('loadSize').max = cargo().max;
      $('loadSize').value = state.load;
      clearRoute();
      sizeChanged();
    });
    $('destinationSelect').addEventListener('change',event => { state.destination = event.target.value; clearRoute(); });
    $('loadSize').addEventListener('input',event => {
      state.load = Number(event.target.value);
      stopExample();
      renderExampleButton();
      sizeChanged();
      draw();
    });
    $('compareSize').addEventListener('input',event => { state.compare = Number(event.target.value); renderCompare(); });
    $('timeView').addEventListener('click',() => { state.capacity = false; renderManifest(); });
    $('capacityView').addEventListener('click',() => { state.capacity = true; renderManifest(); });
    $('compareRoutes').innerHTML = ['road','rail'].map(id => '<article class="compare-route" data-comparison="' + id +
      '"><h3></h3><small class="pline"></small><p></p><div class="compare-track" aria-hidden="true"><span data-mode="' + id +
      '"></span></div><div class="cargo-cells" aria-hidden="true">' + '<span></span>'.repeat(12) +
      '</div><small class="compare-slots pline"></small></article>').join('');
    $('crewButtons').innerHTML = Object.keys(crew).map(mode => '<button type="button" class="freight-button" data-crew="' + mode +
      '">' + modeLabel(mode) + '</button>').join('');
    $('crewButtons').addEventListener('click',event => {
      const choice = event.target.closest('[data-crew]');
      if (choice) { state.crew = choice.dataset.crew; renderCrew(); }
    });
    readColors();
    new ResizeObserver(() => {
      const bounds = map.getBoundingClientRect();
      width = bounds.width; height = bounds.height;
      dpr = Math.min(devicePixelRatio || 1,2);
      canvas.width = Math.round(width*dpr);
      canvas.height = Math.round(height*dpr);
      draw();
    }).observe(map);
    new IntersectionObserver(([entry]) => {
      mapVisible = entry.isIntersecting;
      example.previous = 0;
      schedule();
    }).observe(map);
    document.addEventListener('visibilitychange',() => {
      example.previous = 0;
      if (state.replay) state.replay.previous = 0;
      schedule();
    });
    window.addEventListener('labtheme',() => { readColors(); draw(); });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change',() => { readColors(); draw(); });
    motion.addEventListener('change',() => {
      if (motion.matches) {
        example.playing = false;
        if (state.replay) finishReplay();
      }
      renderExampleButton();
      draw();
    });
    Lab.onLang(translate);

    function readRows() {
      const read = [...Object.values(words),...Object.values(modes),t('Atlanta','亚特兰大'),
        ...Object.values(nodes).map(node => node.name),
        ...Object.values(crew).flatMap(person => [person.title,person.story]),
        ...Object.values(loads).flatMap(load => [load.name,load.note,load.startText]),
        ...Object.values(edges).flatMap(edge => [edge.name,edge.story,choiceLabel(edge)])];
      for (const [id,load] of Object.entries(loads)) {
        const knownRoutes = Object.values(routes[id]).flat();
        for (let n=1;n<=load.max;n++) {
          read.push(load.units(n));
          for (const route of knownRoutes) {
            route.forEach((edge,i) => {
              read.push(capacityText(edge,n,load),metricsText(edge.hours,tripCost(edge,n)));
              const partial = route.slice(0,i+1);
              const hours = routeHours(partial), cost = routeCost(partial,n);
              read.push(metricsText(hours,cost),
                t(words.modelTime.en + ' · ' + hoursText(hours).en, words.modelTime.zh + ' · ' + hoursText(hours).zh),
                t(words.modelCost.en + ' · ' + moneyText(cost).en, words.modelCost.zh + ' · ' + moneyText(cost).zh));
            });
          }
        }
      }
      for (let n=1;n<=loads.bikes.max;n++) {
        read.push(compareText(routeCost(roadRoute,n),routeCost(railRoute,n)),comparisonSlots('road',n),comparisonSlots('rail',n));
      }
      return [...new Set(read.map(L))].map(value => [value,Lab.lang]);
    }
    Lab.readAll(readRows);
    Lab.readAll(() => [...document.querySelectorAll([
      '.freight-deeper :is(summary,p,a)',
      '.terminal-photo small a',
      '.freight-button[data-zh]',
      '.dispatch-settings label > .pline',
      '.harbor-controls label > .pline',
      '.compare-controls label',
      '[data-freight-read]',
      '.lab-footer p'
    ].join(','))]
      .flatMap(node => {
        const spoken = Lab.readUnits(node);
        return spoken ? spoken.parts.map(part => [part,spoken.lang]) : [[node.textContent.trim(),Lab.lang]];
      }));
  });
})();
